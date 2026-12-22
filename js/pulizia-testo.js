// Toglie i trattini lunghi dai testi scritti dall'AI, prima di salvarli o di
// mostrarli. Usato dal server (api/*.js) e dal browser: i report salvati prima
// di questa regola si puliscono quando si rileggono, senza toccare il database.
//
// Il prompt vieta già i trattini lunghi (api/_stile.js): questo è il controllo
// che vale anche quando il modello non ubbidisce. Cosa diventano:
// - intervalli di numeri (22 e 26 con un trattino medio) → 22-26, oppure
//   "tra 22 e 26", "dalle 9 alle 18" quando la frase comincia già così
// - parole unite senza spazi da un trattino medio (Milano e Roma) → Milano-Roma
// - inciso tra due trattini → virgole, o parentesi se dentro ha già una virgola
// - trattino singolo → punto se dopo comincia una frase nuova, altrimenti virgola
// I trattini corti dei nomi composti (e-commerce, back-end) non si toccano.

const LUNGHI = '\\u2012-\\u2015'; // figure dash, en dash, em dash, barra orizzontale
const HA_LUNGHI = new RegExp(`[${LUNGHI}]`);
// Il modello a volte aggira il divieto con " -- " o con " - " usato come pausa.
const FINTI = /\s-{2,3}\s|[\p{L}\d,;:.!?)»"”]\s-\s\p{Ll}/u;

const LETTERA = '\\p{L}';
const UNITA = '(?:\\s?(?:%|€|[kK](?:\\s?€)?)(?![\\p{L}]))?';

// Inizi che da soli reggono una frase nuova: qui il trattino vale un punto.
const FRASE_NUOVA = /^(?:ti|hai|sei|tu|vuoi|puoi|cerchi|questo|questa|queste|questi|c'è|c’è|ci sono|non (?:è|sei|hai|sono|ti|c'è|c’è|serve|vuoi|puoi))(?=\s)/iu;
// Questi reggono una frase nuova solo se prima c'è già una frase completa.
const FRASE_PROBABILE = /^(?:è (?:il|la|lo|un|una|uno|quello|quella|qui|lì|così)|è l['’]\p{L}+|lo (?:hai|ha|fai))(?=\s)/iu;
// Se la frase è partita con una subordinata, il punto la lascerebbe a metà. Dopo
// una virgola, però, la principale c'è già.
const SUBORDINATA = /^(?:quando|se|dove|mentre|anche se|appena|siccome|dato|visto|poiché|chi|quello che|quella che|ciò che)(?=\s)/iu;
const COMPLEMENTO = /^(?:dopo|prima|più|per|con|senza)(?=\s)/iu;

// Legami che proseguono la frase: dopo questi basta la virgola.
const LEGAME = /^(?:e|ed|ma|o|oppure|né|che|cioè|ovvero|come|con|per|senza|di|del|della|da|dal|in|nel|nella|a|al|alla|tra|fra|su|anche|persino|perfino|mai|spesso|soprattutto|perché|mentre|quando|dove|se|solo|tranne|magari|purché|più|meno|non)(?=[\s,])/iu;
// Verbi comuni nei report: se ce n'è uno prima di un "che" o di un "come", la
// parte dopo il trattino è una frase completa e merita il punto.
const VERBI = new Set(('è sono sei hai ha hanno ti si ci c\'è viene vengono serve servono vale valgono conta contano resta restano torna tornano passa passano comincia cominci '
  + 'fai fa fanno dai dà vuoi puoi può possono vai va vanno sai cerchi senti trovi scegli succede diventa piace piacciono capita capisci guardi ascolti decidi '
  + 'parti chiedi preferisci lavori vedi pensi tieni metti lasci porti prendi parli scrivi costruisci passeresti lavoreresti potresti dovresti avresti saresti').split(' '));
const haVerbo = (s) => s.split(/[\s,;]+/u).some((x) => VERBI.has(x) || /\p{L}(?:rai|resti|rebbe|rebbero|ranno)$/u.test(x));
const reggeDaSola = (s) => {
  if (LEGAME.test(s) || (s.match(/[\p{L}\d]+/gu) || []).length < 4) return false;
  const inizio = s.toLowerCase().replace(/’/gu, '\'').split(/\s(?:che|cui|come|quando|dove|se|perché)\s/u)[0];
  return haVerbo(inizio);
};
const aMeta = (s) => !s.includes(',') && (SUBORDINATA.test(s) || (COMPLEMENTO.test(s) && !haVerbo(s.toLowerCase())));

const parole = (s) => (s.match(/[\p{L}\d]+/gu) || []).length;
const maiuscola = (s) => s.replace(/\p{L}/u, (c) => c.toUpperCase());

function unTrattino(prima, dopo) {
  const sx = prima.replace(/\s+$/u, '');
  const dx = dopo.replace(/^\s+/u, '');
  if (!sx || !dx) return sx + dx;
  if (/^[,;:.!?)\]»”]/u.test(dx)) return sx + dx;          // il trattino era di troppo
  if (/[,;:(\[«“]$/u.test(sx)) return /[(\[«“]$/u.test(sx) ? sx + dx : `${sx} ${dx}`;
  if (/[.!?…]$/u.test(sx)) return `${sx} ${maiuscola(dx)}`;

  const frase = sx.split(/[.!?…]\s+|\n/u).pop();
  const resto = dx.split(/[.!?…](?:\s|$)|\n/u)[0];
  const parentesiAperta = (frase.match(/[(\[«“]/gu) || []).length > (frase.match(/[)\]»”]/gu) || []).length;
  const nuova = FRASE_NUOVA.test(dx) || (FRASE_PROBABILE.test(dx) && parole(frase) >= 6) || reggeDaSola(resto) || (/^\p{Lu}\p{Ll}/u.test(dx) && parole(resto) >= 5);
  if (nuova && !parentesiAperta && !aMeta(frase.trim()) && parole(frase) >= 3 && parole(resto) >= 3) {
    return `${sx}. ${maiuscola(dx)}`;
  }
  return `${sx}, ${dx}`;
}

export function pulisciTesto(testo) {
  if (typeof testo !== 'string' || !(HA_LUNGHI.test(testo) || FINTI.test(testo))) return testo;
  let s = testo.replace(/(\s)-{2,3}(?=\s)/gu, '$1\u2014')
    .replace(/([\p{L}\d,;:.!?)»"”]\s)-(?=\s\p{Ll})/gu, '$1\u2014');

  // "tra 22–26 anni" → "tra 22 e 26 anni"; "dalle 9:00–18:00" → "dalle 9:00 alle 18:00".
  const NUM = `\\d[\\d.,:]*${UNITA}`;
  s = s.replace(new RegExp(`(^|[^\\p{L}])(tra|fra)( i)? (${NUM})\\s?[${LUNGHI}]\\s?(?=\\d)`, 'giu'), (_, q, p, i = '', a) => `${q}${p}${i} ${a} e${i} `);
  s = s.replace(new RegExp(`(^|[^\\p{L}])(dalle|dal|da) (${NUM})\\s?[${LUNGHI}]\\s?(?=\\d)`, 'giu'), (_, q, p, a) => `${q}${p} ${a} ${{ dalle: 'alle', dal: 'al', da: 'a' }[p.toLowerCase()]} `);
  // Intervalli: "22–26", "25.000 – 30.000 €", "9:00–18:00", "€25k–€35k".
  // Con gli spazi vale solo il trattino medio: "nel 2019 — 3 anni dopo" è un inciso.
  s = s.replace(new RegExp(`(\\d${UNITA})(?:[${LUNGHI}]|\\s?\\u2013\\s?)(?=(?:€\\s?)?\\d)`, 'gu'), '$1-');
  // Numeri negativi scritti col trattino medio.
  s = s.replace(/(^|[\s(])[\u2012\u2013](?=\d)/gu, '$1-');
  // Parole unite: "Milano–Roma", "costi–benefici".
  s = s.replace(new RegExp(`(${LETTERA})[\\u2012\\u2013](?=${LETTERA})`, 'gu'), '$1-');
  // Trattino usato come pallino o come battuta a inizio riga.
  s = s.replace(new RegExp(`^([ \\t]*)[${LUNGHI}][ \\t]*`, 'gmu'), (tutto, spazi, pos, intero) => (intero.includes('\n') ? `${spazi}- ` : spazi));

  // Inciso tra due trattini, nella stessa frase.
  s = s.replace(
    new RegExp(`[ \\t]*[${LUNGHI}][ \\t]*([^${LUNGHI}.!?;:\\n()]{2,140}[!?]?)[ \\t]*[${LUNGHI}][ \\t]*([,;:.!?)]|["»”](?=[\\s,;:.!?)]|$)|$|)`, 'gu'),
    (tutto, dentro, segno, pos, intero) => {
      const x = dentro.trim();
      const fine = pos + tutto.length === intero.length;
      const prima = intero.slice(0, pos);
      if (/[,!?]/u.test(x)) return ` (${x})${segno || (fine ? '' : ' ')}`;
      const apre = /[,;:(]$/u.test(prima) ? ' ' : ', ';
      return `${apre}${x}${segno || (fine ? '' : ', ')}`;
    },
  );

  // Trattini rimasti, uno alla volta.
  for (let i = s.search(HA_LUNGHI); i !== -1; i = s.search(HA_LUNGHI)) {
    s = unTrattino(s.slice(0, i), s.slice(i + 1));
  }
  return s.replace(/ +([,;.])(?=\s|$)/gu, '$1').replace(/,\s*,/gu, ',').trimEnd();
}

// Pulisce tutte le stringhe di un oggetto (report, domanda, scheda...). Le
// chiavi non si toccano: "Creatività" e simili servono al codice.
export function pulisciDati(v) {
  if (typeof v === 'string') return pulisciTesto(v);
  if (Array.isArray(v)) return v.map(pulisciDati);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pulisciDati(x)]));
  return v;
}

// Risposta dell'AI ancora in formato JSON. Se il JSON è rovinato si puliscono
// le singole stringhe, senza toccare la struttura: ci prova poi il browser.
export function pulisciJson(testo) {
  try {
    return JSON.stringify(pulisciDati(JSON.parse(testo)));
  } catch {
    return String(testo).replace(/"(?:[^"\\]|\\.)*"/gsu, (s) => `"${pulisciTesto(s.slice(1, -1))}"`);
  }
}
