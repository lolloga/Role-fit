// Titoli come si leggono negli annunci di lavoro italiani, in tutte le funzioni.
// Li abbiamo scritti noi a memoria: non vengono da un archivio. Servono a
// controllare che il motore riconosca un mestiere anche quando il titolo non è
// quello del catalogo.
//   titolo > ruolo del catalogo che deve essere riconosciuto come lo stesso lavoro
//            (o il più vicino, se il catalogo non ha proprio quel mestiere)
// LAVORO: usata per completare il vocabolario di js/ruoli-funzioni.js.
// VERIFICA: scritta insieme all'altra e tenuta da parte. Con le sole parole nate
// da LAVORO i titoli riconosciuti qui passavano da 25 a 31 su 72: è il numero che
// dice quanto il vocabolario regge su titoli mai visti. Solo dopo quella misura
// abbiamo aggiunto anche le parole che mancavano, quindi oggi non verifica più niente
// di nuovo: serve a non tornare indietro.
const leggi = (t) => t.trim().split('\n').flatMap((riga) => {
  const [funzione, resto] = riga.split(': ');
  return resto.split('; ').map((x) => { const [titolo, ruolo] = x.split(' > '); return { funzione, titolo, ruolo }; });
});
export const LAVORO = leggi(`
servizi: Commessa abbigliamento > store-manager; Addetto vendita > store-manager; Cassiera supermercato > store-manager; Banconista gastronomia > store-manager; Cameriere di sala > sommelier; Barista > sommelier; Pizzaiolo > chef; Aiuto cuoco > chef; Panettiere > chef; Receptionist d'albergo > hotel-manager; Governante ai piani > hotel-manager; Portiere di notte > hotel-manager; Guida turistica > guida-naturalistica; Accompagnatore escursioni > guida-naturalistica; Agente di viaggio > travel-designer
vendite: Venditore porta a porta > commerciale; Informatore scientifico > commerciale; Operatore call center > customer-success; Promoter > commerciale; Consulente assicurativo > consulente-finanziario; Area manager > commerciale; Agente immobiliare > commerciale; Responsabile acquisti > buyer
operazioni: Operaio di produzione > manutentore; Saldatore > manutentore; Magazziniere mulettista > logistica; Autista consegne > logistica; Corriere > logistica; Idraulico > manutentore; Muratore > tecnico-cantiere; Tornitore CNC > manutentore; Falegname > restauratore; Giardiniere > agronomo; Disegnatore tecnico > ingegnere-progettista; Responsabile sicurezza cantieri > tecnico-cantiere; Operatore droni > pilota-droni
tecnologia: Programmatore Java > sviluppatore-software; Web developer > sviluppatore-frontend; Amministratore di sistema > devops; Architetto cloud > solution-architect; Tecnico informatico > tecnico-it; Database administrator > devops; Business intelligence specialist > data-analyst; Analista funzionale > business-analyst
amministrazione: Ragioniera > contabile; Impiegata amministrativa > contabile; Segretaria > office-manager; Consulente del lavoro > commercialista; Notaio > avvocato; Praticante avvocato > avvocato; Impiegato comunale > funzionario-pubblico; Addetto recupero crediti > contabile
comunicazione: Web designer > ui-designer; Illustratore > art-director; Fotografa > videomaker; Digital strategist > marketing-specialist; SEO specialist > performance-marketing; Speaker radiofonico > producer-musicale; Sviluppatore di videogiochi > game-designer; Traduttore > copywriter; Fonico > producer-musicale
persone: Operatore socio sanitario > infermiere; Badante > educatore; Maestra di scuola primaria > insegnante; Professore di matematica > insegnante; Logopedista > fisioterapista; Ostetrica > infermiere; Dentista > medico; Animatore centro estivo > educatore; Istruttore di nuoto > formatore; Divulgatore scientifico > divulgatore`);
export const VERIFICA = leggi(`
servizi: Commesso calzature > store-manager; Addetta alle vendite > store-manager; Scaffalista > store-manager; Banchista di macelleria > store-manager; Chef de rang > sommelier; Bartender > sommelier; Maître > sommelier; Pasticciere > chef; Gelataio artigianale > chef; Lavapiatti > chef; Addetto alla reception > hotel-manager; Concierge > hotel-manager; Cameriera ai piani > hotel-manager; Guida ambientale > guida-naturalistica; Consulente viaggi > travel-designer; Visual merchandiser > store-manager
vendite: Venditrice auto > commerciale; Telefonista vendite > commerciale; Operatrice contact center > customer-success; Consulente bancario > consulente-finanziario; Rappresentante > commerciale; Funzionario commerciale > commerciale; Intermediario assicurativo > consulente-finanziario; Addetta ufficio acquisti > buyer
operazioni: Operaia addetta al confezionamento > manutentore; Montatore meccanico > manutentore; Carrellista > logistica; Autotrasportatore > logistica; Termoidraulico > manutentore; Carpentiere edile > tecnico-cantiere; Fresatore > manutentore; Ebanista > restauratore; Vivaista > agronomo; Perito meccanico > ingegnere-progettista; Direttore lavori > tecnico-cantiere; Tecnico caldaie > manutentore; Addetto controllo qualità > responsabile-qualita
tecnologia: Full stack engineer > sviluppatore-software; Webmaster > sviluppatore-frontend; System administrator > devops; Network engineer > devops; Assistenza hardware > tecnico-it; Data engineer > data-scientist; Ethical hacker > cybersecurity; Analista programmatore > sviluppatore-software
amministrazione: Contabile > contabile; Addetta buste paga > contabile; Segretario di studio > office-manager; Tributarista > commercialista; Giurista d'impresa > avvocato; Impiegato ufficio anagrafe > funzionario-pubblico; Credit manager > analista-finanziario; Back office > office-manager
comunicazione: Grafico pubblicitario > ui-designer; Montatore video > videomaker; Digital marketing manager > marketing-specialist; Tecnico del suono > producer-musicale; Interprete > mediatore-culturale; Correttore di bozze > copywriter; Wedding planner > event-manager; Addetta stampa > ufficio-stampa; Level designer > game-designer
persone: OSS in RSA > infermiere; Assistente familiare > educatore; Insegnante di sostegno > insegnante; Maestro d'asilo > educatore; Tecnico ortopedico > fisioterapista; Odontoiatra > medico; Educatrice di nido > educatore; Personal trainer > formatore; Selezionatrice > recruiter; Addetto risorse umane > hr-generalist`);
