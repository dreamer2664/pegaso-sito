import { dado, mescola } from "../comune/puri.js?v=319d494f";
export const VITE = 3, ONDATE = 15, TEMPO = 26;
/** Quindici ondate: le prime sei facili, poi sei medie, poi tre difficili. */
export function scaletta(D, visti, caso = dado) { const g = (l, n) => { const m = mescola(D.map((_, i) => i).filter((i) => D[i][5] === l), caso); return [...m.filter((i) => !visti.includes(i)), ...m.filter((i) => visti.includes(i))].slice(0, n); }; return [...g(1, 5), ...g(2, 7), ...g(3, 3)]; }
/** Le tre risposte in ordine sparso: [[testo, giusta], …]. */
export const alieni = (d, caso = dado) => mescola([[d[1], true], [d[2], false], [d[3], false]], caso);
/** Più in fretta rispondi, più punti: da 100 a 200. */
export const premio = (resta) => 100 + Math.round((Math.max(0, Math.min(1, resta)) * 100) / 10) * 10;
/** A capo in righe di n caratteri. */
export function righe(t, n) { const o = [""]; for (const p of t.split(" ")) { const r = o[o.length - 1]; if (r && (r + " " + p).length > n) o.push(p); else o[o.length - 1] = r ? r + " " + p : p; } return o; }
export const voto = (p, n) => n >= 15 ? ["Hai finito il gioco", "Quindici ondate respinte. I titoli di coda sono tutti per te."] : p >= 1500 ? ["Nuovo nome in classifica", "Riflessi e memoria: il cabinato è tuo."] : p >= 800 ? ["Buona la prima moneta", "Gli invasori ti temono. Quasi tutti."] : p >= 300 ? ["Livello superato", "Il joystick risponde. Un altro gettone?"] : ["Game over", "Succede a tutti, al primo gettone. Il secondo va sempre meglio."];
