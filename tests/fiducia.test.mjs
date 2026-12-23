// Il modello fiducia: domande senza risposte già date, titoli mai gonfiati,
// conferma della persona, confidenza a parte, astensione, report con prove e dubbi,
// misure dell'audit. Regole e soglie: docs/MODELLO-FIDUCIA.md. Nessuna rete.
//   node tests/fiducia.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../js/v2-engine.js';
import * as L from '../js/lampo-engine.js';
import * as AZ from '../js/azienda-engine.js';
import * as I from '../js/azienda-items.js';
import * as M from '../js/match-engine.js';
import { AXES, CAMPI, LIVELLI_PERSONA, MOMENTI, MOMENTI_LAVORO, MONDI } from '../js/v2-items.js';
import { creaCoerenza, livelloDalTitolo } from '../js/ruoli-funzioni.js';
import { PROFILI_SIMULATI } from '../js/profili-simulati.js';
import { statoCompleto } from './fixtures/azienda-stato.mjs';
import { audit } from './matching/audit.mjs';

let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const report = (cambi) => AZ.creaReport(statoCompleto(cambi));
const ricerca = (cambi) => M.ricercaDaReport(report(cambi));

// Un profilo che somiglia molto al ruolo dei test (Account manager), da rovinare un pezzo alla volta.
const RUOLI = [{ id: 'account-manager', nome: 'Account Manager' }, { id: 'customer-success', nome: 'Customer Success' }, { id: 'commerciale', nome: 'Commerciale' }];
const profilo = (contesto = {}, risultato = {}) => M.profiloDaRisultato({
  codice: 'P-900', origine: 'simulato',
  risultato: { assi: { ...report().assi, Relazione: 85, Metodo: 75 }, assi_confidenza: Object.fromEntries(AXES.map((k) => [k, 'alta'])), candidati: RUOLI, qualita: { livello: 'ok' }, ...risultato },
  contesto: { momento: 'conferma', mondi: ['Commercio, retail e largo consumo'], livello: 'esperto', conferma: { profilo: 'si', ruolo: 'account-manager' }, ...contesto },
});
const uno = (p, cambi) => M.cercaMatch(ricerca(cambi), [p], { ordine: true });

console.log('\nFiducia: domande nuove, senza risposte già date');
t('il livello si chiede a chi lavora già, non a chi studia, una volta sola; si può non rispondere', () => {
  for (const m of MOMENTI) {
    const st = L.createLampoState({ rand: () => 0.5 });
    E.answer(st, 'momento', { v: m.id });
    assert.equal(E.chiedeLivello(st), MOMENTI_LAVORO.includes(m.id), m.id);
    assert.equal(E.contextOf(st).livello, null, 'nessun livello prima della risposta');
    E.answer(st, 'livello', { v: '' });
    assert.equal(E.chiedeLivello(st), false);
    assert.equal(E.contextOf(st).livello, null, 'chi non risponde resta senza livello');
  }
});
t('il settore è una mossa del test aziende: senza risposta, o con una inventata, il percorso non è valido', () => {
  const s = AZ.creaStato(1);
  ['ruolo', 'funzione'].forEach((k) => AZ.rispondi(s, k, statoCompleto().answers[k]));
  AZ.rispondi(s, 'intro', { v: true });
  assert.equal(AZ.prossimaMossa(s).key, 'settore');
  assert.equal(s.answers.settore, undefined);
  const pulito = (v) => AZ.convalidaStato(JSON.parse(JSON.stringify(statoCompleto({ settore: v }))));
  assert.ok(pulito({ v: 'finanza' }));
  assert.equal(pulito({ v: 'inventato' }), null);
  assert.equal(pulito({}), null);
});
t('le due parti parlano la stessa lingua: stessi livelli, stessi campi, stessi settori', () => {
  assert.deepEqual(LIVELLI_PERSONA.map((x) => x.id), I.LIVELLI.map((x) => x.id));
  assert.deepEqual(CAMPI.map((x) => x.id), I.FUNZIONI.map((x) => x.id).filter((x) => x !== 'altro'));
  assert.deepEqual(I.SETTORI.map((x) => x.testo), [...MONDI, 'Un altro settore']);
  assert.ok(I.SETTORI.every((x) => x.id));
});
t('nelle schermate nuove nessuna risposta parte accesa', () => {
  const persona = read('js/test-v2.js');
  const azienda = read('js/test-azienda.js');
  assert.ok(!/aria-pressed': 'true'|checked: true|class: 'v2-chip is-on'/.test(persona + azienda));
});

console.log('\nFiducia: titoli mai gonfiati');
t('il livello è quello dichiarato, mai più alto; senza risposta resta un intervallo', () => {
  assert.deepEqual(profilo({ livello: 'esperto' }).livello, [1, 1]);
  assert.deepEqual(profilo({ livello: null }).livello, [1, 3]);
  assert.equal(profilo({ livello: null }).livelloDichiarato, false);
  assert.deepEqual(profilo({ momento: 'studio', livello: null }).livello, [0, 0]);
  for (const m of MOMENTI_LAVORO) for (const [n, l] of LIVELLI_PERSONA.entries()) {
    assert.ok(profilo({ momento: m, livello: l.id }).livello[0] <= n, `${m} ${l.id}`);
    const { livello, contraddizioni } = profilo({ momento: m, livello: l.id });
    assert.ok(livello[1] === n || contraddizioni.includes('livello-momento'), 'alzato senza dirlo');
  }
});
t('chi ha appena iniziato e dice di guidare altri: intervallo, contraddizione e confidenza più bassa', () => {
  const p = profilo({ momento: 'incerto', livello: 'guida' });
  assert.deepEqual([p.livello, p.contraddizioni], [[1, 3], ['livello-momento']]);
  const strano = uno(p).ordine[0];
  assert.ok(strano.confidenza < uno(profilo()).ordine[0].confidenza - 5);
  assert.ok(!/Guida altre persone|Senior/.test(JSON.stringify(M.anonimo(p))), 'il titolo più alto non si mostra');
});
t('un interesse confermato resta un interesse: il report non lo chiama esperienza né titolo', () => {
  const m = uno(profilo()).match[0];
  const x = m.prove.find((q) => q.fonte === 'dichiarato' && /account manager/i.test(q.testo));
  assert.ok(/interesse, non un'esperienza/.test(x.testo), x.testo);
  assert.match(m.profilo.livello, /lo dice la persona/);
  assert.ok(m.manca.some((q) => /titoli ed esperienze/.test(q)));
});
t('nel titolo dell\'azienda si leggono solo le parole di livello, e la scelta fatta vale di più', () => {
  assert.deepEqual(['Specialista junior acquisti', 'Senior buyer', 'Responsabile acquisti', 'Account manager', 'Cuoco capo partita'].map(livelloDalTitolo), [0, 2, 3, null, null]);
  const r = report({ ruolo: { testo: 'Venditore junior', livello: 'guida' } });
  assert.ok(r.rischi.some((x) => x.id === 'titolo-livello') && r.ricerca.contraddizioni.includes('titolo-livello'));
  assert.equal(r.ricerca.livello, 'guida');
});
t('il settore aiuta a capire il lavoro solo quando il titolo non basta, e da solo non lo dà mai per certo', () => {
  assert.equal(creaCoerenza({ titolo: 'Figura jolly', funzione: 'altro', settore: 'altro' }), null);
  const c = creaCoerenza({ titolo: 'Figura jolly', funzione: 'altro', settore: 'finanza' });
  assert.ok(c('analista-finanziario') > c('chef') && c('analista-finanziario') < AZ.COERENTE);
  const noto = { titolo: 'Account manager', funzione: 'vendite' };
  assert.equal(creaCoerenza(noto)('account-manager'), creaCoerenza({ ...noto, settore: 'difesa' })('account-manager'));
});

console.log('\nFiducia: conferma della persona');
t('la conferma si pulisce, si può cambiare e sparisce se il risultato cambia', () => {
  assert.equal(E.confermaPulita(null), null);
  assert.equal(E.confermaPulita({ profilo: 'forse', ruolo: 'astronauta', campo: 'circo' }), null);
  assert.deepEqual(E.confermaPulita({ profilo: 'si', dubbi: ['Metodo'], ruolo: 'chef', campo: 'vendite' }), { profilo: 'si', dubbi: [], ruolo: 'chef', campo: 'vendite' });
  assert.equal(profilo({ conferma: { ruolo: 'chef', campo: 'vendite' } }).conferma.campo, null, 'il lavoro non sta in quel campo: conta il lavoro');
  assert.equal(profilo({ conferma: { ruolo: 'chef', campo: 'servizi' } }).conferma.campo, 'servizi');
  assert.equal(E.confermaPulita({ profilo: 'no', dubbi: AXES }).dubbi.length, E.MAX_DUBBI);
  const st = L.createLampoState({ rand: () => 0.5 });
  E.answer(st, 'momento', { v: 'anni' });
  E.confermaProfilo(st, { profilo: 'parte', dubbi: ['Metodo'] });
  assert.deepEqual(E.contextOf(st).conferma, { profilo: 'parte', dubbi: ['Metodo'], ruolo: null, campo: null });
  L.affina(st);
  assert.equal(st.conferma, null, 'dopo «più precisione» si richiede');
  E.confermaProfilo(st, { profilo: 'si' });
  L.undoLampo(st);
  assert.equal(st.conferma, null, 'dopo «Indietro» si richiede');
});
t('correggere non cambia i numeri misurati: abbassa la fiducia nella dimensione contestata', () => {
  const si = profilo();
  const no = profilo({ conferma: { profilo: 'parte', dubbi: ['Relazione'], ruolo: 'account-manager' } });
  assert.deepEqual(no.assi, si.assi);
  assert.deepEqual([si.confidenza.Relazione, no.confidenza.Relazione], ['alta', 'bassa']);
  const m = uno(no).ordine[0];
  assert.ok(m.confidenza < uno(si).ordine[0].confidenza);
  assert.ok(uno(no).match[0].dubbi.some((x) => /Su Relazione la persona non si ritrova/.test(x)));
});
t('riconoscersi in un altro lavoro abbassa il voto e diventa il primo dubbio da chiedere', () => {
  const altro = profilo({ conferma: { profilo: 'si', ruolo: 'chef' } });
  const muto = profilo({ conferma: null });
  const voto = (p) => uno(p).ordine[0].voto;
  assert.ok(voto(altro) < voto(muto) && voto(muto) <= voto(profilo()));
  assert.ok(uno(altro).ordine[0].blocchi.includes('mestiere'));
});

console.log('\nFiducia: confidenza separata dalla compatibilità');
t('profilo pieno e coerente: match forte con confidenza alta', () => {
  const r = uno(profilo());
  assert.equal(r.esito, 'forte', JSON.stringify(r.ordine));
  assert.ok(r.match[0].voto >= M.SOGLIE.forte && r.match[0].confidenza.valore >= M.SOGLIE.confidenza);
  assert.equal(r.match[0].confidenza.fascia, 'alta');
  assert.deepEqual(r.match[0].nonForte, []);
});
t('stessa compatibilità, meno informazioni o risposte che stonano: la confidenza scende, il voto no', () => {
  const pieno = uno(profilo()).ordine[0];
  const frettoloso = uno(profilo({}, { qualita: { livello: 'attenzione' } })).ordine[0];
  const nonSiRitrova = uno(profilo({ conferma: { profilo: 'no', ruolo: 'account-manager' } })).ordine[0];
  for (const x of [frettoloso, nonSiRitrova]) {
    assert.equal(x.voto, pieno.voto);
    assert.ok(x.confidenza <= pieno.confidenza - 5, `${x.confidenza} contro ${pieno.confidenza}`);
  }
  assert.ok(uno(profilo({ livello: null, conferma: null })).ordine[0].confidenza < pieno.confidenza - 5);
});
t('le contraddizioni di chi ha compilato abbassano la confidenza di tutti i match, non il voto', () => {
  const cambi = { ruolo: { testo: 'Account manager stage', livello: 'esperto' } };
  const s = { mestiere: 90, voto: 90 };
  const p = profilo();
  const base = ricerca();
  const conf = (r) => M.confidenzaMatch(r, p, s);
  assert.deepEqual(base.contraddizioni, []);
  assert.ok(conf({ ...base, contraddizioni: ['corretto', 'incerto'] }).valore < conf(base).valore);
  assert.ok(conf({ ...base, veloci: true }).valore < conf(base).valore);
  assert.ok(conf({ ...base, contraddizioni: ['corretto'] }).motivi.some((x) => x.segno === '-' && /contraddizione/.test(x.testo)));
  assert.ok(ricerca(cambi));
  // Correggere l'anteprima in modo netto conta come contraddizione e arriva fino al match.
  assert.ok(ricerca({ anteprima: { v: 'no', sposta: { Leadership: 'molto', Relazione: 'poco' } } }).contraddizioni.includes('corretto'));
});
t('la confidenza ha i quattro pezzi dichiarati, con pesi che fanno 1', () => {
  assert.deepEqual(Object.keys(M.PESI_CONFIDENZA), ['completezza', 'coerenza', 'indispensabili', 'margine']);
  for (const p of [M.PESI, M.PESI_CONFIDENZA]) assert.ok(Math.abs(Object.values(p).reduce((a, b) => a + b, 0) - 1) < 1e-9);
  const { pezzi } = uno(profilo()).match[0].confidenza;
  Object.values(pezzi).forEach((v) => assert.ok(v >= 0 && v <= 100));
});

console.log('\nFiducia: astensione');
t('un indispensabile non provato, un allarme, un altro lavoro, troppa distanza di livello: mai un match forte', () => {
  const conRelazione = (v) => profilo({}, { assi: { ...report().assi, Relazione: v, Metodo: 75 } });
  assert.ok(uno(conRelazione(M.SOGLIE.indispensabile - 1)).ordine[0].blocchi.includes('indispensabile'));
  const casi = [
    [conRelazione(54), 'indispensabile'],
    [profilo({}, { assi: { ...report().assi, Relazione: 85, Metodo: 75, Concretezza: 30 } }), 'allarme'],
    [profilo({ conferma: { profilo: 'si', ruolo: 'chef' } }, { candidati: [{ id: 'chef', nome: 'Chef' }] }), 'mestiere'],
    [profilo({ livello: 'guida', conferma: { profilo: 'si' } }), 'livello'],
  ];
  casi.forEach(([p, id]) => {
    const r = uno(p);
    assert.ok(r.ordine[0].blocchi.includes(id), `${id}: ${r.ordine[0].blocchi}`);
    assert.notEqual(r.esito, 'forte', id);
  });
});
t('su tutte le combinazioni: forte solo sopra soglia, con indispensabili a posto e confidenza sufficiente', () => {
  let forti = 0;
  for (const f of I.FUNZIONI) for (const l of I.LIVELLI) for (const ind of [['fiducia', 'scadenze'], ['dati'], ['decide', 'avvisa']]) {
    const r = ricerca({ funzione: { v: f.id }, ruolo: { testo: 'Specialista', livello: l.id }, indispensabili: { v: ind } });
    const e = M.cercaMatch(r, PROFILI_SIMULATI, { ordine: true });
    const p = Object.fromEntries(PROFILI_SIMULATI.map((x) => [x.codice, x]));
    e.ordine.forEach((x) => {
      if (x.fascia === 'forte') {
        forti++;
        assert.ok(x.voto >= M.SOGLIE.forte && x.confidenza >= M.SOGLIE.confidenza);
        ind.map((id) => I.INDISPENSABILI.find((y) => y.id === id).asse).filter(Boolean).forEach((k) => assert.ok(p[x.codice].assi[k] >= M.SOGLIE.indispensabile));
      } else assert.ok(x.blocchi.length, 'non forte senza motivo');
      if (x.fascia === 'fuori') assert.ok(x.voto < M.SOGLIE.valutare);
    });
    e.match.forEach((x) => assert.ok(x.voto >= M.SOGLIE.valutare && ['forte', 'valutare'].includes(x.fascia.id)));
    assert.equal(e.esito, e.match.length ? (e.match[0].fascia.id === 'forte' ? 'forte' : 'rosa') : 'nessuno');
  }
  assert.ok(forti > 0, 'le combinazioni provate devono contenere anche match forti');
});
t('nessuno abbastanza vicino: nessun match dichiarato, e il motivo c\'è', () => {
  const lontano = profilo({ livello: 'junior', momento: 'incerto', conferma: { profilo: 'si', ruolo: 'chef' } }, { assi: Object.fromEntries(AXES.map((k) => [k, k === 'Creatività' ? 90 : 20])), candidati: [{ id: 'chef', nome: 'Chef' }] });
  const r = uno(lontano);
  assert.deepEqual([r.esito, r.match.length, r.nonAltri.totale], ['nessuno', 0, 1]);
  assert.equal(r.nonAltri.motivi[0].id, 'mestiere');
});

console.log('\nFiducia: report');
t('ogni scheda ha prove con la fonte, dubbi, cosa manca, domande, e il perché non è forte', () => {
  const r = M.cercaMatch(ricerca(), PROFILI_SIMULATI);
  assert.ok(r.match.length);
  r.match.forEach((m) => {
    assert.ok(m.prove.every((x) => x.testo && ['test', 'dichiarato'].includes(x.fonte)));
    assert.ok(m.dubbi.length && m.manca.length && m.domande.length && m.perche);
    assert.ok(m.manca.some((x) => /Avvisa subito/i.test(x)), 'l\'indispensabile che il test non misura va detto');
    assert.equal(m.nonForte.length === 0, m.fascia.id === 'forte');
    assert.ok(m.confidenza.motivi.length);
  });
  assert.ok(!('ordine' in r), 'la classifica intera non esce');
});
t('«perché non gli altri» conta tutti gli esclusi, uno per uno, senza dati personali', () => {
  const r = M.cercaMatch(ricerca(), PROFILI_SIMULATI);
  assert.equal(r.nonAltri.totale + r.match.length, r.confrontati);
  assert.equal(r.nonAltri.motivi.reduce((n, x) => n + x.n, 0), r.nonAltri.totale);
  r.nonAltri.vicini.forEach((x) => assert.deepEqual(Object.keys(x).sort(), ['codice', 'motivo', 'voto']));
});
t('nessuna promessa: niente «perfetto», «garantito» o «ideale» nei testi del match, e il limite è scritto', () => {
  const vista = read('js/azienda-vista.js');
  assert.ok(!/perfett|garanti|infallibil|ideale/i.test(vista + JSON.stringify(M.cercaMatch(ricerca(), PROFILI_SIMULATI))));
  assert.ok(vista.includes('Nessuno di questi numeri è la probabilità'));
  const doc = read('docs/MODELLO-FIDUCIA.md');
  for (const x of ['non è infallibile', 'Limiti', 'Validazione', String(M.SOGLIE.forte), String(M.SOGLIE.valutare), String(M.SOGLIE.confidenza), String(M.SOGLIE.indispensabile)]) assert.ok(doc.includes(x), 'manca nel documento: ' + x);
  assert.ok(!/[\u2012-\u2015]/.test(doc), 'trattino lungo nel documento');
});

console.log('\nFiducia: misure');
t('l\'audit conta bene: precisione, copertura, astensione, calibrazione e gruppi su un caso fatto a mano', () => {
  const gente = [
    { codice: 'A', eta: 24, livelloVero: 0, ruolo: 'commerciale' }, { codice: 'B', eta: 55, livelloVero: 2, ruolo: 'chef' },
    ...Array.from({ length: 10 }, (_, i) => ({ codice: `Z${i}`, eta: 35, livelloVero: 1, ruolo: 'sviluppatore-software' })),
  ];
  const vere = ['A', ...Array.from({ length: 10 }, (_, i) => `Z${i}`), 'B'].map((codice, i) => ({ codice, a: 90 - i }));
  const A = { funzione: 'vendite', livello: 'junior' };
  const resto = Array.from({ length: 10 }, (_, i) => ({ codice: `Z${i}`, voto: 40, fascia: 'fuori', confidenza: 70 }));
  const x = audit([
    { A, vere, ordine: [{ codice: 'A', voto: 90, fascia: 'forte', confidenza: 80 }, { codice: 'B', voto: 89, fascia: 'forte', confidenza: 76 }, ...resto] },
    { A, vere, ordine: [{ codice: 'B', voto: 80, fascia: 'valutare', confidenza: 70 }, { codice: 'A', voto: 79, fascia: 'valutare', confidenza: 70 }, ...resto] },
    { A, vere, ordine: [{ codice: 'A', voto: 50, fascia: 'fuori', confidenza: 70 }, { codice: 'B', voto: 49, fascia: 'fuori', confidenza: 70 }, ...resto] },
  ], gente);
  const r3 = (v) => Math.round(v * 1000) / 1000;
  assert.deepEqual([x.top1, x.top3, x.precisione, x.copertura, x.soloRosa, x.nessuno].map(r3), [0.667, 1, 0.5, 0.333, 0.333, 0.333]);
  assert.deepEqual([x.voto[0].giusti, x.confidenza[1].giusti], [0.5, 0.5]);
  const giovani = x.bias.eta[0];
  assert.deepEqual([giovani.persone, r3(giovani.riconosciuti), giovani.precisione], [1, 0.333, 1]);
  assert.deepEqual([x.bias.eta[3].precisione, x.bias.esperienza[2].precisione], [0, 0]);
  assert.equal(x.bias.funzione.find((g) => g.nome === 'Vendite e clienti').persone, 1);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
