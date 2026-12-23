# Prova del match: 100 persone, 100 responsabili, 100 aziende

Documento generato da `node tests/matching/simulazione.mjs`. Non modificarlo a mano: un test controlla che corrisponda al motore.

> **È una simulazione.** Persone, aziende e ricerche sono inventate, e ogni somiglianza con aziende vere è casuale. I numeri dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono se un'assunzione vera andrebbe bene.

## In breve

| Misura | Risultato medio | Tra una prova e l'altra | Scegliendo a caso |
|---|---|---|---|
| **top1**: la persona più affine è al primo posto | **24%** | 17% / 34% | 1% |
| **top3**: è tra i primi tre | **48%** | 37% / 61% | 3% |
| **top10**: è tra i primi dieci | **80%** | 72% / 86% | 10% |

Media di 30 prove, ognuna con 100 persone e 100 ricerche. La colonna in mezzo mostra la prova peggiore e la migliore. Nella prova della tabella finale i valori sono 23%, 50% e 78%.

- Il match è molto meglio del caso, ma **circa una volta su due la persona più affine non è tra i primi tre**. Va letto come una rosa da cui partire, non come una scelta.
- Unire dimensioni e mestiere serve: con le sole dimensioni il top3 scende a 32%, con il solo mestiere a 40%.
- Anche con due test perfetti il top3 si ferma al 70%. Quello che manca fino a lì viene dalle risposte incerte dei due test, il resto dalla formula del match.
- Nella tabella finale 43 ricerche su 100 non hanno nessun «match forte», e il report lo dice.

## Che cosa significano top1, top3 e top10

Ogni persona simulata ha tratti veri, un mestiere e un livello. Ogni ricerca ha un bisogno vero. **Il match non li vede**: riceve solo le risposte ai due test.

Una formula dichiarata, da 0 a 100, dice quanto una persona è affine a una ricerca:

- 50% somiglianza tra i tratti veri della persona e il bisogno vero
- 35% mestiere: pieno se è lo stesso, a metà strada se è della stessa area
- 15% livello di esperienza vero

La persona con il valore più alto è «la più affine». top1, top3 e top10 contano in quante ricerche il match la mette al primo posto, tra i primi tre o tra i primi dieci.

Una seconda misura non usa la formula: la persona che **fa davvero quel mestiere** è tra i primi? Vale per le 95 ricerche in cui c'è: 26%, 51% e 83%.

Una terza guarda la qualità della rosa: dei primi tre proposti, il 62% è davvero tra i dieci più affini. La loro affinità media è 57,6, contro 34,2 di una persona a caso e 73,6 della scelta migliore possibile.

## Metodo

1. **100 persone.** Sono personas già nel repo (`docs/PERSONAS-100.md`): età, momento, mestiere e tratti diversi. Ognuna fa il test rapido con il motore vero, sbagliando come sbaglia una persona. Dal risultato nasce un profilo anonimo.
2. **100 responsabili.** 100 aziende inventate, di settori diversi e con 8 modi di operare (procedure e controlli; impresa familiare, si fa un po' di tutto; cambia spesso, poche regole; decide guardando i numeri; al centro le persone seguite; lavoro sul campo, tempi stretti; vive di idee nuove; orientata ai clienti e ai risultati). Ognuno cerca un ruolo diverso e fa il test aziende con il motore vero: scelte, gettoni, correzione dell'anteprima, punti fermi, allarmi. Le risposte seguono il bisogno vero più un errore, più grande per chi è lontano dal lavoro.
3. **Il match.** Ogni report passa dalla stessa funzione che usa la pagina, contro i 100 profili. Il voto pesa dimensioni 50%, mestiere 30%, livello 10%, punti fermi e allarmi 10%.
4. **Numeri nuovi.** Durante il lavoro abbiamo provato il motore con altri semi casuali. I risultati qui usano semi a partire da 1000, mai usati prima. I pesi sono rimasti quelli scelti all'inizio: le alternative provate non erano migliori in modo netto.

## Distribuzione

Dove finisce la persona più affine, nella prova della tabella:

| Posto nel match | Ricerche su 100 |
|---|---|
| 1 | 23 |
| 2 o 3 | 27 |
| da 4 a 10 | 28 |
| da 11 a 20 | 11 |
| oltre 20 | 11 |

Le fasce scritte nel report, su cinque prove:

| Fascia | Voto | Profili per ricerca | Affinità vera media |
|---|---|---|---|
| match forte | da 85 | 2,0 | 59,5 |
| buon match | da 76 a 84 | 6,5 | 50,1 |
| da valutare | sotto 76 | 91,4 | 32,5 |

Le fasce sono in ordine giusto. Un «match forte» resta comunque lontano da 100: è un buon motivo per un colloquio, non una certezza.

Per funzione cercata:

| Funzione | Ricerche | top3 | top10 |
|---|---|---|---|
| Negozio, ristorazione, accoglienza | 9 | 56% | 81% |
| Produzione, logistica, operazioni | 14 | 55% | 88% |
| Tecnologia e dati | 15 | 54% | 87% |
| Amministrazione, finanza, legale | 11 | 47% | 83% |
| Un'altra funzione | 12 | 44% | 70% |
| Vendite e clienti | 9 | 43% | 73% |
| Marketing, comunicazione, prodotto | 16 | 43% | 79% |
| Risorse umane, formazione, cura | 14 | 43% | 75% |

Per livello cercato:

| Livello | Ricerche | top3 | top10 |
|---|---|---|---|
| Senior, con molta autonomia | 20 | 55% | 81% |
| Con qualche anno di esperienza | 53 | 52% | 83% |
| Guida altre persone | 7 | 48% | 69% |
| Alle prime esperienze | 20 | 32% | 74% |

## Casi riusciti

- **Copywriter per campagne digitali**, Agenzia Lampadina Blu: al primo posto P-001, voto 92, che è anche la persona più affine.
- **Infermiere di reparto notturno**, Clinica Poggio Sereno: al primo posto P-027, voto 91, che è anche la persona più affine.
- **Project manager nuovi impianti**, Impianti Neve Alta: al primo posto P-044, voto 91, che è anche la persona più affine.
- **UX designer servizi pubblici**, Interfaccia Limpida: al primo posto P-087, voto 90, che è anche la persona più affine.
- **Consulente per il risparmio delle famiglie**, Risparmio Quercia Alta: al primo posto P-099, voto 90, che è anche la persona più affine.

## Casi falliti

- **Medico di medicina generale**, Ambulatori San Trifoglio: la persona più affine (P-059) è al posto 55. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Dubbio principale: Controllate il vostro allarme «perde pezzi e scadenze per strada»: Metodo è 29 su 100.
- **Content strategist**, Contenuti Mezzaluna: la persona più affine (P-055) è al posto 37. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Dubbio principale: Un vostro indispensabile è da verificare, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 49 su 100.
- **Responsabile assistenza post vendita**, Macchine Caffè Tazzapiena: la persona più affine (P-092) è al posto 35. Motivo: il mestiere è riconosciuto, ma i tratti misurati si allontanano. Dubbio principale: Un vostro indispensabile è da verificare, «prima di proporre qualcosa controlla i dati, e sa dire da dove vengono»: Analisi è 48 su 100.
- **Addetto ufficio stampa**, Relazioni e Righe: la persona più affine (P-053) è al posto 33. Motivo: il suo mestiere è solo al posto 7 nel suo test. Dubbio principale: Relazione è 59 su 100, voi chiedete circa 89.
- **Istruttore ufficio gare e bandi**, Comune di Roccafinta Marina: la persona più affine (P-006) è al posto 32. Motivo: il suo mestiere è solo al posto 9 nel suo test. Dubbio principale: Un vostro indispensabile è da verificare, «ascolta clienti e colleghi, che tornano volentieri a chiederle aiuto»: Relazione è 48 su 100.
- **Coordinatore di struttura per anziani**, Residenze Terza Primavera: la persona più affine (P-092) è al posto 32. Motivo: il mestiere è riconosciuto, ma i tratti misurati si allontanano. Dubbio principale: Relazione è 57 su 100, voi chiedete circa 85.
- **Perito sinistri abitazioni**, Perizie Cardo Secco: la persona più affine (P-032) è al posto 31. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Dubbio principale: Un vostro indispensabile è da verificare, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 42 su 100.
- **Nutrizionista per mense scolastiche**, Mense Saporpieno: la persona più affine (P-035) è al posto 28. Motivo: il test di questa persona non mette il suo mestiere tra i primi dieci. Dubbio principale: Relazione è 62 su 100, voi chiedete circa 79.

## Distorsioni

La tabella mostra quanto spesso un gruppo compare tra i primi tre. 1,00 è la media. «Atteso» è quanto comparirebbe se il match vedesse la verità simulata.

| Gruppo | Persone | Nel match | Atteso |
|---|---|---|---|
| Età meno di 27 | 22 | 0,95 | 0,92 |
| Età 27-39 | 45 | 1,09 | 1,18 |
| Età 40-49 | 21 | 0,94 | 0,78 |
| Età 50 e oltre | 12 | 0,87 | 0,86 |
| Poca confidenza col digitale | 14 | 0,93 | 0,88 |
| Molta confidenza col digitale | 69 | 1,03 | 1,04 |
| Poca pazienza con i test | 12 | 1,00 | 0,92 |
| Lavori manuali, di cura, ospitalità | 29 | 1,02 | 0,99 |
| Lavori d'ufficio | 71 | 0,99 | 1,00 |

- **Corretta durante il lavoro.** La prima versione dava il voto pieno sul livello a chi *poteva* andare bene. Le persone sotto i 27 anni comparivano 0,58 volte la media, contro 0,92 attese (misurato sui semi usati durante il lavoro). Ora, sui semi nuovi, sono a 0,95.
- **Resta.** Chi ha 40-49 anni compare un po' più dell'atteso, chi ha 27-39 un po' meno. Il test chiede in che momento è una persona, non il suo livello.
- **Profili che escono spesso.** In 30 prove, il profilo più frequente è tra i primi tre in media 6,0 ricerche su 100, il meno frequente in 1,1. Nella prova della tabella 9 persone su 100 non compaiono mai tra i primi tre.
- **Non misurato.** Genere, origine e disabilità non sono nei profili: il match non li usa, ma non possiamo dire che non ci siano effetti indiretti.

## Che cosa abbiamo imparato su test e report

- **I ruoli simili ora partono dal mestiere.** Prima si guardavano solo i modi di lavorare, e per una pianificazione commerciale usciva «Farmacista». Il ruolo vero è tra i tre mostrati nel 98% delle ricerche, contro il 62% di prima (88 ricerche con un ruolo nel catalogo). Il dato è favorevole per costruzione: i titoli simulati sono chiari, e li ha scritti chi ha scritto le regole per riconoscerli.
- **La correzione dell'anteprima serve.** Chi corregge (12% delle prove) porta l'errore medio da 12,8 a 10,9 punti. È un'ipotesi favorevole: nella simulazione chi corregge sa che cosa gli serve.
- **Il profilo dell'azienda sbaglia in media di 9,7 punti su 100** per dimensione. Differenze di pochi punti non vanno lette come vere: il report non le segnala come dubbi.
- **Manca una domanda sul livello nel test delle persone.** Le ricerche per chi è alle prime esperienze sono le più difficili (top3 32%). Una domanda sola aiuterebbe.
- **Manca il settore nel test aziende.** Oggi si capisce solo dal titolo e dalla funzione.
- **Titoli e abilitazioni.** Per medici, avvocati e altri il report ricorda di chiederli: RoleFit non li conosce.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e affinità nascono dallo stesso modello a sette dimensioni che il match usa. Nel mondo vero i numeri sarebbero quasi certamente più bassi.
- Il peso del mestiere nella formula dell'affinità è una nostra scelta. Con un'altra scelta i numeri cambiano.
- Gli errori delle risposte sono ipotesi (chi lavora con la persona ±9, titolare ±12, risorse umane ±14).
- Nella simulazione nessuno abbandona il test, risponde a caso o cerca di fare bella figura.
- 100 persone sono poche: spesso c'è una sola persona per mestiere, e in 5 ricerche nessuna.
- Le scene scritte dall'AI non sono provate qui: si usano quelle fisse.
- Competenze, titoli, stipendio, sede e disponibilità non entrano nel match.

Per sapere se funziona davvero servono persone e aziende vere, con il loro consenso: per esempio chiedere ai responsabili, senza mostrare il voto, chi inviterebbero a un colloquio, e confrontare.

## Le 100 ricerche

I primi tre profili di ogni ricerca, con il voto. Nell'ultima colonna, il posto a cui il match ha messo la persona più affine. Le motivazioni sono quelle scritte dal motore per il primo profilo. I dati completi sono in `docs/matching-100-dati.json`.

| N. | Azienda (inventata) | Settore | Ricerca | Migliori match | Perché il primo | Il dubbio | La più affine è al posto |
|---|---|---|---|---|---|---|---|
| 1 | Assicurazioni Valdorana | assicurazioni | Specialista junior pianificazione commerciale – rete agenzie, alle prime esperienze | P-099 (85), P-023 (85), P-041 (84) | Relazione 84 su 100, voi chiedete circa 85. Ruoli più adatti: Consulente finanziario, Account manager. | Curiosità è 46 su 100, voi chiedete circa 65. | 14 |
| 2 | Tessitura Brunalba | tessile | Responsabile produzione filati, guida altre persone | P-044 (88), P-026 (85), P-032 (81) | Metodo 82 su 100, voi chiedete circa 87. Ruoli più adatti: Operations manager, Project manager. | Concretezza è 51 su 100, voi chiedete circa 62. | 7 |
| 3 | Caseificio Prato Lieto | alimentare | Addetto qualità latte e formaggi, con qualche anno di esperienza | P-032 (88), P-016 (88), P-030 (87) | Metodo 74 su 100, voi chiedete circa 85. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 6 |
| 4 | Nuvolaria Software | software | Sviluppatore backend per piattaforma prenotazioni, con qualche anno di esperienza | P-017 (87), P-070 (86), P-011 (85) | Curiosità 85 su 100, voi chiedete circa 71. Ruoli più adatti: AI engineer, Data Scientist. | Potrebbe avere meno esperienza di quella che chiedete. | 9 |
| 5 | Banca Terre di Mezzo Adriatico | banca | Analista rischio di credito, con qualche anno di esperienza | P-083 (93), P-091 (93), P-049 (93) | Metodo 83 su 100, voi chiedete circa 89. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 6 | Clinica Poggio Sereno | sanità | Infermiere di reparto notturno, con qualche anno di esperienza | P-027 (91), P-035 (87), P-046 (86) | Relazione 73 su 100, voi chiedete circa 70. Ruoli più adatti: Infermiere, Fisioterapista. | Concretezza è 67 su 100, voi chiedete circa 80. | 1 |
| 7 | Officine Tornabuia | meccanica | Manutentore meccanico di linea, con qualche anno di esperienza | P-100 (88), P-032 (87), P-012 (86) | Concretezza 74 su 100, voi chiedete circa 87. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 8 | Studio Legale Ferrabruna | servizi legali | Avvocato contratti d'impresa, senior, con molta autonomia | P-040 (87), P-089 (86), P-066 (82) | Analisi 70 su 100, voi chiedete circa 64. Ruoli più adatti: Avvocato, Business Analyst. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 9 | Hotel Belriposo Alto | ospitalità | Responsabile ricevimento, guida altre persone | P-078 (83), P-071 (78), P-044 (76) | Leadership 81 su 100, voi chiedete circa 82. Ruoli più adatti: Store manager, Commerciale. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 9 |
| 10 | Trattoria Quattro Pentole | ristorazione | Cuoco capo partita, con qualche anno di esperienza | P-057 (82), P-065 (79), P-031 (75) | Concretezza 80 su 100, voi chiedete circa 87. Ruoli più adatti: Educatore, Chef. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 11 | Agenzia Lampadina Blu | comunicazione | Copywriter per campagne digitali, con qualche anno di esperienza | P-001 (92), P-061 (91), P-087 (90) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, Social media manager. | Potrebbe avere meno esperienza di quella che chiedete. | 1 |
| 12 | Mobilificio Corte Rovere | arredamento | Progettista di cucine su misura, con qualche anno di esperienza | P-032 (79), P-100 (78), P-012 (77) | Metodo 74 su 100, voi chiedete circa 66. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Concretezza è 67 su 100, voi chiedete circa 80. | 19 |
| 13 | Logistica Tre Valichi | trasporti | Pianificatore flotta e consegne, con qualche anno di esperienza | P-016 (87), P-032 (86), P-012 (86) | Analisi 87 su 100, voi chiedete circa 64. Ruoli più adatti: Responsabile qualità, Specialista di logistica. | Concretezza è 57 su 100, voi chiedete circa 69. | 1 |
| 14 | Energia Colle Ventoso | energia | Tecnico installatore impianti fotovoltaici, alle prime esperienze | P-054 (87), P-100 (83), P-030 (81) | Concretezza 71 su 100, voi chiedete circa 87. Ruoli più adatti: Ingegnere progettista, Tecnico delle energie rinnovabili. | Analisi è 54 su 100, voi chiedete circa 60. | 13 |
| 15 | Cooperativa Mani Vicine | sociale | Educatore per centro pomeridiano, alle prime esperienze | P-046 (80), P-069 (78), P-013 (78) | Relazione 80 su 100, voi chiedete circa 89. Ruoli più adatti: Fisioterapista, Infermiere. | Un vostro indispensabile è da verificare, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 37 su 100. | 3 |
| 16 | Farmacia Olmo Grande | salute | Farmacista al banco, con qualche anno di esperienza | P-039 (83), P-064 (80), P-075 (79) | Metodo 76 su 100, voi chiedete circa 64. Ruoli più adatti: Farmacista, Office manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 17 | Profumeria Vetrochiaro | retail | Store manager punto vendita centro, guida altre persone | P-078 (86), P-026 (83), P-092 (83) | Leadership 81 su 100, voi chiedete circa 68. Ruoli più adatti: Store manager, Commerciale. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 18 | Vini Collina Storta | agricoltura | Agronomo per vigneto, con qualche anno di esperienza | P-054 (81), P-052 (80), P-100 (78) | Concretezza 71 su 100, voi chiedete circa 78. Ruoli più adatti: Ingegnere progettista, Tecnico delle energie rinnovabili. | Analisi è 54 su 100, voi chiedete circa 63. | 2 |
| 19 | Gioielli Oradimare | lusso | Brand manager linea sposa, senior, con molta autonomia | P-015 (82), P-087 (78), P-019 (77) | Creatività 83 su 100, voi chiedete circa 87. Ruoli più adatti: Brand manager, Content strategist. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 20 | Mercati Fontechiara | grande distribuzione | Buyer ortofrutta, con qualche anno di esperienza | P-016 (83), P-024 (82), P-012 (80) | Analisi 87 su 100, voi chiedete circa 87. Ruoli più adatti: Responsabile qualità, Specialista di logistica. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 4 |
| 21 | Consulenza Bussola Nord | consulenza | Consulente organizzazione aziendale, senior, con molta autonomia | P-066 (82), P-036 (76), P-089 (75) | Analisi 86 su 100, voi chiedete circa 71. Ruoli più adatti: Consulente di management, Avvocato. | Leadership è 54 su 100, voi chiedete circa 66. | 1 |
| 22 | Assist Tredici | servizi digitali | Customer success per clienti business, con qualche anno di esperienza | P-099 (92), P-023 (89), P-077 (87) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Consulente finanziario, Account manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 23 | Edizioni Carta Lunga | editoria | Redattore di cronaca locale, alle prime esperienze | P-001 (92), P-029 (91), P-079 (89) | Creatività 92 su 100, voi chiedete circa 78. Ruoli più adatti: Copywriter, Social media manager. | Relazione è 54 su 100, voi chiedete circa 64. | 2 |
| 24 | Musei Riuniti Valscura | cultura | Curatore mostre temporanee, senior, con molta autonomia | P-079 (76), P-087 (75), P-073 (74) | Curiosità 90 su 100, voi chiedete circa 86. Ruoli più adatti: Giornalista, Content strategist. | Lavora in modo simile a quello che cercate, ma non è detto che questo mestiere le interessi: chiedetelo per primo. | 15 |
| 25 | Scuola Arcobaleno Fermo | istruzione | Docente di lettere, con qualche anno di esperienza | P-050 (91), P-081 (83), P-043 (81) | Relazione 78 su 100, voi chiedete circa 82. Ruoli più adatti: Orientatore e career coach, Formatore. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 7 |
| 26 | Laboratori Quarzovivo | chimica | Tecnico di laboratorio analisi, alle prime esperienze | P-030 (87), P-016 (85), P-064 (84) | Metodo 86 su 100, voi chiedete circa 89. Ruoli più adatti: Ingegnere di produzione, Responsabile qualità. | Concretezza è 60 su 100, voi chiedete circa 76. | 11 |
| 27 | Biofrontiera Lab | biotecnologie | Ricercatore biologia molecolare, senior, con molta autonomia | P-070 (82), P-028 (81), P-017 (80) | Curiosità 92 su 100, voi chiedete circa 75. Ruoli più adatti: AI engineer, Ricercatore scientifico. | Analisi è 64 su 100, voi chiedete circa 87. | 4 |
| 28 | Costruzioni Pietradura Bassa | edilizia | Capocantiere opere civili, guida altre persone | P-042 (88), P-026 (82), P-052 (81) | Concretezza 80 su 100, voi chiedete circa 80. Ruoli più adatti: Geometra e tecnico di cantiere, Elettricista e impiantista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 29 | Studio Architetti Lineaquieta | architettura | Architetto d'interni, con qualche anno di esperienza | P-019 (82), P-005 (81), P-093 (80) | Creatività 92 su 100, voi chiedete circa 75. Ruoli più adatti: Copywriter, UX Designer. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 12 |
| 30 | Personalmente Selezione | risorse umane | Recruiter profili tecnici, con qualche anno di esperienza | P-095 (87), P-033 (85), P-050 (84) | Relazione 92 su 100, voi chiedete circa 89. Ruoli più adatti: Assistente sociale, Account manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 5 |
| 31 | Ceramiche Terracava | ceramica | Impiegato contabilità fornitori, alle prime esperienze | P-038 (90), P-083 (88), P-049 (88) | Metodo 88 su 100, voi chiedete circa 89. Ruoli più adatti: Impiegato amministrativo e contabile, Commercialista. | Analisi è 61 su 100, voi chiedete circa 78. | 5 |
| 32 | Studio Contabile Millerighe | servizi contabili | Consulente fiscale per piccole imprese, con qualche anno di esperienza | P-083 (86), P-038 (85), P-076 (84) | Metodo 83 su 100, voi chiedete circa 79. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 33 | Pagafacile Tre | pagamenti | Product manager app pagamenti, senior, con molta autonomia | P-022 (77), P-017 (75), P-015 (75) | Analisi 90 su 100, voi chiedete circa 66. Ruoli più adatti: Solution architect, Data Scientist. | Un vostro indispensabile è da verificare, «rispetta le scadenze e lascia il lavoro in ordine per chi viene dopo»: Metodo è 41 su 100. | 20 |
| 34 | Fiera Altopiano | eventi | Event manager congressi, con qualche anno di esperienza | P-071 (84), P-026 (75), P-078 (74) | Relazione 72 su 100, voi chiedete circa 68. Ruoli più adatti: Event manager, HR generalist. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 35 | Compagnia Turistica Ventomite | turismo | Creatore di itinerari di viaggio, con qualche anno di esperienza | P-029 (77), P-061 (75), P-021 (74) | Curiosità 90 su 100, voi chiedete circa 68. Ruoli più adatti: Giornalista, Consulente di innovazione. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 36 | Onda Piena Social | comunicazione | Social media manager settore cibo, alle prime esperienze | P-001 (91), P-061 (90), P-029 (86) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, Social media manager. | Relazione è 54 su 100, voi chiedete circa 76. | 7 |
| 37 | Dati e Rotte | dati | Data analyst mobilità urbana, con qualche anno di esperienza | P-080 (90), P-091 (90), P-090 (88) | Analisi 91 su 100, voi chiedete circa 87. Ruoli più adatti: Data Analyst, Data Scientist. | Metodo è 67 su 100, voi chiedete circa 78. | 3 |
| 38 | Meteo Orizzonte | tecnologia | Data scientist previsioni, senior, con molta autonomia | P-091 (85), P-080 (85), P-086 (84) | Analisi 92 su 100, voi chiedete circa 86. Ruoli più adatti: Data Analyst, Analista finanziario. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 39 | Scudo Digitale Est | sicurezza informatica | Specialista sicurezza informatica, con qualche anno di esperienza | P-034 (88), P-080 (87), P-090 (87) | Metodo 82 su 100, voi chiedete circa 76. Ruoli più adatti: Cloud e DevOps engineer, Software tester (QA). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 40 | Reti Montegrigio | telecomunicazioni | Tecnico IT assistenza sedi, alle prime esperienze | P-064 (83), P-084 (82), P-046 (82) | Relazione 64 su 100, voi chiedete circa 67. Ruoli più adatti: Tecnico IT, Farmacista. | Concretezza è 67 su 100, voi chiedete circa 87. | 1 |
| 41 | Cartiera Fiumelento | carta | Ingegnere di processo, con qualche anno di esperienza | P-100 (90), P-032 (90), P-012 (89) | Analisi 76 su 100, voi chiedete circa 78. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 42 | Pompe Idrauliche Saldini Nove | meccanica | Progettista meccanico CAD, alle prime esperienze | P-054 (85), P-100 (81), P-030 (80) | Concretezza 71 su 100, voi chiedete circa 87. Ruoli più adatti: Ingegnere progettista, Tecnico delle energie rinnovabili. | Analisi è 54 su 100, voi chiedete circa 61. | 3 |
| 43 | Fondazione Seme Buono | non profit | Responsabile raccolta fondi, senior, con molta autonomia | P-043 (83), P-021 (79), P-096 (76) | Relazione 86 su 100, voi chiedete circa 89. Ruoli più adatti: Fundraiser, Insegnante. | Un vostro indispensabile è da verificare, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 49 su 100. | 3 |
| 44 | Comune di Roccafinta Marina | ente pubblico | Istruttore ufficio gare e bandi, con qualche anno di esperienza | P-038 (87), P-049 (85), P-074 (82) | Metodo 88 su 100, voi chiedete circa 85. Ruoli più adatti: Impiegato amministrativo e contabile, Commercialista. | Analisi è 61 su 100, voi chiedete circa 78. | 32 |
| 45 | Europonte Progetti | progetti europei | Europrogettista cultura e giovani, con qualche anno di esperienza | P-058 (82), P-085 (82), P-067 (80) | Metodo 75 su 100, voi chiedete circa 74. Ruoli più adatti: Europrogettista, Product Owner. | Relazione è 53 su 100, voi chiedete circa 76. | 20 |
| 46 | Centro Movimento Leggero | sanità | Fisioterapista sportivo, con qualche anno di esperienza | P-027 (89), P-046 (89), P-035 (84) | Relazione 73 su 100, voi chiedete circa 79. Ruoli più adatti: Infermiere, Fisioterapista. | Concretezza è 67 su 100, voi chiedete circa 80. | 2 |
| 47 | Ambulatori San Trifoglio | sanità | Medico di medicina generale, senior, con molta autonomia | P-060 (79), P-027 (76), P-039 (74) | Relazione 93 su 100, voi chiedete circa 89. Ruoli più adatti: Assistente sociale, Infermiere. | Curiosità è 32 su 100, voi chiedete circa 68. | 55 |
| 48 | Centro Ascolto Riva Calma | sanità | Psicologo per adolescenti, con qualche anno di esperienza | P-063 (90), P-081 (88), P-003 (85) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Psicologo, Nutrizionista. | Potrebbe avere meno esperienza di quella che chiedete. | 3 |
| 49 | Mense Saporpieno | ristorazione collettiva | Nutrizionista per mense scolastiche, con qualche anno di esperienza | P-077 (83), P-063 (77), P-039 (77) | Relazione 83 su 100, voi chiedete circa 79. Ruoli più adatti: Customer success manager, Nutrizionista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 28 |
| 50 | Servizi Sociali Alta Conca | sociale | Assistente sociale area famiglie, con qualche anno di esperienza | P-095 (87), P-027 (84), P-013 (84) | Relazione 92 su 100, voi chiedete circa 89. Ruoli più adatti: Assistente sociale, Account manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 8 |
| 51 | Giochi Dadostorto | videogiochi | Game designer per giochi da tavolo e app, con qualche anno di esperienza | P-087 (86), P-009 (84), P-045 (83) | Creatività 81 su 100, voi chiedete circa 74. Ruoli più adatti: Content strategist, UX Designer. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 5 |
| 52 | Interfaccia Limpida | design digitale | UX designer servizi pubblici, con qualche anno di esperienza | P-087 (90), P-061 (89), P-001 (86) | Creatività 81 su 100, voi chiedete circa 86. Ruoli più adatti: Content strategist, UX Designer. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 53 | Ascolto Utenti Lab | ricerca | Ricercatore esperienza utente, con qualche anno di esperienza | P-045 (84), P-070 (84), P-010 (83) | Curiosità 79 su 100, voi chiedete circa 83. Ruoli più adatti: Ricercatore scientifico, Sviluppatore front-end. | Analisi è 62 su 100, voi chiedete circa 83. | 6 |
| 54 | Segno Vivo Grafica | grafica | Graphic designer per imballaggi, alle prime esperienze | P-005 (89), P-093 (87), P-001 (84) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Graphic e UI designer, Videomaker e fotografo. | Curiosità è 44 su 100, voi chiedete circa 60. | 1 |
| 55 | Pubblicità Pesce Volante | pubblicità | Art director, guida altre persone | P-031 (81), P-015 (78), P-082 (77) | Leadership 81 su 100, voi chiedete circa 78. Ruoli più adatti: Art director, Imprenditore. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 5 |
| 56 | Luce Bassa Produzioni | audiovisivo | Videomaker per documentari brevi, con qualche anno di esperienza | P-065 (91), P-093 (88), P-005 (81) | Creatività 91 su 100, voi chiedete circa 87. Ruoli più adatti: Art director, Videomaker e fotografo. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 57 | Relazioni e Righe | comunicazione | Addetto ufficio stampa, alle prime esperienze | P-029 (84), P-061 (82), P-021 (81) | Relazione 73 su 100, voi chiedete circa 89. Ruoli più adatti: Giornalista, Consulente di innovazione. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 33 |
| 58 | Click e Bottega | commercio online | Specialista campagne a pagamento, con qualche anno di esperienza | P-051 (84), P-076 (78), P-080 (78) | Analisi 74 su 100, voi chiedete circa 87. Ruoli più adatti: Performance marketing specialist, Solution architect. | Potrebbe avere meno esperienza di quella che chiedete. | 1 |
| 59 | Detersivi Acquanetta Sud | largo consumo | Marketing specialist prodotti casa, alle prime esperienze | P-073 (84), P-087 (77), P-015 (75) | Metodo 74 su 100, voi chiedete circa 83. Ruoli più adatti: Content strategist, Social media manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 4 |
| 60 | Ricerche Piazza Mercato | ricerche di mercato | Ricercatore sondaggi e consumi, con qualche anno di esperienza | P-070 (79), P-010 (79), P-028 (77) | Curiosità 92 su 100, voi chiedete circa 77. Ruoli più adatti: AI engineer, Ricercatore scientifico. | Analisi è 64 su 100, voi chiedete circa 77. | 2 |
| 61 | Macchine Utensili Garbagnoli Est | meccanica | Commerciale estero macchinari, senior, con molta autonomia | P-013 (86), P-078 (83), P-096 (83) | Relazione 92 su 100, voi chiedete circa 80. Ruoli più adatti: Educatore, Commerciale. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 4 |
| 62 | Packaging Scatolaviva | imballaggi | Account manager grandi clienti, con qualche anno di esperienza | P-099 (87), P-095 (85), P-037 (85) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Consulente finanziario, Account manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 15 |
| 63 | Mobilità Ruotaverde | mobilità | Responsabile sviluppo nuovi mercati, senior, con molta autonomia | P-094 (79), P-047 (77), P-088 (76) | Leadership 75 su 100, voi chiedete circa 64. Ruoli più adatti: Business developer, Commerciale. | Curiosità è 65 su 100, voi chiedete circa 82. | 10 |
| 64 | Risparmio Quercia Alta | finanza | Consulente per il risparmio delle famiglie, con qualche anno di esperienza | P-099 (90), P-037 (87), P-036 (84) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Consulente finanziario, Account manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 65 | Gruppo Alimentare Tavolabella | alimentare | Controller di stabilimento, con qualche anno di esperienza | P-083 (91), P-076 (90), P-049 (90) | Metodo 83 su 100, voi chiedete circa 81. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 66 | Holding Pontelargo Finta | finanza | Analista investimenti, con qualche anno di esperienza | P-091 (92), P-083 (92), P-049 (90) | Analisi 92 su 100, voi chiedete circa 78. Ruoli più adatti: Data Analyst, Analista finanziario. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 10 |
| 67 | Previdenza Lungo Viale | assicurazioni | Attuario fondi pensione, senior, con molta autonomia | P-076 (89), P-083 (86), P-086 (84) | Analisi 87 su 100, voi chiedete circa 78. Ruoli più adatti: Attuario, Controller di gestione. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 68 | Revisione Occhiofermo | revisione | Revisore junior, alle prime esperienze | P-083 (93), P-049 (92), P-076 (87) | Metodo 83 su 100, voi chiedete circa 81. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 6 |
| 69 | Farmaceutica Altarocca Lieve | farmaceutico | Compliance specialist, con qualche anno di esperienza | P-083 (91), P-007 (90), P-014 (88) | Metodo 83 su 100, voi chiedete circa 89. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 70 | Perizie Cardo Secco | assicurazioni | Perito sinistri abitazioni, con qualche anno di esperienza | P-083 (77), P-091 (77), P-086 (76) | Analisi 79 su 100, voi chiedete circa 86. Ruoli più adatti: Controller di gestione, Revisore contabile (auditor). | Un vostro indispensabile è da verificare, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 48 su 100. | 31 |
| 71 | Formazione Passo Dopo Passo | formazione | Formatore competenze digitali, con qualche anno di esperienza | P-050 (89), P-043 (86), P-081 (86) | Relazione 78 su 100, voi chiedete circa 79. Ruoli più adatti: Orientatore e career coach, Formatore. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 72 | Bussola Giovani | orientamento | Orientatore per studenti, alle prime esperienze | P-063 (91), P-081 (89), P-003 (88) | Relazione 84 su 100, voi chiedete circa 89. Ruoli più adatti: Psicologo, Nutrizionista. | Creatività è 42 su 100, voi chiedete circa 62. | 2 |
| 73 | Metalli Lunabruna | metallurgia | HR generalist di stabilimento, con qualche anno di esperienza | P-050 (83), P-033 (82), P-037 (82) | Relazione 78 su 100, voi chiedete circa 70. Ruoli più adatti: Orientatore e career coach, Formatore. | Metodo è 63 su 100, voi chiedete circa 86. | 4 |
| 74 | Studio Dentistico Sorriso Piano | sanità | Segreteria e organizzazione studio, con qualche anno di esperienza | P-038 (92), P-044 (83), P-039 (82) | Metodo 88 su 100, voi chiedete circa 86. Ruoli più adatti: Impiegato amministrativo e contabile, Commercialista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 6 |
| 75 | Impianti Neve Alta | turismo | Project manager nuovi impianti, senior, con molta autonomia | P-044 (91), P-026 (85), P-042 (81) | Metodo 82 su 100, voi chiedete circa 88. Ruoli più adatti: Operations manager, Project manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 76 | Officina Idee Larghe | innovazione | Consulente innovazione per imprese, senior, con molta autonomia | P-088 (79), P-029 (78), P-061 (72) | Curiosità 81 su 100, voi chiedete circa 71. Ruoli più adatti: Imprenditore, Consulente di innovazione. | Creatività è 62 su 100, voi chiedete circa 87. | 23 |
| 77 | Verde Misura | ambiente | Specialista bilancio di sostenibilità, con qualche anno di esperienza | P-004 (83), P-010 (83), P-006 (82) | Curiosità 82 su 100, voi chiedete circa 86. Ruoli più adatti: Ricercatore di mercato, Consulente di sostenibilità (ESG). | Potrebbe avere meno esperienza di quella che chiedete. | 28 |
| 78 | Contenuti Mezzaluna | editoria digitale | Content strategist, senior, con molta autonomia | P-001 (88), P-061 (87), P-087 (86) | Creatività 92 su 100, voi chiedete circa 87. Ruoli più adatti: Copywriter, Social media manager. | Potrebbe avere meno esperienza di quella che chiedete. | 37 |
| 79 | Piattaforme Sestante | software | Solution architect settore pubblico, senior, con molta autonomia | P-086 (86), P-091 (85), P-080 (85) | Analisi 92 su 100, voi chiedete circa 87. Ruoli più adatti: Data Analyst, Attuario. | Leadership è 32 su 100, voi chiedete circa 66. | 5 |
| 80 | Collauda Bene | software | Software tester, alle prime esperienze | P-011 (91), P-098 (89), P-030 (89) | Metodo 85 su 100, voi chiedete circa 89. Ruoli più adatti: Software tester (QA), Cloud e DevOps engineer. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 4 |
| 81 | Server Montefreddo | servizi cloud | Sistemista cloud, con qualche anno di esperienza | P-090 (88), P-034 (88), P-080 (87) | Analisi 93 su 100, voi chiedete circa 86. Ruoli più adatti: Data Analyst, Cloud e DevOps engineer. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 82 | Voce Artificiale Tre Laghi | intelligenza artificiale | Ingegnere machine learning, senior, con molta autonomia | P-017 (85), P-070 (83), P-022 (83) | Curiosità 85 su 100, voi chiedete circa 87. Ruoli più adatti: AI engineer, Data Scientist. | Potrebbe avere meno esperienza di quella che chiedete. | 2 |
| 83 | Officina Digitale Pontenuovo Finto | software | Sviluppatore frontend, alle prime esperienze | P-097 (88), P-017 (88), P-045 (84) | Creatività 89 su 100, voi chiedete circa 85. Ruoli più adatti: Content strategist, Copywriter. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 5 |
| 84 | Assicura Online Pinco | assicurazioni | Product owner area clienti, con qualche anno di esperienza | P-056 (82), P-058 (78), P-099 (78) | Metodo 79 su 100, voi chiedete circa 66. Ruoli più adatti: Product Owner, Funzionario pubblico. | Un vostro indispensabile è da verificare, «impara cose nuove da sé, senza che qualcuno glielo chieda»: Curiosità è 47 su 100. | 4 |
| 85 | Servizi Gentili | consulenza | Service designer sanità, con qualche anno di esperienza | P-061 (84), P-087 (83), P-067 (80) | Creatività 92 su 100, voi chiedete circa 73. Ruoli più adatti: Copywriter, Social media manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 2 |
| 86 | Pale e Vento Isolalunga | energia | Tecnico eolico trasfertista, con qualche anno di esperienza | P-100 (87), P-012 (82), P-054 (81) | Analisi 76 su 100, voi chiedete circa 71. Ruoli più adatti: Ingegnere di produzione, Ingegnere progettista. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 1 |
| 87 | Suoni di Cantina | musica | Producer podcast e musica, con qualche anno di esperienza | P-001 (89), P-061 (89), P-087 (87) | Creatività 92 su 100, voi chiedete circa 78. Ruoli più adatti: Copywriter, Social media manager. | Potrebbe avere meno esperienza di quella che chiedete. | 27 |
| 88 | Mappe Vallestorta | territorio | Analista GIS, alle prime esperienze | P-080 (94), P-091 (88), P-028 (88) | Analisi 91 su 100, voi chiedete circa 86. Ruoli più adatti: Data Analyst, Data Scientist. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 14 |
| 89 | Rilievi Quota Cento | rilievi | Pilota droni per rilievi agricoli, con qualche anno di esperienza | P-054 (82), P-052 (81), P-084 (79) | Concretezza 71 su 100, voi chiedete circa 87. Ruoli più adatti: Ingegnere progettista, Tecnico delle energie rinnovabili. | Analisi è 54 su 100, voi chiedete circa 66. | 1 |
| 90 | Restauri Bottega Antea | restauro | Restauratore di mobili antichi, senior, con molta autonomia | P-042 (62), P-026 (60), P-048 (58) | Concretezza 80 su 100, voi chiedete circa 80. Ruoli più adatti: Geometra e tecnico di cantiere, Elettricista e impiantista. | Metodo è 69 su 100, voi chiedete circa 89. | 3 |
| 91 | Sentieri Passolento | turismo | Guida escursionistica, alle prime esperienze | P-084 (84), P-069 (77), P-025 (73) | Concretezza 69 su 100, voi chiedete circa 73. Ruoli più adatti: Agronomo, Tecnico IT. | Relazione è 62 su 100, voi chiedete circa 82. | 2 |
| 92 | Enoteca Tappo Lungo | ristorazione | Sommelier di sala, con qualche anno di esperienza | P-060 (74), P-075 (73), P-046 (72) | Relazione 93 su 100, voi chiedete circa 85. Ruoli più adatti: Assistente sociale, Infermiere. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 7 |
| 93 | Festival Notti Chiare | cultura | Organizzatore di rassegne estive, senior, con molta autonomia | P-088 (92), P-031 (85), P-082 (78) | Curiosità 81 su 100, voi chiedete circa 86. Ruoli più adatti: Imprenditore, Consulente di innovazione. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 3 |
| 94 | Scienza a Merenda | divulgazione | Divulgatore per scuole e musei, alle prime esperienze | P-063 (88), P-003 (88), P-081 (86) | Relazione 84 su 100, voi chiedete circa 67. Ruoli più adatti: Psicologo, Nutrizionista. | Un vostro indispensabile è da verificare, «quando la strada solita non funziona, ne propone un'altra»: Creatività è 42 su 100. | 20 |
| 95 | Ponte di Parole | sociale | Mediatore linguistico in ospedale, con qualche anno di esperienza | P-081 (78), P-063 (76), P-050 (75) | Relazione 87 su 100, voi chiedete circa 89. Ruoli più adatti: Orientatore e career coach, Psicologo. | Lavora in modo simile a quello che cercate, ma non è detto che questo mestiere le interessi: chiedetelo per primo. | 8 |
| 96 | Autonoleggio Giro Largo | noleggio | Addetto banco noleggio e clienti, alle prime esperienze | P-023 (87), P-099 (84), P-075 (82) | Relazione 93 su 100, voi chiedete circa 89. Ruoli più adatti: Customer success manager, Recruiter. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 9 |
| 97 | Sementi Campo Tondo | agricoltura | Tecnico commerciale prodotti agricoli, con qualche anno di esperienza | P-094 (81), P-078 (79), P-092 (75) | Leadership 75 su 100, voi chiedete circa 66. Ruoli più adatti: Business developer, Commerciale. | Concretezza è 55 su 100, voi chiedete circa 80. | 1 |
| 98 | Macchine Caffè Tazzapiena | elettrodomestici | Responsabile assistenza post vendita, guida altre persone | P-099 (77), P-077 (76), P-008 (75) | Leadership 61 su 100, voi chiedete circa 64. Ruoli più adatti: Consulente finanziario, Account manager. | Metodo è 65 su 100, voi chiedete circa 85. | 35 |
| 99 | Residenze Terza Primavera | sociale | Coordinatore di struttura per anziani, guida altre persone | P-039 (88), P-060 (88), P-027 (87) | Metodo 76 su 100, voi chiedete circa 66. Ruoli più adatti: Farmacista, Office manager. | I numeri non mostrano dubbi evidenti. Competenze tecniche ed esperienza restano da verificare. | 32 |
| 100 | Impresa Zero Undici | servizi alle imprese | Braccio destro di chi fonda l'azienda, senior, con molta autonomia | P-088 (86), P-094 (81), P-082 (81) | Curiosità 81 su 100, voi chiedete circa 66. Ruoli più adatti: Imprenditore, Consulente di innovazione. | Relazione è 49 su 100, voi chiedete circa 68. | 1 |
