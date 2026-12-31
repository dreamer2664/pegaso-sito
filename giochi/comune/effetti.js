/* Effetti: particelle descritte a nodi, come in uno studio di effetti. Un effetto è un elenco di emettitori; ognuno dice quante particelle fa,
   dove nascono, come si muovono, come cambiano misura e colore, e che cosa nasce quando muoiono. Tutto in un solo disegno. */
import { mat, tinta } from "./lente.js?v=5f6f2d25";
const cas = (v) => (Array.isArray(v) && v.length === 2 && typeof v[0] === "number" ? v[0] + Math.random() * (v[1] - v[0]) : v);
const vett = (v) => (typeof v === "function" ? v() : v.map(cas));
/** Curva: numero, oppure [[t, valore], …] con t da 0 a 1. */
const curva = (c, t) => { if (typeof c === "number") return c; for (let i = 1; i < c.length; i++) if (t <= c[i][0]) { const [a, x] = c[i - 1], [b, y] = c[i], u = (t - a) / (b - a || 1); return x + (y - x) * u * u * (3 - 2 * u); } return c[c.length - 1][1]; };
export const FORME = `float cop(vec2 q, float f, float s) { float r = length(q); if (f < .5) return exp(-r * r * 5.) * smoothstep(1., .7, r); if (f < 1.5) { float a = atan(q.y, q.x + 1e-5); return smoothstep(1., .25, r + .16 * sin(a * 3. + s * 9.) + .11 * sin(a * 7. - s * 5.)) * (.55 + .45 * smoothstep(-.8, .8, q.y)); } if (f < 2.5) return smoothstep(1., .82, r); if (f < 3.5) return smoothstep(.16, .0, abs(r - .8)); if (f < 4.5) return smoothstep(1., .9, max(abs(q.x), abs(q.y))); return exp(-abs(q.x) * 7.) * smoothstep(1., .2, abs(q.y)); }`;
export const FORMA = { luce: 0, fumo: 1, disco: 2, anello: 3, quadro: 4, scia: 5 };
export function effetti(L, massimo = 1500) {
  const m = L.maglia({ p: [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], u: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 1, 2, 0, 2, 3] });
  /* vEx = (giro, allungo x, y, z) · vTin = colore e opacità · vTin2 = (forma, seme, quanto splende, -) */
  const PIEGA = `void piega(inout vec3 p, inout vec3 n, vec2 uv) { vec3 r = destra(), u = alto(); vec2 q = p.xy; if (dot(vEx.yzw, vEx.yzw) > 1e-8) { vec3 s = vEx.yzw; vec2 d = vec2(dot(s, r), dot(s, u)); float l = length(d); d = l > 1e-5 ? d / l : vec2(0., 1.); vec2 w = vec2(d.y, -d.x) * q.x + d * q.y; p = r * w.x + u * w.y; p += s * q.y / max(.0001, length(vec3(M_SCALA))); } else { float c = cos(vEx.x), t = sin(vEx.x); q = mat2(c, t, -t, c) * q; p = r * q.x + u * q.y; } n = normalize(cross(r, u)); }`;
  const SC = PIEGA.replace("length(vec3(M_SCALA))", "vTin2.w");
  const add = L.istanze(m, massimo), cop = L.istanze(m, massimo), P = [];
  const mA = { piega: SC, tipo: 2, viva: true, pelle: FORME + `void pelle(inout Pelle s) { float k = cop(vU * 2. - 1., vTin2.x, vTin2.y); s.em = vTin.rgb * vTin2.z * k * vTin.a; s.a = -1.; }` }, mC = { piega: SC, tipo: 2, viva: true, pelle: FORME + `void pelle(inout Pelle s) { vec2 q = vU * 2. - 1.; float k = cop(q, vTin2.x, vTin2.y); s.a = clamp(k * vTin.a, 0., 1.); s.n = normalize(s.n + vec3(q * .8, 0.)); s.c = vTin.rgb; s.em = vTin.rgb * vTin2.z * s.a; s.r = 1.; s.k = 0.; }` };
  const vivi = [];
  /** Lancia un effetto in un punto. dir: matrice 4×4 facoltativa che orienta velocità e posti. */
  function lancia(nodi, pos, o = {}) { const e = { nodi: (Array.isArray(nodi) ? nodi : [nodi]).map((n) => ({ n, resto: 0, fatti: 0 })), pos: [...pos], vel: o.vel || [0, 0, 0], scala: o.scala || 1, t: 0, forza: o.forza ?? 1, vivo: true, ferma() { e.vivo = false; } }; vivi.push(e); return e; }
  function nasce(n, e, u) { if (P.length >= massimo) return; const s = e.scala, p = vett(n.pos || [0, 0, 0]), v = vett(n.vel || [0, 0, 0]); const c = n.colore[Math.floor(Math.random() * n.colore.length)], g = n.sfuma ? tinta(n.sfuma) : null; P.push({ n, x: e.pos[0] + p[0] * s, y: e.pos[1] + p[1] * s, z: e.pos[2] + p[2] * s, vx: v[0] * s + e.vel[0] * (n.eredita || 0), vy: v[1] * s + e.vel[1] * (n.eredita || 0), vz: v[2] * s + e.vel[2] * (n.eredita || 0), t: 0, vita: cas(n.vita), r: cas(n.raggio) * s, c: tinta(c), g, giro: n.gira ? Math.random() * 6.28 : 0, vg: n.gira ? cas(n.gira) : 0, seme: Math.random(), s, scia: 0, f: e.forza }); }
  const api = {
    lancia, get quante() { return P.length; }, svuota() { P.length = 0; vivi.length = 0; },
    /** vento: [x, y, z]; terra: quota sotto la quale le particelle si posano o rimbalzano. */
    passo(dt, { vento = [0, 0, 0], terra } = {}) {
      dt = Math.min(dt, 0.05);
      for (const e of vivi) { e.t += dt; let ancora = false; for (const q of e.nodi) { const n = q.n, da = n.dopo || 0, per = n.per ?? 0; if (e.t < da) { ancora = true; continue; } if (n.raffica && !q.fatti) { q.fatti = 1; for (let i = 0; i < Math.round(cas(n.raffica) * e.forza); i++) nasce(n, e, i); } if (n.ritmo && (e.t < da + per || per === 0) && e.vivo) { ancora = true; q.resto += dt * n.ritmo * e.forza; while (q.resto >= 1) { q.resto--; nasce(n, e, 0); } } } if (!ancora) e.vivo = false; }
      for (let i = vivi.length; i--;) if (!vivi[i].vivo) vivi.splice(i, 1);
      for (let i = P.length; i--;) { const p = P[i], n = p.n; p.t += dt; if (p.t >= p.vita) { if (n.muore) lancia(n.muore, [p.x, p.y, p.z], { scala: p.s, vel: [p.vx, p.vy, p.vz] }); P[i] = P[P.length - 1]; P.pop(); continue; }
        const a = Math.exp(-(n.attrito || 0) * dt), ve = n.vento || 0; p.vx = p.vx * a + vento[0] * ve * dt; p.vy = p.vy * a + ((n.gravita || 0) + vento[1] * ve) * dt; p.vz = p.vz * a + vento[2] * ve * dt;
        if (n.turbo) { const q = p.seme * 40, w = n.turbo * dt; p.vx += Math.sin(p.y * 1.3 / p.s + p.t * 2.1 + q) * w; p.vy += Math.sin(p.z * 1.1 / p.s + p.t * 1.7 + q * 2) * w * 0.6; p.vz += Math.sin(p.x * 1.2 / p.s + p.t * 1.9 + q * 3) * w; }
        if (n.vortice) { const [cx, cz, f] = n.vortice; p.vx += -(p.z - cz) * f * dt; p.vz += (p.x - cx) * f * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.giro += p.vg * dt; if (terra !== undefined && p.y < terra) { p.y = terra; if (n.rimbalza) { p.vy = -p.vy * n.rimbalza; p.vx *= 0.7; p.vz *= 0.7; } else { p.vx = p.vy = p.vz = 0; } if (n.schizza && !p.sc) { p.sc = 1; lancia(n.schizza, [p.x, terra, p.z], { scala: p.s }); } }
        if (n.scia && (p.scia += dt) > n.scia.ogni) { p.scia = 0; nasce(n.scia, { pos: [p.x, p.y, p.z], scala: p.s, vel: [p.vx, p.vy, p.vz], forza: 1 }); } }
    },
    /** Le voci per L.disegna: prima il fumo, poi la luce. */
    voci() { let a = 0, c = 0; for (const p of P) { const n = p.n, t = p.t / p.vita, r = p.r * curva(n.misura ?? 1, t), al = curva(n.opaco ?? [[0, 1], [1, 0]], t) * p.f, luce = n.luce ?? 0, T = luce && !n.copre ? add : cop, i = luce && !n.copre ? a++ : c++; if (i >= massimo) continue; const M = [r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, p.x, p.y, p.z, 1], q = p.g ? p.c.map((x, k) => x + (p.g[k] - x) * t) : p.c, al2 = n.allunga || 0; T.metti(i, M, [q[0], q[1], q[2], al], [FORMA[n.forma || "luce"], p.seme, curva(luce, t) * (n.brilla ? 0.4 + 0.6 * Math.abs(Math.sin(p.t * 31 + p.seme * 60)) : 1), r], al2 ? [p.giro, p.vx * al2, p.vy * al2, p.vz * al2] : [p.giro, 0, 0, 0]); } add.fatto(Math.min(a, massimo)); cop.fatto(Math.min(c, massimo)); const o = []; if (cop.n) o.push(cop.voce(mC)); if (add.n) o.push(add.voce(mA)); return o; },
  };
  return api;
}
/** Direzioni sparse su una sfera (o una sua fetta), con velocità fra a e b. */
export const sfera_ = (a, b, su = 0) => () => { const u = Math.random() * 2 - 1, t = Math.random() * 6.283, r = Math.sqrt(1 - u * u), v = a + Math.random() * (b - a); return [r * Math.cos(t) * v, u * v + su, r * Math.sin(t) * v]; };
export const cono = (a, b, largo, dir = [0, 1, 0]) => () => { const v = a + Math.random() * (b - a); return dir.map((d) => d * v + (Math.random() - 0.5) * 2 * largo * v); };
/** Aloni di luce: lanterne, fari, fiaccole viste da lontano. A = aloni(L, quanti); a ogni fotogramma A.da([[x, y, z, raggio, [r, g, b], forza], …]) → voci. */
export function aloni(L, max = 40) {
  const m = L.maglia({ p: [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], u: [0, 0, 1, 0, 1, 1, 0, 1], i: [0, 1, 2, 0, 2, 3] }), I = L.istanze(m, max), M = { tipo: 2, viva: true, senzaOmbra: true, piega: "void piega(inout vec3 p, inout vec3 n, vec2 uv) { p = destra() * p.x + alto() * p.y; }", pelle: "void pelle(inout Pelle s) { float r = length(vU * 2. - 1.), k = exp(-r * r * 9.) + exp(-r * r * 70.) * 2.4; k *= smoothstep(1., .6, r); s.em = vTin.rgb * k * vTin.a; s.a = -1.; }" };
  return { da(l) { l = l.slice(0, max); l.forEach(([x, y, z, r, c, f = 1], i) => I.metti(i, [r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, x, y, z, 1], [...c, f])); I.fatto(l.length); return l.length ? [I.voce(M)] : []; } };
}
