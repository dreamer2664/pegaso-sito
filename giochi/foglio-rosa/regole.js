import { dado, mescola } from "../comune/puri.js?v=24494da3";
export const QUANTI = 14, ERRORI = 3;
/** Dal facile al difficile: cinque di livello 1, sei di livello 2, tre di livello 3. */
export function scaletta(C, visti, caso = dado) { return [[1, 5], [2, 6], [3, 3]].flatMap(([d, n]) => { const l = mescola(C.map((_, i) => i).filter((i) => C[i][5] === d), caso); return [...l.filter((i) => !visti.includes(i)), ...l.filter((i) => visti.includes(i))].slice(0, n); }); }
export const risposte = (c, caso = dado) => mescola([[c[1], true], [c[2], false], [c[3], false]], caso);
/** L'esame vero lascia tre errori: qui è lo stesso. */
export const promosso = (errori) => errori <= ERRORI;
export const voto = (errori) => errori === 0 ? ["Promosso, zero errori", "L’istruttore ti offre il caffè."] : errori <= ERRORI ? ["Promosso", "Con questi errori passi anche l’esame vero."] : errori <= 6 ? ["Rimandato", "Ti manca poco. Guarda la forma: il triangolo avvisa, il cerchio ordina."] : ["Torna a scuola guida", "Parti dalle forme e dai colori: dicono già metà del significato."];
