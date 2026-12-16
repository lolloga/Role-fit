# RoleFit Lampo — il test in circa 20 mosse

Prototipo del nuovo test, pensato per essere più corto e più piacevole del test attuale senza buttare la misura che c'è già.
Si prova su `test-lampo.html` (o dalla home con `?test=lampo`). Il test attuale e il test a capitoli restano dove sono: non cambia niente per nessuno finché non lo decide Lorenzo.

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
| 19 | Una domanda aperta, **facoltativa** e breve | testo o salta | «Hai già in mente un ruolo?» → «No, sorprendimi» |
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

### Le coppie dei duelli e dei cursori (una per ogni coppia di dimensioni)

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

### Le scene del test rapido

| Scena | Formato | Dimensioni toccate |
|---|---|---|
| La posta del mattino | ordina 3 su 7 | Analisi, Relazione, Creatività, Curiosità, Leadership, Metodo, Concretezza |
| Una sola riunione | una scelta su 4 | Analisi, Creatività, Curiosità, Concretezza |
| Il progetto mai fatto | una scelta su 4 | Relazione, Metodo, Curiosità, Concretezza |
| L'imprevisto | prima e seconda mossa | Analisi, Relazione, Leadership, Metodo |
| Due ore libere | una scelta su 4 | Creatività, Leadership, Curiosità, Metodo |

### Copertura di ogni dimensione

| Dimensione | Carte (di 56) | Coppie nei duelli/cursori | Ruoli della libreria che la chiedono di più |
|---|---|---|---|
| Analisi | 8 | 6 | Data Scientist, Attuario, Data Analyst |
| Relazione | 8 | 6 | Orientatore e career coach, Educatore, Psicologo |
| Creatività | 8 | 6 | Graphic e UI designer, Copywriter, Art director |
| Curiosità | 8 | 6 | Ricercatore scientifico, Giornalista, AI engineer |
| Leadership | 8 | 6 | Imprenditore, Project manager, Store manager |
| Metodo | 8 | 6 | Impiegato amministrativo e contabile, Compliance officer, Responsabile qualità |
| Concretezza | 8 | 6 | Tecnico manutentore, Elettricista e impiantista, Chef |

## 4. Perché è migliore (e cosa si perde)

**Meglio**
- **Metà delle interazioni** (circa 20 contro 45) e meno ripetitivo: quattro formati che si alternano, nessun gesto per più di due mosse di fila.
- **Nessuna attesa** dell'AI durante il test.
- **Scelte che costano qualcosa** (duelli e cursori): chi dice sempre sì non riesce più a mascherarsi.
- **Stesso report e stesse regole di prima:** punteggi fissi, ruoli dalla libreria, percentuali calibrate (massimo 95%), controlli di qualità (anche sul lato scelto e sui cursori sempre al centro).
- **Scelta di quanto approfondire:** chi vuole più precisione la ottiene con 6 mosse in più, senza dark pattern.

**Peggio (da dire chiaro)**
- Con meno segnali la misura è meno precisa. Nella simulazione (persone virtuali con un ruolo "vero"):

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
| `test-lampo.html` | la pagina del prototipo (non indicizzata) |
| `index.html` | `?test=lampo` apre il prototipo e riprende un Lampo a metà; senza il flag non cambia niente |
| `tests/lampo.test.mjs` | 15 test del motore |
| `tests/e2e.cjs` | 11 test nel browser del flusso completo |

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
