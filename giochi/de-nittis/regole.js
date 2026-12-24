/* Regole di «De Nittis», senza schermo. Un quadro è tagliato in schegge; ogni scheggia sta a una distanza diversa dall'occhio,
   lungo gli stessi raggi: da un solo punto della sala il quadro torna intero. */
export const D = 9, QUADRI = 8, SOGLIA = 0.035; /* due gradi */
export const SCHEGGE = [12, 15, 18, 22, 26, 30, 34, 38], FONDO = [0.16, 0.19, 0.22, 0.25, 0.28, 0.31, 0.33, 0.35];
const taglia = (P, nx, ny, c) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da <= 0) o.push(a); if (da < 0 !== db < 0 && da !== db) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
/** n celle di Voronoi dentro un rettangolo w × h: coprono tutto il quadro senza buchi. */
export function schegge(w, h, n, caso) { const S = []; for (let i = 0; i < n; i++) { let m = null, dm = -1; for (let j = 0; j < 9; j++) { const p = [(caso() - 0.5) * w, (caso() - 0.5) * h], d = Math.min(9, ...S.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))); if (d > dm) { dm = d; m = p; } } S.push(m); } return S.map((s, i) => { let P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; S.forEach((q, j) => { if (i !== j) { const nx = q[0] - s[0], ny = q[1] - s[1]; P = taglia(P, nx, ny, (q[0] ** 2 - s[0] ** 2 + q[1] ** 2 - s[1] ** 2) / 2); } }); return { c: s, P }; }); }
export const area = (P) => Math.abs(P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** Dove si guarda (giro e altezza, in radianti) e quanto manca al punto giusto. */
export const verso = (g, a) => [Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a)];
export const scarto = (g, a, G, A) => { const p = verso(g, a), q = verso(G, A); return Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))); };
export const punti = (sec) => Math.max(40, Math.round(100 - Math.max(0, sec - 6) * 1.5)), DOMANDA = 50, MASSIMO = QUADRI * (100 + DOMANDA);
export const voto = (p) => p >= 1050 ? ["Occhio da pittore", "Trovi il punto giusto al primo giro e i quadri li conosci pure."] : p >= 850 ? ["Visita guidata", "Ancora un giro e in sala potresti spiegarli tu."] : p >= 600 ? ["Visitatore attento", "Guarda prima le schegge grandi: quando due bordi combaciano, sei sulla strada giusta."] : ["Prima visita", "I quadri veri stanno a Palazzo della Marra, a Barletta. Vale la pena andarci."];
