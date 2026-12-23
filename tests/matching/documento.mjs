// Scrive docs/MATCHING-100.md, docs/MODELLO-FIDUCIA.md e docs/matching-100-dati.json
// dai risultati di simulazione.mjs e da prima.json (confronto.mjs). Tutti i numeri sono calcolati: a mano ci sono solo le frasi.
import fs from 'node:fs';
import * as I from '../../js/azienda-items.js';
import { PESI, PESI_CONFIDENZA, SOGLIE, LIVELLO, METRO, FASCE_MATCH, FASCE_CONFIDENZA } from '../../js/match-engine.js';
import { GIUSTO } from './audit.mjs';
import { CONTROFATTUALI } from './equita.mjs';
import { LAVORO, VERIFICA } from './titoli-reali.mjs';
import { ruoliDalTitolo } from '../../js/ruoli-funzioni.js';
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
- **Chi ha più esperienza sale.** Da quando un gradino in più pesa la metà di uno in meno, dai 40 anni in su si compare tra i primi tre un po' più dell'atteso, sotto i 27 un po' meno. Il perché, e i divari sui match forti, sono in \`docs/MODELLO-FIDUCIA.md\`.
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
  const { v1, v2, v3 } = P;
  const D = d.fiducia;
  const EQ = d.equita;
  const PQ = v2.equita;
  const DA = { dev: v3.equita.dev, holdout: v3.equita.holdoutEta }; // dopo la correzione su età ed esperienza
  const DV = { dev: v3.dev, holdout: v3.holdoutEta };
  const FP = v3.equita; // prima della correzione tra funzioni
  const q = (x) => (x === null || x === undefined ? 'nessun caso' : pct(x));
  const coppie = (f, riga = q) => [riga(f(v3.dev)), riga(f(D.dev)), riga(f(v3.holdout)), riga(f(D.holdout))];
  const testa = ['Misura', 'Prima, dev', 'Dopo, dev', 'Prima, holdout', 'Dopo, holdout'];
  const p1 = (x) => (x === null ? 'nessun caso' : `${(100 * x).toFixed(1).replace('.', ',')}%`);
  const pt = (x) => (100 * x).toFixed(1).replace('.', ',');
  const bias = (chiave) => tab(['Gruppo', 'Persone', 'Tra i primi 3 (atteso)', 'Giusti riconosciuti, dev', 'Giusti riconosciuti, holdout', 'Precisione dei forti, holdout'], D.holdout.bias[chiave].map((g, i) => {
    const p = v3.holdout.bias[chiave][i];
    return [g.nome, g.persone, `${n2(p.mostrati)} → ${n2(g.mostrati)} (${n2(g.attesi)})`, `${p1(v3.dev.bias[chiave][i].riconosciuti)} → ${p1(D.dev.bias[chiave][i].riconosciuti)}`, `${p1(p.riconosciuti)} → ${p1(g.riconosciuti)}`, `${q(p.precisione)} → ${q(g.precisione)}`];
  }));
  const distanza = (x) => { const l = x.bias.funzione.map((g) => g.riconosciuti); return Math.max(...l) - Math.min(...l); };
  const [f0, f1, h0, h1] = [FP.dev.funzioni, EQ.dev.funzioni, FP.holdout.funzioni, EQ.holdout.funzioni];
  const basso = (f) => f.voci.find((v) => v.nome === f0.basso);
  const alto = (f) => f.voci.find((v) => v.nome === f0.alto);
  const veri88 = (f) => { const l = f.voci.map((v) => v.veri88); return `dal ${q(Math.min(...l))} al ${q(Math.max(...l))}`; };
  const visti = (l) => l.filter((x) => ruoliDalTitolo(x.titolo).has(x.ruolo));
  const servizi = (l) => l.filter((x) => x.funzione === 'servizi');
  const titoliPrima = (k, l) => l.filter((x) => v3.titoli[k].includes(x.titolo)).length;
  const banda = (l, prima) => tab(['Fascia', 'Profili per ricerca', 'Davvero giusti, prima', 'Davvero giusti, dopo'], l.map((x, i) => [x.a === 100 ? `da ${x.da}` : x.da ? `da ${x.da} a ${x.a}` : `fino a ${x.a}`, n2(x.n), q(prima[i].giusti), q(x.giusti)]));
  const div = (chiave) => tab(['Semi', 'Gruppo A', 'Gruppo B', 'Divario (punti)', 'B rispetto ad A', 'Precisione A', 'Precisione B'], [['dev, prima', PQ.dev[chiave]], ['dev, dopo', DA.dev[chiave]], ['holdout, prima', PQ.holdout[chiave]], ['holdout, dopo', DA.holdout[chiave]]].map(([n, x]) => [n, p1(x.a), p1(x.b), `${pt(x.divario)} ± ${pt(x.errore)}`, n2(x.rapporto), q(x.precisione[0]), q(x.precisione[1])]));
  const NOMI = { dimensioni: 'Le sette dimensioni', mestiere: 'Riconoscimento del mestiere', livello: 'Livello della persona e livello richiesto', fermi: 'Indispensabili e allarmi', confidenza: 'Confidenza, completezza compresa' };
  const parte = (x, k) => `${pt(k === 'resto' ? x.resto : x.parti[k])} (${pct((k === 'resto' ? x.resto : x.parti[k]) / x.totale)})`;
  const [ca, cb] = PQ.dev.catena.eta;
  const [ea, eb] = PQ.dev.catena.esperienza;
  const conBlocco = (k) => [ca, cb, ea, eb].map((x) => p1(x.blocchi[k]));
  return `# Il modello fiducia di RoleFit

Documento generato da \`node tests/matching/simulazione.mjs\`. Non modificarlo a mano: un test controlla che corrisponda al motore.

**RoleFit non è infallibile e non lo promette.** Promette un modo di lavorare: sbagliare poco quando dice «match forte», dire quando non sa, mostrare prove e dubbi, lasciare la decisione alle persone.

> I numeri qui sotto vengono da persone e aziende inventate. Dicono se il motore ritrova una risposta che abbiamo deciso noi. Non dicono quanto funzionerà con persone vere.

## In breve

- Quando dice «match forte», nella simulazione il motore ha ragione **${pct(D.holdout.precisione)}** delle volte (semi holdout).
- Trova almeno un match forte in **${pct(D.holdout.copertura)}** delle ricerche. Nelle altre dice «da valutare» o non propone nessuno.
- Una parte del risultato dipende dalle risposte in più che chiediamo. Se nessuno dichiara il livello e nessuno conferma il profilo, la precisione è ${pct(D.muti.precisione)} e la copertura scende a ${pct(D.muti.copertura)}.
- **I divari tra gruppi sono più piccoli, non chiusi.** Tra la funzione più riconosciuta e la meno riconosciuta c'erano ${pt(h0.divario)} punti, ora ${pt(h1.divario)}. Per età ${pt(FP.holdout.eta.divario)}, ora ${pt(EQ.holdout.eta.divario)}. Negozio e ristorazione restano i meno riconosciuti.

## Le regole

### Due numeri separati

**Compatibilità** (0-100): quanto le risposte dell'azienda somigliano al test di una persona. Pesa dimensioni ${pct(PESI.dimensioni)}, mestiere ${pct(PESI.mestiere)}, livello ${pct(PESI.livello)}, indispensabili e allarmi ${pct(PESI.fermi)}. I pesi sono quelli di prima. Le sette dimensioni si misurano **con lo stesso metro per ogni ricerca**: si calcola quanto prenderebbe, su quel profilo, chi dista ${METRO} punti su ogni dimensione, e si riporta alla media del catalogo.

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
    ['Il livello', `meno esperienza del richiesto: al massimo un gradino. Più esperienza: da due gradini in su serve che la persona abbia detto che quel lavoro le interessa`],
  ])}

- Se una condizione manca e la compatibilità è almeno ${SOGLIE.valutare}, il profilo è **da valutare**, e il report scrive che cosa lo ferma.
- Sotto ${SOGLIE.valutare} il profilo **non si propone**. Se nessuno ci arriva, il report dice «Nessun match da proporre».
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
- **Più esperienza e meno esperienza non pesano uguale.** Un gradino in meno toglie ${LIVELLO.sotto} punti al livello, uno in più ${LIVELLO.sopra}. Chi ha già più esperienza sa fare il lavoro: resta da chiedere se le interessa, e il report lo chiede.
- Un titolo come «responsabile» o «coordinatrice» parla anche di organizzare persone e attività, in qualunque campo.
- Se il titolo dell'azienda dice «junior» e la scelta dice un altro livello, vale la scelta e il report lo segnala.

### Conferma e correzione

- **Persona:** dopo il risultato trova «Abbiamo capito bene?». Dice se si ritrova, che cosa non torna e in quale lavoro si vede. I numeri misurati non cambiano: cambia quanto ce ne fidiamo.
- **Responsabile:** prima della fine rilegge il profilo e può spostare le dimensioni. Seguiamo la correzione. Se è netta la contiamo come contraddizione, perché nei casi concreti aveva scelto altro.

### Che cosa trova l'azienda nel report

Per ogni profilo mostrato: compatibilità, confidenza e il suo perché, prove con la fonte («dal test» o «lo dice la persona»), dubbi, che cosa manca, domande per il colloquio, che cosa gli impedisce di essere un match forte. Alla fine: perché non gli altri, con quanti e per quale motivo.

## Come abbiamo scelto le soglie

Prima di guardare i risultati abbiamo fissato due obiettivi: almeno 8 match forti su 10 giusti, almeno 5 proposte su 10 giuste. «Giusto» vuol dire che la persona è davvero tra le ${GIUSTO} più affini su 100, secondo la verità simulata. Le soglie sono state scelte sui semi 0-11 e 100-103 e poi non sono più state toccate, nemmeno con la correzione dei divari.

## Prima e dopo

${d.prove} prove da 100 persone per 100 ricerche, per ogni colonna. «Prima» è il motore del commit ${v3.commit}, cioè dopo la correzione su età ed esperienza. I semi **dev** (0-29) sono serviti per la diagnosi e per scegliere. I semi **holdout** (4000-4029) non erano mai stati usati: li abbiamo aperti a regole già ferme, e dopo le regole non sono cambiate.

${tab(testa, [
    ['La più affine è prima (top1)', ...coppie((x) => x.top1, p1)],
    ['È tra i primi 3 (top3)', ...coppie((x) => x.top3, p1)],
    ['È tra i primi 10 (top10)', ...coppie((x) => x.top10, p1)],
    ['**Precisione dei match forti**', ...coppie((x) => x.precisione, p1)],
    ['**Copertura**: ricerche con un match forte', ...coppie((x) => x.copertura, p1)],
    ['**Astensione**: ricerche senza match forte', ...coppie((x) => 1 - x.copertura, p1)],
    ['di cui solo profili da valutare', ...coppie((x) => x.soloRosa, p1)],
    ['di cui nessun profilo sopra la soglia', ...coppie((x) => x.nessuno, p1)],
    ['Match forti per ricerca', ...coppie((x) => x.fortiPerRicerca, n2)],
    ['**Divario tra funzioni** (punti)', pt(f0.divario), pt(f1.divario), pt(h0.divario), pt(h1.divario)],
    ['**Divario per età** (punti)', ...[FP.dev, EQ.dev, FP.holdout, EQ.holdout].map((x) => `${pt(x.eta.divario)} ± ${pt(x.eta.errore)}`)],
    ['**Divario per esperienza** (punti)', ...[FP.dev, EQ.dev, FP.holdout, EQ.holdout].map((x) => `${pt(x.esperienza.divario)} ± ${pt(x.esperienza.errore)}`)],
    ['Precisione, sotto i 40 anni / da 40', ...[FP.dev, EQ.dev, FP.holdout, EQ.holdout].map((x) => x.eta.precisione.map(q).join(' / '))],
  ])}

## Il divario tra funzioni

**Metrica:** la stessa di sempre. Tra le coppie davvero giuste di un gruppo, quante ricevono «match forte». Il divario è la distanza tra la funzione più riconosciuta e la meno riconosciuta.

${tab(['Lavoro della persona', 'Persone', 'Dev, prima → dopo', 'Holdout, prima → dopo', 'Stesso mestiere, holdout', 'Precisione dei forti, holdout'], h1.voci.map((v, i) => [v.nome, D.holdout.bias.funzione[i].persone, `${p1(f0.voci[i].riconosciuti)} → ${p1(f1.voci[i].riconosciuti)}`, `${p1(h0.voci[i].riconosciuti)} → ${p1(v.riconosciuti)}`, `${p1(h0.voci[i].stesso)} → ${p1(v.stesso)}`, `${q(h0.voci[i].precisione)} → ${q(v.precisione)}`]))}

«Stesso mestiere»: solo le coppie in cui l'azienda cerca proprio il lavoro di quella persona.

### Quanto è colpa nostra e quanto della simulazione

Non tutte le coppie «giuste» sono ugualmente forti. Giusto vuol dire tra le ${GIUSTO} persone più affini su 100: se in una ricerca nessuno fa quel mestiere, entrano anche persone di un altro lavoro. Per ogni funzione abbiamo calcolato quanti forti avrebbe **a parità di forza**, cioè se le sue coppie fossero riconosciute quanto la media di quelle con lo stesso tipo di lavoro e la stessa affinità.

${tab(['Lavoro della persona', 'Coppie giuste per un altro mestiere', 'Affinità media', 'Attesi a pari forza', 'Riconosciuti prima', 'Differenza prima', 'Differenza dopo'], f0.voci.map((v, i) => [v.nome, q(v.tipi[2]), n1(v.affinita), p1(v.attesi), p1(v.riconosciuti), pt(v.riconosciuti - v.attesi), pt(f1.voci[i].riconosciuti - f1.voci[i].attesi)]))}

Semi dev. Differenza sotto zero: riconosciuti meno di quanto meritano. Sopra zero: più di quanto meritano.

- **Limite della simulazione: circa ${pt(f0.forza)} punti su ${pt(f0.divario)}.** Per negozio e ristorazione il ${q(basso(f0).tipi[2])} delle coppie «giuste» riguarda un altro mestiere. Sono match deboli davvero, e lì non dire «forte» è corretto. Pesa anche la composizione: ci sono 7 persone e 9 ricerche per negozio e ristorazione, 14 e 11 per amministrazione.
- **Il resto, circa ${pt(f0.divario - f0.forza)} punti, è del motore.** Prima riconosceva l'amministrazione più del doppio di quanto meritava, e negozio e ristorazione meno della metà.
- **Non dipende dal rumore che abbiamo inventato.** Abbiamo supposto che chi fa un lavoro manuale o di cura risponda con più incertezza alle scene d'ufficio, e tutte e 7 le persone di negozio e ristorazione sono in questo gruppo. Pensavamo che contasse. Senza quell'ipotesi il divario di prima è ${pt(v3.rumore.manuale.divario)} punti, e con la stessa incertezza per tutti ${pt(v3.rumore.uguale.divario)}: non scende.
- **La prova più chiara è il voto.** A compatibilità da ${SOGLIE.forte}, per negozio e ristorazione era giusto il ${q(basso(f0).veri88)} dei profili, per l'amministrazione il ${q(alto(f0).veri88)}. Lo stesso numero voleva dire cose diverse.

### Dove si perdono

Motore di prima, semi dev, coppie giuste. Una coppia può fermarsi a più controlli.

${tab(['Lavoro della persona', 'Compatibilità sotto 88', 'Lavoro non riconosciuto', 'Lavoro non riconosciuto anche se è lo stesso', 'Indispensabile non provato', 'Livello', 'Allarme', 'Confidenza sotto 75'], f0.voci.map((v) => [v.nome, ...[v.blocchi.voto, v.blocchi.mestiere, v.stessoNonVisto, v.blocchi.indispensabile, v.blocchi.livello, v.blocchi.allarme, v.blocchi.confidenza].map(q)]))}

Quanto spiega ogni parte del punteggio, tra ${f0.alto} e ${f0.basso} (valori di Shapley, punti, semi dev):

${tab(['Parte', 'Prima', 'Dopo'], [...Object.keys(NOMI).map((k) => [NOMI[k], parte(f0.tra, k), parte(f1.tra, k)]), ['Resto: come le parti si combinano', parte(f0.tra, 'resto'), parte(f1.tra, 'resto')], ['**Totale**', pt(f0.tra.totale), pt(f1.tra.totale)]])}

Questa tabella comprende anche la parte dovuta alla simulazione: una coppia più debole ha dimensioni e mestiere più lontani.

### Le cause che abbiamo trovato

1. **Il metro cambiava con il profilo.** La formula guarda la forma del profilo. Con picchi netti, come Analisi e Metodo in amministrazione, la forma si riconosce anche da lontano. Con profili più equilibrati bastano poche risposte incerte per perderla.
2. **I titoli reali non venivano letti.** Su ${LAVORO.length + VERIFICA.length} titoli da annuncio, in tutte le funzioni, il motore ne riconosceva ${v3.titoli.lavoro.length + v3.titoli.verifica.length}. Per negozio, ristorazione e accoglienza ${titoliPrima('lavoro', servizi(LAVORO)) + titoliPrima('verifica', servizi(VERIFICA))} su ${servizi(LAVORO).length + servizi(VERIFICA).length}. Due errori curiosi: «Commessa abbigliamento» era letta come gestione di una commessa, «Governante ai piani» come intelligenza artificiale.
3. **Dodici lavori del catalogo non potevano uscire.** Sommelier, guida, restauratore e altri si mostrano solo come «ruolo in più», e il match non li vedeva. Per negozio e ristorazione erano 2 persone su 7, per amministrazione e vendite nessuna.
4. **Chi non trovava il suo lavoro poteva dire solo il campo.** Il mestiere vero esce tra i primi tre per metà delle persone di negozio e ristorazione, per tre su quattro nelle vendite.
5. **La correzione precedente ha peggiorato il divario** da ${pt(distanza(v2.dev))} a ${pt(distanza(v3.dev))} punti (dev). Provando una modifica alla volta: solo il livello 13,6, solo il campo 10,9, solo i titoli di coordinamento 10,8. Quindi quasi tutto viene dal livello. Sui semi holdout di allora da ${pt(distanza(v2.holdout))} a ${pt(distanza(v3.holdoutEta))}. Dava più forti a tutti, e ne guadagnava di più chi era già vicino alla soglia.

**Che cosa non è una causa.** Il livello, tra le funzioni, conta pochissimo. La confidenza pesa poco e segue le altre parti. Gli indispensabili fermano spesso vendite e produzione, ma chiedono proprio le dimensioni che l'azienda ha messo per prime: allentarli vorrebbe dire ignorare quello che ha chiesto. Non li abbiamo toccati.

### Che cosa abbiamo corretto, e perché vale per tutti

${tab(['Correzione', 'Regola generale'], [
    ['Stesso metro per ogni profilo cercato', `Dipende solo dai sette numeri chiesti. Non conosce funzione, titolo o settore. Alza alcuni voti e ne abbassa altri: la media del catalogo resta ferma`],
    ['Vocabolario dei titoli', 'Femminili, plurali e nomi da annuncio per tutte e sette le funzioni. Ogni ruolo del catalogo ora riconosce almeno il proprio nome: prima 12 non ci riuscivano'],
    ['Tutti i ruoli del catalogo possono essere candidati', 'Un sommelier e una curatrice museale fanno un lavoro come gli altri'],
    ['La persona può indicare il suo lavoro', 'Vale per ogni campo, è facoltativo, niente è già scelto. Resta un interesse, non un\'esperienza controllata'],
    ['Scene scritte per tutti', 'Il test delle persone parlava di posta, riunioni e file: ora le stesse situazioni esistono anche in negozio, in cucina, in reparto e in cantiere. Nel test aziende ogni scena deve reggere per tutti i mestieri della sua funzione. Le dimensioni misurate sono le stesse'],
  ])}

Nessuna quota, nessun punto in più e nessuna soglia diversa per funzione. **Soglie, pesi e indispensabili non sono cambiati**, e non sono cambiate la verità simulata e la definizione di «giusto».

**Le scene nuove non hanno effetto su questi numeri.** La simulazione suppone che chi fa un lavoro manuale risponda con più incertezza alle scene d'ufficio. Anche togliendola il divario non scende, quindi non diciamo che le scene nuove lo riducano. Le abbiamo cambiate perché chi fa quei lavori deve potersi riconoscere: se ci riusciamo lo diranno persone vere.

### Come abbiamo scelto, e il prezzo

Il criterio, scritto dopo i semi dev e prima di aprire l'holdout: precisione non sotto quella di prima, divari per età ed esperienza non sopra quelli di prima, nessuna funzione che perda più di 2 punti di precisione. Poi il divario tra funzioni più piccolo.

${tab(['Regole provate sui semi dev', 'Divario tra funzioni', 'Precisione', 'Copertura', 'Negozio e ristorazione'], [
    ['Prima', pt(f0.divario), p1(v3.dev.precisione), p1(v3.dev.copertura), p1(basso(f0).riconosciuti)],
    ['Solo i titoli', '13,8', '82,2%', '39,1%', '1,5%'],
    ['Solo lo stesso metro', '11,0', '82,8%', '37,9%', '1,5%'],
    ['Solo tutti i ruoli candidati', '13,5', '81,4%', '39,5%', '1,9%'],
    ['Solo la domanda sul lavoro preciso', '13,3', '83,0%', '40,8%', '1,7%'],
    ['Tutte, ma nessuno risponde alla domanda nuova', '10,7', '83,7%', '37,2%', '1,7%'],
    ['**Tutte (scelta)**', pt(f1.divario), p1(D.dev.precisione), p1(D.dev.copertura), p1(basso(f1).riconosciuti)],
    ['Tutte, più una correzione per i campi con pochi ruoli in catalogo', '11,0', '85,7%', '41,8%', '2,1%'],
  ])}

- L'ultima riga è stata scartata per il criterio: più copertura, ma divario un po' più grande. È una scelta discutibile, perché a negozio e ristorazione darebbe qualcosa in più.
- Il metro è di ${METRO} punti. Con 25 o 30 i risultati sui dev sono quasi uguali: non è un numero cercato apposta.
- Le righe intermedie vengono da prove fatte durante la scelta e non si rigenerano con questo documento.
- **Il divario si riduce soprattutto dall'alto.** Sui semi holdout l'amministrazione passa da ${p1(alto(h0).riconosciuti)} a ${p1(alto(h1).riconosciuti)}, la tecnologia da ${p1(h0.voci[2].riconosciuti)} a ${p1(h1.voci[2].riconosciuti)}: erano le due riconosciute più di quanto meritavano. Negozio e ristorazione da ${p1(basso(h0).riconosciuti)} a ${p1(basso(h1).riconosciuti)}.
- **Il motore dice «forte» meno spesso:** ${n2(v3.holdout.fortiPerRicerca)} volte per ricerca, ora ${n2(D.holdout.fortiPerRicerca)}. Quando lo dice sbaglia meno. I giusti riconosciuti passano da ${p1(FP.holdout.eta.a)} a ${p1(EQ.holdout.eta.a)} sotto i 40 anni e da ${p1(FP.holdout.eta.b)} a ${p1(EQ.holdout.eta.b)} da 40 in su (holdout): il divario per età si riduce, ma nessuno dei due gruppi ne riceve di più.
- **Una parte del guadagno è un'ipotesi.** Supponiamo che 6 persone su 10, tra chi indica il campo giusto, dicano anche il lavoro preciso. Se non lo fa nessuno, sui semi holdout: precisione ${p1(D.senzaPreciso.precisione)}, copertura ${p1(D.senzaPreciso.copertura)}, divario tra funzioni ${pt(EQ.senzaPreciso.funzioni.divario)}, per età ${pt(EQ.senzaPreciso.eta.divario)}.

### Che cosa resta

- **Il divario non è chiuso.** Restano ${pt(h1.divario)} punti sui semi holdout, di cui circa ${pt(h1.forza)} dipendono dalla forza dei match simulati.
- A compatibilità da ${SOGLIE.forte} i profili giusti vanno ${veri88(h1)} secondo la funzione, prima ${veri88(h0)}. L'amministrazione resta la meno precisa.
- **Il catalogo ha pochi lavori di negozio e ristorazione:** sei, e nessuno è cameriere, barista o addetto alle vendite. Ora quei titoli si leggono, ma si collegano al lavoro più vicino. Aggiungere quei ruoli cambia i risultati del test delle persone: è una decisione da prendere a parte.
- **Il vocabolario non sarà mai completo.** Completato sulla prima lista di titoli, sulla seconda passava solo da 25 a 31 su ${VERIFICA.length}. Poi abbiamo aggiunto anche quelli, quindi il ${visti(LAVORO).length + visti(VERIFICA).length} su ${LAVORO.length + VERIFICA.length} di oggi non è una verifica indipendente. Le liste le abbiamo scritte noi.
- Con 7 persone e 9 ricerche, i numeri di negozio e ristorazione oscillano molto.

## Il divario per età ed esperienza

Correzione del passo precedente, dal commit ${v2.commit} al commit ${v3.commit}. I numeri di questa parte sono fermi a quel momento: holdout 3000-3029, «dopo» vuol dire prima della correzione tra funzioni. **I valori di oggi sono nella tabella in alto.**

### Quale numero guardiamo

- **Metrica principale, «giusti riconosciuti»:** tra le coppie persona-ricerca davvero giuste, quante ricevono «match forte». Si confronta chi sarebbe giusto in un gruppo con chi sarebbe giusto nell'altro.
- **Di contorno, i forti su tutte le coppie:** è molto più bassa, perché quasi tutte le coppie sono sbagliate. Prima, sui semi dev: ${n2(100 * PQ.dev.eta.suTutte[0])}% sotto i 40 anni e ${n2(100 * PQ.dev.eta.suTutte[1])}% da 40. Dopo: ${n2(100 * DA.dev.eta.suTutte[0])}% e ${n2(100 * DA.dev.eta.suTutte[1])}%.
- Nella simulazione **gli anni di esperienza non esistono**. C'è il livello, e il livello vero è ricavato dall'età e dal momento professionale. Quindi età ed esperienza qui sono quasi la stessa misura, non due conferme indipendenti.

**Età.** A: sotto i 40 anni. B: da 40 anni. Il ± è l'errore dovuto al caso.

${div('eta')}

**Esperienza.** A: prime esperienze o qualche anno. B: senior o guida altri.

${div('esperienza')}

### Dove si perdevano le persone

Motore di prima, semi dev, solo coppie giuste. Una coppia può fermarsi a più di un controllo.

${tab(['', 'Sotto i 40', 'Da 40', 'Meno esperienza', 'Più esperienza'], [
    ['Compatibilità sotto 88', ...conBlocco('voto')],
    ['Il lavoro sembra un altro', ...conBlocco('mestiere')],
    ['Un indispensabile non è provato', ...conBlocco('indispensabile')],
    ['Confidenza sotto 75', ...conBlocco('confidenza')],
    ['Livello lontano', ...conBlocco('livello')],
    ['Scatta un allarme', ...conBlocco('allarme')],
    ['Arrivano almeno a «da valutare»', ...[ca, cb, ea, eb].map((x) => p1(x.proposti))],
    ['Arrivano a «match forte»', ...[ca, cb, ea, eb].map((x) => p1(x.forti))],
    ['Hanno più esperienza del richiesto', ...[ca, cb, ea, eb].map((x) => p1(x.piuEsperienza))],
    ['Hanno meno esperienza del richiesto', ...[ca, cb, ea, eb].map((x) => p1(x.menoEsperienza))],
    ['Confidenza media', ...[ca, cb, ea, eb].map((x) => n1(x.pezzi.confidenza))],
  ])}

### Quanto spiega ogni meccanismo

Per ogni parte del punteggio abbiamo dato al gruppo B gli stessi valori del gruppo A e contato quanti match forti in più avrebbe avuto. In tutti gli ordini possibili, poi la media (valori di Shapley). Punti di divario, e quota del totale. Semi dev.

${tab(['Meccanismo', 'Età, prima', 'Esperienza, prima', 'Età, dopo', 'Esperienza, dopo'], [
    ...Object.keys(NOMI).map((k) => [NOMI[k], parte(PQ.dev.scomposizione.eta, k), parte(PQ.dev.scomposizione.esperienza, k), `${pt(DA.dev.scomposizione.eta.parti[k])}`, `${pt(DA.dev.scomposizione.esperienza.parti[k])}`]),
    ['**Resto non spiegato**', parte(PQ.dev.scomposizione.eta, 'resto'), parte(PQ.dev.scomposizione.esperienza, 'resto'), pt(DA.dev.scomposizione.eta.resto), pt(DA.dev.scomposizione.esperienza.resto)],
    ['**Totale**', ...[PQ, DA].flatMap((x) => [pt(x.dev.scomposizione.eta.totale), pt(x.dev.scomposizione.esperienza.totale)])],
  ])}

- **Il livello è la causa principale.** Tra le coppie giuste, da 40 anni in su il ${pct(cb.piuEsperienza)} ha più esperienza di quella richiesta, sotto i 40 il ${pct(ca.piuEsperienza)}. Il motore di prima toglieva gli stessi punti a chi ne aveva di più e a chi ne aveva di meno. Con una soglia severa, pochi punti fanno perdere molti «forte».
- **Il mestiere è la seconda.** I titoli di coordinamento, per esempio «Coordinatore di struttura», non venivano collegati ai ruoli che coordinano.
- **Le dimensioni pesano meno.** Da 40 anni in su le risposte simulate sono più incerte, per una nostra ipotesi su pazienza e confidenza con il digitale.
- **La confidenza non c'entra.** È quasi uguale nei due gruppi (${n1(ca.pezzi.confidenza)} e ${n1(cb.pezzi.confidenza)}), quindi non l'abbiamo toccata.

Prove separate, rendendo uguale per tutti una sola cosa. Motore di prima, semi dev, età:

${tab(['Prova', 'Sotto i 40', 'Da 40', 'Divario (punti)'], [['Nessun cambiamento', PQ.dev.eta], ...Object.entries(CONTROFATTUALI).map(([id, [nome]]) => [nome, PQ.cause[id].eta])].map(([n, x]) => [n, p1(x.a), p1(x.b), pt(x.divario)]))}

Se tutti rispondessero con la stessa incertezza, il divario scenderebbe del ${pct(1 - PQ.cause.rumore.eta.divario / PQ.dev.eta.divario)}. Le altre prove non lo riducono, o lo riducono poco.

### Che cosa abbiamo corretto, e perché non riguarda l'età

${tab(['Correzione', 'Ragione di merito'], [
    ['Un gradino di esperienza in più pesa la metà di uno in meno', 'Con meno esperienza i dubbi sono due: sa farlo? le interessa? Con più esperienza resta il secondo'],
    ['Da due gradini in più il blocco cade solo se la persona ha detto che quel lavoro le interessa', 'Il dubbio è l\'interesse. Se non si è espressa, il motore continua ad astenersi'],
    ['I titoli di coordinamento valgono come lavori di coordinamento', 'È il contenuto del lavoro scritto dall\'azienda'],
    ['Il campo detto dalla persona vale anche se il lavoro sta in più campi', 'Un perito, per esempio, fa operazioni e amministrazione'],
    ['Il report chiede che cosa attira chi ha più esperienza', 'Il dubbio resta visibile e si chiarisce a voce'],
  ])}

Le stesse regole valgono per una persona di 28 anni con livello senior e per una di 55. L'età non entra nel profilo, nel voto, nella confidenza o nelle soglie, e un test lo controlla. Non ci sono quote né punti in più per gruppo. **Soglie, pesi e indispensabili non sono cambiati.** Il livello però è legato all'età nella vita vera: la regola aiuta soprattutto persone con più anni, e lo diciamo.

### Il prezzo

- **La precisione scende** da ${p1(v2.holdout.precisione)} a ${p1(DV.holdout.precisione)} (holdout). La copertura sale da ${p1(v2.holdout.copertura)} a ${p1(DV.holdout.copertura)}.
- **Da 40 anni in su «forte» è un po' meno affidabile:** la precisione passa da ${p1(PQ.holdout.eta.precisione[1])} a ${p1(DA.holdout.eta.precisione[1])}, sotto i 40 da ${p1(PQ.holdout.eta.precisione[0])} a ${p1(DA.holdout.eta.precisione[0])}.
- **Nella classifica il vantaggio si è spostato.** Tra i primi tre, chi ha meno di 27 anni ora compare ${n2(DV.holdout.bias.eta[0].mostrati)} volte la media, prima ${n2(v2.holdout.bias.eta[0].mostrati)}, atteso ${n2(DV.holdout.bias.eta[0].attesi)}. Tra i 40 e i 49 anni ${n2(DV.holdout.bias.eta[2].mostrati)}, prima ${n2(v2.holdout.bias.eta[2].mostrati)}, atteso ${n2(DV.holdout.bias.eta[2].attesi)}. I match forti dei più giovani non diminuiscono, ma sopra di loro ora ci sono più persone con esperienza. È lo stesso effetto visto dall'altra parte, e va guardato con persone vere.
- **Come abbiamo scelto.** Il criterio: precisione almeno 80% in totale e almeno 75% in tutti e due i gruppi, poi il divario più piccolo tra le regole con una ragione di merito. L'abbiamo scritto dopo aver visto i semi dev e prima di aprire l'holdout. Un «forte» meno vero per un gruppo non è equità.

${tab(['Regole provate sui semi dev', 'Precisione', 'Copertura', 'Divario per età (punti)', 'Precisione da 40 anni'], [
    ['Un gradino in più costa 30 punti, blocco solo da tre gradini', '82,3%', '37,4%', '2,0', '79%'],
    ['**Costa 20, da due gradini serve l\'interesse dichiarato (scelta)**', p1(DV.dev.precisione), p1(DV.dev.copertura), pt(DA.dev.eta.divario), q(DA.dev.eta.precisione[1])],
    ['Costa 20, blocco solo da tre gradini', '81,3%', '39,4%', '1,1', '75%'],
    ['Costa 20, e 10 a chi si è detto interessato', '80,0%', '41,7%', '0,5', '72%'],
  ])}

La terza riga ha un divario un po' più piccolo, ma dà un «forte» a chi ha molta più esperienza senza sapere se il lavoro le interessa. La prima è più prudente: chi preferisce la precisione al divario può scegliere quella. Le righe non scelte vengono da prove fatte durante la scelta e non si rigenerano con questo documento.

- **La verità simulata è contro questa scelta.** L'abbiamo scritta noi, e toglie gli stessi punti a chi ha più esperienza e a chi ne ha meno. A parità di voto, infatti, ora chi ha più esperienza risulta giusto meno spesso (tabella qui sotto). Non l'abbiamo cambiata per migliorare i numeri. Se un gradino in più costasse la metà anche lì, sui semi dev la precisione sarebbe ${p1(PQ.dev.altraVerita.precisione)} prima e ${p1(DA.dev.altraVerita.precisione)} dopo, il divario ${pt(PQ.dev.altraVerita.eta.divario)} e ${pt(DA.dev.altraVerita.eta.divario)} punti. Quale delle due sia più vera lo dicono solo le persone vere.

Coppie davvero giuste a parità di voto, semi dev, prima → dopo:

${tab(['Voto', 'Meno esperienza', 'Livello giusto', 'Un gradino in più', 'Due o tre in più'], DA.dev.perScarto.map((x, i) => [x.a === 100 ? `da ${x.da}` : `da ${x.da} a ${x.a}`, ...x.colonne.map((c, j) => `${q(PQ.dev.perScarto[i].colonne[j].giusti)} → ${q(c.giusti)}`)]))}

### Che cosa restava

Sui semi holdout il divario per età è ${pt(DA.holdout.eta.divario)} punti, prima ${pt(PQ.holdout.eta.divario)}. Sui semi dev quello che restava si divide tra più cause, nessuna dominante: dimensioni, mestiere, il mezzo peso del livello. Il resto è negativo: a parità di ogni singola parte, da 40 anni in su le parti si combinano un po' meglio nella stessa persona. La parte che nasce dall'incertezza delle risposte non si corregge nel punteggio senza indovinare: serve chiedere di più a chi ha risposto con incertezza, a qualunque età.

## Calibrazione

Un numero alto deve voler dire «più spesso giusto». Semi holdout.

**Per compatibilità:**

${banda(D.holdout.voto, v3.holdout.voto)}

**Per confidenza**, tra i profili con compatibilità da ${SOGLIE.valutare}:

${banda(D.holdout.confidenza, v3.holdout.confidenza)}

La compatibilità è ordinata bene. La confidenza **distingue poco**: tra la fascia più alta e quella da 65 a 74 ci sono ${Math.round((D.holdout.confidenza[0].giusti - D.holdout.confidenza[2].giusti) * 100)} punti. Una causa probabile: le persone simulate si contraddicono poco, quindi quello che la confidenza dovrebbe notare qui succede di rado. Non l'abbiamo verificato. Va tarata con persone vere.

Nessuno dei due numeri è una probabilità di successo.

## Tutti i gruppi

Prima → dopo. «Tra i primi 3», semi holdout: 1,00 è la media, tra parentesi quanto comparirebbe il gruppo se il match vedesse la verità simulata.

**Età** (il motore non la conosce):

${bias('eta')}

**Esperienza:**

${bias('esperienza')}

**Funzione del lavoro della persona:**

${bias('funzione')}

- I gruppi piccoli (12 persone o meno) oscillano molto.
- Il divario tra funzioni ha una parte tutta sua, sopra.
- Genere, origine e disabilità non sono misurati: non possiamo dire che non ci siano effetti.

Per funzione cercata dall'azienda, semi holdout:

${tab(['Funzione', 'Ricerche', 'Precisione', 'Copertura', 'top3'], D.holdout.perFunzione.map((x, i) => { const p = v3.holdout.perFunzione[i]; return [x.nome, x.n / d.prove, `${q(p.precisione)} → ${q(x.precisione)}`, `${q(p.copertura)} → ${q(x.copertura)}`, `${q(p.top3)} → ${q(x.top3)}`]; }))}

Per livello cercato, semi holdout:

${tab(['Livello', 'Ricerche', 'Precisione', 'Copertura', 'top3'], D.holdout.perLivello.map((x, i) => { const p = v3.holdout.perLivello[i]; return [x.nome, x.n / d.prove, `${q(p.precisione)} → ${q(x.precisione)}`, `${q(p.copertura)} → ${q(x.copertura)}`, `${q(p.top3)} → ${q(x.top3)}`]; }))}

## La storia del motore

Gli stessi semi (2000-2029) per quattro versioni: prima del modello fiducia (${v1.commit}), con il modello fiducia (${v2.commit}), dopo la correzione su età ed esperienza (${v3.commit}), adesso.

${tab(['Misura', 'Senza fiducia', 'Con fiducia', 'Età ed esperienza', 'Adesso'], [['top1', 'top1'], ['top3', 'top3'], ['top10', 'top10'], ['Precisione dei match forti', 'precisione'], ['Copertura', 'copertura']].map(([n, k]) => [n, ...[v1.nuovi, v2.nuovi, v3.nuovi, D.nuovi].map((x) => q(x[k]))]))}

Se nessuno risponde alla domanda sul livello e alla conferma (10 prove, stessi semi): top3 ${pct(D.muti.top3)}, precisione ${pct(D.muti.precisione)}, copertura ${pct(D.muti.copertura)}. Con meno informazioni il motore si astiene di più.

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

- \`node tests/matching/simulazione.mjs\` riscrive documenti, dati e profili dimostrativi.
- \`node tests/fiducia.test.mjs\` controlla le regole, \`node tests/matching.test.mjs\` che i documenti siano aggiornati.
- \`tests/matching/equita.mjs\` misura e scompone i divari tra gruppi. \`tests/matching/titoli-reali.mjs\` contiene i titoli di prova.
- \`tests/matching/confronto.mjs\` misura i motori di prima e scrive \`tests/matching/prima.json\`.
`;
}
