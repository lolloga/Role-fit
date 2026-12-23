# RoleFit — prova con 102 personas sintetiche

> **Avviso importante.** Queste non sono persone vere. Nomi, città e storie sono inventati e non contengono dati personali. Sono **personas simulate**: rispondono al test con il motore e i contenuti veri del repository, ma il loro comportamento (abbandoni, esitazioni, tempi, voti, frasi) è un'**ipotesi**, non una misura. I numeri "calcolati" (profili, ruoli, percentuali, mosse) escono dal codice; i numeri "ipotesi" servono a vedere dove il test è fragile e vanno confermati con utenti reali.

Generato da `tests/personas/personas-100.mjs` con seme 2026 (102 personas × 20 ripetizioni di Lampo con "Più precisione" × 6 ripetizioni del test a capitoli). Rieseguibile e deterministico: `node tests/personas/personas-100.mjs`.

## Sintesi per Lorenzo (italiano semplice)

**Cosa abbiamo fatto.** Abbiamo fatto provare RoleFit a 102 persone inventate (studenti, neolaureati, impiegati insoddisfatti, commerciali, creativi, tecnici, sanitari, educatori, artigiani, manager, genitori con poco tempo, over 50, chi usa poco il digitale, chi ha solo il telefono, chi non si fida dell'AI). Ognuna ha un ruolo vero o una direzione e fa il test come lo farebbe: con qualche dubbio, qualche risposta "per finire" e, in una parte dei casi, lasciando a metà. Le domande, i ruoli e le percentuali sono quelli veri del programma. **Non sono persone vere**: gli abbandoni, i tempi, i voti e le frasi sono ipotesi, non misure.

### Aggiornamento: le prime tre correzioni sono fatte, e rimisurate
- **Fatto:** il risultato mostra tre ruoli alla pari; ogni ruolo ha una fascia e le due dimensioni che lo spingono, la percentuale è un "circa"; "Più precisione" ha quattro scene nuove per distinguere mestieri simili.
- **I numeri non sono migliorati.** Lampo resta al 42% sul primo ruolo e 67% tra i tre; "Più precisione" resta al 47% e 73%; i capitoli sono identici. Il risultato ora è più onesto, non più preciso.
- **Le famiglie confuse restano da risolvere.** Con lo stesso metodo la famiglia tecnologia sale di poco (primo posto 36% → 43%), quella comunicazione no (59% → 57%), e Matteo peggiora (40% → 20% tra i tre). Se le persone vere si riconoscono nelle frasi nuove il guadagno può essere netto, ma questo lo dice solo una prova con persone vere.
- Tabella completa: sezione 2b.

- **Dal 23 dicembre c'è una domanda in più** per chi lavora già (il livello di oggi). Lampo passa in media da 20,4 a 21,2 mosse. I numeri di questa sintesi sono di prima: quelli aggiornati sono in `PERSONAS-100.md`, sezione 2, e cambiano di 1 o 2 punti.

### Cosa funziona
- **Lampo è davvero veloce:** circa 20 mosse, 2 minuti e un quarto stimati; nel nostro modello l'83% arriva al risultato, contro il 60% del test a capitoli (4 minuti e mezzo, 45 mosse).
- **Il ruolo giusto è quasi sempre "vicino":** tra i primi 10 c'è nel 93% dei casi con Lampo, 96% con "Più precisione", 100% con i capitoli. L'area di lavoro giusta compare tra i tre nell'89% dei casi.
- **"Più precisione" serve:** per 6 mosse in più (circa 35 secondi) il ruolo vero tra i primi tre passa dal 67% al 73%.
- **Nessun ruolo domina:** nessun ruolo esce troppo spesso al primo posto (il massimo è il 2,9%); nessuno dei 83 ruoli principali è irraggiungibile.
- **I tre ruoli sono vari:** solo nel 3% dei casi sono tutti della stessa area.
- **L'avviso "prendilo come una bozza" non scatta per errore:** compare nell'1% dei casi, cioè solo per chi risponde troppo in fretta o sempre uguale.

### Cosa rompe la fiducia
1. **Il primo ruolo è giusto solo 4 volte su 10 con Lampo** (42%; 47% con Più precisione; 62% con i capitoli). Prima la schermata lo chiamava "il ruolo più vicino a te"; ora presenta tre ruoli alla pari. **Corretto nei testi, il 42% resta.**
2. **Le percentuali sono quasi tutte uguali:** il primo e il terzo ruolo differiscono in media di 2,9 punti e la mediana del primo è 89%. In 67 casi su 102 si vede "89, 88, 86". **Ora ci sono fasce e dimensioni**, ma nel 60% dei risultati i tre ruoli hanno la stessa fascia.
3. **Alcune "famiglie" di ruoli si confondono:** sviluppatore ↔ cybersecurity ↔ data scientist ↔ AI engineer; social media manager ↔ copywriter ↔ UX designer; attuario ↔ analista finanziario; ingegnere progettista ↔ ingegnere di produzione.
4. **Lampo e capitoli sono d'accordo sul primo ruolo solo nel 35% dei casi.** Chi fa entrambi i test vede due risultati diversi: va spiegato che Lampo è un'anteprima (tre ruoli vicini) e i capitoli sono la lettura precisa.
5. **Le valutazioni estreme vengono "tirate" verso il centro:** chi ha Concretezza, Leadership o Metodo molto alti risulta più basso di 7-11 punti (Concretezza −11, Leadership −9, Metodo −7). Il test sembra dire "sei nella media" a chi non lo è.
6. **Il test a capitoli perde molte persone** (nel modello quasi 4 su 10), soprattutto sulle carte e sulle scene della giornata, e di più tra chi ha poco tempo o poca confidenza digitale.
7. **Chi fa un lavoro pratico, sanitario o di ospitalità risponde a scene da ufficio** (29 personas su 102): nel modello pesa poco, ma è la critica più prevedibile e anche la più facile da risolvere.
8. **13 personas su 102 hanno un ruolo "bonus"** (guida naturalistica, restauratore, curatore museale, sommelier...) che il test non può mai mettere tra i tre principali: compare solo nello slot "il ruolo che non ti aspetti".
9. **Richiesta dell'email dopo il risultato:** nel modello si ferma il 17% di chi ha appena visto il risultato, di più tra scettici verso l'AI e poco digitali. Resta l'ostacolo più concreto sul passo dopo il test, indipendente da Resend e dominio.

### Le 10 correzioni, in ordine
| # | Correzione | Perché (frequenza) | Gravità | Impatto atteso |
|---|---|---|---|---|
| 1 ✅ fatta | In Lampo non chiamarlo "il ruolo più vicino a te": mostrare **tre ruoli vicini** con pari peso e dire che è un'anteprima ("per scegliere tra questi tre, fai Più precisione o i capitoli") | Il primo ruolo è giusto solo nel 42% dei casi (tutti e 102) | Alta | Fiducia: il risultato non promette più di quello che sa; costo quasi nullo (solo testi) |
| 2 ✅ fatta (fasce e dimensioni) | Percentuali che distinguono: calibrare così che 1° e 3° differiscano di più, oppure mostrare **fasce** ("molto vicino / vicino / possibile") e le **due dimensioni** che spingono ogni ruolo | 67 su 102 con 1° e 3° entro 3 punti | Alta | Il risultato smette di sembrare gonfiato; ruoli più facili da confrontare |
| 3 ⚠️ fatta, senza miglioramento misurato | Separare le famiglie confuse: nelle mosse di "Più precisione" scegliere **prima** le mosse che distinguono i tre ruoli in lizza (programmare o difendere? scrivere testi o coordinare i canali? analizzare o prevedere?) | Sviluppatore 39% tra i 3, social media manager 32%, content strategist 29% | Alta | L'obiettivo (da 74% a oltre 80%) **non è raggiunto**: 73% con lo stesso metodo, 76% anche nell'ipotesi più favorevole |
| 4 | Mostrare il report (o almeno la sua anteprima) **prima** dell'email e chiedere l'email per salvarlo e ritrovarlo, non per vederlo | Nel modello si ferma il 17% di chi ha il risultato; fino al 40% tra scettici e poco digitali | Alta | Più persone leggono il report; meno "furto di contatti" percepito |
| 5 | Test a capitoli in due tempi: "Fai una pausa e riprendi" già dopo il capitolo 2, con riepilogo parziale; e proporlo solo dopo Lampo | 60% arriva in fondo (modello); 46 personas su 102 sotto il 60% | Media | Più persone completano la lettura precisa, senza accorciare il test |
| 6 | Aggiungere 3-4 scene e carte **non da ufficio** (cantiere, cucina, corsia, officina, aula) e sceglierle in base ai settori scelti | 29 personas su 102 con mestieri pratici | Media | Chi fa un lavoro pratico si riconosce; meno "è un test per chi lavora in ufficio" |
| 7 | Correggere la tendenza al centro su Concretezza, Leadership e Metodo (meno prudenza quando le risposte sono coerenti, più mosse sui tratti già estremi) | Alti: −11 punti Concretezza, −9 Leadership, −7 Metodo | Media | Profili più netti; meno "sei nella media" |
| 8 | Usare **l'aspirazione** ("hai già in mente un ruolo?") nel risultato: se scrive un ruolo, mostrare quanto è vicino e dove sta rispetto ai tre | Domanda già posta, oggi usata solo nel report; avvocati, europrogettisti, medici, consulenti sotto-rappresentati | Media | Chi ha già un'idea vede subito il confronto; meno "il mio ruolo non c'è" |
| 9 | Dare spazio ai ruoli "bonus": allargarne la libreria o farne comparire fino a due, spiegando che sono meno comuni | 13 su 102 | Media | Chi fa mestieri insoliti vede almeno una riga che lo riguarda |
| 10 | Cursore alternativo per chi è poco digitale (cinque pulsanti "molto A … molto B") e testo più grande; **e una prova con 8 persone vere** su telefono per confermare tutto questo | 14 personas con confidenza digitale bassa; 13 over 50 | Media | Meno esitazione su cursori; soprattutto, dati veri al posto delle ipotesi |

### Cosa fare prima, senza dominio né Resend
1. **Correzioni 1, 2 e 3:** fatte (vedi sopra).
2. **Le scene nuove con persone vere (3):** bastano uno sviluppatore, un analista di dati, un social media manager e un copywriter: si riconoscono nella frase giusta?
3. **Percorso dopo il test (4, 8):** il report prima dell'email, e l'aspirazione mostrata nel risultato. Non richiede servizi di posta nuovi.
4. **Contenuti (6, 9):** scene non da ufficio e qualche ruolo in più. Si possono scrivere in parallelo.
5. **Prova vera (10):** 8 persone, telefono, 15 minuti l'una, con questo documento come scaletta. Servono per sostituire le ipotesi con misure, in particolare su abbandoni, email e fiducia.

### Cosa NON possiamo dire con questa prova
- Non sappiamo quanti abbandonano davvero, né dove: le percentuali di abbandono sono ipotesi, scelte in modo ragionevole e dichiarate nel file.
- Il report scritto dall'AI non è stato letto da nessuno: sul report abbiamo solo ipotesi (generico/utile) e frasi di esempio.
- Le personas rispondono "come il loro ruolo": una persona vera può rispondere in modo meno tipico, quindi i numeri di precisione sono probabilmente un po' ottimistici.
- Il test a capitoli appare più preciso soprattutto perché ha più domande; il confronto non dice che sia sempre necessario.

### Cinque personas da provare in anteprima (per Max)
Link: https://deploy-preview-57--gorgeous-moonbeam-58c136.netlify.app/test-lampo.html (e `/test-v2.html` per i capitoli). Per riprodurle: rispondere come farebbe la persona, scegliendo il settore, il momento e gli studi indicati. I risultati "attesi" sono quelli calcolati dal motore con 20 ripetizioni; una sola prova a mano può uscire un po' diversa.

| Persona | Chi è | Come risponde | Cosa osservare |
|---|---|---|---|
| **1. Giulia Ferri**, 21, Torino | Studentessa di lettere, solo telefono, molto digitale. Direzione: copywriter | Molto creativa (92), molto poco concreta (8) e poco leader (15). Sì a scrivere, creare, inventare; no a gestire budget, squadre e procedure. Studio: umanistico; settori: media, arte; momento: sto ancora studiando | Dovrebbe uscire Copywriter tra i primi tre (95%) e spesso al primo (80%). È il caso "facile": serve a vedere come suona un risultato giusto, e se la lista dei 13 settori da telefono stanca |
| **2. Matteo Greco**, 20, Catania | Studente di ingegneria informatica. Direzione: sviluppatore software | Analitico (73), metodico (70), curioso (70), poco relazionale (29), poco leader (16). Settore tecnologia; studio scientifico | Con Lampo esce spesso Cybersecurity o Data Scientist e Sviluppatore software solo nel 39% dei casi tra i tre. Con "Più precisione" il modello lo dà al 20% (prima 40%), con i capitoli al 17%. **Da provare:** se escono due ruoli tecnici, il pulsante dice "Più precisione tra ruoli simili". Scegliendo "Costruire la parte che manca, riga dopo riga", Sviluppatore software sale? |
| **3. Beatrice Rossi**, 30, Milano | Social media manager in agenzia, solo telefono. Direzione: social media manager | Creativa (83), curiosa (60), relazionale (56), poco concreta (31). Settori media e comunicazione; studio umanistico | Il ruolo vero esce tra i tre solo nel 32% dei casi con Lampo (45% con Più precisione, come prima); al suo posto Copywriter, UX designer. **Da provare:** nelle scene nuove le frasi scrivere / seguire i canali / pianificare / disegnare si distinguono bene? |
| **4. Nicola De Luca**, 52, Bari | Contabile da 25 anni, poco digitale, scettico verso l'AI, usa il computer. Direzione: impiegato amministrativo e contabile | Metodico al massimo (95), analitico (61), poco creativo (14), poco relazionale (23), poco curioso (28). Settore finanza; studio economico; momento: lavoro da anni ma qualcosa non torna | Cursori e trascinamento; il testo "il report lo scrive un'AI"; l'email prima del report. Nel modello è tra chi lascia più spesso (80% arriva in fondo a Lampo, 33% ai capitoli). Il ruolo esce tra i tre nel 50% dei casi |
| **5. Giorgio Piras**, 55, Sassari | Elettricista autonomo, solo telefono, poco digitale, poca pazienza. Direzione: elettricista (o coordinatore) | Molto concreto (94), metodico (70), analitico (67), poco creativo (23), poco relazionale (36). Settori industria ed edilizia; nessun percorso formale; momento: lavoro da anni | Le scene di ufficio (posta, riunione) vanno immaginate: chiedere a Max se si riconosce. Responsabile qualità e Specialista di logistica al posto di Elettricista: il test porta fuori dal mestiere pratico, verso il coordinamento |

Ogni persona ha una scheda completa più sotto, con i ruoli calcolati, le impressioni simulate e la frase.

## 1. Come è fatta la prova

**Cosa è calcolato dal codice del repository**
- le domande, le scene, i duelli e i cursori veri (anche l'ordine adattivo di Lampo e le 6 mosse di "Più precisione");
- il profilo sulle 7 dimensioni, i tre ruoli, le percentuali, la fiducia per dimensione, gli avvisi di qualità;
- il numero di mosse e un tempo stimato dal motore.

**Cosa è ipotesi (parametri nel file, non misurati)**
- quanto sbaglia o esita chi ha meno confidenza digitale o meno pazienza;
- dove e quanto si abbandona; quanti toccano "Più precisione"; quanti si fermano davanti all'email;
- i voti di riconoscimento e utilità e le frasi: scelti da regole sui risultati calcolati e sulla situazione della persona.

Ogni persona ha un **ruolo vero o direzione** preso dalla libreria dei 95 ruoli, e **7 tratti** (profilo del ruolo + scarto personale + variazione individuale). Risponde in modo coerente ma non perfetto: rumore sulle risposte, "forse" in più, cursori meno decisi, e, per chi ha poca pazienza, risposte "per finire" nella seconda metà. Quindi l'accuratezza qui è quella del motore **su persone che somigliano al ruolo che dichiarano**: nella realtà chi dice di fare il commercialista può rispondere in modo meno tipico.

Il test a capitoli è stato simulato per tutte le personas; 90 (quelle con pazienza ≥ 3) sono il sottoinsieme che "lo farebbe davvero" e su cui si legge il completamento. Le percentuali di precisione si calcolano su chi arriva al risultato.

## 2. Numeri chiave

|  | Lampo | Lampo + Più precisione | Test a capitoli |
| --- | --- | --- | --- |
| Arriva al risultato (ipotesi) | 82% | — | 61% (sottoinsieme paziente: 63%) |
| Mosse (calcolato) | 21.2 | 21.2 + 6.0 | 45.8 |
| Tempo stimato a testa, in minuti (calcolato × ipotesi) | 2.2 | 2.9 | 4.4 |
| Ruolo vero al 1° posto (89 personas) | 42% | 47% | 60% |
| Ruolo vero tra i primi 3 | 67% | 73% | 86% |
| Ruolo vero tra i primi 10 | 93% | 96% | 100% |
| Almeno un ruolo della stessa area nei primi 3 | 89% | 91% | 97% |
| Profilo ricostruito (correlazione media con i tratti veri) | 0.86 | 0.89 | 0.94 |

- Arrivano alla richiesta dell'email e la superano: **68%** di chi inizia Lampo (ipotesi: 17% di chi vede il risultato si ferma lì).
- Usano "Più precisione": 35% di chi arriva al risultato (ipotesi); 3% di loro la lascia a metà.
- Stesso 1° ruolo tra Lampo e capitoli, nella stessa persona: **35%**; almeno 2 ruoli su 3 uguali: 41%.
- Percentuale del primo ruolo: mediana 89%; scarto medio tra 1° e 3° ruolo: **2.9 punti**. Risultati con i tre ruoli tutti della stessa area: 3%.
- Profili con avviso "prendilo come una bozza": 1% di chi arriva al risultato.

**Personas con un ruolo "bonus"** (13): il motore non può metterle tra i tre ruoli principali (solo nello slot "il ruolo che non ti aspetti"). Per loro si guarda se compare un ruolo "vicino" (i 3 più simili tra i ruoli principali): Lampo 77%, con Più precisione 80%, capitoli 92%; il loro vero ruolo esce nello slot bonus nel 83% dei casi.

## 2b. Prima e dopo le tre correzioni

"Prima" = commit `f96e264` (numeri salvati in `tests/personas/baseline-prima.json`). "Dopo" = codice attuale. Stesso seme, stesse personas, stesso metodo: si risponde in base al profilo, mai in base al nome del ruolo.

| Misura (89 personas con ruolo principale) | Prima | Dopo | Differenza (punti) |
| --- | --- | --- | --- |
| Lampo: ruolo vero al 1° posto | 41.7% | 42.0% | +0.3 |
| Lampo: tra i 3 | 66.9% | 67.1% | +0.2 |
| Lampo: tra i 10 | 93.2% | 93.4% | +0.2 |
| Lampo + Più precisione: 1° posto | 46.9% | 46.7% | -0.2 |
| Lampo + Più precisione: tra i 3 | 73.5% | 73.5% | -0.1 |
| Lampo + Più precisione: tra i 10 | 95.5% | 95.6% | +0.1 |
| Capitoli: 1° posto | 62.0% | 60.1% | -1.9 |
| Capitoli: tra i 3 | 86.2% | 85.7% | -0.5 |
| Capitoli: tra i 10 | 99.7% | 99.6% | -0.1 |
| Stesso 1° ruolo tra Lampo e capitoli | 35.3% | 35.3% | 0 |
| Distanza media tra la % del 1° e del 3° ruolo (punti) | 2.9 | 2.9 | 0.0 |

**In breve: i numeri generali non si sono spostati.** Le correzioni 1 (tre ruoli alla pari) e 2 (fasce e dimensioni) cambiano come si legge il risultato, non il calcolo: le percentuali restano vicine come prima. La correzione 3 agisce solo in "Più precisione" e, con lo stesso metodo, le differenze sono dell'ordine di un punto, cioè rumore della simulazione.

### Correzione 2: come si leggono i tre ruoli di Lampo

|  | Molto vicino | Vicino | Possibile |
| --- | --- | --- | --- |
| 1° ruolo | 81% | 15% | 4% |
| 2° ruolo | 64% | 28% | 8% |
| 3° ruolo | 49% | 36% | 16% |

Tutti e tre i ruoli sono nella stessa fascia nel **60%** dei risultati: lì la fascia non distingue, e dice la verità (sono alla pari). A distinguerli sono le due dimensioni e la descrizione.

### Correzione 3: le famiglie che si confondevano

Le nuove scene chiedono che lavoro si preferisce fare ogni giorno. Quanto aiutino dipende da una cosa che la simulazione **non può sapere**: se le persone vere si riconoscono nella frase giusta. Quindi, oltre alla misura ufficiale, tre prove: risposte a caso, giuste una volta su due, giuste quasi sempre (40-85% secondo la persona). Le ultime due sono in parte circolari, perché le frasi le abbiamo scritte noi pensando a quei ruoli: **mostrano quanto si può guadagnare al massimo, non quanto si guadagna**.

"Più precisione", ruolo vero al 1° posto / tra i 3:

| Gruppo | Personas | Prima | Dopo, stesso metodo | Prova: a caso | Prova: giuste 1 su 2 | Prova: giuste quasi sempre |
| --- | --- | --- | --- | --- | --- | --- |
| Tecnologia e dati | 10 | 36% / 71% | 43% / 73% | 34% / 70% | 54% / 82% | 61% / 86% |
| Comunicazione e contenuti | 10 | 59% / 76% | 57% / 75% | 55% / 75% | 64% / 82% | 67% / 83% |
| Tutti gli altri ruoli | 69 | 47% / 74% | 46% / 73% | 46% / 73% | 46% / 73% | 46% / 73% |
| Tutte le personas | 89 | 47% / 74% | 47% / 73% | 46% / 73% | 49% / 75% | 50% / 76% |

Le persone indicate nel brief (20 prove a testa: differenze sotto i 15-20 punti possono essere caso):

| Persona | Ruolo vero | Prima | Dopo, stesso metodo | Prova: a caso | Prova: giuste 1 su 2 | Prova: giuste quasi sempre |
| --- | --- | --- | --- | --- | --- | --- |
| Matteo Greco | Sviluppatore software | 10% / 40% | 5% / 20% | 30% / 55% | 60% / 75% | 75% / 85% |
| Beatrice Rossi | Social media manager | 30% / 45% | 25% / 45% | 45% / 65% | 55% / 85% | 55% / 90% |
| Noemi Barone | Content strategist | 15% / 30% | 15% / 30% | 10% / 25% | 10% / 35% | 10% / 35% |
| Giulia Ferri | Copywriter | 90% / 95% | 100% / 100% | 85% / 100% | 95% / 100% | 95% / 100% |

Senza "Più precisione" per loro non cambia nulla (Lampo, tra i 3): Matteo Greco 39% → 39%, Beatrice Rossi 32% → 32%, Noemi Barone 29% → 31%, Giulia Ferri 95% → 95%.

**Scelta del peso.** La prima versione dava +4 / −1,5 punti e collegava le frasi alle dimensioni sbagliate (scrivere codice = Concretezza): con lo stesso metodo peggiorava i risultati. Ora le scene non toccano le 7 dimensioni e il peso è +2 / −0,7: il valore è stato scelto provandone quattro su queste stesse personas, perché è quello che non peggiora la misura ufficiale. Va confermato con persone vere.

### Abbandoni per passaggio (ipotesi di comportamento)

| Passaggio | Lampo: lascia qui (% di chi inizia) | Capitoli: lascia qui (% di chi inizia) |
| --- | --- | --- |
| cursori | 4.5% | 0.0% |
| prologo (nome, momento, settori) | 3.4% | 3.3% |
| ultime domande (studi, ruolo in mente) | 3.2% | 4.4% |
| scene della giornata | 2.8% | 12.3% |
| duelli (A o B) | 2.5% | 1.8% |
| carte (sì/no) | 1.1% | 12.7% |
| altro | 0.2% | 0.3% |
| racconto libero (scrivere/parlare) | 0.0% | 4.6% |

Dove si lascia Lampo, per fascia di mosse: mosse 1-4 (prologo): 21% degli abbandoni; mosse 5-10: 26% degli abbandoni; mosse 11-16: 23% degli abbandoni; mosse 17 e oltre: 29% degli abbandoni.

### Dimensioni: dove il test sbaglia di più

Errore medio in punti (0-100) tra tratto vero e tratto misurato, e distorsione: media dell'errore con segno per chi ha il tratto alto (≥65) o basso (≤35) — un numero negativo per i "alti" significa che il test li abbassa verso il centro.

| Dimensione | Varietà vera (dev. standard) | Errore Lampo | Errore + precisione | Errore capitoli | Alti: scarto Lampo | Bassi: scarto Lampo |
| --- | --- | --- | --- | --- | --- | --- |
| Concretezza | 23.5 | 10.6 | 9.5 | 9.2 | -11.2 (n=25) | 10.7 (n=36) |
| Creatività | 21.8 | 9.9 | 9.0 | 7.3 | -7.8 (n=27) | 9.2 (n=33) |
| Metodo | 14.5 | 9.9 | 9.1 | 6.6 | -7.3 (n=65) | 5.7 (n=2) |
| Curiosità | 16.8 | 9.1 | 8.5 | 7.3 | -7.9 (n=38) | 7.3 (n=10) |
| Leadership | 17.9 | 9.0 | 8.4 | 8.0 | -8.7 (n=20) | 6.3 (n=25) |
| Relazione | 21.5 | 9.0 | 8.1 | 6.8 | -7.3 (n=48) | 5.2 (n=17) |
| Analisi | 18.4 | 8.7 | 7.9 | 7.1 | -5.0 (n=45) | 5.9 (n=11) |

La dimensione misurata peggio da Lampo è **Concretezza** (errore medio 10.6 punti). In tutte le dimensioni i valori estremi vengono "tirati verso il centro" (effetto della prudenza del motore con poche risposte).

## 3. Bias: chi viene letto meglio e chi peggio

Attenzione: per età, confidenza digitale e pazienza una parte della differenza è **costruita dalle ipotesi** (chi ha meno confidenza risponde con più rumore). Serve a misurare quanto il test regge, non a dire come sono davvero queste persone. Il gruppo per **area del ruolo** invece dipende solo da motore e libreria ruoli.

| Gruppo | n | Arriva al risultato (Lampo) | Arriva in fondo (capitoli) | Ruolo vero tra i 3: Lampo | + Più precisione | Capitoli | Minuti Lampo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| digitale: alta (4-5) | 70 | 84% | 64% | 67% | 73% | 84% | 2.0 |
| digitale: bassa (1-2) | 14 | 79% | 40% | 65% | 77% | 91% | 2.9 |
| digitale: media (3) | 18 | 78% | 65% | 68% | 72% | 88% | 2.5 |
| dispositivo: solo computer | 27 | 85% | 62% | 66% | 72% | 88% | 2.4 |
| dispositivo: solo telefono | 43 | 79% | 57% | 67% | 75% | 91% | 2.2 |
| dispositivo: telefono e computer | 32 | 84% | 64% | 68% | 74% | 78% | 2.1 |
| età: 25-34 | 37 | 83% | 62% | 68% | 76% | 88% | 2.1 |
| età: 35-49 | 37 | 82% | 62% | 66% | 74% | 83% | 2.3 |
| età: 50 e più | 13 | 80% | 49% | 66% | 73% | 97% | 2.9 |
| età: sotto i 25 | 15 | 83% | 63% | 68% | 66% | 74% | 2.0 |
| fase: cerca conferma | 27 | 82% | 60% | 64% | 73% | 87% | 2.3 |
| fase: lavora da anni, qualcosa non torna | 17 | 83% | 53% | 68% | 76% | 95% | 2.8 |
| fase: lavora, dubbioso | 28 | 82% | 63% | 68% | 75% | 84% | 2.1 |
| fase: neolaureato | 14 | 82% | 58% | 69% | 73% | 87% | 2.0 |
| fase: studia | 9 | 84% | 74% | 76% | 70% | 79% | 2.0 |
| fase: vuole cambiare | 7 | 80% | 60% | 65% | 67% | 70% | 2.2 |
| pazienza: media (3) | 60 | 81% | 60% | 68% | 74% | 83% | 2.3 |
| pazienza: molta (4-5) | 30 | 87% | 69% | 68% | 75% | 90% | 2.0 |
| pazienza: poca (1-2) | 12 | 75% | 44% | 62% | 70% | 89% | 2.5 |
| scettico verso l'AI: no | 93 | 82% | 61% | 67% | 73% | 85% | 2.2 |
| scettico verso l'AI: sì | 9 | 83% | 52% | 69% | 74% | 90% | 2.7 |

### Per area di lavoro del ruolo vero (solo ruoli principali)

| Area | n | Primo posto | Tra i 3 | Tra i 10 | Tra i 3 + precisione | Tra i 3 capitoli | Stessa area tra i 3 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dati e finanza | 14 | 29% | 57% | 97% | 65% | 76% | 91% |
| tecnologia | 7 | 34% | 63% | 95% | 63% | 70% | 94% |
| prodotto e design | 4 | 61% | 91% | 99% | 91% | 100% | 99% |
| comunicazione e marketing | 11 | 47% | 70% | 96% | 78% | 87% | 89% |
| vendite | 6 | 48% | 74% | 96% | 77% | 73% | 91% |
| consulenza e organizzazione | 7 | 38% | 67% | 83% | 71% | 89% | 75% |
| persone, educazione, salute | 19 | 48% | 72% | 94% | 78% | 93% | 91% |
| tecnica e manuale | 11 | 37% | 60% | 94% | 72% | 83% | 94% |
| istituzioni e cultura | 6 | 48% | 62% | 84% | 68% | 96% | 77% |
| ospitalità | 4 | 47% | 71% | 91% | 80% | 100% | 71% |

## 4. Ruoli sovra e sottorappresentati

Su 2040 esecuzioni di Lampo i cinque ruoli che escono più spesso al primo posto sono: Data Analyst (2.9%, attesa 1.0%); Educatore (2.7%, attesa 2.0%); Giornalista (2.5%, attesa 1.0%); Software tester (QA) (2.4%, attesa 1.0%); Copywriter (2.2%, attesa 1.0%).

**Escono troppo** (primo posto oltre 2,5 volte l'atteso e almeno il 3%):

Nessuno supera la soglia.

**Non escono mai tra i 3** in nessuna esecuzione, pur essendo nella libreria (0): —.

**Ruoli sotto-rappresentati**: ruoli che hanno personas, ma compaiono tra i primi tre meno della metà di quanto "dovrebbero":

| Ruolo | Personas | Tra i 3 (quota delle esecuzioni) | Atteso |
| --- | --- | --- | --- |
| Medico | 1 | 0.7% | 2.9% |
| Consulente di management | 1 | 1.2% | 2.9% |
| Avvocato | 2 | 2.2% | 5.9% |
| Europrogettista | 2 | 2.3% | 5.9% |

**Confusioni più frequenti** (ruolo vero → ruolo messo al primo posto, in media per ripetizione, sulle personas interessate):

| Ruolo vero → primo ruolo mostrato | Quota delle esecuzioni |
| --- | --- |
| Data Scientist → AI engineer | 0.65 |
| Social media manager → Copywriter | 0.55 |
| Operations manager → Geometra e tecnico di cantiere | 0.50 |
| Analista finanziario → Data Analyst | 0.45 |
| Data Scientist → Esperto di cybersecurity | 0.45 |
| Cloud e DevOps engineer → Software tester (QA) | 0.45 |
| Fisioterapista → Assistente sociale | 0.45 |
| Attuario → Analista finanziario | 0.45 |
| Ingegnere progettista → Ingegnere di produzione | 0.40 |
| Sviluppatore software → Esperto di cybersecurity | 0.35 |
| Nutrizionista → Assistente sociale | 0.35 |
| Avvocato → Consulente finanziario | 0.35 |

**Personas con ruolo bonus:**

| Persona | Ruolo | Compare nello slot "ruolo che non ti aspetti" | Un ruolo vicino tra i 3 | Area giusta tra i 3 |
| --- | --- | --- | --- | --- |
| Irene Costa | Analista territoriale (GIS) | 100% | 70% | 65% |
| Alice Serra | Curatore museale | 80% | 70% | 0% |
| Anna Caruso | Mediatore culturale e interprete | 90% | 50% | 90% |
| Alessio Neri | Perito assicurativo | 90% | 40% | 25% |
| Pietro Sanna | Restauratore | 55% | 75% | 100% |
| Samuele Parisi | Pilota di droni per rilievi | 75% | 95% | 100% |
| Debora Silvestri | Guida naturalistica | 95% | 100% | 30% |
| Ginevra Mazza | Curatore museale | 65% | 80% | 0% |
| Aurora Gallo | Divulgatore scientifico | 90% | 90% | 100% |
| Gaia Marino | Organizzatore di festival | 90% | 75% | 0% |
| Kevin Bassi | Sommelier | 45% | 75% | 10% |
| Tobia Pinna | Game designer | 100% | 100% | 45% |
| Yasmin Haddad | Mediatore culturale e interprete | 100% | 85% | 85% |

**Personas il cui ruolo non esce quasi mai tra i tre (meno del 40% delle ripetizioni)** — 10:

| Persona | Ruolo | Lampo top 3 | Lampo top 10 | + precisione top 3 | Capitoli top 3 |
| --- | --- | --- | --- | --- | --- |
| Matteo Greco | Sviluppatore software | 39% | 94% | 20% | 17% |
| Beatrice Rossi | Social media manager | 32% | 100% | 45% | 67% |
| Gianluca Ferrara | Avvocato | 38% | 75% | 55% | 100% |
| Rebecca Silvestri | Account manager | 39% | 89% | 45% | 20% |
| Lucrezia Bianco | Risk analyst | 13% | 100% | 30% | 50% |
| Noemi Barone | Content strategist | 31% | 81% | 30% | 75% |
| Valerio Donati | Consulente di sostenibilità (ESG) | 26% | 47% | 25% | 25% |
| Marina Pace | Travel designer | 25% | 81% | 50% | 100% |
| Piero Valenti | Attuario | 28% | 100% | 60% | 100% |
| Sabrina Testi | Business Analyst | 28% | 78% | 30% | 67% |

## 5. Problemi trovati, in ordine di priorità

"Frequenza" = quante delle 102 personas sono toccate dal problema. Quelli segnati "calcolato" escono dal motore; quelli "ipotesi" dipendono dal comportamento ipotizzato.

| # | Area | Problema | Frequenza | Tipo di evidenza | Nota |
| --- | --- | --- | --- | --- | --- |
| P1 | Risultato | Ruolo vero non tra i tre (ma tra i dieci) | 13 su 89 | calcolato | Il test ci va vicino ma il ruolo giusto sta al 4°-10° posto. |
| P2 | Risultato | Ruolo vero fuori dai primi dieci | 1 su 89 | calcolato | Il test non intercetta il ruolo. |
| P3 | Risultato | I tre ruoli sono tutti della stessa area (poca varietà) | 0 su 102 | calcolato | Chi esce con tre ruoli simili non vede alternative. |
| P4 | Risultato | Percentuali del 1° e 3° ruolo vicinissime (≤3 punti) | 66 su 102 | calcolato | Le percentuali non aiutano a distinguere un ruolo dall'altro. |
| P5 | Lampo | Profilo segnalato "da prendere come bozza" (risposte troppo veloci o uniformi) | 0 su 102 | calcolato (con ipotesi sul comportamento) | Chi risponde in fretta riceve un avviso: va spiegato meglio. |
| P6 | Lampo | Abbandono alto (meno del 70% arriva al risultato) | 8 su 102 | ipotesi di comportamento | Concentrato tra chi ha poca pazienza e poca confidenza digitale. |
| P7 | Capitoli | Test a capitoli: meno del 60% arriva in fondo | 43 su 102 | ipotesi di comportamento | Il test lungo perde molte persone, specie con poco tempo. |
| P8 | Email / report | Probabile rinuncia davanti alla richiesta dell'email (≥30%) | 9 su 102 | ipotesi di comportamento | Scettici verso l'AI, poca confidenza digitale e poca pazienza. |
| P9 | Contenuti | Mestieri pratici/sanitari/ospitalità: scene da ufficio | 29 su 102 | ipotesi (rumore aggiuntivo) + calcolato | Per costruzione rispondono con più incertezza alle scene d'ufficio. |
| P10 | Risultato | Ruolo vero tra quelli "bonus": mai tra i tre principali | 13 su 102 | calcolato | Il test non può suggerirli come primi tre per costruzione; esce al più nello slot "il ruolo che non ti aspetti". |
| P11 | Lampo | Più di 3 minuti e mezzo stimati | 0 su 102 | calcolato × ipotesi | Per chi ha meno confidenza digitale il "lampo" non è lampo. |
| P12 | Dimensioni | Leadership sottostimata in chi la ha alta (≥65) | 12 su 20 | calcolato | Il test "tira verso il centro" i valori alti. |

## 6. Le 102 personas: profilo ed esito sintetico

Colonne: **Lampo ✓** = quota di ripetizioni in cui arriva al risultato (ipotesi); **T1/T3/T10** = il ruolo vero è 1°, tra i 3, tra i 10 (calcolato; per i ruoli "bonus" si contano i ruoli vicini); **+P T3** = tra i 3 dopo "Più precisione"; **Cap T3** = test a capitoli; **Min** = minuti stimati per Lampo; **Voto R/U** = riconoscimento e utilità da 1 a 5 (stima di regole, non voto di utenti veri); **Lascia a** = passaggio dove lascia più spesso.

| # | Nome | Età | Città | Etichette | Ruolo vero / direzione | Lampo ✓ | T1 | T3 | T10 | +P T3 | Cap T3 | Min | Voto R/U | Lascia a |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Giulia Ferri | 21 | Torino | stu creat mob | Copywriter | 100% | 80% | 95% | 100% | 100% | 100% | 1.7 | 4/5 | — |
| 2 | Matteo Greco | 20 | Catania | stu tec | Sviluppatore software | 90% | 17% | 39% | 94% | 20% | 17% | 1.9 | 3/4 | prologo (nome, momento, settori) |
| 3 | Sofia Moretti | 19 | Bologna | stu mob san | Psicologo | 65% | 69% | 100% | 100% | 95% | 100% | 2.1 | 4/5 | prologo (nome, momento, settori) |
| 4 | Davide Rinaldi | 23 | Padova | neo | Analista finanziario | 75% | 13% | 53% | 100% | 45% | 33% | 2.1 | 3/4 | scene della giornata |
| 5 | Chiara Bellini | 26 | Milano | neo creat mob | Graphic e UI designer | 85% | 65% | 100% | 100% | 100% | 100% | 1.7 | 4/5 | prologo (nome, momento, settori) |
| 6 | Luca Fontana | 24 | Verona | neo mob | Funzionario pubblico | 70% | 36% | 57% | 93% | 70% | 100% | 2.4 | 3/4 | scene della giornata |
| 7 | Elena Conti | 28 | Roma | insod | Compliance officer | 80% | 69% | 94% | 100% | 100% | 100% | 2.2 | 4/4 | duelli (A o B) |
| 8 | Andrea Barbieri | 33 | Brescia | insod desk | HR generalist | 85% | 65% | 71% | 100% | 85% | 100% | 2.4 | 4/4 | cursori |
| 9 | Marta Esposito | 31 | Napoli | comm | Marketing specialist | 75% | 33% | 67% | 100% | 80% | 80% | 2.2 | 3/3 | cursori |
| 10 | Simone Galli | 38 | Firenze | comm mob cambio | Ricercatore di mercato | 85% | 18% | 53% | 82% | 50% | 50% | 2.2 | 3/4 | ultime domande (studi, ruolo in mente) |
| 11 | Irene Costa | 29 | Genova | tec san desk | Analista territoriale (GIS) * | 80% | 0% | 75% | 100% | 40% | 100% | 2.4 | 4/4 | ultime domande (studi, ruolo in mente) |
| 12 | Federico Lombardi | 45 | Bergamo | mgr tec bd desk | Ingegnere di produzione | 85% | 41% | 53% | 100% | 80% | 50% | 2.7 | 3/3 | carte (sì/no) |
| 13 | Valentina Marini | 36 | Perugia | edu mob | Educatore | 65% | 77% | 85% | 92% | 95% | 100% | 2.4 | 4/4 | cursori |
| 14 | Nicola De Luca | 52 | Bari | o50 bd ai desk | Impiegato amministrativo e contabile | 80% | 25% | 56% | 100% | 45% | 100% | 2.9 | 3/2 | duelli (A o B) |
| 15 | Francesca Mancini | 41 | Modena | mgr | Brand manager | 80% | 38% | 56% | 94% | 75% | 33% | 1.9 | 3/3 | prologo (nome, momento, settori) |
| 16 | Tommaso Riva | 27 | Trento | tec | Specialista di logistica | 85% | 35% | 47% | 88% | 65% | 100% | 2.2 | 3/3 | prologo (nome, momento, settori) |
| 17 | Alice Serra | 22 | Cagliari | stu creat mob | Curatore museale * | 100% | 0% | 70% | 95% | 75% | 100% | 1.8 | 2/3 | — |
| 18 | Lorenzo Pellegrini | 35 | Palermo | creat cambio | Architetto | 80% | 19% | 50% | 88% | 60% | 0% | 2.2 | 3/4 | prologo (nome, momento, settori) |
| 19 | Beatrice Rossi | 30 | Milano | creat mob | Social media manager | 95% | 21% | 32% | 100% | 45% | 67% | 1.8 | 3/3 | scene della giornata |
| 20 | Stefano Ricci | 58 | Udine | o50 mgr ai desk | Consulente di innovazione | 90% | 50% | 67% | 83% | 70% | 100% | 2.8 | 3/2 | ultime domande (studi, ruolo in mente) |
| 21 | Paola Gatti | 47 | Torino | edu o50 mob | Formatore | 80% | 38% | 75% | 81% | 85% | 100% | 2.5 | 3/3 | duelli (A o B) |
| 22 | Roberto Fabbri | 39 | Bologna | tec desk | Solution architect | 95% | 32% | 63% | 100% | 40% | 80% | 1.8 | 3/3 | cursori |
| 23 | Silvia Monti | 34 | Roma | insod | Recruiter | 85% | 41% | 76% | 94% | 80% | 75% | 2.1 | 4/4 | ultime domande (studi, ruolo in mente) |
| 24 | Giorgio Piras | 55 | Sassari | art o50 bd mob | Elettricista e impiantista | 75% | 33% | 53% | 100% | 75% | 100% | 2.9 | 3/3 | cursori |
| 25 | Anna Caruso | 25 | Messina | neo mob | Mediatore culturale e interprete * | 85% | 0% | 47% | 94% | 65% | 80% | 2.0 | 4/5 | scene della giornata |
| 26 | Paolo Benedetti | 42 | Milano | mgr gen | Operations manager | 90% | 67% | 94% | 94% | 95% | 100% | 1.9 | 4/4 | ultime domande (studi, ruolo in mente) |
| 27 | Laura Vitale | 37 | Napoli | san mob | Infermiere | 75% | 13% | 67% | 100% | 80% | 100% | 2.4 | 3/3 | scene della giornata |
| 28 | Marco Sala | 29 | Varese | neo tec desk | Data Scientist | 90% | 11% | 83% | 100% | 95% | 100% | 1.8 | 3/4 | prologo (nome, momento, settori) |
| 29 | Eleonora Pagani | 32 | Roma | creat | Giornalista | 95% | 47% | 58% | 84% | 60% | 100% | 2.2 | 3/3 | duelli (A o B) |
| 30 | Daniele Cattaneo | 26 | Lecco | neo tec mob | Ingegnere progettista | 80% | 19% | 50% | 100% | 50% | 100% | 2.1 | 3/4 | cursori |
| 31 | Michela Orlando | 44 | Foggia | art mob bd | Chef | 80% | 88% | 94% | 100% | 100% | 100% | 2.9 | 4/4 | scene della giornata |
| 32 | Alessio Neri | 40 | Trieste | comm | Perito assicurativo * | 85% | 0% | 35% | 76% | 50% | 75% | 2.1 | 3/3 | prologo (nome, momento, settori) |
| 33 | Camilla Longo | 23 | Firenze | neo mob | Europrogettista | 90% | 44% | 61% | 78% | 50% | 100% | 2.1 | 3/4 | duelli (A o B) |
| 34 | Riccardo Colombo | 48 | Monza | tec desk | Cloud e DevOps engineer | 95% | 42% | 84% | 100% | 75% | 80% | 2.2 | 4/4 | scene della giornata |
| 35 | Veronica Testa | 31 | Lucca | mob san | Nutrizionista | 75% | 27% | 40% | 93% | 55% | 100% | 2.5 | 3/3 | duelli (A o B) |
| 36 | Fabio Marchetti | 36 | Ancona | insod ai desk | Business developer | 70% | 50% | 93% | 100% | 80% | 75% | 2.4 | 4/4 | prologo (nome, momento, settori) |
| 37 | Ilaria Bruno | 27 | Bologna | edu mob | Assistente sociale | 90% | 67% | 89% | 94% | 95% | 100% | 2.1 | 4/4 | duelli (A o B) |
| 38 | Enrico Basile | 33 | Reggio Calabria | insod desk | Commercialista | 75% | 53% | 67% | 100% | 65% | 0% | 2.5 | 4/4 | prologo (nome, momento, settori) |
| 39 | Cristina Fabbro | 50 | Padova | o50 san ai | Farmacista | 80% | 75% | 75% | 88% | 70% | 67% | 2.7 | 4/3 | cursori |
| 40 | Gianluca Ferrara | 43 | Roma | mgr desk | Avvocato | 80% | 19% | 38% | 75% | 55% | 100% | 2.2 | 3/3 | cursori |
| 41 | Rebecca Silvestri | 24 | Parma | neo comm mob | Account manager | 90% | 17% | 39% | 89% | 45% | 20% | 1.7 | 3/4 | prologo (nome, momento, settori) |
| 42 | Massimo Grassi | 56 | Vicenza | o50 tec bd desk | Geometra e tecnico di cantiere | 85% | 41% | 65% | 94% | 80% | 100% | 2.9 | 3/3 | cursori |
| 43 | Serena Pellegrino | 38 | Salerno | edu | Formatore | 90% | 44% | 56% | 89% | 70% | 100% | 2.1 | 3/3 | duelli (A o B) |
| 44 | Claudio Rizzo | 46 | Milano | mgr | Project manager | 100% | 55% | 95% | 100% | 95% | 100% | 1.9 | 4/4 | — |
| 45 | Monica Leone | 35 | Pisa | tec san | Ricercatore scientifico | 80% | 50% | 88% | 100% | 95% | 100% | 2.2 | 4/4 | cursori |
| 46 | Gabriele Fiore | 22 | Napoli | stu mob | Fisioterapista | 80% | 44% | 69% | 88% | 65% | 100% | 2.1 | 4/5 | prologo (nome, momento, settori) |
| 47 | Arianna Villa | 28 | Milano | creat | Product Manager | 90% | 56% | 94% | 94% | 100% | 100% | 1.8 | 4/4 | carte (sì/no) |
| 48 | Pietro Sanna | 60 | Nuoro | art o50 bd mob | Restauratore * | 60% | 0% | 75% | 100% | 75% | 100% | 3.4 | 4/4 | scene della giornata |
| 49 | Lucrezia Bianco | 30 | Torino | insod | Risk analyst | 80% | 6% | 13% | 100% | 30% | 50% | 2.2 | 2/2 | prologo (nome, momento, settori) |
| 50 | Edoardo Palmieri | 32 | Roma | desk | Europrogettista | 75% | 60% | 60% | 93% | 70% | 75% | 1.9 | 3/3 | duelli (A o B) |
| 51 | Greta Santoro | 25 | Bari | neo mob | Performance marketing specialist | 70% | 43% | 86% | 100% | 95% | 100% | 2.1 | 4/5 | cursori |
| 52 | Vincenzo Amato | 49 | Catania | tec bd desk | Agronomo | 80% | 44% | 75% | 94% | 85% | 67% | 2.7 | 4/4 | ultime domande (studi, ruolo in mente) |
| 53 | Barbara Coppola | 42 | Roma | creat mgr | Addetto stampa e PR | 95% | 47% | 84% | 100% | 100% | 100% | 2.2 | 4/4 | scene della giornata |
| 54 | Samuele Parisi | 18 | Lecce | stu mob | Pilota di droni per rilievi * | 75% | 0% | 100% | 100% | 100% | 100% | 2.1 | 4/5 | ultime domande (studi, ruolo in mente) |
| 55 | Noemi Barone | 34 | Milano | gen mob | Content strategist | 80% | 13% | 31% | 81% | 30% | 75% | 2.2 | 3/3 | prologo (nome, momento, settori) |
| 56 | Michele Cirillo | 41 | Napoli | comm | Buyer e category manager | 95% | 74% | 79% | 95% | 80% | 75% | 2.2 | 4/4 | prologo (nome, momento, settori) |
| 57 | Rita Messina | 53 | Siracusa | edu o50 bd ai mob | Educatore | 80% | 69% | 81% | 100% | 95% | 100% | 3.0 | 4/3 | duelli (A o B) |
| 58 | Valerio Donati | 27 | Ravenna | tec | Consulente di sostenibilità (ESG) | 95% | 5% | 26% | 47% | 25% | 25% | 2.1 | 2/2 | ultime domande (studi, ruolo in mente) |
| 59 | Teresa Giordano | 39 | Taranto | san gen mob | Medico | 70% | 21% | 50% | 71% | 35% | 100% | 2.4 | 3/4 | ultime domande (studi, ruolo in mente) |
| 60 | Cesare Bonetti | 44 | Cremona | mgr | Hotel manager | 75% | 53% | 87% | 100% | 95% | 100% | 2.1 | 4/4 | scene della giornata |
| 61 | Marina Pace | 37 | Pescara | mob | Travel designer | 80% | 0% | 25% | 81% | 50% | 100% | 2.1 | 2/2 | cursori |
| 62 | Alberto Zanetti | 31 | Bolzano | tec desk | Ingegnere progettista | 90% | 39% | 61% | 78% | 70% | 100% | 2.2 | 3/3 | cursori |
| 63 | Federica Marchi | 26 | Roma | neo mob | Psicologo | 90% | 44% | 67% | 100% | 80% | 100% | 1.8 | 3/4 | duelli (A o B) |
| 64 | Antonio Sorrentino | 35 | Napoli | tec mob | Tecnico IT | 90% | 44% | 56% | 83% | 75% | 50% | 2.2 | 3/3 | cursori |
| 65 | Carlotta Rossetti | 29 | Torino | creat | Art director | 65% | 100% | 100% | 100% | 90% | 100% | 1.8 | 4/4 | prologo (nome, momento, settori) |
| 66 | Dario Mele | 57 | Brindisi | o50 bd ai desk | Consulente di management | 80% | 6% | 44% | 69% | 50% | 100% | 3.0 | 3/2 | duelli (A o B) |
| 67 | Angela Rao | 32 | Milano | creat | UX Researcher | 85% | 88% | 100% | 100% | 100% | 100% | 1.9 | 4/4 | prologo (nome, momento, settori) |
| 68 | Mauro Fabiani | 51 | Perugia | o50 tec desk | Responsabile qualità | 85% | 71% | 88% | 100% | 85% | 100% | 2.8 | 4/4 | cursori |
| 69 | Debora Silvestri | 21 | Pavia | stu | Guida naturalistica * | 85% | 0% | 100% | 100% | 95% | 100% | 2.1 | 3/4 | scene della giornata |
| 70 | Salvatore Costanzo | 34 | Palermo | tec desk | AI engineer | 85% | 29% | 53% | 94% | 70% | 67% | 2.2 | 3/3 | prologo (nome, momento, settori) |
| 71 | Roberta Piazza | 40 | Milano | gen mob | Event manager | 65% | 23% | 62% | 100% | 85% | 100% | 1.9 | 3/3 | cursori |
| 72 | Emanuele Loi | 28 | Cagliari | tec desk | Software tester (QA) | 95% | 68% | 89% | 100% | 90% | 100% | 1.9 | 4/4 | prologo (nome, momento, settori) |
| 73 | Ginevra Mazza | 24 | Siena | neo creat mob | Curatore museale * | 80% | 0% | 75% | 100% | 70% | 100% | 2.1 | 2/3 | cursori |
| 74 | Franco Bianchi | 62 | Alessandria | o50 bd ai desk | Revisore contabile (auditor) | 95% | 21% | 58% | 100% | 70% | 100% | 3.0 | 3/2 | ultime domande (studi, ruolo in mente) |
| 75 | Jessica Murgia | 27 | Olbia | mob | Hotel manager | 65% | 46% | 77% | 85% | 75% | 100% | 2.2 | 4/4 | cursori |
| 76 | Leonardo Cassano | 43 | Roma | mgr gen | Controller di gestione | 80% | 25% | 50% | 100% | 60% | 67% | 1.9 | 3/4 | cursori |
| 77 | Mara Donato | 36 | Napoli | mob | Customer success manager | 70% | 36% | 71% | 100% | 80% | 100% | 2.1 | 4/4 | prologo (nome, momento, settori) |
| 78 | Fulvio Ferri | 47 | Salerno | art bd ai mob | Store manager | 80% | 56% | 75% | 94% | 85% | 67% | 2.7 | 4/3 | ultime domande (studi, ruolo in mente) |
| 79 | Aurora Gallo | 20 | Roma | stu creat mob | Divulgatore scientifico * | 85% | 0% | 88% | 100% | 95% | 100% | 1.8 | 4/5 | duelli (A o B) |
| 80 | Manuel Greco | 25 | Napoli | neo tec desk | Esperto di cybersecurity | 85% | 6% | 59% | 94% | 70% | 100% | 1.8 | 3/4 | scene della giornata |
| 81 | Tiziana Conte | 45 | Lecce | desk | Orientatore e career coach | 85% | 35% | 47% | 100% | 55% | 50% | 2.3 | 3/3 | ultime domande (studi, ruolo in mente) |
| 82 | Gaia Marino | 33 | Bologna | creat mob | Organizzatore di festival * | 85% | 0% | 82% | 94% | 85% | 100% | 1.9 | 2/2 | cursori |
| 83 | Nadia Ferraro | 38 | Cosenza | insod desk | Commercialista | 100% | 60% | 70% | 100% | 70% | 100% | 2.4 | 4/4 | — |
| 84 | Kevin Bassi | 22 | Rimini | stu mob | Sommelier * | 80% | 0% | 75% | 94% | 85% | 60% | 2.1 | 3/4 | ultime domande (studi, ruolo in mente) |
| 85 | Manola Cecchi | 59 | Livorno | o50 bd mob | Office manager | 75% | 47% | 73% | 93% | 80% | 100% | 3.1 | 4/4 | cursori |
| 86 | Piero Valenti | 37 | Torino | desk | Attuario | 90% | 17% | 28% | 100% | 60% | 100% | 2.1 | 3/3 | carte (sì/no) |
| 87 | Chiara D'Angelo | 30 | Pescara | tec | UX Designer | 80% | 38% | 69% | 100% | 65% | 100% | 2.1 | 3/3 | ultime domande (studi, ruolo in mente) |
| 88 | Gennaro Esposito | 41 | Napoli | art bd mob | Imprenditore | 75% | 53% | 67% | 93% | 80% | 100% | 2.8 | 4/4 | cursori |
| 89 | Sabrina Testi | 35 | Milano | mgr | Business Analyst | 90% | 11% | 28% | 78% | 30% | 67% | 2.0 | 2/2 | prologo (nome, momento, settori) |
| 90 | Ettore Longhi | 29 | Roma | desk | Data Analyst | 95% | 47% | 84% | 100% | 95% | 100% | 1.9 | 4/4 | prologo (nome, momento, settori) |
| 91 | Ludovica Bernardi | 32 | Milano | ai tec | Data Scientist | 90% | 28% | 72% | 100% | 100% | 100% | 1.9 | 3/3 | scene della giornata |
| 92 | Armando Cesari | 54 | Ferrara | o50 mgr desk | Operations manager | 80% | 31% | 75% | 94% | 85% | 100% | 2.8 | 3/3 | scene della giornata |
| 93 | Daria Valentini | 23 | Trento | neo creat mob | Videomaker e fotografo | 85% | 71% | 100% | 100% | 100% | 100% | 1.8 | 4/5 | duelli (A o B) |
| 94 | Raffaele Tedesco | 31 | Caserta | comm mob | Commerciale | 85% | 53% | 88% | 100% | 95% | 100% | 2.2 | 4/4 | prologo (nome, momento, settori) |
| 95 | Elisa Moro | 39 | Padova | edu gen mob | Insegnante | 75% | 7% | 67% | 93% | 75% | 67% | 2.1 | 3/3 | carte (sì/no) |
| 96 | Domenico Russo | 50 | Reggio Calabria | o50 desk | Avvocato | 80% | 63% | 63% | 63% | 65% | 100% | 2.8 | 3/3 | cursori |
| 97 | Cinzia Pastore | 43 | Cagliari | mgr | Fundraiser | 85% | 71% | 88% | 100% | 85% | 100% | 2.1 | 4/5 | prologo (nome, momento, settori) |
| 98 | Tobia Pinna | 26 | Sassari | neo creat | Game designer * | 75% | 0% | 100% | 100% | 100% | 100% | 1.8 | 3/4 | ultime domande (studi, ruolo in mente) |
| 99 | Antonella Gentile | 46 | Potenza | o50 tec desk | Tecnico di laboratorio | 60% | 42% | 67% | 100% | 70% | 100% | 2.5 | 4/4 | duelli (A o B) |
| 100 | Luigi Sartori | 34 | Treviso | comm | Consulente finanziario | 75% | 67% | 87% | 93% | 95% | 100% | 2.1 | 4/4 | carte (sì/no) |
| 101 | Yasmin Haddad | 29 | Milano | mob | Mediatore culturale e interprete * | 60% | 0% | 75% | 100% | 100% | 100% | 2.2 | 4/4 | duelli (A o B) |
| 102 | Pasquale Vitiello | 48 | Benevento | tec o50 bd mob | Tecnico manutentore | 80% | 19% | 56% | 94% | 75% | 100% | 2.7 | 3/3 | cursori |

\* ruolo "bonus": non può stare tra i tre principali; per loro T1 non è significativo e T3/T10 contano i ruoli vicini.

## 7. Schede: feedback simulato per persona

Ogni scheda unisce **evidenza calcolata** (ruoli e percentuali veri di una ripetizione, tassi di riuscita) e **feedback simulato** (impressioni scelte da regole). Il feedback è plausibile, non è la voce di persone reali.

### 1. Giulia Ferri, 21 anni, Torino

- **Chi è:** Lettere moderne (2° anno). Studia e fa la barista nel weekend. Obiettivo: Capire se scrivere può diventare un lavoro. Digitale 5/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Copywriter. Tratti veri: Ana 24, Rel 51, Cre 92, Cur 60, Lea 15, Met 35, Con 8.
- **Calcolato — Lampo (1ª ripetizione):** Copywriter 89%; Art director 88%; UX Designer 86%. Ruolo vero 1°/3°/10°: 80%/95%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Copywriter 94%; Graphic e UI designer 88%; Social media manager 86%. Tra i 3: 100%. **Capitoli:** Copywriter 94%; Social media manager 90%; UX Designer 85%; tra i 3: 100%; completa 83%; 3.7 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 5/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Giulia

### 2. Matteo Greco, 20 anni, Catania

- **Chi è:** Ingegneria informatica (1° anno). Studente fuori sede, programma per hobby. Obiettivo: Scegliere tra sviluppo e dati. Digitale 5/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Sviluppatore software. Tratti veri: Ana 73, Rel 29, Cre 48, Cur 70, Lea 16, Met 70, Con 43.
- **Calcolato — Lampo (1ª ripetizione):** Esperto di cybersecurity 91%; Sviluppatore software 91%; Data Scientist 90%. Ruolo vero 1°/3°/10°: 17%/39%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Esperto di cybersecurity 93%; Data Scientist 89%; Ricercatore scientifico 87%. Tra i 3: 20%. **Capitoli:** Data Scientist 90%; Esperto di cybersecurity 90%; Data Analyst 88%; tra i 3: 17%; completa 100%; 3.7 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Matteo

### 3. Sofia Moretti, 19 anni, Bologna

- **Chi è:** Liceo scientifico, appena diplomata. Indecisa tra medicina e psicologia. Obiettivo: Decidere la facoltà. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Psicologo. Tratti veri: Ana 60, Rel 88, Cre 42, Cur 81, Lea 24, Met 54, Con 27.
- **Calcolato — Lampo (1ª ripetizione):** UX Researcher 86%; Psicologo 85%; Giornalista 84%. Ruolo vero 1°/3°/10°: 69%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** UX Researcher 88%; Psicologo 87%; Giornalista 85%. Tra i 3: 95%. **Capitoli:** Nutrizionista 86%; UX Researcher 86%; Psicologo 86%; tra i 3: 100%; completa 50%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 5/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: prologo (nome, momento, settori).
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Sofia

### 4. Davide Rinaldi, 23 anni, Padova

- **Chi è:** Economia aziendale (laurea triennale). Cerca il primo lavoro dopo la triennale. Obiettivo: Capire se banca o consulenza. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Analista finanziario. Tratti veri: Ana 87, Rel 47, Cre 26, Cur 62, Lea 35, Met 71, Con 21.
- **Calcolato — Lampo (1ª ripetizione):** Risk analyst 91%; Revisore contabile (auditor) 90%; Cloud e DevOps engineer 89%. Ruolo vero 1°/3°/10°: 13%/53%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Revisore contabile (auditor) 92%; Risk analyst 92%; Analista finanziario 91%. Tra i 3: 45%. **Capitoli:** Attuario 91%; Risk analyst 90%; Revisore contabile (auditor) 88%; tra i 3: 33%; completa 50%; 4.2 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Nelle ripetizioni in cui ho lasciato, è successo durante: scene della giornata.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Davide

### 5. Chiara Bellini, 26 anni, Milano

- **Chi è:** Laurea in design della comunicazione. Stage non pagato in uno studio grafico. Obiettivo: Passare a un lavoro stabile e creativo. Digitale 5/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Graphic e UI designer. Tratti veri: Ana 26, Rel 44, Cre 95, Cur 60, Lea 33, Met 49, Con 61.
- **Calcolato — Lampo (1ª ripetizione):** Graphic e UI designer 88%; Videomaker e fotografo 87%; Architetto 85%. Ruolo vero 1°/3°/10°: 65%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Graphic e UI designer 87%; Videomaker e fotografo 85%; Architetto 84%. Tra i 3: 100%. **Capitoli:** Graphic e UI designer 92%; Videomaker e fotografo 90%; Architetto 87%; tra i 3: 100%; completa 50%; 3.7 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 5/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Chiara

### 6. Luca Fontana, 24 anni, Verona

- **Chi è:** Laurea in scienze politiche. Lavoretti, nessuna direzione. Obiettivo: Capire in che ruolo entrare. Digitale 3/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Funzionario pubblico. Tratti veri: Ana 63, Rel 59, Cre 28, Cur 59, Lea 43, Met 81, Con 36.
- **Calcolato — Lampo (1ª ripetizione):** Funzionario pubblico 89%; Europrogettista 88%; Office manager 87%. Ruolo vero 1°/3°/10°: 36%/57%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Funzionario pubblico 91%; Compliance officer 87%; Farmacista 87%. Tra i 3: 70%. **Capitoli:** Funzionario pubblico 89%; Revisore contabile (auditor) 87%; Farmacista 87%; tra i 3: 100%; completa 33%; 4.7 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un collegamento con le facoltà e i primi stipendi. Nelle ripetizioni in cui ho lasciato, è successo durante: scene della giornata.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Luca

### 7. Elena Conti, 28 anni, Roma

- **Chi è:** Laurea in giurisprudenza, non ha fatto l'esame di Stato. Segretaria in uno studio legale, annoiata. Obiettivo: Cambiare senza buttare gli studi. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Compliance officer. Tratti veri: Ana 72, Rel 46, Cre 22, Cur 38, Lea 49, Met 92, Con 17.
- **Calcolato — Lampo (1ª ripetizione):** Compliance officer 90%; Controller di gestione 89%; Revisore contabile (auditor) 89%. Ruolo vero 1°/3°/10°: 69%/94%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Compliance officer 90%; Controller di gestione 90%; Revisore contabile (auditor) 90%. Tra i 3: 100%. **Capitoli:** Compliance officer 90%; Controller di gestione 88%; Commercialista 88%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Elena

### 8. Andrea Barbieri, 33 anni, Brescia

- **Chi è:** Diploma tecnico. Impiegato amministrativo da 11 anni. Obiettivo: Lavoro con più senso e più persone. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** HR generalist. Tratti veri: Ana 39, Rel 95, Cre 29, Cur 31, Lea 48, Met 77, Con 25.
- **Calcolato — Lampo (1ª ripetizione):** Recruiter 90%; Insegnante 88%; Account manager 87%. Ruolo vero 1°/3°/10°: 65%/71%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** HR generalist 90%; Recruiter 89%; Account manager 87%. Tra i 3: 85%. **Capitoli:** HR generalist 90%; Account manager 87%; Consulente finanziario 87%; tra i 3: 100%; completa 33%; 4.8 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Andrea

### 9. Marta Esposito, 31 anni, Napoli

- **Chi è:** Laurea in economia. Addetta vendite in un'azienda di arredo. Obiettivo: Passare dalla vendita al marketing. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Marketing specialist. Tratti veri: Ana 65, Rel 51, Cre 68, Cur 60, Lea 42, Met 62, Con 30.
- **Calcolato — Lampo (1ª ripetizione):** Content strategist 91%; Marketing specialist 90%; UX Designer 86%. Ruolo vero 1°/3°/10°: 33%/67%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Content strategist 91%; Marketing specialist 89%; Sviluppatore front-end 85%. Tra i 3: 80%. **Capitoli:** Performance marketing specialist 90%; Data Scientist 86%; Sviluppatore software 85%; tra i 3: 80%; completa 83%; 4.3 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Marta

### 10. Simone Galli, 38 anni, Firenze

- **Chi è:** Laurea in lettere. Commerciale per un'azienda di forniture. Obiettivo: Analizzare i clienti invece di inseguirli. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Ricercatore di mercato. Tratti veri: Ana 76, Rel 67, Cre 57, Cur 69, Lea 20, Met 72, Con 26.
- **Calcolato — Lampo (1ª ripetizione):** Business Analyst 90%; Funzionario pubblico 88%; Performance marketing specialist 87%. Ruolo vero 1°/3°/10°: 18%/53%/82% su 20 ripetizioni.
- **Calcolato — Più precisione:** Funzionario pubblico 88%; Business Analyst 88%; Consulente di sostenibilità (ESG) 87%. Tra i 3: 50%. **Capitoli:** Performance marketing specialist 88%; Ricercatore di mercato 87%; Consulente di sostenibilità (ESG) 85%; tra i 3: 50%; completa 67%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Simone

### 11. Irene Costa, 29 anni, Genova

- **Chi è:** Laurea in biologia. Tecnica in un laboratorio privato. Obiettivo: Lavorare con ambiente e mappe. Digitale 3/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Analista territoriale (GIS) (ruolo bonus). Tratti veri: Ana 85, Rel 32, Cre 56, Cur 62, Lea 29, Met 81, Con 56.
- **Calcolato — Lampo (1ª ripetizione):** Esperto di cybersecurity 90%; Data Scientist 89%; Ricercatore scientifico 88%. Ruolo vero 1°/3°/10°: 0%/75%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Esperto di cybersecurity 91%; Ricercatore scientifico 88%; Data Scientist 87%. Tra i 3: 40%. **Capitoli:** Cloud e DevOps engineer 88%; Attuario 88%; Software tester (QA) 88%; tra i 3: 100%; completa 67%; 4.8 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Irene

### 12. Federico Lombardi, 45 anni, Bergamo

- **Chi è:** Perito meccanico. Responsabile di produzione, 20 anni di fabbrica. Obiettivo: Conferma di essere sulla strada giusta. Digitale 2/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Ingegnere di produzione. Tratti veri: Ana 88, Rel 52, Cre 43, Cur 49, Lea 50, Met 79, Con 78.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere progettista 87%; Ingegnere di produzione 86%; Software tester (QA) 81%. Ruolo vero 1°/3°/10°: 41%/53%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico delle energie rinnovabili 89%; Ingegnere di produzione 88%; Tecnico manutentore 88%. Tra i 3: 80%. **Capitoli:** Responsabile qualità 88%; Specialista di logistica 88%; Software tester (QA) 87%; tra i 3: 50%; completa 33%; 5.3 min.
- **Simulato — impressione:** All'inizio non ero sicuro di aver capito cosa toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Federico

### 13. Valentina Marini, 36 anni, Perugia

- **Chi è:** Laurea in scienze dell'educazione. Educatrice in una cooperativa. Obiettivo: Crescere come coordinatrice. Digitale 3/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Educatore. Tratti veri: Ana 25, Rel 95, Cre 63, Cur 45, Lea 66, Met 53, Con 65.
- **Calcolato — Lampo (1ª ripetizione):** Educatore 91%; Commerciale 85%; Event manager 83%. Ruolo vero 1°/3°/10°: 77%/85%/92% su 20 ripetizioni.
- **Calcolato — Più precisione:** Educatore 91%; Assistente sociale 85%; Event manager 85%. Tra i 3: 95%. **Capitoli:** Educatore 90%; Insegnante 85%; Formatore 84%; tra i 3: 100%; completa 83%; 4.8 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Valentina

### 14. Nicola De Luca, 52 anni, Bari

- **Chi è:** Diploma di ragioniere. Contabile in uno studio da 25 anni. Obiettivo: Ho paura di restare indietro con il digitale. Digitale 2/5, pazienza 3/5, computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Impiegato amministrativo e contabile. Tratti veri: Ana 61, Rel 23, Cre 14, Cur 28, Lea 30, Met 95, Con 34.
- **Calcolato — Lampo (1ª ripetizione):** Responsabile qualità 90%; Impiegato amministrativo e contabile 89%; Specialista di logistica 88%. Ruolo vero 1°/3°/10°: 25%/56%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Responsabile qualità 90%; Specialista di logistica 88%; Impiegato amministrativo e contabile 86%. Tra i 3: 45%. **Capitoli:** Controller di gestione 88%; Revisore contabile (auditor) 88%; Attuario 87%; tra i 3: 100%; completa 33%; 5.8 min.
- **Simulato — impressione:** Un po' di fatica a capire cosa vuol dire "trascinare" per rispondere. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 2/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — Nicola

### 15. Francesca Mancini, 41 anni, Modena

- **Chi è:** Laurea in marketing. Responsabile marketing di una PMI. Obiettivo: Capire il passo successivo. Digitale 5/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Brand manager. Tratti veri: Ana 67, Rel 72, Cre 73, Cur 58, Lea 70, Met 66, Con 33.
- **Calcolato — Lampo (1ª ripetizione):** Brand manager 88%; Art director 86%; Service designer 84%. Ruolo vero 1°/3°/10°: 38%/56%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Brand manager 89%; Art director 88%; Content strategist 87%. Tra i 3: 75%. **Capitoli:** Consulente finanziario 88%; Avvocato 87%; Business developer 87%; tra i 3: 33%; completa 50%; 3.8 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un riferimento alle aziende che assumono. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Francesca

### 16. Tommaso Riva, 27 anni, Trento

- **Chi è:** Laurea in ingegneria gestionale. Junior in logistica, turni lunghi. Obiettivo: Un ruolo con più responsabilità. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Specialista di logistica. Tratti veri: Ana 79, Rel 51, Cre 31, Cur 40, Lea 52, Met 75, Con 56.
- **Calcolato — Lampo (1ª ripetizione):** Specialista di logistica 90%; Responsabile qualità 90%; Cloud e DevOps engineer 88%. Ruolo vero 1°/3°/10°: 35%/47%/88% su 20 ripetizioni.
- **Calcolato — Più precisione:** Responsabile qualità 92%; Specialista di logistica 91%; Cloud e DevOps engineer 88%. Tra i 3: 65%. **Capitoli:** Responsabile qualità 91%; Controller di gestione 88%; Revisore contabile (auditor) 88%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Tommaso

### 17. Alice Serra, 22 anni, Cagliari

- **Chi è:** Beni culturali (3° anno). Volontaria in un museo. Obiettivo: Lavorare nell'arte senza morire di fame. Digitale 5/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Curatore museale (ruolo bonus). Tratti veri: Ana 78, Rel 52, Cre 71, Cur 91, Lea 55, Met 72, Con 38.
- **Calcolato — Lampo (1ª ripetizione):** AI engineer 90%; Data Scientist 90%; Performance marketing specialist 87%. Ruolo vero 1°/3°/10°: 0%/70%/95% su 20 ripetizioni.
- **Calcolato — Più precisione:** AI engineer 90%; Data Scientist 89%; Performance marketing specialist 85%. Tra i 3: 75%. **Capitoli:** Content strategist 89%; AI engineer 88%; Data Scientist 87%; tra i 3: 100%; completa 67%; 3.7 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (2/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Divertente, ma i ruoli non c'entrano con me." — Alice

### 18. Lorenzo Pellegrini, 35 anni, Palermo

- **Chi è:** Laurea in architettura. Architetto freelance con pochi clienti. Obiettivo: Un lavoro con stipendio fisso. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Architetto. Tratti veri: Ana 65, Rel 48, Cre 78, Cur 65, Lea 47, Met 69, Con 76.
- **Calcolato — Lampo (1ª ripetizione):** Architetto 87%; Sviluppatore front-end 84%; Graphic e UI designer 83% — in questa ripetizione lascia alla mossa 1 (prologo (nome, momento, settori)). Ruolo vero 1°/3°/10°: 19%/50%/88% su 20 ripetizioni.
- **Calcolato — Più precisione:** Architetto 88%; Graphic e UI designer 86%; Videomaker e fotografo 85%. Tra i 3: 60%. **Capitoli:** Ingegnere progettista 85%; Sviluppatore front-end 83%; Videomaker e fotografo 83%; tra i 3: 0%; completa 50%; 4.3 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Lorenzo

### 19. Beatrice Rossi, 30 anni, Milano

- **Chi è:** Laurea in scienze della comunicazione. Social media manager in agenzia. Obiettivo: Capire se fare il salto da freelance. Digitale 5/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Social media manager. Tratti veri: Ana 50, Rel 56, Cre 83, Cur 60, Lea 35, Met 56, Con 31.
- **Calcolato — Lampo (1ª ripetizione):** Copywriter 89%; Consulente di innovazione 85%; UX Designer 85%. Ruolo vero 1°/3°/10°: 21%/32%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Copywriter 90%; Art director 88%; Service designer 84%. Tra i 3: 45%. **Capitoli:** Copywriter 90%; Social media manager 89%; UX Designer 87%; tra i 3: 67%; completa 50%; 3.8 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Beatrice

### 20. Stefano Ricci, 58 anni, Udine

- **Chi è:** Laurea in ingegneria. Dirigente tecnico, esodo in vista. Obiettivo: Cosa faccio dopo i 60. Digitale 3/5, pazienza 3/5, computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Consulente di innovazione. Tratti veri: Ana 61, Rel 54, Cre 72, Cur 88, Lea 62, Met 55, Con 19.
- **Calcolato — Lampo (1ª ripetizione):** Imprenditore 87%; Brand manager 85%; Business developer 84%. Ruolo vero 1°/3°/10°: 50%/67%/83% su 20 ripetizioni.
- **Calcolato — Più precisione:** Product Manager 88%; Brand manager 87%; Business developer 87%. Tra i 3: 70%. **Capitoli:** Consulente di innovazione 85%; Content strategist 84%; Brand manager 81%; tra i 3: 100%; completa 67%; 5.3 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 2/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Attrito: l'email prima del report mi fa pensare a una raccolta di contatti.
- **Frase:** "Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — Stefano

### 21. Paola Gatti, 47 anni, Torino

- **Chi è:** Diploma magistrale. Maestra elementare da 22 anni. Obiettivo: Altri modi di insegnare. Digitale 3/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Formatore. Tratti veri: Ana 41, Rel 87, Cre 76, Cur 71, Lea 49, Met 55, Con 34.
- **Calcolato — Lampo (1ª ripetizione):** Addetto stampa e PR 92%; Formatore 90%; Insegnante 89%. Ruolo vero 1°/3°/10°: 38%/75%/81% su 20 ripetizioni.
- **Calcolato — Più precisione:** Addetto stampa e PR 92%; Formatore 92%; Insegnante 90%. Tra i 3: 85%. **Capitoli:** Formatore 91%; Addetto stampa e PR 90%; Insegnante 90%; tra i 3: 100%; completa 100%; 4.8 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un riferimento alle aziende che assumono. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Paola

### 22. Roberto Fabbri, 39 anni, Bologna

- **Chi è:** Laurea in informatica. Sviluppatore backend, team di 6. Obiettivo: Capire se passare a ruoli di architettura. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Solution architect. Tratti veri: Ana 89, Rel 51, Cre 61, Cur 66, Lea 58, Met 69, Con 39.
- **Calcolato — Lampo (1ª ripetizione):** Business Analyst 90%; Avvocato 88%; Buyer e category manager 87%. Ruolo vero 1°/3°/10°: 32%/63%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Business Analyst 91%; Solution architect 89%; Avvocato 88%. Tra i 3: 40%. **Capitoli:** Solution architect 89%; Analista finanziario 88%; Performance marketing specialist 88%; tra i 3: 80%; completa 83%; 3.8 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Roberto

### 23. Silvia Monti, 34 anni, Roma

- **Chi è:** Laurea in psicologia. Operatrice in un call center HR. Obiettivo: Entrare davvero nelle risorse umane. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Recruiter. Tratti veri: Ana 44, Rel 94, Cre 31, Cur 50, Lea 40, Met 57, Con 42.
- **Calcolato — Lampo (1ª ripetizione):** Buyer e category manager 87%; Consulente finanziario 85%; Farmacista 85% — in questa ripetizione lascia alla mossa 20 (ultime domande (studi, ruolo in mente)). Ruolo vero 1°/3°/10°: 41%/76%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Assistente sociale 88%; Account manager 85%; Recruiter 84%. Tra i 3: 80%. **Capitoli:** Recruiter 87%; Nutrizionista 86%; Account manager 83%; tra i 3: 75%; completa 67%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Silvia

### 24. Giorgio Piras, 55 anni, Sassari

- **Chi è:** Licenza media. Elettricista autonomo, schiena stanca. Obiettivo: Passare a un ruolo di coordinamento. Digitale 2/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Elettricista e impiantista. Tratti veri: Ana 67, Rel 36, Cre 23, Cur 32, Lea 51, Met 70, Con 94.
- **Calcolato — Lampo (1ª ripetizione):** Responsabile qualità 88%; Specialista di logistica 88%; Operations manager 86%. Ruolo vero 1°/3°/10°: 33%/53%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Responsabile qualità 88%; Specialista di logistica 88%; Software tester (QA) 84%. Tra i 3: 75%. **Capitoli:** Elettricista e impiantista 90%; Tecnico manutentore 89%; Geometra e tecnico di cantiere 88%; tra i 3: 100%; completa 17%; 5.8 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Giorgio

### 25. Anna Caruso, 25 anni, Messina

- **Chi è:** Laurea in lingue. Barista, ottime lingue. Obiettivo: Un lavoro con le lingue, in Italia. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Mediatore culturale e interprete (ruolo bonus). Tratti veri: Ana 45, Rel 95, Cre 53, Cur 74, Lea 42, Met 72, Con 47.
- **Calcolato — Lampo (1ª ripetizione):** Recruiter 89%; Customer success manager 87%; HR generalist 87% — in questa ripetizione lascia alla mossa 8 (scene della giornata). Ruolo vero 1°/3°/10°: 0%/47%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Recruiter 87%; Addetto stampa e PR 86%; Customer success manager 86%. Tra i 3: 65%. **Capitoli:** Recruiter 88%; Addetto stampa e PR 86%; Customer success manager 86%; tra i 3: 80%; completa 83%; 4.2 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 5/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Anna

### 26. Paolo Benedetti, 42 anni, Milano

- **Chi è:** MBA. Direttore operativo di una scale-up. Obiettivo: Ho dei dubbi, il ruolo mi consuma. Digitale 5/5, pazienza 2/5, telefono e computer.
- **Ruolo vero / direzione:** Operations manager. Tratti veri: Ana 70, Rel 48, Cre 39, Cur 25, Lea 81, Met 87, Con 72.
- **Calcolato — Lampo (1ª ripetizione):** Operations manager 85%; Project manager 81%; Specialista di logistica 80%. Ruolo vero 1°/3°/10°: 67%/94%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Operations manager 82%; Geometra e tecnico di cantiere 79%; Store manager 77%. Tra i 3: 95%. **Capitoli:** Operations manager 88%; Specialista di logistica 85%; Responsabile qualità 85%; tra i 3: 100%; completa 67%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Paolo

### 27. Laura Vitale, 37 anni, Napoli

- **Chi è:** Laurea in scienze infermieristiche. Infermiera di corsia, turni di notte. Obiettivo: Uscire dai turni senza lasciare la sanità. Digitale 3/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Infermiere. Tratti veri: Ana 46, Rel 75, Cre 13, Cur 51, Lea 42, Met 91, Con 84.
- **Calcolato — Lampo (1ª ripetizione):** Fisioterapista 90%; Infermiere 90%; Tecnico IT 88%. Ruolo vero 1°/3°/10°: 13%/67%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Farmacista 90%; Tecnico IT 89%; Infermiere 88%. Tra i 3: 80%. **Capitoli:** Infermiere 89%; Fisioterapista 87%; Geometra e tecnico di cantiere 84%; tra i 3: 100%; completa 67%; 4.8 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: scene della giornata.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Laura

### 28. Marco Sala, 29 anni, Varese

- **Chi è:** Laurea in matematica. Dottorando che non vuole restare in accademia. Obiettivo: Un lavoro con i dati, fuori dall'università. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Data Scientist. Tratti veri: Ana 83, Rel 26, Cre 39, Cur 90, Lea 39, Met 56, Con 37.
- **Calcolato — Lampo (1ª ripetizione):** AI engineer 91%; Data Scientist 89%; Ricercatore scientifico 89%. Ruolo vero 1°/3°/10°: 11%/83%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Data Scientist 91%; AI engineer 91%; Ricercatore scientifico 88%. Tra i 3: 95%. **Capitoli:** Data Scientist 87%; Esperto di cybersecurity 87%; AI engineer 87%; tra i 3: 100%; completa 50%; 3.7 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Marco

### 29. Eleonora Pagani, 32 anni, Roma

- **Chi è:** Laurea in lettere. Redattrice precaria in una testata online. Obiettivo: Stabilità e scrivere ancora. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Giornalista. Tratti veri: Ana 51, Rel 78, Cre 71, Cur 82, Lea 44, Met 57, Con 50.
- **Calcolato — Lampo (1ª ripetizione):** Content strategist 84%; Giornalista 84%; Travel designer 83%. Ruolo vero 1°/3°/10°: 47%/58%/84% su 20 ripetizioni.
- **Calcolato — Più precisione:** Social media manager 88%; Consulente di innovazione 86%; Travel designer 86%. Tra i 3: 60%. **Capitoli:** Giornalista 92%; Social media manager 90%; Consulente di innovazione 87%; tra i 3: 100%; completa 83%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Eleonora

### 30. Daniele Cattaneo, 26 anni, Lecco

- **Chi è:** Laurea in ingegneria meccanica. Cerca lavoro, tre colloqui falliti. Obiettivo: Capire dove sono più forte. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Ingegnere progettista. Tratti veri: Ana 82, Rel 36, Cre 64, Cur 71, Lea 34, Met 81, Con 87.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere di produzione 90%; Cloud e DevOps engineer 87%; Tecnico di laboratorio 87%. Ruolo vero 1°/3°/10°: 19%/50%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Ingegnere di produzione 89%; Tecnico delle energie rinnovabili 88%; Cloud e DevOps engineer 85%. Tra i 3: 50%. **Capitoli:** Tecnico di laboratorio 90%; Ingegnere progettista 90%; Cloud e DevOps engineer 87%; tra i 3: 100%; completa 67%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Daniele

### 31. Michela Orlando, 44 anni, Foggia

- **Chi è:** Diploma alberghiero. Chef in un ristorante di famiglia. Obiettivo: Aprire qualcosa di mio. Digitale 2/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Chef. Tratti veri: Ana 32, Rel 49, Cre 95, Cur 67, Lea 88, Met 76, Con 95.
- **Calcolato — Lampo (1ª ripetizione):** Chef 90%; Videomaker e fotografo 81%; Architetto 74%. Ruolo vero 1°/3°/10°: 88%/94%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Chef 88%; Videomaker e fotografo 77%; Art director 73%. Tra i 3: 100%. **Capitoli:** Chef 90%; Videomaker e fotografo 82%; Event manager 78%; tra i 3: 100%; completa 33%; 5.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Michela

### 32. Alessio Neri, 40 anni, Trieste

- **Chi è:** Laurea in economia. Commerciale assicurativo, target sempre più alti. Obiettivo: Un lavoro meno ansiogeno. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Perito assicurativo (ruolo bonus). Tratti veri: Ana 85, Rel 61, Cre 30, Cur 59, Lea 37, Met 83, Con 84.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere di produzione 87%; Agronomo 85%; Tecnico IT 83%. Ruolo vero 1°/3°/10°: 0%/35%/76% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico delle energie rinnovabili 90%; Agronomo 89%; Ingegnere di produzione 88%. Tra i 3: 50%. **Capitoli:** Tecnico di laboratorio 87%; Ingegnere di produzione 86%; Tecnico IT 85%; tra i 3: 75%; completa 67%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Alessio

### 33. Camilla Longo, 23 anni, Firenze

- **Chi è:** Laurea in lettere antiche. Disoccupata dopo la triennale. Obiettivo: Qualcosa di concreto, non l'insegnamento. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Europrogettista. Tratti veri: Ana 51, Rel 77, Cre 60, Cur 62, Lea 58, Met 84, Con 23.
- **Calcolato — Lampo (1ª ripetizione):** Europrogettista 85%; HR generalist 83%; Office manager 83%. Ruolo vero 1°/3°/10°: 44%/61%/78% su 20 ripetizioni.
- **Calcolato — Più precisione:** Europrogettista 88%; HR generalist 87%; Product Owner 84%. Tra i 3: 50%. **Capitoli:** Europrogettista 88%; HR generalist 87%; Product Owner 85%; tra i 3: 100%; completa 50%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un collegamento con le facoltà e i primi stipendi. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Camilla

### 34. Riccardo Colombo, 48 anni, Monza

- **Chi è:** Perito informatico. Tecnico IT in una scuola privata. Obiettivo: Fare di più che resettare password. Digitale 4/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Cloud e DevOps engineer. Tratti veri: Ana 81, Rel 35, Cre 32, Cur 61, Lea 23, Met 81, Con 55.
- **Calcolato — Lampo (1ª ripetizione):** Cloud e DevOps engineer 88%; Data Analyst 88%; Attuario 86%. Ruolo vero 1°/3°/10°: 42%/84%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Data Analyst 89%; Software tester (QA) 89%; Cloud e DevOps engineer 88%. Tra i 3: 75%. **Capitoli:** Software tester (QA) 90%; Attuario 89%; Cloud e DevOps engineer 88%; tra i 3: 80%; completa 83%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Riccardo

### 35. Veronica Testa, 31 anni, Lucca

- **Chi è:** Laurea in scienze dell'alimentazione. Commessa in un negozio biologico. Obiettivo: Lavorare con persone e salute. Digitale 3/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Nutrizionista. Tratti veri: Ana 63, Rel 82, Cre 37, Cur 50, Lea 42, Met 58, Con 57.
- **Calcolato — Lampo (1ª ripetizione):** Tecnico IT 88%; Fisioterapista 88%; Infermiere 85% — in questa ripetizione lascia alla mossa 20 (duelli (A o B)). Ruolo vero 1°/3°/10°: 27%/40%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico IT 83%; Nutrizionista 82%; Farmacista 81%. Tra i 3: 55%. **Capitoli:** Nutrizionista 85%; Assistente sociale 84%; Buyer e category manager 81%; tra i 3: 100%; completa 67%; 4.8 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Le giornate che descrive sono tutte da ufficio: io lavoro con le mani e ho dovuto immaginare. Nelle ripetizioni in cui ho lasciato, è successo durante: duelli (A o B).
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Veronica

### 36. Fabio Marchetti, 36 anni, Ancona

- **Chi è:** Laurea in scienze politiche. Funzionario comunale, pratica per pratica. Obiettivo: Un lavoro dove succede qualcosa. Digitale 3/5, pazienza 3/5, computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Business developer. Tratti veri: Ana 59, Rel 69, Cre 56, Cur 77, Lea 78, Met 45, Con 39.
- **Calcolato — Lampo (1ª ripetizione):** Business developer 79%; Giornalista 79%; Imprenditore 75%. Ruolo vero 1°/3°/10°: 50%/93%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Business developer 82%; Commerciale 78%; Imprenditore 77%. Tra i 3: 80%. **Capitoli:** Business developer 87%; Imprenditore 86%; Consulente di innovazione 85%; tra i 3: 75%; completa 67%; 4.8 min.
- **Simulato — impressione:** Chiaro dal primo schermo: so cosa devo fare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 4/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Nelle ripetizioni in cui ho lasciato, è successo durante: prologo (nome, momento, settori).
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Fabio

### 37. Ilaria Bruno, 27 anni, Bologna

- **Chi è:** Laurea in scienze della formazione. Educatrice in una comunità per minori. Obiettivo: Restare nel sociale ma guadagnare di più. Digitale 4/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Assistente sociale. Tratti veri: Ana 44, Rel 95, Cre 27, Cur 33, Lea 52, Met 61, Con 57.
- **Calcolato — Lampo (1ª ripetizione):** Assistente sociale 89%; Commerciale 85%; Hotel manager 85% — in questa ripetizione lascia alla mossa 13 (duelli (A o B)). Ruolo vero 1°/3°/10°: 67%/89%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Assistente sociale 87%; Commerciale 84%; Hotel manager 83%. Tra i 3: 95%. **Capitoli:** Infermiere 86%; Assistente sociale 85%; Tecnico IT 84%; tra i 3: 100%; completa 17%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Ilaria

### 38. Enrico Basile, 33 anni, Reggio Calabria

- **Chi è:** Laurea in economia. Contabile in una ditta di trasporti. Obiettivo: Fare il commercialista. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Commercialista. Tratti veri: Ana 68, Rel 50, Cre 27, Cur 29, Lea 38, Met 86, Con 23.
- **Calcolato — Lampo (1ª ripetizione):** Commercialista 88%; Controller di gestione 88%; Responsabile qualità 86%. Ruolo vero 1°/3°/10°: 53%/67%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Commercialista 89%; Controller di gestione 88%; Product Owner 85%. Tra i 3: 65%. **Capitoli:** Impiegato amministrativo e contabile 89%; Controller di gestione 87%; Software tester (QA) 87%; tra i 3: 0%; completa 50%; 4.8 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nelle ripetizioni in cui ho lasciato, è successo durante: prologo (nome, momento, settori).
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Enrico

### 39. Cristina Fabbro, 50 anni, Padova

- **Chi è:** Laurea in farmacia. Farmacista titolare. Obiettivo: Capire se vendere la farmacia. Digitale 3/5, pazienza 3/5, telefono e computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Farmacista. Tratti veri: Ana 64, Rel 72, Cre 8, Cur 40, Lea 47, Met 87, Con 57.
- **Calcolato — Lampo (1ª ripetizione):** Farmacista 88%; Office manager 86%; Tecnico IT 84%. Ruolo vero 1°/3°/10°: 75%/75%/88% su 20 ripetizioni.
- **Calcolato — Più precisione:** Farmacista 87%; Office manager 87%; Impiegato amministrativo e contabile 85%. Tra i 3: 70%. **Capitoli:** Farmacista 90%; Office manager 88%; Responsabile qualità 88%; tra i 3: 67%; completa 50%; 5.3 min.
- **Simulato — impressione:** Chiaro dal primo schermo: so cosa devo fare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 3/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: l'email prima del report mi fa pensare a una raccolta di contatti.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Cristina

### 40. Gianluca Ferrara, 43 anni, Roma

- **Chi è:** Laurea in giurisprudenza. Avvocato d'impresa. Obiettivo: Capire se uscire dal contenzioso. Digitale 4/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Avvocato. Tratti veri: Ana 75, Rel 79, Cre 54, Cur 60, Lea 64, Met 72, Con 13.
- **Calcolato — Lampo (1ª ripetizione):** Fundraiser 88%; Consulente finanziario 86%; Insegnante 86%. Ruolo vero 1°/3°/10°: 19%/38%/75% su 20 ripetizioni.
- **Calcolato — Più precisione:** Avvocato 89%; Business Analyst 87%; Consulente finanziario 87%. Tra i 3: 55%. **Capitoli:** Avvocato 90%; Product Owner 88%; Commercialista 87%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Gianluca

### 41. Rebecca Silvestri, 24 anni, Parma

- **Chi è:** Laurea in lingue e marketing. Tirocinio nel commerciale estero. Obiettivo: Vendere, ma con le persone giuste. Digitale 5/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Account manager. Tratti veri: Ana 55, Rel 78, Cre 48, Cur 56, Lea 52, Met 52, Con 35.
- **Calcolato — Lampo (1ª ripetizione):** Customer success manager 90%; Account manager 90%; Consulente finanziario 89%. Ruolo vero 1°/3°/10°: 17%/39%/89% su 20 ripetizioni.
- **Calcolato — Più precisione:** Account manager 88%; Consulente finanziario 88%; Orientatore e career coach 88%. Tra i 3: 45%. **Capitoli:** Commerciale 89%; Business developer 87%; Assistente sociale 84%; tra i 3: 20%; completa 83%; 3.7 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Rebecca

### 42. Massimo Grassi, 56 anni, Vicenza

- **Chi è:** Diploma di geometra. Tecnico di cantiere. Obiettivo: Passare alla progettazione. Digitale 2/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Geometra e tecnico di cantiere. Tratti veri: Ana 55, Rel 56, Cre 45, Cur 36, Lea 68, Met 73, Con 85.
- **Calcolato — Lampo (1ª ripetizione):** Operations manager 86%; Geometra e tecnico di cantiere 85%; Specialista di logistica 85% — in questa ripetizione lascia alla mossa 17 (cursori). Ruolo vero 1°/3°/10°: 41%/65%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Geometra e tecnico di cantiere 87%; Operations manager 85%; Store manager 81%. Tra i 3: 80%. **Capitoli:** Store manager 88%; Geometra e tecnico di cantiere 87%; Operations manager 87%; tra i 3: 100%; completa 83%; 5.8 min.
- **Simulato — impressione:** All'inizio non ero sicuro di aver capito cosa toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Massimo

### 43. Serena Pellegrino, 38 anni, Salerno

- **Chi è:** Laurea in lettere. Insegnante di liceo. Obiettivo: Ho voglia di formazione aziendale. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Formatore. Tratti veri: Ana 57, Rel 94, Cre 73, Cur 73, Lea 60, Met 54, Con 43.
- **Calcolato — Lampo (1ª ripetizione):** Formatore 88%; Insegnante 87%; Service designer 85% — in questa ripetizione lascia alla mossa 13 (duelli (A o B)). Ruolo vero 1°/3°/10°: 44%/56%/89% su 20 ripetizioni.
- **Calcolato — Più precisione:** Formatore 86%; Insegnante 85%; Giornalista 84%. Tra i 3: 70%. **Capitoli:** Formatore 90%; Insegnante 89%; Addetto stampa e PR 88%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Serena

### 44. Claudio Rizzo, 46 anni, Milano

- **Chi è:** Laurea in ingegneria. Project manager in una società di software. Obiettivo: Capire se salire a direzione. Digitale 5/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Project manager. Tratti veri: Ana 53, Rel 61, Cre 47, Cur 30, Lea 77, Met 91, Con 44.
- **Calcolato — Lampo (1ª ripetizione):** Project manager 90%; Operations manager 89%; Specialista di logistica 87%. Ruolo vero 1°/3°/10°: 55%/95%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Project manager 89%; Product Owner 87%; Operations manager 87%. Tra i 3: 95%. **Capitoli:** Project manager 88%; Product Owner 84%; Office manager 83%; tra i 3: 100%; completa 67%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Claudio

### 45. Monica Leone, 35 anni, Pisa

- **Chi è:** Laurea in biotecnologie. Ricercatrice con contratti a termine. Obiettivo: Un lavoro stabile nella ricerca applicata. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Ricercatore scientifico. Tratti veri: Ana 79, Rel 35, Cre 72, Cur 90, Lea 28, Met 72, Con 61.
- **Calcolato — Lampo (1ª ripetizione):** Ricercatore scientifico 88%; Sviluppatore software 85%; Ingegnere progettista 84%. Ruolo vero 1°/3°/10°: 50%/88%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Ricercatore scientifico 88%; Sviluppatore software 87%; Sviluppatore front-end 83%. Tra i 3: 95%. **Capitoli:** Ricercatore scientifico 90%; Sviluppatore software 86%; Ingegnere progettista 85%; tra i 3: 100%; completa 100%; 4.3 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Monica

### 46. Gabriele Fiore, 22 anni, Napoli

- **Chi è:** Scienze motorie (3° anno). Allena i bambini a nuoto. Obiettivo: Lavorare nello sport e nella salute. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Fisioterapista. Tratti veri: Ana 51, Rel 87, Cre 30, Cur 41, Lea 52, Met 56, Con 88.
- **Calcolato — Lampo (1ª ripetizione):** Fisioterapista 85%; Educatore 83%; Event manager 83%. Ruolo vero 1°/3°/10°: 44%/69%/88% su 20 ripetizioni.
- **Calcolato — Più precisione:** Educatore 85%; Commerciale 83%; Event manager 83%. Tra i 3: 65%. **Capitoli:** Infermiere 90%; Fisioterapista 89%; Store manager 85%; tra i 3: 100%; completa 67%; 4.2 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 5/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Gabriele

### 47. Arianna Villa, 28 anni, Milano

- **Chi è:** Laurea in design del prodotto. Product designer junior. Obiettivo: Capire se diventare Product Manager. Digitale 5/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Product Manager. Tratti veri: Ana 75, Rel 84, Cre 60, Cur 76, Lea 95, Met 67, Con 46.
- **Calcolato — Lampo (1ª ripetizione):** Product Manager 88%; Product Owner 87%; Avvocato 85% — in questa ripetizione lascia alla mossa 11 (carte (sì/no)). Ruolo vero 1°/3°/10°: 56%/94%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Product Manager 88%; Business developer 84%; Avvocato 81%. Tra i 3: 100%. **Capitoli:** Product Manager 88%; Consulente finanziario 84%; Avvocato 83%; tra i 3: 100%; completa 83%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Arianna

### 48. Pietro Sanna, 60 anni, Nuoro

- **Chi è:** Licenza media. Artigiano del legno da 40 anni. Obiettivo: Restaurare mobili antichi, passare il mestiere. Digitale 1/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Restauratore (ruolo bonus). Tratti veri: Ana 55, Rel 37, Cre 77, Cur 62, Lea 26, Met 95, Con 89.
- **Calcolato — Lampo (1ª ripetizione):** Tecnico di laboratorio 85%; Ingegnere di produzione 83%; Software tester (QA) 82% — in questa ripetizione lascia alla mossa 3 (prologo (nome, momento, settori)). Ruolo vero 1°/3°/10°: 0%/75%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico di laboratorio 83%; Ingegnere progettista 82%; Software tester (QA) 79%. Tra i 3: 75%. **Capitoli:** Tecnico di laboratorio 87%; Tecnico manutentore 85%; Software tester (QA) 83%; tra i 3: 100%; completa 17%; 6.3 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: scene della giornata.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Pietro

### 49. Lucrezia Bianco, 30 anni, Torino

- **Chi è:** Laurea in giurisprudenza. Praticante in uno studio, stanca. Obiettivo: Rischio e controllo in una banca. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Risk analyst. Tratti veri: Ana 74, Rel 28, Cre 20, Cur 35, Lea 23, Met 90, Con 20.
- **Calcolato — Lampo (1ª ripetizione):** Commercialista 89%; Funzionario pubblico 89%; Business Analyst 88%. Ruolo vero 1°/3°/10°: 6%/13%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Controller di gestione 89%; Impiegato amministrativo e contabile 89%; Software tester (QA) 89%. Tra i 3: 30%. **Capitoli:** Attuario 92%; Compliance officer 89%; Revisore contabile (auditor) 89%; tra i 3: 50%; completa 67%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (2/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 2/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — Lucrezia

### 50. Edoardo Palmieri, 32 anni, Roma

- **Chi è:** Laurea in scienze politiche. Assistente parlamentare precario. Obiettivo: Un lavoro nelle istituzioni europee. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Europrogettista. Tratti veri: Ana 64, Rel 70, Cre 59, Cur 65, Lea 52, Met 82, Con 37.
- **Calcolato — Lampo (1ª ripetizione):** Europrogettista 92%; Funzionario pubblico 90%; Consulente di sostenibilità (ESG) 88% — in questa ripetizione lascia alla mossa 15 (scene della giornata). Ruolo vero 1°/3°/10°: 60%/60%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Europrogettista 94%; Funzionario pubblico 90%; Consulente di sostenibilità (ESG) 88%. Tra i 3: 70%. **Capitoli:** Europrogettista 92%; Funzionario pubblico 86%; Consulente di sostenibilità (ESG) 85%; tra i 3: 75%; completa 67%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nelle ripetizioni in cui ho lasciato, è successo durante: duelli (A o B).
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Edoardo

### 51. Greta Santoro, 25 anni, Bari

- **Chi è:** Laurea in scienze della comunicazione. Aiuta la mamma al banco del mercato. Obiettivo: Vendere online, imparare marketing. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Performance marketing specialist. Tratti veri: Ana 79, Rel 29, Cre 48, Cur 56, Lea 44, Met 75, Con 21.
- **Calcolato — Lampo (1ª ripetizione):** Performance marketing specialist 87%; Data Analyst 86%; Software tester (QA) 85% — in questa ripetizione lascia alla mossa 6 (duelli (A o B)). Ruolo vero 1°/3°/10°: 43%/86%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Software tester (QA) 88%; Performance marketing specialist 87%; Attuario 85%. Tra i 3: 95%. **Capitoli:** Performance marketing specialist 90%; Attuario 90%; Esperto di cybersecurity 88%; tra i 3: 100%; completa 67%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 5/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un collegamento con le facoltà e i primi stipendi. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Greta

### 52. Vincenzo Amato, 49 anni, Catania

- **Chi è:** Laurea in scienze agrarie. Agronomo per una cooperativa. Obiettivo: Capire se mettermi in proprio. Digitale 2/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Agronomo. Tratti veri: Ana 69, Rel 62, Cre 45, Cur 64, Lea 49, Met 55, Con 87.
- **Calcolato — Lampo (1ª ripetizione):** Tecnico manutentore 90%; Elettricista e impiantista 90%; Tecnico delle energie rinnovabili 90% — in questa ripetizione lascia alla mossa 20 (ultime domande (studi, ruolo in mente)). Ruolo vero 1°/3°/10°: 44%/75%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico delle energie rinnovabili 89%; Agronomo 88%; Elettricista e impiantista 87%. Tra i 3: 85%. **Capitoli:** Agronomo 87%; Tecnico delle energie rinnovabili 85%; Tecnico IT 80%; tra i 3: 67%; completa 50%; 5.3 min.
- **Simulato — impressione:** Ho esitato sul cursore: non avevo mai usato una barra così per rispondere. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Vincenzo

### 53. Barbara Coppola, 42 anni, Roma

- **Chi è:** Laurea in lettere. Responsabile ufficio stampa. Obiettivo: Passare a ruoli di strategia. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Addetto stampa e PR. Tratti veri: Ana 28, Rel 78, Cre 61, Cur 60, Lea 66, Met 58, Con 27.
- **Calcolato — Lampo (1ª ripetizione):** Addetto stampa e PR 90%; Formatore 88%; Insegnante 87%. Ruolo vero 1°/3°/10°: 47%/84%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Addetto stampa e PR 91%; Formatore 88%; Educatore 88%. Tra i 3: 100%. **Capitoli:** Addetto stampa e PR 87%; Formatore 86%; Insegnante 86%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Barbara

### 54. Samuele Parisi, 18 anni, Lecce

- **Chi è:** Diploma tecnico (ultimo anno). Sa riparare tutto. Obiettivo: Rilievi con i droni. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Pilota di droni per rilievi (ruolo bonus). Tratti veri: Ana 54, Rel 23, Cre 57, Cur 72, Lea 44, Met 72, Con 94.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere progettista 85%; Sviluppatore front-end 82%; Videomaker e fotografo 82%. Ruolo vero 1°/3°/10°: 0%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Ingegnere progettista 87%; Sviluppatore front-end 84%; Tecnico delle energie rinnovabili 83%. Tra i 3: 100%. **Capitoli:** Tecnico delle energie rinnovabili 89%; Tecnico manutentore 87%; Agronomo 86%; tra i 3: 100%; completa 67%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 5/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: ultime domande (studi, ruolo in mente).
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Samuele

### 55. Noemi Barone, 34 anni, Milano

- **Chi è:** Laurea in lettere. Mamma di due bimbi, lavora part-time. Obiettivo: Un ruolo flessibile, meno ore. Digitale 4/5, pazienza 1/5, solo telefono.
- **Ruolo vero / direzione:** Content strategist. Tratti veri: Ana 53, Rel 55, Cre 68, Cur 66, Lea 40, Met 58, Con 32.
- **Calcolato — Lampo (1ª ripetizione):** Social media manager 90%; UX Designer 89%; Copywriter 89% — in questa ripetizione lascia alla mossa 23 (ultime domande (studi, ruolo in mente)). Ruolo vero 1°/3°/10°: 13%/31%/81% su 20 ripetizioni.
- **Calcolato — Più precisione:** Copywriter 89%; Social media manager 89%; UX Designer 87%. Tra i 3: 30%. **Capitoli:** Content strategist 93%; Social media manager 92%; Marketing specialist 90%; tra i 3: 75%; completa 67%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Vorrei poter rifare il test tra sei mesi e vedere cosa cambia. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Noemi

### 56. Michele Cirillo, 41 anni, Napoli

- **Chi è:** Laurea in economia. Buyer in un'azienda di moda. Obiettivo: Capire se cambiare settore. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Buyer e category manager. Tratti veri: Ana 81, Rel 63, Cre 29, Cur 40, Lea 65, Met 76, Con 43.
- **Calcolato — Lampo (1ª ripetizione):** Responsabile qualità 88%; Specialista di logistica 87%; Revisore contabile (auditor) 86%. Ruolo vero 1°/3°/10°: 74%/79%/95% su 20 ripetizioni.
- **Calcolato — Più precisione:** Responsabile qualità 88%; Controller di gestione 87%; Revisore contabile (auditor) 87%. Tra i 3: 80%. **Capitoli:** Buyer e category manager 88%; Commercialista 88%; Product Owner 87%; tra i 3: 75%; completa 67%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Michele

### 57. Rita Messina, 53 anni, Siracusa

- **Chi è:** Diploma magistrale. Educatrice di asilo nido. Obiettivo: Un lavoro meno faticoso fisicamente. Digitale 2/5, pazienza 3/5, solo telefono, scettico verso l'AI.
- **Ruolo vero / direzione:** Educatore. Tratti veri: Ana 22, Rel 88, Cre 70, Cur 54, Lea 57, Met 48, Con 66.
- **Calcolato — Lampo (1ª ripetizione):** Event manager 81%; Educatore 80%; Store manager 78%. Ruolo vero 1°/3°/10°: 69%/81%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Educatore 87%; Event manager 84%; Commerciale 81%. Tra i 3: 95%. **Capitoli:** Educatore 90%; Commerciale 81%; Formatore 78%; tra i 3: 100%; completa 33%; 5.8 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 3/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Rita

### 58. Valerio Donati, 27 anni, Ravenna

- **Chi è:** Laurea in scienze ambientali. Tecnico ambientale in una multiutility. Obiettivo: Fare consulenza sull'ambiente. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Consulente di sostenibilità (ESG). Tratti veri: Ana 65, Rel 61, Cre 50, Cur 60, Lea 49, Met 71, Con 28.
- **Calcolato — Lampo (1ª ripetizione):** Consulente di sostenibilità (ESG) 90%; Funzionario pubblico 89%; Ricercatore di mercato 88%. Ruolo vero 1°/3°/10°: 5%/26%/47% su 20 ripetizioni.
- **Calcolato — Più precisione:** Business Analyst 88%; Consulente di sostenibilità (ESG) 88%; Funzionario pubblico 88%. Tra i 3: 25%. **Capitoli:** Consulente di management 90%; Avvocato 89%; Solution architect 89%; tra i 3: 25%; completa 67%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (2/5):** Non mi ci ritrovo: i tre ruoli sono lontani da ciò che faccio o voglio fare.
- **Simulato — report (utilità 2/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — Valerio

### 59. Teresa Giordano, 39 anni, Taranto

- **Chi è:** Laurea in infermieristica. Coordinatrice di reparto. Obiettivo: Voglio lasciare l'ospedale. Digitale 3/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Medico. Tratti veri: Ana 83, Rel 68, Cre 23, Cur 66, Lea 55, Met 64, Con 75.
- **Calcolato — Lampo (1ª ripetizione):** Agronomo 86%; Fisioterapista 83%; Tecnico IT 81%. Ruolo vero 1°/3°/10°: 21%/50%/71% su 20 ripetizioni.
- **Calcolato — Più precisione:** Agronomo 87%; Tecnico delle energie rinnovabili 83%; Fisioterapista 82%. Tra i 3: 35%. **Capitoli:** Medico 88%; Ingegnere di produzione 87%; Agronomo 86%; tra i 3: 100%; completa 50%; 4.8 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Le giornate che descrive sono tutte da ufficio: io lavoro con le mani e ho dovuto immaginare. Nelle ripetizioni in cui ho lasciato, è successo durante: ultime domande (studi, ruolo in mente).
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Teresa

### 60. Cesare Bonetti, 44 anni, Cremona

- **Chi è:** Laurea in economia. Direttore di un hotel di medie dimensioni. Obiettivo: Capire se passo al management di catena. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Hotel manager. Tratti veri: Ana 46, Rel 95, Cre 32, Cur 43, Lea 60, Met 71, Con 58.
- **Calcolato — Lampo (1ª ripetizione):** Hotel manager 88%; Office manager 88%; Project manager 87%. Ruolo vero 1°/3°/10°: 53%/87%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Office manager 88%; Farmacista 87%; Hotel manager 87%. Tra i 3: 95%. **Capitoli:** Hotel manager 92%; Assistente sociale 90%; Commerciale 88%; tra i 3: 100%; completa 33%; 4.3 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: scene della giornata.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Cesare

### 61. Marina Pace, 37 anni, Pescara

- **Chi è:** Laurea in lingue. Agente di viaggi in un'agenzia. Obiettivo: Un lavoro nel turismo ma creativo. Digitale 4/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Travel designer. Tratti veri: Ana 40, Rel 65, Cre 95, Cur 79, Lea 52, Met 61, Con 44.
- **Calcolato — Lampo (1ª ripetizione):** Architetto 87%; Art director 87%; Graphic e UI designer 87%. Ruolo vero 1°/3°/10°: 0%/25%/81% su 20 ripetizioni.
- **Calcolato — Più precisione:** Art director 87%; Copywriter 85%; Architetto 84%. Tra i 3: 50%. **Capitoli:** Copywriter 90%; Travel designer 87%; UX Designer 86%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (2/5):** I tre ruoli non sono sbagliati ma non sono "io": mi aspettavo di vedere il mio.
- **Simulato — report (utilità 2/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — Marina

### 62. Alberto Zanetti, 31 anni, Bolzano

- **Chi è:** Laurea in ingegneria energetica. Tecnico di impianti fotovoltaici. Obiettivo: Capire se fare l'ingegnere progettista. Digitale 4/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Ingegnere progettista. Tratti veri: Ana 87, Rel 28, Cre 70, Cur 59, Lea 38, Met 81, Con 64.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere progettista 88%; Ingegnere di produzione 87%; Software tester (QA) 84%. Ruolo vero 1°/3°/10°: 39%/61%/78% su 20 ripetizioni.
- **Calcolato — Più precisione:** Ingegnere progettista 88%; Ingegnere di produzione 87%; Cloud e DevOps engineer 83%. Tra i 3: 70%. **Capitoli:** Ingegnere progettista 88%; Ingegnere di produzione 85%; Software tester (QA) 82%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Le giornate che descrive sono tutte da ufficio: io lavoro con le mani e ho dovuto immaginare. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Alberto

### 63. Federica Marchi, 26 anni, Roma

- **Chi è:** Laurea in psicologia. Tirocinio post laurea in un servizio sociale. Obiettivo: Psicologa clinica o HR?. Digitale 5/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Psicologo. Tratti veri: Ana 66, Rel 80, Cre 56, Cur 69, Lea 47, Met 55, Con 32.
- **Calcolato — Lampo (1ª ripetizione):** Consulente di management 89%; Avvocato 88%; Solution architect 87%. Ruolo vero 1°/3°/10°: 44%/67%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Avvocato 89%; Consulente di management 88%; Psicologo 88%. Tra i 3: 80%. **Capitoli:** Orientatore e career coach 91%; Psicologo 91%; Formatore 87%; tra i 3: 100%; completa 67%; 3.7 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Federica

### 64. Antonio Sorrentino, 35 anni, Napoli

- **Chi è:** Diploma di maturità. Commesso in un negozio di telefonia. Obiettivo: Un lavoro di tecnologia, ma non da laureato. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Tecnico IT. Tratti veri: Ana 54, Rel 59, Cre 16, Cur 54, Lea 36, Met 70, Con 68.
- **Calcolato — Lampo (1ª ripetizione):** Tecnico delle energie rinnovabili 90%; Tecnico manutentore 89%; Agronomo 88%. Ruolo vero 1°/3°/10°: 44%/56%/83% su 20 ripetizioni.
- **Calcolato — Più precisione:** Agronomo 87%; Tecnico delle energie rinnovabili 85%; Tecnico IT 83%. Tra i 3: 75%. **Capitoli:** Tecnico IT 87%; Farmacista 86%; Tecnico di laboratorio 85%; tra i 3: 50%; completa 67%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Antonio

### 65. Carlotta Rossetti, 29 anni, Torino

- **Chi è:** Laurea in comunicazione. Account in un'agenzia pubblicitaria. Obiettivo: Direzione creativa o gestione clienti. Digitale 5/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Art director. Tratti veri: Ana 27, Rel 44, Cre 85, Cur 53, Lea 60, Met 47, Con 41.
- **Calcolato — Lampo (1ª ripetizione):** Art director 92%; Copywriter 87%; Architetto 84% — in questa ripetizione lascia alla mossa 15 (scene della giornata). Ruolo vero 1°/3°/10°: 100%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Art director 90%; Copywriter 87%; Imprenditore 82%. Tra i 3: 90%. **Capitoli:** Art director 90%; Copywriter 84%; Brand manager 81%; tra i 3: 100%; completa 50%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nelle ripetizioni in cui ho lasciato, è successo durante: prologo (nome, momento, settori).
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Carlotta

### 66. Dario Mele, 57 anni, Brindisi

- **Chi è:** Laurea in giurisprudenza. Funzionario di ente locale. Obiettivo: Consulenza in pensione anticipata. Digitale 2/5, pazienza 3/5, computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Consulente di management. Tratti veri: Ana 82, Rel 68, Cre 54, Cur 72, Lea 70, Met 67, Con 36.
- **Calcolato — Lampo (1ª ripetizione):** Analista finanziario 90%; Data Analyst 90%; Performance marketing specialist 88%. Ruolo vero 1°/3°/10°: 6%/44%/69% su 20 ripetizioni.
- **Calcolato — Più precisione:** Analista finanziario 88%; Avvocato 88%; Solution architect 88%. Tra i 3: 50%. **Capitoli:** Avvocato 90%; Consulente di management 90%; Solution architect 89%; tra i 3: 100%; completa 50%; 5.8 min.
- **Simulato — impressione:** All'inizio non ero sicuro di aver capito cosa toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Non c'è quello che faccio davvero; ci sono ruoli parenti.
- **Simulato — report (utilità 2/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — Dario

### 67. Angela Rao, 32 anni, Milano

- **Chi è:** Laurea in design. Designer di interfacce, precaria. Obiettivo: Capire se UX research fa per me. Digitale 5/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** UX Researcher. Tratti veri: Ana 76, Rel 78, Cre 67, Cur 91, Lea 30, Met 65, Con 39.
- **Calcolato — Lampo (1ª ripetizione):** UX Researcher 88%; Ricercatore di mercato 84%; Consulente di sostenibilità (ESG) 83%. Ruolo vero 1°/3°/10°: 88%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** UX Researcher 87%; Travel designer 85%; Giornalista 84%. Tra i 3: 100%. **Capitoli:** UX Researcher 91%; Ricercatore di mercato 89%; AI engineer 85%; tra i 3: 100%; completa 83%; 3.8 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Angela

### 68. Mauro Fabiani, 51 anni, Perugia

- **Chi è:** Diploma di perito. Responsabile qualità in un'azienda alimentare. Obiettivo: Un ruolo con più strategia. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Responsabile qualità. Tratti veri: Ana 80, Rel 38, Cre 28, Cur 42, Lea 60, Met 95, Con 62.
- **Calcolato — Lampo (1ª ripetizione):** Responsabile qualità 88%; Specialista di logistica 87%; Software tester (QA) 85%. Ruolo vero 1°/3°/10°: 71%/88%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Elettricista e impiantista 87%; Geometra e tecnico di cantiere 87%; Ingegnere di produzione 87%. Tra i 3: 85%. **Capitoli:** Responsabile qualità 91%; Controller di gestione 90%; Software tester (QA) 90%; tra i 3: 100%; completa 67%; 5.3 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Le giornate che descrive sono tutte da ufficio: io lavoro con le mani e ho dovuto immaginare. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Mauro

### 69. Debora Silvestri, 21 anni, Pavia

- **Chi è:** Biotecnologie (2° anno). Studia molto, poca idea dopo. Obiettivo: Lavorare all'aperto, con la natura. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Guida naturalistica (ruolo bonus). Tratti veri: Ana 38, Rel 72, Cre 57, Cur 77, Lea 62, Met 31, Con 86.
- **Calcolato — Lampo (1ª ripetizione):** Educatore 84%; Videomaker e fotografo 79%; Formatore 74%. Ruolo vero 1°/3°/10°: 0%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Videomaker e fotografo 83%; Educatore 81%; Chef 75%. Tra i 3: 95%. **Capitoli:** Educatore 81%; Imprenditore 76%; Giornalista 75%; tra i 3: 100%; completa 67%; 4.2 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Debora

### 70. Salvatore Costanzo, 34 anni, Palermo

- **Chi è:** Laurea in ingegneria. Sviluppatore in un'azienda sanitaria. Obiettivo: Lavorare sull'intelligenza artificiale. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** AI engineer. Tratti veri: Ana 87, Rel 35, Cre 53, Cur 85, Lea 36, Met 67, Con 42.
- **Calcolato — Lampo (1ª ripetizione):** AI engineer 92%; Data Scientist 91%; Ricercatore scientifico 90%. Ruolo vero 1°/3°/10°: 29%/53%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** AI engineer 93%; Data Scientist 92%; Ricercatore scientifico 88%. Tra i 3: 70%. **Capitoli:** Esperto di cybersecurity 90%; Ricercatore scientifico 90%; Sviluppatore software 89%; tra i 3: 67%; completa 50%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Salvatore

### 71. Roberta Piazza, 40 anni, Milano

- **Chi è:** Laurea in scienze politiche. Event manager, mamma di una bimba. Obiettivo: Meno viaggi e orari prevedibili. Digitale 5/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Event manager. Tratti veri: Ana 37, Rel 91, Cre 63, Cur 42, Lea 82, Met 73, Con 80.
- **Calcolato — Lampo (1ª ripetizione):** Educatore 82%; Event manager 81%; Commerciale 81% — in questa ripetizione lascia alla mossa 14 (cursori). Ruolo vero 1°/3°/10°: 23%/62%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Commerciale 84%; Event manager 84%; Educatore 83%. Tra i 3: 85%. **Capitoli:** Event manager 88%; Store manager 83%; Educatore 82%; tra i 3: 100%; completa 83%; 3.8 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Roberta

### 72. Emanuele Loi, 28 anni, Cagliari

- **Chi è:** Laurea in informatica. Sviluppatore front-end remoto. Obiettivo: Meno creare, più verificare. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Software tester (QA). Tratti veri: Ana 70, Rel 47, Cre 26, Cur 48, Lea 28, Met 83, Con 46.
- **Calcolato — Lampo (1ª ripetizione):** Software tester (QA) 90%; Farmacista 87%; Impiegato amministrativo e contabile 87%. Ruolo vero 1°/3°/10°: 68%/89%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Software tester (QA) 90%; Revisore contabile (auditor) 88%; Responsabile qualità 88%. Tra i 3: 90%. **Capitoli:** Software tester (QA) 91%; Controller di gestione 89%; Impiegato amministrativo e contabile 89%; tra i 3: 100%; completa 67%; 3.8 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un riferimento alle aziende che assumono. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Emanuele

### 73. Ginevra Mazza, 24 anni, Siena

- **Chi è:** Laurea in storia dell'arte. Ricercatrice precaria. Obiettivo: Lavorare in una casa d'aste. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Curatore museale (ruolo bonus). Tratti veri: Ana 61, Rel 65, Cre 71, Cur 83, Lea 48, Met 72, Con 44.
- **Calcolato — Lampo (1ª ripetizione):** Consulente di sostenibilità (ESG) 88%; Ricercatore di mercato 87%; Esperto di cybersecurity 87%. Ruolo vero 1°/3°/10°: 0%/75%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Europrogettista 85%; Consulente di sostenibilità (ESG) 85%; Ricercatore scientifico 84%. Tra i 3: 70%. **Capitoli:** Giornalista 88%; UX Researcher 85%; Consulente di sostenibilità (ESG) 84%; tra i 3: 100%; completa 50%; 4.2 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (2/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 3/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — Ginevra

### 74. Franco Bianchi, 62 anni, Alessandria

- **Chi è:** Diploma di ragioneria. Revisore dei conti, prepensionamento. Obiettivo: Un'attività da pensionato attivo. Digitale 2/5, pazienza 3/5, computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Revisore contabile (auditor). Tratti veri: Ana 76, Rel 39, Cre 22, Cur 38, Lea 33, Met 89, Con 21.
- **Calcolato — Lampo (1ª ripetizione):** Controller di gestione 92%; Revisore contabile (auditor) 92%; Compliance officer 90%. Ruolo vero 1°/3°/10°: 21%/58%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Controller di gestione 93%; Revisore contabile (auditor) 92%; Commercialista 92%. Tra i 3: 70%. **Capitoli:** Revisore contabile (auditor) 92%; Risk analyst 91%; Controller di gestione 90%; tra i 3: 100%; completa 50%; 5.8 min.
- **Simulato — impressione:** Un po' di fatica a capire cosa vuol dire "trascinare" per rispondere. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 2/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — Franco

### 75. Jessica Murgia, 27 anni, Olbia

- **Chi è:** Laurea in turismo. Receptionist stagionale. Obiettivo: Un lavoro tutto l'anno. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Hotel manager. Tratti veri: Ana 33, Rel 83, Cre 38, Cur 55, Lea 72, Met 64, Con 58.
- **Calcolato — Lampo (1ª ripetizione):** Commerciale 88%; Assistente sociale 85%; Recruiter 85% — in questa ripetizione lascia alla mossa 7 (cursori). Ruolo vero 1°/3°/10°: 46%/77%/85% su 20 ripetizioni.
- **Calcolato — Più precisione:** Commerciale 87%; Hotel manager 86%; Store manager 85%. Tra i 3: 75%. **Capitoli:** Commerciale 87%; Hotel manager 85%; Assistente sociale 85%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Jessica

### 76. Leonardo Cassano, 43 anni, Roma

- **Chi è:** Laurea in economia. Consulente in una big four, 70 ore a settimana. Obiettivo: Uscire dalla consulenza. Digitale 5/5, pazienza 2/5, telefono e computer.
- **Ruolo vero / direzione:** Controller di gestione. Tratti veri: Ana 94, Rel 39, Cre 25, Cur 28, Lea 44, Met 77, Con 34.
- **Calcolato — Lampo (1ª ripetizione):** Attuario 87%; Software tester (QA) 87%; Impiegato amministrativo e contabile 85%. Ruolo vero 1°/3°/10°: 25%/50%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Responsabile qualità 88%; Controller di gestione 87%; Revisore contabile (auditor) 87%. Tra i 3: 60%. **Capitoli:** Controller di gestione 89%; Revisore contabile (auditor) 88%; Risk analyst 88%; tra i 3: 67%; completa 50%; 3.8 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Ci sono vicino, ma mi sarei aspettato un risultato più netto." — Leonardo

### 77. Mara Donato, 36 anni, Napoli

- **Chi è:** Laurea in lingue. Customer care per un e-commerce. Obiettivo: Diventare responsabile del servizio clienti. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Customer success manager. Tratti veri: Ana 46, Rel 95, Cre 35, Cur 57, Lea 44, Met 77, Con 32.
- **Calcolato — Lampo (1ª ripetizione):** HR generalist 90%; Account manager 88%; Customer success manager 88%. Ruolo vero 1°/3°/10°: 36%/71%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** HR generalist 89%; Customer success manager 88%; Project manager 88%. Tra i 3: 80%. **Capitoli:** Recruiter 90%; Account manager 88%; HR generalist 88%; tra i 3: 100%; completa 33%; 4.3 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nelle ripetizioni in cui ho lasciato, è successo durante: prologo (nome, momento, settori).
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Mara

### 78. Fulvio Ferri, 47 anni, Salerno

- **Chi è:** Diploma agrario. Gestisce un negozio di ferramenta. Obiettivo: Cosa succede se il negozio chiude. Digitale 2/5, pazienza 2/5, solo telefono, scettico verso l'AI.
- **Ruolo vero / direzione:** Store manager. Tratti veri: Ana 49, Rel 75, Cre 30, Cur 41, Lea 76, Met 77, Con 86.
- **Calcolato — Lampo (1ª ripetizione):** Geometra e tecnico di cantiere 84%; Responsabile qualità 84%; Impiegato amministrativo e contabile 82%. Ruolo vero 1°/3°/10°: 56%/75%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Geometra e tecnico di cantiere 86%; Office manager 85%; Elettricista e impiantista 84%. Tra i 3: 85%. **Capitoli:** Store manager 90%; Geometra e tecnico di cantiere 83%; Operations manager 83%; tra i 3: 67%; completa 50%; 5.3 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 3/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Fulvio

### 79. Aurora Gallo, 20 anni, Roma

- **Chi è:** Lettere (1° anno). Studia e fa le recensioni di libri. Obiettivo: Scrivere e spiegare per mestiere. Digitale 5/5, pazienza 4/5, solo telefono.
- **Ruolo vero / direzione:** Divulgatore scientifico (ruolo bonus). Tratti veri: Ana 58, Rel 66, Cre 75, Cur 86, Lea 43, Met 44, Con 18.
- **Calcolato — Lampo (1ª ripetizione):** Giornalista 90%; Consulente di innovazione 87%; Travel designer 84%. Ruolo vero 1°/3°/10°: 0%/88%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Giornalista 88%; Consulente di innovazione 87%; Travel designer 85%. Tra i 3: 95%. **Capitoli:** Giornalista 89%; Consulente di innovazione 88%; Social media manager 87%; tra i 3: 100%; completa 83%; 3.7 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 5/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato vorrei una strada: cosa studiare, quali stage. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Aurora

### 80. Manuel Greco, 25 anni, Napoli

- **Chi è:** Laurea in informatica. Cerca il primo lavoro dev. Obiettivo: Sicurezza informatica. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Esperto di cybersecurity. Tratti veri: Ana 85, Rel 35, Cre 43, Cur 67, Lea 33, Met 82, Con 27.
- **Calcolato — Lampo (1ª ripetizione):** Data Analyst 93%; Esperto di cybersecurity 90%; Performance marketing specialist 89%. Ruolo vero 1°/3°/10°: 6%/59%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Data Analyst 93%; Esperto di cybersecurity 92%; Performance marketing specialist 89%. Tra i 3: 70%. **Capitoli:** Esperto di cybersecurity 90%; Data Scientist 89%; AI engineer 89%; tra i 3: 100%; completa 67%; 3.7 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Manuel

### 81. Tiziana Conte, 45 anni, Lecce

- **Chi è:** Laurea in lingue. Impiegata HR in una PMI. Obiettivo: Passare a formazione e sviluppo. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Orientatore e career coach. Tratti veri: Ana 33, Rel 95, Cre 55, Cur 70, Lea 45, Met 49, Con 25.
- **Calcolato — Lampo (1ª ripetizione):** Orientatore e career coach 94%; Addetto stampa e PR 90%; Insegnante 90%. Ruolo vero 1°/3°/10°: 35%/47%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Orientatore e career coach 94%; Addetto stampa e PR 90%; Insegnante 89%. Tra i 3: 55%. **Capitoli:** Orientatore e career coach 92%; Recruiter 90%; Addetto stampa e PR 89%; tra i 3: 50%; completa 67%; 4.8 min.
- **Simulato — impressione:** Chiaro dal primo schermo: so cosa devo fare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Non c'è quello che faccio davvero; ci sono ruoli parenti.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un riferimento alle aziende che assumono. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Tiziana

### 82. Gaia Marino, 33 anni, Bologna

- **Chi è:** Laurea in scienze della comunicazione. Wedding planner part-time. Obiettivo: Un lavoro creativo con orari decenti. Digitale 5/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Organizzatore di festival (ruolo bonus). Tratti veri: Ana 52, Rel 90, Cre 80, Cur 70, Lea 78, Met 66, Con 64.
- **Calcolato — Lampo (1ª ripetizione):** Formatore 89%; Addetto stampa e PR 88%; Insegnante 88%. Ruolo vero 1°/3°/10°: 0%/82%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Business developer 86%; Imprenditore 85%; Formatore 85%. Tra i 3: 85%. **Capitoli:** Insegnante 93%; Addetto stampa e PR 92%; Formatore 91%; tra i 3: 100%; completa 67%; 3.8 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (2/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 2/5):** Dal risultato non è chiaro cosa fare lunedì mattina.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Non mi ci ritrovo: sembra un test fatto per chi lavora in ufficio." — Gaia

### 83. Nadia Ferraro, 38 anni, Cosenza

- **Chi è:** Laurea in economia. Segretaria amministrativa. Obiettivo: Passare a contabilità e fisco. Digitale 3/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Commercialista. Tratti veri: Ana 78, Rel 63, Cre 18, Cur 30, Lea 45, Met 91, Con 17.
- **Calcolato — Lampo (1ª ripetizione):** Commercialista 89%; Responsabile qualità 88%; Controller di gestione 87%. Ruolo vero 1°/3°/10°: 60%/70%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Impiegato amministrativo e contabile 89%; Controller di gestione 87%; Responsabile qualità 87%. Tra i 3: 70%. **Capitoli:** Commercialista 92%; Controller di gestione 88%; Compliance officer 88%; tra i 3: 100%; completa 83%; 4.8 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** Mi sono riconosciuto subito nel primo risultato, e anche negli altri due.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Nadia

### 84. Kevin Bassi, 22 anni, Rimini

- **Chi è:** Diploma alberghiero. Fa la stagione in un resort. Obiettivo: Capire cosa fare dopo la stagione. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Sommelier (ruolo bonus). Tratti veri: Ana 60, Rel 72, Cre 59, Cur 75, Lea 50, Met 51, Con 85.
- **Calcolato — Lampo (1ª ripetizione):** Agronomo 81%; Elettricista e impiantista 78%; Fisioterapista 73%. Ruolo vero 1°/3°/10°: 0%/75%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Educatore 78%; Fisioterapista 78%; Agronomo 76%. Tra i 3: 85%. **Capitoli:** Fisioterapista 83%; Tecnico IT 81%; Educatore 81%; tra i 3: 60%; completa 83%; 4.2 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Kevin

### 85. Manola Cecchi, 59 anni, Livorno

- **Chi è:** Diploma magistrale. Ex segretaria, in cerca di lavoro. Obiettivo: Rimettermi in gioco a 59 anni. Digitale 2/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Office manager. Tratti veri: Ana 34, Rel 74, Cre 26, Cur 38, Lea 67, Met 95, Con 62.
- **Calcolato — Lampo (1ª ripetizione):** Office manager 91%; Project manager 88%; Operations manager 88%. Ruolo vero 1°/3°/10°: 47%/73%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Office manager 93%; Operations manager 87%; Project manager 87%. Tra i 3: 80%. **Capitoli:** Office manager 92%; Hotel manager 86%; Store manager 85%; tra i 3: 100%; completa 17%; 5.8 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (4/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Manola

### 86. Piero Valenti, 37 anni, Torino

- **Chi è:** Laurea in matematica. Attuario in una compagnia di assicurazioni. Obiettivo: Capire se passo a ruoli di prodotto. Digitale 4/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Attuario. Tratti veri: Ana 94, Rel 28, Cre 10, Cur 47, Lea 27, Met 74, Con 5.
- **Calcolato — Lampo (1ª ripetizione):** Attuario 90%; Data Analyst 90%; Cloud e DevOps engineer 88%. Ruolo vero 1°/3°/10°: 17%/28%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Attuario 91%; Data Analyst 91%; Revisore contabile (auditor) 90%. Tra i 3: 60%. **Capitoli:** Attuario 92%; Risk analyst 91%; Revisore contabile (auditor) 88%; tra i 3: 100%; completa 83%; 4.3 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Piero

### 87. Chiara D'Angelo, 30 anni, Pescara

- **Chi è:** Laurea in architettura. Disegnatrice CAD in uno studio. Obiettivo: Progettare cose che si usano. Digitale 4/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** UX Designer. Tratti veri: Ana 57, Rel 64, Cre 85, Cur 70, Lea 27, Met 64, Con 44.
- **Calcolato — Lampo (1ª ripetizione):** UX Designer 88%; Graphic e UI designer 88%; Copywriter 87%. Ruolo vero 1°/3°/10°: 38%/69%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Copywriter 90%; UX Designer 88%; Architetto 85%. Tra i 3: 65%. **Capitoli:** UX Designer 87%; Copywriter 85%; Giornalista 85%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Chiara

### 88. Gennaro Esposito, 41 anni, Napoli

- **Chi è:** Diploma di perito. Titolare di un'officina. Obiettivo: Ampliare e metterla davvero in proprio. Digitale 2/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Imprenditore. Tratti veri: Ana 50, Rel 72, Cre 88, Cur 95, Lea 93, Met 42, Con 38.
- **Calcolato — Lampo (1ª ripetizione):** Brand manager 85%; Art director 84%; Business developer 81%. Ruolo vero 1°/3°/10°: 53%/67%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Art director 85%; Brand manager 85%; Service designer 83%. Tra i 3: 80%. **Capitoli:** Business developer 87%; Imprenditore 87%; Consulente di innovazione 85%; tra i 3: 100%; completa 33%; 5.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Le scene sono da ufficio: nel mio mestiere le cose vanno diversamente. Nelle ripetizioni in cui ho lasciato, è successo durante: cursori.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Gennaro

### 89. Sabrina Testi, 35 anni, Milano

- **Chi è:** Laurea in lettere. Responsabile risorse umane. Obiettivo: Passare dalle persone ai processi. Digitale 5/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Business Analyst. Tratti veri: Ana 71, Rel 68, Cre 36, Cur 60, Lea 49, Met 70, Con 42.
- **Calcolato — Lampo (1ª ripetizione):** Nutrizionista 85%; Business Analyst 85%; Buyer e category manager 85%. Ruolo vero 1°/3°/10°: 11%/28%/78% su 20 ripetizioni.
- **Calcolato — Più precisione:** Nutrizionista 88%; Business Analyst 86%; Buyer e category manager 85%. Tra i 3: 30%. **Capitoli:** Business Analyst 88%; Funzionario pubblico 87%; Revisore contabile (auditor) 86%; tra i 3: 67%; completa 50%; 3.8 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (2/5):** Mi riconosco a metà: il tipo di lavoro è giusto, il ruolo preciso no.
- **Simulato — report (utilità 2/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Divertente, ma i ruoli non c'entrano con me." — Sabrina

### 90. Ettore Longhi, 29 anni, Roma

- **Chi è:** Laurea in economia. Analista in una banca, ritmi pessimi. Obiettivo: Un lavoro con i dati, meno finanza. Digitale 5/5, pazienza 4/5, computer.
- **Ruolo vero / direzione:** Data Analyst. Tratti veri: Ana 95, Rel 29, Cre 35, Cur 55, Lea 32, Met 70, Con 32.
- **Calcolato — Lampo (1ª ripetizione):** Esperto di cybersecurity 90%; Cloud e DevOps engineer 90%; Data Analyst 89%. Ruolo vero 1°/3°/10°: 47%/84%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Data Analyst 93%; Data Scientist 92%; Esperto di cybersecurity 91%. Tra i 3: 95%. **Capitoli:** Attuario 92%; Risk analyst 90%; Cloud e DevOps engineer 88%; tra i 3: 100%; completa 33%; 3.8 min.
- **Simulato — impressione:** Interfaccia pulita, moderna: mi dà l'idea di un prodotto serio. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un aiuto concreto per cambiare senza perdere reddito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Ettore

### 91. Ludovica Bernardi, 32 anni, Milano

- **Chi è:** Laurea in fisica. Ricercatrice che lascia l'accademia. Obiettivo: Capire dove posso essere utile. Digitale 5/5, pazienza 4/5, telefono e computer, scettico verso l'AI.
- **Ruolo vero / direzione:** Data Scientist. Tratti veri: Ana 86, Rel 38, Cre 56, Cur 78, Lea 19, Met 68, Con 23.
- **Calcolato — Lampo (1ª ripetizione):** Data Analyst 91%; Data Scientist 91%; Esperto di cybersecurity 90%. Ruolo vero 1°/3°/10°: 28%/72%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Data Scientist 94%; Data Analyst 93%; AI engineer 90%. Tra i 3: 100%. **Capitoli:** Data Scientist 90%; AI engineer 90%; Performance marketing specialist 87%; tra i 3: 100%; completa 67%; 3.8 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (3/5):** Il mio ruolo c'è, ma non al primo posto: rimane un dubbio su quanto siano precise le percentuali. Le percentuali sono tutte tra l'85 e il 90: mi sembra poco credibile che sia tutto così vicino.
- **Simulato — report (utilità 3/5):** Scoprire che il report lo scrive un'AI mi mette in guardia: voglio capire cosa è calcolato e cosa è inventato.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Attrito: l'email prima del report mi fa pensare a una raccolta di contatti.
- **Frase:** "Se il report lo scrive una macchina, almeno mi dica da dove viene ogni cosa." — Ludovica

### 92. Armando Cesari, 54 anni, Ferrara

- **Chi è:** Laurea in ingegneria. Direttore di stabilimento. Obiettivo: Fare il consulente per piccole imprese. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Operations manager. Tratti veri: Ana 65, Rel 57, Cre 32, Cur 38, Lea 85, Met 82, Con 74.
- **Calcolato — Lampo (1ª ripetizione):** Store manager 87%; Operations manager 85%; Geometra e tecnico di cantiere 83%. Ruolo vero 1°/3°/10°: 31%/75%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Geometra e tecnico di cantiere 87%; Operations manager 85%; Store manager 83%. Tra i 3: 85%. **Capitoli:** Operations manager 92%; Specialista di logistica 90%; Office manager 87%; tra i 3: 100%; completa 100%; 5.3 min.
- **Simulato — impressione:** Si capisce subito, e il "circa 20 mosse" mi tranquillizza. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Armando

### 93. Daria Valentini, 23 anni, Trento

- **Chi è:** Laurea in design. Freelance da pochi mesi. Obiettivo: Capire se serve un lavoro vero. Digitale 5/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Videomaker e fotografo. Tratti veri: Ana 28, Rel 41, Cre 83, Cur 59, Lea 35, Met 51, Con 87.
- **Calcolato — Lampo (1ª ripetizione):** Videomaker e fotografo 92%; Graphic e UI designer 91%; Architetto 87%. Ruolo vero 1°/3°/10°: 71%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Videomaker e fotografo 93%; Graphic e UI designer 89%; Architetto 86%. Tra i 3: 100%. **Capitoli:** Videomaker e fotografo 91%; Graphic e UI designer 88%; Architetto 84%; tra i 3: 100%; completa 17%; 3.7 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 5/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mi manca un collegamento con le facoltà e i primi stipendi. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Daria

### 94. Raffaele Tedesco, 31 anni, Caserta

- **Chi è:** Laurea in economia. Rappresentante commerciale. Obiettivo: Un ruolo commerciale con clienti importanti. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Commerciale. Tratti veri: Ana 43, Rel 75, Cre 43, Cur 54, Lea 78, Met 36, Con 52.
- **Calcolato — Lampo (1ª ripetizione):** Commerciale 90%; Business developer 82%; Assistente sociale 81% — in questa ripetizione lascia alla mossa 2 (prologo (nome, momento, settori)). Ruolo vero 1°/3°/10°: 53%/88%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Commerciale 91%; Assistente sociale 83%; Educatore 82%. Tra i 3: 95%. **Capitoli:** Commerciale 87%; Business developer 85%; Educatore 79%; tra i 3: 100%; completa 50%; 4.3 min.
- **Simulato — impressione:** Su schermo piccolo il testo è leggibile, ma la lista dei settori è lunga da scorrere con il pollice. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Attrito: la lista dei 13 settori è lunga da scorrere sul telefono.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Raffaele

### 95. Elisa Moro, 39 anni, Padova

- **Chi è:** Laurea in scienze dell'educazione. Insegnante di sostegno. Obiettivo: Capire se continuare. Digitale 4/5, pazienza 2/5, solo telefono.
- **Ruolo vero / direzione:** Insegnante. Tratti veri: Ana 55, Rel 93, Cre 54, Cur 64, Lea 62, Met 59, Con 37.
- **Calcolato — Lampo (1ª ripetizione):** Fundraiser 88%; Commerciale 85%; Product Manager 85%. Ruolo vero 1°/3°/10°: 7%/67%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Fundraiser 87%; Commerciale 86%; Insegnante 83%. Tra i 3: 75%. **Capitoli:** Fundraiser 90%; Insegnante 89%; Addetto stampa e PR 88%; tra i 3: 67%; completa 50%; 4.3 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è veloce ma venti mosse, tra un figlio e una pentola sul fuoco, sono tante.
- **Simulato — fiducia e riconoscimento (3/5):** Tra i tre ci sono: i primi due mi sembrano vicini, il terzo meno.
- **Simulato — report (utilità 3/5):** Utile come spunto, ma vorrei esempi concreti di aziende e di percorsi reali.
- **Simulato — cosa manca:** Vorrei vedere il confronto con il mio lavoro di oggi: cosa cambierebbe davvero. Nelle ripetizioni in cui ho lasciato, è successo durante: carte (sì/no).
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Elisa

### 96. Domenico Russo, 50 anni, Reggio Calabria

- **Chi è:** Laurea in giurisprudenza. Avvocato in un piccolo studio. Obiettivo: Meno udienze, più consulenza. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Avvocato. Tratti veri: Ana 87, Rel 73, Cre 52, Cur 49, Lea 54, Met 75, Con 29.
- **Calcolato — Lampo (1ª ripetizione):** Nutrizionista 88%; Customer success manager 87%; Recruiter 86%. Ruolo vero 1°/3°/10°: 63%/63%/63% su 20 ripetizioni.
- **Calcolato — Più precisione:** Business Analyst 87%; Customer success manager 86%; Nutrizionista 86%. Tra i 3: 65%. **Capitoli:** Commercialista 90%; Avvocato 88%; Controller di gestione 87%; tra i 3: 100%; completa 50%; 5.3 min.
- **Simulato — impressione:** Chiaro dal primo schermo: so cosa devo fare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Ci ha preso: conosce il mio lavoro meglio di quanto me lo aspettassi.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mi manca un riferimento alle aziende che assumono. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Domenico

### 97. Cinzia Pastore, 43 anni, Cagliari

- **Chi è:** Laurea in scienze politiche. Fundraiser in un'associazione. Obiettivo: Passare al privato. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Fundraiser. Tratti veri: Ana 42, Rel 95, Cre 57, Cur 44, Lea 69, Met 48, Con 18.
- **Calcolato — Lampo (1ª ripetizione):** Fundraiser 90%; HR generalist 88%; Account manager 88% — in questa ripetizione lascia alla mossa 3 (prologo (nome, momento, settori)). Ruolo vero 1°/3°/10°: 71%/88%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Fundraiser 91%; Addetto stampa e PR 87%; Insegnante 86%. Tra i 3: 85%. **Capitoli:** Fundraiser 87%; Commerciale 84%; Addetto stampa e PR 82%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 5/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nessun attrito forte; il punto più lento è la richiesta dell'email dopo il risultato.
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Cinzia

### 98. Tobia Pinna, 26 anni, Sassari

- **Chi è:** Laurea in lettere. Lavora in un negozio di fumetti. Obiettivo: Fare il game designer. Digitale 5/5, pazienza 4/5, telefono e computer.
- **Ruolo vero / direzione:** Game designer (ruolo bonus). Tratti veri: Ana 52, Rel 32, Cre 89, Cur 77, Lea 52, Met 67, Con 29.
- **Calcolato — Lampo (1ª ripetizione):** Content strategist 86%; Art director 85%; Brand manager 81%. Ruolo vero 1°/3°/10°: 0%/100%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Copywriter 87%; Content strategist 86%; Consulente di innovazione 81%. Tra i 3: 100%. **Capitoli:** Content strategist 87%; Copywriter 82%; Sviluppatore front-end 81%; tra i 3: 100%; completa 83%; 3.7 min.
- **Simulato — impressione:** Grafica curata, rapida da capire. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (3/5):** Mi ha proposto ruoli che non sento miei: il mio lavoro è un po' fuori dalle categorie standard.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei sapere quali studi o corsi servono davvero per i ruoli che mi ha dato. Nelle ripetizioni in cui ho lasciato, è successo durante: ultime domande (studi, ruolo in mente).
- **Frase:** "Direzione giusta, ruolo no: il mio non c'era." — Tobia

### 99. Antonella Gentile, 46 anni, Potenza

- **Chi è:** Laurea in biologia. Tecnica di laboratorio, stagista da sempre. Obiettivo: Una promozione che non arriva. Digitale 3/5, pazienza 3/5, computer.
- **Ruolo vero / direzione:** Tecnico di laboratorio. Tratti veri: Ana 64, Rel 31, Cre 30, Cur 62, Lea 12, Met 83, Con 75.
- **Calcolato — Lampo (1ª ripetizione):** Tecnico delle energie rinnovabili 89%; Agronomo 88%; Elettricista e impiantista 87%. Ruolo vero 1°/3°/10°: 42%/67%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Tecnico delle energie rinnovabili 88%; Agronomo 86%; Cloud e DevOps engineer 81%. Tra i 3: 70%. **Capitoli:** Tecnico di laboratorio 90%; Tecnico delle energie rinnovabili 87%; Cloud e DevOps engineer 85%; tra i 3: 100%; completa 67%; 4.8 min.
- **Simulato — impressione:** Chiaro dal primo schermo: so cosa devo fare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (4/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 4/5):** Il report mi dice "come arrivarci", che è quello che mi serviva.
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Nelle ripetizioni in cui ho lasciato, è successo durante: duelli (A o B).
- **Frase:** "Il risultato mi ha dato una parola per quello che già sentivo." — Antonella

### 100. Luigi Sartori, 34 anni, Treviso

- **Chi è:** Laurea in economia. Promotore finanziario. Obiettivo: Capire se vendere è davvero la mia strada. Digitale 4/5, pazienza 3/5, telefono e computer.
- **Ruolo vero / direzione:** Consulente finanziario. Tratti veri: Ana 61, Rel 84, Cre 26, Cur 47, Lea 48, Met 73, Con 13.
- **Calcolato — Lampo (1ª ripetizione):** Consulente finanziario 91%; Account manager 90%; HR generalist 89%. Ruolo vero 1°/3°/10°: 67%/87%/93% su 20 ripetizioni.
- **Calcolato — Più precisione:** Consulente finanziario 90%; Account manager 89%; HR generalist 89%. Tra i 3: 95%. **Capitoli:** Consulente finanziario 90%; Customer success manager 88%; HR generalist 88%; tra i 3: 100%; completa 67%; 4.3 min.
- **Simulato — impressione:** Bello l'effetto delle stelle che si accendono, ma dopo un po' è decorazione. Non mi sono annoiato, mi è sembrato più breve di quello che pensavo.
- **Simulato — fiducia e riconoscimento (4/5):** Il primo ruolo è esattamente quello a cui pensavo: mi fido.
- **Simulato — report (utilità 4/5):** Utile soprattutto la parte con le mie risposte come prova: mi fa capire il perché.
- **Simulato — cosa manca:** Dopo il risultato non so come si passa dal lavoro attuale a quello suggerito. Nelle ripetizioni in cui ho lasciato, è successo durante: carte (sì/no).
- **Frase:** "Mi ha letto dentro in venti mosse. Ora voglio capire come ci arrivo." — Luigi

### 101. Yasmin Haddad, 29 anni, Milano

- **Chi è:** Laurea in lingue. Mediatrice culturale in una cooperativa. Obiettivo: Crescere nella cooperazione internazionale. Digitale 4/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Mediatore culturale e interprete (ruolo bonus). Tratti veri: Ana 51, Rel 88, Cre 53, Cur 79, Lea 47, Met 50, Con 43.
- **Calcolato — Lampo (1ª ripetizione):** Orientatore e career coach 87%; Addetto stampa e PR 86%; Travel designer 85% — in questa ripetizione lascia alla mossa 20 (duelli (A o B)). Ruolo vero 1°/3°/10°: 0%/75%/100% su 20 ripetizioni.
- **Calcolato — Più precisione:** Recruiter 89%; Orientatore e career coach 88%; Addetto stampa e PR 87%. Tra i 3: 100%. **Capitoli:** Orientatore e career coach 89%; Psicologo 88%; Giornalista 87%; tra i 3: 100%; completa 83%; 4.3 min.
- **Simulato — impressione:** Il telefono va bene; avrei voluto vedere meglio quante mosse mancano. Il ritmo è giusto: cambia formato ogni poche mosse e non annoia.
- **Simulato — fiducia e riconoscimento (4/5):** I ruoli suggeriti sono nella mia zona, ma il mio vero mestiere non compare tra i tre: è una cosa che mi fa pensare che il test non conosca il mio mondo.
- **Simulato — report (utilità 4/5):** Mi è piaciuto che spieghi anche il ruolo che non mi aspettavo.
- **Simulato — cosa manca:** Vorrei vedere esempi di persone reali in quei ruoli. Nelle ripetizioni in cui ho lasciato, è successo durante: duelli (A o B).
- **Frase:** "Non pensavo che con così poche domande potesse centrare il mio mestiere." — Yasmin

### 102. Pasquale Vitiello, 48 anni, Benevento

- **Chi è:** Perito elettrotecnico. Manutentore industriale. Obiettivo: Fare il formatore interno. Digitale 2/5, pazienza 3/5, solo telefono.
- **Ruolo vero / direzione:** Tecnico manutentore. Tratti veri: Ana 55, Rel 32, Cre 42, Cur 43, Lea 25, Met 72, Con 95.
- **Calcolato — Lampo (1ª ripetizione):** Ingegnere di produzione 91%; Elettricista e impiantista 90%; Tecnico manutentore 90% — in questa ripetizione lascia alla mossa 17 (cursori). Ruolo vero 1°/3°/10°: 19%/56%/94% su 20 ripetizioni.
- **Calcolato — Più precisione:** Elettricista e impiantista 90%; Ingegnere di produzione 90%; Geometra e tecnico di cantiere 90%. Tra i 3: 75%. **Capitoli:** Tecnico di laboratorio 90%; Tecnico manutentore 88%; Elettricista e impiantista 88%; tra i 3: 100%; completa 67%; 5.3 min.
- **Simulato — impressione:** Dal telefono si legge bene e le carte sono comode da toccare. Veloce, mi è piaciuto che le domande cambiassero forma.
- **Simulato — fiducia e riconoscimento (3/5):** Direzione giusta. Le percentuali, però, sono tutte alte e vicine: non capisco cosa le distingua.
- **Simulato — report (utilità 3/5):** Rischia di essere generico se le risposte sono poche: mi serve più "per me" e meno "per tutti".
- **Simulato — cosa manca:** Mancano domande sul lavoro pratico, con attrezzi e persone sul campo. Attrito: il cursore e il trascinamento mi hanno fatto perdere un attimo.
- **Frase:** "È un buon punto di partenza, ma non una risposta." — Pasquale

## 8. Voti simulati (regole, non utenti veri)

Riconoscimento medio **3.4/5**, utilità media **3.6/5**. Voti 4-5 al riconoscimento: 45%; voti 1-2: 7%.

Regola usata: il riconoscimento sale se il ruolo vero è tra i primi tre e ancora di più se è il primo, scende se il profilo è segnalato o la percentuale del primo ruolo è bassa; l'utilità parte dal riconoscimento e si corregge per fase (chi studia o cambia strada guadagna di più dal "come arrivarci"), scetticismo verso l'AI e confidenza digitale.

