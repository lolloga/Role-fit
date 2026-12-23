// Test delle funzioni serverless (api/*.js) con richieste finte e fetch
// simulato: nessuna chiamata vera a Supabase o ad Anthropic.
//   node tests/api.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../js/v2-engine.js';
import * as AZ from '../js/azienda-engine.js';
import { statoCompleto, scenaAi } from './fixtures/azienda-stato.mjs';
import { CARDS, DILEMMAS, BACKGROUND } from '../js/v2-items.js';
import { REPORT_SPORCO } from './fixtures/report-trattini.mjs';

process.env.SUPABASE_URL = 'https://sb.test';
process.env.SUPABASE_ANON_KEY = 'anon';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'service';
process.env.ANTHROPIC_API_KEY = 'sk-test';
const guard = await import('../api/_guard.js');
const claudeMod = await import('../api/claude.js');
const claude = claudeMod.default;
const { STILE_UMANO } = await import('../api/_stile.js');
const LUNGHI = /[\u2012-\u2015]/;
const azienda = (await import('../api/azienda.js')).default;
const account = (await import('../api/account.js')).default;
const cv = (await import('../api/cv.js')).default;
const keepalive = (await import('../api/keepalive.js')).default;

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log('  ✓', name); }
  catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
let ipCounter = 0;
function req(body, { origin = 'https://rolefit.test', host = 'rolefit.test', ip, auth } = {}) {
  const headers = { host, 'x-forwarded-for': ip || `10.0.${Math.floor(++ipCounter / 250)}.${ipCounter % 250}` };
  if (origin) headers.origin = origin;
  if (auth) headers.authorization = auth;
  return { method: 'POST', headers, body };
}
function res() {
  const r = { statusCode: 200, body: null };
  r.status = (c) => { r.statusCode = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.headers = {};
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
}
let fetchLog = [];
// Chiamate a Supabase fatte con la chiave segreta nel posto sbagliato. Con le
// nuove chiavi (sb_secret_...) la chiave va SOLO nell'header apikey: come
// "Authorization: Bearer" Supabase risponde 403. Controllato a ogni chiamata.
const chiaveNelBearer = [];
let chiaveInApikey = 0;
function stubFetch(handler) {
  fetchLog = [];
  globalThis.fetch = async (url, opts = {}) => {
    fetchLog.push({ url: String(url), opts });
    const h = opts.headers || {};
    if (String(url).startsWith(process.env.SUPABASE_URL)) {
      if (String(h.Authorization || h.authorization || '').includes(process.env.SUPABASE_SERVICE_ROLE_KEY)) chiaveNelBearer.push(String(url));
      if (h.apikey === process.env.SUPABASE_SERVICE_ROLE_KEY) chiaveInApikey++;
    }
    const out = await handler(String(url), opts);
    const status = out.status ?? 200;
    return {
      ok: status < 400,
      status,
      json: async () => out.body,
      text: async () => JSON.stringify(out.body),
      arrayBuffer: async () => out.buffer,
    };
  };
}
const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const U3 = '33333333-3333-4333-8333-333333333333';
const JOB = '44444444-4444-4444-8444-444444444444';
const assi = (v) => ({ Analisi: v, Relazione: v, Creatività: v, Curiosità: v, Leadership: v, Metodo: v });

console.log('\n_guard.js');
await t('validateMessages accetta una conversazione normale e rifiuta forme strane o eccessi', () => {
  assert.equal(guard.validateMessages([{ role: 'user', content: 'ciao' }, { role: 'assistant', content: '{}' }]), null);
  assert.ok(guard.validateMessages([{ role: 'system', content: 'x' }]));
  assert.ok(guard.validateMessages([{ role: 'user', content: [{ type: 'text', text: 'x' }] }]));
  assert.ok(guard.validateMessages([{ role: 'assistant', content: 'x' }]));
  assert.ok(guard.validateMessages([]));
  assert.ok(guard.validateMessages(Array(81).fill({ role: 'user', content: 'x' })));
  assert.ok(guard.validateMessages([{ role: 'user', content: 'x'.repeat(30001) }]));
});
await t('rateLimit blocca oltre il limite e riparte dopo la finestra', async () => {
  for (let i = 0; i < 3; i++) assert.equal(guard.rateLimit('k', 3, 50), true);
  assert.equal(guard.rateLimit('k', 3, 50), false);
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(guard.rateLimit('k', 3, 50), true);
});
await t('isSameOrigin: stesso host sì, altro host o nessun header no, Referer come riserva', () => {
  assert.equal(guard.isSameOrigin({ headers: { host: 'a.it', origin: 'https://a.it' } }), true);
  assert.equal(guard.isSameOrigin({ headers: { host: 'a.it', origin: 'https://evil.it' } }), false);
  assert.equal(guard.isSameOrigin({ headers: { host: 'a.it' } }), false);
  assert.equal(guard.isSameOrigin({ headers: { host: 'a.it', referer: 'https://a.it/test.html' } }), true);
});

console.log('\napi/claude.js');
let lastAnthropic = null;
stubFetch(async (url, opts) => {
  if (url.includes('anthropic')) {
    lastAnthropic = JSON.parse(opts.body);
    return { body: { content: [{ type: 'text', text: '{"ok":true}' }] } };
  }
  if (url.endsWith('/auth/v1/user')) return opts.headers.Authorization === 'Bearer good' ? { body: { id: U1 } } : { status: 401, body: {} };
  return { status: 404, body: {} };
});
const one = (content) => [{ role: 'user', content }];
await t('fase sconosciuta → 400; origine diversa → 403 senza chiamare Anthropic; messaggi non validi → 400', async () => {
  let r = res(); await claude(req({ fase: 'libera', messages: one('x') }), r); assert.equal(r.statusCode, 400);
  r = res(); await claude(req({ fase: 'test', messages: one('x') }, { origin: 'https://evil.it' }), r); assert.equal(r.statusCode, 403);
  assert.ok(!fetchLog.some((f) => f.url.includes('anthropic')));
  r = res(); await claude(req({ fase: 'test', messages: one('x'.repeat(40000)) }), r); assert.equal(r.statusCode, 400);
});
await t('fase test: prompt caching su sistema e ultimo messaggio', async () => {
  const r = res();
  await claude(req({ fase: 'test', messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' }] }), r);
  assert.equal(r.statusCode, 200);
  assert.deepEqual(lastAnthropic.system[0].cache_control, { type: 'ephemeral' });
  assert.deepEqual(lastAnthropic.messages[2].content[0], { type: 'text', text: 'c', cache_control: { type: 'ephemeral' } });
});
await t('fase report senza login → 401; rate limit oltre 150 domande in 10 minuti → 429', async () => {
  let r = res(); await claude(req({ fase: 'report', messages: one('x') }), r); assert.equal(r.statusCode, 401);
  let last;
  for (let i = 0; i < 151; i++) { last = res(); await claude(req({ fase: 'test', messages: one('x') }, { ip: '9.9.9.9' }), last); }
  assert.equal(last.statusCode, 429);
});
await t('test a capitoli: carte, giornata e dilemmi senza login, ognuno con il suo prompt e un solo messaggio', async () => {
  const attese = {
    carte: { prompt: claudeMod.PROMPT_CARTE, max: 2500, limite: 8000 },
    giornata: { prompt: claudeMod.PROMPT_GIORNATA, max: 3500, limite: 12000 },
    dilemmi: { prompt: claudeMod.PROMPT_DILEMMI, max: 3500, limite: 9000 },
  };
  for (const [fase, x] of Object.entries(attese)) {
    let r = res();
    await claude(req({ fase, messages: one(JSON.stringify({ mondi: ['Sanità e farmaceutico'] })) }), r);
    assert.equal(r.statusCode, 200, fase);
    assert.equal(lastAnthropic.system, x.prompt, fase);
    assert.equal(lastAnthropic.max_tokens, x.max, fase);
    assert.equal(lastAnthropic.temperature, 0.9, `${fase}: i testi devono cambiare a ogni test`);
    r = res(); await claude(req({ fase, messages: [...one('a'), { role: 'assistant', content: 'b' }, ...one('c')] }), r);
    assert.equal(r.statusCode, 400, `${fase}: più messaggi`);
    r = res(); await claude(req({ fase, messages: one('x'.repeat(x.limite + 1)) }), r);
    assert.equal(r.statusCode, 400, `${fase}: messaggio troppo lungo`);
  }
  const r = res(); await claude(req({ fase: 'scene', messages: one('x') }), r);
  assert.equal(r.statusCode, 400, 'la vecchia fase "scene" non esiste più');
});
await t('i prompt del test a capitoli chiedono {nome} come segnaposto, forme neutre e le stesse dimensioni', () => {
  for (const p of [claudeMod.PROMPT_GIORNATA, claudeMod.PROMPT_DILEMMI]) assert.ok(p.includes('{nome}'));
  for (const p of [claudeMod.PROMPT_CARTE, claudeMod.PROMPT_GIORNATA, claudeMod.PROMPT_DILEMMI]) {
    assert.ok(p.includes('genere'), 'forme neutre');
    assert.ok(p.includes('solo JSON valido'));
  }
  assert.ok(claudeMod.PROMPT_GIORNATA.includes('ESATTAMENTE le stesse opzioni'));
  assert.ok(claudeMod.PROMPT_GIORNATA.includes('"eco"'));
});
await t('fase report_v2: serve il login; con token valido usa il prompt v2', async () => {
  let r = res(); await claude(req({ fase: 'report_v2', messages: one('PROFILO') }), r);
  assert.equal(r.statusCode, 401);
  r = res(); await claude(req({ fase: 'report_v2', messages: one('PROFILO') }, { auth: 'Bearer bad' }), r);
  assert.equal(r.statusCode, 401);
  r = res(); await claude(req({ fase: 'report_v2', messages: one('PROFILO') }, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(lastAnthropic.system, claudeMod.PROMPT_REPORT_V2);
  assert.equal(lastAnthropic.max_tokens, 7000);
  assert.equal(lastAnthropic.temperature, 0.6);
  r = res(); await claude(req({ fase: 'report_v2', messages: one('x'.repeat(35000)) }, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 200, 'richiesta lunga (con estratto del CV) accettata');
  r = res(); await claude(req({ fase: 'report_v2', messages: one('x'.repeat(40001)) }, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 400, 'oltre il limite');
});
await t('scene per le aziende: prompt sulle 7 dimensioni, una richiesta breve, senza accesso; le fasi vecchie non esistono più', async () => {
  let r = res(); await claude(req({ fase: 'azienda_scene', messages: one('x') }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(lastAnthropic.system, claudeMod.PROMPT_AZIENDA_SCENE);
  E.AXES.forEach((k) => assert.ok(lastAnthropic.system.includes(`- ${k}:`), k));
  assert.ok(lastAnthropic.system.includes('7 dimensioni') && !/\b6 (dimensioni|assi)/.test(lastAnthropic.system));
  r = res(); await claude(req({ fase: 'azienda_scene', messages: one('x'.repeat(4001)) }), r); assert.equal(r.statusCode, 400);
  // La richiesta vera sta nel limite, per ogni funzione.
  for (const funzione of ['vendite', 'operazioni', 'tecnologia', 'amministrazione', 'comunicazione', 'persone', 'servizi', 'altro']) {
    const st = AZ.creaStato(1); AZ.rispondi(st, 'ruolo', { testo: 'x'.repeat(80), livello: 'senior' }); AZ.rispondi(st, 'funzione', { v: funzione });
    AZ.GRUPPI_SCENE.forEach((ids) => assert.ok(JSON.stringify(AZ.richiestaScene(st, ids)).length < 3000, funzione));
  }
  for (const fase of ['azienda_test', 'azienda_report']) { r = res(); await claude(req({ fase, messages: one('x') }), r); assert.equal(r.statusCode, 400, fase); }
});

await t('ogni prompt che scrive per le persone contiene il divieto dei trattini lunghi e le regole di stile, e non li usa', async () => {
  for (const x of ['U+2014', 'U+2013', 'due punti a effetto', 'non X, ma Y', 'elenchi di tre', 'quindi, però, infatti, intanto, alla fine, soprattutto', 'Varia:', 'gonfiature']) assert.ok(STILE_UMANO.includes(x), x);
  assert.ok(!LUNGHI.test(STILE_UMANO));
  const fasi = ['test', 'report', 'dizionario', 'compatibilita', 'azienda_scene', 'carte', 'giornata', 'dilemmi', 'report_v2'];
  for (const fase of fasi) {
    const r = res();
    await claude(req({ fase, messages: one('x') }, { auth: 'Bearer good' }), r);
    assert.equal(r.statusCode, 200, fase);
    const sistema = typeof lastAnthropic.system === 'string' ? lastAnthropic.system : lastAnthropic.system[0].text;
    assert.ok(sistema.includes(STILE_UMANO), `${fase}: mancano le regole di stile`);
    assert.ok(!LUNGHI.test(sistema), `${fase}: il prompt usa i trattini che vieta`);
  }
});
await t('report con trattini lunghi: il server lo restituisce pulito, anche se il JSON è rovinato', async () => {
  const prima = globalThis.fetch;
  for (const testo of [JSON.stringify(REPORT_SPORCO), 'Ecco: ' + JSON.stringify(REPORT_SPORCO), JSON.stringify(REPORT_SPORCO).replace('"match":91,', '"match":91 ')]) {
    stubFetch(async (url) => (url.includes('anthropic') ? { body: { content: [{ type: 'text', text: testo }] } } : { body: { id: U1 } }));
    const r = res();
    await claude(req({ fase: 'report_v2', messages: one('x') }, { auth: 'Bearer good' }), r);
    const uscita = r.body.content[0].text;
    assert.ok(LUNGHI.test(testo) && !LUNGHI.test(uscita), uscita.slice(0, 200));
    if (!testo.includes('"match":91 ')) assert.equal(JSON.parse(uscita).report.ruoli[0].match, 91);
  }
  globalThis.fetch = prima;
});

console.log('\napi/azienda.js');
const RIGA = { role_title: 'Account manager', created_at: '2026-12-22T10:00:00Z', company_profiles: { company_name: 'Officina Prova' } };
let salvato = null;
function aziendaSupabase(url, opts) {
  if (opts.method === 'POST' && url.endsWith('/rest/v1/company_profiles')) return { body: [{ id: U3 }] };
  if (opts.method === 'POST' && url.endsWith('/rest/v1/job_requests')) { salvato = JSON.parse(opts.body); return { body: [{ id: JOB }] }; }
  if (url.includes('/rest/v1/job_requests?id=eq.')) return { body: url.includes(JOB) ? [{ ...RIGA, target_profile: salvato?.target_profile || { sintesi: 's', assi: assi(72) } }] : [] };
  return { status: 500, body: {} };
}
stubFetch(aziendaSupabase);
const salva = (extra = {}) => ({ action: 'salva_ruolo', company_name: 'Officina Prova', contact_email: 'prova', stato: statoCompleto(), ...extra });
await t('azione sconosciuta o della versione vecchia → 400; origine diversa → 403', async () => {
  for (const action of ['lista_tutti', 'crea_azienda', 'crea_job']) { const r = res(); await azienda(req({ action }), r); assert.equal(r.statusCode, 400, action); }
  const r = res(); await azienda(req(salva(), { origin: null }), r); assert.equal(r.statusCode, 403);
});
await t('matching spento: lista e dettaglio dei candidati rispondono 410 senza leggere niente dal database', async () => {
  fetchLog.length = 0;
  for (const body of [{ action: 'match', job_id: JOB }, { action: 'dettaglio_candidato', user_id: U1, job_id: JOB }]) {
    const r = res(); await azienda(req(body), r);
    assert.equal(r.statusCode, 410, body.action);
    assert.deepEqual(Object.keys(r.body), ['error']);
  }
  assert.equal(fetchLog.length, 0);
  // Il file non sa nemmeno più dove stanno i dati dei candidati.
  const codice = fs.readFileSync(new URL('../api/azienda.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  for (const x of ['rest/v1/profiles', 'rest/v1/reports', 'job_matches', 'storage/v1', 'cv_path', 'anthropic']) assert.ok(!codice.includes(x), x);
});
await t('salva un ruolo: due sole scritture, report ricalcolato dal server, niente numeri presi dal browser', async () => {
  fetchLog.length = 0;
  const stato = statoCompleto();
  const r = res(); await azienda(req(salva({ stato: { ...stato, report: { assi: assi(99) }, extra: 'x' }, target_profile: { assi: assi(99) } })), r);
  assert.equal(r.statusCode, 200, JSON.stringify(r.body));
  assert.deepEqual(r.body, { id: JOB });
  assert.deepEqual(fetchLog.map((f) => f.url.split('/rest/v1/')[1]), ['company_profiles', 'job_requests']);
  assert.deepEqual(salvato.target_profile, JSON.parse(JSON.stringify(AZ.creaReport(AZ.convalidaStato(stato)))));
  assert.equal(salvato.role_title, 'Account manager');
  assert.deepEqual(Object.keys(salvato).sort(), ['company_id', 'role_title', 'target_profile', 'test_history']);
  assert.ok(!JSON.stringify(salvato.test_history).includes('extra'));
});
await t('salva un ruolo: senza nome, senza email o con risposte incomplete o inventate → 400 e nessuna scrittura', async () => {
  fetchLog.length = 0;
  const manca = statoCompleto(); delete manca.answers.gettoni;
  const falso = statoCompleto(); falso.answers['scene:regola'] = { pick: 'Creatività' };
  const troppi = statoCompleto(); troppi.answers.indispensabili = { v: ['dati', 'fiducia', 'impara', 'decide'] };
  const proto = statoCompleto(); proto.answers.motivo = { v: 'constructor' };
  const lungo = statoCompleto(); lungo.answers.ruolo.testo = 'x'.repeat(81);
  for (const extra of [{ company_name: ' ' }, { contact_email: '  ' }, { stato: null }, ...[manca, falso, troppi, proto, lungo].map((stato) => ({ stato }))]) {
    const r = res(); await azienda(req(salva(extra)), r); assert.equal(r.statusCode, 400, JSON.stringify(extra).slice(0, 80));
  }
  assert.equal(fetchLog.length, 0);
});
await t('scene dell\'AI salvate solo se misurano le stesse dimensioni, e senza trattini lunghi', async () => {
  const st = statoCompleto(); st.scene.regola = { fonte: 'ai', ...scenaAi('regola', 'Il listino \u2014 e la fretta') };
  let r = res(); await azienda(req(salva({ stato: st })), r); assert.equal(r.statusCode, 200);
  assert.equal(salvato.target_profile.scene_ai, 1);
  assert.ok(!LUNGHI.test(JSON.stringify(salvato)));
  const rotto = statoCompleto(); rotto.scene.regola = { fonte: 'ai', ...scenaAi('regola'), opzioni: scenaAi('strada').opzioni };
  r = res(); await azienda(req(salva({ stato: rotto })), r); assert.equal(r.statusCode, 400);
});
await t('anteprima di Vercel: il salvataggio risponde 403 e non tocca il database', async () => {
  process.env.VERCEL_ENV = 'preview'; fetchLog.length = 0;
  const r = res(); await azienda(req(salva()), r);
  delete process.env.VERCEL_ENV;
  assert.equal(r.statusCode, 403); assert.equal(fetchLog.length, 0);
  process.env.VERCEL_ENV = 'production';
  const ok = res(); await azienda(req(salva()), ok); delete process.env.VERCEL_ENV;
  assert.equal(ok.statusCode, 200);
});
await t('rilegge il report dal link: niente email, niente risposte; link sbagliato → 400 o 404; anche le ricerche vecchie si aprono', async () => {
  let r = res(); await azienda(req({ action: 'leggi_ruolo', id: JOB }), r);
  assert.equal(r.statusCode, 200);
  assert.deepEqual(Object.keys(r.body).sort(), ['azienda', 'creato', 'report', 'ruolo']);
  const url = fetchLog[fetchLog.length - 1].url;
  assert.ok(!/contact_email|test_history/.test(url), url);
  r = res(); await azienda(req({ action: 'leggi_ruolo', id: 'x' }), r); assert.equal(r.statusCode, 400);
  r = res(); await azienda(req({ action: 'leggi_ruolo', id: U1 }), r); assert.equal(r.statusCode, 404);
  // Il titolo scritto dall'azienda torna com'era, trattino compreso.
  const titolo = 'Pianificazione commerciale \u2013 rete agenzie';
  r = res(); await azienda(req(salva({ stato: JSON.parse(JSON.stringify(statoCompleto({ ruolo: { testo: titolo, livello: 'junior' } }))) })), r); assert.equal(r.statusCode, 200);
  r = res(); await azienda(req({ action: 'leggi_ruolo', id: JOB }), r); assert.equal(r.body.report.contesto.ruolo, titolo);
  salvato = null;
  r = res(); await azienda(req({ action: 'leggi_ruolo', id: JOB }), r); assert.equal(r.body.report.sintesi, 's');
});

console.log('\napi/account.js');
stubFetch(async (url, opts) => {
  if (url.endsWith('/auth/v1/user')) return opts.headers.Authorization === 'Bearer good' ? { body: { id: U1 } } : { status: 401, body: {} };
  if (url.includes('/storage/v1/object/cv/') && opts.method === 'DELETE') return { status: 404, body: {} };
  if (url.includes('/auth/v1/admin/users/') && opts.method === 'DELETE') return { body: {} };
  return { status: 500, body: {} };
});
await t('senza token valido → 401; con token cancella CV e poi l\'utente giusto', async () => {
  let r = res(); await account(req({ action: 'delete' }, { auth: 'Bearer bad' }), r);
  assert.equal(r.statusCode, 401);
  r = res(); await account(req({ action: 'delete' }, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 200);
  const dels = fetchLog.filter((f) => f.opts.method === 'DELETE').map((f) => f.url);
  assert.deepEqual(dels, [`https://sb.test/storage/v1/object/cv/${U1}/cv.pdf`, `https://sb.test/auth/v1/admin/users/${U1}`]);
});

console.log('\napi/cv.js — rigenerazione con il CV');
// Un test a capitoli completo, come lo salverebbe report.js.
function payloadV2() {
  let seed = 11;
  const st = E.createState({ rand: () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; } });
  for (let g = 0; g < 200; g++) {
    const s = E.nextStep(st);
    if (s.tipo === 'reveal') break;
    const k = s.key;
    if (s.tipo === 'intro' || s.tipo === 'capitolo') E.answer(st, k, { seen: true });
    else if (s.tipo === 'mondi') E.answer(st, k, { v: ['Media, comunicazione e marketing'] });
    else if (s.tipo === 'momento') E.answer(st, k, { v: 'incerto' });
    else if (s.tipo === 'background') E.answer(st, k, { v: BACKGROUND[0] });
    else if (['nome', 'aspirazione', 'racconto'].includes(s.tipo)) E.answer(st, k, { v: s.tipo === 'nome' ? 'Giulia' : '' });
    else if (s.tipo === 'card') E.answer(st, k, { v: CARDS.find((c) => c.id === s.id).asse === 'Relazione' ? 'si' : 'forse', ms: 1500 });
    else if (s.tipo === 'scene') {
      const sc = E.sceneContent(st, s.id);
      const o = sc.opzioni;
      if (sc.tipo === 'rank') E.answer(st, k, { order: [o[1].id, o[2].id, o[0].id] });
      else if (sc.tipo === 'pick') E.answer(st, k, { pick: o[0].id });
      else if (sc.tipo === 'twostep') E.answer(st, k, { first: o[1].id, second: o[0].id });
      else if (sc.tipo === 'budget') E.answer(st, k, { tokens: { a: 1, b: 5, c: 4, d: 0, e: 0, f: 0, g: 0 } });
      else E.answer(st, k, { energia: [o[1].id], drain: sc.opzioni2[0].id });
    } else if (s.tipo === 'dilemma') { st.dilCorrente = s.id; E.answer(st, k, { pick: 'a' }); }
  }
  return E.buildPayload(st);
}
const PDF = fs.readFileSync(new URL('./fixtures/cv-prova.pdf', import.meta.url));
let inserted = null;
let anthropicReq = null;
function cvSupabase(payload, { aiText }) {
  return async (url, opts) => {
    if (url.endsWith('/auth/v1/user')) return { body: { id: U1 } };
    if (url.includes('/rest/v1/profiles?id=eq.') && !opts.method) return { body: [{ cv_path: `${U1}/cv.pdf` }] };
    if (url.includes(`/storage/v1/object/cv/${U1}/cv.pdf`)) return { buffer: PDF.buffer.slice(PDF.byteOffset, PDF.byteOffset + PDF.byteLength) };
    if (url.includes('/rest/v1/reports?user_id=eq.')) return { body: [{ id: 'r-1', aspiration: 'Copywriter', test_history: { versione: 2, history: E.syntheticHistory(payload), activities: { _v2: payload }, answers: [] }, report_json: {} }] };
    if (url.includes('anthropic')) { anthropicReq = JSON.parse(opts.body); return { body: { content: [{ text: aiText }] } }; }
    if (url.endsWith('/rest/v1/reports') && opts.method === 'POST') { inserted = JSON.parse(opts.body); return { body: [{ id: 'r-2' }] }; }
    if (url.includes('/rest/v1/profiles?id=eq.') && opts.method === 'PATCH') return { body: [] };
    return { status: 500, body: {} };
  };
}
await t('report del test a capitoli: il CV entra nel racconto, numeri e ruoli restano quelli calcolati', async () => {
  const payload = payloadV2();
  const ai = { report: { chi_sei: { come_funzioni: 'CF', cosa_ti_alimenta: 'CA', di_cosa_hai_bisogno: 'DB' }, riepilogo_aziende: 'RA', ruoli: [{ nome: 'Ruolo inventato', perche: 'P' }], bonus: { nome: 'x', testo: 'B' }, ruoli_mismatch: [] } };
  stubFetch(cvSupabase(payload, { aiText: JSON.stringify(ai) }));
  const r = res();
  await cv(req({}, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 200, JSON.stringify(r.body));
  assert.equal(r.body.report_id, 'r-2');
  assert.equal(anthropicReq.system, claudeMod.PROMPT_REPORT_V2);
  const content = anthropicReq.messages[0].content;
  assert.ok(content.includes('ESTRATTO DEL CV') && content.includes('marketing digitale'), 'CV non passato all\'AI');
  assert.deepEqual(inserted.report_json.ruoli.map((x) => x.nome), payload.risultato.ruoli.map((x) => x.nome));
  assert.deepEqual(inserted.report_json.assi, payload.risultato.assi);
  assert.equal(inserted.report_json.cv_usato, true);
  assert.equal(inserted.report_json.versione_test, 2);
  assert.equal(inserted.test_history.versione, 2);
  assert.equal(inserted.aspiration, 'Copywriter');
});
await t('rigenerazione con il CV: il report salvato non ha trattini lunghi', async () => {
  inserted = null;
  stubFetch(cvSupabase(payloadV2(), { aiText: JSON.stringify(REPORT_SPORCO) }));
  const r = res();
  await cv(req({}, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 200, JSON.stringify(r.body));
  assert.ok(inserted.report_json.chi_sei.come_funzioni.startsWith('Giulia, davanti all\'imprevisto'));
  assert.ok(!LUNGHI.test(JSON.stringify(inserted.report_json)));
});
await t('report del test a capitoli: risposta dell\'AI illeggibile → 500, niente salvato', async () => {
  inserted = null;
  stubFetch(cvSupabase(payloadV2(), { aiText: 'non è JSON' }));
  const r = res();
  await cv(req({}, { auth: 'Bearer good' }), r);
  assert.equal(r.statusCode, 500);
  assert.equal(inserted, null);
});

console.log('\napi/keepalive.js — il controllo che tiene sveglio il database');
const getReq = (headers = {}) => ({ method: 'GET', headers: { host: 'rolefit.test', ...headers } });
let dbStatus = 200;
stubFetch(async (url, opts) => {
  if (url === 'https://sb.test/rest/v1/profiles?select=id&limit=1' && opts.headers.apikey === 'service') return { status: dbStatus, body: [{ id: U1 }] };
  return { status: 500, body: {} };
});
await t('con CRON_SECRET risponde solo al cron; fa una lettura minima e non restituisce dati', async () => {
  process.env.CRON_SECRET = 'segreto';
  let r = res(); await keepalive(getReq(), r); assert.equal(r.statusCode, 401);
  r = res(); await keepalive(getReq({ authorization: 'Bearer altro' }), r); assert.equal(r.statusCode, 401);
  assert.equal(fetchLog.length, 0, 'senza segreto giusto non tocca il database');
  r = res(); await keepalive(getReq({ authorization: 'Bearer segreto' }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.ok, true);
  assert.ok(!JSON.stringify(r.body).includes(U1), 'restituisce dati del database');
  assert.equal(r.headers['Cache-Control'], 'no-store');
  r = res(); await keepalive({ method: 'POST', headers: { authorization: 'Bearer segreto' } }, r); assert.equal(r.statusCode, 405);
});
await t('se il database non risponde lo segnala con 502', async () => {
  dbStatus = 503;
  const r = res(); await keepalive(getReq({ authorization: 'Bearer segreto' }), r);
  dbStatus = 200;
  assert.equal(r.statusCode, 502);
  assert.equal(r.body.ok, false);
});
await t('senza CRON_SECRET funziona lo stesso, ma con un tetto di chiamate', async () => {
  delete process.env.CRON_SECRET;
  let last;
  for (let i = 0; i < 6; i++) { last = res(); await keepalive(getReq(), last); assert.equal(last.statusCode, 200, `chiamata ${i + 1}`); }
  last = res(); await keepalive(getReq(), last);
  assert.equal(last.statusCode, 429);
});
await t('vercel.json: il controllo parte una volta al giorno', () => {
  const conf = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const job = conf.crons.find((c) => c.path === '/api/keepalive');
  assert.ok(job, 'cron mancante');
  const [min, ora, ...resto] = job.schedule.split(' ');
  assert.ok(/^\d+$/.test(min) && /^\d+$/.test(ora) && resto.join(' ') === '* * *', 'deve essere giornaliero: ' + job.schedule);
});

console.log('\nChiave segreta di Supabase');
await t('in tutte le chiamate dei test la chiave segreta sta solo in apikey, mai come Bearer', () => {
  assert.ok(chiaveInApikey >= 10, 'poche chiamate con la chiave segreta controllate: ' + chiaveInApikey);
  assert.deepEqual(chiaveNelBearer, [], 'chiave usata come Bearer in: ' + chiaveNelBearer.join(', '));
});
await t('keepalive, CV, azienda e account: header con la sola apikey; Bearer solo per i token degli utenti', async () => {
  const visti = [];
  stubFetch(async (url, opts) => {
    visti.push({ url, h: opts.headers || {} });
    if (url.endsWith('/auth/v1/user')) return { body: { id: U1 } };
    return { body: [] };
  });
  process.env.CRON_SECRET = 'segreto';
  const r = res(); await keepalive(getReq({ authorization: 'Bearer segreto' }), r);
  assert.equal(r.statusCode, 200);
  const ka = visti.find((x) => x.url.includes('/rest/v1/profiles'));
  assert.equal(ka.h.apikey, 'service');
  assert.ok(!('Authorization' in ka.h) && !('authorization' in ka.h), 'keepalive manda ancora Authorization');
  const r2 = res(); await account(req({ action: 'delete' }, { auth: 'Bearer utente' }), r2);
  const utente = visti.find((x) => x.url.endsWith('/auth/v1/user'));
  assert.equal(utente.h.Authorization, 'Bearer utente', 'il token dell\'utente deve restare un Bearer');
  assert.equal(utente.h.apikey, 'anon');
  const admin = visti.filter((x) => x.url.includes('/admin/users/') || x.url.includes('/storage/v1/object/cv/'));
  assert.ok(admin.length >= 2);
  admin.forEach((x) => { assert.equal(x.h.apikey, 'service'); assert.ok(!x.h.Authorization, x.url); });
  delete process.env.CRON_SECRET;
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
