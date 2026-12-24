/* Gli scacchi che servono per un matto in una mossa. Caselle 0-63: a1 = 0, h1 = 7, a8 = 56. Niente arrocco né en passant: i problemi scelti non ne hanno. */
import { dado, mescola } from "../comune/puri.js?v=67e2ed3a";
export const QUANTI = 6, NOMI = { p: "pedone", n: "cavallo", b: "alfiere", r: "torre", q: "donna", k: "re" };
export const casa = (c) => "abcdefgh"[c % 8] + (1 + (c >> 3));
export const daCasa = (s) => "abcdefgh".indexOf(s[0]) + (s[1] - 1) * 8;
export function leggi(fen) { const T = Array(64).fill(null); fen.split("/").forEach((r, i) => { let c = 0; for (const x of r) if (x > "0" && x < "9") c += +x; else T[(7 - i) * 8 + c++] = x; }); return T; }
const bianco = (x) => x !== null && x < "a", RE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], CAV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
function verso(T, c, solo) {
  const p = T[c], w = bianco(p), t = p.toLowerCase(), f = c % 8, r = c >> 3, o = [], va = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8, metti = (x, y) => { if (!va(x, y)) return false; const d = y * 8 + x; if (T[d] === null) { o.push(d); return true; } if (bianco(T[d]) !== w) o.push(d); return false; };
  if (t === "p") { const s = w ? 1 : -1; if (!solo && va(f, r + s) && T[(r + s) * 8 + f] === null) { o.push((r + s) * 8 + f); if (r === (w ? 1 : 6) && T[(r + 2 * s) * 8 + f] === null) o.push((r + 2 * s) * 8 + f); } for (const d of [-1, 1]) if (va(f + d, r + s)) { const q = (r + s) * 8 + f + d; if (solo || (T[q] !== null && bianco(T[q]) !== w)) o.push(q); } return o; }
  if (t === "n" || t === "k") { for (const [a, b] of t === "n" ? CAV : RE) metti(f + a, r + b); return o; }
  for (const [a, b] of t === "r" ? RE.slice(0, 4) : t === "b" ? RE.slice(4) : RE) { let x = f + a, y = r + b; while (metti(x, y)) { x += a; y += b; } } return o;
}
export const muovi = (T, [a, b]) => { const N = T.slice(); N[b] = N[a]; N[a] = null; return N; };
/** Chi attacca il re del colore dato. */
export function scacco(T, w) { const re = T.indexOf(w ? "K" : "k"); return T.map((p, c) => c).filter((c) => T[c] !== null && bianco(T[c]) !== w && verso(T, c, true).includes(re)); }
export const mosse = (T, w, da = null) => { const o = []; for (let c = 0; c < 64; c++) if (T[c] !== null && bianco(T[c]) === w && (da === null || da === c)) for (const d of verso(T, c)) if (!scacco(muovi(T, [c, d]), w).length) o.push([c, d]); return o; };
/** Che cosa succede dopo la mossa: matto, oppure come se la cava l'altro. */
export function giudica(T, m, w) {
  const N = muovi(T, m), chi = scacco(N, !w), vie = mosse(N, !w); if (!chi.length) return { matto: false, perche: vie.length ? "Non è scacco: il re non se ne accorge nemmeno." : "Stallo! Il re non è sotto scacco e non può muoversi: è patta." };
  if (!vie.length) return { matto: true }; const mangia = vie.find((v) => chi.includes(v[1])), fugge = vie.find((v) => N[v[0]].toLowerCase() === "k"), v = fugge || mangia || vie[0], n = NOMI[N[v[0]].toLowerCase()];
  return { matto: false, via: v, perche: fugge ? (N[v[1]] ? `Scacco, ma il re mangia in ${casa(v[1])}.` : `Scacco, ma il re scappa in ${casa(v[1])}.`) : mangia ? `Scacco, ma ${n === "alfiere" ? "l’alfiere" : n === "torre" || n === "donna" ? "la " + n : "il " + n} ti mangia il pezzo.` : `Scacco, ma si mette in mezzo ${n === "alfiere" ? "l’alfiere" : n === "torre" || n === "donna" ? "la " + n : "il " + n}.` };
}
/** Dal più facile al più difficile, prima quelli mai visti. */
export function scaletta(P, visti, caso = dado) { const o = P.map((_, i) => i).sort((a, b) => P[a][4] - P[b][4]), n = o.length / QUANTI; return Array.from({ length: QUANTI }, (_, g) => { const f = o.slice(Math.floor(g * n), Math.floor((g + 1) * n)), a = mescola(f, caso); return a.find((i) => !visti.includes(i)) ?? a[0]; }); }
export const voto = (p) => p === 18 ? ["Gran maestro", "Sei matti al primo colpo. Il re avversario chiede asilo."] : p >= 13 ? ["Attacco vincente", "Vedi la mossa prima di toccare il pezzo. È così che si fa."] : p >= 7 ? ["Buon giocatore da circolo", "Qualche re è scappato, ma pochi. Guarda sempre dove può fuggire."] : p >= 3 ? ["Apertura coraggiosa", "Il trucco: prima cerca gli scacchi, poi controlla le case attorno al re."] : ["Il re ringrazia", "È scappato quasi sempre. Adesso però sai come fa."];
