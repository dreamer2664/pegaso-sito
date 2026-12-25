/* Regole di «Castello di sabbia», senza schermo: l'acqua che sale. Una griglia di celle si scambia acqua con le vicine (tubi virtuali): gira attorno ai muri, riempie i fossati, torna indietro. Metri. */
export const N = 60, L = 0.03, X0 = -0.9, Z0 = -1.12, G = 5.2;
/** La spiaggia vuota: scende piano verso il mare (z negativo). */
export const spiaggia = (x, z) => 0.012 + 0.088 * (z + 0.62) + 0.006 * Math.sin(x * 5 + z * 3) + 0.004 * Math.sin(x * 11 - z * 7);
export const RE = [0, 0.26], PAUSA = 15, ONDA = 7;
/** Quanto è alta l'onda numero n (1, 2, 3…). */
export const forza = (n) => 0.05 + 0.0125 * (n - 1) + 0.0006 * (n - 1) ** 2;
export function acqua() {
  const n = N * N, S = { d: new Float32Array(n), h: new Float32Array(n), vx: new Float32Array(n), vz: new Float32Array(n), F: [0, 1, 2, 3].map(() => new Float32Array(n)), schiuma: new Float32Array(n) };
  const [Fx, Fm, Fz, Fn] = S.F; S.cella = (x, z) => { const i = Math.round((x - X0) / L), j = Math.round((z - Z0) / L); return i < 0 || j < 0 || i >= N || j >= N ? -1 : i + j * N; }; S.pos = (k) => [X0 + (k % N) * L, Z0 + Math.floor(k / N) * L];
  for (let k = 0; k < n; k++) { const [x, z] = S.pos(k); S.h[k] = spiaggia(x, z); S.d[k] = Math.max(0, -S.h[k]); }
  /** livello: quota del mare sul bordo; spinta: quanto l'onda corre verso riva. */
  S.passo = (dt, livello, spinta = 0) => {
    const { d, h, vx, vz, schiuma } = S, c = dt * G * L, sm = Math.exp(-dt * 0.55);
    for (let i = 0; i < N; i++) { for (let j = 0; j < 2; j++) { const k = i + j * N; d[k] += (Math.max(0, livello + 0.004 * Math.sin(i * 0.4) - h[k]) - d[k]) * Math.min(1, dt * 14); } }
    for (let q = 0; q < N; q++) { const k = q + (N - 1) * N; d[k] *= 1 - dt * 6; if (q > 4) { d[q * N] *= 1 - dt * 5; d[q * N + N - 1] *= 1 - dt * 5; } }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = i + j * N, a = h[k] + d[k], u = (q, F, extra) => { F[k] = Math.max(0, F[k] * sm + c * (a - h[q] - d[q] + extra)); }; if (i < N - 1) u(k + 1, Fx, 0); if (i) u(k - 1, Fm, 0); if (j < N - 1) u(k + N, Fz, j < 14 ? spinta : 0); if (j) u(k - N, Fn, 0); const s = (Fx[k] + Fm[k] + Fz[k] + Fn[k]) * dt; if (s > d[k] * L * L) { const r = s > 0 ? (d[k] * L * L) / s : 0; Fx[k] *= r; Fm[k] *= r; Fz[k] *= r; Fn[k] *= r; } }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = i + j * N, ix = i ? Fx[k - 1] : 0, im = i < N - 1 ? Fm[k + 1] : 0, iz = j ? Fz[k - N] : 0, iN = j < N - 1 ? Fn[k + N] : 0, prima = d[k]; d[k] = Math.max(0, d[k] + (dt * (ix + im + iz + iN - Fx[k] - Fm[k] - Fz[k] - Fn[k])) / (L * L)); if (j > 2) d[k] = Math.max(0, d[k] - dt * 0.0022); const m = (prima + d[k]) / 2 + 0.006; vx[k] = (ix - im + Fx[k] - Fm[k]) / 2 / (m * L); vz[k] = (iz - iN + Fz[k] - Fn[k]) / 2 / (m * L); const v = Math.hypot(vx[k], vz[k]); schiuma[k] = Math.min(1, Math.max(schiuma[k] - dt * 0.7, d[k] > 0.002 ? Math.max(0, v - 0.35) * 1.6 + (d[k] - prima > 0.0012 ? 0.5 : 0) : 0)); }
  }; return S;
}
/** Il livello del mare durante un'onda: t da 0 a ONDA. */
export const livello = (n, t) => { const f = forza(n), u = t / ONDA; return u < 0 || u > 1 ? 0.004 * Math.sin(t) : f * Math.max(0, Math.sin(Math.min(1, u * 2.1) * Math.PI)) ** 0.8; };
export const spinta = (n, t) => { const u = t / ONDA; return u > 0.02 && u < 0.34 ? forza(n) * 0.2 : 0; };
export const nuova = () => ({ onda: 0, t: 0, fase: "costruisci", sabbia: 6, bagnato: 0, punti: 0, finita: false });
/** Un secchiello pieno, in metri cubi. */
export const SECCHIO = 0.00172;
export function passo(s, dt, fondoRe) { const ev = []; if (s.finita) return ev; s.t += dt; if (s.fase === "costruisci" && s.t >= PAUSA) { s.fase = "onda"; s.t = 0; s.onda++; s.bagnato = 0; ev.push("onda"); } else if (s.fase === "onda") { s.bagnato = fondoRe > 0.014 ? s.bagnato + dt : Math.max(0, s.bagnato - dt * 0.5); if (s.bagnato > 1.1) { s.finita = true; ev.push("fine"); } else if (s.t >= ONDA) { s.fase = "costruisci"; s.t = 0; s.punti++; s.sabbia = Math.min(9, s.sabbia + 2.5); ev.push("salvo"); } } return ev; }
export const voto = (n) => n >= 9 ? ["Architetti veri", "Nove onde. A quest’ora in spiaggia ci siete solo voi, il paguro e un bagnino incredulo."] : n >= 6 ? ["Fortezza", "I bastioni hanno fatto il loro mestiere: l’acqua ha girato al largo."] : n >= 3 ? ["Buone mura", "Ha retto finché ha potuto. Domani il fossato va più profondo."] : ["Sabbia asciutta", "Il mare ha vinto presto. Comincia dal muro davanti, poi le torri."];
