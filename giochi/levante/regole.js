/* Regole di «Levante», senza schermo. Si corre verso −z lungo la spiaggia; x è la distanza dalla riva (negativo = verso terra). */
export const LARGO = 15, G = 8.2, FINE = 1050;
/** La rotta: [metri, che cosa, x, …]. porta: due boe da passare in mezzo; corsia: galleggianti da saltare; gozzo: da evitare o saltare; raffica: chiazza di vento che spinge. */
export const ROTTA = [
  [70, "porta", 0], [120, "raffica", -4], [150, "porta", -7], [205, "corsia", 0], [245, "porta", 6], [285, "raffica", 7], [320, "gozzo", 4], [345, "porta", -3], [390, "corsia", 0], [425, "gozzo", -8], [450, "porta", 3], [490, "raffica", 2], [520, "gozzo", 0], [545, "porta", -9], [590, "corsia", 0], [610, "corsia", 0], [660, "porta", 8], [700, "gozzo", 9], [715, "gozzo", -2], [745, "raffica", -8], [780, "porta", -8], [830, "corsia", 0], [860, "gozzo", 3], [885, "porta", 0], [925, "raffica", 0], [960, "corsia", 0], [1000, "porta", 0],
].map(([m, che, x], i) => ({ i, z: -m, che, x }));
export const PORTE = ROTTA.filter((c) => c.che === "porta").length, APRE = 3.4;
export const nuova = () => ({ t: 0, x: 0, z: 0, y: 0, vx: 0, vy: 0, vel: 9, meta: 0, aria: false, giro: 0, vuole: 0, alto: 0, volo: 0, giu: 0, raffica: 0, punti: 0, porte: 0, salti: 0, cadute: 0, meglio: 0, giri: 0, fatte: new Set(), finita: false, stanco: 0, fila: 0, branco: 0 });
const sfila = (s) => { s.fila = 0; s.branco = Math.max(0, s.branco - 2); };
/** Salto: più forte se la cresta sta spingendo (spinta = velocità verticale dell'acqua). */
export function salta(s, spinta) { if (s.aria || s.giu > 0) return null; const c = Math.max(0, Math.min(1, spinta / 2.4)); s.aria = true; s.vy = 5.2 + 4.6 * c + (s.raffica > 0 ? 1.4 : 0); s.volo = 0; s.giro = 0; s.vuole = 0; s.alto = 0; s.y0 = s.y; return c; }
export function gira(s, verso) { if (!s.aria || Math.abs(s.vuole - s.giro) > 4) return false; s.vuole += verso * Math.PI * 2; return true; }
/** acqua(x, z) → quota. Torna gli eventi. */
export function passo(s, dt, acqua) {
  const ev = []; if (s.finita) return ev; s.t += dt; s.giu = Math.max(0, s.giu - dt); s.raffica = Math.max(0, s.raffica - dt);
  const vuole = s.giu > 0 ? 5 : s.raffica > 0 ? 18.5 : 13.5; s.vel += (vuole - s.vel) * Math.min(1, dt * (s.vel < vuole ? 0.9 : 1.6)); const d = Math.max(-1, Math.min(1, (s.meta - s.x) / 3)); s.vx += (d * (s.aria ? 5 : 11) - s.vx) * Math.min(1, dt * (s.aria ? 1.6 : 4.2)); s.x = Math.max(-LARGO, Math.min(LARGO, s.x + s.vx * dt)); const z0 = s.z; s.z -= s.vel * dt; const h = acqua(s.x, s.z);
  if (s.aria) { s.volo += dt; s.vy -= G * dt; s.y += s.vy * dt; s.alto = Math.max(s.alto, s.y - h); const g = s.vuole - s.giro; s.giro += Math.sign(g) * Math.min(Math.abs(g), dt * 7.6);
    if (s.y <= h && s.vy < 0) { s.aria = false; s.y = h; const storto = Math.abs(s.vuole - s.giro) > 0.9, n = Math.round(Math.abs(s.vuole) / (Math.PI * 2)); if (storto) { s.giu = 1.3; s.cadute++; sfila(s); ev.push({ che: "caduta" }); } else { const p = Math.round(s.volo * 10) + n * 25 + (s.alto > 6 ? 15 : 0); s.punti += p; s.salti++; s.giri += n; s.meglio = Math.max(s.meglio, s.alto); ev.push({ che: "atterra", punti: p, giri: n, alto: s.alto }); } s.giro = s.vuole = 0; } }
  else { s.y += (h - s.y) * Math.min(1, dt * 14); }
  for (const c of ROTTA) { if (s.fatte.has(c.i) || c.z > z0 || c.z < s.z) continue; s.fatte.add(c.i); const dx = Math.abs(s.x - c.x), su = s.y - h;
    if (c.che === "porta") { if (dx < APRE) { const p = 20 + s.branco * 5; let b = false; s.porte++; s.punti += p; if (++s.fila % 2 === 0 && s.branco < 5) { s.branco++; b = true; } ev.push({ che: "porta", c, punti: p, branco: b }); } else { s.fila = 0; ev.push({ che: "fuori", c }); } }
    if (c.che === "raffica" && dx < 4.6) { s.raffica = 4.2; ev.push({ che: "raffica", c }); }
    if (c.che === "corsia" || (c.che === "gozzo" && dx < 2.1)) { if (s.aria && su > (c.che === "gozzo" ? 1.3 : 0.6)) { s.punti += 15; if (++s.fila % 2 === 0 && s.branco < 5) s.branco++; ev.push({ che: "sopra", c, punti: 15 }); } else { s.giu = 1.2; s.vel = 4.5; s.cadute++; sfila(s); ev.push({ che: "urto", c }); } } }
  if (s.z < -FINE) { s.finita = true; const b = Math.max(0, Math.round((112 - s.t) * 4)); s.tempo = b; s.punti += b; ev.push({ che: "fine" }); } return ev;
}
export const voto = (s) => s.punti >= 700 ? ["Vento in mano", "Dalla spiaggia Toni ha smesso di dire che la toppa non tiene."] : s.punti >= 480 ? ["Come il nonno", "La vela cucita ha tenuto. Tu quasi sempre."] : s.punti >= 290 ? ["Acqua salata", "Qualche caduta, molte boe. È già una gran bella mattina."] : ["Bevuto il mare", "Hai visto il fondo più spesso delle boe. Il levante torna domani."];
