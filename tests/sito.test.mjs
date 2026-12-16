// Regole sull'origine del magic link (js/sito.js). Nessuna dipendenza:
//   node tests/sito.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SITO_UFFICIALE, ORIGINI_AMMESSE, origineAmmessa, inAnteprima, origineLink, urlRitorno } from '../js/sito.js';

let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const UUID = 'aa55ea5e-5078-47a3-be6f-333fff402115';

console.log('\nOrigine del magic link');
t('dal sito ufficiale il link torna al sito ufficiale', () => {
  assert.equal(origineLink(SITO_UFFICIALE), SITO_UFFICIALE);
  assert.equal(inAnteprima(SITO_UFFICIALE), false);
  assert.equal(urlRitorno(SITO_UFFICIALE, 'report.html', UUID), `${SITO_UFFICIALE}/report.html?draft=${UUID}`);
});
t('da un\'anteprima Netlify o Vercel, da localhost o da un sito qualunque il link torna comunque al sito ufficiale, con la bozza', () => {
  for (const o of [
    'https://deploy-preview-57--gorgeous-moonbeam-58c136.netlify.app',
    'https://role-fit-git-claude-project-feedback-svgdgu-role-fit-s-projects.vercel.app',
    'http://localhost:3000', 'http://127.0.0.1:8080', 'https://evil.example',
    'https://role-fit-beta.vercel.app.evil.example', 'http://role-fit-beta.vercel.app',
  ]) {
    assert.equal(inAnteprima(o), true, o);
    assert.equal(origineLink(o), SITO_UFFICIALE, o);
    assert.equal(urlRitorno(o, 'report.html', UUID), `${SITO_UFFICIALE}/report.html?draft=${UUID}`, o);
  }
});
t('la pagina di ritorno è solo una di quelle previste; il resto diventa il report', () => {
  assert.equal(urlRitorno(SITO_UFFICIALE, 'account.html'), `${SITO_UFFICIALE}/account.html`);
  assert.equal(urlRitorno(SITO_UFFICIALE, 'account.html#impostazioni'), `${SITO_UFFICIALE}/account.html#impostazioni`);
  for (const p of ['//evil.example/x', 'https://evil.example', '../x', 'admin.html', '']) assert.equal(urlRitorno(SITO_UFFICIALE, p), `${SITO_UFFICIALE}/report.html`, p);
});
t('l\'id della bozza entra nel link solo se è un uuid', () => {
  assert.equal(urlRitorno(SITO_UFFICIALE, 'report.html', null), `${SITO_UFFICIALE}/report.html`);
  for (const d of ['../../x', 'abc', '<script>', `${UUID}&x=1`, `${UUID}#x`]) assert.equal(urlRitorno(SITO_UFFICIALE, 'report.html', d), `${SITO_UFFICIALE}/report.html`, d);
});
t('la lista delle origini coincide con i Redirect URL di Supabase documentati e ogni origine è https senza percorso', () => {
  assert.deepEqual(ORIGINI_AMMESSE, [SITO_UFFICIALE]);
  ORIGINI_AMMESSE.forEach((o) => assert.match(o, /^https:\/\/[a-z0-9.-]+$/));
  assert.ok(origineAmmessa(SITO_UFFICIALE));
});
t('ogni magic link del sito passa da sito.js: nessun emailRedirectTo costruito con location.origin', () => {
  const src = fs.readFileSync(new URL('../js/supabase.js', import.meta.url), 'utf8');
  const righe = src.split('\n').filter((r) => r.includes('emailRedirectTo'));
  assert.ok(righe.length >= 2);
  righe.forEach((r) => assert.ok(r.includes('urlRitorno('), r.trim()));
  assert.ok(!/emailRedirectTo:\s*`/.test(src), 'indirizzo di ritorno scritto a mano');
  assert.ok(!src.includes('new URL(`${location.origin}'), 'indirizzo costruito con l\'origine della pagina');
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
