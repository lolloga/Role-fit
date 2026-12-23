# Il modello fiducia di RoleFit

Documento generato da `node tests/matching/simulazione.mjs`. Non modificarlo a mano: un test controlla che corrisponda al motore.

**RoleFit non è infallibile e non lo promette.** Promette un modo di lavorare: sbagliare poco quando dice «match forte», dire quando non sa, mostrare prove e dubbi, lasciare la decisione alle persone.

> I numeri qui sotto vengono da persone e aziende inventate. Dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono quanto funzionerà con persone vere.

## In breve

- Quando dice «match forte», nella simulazione il motore ha ragione **81%** delle volte (semi holdout).
- Trova almeno un match forte in **40%** delle ricerche. Nelle altre dice «da valutare» o non propone nessuno.
- Una parte del risultato dipende dalle risposte in più che chiediamo. Se nessuno dichiara il livello e nessuno conferma il profilo, la precisione è 70% e la copertura scende a 13%.
- Da 40 anni in su le persone giuste ricevevano «match forte» 0,48 volte quanto le altre. Dopo la correzione 0,88. Il divario è più piccolo, **non è chiuso**, e la correzione ha un prezzo: è scritto sotto.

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
| Il livello | meno esperienza del richiesto: al massimo un gradino. Più esperienza: da due gradini in su serve che la persona abbia detto che quel lavoro le interessa |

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
- **Più esperienza e meno esperienza non pesano uguale.** Un gradino in meno toglie 40 punti al livello, uno in più 20. Chi ha già più esperienza sa fare il lavoro: resta da chiedere se le interessa, e il report lo chiede.
- Un titolo come «responsabile» o «coordinatrice» parla anche di organizzare persone e attività, in qualunque campo.
- Se il titolo dell'azienda dice «junior» e la scelta dice un altro livello, vale la scelta e il report lo segnala.

### Conferma e correzione

- **Persona:** dopo il risultato trova «Abbiamo capito bene?». Dice se si ritrova, che cosa non torna e in quale lavoro si vede. I numeri misurati non cambiano: cambia quanto ce ne fidiamo.
- **Responsabile:** prima della fine rilegge il profilo e può spostare le dimensioni. Seguiamo la correzione. Se è netta la contiamo come contraddizione, perché nei casi concreti aveva scelto altro.

### Che cosa trova l'azienda nel report

Per ogni profilo mostrato: compatibilità, confidenza e il suo perché, prove con la fonte («dal test» o «lo dice la persona»), dubbi, che cosa manca, domande per il colloquio, che cosa gli impedisce di essere un match forte. Alla fine: perché non gli altri, con quanti e per quale motivo.

## Come abbiamo scelto le soglie

Prima di guardare i risultati abbiamo fissato due obiettivi: almeno 8 match forti su 10 giusti, almeno 5 proposte su 10 giuste. «Giusto» vuol dire che la persona è davvero tra le 10 più affini su 100, secondo la verità simulata. Le soglie sono state scelte sui semi 0-11 e 100-103 e poi non sono più state toccate, nemmeno con la correzione dei divari.

## Prima e dopo la correzione dei divari

30 prove da 100 persone per 100 ricerche, per ogni colonna. «Prima» è il motore del commit 7a2095d. I semi **dev** (0-29) sono serviti per la diagnosi e per scegliere. I semi **holdout** (3000-3029) sono stati guardati a regole già ferme, e dopo non è cambiato niente.

| Misura | Prima, dev | Dopo, dev | Prima, holdout | Dopo, holdout |
|---|---|---|---|---|
| La più affine è prima (top1) | 33,3% | 34,0% | 35,9% | 36,3% |
| È tra i primi 3 (top3) | 58,6% | 60,9% | 59,6% | 61,6% |
| È tra i primi 10 (top10) | 83,4% | 86,0% | 85,5% | 87,4% |
| **Precisione dei match forti** | 82,8% | 81,5% | 82,7% | 81,4% |
| **Copertura**: ricerche con un match forte | 35,0% | 39,5% | 35,0% | 40,4% |
| **Astensione**: ricerche senza match forte | 65,0% | 60,5% | 65,0% | 59,6% |
| di cui solo profili da valutare | 62,1% | 58,8% | 62,8% | 58,5% |
| di cui nessun profilo sopra la soglia | 2,9% | 1,7% | 2,3% | 1,1% |
| Match forti per ricerca | 0,61 | 0,75 | 0,61 | 0,76 |

## Il divario tra gruppi

### Quale numero guardiamo

- **Metrica principale, «giusti riconosciuti»:** tra le coppie persona-ricerca davvero giuste, quante ricevono «match forte». Si confronta chi sarebbe giusto in un gruppo con chi sarebbe giusto nell'altro.
- **Di contorno, i forti su tutte le coppie:** è molto più bassa, perché quasi tutte le coppie sono sbagliate. Prima, sui semi dev: 0,77% sotto i 40 anni e 0,30% da 40. Dopo: 0,83% e 0,59%.
- Nella simulazione **gli anni di esperienza non esistono**. C'è il livello, e il livello vero è ricavato dall'età e dal momento professionale. Quindi età ed esperienza qui sono quasi la stessa misura, non due conferme indipendenti.

**Età.** A: sotto i 40 anni. B: da 40 anni. Il ± è l'errore dovuto al caso.

| Semi | Gruppo A | Gruppo B | Divario (punti) | B rispetto ad A | Precisione A | Precisione B |
|---|---|---|---|---|---|---|
| dev, prima | 6,0% | 2,8% | 3,3 ± 0,2 | 0,46 | 84% | 79% |
| dev, dopo | 6,5% | 5,2% | 1,3 ± 0,3 | 0,79 | 83% | 76% |
| holdout, prima | 5,9% | 2,9% | 3,0 ± 0,3 | 0,48 | 83% | 82% |
| holdout, dopo | 6,4% | 5,6% | 0,8 ± 0,4 | 0,88 | 82% | 79% |

**Esperienza.** A: prime esperienze o qualche anno. B: senior o guida altri.

| Semi | Gruppo A | Gruppo B | Divario (punti) | B rispetto ad A | Precisione A | Precisione B |
|---|---|---|---|---|---|---|
| dev, prima | 6,1% | 2,7% | 3,4 ± 0,2 | 0,44 | 84% | 79% |
| dev, dopo | 6,6% | 5,1% | 1,4 ± 0,3 | 0,78 | 83% | 76% |
| holdout, prima | 6,0% | 2,8% | 3,2 ± 0,2 | 0,47 | 83% | 82% |
| holdout, dopo | 6,4% | 5,6% | 0,8 ± 0,3 | 0,88 | 82% | 79% |

### Dove si perdevano le persone

Motore di prima, semi dev, solo coppie giuste. Una coppia può fermarsi a più di un controllo.

|  | Sotto i 40 | Da 40 | Meno esperienza | Più esperienza |
|---|---|---|---|---|
| Compatibilità sotto 88 | 91,4% | 95,4% | 91,3% | 95,5% |
| Il lavoro sembra un altro | 56,3% | 61,6% | 56,2% | 61,7% |
| Un indispensabile non è provato | 44,1% | 48,3% | 44,4% | 47,6% |
| Confidenza sotto 75 | 29,0% | 29,8% | 29,3% | 29,2% |
| Livello lontano | 8,2% | 19,2% | 7,5% | 20,5% |
| Scatta un allarme | 4,5% | 4,8% | 4,5% | 4,6% |
| Arrivano almeno a «da valutare» | 43,0% | 35,7% | 43,2% | 35,5% |
| Arrivano a «match forte» | 6,0% | 2,8% | 6,1% | 2,7% |
| Hanno più esperienza del richiesto | 13,3% | 62,7% | 12,4% | 63,5% |
| Hanno meno esperienza del richiesto | 31,6% | 8,0% | 32,0% | 7,8% |
| Confidenza media | 78,8 | 78,7 | 78,7 | 78,8 |

### Quanto spiega ogni meccanismo

Per ogni parte del punteggio abbiamo dato al gruppo B gli stessi valori del gruppo A e contato quanti match forti in più avrebbe avuto. In tutti gli ordini possibili, poi la media (valori di Shapley). Punti di divario, e quota del totale. Semi dev.

| Meccanismo | Età, prima | Esperienza, prima | Età, dopo | Esperienza, dopo |
|---|---|---|---|---|
| Le sette dimensioni | 0,4 (12%) | 0,4 (11%) | 0,5 | 0,5 |
| Riconoscimento del mestiere | 0,6 (17%) | 0,6 (17%) | 0,5 | 0,5 |
| Livello della persona e livello richiesto | 2,0 (61%) | 2,2 (65%) | 0,5 | 0,6 |
| Indispensabili e allarmi | 0,1 (3%) | 0,1 (2%) | 0,2 | 0,1 |
| Confidenza, completezza compresa | 0,0 (1%) | 0,0 (0%) | 0,3 | 0,2 |
| **Resto non spiegato** | 0,2 (6%) | 0,1 (4%) | -0,6 | -0,5 |
| **Totale** | 3,3 | 3,4 | 1,3 | 1,4 |

- **Il livello è la causa principale.** Tra le coppie giuste, da 40 anni in su il 63% ha più esperienza di quella richiesta, sotto i 40 il 13%. Il motore di prima toglieva gli stessi punti a chi ne aveva di più e a chi ne aveva di meno. Con una soglia severa, pochi punti fanno perdere molti «forte».
- **Il mestiere è la seconda.** I titoli di coordinamento, per esempio «Coordinatore di struttura», non venivano collegati ai ruoli che coordinano.
- **Le dimensioni pesano meno.** Da 40 anni in su le risposte simulate sono più incerte, per una nostra ipotesi su pazienza e confidenza con il digitale.
- **La confidenza non c'entra.** È quasi uguale nei due gruppi (78,8 e 78,7), quindi non l'abbiamo toccata.

Prove separate, rendendo uguale per tutti una sola cosa. Motore di prima, semi dev, età:

| Prova | Sotto i 40 | Da 40 | Divario (punti) |
|---|---|---|---|
| Nessun cambiamento | 6,0% | 2,8% | 3,3 |
| Tutti rispondono al test con la stessa incertezza | 5,9% | 3,3% | 2,6 |
| Tutti dichiarano il livello vero | 6,6% | 2,8% | 3,8 |
| Tutti rispondono a «Abbiamo capito bene?» | 6,8% | 3,6% | 3,2 |
| La confidenza non blocca nessuno | 7,8% | 4,0% | 3,8 |

Se tutti rispondessero con la stessa incertezza, il divario scenderebbe del 19%. Le altre prove non lo riducono, o lo riducono poco.

### Che cosa abbiamo corretto, e perché non riguarda l'età

| Correzione | Ragione di merito |
|---|---|
| Un gradino di esperienza in più pesa la metà di uno in meno | Con meno esperienza i dubbi sono due: sa farlo? le interessa? Con più esperienza resta il secondo |
| Da due gradini in più il blocco cade solo se la persona ha detto che quel lavoro le interessa | Il dubbio è l'interesse. Se non si è espressa, il motore continua ad astenersi |
| I titoli di coordinamento valgono come lavori di coordinamento | È il contenuto del lavoro scritto dall'azienda |
| Il campo detto dalla persona vale anche se il lavoro sta in più campi | Un perito, per esempio, fa operazioni e amministrazione |
| Il report chiede che cosa attira chi ha più esperienza | Il dubbio resta visibile e si chiarisce a voce |

Le stesse regole valgono per una persona di 28 anni con livello senior e per una di 55. L'età non entra nel profilo, nel voto, nella confidenza o nelle soglie, e un test lo controlla. Non ci sono quote né punti in più per gruppo. **Soglie, pesi e indispensabili non sono cambiati.** Il livello però è legato all'età nella vita vera: la regola aiuta soprattutto persone con più anni, e lo diciamo.

### Il prezzo

- **La precisione scende** da 82,7% a 81,4% (holdout). La copertura sale da 35,0% a 40,4%.
- **Da 40 anni in su «forte» è un po' meno affidabile:** la precisione passa da 82,3% a 79,2%, sotto i 40 da 82,7% a 82,1%.
- **Nella classifica il vantaggio si è spostato.** Tra i primi tre, chi ha meno di 27 anni ora compare 0,77 volte la media, prima 0,92, atteso 0,92. Tra i 40 e i 49 anni 0,99, prima 0,80, atteso 0,78. I match forti dei più giovani non diminuiscono, ma sopra di loro ora ci sono più persone con esperienza. È lo stesso effetto visto dall'altra parte, e va guardato con persone vere.
- **Come abbiamo scelto.** Il criterio: precisione almeno 80% in totale e almeno 75% in tutti e due i gruppi, poi il divario più piccolo tra le regole con una ragione di merito. L'abbiamo scritto dopo aver visto i semi dev e prima di aprire l'holdout. Un «forte» meno vero per un gruppo non è equità.

| Regole provate sui semi dev | Precisione | Copertura | Divario per età (punti) | Precisione da 40 anni |
|---|---|---|---|---|
| Un gradino in più costa 30 punti, blocco solo da tre gradini | 82,3% | 37,4% | 2,0 | 79% |
| **Costa 20, da due gradini serve l'interesse dichiarato (scelta)** | 81,5% | 39,5% | 1,3 | 76% |
| Costa 20, blocco solo da tre gradini | 81,3% | 39,4% | 1,1 | 75% |
| Costa 20, e 10 a chi si è detto interessato | 80,0% | 41,7% | 0,5 | 72% |

La terza riga ha un divario un po' più piccolo, ma dà un «forte» a chi ha molta più esperienza senza sapere se il lavoro le interessa. La prima è più prudente: chi preferisce la precisione al divario può scegliere quella. Le righe non scelte vengono da prove fatte durante la scelta e non si rigenerano con questo documento.

- **La verità simulata è contro questa scelta.** L'abbiamo scritta noi, e toglie gli stessi punti a chi ha più esperienza e a chi ne ha meno. A parità di voto, infatti, ora chi ha più esperienza risulta giusto meno spesso (tabella qui sotto). Non l'abbiamo cambiata per migliorare i numeri. Se un gradino in più costasse la metà anche lì, sui semi dev la precisione sarebbe 82,9% prima e 82,2% dopo, il divario 4,0 e 2,3 punti. Quale delle due sia più vera lo dicono solo le persone vere.

Coppie davvero giuste a parità di voto, semi dev, prima → dopo:

| Voto | Meno esperienza | Livello giusto | Un gradino in più | Due o tre in più |
|---|---|---|---|---|
| da 88 | 82% → 82% | 81% → 81% | 80% → 76% | 74% → 70% |
| da 81 a 87 | 60% → 59% | 60% → 59% | 58% → 50% | 60% → 43% |
| da 74 a 80 | 37% → 36% | 42% → 41% | 42% → 34% | 34% → 24% |

### Che cosa resta

Sui semi holdout il divario per età è 0,8 punti, prima 3,0. Sui semi dev quello che resta si divide tra più cause, nessuna dominante: dimensioni, mestiere, il mezzo peso del livello. Il resto è negativo: a parità di ogni singola parte, da 40 anni in su le parti si combinano un po' meglio nella stessa persona. La parte che nasce dall'incertezza delle risposte non si corregge nel punteggio senza indovinare: serve chiedere di più a chi ha risposto con incertezza, a qualunque età.

## Calibrazione

Un numero alto deve voler dire «più spesso giusto». Semi holdout.

**Per compatibilità:**

| Fascia | Profili per ricerca | Davvero giusti, prima | Davvero giusti, dopo |
|---|---|---|---|
| da 88 | 1,13 | 81% | 79% |
| da 81 a 87 | 3,12 | 61% | 57% |
| da 74 a 80 | 4,95 | 41% | 37% |
| da 60 a 73 | 18,56 | 21% | 19% |
| fino a 59 | 72,25 | 3% | 3% |

**Per confidenza**, tra i profili con compatibilità da 74:

| Fascia | Profili per ricerca | Davvero giusti, prima | Davvero giusti, dopo |
|---|---|---|---|
| da 85 | 1,80 | 60% | 55% |
| da 75 a 84 | 4,30 | 53% | 49% |
| da 65 a 74 | 2,64 | 48% | 45% |
| fino a 64 | 0,45 | 45% | 44% |

La compatibilità è ordinata bene. La confidenza **distingue poco**: tra la fascia più alta e quella da 65 a 74 ci sono 10 punti. Una causa probabile: le persone simulate si contraddicono poco, quindi quello che la confidenza dovrebbe notare qui succede di rado. Non l'abbiamo verificato. Va tarata con persone vere.

Nessuno dei due numeri è una probabilità di successo.

## Tutti i gruppi

Prima → dopo. «Tra i primi 3», semi holdout: 1,00 è la media, tra parentesi quanto comparirebbe il gruppo se il match vedesse la verità simulata.

**Età** (il motore non la conosce):

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Meno di 27 anni | 22 | 0,92 → 0,77 (0,92) | 6,4% → 6,4% | 6,0% → 6,0% | 87% → 87% |
| 27-39 anni | 45 | 1,19 → 1,13 (1,18) | 5,9% → 6,6% | 5,9% → 6,6% | 81% → 81% |
| 40-49 anni | 21 | 0,80 → 0,99 (0,78) | 2,9% → 5,1% | 3,0% → 5,6% | 86% → 81% |
| 50 anni e oltre | 12 | 0,78 → 0,95 (0,86) | 2,6% → 5,3% | 2,7% → 5,6% | 76% → 76% |

**Esperienza:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Alle prime esperienze | 23 | 0,94 → 0,78 (0,91) | 6,5% → 6,5% | 6,0% → 6,0% | 87% → 87% |
| Con qualche anno di esperienza | 43 | 1,21 → 1,15 (1,21) | 6,0% → 6,6% | 6,0% → 6,6% | 81% → 81% |
| Senior, con molta autonomia | 22 | 0,86 → 0,97 (0,83) | 2,6% → 4,9% | 2,5% → 4,9% | 74% → 73% |
| Guida altre persone | 12 | 0,63 → 0,93 (0,72) | 2,8% → 5,8% | 3,5% → 7,3% | 97% → 91% |

**Funzione del lavoro della persona:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Vendite e clienti | 7 | 1,23 → 1,10 (1,29) | 3,2% → 3,3% | 2,9% → 3,4% | 90% → 91% |
| Produzione, logistica, cantiere | 20 | 0,88 → 1,00 (1,07) | 2,5% → 4,0% | 2,9% → 4,6% | 88% → 85% |
| Tecnologia e dati | 14 | 1,05 → 1,03 (1,05) | 9,0% → 10,3% | 8,6% → 9,8% | 81% → 79% |
| Amministrazione, finanza, legale | 14 | 0,97 → 0,96 (0,81) | 12,3% → 15,3% | 11,8% → 14,8% | 76% → 76% |
| Marketing, comunicazione, prodotto | 21 | 1,02 → 0,99 (1,03) | 4,1% → 4,6% | 4,0% → 4,4% | 82% → 83% |
| Risorse umane, formazione, cura | 17 | 1,02 → 1,00 (0,94) | 4,0% → 4,6% | 3,9% → 4,7% | 92% → 87% |
| Negozio, ristorazione, accoglienza | 7 | 0,97 → 0,94 (0,86) | 1,6% → 1,5% | 1,9% → 1,9% | 95% → 87% |

- I gruppi piccoli (12 persone o meno) oscillano molto.
- Tra le funzioni il divario **è aumentato**, e non è stato corretto. Tra la funzione più riconosciuta e la meno riconosciuta c'erano 9,9 punti, ora 12,9 (holdout). Le correzioni aiutano soprattutto amministrazione, tecnologia e produzione. Negozio e ristorazione restano quasi fermi.
- Genere, origine e disabilità non sono misurati: non possiamo dire che non ci siano effetti.

Per funzione cercata dall'azienda, semi holdout:

| Funzione | Ricerche | Precisione | Copertura | top3 |
|---|---|---|---|---|
| Vendite e clienti | 9 | 99% → 99% | 26% → 31% | 60% → 66% |
| Produzione, logistica, operazioni | 14 | 90% → 87% | 36% → 52% | 62% → 63% |
| Tecnologia e dati | 15 | 84% → 82% | 50% → 54% | 65% → 67% |
| Amministrazione, finanza, legale | 11 | 73% → 73% | 72% → 80% | 53% → 57% |
| Marketing, comunicazione, prodotto | 16 | 83% → 83% | 29% → 31% | 58% → 60% |
| Risorse umane, formazione, cura | 14 | 92% → 88% | 35% → 40% | 59% → 60% |
| Negozio, ristorazione, accoglienza | 9 | 100% → 100% | 10% → 13% | 70% → 71% |
| Un'altra funzione | 12 | 82% → 82% | 14% → 14% | 51% → 52% |

Per livello cercato, semi holdout:

| Livello | Ricerche | Precisione | Copertura | top3 |
|---|---|---|---|---|
| Alle prime esperienze | 20 | 84% → 81% | 37% → 50% | 48% → 53% |
| Con qualche anno di esperienza | 53 | 82% → 80% | 41% → 44% | 63% → 64% |
| Senior, con molta autonomia | 20 | 81% → 82% | 23% → 24% | 61% → 63% |
| Guida altre persone | 7 | 97% → 98% | 21% → 31% | 59% → 67% |

## La storia del motore

Gli stessi semi (2000-2029) per tre versioni: prima del modello fiducia (64cba2b), con il modello fiducia (7a2095d), adesso.

| Misura | Senza fiducia | Con fiducia | Adesso |
|---|---|---|---|
| top1 | 24% | 35% | 35% |
| top3 | 48% | 60% | 61% |
| top10 | 80% | 85% | 87% |
| Precisione dei match forti | 63% | 83% | 82% |
| Copertura | 62% | 35% | 40% |

Se nessuno risponde alla domanda sul livello e alla conferma (10 prove, stessi semi): top3 48%, precisione 70%, copertura 13%. Con meno informazioni il motore si astiene di più.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e «verità» nascono dallo stesso modello a sette dimensioni che il match usa. Con persone vere i numeri saranno quasi certamente più bassi.
- **La conferma è un'ipotesi favorevole.** Supponiamo che 7 persone su 10 rispondano e che riconoscano quasi sempre il proprio lavoro. Il mestiere pesa anche nella verità simulata, quindi il vantaggio è in parte costruito da noi.
- **Il livello dichiarato può essere sbagliato.** Nella simulazione il 12% si mette un gradino sopra. Nella realtà non lo sappiamo.
- **Le 100 aziende sono le stesse in tutti i semi.** I semi holdout cambiano le risposte, non i titoli. La regola sui titoli di coordinamento è nata guardando questi titoli: un test la prova su altri, ma sono pochi.
- **L'interesse per un lavoro non è un sì al livello più basso.** Per questo il dubbio e la domanda restano nel report.
- **Le contraddizioni sono poche** nella simulazione: quanto debbano pesare è una scelta ragionata, non misurata.
- **Il settore** non è stato validato: per questo non entra nel voto.
- Competenze, titoli, abilitazioni, stipendio, sede e disponibilità non sono nel modello.
- Le soglie sono uguali per tutti i lavori. Per funzione la precisione cambia molto.

## Validazione reale ancora necessaria

Prima di usare «match forte» con persone vere servono, con il loro consenso:

1. **Giudizio alla cieca.** Responsabili veri leggono profili anonimi senza voto e dicono chi inviterebbero. Si confronta con il motore. Indicativamente almeno 30 ricerche e 200 giudizi, per avere un primo ordine di grandezza.
2. **Conferma delle persone.** Quante rispondono, quante si ritrovano, quante correggono e su che cosa.
3. **Taratura.** Per ogni fascia di compatibilità e confidenza, quanti profili sono stati giudicati adatti. Se «forte» non arriva a 8 su 10, la soglia si alza o la parola si toglie.
4. **Bias con dati veri**, raccolti a parte, facoltativi e mai mostrati alle aziende. In particolare: chi ha più esperienza del richiesto viene invitato, accetta e resta?
5. **Esito nel tempo.** Che cosa è successo dopo il colloquio e dopo sei mesi.

Fino ad allora il match resta una dimostrazione con profili simulati.

## Rifare i conti

- `node tests/matching/simulazione.mjs` riscrive documenti, dati e profili dimostrativi.
- `node tests/fiducia.test.mjs` controlla le regole, `node tests/matching.test.mjs` che i documenti siano aggiornati.
- `tests/matching/equita.mjs` misura e scompone i divari tra gruppi.
- `tests/matching/confronto.mjs` misura i motori di prima e scrive `tests/matching/prima.json`.
