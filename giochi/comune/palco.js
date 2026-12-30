/* Il palco: apre la tela, mette il cielo, fa entrare la compagnia, muove la macchina da presa e disegna ogni fotogramma.
   Un gioco scrive solo che cosa c'è in scena: P.scena = (dt, t, l) => { l.push(…); return { …vista } }. */
import { mat, OMBRE } from "./lente.js?v=89c256b4";
import { cielo, ORE } from "./cieli.js?v=89c256b4";
import { compagnia } from "./compagnia.js?v=89c256b4";
import { effetti } from "./effetti.js?v=89c256b4";
import { macchina, atto, testa } from "./regia.js?v=89c256b4";
import { leggi } from "./storia.js?v=89c256b4";
export { mat, OMBRE, cielo, ORE };
const unisciV = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? { ...o[k], ...b[k] } : b[k]; return o; };
/* Che cosa c'è fra due punti: si rileggono i triangoli già sulla scheda grafica, una volta sola per forma. Torna 1 se la strada è libera, altrimenti a che punto si interrompe. */
const lette = new WeakMap(), copie = new WeakMap();
function forma(g, m) {
  let c = lette.get(m); if (c && c.volta === (m.volta || 0)) return c; c = { volta: m.volta || 0, p: null }; lette.set(m, c); if (m.n > 400000) return c;
  const copia = (tipo, b) => { let d = copie.get(b); if (!d || d.volta !== c.volta) { d = { volta: c.volta, b: new Uint8Array(g.getBufferParameter(tipo, g.BUFFER_SIZE)) }; g.getBufferSubData(tipo, 0, d.b); copie.set(b, d); } return d.b.buffer; };
  g.bindVertexArray(m.vao); const A = (x) => g.getVertexAttrib(0, x), vb = A(g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), pa = A(g.VERTEX_ATTRIB_ARRAY_STRIDE), corto = A(g.VERTEX_ATTRIB_ARRAY_TYPE) === g.UNSIGNED_SHORT, of = g.getVertexAttribOffset(0, g.VERTEX_ATTRIB_ARRAY_POINTER), ib = g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING); if (!vb || !ib) { g.bindVertexArray(null); return c; }
  const I = m.t === g.UNSIGNED_INT ? new Uint32Array(copia(g.ELEMENT_ARRAY_BUFFER, ib), m.i0, m.n) : new Uint16Array(copia(g.ELEMENT_ARRAY_BUFFER, ib), m.i0, m.n); g.bindBuffer(g.ARRAY_BUFFER, vb); const V = copia(g.ARRAY_BUFFER, vb), B = corto ? 2 : 4, S = corto ? new Uint16Array(V) : new Float32Array(V, 0, V.byteLength >> 2), q = (pa || 3 * B) / B, o = of / B, f = corto ? 65535 : 1; g.bindVertexArray(null);
  const p = (c.p = new Float32Array(m.n * 3)), b = (c.b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let i = 0; i < m.n; i++) for (let e = 0; e < 3; e++) { const x = (S[I[i] * q + o + e] / f) * m.d[e] + m.lo[e]; p[i * 3 + e] = x; if (x < b[e]) b[e] = x; if (x > b[e + 3]) b[e + 3] = x; } return c;
}
function incontra(c, a, b, t) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let lo = 0, hi = t; for (let e = 0; e < 3; e++) { if (Math.abs(d[e]) < 1e-9) { if (a[e] < c.b[e] || a[e] > c.b[e + 3]) return t; continue; } const x = (c.b[e] - a[e]) / d[e], y = (c.b[e + 3] - a[e]) / d[e]; lo = Math.max(lo, Math.min(x, y)); hi = Math.min(hi, Math.max(x, y)); } if (lo > hi) return t;
  const p = c.p; for (let i = 0; i < p.length; i += 9) { const x = p[i], y = p[i + 1], z = p[i + 2], ux = p[i + 3] - x, uy = p[i + 4] - y, uz = p[i + 5] - z, vx = p[i + 6] - x, vy = p[i + 7] - y, vz = p[i + 8] - z, hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, k = ux * hx + uy * hy + uz * hz; if (k > -1e-12 && k < 1e-12) continue; const sx = a[0] - x, sy = a[1] - y, sz = a[2] - z, u = (sx * hx + sy * hy + sz * hz) / k; if (u < 0 || u > 1) continue; const wx = sy * uz - sz * uy, wy = sz * ux - sx * uz, wz = sx * uy - sy * ux, v = (d[0] * wx + d[1] * wy + d[2] * wz) / k; if (v < 0 || u + v > 1) continue; const s = (vx * wx + vy * wy + vz * wz) / k; if (s > 0 && s < t) t = s; } return t;
}
export function strada(g, lista, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), via = Math.min(0.6, 0.4 / (L || 1)), da = a.map((x, i) => x + (b[i] - x) * via); let t = 1; /* i primi 40 cm sono di chi parla: cappelli, cesti, mani */
  const prova = (m, M) => { const c = forma(g, m); if (!c.p) return; const W = mat.inversa(M); if (W) t = incontra(c, mat.punto(W, da), mat.punto(W, b), t); };
  const pezzo = (m, ma, M, tanti) => { if (!m?.vao || (ma?.tipo || 0) > 1 || tanti?.ossa) return; if (!tanti) return prova(m, M); if (!tanti.d) return; const l = (tanti.zone ? 16 : 6) * 4; for (let i = 0; i < Math.min(tanti.n, 600); i++) { const o = i * l, d = tanti.d; prova(m, mat.per(M, [d[o], d[o + 4], d[o + 8], 0, d[o + 1], d[o + 5], d[o + 9], 0, d[o + 2], d[o + 6], d[o + 10], 0, d[o + 3], d[o + 7], d[o + 11], 1])); } };
  for (const e of lista) { if (!e) continue; if (Array.isArray(e)) { const [m, M = mat.id(), mo = {}] = e; for (const p of m.parti || []) { const q = mo[p.nome] ?? mo["*"]; if (q !== null) pezzo(p.maglia, p.mat, mat.per(M, q ? mat.per(mat.va(...p.perno), q) : mat.va(...p.perno))); } } else pezzo(e.maglia, e.mat, e.M || mat.id(), e.tanti); } return t < 1 ? via + t * (1 - via) : 1;
}
/** ora: nome in ORE, descrizione per cielo() o un cielo già scritto { glsl, sole, q }; cast: opzioni di compagnia(); luce: file .luce al posto del cielo; vista: luci, nebbia, pellicola di base; prepara(P): costruisce le maglie una volta sola. */
export async function palco(k, { ora = "mattino", luce, cast = null, vista = {}, ombre = 2048, particelle = 700, prepara } = {}) {
  let P = k.L?.palco;
  if (!P) {
    const C = luce ? null : ora.glsl ? ora : cielo(typeof ora === "string" ? ORE[ora] : ora), L = k.L || (await k.lente({ luce: C || luce, ombre })); P = L.palco = { L, C, visti: new Set(), vista };
    [P.A] = await Promise.all([cast ? compagnia(k, cast) : null, prepara ? prepara(P, L) : null]); P.E = particelle ? effetti(L, particelle) : null;
  }
  const { L, A, E, C } = P; E?.svuota(); for (const p of P.gente || []) p.via(); P.gente = []; P.M = macchina({ da: [0, 2, 8], a: [0, 1, 0], fov: 40 }); P.scenario = []; P.M.gente = () => (P.gente || []).filter((p) => p.visibile && p.G); P.M.libera = (a, b) => { try { return strada(L.g, P.scenario, a, b); } catch (e) { return 1; } }; P.scena = () => ({}); P.dt = 1; P.fermo = 0; P.dopo = null; P.vento = [0, 0, 0]; P.terra = undefined; P.spingi = 0; P.vista = vista;
  P.entra = (ruolo, o) => { const p = A.entra(ruolo, o); P.gente.push(p); return p; };
  P.esce = (p) => { p.via(); P.gente = P.gente.filter((q) => q !== p); };
  /** Colpo sentito: si ferma tutto per un attimo e la macchina trema. */
  P.urto = (forza = 0.4, fermo = 0) => { P.M.trema(k.calmo ? 0 : forza); if (!k.calmo) P.fermo = Math.max(P.fermo, fermo); };
  Object.defineProperty(P, "dritto", { configurable: true, get: () => k.sala.clientWidth / k.sala.clientHeight < 0.9 }); Object.defineProperty(P, "asp", { configurable: true, get: () => k.sala.clientWidth / k.sala.clientHeight });
  /** Angolo di campo che tiene dentro una larghezza: su un telefono stretto l'angolo si apre. largo: gradi in orizzontale, alto: gradi in verticale. */
  P.campo = (largo, alto) => { const v = (2 * Math.atan(Math.tan((largo * Math.PI) / 360) / P.asp) * 180) / Math.PI; return Math.min(88, Math.max(alto, v)); };
  let tempo = 0;
  k.giro((dt0, t) => {
    let dt = dt0 * P.dt; if (P.fermo > 0) { P.fermo -= dt0; dt *= 0.04; } tempo += dt; const l = []; let v; try { v = P.scena(dt, tempo, l, dt0) || {}; } catch (e) { if (globalThis.__errore) globalThis.__errore(e); throw e; }
    P.scenario = l.slice(); if (A) { A.passo(dt); l.push(...A.lista()); } if (E) { E.passo(dt, { vento: P.vento, terra: P.terra }); if (E.quante) l.push(...E.voci()); }
    const c = P.M.passo(dt0, k.calmo), storia = k.sala.classList.contains("in-storia"), sp = P.spingi = P.spingi + ((storia ? 1 + Math.max(0, (+k.sala.dataset.quante || 0) - 1) * 0.32 : 0) - P.spingi) * (k.calmo ? 1 : Math.min(1, dt0 * 6)), W = unisciV({ t: tempo, taglia: 14, centro: c.a, cielo: C ? { glsl: C.glsl } : undefined, luce: { sole: C?.sole, forza: 3, amb: 1, ao: 0.85 }, pellicola: { film: true, esp: 1, alone: 0.05, vig: 0.24, grana: 0.012 } }, unisciV(P.vista, v));
    /* mentre si parla: una luce di taglio dietro chi parla lo stacca dal fondo, una morbida gli apre il viso, e la carta sa da che parte sta */
    if (storia && P.M.chi && c.da) { const h = testa(P.M.chi), f = c.a.map((x, i) => x - c.da[i]), l_ = Math.hypot(...f), o = Math.hypot(f[0], f[2]) || 1, d = h.map((x, i) => x - c.da[i]), z = Math.max(0.1, (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / l_), u = [f[0] / o, f[2] / o], R = [-u[1], u[0]], s = (W.luce.sole?.[0] || 0.4) * R[0] + (W.luce.sole?.[2] || 0) * R[1] > 0 ? 1 : -1, F = Math.min(1.5, 0.45 + 0.3 * (W.luce.forza ?? 3) + 0.3 * (W.luce.amb ?? 1)), co = (W.luce.forza ?? 3) > 1.6 ? [1.05, 0.96, 0.84] : [0.86, 0.95, 1.12]; if (v.chiaroscuro !== false) W.lumi = [{ p: [h[0] + u[0] * 0.75 + R[0] * 0.55 * s, h[1] + 0.5, h[2] + u[1] * 0.75 + R[1] * 0.55 * s], c: co.map((x) => x * F * 1.5), r: 1.9, m: 0.12 }, { p: [h[0] - u[0] * 1.1 - R[0] * 0.9 * s, h[1] + 0.35, h[2] - u[1] * 1.1 - R[1] * 0.9 * s], c: [F * 0.4, F * 0.38, F * 0.35], r: 2.4, m: 0.5 }, ...(W.lumi || [])];
      const x = Math.max(0, Math.min(1, 0.5 + (d[0] * R[0] + d[2] * R[1]) / (z * 2 * Math.tan((c.fov * Math.PI) / 360) * P.asp))); if (Math.abs(x - (P.parlaX ?? 9)) > 0.015) { P.parlaX = x; k.sala.style.setProperty("--parla", x.toFixed(3)); } }
    L.disegna(l, { ...W, cam: { vicino: 0.08, lontano: 600, fisso: true, ferma: true, ...c, fov: P.asp < 0.75 && c.fov < 46 ? c.fov * (1 + (0.75 - P.asp) * 0.55) : c.fov, sposta: [0, (P.dritto ? -0.2 : -0.1) * sp], ...(v.cam || {}) } }); P.dopo?.(dt0);
  });
  /** Una scena scritta in un copione (storia.js). nodo: quale; una: solo la prima volta. */
  P.recita = async (copione, nodo, { chi, fa = {}, una, importante, variabili, funzioni, stacco, salta, regia } = {}) => { if (una && P.visti.has(nodo)) return null; P.visti.add(nodo); const a = atto(k, copione, { chi, M: P.M, fa, importante, variabili, funzioni, stacco, salta, regia }); try { return await a.vai(nodo); } finally { a.chiudi(); } };
  return P;
}
/** Il titolo del gioco sopra la prima inquadratura. */
export function titolo(k, nome, sotto = "") { const e = document.createElement("div"); e.className = "titolo-palco"; e.innerHTML = "<b></b><span></span>"; e.firstChild.textContent = nome; e.lastChild.textContent = sotto; k.sala.append(e); return k.aspetta(k.calmo ? 900 : 2600).then(() => e.remove()); }
/** Il disegno del terreno sotto i piedi: un piano con la sua pelle. */
export const suolo = (L, lato, pelle, o = {}) => ({ maglia: L.maglia({ p: [-lato, 0, lato, lato, 0, lato, lato, 0, -lato, -lato, 0, -lato], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 1, 1, 1, 1, 0, 0, 0], i: [0, 1, 2, 0, 2, 3] }), mat: { pelle, r: 0.9, senzaOmbra: true, ...o } });
export { leggi };
