/* Cavalli: una maglia vera (lyndon, OpenGameArt, CC0) con scheletro, barda e quattro andature nostre; e un cavaliere seduto in sella, che ne segue la schiena. */
import { mat } from "./lente.js?v=6d496ad6";
import { attori, veste } from "./attori.js?v=6d496ad6";
const asse = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }, per = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/** Mantello e criniera. */
export const MANTELLI = { baio: ["#6b3a1e", "#1c110a"], sauro: ["#8a4a22", "#c09050"], morello: ["#1c1512", "#0d0b0a"], grigio: ["#8d8a86", "#cfcac0"], scuro: ["#3a2418", "#15100c"], falbo: ["#a5793f", "#2a1a10"] };
const NUDO = ["manto", "criniera", "coda", "occhi"], TORACE = [0, 1.27534, 0.193];
export async function cavalli(k, quanti = 6) {
  const A = await attori(k.L, k.comune("gente/cavallo.pz"), quanti); A.immagini.manto = A.immagini["manto~"] = await k.L.foto(k.comune("gente/manto.webp"));
  /** o: { mantello, barda: "gualdrappa" | "coperta" | "", testiera, sella, finimenti, telo: [colore, stoffa, secondo colore], x, y, z, ry, s, mossa, folla }. Andature: ferma, passo, trotto, galoppo, impenna. */
  A.entra = (o = {}) => { const [m, c] = MANTELLI[o.mantello || "baio"], t = o.telo || ["#7a2620", "tela"], pz = [...NUDO, ...(o.barda ? [o.barda] : []), ...(o.sella === false ? [] : ["sella"]), ...(o.finimenti === false ? [] : ["finimenti"]), ...(o.testiera ? ["testiera"] : [])], h = A.persona("c", o.folla ? pz.filter((n) => n !== "occhi" && n !== "finimenti").map((n) => n + "~") : pz, { pelle: veste(m, "manto"), capelli: veste(c, "capelli"), occhi: veste("#2a170b", "occhi"), cinta: veste(o.cuoio || "#4a2a16", "cuoio"), sopra: veste(t[0], t[1] || "tela"), altro: veste(t[2] || "#d8c8a0", "tela"), ferro: veste("#a9adb3", "lastra"), testa: veste("#8a5b34", "cuoio") }, { folla: o.folla, seme: o.seme ?? 1 }); for (const q of ["x", "y", "z", "ry", "s"]) if (o[q] !== undefined) h[q] = o[q]; h.usa(o.mossa || "ferma", { sfuma: 0.01, da: o.da ?? 0 }); return h; };
  return A;
}
/** Il posto della sella, nel mondo: chi monta sta qui. seg: quanto segue il beccheggio della schiena (0…1). */
export function sella(h, seg = 0.6) { if (h.folla) return mat.per(h.matrice(), mat.va(0, 1.7, 0.09)); const W = h.matrice(), m = mat.per(mat.inversa(W), h.osso("torace")), p = [m[12], m[13], m[14]], bec = Math.atan2(m[6], m[5]), o = mat.punto(m, [0, 0.425, -0.1]); void TORACE; void p; return mat.per(W, mat.va(o[0], o[1], o[2]), mat.rx(bec * seg)); }
/** Mette una persona in sella a ogni fotogramma, prima di A.passo. o: { china: busto in avanti, apre, sale } in radianti. */
export function insella(p, h, o = {}) {
  const { china = 0.05, apre = 0.5, avanti = 0.85, piega = 0.95 } = o; p.M = mat.per(sella(h, o.segue ?? 0.6), mat.sc(p.s), mat.va(0, -0.93, 0));
  if (p.folla || p._insella === china) return p; p._insella = china; const g = p.aggiunte; g.schiena = asse(1, 0, 0, china * 0.6); g.petto = asse(1, 0, 0, china * 0.4);
  for (const [l, s] of [["s", 1], ["d", -1]]) { g["coscia_" + l] = per(asse(0, 0, 1, apre * s), per(asse(0, 1, 0, 0.35 * s), asse(1, 0, 0, -avanti))); g["gamba_" + l] = asse(1, 0, 0, piega); g["piede_" + l] = asse(1, 0, 0, -0.3); } return p;
}
/** Aggiunge a una compagnia la mossa «sella»: seduti a cavallo, la mano destra che regge, la sinistra alle redini. Serve alla folla, che non ha ossa sue.
    Aggiunge anche «fermo» (un solo fotogramma): per chi usa insella(), così il bacino non si gira e le gambe non entrano nel cavallo. */
export function posaSella(A, { china = 0.05, apre = 0.5, avanti = 0.85, piega = 0.95 } = {}) {
  const c = A.clip.attesa, i0 = c.o / 2, N = Object.keys(A.ossa).length, d = new Int16Array(c.d.slice(i0, i0 + Math.max(N * 4 + 4, 200))), gira = (n, q) => { const i = A.ossa[n] * 4, v = per([d[i], d[i + 1], d[i + 2], d[i + 3]].map((x) => x / 32767), q); for (let e = 0; e < 4; e++) d[i + e] = Math.round(v[e] * 32767); };
  gira("schiena", asse(1, 0, 0, china)); for (const [l, s] of [["s", 1], ["d", -1]]) { gira("coscia_" + l, per(asse(0, 0, 1, apre * s), per(asse(0, 1, 0, 0.35 * s), asse(1, 0, 0, -avanti)))); gira("gamba_" + l, asse(1, 0, 0, piega)); gira("piede_" + l, asse(1, 0, 0, -0.3)); }
  gira("braccio_d", asse(1, 0, 0, 0.45)); gira("avambraccio_d", asse(1, 0, 0, -1.7)); gira("braccio_s", asse(1, 0, 0, -0.35)); gira("avambraccio_s", per(asse(0, 1, 0, -0.5), asse(1, 0, 0, -1.25)));
  A.clip.sella = { ...c, n: "sella", f: 1, g: 1, v: 0, o: 0, d }; A.clip.fermo = { ...c, n: "fermo", f: 1, g: 1, v: 0, o: 0, d: new Int16Array(c.d.slice(i0, i0 + d.length)) }; return A;
}
/** Scende di sella: le gambe tornano sue. */
export function scendi(p) { p.M = null; p._insella = undefined; for (const n of ["schiena", "petto", "coscia_s", "coscia_d", "gamba_s", "gamba_d", "piede_s", "piede_d"]) delete p.aggiunte[n]; return p; }
