# Prova del match: 100 persone, 100 responsabili, 100 aziende

Documento generato da `node tests/matching/simulazione.mjs`. Non modificarlo a mano: un test controlla che corrisponda al motore.

> **È una simulazione.** Persone, aziende e ricerche sono inventate, e ogni somiglianza con aziende vere è casuale. I numeri dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono se un'assunzione vera andrebbe bene.

## In breve

| Misura | Risultato medio | Tra una prova e l'altra | Scegliendo a caso |
|---|---|---|---|
| **top1**: la persona più affine è al primo posto | **40%** | 32% / 52% | 1% |
| **top3**: è tra i primi tre | **68%** | 61% / 79% | 3% |
| **top10**: è tra i primi dieci | **90%** | 84% / 96% | 10% |

Media di 30 prove, ognuna con 100 persone e 100 ricerche. La colonna in mezzo mostra la prova peggiore e la migliore. Nella prova della tabella finale i valori sono 43%, 66% e 89%.

- Il match è molto meglio del caso, ma **circa una volta su due la persona più affine non è tra i primi tre**. Va letto come una rosa da cui partire, non come una scelta.
- Unire dimensioni e mestiere serve: con le sole dimensioni il top3 scende a 31%, con il solo mestiere a 62%.
- Anche con due test perfetti il top3 si ferma al 76%. Quello che manca fino a lì viene dalle risposte incerte dei due test, il resto dalla formula del match.
- Nella tabella finale 61 ricerche su 100 non hanno nessun «match forte», e il report lo dice. Le regole sono in `docs/MODELLO-FIDUCIA.md`, con il confronto tra il motore di prima e questo.

## Che cosa significano top1, top3 e top10

Ogni persona simulata ha tratti veri, un mestiere e un livello. Ogni ricerca ha un bisogno vero. **Il match non li vede**: riceve solo le risposte ai due test.

Una formula dichiarata, da 0 a 100, dice quanto una persona è affine a una ricerca:

- 50% somiglianza tra i tratti veri della persona e il bisogno vero
- 35% mestiere: pieno se è lo stesso, a metà strada se è della stessa area
- 15% livello di esperienza vero

La persona con il valore più alto è «la più affine». top1, top3 e top10 contano in quante ricerche il match la mette al primo posto, tra i primi tre o tra i primi dieci.

Una seconda misura non usa la formula: la persona che **fa davvero quel mestiere** è tra i primi? Vale per le 95 ricerche in cui c'è: 44%, 72% e 92%.

Una terza guarda la qualità della rosa: dei primi tre proposti, il 70% è davvero tra i dieci più affini. La loro affinità media è 61,9, contro 34,2 di una persona a caso e 73,6 della scelta migliore possibile.

## Metodo

1. **100 persone.** Sono personas già nel repo (`docs/PERSONAS-100.md`): età, momento, mestiere e tratti diversi. Ognuna fa il test rapido con il motore vero, sbagliando come sbaglia una persona, e dice il suo livello (a volte se ne dà uno troppo alto). Sette su dieci rispondono anche a «Abbiamo capito bene?». Dal risultato nasce un profilo anonimo.
2. **100 responsabili.** 100 aziende inventate, di settori diversi e con 8 modi di operare (procedure e controlli; impresa familiare, si fa un po' di tutto; cambia spesso, poche regole; decide guardando i numeri; al centro le persone seguite; lavoro sul campo, tempi stretti; vive di idee nuove; orientata ai clienti e ai risultati). Ognuno cerca un ruolo diverso e fa il test aziende con il motore vero: scelte, gettoni, correzione dell'anteprima, punti fermi, allarmi. Le risposte seguono il bisogno vero più un errore, più grande per chi è lontano dal lavoro.
3. **Il match.** Ogni report passa dalla stessa funzione che usa la pagina, contro i 100 profili. Il voto pesa dimensioni 50%, mestiere 30%, livello 10%, punti fermi e allarmi 10%.
4. **Numeri nuovi.** Le soglie sono state scelte con altri semi casuali (0-11 e 100-103). I risultati qui usano i semi da 1000, gli stessi pubblicati per il motore di prima. In `docs/MODELLO-FIDUCIA.md` ci sono anche quelli con semi mai usati. I pesi del voto non sono cambiati.

## Distribuzione

Dove finisce la persona più affine, nella prova della tabella:

| Posto nel match | Ricerche su 100 |
|---|---|
| 1 | 43 |
| 2 o 3 | 23 |
| da 4 a 10 | 23 |
| da 11 a 20 | 7 |
| oltre 20 | 4 |

Le fasce scritte nel report, su cinque prove:

| Fascia | Regola | Profili per ricerca | Affinità vera media |
|---|---|---|---|
| match forte | voto da 88, confidenza da 75, niente che lo blocchi | 0,6 | 70,6 |
| da valutare | voto da 74 | 7,8 | 53,1 |
| non proposto | sotto 74 | 91,6 | 32,4 |

Le fasce sono in ordine giusto. Un «match forte» resta comunque lontano da 100: è un buon motivo per un colloquio, non una certezza.

Per funzione cercata:

| Funzione | Ricerche | top3 | top10 |
|---|---|---|---|
| Negozio, ristorazione, accoglienza | 9 | 77% | 90% |
| Tecnologia e dati | 15 | 75% | 94% |
| Risorse umane, formazione, cura | 14 | 67% | 88% |
| Vendite e clienti | 9 | 67% | 94% |
| Marketing, comunicazione, prodotto | 16 | 67% | 88% |
| Un'altra funzione | 12 | 66% | 86% |
| Produzione, logistica, operazioni | 14 | 65% | 92% |
| Amministrazione, finanza, legale | 11 | 61% | 89% |

Per livello cercato:

| Livello | Ricerche | top3 | top10 |
|---|---|---|---|
| Guida altre persone | 7 | 73% | 91% |
| Con qualche anno di esperienza | 53 | 69% | 91% |
| Senior, con molta autonomia | 20 | 68% | 88% |
| Alle prime esperienze | 20 | 63% | 90% |

## Casi riusciti

- **Consulente per il risparmio delle famiglie**, Risparmio Quercia Alta: al primo posto P-099, voto 95, che è anche la persona più affine.
- **Braccio destro di chi fonda l'azienda**, Impresa Zero Undici: al primo posto P-088, voto 95, che è anche la persona più affine.
- **Infermiere di reparto notturno**, Clinica Poggio Sereno: al primo posto P-027, voto 93, che è anche la persona più affine.
- **Graphic designer per imballaggi**, Segno Vivo Grafica: al primo posto P-005, voto 93, che è anche la persona più affine.
- **Restauratore di mobili antichi**, Restauri Bottega Antea: al primo posto P-048, voto 93, che è anche la persona più affine.

## Casi falliti

- **Medico di medicina generale**, Ambulatori San Trifoglio: la persona più affine (P-059) è al posto 43. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Che cosa la ferma: sembra un altro lavoro, il voto è basso, la confidenza è bassa.
- **Content strategist**, Contenuti Mezzaluna: la persona più affine (P-055) è al posto 38. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Che cosa la ferma: sembra un altro lavoro, un indispensabile non è provato, il voto è basso, la confidenza è bassa.
- **Nutrizionista per mense scolastiche**, Mense Saporpieno: la persona più affine (P-035) è al posto 31. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Che cosa la ferma: sembra un altro lavoro, il voto è basso.
- **Account manager grandi clienti**, Packaging Scatolaviva: la persona più affine (P-041) è al posto 24. Motivo: il suo mestiere è solo al posto 4 nel suo test. Che cosa la ferma: sembra un altro lavoro, un indispensabile non è provato, il voto è basso.
- **Specialista bilancio di sostenibilità**, Verde Misura: la persona più affine (P-058) è al posto 19. Motivo: il suo mestiere è solo al posto 5 nel suo test. Che cosa la ferma: sembra un altro lavoro, un indispensabile non è provato, il voto è basso.
- **Addetto banco noleggio e clienti**, Autonoleggio Giro Largo: la persona più affine (P-041) è al posto 18. Motivo: il suo mestiere è solo al posto 4 nel suo test. Che cosa la ferma: sembra un altro lavoro, un indispensabile non è provato, il voto è basso.
- **Addetto ufficio stampa**, Relazioni e Righe: la persona più affine (P-053) è al posto 15. Motivo: il suo mestiere è solo al posto 7 nel suo test. Che cosa la ferma: il voto è basso.
- **Producer podcast e musica**, Suoni di Cantina: la persona più affine (P-082) è al posto 15. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Che cosa la ferma: sembra un altro lavoro, un indispensabile non è provato, il voto è basso, la confidenza è bassa.

## Distorsioni

La tabella mostra quanto spesso un gruppo compare tra i primi tre. 1,00 è la media. «Atteso» è quanto comparirebbe se il match vedesse la verità simulata.

| Gruppo | Persone | Nel match | Atteso |
|---|---|---|---|
| Età meno di 27 | 22 | 0,81 | 0,92 |
| Età 27-39 | 45 | 1,11 | 1,18 |
| Età 40-49 | 21 | 1,00 | 0,78 |
| Età 50 e oltre | 12 | 0,94 | 0,86 |
| Poca confidenza col digitale | 14 | 0,96 | 0,88 |
| Molta confidenza col digitale | 69 | 1,02 | 1,04 |
| Poca pazienza con i test | 12 | 0,99 | 0,92 |
| Lavori manuali, di cura, ospitalità | 29 | 0,89 | 0,99 |
| Lavori d'ufficio | 71 | 1,04 | 1,00 |

- **Corretta durante il lavoro.** La prima versione dava il voto pieno sul livello a chi *poteva* andare bene. Le persone sotto i 27 anni comparivano 0,58 volte la media, contro 0,92 attese (misurato sui semi usati durante il lavoro). Ora, sui semi nuovi, sono a 0,81.
- **Chi ha più esperienza sale.** Da quando un gradino in più pesa la metà di uno in meno, dai 40 anni in su si compare tra i primi tre un po' più dell'atteso, sotto i 27 un po' meno. Il perché, e i divari sui match forti, sono in `docs/MODELLO-FIDUCIA.md`.
- **Profili che escono spesso.** In 30 prove, il profilo più frequente è tra i primi tre in media 5,1 ricerche su 100, il meno frequente in 0,9. Nella prova della tabella 11 persone su 100 non compaiono mai tra i primi tre.
- **Non misurato.** Genere, origine e disabilità non sono nei profili: il match non li usa, ma non possiamo dire che non ci siano effetti indiretti.

## Che cosa abbiamo imparato su test e report

- **I ruoli simili ora partono dal mestiere.** Prima si guardavano solo i modi di lavorare, e per una pianificazione commerciale usciva «Farmacista». Il ruolo vero è tra i tre mostrati nel 99% delle ricerche, contro il 63% di prima (88 ricerche con un ruolo nel catalogo). Il dato è favorevole per costruzione: i titoli simulati sono chiari, e li ha scritti chi ha scritto le regole per riconoscerli.
- **La correzione dell'anteprima serve.** Chi corregge (12% delle prove) porta l'errore medio da 12,8 a 10,9 punti. È un'ipotesi favorevole: nella simulazione chi corregge sa che cosa gli serve.
- **Il profilo dell'azienda sbaglia in media di 9,7 punti su 100** per dimensione. Differenze di pochi punti non vanno lette come vere: il report non le segnala come dubbi.
- **La domanda sul livello serve.** Le ricerche per chi è alle prime esperienze restano le più difficili, ma il loro top3 è passato dal 32% al 63%.
- **Il settore non cambia il voto.** Serve a capire il lavoro quando il titolo non basta e a scrivere le prove. La simulazione non sa dire se aiuta.
- **Titoli e abilitazioni.** Per medici, avvocati e altri il report ricorda di chiederli: RoleFit non li conosce.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e affinità nascono dallo stesso modello a sette dimensioni che il match usa. Nel mondo vero i numeri sarebbero quasi certamente più bassi.
- Il peso del mestiere nella formula dell'affinità è una nostra scelta. Con un'altra scelta i numeri cambiano.
- Gli errori delle risposte sono ipotesi (chi lavora con la persona ±9, titolare ±12, risorse umane ±14).
- Nella simulazione nessuno abbandona il test, risponde a caso o cerca di fare bella figura.
- Quante persone confermano il profilo, e quante volte hanno ragione, è un'ipotesi favorevole.
- 100 persone sono poche: spesso c'è una sola persona per mestiere, e in 5 ricerche nessuna.
- Le scene scritte dall'AI non sono provate qui: si usano quelle fisse.
- Competenze, titoli, stipendio, sede e disponibilità non entrano nel match.

Per sapere se funziona davvero servono persone e aziende vere, con il loro consenso: per esempio chiedere ai responsabili, senza mostrare il voto, chi inviterebbero a un colloquio, e confrontare.

## Le 100 ricerche

I primi tre profili di ogni ricerca, con il voto. Nell'ultima colonna, il posto a cui il match ha messo la persona più affine. Le motivazioni sono quelle scritte dal motore per il primo profilo. I dati completi sono in `docs/matching-100-dati.json`.

| N. | Azienda (inventata) | Settore | Ricerca | Migliori match | Perché il primo | Il dubbio | La più affine è al posto |
|---|---|---|---|---|---|---|---|
| 1 | Assicurazioni Valdorana | assicurazioni | Specialista junior pianificazione commerciale – rete agenzie, alle prime esperienze | P-077 (91, forte), P-033 (86), P-089 (85) | Relazione 83 su 100, voi chiedete circa 76. Ruoli più adatti: Customer success manager, Nutrizionista. | Curiosità è 54 su 100, voi chiedete circa 64. | 3 |
| 2 | Tessitura Brunalba | tessile | Responsabile produzione filati, guida altre persone | P-026 (93, forte), P-044 (91, forte), P-012 (88) | Metodo 78 su 100, voi chiedete circa 81. Ruoli più adatti: Store manager, Operations manager. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 4 |
| 3 | Caseificio Prato Lieto | alimentare | Addetto qualità latte e formaggi, con qualche anno di esperienza | P-032 (87), P-012 (84), P-072 (82) | Metodo 74 su 100, voi chiedete circa 68. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Concretezza è 67 su 100, voi chiedete circa 87. | 5 |
| 4 | Nuvolaria Software | software | Sviluppatore backend per piattaforma prenotazioni, con qualche anno di esperienza | P-034 (86), P-002 (85), P-045 (84) | Analisi 71 su 100, voi chiedete circa 82. Ruoli più adatti: Analista territoriale (GIS), Cloud e DevOps engineer. | Curiosità è 65 su 100, voi chiedete circa 80. | 2 |
| 5 | Banca Terre di Mezzo Adriatico | banca | Analista rischio di credito, con qualche anno di esperienza | P-076 (93, forte), P-086 (91, forte), P-049 (91, forte) | Analisi 87 su 100, voi chiedete circa 87. Ruoli più adatti: Attuario, Controller di gestione. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 3 |
| 6 | Clinica Poggio Sereno | sanità | Infermiere di reparto notturno, con qualche anno di esperienza | P-027 (93), P-046 (87), P-035 (84) | Relazione 73 su 100, voi chiedete circa 82. Ruoli più adatti: Infermiere, Fisioterapista. | Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi. | 1 |
| 7 | Officine Tornabuia | meccanica | Manutentore meccanico di linea, con qualche anno di esperienza | P-032 (88, forte), P-100 (88, forte), P-042 (86) | Metodo 74 su 100, voi chiedete circa 74. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Concretezza è 67 su 100, voi chiedete circa 87. | 2 |
| 8 | Studio Legale Ferrabruna | servizi legali | Avvocato contratti d'impresa, senior, con molta autonomia | P-040 (90, forte), P-066 (89), P-083 (86) | Analisi 70 su 100, voi chiedete circa 86. Ruoli più adatti: Avvocato, Business Analyst. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 9 | Hotel Belriposo Alto | ospitalità | Responsabile ricevimento, guida altre persone | P-044 (92, forte), P-026 (87), P-092 (84) | Metodo 82 su 100, voi chiedete circa 70. Ruoli più adatti: Operations manager, Project manager. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 6 |
| 10 | Trattoria Quattro Pentole | ristorazione | Cuoco capo partita, con qualche anno di esperienza | P-031 (74) | Leadership 81 su 100, voi chiedete circa 66. Ruoli più adatti: Organizzatore di festival, Art director. | Concretezza è 62 su 100, voi chiedete circa 87. | 1 |
| 11 | Agenzia Lampadina Blu | comunicazione | Copywriter per campagne digitali, con qualche anno di esperienza | P-001 (91, forte), P-029 (90, forte), P-009 (87) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, Social media manager. | Potrebbe avere meno esperienza di quella che chiedete. | 1 |
| 12 | Mobilificio Corte Rovere | arredamento | Progettista di cucine su misura, con qualche anno di esperienza | P-030 (86), P-062 (86), P-100 (84) | Metodo 86 su 100, voi chiedete circa 66. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Un vostro indispensabile non è provato, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 53 su 100. | 8 |
| 13 | Logistica Tre Valichi | trasporti | Pianificatore flotta e consegne, con qualche anno di esperienza | P-016 (92, forte), P-032 (89, forte), P-012 (86) | Analisi 87 su 100, voi chiedete circa 71. Ruoli più adatti: Responsabile qualità, Specialista di logistica. | Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi. | 1 |
| 14 | Energia Colle Ventoso | energia | Tecnico installatore impianti fotovoltaici, alle prime esperienze | P-100 (82), P-054 (81), P-062 (80) | Analisi 76 su 100, voi chiedete circa 63. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 11 |
| 15 | Cooperativa Mani Vicine | sociale | Educatore per centro pomeridiano, alle prime esperienze | P-013 (86), P-021 (80), P-057 (79) | Relazione 92 su 100, voi chiedete circa 89. Ruoli più adatti: Educatore, Commerciale. | Un vostro indispensabile non è provato, «comincia presto, prova e porta a termine»: Concretezza è 52 su 100. | 1 |
| 16 | Farmacia Olmo Grande | salute | Farmacista al banco, con qualche anno di esperienza | P-039 (81) | Metodo 76 su 100, voi chiedete circa 87. Ruoli più adatti: Farmacista, Office manager. | Un vostro indispensabile non è provato, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 40 su 100. | 1 |
| 17 | Profumeria Vetrochiaro | retail | Store manager punto vendita centro, guida altre persone | P-078 (85) | Leadership 81 su 100, voi chiedete circa 74. Ruoli più adatti: Store manager, Commerciale. | Concretezza è 59 su 100, voi chiedete circa 84. | 1 |
| 18 | Vini Collina Storta | agricoltura | Agronomo per vigneto, con qualche anno di esperienza | P-052 (81), P-100 (81), P-054 (78) | Un vostro indispensabile, «comincia presto, prova e porta a termine», ha un segnale a favore: Concretezza è 65. Ruoli più adatti: Agronomo, Geometra e tecnico di cantiere. | Concretezza è 65 su 100, voi chiedete circa 87. | 1 |
| 19 | Gioielli Oradimare | lusso | Brand manager linea sposa, senior, con molta autonomia | P-015 (83), P-087 (74) | Creatività 83 su 100, voi chiedete circa 86. Ruoli più adatti: Brand manager, Content strategist. | Un vostro indispensabile non è provato, «ascolta clienti e colleghi, che tornano volentieri a chiederle aiuto»: Relazione è 50 su 100. | 1 |
| 20 | Mercati Fontechiara | grande distribuzione | Buyer ortofrutta, con qualche anno di esperienza | P-056 (85), P-016 (84), P-024 (79) | Metodo 79 su 100, voi chiedete circa 68. Ruoli più adatti: Product Owner, Funzionario pubblico. | Analisi è 67 su 100, voi chiedete circa 87. | 1 |
| 21 | Consulenza Bussola Nord | consulenza | Consulente organizzazione aziendale, senior, con molta autonomia | P-066 (88), P-083 (75), P-036 (74) | Analisi 86 su 100, voi chiedete circa 74. Ruoli più adatti: Consulente di management, Avvocato. | Un vostro indispensabile non è provato, «prende una decisione anche quando mancano istruzioni»: Leadership è 54 su 100. | 1 |
| 22 | Assist Tredici | servizi digitali | Customer success per clienti business, con qualche anno di esperienza | P-077 (90, forte), P-055 (91), P-037 (84) | Relazione 83 su 100, voi chiedete circa 89. Ruoli più adatti: Customer success manager, Nutrizionista. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 2 |
| 23 | Edizioni Carta Lunga | editoria | Redattore di cronaca locale, alle prime esperienze | P-029 (92, forte), P-001 (92, forte), P-079 (90, forte) | Curiosità 90 su 100, voi chiedete circa 87. Ruoli più adatti: Giornalista, Divulgatore scientifico. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 24 | Musei Riuniti Valscura | cultura | Curatore mostre temporanee, senior, con molta autonomia | P-073 (83), P-067 (79), P-087 (78) | Curiosità 81 su 100, voi chiedete circa 87. Ruoli più adatti: Curatore museale, Content strategist. | Potrebbe avere meno esperienza di quella che chiedete. | 6 |
| 25 | Scuola Arcobaleno Fermo | istruzione | Docente di lettere, con qualche anno di esperienza | P-036 (83), P-081 (82), P-021 (82) | Relazione 81 su 100, voi chiedete circa 89. Ruoli più adatti: Consulente finanziario, Avvocato. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 14 |
| 26 | Laboratori Quarzovivo | chimica | Tecnico di laboratorio analisi, alle prime esperienze | P-032 (84), P-072 (83), P-068 (82) | Metodo 74 su 100, voi chiedete circa 89. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Concretezza è 67 su 100, voi chiedete circa 80. | 4 |
| 27 | Biofrontiera Lab | biotecnologie | Ricercatore biologia molecolare, senior, con molta autonomia | P-045 (81), P-070 (79), P-062 (74) | Curiosità 79 su 100, voi chiedete circa 87. Ruoli più adatti: Ricercatore scientifico, Sviluppatore front-end. | Analisi è 62 su 100, voi chiedete circa 77. | 1 |
| 28 | Costruzioni Pietradura Bassa | edilizia | Capocantiere opere civili, guida altre persone | P-026 (88, forte), P-092 (87), P-042 (87) | Metodo 78 su 100, voi chiedete circa 76. Ruoli più adatti: Store manager, Operations manager. | Concretezza è 69 su 100, voi chiedete circa 87. | 3 |
| 29 | Studio Architetti Lineaquieta | architettura | Architetto d'interni, con qualche anno di esperienza | P-019 (82), P-005 (82), P-087 (81) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, UX Designer. | Sente più vicino un altro lavoro: Social media manager. Chiedetele prima di tutto se questo ruolo le interessa. | 9 |
| 30 | Personalmente Selezione | risorse umane | Recruiter profili tecnici, con qualche anno di esperienza | P-023 (90, forte), P-033 (89), P-008 (87) | Relazione 93 su 100, voi chiedete circa 89. Ruoli più adatti: Customer success manager, Recruiter. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 31 | Ceramiche Terracava | ceramica | Impiegato contabilità fornitori, alle prime esperienze | P-049 (89, forte), P-014 (89, forte), P-083 (89) | Metodo 91 su 100, voi chiedete circa 89. Ruoli più adatti: Revisore contabile (auditor), Business Analyst. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 3 |
| 32 | Studio Contabile Millerighe | servizi contabili | Consulente fiscale per piccole imprese, con qualche anno di esperienza | P-083 (88), P-038 (87), P-014 (87) | Metodo 83 su 100, voi chiedete circa 78. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi. | 1 |
| 33 | Pagafacile Tre | pagamenti | Product manager app pagamenti, senior, con molta autonomia | P-047 (82), P-015 (76) | Leadership 86 su 100, voi chiedete circa 82. Ruoli più adatti: Product Manager, Business developer. | Un vostro indispensabile non è provato, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 54 su 100. | 1 |
| 34 | Fiera Altopiano | eventi | Event manager congressi, con qualche anno di esperienza | P-071 (92) | Relazione 72 su 100, voi chiedete circa 80. Ruoli più adatti: Event manager, HR generalist. | Questa persona dice di non ritrovarsi nel suo profilo: partite da qui. | 1 |
| 35 | Compagnia Turistica Ventomite | turismo | Creatore di itinerari di viaggio, con qualche anno di esperienza | P-061 (82) | Creatività 92 su 100, voi chiedete circa 68. Ruoli più adatti: Copywriter, Social media manager. | Curiosità è 69 su 100, voi chiedete circa 83. | 1 |
| 36 | Onda Piena Social | comunicazione | Social media manager settore cibo, alle prime esperienze | P-019 (89, forte), P-001 (91), P-073 (82) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, UX Designer. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 2 |
| 37 | Dati e Rotte | dati | Data analyst mobilità urbana, con qualche anno di esperienza | P-086 (89), P-090 (85), P-049 (85) | Analisi 92 su 100, voi chiedete circa 87. Ruoli più adatti: Analista territoriale (GIS), Data Analyst. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 2 |
| 38 | Meteo Orizzonte | tecnologia | Data scientist previsioni, senior, con molta autonomia | P-086 (83), P-028 (82), P-066 (82) | Analisi 92 su 100, voi chiedete circa 87. Ruoli più adatti: Analista territoriale (GIS), Data Analyst. | Curiosità è 62 su 100, voi chiedete circa 73. | 7 |
| 39 | Scudo Digitale Est | sicurezza informatica | Specialista sicurezza informatica, con qualche anno di esperienza | P-034 (90, forte), P-080 (86), P-086 (84) | Metodo 82 su 100, voi chiedete circa 88. Ruoli più adatti: Analista territoriale (GIS), Cloud e DevOps engineer. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 2 |
| 40 | Reti Montegrigio | telecomunicazioni | Tecnico IT assistenza sedi, alle prime esperienze | P-064 (88, forte), P-084 (78), P-046 (77) | Metodo 78 su 100, voi chiedete circa 69. Ruoli più adatti: Tecnico IT, Perito assicurativo. | Concretezza è 67 su 100, voi chiedete circa 87. | 1 |
| 41 | Cartiera Fiumelento | carta | Ingegnere di processo, con qualche anno di esperienza | P-032 (92, forte), P-100 (91, forte), P-062 (90, forte) | Metodo 74 su 100, voi chiedete circa 78. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 4 |
| 42 | Pompe Idrauliche Saldini Nove | meccanica | Progettista meccanico CAD, alle prime esperienze | P-030 (87), P-100 (83), P-062 (81) | Analisi 76 su 100, voi chiedete circa 71. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Su Concretezza la persona non si ritrova nel suo risultato, e per voi conta molto. | 1 |
| 43 | Fondazione Seme Buono | non profit | Responsabile raccolta fondi, senior, con molta autonomia | P-096 (77), P-021 (75) | Relazione 92 su 100, voi chiedete circa 82. Ruoli più adatti: Fundraiser, Commerciale. | Un vostro indispensabile non è provato, «rispetta le scadenze e lascia il lavoro in ordine per chi viene dopo»: Metodo è 43 su 100. | 1 |
| 44 | Comune di Roccafinta Marina | ente pubblico | Istruttore ufficio gare e bandi, con qualche anno di esperienza | P-049 (87), P-083 (87), P-014 (87) | Metodo 91 su 100, voi chiedete circa 89. Ruoli più adatti: Revisore contabile (auditor), Business Analyst. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 11 |
| 45 | Europonte Progetti | progetti europei | Europrogettista cultura e giovani, con qualche anno di esperienza | P-058 (86), P-085 (85), P-050 (78) | Metodo 75 su 100, voi chiedete circa 87. Ruoli più adatti: Europrogettista, Product Owner. | Un vostro indispensabile non è provato, «ascolta clienti e colleghi, che tornano volentieri a chiederle aiuto»: Relazione è 53 su 100. | 3 |
| 46 | Centro Movimento Leggero | sanità | Fisioterapista sportivo, con qualche anno di esperienza | P-046 (87), P-035 (82), P-027 (81) | Relazione 80 su 100, voi chiedete circa 70. Ruoli più adatti: Fisioterapista, Infermiere. | Potrebbe avere meno esperienza di quella che chiedete. | 1 |
| 47 | Ambulatori San Trifoglio | sanità | Medico di medicina generale, senior, con molta autonomia | P-027 (88), P-060 (84), P-039 (82) | Relazione 73 su 100, voi chiedete circa 88. Ruoli più adatti: Infermiere, Fisioterapista. | Un vostro indispensabile non è provato, «prima di proporre qualcosa controlla i dati, e sa dire da dove vengono»: Analisi è 42 su 100. | 43 |
| 48 | Centro Ascolto Riva Calma | sanità | Psicologo per adolescenti, con qualche anno di esperienza | P-063 (87), P-081 (80), P-003 (80) | Relazione 84 su 100, voi chiedete circa 88. Ruoli più adatti: Mediatore culturale e interprete, Psicologo. | Un vostro indispensabile non è provato, «rispetta le scadenze e lascia il lavoro in ordine per chi viene dopo»: Metodo è 49 su 100. | 3 |
| 49 | Mense Saporpieno | ristorazione collettiva | Nutrizionista per mense scolastiche, con qualche anno di esperienza | P-077 (84), P-063 (76), P-039 (75) | Relazione 83 su 100, voi chiedete circa 67. Ruoli più adatti: Customer success manager, Nutrizionista. | Curiosità è 54 su 100, voi chiedete circa 73. | 31 |
| 50 | Servizi Sociali Alta Conca | sociale | Assistente sociale area famiglie, con qualche anno di esperienza | P-013 (92, forte), P-060 (82), P-046 (81) | Relazione 92 su 100, voi chiedete circa 89. Ruoli più adatti: Educatore, Commerciale. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 5 |
| 51 | Giochi Dadostorto | videogiochi | Game designer per giochi da tavolo e app, con qualche anno di esperienza | P-087 (92, forte), P-097 (86), P-045 (84) | Creatività 81 su 100, voi chiedete circa 78. Ruoli più adatti: Content strategist, Game designer. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 2 |
| 52 | Interfaccia Limpida | design digitale | UX designer servizi pubblici, con qualche anno di esperienza | P-087 (92, forte), P-067 (86), P-001 (84) | Creatività 81 su 100, voi chiedete circa 87. Ruoli più adatti: Content strategist, Game designer. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 53 | Ascolto Utenti Lab | ricerca | Ricercatore esperienza utente, con qualche anno di esperienza | P-067 (84), P-045 (84), P-070 (83) | Curiosità 90 su 100, voi chiedete circa 81. Ruoli più adatti: UX Researcher, Divulgatore scientifico. | Analisi è 55 su 100, voi chiedete circa 83. | 1 |
| 54 | Segno Vivo Grafica | grafica | Graphic designer per imballaggi, alle prime esperienze | P-005 (93, forte), P-087 (87), P-019 (83) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Graphic e UI designer, Videomaker e fotografo. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 55 | Pubblicità Pesce Volante | pubblicità | Art director, guida altre persone | P-065 (86), P-031 (84), P-015 (78) | Creatività 91 su 100, voi chiedete circa 87. Ruoli più adatti: Art director, Videomaker e fotografo. | Leadership è 62 su 100, voi chiedete circa 78. | 1 |
| 56 | Luce Bassa Produzioni | audiovisivo | Videomaker per documentari brevi, con qualche anno di esperienza | P-065 (85), P-093 (85) | Creatività 91 su 100, voi chiedete circa 64. Ruoli più adatti: Art director, Videomaker e fotografo. | Concretezza è 65 su 100, voi chiedete circa 84. | 2 |
| 57 | Relazioni e Righe | comunicazione | Addetto ufficio stampa, alle prime esperienze | P-029 (87), P-021 (85), P-079 (80) | Relazione 73 su 100, voi chiedete circa 89. Ruoli più adatti: Giornalista, Divulgatore scientifico. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 15 |
| 58 | Click e Bottega | commercio online | Specialista campagne a pagamento, con qualche anno di esperienza | P-051 (86), P-091 (83), P-086 (77) | Analisi 74 su 100, voi chiedete circa 87. Ruoli più adatti: Performance marketing specialist, Solution architect. | Potrebbe avere meno esperienza di quella che chiedete. | 1 |
| 59 | Detersivi Acquanetta Sud | largo consumo | Marketing specialist prodotti casa, alle prime esperienze | P-051 (91, forte), P-009 (87), P-091 (85) | Analisi 74 su 100, voi chiedete circa 80. Ruoli più adatti: Performance marketing specialist, Solution architect. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 2 |
| 60 | Ricerche Piazza Mercato | ricerche di mercato | Ricercatore sondaggi e consumi, con qualche anno di esperienza | P-010 (90, forte), P-091 (83), P-066 (78) | Curiosità 85 su 100, voi chiedete circa 74. Ruoli più adatti: Ricercatore di mercato, UX Researcher. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 61 | Macchine Utensili Garbagnoli Est | meccanica | Commerciale estero macchinari, senior, con molta autonomia | P-055 (82), P-094 (81), P-096 (81) | Relazione 82 su 100, voi chiedete circa 89. Ruoli più adatti: Account manager, Customer success manager. | Un vostro indispensabile non è provato, «prende una decisione anche quando mancano istruzioni»: Leadership è 46 su 100. | 2 |
| 62 | Packaging Scatolaviva | imballaggi | Account manager grandi clienti, con qualche anno di esperienza | P-055 (89), P-037 (87), P-095 (85) | Relazione 82 su 100, voi chiedete circa 89. Ruoli più adatti: Account manager, Customer success manager. | Un vostro indispensabile non è provato, «prende una decisione anche quando mancano istruzioni»: Leadership è 46 su 100. | 24 |
| 63 | Mobilità Ruotaverde | mobilità | Responsabile sviluppo nuovi mercati, senior, con molta autonomia | P-094 (82) | Leadership 75 su 100, voi chiedete circa 66. Ruoli più adatti: Business developer, Commerciale. | Curiosità è 65 su 100, voi chiedete circa 87. | 10 |
| 64 | Risparmio Quercia Alta | finanza | Consulente per il risparmio delle famiglie, con qualche anno di esperienza | P-099 (95, forte), P-037 (88), P-036 (85) | Relazione 84 su 100, voi chiedete circa 82. Ruoli più adatti: Consulente finanziario, Account manager. | Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi. | 1 |
| 65 | Gruppo Alimentare Tavolabella | alimentare | Controller di stabilimento, con qualche anno di esperienza | P-076 (91, forte), P-049 (90), P-083 (90) | Analisi 87 su 100, voi chiedete circa 78. Ruoli più adatti: Attuario, Controller di gestione. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 66 | Holding Pontelargo Finta | finanza | Analista investimenti, con qualche anno di esperienza | P-076 (90, forte), P-049 (90, forte), P-083 (89) | Analisi 87 su 100, voi chiedete circa 78. Ruoli più adatti: Attuario, Controller di gestione. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 6 |
| 67 | Previdenza Lungo Viale | assicurazioni | Attuario fondi pensione, senior, con molta autonomia | P-083 (88), P-007 (85), P-076 (85) | Metodo 83 su 100, voi chiedete circa 89. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | Il livello che dichiara non torna con il momento professionale che descrive: chiedete esempi. | 5 |
| 68 | Revisione Occhiofermo | revisione | Revisore junior, alle prime esperienze | P-049 (91, forte), P-083 (89), P-076 (87) | Metodo 91 su 100, voi chiedete circa 89. Ruoli più adatti: Revisore contabile (auditor), Business Analyst. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 5 |
| 69 | Farmaceutica Altarocca Lieve | farmaceutico | Compliance specialist, con qualche anno di esperienza | P-049 (91, forte), P-083 (89), P-007 (87) | Metodo 91 su 100, voi chiedete circa 89. Ruoli più adatti: Revisore contabile (auditor), Business Analyst. | Curiosità è 53 su 100, voi chiedete circa 60. | 3 |
| 70 | Perizie Cardo Secco | assicurazioni | Perito sinistri abitazioni, con qualche anno di esperienza | P-083 (80), P-032 (78), P-012 (75) | Metodo 83 su 100, voi chiedete circa 74. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | Un vostro indispensabile non è provato, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 48 su 100. | 2 |
| 71 | Formazione Passo Dopo Passo | formazione | Formatore competenze digitali, con qualche anno di esperienza | P-081 (87), P-021 (87), P-055 (81) | Relazione 87 su 100, voi chiedete circa 89. Ruoli più adatti: Mediatore culturale e interprete, Orientatore e career coach. | Un vostro indispensabile non è provato, «prende una decisione anche quando mancano istruzioni»: Leadership è 35 su 100. | 7 |
| 72 | Bussola Giovani | orientamento | Orientatore per studenti, alle prime esperienze | P-081 (91, forte), P-063 (90, forte), P-003 (87) | Relazione 87 su 100, voi chiedete circa 89. Ruoli più adatti: Mediatore culturale e interprete, Orientatore e career coach. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 73 | Metalli Lunabruna | metallurgia | HR generalist di stabilimento, con qualche anno di esperienza | P-037 (87), P-023 (87), P-033 (86) | Relazione 91 su 100, voi chiedete circa 89. Ruoli più adatti: HR generalist, Consulente finanziario. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 4 |
| 74 | Studio Dentistico Sorriso Piano | sanità | Segreteria e organizzazione studio, con qualche anno di esperienza | P-038 (91, forte), P-039 (83), P-085 (81) | Metodo 88 su 100, voi chiedete circa 88. Ruoli più adatti: Impiegato amministrativo e contabile, Commercialista. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 3 |
| 75 | Impianti Neve Alta | turismo | Project manager nuovi impianti, senior, con molta autonomia | P-044 (91), P-026 (87), P-042 (80) | Metodo 82 su 100, voi chiedete circa 88. Ruoli più adatti: Operations manager, Project manager. | Un vostro indispensabile non è provato, «prima di proporre qualcosa controlla i dati, e sa dire da dove vengono»: Analisi è 48 su 100. | 1 |
| 76 | Officina Idee Larghe | innovazione | Consulente innovazione per imprese, senior, con molta autonomia | P-066 (77) | Analisi 86 su 100, voi chiedete circa 65. Ruoli più adatti: Consulente di management, Avvocato. | Un vostro indispensabile non è provato, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 48 su 100. | 5 |
| 77 | Verde Misura | ambiente | Specialista bilancio di sostenibilità, con qualche anno di esperienza | P-074 (75), P-066 (74) | Curiosità 73 su 100, voi chiedete circa 83. Ruoli più adatti: Software tester (QA), Impiegato amministrativo e contabile. | Analisi è 62 su 100, voi chiedete circa 86. | 19 |
| 78 | Contenuti Mezzaluna | editoria digitale | Content strategist, senior, con molta autonomia | P-029 (88, forte), P-079 (84), P-001 (84) | Curiosità 90 su 100, voi chiedete circa 87. Ruoli più adatti: Giornalista, Divulgatore scientifico. | Potrebbe avere meno esperienza di quella che chiedete. | 38 |
| 79 | Piattaforme Sestante | software | Solution architect settore pubblico, senior, con molta autonomia | P-034 (85), P-022 (82), P-066 (81) | Analisi 71 su 100, voi chiedete circa 86. Ruoli più adatti: Analista territoriale (GIS), Cloud e DevOps engineer. | Leadership è 26 su 100, voi chiedete circa 61. | 2 |
| 80 | Collauda Bene | software | Software tester, alle prime esperienze | P-090 (89, forte), P-034 (88, forte), P-072 (91) | Analisi 93 su 100, voi chiedete circa 86. Ruoli più adatti: Analista territoriale (GIS), Data Analyst. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 81 | Server Montefreddo | servizi cloud | Sistemista cloud, con qualche anno di esperienza | P-034 (92, forte), P-080 (86), P-064 (86) | Metodo 82 su 100, voi chiedete circa 83. Ruoli più adatti: Analista territoriale (GIS), Cloud e DevOps engineer. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 82 | Voce Artificiale Tre Laghi | intelligenza artificiale | Ingegnere machine learning, senior, con molta autonomia | P-070 (88, forte), P-028 (84), P-062 (79) | Curiosità 92 su 100, voi chiedete circa 84. Ruoli più adatti: AI engineer, Ricercatore scientifico. | Analisi è 64 su 100, voi chiedete circa 82. | 1 |
| 83 | Officina Digitale Pontenuovo Finto | software | Sviluppatore frontend, alle prime esperienze | P-045 (87), P-002 (87), P-022 (84) | Curiosità 79 su 100, voi chiedete circa 79. Ruoli più adatti: Ricercatore scientifico, Sviluppatore front-end. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 2 |
| 84 | Assicura Online Pinco | assicurazioni | Product owner area clienti, con qualche anno di esperienza | P-047 (81), P-058 (78), P-015 (76) | Leadership 86 su 100, voi chiedete circa 71. Ruoli più adatti: Product Manager, Business developer. | Un vostro indispensabile non è provato, «rispetta le scadenze e lascia il lavoro in ordine per chi viene dopo»: Metodo è 31 su 100. | 1 |
| 85 | Servizi Gentili | consulenza | Service designer sanità, con qualche anno di esperienza | P-067 (86), P-087 (85), P-003 (76) | Curiosità 90 su 100, voi chiedete circa 74. Ruoli più adatti: UX Researcher, Divulgatore scientifico. | Relazione è 68 su 100, voi chiedete circa 79. | 2 |
| 86 | Pale e Vento Isolalunga | energia | Tecnico eolico trasfertista, con qualche anno di esperienza | P-100 (86), P-062 (82), P-042 (81) | Analisi 76 su 100, voi chiedete circa 68. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 1 |
| 87 | Suoni di Cantina | musica | Producer podcast e musica, con qualche anno di esperienza | P-031 (74) | Creatività 72 su 100, voi chiedete circa 84. Ruoli più adatti: Organizzatore di festival, Art director. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 15 |
| 88 | Mappe Vallestorta | territorio | Analista GIS, alle prime esperienze | P-090 (92, forte), P-028 (88, forte), P-086 (88) | Analisi 93 su 100, voi chiedete circa 87. Ruoli più adatti: Analista territoriale (GIS), Data Analyst. | Concretezza è 49 su 100, voi chiedete circa 62. | 4 |
| 89 | Rilievi Quota Cento | rilievi | Pilota droni per rilievi agricoli, con qualche anno di esperienza | P-100 (85), P-054 (83), P-052 (82) | Analisi 76 su 100, voi chiedete circa 66. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 2 |
| 90 | Restauri Bottega Antea | restauro | Restauratore di mobili antichi, senior, con molta autonomia | P-048 (93, forte) | Metodo 80 su 100, voi chiedete circa 81. Ruoli più adatti: Restauratore, Architetto. | Su Concretezza la persona non si ritrova nel suo risultato, e per voi conta molto. | 1 |
| 91 | Sentieri Passolento | turismo | Guida escursionistica, alle prime esperienze | P-069 (93, forte) | Concretezza 91 su 100, voi chiedete circa 87. Ruoli più adatti: Guida naturalistica, Sommelier. | Relazione è 60 su 100, voi chiedete circa 73. | 1 |
| 92 | Enoteca Tappo Lungo | ristorazione | Sommelier di sala, con qualche anno di esperienza | P-069 (78), P-075 (76), P-078 (74) | Concretezza 91 su 100, voi chiedete circa 84. Ruoli più adatti: Guida naturalistica, Sommelier. | Sente più vicino un altro lavoro: Guida naturalistica. Chiedetele prima di tutto se questo ruolo le interessa. | 8 |
| 93 | Festival Notti Chiare | cultura | Organizzatore di rassegne estive, senior, con molta autonomia | P-031 (81), P-071 (75) | Leadership 81 su 100, voi chiedete circa 64. Ruoli più adatti: Organizzatore di festival, Art director. | Curiosità è 64 su 100, voi chiedete circa 87. | 6 |
| 94 | Scienza a Merenda | divulgazione | Divulgatore per scuole e musei, alle prime esperienze | P-079 (88, forte), P-029 (88), P-081 (77) | Curiosità 90 su 100, voi chiedete circa 86. Ruoli più adatti: Curatore museale, Giornalista. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 1 |
| 95 | Ponte di Parole | sociale | Mediatore linguistico in ospedale, con qualche anno di esperienza | P-063 (85), P-081 (82), P-003 (79) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Mediatore culturale e interprete, Psicologo. | Un vostro indispensabile non è provato, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 42 su 100. | 5 |
| 96 | Autonoleggio Giro Largo | noleggio | Addetto banco noleggio e clienti, alle prime esperienze | P-095 (85), P-055 (85), P-033 (80) | Relazione 92 su 100, voi chiedete circa 89. Ruoli più adatti: Assistente sociale, Account manager. | Ha già più esperienza di quella che chiedete. Non è un limite: chiedetele se il ruolo le interessa così com'è. | 18 |
| 97 | Sementi Campo Tondo | agricoltura | Tecnico commerciale prodotti agricoli, con qualche anno di esperienza | P-094 (86), P-095 (79), P-055 (78) | Relazione 75 su 100, voi chiedete circa 77. Ruoli più adatti: Business developer, Commerciale. | Concretezza è 55 su 100, voi chiedete circa 66. | 1 |
| 98 | Macchine Caffè Tazzapiena | elettrodomestici | Responsabile assistenza post vendita, guida altre persone | P-044 (88), P-026 (84), P-056 (77) | Metodo 82 su 100, voi chiedete circa 85. Ruoli più adatti: Operations manager, Project manager. | Un vostro indispensabile non è provato, «prima di proporre qualcosa controlla i dati, e sa dire da dove vengono»: Analisi è 48 su 100. | 4 |
| 99 | Residenze Terza Primavera | sociale | Coordinatore di struttura per anziani, guida altre persone | P-044 (92, forte), P-060 (89), P-027 (89) | Metodo 82 su 100, voi chiedete circa 66. Ruoli più adatti: Operations manager, Project manager. | I numeri non mostrano dubbi evidenti. Non vuol dire che non ce ne siano. | 7 |
| 100 | Impresa Zero Undici | servizi alle imprese | Braccio destro di chi fonda l'azienda, senior, con molta autonomia | P-088 (95), P-094 (91), P-078 (87) | Curiosità 81 su 100, voi chiedete circa 66. Ruoli più adatti: Imprenditore, Consulente di innovazione. | Su Relazione la persona non si ritrova nel suo risultato, e per voi conta molto. | 1 |
