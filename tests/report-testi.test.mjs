// Testi di attesa e provenienza del report: node tests/report-testi.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { messaggioAttesa, tempoTrascorso, righeAttesa, infoReport, descriviReport, avvisoLinkUsato } from '../js/report-testi.js';
import { buildReportRequest } from '../js/v2-engine.js';

let ok = 0, ko = 0;
const t = (nome, fn) => { try { fn(); ok++; console.log('  ✓', nome); } catch (e) { ko++; console.log('  ✗', nome, '\n    ', e.message); } };
const LUNGHI = /[\u2012-\u2015]/;

console.log('\nAttesa e provenienza del report');
t('attesa: a ogni secondo una frase vera, mai la vecchia promessa dei 90 secondi', () => {
  const frasi = new Set();
  for (let s = 0; s <= 400; s++) frasi.add(messaggioAttesa(s));
  assert.equal(frasi.size, 5);
  for (const f of frasi) assert.ok(!/90|30 e|un minuto|quasi/i.test(f) && !LUNGHI.test(f), f);
  assert.match(messaggioAttesa(0), /circa due minuti/);
  assert.match(messaggioAttesa(120), /Due minuti sono normali/);
  assert.match(messaggioAttesa(180), /più del solito/);
  assert.equal(tempoTrascorso(59.9), '59 s');
  assert.equal(tempoTrascorso(125), '2 min 5 s');
});
t('i limiti di tempo reggono la durata vera: server oltre i due minuti, browser poco sopra il server', () => {
  const num = (f, re) => Number(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').match(re)[1]);
  const server = num('api/claude.js', /export const maxDuration = (\d+)/);
  assert.ok(server >= 180 && server <= 300, `server ${server}`);
  assert.ok(num('api/cv.js', /export const maxDuration = (\d+)/) >= 180);
  const browser = num('js/report.js', /GENERATE_TIMEOUT_MS = (\d+)/) / 1000;
  assert.ok(browser > server && browser <= server + 30, `browser ${browser}`);
});
t('attesa: i ruoli vengono dal test, i test precedenti entrano solo nel racconto, il nome diverso è spiegato', () => {
  const r = righeAttesa({ ruoli: ['A', 'B', 'C'], precedenti: 2, nomeTest: 'Verifica', nomeProfilo: 'Memo' }).join(' ');
  assert.match(r, /A, B e C\. Li ritrovi uguali nel report/);
  assert.match(r, /Nel racconto tengo conto anche dei 2 test/);
  assert.match(r, /hai scritto Verifica\. Nel report uso Memo/);
  assert.equal(righeAttesa({ ruoli: ['A'], nomeTest: 'memo ', nomeProfilo: 'Memo' }).length, 1);
  assert.deepEqual(righeAttesa({}), []);
});
const riga = (extra = {}, contesto) => ({ created_at: '2026-12-22T10:00:00Z', report_json: { versione_test: 2 }, test_history: { activities: { _v2: { formato: 'lampo' } }, ...(contesto ? { contesto } : {}), ...extra } });
t('report: esito di un solo test, racconto con i test precedenti, profilo intero (classico), versione con il CV', () => {
  const testo = (r) => { const d = descriviReport(infoReport(r)); return [d.titolo, ...d.righe].join(' '); };
  const solo = testo(riga({}, { nome: 'Memo', nome_test: 'Memo', precedenti: 0 }));
  assert.match(solo, /Report del test rapido, scritto il 22 dicembre 2026 per Memo/);
  assert.match(solo, /vengono tutti da questo test/);
  const piu = testo(riga({}, { nome: 'Memo', nome_test: 'Verifica', precedenti: 2 }));
  assert.match(piu, /ruoli e le percentuali vengono solo da questo test\. Il racconto invece tiene conto anche dei 2 test/);
  assert.match(piu, /avevi scritto Verifica\. Qui usiamo Memo/);
  const classico = testo({ created_at: '2026-10-01', report_json: {}, test_history: { activities: {}, contesto: { nome: 'Memo', nome_test: 'Memo', precedenti: 1 } } });
  assert.match(classico, /test classico.*riguarda tutto il tuo profilo.*del test che avevi già fatto/);
  assert.match(testo(riga({ cv_used: true }, { nome: 'Memo', nome_test: '', precedenti: 3 })), /riscritta con il tuo CV\. I ruoli e le percentuali restano quelli del test/);
  for (const x of [solo, piu, classico, avvisoLinkUsato('2026-12-22')]) assert.ok(!LUNGHI.test(x), x);
});
t('report salvati prima: senza dati certi non si inventa niente', () => {
  const info = infoReport(riga());
  assert.equal(info.precedenti, null);
  assert.deepEqual(descriviReport(info).righe, []);
  assert.match(descriviReport({ ...info, precedenti: 2 }).righe[0], /può tenere conto/);
});
t('richiesta all\'AI: con un nome diverso sul profilo si usa quello del profilo', () => {
  const p = { formato: 'lampo', contesto: { nome: 'Verifica', mondi: [] }, risultato: { assi: {}, assi_confidenza: {}, prove: [], tensioni: [], ruoli: [], mismatch: [] } };
  const r = buildReportRequest(p, { nome: 'Memo' });
  assert.ok(r.includes('Nome: Memo') && r.includes('"Verifica": è la stessa persona'));
  assert.ok(buildReportRequest(p).includes('Nome: Verifica'));
  assert.ok(!buildReportRequest(p, { nome: 'verifica' }).includes('stessa persona'));
});

console.log(`\n${ok} superati, ${ko} falliti`);
process.exit(ko ? 1 : 0);
