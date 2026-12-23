// RoleFit, i contenuti del test per le aziende (Lampo aziende).
//
// Chi risponde descrive UN ruolo, con parole di lavoro quotidiano. Le sette
// dimensioni sono le stesse del test delle persone (AXES in v2-items.js) e ogni
// risposta che misura è legata a una di loro: il legame sta scritto qui, quindi
// non lo decide mai l'AI.

import { MONDI } from './v2-items.js';

// ─── CONTESTO ──────────────────────────────────────────────────
export const LIVELLI = [
  { id: 'junior', testo: 'Alle prime esperienze' },
  { id: 'esperto', testo: 'Con qualche anno di esperienza' },
  { id: 'senior', testo: 'Senior, con molta autonomia' },
  { id: 'guida', testo: 'Guida altre persone' },
];
export const FUNZIONI = [
  { id: 'vendite', testo: 'Vendite e clienti' },
  { id: 'operazioni', testo: 'Produzione, logistica, operazioni' },
  { id: 'tecnologia', testo: 'Tecnologia e dati' },
  { id: 'amministrazione', testo: 'Amministrazione, finanza, legale' },
  { id: 'comunicazione', testo: 'Marketing, comunicazione, prodotto' },
  { id: 'persone', testo: 'Risorse umane, formazione, cura' },
  { id: 'servizi', testo: 'Negozio, ristorazione, accoglienza' },
  { id: 'altro', testo: 'Un\'altra funzione' },
];
// Gli stessi settori che le persone scelgono nel loro test (MONDI in v2-items.js).
const ID_SETTORI = ['tecnologia', 'finanza', 'sanita', 'industria', 'moda', 'commercio', 'media', 'arte', 'turismo', 'istruzione', 'pubblico', 'edilizia', 'difesa'];
export const SETTORI = [...MONDI.map((testo, i) => ({ id: ID_SETTORI[i], testo })), { id: 'altro', testo: 'Un altro settore' }];
export const COMPILA = [
  { id: 'responsabile', testo: 'Chi lavorerà ogni giorno con questa persona', breve: 'chi ci lavorerà insieme ogni giorno' },
  { id: 'titolare', testo: 'Titolare o direzione', breve: 'titolare o direzione' },
  { id: 'hr', testo: 'Risorse umane', breve: 'risorse umane' },
  { id: 'altro', testo: 'Qualcun altro, per conto dell\'azienda', breve: 'qualcun altro per conto dell\'azienda' },
];
export const MOTIVI = [
  { id: 'crescita', testo: 'Il lavoro è cresciuto e serve una persona in più', breve: 'il lavoro è cresciuto' },
  { id: 'sostituzione', testo: 'Dobbiamo sostituire chi è andato via', breve: 'una sostituzione' },
  { id: 'nuovo', testo: 'È un ruolo che prima non c\'era', breve: 'un ruolo che prima non c\'era' },
];

// ─── DUELLI E CURSORI ──────────────────────────────────────────
export const DUELLI = [
  { id: 'consegna', intro: 'C\'è un lavoro da consegnare venerdì.', domanda: 'Cosa preferite ricevere?',
    a: { testo: 'Un\'idea brillante, ma lunedì', asse: 'Creatività' }, b: { testo: 'Un lavoro normale, venerdì', asse: 'Metodo' } },
  { id: 'riunione', intro: 'È appena finita una riunione difficile.', domanda: 'Cosa vi fa dire che è andata bene?',
    a: { testo: 'Ha rimesso tutti d\'accordo', asse: 'Relazione' }, b: { testo: 'Ha trovato l\'errore nei numeri', asse: 'Analisi' } },
  { id: 'ora', intro: 'In una settimana piena si libera un\'ora.', domanda: 'Come vorreste che la usasse?',
    a: { testo: 'Per imparare uno strumento nuovo', asse: 'Curiosità' }, b: { testo: 'Per finire una cosa rimasta aperta', asse: 'Concretezza' } },
  { id: 'disaccordo', intro: 'Due colleghi non si trovano d\'accordo e il lavoro è fermo.', domanda: 'Cosa vi serve di più?',
    a: { testo: 'Che decida lei e si riparta', asse: 'Leadership' }, b: { testo: 'Che li ascolti finché si capiscono', asse: 'Relazione' } },
];
export const CURSORI = [
  { id: 'problema', intro: 'Quando c\'è un problema, la persona giusta…',
    a: { testo: 'decide da sé e poi ve lo racconta', asse: 'Leadership' }, b: { testo: 'controlla la procedura e si confronta prima', asse: 'Metodo' } },
  { id: 'proposta', intro: 'Quando vuole convincervi di qualcosa, la persona giusta…',
    a: { testo: 'porta numeri e confronti', asse: 'Analisi' }, b: { testo: 'porta un\'idea che non avevate pensato', asse: 'Creatività' } },
  { id: 'routine', intro: 'Quando il lavoro si ripete, la persona giusta…',
    a: { testo: 'cerca qualcosa di nuovo da imparare', asse: 'Curiosità' }, b: { testo: 'lo tiene in ordine giorno dopo giorno', asse: 'Metodo' } },
];

// ─── SCENE ─────────────────────────────────────────────────────
// Quattro scene, una versione per funzione. Le quattro dimensioni di ogni scena
// sono sempre le stesse: cambia la situazione, non la misura. Sono anche la
// riserva quando l'AI non ha ancora pronta la versione su misura.
export const SCENE_ASSI = {
  regola: ['Metodo', 'Relazione', 'Analisi', 'Leadership'],
  silenzio: ['Relazione', 'Creatività', 'Analisi', 'Concretezza'],
  inizio: ['Curiosità', 'Metodo', 'Relazione', 'Concretezza'],
  strada: ['Leadership', 'Creatività', 'Curiosità', 'Concretezza'],
};
export const SCENE_ORDINE = Object.keys(SCENE_ASSI);
const DOMANDE_SCENA = {
  regola: 'Cosa fa la persona che cercate?',
  silenzio: 'Come vorreste che si muovesse?',
  inizio: 'Cosa vi farebbe più piacere vedere?',
  strada: 'Quale mossa vi convince di più?',
};
// Testi delle opzioni nell'ordine di SCENE_ASSI.
const T = {
  vendite: {
    regola: ['Lo sconto fuori regola', 'Un cliente storico chiede il 30% di sconto, oltre il limite, e vuole risposta entro sera.',
      'Segue le regole e propone un\'alternativa prevista', 'Chiama il cliente e cerca di capire cosa c\'è sotto', 'Calcola quanto vale il cliente e quanto costa lo sconto', 'Prende una decisione e se ne assume la responsabilità'],
    silenzio: ['Il cliente sparito', 'Un cliente interessato non risponde da due settimane.',
      'Lo chiama per sapere come sta andando, senza vendere', 'Gli manda una proposta diversa, che non si aspetta', 'Rilegge i passaggi per capire dove si è fermato', 'Passa a trovarlo o gli porta una prova da toccare'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e conosce ancora poco i vostri prodotti.',
      'Fa domande e studia anche quello che non le serve subito', 'Mette in ordine contatti, appunti e scadenze', 'Si presenta ai clienti e lega con i colleghi', 'Esce subito in affiancamento e prova a vendere'],
    strada: ['Il trimestre storto', 'Le vendite calano e la solita presentazione non funziona più.',
      'Propone una direzione e porta il gruppo a seguirla', 'Reinventa la presentazione da zero', 'Va a vedere come fanno altri settori', 'Prova subito tre visite in modo diverso e vede cosa succede'],
  },
  operazioni: {
    regola: ['La consegna fuori programma', 'Un reparto chiede di far passare avanti un ordine, saltando i controlli previsti.',
      'Fa i controlli e trova un posto nel programma', 'Parla con il reparto per capire l\'urgenza vera', 'Verifica quali ordini ritardano e quanto costa', 'Decide chi passa prima e lo comunica a tutti'],
    silenzio: ['Il fornitore fermo', 'Un fornitore importante è in ritardo e non dà spiegazioni.',
      'Lo chiama e cerca di capire cosa gli sta succedendo', 'Trova un modo diverso per fare senza quel pezzo', 'Guarda lo storico dei ritardi e stima quando arriva', 'Va sul posto e torna con quello che c\'è'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e il lavoro da voi ha i suoi ritmi.',
      'Chiede perché si fa così e studia ogni passaggio', 'Impara la procedura e la segue alla lettera', 'Conosce chi lavora con lei e si fa dare una mano', 'Si mette al lavoro accanto agli altri dal primo giorno'],
    strada: ['Lo stesso guasto', 'Lo stesso intoppo si ripete ogni settimana e la solita riparazione dura poco.',
      'Riunisce chi serve e stabilisce come procedere', 'Immagina un modo diverso di organizzare il passaggio', 'Cerca come lo hanno risolto altrove', 'Smonta, prova una modifica e guarda se tiene'],
  },
  tecnologia: {
    regola: ['La scorciatoia', 'Un cliente vuole una modifica per domani: si può fare solo saltando le verifiche.',
      'Fa le verifiche e propone una data realistica', 'Sente il cliente per capire cosa gli serve davvero', 'Stima quanto è probabile che qualcosa si rompa', 'Sceglie cosa fare e avvisa tutti della decisione'],
    silenzio: ['Il progetto in stallo', 'Un progetto è fermo da due settimane e nessuno dice perché.',
      'Parla con le persone coinvolte, una alla volta', 'Propone un\'impostazione che nessuno aveva considerato', 'Ripercorre i dati per trovare il punto in cui si è bloccato', 'Costruisce una prima versione che funziona e la mostra'],
    inizio: ['Il primo mese', 'La persona trova sistemi che non conosce e poca documentazione.',
      'Esplora tutto, anche le parti che non le toccano', 'Scrive la documentazione che manca', 'Chiede aiuto ai colleghi e crea un buon rapporto', 'Sistema un piccolo problema reale già la prima settimana'],
    strada: ['La soluzione che non regge', 'Il sistema rallenta e il solito rimedio non basta più.',
      'Indica una direzione e convince il gruppo a seguirla', 'Disegna una soluzione del tutto diversa', 'Studia una tecnologia che non avete mai usato', 'Prova una modifica piccola oggi stesso'],
  },
  amministrazione: {
    regola: ['Il documento che manca', 'Un collega chiede un pagamento urgente, ma manca un documento.',
      'Aspetta il documento e spiega come ottenerlo in fretta', 'Va dal collega e cerca con lui una soluzione', 'Controlla importi, scadenze e rischi prima di rispondere', 'Autorizza o rifiuta e ne risponde in prima persona'],
    silenzio: ['La fattura non pagata', 'Un cliente non paga da due mesi e non risponde ai solleciti.',
      'Lo chiama con calma per capire se è in difficoltà', 'Inventa un accordo su misura per sbloccare la cosa', 'Ricostruisce lo storico e misura quanto siete esposti', 'Va a parlargli di persona e torna con una data'],
    inizio: ['Il primo mese', 'La persona arriva durante una chiusura, con tante regole vostre da imparare.',
      'Chiede il perché di ogni regola e approfondisce da sé', 'Si fa una lista di controlli e la rispetta', 'Conosce i colleghi degli altri uffici', 'Prende un pezzo di lavoro e lo porta a termine'],
    strada: ['Il conto che non torna', 'Ogni mese lo stesso conteggio richiede due giorni di correzioni.',
      'Convoca chi serve e fissa come si farà', 'Ripensa il conteggio partendo da un\'altra idea', 'Studia come lo gestiscono altre aziende', 'Prepara una versione corretta e la prova subito'],
  },
  comunicazione: {
    regola: ['La campagna di stasera', 'La direzione vuole pubblicare stasera un testo che nessuno ha ancora approvato.',
      'Fa il giro delle approvazioni, anche se si slitta', 'Parla con la direzione per capire da dove nasce la fretta', 'Guarda i dati delle uscite passate e valuta il rischio', 'Decide se pubblicare e se ne prende la responsabilità'],
    silenzio: ['Il pubblico che non risponde', 'L\'ultima iniziativa è passata nel silenzio.',
      'Chiama qualche cliente e chiede cosa ne pensa', 'Propone un\'idea che sorprende', 'Studia i numeri per capire dove si perdono le persone', 'Prepara subito una nuova versione e la mette alla prova'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e deve capire il vostro mondo.',
      'Legge, guarda e prova tutto, anche i concorrenti', 'Prepara un calendario chiaro con chi fa cosa', 'Passa tempo con vendite e assistenza', 'Pubblica una prima cosa piccola entro la settimana'],
    strada: ['Le solite idee', 'Le ultime campagne si assomigliano e rendono sempre meno.',
      'Sceglie una direzione e porta gli altri a crederci', 'Arriva con un\'idea che nessuno aveva mai proposto', 'Va a cercare spunti in mondi lontani dal vostro', 'Realizza due prove veloci e vede quale funziona'],
  },
  persone: {
    regola: ['L\'eccezione', 'Una persona chiede un\'eccezione alle regole, con un buon motivo.',
      'Applica la regola e spiega bene il perché', 'Si siede con lei e ascolta tutta la storia', 'Guarda i casi simili e cosa è successo dopo', 'Decide se concederla e lo comunica con chiarezza'],
    silenzio: ['Chi si è chiuso', 'Una persona che partecipava sempre da due settimane non parla più.',
      'Trova un momento tranquillo per stare con lei', 'Propone un\'attività diversa dal solito', 'Mette insieme i segnali per capire da cosa dipende', 'Le dà una mano concreta con quello che ha da fare'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e ha davanti persone che non conosce.',
      'Osserva, fa domande e si informa per conto suo', 'Prepara un programma ordinato e lo segue', 'Impara i nomi e le storie di tutti', 'Si rende utile da subito nelle cose pratiche'],
    strada: ['Il modo di sempre', 'Un\'attività che fate da anni con le persone coinvolge sempre meno.',
      'Prende in mano la cosa e coinvolge gli altri', 'Inventa un modo completamente nuovo di farla', 'Va a vedere come lavorano altre realtà', 'Cambia una cosa sola già dalla prossima volta'],
  },
  servizi: {
    regola: ['La richiesta alla cassa', 'Un cliente chiede un rimborso che le vostre regole non prevedono, e c\'è gente in attesa.',
      'Spiega la regola e offre quello che prevede', 'Lo ascolta e lo fa sentire accolto', 'Controlla cosa è successo e quanto vi costa dire di sì', 'Decide sul momento, senza chiamare nessuno'],
    silenzio: ['Il cliente abituale', 'Un cliente che veniva ogni settimana non si vede da un mese.',
      'Gli scrive due righe per sapere come sta', 'Pensa a una sorpresa per farlo tornare', 'Guarda se manca solo lui o se calano in tanti', 'Prepara quello che gli piaceva, per quando torna'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e il sabato è pieno di gente.',
      'Chiede tutto di quello che offrite e di chi lo sceglie', 'Impara dove va ogni cosa e tiene in ordine', 'Lega subito con clienti e colleghi', 'Si rimbocca le maniche dove c\'è bisogno'],
    strada: ['Il martedì vuoto', 'Il martedì non entra nessuno e la solita promozione non attira più.',
      'Propone cosa fare e organizza i colleghi', 'Si inventa qualcosa che in zona non fa nessuno', 'Va a vedere cosa fanno altri, anche fuori zona', 'Cambia una cosa sola già il martedì dopo e guarda come va'],
  },
  altro: {
    regola: ['La richiesta fuori regola', 'Una persona importante per voi chiede qualcosa che le regole non prevedono, e ha fretta.',
      'Segue le regole e propone un\'alternativa prevista', 'Ci parla per capire cosa le serve davvero', 'Valuta costi e conseguenze prima di rispondere', 'Prende una decisione e ne risponde'],
    silenzio: ['Il lavoro bloccato', 'Un lavoro che coinvolge altre persone è fermo da due settimane.',
      'Sente chi è coinvolto, uno alla volta', 'Propone una strada che nessuno aveva considerato', 'Ricostruisce i passaggi per capire dove si è fermato', 'Fa partire un pezzo e lo porta a termine'],
    inizio: ['Il primo mese', 'La persona è arrivata da poco e ha molto da capire.',
      'Fa domande e approfondisce per conto suo', 'Mette in ordine attività e scadenze', 'Conosce i colleghi e crea un buon rapporto', 'Si rende utile da subito con qualcosa di pratico'],
    strada: ['Il solito metodo non basta', 'Il modo in cui avete sempre lavorato non dà più risultati.',
      'Propone una direzione e porta gli altri a seguirla', 'Immagina un modo del tutto diverso', 'Va a vedere come fanno altrove', 'Prova subito un piccolo cambiamento'],
  },
};
export const SCENE_AZIENDA = Object.fromEntries(Object.entries(T).map(([funzione, scene]) => [funzione,
  Object.fromEntries(Object.entries(scene).map(([id, [titolo, testo, ...opzioni]]) => [id, {
    id, tipo: 'pick', titolo, testo, domanda: DOMANDE_SCENA[id],
    opzioni: opzioni.map((t, i) => ({ asse: SCENE_ASSI[id][i], testo: t })),
  }]))]));

// ─── GETTONI ───────────────────────────────────────────────────
export const GETTONI = {
  gettoni: 10, max: 4,
  domanda: 'Nei primi sei mesi, dove deve mettere le energie?',
  opzioni: [
    { id: 'Analisi', testo: 'Capire i numeri e i problemi' },
    { id: 'Relazione', testo: 'Creare fiducia con le persone' },
    { id: 'Creatività', testo: 'Portare idee nuove' },
    { id: 'Curiosità', testo: 'Imparare cose che ancora non sa' },
    { id: 'Leadership', testo: 'Prendere decisioni e trascinare gli altri' },
    { id: 'Metodo', testo: 'Mettere ordine e rispettare i tempi' },
    { id: 'Concretezza', testo: 'Fare, sul campo, e finire le cose' },
  ],
};

// ─── TEAM ──────────────────────────────────────────────────────
export const TEAM = {
  Analisi: 'Chi ragiona sui dati',
  Relazione: 'Chi sa stare con le persone',
  Creatività: 'Chi ha idee nuove',
  Curiosità: 'Chi impara in fretta',
  Leadership: 'Chi decide e trascina',
  Metodo: 'Chi tiene ordine e scadenze',
  Concretezza: 'Chi passa subito ai fatti',
};

// ─── INDISPENSABILI, ALLARMI, ESPERIENZA ───────────────────────
// `asse: null` = affidabilità: conta in ogni ruolo e non è una dimensione.
export const INDISPENSABILI = [
  { id: 'dati', asse: 'Analisi', testo: 'Prima di proporre qualcosa controlla i dati, e sa dire da dove vengono' },
  { id: 'fiducia', asse: 'Relazione', testo: 'Ascolta clienti e colleghi, che tornano volentieri a chiederle aiuto' },
  { id: 'alternative', asse: 'Creatività', testo: 'Quando la strada solita non funziona, ne propone un\'altra' },
  { id: 'impara', asse: 'Curiosità', testo: 'Impara cose nuove da sé, senza che qualcuno glielo chieda' },
  { id: 'decide', asse: 'Leadership', testo: 'Prende una decisione anche quando mancano istruzioni' },
  { id: 'scadenze', asse: 'Metodo', testo: 'Rispetta le scadenze e lascia il lavoro in ordine per chi viene dopo' },
  { id: 'fatti', asse: 'Concretezza', testo: 'Comincia presto, prova e porta a termine' },
  { id: 'avvisa', asse: null, testo: 'Avvisa subito quando qualcosa va storto' },
];
export const ALLARMI = [
  { id: 'sensazione', asse: 'Analisi', testo: 'Decide a sensazione e poi non sa spiegare perché' },
  { id: 'distanza', asse: 'Relazione', testo: 'Non ascolta, o mette a disagio chi ha intorno' },
  { id: 'fotocopia', asse: 'Creatività', testo: 'Ripete la stessa soluzione anche quando non funziona' },
  { id: 'blocco', asse: 'Curiosità', testo: 'Si blocca davanti a uno strumento nuovo' },
  { id: 'attesa', asse: 'Leadership', testo: 'Aspetta sempre che qualcuno le dica cosa fare' },
  { id: 'pezzi', asse: 'Metodo', testo: 'Perde pezzi e scadenze per strada' },
  { id: 'parole', asse: 'Concretezza', testo: 'Racconta molto e conclude poco' },
  { id: 'nasconde', asse: null, testo: 'Nasconde gli errori finché diventano grandi' },
];
export const MAX_INDISPENSABILI = 3;
export const MAX_ALLARMI = 2;
export const MAX_TEAM = 2;
export const ESPERIENZE = [
  { id: 'numeri', asse: 'Analisi', testo: 'Decideva senza guardare i dati', breve: 'decideva senza guardare i dati' },
  { id: 'legame', asse: 'Relazione', testo: 'Non ha legato con clienti o colleghi', breve: 'non ha legato con clienti o colleghi' },
  { id: 'schema', asse: 'Creatività', testo: 'Restava fermo sulle soluzioni di sempre', breve: 'restava sulle soluzioni di sempre' },
  { id: 'studio', asse: 'Curiosità', testo: 'Non imparava le cose nuove', breve: 'non imparava le cose nuove' },
  { id: 'istruzioni', asse: 'Leadership', testo: 'Aspettava sempre istruzioni', breve: 'aspettava sempre istruzioni' },
  { id: 'dettagli', asse: 'Metodo', testo: 'Dimenticava dettagli e scadenze', breve: 'dimenticava dettagli e scadenze' },
  { id: 'conclude', asse: 'Concretezza', testo: 'Iniziava tante cose e ne finiva poche', breve: 'iniziava tante cose e ne finiva poche' },
  { id: 'descritto', asse: null, testo: 'Il ruolo era diverso da come l\'avevamo raccontato', breve: 'il ruolo era diverso da come era stato raccontato' },
  { id: 'mai', asse: null, testo: 'Non è mai successo, per ora', breve: null },
];

// ─── TESTI DEL REPORT ──────────────────────────────────────────
// Completano "una persona che…".
export const CHI = {
  Analisi: 'ragiona sui dati prima di muoversi',
  Relazione: 'crea fiducia con chi ha intorno',
  Creatività: 'trova strade nuove',
  Curiosità: 'impara in fretta quello che non conosce',
  Leadership: 'decide e ne risponde',
  Metodo: 'lavora con ordine e rispetta i tempi',
  Concretezza: 'passa presto ai fatti e li porta a termine',
};
// Cosa vuol dire ogni dimensione per un ruolo.
export const PER_IL_RUOLO = {
  Analisi: 'Ragionare su dati e fatti, scomporre i problemi.',
  Relazione: 'Lavorare attraverso le persone, capirle e convincerle.',
  Creatività: 'Trovare idee e soluzioni non scontate.',
  Curiosità: 'Imparare, esplorare, muoversi in ciò che non si conosce.',
  Leadership: 'Prendere l\'iniziativa e indicare la strada.',
  Metodo: 'Pianificare, tenere ordine, curare i dettagli.',
  Concretezza: 'Stare sul campo, fare, vedere un risultato.',
};

// Banca delle domande da colloquio. Chiedono fatti già successi, perché
// raccontano più di un'opinione su se stessi.
export const DOMANDE = {
  Analisi: [
    { d: 'Ci racconti di una volta in cui i dati dicevano una cosa e l\'istinto un\'altra. Cosa ha fatto?', ascolta: 'Quali dati ha guardato, dove li ha presi, come ha scelto.', attenzione: 'Parla solo di sensazioni, oppure non ricorda nessun numero.' },
    { d: 'Prenda un problema complicato che ha risolto. Da dove ha cominciato?', ascolta: 'Divide il problema in parti e sa dire quale ha guardato per prima.', attenzione: 'Salta subito alla soluzione e non sa ricostruire il ragionamento.' },
  ],
  Relazione: [
    { d: 'Ci racconti di un cliente o di un collega difficile. Com\'è andata a finire?', ascolta: 'Prova a spiegare anche le ragioni dell\'altra persona.', attenzione: 'La colpa è tutta dell\'altro e nel racconto manca un tentativo di capirlo.' },
    { d: 'Quando ha dovuto convincere qualcuno che partiva contrario, come ha fatto?', ascolta: 'Ha ascoltato prima di parlare e ha cambiato qualcosa nella sua proposta.', attenzione: 'Ha insistito finché l\'altra persona ha ceduto.' },
  ],
  Creatività: [
    { d: 'Qual è l\'ultima cosa che ha fatto in modo diverso da come si faceva prima?', ascolta: 'Un esempio preciso, il motivo del cambio e cosa è successo dopo.', attenzione: 'Dice di avere molte idee e non ne racconta una realizzata.' },
    { d: 'Ci dica un\'idea sua che è stata bocciata. Cosa ne ha fatto?', ascolta: 'L\'ha migliorata, oppure ha capito perché non andava.', attenzione: 'Dice che gli altri non l\'hanno capita e si ferma lì.' },
  ],
  Curiosità: [
    { d: 'Qual è l\'ultima cosa che ha imparato da sé, senza che nessuno la chiedesse?', ascolta: 'È recente, racconta come ha fatto e dove l\'ha usata.', attenzione: 'Cita solo corsi obbligatori, o qualcosa di molti anni fa.' },
    { d: 'Ci racconti della prima settimana in un posto dove non conosceva niente.', ascolta: 'Quali domande ha fatto e a chi.', attenzione: 'Ha aspettato che qualcuno spiegasse tutto.' },
  ],
  Leadership: [
    { d: 'Ci racconti di una decisione che ha preso senza poter chiedere a nessuno.', ascolta: 'Dice cosa sapeva, cosa mancava e come è finita, anche se è finita male.', attenzione: 'Non trova un esempio, o racconta decisioni prese da altri.' },
    { d: 'Quando un gruppo era fermo, cosa ha fatto per farlo ripartire?', ascolta: 'Parla di sé e anche di chi ci ha lavorato insieme.', attenzione: 'Ha fatto tutto senza coinvolgere gli altri.' },
  ],
  Metodo: [
    { d: 'Come ha organizzato l\'ultima settimana in cui aveva troppe cose da fare?', ascolta: 'Uno strumento o un\'abitudine precisa, e cosa ha scelto di rimandare.', attenzione: 'Dice di tenere tutto a mente.' },
    { d: 'Ci racconti di una scadenza che stava per saltare.', ascolta: 'Ha visto il problema in tempo e ha avvisato qualcuno.', attenzione: 'Lo scopre alla fine, oppure dice che non le è mai capitato.' },
  ],
  Concretezza: [
    { d: 'Ci mostri o ci descriva una cosa che ha finito e che rifarebbe uguale.', ascolta: 'Si capisce cosa ha fatto con le sue mani e quando era finita.', attenzione: 'Parla di progetti ancora aperti o del lavoro di altri.' },
    { d: 'Ci racconti di una volta in cui mancavano tempo o mezzi e bisognava consegnare lo stesso.', ascolta: 'Cosa ha tagliato, cosa ha tenuto, cosa ha consegnato.', attenzione: 'Ha aspettato condizioni migliori.' },
  ],
};
export const DOMANDA_AFFIDABILITA = { d: 'Ci racconti di un errore suo che ha dovuto comunicare a qualcuno.', ascolta: 'L\'ha detto presto e ha proposto un rimedio.', attenzione: 'L\'hanno scoperto gli altri, oppure non le viene in mente nessun errore.' };
export const DOMANDA_PIU_ESPERIENZA = { d: 'Che cosa la attira di questo ruolo, rispetto a quello che fa oggi?', ascolta: 'Dà motivi concreti, legati al lavoro di ogni giorno.', attenzione: 'Ne parla come di una soluzione provvisoria.' };
export const DOMANDE_MOTIVO = {
  crescita: { d: 'Ci racconti di quando ha iniziato a lavorare con un gruppo già formato. Come ha fatto a inserirsi?', ascolta: 'Ha capito le abitudini del gruppo prima di proporre cambiamenti.', attenzione: 'Racconta solo cosa non andava negli altri.' },
  sostituzione: { d: 'Se prendesse il posto di una persona molto apprezzata, cosa farebbe nel primo mese?', ascolta: 'Chiede cosa funzionava e poi pensa a cosa portare di suo.', attenzione: 'Vuole cambiare tutto subito, o copiare tutto.' },
  nuovo: { d: 'Questo ruolo prima non c\'era. Come capirebbe, dopo tre mesi, se sta andando bene?', ascolta: 'Propone due o tre segnali che si possono controllare.', attenzione: 'Aspetta che siate voi a dirglielo.' },
};
