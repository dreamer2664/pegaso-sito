/* Regole di «Eraclio», senza schermo. Il mare è una striscia: x da −LARGO a LARGO, z da LONTANO (l’orizzonte) a 0 (il porto). */
export const LARGO = 11, LONTANO = -66, PORTO = -5, VELOCE = 13, GIGANTE = -7;
/** coraggio: quanta onda serve per farla scappare; massa: quanto si sposta; amica: non va colpita forte. */
export const NAVI = {
  gozzo: { coraggio: 0.62, massa: 0.8, vel: 2.7, punti: 10, l: 2.2, b: 0.8 },
  galea: { coraggio: 2.5, massa: 1.7, vel: 1.75, punti: 30, l: 6, b: 1.4 },
  ammiraglia: { coraggio: 6.2, massa: 2.6, vel: 1.25, punti: 80, l: 6, b: 1.4 },
  paranza: { coraggio: 1.25, massa: 1.1, vel: 2.1, punti: 20, l: 3.6, b: 1.3, amica: true },
};
/** Le tre notti: [secondo, nave, posto da −1 a 1]. */
export const NOTTI = [
  { nome: "Prima notte", nebbia: 0, arrivi: [[0.5, "gozzo", -0.35], [6, "gozzo", 0.5], [11, "gozzo", -0.7], [12, "gozzo", -0.45], [17, "paranza", 0.6], [20, "galea", -0.1], [30, "gozzo", 0.75], [31, "gozzo", 0.5]] },
  { nome: "La nebbia", nebbia: 1, arrivi: [[0.5, "gozzo", 0.2], [3, "paranza", -0.6], [8, "gozzo", 0.65], [9, "gozzo", 0.4], [13, "galea", -0.5], [18, "paranza", 0.3], [22, "gozzo", -0.8], [23, "gozzo", -0.5], [27, "galea", 0.6], [32, "paranza", -0.15], [35, "gozzo", 0.1]] },
  { nome: "La flotta", nebbia: 0.15, arrivi: [[0.5, "galea", -0.6], [2, "gozzo", 0.4], [3, "gozzo", 0.7], [10, "paranza", 0.1], [14, "galea", 0.6], [17, "gozzo", -0.8], [18, "gozzo", -0.5], [19, "gozzo", -0.2], [26, "paranza", -0.65], [28, "galea", 0.1], [31, "gozzo", 0.8], [34, "ammiraglia", 0]] },
];
export const nuova = () => ({ notte: 0, t: 0, x: 0, meta: 0, carica: 0, tiene: false, stanco: 0, navi: [], onde: [], mandati: 0, cuori: 3, punti: 0, cacciate: 0, salvate: 0, tutte: 0, id: 0, finita: null });
export function comincia(s, n) { Object.assign(s, { notte: n, t: 0, navi: [], onde: [], mandati: 0, finita: null, carica: 0, tiene: false, stanco: 0 }); return s; }
/** L’onda che nasce da un colpo: da 0,7 a 3 metri. */
export const altezza = (carica) => 0.7 + 2.3 * Math.min(1, carica);
export const resta = (h, r) => h * Math.exp(-r / 30);
/** Il colpo sull’acqua. */
export function colpisci(s) { if (s.stanco > 0) { s.tiene = false; s.carica = 0; return null; } const o = { x: s.x, z: GIGANTE - 2.4, r: 0, h: altezza(s.carica), presi: new Set(), girate: 0 }; s.onde.push(o); s.stanco = 0.42; s.carica = 0; s.tiene = false; return o; }
/** Un passo di tempo. Torna gli eventi: { che, nave, onda }. */
export function passo(s, dt) {
  const ev = [], N = NOTTI[s.notte]; if (s.finita) return ev; s.t += dt; s.stanco = Math.max(0, s.stanco - dt); if (s.tiene && !s.stanco) s.carica = Math.min(1, s.carica + dt / 1.15);
  const d = s.meta - s.x; s.x += Math.sign(d) * Math.min(Math.abs(d), (s.tiene ? 7.5 : 10) * dt);
  while (s.mandati < N.arrivi.length && N.arrivi[s.mandati][0] <= s.t) { const [, tipo, x] = N.arrivi[s.mandati++]; const n = { id: ++s.id, tipo, x: x * (LARGO - 2), z: LONTANO, vx: 0, vz: 0, coraggio: NAVI[tipo].coraggio, stato: "viene", ry: 0, rolla: 0, t: 0 }; s.navi.push(n); ev.push({ che: "arriva", nave: n }); }
  for (const o of s.onde) { o.r += VELOCE * dt; for (const n of s.navi) { if (o.presi.has(n.id) || n.stato === "giu") continue; const D = Math.hypot(n.x - o.x, n.z - o.z); if (o.r < D - 0.8) continue; o.presi.add(n.id); if (n.stato === "fugge") continue; const f = resta(o.h, D), T = NAVI[n.tipo], ux = (n.x - o.x) / (D || 1), uz = (n.z - o.z) / (D || 1); n.vx += ux * f * 2.6 / T.massa; n.vz += Math.min(-0.2, uz) * f * 4.2 / T.massa; n.rolla = Math.min(0.9, f * 0.34) * (ux >= 0 ? 1 : -1);
      if (T.amica) { if (f > T.coraggio) { n.stato = "giu"; s.cuori--; ev.push({ che: "amica", nave: n, onda: o }); } else ev.push({ che: "dondola", nave: n, onda: o }); continue; }
      n.coraggio -= f; if (n.coraggio <= 0) { n.stato = "fugge"; o.girate++; s.cacciate++; const p = T.punti + (o.girate > 1 ? 10 * (o.girate - 1) : 0); s.punti += p; ev.push({ che: "fugge", nave: n, onda: o, punti: p }); } else ev.push({ che: "presa", nave: n, onda: o }); } }
  s.onde = s.onde.filter((o) => o.r < 74);
  for (const n of s.navi) { const T = NAVI[n.tipo]; n.t += dt; const a = Math.exp(-0.9 * dt); n.vx *= a; n.vz *= a; n.rolla *= Math.exp(-1.6 * dt); const v = n.stato === "viene" ? T.vel : n.stato === "fugge" ? -T.vel * 2.6 : 0; if (n.stato === "fugge") n.ry += (Math.PI - n.ry) * Math.min(1, dt * 1.4); else if (n.stato === "viene" && T.amica) n.x += (Math.sign(n.x || 1) * (LARGO - 1.5) - n.x) * dt * 0.05; n.x = Math.max(-LARGO, Math.min(LARGO, n.x + n.vx * dt)); n.z += (v + n.vz) * dt;
    if (n.stato === "viene" && n.z > PORTO) { n.stato = "fuori"; if (T.amica) { s.salvate++; s.punti += T.punti; ev.push({ che: "salva", nave: n }); } else { s.cuori--; ev.push({ che: "sbarca", nave: n }); } } if (n.stato === "giu" && n.t > 0) { n.giu = (n.giu || 0) + dt; if (n.giu > 4) n.stato = "fuori"; } if (n.stato === "fugge" && n.z < LONTANO + 2) n.stato = "fuori"; }
  s.navi = s.navi.filter((n) => n.stato !== "fuori");
  if (s.cuori <= 0) s.finita = "persa"; else if (s.mandati >= N.arrivi.length && !s.navi.some((n) => n.stato === "viene")) s.finita = "vinta"; return ev;
}
export const voto = (s) => s.finita === "persa" ? ["Il porto è preso", "Le navi sono passate. Ma le leggende si raccontano più volte: riprova."] : s.cuori === 3 && s.punti >= 430 ? ["Il più piccolo di Barletta", "Nessuna nave è passata e nessun pescatore si è bagnato. Che paura, quelli grandi."] : s.cuori === 3 ? ["Il porto dorme tranquillo", "Nessuna nave è passata. Al mattino, solo la piazza un po’ bagnata."] : s.cuori === 2 ? ["Una notte difficile", "Il porto ha retto. Qualcuno al molo ha ancora i capelli dritti."] : ["Per un soffio", "Il porto ha retto, ma di poco. Eraclio non ne parla volentieri."];
