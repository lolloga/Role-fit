// RoleFit, interfaccia del test per le aziende (Lampo aziende).
//
// Disegna le mosse e raccoglie le risposte. Percorso, punteggi e report stanno
// in azienda-engine.js; duelli, cursori, gettoni e costellazione sono gli stessi
// del test delle persone (mosse.js). Le risposte vivono in localStorage a ogni
// mossa: ricaricando la pagina si riparte da lì.
import {
  AXES, VERSIONE, RUOLO_MAX, MOSSE, GRUPPI_SCENE, creaStato, prossimaMossa, avanzamento, rispondi, indietro, orderFor,
  richiestaScene, accettaScene, bloccaScena, contenutoScena, profilo, sintesi, realta, creaReport, convalidaStato, IMPORTANZA, MAX_MOLTO, elenco,
} from './azienda-engine.js';
import {
  LIVELLI, FUNZIONI, SETTORI, COMPILA, MOTIVI, DUELLI, CURSORI, GETTONI, TEAM, INDISPENSABILI, ALLARMI, ESPERIENZE,
  MAX_INDISPENSABILI, MAX_ALLARMI, MAX_TEAM, PER_IL_RUOLO,
} from './azienda-items.js';
import {
  h, wait, vibrate, showToast, askAi, segna, mossaNuova, mainButton, optionList, duello, cursore, gettoni, creaStelle,
} from './mosse.js';
import { gruppi, barra } from './azienda-vista.js';
import { inAnteprima } from './sito.js';

const STORE = 'rf_azienda_lampo';
const REPORT_LOCALE = 'rf_azienda_report';
// Fuori dal sito ufficiale non si salva niente: il report resta nel browser.
const PROVA = inAnteprima(location.origin);

const stage = document.getElementById('v2-stage');
const backBtn = document.getElementById('v2-back');
const starsWrap = document.getElementById('v2-stars-wrap');

// ─── STATO ─────────────────────────────────────────────────────
function carica() {
  try {
    localStorage.removeItem('rf_azienda_state'); // il test precedente, che non esiste più
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (s?.v === VERSIONE && Array.isArray(s.trail) && s.answers && s.ai && s.scene) return s;
  } catch { /* stato illeggibile: si riparte */ }
  return null;
}
function salva() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { /* storage pieno o bloccato */ } }
const ripreso = carica();
const state = ripreso || creaStato();

// ─── SCENE SU MISURA, IN SOTTOFONDO ────────────────────────────
// Partono appena si conoscono ruolo e funzione. Nessuna mossa le aspetta.
let giro = 0;
function preparaScene() {
  const mio = ++giro; // le risposte chieste per un altro ruolo si buttano
  GRUPPI_SCENE.forEach(async (ids) => {
    for (let tentativo = 0; tentativo < 2 && mio === giro; tentativo++) {
      const richiesta = richiestaScene(state, ids);
      if (!richiesta) return;
      const dati = await askAi('azienda_scene', richiesta, 45000);
      if (mio !== giro) return;
      if (dati && accettaScene(state, dati)) { salva(); return; }
      await wait(1500);
    }
  });
}

// ─── CORNICE ───────────────────────────────────────────────────
const stelle = creaStelle(document.getElementById('v2-stars'), starsWrap);
function cornice(step) {
  const a = avanzamento(state);
  document.getElementById('v2-ora').textContent = step.mossa ? `Mossa ${a.fatte + 1} di circa ${MOSSE}` : step.tipo === 'fine' ? 'Fatto' : step.tipo === 'anteprima' ? 'Anteprima' : 'Per le aziende';
  document.getElementById('v2-cap').textContent = step.capitolo;
  const f = step.tipo === 'fine' ? 1 : a.frazione;
  const fase = f < 0.2 ? 'alba' : f < 0.45 ? 'mattino' : f < 0.7 ? 'pomeriggio' : f < 0.95 ? 'tramonto' : 'notte';
  document.querySelectorAll('.v2-layer').forEach((l) => l.classList.toggle('on', l.dataset.fase === fase));
  document.getElementById('v2-progress-fill').style.width = `${Math.round(f * 100)}%`;
  backBtn.classList.toggle('hidden', !state.trail.length || step.tipo === 'intro');
  document.body.dataset.passo = step.tipo;
  const svela = step.tipo === 'anteprima' || step.tipo === 'fine';
  starsWrap.classList.toggle('is-big', svela);
  stelle.setReveal(svela);
}

// ─── CICLO ─────────────────────────────────────────────────────
let corrente = null;
let dalle = 0;
let tasti = null;
document.addEventListener('keydown', (e) => {
  if (tasti && !(e.target instanceof HTMLInputElement && e.target.type !== 'range')) tasti(e);
});

function mostra() {
  mossaNuova();
  const step = prossimaMossa(state);
  if (step.tipo === 'scena' && bloccaScena(state, step.id)) salva(); // quello che si legge non cambia più
  corrente = step.key;
  dalle = performance.now();
  tasti = null;
  cornice(step);
  const schermata = SCHERMATE[step.tipo](step);
  schermata.classList.add('v2-screen');
  schermata.tabIndex = -1;
  // Indietro e il pulsante per proseguire stanno in una barra che resta sempre in
  // vista in fondo allo schermo, anche quando le risposte sono tante.
  stage.replaceChildren(schermata, barraAzioni(schermata));
  window.scrollTo({ top: 0 });
}
function barraAzioni(schermata) {
  const azioni = schermata.querySelector('.v2-actions');
  const conta = schermata.querySelector('.v2-conta');
  return h('div', { class: 'az-barra-azioni', id: 'az-barra-azioni' }, backBtn, conta, azioni);
}
// La chiave scarta i tocchi arrivati tardi su una mossa già superata.
function avanti(key, value) {
  if (key !== corrente) return;
  const prima = profilo(state).stats;
  rispondi(state, key, { ...value, ms: Math.round(performance.now() - dalle) });
  salva();
  if (key === 'funzione') preparaScene();
  stelle.update(profilo(state), prima);
  mostra();
}
backBtn.addEventListener('click', () => {
  if (!indietro(state)) return;
  salva();
  stelle.update(profilo(state));
  mostra();
});
document.getElementById('v2-exit').addEventListener('click', () => {
  if (window.confirm('Volete uscire? Le risposte restano su questo dispositivo e riprendete quando volete.')) window.location.href = 'azienda.html';
});

// ─── SCHERMATE ─────────────────────────────────────────────────
const occhiello = (text) => h('p', { class: 'v2-eyebrow', text });
const titolo = (text) => h('h2', { class: 'v2-title', text });
const testo = (text) => h('p', { class: 'v2-text', text });
const domanda = (text) => h('p', { class: 'v2-question', text });

function intro(step) {
  return h('div', {},
    occhiello('RoleFit per le aziende'),
    h('h1', { class: 'v2-title' }, 'Un ruolo, ', h('em', { text: `circa ${MOSSE} mosse.` })),
    testo('Fate scelte concrete su chi vi serve. Alla fine trovate il profilo, le domande per il colloquio e i match, ognuno con il suo perché.'),
    h('ul', { class: 'v2-meta-list' },
      h('li', {}, h('span', { 'aria-hidden': 'true', text: '◷' }), 'Circa 5 minuti'),
      h('li', {}, h('span', { 'aria-hidden': 'true', text: '↺' }), 'Potete sempre tornare indietro'),
      h('li', {}, h('span', { 'aria-hidden': 'true', text: '✎' }), 'Nessun nome o email per vedere il report')),
    h('div', { class: 'v2-actions' }, mainButton('Cominciamo', () => avanti(step.key, { v: true }))),
    h('p', { class: 'v2-note', text: 'L\'intelligenza artificiale adatta quattro scene al ruolo che scrivete. Tutto il resto segue regole fisse.' }),
    PROVA ? h('p', { class: 'v2-note az-prova', id: 'az-prova', text: 'Versione di prova: non salviamo niente.' }) : null);
}

function ruolo(step) {
  let livello = null;
  // Il testo scritto prima di tornare indietro si ritrova; il livello si sceglie di nuovo.
  const input = h('input', { class: 'v2-input', id: 'az-ruolo', type: 'text', maxlength: String(RUOLO_MAX), placeholder: 'Per esempio: Account manager', autocomplete: 'off', value: state.bozzaRuolo || null });
  const chips = h('div', { class: 'v2-chips', role: 'group', 'aria-labelledby': 'az-livello' });
  const go = () => {
    const v = input.value.trim();
    if (!v || !livello) return;
    state.bozzaRuolo = v;
    avanti(step.key, { testo: v, livello });
  };
  const btn = mainButton('Continua', go, { disabled: true });
  const aggiorna = () => { btn.disabled = !input.value.trim() || !livello; };
  LIVELLI.forEach((l) => {
    const b = h('button', { type: 'button', class: 'v2-chip', 'data-id': l.id, 'aria-pressed': 'false', text: l.testo });
    b.addEventListener('click', () => {
      livello = l.id;
      chips.querySelectorAll('.v2-chip').forEach((x) => segna(x, x === b));
      vibrate();
      aggiorna();
    });
    chips.append(b);
  });
  input.addEventListener('input', aggiorna);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  return h('div', {},
    occhiello('Il ruolo'), titolo('Chi state cercando?'),
    h('label', { class: 'az-etichetta', for: 'az-ruolo', text: 'Il nome del ruolo, come lo scrivereste in un annuncio' }), input,
    h('p', { class: 'az-etichetta', id: 'az-livello', text: 'Che livello deve avere?' }), chips,
    h('div', { class: 'v2-actions' }, btn));
}

const TESTI_SCELTA = {
  funzione: ['Il ruolo', 'In quale parte dell\'azienda lavorerà?', null, FUNZIONI],
  settore: ['Il ruolo', 'In quale settore lavorate?', null, SETTORI],
  compila: ['Il ruolo', 'Chi siete, rispetto a questo ruolo?', 'Chi ci lavora ogni giorno vede cose diverse da chi seleziona.', COMPILA],
  motivo: ['Il ruolo', 'Perché la posizione è aperta?', null, MOTIVI],
  esperienza: ['L\'esperienza vera', 'L\'ultima volta che qualcuno non ha funzionato in un ruolo simile, perché?', 'È l\'ultima mossa. Scegliete il motivo che ha pesato di più, senza scrivere nomi.', ESPERIENZE],
};
function scelta(step) {
  const [o, t, nota, opzioni] = TESTI_SCELTA[step.key];
  // I settori sono tanti e corti: si leggono meglio come etichette che in colonna.
  if (step.key === 'settore') {
    return h('div', {}, occhiello(o), titolo(t), h('div', { class: 'v2-chips', id: 'az-settori', role: 'group', 'aria-label': t }, opzioni.map((x) => h('button', {
      type: 'button', class: 'v2-chip', 'data-id': x.id, 'aria-pressed': 'false', text: x.testo,
      onclick: (e) => { segna(e.currentTarget, true); vibrate(); avanti(step.key, { v: x.id }); },
    }))));
  }
  return h('div', {}, occhiello(o), titolo(t), nota ? testo(nota) : null, optionList(opzioni, (x) => avanti(step.key, { v: x.id })));
}

function schermataDuello(step) {
  const d = DUELLI.find((x) => x.id === step.id);
  const m = duello(d, orderFor(state, step.key, ['a', 'b']), (pick) => avanti(step.key, { pick }));
  tasti = m.tasti;
  return h('div', {}, occhiello('Due strade'), h('p', { class: 'v2-dil-intro', text: d.intro }), domanda(d.domanda), m.nodo);
}
function schermataCursore(step) {
  const d = CURSORI.find((x) => x.id === step.id);
  const m = cursore(d, orderFor(state, step.key, ['a', 'b']), (v) => avanti(step.key, { v }), 'Spostate il cursore o toccate una risposta');
  tasti = m.tasti;
  return h('div', {}, occhiello('Un cursore'), domanda(d.intro), ...m.nodi);
}
function scena(step) {
  const sc = contenutoScena(state, step.id);
  const ordine = orderFor(state, step.key, sc.opzioni);
  return h('div', {},
    occhiello('Una scena'),
    h('h2', { class: 'v2-scene-titolo', text: sc.titolo }),
    h('p', { class: 'v2-text az-scena', text: sc.testo }),
    domanda(sc.domanda),
    optionList(ordine, (o) => avanti(step.key, { pick: o.asse })),
    sc.fonte === 'ai' ? h('p', { class: 'v2-note', id: 'az-scena-ai', text: 'Scena adattata al vostro ruolo dall\'intelligenza artificiale.' }) : null);
}
function schermataGettoni(step) {
  return h('div', {}, occhiello('I primi mesi'), domanda(GETTONI.domanda),
    ...gettoni({ ...GETTONI, opzioni: orderFor(state, step.key, GETTONI.opzioni) }, (tokens) => avanti(step.key, { tokens })));
}

function anteprima(step) {
  const base = profilo(state, {});
  const corpo = h('div', {}, gruppi(base.dimensioni));
  const titoloAnteprima = h('h2', { class: 'v2-title' }, 'Finora conta soprattutto questo. ', h('em', { text: 'Vi ritrovate?' }));
  const azioni = h('div', { class: 'v2-actions' },
    h('button', { type: 'button', class: 'btn btn--ghost', id: 'az-correggi', onclick: () => correggi() }, 'Non del tutto'),
    mainButton('Sì, avanti', () => avanti(step.key, { v: 'ok' })));

  // Correzione: ogni dimensione si sposta nel gruppo giusto e l'effetto si vede subito.
  function correggi() {
    const gruppoBase = Object.fromEntries(base.dimensioni.map((d) => [d.asse, d.importanza]));
    const sposta = {};
    const conferma = mainButton('Conferma', () => avanti(step.key, { v: 'no', sposta: { ...sposta } }), { disabled: true });
    const effetto = h('p', { class: 'az-effetto', id: 'az-effetto', 'aria-live': 'polite' });
    const avviso = h('p', { class: 'v2-note az-pieno' });
    const righe = base.dimensioni.map((d) => {
      const numero = h('span', { class: 'az-dim-numero' });
      const linea = h('div', {});
      const tasti3 = Object.entries({ molto: 'Molto', conta: 'Conta', poco: 'Poco' }).map(([id, nome]) => h('button', {
        type: 'button', class: 'az-tre-btn', 'data-v': id, 'aria-label': `${d.asse}: ${IMPORTANZA[id].toLowerCase()}`,
        onclick: () => { if (gruppoBase[d.asse] === id) delete sposta[d.asse]; else sposta[d.asse] = id; vibrate(); aggiorna(); },
      }, nome));
      const riga = h('li', { 'data-asse': d.asse },
        h('div', { class: 'az-dim-testa' }, h('strong', { text: d.asse }), numero),
        h('span', { text: PER_IL_RUOLO[d.asse] }), linea,
        h('div', { class: 'az-tre', role: 'group', 'aria-label': `Quanto conta ${d.asse}` }, tasti3));
      return { d, riga, numero, linea, tasti3 };
    });
    function aggiorna() {
      const p = profilo(state, sposta);
      const ora = Object.fromEntries(p.dimensioni.map((x) => [x.asse, x]));
      const pieno = p.dimensioni.filter((x) => x.importanza === 'molto').length >= MAX_MOLTO;
      righe.forEach(({ d, riga, numero, linea, tasti3 }) => {
        const x = ora[d.asse];
        riga.classList.toggle('is-cambiata', !!x.corretto);
        numero.textContent = x.corretto && x.prima !== x.livello ? `da ${x.prima} a ${x.livello}` : `${x.livello} su 100`;
        linea.replaceChildren(barra(x.livello));
        tasti3.forEach((b) => { segna(b, b.dataset.v === x.importanza); b.disabled = b.dataset.v === 'molto' && pieno && x.importanza !== 'molto'; });
      });
      avviso.textContent = pieno ? `«Molto» vale per ${MAX_MOLTO} dimensioni al massimo: per aggiungerne una, abbassatene un'altra.` : '';
      effetto.replaceChildren(h('strong', { text: Object.keys(sposta).length ? 'Con la correzione: ' : 'Adesso: ' }), sintesi(state.answers.ruolo.testo, p),
        ` I ruoli più simili: ${elenco(realta(state, p).vicini.map((x) => x.nome))}.`);
      conferma.disabled = !Object.keys(sposta).length;
      stelle.update(p);
    }
    titoloAnteprima.replaceChildren('Quanto deve contare ', h('em', { text: 'ogni cosa?' }));
    corpo.replaceChildren(h('ul', { class: 'az-dimensioni az-correzione', id: 'az-correzione' }, righe.map((r) => r.riga)), avviso, effetto);
    azioni.replaceChildren(h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { stelle.update(base); mostra(); } }, 'Annulla'), conferma);
    aggiorna();
    titoloAnteprima.tabIndex = -1;
    titoloAnteprima.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
  return h('div', { id: 'az-anteprima' }, occhiello('Profilo provvisorio'), titoloAnteprima, corpo,
    h('p', { class: 'v2-note', text: 'Mancano cinque mosse: il team, i punti fermi e la vostra esperienza.' }), azioni);
}

// Scelta multipla con un massimo. Nessuna voce parte già scelta.
function multipla(step, { occ, tit, nota, opzioni, max, vuoto }) {
  const scelte = [];
  const list = h('div', { class: 'v2-options' });
  const conta = h('p', { class: 'v2-conta', 'aria-live': 'polite' });
  const btn = mainButton('Avanti', () => avanti(step.key, { v: [...scelte] }), { disabled: true });
  const aggiorna = () => {
    list.querySelectorAll('.v2-opt').forEach((b) => {
      const on = scelte.includes(b.dataset.id);
      segna(b, on);
      b.querySelector('.v2-opt-badge').textContent = on ? '✓' : '';
    });
    btn.disabled = !scelte.length;
    conta.replaceChildren(h('strong', { text: `${scelte.length} di ${max}` }));
    conta.classList.toggle('is-pieno', scelte.length >= max);
  };
  opzioni.forEach((o) => {
    const b = h('button', { type: 'button', class: 'v2-opt', 'data-id': o.id, 'aria-pressed': 'false' },
      h('span', { class: 'v2-opt-badge', 'aria-hidden': 'true' }), h('span', { class: 'v2-opt-body' }, h('span', { text: o.testo })));
    b.addEventListener('click', () => {
      const i = scelte.indexOf(o.id);
      if (i >= 0) scelte.splice(i, 1);
      else if (scelte.length < max) { scelte.push(o.id); vibrate(); }
      aggiorna();
    });
    list.append(b);
  });
  aggiorna();
  return h('div', {}, occhiello(occ), titolo(tit), nota ? testo(nota) : null,
    h('p', { class: 'v2-note az-regola', text: `Al massimo ${max}. Per cambiare, toccate di nuovo una voce scelta.` }), list,
    vuoto ? h('button', { type: 'button', class: 'v2-link', onclick: () => avanti(step.key, { v: [] }) }, vuoto) : null,
    conta, h('div', { class: 'v2-actions' }, btn));
}
const vociTeam = (escluse = []) => AXES.filter((k) => !escluse.includes(k)).map((k) => ({ id: k, testo: TEAM[k] }));
const team = (step) => multipla(step, step.key === 'abbonda'
  ? { occ: 'Il team', tit: 'Cosa avete già in abbondanza?', nota: 'Pensate alle persone che lavoreranno con chi arriva.', opzioni: orderFor(state, step.key, vociTeam()), max: MAX_TEAM, vuoto: 'Niente in particolare, o non c\'è ancora un team' }
  : { occ: 'Il team', tit: 'E cosa manca, oggi?', nota: null, opzioni: orderFor(state, step.key, vociTeam(state.answers.abbonda.v)), max: MAX_TEAM, vuoto: 'Non manca niente in particolare' });
const multi = (step) => multipla(step, step.key === 'indispensabili'
  ? { occ: 'I punti fermi', tit: 'A cosa non rinunciate?', nota: 'Sono comportamenti che si possono riconoscere.', opzioni: orderFor(state, step.key, INDISPENSABILI), max: MAX_INDISPENSABILI }
  : { occ: 'I punti fermi', tit: 'Cosa vi farebbe dire di no?', nota: 'Anche davanti a un ottimo curriculum.', opzioni: orderFor(state, step.key, ALLARMI), max: MAX_ALLARMI, vuoto: 'Niente in particolare' });

// ─── FINE ──────────────────────────────────────────────────────
// Il report si apre subito, senza dati: resta in questo browser. Nome ed email
// servono solo a chi vuole ritrovarlo da un link, e lo sceglie.
function apriLocale(report) {
  localStorage.setItem(REPORT_LOCALE, JSON.stringify({ report, ruolo: report.contesto.ruolo, creato: new Date().toISOString() }));
  window.location.href = 'risultati-azienda.html?locale=1';
}
function fine() {
  const pulito = convalidaStato(state);
  if (!pulito) { // risposte di una versione diversa: meglio ripartire che mostrare un profilo sbagliato
    localStorage.removeItem(STORE);
    return h('div', {}, titolo('Il test è cambiato.'), testo('Queste risposte erano di una versione precedente e non bastano più.'), h('div', { class: 'v2-actions' }, mainButton('Ricominciamo', () => window.location.reload())));
  }
  const report = creaReport(pulito);
  const azienda = h('input', { class: 'v2-input', id: 'az-azienda', type: 'text', maxlength: '120', autocomplete: 'organization', required: true });
  const email = h('input', { class: 'v2-input', id: 'az-email', type: 'email', inputmode: 'email', maxlength: '254', autocomplete: 'email', required: true });
  const errore = h('p', { class: 'az-errore', role: 'alert' });
  const btn = h('button', { type: 'submit', class: 'btn btn--ghost', disabled: true }, 'Salva e crea il link');
  const pronto = () => azienda.value.trim() && email.value.trim();
  const form = h('form', { class: 'az-form', novalidate: true },
    h('h3', { text: 'Volete ritrovarlo da un link?' }),
    h('p', { class: 'v2-note', id: 'az-uso-dati', text: 'È facoltativo. Solo in questo caso salviamo nome, email e risposte, per collegare il report alla vostra azienda. Non mandiamo email, e chi ha fatto il test non vede questa ricerca.' }),
    h('label', { class: 'az-etichetta', for: 'az-azienda', text: 'Nome dell\'azienda' }), azienda,
    h('label', { class: 'az-etichetta', for: 'az-email', text: 'La vostra email' }), email,
    errore, h('div', { class: 'az-form-invio' }, btn));
  form.addEventListener('input', () => { btn.disabled = !pronto(); });
  let invio = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (invio || !pronto()) return;
    invio = true;
    btn.disabled = true;
    btn.textContent = 'Salvo il report…';
    errore.replaceChildren();
    try {
      const res = await fetch('/api/azienda', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'salva_ruolo', company_name: azienda.value.trim(), contact_email: email.value.trim(), stato: pulito }),
      });
      const dati = await res.json().catch(() => null);
      if (!res.ok || !dati?.id) throw new Error(`risposta ${res.status}`);
      localStorage.removeItem(STORE);
      window.location.href = `risultati-azienda.html?id=${encodeURIComponent(dati.id)}`;
    } catch (err) {
      console.warn('Salvataggio del ruolo non riuscito:', err?.message || err);
      invio = false;
      btn.disabled = false;
      btn.textContent = 'Riprova';
      errore.replaceChildren('Non siamo riusciti a salvare. Le risposte sono ancora qui: riprovate, oppure ',
        h('button', { type: 'button', class: 'v2-link', onclick: () => apriLocale(report) }, 'aprite il report solo su questo dispositivo'), '.');
    }
  });
  return h('div', { id: 'az-fine' },
    occhiello('Il profilo del ruolo'),
    h('h2', { class: 'v2-title' }, 'Ecco chi ', h('em', { text: 'vi serve.' })),
    h('p', { class: 'v2-reveal-text', text: report.sintesi }),
    gruppi(report.dimensioni),
    h('p', { class: 'v2-teaser', text: `Nel report trovate i match con il loro perché, ${report.rischi.length ? 'i punti da chiarire prima di cercare, ' : ''}${report.domande.length === 6 ? 'sei' : 'sette'} domande da colloquio e i ruoli più simili del catalogo.` }),
    h('p', { class: 'v2-note', id: 'az-senza-dati', text: 'Il report si apre su questo dispositivo, senza nome né email.' }),
    h('div', { class: 'v2-actions' }, mainButton('Apri il report', () => apriLocale(report))),
    PROVA ? null : form,
    h('button', {
      type: 'button',
      class: 'v2-link',
      onclick: () => {
        if (!window.confirm('Volete descrivere il ruolo da capo? Le risposte di adesso andranno perse.')) return;
        localStorage.removeItem(STORE);
        window.location.reload();
      },
    }, 'Ricomincia da capo'));
}

const SCHERMATE = {
  intro, ruolo, scelta, duello: schermataDuello, cursore: schermataCursore, scena, gettoni: schermataGettoni, anteprima, team, multi, fine,
};

// ─── AVVIO ─────────────────────────────────────────────────────
stelle.update(profilo(state));
mostra();
if (ripreso && state.trail.length) {
  showToast('Bentornati: riprendiamo da dove eravate.');
  if (state.answers.funzione) preparaScene();
}
