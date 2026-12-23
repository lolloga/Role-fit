// RoleFit, i numeri dei motori di PRIMA, misurati con le stesse regole di oggi
// (audit.mjs, equita.mjs). Il risultato sta in prima.json, così il documento si
// rigenera senza il codice vecchio.
//
// Uso, una cartella vuota per ogni commit:
//   git archive 64cba2b | tar x -C /percorso/v1     il motore senza fiducia
//   git archive 7a2095d | tar x -C /percorso/v2     prima della correzione dei divari
//   node tests/matching/confronto.mjs /percorso/v1 /percorso/v2
//
// Il motore 7a2095d calcolava già i pezzi del voto ma non li restituiva: qui si
// aggiunge quella riga alla copia. Regole e soglie restano le sue.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { audit } from './audit.mjs';
import { equita, coppie, divario, controfattuale, CONTROFATTUALI, DUE, altraVerita } from './equita.mjs';
import { DEV, HOLDOUT, PRIMA_PROVA, NUOVA_PROVA, PROVE, affinita } from './simulazione.mjs';
import { livelloVero } from '../personas/personas-100.mjs';

const [v1, v2] = process.argv.slice(2).map((d) => path.resolve(d));
if (!v2) { console.error('Servono le cartelle con i due motori di prima.'); process.exit(1); }
const carica = (dir, f) => import(pathToFileURL(path.join(dir, f)));
const file = path.join(v2, 'js/match-engine.js');
const codice = readFileSync(file, 'utf8');
if (!codice.includes('pezzi: { dimensioni')) {
  const riga = 'blocchi: x.blocchi.map((b) => b.id)';
  if (codice.split(riga).length !== 2) throw new Error('motore v2 inatteso');
  writeFileSync(file, codice.replace(riga, `${riga}, pezzi: { dimensioni: x.s.dimensioni, mestiere: x.s.mestiere, livello: x.s.livello, fermi: x.s.fermi, passi: x.s.passi }`));
}

const V1 = await carica(v1, 'tests/matching/simulazione.mjs');
const V2 = await carica(v2, 'tests/matching/simulazione.mjs');
const M2 = await carica(v2, 'js/match-engine.js');
const { IPOTESI } = await carica(v2, 'tests/personas/personas-100.mjs');
const prove = (V, da, gente) => Array.from({ length: PROVE }, (_, i) => V.unaProva(da + i, gente));

const gente1 = V1.persone().map((P) => ({ ...P, livelloVero: livelloVero(P) }));
const misura1 = (da) => audit(prove(V1, da, gente1).flatMap((p) => p.ricerche).map((x) => ({
  A: x.A, vere: x.vere, ordine: x.esito.match.map((m) => ({ codice: m.profilo.codice, voto: m.voto, fascia: m.fascia.id, confidenza: null })),
})), gente1);
const gente2 = V2.persone();
const misura2 = (l) => audit(l.flatMap((p) => p.ricerche).map((x) => ({ A: x.A, vere: x.vere, ordine: x.esito.ordine })), gente2);

const dev = prove(V2, DEV, gente2);
const holdout = prove(V2, HOLDOUT, gente2);
const cause = Object.fromEntries(Object.keys(CONTROFATTUALI).map((id) => [id, controfattuale(id, { IPOTESI, CONFERMA: V2.CONFERMA, M: M2 }, () => { const r = coppie(prove(V2, DEV, V2.persone())); // persone rifatte: l'incertezza si fissa quando nascono
   return { eta: divario(r, DUE.eta), esperienza: divario(r, DUE.esperienza) }; })]));
const out = {
  prove: PROVE,
  v1: { commit: '64cba2b', stessi: misura1(PRIMA_PROVA), nuovi: misura1(NUOVA_PROVA) },
  v2: { commit: '7a2095d', nuovi: misura2(prove(V2, NUOVA_PROVA, gente2)), dev: misura2(dev), holdout: misura2(holdout), equita: { dev: { ...equita(coppie(dev), M2), altraVerita: altraVerita(dev, affinita) }, holdout: equita(coppie(holdout), M2), cause } },
};
const tondo = (k, v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v);
writeFileSync(new URL('./prima.json', import.meta.url), JSON.stringify(out, tondo, 1) + '\n');
