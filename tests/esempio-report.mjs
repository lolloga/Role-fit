// Scrive docs/ESEMPIO-REPORT.md: il report di esempio passato dalla stessa
// strada del sito (mergeReport + pulizia dei trattini).
//   node tests/esempio-report.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { mergeReport } from '../js/v2-engine.js';
import { pulisciDati } from '../js/pulizia-testo.js';
import { BOZZA, RISULTATO } from './fixtures/report-esempio.mjs';

export const GREZZO = mergeReport(BOZZA, { risultato: RISULTATO });
export const PULITO = pulisciDati(GREZZO);

export function documento(r = PULITO) {
  const ruolo = (x) => `### ${x.nome} (${x.match}%)

${x.perche}

**Cosa fa.** ${x.cosa_fa}

**Come si entra.** ${x.come_si_entra}

**Una cosa che non ti aspetti.** ${x.sorpresa}

${x.settori.map((s) => `**${s.nome}.** ${s.declinazione}${s.aziende.length ? ` Esempi di realtà: ${s.aziende.join(', ')}.` : ''}`).join('\n\n')}`;
  const c = r.chi_sei;
  return `# Esempio di report

> Persona inventata. Ruoli, percentuali e prove escono dal motore di Lampo. I testi sono scritti a mano seguendo le regole di \`api/_stile.js\` e passati dalla pulizia del sito: servono a leggere il tono. In produzione li scrive l'AI con le stesse regole, quindi saranno diversi.

## Chi sei

${c.come_funzioni}

${c.cosa_ti_alimenta}

${c.di_cosa_hai_bisogno}

### Da cosa lo abbiamo capito

${r.prove.map((p) => `- ${p}`).join('\n')}

## I tuoi 3 ruoli

${r.ruoli.map(ruolo).join('\n\n')}

## Il colpo di scena

### ${r.bonus.nome}

${r.bonus.testo}

## Cosa non fa per te

${r.ruoli_mismatch.map((x) => `**${x.nome} (${x.match}%).** ${x.perche_no}`).join('\n\n')}

## Riepilogo che leggono le aziende

${r.riepilogo_aziende}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(new URL('../docs/ESEMPIO-REPORT.md', import.meta.url), documento());
  console.log('docs/ESEMPIO-REPORT.md aggiornato');
}
