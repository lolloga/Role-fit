// RoleFit, a quale parte dell'azienda appartiene un ruolo del catalogo.
//
// Le sette dimensioni dicono COME lavora una persona, non DOVE. Da sole mettono
// vicini un farmacista e chi pianifica le vendite, perché entrambi lavorano con
// metodo e con le persone. Qui sta la seconda metà del confronto: la funzione
// scelta dall'azienda e le parole del titolo che ha scritto. Regole fisse, in
// chiaro, usate dal controllo di realtà e dal match (match-engine.js).
import { ROLES } from './v2-roles.js';
import { AREE_PER_MONDO } from './v2-engine.js';
import { SETTORI } from './azienda-items.js';

// Funzioni di azienda-items.js. La prima è quella principale, le altre pesano meno.
const PER_AREA = {
  dati: ['tecnologia', 'amministrazione'],
  tecnologia: ['tecnologia'],
  prodotto: ['comunicazione', 'tecnologia'],
  comunicazione: ['comunicazione'],
  marketing: ['comunicazione', 'vendite'],
  vendite: ['vendite'],
  consulenza: ['operazioni', 'amministrazione'],
  persone: ['persone'],
  finanza: ['amministrazione'],
  istituzioni: ['amministrazione'],
  educazione: ['persone'],
  salute: ['persone'],
  tecnica: ['operazioni'],
  ospitalita: ['servizi'],
  cultura: ['comunicazione'],
};
const PER_RUOLO = {
  'analista-finanziario': ['amministrazione'],
  controller: ['amministrazione', 'vendite', 'operazioni'],
  'risk-analyst': ['amministrazione', 'tecnologia'],
  attuario: ['amministrazione'],
  'business-analyst': ['tecnologia', 'vendite', 'amministrazione'],
  'ricercatore-mercato': ['comunicazione', 'vendite'],
  'tecnico-it': ['tecnologia', 'operazioni'],
  buyer: ['vendite', 'operazioni'],
  'store-manager': ['servizi', 'vendite'],
  'customer-success': ['vendite', 'servizi'],
  'event-manager': ['comunicazione', 'servizi'],
  'project-manager': ['operazioni', 'tecnologia'],
  'consulente-innovazione': ['tecnologia', 'comunicazione'],
  'office-manager': ['amministrazione', 'persone'],
  fundraiser: ['vendite', 'persone'],
  'consulente-finanziario': ['vendite', 'amministrazione'],
  'perito-assicurativo': ['operazioni', 'amministrazione'],
  farmacista: ['persone', 'servizi'],
  ricercatore: ['tecnologia'],
  architetto: ['operazioni', 'comunicazione'],
  'ingegnere-progettista': ['operazioni', 'tecnologia'],
  'travel-designer': ['servizi', 'vendite'],
};
const AREA = Object.fromEntries(ROLES.map((r) => [r.id, r.area]));
const funzioniDi = (id) => PER_RUOLO[id] || PER_AREA[AREA[id]] || [];

// Parole del titolo (senza accenti) e ruoli del catalogo di cui parlano.
const TEMI = [
  [/\b(commercial\w*|vendit\w*|sales|agenzi[ae]|agent[ei]|key account|account|clienti|clientela)\b/, ['commerciale', 'account-manager', 'business-developer', 'customer-success']],
  [/\b(pianificazione|planning|planner|budget|forecast|controllo di gestione|controller|controlling)\b/, ['controller', 'business-analyst', 'analista-finanziario']],
  [/\b(analis[it]\w*|analyst|analytics|dati|data|statistic\w*|insight|reporting)\b/, ['data-analyst', 'business-analyst', 'data-scientist', 'ricercatore-mercato', 'controller']],
  [/\b(acquist\w*|buyer|procurement|approvvigionament\w*|category)\b/, ['buyer', 'logistica']],
  [/\b(negozio|store|punto vendita|boutique|reparto)\b/, ['store-manager', 'commerciale']],
  [/\b(assistenza clienti|customer|help ?desk|post vendita)\b/, ['customer-success', 'account-manager', 'tecnico-it']],
  [/\b(sviluppator\w*|developer|software|programmator\w*|backend|frontend|front end|back end|app)\b/, ['sviluppatore-software', 'sviluppatore-frontend', 'devops', 'qa-tester', 'solution-architect']],
  [/\b(sistemist\w*|cloud|devops|infrastruttur\w* it|reti|tecnic[oai] it)\b/, ['devops', 'tecnico-it', 'cybersecurity', 'solution-architect']],
  [/\b(sicurezza informatica|cyber\w*)\b/, ['cybersecurity', 'devops']],
  [/\b(intelligenza artificiale|machine learning|deep learning|(?<!governante |cameriera |camerieri |addett[oaie] )ai(?! (piani|clienti|reparti|servizi|tavoli|pazienti|banchi|progetti)))\b/, ['ai-engineer', 'data-scientist']],
  [/\b(collaud\w*|test(er|ing)?|qualita|quality)\b/, ['qa-tester', 'responsabile-qualita', 'tecnico-laboratorio']],
  [/\b(prodotto|product)\b/, ['product-manager', 'product-owner', 'brand-manager']],
  [/\b(ux|esperienza utente|service design\w*)\b/, ['ux-designer', 'ux-researcher', 'service-designer']],
  [/\b(grafic\w*|ui|visual|art director|design\w*)\b/, ['ui-designer', 'art-director', 'ux-designer']],
  [/\b(copy\w*|redattor\w*|redazione|contenut\w*|content|editor\w*)\b/, ['copywriter', 'content-strategist', 'giornalista']],
  [/\b(social|community)\b/, ['social-media-manager', 'content-strategist']],
  [/\b(video\w*|fotograf\w*|montagg\w*)\b/, ['videomaker', 'art-director']],
  [/\b(stampa|relazioni esterne|media relations|pr)\b/, ['ufficio-stampa', 'giornalista']],
  [/\b(marketing|campagne|advertising|brand|marchio)\b/, ['marketing-specialist', 'performance-marketing', 'brand-manager']],
  [/\b(event[io]|fier[ae]|congress\w*)\b/, ['event-manager', 'organizzatore-festival']],
  [/\b(progett[io]|project|(gestione|responsabile|capo) commess[ae]|di commessa|commesse|pmo)\b/, ['project-manager', 'operations-manager']],
  [/\b(operation[si]?|stabilimento|produzione|linea)\b/, ['operations-manager', 'ingegnere-produzione', 'manutentore']],
  [/\b(logistic\w*|magazzin\w*|spedizion\w*|trasport\w*|supply chain|flotta)\b/, ['logistica', 'operations-manager']],
  [/\b(manuten\w*|meccanic\w*|installator\w*|elettricist\w*|impianti\w*|officina)\b/, ['manutentore', 'elettricista', 'tecnico-rinnovabili']],
  [/\b(fotovoltaic\w*|solar[ei]|eolic\w*|rinnovabil\w*|energetic\w*)\b/, ['tecnico-rinnovabili', 'elettricista', 'ingegnere-progettista']],
  [/\b(progettist\w*|ingegner\w*|cad|meccatronic\w*)\b/, ['ingegnere-progettista', 'ingegnere-produzione']],
  [/\b(cantier\w*|geometra|edil\w*|capocantiere)\b/, ['tecnico-cantiere', 'architetto']],
  [/\b(architett\w*|interni)\b/, ['architetto', 'ui-designer']],
  [/\b(laborator\w*|chimic\w*|microbiolog\w*)\b/, ['tecnico-laboratorio', 'ricercatore', 'responsabile-qualita']],
  [/\b(ricerca e sviluppo|ricercator\w*|r&d)\b/, ['ricercatore', 'ingegnere-progettista']],
  [/\b(agronom\w*|agricol\w*|vigneto|serra|serre)\b/, ['agronomo']],
  [/\b(contabil\w*|amministrativ\w*|fattur\w*|paghe|payroll|tesoreria|ragioner\w*)\b/, ['contabile', 'commercialista', 'auditor']],
  [/\b(revisor\w*|audit\w*)\b/, ['auditor', 'compliance', 'controller']],
  [/\b(fiscal\w*|tribut\w*|commercialista|bilancio)\b/, ['commercialista', 'contabile']],
  [/\b(finanz\w*|finance|investiment\w*|credito|risparmi\w*)\b/, ['analista-finanziario', 'consulente-finanziario', 'controller']],
  [/\b(rischi?o?|risk|attuari\w*)\b/, ['risk-analyst', 'attuario', 'compliance']],
  [/\b(sinistri|perit[oi]|liquidator\w*)\b/, ['perito-assicurativo', 'risk-analyst']],
  [/\b(legal\w*|avvocat\w*|contratti|contrattualist\w*)\b/, ['avvocato', 'compliance']],
  [/\b(compliance|privacy|normativ\w*|antiriciclaggio)\b/, ['compliance', 'auditor', 'avvocato']],
  [/\b(sostenibilita|esg|ambientale)\b/, ['consulente-esg']],
  [/\b(bandi|europrogett\w*|fondi europei|gare)\b/, ['europrogettista', 'funzionario-pubblico']],
  [/\b(raccolta fondi|fundrais\w*|donator\w*|sostenitori)\b/, ['fundraiser']],
  [/\b(risorse umane|hr|personale|people|welfare)\b/, ['hr-generalist', 'recruiter']],
  [/\b(selezion\w*|recruit\w*|talent)\b/, ['recruiter', 'hr-generalist']],
  [/\b(formazione|formator\w*|trainer|docent\w*|insegnant\w*|tutor|didattic\w*)\b/, ['formatore', 'insegnante', 'career-coach']],
  [/\b(orientat\w*|orientamento|coach\w*)\b/, ['career-coach', 'formatore', 'psicologo']],
  [/\b(ufficio|office|segreter\w*|segretari\w*|assistente di direzione)\b/, ['office-manager', 'contabile']],
  [/\b(educator\w*|educativ\w*|doposcuola|nido)\b/, ['educatore', 'insegnante']],
  [/\b(assistente social\w*|servizi sociali)\b/, ['assistente-sociale', 'educatore']],
  [/\b(infermier\w*|corsia|reparto di degenza)\b/, ['infermiere']],
  [/\b(medic[oai]|sanitari\w*)\b/, ['medico', 'infermiere']],
  [/\b(psicolog\w*)\b/, ['psicologo']],
  [/\b(fisioterap\w*|riabilitazion\w*)\b/, ['fisioterapista']],
  [/\b(farmac\w*)\b/, ['farmacista']],
  [/\b(nutrizion\w*|dietist\w*)\b/, ['nutrizionista']],
  [/\b(cuoc[oa]|chef|cucina|pasticcer\w*)\b/, ['chef']],
  [/\b(albergo|hotel|ricevimento|reception|front office|accoglienza)\b/, ['hotel-manager', 'office-manager']],
  [/\b(ristorante|sala|sommelier|vini|cantina)\b/, ['sommelier', 'hotel-manager', 'store-manager']],
  [/\b(viagg\w*|turis\w*|travel|itinerari)\b/, ['travel-designer', 'guida-naturalistica']],
  [/\b(museo|museal\w*|mostr[ae]|collezion\w*|curator\w*)\b/, ['curatore-museale']],
  [/\b(restaur\w*)\b/, ['restauratore']],
  [/\b(partnership|sviluppo mercati|nuovi mercati|espansione|estero|export)\b/, ['business-developer', 'commerciale']],
  [/\b(innovazione)\b/, ['consulente-innovazione', 'product-manager']],
  [/\b(consulen\w*)\b/, ['consulente-management']],
  [/\b(gis|territorial\w*|cartograf\w*)\b/, ['analista-gis']],
  [/\b(giornalist\w*|cronist\w*)\b/, ['giornalista']],
  [/\b(mediator\w*|interpret[ei]|cultural\w*)\b/, ['mediatore-culturale']],
];

// Come si scrivono davvero i mestieri negli annunci, in tutte le funzioni: il
// titolo del catalogo è uno solo, chi cerca una persona ne usa molti. Quando il
// catalogo non ha quel mestiere (per esempio cameriere), si indicano i più vicini.
// Controllo su titoli reali: tests/matching/titoli-reali.mjs.
TEMI.push(
  // negozio, ristorazione, accoglienza
  [/\b((?<!gestione |responsabile |capo |di |su )commess[oaie]|cassier\w*|banconist\w*|banchist\w*|scaffalist\w*|visual merchandiser|addett[oaie] (alla |alle )?vendit[ae])\b/, ['store-manager', 'commerciale']],
  [/\b(camerier\w*(?! (ai|al) pian[io])|barist\w*|barman|barlady|bartender|chef de rang|maitre)\b/, ['sommelier', 'hotel-manager', 'store-manager']],
  [/\b(pizzaiol\w*|panettier\w*|fornai\w*|cuoch[ie]|pasticci\w*|gelatai\w*|lavapiatti|macellai\w*)\b/, ['chef']],
  [/\b(receptionist|governant[ei]|camerier\w* (ai|al) pian[io]|portier[ei]|concierge|albergh\w*|direzione hotel)\b/, ['hotel-manager']],
  [/\b(guid[ae] (turistic\w*|escursionistic\w*|naturalistic\w*|ambiental[ei]|alpin\w*|museal\w*)|escursion\w*|accompagnat\w*)\b/, ['guida-naturalistica', 'travel-designer']],
  // vendite e clienti
  [/\b(vendit(or[ei]|rice|rici)|informat(or[ei]|rice|rici) scientific\w*|promoter|rappresentant[ei]|area manager|immobiliar\w*|business developer)\b/, ['commerciale', 'business-developer', 'account-manager']],
  [/\b(call center|contact center)\b/, ['customer-success', 'commerciale']],
  [/\b(assicurativ\w*|consulent[ei] bancari\w*|promotor[ei] finanziari\w*)\b/, ['consulente-finanziario', 'perito-assicurativo']],
  // produzione, logistica, cantiere
  [/\b(opera[io]\w*|saldat\w*|tornit\w*|fresat\w*|cnc|confezionament\w*|montat(or[ei]|rice|rici)(?! video)|idraulic\w*|termoidraulic\w*|caldai[ae])\b/, ['manutentore', 'elettricista']],
  [/\b(mulettist\w*|carrellist\w*|autist\w*|autotrasport\w*|corrier[ei]|consegne)\b/, ['logistica']],
  [/\b(murator\w*|carpentier\w*|cantieri|direttor[ei] lavori)\b/, ['tecnico-cantiere']],
  [/\b(falegnam\w*|ebanist\w*)\b/, ['restauratore', 'manutentore']],
  [/\b(giardinier\w*|vivaist\w*)\b/, ['agronomo']],
  [/\b(disegnat(or[ei]|rice|rici) (tecnic\w*|meccanic\w*|cad)|perit[oi] (meccanic\w*|industrial\w*|elettrotecnic\w*))\b/, ['ingegnere-progettista', 'tecnico-cantiere']],
  [/\b(dron[ei])\b/, ['pilota-droni']],
  [/\b(imprendit\w*|founder|fondat\w*)\b/, ['founder']],
  // tecnologia e dati
  [/\b(programmatic[ei]|web developer|webmaster|full stack)\b/, ['sviluppatore-software', 'sviluppatore-frontend']],
  [/\b(amministrat(or[ei]|rice|rici) di sistema|system administrator|network engineer|database administrator|dba)\b/, ['devops', 'tecnico-it']],
  [/\b(architett[oaie] (cloud|software|di sistemi)|solution architect)\b/, ['solution-architect', 'devops']],
  [/\b((?<!sicurezza )informatic[oaie]|hardware)\b/, ['tecnico-it', 'sviluppatore-software']],
  [/\b(business intelligence|bi)\b/, ['data-analyst', 'business-analyst']],
  [/\b(data engineer)\b/, ['data-scientist', 'devops']],
  [/\b(ethical hacker)\b/, ['cybersecurity']],
  // amministrazione, finanza, legale
  [/\b(ragionier\w*|recupero crediti|buste paga)\b/, ['contabile', 'commercialista']],
  [/\b(consulent[ei] del lavoro)\b/, ['commercialista', 'hr-generalist']],
  [/\b(nota(io|ia|i)|giurist\w*)\b/, ['avvocato']],
  [/\b(funzionari[oae]? pubblic\w*|comunal[ei]|anagrafe|pubblica amministrazione|ente pubblico)\b/, ['funzionario-pubblico']],
  [/\b(credit manager)\b/, ['analista-finanziario', 'risk-analyst']],
  [/\b(back office|segretari[oa])\b/, ['office-manager', 'contabile']],
  // comunicazione, prodotto, spettacolo
  [/\b(illustrat\w*)\b/, ['art-director', 'ui-designer']],
  [/\b(digital strategist|web marketing)\b/, ['marketing-specialist', 'content-strategist', 'performance-marketing']],
  [/\b(seo|sem)\b/, ['performance-marketing', 'content-strategist']],
  [/\b(podcast|musical[ei]|music\w*|fonic[oaie]|tecnic[oaie] del suono|speaker|radiofonic\w*)\b/, ['producer-musicale']],
  [/\b(game designer|level designer|videogioc\w*|giochi)\b/, ['game-designer']],
  [/\b(tradutt\w*|traduzion\w*|correttor\w*|bozze)\b/, ['copywriter', 'mediatore-culturale']],
  [/\b(sondagg\w*|ricerche di mercato|ricercat\w* di mercato)\b/, ['ricercatore-mercato']],
  [/\b(festival|rassegn[ae]|event manager|wedding planner)\b/, ['organizzatore-festival', 'event-manager']],
  // persone, formazione, cura
  [/\b(operat\w* socio ?sanitari\w*|oss|ostetric\w*)\b/, ['infermiere', 'assistente-sociale']],
  [/\b(badant[ei]|assistent[ei] familiar[ei]|(maestr[oaie]|insegnant[ei]) d asilo|animat(or[ei]|rice|rici))\b/, ['educatore', 'assistente-sociale']],
  [/\b(maestr[oaie]|professor\w*|scuol[ae] (primaria|media|superiore))\b/, ['insegnante', 'educatore']],
  [/\b(logopedist\w*|ortopedic\w*)\b/, ['fisioterapista', 'educatore']],
  [/\b(dentist\w*|odontoiatr\w*)\b/, ['medico']],
  [/\b(istrutt(or[ei]|rice|rici) (di|sportiv\w*)|personal trainer)\b/, ['formatore', 'educatore']],
  [/\b(divulgat\w*|divulgazione)\b/, ['divulgatore', 'giornalista', 'insegnante']],
);

export const semplice = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9& ]+/g, ' ').replace(/\s+/g, ' ').trim();

export function ruoliDalTitolo(titolo) {
  const t = semplice(titolo);
  return new Set(TEMI.filter(([re]) => re.test(t)).flatMap(([, ids]) => ids));
}

// Parole che nel titolo dicono il livello. "manager" da solo non basta: un account
// manager non guida per forza qualcuno.
const LIVELLI_NEL_TITOLO = [
  [/\b(stage|stagista|tirocinante|apprendista|junior|jr)\b/, 0],
  [/\b(senior|sr)\b/, 2],
  [/\b(responsabile|capo(?! partita)|capocantiere|coordinat\w*|direttor\w*|direttrice|head|team leader)\b/, 3],
];
export function livelloDalTitolo(titolo) {
  return LIVELLI_NEL_TITOLO.find(([re]) => re.test(semplice(titolo)))?.[1] ?? null;
}

// La persona ha un campo dichiarato (CAMPI) invece di un ruolo: quanto è lo stesso?
// Molti lavori stanno in più campi (un perito fa operazioni e amministrazione): se
// il lavoro scritto nel titolo sta anche in quello detto dalla persona, vale 0,7.
export function campoCoerente(campo, funzione, titolo = '') {
  const nota = !!funzione && funzione !== 'altro';
  if (nota && campo === funzione) return 1;
  const temi = [...ruoliDalTitolo(titolo)];
  if (temi.some((id) => funzioniDi(id).includes(campo))) return nota ? 0.7 : 1;
  return nota || temi.length ? 0 : null;
}
export const campiDi = (id) => funzioniDi(id);
// I lavori del catalogo che stanno in un campo: prima quelli che ci stanno del
// tutto, poi quelli che ci stanno in parte. In ordine alfabetico, senza preferenze.
export const lavoriDelCampo = (campo) => [0, 1].flatMap((parte) => ROLES
  .filter((r) => { const i = funzioniDi(r.id).indexOf(campo); return parte ? i > 0 : i === 0; })
  .sort((a, b) => a.nome.localeCompare(b.nome, 'it')).map(({ id, nome }) => ({ id, nome })));

// Quanto un ruolo del catalogo parla dello stesso lavoro: da 0 a 1.
// Il titolo pesa più della funzione. Il settore serve solo quando il titolo non
// dice niente: distingue i ruoli possibili, ma da solo non basta mai per dire
// che il lavoro è lo stesso (massimo 0,6, sotto COERENTE di azienda-engine.js).
// Restituisce null se di quel lavoro non sappiamo niente (funzione "altro",
// settore non detto e titolo che non riconosciamo): meglio dirlo che inventare.
// «Responsabile», «coordinatrice», «direttore»: qualunque sia il campo, una parte
// del lavoro è organizzare persone e attività, cioè quello che fanno questi ruoli.
const COORDINANO = ['operations-manager', 'project-manager'];
export function creaCoerenza({ titolo, funzione, settore = null }) {
  const temi = ruoliDalTitolo(titolo);
  const nota = funzione && funzione !== 'altro';
  const aree = AREE_PER_MONDO[SETTORI.find((s) => s.id === settore)?.testo] || null;
  const guida = livelloDalTitolo(titolo) === 3;
  if (!temi.size && !nota && !aree && !guida) return null;
  const lavoro = (id) => {
    const i = nota ? funzioniDi(id).indexOf(funzione) : -1;
    const f = i === 0 ? 1 : i > 0 ? 0.7 : 0;
    const s = aree?.includes(AREA[id]) || false;
    if (!temi.size) return nota ? f * (aree && !s ? 0.85 : 1) : s ? 0.6 : 0;
    return temi.has(id) ? (f || !nota ? 1 : 0.85) : f * 0.55;
  };
  return (id) => (guida && COORDINANO.includes(id) ? Math.max(lavoro(id), 0.85) : lavoro(id));
}
