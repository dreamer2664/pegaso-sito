/* Dal tornio al vaso, senza schermo. Una domanda: [asse, testo, verso l'interno, verso l'esterno]. */
import { pescaGruppi, mescola } from "../comune/puri.js?v=018b69fe";
export const ASSI = ["a", "e", "o", "t"], QUANTE = 8;
/** Due domande per asse, in ordine sparso. */
export const scegli = (domande, visti, caso = Math.random) => mescola(pescaGruppi(domande, (d) => d[0], 2, visti, caso), caso);
/** Media delle risposte (-1 dentro, 1 fuori) per asse. */
export const profilo = (domande, r) => ASSI.map((a) => { const l = r.filter((_, i) => domande[i][0] === a); return l.length ? l.reduce((s, v) => s + v, 0) / l.length : 0; });
/* Piccole correzioni, scelte con risposte simulate: ogni vaso esce circa una volta su sei. */
export const PESO = { cratere: 0.04, anfora: -0.02, lekythos: -0.09, kylix: 0.05, pithos: -0.03, trozzella: 0.06 };
/** Il vaso più vicino, per direzione: anche chi tocca appena l'argilla ne ha uno. */
export function vaso(vasi, p) { const n = Math.hypot(...p) || 1; let m = null, d = -9; for (const id in vasi) { const v = vasi[id][2], s = v.reduce((x, q, i) => x + q * p[i], 0) / Math.hypot(...v) / n + PESO[id]; if (s > d) { d = s; m = id; } } return m; }
/** Il profilo dell'argilla: raggio per ogni altezza (0 in basso, 1 in alto) dopo le spinte date finora. */
export const argilla = (y, spinte) => { let r = 6.1 - y * 0.7; spinte.forEach((s, i) => { const c = 0.06 + (i / (QUANTE - 1)) * 0.88, d = (y - c) / 0.105; r += s * (s > 0 ? 3.4 : 2.7) * Math.exp(-d * d); }); return Math.max(1.6, r); };
/* I profili dei sei vasi: [altezza 0..1, raggio], con l'altezza totale davanti. */
export const FORME = {
  cratere: [23, [0, 5], [0.03, 5.2], [0.08, 2.9], [0.14, 2.6], [0.22, 5.2], [0.36, 8.1], [0.55, 9], [0.75, 8.7], [0.9, 9.4], [0.97, 10.8], [1, 11]],
  anfora: [28, [0, 3.9], [0.03, 4], [0.07, 2.6], [0.12, 2.8], [0.28, 5.7], [0.46, 7.7], [0.6, 7.8], [0.7, 6.2], [0.76, 3.6], [0.82, 3], [0.92, 3.1], [0.97, 4.3], [1, 4.4]],
  lekythos: [29, [0, 3.9], [0.04, 3.9], [0.07, 2], [0.1, 2.2], [0.16, 3.7], [0.36, 4.4], [0.58, 4.5], [0.65, 4], [0.7, 1.7], [0.76, 1.3], [0.87, 1.5], [0.91, 2.6], [1, 2.9]],
  kylix: [13.5, [0, 4.9], [0.05, 4.8], [0.11, 1.5], [0.25, 1.15], [0.4, 1.3], [0.48, 3], [0.56, 6.8], [0.68, 10], [0.82, 11.8], [0.93, 12.3], [1, 12.5]],
  pithos: [27, [0, 3.8], [0.08, 4.7], [0.25, 7.4], [0.45, 9.5], [0.62, 10], [0.76, 9], [0.86, 6.8], [0.91, 5.9], [0.95, 6.5], [1, 6.9]],
  trozzella: [24, [0, 3.3], [0.04, 3.3], [0.09, 2.7], [0.2, 4.6], [0.38, 7.2], [0.54, 7.9], [0.68, 6.9], [0.78, 4.9], [0.87, 3.9], [0.95, 4.6], [1, 5]],
};
/** Raggio di un vaso finito a una certa altezza: curva morbida fra i punti. */
export function forma(id, y) { const p = FORME[id].slice(1); let i = 0; while (i < p.length - 2 && y > p[i + 1][0]) i++; const [a, b] = [p[i], p[i + 1]], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))), m = (j) => { const q = p[Math.max(0, j - 1)], z = p[Math.min(p.length - 1, j + 1)]; return (z[1] - q[1]) / (z[0] - q[0] || 1); }, h = b[0] - a[0], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m(i) * 0.6 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * h * m(i + 1) * 0.6; }
