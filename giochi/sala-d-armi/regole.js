/* Scherma a quattro direzioni: il colpo si annuncia, la parata è un gesto, l'apertura dura un attimo. Direzioni come le vede chi gioca: 0 su, 1 destra, 2 giù, 3 sinistra. */
export const VERSI = ["su", "destra", "giù", "sinistra"];
export const COLPO = 0.26, TIENE = 0.44, GIUSTO = 0.17, FIATO = 5;
export const ASSALTI = [
  { nome: "Il legno", tocchi: 4, annuncio: 1.02, cala: 0.05, apre: 1.35, finte: 0, ogni: 1, versi: [0, 1, 3] },
  { nome: "Il ferro", tocchi: 5, annuncio: 0.86, cala: 0.045, apre: 1.1, finte: 0.34, ogni: 2, versi: [0, 1, 2, 3] },
  { nome: "Il buio", tocchi: 5, annuncio: 0.94, cala: 0.05, apre: 1.05, finte: 0.2, ogni: 2, versi: [0, 1, 2, 3], buio: true },
];
const dado = (seme) => { let s = (seme * 48271 + 11) % 2147483647; for (let i = 0; i < 3; i++) s = (s * 48271) % 2147483647; return () => ((s = (s * 48271) % 2147483647) / 2147483647); };
export const nuova = (seme = 7) => ({ seme, punti: 0, riprese: 0, perfette: 0, assalto: 0 });
export function comincia(s, n) { if (s.finita && !s.vinta) s.punti = s.base; s.base = s.punti; Object.assign(s, { assalto: n, A: ASSALTI[n], c: dado(s.seme + n * 31 + s.riprese * 7), fiato: FIATO, dati: 0, serie: 0, parate: 0, t: 0, fase: "guardia", u: 0, dura: 1.3, verso: 0, falso: null, para: null, apri: 0, finita: false, vinta: false }); }
const attacca = (s) => { const v = s.A.versi, k = s.A; s.fase = "annuncio"; s.u = 0; s.dura = Math.max(0.52, k.annuncio - s.dati * k.cala); let q = v[Math.floor(s.c() * v.length)]; if (q === s.prima && s.c() < 0.6) q = v[(v.indexOf(q) + 1) % v.length]; s.prima = q; s.verso = q; s.falso = null; if (s.c() < k.finte) { const altri = v.filter((x) => x !== q); s.falso = altri[Math.floor(s.c() * altri.length)]; s.dura += 0.26; } };
/** Dove si vede la lama durante l'annuncio: con la finta, la prima metà mente. */
export const visto = (s) => (s.falso !== null && s.u < s.dura * 0.5 ? s.falso : s.verso);
/** Il gesto di chi gioca. Restituisce gli eventi. */
export function gesto(s, v) {
  const e = []; if (s.finita) return e; s.para = { v, t: s.t }; e.push({ che: "gesto", v });
  if (s.fase === "aperto") { if (v === s.apri) { s.dati++; const p = 100 + Math.round((1 - s.u / s.dura) * 40); s.punti += p; e.push({ che: "tocco", v, p }); s.fase = "colpito"; s.u = 0; s.dura = 1.0; if (s.dati >= s.A.tocchi) { s.finita = s.vinta = true; const q = s.fiato * 40; s.punti += q; e.push({ che: "fine", vinta: true, q }); } } else { s.fase = "guardia"; s.u = 0; s.dura = 0.7; e.push({ che: "largo", v }); } }
  return e;
}
/** eventi: annuncio, cambio, parato { perfetto }, preso, apre { v }, chiude, fine. */
export function passo(s, dt) {
  const e = []; if (s.finita) return e; const prima = s.u; s.t += dt; s.u += dt;
  if (s.fase === "annuncio" && s.falso !== null && prima < s.dura * 0.5 && s.u >= s.dura * 0.5) e.push({ che: "cambio", v: s.verso });
  if (s.u < s.dura) return e; s.u = 0;
  if (s.fase === "guardia" || s.fase === "colpito") { attacca(s); e.push({ che: "annuncio", v: visto(s) }); }
  else if (s.fase === "annuncio") { s.fase = "colpo"; s.dura = COLPO; e.push({ che: "parte", v: s.verso }); }
  else if (s.fase === "colpo") {
    const p = s.para, eta = p ? s.t - p.t : 9; if (p && p.v === s.verso && eta <= TIENE) { const perfetto = eta <= GIUSTO; s.parate++; s.serie++; s.punti += perfetto ? 30 : 10; if (perfetto) s.perfette++; e.push({ che: "parato", v: s.verso, perfetto }); if (perfetto || s.serie >= s.A.ogni) { s.serie = 0; s.fase = "aperto"; s.dura = s.A.apre + (perfetto ? 0.25 : 0); s.apri = s.A.versi[Math.floor(s.c() * s.A.versi.length)]; e.push({ che: "apre", v: s.apri }); } else { s.fase = "guardia"; s.dura = 0.42; } }
    else { s.fiato--; s.serie = 0; e.push({ che: "preso", v: s.verso, presto: !!p && p.v === s.verso }); s.fase = "guardia"; s.dura = 1.0; if (s.fiato <= 0) { s.finita = true; s.riprese++; e.push({ che: "fine", vinta: false }); } }
    s.para = null;
  } else if (s.fase === "aperto") { s.fase = "guardia"; s.dura = 0.55; e.push({ che: "chiude" }); }
  return e;
}
export const voto = (s) => (!s.riprese && s.punti >= 2350 ? ["Prima lama", "Il quattordicesimo, se ne servisse uno."] : s.riprese < 2 && s.punti >= 1900 ? ["Scudiero", "Sai parare. È la metà che conta di più."] : ["Paggio", "Cadi bene. Il resto si impara."]);
