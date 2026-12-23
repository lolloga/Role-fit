export const maxDuration = 15;

import { clientIp, isSameOrigin, rateLimit } from './_guard.js';
import { pulisciDati } from '../js/pulizia-testo.js';
import { convalidaStato, creaReport } from '../js/azienda-engine.js';

// Endpoint del percorso aziende: salva un ruolo descritto con il test e
// restituisce il suo report a chi ha il link.
//
// PRIVACY
// 1. Da qui non esce NESSUN dato dei candidati. Il confronto con i candidati è
//    spento: le aziende non hanno un accesso verificato, quindi chiunque con un
//    nome inventato avrebbe potuto leggere nomi, email e CV. Questo file non
//    legge più profiles, reports, né i CV, e non scrive in job_matches: nessuna
//    ricerca compare ai candidati. Per riaccenderlo serve prima un modo di
//    verificare le aziende (docs/LAMPO-AZIENDE.md).
// 2. L'email dell'azienda si salva e non torna mai indietro.
// 3. Il report lo ricalcola il server dalle risposte: dal browser non si
//    accettano numeri né testi già pronti.
//
// Usa la SERVICE ROLE KEY perché le tabelle delle aziende sono chiuse al browser.

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMITS = { salva_ruolo: 10, leggi_ruolo: 60, match: 60, dettaglio_candidato: 60 };
// Azioni della versione precedente: rispondono "spento" senza toccare il database.
const SPENTE = ['match', 'dettaglio_candidato'];

// Le env var Supabase esistenti su Vercel sono minuscole (supabase_url,
// supabase_anon_key), diverse dal case usato altrove nel codice: leggiamo
// entrambe le varianti per non dipendere dal case esatto.
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.supabase_url;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.supabase_service_role_key;

// Chiave segreta: solo nell'header apikey, mai come "Authorization: Bearer"
// (non è un JWT: con il Bearer Supabase risponde 403).
function supabaseHeaders() {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    'Content-Type': 'application/json',
  };
}

// Le anteprime di Vercel usano lo stesso database del sito vero: lì non si
// scrive mai, nemmeno se la pagina lo chiedesse per errore.
const inAnteprima = () => !!process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';

function isUuid(v) {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

function cleanText(v, max) {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t && t.length <= max ? t : null;
}

async function inserisci(tabella, riga) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${tabella}`, {
    method: 'POST',
    headers: { ...supabaseHeaders(), Prefer: 'return=representation' },
    body: JSON.stringify(riga),
  });
  if (!r.ok) throw new Error(`Scrittura non riuscita su ${tabella}: ${r.status}`);
  const [row] = await r.json();
  return row.id;
}

async function salvaRuolo(body, res) {
  if (inAnteprima()) return res.status(403).json({ error: 'Nelle anteprime non si salva niente' });
  const company_name = cleanText(body.company_name, 120);
  const contact_email = cleanText(body.contact_email, 254);
  // In beta l'email non viene verificata: resta obbligatorio un testo non vuoto.
  if (!company_name || !contact_email) {
    return res.status(400).json({ error: 'Nome azienda ed email sono obbligatori' });
  }
  const stato = convalidaStato(body.stato);
  if (!stato) return res.status(400).json({ error: 'Risposte non valide' });

  const company_id = await inserisci('company_profiles', { company_name, contact_name: null, contact_email });
  const id = await inserisci('job_requests', {
    company_id,
    role_title: stato.answers.ruolo.testo,
    test_history: { tipo: 'lampo_azienda', v: stato.v, seed: stato.seed, answers: stato.answers, scene: stato.scene },
    target_profile: creaReport(stato),
  });
  return res.status(200).json({ id });
}

async function leggiRuolo(body, res) {
  if (!isUuid(body.id)) return res.status(400).json({ error: 'Link non valido' });
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/job_requests?id=eq.${encodeURIComponent(body.id)}&status=eq.active&select=role_title,target_profile,created_at,company_profiles(company_name)`,
    { headers: supabaseHeaders() }
  );
  if (!r.ok) throw new Error('Impossibile leggere il ruolo');
  const [riga] = await r.json();
  if (!riga) return res.status(404).json({ error: 'Report non trovato' });
  return res.status(200).json({
    ruolo: riga.role_title,
    azienda: riga.company_profiles?.company_name || null,
    creato: riga.created_at || null,
    // Il report nuovo è già pulito e tiene il titolo come l'ha scritto l'azienda.
    report: riga.target_profile?.tipo === 'lampo_azienda' ? riga.target_profile : pulisciDati(riga.target_profile || null),
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  try {
    const { action } = req.body || {};
    if (!Object.prototype.hasOwnProperty.call(RATE_LIMITS, action)) {
      return res.status(400).json({ error: 'action non valida' });
    }
    if (!isSameOrigin(req)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    if (!rateLimit(`azienda:${action}:${clientIp(req)}`, RATE_LIMITS[action], RATE_WINDOW_MS)) {
      return res.status(429).json({ error: 'Troppe richieste. Riprova tra qualche minuto.' });
    }
    if (SPENTE.includes(action)) {
      return res.status(410).json({ error: 'Il confronto con i candidati non è attivo' });
    }
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return res.status(500).json({ error: 'Configurazione server incompleta' });
    }
    return action === 'salva_ruolo' ? await salvaRuolo(req.body, res) : await leggiRuolo(req.body, res);
  } catch (error) {
    console.error('Errore /api/azienda:', error);
    return res.status(500).json({ error: 'Internal error' });
  }
}
