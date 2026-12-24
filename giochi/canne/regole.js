/* Regole di «Canne», senza schermo. Il centro cartaginese cede piano, la cavalleria gira intorno, gli Africani chiudono.
   sacca: da +1 (arco spinto in avanti) a -1 (sacca profonda). tenuta: da 1 a 0, a zero la linea si spezza. */
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const nuova = (seme = 0.3) => ({ t: 0, sacca: 1, tenuta: 1, cedi: 0.4, seme, asdrubale: 0, ta: 0, africani: 0, tf: 0, retro: 0, esito: null, perse: 0 });
/** Quanto spingono i Romani: a ondate, mai uguali, sempre di più. */
export const spinta = (s) => lim(0.42 + 0.0035 * s.t + 0.2 * Math.sin(s.t * 0.52 + s.seme * 6.28) + 0.1 * Math.sin(s.t * 1.13 + s.seme * 17), 0.12, 0.92);
export const FASCIA = 0.15;
/* Asdrubale: 0 aspetta, 1 carica la cavalleria romana, 2 libero, 3 passa dietro e aiuta i Numidi, 4 libero, 5 piomba alle spalle, 6 arrivato */
export const TEMPI = { 1: 13, 3: 14, 5: 6 }, CHIUDE = 6;
export function ordina(s, chi) { if (s.esito) return false; if (chi === "asdrubale" && [0, 2, 4].includes(s.asdrubale)) { s.asdrubale++; s.ta = 0; return true; } if (chi === "africani" && !s.africani && s.t > 4) { s.africani = 1; s.tf = 0; return true; } return false; }
export function passo(s, dt) {
  if (s.esito) return s; s.t += dt; const p = spinta(s), d = s.cedi - p, fuori = Math.max(0, Math.abs(d) - FASCIA);
  /* se cede troppo poco lo travolgono, se cede troppo sembra una fuga */ s.tenuta = lim(s.tenuta - fuori * (d < 0 ? 0.34 : 0.42) * dt + (fuori ? 0 : 0.022 * dt), 0, 1); s.sacca = Math.max(-1.12, s.sacca - Math.min(s.cedi, p + 0.12) * 0.066 * dt * (s.africani ? 0.35 : 1));
  if (s.sacca <= -1) s.tenuta = lim(s.tenuta - 0.11 * dt, 0, 1); /* la sacca è piena: la linea è sottile */
  s.ta += dt; if (TEMPI[s.asdrubale] && s.ta >= TEMPI[s.asdrubale]) { s.asdrubale++; s.ta = 0; } if (s.asdrubale === 6) s.retro = Math.min(1, s.retro + dt / 3);
  if (s.africani) { s.tf += dt; if (s.tf >= CHIUDE && (s.asdrubale === 6 && s.retro >= 1 || s.tf > CHIUDE + 16)) s.esito = "chiusa"; }
  if (s.tenuta <= 0) s.esito = "rotta"; return s;
}
/** Quanti Romani restano nella sacca, su cento. Conta la profondità quando le ali si chiudono, se dietro c'è la cavalleria e quanto è salda la linea. */
export const accerchiati = (s) => s.esito === "rotta" ? 0 : Math.round(lim(-(s.chiusaA ?? s.sacca), 0, 1) * 62 + (s.asdrubale === 6 ? 24 : 0) + s.tenuta * 14);
export const voto = (n, e) => e === "rotta" ? ["La linea si è spezzata", "Il centro ha ceduto di schianto e i Romani sono passati. Resta nella fascia chiara: cedi quanto spingono, non di più."] : n >= 92 ? ["Come Annibale", "La sacca è chiusa da ogni lato. Per secoli molti generali hanno provato a ripetere questa manovra."] : n >= 75 ? ["Accerchiamento", "Quasi nessuno è uscito dalla sacca."] : n >= 50 ? ["Vittoria a metà", "Molti sono scappati. Aspetta che la sacca sia profonda, con la cavalleria già alle spalle."] : ["Trappola vuota", "Hai chiuso troppo presto: i Romani non erano ancora dentro."];
