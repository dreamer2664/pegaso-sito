/* La luminaria della festa: un arco di legno bianco con le sue lampadine, costruito sulla misura dello schermo. Le lampadine si accendono dal basso verso la chiave man mano che i fiori si aprono. */
import { tinta } from "../comune/lente.js?v=6d496ad6";
import { cantiere } from "../comune/case.js?v=6d496ad6";
const PI = Math.PI, CALDA = tinta("#ffc77a"), COL = [tinta("#ff4a3a"), tinta("#4fe07a"), tinta("#5aa8ff"), tinta("#ffd05a")];
/** Punti a distanza uguale lungo una spezzata. */
const lungo = (P, d) => { const o = []; let r = 0; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay); for (; r < l; r += d) o.push([ax + ((bx - ax) * r) / l, ay + ((by - ay) * r) / l]); r -= l; } return o; };
const giro = (cx, cy, r, n, da = 0, a = 2 * PI) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(da + (a * i) / n) * r, cy + Math.sin(da + (a * i) / n) * r]);
/** w: mezza larghezza, h: altezza della chiave, z: dove sta. Torna la maglia del legno, le lampadine e il centro del rosone. */
export function luminaria(w, h, z) {
  const spalla = h - w * 0.86, arco = (r, su) => [[-r, 0.3], [-r, spalla], ...giro(0, spalla, 1, 26, PI, -PI).slice(1, -1).map(([x, y]) => [x * r, spalla + (y - spalla) * (h - su - spalla)]), [r, spalla], [r, 0.3]];
  const C = cantiere(), nastro = (P, s, zz = 0) => { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = (-(by - ay) / l) * s, ny = ((bx - ax) / l) * s; C.quad([ax - nx, ay - ny, z + zz], [bx - nx, by - ny, z + zz], [bx + nx, by + ny, z + zz], [ax + nx, ay + ny, z + zz], 2); C.quad([bx - nx, by - ny, z + zz], [ax - nx, ay - ny, z + zz], [ax + nx, ay + ny, z + zz], [bx + nx, by + ny, z + zz], 2, 0.7); } };
  const g = Math.min(0.62, w * 0.17), F = arco(w, 0), D = arco(w - g, g), R = g * 1.55, cy = h - R * 0.55, b = [], alto = (y) => Math.min(1, y / h);
  nastro(F, 0.035); nastro(D, 0.035); nastro(giro(0, cy, R, 30), 0.04, 0.05); nastro(giro(0, cy, R * 1.42, 30), 0.03, 0.05);
  for (const s of [-1, 1]) { C.box(s * w - 0.07, 0, z - 0.09, s * w + 0.07, spalla, z - 0.03, 2); C.box(s * (w - g) - 0.05, 0, z - 0.09, s * (w - g) + 0.05, spalla, z - 0.03, 2); }
  const libero = (x, y) => Math.hypot(x, y - cy) > R * 1.5, metti = (P, c, r) => P.forEach(([x, y], i) => libero(x, y) && b.push([x, y, z + 0.06, r, typeof c === "function" ? c(i) : c, alto(y)]));
  metti(lungo(F, 0.2), CALDA, 0.15); metti(lungo(D, 0.24), CALDA, 0.13);
  /* fra i due fili: un fiore, un rombo, un fiore */
  const M = arco(w - g / 2, g / 2), passi = lungo(M, g * 1.25); passi.forEach(([x, y], k) => { if (!libero(x, y)) return; const c = COL[k % 3]; nastro(giro(x, y, g * 0.3, 10), 0.012); metti(giro(x, y, g * 0.3, k % 2 ? 7 : 4, PI / 2).slice(1), c, 0.115); if (k % 2) metti([[x, y]], COL[3], 0.14); });
  /* il rosone in chiave, dove stanno i punti */
  giro(0, cy, R * 1.42, 34).slice(1).forEach(([x, y], i) => b.push([x, y, z + 0.1, 0.14, COL[i % 3], 0.99])); giro(0, cy, R, 24).slice(1).forEach(([x, y]) => b.push([x, y, z + 0.1, 0.13, CALDA, 0.99]));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; for (const q of [1.14, 1.28]) b.push([Math.cos(a) * R * q, cy + Math.sin(a) * R * q, z + 0.1, 0.1, COL[3], 0.99]); }
  return { legno: C.maglia(), b, chiave: [0, cy, z], R, interno: w - g };
}
/* Il nome del gioco scritto con le lampadine: ogni lettera è una spezzata, y 0 sulla riga e 1 in cima alle minuscole. */
const L_ = { F: [[[0, 0], [0, 1.75], [0.95, 1.75]], [[0, 0.95], [0.72, 0.95]]], u: [[[0, 1], [0, 0.35], [0.12, 0.08], [0.36, 0], [0.6, 0.12], [0.72, 0.35]], [[0.72, 1], [0.72, 0]]], o: [giro(0.4, 0.5, 0.45, 14)], c: [giro(0.42, 0.5, 0.45, 12, 0.75, 4.75)], h: [[[0, 0], [0, 1.75]], [[0, 0.6], [0.14, 0.9], [0.38, 1], [0.6, 0.88], [0.7, 0.62], [0.7, 0]]], i: [[[0, 0], [0, 1]], [[0, 1.42], [0, 1.43]]] }, LARGO = { F: 1.02, u: 0.98, o: 1.06, c: 0.98, h: 0.98, i: 0.1 };
export function scritta(t, cx, y, z, largo) { let x = 0; const o = []; for (const l of t) { for (const P of L_[l]) lungo(P, 0.105).forEach(([a, b]) => o.push([x + a, b])); x += LARGO[l]; } const k = largo / x; return o.map(([a, b]) => [cx + (a - x / 2) * k, y + b * k, z, 0.1 * k + 0.035, tinta("#ffdf9e"), a / x]); }
