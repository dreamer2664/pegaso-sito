/* Regia: dove sta la macchina da presa mentre le persone parlano. Primi piani, campi e controcampi, movimenti lenti; poi la scena torna al gioco. */
import { limita } from "./puri.js?v=1d889f4d";
import { storia } from "./storia.js?v=1d889f4d";
const somma = (a, b, t = 1) => a.map((v, i) => v + b[i] * t), dolce = (t) => t * t * (3 - 2 * t);
/** La testa di una persona, nel mondo. */
export const testa = (p) => { const m = p.osso("testa"); return [m[12], m[13] + 0.09 * p.s, m[14]]; };
/** Primo piano: davanti a chi parla, un poco di lato. lato −1 o 1; d metri; alto: da che altezza si guarda. */
export function primo(p, { lato = 1, d = 1.35, alto = 0.02, giro = 0.45, fov = 30, sotto = 0.12 } = {}) { const t = testa(p), a = p.ry + giro * lato, s = p.s; return { da: [t[0] + Math.sin(a) * d * s, t[1] + alto * s, t[2] + Math.cos(a) * d * s], a: [t[0], t[1] - sotto * s, t[2]], fov, segue: p, da0: t }; }
/** Di spalle a uno, in faccia all'altro. */
export function spalla(p, q, { lato = 1, d = 0.95, alto = 0.1, fov = 32 } = {}) { const a = testa(p), b = testa(q), x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1, u = [x / l, z / l]; return { da: [a[0] - u[0] * d + u[1] * 0.42 * lato, a[1] + alto, a[2] - u[1] * d - u[0] * 0.42 * lato], a: [b[0], b[1] - 0.12, b[2]], fov }; }
/** Tutti e due in campo, di tre quarti. */
export function insieme(l, { lato = 1, d = 3.4, alto = 0.1, fov = 34, giro = 0 } = {}) { const T = l.map(testa), c = T.reduce((a, b) => somma(a, b), [0, 0, 0]).map((v) => v / T.length), x = T.at(-1)[0] - T[0][0], z = T.at(-1)[2] - T[0][2], a = Math.atan2(x, z) + (Math.PI / 2) * lato + giro; return { da: [c[0] + Math.sin(a) * d, c[1] + alto, c[2] + Math.cos(a) * d], a: [c[0], c[1] - 0.28, c[2]], fov }; }
/** Se qualcuno copre chi parla, la macchina gli gira intorno finché lo vede. altri: teste delle altre persone in campo. */
export function libera(v, altri) {
  const [cx, , cz] = v.da0 || v.a, dx = v.da[0] - cx, dz = v.da[2] - cz; let best = v, m = -1;
  for (const g of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3]) { const c = Math.cos(g), s = Math.sin(g), x = dx * c + dz * s, z = dz * c - dx * s; let q = 9; for (const h of altri) { const u = limita(((h[0] - cx) * x + (h[2] - cz) * z) / (x * x + z * z || 1), 0, 1.12); if (u < 0.12) continue; q = Math.min(q, Math.hypot(h[0] - cx - x * u, h[2] - cz - z * u)); } if (q > m + 0.02) { m = q; best = { ...v, da: [cx + x, v.da[1], cz + z] }; } if (m > 0.46) break; }
  return best;
}
/** La macchina: vai(inquadratura, secondi) scivola; taglia(inquadratura) stacca. passo(dt) torna { da, a, fov } con un respiro leggero. */
export function macchina(prima) {
  let q = { ...prima }, da = null, a = null, t = 1, dur = 1, T = 0, scossa = 0, sp = [0, 0, 0];
  return { get ora() { return q; }, taglia(x) { q = { fov: 40, ...x }; a = null; t = 1; sp = null; }, vai(x, sec = 1.2) { if (sec <= 0) return this.taglia(x); da = { ...q }; a = { fov: q.fov, ...x }; t = 0; dur = sec; sp = [0, 0, 0]; }, get ferma() { return t >= 1; }, trema(f) { scossa = Math.min(1, scossa + f); },
    passo(dt, calmo) { T += dt; if (a && t < 1) { t = Math.min(1, t + dt / dur); const e = calmo ? 1 : dolce(t); if (calmo) t = 1; q = { da: da.da.map((v, i) => v + (a.da[i] - v) * e), a: da.a.map((v, i) => v + (a.a[i] - v) * e), fov: da.fov + (a.fov - da.fov) * e }; } scossa = Math.max(0, scossa - dt * 1.3);
      /* chi parla si muove: la macchina gli tiene la testa al suo posto nel quadro */ let da1 = q.da, a1 = q.a; const seg = q.segue && a === null ? q.segue : null; if (seg) { const h = testa(seg).map((v, i) => (v - q.da0[i]) * (i === 1 ? 0.8 : 1)), w = sp ? Math.min(1, dt * 5) : 1; sp = h.map((v, i) => (sp ? sp[i] : v) + (v - (sp ? sp[i] : v)) * w); da1 = q.da.map((v, i) => v + sp[i]); a1 = q.a.map((v, i) => v + sp[i]); } if (calmo) return { ...q, da: da1, a: a1 }; const l = Math.hypot(...q.da.map((v, i) => v - q.a[i])), k = l * 0.0035, s = scossa * scossa * l * 0.03; return { ...q, da: [da1[0] + Math.sin(T * 0.7) * k + Math.sin(T * 47) * s, da1[1] + Math.sin(T * 0.93 + 1) * k + Math.sin(T * 53 + 2) * s, da1[2] + Math.sin(T * 0.57 + 2) * k], a: [a1[0] + Math.sin(T * 0.8 + 3) * k * 0.6, a1[1] + Math.sin(T * 1.1) * k * 0.6, a1[2]] }; } };
}
/** Recita un copione con attori e macchina. chi: { Nome: { p: persona, colore, voce, inq: funzione → inquadratura } }. Gli altri guardano chi parla.
    fa: comandi del copione in più. Torna { vai(nodo), V, chiudi }. */
export function atto(k, testo, { chi, M, fa = {}, variabili, funzioni, salta, importante, stacco = 0 }) {
  let ultimo = null, lato = 1; const nomi = Object.keys(chi);
  const s = storia(k, testo, { chi, salta, importante, variabili, funzioni,
    parla(nome) { for (const n of nomi) { const p = chi[n].p; if (!p) continue; p.parla(n === nome); } if (!nome || nome === ultimo) return; const c = chi[nome]; if (!c) return; ultimo = nome; if (c.p) { const occhi = testa(c.p); for (const n of nomi) { const p = chi[n].p; if (p && n !== nome && !chi[n].fisso) p.guarda(occhi); } const altro = nomi.find((n) => n !== nome && chi[n].p && chi[n].p.visibile); if (altro && !c.fisso) c.p.guarda(testa(chi[altro].p)); } if (M && c.inq !== null) { let v = c.inq ? c.inq(c.p) : primo(c.p, { lato: (lato = -lato) }); if (v.segue) v = libera(v, nomi.filter((n) => n !== nome && chi[n].p?.visibile).map((n) => testa(chi[n].p))); stacco ? M.vai(v, stacco) : M.taglia(v); } },
    async fa(n, a, V) { if (fa[n]) return fa[n](...a, V); if (n === "mossa") { const c = chi[a[0]]; c.p.usa(a[1], { poi: a[2] || "attesa", sopra: a[3] === "sopra", capo: true }); return; } if (n === "aspetta") return k.aspetta(k.calmo ? 0 : +a[0]); if (n === "suona") return k.suona(a[0]); throw new Error("comando: " + n); } });
  const vai = s.vai.bind(s); return Object.assign(s, { async vai(n) { ultimo = null; k.sala.classList.add("in-storia"); try { return await vai(n); } finally { k.sala.classList.remove("in-storia"); for (const n2 of nomi) chi[n2].p?.parla(false).guarda(null); } } });
}
export { limita };
