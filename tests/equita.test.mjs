// I divari tra gruppi: l'età non entra nel motore, non ci sono quote, le regole sul
// livello hanno una ragione di merito, astensione e indispensabili restano.
// Numeri e trade-off: docs/MODELLO-FIDUCIA.md. Nessuna rete.
//   node tests/equita.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AZ from '../js/azienda-engine.js';
import * as M from '../js/match-engine.js';
import { AXES, SCENES } from '../js/v2-items.js';
import { ROLES } from '../js/v2-roles.js';
import { campoCoerente, creaCoerenza, ruoliDalTitolo, lavoriDelCampo, campiDi } from '../js/ruoli-funzioni.js';
import { matchScore } from '../js/v2-engine.js';
import { FUNZIONI } from '../js/azienda-items.js';
import { PROFILI_SIMULATI } from '../js/profili-simulati.js';
import { statoCompleto } from './fixtures/azienda-stato.mjs';
import { scomponi, divario, DUE } from './matching/equita.mjs';
import { LAVORO, VERIFICA } from './matching/titoli-reali.mjs';

let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const report = (cambi) => AZ.creaReport(statoCompleto(cambi));
const ricerca = (livello = 'esperto', cambi) => M.ricercaDaReport(report({ ruolo: { testo: 'Account manager', livello }, ...cambi }));
const risultato = (assi = {}) => ({ assi: { ...report().assi, Relazione: 85, Metodo: 75, ...assi }, assi_confidenza: Object.fromEntries(AXES.map((k) => [k, 'alta'])), candidati: [{ id: 'account-manager', nome: 'Account Manager' }, { id: 'customer-success', nome: 'Customer Success' }, { id: 'commerciale', nome: 'Commerciale' }], qualita: { livello: 'ok' } });
const profilo = (contesto = {}, assi = {}) => M.profiloDaRisultato({ codice: 'P-900', origine: 'simulato', risultato: risultato(assi), contesto: { momento: 'conferma', livello: 'esperto', conferma: { profilo: 'si', ruolo: 'account-manager' }, ...contesto } });
const uno = (p, r = ricerca()) => M.cercaMatch(r, [p], { ordine: true }).ordine[0];

console.log('\nDivari: l\'età non è un input');
t('il profilo non ha un posto per l\'età: se arriva per errore, si perde e non cambia niente', () => {
  const pulito = profilo();
  for (const extra of [{ eta: 24 }, { eta: 58 }, { nascita: '1967-01-01' }, { anni: 40, genere: 'x' }]) {
    assert.deepEqual(profilo(extra), pulito, JSON.stringify(extra));
    const r = { ...risultato(), ...extra };
    assert.deepEqual(M.profiloDaRisultato({ codice: 'P-900', origine: 'simulato', risultato: r, contesto: { momento: 'conferma', livello: 'esperto', conferma: { profilo: 'si', ruolo: 'account-manager' } }, ...extra }), pulito);
  }
});
t('anche forzando l\'età dentro i 100 profili, voti, confidenza, fasce e testi sono identici', () => {
  for (const l of ['junior', 'esperto', 'senior', 'guida']) {
    const con = (f) => M.cercaMatch(ricerca(l), PROFILI_SIMULATI.map((p, i) => ({ ...p, ...f(i) })), { ordine: true });
    const base = con(() => ({}));
    assert.deepEqual(con((i) => ({ eta: 20 + (i % 45) })), base);
    assert.deepEqual(con((i) => ({ eta: 65 - (i % 45), nascita: 1960 + i })), base);
  }
});
t('nel codice del match e nei profili non si legge nessuna età', () => {
  for (const f of ['js/match-engine.js', 'js/ruoli-funzioni.js', 'js/azienda-engine.js']) {
    const codice = read(f).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/\.(eta|age|nascita|annoNascita)\b|\b(eta|nascita)\s*[:,}]/.test(codice), f);
  }
  assert.ok(!/"(eta|nascita|anni)"/.test(read('js/profili-simulati.js')));
});

console.log('\nDivari: niente quote, niente bonus');
t('il voto di una persona dipende solo da lei e dalla ricerca: da sola o tra altre 100 è lo stesso', () => {
  const insieme = M.cercaMatch(ricerca(), PROFILI_SIMULATI, { ordine: true }).ordine;
  PROFILI_SIMULATI.forEach((p) => assert.deepEqual(uno(p), insieme.find((x) => x.codice === p.codice)));
  const senzaMeta = M.cercaMatch(ricerca(), PROFILI_SIMULATI.filter((_, i) => i % 2), { ordine: true }).ordine;
  senzaMeta.forEach((x) => assert.deepEqual(x, insieme.find((y) => y.codice === x.codice)));
});
t('la correzione non ha toccato soglie, pesi e indispensabili', () => {
  assert.deepEqual(M.SOGLIE, { forte: 88, valutare: 74, confidenza: 75, indispensabile: 55, mestiere: 60, allarme: 42 });
  assert.deepEqual(M.PESI, { dimensioni: 0.5, mestiere: 0.3, livello: 0.1, fermi: 0.1 });
  assert.deepEqual(M.PESI_CONFIDENZA, { completezza: 0.4, coerenza: 0.25, indispensabili: 0.2, margine: 0.15 });
  assert.deepEqual(M.LIVELLO, { sotto: 40, sopra: 20, salto: 2 });
});

console.log('\nDivari: livello');
t('più esperienza del richiesto pesa la metà che meno esperienza, ma pesa: il livello giusto resta il migliore', () => {
  const v = (cercato, persona) => uno(profilo({ livello: persona }), ricerca(cercato)).pezzi.livello;
  assert.deepEqual([v('esperto', 'esperto'), v('esperto', 'senior'), v('senior', 'esperto')], [100, 80, 60]);
  assert.deepEqual([v('esperto', 'guida'), v('guida', 'esperto')], [60, 20]);
});
t('due gradini in più: match forte solo se la persona ha detto che quel lavoro le interessa', () => {
  const blocchi = (conferma) => uno(profilo({ livello: 'guida', conferma })).blocchi;
  assert.ok(!blocchi({ profilo: 'si', ruolo: 'account-manager' }).includes('livello'));
  for (const c of [null, { profilo: 'si' }, { profilo: 'si', ruolo: 'chef' }]) assert.ok(blocchi(c).includes('livello'), JSON.stringify(c));
});
t('due gradini in meno: mai un match forte, nemmeno con l\'interesse dichiarato', () => {
  const x = uno(profilo(), ricerca('guida'));
  assert.ok(x.blocchi.includes('livello') && x.fascia !== 'forte');
});
t('più esperienza non scavalca niente: indispensabile scoperto, allarme o altro lavoro fermano lo stesso', () => {
  for (const [assi, id] of [[{ Metodo: M.SOGLIE.indispensabile - 1 }, 'indispensabile'], [{ Concretezza: 30 }, 'allarme']]) {
    const x = uno(profilo({ livello: 'senior' }, assi));
    assert.ok(x.blocchi.includes(id) && x.fascia !== 'forte', `${id}: ${x.blocchi}`);
  }
});
t('chi ha più esperienza porta sempre con sé il dubbio e la domanda, senza parlare di età', () => {
  const m = M.cercaMatch(ricerca(), [profilo({ livello: 'senior' })]).match[0];
  assert.ok(m.dubbi.some((x) => /Ha già più esperienza/.test(x)));
  assert.ok(m.domande.some((x) => /Che cosa la attira di questo ruolo/.test(x.domanda)));
  assert.ok(!/\bet[aà]\b|giovan|anzian/i.test(JSON.stringify(m)));
});

console.log('\nDivari: riconoscere il lavoro');
t('i titoli di coordinamento valgono anche come lavoro di coordinamento (titoli diversi da quelli della simulazione)', () => {
  for (const [titolo, funzione] of [['Coordinatrice servizi educativi', 'persone'], ['Direttore di filiale', 'servizi'], ['Responsabile sede di Lecce', 'altro'], ['Team leader magazzino', 'operazioni'], ['Capo officina', 'operazioni'], ['Head of support', 'vendite']]) {
    assert.ok(creaCoerenza({ titolo, funzione })('operations-manager') >= AZ.COERENTE, titolo);
  }
  for (const titolo of ['Account manager', 'Educatore', 'Senior buyer']) assert.ok(creaCoerenza({ titolo, funzione: 'persone' })('operations-manager') < AZ.COERENTE, titolo);
  assert.ok(creaCoerenza({ titolo: 'Coordinatrice servizi educativi', funzione: 'persone' })('sviluppatore-software') < AZ.COERENTE);
});
t('il campo detto dalla persona vale se il lavoro sta anche lì, meno che se è lo stesso; altrimenti no', () => {
  assert.equal(campoCoerente('operazioni', 'operazioni', 'Perito sinistri'), 1);
  assert.equal(campoCoerente('amministrazione', 'operazioni', 'Perito sinistri'), 0.7);
  assert.equal(campoCoerente('comunicazione', 'operazioni', 'Perito sinistri'), 0);
  assert.equal(campoCoerente('vendite', 'altro', 'Figura jolly'), null);
});

console.log('\nDivari: misure');
t('la scomposizione torna: se due gruppi differiscono solo per il livello, il divario è tutto lì', () => {
  const riga = (eta, livello, prova) => ({ prova, rango: 1, fascia: livello === 100 ? 'forte' : 'valutare', confidenza: 80, blocchi: livello === 100 ? [] : ['voto'], P: { eta }, pezzi: { dimensioni: 90, mestiere: 86, livello, fermi: 80 } });
  const righe = [0, 1].flatMap((p) => [...Array.from({ length: 10 }, (_, i) => riga(30, i < 6 ? 100 : 60, p)), ...Array.from({ length: 10 }, (_, i) => riga(50, i < 2 ? 100 : 60, p))]);
  const s = scomponi(righe, DUE.eta, M);
  assert.ok(Math.abs(s.totale - 0.4) < 1e-9 && Math.abs(s.parti.livello - 0.4) < 1e-9 && Math.abs(s.resto) < 1e-9, JSON.stringify(s));
  const d = divario(righe, DUE.eta);
  assert.deepEqual([d.a, d.b, d.errore].map((x) => Math.round(x * 100) / 100), [0.6, 0.2, 0]);
});
t('il documento dichiara divario, prezzo e limiti, senza promettere di averlo chiuso', () => {
  const doc = read('docs/MODELLO-FIDUCIA.md');
  for (const x of ['non chiusi', '### Il prezzo', 'La verità simulata è contro questa scelta', 'gli anni di esperienza non esistono', 'Resto non spiegato', 'Nella classifica il vantaggio si è spostato']) assert.ok(doc.includes(x), x);
});

console.log('\nDivari tra funzioni: regole uguali per tutte');
const ALTA = Object.fromEntries(AXES.map((k) => [k, 'alta']));
t('il match non nomina nessuna funzione: niente quote, punti in più o soglie per campo', () => {
  const codice = read('js/match-engine.js').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const x of ['vendite', 'operazioni', 'tecnologia', 'amministrazione', 'comunicazione', 'persone', 'servizi', 'negozio', 'ristorazione']) assert.ok(!new RegExp(`['"\`]${x}['"\`]|\\b${x}\\s*:`).test(codice), x);
  assert.ok(!/quota|bonus/i.test(codice));
  assert.equal(M.correzioneMetro.length, 1, 'il metro riceve solo i sette numeri');
});
t('stesso metro: chi è alla stessa distanza prende voti più vicini tra un profilo cercato e l\'altro, e la media non sale', () => {
  const lontano = (r, d) => { const v = [1, -1, 1, 1, -1, 1, -1].map((s, i) => Object.fromEntries(AXES.map((k, j) => [k, Math.max(0, Math.min(100, 50 + (r.assi[j] - 50) / 1.15 + (([1, -1, 1, 1, -1, 1, -1][(i + j) % 7]) * d)))]))); return v.reduce((x, p) => x + matchScore(p, ALTA, r), 0) / v.length; };
  for (const d of [15, 20, 25]) {
    const prima = ROLES.map((r) => lontano(r, d));
    const dopo = ROLES.map((r, i) => prima[i] * M.correzioneMetro(r.assi));
    const m = (l) => l.reduce((x, y) => x + y, 0) / l.length;
    const largo = (l) => Math.sqrt(l.reduce((x, y) => x + (y - m(l)) ** 2, 0) / l.length);
    assert.ok(largo(dopo) < largo(prima) * 0.7, `distanza ${d}: ${largo(prima).toFixed(2)} e ${largo(dopo).toFixed(2)}`);
    assert.ok(Math.abs(m(dopo) - m(prima)) < 1, `distanza ${d}: la media si sposta`);
  }
  const k = ROLES.map((r) => M.correzioneMetro(r.assi));
  assert.ok(Math.min(...k) < 1 && Math.max(...k) > 1, 'vale nelle due direzioni');
});
t('i titoli reali di tutte le funzioni si riconoscono, compresi quelli di negozio e ristorazione', () => {
  const persi = [...LAVORO, ...VERIFICA].filter((x) => !ruoliDalTitolo(x.titolo).has(x.ruolo)).map((x) => x.titolo);
  assert.deepEqual(persi, []);
  assert.equal(new Set(LAVORO.map((x) => x.funzione)).size, 7);
  assert.deepEqual(ROLES.filter((r) => !ruoliDalTitolo(r.nome).has(r.id)).map((r) => r.nome), [], 'ogni ruolo riconosce il proprio nome');
});
t('le parole ambigue non portano altrove', () => {
  const ha = (titolo, id) => ruoliDalTitolo(titolo).has(id);
  assert.ok(!ha('Commessa abbigliamento', 'project-manager') && ha('Responsabile di commessa', 'project-manager'));
  assert.ok(!ha('Governante ai piani', 'ai-engineer') && ha('AI engineer', 'ai-engineer'));
  for (const x of ['Persona seria e motivata', 'Varie mansioni', 'Collaboratore']) assert.equal(ruoliDalTitolo(x).size, 0, x);
});
t('ogni lavoro del catalogo si può indicare e può essere candidato, in ogni campo', () => {
  const campi = ['vendite', 'operazioni', 'tecnologia', 'amministrazione', 'comunicazione', 'persone', 'servizi'];
  const tutti = new Set(campi.flatMap((c) => lavoriDelCampo(c).map((x) => x.id)));
  assert.deepEqual(ROLES.filter((r) => !tutti.has(r.id)).map((r) => r.id), []);
  for (const c of campi) assert.ok(lavoriDelCampo(c).every((x) => campiDi(x.id).includes(c)));
  assert.ok(PROFILI_SIMULATI.some((p) => p.ruoli.some((x) => ROLES.find((r) => r.id === x.id)?.bonus)), 'i ruoli in più non compaiono mai');
});
t('astensione e indispensabili restano: a parità di voto alto una condizione che manca ferma ancora', () => {
  assert.deepEqual(M.SOGLIE, { forte: 88, valutare: 74, confidenza: 75, indispensabile: M.SOGLIE.indispensabile, allarme: M.SOGLIE.allarme, mestiere: M.SOGLIE.mestiere });
  const x = uno(profilo({}, { Relazione: 30 }));
  assert.notEqual(x.fascia, 'forte');
});
t('le scene parlano anche a chi non lavora in ufficio, e nessuna risposta è già scelta', () => {
  const testo = JSON.stringify(SCENES);
  for (const x of ['La posta del mattino', 'foglio di calcolo', 'brainstorming', 'prototipo', 'Una riunione salta']) assert.ok(!testo.includes(x), x);
  assert.ok(!/"(scelto|predefinito|selezionato|default|checked)"/.test(testo + JSON.stringify(FUNZIONI)));
});
t('il documento dice quanto è del motore, quanto della simulazione e che cosa resta tra le funzioni', () => {
  const doc = read('docs/MODELLO-FIDUCIA.md');
  for (const x of ['Limite della simulazione: circa', 'è del motore', 'Il divario non è chiuso', 'Se non lo fa nessuno', 'scritto dopo i semi dev e prima di aprire l\'holdout']) assert.ok(doc.includes(x), x);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
