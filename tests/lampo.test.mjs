// Test del motore del test rapido "Lampo" (js/lampo-engine.js). Nessuna dipendenza:
//   node tests/lampo.test.mjs
import assert from 'node:assert/strict';
import * as E from '../js/v2-engine.js';
import * as L from '../js/lampo-engine.js';
import { AXES, CARDS, SCENES, DILEMMAS, BACKGROUND } from '../js/v2-items.js';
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
await t('18-22 interazioni in tutto (3 del prologo, nucleo 14 + 0-3 extra, studi, ruolo in mente), 17-21 per chi ha già un nome', () => {
  const lunghezze = [];
  for (let seed = 1; seed <= 40; seed++) {
    const pesi = Object.fromEntries(AXES.map((k) => [k, 20 + ((seed * (AXES.indexOf(k) + 3)) % 70)]));
    const { st } = gioca(pesi, { seed, sigma: 10 });
    lunghezze.push(st.trail.length);
    const nucleo = L.nucleoFatti(st);
    assert.ok(nucleo >= 14 && nucleo <= 17, `nucleo ${nucleo}`);
  }
  assert.ok(Math.min(...lunghezze) >= 19 && Math.max(...lunghezze) <= 22, lunghezze.join(','));
  const conNome = gioca(RELAZIONALE, { nomeNoto: 'Marta' }).st;
  assert.ok(conNome.trail.length >= 18 && conNome.trail.length <= 21, 'con nome noto: ' + conNome.trail.length);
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
    assert.equal(DILEMMAS.filter((d) => d.a.asse === k || d.b.asse === k).length, 6, `coppie ${k}`);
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

console.log(`\n${pass} superati, ${fail} falliti`);
process.exit(fail ? 1 : 0);
