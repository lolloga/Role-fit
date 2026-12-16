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
t('ricrea-database.sql contiene la migrazione 9', () => {
  assert.ok(read('supabase/ricrea-database.sql').includes(read('supabase/migration-9-grant.sql').trimEnd()));
});
t('ogni tabella usata dal codice ha i permessi nella migrazione', () => {
  const usate = new Set();
  for (const f of fs.readdirSync(path.join(root, 'api')).filter((x) => x.endsWith('.js'))) for (const m of read('api/' + f).matchAll(/rest\/v1\/([a-z_]+)/g)) usate.add(m[1]);
  for (const f of fs.readdirSync(path.join(root, 'js')).filter((x) => x.endsWith('.js'))) for (const m of read('js/' + f).matchAll(/\.from\('([a-z_]+)'\)/g)) usate.add(m[1]);
  usate.delete('cv'); // bucket di storage, ha le sue policy
  const coperte = new Set(Object.keys(permessi('service_role')));
  [...usate].forEach((tab) => assert.ok(coperte.has(tab), `tabella senza GRANT: ${tab}`));
});

console.log('\nColonne del database');
// Colonne create da ricrea-database.sql (create table + add column).
function colonneDelloSchema() {
  const sql = read('supabase/ricrea-database.sql').replace(/--.*$/gm, '');
  const out = {};
  for (const m of sql.matchAll(/create table if not exists public\.([a-z_]+)\s*\(([\s\S]*?)\n\);/g)) {
    out[m[1]] = new Set();
    for (const riga of m[2].split('\n')) {
      const c = riga.trim().match(/^([a-z_]+)\s+(uuid|text|jsonb|integer|boolean|timestamptz)\b/);
      if (c) out[m[1]].add(c[1]);
    }
  }
  for (const m of sql.matchAll(/alter table public\.([a-z_]+)([\s\S]*?);/g)) {
    for (const c of m[2].matchAll(/add column if not exists ([a-z_]+)/g)) (out[m[1]] ||= new Set()).add(c[1]);
  }
  return out;
}
// Colonne che il codice legge o scrive: dai select('a, b') e dagli insert/update/upsert del browser,
// dai select= delle chiamate REST dei server, più le scritture dei server elencate qui sotto
// (il corpo delle richieste dei server è un oggetto che non si può leggere in modo affidabile).
function colonneUsate() {
  const usate = {};
  // Le relazioni incluse (company_profiles(company_name)) non sono colonne: si saltano.
  const aggiungi = (tab, cols) => { (usate[tab] ||= new Set()); cols.forEach((c) => { c = c.trim(); if (/^[a-z_]+$/.test(c)) usate[tab].add(c); }); };
  for (const f of ['js/supabase.js', 'js/feedback.js']) {
    const src = read(f);
    // Il blocco di una query arriva fino al ";" o alla prossima .from(, così le query affiancate non si mescolano.
    for (const m of src.matchAll(/\.from\('([a-z_]+)'\)((?:(?!\.from\()[\s\S])*?)(?:;|(?=\.from\())/g)) {
      const blocco = m[2];
      for (const s of blocco.matchAll(/\.select\('([^'*]+)'/g)) aggiungi(m[1], s[1].split(','));
      for (const w of blocco.matchAll(/\.(?:insert|update|upsert)\(\{([^}]*)\}/g)) aggiungi(m[1], w[1].split(',').map((x) => x.split(':')[0]));
    }
  }
  // Alcune scritture usano una variabile (es. insert(riga)): le elenchiamo.
  aggiungi('feedback', ['user_id', 'report_id', 'suggerimenti']);
  for (const f of fs.readdirSync(path.join(root, 'api')).filter((x) => x.endsWith('.js'))) {
    for (const m of read('api/' + f).matchAll(/rest\/v1\/([a-z_]+)\?[^`'"]*?select=([a-z_,()]+)/g)) {
      // company_profiles(company_name) è una relazione inclusa: né lei né le sue colonne sono colonne di questa tabella.
      aggiungi(m[1], m[2].replace(/[a-z_]+\([^)]*\)/g, '').split(','));
    }
  }
  aggiungi('reports', ['user_id', 'report_json', 'aspiration', 'test_history', 'aspired_role_eval', 'current_role_eval']); // api/cv.js e js/supabase.js
  aggiungi('profiles', ['cv_path', 'cv_updated_at', 'nome']);                                                           // api/cv.js
  aggiungi('company_profiles', ['company_name', 'contact_name', 'contact_email']);                                       // api/azienda.js
  aggiungi('job_requests', ['company_id', 'role_title', 'target_profile', 'test_history', 'status']);                    // api/azienda.js
  aggiungi('job_matches', ['user_id', 'job_id', 'role_title', 'company_name', 'match', 'viewed_at']);                    // api/azienda.js
  return usate;
}
t('ogni colonna che il codice legge o scrive esiste negli script del database', () => {
  const schema = colonneDelloSchema();
  const usate = colonneUsate();
  assert.ok(Object.keys(usate).length >= 6, 'poche tabelle trovate: ' + Object.keys(usate));
  const mancanti = [];
  for (const [tab, cols] of Object.entries(usate)) {
    if (!schema[tab]) { mancanti.push(`tabella ${tab}`); continue; }
    for (const c of cols) if (!schema[tab].has(c)) mancanti.push(`${tab}.${c}`);
  }
  assert.deepEqual(mancanti, [], 'colonne usate dal codice ma non create: ' + mancanti.join(', '));
});
t('reports.test_history è creata da migration-10 e riportata in ricrea-database.sql', () => {
  assert.match(read('supabase/migration-10-test-history.sql'), /alter table public\.reports add column if not exists test_history jsonb;/);
  assert.ok(colonneDelloSchema().reports.has('test_history'));
  assert.ok(read('supabase/ricrea-database.sql').trimEnd().endsWith(read('supabase/migration-10-test-history.sql').trimEnd()));
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
