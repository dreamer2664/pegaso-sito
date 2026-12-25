/* Regole di «Tornio», senza schermo. Il vaso è una pila di anelli: chi spinge un punto muove i vicini, l'argilla totale resta la stessa, e una parete troppo sottile trema. Centimetri. */
export const M = 48, ARGILLA = 620, SOTTILE = 0.42;
const curva = (p) => (t) => { let i = 0; while (i < p.length - 2 && t > p[i + 1][0]) i++; const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], u = Math.max(0, Math.min(1, (t - b[0]) / (c[0] - b[0]))), m0 = ((c[1] - a[1]) / (c[0] - a[0] || 1)) * (c[0] - b[0]), m1 = ((d[1] - b[1]) / (d[0] - b[0] || 1)) * (c[0] - b[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m1; };
export const PEZZI = [
  { id: "ciotola", nome: "La ciotola", alto: 8.5, tempo: 45, r: curva([[0, 4.2], [0.12, 4], [0.4, 7.2], [0.75, 9.3], [1, 10]]) },
  { id: "brocca", nome: "La brocca", alto: 18, tempo: 55, r: curva([[0, 4.8], [0.15, 5.6], [0.38, 7.6], [0.6, 6.2], [0.8, 3.9], [1, 4.8]]) },
  { id: "vaso", nome: "Il vaso di nonna Lina", alto: 23, tempo: 70, r: curva([[0, 4], [0.1, 3.5], [0.3, 5.6], [0.56, 7.8], [0.74, 5.4], [0.86, 3.2], [1, 5.4]]) },
];
export const nuovo = (n) => { const s = { n, P: PEZZI[n], alto: 5.2, R: new Float32Array(M), tremo: 0, t: 0, fatto: false, crepa: false }; for (let i = 0; i < M; i++) s.R[i] = 7.4 - 0.9 * (i / (M - 1)) ** 6; return s; };
/** Spessore della parete, dato che l'argilla è sempre quella. */
export const parete = (s) => { let a = 0; for (let i = 0; i < M; i++) a += s.R[i]; return ARGILLA * [0.62, 0.8, 1][s.n] / (2 * Math.PI * (a / M) * s.alto) * 0.72; };
/** Il dito: u altezza (0 base, 1 orlo), r dove vuole la parete (cm), forza. */
export function premi(s, u, r, dt, forza = 1) { const c = Math.max(0, Math.min(1, u)) * (M - 1), largo = 5.2 - 1.6 * (s.alto / 24); let m = 0; for (let i = 0; i < M; i++) { const g = Math.exp(-(((i - c) / largo) ** 2)), v = Math.max(-26, Math.min(26, (r - s.R[Math.round(c)]) * 5)) * g * dt * forza * (i < 2 ? 0.35 : 1); s.R[i] = Math.max(2.2, Math.min(12.5, s.R[i] + v)); m = Math.max(m, Math.abs(v) / dt); } s.tremo = Math.min(1, s.tremo + m * dt * 0.016); return m; }
/** Tira su o schiaccia: dy in centimetri. */
export function alza(s, dy) { const p = parete(s); if (dy > 0 && p < SOTTILE) { s.tremo = Math.min(1.2, s.tremo + dy * 0.12); return false; } s.alto = Math.max(3.5, Math.min(27, s.alto + dy)); return true; }
export function passo(s, dt) { s.t += dt; const R = s.R, A = new Float32Array(R); for (let i = 1; i < M - 1; i++) R[i] += ((A[i - 1] + A[i + 1]) / 2 - A[i]) * Math.min(0.45, dt * 5); const p = parete(s); s.tremo = Math.max(0, s.tremo - dt * (p < SOTTILE ? 0.1 : 0.55)); return p; }
/** Quanto somiglia al modello: da 0 a 100. Conta il profilo e conta l'altezza. */
export function somiglia(s) { let e = 0; for (let i = 0; i < M; i++) { const y = (i / (M - 1)) * s.alto, u = y / s.P.alto, t = s.P.r(Math.min(1, u)); e += Math.min(4, Math.abs(s.R[i] - t)); } const f = e / M, h = Math.abs(s.alto - s.P.alto) / s.P.alto; return Math.round(Math.max(0, 100 - f * 30 - h * 90)); }
export const voto = (p) => p >= 88 ? ["Mani buone", "Mastro Vito non dice bravo. Però ha spento la radio per guardare."] : p >= 72 ? ["Bottega aperta", "Storti il giusto. Quelli dritti li fa la fabbrica."] : p >= 50 ? ["Argilla testarda", "Stanno in piedi, tengono l’acqua. Il resto è carattere."] : ["Moderno", "Nonna li chiama «moderni». Non è un complimento, ma non li butta."];
