/* Attori: persone vere in tre dimensioni. Un file .att (scripts/giochi/modelli/vesti.py) porta corpi, abiti e movimenti ripresi dal vero;
   qui si recitano: dissolvenze fra le mosse, sguardi, battiti di ciglia, mani che afferrano. Metri, y in su, guardano verso +z. */
import { mat, tinta } from "./lente.js?v=07832f74";
const PI = Math.PI, RIGA = 18;
export const ZONE = { pelle: 0, labbra: 1, occhi: 2, capelli: 3, sopra: 4, sotto: 5, scarpe: 6, cinta: 7, testa: 8, ferro: 9, extra: 10, altro: 11 };
/** Di che cosa è fatto un abito. Il numero intero sceglie la stoffa, la parte decimale quanto è ruvida. */
export const STOFFA = { pelle: 0.5, tela: 1.86, lana: 2.95, cuoio: 3.5, lastra: 4.3, maglia: 5.42, capelli: 6.42, occhi: 7.05, righe: 8.86, quadri: 9.88, jeans: 10.9, seta: 11.36, vernice: 12.2, bronzo: 13.42, oro: 14.3, righelle: 15.86, manto: 16.62, barre: 17.8, scacchi: 18.8, losanghe: 19.8, fasce: 20.8, spaccato: 21.8 };
/** colore + stoffa → quattro numeri per la tabella. */
export const veste = (c, st = "tela") => [...(typeof c === "string" ? tinta(c) : c), STOFFA[st]];
const RUMORE = `float h1(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f *= f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/** La pelle, le stoffe, i metalli: tutto calcolato dal punto del vestito, senza immagini. vEx = (posa, sguardo x, sguardo y, seme + barba rasa). */
export const GENTE = `${RUMORE}
float AO; vec3 gX, gY; /* un rilievo in metri diventa una normale, senza immagini */
vec3 rilievo(vec3 n, float h) { vec3 a = cross(gY, n), b = cross(n, gX); float d = dot(gX, a); return normalize(abs(d) * n - sign(d) * (dFdx(h) * a + dFdy(h) * b)); }
/* gli spigoli visti di taglio sfuggono dai limiti: si tengono dentro */
void stoffa(inout Pelle s) {
  int st = int(vTin.a); float ru = fract(vTin.a), lon = length(fwidth(vR)), vicino = exp(-lon * 420.), nv = clamp(dot(s.n, normalize(uOcchio - vP)), 0., 1.), orlo = pow(1. - nv, 3.), g = n3(vR * 9. + vEx.w), a = .35 + .65 * AO; vec3 c = vTin.rgb; s.r = ru; s.ao = a;
  if (st == 0) { /* cartapesta dipinta: fondo a pennellate, guance di rosso, ombra bruna negli incavi, il segno scuro delle ciglia */
    vec2 q = vU; float d = step(.03, vR.z) * step(length(q), .3) * step(1.25, vR.y), ax = abs(q.x), pe = n3(vR * vec3(30., 58., 30.)) * .6 + n3(vR * vec3(85., 170., 85.)) * .4;
    c *= .87 + .26 * pe; vec2 gu = (vec2(ax, q.y) - vec2(.060, -.050)) / vec2(.027, .024), na = (q - vec2(0., -.045)) / .02; c = mix(c, c * vec3(1.1, .60, .52), d * (.46 * exp(-dot(gu, gu)) + .28 * exp(-dot(na, na))));
    float bo = -.0862 - .0016 * cos(ax * 95.) + .10 * ax * ax * 14., su = smoothstep(.0014, -.0014, q.y - bo - .0100 * (1. - pow(ax / .031, 1.7)) - .0020 * exp(-pow((ax - .0085) / .006, 2.)) + .002 * exp(-ax * ax / .00002)), gi = smoothstep(-.0014, .0014, q.y - bo + .0124 * sqrt(max(0., 1. - ax * ax / .00088))), la = su * gi * step(ax, .031) * step(.0, vR.z - .1) * step(1.25, vR.y);
    c = mix(c, mix(c * vec3(.78, .45, .39), vTin2.rgb, .14) * mix(1., .8, smoothstep(.001, .006, q.y - bo)), la * .66); c *= 1. - .5 * d * smoothstep(.0020, .0002, abs(q.y - bo)) * smoothstep(.034, .026, ax) * step(.1, vR.z);
    float bz = fract(vEx.w) * d * smoothstep(-.058, -.078, q.y - .75 * max(0., ax - .045)) * (1. - la); c = mix(c, c * vec3(.46, .44, .46), bz * .7);
    float pal = d * exp(-pow(length((q - vec2(sign(q.x) * .042, .004)) / vec2(.034, .030)), 5.)); c = mix(c, c * vec3(.80, .64, .58), pal * .24);
    float in_ = smoothstep(.22, .9, 1. - AO); c = mix(c, c * vec3(.50, .33, .25), in_ * .5); c = mix(c, vec3(.022, .013, .009), smoothstep(.16, .05, AO) * d);
    s.n = normalize(s.n + (vec3(n3(vR * 95.), n3(vR * 95. + 9.), n3(vR * 95. + 21.)) - .5) * .10 * vicino); s.r = .60 + .10 * pe - .06 * la; s.c = c; return; }
  if (st == 7) { /* occhi dipinti: bianco spento, iride piena, un tocco di bianco che segue lo sguardo */
    vec2 q = vU - vEx.yz; float r = length(q), ir = smoothstep(.455, .425, r), pu = smoothstep(.235, .20, r); vec3 bi = mix(vec3(.60, .53, .44), vec3(.42, .27, .21), smoothstep(.45, .95, abs(vU.x)) * .7), iri = c * mix(.75, 1.9, smoothstep(.12, -.36, q.y)) + .006;
    s.c = mix(bi, mix(iri, vec3(.007, .005, .004), pu), ir); s.c = mix(s.c, vec3(.012, .008, .006), smoothstep(.065, .02, abs(r - .43)) * .85); s.c = mix(s.c, vec3(.92, .88, .80), smoothstep(.085, .055, length(q - vec2(-.13, .16)))); s.c *= mix(.42, 1., smoothstep(.62, .06, vU.y)); s.r = .5; s.lacca = .10; s.ao = .8; return; }
  if (st == 6) { /* masse intagliate: la sgorbia segue la ciocca, il colore resta più chiaro sulle creste */
    float gr = vU.y * 3., k = floor(gr), e = abs(fract(gr) - .5) * 2., cr = (1. - e * e) * exp(-fwidth(gr) * 1.6), h0 = h1(vec3(k, 3., 1.)), si = step(.0001, abs(vU.x) + abs(vU.y)), pe = n3(vec3(vR.x, vR.y * .35, vR.z) * 130.); c = c * 1.08 + vec3(.010, .0075, .0055);
    s.c = c * mix(1., .80 + .26 * cr + .16 * h0, si) * (.80 + .4 * pe) * mix(vec3(.30, .25, .23), vec3(1.15), smoothstep(.22, .80, AO)); s.c += (c * .9 + .012) * si * smoothstep(.55, 1., cr) * smoothstep(.55, .95, AO) * .5 * step(.5, h0);
    s.n = rilievo(s.n, cr * .0011 * si * vicino); s.r = .56 + .12 * pe; s.ao = a; return; }
  if (st == 4 || st == 13 || st == 14) { float gr = n3(vR * vec3(40., 300., 40.)), ma = n3(vR * 14. + vEx.w); s.k = 1.; s.c = c * (.75 + .35 * ma); s.r = clamp(ru + .22 * (ma - .4) + .1 * (gr - .5) * vicino + (1. - AO) * .25, .12, .9); if (st == 13) { float ve = smoothstep(.45, .75, n3(vR * 7. + 4.) * .6 + (1. - AO) * .7); s.c = mix(s.c, vec3(.1, .27, .2), ve * .75); s.k = 1. - ve * .8; s.r = mix(s.r, .8, ve); } s.n = normalize(s.n + (vec3(n3(vR * 60.), n3(vR * 60. + 5.), n3(vR * 60. + 9.)) - .5) * .1); s.c *= .5 + .5 * AO; return; }
  if (st == 5) { vec2 p = vec2(vR.x + vR.z * .8, vR.y) * 150.; p.x += step(1., mod(p.y, 2.)) * .5; vec2 f = fract(p) - .5; float r = length(f), an = smoothstep(.16, .0, abs(r - .33)); float k = exp(-lon * 90.); s.k = 1.; s.c = c * mix(.6, .25 + .9 * an, k); s.r = mix(.55, ru, k); s.n = normalize(s.n + vec3(f.x, f.y, 0.) * k * 1.1 * an); return; }
  if (st == 16) { vec3 t = texture(uDt, vU).rgb; t *= t; float mx = max(t.r, max(t.g, t.b)), sa = (mx - min(t.r, min(t.g, t.b))) / (mx + .001), m = max(smoothstep(.28, .5, sa), smoothstep(.45, .62, vR.y) * smoothstep(1.4, 1.2, vR.z)); s.c = mix(t * 1.15, c * clamp(dot(t, vec3(.5, .35, .15)) / .135, .25, 1.9), m) * (.72 + .28 * vAo); s.r = .5 + .12 * n3(vR * 60.); s.c += c * orlo * .5; return; }
  float pg = 0.; if (vU.x > 4.) { /* pieghe intagliate come nella tela incollata: creste strette, valli larghe, il colore si consuma sulla cresta e si ferma nella valle */
    float fp = abs(sin(3.14159 * vU.x)), al = clamp(vU.y * .01, 0., .012), v_ = 1. - smoothstep(.25, .6, fwidth(vU.x)), hh = pow(1. - fp, 1.35); pg = smoothstep(.0004, .0045, al) * v_; s.n = rilievo(s.n, hh * al * 1.35 * v_); c *= 1. + pg * (.30 * smoothstep(.45, .95, hh) - .34 * smoothstep(.30, .0, hh)); }
  g = mix(.5, g, .55); c *= 1. + .10 * (n3(vR * vec3(70., 26., 70.)) - .5); /* il tratto del pennello */
  float tr = sin(vR.x * 2600. + vR.z * 1300.) * sin(vR.y * 2600.), te = vicino * exp(-lon * 900.); c *= .86 + .28 * g; c *= .5 + .5 * AO;
  if (st == 3 || st == 12) { float gr = n3(vR * 210.) * .6 + n3(vR * 90.) * .4; s.n = normalize(s.n + (vec3(n3(vR * 160.), n3(vR * 160. + 5.), n3(vR * 160. + 9.)) - .5) * (st == 3 ? .35 : .05) * vicino); s.r = clamp(ru + (gr - .5) * .3, .1, 1.); s.c = c * (.8 + .4 * gr); if (vZ == 6) { float su = smoothstep(.022, .017, vR.y); s.c = mix(s.c, vTin2.rgb * .5, su * step(vTin2.a, 15.9)); s.r = mix(s.r, .9, su); } return; }
  if (st == 8) c = mix(c, vTin2.rgb, smoothstep(.45, .55, abs(fract(vR.y * 17.) - .5) * 2.)); if (st == 15) c = mix(c, vTin2.rgb, smoothstep(.8, .86, abs(fract((vR.x + vR.z * step(.2, abs(vR.x))) * 34.) - .5) * 2.));
  if (st > 16) { vec2 q = vec2(vR.x + vR.z, vR.y); float m = st == 17 ? step(.5, fract(q.x * 3.1)) : st == 18 ? mod(floor(q.x * 5.6) + floor(q.y * 5.6), 2.) : st == 19 ? mod(floor((q.x * 1.5 + q.y) * 4.2) + floor((q.x * 1.5 - q.y) * 4.2), 2.) : st == 20 ? step(.5, fract(q.y * 3.6)) : step(0., vR.x + vR.z * .002); vec3 d = vTin2.rgb * (.86 + .28 * g) * (.5 + .5 * AO); c = mix(c, d, m); if (dot(vU, vU) > 0. && vU.x < 4.) c = mix(c, vec3(.62, .40, .10) * (.6 + .5 * AO), step(.482, abs(vU.y - .5)) + step(.485, abs(vU.x - .5))); }
  if (st == 9) { float qx = smoothstep(.4, .5, abs(fract((vR.x + vR.z * .5) * 15.) - .5) * 2.), qy = smoothstep(.4, .5, abs(fract(vR.y * 15.) - .5) * 2.); c = mix(c, vTin2.rgb, (qx + qy) * .5); }
  if (st == 2) { float mg = sin(vR.y * 700.) * .5 + .5; c *= .8 + .3 * mix(.5, mg * (.6 + .4 * sin((vR.x + vR.z) * 900.)), te); s.n = normalize(s.n + (vec3(n3(vR * 130.), n3(vR * 130. + 5.), n3(vR * 130. + 9.)) - .5) * .5 * vicino); }
  else if (st == 10) { float di = sin((vR.x + vR.y + vR.z) * 1900.); c *= .85 + .3 * n3(vR * vec3(70., 8., 70.)) + .12 * di * te; c = mix(c, c * 1.5 + .02, smoothstep(.55, .8, g) * .15); }
  else if (st == 11) { s.c = c; s.r = ru + .1 * g; s.c += c * orlo * 1.2; return; }
  else c *= 1. + .1 * tr * te;
  s.r = ru; s.c = c + (c * .7 + .02) * orlo * .7; s.n = normalize(s.n + (vec3(n3(vR * 26.), n3(vR * 26. + 5.), n3(vR * 26. + 9.)) - .5) * .16);
}
void pelle(inout Pelle s) { AO = clamp(vAo, 0., 1.); gX = dFdx(vP); gY = dFdy(vP); vec3 V = normalize(uOcchio - vP); float q = dot(s.n, V); if (q < .06) s.n = normalize(s.n + V * (.06 - q)); stoffa(s); q = dot(s.n, V); if (q < .08) s.n = normalize(s.n + V * (.08 - q)); }`;
/* ---------- quaternioni [x, y, z, w] ---------- */
export const qua = {
  per: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  asse(x, y, z, a) { const s = Math.sin(a / 2), l = Math.hypot(x, y, z) || 1; return [x / l * s, y / l * s, z / l * s, Math.cos(a / 2)]; },
  gira(q, v) { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; },
  inv: (q) => [-q[0], -q[1], -q[2], q[3]],
  fra(a, b) { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], w = Math.hypot(...a) * Math.hypot(...b) + a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return qua.uno([...c, w]); },
  uno(q) { const l = Math.hypot(...q) || 1; return q.map((v) => v / l); },
  misto(a, b, t) { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; return qua.uno(a.map((v, i) => v * (1 - t) + b[i] * s * t)); },
};
const nor = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, men = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], pie = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* una direzione come giro e alzo, e la rotazione che la fa senza piegare di lato */ const giroAlto = (v) => [Math.atan2(v[0], v[2]), Math.asin(Math.max(-1, Math.min(1, v[1])))], volta = (g, a) => qua.per(qua.asse(0, 1, 0, g), qua.asse(1, 0, 0, -a));
const BASE = { pelle: veste("#d6a184", "pelle"), labbra: veste("#a8564a", "pelle"), occhi: veste("#5a3a20", "occhi"), capelli: veste("#2c1c12", "capelli"), sopra: veste("#d8d2c2"), sotto: veste("#3a4150"), scarpe: veste("#3a261a", "cuoio"), cinta: veste("#4a2c18", "cuoio"), testa: veste("#5b5348", "lana"), ferro: veste("#a8acb2", "lastra"), extra: veste("#7a2a22"), altro: veste("#c9b98e") };
const NZ = Object.keys(ZONE);
/* la testa un poco più piccola del vero corpo di partenza: proporzioni da figura intagliata, non da pupazzo */
const MT = 0.9, TESTA = { testa: MT, mandibola: MT, palpebra_s: MT, palpebra_d: MT, "+testa": MT };

/** Scarica un file, e se è compresso (.attz) lo apre. */
export async function scarica(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status + " " + url); const b = await r.arrayBuffer(), u = new Uint8Array(b, 0, 2); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : b; }
/** Apre gli attori. url: un file .att, oppure una funzione nome → indirizzo per il guardaroba sparso (materiali/gente): in quel caso
    capi = "u:testa,occhi,tunica;d:testa,…" e mosse = "cammina,parla" dicono che cosa scaricare. quanti: persone al massimo. */
export async function attori(L, url, quanti = 24, { capi = "", mosse = "" } = {}) {
  const g = L.g, sparso = typeof url === "function", parti = {}, clip = {}, testa = (b) => { const n = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), 4 + n]; };
  const tampone = (tipo, d) => { const x = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(tipo, x); g.bufferData(tipo, d, g.STATIC_DRAW); g.bindBuffer(tipo, null); return x; };
  const pezzo = (n, vb, ib, i0, ni, ub, lo, d) => { const vao = g.createVertexArray(), id = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, vb); for (const [l, k, t, nz, o, int] of [[0, 3, g.UNSIGNED_SHORT, true, 0], [5, 2, g.UNSIGNED_BYTE, false, 6], [1, 2, g.HALF_FLOAT, false, 8], [2, 3, g.BYTE, true, 12], [3, 4, g.UNSIGNED_BYTE, false, 16, 1], [4, 4, g.UNSIGNED_BYTE, true, 20]]) { g.enableVertexAttribArray(l); int ? g.vertexAttribIPointer(l, k, t, 24, o) : g.vertexAttribPointer(l, k, t, nz, 24, o); } g.bindBuffer(g.ARRAY_BUFFER, id); g.enableVertexAttribArray(6); g.vertexAttribPointer(6, 1, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(6, 1); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bindVertexArray(null); parti[n] = { id, chi: [], volta: 0, maglia: { vao, i0: i0 * ub, n: ni, t: ub === 4 ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, lo, d } }; };
  let T;
  if (sparso) T = testa(await scarica(url("base")))[0];
  else { const b = await scarica(url), [H, v0] = testa(b); T = H; const i0 = v0 + T.nv * 24, c0 = i0 + Math.ceil(T.ni * T.ib / 4) * 4, vb = tampone(g.ARRAY_BUFFER, new Uint8Array(b, v0, T.nv * 24)), ib = tampone(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, i0, T.ni * T.ib)), d = new Int16Array(b, c0); for (const p of T.parti) pezzo(p.n, vb, ib, p.i[0], p.i[1], T.ib, T.lo, T.d); for (const c of T.clip) clip[c.n] = { ...c, d }; }
  /** Altri abiti e altre mosse, anche a gioco cominciato. */
  const carica = (capi, mosse) => Promise.all([...capi.split(";").filter(Boolean).flatMap((x) => { const [k, l] = x.split(":"); return l.split(",").map(async (n) => { if (parti[k + "/" + n]) return; parti[k + "/" + n] = { chi: [] }; const b = await scarica(url(k + "_" + n)), [h, o] = testa(b); pezzo(k + "/" + n, tampone(g.ARRAY_BUFFER, new Uint8Array(b, o, h.nv * 24)), tampone(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, o + h.nv * 24, h.ni * 2)), 0, h.ni, 2, h.lo, h.d); }); }), ...mosse.split(",").filter((n) => n && !clip[n]).map(async (n) => { const b = await scarica(url("m_" + n)), [h, o] = testa(b); clip[n] = { ...h, o: 0, d: new Int16Array(b, o) }; })]);
  if (sparso) await carica(capi, mosse);
  const NO = T.ossa.length, ZB = NO * 4, RC = T.riga || 120, OS = Object.fromEntries(T.ossa.map(([n], i) => [n, i])), PA = T.ossa.map((o) => o[1]);
  /* le ossa: una riga per persona viva, poi le pose già cotte per la folla */
  const cotte = {}; let righe = quanti, spazio = quanti + 8, ossa = L.tabella(NO * 3, spazio), riserva = []; const per = L.tabella(RIGA, quanti), P = new Float32Array(quanti * RIGA * 4), B = new Float32Array(quanti * NO * 12); let gente = [], mosso = 0;
  /** Una posa: quaternioni locali e posizione del bacino, al tempo t della mossa. */
  function posa(n, t, o) { const c = clip[n]; if (!c) throw new Error("mossa: " + n); let f = t * 30; f = c.g ? ((f % c.f) + c.f) % c.f : Math.max(0, Math.min(c.f - 1.001, f)); const i = Math.floor(f), j = c.g ? (i + 1) % c.f : Math.min(c.f - 1, i + 1), w = f - i, dati = c.d, a = c.o / 2 + i * RC, z = c.o / 2 + j * RC; for (let k = 0; k < NO * 4; k += 4) { let s = 0, l = 0; for (let e = 0; e < 4; e++) s += dati[a + k + e] * dati[z + k + e]; s = s < 0 ? -1 : 1; for (let e = 0; e < 4; e++) { const v = dati[a + k + e] * (1 - w) + dati[z + k + e] * w * s; o.q[k + e] = v; l += v * v; } l = Math.sqrt(l) || 1; for (let e = 0; e < 4; e++) o.q[k + e] /= l; } for (let e = 0; e < 3; e++) o.p[e] = (dati[a + ZB + e] * (1 - w) + dati[z + ZB + e] * w) / 8000; return o; }
  const vuota = () => ({ q: new Float32Array(NO * 4), p: [0, 0, 0] }), A1 = vuota(), A2 = vuota();
  /** Dalla posa alle matrici delle ossa, scritte in `out` da `off`. G riceve rotazione e posto di ogni osso. */
  function monta(po, J, G, out, off, mis) {
    for (let i = 0; i < NO; i++) { const l = [po.q[i * 4], po.q[i * 4 + 1], po.q[i * 4 + 2], po.q[i * 4 + 3]], a = PA[i], z = G[i]; if (a < 0) { z.q = l; z.p = [0, 0, 0]; z.s = 1; } else { const p = G[a]; z.q = qua.per(p.q, l); const m = mis?.[T.ossa[i][0]] || 1; z.s = m; z.p = T.ossa[i][0] === "bacino" ? [...po.p] : pie(p.p, qua.gira(p.q, men(J[i], J[a]).map((v) => v * (mis?.["+" + T.ossa[a][0]] || 1)))); } }
    scrivi(J, G, out, off);
  }
  function scrivi(J, G, out, off) { for (let i = 0; i < NO; i++) { const [x, y, z, w] = G[i].q, s = G[i].s, j = J[i], p = G[i].p, o = off + i * 12, r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; for (let k = 0; k < 3; k++) { const a = r[k * 3] * s, b2 = r[k * 3 + 1] * s, c = r[k * 3 + 2] * s; out[o + k * 4] = a; out[o + k * 4 + 1] = b2; out[o + k * 4 + 2] = c; out[o + k * 4 + 3] = p[k] - (a * j[0] + b2 * j[1] + c * j[2]); } } }
  const SU = new Set(); { const r = OS.schiena ?? OS.torace; for (let i = r; i < NO; i++) if (i === r || SU.has(PA[i])) SU.add(i); }
  const nuovoG = () => Array.from({ length: NO }, () => ({ q: [0, 0, 0, 1], p: [0, 0, 0], s: 1 }));
  /** Cuoce una mossa per la folla: restituisce [prima riga, quante]. */
  function cuoci(k, n) { const ch = k + n; if (cotte[ch]) return cotte[ch]; const c = clip[n], r = [righe, c.f, c.g, c.v], d = new Float32Array(c.f * NO * 12), G = nuovoG(); for (let f = 0; f < c.f; f++) monta(posa(n, f / 30, A1), T.J[k], G, d, f * NO * 12); righe += c.f; riserva.push([r[0], c.f, d]); if (righe > spazio) { spazio = righe + 160; g.deleteTexture(ossa); ossa = L.tabella(NO * 3, spazio); for (const [y, h, e] of riserva) L.aggiorna(ossa, NO * 3, h, e, y); for (const p of Object.values(parti)) if (p.tanti) p.tanti.ossa = ossa; } else L.aggiorna(ossa, NO * 3, c.f, d, r[0]); return (cotte[ch] = r); }
  const iscrivi = (p, si) => { for (const n of p.indosso) { const q = parti[p.k + "/" + n]; if (!q) throw new Error("abito: " + p.k + "/" + n); q.chi = q.chi.filter((x) => x !== p.riga); if (si) q.chi.push(p.riga); q.volta = -1; } };
  const A = {
    clip, parti, gente, ossa: OS, immagini: {}, J: T.J, cuoci, carica,
    /** k: "u" uomo, "d" donna. indosso: nomi dei pezzi. colori: { zona: veste(…) }. opz: { folla: true } per chi sta sullo sfondo; seme, barba (0…1, rasa);
        fattezze, da −1 a 1: naso, mascella, mento, guance, pancia, spalle, occhi. */
    persona(k, indosso, colori = {}, opz = {}) {
      const usate = new Set(gente.map((p) => p.riga)); let riga = 0; while (usate.has(riga)) riga++; if (riga >= quanti) throw new Error("troppa gente");
      const J = T.J[k], p = { k, riga, indosso: [...indosso], x: 0, y: 0, z: 0, ry: 0, s: 1, seme: opz.seme ?? Math.random() * 9, barba: opz.barba || 0, fattezze: opz.fattezze || {}, visibile: true, G: nuovoG(), po: vuota(), strati: [], mis: { ...TESTA, ...(opz.misure || {}) }, aggiunte: {}, mani: {}, bocca: 0, _bo: 0, ciglia: 1 + Math.random() * 3, occhio: [0, 0], _oc: [0, 0], folla: !!opz.folla, t: Math.random() * 3, vel: 1, colori: { ...BASE, ...colori }, M: null,
        /** Cambia mossa sfumando. opz: { sfuma, vel, da, poi, sopra } — sopra: solo dalla vita in su. */
        usa(n, o = {}) { if (p.folla) { p.mossa = cuoci(k, n); p.vel = o.vel ?? 1; if (o.da !== undefined) p.t = o.da; return p; } const canale = o.sopra ? "sopra" : "tutto", ul = p.strati.filter((s) => s.canale === canale).at(-1); if (ul && ul.n === n && !ul.via && !o.capo) { ul.vel = o.vel ?? 1; return p; } p.strati.push({ n, t: o.da ?? (clip[n].g ? Math.random() * clip[n].f / 30 : 0), vel: o.vel ?? 1, w: ul || o.sopra ? 0 : 1, su: 1 / Math.max(0.01, o.sfuma ?? 0.28), canale, poi: o.poi, fine: o.fine ?? clip[n].f / 30 }); return p; },
        smetti() { for (const s of p.strati) if (s.canale === "sopra") s.via = true; return p; },
        get dove() { const s = p.strati.filter((q) => q.canale === "tutto").at(-1); return s ? s.t : 0; },
        colora(c) { Object.assign(p.colori, c); tinge(p); return p; }, vesti(l) { iscrivi(p, false); p.indosso = [...l]; iscrivi(p, true); return p; },
        via() { iscrivi(p, false); gente = A.gente = gente.filter((q) => q !== p); },
        matrice() { return p.M || mat.per(mat.va(p.x, p.y, p.z), mat.ry(p.ry), mat.sc(p.s)); },
        /** La matrice di un osso nel mondo: per attaccarci spade, cesti, cappelli. */
        osso(n) { const z = p.G[OS[n]], [x, y, zz, w] = z.q, m = [1 - 2 * (y * y + zz * zz), 2 * (x * y + zz * w), 2 * (x * zz - y * w), 0, 2 * (x * y - zz * w), 1 - 2 * (x * x + zz * zz), 2 * (y * zz + x * w), 0, 2 * (x * zz + y * w), 2 * (y * zz - x * w), 1 - 2 * (x * x + y * y), 0, ...z.p, 1]; return mat.per(p.matrice(), m); },
        /** Guarda un punto del mondo (o null). */
        guarda(q) { p.mira = q; return p; }, parla(v) { p.parlando = v; return p; },
        /** Chiude il pugno: l "s" o "d", u 0…1. `palmo(l)` è il punto dove passa ciò che si impugna. */
        pugno(l, u = 1) { const a = (l === "s" ? -0.95 : 0.95) * u; if (!u) { delete p.aggiunte["dita_" + l]; delete p.aggiunte["pollice_" + l]; } else { p.aggiunte["dita_" + l] = [0, 0, Math.sin(a), Math.cos(a)]; p.aggiunte["pollice_" + l] = [0, 0, Math.sin(a * 0.35), Math.cos(a * 0.35)]; } return p; }, palmo(l) { const m = p.osso("mano_" + l), q = [l === "s" ? -0.012 : 0.012, -0.105, 0.012]; return [0, 1, 2].map((i) => m[12 + i] + m[i] * q[0] + m[4 + i] * q[1] + m[8 + i] * q[2]); },
        /** Porta una mano ("s" o "d") su un punto del mondo. peso 0…1; gomito: verso dove piega. */
        mano(l, q, peso = 1, gomito) { if (!q || !peso) delete p.mani[l]; else p.mani[l] = { q, peso, gomito }; return p; } };
      tinge(p); gente.push(p); A.gente = gente; iscrivi(p, true); return p;
    },
    passo(dt) {
      dt = Math.min(dt, 0.1);
      for (const p of gente) {
        if (p.folla) { if (p.mossa) { p.t += dt * p.vel; const f = p.t * 30, n = p.mossa[1]; P[p.riga * RIGA * 4 + 12] = p.mossa[0] + (p.mossa[2] ? Math.floor(((f % n) + n) % n) : Math.min(n - 1, Math.floor(f))); } mette(p); continue; }
        const J = T.J[p.k]; /* le mosse, una sull’altra */
        let primo = true; for (const s of p.strati) { s.t += dt * s.vel; s.w = Math.max(0, Math.min(1, s.w + (s.via ? -1 : 1) * dt * s.su)); const c = clip[s.n]; if (!c.g && s.t >= s.fine && !s.finita) { s.finita = true; if (s.canale === "sopra") s.via = true; if (s.poi) { const f = s.poi; typeof f === "string" ? setTimeout(() => 0) || (s.dopo = f) : f(p); } } }
        for (const s of [...p.strati]) if (s.dopo) { const n = s.dopo; s.dopo = null; p.usa(n, { sfuma: 0.3 }); }
        const base = p.strati.filter((s) => s.canale === "tutto"), k = base.findLastIndex((s) => s.w >= 1); p.strati = [...(k > 0 ? base.slice(k) : base), ...p.strati.filter((s) => s.canale === "sopra" && !(s.via && s.w <= 0))];
        for (const s of p.strati) { const w = s.w * s.w * (3 - 2 * s.w); if (primo) { posa(s.n, s.t, p.po); primo = false; continue; } if (w <= 0) continue; posa(s.n, s.t, A2); for (let i = 0; i < NO; i++) { if (s.canale === "sopra" && !SU.has(i)) continue; const ww = s.canale === "sopra" && i === 2 ? w * 0.5 : w; let d = 0, l = 0; for (let e = 0; e < 4; e++) d += p.po.q[i * 4 + e] * A2.q[i * 4 + e]; d = d < 0 ? -1 : 1; for (let e = 0; e < 4; e++) { const v = p.po.q[i * 4 + e] * (1 - ww) + A2.q[i * 4 + e] * ww * d; p.po.q[i * 4 + e] = v; l += v * v; } l = Math.sqrt(l) || 1; for (let e = 0; e < 4; e++) p.po.q[i * 4 + e] /= l; } if (s.canale === "tutto") for (let e = 0; e < 3; e++) p.po.p[e] = p.po.p[e] * (1 - w) + A2.p[e] * w; }
        if (primo) for (let i = 0; i < NO; i++) { p.po.q.set([0, 0, 0, 1], i * 4); p.po.p = [...J[OS.bacino]]; }
        const sc = T.J.u ? J[OS.coscia_s][1] / T.J.u[OS.coscia_s][1] : 1; if (sc !== 1) p.po.p = p.po.p.map((v, i) => (i === 1 ? v * sc : v * sc));
        for (const n in p.aggiunte) { const i = OS[n] * 4, q = qua.per([p.po.q[i], p.po.q[i + 1], p.po.q[i + 2], p.po.q[i + 3]], p.aggiunte[n]); p.po.q.set(q, i); }
        /* bocca e palpebre */
        p.ciglia -= dt; if (p.ciglia < -0.16) p.ciglia = 1.4 + Math.random() * 3.6; const chiude = p.occhichiusi ? 1 : p.ciglia < 0 ? Math.sin(Math.min(1, -p.ciglia / 0.16) * PI) : 0, vo = p.parlando ? 0.015 + 0.085 * Math.abs(Math.sin(p.t * 9.1) * Math.sin(p.t * 5.3 + 1) + 0.25 * Math.sin(p.t * 15)) : p.bocca; p.t += dt; p._bo += (vo - p._bo) * Math.min(1, dt * 18); if (OS.mandibola !== undefined) p.po.q.set(qua.asse(1, 0, 0, p._bo), OS.mandibola * 4); const pa = qua.asse(1, 0, 0, Math.min(0.72, (p.palpebre ?? 0.1) + chiude * 0.72)); if (OS.palpebra_s !== undefined) { p.po.q.set(pa, OS.palpebra_s * 4); p.po.q.set(pa, OS.palpebra_d * 4); }
        monta(p.po, J, p.G, B, p.riga * NO * 12, p.mis); let rifai = false;
        /* lo sguardo: prima gli occhi, poi la testa */
        const W = p.matrice(), iW = mat.inversa(W); let vg = [0, 0]; if (p.mira) { const q = mat.punto(iW, p.mira), te = p.G[OS.testa], oc = pie(te.p, qua.gira(te.q, men(T.occhi[p.k][0], J[OS.testa]).map((v, i) => (i ? v : 0)))), d = nor(men(q, oc)), f = qua.gira(te.q, [0, 0, 1]); { /* si gira e si alza come un collo vero: prima intorno, poi su o giù, mai di traverso, e non oltre la spalla */ p._gu = (p._gu || 0) + ((d[2] > -0.45 ? 0.72 : 0) - (p._gu || 0)) * Math.min(1, dt * 4); const [yd, bd] = giroAlto(d), [yf, bf] = giroAlto(f), tieni = (v, l) => Math.max(-l, Math.min(l, v)), mira = qua.misto([0, 0, 0, 1], qua.per(volta(tieni(yd, 1.35), tieni(bd, 0.6)), qua.inv(volta(tieni(yf, 1.5), tieni(bf, 1)))), p._gu); ruota(p, OS.testa, qua.misto([0, 0, 0, 1], mira, 0.75), J); ruota(p, OS.collo ?? OS.collo2, qua.misto([0, 0, 0, 1], mira, 0.3), J, true); rifai = true; const l2 = qua.gira(qua.inv(p.G[OS.testa].q), d); if (l2[2] > 0) vg = [l2[0] * 0.8, l2[1] * 0.8]; } } else p._gu = (p._gu || 0) * Math.exp(-dt * 4);
        for (let e = 0; e < 2; e++) p._oc[e] += (Math.max(-0.34, Math.min(0.34, vg[e] + p.occhio[e])) - p._oc[e]) * Math.min(1, dt * 14);
        for (const l in p.mani) { afferra(p, l, mat.punto(iW, p.mani[l].q), p.mani[l], J); rifai = true; }
        if (rifai) scrivi(J, p.G, B, p.riga * NO * 12); P[p.riga * RIGA * 4 + 12] = p.riga; P[p.riga * RIGA * 4 + 13] = p._oc[0]; P[p.riga * RIGA * 4 + 14] = p._oc[1]; mette(p);
      }
      if (gente.length) { L.aggiorna(per, RIGA, quanti, P); if (gente.some((p) => !p.folla)) L.aggiorna(ossa, NO * 3, quanti, B); } mosso++;
    },
    /** Le voci da dare a L.disegna. lumi: altro codice GLSL dopo la stoffa. */
    lista(poi = "") { const o = []; for (const n in parti) { const q = parti[n]; if (!q.chi.length) continue; const vis = q.chi.filter((r) => gente.find((p) => p.riga === r)?.visibile); if (!vis.length) continue; const fi = vis.join(); if (q.fi !== fi || q.volta < 0) { g.bindBuffer(g.ARRAY_BUFFER, q.id); g.bufferData(g.ARRAY_BUFFER, new Float32Array(vis), g.DYNAMIC_DRAW); q.fi = fi; q.volta = 1; } q.tanti = { per, ossa, n: vis.length, volta: mosso }; o.push({ unlato: !/c_|barbone|gonna|tunica|cotta|sorco|corazza|pteru|chioma/.test(n), maglia: q.maglia, mat: { pelle: poi ? GENTE + poi : GENTE, r: 0.8, d: A.immagini[n.slice(2)] }, M: mat.id(), tanti: q.tanti }); } return o; },
  };
  function ruota(p, i, q, J, solo) { const G = p.G, c = G[i].p, figli = [i]; for (let k = i + 1; k < NO; k++) if (figli.includes(PA[k])) figli.push(k); for (const k of figli) { G[k].p = pie(c, qua.gira(q, men(G[k].p, c))); G[k].q = qua.uno(qua.per(q, G[k].q)); } }
  /** Due ossa e una mano: la soluzione è una sola, si calcola. */
  function afferra(p, l, q, o, J) { const a = OS["braccio_" + l], b2 = OS["avambraccio_" + l], c = OS["mano_" + l], G = p.G, A0 = G[a].p, L1 = Math.hypot(...men(G[b2].p, A0)), L2 = Math.hypot(...men(G[c].p, G[b2].p)); let v = men(q, A0), d = Math.hypot(...v); const m = (L1 + L2) * 0.998; if (d > m) { v = v.map((x) => x * m / d); d = m; } d = Math.max(d, Math.abs(L1 - L2) + 0.01); const n = nor(v); let po = o.gomito || [l === "s" ? 0.5 : -0.5, -0.8, -0.35]; po = nor(men(po, n.map((x) => x * punto(po, n)))); const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), go = pie(A0, pie(n.map((x) => x * L1 * ca), po.map((x) => x * L1 * sa))), w = o.peso; ruota(p, a, qua.misto([0, 0, 0, 1], qua.fra(men(G[b2].p, A0), men(go, A0)), w), J); ruota(p, b2, qua.misto([0, 0, 0, 1], qua.fra(men(G[c].p, G[b2].p), men(pie(A0, v), G[b2].p)), w), J); }
  function mette(p) { const M = p.matrice(), o = p.riga * RIGA * 4; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) P[o + r * 4 + k] = M[k * 4 + r]; }
  function tinge(p) { const o = p.riga * RIGA * 4; NZ.forEach((z, i) => P.set(p.colori[z], o + 16 + i * 4)); P[o + 15] = Math.floor(p.seme) + Math.min(0.99, p.barba || p.colori.barba || 0); const f = p.fattezze; P.set([f.naso || 0, f.mascella || 0, f.mento || 0, f.guance || 0, f.pancia || 0, f.spalle || 0, f.occhi || 0, T.J.u ? T.J[p.k][OS.testa][1] - T.J.u[OS.testa][1] : 99], o + 64); }
  return A;
}
