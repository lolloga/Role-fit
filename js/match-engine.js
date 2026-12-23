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
import { matchScore, confermaPulita, STRETCH } from './v2-engine.js';
import { ROLES } from './v2-roles.js';
import { creaCoerenza, campoCoerente, campiDi, ruoliDalTitolo } from './ruoli-funzioni.js';
import { LIVELLI, SETTORI, INDISPENSABILI, ALLARMI, DOMANDE, DOMANDA_AFFIDABILITA, DOMANDA_PIU_ESPERIENZA } from './azienda-items.js';

export const VERSIONE_MATCH = 4; // 4: la somiglianza si misura con lo stesso metro per ogni profilo cercato
export const VERSIONE_CONSENSO = 1;

// ─── PROFILO ───────────────────────────────────────────────────
// Dal risultato vero del test (computeResult in v2-engine.js) al profilo che
// entra nel confronto. Vale per le persone simulate e varrà per quelle vere.
//   origine: 'simulato' | 'utente'
//   consenso: { match: true, versione, il } dato dalla persona per questo uso
//   verificato: l'account è di una persona vera (email confermata)
//   livello: dichiarato dalla persona (contesto.livello). Se manca, si ricava un
//            intervallo dal momento professionale. Non si alza mai: se quello che
//            dichiara non torna con il momento, resta un intervallo da chiarire.
const LIVELLO_N = Object.fromEntries(LIVELLI.map((l, i) => [l.id, i]));
const LIVELLO_DA_MOMENTO = { studio: [0, 0], neolaureato: [0, 0], incerto: [0, 1], anni: [1, 3], conferma: [1, 3], cambio: [0, 2] };
const NOME = Object.fromEntries(ROLES.map((r) => [r.id, r.nome]));
const SETTORE_DI = Object.fromEntries(SETTORI.map((s) => [s.testo, s.id]));

function leggiLivello(momento, livello) {
  const [a, b] = LIVELLO_DA_MOMENTO[momento] || [0, 3];
  const n = Object.hasOwn(LIVELLO_N, livello || '') ? LIVELLO_N[livello] : null;
  if (n === null) return { livello: [a, b], livelloDichiarato: false, stona: false };
  // Chi cambia strada porta con sé l'esperienza solo in parte.
  if (momento === 'cambio') return { livello: [Math.max(0, n - 1), n], livelloDichiarato: true, stona: false };
  if (n >= a && n <= b) return { livello: [n, n], livelloDichiarato: true, stona: false };
  return { livello: n > b ? [b, n] : [n, a], livelloDichiarato: true, stona: true };
}

export function profiloDaRisultato({ codice, risultato, contesto = {}, origine = 'utente', consenso = null, verificato = false }) {
  const momento = MOMENTI.some((m) => m.id === contesto.momento) ? contesto.momento : null;
  const { livello, livelloDichiarato, stona } = leggiLivello(momento, contesto.livello);
  const conferma = confermaPulita(contesto.conferma);
  // Campo e lavoro insieme valgono solo se il lavoro sta in quel campo: altrimenti conta il lavoro.
  if (conferma?.ruolo && conferma.campo && !campiDi(conferma.ruolo).includes(conferma.campo)) conferma.campo = null;
  const ruoli = (risultato.candidati || risultato.ruoli || []).slice(0, 10).map(({ id, nome }) => ({ id, nome }));
  // Il campo scelto a mano non c'entra con nessuno dei tre ruoli usciti dal test.
  const altroCampo = !!conferma?.campo && !ruoli.slice(0, 3).some((x) => campiDi(x.id).includes(conferma.campo));
  return {
    v: VERSIONE_MATCH,
    codice,
    origine,
    consenso: consenso ? { match: consenso.match === true, versione: consenso.versione, il: consenso.il || null } : null,
    verificato: verificato === true,
    assi: Object.fromEntries(AXES.map((k) => [k, risultato.assi[k] ?? null])),
    // Su una dimensione che la persona non riconosce il numero resta, la fiducia no.
    confidenza: Object.fromEntries(AXES.map((k) => [k, conferma?.dubbi.includes(k) ? 'bassa' : risultato.assi_confidenza?.[k] || 'bassa'])),
    attenzione: risultato.qualita?.livello === 'attenzione',
    ruoli,
    livello,
    livelloDichiarato,
    settori: (contesto.mondi || []).map((m) => SETTORE_DI[m]).filter(Boolean),
    conferma,
    contraddizioni: [stona && 'livello-momento', altroCampo && 'campo-ruoli'].filter(Boolean),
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
    livello: `${testoLivello(p.livello)}${p.livelloDichiarato ? ' (lo dice la persona)' : ''}`,
    assi: { ...p.assi },
    ruoli: p.ruoli.slice(0, 3).map((r) => r.nome),
  };
}

// ─── CONFRONTO ─────────────────────────────────────────────────
// Due numeri diversi, che non si mescolano mai:
//   voto        la COMPATIBILITÀ: quanto si somigliano le due descrizioni
//   confidenza  quanto ci fidiamo di quel voto, con quello che sappiamo
// Regole e soglie sono spiegate in docs/MODELLO-FIDUCIA.md.
export const PESI = { dimensioni: 0.5, mestiere: 0.3, livello: 0.1, fermi: 0.1 };
export const PESI_CONFIDENZA = { completezza: 0.4, coerenza: 0.25, indispensabili: 0.2, margine: 0.15 };
// Scelte sui semi di sviluppo della simulazione (0-11 e 100-103) con due regole
// decise prima: almeno 8 match forti su 10 giusti, almeno 5 proposte su 10 giuste.
export const SOGLIE = {
  forte: 88,           // voto minimo per un match forte
  valutare: 74,        // sotto, il profilo non si propone
  confidenza: 75,      // sotto, nessun match forte
  indispensabile: 55,  // valore minimo della dimensione di ogni indispensabile
  mestiere: 60,        // quanto il lavoro deve essere lo stesso
  allarme: 42,
};
// Il livello non è simmetrico. Con MENO esperienza del richiesto i dubbi sono due:
// se la persona sa già farlo e se le interessa. Con PIÙ esperienza ne resta uno,
// se le interessa: ogni gradino pesa la metà. A due gradini o più non si dice mai
// «match forte» a chi ne ha meno; a chi ne ha più solo se ha detto che quel lavoro
// le interessa. Vale per chiunque: qui l'età non c'è.
export const LIVELLO = { sotto: 40, sopra: 20, salto: 2 };
const INTERESSE = 0.65; // da qui in su il lavoro che la persona ha indicato è questo
export const FASCE_MATCH = [
  { id: 'forte', testo: 'match forte' },
  { id: 'valutare', testo: 'da valutare' },
  { id: 'fuori', testo: 'non proposto' },
];
const FASCIA = Object.fromEntries(FASCE_MATCH.map((f) => [f.id, f]));
export const FASCE_CONFIDENZA = [
  { id: 'alta', testo: 'alta', da: 75 },
  { id: 'media', testo: 'media', da: 65 },
  { id: 'bassa', testo: 'bassa', da: 0 },
];
const IND = Object.fromEntries(INDISPENSABILI.map((x) => [x.id, x]));
const ALL = Object.fromEntries(ALLARMI.map((x) => [x.id, x]));
const media = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const tra = (x, a, b) => Math.max(a, Math.min(b, x));

// Quello che serve della ricerca, letto dal report (creaReport in azienda-engine.js).
export function ricercaDaReport(report) {
  if (!report?.ricerca || !Array.isArray(report.dimensioni)) return null;
  const { funzione, settore = null, livello, compila = null, indispensabili, allarmi, contraddizioni = [], veloci = false, confermato = false } = report.ricerca;
  return {
    titolo: report.contesto.ruolo, funzione, settore, livello, compila, indispensabili, allarmi, contraddizioni, veloci, confermato,
    assi: report.assi,
    dimensioni: report.dimensioni,
    giaChieste: new Set((report.domande || []).map((d) => d.domanda)),
  };
}

// Lo stesso lavoro? Due prove: i ruoli usciti dal test e, se c'è, quello che la
// persona ha confermato. La conferma pesa di più, ma resta un interesse
// dichiarato: non diventa mai un'esperienza o un titolo.
function votoMestiere(r, p, coerenza) {
  const vicini = coerenza ? p.ruoli.map((x, i) => ({ ...x, c: coerenza(x.id) * (1 - 0.04 * i) })) : [];
  const migliore = [...vicini].sort((x, y) => y.c - x.c)[0] || null;
  if (!migliore) return { mestiere: null, migliore: null, detto: null };
  const dalTest = 0.6 * migliore.c + 0.4 * media(vicini.slice(0, 3).map((x) => x.c));
  const { ruolo, campo } = p.conferma || {};
  const detto = ruolo ? coerenza(ruolo) : campo ? campoCoerente(campo, r.funzione, r.titolo) : null;
  // Un campo è più largo di un mestiere: stesso campo vale 0,8, non 1.
  const peso = ruolo ? detto : detto === null ? null : detto * 0.8;
  return { mestiere: 100 * (peso === null ? dalTest : 0.6 * peso + 0.4 * dalTest), migliore, detto };
}

// ─── LO STESSO METRO PER OGNI RICERCA ──────────────────────────
// matchScore guarda anche la FORMA del profilo. Su un profilo con picchi netti
// (molto Metodo, poca Creatività) la forma resta riconoscibile anche quando la
// persona è lontana; su un profilo più equilibrato bastano pochi punti di
// incertezza per confonderla. Così la stessa distanza prendeva voti diversi a
// seconda di che cosa si cercava. Qui si calcola quanto prenderebbe, su QUESTO
// profilo, chi dista METRO punti su ogni dimensione, e si riporta alla media di
// tutto il catalogo. Dipende solo dai sette numeri chiesti: niente funzione,
// titolo o settore. Vale in tutte e due le direzioni.
export const METRO = 20;
const SEGNI = Array.from({ length: 16 }, (_, i) => {
  const [a, b, c] = [1, 2, 4].map((n) => (i & n ? 1 : -1));
  return [a, b, c, a * b, a * c, b * c, a * b * c].map((x) => (i & 8 ? -x : x)); // ogni dimensione metà in più, metà in meno
});
const TUTTE_SICURE = Object.fromEntries(AXES.map((k) => [k, 'alta']));
const aDistanza = (assi) => media(SEGNI.map((segni) => matchScore(
  Object.fromEntries(AXES.map((k, i) => [k, tra(50 + (assi[i] - 50) / STRETCH + segni[i] * METRO, 0, 100)])), TUTTE_SICURE, { assi })));
let medioCatalogo = null;
export function correzioneMetro(assi) {
  medioCatalogo ??= media(ROLES.map((r) => aDistanza(r.assi)));
  return medioCatalogo / aDistanza(assi);
}

// scarto > 0: la persona ha meno esperienza di quella richiesta; < 0: ne ha di più.
const costoLivello = (scarto) => Math.max(0, 100 - (scarto > 0 ? LIVELLO.sotto * scarto : -LIVELLO.sopra * scarto));

function punteggi(r, p, coerenza, metro) {
  const conf = Object.fromEntries(r.dimensioni.map((d) => [d.asse, d.sicurezza]));
  // La stessa formula persona-ruolo del test, con il profilo chiesto dall'azienda
  // al posto di un ruolo del catalogo. Conta meno dove una delle due misure è incerta.
  const ordine = ['bassa', 'media', 'alta'];
  const sicura = Object.fromEntries(AXES.map((k) => [k, ordine[Math.min(ordine.indexOf(conf[k]), ordine.indexOf(p.confidenza[k]) + 1)] || 'bassa']));
  const dimensioni = tra(metro * matchScore(p.assi, sicura, { assi: AXES.map((k) => r.assi[k]) }), 0, 100);
  const { mestiere, migliore, detto } = votoMestiere(r, p, coerenza);

  const [a, b] = p.livello;
  const l = LIVELLO_N[r.livello];
  const passi = l < a ? a - l : l > b ? l - b : 0;
  // Livello incerto = media dei casi possibili. Dare il voto pieno a chi "potrebbe"
  // andare bene premiava chi ha esperienza e nascondeva chi comincia.
  const livello = media(Array.from({ length: b - a + 1 }, (_, i) => costoLivello(l - a - i)));

  const misurabili = r.indispensabili.map((id) => IND[id]).filter((x) => x?.asse);
  const voti = misurabili.map((x) => tra((p.assi[x.asse] - 30) * 3, 0, 100));
  const scattati = r.allarmi.map((id) => ALL[id]).filter((x) => x?.asse && p.assi[x.asse] < SOGLIE.allarme);
  const fermi = voti.length || scattati.length ? Math.max(0, (voti.length ? media(voti) : 80) - 30 * scattati.length) : null;

  // Un pezzo che non si può misurare non conta né a favore né contro.
  const pezzi = { dimensioni, mestiere, livello, fermi };
  let somma = 0;
  let pesi = 0;
  for (const [k, w] of Object.entries(PESI)) if (pezzi[k] !== null) { somma += w * pezzi[k]; pesi += w; }
  const totale = pesi ? somma / pesi : 0;
  return { ...pezzi, totale, voto: tra(Math.round(totale), 1, 95), migliore, detto, passi: l < a ? -passi : passi, scattati, misurabili };
}

// ─── CONFIDENZA ────────────────────────────────────────────────
// Quanto è sicura una misura, e quanto conosce il lavoro chi ha compilato.
const SICURA = { alta: 1, media: 0.7, bassa: 0.2 };
const CHI_COMPILA = { responsabile: 1, titolare: 0.8, hr: 0.6 };
export function confidenzaMatch(r, p, s) {
  const c = p.conferma || {};
  const motivi = [];
  const meno = (testo) => motivi.push({ segno: '-', testo });
  const piu = (testo) => motivi.push({ segno: '+', testo });

  // Quanto sappiamo delle due parti.
  const larghezza = p.livello[1] - p.livello[0];
  const completezza = 100 * media([
    media(AXES.map((k) => SICURA[p.confidenza[k]])),
    media(r.dimensioni.map((d) => SICURA[d.sicurezza])),
    p.livelloDichiarato && !larghezza ? 1 : larghezza ? 0.3 : 0.8,
    s.mestiere === null ? 0 : c.ruolo ? 1 : c.campo ? 0.8 : 0.2,
    { si: 1, parte: 0.6, no: 0.3 }[c.profilo] ?? 0.2,
    CHI_COMPILA[r.compila] ?? 0.5,
  ]);
  if (c.profilo === 'si') piu('La persona ha riletto il suo profilo e si ritrova.');
  if (c.ruolo || c.campo) piu('Ha detto lei quale lavoro sente vicino.');
  if (!c.profilo && !c.ruolo && !c.campo) meno('La persona non ha ancora confermato il suo profilo.');
  if (s.mestiere === null) meno('Dal titolo e dalla funzione non riconosciamo il lavoro che cercate.');
  if (larghezza) meno(p.contraddizioni.includes('livello-momento') ? 'Quello che la persona dice della sua esperienza non torna del tutto.' : 'Il suo livello di esperienza non è chiaro.');

  // Quanto le risposte stanno insieme, da una parte e dall'altra.
  let coerenza = 100;
  if (p.attenzione) { coerenza -= 35; meno('Ha risposto al test molto in fretta o in modo uniforme.'); }
  if (p.contraddizioni.includes('livello-momento')) coerenza -= 25;
  if (p.contraddizioni.includes('campo-ruoli')) { coerenza -= 15; meno('Il campo che sente suo è diverso dai ruoli usciti dal test.'); }
  if (c.profilo === 'no') { coerenza -= 40; meno('La persona non si ritrova nel profilo uscito dal test.'); }
  if (c.profilo === 'parte') { coerenza -= 15; meno('La persona si ritrova solo in parte nel suo profilo.'); }
  const guida = r.dimensioni.filter((d) => d.importanza === 'molto').map((d) => d.asse);
  coerenza -= 10 * (c.dubbi || []).filter((k) => guida.includes(k)).length;
  if (r.contraddizioni.length) {
    coerenza -= Math.min(40, 12 * r.contraddizioni.length);
    meno(r.contraddizioni.length === 1 ? 'Nella vostra descrizione del ruolo c\'è una contraddizione.' : `Nella vostra descrizione del ruolo ci sono ${r.contraddizioni.length} contraddizioni.`);
  }
  if (r.veloci) { coerenza -= 25; meno('Le vostre risposte sono state molto veloci.'); }
  coerenza = Math.max(0, coerenza);

  // Quanto i punti fermi sono provati. Quello che il test non misura non è provato.
  const provato = (x) => {
    if (!x.asse) return 0.4;
    const v = p.assi[x.asse];
    return v >= SOGLIE.indispensabile + 10 && p.confidenza[x.asse] !== 'bassa' ? 1 : v >= SOGLIE.indispensabile ? 0.7 : v >= 45 ? 0.3 : 0;
  };
  const voci = r.indispensabili.map((id) => IND[id]).filter(Boolean);
  const indispensabili = voci.length ? 100 * media(voci.map(provato)) : 50;
  if (voci.length && voci.every((x) => provato(x) === 1)) piu('I vostri indispensabili hanno tutti un segnale chiaro a favore.');
  if (voci.some((x) => !x.asse)) meno('Uno dei vostri indispensabili non si può misurare con un test.');

  // Vicino a una soglia bastano pochi punti di errore per cambiare fascia.
  const distanza = Math.min(Math.abs(s.voto - SOGLIE.forte), Math.abs(s.voto - SOGLIE.valutare));
  const margine = tra(20 + 10 * distanza, 0, 100);
  if (distanza <= 2) meno('Il voto è a un passo dalla soglia: pochi punti cambierebbero la fascia.');

  const pezzi = { completezza, coerenza, indispensabili, margine };
  const valore = Math.round(Object.entries(PESI_CONFIDENZA).reduce((t, [k, w]) => t + w * pezzi[k], 0));
  const f = FASCE_CONFIDENZA.find((x) => valore >= x.da);
  // Prima quello che toglie fiducia: è la parte che serve a chi decide.
  return { valore, fascia: f.id, testo: f.testo, pezzi: Object.fromEntries(Object.entries(pezzi).map(([k, v]) => [k, Math.round(v)])), motivi: [...motivi.filter((x) => x.segno === '-'), ...motivi.filter((x) => x.segno === '+')].slice(0, 4) };
}

// ─── ASTENSIONE ────────────────────────────────────────────────
// Tutto quello che impedisce di dire «match forte». Lista vuota = forte.
function blocchi(r, p, s, conf) {
  const out = [];
  const no = (id, testo) => out.push({ id, testo });
  if (s.mestiere === null) no('mestiere-ignoto', 'non riconosciamo il lavoro che cercate');
  else if (s.mestiere < SOGLIE.mestiere) no('mestiere', 'il suo lavoro sembra un altro');
  if (s.passi >= LIVELLO.salto) no('livello', 'ha molta meno esperienza di quella che chiedete');
  else if (s.passi <= -LIVELLO.salto && !(s.detto >= INTERESSE)) no('livello', 'ha molta più esperienza di quella che chiedete, e non ha detto se questo lavoro le interessa');
  const scoperti = s.misurabili.filter((x) => p.assi[x.asse] < SOGLIE.indispensabile);
  if (scoperti.length) no('indispensabile', scoperti.length === 1 ? `un vostro indispensabile non è provato: «${minuscola(scoperti[0].testo)}»` : `${scoperti.length} vostri indispensabili non sono provati`);
  if (s.scattati.length) no('allarme', `scatta un vostro allarme: «${minuscola(s.scattati[0].testo)}»`);
  if (s.voto < SOGLIE.forte) no('voto', `la compatibilità è ${s.voto}, per un match forte serve ${SOGLIE.forte}`);
  if (conf.valore < SOGLIE.confidenza) no('confidenza', 'sappiamo ancora troppo poco per dirlo con forza');
  return out;
}
const fasciaDi = (s, fermi) => FASCIA[!fermi.length ? 'forte' : s.voto >= SOGLIE.valutare ? 'valutare' : 'fuori'];

const minuscola = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const unisci = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`);

// ─── SPIEGAZIONE ───────────────────────────────────────────────
// Le ragioni nascono dagli stessi numeri del voto: niente frasi generiche. Ogni
// prova dice da dove viene: il test, oppure quello che la persona ha dichiarato.
function spiega(r, p, s) {
  const c = p.conferma || {};
  const molto = r.dimensioni.filter((d) => d.importanza === 'molto');
  const guida = molto.length ? molto : r.dimensioni.slice(0, 2);
  const v = (k) => p.assi[k];
  // Pochi punti di scarto non sono un dubbio: le due misure non sono così precise.
  const vicino = (d) => v(d.asse) >= 70 || (v(d.asse) >= 55 && v(d.asse) >= d.livello - 10);
  const forti = guida.filter(vicino).sort((x, y) => v(y.asse) - v(x.asse));
  const prove = [];
  const dubbi = [];
  const manca = [];
  const dadubbio = [];
  const prova = (testo, fonte = 'test') => prove.push({ testo, fonte });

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

  // Prove. L'interesse dichiarato non diventa mai un'esperienza.
  if (s.detto >= INTERESSE) prova(c.ruolo ? `Sente vicino il lavoro di ${NOME[c.ruolo]}. È un interesse, non un'esperienza che abbiamo controllato.` : 'Il campo in cui si vede è lo stesso del ruolo che cercate.', 'dichiarato');
  if (s.passi === 0 && p.livello[0] === p.livello[1]) prova(`Il livello torna: ${minuscola(testoLivello(p.livello))}.`, 'dichiarato');
  forti.forEach((d) => prova(`${d.asse} ${v(d.asse)} su 100, voi chiedete circa ${d.livello}.`));
  s.misurabili.filter((x) => v(x.asse) >= SOGLIE.indispensabile).forEach((x) => prova(`Un vostro indispensabile, «${minuscola(x.testo)}», ha un segnale a favore: ${x.asse} è ${v(x.asse)}.`));
  if (r.settore && r.settore !== 'altro' && p.settori.includes(r.settore)) prova('Tra i settori che la incuriosiscono c\'è il vostro.', 'dichiarato');

  const visti = new Set();
  const dubita = (k, testo) => { if (!visti.has(k)) { visti.add(k); dadubbio.push(k); dubbi.push(testo); } };
  s.misurabili.filter((x) => v(x.asse) < SOGLIE.indispensabile).forEach((x) => dubita(x.asse, `Un vostro indispensabile non è provato, «${minuscola(x.testo)}»: ${x.asse} è ${v(x.asse)} su 100.`));
  s.scattati.forEach((x) => dubita(x.asse, `Controllate il vostro allarme «${minuscola(x.testo)}»: ${x.asse} è ${v(x.asse)} su 100.`));
  if (c.profilo === 'no') dubbi.push('Questa persona dice di non ritrovarsi nel suo profilo: partite da qui.');
  (c.dubbi || []).filter((k) => guida.some((d) => d.asse === k)).forEach((k) => dubita(k, `Su ${k} la persona non si ritrova nel suo risultato, e per voi conta molto.`));
  guida.filter((d) => !vicino(d)).forEach((d) => dubita(d.asse, `${d.asse} è ${v(d.asse)} su 100, voi chiedete circa ${d.livello}.`));
  if (s.detto !== null && s.detto < INTERESSE) dubbi.push(c.ruolo ? `Sente più vicino un altro lavoro: ${NOME[c.ruolo]}. Chiedetele prima di tutto se questo ruolo le interessa.` : 'Si vede in un altro campo. Chiedetele prima di tutto se questo ruolo le interessa.');
  else if (s.mestiere !== null && s.detto === null && s.migliore.c < 0.65) dubbi.push('Lavora in modo simile a quello che cercate, ma non è detto che questo mestiere le interessi: chiedetelo per primo.');
  if (s.passi > 0) dubbi.push('Potrebbe avere meno esperienza di quella che chiedete.');
  if (s.passi < 0) dubbi.push('Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com\'è.');
  if (p.contraddizioni.includes('livello-momento')) dubbi.push('Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi.');
  if (p.attenzione) dubbi.push('Ha risposto al test molto in fretta o in modo uniforme: i suoi numeri valgono meno.');
  if (!dubbi.length) dubbi.push('I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano.');

  // Cosa manca: quello che non sappiamo, detto prima che lo chiediate.
  r.indispensabili.map((id) => IND[id]).filter((x) => x && !x.asse).forEach((x) => manca.push(`Un vostro indispensabile che il test non misura: «${minuscola(x.testo)}».`));
  if (p.livello[0] !== p.livello[1]) manca.push('Quanta esperienza ha davvero.');
  if (!c.ruolo && !c.campo) manca.push('Se questo lavoro le interessa: non l\'ha ancora detto.');
  if (!c.profilo) manca.push('Se si ritrova nel suo profilo: non l\'ha ancora confermato.');
  const deboli = guida.map((d) => d.asse).filter((k) => p.confidenza[k] === 'bassa');
  if (deboli.length) manca.push(`Una misura più sicura di ${unisci(deboli)}: nel test ci sono pochi segnali.`);
  manca.push('Competenze tecniche, titoli ed esperienze: RoleFit non li controlla.');

  // Prima le domande sui dubbi, poi l'affidabilità se l'avete chiesta, poi le conferme.
  const domande = [];
  const chiedi = (q, su) => { if (q && domande.length < 3 && !domande.some((x) => x.domanda === q.d)) domande.push({ domanda: q.d, ascolta: q.ascolta, su }); };
  const una = (k) => DOMANDE[k].find((q) => !r.giaChieste?.has(q.d)) || DOMANDE[k][1];
  if (s.passi < 0) chiedi(DOMANDA_PIU_ESPERIENZA, 'l\'esperienza in più');
  dadubbio.slice(0, 2).forEach((k) => chiedi(una(k), `un dubbio su ${k}`));
  if ([...r.indispensabili.map((id) => IND[id]), ...r.allarmi.map((id) => ALL[id])].some((x) => x && !x.asse)) chiedi(DOMANDA_AFFIDABILITA, 'un vostro punto fermo che il test non misura');
  guida.forEach((d) => { if (domande.length < 2) chiedi(una(d.asse), `la conferma di ${d.asse}`); });
  return { perche: perche.join(' '), prove: prove.slice(0, 5), dubbi: dubbi.slice(0, 4), manca: manca.slice(0, 4), domande };
}

// Lavori per cui la legge chiede un titolo o un'abilitazione: il test non li conosce.
const ABILITATI = ['medico', 'infermiere', 'psicologo', 'fisioterapista', 'farmacista', 'assistente-sociale', 'nutrizionista', 'avvocato', 'commercialista', 'architetto', 'insegnante', 'educatore', 'agronomo', 'elettricista', 'auditor', 'attuario', 'pilota-droni', 'consulente-finanziario'];

// Perché non gli altri: ogni profilo escluso ha un motivo solo, il primo che lo ferma.
const PERCHE_NO = {
  mestiere: 'sembrano più adatti a un altro lavoro',
  livello: 'hanno un livello di esperienza lontano da quello che chiedete',
  indispensabile: 'non mostrano uno dei vostri indispensabili',
  allarme: 'fanno scattare un vostro allarme',
  voto: 'somigliano meno al profilo che avete descritto',
  dopo: 'si possono valutare, ma vengono dopo quelli mostrati',
};
function nonAltri(fuori) {
  const conta = {};
  const motivo = (x) => (x.fascia.id !== 'fuori' ? 'dopo' : x.blocchi.map((b) => b.id).find((id) => PERCHE_NO[id]) || 'voto');
  fuori.forEach((x) => { const m = motivo(x); conta[m] = (conta[m] || 0) + 1; });
  return {
    totale: fuori.length,
    motivi: Object.entries(conta).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n, testo: PERCHE_NO[id] })),
    // I primi rimasti fuori, uno per uno: è la domanda che fa chi legge.
    vicini: fuori.slice(0, 3).map((x) => ({ codice: x.p.codice, voto: x.s.voto, motivo: x.blocchi[0]?.testo || PERCHE_NO.dopo })),
  };
}

// La ricerca intera: chi può entrare, in che ordine, e perché. Escono solo
// profili anonimi. `quanti` = quante schede spiegate restituire al massimo.
//   esito: 'forte' (almeno un match forte), 'rosa' (solo profili da valutare),
//          'nessuno' (nessun profilo abbastanza vicino: non se ne propone nessuno)
// `ordine` = tutta la classifica in codici e numeri: serve alle verifiche, non alla pagina.
export function cercaMatch(ricerca, profili, { aziendaVerificata = false, quanti = 5, ordine: conOrdine = false } = {}) {
  const coerenza = creaCoerenza(ricerca);
  const metro = correzioneMetro(AXES.map((k) => ricerca.assi[k]));
  const dentro = profili.filter((p) => ammesso(p, { aziendaVerificata }));
  const lista = dentro.map((p) => {
    const s = punteggi(ricerca, p, coerenza, metro);
    const confidenza = confidenzaMatch(ricerca, p, s);
    const fermi = blocchi(ricerca, p, s, confidenza);
    return { p, s, confidenza, blocchi: fermi, fascia: fasciaDi(s, fermi) };
  }).sort((x, y) => y.s.totale - x.s.totale || (x.p.codice < y.p.codice ? -1 : 1));
  // Prima i match forti, poi la rosa. Chi è sotto soglia non si mostra.
  const proposti = [...lista.filter((x) => x.fascia.id === 'forte'), ...lista.filter((x) => x.fascia.id === 'valutare')];
  const mostrati = proposti.slice(0, quanti);
  const match = mostrati.map((x, i) => ({
    posizione: i + 1, voto: x.s.voto, fascia: x.fascia, confidenza: x.confidenza,
    nonForte: x.blocchi.map((b) => b.testo), profilo: anonimo(x.p), ...spiega(ricerca, x.p, x.s),
  }));
  return {
    v: VERSIONE_MATCH,
    confrontati: dentro.length,
    simulati: dentro.filter((p) => p.origine === 'simulato').length,
    mestiereNoto: !!coerenza,
    soglie: { forte: SOGLIE.forte, valutare: SOGLIE.valutare, confidenza: SOGLIE.confidenza },
    abilitazione: ABILITATI.some((id) => ruoliDalTitolo(ricerca.titolo).has(id)),
    esito: !match.length ? 'nessuno' : match[0].fascia.id === 'forte' ? 'forte' : 'rosa',
    proposti: { forti: proposti.filter((x) => x.fascia.id === 'forte').length, valutare: proposti.filter((x) => x.fascia.id === 'valutare').length },
    match,
    nonAltri: nonAltri(lista.filter((x) => !mostrati.includes(x))),
    ...(conOrdine ? { ordine: lista.map((x) => ({ codice: x.p.codice, voto: x.s.voto, fascia: x.fascia.id, confidenza: x.confidenza.valore, blocchi: x.blocchi.map((b) => b.id), pezzi: { dimensioni: x.s.dimensioni, mestiere: x.s.mestiere, livello: x.s.livello, fermi: x.s.fermi, passi: x.s.passi } })) } : {}),
  };
}
