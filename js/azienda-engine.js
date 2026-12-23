// RoleFit, il motore del test per le aziende (Lampo aziende).
//
// Un responsabile descrive un ruolo in circa 22 mosse. Da lì escono un profilo
// sulle stesse sette dimensioni del test delle persone, i rischi, le domande da
// colloquio e i ruoli del catalogo più vicini. Tutto con regole fisse: stesse
// risposte, stesso report. L'AI può solo riscrivere la situazione delle quattro
// scene; la dimensione di ogni opzione resta quella decisa in azienda-items.js.
//
// Niente DOM e niente rete: lo usano la pagina del test, quella del report e il
// server, che ricalcola il report dalle risposte e non si fida dei numeri che
// arrivano dal browser.
import { AXES } from './v2-items.js';
import { ROLES } from './v2-roles.js';
import {
  WEIGHTS, AI_FACTOR, statisticheDaProve, orderFor, validAiScene, rankRoles, fasciaDi,
} from './v2-engine.js';
import { pulisciDati } from './pulizia-testo.js';
import { creaCoerenza, livelloDalTitolo, semplice } from './ruoli-funzioni.js';
import {
  LIVELLI, FUNZIONI, SETTORI, COMPILA, MOTIVI, DUELLI, CURSORI, SCENE_ORDINE, SCENE_AZIENDA, GETTONI, TEAM,
  INDISPENSABILI, ALLARMI, ESPERIENZE, MAX_INDISPENSABILI, MAX_ALLARMI, MAX_TEAM,
  CHI, DOMANDE, DOMANDA_AFFIDABILITA, DOMANDE_MOTIVO,
} from './azienda-items.js';

export { AXES, orderFor };
export const VERSIONE = 3; // 3: chiede anche il settore
export const RUOLO_MAX = 80;

// ─── PERCORSO ──────────────────────────────────────────────────
// `mossa: false` = schermate che non sono domande (inizio, anteprima, fine).
const P = (key, tipo, capitolo, extra = {}) => ({ key, tipo, capitolo, mossa: true, ...extra });
const alterna = (a, b) => a.flatMap((x, i) => (b[i] ? [x, b[i]] : [x]));
export const PERCORSO = [
  P('intro', 'intro', 'Si parte', { mossa: false }),
  P('ruolo', 'ruolo', 'Il ruolo'),
  P('funzione', 'scelta', 'Il ruolo'),
  P('settore', 'scelta', 'Il ruolo'),
  P('compila', 'scelta', 'Il ruolo'),
  P('motivo', 'scelta', 'Il ruolo'),
  ...alterna(
    DUELLI.map((d) => P('dil:' + d.id, 'duello', 'Due strade', { id: d.id })),
    CURSORI.map((d) => P('sld:' + d.id, 'cursore', 'Un cursore', { id: d.id })),
  ),
  ...SCENE_ORDINE.map((id) => P('scene:' + id, 'scena', 'Una scena', { id })),
  P('gettoni', 'gettoni', 'I primi mesi'),
  P('anteprima', 'anteprima', 'Finora', { mossa: false }),
  P('abbonda', 'team', 'Il team'),
  P('manca', 'team', 'Il team'),
  P('indispensabili', 'multi', 'I punti fermi'),
  P('allarmi', 'multi', 'I punti fermi'),
  P('esperienza', 'scelta', 'L\'esperienza vera'),
];
export const MOSSE = PERCORSO.filter((p) => p.mossa).length;
const FINE = { key: 'fine', tipo: 'fine', capitolo: 'Il profilo', mossa: false };

const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
const DUELLO = byId(DUELLI);
const CURSORE = byId(CURSORI);
const SCELTE = { funzione: byId(FUNZIONI), settore: byId(SETTORI), compila: byId(COMPILA), motivo: byId(MOTIVI), esperienza: byId(ESPERIENZE) };
const MULTI = { indispensabili: [byId(INDISPENSABILI), MAX_INDISPENSABILI], allarmi: [byId(ALLARMI), MAX_ALLARMI] };
const LIVELLO = byId(LIVELLI);

export function creaStato(seed = Math.floor(Math.random() * 1e9)) {
  return { v: VERSIONE, seed, trail: [], answers: {}, ai: {}, scene: {} };
}
export function prossimaMossa(state) {
  return PERCORSO.find((p) => !state.answers[p.key]) || FINE;
}
export function avanzamento(state) {
  const fatte = PERCORSO.filter((p) => p.mossa && state.answers[p.key]).length;
  return { fatte, totale: MOSSE, frazione: fatte / MOSSE };
}
// Se cambia il contesto, le scene scritte per quello di prima non valgono più.
export function rispondi(state, key, value) {
  if (!PERCORSO.some((p) => p.key === key)) return false;
  state.answers[key] = value;
  if (state.trail[state.trail.length - 1] !== key) state.trail.push(key);
  if (key === 'ruolo' || key === 'funzione') { state.ai = {}; state.scene = {}; }
  return true;
}
export function indietro(state) {
  const key = state.trail.pop();
  if (!key) return false;
  delete state.answers[key];
  return true;
}

// ─── SCENE SU MISURA ───────────────────────────────────────────
// Due richieste da due scene, che partono appena si conoscono ruolo e funzione
// e arrivano mentre si risponde a duelli e cursori. Nessuno le aspetta: quando
// tocca a una scena, o la versione su misura c'è, o si usa quella già scritta.
export const GRUPPI_SCENE = [SCENE_ORDINE.slice(0, 2), SCENE_ORDINE.slice(2)];
const scenaBase = (state, id) => (SCENE_AZIENDA[state.answers.funzione?.v] || SCENE_AZIENDA.altro)[id];
const senzaLunghi = (x) => !/[\u2012-\u2015]/.test(JSON.stringify(x));

export function richiestaScene(state, ids) {
  const { ruolo, funzione } = state.answers;
  const servono = ids.filter((id) => !state.ai[id] && !state.scene[id]);
  if (!ruolo || !funzione || !servono.length) return null;
  return {
    ruolo: ruolo.testo,
    livello: LIVELLO[ruolo.livello]?.testo,
    funzione: SCELTE.funzione[funzione.v]?.testo,
    scene: servono.map((id) => {
      const { titolo, testo, domanda, opzioni } = scenaBase(state, id);
      return { id, titolo, testo, domanda, opzioni };
    }),
  };
}
// Accetta solo scene con le stesse dimensioni di quelle scritte da noi; il resto si butta.
export function accettaScene(state, data) {
  let n = 0;
  for (const ai of Array.isArray(data?.scene) ? data.scene : []) {
    const id = ai?.id;
    if (!SCENE_ORDINE.includes(id) || state.ai[id] || state.scene[id]) continue;
    const pulita = scenaValida(state, id, ai);
    if (pulita) { state.ai[id] = pulita; n++; }
  }
  return n;
}
function scenaValida(state, id, ai) {
  const base = scenaBase(state, id);
  if (!validAiScene(ai, base)) return null;
  const x = pulisciDati({
    titolo: ai.titolo.trim(), testo: ai.testo.trim(), domanda: ai.domanda.trim(),
    opzioni: base.opzioni.map((o) => ({ asse: o.asse, testo: ai.opzioni.find((y) => y.asse === o.asse).testo.trim() })),
  });
  return senzaLunghi(x) ? x : null;
}
// Quello che compare a schermo non cambia più, anche se l'AI risponde dopo.
export function bloccaScena(state, id) {
  if (state.scene[id]) return false;
  state.scene[id] = state.ai[id] ? { fonte: 'ai', ...state.ai[id] } : { fonte: 'standard' };
  return true;
}
export function contenutoScena(state, id) {
  const s = state.scene[id];
  const base = scenaBase(state, id);
  return s?.fonte === 'ai' ? { ...base, ...s } : { ...base, fonte: 'standard' };
}

// ─── CONTROLLO DELLE RISPOSTE (browser e server) ───────────────
const unici = (v) => Array.isArray(v) && new Set(v).size === v.length;
const testoOk = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max;

function rispostaPulita(p, a, state) {
  if (!a || typeof a !== 'object') return null;
  if (p.tipo === 'intro') return { v: true };
  if (p.tipo === 'ruolo') {
    if (!testoOk(a.testo, RUOLO_MAX) || !Object.hasOwn(LIVELLO, a.livello)) return null;
    // Il titolo resta come l'avete scritto, trattini compresi.
    return { testo: a.testo.trim().replace(/\s+/g, ' '), livello: a.livello };
  }
  if (p.tipo === 'scelta') return typeof a.v === 'string' && Object.hasOwn(SCELTE[p.key], a.v) ? { v: a.v } : null;
  if (p.tipo === 'duello') return a.pick === 'a' || a.pick === 'b' ? { pick: a.pick } : null;
  if (p.tipo === 'cursore') return typeof a.v === 'number' && a.v >= 0 && a.v <= 100 ? { v: Math.round(a.v) } : null;
  if (p.tipo === 'scena') return scenaBase(state, p.id).opzioni.some((o) => o.asse === a.pick) ? { pick: a.pick } : null;
  if (p.tipo === 'gettoni') {
    const t = Object.fromEntries(AXES.map((k) => [k, Number(a.tokens?.[k] ?? 0)]));
    const v = Object.values(t);
    return v.every((n) => Number.isInteger(n) && n >= 0 && n <= GETTONI.max) && v.reduce((x, y) => x + y, 0) === GETTONI.gettoni ? { tokens: t } : null;
  }
  if (p.tipo === 'anteprima') {
    if (a.v === 'ok') return { v: 'ok' };
    if (a.v !== 'no' || !a.sposta || typeof a.sposta !== 'object') return null;
    const sposta = {};
    for (const [k, v] of Object.entries(a.sposta)) {
      if (!AXES.includes(k) || !Object.hasOwn(IMPORTANZA, v)) return null;
      sposta[k] = v;
    }
    const molto = profilo(state, sposta).dimensioni.filter((d) => d.importanza === 'molto').length;
    return Object.keys(sposta).length && molto <= MAX_MOLTO ? { v: 'no', sposta } : null;
  }
  const v = a.v;
  if (!unici(v)) return null;
  if (p.tipo === 'team') return v.length <= MAX_TEAM && v.every((k) => AXES.includes(k)) ? { v: [...v] } : null;
  const [mappa, max] = MULTI[p.key];
  const min = p.key === 'indispensabili' ? 1 : 0;
  return v.length >= min && v.length <= max && v.every((id) => typeof id === 'string' && Object.hasOwn(mappa, id)) ? { v: [...v] } : null;
}

// Da dati di provenienza ignota a uno stato completo e pulito, oppure null.
export function convalidaStato(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== VERSIONE || !raw.answers || typeof raw.answers !== 'object') return null;
  const state = creaStato(Number.isInteger(raw.seed) ? raw.seed : 0);
  for (const p of PERCORSO) {
    const a = rispostaPulita(p, raw.answers[p.key], state);
    if (!a) return null;
    const ms = Number(raw.answers[p.key].ms);
    if (Number.isFinite(ms) && ms >= 0) a.ms = Math.min(Math.round(ms), 3600000);
    rispondi(state, p.key, a);
  }
  for (const id of SCENE_ORDINE) {
    const s = raw.scene?.[id];
    const ai = s?.fonte === 'ai' ? scenaValida(state, id, s) : null;
    if (s?.fonte === 'ai' && !ai) return null;
    state.scene[id] = ai ? { fonte: 'ai', ...ai } : { fonte: 'standard' };
  }
  return state;
}

// ─── DALLE RISPOSTE AL PROFILO ─────────────────────────────────
// Ogni prova: { asse, e (da -1 a +1), w (peso), testo (per spiegarla) }.
export function prove(state) {
  const ev = [];
  const a = state.answers;
  for (const d of DUELLI) {
    const r = a['dil:' + d.id];
    if (!r) continue;
    const [si, no] = r.pick === 'a' ? [d.a, d.b] : [d.b, d.a];
    ev.push({ asse: si.asse, e: 0.8, w: WEIGHTS.dilemma, testo: `Avete preferito «${si.testo}» a «${no.testo}»` });
    ev.push({ asse: no.asse, e: -0.6, w: WEIGHTS.dilemma, testo: `Avete messo «${no.testo}» in secondo piano` });
  }
  for (const d of CURSORI) {
    const r = a['sld:' + d.id];
    if (!r) continue;
    const m = Math.abs(50 - r.v) / 50;
    const [si, no] = r.v <= 50 ? [d.a, d.b] : [d.b, d.a];
    const base = d.intro.replace('…', '');
    ev.push({ asse: si.asse, e: 0.8 * m, w: WEIGHTS.slider, testo: `${base} ${si.testo}` });
    ev.push({ asse: no.asse, e: -0.6 * m, w: WEIGHTS.slider, testo: `Avete messo «${no.testo}» in secondo piano` });
  }
  for (const id of SCENE_ORDINE) {
    const r = a['scene:' + id];
    if (!r) continue;
    const sc = contenutoScena(state, id);
    const w = WEIGHTS.pick * (sc.fonte === 'ai' ? AI_FACTOR : 1);
    for (const o of sc.opzioni) {
      const scelta = o.asse === r.pick;
      ev.push({ asse: o.asse, e: scelta ? 1 : -0.33, w, testo: scelta ? `Nella scena «${sc.titolo}» avete scelto «${o.testo}»` : `Nella scena «${sc.titolo}» avete scelto altro` });
    }
  }
  if (a.gettoni) {
    const media = GETTONI.gettoni / AXES.length;
    for (const o of GETTONI.opzioni) {
      const t = a.gettoni.tokens[o.id];
      ev.push({ asse: o.id, e: Math.max(-1, Math.min(1, (t - media) / 2.5)), w: WEIGHTS.budget, testo: t ? `«${o.testo}»: ${t} gettoni su ${GETTONI.gettoni} per i primi sei mesi` : `Nessun gettone a «${o.testo}»` });
    }
  }
  return ev;
}

export const SOGLIE = { molto: 60, poco: 42 };
export const MAX_MOLTO = 3;
export const IMPORTANZA = { molto: 'Conta molto', conta: 'Conta', poco: 'Indifferente' };
export const SICUREZZA = { alta: 'chiaro', media: 'abbastanza chiaro', bassa: 'da verificare' };

// Correzione dall'anteprima: chi risponde sposta una dimensione nel gruppo giusto
// e il valore la segue. Vale più delle risposte, perché è una scelta esplicita;
// quanto se ne allontana resta scritto nel report.
const LIVELLO_CORRETTO = { molto: (x) => Math.max(x, 66), conta: (x) => clamp(x, 47, 55), poco: (x) => Math.min(x, 36) };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const RANGO = Object.keys(IMPORTANZA);

export function profilo(state, sposta = state.answers.anteprima?.sposta || {}) {
  const ev = prove(state);
  const stats = statisticheDaProve(ev);
  const assi = Object.fromEntries(AXES.map((k) => [k, stats[k].score]));
  const ordinati = [...AXES].sort((x, y) => assi[y] - assi[x] || AXES.indexOf(x) - AXES.indexOf(y));
  const alte = ordinati.filter((k) => assi[k] >= SOGLIE.molto);
  const dimensioni = ordinati.map((asse) => {
    const base = alte.slice(0, MAX_MOLTO).includes(asse) ? 'molto' : assi[asse] <= SOGLIE.poco ? 'poco' : 'conta';
    const importanza = sposta[asse] || base;
    if (importanza !== base) {
      const prima = assi[asse];
      assi[asse] = LIVELLO_CORRETTO[importanza](prima);
      return { asse, livello: assi[asse], importanza, sicurezza: 'alta', corretto: true, prima, segnali: ['Nell\'anteprima avete deciso voi quanto deve contare'] };
    }
    // Le risposte tirano tutte dalla stessa parte (chiaro) o in due direzioni (da verificare)?
    const { se } = stats[asse];
    const sicurezza = se <= 0.22 ? 'alta' : se <= 0.34 ? 'media' : 'bassa';
    const verso = importanza === 'poco' ? -1 : 1;
    const segnali = ev.filter((x) => x.asse === asse && x.e * verso >= 0.3)
      .sort((x, y) => y.e * y.w * verso - x.e * x.w * verso).slice(0, 2).map((x) => x.testo);
    return { asse, livello: assi[asse], importanza, sicurezza, segnali };
  }).sort((x, y) => RANGO.indexOf(x.importanza) - RANGO.indexOf(y.importanza) || y.livello - x.livello);
  return { assi, dimensioni, alte, stats, ev };
}
export const gruppo = (p, importanza) => p.dimensioni.filter((d) => d.importanza === importanza).map((d) => d.asse);

export const elenco = (list, cong = 'e') => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} ${cong} ${list[list.length - 1]}`);

export function sintesi(ruolo, p) {
  const molto = gruppo(p, 'molto');
  const poco = gruppo(p, 'poco');
  const prima = molto.length
    ? `Per «${ruolo}» cercate soprattutto una persona che ${molto.slice(0, 2).map((k) => CHI[k]).join(', e che ')}.`
    : `Per «${ruolo}» nessuna dimensione spicca davvero: le vostre risposte chiedono un po' di tutto.`;
  const terza = molto[2] ? ` Subito dopo viene ${molto[2]}.` : '';
  const ultima = poco.length ? ` Su ${elenco(poco.slice(0, 3))} potete essere più flessibili.` : '';
  return prima + terza + ultima;
}

// ─── RISCHI E CONTRADDIZIONI ───────────────────────────────────
// Ognuno nasce da un confronto preciso tra le risposte. In ordine di peso: ne
// mostriamo al massimo quattro.
export const MAX_RISCHI = 4;
// I rischi che sono contraddizioni vere: due risposte che non stanno insieme.
// Abbassano la confidenza dei match (match-engine.js), anche quando nel report
// non c'è posto per scriverli tutti.
export const CONTRADDIZIONI = ['titolo-livello', 'indispensabile-indifferente', 'esperienza-ignorata', 'corretto', 'piatto', 'manca-ignorato', 'junior-decide', 'guida-senza-guida', 'catalogo-lontano', 'incerto'];
function rischi(state, p, tuo) {
  const a = state.answers;
  const out = [];
  const add = (id, titolo, testo) => out.push({ id, titolo, testo });
  const molto = gruppo(p, 'molto');
  const poco = gruppo(p, 'poco');
  const stimeIncerte = p.dimensioni.filter((d) => d.importanza !== 'poco' && d.sicurezza === 'bassa').map((d) => d.asse);
  const esp = SCELTE.esperienza[a.esperienza.v];

  const nelTitolo = livelloDalTitolo(a.ruolo.testo);
  if (nelTitolo !== null && Math.abs(nelTitolo - LIVELLI.findIndex((l) => l.id === a.ruolo.livello)) >= 2) {
    add('titolo-livello', 'Il titolo dice un livello, la vostra scelta un altro',
      `Avete scritto «${a.ruolo.testo}» e scelto «${LIVELLO[a.ruolo.livello].testo.toLowerCase()}». Per i match vale la vostra scelta. Chi legge l'annuncio guarda però il titolo: fateli coincidere.`);
  }
  const stonati = a.indispensabili.v.map((id) => MULTI.indispensabili[0][id]).filter((x) => x.asse && poco.includes(x.asse));
  if (stonati.length) {
    add('indispensabile-indifferente', 'Un indispensabile che nelle scelte conta poco',
      `Avete messo tra gli indispensabili «${stonati[0].testo}». Nelle scelte di prima però ${stonati[0].asse} è rimasta indietro. Decidete insieme se è davvero un requisito, prima di scartare qualcuno per questo.`);
  }
  if (esp.asse && poco.includes(esp.asse)) {
    add('esperienza-ignorata', 'L\'esperienza passata dice altro',
      `L'ultima volta non ha funzionato perché la persona ${esp.breve}. In questo profilo ${esp.asse} conta poco: c'è il rischio di ritrovarsi nello stesso punto.`);
  }
  if (esp.id === 'descritto') {
    add('ruolo-raccontato', 'Il ruolo va raccontato meglio',
      'L\'ultima volta il ruolo era diverso da come lo avevate raccontato. Prima di cercare scrivete tre cose che questa persona farà davvero nelle prime settimane, e leggetele al colloquio.');
  }
  const corretti = p.dimensioni.filter((d) => d.corretto && Math.abs(d.livello - d.prima) >= 15);
  if (corretti.length) {
    add('corretto', 'Una cosa la dite, un\'altra la scegliete',
      `Nell'anteprima avete spostato ${elenco(corretti.map((d) => `${d.asse} (nelle scelte era ${d.prima})`))}. Abbiamo seguito la correzione. Chiedetevi però perché davanti ai casi concreti avete scelto altro.`);
  }
  if (p.alte.length > MAX_MOLTO && !p.dimensioni.some((d) => d.corretto)) {
    add('troppo-pieno', 'Chiedete molto a una persona sola',
      `${elenco(p.alte)} sono tutte alte. È difficile trovarle insieme: scegliete le due a cui non rinuncereste e valutate se il resto può farlo il team.`);
  }
  if (!molto.length) {
    add('piatto', 'Il profilo è poco definito',
      'Le risposte chiedono un po\' di tutto e nessuna dimensione emerge. Provate a pensare a una settimana vera di questo ruolo e a cosa andrebbe storto per primo.');
  }
  const manca = a.manca.v.filter((k) => poco.includes(k));
  if (manca.length) {
    add('manca-ignorato', 'Quello che manca al team non è nel profilo',
      `Dite che nel team manca «${TEAM[manca[0]].toLowerCase()}», ma nel profilo ${manca[0]} conta poco. Forse serve a questo ruolo, forse a un altro: vale la pena chiarirlo.`);
  }
  const doppi = a.abbonda.v.filter((k) => molto.includes(k));
  if (doppi.length) {
    add('doppione', 'Rischiate un doppione',
      `Nel team avete già «${TEAM[doppi[0]].toLowerCase()}», e lo state cercando di nuovo. Può essere voluto. Se non lo è, guardate chi porta quello che ancora manca.`);
  }
  if (a.ruolo.livello === 'junior' && molto.includes('Leadership')) {
    add('junior-decide', 'Alle prime esperienze, ma deve decidere',
      'Cercate una persona alle prime esperienze e le chiedete di decidere e trascinare. Chiarite quali decisioni può prendere da subito e chi la affianca.');
  }
  if (a.ruolo.livello === 'guida' && poco.includes('Leadership') && poco.includes('Relazione')) {
    add('guida-senza-guida', 'Guiderà altre persone, ma nel profilo non si vede',
      'Il ruolo prevede di guidare altre persone. Nelle scelte però iniziativa e rapporto con gli altri contano poco: controllate che sia quello che volete.');
  }
  const tensione = [['Creatività', 'Metodo'], ['Leadership', 'Metodo'], ['Curiosità', 'Concretezza']].find(([x, y]) => molto.includes(x) && molto.includes(y));
  if (tensione) {
    add('tensione', `${tensione[0]} e ${tensione[1]} insieme`,
      `Le chiedete entrambe con forza, e in una giornata piena una delle due cede. Dite al colloquio quale viene prima quando non c'è tempo per tutte e due.`);
  }
  if (tuo?.lontano) {
    add('catalogo-lontano', 'Il nome del ruolo racconta un altro lavoro',
      `Nel nostro catalogo ${tuo.nome} ha un profilo diverso dal vostro${tuo.differenze.length ? `, soprattutto su ${elenco(tuo.differenze)}` : ''}. Chi legge l'annuncio potrebbe aspettarsi un lavoro diverso.`);
  }
  if (stimeIncerte.length) {
    add('incerto', 'Su un punto avete risposto in due direzioni',
      `Riguarda ${elenco(stimeIncerte.slice(0, 2))}: in alcune mosse contava, in altre no. Parlatene con chi lavorerà con questa persona.`);
  }
  if (a.compila.v !== 'responsabile') {
    add('chi-compila', 'Manca la voce di chi ci lavorerà insieme',
      'Il profilo riflette un solo punto di vista. Fatelo leggere a chi lavorerà ogni giorno con questa persona e segnate cosa cambierebbe.');
  }
  return out;
}

// ─── DOMANDE DA COLLOQUIO ──────────────────────────────────────
export const MAX_DOMANDE = 7;
function domande(state, p) {
  const a = state.answers;
  const out = [];
  const usate = Object.fromEntries(AXES.map((k) => [k, 0]));
  const spazio = MAX_DOMANDE - 1; // l'ultima dipende dal motivo della ricerca
  const add = (q, perche) => { if (out.length < spazio) out.push({ domanda: q.d, ascolta: q.ascolta, attenzione: q.attenzione, perche }); };
  const perAsse = (k, perche, max = 1) => { if (k && usate[k] < max) { add(DOMANDE[k][usate[k]], perche); usate[k]++; } };
  const ind = a.indispensabili.v.map((id) => MULTI.indispensabili[0][id]);
  const all = a.allarmi.v.map((id) => MULTI.allarmi[0][id]);
  const esp = SCELTE.esperienza[a.esperienza.v];
  let affidabilita = false;
  const fidarsi = (perche) => { if (!affidabilita) { add(DOMANDA_AFFIDABILITA, perche); affidabilita = true; } };

  ind.forEach((x) => (x.asse ? perAsse(x.asse, `È tra i vostri indispensabili: ${minuscola(x.testo)}`) : fidarsi(`È tra i vostri indispensabili: ${minuscola(x.testo)}`)));
  gruppo(p, 'molto').forEach((k) => perAsse(k, `${k} conta molto in questo ruolo`));
  all.forEach((x) => (x.asse ? perAsse(x.asse, `È un vostro segnale di allarme: ${minuscola(x.testo)}`) : fidarsi(`È un vostro segnale di allarme: ${minuscola(x.testo)}`)));
  if (esp.asse) perAsse(esp.asse, `L'ultima volta la persona ${esp.breve}`);
  a.manca.v.forEach((k) => perAsse(k, `Oggi nel team manca: ${TEAM[k].toLowerCase()}`));
  const poi = p.dimensioni.filter((d) => d.importanza !== 'poco').map((d) => d.asse);
  poi.slice(0, 3).forEach((k) => perAsse(k, `Serve una seconda conferma su ${k}, tra le cose che contano di più`, 2));
  fidarsi('Vale per ogni ruolo: dice come la persona si comporta quando qualcosa va storto');
  poi.forEach((k) => perAsse(k, `${k} conta in questo ruolo`));
  const m = DOMANDE_MOTIVO[a.motivo.v];
  out.push({ domanda: m.d, ascolta: m.ascolta, attenzione: m.attenzione, perche: `Il motivo della ricerca: ${SCELTE.motivo[a.motivo.v].breve}` });
  return out;
}
const minuscola = (t) => t.charAt(0).toLowerCase() + t.slice(1);

// ─── CONTROLLO DI REALTÀ ───────────────────────────────────────
// Parole che nel titolo dicono il livello, non il mestiere.
const DI_LIVELLO = new Set(['junior', 'senior', 'jr', 'sr', 'stage', 'stagista', 'lead', 'head', 'addetto', 'addetta']);
const parole = (t) => semplice(t).split(' ').filter((x) => x.length > 1 && !['di', 'del', 'della', 'delle', 'dei', 'per', 'un', 'una'].includes(x));
// Il ruolo del catalogo con lo stesso nome scritto dall'azienda, se c'è: tutte
// le parole del nome in catalogo devono comparire nel titolo. Vince il più lungo.
// Un nome di una parola sola vale solo se apre il titolo: "Commerciale estero" è
// un commerciale, "Specialista pianificazione commerciale" no.
export function ruoloDaTitolo(titolo) {
  const lista = parole(titolo).filter((x) => !DI_LIVELLO.has(x));
  const t = new Set(lista);
  return ROLES.filter((r) => { const n = parole(r.nome.replace(/\(.*\)/, '')).filter((x) => !DI_LIVELLO.has(x)); return n.length && n.every((x) => t.has(x)) && (n.length > 1 || lista[0] === n[0]); })
    .sort((x, y) => parole(y.nome).length - parole(x.nome).length)[0] || null;
}
const SOGLIA_LONTANO = 65;
export const COERENTE = 0.65;
// Prima i ruoli dello stesso lavoro (funzione e titolo), ordinati per modo di
// lavorare. I mestieri di altri campi stanno a parte, con il loro perché.
export function realta(state, p) {
  const { ruolo, funzione } = state.answers;
  const conf = Object.fromEntries(p.dimensioni.map((d) => [d.asse, d.sicurezza]));
  const coerenza = creaCoerenza({ titolo: ruolo.testo, funzione: funzione.v, settore: state.answers.settore?.v });
  const classifica = rankRoles(p.assi, conf);
  const voce = ({ role, match }) => ({ id: role.id, nome: role.nome, desc: role.desc, fascia: match < SOGLIA_LONTANO ? 'diverso' : fasciaDi(match).testo, match });
  const normali = classifica.filter((x) => !x.role.bonus);
  const stesso = coerenza ? normali.filter((x) => coerenza(x.role.id) >= COERENTE) : [];
  const vicini = [...stesso.slice(0, 3), ...normali.filter((x) => !stesso.includes(x)).sort((x, y) => (coerenza ? coerenza(y.role.id) - coerenza(x.role.id) : 0) || y.raw - x.raw)].slice(0, 3);
  const altrove = coerenza ? normali.slice(0, 5).filter((x) => x.match >= 83 && coerenza(x.role.id) < COERENTE && !vicini.includes(x)).slice(0, 2) : [];
  const trovato = ruoloDaTitolo(ruolo.testo);
  let tuo = null;
  if (trovato) {
    const x = classifica.find((y) => y.role === trovato);
    // Dove il catalogo e le vostre risposte danno importanza diversa.
    const differenze = AXES.map((k, i) => ({ k, d: Math.abs(trovato.assi[i] - p.assi[k]) })).filter((y) => y.d >= 25)
      .sort((y, z) => z.d - y.d).slice(0, 2).map((y) => y.k);
    tuo = { ...voce(x), lontano: x.match < SOGLIA_LONTANO, differenze };
  }
  return { mestiereNoto: !!coerenza, vicini: vicini.map(voce), altrove: altrove.map(voce), tuo };
}

// ─── REPORT ────────────────────────────────────────────────────
// `assi` e `sintesi` restano dove li tenevano le ricerche create prima.
export function creaReport(state) {
  const a = state.answers;
  const p = profilo(state);
  const r = realta(state, p);
  const tuttiRischi = rischi(state, p, r.tuo);
  const tempi = PERCORSO.filter((x) => x.mossa && /^(dil|sld|scene):/.test(x.key)).map((x) => a[x.key].ms).filter(Number.isFinite);
  const veloci = tempi.length >= 6 && tempi.filter((ms) => ms < 1200).length >= tempi.length * 0.6;
  return {
    tipo: 'lampo_azienda',
    v: VERSIONE,
    sintesi: sintesi(a.ruolo.testo, p),
    assi: p.assi,
    contesto: {
      ruolo: a.ruolo.testo,
      livello: LIVELLO[a.ruolo.livello].testo,
      funzione: SCELTE.funzione[a.funzione.v].testo,
      settore: a.settore.v === 'altro' ? null : SCELTE.settore[a.settore.v].testo,
      compila: SCELTE.compila[a.compila.v].breve,
      motivo: SCELTE.motivo[a.motivo.v].breve,
      junior: a.ruolo.livello === 'junior',
    },
    dimensioni: p.dimensioni,
    indispensabili: a.indispensabili.v.map((id) => MULTI.indispensabili[0][id].testo),
    allarmi: a.allarmi.v.map((id) => MULTI.allarmi[0][id].testo),
    team: { abbonda: a.abbonda.v.map((k) => TEAM[k]), manca: a.manca.v.map((k) => TEAM[k]) },
    esperienza: SCELTE.esperienza[a.esperienza.v].breve,
    rischi: tuttiRischi.slice(0, MAX_RISCHI),
    domande: domande(state, p),
    realta: r,
    // Quello che serve al match (match-engine.js): solo codici, nessun dato dell'azienda.
    ricerca: {
      funzione: a.funzione.v, settore: a.settore.v, livello: a.ruolo.livello, compila: a.compila.v,
      indispensabili: [...a.indispensabili.v], allarmi: [...a.allarmi.v],
      confermato: a.anteprima.v === 'ok', veloci,
      contraddizioni: tuttiRischi.map((x) => x.id).filter((id) => CONTRADDIZIONI.includes(id)),
    },
    scene_ai: SCENE_ORDINE.filter((id) => state.scene[id]?.fonte === 'ai').length,
    nota: veloci ? 'Le risposte sono state molto veloci: prendete questo profilo come una prima bozza e rileggetelo con calma.' : null,
  };
}
