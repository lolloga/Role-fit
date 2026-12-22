// Schermate del report con dati INVENTATI, per guardarle su un'anteprima senza
// accesso, senza email e senza chiamare né l'AI né il database.
// report.js carica questo file solo se l'origine NON è il sito ufficiale.
//   report.html?prova=attesa        (&da=100 per vedere l'attesa dal secondo 100)
//   report.html?prova=solo          primo test
//   report.html?prova=cumulativo    test rapido, con test precedenti e nome diverso
//   report.html?prova=classico      test classico, report di tutto il profilo
//   report.html?prova=link-usato    link già aperto una volta
//   report.html?prova=errore        l'attesa è andata male
const ruolo = (nome, match) => ({
  nome, match,
  perche: 'Davanti al gruppo fermo hai chiesto a ciascuno cosa lo preoccupava, e solo dopo hai proposto una strada.',
  cosa_fa: 'Testo di esempio.', come_si_entra: 'Testo di esempio.', sorpresa: 'Testo di esempio.', settori: [],
});
const report = (ruoli, extra = {}) => ({
  chi_sei: { come_funzioni: 'Memo, questo è un report di esempio con testi inventati. Serve a guardare come si presenta la pagina.', cosa_ti_alimenta: '', di_cosa_hai_bisogno: '' },
  ruoli, bonus: { nome: 'Mediatore culturale e interprete', testo: 'Testo di esempio.' }, ruoli_mismatch: [], prove: [],
  assi: { Analisi: 55, Relazione: 78, 'Creatività': 60, 'Curiosità': 66, Leadership: 70, Metodo: 50, Concretezza: 42 }, ...extra,
});
export const RUOLI = ['Product Manager', 'Brand manager', 'Business developer'];
const lampo = report(RUOLI.map((n, i) => ruolo(n, 88 - i)), { versione_test: 2 });
const classico = report([ruolo('Data Storyteller', 93), ruolo('Content Strategist', 87), ruolo('Operations & Process Analyst', 81)]);
const riga = (report_json, activities, contesto) => ({ id: null, created_at: '2026-12-22T10:00:00Z', report_json, test_history: { activities, contesto } });
const L = { _v2: { formato: 'lampo' } };

export const RIGHE = {
  solo: riga(lampo, L, { nome: 'Memo', nome_test: 'Memo', precedenti: 0 }),
  cumulativo: riga(lampo, L, { nome: 'Memo', nome_test: 'Verifica', precedenti: 2 }),
  classico: riga(classico, {}, { nome: 'Memo', nome_test: 'Memo', precedenti: 2 }),
  'link-usato': riga(lampo, L, { nome: 'Memo', nome_test: 'Verifica', precedenti: 2 }),
};
export const ATTESA = { ruoli: RUOLI, precedenti: 2, nomeTest: 'Verifica', nomeProfilo: 'Memo' };
