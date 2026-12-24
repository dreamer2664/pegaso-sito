import { pesca, mescola, dado } from "../comune/puri.js?v=319d494f";
export const QUANTI = 10, MASSIMO = QUANTI * 2, FW = 900, FH = 1740;
/** Dieci ossa diverse: metà chieste per nome, metà con un indizio (0 = nome, 1 e 2 = indizi). */
export const scaletta = (O, visti, caso = dado) => { const l = pesca(O.length, QUANTI, visti, caso), m = mescola(l.map((_, i) => i < QUANTI / 2), caso); return l.map((i, n) => [i, m[n] ? 0 : 1 + Math.floor(caso() * 2)]); };
const lontano = (x, y, [a, b, c, d]) => { const u = c - a, v = d - b, q = u * u + v * v, t = q ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / q)) : 0; return Math.hypot(x - a - u * t, y - b - v * t); };
/** Quale osso c'è in un punto della lastra: vince il più piccolo che lo contiene, poi il più vicino entro 16 punti. */
export function sotto(O, x, y) { let m = -1, r = 1e9, v = -1, w = 16; O.forEach((o, i) => { for (const k of o[3]) { const d = lontano(x, y, k); if (d <= k[4] && k[4] < r) { r = k[4]; m = i; } else if (d - k[4] < w) { w = d - k[4]; v = i; } } }); return m >= 0 ? m : v; }
/** Un punto dentro l'osso i che risponde proprio i. */
export const centro = (O, i) => { for (const [a, b, c, d] of O[i][3]) for (const t of [0.5, 0.3, 0.7, 0.1, 0.9]) { const x = a + (c - a) * t, y = b + (d - b) * t; if (sotto(O, x, y) === i) return [x, y]; } return null; };
export const voto = (p) => p >= 19 ? ["Primario", "Ti chiamano dall’ortopedia. Per una consulenza."] : p >= 14 ? ["Specializzando", "Le ossa le sai. Qualche sassolino ti sfugge."] : p >= 8 ? ["Primo anno", "Lo scheletro in classe ti saluta con la mano."] : ["Sala d’attesa", "Prendi un numero e riprova."];
