// Test per le aziende: percorso, profilo, report e contenuti. Nessuna rete.
//   node tests/azienda.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AZ from '../js/azienda-engine.js';
import * as I from '../js/azienda-items.js';
import { AXES } from '../js/v2-items.js';
import { AXES as AXES_TEST } from '../js/v2-engine.js';
import { statoCompleto, scenaAi, RISPOSTE } from './fixtures/azienda-stato.mjs';

let pass = 0;
let fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log('  ✓', name); } catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const report = (cambi) => AZ.creaReport(statoCompleto(cambi));
const rischio = (r, id) => r.rischi.find((x) => x.id === id);

console.log('\nAziende: percorso');
t('22 mosse nell\'ordine approvato: contesto, duelli e cursori, scene, gettoni, anteprima, team, punti fermi, esperienza', () => {
  assert.equal(AZ.MOSSE, 22);
  const tipi = AZ.PERCORSO.map((p) => p.tipo);
  const n = (x) => tipi.filter((y) => y === x).length;
  assert.deepEqual([n('duello'), n('cursore'), n('scena'), n('gettoni'), n('team'), n('multi')], [4, 3, 4, 1, 2, 2]);
  assert.deepEqual(AZ.PERCORSO.slice(1, 6).map((p) => p.key), ['ruolo', 'funzione', 'settore', 'compila', 'motivo']);
  const i = (k) => AZ.PERCORSO.findIndex((p) => p.key === k);
  assert.ok(i('gettoni') < i('anteprima') && i('anteprima') < i('abbonda') && i('manca') < i('indispensabili') && i('allarmi') < i('esperienza'));
  assert.equal(i('esperienza'), AZ.PERCORSO.length - 1);
});
t('si parte vuoti, si torna indietro di una mossa, e nome azienda ed email non sono tra le mosse', () => {
  const s = AZ.creaStato(1);
  assert.deepEqual([s.answers, s.trail], [{}, []]);
  assert.equal(AZ.prossimaMossa(s).key, 'intro');
  AZ.rispondi(s, 'intro', { v: true }); AZ.rispondi(s, 'ruolo', RISPOSTE.ruolo);
  assert.equal(AZ.prossimaMossa(s).key, 'funzione');
  assert.ok(AZ.indietro(s)); assert.equal(AZ.prossimaMossa(s).key, 'ruolo');
  assert.ok(!AZ.PERCORSO.some((p) => /azienda|email/.test(p.key)));
  assert.equal(AZ.prossimaMossa(statoCompleto()).tipo, 'fine');
});
t('ogni opzione che misura è legata a una delle 7 dimensioni, le stesse del test delle persone, e tutte sono coperte in modo simile', () => {
  assert.deepEqual(AXES, AXES_TEST); assert.equal(AXES.length, 7);
  const conta = Object.fromEntries(AXES.map((k) => [k, 0]));
  [...I.DUELLI, ...I.CURSORI].forEach((d) => { conta[d.a.asse]++; conta[d.b.asse]++; assert.notEqual(d.a.asse, d.b.asse); });
  Object.values(I.SCENE_ASSI).flat().forEach((k) => { conta[k]++; });
  Object.entries(conta).forEach(([k, n]) => assert.ok(n >= 4 && n <= 5, `${k}: ${n}`));
  assert.deepEqual(I.GETTONI.opzioni.map((o) => o.id), AXES);
  [I.INDISPENSABILI, I.ALLARMI, I.ESPERIENZE].forEach((l) => AXES.forEach((k) => assert.equal(l.filter((x) => x.asse === k).length, 1, k)));
});
t('ogni funzione ha le sue quattro scene di riserva, complete e della lunghezza giusta', () => {
  I.FUNZIONI.forEach((f) => AZ.PERCORSO.filter((p) => p.tipo === 'scena').forEach(({ id }) => {
    const sc = I.SCENE_AZIENDA[f.id][id];
    assert.deepEqual(sc.opzioni.map((o) => o.asse), I.SCENE_ASSI[id], `${f.id}/${id}`);
    sc.opzioni.forEach((o) => assert.ok(o.testo.length >= 12 && o.testo.length <= 70, o.testo));
    assert.equal(new Set(sc.opzioni.map((o) => o.testo)).size, 4);
  }));
});

console.log('\nAziende: scene su misura senza attese');
const conContesto = () => { const s = AZ.creaStato(3); ['intro', 'ruolo', 'funzione'].forEach((k) => AZ.rispondi(s, k, RISPOSTE[k])); return s; };
t('la richiesta all\'AI parte da ruolo, livello e funzione e non contiene altro sull\'azienda', () => {
  assert.equal(AZ.richiestaScene(AZ.creaStato(1), ['regola']), null);
  const r = AZ.richiestaScene(conContesto(), AZ.GRUPPI_SCENE[0]);
  assert.deepEqual(Object.keys(r), ['ruolo', 'livello', 'funzione', 'scene']);
  assert.deepEqual(r.scene.map((x) => x.id), AZ.GRUPPI_SCENE[0]);
});
t('se la scena su misura non è pronta si usa la riserva, e quella mostrata non cambia più', () => {
  const s = conContesto();
  AZ.bloccaScena(s, 'regola');
  assert.equal(AZ.contenutoScena(s, 'regola').titolo, I.SCENE_AZIENDA.vendite.regola.titolo);
  assert.equal(AZ.accettaScene(s, { scene: [scenaAi('regola'), scenaAi('silenzio')] }), 1);
  AZ.bloccaScena(s, 'silenzio');
  assert.equal(AZ.contenutoScena(s, 'regola').fonte, 'standard');
  assert.equal(AZ.contenutoScena(s, 'silenzio').fonte, 'ai');
});
t('scene dell\'AI con dimensioni diverse, doppie, mancanti o vuote si scartano', () => {
  const s = conContesto();
  const giusta = scenaAi('regola');
  const rotte = [
    { ...giusta, opzioni: giusta.opzioni.slice(0, 3) },
    { ...giusta, opzioni: giusta.opzioni.map((o) => ({ ...o, asse: 'Metodo' })) },
    { ...giusta, opzioni: scenaAi('strada').opzioni },
    { ...giusta, testo: '' }, { ...giusta, id: 'altra' }, null, 'x',
  ];
  rotte.forEach((x, i) => assert.equal(AZ.accettaScene(s, { scene: [x] }), 0, String(i)));
  assert.equal(AZ.accettaScene(s, null), 0);
  assert.equal(AZ.accettaScene(s, { scene: [giusta] }), 1);
});
t('cambiando ruolo o funzione le scene scritte per quello di prima si buttano', () => {
  const s = conContesto(); AZ.accettaScene(s, { scene: [scenaAi('regola')] }); AZ.bloccaScena(s, 'regola');
  AZ.rispondi(s, 'funzione', { v: 'tecnologia' });
  assert.deepEqual([s.ai, s.scene], [{}, {}]);
});

console.log('\nAziende: profilo e report');
t('stesse risposte, stesso report; ogni dimensione ha livello, importanza e sicurezza', () => {
  assert.deepEqual(report(), report());
  const r = report();
  assert.deepEqual(r.dimensioni.map((d) => d.asse).sort(), [...AXES].sort());
  r.dimensioni.forEach((d) => { assert.ok(d.livello >= 0 && d.livello <= 100); assert.ok(d.importanza in AZ.IMPORTANZA); assert.ok(d.sicurezza in AZ.SICUREZZA); assert.equal(r.assi[d.asse], d.livello); });
  assert.equal(r.dimensioni[0].asse, 'Relazione'); assert.equal(r.dimensioni[0].importanza, 'molto');
  assert.ok(r.dimensioni[0].segnali.length, 'senza le risposte da cui nasce');
  assert.equal(r.dimensioni.find((d) => d.asse === 'Creatività').importanza, 'poco');
});
t('scegliendo sempre la stessa dimensione quella esce prima, per tutte e sette', () => {
  AXES.forEach((k) => {
    const c = {};
    I.DUELLI.forEach((d) => { c['dil:' + d.id] = { pick: d.b.asse === k ? 'b' : 'a' }; });
    I.CURSORI.forEach((d) => { c['sld:' + d.id] = { v: d.a.asse === k ? 0 : d.b.asse === k ? 100 : 50 }; });
    Object.entries(I.SCENE_ASSI).forEach(([id, assi]) => { c['scene:' + id] = { pick: assi.includes(k) ? k : assi[0] }; });
    const altri = AXES.filter((x) => x !== k);
    c.gettoni = { tokens: Object.fromEntries([[k, 4], ...altri.map((x) => [x, 1])]) };
    assert.equal(report(c).dimensioni[0].asse, k);
  });
});
t('al massimo 3 dimensioni in "conta molto", 3 indispensabili, 4 rischi; 6 o 7 domande tutte diverse (3.000 percorsi a caso)', () => {
  let seme = 1; const caso = (n) => { seme = (seme * 16807) % 2147483647; return seme % n; };
  const alcuni = (l, min, max) => { const c = [...l]; const out = []; let n = min + caso(max - min + 1); while (n-- > 0) out.push(c.splice(caso(c.length), 1)[0]); return out; };
  for (let i = 0; i < 3000; i++) {
    const c = { ruolo: { testo: 'Prova', livello: I.LIVELLI[caso(4)].id }, funzione: { v: I.FUNZIONI[caso(8)].id }, settore: { v: I.SETTORI[caso(13)].id }, compila: { v: I.COMPILA[caso(4)].id }, motivo: { v: I.MOTIVI[caso(3)].id }, esperienza: { v: I.ESPERIENZE[caso(9)].id } };
    I.DUELLI.forEach((d) => { c['dil:' + d.id] = { pick: 'ab'[caso(2)] }; });
    I.CURSORI.forEach((d) => { c['sld:' + d.id] = { v: caso(101) }; });
    Object.entries(I.SCENE_ASSI).forEach(([id, a]) => { c['scene:' + id] = { pick: a[caso(4)] }; });
    const tk = Object.fromEntries(AXES.map((k) => [k, 0])); let g = 10; while (g) { const k = AXES[caso(7)]; if (tk[k] < 4) { tk[k]++; g--; } } c.gettoni = { tokens: tk };
    c.abbonda = { v: alcuni(AXES, 0, 2) }; c.manca = { v: alcuni(AXES.filter((k) => !c.abbonda.v.includes(k)), 0, 2) };
    c.indispensabili = { v: alcuni(I.INDISPENSABILI.map((x) => x.id), 1, 3) }; c.allarmi = { v: alcuni(I.ALLARMI.map((x) => x.id), 0, 2) };
    const s = statoCompleto(c);
    assert.ok(AZ.convalidaStato(JSON.parse(JSON.stringify(s))), 'percorso valido rifiutato');
    const r = AZ.creaReport(s);
    assert.ok(r.dimensioni.filter((d) => d.importanza === 'molto').length <= 3);
    assert.ok(r.indispensabili.length >= 1 && r.indispensabili.length <= 3 && r.rischi.length <= 4);
    assert.ok(r.domande.length >= 6 && r.domande.length <= 7, String(r.domande.length));
    assert.equal(new Set(r.domande.map((d) => d.domanda)).size, r.domande.length);
    r.domande.forEach((d) => assert.ok(d.ascolta && d.attenzione && d.perche));
    assert.equal(r.realta.vicini.length, 3);
    assert.ok(!/undefined|null|NaN|[\u2012-\u2015]/.test(JSON.stringify({ ...r, nota: '', realta: { ...r.realta, tuo: '' }, esperienza: '' })), JSON.stringify(r).slice(0, 300));
  }
});
t('trova le contraddizioni: indispensabile che non conta, esperienza ignorata, doppione nel team, mancanza non coperta', () => {
  assert.ok(rischio(report({ indispensabili: { v: ['alternative'] } }), 'indispensabile-indifferente'));
  assert.ok(rischio(report({ esperienza: { v: 'schema' } }), 'esperienza-ignorata'));
  assert.ok(rischio(report({ abbonda: { v: ['Relazione'] } }), 'doppione'));
  assert.ok(rischio(report({ manca: { v: ['Curiosità'] } }), 'manca-ignorato'));
  assert.ok(rischio(report({ compila: { v: 'hr' } }), 'chi-compila'));
  assert.ok(rischio(report({ esperienza: { v: 'descritto' } }), 'ruolo-raccontato'));
  assert.equal(rischio(report(), 'indispensabile-indifferente'), undefined);
});
t('la correzione dell\'anteprima porta la dimensione nel gruppo scelto, lascia ferme le altre e il report lo dice', () => {
  const prima = report();
  const dopo = report({ anteprima: { v: 'no', sposta: { Leadership: 'molto', Relazione: 'poco' } } });
  const d = Object.fromEntries(dopo.dimensioni.map((x) => [x.asse, x]));
  assert.deepEqual([d.Leadership.importanza, d.Relazione.importanza], ['molto', 'poco']);
  assert.equal(d.Leadership.prima, prima.assi.Leadership);
  assert.ok(d.Leadership.livello > prima.assi.Leadership + 8 && d.Relazione.livello < AZ.SOGLIE.poco);
  AXES.filter((k) => !['Leadership', 'Relazione'].includes(k)).forEach((k) => assert.equal(dopo.assi[k], prima.assi[k], k));
  assert.notEqual(dopo.sintesi, prima.sintesi);
  assert.ok(rischio(dopo, 'corretto'));
});
t('correzioni non valide si rifiutano: gruppo o dimensione inventati, niente da spostare', () => {
  for (const sposta of [{ Leadership: 'tanto' }, { Simpatia: 'molto' }, {}, null]) {
    assert.equal(AZ.convalidaStato(JSON.parse(JSON.stringify(statoCompleto({ anteprima: { v: 'no', sposta } })))), null, JSON.stringify(sposta));
  }
});
t('il titolo resta come è stato scritto, trattino compreso', () => {
  const titolo = 'Specialista junior pianificazione commerciale \u2013 rete agenzie';
  const r = AZ.creaReport(AZ.convalidaStato(JSON.parse(JSON.stringify(statoCompleto({ ruolo: { testo: `  ${titolo} `, livello: 'junior' } })))));
  assert.equal(r.contesto.ruolo, titolo);
  assert.ok(r.sintesi.includes(`«${titolo}»`));
});
t('indispensabili, team ed esperienza non spostano i numeri già visti nell\'anteprima', () => {
  assert.deepEqual(report({ indispensabili: { v: ['decide'] }, allarmi: { v: [] }, manca: { v: ['Leadership'] }, esperienza: { v: 'istruzioni' } }).assi, report().assi);
});
t('controllo di realtà: riconosce il ruolo scritto e avvisa quando il profilo racconta un altro lavoro', () => {
  assert.equal(AZ.ruoloDaTitolo('Junior Account Manager')?.id, 'account-manager');
  assert.equal(AZ.ruoloDaTitolo('Software tester')?.nome, 'Software tester (QA)');
  assert.equal(AZ.ruoloDaTitolo('Mago dei bulloni'), null);
  assert.equal(report().realta.tuo.nome, 'Account manager');
  const r = report({ ruolo: { testo: 'Data scientist', livello: 'esperto' } });
  assert.ok(r.realta.tuo.lontano && rischio(r, 'catalogo-lontano'));
});
t('risposte troppo veloci: il report lo dice', () => {
  const s = statoCompleto(); Object.values(s.answers).forEach((a) => { a.ms = 300; });
  assert.ok(AZ.creaReport(s).nota); assert.equal(report().nota, null);
});

console.log('\nAziende: testi');
const PAGINE = ['azienda.html', 'test-azienda.html', 'risultati-azienda.html', 'candidato-azienda.html', 'come-funziona.html', 'js/test-azienda.js', 'js/risultati-azienda.js', 'js/azienda-vista.js', 'js/azienda-items.js', 'js/azienda-engine.js', 'js/match-engine.js', 'js/ruoli-funzioni.js'];
t('nessun testo per le aziende parla di 6 dimensioni', () => {
  PAGINE.forEach((f) => assert.ok(!/\b(6|sei) (dimensioni|assi|voci)/i.test(read(f)), f));
  for (const f of ['azienda.html', 'come-funziona.html']) assert.ok(read(f).includes('7 dimensioni') && read(f).includes('metodo, concretezza)'), f);
});
t('nessuna promessa di liste di candidati, soglie o percentuali di match', () => {
  PAGINE.forEach((f) => assert.ok(!/soglia di compatibilit|candidati compatibili|percentuale di (match|compatibilit)|mostra i più compatibili|Solo chi supera|80%/i.test(read(f)), f));
  for (const f of ['azienda.html', 'come-funziona.html']) assert.match(read(f).replace(/\s+/g, ' '), /Per ora (RoleFit non mostra candidati|nessuna azienda può vedere)/, f);
});
t('nemmeno chi cerca lavoro legge che le aziende lo vedono: profilo e report dicono che per ora non è attivo', () => {
  for (const f of ['account.html', 'js/account.js', 'report.html']) {
    assert.ok(!/visibile alle aziende|possono trovarti|comparire nelle ricerche|a meno che tu non scelga/i.test(read(f)), f);
    assert.match(read(f), /Per ora (nessuna azienda può|le aziende non|il confronto con le aziende non)/, f);
  }
});
t('dove l\'AI aiuta è scritto: pagina aziende, inizio del test, scena, report', () => {
  assert.match(read('azienda.html'), /intelligenza artificiale serve ad adattare quattro scene/);
  assert.match(read('js/test-azienda.js'), /artificiale adatta quattro scene/);
  assert.match(read('js/test-azienda.js'), /adattata al vostro ruolo dall\\'intelligenza artificiale/);
  assert.match(read('js/azienda-vista.js'), /Non ha deciso né i valori né le domande/);
});
t('niente trattini lunghi, e nessuna pagina chiede più i candidati al server', () => {
  [...PAGINE, 'css/azienda.css', 'js/mosse.js', 'api/azienda.js'].forEach((f) => assert.ok(!/[\u2012-\u2015]/.test(read(f)), f));
  for (const f of fs.readdirSync(new URL('../js', import.meta.url))) assert.ok(!/action: '(match|dettaglio_candidato|crea_job|crea_azienda)'|candidato-azienda\.html/.test(read('js/' + f)), f);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
