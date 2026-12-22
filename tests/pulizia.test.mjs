// Regole di scrittura: trattini lunghi tolti dai testi dell'AI e dalle pagine.
//   node tests/pulizia.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pulisciTesto as p, pulisciDati, pulisciJson } from '../js/pulizia-testo.js';
import { GREZZO, PULITO, documento } from './esempio-report.mjs';
import { REPORT_SPORCO } from './fixtures/report-trattini.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const L = '\u2014';
const D = '\u2013';
const LUNGHI = /[\u2012-\u2015]/;
let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); }
  catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n').slice(0, 6).join('\n     ')); }
}
const casi = (lista) => lista.forEach(([da, a]) => {
  assert.equal(p(da), a);
  assert.equal(p(a), a, `una seconda passata non deve cambiare: ${a}`);
});

console.log('\nPulizia dei testi scritti dall\'AI');
t('inciso tra due trattini: virgole, oppure parentesi se dentro c\'è già una virgola o una domanda', () => casi([
  [`Funzioni così ${L} con le persone e con i numeri ${L} e poi decidi.`, 'Funzioni così, con le persone e con i numeri, e poi decidi.'],
  [`Alcune cose ${L} riunioni, report, mail ${L} ti pesano.`, 'Alcune cose (riunioni, report, mail) ti pesano.'],
  [`Nel gruppo ${D} ti è mai successo? ${D} resti in ascolto.`, 'Nel gruppo (ti è mai successo?) resti in ascolto.'],
  [`Nel 2019 ${L} 3 anni dopo ${L} hai cambiato.`, 'Nel 2019, 3 anni dopo, hai cambiato.'],
  [`"Marco ${L} detto Memo ${L}" arriva`, '"Marco, detto Memo" arriva'],
]));
t('trattino singolo: punto se comincia una frase nuova, virgola negli altri casi', () => casi([
  [`Il lavoro ti pesa ${L} ti serve più autonomia.`, 'Il lavoro ti pesa. Ti serve più autonomia.'],
  [`Hai spiegato due volte la stessa idea ${L} è il lavoro di ogni giorno qui.`, 'Hai spiegato due volte la stessa idea. È il lavoro di ogni giorno qui.'],
  [`Con i giornalisti succede qualcosa di simile ${L} prima capisci cosa serve a chi hai davanti.`, 'Con i giornalisti succede qualcosa di simile. Prima capisci cosa serve a chi hai davanti.'],
  [`C'è un tratto che torna spesso ${L} la voglia di capire come ti muovi.`, 'C\'è un tratto che torna spesso, la voglia di capire come ti muovi.'],
  [`Quando lavori per conto tuo ${L} ti accendi subito.`, 'Quando lavori per conto tuo, ti accendi subito.'],
  [`Lavori bene${L}quindi decidi.`, 'Lavori bene, quindi decidi.'],
  [`Una cosa (piccola ${L} ti dicevo ieri) conta.`, 'Una cosa (piccola, ti dicevo ieri) conta.'],
  [`parola, ${L} altro`, 'parola, altro'],
  [`fine ${L}.`, 'fine.'],
  [`Decidi in fretta -- e poi ci ripensi`, 'Decidi in fretta, e poi ci ripensi'],
  [`Decidi in fretta - e poi ci ripensi`, 'Decidi in fretta, e poi ci ripensi'],
]));
t('intervalli di numeri: restano leggibili con il trattino corto', () => casi([
  [`22${D}26 anni`, '22-26 anni'],
  [`25.000 ${D} 30.000 €`, '25.000-30.000 €'],
  [`€25k${D}€35k`, '€25k-€35k'],
  [`10%${D}20%, 9:00${D}18:00, 2019${L}2023`, '10%-20%, 9:00-18:00, 2019-2023'],
  [`tra 22${D}26 anni, tra i 30${D}40, dalle 9:00${D}18:00, dal 10%${D}20%, da 3 ${D} 5 mesi`, 'tra 22 e 26 anni, tra i 30 e i 40, dalle 9:00 alle 18:00, dal 10% al 20%, da 3 a 5 mesi'],
  [`a ${D}5 gradi`, 'a -5 gradi'],
]));
t('nomi composti e testi già puliti: non cambia niente', () => {
  for (const s of ['e-commerce', 'back-end', 'Emilia-Romagna', 'Sales Manager - Italia', '2-4 anni', 'Ciao, {nome}: tutto bene?', '- primo\n- secondo', '', 'c05']) assert.equal(p(s), s);
  casi([[`Milano${D}Roma`, 'Milano-Roma'], [`rapporto costi${D}benefici`, 'rapporto costi-benefici'], [`Account Manager ${L} Zona Roma`, 'Account Manager, Zona Roma']]);
  assert.equal(p(null), null);
  assert.equal(p(42), 42);
});
t('report con trattini in ogni campo: esce pulito, con gli stessi numeri, nomi e chiavi', () => {
  const prima = JSON.stringify(REPORT_SPORCO);
  assert.ok((prima.match(/[\u2013\u2014]/g) || []).length >= 20, 'la fixture deve essere davvero sporca');
  const r = pulisciDati(REPORT_SPORCO);
  const dopo = JSON.stringify(r);
  assert.ok(!LUNGHI.test(dopo), dopo);
  const stringhe = [];
  JSON.stringify(r, (k, v) => { if (typeof v === 'string') stringhe.push(v); return v; });
  for (const s of stringhe) assert.ok(!/\s[,.;]|,,|,\.|\(\s|\s\)| {2}|[,;]$/.test(s), `punteggiatura rovinata: ${s}`);
  assert.deepEqual(r.report.assi, REPORT_SPORCO.report.assi);
  assert.equal(r.report.ruoli[0].match, 91);
  assert.ok(r.report.ruoli[0].come_si_entra.includes('tra 22 e 26 anni') && r.report.ruoli[0].come_si_entra.includes('24.000-28.000 €') && r.report.ruoli[0].come_si_entra.includes('e-commerce'));
  assert.equal(JSON.stringify(REPORT_SPORCO), prima, 'l\'originale non va modificato');
});
t('risposta in JSON: resta JSON valido; se è rovinato si puliscono le stringhe e basta', () => {
  assert.deepEqual(JSON.parse(pulisciJson(`{"a":"Uno \\u2014 due","n":3}`)), { a: 'Uno, due', n: 3 });
  assert.equal(pulisciJson(`{"a":"Uno ${L} due" "b":1`), '{"a":"Uno, due" "b":1');
});
t('report di esempio: il documento coincide con quello che produce la pulizia, senza trattini lunghi', () => {
  assert.ok(LUNGHI.test(JSON.stringify(GREZZO)) && !LUNGHI.test(JSON.stringify(PULITO)));
  assert.equal(fs.readFileSync(path.join(root, 'docs/ESEMPIO-REPORT.md'), 'utf8'), documento(), 'rigenera con: node tests/esempio-report.mjs');
});

console.log('\nTesti delle pagine e prompt');
const senzaCommenti = (s, html) => {
  let x = html ? s.replace(/<!--[\s\S]*?-->/g, '') : s;
  x = x.replace(/\/\*[\s\S]*?\*\//g, '');
  return x.replace(/(^|[\s;{},)])\/\/[^\n]*/gm, '$1');
};
t('nessun trattino lungo nei testi di pagine, stili, script e server (i commenti nel codice non contano)', () => {
  const file = [
    ...fs.readdirSync(root).filter((f) => f.endsWith('.html')),
    ...['js', 'api', 'css'].flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => /\.(js|css)$/.test(f)).map((f) => `${d}/${f}`)),
  ];
  assert.ok(file.length > 30);
  const trovati = file.flatMap((f) => senzaCommenti(fs.readFileSync(path.join(root, f), 'utf8'), f.endsWith('.html'))
    .split('\n').filter((l) => LUNGHI.test(l) || /&[mn]dash;|\\0*201[2-5]/.test(l)).map((l) => `${f}: ${l.trim().slice(0, 120)}`));
  assert.deepEqual(trovati, []);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
