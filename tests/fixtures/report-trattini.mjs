// Report INVENTATO, scritto apposta con i difetti che non devono arrivare a chi
// legge: trattini lunghi e medi in tutte le posizioni viste nei report veri.
// I caratteri sono scritti come escape, così il file resta leggibile.
const L = '\u2014'; // trattino lungo (em dash)
const D = '\u2013'; // trattino medio (en dash)

export const REPORT_SPORCO = {
  report: {
    chi_sei: {
      come_funzioni: `Giulia, davanti all'imprevisto hai chiamato prima il cliente ${L} poi hai rifatto il piano per conto tuo. Le persone ti servono per capire ${L} colleghi, clienti, chi ha già visto quel problema ${L} e la decisione arriva dopo.`,
      cosa_ti_alimenta: `Ti accendi quando una cosa confusa diventa leggibile ${L} ti è successo con la posta del mattino e di nuovo con il progetto da presentare. Quando tutto è già deciso ${L} ti spegni in fretta.`,
      di_cosa_hai_bisogno: `Hai bisogno di vedere a cosa serve quello che fai ${D} anche solo una volta a settimana ${D} e di qualcuno con cui parlarne.`,
    },
    riepilogo_aziende: `Questa persona ascolta prima di decidere ${L} lo ha fatto in tre scene diverse. Da verificare in colloquio${L}come regge le attività ripetitive.`,
    ruoli: [{
      nome: 'Content Strategist',
      match: 91,
      perche: `Hai scelto due volte di spiegare un'idea complicata a chi non la conosceva ${L} è il lavoro di ogni giorno in questo ruolo.`,
      cosa_fa: 'Decide cosa raccontare, a chi e con quale formato.',
      come_si_entra: `Uno stage in una redazione o in un'agenzia, di solito tra 22${D}26 anni, con uno stipendio di 24.000 ${D} 28.000 € lordi. Aiuta un portfolio e-commerce o back-office.`,
      sorpresa: `Metà del tempo passa sui numeri ${L} aperture, letture, abbandoni ${L} e il resto a scrivere.`,
      settori: [{ nome: 'Editoria digitale', declinazione: `Ritmi veloci ${L} si lavora sulla tratta Milano${D}Roma, dalle 9:00${D}18:00.`, aziende: ['Mondadori', 'Feltrinelli'] }],
    }],
    bonus: { nome: 'Guida museale', testo: `Racconti cose difficili a chi passa di lì per caso ${L} e magari esce con una domanda in più ${L}` },
    ruoli_mismatch: [{ nome: 'Controller di gestione', match: 28, perche_no: `Passeresti le giornate sugli stessi fogli ${L} nelle carte hai detto no a quasi tutte le attività di quel tipo.` }],
    assi: { Analisi: 58, Relazione: 82, Creatività: 77, Curiosità: 71, Leadership: 44, Metodo: 39, Concretezza: 52 },
  },
};
