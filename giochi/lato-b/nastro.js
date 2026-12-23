/* I punti di Lato B: niente audio qui, li provano i collaudi in Node. */
export const PRIMA = 100, SECONDI = 14;
/** Meno nastro consumi, più vale. */
export const valore = (s) => Math.max(20, Math.round((PRIMA - (Math.max(0, s - 1.5) / SECONDI) * 80) / 5) * 5);
export const voto = (p, n) => (p >= 800 ? ["Orecchio assoluto", "Ti bastano tre note. Forse due."] : p >= 600 ? ["Prima fila", "Le conosci quasi tutte, e in fretta."] : p >= 350 ? ["Buona compagnia", "Molte le sapevi già: solo che non sapevi il titolo."] : ["Nastro vergine", `Ne hai prese ${n}. Le altre adesso le riconosci: è così che si comincia.`]);
