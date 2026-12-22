// Controlla che la prova con le personas sintetiche sia valida e riproducibile.
// Non misura il prodotto: verifica che i dati e lo script siano coerenti.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { creaPersonas, tutto, scrivi, SEED, LAMPO_REP, CAPITOLI_REP } = await import('./personas/personas-100.mjs');
const { ROLES } = await import(path.join(ROOT, 'js/v2-roles.js'));

let pass = 0, fail = 0;
async function t(nome, fn) {
  try { await fn(); pass++; console.log('  ✓', nome); } catch (e) { fail++; console.log('  ✗', nome, '\n    ', e.message.split('\n')[0]); }
}
console.log('Personas sintetiche');

const P = creaPersonas();
await t('almeno 100 personas, nomi diversi, ruoli esistenti, almeno 85 ruoli diversi', () => {
  assert.ok(P.length >= 100, 'personas: ' + P.length);
  assert.equal(new Set(P.map((x) => x.nome)).size, P.length, 'nomi duplicati');
  const ids = new Set(ROLES.map((r) => r.id));
  P.forEach((x) => assert.ok(ids.has(x.ruolo), 'ruolo sconosciuto: ' + x.ruolo));
  assert.ok(new Set(P.map((x) => x.ruolo)).size >= 85);
});
await t('copertura: fasce di età, fasi, dispositivi, confidenza digitale, pazienza, scettici AI, ruoli bonus', () => {
  const ha = (f, min = 5) => assert.ok(P.filter(f).length >= min, String(f));
  ha((x) => x.eta < 25, 10); ha((x) => x.eta >= 50, 12); ha((x) => x.eta >= 35 && x.eta < 50, 15);
  ['studio', 'neolaureato', 'incerto', 'anni', 'conferma', 'cambio'].forEach((m) => ha((x) => x.momento === m, 2));
  ha((x) => x.solo_telefono, 30); ha((x) => x.dispositivo === 'computer', 15);
  ha((x) => x.digitale <= 2, 10); ha((x) => x.pazienza <= 2, 8); ha((x) => x.scettico_ai, 8);
  ['stu', 'neo', 'insod', 'comm', 'creat', 'tec', 'san', 'edu', 'art', 'mgr', 'gen', 'o50', 'bd', 'mob', 'desk', 'ai'].forEach((e) => ha((x) => x.etichette.includes(e), 2));
  ha((x) => x.ruoloBonus, 8);
});
await t('nessun dato personale: nomi inventati senza email, numeri o indirizzi', () => {
  P.forEach((x) => {
    const testo = [x.nome, x.citta, x.studio, x.situazione, x.obiettivo].join(' ');
    assert.ok(!/@|https?:|\d{6,}/.test(testo), 'dato sospetto in ' + x.nome);
  });
});
await t('i tratti veri sono tra 5 e 95 e seguono il ruolo (scarto medio dal profilo del ruolo contenuto)', () => {
  const R = Object.fromEntries(ROLES.map((r) => [r.id, r]));
  let somma = 0, n = 0;
  P.forEach((x) => Object.keys(x.tratti).forEach((k, i) => {
    assert.ok(x.tratti[k] >= 5 && x.tratti[k] <= 95);
    somma += Math.abs(x.tratti[k] - R[x.ruolo].assi[i] - (x.scarti[k] || 0)); n++;
  }));
  assert.ok(somma / n < 10, 'scarto medio ' + (somma / n).toFixed(1));
});
let run1;
await t('la simulazione completa gira, è deterministica e il documento committato è aggiornato', () => {
  run1 = tutto();
  const md1 = scrivi(run1.sims, run1.risultati, run1.A, run1.prob, run1.sens);
  const run2 = tutto({ sensibilita: false });
  const md2 = scrivi(run2.sims, run2.risultati, run2.A, run2.prob, run1.sens);
  assert.equal(md1, md2, 'due esecuzioni con lo stesso seme devono dare lo stesso documento');
  const committato = readFileSync(path.join(ROOT, 'docs/PERSONAS-100.md'), 'utf8');
  assert.equal(committato.trim(), md1.trim(), 'docs/PERSONAS-100.md non è aggiornato: esegui node tests/personas/personas-100.mjs');
});
await t('ruoli e percentuali vengono dal motore: i tre ruoli di ogni ripetizione sono ruoli veri della libreria con percentuale 1-95', () => {
  const ids = new Set(ROLES.map((r) => r.id));
  run1.sims.forEach((s) => s.lampo.forEach((x) => {
    assert.equal(x.ruoliBase.length, 3);
    x.ruoliBase.forEach((r) => { assert.ok(ids.has(r.id)); assert.ok(r.match >= 1 && r.match <= 95); });
  }));
});
await t('numeri attesi nel campo plausibile (ripetizioni: ' + LAMPO_REP + ' / ' + CAPITOLI_REP + ', seme ' + SEED + ')', () => {
  const { sessioni: S, precisione: Pr } = run1.A;
  assert.ok(S.mosseLampo >= 19 && S.mosseLampo <= 22, 'mosse Lampo ' + S.mosseLampo);
  assert.equal(Math.round(S.mosseAff), 6);
  assert.ok(S.lampoCompleta > S.capitoliCompleta, 'Lampo deve completarsi più dei capitoli');
  assert.ok(Pr.lampo.top10 >= Pr.lampo.top3 && Pr.lampo.top3 >= Pr.lampo.top1);
  assert.ok(Pr.aff.top3 >= Pr.lampo.top3 - 0.02, 'Più precisione non deve peggiorare');
  assert.ok(Pr.capitoli.top3 >= Pr.lampo.top3, 'i capitoli devono essere più precisi di Lampo');
});
console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
