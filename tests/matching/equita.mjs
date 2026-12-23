// RoleFit, perché un gruppo riceve meno «match forti» di un altro: misure,
// scomposizione del divario e prove controfattuali. Lavora sulle classifiche e
// sui pezzi del voto. L'età sta SOLO qui, per controllare: il motore non la riceve.
//
// Metrica principale, la stessa di audit.mjs: tra le coppie persona-ricerca
// davvero giuste (la persona è tra le 10 più affini nella verità simulata), quante
// ricevono «match forte». Metrica di contorno: i forti su TUTTE le coppie.
import { GIUSTO, GRUPPI } from './audit.mjs';
import { ROLES } from '../../js/v2-roles.js';

export const PARTI = ['dimensioni', 'mestiere', 'livello', 'fermi', 'confidenza'];
export const DUE = {
  eta: [['Sotto i 40 anni', (P) => P.eta < 40], ['Da 40 anni', (P) => P.eta >= 40]],
  esperienza: [['Prime esperienze o qualche anno', (P) => P.livelloVero < 2], ['Senior o guida altri', (P) => P.livelloVero >= 2]],
};
const LIV = ['junior', 'esperto', 'senior', 'guida'];
const quota = (l, f) => (l.length ? l.filter(f).length / l.length : null);
const forte = (x) => x.fascia === 'forte';
const giusto = (x) => x.rango <= GIUSTO;
const AREA = Object.fromEntries(ROLES.map((r) => [r.id, r.area]));

// Una riga per ogni coppia persona-ricerca.
export function coppie(prove) {
  const out = [];
  prove.forEach(({ prova, ricerche, gente }) => {
    const chi = Object.fromEntries(gente.map((P) => [P.codice, P]));
    ricerche.forEach((x) => {
      const a = Object.fromEntries(x.vere.map((v) => [v.codice, v.a]));
      x.esito.ordine.forEach((o) => {
        const P = chi[o.codice];
        const lavoro = x.A.veri.includes(P.ruolo) ? 'stesso' : x.A.veri.some((id) => AREA[id] === AREA[P.ruolo]) ? 'area' : 'altro';
        out.push({ ...o, prova, A: x.A, P, rango: x.rangoVero[o.codice], a: a[o.codice], lavoro });
      });
    });
  });
  return out;
}

// Il divario tra due gruppi, con l'incertezza dovuta al caso (tra una prova e l'altra).
export function divario(righe, [[, A], [, B]]) {
  const di = (l) => {
    const g = l.filter(giusto);
    return [A, B].map((f) => quota(g.filter((x) => f(x.P)), forte));
  };
  const [a, b] = di(righe);
  const d = [...Map.groupBy(righe, (x) => x.prova).values()].map((l) => { const [x, y] = di(l); return x - y; });
  const m = d.reduce((x, y) => x + y, 0) / d.length;
  const prec = [A, B].map((f) => quota(righe.filter((x) => forte(x) && f(x.P)), giusto));
  return { a, b, divario: a - b, rapporto: b / a, errore: Math.sqrt(d.reduce((t, x) => t + (x - m) ** 2, 0) / (d.length - 1) / d.length), precisione: prec, suTutte: [A, B].map((f) => quota(righe.filter((x) => f(x.P)), forte)) };
}

// La catena: tra le coppie giuste di un gruppo, quante si fermano a ogni controllo
// (una coppia può fermarsi a più di uno) e quante arrivano in fondo.
export function catena(righe, f) {
  const g = righe.filter((x) => giusto(x) && f(x.P));
  const media = (h) => g.reduce((t, x) => t + h(x), 0) / g.length;
  // > 0: la persona ha più esperienza di quella cercata.
  const scarto = (x) => x.P.livelloVero - LIV.indexOf(x.A.livello);
  const blocco = (id) => quota(g, (x) => x.blocchi.includes(id));
  return {
    n: g.length, forti: quota(g, forte), proposti: quota(g, (x) => x.fascia !== 'fuori'),
    blocchi: Object.fromEntries(['mestiere', 'livello', 'indispensabile', 'allarme', 'voto', 'confidenza'].map((id) => [id, id === 'mestiere' ? quota(g, (x) => x.blocchi.some((b) => b.startsWith('mestiere'))) : blocco(id)])),
    soloVoto: quota(g, (x) => x.blocchi.join() === 'voto'), soloConfidenza: quota(g, (x) => x.blocchi.join() === 'confidenza'),
    pezzi: Object.fromEntries(PARTI.map((k) => [k, k === 'confidenza' ? media((x) => x.confidenza) : media((x) => x.pezzi[k] ?? (k === 'fermi' ? 80 : 0))])),
    piuEsperienza: quota(g, (x) => scarto(x) > 0), menoEsperienza: quota(g, (x) => scarto(x) < 0),
  };
}

// Quanto del divario viene da ogni parte del punteggio (valori di Shapley).
// Per ogni parte si dà al gruppo B la distribuzione del gruppo A, senza cambiare
// chi sta davanti a chi dentro B, e si guarda quanti forti ci sarebbero. Si prova
// in tutti gli ordini possibili e si fa la media. Quello che non torna è il resto:
// dipende da come le parti si combinano nella stessa persona.
export function scomponi(righe, [[, A], [, B]], { PESI, SOGLIE }) {
  const valori = (x) => ({
    dimensioni: [x.pezzi.dimensioni, true],
    mestiere: [x.pezzi.mestiere ?? 0, (x.pezzi.mestiere ?? 0) >= SOGLIE.mestiere],
    livello: [x.pezzi.livello, !x.blocchi.includes('livello')],
    fermi: [x.pezzi.fermi ?? 80, !x.blocchi.includes('indispensabile') && !x.blocchi.includes('allarme')],
    confidenza: [x.confidenza, x.confidenza >= SOGLIE.confidenza],
  });
  const passa = (v) => PARTI.every((k) => v[k][1]) && Math.round(Object.entries(PESI).reduce((t, [k, w]) => t + w * v[k][0], 0)) >= SOGLIE.forte;
  const g = righe.filter(giusto);
  const a = g.filter((x) => A(x.P)).map(valori);
  const b = g.filter((x) => B(x.P)).map(valori);
  const ordina = (x, y) => (x[1] - y[1]) || (x[0] - y[0]);
  const mappa = Object.fromEntries(PARTI.map((k) => {
    const da = a.map((v) => v[k]).sort(ordina);
    const out = [];
    b.map((_, i) => i).sort((i, j) => ordina(b[i][k], b[j][k]) || i - j).forEach((i, r) => { out[i] = da[Math.min(da.length - 1, Math.floor(((r + 0.5) / b.length) * da.length))]; });
    return [k, out];
  }));
  const n = PARTI.length;
  const R = Array.from({ length: 1 << n }, (_, S) => quota(b.map((v, i) => Object.fromEntries(PARTI.map((k, j) => [k, (S >> j) & 1 ? mappa[k][i] : v[k]]))), passa));
  const fatt = (x) => (x < 2 ? 1 : x * fatt(x - 1));
  const parti = Object.fromEntries(PARTI.map((k, j) => {
    let t = 0;
    for (let S = 0; S < 1 << n; S++) if (!((S >> j) & 1)) { const s = PARTI.filter((_, q) => (S >> q) & 1).length; t += (fatt(s) * fatt(n - s - 1)) / fatt(n) * (R[S | (1 << j)] - R[S]); }
    return [k, t];
  }));
  const totale = quota(a, passa) - R[0];
  return { totale, parti, resto: totale - Object.values(parti).reduce((x, y) => x + y, 0) };
}

// ─── FUNZIONE PER FUNZIONE ─────────────────────────────────────
// Un gruppo può ricevere meno «forte» per due ragioni diverse:
//   forza            nella verità simulata i suoi match giusti sono più deboli
//                    (altro mestiere, meno somiglianza): lì è giusto essere prudenti
//   riconoscimento   a parità di forza il motore lo riconosce meno
// «Attesi a pari forza» = quanti ne riceverebbe se ogni sua coppia giusta fosse
// riconosciuta quanto la media di tutte le coppie giuste con lo stesso tipo di
// lavoro (stesso, stessa area, altro) e la stessa affinità, a fasce di 5 punti.
export function perFunzione(righe, motore) {
  const g = righe.filter(giusto);
  const cella = (x) => `${x.lavoro}|${Math.floor(x.a / 5)}`;
  const medie = Object.fromEntries(Object.entries(Object.groupBy(g, cella)).map(([k, l]) => [k, quota(l, forte)]));
  const media = (l, h) => l.reduce((t, x) => t + h(x), 0) / l.length;
  const voci = GRUPPI.funzione.map(([nome, f]) => {
    const l = g.filter((x) => f(x.P));
    const stesso = l.filter((x) => x.lavoro === 'stesso');
    const alti = righe.filter((x) => f(x.P) && x.voto >= motore.SOGLIE.forte);
    const s = scomponi(righe, [['resto', (P) => !f(P)], [nome, f]], motore);
    return {
      nome, n: l.length, riconosciuti: quota(l, forte), attesi: media(l, (x) => medie[cella(x)]),
      tipi: ['stesso', 'area', 'altro'].map((k) => quota(l, (x) => x.lavoro === k)), affinita: media(l, (x) => x.a),
      stesso: quota(stesso, forte), stessoNonVisto: quota(stesso, (x) => x.blocchi.some((b) => b.startsWith('mestiere'))),
      blocchi: Object.fromEntries(['mestiere', 'indispensabile', 'livello', 'allarme', 'voto', 'confidenza'].map((id) => [id, quota(l, (x) => x.blocchi.some((b) => b.startsWith(id)))])),
      veri88: quota(alti, giusto), precisione: quota(righe.filter((x) => f(x.P) && forte(x)), giusto),
      scomposizione: s,
    };
  });
  const alto = voci.reduce((x, y) => (y.riconosciuti > x.riconosciuti ? y : x));
  const basso = voci.reduce((x, y) => (y.riconosciuti < x.riconosciuti ? y : x));
  const per = (nome) => GRUPPI.funzione.find((x) => x[0] === nome);
  return { voci, alto: alto.nome, basso: basso.nome, divario: alto.riconosciuti - basso.riconosciuti, forza: alto.attesi - basso.attesi, stesso: Math.max(...voci.map((v) => v.stesso)) - Math.min(...voci.map((v) => v.stesso)), tra: scomponi(righe, [per(alto.nome), per(basso.nome)], motore) };
}

// Prove controfattuali: una condizione resa uguale per tutte le persone.
export const CONTROFATTUALI = {
  rumore: ['Tutti rispondono al test con la stessa incertezza', (I) => { Object.assign(I, { sigma: () => 13.1, pForse: () => 0.06, centraCursore: () => 0.93, pPerFinire: () => 0.07, sigmaScenaManuale: 1.2, usaPrecisione: () => 0.35 }); }],
  livello: ['Tutti dichiarano il livello vero', (I) => { I.livello = { sopra: 0, sotto: 0, tace: 0 }; }],
  conferma: ['Tutti rispondono a «Abbiamo capito bene?»', (I, C) => { C.risponde = 1; }],
  confidenza: ['La confidenza non blocca nessuno', (I, C, M) => { M.SOGLIE.confidenza = 0; }],
};
export function controfattuale(id, { IPOTESI, CONFERMA, M }, f) {
  const prima = [{ ...IPOTESI }, { ...CONFERMA }, { ...M.SOGLIE }];
  CONTROFATTUALI[id][1](IPOTESI, CONFERMA, M);
  try { return f(); } finally { [IPOTESI, CONFERMA, M.SOGLIE].forEach((o, i) => Object.assign(o, prima[i])); }
}

// Quanto spesso una coppia è davvero giusta, a parità di voto, secondo lo scarto
// di livello dichiarato. Se una penalità è tarata bene, le colonne si somigliano.
export function perScarto(righe) {
  const di = (x) => -x.pezzi.passi; // > 0: più esperienza del richiesto
  return [[88, 100], [81, 87], [74, 80]].map(([a, b]) => ({ da: a, a: b, colonne: [[-3, -1], [0, 0], [1, 1], [2, 3]].map(([x, y]) => { const l = righe.filter((o) => o.voto >= a && o.voto <= b && di(o) >= x && di(o) <= y); return { n: l.length, giusti: quota(l, giusto) }; }) }));
}

// Prova di sensibilità, NON il risultato: e se nella verità simulata un gradino di
// esperienza in più costasse la metà di uno in meno, invece che lo stesso?
export function altraVerita(prove, affinita) {
  const righe = coppie(prove.map((p) => ({ ...p, ricerche: p.ricerche.map((x) => ({ ...x, rangoVero: Object.fromEntries(p.gente.map((P) => ({ codice: P.codice, a: affinita(x.A, x.T, P, 17.5) })).sort((x1, y) => y.a - x1.a || (x1.codice < y.codice ? -1 : 1)).map((v, i) => [v.codice, i + 1])) })) })));
  return { eta: divario(righe, DUE.eta), precisione: quota(righe.filter(forte), giusto) };
}

export const equita = (righe, motore) => ({
  eta: divario(righe, DUE.eta), esperienza: divario(righe, DUE.esperienza),
  catena: Object.fromEntries(Object.entries(DUE).map(([k, l]) => [k, l.map(([, f]) => catena(righe, f))])),
  scomposizione: Object.fromEntries(Object.entries(DUE).map(([k, l]) => [k, scomponi(righe, l, motore)])),
  perScarto: perScarto(righe),
  funzioni: perFunzione(righe, motore),
});
