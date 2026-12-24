import { pesca, mescola, dado } from "../comune/puri.js?v=67603605";
export const QUANTI = 8, MASSIMO = QUANTI * 10;
export const scaletta = (A, visti, caso = dado) => pesca(A.length, QUANTI, visti, caso);
/** Il giusto e tre dello stesso gruppo. */
export const nomi = (A, i, caso = dado) => mescola([i, ...mescola(A.map((_, j) => j).filter((j) => j !== i && A[j][1] === A[i][1]), caso).slice(0, 3)], caso);
/** Dieci punti fino a sei centesimi di sabbia tolta, poi uno in meno ogni cinque; mai sotto uno. */
export const vale = (tolta) => Math.max(1, Math.min(10, 10 - Math.ceil((tolta - 0.06) / 0.05)));
export const voto = (p) => p >= 68 ? ["Occhio da paleontologo", "Ti bastano due spazzolate e un pezzo di coda."] : p >= 48 ? ["Mano leggera", "Scavi poco e indovini molto."] : p >= 28 ? ["Buona campagna", "Prova a cercare subito la testa: dice quasi tutto."] : ["Sabbia nelle scarpe", "I fossili hanno pazienza. Riprova."];
