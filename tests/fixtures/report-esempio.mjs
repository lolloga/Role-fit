// Report di esempio per leggere il tono. Persona inventata: ruoli, percentuali,
// dimensioni e prove escono dal motore vero di Lampo (persona simulata). I testi
// sono scritti A MANO seguendo api/_stile.js: non sono usciti dal modello, che
// da qui non si può chiamare. Nella bozza ci sono apposta alcuni trattini lunghi
// (scritti come escape), per vedere cosa ne fa la pulizia.
const L = '\u2014';
const D = '\u2013';

export const RISULTATO = {
  motore: '2.1',
  assi: { Analisi: 29, Relazione: 93, Creatività: 63, Curiosità: 65, Leadership: 52, Metodo: 48, Concretezza: 38 },
  assi_confidenza: { Analisi: 'alta', Relazione: 'media', Creatività: 'media', Curiosità: 'media', Leadership: 'media', Metodo: 'media', Concretezza: 'media' },
  qualita: { livello: 'ok', segnali: [], nota: null },
  ruoli: [
    { nome: 'Addetto stampa e PR', match: 88, desc: 'Cura i rapporti con i media e la reputazione di un\'organizzazione.' },
    { nome: 'Formatore', match: 88, desc: 'Progetta e conduce percorsi per far crescere le competenze delle persone.' },
    { nome: 'Insegnante', match: 88, desc: 'Fa crescere i suoi studenti, trasmettendo conoscenze e metodo.' },
  ],
  bonus: { nome: 'Mediatore culturale e interprete', match: 83, desc: 'Fa da ponte tra lingue e culture diverse.' },
  mismatch: [
    { nome: 'Ingegnere di produzione', match: 24, desc: 'Migliora come si producono le cose: tempi, costi e qualità.' },
    { nome: 'Attuario', match: 30, desc: 'Calcola probabilità e rischi per assicurazioni e fondi pensione.' },
    { nome: 'Impiegato amministrativo e contabile', match: 33, desc: 'Gestisce fatture, pagamenti e conti con precisione.' },
  ],
  prove: [
    'Nella scena della posta, hai aperto per primo quello di Alice: «Giulia, da ieri non riesco ad andare avanti: mi daresti una mano?»',
    'Nella scena «Il gruppo è fermo» hai scelto «Chiedo a ciascuno cosa lo preoccupa davvero»',
    'Alla carta «Convincere una persona scettica che un\'idea vale» hai risposto sì',
    'Nella scena «Una sola riunione» hai scelto «L\'esperto che presenta una tecnologia appena uscita»',
    'Nella scena «Due ore libere» hai scelto «Lavoro a un\'idea mia che mi gira in testa da giorni»',
    'Alla carta «Confrontare tre offerte con una tabella di pro, contro e costi» hai risposto no',
  ].map((testo) => ({ testo })),
};

export const BOZZA = { report: {
  chi_sei: {
    come_funzioni: `Giulia, tra i messaggi del mattino hai aperto per primo quello di Alice, che era ferma da un giorno e chiedeva una mano. Più avanti il gruppo si è bloccato e hai chiesto a ciascuno cosa lo preoccupava, prima di proporre qualsiasi soluzione. Quando qualcosa si inceppa, quindi, cominci dalle persone ${L} il problema tecnico lo guardi dopo. Tra guidare il gruppo e dare forma alle sue idee, però, hai preso la seconda strada, mentre in un'altra scelta volevi avere tu l'ultima parola. Forse ti interessa contare nelle decisioni, senza passare le giornate a coordinare gli altri.`,
    cosa_ti_alimenta: `Con due ore libere hai lavorato a un'idea tua, che ti girava in testa da giorni. Poco prima potevi andare a una riunione sola e hai scelto l'esperto che presentava una tecnologia appena uscita. Le cose nuove ti danno energia, soprattutto quando poi puoi raccontarle a qualcuno ${L} infatti hai detto sì a scrivere una guida chiara e a convincere una persona scettica. La tabella con pro, contro e costi, intanto, l'hai scartata al volo.`,
    di_cosa_hai_bisogno: `Ti serve una settimana con un po' di imprevisto. Tra libertà e regole chiare hai scelto la libertà, e al cursore hai puntato verso la settimana tutta da inventare. Alla lunga ti stancherebbe un lavoro in cui passi giorni interi senza parlare con nessuno ${L} anche se fosse ben pagato. Prima di accettare un'offerta chiedi com'è fatta una giornata normale e con chi la passeresti.`,
  },
  riepilogo_aziende: `Davanti a un gruppo bloccato questa persona ha scelto di ascoltare i singoli prima di proporre una soluzione, e tra i messaggi della mattina ha dato la precedenza a chi chiedeva aiuto. La motivano le novità e il contatto con gli altri ${D} lo si vede anche da come ha usato il tempo libero. In colloquio conviene capire come gestisce i periodi con molto lavoro ripetitivo sui dati, perché su quel terreno ha mostrato poco interesse.`,
  ruoli: [
    {
      nome: 'Addetto stampa e PR',
      perche: `Hai detto sì a convincere una persona scettica, e davanti al gruppo fermo hai cercato di capire cosa preoccupava ciascuno. Con i giornalisti succede qualcosa di simile ${L} prima capisci cosa serve a chi hai davanti, poi proponi la tua notizia.`,
      cosa_fa: 'Tiene i rapporti con giornali e siti, scrive comunicati e risponde quando un\'azienda finisce sotto i riflettori.',
      come_si_entra: `Di solito si comincia con uno stage di 6${D}12 mesi in un'agenzia di comunicazione. La tua formazione scientifica è un vantaggio, perché pochi sanno spiegare un prodotto tecnico a un giornalista. Porta due articoli scritti da te su una tecnologia che ti incuriosisce.`,
      sorpresa: 'Una buona parte del lavoro consiste nel consigliare a un cliente di non uscire con una notizia.',
      settori: [{ nome: 'Tecnologia e telecomunicazioni', declinazione: 'Traduci novità complicate per chi le deve raccontare al pubblico. I ritmi seguono i lanci dei prodotti, quindi ci sono settimane piene e altre tranquille.', aziende: ['TIM', 'Vodafone', 'Samsung Italia'] }],
    },
    {
      nome: 'Formatore',
      perche: `La guida che qualcuno userà ti è piaciuta subito, e nelle scelte hai preferito aiutare ascoltando. Un formatore fa le due cose nella stessa mattina, quando prepara i materiali e poi li cambia in base a chi si trova in aula.`,
      cosa_fa: 'Prepara corsi per adulti e li tiene, in aula oppure online.',
      come_si_entra: `Puoi partire da dove lavori adesso, offrendoti di spiegare ai nuovi arrivati uno strumento che conosci bene. Dopo qualche mese avrai esempi concreti da mostrare a una società di formazione ${L} valgono più di un attestato.`,
      sorpresa: 'Le ore in aula sono la parte più breve. Il grosso del tempo va nel preparare esercizi e nel rispondere a chi è rimasto indietro.',
      settori: [{ nome: 'Formazione digitale per le aziende', declinazione: 'Insegni a usare programmi nuovi a persone che spesso ne avrebbero fatto a meno. Conta molto capire da dove nasce la resistenza.', aziende: ['Accenture', 'Engineering'] }],
    },
    {
      nome: 'Insegnante',
      perche: `Alice che non riusciva ad andare avanti è venuta prima di un progetto da guidare e di un'idea da lanciare. In classe succede ogni giorno di dover scegliere a chi dare retta per primo.`,
      cosa_fa: 'Segue le stesse persone per mesi o anni e le aiuta a capire cose che all\'inizio sembrano fuori portata.',
      come_si_entra: `Con una laurea magistrale scientifica puoi puntare a matematica o scienze, passando dal percorso abilitante e dal concorso. Intanto le supplenze ti fanno capire in fretta se la vita in classe ti piace.`,
      sorpresa: 'Molte decisioni si prendono in riunione con i colleghi, quindi passerai con gli adulti più tempo di quanto immagini.',
      settori: [{ nome: 'Istituti tecnici e ITS', declinazione: 'Gli studenti vedono presto un lavoro alla fine del percorso e ti chiedono spesso a cosa serve quello che spieghi.', aziende: [] }],
    },
  ],
  bonus: { nome: 'Mediatore culturale e interprete', testo: `Anche qui parti da qualcuno che non riesce a farsi capire, come Alice con il suo messaggio ${L} solo che la difficoltà sta nella lingua. Lavoreresti in ospedali, scuole o tribunali, aiutando due persone a parlarsi. E sì, ti toccherà tradurre anche le battute che non fanno ridere.` },
  ruoli_mismatch: [
    { nome: 'Ingegnere di produzione', perche_no: `Le tue giornate migliori, nel test, avevano dentro qualcuno con cui parlare. Qui passeresti molte ore con tempi e scarti di una linea ${L} dopo un po' ti mancherebbe l'altra metà.` },
    { nome: 'Attuario', perche_no: 'Hai scartato subito la tabella con pro, contro e costi, e questo mestiere ne prepara di molto più lunghe.' },
    { nome: 'Impiegato amministrativo e contabile', perche_no: 'Alla settimana ben pianificata hai preferito quella da inventare. In contabilità le scadenze tornano uguali ogni mese, e a te peserebbe.' },
  ],
} };
