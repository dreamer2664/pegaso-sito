/* Le regole di Spiegato male, senza schermo. */
import { mescola } from "../comune/puri.js?v=2d72f7c9";
/** Da 100 a 20 punti in venti secondi; sotto non si scende. */
export const valore = (s) => Math.max(20, Math.round(100 - 4 * Math.max(0, s - 2)));
/** Tre titoli sbagliati ma credibili: prima quelli dello stesso genere. */
export function alternative(f, tutti, caso = Math.random) { const l = mescola(tutti.filter((x) => x[1] !== f[1]), caso); return [...l.filter((x) => x[3] === f[3]), ...l.filter((x) => x[3] !== f[3])].slice(0, 3).map((x) => x[1]); }
/** Righe di testo che stanno in una larghezza; `misura` dice quanto è larga una stringa. */
export function righe(t, largo, misura) { const o = []; let r = ""; for (const p of t.split(" ")) { const q = r ? r + " " + p : p; if (misura(q) > largo && r) { o.push(r); r = p; } else r = q; } return r ? [...o, r] : o; }
export function verdetto(p, n) { const q = p / (n * 100); return q > 0.8 ? ["Vivi in sala", "Riconosceresti un film anche dal rumore dei popcorn."] : q > 0.55 ? ["Abbonato in terza fila", "Ne hai visti tanti e te li ricordi quasi tutti."] : q > 0.3 ? ["Arrivi sempre a film iniziato", "Il senso lo prendi, il titolo un po’ meno."] : ["Ti sei addormentato ai titoli di testa", "Capita. Il buio, la poltrona, il popcorn."]; }
