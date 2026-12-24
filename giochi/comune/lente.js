/* Lente: il motore fotografico dei giochi. Oggetti veri scansionati, luce di studi veri (foto a 360°), ombre morbide, ombra di contatto, sfocato d'obiettivo.
   y in su, centimetri, x a destra, z verso chi guarda. Nessuna libreria. I materiali li prepara scripts/giochi/impacchetta.py. */
const PI = Math.PI;
/* ---------- matrici 4×4 per colonne ---------- */
export const mat = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  per(...l) { return l.reduce((a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }); },
  va: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  sc: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  /** Posa: posizione, rotazioni (y, x, z) e scala. */
  posa(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) { return mat.per(mat.va(x, y, z), mat.ry(ry), mat.rx(rx), mat.rz(rz), mat.sc(s)); },
  /** Ruota attorno a un perno. */
  perno(p, R) { return mat.per(mat.va(...p), R, mat.va(-p[0], -p[1], -p[2])); },
  punto: (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]],
  inversa(m) {
    const o = new Array(16), a = m, s = [a[0] * a[5] - a[4] * a[1], a[0] * a[6] - a[4] * a[2], a[0] * a[7] - a[4] * a[3], a[1] * a[6] - a[5] * a[2], a[1] * a[7] - a[5] * a[3], a[2] * a[7] - a[6] * a[3]], c = [a[8] * a[13] - a[12] * a[9], a[8] * a[14] - a[12] * a[10], a[8] * a[15] - a[12] * a[11], a[9] * a[14] - a[13] * a[10], a[9] * a[15] - a[13] * a[11], a[10] * a[15] - a[14] * a[11]], d = 1 / (s[0] * c[5] - s[1] * c[4] + s[2] * c[3] + s[3] * c[2] - s[4] * c[1] + s[5] * c[0]);
    o[0] = (a[5] * c[5] - a[6] * c[4] + a[7] * c[3]) * d; o[1] = (-a[1] * c[5] + a[2] * c[4] - a[3] * c[3]) * d; o[2] = (a[13] * s[5] - a[14] * s[4] + a[15] * s[3]) * d; o[3] = (-a[9] * s[5] + a[10] * s[4] - a[11] * s[3]) * d;
    o[4] = (-a[4] * c[5] + a[6] * c[2] - a[7] * c[1]) * d; o[5] = (a[0] * c[5] - a[2] * c[2] + a[3] * c[1]) * d; o[6] = (-a[12] * s[5] + a[14] * s[2] - a[15] * s[1]) * d; o[7] = (a[8] * s[5] - a[10] * s[2] + a[11] * s[1]) * d;
    o[8] = (a[4] * c[4] - a[5] * c[2] + a[7] * c[0]) * d; o[9] = (-a[0] * c[4] + a[1] * c[2] - a[3] * c[0]) * d; o[10] = (a[12] * s[4] - a[13] * s[2] + a[15] * s[0]) * d; o[11] = (-a[8] * s[4] + a[9] * s[2] - a[11] * s[0]) * d;
    o[12] = (-a[4] * c[3] + a[5] * c[1] - a[6] * c[0]) * d; o[13] = (a[0] * c[3] - a[1] * c[1] + a[2] * c[0]) * d; o[14] = (-a[12] * s[3] + a[13] * s[1] - a[14] * s[0]) * d; o[15] = (a[8] * s[3] - a[9] * s[1] + a[10] * s[0]) * d; return o;
  },
};
const nor3 = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function guarda(da, a, su = [0, 1, 0]) { const z = nor3([da[0] - a[0], da[1] - a[1], da[2] - a[2]]), x = nor3(vet(Math.abs(sca(su, z)) > 0.999 ? [0, 0, -1] : su, z)), y = vet(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -sca(x, da), -sca(y, da), -sca(z, da), 1]; }
const piatta = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
/** "#RRGGBB" → colore lineare. */
export const tinta = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

/* ---------- forme ---------- */
/** Una griglia di punti fn(s, t) → [x, y, z] con le normali calcolate. */
export function griglia(nx, ny, fn) {
  const p = [], n = [], u = [], i = [], e = 1e-3, w = nx + 1, c = (v) => Math.max(0, Math.min(1, v));
  for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) { const s = k / nx, t = j / ny; p.push(...fn(s, t)); u.push(s, t); const A = fn(c(s + e), t), B = fn(c(s - e), t), C = fn(s, c(t + e)), D = fn(s, c(t - e)); n.push(...nor3(vet([A[0] - B[0], A[1] - B[1], A[2] - B[2]], [C[0] - D[0], C[1] - D[1], C[2] - D[2]]))); if (k < nx && j < ny) { const q = j * w + k; i.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } }
  return { p, n, u, i };
}
export const piano = (w, h) => ({ p: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], u: [0, 1, 1, 1, 1, 0, 0, 0], i: [0, 1, 2, 0, 2, 3] });
export const sfera = (r = 1, seg = 64) => griglia(seg, seg / 2, (s, t) => { const a = (s - 0.5) * 2 * PI, b = t * PI; return [r * Math.sin(b) * Math.sin(a), r * -Math.cos(b), r * Math.sin(b) * Math.cos(a)]; });
/** Corpo tornito attorno a y: profilo [[raggio, y], …] dal basso. */
export const tornio = (pr, seg = 48) => griglia(seg, (pr.length - 1) * 4, (s, t) => { const q = t * (pr.length - 1), i = Math.min(pr.length - 2, Math.floor(q)), f = q - i, r = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * f, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * f, a = s * 2 * PI; return [r * Math.sin(a), y, r * Math.cos(a)]; });
/** Parallelepipedo con gli spigoli smussati di raggio r. uv sulla faccia davanti: 0…1. */
export function blocco(w, h, d, r = 0.1, seg = 4) {
  const p = [], n = [], u = [], i = [], L = [w, h, d]; r = Math.min(r, w / 2, h / 2, d / 2);
  for (const [ax, ay, az, s] of [[0, 1, 2, 1], [0, 1, 2, -1], [2, 1, 0, -1], [2, 1, 0, 1], [0, 2, 1, 1], [0, 2, 1, -1]]) {
    const gr = (l) => { const a = l / 2 - r, o = []; for (let k = 0; k <= seg; k++) o.push([-a, -Math.tan(((1 - k / seg) * PI) / 4)]); for (let k = 0; k <= seg; k++) o.push([a, Math.tan(((k / seg) * PI) / 4)]); return o; }, A = gr(L[ax]), B = gr(L[ay]), b = p.length / 3;
    for (const [cy, ty] of B) for (const [cx, tx] of A) { const q = [0, 0, 0]; q[ax] = tx; q[ay] = ty; q[az] = s; const m = nor3(q), o = [0, 0, 0]; o[ax] = cx + m[ax] * r; o[ay] = cy + m[ay] * r; o[az] = s * (L[az] / 2 - r) + m[az] * r; p.push(...o); n.push(...m); u.push(o[ax] / L[ax] * (az === 2 && s < 0 ? -1 : 1) + 0.5, 0.5 - o[ay] / L[ay]); }
    const N = A.length, dir = (ax === 0 && ay === 1) ? s : (ax === 2 ? -s : -s); for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const q = b + y * N + x; dir > 0 ? i.push(q, q + 1, q + N, q + 1, q + N + 1, q + N) : i.push(q, q + N, q + 1, q + 1, q + N, q + N + 1); }
  }
  return { p, n, u, i };
}
/** Tubo lungo una curva: punti [[x, y, z], …]. */
export function tubo(pt, r, seg = 10) {
  const p = [], n = [], u = [], i = []; let N = null;
  pt.forEach((q, k) => { const a = pt[Math.max(0, k - 1)], b = pt[Math.min(pt.length - 1, k + 1)], T = nor3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (!N) N = nor3(vet(T, Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const d = sca(N, T); N = nor3([N[0] - T[0] * d, N[1] - T[1] * d, N[2] - T[2] * d]); const B = vet(T, N), R = typeof r === "function" ? r(k / (pt.length - 1)) : r; for (let j = 0; j <= seg; j++) { const w = (j / seg) * 2 * PI, c = Math.cos(w), s = Math.sin(w), m = [0, 1, 2].map((x) => N[x] * c + B[x] * s); p.push(q[0] + m[0] * R, q[1] + m[1] * R, q[2] + m[2] * R); n.push(...m); u.push(j / seg, k / (pt.length - 1)); if (k < pt.length - 1 && j < seg) { const z = k * (seg + 1) + j; i.push(z, z + 1, z + seg + 1, z + 1, z + seg + 2, z + seg + 1); } } });
  return { p, n, u, i };
}

/** Più forme in una maglia sola: [[forma, matrice], …]. Cento lingotti, un solo disegno. */
export function unisci(l) {
  const p = [], n = [], u = [], i = []; for (const [f, M] of l) { const b = p.length / 3, m = M || mat.id(); for (let k = 0; k < f.p.length; k += 3) { p.push(...mat.punto(m, [f.p[k], f.p[k + 1], f.p[k + 2]])); const [x, y, z] = [f.n[k], f.n[k + 1], f.n[k + 2]]; n.push(...nor3([m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z])); } for (const v of f.u) u.push(v); for (const v of f.i) i.push(v + b); }
  return { p, n, u, i };
}
/** Quanto deve stare lontana la camera perché un rettangolo largo w e alto h entri nello schermo. */
export const distanza = (w, h, fov, asp) => Math.max(h, w / asp) / 2 / Math.tan((fov * PI) / 360);

/* ---------- ombreggiatori ---------- */
const TESTA = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
const VERT = (piega) => TESTA + `
layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; layout(location=2) in vec3 aN;
uniform vec3 uLo, uD; uniform mat4 uM, uVP; uniform float uT; uniform vec4 uQ; out vec3 vP, vN, vL; out vec2 vU;
${piega || "void piega(inout vec3 p, inout vec3 n, vec2 uv) {}"}
void main() { vec3 p = uLo + aP * uD, n = aN; piega(p, n, aU); vL = p; vec4 w = uM * vec4(p, 1.); vP = w.xyz; mat3 m = mat3(uM); vN = m * n / max(1e-6, dot(m[0], m[0])); vU = aU; gl_Position = uVP * w; }`;
const COMUNE = `
uniform sampler2D uEnv; uniform vec3 uSH[9]; uniform float uGiro, uAmb;
vec3 gira(vec3 d) { float c = cos(uGiro), s = sin(uGiro); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }
vec3 env(vec3 d, float r) { d = gira(d); return textureLod(uEnv, vec2(.5 + atan(d.x, -d.z) / 6.2831853, acos(clamp(d.y, -1., 1.)) / 3.14159265), r * 5.).rgb; }
vec3 diffusa(vec3 n) { n = gira(n); return max(vec3(0), uSH[0] * .282095 + uSH[1] * .488603 * n.y + uSH[2] * .488603 * n.z + uSH[3] * .488603 * n.x + uSH[4] * 1.092548 * n.x * n.y + uSH[5] * 1.092548 * n.y * n.z + uSH[6] * .315392 * (3. * n.z * n.z - 1.) + uSH[7] * 1.092548 * n.x * n.z + uSH[8] * .546274 * (n.x * n.x - n.y * n.y)); }
float grana(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;
const FRAG = (pelle) => TESTA + COMUNE + `
in vec3 vP, vN, vL; in vec2 vU; out vec4 o;
uniform vec3 uOcchio, uSole, uSoleC, uC, uEm; uniform float uR, uK, uA, uTipo, uT, uLuceR, uTaglia, uAO; uniform vec4 uQ; uniform vec4 uHa; uniform mat4 uOmbra, uSopra; uniform sampler2D uDt, uSt, uBt, uOm, uSo, uTx, uTx2;
struct Pelle { vec3 c; float r, k, ao; vec3 n; vec3 em; float a; float lacca; };
vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
mat3 trama(vec3 n) { vec3 a = dFdx(vP), b = dFdy(vP); vec2 u = dFdx(vU), v = dFdy(vU); vec3 p = cross(b, n), q = cross(n, a), T = p * u.x + q * v.x, B = p * u.y + q * v.y; float s = inversesqrt(max(1e-20, max(dot(T, T), dot(B, B)))); return mat3(T * s, B * s, n); }
${pelle || "void pelle(inout Pelle s) {}"}
const vec2 D[16] = vec2[](vec2(-.94,-.4),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,1.),vec2(-.81,.91),vec2(.2,.79),vec2(.14,-.14));
vec2 giro(int i, float n, float a) { float t = float(i) * 2.39996 + a; return vec2(cos(t), sin(t)) * sqrt((float(i) + .5) / n); }
float ombra(vec3 n) {
  vec3 p = (uOmbra * vec4(vP + n * uTaglia * .004, 1.)).xyz * .5 + .5; if (p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.) return 1.; float a = grana(gl_FragCoord.xy) * 6.283, z = 0., c = 0., k = uLuceR;
  for (int i = 0; i < 12; i++) { float d = textureLod(uOm, p.xy + giro(i, 12., a) * k, 0.).r; if (d < p.z - .002) { z += d; c++; } } if (c < .5) return 1.; float w = clamp((p.z - z / c) * 4. * k, .0009, k), s = 0.;
  float N = w > .02 ? 48. : w > .006 ? 28. : 16.; for (int i = 0; i < 48; i++) { if (float(i) >= N) break; s += step(p.z - .0015 - w * .5, textureLod(uOm, p.xy + giro(i, N, a) * w, 0.).r); } return s / N; } /* penombra larga, più campioni: niente puntini */
/* occlusione dal cielo: quanto c'è sopra, da vicino e da lontano */
float cielo(vec3 n) {
  vec3 p = (uSopra * vec4(vP + n * uTaglia * .01, 1.)).xyz * .5 + .5; if (p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.) return 1.; float a = grana(gl_FragCoord.xy + 17.) * 6.283, s = 0., t = 0.; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a));
  for (int i = 0; i < 16; i++) { vec2 q = D[i] * (i < 8 ? .025 : .11); float h = (p.z - textureLod(uSo, p.xy + R * q, 0.).r), d = length(q) * .5; s += smoothstep(0., d + .004, h) * (h > 0. ? d / (d + h * .6) : 0.); t++; } return 1. - s / t * .92; }
void main() {
  Pelle s; vec4 d = uHa.x > .5 ? texture(uDt, vU) : vec4(1); vec3 t = uHa.y > .5 ? texture(uSt, vU).rgb : vec3(1);
  s.c = lin(d.rgb) * uC; s.r = t.g * uR; s.k = t.b * uK; s.ao = uHa.y > .5 ? t.r : 1.; s.a = d.a * uA; s.em = uEm; s.lacca = 0.; vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; s.n = n;
  if (uHa.z > .5) { vec3 b = texture(uBt, vU).rgb * 2. - 1.; s.n = normalize(trama(n) * b); }
  pelle(s); if (uTipo > .5 && uTipo < 1.5 && s.a < .5) discard;
  if (uTipo > 1.5 && uTipo < 2.5 && s.a < 0.) { o = vec4(min(s.em, vec3(48.)), 0.); return; } /* sola luce: si somma e non copre */
  if (uTipo > 2.5) { float l = ombra(vec3(0, 1, 0)), c = cielo(vec3(0, 1, 0)); float b = 1. - mix(1., l, uSoleC.r) * mix(1., c, uAO); float q = smoothstep(1., .55, length(vL.xz) / (uTaglia * .98)); o = vec4(uC * 0., b * uA * q); return; }
  vec3 V = normalize(uOcchio - vP), N = s.n; float nv = clamp(dot(N, V), .001, 1.), r = clamp(s.r, .045, 1.); vec3 g1 = dFdx(N), g2 = dFdy(N); r = sqrt(min(1., r * r + min(.18, .5 * (dot(g1, g1) + dot(g2, g2))))); /* niente luccichii che tremano */
  vec3 F0 = mix(vec3(.04), s.c, s.k), A = s.c * (1. - s.k), L = uSole, H = normalize(L + V); float nl = clamp(dot(N, L), 0., 1.), nh = clamp(dot(N, H), 0., 1.), vh = clamp(dot(V, H), 0., 1.);
  float om = uTipo > 1.5 ? 1. : ombra(n), oc = uTipo > 1.5 ? 1. : mix(1., cielo(n), uAO), ao = min(s.ao, oc);
  vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; vec2 ab = vec2(-1.04, 1.04) * a4 + q.zw;
  vec3 Fe = F0 * ab.x + ab.y, Rf = reflect(-V, N); float so = clamp(pow(nv + ao, exp2(-16. * r - 1.)) - 1. + ao, 0., 1.); vec3 multi = ao + A * (1. - ao) * ao; /* la luce che rimbalza nelle pieghe prende il colore */
  vec3 amb = diffusa(N) * A * multi * uAmb, spe = env(Rf, r) * Fe * so * uAmb; float al = r * r, dd = nh * nh * (al * al - 1.) + 1., Dg = al * al / (3.14159 * dd * dd), k = al * .5 + .0001, G = .25 / mix(mix(1., nl, 1. - k) * mix(1., nv, 1. - k), 1., .0); vec3 F = F0 + (1. - F0) * pow(1. - vh, 5.);
  vec3 dir = (A / 3.14159 * (1. - F) + min(Dg, 40.) * G * F * 1.) * nl * om * uSoleC; vec3 c = amb + spe + dir + s.em;
  if (s.lacca > 0.) { float f = (.04 + .96 * pow(1. - clamp(dot(n, V), 0., 1.), 5.)) * s.lacca; vec3 Rl = reflect(-V, n); float lh = clamp(dot(n, H), 0., 1.); c = c * (1. - f) + f * (env(Rl, .04) * uAmb * so + pow(lh, 900.) * 40. * om * uSoleC * step(.001, nl)); }
  if (uTipo > 1.5) { float f = clamp(.04 + .96 * pow(1. - nv, 5.), 0., 1.), a = clamp(s.a + f, 0., 1.); o = vec4((amb + dir) * s.a + spe + s.em, a); } else o = vec4(min(c, vec3(48.)), 1.); }`;
const PIENO = TESTA + `out vec2 u; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); u = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const CIELO = TESTA + COMUNE + `in vec2 u; out vec4 o; uniform mat4 uInv; uniform vec3 uOcchio; uniform float uSfoca, uLuceC; void main() { vec4 p = uInv * vec4(u * 2. - 1., 1., 1.); o = vec4(env(normalize(p.xyz / p.w - uOcchio), uSfoca) * uLuceC, 1.); }`;
const SCENDI = TESTA + `in vec2 u; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; void main() { vec4 s = vec4(0); for (int i = 0; i < 4; i++) s += min(texture(uA, u + uPx * (vec2(i & 1, i >> 1) * 2. - 1.)), vec4(24.)); s += min(texture(uA, u), vec4(24.)) * 4.; o = s / 8.; }`;
const FINE = (fondo) => TESTA + `in vec2 u; out vec4 o; uniform sampler2D uA, uB1, uB2, uB3, uZ, uV, uFe; uniform float uFes, uGiri; uniform vec2 uPx; uniform vec4 uFuoco; uniform float uEsp, uAlone, uTono, uSat, uCon, uVig, uGrana, uT, uAsp, uPresso; uniform vec3 uF1, uF2; uniform vec4 uQ;
float grana(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float dist(vec2 p) { float z = textureLod(uZ, p, 0.).r; return uFuoco.z * uFuoco.w / (uFuoco.w - z * (uFuoco.w - uFuoco.z)); }
float cerchio(float d) { return clamp(abs(d - uFuoco.x) / d * uFuoco.y * (d < uFuoco.x ? uPresso : 1.), 0., 1.); }
/* legge un alone piccolo con una curva morbida: niente quadrati attorno alle luci */
vec4 tonda(sampler2D t, vec2 p) { vec2 s = vec2(textureSize(t, 0)), q = p * s - .5, f = fract(q); q -= f; vec2 f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (q - .5 + w1 / g0) / s, h1 = (q + 1.5 + w3 / g1) / s; return g0.y * (g0.x * texture(t, vec2(h0.x, h0.y)) + g1.x * texture(t, vec2(h1.x, h0.y))) + g1.y * (g0.x * texture(t, vec2(h0.x, h1.y)) + g1.x * texture(t, vec2(h1.x, h1.y))); }
${fondo || "vec3 fondo(vec2 p) { return mix(uF2, uF1, smoothstep(0., 1., 1. - length((p - vec2(.5, .55)) * vec2(min(uAsp, 1.4), 1.)) * 1.15)); }"}
vec3 film(vec3 x) { x *= mat3(.59719, .35458, .04823, .076, .90834, .01566, .0284, .13383, .83777); x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081); return clamp(x * mat3(1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602), 0., 1.); }
vec3 neutro(vec3 c) { float x = min(c.r, min(c.g, c.b)), f = x < .08 ? x - 6.25 * x * x : .04; c -= f; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = .24, n = 1. - d * d / (p + d - .76); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
/* le fessure, sfocate senza passare da un oggetto all'altro; le luci accese non si scuriscono */
float fessure(vec2 p) { vec2 e = 1. / vec2(textureSize(uFe, 0)); vec2 m = textureLod(uFe, p, 0.).rg; float s = 0., w = 0.; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 q = textureLod(uFe, p + (vec2(x, y) + .5) * e, 0.).rg; float k = max(.001, 1. - abs(q.g - m.g) / (m.g * .02)); s += q.r * k; w += k; } return s / w; }
void main() { vec4 c = texture(uA, u); float fe = uFes > 0. ? mix(1., fessure(u), uFes * (uFuoco.y > 0. ? 1. - smoothstep(.05, .35, cerchio(dist(u))) : 1.)) : 1.;
  if (uFuoco.y > 0.) { float z = dist(u), r0 = cerchio(z), a = grana(gl_FragCoord.xy) * 6.283, w = 1.; vec4 s = c; for (int i = 1; i < 30; i++) { if (float(i) >= uGiri) break; float r = sqrt(float(i) / uGiri), t = float(i) * 2.39996 + a; vec2 p = u + vec2(cos(t), sin(t)) * r * uPx * 22.; float d = textureLod(uV, p, 0.).r, q = cerchio(d); if (d > z) q = min(q, r0 * 1.2); float k = smoothstep(r - .12, r + .12, q); s += min(textureLod(uA, p, 0.), vec4(18.)) * k; w += k; } c = s / w; }
  float co = uFuoco.y > 0. ? cerchio(dist(u)) : 0.; vec4 b = (tonda(uB1, u) + tonda(uB2, u) * 1.2 + tonda(uB3, u) * 1.4) / 3.6; c.rgb = mix(c.rgb, b.rgb, uAlone); float vivo = smoothstep(.7, 2.2, max(c.r, max(c.g, c.b))); vec3 x = c.rgb * mix(mix(vec3(1.), pow(vec3(fe), vec3(1.) - .35 * c.rgb / (max(c.r, max(c.g, c.b)) + .001)), 1.), vec3(1.), vivo) * uEsp; x = uTono > .5 ? film(x * 1.7) : neutro(x); x = pow(max(x, 0.), vec3(1. / 2.2));
  vec3 f = fondo(u); x = x + f * (1. - clamp(c.a, 0., 1.)); float g = dot(x, vec3(.2126, .7152, .0722)); x = mix(vec3(g), x, uSat); x = mix(x, x * x * (3. - 2. * x), uCon); x *= 1. - uVig * dot((u - .5) * vec2(1., .9), (u - .5) * vec2(1., .9)) * 1.6; x += (grana(gl_FragCoord.xy + fract(uT) * 61.) - .5) * uGrana; o = vec4(x, co); }`;
/* distanze a mezza risoluzione, con i vicini allargati di un punto: i bordi nitidi non sporcano lo sfocato */
const VICINI = TESTA + `out vec4 o; uniform sampler2D uZ; uniform vec4 uFuoco; void main() { ivec2 p = ivec2(gl_FragCoord.xy) * 2, m = textureSize(uZ, 0) - 1; float z = 1.; for (int y = -1; y < 3; y++) for (int x = -1; x < 3; x++) z = min(z, texelFetch(uZ, clamp(p + ivec2(x, y), ivec2(0), m), 0).r); o = vec4(uFuoco.z * uFuoco.w / (uFuoco.w - z * (uFuoco.w - uFuoco.z))); }`;
/* ombra nelle fessure: a mezza risoluzione, dalla sola profondità. Rosso: luce che resta; verde: distanza, per non sporcare i bordi */
const FESSURE = TESTA + `in vec2 u; out vec4 o; uniform sampler2D uZ; uniform vec4 uFuoco, uProi; uniform float uRag;
float grana(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 pos(vec2 p) { float z = textureLod(uZ, p, 0.).r, d = uFuoco.z * uFuoco.w / (uFuoco.w - z * (uFuoco.w - uFuoco.z)); return vec3((p * 2. - 1. + uProi.zw) * d / uProi.xy, -d); }
void main() { if (textureLod(uZ, u, 0.).r > .99999) { o = vec4(1., 6e4, 0., 1.); return; } vec2 e = 1. / vec2(textureSize(uZ, 0)); vec3 p = pos(u), a = pos(u + vec2(e.x, 0.)) - p, b = p - pos(u - vec2(e.x, 0.)), c = pos(u + vec2(0., e.y)) - p, d = p - pos(u - vec2(0., e.y));
  vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); vec2 q = min(vec2(.12), uRag * uProi.xy * .5 / -p.z); float g = grana(gl_FragCoord.xy) * 6.283, s = 0., R = uRag * uRag;
  for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12., t = float(i) * 2.39996 + g; vec3 v = pos(u + vec2(cos(t), sin(t)) * r * q) - p; float l = dot(v, v), f = max(0., 1. - l / R); s += f * f * max(0., dot(v, n) / sqrt(l + 1e-6) - .12); }
  o = vec4(max(0., 1. - s / 12. * 2.6), -p.z, 0., 1.); }`;
/* ultimo passaggio: toglie la grana dallo sfocato e liscia i bordi a scalini */
const LISCIA = TESTA + `in vec2 u; out vec4 o; uniform sampler2D uA; uniform vec2 uPx; float L(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
void main() { vec4 m = texture(uA, u); vec3 a = texture(uA, u + uPx * vec2(-1., 1.)).rgb, b = texture(uA, u + uPx * vec2(1., 1.)).rgb, c = texture(uA, u + uPx * vec2(-1., -1.)).rgb, d = texture(uA, u + uPx * vec2(1., -1.)).rgb;
  float w = smoothstep(.04, .22, m.a); if (w > 0.) { vec4 s = vec4(m.rgb, 1.); for (int i = 0; i < 9; i++) { if (i == 4) continue; vec4 q = texture(uA, u + uPx * vec2(i % 3 - 1, i / 3 - 1)); float k = smoothstep(0., .22, q.a); s += vec4(q.rgb * k, k); } m.rgb = mix(m.rgb, s.rgb / s.a, w); }
  float lm = L(m.rgb), la = L(a), lb = L(b), lc = L(c), ld = L(d), lo = min(lm, min(min(la, lb), min(lc, ld))), hi = max(lm, max(max(la, lb), max(lc, ld))); if (hi - lo < max(.03, hi * .09)) { o = vec4(m.rgb, 1.); return; }
  vec2 v = vec2((lc + ld) - (la + lb), (la + lc) - (lb + ld)); /* lungo il bordo */  v = clamp(v / (min(abs(v.x), abs(v.y)) + max((la + lb + lc + ld) * .03, .008)), -8., 8.) * uPx;
  vec3 A = .5 * (texture(uA, u + v * -.166667).rgb + texture(uA, u + v * .166667).rgb), B = A * .5 + .25 * (texture(uA, u + v * -.5).rgb + texture(uA, u + v * .5).rgb); float l = L(B); o = vec4(l < lo || l > hi ? A : B, 1.); }`;

/** Apre la tela. opz: { luce: url del file .luce, dpr }. Lancia un errore se il dispositivo non ce la fa. */
export async function lente(tela, opz = {}) {
  const g = tela.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: !!opz.tieni }); if (!g) throw new Error("webgl2");
  const mezzo = g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"); g.getExtension("OES_texture_float_linear"); const ani = g.getExtension("EXT_texture_filter_anisotropic"); if (!mezzo) throw new Error("hdr");
  const camp = Math.min(4, g.getParameter(g.MAX_SAMPLES)), progs = new Map(); let W = 0, H = 0, fb = null, scala = 1, chiuso = false, liv = 0; try { [liv, scala] = JSON.parse(sessionStorage.getItem("pegaso-lente")) || [0, 1]; } catch (e) { /* si parte dal massimo */ } if (opz.piena) { liv = 0; scala = 1; }
  function prog(v, f) { const ch = v + "\u0000" + f; let p = progs.get(ch); if (p) return p; const q = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(q, o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error("lente: " + g.getShaderInfoLog(o)); } g.linkProgram(q); if (!g.getProgramParameter(q, g.LINK_STATUS) && !g.isContextLost()) throw new Error("lente: " + g.getProgramInfoLog(q)); p = { q, u: {} }; for (let i = 0, n = g.getProgramParameter(q, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(q, i), nome = a.name.replace("[0]", ""); p.u[nome] = { l: g.getUniformLocation(q, a.name), t: a.type }; } progs.set(ch, p); return p; }
  function dai(p, o) { for (const k in o) { const u = p.u[k], v = o[k]; if (!u) continue; switch (u.t) { case g.FLOAT: g.uniform1f(u.l, v); break; case g.FLOAT_VEC2: g.uniform2fv(u.l, v); break; case g.FLOAT_VEC3: g.uniform3fv(u.l, v); break; case g.FLOAT_VEC4: g.uniform4fv(u.l, v); break; case g.FLOAT_MAT4: g.uniformMatrix4fv(u.l, false, v); break; case g.SAMPLER_2D: g.uniform1i(u.l, v); break; } } }
  const attacca = (n, t) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, t); };

  /* ---- trame ---- */
  function trama(src, { rip = false, mip = true, liscia = true } = {}) { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + 15); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (!liscia) g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); const w = rip ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (ani) g.texParameterf(g.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
  function ritrama(t, src) { g.activeTexture(g.TEXTURE0 + 15); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); }
  async function foto(url, o) { const r = await fetch(url); if (!r.ok) throw new Error(url); const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), t = trama(b, o); t.w = b.width; t.h = b.height; b.close(); return t; }

  /* ---- maglie ---- */
  function maglia({ p, n, u, i }, vecchia) { const v = vecchia || { vao: g.createVertexArray(), b: [g.createBuffer(), g.createBuffer(), g.createBuffer(), g.createBuffer()] }, largo = p.length / 3 > 65535; g.bindVertexArray(v.vao); [[p, 3, 0], [u, 2, 1], [n, 3, 2]].forEach(([d, k, l], j) => { g.bindBuffer(g.ARRAY_BUFFER, v.b[j]); g.bufferData(g.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), vecchia ? g.DYNAMIC_DRAW : g.STATIC_DRAW); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 0, 0); }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, v.b[3]); g.bufferData(g.ELEMENT_ARRAY_BUFFER, largo ? new Uint32Array(i) : new Uint16Array(i), g.STATIC_DRAW); g.bindVertexArray(null); return Object.assign(v, { volta: (v.volta || 0) + 1, i0: 0, n: i.length, t: largo ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, lo: [0, 0, 0], d: [1, 1, 1] }); }
  /** Un oggetto scansionato: { parti: [{ nome, perno, maglia, mat }], di(nome), lo, hi }. */
  async function modello(url) {
    const r = await fetch(url); if (!r.ok) throw new Error(url); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), v0 = 4 + n, i0 = v0 + T.nv * 16, base = url.replace(/\.bin(\?.*)?$/, ""), coda = url.match(/\?.*$/)?.[0] || "";
    const vb = g.createBuffer(), ib = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(b, v0, T.nv * 16), g.STATIC_DRAW);
    const mats = await Promise.all(T.m.map(async (m, j) => { const [d, s, bb] = await Promise.all(["d", "s", "b"].map((c) => (m[c] ? foto(`${base}-${j}${c}.webp${coda}`, { rip: true }) : null))); return { nome: m.n, d, s, b: bb, c: m.c.slice(0, 3), a: m.a === 2 ? Math.min(m.c[3], 1) : 1, r: m.r, k: m.k, tipo: m.a }; }));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], parti = T.p.map((p) => { const vao = g.createVertexArray(), o = p.v[0] * 16; g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vb); for (const [l, k, t, nz, q] of [[0, 3, g.UNSIGNED_SHORT, true, 0], [1, 2, g.HALF_FLOAT, false, 8], [2, 3, g.BYTE, true, 12]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, t, nz, 16, o + q); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bindVertexArray(null); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], p.o[a] + p.lo[a]); hi[a] = Math.max(hi[a], p.o[a] + p.lo[a] + p.d[a]); } return { nome: p.n, perno: p.o, mat: mats[p.m], maglia: { vao, i0: p.i[0], n: p.i[1], t: p.i[2] === 4 ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, lo: p.lo, d: p.d } }; });
    g.bindVertexArray(null); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, i0), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, null);
    return { parti, lo, hi, mats, di: (x) => parti.filter((p) => p.nome.includes(x)) };
  }

  /* ---- luce ---- */
  async function luce(url) { const b = await (await fetch(url)).arrayBuffer(), n = new DataView(b).getUint32(0, true), T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), t = g.createTexture(); g.activeTexture(g.TEXTURE0 + 15); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 6, g.RGB9_E5, T.L, T.L / 2); let o = 4 + n, w = T.L; for (let l = 0; l < 6; l++) { const h = Math.max(l ? 2 : 1, w / 2); g.texSubImage2D(g.TEXTURE_2D, l, 0, 0, w, h, g.RGB, g.UNSIGNED_INT_5_9_9_9_REV, new Uint32Array(b.slice(o, o + w * h * 4))); o += w * h * 4; w /= 2; } g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return { t, sh: new Float32Array(T.sh.flat()), sole: T.sole }; }
  let L = opz.luce ? await luce(opz.luce) : null;

  /* ---- ombre ---- */
  const LO = 1024, mappa = () => { const t = g.createTexture(), f = g.createFramebuffer(); g.activeTexture(g.TEXTURE0 + 15); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, LO, LO); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); return { t, f }; }, omb = mappa(), sop = mappa();
  const OMBRA = TESTA + "out vec4 o; void main() { o = vec4(0); }", bianca = trama(new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1), { mip: false }), vuoto = g.createVertexArray();

  /* ---- quadri ---- */
  function bersaglio() {
    const w = Math.max(2, Math.round(tela.clientWidth * scala * Math.min(devicePixelRatio || 1, opz.dpr || 2))), h = Math.max(2, Math.round(tela.clientHeight * scala * Math.min(devicePixelRatio || 1, opz.dpr || 2))); if (w === W && h === H && fb) return; W = tela.width = w; H = tela.height = h;
    if (fb) { fb.via.forEach((f) => f()); } const via = [], tx = (iw, ih, f, fil) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + 15); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, f, iw, ih); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, fil); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, fil); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); via.push(() => g.deleteTexture(t)); return t; }, fr = () => { const f = g.createFramebuffer(); via.push(() => g.deleteFramebuffer(f)); g.bindFramebuffer(g.FRAMEBUFFER, f); return f; };
    const ms = fr(), rb = (f, at) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, camp, f, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, at, g.RENDERBUFFER, r); via.push(() => g.deleteRenderbuffer(r)); }; rb(g.RGBA16F, g.COLOR_ATTACHMENT0); rb(g.DEPTH_COMPONENT24, g.DEPTH_ATTACHMENT);
    const s = fr(), c = tx(w, h, g.RGBA16F, g.LINEAR), z = tx(w, h, g.DEPTH_COMPONENT24, g.NEAREST); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c, 0); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, z, 0);
    const fin = fr(), ldr = tx(w, h, g.RGBA8, g.LINEAR); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ldr, 0); const vf = fr(), vt = tx(Math.ceil(w / 2), Math.ceil(h / 2), g.R16F, g.NEAREST); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, vt, 0); const ff = fr(), ft = tx(Math.ceil(w / 2), Math.ceil(h / 2), g.RG16F, g.NEAREST); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ft, 0); const giu = [4, 12, 36].map((k) => { const f = fr(), iw = Math.max(2, Math.round(w / k)), ih = Math.max(2, Math.round(h / k)), t = tx(iw, ih, g.RGBA16F, g.LINEAR); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { f, t, w: iw, h: ih }; }); fb = { ms, s, c, z, giu, via, fin, ldr, vf, vt, ff, ft };
  }

  let cam = null, ultimo = null, ombre = null, avvio = 0; const tempi = [];
  /* l'entrata in scena e i colpi: la camera si avvicina all'inizio, scatta in avanti quando va bene, trema quando va male */
  let entrata = -1, colpi = [];
  function spinta() {
    const o = { z: 1, x: 0, y: 0, e: 1 }; if (opz.calmo?.() || globalThis.__foto || globalThis.__centro) return o; const ora = performance.now();
    if (entrata >= 0) { const q = Math.min(1, (ora - entrata) / 1500), r = (1 - q) ** 4; o.z -= 0.2 * r; o.e -= 0.55 * r; if (q >= 1) entrata = -1; }
    colpi = colpi.filter((c) => ora - c.t < 700); for (const c of colpi) { const q = (ora - c.t) / 700, s = Math.exp(-q * 5.5) * c.v; if (c.ok) { o.z += 0.055 * s * Math.min(1, q * 14); o.e += 0.28 * s * Math.min(1, q * 14); } else { o.x += Math.sin(q * 62) * 0.03 * s; o.y += Math.sin(q * 47 + 1) * 0.012 * s; o.e -= 0.22 * s; } }
    return o;
  }
  /** Un quadro. lista: [{ maglia, mat, M }] oppure [modello, matrice, { nomeParte: matrice }]. v: camera, luce, sfondo, pellicola. */
  function disegna(lista, v) {
    if (chiuso || g.isContextLost()) return; ultimo = [lista, v]; const t0 = performance.now(), fes = liv ? 0 : v.fessure ?? 0.88; bersaglio(); const pezzi = [];
    for (const e of lista) { if (!e) continue; if (Array.isArray(e)) { const [m, M = mat.id(), mosse = {}, sopra] = e; for (const p of m.parti) { const mo = mosse[p.nome] ?? mosse["*"]; if (mo === null) continue; const ma = typeof sopra === "function" ? sopra(p) : sopra; if (ma === null) continue; pezzi.push({ maglia: p.maglia, mat: ma ? { ...p.mat, ...ma } : p.mat, M: mat.per(M, mo ? mat.per(mat.va(...p.perno), mo) : mat.va(...p.perno)) }); } } else pezzi.push(e.M ? e : { ...e, M: mat.id() }); }
    if (globalThis.__centro && v.cam) v.cam.sposta = globalThis.__centro; /* per fotografare le copertine */ const { da = [0, 0, 60], a = [0, 0, 0], fov = 30, vicino = 1, lontano = 2000, sposta = [0, 0] } = v.cam || {}, urto = spinta(), f = (1 / Math.tan((fov * PI) / 360)) * urto.z, asp = W / H, k = asp < 1 && !v.cam?.fisso ? f * Math.max(asp, v.cam?.minimo || 0.62) / Math.max(asp, 0.01) * asp : f, ky = asp < 1 && !v.cam?.fisso ? k : f, P = [ky / asp, 0, 0, 0, 0, ky, 0, 0, sposta[0] + urto.x, sposta[1] + urto.y, -(lontano + vicino) / (lontano - vicino), -1, 0, 0, (-2 * lontano * vicino) / (lontano - vicino), 0], VP = mat.per(P, guarda(da, a, v.cam?.su)); cam = { VP, inv: mat.inversa(VP), da }; if (opz.tieni && !globalThis.__foto) return; /* nelle prove si disegna solo per le foto */
    const lu = v.luce || {}, giro = lu.giro || 0, cs = Math.cos(giro), sn = Math.sin(giro), so = nor3(lu.sole || [cs * L.sole[0] + sn * L.sole[2], Math.max(0.35, L.sole[1]), -sn * L.sole[0] + cs * L.sole[2]]), taglia = v.taglia || 60, ce = v.centro || a, OM = mat.per(piatta(taglia, 0.1, taglia * 6), guarda([ce[0] + so[0] * taglia * 3, ce[1] + so[1] * taglia * 3, ce[2] + so[2] * taglia * 3], ce)), SO = mat.per(piatta(taglia, 0.1, taglia * 6), guarda([ce[0], ce[1] + taglia * 3, ce[2]], ce));
    const T = v.t || 0, geo = (p, e, vp) => { dai(p, { uLo: e.maglia.lo, uD: e.maglia.d, uM: e.M, uVP: vp, uT: T, uQ: e.mat.q || [0, 0, 0, 0] }); g.bindVertexArray(e.maglia.vao); g.drawElements(g.TRIANGLES, e.maglia.n, e.maglia.t, e.maglia.i0); };
    g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.viewport(0, 0, LO, LO); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2);
    /* le ombre si ridisegnano solo se qualcosa che fa ombra si è mosso */
    const chi = v.senzaOmbre ? [] : pezzi.filter((e) => (e.mat.tipo || 0) < 2 && !e.mat.senzaOmbra), firma = [...so, ...ce, taglia]; let vive = false; for (const e of chi) { firma.push(e.maglia, e.maglia.volta || 0, ...e.M, ...(e.mat.q || [])); if (e.mat.viva || (e.mat.piega && e.mat.piega.includes("uT"))) vive = true; }
    if (vive || !ombre || ombre.length !== firma.length || firma.some((x, i) => x !== ombre[i])) { ombre = firma; for (const [m, vp] of [[omb, OM], [sop, SO]]) { g.bindFramebuffer(g.FRAMEBUFFER, m.f); g.clear(g.DEPTH_BUFFER_BIT); for (const e of chi) { const p = prog(VERT(e.mat.piega), OMBRA); g.useProgram(p.q); geo(p, e, vp); } } } g.disable(g.POLYGON_OFFSET_FILL);
    g.bindFramebuffer(g.FRAMEBUFFER, fb.ms); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); attacca(0, L.t); attacca(1, omb.t); attacca(2, sop.t);
    if (v.cielo) { const p = prog(PIENO, CIELO); g.useProgram(p.q); g.bindVertexArray(vuoto); g.disable(g.DEPTH_TEST); dai(p, { uEnv: 0, uSH: 0, uInv: cam.inv, uOcchio: da, uGiro: giro, uSfoca: v.cielo.sfoca ?? 0, uLuceC: v.cielo.f ?? 1 }); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); }
    const sole = (lu.forza ?? 2) , sc = (lu.colore || [1, 1, 1]).map((x) => x * sole), pr = (e) => { const m = e.mat, p = prog(VERT(m.piega), FRAG(m.pelle)); g.useProgram(p.q); attacca(3, m.d || bianca); attacca(4, m.s || bianca); attacca(5, m.b || bianca); attacca(6, m.tx || bianca); attacca(7, m.tx2 || bianca); if (p.u.uSH) g.uniform3fv(p.u.uSH.l, L.sh);
      dai(p, { uEnv: 0, uOm: 1, uSo: 2, uDt: 3, uSt: 4, uBt: 5, uTx: 6, uTx2: 7, uGiro: giro, uAmb: lu.amb ?? 1, uOcchio: da, uSole: so, uSoleC: m.tipo === 3 ? [lu.ombra ?? 0.5, 0, 0] : sc, uC: m.c || [1, 1, 1], uEm: m.em || [0, 0, 0], uR: m.r ?? 0.5, uK: m.k ?? 0, uA: m.a ?? 1, uTipo: m.tipo || 0, uLuceR: lu.larga ?? 0.02, uTaglia: taglia, uAO: lu.ao ?? 1, uHa: [m.d ? 1 : 0, m.s ? 1 : 0, m.b ? 1 : 0, 0], uOmbra: OM, uSopra: SO }); geo(p, e, VP); };
    for (const e of pezzi) if ((e.mat.tipo || 0) < 2) pr(e); g.enable(g.BLEND); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); for (const e of pezzi) if (e.mat.tipo === 3) pr(e); const prof = (e) => { const q = mat.punto(e.M, e.maglia.lo.map((x, i) => x + e.maglia.d[i] / 2)); return Math.hypot(q[0] - da[0], q[1] - da[1], q[2] - da[2]); }; for (const [, e] of pezzi.filter((e) => e.mat.tipo === 2).map((e) => [prof(e), e]).sort((x, y) => y[0] - x[0])) pr(e); g.depthMask(true); g.disable(g.BLEND); g.disable(g.DEPTH_TEST);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, fb.ms); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, fb.s); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT | (v.fuoco || fes ? g.DEPTH_BUFFER_BIT : 0), g.NEAREST); g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]);
    g.bindVertexArray(vuoto); let pw = W, ph = H, pt = fb.c; const s = prog(PIENO, SCENDI); g.useProgram(s.q); for (const q of fb.giu) { g.bindFramebuffer(g.FRAMEBUFFER, q.f); g.viewport(0, 0, q.w, q.h); attacca(8, pt); dai(s, { uA: 8, uPx: [1.2 / pw, 1.2 / ph] }); g.drawArrays(g.TRIANGLES, 0, 3); pw = q.w; ph = q.h; pt = q.t; }
    const fu = v.fuoco ? [v.fuoco.d ?? Math.hypot(da[0] - a[0], da[1] - a[1], da[2] - a[2]), v.fuoco.f ?? 3, vicino, lontano] : [0, 0, 1, 2]; if (v.fuoco) { const n = prog(PIENO, VICINI); g.bindFramebuffer(g.FRAMEBUFFER, fb.vf); g.viewport(0, 0, Math.ceil(W / 2), Math.ceil(H / 2)); g.useProgram(n.q); attacca(12, fb.z); dai(n, { uZ: 12, uFuoco: fu }); g.drawArrays(g.TRIANGLES, 0, 3); }
    if (fes) { const n = prog(PIENO, FESSURE); g.bindFramebuffer(g.FRAMEBUFFER, fb.ff); g.viewport(0, 0, Math.ceil(W / 2), Math.ceil(H / 2)); g.useProgram(n.q); attacca(12, fb.z); dai(n, { uZ: 12, uFuoco: [0, 0, vicino, lontano], uProi: [P[0], P[5], sposta[0], sposta[1]], uRag: taglia * (v.raggio ?? 0.07) }); g.drawArrays(g.TRIANGLES, 0, 3); }
    const e = prog(PIENO, FINE(v.fondoGL)), pe = v.pellicola || {}, sf = v.sfondo || ["#101010", "#000000"], hx = (c) => (typeof c === "string" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : c); g.bindFramebuffer(g.FRAMEBUFFER, fb.fin); g.viewport(0, 0, W, H); g.useProgram(e.q); attacca(8, fb.c); fb.giu.forEach((q, i) => attacca(9 + i, q.t)); attacca(12, fb.z); attacca(13, fb.vt); attacca(14, fb.ft); const du = Math.min(W, H) / 700;
    dai(e, { uA: 8, uB1: 9, uB2: 10, uB3: 11, uZ: 12, uPx: [du / W, du / H], uFuoco: fu, uPresso: v.fuoco?.presso ?? 1, uV: 13, uFe: 14, uFes: fes, uGiri: liv ? 16 : 30, uEsp: (pe.esp ?? 1) * urto.e, uAlone: pe.alone ?? 0.04, uTono: pe.film ? 1 : 0, uSat: pe.sat ?? 1, uCon: pe.con ?? 0, uVig: pe.vig ?? 0, uGrana: pe.grana ?? 0.012, uT: T, uAsp: asp, uF1: hx(sf[0]), uF2: hx(sf[1] || sf[0]), uQ: v.q || [0, 0, 0, 0] }); g.drawArrays(g.TRIANGLES, 0, 3); const li = prog(PIENO, LISCIA); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(li.q); attacca(8, fb.ldr); dai(li, { uA: 8, uPx: [1 / W, 1 / H] }); g.drawArrays(g.TRIANGLES, 0, 3);
    /* se il telefono fatica, si abbassa la risoluzione, non la fluidità */ if (++avvio < 20) return; tempi.push(t0); if (tempi.length > 45) { const m = (tempi[45] - tempi[0]) / 45; tempi.length = 0; if (!opz.piena && m > 20.5 && m < 200 && (!liv || scala > 0.5)) { if (!liv) liv = 1; else scala = Math.max(0.5, scala * 0.82); try { sessionStorage.setItem("pegaso-lente", JSON.stringify([liv, scala])); } catch (e) { /* pazienza */ } } }
  }
  const azzera = () => { tempi.length = 0; }; addEventListener("resize", azzera); document.addEventListener("visibilitychange", azzera);
  return {
    entra() { entrata = performance.now(); }, colpo(ok, v = 1) { colpi.push({ t: performance.now(), ok, v }); },
    g, disegna, modello, maglia, trama, ritrama, foto, async cambiaLuce(u) { L = await luce(u); }, get dim() { return [W, H]; },
    /** Punto del mondo → pixel CSS sulla tela [x, y, davanti]. */
    proietta(p) { const m = cam.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * tela.clientWidth, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * tela.clientHeight, w > 0]; },
    /** Pixel CSS → raggio { o, d }. */
    raggio(x, y) { const q = (z) => { const n = [(x / tela.clientWidth) * 2 - 1, 1 - (y / tela.clientHeight) * 2, z, 1], m = cam.inv, r = [0, 1, 2, 3].map((i) => m[i] * n[0] + m[4 + i] * n[1] + m[8 + i] * n[2] + m[12 + i]); return [r[0] / r[3], r[1] / r[3], r[2] / r[3]]; }, a = q(-1), b = q(1); return { o: a, d: nor3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) }; },
    /** Ridisegna l'ultimo quadro e lo copia su una tela 2D, per l'immagine da condividere. */
    scatta() { if (!ultimo || chiuso) return null; disegna(...ultimo); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(tela, 0, 0); return c; },
    chiudi() { chiuso = true; removeEventListener("resize", azzera); document.removeEventListener("visibilitychange", azzera); g.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
/** Il pavimento che raccoglie solo le ombre: l'oggetto sta davvero sul colore della pagina. */
export const OMBRE = { tipo: 3, r: 1, a: 0.85 };
/** Movimento morbido con un po' di molla: const x = molla(0); x.a = 5; x.passo(dt) → valore. */
export const molla = (v = 0, forza = 120, freno = 16) => ({ v, a: v, u: 0, passo(dt) { dt = Math.min(dt, 0.05); for (let i = 0; i < 4; i++) { this.u += ((this.a - this.v) * forza - this.u * freno) * dt / 4; this.v += this.u * dt / 4; } return this.v; }, ferma(x = this.a) { this.v = this.a = x; this.u = 0; } });
