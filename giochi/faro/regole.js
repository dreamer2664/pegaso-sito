/* Regole di «Faro», senza schermo. Il mare: x da −26 a 26, z da −96 (il largo) a −16 (la bocca del porto, fra due moli a x = ±5). */
export const LARGO = 26, LONTANO = -96, BOCCA = -17, MOLO = 5, FASCIO = 6.4;
/** Una notte: scogli [x, z, raggio], arrivi [secondo, x], quanto spinge il vento, quanto si restringe il fascio, chi non ha lanterna. */
export const NOTTI = [
  { nome: "Libeccio", vento: 0.5, vista: 1, scogli: [[-9, -36, 3], [10, -44, 3.4], [1, -62, 2.8]], arrivi: [[0.5, 2], [6, -16], [13, 15], [20, -6], [22, 8]] },
  { nome: "Nebbia", vento: -0.35, vista: 0.74, scogli: [[7, -33, 3], [-12, -40, 3.4], [-3, -54, 3], [14, -62, 3.2]], arrivi: [[0.5, -8], [4, 12], [11, 0], [13, -18], [21, 6], [23, 18]] },
  { nome: "La barca senza lume", vento: 0.7, vista: 0.9, scogli: [[-7, -32, 2.8], [9, -36, 3], [-15, -50, 3.4], [2, -52, 3], [15, -60, 3.2]], arrivi: [[0.5, 10], [3, -14], [10, 1], [12, 17], [20, -8], [22, 12], [27, -13, "cosimo"]] },
];
export const TOTALE = NOTTI.reduce((n, a) => n + a.arrivi.length, 0);
export const nuova = () => ({ notte: 0, t: 0, luce: [0, -40], barche: [], mandate: 0, salve: 0, perse: 0, cosimo: null, campana: 0, finita: false, id: 0 });
export function comincia(s, n) { Object.assign(s, { notte: n, t: 0, barche: [], mandate: 0, finita: false, campana: 0 }); return s; }
export const raggioFascio = (s) => FASCIO * NOTTI[s.notte].vista;
/** La rotta buona: fra molte direzioni prende quella che porta alla bocca e tiene largo da scogli e barche (come la folla di Recast/Detour). */
export function rotta(b, N, altre) { const dx = 0 - b.x, dz = BOCCA + 1 - b.z, l = Math.hypot(dx, dz) || 1, meta = Math.atan2(dx, dz); let best = 1e9, a = meta; for (let i = -9; i <= 9; i++) { const q = meta + i * 0.17, ux = Math.sin(q), uz = Math.cos(q); let c = Math.abs(i) * 0.16 + Math.abs(Math.atan2(Math.sin(q - b.ry), Math.cos(q - b.ry))) * 0.35; for (const [x, z, r] of N.scogli) { const rx = x - b.x, rz = z - b.z, t = Math.max(0, Math.min(15, rx * ux + rz * uz)), d = Math.hypot(rx - ux * t, rz - uz * t) - r - 2.1; if (d < 1.6 && t > 0) c += (1.6 - d) * (3.2 - t * 0.14); } for (const o of altre) { if (o === b || o.stato !== "viene") continue; const d = Math.hypot(o.x - b.x - ux * 4, o.z - b.z - uz * 4); if (d < 4.5) c += (4.5 - d) * 0.5; } if (l < 14) c += Math.abs(b.x + ux * Math.min(l, 6)) * 0.22; if (c < best) { best = c; a = q; } } return a; }
/** Un passo. Torna gli eventi { che, barca }. */
export function passo(s, dt) {
  const ev = [], N = NOTTI[s.notte], R = raggioFascio(s); if (s.finita) return ev; s.t += dt; s.campana = Math.max(0, s.campana - dt);
  while (s.mandate < N.arrivi.length && N.arrivi[s.mandate][0] <= s.t) { const [, x, chi] = N.arrivi[s.mandate++]; const b = { id: ++s.id, x, z: LONTANO, ry: 0, vede: 0.35, stato: "viene", chi, t: 0, ondeggia: s.id * 1.7, luce: 0 }; s.barche.push(b); ev.push({ che: "arriva", barca: b }); }
  for (const b of s.barche) {
    b.t += dt; if (b.stato !== "viene") { b.fine = (b.fine || 0) + dt; if (b.stato === "porto") { b.z += 3 * dt; b.x *= Math.exp(-dt); b.ry *= Math.exp(-dt * 2); } continue; }
    const d = Math.hypot(b.x - s.luce[0], b.z - s.luce[1]), ora = d < R || s.campana > 0; if (ora) { if (b.vede < 0.12) ev.push({ che: "vista", barca: b }); b.vede = Math.min(1, b.vede + dt * 1.5); } else b.vede = Math.max(0, b.vede - dt * 0.105); b.luce = ora ? 1 : 0;
    const vuole = b.vede > 0 ? rotta(b, N, s.barche) : Math.sin(b.t * 0.23 + b.ondeggia) * 0.55 - Math.sign(b.x) * 0.12, dif = Math.atan2(Math.sin(vuole - b.ry), Math.cos(vuole - b.ry)); b.ry += Math.max(-1, Math.min(1, dif * 2)) * dt * (b.vede > 0 ? 1 : 0.35);
    const v = b.vede > 0 ? 3.2 : 2.5; b.x += (Math.sin(b.ry) * v + N.vento * (b.vede > 0 ? 0.25 : 1)) * dt; b.z += Math.cos(b.ry) * v * dt; b.x = Math.max(-LARGO, Math.min(LARGO, b.x));
    const urto = N.scogli.some(([x, z, r]) => Math.hypot(x - b.x, z - b.z) < r + 0.9) || (b.z > BOCCA - 1.5 && Math.abs(b.x) > MOLO - 1);
    if (urto) { b.stato = "arenata"; s.perse++; if (b.chi) s.cosimo = false; ev.push({ che: "urto", barca: b }); } else if (b.z > BOCCA) { b.stato = "porto"; s.salve++; if (b.chi) s.cosimo = true; ev.push({ che: "porto", barca: b }); }
  }
  s.barche = s.barche.filter((b) => !(b.stato === "porto" && b.fine > 5)); if (s.mandate >= N.arrivi.length && !s.barche.some((b) => b.stato === "viene")) s.finita = true; return ev;
}
export const voto = (s) => s.salve === TOTALE ? ["Tutte a casa", "Diciotto barche, diciotto cene. Nessuno dormirà, ma per la contentezza."] : s.salve >= TOTALE - 2 ? ["Una notte buona", "Quasi tutte in porto. Per chi si è incagliato è uscita la lancia di soccorso: tutti salvi, un po’ bagnati."] : s.salve >= TOTALE / 2 ? ["Una notte lunga", "La lancia di soccorso ha fatto avanti e indietro. Gli uomini sono tutti salvi, le barche no."] : ["Mare grosso", "Troppe barche al buio troppo a lungo. La lancia di soccorso ha riportato a terra tutti: domani si riparano gli scafi."];
