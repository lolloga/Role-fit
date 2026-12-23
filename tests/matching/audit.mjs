// RoleFit, le misure del modello fiducia. Funzioni pure, uguali per il motore di
// prima e per quello di adesso: ricevono le classifiche, non il motore.
//
// Una ricerca = { A, vere: [{codice, a}] dal più affine, ordine: [{codice, voto,
// fascia, confidenza}] come l'ha messa in fila il match }. `fascia` è 'forte',
// oppure un'altra parola; `confidenza` è null per il motore di prima.
//
// «Giusto» = la persona è davvero tra le 10 più affini delle 100, secondo la
// verità simulata. È una definizione nostra, decisa prima di guardare i numeri.
import { campiDi } from '../../js/ruoli-funzioni.js';
import { CAMPI } from '../../js/v2-items.js';
import { LIVELLI, FUNZIONI } from '../../js/azienda-items.js';

export const GIUSTO = 10;
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const quota = (a, f) => (a.length ? a.filter(f).length / a.length : null);

export const GRUPPI = {
  eta: [['Meno di 27 anni', (P) => P.eta < 27], ['27-39 anni', (P) => P.eta >= 27 && P.eta < 40], ['40-49 anni', (P) => P.eta >= 40 && P.eta < 50], ['50 anni e oltre', (P) => P.eta >= 50]],
  esperienza: LIVELLI.map((l, i) => [l.testo, (P) => P.livelloVero === i]),
  funzione: CAMPI.map((c) => [c.testo, (P) => campiDi(P.ruolo)[0] === c.id]),
};
export const FASCE_VOTO = [[88, 100], [81, 87], [74, 80], [60, 73], [0, 59]];
export const FASCE_CONF = [[85, 100], [75, 84], [65, 74], [0, 64]];

export function audit(ricerche, gente) {
  const perCodice = Object.fromEntries(gente.map((P) => [P.codice, P]));
  const coppie = [];
  const righe = ricerche.map((x) => {
    const rango = Object.fromEntries(x.vere.map((v, i) => [v.codice, i + 1]));
    const affine = Object.fromEntries(x.vere.map((v) => [v.codice, v.a]));
    const c = x.ordine.map((o, i) => ({ ...o, posto: i + 1, rango: rango[o.codice], a: affine[o.codice], P: perCodice[o.codice], A: x.A }));
    coppie.push(...c);
    return { A: x.A, c, forti: c.filter((o) => o.fascia === 'forte'), migliore: c.find((o) => o.rango === 1).posto, mostra: c.some((o) => o.fascia === 'valutare' || o.fascia === 'buono') };
  });
  const forti = coppie.filter((o) => o.fascia === 'forte');
  const giusto = (o) => o.rango <= GIUSTO;
  const gruppo = (f) => {
    const g = coppie.filter((o) => f(o.P));
    const n = g.length / ricerche.length;
    const media3 = (k) => (g.filter((o) => o[k] <= 3).length / ricerche.length / n) / 0.03; // 1 = quanto la media di tutti
    return {
      persone: n, mostrati: media3('posto'), attesi: media3('rango'),
      // Tra chi sarebbe davvero giusto, a quanti si dice «match forte»? E quanti di quei «forte» sono giusti?
      riconosciuti: quota(g.filter(giusto), (o) => o.fascia === 'forte'), precisione: quota(g.filter((o) => o.fascia === 'forte'), giusto), forti: g.filter((o) => o.fascia === 'forte').length / ricerche.length,
    };
  };
  const taglio = (l) => ({ n: l.length, forti: l.reduce((t, r) => t + r.forti.length, 0) / l.length, top3: quota(l, (r) => r.migliore <= 3), copertura: quota(l, (r) => r.forti.length > 0), precisione: quota(l.flatMap((r) => r.forti), giusto) });
  const banda = (l) => ({ n: l.length / ricerche.length, giusti: quota(l, giusto), affinita: media(l.map((o) => o.a)) });
  const conf = coppie[0].confidenza !== null && coppie[0].confidenza !== undefined;
  return {
    ricerche: ricerche.length,
    top1: quota(righe, (r) => r.migliore <= 1), top3: quota(righe, (r) => r.migliore <= 3), top10: quota(righe, (r) => r.migliore <= 10),
    precisione: quota(forti, giusto), precisione5: quota(forti, (o) => o.rango <= 5), affinitaForti: media(forti.map((o) => o.a)),
    primoGiusto: quota(righe.filter((r) => r.forti.length), (r) => giusto(r.forti[0])),
    copertura: quota(righe, (r) => r.forti.length > 0), fortiPerRicerca: forti.length / ricerche.length,
    soloRosa: quota(righe, (r) => !r.forti.length && r.mostra), nessuno: quota(righe, (r) => !r.forti.length && !r.mostra),
    // Che cosa avremmo perso: quando ci si astiene, il primo della lista era giusto?
    primoGiustoAstenuti: quota(righe.filter((r) => !r.forti.length), (r) => giusto(r.c[0])),
    bias: Object.fromEntries(Object.entries(GRUPPI).map(([k, l]) => [k, l.map(([nome, f]) => ({ nome, ...gruppo(f) }))])),
    perFunzione: FUNZIONI.map((f) => ({ nome: f.testo, ...taglio(righe.filter((r) => r.A.funzione === f.id)) })),
    perLivello: LIVELLI.map((f) => ({ nome: f.testo, ...taglio(righe.filter((r) => r.A.livello === f.id)) })),
    voto: FASCE_VOTO.map(([a, b]) => ({ da: a, a: b, ...banda(coppie.filter((o) => o.voto >= a && o.voto <= b)) })),
    confidenza: conf ? FASCE_CONF.map(([a, b]) => ({ da: a, a: b, ...banda(coppie.filter((o) => o.voto >= 74 && o.confidenza >= a && o.confidenza <= b)) })) : null,
    votoAltoPerConfidenza: conf ? FASCE_CONF.map(([a, b]) => ({ da: a, a: b, ...banda(coppie.filter((o) => o.voto >= 81 && o.confidenza >= a && o.confidenza <= b)) })) : null,
  };
}
