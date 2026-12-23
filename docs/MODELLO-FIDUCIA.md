# Il modello fiducia di RoleFit

Documento generato da `node tests/matching/simulazione.mjs`. Non modificarlo a mano: un test controlla che corrisponda al motore.

**RoleFit non è infallibile e non lo promette.** Promette un modo di lavorare: sbagliare poco quando dice «match forte», dire quando non sa, mostrare prove e dubbi, lasciare la decisione alle persone.

> I numeri qui sotto vengono da persone e aziende inventate. Dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono quanto funzionerà con persone vere.

## In breve

- Quando dice «match forte», nella simulazione il motore ha ragione **86%** delle volte (semi holdout).
- Trova almeno un match forte in **40%** delle ricerche. Nelle altre dice «da valutare» o non propone nessuno.
- Una parte del risultato dipende dalle risposte in più che chiediamo. Se nessuno dichiara il livello e nessuno conferma il profilo, la precisione è 70% e la copertura scende a 10%.
- **I divari tra gruppi sono più piccoli, non chiusi.** Tra la funzione più riconosciuta e la meno riconosciuta c'erano 15,2 punti, ora 12,3. Per età 0,7, ora 0,2. Negozio e ristorazione restano i meno riconosciuti.

## Le regole

### Due numeri separati

**Compatibilità** (0-100): quanto le risposte dell'azienda somigliano al test di una persona. Pesa dimensioni 50%, mestiere 30%, livello 10%, indispensabili e allarmi 10%. I pesi sono quelli di prima. Le sette dimensioni si misurano **con lo stesso metro per ogni ricerca**: si calcola quanto prenderebbe, su quel profilo, chi dista 20 punti su ogni dimensione, e si riporta alla media del catalogo.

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
- **Lavoro preciso:** chi non si ritrova nei tre ruoli sceglie il campo e poi, se vuole, il suo lavoro tra tutti quelli del catalogo in quel campo.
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

## Prima e dopo

30 prove da 100 persone per 100 ricerche, per ogni colonna. «Prima» è il motore del commit 4ca35e2, cioè dopo la correzione su età ed esperienza. I semi **dev** (0-29) sono serviti per la diagnosi e per scegliere. I semi **holdout** (4000-4029) non erano mai stati usati: li abbiamo aperti a regole già ferme, e dopo le regole non sono cambiate.

| Misura | Prima, dev | Dopo, dev | Prima, holdout | Dopo, holdout |
|---|---|---|---|---|
| La più affine è prima (top1) | 34,0% | 39,5% | 33,9% | 40,3% |
| È tra i primi 3 (top3) | 60,9% | 67,7% | 61,0% | 68,8% |
| È tra i primi 10 (top10) | 86,0% | 90,3% | 87,2% | 89,9% |
| **Precisione dei match forti** | 81,5% | 85,9% | 81,7% | 86,2% |
| **Copertura**: ricerche con un match forte | 39,5% | 38,7% | 40,7% | 39,7% |
| **Astensione**: ricerche senza match forte | 60,5% | 61,3% | 59,3% | 60,3% |
| di cui solo profili da valutare | 58,8% | 60,1% | 57,9% | 59,0% |
| di cui nessun profilo sopra la soglia | 1,7% | 1,3% | 1,4% | 1,3% |
| Match forti per ricerca | 0,75 | 0,64 | 0,80 | 0,69 |
| **Divario tra funzioni** (punti) | 13,8 | 10,6 | 15,2 | 12,3 |
| **Divario per età** (punti) | 1,3 ± 0,3 | 0,6 ± 0,3 | 0,7 ± 0,3 | 0,2 ± 0,3 |
| **Divario per esperienza** (punti) | 1,4 ± 0,3 | 0,7 ± 0,3 | 0,7 ± 0,3 | 0,3 ± 0,3 |
| Precisione, sotto i 40 anni / da 40 | 83% / 76% | 87% / 82% | 83% / 79% | 87% / 84% |

## Il divario tra funzioni

**Metrica:** la stessa di sempre. Tra le coppie davvero giuste di un gruppo, quante ricevono «match forte». Il divario è la distanza tra la funzione più riconosciuta e la meno riconosciuta.

| Lavoro della persona | Persone | Dev, prima → dopo | Holdout, prima → dopo | Stesso mestiere, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Vendite e clienti | 7 | 3,3% → 3,5% | 3,3% → 3,8% | 14,2% → 17,3% | 93% → 94% |
| Produzione, logistica, cantiere | 20 | 4,0% → 3,9% | 5,0% → 4,7% | 16,0% → 17,1% | 80% → 84% |
| Tecnologia e dati | 14 | 10,3% → 8,3% | 10,8% → 8,2% | 31,7% → 26,9% | 84% → 90% |
| Amministrazione, finanza, legale | 14 | 15,3% → 12,5% | 16,2% → 13,8% | 39,0% → 37,9% | 74% → 78% |
| Marketing, comunicazione, prodotto | 21 | 4,6% → 4,0% | 4,9% → 4,5% | 13,7% → 15,6% | 87% → 90% |
| Risorse umane, formazione, cura | 17 | 4,6% → 4,8% | 4,5% → 4,7% | 19,4% → 22,0% | 88% → 92% |
| Negozio, ristorazione, accoglienza | 7 | 1,5% → 1,9% | 1,0% → 1,6% | 6,3% → 10,4% | 95% → 97% |

«Stesso mestiere»: solo le coppie in cui l'azienda cerca proprio il lavoro di quella persona.

### Quanto è colpa nostra e quanto della simulazione

Non tutte le coppie «giuste» sono ugualmente forti. Giusto vuol dire tra le 10 persone più affini su 100: se in una ricerca nessuno fa quel mestiere, entrano anche persone di un altro lavoro. Per ogni funzione abbiamo calcolato quanti forti avrebbe **a parità di forza**, cioè se le sue coppie fossero riconosciute quanto la media di quelle con lo stesso tipo di lavoro e la stessa affinità.

| Lavoro della persona | Coppie giuste per un altro mestiere | Affinità media | Attesi a pari forza | Riconosciuti prima | Differenza prima | Differenza dopo |
|---|---|---|---|---|---|---|
| Vendite e clienti | 31% | 60,8 | 6,1% | 3,3% | -2,9 | -2,1 |
| Produzione, logistica, cantiere | 19% | 62,6 | 6,2% | 4,0% | -2,3 | -1,8 |
| Tecnologia e dati | 28% | 61,0 | 6,6% | 10,3% | 3,7 | 2,6 |
| Amministrazione, finanza, legale | 31% | 61,6 | 7,2% | 15,3% | 8,1 | 6,0 |
| Marketing, comunicazione, prodotto | 37% | 58,5 | 5,2% | 4,6% | -0,5 | -0,5 |
| Risorse umane, formazione, cura | 35% | 60,7 | 7,0% | 4,6% | -2,4 | -1,4 |
| Negozio, ristorazione, accoglienza | 46% | 55,8 | 4,1% | 1,5% | -2,5 | -1,8 |

Semi dev. Differenza sotto zero: riconosciuti meno di quanto meritano. Sopra zero: più di quanto meritano.

- **Limite della simulazione: circa 3,1 punti su 13,8.** Per negozio e ristorazione il 46% delle coppie «giuste» riguarda un altro mestiere. Sono match deboli davvero, e lì non dire «forte» è corretto. Pesa anche la composizione: ci sono 7 persone e 9 ricerche per negozio e ristorazione, 14 e 11 per amministrazione.
- **Il resto, circa 10,7 punti, è del motore.** Prima riconosceva l'amministrazione più del doppio di quanto meritava, e negozio e ristorazione meno della metà.
- **Non dipende dal rumore che abbiamo inventato.** Abbiamo supposto che chi fa un lavoro manuale o di cura risponda con più incertezza alle scene d'ufficio, e tutte e 7 le persone di negozio e ristorazione sono in questo gruppo. Pensavamo che contasse. Senza quell'ipotesi il divario di prima è 14,1 punti, e con la stessa incertezza per tutti 15,0: non scende.
- **La prova più chiara è il voto.** A compatibilità da 88, per negozio e ristorazione era giusto il 95% dei profili, per l'amministrazione il 73%. Lo stesso numero voleva dire cose diverse.

### Dove si perdono

Motore di prima, semi dev, coppie giuste. Una coppia può fermarsi a più controlli.

| Lavoro della persona | Compatibilità sotto 88 | Lavoro non riconosciuto | Lavoro non riconosciuto anche se è lo stesso | Indispensabile non provato | Livello | Allarme | Confidenza sotto 75 |
|---|---|---|---|---|---|---|---|
| Vendite e clienti | 95% | 58% | 13% | 55% | 11% | 7% | 33% |
| Produzione, logistica, cantiere | 93% | 55% | 29% | 47% | 9% | 4% | 36% |
| Tecnologia e dati | 86% | 46% | 12% | 34% | 8% | 5% | 24% |
| Amministrazione, finanza, legale | 80% | 46% | 10% | 28% | 8% | 2% | 24% |
| Marketing, comunicazione, prodotto | 93% | 54% | 27% | 48% | 10% | 5% | 31% |
| Risorse umane, formazione, cura | 92% | 66% | 20% | 54% | 6% | 4% | 30% |
| Negozio, ristorazione, accoglienza | 97% | 73% | 37% | 51% | 10% | 6% | 35% |

Quanto spiega ogni parte del punteggio, tra Amministrazione, finanza, legale e Negozio, ristorazione, accoglienza (valori di Shapley, punti, semi dev):

| Parte | Prima | Dopo |
|---|---|---|
| Le sette dimensioni | 3,1 (22%) | 2,0 (19%) |
| Riconoscimento del mestiere | 3,5 (26%) | 3,3 (31%) |
| Livello della persona e livello richiesto | 0,2 (1%) | 0,1 (1%) |
| Indispensabili e allarmi | 1,1 (8%) | 1,0 (9%) |
| Confidenza, completezza compresa | 1,2 (9%) | 1,0 (9%) |
| Resto: come le parti si combinano | 4,7 (34%) | 3,2 (30%) |
| **Totale** | 13,8 | 10,6 |

Questa tabella comprende anche la parte dovuta alla simulazione: una coppia più debole ha dimensioni e mestiere più lontani.

### Le cause che abbiamo trovato

1. **Il metro cambiava con il profilo.** La formula guarda la forma del profilo. Con picchi netti, come Analisi e Metodo in amministrazione, la forma si riconosce anche da lontano. Con profili più equilibrati bastano poche risposte incerte per perderla.
2. **I titoli reali non venivano letti.** Su 143 titoli da annuncio, in tutte le funzioni, il motore ne riconosceva 46. Per negozio, ristorazione e accoglienza 7 su 31. Due errori curiosi: «Commessa abbigliamento» era letta come gestione di una commessa, «Governante ai piani» come intelligenza artificiale.
3. **Dodici lavori del catalogo non potevano uscire.** Sommelier, guida, restauratore e altri si mostrano solo come «ruolo in più», e il match non li vedeva. Per negozio e ristorazione erano 2 persone su 7, per amministrazione e vendite nessuna.
4. **Chi non trovava il suo lavoro poteva dire solo il campo.** Il mestiere vero esce tra i primi tre per metà delle persone di negozio e ristorazione, per tre su quattro nelle vendite.
5. **La correzione precedente ha peggiorato il divario** da 10,8 a 13,8 punti (dev). Provando una modifica alla volta: solo il livello 13,6, solo il campo 10,9, solo i titoli di coordinamento 10,8. Quindi quasi tutto viene dal livello. Sui semi holdout di allora da 9,9 a 12,9. Dava più forti a tutti, e ne guadagnava di più chi era già vicino alla soglia.

**Che cosa non è una causa.** Il livello, tra le funzioni, conta pochissimo. La confidenza pesa poco e segue le altre parti. Gli indispensabili fermano spesso vendite e produzione, ma chiedono proprio le dimensioni che l'azienda ha messo per prime: allentarli vorrebbe dire ignorare quello che ha chiesto. Non li abbiamo toccati.

### Che cosa abbiamo corretto, e perché vale per tutti

| Correzione | Regola generale |
|---|---|
| Stesso metro per ogni profilo cercato | Dipende solo dai sette numeri chiesti. Non conosce funzione, titolo o settore. Alza alcuni voti e ne abbassa altri: la media del catalogo resta ferma |
| Vocabolario dei titoli | Femminili, plurali e nomi da annuncio per tutte e sette le funzioni. Ogni ruolo del catalogo ora riconosce almeno il proprio nome: prima 12 non ci riuscivano |
| Tutti i ruoli del catalogo possono essere candidati | Un sommelier e una curatrice museale fanno un lavoro come gli altri |
| La persona può indicare il suo lavoro | Vale per ogni campo, è facoltativo, niente è già scelto. Resta un interesse, non un'esperienza controllata |
| Scene scritte per tutti | Il test delle persone parlava di posta, riunioni e file: ora le stesse situazioni esistono anche in negozio, in cucina, in reparto e in cantiere. Nel test aziende ogni scena deve reggere per tutti i mestieri della sua funzione. Le dimensioni misurate sono le stesse |

Nessuna quota, nessun punto in più e nessuna soglia diversa per funzione. **Soglie, pesi e indispensabili non sono cambiati**, e non sono cambiate la verità simulata e la definizione di «giusto».

**Le scene nuove non hanno effetto su questi numeri.** La simulazione suppone che chi fa un lavoro manuale risponda con più incertezza alle scene d'ufficio. Anche togliendola il divario non scende, quindi non diciamo che le scene nuove lo riducano. Le abbiamo cambiate perché chi fa quei lavori deve potersi riconoscere: se ci riusciamo lo diranno persone vere.

### Come abbiamo scelto, e il prezzo

Il criterio, scritto dopo i semi dev e prima di aprire l'holdout: precisione non sotto quella di prima, divari per età ed esperienza non sopra quelli di prima, nessuna funzione che perda più di 2 punti di precisione. Poi il divario tra funzioni più piccolo.

| Regole provate sui semi dev | Divario tra funzioni | Precisione | Copertura | Negozio e ristorazione |
|---|---|---|---|---|
| Prima | 13,8 | 81,5% | 39,5% | 1,5% |
| Solo i titoli | 13,8 | 82,2% | 39,1% | 1,5% |
| Solo lo stesso metro | 11,0 | 82,8% | 37,9% | 1,5% |
| Solo tutti i ruoli candidati | 13,5 | 81,4% | 39,5% | 1,9% |
| Solo la domanda sul lavoro preciso | 13,3 | 83,0% | 40,8% | 1,7% |
| Tutte, ma nessuno risponde alla domanda nuova | 10,7 | 83,7% | 37,2% | 1,7% |
| **Tutte (scelta)** | 10,6 | 85,9% | 38,7% | 1,9% |
| Tutte, più una correzione per i campi con pochi ruoli in catalogo | 11,0 | 85,7% | 41,8% | 2,1% |

- L'ultima riga è stata scartata per il criterio: più copertura, ma divario un po' più grande. È una scelta discutibile, perché a negozio e ristorazione darebbe qualcosa in più.
- Il metro è di 20 punti. Con 25 o 30 i risultati sui dev sono quasi uguali: non è un numero cercato apposta.
- Le righe intermedie vengono da prove fatte durante la scelta e non si rigenerano con questo documento.
- **Il divario si riduce soprattutto dall'alto.** Sui semi holdout l'amministrazione passa da 16,2% a 13,8%, la tecnologia da 10,8% a 8,2%: erano le due riconosciute più di quanto meritavano. Negozio e ristorazione da 1,0% a 1,6%.
- **Il motore dice «forte» meno spesso:** 0,80 volte per ricerca, ora 0,69. Quando lo dice sbaglia meno. I giusti riconosciuti passano da 6,7% a 6,0% sotto i 40 anni e da 6,1% a 5,7% da 40 in su (holdout): il divario per età si riduce, ma nessuno dei due gruppi ne riceve di più.
- **Una parte del guadagno è un'ipotesi.** Supponiamo che 6 persone su 10, tra chi indica il campo giusto, dicano anche il lavoro preciso. Se non lo fa nessuno, sui semi holdout: precisione 84,5%, copertura 38,2%, divario tra funzioni 12,1, per età 0,5.

### Che cosa resta

- **Il divario non è chiuso.** Restano 12,3 punti sui semi holdout, di cui circa 3,0 dipendono dalla forza dei match simulati.
- A compatibilità da 88 i profili giusti vanno dal 76% al 95% secondo la funzione, prima dal 72% al 90%. L'amministrazione resta la meno precisa.
- **Il catalogo ha pochi lavori di negozio e ristorazione:** sei, e nessuno è cameriere, barista o addetto alle vendite. Ora quei titoli si leggono, ma si collegano al lavoro più vicino. Aggiungere quei ruoli cambia i risultati del test delle persone: è una decisione da prendere a parte.
- **Il vocabolario non sarà mai completo.** Completato sulla prima lista di titoli, sulla seconda passava solo da 25 a 31 su 72. Poi abbiamo aggiunto anche quelli, quindi il 143 su 143 di oggi non è una verifica indipendente. Le liste le abbiamo scritte noi.
- Con 7 persone e 9 ricerche, i numeri di negozio e ristorazione oscillano molto.

## Il divario per età ed esperienza

Correzione del passo precedente, dal commit 7a2095d al commit 4ca35e2. I numeri di questa parte sono fermi a quel momento: holdout 3000-3029, «dopo» vuol dire prima della correzione tra funzioni. **I valori di oggi sono nella tabella in alto.**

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
| Confidenza sotto 75 | 29,1% | 29,8% | 29,3% | 29,2% |
| Livello lontano | 8,2% | 19,2% | 7,5% | 20,5% |
| Scatta un allarme | 4,4% | 4,8% | 4,5% | 4,6% |
| Arrivano almeno a «da valutare» | 43,0% | 35,7% | 43,2% | 35,6% |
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

- **La verità simulata è contro questa scelta.** L'abbiamo scritta noi, e toglie gli stessi punti a chi ha più esperienza e a chi ne ha meno. A parità di voto, infatti, ora chi ha più esperienza risulta giusto meno spesso (tabella qui sotto). Non l'abbiamo cambiata per migliorare i numeri. Se un gradino in più costasse la metà anche lì, sui semi dev la precisione sarebbe 82,9% prima e 82,2% dopo, il divario 3,9 e 2,3 punti. Quale delle due sia più vera lo dicono solo le persone vere.

Coppie davvero giuste a parità di voto, semi dev, prima → dopo:

| Voto | Meno esperienza | Livello giusto | Un gradino in più | Due o tre in più |
|---|---|---|---|---|
| da 88 | 82% → 82% | 81% → 81% | 80% → 76% | 74% → 70% |
| da 81 a 87 | 60% → 59% | 60% → 59% | 58% → 50% | 60% → 43% |
| da 74 a 80 | 37% → 36% | 42% → 41% | 42% → 34% | 34% → 24% |

### Che cosa restava

Sui semi holdout il divario per età è 0,8 punti, prima 3,0. Sui semi dev quello che restava si divide tra più cause, nessuna dominante: dimensioni, mestiere, il mezzo peso del livello. Il resto è negativo: a parità di ogni singola parte, da 40 anni in su le parti si combinano un po' meglio nella stessa persona. La parte che nasce dall'incertezza delle risposte non si corregge nel punteggio senza indovinare: serve chiedere di più a chi ha risposto con incertezza, a qualunque età.

## Calibrazione

Un numero alto deve voler dire «più spesso giusto». Semi holdout.

**Per compatibilità:**

| Fascia | Profili per ricerca | Davvero giusti, prima | Davvero giusti, dopo |
|---|---|---|---|
| da 88 | 1,02 | 79% | 83% |
| da 81 a 87 | 2,81 | 57% | 61% |
| da 74 a 80 | 4,71 | 37% | 39% |
| da 60 a 73 | 17,81 | 19% | 20% |
| fino a 59 | 73,64 | 3% | 3% |

**Per confidenza**, tra i profili con compatibilità da 74:

| Fascia | Profili per ricerca | Davvero giusti, prima | Davvero giusti, dopo |
|---|---|---|---|
| da 85 | 1,79 | 56% | 59% |
| da 75 a 84 | 3,97 | 49% | 51% |
| da 65 a 74 | 2,39 | 45% | 48% |
| fino a 64 | 0,39 | 41% | 43% |

La compatibilità è ordinata bene. La confidenza **distingue poco**: tra la fascia più alta e quella da 65 a 74 ci sono 11 punti. Una causa probabile: le persone simulate si contraddicono poco, quindi quello che la confidenza dovrebbe notare qui succede di rado. Non l'abbiamo verificato. Va tarata con persone vere.

Nessuno dei due numeri è una probabilità di successo.

## Tutti i gruppi

Prima → dopo. «Tra i primi 3», semi holdout: 1,00 è la media, tra parentesi quanto comparirebbe il gruppo se il match vedesse la verità simulata.

**Età** (il motore non la conosce):

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Meno di 27 anni | 22 | 0,80 → 0,82 (0,92) | 6,4% → 5,7% | 6,4% → 6,0% | 91% → 96% |
| 27-39 anni | 45 | 1,11 → 1,11 (1,18) | 6,6% → 5,7% | 6,9% → 6,0% | 80% → 84% |
| 40-49 anni | 21 | 0,98 → 0,96 (0,78) | 5,1% → 5,3% | 5,9% → 5,6% | 84% → 88% |
| 50 anni e oltre | 12 | 0,99 → 0,99 (0,86) | 5,3% → 4,7% | 6,4% → 6,1% | 73% → 79% |

**Esperienza:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Alle prime esperienze | 23 | 0,80 → 0,82 (0,91) | 6,5% → 5,7% | 6,4% → 6,1% | 91% → 96% |
| Con qualche anno di esperienza | 43 | 1,13 → 1,13 (1,21) | 6,6% → 5,7% | 6,9% → 6,0% | 80% → 84% |
| Senior, con molta autonomia | 22 | 0,99 → 0,98 (0,83) | 4,9% → 4,5% | 5,7% → 5,1% | 77% → 83% |
| Guida altre persone | 12 | 0,94 → 0,92 (0,72) | 5,8% → 6,2% | 6,9% → 7,0% | 84% → 87% |

**Funzione del lavoro della persona:**

| Gruppo | Persone | Tra i primi 3 (atteso) | Giusti riconosciuti, dev | Giusti riconosciuti, holdout | Precisione dei forti, holdout |
|---|---|---|---|---|---|
| Vendite e clienti | 7 | 1,04 → 1,07 (1,29) | 3,3% → 3,5% | 3,3% → 3,8% | 93% → 94% |
| Produzione, logistica, cantiere | 20 | 1,03 → 1,03 (1,07) | 4,0% → 3,9% | 5,0% → 4,7% | 80% → 84% |
| Tecnologia e dati | 14 | 1,05 → 1,03 (1,05) | 10,3% → 8,3% | 10,8% → 8,2% | 84% → 90% |
| Amministrazione, finanza, legale | 14 | 0,97 → 0,97 (0,81) | 15,3% → 12,5% | 16,2% → 13,8% | 74% → 78% |
| Marketing, comunicazione, prodotto | 21 | 1,01 → 1,05 (1,03) | 4,6% → 4,0% | 4,9% → 4,5% | 87% → 90% |
| Risorse umane, formazione, cura | 17 | 0,98 → 0,92 (0,94) | 4,6% → 4,8% | 4,5% → 4,7% | 88% → 92% |
| Negozio, ristorazione, accoglienza | 7 | 0,87 → 0,88 (0,86) | 1,5% → 1,9% | 1,0% → 1,6% | 95% → 97% |

- I gruppi piccoli (12 persone o meno) oscillano molto.
- Il divario tra funzioni ha una parte tutta sua, sopra.
- Genere, origine e disabilità non sono misurati: non possiamo dire che non ci siano effetti.

Per funzione cercata dall'azienda, semi holdout:

| Funzione | Ricerche | Precisione | Copertura | top3 |
|---|---|---|---|---|
| Vendite e clienti | 9 | 97% → 94% | 29% → 33% | 67% → 69% |
| Produzione, logistica, operazioni | 14 | 84% → 87% | 56% → 52% | 65% → 69% |
| Tecnologia e dati | 15 | 84% → 90% | 55% → 45% | 66% → 75% |
| Amministrazione, finanza, legale | 11 | 72% → 77% | 79% → 75% | 53% → 62% |
| Marketing, comunicazione, prodotto | 16 | 90% → 91% | 35% → 34% | 58% → 66% |
| Risorse umane, formazione, cura | 14 | 87% → 91% | 40% → 41% | 55% → 65% |
| Negozio, ristorazione, accoglienza | 9 | 100% → 100% | 9% → 16% | 70% → 78% |
| Un'altra funzione | 12 | 89% → 95% | 12% → 16% | 57% → 70% |

Per livello cercato, semi holdout:

| Livello | Ricerche | Precisione | Copertura | top3 |
|---|---|---|---|---|
| Alle prime esperienze | 20 | 85% → 90% | 51% → 50% | 52% → 63% |
| Con qualche anno di esperienza | 53 | 79% → 84% | 45% → 44% | 63% → 70% |
| Senior, con molta autonomia | 20 | 82% → 88% | 25% → 22% | 61% → 71% |
| Guida altre persone | 7 | 96% → 95% | 29% → 30% | 69% → 70% |

## La storia del motore

Gli stessi semi (2000-2029) per quattro versioni: prima del modello fiducia (64cba2b), con il modello fiducia (7a2095d), dopo la correzione su età ed esperienza (4ca35e2), adesso.

| Misura | Senza fiducia | Con fiducia | Età ed esperienza | Adesso |
|---|---|---|---|---|
| top1 | 24% | 35% | 35% | 40% |
| top3 | 48% | 60% | 61% | 68% |
| top10 | 80% | 85% | 87% | 91% |
| Precisione dei match forti | 63% | 83% | 82% | 87% |
| Copertura | 62% | 35% | 40% | 39% |

Se nessuno risponde alla domanda sul livello e alla conferma (10 prove, stessi semi): top3 51%, precisione 70%, copertura 10%. Con meno informazioni il motore si astiene di più.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e «verità» nascono dallo stesso modello a sette dimensioni che il match usa. Con persone vere i numeri saranno quasi certamente più bassi.
- **La conferma è un'ipotesi favorevole.** Supponiamo che 7 persone su 10 rispondano, che riconoscano quasi sempre il proprio lavoro e che, se non c'è, spesso lo cerchino nel campo. Il mestiere pesa anche nella verità simulata, quindi il vantaggio è in parte costruito da noi.
- **Il livello dichiarato può essere sbagliato.** Nella simulazione il 12% si mette un gradino sopra. Nella realtà non lo sappiamo.
- **Le 100 aziende sono le stesse in tutti i semi.** I semi holdout cambiano le risposte, non i titoli. Le regole sui titoli sono nate anche guardando questi: otto su 100 ora si collegano al lavoro giusto, prima no. Un test le prova su altri titoli, scritti però da noi.
- **L'interesse per un lavoro non è un sì al livello più basso.** Per questo il dubbio e la domanda restano nel report.
- **Le contraddizioni sono poche** nella simulazione: quanto debbano pesare è una scelta ragionata, non misurata.
- **Il settore** non è stato validato: per questo non entra nel voto.
- Competenze, titoli, abilitazioni, stipendio, sede e disponibilità non sono nel modello.
- Le soglie sono uguali per tutti i lavori. Per funzione la precisione cambia ancora.

## Validazione reale ancora necessaria

Prima di usare «match forte» con persone vere servono, con il loro consenso:

1. **Giudizio alla cieca.** Responsabili veri leggono profili anonimi senza voto e dicono chi inviterebbero. Si confronta con il motore. Indicativamente almeno 30 ricerche e 200 giudizi, per avere un primo ordine di grandezza.
2. **Conferma delle persone.** Quante rispondono, quante si ritrovano, quante correggono e su che cosa.
3. **Taratura.** Per ogni fascia di compatibilità e confidenza, quanti profili sono stati giudicati adatti. Se «forte» non arriva a 8 su 10, la soglia si alza o la parola si toglie.
4. **Bias con dati veri**, raccolti a parte, facoltativi e mai mostrati alle aziende. In particolare: chi ha più esperienza del richiesto viene invitato, accetta e resta? E chi lavora in negozio, in cucina o in reparto si riconosce nelle scene del test?
5. **Esito nel tempo.** Che cosa è successo dopo il colloquio e dopo sei mesi.

Fino ad allora il match resta una dimostrazione con profili simulati.

## Rifare i conti

- `node tests/matching/simulazione.mjs` riscrive documenti, dati e profili dimostrativi.
- `node tests/fiducia.test.mjs` controlla le regole, `node tests/matching.test.mjs` che i documenti siano aggiornati.
- `tests/matching/equita.mjs` misura e scompone i divari tra gruppi. `tests/matching/titoli-reali.mjs` contiene i titoli di prova.
- `tests/matching/confronto.mjs` misura i motori di prima e scrive `tests/matching/prima.json`.
