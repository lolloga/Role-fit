// Controlli statici sul repository (nessuna rete, nessun database):
//   node tests/static.test.mjs
// 1. js/supabase.js esporta tutto ciò che le pagine importano (un file
//    accorciato per errore farebbe uscire pagine bianche).
// 2. Le migrazioni danno ai ruoli della Data API i permessi minimi giusti.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

console.log('\njs/supabase.js');
t('esporta tutte le funzioni che le altre pagine importano', () => {
  const src = read('js/supabase.js');
  const esportati = new Set([...src.matchAll(/export\s+(?:async\s+)?(?:function|const|let)\s+([A-Za-z0-9_$]+)/g)].map((m) => m[1]));
  const mancanti = [];
  for (const f of fs.readdirSync(path.join(root, 'js')).filter((x) => x.endsWith('.js'))) {
    const code = read('js/' + f);
    for (const m of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]\.\/supabase\.js['"]/g)) {
      m[1].split(',').map((x) => x.trim().split(/\s+as\s+/)[0]).filter(Boolean).forEach((n) => { if (!esportati.has(n)) mancanti.push(`${f}: ${n}`); });
    }
  }
  assert.deepEqual(mancanti, [], 'import senza export: ' + mancanti.join(', '));
  assert.ok(esportati.size >= 20, 'troppo poche funzioni esportate: ' + esportati.size);
});
t('URL e publishable key sono quelli di un progetto e non la chiave segreta', () => {
  const src = read('js/supabase.js');
  assert.match(src, /const SUPABASE_URL = 'https:\/\/[a-z0-9]{20}\.supabase\.co'/);
  assert.match(src, /const SUPABASE_ANON_KEY = 'sb_publishable_[A-Za-z0-9_-]+'/);
  assert.ok(!src.includes('sb_secret_'));
});

console.log('\nPermessi del database (migration-9-grant.sql)');
const grants = read('supabase/migration-9-grant.sql').replace(/--.*$/gm, '');
function permessi(ruolo) {
  const out = {};
  for (const m of grants.matchAll(/grant\s+([a-z, ]+?)\s+on\s+(?:table\s+)?([\s\S]*?)\s+to\s+([a-z_, ]+?);/gi)) {
    if (/schema|function/i.test(m[0].split(' to ')[0])) continue;
    if (!m[3].split(',').map((x) => x.trim()).includes(ruolo)) continue;
    for (const tab of m[2].split(',').map((x) => x.trim().replace('public.', '')).filter(Boolean)) {
      out[tab] = new Set([...(out[tab] || []), ...m[1].split(',').map((x) => x.trim().toLowerCase())]);
    }
  }
  return out;
}
const TABELLE = ['profiles', 'reports', 'report_drafts', 'company_profiles', 'job_requests', 'job_matches', 'saved_roles', 'feedback'];
t('service_role: select, insert, update, delete su tutte le tabelle del sito', () => {
  const p = permessi('service_role');
  TABELLE.forEach((tab) => assert.deepEqual([...(p[tab] || [])].sort(), ['delete', 'insert', 'select', 'update'], tab));
});
t('anon: solo insert su report_drafts, nessuna lettura', () => {
  const p = permessi('anon');
  assert.deepEqual(Object.keys(p), ['report_drafts']);
  assert.deepEqual([...p.report_drafts], ['insert']);
});
t('authenticated: i permessi minimi, senza delete su profili e report né accesso alle tabelle azienda', () => {
  const p = permessi('authenticated');
  const atteso = {
    profiles: ['insert', 'select', 'update'],
    reports: ['insert', 'select', 'update'],
    saved_roles: ['delete', 'insert', 'select', 'update'],
    feedback: ['insert', 'select'],
    job_matches: ['select'],
    report_drafts: ['insert'],
  };
  assert.deepEqual(Object.keys(p).sort(), Object.keys(atteso).sort());
  for (const [tab, ops] of Object.entries(atteso)) assert.deepEqual([...p[tab]].sort(), ops, tab);
});
t('si parte da zero (revoke) e le funzioni delle bozze sono solo per chi ha fatto l\'accesso', () => {
  assert.match(grants, /revoke all on table[\s\S]*?from anon, authenticated;/);
  assert.match(grants, /grant\s+execute on function public\.claim_report_draft\(uuid\)\s+to authenticated, service_role/);
  assert.match(grants, /revoke execute on function public\.claim_report_draft\(uuid\)\s+from public, anon/);
});
t('non c\'è nessun default privilege (le tabelle future non si espongono da sole) né chiavi', () => {
  assert.ok(!/alter default privileges/i.test(grants));
  assert.ok(!/sb_secret_|eyJ[A-Za-z0-9_-]{20,}/.test(read('supabase/migration-9-grant.sql')));
});
t('ricrea-database.sql contiene la migrazione 9 come ultimo pezzo', () => {
  const tutto = read('supabase/ricrea-database.sql');
  assert.ok(tutto.trimEnd().endsWith(read('supabase/migration-9-grant.sql').trimEnd()));
});
t('ogni tabella usata dal codice ha i permessi nella migrazione', () => {
  const usate = new Set();
  for (const f of fs.readdirSync(path.join(root, 'api')).filter((x) => x.endsWith('.js'))) for (const m of read('api/' + f).matchAll(/rest\/v1\/([a-z_]+)/g)) usate.add(m[1]);
  for (const f of fs.readdirSync(path.join(root, 'js')).filter((x) => x.endsWith('.js'))) for (const m of read('js/' + f).matchAll(/\.from\('([a-z_]+)'\)/g)) usate.add(m[1]);
  usate.delete('cv'); // bucket di storage, ha le sue policy
  const coperte = new Set(Object.keys(permessi('service_role')));
  [...usate].forEach((tab) => assert.ok(coperte.has(tab), `tabella senza GRANT: ${tab}`));
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
