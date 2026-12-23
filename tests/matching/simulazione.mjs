// RoleFit, prova del match: 100 persone SIMULATE e 100 responsabili SIMULATI.
//
// 1. 100 persone inventate (tests/personas) fanno il test rapido con il motore
//    vero (lampo-engine.js, v2-engine.js). Dal risultato nasce il loro profilo.
// 2. 100 responsabili di 100 aziende inventate (aziende-100.mjs) fanno il test
//    aziende con il motore vero (azienda-engine.js) e ottengono il report.
// 3. Ogni ricerca passa da cercaMatch (match-engine.js) contro i 100 profili.
//
// LA VERITÀ È SIMULATA. Ogni persona ha tratti veri, un mestiere e un livello
// che il match non vede; ogni ricerca ha un bisogno vero che il match non vede.
// affinita() dice quanto si somigliano, con una formula scritta qui e diversa da
// quella del match. top1, top3 e top10 misurano se il match ritrova quella
// risposta attraverso due test rumorosi. NON dicono se un'assunzione vera
// andrebbe bene.
//
// Uso: node tests/matching/simulazione.mjs             scrive docs e profili demo
//      node tests/matching/simulazione.mjs --stampa    solo numeri
// Il confronto con il motore di prima sta in confronto.mjs.
// Deterministico: stessi semi, stesso risultato.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { creaPersonas, esegui, livelloVero, IPOTESI } from '../personas/personas-100.mjs';
import * as E from '../../js/v2-engine.js';
import * as AZ from '../../js/azienda-engine.js';
import * as I from '../../js/azienda-items.js';
import * as M from '../../js/match-engine.js';
import { CAMPI } from '../../js/v2-items.js';
import { ROLES } from '../../js/v2-roles.js';
import { campiDi } from '../../js/ruoli-funzioni.js';
import { audit } from './audit.mjs';
import { equita, coppie, altraVerita } from './equita.mjs';
import { leggiAziende, settoreRisposto, MODI } from './aziende-100.mjs';

const { AXES } = AZ;
const RUOLO = Object.fromEntries(ROLES.map((r) => [r.id, r]));
const LIV = I.LIVELLI.map((l) => l.id);
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const diAsse = (lista, k) => lista.find((x) => x.asse === k).id;
const gauss = (r) => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };

export const PROVE = 30;          // ripetizioni con semi diversi, per numeri stabili
export const PRIMA_PROVA = 1000;  // gli stessi semi pubblicati per il motore di prima
export const DEV = 0;              // semi 0-29: diagnosi e scelta delle correzioni sul divario tra gruppi
export const HOLDOUT_ETA = 3000;  // semi 3000-3029: tenuti da parte per la correzione su età ed esperienza, poi già visti
export const HOLDOUT = 4000;      // semi 4000-4029: tenuti da parte per la correzione tra funzioni, guardati una volta sola
export const NUOVA_PROVA = 2000;  // semi mai usati prima, né per scegliere le soglie (lì: 0-11 e 100-103) né altrove
export const RUMORE = { responsabile: 9, titolare: 12, hr: 14, altro: 14 }; // IPOTESI: chi è più lontano dal lavoro risponde con più incertezza

// ─── PERSONE ───────────────────────────────────────────────────
// 100 delle 102 personas: si tolgono le ultime due con un ruolo già presente.
export function persone() {
  const tutte = creaPersonas();
  const via = new Set();
  for (let i = tutte.length - 1; i > 0 && via.size < tutte.length - 100; i--) if (tutte.slice(0, i).some((x) => x.ruolo === tutte[i].ruolo)) via.add(i);
  return tutte.filter((_, i) => !via.has(i)).map((P, i) => ({ ...P, codice: `P-${String(i + 1).padStart(3, '0')}`, livelloVero: livelloVero(P) }));
}
// IPOTESI: dopo il risultato 7 persone su 10 rispondono a «Abbiamo capito bene?».
// Chi risponde riconosce il proprio mestiere, se è tra i tre, quasi sempre. Se non
// c'è, a volte sceglie un ruolo della stessa area, altrimenti indica un campo.
// Chi ha indicato il campo giusto, 6 volte su 10 indica anche il lavoro preciso.
// È un'ipotesi FAVOREVOLE: il confronto la prova anche a zero (nessuno conferma).
export const CONFERMA = { risponde: 0.7, riconosce: 0.85, stessaArea: 0.4, campoGiusto: 0.8, preciso: 0.6, notaErrore: 0.5 };
function conferma(P, st, risultato, prova) {
  const r = rng(P.id * 6131 + prova * 3301 + 7); // sorte a parte: non sposta le altre risposte
  if (r() >= CONFERMA.risponde) return;
  const errore = AXES.map((k) => [k, Math.abs(risultato.assi[k] - P.tratti[k])]);
  const medio = media(errore.map(([, e]) => e)) + gauss(r) * 3;
  const profilo = medio < 10 ? 'si' : medio < 17 ? 'parte' : 'no';
  const dubbi = errore.filter(([, e]) => e > 20 && r() < CONFERMA.notaErrore).map(([k]) => k);
  const mostrati = risultato.ruoli.map((x) => x.id);
  const vicino = mostrati.find((id) => RUOLO[id].area === RUOLO[P.ruolo].area);
  const [a, b, c, d] = [r(), r(), r(), r()];
  const scelto = mostrati.includes(P.ruolo) ? (a < CONFERMA.riconosce ? P.ruolo : null) : vicino && b < CONFERMA.stessaArea ? vicino : null;
  const campo = scelto ? null : c < CONFERMA.campoGiusto ? campiDi(P.ruolo)[0] : CAMPI[Math.floor(d * CAMPI.length)].id;
  const dice = campo && c < CONFERMA.campoGiusto && rng(P.id * 911 + prova * 53 + 3)() < CONFERMA.preciso; // sorte a parte anche qui
  E.confermaProfilo(st, { profilo, dubbi, ruolo: dice ? P.ruolo : scelto, campo });
}
export function profiloPersona(P, prova) {
  const affina = rng(P.id * 131 + prova * 977)() < IPOTESI.usaPrecisione(P, 85);
  const { finale, st } = esegui(P, 'lampo', prova, { affina });
  conferma(P, st, finale, prova);
  return M.profiloDaRisultato({ codice: P.codice, risultato: finale, contesto: E.contextOf(st), origine: 'simulato' });
}

// ─── RESPONSABILI ──────────────────────────────────────────────
// Il bisogno vero: il ruolo (o la media di due), spostato dal modo di operare,
// dal livello e da una parte che cambia da azienda ad azienda.
export function bisogno(A) {
  const r = rng(A.id * 7331 + 17);
  const modo = MODI[A.modo];
  return Object.fromEntries(AXES.map((k, i) => {
    let v = media(A.veri.map((id) => RUOLO[id].assi[i])) + (modo[k] || 0) + clamp(gauss(r), -1.6, 1.6) * 6;
    if (k === 'Leadership') v += A.livello === 'guida' ? 10 : A.livello === 'junior' ? -8 : 0;
    return [k, Math.round(clamp(v, 5, 95))];
  }));
}
// Un responsabile fa il test: ogni risposta segue il bisogno vero più il rumore.
export function reportResponsabile(A, prova) {
  const r = rng(A.id * 104729 + prova * 7919 + 5);
  const T = bisogno(A);
  const sigma = RUMORE[A.compila];
  const u = (k) => T[k] + gauss(r) * sigma;
  const s = AZ.creaStato(A.id * 1000 + prova);
  const metti = (k, v) => AZ.rispondi(s, k, { ...v, ms: 2500 + Math.round(r() * 4000) });
  const perValore = (n) => AXES.map((k) => [k, u(k)]).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k]) => k);
  let corretta = false;
  for (;;) {
    const p = AZ.prossimaMossa(s);
    if (p.tipo === 'fine') break;
    if (p.tipo === 'intro') metti(p.key, { v: true });
    else if (p.tipo === 'ruolo') metti(p.key, { testo: A.titolo, livello: A.livello });
    else if (p.key === 'settore') metti(p.key, { v: settoreRisposto(A.settore) });
    else if (p.key === 'funzione' || p.key === 'compila' || p.key === 'motivo') metti(p.key, { v: A[p.key] });
    else if (p.tipo === 'duello') { const d = I.DUELLI.find((x) => x.id === p.id); metti(p.key, { pick: u(d.a.asse) >= u(d.b.asse) ? 'a' : 'b' }); }
    else if (p.tipo === 'cursore') { const d = I.CURSORI.find((x) => x.id === p.id); metti(p.key, { v: Math.round(clamp(50 - (u(d.a.asse) - u(d.b.asse)) * 1.3, 0, 100) / 5) * 5 }); }
    else if (p.tipo === 'scena') { AZ.bloccaScena(s, p.id); metti(p.key, { pick: [...I.SCENE_ASSI[p.id]].map((k) => [k, u(k)]).sort((x, y) => y[1] - x[1])[0][0] }); }
    else if (p.tipo === 'gettoni') {
      const v = Object.fromEntries(AXES.map((k) => [k, u(k)]));
      const t = Object.fromEntries(AXES.map((k) => [k, 0]));
      for (let g = 0; g < I.GETTONI.gettoni; g++) t[AXES.filter((k) => t[k] < I.GETTONI.max).sort((x, y) => (v[y] - 12 * t[y]) - (v[x] - 12 * t[x]))[0]]++;
      metti(p.key, { tokens: t });
    } else if (p.tipo === 'anteprima') {
      // IPOTESI: metà di chi vede un gruppo lontano dal bisogno vero lo corregge.
      const d = AZ.profilo(s).dimensioni;
      const sposta = {};
      let molto = d.filter((x) => x.importanza === 'molto').length;
      for (const x of d) {
        if (x.importanza === 'molto' && T[x.asse] < 52 && r() < 0.5) { sposta[x.asse] = 'conta'; molto--; }
        if (x.importanza !== 'molto' && T[x.asse] >= 72 && molto < AZ.MAX_MOLTO && r() < 0.5) { sposta[x.asse] = 'molto'; molto++; }
      }
      corretta = Object.keys(sposta).length > 0;
      metti(p.key, corretta ? { v: 'no', sposta } : { v: 'ok' });
    } else if (p.key === 'abbonda') metti(p.key, { v: r() < 0.3 ? [] : [AXES[Math.floor(r() * 7)]] });
    else if (p.key === 'manca') metti(p.key, { v: perValore(3).filter((k) => !s.answers.abbonda.v.includes(k)).slice(0, r() < 0.3 ? 0 : 1) });
    else if (p.key === 'indispensabili') metti(p.key, { v: [...perValore(2).map((k) => diAsse(I.INDISPENSABILI, k)), ...(r() < 0.4 ? ['avvisa'] : [])] });
    else if (p.key === 'allarmi') metti(p.key, { v: [r() < 0.35 ? 'nasconde' : diAsse(I.ALLARMI, perValore(1)[0])] });
    else metti(p.key, { v: r() < 0.4 ? 'mai' : diAsse(I.ESPERIENZE, perValore(1)[0]) });
  }
  // Lo stesso controllo che fa il server prima di salvare.
  const pulito = AZ.convalidaStato(JSON.parse(JSON.stringify(s)));
  if (!pulito) throw new Error(`Percorso non valido: ${A.azienda}`);
  return { report: AZ.creaReport(pulito), corretta };
}

// ─── LA VERITÀ SIMULATA ────────────────────────────────────────
// Da 0 a 100: metà tratti (distanza semplice, senza le regole del match), 35%
// mestiere vero (lo stesso, o la stessa area del catalogo), 15% livello vero.
export const PESI_VERITA = { tratti: 0.5, mestiere: 0.35, livello: 0.15 };
// `sopra`: quanto costa ogni gradino di esperienza in più. Vale 35, come quella in
// meno; si cambia solo per la prova di sensibilità di equita.mjs.
export function affinita(A, T, P, sopra = 35) {
  const tratti = Math.max(0, 100 - 2 * Math.sqrt(media(AXES.map((k) => (P.tratti[k] - T[k]) ** 2))));
  const mestiere = A.veri.includes(P.ruolo) ? 100 : A.veri.some((id) => RUOLO[id].area === RUOLO[P.ruolo].area) ? 60 : 0;
  const livello = Math.max(0, 100 - (P.livelloVero > LIV.indexOf(A.livello) ? sopra : 35) * Math.abs(LIV.indexOf(A.livello) - P.livelloVero));
  return PESI_VERITA.tratti * tratti + PESI_VERITA.mestiere * mestiere + PESI_VERITA.livello * livello;
}

// ─── UNA PROVA INTERA: 100 × 100 ───────────────────────────────
export function unaProva(prova, gente = persone(), aziende = leggiAziende()) {
  const profili = gente.map((P) => profiloPersona(P, prova));
  const perCodice = Object.fromEntries(gente.map((P) => [P.codice, P]));
  const ricerche = aziende.map((A) => {
    const T = bisogno(A);
    const { report, corretta } = reportResponsabile(A, prova);
    const esito = M.cercaMatch(M.ricercaDaReport(report), profili, { ordine: true });
    const vere = gente.map((P) => ({ codice: P.codice, a: affinita(A, T, P) })).sort((x, y) => y.a - x.a || (x.codice < y.codice ? -1 : 1));
    const rangoVero = Object.fromEntries(vere.map((x, i) => [x.codice, i + 1]));
    const lista = esito.ordine.map((m) => m.codice);
    const mestiere = gente.filter((P) => A.veri.includes(P.ruolo)).map((P) => lista.indexOf(P.codice) + 1);
    return {
      A, T, report, corretta, esito, lista, vere, rangoVero, perCodice,
      posMigliore: lista.indexOf(vere[0].codice) + 1,
      posMestiere: mestiere.length ? Math.min(...mestiere) : null,
      nei10veri: lista.slice(0, 3).filter((c) => rangoVero[c] <= 10).length / 3,
      errore: media(AXES.map((k) => Math.abs(report.assi[k] - T[k]))),
    };
  });
  return { prova, profili, ricerche, gente };
}
const entro = (lista, n) => media(lista.map((p) => (p <= n ? 1 : 0)));
export function metriche({ ricerche }) {
  const pos = ricerche.map((x) => x.posMigliore);
  const mes = ricerche.map((x) => x.posMestiere).filter(Boolean);
  return {
    top1: entro(pos, 1), top3: entro(pos, 3), top10: entro(pos, 10),
    mestiere1: entro(mes, 1), mestiere3: entro(mes, 3), mestiere10: entro(mes, 10), nMestiere: mes.length,
    nei10: media(ricerche.map((x) => x.nei10veri)),
    affinitaTop3: media(ricerche.map((x) => media(x.lista.slice(0, 3).map((c) => x.vere.find((v) => v.codice === c).a)))),
    affinitaCaso: media(ricerche.map((x) => media(x.vere.map((v) => v.a)))),
    affinitaMax: media(ricerche.map((x) => media(x.vere.slice(0, 3).map((v) => v.a)))),
  };
}
export const mediaMetriche = (l) => Object.fromEntries(Object.keys(l[0]).map((k) => [k, media(l.map((x) => x[k]))]));

// ─── CONFRONTI: quanto conta ogni pezzo, e da dove vengono gli errori ───
function conPesi(pesi, f) {
  const prima = { ...M.PESI };
  Object.assign(M.PESI, pesi);
  try { return f(); } finally { Object.assign(M.PESI, prima); }
}
export function conPreciso(quota, f) {
  const prima = CONFERMA.preciso;
  CONFERMA.preciso = quota;
  try { return f(); } finally { CONFERMA.preciso = prima; }
}
export function conIpotesi({ conferma: risponde, tace }, f) {
  const prima = [CONFERMA.risponde, IPOTESI.livello.tace];
  CONFERMA.risponde = risponde;
  IPOTESI.livello.tace = tace;
  try { return f(); } finally { [CONFERMA.risponde, IPOTESI.livello.tace] = prima; }
}
// Senza rumore: i tratti veri al posto dei risultati del test e responsabili che
// rispondono sempre secondo il bisogno vero. Quello che manca qui lo sbaglia la formula.
function senzaRumore(gente, aziende) {
  const prima = { ...RUMORE };
  Object.keys(RUMORE).forEach((k) => { RUMORE[k] = 0; });
  try {
    const alta = Object.fromEntries(AXES.map((k) => [k, 'alta']));
    const profili = gente.map((P) => M.profiloDaRisultato({
      codice: P.codice, origine: 'simulato', contesto: { momento: P.momento },
      risultato: { assi: P.tratti, assi_confidenza: alta, candidati: E.rankRoles(P.tratti, alta).filter((x) => !x.role.bonus).slice(0, 10).map((x) => x.role) },
    }));
    const ricerche = aziende.map((A) => {
      const T = bisogno(A);
      const esito = M.cercaMatch(M.ricercaDaReport(reportResponsabile(A, PRIMA_PROVA).report), profili, { ordine: true });
      const vere = gente.map((P) => ({ codice: P.codice, a: affinita(A, T, P) })).sort((x, y) => y.a - x.a);
      return esito.ordine.findIndex((m) => m.codice === vere[0].codice) + 1;
    });
    return { top1: entro(ricerche, 1), top3: entro(ricerche, 3), top10: entro(ricerche, 10) };
  } finally { Object.assign(RUMORE, prima); }
}

const FASCE_ETA = [['meno di 27', (P) => P.eta < 27], ['27-39', (P) => P.eta >= 27 && P.eta < 40], ['40-49', (P) => P.eta >= 40 && P.eta < 50], ['50 e oltre', (P) => P.eta >= 50]];
const GRUPPI = [
  ...FASCE_ETA.map(([n, f]) => [`Età ${n}`, f]),
  ['Poca confidenza col digitale', (P) => P.digitale <= 2], ['Molta confidenza col digitale', (P) => P.digitale >= 4],
  ['Poca pazienza con i test', (P) => P.pazienza <= 2],
  ['Lavori manuali, di cura, ospitalità', (P) => P.manuale], ['Lavori d\'ufficio', (P) => !P.manuale],
];

export function tutto(prove = PROVE) {
  const gente = persone();
  const aziende = leggiAziende();
  const ufficiale = unaProva(PRIMA_PROVA, gente, aziende);
  const lista = Array.from({ length: prove }, (_, i) => (i ? unaProva(PRIMA_PROVA + i, gente, aziende) : ufficiale));
  const M30 = lista.map(metriche);
  // Quante volte ogni persona compare tra i primi 3, e quante "dovrebbe" secondo la verità simulata.
  const viste = Object.fromEntries(gente.map((P) => [P.codice, { match: 0, vero: 0 }]));
  const righe = lista.flatMap((x) => x.ricerche);
  righe.forEach((x) => { x.lista.slice(0, 3).forEach((c) => { viste[c].match++; }); x.vere.slice(0, 3).forEach((v) => { viste[v.codice].vero++; }); });
  const perGruppo = GRUPPI.map(([nome, f]) => {
    const g = gente.filter(f);
    const quota = (k) => media(g.map((P) => viste[P.codice][k])) / (3 * righe.length / 100);
    return { nome, n: g.length, match: quota('match'), vero: quota('vero') };
  });
  const taglio = (chiave, etichetta) => Object.entries(Object.groupBy(righe, (x) => x.A[chiave])).map(([k, l]) => ({ nome: etichetta(k), n: l.length / prove, top3: entro(l.map((x) => x.posMigliore), 3), top10: entro(l.map((x) => x.posMigliore), 10), errore: media(l.map((x) => x.errore)) })).sort((a, b) => b.top3 - a.top3);
  const perFascia = Object.fromEntries(M.FASCE_MATCH.map((f) => [f.id, { n: 0, a: [] }]));
  lista.slice(0, 5).forEach((x) => x.ricerche.forEach((r) => { const a = Object.fromEntries(r.vere.map((v) => [v.codice, v.a])); r.esito.ordine.forEach((m) => { perFascia[m.fascia].a.push(a[m.codice]); }); }));
  Object.values(perFascia).forEach((f) => { f.n = f.a.length / 500; f.affinita = media(f.a); delete f.a; });
  // Il ruolo vero compare tra i tre del catalogo? Prima (solo modi di lavorare) e ora (anche funzione e titolo).
  const conf = (r) => Object.fromEntries(r.dimensioni.map((d) => [d.asse, d.sicurezza]));
  const inCatalogo = righe.filter((x) => x.A.veri.some((id) => !RUOLO[id].bonus));
  const catalogo = {
    n: inCatalogo.length / prove,
    prima: media(inCatalogo.map((x) => (E.rankRoles(x.report.assi, conf(x.report)).filter((y) => !y.role.bonus).slice(0, 3).some((y) => x.A.veri.includes(y.role.id)) ? 1 : 0))),
    ora: media(inCatalogo.map((x) => (x.report.realta.vicini.some((y) => x.A.veri.includes(y.id)) ? 1 : 0))),
  };
  const nuove = Array.from({ length: prove }, (_, i) => unaProva(NUOVA_PROVA + i, gente, aziende));
  // Il divario tra gruppi: semi usati per capirlo e semi tenuti da parte.
  const [dev, holdout] = [DEV, HOLDOUT].map((da) => Array.from({ length: prove }, (_, i) => unaProva(da + i, gente, aziende)));
  // Quanto dipende dalle nostre ipotesi: nessuno conferma il profilo, nessuno dice il livello.
  const muti = conIpotesi({ conferma: 0, tace: 1 }, () => Array.from({ length: 10 }, (_, i) => unaProva(NUOVA_PROVA + i, gente, aziende)));
  // La domanda sul lavoro preciso è nuova: e se non risponde nessuno?
  const senzaPreciso = conPreciso(0, () => Array.from({ length: prove }, (_, i) => unaProva(HOLDOUT + i, gente, aziende)));
  const inFila = (l) => audit(l.flatMap((x) => x.ricerche).map((x) => ({ A: x.A, vere: x.vere, ordine: x.esito.ordine })), gente);
  const solo = (k) => mediaMetriche(lista.slice(0, 10).map((_, i) => conPesi({ dimensioni: 0, mestiere: 0, livello: 0, fermi: 0, [k]: 1 }, () => metriche(unaProva(PRIMA_PROVA + i, gente, aziende)))));
  return {
    fiducia: { stessi: inFila(lista), nuovi: inFila(nuove), muti: inFila(muti), dev: inFila(dev), holdout: inFila(holdout), senzaPreciso: inFila(senzaPreciso) },
    equita: { dev: { ...equita(coppie(dev), M), altraVerita: altraVerita(dev, affinita) }, holdout: equita(coppie(holdout), M), senzaPreciso: equita(coppie(senzaPreciso), M) },
    gente, aziende, ufficiale, prove, costanti: { PESI_VERITA, RUMORE, PRIMA_PROVA },
    uno: metriche(ufficiale), media: mediaMetriche(M30),
    campo: Object.fromEntries(['top1', 'top3', 'top10'].map((k) => { const v = M30.map((m) => m[k]).sort((a, b) => a - b); return [k, [v[0], v[v.length - 1]]]; })),
    solo: { dimensioni: solo('dimensioni'), mestiere: solo('mestiere') },
    senzaRumore: senzaRumore(gente, aziende),
    viste, perGruppo, perFunzione: taglio('funzione', (k) => I.FUNZIONI.find((x) => x.id === k).testo), perLivello: taglio('livello', (k) => I.LIVELLI.find((x) => x.id === k).testo), perCompila: taglio('compila', (k) => I.COMPILA.find((x) => x.id === k).testo),
    perFascia, catalogo,
    corrette: media(righe.map((x) => (x.corretta ? 1 : 0))),
    errore: media(righe.map((x) => x.errore)),
    erroreCorrette: [media(righe.filter((x) => x.corretta).map((x) => media(AXES.map((k) => Math.abs((x.report.dimensioni.find((d) => d.asse === k).prima ?? x.report.assi[k]) - x.T[k]))))), media(righe.filter((x) => x.corretta).map((x) => x.errore))],
  };
}

// I 100 profili che la dimostrazione nel report usa: anonimi e simulati.
export const fileProfili = (d) => `// GENERATO da tests/matching/simulazione.mjs. Non modificare a mano.
// 100 profili SIMULATI: persone inventate che hanno fatto il test con il motore
// vero. Nessun nome, età, città o contatto. Servono alla dimostrazione del match.
export const PROFILI_SIMULATI = [
${d.ufficiale.profili.map((p) => '  ' + JSON.stringify(p)).join(',\n')},
];
`;

const direttamente = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direttamente) {
  const { documento, dati, modello } = await import('./documento.mjs');
  const t0 = Date.now();
  const d = tutto();
  if (process.argv.includes('--stampa')) console.log(JSON.stringify({ uno: d.uno, media: d.media, campo: d.campo, solo: d.solo, senzaRumore: d.senzaRumore, perGruppo: d.perGruppo, perFunzione: d.perFunzione, perLivello: d.perLivello, perCompila: d.perCompila, perFascia: d.perFascia, catalogo: d.catalogo, corrette: d.corrette, errore: d.errore, erroreCorrette: d.erroreCorrette }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
  else {
    const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
    writeFileSync(path.join(ROOT, 'docs/MATCHING-100.md'), documento(d));
    writeFileSync(path.join(ROOT, 'docs/MODELLO-FIDUCIA.md'), modello(d));
    writeFileSync(path.join(ROOT, 'docs/matching-100-dati.json'), dati(d));
    writeFileSync(path.join(ROOT, 'js/profili-simulati.js'), fileProfili(d));
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
