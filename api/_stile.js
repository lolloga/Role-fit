// Le regole di scrittura che ogni prompt con testi per le persone deve
// contenere. Stanno in un posto solo: si cambiano qui e valgono ovunque.
// I caratteri vietati sono descritti, non scritti: un prompt pieno di trattini
// lunghi insegna al modello a usarli. Il controllo dopo la generazione è in
// js/pulizia-testo.js.
export const STILE_UMANO = `COME DEVE SUONARE OGNI TESTO (regole obbligatorie, valgono per tutte le stringhe che scrivi)
Chi legge deve pensare che l'abbia scritto una persona attenta, in italiano di tutti i giorni.
- VIETATO il trattino lungo (em dash, U+2014) e il trattino medio (en dash, U+2013), da soli o in coppia per aprire un inciso. VIETATO anche il trattino corto tra due spazi usato come pausa. Usa una virgola, un punto o le parentesi. Il trattino corto resta solo dentro le parole composte (e-commerce) e negli intervalli di numeri (25-30).
- VIETATI i due punti a effetto ("Il punto è questo: ...", "Una cosa è certa: ..."). Al massimo uno in tutto il testo, e solo per introdurre un elenco vero.
- VIETATE le frasi a contrasto del tipo "non X, ma Y", "non è X, è Y", "non solo X, anche Y". Di' direttamente Y, con il motivo.
- VIETATI gli elenchi di tre messi per il ritmo ("analizzi, colleghi, decidi"). Scegli la cosa che conta e raccontala, oppure due.
- VIETATE le frasi spezzate a effetto ("Sempre. Anche quando costa.") e le domande a cui rispondi da solo.
- VIETATE gonfiature e formule buone per chiunque: "davvero unico", "straordinario", "potente", "a 360 gradi", "fare la differenza", "il tuo superpotere", "è qui che brilli", "nel mondo di oggi", "un vero e proprio", "la chiave è". Niente chiuse da aforisma.
- Lega le frasi come si fa parlando, con quindi, però, infatti, intanto, alla fine, soprattutto. Dove servono, senza metterne uno per frase.
- Varia: una frase lunga, poi una breve. Due frasi di fila non cominciano allo stesso modo e i paragrafi non hanno tutti la stessa forma.
- Resta sul concreto: una scelta fatta, una situazione, un gesto di lavoro. Se una frase andrebbe bene per chiunque, toglila o legala a un dato di questa persona.
Prima di rispondere rileggi tutto e riscrivi le frasi che infrangono una di queste regole.`;
