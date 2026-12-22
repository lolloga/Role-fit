// RoleFit — 100 personas SINTETICHE italiane (nomi, città e storie inventati).
// Non sono utenti veri e non contengono dati personali: servono a provare la
// piattaforma con molte situazioni diverse (vedi personas-100.mjs).
//
// Colonne: nome | età | città | studio | momento | situazione | obiettivo |
//   confidenza digitale 1-5 | pazienza 1-5 | dispositivo (m=solo telefono,
//   d=computer, e=entrambi) | scettico verso l'AI (1/0) | percorso di studi
//   (indice in BACKGROUND) | mondi scelti (indici in MONDI) | ruolo vero o
//   direzione (id in v2-roles.js) | scarti sui tratti rispetto al profilo del
//   ruolo (An Re Cr Cu Le Me Co) | etichette
// Le etichette servono a leggere i risultati per gruppo: stu studente,
// neo neolaureato, insod impiegato insoddisfatto, comm commerciale, creat
// creativo, tec tecnico, san sanitario, edu educatore, art artigiano/manuale,
// mgr manager, gen genitore con poco tempo, o50 over 50, bd bassa
// confidenza digitale, mob solo telefono, desk solo computer, ai scettico AI,
// cambio cambio di strada.
const RIGHE = `
Giulia Ferri|21|Torino|Lettere moderne (2° anno)|studio|Studia e fa la barista nel weekend|Capire se scrivere può diventare un lavoro|5|4|m|0|0|6,7|copywriter||stu,creat,mob
Matteo Greco|20|Catania|Ingegneria informatica (1° anno)|studio|Studente fuori sede, programma per hobby|Scegliere tra sviluppo e dati|5|3|e|0|2|0|sviluppatore-software|Le-8|stu,tec
Sofia Moretti|19|Bologna|Liceo scientifico, appena diplomata|studio|Indecisa tra medicina e psicologia|Decidere la facoltà|4|3|m|0|5|2|psicologo||stu,mob,san
Davide Rinaldi|23|Padova|Economia aziendale (laurea triennale)|neolaureato|Cerca il primo lavoro dopo la triennale|Capire se banca o consulenza|4|4|e|0|1|1|analista-finanziario|Re+6|neo
Chiara Bellini|26|Milano|Laurea in design della comunicazione|neolaureato|Stage non pagato in uno studio grafico|Passare a un lavoro stabile e creativo|5|3|m|0|4|4,6|ui-designer||neo,creat,mob
Luca Fontana|24|Verona|Laurea in scienze politiche|neolaureato|Lavoretti, nessuna direzione|Capire in che ruolo entrare|3|2|m|0|3|10|funzionario-pubblico|Me-6|neo,mob
Elena Conti|28|Roma|Laurea in giurisprudenza, non ha fatto l'esame di Stato|incerto|Segretaria in uno studio legale, annoiata|Cambiare senza buttare gli studi|4|3|e|0|3|10|compliance|Cu+5|insod
Andrea Barbieri|33|Brescia|Diploma tecnico|anni|Impiegato amministrativo da 11 anni|Lavoro con più senso e più persone|3|3|d|0|6|10,9|hr-generalist|Re+10|insod,desk
Marta Esposito|31|Napoli|Laurea in economia|incerto|Addetta vendite in un'azienda di arredo|Passare dalla vendita al marketing|4|4|e|0|1|5,6|marketing-specialist||comm
Simone Galli|38|Firenze|Laurea in lettere|cambio|Commerciale per un'azienda di forniture|Analizzare i clienti invece di inseguirli|4|3|m|0|0|6|ricercatore-mercato|Cr+8|comm,mob,cambio
Irene Costa|29|Genova|Laurea in biologia|incerto|Tecnica in un laboratorio privato|Lavorare con ambiente e mappe|3|4|d|0|5|2|analista-gis||tec,san,desk
Federico Lombardi|45|Bergamo|Perito meccanico|conferma|Responsabile di produzione, 20 anni di fabbrica|Conferma di essere sulla strada giusta|2|3|d|0|2|3|ingegnere-produzione||mgr,tec,bd,desk
Valentina Marini|36|Perugia|Laurea in scienze dell'educazione|conferma|Educatrice in una cooperativa|Crescere come coordinatrice|3|4|m|0|0|9,10|educatore|Le+12|edu,mob
Nicola De Luca|52|Bari|Diploma di ragioniere|anni|Contabile in uno studio da 25 anni|Ho paura di restare indietro con il digitale|2|3|d|1|1|1|contabile||o50,bd,ai,desk
Francesca Mancini|41|Modena|Laurea in marketing|conferma|Responsabile marketing di una PMI|Capire il passo successivo|5|3|e|0|1|5,6|brand-manager||mgr
Tommaso Riva|27|Trento|Laurea in ingegneria gestionale|incerto|Junior in logistica, turni lunghi|Un ruolo con più responsabilità|4|3|e|0|2|3,5|logistica|Le+8|tec
Alice Serra|22|Cagliari|Beni culturali (3° anno)|studio|Volontaria in un museo|Lavorare nell'arte senza morire di fame|5|4|m|0|0|7|curatore-museale||stu,creat,mob
Lorenzo Pellegrini|35|Palermo|Laurea in architettura|cambio|Architetto freelance con pochi clienti|Un lavoro con stipendio fisso|4|3|e|0|4|11|architetto|Co+10|creat,cambio
Beatrice Rossi|30|Milano|Laurea in scienze della comunicazione|conferma|Social media manager in agenzia|Capire se fare il salto da freelance|5|4|m|0|0|6|social-media-manager|Le+6|creat,mob
Stefano Ricci|58|Udine|Laurea in ingegneria|anni|Dirigente tecnico, esodo in vista|Cosa faccio dopo i 60|3|3|d|1|2|3|consulente-innovazione||o50,mgr,ai,desk
Paola Gatti|47|Torino|Diploma magistrale|conferma|Maestra elementare da 22 anni|Altri modi di insegnare|3|3|m|0|0|9|formatore||edu,o50,mob
Roberto Fabbri|39|Bologna|Laurea in informatica|conferma|Sviluppatore backend, team di 6|Capire se passare a ruoli di architettura|5|4|d|0|2|0|solution-architect||tec,desk
Silvia Monti|34|Roma|Laurea in psicologia|incerto|Operatrice in un call center HR|Entrare davvero nelle risorse umane|4|3|e|0|5|10|recruiter|Re+5|insod
Giorgio Piras|55|Sassari|Licenza media|anni|Elettricista autonomo, schiena stanca|Passare a un ruolo di coordinamento|2|2|m|0|6|3,11|elettricista||art,o50,bd,mob
Anna Caruso|25|Messina|Laurea in lingue|neolaureato|Barista, ottime lingue|Un lavoro con le lingue, in Italia|4|3|m|0|0|8|mediatore-culturale||neo,mob
Paolo Benedetti|42|Milano|MBA|conferma|Direttore operativo di una scale-up|Ho dei dubbi, il ruolo mi consuma|5|2|e|0|1|0,5|operations-manager|Le+8|mgr,gen
Laura Vitale|37|Napoli|Laurea in scienze infermieristiche|incerto|Infermiera di corsia, turni di notte|Uscire dai turni senza lasciare la sanità|3|3|m|0|5|2|infermiere||san,mob
Marco Sala|29|Varese|Laurea in matematica|neolaureato|Dottorando che non vuole restare in accademia|Un lavoro con i dati, fuori dall'università|5|4|d|0|2|1,0|data-scientist||neo,tec,desk
Eleonora Pagani|32|Roma|Laurea in lettere|incerto|Redattrice precaria in una testata online|Stabilità e scrivere ancora|4|4|e|0|0|6|giornalista||creat
Daniele Cattaneo|26|Lecco|Laurea in ingegneria meccanica|neolaureato|Cerca lavoro, tre colloqui falliti|Capire dove sono più forte|4|3|m|0|2|3|ingegnere-progettista||neo,tec,mob
Michela Orlando|44|Foggia|Diploma alberghiero|conferma|Chef in un ristorante di famiglia|Aprire qualcosa di mio|2|3|m|0|6|8|chef|Le+14|art,mob,bd
Alessio Neri|40|Trieste|Laurea in economia|anni|Commerciale assicurativo, target sempre più alti|Un lavoro meno ansiogeno|4|3|e|0|1|1|perito-assicurativo|Cu-6|comm
Camilla Longo|23|Firenze|Laurea in lettere antiche|neolaureato|Disoccupata dopo la triennale|Qualcosa di concreto, non l'insegnamento|4|3|m|0|0|7,9|europrogettista||neo,mob
Riccardo Colombo|48|Monza|Perito informatico|anni|Tecnico IT in una scuola privata|Fare di più che resettare password|4|4|d|0|2|0|devops||tec,desk
Veronica Testa|31|Lucca|Laurea in scienze dell'alimentazione|incerto|Commessa in un negozio biologico|Lavorare con persone e salute|3|3|m|0|5|2|nutrizionista||mob,san
Fabio Marchetti|36|Ancona|Laurea in scienze politiche|cambio|Funzionario comunale, pratica per pratica|Un lavoro dove succede qualcosa|3|3|d|1|3|10|business-developer|Le+10|insod,ai,desk
Ilaria Bruno|27|Bologna|Laurea in scienze della formazione|incerto|Educatrice in una comunità per minori|Restare nel sociale ma guadagnare di più|4|4|m|0|0|10|assistente-sociale||edu,mob
Enrico Basile|33|Reggio Calabria|Laurea in economia|incerto|Contabile in una ditta di trasporti|Fare il commercialista|3|3|d|0|1|1|commercialista||insod,desk
Cristina Fabbro|50|Padova|Laurea in farmacia|conferma|Farmacista titolare|Capire se vendere la farmacia|3|3|e|1|5|2|farmacista||o50,san,ai
Gianluca Ferrara|43|Roma|Laurea in giurisprudenza|conferma|Avvocato d'impresa|Capire se uscire dal contenzioso|4|3|d|0|3|1|avvocato||mgr,desk
Rebecca Silvestri|24|Parma|Laurea in lingue e marketing|neolaureato|Tirocinio nel commerciale estero|Vendere, ma con le persone giuste|5|3|m|0|1|5|account-manager||neo,comm,mob
Massimo Grassi|56|Vicenza|Diploma di geometra|anni|Tecnico di cantiere|Passare alla progettazione|2|3|d|0|6|11|tecnico-cantiere||o50,tec,bd,desk
Serena Pellegrino|38|Salerno|Laurea in lettere|conferma|Insegnante di liceo|Ho voglia di formazione aziendale|4|3|e|0|0|9|formatore||edu
Claudio Rizzo|46|Milano|Laurea in ingegneria|conferma|Project manager in una società di software|Capire se salire a direzione|5|3|e|0|2|0|project-manager||mgr
Monica Leone|35|Pisa|Laurea in biotecnologie|incerto|Ricercatrice con contratti a termine|Un lavoro stabile nella ricerca applicata|4|4|e|0|5|2,9|ricercatore||tec,san
Gabriele Fiore|22|Napoli|Scienze motorie (3° anno)|studio|Allena i bambini a nuoto|Lavorare nello sport e nella salute|4|3|m|0|5|2|fisioterapista||stu,mob
Arianna Villa|28|Milano|Laurea in design del prodotto|incerto|Product designer junior|Capire se diventare Product Manager|5|4|e|0|4|0,4|product-manager|Le+8|creat
Pietro Sanna|60|Nuoro|Licenza media|anni|Artigiano del legno da 40 anni|Restaurare mobili antichi, passare il mestiere|1|2|m|0|6|3|restauratore||art,o50,bd,mob
Lucrezia Bianco|30|Torino|Laurea in giurisprudenza|incerto|Praticante in uno studio, stanca|Rischio e controllo in una banca|4|3|e|0|3|1|risk-analyst||insod
Edoardo Palmieri|32|Roma|Laurea in scienze politiche|incerto|Assistente parlamentare precario|Un lavoro nelle istituzioni europee|5|4|d|0|3|10|europrogettista||desk
Greta Santoro|25|Bari|Laurea in scienze della comunicazione|neolaureato|Aiuta la mamma al banco del mercato|Vendere online, imparare marketing|4|3|m|0|0|5,6|performance-marketing||neo,mob
Vincenzo Amato|49|Catania|Laurea in scienze agrarie|conferma|Agronomo per una cooperativa|Capire se mettermi in proprio|2|3|d|0|2|3|agronomo||tec,bd,desk
Barbara Coppola|42|Roma|Laurea in lettere|conferma|Responsabile ufficio stampa|Passare a ruoli di strategia|4|3|e|0|0|6|ufficio-stampa|Le+6|creat,mgr
Samuele Parisi|18|Lecce|Diploma tecnico (ultimo anno)|studio|Sa riparare tutto|Rilievi con i droni|4|3|m|0|2|3|pilota-droni||stu,mob
Noemi Barone|34|Milano|Laurea in lettere|conferma|Mamma di due bimbi, lavora part-time|Un ruolo flessibile, meno ore|4|1|m|0|0|6|content-strategist||gen,mob
Michele Cirillo|41|Napoli|Laurea in economia|anni|Buyer in un'azienda di moda|Capire se cambiare settore|4|3|e|0|1|4,5|buyer||comm
Rita Messina|53|Siracusa|Diploma magistrale|anni|Educatrice di asilo nido|Un lavoro meno faticoso fisicamente|2|3|m|1|0|9|educatore||edu,o50,bd,ai,mob
Valerio Donati|27|Ravenna|Laurea in scienze ambientali|incerto|Tecnico ambientale in una multiutility|Fare consulenza sull'ambiente|4|4|e|0|2|3|consulente-esg||tec
Teresa Giordano|39|Taranto|Laurea in infermieristica|cambio|Coordinatrice di reparto|Voglio lasciare l'ospedale|3|2|m|0|5|2|medico||san,gen,mob
Cesare Bonetti|44|Cremona|Laurea in economia|conferma|Direttore di un hotel di medie dimensioni|Capire se passo al management di catena|4|3|e|0|1|8|hotel-manager||mgr
Marina Pace|37|Pescara|Laurea in lingue|incerto|Agente di viaggi in un'agenzia|Un lavoro nel turismo ma creativo|4|4|m|0|0|8|travel-designer|Cr+8|mob
Alberto Zanetti|31|Bolzano|Laurea in ingegneria energetica|conferma|Tecnico di impianti fotovoltaici|Capire se fare l'ingegnere progettista|4|4|d|0|2|3|ingegnere-progettista|Cr+6|tec,desk
Federica Marchi|26|Roma|Laurea in psicologia|neolaureato|Tirocinio post laurea in un servizio sociale|Psicologa clinica o HR?|5|4|m|0|5|2,10|psicologo||neo,mob
Antonio Sorrentino|35|Napoli|Diploma di maturità|incerto|Commesso in un negozio di telefonia|Un lavoro di tecnologia, ma non da laureato|4|3|m|0|6|0|tecnico-it||tec,mob
Carlotta Rossetti|29|Torino|Laurea in comunicazione|incerto|Account in un'agenzia pubblicitaria|Direzione creativa o gestione clienti|5|3|e|0|0|6|art-director||creat
Dario Mele|57|Brindisi|Laurea in giurisprudenza|anni|Funzionario di ente locale|Consulenza in pensione anticipata|2|3|d|1|3|10|consulente-management||o50,bd,ai,desk
Angela Rao|32|Milano|Laurea in design|incerto|Designer di interfacce, precaria|Capire se UX research fa per me|5|4|e|0|4|0|ux-researcher|Re+8|creat
Mauro Fabiani|51|Perugia|Diploma di perito|anni|Responsabile qualità in un'azienda alimentare|Un ruolo con più strategia|3|3|d|0|2|3|responsabile-qualita||o50,tec,desk
Debora Silvestri|21|Pavia|Biotecnologie (2° anno)|studio|Studia molto, poca idea dopo|Lavorare all'aperto, con la natura|4|4|e|0|5|2,9|guida-naturalistica||stu
Salvatore Costanzo|34|Palermo|Laurea in ingegneria|incerto|Sviluppatore in un'azienda sanitaria|Lavorare sull'intelligenza artificiale|4|3|e|0|2|0|ai-engineer||tec,desk
Roberta Piazza|40|Milano|Laurea in scienze politiche|conferma|Event manager, mamma di una bimba|Meno viaggi e orari prevedibili|5|2|m|0|3|6,7|event-manager|Co+8|gen,mob
Emanuele Loi|28|Cagliari|Laurea in informatica|conferma|Sviluppatore front-end remoto|Meno creare, più verificare|5|4|d|0|2|0|qa-tester||tec,desk
Ginevra Mazza|24|Siena|Laurea in storia dell'arte|neolaureato|Ricercatrice precaria|Lavorare in una casa d'aste|4|3|m|0|4|7|curatore-museale||neo,creat,mob
Franco Bianchi|62|Alessandria|Diploma di ragioneria|anni|Revisore dei conti, prepensionamento|Un'attività da pensionato attivo|2|3|d|1|1|1|auditor||o50,bd,ai,desk
Jessica Murgia|27|Olbia|Laurea in turismo|incerto|Receptionist stagionale|Un lavoro tutto l'anno|4|3|m|0|1|8|hotel-manager|Le+8|mob
Leonardo Cassano|43|Roma|Laurea in economia|cambio|Consulente in una big four, 70 ore a settimana|Uscire dalla consulenza|5|2|e|0|1|1|controller||mgr,gen
Mara Donato|36|Napoli|Laurea in lingue|conferma|Customer care per un e-commerce|Diventare responsabile del servizio clienti|4|3|m|0|0|5|customer-success||mob
Fulvio Ferri|47|Salerno|Diploma agrario|anni|Gestisce un negozio di ferramenta|Cosa succede se il negozio chiude|2|2|m|1|6|5|store-manager||art,bd,ai,mob
Aurora Gallo|20|Roma|Lettere (1° anno)|studio|Studia e fa le recensioni di libri|Scrivere e spiegare per mestiere|5|4|m|0|0|6,7|divulgatore|Cu+8|stu,creat,mob
Manuel Greco|25|Napoli|Laurea in informatica|neolaureato|Cerca il primo lavoro dev|Sicurezza informatica|5|4|d|0|2|0,12|cybersecurity||neo,tec,desk
Tiziana Conte|45|Lecce|Laurea in lingue|conferma|Impiegata HR in una PMI|Passare a formazione e sviluppo|3|3|d|0|0|10,9|career-coach||desk
Gaia Marino|33|Bologna|Laurea in scienze della comunicazione|incerto|Wedding planner part-time|Un lavoro creativo con orari decenti|5|3|m|0|0|7,8|organizzatore-festival||creat,mob
Nadia Ferraro|38|Cosenza|Laurea in economia|incerto|Segretaria amministrativa|Passare a contabilità e fisco|3|4|d|0|1|1|commercialista||insod,desk
Kevin Bassi|22|Rimini|Diploma alberghiero|studio|Fa la stagione in un resort|Capire cosa fare dopo la stagione|4|3|m|0|6|8|sommelier||stu,mob
Manola Cecchi|59|Livorno|Diploma magistrale|anni|Ex segretaria, in cerca di lavoro|Rimettermi in gioco a 59 anni|2|2|m|0|6|10|office-manager||o50,bd,mob
Piero Valenti|37|Torino|Laurea in matematica|conferma|Attuario in una compagnia di assicurazioni|Capire se passo a ruoli di prodotto|4|4|d|0|2|1|attuario||desk
Chiara D'Angelo|30|Pescara|Laurea in architettura|incerto|Disegnatrice CAD in uno studio|Progettare cose che si usano|4|4|e|0|4|11|ux-designer||tec
Gennaro Esposito|41|Napoli|Diploma di perito|conferma|Titolare di un'officina|Ampliare e metterla davvero in proprio|2|2|m|0|6|3|founder||art,bd,mob
Sabrina Testi|35|Milano|Laurea in lettere|conferma|Responsabile risorse umane|Passare dalle persone ai processi|5|3|e|0|0|10|business-analyst||mgr
Ettore Longhi|29|Roma|Laurea in economia|incerto|Analista in una banca, ritmi pessimi|Un lavoro con i dati, meno finanza|5|4|d|0|1|0,1|data-analyst||desk
Ludovica Bernardi|32|Milano|Laurea in fisica|cambio|Ricercatrice che lascia l'accademia|Capire dove posso essere utile|5|4|e|1|2|0|data-scientist|Cr+8|ai,tec
Armando Cesari|54|Ferrara|Laurea in ingegneria|anni|Direttore di stabilimento|Fare il consulente per piccole imprese|3|3|d|0|2|3|operations-manager||o50,mgr,desk
Daria Valentini|23|Trento|Laurea in design|neolaureato|Freelance da pochi mesi|Capire se serve un lavoro vero|5|3|m|0|4|4,6|videomaker||neo,creat,mob
Raffaele Tedesco|31|Caserta|Laurea in economia|incerto|Rappresentante commerciale|Un ruolo commerciale con clienti importanti|4|3|m|0|1|5|commerciale||comm,mob
Elisa Moro|39|Padova|Laurea in scienze dell'educazione|incerto|Insegnante di sostegno|Capire se continuare|4|2|m|0|0|9|insegnante||edu,gen,mob
Domenico Russo|50|Reggio Calabria|Laurea in giurisprudenza|conferma|Avvocato in un piccolo studio|Meno udienze, più consulenza|3|3|d|0|3|10|avvocato||o50,desk
Cinzia Pastore|43|Cagliari|Laurea in scienze politiche|cambio|Fundraiser in un'associazione|Passare al privato|4|3|e|0|3|10|fundraiser||mgr
Tobia Pinna|26|Sassari|Laurea in lettere|neolaureato|Lavora in un negozio di fumetti|Fare il game designer|5|4|e|0|4|7|game-designer||neo,creat
Antonella Gentile|46|Potenza|Laurea in biologia|conferma|Tecnica di laboratorio, stagista da sempre|Una promozione che non arriva|3|3|d|0|5|2|tecnico-laboratorio||o50,tec,desk
Luigi Sartori|34|Treviso|Laurea in economia|incerto|Promotore finanziario|Capire se vendere è davvero la mia strada|4|3|e|0|1|1|consulente-finanziario||comm
Yasmin Haddad|29|Milano|Laurea in lingue|conferma|Mediatrice culturale in una cooperativa|Crescere nella cooperazione internazionale|4|3|m|0|0|10|mediatore-culturale||mob
Pasquale Vitiello|48|Benevento|Perito elettrotecnico|anni|Manutentore industriale|Fare il formatore interno|2|3|m|0|2|3|manutentore||tec,o50,bd,mob
`;

const AX = { An: 'Analisi', Re: 'Relazione', Cr: 'Creatività', Cu: 'Curiosità', Le: 'Leadership', Me: 'Metodo', Co: 'Concretezza' };
const DISPOSITIVO = { m: 'solo telefono', d: 'computer', e: 'telefono e computer' };

export function leggiPersonas(MONDI, BACKGROUND) {
  return RIGHE.trim().split('\n').map((riga, i) => {
    const c = riga.split('|');
    if (c.length !== 16) throw new Error(`Riga ${i + 1} di personas-data: ${c.length} colonne invece di 16 (${c[0]})`);
    const scarti = {};
    (c[14] ? c[14].split(';') : []).filter(Boolean).forEach((s) => {
      const m = /^([A-Z][a-z])([+-]\d+)$/.exec(s);
      if (!m || !AX[m[1]]) throw new Error(`Scarto non valido "${s}" (${c[0]})`);
      scarti[AX[m[1]]] = Number(m[2]);
    });
    return {
      id: i + 1,
      nome: c[0], eta: Number(c[1]), citta: c[2], studio: c[3], momento: c[4], situazione: c[5], obiettivo: c[6],
      digitale: Number(c[7]), pazienza: Number(c[8]), dispositivo: DISPOSITIVO[c[9]], solo_telefono: c[9] === 'm',
      scettico_ai: c[10] === '1', background: BACKGROUND[Number(c[11])],
      mondi: c[12].split(',').map((x) => MONDI[Number(x)]),
      ruolo: c[13], scarti, etichette: c[15].split(','),
    };
  });
}
