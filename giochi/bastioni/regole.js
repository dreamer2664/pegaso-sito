/* Una fortezza di legno, cannoni di latta e soldatini che cercano sempre il punto scoperto. Unità: moduli della maquette. */
const PI = Math.PI, A = 3.3;
/* bastioni: quali spigoli hanno la punta (0 = +x+z, poi in senso orario visto dall'alto) */
export const PROVE = [
  { nome: "La torre di prima", bastioni: [0, 0, 0, 0], cannoni: 4, assalto: 16, persa: true },
  { nome: "Una punta sola", bastioni: [1, 0, 0, 0], cannoni: 5, assalto: 14, lati: [0, 1] },
  { nome: "Due punte", bastioni: [1, 1, 0, 0], cannoni: 8, assalto: 20, lati: [0, 1, 2] },
  { nome: "Il castello", bastioni: [1, 1, 1, 1], cannoni: 11, assalto: 30 },
  { nome: "Il castello, di notte", bastioni: [1, 1, 1, 1], cannoni: 9, assalto: 34 },
];
export const RAGGIO = 7.6, APERTO = 0.3, GIRO = 0.95, SCALE = 3;
const gira = (q, x, z) => { const t = (q * PI) / 2; return [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)]; };
/** Il muro e le postazioni di una prova. */
export function fortezza(n) {
  const B = PROVE[n].bastioni, P = [], S = [], lato = []; for (let q = 0; q < 4; q++) { const pre = B[(q + 3) % 4], dopo = B[q]; const x0 = pre ? -A + 1.5 : -A, x1 = dopo ? A - 1.5 : A, m = (x0 + x1) / 2, posti = []; P.push(gira(q, x0, A)); lato.push(q); if (dopo) { P.push(gira(q, x1, A), gira(q, A - 1.25, A + 1.05), gira(q, A + 1.75, A + 1.75), gira(q, A + 1.05, A - 1.25)); lato.push(q, q, q + 0.5, q + 1); } posti.push([m, A, 0]); if (!dopo && !pre) posti.push([-A + 1, A, 0], [A - 1, A, 0]); if (pre) posti.push([-A + 1.38, A + 0.52, PI / 2 - 0.23]); if (dopo) posti.push([A - 1.38, A + 0.52, -PI / 2 + 0.23], [A + 0.35, A + 1.44, 0.2], [A + 1.44, A + 0.35, PI / 2 - 0.2]); for (const [x, z, a] of posti) { const [u, v] = gira(q, x, z); S.push({ i: S.length, x: u, z: v, a: a + (q * PI) / 2, lato: q }); } }
  /* i vertici girano: niente doppioni attaccati */ const V = P.filter((p, i) => { const o = P[(i + P.length - 1) % P.length]; return Math.hypot(p[0] - o[0], p[1] - o[1]) > 0.02; }); return { muro: V, posti: S };
}
const cx = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const taglia = (a, b, c, d) => cx(a, b, c) * cx(a, b, d) < 0 && cx(c, d, a) * cx(c, d, b) < 0;
export const libera = (V, a, b) => { for (let i = 0; i < V.length; i++) if (taglia(a, b, V[i], V[(i + 1) % V.length])) return false; return true; };
export const bocca = (p) => [p.x + Math.sin(p.a) * 0.22, p.z + Math.cos(p.a) * 0.22];
const diff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const batte = (V, c, p) => { const o = bocca(c.posto), d = Math.hypot(p[0] - o[0], p[1] - o[1]); return d < RAGGIO && d > 0.1 && Math.abs(diff(Math.atan2(p[0] - o[0], p[1] - o[1]), c.mira)) < APERTO && libera(V, o, p); };
/** Quanto arriva lontano un raggio prima di incontrare il muro. */
export function lungo(V, o, a) { let m = RAGGIO; const d = [Math.sin(a), Math.cos(a)]; for (let i = 0; i < V.length; i++) { const p = V[i], q = V[(i + 1) % V.length], ex = q[0] - p[0], ez = q[1] - p[1], det = d[0] * ez - d[1] * ex; if (Math.abs(det) < 1e-9) continue; const t = ((p[0] - o[0]) * ez - (p[1] - o[1]) * ex) / det, u = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / det; if (t > 0.05 && u >= 0 && u <= 1) m = Math.min(m, t); } return m; }
/** I punti ai piedi del muro. */
export function piedi(F) { const V = F.muro, l = []; let area = 0; V.forEach((p, i) => { const q = V[(i + 1) % V.length]; area += p[0] * q[1] - q[0] * p[1]; }); const s = area > 0 ? 1 : -1; V.forEach((p, i) => { const q = V[(i + 1) % V.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 0.42)), nx = (s * (q[1] - p[1])) / L, nz = (-s * (q[0] - p[0])) / L; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; l.push({ x: p[0] + (q[0] - p[0]) * t + nx * 0.3, z: p[1] + (q[1] - p[1]) * t + nz * 0.3, nx, nz, l: L / n, difeso: 0 }); } }); return l.filter((p) => libera(V, [p.x, p.z], [p.x + p.nx * 0.5, p.z + p.nz * 0.5])); }
const attivo = (n, p) => { const L = PROVE[n].lati; if (!L) return true; const a = ((Math.atan2(p.x, p.z) / (PI / 2)) % 4 + 4) % 4, q = Math.round(a) % 4; return L.includes(q); };
export const nuova = () => ({ prova: 0, punti: 0, tentativi: 0, abbattuti: 0, giri: [] });
export function comincia(s, n) { const F = fortezza(n); Object.assign(s, { prova: n, F, piedi: piedi(F).filter((p) => attivo(n, p)), cannoni: [], fase: "piano", soldati: [], scale: 0, t: 0, caduti: 0, finita: false, vinta: false }); copri(s); }
export function copri(s) { let c = 0; for (const p of s.piedi) { p.difeso = s.cannoni.filter((k) => batte(s.F.muro, k, [p.x, p.z])).length; if (p.difeso) c++; } s.coperto = c / s.piedi.length; return s.coperto; }
export const mira = (k, a) => { k.mira = k.posto.a + Math.max(-GIRO, Math.min(GIRO, diff(a, k.posto.a))); };
export function metti(s, i, a) { if (s.fase !== "piano" || s.cannoni.some((k) => k.posto.i === i) || s.cannoni.length >= PROVE[s.prova].cannoni) return null; const k = { posto: s.F.posti[i], mira: s.F.posti[i].a, pronto: 0, rinculo: 0 }; if (a !== undefined) mira(k, a); s.cannoni.push(k); copri(s); return k; }
export function togli(s, i) { s.cannoni = s.cannoni.filter((k) => k.posto.i !== i); copri(s); }
const dado = (seme) => { let s = (seme * 7919 + 13) % 2147483647; return () => ((s = (s * 48271) % 2147483647) / 2147483647); };
/** L'assalto: ognuno sceglie fra i punti meno difesi. */
export function assalto(s, seme = 5) { const c = dado(seme + s.prova * 13), n = PROVE[s.prova].assalto, V = s.F.muro, l = s.piedi.map((p) => ({ p, v: p.difeso * 1.0 + c() * 0.8 })).sort((a, b) => a.v - b.v), m = Math.max(5, Math.ceil(l.length * 0.38)); s.fase = "assalto"; s.t = 0; s.scale = 0; s.caduti = 0; s.soldati = Array.from({ length: n }, (_, i) => { const q = l[Math.floor(((i * 7) % n) / n * m)].p, a0 = Math.atan2(q.nx, q.nz); let a = a0; for (const d of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) if (libera(V, [q.x, q.z], [q.x + Math.sin(a0 + d) * 7, q.z + Math.cos(a0 + d) * 7])) { a = a0 + d; break; } const D = 6.2 + (i / n) * 7 + c() * 0.6, j = (c() - 0.5) * 0.16; return { i, x: q.x + Math.sin(a) * D, z: q.z + Math.cos(a) * D, tx: q.x + q.nz * j, tz: q.z - q.nx * j, vivo: true, sale: 0, su: false, a: a + PI, cade: 0, v: 0.62 + c() * 0.1, seme: c(), nx: q.nx, nz: q.nz }; }); }
/** eventi: sparo { k, a }, giu { q }, scala { q }, su { q }, fine. */
export function passo(s, dt) {
  const e = []; if (s.fase !== "assalto" || s.finita) return e; s.t += dt; const V = s.F.muro;
  for (const q of s.soldati) { if (!q.vivo) { q.cade += dt; continue; } if (q.su) continue; const dx = q.tx - q.x, dz = q.tz - q.z, d = Math.hypot(dx, dz); if (d > 0.05) { q.x += (dx / d) * Math.min(d, q.v * dt); q.z += (dz / d) * Math.min(d, q.v * dt); q.a = Math.atan2(dx, dz); } else { if (!q.sale) e.push({ che: "scala", q }); q.a = Math.atan2(-q.nx, -q.nz); q.sale += dt / 3.4; if (q.sale >= 1) { q.su = true; s.scale++; e.push({ che: "su", q }); } } }
  for (const k of s.cannoni) { k.pronto -= dt; k.rinculo = Math.max(0, k.rinculo - dt * 2.4); if (k.pronto > 0) continue; const o = bocca(k.posto), l = s.soldati.filter((q) => q.vivo && !q.su && batte(V, k, [q.x, q.z])); if (!l.length) continue; let best = null, m = -1; const cade = (a) => l.filter((q) => { const x = q.x - o[0], z = q.z - o[1], t = x * Math.sin(a) + z * Math.cos(a); return Math.abs(x * Math.cos(a) - z * Math.sin(a)) < 0.24 && t > 0; }); for (const q of l) { const a = Math.atan2(q.x - o[0], q.z - o[1]), n = cade(a).length + (q.sale > 0 ? 0.6 + q.sale : 0); if (n > m) { m = n; best = a; } } const giu = cade(best); k.pronto = 1.55; k.rinculo = 1; k.sparo = best; e.push({ che: "sparo", k, a: best }); for (const q of giu) { q.vivo = false; q.cade = 0; q.verso = best; s.caduti++; e.push({ che: "giu", q }); } }
  if (s.scale >= SCALE || s.soldati.every((q) => !q.vivo || q.su)) { s.finita = true; s.vinta = s.scale < SCALE; s.tentativi++; s.abbattuti += s.caduti; let p = 0; if (s.vinta) { p = s.caduti * 8 + (SCALE - s.scale) * 40 + (PROVE[s.prova].cannoni - s.cannoni.length) * 30; s.punti += p; } e.push({ che: "fine", vinta: s.vinta, p }); }
  return e;
}
/** Una buona sistemazione: aggiunge ogni volta il cannone che copre più muro scoperto. Serve al suggerimento e alle prove. */
export function consiglio(s) { let b = null, m = 0; for (const p of s.F.posti) { if (s.cannoni.some((k) => k.posto.i === p.i)) continue; for (let j = -4; j <= 4; j++) { const k = { posto: p, mira: p.a + (j / 4) * GIRO }; let v = 0; for (const q of s.piedi) if (batte(s.F.muro, k, [q.x, q.z])) v += q.difeso ? 0.12 : 1; if (v > m) { m = v; b = { i: p.i, a: k.mira }; } } } return b; }
export const voto = (s) => (s.tentativi <= 5 && s.punti > 1050 ? ["Architetto militare", "Nessun angolo morto. Nemmeno per i topi."] : s.punti > 850 ? ["Capomastro", "Il castello regge, e anche il modello."] : ["Garzone di bottega", "Hai imparato sbagliando. Con il legno costa meno."]);
