/* Il domino, senza schermo. Una coppia: [richiamo, risposta, tipo, …fonte] */
import { mescola } from "../comune/puri.js?v=50b2a98b";
export const TESSERE = 12;
/** Tre risposte sbagliate dello stesso tipo, più quella giusta, in ordine sparso. */
export const mano = (p, tutte, caso = Math.random) => mescola([p[1], ...mescola([...new Set(tutte.filter((x) => x[2] === p[2] && x[1] !== p[1]).map((x) => x[1]))], caso).slice(0, 3)], caso);
/** La strada: una curva a S. Restituisce [x, z, angolo] per ogni posto; dopo un errore c'è un vuoto. */
export function strada(giuste) { const o = []; let s = 0; for (let i = 0; i <= giuste.length; i++) { if (i) s += giuste[i - 1] === false ? 2.6 : 1; const a = Math.sin(s * 0.42) * 0.62; const p = o[o.length - 1]; if (!p) o.push([0, 0, a]); else { const d = 13 * (giuste[i - 1] === false ? 2.6 : 1), m = (p[2] + a) / 2; o.push([p[0] + Math.sin(m) * d, p[1] + Math.cos(m) * d, a]); } } return o; }
/** Quante spinte servono per far cadere tutto: una, più una per ogni buco. */
export const spinte = (giuste) => 1 + giuste.filter((x) => !x).length;
/** La fila più lunga caduta con una spinta sola. */
export const fila = (giuste) => { let m = 0, c = 0; for (const g of giuste) { c = g ? c + 1 : 0; m = Math.max(m, c); } return m; };
export function commento(n) { return n === TESSERE ? ["Una spinta sola", "Dodici su dodici: la fila è caduta tutta, fino in fondo."] : n >= 9 ? ["Quasi tutta d’un fiato", "Un buco o due, e un dito in più per aiutarla."] : n >= 5 ? ["A singhiozzo", "La fila parte, si ferma, riparte. Come l’autobus."] : ["Più buchi che tessere", "Però il rumore era bello."]; }
