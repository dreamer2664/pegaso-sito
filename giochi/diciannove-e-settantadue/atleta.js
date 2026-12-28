/* Il corpo di chi corre: la mossa ripresa dal vero più lo scatto (ginocchia alte, braccia che tagliano, busto avanti), e la posizione sui blocchi.
   La fase conta i passi: a ogni numero pari il piede sinistro è a terra sotto il corpo, a ogni dispari il destro. Così il piede cade dove c'è l'impronta. */
const G = Math.PI / 180, rx = (a, b = 0, c = 0) => { const h = (a * G) / 2, k = (b * G) / 2, j = (c * G) / 2, X = [Math.sin(h), 0, 0, Math.cos(h)], Y = [0, Math.sin(k), 0, Math.cos(k)], Z = [0, 0, Math.sin(j), Math.cos(j)], per = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]]; return per(per(Y, X), Z); };
const CICLO = 23 / 30, MEZZO = 0.73, OSSA = ["bacino", "schiena", "petto", "collo", "testa", "coscia_s", "gamba_s", "piede_s", "coscia_d", "gamba_d", "piede_d", "braccio_s", "avambraccio_s", "braccio_d", "avambraccio_d", "mano_s", "mano_d", "dita_s", "dita_d"];
/** fase: passi fatti, con la virgola. forte: 0 corsetta, 1 scatto. */
export function falcata(p, fase, forte = 1) {
  const s = p.strati.findLast((q) => q.canale === "tutto"); if (s && s.n === "corre") { s.t = (((MEZZO + fase * CICLO / 2) % CICLO) + CICLO) % CICLO; s.vel = 0; }
  const A = p.aggiunte, on = (f) => Math.cos(Math.PI * f), f = forte;
  for (const [l, o] of [["s", 0], ["d", 1]]) { const q = fase - o, av = on(q - 1.12), re = Math.max(0, on(q - 0.78)); A["coscia_" + l] = rx(-(9 + 27 * av) * f); A["gamba_" + l] = rx((34 * re - 6 * Math.max(0, on(q - 1.6))) * f); A["piede_" + l] = rx((16 * Math.max(0, on(q - 0.42)) - 8 * Math.max(0, av)) * f); const c = l === "s" ? 1 : -1; A["braccio_" + l] = rx(30 * av * f, 0, c * 2 * f); A["avambraccio_" + l] = rx(-(18 + 16 * -av) * f); }
  A.bacino = rx(5 * f, 7 * on(fase - 0.1) * f); A.schiena = rx(3 * f, -8 * on(fase - 0.1) * f); A.petto = rx(1 * f, -6 * on(fase - 0.1) * f); A.collo = rx(-4 * f); A.testa = rx(-3 * f, 6 * on(fase - 0.1) * f);
}
export function sciogli(p) { for (const o of OSSA) delete p.aggiunte[o]; p.mano("s").mano("d"); }
/** Sui blocchi. su: 0 «ai vostri posti» (ginocchio a terra), 1 «pronti» (bacino alto). Le mani vanno alla riga: a = punto a terra davanti, dir = verso di lato. w: quanto pesa la posa. */
export function blocchi(p, su, { s, lat, y = 0, w = 1 }) {
  const A = p.aggiunte, m = (a, b) => (a + (b - a) * su) * w; p.y = y - m(0.5, 0.33); A.bacino = rx(m(62, 84)); A.schiena = rx(m(22, 12)); A.petto = rx(m(10, 4)); A.collo = rx(m(-20, -22)); A.testa = rx(m(-10, -8));
  A.coscia_s = rx(m(-118, -112)); A.gamba_s = rx(m(112, 78)); A.piede_s = rx(m(-20, -14)); A.coscia_d = rx(m(-66, -78)); A.gamba_d = rx(m(112, 52)); A.piede_d = rx(m(14, 16)); A.braccio_s = rx(0); A.braccio_d = rx(0); A.avambraccio_s = rx(0); A.avambraccio_d = rx(0); A.mano_s = rx(24 * w); A.mano_d = rx(24 * w); A.dita_s = rx(-40 * w); A.dita_d = rx(-40 * w);
  const q = (l) => [s.x + lat[0] * l, y + 0.1, s.z + lat[2] * l]; p.mano("s", q(-0.25), w, [-0.4, 0.2, -1]).mano("d", q(0.25), w, [0.4, 0.2, -1]);
}
/** In piedi alla riga di gesso, pronta a scattare. w: 0…1. */
export function attenta(p, w = 1) { const A = p.aggiunte; p.y = -0.055 * w; A.bacino = rx(20 * w, 8 * w); A.schiena = rx(9 * w); A.petto = rx(4 * w); A.collo = rx(-10 * w); A.testa = rx(-14 * w); A.coscia_s = rx(-46 * w); A.gamba_s = rx(40 * w); A.piede_s = rx(-14 * w); A.coscia_d = rx(4 * w); A.gamba_d = rx(24 * w); A.piede_d = rx(6 * w); A.braccio_s = rx(34 * w); A.avambraccio_s = rx(-62 * w); A.braccio_d = rx(-34 * w); A.avambraccio_d = rx(-74 * w); }
/** Cuoce la falcata in una mossa nuova, «scatto»: ventiquattro pose per due passi. La usano tutti, anche chi corre sullo sfondo. */
export const POSE = 24;
export function cuoci(A) {
  if (A.clip.scatto) return; const c = A.clip.corre, riga = c.d.length / c.f, d = new Float32Array(POSE * riga), p = A.persona("u", ["testa"], {}, {}); p.visibile = false; p.usa("corre", { sfuma: 0.01, da: 0 });
  for (let i = 0; i < POSE; i++) { falcata(p, (2 * i) / POSE); p.ciglia = 2; A.passo(1e-4); d.set(p.po.q, i * riga); for (let e = 0; e < 3; e++) d[i * riga + p.po.q.length + e] = p.po.p[e] * 8000; } p.via(); A.clip.scatto = { n: "scatto", f: POSE, g: 1, v: 0, o: 0, d };
}
/** Mette chi corre alla fase giusta. */
export const alPasso = (p, fase) => { const t = (((fase / 2) % 1) + 1) % 1 * (POSE / 30); if (p.folla) { p.t = t; p.vel = 0; return; } const s = p.strati.findLast((q) => q.n === "scatto"); if (s) { s.t = t; s.vel = 0; } };
