// Scrive docs/MATCHING-100.md, docs/MODELLO-FIDUCIA.md e docs/matching-100-dati.json
// dai risultati di simulazione.mjs e da prima.json (confronto.mjs). Tutti i numeri sono calcolati: a mano ci sono solo le frasi.
import fs from 'node:fs';
import * as I from '../../js/azienda-items.js';
import { PESI, PESI_CONFIDENZA, SOGLIE, FASCE_MATCH, FASCE_CONFIDENZA } from '../../js/match-engine.js';
import { GIUSTO } from './audit.mjs';
import { MODI } from './aziende-100.mjs';

const pct = (x) => `${Math.round(x * 100)}%`;
const n1 = (x) => x.toFixed(1).replace('.', ',');
const n2 = (x) => x.toFixed(2).replace('.', ',');
const tab = (testa, righe) => [`| ${testa.join(' | ')} |`, `|${testa.map(() => '---').join('|')}|`, ...righe.map((r) => `| ${r.map((c) => String(c).replaceAll('|', '/')).join(' | ')} |`)].join('\n');
const FERMA = { 'mestiere-ignoto': 'il lavoro non è riconosciuto', mestiere: 'sembra un altro lavoro', livello: 'il livello è lontano', indispensabile: 'un indispensabile non è provato', allarme: 'scatta un allarme', voto: 'il voto è basso', confidenza: 'la confidenza è bassa' };
const livello = (id) => I.LIVELLI.find((l) => l.id === id).testo.toLowerCase();

export function dati(d) {
  return JSON.stringify({
    avviso: 'Persone, aziende e ricerche inventate. La verità è simulata: vedi docs/MATCHING-100.md.',
    metriche: { tabella: d.uno, media_prove: d.media, minimo_massimo: d.campo, prove: d.prove, solo_dimensioni: d.solo.dimensioni, solo_mestiere: d.solo.mestiere, senza_rumore: d.senzaRumore },
    ricerche: d.ufficiale.ricerche.map((x) => ({
      n: x.A.id, azienda: x.A.azienda, settore: x.A.settore, modo: x.A.modo, compila: x.A.compila, titolo: x.A.titolo, livello: x.A.livello, funzione: x.A.funzione,
      settore_risposto: x.report.ricerca.settore, bisogno_vero: x.T, profilo_ricavato: x.report.assi, indispensabili: x.report.ricerca.indispensabili, allarmi: x.report.ricerca.allarmi, ruoli_simili: x.report.realta.vicini.map((v) => v.nome),
      match: x.esito.ordine.slice(0, 10).map((m) => ({ profilo: m.codice, voto: m.voto, confidenza: m.confidenza, fascia: m.fascia, posto_vero: x.rangoVero[m.codice] })),
      esito: x.esito.esito,
      persona_piu_affine: x.vere[0].codice, posto_nel_match: x.posMigliore,
    })),
  }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1) + '\n';
}

export function documento(d) {
  const { PESI_VERITA, RUMORE, PRIMA_PROVA } = d.costanti;
  const R = d.ufficiale.ricerche;
  const M = d.media;
  const dentro = (a, b) => R.filter((x) => x.posMigliore >= a && x.posMigliore <= b).length;
  const riuscite = R.filter((x) => x.posMigliore === 1).sort((a, b) => b.esito.ordine[0].voto - a.esito.ordine[0].voto).slice(0, 5);
  const fallite = [...R].sort((a, b) => b.posMigliore - a.posMigliore).slice(0, 8);
  const volte = Object.values(d.viste).map((v) => v.match);
  const primi3 = {}; R.forEach((x) => x.lista.slice(0, 3).forEach((c) => { primi3[c] = (primi3[c] || 0) + 1; }));
  const senzaForte = R.filter((x) => x.esito.esito !== 'forte').length;
  const perche = (x) => {
    const b = x.perCodice[x.vere[0].codice];
    const visto = d.ufficiale.profili.find((p) => p.codice === b.codice).ruoli.map((r) => r.id);
    const noto = x.A.veri.includes(b.ruolo) ? visto.indexOf(b.ruolo) : -1;
    const m = x.esito.ordine[x.posMigliore - 1];
    return `${noto < 0 ? 'il test di questa persona non mette il suo mestiere tra i primi dieci' : noto > 2 ? `il suo mestiere è solo al posto ${noto + 1} nel suo test` : 'il mestiere è riconosciuto, ma i tratti misurati si allontanano'}. Che cosa la ferma: ${m.blocchi.map((b) => FERMA[b]).join(', ') || 'niente'}`;
  };
  return `# Prova del match: 100 persone, 100 responsabili, 100 aziende

Documento generato da \`node tests/matching/simulazione.mjs\`. Non modificarlo a mano: un test controlla che corrisponda al motore.

> **È una simulazione.** Persone, aziende e ricerche sono inventate, e ogni somiglianza con aziende vere è casuale. I numeri dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono se un'assunzione vera andrebbe bene.

## In breve

${tab(['Misura', 'Risultato medio', 'Tra una prova e l\'altra', 'Scegliendo a caso'], [
    ['**top1**: la persona più affine è al primo posto', `**${pct(M.top1)}**`, d.campo.top1.map(pct).join(' / '), '1%'],
    ['**top3**: è tra i primi tre', `**${pct(M.top3)}**`, d.campo.top3.map(pct).join(' / '), '3%'],
    ['**top10**: è tra i primi dieci', `**${pct(M.top10)}**`, d.campo.top10.map(pct).join(' / '), '10%'],
  ])}

Media di ${d.prove} prove, ognuna con 100 persone e 100 ricerche. La colonna in mezzo mostra la prova peggiore e la migliore. Nella prova della tabella finale i valori sono ${pct(d.uno.top1)}, ${pct(d.uno.top3)} e ${pct(d.uno.top10)}.

- Il match è molto meglio del caso, ma **circa una volta su due la persona più affine non è tra i primi tre**. Va letto come una rosa da cui partire, non come una scelta.
- Unire dimensioni e mestiere serve: con le sole dimensioni il top3 scende a ${pct(d.solo.dimensioni.top3)}, con il solo mestiere a ${pct(d.solo.mestiere.top3)}.
- Anche con due test perfetti il top3 si ferma al ${pct(d.senzaRumore.top3)}. Quello che manca fino a lì viene dalle risposte incerte dei due test, il resto dalla formula del match.
- Nella tabella finale ${senzaForte} ricerche su 100 non hanno nessun «match forte», e il report lo dice. Le regole sono in \`docs/MODELLO-FIDUCIA.md\`, con il confronto tra il motore di prima e questo.

## Che cosa significano top1, top3 e top10

Ogni persona simulata ha tratti veri, un mestiere e un livello. Ogni ricerca ha un bisogno vero. **Il match non li vede**: riceve solo le risposte ai due test.

Una formula dichiarata, da 0 a 100, dice quanto una persona è affine a una ricerca:

- ${pct(PESI_VERITA.tratti)} somiglianza tra i tratti veri della persona e il bisogno vero
- ${pct(PESI_VERITA.mestiere)} mestiere: pieno se è lo stesso, a metà strada se è della stessa area
- ${pct(PESI_VERITA.livello)} livello di esperienza vero

La persona con il valore più alto è «la più affine». top1, top3 e top10 contano in quante ricerche il match la mette al primo posto, tra i primi tre o tra i primi dieci.

Una seconda misura non usa la formula: la persona che **fa davvero quel mestiere** è tra i primi? Vale per le ${M.nMestiere.toFixed(0)} ricerche in cui c'è: ${pct(M.mestiere1)}, ${pct(M.mestiere3)} e ${pct(M.mestiere10)}.

Una terza guarda la qualità della rosa: dei primi tre proposti, il ${pct(M.nei10)} è davvero tra i dieci più affini. La loro affinità media è ${n1(M.affinitaTop3)}, contro ${n1(M.affinitaCaso)} di una persona a caso e ${n1(M.affinitaMax)} della scelta migliore possibile.

## Metodo

1. **100 persone.** Sono personas già nel repo (\`docs/PERSONAS-100.md\`): età, momento, mestiere e tratti diversi. Ognuna fa il test rapido con il motore vero, sbagliando come sbaglia una persona, e dice il suo livello (a volte se ne dà uno troppo alto). Sette su dieci rispondono anche a «Abbiamo capito bene?». Dal risultato nasce un profilo anonimo.
2. **100 responsabili.** 100 aziende inventate, di settori diversi e con ${Object.keys(MODI).length} modi di operare (${Object.values(MODI).map((m) => m.testo).join('; ')}). Ognuno cerca un ruolo diverso e fa il test aziende con il motore vero: scelte, gettoni, correzione dell'anteprima, punti fermi, allarmi. Le risposte seguono il bisogno vero più un errore, più grande per chi è lontano dal lavoro.
3. **Il match.** Ogni report passa dalla stessa funzione che usa la pagina, contro i 100 profili. Il voto pesa dimensioni ${pct(PESI.dimensioni)}, mestiere ${pct(PESI.mestiere)}, livello ${pct(PESI.livello)}, punti fermi e allarmi ${pct(PESI.fermi)}.
4. **Numeri nuovi.** Le soglie sono state scelte con altri semi casuali (0-11 e 100-103). I risultati qui usano i semi da ${PRIMA_PROVA}, gli stessi pubblicati per il motore di prima. In \`docs/MODELLO-FIDUCIA.md\` ci sono anche quelli con semi mai usati. I pesi del voto non sono cambiati.

## Distribuzione

Dove finisce la persona più affine, nella prova della tabella:

${tab(['Posto nel match', 'Ricerche su 100'], [['1', dentro(1, 1)], ['2 o 3', dentro(2, 3)], ['da 4 a 10', dentro(4, 10)], ['da 11 a 20', dentro(11, 20)], ['oltre 20', dentro(21, 100)]])}

Le fasce scritte nel report, su cinque prove:

${tab(['Fascia', 'Regola', 'Profili per ricerca', 'Affinità vera media'], FASCE_MATCH.map((f) => [f.testo, { forte: `voto da ${SOGLIE.forte}, confidenza da ${SOGLIE.confidenza}, niente che lo blocchi`, valutare: `voto da ${SOGLIE.valutare}`, fuori: `sotto ${SOGLIE.valutare}` }[f.id], n1(d.perFascia[f.id].n), n1(d.perFascia[f.id].affinita)]))}

Le fasce sono in ordine giusto. Un «match forte» resta comunque lontano da 100: è un buon motivo per un colloquio, non una certezza.

Per funzione cercata:

${tab(['Funzione', 'Ricerche', 'top3', 'top10'], d.perFunzione.map((x) => [x.nome, x.n, pct(x.top3), pct(x.top10)]))}

Per livello cercato:

${tab(['Livello', 'Ricerche', 'top3', 'top10'], d.perLivello.map((x) => [x.nome, x.n, pct(x.top3), pct(x.top10)]))}

## Casi riusciti

${riuscite.map((x) => `- **${x.A.titolo}**, ${x.A.azienda}: al primo posto ${x.lista[0]}, voto ${x.esito.ordine[0].voto}, che è anche la persona più affine.`).join('\n')}

## Casi falliti

${fallite.map((x) => `- **${x.A.titolo}**, ${x.A.azienda}: la persona più affine (${x.vere[0].codice}) è al posto ${x.posMigliore}. Motivo: ${perche(x)}.`).join('\n')}

## Distorsioni

La tabella mostra quanto spesso un gruppo compare tra i primi tre. 1,00 è la media. «Atteso» è quanto comparirebbe se il match vedesse la verità simulata.

${tab(['Gruppo', 'Persone', 'Nel match', 'Atteso'], d.perGruppo.map((x) => [x.nome, x.n, n2(x.match), n2(x.vero)]))}

- **Corretta durante il lavoro.** La prima versione dava il voto pieno sul livello a chi *poteva* andare bene. Le persone sotto i 27 anni comparivano 0,58 volte la media, contro 0,92 attese (misurato sui semi usati durante il lavoro). Ora, sui semi nuovi, sono a ${n2(d.perGruppo[0].match)}.
- **Il livello dichiarato aiuta.** Da quando il test lo chiede, le fasce d'età compaiono tra i primi tre quasi quanto atteso. Sui match forti resta invece una differenza: è misurata in \`docs/MODELLO-FIDUCIA.md\`.
- **Profili che escono spesso.** In ${d.prove} prove, il profilo più frequente è tra i primi tre in media ${n1(Math.max(...volte) / d.prove)} ricerche su 100, il meno frequente in ${n1(Math.min(...volte) / d.prove)}. Nella prova della tabella ${100 - Object.keys(primi3).length} persone su 100 non compaiono mai tra i primi tre.
- **Non misurato.** Genere, origine e disabilità non sono nei profili: il match non li usa, ma non possiamo dire che non ci siano effetti indiretti.

## Che cosa abbiamo imparato su test e report

- **I ruoli simili ora partono dal mestiere.** Prima si guardavano solo i modi di lavorare, e per una pianificazione commerciale usciva «Farmacista». Il ruolo vero è tra i tre mostrati nel ${pct(d.catalogo.ora)} delle ricerche, contro il ${pct(d.catalogo.prima)} di prima (${d.catalogo.n.toFixed(0)} ricerche con un ruolo nel catalogo). Il dato è favorevole per costruzione: i titoli simulati sono chiari, e li ha scritti chi ha scritto le regole per riconoscerli.
- **La correzione dell'anteprima serve.** Chi corregge (${pct(d.corrette)} delle prove) porta l'errore medio da ${n1(d.erroreCorrette[0])} a ${n1(d.erroreCorrette[1])} punti. È un'ipotesi favorevole: nella simulazione chi corregge sa che cosa gli serve.
- **Il profilo dell'azienda sbaglia in media di ${n1(d.errore)} punti su 100** per dimensione. Differenze di pochi punti non vanno lette come vere: il report non le segnala come dubbi.
- **La domanda sul livello serve.** Le ricerche per chi è alle prime esperienze restano le più difficili, ma il loro top3 è passato dal 32% al ${pct(d.perLivello.find((x) => x.nome === 'Alle prime esperienze').top3)}.
- **Il settore non cambia il voto.** Serve a capire il lavoro quando il titolo non basta e a scrivere le prove. La simulazione non sa dire se aiuta.
- **Titoli e abilitazioni.** Per medici, avvocati e altri il report ricorda di chiederli: RoleFit non li conosce.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e affinità nascono dallo stesso modello a sette dimensioni che il match usa. Nel mondo vero i numeri sarebbero quasi certamente più bassi.
- Il peso del mestiere nella formula dell'affinità è una nostra scelta. Con un'altra scelta i numeri cambiano.
- Gli errori delle risposte sono ipotesi (${Object.entries(RUMORE).filter(([k]) => k !== 'altro').map(([k, v]) => `${{ responsabile: 'chi lavora con la persona', titolare: 'titolare', hr: 'risorse umane' }[k]} ±${v}`).join(', ')}).
- Nella simulazione nessuno abbandona il test, risponde a caso o cerca di fare bella figura.
- Quante persone confermano il profilo, e quante volte hanno ragione, è un'ipotesi favorevole.
- 100 persone sono poche: spesso c'è una sola persona per mestiere, e in ${100 - M.nMestiere.toFixed(0)} ricerche nessuna.
- Le scene scritte dall'AI non sono provate qui: si usano quelle fisse.
- Competenze, titoli, stipendio, sede e disponibilità non entrano nel match.

Per sapere se funziona davvero servono persone e aziende vere, con il loro consenso: per esempio chiedere ai responsabili, senza mostrare il voto, chi inviterebbero a un colloquio, e confrontare.

## Le 100 ricerche

I primi tre profili di ogni ricerca, con il voto. Nell'ultima colonna, il posto a cui il match ha messo la persona più affine. Le motivazioni sono quelle scritte dal motore per il primo profilo. I dati completi sono in \`docs/matching-100-dati.json\`.

${tab(['N.', 'Azienda (inventata)', 'Settore', 'Ricerca', 'Migliori match', 'Perché il primo', 'Il dubbio', 'La più affine è al posto'], R.map((x) => {
    const m = x.esito.match[0];
    if (!m) return [x.A.id, x.A.azienda, x.A.settore, `${x.A.titolo}, ${livello(x.A.livello)}`, 'Nessun match proposto', 'Nessun profilo arriva alla soglia.', '', x.posMigliore];
    return [x.A.id, x.A.azienda, x.A.settore, `${x.A.titolo}, ${livello(x.A.livello)}`, x.esito.match.slice(0, 3).map((y) => `${y.profilo.codice} (${y.voto}${y.fascia.id === 'forte' ? ', forte' : ''})`).join(', '), `${m.prove.find((q) => q.fonte === 'test')?.testo || 'Nessun punto spicca.'} Ruoli più adatti: ${m.profilo.ruoli.slice(0, 2).join(', ')}.`, m.dubbi[0], x.posMigliore];
  }))}
`;
}

// ─── docs/MODELLO-FIDUCIA.md ───────────────────────────────────
export function modello(d) {
  const P = JSON.parse(fs.readFileSync(new URL('./prima.json', import.meta.url), 'utf8'));
  const D = d.fiducia;
  const q = (x) => (x === null || x === undefined ? 'nessun caso' : pct(x));
  const coppie = (f, riga = q) => [riga(f(P.stessi)), riga(f(D.stessi)), riga(f(P.nuovi)), riga(f(D.nuovi))];
  const testa = ['Misura', 'Prima, stessi semi', 'Dopo, stessi semi', 'Prima, semi nuovi', 'Dopo, semi nuovi'];
  const bias = (chiave) => tab(['Gruppo', 'Persone', 'Tra i primi 3 (atteso)', 'Giusti riconosciuti come forti', 'Precisione dei forti'], D.nuovi.bias[chiave].map((g, i) => {
    const p = P.nuovi.bias[chiave][i];
    return [g.nome, g.persone, `${n2(p.mostrati)} → ${n2(g.mostrati)} (${n2(g.attesi)})`, `${q(p.riconosciuti)} → ${q(g.riconosciuti)}`, `${q(p.precisione)} → ${q(g.precisione)}`];
  }));
  const banda = (l, prima = null) => tab(['Fascia', 'Profili per ricerca', 'Davvero giusti', ...(prima ? ['Prima'] : [])], l.map((x, i) => [x.a === 100 ? `da ${x.da}` : x.da ? `da ${x.da} a ${x.a}` : `fino a ${x.a}`, n2(x.n), q(x.giusti), ...(prima ? [q(prima[i].giusti)] : [])]));
  const [giovani, , quaranta, cinquanta] = D.nuovi.bias.eta;
  return `# Il modello fiducia di RoleFit

Documento generato da \`node tests/matching/simulazione.mjs\`. Non modificarlo a mano: un test controlla che corrisponda al motore.

**RoleFit non è infallibile e non lo promette.** Promette un modo di lavorare: sbagliare poco quando dice «match forte», dire quando non sa, mostrare prove e dubbi, lasciare la decisione alle persone.

> I numeri qui sotto vengono da persone e aziende inventate. Dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono quanto funzionerà con persone vere.

## In breve

- Quando dice «match forte», nella simulazione il motore ha ragione **${pct(D.nuovi.precisione)}** delle volte. Prima ne aveva ${pct(P.nuovi.precisione)}.
- Il prezzo è la copertura: trova almeno un match forte in **${pct(D.nuovi.copertura)}** delle ricerche. Prima ${pct(P.nuovi.copertura)}. Nelle altre dice «da valutare» o non propone nessuno.
- Una parte del miglioramento dipende da due domande nuove e dalla conferma della persona. Se nessuno risponde, la precisione è ${pct(D.muti.precisione)} e la copertura scende a ${pct(D.muti.copertura)}.
- Resta una differenza per età: chi ha più di 40 anni riceve meno match forti di chi è più giovane. È spiegata sotto e non è risolta.

## Le regole

### Due numeri separati

**Compatibilità** (0-100): quanto le risposte dell'azienda somigliano al test di una persona. Pesa dimensioni ${pct(PESI.dimensioni)}, mestiere ${pct(PESI.mestiere)}, livello ${pct(PESI.livello)}, indispensabili e allarmi ${pct(PESI.fermi)}. I pesi sono quelli di prima.

**Confidenza** (0-100): quanto ci fidiamo di quel numero. Non lo cambia mai.

${tab(['Pezzo', 'Peso', 'Che cosa guarda'], [
    ['Completezza', pct(PESI_CONFIDENZA.completezza), 'Quanto sono sicure le misure, se il livello è dichiarato, se la persona ha confermato profilo e lavoro, chi ha compilato per l\'azienda'],
    ['Coerenza', pct(PESI_CONFIDENZA.coerenza), 'Scende con ogni contraddizione: risposte frettolose, livello che non torna con il momento, persona che non si ritrova, correzioni nette o punti fermi che contraddicono le scelte dell\'azienda'],
    ['Indispensabili', pct(PESI_CONFIDENZA.indispensabili), 'Quanti indispensabili hanno un segnale chiaro. Quelli che un test non misura contano come non provati'],
    ['Margine', pct(PESI_CONFIDENZA.margine), 'Quanto il voto è lontano dalle soglie. Vicino a una soglia bastano pochi punti di errore per cambiare fascia'],
  ])}

Le fasce: ${FASCE_CONFIDENZA.map((f, i) => (f.da ? `${f.testo} da ${f.da}` : `${f.testo} sotto ${FASCE_CONFIDENZA[i - 1].da}`)).join(', ')}.

### Quando dice «match forte»

Solo se tutte queste cose sono vere:

${tab(['Condizione', 'Soglia'], [
    ['Compatibilità', `almeno ${SOGLIE.forte}`],
    ['Confidenza', `almeno ${SOGLIE.confidenza}`],
    ['Ogni indispensabile che il test misura', `la sua dimensione è almeno ${SOGLIE.indispensabile}`],
    ['Allarmi dell\'azienda', `nessuna dimensione sotto ${SOGLIE.allarme}`],
    ['Il lavoro', `riconosciuto, e vicino almeno ${SOGLIE.mestiere} su 100`],
    ['Il livello', 'al massimo un gradino di distanza'],
  ])}

- Se una condizione manca e la compatibilità è almeno ${SOGLIE.valutare}, il profilo è **da valutare**, e il report scrive che cosa lo ferma.
- Sotto ${SOGLIE.valutare} il profilo **non si propone**. Se nessuno ci arriva, il report dice «Nessun match da proporre».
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

Prima di guardare i risultati abbiamo fissato due obiettivi: almeno 8 match forti su 10 giusti, almeno 5 proposte su 10 giuste. «Giusto» vuol dire che la persona è davvero tra le ${GIUSTO} più affini su 100, secondo la verità simulata. Le soglie sono state scelte sui semi 0-11 e 100-103 e poi non sono più state toccate. I semi nuovi (2000-2029) non erano mai stati usati prima.

## Prima e dopo

${d.prove} prove da 100 persone per 100 ricerche, per ogni colonna. «Prima» è il motore del commit ${P.commit}, misurato con le stesse regole.

${tab(testa, [
    ['La più affine è prima (top1)', ...coppie((x) => x.top1)],
    ['È tra i primi 3 (top3)', ...coppie((x) => x.top3)],
    ['È tra i primi 10 (top10)', ...coppie((x) => x.top10)],
    ['**Precisione dei match forti**', ...coppie((x) => x.precisione)],
    [`Match forti tra i 5 più affini`, ...coppie((x) => x.precisione5)],
    ['**Copertura**: ricerche con un match forte', ...coppie((x) => x.copertura)],
    ['**Astensione**: ricerche senza match forte', ...coppie((x) => 1 - x.copertura)],
    ['di cui solo profili da valutare', ...coppie((x) => x.soloRosa)],
    ['di cui nessun profilo sopra la soglia', ...coppie((x) => x.nessuno)],
    ['Match forti per ricerca', ...coppie((x) => x.fortiPerRicerca, n2)],
  ])}

- **La copertura è peggiorata, ed è voluto.** Il motore di prima diceva «forte» più spesso, e più di una volta su tre sbagliava.
- **Non tutto il merito è delle soglie.** Con lo stesso taglio a ${SOGLIE.forte}, il motore di prima avrebbe avuto ragione ${pct(P.nuovi.voto[0].giusti)} delle volte, questo ${pct(D.nuovi.voto[0].giusti)}. Il resto lo fanno confidenza e blocchi.
- **Quanto costa astenersi.** Quando non dice «forte», il primo della lista sarebbe stato giusto nel ${pct(D.nuovi.primoGiustoAstenuti)} dei casi. Per questo la rosa si mostra lo stesso, con i suoi dubbi.
- **Se nessuno risponde** alla domanda sul livello e alla conferma: top3 ${pct(D.muti.top3)}, precisione ${pct(D.muti.precisione)}, copertura ${pct(D.muti.copertura)} (10 prove, semi nuovi). Con meno informazioni il motore si astiene di più, e l'ordine torna quello di prima.

## Calibrazione

Un numero alto deve voler dire «più spesso giusto». Semi nuovi.

**Per compatibilità:**

${banda(D.nuovi.voto, P.nuovi.voto)}

**Per confidenza**, tra i profili con compatibilità da ${SOGLIE.valutare}:

${banda(D.nuovi.confidenza)}

La compatibilità è ordinata bene. La confidenza va nella direzione giusta, ma **distingue poco**: tra la fascia più alta e quella da 65 a 74 ci sono ${Math.round((D.nuovi.confidenza[0].giusti - D.nuovi.confidenza[2].giusti) * 100)} punti. Una causa probabile: le persone simulate si contraddicono poco, quindi quello che la confidenza dovrebbe notare qui succede di rado. Non l'abbiamo verificato. Va tarata con persone vere.

Nessuno dei due numeri è una probabilità di successo.

## Bias

Semi nuovi, prima → dopo. «Tra i primi 3»: 1,00 è la media, tra parentesi quanto comparirebbe il gruppo se il match vedesse la verità simulata. «Giusti riconosciuti»: tra chi sarebbe davvero giusto, a quanti il motore dice «forte».

**Età** (il motore non la conosce):

${bias('eta')}

**Esperienza:**

${bias('esperienza')}

**Funzione del lavoro della persona:**

${bias('funzione')}

- **Tra i primi 3 l'età pesa meno di prima:** le quattro fasce sono vicine all'atteso.
- **Sui match forti no.** Tra i 40 e i 49 anni ne viene riconosciuto il ${pct(quaranta.riconosciuti)}, dai 50 il ${pct(cinquanta.riconosciuti)}, sotto i 27 il ${pct(giovani.riconosciuti)}. Prima era ${pct(P.nuovi.bias.eta[2].riconosciuti)}, ${pct(P.nuovi.bias.eta[3].riconosciuti)} e ${pct(P.nuovi.bias.eta[0].riconosciuti)}: in proporzione la distanza è cresciuta. Nella simulazione chi ha più anni risponde al test con più incertezza (è una nostra ipotesi), quindi arriva meno spesso a una soglia severa. Non abbiamo aggiunto correzioni per età: userebbero proprio il dato che non vogliamo usare.
- **Funzione:** i match forti sono più rari per negozio, vendite, cura e produzione, più frequenti per amministrazione e tecnologia, dove però la precisione è più bassa.
- I gruppi piccoli (12 persone o meno) oscillano molto.
- Genere, origine e disabilità non sono misurati: non possiamo dire che non ci siano effetti.

Per funzione cercata dall'azienda:

${tab(['Funzione', 'Ricerche', 'Precisione', 'Copertura', 'top3'], D.nuovi.perFunzione.map((x, i) => { const p = P.nuovi.perFunzione[i]; return [x.nome, x.n / d.prove, `${q(p.precisione)} → ${q(x.precisione)}`, `${q(p.copertura)} → ${q(x.copertura)}`, `${q(p.top3)} → ${q(x.top3)}`]; }))}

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

- \`node tests/matching/simulazione.mjs\` riscrive documenti, dati e profili dimostrativi.
- \`node tests/fiducia.test.mjs\` controlla le regole, \`node tests/matching.test.mjs\` che i documenti siano aggiornati.
- \`tests/matching/confronto.mjs\` misura il motore di prima e scrive \`tests/matching/prima.json\`.
`;
}
