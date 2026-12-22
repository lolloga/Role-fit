// Controllo sessione condiviso da tutte le pagine: se l'utente è loggato,
// il pulsante "Il tuo profilo" nella nav diventa un avatar con le iniziali
// (del nome, se l'ha dato; altrimenti dell'email).
import { getSession, getProfile } from './supabase.js';

function iniziali(email, nome) {
  const parole = (nome || '').trim().split(/\s+/).filter(Boolean);
  if (parole.length) return ((parole[0][0] || '') + (parole[1]?.[0] || '')).toUpperCase();
  const base = (email || '').split('@')[0] || '';
  const parti = base.split(/[.\-_]/).filter(Boolean);
  const txt = (parti[0]?.[0] || '') + (parti[1]?.[0] || parti[0]?.[1] || '');
  return (txt || '··').toUpperCase().slice(0, 2);
}

// Dopo un magic link che atterra sulla home invece che sul report: l'accesso è
// riuscito, ma il test fatto altrove non si apre da qui. Lo diciamo, con le
// strade possibili, invece di lasciare la persona senza spiegazione.
function mostraAvvisoAccesso() {
  if (document.querySelector('.accesso-avviso')) return;
  const box = document.createElement('div');
  box.className = 'accesso-avviso';
  box.setAttribute('role', 'status');
  const p = document.createElement('p');
  p.textContent = 'Accesso fatto ✓. Se avevi appena finito un test, il report si apre dal link che ti arriva per email. Se vedi questa pagina, probabilmente il link è stato chiesto da una versione di prova del sito. Rifai il test dal sito vero, oppure guarda i tuoi report salvati.';
  const azioni = document.createElement('div');
  azioni.className = 'accesso-avviso-azioni';
  const report = Object.assign(document.createElement('a'), { href: 'account.html', textContent: 'I tuoi report' });
  const test = Object.assign(document.createElement('a'), { href: 'test-lampo.html', textContent: 'Fai il test' });
  const chiudi = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Chiudi' });
  chiudi.addEventListener('click', () => box.remove());
  azioni.append(report, test, chiudi);
  box.append(p, azioni);
  document.body.append(box);
}

(async function initSiteNavAuth() {
  const cta = document.getElementById('site-nav-cta');
  if (!cta) return;
  try {
    const session = await getSession();
    if (session && session.user && window.__rfDaLink) mostraAvvisoAccesso();
    if (session && session.user) {
      cta.textContent = iniziali(session.user.email);
      cta.classList.remove('site-nav-cta');
      cta.classList.add('site-nav-avatar');
      cta.title = 'Il tuo profilo';
      const profile = await getProfile().catch(() => null);
      if (profile?.nome) cta.textContent = iniziali(session.user.email, profile.nome);
    }
  } catch (e) {
    console.error('Controllo sessione (nav) non riuscito:', e);
  }
})();
