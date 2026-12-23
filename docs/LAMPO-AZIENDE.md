# Lampo aziende

Una persona dell'azienda descrive un ruolo in circa 22 mosse (`test-azienda.html`) e riceve un report (`risultati-azienda.html`): profilo sulle sette dimensioni, match spiegati, indispensabili, rischi, domande da colloquio, ruoli del catalogo più simili.

## Dove sta cosa

| File | Cosa fa |
|---|---|
| `js/azienda-items.js` | testi: duelli, cursori, 4 scene per 8 funzioni, team, indispensabili, allarmi, banca delle domande |
| `js/azienda-engine.js` | percorso, controllo delle risposte, punteggi, rischi, domande, report. Senza rete e senza DOM: lo usano browser e server |
| `js/mosse.js` | pezzi comuni con il test delle persone: duello, cursore, gettoni, costellazione, richiesta all'AI |
| `js/test-azienda.js`, `js/azienda-vista.js`, `js/risultati-azienda.js` | test, profilo e report a schermo e in stampa |
| `js/match-engine.js` | il match: chi entra, cosa esce, compatibilità, confidenza, astensione, prove, dubbi, cosa manca, domande. Senza rete e senza DOM |
| `js/ruoli-funzioni.js` | quali ruoli del catalogo c'entrano con un titolo, una funzione e un settore |
| `js/profili-simulati.js` | 100 profili inventati per la dimostrazione, generati da `tests/matching/simulazione.mjs` |
| `api/azienda.js` | `salva_ruolo` e `leggi_ruolo` |
| `api/claude.js` | fase `azienda_scene` |

## Come nasce il profilo

- Misurano 12 mosse: 4 duelli, 3 cursori, 4 scene, 10 gettoni. Pesi e formula sono quelli del test delle persone (`WEIGHTS` e `statisticheDaProve` in `js/v2-engine.js`).
- Da 60 in su una dimensione conta molto (al massimo tre), fino a 42 è indifferente. Le soglie sono tarate su risposte simulate, non su aziende vere.
- Chi non si ritrova nell'anteprima sposta ogni dimensione tra molto, conta e poco, e vede subito l'effetto. La correzione vince sulle scelte e il report la segnala. Team, indispensabili, allarmi ed esperienza non cambiano i numeri, servono a trovare contraddizioni e a scegliere le domande.

## Cosa fa l'AI

Adatta le quattro scene al ruolo, in sottofondo, mentre si risponde a duelli e cursori. Riceve ruolo, livello e funzione. Se la scena non è pronta quando tocca a lei, compare quella già scritta: nessuna mossa aspetta. La dimensione di ogni opzione non cambia mai. Profilo, rischi e domande non passano dall'AI. Il report dice quante scene ha adattato.

## Il match

- Regole, soglie, misure e limiti: `docs/MODELLO-FIDUCIA.md`. Compatibilità e confidenza sono due numeri separati, e sotto soglia il motore si astiene.
- Compatibilità: dimensioni 50%, mestiere 30%, livello 10%, punti fermi e allarmi 10%. Quello che non si può misurare non conta.
- Livello: un gradino di esperienza in meno pesa 40 punti, uno in più 20. Da due gradini in più il match forte richiede che la persona abbia detto che quel lavoro le interessa. L'età non è un dato del motore. Diagnosi e numeri in `docs/MODELLO-FIDUCIA.md`.
- Il mestiere viene da titolo e funzione, e dal settore quando il titolo non basta. Si confrontano con i ruoli usciti dal test della persona. Anche i ruoli simili del report partono da lì.
- Oggi si calcola nel browser, solo sui profili simulati, e la pagina lo scrive. Risultati e limiti: `docs/MATCHING-100.md`.

Per le persone vere la logica c'è già, ma non è collegata a nessun dato:

- `profiloDaRisultato` porta `origine`, `consenso` (sì a questo uso, con versione e data) e `verificato`.
- `ammesso` lascia entrare una persona vera solo con consenso valido, account verificato e azienda verificata.
- `anonimo` fa uscire solo codice, livello dichiarato, dimensioni e tre ruoli. `contattiSvelabili` chiede il sì di tutti e due.

Per accenderlo servono, da decidere e non applicati: una tabella dei consensi (persona, versione, data, revoca), un accesso verificato per le aziende, il proprietario di ogni ricerca, una tabella degli interessi reciproci. Il calcolo sulle persone vere va fatto sul server, mai nel browser.

## Candidati veri: spento

`match` e `dettaglio_candidato` rispondono 410 senza leggere il database, e il server delle aziende non legge più profili, report e CV né scrive in `job_matches`. Le aziende non hanno un accesso verificato: con un nome inventato si potevano aprire nomi, email e CV. Il codice di prima è nel commit `9706cc7`. Prima di riaccenderlo servono un accesso verificato, un legame tra ricerca e proprietario, e un calcolo del confronto rivisto: nella simulazione quello vecchio dava 80% o più a metà dei candidati.

## Anteprime

Fuori dal sito ufficiale la pagina non chiama il salvataggio: il report resta nel browser (`risultati-azienda.html?locale=1`). In più, sulle anteprime di Vercel il server rifiuta `salva_ruolo` (`VERCEL_ENV`), perché il database è quello vero. Su Netlify manca `/api`, quindi si vedono solo le scene già scritte.

## Database

Nessuna migrazione. Il report sta in `job_requests.target_profile`, le risposte in `job_requests.test_history`, nome ed email in `company_profiles`. Per il seguito mancano: il proprietario della ricerca e una tabella per più persone che descrivono lo stesso ruolo.

## Prove

`node tests/azienda.test.mjs`, `node tests/fiducia.test.mjs`, `node tests/equita.test.mjs`, `node tests/matching.test.mjs`, la sezione aziende di `node tests/api.test.mjs` e `ONLY=azienda node tests/e2e.cjs`.
