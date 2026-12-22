import { inAnteprima, SITO_UFFICIALE } from './sito.js';
import { pulisciDati } from './pulizia-testo.js';
import { getSession, signInWithMagicLink, getAccessToken, saveReport, updateReportEval, getReport, getLatestReport, getReportByDraft, countTestsBefore, createDraft, claimDraft, deleteDraft, getProfile, uploadCv, saveCvPath, getHistoricalProfile, saveUserName } from './supabase.js';
import './feedback.js'; // [feedback] carica la sezione feedback (si attiva via evento 'rf-report-shown')
import { messaggioAttesa, tempoTrascorso, righeAttesa, infoReport, descriviReport, avvisoLinkUsato, nomiDiversi } from './report-testi.js';
import { buildReportRequest, mergeReport, testoFascia, testoSpinte, notaRuoli } from './v2-engine.js';

// id del report salvato su Supabase per la sessione corrente (null finché non salvato).
// Serve per ri-persistere le valutazioni ruolo attuale/aspirato calcolate dopo.
let currentReportId = null;
// Valutazione del ruolo aspirato arrivata prima che il report fosse salvato.
let pendingAspiredEval = null;

// Il testo dei report è generato dall'AI a partire anche da risposte libere
// dell'utente: senza escaping, un payload HTML/script infilato in una
// risposta aperta potrebbe finire nel DOM via innerHTML. Usata ovunque un
// campo del report entri in un template string invece che via textContent.
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Tempo massimo di attesa della chiamata di generazione: senza questo, una
// richiesta che si blocca lato server (o una rete che non risponde più)
// lascia l'utente a guardare l'animazione di caricamento all'infinito, senza
// mai vedere un errore né la possibilità di riprovare. In produzione una
// generazione normale ha impiegato circa due minuti, quindi il limite sta ben
// sopra, e poco oltre quello del server (maxDuration in api/claude.js).
const GENERATE_TIMEOUT_MS = 250000;

const ERRORE_REPORT = 'Non siamo riusciti a finire il tuo report. Il test è salvato, quindi puoi riprovare senza rifarlo.';

// Un errore con un testo già pronto per la persona.
const errorePerUtente = (testo) => Object.assign(new Error(testo), { perUtente: true });

// La conversazione del test lasciata nel browser, o null se non c'è o non è
// valida. Prima di questa versione una bozza già usata poteva scriverci "null".
function leggiConversazione() {
  try {
    const h = JSON.parse(localStorage.getItem('rf_history') || 'null');
    return Array.isArray(h) && h.length ? h : null;
  } catch { return null; }
}

// Riassunto compatto dello storico dei test precedenti (assi, ruoli
// suggeriti, ultima narrazione "come funzioni", ruolo attuale/aspirato
// dichiarato) da passare al modello per il report — stessa logica usata in
// test.js per le domande adattive, qui per rendere il report stesso più
// preciso e personale a partire dal secondo test. Solo dati derivati, mai
// le risposte grezze di ogni test passato: resta leggero anche con molti
// test alle spalle.
function buildHistoricalSummary(history) {
  if (!Array.isArray(history) || history.length === 0) return null;
  const chrono = [...history].reverse(); // dal più vecchio al più recente

  const righe = chrono.map((r) => {
    const data = new Date(r.created_at).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
    const assi = r.report_json?.assi;
    const ruoli = (r.report_json?.ruoli || []).map((x) => `${x.nome} (${x.match}%)`).join(', ');
    return `- Test del ${data}: assi ${assi ? JSON.stringify(assi) : 'n/d'}. Ruoli suggeriti: ${ruoli || 'n/d'}.`;
  }).join('\n');

  const latest = chrono[chrono.length - 1];
  const comeFunzioni = latest?.report_json?.chi_sei?.come_funzioni || null;
  const ruoloAttuale = latest?.current_role_eval?._input || null;
  const aspirazione = latest?.aspiration || null;

  let extra = '';
  if (comeFunzioni) extra += `\n\nCosa avevamo capito di questa persona l'ultima volta (dal blocco "Come funzioni" del report più recente): "${comeFunzioni}"`;
  if (ruoloAttuale) extra += `\n\nRuolo attuale dichiarato dalla persona: "${ruoloAttuale}".`;
  if (aspirazione) extra += `\nRuolo a cui aspira: "${aspirazione}".`;

  return `Storico dei test precedenti di questa persona (dal più vecchio al più recente):\n${righe}${extra}`;
}

// Recupera lo storico dei test precedenti (per il confronto longitudinale
// e la personalizzazione crescente del report) e, se già caricato, un
// estratto del CV. Nessun errore qui deve mai bloccare la generazione del
// nuovo report — in caso di dubbio, niente contesto extra, il report si
// genera comunque come sempre.
async function fetchCumulativeContext() {
  const vuoto = { summary: null, cvText: null, history: null, nome: '' };
  try {
    if (!(await getSession())) return vuoto;
  } catch (e) {
    console.error('Controllo storico/CV fallito:', e);
    return vuoto;
  }
  // Storico e profilo (con il CV) non dipendono l'uno dall'altro: insieme.
  const [history, { nome, cvText }] = await Promise.all([
    getHistoricalProfile().catch((e) => { console.error('Recupero storico dei test precedenti fallito:', e); return null; }),
    leggiProfiloECv(),
  ]);
  return { summary: buildHistoricalSummary(history), cvText, history, nome };
}

async function leggiProfiloECv() {
  let nome = '';
  let cvText = null;
  try {
    const profile = await getProfile();
    nome = (profile?.nome || '').trim();
    if (profile?.cv_path) {
      const token = await getAccessToken();
      const res = await fetch('/api/cv-context', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) cvText = (await res.json())?.text || null;
    }
  } catch (e) {
    console.error('Recupero contesto CV fallito:', e);
  }
  return { nome, cvText };
}

// Il nome scritto nel test appena fatto ('' se non è stato chiesto o è saltato).
function nomeDelTest(payloadV2) {
  if (payloadV2) return (payloadV2.contesto?.nome || '').trim();
  try {
    const answers = JSON.parse(localStorage.getItem('rf_answers') || '[]');
    return String((Array.isArray(answers) ? answers : []).find((a) => a.id === 'nome')?.answer || '').trim();
  } catch { return ''; }
}

// Confronto strutturato (non scritto dall'AI) tra gli assi del report appena
// generato e quelli del report precedente più recente: sceglie l'asse con la
// variazione più marcata e la restituisce in una riga sola. Dati sempre
// veri per costruzione, mai un'impressione del modello — stessa filosofia
// del teaser di bentornato in test.js. Sotto una soglia minima non dice
// nulla: un paio di punti di oscillazione non è un cambiamento da segnalare.
const ASSI_REPORT = ['Analisi', 'Relazione', 'Creatività', 'Curiosità', 'Leadership', 'Metodo', 'Concretezza'];
const SOGLIA_CAMBIAMENTO = 8;

function buildChangeNote(newAssi, history) {
  if (!newAssi || !Array.isArray(history) || history.length === 0) return null;
  const prevAssi = history[0]?.report_json?.assi; // history è già ordinato dal più recente
  if (!prevAssi) return null;

  let maxKey = null;
  let maxDelta = 0;
  ASSI_REPORT.forEach((k) => {
    const a = typeof newAssi[k] === 'number' ? newAssi[k] : null;
    const b = typeof prevAssi[k] === 'number' ? prevAssi[k] : null;
    if (a == null || b == null) return;
    const delta = a - b;
    if (Math.abs(delta) > Math.abs(maxDelta)) { maxDelta = delta; maxKey = k; }
  });

  if (!maxKey || Math.abs(maxDelta) < SOGLIA_CAMBIAMENTO) return null;
  const verbo = maxDelta > 0 ? 'più marcato' : 'meno marcato';
  return `Rispetto all'ultima volta, il tuo asse ${maxKey} risulta ${verbo}.`;
}

function showChangeNote(text) {
  const el = document.getElementById('storico-cambiamento');
  if (!el) return;
  if (!text) { el.classList.add('hidden'); return; }
  el.textContent = text;
  el.classList.remove('hidden');
}

// Test a capitoli (versione 2): il motore ha già calcolato dimensioni,
// ruoli e prove, e li passa qui dentro rf_activities._v2 (che viaggia anche
// nella bozza del link email). null per il test classico.
function getV2Payload() {
  try {
    const activities = JSON.parse(localStorage.getItem('rf_activities') || 'null');
    const p = activities?._v2;
    return p && p.versione === 2 && p.risultato ? p : null;
  } catch {
    return null;
  }
}

// Chiamata alla generazione del report con timeout e lettura robusta del
// JSON, comune al test classico e a quello a capitoli.
async function callReportApi(messages, fase) {
  const token = await getAccessToken();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS);
  let response;
  try {
    response = await fetch('/api/claude', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ messages, fase }),
      signal: controller.signal,
    });
  } catch (e) {
    if (e.name === 'AbortError') {
      throw errorePerUtente('Il report ci sta mettendo troppo e abbiamo interrotto l\'attesa. Il tuo test è salvato, puoi riprovare.');
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 429) {
    throw errorePerUtente('Ci sono state troppe richieste in poco tempo. Il tuo test è salvato: aspetta qualche minuto e riprova.');
  }
  // Se il server supera il suo limite di tempo risponde con una pagina di errore, non con JSON.
  const data = await response.json();

  if (!data.content || !data.content[0] || !data.content[0].text) {
    throw new Error('Risposta API vuota o non valida');
  }

  const text = data.content[0].text;

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.substring(start, end + 1));
      } catch {
        const cleaned = text.substring(start, end + 1)
          .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
          .replace(/,\s*}/g, '}')
          .replace(/,\s*]/g, ']');
        try {
          return JSON.parse(cleaned);
        } catch {
          return null;
        }
      }
    }
    return null;
  }
}

// ─── GENERA REPORT ───────────────────────────────────────────
// `payloadV2` è lo stesso oggetto usato per annunciare i ruoli nell'attesa: letto
// una volta sola, così i ruoli annunciati e quelli del report non possono divergere.
async function generateReport(cumulativeContext, payloadV2) {
  // Test a capitoli: l'AI scrive il racconto, i numeri restano quelli del motore.
  if (payloadV2) {
    const content = buildReportRequest(payloadV2, {
      storico: cumulativeContext?.summary || null,
      cvText: cumulativeContext?.cvText || null,
      nome: cumulativeContext?.nome || null,
    });
    const parsed = await callReportApi([{ role: 'user', content }], 'report_v2');
    if (!parsed) return null;
    return { report: mergeReport(parsed, payloadV2) };
  }

  const history = leggiConversazione() || [];
  const activities = JSON.parse(localStorage.getItem('rf_activities') || '{}') || {};

  const activitiesSummary = Object.entries(activities)
    .map(([k, v]) => `Attività "${k}": ${JSON.stringify(v)}`)
    .join('\n');

  const priorParts = [];
  if (cumulativeContext?.summary) {
    priorParts.push(`${cumulativeContext.summary}\n\nUsa questo storico secondo le istruzioni già ricevute sul confronto longitudinale e sulla personalizzazione crescente del report.`);
  }
  if (cumulativeContext?.cvText) {
    priorParts.push(`Il candidato ha già caricato il proprio CV sul profilo RoleFit. Ecco un estratto testuale (possibili imperfezioni di formattazione dovute all'estrazione automatica):\n\n"""\n${cumulativeContext.cvText}\n"""\n\nUsalo secondo le istruzioni già ricevute su come trattare il CV nel report.`);
  }
  const nomeTest = nomeDelTest(null);
  if (nomiDiversi(nomeTest, cumulativeContext?.nome)) {
    priorParts.push(`Nel test la persona ha scritto il nome "${nomeTest}", ma sul suo profilo si chiama "${cumulativeContext.nome}": è la stessa persona. Chiamala sempre ${cumulativeContext.nome} e non commentare la differenza.`);
  }
  const priorBlock = priorParts.length ? `\n\n${priorParts.join('\n\n---\n\n')}` : '';

  const messages = [
    ...history,
    {
      role: 'user',
      content: `Il test è completato. Genera il report finale.\n\nRiepilogo attività interattive:\n${activitiesSummary}${priorBlock}\n\nGenera il report completo in JSON.`
    }
  ];

  return callReportApi(messages, 'report');
}

// ─── VALUTA RUOLO ATTUALE ─────────────────────────────────────
async function valutaRuoloAttuale(ruoloInput) {
  const report = JSON.parse(sessionStorage.getItem('rf_report') || '{}');
  const history = leggiConversazione() || [];

  const messages = [
    ...history,
    {
      role: 'user',
      content: `Valuta un ruolo di tipo ATTUALE. L'utente lavora attualmente come: "${ruoloInput}".

Basandoti sul profilo emerso dal test e sui 3 ruoli suggeriti nel report (${report.ruoli?.map(r => r.nome).join(', ')}), valuta la compatibilità tra il ruolo attuale e il profilo dell'utente.

Ricorda: è il ruolo che ricopre ORA. Sii onesto e concreto su cosa funziona, cosa manca o logora, dove potrebbe portare.`
    }
  ];

  const token = await getAccessToken();
  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ messages, fase: 'compatibilita' })
  });

  const data = await response.json();

  if (!data.content || !data.content[0] || !data.content[0].text) {
    return null;
  }

  const text = data.content[0].text;

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.substring(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

// ─── VALUTA RUOLO ASPIRATO ────────────────────────────────────
async function valutaRuoloAspirato(ruoloInput) {
  const report = JSON.parse(sessionStorage.getItem('rf_report') || '{}');
  const history = leggiConversazione() || [];

  const messages = [
    ...history,
    {
      role: 'user',
      content: `Valuta un ruolo di tipo ASPIRATO. L'utente, alla fine del test, ha dichiarato che con la sua esperienza aspira a questo ruolo: "${ruoloInput}".

Basandoti sul profilo emerso dal test e sui 3 ruoli suggeriti nel report (${report.ruoli?.map(r => r.nome).join(', ')}), valuta quanto questo ruolo aspirato è compatibile con il profilo dell'utente.

Ricorda: è un SOGNO/ASPIRAZIONE della persona. Non sminuirlo mai. Se il match è alto, conferma con entusiasmo che la sua intuizione su se stesso è validata dal test. Se è medio o basso, spiega con cura cosa di lui si rispecchia in quel ruolo e cosa invece potrebbe frustrarlo, senza mai farlo sentire in errore per averlo desiderato.`
    }
  ];

  const token = await getAccessToken();
  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ messages, fase: 'compatibilita' })
  });

  const data = await response.json();

  if (!data.content || !data.content[0] || !data.content[0].text) {
    return null;
  }

  const text = data.content[0].text;

  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.substring(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

// ─── RENDER BLOCCO RUOLO ASPIRATO ─────────────────────────────
function renderRuoloAspirato(ruoloInput, data) {
  const container = document.getElementById('ruolo-aspirato-container');
  if (!container || !data) return;

  const altaPrecisione = data.alta_precisione === true || data.match >= 80;

  const matchColor = data.match >= 80 ? 'var(--emerald-light)' :
                     data.match >= 55 ? 'var(--emerald-light)' :
                     data.match >= 35 ? '#FFD060' : 'var(--rose)';

  const wrapper = document.createElement('div');
  wrapper.className = 'card';
  wrapper.style.marginTop = '12px';

  if (altaPrecisione) {
    wrapper.style.border = '1px solid rgba(29,158,117,0.5)';
    wrapper.style.background = 'rgba(29,158,117,0.06)';
  }

  const badgeHtml = altaPrecisione
    ? `<div style="display:inline-flex;align-items:center;gap:6px;font-size:0.72rem;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:var(--emerald-light);background:rgba(29,158,117,0.14);border:1px solid rgba(29,158,117,0.35);border-radius:999px;padding:4px 12px;margin-bottom:14px;">✓ Il test ha colto la tua direzione</div>`
    : '';

  wrapper.innerHTML = `
    ${badgeHtml}
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px;">
      <div>
        <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted);margin-bottom:4px;">Il ruolo a cui aspiri</div>
        <div style="font-family:var(--font-display);font-size:1.3rem;color:var(--text-primary);">${esc(ruoloInput)}</div>
        <div style="font-size:0.9rem;color:var(--text-secondary);margin-top:4px;">${esc(data.titolo) || ''}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div style="font-family:var(--font-display);font-size:2.4rem;font-weight:300;color:${matchColor};line-height:1;">${esc(data.match)}%</div>
        <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;">compatibilità</div>
      </div>
    </div>
    <div style="font-size:0.92rem;color:var(--text-secondary);line-height:1.75;border-top:1px solid var(--card-border);padding-top:14px;">${esc(data.descrizione) || ''}</div>
    ${altaPrecisione ? `<div style="font-size:0.82rem;color:var(--emerald-light);line-height:1.6;margin-top:14px;font-style:italic;">Avevi già in mente la direzione giusta: il profilo emerso dal test e il ruolo a cui aspiri combaciano in modo netto. È la conferma che ti conosci bene.</div>` : ''}
  `;

  container.appendChild(wrapper);
}

// ─── RENDER REPORT ───────────────────────────────────────────
function renderReport(data, { savedView = false } = {}) {
  const report = pulisciDati(data.report); // nessun trattino lungo a schermo

  const chiSeiEl = document.getElementById('chi-sei-text');
  ['come_funzioni', 'cosa_ti_alimenta', 'di_cosa_hai_bisogno'].forEach(key => {
    if (report.chi_sei[key]) {
      const p = document.createElement('p');
      p.textContent = report.chi_sei[key];
      chiSeiEl.appendChild(p);
    }
  });

  // Test a capitoli: le scelte concrete su cui si basa il profilo, e un
  // avviso onesto se le risposte erano troppo rapide o tutte uguali.
  const proveBox = document.getElementById('prove-box');
  if (proveBox && Array.isArray(report.prove) && report.prove.length) {
    const list = document.getElementById('prove-list');
    list.innerHTML = '';
    report.prove.forEach((testo) => {
      const li = document.createElement('li');
      li.textContent = testo;
      list.appendChild(li);
    });
    const nota = document.getElementById('qualita-nota');
    if (nota && report.qualita?.nota) {
      nota.textContent = report.qualita.nota;
      nota.classList.remove('hidden');
    }
    proveBox.classList.remove('hidden');
  }

  const ruoliEl = document.getElementById('ruoli-list');
  report.ruoli.forEach((ruolo) => {
    const card = document.createElement('div');
    card.className = 'ruolo-card';

    let settoriHtml = '';
    if (Array.isArray(ruolo.settori) && ruolo.settori.length > 0) {
      const items = ruolo.settori
        .filter(s => s && s.nome)
        .map(s => {
          let aziendeHtml = '';
          if (Array.isArray(s.aziende) && s.aziende.length > 0) {
            const tags = s.aziende
              .filter(a => a && a.trim())
              .map(a => `<span style="display:inline-block;font-size:0.74rem;color:var(--text-secondary);background:var(--deep);border:1px solid var(--card-border);border-radius:6px;padding:2px 9px;margin:3px 4px 0 0;">${esc(a)}</span>`)
              .join('');
            if (tags) {
              aziendeHtml = `<div style="margin-top:6px;"><span style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;">Esempi di realtà</span><div style="margin-top:3px;">${tags}</div></div>`;
            }
          }
          return `
          <div style="margin-bottom:12px;">
            <span style="display:inline-block;font-size:0.78rem;font-weight:600;color:var(--emerald-light);background:rgba(29,158,117,0.12);border:1px solid rgba(29,158,117,0.3);border-radius:999px;padding:3px 12px;margin-bottom:6px;">${esc(s.nome)}</span>
            <div class="ruolo-detail-text" style="margin-top:2px;">${esc(s.declinazione) || ''}</div>
            ${aziendeHtml}
          </div>`;
        })
        .join('');
      if (items) {
        settoriHtml = `
      <div class="ruolo-detail">
        <div class="ruolo-detail-label">In quali settori</div>
        ${items}
        <div style="font-size:0.72rem;color:var(--text-muted);font-style:italic;margin-top:8px;">Sono esempi per darti un punto di partenza. Controlla sempre quali posizioni sono aperte.</div>
      </div>`;
      }
    }

    card.innerHTML = `
      <div class="ruolo-header">
        <div class="ruolo-nome">${esc(ruolo.nome)}</div>
        <div class="ruolo-match">
          <span class="ruolo-match-number">${esc(ruolo.match)}%</span>
          <span class="ruolo-match-label">compatibilità</span>
        </div>
      </div>
      <div class="ruolo-detail">
        <div class="ruolo-detail-label">Perché può fare per te</div>
        <div class="ruolo-detail-text">${esc(ruolo.perche)}</div>
      </div>
      <div class="ruolo-detail">
        <div class="ruolo-detail-label">Cosa fa davvero</div>
        <div class="ruolo-detail-text">${esc(ruolo.cosa_fa)}</div>
      </div>${settoriHtml}
      <div class="ruolo-detail">
        <div class="ruolo-detail-label">Come si entra</div>
        <div class="ruolo-detail-text">${esc(ruolo.come_si_entra)}</div>
      </div>
      <div class="ruolo-detail">
        <div class="ruolo-detail-label">Una cosa che non ti aspetti</div>
        <div class="ruolo-detail-text">${esc(ruolo.sorpresa)}</div>
      </div>
    `;
    ruoliEl.appendChild(card);
  });

  const bonusEl = document.getElementById('bonus-card');
  if (!report.bonus?.nome) document.getElementById('section-bonus')?.classList.add('hidden');
  bonusEl.innerHTML = `
    <div class="bonus-eyebrow">Il ruolo che non ti aspetti</div>
    <div class="bonus-nome">${esc(report.bonus.nome)}</div>
    <div class="bonus-testo">${esc(report.bonus.testo)}</div>
  `;

  if (report.ruoli_mismatch && report.ruoli_mismatch.length > 0) {
    const mismatchSection = document.getElementById('section-mismatch');
    if (mismatchSection) {
      mismatchSection.classList.remove('hidden');
      const mismatchList = document.getElementById('mismatch-list');
      report.ruoli_mismatch.forEach(ruolo => {
        const card = document.createElement('div');
        card.className = 'ruolo-card';
        card.innerHTML = `
          <div class="ruolo-header">
            <div class="ruolo-nome">${esc(ruolo.nome)}</div>
            <div class="ruolo-match">
              <span class="ruolo-match-number" style="color:var(--text-muted);">${esc(ruolo.match)}%</span>
              <span class="ruolo-match-label">compatibilità</span>
            </div>
          </div>
          <div class="ruolo-detail">
            <div class="ruolo-detail-label" style="color:var(--rose);opacity:1;">Perché non fa per te</div>
            <div class="ruolo-detail-text">${esc(ruolo.perche_no)}</div>
          </div>
        `;
        mismatchList.appendChild(card);
      });
    }
  }

  document.getElementById('loading-state').classList.add('hidden');
  document.getElementById('report-content').classList.remove('hidden');

  sessionStorage.setItem('rf_report', JSON.stringify(report));

  if (report.assi) renderNextSky(report.assi);
  setupNextCv();

  if (savedView) return;

  const worksCurrently = checkWorksCurrently();
  const aspirato = (localStorage.getItem('rf_aspiration') || '').trim();

  const section = document.getElementById('section-ruolo-attuale');
  const formWrapper = document.getElementById('ruolo-attuale-wrapper');
  const titolo = document.getElementById('ruolo-attuale-titolo');
  const intro = document.getElementById('ruolo-attuale-intro');

  if (section) {
    if (worksCurrently || aspirato) {
      section.classList.remove('hidden');

      if (worksCurrently) {
        if (formWrapper) formWrapper.classList.remove('hidden');
      } else {
        if (formWrapper) formWrapper.classList.add('hidden');
        if (titolo) titolo.textContent = 'Il ruolo a cui aspiri';
        if (intro) intro.textContent = 'Hai indicato un ruolo a cui aspiri. Ecco quanto è compatibile con il profilo emerso dal test.';
      }
    }
  }

  if (aspirato) {
    mostraRuoloAspirato(aspirato);
  }
}

// ─── PROSSIMI PASSI: mini costellazione + upload CV rapido ───────
// Stessa idea grafica della costellazione di account.js, in scala ridotta:
// qui l'obiettivo non è esplorare, solo far intuire che il profilo esiste
// ed è vivo, nel punto della pagina dove l'attenzione è già.
const ASSI_FISSI_MINI = ['Analisi', 'Relazione', 'Creatività', 'Curiosità', 'Leadership', 'Metodo', 'Concretezza'];
const ASSI_COLORI_MINI = ['#5DCAA5', '#FF9FB8', '#FFD060', '#85C9EB', '#C79CF0', '#7FE0C0', '#F2A65A'];

function renderNextSky(assi) {
  const canvas = document.getElementById('next-sky');
  if (!canvas || !assi || canvas.dataset.started) return;
  canvas.dataset.started = '1';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function frame() {
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const CX = W / 2, CY = H / 2;
    ctx.clearRect(0, 0, W, H);
    t += 1;

    const coreR = 4 * (1 + Math.sin(t * 0.03) * 0.08);
    const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, coreR * 6);
    g.addColorStop(0, 'rgba(93,202,165,0.5)'); g.addColorStop(1, 'rgba(93,202,165,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, coreR * 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F0FFF4'; ctx.beginPath(); ctx.arc(CX, CY, coreR, 0, Math.PI * 2); ctx.fill();

    const R = Math.min(W, H) * 0.36;
    // I report del test classico hanno 6 dimensioni, quelli a capitoli 7.
    const assiMini = ASSI_FISSI_MINI.filter((k) => k !== 'Concretezza' || typeof assi[k] === 'number');
    const pts = assiMini.map((k, i) => {
      const a = (Math.PI * 2 * i) / assiMini.length - Math.PI / 2;
      const val = (typeof assi[k] === 'number') ? assi[k] : 0;
      const r = 8 + (val / 100) * R;
      return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
    });
    ctx.strokeStyle = 'rgba(93,202,165,0.18)'; ctx.lineWidth = 1;
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = 'rgba(93,202,165,0.05)'; ctx.fill();

    pts.forEach((p, i) => {
      const pulse = reduceMotion ? 0 : Math.sin(t * 0.05 + i) * 0.5 + 0.5;
      const haloR = 4 + pulse * 2.5;
      const hg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
      hg.addColorStop(0, ASSI_COLORI_MINI[i] + 'CC'); hg.addColorStop(1, ASSI_COLORI_MINI[i] + '00');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ASSI_COLORI_MINI[i]; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2); ctx.fill();
    });

    if (!reduceMotion) requestAnimationFrame(frame);
  }
  frame();
}

// Upload del CV direttamente dal report, così chi legge il report può
// caricarlo senza prima dover scoprire che esiste una sezione profilo.
// Stessa logica di setupCv() in account.js (carica + rigenera il report
// alla luce del CV), ma senza portare via l'utente dalla pagina: il report
// aggiornato resta un link cliccabile quando vuole, non una redirezione forzata.
async function setupNextCv() {
  const btn = document.getElementById('next-cv-btn');
  const input = document.getElementById('next-cv-input');
  const errEl = document.getElementById('next-cv-error');
  const doneEl = document.getElementById('next-cv-done');
  const doneLink = document.getElementById('next-cv-done-link');
  const statusEl = document.getElementById('next-cv-status');
  const heading = document.getElementById('next-cv-heading');
  const body = document.getElementById('next-cv-body');
  if (!btn || !input || btn.dataset.bound) return;
  btn.dataset.bound = '1';

  try {
    const profile = await getProfile();
    if (profile?.cv_path) {
      btn.textContent = 'Aggiorna il CV';
      if (heading) heading.textContent = 'Hai già un CV su RoleFit.';
      if (body) body.textContent = 'Puoi caricarne uno nuovo in qualsiasi momento: rigeneriamo il report tenendo conto anche di quello.';
      if (statusEl) statusEl.textContent = '';
    }
  } catch (e) {
    console.error('Errore nel leggere lo stato del CV:', e);
  }

  btn.addEventListener('click', () => input.click());

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    errEl.classList.add('hidden');
    doneEl.classList.add('hidden');

    if (file.type !== 'application/pdf') {
      errEl.textContent = 'Il file deve essere un PDF.';
      errEl.classList.remove('hidden');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      errEl.textContent = 'Il file supera i 10 MB.';
      errEl.classList.remove('hidden');
      return;
    }

    btn.disabled = true;
    if (statusEl) statusEl.textContent = 'Sto caricando il CV...';

    try {
      const path = await uploadCv(file);
      await saveCvPath(path);

      if (statusEl) statusEl.textContent = 'Sto rileggendo il tuo profilo alla luce del CV...';

      const token = await getAccessToken();
      const response = await fetch('/api/cv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || 'Errore rigenerazione');

      if (statusEl) statusEl.textContent = '';
      doneLink.href = 'report.html?id=' + data.report_id;
      doneEl.classList.remove('hidden');
      btn.textContent = 'Aggiorna il CV';
    } catch (e) {
      console.error('Errore caricamento CV:', e);
      if (statusEl) statusEl.textContent = '';
      errEl.textContent = 'Qualcosa è andato storto. Riprova tra poco.';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  });
}

// ─── ORCHESTRA IL BLOCCO ASPIRATO (async, non blocca il report) ──
async function mostraRuoloAspirato(ruoloInput) {
  const container = document.getElementById('ruolo-aspirato-container');
  if (!container) return;

  const loader = document.createElement('div');
  loader.className = 'card';
  loader.style.marginTop = '12px';
  loader.id = 'aspirato-loader';
  loader.innerHTML = `
    <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted);margin-bottom:6px;">Il ruolo a cui aspiri</div>
    <div style="font-family:var(--font-display);font-size:1.3rem;color:var(--text-primary);">${esc(ruoloInput)}</div>
    <div style="font-size:0.9rem;color:var(--text-secondary);margin-top:10px;font-style:italic;">Sto confrontando questo ruolo con il tuo profilo...</div>
  `;
  container.appendChild(loader);

  try {
    const data = await valutaRuoloAspirato(ruoloInput);
    loader.remove();
    if (data) {
      renderRuoloAspirato(ruoloInput, data);
      // La valutazione parte mentre il report si sta ancora salvando: se
      // finisce prima, l'id non c'è ancora e la salviamo appena arriva
      // (vedi generateAndSave), invece di perderla.
      if (currentReportId) {
        updateReportEval(currentReportId, { aspired_role_eval: data }).catch(() => {});
      } else {
        pendingAspiredEval = data;
      }
    }
  } catch (err) {
    const l = document.getElementById('aspirato-loader');
    if (l) l.remove();
  }
}

// ─── CONTROLLA SE LAVORA ──────────────────────────────────────
function checkWorksCurrently() {
  const payloadV2 = getV2Payload();
  if (payloadV2) return !!payloadV2.contesto?.lavora;
  const history = leggiConversazione() || [];
  const opzioniLavoro = [
    'Ho iniziato a lavorare ma non sono sicuro che sia la strada giusta',
    'Lavoro da anni ma sento che qualcosa non torna',
    'Sto facendo un lavoro che mi piace, ma cerco conferma'
  ];
  return history.some(msg =>
    msg.role === 'user' &&
    typeof msg.content === 'string' &&
    opzioniLavoro.some(opt => msg.content.includes(`Risposta: "${opt}`))
  );
}

// ─── RENDER RISULTATO RUOLO ATTUALE ───────────────────────────
function renderRuoloAttualeResult(val, data) {
  const risultato = document.getElementById('ruolo-attuale-risultato');
  if (!risultato) return;

  const matchColor = data.match >= 70 ? 'var(--emerald-light)' :
                     data.match >= 45 ? '#FFD060' : 'var(--rose)';

  risultato.innerHTML = `
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px;">
      <div>
        <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted);margin-bottom:4px;">Il tuo ruolo attuale</div>
        <div style="font-family:var(--font-display);font-size:1.3rem;color:var(--text-primary);">${esc(val)}</div>
        <div style="font-size:0.9rem;color:var(--text-secondary);margin-top:4px;">${esc(data.titolo) || ''}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div style="font-family:var(--font-display);font-size:2.4rem;font-weight:300;color:${matchColor};line-height:1;">${esc(data.match)}%</div>
        <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.08em;">compatibilità</div>
      </div>
    </div>
    <div style="font-size:0.92rem;color:var(--text-secondary);line-height:1.75;border-top:1px solid var(--card-border);padding-top:14px;">${esc(data.descrizione) || ''}</div>
  `;
  risultato.classList.remove('hidden');
}

// ─── SUBMIT RUOLO ATTUALE ─────────────────────────────────────
async function submitRuoloAttuale() {
  const input = document.getElementById('ruolo-attuale-input');
  const val = input?.value.trim();
  if (!val) return;

  const btn = document.getElementById('ruolo-attuale-btn');

  btn.textContent = 'Analizzo...';
  btn.disabled = true;

  try {
    const data = await valutaRuoloAttuale(val);
    if (!data) throw new Error('Nessun risultato');

    if (currentReportId) {
      updateReportEval(currentReportId, { current_role_eval: { ...data, _input: val } }).catch(() => {});
    }

    renderRuoloAttualeResult(val, data);

    document.getElementById('ruolo-attuale-form').classList.add('hidden');

  } catch (err) {
    btn.textContent = 'Riprova';
    btn.disabled = false;
  }
}

// ─── CONDIVIDI ────────────────────────────────────────────────
function buildShareText(source) {
  const report = JSON.parse(sessionStorage.getItem('rf_report') || '{}');
  if (!report.ruoli) return null;
  const link = `${location.origin}/?utm_source=${source}&utm_medium=social&utm_campaign=share_report`;
  const bonus = report.bonus?.nome ? `\n\nRuolo bonus: ${report.bonus.nome}` : '';
  return `Ho fatto il test RoleFit 🎯\n\nI miei 3 ruoli:\n${report.ruoli.map(r => `• ${r.nome} (${r.match}%)`).join('\n')}${bonus}\n\nScopri il tuo → ${link}`;
}

function shareReport() {
  const text = buildShareText('share');
  if (!text) return;

  if (navigator.share) {
    navigator.share({ text }).catch(() => {});
  } else {
    navigator.clipboard.writeText(text).then(() => {
      alert('Testo copiato! Incollalo dove vuoi condividerlo.');
    });
  }
}

// Apre il composer di LinkedIn con il testo già scritto; il link genera
// l'anteprima con og-image.png. Copiamo il testo anche negli appunti: se
// l'app LinkedIn ignora il parametro text, basta incollarlo.
function shareLinkedIn() {
  const text = buildShareText('linkedin');
  if (!text) return;
  navigator.clipboard?.writeText(text).catch(() => {});
  window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

// ─── RESTART ─────────────────────────────────────────────────
function restartTest() {
  localStorage.removeItem('rf_state');
  localStorage.removeItem('rf_history');
  localStorage.removeItem('rf_activities');
  localStorage.removeItem('rf_aspiration');
  localStorage.removeItem('rf_report_saved');
  sessionStorage.removeItem('rf_report');
  window.location.href = 'test-lampo.html';
}

// ─── ANTEPRIMA PRIMA DELL'EMAIL ───────────────────────────────
// Chi ha fatto il test a capitoli o Lampo ha già un risultato calcolato: lo
// mostriamo prima di chiedere l'email (tre ruoli con percentuale e le
// dimensioni in testa), così il cancello non sembra una porta chiusa sul niente.
function mostraAnteprimaRisultato() {
  const box = document.getElementById('auth-preview');
  const payload = getV2Payload();
  const r = payload?.risultato;
  if (!box || !r?.ruoli?.length) return;
  const crea = (tag, testo, classe) => { const el = document.createElement(tag); if (classe) el.className = classe; el.textContent = testo; return el; };
  const ordinate = Object.entries(r.assi || {}).sort((a, b) => b[1] - a[1]);
  const nome = payload.contesto?.nome;
  box.replaceChildren(
    crea('div', nome ? `${nome}, il tuo risultato` : 'Il tuo risultato', 'label'),
    ordinate.length >= 2 ? crea('p', `Nelle tue scelte tornano spesso ${ordinate[0][0]} e ${ordinate[1][0]}.`, 'auth-preview-testo') : document.createTextNode(''),
  );
  // Le sette dimensioni, tutte: una barra per ognuna.
  const dim = document.createElement('div');
  dim.className = 'auth-preview-dim';
  ordinate.forEach(([k, v]) => {
    const riga = document.createElement('div');
    riga.className = 'auth-preview-riga';
    const barra = document.createElement('span');
    barra.className = 'auth-preview-barra';
    const riempi = document.createElement('i');
    riempi.style.width = `${Math.max(4, Math.min(100, v))}%`;
    barra.append(riempi);
    riga.append(crea('span', k, 'auth-preview-nome'), barra, crea('span', String(v), 'auth-preview-valore'));
    dim.append(riga);
  });
  // I tre ruoli alla pari: fascia, cosa si fa, le due dimensioni che spingono.
  const lista = document.createElement('ol');
  lista.className = 'auth-preview-ruoli';
  r.ruoli.forEach((ruolo) => {
    const li = document.createElement('li');
    const testa = document.createElement('div');
    testa.className = 'auth-preview-ruolo-testa';
    testa.append(crea('span', ruolo.nome), crea('strong', testoFascia(ruolo) || `circa ${ruolo.match}%`));
    li.append(testa);
    if (ruolo.desc) li.append(crea('p', ruolo.desc, 'auth-preview-desc'));
    if (ruolo.fascia) li.append(crea('p', [testoSpinte(ruolo), `circa ${ruolo.match}%`].filter(Boolean).join(' · '), 'auth-preview-spinte'));
    lista.append(li);
  });
  box.append(
    dim,
    crea('p', notaRuoli(payload.formato), 'auth-preview-testo'),
    lista,
    crea('p', 'Il risultato è questo, e resta tuo. Il report completo (come funzioni, cosa evitare, il ruolo che non ti aspetti, come arrivarci) lo scriviamo per te e lo mandiamo a un indirizzo che ci dici. Così lo ritrovi anche da un altro dispositivo.', 'auth-preview-nota'),
  );
  box.classList.remove('hidden');
}

function mostraNessunTest() {
  document.getElementById('loading-state').classList.add('hidden');
  document.getElementById('auth-gate').classList.add('hidden');
  document.getElementById('no-test')?.classList.remove('hidden');
}

// Sessione attiva ma nessun report salvato su questo account.
function mostraNessunReport(linkUsato) {
  mostraNessunTest();
  const titolo = document.getElementById('no-test-titolo');
  if (titolo) titolo.innerHTML = 'Non hai ancora<br><em>un report salvato.</em>';
  const testo = document.getElementById('no-test-testo');
  if (testo) {
    testo.textContent = `${linkUsato ? 'Il link che hai aperto non è più attivo e su' : 'Su'} questo account non ci sono report. Se hai usato un'altra email, esci dal profilo e accedi con quella. Altrimenti puoi fare il test adesso.`;
  }
  const accedi = document.getElementById('no-test-accedi');
  if (accedi) accedi.textContent = 'Vai al tuo profilo';
}

// ─── GATE MAGIC LINK ──────────────────────────────────────────
// `bozzaEsistente`: id di una bozza già salvata sul server (arrivando da
// report.html?draft=... senza sessione in questo browser). In quel caso non se
// ne crea un'altra: il nuovo magic link riporta alla stessa bozza.
function showAuthGate(bozzaEsistente = null) {
  document.getElementById('loading-state').classList.add('hidden');
  document.getElementById('auth-gate').classList.remove('hidden');
  mostraAnteprimaRisultato();
  // Su un'anteprima il link della mail porta al sito vero: lo diciamo prima, non dopo.
  const anteprima = document.getElementById('auth-anteprima');
  if (anteprima && inAnteprima(location.origin)) {
    anteprima.textContent = `Stai usando una versione di prova del sito. Il link nella mail ti porta al sito vero (${SITO_UFFICIALE.replace('https://', '')}) e lì trovi il tuo report, con il test che hai appena fatto.`;
    anteprima.classList.remove('hidden');
  }

  const btn = document.getElementById('auth-btn');
  const emailInput = document.getElementById('auth-email');
  const errEl = document.getElementById('auth-error');
  const form = document.getElementById('auth-form');
  const sent = document.getElementById('auth-sent');

  const submit = async () => {
    const email = (emailInput.value || '').trim();
    errEl.classList.add('hidden');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      errEl.textContent = 'Inserisci un indirizzo email valido.';
      errEl.classList.remove('hidden');
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Invio...';

    const fail = () => {
      btn.disabled = false;
      btn.textContent = 'Inviami il link →';
      errEl.textContent = 'Qualcosa è andato storto. Riprova tra poco.';
      errEl.classList.remove('hidden');
    };

    // Salviamo gli input del test come bozza: il suo id va nel link, così i dati
    // tornano anche se il magic link si apre in un'altra scheda/browser.
    let draftId = bozzaEsistente;
    try {
      const history = bozzaEsistente ? null : JSON.parse(localStorage.getItem('rf_history') || 'null');
      const activities = JSON.parse(localStorage.getItem('rf_activities') || 'null');
      const answers = JSON.parse(localStorage.getItem('rf_answers') || 'null');
      const aspiration = (localStorage.getItem('rf_aspiration') || '').trim() || null;
      if (history) {
        // Anche le risposte devono viaggiare nella bozza: se il link si apre
        // in un altro browser (tipico su mobile: app LinkedIn → app email →
        // Safari/Chrome) rf_answers lì non c'è, e il report veniva salvato
        // senza — nome mai memorizzato, età/formazione richieste di nuovo al
        // test successivo, domande vuote per le aziende. La tabella delle bozze
        // non ha una colonna apposita: le mettiamo dentro activities sotto una
        // chiave riservata, che report.js toglie al recupero.
        const draftActivities = Array.isArray(answers) ? { ...(activities || {}), _answers: answers } : activities;
        const draft = await createDraft({ history, activities: draftActivities, aspiration });
        draftId = draft.id;
      }
    } catch (e) {
      console.error('Creazione bozza fallita:', e);
      return fail();
    }

    const { error } = await signInWithMagicLink(email, 'report.html', draftId);
    if (error) return fail();

    form.classList.add('hidden');
    sent.classList.remove('hidden');
  };

  btn.addEventListener('click', submit);
  emailInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  setTimeout(() => emailInput.focus(), 100);
}

// Un problema non lascia mai la persona su una frase e basta: può riprovare, se
// serve a qualcosa, oppure andare dove i suoi report ci sono di sicuro.
function showLoadingError(msg, { riprova = false } = {}) {
  stopLoadingTimer();
  document.getElementById('auth-gate').classList.add('hidden');
  document.getElementById('loading-state').classList.remove('hidden');
  document.querySelector('#loading-state .ai-orb')?.classList.add('hidden');
  document.getElementById('loading-contesto')?.classList.add('hidden');
  const elapsed = document.getElementById('loading-elapsed');
  if (elapsed) elapsed.textContent = '';
  const p = document.getElementById('loading-text');
  if (p) p.textContent = msg;
  const btn = document.getElementById('loading-riprova');
  if (btn) {
    btn.classList.toggle('hidden', !riprova);
    btn.onclick = () => location.reload();
  }
  document.getElementById('loading-azioni')?.classList.remove('hidden');
}

// ─── DA DOVE VIENE IL REPORT ──────────────────────────────────
// Sotto il titolo: quale test, di quando, con quale nome, e se il racconto usa
// anche i test precedenti dello stesso account.
function mostraProvenienza(info) {
  const box = document.getElementById('report-contesto');
  if (!box) return;
  const d = descriviReport(info);
  const riga = (testo, classe) => { const p = document.createElement('p'); if (classe) p.className = classe; p.textContent = testo; return p; };
  const collega = (testo, href) => { const a = document.createElement('a'); a.href = href; a.textContent = testo; return a; };
  box.replaceChildren(riga(d.titolo, 'titolo'), ...d.righe.map((t) => riga(t)));
  if (d.cambiaNome) box.lastChild.append(' ', collega('Cambia nome', 'account.html#impostazioni'));
  if (d.altri) { const p = riga(''); p.append(collega('Vedi tutti i tuoi report nello Storico', 'storico.html')); box.append(p); }
  box.classList.remove('hidden');
}

function mostraAvviso(testo) {
  const box = document.getElementById('report-avviso');
  if (!box) return;
  const a = document.createElement('a');
  a.href = 'storico.html';
  a.textContent = 'Gli altri sono nello Storico.';
  box.replaceChildren(testo + ' ', a);
  box.classList.remove('hidden');
}

// Dopo il salvataggio l'indirizzo punta al report salvato: ricaricare la pagina
// riapre quello, senza ripassare dalla bozza (che a quel punto non c'è più).
function indirizzoDelReport(id) {
  try {
    const url = new URL(location.href);
    url.search = `?id=${encodeURIComponent(id)}`;
    url.hash = '';
    window.history.replaceState(null, '', url);
  } catch { /* l'indirizzo resta quello di prima: init sa comunque riaprire il report */ }
}

// Mostra una riga già salvata, da qualsiasi strada si arrivi.
async function apriRiga(row, { avviso = '' } = {}) {
  currentReportId = row.id;
  renderSavedReport(row);
  if (avviso) mostraAvviso(avviso);
  const info = infoReport(row);
  mostraProvenienza(info);
  // [feedback] report salvato mostrato: attiva la sezione feedback per questo report
  window.dispatchEvent(new CustomEvent('rf-report-shown', { detail: { reportId: row.id } }));
  if (info.precedenti === null && !info.cv && row.created_at) {
    try { mostraProvenienza({ ...info, precedenti: await countTestsBefore(row.created_at) }); } catch (e) { console.error('Conteggio dei test precedenti fallito:', e); }
  }
}

// Con la sessione attiva e nessun test da elaborare, la pagina riapre l'ultimo
// report salvato. `linkUsato`: si arriva da un link la cui bozza non c'è più.
async function apriUltimoReport({ linkUsato = false } = {}) {
  let row;
  try {
    row = await getLatestReport();
  } catch (e) {
    console.error('Recupero dell\'ultimo report fallito:', e);
    showLoadingError('In questo momento non riusciamo a leggere i tuoi report. Quelli salvati ci sono ancora: riprova tra poco, oppure cercali nello Storico.', { riprova: true });
    return;
  }
  if (!row) { mostraNessunReport(linkUsato); return; }
  await apriRiga(row, { avviso: linkUsato ? avvisoLinkUsato(row.created_at) : '' });
}

// ─── RIVEDI UN REPORT SALVATO (report.html?id=...) ────────────
function renderSavedReport(row) {
  renderReport({ report: row.report_json }, { savedView: true });

  const cur = row.current_role_eval;
  const asp = row.aspired_role_eval;
  const aspInput = (row.aspiration || '').trim();

  if (!cur && !(asp && aspInput)) return;

  const section = document.getElementById('section-ruolo-attuale');
  const formWrapper = document.getElementById('ruolo-attuale-wrapper');
  const form = document.getElementById('ruolo-attuale-form');
  const titolo = document.getElementById('ruolo-attuale-titolo');
  const intro = document.getElementById('ruolo-attuale-intro');

  if (section) section.classList.remove('hidden');

  if (cur) {
    if (formWrapper) formWrapper.classList.remove('hidden');
    if (form) form.classList.add('hidden');
    renderRuoloAttualeResult(cur._input || 'Il tuo ruolo attuale', cur);
  } else {
    if (formWrapper) formWrapper.classList.add('hidden');
    if (titolo) titolo.textContent = 'Il ruolo a cui aspiri';
    if (intro) intro.textContent = 'Ecco quanto il ruolo a cui aspiri è compatibile con il profilo emerso dal test.';
  }

  if (asp && aspInput) renderRuoloAspirato(aspInput, asp);
}

// ─── INIT ─────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Il salvataggio del report può fallire per un intoppo momentaneo (rete che
// va e viene, sessione non ancora del tutto assestata subito dopo il magic
// link): invece di arrendersi al primo tentativo, ritenta un paio di volte
// con una breve pausa prima di considerarlo davvero fallito.
async function saveReportWithRetry(payload, attempts = 3) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await saveReport(payload);
    } catch (e) {
      lastError = e;
      console.error(`Salvataggio report fallito (tentativo ${i + 1}/${attempts}):`, e);
      if (i < attempts - 1) await sleep(1000 * (i + 1)); // 1s, poi 2s
    }
  }
  throw lastError;
}

// Una riga breve con il motivo tecnico (codice + messaggio del database), per
// non dover indovinare perché il salvataggio non riesce.
function descriviErrore(e) {
  if (!e) return '';
  const parti = [e.code, e.message || (typeof e === 'string' ? e : '')].filter(Boolean);
  return parti.join(' · ').replace(/\s+/g, ' ').slice(0, 180);
}

// `riprova`: funzione che ritenta il salvataggio del report già generato (senza
// rigenerarlo). Il pulsante nel banner la chiama.
function showSaveErrorBanner(err = null, riprova = null) {
  const banner = document.getElementById('save-error-banner');
  if (!banner) return;
  banner.classList.remove('hidden');
  const dettaglio = document.getElementById('save-error-detail');
  if (dettaglio) {
    const testo = descriviErrore(err);
    dettaglio.textContent = testo ? `Dettaglio tecnico: ${testo}` : '';
    dettaglio.classList.toggle('hidden', !testo);
  }
  const btn = document.getElementById('save-retry-btn');
  if (btn) {
    btn.classList.toggle('hidden', !riprova);
    btn.disabled = false;
    btn.textContent = 'Riprova a salvare';
    btn.onclick = riprova ? async () => {
      btn.disabled = true;
      btn.textContent = 'Salvo…';
      await riprova();
    } : null;
  }
}

function hideSaveErrorBanner() {
  const banner = document.getElementById('save-error-banner');
  if (banner) banner.classList.add('hidden');
}

// ─── SALVATAGGIO CON RIPRESA ──────────────────────────────────
// Il report generato (con la conversazione del test) resta nel browser finché
// non è salvato sul profilo. Se il salvataggio fallisce, ritentare o ricaricare
// la pagina lo salva così com'è, senza rigenerarlo (costa un'altra chiamata
// all'AI e il testo cambierebbe).
const PENDING_KEY = 'rf_report_pending';
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;

// Impronta della conversazione del test: serve a non riprendere per sbaglio il
// report di un test precedente.
function fingerprint(history) {
  const str = JSON.stringify(history || []);
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return `${str.length}:${h}`;
}
function writePending(p) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ ...p, at: Date.now() })); } catch { /* storage pieno o bloccato */ }
}
function readPending() {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    if (!p || !p.report_json || !p.test_history || Date.now() - (p.at || 0) > PENDING_TTL_MS) return null;
    return p;
  } catch { return null; }
}
function clearPending() {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* niente */ }
}

// Salva il report sul profilo e fa tutto quello che segue un salvataggio
// riuscito. Se fallisce lascia il report a schermo e offre di riprovare.
async function persistReport(payload, { draftId = null } = {}) {
  try {
    const saved = await saveReportWithRetry(payload);
    currentReportId = saved.id;
    localStorage.setItem('rf_report_saved', '1');
    clearPending();
    hideSaveErrorBanner();
    indirizzoDelReport(saved.id);
    if (pendingAspiredEval) {
      updateReportEval(currentReportId, { aspired_role_eval: pendingAspiredEval }).catch(() => {});
      pendingAspiredEval = null;
    }

    // Il nome scritto nel test va sul profilo solo se il profilo non ne ha già
    // uno: chi rifà il test senza accedere lo riscrive ogni volta, e non deve
    // cambiare per sbaglio quello che aveva scelto.
    const nomeAnswer = Array.isArray(payload.test_history?.answers) ? payload.test_history.answers.find((a) => a.id === 'nome') : null;
    if (nomeAnswer?.answer?.trim()) {
      getProfile()
        .then((profilo) => ((profilo?.nome || '').trim() ? null : saveUserName(nomeAnswer.answer.trim())))
        .catch((e) => console.error('Salvataggio nome fallito (non bloccante):', e));
    }
    // [feedback] report appena generato e salvato: attiva la sezione feedback per questo report
    window.dispatchEvent(new CustomEvent('rf-report-shown', { detail: { reportId: saved.id } }));
    // La bozza si cancella SOLO ora, a salvataggio confermato: se qualcosa va
    // storto prima, il link resta valido e la bozza si recupera di nuovo.
    if (draftId) deleteDraft(draftId).catch((e) => console.error('Pulizia bozza fallita (non bloccante):', e));
    return true;
  } catch (e) {
    console.error('Salvataggio report fallito:', e);
    // Il report è visibile ma NON è stato salvato sul profilo: se lasciassimo
    // questo errore silenzioso, l'utente vedrebbe il report una volta sola e
    // lo ritroverebbe sparito nello storico, senza nessuna spiegazione.
    showSaveErrorBanner(e, () => persistReport(payload, { draftId }));
    return false;
  }
}

// Riprende un report già generato ma non ancora salvato.
async function resumePending(p) {
  try {
    localStorage.setItem('rf_history', JSON.stringify(p.test_history.history || []));
    localStorage.setItem('rf_activities', JSON.stringify(p.test_history.activities || {}));
    localStorage.setItem('rf_answers', JSON.stringify(p.test_history.answers || []));
    localStorage.setItem('rf_aspiration', p.aspiration || '');
  } catch { /* niente */ }
  document.getElementById('auth-gate')?.classList.add('hidden');
  renderReport({ report: p.report_json });
  mostraProvenienza(infoReport({ report_json: p.report_json, test_history: p.test_history }));
  return persistReport({ report_json: p.report_json, aspiration: p.aspiration || null, test_history: p.test_history }, { draftId: p.draftId || null });
}

// Il tempo passato davvero, letto dall'orologio: un contatore a scatti
// rallenta quando la scheda resta in secondo piano e direbbe meno del vero.
let loadingTimerInterval = null;

function startLoadingTimer(da = 0) {
  const elapsedEl = document.getElementById('loading-elapsed');
  const textEl = document.getElementById('loading-text');
  if (!elapsedEl || !textEl) return;
  stopLoadingTimer();
  const inizio = Date.now() - da * 1000;
  const aggiorna = () => {
    const secondi = (Date.now() - inizio) / 1000;
    elapsedEl.textContent = tempoTrascorso(secondi);
    const testo = messaggioAttesa(secondi);
    if (textEl.textContent !== testo) textEl.textContent = testo;
  };
  aggiorna();
  loadingTimerInterval = setInterval(aggiorna, 1000);
}

function mostraContestoAttesa(dati) {
  const box = document.getElementById('loading-contesto');
  if (!box) return;
  const righe = righeAttesa(dati);
  box.replaceChildren(...righe.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; }));
  box.classList.toggle('hidden', !righe.length);
}

function stopLoadingTimer() {
  if (loadingTimerInterval) {
    clearInterval(loadingTimerInterval);
    loadingTimerInterval = null;
  }
}

// Genera il report dagli input in localStorage, lo mostra e lo salva su Supabase.
// Marca l'handoff come consumato per evitare doppi salvataggi al reload. NON
// cancella rf_history: la valutazione asincrona del ruolo aspirato lo legge dopo.
// Restituisce true SOLO se il report è stato generato E salvato con successo:
// chi chiama usa questo per decidere se è sicuro cancellare la bozza del test
// (vedi init()) — se il salvataggio fallisce, la bozza resta per poter riprovare.
async function generateAndSave(draftId = null) {
  try {
    startLoadingTimer();
    const payloadV2 = getV2Payload();
    const ruoli = (payloadV2?.risultato?.ruoli || []).map((x) => x.nome);
    const nomeTest = nomeDelTest(payloadV2);
    mostraContestoAttesa({ ruoli });
    const cumulativeContext = await fetchCumulativeContext();
    const precedenti = cumulativeContext.history?.length || 0;
    mostraContestoAttesa({ ruoli, precedenti, nomeTest, nomeProfilo: cumulativeContext.nome });
    const data = await generateReport(cumulativeContext, payloadV2);
    stopLoadingTimer();
    if (!data) throw new Error('Report non valido');
    renderReport(data);
    showChangeNote(buildChangeNote(data.report?.assi, cumulativeContext.history));

    let payload;
    try {
      const aspiration = (localStorage.getItem('rf_aspiration') || '').trim() || null;
      const history = leggiConversazione() || [];
      // Conversazione completa del test (domande + risposte + attività interattive):
      // serve per valutazioni future basate sulle risposte grezze.
      const test_history = {
        ...(payloadV2 ? { versione: 2 } : {}),
        // Da quale link è nato, per ritrovarlo se il link si riapre.
        ...(draftId ? { bozza: draftId } : {}),
        // Cosa c'è dentro questo report, per poterlo spiegare anche dopo.
        contesto: { nome: cumulativeContext.nome || nomeTest, nome_test: nomeTest, precedenti },
        history,
        activities: payloadV2 ? { _v2: payloadV2 } : JSON.parse(localStorage.getItem('rf_activities') || '{}'),
        // answers: elenco pulito domanda/risposta con il flag "indiretta" —
        // usato per mostrare alle aziende solo le domande non personali.
        answers: JSON.parse(localStorage.getItem('rf_answers') || '[]'),
        savedAt: new Date().toISOString(),
      };
      payload = { report_json: data.report, aspiration, test_history };
      mostraProvenienza(infoReport({ ...payload, created_at: test_history.savedAt }));
      // Da qui il report è al sicuro nel browser fino al salvataggio.
      writePending({ ...payload, draftId, h: fingerprint(history) });
    } catch (e) {
      console.error('Preparazione del salvataggio fallita:', e);
      showSaveErrorBanner(e, null);
      return false;
    }
    return await persistReport(payload, { draftId });
  } catch (err) {
    stopLoadingTimer();
    console.error('Errore generazione report:', err);
    showLoadingError(err?.perUtente ? err.message : ERRORE_REPORT, { riprova: true });
    return false;
  }
}

// Schermate di esempio, solo sulle anteprime (vedi js/prova-report.js).
async function mostraProva(caso, da) {
  const { RIGHE, ATTESA } = await import('./prova-report.js');
  if (caso === 'attesa') {
    startLoadingTimer(Math.min(400, Math.max(0, Number(da) || 0)));
    mostraContestoAttesa(ATTESA);
    return;
  }
  if (caso === 'errore') {
    showLoadingError(ERRORE_REPORT, { riprova: true });
    return;
  }
  const row = RIGHE[caso] || RIGHE.cumulativo;
  renderSavedReport(row);
  mostraProvenienza(infoReport(row));
  if (caso === 'link-usato') mostraAvviso(avvisoLinkUsato(row.created_at));
}

async function init() {
  const params = new URLSearchParams(location.search);
  if (params.has('prova') && inAnteprima(location.origin)) {
    await mostraProva(params.get('prova'), params.get('da'));
    return;
  }
  const viewId = params.get('id');
  const draftId = params.get('draft');
  const session = await getSession();

  // Modalità "rivedi report salvato"
  if (viewId) {
    if (!session) { showAuthGate(); return; }
    try {
      await apriRiga(await getReport(viewId));
    } catch (e) {
      console.error('Report non trovato:', e);
      showLoadingError('Non troviamo questo report nel tuo account. Nello Storico trovi tutti quelli salvati.');
    }
    return;
  }

  // Ritorno dal magic link con bozza (?draft=): recuperiamo gli input del test dal
  // server, non dal localStorage — che potrebbe essere di un altro browser/scheda.
  if (draftId) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(draftId)) {
      if (session) { await apriUltimoReport({ linkUsato: true }); return; }
      showLoadingError('Link non valido o scaduto. Se hai già un report, lo trovi nello Storico dopo l\'accesso.');
      return;
    }
    // Senza sessione in QUESTO browser (succede se il link della mail si è aperto
    // in un altro browser, p.es. nel browser interno dell'app di posta, e la
    // bozza si riapre altrove): non è un link scaduto, la bozza è sul server.
    // Si offre di nuovo l'accesso via email e il nuovo link torna alla stessa bozza.
    if (!session) {
      showAuthGate(draftId);
      return;
    }
    // Report già generato per questa bozza ma non salvato: si salva così com'è.
    const pendente = readPending();
    if (pendente && pendente.draftId === draftId) { await resumePending(pendente); return; }
    // Questa bozza è già diventata un report: si riapre quello, senza riscriverlo.
    try {
      const fatto = await getReportByDraft(draftId);
      if (fatto) { indirizzoDelReport(fatto.id); await apriRiga(fatto); return; }
    } catch (e) {
      console.error('Ricerca del report di questa bozza fallita:', e);
    }
    let draft;
    try {
      draft = await claimDraft(draftId);
    } catch (e) {
      console.error('Recupero bozza fallito:', e);
      showLoadingError('In questo momento non riusciamo a recuperare il tuo test. È ancora salvato: riprova tra poco.', { riprova: true });
      return;
    }
    // Bozza già usata, scaduta o mai creata, ma la sessione c'è: si mostra
    // l'ultimo report salvato e si spiega perché.
    if (!Array.isArray(draft?.history) || !draft.history.length) { await apriUltimoReport({ linkUsato: true }); return; }

    const { _answers: draftAnswers, ...draftActivities } = draft.activities || {};
    localStorage.setItem('rf_history', JSON.stringify(draft.history));
    localStorage.setItem('rf_activities', JSON.stringify(draftActivities));
    if (Array.isArray(draftAnswers)) localStorage.setItem('rf_answers', JSON.stringify(draftAnswers));
    localStorage.setItem('rf_aspiration', draft.aspiration || '');
    localStorage.removeItem('rf_report_saved');
    // La bozza si cancella solo a salvataggio confermato (vedi persistReport):
    // se qualcosa va storto, il link resta valido e recupera di nuovo la stessa bozza.
    await generateAndSave(draftId);
    return;
  }

  // Modalità "genera nuovo report" dal test appena fatto.
  const conversazione = leggiConversazione();
  const hasHandoff = !!conversazione &&
                     localStorage.getItem('rf_report_saved') !== '1';

  if (!session) {
    // Nessun test su questo browser (fatto altrove, su un'anteprima o su un
    // altro dispositivo, o dati cancellati): lo spieghiamo invece di
    // rimandare in silenzio alla home.
    if (!hasHandoff) { mostraNessunTest(); return; }
    showAuthGate();
    return;
  }

  // Report già generato da questo stesso test ma non ancora salvato: si salva
  // così com'è invece di rigenerarlo.
  const pendente = readPending();
  if (pendente && pendente.h === fingerprint(conversazione || [])) {
    await resumePending(pendente);
    return;
  }

  if (!hasHandoff) { await apriUltimoReport(); return; }

  await generateAndSave();
}

document.addEventListener('DOMContentLoaded', init);

// Esposizione per gli handler inline in report.html (onclick=...)
window.submitRuoloAttuale = submitRuoloAttuale;
window.shareReport = shareReport;
window.shareLinkedIn = shareLinkedIn;
window.restartTest = restartTest;
