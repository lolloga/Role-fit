// RoleFit — prova con 100 personas SINTETICHE (non utenti veri).
//
// Cosa fa: ogni persona (tests/personas/personas-data.mjs) fa il test rapido
// (Lampo), poi "Più precisione", poi il test a capitoli, usando il motore e i
// contenuti VERI del repository (js/v2-engine.js, js/lampo-engine.js,
// js/v2-items.js, js/v2-roles.js). Ruoli e percentuali sono calcolati dal
// codice, non inventati. Ogni persona è ripetuta più volte con semi diversi
// (come se rifacesse il test in giorni diversi) per avere percentuali stabili.
//
// Due tipi di numeri, da non confondere:
//  - CALCOLATI dal motore: profilo, ruoli, percentuali, mosse, precisione.
//  - IPOTESI di comportamento (abbandoni, esitazioni, tempi, gradimento):
//    parametri scritti qui sotto, ragionevoli ma NON misurati su persone vere.
//    Servono a vedere dove il test è fragile; i numeri vanno confermati con
//    utenti reali.
//
// Uso:  node tests/personas/personas-100.mjs            (scrive docs/PERSONAS-100.md e .json)
//       SEED=5 LAMPO_REP=10 node tests/personas/personas-100.mjs --stampa
// Deterministico: stesso SEED, stesso risultato.

import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(QUI, '../..');
const E = await import(path.join(ROOT, 'js/v2-engine.js'));
const L = await import(path.join(ROOT, 'js/lampo-engine.js'));
const { AXES, CARDS, DILEMMAS, MONDI, BACKGROUND, FAMIGLIE, LIVELLI_PERSONA } = await import(path.join(ROOT, 'js/v2-items.js'));
const { ROLES } = await import(path.join(ROOT, 'js/v2-roles.js'));
const { leggiPersonas } = await import('./personas-data.mjs');
const PRIMA = JSON.parse(readFileSync(path.join(QUI, 'baseline-prima.json'), 'utf8'));

export const SEED = Number(process.env.SEED || 2026);
export const LAMPO_REP = Number(process.env.LAMPO_REP || 20); // ripetizioni di Lampo (+ Più precisione) per persona
export const CAPITOLI_REP = Number(process.env.CAPITOLI_REP || 6);

// ─── utilità ────────────────────────────────────────────────────────────
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const pct = (x, d = 0) => (Number.isFinite(x) ? `${(100 * x).toFixed(d)}%` : '—');
const num = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—');
const mediana = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor((b.length - 1) / 2)] : NaN; };
const corr = (x, y) => { const n = x.length; const mx = media(x), my = media(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxy / Math.sqrt(sxx * syy || 1); };
const RUOLO = Object.fromEntries(ROLES.map((r) => [r.id, r]));
const SEED_FLUSSO = { lampo: 11, capitoli: 29, abbandono: 47, gate: 53, livello: 61 };
const seedDi = (id, rep, flusso) => (SEED * 1000003 + id * 7919 + rep * 104729 + SEED_FLUSSO[flusso] * 15485863) >>> 0;

// ─── IPOTESI DI COMPORTAMENTO (non misurate) ────────────────────────────
export const IPOTESI = {
  // rumore nelle risposte: più alto con meno confidenza digitale e meno pazienza
  sigma: (P) => 8 + 2 * (5 - P.digitale) + 1.5 * (5 - P.pazienza),
  // i mestieri lontani dall'ufficio rispondono alle scene d'ufficio con più incertezza
  sigmaScenaManuale: 4,
  // "forse" in più sulle carte per chi esita
  pForse: (P) => 0.04 * (5 - P.pazienza) + 0.02 * (5 - P.digitale),
  // cursori meno decisi per chi ha meno confidenza digitale
  centraCursore: (P) => 1 - 0.05 * (5 - P.digitale),
  // risposte "per finire" nella seconda metà: sempre il primo lato
  pPerFinire: (P) => 0.05 * (5 - P.pazienza),
  // tempo di risposta (ms), mediana
  msMediana: (P) => (1700 + 330 * (5 - P.digitale) + 90 * P.pazienza) * (0.75 + 0.1 * P.pazienza),
  // probabilità di lasciare a ogni passaggio, prima dei moltiplicatori
  abbandono: { intro: 0.012, nome: 0.012, momento: 0.006, mondi: 0.018, card: 0.0035, dil: 0.0055, sld: 0.009, scene: 0.013, 'scene:budget': 0.035, 'scene:energia': 0.022, background: 0.01, aspirazione: 0.022, racconto: 0.035, capitolo: 0.006, altro: 0.005 },
  moltiplicatore: (P, tipo, posizione) => 0.5 * (1 + 0.3 * (5 - P.pazienza)) * (1 + 0.1 * (5 - P.digitale)) * (1 + posizione / 60)
    * (P.solo_telefono && (tipo === 'aspirazione' || tipo === 'racconto' || tipo === 'nome') ? 1.35 : 1)
    * (P.scettico_ai && tipo === 'racconto' ? 1.4 : 1),
  // dopo il risultato, davanti alla richiesta dell'email
  abbandonoEmail: (P) => clamp(0.12 + 0.04 * (5 - P.digitale) + 0.1 * (P.scettico_ai ? 1 : 0) + (P.pazienza <= 2 ? 0.05 : 0), 0, 0.6),
  // chi tocca "Più precisione"
  usaPrecisione: (P, compat1) => clamp(0.3 + 0.07 * (P.pazienza - 3) + (compat1 < 85 ? 0.1 : 0) + (P.digitale >= 4 ? 0.05 : -0.05), 0.05, 0.8),
  // tempo reale rispetto alle stime del motore
  fattoreTempo: (P) => 0.8 + 0.12 * (5 - P.digitale) + (P.eta >= 50 ? 0.12 : 0),
  // Alla domanda sul livello di oggi: quasi tutti dicono il vero, chi sbaglia si
  // mette più spesso un gradino sopra che sotto, qualcuno non risponde.
  livello: { sopra: 0.12, sotto: 0.05, tace: 0.03 },
  // Scene "cosa fai di giorno in giorno" (famiglie di ruoli): la persona sceglie
  // l'opzione che descrive il suo ruolo con questa probabilità, altrimenti a caso.
  // È un'IPOTESI FORTE e in parte circolare (le opzioni le abbiamo scritte noi):
  // si usa solo come prova di sensibilità, mai per i numeri principali.
  pDiscriminante: (P) => clamp(0.8 - 0.04 * (5 - P.digitale) - 0.04 * (5 - P.pazienza), 0.4, 0.85),
};
// Come si risponde alle scene di famiglia. 'tratti' = stesso metodo di tutte le
// altre mosse (conta solo il profilo, mai il nome del ruolo): è la misura
// ufficiale. Numero (0, 0.5) o 'ipotesi' = prove di sensibilità.
let DISC = 'tratti';

// ─── persone ────────────────────────────────────────────────────────────
export function creaPersonas() {
  const lista = leggiPersonas(MONDI, BACKGROUND);
  lista.forEach((P) => {
    const r = mulberry32(SEED * 31 + P.id * 977);
    const ruolo = RUOLO[P.ruolo];
    P.ruoloNome = ruolo.nome;
    P.ruoloArea = ruolo.area;
    P.ruoloBonus = !!ruolo.bonus;
    // tratti veri: profilo del ruolo + scarto personale + un po' di variazione individuale
    P.tratti = Object.fromEntries(AXES.map((k, i) => [k, Math.round(clamp(ruolo.assi[i] + (P.scarti[k] || 0) + clamp(gauss(r), -1.6, 1.6) * 7.5, 5, 95))]));
    P.sigma = IPOTESI.sigma(P);
    P.manuale = P.etichette.includes('art') || ['tecnica', 'salute', 'ospitalita'].includes(ruolo.area);
  });
  // ruoli "vicini" per chi ha un ruolo tra i bonus (non possono stare tra i 3 principali)
  lista.filter((P) => P.ruoloBonus).forEach((P) => {
    const ranked = E.rankRoles(P.tratti, Object.fromEntries(AXES.map((k) => [k, 'alta'])), null).filter((x) => !x.role.bonus);
    P.ruoliVicini = ranked.slice(0, 3).map((x) => x.role.id);
  });
  // chi fa anche il test a capitoli come sottoinsieme confrontabile: tutti quelli con pazienza >= 3 (poi il motore calcola per tutti, ma l'abbandono vale per questo gruppo)
  lista.forEach((P) => { P.faCapitoli = P.pazienza >= 3; });
  return lista;
}

// Il livello vero nasce dall'età e dal momento. Il match non lo vede: vede solo
// quello che la persona dichiara, e può essere sbagliato.
export function livelloVero(P) {
  if (['studio', 'neolaureato'].includes(P.momento)) return 0;
  if (P.etichette.includes('mgr')) return 3;
  return P.eta >= 40 ? 2 : P.eta >= 27 ? 1 : 0;
}
function livelloDichiarato(P, rep) {
  const x = mulberry32(seedDi(P.id, rep, 'livello'))(); // sorte a parte: non sposta le altre risposte
  const { sopra, sotto, tace } = IPOTESI.livello;
  if (x < tace) return null;
  const n = livelloVero(P) + (x < tace + sopra ? 1 : x < tace + sopra + sotto ? -1 : 0);
  return LIVELLI_PERSONA[clamp(n, 0, 3)].id;
}

// ─── una sessione: risposte della persona ───────────────────────────────
export function esegui(P, flusso, rep, { affina = false } = {}) {
  const r = mulberry32(seedDi(P.id, rep, flusso));
  const lampo = flusso === 'lampo';
  const st = lampo ? L.createLampoState({ rand: r }) : E.createState({ rand: r });
  const next = lampo ? L.nextLampoStep : E.nextStep;
  const ans = lampo ? L.answerLampo : E.answer;
  const sigmaBase = P.sigma;
  const u = (asse, scena = false) => P.tratti[asse] + gauss(r) * (sigmaBase + (scena && P.manuale ? IPOTESI.sigmaScenaManuale : 0));
  const msMed = IPOTESI.msMediana(P);
  const ms = () => Math.max(200, Math.round(msMed * Math.exp(gauss(r) * 0.45)));
  const prima = Object.fromEntries(AXES.map((k) => [k, 0]));
  void prima;
  let risultatoBase = null;
  let nPrimaAffina = null;
  const perFinire = () => r() < IPOTESI.pPerFinire(P);
  const meta = () => st.trail.length >= (lampo ? 11 : 22);
  for (let g = 0; g < 300; g++) {
    const s = next(st);
    if (s.tipo === 'reveal') {
      if (lampo && risultatoBase === null) {
        risultatoBase = E.computeResult(st);
        nPrimaAffina = st.trail.length;
        if (affina && L.puoAffinare(st)) { L.affina(st); continue; }
      }
      break;
    }
    const k = s.key;
    if (s.tipo === 'intro' || s.tipo === 'capitolo') { ans(st, k, { seen: true }); continue; }
    if (s.tipo === 'nome') { ans(st, k, { v: P.nome.split(' ')[0] }); continue; }
    if (s.tipo === 'momento') { ans(st, k, { v: P.momento }); continue; }
    if (s.tipo === 'mondi') { ans(st, k, { v: P.mondi.slice(0, lampo ? 3 : 2) }); continue; }
    if (s.tipo === 'background') { ans(st, k, { v: P.background }); continue; }
    if (s.tipo === 'livello') { ans(st, k, { v: livelloDichiarato(P, rep) }); continue; }
    if (s.tipo === 'aspirazione' || s.tipo === 'racconto') { ans(st, k, { v: '' }); continue; }
    if (s.tipo === 'card') {
      const c = CARDS.find((x) => x.id === s.id);
      let val = P.tratti[c.asse];
      if (c.sec) val = val * (1 - c.sec.peso * 0.5) + P.tratti[c.sec.asse] * c.sec.peso * 0.5;
      const x = val + gauss(r) * sigmaBase;
      let v = x > 60 ? 'si' : x < 45 ? 'no' : 'forse';
      if (r() < IPOTESI.pForse(P)) v = 'forse';
      if (meta() && perFinire()) v = 'si';
      ans(st, k, { v, ms: ms() });
      continue;
    }
    if (s.tipo === 'dilemma' || s.tipo === 'slider') {
      const d = DILEMMAS.find((x) => x.id === s.id);
      const diff = u(d.a.asse) - u(d.b.asse);
      if (s.tipo === 'dilemma') {
        st.dilCorrente = s.id;
        let pick = diff >= 0 ? 'a' : 'b';
        if (meta() && perFinire()) pick = E.orderFor(st, 'dil:' + s.id, ['a', 'b'])[0];
        ans(st, k, { pick, ms: ms() });
      } else {
        let v = 50 + clamp(-diff * 1.3, -50, 50);
        v = 50 + (v - 50) * IPOTESI.centraCursore(P);
        if (meta() && perFinire()) v = E.orderFor(st, 'sld:' + s.id, ['a', 'b'])[0] === 'b' ? 80 : 20;
        ans(st, k, { v: Math.round(clamp(v, 0, 100)), ms: ms(), mosso: true });
      }
      continue;
    }
    if (s.tipo === 'scene') {
      const sc = E.sceneContent(st, s.id);
      const ut = sc.opzioni.map((o) => ({ id: o.id, u: u(o.asse, true) })).sort((a, b) => b.u - a.u);
      const scenaDef = FAMIGLIE.flatMap((f) => f.scene).find((x) => x.id === s.id);
      if (scenaDef && DISC !== 'tratti') {
        // prove di sensibilità: con probabilità p riconosce il proprio mestiere, altrimenti a caso
        const mio = scenaDef.opzioni.find((o) => o.ruoli.includes(P.ruolo));
        const p = DISC === 'ipotesi' ? IPOTESI.pDiscriminante(P) : DISC;
        const casuale = sc.opzioni[Math.floor(r() * sc.opzioni.length)].id;
        ans(st, k, { pick: mio && r() < p ? mio.id : casuale, ms: ms() });
        continue;
      }
      if (sc.tipo === 'rank') ans(st, k, { order: ut.slice(0, 3).map((x) => x.id), ms: ms() });
      else if (sc.tipo === 'pick') ans(st, k, { pick: ut[0].id, ms: ms() });
      else if (sc.tipo === 'twostep') ans(st, k, { first: ut[0].id, second: ut[1].id, ms: ms() });
      else if (sc.tipo === 'budget') {
        const tok = Object.fromEntries(sc.opzioni.map((o) => [o.id, 0]));
        for (let i = 0; i < sc.gettoni; i++) {
          let best = null, bv = -1e9;
          for (const o of sc.opzioni) { if (tok[o.id] >= sc.max) continue; const val = ut.find((x) => x.id === o.id).u - 12 * tok[o.id]; if (val > bv) { bv = val; best = o.id; } }
          tok[best]++;
        }
        ans(st, k, { tokens: tok, ms: ms() });
      } else if (sc.tipo === 'energia') {
        const en = [ut[0].id];
        if (ut[1].u > ut[0].u - 8) en.push(ut[1].id);
        const dr = sc.opzioni2.map((o) => ({ id: o.id, u: u(o.asse, true) })).sort((a, b) => a.u - b.u)[0].id;
        ans(st, k, { energia: en, drain: dr, ms: ms() });
      }
      continue;
    }
    throw new Error('passo sconosciuto: ' + s.tipo);
  }
  const finale = E.computeResult(st);
  return { st, base: risultatoBase || finale, finale, nPrimaAffina, trail: [...st.trail] };
}

// ─── abbandono: un passaggio alla volta ─────────────────────────────────
function tipoDiChiave(k) {
  if (k.startsWith('scene:')) return 'scene';
  if (k.startsWith('card:')) return 'card';
  if (k.startsWith('dil:')) return 'dil';
  if (k.startsWith('sld:')) return 'sld';
  return k.split(':')[0];
}
export function bucketDiChiave(k, flusso) {
  const t = tipoDiChiave(k);
  if (['intro', 'nome', 'momento', 'mondi'].includes(t)) return 'prologo (nome, momento, settori)';
  if (t === 'card') return 'carte (sì/no)';
  if (t === 'dil') return 'duelli (A o B)';
  if (t === 'sld') return 'cursori';
  if (t === 'scene') return 'scene della giornata';
  if (t === 'background' || t === 'aspirazione') return 'ultime domande (studi, ruolo in mente)';
  if (t === 'racconto') return 'racconto libero (scrivere/parlare)';
  if (t === 'capitolo') return 'schermate dei capitoli';
  return flusso === 'lampo' ? 'altro' : 'altro';
}
function passaggio(chiave, trail, i, flusso) {
  const t = tipoDiChiave(chiave);
  let base = IPOTESI.abbandono[t] ?? IPOTESI.abbandono.altro;
  if (t === 'scene') {
    const sc = E.sceneContent ? null : null; void sc;
  }
  return { base, tipo: t };
}
function abbandonoSu(P, trail, flusso, rep, statoScene) {
  const r = mulberry32(seedDi(P.id, rep, 'abbandono') + (flusso === 'lampo' ? 0 : 17));
  for (let i = 0; i < trail.length; i++) {
    const k = trail[i];
    let { base, tipo } = passaggio(k, trail, i, flusso);
    if (tipo === 'scene') {
      const tp = statoScene[k.slice(6)];
      if (tp === 'budget') base = IPOTESI.abbandono['scene:budget'];
      else if (tp === 'energia') base = IPOTESI.abbandono['scene:energia'];
    }
    const h = base * IPOTESI.moltiplicatore(P, tipo, i);
    if (r() < h) return { indice: i + 1, chiave: k, bucket: bucketDiChiave(k, flusso) };
  }
  return null;
}
function tipiScena(st) {
  const m = {};
  (st.trail || []).forEach((k) => { if (k.startsWith('scene:')) m[k.slice(6)] = E.sceneContent(st, k.slice(6)).tipo; });
  return m;
}

// ─── esito di un risultato per una persona ──────────────────────────────
function esito(P, res) {
  const top = res.ruoli.map((x) => x.id);
  const cand = res.candidati.map((x) => x.id);
  if (P.ruoloBonus) {
    const vicini = P.ruoliVicini;
    return {
      top1: false, top3: top.some((id) => vicini.includes(id)), top10: cand.some((id) => vicini.includes(id)),
      areaTop3: res.ruoli.some((x) => x.area === P.ruoloArea), bonusOk: res.bonus?.id === P.ruolo, bonus: true,
    };
  }
  return {
    top1: top[0] === P.ruolo, top3: top.includes(P.ruolo), top10: cand.includes(P.ruolo),
    areaTop3: res.ruoli.some((x) => x.area === P.ruoloArea), bonus: false,
  };
}

// ─── simulazione di una persona ─────────────────────────────────────────
export function simulaPersona(P) {
  const lampo = [], capitoli = [];
  for (let rep = 0; rep < LAMPO_REP; rep++) {
    const sessione = esegui(P, 'lampo', rep, { affina: true });
    const trailBase = sessione.trail.slice(0, sessione.nPrimaAffina);
    const trailAff = sessione.trail.slice(sessione.nPrimaAffina);
    const scene = tipiScena(sessione.st);
    const ab = abbandonoSu(P, trailBase, 'lampo', rep, scene);
    const rg = mulberry32(seedDi(P.id, rep, 'gate'));
    const compat1 = sessione.base.ruoli[0].match;
    const usa = rg() < IPOTESI.usaPrecisione(P, compat1);
    const abAff = !ab && usa ? abbandonoSu(P, trailAff, 'lampo', rep + 500, scene) : null;
    const gate = !ab && rg() < IPOTESI.abbandonoEmail(P);
    const fattore = IPOTESI.fattoreTempo(P);
    const secBase = L.secondiStimati(['intro', ...trailBase.slice(ab ? 0 : 0, ab ? ab.indice : trailBase.length)]) * fattore;
    lampo.push({
      rep, ab, abAff, usa, gate, compat1, mosse: trailBase.length, mosseAff: trailAff.length, sec: secBase,
      secAff: L.secondiStimati(trailAff) * fattore,
      base: sessione.base, aff: sessione.finale, eBase: esito(P, sessione.base), eAff: esito(P, sessione.finale),
      nomiBase: sessione.base.ruoli.map((x) => `${x.nome} ${x.match}%`), assiBase: sessione.base.assi, assiAff: sessione.finale.assi,
      qualita: sessione.base.qualita.livello, ruoliBase: sessione.base.ruoli, bonus: sessione.base.bonus,
      famiglia: trailAff.some((k) => k.startsWith('scene:fam-')),
    });
  }
  for (let rep = 0; rep < CAPITOLI_REP; rep++) {
    const sessione = esegui(P, 'capitoli', rep);
    const scene = tipiScena(sessione.st);
    const ab = abbandonoSu(P, sessione.trail, 'capitoli', rep, scene);
    capitoli.push({
      rep, ab, mosse: sessione.trail.length, sec: L.secondiStimati(['intro', ...sessione.trail.slice(0, ab ? ab.indice : sessione.trail.length)]) * IPOTESI.fattoreTempo(P) + 20,
      res: sessione.finale, e: esito(P, sessione.finale), assi: sessione.finale.assi, nomi: sessione.finale.ruoli.map((x) => `${x.nome} ${x.match}%`),
    });
  }
  return { P, lampo, capitoli };
}

// ─── aggregazione ───────────────────────────────────────────────────────
const tassi = (lista, f) => media(lista.map((x) => (f(x) ? 1 : 0)));

function perPersona(sim) {
  const { P, lampo, capitoli } = sim;
  const arrivano = lampo.filter((x) => !x.ab);
  const arrivanoC = capitoli.filter((x) => !x.ab);
  const baseSet = arrivano.length ? arrivano : lampo; // se mai arriva, si guarda comunque il risultato "se arrivasse"
  const aff = lampo; // la precisione si misura su tutte (a chi non la tocca si chiede di immaginare)
  const cSet = arrivanoC.length ? arrivanoC : capitoli;
  const abLampo = lampo.filter((x) => x.ab);
  const bucket = {};
  abLampo.forEach((x) => { bucket[x.ab.bucket] = (bucket[x.ab.bucket] || 0) + 1; });
  const buck = Object.entries(bucket).sort((a, b) => b[1] - a[1])[0];
  const abC = {};
  capitoli.filter((x) => x.ab).forEach((x) => { abC[x.ab.bucket] = (abC[x.ab.bucket] || 0) + 1; });
  const buckC = Object.entries(abC).sort((a, b) => b[1] - a[1])[0];
  const rep0 = lampo[0];
  const out = {
    id: P.id,
    lampo: {
      completa: tassi(lampo, (x) => !x.ab), email: tassi(lampo, (x) => !x.ab && !x.gate),
      top1: tassi(baseSet, (x) => x.eBase.top1), top3: tassi(baseSet, (x) => x.eBase.top3), top10: tassi(baseSet, (x) => x.eBase.top10),
      areaTop3: tassi(baseSet, (x) => x.eBase.areaTop3),
      mosse: media(lampo.map((x) => x.mosse)), minuti: media(arrivano.length ? arrivano.map((x) => x.sec) : lampo.map((x) => x.sec)) / 60,
      qualitaAttenzione: tassi(baseSet, (x) => x.qualita === 'attenzione'), compat1: media(baseSet.map((x) => x.compat1)),
      abbandonoPrincipale: buck ? buck[0] : null, replica0: rep0.nomiBase, replica0Hit: rep0.eBase,
      replica0Ab: rep0.ab, bonusOk: tassi(baseSet, (x) => x.eBase.bonusOk),
    },
    precisione: {
      usa: media(lampo.map((x) => (x.usa ? 1 : 0))),
      top1: tassi(aff, (x) => x.eAff.top1), top3: tassi(aff, (x) => x.eAff.top3), top10: tassi(aff, (x) => x.eAff.top10),
      areaTop3: tassi(aff, (x) => x.eAff.areaTop3), mosse: media(lampo.map((x) => x.mosseAff)),
      abbandono: tassi(lampo.filter((x) => !x.ab && x.usa), (x) => !!x.abAff),
      replica0: rep0.aff.ruoli.map((x) => `${x.nome} ${x.match}%`),
    },
    capitoli: {
      completa: tassi(capitoli, (x) => !x.ab),
      top1: tassi(cSet, (x) => x.e.top1), top3: tassi(cSet, (x) => x.e.top3), top10: tassi(cSet, (x) => x.e.top10), areaTop3: tassi(cSet, (x) => x.e.areaTop3),
      mosse: media(capitoli.map((x) => x.mosse)), minuti: media(arrivanoC.length ? arrivanoC.map((x) => x.sec) : capitoli.map((x) => x.sec)) / 60,
      abbandonoPrincipale: buckC ? buckC[0] : null, replica0: capitoli[0].nomi,
    },
    accordo: {
      // lo stesso primo ruolo tra Lampo e capitoli, replica per replica
      top1: media(lampo.slice(0, CAPITOLI_REP).map((x, i) => (x.ruoliBase[0].id === capitoli[i].res.ruoli[0].id ? 1 : 0))),
      top3: media(lampo.slice(0, CAPITOLI_REP).map((x, i) => (x.ruoliBase.filter((r) => capitoli[i].res.ruoli.some((c) => c.id === r.id)).length >= 2 ? 1 : 0))),
    },
  };
  // errori sulle dimensioni
  out.errori = Object.fromEntries(AXES.map((k) => [k, {
    lampo: media(baseSet.map((x) => Math.abs(x.assiBase[k] - P.tratti[k]))),
    aff: media(aff.map((x) => Math.abs(x.assiAff[k] - P.tratti[k]))),
    capitoli: media(cSet.map((x) => Math.abs(x.assi[k] - P.tratti[k]))),
    segnoLampo: media(baseSet.map((x) => x.assiBase[k] - P.tratti[k])),
    segnoAff: media(aff.map((x) => x.assiAff[k] - P.tratti[k])),
    segnoCapitoli: media(cSet.map((x) => x.assi[k] - P.tratti[k])),
  }]));
  out.corrLampo = media(baseSet.map((x) => corr(AXES.map((k) => P.tratti[k]), AXES.map((k) => x.assiBase[k]))));
  out.corrAff = media(aff.map((x) => corr(AXES.map((k) => P.tratti[k]), AXES.map((k) => x.assiAff[k]))));
  out.corrCapitoli = media(cSet.map((x) => corr(AXES.map((k) => P.tratti[k]), AXES.map((k) => x.assi[k]))));
  // varietà dei tre ruoli e distanza tra le percentuali
  out.varieta = media(baseSet.map((x) => new Set(x.ruoliBase.map((r) => r.area)).size));
  out.stessaArea3 = tassi(baseSet, (x) => new Set(x.ruoliBase.map((r) => r.area)).size === 1);
  out.scartoTop1Top3 = media(baseSet.map((x) => x.ruoliBase[0].match - x.ruoliBase[2].match));
  return out;
}

// ─── gruppi per la lettura dei bias ─────────────────────────────────────
function gruppi(P) {
  const g = [];
  g.push(P.eta < 25 ? 'età: sotto i 25' : P.eta < 35 ? 'età: 25-34' : P.eta < 50 ? 'età: 35-49' : 'età: 50 e più');
  g.push(P.digitale <= 2 ? 'digitale: bassa (1-2)' : P.digitale === 3 ? 'digitale: media (3)' : 'digitale: alta (4-5)');
  g.push(P.solo_telefono ? 'dispositivo: solo telefono' : P.dispositivo === 'computer' ? 'dispositivo: solo computer' : 'dispositivo: telefono e computer');
  g.push(P.scettico_ai ? 'scettico verso l\'AI: sì' : 'scettico verso l\'AI: no');
  g.push(P.pazienza <= 2 ? 'pazienza: poca (1-2)' : P.pazienza === 3 ? 'pazienza: media (3)' : 'pazienza: molta (4-5)');
  const fase = { studio: 'fase: studia', neolaureato: 'fase: neolaureato', incerto: 'fase: lavora, dubbioso', anni: 'fase: lavora da anni, qualcosa non torna', conferma: 'fase: cerca conferma', cambio: 'fase: vuole cambiare' };
  g.push(fase[P.momento]);
  g.push('area del ruolo: ' + P.ruoloArea);
  return g;
}
const AREE_GRANDI = {
  'dati e finanza': ['dati', 'finanza'], tecnologia: ['tecnologia'], 'prodotto e design': ['prodotto'], 'comunicazione e marketing': ['comunicazione', 'marketing'],
  'vendite': ['vendite'], 'consulenza e organizzazione': ['consulenza'], 'persone, educazione, salute': ['persone', 'educazione', 'salute'],
  'tecnica e manuale': ['tecnica'], 'istituzioni e cultura': ['istituzioni', 'cultura'], 'ospitalità': ['ospitalita'],
};

export function aggrega(sims, risultati) {
  const N = sims.length;
  const bonusP = sims.filter((s) => s.P.ruoloBonus).map((s) => s.P.id);
  const normali = risultati.filter((r) => !bonusP.includes(r.id));
  const tutti = (f) => media(risultati.map(f));
  const nor = (f) => media(normali.map(f));
  const lampoTutte = sims.flatMap((s) => s.lampo);
  const capTutte = sims.flatMap((s) => s.capitoli);
  const G = {};
  sims.forEach((s, i) => gruppi(s.P).forEach((g) => { (G[g] ||= []).push(i); }));
  const righeGruppi = Object.entries(G).sort((a, b) => a[0].localeCompare(b[0], 'it')).map(([g, idx]) => {
    const sub = idx.map((i) => risultati[i]);
    const subN = sub.filter((r) => !bonusP.includes(r.id));
    return {
      gruppo: g, n: idx.length, lampoCompleta: media(sub.map((r) => r.lampo.completa)), capCompleta: media(sub.map((r) => r.capitoli.completa)),
      top3Lampo: media(subN.map((r) => r.lampo.top3)), top3Aff: media(subN.map((r) => r.precisione.top3)), top3Cap: media(subN.map((r) => r.capitoli.top3)),
      top10Lampo: media(subN.map((r) => r.lampo.top10)), minuti: media(sub.map((r) => r.lampo.minuti)), nNormali: subN.length,
    };
  });
  // aree grandi (solo ruoli principali)
  const righeAree = Object.entries(AREE_GRANDI).map(([nome, aree]) => {
    const idx = sims.map((s, i) => (aree.includes(s.P.ruoloArea) && !s.P.ruoloBonus ? i : -1)).filter((i) => i >= 0);
    const sub = idx.map((i) => risultati[i]);
    return { area: nome, n: idx.length, top1: media(sub.map((r) => r.lampo.top1)), top3: media(sub.map((r) => r.lampo.top3)), top10: media(sub.map((r) => r.lampo.top10)), top3Aff: media(sub.map((r) => r.precisione.top3)), top3Cap: media(sub.map((r) => r.capitoli.top3)), areaTop3: media(sub.map((r) => r.lampo.areaTop3)) };
  });
  // dimensioni: errore medio e segno
  const dim = AXES.map((k) => {
    const lista = risultati.map((r, i) => ({ r, P: sims[i].P }));
    const veri = sims.map((s) => s.P.tratti[k]);
    const alti = lista.filter((x) => x.P.tratti[k] >= 65), bassi = lista.filter((x) => x.P.tratti[k] <= 35);
    return {
      dim: k, sd: Math.sqrt(media(veri.map((v) => (v - media(veri)) ** 2))),
      erroreLampo: media(lista.map((x) => x.r.errori[k].lampo)), erroreAff: media(lista.map((x) => x.r.errori[k].aff)), erroreCap: media(lista.map((x) => x.r.errori[k].capitoli)),
      segnoLampo: media(lista.map((x) => x.r.errori[k].segnoLampo)),
      segnoAltiLampo: media(alti.map((x) => x.r.errori[k].segnoLampo)), segnoBassiLampo: media(bassi.map((x) => x.r.errori[k].segnoLampo)),
      nAlti: alti.length, nBassi: bassi.length,
      corrLampo: corr(veri, lista.map((x) => media([x.r.errori[k].segnoLampo]) + x.P.tratti[k])),
      corrAff: corr(veri, lista.map((x) => x.r.errori[k].segnoAff + x.P.tratti[k])),
      corrCap: corr(veri, lista.map((x) => x.r.errori[k].segnoCapitoli + x.P.tratti[k])),
    };
  });
  // ruoli: sotto/sovra rappresentati nel primo posto di Lampo
  const conta = {}, contaTop3 = {};
  lampoTutte.forEach((x) => { const n = x.ruoliBase[0].id; conta[n] = (conta[n] || 0) + 1; x.ruoliBase.forEach((r) => { contaTop3[r.id] = (contaTop3[r.id] || 0) + 1; }); });
  const attesi = {};
  sims.forEach((s) => { attesi[s.P.ruolo] = (attesi[s.P.ruolo] || 0) + 1; });
  const totTop1 = lampoTutte.length;
  const principali = ROLES.filter((r) => !r.bonus);
  const ruoliTab = principali.map((r) => ({
    id: r.id, nome: r.nome, area: r.area, persone: attesi[r.id] || 0, atteso: (attesi[r.id] || 0) / N,
    top1: (conta[r.id] || 0) / totTop1, top3: (contaTop3[r.id] || 0) / totTop1,
  }));
  const sovra = ruoliTab.filter((x) => x.top1 > Math.max(2.5 * x.atteso, 0.03)).sort((a, b) => b.top1 - a.top1);
  const sotto = ruoliTab.filter((x) => x.persone >= 1 && x.top3 < 0.5 * x.atteso * 3).sort((a, b) => a.top3 - b.top3);
  const mai = ruoliTab.filter((x) => x.top3 === 0);
  const top5 = [...ruoliTab].sort((a, b) => b.top1 - a.top1).slice(0, 5);
  // confusioni: ruolo vero → primo ruolo sbagliato più frequente
  const conf = {};
  sims.forEach((s) => {
    if (s.P.ruoloBonus) return;
    s.lampo.forEach((x) => { const id = x.ruoliBase[0].id; if (id !== s.P.ruolo) { const k = `${s.P.ruoloNome} → ${x.ruoliBase[0].nome}`; conf[k] = (conf[k] || 0) + 1; } });
  });
  const confusioni = Object.entries(conf).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => [k, v / LAMPO_REP]);
  // bonus: il "ruolo che non ti aspetti"
  const bonusDati = sims.filter((s) => s.P.ruoloBonus).map((s, i) => ({ nome: s.P.nome, ruolo: s.P.ruoloNome, ok: media(s.lampo.map((x) => (x.eBase.bonusOk ? 1 : 0))), area: media(s.lampo.map((x) => (x.eBase.areaTop3 ? 1 : 0))), vicini: media(s.lampo.map((x) => (x.eBase.top3 ? 1 : 0))) }));
  // abbandoni per passaggio
  const bk = (lista, nomeFlusso) => {
    const c = {};
    lista.forEach((x) => { if (x.ab) c[x.ab.bucket] = (c[x.ab.bucket] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v / lista.length]);
  };
  const abLampoPos = {};
  lampoTutte.forEach((x) => { if (x.ab) abLampoPos[x.ab.indice] = (abLampoPos[x.ab.indice] || 0) + 1; });
  const lampoFinita = lampoTutte.filter((x) => !x.ab);
  const sessioni = {
    lampoCompleta: tassi(lampoTutte, (x) => !x.ab),
    lampoFinoEmail: tassi(lampoTutte, (x) => !x.ab && !x.gate),
    gateAbbandono: tassi(lampoFinita, (x) => x.gate),
    precisioneUso: tassi(lampoFinita, (x) => x.usa),
    precisioneAbbandono: tassi(lampoFinita.filter((x) => x.usa), (x) => !!x.abAff),
    capitoliCompleta: tassi(capTutte, (x) => !x.ab),
    capitoliCompletaSottoinsieme: media(sims.filter((s) => s.P.faCapitoli).flatMap((s) => s.capitoli).map((x) => (x.ab ? 0 : 1))),
    abLampo: bk(lampoTutte), abCap: bk(capTutte),
    mosseLampo: media(lampoTutte.map((x) => x.mosse)), mosseAff: media(lampoTutte.map((x) => x.mosseAff)), mosseCap: media(capTutte.map((x) => x.mosse)),
    minLampo: media(lampoFinita.map((x) => x.sec)) / 60, minAff: media(lampoFinita.map((x) => x.sec + x.secAff)) / 60,
    minCap: media(capTutte.filter((x) => !x.ab).map((x) => x.sec)) / 60,
    qualitaAttenzione: tassi(lampoFinita, (x) => x.qualita === 'attenzione'),
    stessaArea3: tutti((r) => r.stessaArea3), scartoTop1Top3: tutti((r) => r.scartoTop1Top3), compat1: media(lampoFinita.map((x) => x.compat1)),
    compatMediana: mediana(lampoFinita.map((x) => x.compat1)),
    accordoTop1: tutti((r) => r.accordo.top1), accordoTop3: tutti((r) => r.accordo.top3),
    abPos: abLampoPos,
  };
  const precisione = {
    lampo: { top1: nor((r) => r.lampo.top1), top3: nor((r) => r.lampo.top3), top10: nor((r) => r.lampo.top10), area: nor((r) => r.lampo.areaTop3), corr: tutti((r) => r.corrLampo) },
    aff: { top1: nor((r) => r.precisione.top1), top3: nor((r) => r.precisione.top3), top10: nor((r) => r.precisione.top10), area: nor((r) => r.precisione.areaTop3), corr: tutti((r) => r.corrAff) },
    capitoli: { top1: nor((r) => r.capitoli.top1), top3: nor((r) => r.capitoli.top3), top10: nor((r) => r.capitoli.top10), area: nor((r) => r.capitoli.areaTop3), corr: tutti((r) => r.corrCapitoli) },
    nNormali: normali.length, nBonus: bonusP.length,
    bonusLampoVicini: media(sims.filter((s) => s.P.ruoloBonus).map((s) => media(s.lampo.map((x) => (x.eBase.top3 ? 1 : 0))))),
    bonusAffVicini: media(sims.filter((s) => s.P.ruoloBonus).map((s) => media(s.lampo.map((x) => (x.eAff.top3 ? 1 : 0))))),
    bonusCapVicini: media(sims.filter((s) => s.P.ruoloBonus).map((s) => media(s.capitoli.map((x) => (x.e.top3 ? 1 : 0))))),
    bonusSlotOk: media(sims.filter((s) => s.P.ruoloBonus).map((s) => media(s.lampo.map((x) => (x.eBase.bonusOk ? 1 : 0))))),
  };
  // quante persone con ruolo difficile: hit top3 < 40%
  const mancati = sims.map((s, i) => ({ s, r: risultati[i] })).filter((x) => !x.s.P.ruoloBonus && x.r.lampo.top3 < 0.4).map((x) => ({ nome: x.s.P.nome, ruolo: x.s.P.ruoloNome, top3: x.r.lampo.top3, top10: x.r.lampo.top10, aff: x.r.precisione.top3, cap: x.r.capitoli.top3 }));
  return { N, righeGruppi, righeAree, dim, ruoliTab, sovra, sotto, mai, top5, confusioni, bonusDati, sessioni, precisione, mancati };
}

// ─── feedback qualitativo SIMULATO ──────────────────────────────────────
// Frasi scritte a mano e scelte in base ai segnali CALCOLATI (esito, tempi,
// abbandoni) e alle caratteristiche della persona. Non sono parole di utenti
// veri: sono ipotesi su cosa direbbe chi si trova in quella situazione.
export function voti(P, r) {
  const hit3 = r.lampo.top3, hit1 = r.lampo.top1, area = r.lampo.areaTop3;
  let riconoscimento = 1.6 + 2.0 * hit3 + 0.8 * hit1 + 0.7 * (area - hit3 > 0 ? area - hit3 : 0);
  if (r.lampo.qualitaAttenzione > 0.5) riconoscimento -= 0.5;
  if (r.lampo.compat1 < 80) riconoscimento -= 0.3;
  if (P.ruoloBonus) riconoscimento = 1.8 + 1.8 * r.lampo.areaTop3 + 0.8 * r.lampo.top3;
  riconoscimento = clamp(Math.round(riconoscimento), 1, 5);
  let utilita = riconoscimento;
  if (['studio', 'neolaureato', 'cambio'].includes(P.momento)) utilita += 0.5;
  if (P.scettico_ai) utilita -= 0.6;
  if (P.digitale <= 2) utilita -= 0.4;
  if (r.lampo.completa < 0.6) utilita -= 0.4;
  utilita = clamp(Math.round(utilita), 1, 5);
  return { riconoscimento, utilita };
}
const scelta = (lista, id, salto = 0) => lista[(id * 7 + salto * 13) % lista.length];
export function feedback(P, r, v) {
  const nome = P.nome.split(' ')[0];
  const hit3 = r.lampo.top3 >= 0.5, hit10 = r.lampo.top10 >= 0.5;
  const prima = [];
  if (P.solo_telefono) prima.push(scelta(['Dal telefono si legge bene e le carte sono comode da toccare.', 'Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice.', 'Il telefono va bene; avrei voluto vedere meglio quante mosse mancano.'], P.id));
  else if (P.digitale >= 4) prima.push(scelta(['Interfaccia pulita, moderna: mi dà l\'idea di un prodotto serio.', 'Bello l\'effetto delle stelle che si accendono, ma dopo un po\' è decorazione.', 'Grafica curata, rapida da capire.'], P.id));
  else if (P.digitale <= 2) prima.push(scelta(['All\'inizio non ero sicuro di aver capito cosa toccare.', 'Ho esitato sul cursore: non avevo mai usato una barra così per rispondere.', 'Un po\' di fatica a capire cosa vuol dire "trascinare" per rispondere.'], P.id));
  else prima.push(scelta(['Chiaro dal primo schermo: so cosa devo fare.', 'Semplice, senza troppi fronzoli.', 'Si capisce subito, e il "circa 20 mosse" mi tranquillizza.'], P.id));
  const ritmo = [];
  if (r.lampo.minuti > 3.6) ritmo.push('Per me ha preso più di tre minuti e mezzo: un po\' troppo per un test "lampo".');
  else if (P.pazienza <= 2) ritmo.push('Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.');
  else ritmo.push(scelta(['Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.', 'Veloce, mi è piaciuto che le domande cambiassero forma.', 'Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.'], P.id, 1));
  if (r.capitoli.minuti > 7) ritmo.push('Il test a capitoli, invece, l\'ho trovato lungo: oltre sette minuti.');
  const fiducia = [];
  if (P.ruoloBonus) fiducia.push(r.lampo.areaTop3 >= 0.5 ? 'I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.' : 'Mi ha proposto ruoli che non sento miei: il mio lavoro è un po\' fuori dalle categorie standard.');
  else if (hit3 && r.lampo.top1 >= 0.5) fiducia.push(scelta(['Il primo ruolo è esattamente quello a cui pensavo: mi fido.', 'Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.', 'Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.'], P.id, 2));
  else if (hit3) fiducia.push(scelta(['Il mio ruolo c\'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.', 'Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.', 'Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.'], P.id, 2));
  else if (hit10) fiducia.push(scelta(['I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.', 'Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no.', 'Non c\'è quello che faccio davvero; ci sono ruoli parenti.'], P.id, 2));
  else fiducia.push(scelta(['Non mi ci ritrovo: i tre ruoli sono lontani da ciò che faccio o voglio fare.', 'Mi ha dato tre ruoli che non c\'entrano con me: mi viene il dubbio che risponda a caso.'], P.id, 2));
  if (r.lampo.compat1 >= 90 && r.scartoTop1Top3 <= 3) fiducia.push('Le percentuali sono tutte tra l\'85 e il 90: mi sembra poco credibile che sia tutto così vicino.');
  const report = [];
  if (P.scettico_ai) report.push('Scoprire che il report lo scrive un\'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.');
  else if (v.utilita >= 4) report.push(scelta(['Il report mi dice "come arrivarci", che è quello che mi serviva.', 'Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.', 'Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.'], P.id, 3));
  else report.push(scelta(['Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".', 'Dal risultato non è chiaro cosa fare lunedì mattina.', 'Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.'], P.id, 3));
  const manca = [];
  if (P.manuale) manca.push(scelta(['Le giornate che descrive sono tutte da ufficio: io lavoro con le mani e ho dovuto immaginare.', 'Mancano domande sul lavoro pratico, con attrezzi e persone sul campo.', 'Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente.'], P.id, 4));
  else if (['studio', 'neolaureato'].includes(P.momento)) manca.push(scelta(['Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato.', 'Mi manca un collegamento con le facoltà e i primi stipendi.', 'Dopo il risultato vorrei una strada: cosa studiare, quali stage.'], P.id, 4));
  else if (['cambio', 'anni', 'incerto'].includes(P.momento)) manca.push(scelta(['Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero.', 'Mi manca un aiuto concreto per cambiare senza perdere reddito.', 'Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito.'], P.id, 4));
  else manca.push(scelta(['Vorrei vedere esempi di persone reali in quei ruoli.', 'Mi manca un riferimento alle aziende che assumono.', 'Vorrei poter rifare il test tra sei mesi e vedere cosa cambia.'], P.id, 4));
  let attrito = null;
  const ab = r.lampo.abbandonoPrincipale;
  if (ab && r.lampo.completa < 0.8) attrito = `Nelle ripetizioni in cui ho lasciato, è successo durante: ${ab}.`;
  else if (P.digitale <= 2) attrito = 'Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.';
  else if (P.solo_telefono) attrito = 'Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.';
  else if (P.scettico_ai) attrito = 'Attrito: l\'email prima del report mi fa pensare a una raccolta di contatti.';
  else attrito = 'Nessun attrito forte; il punto più lento è la richiesta dell\'email dopo il risultato.';
  const frasi = {
    alto: [
      `"Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — ${nome}`,
      `"Non pensavo che con così poche domande potesse centrare il mio mestiere." — ${nome}`,
      `"Il risultato mi ha dato una parola per quello che già sentivo." — ${nome}`,
    ],
    medio: [
      `"Ci sono vicino, ma mi sarei aspettato un risultato più netto." — ${nome}`,
      `"Direzione giusta, ruolo no: il mio non c'era." — ${nome}`,
      `"È un buon punto di partenza, ma non una risposta." — ${nome}`,
    ],
    basso: [
      `"Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — ${nome}`,
      `"Divertente, ma i ruoli non c'entrano con me." — ${nome}`,
      `"Mi sono fidato per tre minuti, poi ho visto i ruoli e ho smesso." — ${nome}`,
    ],
  };
  const classe = v.riconoscimento >= 4 ? 'alto' : v.riconoscimento >= 3 ? 'medio' : 'basso';
  let frase = scelta(frasi[classe], P.id, 5);
  if (P.scettico_ai && classe !== 'alto') frase = `"Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — ${nome}`;
  if (r.lampo.completa < 0.5) frase = `"Troppo lungo per me adesso: l'ho lasciato a metà e non l'ho ripreso." — ${nome}`;
  return { prima: prima.join(' '), ritmo: ritmo.join(' '), fiducia: fiducia.join(' '), report: report.join(' '), manca: manca.join(' '), attrito, frase };
}

// ─── problemi prioritizzati ─────────────────────────────────────────────
export function problemi(sims, risultati, A) {
  const N = sims.length;
  const f = (cond) => sims.filter((s, i) => cond(s, risultati[i])).length;
  const lista = [];
  const add = (o) => lista.push(o);
  const nonBonus = (s) => !s.P.ruoloBonus;
  add({
    id: 'P1', area: 'Risultato', titolo: 'Ruolo vero non tra i tre (ma tra i dieci)', tipo: 'calcolato',
    freq: f((s, r) => nonBonus(s) && r.lampo.top3 < 0.5 && r.lampo.top10 >= 0.5), nTot: N - A.precisione.nBonus,
    nota: 'Il test ci va vicino ma il ruolo giusto sta al 4°-10° posto.',
  });
  add({
    id: 'P2', area: 'Risultato', titolo: 'Ruolo vero fuori dai primi dieci', tipo: 'calcolato',
    freq: f((s, r) => nonBonus(s) && r.lampo.top10 < 0.5), nTot: N - A.precisione.nBonus, nota: 'Il test non intercetta il ruolo.',
  });
  add({
    id: 'P3', area: 'Risultato', titolo: 'I tre ruoli sono tutti della stessa area (poca varietà)', tipo: 'calcolato',
    freq: f((s, r) => r.stessaArea3 > 0.5), nTot: N, nota: 'Chi esce con tre ruoli simili non vede alternative.',
  });
  add({
    id: 'P4', area: 'Risultato', titolo: 'Percentuali del 1° e 3° ruolo vicinissime (≤3 punti)', tipo: 'calcolato',
    freq: f((s, r) => r.scartoTop1Top3 <= 3), nTot: N, nota: 'Le percentuali non aiutano a distinguere un ruolo dall\'altro.',
  });
  add({
    id: 'P5', area: 'Lampo', titolo: 'Profilo segnalato "da prendere come bozza" (risposte troppo veloci o uniformi)', tipo: 'calcolato (con ipotesi sul comportamento)',
    freq: f((s, r) => r.lampo.qualitaAttenzione > 0.3), nTot: N, nota: 'Chi risponde in fretta riceve un avviso: va spiegato meglio.',
  });
  add({
    id: 'P6', area: 'Lampo', titolo: 'Abbandono alto (meno del 70% arriva al risultato)', tipo: 'ipotesi di comportamento',
    freq: f((s, r) => r.lampo.completa < 0.7), nTot: N, nota: 'Concentrato tra chi ha poca pazienza e poca confidenza digitale.',
  });
  add({
    id: 'P7', area: 'Capitoli', titolo: 'Test a capitoli: meno del 60% arriva in fondo', tipo: 'ipotesi di comportamento',
    freq: f((s, r) => r.capitoli.completa < 0.6), nTot: N, nota: 'Il test lungo perde molte persone, specie con poco tempo.',
  });
  add({
    id: 'P8', area: 'Email / report', titolo: 'Probabile rinuncia davanti alla richiesta dell\'email (≥30%)', tipo: 'ipotesi di comportamento',
    freq: f((s) => IPOTESI.abbandonoEmail(s.P) >= 0.3), nTot: N, nota: 'Scettici verso l\'AI, poca confidenza digitale e poca pazienza.',
  });
  add({
    id: 'P9', area: 'Contenuti', titolo: 'Mestieri pratici/sanitari/ospitalità: scene da ufficio', tipo: 'ipotesi (rumore aggiuntivo) + calcolato',
    freq: f((s) => s.P.manuale), nTot: N, nota: 'Per costruzione rispondono con più incertezza alle scene d\'ufficio.',
  });
  add({
    id: 'P10', area: 'Risultato', titolo: 'Ruolo vero tra quelli "bonus": mai tra i tre principali', tipo: 'calcolato',
    freq: A.precisione.nBonus, nTot: N, nota: 'Il test non può suggerirli come primi tre per costruzione; esce al più nello slot "il ruolo che non ti aspetti".',
  });
  add({
    id: 'P11', area: 'Lampo', titolo: 'Più di 3 minuti e mezzo stimati', tipo: 'calcolato × ipotesi',
    freq: f((s, r) => r.lampo.minuti > 3.5), nTot: N, nota: 'Per chi ha meno confidenza digitale il "lampo" non è lampo.',
  });
  add({
    id: 'P12', area: 'Dimensioni', titolo: 'Leadership sottostimata in chi la ha alta (≥65)', tipo: 'calcolato',
    freq: f((s, r) => s.P.tratti.Leadership >= 65 && r.errori.Leadership.segnoLampo <= -6), nTot: f((s) => s.P.tratti.Leadership >= 65), nota: 'Il test "tira verso il centro" i valori alti.',
  });
  return lista;
}

// ─── scrittura del documento ────────────────────────────────────────────
const riga = (...c) => '| ' + c.join(' | ') + ' |';
const tab = (intest, righe) => [riga(...intest), riga(...intest.map(() => '---')), ...righe.map((r) => riga(...r))].join('\n');
const esc = (s) => String(s).replace(/\|/g, '/');


// ─── confronto prima/dopo (commit f96e264 → correzioni 1-3) ──────────────
function confrontoPrimaDopo(sims, risultati, A, sens) {
  const o = [];
  const Pr = A.precisione, S = A.sessioni, B = PRIMA.aggregato;
  const p1 = (x) => `${(x * 100).toFixed(1)}%`;
  const diff = (a, b) => { const x = ((b - a) * 100).toFixed(1); return Number(x) === 0 ? '0' : (x > 0 ? '+' : '') + x; };
  const prima = (i) => PRIMA.personas[String(sims[i].P.id)];
  const normali = sims.map((_, i) => i).filter((i) => !sims[i].P.ruoloBonus);
  const inFam = (i) => FAMIGLIE.some((f) => f.ruoli.includes(sims[i].P.ruolo));
  const M = (idx, get) => media(idx.map(get));
  const riga = (nome, a, b) => [nome, p1(a), p1(b), diff(a, b)];
  o.push('## 2b. Prima e dopo le tre correzioni\n');
  o.push(`"Prima" = commit \`${PRIMA.commit}\` (numeri salvati in \`tests/personas/baseline-prima.json\`). "Dopo" = codice attuale. Stesso seme, stesse personas, stesso metodo: si risponde in base al profilo, mai in base al nome del ruolo.\n`);
  o.push(tab([`Misura (${Pr.nNormali} personas con ruolo principale)`, 'Prima', 'Dopo', 'Differenza (punti)'], [
    riga('Lampo: ruolo vero al 1° posto', B.precisione.lampo.top1, Pr.lampo.top1),
    riga('Lampo: tra i 3', B.precisione.lampo.top3, Pr.lampo.top3),
    riga('Lampo: tra i 10', B.precisione.lampo.top10, Pr.lampo.top10),
    riga('Lampo + Più precisione: 1° posto', B.precisione.aff.top1, Pr.aff.top1),
    riga('Lampo + Più precisione: tra i 3', B.precisione.aff.top3, Pr.aff.top3),
    riga('Lampo + Più precisione: tra i 10', B.precisione.aff.top10, Pr.aff.top10),
    riga('Capitoli: 1° posto', B.precisione.capitoli.top1, Pr.capitoli.top1),
    riga('Capitoli: tra i 3', B.precisione.capitoli.top3, Pr.capitoli.top3),
    riga('Capitoli: tra i 10', B.precisione.capitoli.top10, Pr.capitoli.top10),
    riga('Stesso 1° ruolo tra Lampo e capitoli', B.sessioni.accordoTop1, S.accordoTop1),
    ['Distanza media tra la % del 1° e del 3° ruolo (punti)', num(B.sessioni.scartoTop1Top3), num(S.scartoTop1Top3), num(S.scartoTop1Top3 - B.sessioni.scartoTop1Top3)],
  ]) + '\n');
  o.push('**In breve: i numeri generali non si sono spostati.** Le correzioni 1 (tre ruoli alla pari) e 2 (fasce e dimensioni) cambiano come si legge il risultato, non il calcolo: le percentuali restano vicine come prima. La correzione 3 agisce solo in "Più precisione" e, con lo stesso metodo, le differenze sono dell\'ordine di un punto, cioè rumore della simulazione.\n');
  const base = sims.flatMap((s) => s.lampo.filter((x) => !x.ab));
  const FAS = ['molto', 'vicino', 'possibile'];
  o.push('### Correzione 2: come si leggono i tre ruoli di Lampo\n');
  o.push(tab(['', 'Molto vicino', 'Vicino', 'Possibile'], [0, 1, 2].map((i) => [`${i + 1}° ruolo`, ...FAS.map((f) => pct(media(base.map((x) => (x.ruoliBase[i].fascia === f ? 1 : 0)))))])) + '\n');
  o.push(`Tutti e tre i ruoli sono nella stessa fascia nel **${pct(media(base.map((x) => (new Set(x.ruoliBase.map((r) => r.fascia)).size === 1 ? 1 : 0))))}** dei risultati: lì la fascia non distingue, e dice la verità (sono alla pari). A distinguerli sono le due dimensioni e la descrizione.\n`);
  o.push('### Correzione 3: le famiglie che si confondevano\n');
  o.push('Le nuove scene chiedono che lavoro si preferisce fare ogni giorno. Quanto aiutino dipende da una cosa che la simulazione **non può sapere**: se le persone vere si riconoscono nella frase giusta. Quindi, oltre alla misura ufficiale, tre prove: risposte a caso, giuste una volta su due, giuste quasi sempre (40-85% secondo la persona). Le ultime due sono in parte circolari, perché le frasi le abbiamo scritte noi pensando a quei ruoli: **mostrano quanto si può guadagnare al massimo, non quanto si guadagna**.\n');
  const colonne = [(i) => prima(i).precisione, (i) => risultati[i].precisione, ...(sens ? [0, 0.5, 'ipotesi'].map((k) => (i) => sens[k][i].precisione) : [])];
  const testa = ['Prima', 'Dopo, stesso metodo', 'Prova: a caso', 'Prova: giuste 1 su 2', 'Prova: giuste quasi sempre'].slice(0, colonne.length);
  const gruppi = [
    ...FAMIGLIE.map((f) => [f.nome, normali.filter((i) => f.ruoli.includes(sims[i].P.ruolo))]),
    ['Tutti gli altri ruoli', normali.filter((i) => !inFam(i))],
    ['Tutte le personas', normali],
  ];
  o.push('"Più precisione", ruolo vero al 1° posto / tra i 3:\n');
  o.push(tab(['Gruppo', 'Personas', ...testa], gruppi.map(([nome, idx]) => [nome, idx.length, ...colonne.map((c) => `${pct(M(idx, (i) => c(i).top1))} / ${pct(M(idx, (i) => c(i).top3))}`)])) + '\n');
  const nomi = ['Matteo Greco', 'Beatrice Rossi', 'Noemi Barone', 'Giulia Ferri'].map((n) => sims.findIndex((s) => s.P.nome === n));
  o.push(`Le persone indicate nel brief (${LAMPO_REP} prove a testa: differenze sotto i 15-20 punti possono essere caso):\n`);
  o.push(tab(['Persona', 'Ruolo vero', ...testa], nomi.map((i) => [sims[i].P.nome, sims[i].P.ruoloNome, ...colonne.map((c) => `${pct(c(i).top1)} / ${pct(c(i).top3)}`)])) + '\n');
  o.push(`Senza "Più precisione" per loro non cambia nulla (Lampo, tra i 3): ${nomi.map((i) => `${sims[i].P.nome} ${pct(prima(i).lampo.top3)} → ${pct(risultati[i].lampo.top3)}`).join(', ')}.\n`);
  o.push('**Scelta del peso.** La prima versione dava +4 / −1,5 punti e collegava le frasi alle dimensioni sbagliate (scrivere codice = Concretezza): con lo stesso metodo peggiorava i risultati. Ora le scene non toccano le 7 dimensioni e il peso è +2 / −0,7: il valore è stato scelto provandone quattro su queste stesse personas, perché è quello che non peggiora la misura ufficiale. Va confermato con persone vere.\n');
  return o.join('\n');
}

export function scrivi(sims, risultati, A, prob, sens = null) {
  const N = sims.length;
  const out = [];
  const P = (s) => s.P;
  const intro = existsSync(path.join(ROOT, 'docs/PERSONAS-100-sintesi.md')) ? readFileSync(path.join(ROOT, 'docs/PERSONAS-100-sintesi.md'), 'utf8').trim() : '';
  out.push(`# RoleFit — prova con ${N} personas sintetiche\n`);
  out.push('> **Avviso importante.** Queste non sono persone vere. Nomi, città e storie sono inventati e non contengono dati personali. Sono **personas simulate**: rispondono al test con il motore e i contenuti veri del repository, ma il loro comportamento (abbandoni, esitazioni, tempi, voti, frasi) è un\'**ipotesi**, non una misura. I numeri "calcolati" (profili, ruoli, percentuali, mosse) escono dal codice; i numeri "ipotesi" servono a vedere dove il test è fragile e vanno confermati con utenti reali.\n');
  out.push(`Generato da \`tests/personas/personas-100.mjs\` con seme ${SEED} (${N} personas × ${LAMPO_REP} ripetizioni di Lampo con "Più precisione" × ${CAPITOLI_REP} ripetizioni del test a capitoli). Rieseguibile e deterministico: \`node tests/personas/personas-100.mjs\`.\n`);
  if (intro) out.push(intro + '\n');
  // 1. metodo
  out.push('## 1. Come è fatta la prova\n');
  out.push('**Cosa è calcolato dal codice del repository**\n- le domande, le scene, i duelli e i cursori veri (anche l\'ordine adattivo di Lampo e le 6 mosse di "Più precisione");\n- il profilo sulle 7 dimensioni, i tre ruoli, le percentuali, la fiducia per dimensione, gli avvisi di qualità;\n- il numero di mosse e un tempo stimato dal motore.\n');
  out.push('**Cosa è ipotesi (parametri nel file, non misurati)**\n- quanto sbaglia o esita chi ha meno confidenza digitale o meno pazienza;\n- dove e quanto si abbandona; quanti toccano "Più precisione"; quanti si fermano davanti all\'email;\n- i voti di riconoscimento e utilità e le frasi: scelti da regole sui risultati calcolati e sulla situazione della persona.\n');
  out.push('Ogni persona ha un **ruolo vero o direzione** preso dalla libreria dei 95 ruoli, e **7 tratti** (profilo del ruolo + scarto personale + variazione individuale). Risponde in modo coerente ma non perfetto: rumore sulle risposte, "forse" in più, cursori meno decisi, e, per chi ha poca pazienza, risposte "per finire" nella seconda metà. Quindi l\'accuratezza qui è quella del motore **su persone che somigliano al ruolo che dichiarano**: nella realtà chi dice di fare il commercialista può rispondere in modo meno tipico.\n');
  out.push(`Il test a capitoli è stato simulato per tutte le personas; ${sims.filter((s) => s.P.faCapitoli).length} (quelle con pazienza ≥ 3) sono il sottoinsieme che "lo farebbe davvero" e su cui si legge il completamento. Le percentuali di precisione si calcolano su chi arriva al risultato.\n`);
  // 2. numeri chiave
  const S = A.sessioni, Pr = A.precisione;
  out.push('## 2. Numeri chiave\n');
  out.push(tab(['', 'Lampo', 'Lampo + Più precisione', 'Test a capitoli'], [
    ['Arriva al risultato (ipotesi)', pct(S.lampoCompleta), '—', pct(S.capitoliCompleta) + ` (sottoinsieme paziente: ${pct(S.capitoliCompletaSottoinsieme)})`],
    ['Mosse (calcolato)', num(S.mosseLampo), `${num(S.mosseLampo)} + ${num(S.mosseAff)}`, num(S.mosseCap)],
    ['Tempo stimato a testa, in minuti (calcolato × ipotesi)', num(S.minLampo), num(S.minAff), num(S.minCap)],
    [`Ruolo vero al 1° posto (${Pr.nNormali} personas)`, pct(Pr.lampo.top1), pct(Pr.aff.top1), pct(Pr.capitoli.top1)],
    ['Ruolo vero tra i primi 3', pct(Pr.lampo.top3), pct(Pr.aff.top3), pct(Pr.capitoli.top3)],
    ['Ruolo vero tra i primi 10', pct(Pr.lampo.top10), pct(Pr.aff.top10), pct(Pr.capitoli.top10)],
    ['Almeno un ruolo della stessa area nei primi 3', pct(Pr.lampo.area), pct(Pr.aff.area), pct(Pr.capitoli.area)],
    ['Profilo ricostruito (correlazione media con i tratti veri)', num(Pr.lampo.corr, 2), num(Pr.aff.corr, 2), num(Pr.capitoli.corr, 2)],
  ]) + '\n');
  out.push(`- Arrivano alla richiesta dell'email e la superano: **${pct(S.lampoFinoEmail)}** di chi inizia Lampo (ipotesi: ${pct(S.gateAbbandono)} di chi vede il risultato si ferma lì).\n- Usano "Più precisione": ${pct(S.precisioneUso)} di chi arriva al risultato (ipotesi); ${pct(S.precisioneAbbandono)} di loro la lascia a metà.\n- Stesso 1° ruolo tra Lampo e capitoli, nella stessa persona: **${pct(S.accordoTop1)}**; almeno 2 ruoli su 3 uguali: ${pct(S.accordoTop3)}.\n- Percentuale del primo ruolo: mediana ${num(S.compatMediana, 0)}%; scarto medio tra 1° e 3° ruolo: **${num(S.scartoTop1Top3)} punti**. Risultati con i tre ruoli tutti della stessa area: ${pct(S.stessaArea3)}.\n- Profili con avviso "prendilo come una bozza": ${pct(S.qualitaAttenzione)} di chi arriva al risultato.\n`);
  out.push(`**Personas con un ruolo "bonus"** (${Pr.nBonus}): il motore non può metterle tra i tre ruoli principali (solo nello slot "il ruolo che non ti aspetti"). Per loro si guarda se compare un ruolo "vicino" (i 3 più simili tra i ruoli principali): Lampo ${pct(Pr.bonusLampoVicini)}, con Più precisione ${pct(Pr.bonusAffVicini)}, capitoli ${pct(Pr.bonusCapVicini)}; il loro vero ruolo esce nello slot bonus nel ${pct(Pr.bonusSlotOk)} dei casi.\n`);
  // confronto prima/dopo le tre correzioni
  out.push(confrontoPrimaDopo(sims, risultati, A, sens));
  // abbandoni
  out.push('### Abbandoni per passaggio (ipotesi di comportamento)\n');
  out.push(tab(['Passaggio', 'Lampo: lascia qui (% di chi inizia)', 'Capitoli: lascia qui (% di chi inizia)'], [...new Set([...S.abLampo.map((x) => x[0]), ...S.abCap.map((x) => x[0])])].map((k) => [k, pct((S.abLampo.find((x) => x[0] === k) || [0, 0])[1], 1), pct((S.abCap.find((x) => x[0] === k) || [0, 0])[1], 1)])) + '\n');
  const pos = Object.entries(S.abPos).map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
  const tot = pos.reduce((a, x) => a + x[1], 0);
  let cum = 0; const fasce = { 'mosse 1-4 (prologo)': 0, 'mosse 5-10': 0, 'mosse 11-16': 0, 'mosse 17 e oltre': 0 };
  pos.forEach(([k, v]) => { if (k <= 4) fasce['mosse 1-4 (prologo)'] += v; else if (k <= 10) fasce['mosse 5-10'] += v; else if (k <= 16) fasce['mosse 11-16'] += v; else fasce['mosse 17 e oltre'] += v; cum += v; });
  void cum;
  out.push('Dove si lascia Lampo, per fascia di mosse: ' + Object.entries(fasce).map(([k, v]) => `${k}: ${pct(tot ? v / tot : 0)} degli abbandoni`).join('; ') + '.\n');
  // dimensioni
  out.push('### Dimensioni: dove il test sbaglia di più\n');
  out.push('Errore medio in punti (0-100) tra tratto vero e tratto misurato, e distorsione: media dell\'errore con segno per chi ha il tratto alto (≥65) o basso (≤35) — un numero negativo per i "alti" significa che il test li abbassa verso il centro.\n');
  out.push(tab(['Dimensione', 'Varietà vera (dev. standard)', 'Errore Lampo', 'Errore + precisione', 'Errore capitoli', 'Alti: scarto Lampo', 'Bassi: scarto Lampo'],
    [...A.dim].sort((a, b) => b.erroreLampo - a.erroreLampo).map((d) => [d.dim, num(d.sd, 1), num(d.erroreLampo), num(d.erroreAff), num(d.erroreCap), `${num(d.segnoAltiLampo)} (n=${d.nAlti})`, `${num(d.segnoBassiLampo)} (n=${d.nBassi})`])) + '\n');
  const peggiore = [...A.dim].sort((a, b) => b.erroreLampo - a.erroreLampo)[0];
  out.push(`La dimensione misurata peggio da Lampo è **${peggiore.dim}** (errore medio ${num(peggiore.erroreLampo)} punti). In tutte le dimensioni i valori estremi vengono "tirati verso il centro" (effetto della prudenza del motore con poche risposte).\n`);
  // gruppi
  out.push('## 3. Bias: chi viene letto meglio e chi peggio\n');
  out.push('Attenzione: per età, confidenza digitale e pazienza una parte della differenza è **costruita dalle ipotesi** (chi ha meno confidenza risponde con più rumore). Serve a misurare quanto il test regge, non a dire come sono davvero queste persone. Il gruppo per **area del ruolo** invece dipende solo da motore e libreria ruoli.\n');
  out.push(tab(['Gruppo', 'n', 'Arriva al risultato (Lampo)', 'Arriva in fondo (capitoli)', 'Ruolo vero tra i 3: Lampo', '+ Più precisione', 'Capitoli', 'Minuti Lampo'],
    A.righeGruppi.filter((g) => !g.gruppo.startsWith('area del ruolo')).map((g) => [g.gruppo, g.n, pct(g.lampoCompleta), pct(g.capCompleta), pct(g.top3Lampo), pct(g.top3Aff), pct(g.top3Cap), num(g.minuti)])) + '\n');
  out.push('### Per area di lavoro del ruolo vero (solo ruoli principali)\n');
  out.push(tab(['Area', 'n', 'Primo posto', 'Tra i 3', 'Tra i 10', 'Tra i 3 + precisione', 'Tra i 3 capitoli', 'Stessa area tra i 3'], A.righeAree.map((a) => [a.area, a.n, pct(a.top1), pct(a.top3), pct(a.top10), pct(a.top3Aff), pct(a.top3Cap), pct(a.areaTop3)])) + '\n');
  // ruoli
  out.push('## 4. Ruoli sovra e sottorappresentati\n');
  out.push(`Su ${LAMPO_REP * N} esecuzioni di Lampo i cinque ruoli che escono più spesso al primo posto sono: ${A.top5.map((x) => `${x.nome} (${pct(x.top1, 1)}, attesa ${pct(x.atteso, 1)})`).join('; ')}.\n`);
  out.push('**Escono troppo** (primo posto oltre 2,5 volte l\'atteso e almeno il 3%):\n');
  out.push(A.sovra.length ? tab(['Ruolo', 'Area', 'Personas con questo ruolo', 'Al 1° posto', 'Tra i 3'], A.sovra.map((x) => [x.nome, x.area, x.persone, pct(x.top1, 1), pct(x.top3, 1)])) + '\n' : 'Nessuno supera la soglia.\n');
  out.push(`**Non escono mai tra i 3** in nessuna esecuzione, pur essendo nella libreria (${A.mai.length}): ${A.mai.map((x) => x.nome).join(', ') || '—'}.\n`);
  out.push('**Ruoli sotto-rappresentati**: ruoli che hanno personas, ma compaiono tra i primi tre meno della metà di quanto "dovrebbero":\n');
  out.push(A.sotto.length ? tab(['Ruolo', 'Personas', 'Tra i 3 (quota delle esecuzioni)', 'Atteso'], A.sotto.slice(0, 15).map((x) => [x.nome, x.persone, pct(x.top3, 1), pct(x.atteso * 3, 1)])) + '\n' : 'Nessuno.\n');
  out.push('**Confusioni più frequenti** (ruolo vero → ruolo messo al primo posto, in media per ripetizione, sulle personas interessate):\n');
  out.push(tab(['Ruolo vero → primo ruolo mostrato', 'Quota delle esecuzioni'], A.confusioni.map(([k, v]) => [k, num(v, 2)])) + '\n');
  out.push('**Personas con ruolo bonus:**\n');
  out.push(tab(['Persona', 'Ruolo', 'Compare nello slot "ruolo che non ti aspetti"', 'Un ruolo vicino tra i 3', 'Area giusta tra i 3'], A.bonusDati.map((b) => [b.nome, b.ruolo, pct(b.ok), pct(b.vicini), pct(b.area)])) + '\n');
  if (A.mancati.length) {
    out.push(`**Personas il cui ruolo non esce quasi mai tra i tre (meno del 40% delle ripetizioni)** — ${A.mancati.length}:\n`);
    out.push(tab(['Persona', 'Ruolo', 'Lampo top 3', 'Lampo top 10', '+ precisione top 3', 'Capitoli top 3'], A.mancati.map((m) => [m.nome, m.ruolo, pct(m.top3), pct(m.top10), pct(m.aff), pct(m.cap)])) + '\n');
  }
  // problemi
  out.push('## 5. Problemi trovati, in ordine di priorità\n');
  out.push(`"Frequenza" = quante delle ${N} personas sono toccate dal problema. Quelli segnati "calcolato" escono dal motore; quelli "ipotesi" dipendono dal comportamento ipotizzato.\n`);
  out.push(tab(['#', 'Area', 'Problema', 'Frequenza', 'Tipo di evidenza', 'Nota'], prob.map((p) => [p.id, p.area, p.titolo, `${p.freq} su ${p.nTot}`, p.tipo, p.nota])) + '\n');
  // personas
  out.push(`## 6. Le ${N} personas: profilo ed esito sintetico\n`);
  out.push('Colonne: **Lampo ✓** = quota di ripetizioni in cui arriva al risultato (ipotesi); **T1/T3/T10** = il ruolo vero è 1°, tra i 3, tra i 10 (calcolato; per i ruoli "bonus" si contano i ruoli vicini); **+P T3** = tra i 3 dopo "Più precisione"; **Cap T3** = test a capitoli; **Min** = minuti stimati per Lampo; **Voto R/U** = riconoscimento e utilità da 1 a 5 (stima di regole, non voto di utenti veri); **Lascia a** = passaggio dove lascia più spesso.\n');
  const righe = sims.map((s, i) => {
    const r = risultati[i]; const v = voti(s.P, r);
    return [s.P.id, esc(s.P.nome), s.P.eta, esc(s.P.citta), esc(s.P.etichette.join(' ')), esc(s.P.ruoloNome) + (s.P.ruoloBonus ? ' *' : ''), pct(r.lampo.completa), pct(r.lampo.top1), pct(r.lampo.top3), pct(r.lampo.top10), pct(r.precisione.top3), pct(r.capitoli.top3), num(r.lampo.minuti), `${v.riconoscimento}/${v.utilita}`, esc(r.lampo.abbandonoPrincipale || '—')];
  });
  out.push(tab(['#', 'Nome', 'Età', 'Città', 'Etichette', 'Ruolo vero / direzione', 'Lampo ✓', 'T1', 'T3', 'T10', '+P T3', 'Cap T3', 'Min', 'Voto R/U', 'Lascia a'], righe) + '\n');
  out.push('\\* ruolo "bonus": non può stare tra i tre principali; per loro T1 non è significativo e T3/T10 contano i ruoli vicini.\n');
  // schede
  out.push('## 7. Schede: feedback simulato per persona\n');
  out.push('Ogni scheda unisce **evidenza calcolata** (ruoli e percentuali veri di una ripetizione, tassi di riuscita) e **feedback simulato** (impressioni scelte da regole). Il feedback è plausibile, non è la voce di persone reali.\n');
  sims.forEach((s, i) => {
    const r = risultati[i]; const v = voti(s.P, r); const fb = feedback(s.P, r, v);
    out.push(`### ${s.P.id}. ${s.P.nome}, ${s.P.eta} anni, ${s.P.citta}\n`);
    out.push(`- **Chi è:** ${s.P.studio}. ${s.P.situazione}. Obiettivo: ${s.P.obiettivo}. Digitale ${s.P.digitale}/5, pazienza ${s.P.pazienza}/5, ${s.P.dispositivo}${s.P.scettico_ai ? ', scettico verso l\'AI' : ''}.`);
    out.push(`- **Ruolo vero / direzione:** ${s.P.ruoloNome}${s.P.ruoloBonus ? ' (ruolo bonus)' : ''}. Tratti veri: ${AXES.map((k) => `${k.slice(0, 3)} ${s.P.tratti[k]}`).join(', ')}.`);
    out.push(`- **Calcolato — Lampo (1ª ripetizione):** ${r.lampo.replica0.join('; ')}${r.lampo.replica0Ab ? ` — in questa ripetizione lascia alla mossa ${r.lampo.replica0Ab.indice} (${r.lampo.replica0Ab.bucket})` : ''}. Ruolo vero 1°/3°/10°: ${pct(r.lampo.top1)}/${pct(r.lampo.top3)}/${pct(r.lampo.top10)} su ${LAMPO_REP} ripetizioni.`);
    out.push(`- **Calcolato — Più precisione:** ${r.precisione.replica0.join('; ')}. Tra i 3: ${pct(r.precisione.top3)}. **Capitoli:** ${r.capitoli.replica0.join('; ')}; tra i 3: ${pct(r.capitoli.top3)}; completa ${pct(r.capitoli.completa)}; ${num(r.capitoli.minuti)} min.`);
    out.push(`- **Simulato — impressione:** ${fb.prima} ${fb.ritmo}`);
    out.push(`- **Simulato — fiducia e riconoscimento (${v.riconoscimento}/5):** ${fb.fiducia}`);
    out.push(`- **Simulato — report (utilità ${v.utilita}/5):** ${fb.report}`);
    out.push(`- **Simulato — cosa manca:** ${fb.manca} ${fb.attrito}`);
    out.push(`- **Frase:** ${fb.frase}\n`);
  });
  // sintesi dei voti
  const vv = sims.map((s, i) => voti(s.P, risultati[i]));
  out.push('## 8. Voti simulati (regole, non utenti veri)\n');
  out.push(`Riconoscimento medio **${num(media(vv.map((x) => x.riconoscimento)))}/5**, utilità media **${num(media(vv.map((x) => x.utilita)))}/5**. Voti 4-5 al riconoscimento: ${pct(media(vv.map((x) => (x.riconoscimento >= 4 ? 1 : 0))))}; voti 1-2: ${pct(media(vv.map((x) => (x.riconoscimento <= 2 ? 1 : 0))))}.\n`);
  out.push('Regola usata: il riconoscimento sale se il ruolo vero è tra i primi tre e ancora di più se è il primo, scende se il profilo è segnalato o la percentuale del primo ruolo è bassa; l\'utilità parte dal riconoscimento e si corregge per fase (chi studia o cambia strada guadagna di più dal "come arrivarci"), scetticismo verso l\'AI e confidenza digitale.\n');
  return out.join('\n');
}

// ─── esecuzione ─────────────────────────────────────────────────────────
export function tutto({ disc = 'tratti', sensibilita = true } = {}) {
  DISC = disc;
  const personas = creaPersonas();
  const sims = personas.map(simulaPersona);
  DISC = 'tratti';
  const risultati = sims.map(perPersona);
  const A = aggrega(sims, risultati);
  const prob = problemi(sims, risultati, A);
  const out = { personas, sims, risultati, A, prob, sens: null };
  if (sensibilita) {
    out.sens = {};
    for (const p of [0, 0.5, 'ipotesi']) out.sens[p] = tutto({ disc: p, sensibilita: false }).risultati;
  }
  return out;
}

const direttamente = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direttamente) {
  const t0 = Date.now();
  const { sims, risultati, A, prob, sens } = tutto();
  const md = scrivi(sims, risultati, A, prob, sens);
  if (process.argv.includes('--stampa')) {
    console.log(JSON.stringify({ sessioni: A.sessioni, precisione: A.precisione, dim: A.dim.map((d) => [d.dim, d.erroreLampo, d.erroreAff, d.erroreCap, d.segnoAltiLampo]) }, null, 1));
  } else {
    writeFileSync(path.join(ROOT, 'docs/PERSONAS-100.md'), md + '\n');
    const dati = sims.map((s, i) => ({ id: s.P.id, nome: s.P.nome, eta: s.P.eta, citta: s.P.citta, ruolo: s.P.ruolo, tratti: s.P.tratti, esito: risultati[i] }));
    writeFileSync(path.join(ROOT, 'docs/personas-100-dati.json'), JSON.stringify({ seme: SEED, ripetizioni: { lampo: LAMPO_REP, capitoli: CAPITOLI_REP }, aggregato: { sessioni: A.sessioni, precisione: A.precisione, problemi: prob }, personas: dati }, null, 1) + '\n');
    console.log(`Scritto docs/PERSONAS-100.md (${md.length} caratteri) in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
