// RoleFit — motore del test rapido "Lampo".
//
// Stessa misura del test a capitoli (v2-engine.js: punteggi fissi per ogni
// risposta, 7 dimensioni, libreria di ruoli, report scritto dall'AI su numeri
// già decisi), ma un percorso diverso: circa 20 mosse invece di 50, formati
// vari e veloci, e la mossa successiva scelta in base a ciò che ancora non si
// sa della persona.
//
// Formati: carte da scorrere (sì / forse / no), scelte tra due scenari
// (duelli), cursori tra due preferenze, scene di lavoro con conseguenza.
//
// Adattività: ogni mossa del nucleo ha un formato previsto (per variare), ma
// QUALE contenuto esce lo decide l'incertezza: si pesca ciò che tocca le
// dimensioni meno misurate, e si salta ciò che non aggiungerebbe nulla. Dopo
// il nucleo si aggiungono fino a 3 mosse solo se qualche dimensione è ancora
// poco chiara. Nessuna chiamata all'AI: il test è istantaneo e ripetibile.
//
// Funzioni pure (niente DOM, niente rete): girano nel browser e in Node.

import { AXES, CARDS, SCENES, DILEMMAS, FAMIGLIE } from './v2-items.js';
import * as E from './v2-engine.js';

export const LAMPO_MOTORE = 'lampo-1.0';

// Scene usate dal test rapido: quelle che si giocano con un tocco (o tre per
// la posta). Il budget a gettoni e la fine giornata restano al test a capitoli.
export const SCENE_LAMPO = ['posta', 'riunione', 'avvio', 'imprevisto', 'libere', 'stallo', 'spiegare'];

// Il nucleo: 14 mosse con formati alternati. Si parte con due carte facili
// per scaldarsi, poi si mescola. Duelli e cursori pesano di più nella misura
// (costringono a scegliere: niente "sì" a tutto), le carte servono a variare.
export const SLOTS = [
  'swipe', 'swipe',
  'duello', 'slider', 'scena',
  'duello', 'slider', 'swipe',
  'scena', 'duello', 'slider',
  'scena', 'duello', 'slider',
];
export const ESTENSIONI_MAX = 3;

// "Più precisione": 6 mosse scelte per distinguere i tre ruoli ancora in
// lizza. Se due o più sono della stessa famiglia (es. sviluppatore,
// cybersecurity, data scientist), le mosse 1 e 3 sono scene su cosa si fa di
// giorno in giorno (vedi FAMIGLIE e famigliaInLizza); le altre lavorano sulle
// dimensioni più incerte (vedi pesiAssi).
export const SLOTS_AFFINA = ['duello', 'scena', 'slider', 'duello', 'swipe', 'slider'];
// Con meno segnali per dimensione si fida un po' di più di ogni risposta
// (nel test a capitoli la costante è 1,5): vedi tests/lampo.test.mjs.
export const CFG = { shrink: 0.8, sempre: false, seSoglia: 0.45, assiIncerti: 1, ambiguo: 14 };
// Chi vuole un risultato più preciso può chiedere altre mosse alla fine.
export const AFFINA_MOSSE = 6; // = SLOTS_AFFINA.length

const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
const DIL_BY_ID = Object.fromEntries(DILEMMAS.map((d) => [d.id, d]));
const SCENE_BY_ID = Object.fromEntries(SCENES.map((s) => [s.id, s]));

// ─── STATO ─────────────────────────────────────────────────────

export function createLampoState(opts = {}) {
  const st = E.createState(opts);
  st.formato = 'lampo';
  st.motore = LAMPO_MOTORE;
  st.shrinkK = CFG.shrink;
  st.ordineCarte = []; // le carte risposte, in ordine (il mazzo si decide strada facendo)
  st.slider = [];      // id dei cursori risposti
  st.corrente = null;  // la mossa mostrata ora (resta ferma ricaricando la pagina)
  return st;
}

const SCENE_FAMIGLIE = FAMIGLIE.flatMap((f) => f.scene.map((sc) => sc.id));
function sceneFatte(st) { return [...SCENE_LAMPO, ...SCENE_FAMIGLIE].filter((id) => st.answers['scene:' + id]).length; }
export function nucleoFatti(st) {
  return st.ordineCarte.length + st.dilemmi.length + st.slider.length + sceneFatte(st);
}

// ─── SCELTA DELLA MOSSA SUCCESSIVA ─────────────────────────────

// Quanto non sappiamo ancora di una dimensione: 0 (chiara) … 1,4 (mai toccata).
function incertezza(p, k) {
  const s = p.stats[k];
  return Math.min(1, s.se / 0.3) + (s.W < 3 ? 0.4 : 0);
}

const media = (v) => v.reduce((x, y) => x + y, 0) / v.length;

// Quanto conta chiarire ogni dimensione. Di base è l'incertezza. Chiedendo
// "più precisione" conta di più dove i ruoli ancora in lizza (i primi 8) si
// distinguono tra loro: chiarire una dimensione su cui tutti i candidati
// sono uguali non cambierebbe il risultato.
function pesiAssi(st, p, { perRuoli = st.affinaDa != null } = {}) {
  const peso = Object.fromEntries(AXES.map((k) => [k, incertezza(p, k)]));
  if (!perRuoli) return peso;
  const lizza = E.rankRoles(p.assi, p.confidenza, E.contextOf(st), { attenzione: p.qualita.livello === 'attenzione' })
    .filter((x) => !x.role.bonus).slice(0, 8);
  AXES.forEach((k, i) => {
    const v = lizza.map((x) => x.role.assi[i]);
    const m = media(v);
    const sd = Math.sqrt(media(v.map((x) => (x - m) ** 2)));
    peso[k] *= 0.4 + sd / 25;
  });
  return peso;
}

// I tre ruoli in lizza adesso (quelli che il risultato mostrerebbe).
export function ruoliInLizza(st) {
  const p = E.computeProfile(st);
  const ranked = E.rankRoles(p.assi, p.confidenza, E.contextOf(st), { attenzione: p.qualita.livello === 'attenzione' });
  return E.pickRoles(ranked).top.map((x) => ({ id: x.role.id, nome: x.role.nome }));
}

// Se due o più dei tre ruoli in lizza sono della stessa famiglia e c'è ancora
// una scena su cosa fa ogni giorno, la restituisce: serve a separarli.
export function famigliaInLizza(st) {
  const ids = ruoliInLizza(st).map((r) => r.id);
  let best = null;
  for (const f of FAMIGLIE) {
    const n = ids.filter((id) => f.ruoli.includes(id)).length;
    if (n < 2) continue;
    const scena = f.scene.find((sc) => !st.answers['scene:' + sc.id]);
    if (scena && (!best || n > best.n)) best = { n, famiglia: f, scena: scena.id };
  }
  return best;
}

// Le due dimensioni su cui "più precisione" lavorerebbe adesso.
export function assiDaAffinare(st) {
  const p = E.computeProfile(st);
  const peso = pesiAssi(st, p, { perRuoli: true });
  return [...AXES].sort((x, y) => peso[y] - peso[x]).slice(0, 2);
}

// A parità di punteggio vince l'ordine "mescolato" di questo test (stabile
// ricaricando la pagina, diverso da un test all'altro).
function sceglieMigliore(st, chiave, lista, punteggio) {
  let best = null;
  let bestScore = -Infinity;
  for (const x of E.orderFor(st, chiave, lista)) {
    const s = punteggio(x);
    if (s > bestScore + 1e-9) { bestScore = s; best = x; }
  }
  return best;
}

function pickCard(st, peso) {
  const risposte = st.ordineCarte.map((id) => CARD_BY_ID[id]);
  const perAsse = {};
  risposte.forEach((c) => { perAsse[c.asse] = (perAsse[c.asse] || 0) + 1; });
  const ultima = risposte[risposte.length - 1]?.asse;
  const libere = CARDS.filter((c) => !st.answers['card:' + c.id]);
  const best = sceglieMigliore(st, 'pc' + st.ordineCarte.length, libere, (c) => {
    let s = peso[c.asse] - 0.6 * (perAsse[c.asse] || 0);
    if (c.sec) s += 0.3 * peso[c.sec.asse];
    if (c.asse === ultima) s -= 0.8; // mai due carte di fila sulla stessa dimensione
    return s;
  });
  return best?.id || null;
}

function pickScene(st, peso) {
  const libere = SCENE_LAMPO.filter((id) => !st.answers['scene:' + id]);
  return sceglieMigliore(st, 'ps' + sceneFatte(st), libere, (id) => {
    const assi = new Set(SCENE_BY_ID[id].opzioni.map((o) => o.asse));
    let s = 0;
    assi.forEach((k) => { s += peso[k]; });
    return s / Math.sqrt(assi.size); // le scene su 7 dimensioni non vincono sempre solo perché ne toccano di più
  });
}

// Duelli e cursori: la coppia che chiarisce di più le dimensioni che contano,
// evitando di tornare sulle stesse dimensioni e sulla stessa coppia.
function pickDuello(st, p, peso) {
  const gia = [...st.dilemmi, ...st.slider];
  const usati = new Set(gia);
  const uso = {};
  const coppie = {};
  const chiave = (d) => [d.a.asse, d.b.asse].sort().join('|');
  gia.forEach((id) => {
    const d = DIL_BY_ID[id];
    if (!d) return;
    uso[d.a.asse] = (uso[d.a.asse] || 0) + 1;
    uso[d.b.asse] = (uso[d.b.asse] || 0) + 1;
    coppie[chiave(d)] = (coppie[chiave(d)] || 0) + 1;
  });
  const top = [...AXES].sort((x, y) => p.assi[y] - p.assi[x]).slice(0, 4);
  const libere = DILEMMAS.filter((d) => !usati.has(d.id));
  const best = sceglieMigliore(st, 'pd' + gia.length, libere, (d) => {
    const x = d.a.asse;
    const y = d.b.asse;
    let s = peso[x] + peso[y];
    if (top.includes(x) && top.includes(y) && Math.abs(p.assi[x] - p.assi[y]) <= 10) s += 0.6;
    s -= 0.45 * ((uso[x] || 0) + (uso[y] || 0));
    s -= 0.6 * (coppie[chiave(d)] || 0);
    return s;
  });
  return best?.id || null;
}

function passo(tipo, id, capitolo) {
  const prefisso = { card: 'card:', scene: 'scene:', dilemma: 'dil:', slider: 'sld:' }[tipo];
  return { key: prefisso + id, tipo, id, capitolo };
}

function scegli(st, slot) {
  const p = E.computeProfile(st);
  const peso = pesiAssi(st, p);
  if (slot === 'swipe') {
    const id = pickCard(st, peso);
    if (id) return passo('card', id, 'istinto');
    slot = 'duello';
  }
  if (slot === 'famiglia') {
    const f = famigliaInLizza(st);
    if (f) return passo('scene', f.scena, 'scene');
    slot = 'scena';
  }
  if (slot === 'scena') {
    const id = pickScene(st, peso);
    if (id) return passo('scene', id, 'scene');
    slot = 'duello';
  }
  const id = pickDuello(st, p, peso);
  if (!id) return null;
  return slot === 'slider' ? passo('slider', id, 'scelte') : passo('dilemma', id, 'scelte');
}

// Dopo il nucleo si continua solo se una dimensione è ancora troppo incerta.
export function serveAncora(st) {
  // Affinamento chiesto dalla persona: altre AFFINA_MOSSE mosse, sempre.
  if (st.affinaDa != null) return nucleoFatti(st) < st.affinaDa + SLOTS_AFFINA.length;
  if (nucleoFatti(st) - SLOTS.length >= ESTENSIONI_MAX) return false;
  if (CFG.sempre) return true;
  const p = E.computeProfile(st);
  const incerte = AXES.filter((k) => p.stats[k].W < 2 || p.stats[k].se > CFG.seSoglia).length;
  if (incerte >= CFG.assiIncerti) return true;
  // Le due dimensioni in testa quasi pari: l'ordine decide i ruoli, serve chiarirlo.
  const ordinate = [...AXES].sort((x, y) => p.assi[y] - p.assi[x]);
  return p.assi[ordinate[0]] - p.assi[ordinate[1]] < CFG.ambiguo;
}

// ─── PERCORSO ──────────────────────────────────────────────────

export function nextLampoStep(st) {
  const a = st.answers;
  if (!a.intro) return { key: 'intro', capitolo: 'prologo', tipo: 'intro' };
  if (!st.nomeNoto && !a.nome) return { key: 'nome', capitolo: 'prologo', tipo: 'nome' };
  if (!a.momento) return { key: 'momento', capitolo: 'prologo', tipo: 'momento' };
  if (!a.mondi) return { key: 'mondi', capitolo: 'prologo', tipo: 'mondi' };

  if (st.corrente && !a[st.corrente.key]) return st.corrente;
  const fatti = nucleoFatti(st);
  let slot = null;
  if (fatti < SLOTS.length) slot = SLOTS[fatti];
  else if (st.affinaDa != null) {
    // "più precisione": mosse mirate. Le mosse 1 e 3 separano i ruoli della stessa famiglia, se ce n'è una in lizza.
    const i = fatti - st.affinaDa;
    slot = SLOTS_AFFINA[i] || null;
    if (slot && (i === 0 || i === 2) && famigliaInLizza(st)) slot = 'famiglia';
  }
  else if (serveAncora(st)) slot = (fatti - SLOTS.length) % 2 === 0 ? 'duello' : 'slider';
  if (slot) {
    const step = scegli(st, slot);
    if (step) { st.corrente = step; return step; }
  }

  if (!a.background) return { key: 'background', capitolo: 'epilogo', tipo: 'background' };
  if (E.chiedeLivello(st)) return { key: 'livello', capitolo: 'epilogo', tipo: 'livello' };
  if (!a.aspirazione) return { key: 'aspirazione', capitolo: 'epilogo', tipo: 'aspirazione' };
  return { key: 'reveal', capitolo: 'risultato', tipo: 'reveal' };
}

// "Affina il risultato": la persona chiede altre mosse dopo il risultato.
export function affina(st) {
  if (st.affinaDa == null) st.affinaDa = nucleoFatti(st);
  st.corrente = null;
  st.conferma = null; // parlava del risultato di prima
  return st;
}
export function puoAffinare(st) { return st.affinaDa == null; }

export function answerLampo(st, key, value) {
  E.answer(st, key, value);
  if (key.startsWith('card:')) {
    const id = key.slice(5);
    if (!st.ordineCarte.includes(id)) st.ordineCarte.push(id);
  } else if (key.startsWith('sld:')) {
    const id = key.slice(4);
    if (!st.slider.includes(id)) st.slider.push(id);
  }
  st.corrente = null;
  return st;
}

// "Indietro": toglie l'ultima risposta senza toccare le altre. La mossa che
// segue si ricalcola dalle risposte rimaste, quindi è la stessa di prima.
export function undoLampo(st) {
  const key = st.trail.pop();
  if (!key) return null;
  delete st.answers[key];
  st.conferma = null;
  if (key.startsWith('card:')) st.ordineCarte = st.ordineCarte.filter((id) => id !== key.slice(5));
  else if (key.startsWith('dil:')) st.dilemmi = st.dilemmi.filter((id) => id !== key.slice(4));
  else if (key.startsWith('sld:')) st.slider = st.slider.filter((id) => id !== key.slice(4));
  st.corrente = null;
  st.dilCorrente = null;
  return key;
}

// Avanzamento per la barra e per l'etichetta. Non c'è un totale che cresce:
// il test dura "circa 20 mosse" (19-23), la barra si riempie in rapporto a 22
// e non supera il 96% finché non arriva il risultato. Con "più precisione" la
// barra riparte e conta le 6 mosse in più.
export const MOSSE_CIRCA = 20;
const MOSSE_RIFERIMENTO = 22;
export function progressLampo(st) {
  const fatte = st.trail.length;
  if (st.affinaDa != null) {
    const fatteAffina = Math.max(0, nucleoFatti(st) - st.affinaDa);
    const inCorso = fatteAffina < AFFINA_MOSSE;
    return { fatte, circa: MOSSE_CIRCA, affinando: inCorso, mossaAffina: Math.min(fatteAffina + 1, AFFINA_MOSSE), totaleAffina: AFFINA_MOSSE, frazione: fatteAffina / AFFINA_MOSSE };
  }
  return { fatte, circa: MOSSE_CIRCA, affinando: false, frazione: Math.min(0.96, fatte / MOSSE_RIFERIMENTO) };
}

// ─── CONTENUTO DELLE MOSSE ─────────────────────────────────────

// Una carta del test rapido: testo standard con il nome dei colleghi al
// posto giusto. (Il test rapido non usa l'AI: nessun testo riscritto.)
export function cardLampo(st, id) { return E.cardContent(st, id); }
export function sceneLampo(st, id) { return E.sceneContent(st, id); }
export function duelLampo(st, id) { return E.dilemmaContent(st, id); }

// La conseguenza, in una frase, della scelta fatta nell'ultima scena.
export function ecoUltimaScena(st) {
  const ultima = st.trail[st.trail.length - 1];
  if (!ultima || !ultima.startsWith('scene:')) return null;
  return E.sceneEco(st, ultima.slice(6));
}

// Tempo stimato per formato, in secondi, compreso il tempo di lettura
// (ipotesi di lavoro per confrontare i test: i tempi veri vanno misurati con
// persone vere).
export const SECONDI_STIMATI = {
  intro: 5, nome: 6, momento: 5, mondi: 8, card: 3, dilemma: 6, slider: 7,
  'scene:rank': 14, 'scene:pick': 9, 'scene:twostep': 14, 'scene:budget': 35, 'scene:energia': 18,
  background: 5, livello: 6, aspirazione: 3, racconto: 3,
};
export function secondiStimati(chiavi) {
  let t = 0;
  for (const k of chiavi) {
    if (k.startsWith('scene:')) { const tipo = SCENE_BY_ID[k.slice(6)]?.tipo; t += SECONDI_STIMATI['scene:' + tipo] ?? 6; }
    else if (k.startsWith('card:')) t += SECONDI_STIMATI.card;
    else if (k.startsWith('dil:')) t += SECONDI_STIMATI.dilemma;
    else if (k.startsWith('sld:')) t += SECONDI_STIMATI.slider;
    else t += SECONDI_STIMATI[k] ?? 4;
  }
  return Math.round(t);
}

export { DILEMMAS };
