import { pesca, conta } from "../comune/puri.js?v=d761a29d";
export const QUANTE = 6, GOCCE = 3;
export const scaletta = (D, visti, caso) => pesca(D.length, QUANTE, visti, caso);
export const PESO = { farfalla: 0.45, due: -0.52, albero: -0.53, pipistrello: 0.45, maschera: -0.11, gatto: 0.46, razzo: -0.1, corona: -0.1 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
/** Dove si allarga l'inchiostro quando il foglio si chiude: cerchi [x, y, raggio, quale inchiostro] su mezzo foglio largo 100 e alto 125, con la piega a x = 0. */
export const spandi = (gocce, seme) => {
  let s = seme | 0; const c = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, g = [], metti = (x, y, r, q) => g.push([Math.max(-4, Math.min(97, x)), Math.max(4, Math.min(121, y)), r, q]);
  gocce.forEach(([x, y], n) => { const q = n === 1 ? 1 : 0; metti(x, y, 13, q); const rami = 6 + Math.floor(c() * 3);
    for (let i = 0; i < rami; i++) { let a = i < 2 ? Math.PI + (c() - 0.5) * 0.9 : c() * 6.283, px = x, py = y, r = 9 + c() * 5; const giro = (c() - 0.5) * 0.5, passi = i < 2 ? Math.ceil(x / 6) + 1 : 4 + Math.floor(c() * 5); for (let k = 0; k < passi; k++) { a += giro + (c() - 0.5) * 0.5; px += Math.cos(a) * 6.5; py += Math.sin(a) * 4; r = Math.max(3.6, r * (i < 2 ? 0.95 : 0.84)); metti(px, py, r, q); } if (c() > 0.5) metti(px + Math.cos(a) * 9, py + Math.sin(a) * 5.5, 4 + c() * 3, q); }
    for (let i = 0; i < 9; i++) { const a = c() * 6.283, d = 26 + c() * 34; metti(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 2 + c() * 3, q); } });
  return g;
};
