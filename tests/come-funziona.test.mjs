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
    'può cambiare se rifai il test', 'Prima di decidere, prova nel mondo vero',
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
  assert.ok(SCENES.some((s) => /casella/.test(s.testo)), 'la scena della casella non c\'è più');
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
t('si raggiunge dalla home, dal menu di ogni pagina, dal risultato e dal report, e ogni ancora esiste', () => {
  const id = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const pagine = fs.readdirSync(new URL('..', import.meta.url)).filter((x) => x.endsWith('.html'));
  for (const f of pagine.filter((x) => read(x).includes('class="site-nav-links"'))) assert.match(read(f), /class="site-nav-links">\s*<a href="come-funziona\.html"/, f);
  assert.match(read('index.html'), /class="hero__come">[^<]*<a href="come-funziona\.html"/);
  assert.match(read('report.html'), /id="nota-ruoli">[^<]*<a href="come-funziona\.html#leggere-il-risultato"/);
  assert.match(read('js/test-v2.js'), /come-funziona\.html#leggere-il-risultato/);
  for (const f of [...pagine, 'js/test-v2.js']) for (const m of read(f).matchAll(/come-funziona\.html#([\w-]+)/g)) assert.ok(id.has(m[1]), `${f}: ancora ${m[1]}`);
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(id.has(m[1]), `ancora ${m[1]}`);
  for (const m of html.matchAll(/href="([\w-]+\.html)/g)) assert.ok(pagine.includes(m[1]), m[1]);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
