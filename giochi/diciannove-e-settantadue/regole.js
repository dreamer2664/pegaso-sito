/* Regole di «19″72», senza schermo. Duecento metri: 115,61 di curva e 84,39 di rettilineo. Ogni passo ha un punto a terra:
   chi batte al momento giusto spinge al massimo, chi sbaglia rallenta. E, prima, cinquanta metri di lungomare contro una vecchia berlina. */
export const TUTTO = 200, RETTO = 84.39, CURVA = TUTTO - RETTO, RAGGIO = 40.46, ANG = CURVA / RAGGIO, MENNEA = 19.72;
const VMAX = 11.15, TAU = 1.3;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Un passo di tempo: v rincorre la velocità che il ritmo permette. */
export function corri(c, dt) { const m = VMAX * (0.35 + 0.65 * c.q); c.v += (m - c.v) / TAU * dt; c.s += c.v * dt; c.t += dt; return c; }
export const nuovo = () => ({ s: 0, v: 0, q: 1, t: 0 });
const arrivo = (q, reaz) => { const c = { ...nuovo(), q }; while (c.s < TUTTO) corri(c, 0.005); return c.t - (c.s - TUTTO) / c.v + reaz; };
/** Il ritmo costante che porta al traguardo in 19,72 con 0,13 di reazione: è la scia da inseguire. */
export const REAZ = 0.13; export const RITMO = (() => { let a = 0.5, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (arrivo(m, REAZ) > MENNEA) a = m; else b = m; } return (a + b) / 2; })();
/** Dove si trova la scia ogni centesimo. */
export const SCIA = (() => { const c = { ...nuovo(), q: RITMO }, l = []; for (let i = 0; i < 2300; i++) { if (i >= REAZ * 100) corri(c, 0.01); l.push(c.s); } return l; })();
export const scia = (t) => { const i = lim(t * 100, 0, SCIA.length - 2), a = Math.floor(i); return SCIA[a] + (SCIA[a + 1] - SCIA[a]) * (i - a); };
/** I punti dei passi: la cadenza sale da 3,4 a 4,5 passi al secondo. fitto: 1 tutti; meno di 1, passi più lunghi (0,55 in allenamento, 0,78 sul lungomare). */
export function passi(fitto = 1) { const c = { ...nuovo(), q: 0.95 }, l = []; let prossimo = 0.42, n = 0; while (c.s < TUTTO + 6) { corri(c, 0.002); if (c.t >= prossimo) { l.push({ s: c.s, piede: n++ % 2 }); const cad = (3.4 + 1.1 * Math.min(1, c.s / 45)) * fitto; prossimo += 1 / cad; } } l.forEach((p, i) => { p.d = i ? p.s - l[i - 1].s : p.s; }); return l; }
export const PERFETTO = 0.17, BUONO = 0.36;
/** Giudica una battuta: e = distanza dal punto, in passi. */
export const giudica = (e) => Math.abs(e) <= PERFETTO ? 2 : Math.abs(e) <= BUONO ? 1 : 0;
export const spinta = (c, g) => { c.q += ([0.35, 0.88, 1][g] - c.q) * (g ? 0.24 : 0.17); return c; };
export const luogo = (s, fuori = 0) => { const R = RAGGIO + fuori; if (s >= CURVA) return { x: s - CURVA, z: R, a: Math.PI / 2 }; const f = (CURVA - s) / RAGGIO; return { x: -R * Math.sin(f), z: R * Math.cos(f), a: Math.PI / 2 + f }; };
/** La corsia n (0…7) a s metri dal via: ognuna parte più avanti di quella interna, e tutte arrivano insieme. La 3 è quella di luogo(). */
export const corsia = (s, n) => { const R = RAGGIO + (n - 3) * 1.22 + 0.3; if (s >= CURVA) return { x: s - CURVA, z: R, a: Math.PI / 2 }; const f = (CURVA - s) / (R - 0.3); return { x: -R * Math.sin(f), z: R * Math.cos(f), a: Math.PI / 2 + f }; };
/** La strada: dritta, dal via (s = 0) verso l'ultimo lampione. */
export const lungomare = (s, fuori = 0) => ({ x: -1.55 + fuori, z: -s, a: 0 });
export const CINQUANTA = 50, TARDI = 0.95, SPUNTO = 3.3;
/** La berlina: quasi un secondo per capire che si parte, poi accelera senza fretta. */
export const berlina = (t) => 0.5 * SPUNTO * Math.max(0, t - TARDI) ** 2;
export const BERLINA = TARDI + Math.sqrt((2 * CINQUANTA) / SPUNTO);
export const scrivi = (t) => { const c = Math.ceil(t * 100 - 1e-6); return `${Math.floor(c / 100)}″${String(c % 100).padStart(2, "0")}`; };
export const voto = (t) => t <= MENNEA ? ["La Freccia del Sud", "Hai corso quanto Pietro Mennea a Città del Messico, o meglio. Con le dita."] : t <= 19.96 ? ["Sotto i venti", "Mennea scese a 19″96 anche a livello del mare, qui a Barletta, il 17 agosto 1980."] : t <= 20.6 ? ["Finale mondiale", "Ti manca poco. La partenza conta meno di quanto sembra: è il ritmo sul rettilineo che fa il tempo."] : t <= 22.5 ? ["Buona gamba", "Batti quando l’impronta tocca la linea, non prima. Destra, sinistra, senza fretta."] : ["Riscaldamento", "Prova prima l’allenamento: metà dei passi, stessa pista."];
