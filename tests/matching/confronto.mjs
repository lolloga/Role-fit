// RoleFit, i numeri del motore di PRIMA (commit 64cba2b), misurati con le stesse
// regole di oggi (audit.mjs), sugli stessi semi e su semi nuovi. Il risultato sta
// in prima.json, così il documento si rigenera senza il codice vecchio.
//
// Uso, da una cartella vuota:
//   git archive 64cba2b | tar x -C /percorso/vuoto
//   node tests/matching/confronto.mjs /percorso/vuoto            riscrive prima.json
//   node tests/matching/confronto.mjs /percorso/vuoto --stampa   solo numeri
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { audit } from './audit.mjs';

const dir = process.argv[2];
if (!dir) { console.error('Manca la cartella con il codice di prima.'); process.exit(1); }
const V = await import(pathToFileURL(path.join(path.resolve(dir), 'tests/matching/simulazione.mjs')));
const { livelloVero } = await import('../personas/personas-100.mjs');
const gente = V.persone().map((P) => ({ ...P, livelloVero: livelloVero(P) }));
const PROVE = 30;
const misura = (da) => {
  const ricerche = [];
  for (let i = 0; i < PROVE; i++) {
    ricerche.push(...V.unaProva(da + i, gente).ricerche.map((x) => ({
      A: x.A, vere: x.vere, ordine: x.esito.match.map((m) => ({ codice: m.profilo.codice, voto: m.voto, fascia: m.fascia.id, confidenza: null })),
    })));
  }
  return audit(ricerche, gente);
};
const tondo = (k, v) => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v);
const out = JSON.stringify({ commit: '64cba2b', prove: PROVE, stessi: misura(1000), nuovi: misura(2000) }, tondo, 1) + '\n';
if (process.argv.includes('--stampa')) console.log(out);
else writeFileSync(new URL('./prima.json', import.meta.url), out);
