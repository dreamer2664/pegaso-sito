import { dado, mescola } from "../comune/puri.js?v=319d494f";
export const QUANTE = 8, MASSIMO = QUANTE * 10, OGGI = 2026;
/** Tre telefonate facili, quattro medie, una difficile, in quest'ordine. */
export function scaletta(C, visti, caso = dado) { return [[1, 3], [2, 4], [3, 1]].flatMap(([d, n]) => { const l = mescola(C.map((_, i) => i).filter((i) => C[i][4] === d), caso); return [...l.filter((i) => !visti.includes(i)), ...l.filter((i) => visti.includes(i))].slice(0, n); }); }
/** Quanti punti vale un anno, secondo la distanza da quello vero. */
export const punti = (detto, vero) => { const d = Math.abs(detto - vero); return d === 0 ? 10 : d <= 1 ? 8 : d <= 3 ? 6 : d <= 10 ? 4 : d <= 30 ? 2 : 0; };
export const esiste = (a) => a >= 1000 && a <= OGGI;
/** Gradi che il disco percorre per ogni cifra: l'1 è vicino al fermo, lo 0 è il più lontano. */
export const corsa = (c) => 43 + 30 * ((c || 10) - 1);
export const distanza = (detto, vero) => { const d = Math.abs(detto - vero); return d === 0 ? "Anno esatto." : `${detto < vero ? "Troppo presto" : "Troppo tardi"}: ${d} ${d === 1 ? "anno" : "anni"} di differenza.`; };
export const voto = (p) => p === MASSIMO ? ["Centralino della storia", "Tutti gli anni esatti. Rispondi tu, la prossima volta."] : p >= 60 ? ["Linea chiarissima", "Hai la storia in rubrica."] : p >= 38 ? ["Buona ricezione", "Qualche interferenza, ma il secolo lo prendi quasi sempre."] : p >= 16 ? ["Linea disturbata", "Le date arrivano a metà. Il disco gira ancora."] : ["Numero sbagliato", "Hai risposto a tutt’altro secolo."];
