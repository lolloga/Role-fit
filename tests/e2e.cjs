// Test end-to-end di RoleFit in Chromium, con Supabase e le API simulate.
//
// Uso (Playwright installato globalmente, come negli ambienti cloud):
//   NODE_PATH=$(npm root -g) node tests/e2e.cjs
// Variabili: ONLY=v2|v1|lampo|ingressi|scrittura|riapertura|scelte|ritorno|profilo|azienda per una sezione sola,
//            CHROME_PATH per usare un Chromium diverso da quello di Playwright.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 8765; // PORT diversa per far girare più sezioni insieme
const BASE = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.SHOTS || path.join(require('os').tmpdir(), 'rolefit-shots');
fs.mkdirSync(SHOTS, { recursive: true });
const ONLY = process.env.ONLY || '';
const want = (section) => !ONLY || ONLY.split(',').includes(section);

let pass = 0, fail = 0;
const failures = [];
// Che cosa risulta "scelto" nella mossa a schermo: per l'occhio (classe e stile a
// confronto con le altre opzioni), per chi usa un lettore di schermo (aria) e per il focus.
const OPZIONI = '.v2-opt, .v2-chip, .v2-dil-opt, .v2-swipe-btn, .v2-slider-estremo, .v2-slider-meta';
const statoScelte = (page) => page.evaluate((sel) => {
  const stage = document.getElementById('v2-stage');
  const ops = [...stage.querySelectorAll(sel)];
  const nome = (el) => el.textContent.trim().slice(0, 40);
  const stile = (el) => [el, el.querySelector('span')].filter(Boolean).map((x) => {
    const c = getComputedStyle(x);
    return [c.borderTopColor, c.borderTopStyle, c.borderTopWidth, c.backgroundColor, c.backgroundImage, c.boxShadow, c.outlineStyle, c.opacity, c.fontWeight, c.color, x === el ? '' : c.width].join(' ');
  }).join(' | ');
  const gruppi = {};
  ops.forEach((el) => { (gruppi[el.classList[0]] ||= []).push(el); });
  const diverse = Object.values(gruppi).filter((g) => g.length > 1).flatMap((g) => {
    const conta = {}; g.forEach((el) => { conta[stile(el)] = (conta[stile(el)] || 0) + 1; });
    const comune = Object.entries(conta).sort((x, y) => y[1] - x[1])[0][0];
    return new Set(g.map(stile)).size > 1 ? g.filter((el) => stile(el) !== comune).map(nome) : [];
  });
  const range = stage.querySelector('.v2-range');
  const testo = stage.querySelector('.v2-input, .v2-textarea');
  const formato = range ? 'cursore' : stage.querySelector('.v2-swipe-btn') ? 'carta' : stage.querySelector('.v2-dil-opt') ? 'duello'
    : stage.querySelector('.v2-chip') ? 'settori' : stage.querySelector('.v2-budget') ? 'gettoni' : testo ? 'testo'
      : stage.querySelector('.v2-scene-head') ? (stage.querySelector('.v2-conta') ? 'scena in ordine' : 'scena') : ops.length ? 'elenco' : 'altro';
  return {
    formato, n: ops.length, titolo: stage.querySelector('.v2-title, .v2-question')?.textContent || '',
    accese: ops.filter((el) => el.classList.contains('is-on')).map(nome),
    aria: [...stage.querySelectorAll('[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"], input:checked')].map(nome),
    senzaAria: ops.filter((el) => !el.hasAttribute('aria-pressed')).map(nome),
    diverse,
    focus: ops.includes(document.activeElement) || document.activeElement === range ? nome(document.activeElement) || 'cursore' : null,
    sotto: ops.filter((el) => el.matches(':hover')).map(nome), // il puntatore è rimasto qui dal tocco di prima
    cursore: range ? { neutro: range.classList.contains('is-neutro'), v: range.value, aria: range.getAttribute('aria-valuetext'), conferma: !stage.querySelector('.v2-main-btn').disabled } : null,
    gettoni: [...stage.querySelectorAll('.v2-budget output')].map((x) => x.textContent).join(''),
    testo: testo ? testo.value : '',
  };
}, OPZIONI);
const difettiArrivo = (s) => [
  s.accese.length && `già accese: ${s.accese}`, s.aria.length && `aria già scelte: ${s.aria}`, s.senzaAria.length && `senza aria-pressed: ${s.senzaAria}`,
  s.diverse.length && `aspetto diverso dalle altre: ${s.diverse}`, s.focus && `focus automatico su: ${s.focus}`,
  s.cursore && (!s.cursore.neutro || s.cursore.conferma || !/^Nessuna scelta/.test(s.cursore.aria)) && `cursore che sembra già risposto: ${JSON.stringify(s.cursore)}`,
  /[1-9]/.test(s.gettoni) && 'gettoni già assegnati', s.testo && `testo già scritto: ${s.testo}`,
].filter(Boolean);

// Schermata del risultato: tre ruoli alla pari, con fascia e due dimensioni, senza "il più vicino".
async function controllaTreRuoli(page) {
  const testo = await page.locator('#v2-stage').textContent();
  if (/più vicino a te|anche vicino/i.test(testo)) throw new Error('il risultato non deve indicare un ruolo "più vicino"');
  if (!/alla pari/.test(testo)) throw new Error('manca la nota "alla pari"');
  const attesi = await page.evaluate(() => JSON.parse(localStorage.getItem('rf_activities'))._v2.risultato.ruoli);
  const fasce = await page.locator('.v2-role-fascia').allTextContents();
  const spinte = await page.locator('.v2-role-spinte').allTextContents();
  const nomi = { molto: 'molto vicino', vicino: 'vicino', possibile: 'possibile' };
  attesi.forEach((r, i) => {
    if (fasce[i] !== nomi[r.fascia]) throw new Error('fascia ' + i + ': ' + fasce[i]);
    if (r.spinte.length !== 2 || !r.spinte.every((k) => spinte[i].includes(k))) throw new Error('dimensioni ' + i + ': ' + spinte[i]);
  });
  const altezze = await page.locator('.v2-role-name').evaluateAll((els) => els.map((e) => getComputedStyle(e).fontSize));
  if (new Set(altezze).size !== 1) throw new Error('i tre ruoli devono avere lo stesso peso: ' + altezze);
}

async function t(name, fn) {
  try { await fn(); pass++; console.log('  ✓', name); }
  catch (e) { fail++; failures.push(name); console.log('  ✗', name, '\n    ', (e.message || String(e)).split('\n').slice(0, /difetti:/.test(e.message) ? 16 : 1).join('\n')); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'asserzione fallita'); }

// ─── Supabase simulato (sostituisce js/supabase.js) ─────────────
const SUPABASE_MOCK = `
const cfg = window.__SB || {};
const log = (window.__SBLOG = window.__SBLOG || []);
const session = cfg.session ? { access_token: 'tok', user: { id: 'u-1', email: 'test@example.com', created_at: '2026-09-01T10:00:00Z' } } : null;
const REPORT_ROW = () => ({ id: 'r-1', created_at: '2026-09-20T10:00:00Z', report_json: window.__MOCK_REPORT, aspiration: null, test_history: { answers: [] } });
const chain = () => { const c = { select: () => c, eq: () => c, order: () => c, limit: () => c, maybeSingle: async () => ({ data: null, error: null }), single: async () => ({ data: null, error: null }), insert: async (v) => { log.push(['insert', v]); return { data: null, error: null }; }, update: () => c, then: (r) => r({ data: [], error: null }) }; return c; };
export const sb = { from: () => chain(), auth: { getSession: async () => ({ data: { session } }) }, rpc: async () => ({ data: null, error: null }), storage: { from: () => ({ upload: async () => ({ error: null }), remove: async () => ({ error: null }) }) } };
export async function getSession() { return session; }
export async function signInWithMagicLink(email, redirectTo, draftId) { log.push(['magic', email, redirectTo, draftId]); return { error: null }; }
export async function signOut() { log.push(['signOut']); }
export async function getAccessToken() { return session ? 'tok' : null; }
// Salvataggi che falliscono prima di riuscire (cfg.saveFailures): il contatore sta in
// localStorage per sopravvivere a un ricaricamento della pagina.
export async function saveReport(r) {
  log.push(['saveReport', r]);
  const left = Number(localStorage.getItem('__saveFailuresLeft') ?? (cfg.saveFailures || 0));
  if (left > 0) {
    localStorage.setItem('__saveFailuresLeft', String(left - 1));
    throw Object.assign(new Error('permission denied for table reports'), { code: '42501' });
  }
  return { id: 'r-new' };
}
export async function updateReportEval(id, p) { log.push(['updateReportEval', id, p]); }
export async function listReports() { return cfg.reportsList || (cfg.reports ? [REPORT_ROW()] : []); }
export async function getReport(id) { return REPORT_ROW(); }
export async function getLatestReport() { return cfg.reportsList ? cfg.reportsList[0] || null : cfg.reports ? REPORT_ROW() : null; }
export async function getReportByDraft() { return null; }
export async function countTestsBefore() { return 0; }
export async function getLastTestHistory() { return null; }
export async function getHistoricalProfile() { return []; }
const PROFILE = { nome: cfg.nome || null, email: 'test@example.com', marketing_consent: !!cfg.marketing, cv_path: cfg.cv ? 'u-1/cv.pdf' : null, cv_updated_at: cfg.cv ? '2026-09-20T10:00:00Z' : null };
export async function getProfile() { return { ...PROFILE }; }
export async function updateProfile(p) { log.push(['updateProfile', p]); Object.assign(PROFILE, p); }
export async function changeEmail(e) { log.push(['changeEmail', e]); }
export async function saveUserName(n) { log.push(['saveUserName', n]); }
export async function uploadCv() { return 'u-1/cv.pdf'; }
export async function saveCvPath() {}
export async function removeCv() { log.push(['removeCv']); }
export async function createDraft(d) { log.push(['createDraft', d]); return { id: 'd-1' }; }
export async function claimDraft(id) { log.push(['claimDraft', id]); return cfg.draft ? { id, ...cfg.draft } : null; }
export async function deleteDraft(id) { log.push(['deleteDraft', id]); }
let SAVED = (cfg.saved || []).map((r, i) => ({ id: 's-' + i, created_at: '2026-09-15T10:00:00Z', updated_at: '2026-09-15T10:00:00Z', fonte: 'banco', settore: null, match: null, nota: null, ...r }));
const key = (r) => (r.nome || '').trim().toLowerCase() + '|' + (r.settore || '').trim().toLowerCase();
export async function listSavedRoles() { if (cfg.tablesMissing) throw new Error('relation "saved_roles" does not exist'); return SAVED.map(r => ({ ...r })); }
export async function saveRole(r) {
  log.push(['saveRole', r]);
  if (cfg.tablesMissing) throw new Error('relation "saved_roles" does not exist');
  const i = SAVED.findIndex(x => key(x) === key(r));
  const clean = Object.fromEntries(Object.entries(r).filter(([, v]) => v != null));
  if (i >= 0) SAVED[i] = { ...SAVED[i], ...clean, updated_at: new Date().toISOString() };
  else SAVED.unshift({ id: 's-' + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), settore: null, match: null, nota: null, ...clean });
}
export async function removeSavedRole(id) { log.push(['removeSavedRole', id]); SAVED = SAVED.filter(r => r.id !== id); }
export async function listJobMatches() { if (cfg.tablesMissing) throw new Error('relation "job_matches" does not exist'); return (cfg.matches || []).map(m => ({ ...m })); }
export async function exportMyData() { log.push(['exportMyData']); return { profilo: PROFILE, report: [], ruoli_salvati: SAVED, ricerche_aziendali: cfg.matches || [] }; }
`;

const ASSI = { Analisi: 72, Relazione: 80, 'Creatività': 55, 'Curiosità': 78, Leadership: 60, Metodo: 64 };
const MOCK_REPORT = {
  chi_sei: { come_funzioni: 'Ragioni per connessioni.', cosa_ti_alimenta: 'Le persone e i problemi aperti.', di_cosa_hai_bisogno: 'Autonomia e confronto.' },
  riepilogo_aziende: 'Profilo relazionale e analitico.',
  ruoli: [1, 2, 3].map(i => ({ nome: `Ruolo ${i}`, match: 90 - i * 4, perche: 'Perché sì.', cosa_fa: 'Fa cose.', come_si_entra: 'Così.', sorpresa: 'Sorpresa.', settori: [{ nome: 'Consulenza', declinazione: 'Declinazione.', aziende: ['A', 'B', 'C'] }] })),
  bonus: { nome: 'Ruolo Bonus', testo: 'Bonus.' },
  ruoli_mismatch: [{ nome: 'Contabile', match: 22, perche_no: 'Troppo ripetitivo.' }],
  assi: ASSI,
  assi_confidenza: { Analisi: 'alta', Relazione: 'alta', 'Creatività': 'media', 'Curiosità': 'media', Leadership: 'bassa', Metodo: 'alta' },
};

// Testi del test a capitoli come li scriverebbe l'AI, costruiti dalla
// richiesta del browser: stesse dimensioni, parole riambientate "in reparto".
function aiV2(fase, body) {
  const req = JSON.parse(body.messages[0].content);
  const low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  if (fase === 'carte') return { carte: req.carte.map((c) => ({ id: c.id, testo: `In reparto: ${low(c.testo)}` })) };
  if (fase === 'giornata') {
    return { scene: req.scene.map((sc) => {
      const opt = (o) => ({ asse: o.asse, testo: `In reparto scelgo ${low(o.asse)}`, ...(o.mittente ? { mittente: `Reparto ${o.asse}` } : {}), eco: `Hai scelto ${low(o.asse)}, {nome}: il reparto se ne accorge.` });
      const domanda = sc.tipo === 'rank' ? 'Quali apri per primi? Toccane tre, in ordine.' : sc.tipo === 'energia' ? 'Cosa ti ha dato energia in reparto?' : 'Cosa fai in reparto?';
      return {
        id: sc.id, titolo: `In reparto · ${sc.id}`, testo: `Una situazione in reparto (${sc.id}), con ${req.colleghi.collega}.`, domanda,
        ...(sc.domanda2 ? { domanda2: 'E poi, in reparto?' } : {}),
        opzioni: sc.opzioni.map(opt),
        ...(sc.opzioni2 ? { opzioni2: sc.opzioni2.map(opt) } : {}),
      };
    }) };
  }
  if (fase === 'dilemmi') return { dilemmi: req.dilemmi.map((d) => ({ id: d.id, intro: `Il giorno dopo, {nome}, in reparto (${d.id}).`, a: `In reparto: ${low(d.a.testo)}`, b: `In reparto: ${low(d.b.testo)}` })) };
  return {};
}
const AI_REPORT_V2 = { report: {
  chi_sei: { come_funzioni: 'Paragrafo come funzioni.', cosa_ti_alimenta: 'Paragrafo cosa ti alimenta.', di_cosa_hai_bisogno: 'Paragrafo bisogni.' },
  riepilogo_aziende: 'Questa persona lavora bene con gli altri.',
  ruoli: [1, 2, 3].map(i => ({ nome: `Nome inventato ${i}`, perche: `Perché ${i}.`, cosa_fa: `Cosa fa ${i}.`, come_si_entra: `Come si entra ${i}.`, sorpresa: `Sorpresa ${i}.`, settori: [{ nome: 'Editoria digitale', declinazione: 'Così.', aziende: ['Mondadori'] }] })),
  bonus: { nome: 'Bonus inventato', testo: 'Testo del bonus.' },
  ruoli_mismatch: [1, 2, 3].map(i => ({ nome: `No ${i}`, perche_no: `Non fa per te ${i}.` })),
} };

function claudeReply(fase, body, counters) {
  const text = (obj) => ({ content: [{ type: 'text', text: JSON.stringify(obj) }] });
  if (fase === 'test') {
    counters.test = (counters.test || 0) + 1;
    const n = counters.test;
    if (n > 7) return text({ action: 'report', phase: 'almost' });
    return text({ action: 'ask', phase: n < 3 ? 'building' : n < 6 ? 'deepening' : 'almost', question: { text: `Domanda AI numero ${n}?`, options: [`Opzione concreta A${n}`, `Opzione concreta B${n}`, `Opzione concreta C${n}`, `Opzione concreta D${n}`] } });
  }
  if (fase === 'report') return text({ report: MOCK_REPORT });
  if (fase === 'report_v2') return text(AI_REPORT_V2);
  if (fase === 'carte' || fase === 'giornata' || fase === 'dilemmi') return text(aiV2(fase, body));
  if (fase === 'compatibilita') return text({ match: 64, titolo: 'Compatibile in parte', descrizione: 'Ti somiglia per metà: serve più metodo.' });
  if (fase === 'dizionario') return text({ ruolo: { nome: 'Data Analyst', titoli_alternativi: ['Analista dati'], descrizione: 'Trasforma dati in decisioni.', giornata_tipo: 'SQL e riunioni.', con_chi_lavora: ['Product'], come_si_entra: 'Stage.', stipendio_junior: '28k', stipendio_senior: '50k', trend: 'in crescita', trend_descrizione: 'Richiesto.', cosa_non_sai: 'Parla molto.', titoli_adiacenti: ['BI Analyst'] } });
  if (fase === 'azienda_scene') {
    const req = JSON.parse(body.messages[0].content);
    return text({ scene: req.scene.map((x) => ({ id: x.id, titolo: `Su misura ${x.id}`, testo: `Una situazione scritta per: ${req.ruolo}.`, domanda: x.domanda, opzioni: x.opzioni.map((o) => ({ asse: o.asse, testo: `Per ${req.ruolo}: ${o.asse}` })) })) });
  }
  return text({});
}

async function newPage(browser, { session = false, cv = false, reports = false, mobile = true, sb = {}, aiFail = false } = {}) {
  const ctx = await browser.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1280, height: 860 } });
  await ctx.addInitScript(([cfg, rep]) => { window.__SB = cfg; window.__MOCK_REPORT = rep; }, [{ session, cv, reports, ...sb }, MOCK_REPORT]);
  const page = await ctx.newPage();
  const counters = {};
  const apiLog = [];
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/_vercel\/insights|Failed to load resource|Errore API Claude|Risposta Claude non valida|Errore generazione report|non disponibili|Salvataggio report fallito/.test(m.text())) errors.push(m.text()); });
  await page.route('**/js/supabase.js', r => r.fulfill({ contentType: 'application/javascript', body: SUPABASE_MOCK }));
  await page.route('**/_vercel/insights/**', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
  await page.route('**/api/**', async (r) => {
    const url = r.request().url();
    const body = JSON.parse(r.request().postData() || '{}');
    apiLog.push({ url, body, headers: r.request().headers() });
    if (url.endsWith('/api/claude')) {
      if (counters.fail429) { counters.fail429--; return r.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ error: 'Troppe richieste' }) }); }
      if (['carte', 'giornata', 'dilemmi', 'azienda_scene'].includes(body.fase) && aiFail) return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' });
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(claudeReply(body.fase, body, counters)) });
    }
    if (url.endsWith('/api/azienda')) {
      // Come il server vero: salva le risposte, ricalcola il report e lo restituisce dal link.
      if (counters.salvaRotto) { counters.salvaRotto--; return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' }); }
      const AZ = await import('../js/azienda-engine.js');
      if (body.action === 'salva_ruolo') {
        const stato = AZ.convalidaStato(body.stato);
        if (!stato) return r.fulfill({ status: 400, contentType: 'application/json', body: '{"error":"x"}' });
        counters.ruolo = { ruolo: stato.answers.ruolo.testo, azienda: body.company_name, creato: '2026-12-22T10:00:00Z', report: AZ.creaReport(stato) };
        return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ id: '44444444-4444-4444-8444-444444444444' }) });
      }
      if (body.action === 'leggi_ruolo' && counters.ruolo) return r.fulfill({ contentType: 'application/json', body: JSON.stringify(counters.ruolo) });
      return r.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"x"}' });
    }
    if (url.endsWith('/api/account')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true }) });
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  return { ctx, page, counters, apiLog, errors };
}

const visible = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
const noOverflow = async (page, where) => {
  const o = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!o, 'scroll orizzontale in ' + where);
};

// ─── Test classico: risponde a ciò che c'è a schermo ───────────
async function actV1(page) {
  page.setDefaultTimeout(5000);
  if (await visible(page, '#test-retry-btn')) { await page.click('#test-retry-btn'); return 'retry'; }
  if (await visible(page, '#activity-area:not(.hidden) .activity-card')) {
    const title = (await page.locator('.activity-title').first().textContent()) || '';
    if (title.includes('Riunione')) { await page.locator('.riunione-card').first().click(); return 'riunione'; }
    if (title.includes('Termometro')) {
      const rows = page.locator('.termometro-row');
      const n = await rows.count();
      for (let i = 0; i < n; i++) await rows.nth(i).locator('.reaction-btn').nth(i % 3).click();
      return 'termometro';
    }
    if (title.includes('Dilemma')) {
      const pairs = page.locator('.dilemma-pair');
      const n = await pairs.count();
      for (let i = 0; i < n; i++) await pairs.nth(i).locator('.dilemma-option').nth(i % 2).click();
      return 'dilemma';
    }
    if (title.includes('Settimana')) {
      const btns = page.locator('#activity-content .option-btn');
      for (let i = 0; i < 5; i++) await btns.nth(i).click();
      return 'costruisci';
    }
    if (title.includes('Smonta')) {
      const rows = page.locator('#activity-content div[data-stato]');
      for (let i = 0; i < 4; i++) await rows.nth(i).click();
      await page.click('text=Conferma e continua');
      return 'smonta';
    }
    return 'attività sconosciuta: ' + title;
  }
  if (await visible(page, '#active-question:not(.hidden)')) {
    const q = (await page.locator('#question-text').textContent()) || '';
    if (/aspiri|obiettivo|ruolo/i.test(q) && await visible(page, 'textarea.open-input')) {
      await page.fill('textarea.open-input', 'Product Manager');
      await page.click('text=Vedi il mio report');
      return 'aspirazione-testo';
    }
    if (await visible(page, 'input.open-input')) { await page.fill('input.open-input', 'Giulia'); await page.click('#question-input .btn--primary'); return 'nome'; }
    if (await visible(page, 'textarea.open-input')) { await page.fill('textarea.open-input', 'Risposta libera di prova'); await page.click('#question-input .btn--primary'); return 'aperta'; }
    const opts = page.locator('#question-input .option-btn:not([disabled])');
    if (await opts.count()) {
      await opts.first().click();
      const confirm = page.locator('#question-input .btn--primary');
      if (await confirm.count() && await confirm.first().isVisible()) await confirm.first().click();
      return 'opzione: ' + q.slice(0, 40);
    }
  }
  return null;
}
async function runUntil(page, predicate, act, maxSteps = 90) {
  const steps = [];
  for (let i = 0; i < maxSteps; i++) {
    if (await predicate()) return steps;
    const a = await act(page);
    if (a) steps.push(a);
    await page.waitForTimeout(a ? 650 : 300);
  }
  throw new Error('Non arrivato alla condizione. Ultimi passi: ' + steps.slice(-6).join(' | '));
}

// ─── Test a capitoli: risponde a ciò che c'è a schermo ─────────
let cardTurn = 0;
async function actV2(page, { drag = false } = {}) {
  const title = await page.evaluate(() => (document.querySelector('#v2-stage .v2-title')?.textContent || '').trim());
  if (await visible(page, '.v2-role-card')) return null;
  if (await visible(page, '.v2-card')) {
    const v = ['si', 'no', 'forse', 'si'][cardTurn++ % 4];
    if (drag && v !== 'forse') {
      const box = await page.locator('.v2-card').boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await page.mouse.move(x, y); await page.mouse.down();
      await page.mouse.move(x + (v === 'si' ? 170 : -170), y + 10, { steps: 8 }); await page.mouse.up();
    } else {
      await page.locator(`.v2-swipe-btn.${v}`).click();
    }
    return 'carta ' + v;
  }
  if (await visible(page, '.v2-dil-opt')) { await page.locator('.v2-dil-opt').nth(cardTurn++ % 2).click(); return 'dilemma'; }
  if (await visible(page, '.v2-range')) {
    const v = [20, 75, 50, 90, 35][cardTurn++ % 5];
    await page.locator('.v2-range').evaluate((el, x) => { el.value = String(x); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await page.locator('#v2-stage .v2-main-btn').click();
    return 'cursore';
  }
  if (await visible(page, 'input[aria-label="Il tuo nome"]')) { await page.fill('input[aria-label="Il tuo nome"]', 'Giulia'); await page.click('text=Continua'); return 'nome'; }
  if (/in che momento sei\?$/i.test(title)) { await page.locator('.v2-opt').nth(2).click(); return 'momento'; }
  if (await visible(page, '.v2-chip')) {
    await page.locator('.v2-chip', { hasText: 'Tecnologia e digitale' }).click();
    await page.locator('.v2-chip', { hasText: 'Media, comunicazione e marketing' }).click();
    await page.click('text=Continua');
    return 'mondi';
  }
  if (await visible(page, '.v2-budget')) {
    const plus = page.locator('.v2-budget-row [data-op="+"]');
    for (const [row, n] of [[1, 4], [5, 3], [6, 2], [0, 1]]) for (let i = 0; i < n; i++) await plus.nth(row).click();
    await page.locator('#v2-stage .v2-main-btn').click();
    return 'budget';
  }
  if (await visible(page, '.v2-scene-head')) {
    const q = await page.evaluate(() => document.querySelector('#v2-stage .v2-question')?.textContent || '');
    if (/Toccane tre/.test(q)) {
      const opts = page.locator('.v2-opt');
      await opts.nth(1).click(); await opts.nth(4).click(); await opts.nth(0).click();
      await page.locator('#v2-stage .v2-main-btn').click();
      return 'posta';
    }
    if (/energia/.test(q) && await visible(page, '#v2-stage .v2-main-btn')) {
      const opts = page.locator('.v2-opt');
      await opts.nth(1).click(); await opts.nth(3).click();
      await page.locator('#v2-stage .v2-main-btn').click();
      return 'energia';
    }
    await page.locator('.v2-opt').first().click();
    return 'scena: ' + q.slice(0, 30);
  }
  if (title === 'Nel lavoro di oggi, dove ti ritrovi?') {
    const s = await page.evaluate(() => ({ accese: document.querySelectorAll('#v2-stage .is-on, #v2-stage [aria-pressed="true"]').length, voci: document.querySelectorAll('#v2-stage .v2-opt').length }));
    assert(s.accese === 0 && s.voci === 4, 'livello: niente già scelto, quattro risposte: ' + JSON.stringify(s));
    assert(await visible(page, 'text=Preferisco non dirlo'), 'livello: si può non rispondere');
    await page.screenshot({ path: SHOTS + '/livello.png' });
    await page.locator('.v2-opt').nth(1).click(); return 'livello';
  }
  if (title === 'Da dove parti?') { await page.locator('.v2-opt').first().click(); return 'studi'; }
  if (await visible(page, 'input[aria-label="Il ruolo che hai in mente"]')) { await page.fill('input[aria-label="Il ruolo che hai in mente"]', 'Product Manager'); await page.click('text=Continua'); return 'aspirazione'; }
  if (await visible(page, 'textarea.v2-textarea')) { await page.fill('textarea.v2-textarea', 'Quando ho organizzato il festival del mio paese.'); await page.click('text=Vedi il risultato'); return 'racconto'; }
  for (const label of ['Iniziamo', 'Partiamo', 'Inizia', 'Entra nella giornata', 'Avanti']) {
    const b = page.locator('#v2-stage .v2-main-btn', { hasText: label });
    if (await b.count() && await b.first().isEnabled()) { await b.first().click(); return 'bottone ' + label; }
  }
  return null;
}
async function runV2Until(page, predicate, opts = {}, maxSteps = 120) {
  const steps = [];
  for (let i = 0; i < maxSteps; i++) {
    if (await predicate()) return steps;
    const a = await actV2(page, opts);
    if (a) steps.push(a);
    await page.waitForTimeout(a ? 380 : 200);
  }
  throw new Error('Non arrivato alla condizione. Ultimi passi: ' + steps.slice(-6).join(' | '));
}
const stepTitle = (page) => page.evaluate(() => document.querySelector('#v2-stage .v2-eyebrow')?.textContent || '');

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

  try {
    if (want('v1')) {
      console.log('\nPagine pubbliche e anteprima LinkedIn');
      await t('home: meta Open Graph assoluti, immagine e favicon raggiungibili', async () => {
        const { page, errors, ctx } = await newPage(browser);
        await page.goto(BASE + '/index.html');
        const og = await page.getAttribute('meta[property="og:image"]', 'content');
        assert(/^https:\/\/.+\/og-image\.png$/.test(og), 'og:image non assoluto: ' + og);
        for (const p of ['/og-image.png', '/favicon.svg', '/robots.txt']) {
          const r = await page.request.get(BASE + p); assert(r.ok(), p + ' non trovato');
        }
        assert(errors.length === 0, 'errori console: ' + errors.join(' | '));
        await ctx.close();
      });
      await t('tutte le pagine: favicon, titolo, nessun errore JS, niente scroll orizzontale su telefono', async () => {
        for (const p of ['index', 'come-funziona', 'azienda', 'dizionario', 'chi-siamo', 'test-azienda', 'account', 'storico', 'test-v2']) {
          const { page, errors, ctx } = await newPage(browser);
          await page.goto(`${BASE}/${p}.html`);
          await page.waitForTimeout(400);
          assert(await page.locator('link[rel="icon"]').count() === 1, p + ': favicon mancante');
          assert((await page.title()).includes('RoleFit'), p + ': titolo');
          assert(errors.length === 0, `${p}: ${errors.join(' | ')}`);
          await noOverflow(page, p);
          await ctx.close();
        }
      });

      console.log('\nTest classico — telefono');
      const S = await newPage(browser);
      const { page } = S;
      await t('parte dalla prima domanda, "Cambia risposta" non salta domande, doppio tocco = una risposta', async () => {
        await page.goto(BASE + '/test.html?classico=1');
        await page.waitForSelector('#active-question:not(.hidden)');
        await actV1(page); await page.waitForTimeout(500);
        const q2 = await page.locator('#question-text').textContent();
        await actV1(page); await page.waitForTimeout(500);
        const q3 = await page.locator('#question-text').textContent();
        await page.click('#back-btn'); await page.waitForTimeout(400);
        assert((await page.locator('#question-text').textContent()) === q2, 'non è tornato alla domanda 2');
        await actV1(page); await page.waitForTimeout(500);
        assert((await page.locator('#question-text').textContent()) === q3, 'ha saltato la domanda 3');
        const before = await page.evaluate(() => JSON.parse(localStorage.getItem('rf_state')).answers.length);
        const opt = page.locator('#question-input .option-btn').first();
        if (await opt.count()) { await opt.dblclick(); const c = page.locator('#question-input .btn--primary'); if (await c.count() && await c.first().isVisible()) await c.first().dblclick(); } else await actV1(page);
        await page.waitForTimeout(800);
        const after = await page.evaluate(() => JSON.parse(localStorage.getItem('rf_state')).answers.length);
        assert(after === before + 1, `attese ${before + 1} risposte, trovate ${after}`);
      });
      await t('ricaricare durante un\'attività e durante una domanda dell\'AI riprende dal punto giusto', async () => {
        await runUntil(page, () => visible(page, '#activity-area:not(.hidden) .activity-card'), actV1);
        const title = await page.locator('.activity-title').textContent();
        await page.reload(); await page.waitForTimeout(800);
        assert((await page.locator('.activity-title').textContent()) === title, 'attività diversa dopo reload');
        await runUntil(page, async () => /Domanda AI numero/.test(await page.locator('#question-text').textContent().catch(() => '')) && await visible(page, '#active-question:not(.hidden)'), actV1);
        const q = await page.locator('#question-text').textContent();
        await page.reload(); await page.waitForTimeout(800);
        assert((await page.locator('#question-text').textContent()) === q, 'domanda cambiata dopo reload');
      });
      await t('la home offre "Riprendi il tuo test" con un test classico in corso', async () => {
        const p2 = await S.ctx.newPage();
        await p2.route('**/js/supabase.js', r => r.fulfill({ contentType: 'application/javascript', body: SUPABASE_MOCK }));
        await p2.goto(BASE + '/index.html');
        assert((await p2.getAttribute('#hero-test-cta', 'href')) === 'test-lampo.html', 'il pulsante principale resta su Lampo');
        assert(/test classico.*lasciato a metà/.test(await p2.textContent('#hero-altri-test')), 'il classico a metà va offerto per nome');
        assert(await p2.locator('#hero-altri-test a[href="test.html?classico=1"]').count() === 1);
        await p2.close();
      });
      await t('errore 429 con Riprova; tutte le attività; cancello email con bozza completa', async () => {
        S.counters.fail429 = 1;
        await runUntil(page, () => visible(page, '#test-retry-btn'), actV1, 20);
        assert(/Troppe richieste/.test(await page.locator('#thinking-phrase').textContent()));
        await page.click('#test-retry-btn'); await page.waitForTimeout(800);
        await runUntil(page, async () => (await page.locator('#question-context').textContent().catch(() => '')).includes('Ultima domanda'), actV1);
        const acts = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_state')).activityResults));
        for (const a of ['riunione', 'termometro', 'dilemma', 'costruisci', 'smonta']) assert(acts.includes(a), 'attività mancante: ' + a);
        await page.locator('#question-input .option-btn').first().click();
        await page.waitForTimeout(300);
        await runUntil(page, async () => page.url().includes('report.html'), actV1, 10);
        await page.waitForSelector('text=Le aziende non la vedono', { timeout: 5000 });
        await page.fill('input[type="email"]', 'giulia@example.com');
        await page.press('input[type="email"]', 'Enter');
        await page.waitForTimeout(800);
        const draft = (await page.evaluate(() => window.__SBLOG)).find(l => l[0] === 'createDraft');
        assert(draft && Array.isArray(draft[1].activities._answers) && draft[1].activities.riunione, 'bozza incompleta');
      });
      const errs = S.errors.slice();
      await S.ctx.close();
      await t('nessun errore JavaScript durante il test classico', async () => { assert(errs.length === 0, errs.join(' | ')); });

      console.log('\nReport del test classico');
      await t('il report si genera, si salva, mostra i ruoli e si condivide su LinkedIn', async () => {
        const R = await newPage(browser, { session: true });
        await R.page.goto(BASE + '/index.html');
        await R.page.evaluate(() => {
          localStorage.setItem('rf_history', JSON.stringify([{ role: 'user', content: 'Domanda: "Nome"\nRisposta: "Giulia"' }, { role: 'assistant', content: '{"action":"report"}' }]));
          localStorage.setItem('rf_activities', '{}');
          localStorage.setItem('rf_answers', JSON.stringify([{ id: 'nome', question: 'Nome?', answer: 'Giulia' }]));
          localStorage.setItem('rf_aspiration', 'Product Manager');
          localStorage.removeItem('rf_report_saved');
        });
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('text=Ruolo 1', { timeout: 15000 });
        await R.page.waitForTimeout(800);
        const log = await R.page.evaluate(() => window.__SBLOG);
        const saved = log.find(l => l[0] === 'saveReport');
        assert(saved && saved[1].test_history.versione === undefined, 'report classico marcato come versione 2');
        assert(R.apiLog.some(a => a.body.fase === 'report'), 'fase report non chiamata');
        assert(!(await R.page.locator('#prove-box').isVisible()), 'prove visibili nel report classico');
        await R.page.evaluate(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); }; });
        await R.page.click('text=Condividi su LinkedIn');
        const opened = await R.page.evaluate(() => window.__opened[0] || '');
        assert(opened.startsWith('https://www.linkedin.com/feed/?shareActive=true&text='), 'URL: ' + opened);
        assert(R.errors.length === 0, R.errors.join(' | '));
        await R.ctx.close();
      });

      console.log('\nSalvataggio del report');
      const DRAFT = { history: [{ role: 'user', content: 'Domanda: "Come ti chiamiamo?"\nRisposta: "Giulia"' }], activities: { riunione: 'incontro con un cliente' }, aspiration: null };
      const DID = 'aa55ea5e-5078-47a3-be6f-333fff402115';
      const reportCalls = (R) => R.apiLog.filter(a => a.body.fase === 'report').length;
      const sblog = (R) => R.page.evaluate(() => window.__SBLOG);
      await t('salvataggio fallito: il report resta a schermo con il motivo tecnico, e "Riprova" salva lo stesso report senza rigenerarlo', async () => {
        const R = await newPage(browser, { session: true, sb: { draft: DRAFT, saveFailures: 3 } });
        await R.page.goto(BASE + '/report.html?draft=' + DID);
        await R.page.waitForSelector('#save-error-banner:not(.hidden)', { timeout: 20000 });
        assert((await R.page.locator('#save-error-detail').textContent()).includes('42501'), 'manca il motivo tecnico');
        assert(await R.page.locator('#save-retry-btn').isVisible(), 'manca il pulsante Riprova');
        assert(await R.page.evaluate(() => !!localStorage.getItem('rf_report_pending')), 'report non conservato nel browser');
        assert(!(await sblog(R)).some(l => l[0] === 'deleteDraft'), 'bozza cancellata prima del salvataggio');
        await R.page.click('#save-retry-btn');
        await R.page.waitForSelector('#save-error-banner', { state: 'hidden', timeout: 10000 });
        const log = await sblog(R);
        assert(log.filter(l => l[0] === 'saveReport').length === 4, 'tentativi: ' + log.filter(l => l[0] === 'saveReport').length);
        assert(log.filter(l => l[0] === 'deleteDraft').length === 1 && log.find(l => l[0] === 'deleteDraft')[1] === DID, 'bozza non cancellata dopo il salvataggio');
        assert(await R.page.evaluate(() => !localStorage.getItem('rf_report_pending') && localStorage.getItem('rf_report_saved') === '1'), 'stato non ripulito');
        assert(reportCalls(R) === 1, 'report rigenerato: chiamate ' + reportCalls(R));
        assert(R.errors.length === 0, R.errors.join(' | '));
        await R.ctx.close();
      });
      await t('salvataggio fallito e pagina ricaricata (stesso link): il report si salva senza chiamare di nuovo l\'AI né la bozza', async () => {
        const R = await newPage(browser, { session: true, sb: { draft: DRAFT, saveFailures: 3 } });
        await R.page.goto(BASE + '/report.html?draft=' + DID);
        await R.page.waitForSelector('#save-error-banner:not(.hidden)', { timeout: 20000 });
        const prima = await R.page.locator('#chi-sei-text').textContent();
        const chiamateAI = reportCalls(R);
        await R.page.reload();
        await R.page.waitForSelector('#report-content:not(.hidden)', { timeout: 10000 });
        await R.page.waitForTimeout(600);
        assert((await R.page.locator('#chi-sei-text').textContent()) === prima, 'testo del report cambiato');
        assert(!(await R.page.locator('#save-error-banner').isVisible()), 'banner ancora visibile dopo il salvataggio');
        const log = await sblog(R);
        assert(log.filter(l => l[0] === 'saveReport').length === 1 && !log.some(l => l[0] === 'claimDraft'), 'doveva solo salvare: ' + JSON.stringify(log.map(l => l[0])));
        assert(log.filter(l => l[0] === 'deleteDraft').length === 1, 'bozza non cancellata');
        assert(reportCalls(R) === chiamateAI, 'AI richiamata dopo il ricaricamento');
        await R.ctx.close();
      });
      await t('un report in attesa di un altro test non viene ripreso: si genera il nuovo', async () => {
        const R = await newPage(browser, { session: true });
        await R.page.goto(BASE + '/index.html');
        await R.page.evaluate(() => {
          localStorage.setItem('rf_report_pending', JSON.stringify({ report_json: { chi_sei: { come_funzioni: 'VECCHIO' }, ruoli: [] }, test_history: { history: [] }, h: '1:1', draftId: null, at: Date.now() }));
          localStorage.setItem('rf_history', JSON.stringify([{ role: 'user', content: 'Domanda: "Nome"\nRisposta: "Anna"' }, { role: 'assistant', content: '{"action":"report"}' }]));
          localStorage.setItem('rf_activities', '{}'); localStorage.removeItem('rf_report_saved');
        });
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('text=Ruolo 1', { timeout: 15000 });
        assert(reportCalls(R) === 1, 'il nuovo report non è stato generato');
        assert(!(await R.page.locator('body').textContent()).includes('VECCHIO'), 'ripreso il report vecchio');
        await R.ctx.close();
      });
    }

    if (want('v2')) {
      console.log('\nTest a capitoli — telefono');
      cardTurn = 0;
      const V = await newPage(browser);
      const vp = V.page;
      await t('si apre senza menu del sito, con orologio e capitolo, e niente scroll orizzontale', async () => {
        await vp.goto(BASE + '/test-v2.html');
        await vp.waitForSelector('text=Iniziamo');
        assert(!(await visible(vp, '.site-nav')), 'menu del sito visibile');
        assert((await vp.locator('#v2-ora').textContent()) === '07:30');
        assert((await vp.locator('#v2-cap').textContent()) === 'Prologo');
        assert(await vp.locator('.v2-layer.on[data-fase="alba"]').count() === 1, 'cielo dell\'alba non attivo');
        await noOverflow(vp, 'intro');
        await vp.screenshot({ path: SHOTS + '/v2-01-intro.png' });
      });
      await t('prologo: nome usato subito; ai mondi partono le richieste all\'AI (carte, giornata, dilemmi) senza il nome', async () => {
        await runV2Until(vp, async () => /in che momento sei/i.test(await vp.locator('#v2-stage .v2-title').textContent().catch(() => '')));
        assert((await vp.locator('#v2-stage .v2-title').textContent()) === 'Giulia, in che momento sei?', 'nome non usato nel prologo');
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Capitolo 1 di 3');
        const ai = V.apiLog.filter(a => ['carte', 'giornata', 'dilemmi'].includes(a.body.fase));
        const conta = (f) => ai.filter(a => a.body.fase === f).length;
        assert(conta('carte') === 1 && conta('giornata') === 2 && conta('dilemmi') === 1, 'richieste: ' + ai.map(a => a.body.fase).join(','));
        ai.forEach(a => assert(!a.body.messages[0].content.includes('Giulia'), 'il nome non deve andare all\'AI (' + a.body.fase + ')'));
        const parti = ai.filter(a => a.body.fase === 'giornata').map(a => JSON.parse(a.body.messages[0].content));
        assert(parti.map(p => p.parte).sort().join() === 'mattina,pomeriggio', 'metà della giornata');
        assert(parti.every(p => p.mondi.includes('Tecnologia e digitale') && p.colleghi.collega && p.spunto), JSON.stringify(parti[0]).slice(0, 200));
        await vp.screenshot({ path: SHOTS + '/v2-02-capitolo1.png' });
      });
      await t('carte: si rispondono con i bottoni e trascinando; la costellazione e l\'orologio avanzano', async () => {
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Carta 1 di 28');
        assert(!(await vp.locator('.v2-card-text').textContent()).startsWith('In reparto'), 'le prime carte partono con il testo standard');
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Carta 3 di 28', { drag: true });
        await vp.screenshot({ path: SHOTS + '/v2-03-carta.png' });
        const ora = await vp.locator('#v2-ora').textContent();
        assert(ora === '08:06', 'orologio: ' + ora);
        const n = await vp.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_v2_state')).answers).filter(k => k.startsWith('card:')).length);
        assert(n === 2, 'carte registrate: ' + n);
      });
      await t('"Indietro" riporta alla carta precedente', async () => {
        await vp.click('#v2-back'); await vp.waitForTimeout(300);
        assert((await stepTitle(vp)) === 'Carta 2 di 28', await stepTitle(vp));
        await actV2(vp); await vp.waitForTimeout(400);
        assert((await stepTitle(vp)) === 'Carta 3 di 28');
      });
      await t('dalla quarta carta in poi le attività sono riscritte nel mondo scelto', async () => {
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Carta 5 di 28');
        assert((await vp.locator('.v2-card-text').textContent()).startsWith('In reparto: '), 'carta non riscritta dall\'AI: ' + await vp.locator('.v2-card-text').textContent());
      });
      await t('ricaricare a metà mazzo riprende dalla stessa carta, con un avviso', async () => {
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Carta 10 di 28');
        const testo = await vp.locator('.v2-card-text').textContent();
        await vp.reload(); await vp.waitForSelector('.v2-card');
        assert((await vp.locator('.v2-card-text').textContent()) === testo, 'carta diversa dopo il reload');
        assert(await visible(vp, '#v2-toast:not(.hidden)'), 'manca l\'avviso di ripresa');
      });
      await t('la home propone di riprendere il test a capitoli', async () => {
        const p2 = await V.ctx.newPage();
        await p2.route('**/js/supabase.js', r => r.fulfill({ contentType: 'application/javascript', body: SUPABASE_MOCK }));
        await p2.goto(BASE + '/index.html');
        assert((await p2.getAttribute('#hero-test-cta', 'href')) === 'test-lampo.html', 'il pulsante principale resta su Lampo');
        assert(/test a capitoli lasciato a metà/.test(await p2.textContent('#hero-altri-test')), 'i capitoli a metà vanno offerti per nome');
        await p2.close();
      });
      await t('la giornata è scritta dall\'AI, risponde alle scelte (eco) e usa il nome; cielo che cambia, imprevisto in due mosse', async () => {
        await runV2Until(vp, async () => (await visible(vp, '.v2-scene-head')) && /Toccane tre/.test(await vp.locator('.v2-question').textContent()));
        assert((await vp.locator('#v2-ora').textContent()) === '09:00');
        assert(await vp.locator('.v2-layer.on[data-fase="mattino"]').count() === 1, 'cielo del mattino non attivo');
        assert((await vp.locator('.v2-scene-titolo').textContent()) === 'In reparto · posta', 'posta non scritta dall\'AI');
        assert(!(await visible(vp, '.v2-eco')), 'la prima scena non ha una scelta precedente');
        await vp.screenshot({ path: SHOTS + '/v2-04-posta.png' });
        const primo = await vp.locator('.v2-opt').nth(1).locator('.v2-opt-from').textContent();
        await actV2(vp); await vp.waitForTimeout(500); // posta: la prima scelta è la seconda opzione mostrata
        const eco = await vp.locator('.v2-eco').textContent();
        const asse = primo.replace('Reparto ', '');
        assert(eco === `Hai scelto ${asse.charAt(0).toLowerCase() + asse.slice(1)}, Giulia: il reparto se ne accorge.`, 'eco: ' + eco + ' / ' + primo);
        await actV2(vp); await vp.waitForTimeout(500); // riunione
        assert((await vp.locator('.v2-scene-titolo').textContent()) === 'In reparto · avvio', 'scena AI non usata: ' + await vp.locator('.v2-scene-titolo').textContent());
        assert(await visible(vp, '.v2-eco'), 'manca l\'eco della riunione');
        await vp.screenshot({ path: SHOTS + '/v2-05-scena-ai.png' });
        await actV2(vp); await vp.waitForTimeout(500);
        assert((await vp.locator('.v2-scene-titolo').textContent()) === 'In reparto · imprevisto');
        await vp.locator('.v2-opt').nth(1).click(); await vp.waitForTimeout(450);
        assert(await visible(vp, '.v2-pill'), 'manca la prima mossa');
        assert(await vp.locator('.v2-opt').count() === 3, 'la seconda mossa deve avere 3 opzioni');
        await vp.locator('.v2-opt').first().click(); await vp.waitForTimeout(450);
        assert(await vp.locator('.v2-layer.on[data-fase="pomeriggio"]').count() === 1, 'cielo del pomeriggio non attivo');
      });
      await t('budget: "Avanti" solo con tutti i 10 gettoni, massimo 5 per voce', async () => {
        assert(await visible(vp, '.v2-budget'));
        const avanti = vp.locator('#v2-stage .v2-main-btn');
        assert(await avanti.isDisabled(), 'Avanti attivo senza gettoni');
        const plus = vp.locator('.v2-budget-row [data-op="+"]');
        for (let i = 0; i < 5; i++) await plus.nth(0).click();
        assert(await plus.nth(0).isDisabled(), 'più di 5 gettoni sulla stessa voce');
        await vp.screenshot({ path: SHOTS + '/v2-06-budget.png' });
        for (let i = 0; i < 5; i++) await plus.nth(1).click();
        assert(await avanti.isEnabled(), 'Avanti non si attiva con 10 gettoni');
        await avanti.click(); await vp.waitForTimeout(400);
      });
      await t('fine giornata e dilemmi adattivi (da 4 a 6), poi epilogo e risultato', async () => {
        await runV2Until(vp, async () => (await stepTitle(vp)) === 'Capitolo 3 di 3');
        assert(await vp.locator('.v2-layer.on[data-fase="notte"]').count() === 1, 'cielo della notte non attivo');
        assert((await vp.locator('#v2-stage .v2-text').textContent()).startsWith('Giulia, la giornata è finita'), 'nome non usato nel capitolo 3');
        await runV2Until(vp, () => visible(vp, '.v2-dil-opt'));
        assert(/^Il giorno dopo, Giulia, in reparto/.test(await vp.locator('.v2-dil-intro').textContent()), 'dilemma non riscritto dall\'AI');
        assert((await vp.locator('.v2-dil-opt').first().textContent()).startsWith('In reparto: '));
        await vp.screenshot({ path: SHOTS + '/v2-07-dilemma.png' });
        await runV2Until(vp, () => visible(vp, '.v2-role-card'));
        const st = await vp.evaluate(() => JSON.parse(localStorage.getItem('rf_v2_state')));
        assert(st.dilemmi.length >= 4 && st.dilemmi.length <= 6, 'dilemmi: ' + st.dilemmi.length);
        await vp.waitForTimeout(1600);
        await vp.screenshot({ path: SHOTS + '/v2-08-risultato.png', fullPage: true });
      });
      await t('risultato: costellazione grande, primo ruolo con percentuale, passaggio al report pronto', async () => {
        assert(await vp.locator('#v2-stars-wrap.is-big').count() === 1, 'costellazione non ingrandita');
        assert((await vp.locator('.v2-title').textContent()).startsWith('Giulia, ecco'), 'manca il nome nel titolo');
        assert((await vp.locator('.v2-role-card').count()) === 3 && (await vp.locator('.v2-role-pct').allTextContents()).every((x) => /^circa \d{2}%$/.test(x)), 'tre ruoli con percentuale');
        await controllaTreRuoli(vp);
        const h = await vp.evaluate(() => ({
          act: JSON.parse(localStorage.getItem('rf_activities')),
          hist: JSON.parse(localStorage.getItem('rf_history')),
          ans: JSON.parse(localStorage.getItem('rf_answers')),
          asp: localStorage.getItem('rf_aspiration'),
        }));
        const r = h.act._v2.risultato;
        assert(h.act._v2.versione === 2 && r.ruoli.length === 3 && typeof r.assi.Concretezza === 'number', 'payload incompleto');
        assert((await vp.locator('.v2-role-name').allTextContents()).join('|') === r.ruoli.map((x) => x.nome).join('|'), 'ruolo diverso da quello del motore');
        assert(h.hist.length === 2 && h.hist[0].role === 'user', 'storia sintetica');
        assert(h.ans.some(a => a.id === 'nome' && a.answer === 'Giulia'), 'nome mancante nelle risposte');
        assert(h.asp === 'Product Manager', 'aspirazione');
        assert(r.fonti.scene_ai.length === 7, 'scene AI non registrate: ' + JSON.stringify(r.fonti));
        assert(r.fonti.carte_ai >= 20 && r.fonti.carte === 28, 'carte AI: ' + JSON.stringify(r.fonti));
        assert(r.fonti.dilemmi_ai === r.fonti.dilemmi, 'dilemmi AI: ' + JSON.stringify(r.fonti));
        assert(r.prove.some(p => p.testo.includes('reparto')), 'le prove non citano i testi visti');
        await noOverflow(vp, 'risultato');
      });
      await t('report completo: senza login c\'è il cancello email e la bozza porta con sé tutto il test', async () => {
        await vp.click('text=Leggi il report completo');
        await vp.waitForURL('**/report.html');
        await vp.waitForSelector('#auth-gate:not(.hidden)');
        assert(await vp.evaluate(() => localStorage.getItem('rf_v2_state')) === null, 'stato del test non pulito');
        await vp.fill('#auth-email', 'giulia@example.com');
        await vp.click('#auth-btn'); await vp.waitForTimeout(600);
        const draft = (await vp.evaluate(() => window.__SBLOG)).find(l => l[0] === 'createDraft');
        assert(draft && draft[1].activities._v2 && draft[1].activities._v2.risultato.ruoli.length === 3, 'bozza senza il test a capitoli');
      });
      const vErr = V.errors.slice();
      await V.ctx.close();
      await t('nessun errore JavaScript durante il test a capitoli', async () => { assert(vErr.length === 0, vErr.join(' | ')); });

      await t('se l\'AI non risponde si usano carte, scene e dilemmi standard e il test si completa', async () => {
        cardTurn = 0;
        const F = await newPage(browser, { aiFail: true, mobile: false });
        await F.page.goto(BASE + '/test-v2.html');
        await runV2Until(F.page, async () => (await visible(F.page, '.v2-scene-titolo')) && (await F.page.locator('.v2-scene-titolo').textContent()) === 'Il progetto mai fatto', {}, 140);
        await runV2Until(F.page, () => visible(F.page, '.v2-role-card'), {}, 80);
        await F.page.waitForTimeout(1800);
        const r = await F.page.evaluate(() => JSON.parse(localStorage.getItem('rf_activities'))._v2.risultato);
        // il disegno della costellazione deve avere le stesse proporzioni del riquadro (niente stelle deformate)
        const prop = await F.page.evaluate(() => { const c = document.getElementById('v2-stars'); const b = c.getBoundingClientRect(); return { bw: c.width / b.width, bh: c.height / b.height }; });
        assert(Math.abs(prop.bw - prop.bh) < 0.02, 'costellazione deformata: ' + JSON.stringify(prop));
        assert(r.fonti.scene_ai.length === 0 && r.fonti.carte_ai === 0 && r.fonti.dilemmi_ai === 0, JSON.stringify(r.fonti));
        await F.page.screenshot({ path: SHOTS + '/v2-09-risultato-desktop.png' });
        assert(F.errors.length === 0, F.errors.join(' | '));
        await F.ctx.close();
      });

      await t('report del test a capitoli: numeri e ruoli del motore, testo dell\'AI, prove visibili, salvato come versione 2', async () => {
        cardTurn = 0;
        const R = await newPage(browser, { session: true });
        await R.page.goto(BASE + '/test-v2.html');
        await runV2Until(R.page, () => visible(R.page, '.v2-role-card'), {}, 140);
        const atteso = await R.page.evaluate(() => JSON.parse(localStorage.getItem('rf_activities'))._v2.risultato);
        await R.page.click('text=Leggi il report completo');
        await R.page.waitForURL('**/report.html');
        await R.page.waitForSelector('#report-content:not(.hidden)', { timeout: 15000 });
        await R.page.waitForTimeout(800);
        const call = R.apiLog.find(a => a.body.fase === 'report_v2');
        assert(call, 'fase report_v2 non chiamata');
        assert(call.headers.authorization === 'Bearer tok', 'report_v2 senza token');
        const content = call.body.messages[0].content;
        assert(content.includes('PROFILO MISURATO') && content.includes(atteso.ruoli[0].nome), 'richiesta incompleta');
        const nomi = await R.page.locator('#ruoli-list .ruolo-nome').allTextContents();
        assert(JSON.stringify(nomi) === JSON.stringify(atteso.ruoli.map(x => x.nome)), 'ruoli: ' + nomi.join(', '));
        const pct = await R.page.locator('#ruoli-list .ruolo-match-number').allTextContents();
        assert(JSON.stringify(pct) === JSON.stringify(atteso.ruoli.map(x => x.match + '%')), 'percentuali: ' + pct.join(', '));
        assert((await R.page.locator('#ruoli-list').textContent()).includes('Perché 1.'), 'testo dell\'AI mancante');
        assert(!(await R.page.locator('body').textContent()).includes('Nome inventato'), 'nome inventato dall\'AI mostrato');
        assert(await R.page.locator('#prove-list li').count() >= 4, 'prove mancanti');
        const saved = (await R.page.evaluate(() => window.__SBLOG)).find(l => l[0] === 'saveReport')[1];
        assert(saved.report_json.versione_test === 2 && saved.test_history.versione === 2, 'non salvato come versione 2');
        assert(typeof saved.report_json.assi.Concretezza === 'number', 'manca Concretezza');
        assert(saved.test_history.answers.some(a => a.id === 'scena_posta'), 'risposte mancanti');
        const compat = R.apiLog.filter(a => a.body.fase === 'compatibilita');
        assert(compat.length === 1 && compat[0].body.messages[0].content.includes('Profilo emerso dal test RoleFit a capitoli'), 'valutazione aspirazione senza profilo');
        await R.page.locator('#prove-box').scrollIntoViewIfNeeded();
        await R.page.screenshot({ path: SHOTS + '/v2-10-report-prove.png' });
        assert(R.errors.length === 0, R.errors.join(' | '));
        await R.ctx.close();
      });

      await t('tornando indietro e cambiando mondi, l\'AI riscrive tutto per i mondi nuovi', async () => {
        cardTurn = 0;
        const M = await newPage(browser);
        await M.page.goto(BASE + '/test-v2.html');
        await runV2Until(M.page, async () => (await stepTitle(M.page)) === 'Capitolo 1 di 3');
        await M.page.waitForTimeout(500);
        await M.page.click('#v2-back'); await M.page.waitForTimeout(300);
        await M.page.locator('.v2-chip', { hasText: 'Sanità e farmaceutico' }).click();
        await M.page.locator('#v2-stage .v2-main-btn').click();
        await M.page.waitForTimeout(900);
        const mondi = (f) => M.apiLog.filter(a => a.body.fase === f).map(a => JSON.parse(a.body.messages[0].content).mondi.join('+'));
        assert(mondi('carte').join('|') === 'Tecnologia e digitale+Media, comunicazione e marketing|Sanità e farmaceutico', 'carte: ' + mondi('carte').join('|'));
        assert(mondi('giornata').filter(m => m === 'Sanità e farmaceutico').length === 2, 'giornata: ' + mondi('giornata').join('|'));
        assert(mondi('dilemmi').pop() === 'Sanità e farmaceutico', 'dilemmi: ' + mondi('dilemmi').join('|'));
        assert(M.errors.length === 0, M.errors.join(' | '));
        await M.ctx.close();
      });
      await t('link con ?draft= aperto senza sessione: non è "scaduto", si chiede di nuovo l\'email e il nuovo link torna alla stessa bozza', async () => {
        const B = await newPage(browser);
        const id = 'aa55ea5e-5078-47a3-be6f-333fff402115';
        await B.page.goto(BASE + '/report.html?draft=' + id);
        await B.page.waitForSelector('#auth-gate:not(.hidden)');
        assert(!(await B.page.locator('#loading-text').isVisible()), 'compare ancora l\'errore di link scaduto');
        await B.page.fill('#auth-email', 'giulia@example.com');
        await B.page.click('#auth-btn');
        await B.page.waitForSelector('#auth-sent:not(.hidden)');
        const log = await B.page.evaluate(() => window.__SBLOG);
        assert(!log.some(l => l[0] === 'createDraft'), 'non deve creare un\'altra bozza');
        const magic = log.find(l => l[0] === 'magic');
        assert(magic && magic[1] === 'giulia@example.com' && magic[2] === 'report.html' && magic[3] === id, 'link senza la stessa bozza: ' + JSON.stringify(magic));
        assert(B.errors.length === 0, B.errors.join(' | '));
        await B.ctx.close();
      });
      await t('?draft= che non è un identificativo valido: errore chiaro, nessun invio', async () => {
        const B = await newPage(browser);
        await B.page.goto(BASE + '/report.html?draft=../../x');
        await B.page.waitForSelector('#loading-text');
        assert(/Link non valido/.test(await B.page.locator('#loading-text').textContent()));
        assert(!(await B.page.locator('#auth-gate').isVisible()), 'il form non deve comparire');
        await B.ctx.close();
      });
    }

    if (want('lampo')) {
      console.log('\nTest rapido Lampo — telefono');
      cardTurn = 0;
      const Lp = await newPage(browser, { session: true });
      const lp = Lp.page;
      const t0 = Date.now();
      let passiFatti = [];
      await t('si apre con una sola schermata chiara, contatore delle mosse e niente scroll orizzontale', async () => {
        await lp.goto(BASE + '/test-lampo.html');
        await lp.waitForSelector('text=Partiamo');
        assert(!(await visible(lp, '.site-nav')), 'menu del sito visibile');
        assert((await lp.locator('#v2-ora').textContent()) === 'Lampo');
        assert((await lp.locator('.v2-title').textContent()).includes('4 minuti'));
        await noOverflow(lp, 'intro lampo');
        await lp.screenshot({ path: SHOTS + '/lampo-01-intro.png' });
      });
      await t('prologo: nome, momento, mondi; nessuna richiesta all\'AI per i testi', async () => {
        passiFatti = await runV2Until(lp, async () => /^Carta$/.test(await stepTitle(lp)));
        assert(/^Mossa \d+$/.test(await lp.locator('#v2-ora').textContent()), 'contatore: ' + await lp.locator('#v2-ora').textContent());
        assert(/circa 20/.test(await lp.locator('#v2-cap').textContent()), 'manca "circa 20 mosse": ' + await lp.locator('#v2-cap').textContent());
        assert(!/\d+ ?\/ ?\d+/.test(await lp.locator('.v2-top').textContent()), 'denominatore nell\'intestazione');
        assert(!Lp.apiLog.some(a => ['carte', 'giornata', 'dilemmi'].includes(a.body.fase)), 'il test rapido non deve chiamare l\'AI per i testi');
        await lp.screenshot({ path: SHOTS + '/lampo-02-carta.png' });
      });
      await t('"Indietro" torna alla mossa prima senza perdere le altre risposte', async () => {
        await actV2(lp); await lp.waitForTimeout(350);
        await actV2(lp); await lp.waitForTimeout(350);
        const prima = await lp.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_lampo_state')).answers).length);
        await lp.click('#v2-back'); await lp.waitForTimeout(300);
        const dopo = await lp.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_lampo_state')).answers).length);
        assert(dopo === prima - 1, `risposte ${prima} → ${dopo}`);
        await actV2(lp); await lp.waitForTimeout(350);
        assert(await lp.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_lampo_state')).answers).length) === prima, 'risposta non ripristinata');
      });
      await t('ricaricare riprende la stessa mossa; la home propone di riprendere il test rapido', async () => {
        await runV2Until(lp, async () => (await lp.locator('.v2-range').count()) > 0 || (await lp.locator('.v2-dil-opt').count()) > 0);
        const testoPrima = await lp.locator('#v2-stage').textContent();
        const ora = await lp.locator('#v2-ora').textContent();
        await lp.reload(); await lp.waitForSelector('#v2-stage .v2-screen');
        assert((await lp.locator('#v2-stage').textContent()) === testoPrima, 'mossa diversa dopo il reload');
        assert((await lp.locator('#v2-ora').textContent()) === ora, 'contatore diverso');
        const p2 = await Lp.ctx.newPage();
        await p2.route('**/js/supabase.js', r => r.fulfill({ contentType: 'application/javascript', body: SUPABASE_MOCK }));
        await p2.goto(BASE + '/index.html');
        assert((await p2.locator('#hero-test-cta-label').textContent()) === 'Riprendi il tuo test');
        assert((await p2.getAttribute('#hero-test-cta', 'href')) === 'test-lampo.html');
        await p2.close();
      });
      await t('cursore: estremi leggibili e toccabili, direzione chiara, "Metà e metà" una volta sola, niente scroll orizzontale', async () => {
        await runV2Until(lp, () => visible(lp, '.v2-range'));
        assert(await lp.locator('button.v2-slider-estremo').count() === 2, 'estremi non toccabili');
        const frecce = await lp.locator('.v2-slider-freccia').allTextContents();
        assert(frecce.join('') === '◀▶', 'frecce: ' + frecce.join(''));
        const sx = await lp.locator('.v2-slider-estremo.sx').boundingBox();
        const dx = await lp.locator('.v2-slider-estremo.dx').boundingBox();
        assert(sx.x < dx.x && sx.height >= 44 && dx.height >= 44, 'estremi troppo piccoli o nell\'ordine sbagliato');
        assert(/^Muovi il cursore/.test(await lp.locator('.v2-slider-stato').textContent()), await lp.locator('.v2-slider-stato').textContent());
        const conferma = lp.locator('#v2-stage .v2-main-btn');
        assert((await conferma.textContent()) === 'Conferma' && await conferma.isDisabled(), 'un cursore non toccato non si può confermare');
        const risposte = () => lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')).slider.length);
        const nPrima = await risposte();
        await lp.keyboard.press('Enter'); await lp.locator('.v2-range').click(); await lp.waitForTimeout(400); // tocco sul pollice, che resta al centro
        assert(await risposte() === nPrima && (await statoScelte(lp)).cursore.neutro, 'Invio o un tocco al centro non sono una risposta');
        assert((await lp.locator('.v2-slider-meta').boundingBox()).height >= 44, '"Metà e metà" troppo piccolo');
        await lp.screenshot({ path: SHOTS + '/lampo-03a-cursore-neutro.png' });
        assert(((await lp.locator('#v2-stage').textContent()).match(/Metà e metà/g) || []).length === 1, '"Metà e metà" ripetuto');
        await lp.locator('.v2-range').evaluate((el) => { el.value = '10'; el.dispatchEvent(new Event('input', { bubbles: true })); });
        assert(/^Tutto verso: /.test(await lp.locator('.v2-slider-stato').textContent()), await lp.locator('.v2-slider-stato').textContent());
        assert((await lp.locator('#v2-stage .v2-main-btn').textContent()) === 'Conferma');
        assert((await conferma.isEnabled()) && !(await statoScelte(lp)).accese.length, 'spostato in parte: si conferma, nessun pulsante acceso');
        await noOverflow(lp, 'cursore');
        await lp.screenshot({ path: SHOTS + '/lampo-03-cursore.png' });
        await lp.locator('#v2-stage .v2-main-btn').click(); await lp.waitForTimeout(350);
        const st = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')));
        assert(st.slider.length === 1 && Number.isFinite(st.answers['sld:' + st.slider[0]].v), 'cursore non registrato');
      });
      await t('scena con conseguenza: dopo la scelta compare una riga su cosa succede, senza anticipare il verdetto', async () => {
        await runV2Until(lp, () => visible(lp, '.v2-scene-head'), {}, 80);
        await lp.screenshot({ path: SHOTS + '/lampo-04-scena.png' });
        await actV2(lp);
        await lp.waitForSelector('#v2-toast:not(.hidden)', { timeout: 3000 });
        const eco = await lp.locator('#v2-toast').textContent();
        assert(eco.length > 15 && !/%|ruolo|Analisi|Relazione|Metodo/.test(eco), 'riga di conseguenza: ' + eco);
      });
      await t('cursore: UN tocco su un estremo risponde e avanza (niente secondo tocco); un doppio tocco non registra due volte', async () => {
        for (const lato of ['dx', 'sx']) {
          await runV2Until(lp, () => visible(lp, '.v2-range'), {}, 80);
          const chiave = await lp.evaluate(() => { const s = JSON.parse(localStorage.getItem('rf_lampo_state')); return s.slider.length; });
          const testoEstremo = await lp.locator(`.v2-slider-estremo.${lato}`).textContent();
          await lp.locator(`.v2-slider-estremo.${lato}`).dblclick();
          await lp.waitForTimeout(700);
          const dopo = await lp.evaluate(() => { const s = JSON.parse(localStorage.getItem('rf_lampo_state')); return { n: s.slider.length, ultimo: s.answers['sld:' + s.slider[s.slider.length - 1]] }; });
          assert(dopo.n === chiave + 1, `un tocco sull'estremo ${lato} deve registrare una risposta: ${chiave} → ${dopo.n}`);
          assert(dopo.ultimo.mosso === true && (dopo.ultimo.v === 0 || dopo.ultimo.v === 100), 'valore: ' + JSON.stringify(dopo.ultimo));
          const ancora = await lp.locator('.v2-slider-estremo').count();
          const stessa = ancora ? (await lp.locator(`.v2-slider-estremo.${lato}`).textContent()) === testoEstremo : false;
          assert(!stessa, 'la schermata è rimasta ferma dopo il tocco sull\'estremo');
        }
        // "Metà e metà" avanza al primo tocco
        await runV2Until(lp, () => visible(lp, '.v2-range'), {}, 80);
        const n0 = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')).slider.length);
        await lp.locator('.v2-slider-meta').click();
        await lp.waitForTimeout(500);
        assert(await lp.evaluate(() => { const s = JSON.parse(localStorage.getItem('rf_lampo_state')); const r = s.answers['sld:' + s.slider.at(-1)]; return r.v === 50 && r.mosso === true; }), '"Metà e metà" deve valere 50, scelto apposta');
        assert(await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')).slider.length) === n0 + 1, '"Metà e metà" non avanza al primo tocco');
      });
      await t('percorso completo: 19-23 mosse (più prologo e ultime), formati vari, risultato con ruolo e percentuale', async () => {
        await runV2Until(lp, () => visible(lp, '.v2-role-card'), {}, 120);
        await lp.waitForTimeout(1600);
        const st = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')));
        const chiavi = st.trail;
        const conta = (pre) => chiavi.filter(k => k.startsWith(pre)).length;
        const nucleo = conta('card:') + conta('dil:') + conta('sld:') + conta('scene:');
        const totale = chiavi.length;
        console.log(`      mosse: ${totale} (nucleo ${nucleo}: ${conta('card:')} carte, ${conta('dil:')} duelli, ${conta('sld:')} cursori, ${conta('scene:')} scene), ${((Date.now() - t0) / 1000).toFixed(0)}s di test automatico`);
        assert(totale >= 19 && totale <= 23, 'mosse totali: ' + totale);
        assert(conta('card:') >= 2 && conta('dil:') >= 3 && conta('sld:') >= 2 && conta('scene:') >= 3, 'formati poco vari');
        assert(await visible(lp, '.v2-role-card'), 'risultato mancante');
        assert((await lp.locator('.v2-role-card').count()) === 3, 'la prima schermata del risultato deve mostrare i tre ruoli, ora: ' + await lp.locator('.v2-role-card').count());
        const pct = await lp.locator('.v2-role-pct').allTextContents();
        assert(pct.length === 3 && pct.every((x) => /^circa \d{2}%$/.test(x)), 'percentuali: ' + pct.join(','));
        assert(pct.map((x) => parseInt(x.replace('circa ', ''))).every((v, i, a) => i === 0 || a[i - 1] >= v), 'ordine per compatibilità');
        await controllaTreRuoli(lp);
        const testoRisultato = await lp.locator('#v2-stage').textContent();
        assert(!/gli altri due ruoli|sblocc|solo nel report/i.test(testoRisultato), 'effetto paywall nella prima schermata');
        const atteso3 = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_activities'))._v2.risultato.ruoli.map((r) => r.nome));
        for (const n of atteso3) assert(testoRisultato.includes(n), 'manca il ruolo ' + n);
        assert(/versione di prova/.test(await lp.locator('#v2-nota-anteprima').textContent()), 'manca l\'avviso della versione di prova');
        assert(!(await lp.locator('#v2-stage').textContent()).includes('null'), 'testo "null" a schermo');
        const act = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_activities')));
        assert(act._v2.formato === 'lampo' && act._v2.versione === 2 && act._v2.risultato.ruoli.length === 3, 'payload lampo');
        assert(act._v2.risultato.fonti && typeof act._v2.risultato.assi.Concretezza === 'number');
        await noOverflow(lp, 'risultato lampo');
        await lp.screenshot({ path: SHOTS + '/lampo-05-risultato.png', fullPage: true });
      });
      await t('"Abbiamo capito bene?": niente già scelto, si corregge in due tocchi, i numeri restano fermi, resta dopo la ricarica', async () => {
        const leggi = () => lp.evaluate(() => ({ st: JSON.parse(localStorage.getItem('rf_lampo_state')), v2: JSON.parse(localStorage.getItem('rf_activities'))._v2 }));
        const accesi = () => lp.locator('#v2-conferma [aria-pressed="true"]').evaluateAll((l) => l.map((b) => b.dataset.v).join());
        const prima = await leggi();
        assert(prima.v2.contesto.livello === 'esperto' && prima.v2.contesto.conferma === null, 'contesto: ' + JSON.stringify(prima.v2.contesto));
        assert(await accesi() === '', 'conferma già scelta: ' + await accesi());
        assert(!(await visible(lp, '#v2-c-dubbi')) && !(await visible(lp, '#v2-c-campo')), 'domande in più mostrate subito');
        await lp.click('#v2-conferma [data-v="parte"]');
        for (const k of ['Metodo', 'Analisi', 'Leadership', 'Relazione']) await lp.click(`#v2-conferma [data-v="${k}"]`);
        assert((await accesi()).split(',').length === 4, 'al massimo tre dubbi: ' + await accesi());
        await lp.click('#v2-conferma [data-v="altro"]');
        assert(await visible(lp, '#v2-c-campo'), 'manca la scelta del campo');
        await lp.click('#v2-conferma [data-v="vendite"]');
        const dopo = await leggi();
        assert(JSON.stringify(dopo.v2.contesto.conferma) === JSON.stringify({ profilo: 'parte', dubbi: ['Analisi', 'Leadership', 'Metodo'], ruolo: null, campo: 'vendite' }), JSON.stringify(dopo.v2.contesto.conferma));
        assert(JSON.stringify(dopo.v2.risultato.assi) === JSON.stringify(prima.v2.risultato.assi), 'la correzione ha cambiato i numeri');
        const lavori = lp.locator('#v2-conferma [aria-labelledby="v2-c-preciso"] .v2-chip');
        assert(await lavori.count() > 5 && !(await lp.locator('#v2-conferma [aria-labelledby="v2-c-preciso"] [aria-pressed="true"]').count()), 'lavori del campo: mancano o sono già scelti');
        const mostrati = dopo.v2.risultato.ruoli.map((r) => r.nome);
        assert(!(await lavori.allTextContents()).some((x) => mostrati.includes(x)), 'ripete un lavoro appena scartato');
        await noOverflow(lp, 'conferma del profilo');
        const scelto = await lavori.nth(1).getAttribute('data-v');
        await lavori.nth(1).click();
        const conLavoro = (await leggi()).v2;
        assert(conLavoro.contesto.conferma.campo === 'vendite' && conLavoro.contesto.conferma.ruolo === scelto, JSON.stringify(conLavoro.contesto.conferma));
        assert(JSON.stringify(conLavoro.risultato.assi) === JSON.stringify(prima.v2.risultato.assi), 'il lavoro scelto ha cambiato i numeri');
        await lavori.nth(1).click(); // si toglie con un altro tocco
        assert((await leggi()).v2.contesto.conferma.ruolo === null, 'il lavoro non si toglie');
        await lp.locator('#v2-conferma').screenshot({ path: SHOTS + '/conferma-profilo.png' });
        await lp.reload(); await lp.waitForSelector('#v2-conferma');
        assert((await accesi()).split(',').length === 6, 'conferma persa dopo la ricarica: ' + await accesi());
      });
      await t('"Più precisione": altre 6 mosse, poi di nuovo il risultato', async () => {
        const prima = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')).trail.length);
        const etichetta = await lp.locator('#v2-stage .v2-link', { hasText: 'Più precisione' }).textContent();
        assert(/^Più precisione (su \S+ e \S+|tra ruoli simili): altre 6 mosse mirate/.test(etichetta), 'etichetta: ' + etichetta);
        await lp.locator('#v2-stage .v2-link', { hasText: 'Più precisione' }).click();
        await lp.waitForTimeout(300);
        assert((await lp.locator('#v2-ora').textContent()) === 'Più precisione', 'intestazione: ' + await lp.locator('#v2-ora').textContent());
        assert(/^Mossa 1 di 6$/.test(await lp.locator('#v2-cap').textContent()), await lp.locator('#v2-cap').textContent());
        assert(await lp.locator('#v2-progress-fill').evaluate((el) => parseFloat(el.style.width)) < 20, 'la barra non riparte');
        await runV2Until(lp, () => visible(lp, '.v2-role-card'), {}, 60);
        const dopo = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_lampo_state')).trail.length);
        assert(dopo === prima + 6, `mosse ${prima} → ${dopo}`);
        assert(!(await lp.locator('#v2-stage .v2-link', { hasText: 'Più precisione' }).count()), 'si può affinare una sola volta');
      });
      await t('report: passa dal motore con il formato lampo, ruoli del motore, salvato come versione 2', async () => {
        await lp.waitForTimeout(1500);
        const atteso = await lp.evaluate(() => JSON.parse(localStorage.getItem('rf_activities'))._v2.risultato);
        await lp.click('text=Leggi il report completo');
        await lp.waitForURL('**/report.html');
        await lp.waitForSelector('#report-content:not(.hidden)', { timeout: 15000 });
        await lp.waitForTimeout(800);
        const call = Lp.apiLog.find(a => a.body.fase === 'report_v2');
        assert(call && call.body.messages[0].content.includes('FORMATO DEL TEST') && call.body.messages[0].content.includes('Test rapido'), 'richiesta senza il formato');
        const nomi = await lp.locator('#ruoli-list .ruolo-nome').allTextContents();
        assert(JSON.stringify(nomi) === JSON.stringify(atteso.ruoli.map(x => x.nome)), 'ruoli: ' + nomi.join(', '));
        assert(await lp.locator('#prove-list li').count() >= 3, 'prove mancanti');
        const saved = (await lp.evaluate(() => window.__SBLOG)).find(l => l[0] === 'saveReport')[1];
        assert(saved.report_json.versione_test === 2 && saved.test_history.versione === 2 && saved.test_history.activities._v2.formato === 'lampo', 'non salvato come versione 2 lampo');
        assert(saved.test_history.answers.some(a => a.id.startsWith('cursore_')), 'risposte dei cursori mancanti');
        assert(Lp.errors.length === 0, Lp.errors.join(' | '));
      });
      await Lp.ctx.close();
      await t('selezioni multiple: conteggio "x di 3", stato scelto ben visibile, limite rispettato (settori e posta)', async () => {
        cardTurn = 0;
        const S = await newPage(browser);
        await S.page.goto(BASE + '/test-lampo.html');
        await runV2Until(S.page, () => visible(S.page, '.v2-chip'), {}, 30);
        const conta = () => S.page.locator('.v2-conta').textContent();
        assert((await conta()).includes('Fino a 3'), await conta());
        const chip = (n) => S.page.locator('.v2-chip').nth(n);
        const sfondo = (n) => chip(n).evaluate((el) => getComputedStyle(el).backgroundColor);
        const prima = await sfondo(0);
        await chip(0).click(); await chip(1).click();
        await S.page.waitForTimeout(400); // le transizioni dei colori finiscono
        assert((await conta()).trim() === '2 di 3 scelti', await conta());
        const scelto = await sfondo(0);
        assert(scelto !== prima && scelto !== (await sfondo(5)), 'lo stato scelto non si distingue: ' + scelto);
        assert((await chip(0).getAttribute('aria-pressed')) === 'true' && (await chip(5).getAttribute('aria-pressed')) === 'false');
        const peso = await chip(0).evaluate((el) => getComputedStyle(el).fontWeight);
        assert(Number(peso) >= 600, 'testo non in evidenza: ' + peso);
        await chip(2).click();
        assert((await conta()).includes('3 di 3'), await conta());
        assert(await chip(3).isDisabled(), 'il quarto settore non dovrebbe essere selezionabile');
        await chip(1).click();
        assert((await conta()).includes('2 di 3') && !(await chip(3).isDisabled()), 'togliendone uno si può sceglierne un altro');
        await S.page.waitForTimeout(300);
        await S.page.screenshot({ path: SHOTS + '/lampo-08-settori.png' });
        await S.page.locator('#v2-stage .v2-main-btn').click();
        // la posta: tre messaggi in ordine
        await runV2Until(S.page, async () => (await visible(S.page, '.v2-scene-head')) && /Toccane tre/.test(await S.page.locator('.v2-question').textContent()), {}, 60);
        const opt = (n) => S.page.locator('.v2-opt').nth(n);
        assert((await S.page.locator('.v2-conta').textContent()).includes('0 di 3'), await S.page.locator('.v2-conta').textContent());
        await opt(2).click(); await opt(0).click();
        await S.page.waitForTimeout(400);
        assert((await S.page.locator('.v2-conta').textContent()).includes('2 di 3'), await S.page.locator('.v2-conta').textContent());
        assert((await opt(2).locator('.v2-opt-badge').textContent()) === '1' && (await opt(0).locator('.v2-opt-badge').textContent()) === '2', 'numeri d\'ordine');
        const bordo = (n) => opt(n).evaluate((el) => getComputedStyle(el).boxShadow);
        assert((await bordo(2)) !== 'none' && (await bordo(2)) !== (await bordo(4)), 'messaggio scelto poco evidente');
        assert(await S.page.locator('#v2-stage .v2-main-btn').isDisabled(), 'Avanti attivo con due messaggi su tre');
        await opt(4).click();
        assert((await S.page.locator('.v2-conta').textContent()).includes('3 di 3'));
        assert(await S.page.locator('#v2-stage .v2-main-btn').isEnabled());
        await S.page.screenshot({ path: SHOTS + '/lampo-09-posta.png' });
        assert(S.errors.length === 0, S.errors.join(' | '));
        await S.ctx.close();
      });
      await t('computer: costellazione a sinistra e mossa a destra, schermata piena (non una colonna stretta con due fasce vuote)', async () => {
        cardTurn = 0;
        const D = await newPage(browser, { mobile: false });
        await D.page.setViewportSize({ width: 1440, height: 900 });
        await D.page.goto(BASE + '/test-lampo.html');
        await runV2Until(D.page, () => visible(D.page, '.v2-card'), {}, 40);
        const stelle = await D.page.locator('#v2-stars-wrap').boundingBox();
        const mossa = await D.page.locator('#v2-stage .v2-screen').boundingBox();
        assert(stelle.x === 0 && stelle.width > 1440 * 0.38 && stelle.width < 1440 * 0.46, 'colonna stelle: ' + JSON.stringify(stelle));
        assert(mossa.x >= stelle.x + stelle.width - 2, 'la mossa non sta a destra delle stelle');
        assert(mossa.x + mossa.width < 1440 && mossa.width > 400, 'larghezza mossa: ' + mossa.width);
        assert(stelle.height > 500, 'costellazione piccola: ' + stelle.height);
        await noOverflow(D.page, 'desktop');
        await D.page.screenshot({ path: SHOTS + '/lampo-07-desktop.png' });
        // anche il test a capitoli prende lo stesso layout senza rompersi
        await D.page.goto(BASE + '/test-v2.html');
        await D.page.waitForSelector('text=Iniziamo');
        const intro = await D.page.locator('#v2-stage .v2-screen').boundingBox();
        assert(intro.x > 1440 * 0.38, 'capitoli: contenuto non a destra');
        assert(D.errors.length === 0, D.errors.join(' | '));
        await D.ctx.close();
      });
      await t('desktop: lo stesso test funziona con la tastiera sul cursore e senza errori', async () => {
        cardTurn = 0;
        const D = await newPage(browser, { mobile: false });
        await D.page.goto(BASE + '/test-lampo.html');
        await runV2Until(D.page, () => visible(D.page, '.v2-range'), {}, 80);
        await D.page.locator('.v2-range').focus();
        await D.page.keyboard.press('ArrowLeft'); await D.page.keyboard.press('ArrowLeft');
        assert((await D.page.locator('.v2-range').inputValue()) === '40', 'tastiera: ' + await D.page.locator('.v2-range').inputValue());
        await D.page.screenshot({ path: SHOTS + '/lampo-06-cursore-desktop.png' });
        assert(D.errors.length === 0, D.errors.join(' | '));
        await D.ctx.close();
      });
    }

    if (want('ingressi')) {
      console.log('\nIngressi: il test d\'ingresso è sempre Lampo');
      const eLampo = async (p) => {
        await p.waitForURL('**/test-lampo.html*'); await p.waitForSelector('#v2-stage .v2-screen');
        assert(await p.evaluate(() => document.body.dataset.mode) === 'lampo', 'non è Lampo: ' + p.url());
      };
      const cta = (p) => p.locator('#hero-test-cta');
      const metti = (p, o) => p.evaluate((x) => Object.entries(x).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))), o);
      await t('percorso di Lorenzo: test-lampo.html → logo → home → pulsante del test → parte Lampo (telefono e computer)', async () => {
        for (const mobile of [true, false]) {
          const A = await newPage(browser, { mobile });
          await A.page.goto(BASE + '/test-lampo.html');
          await A.page.waitForSelector('text=Partiamo');
          await A.page.click('.v2-logo');
          await A.page.waitForURL('**/index.html');
          assert((await A.page.textContent('#hero-test-cta-label')) === 'Scopri il tuo profilo');
          await A.page.waitForTimeout(700);
          await A.page.screenshot({ path: `${SHOTS}/ingressi-home-${mobile ? 'telefono' : 'computer'}.png` });
          await noOverflow(A.page, 'home');
          await cta(A.page).click();
          await eLampo(A.page);
          await A.page.click('text=Partiamo');
          await A.page.waitForSelector('text=Come ti chiamiamo?');
          assert(A.errors.length === 0, A.errors.join(' | '));
          await A.ctx.close();
        }
      });
      await t('Lampo a metà → logo → home: "Riprendi il tuo test" riapre la stessa mossa; "ricomincia da capo" riparte da zero', async () => {
        cardTurn = 0;
        const A = await newPage(browser);
        await A.page.goto(BASE + '/test-lampo.html');
        await runV2Until(A.page, () => visible(A.page, '.v2-card'), {}, 30);
        const mossa = await A.page.locator('#v2-stage').textContent();
        await A.page.click('.v2-logo'); await A.page.waitForURL('**/index.html');
        assert((await A.page.textContent('#hero-test-cta-label')) === 'Riprendi il tuo test');
        await cta(A.page).click(); await eLampo(A.page);
        assert((await A.page.locator('#v2-stage').textContent()) === mossa, 'mossa diversa');
        await A.page.click('.v2-logo'); await A.page.waitForURL('**/index.html');
        await A.page.click('text=Oppure ricomincia da capo'); await eLampo(A.page);
        assert(await visible(A.page, 'text=Partiamo'), 'non riparte da capo');
        await A.ctx.close();
      });
      await t('capitoli e classico lasciati a metà non prendono il posto di Lampo: si riprendono da righe con il loro nome, e nulla si cancella', async () => {
        const A = await newPage(browser);
        await A.page.goto(BASE + '/index.html');
        await metti(A.page, { rf_state: { questionCount: 4 }, rf_v2_state: { trail: ['intro'] }, rf_test_variant: { q: 0, v: 'v1' } });
        await A.page.reload();
        const righe = await A.page.locator('#hero-altri-test p').allTextContents();
        assert(righe.some((x) => /test a capitoli lasciato a metà/.test(x)) && righe.some((x) => /test classico \(la versione precedente\) lasciato a metà/.test(x)), righe.join(' | '));
        await A.page.screenshot({ path: SHOTS + '/ingressi-home-a-meta.png' });
        await cta(A.page).click(); await eLampo(A.page);
        assert(await A.page.evaluate(() => !!localStorage.getItem('rf_state') && !!localStorage.getItem('rf_v2_state')), 'test a metà cancellati');
        await A.ctx.close();
      });
      await t('capitoli: scelta dichiarata dalla home e con ?test=2; ?test=lampo resta valido', async () => {
        const A = await newPage(browser);
        await A.page.goto(BASE + '/index.html');
        assert(/approfondire\?.*test a capitoli/.test(await A.page.textContent('#hero-altri-test')));
        await A.page.click('#hero-capitoli'); await A.page.waitForSelector('text=il test a capitoli');
        await A.page.click('.v2-logo'); await A.page.waitForURL('**/index.html');
        await cta(A.page).click(); await eLampo(A.page);
        await A.page.goto(BASE + '/index.html?test=2');
        assert((await cta(A.page).getAttribute('href')) === 'test-v2.html' && (await A.page.textContent('#hero-test-cta-label')) === 'Inizia il test a capitoli', '?test=2 deve dire quale test apre');
        await A.page.goto(BASE + '/index.html?test=lampo'); await cta(A.page).click(); await eLampo(A.page);
        await A.ctx.close();
      });
      await t('test.html: i vecchi link portano a Lampo; il classico si apre solo se chiesto o già a metà, e dice cos\'è', async () => {
        const A = await newPage(browser);
        await A.page.goto(BASE + '/test.html?utm_source=vecchio'); await eLampo(A.page);
        assert(A.page.url().endsWith('?utm_source=vecchio'), 'parametri persi: ' + A.page.url());
        await A.page.goto(BASE + '/test.html?classico=1');
        await A.page.waitForSelector('#active-question:not(.hidden)');
        assert(/test classico.*versione precedente/.test(await A.page.textContent('#test-classico')));
        await A.page.screenshot({ path: SHOTS + '/ingressi-classico.png' });
        for (let i = 0; i < 2; i++) { await actV1(A.page); await A.page.waitForTimeout(500); }
        const domanda = await A.page.textContent('#question-text');
        await A.page.goto(BASE + '/test.html');
        await A.page.waitForSelector('#restore-notice');
        assert((await A.page.textContent('#question-text')) === domanda && await visible(A.page, '#test-classico'), 'il classico a metà va ripreso, dichiarato');
        await A.page.click('#test-classico a'); await eLampo(A.page);
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('tutte le pagine: il logo porta alla home, nessun link apre il classico, ogni "Fai il test" apre Lampo', async () => {
        const pagine = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'));
        const A = await newPage(browser, { session: true, reports: true });
        for (const f of pagine) {
          await A.page.goto(`${BASE}/${f}${f === 'test.html' ? '?classico=1' : ''}`); await A.page.waitForTimeout(250);
          const l = await A.page.evaluate(() => ({ logo: document.querySelector('.site-nav-logo, .v2-logo')?.getAttribute('href'), link: [...document.querySelectorAll('a[href]')].map((a) => [a.getAttribute('href'), a.textContent.trim().replace(/\s+/g, ' ')]) }));
          assert(l.logo === 'index.html', `${f}: logo → ${l.logo}`);
          l.link.forEach(([h, testo]) => {
            assert(!/^\/?test\.html/.test(h), `${f}: «${testo}» apre il test classico`);
            if (/^test-v2\.html/.test(h)) assert(/capitoli/i.test(testo), `${f}: «${testo}» apre i capitoli senza dirlo`);
            if (/(rifai|fai) il (test|primo)|scopri il tuo profilo/i.test(testo)) assert(h === 'test-lampo.html', `${f}: «${testo}» → ${h}`);
          });
        }
        // link scritti dal codice: nessuno verso il classico, tranne la ripresa dichiarata in home
        for (const f of [...pagine, ...fs.readdirSync(ROOT + '/js').map((x) => 'js/' + x)].filter((x) => /\.(html|js)$/.test(x))) {
          const trovati = fs.readFileSync(path.join(ROOT, f), 'utf8').match(/['"]test\.html[^'"]*['"]/g) || [];
          assert(trovati.every((x) => f === 'index.html' && x.includes('?classico=1')), `${f}: ${trovati}`);
        }
        await A.ctx.close();
      });
      await t('clic veri dagli altri ingressi: come funziona, dizionario, report senza test, profilo, storico', async () => {
        const A = await newPage(browser);
        for (const [url, sel] of [['come-funziona.html', '#per-te a.btn'], ['dizionario.html?q=Data%20Analyst', '.dizionario-cta a'], ['report.html', '#no-test a[href="test-lampo.html"]']]) {
          await A.page.goto(`${BASE}/${url}`); await A.page.locator(sel).first().click(); await eLampo(A.page);
        }
        await A.ctx.close();
        const B = await newPage(browser, { session: true });
        for (const [url, sel] of [['account.html', '#pf-empty a.pf-btn'], ['storico.html', '#st-empty a']]) {
          await B.page.goto(`${BASE}/${url}`); await B.page.locator(sel).first().click(); await eLampo(B.page);
        }
        await B.ctx.close();
        const C = await newPage(browser, { session: true, reports: true });
        await C.page.goto(BASE + '/account.html');
        assert(/capitoli/.test(await C.page.locator('#pf-retake').textContent()));
        await C.page.locator('#pf-retake a.pf-btn').click(); await eLampo(C.page);
        await C.ctx.close();
      });
    }

    if (want('comefunziona')) {
      console.log('\nCome funziona: percorsi, tastiera, contrasto');
      await t('dalla home si arriva alla pagina dal menu, e la home non ha altre spiegazioni (telefono e computer)', async () => {
        for (const mobile of [true, false]) {
          const A = await newPage(browser, { mobile });
          await A.page.goto(BASE + '/index.html');
          assert(await A.page.locator('main p:visible').count() === 2, 'paragrafi in home: ' + await A.page.locator('main p:visible').count());
          await A.page.waitForTimeout(900);
          await A.page.screenshot({ path: `${SHOTS}/home-${mobile ? 'telefono' : 'computer'}.png`, fullPage: true });
          await A.page.click('.site-nav-links a[href="come-funziona.html"]');
          await A.page.waitForURL('**/come-funziona.html');
          assert(/I ruoli vicini/.test(await A.page.locator('h1').textContent()), 'titolo');
          assert(await A.page.locator('.site-nav-links [aria-current="page"]').count() === 1, 'pagina attuale non segnalata');
          await noOverflow(A.page, 'come funziona');
          const x = await A.page.evaluate(() => ['h1', '#t-passi', '#per-le-aziende h2'].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().left)));
          assert(new Set(x).size === 1, 'titoli non allineati: ' + x);
          await A.page.screenshot({ path: `${SHOTS}/come-funziona-${mobile ? 'telefono' : 'computer'}.png`, fullPage: true });
          assert(A.errors.length === 0, A.errors.join(' | '));
          await A.ctx.close();
        }
      });
      await t('niente scroll orizzontale a 320 px, né con il testo ingrandito al 200%', async () => {
        const A = await newPage(browser, { mobile: false });
        for (const [w, px] of [[320, 16], [1280, 32], [390, 24]]) {
          await A.page.setViewportSize({ width: w, height: 800 });
          await A.page.goto(BASE + '/come-funziona.html');
          await A.page.addStyleTag({ content: `html{font-size:${px}px}` });
          const largo = await A.page.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth; });
          assert(largo <= 1, `${w}px, carattere ${px}: esce di ${largo}px`);
        }
        await A.ctx.close();
      });
      await t('contrasto: ogni testo della pagina è almeno 4,5 a 1', async () => {
        const A = await newPage(browser, { session: true, reports: true });
        for (const [url, zona] of [['come-funziona.html', 'main']]) {
          await A.page.goto(`${BASE}/${url}`);
          await A.page.locator(zona).waitFor();
          const bassi = await A.page.evaluate((q) => {
            const rgba = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1]; };
            const sopra = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]));
            const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
            const out = []; let n = 0;
            const radice = document.querySelector(q);
            for (const el of [radice, ...radice.querySelectorAll('*')]) {
              if (![...el.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim())) continue;
              n++;
              const pila = []; for (let e = el; e; e = e.parentElement) pila.unshift(rgba(getComputedStyle(e).backgroundColor));
              const fondo = pila.reduce((b, f) => sopra(f, b), [0, 0, 0]);
              const [a, b] = [lum(sopra(rgba(getComputedStyle(el).color), fondo)), lum(fondo)].sort((x, y) => y - x);
              const k = (a + 0.05) / (b + 0.05);
              if (k < 4.5) out.push(`${el.textContent.trim().slice(0, 30)}: ${k.toFixed(2)}`);
            }
            return { n, out };
          }, zona);
          assert(bassi.n > 0 && bassi.out.length === 0, `${url}: ${bassi.out.join(' | ')}`);
        }
        await A.ctx.close();
      });
      await t('tastiera: "Vai al contenuto" per primo, focus visibile su ogni link, nomi dei link chiari', async () => {
        const A = await newPage(browser, { mobile: false });
        await A.page.goto(BASE + '/come-funziona.html');
        const fatti = [];
        for (let i = 0; i < 20; i++) {
          await A.page.keyboard.press('Tab');
          const f = await A.page.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return e === document.body ? null : { testo: e.textContent.replace(/\s+/g, ' ').trim(), contorno: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2 }; });
          if (!f) break;
          fatti.push(f);
          if (i === 0) { await A.page.waitForTimeout(100); assert((await A.page.locator('.cf-salta').boundingBox()).y >= 0, 'salta al contenuto invisibile'); }
        }
        assert(fatti[0].testo === 'Vai al contenuto', 'primo: ' + fatti[0].testo);
        assert(fatti.length >= 9, 'link raggiunti: ' + fatti.length);
        for (const f of fatti) { assert(f.contorno, 'focus non visibile: ' + f.testo); assert(f.testo.length > 5 && !/^(qui|clicca qui|scopri di più)$/i.test(f.testo), 'nome del link: ' + f.testo); }
        await A.page.goto(BASE + '/come-funziona.html');
        await A.page.keyboard.press('Tab'); await A.page.keyboard.press('Enter'); await A.page.keyboard.press('Tab');
        assert(await A.page.evaluate(() => !!document.activeElement.closest('main')), 'dopo il salto il focus deve essere nel contenuto');
        await A.ctx.close();
      });
      await t('i pulsanti della pagina portano al test rapido, al test a capitoli e alla pagina delle aziende', async () => {
        const A = await newPage(browser);
        for (const [sel, url] of [['#per-te .btn', 'test-lampo.html'], ['#approfondire a', 'test-v2.html'], ['#per-le-aziende .btn', 'azienda.html']]) {
          await A.page.goto(BASE + '/come-funziona.html');
          await A.page.click(sel); await A.page.waitForURL('**/' + url);
        }
        await A.page.goto(BASE + '/come-funziona.html');
        for (const [sel, zona] of [['.cf-hero .btn--rose', '#per-le-aziende h2'], ['.cf-hero .btn--primary', '#per-te h2']]) {
          await A.page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
          await A.page.click(sel); await A.page.waitForTimeout(400);
          const y = await A.page.evaluate((q) => document.querySelector(q).getBoundingClientRect().top, zona);
          assert(y > 60 && y < 400, zona + ' coperto o fuori schermo: ' + y);
        }
        await A.ctx.close();
      });
      await t('risultato del test e report restano com\'erano: nessuna spiegazione aggiunta, dal report si arriva alla pagina dal menu', async () => {
        const A = await newPage(browser, { session: true, reports: true });
        await A.page.goto(BASE + '/report.html?id=r-1');
        await A.page.waitForSelector('#report-content:not(.hidden)');
        const zona = await A.page.locator('#section-ruoli').evaluate((el) => [...el.children].map((x) => x.id || x.className));
        assert(JSON.stringify(zona) === JSON.stringify(['report-section-label', 'ruoli-list']), 'sotto i ruoli: ' + zona);
        assert(await A.page.locator('#report-content a[href*="come-funziona"]').count() === 0, 'link aggiunto nel report');
        await A.page.click('.site-nav-links a[href="come-funziona.html"]'); await A.page.waitForURL('**/come-funziona.html');
        await A.ctx.close();
      });
    }

    if (want('scrittura')) {
      console.log('\nScrittura: niente trattini lunghi davanti alle persone');
      const LUNGHI = /[\u2012-\u2015]/;
      const { BOZZA, RISULTATO } = await import('./fixtures/report-esempio.mjs');
      const { GREZZO } = await import('./esempio-report.mjs');
      const vecchio = JSON.parse(JSON.stringify(GREZZO));
      const riga = { id: 'r-vecchio', created_at: '2026-09-20T10:00:00Z', report_json: vecchio, aspiration: null, aspired_role_eval: { match: 71, titolo: 'Ti ci ritrovi \u2014 in parte', descrizione: 'Il contatto c\'è \u2014 ti mancherebbe un po\' di varietà.' }, test_history: { answers: [] } };
      // Qui js/supabase.js è quello VERO: di finto c'è solo la libreria che parla con il database.
      const conDatabase = async (righe, session = true) => {
        const A = await newPage(browser, { session });
        await A.page.unroute('**/js/supabase.js');
        await A.page.route('https://esm.sh/**', (r) => r.fulfill({ contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: `
          const RIGHE = ${JSON.stringify(righe)};
          const log = (window.__DB = []);
          const session = ${session ? "{ access_token: 'tok', user: { id: 'u-1', email: 'test@example.com', created_at: '2026-09-01T10:00:00Z' } }" : 'null'};
          const catena = (tabella) => { let una = false; let nuova = null; const c = {
            insert: (v) => { log.push([tabella, v]); nuova = { id: 'r-nuovo', ...v }; return c; },
            single: () => { una = true; return c; }, maybeSingle: () => { una = true; return c; },
            then: (ok, ko) => { const dati = nuova ? [nuova] : tabella === 'reports' ? RIGHE : tabella === 'profiles' ? [{ nome: 'Giulia', email: 'test@example.com' }] : []; return Promise.resolve({ data: una ? dati[0] || null : dati, error: null }).then(ok, ko); },
          }; for (const m of ['select', 'eq', 'order', 'limit', 'update', 'upsert', 'delete', 'not', 'in', 'is', 'lt']) c[m] = () => c; return c; };
          export const createClient = () => ({ from: catena, rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session } }), getUser: async () => ({ data: { user: session && session.user } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({}) } });` }));
        return A;
      };
      const testoPagina = (p) => p.evaluate(() => [document.title, document.body.innerText, ...[...document.querySelectorAll('body *')].flatMap((e) => ['::before', '::after'].map((k) => getComputedStyle(e, k).content)).filter((c) => c !== 'none' && c !== 'normal'), ...[...document.querySelectorAll('meta[content]')].map((m) => m.content), ...[...document.querySelectorAll('[placeholder],[aria-label],[title],[alt]')].flatMap((e) => ['placeholder', 'aria-label', 'title', 'alt'].map((k) => e.getAttribute(k) || ''))].join('\n'));
      const pulita = async (p, dove) => { const x = await testoPagina(p); const m = x.match(/.{0,50}[\u2012-\u2015].{0,50}/); assert(!m, `${dove}: «${m}»`); return x; };
      const attivita = { _v2: { versione: 2, formato: 'lampo', contesto: { nome: 'Giulia', mondi: ['Tecnologia e digitale'] }, risultato: { ...RISULTATO, tensioni: [], prove: RISULTATO.prove.map((x) => ({ asse: 'Relazione', segno: 1, ...x })) } } };
      const finito = (p) => p.evaluate((a) => { localStorage.setItem('rf_activities', JSON.stringify(a)); localStorage.setItem('rf_history', JSON.stringify([{ role: 'user', content: 'Test completato' }])); localStorage.setItem('rf_answers', '[]'); }, attivita);

      await t('report appena generato con trattini lunghi: a schermo e nel database arriva pulito', async () => {
        const A = await conDatabase([]);
        await A.page.route('**/api/claude', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(BOZZA) }] }) }));
        await A.page.goto(BASE + '/index.html'); await finito(A.page);
        await A.page.goto(BASE + '/report.html');
        await A.page.waitForSelector('#report-content:not(.hidden)', { timeout: 15000 });
        await A.page.waitForFunction(() => (window.__DB || []).some((x) => x[0] === 'reports'), null, { timeout: 8000 });
        const x = await pulita(A.page, 'report nuovo');
        assert(x.includes('Con i giornalisti succede qualcosa di simile. Prima capisci'), 'testo atteso mancante');
        const salvato = await A.page.evaluate(() => window.__DB.find((r) => r[0] === 'reports')[1].report_json);
        assert(LUNGHI.test(JSON.stringify(BOZZA)) && !LUNGHI.test(JSON.stringify(salvato)), 'salvato con trattini');
        assert(salvato.ruoli[0].match === 88 && salvato.assi.Relazione === 93, 'numeri cambiati');
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('report salvato prima della regola: report, profilo e storico lo mostrano pulito', async () => {
        const A = await conDatabase([riga]);
        await A.page.goto(BASE + '/report.html?id=r-vecchio');
        await A.page.waitForSelector('#report-content:not(.hidden)', { timeout: 15000 });
        await A.page.waitForTimeout(500);
        const x = await pulita(A.page, 'report salvato');
        assert(x.includes('stage di 6-12 mesi'), 'intervallo di numeri rovinato');
        await A.page.screenshot({ path: SHOTS + '/scrittura-report.png', fullPage: true });
        for (const f of ['account.html', 'storico.html']) { await A.page.goto(`${BASE}/${f}`); await A.page.waitForTimeout(700); await pulita(A.page, f); }
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('cancello email: compare senza login e i suoi testi sono puliti', async () => {
        const A = await conDatabase([], false);
        await A.page.goto(BASE + '/index.html'); await finito(A.page);
        await A.page.goto(BASE + '/report.html');
        await A.page.waitForSelector('input[type="email"]:visible', { timeout: 8000 });
        await pulita(A.page, 'cancello');
        await A.page.screenshot({ path: SHOTS + '/scrittura-cancello.png' });
        await A.ctx.close();
      });
      await t('tutte le pagine, con e senza login: titolo, anteprime social, testi ed etichette senza trattini lunghi', async () => {
        for (const cfg of [{}, { session: true, reports: true }]) {
          const A = await newPage(browser, cfg);
          for (const f of fs.readdirSync(ROOT).filter((x) => x.endsWith('.html'))) { await A.page.goto(`${BASE}/${f}${f === 'test.html' ? '?classico=1' : ''}`); await A.page.waitForTimeout(250); await pulita(A.page, f); }
          await A.ctx.close();
        }
      });
    }

    if (want('riapertura')) {
      console.log('\nRiapertura del report, provenienza e attesa');
      const { RISULTATO } = await import('./fixtures/report-esempio.mjs');
      const DID = 'aa55ea5e-5078-47a3-be6f-333fff402115';
      const ANNUNCIATI = ['Product Manager', 'Brand manager', 'Business developer'];
      const V2 = { versione: 2, formato: 'lampo', contesto: { nome: 'Verifica', nomeNuovo: true, mondi: ['Tecnologia e digitale'], lavora: false }, risultato: { ...RISULTATO, ruoli: RISULTATO.ruoli.map((x, i) => ({ ...x, nome: ANNUNCIATI[i] })), tensioni: [], prove: RISULTATO.prove.map((x) => ({ asse: 'Relazione', segno: 1, ...x })) } };
      const BOZZA_DB = { id: DID, history: [{ role: 'user', content: 'Test completato' }], activities: { _v2: V2, _answers: [{ id: 'nome', question: 'Come ti chiamiamo?', answer: 'Verifica' }] }, aspiration: null };
      // Il report di un test classico più vecchio, con altri ruoli e l'altro nome.
      const VECCHIO = { id: 'r-vecchio', user_id: 'u-1', created_at: '2026-10-05T10:00:00Z', aspiration: null, test_history: { history: [], activities: {}, answers: [] },
        report_json: { ...MOCK_REPORT, chi_sei: { ...MOCK_REPORT.chi_sei, come_funzioni: 'Memo, anche stavolta parti dalle persone.' }, ruoli: ['Data Storyteller', 'Content Strategist', 'Operations & Process Analyst'].map((nome, i) => ({ ...MOCK_REPORT.ruoli[i], nome, match: [93, 87, 81][i] })) } };
      // js/supabase.js è quello VERO. Il database finto sta in localStorage, così resta dopo una
      // ricarica, applica i filtri e risponde come quello vero: per una bozza che non esiste
      // restituisce una riga con tutti i campi vuoti, non null.
      const conDb = async ({ reports = [], drafts = [], nome = 'Memo', guasto = false } = {}) => {
        const A = await newPage(browser, { session: true });
        await A.page.unroute('**/js/supabase.js');
        await A.ctx.addInitScript((db) => { if (!localStorage.getItem('__db')) localStorage.setItem('__db', JSON.stringify(db)); }, { reports, report_drafts: drafts, profiles: [{ id: 'u-1', nome, email: 'test@example.com', cv_path: null }] });
        await A.page.route('https://esm.sh/**', (rt) => rt.fulfill({ contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: `
          const leggi = () => JSON.parse(localStorage.getItem('__db')); const scrivi = (d) => localStorage.setItem('__db', JSON.stringify(d));
          const session = { access_token: 'tok', user: { id: 'u-1', email: 'test@example.com', created_at: '2026-09-01T10:00:00Z' } };
          const campo = (r, k) => { const [c, j] = k.split('->>'); if (!j) return r[c] ?? null; const v = r[c] && r[c][j]; return v == null ? null : typeof v === 'object' ? JSON.stringify(v) : String(v); };
          const catena = (tab) => { const filtri = []; let una = false, sel = '*', ordine = null, max = null, conta = false, op = null, val = null; const c = {
            select(x = '*', o = {}) { sel = x; conta = !!o.count; return c; }, insert(v) { op = 'insert'; val = v; return c; }, update(v) { op = 'update'; val = v; return c; },
            eq(k, v) { filtri.push((r) => campo(r, k) === v); return c; }, lt(k, v) { filtri.push((r) => campo(r, k) < v); return c; }, is(k) { filtri.push((r) => campo(r, k) === null); return c; },
            order(k, o = {}) { ordine = [k, o.ascending !== false]; return c; }, limit(n) { max = n; return c; }, single() { una = 's'; return c; }, maybeSingle() { una = 'm'; return c; },
            then(ok, ko) { return Promise.resolve(esegui()).then(ok, ko); } };
            const esegui = () => { const db = leggi();
              if (${guasto} && tab === 'reports') return { data: null, error: { code: '500', message: 'guasto' } };
              if (op === 'insert') { const n = { id: 'r-' + (db[tab].length + 1), created_at: new Date().toISOString(), ...val }; (db[tab] ||= []).push(n); scrivi(db); return { data: una ? n : [n], error: null }; }
              let righe = (db[tab] ||= []).filter((r) => filtri.every((f) => f(r)));
              if (op === 'update') { righe.forEach((r) => Object.assign(r, val)); scrivi(db); return { data: null, error: null }; }
              if (conta) return { count: righe.length, data: null, error: null };
              if (ordine) righe.sort((a, b) => (a[ordine[0]] < b[ordine[0]] ? -1 : 1) * (ordine[1] ? 1 : -1));
              if (max) righe = righe.slice(0, max);
              sel.split(',').map((x) => x.trim().match(/^(\\w+):(.+->>.+)$/)).filter(Boolean).forEach(([, alias, k]) => { righe = righe.map((r) => ({ ...r, [alias]: campo(r, k) })); });
              if (una) return righe.length ? { data: righe[0], error: null } : una === 'm' ? { data: null, error: null } : { data: null, error: { code: 'PGRST116', message: '0 rows' } };
              return { data: righe, error: null }; };
            return c; };
          export const createClient = () => ({ from: catena, rpc: async (f, { p_id }) => { const db = leggi();
              if (f === 'claim_report_draft') return { data: db.report_drafts.find((d) => d.id === p_id) || { id: null, history: null, activities: null, aspiration: null, created_at: null }, error: null };
              if (f === 'delete_report_draft') { db.report_drafts = db.report_drafts.filter((d) => d.id !== p_id); scrivi(db); } return { data: null, error: null }; },
            auth: { getSession: async () => ({ data: { session } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } });` }));
        A.db = () => A.page.evaluate(() => JSON.parse(localStorage.getItem('__db')));
        A.ruoli = () => A.page.locator('#ruoli-list .ruolo-nome').allTextContents();
        A.pronto = () => A.page.waitForSelector('#report-content:not(.hidden)', { timeout: 10000 });
        A.chiamate = () => A.apiLog.filter((a) => /^report/.test(a.body.fase || '')).length;
        A.sano = async (dove) => { const x = await A.page.locator('body').innerText(); assert(!/andato storto|undefined|null|\[object/.test(x), `${dove}: errore generico o testo rotto`); return x; };
        return A;
      };
      const RECENTE = { id: 'r-recente', user_id: 'u-1', created_at: '2026-12-20T10:00:00Z', aspiration: null, test_history: { versione: 2, history: BOZZA_DB.history, activities: { _v2: V2 }, answers: [] },
        report_json: { ...MOCK_REPORT, versione_test: 2, ruoli: ANNUNCIATI.map((nome, i) => ({ ...MOCK_REPORT.ruoli[i], nome })) } };
      const stesse = (a, b, msg) => assert(JSON.stringify(a) === JSON.stringify(b), `${msg}: ${a.join(', ')}`);

      await t('dal link al report: i ruoli annunciati nell\'attesa sono quelli del report e di quello salvato; nome e test precedenti sono spiegati', async () => {
        const A = await conDb({ reports: [VECCHIO], drafts: [BOZZA_DB] });
        let libera; const fermo = new Promise((ok) => { libera = ok; });
        await A.page.route('**/api/claude', async (rt) => { await fermo; await rt.fallback(); });
        await A.page.goto(`${BASE}/report.html?draft=${DID}`);
        await A.page.waitForFunction(() => /Memo/.test(document.getElementById('loading-contesto').textContent), null, { timeout: 8000 });
        const attesa = await A.page.locator('#loading-contesto').innerText();
        assert(attesa.includes('Product Manager, Brand manager e Business developer. Li ritrovi uguali nel report.'), attesa);
        assert(/tengo conto anche del test che avevi già fatto con questo account/.test(attesa), attesa);
        assert(/Nel test hai scritto Verifica\. Nel report uso Memo/.test(attesa), attesa);
        assert(/circa due minuti/.test(await A.page.locator('#loading-text').textContent()), 'attesa senza una durata onesta');
        await noOverflow(A.page, 'attesa');
        await A.page.screenshot({ path: SHOTS + '/riapertura-01-attesa.png' });
        libera(); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'ruoli a schermo');
        const nota = await A.page.locator('#report-contesto').innerText();
        assert(/Report del test rapido, scritto il .+ per Memo/.test(nota) && /vengono solo da questo test/.test(nota) && /avevi scritto Verifica/.test(nota), nota);
        await A.page.waitForURL('**/report.html?id=*', { timeout: 8000 });
        await A.page.waitForTimeout(300);
        const db = await A.db(); const salvato = db.reports.find((x) => x.id !== 'r-vecchio');
        stesse(salvato.report_json.ruoli.map((x) => x.nome), ANNUNCIATI, 'ruoli salvati');
        assert(salvato.test_history.bozza === DID && salvato.test_history.contesto.precedenti === 1, 'contesto non salvato: ' + JSON.stringify(salvato.test_history.contesto));
        assert(db.report_drafts.length === 0, 'bozza non consumata');
        assert(db.profiles[0].nome === 'Memo', 'il nome del profilo è stato cambiato in ' + db.profiles[0].nome);
        const richiesta = A.apiLog.find((a) => a.body.fase === 'report_v2').body.messages[0].content;
        assert(richiesta.includes('Nome: Memo') && richiesta.includes('"Verifica"'), 'nome sbagliato nella richiesta');
        await noOverflow(A.page, 'report');
        await A.page.screenshot({ path: SHOTS + '/riapertura-02-provenienza.png' });

        await A.page.reload(); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'dopo la ricarica');
        assert(/avevi scritto Verifica/.test(await A.page.locator('#report-contesto').innerText()), 'provenienza persa con la ricarica');
        await A.page.goto(`${BASE}/report.html?draft=${DID}`); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'riaprendo il link già usato');
        assert(!(await A.page.locator('#report-avviso').isVisible()), 'è proprio il suo report: niente avviso');
        await A.page.goto(`${BASE}/report.html`); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'senza parametri');
        await A.sano('riaperture');
        assert(A.chiamate() === 1 && (await A.db()).reports.length === 2, `report riscritto: ${A.chiamate()} chiamate`);
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('link con bozza già consumata e report salvato prima di questa versione: si apre il più recente, con un avviso; poi anche senza parametri', async () => {
        const A = await conDb({ reports: [VECCHIO, RECENTE] });
        await A.page.goto(`${BASE}/report.html?draft=${DID}`); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'ruoli');
        const avviso = await A.page.locator('#report-avviso').innerText();
        assert(/non è più attivo/.test(avviso) && /20 dicembre 2026/.test(avviso) && /Storico/.test(avviso), avviso);
        await A.page.waitForFunction(() => /può tenere conto anche del test/.test(document.getElementById('report-contesto').textContent), null, { timeout: 5000 });
        await A.page.screenshot({ path: SHOTS + '/riapertura-03-link-usato.png' });
        assert(await A.page.evaluate(() => localStorage.getItem('rf_history')) === null, 'la bozza vuota è finita nel browser');
        for (const url of ['report.html', 'report.html?draft=non-valida']) { await A.page.goto(`${BASE}/${url}`); await A.pronto(); stesse(await A.ruoli(), ANNUNCIATI, url); await A.sano(url); }
        assert(A.chiamate() === 0, 'ha chiamato l\'AI');
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('browser già rovinato dal vecchio errore ("null" al posto del test): report.html riapre l\'ultimo report', async () => {
        const A = await conDb({ reports: [RECENTE] });
        await A.page.goto(BASE + '/index.html');
        await A.page.evaluate(() => { localStorage.setItem('rf_history', 'null'); localStorage.setItem('rf_activities', '{}'); localStorage.removeItem('rf_report_saved'); });
        await A.page.goto(BASE + '/report.html'); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'ruoli'); await A.sano('ripristino');
        await A.ctx.close();
      });
      await t('dallo Storico si riapre proprio il report scelto, con la sua data e la spiegazione che è di un altro test', async () => {
        const A = await conDb({ reports: [VECCHIO, RECENTE] });
        await A.page.goto(BASE + '/storico.html');
        await A.page.locator('.st-card', { hasText: 'Data Storyteller' }).click();
        await A.page.waitForURL('**/report.html?id=r-vecchio'); await A.pronto();
        stesse(await A.ruoli(), ['Data Storyteller', 'Content Strategist', 'Operations & Process Analyst'], 'ruoli');
        assert(/Report del test classico, scritto il 5 ottobre 2026/.test(await A.page.locator('#report-contesto').innerText()), 'provenienza');
        await A.page.reload(); await A.pronto(); await A.sano('storico');
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });
      await t('sessione attiva senza report, report inesistente, database che non risponde: spiegazione chiara e strada per lo Storico', async () => {
        const A = await conDb();
        await A.page.goto(`${BASE}/report.html?draft=${DID}`);
        await A.page.waitForSelector('#no-test:not(.hidden)');
        assert(/Non hai ancora/.test(await A.sano('nessun report')), 'manca la spiegazione');
        await A.page.goto(BASE + '/report.html?id=r-altro');
        await A.page.waitForSelector('#loading-azioni:not(.hidden)');
        assert(/Storico/.test(await A.page.locator('#loading-text').textContent()) && !(await A.page.locator('#loading-riprova').isVisible()), 'report inesistente');
        await A.ctx.close();
        const B = await conDb({ guasto: true });
        await B.page.goto(BASE + '/report.html');
        await B.page.waitForSelector('#loading-azioni:not(.hidden)');
        await B.sano('guasto');
        assert(await B.page.locator('#loading-riprova').isVisible() && await B.page.locator('#loading-storico').getAttribute('href') === 'storico.html', 'mancano le azioni');
        await B.page.screenshot({ path: SHOTS + '/riapertura-04-guasto.png' });
        await B.ctx.close();
      });
      await t('attesa lunga: i messaggi restano veri oltre i 90 secondi e oltre i due minuti; poi il report arriva', async () => {
        const A = await conDb({ drafts: [BOZZA_DB] });
        let libera; const fermo = new Promise((ok) => { libera = ok; });
        await A.page.route('**/api/claude', async (rt) => { await fermo; await rt.fallback(); });
        await A.page.clock.install();
        await A.page.goto(`${BASE}/report.html?draft=${DID}`);
        await A.page.waitForFunction(() => /Li ritrovi uguali/.test(document.getElementById('loading-contesto').textContent));
        const visti = [];
        for (const [avanti, atteso, tempo] of [[45, /arriva tutto insieme/, /^4\d s$/], [55, /Due minuti sono normali/, /^1 min 4\d s$/], [30, /Due minuti sono normali/, /^2 min 1\d s$/], [40, /più del solito/, /^2 min 5\d s$/], [50, /potrai riprovare/, /^3 min 4\d s$/]]) {
          await A.page.clock.fastForward(avanti * 1000);
          const [testo, passato] = [await A.page.locator('#loading-text').textContent(), await A.page.locator('#loading-elapsed').textContent()];
          visti.push(`${passato}: ${testo}`);
          assert(atteso.test(testo) && tempo.test(passato), visti.join(' / '));
        }
        libera(); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'ruoli');
        await A.ctx.close();
      });
      await t('il server va oltre il suo limite (pagina 504): messaggio chiaro, "Riprova" scrive il report con la stessa bozza', async () => {
        const A = await conDb({ drafts: [BOZZA_DB] });
        let guasti = 1;
        await A.page.route('**/api/claude', (rt) => (guasti-- > 0 ? rt.fulfill({ status: 504, contentType: 'text/plain', body: 'FUNCTION_INVOCATION_TIMEOUT' }) : rt.fallback()));
        await A.page.goto(`${BASE}/report.html?draft=${DID}`);
        await A.page.waitForSelector('#loading-riprova:not(.hidden)');
        assert(/Il test è salvato/.test(await A.sano('504')), 'messaggio');
        assert((await A.db()).report_drafts.length === 1, 'bozza persa');
        await A.page.click('#loading-riprova'); await A.pronto();
        stesse(await A.ruoli(), ANNUNCIATI, 'ruoli');
        await A.ctx.close();
      });
      await t('schermate di esempio (?prova=): solo sulle anteprime, senza accesso, AI o database; sul sito ufficiale non esistono', async () => {
        const A = await newPage(browser);
        for (const [caso, atteso] of [['attesa&da=100', /Due minuti sono normali[\s\S]+Li ritrovi uguali/], ['solo', /vengono tutti da questo test/], ['cumulativo', /Il racconto invece tiene conto anche dei 2 test[\s\S]+avevi scritto Verifica/], ['classico', /riguarda tutto il tuo profilo[\s\S]+Data Storyteller/], ['link-usato', /non è più attivo/], ['errore', /puoi riprovare senza rifarlo/]]) {
          await A.page.goto(`${BASE}/report.html?prova=${caso}`);
          await A.page.waitForFunction((re) => new RegExp(re).test(document.body.innerText), atteso.source, { timeout: 5000 });
          await noOverflow(A.page, caso);
          assert(!/[\u2012-\u2015]/.test(await A.page.locator('body').innerText()), 'trattino lungo in ' + caso);
          await A.page.screenshot({ path: `${SHOTS}/prova-${caso.split('&')[0]}.png` });
        }
        assert(A.apiLog.length === 0 && (await A.page.evaluate(() => window.__SBLOG)).length === 0, 'la prova non deve chiamare niente');
        assert(A.errors.length === 0, A.errors.join(' | '));
        const TIPI = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
        const UFFICIALE = 'https://role-fit-beta.vercel.app';
        await A.page.route((u) => u.origin === UFFICIALE && !/supabase\.js|_vercel/.test(u.pathname), (rt) => { const f = path.join(ROOT, new URL(rt.request().url()).pathname); return fs.existsSync(f) ? rt.fulfill({ contentType: TIPI[path.extname(f)] || 'text/plain', body: fs.readFileSync(f) }) : rt.fulfill({ status: 404, body: '' }); });
        await A.page.goto(`${UFFICIALE}/report.html?prova=cumulativo`);
        await A.page.waitForSelector('#no-test:not(.hidden)');
        assert(!(await A.page.locator('#report-content').isVisible()), 'la prova si apre sul sito ufficiale');
        await A.ctx.close();
      });
      await t('test fatto da chi ha già l\'accesso: il primo report dice che viene da un solo test; il nome va sul profilo se mancava', async () => {
        const A = await conDb({ nome: null });
        await A.page.goto(BASE + '/index.html');
        await A.page.evaluate((b) => { localStorage.setItem('rf_history', JSON.stringify(b.history)); localStorage.setItem('rf_activities', JSON.stringify({ _v2: b.activities._v2 })); localStorage.setItem('rf_answers', JSON.stringify(b.activities._answers)); }, BOZZA_DB);
        await A.page.goto(BASE + '/report.html'); await A.pronto();
        const nota = await A.page.locator('#report-contesto').innerText();
        assert(/vengono tutti da questo test/.test(nota) && !/avevi scritto/.test(nota), nota);
        await A.page.waitForURL('**/report.html?id=*'); await A.page.waitForTimeout(300);
        assert((await A.db()).profiles[0].nome === 'Verifica', 'nome non salvato');
        await A.ctx.close();
      });
    }

    if (want('scelte')) {
      console.log('\nNessuna risposta già scelta');
      cardTurn = 0;
      // Lorenzo, 22 dicembre: all'arrivo una risposta sembrava già scelta. Si gioca tutto il
      // test con tocchi veri, lasciando il puntatore dov'è, e si controlla ogni mossa.
      // I quattro percorsi girano insieme, ognuno nel suo browser separato.
      await Promise.all([['Lampo, telefono', 'test-lampo', true], ['Lampo, computer', 'test-lampo', false], ['capitoli, telefono', 'test-v2', true], ['capitoli, computer', 'test-v2', false]].map(async ([nome, file, mobile]) => {
        await t(`nessuna risposta già scelta all'arrivo, e dopo il tocco solo quella toccata: ogni formato (${nome})`, async () => {
          const N = await newPage(browser, { mobile });
          const pg = N.page;
          const tocca = async (loc) => { await loc.scrollIntoViewIfNeeded(); if (mobile) await loc.tap(); else await loc.click(); };
          await pg.goto(`${BASE}/${file}.html`);
          await pg.waitForSelector('#v2-stage .v2-screen');
          const visti = {}; const sopra = {}; const difetti = [];
          let giro = 0;
          const arrivo = async () => {
            await pg.waitForTimeout(520); // fine dell'ingresso e delle transizioni
            const s = await statoScelte(pg);
            visti[s.formato] = (visti[s.formato] || 0) + 1;
            if (s.sotto.length) sopra[s.formato] = (sopra[s.formato] || 0) + 1;
            difettiArrivo(s).forEach((d) => difetti.push(`${s.formato} «${s.titolo.slice(0, 30)}»: ${d}`));
            return s;
          };
          // Tocca e legge subito lo stato, prima che la mossa avanzi.
          const nudo = (x) => x.replace(/^[✓\d]+/, '').slice(0, 36); // dopo il tocco compare il numero d'ordine o la spunta
          const scegli = async (loc, s) => {
            const atteso = (await loc.textContent()).trim().slice(0, 40);
            await loc.scrollIntoViewIfNeeded();
            await pg.evaluate((sel) => {
              window.__scelta = null;
              document.getElementById('v2-stage').addEventListener('click', (e) => {
                const el = e.target.closest(sel); if (!el) return;
                const n = (x) => x.textContent.trim().slice(0, 40);
                queueMicrotask(() => { window.__scelta = { accese: [...document.querySelectorAll('#v2-stage .is-on')].map(n), aria: [...document.querySelectorAll('#v2-stage [aria-pressed="true"]')].map(n) }; });
              }, { once: true });
            }, OPZIONI);
            await tocca(loc);
            const d = await pg.evaluate(() => window.__scelta);
            for (const k of ['accese', 'aria']) if (!d || d[k].length !== 1 || nudo(d[k][0]) !== nudo(atteso)) difetti.push(`${s.formato} «${s.titolo.slice(0, 30)}»: dopo il tocco su «${atteso}» ${k} = ${JSON.stringify(d && d[k])}`);
          };
          const main = () => pg.locator('#v2-stage .v2-main-btn');
          for (let i = 0; i < 90; i++) {
            if (await visible(pg, '.v2-role-card')) break;
            const s = await arrivo();
            giro++;
            const op = (sel) => pg.locator('#v2-stage ' + sel);
            if (s.formato === 'carta') await scegli(op('.v2-swipe-btn').nth(giro % 3), s);
            else if (s.formato === 'duello') await scegli(op('.v2-dil-opt').nth(giro % 2), s);
            else if (s.formato === 'cursore') await scegli([op('.v2-slider-estremo.sx'), op('.v2-slider-estremo.dx'), op('.v2-slider-meta')][giro % 3], s);
            else if (s.formato === 'settori') { await scegli(op('.v2-chip').nth(2), s); await tocca(main()); }
            else if (s.formato === 'gettoni') { while (await main().isDisabled()) await tocca(op('.v2-budget-row button[data-op="+"]:not([disabled])').first()); await tocca(main()); }
            else if (s.formato === 'testo') { if (/chiamiamo/.test(s.titolo)) { await op('.v2-input').fill('Giulia'); await tocca(main()); } else await tocca(op('.v2-link')); }
            else if (s.n && await main().count()) { // più scelte, poi "Avanti"
              await scegli(op('.v2-opt').nth(1), s);
              for (const k of [0, 2]) if (await main().isDisabled()) await tocca(op('.v2-opt').nth(k));
              await tocca(main());
            } else if (s.n) await scegli(op('.v2-opt').nth(giro % s.n), s);
            else await tocca(main());
          }
          assert(await visible(pg, '.v2-role-card'), 'risultato non raggiunto');
          const attesi = file === 'test-lampo' ? ['testo', 'elenco', 'settori', 'carta', 'duello', 'cursore', 'scena', 'scena in ordine'] : ['testo', 'elenco', 'settori', 'carta', 'scena', 'scena in ordine', 'gettoni', 'duello'];
          console.log(`      mosse viste: ${JSON.stringify(visti)}; arrivi con il puntatore già sopra una risposta: ${JSON.stringify(sopra)}`);
          assert(difetti.length === 0, `${difetti.length} difetti:\n        ` + [...new Set(difetti)].slice(0, 14).join('\n        '));
          attesi.forEach((f) => assert(visti[f], 'formato non incontrato: ' + f));
          assert(mobile || Object.values(sopra).reduce((x, y) => x + y, 0) >= 3, 'la prova vale solo se il puntatore resta sopra qualche risposta');
          assert(N.errors.length === 0, N.errors.join(' | '));
          await N.ctx.close();
        });
      }));
      await t('mouse e tastiera: passare sopra o arrivare con Tab non accende una risposta; "Indietro" riapre la mossa pulita', async () => {
        const M = await newPage(browser, { mobile: false });
        const pg = M.page;
        await pg.goto(BASE + '/test-lampo.html');
        await runV2Until(pg, () => visible(pg, '.v2-slider-estremo'), {}, 60);
        await pg.waitForTimeout(500);
        assert(!(await pg.evaluate(() => document.body.classList.contains('v2-mouse'))), 'evidenza del mouse attiva prima che il mouse si muova');
        const bordo = () => pg.locator('.v2-slider-estremo.dx').evaluate((el) => getComputedStyle(el).borderTopColor);
        const fermo = await bordo();
        await pg.locator('.v2-slider-estremo.sx').hover(); await pg.locator('.v2-slider-estremo.dx').hover(); await pg.waitForTimeout(300);
        const sopra = await bordo();
        const [r, g, b] = sopra.match(/[\d.]+/g).map(Number);
        assert(sopra !== fermo && r === g && g === b, 'il passaggio del mouse deve vedersi, in grigio: ' + sopra);
        let s = await statoScelte(pg);
        assert(!s.accese.length && !s.aria.length && s.cursore.neutro, 'il passaggio del mouse ha acceso qualcosa');
        await pg.locator('.v2-slider-estremo.sx').focus();
        s = await statoScelte(pg);
        assert(!s.accese.length && !s.aria.length, 'il focus ha acceso qualcosa');
        const quanti = () => pg.evaluate(() => { const x = JSON.parse(localStorage.getItem('rf_lampo_state')); return x.slider.map((id) => x.answers['sld:' + id].v); });
        const n = (await quanti()).length;
        await pg.keyboard.press('Enter'); await pg.waitForTimeout(700);
        const v = await quanti();
        assert(v.length === n + 1 && [0, 100].includes(v.at(-1)), 'Invio su un estremo deve scegliere quell\'estremo: ' + v);
        await pg.locator('#v2-back').click(); await pg.waitForTimeout(600);
        assert(!difettiArrivo(await statoScelte(pg)).length, 'dopo "Indietro": ' + difettiArrivo(await statoScelte(pg)));
        assert(M.errors.length === 0, M.errors.join(' | '));
        await M.ctx.close();
      });
    }

    if (want('ritorno')) {
      console.log('\nDopo il test: anteprima, link e nessun vicolo cieco');
      // Il vero js/supabase.js, con la libreria di Supabase sostituita da un finto che
      // registra cosa viene inviato: serve a vedere dove punta davvero il magic link.
      const STUB_ESM = `
        export function createClient() {
          const s = (window.__STUB = window.__STUB || { otp: [], ins: [], rpc: [] });
          return {
            auth: { getSession: async () => ({ data: { session: null } }), signInWithOtp: async (a) => { s.otp.push(a); return { error: null }; }, signOut: async () => ({}), updateUser: async () => ({ error: null }) },
            from: (t) => ({ insert: async (row) => { s.ins.push({ t, row }); return { error: null }; } }),
            rpc: async (n, a) => { s.rpc.push([n, a]); return { data: null, error: null }; },
            storage: { from: () => ({}) },
          };
        }`;
      async function paginaReale(browser, init = null) {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        if (init) await ctx.addInitScript(init.fn, init.arg);
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', e => errors.push(String(e)));
        await page.route('**/esm.sh/**', r => r.fulfill({ contentType: 'application/javascript', body: STUB_ESM }));
        await page.route('**/_vercel/insights/**', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
        await page.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
        return { ctx, page, errors };
      }
      // Un risultato vero del test rapido, calcolato dal motore.
      const Lm = await import(require('url').pathToFileURL(ROOT + '/js/lampo-engine.js').href);
      const Em = await import(require('url').pathToFileURL(ROOT + '/js/v2-engine.js').href);
      const { CARDS, DILEMMAS } = await import(require('url').pathToFileURL(ROOT + '/js/v2-items.js').href);
      function risultatoLampo() {
        const st = Lm.createLampoState({ rand: (() => { let x = 5; return () => (x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296; })() });
        for (let g = 0; g < 200; g++) {
          const p = Lm.nextLampoStep(st);
          if (p.tipo === 'reveal') break;
          const a = (v) => Lm.answerLampo(st, p.key, { ...v, ms: 2000 });
          if (p.tipo === 'intro') a({ seen: true });
          else if (p.tipo === 'nome') a({ v: 'Giulia' });
          else if (p.tipo === 'momento') a({ v: 'incerto' });
          else if (p.tipo === 'mondi') a({ v: ['Tecnologia e digitale'] });
          else if (p.tipo === 'background') a({ v: 'Nessun percorso formale specifico' });
          else if (p.tipo === 'livello') a({ v: 'junior' });
          else if (p.tipo === 'aspirazione') a({ v: '' });
          else if (p.tipo === 'card') a({ v: CARDS.find(c => c.id === p.id).asse === 'Analisi' ? 'si' : 'no' });
          else if (p.tipo === 'dilemma') a({ pick: DILEMMAS.find(d => d.id === p.id).a.asse === 'Analisi' ? 'a' : 'b' });
          else if (p.tipo === 'slider') a({ v: 20 });
          else if (p.tipo === 'scene') { const sc = Em.sceneContent(st, p.id); const o = sc.opzioni.map(x => x.id); if (sc.tipo === 'rank') a({ order: o.slice(0, 3) }); else if (sc.tipo === 'pick') a({ pick: o[0] }); else a({ first: o[0], second: o[1] }); }
        }
        return Em.buildPayload(st);
      }
      const PL = risultatoLampo();
      const salva = { fn: ([h, act]) => { localStorage.setItem('rf_history', JSON.stringify(h)); localStorage.setItem('rf_activities', JSON.stringify(act)); localStorage.setItem('rf_aspiration', ''); }, arg: [Em.syntheticHistory(PL), { _v2: PL }] };

      await t('da un\'anteprima: il cancello mostra già il risultato (3 ruoli con percentuale) e avvisa che il link porta al sito vero', async () => {
        const R = await paginaReale(browser, salva);
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('#auth-gate:not(.hidden)');
        const ruoli = await R.page.locator('#auth-preview li').allTextContents();
        assert(ruoli.length === 3, 'ruoli in anteprima: ' + ruoli.length);
        PL.risultato.ruoli.forEach((x, i) => assert(ruoli[i].includes(x.nome) && ruoli[i].includes(x.match + '%'), 'ruolo ' + i + ': ' + ruoli[i]));
        PL.risultato.ruoli.forEach((x, i) => assert(ruoli[i].includes(Em.testoFascia(x)) && x.spinte.length === 2 && x.spinte.every((k) => ruoli[i].includes(k)), 'fascia e dimensioni ' + i + ': ' + ruoli[i]));
        assert(/alla pari/.test(await R.page.locator('#auth-preview').textContent()), 'il cancello deve presentare i tre ruoli alla pari');
        assert((await R.page.locator('#auth-preview').textContent()).includes('Giulia'), 'manca il nome');
        assert(await R.page.locator('.auth-preview-riga').count() === 7, 'le sette dimensioni devono esserci tutte');
        const desc = await R.page.locator('.auth-preview-desc').allTextContents();
        assert(desc.length === 3 && desc.every((d) => d.length > 15), 'una riga su cosa fa ogni ruolo');
        const gate = await R.page.locator('#auth-gate').textContent();
        assert(!/sblocc|premium|a pagamento|solo con l.email/i.test(gate), 'linguaggio da paywall');
        assert(/Il risultato è questo, e resta tuo/.test(gate), 'manca la frase che dice che il risultato è già suo');
        assert(!(await R.page.locator('#auth-gate [style*="blur"]').count()), 'contenuto sfocato');
        const avviso = await R.page.locator('#auth-anteprima').textContent();
        assert(/versione di prova/.test(avviso) && avviso.includes('role-fit-beta.vercel.app'), 'avviso: ' + avviso);
        await R.page.screenshot({ path: SHOTS + '/ritorno-01-cancello.png', fullPage: true });
        await R.ctx.close();
      });
      await t('computer: il cancello usa due colonne (risultato a sinistra, email a destra), senza scroll orizzontale; su telefono resta una colonna', async () => {
        const R = await paginaReale(browser, salva);
        await R.page.setViewportSize({ width: 1440, height: 900 });
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('#auth-gate:not(.hidden)');
        await R.page.waitForTimeout(200);
        const anteprima = await R.page.locator('#auth-preview').boundingBox();
        const form = await R.page.locator('#auth-form').boundingBox();
        const carta = await R.page.locator('.auth-card').boundingBox();
        assert(carta.width > 850 && carta.width <= 970, 'carta larga: ' + carta.width);
        assert(form.x >= anteprima.x + anteprima.width - 2, 'la mail non sta a destra del risultato');
        assert(Math.abs((carta.x + carta.width / 2) - 720) < 8, 'carta non centrata');
        assert(!(await R.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), 'scroll orizzontale');
        await R.page.screenshot({ path: SHOTS + '/ritorno-02-cancello-desktop.png' });
        await R.page.setViewportSize({ width: 390, height: 844 });
        await R.page.waitForTimeout(200);
        const a2 = await R.page.locator('#auth-preview').boundingBox();
        const f2 = await R.page.locator('#auth-form').boundingBox();
        assert(f2.y > a2.y + a2.height - 2 && f2.x < 60, 'su telefono deve restare in colonna');
        assert(R.errors.length === 0, R.errors.join(' | '));
        await R.ctx.close();
      });
      await t('il magic link chiesto da un\'anteprima torna al sito ufficiale con l\'id della bozza; la bozza ha tutto il test', async () => {
        const R = await paginaReale(browser, salva);
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('#auth-gate:not(.hidden)');
        await R.page.fill('#auth-email', 'giulia@example.com');
        await R.page.click('#auth-btn');
        await R.page.waitForSelector('#auth-sent:not(.hidden)');
        const stub = await R.page.evaluate(() => window.__STUB);
        const bozza = stub.ins.find(x => x.t === 'report_drafts');
        assert(bozza && /^[0-9a-f-]{36}$/.test(bozza.row.id), 'bozza non creata');
        assert(bozza.row.activities._v2.formato === 'lampo' && bozza.row.activities._v2.risultato.ruoli.length === 3 && bozza.row.history.length === 2, 'bozza incompleta');
        assert(stub.otp.length === 1 && stub.otp[0].email === 'giulia@example.com');
        const dove = stub.otp[0].options.emailRedirectTo;
        assert(dove === 'https://role-fit-beta.vercel.app/report.html?draft=' + bozza.row.id, 'il link punta a: ' + dove);
        assert(!dove.includes('127.0.0.1') && !dove.includes('netlify'), 'origine non consentita nel link');
        assert(R.errors.length === 0, R.errors.join(' | '));
        await R.ctx.close();
      });
      await t('senza nessun test su questo browser: spiegazione e due strade, niente rimando muto alla home', async () => {
        const R = await paginaReale(browser);
        await R.page.goto(BASE + '/report.html');
        await R.page.waitForSelector('#no-test:not(.hidden)');
        await R.page.waitForTimeout(500);
        assert(R.page.url().endsWith('/report.html'), 'è stato rimandato altrove: ' + R.page.url());
        assert((await R.page.locator('#no-test').textContent()).includes('Non troviamo il tuo test'));
        assert((await R.page.locator('#no-test a').evaluateAll(l => l.map(a => a.getAttribute('href')))).join() === 'account.html,test-lampo.html');
        await R.page.screenshot({ path: SHOTS + '/ritorno-02-nessun-test.png' });
        await R.ctx.close();
      });
      await t('un magic link che atterra sulla home (origine non in lista) lo spiega, con le strade possibili', async () => {
        const R = await newPage(browser, { session: true });
        await R.page.goto(BASE + '/index.html#access_token=abc&refresh_token=def&type=magiclink');
        await R.page.waitForSelector('.accesso-avviso');
        const testo = await R.page.locator('.accesso-avviso').textContent();
        assert(/Accesso fatto/.test(testo) && /versione di prova/.test(testo), testo);
        assert((await R.page.locator('.accesso-avviso a').evaluateAll(l => l.map(a => a.getAttribute('href')))).join() === 'account.html,test-lampo.html');
        await R.page.screenshot({ path: SHOTS + '/ritorno-03-home-avviso.png' });
        await R.page.click('.accesso-avviso button');
        assert(await R.page.locator('.accesso-avviso').count() === 0, 'non si chiude');
        await R.page.goto(BASE + '/index.html');
        await R.page.waitForTimeout(500);
        assert(await R.page.locator('.accesso-avviso').count() === 0, 'avviso senza link di accesso');
        await R.ctx.close();
      });
      await t('link con la bozza aperto altrove (origine e browser diversi): senza sessione si chiede un nuovo link, verso il sito ufficiale e con la stessa bozza', async () => {
        const R = await paginaReale(browser);
        const id = 'aa55ea5e-5078-47a3-be6f-333fff402115';
        await R.page.goto(BASE + '/report.html?draft=' + id);
        await R.page.waitForSelector('#auth-gate:not(.hidden)');
        await R.page.fill('#auth-email', 'giulia@example.com');
        await R.page.click('#auth-btn');
        await R.page.waitForSelector('#auth-sent:not(.hidden)');
        const stub = await R.page.evaluate(() => window.__STUB);
        assert(!stub.ins.some(x => x.t === 'report_drafts'), 'non deve creare un\'altra bozza');
        assert(stub.otp[0].options.emailRedirectTo === 'https://role-fit-beta.vercel.app/report.html?draft=' + id, stub.otp[0].options.emailRedirectTo);
        await R.ctx.close();
      });
    }

    if (want('profilo')) {
      console.log('\nProfilo');
      const REP = (id, date, assi, asp, match, versione) => ({ id, created_at: date, report_json: { ...MOCK_REPORT, assi, ...(versione ? { versione_test: versione } : {}) }, aspiration: asp, aspired_role_eval: match == null ? null : { match, titolo: 'Buona compatibilità', descrizione: 'Il ruolo usa la tua curiosità.' } });
      const FULL = {
        nome: 'Giulia',
        reportsList: [
          REP('r-3', '2026-11-10T10:00:00Z', { ...ASSI, Concretezza: 42 }, 'Product Manager', 77, 2),
          REP('r-2', '2026-09-20T10:00:00Z', ASSI, 'Product Manager', 74),
          REP('r-1', '2026-07-10T10:00:00Z', { ...ASSI, Analisi: 50 }, 'product manager', 61),
        ],
        saved: [{ nome: 'Data Analyst', match: 70, nota: 'Solida base analitica', fonte: 'banco' }, { nome: 'UX Designer', fonte: 'dizionario' }],
        matches: [{ id: 'm1', role_title: 'Junior BDM', company_name: 'CBRE', match: 86, first_seen_at: '2026-09-21T10:00:00Z', last_seen_at: '2026-09-23T10:00:00Z', viewed_at: '2026-09-23T11:00:00Z' }],
      };
      await t('profilo vuoto: invito al test e profilo di esempio con 7 dimensioni', async () => {
        const P = await newPage(browser, { session: true });
        await P.page.goto(BASE + '/account.html');
        await P.page.waitForSelector('#pf-empty:not(.hidden)');
        assert(await P.page.locator('#pf-constellation.is-demo').isVisible());
        assert((await P.page.locator('#cnst-legend').textContent()).includes('Concretezza'));
        await noOverflow(P.page, 'profilo vuoto');
        assert(P.errors.length === 0, P.errors.join(' | '));
        await P.ctx.close();
      });
      await t('profilo con test di entrambe le versioni: 7 dimensioni, test vecchi segnati, nota sulla versione', async () => {
        const F = await newPage(browser, { session: true, cv: true, sb: FULL });
        await F.page.goto(BASE + '/account.html');
        await F.page.waitForSelector('#pf-aspiration:not(.hidden)');
        await F.page.waitForTimeout(500);
        assert((await F.page.locator('#hello-title').textContent()) === 'Ciao, Giulia');
        assert((await F.page.locator('#cnst-legend').textContent()).includes('Concretezza'), 'legenda senza Concretezza');
        const labels = await F.page.locator('.timeline-label').allTextContents();
        assert(labels.filter(l => l.includes('◦')).length === 2, 'test vecchi non segnati: ' + labels.join(' | '));
        assert(await F.page.locator('#cnst-versione').isVisible(), 'nota sulla versione mancante');
        await F.page.locator('.timeline-point').first().click();
        await F.page.waitForTimeout(800);
        await F.page.screenshot({ path: SHOTS + '/v2-11-profilo-timeline.png' });
        await F.page.locator('.bb-item[data-sec="storico"]').click();
        assert((await F.page.locator('#st-list').textContent()).includes('Versione precedente'), 'badge versione precedente mancante');
        assert(F.errors.length === 0, F.errors.join(' | '));
        await F.ctx.close();
      });
      await t('ruoli salvati, banco di prova, ricerche aziendali, impostazioni', async () => {
        const F = await newPage(browser, { session: true, cv: true, sb: FULL });
        F.page.on('dialog', d => d.accept());
        await F.page.goto(BASE + '/account.html#ruoli');
        await F.page.waitForTimeout(700);
        assert(await F.page.locator('#saved-list .list-item').count() === 2);
        await F.page.fill('#banco-input', 'Consulente');
        await F.page.click('#banco-btn');
        await F.page.waitForSelector('#banco-save', { timeout: 10000 });
        await F.page.click('#banco-save'); await F.page.waitForTimeout(400);
        assert((await F.page.locator('#saved-list').textContent()).includes('Consulente'));
        await F.page.locator('.bb-item[data-sec="aziende"]').click();
        assert((await F.page.locator('#matches-list').textContent()).includes('Ha aperto il tuo profilo'));
        await F.page.locator('.bb-item[data-sec="impostazioni"]').click();
        await F.page.fill('#set-nome', 'Giulia Rossi'); await F.page.click('#set-nome-btn');
        await F.page.waitForSelector('#set-nome-msg.ok');
        const [dl] = await Promise.all([F.page.waitForEvent('download'), F.page.click('#export-btn')]);
        assert(/^rolefit-dati-/.test(dl.suggestedFilename()));
        await Promise.all([F.page.waitForURL('**/index.html', { timeout: 5000 }), F.page.click('#delete-account-btn')]);
        assert(F.apiLog.some(a => a.url.endsWith('/api/account') && a.body.action === 'delete'));
        assert(F.errors.length === 0, F.errors.join(' | '));
        await F.ctx.close();
      });
      await t('dizionario: salva nel profilo (invito ad accedere se non sei loggato)', async () => {
        const G = await newPage(browser);
        await G.page.goto(BASE + '/dizionario.html?q=Data%20Analyst');
        await G.page.click('#diz-save-btn');
        await G.page.waitForSelector('#diz-save-msg a[href="account.html"]');
        await G.ctx.close();
        const H = await newPage(browser, { session: true });
        await H.page.goto(BASE + '/dizionario.html?q=Data%20Analyst');
        await H.page.click('#diz-save-btn');
        await H.page.waitForSelector('#diz-save-msg a[href="account.html#ruoli"]');
        assert(H.errors.length === 0, H.errors.join(' | '));
        await H.ctx.close();
      });
    }

    if (want('azienda')) {
      console.log('\nAziende: descrivere un ruolo');
      const UFFICIALE = 'https://role-fit-beta.vercel.app';
      // Il sito ufficiale simulato: stesse pagine del server locale, stesse API finte.
      const comeUfficiale = (page) => page.route(UFFICIALE + '/**', async (r) => {
        const u = new URL(r.request().url());
        if (u.pathname.startsWith('/api/') || u.pathname.endsWith('/supabase.js') || u.pathname.startsWith('/_vercel/')) return r.fallback();
        const res = await fetch(BASE + u.pathname + u.search);
        return r.fulfill({ status: res.status, contentType: res.headers.get('content-type') || 'text/plain', body: Buffer.from(await res.arrayBuffer()) });
      });
      const mossa = (page) => page.locator('#v2-ora').textContent();
      // Una mossa: controlla che niente sia già scelto, risponde, e misura quanto ci mette ad arrivare la successiva.
      async function rispondi(page, { ruolo = 'Account manager' } = {}) {
        const stato = await page.evaluate(() => ({
          scelti: document.querySelectorAll('#v2-stage .is-on, #v2-stage [aria-pressed="true"], #v2-stage :checked').length,
          acceso: [...document.querySelectorAll('#v2-stage .v2-main-btn')].some((b) => !b.disabled),
          tipo: document.querySelector('#az-ruolo') ? 'ruolo' : document.querySelector('#az-anteprima') ? 'anteprima' : document.querySelector('.v2-budget') ? 'gettoni' : document.querySelector('.v2-conta') ? 'multi'
            : document.querySelector('.v2-dil-opt') ? 'duello' : document.querySelector('.v2-range') ? 'cursore' : document.querySelector('#az-settori') ? 'settore' : document.querySelector('.v2-opt') ? 'scelta' : document.querySelector('#az-fine') ? 'fine' : 'intro',
          testo: document.querySelector('#v2-stage').innerText,
        }));
        if (stato.tipo === 'fine') return stato;
        const prima = await page.evaluate(() => { const s = document.querySelector('.v2-screen'); s.dataset.vecchia = '1'; return document.querySelector('#v2-ora').textContent; });
        const btn = page.locator('#v2-stage .v2-main-btn').first();
        if (stato.tipo === 'ruolo') { await page.fill('#az-ruolo', ruolo); await page.click('.v2-chip[data-id="esperto"]'); await btn.click(); }
        else if (stato.tipo === 'gettoni') { for (const k of [0, 1, 2]) for (let i = 0; i < 4; i++) { const piu = page.locator('.v2-budget-row').nth(k).locator('[data-op="+"]'); if (await piu.isEnabled()) await piu.click(); } await btn.click(); }
        else if (stato.tipo === 'multi') { await page.locator('.v2-opt').nth(1).click(); await btn.click(); }
        else if (stato.tipo === 'duello') await page.locator('.v2-dil-opt').first().click();
        else if (stato.tipo === 'cursore') await page.locator('.v2-slider-estremo').first().click();
        else if (stato.tipo === 'settore') await page.locator('#az-settori .v2-chip', { hasText: 'Finanza' }).click();
        else if (stato.tipo === 'scelta') await page.locator('.v2-opt').first().click();
        else await btn.click();
        const t0 = Date.now();
        await page.waitForFunction(() => !document.querySelector('.v2-screen[data-vecchia]'), null, { timeout: 5000 });
        return { ...stato, prima, attesa: Date.now() - t0 };
      }
      async function finoA(page, tipo, opz) {
        const viste = [];
        for (let i = 0; i < 30; i++) {
          if (tipo !== 'fine' && await page.locator({ anteprima: '#az-anteprima', gettoni: '.v2-budget', scena: '.v2-scene-titolo' }[tipo]).count()) return viste;
          const m = await rispondi(page, opz);
          viste.push(m);
          if (m.tipo === 'fine') return viste;
        }
        throw new Error('percorso senza fine');
      }

      await t('anteprima, telefono: 22 mosse senza niente di già scelto e senza attese anche se l\'AI non risponde mai; report completo, niente salvato', async () => {
        const A = await newPage(browser);
        await A.page.route('**/api/claude', (r) => { A.apiLog.push({ url: r.request().url(), body: JSON.parse(r.request().postData()) }); /* mai una risposta */ });
        await A.page.goto(BASE + '/test-azienda.html');
        assert(await visible(A.page, '#az-prova'), 'manca l\'avviso di versione di prova');
        const viste = await finoA(A.page, 'fine');
        const mosse = viste.filter((v) => /^Mossa/.test(v.prima || ''));
        assert(mosse.length === 22, 'mosse: ' + mosse.length);
        mosse.forEach((m, i) => assert(m.prima === `Mossa ${i + 1} di circa 22`, m.prima));
        viste.forEach((v) => assert(v.scelti === 0, `già scelto in ${v.prima || v.tipo}`));
        mosse.filter((v) => ['ruolo', 'gettoni', 'multi', 'cursore'].includes(v.tipo)).forEach((v) => assert(!v.acceso, 'pulsante già acceso: ' + v.prima));
        const lenta = Math.max(...mosse.map((m) => m.attesa));
        assert(lenta < 1500, `una mossa ha fatto aspettare ${lenta} ms`);
        const iAnteprima = viste.findIndex((v) => v.tipo === 'anteprima');
        assert(iAnteprima > 15 && iAnteprima < viste.length - 5, 'anteprima fuori posto: ' + iAnteprima);
        viste.slice(0, -1).forEach((v) => assert(!/La vostra email|Nome dell'azienda\n/.test(v.testo), 'dati chiesti prima della fine: ' + v.prima));
        viste.forEach((v) => assert(!/[\u2012-\u2015]/.test(v.testo), 'trattino lungo: ' + v.prima));
        assert(viste[viste.length - 1].testo.includes('Conta molto'), 'profilo non mostrato prima dei dati');
        await noOverflow(A.page, 'fine test azienda');
        assert(await A.page.locator('.az-form').count() === 0, 'l\'anteprima chiede dati');
        await A.page.click('#az-barra-azioni .v2-main-btn');
        await A.page.waitForURL('**/risultati-azienda.html?locale=1');
        await A.page.waitForSelector('#metodo');
        for (const id of ['in-breve', 'match', 'dimensioni', 'rischi', 'domande', 'realta', 'metodo']) assert(await visible(A.page, '#' + id), id);
        assert(await A.page.locator('.az-domande li').count() >= 6, 'poche domande');
        assert(await A.page.locator('.az-vicini li').count() === 3, 'ruoli vicini');
        assert(await A.page.locator('.az-indispensabili li').count() <= 3, 'troppi indispensabili');
        assert(await A.page.locator('#dimensioni .az-dim-numero').count() === 7, 'dimensioni');
        assert((await A.page.locator('#az-nota-locale').textContent()).includes('solo in questo browser'), 'nota locale');
        assert(!(await A.page.locator('body').innerText()).match(/[\u2012-\u2015]|undefined|\[object/), 'testo sporco nel report');
        await noOverflow(A.page, 'report azienda');
        await A.page.screenshot({ path: SHOTS + '/az-report-telefono.png', fullPage: true });
        assert(!A.apiLog.some((x) => x.url.endsWith('/api/azienda')), 'l\'anteprima ha chiamato il salvataggio');
        const esito = await A.page.getAttribute('#az-esito', 'data-esito');
        const schede = await A.page.locator('.az-match > li').count();
        assert(esito === 'nessuno' ? schede === 0 : ['forte', 'rosa'].includes(esito) && schede >= 1 && schede <= 3, `esito ${esito}, schede ${schede}`);
        assert(/Compatibilità/.test(await A.page.locator('.az-legenda').innerText()) && /Confidenza/.test(await A.page.locator('.az-legenda').innerText()), 'i due numeri non sono spiegati');
        assert(/Perché non gli altri|Che cosa li ferma/i.test(await A.page.locator('#az-non-altri').innerText()) && await A.page.locator('#az-non-altri li').count() >= 1, 'manca il perché degli esclusi');
        for (const s of await A.page.locator('.az-match > li').all()) {
          const x = await s.evaluate((e) => ({ voto: parseInt(e.querySelector('.is-voto strong').textContent, 10), conf: parseInt(e.querySelector('.is-confidenza strong').textContent, 10), fascia: e.querySelector('.az-fascia').textContent, fermo: !!e.querySelector('.az-non-forte') }));
          const forte = /match forte/i.test(x.fascia);
          assert(forte ? x.voto >= 88 && x.conf >= 75 && !x.fermo : x.fermo, 'forte senza requisiti, o non forte senza motivo: ' + JSON.stringify(x));
        }
        assert((await A.page.locator('#az-demo').innerText()).includes('queste persone non esistono'), 'profili simulati non dichiarati');
        for (const s of await A.page.locator('.az-match > li').allInnerTexts()) assert(['Profilo simulato', 'Prove', 'Dubbi', 'Cosa manca', 'colloquio'].every((x) => s.toLowerCase().includes(x.toLowerCase())), 'scheda incompleta: ' + s.slice(0, 80));
        const aiCorpi = JSON.stringify(A.apiLog.filter((x) => x.body.fase === 'azienda_scene'));
        assert(aiCorpi.includes('Account manager') && !/Officina|example\.com/.test(aiCorpi), 'dati di troppo mandati all\'AI');
        assert(A.errors.length === 0, A.errors.join(' | '));
        await A.ctx.close();
      });

      await t('sito ufficiale, computer: scene su misura dichiarate, salvataggio delle sole risposte, report riaperto dal link', async () => {
        const B = await newPage(browser, { mobile: false });
        await comeUfficiale(B.page);
        await B.page.goto(UFFICIALE + '/test-azienda.html');
        assert(!(await visible(B.page, '#az-prova')), 'avviso di prova sul sito ufficiale');
        await finoA(B.page, 'scena', { ruolo: 'Responsabile acquisti' });
        assert((await B.page.locator('.v2-scene-titolo').textContent()) === 'Su misura regola', 'scena su misura non usata');
        assert(await visible(B.page, '#az-scena-ai'), 'manca la dichiarazione sull\'AI');
        await finoA(B.page, 'fine');
        assert((await B.page.locator('#az-uso-dati').textContent()).includes('Non mandiamo email'), 'uso dei dati');
        await B.page.fill('#az-azienda', 'Officina Prova'); await B.page.fill('#az-email', 'prova@example.com');
        await B.page.click('.az-form [type=submit]');
        await B.page.waitForURL('**/risultati-azienda.html?id=*');
        await B.page.waitForSelector('#metodo');
        const chiamate = B.apiLog.filter((x) => x.url.endsWith('/api/azienda'));
        assert(chiamate.map((x) => x.body.action).join() === 'salva_ruolo,leggi_ruolo', chiamate.map((x) => x.body.action).join());
        assert(!('report' in chiamate[0].body) && !('assi' in chiamate[0].body), 'il browser manda i numeri');
        const testo = await B.page.locator('#az-report').innerText();
        assert(testo.includes('Responsabile acquisti') && testo.includes('Officina Prova') && testo.includes('4 scene su quattro'), 'report dal link');
        assert(testo.includes('queste persone non esistono') && !/candidat/i.test(testo), 'match non dichiarati come dimostrazione');
        assert(await visible(B.page, '#az-copia'), 'manca copia link');
        assert(await B.page.evaluate(() => !localStorage.getItem('rf_azienda_lampo')), 'risposte rimaste dopo il salvataggio');
        await B.page.emulateMedia({ media: 'print' });
        const stampa = await B.page.evaluate(() => ({ menu: getComputedStyle(document.querySelector('.site-nav')).display, azioni: getComputedStyle(document.querySelector('.az-azioni')).display, sfondo: getComputedStyle(document.body).backgroundColor }));
        assert(stampa.menu === 'none' && stampa.azioni === 'none' && stampa.sfondo === 'rgb(255, 255, 255)', JSON.stringify(stampa));
        assert(B.errors.length === 0, B.errors.join(' | '));
        await B.ctx.close();
      });

      await t('salvataggio non riuscito: le risposte restano, si riprova o si apre il report solo sul dispositivo', async () => {
        const C = await newPage(browser);
        await comeUfficiale(C.page);
        C.counters.salvaRotto = 2;
        await C.page.goto(UFFICIALE + '/test-azienda.html');
        await finoA(C.page, 'fine');
        await C.page.fill('#az-azienda', 'Officina Prova'); await C.page.fill('#az-email', 'prova');
        await C.page.click('.az-form [type=submit]');
        await C.page.waitForSelector('.az-errore button');
        assert((await C.page.locator('.az-form [type=submit]').textContent()) === 'Riprova', 'manca riprova');
        await C.page.click('.az-form [type=submit]');
        await C.page.waitForFunction(() => document.querySelector('.az-errore button') && document.querySelector('.az-form [type=submit]').textContent === 'Riprova');
        await C.page.click('.az-errore button');
        await C.page.waitForURL('**/risultati-azienda.html?locale=1');
        await C.page.waitForSelector('#domande');
        await C.ctx.close();
      });

      await t('indietro, ricarica e ripresa: stessa mossa, stessa scena, niente di già scelto', async () => {
        const D = await newPage(browser, { aiFail: true });
        await D.page.goto(BASE + '/test-azienda.html');
        await finoA(D.page, 'scena');
        const scena = await D.page.locator('#v2-stage').innerText();
        await D.page.reload(); await D.page.waitForSelector('.v2-scene-titolo');
        assert((await D.page.locator('#v2-stage').innerText()) === scena, 'la scena è cambiata ricaricando');
        assert((await D.page.locator('#v2-toast').textContent()).includes('riprendiamo'), 'avviso di ripresa');
        await rispondi(D.page);
        assert((await mossa(D.page)) === 'Mossa 14 di circa 22', await mossa(D.page));
        await D.page.click('#v2-back'); await D.page.waitForTimeout(200);
        assert((await mossa(D.page)) === 'Mossa 13 di circa 22', 'indietro');
        assert(await D.page.locator('#v2-stage .is-on, #v2-stage [aria-pressed="true"]').count() === 0, 'risposta di prima ancora accesa');
        await D.ctx.close();
      });

      await t('anteprima del profilo: si può dire "Non del tutto", spostare le dimensioni e vedere subito l\'effetto', async () => {
        const E = await newPage(browser);
        await E.page.goto(BASE + '/test-azienda.html');
        await finoA(E.page, 'anteprima');
        assert((await E.page.locator('#az-anteprima .az-gruppo').count()) === 3, 'tre gruppi');
        assert((await E.page.locator('#az-anteprima .az-dimensioni li').count()) === 7, 'sette dimensioni');
        await E.page.click('#az-correggi');
        assert(await E.page.locator('#az-correzione li').count() === 7, 'correzione: sette dimensioni');
        assert(await E.page.locator('#az-barra-azioni .v2-main-btn').isDisabled(), 'conferma senza correzioni');
        const effetto = await E.page.locator('#az-effetto').innerText();
        // Si alza una dimensione che non è già in "molto"; prima si fa posto, perché sono tre al massimo.
        const gruppi = await E.page.locator('#az-correzione li').evaluateAll((l) => l.map((x) => [x.dataset.asse, x.querySelector('.az-tre-btn.is-on').dataset.v]));
        const su = gruppi.find(([, v]) => v !== 'molto')[0];
        const giu = gruppi.find(([, v]) => v === 'molto')?.[0];
        if (giu) await E.page.click(`[data-asse="${giu}"] [data-v="conta"]`);
        await E.page.click(`[data-asse="${su}"] [data-v="molto"]`);
        assert(/^da \d+ a \d+$/.test(await E.page.locator(`[data-asse="${su}"] .az-dim-numero`).innerText()), 'effetto sul numero');
        assert((await E.page.locator('#az-effetto').innerText()) !== effetto, 'la sintesi non cambia');
        await E.page.click('#az-barra-azioni .v2-main-btn');
        await E.page.waitForTimeout(200);
        assert((await mossa(E.page)) === 'Mossa 18 di circa 22', await mossa(E.page));
        const a = await E.page.evaluate(() => JSON.parse(localStorage.getItem('rf_azienda_lampo')).answers.anteprima);
        assert(a.v === 'no' && a.sposta[su] === 'molto', JSON.stringify(a));
        await E.ctx.close();
      });

      await t('percorso HDI su telefono piccolo: Indietro e Avanti sempre in vista, gettoni fermi, titolo intatto, match e ruoli del campo giusto', async () => {
        const H = await newPage(browser);
        await H.page.setViewportSize({ width: 360, height: 640 });
        await H.page.goto(BASE + '/test-azienda.html');
        const titolo = 'Specialista junior pianificazione commerciale \u2013 rete agenzie';
        const inVista = (sel) => H.page.evaluate((s) => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; }, sel);
        assert(await inVista('#az-barra-azioni .v2-main-btn'), 'Cominciamo fuori schermo');
        for (let i = 0; i < 30; i++) {
          const passo = await H.page.evaluate(() => document.body.dataset.passo);
          if (passo !== 'intro') assert(await inVista('#v2-back'), 'Indietro non visibile: ' + passo);
          if (['ruolo', 'gettoni', 'anteprima', 'team', 'multi', 'cursore', 'fine'].includes(passo)) assert(await inVista('#az-barra-azioni .v2-main-btn'), 'Avanti sotto la piega: ' + passo);
          if (passo === 'fine') break;
          if (passo === 'gettoni') {
            const riga = () => H.page.evaluate(() => [...document.querySelectorAll('.v2-budget-row')].map((r) => Math.round(r.getBoundingClientRect().top + scrollY)).join() + '/' + document.querySelector('.v2-tokens').offsetHeight);
            await H.page.waitForTimeout(500); // finisce l'animazione d'ingresso
            const prima = await riga();
            await H.page.locator('[data-op="+"]').first().click(); await H.page.locator('[data-op="+"]').nth(3).click();
            const dopo = await riga();
            assert(dopo === prima, `assegnando i gettoni la pagina si sposta: ${prima} → ${dopo}`);
            assert((await H.page.locator('.v2-tokens-label').innerText()) === '8 da assegnare', 'totale');
            await H.page.locator('[data-op="-"]').first().click(); await H.page.locator('[data-op="-"]').nth(3).click();
          }
          await rispondi(H.page, { ruolo: titolo });
        }
        await H.page.click('#v2-back');
        await H.page.waitForFunction(() => document.querySelector('#v2-ora').textContent.startsWith('Mossa 22 '));
        assert(await H.page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('rf_azienda_lampo')).answers).length) >= 22, 'Indietro ha perso risposte');
        await H.page.locator('.v2-opt').first().click();
        await H.page.waitForFunction(() => document.body.dataset.passo === 'fine');
        await H.page.waitForTimeout(400);
        await H.page.click('#az-barra-azioni .v2-main-btn');
        await H.page.waitForSelector('#match');
        assert((await H.page.locator('#az-report').innerText()).includes(titolo), 'titolo trasformato');
        const vicini = await H.page.locator('.az-vicini').innerText();
        assert(!/Farmacista|Logistica|Responsabile qualità/i.test(vicini), 'ruoli lontani in testa: ' + vicini);
        await noOverflow(H.page, 'report HDI');
        assert(!H.apiLog.some((x) => x.url.endsWith('/api/azienda')), 'chiamata al salvataggio');
        assert(H.errors.length === 0, H.errors.join(' | '));
        await H.ctx.close();
      });

      await t('dopo i gettoni nessun alone: a 540 px lo sfondo ha lo stesso colore da sinistra a destra, fino all\'ultima mossa', async () => {
        const K = await newPage(browser);
        await K.page.setViewportSize({ width: 540, height: 900 });
        await K.page.goto(BASE + '/test-azienda.html');
        await finoA(K.page, 'gettoni');
        // Differenza massima di colore lungo la larghezza, ai lati della costellazione.
        const scarto = async () => {
          const png = (await K.page.screenshot({ clip: { x: 0, y: 66, width: 540, height: 40 } })).toString('base64');
          return K.page.evaluate(async (b64) => {
            const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
            const c = document.createElement('canvas'); c.width = 540; c.height = 40;
            const x = c.getContext('2d'); x.drawImage(img, 0, 0, 540, 40);
            const medie = [0, 40, 80, 120, 400, 440, 480, 510].map((da) => { const d = x.getImageData(da, 0, 30, 40).data; const s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k]; return s.map((v) => v / (d.length / 4)); });
            return Math.max(...[0, 1, 2].map((k) => Math.max(...medie.map((m) => m[k])) - Math.min(...medie.map((m) => m[k]))));
          }, png);
        };
        for (let i = 0; i < 8; i++) {
          const dove = await mossa(K.page);
          if (dove === 'Fatto') break;
          await K.page.waitForTimeout(900); // finisce la dissolvenza
          if (!dove.startsWith('Mossa 22')) { const d = await scarto(); assert(d < 6, `alone in ${dove}: ${d.toFixed(1)}`); }
          assert(await K.page.evaluate(() => [...document.querySelectorAll('.v2-layer')].filter((l) => getComputedStyle(l).visibility === 'visible').length) === 1, 'strato di prima ancora visibile: ' + dove);
          await rispondi(K.page);
        }
        await K.ctx.close();
      });

      await t('candidati non raggiungibili: il vecchio indirizzo del profilo e i vecchi link non chiedono né mostrano candidati', async () => {
        const F = await newPage(browser);
        const id = '44444444-4444-4444-8444-444444444444';
        await F.page.goto(`${BASE}/candidato-azienda.html?job_id=${id}&user_id=11111111-1111-4111-8111-111111111111`);
        assert((await F.page.locator('main').innerText()).includes('non è disponibile'), 'pagina candidato');
        assert(F.apiLog.length === 0, 'la pagina candidato chiama il server');
        F.counters.ruolo = { ruolo: 'Junior BDM', azienda: 'Officina Prova', creato: null, report: { sintesi: 'Una persona che ascolta.', assi: ASSI } };
        await F.page.goto(`${BASE}/risultati-azienda.html?id=${id}`);
        await F.page.waitForSelector('#in-breve');
        const testo = await F.page.locator('#az-report').innerText();
        assert(testo.includes('Una persona che ascolta.') && testo.includes('Il confronto con i candidati non è attivo') && !/Anna|@/.test(testo), 'link vecchio');
        assert(F.apiLog.map((x) => x.body.action).join() === 'leggi_ruolo', 'chiamate: ' + F.apiLog.map((x) => x.body.action).join());
        F.counters.ruolo = null;
        await F.page.goto(`${BASE}/risultati-azienda.html?id=x`);
        await F.page.waitForSelector('#az-errore');
        await F.ctx.close();
      });

      await t('dalla pagina aziende si arriva al test; solo tastiera: campi con etichetta, duello con le frecce, focus visibile', async () => {
        const G = await newPage(browser, { mobile: false });
        await G.page.goto(BASE + '/come-funziona.html');
        await G.page.click('#per-le-aziende .btn'); await G.page.waitForURL('**/azienda.html');
        await G.page.locator('main .btn--primary').first().click(); await G.page.waitForURL('**/test-azienda.html');
        const tab = async (sel) => { for (let i = 0; i < 25; i++) { await G.page.keyboard.press('Tab'); if (await G.page.evaluate((x) => document.activeElement.matches(x), sel)) return; } throw new Error('non raggiungibile da tastiera: ' + sel); };
        await tab('.v2-main-btn'); await G.page.keyboard.press('Enter'); await G.page.waitForSelector('#az-ruolo');
        assert(await G.page.evaluate(() => document.querySelector('#az-ruolo').labels.length === 1), 'campo senza etichetta');
        await tab('#az-ruolo'); await G.page.keyboard.type('Magazziniere');
        await tab('.v2-chip'); await G.page.keyboard.press('Space');
        await tab('.v2-main-btn'); await G.page.keyboard.press('Enter');
        for (let i = 0; i < 4; i++) { await G.page.waitForFunction((n) => document.querySelector('#v2-ora').textContent.startsWith(`Mossa ${n} `), i + 2); await tab(i === 1 ? '.v2-chip' : '.v2-opt'); const c = await G.page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); assert(c !== 'none', 'focus non visibile'); await G.page.keyboard.press('Enter'); }
        await G.page.waitForSelector('.v2-dil-opt'); await G.page.keyboard.press('ArrowUp');
        await G.page.waitForSelector('.v2-range');
        await tab('.v2-range'); await G.page.keyboard.press('ArrowRight'); await G.page.keyboard.press('Enter');
        await G.page.waitForFunction(() => document.querySelector('#v2-ora').textContent.startsWith('Mossa 8 '));
        const senzaNome = await G.page.evaluate(() => [...document.querySelectorAll('button, a, input')].filter((e) => e.offsetParent && !(e.textContent.trim() || e.getAttribute('aria-label') || e.labels?.length)).length);
        assert(senzaNome === 0, 'controlli senza nome');
        assert(G.errors.length === 0, G.errors.join(' | '));
        await G.ctx.close();
      });
    }
  } finally {
    await browser.close();
    server.kill();
  }
  console.log(`\n${pass} superati, ${fail} falliti${fail ? ': ' + failures.join('; ') : ''}`);
  console.log('Screenshot in ' + SHOTS);
  process.exit(fail ? 1 : 0);
})();
