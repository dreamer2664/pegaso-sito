/* Quattro campane vere, cioè quattro pendoli: ognuna ha il suo tempo e una sola spinta non basta mai. */
export const CAMPANE = [{ nome: "La grande", T: 2.7, x: -1.39, r: 0.54, f: 164.8 }, { nome: "La seconda", T: 2.15, x: -0.23, r: 0.44, f: 220 }, { nome: "La terza", T: 1.75, x: 0.75, r: 0.36, f: 277.2 }, { nome: "La piccola", T: 1.45, x: 1.58, r: 0.29, f: 329.6 }];
export const SUONA = 0.42, MASSIMO = 0.92, SPINTA = 0.17, FRENO = 0.15;
export const SUONATE = [{ nome: "L’alba", quali: [0], tempo: 34, meta: 15 }, { nome: "Mezzogiorno", quali: [1, 3], tempo: 36, meta: 42 }, { nome: "La festa", quali: [0, 1, 2, 3], tempo: 50, meta: 120 }];
export const omega = (i) => (2 * Math.PI) / CAMPANE[i].T;
export const nuova = () => ({ punti: 0, tocchi: 0, buone: 0, tirate: 0, distesa: 0, q: -1, t: 0, finita: true, aiuta: 0, C: CAMPANE.map(() => ({ a: 0.02, w: 0, tesa: 0 })), fatti: [] });
export function comincia(s, q) { s.q = q; s.S = SUONATE[q]; s.t = 0; s.tocchi = 0; s.finita = false; s.aiuta = 0; for (const c of s.C) c.w *= 0.5; }
/** Quanto sta oscillando (radianti), qualunque sia l'istante. */
export const ampia = (s, i) => Math.hypot(s.C[i].a, s.C[i].w / omega(i));
/** Quanto è giusto tirare adesso: 1 quando la corda scende al massimo, -1 quando sale. */
export const giusto = (s, i) => { const A = ampia(s, i); return A < 0.05 ? 1 : s.C[i].w / omega(i) / A; };
/** Una tirata. Torna quanto era a tempo (-1…1), o null se quella corda adesso non si suona. */
export function tira(s, i) { if (s.finita || !s.S.quali.includes(i)) return null; const g = giusto(s, i), c = s.C[i]; s.tirate++; if (g > 0.55) s.buone++; c.w += SPINTA * omega(i); c.tesa = 1; const A = ampia(s, i); if (A > MASSIMO) { c.a *= MASSIMO / A; c.w *= MASSIMO / A; } return g; }
/** Un passo. Torna i rintocchi: [{ i, forza }] e la fine della suonata. */
export function passo(s, dt) {
  const ev = [];
  s.C.forEach((c, i) => { const o = omega(i), w0 = c.w; c.w += (-o * o * Math.sin(c.a) - FRENO * c.w) * dt; c.a += c.w * dt; c.tesa = Math.max(0, c.tesa - dt * 3); if (w0 * c.w < 0 && Math.abs(c.a) > SUONA && !s.finita) { s.tocchi++; s.punti += 10; ev.push({ che: "rintocco", i, forza: Math.abs(c.a) / MASSIMO }); } });
  if (s.finita) return ev;
  s.t += dt; if (s.aiuta > 0) { s.aiuta -= dt; for (const i of s.S.quali) { const c = s.C[i]; if (ampia(s, i) < 0.75) c.w += Math.sign(c.w || 1) * omega(i) * 0.16 * dt; } }
  if (s.q === 2 && s.S.quali.every((i) => ampia(s, i) > SUONA)) { s.distesa += dt; s.punti += dt * 12; }
  if (s.t >= s.S.tempo) { s.finita = true; s.fatti.push(s.tocchi); ev.push({ che: "fine" }); } return ev;
}
export const voto = (s) => (s.punti >= 2600 ? ["Tutta la città alla finestra", "Zi’ Mimì non ha detto niente. Da lui è un applauso."] : s.punti >= 1800 ? ["A distesa", "Giù hanno rimesso l’orologio con te."] : s.punti >= 900 ? ["Si sente fino al porto", "Le campane ci sono. Ogni tanto una prende fiato."] : ["Piano, che dormono", "La corda va tirata quando scende da sola: prima frena, dopo non serve."]);
