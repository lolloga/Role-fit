// RoleFit, i pezzi comuni delle mosse: pulsanti, duelli, cursori, gettoni,
// costellazione, avvisi e richiesta dei testi all'AI. Li usano il test delle
// persone (test-v2.js) e quello delle aziende (test-azienda.js), così una mossa
// si comporta allo stesso modo ovunque: nessuna risposta è mai già scelta.
//
// Qui dentro non c'è nessuna logica di punteggio. Tutto il testo entra nella
// pagina solo come testo, mai come HTML.
import { AXES, AXIS_COLORS } from './v2-items.js';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

// ─── PICCOLI AIUTI ──────────────────────────────────────────────
export function h(tag, props = {}, ...children) {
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
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const withTimeout = (p, ms) => Promise.race([p, wait(ms).then(() => { throw new Error('timeout'); })]);
export function vibrate() { try { navigator.vibrate?.(8); } catch { /* non supportato */ } }
export function showToast(text, ms = 3200) {
  const t = document.getElementById('v2-toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.add('hidden'), ms);
}

export function parseJsonText(text) {
  if (typeof text !== 'string') return null;
  try { return JSON.parse(text); } catch { /* prova a estrarre */ }
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a === -1 || b <= a) return null;
  try { return JSON.parse(text.slice(a, b + 1)); } catch { return null; }
}

// Chiede un testo all'AI. Non lancia mai: se qualcosa va storto risponde null e
// chi chiama usa i testi già scritti.
export async function askAi(fase, payload, timeoutMs) {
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

// ─── NESSUNA RISPOSTA GIÀ SCELTA ───────────────────────────────
// Dopo un tocco la mossa nuova compare sotto il dito o il puntatore fermo: il
// browser la considera "sotto il mouse" e l'opzione lì sotto si accendeva come
// se fosse già scelta. L'evidenza al passaggio del mouse vale quindi solo dopo
// che il mouse si è mosso davvero sulla mossa nuova, e mai con il tocco.
const mouse = { x: null, y: null };
export function mossaNuova() { document.body.classList.remove('v2-mouse'); }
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
export function segna(el, on) {
  el.classList.toggle('is-on', on);
  el.setAttribute('aria-pressed', String(on));
}

export function mainButton(label, onClick, { disabled = false } = {}) {
  return h('button', { type: 'button', class: 'btn btn--primary v2-main-btn', disabled, onclick: onClick }, label);
}

// "Continua" resta spento finché il campo è vuoto.
export function continuaCon(input, go) {
  const btn = mainButton('Continua', go, { disabled: true });
  input.addEventListener('input', () => { btn.disabled = !input.value.trim(); });
  return btn;
}

export function optionList(options, onPick, { badge = (o, i) => LETTERS[i], from = null } = {}) {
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

// ─── DUELLO ────────────────────────────────────────────────────
// Due strade, un tocco. `ordine` dice quale sta sopra (['a','b'] o ['b','a']).
export function duello(d, ordine, onPick) {
  let done = false;
  const nodo = h('div', { class: 'v2-dilemma' });
  const pick = (v, el) => {
    if (done) return;
    done = true;
    segna(el, true);
    nodo.querySelectorAll('.v2-dil-opt').forEach((x) => { if (x !== el) x.classList.add('is-dim'); });
    vibrate();
    setTimeout(() => onPick(v), 280);
  };
  const [sopra, sotto] = ordine.map((k) => {
    const el = h('button', { type: 'button', class: 'v2-dil-opt', 'aria-pressed': 'false', text: d[k].testo });
    el.addEventListener('click', () => pick(k, el));
    return { k, el };
  });
  nodo.append(sopra.el, h('p', { class: 'v2-oppure', text: 'oppure' }), sotto.el);
  const tasti = (e) => {
    if (e.key === 'ArrowUp' || e.key === '1') pick(sopra.k, sopra.el);
    else if (e.key === 'ArrowDown' || e.key === '2') pick(sotto.k, sotto.el);
  };
  return { nodo, tasti };
}

// ─── CURSORE ───────────────────────────────────────────────────
// Due preferenze agli estremi e un cursore in mezzo: dove ti metti? Le due
// estremità sono anche pulsanti (toccandole il cursore va tutto da quel lato) e
// la barra si colora dal centro verso il lato scelto: la direzione si legge a
// colpo d'occhio. All'arrivo il cursore è spento e non c'è nessuna risposta:
// "Conferma" si accende solo dopo averlo mosso, e "Metà e metà" vale solo se la
// si tocca. Il valore inviato va da 0 (tutto "a") a 100 (tutto "b").
export function cursore(d, [sx, dx], onInvia, invito = 'Muovi il cursore o tocca una risposta') {
  const invertito = sx === 'b'; // a destra c'è "a": il valore salvato va rovesciato
  const input = h('input', { type: 'range', class: 'v2-range is-neutro', min: '0', max: '100', step: '5', value: '50', 'aria-label': `Tra «${d[sx].testo}» e «${d[dx].testo}»` });
  const stato = h('p', { class: 'v2-slider-stato', 'aria-live': 'polite' });
  let moved = false;
  let inviata = false;
  const invia = () => {
    if (inviata || !moved) return;
    inviata = true;
    const raw = Number(input.value);
    onInvia(invertito ? 100 - raw : raw);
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
    if (!moved) stato.textContent = invito;
    else if (forza < 8) stato.textContent = 'Nel mezzo: un po\' e un po\'';
    else stato.textContent = `${forza >= 35 ? 'Tutto' : 'Più'} verso: ${d[v < 50 ? sx : dx].testo}`;
    input.setAttribute('aria-valuetext', moved ? stato.textContent : 'Nessuna scelta ancora');
  };
  input.addEventListener('input', () => { if (toccata) return; moved = true; aggiorna(); });
  aggiorna();
  return {
    nodi: [
      h('div', { class: 'v2-slider' },
        h('div', { class: 'v2-slider-estremi' }, elSx, elDx),
        h('div', { class: 'v2-range-wrap' }, input, h('span', { class: 'v2-range-centro', 'aria-hidden': 'true' })),
        meta,
        stato),
      h('div', { class: 'v2-actions' }, btn),
    ],
    // Invio conferma solo un cursore già mosso; su un pulsante a fuoco vale quel pulsante.
    tasti: (e) => { if (e.key === 'Enter' && !e.target.closest?.('button')) invia(); },
  };
}

// ─── GETTONI ───────────────────────────────────────────────────
// `sc`: { gettoni, max, opzioni: [{ id, testo }] }. Si va avanti solo quando sono tutti assegnati.
export function gettoni(sc, onInvia) {
  const tokens = Object.fromEntries(sc.opzioni.map((o) => [o.id, 0]));
  const used = () => Object.values(tokens).reduce((a, b) => a + b, 0);
  // I pallini e la scritta sono sempre gli stessi elementi: cambia solo lo stato,
  // così la riga non si sposta mentre si assegna.
  const pallini = Array.from({ length: sc.gettoni }, () => h('span', { class: 'v2-token', 'aria-hidden': 'true' }));
  const quanti = h('span', { class: 'v2-tokens-label', 'aria-live': 'polite' });
  const dots = h('div', { class: 'v2-tokens' }, pallini, quanti);
  const rows = h('div', { class: 'v2-budget' });
  const btn = mainButton('Avanti', () => onInvia({ ...tokens }), { disabled: true });
  const refresh = () => {
    const u = used();
    pallini.forEach((x, i) => x.classList.toggle('used', i >= sc.gettoni - u));
    quanti.textContent = u < sc.gettoni ? `${sc.gettoni - u} da assegnare` : 'Tutti assegnati';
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
  return [dots, rows,
    h('p', { class: 'v2-note', text: `Al massimo ${sc.max} gettoni sulla stessa voce.` }),
    h('div', { class: 'v2-actions' }, btn)];
}

// ─── COSTELLAZIONE ─────────────────────────────────────────────
// Durante il test: 7 stelle senza nome che si accendono man mano che
// arrivano segnali (più segnali = più luce) e si spostano verso il loro
// valore. I nomi compaiono solo alla fine, per non suggerire risposte.
export function creaStelle(canvas, riquadro) {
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
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(riquadro);
  else window.addEventListener('resize', resize);
  resize();
  if (!reduce) requestAnimationFrame(loop);
  return { update, setReveal, resize };
}
