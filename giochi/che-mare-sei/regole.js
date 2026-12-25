/* Dalle risposte al mare. Senza schermo. */
import { pescaGruppi, mescola } from "../comune/puri.js?v=24494da3";
/** Tre domande per asse, senza due dello stesso asse di fila. */
export function scegli(domande, visti, caso) { const l = pescaGruppi(domande, (d) => d[0], 3, visti, caso); for (let k = 0; k < 400; k++) { const o = mescola(l, caso); if (o.every((x, i) => !i || domande[x][0] !== domande[o[i - 1]][0])) return o; } return l; }
export const ASSI = ["f", "p", "c", "a"];
/** Media delle risposte (0..1) per asse, riportata fra -1 e 1. */
export function profilo(domande, risposte) { return ASSI.map((a) => { const r = risposte.filter((v, i) => v !== undefined && domande[i][0] === a); return r.length ? (r.reduce((s, v) => s + v, 0) / r.length) * 2 - 1 : 0; }); }
const PESO = { bonaccia: 0, maestrale: -0.025, risacca: 0, corrente: 0.01, "mare-lungo": 0.025, burrasca: -0.015 };
/** Il mare più vicino, in direzione più che in intensità: anche chi risponde tiepido ha un risultato suo. */
export function mare(mari, p, peso = PESO) { let m = null, d = -9; for (const q of mari) { const n = Math.hypot(...q.v), s = q.v.reduce((x, v, i) => x + v * p[i], 0) / n + (peso[q.id] || 0); if (s > d) { d = s; m = q; } } return m; }
