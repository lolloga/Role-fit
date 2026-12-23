// 100 aziende INVENTATE e 100 ricerche diverse, una per azienda.
// Nomi di fantasia scritti per questa prova: ogni somiglianza con aziende vere
// è casuale. Nessuna di queste ricerche è mai stata salvata da qualche parte.
//
// azienda | settore | modo di operare | titolo scritto dal responsabile |
//   ruoli del catalogo a cui somiglia davvero (serve solo alla verità simulata,
//   il match non lo vede) | livello | funzione | chi compila | motivo
const RIGHE = `
Assicurazioni Valdorana|assicurazioni|procedure|Specialista junior pianificazione commerciale – rete agenzie|business-analyst,commerciale|junior|vendite|responsabile|crescita
Tessitura Brunalba|tessile|famiglia|Responsabile produzione filati|operations-manager|guida|operazioni|titolare|sostituzione
Caseificio Prato Lieto|alimentare|famiglia|Addetto qualità latte e formaggi|responsabile-qualita|esperto|operazioni|titolare|crescita
Nuvolaria Software|software|startup|Sviluppatore backend per piattaforma prenotazioni|sviluppatore-software|esperto|tecnologia|responsabile|crescita
Banca Terre di Mezzo Adriatico|banca|procedure|Analista rischio di credito|risk-analyst|esperto|amministrazione|responsabile|sostituzione
Clinica Poggio Sereno|sanità|cura|Infermiere di reparto notturno|infermiere|esperto|persone|hr|sostituzione
Officine Tornabuia|meccanica|cantiere|Manutentore meccanico di linea|manutentore|esperto|operazioni|responsabile|sostituzione
Studio Legale Ferrabruna|servizi legali|procedure|Avvocato contratti d'impresa|avvocato|senior|amministrazione|titolare|crescita
Hotel Belriposo Alto|ospitalità|cura|Responsabile ricevimento|hotel-manager|guida|servizi|titolare|sostituzione
Trattoria Quattro Pentole|ristorazione|famiglia|Cuoco capo partita|chef|esperto|servizi|titolare|crescita
Agenzia Lampadina Blu|comunicazione|creativa|Copywriter per campagne digitali|copywriter|esperto|comunicazione|responsabile|crescita
Mobilificio Corte Rovere|arredamento|famiglia|Progettista di cucine su misura|ingegnere-progettista,architetto|esperto|operazioni|titolare|sostituzione
Logistica Tre Valichi|trasporti|numeri|Pianificatore flotta e consegne|logistica|esperto|operazioni|responsabile|crescita
Energia Colle Ventoso|energia|cantiere|Tecnico installatore impianti fotovoltaici|elettricista|junior|operazioni|responsabile|crescita
Cooperativa Mani Vicine|sociale|cura|Educatore per centro pomeridiano|educatore|junior|persone|responsabile|crescita
Farmacia Olmo Grande|salute|cura|Farmacista al banco|farmacista|esperto|servizi|titolare|sostituzione
Profumeria Vetrochiaro|retail|vendita|Store manager punto vendita centro|store-manager|guida|servizi|hr|nuovo
Vini Collina Storta|agricoltura|famiglia|Agronomo per vigneto|agronomo|esperto|operazioni|titolare|sostituzione
Gioielli Oradimare|lusso|creativa|Brand manager linea sposa|brand-manager|senior|comunicazione|titolare|nuovo
Mercati Fontechiara|grande distribuzione|numeri|Buyer ortofrutta|buyer|esperto|vendite|responsabile|sostituzione
Consulenza Bussola Nord|consulenza|numeri|Consulente organizzazione aziendale|consulente-management|senior|altro|responsabile|crescita
Assist Tredici|servizi digitali|vendita|Customer success per clienti business|customer-success|esperto|vendite|responsabile|crescita
Edizioni Carta Lunga|editoria|creativa|Redattore di cronaca locale|giornalista|junior|comunicazione|responsabile|sostituzione
Musei Riuniti Valscura|cultura|procedure|Curatore mostre temporanee|curatore-museale|senior|comunicazione|titolare|nuovo
Scuola Arcobaleno Fermo|istruzione|cura|Docente di lettere|insegnante|esperto|persone|titolare|sostituzione
Laboratori Quarzovivo|chimica|procedure|Tecnico di laboratorio analisi|tecnico-laboratorio|junior|operazioni|responsabile|crescita
Biofrontiera Lab|biotecnologie|startup|Ricercatore biologia molecolare|ricercatore|senior|tecnologia|responsabile|crescita
Costruzioni Pietradura Bassa|edilizia|cantiere|Capocantiere opere civili|tecnico-cantiere|guida|operazioni|titolare|sostituzione
Studio Architetti Lineaquieta|architettura|creativa|Architetto d'interni|architetto|esperto|comunicazione|titolare|crescita
Personalmente Selezione|risorse umane|vendita|Recruiter profili tecnici|recruiter|esperto|persone|responsabile|crescita
Ceramiche Terracava|ceramica|procedure|Impiegato contabilità fornitori|contabile|junior|amministrazione|responsabile|sostituzione
Studio Contabile Millerighe|servizi contabili|procedure|Consulente fiscale per piccole imprese|commercialista|esperto|amministrazione|titolare|crescita
Pagafacile Tre|pagamenti|startup|Product manager app pagamenti|product-manager|senior|tecnologia|titolare|nuovo
Fiera Altopiano|eventi|vendita|Event manager congressi|event-manager|esperto|comunicazione|responsabile|crescita
Compagnia Turistica Ventomite|turismo|cura|Creatore di itinerari di viaggio|travel-designer|esperto|servizi|titolare|nuovo
Onda Piena Social|comunicazione|creativa|Social media manager settore cibo|social-media-manager|junior|comunicazione|responsabile|crescita
Dati e Rotte|dati|numeri|Data analyst mobilità urbana|data-analyst|esperto|tecnologia|responsabile|crescita
Meteo Orizzonte|tecnologia|numeri|Data scientist previsioni|data-scientist|senior|tecnologia|responsabile|nuovo
Scudo Digitale Est|sicurezza informatica|procedure|Specialista sicurezza informatica|cybersecurity|esperto|tecnologia|responsabile|crescita
Reti Montegrigio|telecomunicazioni|cantiere|Tecnico IT assistenza sedi|tecnico-it|junior|tecnologia|responsabile|sostituzione
Cartiera Fiumelento|carta|numeri|Ingegnere di processo|ingegnere-produzione|esperto|operazioni|responsabile|nuovo
Pompe Idrauliche Saldini Nove|meccanica|cantiere|Progettista meccanico CAD|ingegnere-progettista|junior|operazioni|responsabile|crescita
Fondazione Seme Buono|non profit|cura|Responsabile raccolta fondi|fundraiser|senior|altro|titolare|nuovo
Comune di Roccafinta Marina|ente pubblico|procedure|Istruttore ufficio gare e bandi|funzionario-pubblico|esperto|amministrazione|responsabile|sostituzione
Europonte Progetti|progetti europei|procedure|Europrogettista cultura e giovani|europrogettista|esperto|altro|responsabile|crescita
Centro Movimento Leggero|sanità|cura|Fisioterapista sportivo|fisioterapista|esperto|persone|titolare|crescita
Ambulatori San Trifoglio|sanità|cura|Medico di medicina generale|medico|senior|persone|titolare|sostituzione
Centro Ascolto Riva Calma|sanità|cura|Psicologo per adolescenti|psicologo|esperto|persone|titolare|crescita
Mense Saporpieno|ristorazione collettiva|procedure|Nutrizionista per mense scolastiche|nutrizionista|esperto|servizi|responsabile|nuovo
Servizi Sociali Alta Conca|sociale|cura|Assistente sociale area famiglie|assistente-sociale|esperto|persone|responsabile|crescita
Giochi Dadostorto|videogiochi|creativa|Game designer per giochi da tavolo e app|game-designer|esperto|altro|titolare|nuovo
Interfaccia Limpida|design digitale|creativa|UX designer servizi pubblici|ux-designer|esperto|comunicazione|responsabile|crescita
Ascolto Utenti Lab|ricerca|numeri|Ricercatore esperienza utente|ux-researcher|esperto|tecnologia|responsabile|nuovo
Segno Vivo Grafica|grafica|creativa|Graphic designer per imballaggi|ui-designer|junior|comunicazione|titolare|crescita
Pubblicità Pesce Volante|pubblicità|creativa|Art director|art-director|guida|comunicazione|titolare|sostituzione
Luce Bassa Produzioni|audiovisivo|creativa|Videomaker per documentari brevi|videomaker|esperto|comunicazione|titolare|crescita
Relazioni e Righe|comunicazione|vendita|Addetto ufficio stampa|ufficio-stampa|junior|comunicazione|responsabile|sostituzione
Click e Bottega|commercio online|numeri|Specialista campagne a pagamento|performance-marketing|esperto|comunicazione|titolare|crescita
Detersivi Acquanetta Sud|largo consumo|numeri|Marketing specialist prodotti casa|marketing-specialist|junior|comunicazione|hr|crescita
Ricerche Piazza Mercato|ricerche di mercato|numeri|Ricercatore sondaggi e consumi|ricercatore-mercato|esperto|comunicazione|responsabile|sostituzione
Macchine Utensili Garbagnoli Est|meccanica|vendita|Commerciale estero macchinari|commerciale|senior|vendite|responsabile|crescita
Packaging Scatolaviva|imballaggi|vendita|Account manager grandi clienti|account-manager|esperto|vendite|responsabile|sostituzione
Mobilità Ruotaverde|mobilità|startup|Responsabile sviluppo nuovi mercati|business-developer|senior|vendite|titolare|nuovo
Risparmio Quercia Alta|finanza|vendita|Consulente per il risparmio delle famiglie|consulente-finanziario|esperto|vendite|responsabile|crescita
Gruppo Alimentare Tavolabella|alimentare|numeri|Controller di stabilimento|controller|esperto|amministrazione|responsabile|sostituzione
Holding Pontelargo Finta|finanza|numeri|Analista investimenti|analista-finanziario|esperto|amministrazione|responsabile|crescita
Previdenza Lungo Viale|assicurazioni|procedure|Attuario fondi pensione|attuario|senior|amministrazione|responsabile|sostituzione
Revisione Occhiofermo|revisione|procedure|Revisore junior|auditor|junior|amministrazione|responsabile|crescita
Farmaceutica Altarocca Lieve|farmaceutico|procedure|Compliance specialist|compliance|esperto|amministrazione|responsabile|nuovo
Perizie Cardo Secco|assicurazioni|cantiere|Perito sinistri abitazioni|perito-assicurativo|esperto|altro|titolare|sostituzione
Formazione Passo Dopo Passo|formazione|cura|Formatore competenze digitali|formatore|esperto|persone|responsabile|crescita
Bussola Giovani|orientamento|cura|Orientatore per studenti|career-coach|junior|persone|responsabile|nuovo
Metalli Lunabruna|metallurgia|procedure|HR generalist di stabilimento|hr-generalist|esperto|persone|hr|sostituzione
Studio Dentistico Sorriso Piano|sanità|famiglia|Segreteria e organizzazione studio|office-manager|esperto|amministrazione|titolare|sostituzione
Impianti Neve Alta|turismo|cantiere|Project manager nuovi impianti|project-manager|senior|operazioni|titolare|nuovo
Officina Idee Larghe|innovazione|startup|Consulente innovazione per imprese|consulente-innovazione|senior|altro|titolare|crescita
Verde Misura|ambiente|numeri|Specialista bilancio di sostenibilità|consulente-esg|esperto|altro|responsabile|nuovo
Contenuti Mezzaluna|editoria digitale|creativa|Content strategist|content-strategist|senior|comunicazione|responsabile|nuovo
Piattaforme Sestante|software|procedure|Solution architect settore pubblico|solution-architect|senior|tecnologia|responsabile|crescita
Collauda Bene|software|procedure|Software tester|qa-tester|junior|tecnologia|responsabile|crescita
Server Montefreddo|servizi cloud|procedure|Sistemista cloud|devops|esperto|tecnologia|responsabile|crescita
Voce Artificiale Tre Laghi|intelligenza artificiale|startup|Ingegnere machine learning|ai-engineer|senior|tecnologia|responsabile|crescita
Officina Digitale Pontenuovo Finto|software|creativa|Sviluppatore frontend|sviluppatore-frontend|junior|tecnologia|responsabile|crescita
Assicura Online Pinco|assicurazioni|startup|Product owner area clienti|product-owner|esperto|tecnologia|responsabile|crescita
Servizi Gentili|consulenza|creativa|Service designer sanità|service-designer|esperto|altro|responsabile|nuovo
Pale e Vento Isolalunga|energia|cantiere|Tecnico eolico trasfertista|tecnico-rinnovabili|esperto|operazioni|responsabile|crescita
Suoni di Cantina|musica|creativa|Producer podcast e musica|producer-musicale|esperto|altro|titolare|crescita
Mappe Vallestorta|territorio|numeri|Analista GIS|analista-gis|junior|tecnologia|responsabile|crescita
Rilievi Quota Cento|rilievi|cantiere|Pilota droni per rilievi agricoli|pilota-droni|esperto|operazioni|titolare|nuovo
Restauri Bottega Antea|restauro|famiglia|Restauratore di mobili antichi|restauratore|senior|altro|titolare|sostituzione
Sentieri Passolento|turismo|cura|Guida escursionistica|guida-naturalistica|junior|servizi|titolare|crescita
Enoteca Tappo Lungo|ristorazione|vendita|Sommelier di sala|sommelier|esperto|servizi|titolare|sostituzione
Festival Notti Chiare|cultura|startup|Organizzatore di rassegne estive|organizzatore-festival|senior|altro|titolare|nuovo
Scienza a Merenda|divulgazione|creativa|Divulgatore per scuole e musei|divulgatore|junior|persone|titolare|nuovo
Ponte di Parole|sociale|cura|Mediatore linguistico in ospedale|mediatore-culturale|esperto|persone|responsabile|crescita
Autonoleggio Giro Largo|noleggio|vendita|Addetto banco noleggio e clienti|account-manager,store-manager|junior|servizi|hr|crescita
Sementi Campo Tondo|agricoltura|vendita|Tecnico commerciale prodotti agricoli|agronomo,commerciale|esperto|vendite|responsabile|sostituzione
Macchine Caffè Tazzapiena|elettrodomestici|numeri|Responsabile assistenza post vendita|customer-success,operations-manager|guida|vendite|responsabile|nuovo
Residenze Terza Primavera|sociale|cura|Coordinatore di struttura per anziani|operations-manager,assistente-sociale|guida|persone|titolare|sostituzione
Impresa Zero Undici|servizi alle imprese|startup|Braccio destro di chi fonda l'azienda|founder,project-manager|senior|altro|titolare|nuovo
`;

export const leggiAziende = () => RIGHE.trim().split('\n').map((riga, i) => {
  const c = riga.split('|');
  if (c.length !== 9) throw new Error(`Riga ${i + 1}: ${c.length} colonne invece di 9`);
  const [azienda, settore, modo, titolo, veri, livello, funzione, compila, motivo] = c;
  return { id: i + 1, azienda, settore, modo, titolo, veri: veri.split(','), livello, funzione, compila, motivo };
});

// Come il modo di operare sposta quello che serve davvero, rispetto al ruolo medio.
// Cosa risponde ogni azienda alla domanda sul settore (SETTORI in azienda-items.js).
const SETTORE = {
  tecnologia: 'dati|design digitale|innovazione|intelligenza artificiale|servizi cloud|servizi digitali|sicurezza informatica|software|tecnologia|telecomunicazioni|videogiochi',
  finanza: 'assicurazioni|banca|finanza|pagamenti',
  sanita: 'farmaceutico|salute|sanità|biotecnologie',
  industria: 'ambiente|carta|ceramica|chimica|elettrodomestici|energia|imballaggi|meccanica|metallurgia|arredamento|tessile|agricoltura|alimentare',
  moda: 'lusso',
  commercio: 'commercio online|grande distribuzione|largo consumo|retail',
  media: 'audiovisivo|comunicazione|editoria|editoria digitale|grafica|pubblicità|ricerche di mercato',
  arte: 'cultura|musica|restauro|eventi',
  turismo: 'ospitalità|ristorazione|ristorazione collettiva|turismo',
  istruzione: 'divulgazione|formazione|istruzione|orientamento|ricerca',
  pubblico: 'ente pubblico|non profit|progetti europei|sociale|territorio',
  edilizia: 'architettura|edilizia|rilievi',
  altro: 'consulenza|mobilità|noleggio|revisione|risorse umane|servizi alle imprese|servizi contabili|servizi legali|trasporti',
};
export const settoreRisposto = (settore) => Object.keys(SETTORE).find((k) => SETTORE[k].split('|').includes(settore));

export const MODI = {
  procedure: { testo: 'procedure e controlli', Metodo: 8, Analisi: 3, Creatività: -7, Leadership: -3 },
  famiglia: { testo: 'impresa familiare, si fa un po\' di tutto', Relazione: 5, Concretezza: 8, Analisi: -5 },
  startup: { testo: 'cambia spesso, poche regole', Curiosità: 9, Leadership: 7, Metodo: -8 },
  numeri: { testo: 'decide guardando i numeri', Analisi: 9, Metodo: 3, Relazione: -5 },
  cura: { testo: 'al centro le persone seguite', Relazione: 8, Concretezza: 3, Analisi: -4 },
  cantiere: { testo: 'lavoro sul campo, tempi stretti', Concretezza: 9, Metodo: 3, Creatività: -6 },
  creativa: { testo: 'vive di idee nuove', Creatività: 9, Curiosità: 5, Metodo: -6 },
  vendita: { testo: 'orientata ai clienti e ai risultati', Relazione: 7, Leadership: 6, Curiosità: -4 },
};
