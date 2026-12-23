// RoleFit, il match tra un ruolo descritto da un responsabile e i profili di chi
// ha fatto il test. Regole fisse, senza AI: stesse risposte, stesso ordine.
//
// Niente DOM e niente rete: lo usano la pagina del report, la simulazione
// (tests/matching) e, quando le aziende saranno verificate, il server.
//
// PRIVACY. Chi entra nel confronto lo decide ammesso(), cosa esce lo decide
// anonimo(): è un elenco di campi permessi, quindi un dato aggiunto per errore a
// un profilo (nome, email, CV) non arriva mai all'azienda. Età, genere, nome,
// città e foto non entrano nel calcolo perché non sono nemmeno previsti qui.
import { AXES, MOMENTI, MOMENTI_LAVORO } from './v2-items.js';
import { matchScore } from './v2-engine.js';
import { creaCoerenza, ruoliDalTitolo } from './ruoli-funzioni.js';
import { LIVELLI, INDISPENSABILI, ALLARMI, DOMANDE, DOMANDA_AFFIDABILITA } from './azienda-items.js';

export const VERSIONE_MATCH = 1;
export const VERSIONE_CONSENSO = 1;

// ─── PROFILO ───────────────────────────────────────────────────
// Dal risultato vero del test (computeResult in v2-engine.js) al profilo che
// entra nel confronto. Vale per le persone simulate e varrà per quelle vere.
//   origine: 'simulato' | 'utente'
//   consenso: { match: true, versione, il } dato dalla persona per questo uso
//   verificato: l'account è di una persona vera (email confermata)
//   livello: dichiarato dalla persona; oggi il test non lo chiede, quindi si
//            ricava un intervallo dal momento professionale.
const LIVELLO_N = Object.fromEntries(LIVELLI.map((l, i) => [l.id, i]));
const LIVELLO_DA_MOMENTO = { studio: [0, 0], neolaureato: [0, 0], incerto: [0, 1], anni: [1, 3], conferma: [1, 3], cambio: [0, 2] };

export function profiloDaRisultato({ codice, risultato, contesto = {}, origine = 'utente', consenso = null, verificato = false, livello = null }) {
  const momento = MOMENTI.some((m) => m.id === contesto.momento) ? contesto.momento : null;
  return {
    v: VERSIONE_MATCH,
    codice,
    origine,
    consenso: consenso ? { match: consenso.match === true, versione: consenso.versione, il: consenso.il || null } : null,
    verificato: verificato === true,
    assi: Object.fromEntries(AXES.map((k) => [k, risultato.assi[k] ?? null])),
    confidenza: Object.fromEntries(AXES.map((k) => [k, risultato.assi_confidenza?.[k] || 'bassa'])),
    attenzione: risultato.qualita?.livello === 'attenzione',
    ruoli: (risultato.candidati || risultato.ruoli || []).slice(0, 10).map(({ id, nome }) => ({ id, nome })),
    livello: Object.hasOwn(LIVELLO_N, livello || '') ? [LIVELLO_N[livello], LIVELLO_N[livello]] : LIVELLO_DA_MOMENTO[momento] || [0, 3],
    livelloDichiarato: Object.hasOwn(LIVELLO_N, livello || ''),
    lavora: momento ? MOMENTI_LAVORO.includes(momento) : null,
  };
}

// Un profilo simulato si può sempre mostrare. Uno vero solo se la persona ha
// detto sì a questo uso, l'account è verificato e anche l'azienda lo è.
export function ammesso(p, { aziendaVerificata = false } = {}) {
  if (p?.origine === 'simulato') return true;
  return p?.origine === 'utente' && aziendaVerificata === true && p.verificato === true
    && p.consenso?.match === true && p.consenso.versione === VERSIONE_CONSENSO;
}
// Nome e contatti: solo quando si sono scelti a vicenda, come in un incontro.
export const contattiSvelabili = (p, { aziendaVerificata, interesseAzienda, interessePersona } = {}) => p?.origine === 'utente'
  && ammesso(p, { aziendaVerificata }) && interesseAzienda === true && interessePersona === true;

const testoLivello = ([a, b]) => (a === b ? LIVELLI[a].testo : b === 1 ? 'Esperienza da poco avviata' : a >= 1 ? 'Con esperienza' : 'Livello da chiedere');
export function anonimo(p) {
  return {
    codice: p.codice,
    simulato: p.origine === 'simulato',
    livello: testoLivello(p.livello),
    assi: { ...p.assi },
    ruoli: p.ruoli.slice(0, 3).map((r) => r.nome),
  };
}

// ─── CONFRONTO ─────────────────────────────────────────────────
export const PESI = { dimensioni: 0.5, mestiere: 0.3, livello: 0.1, fermi: 0.1 };
export const FASCE_MATCH = [
  { id: 'forte', testo: 'match forte', da: 85 },
  { id: 'buono', testo: 'buon match', da: 76 },
  { id: 'debole', testo: 'da valutare', da: 0 },
];
const IND = Object.fromEntries(INDISPENSABILI.map((x) => [x.id, x]));
const ALL = Object.fromEntries(ALLARMI.map((x) => [x.id, x]));
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// Quello che serve della ricerca, letto dal report (creaReport in azienda-engine.js).
export function ricercaDaReport(report) {
  if (!report?.ricerca || !Array.isArray(report.dimensioni)) return null;
  const { funzione, livello, indispensabili, allarmi } = report.ricerca;
  return {
    titolo: report.contesto.ruolo, funzione, livello, indispensabili, allarmi,
    assi: report.assi,
    dimensioni: report.dimensioni,
    giaChieste: new Set((report.domande || []).map((d) => d.domanda)),
  };
}

function punteggi(r, p, coerenza) {
  const conf = Object.fromEntries(r.dimensioni.map((d) => [d.asse, d.sicurezza]));
  // La stessa formula persona-ruolo del test, con il profilo chiesto dall'azienda
  // al posto di un ruolo del catalogo. Conta meno dove una delle due misure è incerta.
  const ordine = ['bassa', 'media', 'alta'];
  const sicura = Object.fromEntries(AXES.map((k) => [k, ordine[Math.min(ordine.indexOf(conf[k]), ordine.indexOf(p.confidenza[k]) + 1)] || 'bassa']));
  const dimensioni = matchScore(p.assi, sicura, { assi: AXES.map((k) => r.assi[k]) });

  // I ruoli usciti dal test della persona parlano dello stesso lavoro?
  const vicini = coerenza ? p.ruoli.map((x, i) => ({ ...x, c: coerenza(x.id) * (1 - 0.04 * i) })) : [];
  const migliore = [...vicini].sort((x, y) => y.c - x.c)[0] || null;
  const mestiere = vicini.length ? 100 * (0.6 * migliore.c + 0.4 * media(vicini.slice(0, 3).map((x) => x.c))) : null;

  const [a, b] = p.livello;
  const l = LIVELLO_N[r.livello];
  const passi = l < a ? a - l : l > b ? l - b : 0;
  // Livello incerto = media dei casi possibili. Dare il voto pieno a chi "potrebbe"
  // andare bene premiava chi ha esperienza e nascondeva chi comincia.
  const casi = Array.from({ length: b - a + 1 }, (_, i) => Math.max(0, 100 - 40 * Math.abs(l - a - i)));
  const livello = media(casi);

  const misurabili = r.indispensabili.map((id) => IND[id]).filter((x) => x?.asse);
  const voti = misurabili.map((x) => Math.max(0, Math.min(100, (p.assi[x.asse] - 30) * 3)));
  const scattati = r.allarmi.map((id) => ALL[id]).filter((x) => x?.asse && p.assi[x.asse] < 42);
  const fermi = voti.length || scattati.length ? Math.max(0, (voti.length ? media(voti) : 80) - 30 * scattati.length) : null;

  // Un pezzo che non si può misurare non conta né a favore né contro.
  const pezzi = { dimensioni, mestiere, livello, fermi };
  let somma = 0;
  let pesi = 0;
  for (const [k, w] of Object.entries(PESI)) if (pezzi[k] !== null) { somma += w * pezzi[k]; pesi += w; }
  return { ...pezzi, totale: somma / pesi, migliore, passi: l < a ? -passi : passi, scattati };
}

function fascia(voto, s, r, p) {
  // Il voto alto non basta: con un punto fermo scoperto o un altro mestiere non è un match forte.
  const scoperto = r.indispensabili.some((id) => IND[id]?.asse && p.assi[IND[id].asse] < 45);
  const max = scoperto || s.scattati.length || Math.abs(s.passi) >= 2 || (s.mestiere !== null && s.mestiere < 45) ? 1 : 0;
  return FASCE_MATCH[Math.max(max, FASCE_MATCH.findIndex((f) => voto >= f.da))];
}

const minuscola = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const unisci = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`);

// Le ragioni nascono dagli stessi numeri del voto: niente frasi generiche.
function spiega(r, p, s) {
  const molto = r.dimensioni.filter((d) => d.importanza === 'molto');
  const guida = molto.length ? molto : r.dimensioni.slice(0, 2);
  const v = (k) => p.assi[k];
  // Pochi punti di scarto non sono un dubbio: le due misure non sono così precise.
  const vicino = (d) => v(d.asse) >= 70 || (v(d.asse) >= 55 && v(d.asse) >= d.livello - 10);
  const forti = guida.filter(vicino).sort((x, y) => v(y.asse) - v(x.asse));
  const forza = [];
  const dubbi = [];
  const dadubbio = [];

  const perche = [];
  if (forti.length) {
    const d = forti.find((x) => x.segnali?.length) || forti[0];
    perche.push(d.segnali?.length
      ? `${d.segnali[0]}: nel test di questa persona ${d.asse} è ${v(d.asse)} su 100.`
      : `Cercate soprattutto ${d.asse}: nel test di questa persona è ${v(d.asse)} su 100.`);
  } else perche.push(`Il profilo nel complesso somiglia a quello che cercate, ma su ${unisci(guida.map((d) => d.asse))} è più basso.`);
  if (s.mestiere !== null) {
    perche.push(s.migliore.c >= 0.65
      ? `Tra i ruoli più adatti a questa persona c'è ${s.migliore.nome}, un lavoro vicino a quello che descrivete.`
      : `I ruoli più adatti a questa persona sono però di un altro campo: ${unisci(p.ruoli.slice(0, 2).map((x) => x.nome))}.`);
  }

  forti.forEach((d) => forza.push(`${d.asse} ${v(d.asse)} su 100, voi chiedete circa ${d.livello}.`));
  r.indispensabili.map((id) => IND[id]).filter((x) => x?.asse && v(x.asse) >= 58).forEach((x) => forza.push(`Un vostro indispensabile, «${minuscola(x.testo)}», ha un segnale a favore: ${x.asse} è ${v(x.asse)}.`));
  if (s.passi === 0 && p.livello[1] - p.livello[0] <= 1) forza.push(`Il livello torna: ${minuscola(testoLivello(p.livello))}.`);

  const visti = new Set();
  r.indispensabili.map((id) => IND[id]).filter((x) => x?.asse && v(x.asse) < 50).forEach((x) => { visti.add(x.asse); dadubbio.push(x.asse); dubbi.push(`Un vostro indispensabile è da verificare, «${minuscola(x.testo)}»: ${x.asse} è ${v(x.asse)} su 100.`); });
  s.scattati.filter((x) => !visti.has(x.asse)).forEach((x) => { visti.add(x.asse); dadubbio.push(x.asse); dubbi.push(`Controllate il vostro allarme «${minuscola(x.testo)}»: ${x.asse} è ${v(x.asse)} su 100.`); });
  guida.filter((d) => !vicino(d) && !visti.has(d.asse)).forEach((d) => { visti.add(d.asse); dadubbio.push(d.asse); dubbi.push(`${d.asse} è ${v(d.asse)} su 100, voi chiedete circa ${d.livello}.`); });
  if (s.mestiere !== null && s.migliore.c < 0.65) dubbi.push('Lavora in modo simile a quello che cercate, ma non è detto che questo mestiere le interessi: chiedetelo per primo.');
  if (s.passi > 0) dubbi.push('Potrebbe avere meno esperienza di quella che chiedete.');
  if (s.passi < 0) dubbi.push('Ha già esperienza: il ruolo potrebbe starle stretto.');
  if (p.attenzione) dubbi.push('Ha risposto al test molto in fretta o in modo uniforme: i suoi numeri valgono meno.');
  if (!dubbi.length) dubbi.push('I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare.');

  // Prima le domande sui dubbi, poi l'affidabilità se l'avete chiesta, poi le conferme.
  const domande = [];
  const chiedi = (q, su) => { if (q && domande.length < 3 && !domande.some((x) => x.domanda === q.d)) domande.push({ domanda: q.d, ascolta: q.ascolta, su }); };
  const una = (k) => DOMANDE[k].find((q) => !r.giaChieste?.has(q.d)) || DOMANDE[k][1];
  dadubbio.slice(0, 2).forEach((k) => chiedi(una(k), `un dubbio su ${k}`));
  if ([...r.indispensabili.map((id) => IND[id]), ...r.allarmi.map((id) => ALL[id])].some((x) => x && !x.asse)) chiedi(DOMANDA_AFFIDABILITA, 'un vostro punto fermo che il test non misura');
  guida.forEach((d) => { if (domande.length < 2) chiedi(una(d.asse), `la conferma di ${d.asse}`); });
  return { perche: perche.join(' '), forza: forza.slice(0, 3), dubbi: dubbi.slice(0, 3), domande };
}

// Lavori per cui la legge chiede un titolo o un'abilitazione: il test non li conosce.
const ABILITATI = ['medico', 'infermiere', 'psicologo', 'fisioterapista', 'farmacista', 'assistente-sociale', 'nutrizionista', 'avvocato', 'commercialista', 'architetto', 'insegnante', 'educatore', 'agronomo', 'elettricista', 'auditor', 'attuario', 'pilota-droni', 'consulente-finanziario'];

// La ricerca intera: chi può entrare, in che ordine, e perché. Escono solo
// profili anonimi. `quanti` = quante schede spiegate restituire.
export function cercaMatch(ricerca, profili, { aziendaVerificata = false, quanti = 5 } = {}) {
  const coerenza = creaCoerenza(ricerca);
  const dentro = profili.filter((p) => ammesso(p, { aziendaVerificata }));
  const ordine = dentro.map((p) => ({ p, s: punteggi(ricerca, p, coerenza) }))
    .sort((x, y) => y.s.totale - x.s.totale || (x.p.codice < y.p.codice ? -1 : 1));
  const match = ordine.slice(0, quanti).map(({ p, s }, i) => {
    const voto = Math.max(1, Math.min(95, Math.round(s.totale)));
    return { posizione: i + 1, voto, fascia: fascia(voto, s, ricerca, p), profilo: anonimo(p), ...spiega(ricerca, p, s) };
  });
  return { v: VERSIONE_MATCH, confrontati: dentro.length, simulati: dentro.filter((p) => p.origine === 'simulato').length, mestiereNoto: !!coerenza, abilitazione: ABILITATI.some((id) => ruoliDalTitolo(ricerca.titolo).has(id)), match };
}
