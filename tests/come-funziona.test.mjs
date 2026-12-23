// Pagina "Come funziona": quello che promette deve restare vero nel prodotto,
// e i link che la raggiungono devono funzionare.
//   node tests/come-funziona.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AXIS_INFO, SCENES } from '../js/v2-items.js';
import { ROLES } from '../js/v2-roles.js';
import { AXES, FASCE, fasciaDi } from '../js/v2-engine.js';
import { AFFINA_MOSSE } from '../js/lampo-engine.js';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const html = read('come-funziona.html');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const testo = main.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const dice = (...frasi) => frasi.forEach((f) => assert.ok(testo.includes(f), `manca: ${f}`));

console.log('\nCome funziona');
t('c\'è tutta la sostanza approvata, limiti compresi', () => {
  dice('non dice chi sei una volta per tutte', 'Circa venti scelte concrete', 'Nessuna risposta è già selezionata', 'parti sempre da zero',
    'fascia di vicinanza', 'alternative sensate', 'Sei scelte di precisione', 'Il test a capitoli',
    'Non è un test psicologico né clinico', 'non fa diagnosi', 'Non garantisce', 'Non sostituisce', 'un orientatore o un selezionatore',
    'può cambiare se rifai il test', 'non decide il tuo futuro', 'qualche punto di differenza conta poco', 'Prima di decidere, prova nel mondo vero',
    'riscontri di persone vere', 'quante persone hanno risposto, in che periodo e con quale metodo');
});
t('le sette dimensioni sono quelle del motore, nello stesso ordine', () => {
  const nomi = [...main.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]);
  assert.deepEqual(nomi, AXES);
  assert.deepEqual(nomi, Object.keys(AXIS_INFO));
  assert.equal(nomi.length, 7);
});
t('numeri ed esempi corrispondono al prodotto: sei scelte, fasce, ruolo inventato, casella piena', () => {
  assert.equal(AFFINA_MOSSE, 6);
  const esempio = main.match(/<figure[\s\S]*?<\/figure>/)[0];
  const ruolo = ROLES.find((r) => r.nome === esempio.match(/class="nome">([^<]+)/)[1]);
  assert.ok(ruolo, 'ruolo fuori catalogo');
  assert.ok(esempio.includes(ruolo.desc), 'descrizione diversa dal catalogo');
  const pct = Number(esempio.match(/circa (\d+)%/)[1]);
  assert.equal(esempio.match(/class="fascia">([^<]+)/)[1], fasciaDi(pct).testo);
  FASCE.forEach((f) => assert.ok(testo.includes(f.testo), `fascia non spiegata: ${f.testo}`));
  assert.ok(SCENES.some((s) => /sette messaggi/.test(s.testo)), 'la scena dei messaggi non c\'è più');
});
t('nessuna percentuale di precisione: l\'unica percentuale è quella dell\'esempio, dichiarato inventato', () => {
  assert.deepEqual(testo.match(/\d+\s?%/g), ['88%']);
  assert.match(testo, /Un esempio inventato/);
  for (const f of fs.readdirSync(new URL('..', import.meta.url)).filter((x) => x.endsWith('.html'))) {
    assert.ok(!/(precision[ei]|accuratezza|affidabilità)[^.<]{0,30}\d+\s?%|\d+\s?%[^.<]{0,30}(precision[ei]|accuratezza|affidabilità)/i.test(read(f)), `percentuale di precisione in ${f}`);
  }
});
t('dice che chiediamo solo ciò che il modulo del report chiede davvero', () => {
  const modulo = read('js/feedback.js');
  assert.match(modulo, /ti rispecchi nel report/);
  assert.match(modulo, /consiglieresti RoleFit/);
  // Il modulo non chiede ancora se il ruolo era già tra quelli considerati:
  // la pagina lo dice. Quando la domanda ci sarà, va aggiornata anche la frase.
  assert.equal(/già tra quelli/.test(modulo), !/La prossima domanda che vogliamo aggiungere/.test(testo));
});
t('niente trattini lunghi e titoli in ordine: un solo h1, nessun livello saltato', () => {
  assert.ok(!/[\u2012-\u2015]|&[mn]dash;/.test(html));
  const livelli = [...main.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(livelli.filter((l) => l === 1).length, 1);
  assert.equal(livelli[0], 1);
  livelli.forEach((l, i) => assert.ok(i === 0 || l <= livelli[i - 1] + 1, `h${livelli[i - 1]} seguito da h${l}`));
});
t('si raggiunge dal menu di ogni pagina, home e report compresi, e ogni ancora esiste', () => {
  const id = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const pagine = fs.readdirSync(new URL('..', import.meta.url)).filter((x) => x.endsWith('.html'));
  const conMenu = pagine.filter((x) => read(x).includes('class="site-nav-links"'));
  ['index.html', 'report.html', 'azienda.html'].forEach((f) => assert.ok(conMenu.includes(f), f));
  for (const f of conMenu) assert.match(read(f), /class="site-nav-links">\s*<a href="come-funziona\.html"/, f);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(id.has(m[1]), `ancora ${m[1]}`);
  for (const m of html.matchAll(/href="([\w-]+\.html)/g)) assert.ok(pagine.includes(m[1]), m[1]);
});

// ─── LE PARTI CHE NON SI TOCCANO SENZA UNA RICHIESTA DI LORENZO ───
// Le copie in tests/fixtures/approvate vengono da main. Se una modifica è
// voluta, si aggiorna la copia nello stesso commit: così la scelta si vede.
console.log('\nHome semplice e parte aziende');
const approvata = (f) => read(`tests/fixtures/approvate/${f}`);
const corpo = (x) => x.slice(x.indexOf('<body>'));
function uguali(ora, prima, dove) {
  const [a, b] = [ora, prima].map((x) => x.split('\n'));
  const i = Math.max(a.length, b.length) && [...Array(Math.max(a.length, b.length)).keys()].find((k) => a[k] !== b[k]);
  assert.ok(ora === prima, `${dove} è diversa dalla versione approvata, riga ${i + 1}: "${(a[i] || '(tolta)').trim().slice(0, 120)}". Se l'ha chiesto Lorenzo, aggiorna la copia in tests/fixtures/approvate`);
}
t('la home è quella approvata, riga per riga', () => uguali(corpo(read('index.html')), approvata('home.html'), 'la home'));
t('la home resta semplice: una sola sezione, due pulsanti, una riga di aiuto, nessuna spiegazione del metodo', () => {
  const casa = read('index.html');
  const m = casa.slice(casa.indexOf('<main'), casa.indexOf('</main>'));
  assert.equal((m.match(/<section\b/g) || []).length, 1, 'sezioni');
  assert.equal((m.match(/class="btn /g) || []).length, 2, 'pulsanti');
  assert.equal((m.match(/<p\b/g) || []).length, 2, 'paragrafi');
  assert.equal((m.match(/<h[2-6]\b/g) || []).length, 0, 'titoli secondari');
  assert.ok(!/come-funziona/.test(m), 'il link a Come funziona sta solo nel menu');
  const parole = m.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  assert.ok(parole <= 70, `troppe parole in home: ${parole}`);
  assert.ok(!/dimension|fascia|precision|diagnos|psicologic|garanti|limit|metodo|campione|come leggere|preselezionat/i.test(m), 'spiegazioni di metodo, limiti o qualità in home');
});
t('la pagina delle aziende è quella approvata, riga per riga', () => uguali(corpo(read('azienda.html')), approvata('azienda.html'), 'la pagina aziende'));
t('in Come funziona la sezione aziende e le parti che parlano alle aziende sono quelle approvate, nello stesso ordine', () => {
  const sezione = html.match(/ {2}<section class="about-section" id="per-le-aziende">[\s\S]*?<\/section>\n/);
  assert.ok(sezione, 'sezione aziende mancante o cambiata');
  uguali(sezione[0], approvata('come-funziona-aziende.html'), 'la sezione aziende');
  const contorno = approvata('come-funziona-contorno.html');
  const pezzi = contorno.split(/(?=^ {2}<section|^ {6}<div class="hero__actions"|^ {8}<div class="about-card">\n {10}<div class="about-card-title">)/m);
  assert.equal(pezzi.length, 4);
  let dopo = -1;
  pezzi.forEach((x) => { const i = html.indexOf(x); assert.ok(i > dopo, `parte tolta, cambiata o spostata: ${x.replace(/<[^>]+>/g, ' ').trim().replace(/\s+/g, ' ').slice(0, 60)}`); dopo = i; });
  const ordine = ['Il problema che risolviamo', 'id="per-te"', 'id="per-le-aziende"', 'Perché funziona'].map((x) => html.indexOf(x));
  assert.deepEqual(ordine, [...ordine].sort((a, b) => a - b));
});
t('risultato del test e report non contengono le spiegazioni di Come funziona', () => {
  for (const f of ['js/test-v2.js', 'js/report.js', 'js/report-testi.js']) assert.ok(!/come-funziona|Come leggere (questi|i) ruoli/i.test(read(f)), f);
  const r = read('report.html');
  assert.equal((r.match(/come-funziona\.html/g) || []).length, 1, 'nel report il link sta solo nel menu');
  assert.ok(!/nota-ruoli|verifica fuori da qui|quali limiti ha il test/i.test(r));
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
