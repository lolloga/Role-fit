// Scrive docs/MATCHING-100.md e docs/matching-100-dati.json dai risultati di
// simulazione.mjs. Tutti i numeri sono calcolati: a mano ci sono solo le frasi.
import * as I from '../../js/azienda-items.js';
import { PESI, FASCE_MATCH } from '../../js/match-engine.js';
import { MODI } from './aziende-100.mjs';

const pct = (x) => `${Math.round(x * 100)}%`;
const n1 = (x) => x.toFixed(1).replace('.', ',');
const n2 = (x) => x.toFixed(2).replace('.', ',');
const tab = (testa, righe) => [`| ${testa.join(' | ')} |`, `|${testa.map(() => '---').join('|')}|`, ...righe.map((r) => `| ${r.map((c) => String(c).replaceAll('|', '/')).join(' | ')} |`)].join('\n');
const livello = (id) => I.LIVELLI.find((l) => l.id === id).testo.toLowerCase();

export function dati(d) {
  return JSON.stringify({
    avviso: 'Persone, aziende e ricerche inventate. La verità è simulata: vedi docs/MATCHING-100.md.',
    metriche: { tabella: d.uno, media_prove: d.media, minimo_massimo: d.campo, prove: d.prove, solo_dimensioni: d.solo.dimensioni, solo_mestiere: d.solo.mestiere, senza_rumore: d.senzaRumore },
    ricerche: d.ufficiale.ricerche.map((x) => ({
      n: x.A.id, azienda: x.A.azienda, settore: x.A.settore, modo: x.A.modo, compila: x.A.compila, titolo: x.A.titolo, livello: x.A.livello, funzione: x.A.funzione,
      bisogno_vero: x.T, profilo_ricavato: x.report.assi, indispensabili: x.report.ricerca.indispensabili, allarmi: x.report.ricerca.allarmi, ruoli_simili: x.report.realta.vicini.map((v) => v.nome),
      match: x.esito.match.slice(0, 10).map((m) => ({ profilo: m.profilo.codice, voto: m.voto, fascia: m.fascia.id, posto_vero: x.rangoVero[m.profilo.codice] })),
      persona_piu_affine: x.vere[0].codice, posto_nel_match: x.posMigliore,
    })),
  }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1) + '\n';
}

export function documento(d) {
  const { PESI_VERITA, RUMORE, PRIMA_PROVA } = d.costanti;
  const R = d.ufficiale.ricerche;
  const M = d.media;
  const dentro = (a, b) => R.filter((x) => x.posMigliore >= a && x.posMigliore <= b).length;
  const riuscite = R.filter((x) => x.posMigliore === 1).sort((a, b) => b.esito.match[0].voto - a.esito.match[0].voto).slice(0, 5);
  const fallite = [...R].sort((a, b) => b.posMigliore - a.posMigliore).slice(0, 8);
  const volte = Object.values(d.viste).map((v) => v.match);
  const primi3 = {}; R.forEach((x) => x.lista.slice(0, 3).forEach((c) => { primi3[c] = (primi3[c] || 0) + 1; }));
  const senzaForte = R.filter((x) => x.esito.match[0].fascia.id !== 'forte').length;
  const perche = (x) => {
    const b = x.perCodice[x.vere[0].codice];
    const visto = d.ufficiale.profili.find((p) => p.codice === b.codice).ruoli.map((r) => r.id);
    const noto = x.A.veri.includes(b.ruolo) ? visto.indexOf(b.ruolo) : -1;
    const m = x.esito.match[x.posMigliore - 1];
    return `${noto < 0 ? 'il test di questa persona non mette il suo mestiere tra i primi dieci' : noto > 2 ? `il suo mestiere è solo al posto ${noto + 1} nel suo test` : 'il mestiere è riconosciuto, ma i tratti misurati si allontanano'}. Dubbio principale: ${m.dubbi[0].replace(/\.$/, '')}`;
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
- Nella tabella finale ${senzaForte} ricerche su 100 non hanno nessun «match forte», e il report lo dice.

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

1. **100 persone.** Sono personas già nel repo (\`docs/PERSONAS-100.md\`): età, momento, mestiere e tratti diversi. Ognuna fa il test rapido con il motore vero, sbagliando come sbaglia una persona. Dal risultato nasce un profilo anonimo.
2. **100 responsabili.** 100 aziende inventate, di settori diversi e con ${Object.keys(MODI).length} modi di operare (${Object.values(MODI).map((m) => m.testo).join('; ')}). Ognuno cerca un ruolo diverso e fa il test aziende con il motore vero: scelte, gettoni, correzione dell'anteprima, punti fermi, allarmi. Le risposte seguono il bisogno vero più un errore, più grande per chi è lontano dal lavoro.
3. **Il match.** Ogni report passa dalla stessa funzione che usa la pagina, contro i 100 profili. Il voto pesa dimensioni ${pct(PESI.dimensioni)}, mestiere ${pct(PESI.mestiere)}, livello ${pct(PESI.livello)}, punti fermi e allarmi ${pct(PESI.fermi)}.
4. **Numeri nuovi.** Durante il lavoro abbiamo provato il motore con altri semi casuali. I risultati qui usano semi a partire da ${PRIMA_PROVA}, mai usati prima. I pesi sono rimasti quelli scelti all'inizio: le alternative provate non erano migliori in modo netto.

## Distribuzione

Dove finisce la persona più affine, nella prova della tabella:

${tab(['Posto nel match', 'Ricerche su 100'], [['1', dentro(1, 1)], ['2 o 3', dentro(2, 3)], ['da 4 a 10', dentro(4, 10)], ['da 11 a 20', dentro(11, 20)], ['oltre 20', dentro(21, 100)]])}

Le fasce scritte nel report, su cinque prove:

${tab(['Fascia', 'Voto', 'Profili per ricerca', 'Affinità vera media'], FASCE_MATCH.map((f, i) => [f.testo, i === 0 ? `da ${f.da}` : f.da ? `da ${f.da} a ${FASCE_MATCH[i - 1].da - 1}` : `sotto ${FASCE_MATCH[i - 1].da}`, n1(d.perFascia[f.id].n), n1(d.perFascia[f.id].affinita)]))}

Le fasce sono in ordine giusto. Un «match forte» resta comunque lontano da 100: è un buon motivo per un colloquio, non una certezza.

Per funzione cercata:

${tab(['Funzione', 'Ricerche', 'top3', 'top10'], d.perFunzione.map((x) => [x.nome, x.n, pct(x.top3), pct(x.top10)]))}

Per livello cercato:

${tab(['Livello', 'Ricerche', 'top3', 'top10'], d.perLivello.map((x) => [x.nome, x.n, pct(x.top3), pct(x.top10)]))}

## Casi riusciti

${riuscite.map((x) => `- **${x.A.titolo}**, ${x.A.azienda}: al primo posto ${x.lista[0]}, voto ${x.esito.match[0].voto}, che è anche la persona più affine.`).join('\n')}

## Casi falliti

${fallite.map((x) => `- **${x.A.titolo}**, ${x.A.azienda}: la persona più affine (${x.vere[0].codice}) è al posto ${x.posMigliore}. Motivo: ${perche(x)}.`).join('\n')}

## Distorsioni

La tabella mostra quanto spesso un gruppo compare tra i primi tre. 1,00 è la media. «Atteso» è quanto comparirebbe se il match vedesse la verità simulata.

${tab(['Gruppo', 'Persone', 'Nel match', 'Atteso'], d.perGruppo.map((x) => [x.nome, x.n, n2(x.match), n2(x.vero)]))}

- **Corretta durante il lavoro.** La prima versione dava il voto pieno sul livello a chi *poteva* andare bene. Le persone sotto i 27 anni comparivano 0,58 volte la media, contro 0,92 attese (misurato sui semi usati durante il lavoro). Ora, sui semi nuovi, sono a ${n2(d.perGruppo[0].match)}.
- **Resta.** Chi ha 40-49 anni compare un po' più dell'atteso, chi ha 27-39 un po' meno. Il test chiede in che momento è una persona, non il suo livello.
- **Profili che escono spesso.** In ${d.prove} prove, il profilo più frequente è tra i primi tre in media ${n1(Math.max(...volte) / d.prove)} ricerche su 100, il meno frequente in ${n1(Math.min(...volte) / d.prove)}. Nella prova della tabella ${100 - Object.keys(primi3).length} persone su 100 non compaiono mai tra i primi tre.
- **Non misurato.** Genere, origine e disabilità non sono nei profili: il match non li usa, ma non possiamo dire che non ci siano effetti indiretti.

## Che cosa abbiamo imparato su test e report

- **I ruoli simili ora partono dal mestiere.** Prima si guardavano solo i modi di lavorare, e per una pianificazione commerciale usciva «Farmacista». Il ruolo vero è tra i tre mostrati nel ${pct(d.catalogo.ora)} delle ricerche, contro il ${pct(d.catalogo.prima)} di prima (${d.catalogo.n.toFixed(0)} ricerche con un ruolo nel catalogo). Il dato è favorevole per costruzione: i titoli simulati sono chiari, e li ha scritti chi ha scritto le regole per riconoscerli.
- **La correzione dell'anteprima serve.** Chi corregge (${pct(d.corrette)} delle prove) porta l'errore medio da ${n1(d.erroreCorrette[0])} a ${n1(d.erroreCorrette[1])} punti. È un'ipotesi favorevole: nella simulazione chi corregge sa che cosa gli serve.
- **Il profilo dell'azienda sbaglia in media di ${n1(d.errore)} punti su 100** per dimensione. Differenze di pochi punti non vanno lette come vere: il report non le segnala come dubbi.
- **Manca una domanda sul livello nel test delle persone.** Le ricerche per chi è alle prime esperienze sono le più difficili (top3 ${pct(d.perLivello.find((x) => x.nome === 'Alle prime esperienze').top3)}). Una domanda sola aiuterebbe.
- **Manca il settore nel test aziende.** Oggi si capisce solo dal titolo e dalla funzione.
- **Titoli e abilitazioni.** Per medici, avvocati e altri il report ricorda di chiederli: RoleFit non li conosce.

## Limiti

- **Il giro è chiuso.** Persone, bisogni e affinità nascono dallo stesso modello a sette dimensioni che il match usa. Nel mondo vero i numeri sarebbero quasi certamente più bassi.
- Il peso del mestiere nella formula dell'affinità è una nostra scelta. Con un'altra scelta i numeri cambiano.
- Gli errori delle risposte sono ipotesi (${Object.entries(RUMORE).filter(([k]) => k !== 'altro').map(([k, v]) => `${{ responsabile: 'chi lavora con la persona', titolare: 'titolare', hr: 'risorse umane' }[k]} ±${v}`).join(', ')}).
- Nella simulazione nessuno abbandona il test, risponde a caso o cerca di fare bella figura.
- 100 persone sono poche: spesso c'è una sola persona per mestiere, e in ${100 - M.nMestiere.toFixed(0)} ricerche nessuna.
- Le scene scritte dall'AI non sono provate qui: si usano quelle fisse.
- Competenze, titoli, stipendio, sede e disponibilità non entrano nel match.

Per sapere se funziona davvero servono persone e aziende vere, con il loro consenso: per esempio chiedere ai responsabili, senza mostrare il voto, chi inviterebbero a un colloquio, e confrontare.

## Le 100 ricerche

I primi tre profili di ogni ricerca, con il voto. Nell'ultima colonna, il posto a cui il match ha messo la persona più affine. Le motivazioni sono quelle scritte dal motore per il primo profilo. I dati completi sono in \`docs/matching-100-dati.json\`.

${tab(['N.', 'Azienda (inventata)', 'Settore', 'Ricerca', 'Migliori match', 'Perché il primo', 'Il dubbio', 'La più affine è al posto'], R.map((x) => {
    const m = x.esito.match[0];
    return [x.A.id, x.A.azienda, x.A.settore, `${x.A.titolo}, ${livello(x.A.livello)}`, x.esito.match.slice(0, 3).map((y) => `${y.profilo.codice} (${y.voto})`).join(', '), `${m.forza[0] || 'Nessun punto spicca.'} Ruoli più adatti: ${m.profilo.ruoli.slice(0, 2).join(', ')}.`, m.dubbi[0], x.posMigliore];
  }))}
`;
}
