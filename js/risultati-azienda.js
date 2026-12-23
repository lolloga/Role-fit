// RoleFit, la pagina del report per le aziende. Si apre con il link privato
// (?id=…) oppure, nelle prove, con il report tenuto in questo browser (?locale=1).
import { h } from './mosse.js';
import { vistaReport } from './azienda-vista.js';
import { cercaMatch, ricercaDaReport } from './match-engine.js';

const box = document.getElementById('az-report');
const q = new URLSearchParams(location.search);
const REPORT_LOCALE = 'rf_azienda_report';

async function carica() {
  if (q.get('locale') === '1') {
    const dati = JSON.parse(localStorage.getItem(REPORT_LOCALE) || 'null');
    if (!dati?.report) throw new Error('nessun report in questo browser');
    return { ...dati, locale: true };
  }
  const id = q.get('id');
  if (!id) throw new Error('link senza id');
  const res = await fetch('/api/azienda', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'leggi_ruolo', id }),
  });
  if (!res.ok) throw new Error(`risposta ${res.status}`);
  const dati = await res.json();
  if (!dati?.report) throw new Error('report vuoto');
  return dati;
}

// I match si calcolano qui, sui profili SIMULATI della dimostrazione. Quelli delle
// persone vere arriveranno dal server, già anonimi (docs/LAMPO-AZIENDE.md). Se
// qualcosa va storto il resto del report si legge lo stesso.
async function trovaMatch(report) {
  const ricerca = ricercaDaReport(report);
  if (!ricerca) return null;
  try {
    const { PROFILI_SIMULATI } = await import('./profili-simulati.js');
    return cercaMatch(ricerca, PROFILI_SIMULATI);
  } catch (e) {
    console.warn('Match non disponibili:', e?.message || e);
    return null;
  }
}

async function copiaLink(e) {
  const btn = e.currentTarget;
  let ok = true;
  try { await navigator.clipboard.writeText(location.href); } catch { ok = false; }
  btn.textContent = ok ? 'Link copiato' : 'Copiate l\'indirizzo dalla barra';
  setTimeout(() => { btn.textContent = 'Copia il link'; }, 2500);
}

function azioni(locale) {
  return h('div', { class: 'az-azioni' },
    locale
      ? h('p', { id: 'az-nota-locale', text: 'Questo report è solo in questo browser. Non lo abbiamo salvato né inviato: se vi serve, stampatelo o salvatelo in PDF.' })
      : h('p', { text: 'Conservate questo link: è l\'unico modo per tornare al report. Chi lo riceve può leggerlo.' }),
    h('div', { class: 'az-pulsanti' },
      locale ? null : h('button', { type: 'button', class: 'btn btn--ghost', id: 'az-copia', onclick: copiaLink }, 'Copia il link'),
      h('button', { type: 'button', class: 'btn btn--ghost', id: 'az-stampa', onclick: () => window.print() }, 'Stampa o salva in PDF'),
      h('a', { class: 'btn btn--ghost', href: 'test-azienda.html' }, 'Descrivete un altro ruolo')));
}

try {
  const dati = await carica();
  const [testa, ...resto] = vistaReport(dati.report, { ...dati, match: await trovaMatch(dati.report) });
  box.replaceChildren(testa, azioni(!!dati.locale), ...resto);
  // In stampa si vede tutto, anche i confronti chiusi.
  window.addEventListener('beforeprint', () => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  document.title = `${dati.ruolo || dati.report.contesto?.ruolo || 'Il ruolo'} | RoleFit per le aziende`;
} catch (e) {
  console.warn('Report azienda non disponibile:', e?.message || e);
  box.replaceChildren(h('div', { class: 'az-stato', id: 'az-errore' },
    h('h1', { text: 'Non trovo questo report.' }),
    h('p', { text: 'Il link potrebbe essere incompleto, oppure il collegamento è caduto. Controllatelo e riprovate.' }),
    h('p', {}, h('a', { class: 'btn btn--primary', href: 'azienda.html' }, 'Torna alla pagina per le aziende'))));
}
