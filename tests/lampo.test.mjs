// Test del motore del test rapido "Lampo" (js/lampo-engine.js). Nessuna dipendenza:
//   node tests/lampo.test.mjs
import assert from 'node:assert/strict';
import * as E from '../js/v2-engine.js';
import * as L from '../js/lampo-engine.js';
import { AXES, CARDS, SCENES, DILEMMAS, BACKGROUND, FAMIGLIE } from '../js/v2-items.js';
import { ROLES } from '../js/v2-roles.js';

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log('  ✓', name); }
  catch (e) { fail++; console.log('  ✗', name, '\n    ', e.message.split('\n')[0]); }
}
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Una persona virtuale: `pesi` = quanto le piace ogni dimensione (0-100), `sigma` = rumore nelle risposte.
function gioca(pesi, { seed = 1, sigma = 0, nomeNoto = null, fino = null, affinare = false, ms = 2000 } = {}) {
  const r = rng(seed * 7 + 3);
  const st = L.createLampoState({ rand: rng(seed), nomeNoto });
  const u = (k) => pesi[k] + (sigma ? gauss(r) * sigma : 0);
  const passi = [];
  for (let g = 0; g < 200; g++) {
    const s = L.nextLampoStep(st);
    if (fino && fino(s, st)) return { st, passi, ferma: s };
    if (s.tipo === 'reveal') {
      if (affinare && L.puoAffinare(st)) { L.affina(st); continue; }
      break;
    }
    passi.push(s);
    const k = s.key;
    const ans = (v) => L.answerLampo(st, k, { ...v, ms });
    switch (s.tipo) {
      case 'intro': ans({ seen: true }); break;
      case 'nome': ans({ v: 'Giulia' }); break;
      case 'momento': ans({ v: 'incerto' }); break;
      case 'mondi': ans({ v: ['Tecnologia e digitale'] }); break;
      case 'background': ans({ v: BACKGROUND[2] }); break;
      case 'livello': ans({ v: 'junior' }); break;
      case 'aspirazione': ans({ v: '' }); break;
      case 'card': {
        const c = CARDS.find((x) => x.id === s.id);
        const x = u(c.asse);
        ans({ v: x > 60 ? 'si' : x < 45 ? 'no' : 'forse' });
        break;
      }
      case 'dilemma': { const d = DILEMMAS.find((x) => x.id === s.id); ans({ pick: u(d.a.asse) >= u(d.b.asse) ? 'a' : 'b' }); break; }
      case 'slider': { const d = DILEMMAS.find((x) => x.id === s.id); ans({ v: Math.round(clamp(50 - (u(d.a.asse) - u(d.b.asse)) * 1.3, 0, 100)) }); break; }
      case 'scene': {
        const sc = E.sceneContent(st, s.id);
        const ord = [...sc.opzioni].sort((a, b) => u(b.asse) - u(a.asse));
        if (sc.tipo === 'rank') ans({ order: ord.slice(0, 3).map((o) => o.id) });
        else if (sc.tipo === 'pick') ans({ pick: ord[0].id });
        else ans({ first: ord[0].id, second: ord[1].id });
        break;
      }
      default: throw new Error('passo sconosciuto ' + s.tipo);
    }
  }
  return { st, passi };
}

const RELAZIONALE = { Analisi: 35, Relazione: 92, Creatività: 60, Curiosità: 62, Leadership: 50, Metodo: 45, Concretezza: 30 };
const PRATICO = { Analisi: 50, Relazione: 35, Creatività: 30, Curiosità: 45, Leadership: 35, Metodo: 70, Concretezza: 95 };
const ANALITICO = { Analisi: 95, Relazione: 30, Creatività: 35, Curiosità: 60, Leadership: 30, Metodo: 75, Concretezza: 20 };

console.log('\nLunghezza e formati');
await t('19-23 interazioni per chi lavora (3 del prologo, nucleo 14 + 0-3 extra, studi, livello, ruolo in mente), una in meno per chi ha già un nome', () => {
  const lunghezze = [];
  for (let seed = 1; seed <= 40; seed++) {
    const pesi = Object.fromEntries(AXES.map((k) => [k, 20 + ((seed * (AXES.indexOf(k) + 3)) % 70)]));
    const { st } = gioca(pesi, { seed, sigma: 10 });
    lunghezze.push(st.trail.length);
    const nucleo = L.nucleoFatti(st);
    assert.ok(nucleo >= 14 && nucleo <= 17, `nucleo ${nucleo}`);
  }
  assert.ok(Math.min(...lunghezze) >= 20 && Math.max(...lunghezze) <= 23, lunghezze.join(','));
  const conNome = gioca(RELAZIONALE, { nomeNoto: 'Marta' }).st;
  assert.ok(conNome.trail.length >= 19 && conNome.trail.length <= 22, 'con nome noto: ' + conNome.trail.length);
});
await t('formati vari: carte, duelli, cursori e scene in ogni test; mai più di due carte di fila', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const { st } = gioca(RELAZIONALE, { seed, sigma: 8 });
    const tipi = st.trail.map((k) => k.split(':')[0]).filter((x) => ['card', 'dil', 'sld', 'scene'].includes(x));
    ['card', 'dil', 'sld', 'scene'].forEach((f) => assert.ok(tipi.includes(f), `manca ${f} (seed ${seed})`));
    for (let i = 2; i < tipi.length; i++) assert.ok(!(tipi[i] === 'card' && tipi[i - 1] === 'card' && tipi[i - 2] === 'card'), 'tre carte di fila');
    assert.ok(tipi.filter((x) => x === 'scene').length === 3, 'scene: ' + tipi.filter((x) => x === 'scene').length);
  }
});
await t('stima del tempo: sotto i 5 minuti anche con le mosse extra, e con l\'affinamento sotto i 6', () => {
  const base = gioca(RELAZIONALE, { seed: 3, sigma: 10 }).st;
  const sec = L.secondiStimati(['intro', ...base.trail]);
  assert.ok(sec <= 300, 'secondi: ' + sec);
  const aff = gioca(RELAZIONALE, { seed: 3, sigma: 10, affinare: true }).st;
  assert.ok(L.secondiStimati(['intro', ...aff.trail]) <= 360);
});

console.log('\nAdattività');
await t('stesse risposte, stesso percorso; risposte diverse, mosse diverse', () => {
  const a = gioca(ANALITICO, { seed: 5 }).passi.map((s) => s.key);
  const b = gioca(ANALITICO, { seed: 5 }).passi.map((s) => s.key);
  assert.deepEqual(a, b);
  const c = gioca(PRATICO, { seed: 5 }).passi.map((s) => s.key);
  const comuni = a.filter((k) => c.includes(k)).length;
  assert.ok(comuni < a.length - 3, `percorsi troppo simili: ${comuni}/${a.length}`);
});
await t('le mosse vanno dove si sa meno: le prime due carte toccano dimensioni diverse e i duelli non ripetono mai una coppia', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const { st, passi } = gioca(RELAZIONALE, { seed, sigma: 10 });
    const carte = passi.filter((s) => s.tipo === 'card').map((s) => CARDS.find((c) => c.id === s.id).asse);
    assert.notEqual(carte[0], carte[1], `seed ${seed}`);
    const coppie = [...st.dilemmi, ...st.slider];
    assert.equal(new Set(coppie).size, coppie.length, 'coppia ripetuta tra duelli e cursori');
  }
});
await t('si taglia ciò che non serve: una dimensione già ben misurata non riceve altre carte', () => {
  const { st } = gioca(RELAZIONALE, { seed: 2, sigma: 6 });
  const perAsse = {};
  st.ordineCarte.forEach((id) => { const a = CARDS.find((c) => c.id === id).asse; perAsse[a] = (perAsse[a] || 0) + 1; });
  assert.ok(Math.max(...Object.values(perAsse)) <= 2, JSON.stringify(perAsse));
});
await t('mosse extra solo se serve: profilo netto = nucleo, profilo ambiguo = fino a 3 mosse in più', () => {
  const nette = [];
  const ambigue = [];
  for (let seed = 1; seed <= 25; seed++) {
    nette.push(L.nucleoFatti(gioca(PRATICO, { seed, sigma: 4 }).st) - L.SLOTS.length);
    ambigue.push(L.nucleoFatti(gioca(Object.fromEntries(AXES.map((k) => [k, 55])), { seed, sigma: 6 }).st) - L.SLOTS.length);
  }
  const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(media(ambigue) > media(nette), `extra: ambiguo ${media(ambigue)} vs netto ${media(nette)}`);
  assert.ok(Math.max(...ambigue) <= L.ESTENSIONI_MAX);
});
await t('"Più precisione": altre 6 mosse, una volta sola, poi di nuovo il risultato', () => {
  const base = gioca(RELAZIONALE, { seed: 4, sigma: 8 }).st;
  const aff = gioca(RELAZIONALE, { seed: 4, sigma: 8, affinare: true }).st;
  assert.equal(aff.trail.length, base.trail.length + L.AFFINA_MOSSE);
  assert.equal(L.puoAffinare(aff), false);
  assert.equal(L.nextLampoStep(aff).tipo, 'reveal');
});
await t('la mossa mostrata resta ferma (ricarica) e "Indietro" riporta alla stessa mossa', () => {
  const { st, ferma } = gioca(RELAZIONALE, { seed: 6 }, { fino: null });
  assert.equal(L.nextLampoStep(st).tipo, 'reveal');
  const stato = L.createLampoState({ rand: rng(9) });
  L.answerLampo(stato, 'intro', { seen: true });
  L.answerLampo(stato, 'nome', { v: 'A' });
  L.answerLampo(stato, 'momento', { v: 'studio' });
  L.answerLampo(stato, 'mondi', { v: ['Difesa'] });
  const m1 = L.nextLampoStep(stato);
  assert.equal(L.nextLampoStep(stato).key, m1.key, 'la mossa cambia da sola');
  const copia = JSON.parse(JSON.stringify(stato)); // come dopo un ricaricamento
  assert.equal(L.nextLampoStep(copia).key, m1.key);
  L.answerLampo(stato, m1.key, { v: 'si', ms: 1000 });
  const m2 = L.nextLampoStep(stato);
  assert.equal(L.undoLampo(stato), m1.key);
  assert.equal(stato.ordineCarte.length, 0);
  assert.equal(L.nextLampoStep(stato).key, m1.key, 'dopo Indietro la mossa è cambiata');
  L.answerLampo(stato, m1.key, { v: 'si', ms: 1000 });
  assert.equal(L.nextLampoStep(stato).key, m2.key, 'stesse risposte, stessa mossa dopo');
  assert.ok(ferma === undefined);
});

console.log('\nMisura');
await t('cursore: a sinistra premia "a" e penalizza "b", a destra il contrario, al centro nessun segnale', () => {
  const d = DILEMMAS[0];
  const st = L.createLampoState({ rand: rng(1) });
  st.slider = [d.id];
  const prova = (v) => {
    st.answers['sld:' + d.id] = { v };
    const ev = E.collectEvidence(st).filter((x) => x.src.tipo === 'slider');
    return Object.fromEntries(ev.map((x) => [x.asse, x.e]));
  };
  const sx = prova(0);
  assert.ok(sx[d.a.asse] > 0.7 && sx[d.b.asse] < -0.4, JSON.stringify(sx));
  const dx = prova(100);
  assert.ok(dx[d.b.asse] > 0.7 && dx[d.a.asse] < -0.4);
  const centro = prova(50);
  assert.ok(Math.abs(centro[d.a.asse]) < 1e-9 && Math.abs(centro[d.b.asse]) < 1e-9);
  const lieve = prova(35);
  assert.ok(lieve[d.a.asse] > 0 && lieve[d.a.asse] < sx[d.a.asse], 'un po\' a sinistra pesa meno che tutto a sinistra');
});
await t('il profilo rispecchia le preferenze (relazionale, pratico, analitico) e i ruoli seguono', () => {
  const top = (pesi) => { const r = E.computeResult(gioca(pesi, { seed: 3, sigma: 6 }).st); return { r, primo: [...AXES].sort((x, y) => r.assi[y] - r.assi[x])[0] }; };
  assert.equal(top(RELAZIONALE).primo, 'Relazione');
  assert.equal(top(PRATICO).primo, 'Concretezza');
  assert.equal(top(ANALITICO).primo, 'Analisi');
  const pratici = top(PRATICO).r.ruoli;
  assert.ok(pratici.filter((x) => ['tecnica', 'salute', 'ospitalita', 'vendite', 'tecnologia'].includes(x.area)).length >= 2, pratici.map((x) => x.nome).join(', '));
  assert.ok(!pratici.some((x) => ['dati', 'finanza', 'istituzioni', 'consulenza'].includes(x.area)), 'ruoli da scrivania per un profilo pratico: ' + pratici.map((x) => x.nome).join(', '));
  assert.ok(top(ANALITICO).r.ruoli.some((x) => ['dati', 'finanza', 'tecnologia'].includes(x.area)));
});
await t('qualità: chi risponde in fretta e sceglie sempre la prima opzione (o i cursori al centro) viene segnalato; chi risponde con calma no', () => {
  const frettoloso = gioca(RELAZIONALE, { seed: 2, ms: 300 }).st;
  frettoloso.dilemmi.forEach((id) => { frettoloso.answers['dil:' + id].pick = E.orderFor(frettoloso, 'dil:' + id, ['a', 'b'])[0]; });
  // i cursori sempre tutto a sinistra (il valore salvato è rispetto ad "a": a sinistra c'è "a" o "b" a seconda del test)
  frettoloso.slider.forEach((id) => { frettoloso.answers['sld:' + id].v = E.orderFor(frettoloso, 'sld:' + id, ['a', 'b'])[0] === 'b' ? 100 : 0; });
  const q = E.computeResult(frettoloso).qualita;
  assert.equal(q.livello, 'attenzione');
  assert.ok(q.segnali.includes('veloce') && q.segnali.includes('uniforme'), q.segnali.join(','));
  assert.match(q.nota, /prima bozza/);
  const centrato = gioca(RELAZIONALE, { seed: 2, ms: 2500 }).st;
  centrato.slider.forEach((id) => { centrato.answers['sld:' + id].v = 50; });
  assert.ok(E.computeResult(centrato).qualita.segnali.includes('uniforme'), 'cursori tutti al centro');
  for (const seed of [1, 2, 3, 4, 5, 6]) assert.equal(E.computeResult(gioca(RELAZIONALE, { seed, sigma: 8, ms: 2500 }).st).qualita.livello, 'ok', 'seed ' + seed);
});
await t('affidabilità simulata (80 persone con un ruolo "vero"): profilo ricostruito e ruolo ritrovato', () => {
  const r = rng(77);
  const principali = ROLES.filter((x) => !x.bonus);
  let corr = 0;
  let top10 = 0;
  const N = 80;
  for (let i = 0; i < N; i++) {
    const ruolo = principali[Math.floor(r() * principali.length)];
    const vero = Object.fromEntries(AXES.map((k, j) => [k, clamp(ruolo.assi[j] + gauss(r) * 10, 0, 100)]));
    const res = E.computeResult(gioca(vero, { seed: 100 + i, sigma: 12 }).st);
    const xs = AXES.map((k) => vero[k]);
    const ys = AXES.map((k) => res.assi[k]);
    const mx = xs.reduce((a, b) => a + b) / 7; const my = ys.reduce((a, b) => a + b) / 7;
    let sxy = 0; let sxx = 0; let syy = 0;
    for (let j = 0; j < 7; j++) { sxy += (xs[j] - mx) * (ys[j] - my); sxx += (xs[j] - mx) ** 2; syy += (ys[j] - my) ** 2; }
    corr += sxy / Math.sqrt(sxx * syy) / N;
    if (res.candidati.some((x) => x.id === ruolo.id)) top10++;
  }
  assert.ok(corr > 0.84, 'correlazione ' + corr.toFixed(3));
  assert.ok(top10 / N > 0.8, 'ruolo vero nei primi 10: ' + (top10 / N).toFixed(2));
});

console.log('\nCopertura e passaggio al report');
await t('ogni dimensione è toccata da carte, coppie di duelli/cursori e scene (mappa mosse → dimensioni)', () => {
  AXES.forEach((k) => {
    assert.ok(CARDS.filter((c) => c.asse === k).length >= 8, `carte ${k}`);
    assert.ok(DILEMMAS.filter((d) => d.a.asse === k || d.b.asse === k).length >= 6, `coppie ${k}`);
    assert.ok(L.SCENE_LAMPO.some((id) => SCENES.find((s) => s.id === id).opzioni.some((o) => o.asse === k)), `scene ${k}`);
  });
  assert.ok(L.SCENE_LAMPO.every((id) => SCENES.some((s) => s.id === id && ['rank', 'pick', 'twostep'].includes(s.tipo))), 'scene lunghe nel test rapido');
});
await t('risultato e richiesta per l\'AI: formato lampo dichiarato, ruoli del motore, cursori nelle risposte, nessun orario nelle prove', () => {
  const { st } = gioca(RELAZIONALE, { seed: 8, sigma: 8 });
  const payload = E.buildPayload(st);
  assert.equal(payload.formato, 'lampo');
  assert.equal(payload.versione, 2);
  assert.equal(payload.risultato.ruoli.length, 3);
  assert.equal(payload.risultato.mismatch.length, 3);
  assert.ok(payload.risultato.prove.length >= 5);
  payload.risultato.prove.forEach((p) => assert.ok(!/\b\d{2}:\d{2}\b/.test(p.testo), 'orario nelle prove: ' + p.testo));
  assert.ok(payload.slider.length >= 2);
  const req = E.buildReportRequest(payload);
  assert.ok(req.includes('FORMATO DEL TEST') && req.includes('Test rapido'));
  const normale = E.buildReportRequest({ ...payload, formato: 'capitoli' });
  assert.ok(!normale.includes('FORMATO DEL TEST'));
  const risposte = E.buildAnswers(st);
  assert.ok(risposte.filter((a) => a.id.startsWith('cursore_')).length === st.slider.length);
  risposte.forEach((a) => assert.ok(!/^\d{2}:\d{2} · /.test(a.question), a.question));
  const rep = E.mergeReport({ report: { chi_sei: { come_funzioni: 'A', cosa_ti_alimenta: 'B', di_cosa_hai_bisogno: 'C' }, riepilogo_aziende: 'R', ruoli: [] } }, payload);
  assert.deepEqual(rep.ruoli.map((x) => x.nome), payload.risultato.ruoli.map((x) => x.nome));
  assert.equal(rep.versione_test, 2);
});

console.log('\nLeadership, spiegare e scrivere, più precisione');
await t('Leadership rinforzata: 12 carte, 12 coppie di duelli/cursori, 4 scene che la toccano; spiegare/scrivere ha carte, coppie e una scena sue', () => {
  assert.equal(CARDS.filter((c) => c.asse === 'Leadership').length, 12);
  assert.equal(DILEMMAS.filter((d) => d.a.asse === 'Leadership' || d.b.asse === 'Leadership').length, 12);
  const conLeadership = L.SCENE_LAMPO.filter((id) => SCENES.find((s) => s.id === id).opzioni.some((o) => o.asse === 'Leadership'));
  assert.ok(conLeadership.length >= 4, conLeadership.join(','));
  ['c61', 'c62', 'c63', 'c64'].forEach((id) => assert.ok(CARDS.some((c) => c.id === id && ['Relazione', 'Creatività'].includes(c.asse)), id));
  ['e01', 'e02', 'e03'].forEach((id) => assert.ok(DILEMMAS.some((d) => d.id === id), id));
  const spiegare = SCENES.find((s) => s.id === 'spiegare');
  assert.ok(spiegare && spiegare.soloLampo && spiegare.opzioni.some((o) => o.asse === 'Creatività') && spiegare.opzioni.some((o) => o.asse === 'Relazione'));
  assert.ok(L.SCENE_LAMPO.includes('stallo') && L.SCENE_LAMPO.includes('spiegare'));
});
await t('le scene solo per Lampo non compaiono nel test a capitoli', () => {
  const st = E.createState({ rand: rng(3) });
  const viste = [];
  for (let g = 0; g < 200; g++) {
    const s = E.nextStep(st);
    if (s.tipo === 'reveal') break;
    viste.push(s.key);
    if (s.tipo === 'scene') { const sc = E.sceneContent(st, s.id); E.answer(st, s.key, sc.tipo === 'rank' ? { order: sc.opzioni.slice(0, 3).map((o) => o.id) } : sc.tipo === 'pick' ? { pick: sc.opzioni[0].id } : sc.tipo === 'twostep' ? { first: sc.opzioni[0].id, second: sc.opzioni[1].id } : sc.tipo === 'budget' ? { tokens: Object.fromEntries(sc.opzioni.map((o, i) => [o.id, i < 2 ? 5 : 0])) } : { energia: [sc.opzioni[0].id], drain: sc.opzioni2[0].id }); }
    else if (s.tipo === 'card') E.answer(st, s.key, { v: 'si', ms: 2000 });
    else if (s.tipo === 'dilemma') { st.dilCorrente = s.id; E.answer(st, s.key, { pick: 'a', ms: 2000 }); }
    else if (s.tipo === 'mondi') E.answer(st, s.key, { v: ['Difesa'] });
    else if (s.tipo === 'momento') E.answer(st, s.key, { v: 'studio' });
    else if (s.tipo === 'nome') E.answer(st, s.key, { v: 'Anna' });
    else if (s.tipo === 'background') E.answer(st, s.key, { v: BACKGROUND[0] });
    else E.answer(st, s.key, s.tipo === 'racconto' || s.tipo === 'aspirazione' ? { v: '' } : { seen: true });
  }
  assert.ok(!viste.includes('scene:stallo') && !viste.includes('scene:spiegare'), 'scene di Lampo nel test a capitoli');
  assert.equal(viste.filter((k) => k.startsWith('scene:')).length, 7);
});
await t('progresso senza totale che cresce: "circa 20", mai oltre il 96% prima del risultato, sempre in avanti', () => {
  const r = rng(21);
  const st = L.createLampoState({ rand: rng(21) });
  let prima = -1;
  for (let g = 0; g < 200; g++) {
    const s = L.nextLampoStep(st);
    if (s.tipo === 'reveal') break;
    const p = L.progressLampo(st);
    assert.equal(p.circa, 20);
    assert.equal(p.affinando, false);
    assert.ok(p.frazione >= prima - 1e-9 && p.frazione <= 0.96 + 1e-9, `frazione ${p.frazione} dopo ${prima}`);
    prima = p.frazione;
    const k = s.key;
    const v = (x) => L.answerLampo(st, k, { ...x, ms: 2000 });
    if (s.tipo === 'intro') v({ seen: true }); else if (s.tipo === 'nome') v({ v: 'A' }); else if (s.tipo === 'momento') v({ v: 'studio' });
    else if (s.tipo === 'mondi') v({ v: ['Difesa'] }); else if (s.tipo === 'background') v({ v: BACKGROUND[0] }); else if (s.tipo === 'aspirazione') v({ v: '' });
    else if (s.tipo === 'card') v({ v: r() > 0.5 ? 'si' : 'no' }); else if (s.tipo === 'dilemma') v({ pick: r() > 0.5 ? 'a' : 'b' }); else if (s.tipo === 'slider') v({ v: Math.round(r() * 100) });
    else { const sc = E.sceneContent(st, s.id); v(sc.tipo === 'rank' ? { order: sc.opzioni.slice(0, 3).map((o) => o.id) } : sc.tipo === 'pick' ? { pick: sc.opzioni[0].id } : { first: sc.opzioni[0].id, second: sc.opzioni[1].id }); }
  }
  assert.ok(prima > 0.8, 'la barra deve arrivare quasi in fondo: ' + prima);
  L.affina(st);
  const a0 = L.progressLampo(st);
  assert.ok(a0.affinando && a0.frazione === 0 && a0.mossaAffina === 1 && a0.totaleAffina === 6, JSON.stringify(a0));
});
await t('"Più precisione": 6 mosse nel formato previsto, le prime due sulle dimensioni indicate sul pulsante, e quelle dimensioni diventano molto più chiare delle altre', () => {
  let senzaFamiglia = 0;
  let primeDue = 0;
  let primeDueTot = 0;
  let riduzioneIndicate = 0;
  let riduzioneAltre = 0;
  const N = 24;
  for (let seed = 1; seed <= N; seed++) {
    const base = gioca(RELAZIONALE, { seed, sigma: 14 }).st;
    const mirate = L.assiDaAffinare(base);
    assert.equal(new Set(mirate).size, 2, 'due dimensioni diverse');
    mirate.forEach((k) => assert.ok(AXES.includes(k)));
    const aff = gioca(RELAZIONALE, { seed, sigma: 14, affinare: true }).st;
    const nuove = aff.trail.slice(base.trail.length);
    assert.equal(nuove.length, 6);
    const formati = nuove.map((k) => ({ dil: 'duello', scene: 'scena', sld: 'cursore', card: 'carta' }[k.split(':')[0]]));
    // le mosse 1 e 3 diventano scene "cosa fai di giorno in giorno" se due dei tre ruoli sono della stessa famiglia
    const atteso = ['duello', 'scena', 'cursore', 'duello', 'carta', 'cursore'].map((f, i) => ((i === 0 || i === 2) && nuove[i].startsWith('scene:fam-') ? 'scena' : f));
    assert.deepEqual(formati, atteso, formati.join(','));
    if (nuove.some((k) => k.startsWith('scene:fam-'))) continue; // lì le mosse mirano a separare i ruoli, non a chiarire le dimensioni
    senzaFamiglia++;
    nuove.slice(0, 2).forEach((k) => {
      const [t, id] = k.split(':');
      const assi = t === 'card' ? [CARDS.find((c) => c.id === id).asse] : t === 'scene' ? SCENES.find((x) => x.id === id).opzioni.map((o) => o.asse) : (() => { const d = DILEMMAS.find((x) => x.id === id); return [d.a.asse, d.b.asse]; })();
      primeDueTot++;
      if (assi.some((a) => mirate.includes(a))) primeDue++;
    });
    const prima = E.computeProfile(base).stats;
    const dopo = E.computeProfile(aff).stats;
    AXES.forEach((k) => {
      const d = prima[k].se - dopo[k].se;
      if (mirate.includes(k)) riduzioneIndicate += d / (2 * N); else riduzioneAltre += d / (5 * N);
    });
  }
  assert.ok(senzaFamiglia >= 8, 'servono almeno 8 prove senza famiglia: ' + senzaFamiglia);
  assert.ok(primeDue / primeDueTot >= 0.75, `prime due mosse sulle dimensioni indicate: ${primeDue}/${primeDueTot}`);
  assert.ok(riduzioneIndicate >= 1.5 * riduzioneAltre, `incertezza ridotta: indicate ${riduzioneIndicate.toFixed(3)} contro altre ${riduzioneAltre.toFixed(3)}`);
});
await t('ogni ruolo del risultato ha una fascia e le due dimensioni che lo spingono (tra quelle che il ruolo chiede davvero)', () => {
  assert.deepEqual([95, 87, 86, 83, 82, 40].map((x) => E.fasciaDi(x).id), ['molto', 'molto', 'vicino', 'vicino', 'possibile', 'possibile']);
  for (let seed = 1; seed <= 10; seed++) {
    const r = E.computeResult(gioca(RELAZIONALE, { seed, sigma: 14 }).st);
    r.ruoli.forEach((x) => {
      assert.ok(E.testoFascia(x), x.nome);
      assert.equal(new Set(x.spinte).size, 2, x.nome + ': ' + x.spinte);
      const medi = [...ROLES.find((q) => q.id === x.id).assi].sort((a, b) => b - a)[4];
      x.spinte.forEach((k) => assert.ok(ROLES.find((q) => q.id === x.id).assi[AXES.indexOf(k)] >= medi, `${x.nome}: ${k} non è tra le dimensioni forti`));
    });
  }
  assert.equal(E.testoFascia({}), '', 'i report salvati prima delle fasce non si rompono');
});
await t('famiglie di ruoli simili: opzioni valide; la risposta avvicina il mestiere scelto, non cambia le 7 dimensioni e non tocca gli altri ruoli', () => {
  FAMIGLIE.forEach((f) => {
    f.ruoli.forEach((id) => assert.ok(ROLES.some((r) => r.id === id && !r.bonus), id));
    f.scene.forEach((sc) => assert.deepEqual(sc.opzioni.flatMap((o) => o.ruoli).sort(), [...f.ruoli].sort(), sc.id + ': ogni ruolo in una sola opzione'));
  });
  const st = gioca(RELAZIONALE, { seed: 3, sigma: 14 }).st;
  const prima = E.computeProfile(st).assi;
  st.answers['scene:fam-tech-1'] = { pick: 'b', ms: 2000 };
  assert.deepEqual(E.computeProfile(st).assi, prima);
  const fam = E.contextOf(st).famiglie;
  const b = (id) => E.bonusFamiglia(ROLES.find((r) => r.id === id), fam);
  assert.ok(b('cybersecurity') > 0 && b('sviluppatore-software') < 0 && b('medico') === 0);
});
await t('spiegare e scrivere: serve almeno un doppio segnale; vale da -3 a +4 punti solo sui ruoli in cui è il lavoro di ogni giorno', () => {
  const copy = ROLES.find((x) => x.id === 'copywriter');
  const medico = ROLES.find((x) => x.id === 'medico');
  const stato = (risposte) => { const st = L.createLampoState({ rand: rng(1) }); st.answers = risposte; return st; };
  assert.equal(E.segnaleSpiegare(stato({})).n, 0);
  assert.equal(E.bonusSpiegare(copy, E.segnaleSpiegare(stato({ 'card:c61': { v: 'si' } }))), 0, 'un solo segnale non basta');
  const si = E.segnaleSpiegare(stato({ 'card:c61': { v: 'si' }, 'card:c62': { v: 'si' }, 'card:c64': { v: 'si' }, 'dil:e02': { pick: 'b' } }));
  const no = E.segnaleSpiegare(stato({ 'card:c61': { v: 'no' }, 'card:c62': { v: 'no' }, 'card:c63': { v: 'no' }, 'dil:e03': { pick: 'a' } }));
  assert.ok(si.n === 4 && si.m > 0.8 && no.m < -0.7, JSON.stringify([si, no]));
  assert.ok(E.bonusSpiegare(copy, si) >= 3.5 && E.bonusSpiegare(copy, si) <= 4, 'bonus: ' + E.bonusSpiegare(copy, si));
  assert.equal(E.bonusSpiegare(copy, { m: 1, n: 6 }), 4, 'tetto a +4');
  assert.equal(E.bonusSpiegare(copy, { m: -1, n: 6 }), -3, 'minimo a -3');
  assert.ok(E.bonusSpiegare(copy, no) <= -2.5 && E.bonusSpiegare(copy, no) >= -3);
  assert.equal(E.bonusSpiegare(medico, si), 0, 'i ruoli senza spiegare/scrivere non cambiano');
  const cursore = E.segnaleSpiegare(stato({ 'card:c61': { v: 'forse' } , ...{} }));
  assert.ok(cursore.n < 2);
  const conCursori = (() => { const st = L.createLampoState({ rand: rng(1) }); st.answers = { 'sld:e02': { v: 90 }, 'sld:e03': { v: 80 } }; st.slider = ['e02', 'e03']; return E.segnaleSpiegare(st); })();
  assert.ok(conCursori.n === 2 && conCursori.m > 0.6, JSON.stringify(conCursori));
});
await t('chi dice di amare spiegare e scrivere vede quei ruoli salire; chi dice di no li vede scendere; gli altri ruoli non si muovono', () => {
  const costruisci = (parere) => {
    const st = L.createLampoState({ rand: rng(4) });
    ['intro', 'nome', 'momento', 'mondi'].forEach((k) => L.answerLampo(st, k, { v: k === 'mondi' ? ['Tecnologia e digitale'] : 'x', seen: true }));
    st.answers.momento = { v: 'conferma' };
    CARDS.filter((c) => ['c61', 'c62', 'c63', 'c64'].includes(c.id)).forEach((c) => L.answerLampo(st, 'card:' + c.id, { v: parere, ms: 2000 }));
    return st;
  };
  const punteggio = (st, id) => E.rankRoles(E.computeProfile(st).assi, E.computeProfile(st).confidenza, E.contextOf(st)).find((x) => x.role.id === id).raw;
  const alto = costruisci('si');
  const basso = costruisci('no');
  assert.ok(E.contextOf(alto).spiegare.m > 0.8 && E.contextOf(basso).spiegare.m < -0.8);
  // le carte pesano anche sulle dimensioni: si confronta quindi a parità di profilo togliendo il bonus
  const senza = (st, id) => { const p = E.computeProfile(st); const c = { ...E.contextOf(st), spiegare: { m: 0, n: 0 } }; return E.rankRoles(p.assi, p.confidenza, c).find((x) => x.role.id === id).raw; };
  assert.equal(Math.round((punteggio(alto, 'copywriter') - senza(alto, 'copywriter')) * 10) / 10, 4);
  assert.ok(punteggio(basso, 'copywriter') - senza(basso, 'copywriter') <= -2.5);
  assert.equal(punteggio(alto, 'medico'), senza(alto, 'medico'), 'un ruolo senza spiegare/scrivere resta uguale');
  const req = E.buildReportRequest(E.buildPayload(alto));
  assert.ok(req.includes('Spiegare e scrivere: le piace molto'), 'il report lo sa');
});
await t('i tre ruoli sono mostrati in ordine di compatibilità (mai un 88% sopra un 89%)', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const pesi = Object.fromEntries(AXES.map((k) => [k, 15 + ((seed * (AXES.indexOf(k) + 5)) % 75)]));
    const { ruoli } = E.computeResult(gioca(pesi, { seed, sigma: 10 }).st);
    for (let i = 1; i < ruoli.length; i++) assert.ok(ruoli[i - 1].match >= ruoli[i].match, `seed ${seed}: ${ruoli.map((x) => x.match).join(' ')}`);
  }
});
await t('Leadership non è più la dimensione più imprecisa (80 persone virtuali: errore medio in punti rispetto alle altre)', () => {
  const r = rng(404);
  const principali = ROLES.filter((x) => !x.bonus);
  const errori = Object.fromEntries(AXES.map((k) => [k, 0]));
  const N = 80;
  for (let i = 0; i < N; i++) {
    const ruolo = principali[Math.floor(r() * principali.length)];
    const vero = Object.fromEntries(AXES.map((k, j) => [k, clamp(ruolo.assi[j] + gauss(r) * 10, 0, 100)]));
    const res = E.computeResult(gioca(vero, { seed: 500 + i, sigma: 12 }).st);
    AXES.forEach((k) => { errori[k] += Math.abs(vero[k] - res.assi[k]) / N; });
  }
  const altri = AXES.filter((k) => k !== 'Leadership').map((k) => errori[k]);
  const mediaAltri = altri.reduce((a, b) => a + b) / altri.length;
  assert.ok(errori.Leadership <= mediaAltri * 1.12, `Leadership ${errori.Leadership.toFixed(1)} punti contro ${mediaAltri.toFixed(1)} delle altre`);
});

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
