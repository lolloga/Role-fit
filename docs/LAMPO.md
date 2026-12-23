# RoleFit Lampo — il test in circa 20 mosse

Il test d'ingresso di RoleFit, pensato per essere più corto e più piacevole del test attuale senza buttare la misura che c'è già.
Dal merge della PR #57 è il test che parte dalla home e da ogni «Fai il test» (sezione 14). Il test a capitoli è l'approfondimento, il test classico la versione precedente. Le sezioni 1-13 raccontano come ci si è arrivati.

## 1. Audit del test attuale

I numeri vengono dal codice e da una simulazione con 500 persone virtuali (non persone vere). I tempi sono **stimati**, con ipotesi uguali per tutti i test (3 s per leggere una carta, 6 s per un duello, 14 s per mettere in ordine 3 messaggi, 35 s per distribuire 10 gettoni…): servono a confrontare, non a promettere.

| | Test classico (`test.html`) | Test a capitoli (`test-v2.html`) |
|---|---|---|
| Interazioni | circa 24 passi (stima nel codice): domande fisse (nome, età, studi…), domande dell'AI, 5 attività (riunione, termometro, dilemma, costruisci, smonta), domanda finale | 45: 3 di apertura, 28 carte, 7 scene, 4-6 scelte difficili, 3 di chiusura |
| Tipi | domande a risposta chiusa o aperta + attività interattive | carte sì/forse/no, scene, budget a gettoni, scelte difficili |
| Attese | ogni domanda adattiva aspetta una risposta dell'AI | nessuna per rispondere (l'AI scrive i testi in anticipo) |
| Tempo stimato | non misurabile senza l'AI | circa 4,5 minuti, più la lettura e il pensare |
| Dove annoia | le domande aperte lunghe e le attese; la barra di avanzamento è una stima | 28 carte di fila (stesso gesto), il budget a gettoni (molti tocchi per una risposta), la domanda aperta sul "momento in cui il tempo è volato" |
| Dove si abbandona | a metà, dopo molte domande senza vedere niente; è la ragione per cui il test attuale "sembra lungo" | le carte (sono il 62% delle interazioni) e le schermate introduttive dei tre capitoli |
| Segnali da conservare | il confronto tra quello che si dice e quello che si sceglie, le attività con scelte concrete, il nome e il contesto | le 7 dimensioni, i punteggi fissi per ogni risposta, i ruoli dalla libreria (95), i controlli di qualità, il report con le prove |

Conclusione dell'audit: la misura del test a capitoli è buona (profilo ricostruito con correlazione 0,96 nella simulazione) ma costa 45 interazioni. Quasi metà sono carte tutte uguali, che dicono poco una a una.

## 2. La proposta: "Lampo"

**Idea:** meno interazioni, ma ognuna vale di più e cambia formato di continuo. Le scelte forzate (duelli e cursori) dicono più di un "sì" a una carta, perché costringono a rinunciare a qualcosa.

### Flusso, schermata per schermata

| # | Schermata | Formato | Esempio reale |
|---|---|---|---|
| 0 | Apertura | — | «Il tuo profilo, in 4 minuti.» Una mossa per volta, salviamo da soli. |
| 1-3 | Si parte | nome (si può saltare), momento, mondi | «In che momento sei?» · «Quali mondi ti incuriosiscono?» |
| 4-5 | Istinto | 2 carte da scorrere (sì / forse / no, anche trascinando) | «Aiutare un collega nuovo a sentirsi parte del team» |
| 6-9 | Il cuore del test | **duelli** (due scenari), **cursori** (dove ti metti tra due preferenze), **scene** con conseguenza, 1 carta: i formati si alternano | «Un pomeriggio a scoprire cosa raccontano i dati» ↔ «…a capire cosa pensano le persone» |
| fino a 17 | Il nucleo è di 14 mosse; se le due dimensioni in testa sono troppo vicine, fino a 3 mosse in più | duello o cursore | |
| 18 | Studi | un tocco | «Da dove parti?» |
| 19 | Livello di oggi, solo per chi lavora già | un tocco o salta | «Nel lavoro di oggi, dove ti ritrovi?» |
| 20 | Una domanda aperta, **facoltativa** e breve | testo o salta | «Hai già in mente un ruolo?» → «No, sorprendimi» |
| — | Risultato subito | costellazione + primo ruolo con percentuale | «Business developer 79%» |
| — | Facoltativo | «Vuoi più precisione? Altre 6 mosse (circa 1 minuto)» | |
| — | Report | gli altri due ruoli, il meccanismo personale, cosa evitare, il colpo di scena, le prove | stesso report del test a capitoli |

Totale: 19-22 interazioni (17-21 per chi ha già un nome sul profilo), 26 con l'affinamento.

### Come è adattivo davvero
- **Cosa esce dipende da cosa non si sa ancora.** Ogni mossa del nucleo ha un formato previsto (per variare), ma il contenuto lo sceglie l'incertezza sulle 7 dimensioni: si pesca ciò che tocca le dimensioni meno misurate. Due persone con risposte diverse fanno percorsi diversi (testato).
- **Si taglia ciò che non serve.** Una dimensione già chiara non riceve altre carte; una coppia già usata non torna mai; le scene che non aggiungerebbero niente non compaiono.
- **Si allunga solo se serve.** Dopo 14 mosse il test si ferma, a meno che le due dimensioni in testa siano quasi pari (allora fino a 3 mosse in più). Nella simulazione succede in media 1,4 volte.
- **La giornata risponde.** Dopo una scena compare una riga sulla conseguenza della scelta («Hai cominciato dai numeri del mese: adesso sai dove guardare»), senza dire niente sul punteggio.
- **Niente attese.** Il test non chiama l'AI: ogni mossa è istantanea. L'AI scrive solo il report, alla fine.

### UX (mobile first)
Una cosa alla volta · contatore «7 / 19» e barra · «Indietro» senza perdere le risposte · salvataggio automatico dopo ogni risposta e ripresa dalla stessa mossa · nessun muro di testo · feedback leggero (vibrazione, la riga di conseguenza) senza anticipare il verdetto · cursore con tastiera e descrizione a parole · si può saltare il nome e il ruolo in mente · il centro del cursore e «forse» sono risposte valide · nessun timer, nessuna penalità per chi è lento · movimento ridotto per chi lo ha scelto nel telefono.

## 3. Mappa interazioni → dimensioni → ruoli

Ogni risposta ha un punteggio fisso su una o due dimensioni (`js/v2-items.js`); i ruoli escono dal confronto tra il profilo e i 95 profili della libreria (`js/v2-roles.js`). Niente di tutto questo lo decide l'AI.

| Formato | Segnale sulle dimensioni |
|---|---|
| Carta | sì = dimensione ↑, no = ↓, forse ≈ 0; alcune carte toccano una seconda dimensione in piccola parte |
| Duello | la scelta premia una dimensione (+0,8) e penalizza l'altra (−0,6) |
| Cursore | come il duello, ma graduato: più è netto, più pesa; il centro non dà segnale |
| Scena «ordina» (posta) | le 3 scelte in ordine (1; 0,6; 0,3) e le 4 escluse (−0,25) sulle 7 dimensioni insieme |
| Scena «una su quattro» | la scelta +1, le altre −0,33 su 4 dimensioni |
| Scena «prima e seconda mossa» | prima +1, seconda +0,5, le altre −0,4 |

### Le coppie dei duelli e dei cursori (una per ogni coppia di dimensioni, più 9 extra)

| Coppia (duello o cursore) | Esempio | Spinge verso questi ruoli se vince la prima | …se vince la seconda |
|---|---|---|---|
| Analisi ↔ Relazione | «Un pomeriggio a scoprire cosa raccontano i dati» ↔ «Un pomeriggio a capire cosa pensano le persone» | Attuario, Data Scientist | Educatore, Addetto stampa e PR |
| Analisi ↔ Creatività | «Trovare la risposta giusta con un ragionamento rigoroso» ↔ «Trovare una risposta che nessuno aveva immaginato» | Attuario, Revisore contabile (auditor) | Graphic e UI designer, Videomaker e fotografo |
| Analisi ↔ Curiosità | «Capire alla perfezione come funziona una cosa» ↔ «Scoprire tante cose nuove, anche solo in superficie» | Attuario, Commercialista | Travel designer, Imprenditore |
| Analisi ↔ Leadership | «Essere chi trova la soluzione» ↔ «Essere chi decide quale soluzione adottare» | Attuario, Data Scientist | Chef, Imprenditore |
| Analisi ↔ Metodo | «Analizzare un problema mai visto prima» ↔ «Far funzionare alla perfezione un processo che già esiste» | Data Scientist, AI engineer | Office manager, Chef |
| Analisi ↔ Concretezza | «Lavorare su modelli e numeri» ↔ «Lavorare su oggetti che puoi toccare e costruire» | Attuario, Analista finanziario | Chef, Videomaker e fotografo |
| Relazione ↔ Creatività | «Una giornata di incontri e conversazioni» ↔ «Una giornata da solo a creare qualcosa di tuo» | Infermiere, Consulente finanziario | Graphic e UI designer, Copywriter |
| Relazione ↔ Curiosità | «Un lavoro che ti fa conoscere tante persone» ↔ «Un lavoro che ti fa imparare sempre cose nuove» | HR generalist, Infermiere | Ricercatore scientifico, AI engineer |
| Relazione ↔ Leadership | «Essere la persona su cui tutti possono contare» ↔ «Essere la persona che indica la strada» | Psicologo, Orientatore e career coach | Imprenditore, Chef |
| Relazione ↔ Metodo | «Risolvere un problema parlando con chi è coinvolto» ↔ «Risolvere un problema rimettendo ordine nelle regole» | Orientatore e career coach, Educatore | Attuario, Tecnico di laboratorio |
| Relazione ↔ Concretezza | «Aiutare qualcuno ascoltandolo davvero» ↔ «Aiutare qualcuno sistemando ciò che non funziona» | Orientatore e career coach, Psicologo | Tecnico di laboratorio, Tecnico manutentore |
| Creatività ↔ Curiosità | «Inventare qualcosa che ancora non esiste» ↔ «Scoprire qualcosa che esiste ma non conoscevi» | Graphic e UI designer, Art director | Esperto di cybersecurity, Medico |
| Creatività ↔ Leadership | «Avere l'idea» ↔ «Convincere tutti a realizzarla» | Graphic e UI designer, Copywriter | Store manager, Project manager |
| Creatività ↔ Metodo | «Massima libertà, nessuna regola» ↔ «Regole chiare, risultato garantito» | Copywriter, Art director | Impiegato amministrativo e contabile, Compliance officer |
| Creatività ↔ Concretezza | «Immaginare come potrebbe essere» ↔ «Realizzarlo davvero, pezzo per pezzo» | Copywriter, Content strategist | Tecnico manutentore, Elettricista e impiantista |
| Curiosità ↔ Leadership | «Esplorare da solo una strada nuova» ↔ «Guidare un gruppo su una strada già tracciata» | Ricercatore scientifico, UX Researcher | Store manager, Project manager |
| Curiosità ↔ Metodo | «Una settimana sempre diversa, tutta da inventare» ↔ «Una settimana ben pianificata, senza sorprese» | Imprenditore, Giornalista | Impiegato amministrativo e contabile, Office manager |
| Curiosità ↔ Concretezza | «Un corso su un tema affascinante» ↔ «Una giornata sul campo a fare» | AI engineer, Consulente di innovazione | Elettricista e impiantista, Geometra e tecnico di cantiere |
| Leadership ↔ Metodo | «Decidere in fretta con poche informazioni» ↔ «Prendersi il tempo per fare tutto per bene» | Imprenditore, Business developer | Impiegato amministrativo e contabile, Tecnico di laboratorio |
| Leadership ↔ Concretezza | «Coordinare il lavoro degli altri» ↔ «Fare tu il lavoro, con le tue mani» | Avvocato, Product Manager | Tecnico di laboratorio, Tecnico manutentore |
| Metodo ↔ Concretezza | «Un piano perfetto sulla carta» ↔ «Un risultato concreto, anche se imperfetto» | Compliance officer, Attuario | Videomaker e fotografo, Fisioterapista |
| Relazione ↔ Creatività (extra) | «Spiegare a voce un tema difficile a un gruppo» ↔ «Scrivere con calma un testo che lo spieghi bene» | Infermiere, Consulente finanziario | Graphic e UI designer, Copywriter |
| Analisi ↔ Creatività (extra) | «Scoprire cosa dicono davvero i numeri» ↔ «Trovare le parole per farlo capire a tutti» | Attuario, Revisore contabile (auditor) | Graphic e UI designer, Videomaker e fotografo |
| Curiosità ↔ Relazione (extra) | «Approfondire un tema da solo, fino in fondo» ↔ «Spiegarlo agli altri in modo che lo capiscano» | Ricercatore scientifico, AI engineer | HR generalist, Infermiere |
| Leadership ↔ Analisi (extra) | «Prendermi la responsabilità di decidere» ↔ «Preparare i dati perché decida chi ha l'ultima parola» | Chef, Imprenditore | Attuario, Data Scientist |
| Leadership ↔ Relazione (extra) | «Convincere il gruppo a seguire la mia proposta» ↔ «Ascoltare ognuno finché emerge una soluzione condivisa» | Imprenditore, Chef | Psicologo, Orientatore e career coach |
| Leadership ↔ Creatività (extra) | «Decidere la linea e guidare il gruppo» ↔ «Dare forma alle idee che il gruppo sceglie» | Store manager, Project manager | Graphic e UI designer, Copywriter |
| Leadership ↔ Curiosità (extra) | «Guidare un progetto nuovo, anche senza tutte le risposte» ↔ «Studiare il tema da esperto, senza guidare nessuno» | Store manager, Project manager | Ricercatore scientifico, UX Researcher |
| Leadership ↔ Metodo (extra) | «Muovermi per primo e correggere strada facendo» ↔ «Preparare ogni passaggio prima di partire» | Imprenditore, Business developer | Impiegato amministrativo e contabile, Tecnico di laboratorio |
| Leadership ↔ Concretezza (extra) | «Rappresentare il gruppo con il cliente» ↔ «Seguire io i lavori in prima persona» | Avvocato, Product Manager | Tecnico di laboratorio, Tecnico manutentore |

### Le scene del test rapido

| Scena | Formato | Dimensioni toccate |
|---|---|---|
| La posta del mattino | ordina 3 su 7 | Analisi, Relazione, Creatività, Curiosità, Leadership, Metodo, Concretezza |
| Una sola riunione | una scelta su 4 | Analisi, Creatività, Curiosità, Concretezza |
| Il progetto mai fatto | una scelta su 4 | Relazione, Metodo, Curiosità, Concretezza |
| L'imprevisto | prima e seconda mossa | Analisi, Relazione, Leadership, Metodo |
| Due ore libere | una scelta su 4 | Creatività, Leadership, Curiosità, Metodo |
| Il gruppo è fermo (nuova) | una scelta su 4 | Leadership, Relazione, Analisi, Creatività |
| Spiegarlo a chi non è del mestiere (nuova) | una scelta su 4 | Creatività, Relazione, Metodo, Analisi |

### Copertura di ogni dimensione

| Dimensione | Carte (di 64) | Coppie nei duelli/cursori (di 30) | Scene del test rapido | Ruoli della libreria che la chiedono di più |
|---|---|---|---|---|
| Analisi | 8 | 8 | 5 | Data Scientist, Attuario, Data Analyst |
| Relazione | 9 | 9 | 5 | Orientatore e career coach, Educatore, Psicologo |
| Creatività | 11 | 9 | 5 | Graphic e UI designer, Copywriter, Art director |
| Curiosità | 8 | 8 | 4 | Ricercatore scientifico, Giornalista, AI engineer |
| Leadership | 12 | 12 | 4 | Imprenditore, Project manager, Store manager |
| Metodo | 8 | 7 | 5 | Impiegato amministrativo e contabile, Compliance officer, Responsabile qualità |
| Concretezza | 8 | 7 | 3 | Tecnico manutentore, Elettricista e impiantista, Chef |

## 4. Perché è migliore (e cosa si perde)

**Meglio**
- **Metà delle interazioni** (circa 20 contro 45) e meno ripetitivo: quattro formati che si alternano, nessun gesto per più di due mosse di fila.
- **Nessuna attesa** dell'AI durante il test.
- **Scelte che costano qualcosa** (duelli e cursori): chi dice sempre sì non riesce più a mascherarsi.
- **Stesso report e stesse regole di prima:** punteggi fissi, ruoli dalla libreria, percentuali calibrate (massimo 95%), controlli di qualità (anche sul lato scelto e sui cursori sempre al centro).
- **Scelta di quanto approfondire:** chi vuole più precisione la ottiene con 6 mosse in più, senza dark pattern.

**Peggio (da dire chiaro)**
- Con meno segnali la misura è meno precisa. Nella simulazione (persone virtuali con un ruolo "vero"), **stato del 16 dicembre, prima della rifinitura** (i numeri aggiornati sono nella sezione 10):

| | Test a capitoli | Lampo | Lampo + «più precisione» |
|---|---|---|---|
| Interazioni | 45 | 19-22 (media 20) | 25-28 (media 26) |
| Tempo stimato | 4,5 min | 2,3 min | 2,9 min |
| Profilo ricostruito (correlazione) | 0,96 | 0,89 | 0,92 |
| Ruolo "vero" tra i primi 3 | 74% | 57% | 65% |
| Ruolo "vero" tra i primi 10 | 95% | 89% | 92% |
| Stessa area di lavoro tra i primi 3 | 92% | 81% | 88% |
| Stesso 1° ruolo rifacendo il test | 52% | 29% | 33% |
| Chi risponde a caso viene segnalato | 100% | 100% | 100% |
| Chi risponde con sincerità viene segnalato per errore | 0% | 1% | 0% |

- La dimensione più debole è **Leadership** (affidabilità tra due prove 0,65 contro 0,86): ha poche carte e le sue coppie sono 6 su 21. Va rinforzata.
- La percentuale del primo ruolo è confrontabile (mediana 88% in tutti e due nella simulazione); con pochi segnali però il ruolo giusto sta meno spesso in cima.
- Sono numeri simulati: **non** dicono come reagiranno persone vere. Vanno confrontati con una prova su persone vere (la fa Max).

**Decisione che spetta a Lorenzo:** il test a capitoli dà risultati più solidi, Lampo è molto più corto. Lampo può restare il test di ingresso («scopri subito il tuo profilo») con «più precisione» e il test a capitoli come approfondimento per chi vuole il report più solido.

## 5. Cosa è stato fatto

| File | Cosa |
|---|---|
| `js/lampo-engine.js` | il motore: scelta adattiva delle mosse, stop anticipato, indietro, affinamento, tempo stimato |
| `js/v2-engine.js` | aggiunte piccole e compatibili: cursori nel punteggio, frase di conseguenza condivisa, controlli di qualità per il test rapido, formato nel report |
| `js/test-v2.js`, `css/test-v2.css` | stesso controller e stessa grafica del test a capitoli, con la modalità `lampo`; nuovo schermo del cursore; avviso (toast) spostato in alto e centrato |
| `test-lampo.html` | la pagina di Lampo |
| `index.html` | apre Lampo o riprende un Lampo a metà (sezione 14) |
| `tests/lampo.test.mjs` | 23 test del motore |
| `tests/sito.test.mjs` | 6 test sull'origine del magic link |
| `tests/e2e.cjs` | test nel browser del flusso completo (54 in tutto nella suite) |

Compatibilità: il risultato e la bozza usano lo stesso formato del test a capitoli (`versione 2`, con `formato: "lampo"`). Magic link, bozza, salvataggio, profilo, report con il CV, pagine delle aziende funzionano senza modifiche. Non serve nessuna migrazione.

## 6. Come provarlo

- Telefono o computer: `https://role-fit-beta.vercel.app/test-lampo.html` (dopo il merge) o `…/?test=lampo`.
- Simulazione: `FLOW=lampo N=500 node` sullo script di confronto (nello scratchpad della sessione).
- Test: `npm test` (statici, motore, Lampo, server) e `node tests/e2e.cjs` (browser).

## 7. Da fare dopo

1. Prova con persone vere (Max) e misura dei tempi reali.
2. Rinforzare Leadership (altre carte e coppie).
3. Testi riscritti dall'AI per mondo e nome, come nel test a capitoli (per ora Lampo usa i testi standard: è istantaneo).
4. Più scene con conseguenza e un ramo diverso per chi studia ancora.
5. Decidere se Lampo diventa il test di ingresso (la quota `QUOTA_TEST_V2` in `index.html` oggi manda tutti al test classico).

## 8. Prova completa del prototipo (evidenza)

Prova nel browser (telefono 390×844, 360×640 e computer) con Supabase e AI simulati, la stessa di `tests/e2e.cjs`:

| Cosa | Esito |
|---|---|
| Percorso completo | **19-22 mosse** a seconda del profilo (nelle due prove: 19 e 22). Esempio da 22: prologo 3, nucleo 17 (3 carte, 6 duelli, 5 cursori, 3 scene), poi studi e ruolo in mente |
| Risultato | costellazione sulle 7 dimensioni + primo ruolo con percentuale, subito, senza email |
| «Più precisione» | altre 6 mosse esatte, una volta sola |
| Report | richiesta con «FORMATO DEL TEST: test rapido», nomi e percentuali dei ruoli dal motore, prove leggibili, salvato come versione 2 con le risposte dei cursori |
| Indietro / ricarica | nessuna risposta persa; dopo il ricaricamento la stessa mossa e lo stesso contatore; la home propone di riprendere |
| Chiamate all'AI durante il test | **zero** (solo il report, alla fine) |
| Scroll orizzontale | mai, su 24 schermate a 360 px di larghezza |
| Tempo | **21 secondi di test automatico** (senza lettura né pensiero). Stima per una persona: circa 2,3 minuti (circa 2,9 con l'affinamento), da verificare con persone vere |

Attriti trovati durante la prova e già corretti:
1. L'avviso a comparsa («Eccoti di nuovo…», e la riga di conseguenza) era spostato a destra e finiva sopra le opzioni: ora è centrato in alto. Valeva anche per il test a capitoli.
2. Le scene mostravano un orario (09:00, 11:30…) ma in Lampo l'ordine cambia: l'orario è tolto, anche dalle prove del report.
3. Con poche carte, il controllo «risposte tutte uguali» segnalava per sbaglio chi aveva detto sì a tutte: ora guarda il lato scelto nei duelli e nei cursori (con almeno 8 scelte) e i cursori tutti al centro. Falsi allarmi nella simulazione: 1%.
4. Sui telefoni bassi (360×640) il pulsante del cursore finiva sotto la piega: la costellazione si rimpicciolisce.

Attriti ancora aperti: la dimensione Leadership è la meno stabile; i testi non sono personalizzati sul mondo scelto; i tempi reali non sono misurati.

## 9. Dopo il risultato: anteprima, magic link e niente vicoli ciechi

Segnalato da Max nella prova sull'anteprima Netlify: dopo il test, il link della mail riportava alla home senza spiegazione.

**Causa.** Il magic link tornava all'indirizzo da cui era stato chiesto (`location.origin`). Supabase accetta come ritorno solo gli indirizzi della sua lista (Redirect URLs: `https://role-fit-beta.vercel.app/**`). Un indirizzo fuori lista, come l'anteprima di Netlify, non dà errore: Supabase ripiega sulla Site URL, cioè la home di produzione, e il parametro `?draft=` si perde. Il test fatto sull'anteprima (che sta nel browser di quell'indirizzo) non si ritrova, e la persona atterra sulla home già loggata senza sapere perché. In più, l'anteprima Netlify non ha le funzioni `/api`, quindi il report non si può generare lì.

**Correzione.**
1. `js/sito.js` (nuovo): l'elenco delle origini consentite (uguale a quello di Supabase) e `urlRitorno()`. Il link torna **sempre** a un'origine consentita: da un'anteprima porta al sito ufficiale, con `?draft=<id>`. La bozza sta sul server, quindi il test si ritrova anche da un altro indirizzo, browser o telefono. Pagine di ritorno ammesse solo `report.html` e `account.html`; l'id solo se è un uuid. Vale anche per il cambio email.
2. **Il cancello dice prima cosa succede:** su un'anteprima compare «Stai usando una versione di prova del sito. Il link nella mail ti porta al sito vero: lì trovi il tuo report, con il test che hai appena fatto.» Anche nella schermata del risultato.
3. **Anteprima più ricca prima dell'email:** il cancello mostra già il risultato (i tre ruoli con la percentuale, le due dimensioni in testa, il nome) e cosa si sblocca con l'email.
4. **Nessun rimando muto:** `report.html` senza un test su quel browser non rimanda più alla home: spiega («Non troviamo il tuo test su questo browser») e offre «Accedi ai tuoi report» e «Fai il test».
5. **Se un link atterra comunque sulla home** (per esempio un link chiesto prima di questa correzione): avviso «Accesso fatto ✓» con la spiegazione e le due strade.

**Da fare su Supabase (una volta, facoltativo):** se si vuole che anche le anteprime funzionino per intero, aggiungere il loro indirizzo ai Redirect URLs. Non serve: il link porta comunque al sito ufficiale.

**Provato.** 6 test sulle regole dell'origine (nessun indirizzo fuori lista, pagina e id controllati) e 5 test nel browser con il vero `supabase.js`: da un'origine non consentita il link punta a `https://role-fit-beta.vercel.app/report.html?draft=<id>`, la bozza contiene tutto il test, il cancello mostra il risultato, nessuna schermata senza spiegazione.

## 10. Rifinitura del 22 dicembre: Lampo come ingresso, «Più precisione» come approfondimento

Scelta di Lorenzo: **Lampo è il test d'ingresso, «Più precisione» l'approfondimento, il test a capitoli resta il livello più affidabile** e non viene sostituito. Questa sezione descrive la rifinitura della PR #57 e dice, numeri alla mano, cosa è migliorato e cosa no.

### Attriti della prova di Max, corretti
| Attrito | Correzione |
|---|---|
| Nelle scelte multiple (settori, posta) non si capiva quante ne avevi scelte né quali | Conteggio «2 di 3 scelti» sotto la lista (settori: ora fino a 3 in Lampo), stato scelto forte: sfondo pieno, spunta ✓, testo in grassetto, bordo luminoso; i messaggi della posta mostrano 1-2-3 in grande. Accessibile: `aria-pressed` e annuncio vocale del conteggio |
| Cursore con etichette poco leggibili e direzione poco chiara; «Metà e metà» compariva due volte | Le due estremità sono pulsanti grandi (almeno 44 px) con freccia ◀ ▶: toccandole il cursore va tutto da quel lato. La barra si colora dal centro verso il lato scelto, con un segno al centro. La scritta sotto è neutra («Muovi il cursore verso quello che preferisci») e «Metà e metà» resta solo sul pulsante; spostato il cursore il pulsante diventa «Conferma» |
| Il progresso passava da 19 a 22 | Niente più denominatore: «Mossa 7 · circa 20» e una barra che arriva al massimo al 96% prima del risultato e non torna indietro. Con «Più precisione» la barra riparte e conta «Mossa k di 6» |
| Desktop vuoto | Su schermo largo (da 1000 px): costellazione grande a sinistra e mossa a destra, invece di una colonna stretta con due fasce vuote. Vale anche per il test a capitoli |
| Anteprima prima dell'email | Il cancello mostra le sette dimensioni con le barre, i tre ruoli con percentuale e una riga su cosa fa ognuno, in ordine di compatibilità. Titolo «Dove te lo mandiamo?»: il testo dice che **il risultato è già tuo** e che l'email serve a ricevere e ritrovare il report. Nessun contenuto sfocato o «sbloccabile» (c'è un test che cerca parole da paywall) |

### Precisione
1. **Leadership.** Era la dimensione meno stabile. Ora ha 12 carte (erano 8), 12 coppie di duelli/cursori (erano 6) e 4 scene su 7 che la toccano (la nuova «Il gruppo è fermo»). Le coppie non ripetono più la stessa coppia di dimensioni.
2. **Spiegare e scrivere.** Prima nessun item lo misurava: nelle 7 dimensioni sta tra Creatività, Relazione e Curiosità. Aggiunte 4 carte (spiegare un tema, scrivere una guida, raccontare a chi non è del mestiere, trovare le parole), 3 coppie (voce o testo, numeri o parole, approfondire o spiegare) e una scena («Spiegarlo a chi non è del mestiere»). Con almeno due segnali, i ruoli in cui spiegare e scrivere è il lavoro (Copywriter, Content strategist, Social media manager, Giornalista, Addetto stampa, Divulgatore, Formatore, Orientatore, Insegnante) ricevono da −3 a +4 punti: poco più di un mondo scelto. Nessun segnale = nessun effetto. Il report lo sa («Spiegare e scrivere: le piace molto»).
3. **«Più precisione» mirata.** Prima aggiungeva 6 mosse sulle dimensioni incerte, ora sceglie 6 mosse in formati precisi (duello, scena, cursore, duello, carta, cursore) e dà più peso alle dimensioni dove i ruoli ancora in lizza (i primi 8) si distinguono tra loro. Il pulsante dice su cosa lavora: «Più precisione su Leadership e Metodo: altre 6 mosse mirate». Misurato su 40 simulazioni: la prima mossa tocca le dimensioni indicate nell'80% dei casi e la seconda nel 100%; le successive meno (45-60%) perché nel frattempo quelle dimensioni si sono chiarite e il peso passa ad altre. L'incertezza sulle dimensioni indicate scende 2,2 volte più di quella delle altre (0,043 contro 0,020).
4. **Ordine dei ruoli.** I tre ruoli sono mostrati per compatibilità (prima un 88% poteva stare sopra un 89%).

### Simulazione prima → dopo (600 persone virtuali, stessi semi, stessa simulazione)
| | Test a capitoli | Lampo | Lampo + più precisione |
|---|---|---|---|
| Interazioni (media) | 45 → 45 | 20.3 → 20.4 | 26.3 → 26.3 |
| Tempo stimato (min) | 4.5 → 4.5 | 2.3 → 2.3 | 2.9 → 2.9 |
| Profilo ricostruito (correlazione) | 0.956 → 0.954 | 0.891 → 0.9 | 0.922 → 0.922 |
| Ruolo "vero" tra i primi 3 (%) | 71 → 72 | 57 → 61 | 64 → 66 |
| Ruolo "vero" tra i primi 10 (%) | 94 → 95 | 89 → 91 | 93 → 94 |
| Stessa area di lavoro tra i primi 3 (%) | 89 → 90 | 83 → 84 | 85 → 87 |
| Stesso 1° ruolo rifacendo il test (%) | 47 → 47 | 28 → 29 | 33 → 34 |
| Segnalati per errore (%) | 0 → 0 | 1 → 1 | 0 → 1 |
| Risposte a caso segnalate (%) | 100 → 100 | 100 → 100 | 100 → 100 |

Persone virtuali, non persone vere: risposte generate da un profilo «vero» con un po' di rumore. Il margine di errore sulle percentuali è circa ±2 punti, quindi **differenze di 1-2 punti non sono differenze**.

| Dimensione | Stabilità tra due prove (Lampo) | Errore medio in punti (Lampo) | Stabilità (Lampo + precisione) | Errore medio in punti (Lampo + precisione) |
|---|---|---|---|---|
| Analisi | 0.79 → 0.81 | 8.1 → 8.5 | 0.86 → 0.85 | 7.5 → 8.2 |
| Relazione | 0.83 → 0.84 | 8.5 → 8.7 | 0.86 → 0.88 | 8.3 → 7.7 |
| Creatività | 0.81 → 0.84 | 9.8 → 9.4 | 0.85 → 0.88 | 8.3 → 8.3 |
| Curiosità | 0.73 → 0.76 | 9 → 8.3 | 0.77 → 0.8 | 8.2 → 8.1 |
| Leadership | 0.68 → 0.73 | 8.9 → 9.2 | 0.79 → 0.76 | 7.8 → 8.4 |
| Metodo | 0.76 → 0.74 | 8.8 → 9.3 | 0.81 → 0.79 | 7.8 → 8.4 |
| Concretezza | 0.82 → 0.84 | 10.4 → 10.4 | 0.89 → 0.9 | 9.2 → 9.5 |

Come leggerli:
- **Lampo migliora un po':** correlazione 0,89 → 0,90, ruolo «vero» nei primi 3 dal 57% al 61%, nei primi 10 dall'89% al 91%. Il guadagno più netto è sulla stabilità di Leadership (0,68 → 0,73).
- **Leadership non è risolta.** Resta tra le dimensioni più deboli (stabilità 0,73, come Metodo 0,74), e il suo errore medio non è sceso (8,9 → 9,2 punti: dentro il rumore). In parte è strutturale: tra i ruoli della libreria la Leadership varia poco (deviazione standard 19 punti contro i 25 di Concretezza), e una dimensione che varia poco si ricostruisce peggio con lo stesso rumore.
- **«Più precisione» migliora pochissimo rispetto a prima:** ruolo «vero» nei primi 3 dal 64% al 66%, **dentro il margine di errore**. Il suo vantaggio resta il confronto con Lampo senza (61% → 66%), non il confronto con la versione precedente.
- **Il test a capitoli resta il più affidabile** (correlazione 0,95, primi 3 al 72%): la rifinitura non lo peggiora (era 0,96 e 71%: differenze nel rumore).
- **Nessun aumento di falsi allarmi** e chi risponde a caso viene segnalato come prima.

### Persone che amano (o no) spiegare e scrivere
Simulazione con una persona dal profilo analitico-creativo, con una preferenza esplicita per spiegare e scrivere (300 test per caso, ipotesi: risponde «sì» alle carte e sceglie «spiegarlo» nei duelli dedicati):

| Preferenza dichiarata | Almeno un ruolo di scrittura o spiegazione tra i primi 3, prima → dopo |
|---|---|
| Molto | 81% → 91% |
| Per niente | 81% → 60% |

Il caso di Max (test lungo: Data Analyst 91%, Content Strategist 85%; Lampo: Performance marketing specialist 90%, Buyer e category manager 87%) **non si riproduce in simulazione**: non conosciamo le risposte di Max e la simulazione parte da un profilo, non da un testo. Quello che si può dire è che ora Lampo ha segnali per quella preferenza e che, se la dichiara, i ruoli di scrittura e spiegazione salgono. Verificarlo richiede persone vere: Max rifà Lampo e il test lungo e confronta.

### Verifica dell'anteprima Netlify (PR #57)
Il percorso fino al cancello email e il link verso il sito ufficiale con la bozza sono coperti da test automatici che usano il vero `supabase.js` da un'origine non consentita (5 test, sezione 9). Non è stato possibile aprire da qui l'anteprima Netlify, perché la rete della sessione blocca quell'indirizzo; la verifica sull'anteprima vera la fa chi la apre dal link di prova.
**Non provabile in anteprima:** il report completo. L'anteprima Netlify non ha le funzioni `/api`: la generazione del report (`report_v2`), il salvataggio e il controllo giornaliero funzionano solo sul sito ufficiale, dove porta il link della mail.

### Limiti
- Tutti i numeri sono simulati; i tempi sono stimati. Serve la prova con persone vere.
- La preferenza per spiegare e scrivere pesa poco di proposito (da −3 a +4): è un indizio, non un verdetto.
- Le 7 dimensioni restano le stesse: «spiegare e scrivere» non è una dimensione, è un segnale in più sui ruoli.

### Seconda rifinitura (prova di Max sull'anteprima del commit 10882a1)
1. **Cursore:** un tocco su un estremo ora è una risposta e avanza subito (il cursore scatta da quel lato per un attimo, poi passa alla mossa dopo). Un doppio tocco registra una sola risposta. «Metà e metà» avanzava già al primo tocco ed è coperto da un test.
2. **Prima schermata del risultato:** mostra i tre ruoli con percentuale e riga descrittiva (il primo in evidenza), in ordine di compatibilità, coerenti con il cancello email. Tolta la frase sugli «altri due ruoli nel report»: il testo dice che questo è il risultato e che il report spiega il perché.
3. **Cancello email su computer (da 1000 px):** due colonne, risultato a sinistra ed email a destra, carta larga 960 px. Sotto i 1000 px resta la colonna singola. **Non toccato di proposito:** il resto della pagina del report completo (testo lungo, già a larghezza di lettura): allargarlo senza una prova su report veri è rischioso, quindi resta com'è.

## 11. Prova con 102 personas sintetiche
Vedi `docs/PERSONAS-100.md` (sintesi per Lorenzo in testa, poi numeri, bias, problemi, tabella delle 102 personas e schede) e `docs/personas-100-dati.json`. Si rigenera con `node tests/personas/personas-100.mjs` (deterministico, seme 2026). Le personas e i loro comportamenti sono simulati: i numeri di precisione vengono dal motore, quelli di abbandono e i voti sono ipotesi.

## 12. Tre ruoli alla pari, fasce e famiglie di ruoli simili
Le prime tre correzioni nate dalle 102 personas.

1. **Tre ruoli alla pari.** Niente più "il ruolo più vicino a te": titolo "Tre ruoli vicini a te", tre schede uguali e una nota che dice di non leggerli come una classifica. Vale anche per i capitoli e per il cancello prima dell'email. Anche il testo del report riceve l'istruzione di non indicarne uno come "il migliore".
2. **Fasce e dimensioni.** Molto vicino (da 87%), vicino (da 83%), possibile (sotto). La fascia si legge sulla percentuale mostrata, quindi non si contraddicono. Sotto, le due dimensioni che avvicinano la persona a quel ruolo e "circa N%". Funzioni: `fasciaDi`, `spinteDi`, `notaRuoli` in `js/v2-engine.js`.
3. **Famiglie di ruoli simili.** Se almeno due dei tre ruoli sono della stessa famiglia (tecnologia e dati; comunicazione e contenuti), le mosse 1 e 3 di "Più precisione" sono scene su cosa si fa ogni giorno (`FAMIGLIE` in `js/v2-items.js`). La risposta vale +2 punti ai ruoli scelti e −0,7 agli altri della famiglia; non tocca le 7 dimensioni. Le scene non compaiono nelle prime 20 mosse né nei capitoli.

**Misura.** Con le 102 personas (`docs/PERSONAS-100.md`, sezione 2b) i numeri generali non cambiano. La simulazione della sezione 10 (600 persone virtuali, seme 11) dà lo stesso verdetto:

| | Prima | Dopo |
|---|---|---|
| Lampo e capitoli | | identici |
| Più precisione, ruolo vero tra i 3 | 66% | 64% |
| Più precisione, ruolo vero tra i 10 | 94% | 91% |
| Più precisione, correlazione col profilo vero | 0,922 | 0,919 |

Le differenze sono piccole (il margine è di circa 3-4 punti), ma non c'è un miglioramento. In queste simulazioni si risponde in base al profilo, e ruoli con profili quasi uguali restano difficili da separare. Le scene nuove servono solo se una persona vera riconosce il proprio mestiere nella frase: va verificato con persone vere. Se non succede, conviene toglierle.

## 13. Nessuna risposta già scelta all'arrivo
Dalla prova di Lorenzo: all'arrivo su una mossa una risposta sembrava già selezionata.

**Causa.** Nessuna risposta era davvero registrata prima del tocco, ma tre cose lo facevano sembrare:
1. **Passaggio del mouse (`:hover`).** La mossa nuova compare dove si è appena toccato: il pulsante lì sotto prendeva subito il bordo verde, lo stesso colore della scelta.
2. **Cursore.** Partiva a 50 con il pollice verde e il pulsante principale «Metà e metà» già attivo: bastava premerlo per dare una risposta mai scelta. Anche Invio, con un estremo a fuoco, inviava 50.
3. **Carte.** «Sì» era verde come la scelta, «No» rosso, «Forse» più piccolo e grigio.

| Formato | Ora |
|---|---|
| Carte | Tre pulsanti identici; si colora solo quello toccato (o trascinato) |
| Duelli, scene, momento, studi | Nessuna evidenza finché il mouse non si muove davvero, e mai con il tocco; l'evidenza è grigia, il verde vuol dire solo «scelto» |
| Cursore | Pollice vuoto e tratteggiato, «Conferma» spento finché non lo si muove; «Metà e metà» è un pulsante a parte e vale solo se toccato |
| Settori, posta, energia, gettoni | Partono da zero, «Avanti» spento |
| Nome, ruolo in mente | Campo vuoto, «Continua» spento finché non si scrive; tolti i mestieri d'esempio, che suggerivano una risposta. Il nome mantiene il cursore di scrittura pronto, con bordo bianco |

Ogni opzione ha `aria-pressed` e segue lo stato vero (`segna()` in `js/test-v2.js`). Il focus da tastiera è un contorno bianco. «Indietro» annulla la risposta e riapre la mossa pulita. Nessun cambiamento nel calcolo.

**Prova.** `ONLY=scelte node tests/e2e.cjs` gioca Lampo e capitoli interi, su telefono e computer, e a ogni mossa confronta l'aspetto delle opzioni, `aria-pressed` e focus; dopo il tocco deve risultare scelta solo quella toccata.

## 14. Lampo è il test d'ingresso
Dalla prova di Lorenzo: da `test-lampo.html`, logo → home → pulsante del test apriva il test classico.

**Causa.** Lampo era un prototipo raggiungibile solo dal suo indirizzo o con `?test=lampo`. Il pulsante della home era scritto con `test.html`, la quota per il test nuovo (`QUOTA_TEST_V2`) era 0, e altri 11 link del sito puntavano a `test.html`.

| Ingresso | Ora |
|---|---|
| Logo, ogni pagina | home, che apre Lampo |
| Home, pulsante principale | sempre Lampo, anche senza JavaScript; se Lampo è a metà lo riprende |
| Home, riga sotto | «test a capitoli, circa 7 minuti»; capitoli e classico a metà si riprendono da righe con il loro nome |
| Come funziona, dizionario, storico, profilo, report senza test o «Rifai il test», avviso dopo il magic link | Lampo |
| Capitoli | link dichiarati: home, come funziona, profilo, risultato di Lampo, `/?test=2` |
| `/?test=lampo` | ancora valido |
| `test.html` | rimanda a Lampo, conservando i parametri dell'indirizzo |

**Perché `test.html` non è stato tolto.** I vecchi link devono portare a un test, e un classico a metà non va perso. Resta quindi aperto solo con `?classico=1` (il link di ripresa della home) o se su quel browser ce n'è uno iniziato, sempre con la scritta «test classico, la versione precedente». Report, bozze (`report.html?draft=…`) e profilo non passano da `test.html` e non cambiano: i report vecchi si aprono come prima.

Lampo è ora visibile ai motori di ricerca e `test.html` indica Lampo come pagina ufficiale. Dopo il merge non serve nessun altro cambio. Per tornare indietro si annulla il commit.

**Prova.** `ONLY=ingressi node tests/e2e.cjs`: percorso esatto di Lorenzo su telefono e computer, tutti gli ingressi con clic veri, e un controllo su ogni pagina che nessun link apra il classico.

## 15. Riaprire il report, da dove viene, quanto si aspetta (dicembre 2026)

Correzioni dopo la verifica in produzione della PR #57.

- **Riapertura.** Per una bozza già usata `claim_report_draft` non risponde `null`: restituisce una riga con tutti i campi vuoti. Il sito la prendeva per buona, scriveva `null` al posto del test nel browser e da lì falliva anche `report.html` senza parametri. Ora la riga vuota viene riconosciuta in `claimDraft`. Dopo il salvataggio l'indirizzo diventa `report.html?id=...`, il report ricorda da quale bozza è nato (`test_history.bozza`) e, con la sessione attiva, senza niente da elaborare si apre l'ultimo report salvato.
- **Provenienza.** Sotto il titolo c'è scritto quale test, di quando, con quale nome e se il racconto usa anche i test precedenti. Nel test rapido e a capitoli ruoli e percentuali vengono solo dal test appena fatto; nel classico li decide l'AI guardando anche lo storico, quindi il report riguarda tutto il profilo. I dati stanno in `test_history.contesto`.
- **Nome.** Se il profilo ha già un nome vince quello, e la pagina lo dice. Il nome scritto in un test non sostituisce più quello del profilo.
- **Attesa.** I testi stanno in `js/report-testi.js` e parlano di circa due minuti. Limiti: 240 secondi sul server, 250 nel browser.
- **Schermate di esempio.** Sulle anteprime si aprono con `report.html?prova=attesa|solo|cumulativo|classico|link-usato|errore` (vedi `js/prova-report.js`).

## 16. Pagina «Come funziona» (dicembre 2026)

Tutta la spiegazione del test sta qui: scelte, sette dimensioni, tre ruoli alla pari, approfondimenti, limiti, qualità e numeri. Home, risultato del test e report restano senza spiegazioni: la pagina si raggiunge dal menu.

`tests/come-funziona.test.mjs` controlla due cose:

- le affermazioni della pagina coincidono con il codice (dimensioni, fasce, numero di mosse di precisione);
- home, pagina aziende e parti per le aziende di Come funziona sono identiche alle copie in `tests/fixtures/approvate`. Se Lorenzo chiede una modifica, si aggiorna la copia nello stesso commit.

I testi per le aziende sono passati a 7 dimensioni con il test per le aziende: vedi `docs/LAMPO-AZIENDE.md`. Il modulo del report non chiede ancora se il ruolo emerso era già tra quelli considerati: serve una colonna nuova nella tabella `feedback`.
