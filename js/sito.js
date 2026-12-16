// RoleFit — dove "abita" il sito e dove può tornare il magic link.
//
// Supabase rimanda dopo il click della mail solo agli indirizzi della sua lista
// (Authentication → URL Configuration → Redirect URLs). Un indirizzo fuori
// lista (un'anteprima di Netlify o di Vercel, localhost) non dà errore: Supabase
// ripiega sulla Site URL, cioè la home di produzione, e il parametro ?draft=
// si perde. Il test si ritrova solo se il link torna a un'origine consentita.
// Questa lista deve restare uguale a quella di Supabase.
//
// Pure funzioni, senza DOM e senza rete: le usano supabase.js e le pagine, e
// le prova Node.

export const SITO_UFFICIALE = 'https://role-fit-beta.vercel.app';
export const ORIGINI_AMMESSE = [SITO_UFFICIALE];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGINE = ['report.html', 'account.html'];

export function origineAmmessa(origin) { return ORIGINI_AMMESSE.includes(origin); }

// Si è su un'anteprima (o su localhost): il magic link deve portare altrove.
export function inAnteprima(origin) { return !origineAmmessa(origin); }

// L'origine a cui far tornare il link: la stessa, se è in lista; altrimenti il sito ufficiale.
export function origineLink(origin) { return origineAmmessa(origin) ? origin : SITO_UFFICIALE; }

// L'indirizzo di ritorno dopo il magic link. `pagina` può essere solo una di
// quelle previste (con eventuale #ancora); `draftId` solo se è un uuid.
export function urlRitorno(origin, pagina = 'report.html', draftId = null) {
  const [nome, ancora] = String(pagina).split('#');
  const p = PAGINE.includes(nome) ? nome : 'report.html';
  const url = new URL(`${origineLink(origin)}/${p}`);
  if (draftId && UUID.test(String(draftId))) url.searchParams.set('draft', draftId);
  if (ancora) url.hash = ancora;
  return url.toString();
}
