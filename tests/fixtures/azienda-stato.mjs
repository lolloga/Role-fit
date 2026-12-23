// Un test aziende completo, con dati inventati, da modificare nei test.
import * as AZ from '../../js/azienda-engine.js';
import { SCENE_AZIENDA } from '../../js/azienda-items.js';

export const RISPOSTE = {
  intro: { v: true },
  ruolo: { testo: 'Account manager', livello: 'esperto' },
  funzione: { v: 'vendite' }, settore: { v: 'commercio' }, compila: { v: 'responsabile' }, motivo: { v: 'crescita' },
  'dil:consegna': { pick: 'b' }, 'dil:riunione': { pick: 'a' }, 'dil:ora': { pick: 'b' }, 'dil:disaccordo': { pick: 'b' },
  'sld:problema': { v: 80 }, 'sld:proposta': { v: 30 }, 'sld:routine': { v: 85 },
  'scene:regola': { pick: 'Relazione' }, 'scene:silenzio': { pick: 'Relazione' }, 'scene:inizio': { pick: 'Relazione' }, 'scene:strada': { pick: 'Concretezza' },
  gettoni: { tokens: { Analisi: 1, Relazione: 4, Creatività: 0, Curiosità: 0, Leadership: 0, Metodo: 3, Concretezza: 2 } },
  anteprima: { v: 'ok' },
  abbonda: { v: ['Creatività'] }, manca: { v: ['Metodo'] },
  indispensabili: { v: ['fiducia', 'scadenze', 'avvisa'] }, allarmi: { v: ['parole'] }, esperienza: { v: 'mai' },
};
export function statoCompleto(cambi = {}) {
  const s = AZ.creaStato(7);
  for (const p of AZ.PERCORSO) {
    if (p.tipo === 'scena') AZ.bloccaScena(s, p.id);
    AZ.rispondi(s, p.key, { ...structuredClone(cambi[p.key] || RISPOSTE[p.key]), ms: 3000 });
  }
  AZ.PERCORSO.filter((p) => p.tipo === 'scena').forEach((p) => AZ.bloccaScena(s, p.id));
  return s;
}
export function scenaAi(id, titolo = 'Su misura') {
  const base = SCENE_AZIENDA.vendite[id];
  return { id, titolo, testo: `Situazione su misura per ${id}.`, domanda: 'Cosa fa?', opzioni: base.opzioni.map((o) => ({ asse: o.asse, testo: `Su misura: ${o.testo.toLowerCase()}` })) };
}
