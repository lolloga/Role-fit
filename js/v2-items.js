// RoleFit — contenuti del test a capitoli (versione 2).
//
// Ogni elemento qui sotto ha un punteggio deciso in anticipo: dice su quale
// dimensione pesa la scelta. È questo che rende il risultato ripetibile —
// le stesse risposte danno sempre gli stessi numeri — invece di lasciare
// all'AI il compito di interpretare tutto a fine test (vedi v2-engine.js).
//
// Regola di scrittura: tutte le opzioni di una stessa domanda devono essere
// ugualmente desiderabili. Se una suona "più giusta" delle altre, la gente
// sceglie quella invece di quella che sente sua, e la misura si rovina.
//
// L'AI può riscrivere carte, scene e dilemmi nel mondo della persona (così
// il test è diverso ogni volta), ma non decide mai su quale dimensione pesa
// una scelta: quello resta scritto qui.

export const AXES = ['Analisi', 'Relazione', 'Creatività', 'Curiosità', 'Leadership', 'Metodo', 'Concretezza'];

// I primi 6 colori sono gli stessi già usati per le costellazioni del sito.
export const AXIS_COLORS = {
  Analisi: '#5DCAA5',
  Relazione: '#FF9FB8',
  Creatività: '#FFD060',
  Curiosità: '#85C9EB',
  Leadership: '#C79CF0',
  Metodo: '#7FE0C0',
  Concretezza: '#F2A65A',
};

// Descrizioni brevi, usate nel report e nel prompt dell'AI.
export const AXIS_INFO = {
  Analisi: 'ragionare su dati e logica, scomporre i problemi',
  Relazione: 'funzionare attraverso le persone: capire, convincere, prendersi cura',
  Creatività: 'generare idee nuove, dare forma, esprimere',
  Curiosità: 'cercare il nuovo, imparare, esplorare territori sconosciuti',
  Leadership: 'prendere l\'iniziativa e indicare la strada agli altri (una propensione, non un giudizio)',
  Metodo: 'ordine, struttura, pianificazione, cura del dettaglio',
  Concretezza: 'fare con le mani, stare sul campo, vedere risultati tangibili',
};

// ─── PROLOGO ────────────────────────────────────────────────────
// Gli id e i testi di "background" sono identici a quelli del test
// precedente: così chi passa da una versione all'altra non se li vede
// richiedere.
export const MOMENTI = [
  { id: 'studio', testo: 'Sto ancora studiando' },
  { id: 'neolaureato', testo: 'Ho appena finito gli studi e sto capendo cosa fare' },
  { id: 'incerto', testo: 'Ho iniziato a lavorare ma non sono sicuro che sia la strada giusta' },
  { id: 'anni', testo: 'Lavoro da anni ma sento che qualcosa non torna' },
  { id: 'conferma', testo: 'Sto facendo un lavoro che mi piace, ma cerco conferma' },
  { id: 'cambio', testo: 'Voglio cambiare strada' },
];
// Chi lavora già: il report gli propone di confrontare il ruolo attuale.
export const MOMENTI_LAVORO = ['incerto', 'anni', 'conferma', 'cambio'];

// Il livello di oggi, chiesto solo a chi lavora già. Gli id sono quelli che usano
// le aziende (LIVELLI in azienda-items.js). Le frasi descrivono cosa succede già
// al lavoro, non un titolo: così è più difficile darsi un livello che non c'è.
export const LIVELLI_PERSONA = [
  { id: 'junior', testo: 'Sto imparando: qualcuno mi segue da vicino' },
  { id: 'esperto', testo: 'Porto avanti il mio lavoro da qualche anno, in autonomia' },
  { id: 'senior', testo: 'Sulle cose difficili gli altri chiedono a me' },
  { id: 'guida', testo: 'Guido altre persone e rispondo del loro lavoro' },
];
// I campi di lavoro per chi non si ritrova nei tre ruoli: stessi id delle
// funzioni aziendali (FUNZIONI in azienda-items.js), così il confronto è diretto.
export const CAMPI = [
  { id: 'vendite', testo: 'Vendite e clienti' },
  { id: 'operazioni', testo: 'Produzione, logistica, cantiere' },
  { id: 'tecnologia', testo: 'Tecnologia e dati' },
  { id: 'amministrazione', testo: 'Amministrazione, finanza, legale' },
  { id: 'comunicazione', testo: 'Marketing, comunicazione, prodotto' },
  { id: 'persone', testo: 'Risorse umane, formazione, cura' },
  { id: 'servizi', testo: 'Negozio, ristorazione, accoglienza' },
];

export const MONDI = [
  'Tecnologia e digitale',
  'Finanza, banche e assicurazioni',
  'Sanità e farmaceutico',
  'Industria, energia e ambiente',
  'Moda, lusso e design',
  'Commercio, retail e largo consumo',
  'Media, comunicazione e marketing',
  'Arte, cultura e intrattenimento',
  'Turismo, ristorazione e ospitalità',
  'Istruzione, formazione e ricerca',
  'Pubblica amministrazione e non profit',
  'Edilizia, immobiliare e infrastrutture',
  'Difesa',
];
export const MONDO_NON_SO = 'Non lo so ancora';

export const BACKGROUND = [
  'Umanistico, comunicazione, lingue',
  'Economico, gestionale, aziendale',
  'Scientifico, tecnico, ingegneristico',
  'Giuridico, politico, relazioni internazionali',
  'Artistico, creativo, design',
  'Sanitario, biologico, psicologico',
  'Nessun percorso formale specifico',
];

// ─── PERSONAGGI E AMBIENTAZIONE ─────────────────────────────────
// A ogni test si pescano i colleghi della giornata (sempre diversi) e uno
// spunto per l'ambientazione: le stesse persone tornano in tutte le scene,
// sia in quelle scritte dall'AI sia in quelle standard.
export const NOMI_CAST = [
  'Luca', 'Sara', 'Marco', 'Chiara', 'Andrea', 'Elena', 'Paolo', 'Marta',
  'Davide', 'Anna', 'Matteo', 'Laura', 'Simone', 'Irene', 'Federico', 'Giorgia',
  'Stefano', 'Valentina', 'Nicola', 'Francesca', 'Tommaso', 'Alice', 'Lorenzo', 'Beatrice',
];
export const RUOLI_CAST = ['collega', 'capo', 'cliente'];

export const SPUNTI = [
  'una realtà piccola, dove tutti si conoscono',
  'una grande organizzazione con sedi in più città',
  'una realtà giovane che sta crescendo in fretta',
  'una settimana importante: si chiude un progetto atteso da mesi',
  'un periodo di cambiamento: arrivano persone e strumenti nuovi',
  'una sede appena rinnovata, con un gruppo misto di esperti e nuovi arrivati',
  'una giornata in cui un cliente importante è in visita',
  'un gruppo che lavora in parte da remoto e in parte in sede',
];

// ─── CAPITOLO 1 · COSA TI ACCENDE ───────────────────────────────
// 8 carte per dimensione: a ogni test se ne pescano 4 per dimensione, così
// il mazzo cambia ogni volta. "sec" = una seconda dimensione toccata in parte.
// L'AI può riambientare il testo nel mondo della persona, ma l'attività e la
// dimensione restano quelle scritte qui.
export const CARTE_PER_ASSE = 4;
export const CARD_QUESTION = 'Ti piacerebbe una giornata così?';

export const CARDS = [
  { id: 'c01', icona: '📊', testo: 'Scoprire nei dati perché le vendite sono calate', asse: 'Analisi' },
  { id: 'c02', icona: '🧮', testo: 'Confrontare tre offerte con una tabella di pro, contro e costi', asse: 'Analisi', sec: { asse: 'Metodo', peso: 0.4 } },
  { id: 'c03', icona: '📈', testo: 'Misurare se una campagna ha funzionato davvero', asse: 'Analisi' },
  { id: 'c04', icona: '🧩', testo: 'Risolvere un problema logico che nessuno ha ancora capito', asse: 'Analisi', sec: { asse: 'Curiosità', peso: 0.3 } },
  { id: 'c29', icona: '🔎', testo: 'Ricostruire, indizio dopo indizio, da dove nasce un errore', asse: 'Analisi' },
  { id: 'c30', icona: '📉', testo: 'Prevedere con i numeri come andrà il prossimo trimestre', asse: 'Analisi' },
  { id: 'c31', icona: '🪜', testo: 'Scomporre un problema enorme in pezzi più piccoli e risolvibili', asse: 'Analisi', sec: { asse: 'Metodo', peso: 0.3 } },
  { id: 'c32', icona: '⚖️', testo: 'Valutare con i fatti se una decisione conviene davvero', asse: 'Analisi' },

  { id: 'c05', icona: '🤝', testo: 'Ascoltare un cliente per capire di cosa ha davvero bisogno', asse: 'Relazione' },
  { id: 'c06', icona: '👋', testo: 'Aiutare un collega nuovo a sentirsi parte del team', asse: 'Relazione' },
  { id: 'c07', icona: '💬', testo: 'Convincere una persona scettica che un\'idea vale', asse: 'Relazione', sec: { asse: 'Leadership', peso: 0.3 } },
  { id: 'c08', icona: '🌉', testo: 'Fare da ponte tra due persone che non si capiscono', asse: 'Relazione' },
  { id: 'c33', icona: '☕', testo: 'Passare la mattina a conoscere le persone di un nuovo progetto', asse: 'Relazione' },
  { id: 'c34', icona: '🫶', testo: 'Stare accanto a qualcuno in un momento difficile', asse: 'Relazione' },
  { id: 'c35', icona: '🎯', testo: 'Capire al volo cosa preoccupa davvero chi hai davanti', asse: 'Relazione' },
  { id: 'c36', icona: '🙂', testo: 'Calmare un cliente arrabbiato e salutarlo soddisfatto', asse: 'Relazione' },

  { id: 'c09', icona: '💡', testo: 'Inventare il nome e l\'immagine di un prodotto nuovo', asse: 'Creatività' },
  { id: 'c10', icona: '✍️', testo: 'Scrivere un testo che emozioni chi lo legge', asse: 'Creatività' },
  { id: 'c11', icona: '🎨', testo: 'Trovare un modo originale per presentare un tema noioso', asse: 'Creatività' },
  { id: 'c12', icona: '📐', testo: 'Progettare qualcosa partendo da un foglio bianco', asse: 'Creatività', sec: { asse: 'Concretezza', peso: 0.3 } },
  { id: 'c37', icona: '🎬', testo: 'Inventare una storia per far conoscere un progetto', asse: 'Creatività' },
  { id: 'c38', icona: '🖌️', testo: 'Immaginare l\'aspetto di uno spazio, di un oggetto o di un sito', asse: 'Creatività' },
  { id: 'c39', icona: '💭', testo: 'Buttare giù cento idee per trovarne una davvero buona', asse: 'Creatività' },
  { id: 'c40', icona: '🪄', testo: 'Dare un tocco personale a qualcosa che tutti fanno uguale', asse: 'Creatività' },

  { id: 'c13', icona: '🧭', testo: 'Imparare da zero uno strumento che non hai mai usato', asse: 'Curiosità' },
  { id: 'c14', icona: '🔭', testo: 'Esplorare un settore che non conosci per capirne le regole', asse: 'Curiosità' },
  { id: 'c15', icona: '📚', testo: 'Approfondire un tema solo perché ti incuriosisce', asse: 'Curiosità' },
  { id: 'c16', icona: '🧪', testo: 'Provare un approccio mai tentato, anche a rischio di sbagliare', asse: 'Curiosità', sec: { asse: 'Creatività', peso: 0.3 } },
  { id: 'c41', icona: '🌍', testo: 'Passare una settimana altrove per vedere come lavorano lì', asse: 'Curiosità' },
  { id: 'c42', icona: '❓', testo: 'Fare domande a un esperto finché non hai capito tutto', asse: 'Curiosità' },
  { id: 'c43', icona: '🛰️', testo: 'Seguire le novità di un campo che cambia ogni mese', asse: 'Curiosità' },
  { id: 'c44', icona: '🧬', testo: 'Capire come funziona davvero qualcosa che usi ogni giorno', asse: 'Curiosità', sec: { asse: 'Analisi', peso: 0.3 } },

  { id: 'c17', icona: '🚩', testo: 'Decidere la direzione di un progetto per tutto il gruppo', asse: 'Leadership' },
  { id: 'c18', icona: '🎙️', testo: 'Guidare una riunione e portarla a una decisione', asse: 'Leadership' },
  { id: 'c19', icona: '🚀', testo: 'Lanciare un progetto tuo e trovare chi ti segua', asse: 'Leadership', sec: { asse: 'Creatività', peso: 0.3 } },
  { id: 'c20', icona: '🌱', testo: 'Far crescere una piccola squadra di persone', asse: 'Leadership', sec: { asse: 'Relazione', peso: 0.3 } },
  { id: 'c45', icona: '🧯', testo: 'Prendere in mano una situazione in cui nessuno sa cosa fare', asse: 'Leadership' },
  { id: 'c46', icona: '📣', testo: 'Presentare una proposta tua davanti ai responsabili', asse: 'Leadership', sec: { asse: 'Relazione', peso: 0.3 } },
  { id: 'c47', icona: '🏁', testo: 'Fissare gli obiettivi di un gruppo e tenerlo sulla rotta', asse: 'Leadership' },
  { id: 'c48', icona: '🔑', testo: 'Avere l\'ultima parola su una decisione importante', asse: 'Leadership' },

  { id: 'c21', icona: '🗂️', testo: 'Mettere ordine in un processo confuso e renderlo chiaro', asse: 'Metodo' },
  { id: 'c22', icona: '🗓️', testo: 'Pianificare un progetto passo per passo, con scadenze precise', asse: 'Metodo' },
  { id: 'c23', icona: '🔍', testo: 'Controllare che ogni dettaglio di un lavoro sia corretto', asse: 'Metodo' },
  { id: 'c24', icona: '📋', testo: 'Creare un sistema per tenere tutto sotto controllo', asse: 'Metodo' },
  { id: 'c49', icona: '✅', testo: 'Scrivere una procedura chiara che chiunque possa seguire', asse: 'Metodo' },
  { id: 'c50', icona: '📦', testo: 'Organizzare un evento perché ogni cosa arrivi al momento giusto', asse: 'Metodo' },
  { id: 'c51', icona: '🧾', testo: 'Tenere i conti di un progetto in perfetto ordine', asse: 'Metodo', sec: { asse: 'Analisi', peso: 0.3 } },
  { id: 'c52', icona: '🔁', testo: 'Rendere più scorrevole un lavoro che si ripete ogni giorno', asse: 'Metodo' },

  { id: 'c25', icona: '🔧', testo: 'Montare, aggiustare o far funzionare qualcosa con le mani', asse: 'Concretezza' },
  { id: 'c26', icona: '🥾', testo: 'Lavorare sul campo invece che dietro una scrivania', asse: 'Concretezza' },
  { id: 'c27', icona: '🧱', testo: 'Vedere a fine giornata un risultato che si può toccare', asse: 'Concretezza' },
  { id: 'c28', icona: '⚙️', testo: 'Usare strumenti o macchinari per realizzare qualcosa', asse: 'Concretezza' },
  { id: 'c53', icona: '🏗️', testo: 'Seguire di persona un cantiere o un allestimento', asse: 'Concretezza' },
  { id: 'c54', icona: '🍳', testo: 'Preparare qualcosa con le mani, dall\'inizio alla fine', asse: 'Concretezza' },
  { id: 'c55', icona: '🧰', testo: 'Risolvere sul posto un problema pratico, tra persone e attrezzi', asse: 'Concretezza' },
  { id: 'c56', icona: '🌿', testo: 'Passare la giornata all\'aperto e in movimento', asse: 'Concretezza' },

  // Aggiunte per il test rapido (Lampo): la Leadership era la dimensione meno
  // stabile, e "spiegare e scrivere" non aveva carte sue. Ognuna pesa su una
  // dimensione sola (più, in piccola parte, una seconda).
  { id: 'c57', icona: '📌', testo: 'Assegnare i compiti e controllare che ognuno sappia cosa fare', asse: 'Leadership', sec: { asse: 'Metodo', peso: 0.3 } },
  { id: 'c58', icona: '🪧', testo: 'Prendere una decisione difficile e spiegarla al gruppo', asse: 'Leadership', sec: { asse: 'Relazione', peso: 0.3 } },
  { id: 'c59', icona: '🤵', testo: 'Rappresentare il gruppo davanti a un cliente importante', asse: 'Leadership', sec: { asse: 'Relazione', peso: 0.3 } },
  { id: 'c60', icona: '🛑', testo: 'Dire di no a una richiesta per proteggere le priorità del gruppo', asse: 'Leadership' },
  { id: 'c61', icona: '🗣️', testo: 'Spiegare un tema difficile in modo che lo capisca chiunque', asse: 'Relazione', sec: { asse: 'Creatività', peso: 0.4 } },
  { id: 'c62', icona: '📝', testo: 'Scrivere una guida chiara che qualcuno userà davvero', asse: 'Creatività', sec: { asse: 'Metodo', peso: 0.3 } },
  { id: 'c63', icona: '🎤', testo: 'Raccontare un risultato complesso a persone che non sono del mestiere', asse: 'Creatività', sec: { asse: 'Relazione', peso: 0.4 } },
  { id: 'c64', icona: '✒️', testo: 'Trovare le parole giuste per un messaggio importante', asse: 'Creatività' },
];

// ─── CAPITOLO 2 · LA TUA GIORNATA ───────────────────────────────
// Tipi: rank (scegli N in ordine), pick (una tra 4), twostep (prima e
// seconda mossa), budget (gettoni da distribuire), energia (cosa dà e cosa
// toglie energia).
//
// Ogni opzione misura sempre la stessa dimensione ("asse"). L'AI riscrive
// le scene nel mondo della persona, con gli stessi colleghi dall'inizio alla
// fine, ma deve restituire le stesse opzioni con le stesse dimensioni: cambia
// la storia, non la misura. Se l'AI non risponde in tempo si usano i testi
// qui sotto.
//
// Segnaposto: {nome} = la persona (se non l'ha detto, la frase si adatta),
// {collega}, {capo}, {cliente} = i colleghi pescati per questo test.
// "eco" = la frase che apre la scena successiva quando la persona sceglie
// quell'opzione: la giornata risponde alle sue scelte.
export const SCENES = [
  {
    id: 'posta', ora: '09:00', tipo: 'rank', scegli: 3,
    titolo: 'I messaggi del mattino',
    testo: 'La giornata comincia con sette messaggi nuovi e il tempo per guardarne solo alcuni.',
    domanda: 'Quali apri per primi? Toccane tre, in ordine.',
    opzioni: [
      { id: 'a', mittente: 'I conti del mese', testo: 'Sono arrivati i numeri del mese: qualcosa non torna', asse: 'Analisi', eco: 'Hai cominciato dai numeri del mese: adesso sai dove guardare.' },
      { id: 'b', mittente: '{collega}, collega', testo: '{nome}, da ieri non riesco ad andare avanti: mi daresti una mano?', asse: 'Relazione', eco: '{collega} ti scrive di nuovo: «Grazie, mi hai salvato la mattinata».' },
      { id: 'c', mittente: '{cliente}, cliente', testo: 'Per la primavera vorrei qualcosa di nuovo: hai un\'idea?', asse: 'Creatività', eco: 'Ti gira già in testa un\'idea per la primavera di {cliente}.' },
      { id: 'd', mittente: 'Formazione', testo: 'Si è liberato un posto in un corso su una cosa che non hai mai fatto', asse: 'Curiosità', eco: 'Il posto nel corso è tuo: si comincia la settimana prossima.' },
      { id: 'e', mittente: '{capo}, responsabile', testo: 'Cerchiamo qualcuno che guidi il nuovo progetto', asse: 'Leadership', eco: '{capo} aspetta di sentire la tua idea per il nuovo progetto.' },
      { id: 'f', mittente: 'I turni', testo: 'Il calendario della settimana va riorganizzato entro oggi', asse: 'Metodo', eco: 'Il calendario della settimana adesso ha un ordine: una cosa in meno.' },
      { id: 'g', mittente: 'Attrezzature', testo: 'È arrivata l\'attrezzatura nuova: vieni a provarla?', asse: 'Concretezza', eco: 'L\'attrezzatura nuova ti aspetta: la provi con le tue mani.' },
    ],
  },
  {
    id: 'riunione', ora: '10:30', tipo: 'pick',
    titolo: 'Uno solo',
    testo: 'Oggi ci sono quattro cose alla stessa ora. Puoi andare a una sola.',
    domanda: 'Quale scegli?',
    opzioni: [
      { id: 'a', testo: 'Capire dai numeri che cosa è andato bene e che cosa no', asse: 'Analisi', eco: 'I numeri ti hanno lasciato due domande da approfondire.' },
      { id: 'b', testo: 'Trovare insieme idee nuove da proporre ai clienti', asse: 'Creatività', eco: 'Una delle tue idee è piaciuta: se ne riparla domani.' },
      { id: 'c', testo: 'Ascoltare un esperto che racconta una novità del settore', asse: 'Curiosità', eco: 'Hai ancora in testa la novità raccontata dall\'esperto.' },
      { id: 'd', testo: 'Provare dal vivo uno strumento di lavoro nuovo', asse: 'Concretezza', eco: 'Lo strumento l\'hai provato con le tue mani: funziona, quasi.' },
    ],
  },
  {
    id: 'avvio', ora: '11:30', tipo: 'pick',
    titolo: 'Il progetto mai fatto',
    testo: '{capo} ti affida un progetto che nessuno, dove lavori, ha mai fatto prima. Hai la mattinata per partire.',
    domanda: 'Da dove cominci?',
    opzioni: [
      { id: 'a', testo: 'Parlo con chi lo userà per capire cosa gli serve', asse: 'Relazione', eco: 'Chi userà il progetto ti ha raccontato cosa gli manca davvero.' },
      { id: 'b', testo: 'Divido il lavoro in fasi con scadenze chiare', asse: 'Metodo', eco: 'Il progetto nuovo ha già le sue fasi e le sue scadenze.' },
      { id: 'c', testo: 'Studio come l\'hanno fatto altrove', asse: 'Curiosità', eco: 'Hai trovato due esempi di come l\'hanno fatto altrove.' },
      { id: 'd', testo: 'Faccio subito una prova pratica per vedere cosa succede', asse: 'Concretezza', eco: 'La prima prova pratica è fatta: adesso sai cosa regge e cosa no.' },
    ],
  },
  {
    id: 'imprevisto', ora: '13:00', tipo: 'twostep',
    titolo: 'L\'imprevisto',
    testo: 'Rientri dalla pausa e {capo} ti ferma: «{nome}, {cliente} ha anticipato la consegna a domani mattina».',
    domanda: 'Qual è la tua prima mossa?',
    domanda2: 'E subito dopo?',
    opzioni: [
      { id: 'a', testo: 'Guardo i numeri: cosa è davvero indispensabile per domani', asse: 'Analisi', eco: 'Hai capito cosa è davvero indispensabile per domani.' },
      { id: 'b', testo: 'Chiamo {cliente} per capire cosa conta di più', asse: 'Relazione', eco: '{cliente} ti ha detto cosa conta davvero: il resto può aspettare.' },
      { id: 'c', testo: 'Riunisco il team e divido i compiti in cinque minuti', asse: 'Leadership', eco: 'Il team si è diviso i compiti in cinque minuti, come avevi proposto.' },
      { id: 'd', testo: 'Rifaccio il piano ora per ora e lo condivido', asse: 'Metodo', eco: 'Il nuovo piano, ora per ora, ce l\'hanno già tutti.' },
    ],
  },
  {
    id: 'budget', ora: '15:00', tipo: 'budget', gettoni: 10, max: 5,
    titolo: 'Carta bianca',
    testo: '{capo} ti dà carta bianca sul progetto: decidi tu dove mettere le energie del gruppo. Hai 10 gettoni da distribuire.',
    domanda: 'Dove li metti?',
    opzioni: [
      { id: 'a', testo: 'Studiare i dati prima di decidere', asse: 'Analisi', eco: 'Hai deciso di partire dai dati: il progetto avrà basi solide.' },
      { id: 'b', testo: 'Parlare con le persone coinvolte', asse: 'Relazione', eco: 'Le persone coinvolte sanno che le ascolterai prima di decidere.' },
      { id: 'c', testo: 'Inventare idee e prototipi', asse: 'Creatività', eco: 'Le idee per il progetto hanno già riempito una pagina.' },
      { id: 'd', testo: 'Esplorare soluzioni mai provate', asse: 'Curiosità', eco: 'Hai tre soluzioni mai provate da esplorare.' },
      { id: 'e', testo: 'Guidare il gruppo e decidere', asse: 'Leadership', eco: 'Il gruppo sa che sul progetto la direzione la dai tu.' },
      { id: 'f', testo: 'Un piano preciso, con tappe e controlli', asse: 'Metodo', eco: 'Il piano del progetto ha tappe e controlli precisi.' },
      { id: 'g', testo: 'Provare subito sul campo', asse: 'Concretezza', eco: 'Domani si prova sul campo: hai già preparato tutto.' },
    ],
  },
  {
    id: 'libere', ora: '16:30', tipo: 'pick',
    titolo: 'Due ore libere',
    testo: 'Un impegno salta e ti ritrovi con due ore libere prima di sera.',
    domanda: 'Come le usi?',
    opzioni: [
      { id: 'a', testo: 'Lavoro a un\'idea mia che mi gira in testa da giorni', asse: 'Creatività', eco: 'L\'idea che ti girava in testa adesso è su carta.' },
      { id: 'b', testo: 'Preparo una proposta da portare a {capo} domani', asse: 'Leadership', eco: 'La proposta per {capo} è pronta per domani.' },
      { id: 'c', testo: 'Seguo un corso su qualcosa che non conosco', asse: 'Curiosità', eco: 'In due ore hai imparato qualcosa che stamattina non sapevi.' },
      { id: 'd', testo: 'Metto in ordine materiali e scadenze della settimana', asse: 'Metodo', eco: 'Materiali e scadenze della settimana sono finalmente in ordine.' },
    ],
  },
  {
    id: 'fine', ora: '18:00', tipo: 'energia', max: 2,
    titolo: 'Fine giornata',
    testo: 'La giornata è finita. Ripensi a com\'è andata.',
    domanda: 'Quali momenti ti hanno dato più energia? Scegline fino a due.',
    domanda2: 'E cosa te ne ha tolta di più?',
    opzioni: [
      { id: 'a', testo: 'Quando i numeri hanno finalmente avuto senso', asse: 'Analisi' },
      { id: 'b', testo: 'Una conversazione vera con qualcuno', asse: 'Relazione' },
      { id: 'c', testo: 'Quando ti è venuta un\'idea nuova', asse: 'Creatività' },
      { id: 'd', testo: 'Quando hai scoperto qualcosa che non sapevi', asse: 'Curiosità' },
      { id: 'e', testo: 'Quando il gruppo ha seguito la tua proposta', asse: 'Leadership' },
      { id: 'f', testo: 'Quando tutto è andato secondo i piani', asse: 'Metodo' },
      { id: 'g', testo: 'Quando hai visto il risultato concreto del lavoro', asse: 'Concretezza' },
    ],
    opzioni2: [
      { id: 'a', testo: 'Ore passate a rifare i conti', asse: 'Analisi' },
      { id: 'b', testo: 'Una riunione dopo l\'altra, sempre tra persone', asse: 'Relazione' },
      { id: 'c', testo: 'Dover inventare qualcosa da zero, senza indicazioni', asse: 'Creatività' },
      { id: 'd', testo: 'Dover imparare in fretta una cosa nuova', asse: 'Curiosità' },
      { id: 'e', testo: 'Dover decidere per tutti', asse: 'Leadership' },
      { id: 'f', testo: 'Seguire procedure rigide, passo per passo', asse: 'Metodo' },
      { id: 'g', testo: 'Stare in piedi e in movimento tutto il giorno', asse: 'Concretezza' },
    ],
  },
];

// Scene in più, solo per il test rapido (soloLampo: il test a capitoli non le
// mostra): una sulla Leadership e una sul "spiegare e scrivere".
SCENES.push(
  {
    id: 'stallo', ora: '14:30', tipo: 'pick', soloLampo: true,
    titolo: 'Il gruppo è fermo',
    testo: '{collega}, {capo} e altre due persone discutono da due ore su quale strada scegliere: nessuno cede.',
    domanda: 'Cosa fai?',
    opzioni: [
      { id: 'a', testo: 'Propongo una direzione e chiedo chi ci sta', asse: 'Leadership', eco: 'Il gruppo ha una direzione: qualcuno la contesta, ma si riparte.' },
      { id: 'b', testo: 'Chiedo a ciascuno cosa lo preoccupa davvero', asse: 'Relazione', eco: 'Ognuno ha detto la sua paura: il clima è già più leggero.' },
      { id: 'c', testo: 'Metto sul tavolo i dati per confrontare le due strade', asse: 'Analisi', eco: 'Con i numeri davanti, le due strade sembrano meno lontane.' },
      { id: 'd', testo: 'Propongo una terza strada a cui nessuno aveva pensato', asse: 'Creatività', eco: 'La terza strada ha fatto cadere la tensione: ora se ne parla.' },
    ],
  },
  {
    id: 'spiegare', ora: '16:00', tipo: 'pick', soloLampo: true,
    titolo: 'Spiegarlo a chi non è del mestiere',
    testo: 'Devi presentare un risultato complesso a persone che non conoscono l\'argomento.',
    domanda: 'Da dove cominci?',
    opzioni: [
      { id: 'a', testo: 'Scrivo una storia che parte da un esempio concreto', asse: 'Creatività', eco: 'L\'esempio concreto ha fatto sorridere la sala: adesso ascoltano.' },
      { id: 'b', testo: 'Chiedo a loro cosa vogliono sapere e parto da lì', asse: 'Relazione', eco: 'Le loro domande hanno guidato tutto: nessuno si è perso.' },
      { id: 'c', testo: 'Preparo uno schema di tre punti chiari', asse: 'Metodo', eco: 'Tre punti, in ordine: tutti sanno dove siete arrivati.' },
      { id: 'd', testo: 'Scelgo i pochi dati che contano e li rendo semplici', asse: 'Analisi', eco: 'Pochi numeri, ben scelti: il messaggio è chiaro.' },
    ],
  },
);

// La giornata viene scritta dall'AI in due metà, in parallelo: la mattina
// serve per prima, il pomeriggio ha più tempo per arrivare.
export const GIORNATA = {
  mattina: ['posta', 'riunione', 'avvio'],
  pomeriggio: ['imprevisto', 'budget', 'libere', 'fine'],
};

// ─── CAPITOLO 3 · SCELTE DIFFICILI ──────────────────────────────
// Un dilemma per ogni coppia di dimensioni (21). Il motore ne propone 4-6,
// scegliendo le coppie dove il profilo è ancora più incerto. L'AI li
// riambienta nel mondo della persona, come il seguito della sua giornata.
export const DILEMMAS = [
  { id: 'd01', a: { testo: 'Un pomeriggio a scoprire cosa raccontano i dati', asse: 'Analisi' }, b: { testo: 'Un pomeriggio a capire cosa pensano le persone', asse: 'Relazione' } },
  { id: 'd02', a: { testo: 'Trovare la risposta giusta con un ragionamento rigoroso', asse: 'Analisi' }, b: { testo: 'Trovare una risposta che nessuno aveva immaginato', asse: 'Creatività' } },
  { id: 'd03', a: { testo: 'Capire alla perfezione come funziona una cosa', asse: 'Analisi' }, b: { testo: 'Scoprire tante cose nuove, anche solo in superficie', asse: 'Curiosità' } },
  { id: 'd04', a: { testo: 'Essere chi trova la soluzione', asse: 'Analisi' }, b: { testo: 'Essere chi decide quale soluzione adottare', asse: 'Leadership' } },
  { id: 'd05', a: { testo: 'Analizzare un problema mai visto prima', asse: 'Analisi' }, b: { testo: 'Far funzionare alla perfezione un processo che già esiste', asse: 'Metodo' } },
  { id: 'd06', a: { testo: 'Lavorare su modelli e numeri', asse: 'Analisi' }, b: { testo: 'Lavorare su oggetti che puoi toccare e costruire', asse: 'Concretezza' } },
  { id: 'd07', a: { testo: 'Una giornata di incontri e conversazioni', asse: 'Relazione' }, b: { testo: 'Una giornata da solo a creare qualcosa di tuo', asse: 'Creatività' } },
  { id: 'd08', a: { testo: 'Un lavoro che ti fa conoscere tante persone', asse: 'Relazione' }, b: { testo: 'Un lavoro che ti fa imparare sempre cose nuove', asse: 'Curiosità' } },
  { id: 'd09', a: { testo: 'Essere la persona su cui tutti possono contare', asse: 'Relazione' }, b: { testo: 'Essere la persona che indica la strada', asse: 'Leadership' } },
  { id: 'd10', a: { testo: 'Risolvere un problema parlando con chi è coinvolto', asse: 'Relazione' }, b: { testo: 'Risolvere un problema rimettendo ordine nelle regole', asse: 'Metodo' } },
  { id: 'd11', a: { testo: 'Aiutare qualcuno ascoltandolo davvero', asse: 'Relazione' }, b: { testo: 'Aiutare qualcuno sistemando ciò che non funziona', asse: 'Concretezza' } },
  { id: 'd12', a: { testo: 'Inventare qualcosa che ancora non esiste', asse: 'Creatività' }, b: { testo: 'Scoprire qualcosa che esiste ma non conoscevi', asse: 'Curiosità' } },
  { id: 'd13', a: { testo: 'Avere l\'idea', asse: 'Creatività' }, b: { testo: 'Convincere tutti a realizzarla', asse: 'Leadership' } },
  { id: 'd14', a: { testo: 'Massima libertà, nessuna regola', asse: 'Creatività' }, b: { testo: 'Regole chiare, risultato garantito', asse: 'Metodo' } },
  { id: 'd15', a: { testo: 'Immaginare come potrebbe essere', asse: 'Creatività' }, b: { testo: 'Realizzarlo davvero, pezzo per pezzo', asse: 'Concretezza' } },
  { id: 'd16', a: { testo: 'Esplorare da solo una strada nuova', asse: 'Curiosità' }, b: { testo: 'Guidare un gruppo su una strada già tracciata', asse: 'Leadership' } },
  { id: 'd17', a: { testo: 'Una settimana sempre diversa, tutta da inventare', asse: 'Curiosità' }, b: { testo: 'Una settimana ben pianificata, senza sorprese', asse: 'Metodo' } },
  { id: 'd18', a: { testo: 'Un corso su un tema affascinante', asse: 'Curiosità' }, b: { testo: 'Una giornata sul campo a fare', asse: 'Concretezza' } },
  { id: 'd19', a: { testo: 'Decidere in fretta con poche informazioni', asse: 'Leadership' }, b: { testo: 'Prendersi il tempo per fare tutto per bene', asse: 'Metodo' } },
  { id: 'd20', a: { testo: 'Coordinare il lavoro degli altri', asse: 'Leadership' }, b: { testo: 'Fare tu il lavoro, con le tue mani', asse: 'Concretezza' } },
  { id: 'd21', a: { testo: 'Un piano perfetto sulla carta', asse: 'Metodo' }, b: { testo: 'Un risultato concreto, anche se imperfetto', asse: 'Concretezza' } },
];

// Coppie in più per il test rapido: un secondo duello per le dimensioni con
// meno segnale (Leadership) e tre sul "spiegare e scrivere", che nelle prime
// coppie non c'era. Ogni test pesca al massimo una volta da ciascuna coppia di
// dimensioni quando può (vedi la penalità in pickDilemma).
DILEMMAS.push(
  { id: 'e01', a: { testo: 'Spiegare a voce un tema difficile a un gruppo', asse: 'Relazione' }, b: { testo: 'Scrivere con calma un testo che lo spieghi bene', asse: 'Creatività' } },
  { id: 'e02', a: { testo: 'Scoprire cosa dicono davvero i numeri', asse: 'Analisi' }, b: { testo: 'Trovare le parole per farlo capire a tutti', asse: 'Creatività' } },
  { id: 'e03', a: { testo: 'Approfondire un tema da solo, fino in fondo', asse: 'Curiosità' }, b: { testo: 'Spiegarlo agli altri in modo che lo capiscano', asse: 'Relazione' } },
  { id: 'e04', a: { testo: 'Prendermi la responsabilità di decidere', asse: 'Leadership' }, b: { testo: 'Preparare i dati perché decida chi ha l\'ultima parola', asse: 'Analisi' } },
  { id: 'e05', a: { testo: 'Convincere il gruppo a seguire la mia proposta', asse: 'Leadership' }, b: { testo: 'Ascoltare ognuno finché emerge una soluzione condivisa', asse: 'Relazione' } },
  { id: 'e06', a: { testo: 'Decidere la linea e guidare il gruppo', asse: 'Leadership' }, b: { testo: 'Dare forma alle idee che il gruppo sceglie', asse: 'Creatività' } },
  { id: 'e07', a: { testo: 'Guidare un progetto nuovo, anche senza tutte le risposte', asse: 'Leadership' }, b: { testo: 'Studiare il tema da esperto, senza guidare nessuno', asse: 'Curiosità' } },
  { id: 'e08', a: { testo: 'Muovermi per primo e correggere strada facendo', asse: 'Leadership' }, b: { testo: 'Preparare ogni passaggio prima di partire', asse: 'Metodo' } },
  { id: 'e09', a: { testo: 'Rappresentare il gruppo con il cliente', asse: 'Leadership' }, b: { testo: 'Seguire io i lavori in prima persona', asse: 'Concretezza' } },
);

export const DILEMMI_MIN = 4;
export const DILEMMI_MAX = 6;

// ─── FAMIGLIE DI RUOLI CHE SI CONFONDONO ────────────────────────
// Alcuni ruoli hanno quasi lo stesso profilo sulle 7 dimensioni (chi
// programma, chi difende i sistemi e chi analizza dati; chi scrive testi, chi
// gestisce i canali e chi progetta l'aspetto). Le 7 dimensioni da sole non
// li separano. Con "più precisione", se due o più dei tre ruoli sono della
// stessa famiglia, le prime mosse sono scene su COSA si fa di giorno in
// giorno: ogni risposta dà un piccolo vantaggio (+2) ai ruoli di quella
// scelta e toglie un poco (−0,7) agli altri della famiglia. Vedi
// bonusFamiglia in v2-engine.js. Compaiono solo in "più precisione": mai nel
// test a capitoli né nelle prime 20 mosse. Dicono QUALE mestiere, non com'è
// fatta la persona: non entrano nel calcolo delle 7 dimensioni. "asse" è la
// dimensione che più distingue i ruoli di quell'opzione dal resto della
// famiglia (dai profili in v2-roles.js): serve solo alla simulazione.
const famiglia = (id, nome, ruoli, scene) => ({ id, nome, ruoli, scene });
export const FAMIGLIE = [
  famiglia('tecnologia', 'Tecnologia e dati', [
    'sviluppatore-software', 'sviluppatore-frontend', 'qa-tester', 'devops', 'cybersecurity', 'ai-engineer', 'data-scientist', 'data-analyst', 'solution-architect', 'tecnico-it',
  ], [
    {
      id: 'fam-tech-1', titolo: 'Un sistema ha un problema serio',
      testo: 'Un servizio importante rallenta e a volte si ferma. Tutti guardano te.',
      domanda: 'Cosa ti attira di più?',
      opzioni: [
        { id: 'a', testo: 'Costruire la parte che manca, riga dopo riga', asse: 'Creatività', ruoli: ['sviluppatore-software', 'sviluppatore-frontend'], eco: 'Hai aperto l\'editor: in un\'ora il pezzo mancante è al suo posto.' },
        { id: 'b', testo: 'Cercare dove qualcuno potrebbe attaccarlo, e chiudere i buchi', asse: 'Metodo', ruoli: ['cybersecurity', 'qa-tester'], eco: 'Hai provato a romperlo in tre modi: due hanno funzionato, ora sono chiusi.' },
        { id: 'c', testo: 'Studiare i dati per capire perché succede e cosa succederà', asse: 'Analisi', ruoli: ['data-scientist', 'data-analyst', 'ai-engineer'], eco: 'Nei numeri c\'era uno schema: ora si può prevedere quando succede.' },
        { id: 'd', testo: 'Disegnare come le parti devono stare insieme per reggere nel tempo', asse: 'Concretezza', ruoli: ['solution-architect', 'devops', 'tecnico-it'], eco: 'Hai ridisegnato il collegamento tra i pezzi: ora regge anche con più utenti.' },
      ],
    },
    {
      id: 'fam-tech-2', titolo: 'La giornata che ti piacerebbe in un team tecnico',
      testo: 'Immagina una settimana intera di lavoro tra computer e colleghi.',
      domanda: 'Quale giornata ti somiglia di più?',
      opzioni: [
        { id: 'a', testo: 'Ore di codice, in silenzio, a far funzionare una cosa nuova', asse: 'Creatività', ruoli: ['sviluppatore-software', 'sviluppatore-frontend', 'ai-engineer'], eco: 'Il tempo è volato: a fine giornata c\'è una funzione in più.' },
        { id: 'b', testo: 'Provare a bucare, testare, scoprire cosa si rompe prima degli altri', asse: 'Metodo', ruoli: ['cybersecurity', 'qa-tester'], eco: 'Hai trovato un difetto che nessuno aveva visto: il team ti ringrazia.' },
        { id: 'c', testo: 'Fare ipotesi sui dati, provare modelli, leggere i risultati', asse: 'Analisi', ruoli: ['data-scientist', 'data-analyst'], eco: 'Il modello funziona meglio di ieri: è il momento di capire perché.' },
        { id: 'd', testo: 'Tenere in piedi i sistemi e aiutare chi li usa', asse: 'Relazione', ruoli: ['devops', 'tecnico-it', 'solution-architect'], eco: 'Tutto ha girato: nessuno si è accorto di nulla, ed è il tuo successo.' },
      ],
    },
  ]),
  famiglia('comunicazione', 'Comunicazione e contenuti', [
    'copywriter', 'content-strategist', 'social-media-manager', 'giornalista', 'ufficio-stampa', 'art-director', 'videomaker', 'ux-designer', 'marketing-specialist', 'brand-manager',
  ], [
    {
      id: 'fam-comm-1', titolo: 'Un messaggio da far arrivare a tante persone',
      testo: 'Un prodotto nuovo deve farsi conoscere in due settimane.',
      domanda: 'Cosa ti piace fare di più?',
      opzioni: [
        { id: 'a', testo: 'Scrivere il testo giusto, parola per parola', asse: 'Curiosità', ruoli: ['copywriter', 'giornalista', 'ufficio-stampa'], eco: 'Dopo quattro versioni la frase finalmente suona vera.' },
        { id: 'b', testo: 'Scegliere i canali, pubblicare ogni giorno e guardare come va', asse: 'Analisi', ruoli: ['social-media-manager', 'marketing-specialist'], eco: 'Il post della sera ha avuto più risposte di quelli della settimana.' },
        { id: 'c', testo: 'Costruire un piano di contenuti per mesi, con temi e obiettivi', asse: 'Leadership', ruoli: ['content-strategist', 'brand-manager'], eco: 'Il piano ha un filo: ogni contenuto rimanda al successivo.' },
        { id: 'd', testo: 'Disegnare come appare e come si usa: immagini, schermate, video', asse: 'Concretezza', ruoli: ['art-director', 'videomaker', 'ux-designer'], eco: 'La prima bozza visiva ha fatto dire a tutti: «Ecco, è questo».' },
      ],
    },
    {
      id: 'fam-comm-2', titolo: 'La giornata ideale in un team creativo',
      testo: 'Immagina di lavorare in un\'agenzia di comunicazione.',
      domanda: 'Quale giornata ti somiglia di più?',
      opzioni: [
        { id: 'a', testo: 'In silenzio a scrivere e riscrivere finché il testo suona giusto', asse: 'Curiosità', ruoli: ['copywriter', 'giornalista'], eco: 'Alle sei il testo era finalmente fatto: lo rileggi e lo lasci stare.' },
        { id: 'b', testo: 'A rispondere ai commenti e a seguire cosa funziona, ora per ora', asse: 'Relazione', ruoli: ['social-media-manager', 'ufficio-stampa'], eco: 'Hai colto in tempo un commento che stava diventando un caso: l\'hai chiuso bene.' },
        { id: 'c', testo: 'A parlare con le persone per capire cosa vogliono e portarlo al team', asse: 'Analisi', ruoli: ['content-strategist', 'marketing-specialist', 'brand-manager'], eco: 'Dalle conversazioni è uscita un\'idea che non c\'era in nessun piano.' },
        { id: 'd', testo: 'A provare idee visive e rifarle dieci volte', asse: 'Concretezza', ruoli: ['art-director', 'ux-designer', 'videomaker'], eco: 'La decima versione è quella buona: la scarti, torni alla settima.' },
      ],
    },
  ]),
];
for (const f of FAMIGLIE) {
  for (const s of f.scene) {
    SCENES.push({ ora: '·', tipo: 'pick', soloLampo: true, soloAffina: true, famiglia: f.id, ...s });
  }
}
