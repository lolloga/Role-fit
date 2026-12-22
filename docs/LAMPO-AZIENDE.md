# Lampo aziende

Una persona dell'azienda descrive un ruolo in circa 21 mosse (`test-azienda.html`) e riceve un report (`risultati-azienda.html`): profilo sulle sette dimensioni, indispensabili, rischi, domande da colloquio, ruoli del catalogo più simili.

## Dove sta cosa

| File | Cosa fa |
|---|---|
| `js/azienda-items.js` | testi: duelli, cursori, 4 scene per 8 funzioni, team, indispensabili, allarmi, banca delle domande |
| `js/azienda-engine.js` | percorso, controllo delle risposte, punteggi, rischi, domande, report. Senza rete e senza DOM: lo usano browser e server |
| `js/mosse.js` | pezzi comuni con il test delle persone: duello, cursore, gettoni, costellazione, richiesta all'AI |
| `js/test-azienda.js`, `js/azienda-vista.js`, `js/risultati-azienda.js` | test, profilo e report a schermo e in stampa |
| `api/azienda.js` | `salva_ruolo` e `leggi_ruolo` |
| `api/claude.js` | fase `azienda_scene` |

## Come nasce il profilo

- Misurano 12 mosse: 4 duelli, 3 cursori, 4 scene, 10 gettoni. Pesi e formula sono quelli del test delle persone (`WEIGHTS` e `statisticheDaProve` in `js/v2-engine.js`).
- Da 60 in su una dimensione conta molto (al massimo tre), fino a 42 è indifferente. Le soglie sono tarate su risposte simulate, non su aziende vere.
- Chi non si ritrova nell'anteprima indica una dimensione: vale come una risposta in più. Team, indispensabili, allarmi ed esperienza non cambiano i numeri, servono a trovare contraddizioni e a scegliere le domande.

## Cosa fa l'AI

Adatta le quattro scene al ruolo, in sottofondo, mentre si risponde a duelli e cursori. Riceve ruolo, livello e funzione. Se la scena non è pronta quando tocca a lei, compare quella già scritta: nessuna mossa aspetta. La dimensione di ogni opzione non cambia mai. Profilo, rischi e domande non passano dall'AI. Il report dice quante scene ha adattato.

## Candidati: spento

`match` e `dettaglio_candidato` rispondono 410 senza leggere il database, e il server delle aziende non legge più profili, report e CV né scrive in `job_matches`. Le aziende non hanno un accesso verificato: con un nome inventato si potevano aprire nomi, email e CV. Il codice di prima è nel commit `9706cc7`. Prima di riaccenderlo servono un accesso verificato, un legame tra ricerca e proprietario, e un calcolo del confronto rivisto: nella simulazione quello vecchio dava 80% o più a metà dei candidati.

## Anteprime

Fuori dal sito ufficiale la pagina non chiama il salvataggio: il report resta nel browser (`risultati-azienda.html?locale=1`). In più, sulle anteprime di Vercel il server rifiuta `salva_ruolo` (`VERCEL_ENV`), perché il database è quello vero. Su Netlify manca `/api`, quindi si vedono solo le scene già scritte.

## Database

Nessuna migrazione. Il report sta in `job_requests.target_profile`, le risposte in `job_requests.test_history`, nome ed email in `company_profiles`. Per il seguito mancano: il proprietario della ricerca e una tabella per più persone che descrivono lo stesso ruolo.

## Prove

`node tests/azienda.test.mjs`, la sezione aziende di `node tests/api.test.mjs` e `ONLY=azienda node tests/e2e.cjs`.
