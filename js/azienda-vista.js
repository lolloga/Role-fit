// RoleFit, come si mostra il profilo di un ruolo: i tre gruppi di dimensioni
// (anche nell'anteprima del test) e il report completo. Tutto il testo entra
// nella pagina solo come testo, mai come HTML.
import { h } from './mosse.js';
import { AXES } from './v2-items.js';
import { IMPORTANZA, SICUREZZA, elenco } from './azienda-engine.js';
import { PER_IL_RUOLO } from './azienda-items.js';

const NOTA_GRUPPO = {
  molto: 'Cercatele per prime al colloquio.',
  conta: 'Aiutano, ma da sole non decidono.',
  poco: 'Qui potete essere flessibili.',
};

// I tre gruppi. `dettagli`: con le barre e le risposte da cui nasce ogni valore.
export function gruppi(dimensioni, { dettagli = false, livelloTitolo = 'h3' } = {}) {
  return h('div', { class: 'az-gruppi' }, Object.entries(IMPORTANZA).map(([id, titolo]) => {
    const list = dimensioni.filter((d) => d.importanza === id);
    return h('section', { class: 'az-gruppo', 'data-importanza': id },
      h(livelloTitolo, { class: 'az-gruppo-titolo', text: titolo }),
      dettagli ? h('p', { class: 'az-gruppo-nota', text: NOTA_GRUPPO[id] }) : null,
      list.length ? h('ul', { class: 'az-dimensioni' }, list.map((d) => dimensione(d, dettagli))) : h('p', { class: 'az-vuoto', text: 'Nessuna dimensione in questo gruppo.' }));
  }));
}
function dimensione(d, dettagli) {
  if (!dettagli) return h('li', {}, h('strong', { text: d.asse }), h('span', { text: PER_IL_RUOLO[d.asse] }));
  return h('li', {},
    h('div', { class: 'az-dim-testa' }, h('strong', { text: d.asse }), h('span', { class: 'az-dim-numero', text: `${d.livello} su 100` })),
    barra(d.livello),
    h('span', { text: PER_IL_RUOLO[d.asse] }),
    d.corretto ? h('span', { class: 'az-segnali', text: `L'avete spostata voi nell'anteprima. Nelle scelte era ${d.prima} su 100.` })
      : d.importanza !== 'poco' && d.segnali?.length ? h('span', { class: 'az-segnali', text: `Dalle vostre risposte: ${d.segnali.join('. ')}.` }) : null,
    d.corretto ? null : h('span', { class: 'az-sicurezza', 'data-sicurezza': d.sicurezza, text: `Segnale ${SICUREZZA[d.sicurezza]}` }));
}
export function barra(v) {
  const piena = h('span', {});
  piena.style.width = `${Math.max(0, Math.min(100, Number(v) || 0))}%`;
  return h('div', { class: 'az-barra', 'aria-hidden': 'true' }, piena);
}

const sezione = (id, etichetta, titolo, ...figli) => h('section', { class: 'az-sezione', id, 'aria-labelledby': `t-${id}` },
  h('p', { class: 'label', text: etichetta }), h('h2', { id: `t-${id}`, text: titolo }), ...figli);
// Le dimensioni hanno la maiuscola: si abbassa solo l'inizio delle frasi normali.
const minuscola = (t) => (AXES.some((k) => t.startsWith(k)) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const p = (text, cls = 'az-testo') => h('p', { class: cls, text });

export function vistaReport(report, { azienda = null, creato = null, ruolo = null, match = null } = {}) {
  const c = report.contesto;
  const data = creato && !Number.isNaN(Date.parse(creato)) ? new Date(creato).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const testa = h('header', { class: 'az-testa' },
    h('p', { class: 'label', text: 'Il profilo del ruolo' }),
    h('h1', { text: c?.ruolo || ruolo || 'Il ruolo' }),
    p([azienda, c?.livello, c?.funzione, data].filter(Boolean).join(' · '), 'az-sotto'));
  if (report.tipo !== 'lampo_azienda') return [testa, ...vistaVecchia(report)];
  return [
    testa,
    sezione('in-breve', 'In breve', 'Chi vi serve',
      p(report.sintesi, 'az-sintesi'),
      report.nota ? p(report.nota, 'az-nota-qualita') : null,
      h('h3', { text: report.indispensabili.length === 1 ? 'Un indispensabile' : `${report.indispensabili.length === 2 ? 'Due' : 'Tre'} indispensabili` }),
      h('ol', { class: 'az-indispensabili' }, report.indispensabili.map((t) => h('li', { text: t }))),
      report.allarmi.length ? h('div', {}, h('h3', { text: 'Vi farebbe dire di no' }), h('ul', { class: 'az-allarmi' }, report.allarmi.map((t) => h('li', { text: t })))) : null),
    match ? sezioneMatch(match, report) : null,
    sezione('dimensioni', 'Le sette dimensioni', 'Cosa conta e cosa no', gruppi(report.dimensioni, { dettagli: true })),
    sezione('rischi', 'Da chiarire prima', 'Rischi e contraddizioni',
      report.rischi.length
        ? h('ul', { class: 'az-rischi' }, report.rischi.map((r) => h('li', {}, h('h3', { text: r.titolo }), p(r.testo))))
        : p('Nelle vostre risposte non abbiamo trovato contraddizioni. Rileggete comunque il profilo con chi lavorerà con questa persona.')),
    sezione('domande', 'Per il colloquio', `${report.domande.length === 6 ? 'Sei' : 'Sette'} domande e cosa ascoltare`,
      c.junior ? p('Per chi è alle prime esperienze valgono anche esempi presi da scuola, stage, sport o volontariato.') : null,
      h('ol', { class: 'az-domande' }, report.domande.map((d) => h('li', {},
        h('h3', { text: d.domanda }),
        h('p', {}, h('strong', { text: 'Cosa ascoltare: ' }), d.ascolta),
        h('p', {}, h('strong', { text: 'Campanello d\'allarme: ' }), d.attenzione),
        p(`Perché: ${minuscola(d.perche)}`, 'az-perche'))))),
    sezione('realta', 'Controllo di realtà', 'I ruoli del catalogo più simili',
      p(report.realta.mestiereNoto
        ? 'Partiamo dai ruoli del catalogo che fanno un lavoro vicino al vostro, per funzione e per titolo. Li mettiamo in ordine secondo quanto il loro modo di lavorare somiglia al profilo che avete descritto.'
        : 'Dal titolo e dalla funzione non riconosciamo un lavoro del catalogo. Il confronto guarda quindi solo i modi di lavorare: può comparire anche un mestiere lontano dal vostro.'),
      h('ul', { class: 'az-vicini' }, report.realta.vicini.map((x) => h('li', {}, h('strong', { text: x.nome }), h('span', { class: 'az-fascia', text: x.fascia }), h('span', { text: x.desc })))),
      report.realta.tuo ? p(testoTuo(report.realta.tuo)) : null,
      report.realta.altrove?.length ? p(`Fuori dal vostro campo, lo stesso modo di lavorare si trova in ${elenco(report.realta.altrove.map((x) => x.nome))}. Sono mestieri diversi: dicono solo che il profilo che cercate esiste anche altrove.`) : null),
    sezione('metodo', 'Come leggerlo', 'Da dove viene questo report',
      p(`È il punto di vista di una persona sola (${c.compila}). Il motivo della ricerca: ${c.motivo}. Il profilo, i rischi e le domande escono da regole fisse: con le stesse risposte otterreste lo stesso report.`),
      p(report.scene_ai
        ? `L'intelligenza artificiale ha adattato al vostro ruolo ${report.scene_ai === 1 ? 'una scena' : `${report.scene_ai} scene`} su quattro. Non ha deciso né i valori né le domande.`
        : 'Le quattro scene erano già scritte da noi: in questo report l\'intelligenza artificiale non è intervenuta.'),
      p('Descrive il ruolo, non giudica nessuno. È un aiuto per preparare il colloquio: non usatelo da solo per scartare una persona.')),
  ].filter(Boolean);
}

// ─── I MATCH ───────────────────────────────────────────────────
// `match` = risultato di cercaMatch (match-engine.js): solo profili anonimi.
function sezioneMatch(m, report) {
  const schede = m.match.slice(0, 3);
  const altri = m.match.slice(3);
  const demo = m.simulati === m.confrontati;
  const forti = schede.some((x) => x.fascia.id === 'forte');
  return sezione('match', 'I match', forti ? 'Chi somiglia di più a quello che cercate' : 'Nessun match forte, per ora',
    demo ? h('p', { class: 'az-demo', id: 'az-demo' }, h('strong', { text: 'Dimostrazione: queste persone non esistono. ' }), `Sono ${m.confrontati} profili simulati, che hanno fatto il test con lo stesso motore delle persone vere.`) : null,
    p('Abbiamo messo a confronto le vostre risposte e il loro test: le sette dimensioni, i vostri punti fermi, il mestiere e il livello. Nome, età, genere e città non entrano nel calcolo.'),
    forti ? null : p('I profili qui sotto sono i più vicini che abbiamo, ma su qualcosa di importante si allontanano. Leggete prima i dubbi.'),
    m.abilitazione ? h('p', { class: 'az-nota-qualita', id: 'az-abilitazione', text: 'Per questo lavoro può servire un titolo o un\'abilitazione. RoleFit non li controlla: chiedeteli prima di tutto il resto.' }) : null,
    h('ol', { class: 'az-match' }, schede.map((x) => schedaMatch(x, report))),
    altri.length ? h('h3', { text: 'Subito dopo' }) : null,
    altri.length ? h('ul', { class: 'az-altri' }, altri.map((x) => h('li', {}, h('strong', { text: `Profilo ${x.profilo.codice}` }), ` · ${x.fascia.testo}, ${x.voto} su 100. ${x.dubbi[0]}`))) : null,
    p('Il voto dice quanto si somigliano le vostre risposte e quelle di una persona. Non è la probabilità che l\'assunzione vada bene.'),
    p('Con le persone vere funzionerà come un incontro: vedrete un profilo senza nome, e nome e contatti solo se vi scegliete a vicenda. Servono il consenso di chi ha fatto il test e un\'azienda verificata, quindi per ora non è attivo.'));
}
function schedaMatch(x, report) {
  const lista = (titolo, voci, cls) => h('div', {}, h('h4', { text: titolo }), h('ul', { class: cls }, voci.map((t) => h('li', { text: t }))));
  return h('li', { 'data-fascia': x.fascia.id },
    h('div', { class: 'az-match-testa' }, h('h3', { text: `Profilo ${x.profilo.codice}` }), h('span', { class: 'az-fascia', text: x.fascia.testo }), h('span', { class: 'az-match-voto' }, h('strong', { text: String(x.voto) }), ' su 100')),
    p(`${x.profilo.simulato ? 'Profilo simulato · ' : ''}${x.profilo.livello} · Ruoli più adatti: ${x.profilo.ruoli.join(', ')}`, 'az-match-sotto'),
    p(x.perche),
    h('div', { class: 'az-match-due' }, lista('Punti di forza', x.forza.length ? x.forza : ['Nessuno spicca rispetto a quello che chiedete.'], 'az-forza'), lista('Dubbi', x.dubbi, 'az-dubbi')),
    h('h4', { text: 'Da chiedere al colloquio' }),
    h('ul', { class: 'az-verifica' }, x.domande.map((d) => h('li', {}, h('strong', { text: d.domanda }), ` Per ${d.su}.`))),
    h('details', {}, h('summary', { text: 'Il confronto sulle sette dimensioni' }),
      h('table', { class: 'az-tabella' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Dimensione' }), h('th', { scope: 'col', text: 'Chiedete' }), h('th', { scope: 'col', text: 'Questa persona' }))),
        h('tbody', {}, report.dimensioni.map((d) => h('tr', {}, h('th', { scope: 'row', text: d.asse }), h('td', { text: `${d.livello} (${IMPORTANZA[d.importanza].toLowerCase()})` }), h('td', { text: String(x.profilo.assi[d.asse]) })))))));
}
function testoTuo(t) {
  if (t.lontano) return `Nel catalogo c'è anche ${t.nome}, il nome che avete scritto, ma il suo profilo è diverso dal vostro${t.differenze.length ? `: guardate soprattutto ${elenco(t.differenze)}` : ''}.`;
  return t.differenze.length
    ? `Il ruolo che avete scritto, ${t.nome}, nel catalogo somiglia al vostro profilo. La differenza più grande è su ${elenco(t.differenze)}.`
    : `Il ruolo che avete scritto, ${t.nome}, nel catalogo somiglia molto al vostro profilo.`;
}

// Le ricerche create con la versione precedente hanno solo una sintesi e i valori.
function vistaVecchia(report) {
  const assi = AXES.filter((k) => Number.isFinite(report?.assi?.[k]));
  return [sezione('in-breve', 'In breve', 'Chi vi serve',
    p(report?.sintesi || '', 'az-sintesi'),
    h('ul', { class: 'az-dimensioni' }, assi.map((k) => h('li', {}, h('div', { class: 'az-dim-testa' }, h('strong', { text: k }), h('span', { class: 'az-dim-numero', text: `${report.assi[k]} su 100` })), barra(report.assi[k])))),
    p('Questo profilo è stato creato con la versione precedente del test. Quella nuova aggiunge i rischi da chiarire e le domande per il colloquio. Il confronto con i candidati non è attivo.'))];
}
