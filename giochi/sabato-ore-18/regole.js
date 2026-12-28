/* Regole di «Sabato, ore 18», senza schermo: le prova scripts/giochi/collaudo_barletta.mjs. */
export const DURATA = 150, INIZIO = 18 * 60, FINE = 20 * 60, URTO = 4; /* secondi di volo; minuti del giornale; minuti persi in un urto */
export const ora = (t) => { const m = Math.min(FINE, Math.floor(INIZIO + (Math.max(0, t) / DURATA) * (FINE - INIZIO))); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
/** 100 a copia, 10 a corrente, 5 a passaggio radente, 2 per ogni minuto che avanza se le hai consegnate tutte. */
export const punti = ({ copie, correnti, radenti = 0, t, quante }) => copie * 100 + correnti * 10 + radenti * 5 + (copie === quante ? Math.max(0, Math.floor(FINE - INIZIO - (t / DURATA) * (FINE - INIZIO))) * 2 : 0);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Un passo di volo. s: { x, y, z, rotta, su, piega, v }. rotta 0 = nord (-z), positiva verso est. ix, iy: comando da -1 a 1. */
export function vola(s, ix, iy, dt) {
  const k = (r) => 1 - Math.exp(-dt * r); s.piega += (ix * 1.08 - s.piega) * k(4.2); s.su += (iy * 0.62 - 0.035 - s.su) * k(3.4); s.rotta += Math.sin(s.piega) * 1.12 * dt;
  s.v += (-Math.sin(s.su) * 24 - (s.v - 40) * 0.34) * dt; s.v = lim(s.v, 20, 96); if (s.y > 210) s.su = Math.min(s.su, (240 - s.y) * 0.02);
  const c = Math.cos(s.su); s.x += Math.sin(s.rotta) * c * s.v * dt; s.z -= Math.cos(s.rotta) * c * s.v * dt; s.y += Math.sin(s.su) * s.v * dt; return s;
}
/** La meta più vicina fra quelle senza giornale. */
export const prossima = (mete, fatte, s) => mete.map((m, i) => [Math.hypot(m.x - s.x, m.z - s.z), i]).filter(([, i]) => !fatte.includes(i)).sort((a, b) => a[0] - b[0])[0] || null;
export const consegnato = (m, a, b) => { /* fra due posizioni: così non si salta l'aquilone a tutta velocità */ const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l ? lim(((m.x - a.x) * dx + (m.z - a.z) * dz) / l, 0, 1) : 0; return Math.hypot(a.x + dx * t - m.x, a.z + dz * t - m.z) < m.r && b.y < m.h + 62; };
export const voto = (n, q) => n === q ? ["Edizione consegnata", "Tutta Barletta ha il giornale prima delle otto."] : n >= q * 0.7 ? ["Quasi tutta la città", "Qualcuno domenica verrà a chiederti la sua copia."] : n >= q * 0.4 ? ["Mezza Barletta legge", "L’altra metà guarda in su. Passa basso fra i palazzi: le correnti ti spingono."] : ["Le copie sono rimaste sull’aereo", "Segui gli aquiloni e passaci vicino: la copia scende da sola lungo il filo."];
