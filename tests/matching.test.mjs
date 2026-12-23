// Il match azienda-persona: chi entra, cosa esce, spiegazioni, e la simulazione
// dei 100 × 100 (documento e profili dimostrativi aggiornati). Nessuna rete.
//   node tests/matching.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AZ from '../js/azienda-engine.js';
import * as M from '../js/match-engine.js';
import { creaCoerenza } from '../js/ruoli-funzioni.js';
import { PROFILI_SIMULATI } from '../js/profili-simulati.js';
import { ROLES } from '../js/v2-roles.js';
import { statoCompleto } from './fixtures/azienda-stato.mjs';
import { leggiAziende, MODI } from './matching/aziende-100.mjs';
import { tutto, fileProfili, persone } from './matching/simulazione.mjs';
import { documento, dati, modello } from './matching/documento.mjs';

let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const HDI = { ruolo: { testo: 'Specialista junior pianificazione commerciale \u2013 rete agenzie', livello: 'junior' }, indispensabili: { v: ['dati', 'fiducia', 'alternative'] }, allarmi: { v: ['nasconde', 'sensazione'] } };
const report = (cambi) => AZ.creaReport(statoCompleto(cambi));
const cerca = (cambi, profili = PROFILI_SIMULATI, o) => M.cercaMatch(M.ricercaDaReport(report(cambi)), profili, o);

console.log('\nMatch: privacy');
const base = PROFILI_SIMULATI[0];
// Il profilo dimostrativo più vicino alla ricerca dei test: supera la soglia, quindi si vede.
const vicino = PROFILI_SIMULATI.find((p) => p.codice === cerca().match[0].profilo.codice);
const vera = (x = {}) => ({ ...base, origine: 'utente', verificato: true, consenso: { match: true, versione: M.VERSIONE_CONSENSO, il: '2026-12-23' }, ...x });
t('una persona vera entra solo con consenso valido, account verificato e azienda verificata', () => {
  assert.equal(M.ammesso(vera(), { aziendaVerificata: true }), true);
  assert.equal(M.ammesso(vera()), false);
  for (const x of [{ consenso: null }, { consenso: { match: false, versione: 1 } }, { consenso: { match: true, versione: 0 } }, { verificato: false }, { origine: 'altro' }, { origine: undefined }]) {
    assert.equal(M.ammesso(vera(x), { aziendaVerificata: true }), false, JSON.stringify(x));
  }
  assert.equal(M.ammesso(base), true);
  assert.equal(cerca({}, [vera(), vera({ consenso: null })]).confrontati, 0);
});
t('il profilo che esce è anonimo: nome, email e CV aggiunti per errore non passano', () => {
  const sporco = vera({ assi: vicino.assi, livello: vicino.livello, ruoli: vicino.ruoli, confidenza: vicino.confidenza, mondi: vicino.mondi, nome: 'Persona Inventata', email: 'x@example.com', cv: 'testo', eta: 40 });
  const r = cerca({}, [sporco], { aziendaVerificata: true });
  assert.equal(r.match.length, 1);
  assert.ok(!/Inventata|example\.com|"cv"|"eta"|"email"|"consenso"/.test(JSON.stringify(r)));
  assert.deepEqual(Object.keys(r.match[0].profilo).sort(), ['assi', 'codice', 'livello', 'ruoli', 'simulato']);
});
t('i contatti si possono svelare solo se si sono scelti a vicenda, e mai per un profilo simulato', () => {
  const si = { aziendaVerificata: true, interesseAzienda: true, interessePersona: true };
  assert.equal(M.contattiSvelabili(vera(), si), true);
  for (const k of Object.keys(si)) assert.equal(M.contattiSvelabili(vera(), { ...si, [k]: false }), false, k);
  assert.equal(M.contattiSvelabili(base, si), false);
});
t('i profili dimostrativi sono 100, tutti diversi, tutti simulati e senza dati personali', () => {
  assert.equal(PROFILI_SIMULATI.length, 100);
  assert.equal(new Set(PROFILI_SIMULATI.map((p) => JSON.stringify(p.assi))).size, 100);
  PROFILI_SIMULATI.forEach((p) => { assert.equal(p.origine, 'simulato'); assert.deepEqual(Object.keys(p).sort(), Object.keys(base).sort()); });
  assert.ok(!/"(eta|email|cv|citta|genere|background)"|@/.test(read('js/profili-simulati.js')));
});

console.log('\nMatch: spiegazioni');
t('ogni match ha un perché, dubbi e domande con cosa ascoltare; stessi dati, stesso ordine', () => {
  const r = cerca(HDI);
  assert.deepEqual(r, cerca(HDI));
  assert.equal(r.match.length, 5);
  r.match.forEach((m, i) => {
    assert.ok(m.perche && m.dubbi.length && m.domande.length);
    m.domande.forEach((d) => assert.ok(d.domanda && d.ascolta && d.su));
    if (i) assert.ok(m.voto <= r.match[i - 1].voto);
  });
  assert.ok(!/undefined|null|NaN/.test(JSON.stringify(r.match)));
});
t('un voto alto con un indispensabile scoperto non è un match forte', () => {
  const alto = { ...vicino, assi: { ...report().assi, Relazione: 85, Metodo: 75 } };
  const scoperto = { ...alto, assi: { ...alto.assi, Metodo: M.SOGLIE.indispensabile - 1 } };
  const di = (p) => cerca({}, [p], { ordine: true }).ordine[0];
  assert.ok(!di(alto).blocchi.includes('indispensabile'));
  assert.ok(di(scoperto).voto >= M.SOGLIE.valutare && di(scoperto).blocchi.includes('indispensabile'));
  assert.notEqual(di(scoperto).fascia, 'forte');
});
t('il report di prima, senza i dati della ricerca, non rompe niente', () => {
  assert.equal(M.ricercaDaReport({ sintesi: 'x' }), null);
  assert.equal(M.ricercaDaReport(null), null);
});
t('caso HDI: i ruoli simili sono commerciali o analitici, farmacia, qualità e logistica no', () => {
  const { realta } = report({ ...HDI, 'dil:consegna': { pick: 'a' } });
  assert.ok(realta.mestiereNoto);
  const c = creaCoerenza({ titolo: HDI.ruolo.testo, funzione: 'vendite' });
  realta.vicini.forEach((x) => { assert.ok(c(x.id) >= AZ.COERENTE, x.nome); assert.ok(!['farmacista', 'responsabile-qualita', 'logistica'].includes(x.id), x.nome); });
  assert.ok(c('farmacista') < AZ.COERENTE && c('commerciale') >= AZ.COERENTE);
});

console.log('\nMatch: simulazione 100 per 100');
const aziende = leggiAziende();
t('100 aziende, 100 titoli e 100 nomi diversi, campi validi', () => {
  assert.equal(aziende.length, 100);
  for (const k of ['azienda', 'titolo']) assert.equal(new Set(aziende.map((a) => a[k].toLowerCase())).size, 100, k);
  aziende.forEach((a) => { assert.ok(a.modo in MODI, a.modo); a.veri.forEach((id) => assert.ok(ROLES.some((r) => r.id === id), id)); });
  assert.ok(new Set(aziende.map((a) => a.settore)).size >= 50);
  assert.equal(persone().length, 100);
});
const d = tutto();
t('documento, dati e profili nel repo sono quelli che il motore produce oggi', () => {
  assert.ok(read('docs/MATCHING-100.md') === documento(d), 'docs/MATCHING-100.md da rigenerare: node tests/matching/simulazione.mjs');
  assert.ok(read('docs/MODELLO-FIDUCIA.md') === modello(d), 'docs/MODELLO-FIDUCIA.md da rigenerare');
  assert.ok(read('docs/matching-100-dati.json') === dati(d), 'docs/matching-100-dati.json da rigenerare');
  assert.ok(read('js/profili-simulati.js') === fileProfili(d), 'js/profili-simulati.js da rigenerare');
});
t('il match è meglio del caso e di ogni pezzo da solo, e le fasce sono in ordine', () => {
  assert.ok(d.media.top1 > 0.15 && d.media.top3 > 0.4 && d.media.top10 > 0.7, JSON.stringify(d.media));
  assert.ok(d.media.top3 > d.solo.dimensioni.top3 && d.media.top3 > d.solo.mestiere.top3);
  assert.ok(d.perFascia.forte.affinita > d.perFascia.valutare.affinita && d.perFascia.valutare.affinita > d.perFascia.fuori.affinita);
});
t('fiducia: sui semi mai usati i match forti sono giusti almeno 3 volte su 4, più di prima, e la copertura persa è dichiarata', () => {
  const { v1 } = JSON.parse(read('tests/matching/prima.json'));
  for (const [s, prima] of [['stessi', v1.stessi], ['nuovi', v1.nuovi]]) {
    const x = d.fiducia[s];
    assert.ok(x.precisione >= 0.75 && x.precisione > prima.precisione, `${s}: ${x.precisione}`);
    assert.ok(x.copertura < prima.copertura);
    assert.ok(Math.abs(x.copertura + x.soloRosa + x.nessuno - 1) < 1e-9, 'gli esiti non coprono tutte le ricerche');
    x.voto.forEach((b, i) => { if (i) assert.ok(b.giusti < x.voto[i - 1].giusti, 'calibrazione non in ordine'); });
    ['eta', 'esperienza', 'funzione'].forEach((k) => assert.equal(x.bias[k].reduce((n, g) => n + g.persone, 0), 100, k));
  }
});
t('correzione su età ed esperienza (ferma al suo commit): sui semi tenuti da parte i divari si riducono, e la precisione scende al massimo di quanto dichiarato', () => {
  const { v2, v3 } = JSON.parse(read('tests/matching/prima.json'));
  for (const [s, t3] of [['dev', 'dev'], ['holdout', 'holdoutEta']]) {
    const [prima, dopo] = [v2.equita[s], v3.equita[t3]];
    for (const k of ['eta', 'esperienza']) {
      assert.ok(Math.abs(dopo[k].divario) < prima[k].divario / 2, `${s} ${k}: ${dopo[k].divario}`);
      assert.ok(dopo[k].b > prima[k].b && dopo[k].a >= prima[k].a, 'il divario si riduce alzando chi stava sotto, non abbassando gli altri');
      dopo[k].precisione.forEach((x) => assert.ok(x >= 0.75, `${s} ${k}: precisione di un gruppo ${x}`));
    }
    assert.ok(v3[t3].precisione >= 0.8 && v2[s].precisione - v3[t3].precisione <= 0.02, `${s}: ${v3[t3].precisione}`);
  }
});
t('correzione tra funzioni: rispetta il criterio scritto prima dell\'holdout, sui dev e sull\'holdout', () => {
  const { v3 } = JSON.parse(read('tests/matching/prima.json'));
  for (const s of ['dev', 'holdout']) {
    const [prima, dopo] = [v3.equita[s], d.equita[s]];
    assert.ok(d.fiducia[s].precisione >= v3[s].precisione, `${s}: precisione ${d.fiducia[s].precisione}`);
    for (const k of ['eta', 'esperienza']) {
      assert.ok(Math.abs(dopo[k].divario) <= Math.abs(prima[k].divario), `${s} ${k}: ${dopo[k].divario}`);
      dopo[k].precisione.forEach((x) => assert.ok(x >= 0.75, `${s} ${k}: precisione di un gruppo ${x}`));
    }
    dopo.funzioni.voci.forEach((v, i) => assert.ok(v.precisione >= prima.funzioni.voci[i].precisione - 0.02 && v.precisione >= 0.75, `${s} ${v.nome}: precisione ${v.precisione}`));
    assert.ok(dopo.funzioni.divario < prima.funzioni.divario - 0.02, `${s}: divario ${dopo.funzioni.divario}`);
    const servizi = (e) => e.funzioni.voci.find((v) => v.nome.startsWith('Negozio')).riconosciuti;
    assert.ok(servizi(dopo) > servizi(prima), 'negozio e ristorazione non migliorano');
    assert.ok(d.fiducia[s].copertura < 0.5, 'il motore continua ad astenersi in più di metà delle ricerche');
  }
  assert.ok(d.equita.senzaPreciso.funzioni.divario < v3.equita.holdout.funzioni.divario, 'senza la domanda nuova il divario non migliora');
});
t('nessun gruppo si allontana troppo da quanto dovrebbe comparire', () => {
  d.perGruppo.forEach((g) => assert.ok(Math.abs(g.match - g.vero) < 0.25, `${g.nome}: ${g.match.toFixed(2)} contro ${g.vero.toFixed(2)}`));
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
