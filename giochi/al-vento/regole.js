/* Disegno e punteggio delle bandiere. Senza schermo. */
export const TINTE = [["r", "rosso", "#cf1f2c"], ["o", "arancione", "#f2831a"], ["y", "giallo", "#fccf14"], ["g", "verde", "#0f7a3b"], ["c", "azzurro", "#4fa8e2"], ["b", "blu", "#12398a"], ["w", "bianco", "#ffffff"], ["n", "nero", "#141414"]];
export const VUOTO = "#fffcf4", GIRO = 10;
function punti(f) { const [t, a, b, r] = f;
  if (t === "r") return [[a, b], [a + r, b], [a + r, b + f[4]], [a, b + f[4]]]; if (t === "p") return f.slice(1).reduce((l, v, i) => (i % 2 ? l[l.length - 1].push(v) : l.push([v]), l), []);
  if (t === "o") return Array.from({ length: 72 }, (_, i) => [a + r * Math.cos((i * Math.PI) / 36), b + r * Math.sin((i * Math.PI) / 36)]);
  if (t === "s") return Array.from({ length: 10 }, (_, i) => { const g = ((f[4] ?? 0) - 90 + i * 36) * (Math.PI / 180), q = i % 2 ? r * 0.381966 : r; return [a + q * Math.cos(g), b + q * Math.sin(g)]; });
  if (t === "luna") { const [x2, y2, r2] = f.slice(4), A = [], B = []; for (let i = 0; i <= 120; i++) { const g = (i * Math.PI) / 60, p = [a + r * Math.cos(g), b + r * Math.sin(g)], q = [x2 + r2 * Math.cos(g), y2 + r2 * Math.sin(g)]; if (Math.hypot(p[0] - x2, p[1] - y2) >= r2) A.push(p); if (Math.hypot(q[0] - a, q[1] - b) <= r) B.push(q); } const B1 = B.filter((q) => q[1] < b).sort((p, q) => p[1] - q[1]), B2 = B.filter((q) => q[1] >= b).sort((p, q) => p[1] - q[1]); return [...A, ...B1, ...B2]; } return []; }
export function traccia(x, regione, W, H, w, h) { x.beginPath(); for (const f of regione.slice(1)) { punti(f).forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"]((a / w) * W, (b / h) * H)); x.closePath(); } }
/** Zone fatte di pezzi piccoli (stelle, crocette): al tocco serve un po’ di margine. */
export const minuta = (z, w) => z.slice(1).every((f) => { const x = punti(f).map((p) => p[0]); return Math.max(...x) - Math.min(...x) < w * 0.2; });
/** Disegna una bandiera: colore(i) dà la tinta della regione i, oppure null se è ancora da colorare. */
export function dipingi(x, b, W, H, colore, cuciture = 0) { b.z.forEach((z, i) => { x.fillStyle = colore(i) || VUOTO; traccia(x, z, W, H, b.w, b.h); x.fill(); if (cuciture) { x.strokeStyle = "rgba(40,30,20,.55)"; x.lineWidth = cuciture; x.stroke(); } }); }
/** Dieci bandiere: tre facili, quattro medie, due difficili e una da campioni; prima quelle mai viste. */
export function scegli(tutte, viste, mescola) { const o = []; [3, 3, 3, 1].forEach((n, l) => { const g = mescola(tutte.map((b, i) => i).filter((i) => tutte[i].l === l + 1)); o.push(...[...g.filter((i) => !viste.includes(i)), ...g.filter((i) => viste.includes(i))].slice(0, n)); }); return o; }
export const sbagliate = (b, scelte) => b.z.map((z, i) => i).filter((i) => scelte[i] !== b.z[i][0]);
export const valore = (errori) => [10, 5, 0][Math.min(2, errori)];
export const voto = (p) => (p === 100 ? "Alfiere" : p >= 80 ? "Vento in poppa" : p >= 55 ? "Brezza buona" : p >= 30 ? "Un po’ ammainato" : "Bandiera bianca");
