# Il modello fiducia di RoleFit

Documento generato da `node tests/matching/simulazione.mjs`. Non modificarlo a mano: un test controlla che corrisponda al motore.

**RoleFit non è infallibile e non lo promette.** Promette un modo di lavorare: sbagliare poco quando dice «match forte», dire quando non sa, mostrare prove e dubbi, lasciare la decisione alle persone.

> I numeri qui sotto vengono da persone e aziende inventate. Dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono quanto funzionerà con persone vere.

## In breve

- Quando dice «match forte», nella simulazione il motore ha ragione **83%** delle volte. Prima ne aveva 63%.
- Il prezzo è la copertura: trova almeno un match forte in **35%** delle ricerche. Prima 62%. Nelle altre dice «da valutare» o non propone nessuno.
- Una parte del miglioramento dipende da due domande nuove e dalla conferma della persona. Se nessuno risponde, la precisione è 74% e la copertura scende a 11%.
- Resta una differenza per età: chi ha più di 40 anni riceve meno match forti di chi è più giovane. È spiegata sotto e non è risolta.

## Le regole

### Due numeri separati

**Compatibilità** (0-100): quanto le risposte dell'azienda somigliano al test di una persona. Pesa dimensioni 50%, mestiere 30%, livello 10%, indispensabili e allarmi 10%. I pesi sono quelli di prima.

**Confidenza** (0-100): quanto ci fidiamo di quel numero. Non lo cambia mai.

| Pezzo | Peso | Che cosa guarda |
|---|---|---|
| Completezza | 40% | Quanto sono sicure le misure, se il livello è dichiarato, se la persona ha confermato profilo e lavoro, chi ha compilato per l'azienda |
| Coerenza | 25% | Scende con ogni contraddizione: risposte frettolose, livello che non torna con il momento, persona che non si ritrova, correzioni nette o punti fermi che contraddicono le scelte dell'azienda |
| Indispensabili | 20% | Quanti indispensabili hanno un segnale chiaro. Quelli che un test non misura contano come non provati |
| Margine | 15% | Quanto il voto è lontano dalle soglie. Vicino a una soglia bastano pochi punti di errore per cambiare fascia |

Le fasce: alta da 75, media da 65, bassa sotto 65.

### Quando dice «match forte»

Solo se tutte queste cose sono vere:

| Condizione | Soglia |
|---|---|
| Compatibilità | almeno 88 |
| Confidenza | almeno 75 |
| Ogni indispensabile che il test misura | la sua dimensione è almeno 55 |
| Allarmi dell'azienda | nessuna dimensione sotto 42 |
| Il lavoro | riconosciuto, e vicino almeno 60 su 100 |
| Il livello | al massimo un gradino di distanza |

- Se una condizione manca e la compatibilità è almeno 74, il profilo è **da valutare**, e il report scrive che cosa lo ferma.
- Sotto 74 il profilo **non si propone**. Se nessuno ci arriva, il report dice «Nessun match da proporre».
- Un indispensabile che il test non misura, come «avvisa subito quando qualcosa va storto», non blocca. Abbassa la confidenza e compare sempre tra le cose che mancano.

### Domande nuove

- **Test delle persone:** «Nel lavoro di oggi, dove ti ritrovi?». Si chiede solo a chi lavora già. Le risposte descrivono fatti, non titoli, e si può non rispondere.
- **Test aziende:** «In quale settore lavorate?». Aiuta a capire il lavoro quando il titolo non basta. Non cambia il voto.
- Nessuna risposta è già scelta.

### Il mestiere e i titoli

- Il mestiere si riconosce da titolo, funzione, settore, ruoli usciti dal test e, se c'è, dal lavoro che la persona ha confermato.
- La conferma è scritta come interesse, mai come esperienza o titolo.
- Il livello è quello dichiarato. Se non torna con il momento professionale resta un intervallo, mostriamo la parte prudente e la confidenza scende.
- Se il titolo dell'azienda dice «junior» e la scelta dice un altro livello, vale la scelta e il report lo segnala.

### Conferma e correzione

- **Persona:** dopo il risultato trova «Abbiamo capito bene?». Dice se si ritrova, che cosa non torna e in quale lavoro si vede. I numeri misurati non cambiano: cambia quanto ce ne fidiamo.
- **Responsabile:** prima della fine rilegge il profilo e può spostare le dimensioni. Seguiamo la correzione. Se è netta la contiamo come contraddizione, perché nei casi concreti aveva scelto altro.

### Che cosa trova l'azienda nel report

Per ogni profilo mostrato: compatibilità, confidenza e il suo perché, prove con la fonte («dal test» o «lo dice la persona»), dubbi, che cosa manca, domande per il colloquio, che cosa gli impedisce di essere un match forte. Alla fine: perché non gli altri, con quanti e per quale motivo.

## Come abbiamo scelto le soglie

Prima di guardare i risultati abbiamo fissato due obiettivi: almeno 8 match forti su 10 giusti, almeno 5 proposte su 10 giuste. «Giusto» vuol dire che la persona è davvero tra le 10 più affini su 100, secondo la verità simulata. Le soglie sono state scelte sui semi 0-11 e 100-103 e poi non sono più state toccate. I semi nuovi (2000-2029) non erano mai stati usati prima.

## Prima e dopo

30 prove da 100 persone per 100 ricerche, per ogni colonna. «Prima» è il motore del commit 64cba2b, misurato con le stesse regole.

| Misura | Prima, stessi semi | Dopo, stessi semi | Prima, semi nuovi | Dopo, semi nuovi |
|---|---|---|---|---|
| La più affine è prima (top1) | 24% | 34% | 24% | 35% |
| È tra i primi 3 (top3) | 48% | 59% | 48% | 60% |
| È tra i primi 10 (top10) | 80% | 84% | 80% | 85% |
| **Precisione dei match forti** | 63% | 82% | 63% | 83% |
| Match forti tra i 5 più affini | 43% | 67% | 43% | 68% |
| **Copertura**: ricerche con un match forte | 62% | 35% | 62% | 35% |
| **Astensione**: ricerche senza match forte | 38% | 65% | 38% | 65% |
| di cui solo profili da valutare | 34% | 63% | 34% | 62% |
| di cui nessun profilo sopra la soglia | 4% | 2% | 4% | 3% |
| Match forti per ricerca | 2,07 | 0,64 | 2,04 | 0,61 |

- **La copertura è peggiorata, ed è voluto.** Il motore di prima diceva «forte» più spesso, e più di una volta su tre sbagliava.
- **Non tutto il merito è delle soglie.** Con lo stesso taglio a 88, il motore di prima avrebbe avuto ragione 69% delle volte, questo 80%. Il resto lo fanno confidenza e blocchi.
- **Quanto costa astenersi.** Quando non dice «forte», il primo della lista sarebbe stato giusto nel 77% dei casi. Per questo la rosa si mostra lo stesso, con i suoi dubbi.
- **Se nessuno risponde** alla domanda sul livello e alla conferma: top3 48%, precisione 74%, copertura 11% (10 prove, semi nuovi). Con meno informazioni il motore si astiene di più, e l'ordine torna quello di prima.

## Calibrazione

Un numero alto deve voler dire «più spesso giusto». Semi nuovi.

**Per compatibilità:**

| Fascia | Profili per ricerca | Davvero giusti | Prima |
|---|---|---|---|
| da 88 | 0,90 | 80% | 69% |
| da 81 a 87 | 2,67 | 62% | 52% |
| da 74 a 80 | 4,28 | 41% | 35% |
| da 60 a 73 | 16,94 | 21% | 17% |
| fino a 59 | 75,21 | 3% | 3% |

**Per confidenza**, tra i profili con compatibilità da 74:

| Fascia | Profili per ricerca | Davvero giusti |
|---|---|---|
| da 85 | 1,52 | 60% |
| da 75 a 84 | 3,69 | 52% |
| da 65 a 74 | 2,27 | 48% |
| fino a 64 | 0,37 | 49% |

La compatibilità è ordinata bene. La confidenza va nella direzione giusta, ma **distingue poco**: tra la fascia più alta e quella da 65 a 74 ci sono 12 punti. Una causa probabile: le persone simulate si contraddicono poco, quindi quello che la confidenza dovrebbe notare qui succede di rado. Non l'abbiamo verificato. Va tarata con persone vere.

Nessuno dei due numeri è una probabilità di successo.

## Bias

Semi nuovi, prima → dopo. «Tra i primi 3»: 1,00 è la media, tra parentesi quanto comparirebbe il gruppo se il match vedesse la verità simulata. «Giusti riconosciuti»: tra chi sarebbe davvero giusto, a quanti il motore dice «forte».

**Età** (il motore non la conosce):

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti come forti | Precisione dei forti |
|---|---|---|---|---|
| Meno di 27 anni | 22 | 0,97 → 0,90 (0,92) | 17% → 6% | 65% → 92% |
| 27-39 anni | 45 | 1,09 → 1,18 (1,18) | 13% → 6% | 64% → 81% |
| 40-49 anni | 21 | 0,91 → 0,82 (0,78) | 10% → 3% | 59% → 87% |
| 50 anni e oltre | 12 | 0,90 → 0,83 (0,86) | 10% → 3% | 56% → 72% |

**Esperienza:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti come forti | Precisione dei forti |
|---|---|---|---|---|
| Alle prime esperienze | 23 | 0,97 → 0,91 (0,91) | 17% → 6% | 65% → 93% |
| Con qualche anno di esperienza | 43 | 1,09 → 1,20 (1,21) | 13% → 6% | 64% → 81% |
| Senior, con molta autonomia | 22 | 0,90 → 0,88 (0,83) | 10% → 3% | 62% → 73% |
| Guida altre persone | 12 | 0,89 → 0,68 (0,72) | 10% → 3% | 50% → 100% |

**Funzione del lavoro della persona:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti come forti | Precisione dei forti |
|---|---|---|---|---|
| Vendite e clienti | 7 | 1,05 → 1,19 (1,29) | 6% → 2% | 63% → 89% |
| Produzione, logistica, cantiere | 20 | 0,93 → 0,91 (1,07) | 10% → 3% | 69% → 89% |
| Tecnologia e dati | 14 | 1,07 → 1,02 (1,05) | 20% → 9% | 62% → 82% |
| Amministrazione, finanza, legale | 14 | 0,97 → 0,97 (0,81) | 29% → 13% | 63% → 76% |
| Marketing, comunicazione, prodotto | 21 | 0,99 → 1,03 (1,03) | 11% → 4% | 58% → 87% |
| Risorse umane, formazione, cura | 17 | 1,01 → 1,02 (0,94) | 8% → 3% | 64% → 91% |
| Negozio, ristorazione, accoglienza | 7 | 1,03 → 0,96 (0,86) | 6% → 1% | 65% → 100% |

- **Tra i primi 3 l'età pesa meno di prima:** le quattro fasce sono vicine all'atteso.
- **Sui match forti no.** Tra i 40 e i 49 anni ne viene riconosciuto il 3%, dai 50 il 3%, sotto i 27 il 6%. Prima era 10%, 10% e 17%: in proporzione la distanza è cresciuta. Nella simulazione chi ha più anni risponde al test con più incertezza (è una nostra ipotesi), quindi arriva meno spesso a una soglia severa. Non abbiamo aggiunto correzioni per età: userebbero proprio il dato che non vogliamo usare.
- **Funzione:** i match forti sono più rari per negozio, vendite, cura e produzione, più frequenti per amministrazione e tecnologia, dove però la precisione è più bassa.
- I gruppi piccoli (12 persone o meno) oscillano molto.
- Genere, origine e disabilità non sono misurati: non possiamo dire che non ci siano effetti.

Per funzione cercata dall'azienda:

| Funzione | Ricerche | Precisione | Copertura | top3 |
|---|---|---|---|---|
| Vendite e clienti | 9 | 54% → 95% | 52% → 21% | 45% → 64% |
| Produzione, logistica, operazioni | 14 | 71% → 88% | 82% → 36% | 56% → 64% |
| Tecnologia e dati | 15 | 60% → 85% | 73% → 48% | 50% → 65% |
| Amministrazione, finanza, legale | 11 | 56% → 74% | 89% → 76% | 45% → 48% |
| Marketing, comunicazione, prodotto | 16 | 71% → 90% | 57% → 33% | 48% → 59% |
| Risorse umane, formazione, cura | 14 | 66% → 90% | 66% → 34% | 43% → 56% |
| Negozio, ristorazione, accoglienza | 9 | 77% → 100% | 20% → 7% | 51% → 69% |
| Un'altra funzione | 12 | 67% → 86% | 37% → 14% | 47% → 52% |

## Limiti

- **Il giro è chiuso.** Persone, bisogni e «verità» nascono dallo stesso modello a sette dimensioni che il match usa. Con persone vere i numeri saranno quasi certamente più bassi.
- **La conferma è un'ipotesi favorevole.** Supponiamo che 7 persone su 10 rispondano e che riconoscano quasi sempre il proprio lavoro. Il mestiere pesa anche nella verità simulata, quindi il vantaggio è in parte costruito da noi.
- **Il livello dichiarato può essere sbagliato.** Nella simulazione il 12% si mette un gradino sopra. Nella realtà non lo sappiamo.
- **Le contraddizioni sono poche** nella simulazione: quanto debbano pesare è una scelta ragionata, non misurata.
- **Il settore** non è stato validato: per questo non entra nel voto.
- Competenze, titoli, abilitazioni, stipendio, sede e disponibilità non sono nel modello.
- Le soglie sono uguali per tutti i lavori. Per funzione la precisione cambia molto.

## Validazione reale ancora necessaria

Prima di usare «match forte» con persone vere servono, con il loro consenso:

1. **Giudizio alla cieca.** Responsabili veri leggono profili anonimi senza voto e dicono chi inviterebbero. Si confronta con il motore. Indicativamente almeno 30 ricerche e 200 giudizi, per avere un primo ordine di grandezza.
2. **Conferma delle persone.** Quante rispondono, quante si ritrovano, quante correggono e su che cosa.
3. **Taratura.** Per ogni fascia di compatibilità e confidenza, quanti profili sono stati giudicati adatti. Se «forte» non arriva a 8 su 10, la soglia si alza o la parola si toglie.
4. **Bias con dati veri**, raccolti a parte, facoltativi e mai mostrati alle aziende.
5. **Esito nel tempo.** Che cosa è successo dopo il colloquio e dopo sei mesi.

Fino ad allora il match resta una dimostrazione con profili simulati.

## Rifare i conti

- `node tests/matching/simulazione.mjs` riscrive documenti, dati e profili dimostrativi.
- `node tests/fiducia.test.mjs` controlla le regole, `node tests/matching.test.mjs` che i documenti siano aggiornati.
- `tests/matching/confronto.mjs` misura il motore di prima e scrive `tests/matching/prima.json`.
