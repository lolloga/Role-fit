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
  testoFascia, testoSpinte, notaRuoli,
} from './v2-engine.js';
import {
  AXIS_COLORS, CARD_QUESTION, MOMENTI, MONDI, MONDO_NON_SO, BACKGROUND, SCENES,
} from './v2-items.js';
import { inAnteprima } from './sito.js';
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
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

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

// ─── PICCOLI AIUTI ──────────────────────────────────────────────
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  children.flat().forEach((c) => { if (c != null) el.append(c); });
  return el;
}
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('timeout'); })]);
function vibrate() { try { navigator.vibrate?.(8); } catch { /* non supportato */ } }
function fmt(min) { return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`; }

function showToast(text, ms = 3200) {
  const t = document.getElementById('v2-toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.add('hidden'), ms);
}

function parseJsonText(text) {
  if (typeof text !== 'string') return null;
  try { return JSON.parse(text); } catch { /* prova a estrarre */ }
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a === -1 || b <= a) return null;
  try { return JSON.parse(text.slice(a, b + 1)); } catch { return null; }
}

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

async function askAi(fase, payload, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/claude', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fase, messages: [{ role: 'user', content: JSON.stringify(payload) }] }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return parseJsonText(data?.content?.[0]?.text);
  } catch (e) {
    console.warn(`Testi dell'AI non disponibili (${fase}), uso quelli standard:`, e?.name || e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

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

// ─── COSTELLAZIONE ─────────────────────────────────────────────
// Durante il test: 7 stelle senza nome che si accendono man mano che
// arrivano segnali (più segnali = più luce) e si spostano verso il loro
// valore. I nomi compaiono solo alla fine, per non suggerire risposte.
const stars = (() => {
  const canvas = document.getElementById('v2-stars');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0;
  let H = 0;
  let reveal = false;
  let revealAt = 0;
  let t = 0;
  const cur = {};
  const tgt = {};
  const lum = {};
  const tgtLum = {};
  const pulse = {};
  AXES.forEach((k) => { cur[k] = 50; tgt[k] = 50; lum[k] = 0.15; tgtLum[k] = 0.15; pulse[k] = -1e9; });

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) draw(performance.now());
  }

  function update(profile, before) {
    AXES.forEach((k) => {
      tgt[k] = profile.assi[k];
      tgtLum[k] = 0.18 + 0.82 * Math.min(1, profile.stats[k].W / 6);
      if (before && profile.stats[k].W > (before[k]?.W ?? 0) + 0.01) pulse[k] = performance.now();
    });
    if (reduce) { AXES.forEach((k) => { cur[k] = tgt[k]; lum[k] = tgtLum[k]; }); draw(performance.now()); }
  }

  function setReveal(on) {
    if (reveal === on) return;
    reveal = on;
    revealAt = performance.now();
  }

  function fillTextIn(text, x, y) {
    const half = ctx.measureText(text).width / 2;
    ctx.fillText(text, clamp(x, half + 4, W - half - 4), y);
  }

  function draw(now) {
    if (!W || !H) return;
    t += 1;
    ctx.clearRect(0, 0, W, H);
    AXES.forEach((k) => {
      cur[k] += (tgt[k] - cur[k]) * (reduce ? 1 : 0.07);
      lum[k] += (tgtLum[k] - lum[k]) * (reduce ? 1 : 0.07);
    });
    const CX = W / 2;
    const CY = H / 2;
    const R = Math.min(W * 0.42, H * (reveal ? 0.36 : 0.42));
    const pos = AXES.map((k, i) => {
      const a = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
      const r = R * (0.16 + 0.84 * (cur[k] / 100));
      return { k, i, a, x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
    });

    // nucleo
    const core = 4 + Math.sin(t * 0.04) * (reduce ? 0 : 0.6);
    const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, core * 6);
    g.addColorStop(0, 'rgba(93,202,165,0.45)');
    g.addColorStop(1, 'rgba(93,202,165,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(CX, CY, core * 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F0FFF4';
    ctx.beginPath(); ctx.arc(CX, CY, core * 0.7, 0, Math.PI * 2); ctx.fill();

    // forma del profilo
    const lumMedia = AXES.reduce((s, k) => s + lum[k], 0) / AXES.length;
    ctx.strokeStyle = `rgba(93,202,165,${0.08 + 0.22 * lumMedia})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    pos.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = `rgba(93,202,165,${0.02 + 0.05 * lumMedia})`;
    ctx.fill();

    pos.forEach((p) => {
      const color = AXIS_COLORS[p.k];
      const l = lum[p.k];
      ctx.strokeStyle = `rgba(93,202,165,${0.05 + 0.08 * l})`;
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(p.x, p.y); ctx.stroke();

      const twinkle = reduce ? 0 : Math.sin(t * 0.05 + p.i * 1.7) * 0.12;
      const halo = 7 + l * 9 + twinkle * 4;
      const hg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
      hg.addColorStop(0, color + Math.round(clamp(l + twinkle, 0.1, 1) * 200).toString(16).padStart(2, '0'));
      hg.addColorStop(1, color + '00');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(p.x, p.y, halo, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = clamp(0.35 + l * 0.65, 0, 1);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 + l * 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;

      // anello che si espande quando la stella riceve un segnale
      const age = now - pulse[p.k];
      if (!reduce && age >= 0 && age < 700) {
        const q = age / 700;
        ctx.strokeStyle = color + Math.round((1 - q) * 160).toString(16).padStart(2, '0');
        ctx.beginPath(); ctx.arc(p.x, p.y, 6 + q * 18, 0, Math.PI * 2); ctx.stroke();
      }

      if (reveal) {
        const fade = clamp((now - revealAt - 500) / 900, 0, 1);
        const small = W < 420;
        const d = small ? 22 : 28;
        const lx = p.x + Math.cos(p.a) * d;
        const ly = p.y + Math.sin(p.a) * d;
        ctx.globalAlpha = fade;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `600 ${small ? 11 : 13}px ${getComputedStyle(document.body).fontFamily}`;
        ctx.fillStyle = 'rgba(240,255,244,0.85)';
        fillTextIn(p.k, lx, ly);
        ctx.font = `${small ? 10 : 11}px ui-monospace, monospace`;
        ctx.fillStyle = 'rgba(240,255,244,0.45)';
        fillTextIn(String(Math.round(tgt[p.k])), lx, ly + (small ? 13 : 15));
        ctx.globalAlpha = 1;
      }
    });
  }

  function loop(now) { draw(now); if (!reduce) requestAnimationFrame(loop); }
  // Il riquadro cambia altezza (anche in animazione, alla schermata finale):
  // il disegno va ridimensionato a ogni cambio, altrimenti si deforma.
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(starsWrap);
  else window.addEventListener('resize', resize);
  resize();
  if (!reduce) requestAnimationFrame(loop);
  return { update, setReveal, resize };
})();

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

// ─── NESSUNA RISPOSTA GIÀ SCELTA ───────────────────────────────
// Dopo un tocco la mossa nuova compare sotto il dito o il puntatore fermo: il
// browser la considera "sotto il mouse" e l'opzione lì sotto si accendeva come
// se fosse già scelta. L'evidenza al passaggio del mouse vale quindi solo dopo
// che il mouse si è mosso davvero sulla mossa nuova, e mai con il tocco.
const mouse = { x: null, y: null };
function mossaNuova() { document.body.classList.remove('v2-mouse'); }
document.addEventListener('pointerdown', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, true);
document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || document.body.classList.contains('v2-mouse')) return;
  if (mouse.x !== null && Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) < 6) return;
  mouse.x = e.clientX; mouse.y = e.clientY;
  document.body.classList.add('v2-mouse');
}, true);
document.addEventListener('pointermove', (e) => {
  if (document.body.classList.contains('v2-mouse')) { mouse.x = e.clientX; mouse.y = e.clientY; }
}, true);

// Stato "scelto" di un'opzione: per l'occhio e per i lettori di schermo insieme,
// sempre e solo dopo un'azione della persona.
function segna(el, on) {
  el.classList.toggle('is-on', on);
  el.setAttribute('aria-pressed', String(on));
}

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
function mainButton(label, onClick, { disabled = false } = {}) {
  return h('button', { type: 'button', class: 'btn btn--primary v2-main-btn', disabled, onclick: onClick }, label);
}

// "Continua" resta spento finché il campo è vuoto.
function continuaCon(input, go) {
  const btn = mainButton('Continua', go, { disabled: true });
  input.addEventListener('input', () => { btn.disabled = !input.value.trim(); });
  return btn;
}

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

function optionList(options, onPick, { badge = (o, i) => LETTERS[i], from = null } = {}) {
  const list = h('div', { class: 'v2-options' });
  let done = false;
  options.forEach((o, i) => {
    const b = h('button', { type: 'button', class: 'v2-opt', 'aria-pressed': 'false' },
      h('span', { class: 'v2-opt-badge', text: badge(o, i) }),
      h('span', { class: 'v2-opt-body' }, from ? h('span', { class: 'v2-opt-from', text: from(o) }) : null, h('span', { text: o.testo })));
    b.addEventListener('click', () => {
      if (done) return;
      done = true;
      segna(b, true);
      list.querySelectorAll('.v2-opt').forEach((x) => { if (x !== b) x.classList.add('is-dim'); });
      vibrate();
      setTimeout(() => onPick(o, i), 260);
    });
    list.append(b);
  });
  return list;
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
    const tokens = Object.fromEntries(sc.opzioni.map((o) => [o.id, 0]));
    const used = () => Object.values(tokens).reduce((a, b) => a + b, 0);
    const dots = h('div', { class: 'v2-tokens', 'aria-live': 'polite' });
    const rows = h('div', { class: 'v2-budget' });
    const btn = mainButton('Avanti', () => respond(step.key, { tokens: { ...tokens } }), { disabled: true });
    const refresh = () => {
      const u = used();
      dots.replaceChildren(
        ...Array.from({ length: sc.gettoni }, (_, i) => h('span', { class: 'v2-token' + (i < sc.gettoni - u ? '' : ' used') })),
        h('span', { class: 'v2-tokens-label', text: u < sc.gettoni ? `${sc.gettoni - u} da assegnare` : 'Tutti assegnati' }),
      );
      rows.querySelectorAll('.v2-budget-row').forEach((r) => {
        const id = r.dataset.id;
        r.querySelector('output').textContent = String(tokens[id]);
        r.classList.toggle('has', tokens[id] > 0);
        r.querySelector('[data-op="-"]').disabled = tokens[id] === 0;
        r.querySelector('[data-op="+"]').disabled = tokens[id] >= sc.max || u >= sc.gettoni;
      });
      btn.disabled = u !== sc.gettoni;
    };
    sc.opzioni.forEach((o) => {
      const row = h('div', { class: 'v2-budget-row', 'data-id': o.id },
        h('span', { class: 'v2-budget-label', text: o.testo }),
        h('span', { class: 'v2-stepper' },
          h('button', { type: 'button', 'data-op': '-', 'aria-label': `Togli un gettone da ${o.testo}`, onclick: () => { if (tokens[o.id] > 0) { tokens[o.id]--; refresh(); } } }, '−'),
          h('output', {}, '0'),
          h('button', { type: 'button', 'data-op': '+', 'aria-label': `Aggiungi un gettone a ${o.testo}`, onclick: () => { if (tokens[o.id] < sc.max && used() < sc.gettoni) { tokens[o.id]++; vibrate(); refresh(); } } }, '+')));
      rows.append(row);
    });
    refresh();
    wrap.append(h('p', { class: 'v2-question', text: sc.domanda }), dots, rows,
      h('p', { class: 'v2-note', text: `Al massimo ${sc.max} gettoni sulla stessa voce.` }),
      h('div', { class: 'v2-actions' }, btn));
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
  let done = false;
  const box = h('div', { class: 'v2-dilemma' });
  const pick = (v, el) => {
    if (done) return;
    done = true;
    segna(el, true);
    box.querySelectorAll('.v2-dil-opt').forEach((x) => { if (x !== el) x.classList.add('is-dim'); });
    vibrate();
    setTimeout(() => respond(step.key, { pick: v }), 280);
  };
  // Quale opzione sta sopra cambia da un test all'altro (ma resta ferma
  // ricaricando la pagina): la posizione non deve influenzare la scelta.
  const [sopra, sotto] = orderFor(state, 'dil:' + step.id, ['a', 'b']).map((k) => {
    const el = h('button', { type: 'button', class: 'v2-dil-opt', 'aria-pressed': 'false', text: d[k].testo });
    el.addEventListener('click', () => pick(k, el));
    return { k, el };
  });
  box.append(sopra.el, h('p', { class: 'v2-oppure', text: 'oppure' }), sotto.el);
  keyHandler = (e) => {
    if (e.key === 'ArrowUp' || e.key === '1') pick(sopra.k, sopra.el);
    else if (e.key === 'ArrowDown' || e.key === '2') pick(sotto.k, sotto.el);
  };
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: LAMPO ? 'Due strade' : `Scelta ${step.indice + 1}` }),
    d.intro ? h('p', { class: 'v2-dil-intro', text: d.intro }) : null,
    h('p', { class: 'v2-question', text: LAMPO ? 'Quale scegli?' : 'Quale tieni?' }),
    box);
}

// ─── CURSORE (test rapido) ─────────────────────────────────────
// Due preferenze agli estremi e un cursore in mezzo: dove ti metti? Le due
// estremità sono anche pulsanti (toccandole il cursore va tutto da quel lato) e
// la barra si colora dal centro verso il lato scelto: la direzione si legge a
// colpo d'occhio. I lati cambiano a ogni test, così la posizione non influenza.
// All'arrivo il cursore è spento e non c'è nessuna risposta: "Conferma" si
// accende solo dopo averlo mosso, e "Metà e metà" vale solo se la si tocca.
function screenSlider(step) {
  const d = dilemmaContent(state, step.id);
  const [sx, dx] = orderFor(state, 'sld:' + step.id, ['a', 'b']);
  const invertito = sx === 'b'; // a destra c'è "a": il valore salvato va rovesciato
  const input = h('input', { type: 'range', class: 'v2-range is-neutro', min: '0', max: '100', step: '5', value: '50', 'aria-label': `Tra «${d[sx].testo}» e «${d[dx].testo}»` });
  const stato = h('p', { class: 'v2-slider-stato', 'aria-live': 'polite' });
  let moved = false;
  let inviata = false;
  const invia = () => {
    if (inviata || !moved) return;
    inviata = true;
    const raw = Number(input.value);
    respond(step.key, { v: invertito ? 100 - raw : raw, mosso: true });
  };
  const btn = mainButton('Conferma', invia, { disabled: true });
  // Un tocco su un estremo o su "Metà e metà" è una risposta: il cursore scatta
  // lì e la mossa avanza subito (dopo un attimo, per vedere dove è andato).
  let toccata = false;
  const vai = (v) => {
    if (toccata || inviata) return;
    toccata = true;
    input.value = String(v); moved = true; vibrate(); aggiorna();
    input.disabled = true;
    setTimeout(invia, 220);
  };
  const estremo = (lato, k, valore) => h('button', {
    type: 'button',
    class: `v2-slider-estremo ${lato}`,
    'aria-label': `Scegli: ${d[k].testo}`,
    'aria-pressed': 'false',
    onclick: () => vai(valore),
  }, h('span', { class: 'v2-slider-freccia', 'aria-hidden': 'true', text: lato === 'sx' ? '◀' : '▶' }), h('span', { text: d[k].testo }));
  const elSx = estremo('sx', sx, 0);
  const elDx = estremo('dx', dx, 100);
  const meta = h('button', { type: 'button', class: 'v2-slider-meta', 'aria-pressed': 'false', onclick: () => vai(50) }, 'Metà e metà');
  const aggiorna = () => {
    const v = Number(input.value);
    const forza = Math.abs(v - 50);
    input.classList.toggle('is-neutro', !moved);
    input.style.setProperty('--da', Math.min(v, 50) + '%');
    input.style.setProperty('--db', Math.max(v, 50) + '%');
    segna(elSx, moved && v === 0);
    segna(elDx, moved && v === 100);
    segna(meta, moved && forza < 8);
    btn.disabled = !moved;
    if (!moved) stato.textContent = 'Muovi il cursore o tocca una risposta';
    else if (forza < 8) stato.textContent = 'Nel mezzo: un po\' e un po\'';
    else stato.textContent = `${forza >= 35 ? 'Tutto' : 'Più'} verso: ${d[v < 50 ? sx : dx].testo}`;
    input.setAttribute('aria-valuetext', moved ? stato.textContent : 'Nessuna scelta ancora');
  };
  input.addEventListener('input', () => { if (toccata) return; moved = true; aggiorna(); });
  aggiorna();
  // Invio conferma solo un cursore già mosso; su un pulsante a fuoco vale quel pulsante.
  keyHandler = (e) => { if (e.key === 'Enter' && !e.target.closest?.('button')) invia(); };
  return h('div', {},
    h('p', { class: 'v2-eyebrow', text: 'Un cursore' }),
    d.intro ? h('p', { class: 'v2-dil-intro', text: d.intro }) : null,
    h('p', { class: 'v2-question', text: 'Dove ti metti?' }),
    h('div', { class: 'v2-slider' },
      h('div', { class: 'v2-slider-estremi' }, elSx, elDx),
      h('div', { class: 'v2-range-wrap' }, input, h('span', { class: 'v2-range-centro', 'aria-hidden': 'true' })),
      meta,
      stato),
    h('div', { class: 'v2-actions' }, btn),
  );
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
      // In un'altra scheda: chi vuole capire meglio non perde la schermata del risultato.
      h('a', { class: 'v2-link', id: 'v2-come-leggere', href: 'come-funziona.html#leggere-il-risultato', target: '_blank', rel: 'noopener' }, 'Come leggere questi ruoli (si apre in un\'altra scheda)'),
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
