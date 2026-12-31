/* Barletta vista dal mare, di notte e all’alba: case, castello e Cattedrale in una maglia sola. Guarda verso +z, a 132 metri. */
import { mat } from "../comune/lente.js?v=a896a52e";
import { castello, cattedrale, posa } from "../comune/monumenti.js?v=a896a52e";
import { cantiere } from "../comune/case.js?v=a896a52e";
export function citta() {
  const C = cantiere(), z = -132, casa = (x, d, w, h, f, zo) => { C.box(x, -1, z - d - 9, x + w, h, z - d, zo, { salta: "z-y-" }); C.box(x - 0.2, h - 0.5, z - d - 0.2, x + w + 0.2, h, z - d + 0.25, 2, { salta: "z-" }); const n = Math.max(1, Math.floor(w / 3.2)); for (let p = 1; p < f; p++) for (let i = 0; i < n; i++) { const a = x + ((i + 0.5) * w) / n, y = (p * h) / f + 0.5; C.quad([a - 0.55, y, z - d + 0.04], [a + 0.55, y, z - d + 0.04], [a + 0.55, y + 1.9, z - d + 0.04], [a - 0.55, y + 1.9, z - d + 0.04], 4, 1, ((k) => [k, 0, k + 0.98, 0, k + 0.98, 1, k, 1])(Math.floor(x * 7 + p * 31 + i * 13) & 255)); } };
  let s = 11; const c = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const d of [22, 9, 0]) for (let x = -112; x < 112; ) { const w = 7 + c() * 8, f = 2 + Math.floor(c() * 2.6) + (d ? 1 : 0); if (!(d < 20 && x > -62 && x < -9)) casa(x, d, w, f * 3.5 + c() * 1.4, f, c() < 0.3 ? 1 : c() < 0.5 ? 2 : 0); x += w + (c() < 0.16 ? 2.5 : 0); }
  posa(C, castello({ largo: 40, h: 11, corte: false, ponte: false }), mat.va(-36, -0.5, z - 16)); posa(C, cattedrale({ torre: 1 }), mat.per(mat.va(4, 1, z - 24), mat.ry(0.5)));
  C.box(-120, -4, z + 1, 120, 0.7, z + 9, 1); return C.maglia();
}
