// RoleFit — interfaccia del test a capitoli (versione 2).
//
// Questo file disegna le schermate e raccoglie le risposte; tutta la logica
// (percorso, punteggi, ruoli) sta in v2-engine.js. Lo stato vive in
// localStorage a ogni risposta: ricaricare la pagina riparte dal punto
// esatto. Tutto il testo che arriva da fuori (nome, testi scritti dall'AI)
// entra nella pagina solo come testo, mai come HTML.

import {
  AXES, ENGINE_VERSION, createState, nextStep, answer as registra, undo, progress, contextOf,
  cardContent, sceneContent, sceneOpening, dilemmaContent, lockCard, lockScene, lockDilemma,
  richiestaCarte, accettaCarte, richiestaGiornata, accettaGiornata, richiestaDilemmi, accettaDilemmi,
  orderFor, computeProfile, buildPayload, buildAnswers, syntheticHistory,
  testoFascia, testoSpinte, notaRuoli, confermaProfilo, MAX_DUBBI,
} from './v2-engine.js';
import {
  CARD_QUESTION, MOMENTI, LIVELLI_PERSONA, CAMPI, MONDI, MONDO_NON_SO, BACKGROUND, SCENES,
} from './v2-items.js';
import {
  LETTERS, h, clamp, wait, withTimeout, vibrate, showToast, askAi, segna, mossaNuova, mainButton, continuaCon, optionList,
  duello, cursore, gettoni, creaStelle,
} from './mosse.js';
import { inAnteprima } from './sito.js';
import { lavoriDelCampo } from './ruoli-funzioni.js';
import {
  LAMPO_MOTORE, createLampoState, nextLampoStep, answerLampo, undoLampo, progressLampo,
  affina, puoAffinare, ecoUltimaScena, AFFINA_MOSSE, assiDaAffinare, famigliaInLizza, MOSSE_CIRCA,
} from './lampo-engine.js';

// Questo controller disegna due test con la stessa grafica: quello a capitoli
// (test-v2.html) e il test rapido "Lampo" (test-lampo.html, <body data-mode="lampo">).
// Cambiano il motore (percorso e scelta delle mosse) e pochi testi; carte,
// scene, duelli, risultato e passaggio al report sono gli stessi.
const LAMPO = document.body.dataset.mode === 'lampo';
const STORE = LAMPO ? 'rf_lampo_state' : 'rf_v2_state';
const nextS = (st) => (LAMPO ? nextLampoStep(st) : nextStep(st));
const answerS = LAMPO ? answerLampo : registra;
const undoS = LAMPO ? undoLampo : undo;
const stage = document.getElementById('v2-stage');
const backBtn = document.getElementById('v2-back');
const starsWrap = document.getElementById('v2-stars-wrap');

const SCENE_BY_ID = Object.fromEntries(SCENES.map((s) => [s.id, s]));

// Come si descrive in breve chi brilla su una dimensione (schermata finale).
const AXIS_SHORT = {
  Analisi: 'ragioni volentieri su dati e logica',
  Relazione: 'funzioni attraverso le persone',
  Creatività: 'ti viene naturale inventare',
  Curiosità: 'cerchi sempre qualcosa di nuovo da capire',
  Leadership: 'ti viene naturale indicare la strada',
  Metodo: 'metti ordine dove serve',
  Concretezza: 'ti piace vedere risultati che si toccano',
};

// ─── STATO ──────────────────────────────────────────────────────
let rinnovato = false;
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    const motore = LAMPO ? LAMPO_MOTORE : ENGINE_VERSION;
    const formatoGiusto = LAMPO ? s?.formato === 'lampo' : s?.formato !== 'lampo';
    if (s && s.v === 2 && formatoGiusto && s.motore === motore && Array.isArray(s.ordineCarte) && s.answers && Array.isArray(s.trail)) return s;
    // Un test iniziato con una versione precedente del motore riparte da capo:
    // carte e scene non sarebbero più le stesse.
    if (s && s.v === 2 && Array.isArray(s.trail) && s.trail.length) rinnovato = true;
  } catch { /* stato illeggibile: si riparte */ }
  return null;
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage pieno o bloccato */ }
}

const restored = load();
let state = restored || (LAMPO ? createLampoState() : createState());
if (!restored) save();

function fmt(min) { return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; }

// ─── NOME GIÀ NOTO (chi ha un profilo) ─────────────────────────
// Non deve mai rallentare l'avvio: se Supabase non risponde in fretta, il
// test chiede il nome come a chiunque.
async function fetchKnownName() {
  try {
    const mod = await withTimeout(import('./supabase.js'), 4000);
    const session = await withTimeout(mod.getSession(), 3000);
    if (!session) return null;
    const profile = await withTimeout(mod.getProfile(), 3000);
    return (profile?.nome || '').trim() || null;
  } catch {
    return null;
  }
}
const namePromise = (!state.trail.length && !state.nomeNoto)
  ? fetchKnownName().then((nome) => {
    if (nome && !state.answers.nome && !state.nomeNoto) { state.nomeNoto = nome; save(); }
    return nome;
  })
  : Promise.resolve(state.nomeNoto);

// ─── TESTI SCRITTI DALL'AI ─────────────────────────────────────
// Appena si conoscono i mondi della persona partono, in parallelo, quattro
// richieste: le carte, la mattina e il pomeriggio della giornata, i dilemmi.
// Ognuna arriva mentre la persona gioca il pezzo precedente. Se una non
// arriva in tempo (o arriva sbagliata) quel pezzo usa i testi standard, che
// misurano esattamente le stesse cose. L'AI non riceve mai il nome della
// persona: scrive {nome} e lo inseriamo noi.
const inflight = {};
// Se la persona torna indietro e cambia mondi, i testi già scritti per i
// mondi di prima si buttano, e le risposte ancora in viaggio si ignorano.
let aiGen = 0;

const AI_JOBS = [
  { nome: 'carte', fase: 'carte', build: () => richiestaCarte(state), accept: (d) => accettaCarte(state, d), timeout: 30000 },
  { nome: 'mattina', fase: 'giornata', build: () => richiestaGiornata(state, 'mattina'), accept: (d) => accettaGiornata(state, d, 'mattina'), timeout: 60000 },
  { nome: 'pomeriggio', fase: 'giornata', build: () => richiestaGiornata(state, 'pomeriggio'), accept: (d) => accettaGiornata(state, d, 'pomeriggio'), timeout: 75000 },
  { nome: 'dilemmi', fase: 'dilemmi', build: () => richiestaDilemmi(state), accept: (d) => accettaDilemmi(state, d), timeout: 90000 },
];

function requestAi() {
  if (LAMPO || !state.answers.mondi) return; // il test rapido non usa l'AI per i testi
  const mondi = JSON.stringify(contextOf(state).mondi);
  if (state.aiMondi && state.aiMondi !== mondi) {
    aiGen++;
    state.carteAi = {};
    state.scenes = {};
    state.dilemmiAi = {};
    AI_JOBS.forEach((job) => { inflight[job.nome] = null; });
  }
  state.aiMondi = mondi;
  save();
  const gen = aiGen;
  for (const job of AI_JOBS) {
    if (inflight[job.nome] || !job.build()) continue;
    const p = (async () => {
      // Un secondo tentativo se il primo fallisce, finché quel pezzo serve ancora.
      for (let tentativo = 0; tentativo < 2; tentativo++) {
        const payload = job.build();
        if (!payload) return;
        const data = await askAi(job.fase, payload, job.timeout);
        if (gen !== aiGen) return;
        if (data && job.accept(data) > 0) { save(); return; }
        await wait(1500);
      }
    })().finally(() => { if (inflight[job.nome] === p) inflight[job.nome] = null; });
    inflight[job.nome] = p;
  }
}

// Aspetta (al massimo `ms`) che arrivi un pezzo ancora in viaggio.
async function waitFor(nome, ms) {
  if (inflight[nome]) await Promise.race([inflight[nome], wait(ms)]);
}

const stars = creaStelle(document.getElementById('v2-stars'), starsWrap);

// ─── CORNICE: orologio, capitolo, cielo, avanzamento ───────────
const CAP_LABEL = {
  prologo: 'Prologo',
  carte: 'Cosa ti accende',
  giornata: 'La tua giornata',
  dilemmi: 'Scelte difficili',
  epilogo: 'Ultime cose',
  risultato: 'Il tuo risultato',
};

// Test rapido: invece dell'orologio, il numero della mossa.
const CAP_LAMPO = {
  prologo: 'Si parte',
  istinto: 'Cosa ti accende',
  scelte: 'Scegli',
  scene: 'Una scena',
  epilogo: 'Ultime cose',
  risultato: 'Il tuo risultato',
};
function faseDaFrazione(f) {
  return f < 0.2 ? 'alba' : f < 0.45 ? 'mattino' : f < 0.7 ? 'pomeriggio' : f < 0.9 ? 'tramonto' : 'notte';
}

function clockFor(step) {
  switch (step.tipo) {
    case 'intro': return '07:30';
    case 'nome': return '07:40';
    case 'momento': return '07:45';
    case 'mondi': return '07:50';
    case 'capitolo': return { 1: '08:00', 2: '08:58', 3: '20:30' }[step.numero];
    case 'card': return fmt(8 * 60 + 2 + step.indice * 2);
    case 'scene': return SCENE_BY_ID[step.id].ora;
    case 'dilemma': return fmt(20 * 60 + 45 + step.indice * 10);
    case 'background': return '22:15';
    case 'livello': return '22:20';
    case 'aspirazione': return '22:25';
    case 'racconto': return '22:35';
    default: return '23:00';
  }
}

function faseFor(ora) {
  const [hh, mm] = ora.split(':').map(Number);
  const x = hh + mm / 60;
  return x < 8.5 ? 'alba' : x < 12.5 ? 'mattino' : x < 16.5 ? 'pomeriggio' : x < 19.5 ? 'tramonto' : 'notte';
}

function updateChrome(step) {
  let fase;
  let pct;
  if (LAMPO) {
    const pr = progressLampo(state);
    const inCorso = step.tipo !== 'intro' && step.tipo !== 'reveal';
    // Nessun totale che cresce: "circa 20 mosse" e una barra. Con "più precisione" la barra riparte.
    if (pr.affinando && inCorso) {
      document.getElementById('v2-ora').textContent = 'Più precisione';
      document.getElementById('v2-cap').textContent = `Mossa ${pr.mossaAffina} di ${pr.totaleAffina}`;
    } else {
      document.getElementById('v2-ora').textContent = inCorso ? `Mossa ${pr.fatte + 1}` : (step.tipo === 'reveal' ? 'Fatto' : 'Lampo');
      document.getElementById('v2-cap').textContent = inCorso ? `${CAP_LAMPO[step.capitolo] || ''} · circa ${MOSSE_CIRCA}` : (CAP_LAMPO[step.capitolo] || '');
    }
    fase = faseDaFrazione(step.tipo === 'reveal' ? 1 : pr.frazione);
    pct = step.tipo === 'reveal' ? 100 : Math.round(pr.frazione * 100);
  } else {
    const ora = clockFor(step);
    document.getElementById('v2-ora').textContent = ora;
    document.getElementById('v2-cap').textContent = CAP_LABEL[step.capitolo] || '';
    fase = faseFor(ora);
    pct = step.tipo === 'reveal' ? 100 : Math.round(progress(state) * 100);
  }
  document.querySelectorAll('.v2-layer').forEach((l) => l.classList.toggle('on', l.dataset.fase === fase));
  document.getElementById('v2-progress-fill').style.width = pct + '%';
  backBtn.classList.toggle('hidden', !state.trail.length || step.tipo === 'intro');
  const big = step.tipo === 'reveal';
  starsWrap.classList.toggle('is-big', big);
  stars.setReveal(big);
}

// ─── CICLO PRINCIPALE ──────────────────────────────────────────
let currentKey = null;
let shownAt = 0;
let keyHandler = null;

document.addEventListener('keydown', (e) => {
  if (keyHandler && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) keyHandler(e);
});

function render() {
  mossaNuova();
  const step = nextS(state);
  if (LAMPO) {
    save(); // la mossa scelta resta ferma anche se si ricarica la pagina
  } else {
    if (step.tipo === 'dilemma' && state.dilCorrente !== step.id) { state.dilCorrente = step.id; save(); }
    // Quello che compare a schermo non cambia più, anche se l'AI risponde dopo.
    const congelato = (step.tipo === 'card' && lockCard(state, step.id))
      || (step.tipo === 'scene' && lockScene(state, step.id))
      || (step.tipo === 'dilemma' && lockDilemma(state, step.id));
    if (congelato) save();
  }
  currentKey = step.key;
  shownAt = performance.now();
  keyHandler = null;
  updateChrome(step);
  const screen = SCREENS[step.tipo](step);
  screen.classList.add('v2-screen');
  screen.tabIndex = -1;
  // "Indietro" sta in fondo alla schermata, dopo il contenuto: fisso in
  // basso finiva sopra le opzioni delle schermate più lunghe.
  stage.replaceChildren(screen, backBtn);
  window.scrollTo({ top: 0 });
}

// Registra la risposta del passo corrente e passa al successivo. Il
// controllo sulla chiave scarta i tocchi arrivati tardi su una schermata
// già superata (doppio tocco, animazioni).
function respond(key, value) {
  if (key !== currentKey) return;
  const before = computeProfile(state).stats;
  answerS(state, key, { ...value, ms: Math.round(performance.now() - shownAt) });
  save();
  if (key === 'mondi') requestAi();
  stars.update(computeProfile(state), before);
  // Test rapido: dopo una scena, una riga sulla conseguenza della scelta (non sul punteggio).
  if (LAMPO && key.startsWith('scene:')) { const eco = ecoUltimaScena(state); if (eco) showToast(eco, 2600); }
  render();
}

backBtn.addEventListener('click', () => {
  if (!undoS(state)) return;
  save();
  stars.update(computeProfile(state));
  render();
});

document.getElementById('v2-exit').addEventListener('click', () => {
  if (window.confirm('Vuoi uscire? Il test resta salvato su questo dispositivo e lo riprendi dalla home quando vuoi.')) {
    window.location.href = 'index.html';
  }
});

// ─── SCHERMATE ─────────────────────────────────────────────────
function screenIntro() {
  const wrap = h('div');
  const nome = state.nomeNoto;
  if (LAMPO) {
    wrap.append(
      h('p', { class: 'v2-eyebrow', text: 'RoleFit · Lampo' }),
      h('h1', { class: 'v2-title' }, nome ? `Ciao ${nome}. ` : '', 'Il tuo profilo, ', h('em', { text: 'in 4 minuti.' })),
      h('p', { class: 'v2-text', text: 'Una ventina di mosse veloci: carte da scorrere, scelte tra due scenari, cursori e qualche scena di lavoro. Niente domande lunghe, niente risposte giuste.' }),
      h('ul', { class: 'v2-meta-list' },
        h('li', {}, h('span', { text: '◈' }), 'Una mossa per volta, in pochi secondi'),
        h('li', {}, h('span', { text: '◷' }), 'Circa 20 mosse, 3-4 minuti, senza fretta'),
        h('li', {}, h('span', { text: '↺' }), 'Puoi tornare indietro o uscire: salviamo da soli')),
    );
    let partito = false;
    wrap.append(h('div', { class: 'v2-actions' }, mainButton('Partiamo', async () => {
      if (partito) return;
      partito = true;
      await Promise.race([namePromise, wait(1500)]);
      respond('intro', { seen: true });
    })));
    return wrap;
  }
  wrap.append(
    h('p', { class: 'v2-eyebrow', text: 'RoleFit · il test a capitoli' }),
    h('h1', { class: 'v2-title' }, nome ? `Ciao ${nome}. ` : '', 'Una giornata di lavoro, ', h('em', { text: 'in 7 minuti.' })),
    h('p', { class: 'v2-text', text: 'Niente domande difficili: scegli d\'istinto tra alcune attività, vivi una giornata di lavoro scritta su misura per te, dalle 9 alle 18, e risolvi qualche dilemma. Ogni volta è diversa. Da come la vivi capiamo come funzioni e dove rendi di più.' }),
    h('ul', { class: 'v2-meta-list' },
      h('li', {}, h('span', { text: '◈' }), '3 capitoli, una cosa per volta'),
      h('li', {}, h('span', { text: '◷' }), 'Circa 7 minuti'),
      h('li', {}, h('span', { text: '↺' }), 'Se esci, riprendi da dove eri')),
  );
  let starting = false;
  wrap.append(h('div', { class: 'v2-actions' }, mainButton('Iniziamo', async () => {
    if (starting) return;
    starting = true;
    await Promise.race([namePromise, wait(1500)]);
    respond('intro', { seen: true });
  })));
  return wrap;
}

function screenNome(step) {
  const input = h('input', { class: 'v2-input', type: 'text', maxlength: '40', placeholder: 'Il tuo nome', autocomplete: 'given-name', 'aria-label': 'Il tuo nome' });
  const go = () => { const v = input.value.trim(); if (v) respond(step.key, { v }); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  setTimeout(() => input.focus(), 60);
  const continua = continuaCon(input, go);
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Prologo' }),
    h('h2', { class: 'v2-title', text: 'Come ti chiamiamo?' }),
    h('p', { class: 'v2-text', text: 'Solo il nome: lo useremo per parlarti, niente di più.' }),
    input,
    h('div', { class: 'v2-actions' },
      continua,
      h('button', { type: 'button', class: 'v2-link', onclick: () => respond(step.key, { v: '' }) }, 'Preferisco non dirlo')),
  );
}

function screenMomento(step) {
  const nome = contextOf(state).nome;
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Prologo' }),
    h('h2', { class: 'v2-title', text: nome ? `${nome}, in che momento sei?` : 'In che momento sei?' }),
    h('p', { class: 'v2-text', text: 'Della tua vita professionale, oggi.' }),
    optionList(MOMENTI, (o) => respond(step.key, { v: o.id })),
  );
}

function screenMondi(step) {
  const MAX = LAMPO ? 3 : 2;
  const scelti = [];
  const btn = mainButton('Continua', () => respond(step.key, { v: [...scelti] }), { disabled: true });
  const chips = h('div', { class: 'v2-chips' });
  const conta = h('p', { class: 'v2-conta', 'aria-live': 'polite' });
  const all = [...MONDI, MONDO_NON_SO];
  const refresh = () => {
    chips.querySelectorAll('.v2-chip').forEach((c) => {
      const v = c.dataset.v;
      const on = scelti.includes(v);
      segna(c, on);
      c.disabled = !on && (scelti.length >= MAX || scelti.includes(MONDO_NON_SO) || (v === MONDO_NON_SO && scelti.length > 0));
    });
    btn.disabled = scelti.length === 0;
    conta.replaceChildren(
      scelti.length ? h('strong', { text: `${scelti.length} di ${MAX}` }) : document.createTextNode(`Fino a ${MAX}`),
      document.createTextNode(scelti.length ? (scelti.length >= MAX ? ' scelti: per cambiare, tocca un settore scelto' : ' scelti') : ''),
    );
    conta.classList.toggle('is-pieno', scelti.length >= MAX);
  };
  all.forEach((m) => {
    const c = h('button', { type: 'button', class: 'v2-chip', 'data-v': m, 'aria-pressed': 'false', text: m });
    c.addEventListener('click', () => {
      const i = scelti.indexOf(m);
      if (i >= 0) scelti.splice(i, 1); else scelti.push(m);
      vibrate();
      refresh();
    });
    chips.append(c);
  });
  refresh();
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Prologo' }),
    h('h2', { class: 'v2-title', text: 'Quali mondi ti incuriosiscono?' }),
    h('p', { class: 'v2-text', text: LAMPO ? 'Scegline fino a 3: ci servono per consigliarti ruoli di quei settori. Non serve esserci già dentro.' : 'Scegline uno o due: la tua giornata la scriviamo lì, ogni volta in modo diverso. Non serve esserci già dentro.' }),
    chips,
    conta,
    h('div', { class: 'v2-actions' }, btn),
  );
}

function screenCapitolo(step) {
  const ctx = contextOf(state);
  const n = ctx.nome;
  const testi = {
    1: {
      titolo: 'Cosa ti accende',
      testo: `Ti mostriamo ${state.ordineCarte.length} attività, una alla volta. Rispondi d'istinto: ti piacerebbe passarci una giornata? Non c'è una risposta giusta: più rispondi di pancia, più il risultato ti somiglia.`,
      bottone: 'Inizia',
    },
    2: {
      titolo: 'La tua giornata',
      testo: `${n ? `${n}, sono` : 'Sono'} le 8:58 e la giornata sta per cominciare: sette momenti, dalle 9 alle 18, con le persone con cui lavori. Rispondi come faresti in una giornata vera, perché quello che succede dopo dipende dalle tue scelte.`,
      bottone: 'Entra nella giornata',
      // La mattina scritta dall'AI di solito è già pronta; se è ancora in
      // viaggio la aspettiamo qualche secondo, poi si parte comunque.
      aspetta: ['mattina', 8000, 'Sto preparando la tua giornata…'],
    },
    3: {
      titolo: 'Scelte difficili',
      testo: `${n ? `${n}, la` : 'La'} giornata è finita. Ora qualche scelta secca tra due cose che vorresti entrambe: tieni quella che senti più tua.`,
      bottone: 'Avanti',
      aspetta: ['dilemmi', 5000, 'Un attimo…'],
    },
  }[step.numero];
  let partito = false;
  const btn = mainButton(testi.bottone, async () => {
    if (partito) return;
    partito = true;
    if (testi.aspetta && inflight[testi.aspetta[0]]) {
      btn.disabled = true;
      btn.replaceChildren(h('span', { class: 'v2-wait', text: testi.aspetta[2] }));
      await waitFor(testi.aspetta[0], testi.aspetta[1]);
    }
    respond(step.key, { seen: true });
  });
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: `Capitolo ${step.numero} di 3` }),
    h('h2', { class: 'v2-title', text: testi.titolo }),
    h('p', { class: 'v2-text', text: testi.testo }),
    step.numero === 1 ? h('p', { class: 'v2-note', text: 'Sul telefono puoi anche trascinare le carte: a destra è sì, a sinistra è no.' }) : null,
    h('div', { class: 'v2-actions' }, btn),
  );
}

// ─── CAPITOLO 1: CARTE ─────────────────────────────────────────
function screenCard(step) {
  const card = cardContent(state, step.id);
  const nome = contextOf(state).nome;
  const rimaste = LAMPO ? 0 : step.totale - step.indice - 1;
  if (!LAMPO && step.indice === Math.floor(step.totale / 2) && !state.answers['card:' + step.id]) {
    showToast(`Metà mazzo${nome ? `, ${nome}` : ''}: avanti così.`, 2200);
  }
  const deck = h('div', { class: 'v2-deck' });
  if (rimaste >= 2) deck.append(h('div', { class: 'v2-ghost g2' }));
  if (rimaste >= 1) deck.append(h('div', { class: 'v2-ghost g1' }));
  const stampSi = h('span', { class: 'v2-stamp si', text: 'SÌ' });
  const stampNo = h('span', { class: 'v2-stamp no', text: 'NO' });
  const stampForse = h('span', { class: 'v2-stamp forse', text: 'FORSE' });
  const c = h('div', { class: 'v2-card', role: 'group', 'aria-label': card.testo },
    stampSi, stampNo, stampForse,
    h('div', { class: 'v2-card-icon', text: card.icona }),
    h('p', { class: 'v2-card-text', text: card.testo }));
  deck.append(c);

  let done = false;
  const pulsanti = {};
  const commit = (v) => {
    if (done) return;
    done = true;
    segna(pulsanti[v], true);
    c.classList.remove('is-dragging');
    c.style.transform = '';
    c.classList.add('fly-' + v);
    vibrate();
    setTimeout(() => respond(step.key, { v }), 230);
  };

  // Trascinamento: a destra sì, a sinistra no, in alto forse.
  let dragging = false;
  let pid = null;
  let sx = 0;
  let sy = 0;
  let dx = 0;
  let dy = 0;
  c.addEventListener('pointerdown', (e) => {
    if (done) return;
    dragging = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; dy = 0;
    try { c.setPointerCapture(pid); } catch { /* non supportato */ }
    c.classList.add('is-dragging');
  });
  c.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pid) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    c.style.transform = `translate(${dx}px, ${Math.min(dy, 0) * 0.6}px) rotate(${dx / 18}deg)`;
    stampSi.style.opacity = clamp(dx / 90, 0, 1);
    stampNo.style.opacity = clamp(-dx / 90, 0, 1);
    stampForse.style.opacity = Math.abs(dx) < 40 ? clamp(-dy / 90, 0, 1) : 0;
  });
  const end = (e) => {
    if (!dragging || (e && e.pointerId !== pid)) return;
    dragging = false;
    if (dx > 90) return commit('si');
    if (dx < -90) return commit('no');
    if (dy < -90 && Math.abs(dx) < 60) return commit('forse');
    c.classList.remove('is-dragging');
    c.style.transform = '';
    [stampSi, stampNo, stampForse].forEach((s) => { s.style.opacity = 0; });
  };
  c.addEventListener('pointerup', end);
  c.addEventListener('pointercancel', end);

  keyHandler = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); commit('si'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); commit('no'); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); commit('forse'); }
  };

  // I tre pulsanti sono identici finché non se ne tocca uno: il colore arriva con la scelta.
  const btn = (v, icon, label) => (pulsanti[v] = h('button', { type: 'button', class: `v2-swipe-btn ${v}`, 'aria-label': label, 'aria-pressed': 'false', onclick: () => commit(v) },
    h('span', { text: icon }), h('span', { text: label })));

  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: LAMPO ? 'Carta' : `Carta ${step.indice + 1} di ${step.totale}` }),
    h('p', { class: 'v2-question', text: CARD_QUESTION }),
    deck,
    h('div', { class: 'v2-swipe-btns' }, btn('no', '✕', 'No'), btn('forse', '?', 'Forse'), btn('si', '✓', 'Sì')),
    LAMPO ? h('p', { class: 'v2-counter', text: 'Anche trascinando: destra sì, sinistra no' }) : h('p', { class: 'v2-counter', text: rimaste ? `${rimaste} ${rimaste === 1 ? 'carta' : 'carte'} ancora` : 'Ultima carta' }),
  );
}

// ─── CAPITOLO 2: LA GIORNATA ───────────────────────────────────
function sceneHead(sc) {
  return [
    // Nel test rapido le scene non seguono un orario: l'ora si toglie.
    h('div', { class: 'v2-scene-head' }, LAMPO ? null : h('span', { class: 'v2-scene-ora', text: sc.ora }), h('span', { class: 'v2-scene-titolo', text: sc.titolo })),
    h('p', { class: 'v2-text', text: sc.testo }),
  ];
}

function screenScene(step) {
  const sc = sceneContent(state, step.id);
  const eco = LAMPO ? null : sceneOpening(state, step.id); // nel test rapido la conseguenza arriva come riga dopo la scelta
  const wrap = h('div', {},
    h('p', { class: 'v2-eyebrow', text: LAMPO ? 'Una scena' : `Scena ${step.indice + 1} di ${step.totale}` }),
    eco ? h('p', { class: 'v2-eco', text: eco }) : null,
    ...sceneHead(sc));

  if (sc.tipo === 'pick') {
    wrap.append(h('p', { class: 'v2-question', text: sc.domanda }), optionList(sc.opzioni, (o) => respond(step.key, { pick: o.id })));
    return wrap;
  }

  if (sc.tipo === 'rank') {
    const order = [];
    const list = h('div', { class: 'v2-options' });
    const btn = mainButton('Avanti', () => respond(step.key, { order: [...order] }), { disabled: true });
    const conta = h('p', { class: 'v2-conta', 'aria-live': 'polite' });
    const refresh = () => {
      list.querySelectorAll('.v2-opt').forEach((b) => {
        const pos = order.indexOf(b.dataset.id);
        segna(b, pos >= 0);
        b.querySelector('.v2-opt-badge').textContent = pos >= 0 ? String(pos + 1) : '';
      });
      btn.disabled = order.length < sc.scegli;
      conta.replaceChildren(
        h('strong', { text: `${order.length} di ${sc.scegli}` }),
        document.createTextNode(order.length >= sc.scegli ? ' scelti, in ordine: per cambiare tocca un messaggio scelto' : ' scelti, nell\'ordine in cui li apri'),
      );
      conta.classList.toggle('is-pieno', order.length >= sc.scegli);
    };
    sc.opzioni.forEach((o) => {
      const b = h('button', { type: 'button', class: 'v2-opt', 'data-id': o.id, 'aria-pressed': 'false' },
        h('span', { class: 'v2-opt-badge' }),
        h('span', { class: 'v2-opt-body' }, h('span', { class: 'v2-opt-from', text: o.mittente }), h('span', { text: o.testo })));
      b.addEventListener('click', () => {
        const i = order.indexOf(o.id);
        if (i >= 0) order.splice(i, 1);
        else if (order.length < sc.scegli) { order.push(o.id); vibrate(); }
        refresh();
      });
      list.append(b);
    });
    refresh();
    wrap.append(h('p', { class: 'v2-question', text: sc.domanda }), list, conta, h('div', { class: 'v2-actions' }, btn));
    return wrap;
  }

  if (sc.tipo === 'twostep') {
    const body = h('div');
    const fase1 = () => {
      mossaNuova();
      body.replaceChildren(
        h('p', { class: 'v2-question', text: sc.domanda }),
        optionList(sc.opzioni, (o) => fase2(o)),
      );
    };
    const fase2 = (primo) => {
      mossaNuova();
      body.replaceChildren(
        h('span', { class: 'v2-pill' }, `1ª mossa: ${primo.testo}`),
        h('p', { class: 'v2-question', text: sc.domanda2 }),
        optionList(sc.opzioni.filter((o) => o.id !== primo.id), (o) => respond(step.key, { first: primo.id, second: o.id }), {
          badge: (o, i) => LETTERS[i],
        }),
        h('button', { type: 'button', class: 'v2-link', onclick: fase1 }, 'Cambia la prima mossa'),
      );
      body.classList.remove('v2-screen');
      void body.offsetWidth;
      body.classList.add('v2-screen');
    };
    fase1();
    wrap.append(body);
    return wrap;
  }

  if (sc.tipo === 'budget') {
    wrap.append(h('p', { class: 'v2-question', text: sc.domanda }), ...gettoni(sc, (tokens) => respond(step.key, { tokens })));
    return wrap;
  }

  if (sc.tipo === 'energia') {
    const body = h('div');
    const fase1 = () => {
      mossaNuova();
      const scelte = [];
      const list = h('div', { class: 'v2-options' });
      const btn = mainButton('Avanti', () => fase2([...scelte]), { disabled: true });
      sc.opzioni.forEach((o) => {
        const b = h('button', { type: 'button', class: 'v2-opt', 'data-id': o.id, 'aria-pressed': 'false' },
          h('span', { class: 'v2-opt-badge' }), h('span', { class: 'v2-opt-body' }, h('span', { text: o.testo })));
        b.addEventListener('click', () => {
          const i = scelte.indexOf(o.id);
          if (i >= 0) scelte.splice(i, 1);
          else if (scelte.length < sc.max) { scelte.push(o.id); vibrate(); }
          list.querySelectorAll('.v2-opt').forEach((x) => {
            const on = scelte.includes(x.dataset.id);
            segna(x, on);
            x.querySelector('.v2-opt-badge').textContent = on ? '✓' : '';
          });
          btn.disabled = scelte.length === 0;
        });
        list.append(b);
      });
      body.replaceChildren(h('p', { class: 'v2-question', text: sc.domanda }), list, h('div', { class: 'v2-actions' }, btn));
    };
    const fase2 = (energia) => {
      mossaNuova();
      body.replaceChildren(
        h('p', { class: 'v2-question', text: sc.domanda2 }),
        optionList(sc.opzioni2, (o) => respond(step.key, { energia, drain: o.id })),
        h('button', { type: 'button', class: 'v2-link', onclick: fase1 }, 'Torna ai momenti di energia'),
      );
    };
    fase1();
    wrap.append(body);
    return wrap;
  }
  return wrap;
}

// ─── CAPITOLO 3: DILEMMI ───────────────────────────────────────
function screenDilemma(step) {
  const d = dilemmaContent(state, step.id);
  // Quale opzione sta sopra cambia da un test all'altro (ma resta ferma
  // ricaricando la pagina): la posizione non deve influenzare la scelta.
  const m = duello(d, orderFor(state, 'dil:' + step.id, ['a', 'b']), (v) => respond(step.key, { pick: v }));
  keyHandler = m.tasti;
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: LAMPO ? 'Due strade' : `Scelta ${step.indice + 1}` }),
    d.intro ? h('p', { class: 'v2-dil-intro', text: d.intro }) : null,
    h('p', { class: 'v2-question', text: LAMPO ? 'Quale scegli?' : 'Quale tieni?' }),
    m.nodo);
}

// ─── CURSORE (test rapido) ─────────────────────────────────────
// I lati cambiano a ogni test, così la posizione non influenza.
function screenSlider(step) {
  const d = dilemmaContent(state, step.id);
  const m = cursore(d, orderFor(state, 'sld:' + step.id, ['a', 'b']), (v) => respond(step.key, { v, mosso: true }));
  keyHandler = m.tasti;
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Un cursore' }),
    d.intro ? h('p', { class: 'v2-dil-intro', text: d.intro }) : null,
    h('p', { class: 'v2-question', text: 'Dove ti metti?' }),
    ...m.nodi);
}

// ─── EPILOGO ───────────────────────────────────────────────────
function screenBackground(step) {
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Ultime cose' }),
    h('h2', { class: 'v2-title', text: 'Da dove parti?' }),
    h('p', { class: 'v2-text', text: 'Il tuo percorso di studi: ci serve per rendere concreti i consigli su come arrivare ai ruoli.' }),
    optionList(BACKGROUND.map((testo) => ({ testo })), (o) => respond(step.key, { v: o.testo })),
  );
}

// Solo a chi lavora già. Le frasi dicono cosa succede oggi al lavoro: niente titoli
// da scegliere, e nessuna risposta già segnata.
function screenLivello(step) {
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Ultime cose' }),
    h('h2', { class: 'v2-title', text: 'Nel lavoro di oggi, dove ti ritrovi?' }),
    h('p', { class: 'v2-text', text: 'Scegli quello che è già vero adesso, non quello a cui punti.' }),
    optionList(LIVELLI_PERSONA, (o) => respond(step.key, { v: o.id })),
    h('div', { class: 'v2-actions' }, h('button', { type: 'button', class: 'v2-link', onclick: () => respond(step.key, { v: '' }) }, 'Preferisco non dirlo')),
  );
}

function screenAspirazione(step) {
  const input = h('input', { class: 'v2-input', type: 'text', maxlength: '80', placeholder: 'Scrivilo qui, se ce l\'hai', autocomplete: 'off', 'aria-label': 'Il ruolo che hai in mente' });
  const go = () => { const v = input.value.trim(); if (v) respond(step.key, { v }); };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Ultime cose' }),
    h('h2', { class: 'v2-title', text: 'Hai già in mente un ruolo?' }),
    h('p', { class: 'v2-text', text: 'Un lavoro che sogni o a cui stai pensando: nel report ti diremo quanto è vicino a te.' }),
    input,
    h('div', { class: 'v2-actions' },
      continuaCon(input, go),
      h('button', { type: 'button', class: 'v2-link', onclick: () => respond(step.key, { v: '' }) }, 'No, sorprendimi')),
  );
}

function screenRacconto(step) {
  const area = h('textarea', { class: 'v2-textarea', maxlength: '1200', placeholder: 'Anche solo due righe…', 'aria-label': 'Il tuo racconto' });
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let mic = null;
  if (SR) {
    let rec = null;
    mic = h('button', { type: 'button', class: 'v2-mic' }, '🎙 Dettalo a voce');
    mic.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      try {
        rec = new SR();
        rec.lang = 'it-IT';
        rec.continuous = true;
        rec.interimResults = false;
        rec.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) area.value = (area.value ? area.value.trimEnd() + ' ' : '') + e.results[i][0].transcript.trim();
          }
        };
        rec.onend = () => { rec = null; mic.classList.remove('is-on'); mic.textContent = '🎙 Dettalo a voce'; };
        rec.start();
        mic.classList.add('is-on');
        mic.textContent = 'Sto ascoltando… tocca per fermare';
      } catch {
        rec = null;
        mic.remove();
      }
    });
  }
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Ultime cose' }),
    h('h2', { class: 'v2-title', text: 'Un\'ultima cosa, se ti va' }),
    h('p', { class: 'v2-text', text: 'Ripensa a un momento in cui il tempo è volato mentre facevi qualcosa, al lavoro o fuori. Raccontalo in due righe: renderà il tuo report più tuo.' }),
    area,
    mic,
    h('p', { class: 'v2-note', text: 'Resta privato: le aziende non lo vedono mai.' }),
    h('div', { class: 'v2-actions' },
      mainButton('Vedi il risultato', () => respond(step.key, { v: area.value.trim() })),
      h('button', { type: 'button', class: 'v2-link', onclick: () => respond(step.key, { v: '' }) }, 'Salta')),
  );
}

// ─── RISULTATO ─────────────────────────────────────────────────
// Il profilo e i tre ruoli si vedono subito: sono calcolati qui, senza
// chiamare nessuno. L'email serve dopo, per salvare il report completo.
function handoff(payload) {
  localStorage.setItem('rf_history', JSON.stringify(syntheticHistory(payload)));
  localStorage.setItem('rf_activities', JSON.stringify({ _v2: payload }));
  localStorage.setItem('rf_answers', JSON.stringify(buildAnswers(state)));
  localStorage.setItem('rf_aspiration', payload.contesto.aspirazione || '');
  localStorage.removeItem('rf_report_saved');
}

// «Abbiamo capito bene?»: la persona conferma o corregge. Facoltativo, niente è già
// scelto. I numeri misurati non si ritoccano: cambia quanto ci fidiamo di loro.
function pannelloConferma(ruoli) {
  const ora = () => state.conferma || {};
  let altro = !!ora().campo; // ha detto "un altro campo"
  const esito = h('p', { class: 'v2-note', id: 'v2-conferma-esito', 'aria-live': 'polite' });
  const salva = (cambi) => {
    confermaProfilo(state, cambi);
    save();
    try { handoff(buildPayload(state)); } catch (e) { console.error('Passaggio al report non riuscito:', e); }
    vibrate();
    aggiorna();
  };
  const gruppo = (id, titolo, voci, acceso, scegli) => {
    const chips = h('div', { class: 'v2-chips', role: 'group', 'aria-labelledby': id }, voci.map((o) => h('button', {
      type: 'button', class: 'v2-chip', 'data-v': o.id, 'aria-pressed': 'false', text: o.testo, onclick: () => scegli(o.id),
    })));
    const nodo = h('div', { class: 'v2-conferma-gruppo' }, h('p', { class: 'v2-conferma-domanda', id, text: titolo }), chips);
    return { nodo, aggiorna: () => chips.querySelectorAll('.v2-chip').forEach((b) => segna(b, acceso(b.dataset.v))) };
  };
  const profilo = gruppo('v2-c-profilo', 'Ti ritrovi in questo profilo?', [{ id: 'si', testo: 'Sì' }, { id: 'parte', testo: 'In parte' }, { id: 'no', testo: 'No' }],
    (v) => ora().profilo === v, (v) => salva({ profilo: ora().profilo === v ? null : v }));
  const dubbi = gruppo('v2-c-dubbi', `Che cosa non torna? Fino a ${MAX_DUBBI}`, AXES.map((k) => ({ id: k, testo: k })),
    (v) => !!ora().dubbi?.includes(v), (v) => {
      const d = ora().dubbi || [];
      if (!d.includes(v) && d.length >= MAX_DUBBI) return;
      salva({ dubbi: d.includes(v) ? d.filter((k) => k !== v) : [...d, v] });
    });
  const lavoro = gruppo('v2-c-ruolo', 'In quale di questi lavori ti vedi di più?', [...ruoli.map((x) => ({ id: x.id, testo: x.nome })), { id: 'altro', testo: 'Nessuno di questi' }],
    (v) => (v === 'altro' ? altro : ora().ruolo === v), (v) => {
      if (v === 'altro') { altro = !altro; salva({ ruolo: null, campo: null }); return; }
      altro = false;
      salva({ ruolo: ora().ruolo === v ? null : v, campo: null });
    });
  const campo = gruppo('v2-c-campo', 'In quale campo ti vedi, allora?', CAMPI, (v) => ora().campo === v, (v) => salva({ campo: ora().campo === v ? null : v, ruolo: null }));
  // Il lavoro preciso, dopo il campo: serve a chi fa un mestiere che i tre ruoli non dicono.
  // I tre già scartati con «Nessuno di questi» non si ripetono.
  const preciso = h('div');
  let campoMostrato = null;
  let lavori = null;
  const mostraLavori = (c) => {
    if (c === campoMostrato) return;
    campoMostrato = c;
    lavori = c ? gruppo('v2-c-preciso', 'C\'è il tuo lavoro, o quello che vorresti? Se non c\'è, lascia pure così.', lavoriDelCampo(c).filter((x) => !ruoli.some((r) => r.id === x.id)).map((x) => ({ id: x.id, testo: x.nome })),
      (v) => ora().ruolo === v, (v) => salva({ ruolo: ora().ruolo === v ? null : v })) : null;
    preciso.replaceChildren(...(lavori ? [lavori.nodo] : []));
  };
  function aggiorna() {
    mostraLavori(ora().campo || null);
    lavori?.aggiorna();
    dubbi.nodo.classList.toggle('hidden', !['parte', 'no'].includes(ora().profilo));
    campo.nodo.classList.toggle('hidden', !altro);
    [profilo, dubbi, lavoro, campo].forEach((g) => g.aggiorna());
    esito.textContent = state.conferma ? 'Segnato. I numeri restano quelli delle tue risposte: cambia quanto possiamo fidarcene.' : 'Se non rispondi va bene lo stesso.';
  }
  aggiorna();
  return h('section', { class: 'v2-conferma', id: 'v2-conferma', 'aria-labelledby': 'v2-c-titolo' },
    h('h3', { class: 'v2-ruoli-titolo', id: 'v2-c-titolo', text: 'Abbiamo capito bene?' }),
    h('p', { class: 'v2-ruoli-nota', text: 'Un test può sbagliare. Dicci tu dove, in due tocchi.' }),
    profilo.nodo, dubbi.nodo, lavoro.nodo, campo.nodo, preciso, esito);
}

function screenReveal() {
  const payload = buildPayload(state);
  const r = payload.risultato;
  const ctx = payload.contesto;
  try { handoff(payload); } catch (e) { console.error('Passaggio al report non riuscito:', e); }

  const top = [...AXES].sort((a, b) => r.assi[b] - r.assi[a]).slice(0, 2);
    const wrap = h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Il tuo risultato' }),
    h('h2', { class: 'v2-title' }, ctx.nome ? `${ctx.nome}, ecco la tua ` : 'Ecco la tua ', h('em', { text: 'costellazione.' })),
    h('p', { class: 'v2-reveal-text' },
      'Nelle tue scelte tornano spesso ', h('strong', { text: top[0] }), ' e ', h('strong', { text: top[1] }),
      ` (${AXIS_SHORT[top[0]]} e ${AXIS_SHORT[top[1]]}).`),
  );
  if (r.qualita?.nota) wrap.append(h('p', { class: 'v2-quality', text: r.qualita.nota }));
  // Tre ruoli con lo stesso peso: il primo della lista non è "quello giusto".
  wrap.append(
    h('h3', { class: 'v2-ruoli-titolo', text: 'Tre ruoli vicini a te' }),
    h('p', { class: 'v2-ruoli-nota', text: notaRuoli(LAMPO ? 'lampo' : 'capitoli') }),
  );
  r.ruoli.forEach((rl) => {
    wrap.append(h('div', { class: 'v2-role-card' },
      h('div', { class: 'v2-role-top' }, h('span', { class: 'v2-role-name', text: rl.nome }), h('span', { class: 'v2-role-fascia', 'data-fascia': rl.fascia, text: testoFascia(rl) })),
      h('p', { class: 'v2-role-desc', text: rl.desc }),
      h('p', { class: 'v2-role-spinte' }, testoSpinte(rl), h('span', { class: 'v2-role-pct', text: `circa ${rl.match}%` }))));
  });
  wrap.append(pannelloConferma(r.ruoli));
  wrap.append(
    h('p', { class: 'v2-teaser', text: 'Questo è il risultato. Il report lo scriviamo per te e lo mandiamo a un indirizzo che ci dici. Dentro trovi il perché di ogni ruolo, spiegato con le tue risposte, e i passi per arrivarci.' }),
    ...(inAnteprima(location.origin) ? [h('p', { class: 'v2-note', id: 'v2-nota-anteprima', text: 'Stai usando una versione di prova del sito. Per ricevere il report ti chiediamo l\'email, poi il link ti porta al sito vero e lì ritrovi questo test.' })] : []),
    h('div', { class: 'v2-actions' },
      mainButton('Leggi il report completo →', () => {
        try { localStorage.removeItem(STORE); } catch { /* niente */ }
        window.location.href = 'report.html';
      }),
      LAMPO && puoAffinare(state) ? h('button', {
        type: 'button',
        class: 'v2-link',
        onclick: () => { affina(state); save(); render(); },
      }, `Più precisione ${famigliaInLizza(state) ? 'tra ruoli simili' : `su ${assiDaAffinare(state).join(' e ')}`}: altre ${AFFINA_MOSSE} mosse mirate (circa 1 minuto)`) : null,
      LAMPO ? h('a', { class: 'v2-link', id: 'v2-capitoli', href: 'test-v2.html' }, 'Vuoi approfondire? Test a capitoli, circa 7 minuti') : null,
      h('button', {
        type: 'button',
        class: 'v2-link',
        onclick: () => {
          if (!window.confirm('Vuoi rifare il test da capo? Le risposte di adesso andranno perse.')) return;
          localStorage.removeItem(STORE);
          window.location.reload();
        },
      }, 'Rifai da capo')),
  );
  return wrap;
}

const SCREENS = {
  intro: screenIntro,
  nome: screenNome,
  momento: screenMomento,
  mondi: screenMondi,
  capitolo: screenCapitolo,
  card: screenCard,
  scene: screenScene,
  dilemma: screenDilemma,
  background: screenBackground,
  livello: screenLivello,
  slider: screenSlider,
  aspirazione: screenAspirazione,
  racconto: screenRacconto,
  reveal: screenReveal,
};

// ─── AVVIO ─────────────────────────────────────────────────────
stars.update(computeProfile(state));
render();
if (restored && state.trail.length) {
  const nome = contextOf(state).nome;
  showToast(`Eccoti di nuovo${nome ? `, ${nome}` : ''}: riprendiamo da dove eri.`);
} else if (rinnovato) {
  showToast('Il test è stato rinnovato da quando l\'hai iniziato: si riparte da capo.', 4500);
}
requestAi();
