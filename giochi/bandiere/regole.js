/* Una bandiera segue la punta del dito; a ogni colpo di tamburo la punta deve trovarsi su un nodo. x e y vanno da -1 a 1. */
export const FIGURE = {
  arco: [[-0.85, 0.1], [0, 0.85], [0.85, 0.1], [0, -0.6]],
  otto: [[-0.7, 0.6], [-0.75, -0.4], [0, 0.1], [0.7, 0.6], [0.75, -0.4], [0, 0.1]],
  onda: [[-0.85, -0.3], [-0.3, 0.6], [0.3, -0.3], [0.85, 0.6]],
  ventaglio: [[0.8, 0.5], [0, 0.85], [-0.8, 0.5], [0, -0.3]],
  molino: [[0, 0.85], [0.8, 0.2], [0.3, -0.65], [-0.3, -0.65], [-0.8, 0.2], [0, 0.85]],
  lancio: [[0, -0.6], [0, 0.85, "su"], null, null, [0.25, 0.3, "giu"], [0, 0]],
  scambio: [[-0.6, -0.4], [0.4, 0.8, "su"], null, null, [-0.4, 0.35, "giu"], [0, 0]],
};
export const SERATE = [
  { nome: "In cortile", bpm: 66, figure: ["arco", "arco", "onda", "ventaglio", "arco", "lancio"] },
  { nome: "Il corteo", bpm: 80, figure: ["arco", "otto", "onda", "lancio", "ventaglio", "otto", "lancio", "molino"] },
  { nome: "Sotto il castello", bpm: 92, figure: ["molino", "otto", "scambio", "onda", "ventaglio", "lancio", "otto", "scambio", "molino", "scambio"], duello: true },
];
export const ATTESA = 4, FINESTRA = 0.24, VICINA = 0.3, LARGA = 0.55;
export const nuova = () => ({ punti: 0, serata: 0, perfette: 0, cadute: 0, nodi: 0, presi: 0, serieMax: 0 });
export function comincia(s, n, specchio = false) { const S = SERATE[n], l = []; let b = ATTESA; S.figure.forEach((f, i) => { const m = (i + (specchio ? 1 : 0)) % 2 ? -1 : 1; FIGURE[f].forEach((p) => { if (p) l.push({ b, x: p[0] * m, y: p[1], che: p[2] || "nodo", figura: f, i: l.length, dist: 9, esito: null }); b++; }); }); Object.assign(s, { serata: n, S, t: 0, lista: l, fine: b + 1.5, qui: 0, serie: 0, applauso: 0.35, x: 0, y: 0, volo: null, aTerra: 0, finita: false, bene: 0 }); s.nodi += l.length; }
/** La punta ideale al tempo t: passa per i nodi con una curva morbida. */
export function guida(s, t) { const l = s.lista; if (t <= l[0].b) { const u = Math.max(0, Math.min(1, (t - l[0].b + 2) / 2)); return [l[0].x * u, l[0].y * u]; } let i = 0; while (i < l.length - 1 && l[i + 1].b < t) i++; const p1 = l[i], p2 = l[i + 1] || p1, p0 = l[i - 1] || p1, p3 = l[i + 2] || p2, d = p2.b - p1.b || 1, u = Math.max(0, Math.min(1, (t - p1.b) / d)), c = (a, b, e, f) => 0.5 * (2 * b + (e - a) * u + (2 * a - 5 * b + 4 * e - f) * u * u + (3 * b - a - 3 * e + f) * u * u * u); return [c(p0.x, p1.x, p2.x, p3.x), c(p0.y, p1.y, p2.y, p3.y)]; }
/** Un passo di tempo con la punta in (x, y). eventi: colpo { b, forte }, nodo { n, esito }, lancia { n }, presa { n }, caduta { n }, fine. */
export function passo(s, dt, x, y) {
  const e = []; if (s.finita) return e; const prima = s.t; s.t += (dt * s.S.bpm) / 60; s.x = x; s.y = y; s.aTerra = Math.max(0, s.aTerra - dt); if (Math.floor(s.t) > Math.floor(prima)) e.push({ che: "colpo", b: Math.floor(s.t), forte: Math.floor(s.t) % 4 === 0 });
  if (s.volo) { s.volo.u = (s.t - s.volo.da) / (s.volo.a - s.volo.da); }
  for (let i = s.qui; i < s.lista.length; i++) { const n = s.lista[i]; if (n.b - FINESTRA > s.t) break; n.dist = Math.min(n.dist, Math.hypot(x - n.x, y - n.y)); if (n.che === "su" && !s.volo && s.t >= n.b && !n.lanciata) { n.lanciata = true; const g = s.lista[i + 1]; s.volo = { da: n.b, a: g.b, n, g, u: 0 }; e.push({ che: "lancia", n }); } if (s.t < n.b + FINESTRA * (n.che === "giu" ? 0.6 : 1)) continue; s.qui = i + 1; n.esito = n.dist <= VICINA ? "perfetta" : n.dist <= LARGA ? "buona" : "fuori"; if (n.che === "giu") { s.volo = null; if (n.esito === "fuori") { s.cadute++; s.aTerra = 1.1; e.push({ che: "caduta", n }); } else e.push({ che: "presa", n }); }
    if (n.esito === "fuori") { s.serie = 0; s.applauso = Math.max(0, s.applauso - 0.07); } else { s.serie++; s.serieMax = Math.max(s.serieMax, s.serie); s.presi++; s.bene++; const v = (n.esito === "perfetta" ? 20 : 10) * (n.che === "giu" ? 3 : 1); s.punti += v + Math.min(10, Math.floor(s.serie / 4) * 2); if (n.esito === "perfetta") s.perfette++; s.applauso = Math.min(1, s.applauso + (n.esito === "perfetta" ? 0.045 : 0.02)); } e.push({ che: "nodo", n, esito: n.esito }); }
  if (s.t >= s.fine) { s.finita = true; const p = Math.round(s.applauso * 150); s.punti += p; e.push({ che: "fine", p }); } return e;
}
export const voto = (s) => (s.presi / s.nodi > 0.93 && !s.cadute ? ["Alfiere", "La bandiera non ha toccato terra. Il nonno sì, si è dovuto sedere."] : s.presi / s.nodi > 0.7 ? ["Sbandieratore", "La piazza ha battuto le mani a tempo. Quasi tutta."] : ["Portabandiera", "Per portarla la porti. Adesso falla volare."]);
