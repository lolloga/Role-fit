// Testi della schermata di attesa e dell'intestazione del report.
// Funzioni pure, senza DOM e senza rete: le usa report.js e le prova Node.

// ─── ATTESA ───────────────────────────────────────────────────
// Dal browser si sa solo quanto tempo è passato: la richiesta è una sola e il
// testo arriva tutto insieme. Queste frasi dicono quindi solo cose vere a ogni
// secondo, senza fingere fasi di lavorazione. Il riferimento dei due minuti
// viene da una generazione vera cronometrata in produzione (dicembre 2026).
const ATTESA = [
  [0, 'Sto scrivendo il tuo report. Di solito ci vogliono circa due minuti.'],
  [40, 'Il testo arriva tutto insieme, quindi qui non vedrai niente fino alla fine. Il tuo test è già salvato.'],
  [90, 'Ci sto ancora lavorando. Due minuti sono normali, a volte ne serve qualcuno in più.'],
  [150, 'Sta durando più del solito, ma la richiesta è ancora aperta. Non devi rifare niente.'],
  [210, 'Aspetto ancora un po\'. Se il report non arriva te lo dico qui, e potrai riprovare senza rifare il test.'],
];
export function messaggioAttesa(secondi) {
  return ATTESA.filter(([da]) => secondi >= da).pop()[1];
}
export function tempoTrascorso(secondi) {
  const s = Math.max(0, Math.floor(secondi));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
}

// ─── NOMI ─────────────────────────────────────────────────────
const pulisciNome = (n) => (typeof n === 'string' ? n.trim() : '');
export function nomiDiversi(a, b) {
  const x = pulisciNome(a), y = pulisciNome(b);
  return !!x && !!y && x.toLowerCase() !== y.toLowerCase();
}
const elenco = (nomi) => (nomi.length > 1 ? `${nomi.slice(0, -1).join(', ')} e ${nomi[nomi.length - 1]}` : nomi[0] || '');

// Quanti test precedenti passano davvero all'AI (vedi getHistoricalProfile).
export const MAX_PRECEDENTI = 5;
const testPrima = (n) => (n === 1 ? 'del test che avevi già fatto' : n >= MAX_PRECEDENTI ? `degli ultimi ${MAX_PRECEDENTI} test che avevi già fatto` : `dei ${n} test che avevi già fatto`);

// Righe sotto il messaggio di attesa: da dove vengono i ruoli e cosa entra nel racconto.
export function righeAttesa({ ruoli = [], precedenti = 0, nomeTest = '', nomeProfilo = '' } = {}) {
  const righe = [];
  if (ruoli.length) righe.push(`I tuoi ruoli li ha già scelti il test: ${elenco(ruoli)}. Li ritrovi uguali nel report.`);
  if (precedenti > 0) {
    righe.push(ruoli.length
      ? `Nel racconto tengo conto anche ${testPrima(precedenti)} con questo account.`
      : `Per scriverlo tengo conto anche ${testPrima(precedenti)} con questo account.`);
  }
  if (nomiDiversi(nomeTest, nomeProfilo)) righe.push(`Nel test hai scritto ${pulisciNome(nomeTest)}. Nel report uso ${pulisciNome(nomeProfilo)}, il nome del tuo profilo.`);
  return righe;
}

// ─── DA DOVE VIENE QUESTO REPORT ──────────────────────────────
// Ricava dalla riga salvata (o appena preparata) quello che serve a spiegarlo.
// `contesto` c'è solo nei report salvati da questa versione in poi: per gli
// altri `precedenti` resta null e chi chiama può contare i report più vecchi.
export function infoReport({ report_json, test_history, created_at } = {}) {
  const v2 = test_history?.activities?._v2;
  const c = test_history?.contesto || null;
  return {
    formato: v2 ? (v2.formato === 'lampo' ? 'test rapido' : 'test a capitoli') : report_json?.versione_test === 2 ? 'test' : 'test classico',
    ruoliDalMotore: !!v2 || report_json?.versione_test === 2,
    data: created_at || test_history?.savedAt || null,
    nome: c?.nome || '',
    nomeTest: c?.nome_test || '',
    precedenti: typeof c?.precedenti === 'number' ? c.precedenti : null,
    certo: typeof c?.precedenti === 'number',
    cv: test_history?.cv_used === true,
  };
}

const dataLunga = (iso) => {
  const d = new Date(iso);
  return iso && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
};

// { titolo, righe, cambiaNome, altri }
export function descriviReport(info) {
  const { formato, ruoliDalMotore, nome, nomeTest, certo, cv } = info;
  const n = info.precedenti || 0;
  const data = dataLunga(info.data);
  const righe = [];
  if (cv) {
    righe.push(ruoliDalMotore
      ? 'Questa versione è stata riscritta con il tuo CV. I ruoli e le percentuali restano quelli del test.'
      : 'Questa versione è stata riscritta con il tuo CV, quindi ruoli e percentuali possono essere cambiati rispetto a prima.');
  } else if (n > 0) {
    const usa = certo ? 'tiene conto anche' : 'può tenere conto anche';
    righe.push(ruoliDalMotore
      ? `I ruoli e le percentuali vengono solo da questo test. Il racconto invece ${usa} ${testPrima(n)} con questo account, quindi può parlare di com'eri prima.`
      : `Questo report riguarda tutto il tuo profilo. Parte da questo test e ${usa} ${testPrima(n)} con questo account, quindi i ruoli possono essere diversi da quelli di un test da solo.`);
  } else if (info.precedenti === 0) {
    righe.push('Ruoli, percentuali e racconto vengono tutti da questo test.');
  }
  const cambiaNome = nomiDiversi(nomeTest, nome);
  if (cambiaNome) righe.push(`Nel test avevi scritto ${pulisciNome(nomeTest)}. Qui usiamo ${pulisciNome(nome)}, il nome del tuo profilo.`);
  return {
    titolo: `Report del ${formato}${data ? `, scritto il ${data}` : ''}${pulisciNome(nome) ? ` per ${pulisciNome(nome)}` : ''}`,
    righe, cambiaNome, altri: n > 0 || cv,
  };
}

// Avviso quando il link aperto non porta più a una bozza e si mostra altro.
export function avvisoLinkUsato(created_at) {
  const data = dataLunga(created_at);
  return `Il link che hai aperto non è più attivo: succede quando il report è già stato scritto, o quando il link è vecchio. Ti mostriamo il tuo report più recente${data ? `, del ${data}` : ''}.`;
}
