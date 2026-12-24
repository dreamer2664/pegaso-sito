/* Regole di «La Disfida», senza schermo. Tredici contro tredici: ogni carriera toglie di sella qualcuno, da una parte o dall'altra.
   Coordinate del bersaglio in metri, nel piano dell'avversario: x a destra, y in alto, zero sul petto. */
export const TANTI = 13, ELMO = { x: 0.02, y: 0.56, r: 0.2 }, PETTO = { x: 0, y: 0.08, rx: 0.3, ry: 0.42 }, TARGA = { rx: 0.27, ry: 0.33 };
export const POSTI = [[-0.12, 0.1], [0.16, 0.34], [-0.1, -0.28], [0.2, -0.05], [-0.16, 0.42]]; /* dove tiene lo scudo */
/** Che cosa colpisce una lancia che arriva in (x, y) con lo scudo in s. */
export function colpo(x, y, s) { const t = Math.abs(x - s[0]) < TARGA.rx && Math.abs(y - s[1]) < TARGA.ry; if (Math.hypot(x - ELMO.x, y - ELMO.y) < ELMO.r && !(t && y < 0.48)) return "elmo"; if (t) return "scudo"; if (((x - PETTO.x) / PETTO.rx) ** 2 + ((y - PETTO.y) / PETTO.ry) ** 2 < 1) return "petto"; return "vuoto"; }
/** [francesi a terra, italiani a terra] */
export const ESITI = { elmo: [3, 0], petto: [2, 0], scudo: [2, 1], vuoto: [0, 2] };
export const nuovo = () => ({ noi: TANTI, loro: TANTI, carriere: 0, colpi: [] });
export function carriera(g, c) { const [a, b] = ESITI[c]; g.loro = Math.max(0, g.loro - a); g.noi = Math.max(0, g.noi - b); g.carriere++; g.colpi.push(c); return g; }
export const finita = (g) => g.loro === 0 || g.noi === 0;
/** Quanto trema la punta: cresce con le carriere e con il tempo a lancia bassa (pesa). */
export const tremito = (n, bassa) => 0.055 + 0.011 * Math.min(n, 7) + 0.05 * Math.max(0, bassa - 1.6);
export const punti = (g) => g.noi === 0 ? 0 : g.noi * 10 + Math.max(0, 9 - g.carriere) * 15;
export const voto = (g) => g.noi === 0 ? ["Hanno vinto i Francesi", "Nel 1503 andò al contrario. Abbassa la lancia più tardi: pesa, e dopo un po’ la punta trema."] : g.noi >= 12 ? ["Capitano", "Quasi tutti ancora in sella, come nel racconto dei vincitori."] : g.noi >= 8 ? ["Vittoria netta", "I tredici rientrano a Barletta con i prigionieri."] : ["Vittoria sofferta", "Per perdere meno uomini cerca il punto che lo scudo lascia scoperto."];
