/* La linea in piccolo: 2,6 chilometri per raccontarne 66. Una leva a cinque tacche, le curve, le fermate, le pecore. Metri e secondi. */
export const STAZIONI = [{ nome: "Barletta", s: 46 }, { nome: "Canne della Battaglia", s: 640 }, { nome: "Canosa di Puglia", s: 1260 }, { nome: "Minervino Murge", s: 1900 }, { nome: "Spinazzola", s: 2560 }];
export const LUNGA = 2680, TACCHE = [["Frena forte", -1.7], ["Frena", -0.75], ["Folle", 0], ["Avanti", 0.62], ["Tutta", 1.2]], VMAX = 25, PAR = [60, 66, 70, 72], PECORE = [960, 2180], TOLLERA = 20;
/* tratti: lunghezza, curvatura (1/raggio, positiva a destra), pendenza */
export const TRATTI = [[170, 0, 0.002], [130, 1 / 190, 0.004], [120, 0, 0.004], [120, -1 / 150, 0.006], [160, 0, 0], [110, 1 / 120, 0.012], [150, 0, 0.012], [130, -1 / 110, 0.008], [230, 0, 0], [130, -1 / 130, 0.022], [90, 0, 0.026], [150, 1 / 95, 0.024], [130, 0, 0.012], [140, 0, 0], [120, 1 / 125, 0.012], [100, 0, -0.012], [140, -1 / 90, -0.016], [380, 0, 0]];
const PASSO = 2, T = (() => { const l = []; let x = 0, y = 0, z = 0, a = 0, i = 0, f = TRATTI[0][0], k = 0, g = 0.002; for (let s = 0; s <= LUNGA + 200; s += PASSO) { l.push([x, y, z, a, k, g]); while (s >= f && i < TRATTI.length - 1) f += TRATTI[++i][0]; k += (TRATTI[i][1] - k) * 0.09; g += (TRATTI[i][2] - g) * 0.06; a += k * PASSO; x += Math.sin(a) * PASSO; z -= Math.cos(a) * PASSO; y += g * PASSO; } return l; })();
/** Il binario al metro s: { x, y, z, a: direzione, k: curvatura, g: pendenza }. */
export function binario(s) { if (s < 0) { const b = binario(0); return { ...b, z: b.z - s }; } const q = Math.min(T.length - 2, s / PASSO), i = Math.floor(q), f = q - i, m = (n) => T[i][n] + (T[i + 1][n] - T[i][n]) * f; return { x: m(0), y: m(1), z: m(2), a: m(3), k: m(4), g: m(5) }; }
export const limite = (s) => { let v = VMAX; for (let q = s; q < s + 12; q += 4) v = Math.min(v, Math.sqrt(1.25 / Math.max(1e-4, Math.abs(binario(q).k)))); return Math.min(VMAX, v); };
/** Il prossimo limite più stretto entro `oltre` metri. */
export const avviso = (s, oltre = 170) => { for (let q = 10; q < oltre; q += 10) { const v = limite(s + q); if (v < VMAX - 5) return { fra: q, v }; } return null; };
export const nuova = () => ({ s: STAZIONI[0].s, v: 0, tacca: 2, prossima: 1, caffe: 100, punti: 0, t: 0, fermate: [], pecore: PECORE.map((s) => ({ s, via: 0, fischiato: false, toccate: false })), arrivata: false, finita: false, lungo: false, scossa: 0 });
export const parti = (s) => { s.arrivata = false; s.lungo = false; s.t = 0; s.tacca = 2; };
export function fischia(s) { const p = s.pecore.find((q) => !q.via && q.s - s.s > -5 && q.s - s.s < 190); if (!p) return null; p.via = 0.001; p.fischiato = !p.toccate; if (p.fischiato) s.punti += 50; return p; }
export function passo(s, dt) {
  const e = []; if (s.arrivata || s.finita) return e; s.t += dt; const b = binario(s.s), S = STAZIONI[s.prossima]; let forza = TACCHE[s.tacca][1];
  if (forza > 0) forza *= 1 - (s.v / VMAX) ** 2; if (s.lungo) forza = -2.2; for (const p of s.pecore) { if (p.via) p.via += dt; const d = p.s - s.s; if (!p.via && d > 0 && d < 8 + (s.v * s.v) / 5.2) { forza = -2.8; if (d < 10 && s.v < 0.6) s.v = 0; if (!p.toccate) { p.toccate = true; s.caffe = Math.max(0, s.caffe - 12); e.push({ che: "pecore" }); } } }
  const prima = s.v; s.v += (forza - 9.8 * b.g * 0.75 - 0.0011 * s.v * s.v - (s.v > 0.02 ? 0.045 : 0)) * dt; if (s.v < 0) s.v = 0; if (prima === 0 && forza <= 0) s.v = 0; s.s += s.v * dt;
  const lat = s.v * s.v * Math.abs(b.k); s.scossa = Math.max(0, lat - 1.45); if (s.scossa > 0) { const c = s.caffe; s.caffe = Math.max(0, s.caffe - s.scossa * dt * 14); if (Math.floor(c / 10) !== Math.floor(s.caffe / 10)) e.push({ che: "versa" }); }
  const d = S.s - s.s; if (d < -TOLLERA && !s.lungo) { s.lungo = true; e.push({ che: "lungo" }); }
  if (s.v < 0.12 && s.t > 3 && Math.abs(d) < TOLLERA + 60 && (s.lungo || Math.abs(d) < TOLLERA)) { s.v = 0; s.arrivata = true; const p = s.lungo ? 0 : Math.round(100 * (1 - Math.max(0, Math.abs(d) - 0.8) / TOLLERA)), o = Math.max(0, Math.round(40 - Math.max(0, s.t - PAR[s.prossima - 1]) * 1.5)); s.punti += p + o; s.fermate.push({ p, o, d }); s.prossima++; if (s.prossima >= STAZIONI.length) { s.finita = true; s.punti += Math.round(s.caffe * 2); } e.push({ che: "ferma", p, o, d }); }
  return e;
}
export const voto = (s) => (s.punti > 780 ? ["Mano di seta", "Il caffè è rimasto nella tazza e le porte davanti al cartello."] : s.punti > 560 ? ["Macchinista", "Qualche curva allegra, ma sono scesi tutti dove volevano."] : s.punti > 320 ? ["Treno misto", "Un po’ di viaggio, un po’ di giostra."] : ["Arriva quando arriva", "I passeggeri hanno fatto amicizia. Ne hanno avuto il tempo."]);
