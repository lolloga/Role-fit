# Come scrive RoleFit

Dal feedback di Lorenzo del 22 dicembre 2026: nel report i trattini lunghi e certe frasi fanno capire subito che scrive un'AI.

## Le regole

Stanno in `api/_stile.js` e sono incluse in tutti i prompt che producono testi per le persone: report classico e nuovo, test adattivo, carte, giornata, dilemmi, dizionario, compatibilità, domande e profilo per le aziende, motivo del match. La rigenerazione con il CV usa gli stessi prompt del report. Si cambiano in quel file e valgono ovunque.

In breve: niente trattini lunghi o medi, pochi due punti, niente frasi del tipo "non X, ma Y", niente elenchi di tre per il ritmo, niente formule gonfie. Frasi di lunghezza diversa, legate da parole come quindi, però e infatti, sempre appoggiate a una scelta della persona.

Anche i prompt sono stati ripuliti: erano pieni di trattini lunghi e due esempi "da imitare" usavano proprio lo stile da evitare.

## Il controllo dopo la generazione

`js/pulizia-testo.js` interviene in tre momenti:

1. sul server, prima di restituire la risposta dell'AI (`api/claude.js`, `api/azienda.js`) e prima di salvare il report rigenerato (`api/cv.js`);
2. nel browser, prima di mostrare e di salvare il report;
3. quando si rilegge un report salvato prima della regola. Il database non viene modificato.

| Caso | Diventa |
|---|---|
| inciso tra due trattini | virgole, o parentesi se dentro c'è già una virgola |
| trattino singolo, poi una frase completa | punto |
| trattino singolo, negli altri casi | virgola |
| 22 e 26 uniti da un trattino medio | 22-26, oppure "tra 22 e 26" se la frase lo permette |
| Milano e Roma unite da un trattino medio | Milano-Roma |
| e-commerce, Emilia-Romagna, 2-4 anni | non cambia |

Il controllo automatico riguarda **solo i trattini**. Sul resto dello stile decidono i prompt, quindi un report ogni tanto può ancora avere una frase da AI: quando capita, si aggiunge la regola in `api/_stile.js`.

## Provare

- `node tests/pulizia.test.mjs`: casi di pulizia, report sporco di prova, nessun trattino lungo nei testi di pagine, script e server.
- `ONLY=scrittura node tests/e2e.cjs`: report nuovo, report vecchio, cancello email e tutte le pagine nel browser.
- `docs/ESEMPIO-REPORT.md`: un report di esempio per leggere il tono. Si rigenera con `node tests/esempio-report.mjs`.

I trattini lunghi rimasti nel codice sono nei commenti per chi programma.
