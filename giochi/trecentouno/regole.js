/* Le freccette: dove cade un punto del bersaglio e quanto si rischia. Misure in centimetri dal centro. */
export const SETTORI = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export const ANELLI = [{ r: 0, m: 0, nome: "Centro rosso", secco: 50 }, { r: 1.25, m: 0, nome: "Centro verde", secco: 25 }, { r: 6.4, m: 1, nome: "Singolo" }, { r: 10.65, m: 3, nome: "Triplo" }, { r: 13.7, m: 1, nome: "Singolo" }, { r: 16.45, m: 2, nome: "Doppio" }];
/** Dal punto toccato alla mira. Gli anelli stretti sono un po' più larghi al tocco. */
export function mira(x, y) { const r = Math.hypot(x, y), a = r < 0.95 ? 0 : r < 2.7 ? 1 : r < 9.3 ? 2 : r < 12 ? 3 : r < 15.2 ? 4 : r < 18.6 ? 5 : -1; return a < 0 ? null : { a, s: ((Math.round(Math.atan2(x, y) / (Math.PI / 10)) % 20) + 20) % 20 }; }
export const valore = ({ a, s }) => ANELLI[a].secco || SETTORI[s] * ANELLI[a].m;
export const nome = (t) => (ANELLI[t.a].secco ? ANELLI[t.a].nome : `${ANELLI[t.a].nome} ${SETTORI[t.s]}`);
export const punto = ({ a, s }) => { const t = s * (Math.PI / 10); return [Math.sin(t) * ANELLI[a].r, Math.cos(t) * ANELLI[a].r]; };
/** Più vale, più è dura: quante risposte e quanti secondi. */
export const prova = (t) => { const v = ANELLI[t.a]; return v.secco === 50 ? { n: 4, s: 7 } : v.secco || v.m === 3 ? { n: 4, s: 10 } : v.m === 2 ? { n: 3, s: 12 } : { n: 2, s: 15 }; };
/** Quello che resta dopo un tiro buono: sotto zero il tiro non vale. */
export const resto = (r, v) => (v > r ? r : r - v);
/** Il miglior bersaglio ancora libero che non fa sballare; se si può, nello stesso tipo di anello. */
export function libero(presi, resta, m = 3) { let meglio = null, val = -1; for (let a = 0; a < 6; a++) for (let s = 0; s < 20; s++) { const t = { a, s }, q = ANELLI[a], v = valore(t); if (presi.has(q.secco ? "c" + a : s) || v > resta) continue; const p = v + (q.m === m ? 1000 : 0); if (p > val) { val = p; meglio = t; } } return meglio; }
