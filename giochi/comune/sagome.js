/* Legge le sagome di persone e animali preparate da scripts/giochi/modelli/gente (fanti.py, tifosi.py): poche centinaia di triangoli l’una.
   Ogni punto porta con sé di che cosa è fatto (c = materia + 16·gruppo) e quanta ombra prende (e). */
export async function sagome(url) {
  const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = {}; let k = 4 + n; const su = (x) => (x + 3) & ~3;
  for (const [nome, v, f] of T) { const p = new Int16Array(b, k, v * 3); k = su(k + v * 6); const i = new Uint16Array(b, k, f * 3); k = su(k + f * 6); const m = new Int8Array(b, k, v * 3); k = su(k + v * 3); const c = new Uint8Array(b, k, v); k = su(k + v); const e = new Uint8Array(b, k, v); k = su(k + v); o[nome] = { p: Float32Array.from(p, (x) => x / 8192), n: Float32Array.from(m, (x) => x / 127), i, c, e, v }; }
  return o;
}
/** La sagoma come maglia per L.istanze: uv = (materia + 16·gruppo, ombra). */
export const figura = (g) => ({ p: g.p, n: g.n, u: Float32Array.from({ length: g.v * 2 }, (_, i) => (i % 2 ? g.e[i >> 1] / 255 : g.c[i >> 1] + 0.5)), i: g.i });
