/* Regole di «Fuochi», senza schermo. Ogni bomba sale, resta un attimo in cima e poi ricade. Chi la tocca la fa sbocciare; il fiore accende le bombe dello stesso colore che gli stanno dentro. */
export const COLORI = { oro: "#ffc24a", rosso: "#ff4a4a", verde: "#4ff09a", viola: "#b07aff" }, NOMI = Object.keys(COLORI);
export const SALE = 1.35, RESTA = 2.3, GIUSTO = 0.42;
/** quadri: [secondo, colore, x, y, forma]. x e y in metri; la zattera sta in x = 0, y = 0. */
export const QUADRI = [
  { nome: "Primo quadro", lanci: [[0.4, "oro", 0, 27, "peonia"], [3.4, "rosso", -7, 31, "peonia"], [5.6, "rosso", 5, 29, "peonia"], [8.6, "verde", -6, 24, "anello"], [9.4, "verde", 1, 30, "peonia"], [10.2, "verde", 8, 25, "anello"], [14, "oro", -8, 33, "salice"], [14.6, "oro", 0, 25, "peonia"], [15.2, "oro", 8, 33, "salice"]] },
  { nome: "Secondo quadro", lanci: [[0.4, "viola", -8, 26, "peonia"], [0.9, "viola", -1, 32, "anello"], [1.4, "viola", 6, 26, "peonia"], [4.6, "rosso", 7, 33, "peonia"], [5, "verde", -7, 30, "peonia"], [5.4, "rosso", 1, 27, "anello"], [5.9, "verde", -1, 36, "peonia"], [9.4, "oro", -9, 27, "peonia"], [9.8, "oro", -3, 33, "peonia"], [10.2, "oro", 3, 27, "peonia"], [10.6, "oro", 9, 33, "peonia"], [14.4, "rosso", -6, 35, "salice"], [14.8, "viola", 6, 35, "salice"], [15.2, "rosso", 0, 26, "peonia"], [15.6, "viola", -8, 25, "anello"], [16, "rosso", 7, 25, "anello"]] },
  { nome: "Il finale", lanci: [[0.3, "verde", -9, 29, "peonia"], [0.6, "verde", -3, 24, "anello"], [0.9, "verde", 3, 30, "peonia"], [1.2, "verde", 9, 25, "anello"], [4, "rosso", -5, 34, "peonia"], [4.2, "oro", 5, 34, "peonia"], [4.6, "rosso", 0, 28, "peonia"], [4.8, "oro", -7, 26, "anello"], [5.2, "oro", 9, 27, "peonia"], [5.6, "rosso", -9, 37, "salice"], [8.6, "viola", 0, 37, "peonia"], [8.9, "viola", -6, 31, "peonia"], [9.2, "viola", 6, 31, "peonia"], [9.5, "viola", -9, 24, "anello"], [9.8, "viola", 9, 24, "anello"], [10.1, "viola", 0, 25, "peonia"], [13.4, "oro", -8, 28, "peonia"], [13.6, "rosso", 8, 28, "peonia"], [13.8, "oro", -2, 34, "peonia"], [14, "rosso", 2, 25, "peonia"], [14.2, "oro", 6, 36, "salice"], [14.4, "rosso", -7, 37, "salice"], [14.7, "oro", 0, 29, "anello"]] },
];
export const LANCI = QUADRI.reduce((n, q) => n + q.lanci.length, 0);
export const nuova = () => ({ quadro: 0, t: 0, bombe: [], mandate: 0, punti: 0, perfetti: 0, aperte: 0, perse: 0, catena: 0, meglio: 0, finita: false, id: 0, lento: 0, ultimo: null });
export function comincia(s, n) { Object.assign(s, { quadro: n, t: 0, bombe: [], mandate: 0, finita: false }); return s; }
/** Dove sta una bomba al tempo t dal lancio. */
export function posto(b) { const u = Math.min(1, b.t / SALE), e = 1 - (1 - u) ** 2.4, g = Math.max(0, b.t - SALE - RESTA * 0.55); return [b.x * e, b.y * e - g * g * 2.4]; }
/** Quanto è matura: 0 in salita, 1 nel momento giusto, poi cala. */
export const cerchio = (b) => Math.max(0, 1 - Math.max(0, b.t - SALE * 0.55) / (SALE * 0.45 + RESTA * 0.42));
export const giusta = (b) => Math.abs(b.t - (SALE + RESTA * 0.42)) < GIUSTO;
export const largo = (b) => ({ peonia: 8.2, anello: 9.6, salice: 9 })[b.forma] * (b.perfetta ? 1.18 : 0.86);
/** Fa sbocciare una bomba. Torna la bomba, o null se è ancora troppo bassa. */
export function apri(s, b, catena = 1) { if (b.stato !== "viva" || b.t < SALE * 0.6) return null; b.stato = "aperta"; b.perfetta = catena > 1 || giusta(b); b.catena = catena; b.nata = 0; b.presi = false; s.aperte++; if (b.perfetta && catena === 1) s.perfetti++; const p = (b.perfetta ? 20 : 10) * catena; s.punti += p; b.punti = p; s.meglio = Math.max(s.meglio, catena); return b; }
/** Quanti secondi resta calda la miccia: chi apre un altro fiore dello stesso colore prima che si spenga allunga la catena. */
export const CALDA = 0.9;
/** Aprire a mano: dito, trascinamento o tasto. Se la miccia di quel colore è ancora calda la catena continua, altrimenti ne comincia una nuova. */
export function accendi(s, b) { const u = s.ultimo, c = u && u.colore === b.colore && u.nata < CALDA ? u.catena + 1 : 1, r = apri(s, b, c); if (r) s.ultimo = r; return r; }
/** Le bombe che si passerebbero la fiamma se adesso si aprisse questa: servono a disegnare i fili fra i fiori. */
export const vicine = (s, b) => s.bombe.filter((c) => c !== b && c.stato === "viva" && c.colore === b.colore && c.t > SALE * 0.6 && Math.hypot(posto(c)[0] - posto(b)[0], posto(c)[1] - posto(b)[1]) < largo({ forma: b.forma, perfetta: true }));
export function passo(s, dt) {
  const ev = [], Q = QUADRI[s.quadro]; if (s.finita) return ev; s.t += dt;
  while (s.mandate < Q.lanci.length && Q.lanci[s.mandate][0] <= s.t) { const [, colore, x, y, forma] = Q.lanci[s.mandate++]; const b = { id: ++s.id, colore, x, y, forma, t: 0, stato: "viva" }; s.bombe.push(b); ev.push({ che: "lancio", b }); }
  for (const b of s.bombe) { if (b.stato === "viva") { b.t += dt; if (b.t > SALE + RESTA) { b.stato = "persa"; s.perse++; ev.push({ che: "persa", b }); } } else if (b.stato === "aperta") { b.nata += dt; if (!b.presi && b.nata > 0.22) { b.presi = true; const [x, y] = posto(b), R = largo(b); for (const c of s.bombe) { if (c.stato !== "viva" || c.colore !== b.colore) continue; const [u, v] = posto(c); if (Math.hypot(u - x, v - y) < R && apri(s, c, b.catena + 1)) { s.ultimo = c; ev.push({ che: "catena", b: c }); } } } if (b.nata > 4) b.stato = "spenta"; } }
  s.bombe = s.bombe.filter((b) => b.stato === "viva" || b.stato === "aperta"); if (s.mandate >= Q.lanci.length && !s.bombe.some((b) => b.stato === "viva" || b.nata < 1.6)) s.finita = true; return ev;
}
/** La bomba più matura fra quelle date. */
export const matura = (l) => l.filter((b) => b.stato === "viva" && b.t > SALE * 0.6).sort((a, b) => b.t - a.t)[0] || null;
export const voto = (s) => s.punti >= 2400 ? ["Fuochista", "Il porto ha applaudito in piedi. Mastro Rocco non ha sentito niente, ma ha visto tutte le mani."] : s.punti >= 1400 ? ["Che notte", "Sul molo nessuno guardava il telefono. Quasi nessuno."] : s.punti >= 700 ? ["Bella serata", "Qualche botto a vuoto, ma il cielo ha fatto la sua parte."] : ["Polvere bagnata", "Molte bombe sono tornate giù spente. Mastro Rocco dice che capita a tutti, la prima volta."];
