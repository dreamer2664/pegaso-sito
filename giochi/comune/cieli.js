/* Cieli scritti a mano: sfumatura, sole o luna, stelle, nuvole. Lo stesso cielo si vede sullo sfondo e illumina la scena.
   const C = cielo({ … }); k.lente({ luce: C }); poi nella vista cielo: { glsl: C.glsl }, luce: { sole: C.sole }. */
import { tinta } from "./lente.js?v=f94f90c1";
const v3 = (c, f = 1) => `vec3(${(typeof c === "string" ? tinta(c) : c).map((x) => (x * f).toFixed(5)).join(", ")})`, n1 = (x) => Number(x).toFixed(4);
/** Una direzione da azimut (0 = +z, 90 = +x) e altezza, in gradi. */
export const verso = (az, su) => { const a = (az * Math.PI) / 180, h = (su * Math.PI) / 180; return [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)]; };
/** alto, medio, basso: i tre colori dall'alto all'orizzonte; terra: sotto l'orizzonte. astro: { az, su, colore, raggio (gradi), forza, alone, luna: true }.
    nuvole: { quante 0…1, colore, ombra, passo, alte }, stelle 0…1, foschia: quanto si schiarisce l'orizzonte dalla parte dell'astro; forza moltiplica tutto; mosse: quanto corrono le nuvole. */
export function cielo({ alto, medio, basso, terra = "#101418", astro = null, nuvole = null, stelle = 0, foschia = 0.5, forza = 1, curva = 0.5, poi = "" }) {
  const D = astro ? verso(astro.az, astro.su) : [0, 1, 0], R = astro ? Math.cos(((astro.raggio ?? 1.2) * Math.PI) / 180) : 1;
  const glsl = `float hc(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float vc(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hc(i), hc(i + vec2(1, 0)), f.x), mix(hc(i + vec2(0, 1)), hc(i + 1.), f.x), f.y); } float fc(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vc(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
vec3 cielo(vec3 d) { float h = max(d.y, 0.), e = pow(h, ${n1(curva)}); vec3 S = vec3(${D.map(n1).join(", ")}); float sd = max(dot(d, S), 0.);
  vec3 c = mix(${v3(basso)}, ${v3(medio)}, smoothstep(0., .42, e)); c = mix(c, ${v3(alto)}, smoothstep(.34, 1., e));
  ${astro ? `c += ${v3(astro.colore, astro.alone ?? 0.4)} * (pow(sd, 6.) * .18 + pow(sd, 42.) * .32 + pow(sd, 400.) * .8) * (1. + ${n1(foschia)} * exp(-h * 6.));` : ""}
  ${stelle ? `if (d.y > 0.) { vec2 q = vec2(atan(d.x, d.z) * 40., d.y * 62.); for (int i = 0; i < 2; i++) { vec2 g = floor(q), f = fract(q) - .5; float r = hc(g + float(i) * 17.); vec2 o = (vec2(hc(g + 3.1), hc(g + 7.7)) - .5) * .7; float b = smoothstep(.93 - ${n1(stelle * 0.1)}, 1., r); c += vec3(.8, .9, 1.2) * b * b * smoothstep(.13, .0, length((f - o) * vec2(max(.25, sqrt(1. - d.y * d.y)), 1.))) * ${n1(2.2 * stelle)} * smoothstep(.02, .3, d.y) * (.7 + .3 * sin(uT * (1. + r * 3.) + r * 90.)); q *= 1.9; } }` : ""}
  ${astro ? (astro.luna ? `if (sd > ${n1(R)}) { vec3 a = normalize(cross(S, vec3(0, 1, 0))), b = cross(a, S); vec2 m = vec2(dot(d, a), dot(d, b)) / ${n1(Math.sqrt(1 - R * R))}; float l = length(m); c = mix(c, ${v3(astro.colore, astro.forza ?? 6)} * (.72 + .4 * fc(m * 2.1 + 3.)) * (1. - .25 * l * l), smoothstep(1., .93, l)); }` : `c += ${v3(astro.colore, astro.forza ?? 30)} * smoothstep(${n1(R - 0.0006)}, ${n1(Math.min(1, R + 0.0004))}, sd);`) : ""}
  ${nuvole ? `if (d.y > .004) { vec2 p = d.xz / (d.y + ${n1(nuvole.alte ?? 0.12)}) * ${n1(nuvole.passo ?? 1.1)} + vec2(uT * ${n1(nuvole.corre ?? 0.012)}, uT * ${n1((nuvole.corre ?? 0.012) * 0.4)}); float n = fc(p + fc(p * 1.7) * .5); n -= (1. - n) * (vc(p * 11.) * .16 + vc(p * 23.) * .07) - .055; /* orli sfrangiati, non ovatta */ float k = ${n1(1 - (nuvole.quante ?? 0.4) * 0.75)}, m = smoothstep(k - .14, k + .20, n) * smoothstep(.004, .10, d.y), lu = clamp((n - fc(p + S.xz * .22 + fc(p * 1.7) * .5)) * 3.4 + .5, 0., 1.); vec3 w = mix(${v3(nuvole.ombra)}, ${v3(nuvole.colore)}, lu); ${astro ? `w += ${v3(astro.colore, astro.alone ?? 0.4)} * pow(sd, 18.) * (1. - m) * 1.4;` : ""} c = mix(c, w, m * ${n1(nuvole.densa ?? 0.92)}); }` : ""}
  ${poi} c = mix(c, ${v3(terra)}, smoothstep(.0, -.05, d.y)); return max(c, vec3(0.)) * ${n1(forza)}; }`;
  return { glsl, sole: D };
}
/** Le ore del giorno su Barletta, pronte: ogni gioco ne prende una e la ritocca. */
export const ORE = {
  notte: { alto: "#0a1c3a", medio: "#143456", basso: "#2a5470", terra: "#0a1a26", astro: { az: 150, su: 24, colore: "#dfeaff", raggio: 2.1, forza: 3.2, alone: 0.5, luna: true }, stelle: 1, nuvole: { quante: 0.36, colore: "#5b7c9a", ombra: "#14263e", passo: 0.9 } },
  tramonto: { alto: "#2b4a7c", medio: "#c98a7a", basso: "#ffb566", terra: "#5a4030", astro: { az: 180, su: 5, colore: "#ffb060", raggio: 1.6, forza: 34, alone: 0.9 }, nuvole: { quante: 0.45, colore: "#ffb48a", ombra: "#6a5a80", passo: 0.8 } },
  alba: { alto: "#4a78a8", medio: "#c9c4c4", basso: "#ffd8a8", terra: "#4a4a48", astro: { az: 90, su: 7, colore: "#ffd9a0", raggio: 1.3, forza: 34, alone: 0.7 }, nuvole: { quante: 0.35, colore: "#ffe2cc", ombra: "#8a90a8", passo: 1 } },
  mattino: { alto: "#1f6fc4", medio: "#6fb2e6", basso: "#cfe6f2", terra: "#8a8674", astro: { az: 60, su: 42, colore: "#fff2d8", raggio: 1.1, forza: 40, alone: 0.5 }, nuvole: { quante: 0.34, colore: "#ffffff", ombra: "#a8bccf", passo: 1.1 } },
  burrasca: { alto: "#0c1216", medio: "#1c282e", basso: "#3a4a50", terra: "#0a0f12", astro: null, foschia: 0, nuvole: { quante: 0.95, colore: "#48565c", ombra: "#0e1418", passo: 1.3, corre: 0.05, densa: 0.96 } },
};
