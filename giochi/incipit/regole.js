import { pesca, mescola, dado } from "../comune/puri.js?v=1d889f4d";
export const QUANTI = 8, MASSIMO = QUANTI * 3, RIGA = 30;
export const scaletta = (B, visti, caso = dado) => pesca(B.length, QUANTI, visti, caso);
const anno = (b) => /a\.C\./.test(b[2]) ? -750 : +b[2];
/** Il libro e tre quasi coetanei, scelti fra i nove usciti più vicino. */
export const scelte = (B, i, caso = dado) => mescola([i, ...mescola(B.map((_, j) => j).filter((j) => j !== i).sort((a, b) => Math.abs(anno(B[a]) - anno(B[i])) - Math.abs(anno(B[b]) - anno(B[i]))).slice(0, 9), caso).slice(0, 3)], caso);
/** Va a capo come una macchina da scrivere: mai a metà parola. */
export function righe(t, n = RIGA) { const l = [""]; for (const p of t.split(" ")) { if (l.at(-1) && l.at(-1).length + 1 + p.length > n) l.push(p); else l[l.length - 1] += (l.at(-1) ? " " : "") + p; } return l; }
/** Tre punti nel primo terzo della battitura, poi due, poi uno. */
export const vale = (fatti, tot) => fatti < tot / 3 ? 3 : fatti < (tot * 2) / 3 ? 2 : 1;
export const voto = (p) => p >= 19 ? ["Topo di biblioteca", "Li riconosci dalla prima virgola."] : p >= 13 ? ["Lettore forte", "Hai il comodino che si piega."] : p >= 7 ? ["Segnalibro a metà", "Li hai cominciati. È già qualcosa."] : ["Copertina rigida", "Aprine uno. Il primo che capita va bene."];
