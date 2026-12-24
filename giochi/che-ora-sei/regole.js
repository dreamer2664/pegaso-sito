/* Dieci orari diventano un'ora sola. Senza schermo. Le ore dopo la mezzanotte sono 24, 25, 26… */
import { pescaGruppi } from "../comune/puri.js?v=5e3c44ca";
export const OROLOGI = ["sveglia", "parete", "tasca", "pendola", "taschino"];
/** Due domande per orologio, una sull'ora e una sul passo, dalla sveglia al taschino. */
export const scegli = (domande, visti, caso = Math.random) => pescaGruppi(domande, (d) => d[2] + d[0], 1, visti, caso).map((i) => [i, OROLOGI.indexOf(domande[i][2]) + caso() * 0.9]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
/** domanda: [asse, testo, orologio, da, a, mediana, scarto, fine]. Quanto ogni risposta si scosta da quella più comune. */
export function assi(domande, r) { const s = { t: [], r: [] }; domande.forEach((d, i) => { if (r[i] !== undefined) s[d[0]].push(Math.max(-2, Math.min(2, (r[i] - d[5]) / d[6]))); }); const m = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0); return [m(s.t), m(s.r)]; }
/* Soglie scelte con risposte simulate: ogni fascia esce circa una volta su sei. */
const S = [-0.3, 0.3], M = 0;
/** L'ora esatta (in minuti dalla mezzanotte) e la sua fascia: tre momenti della giornata per due passi, svelto o lento. */
export function ora(fasce, [t, r]) { const a = t < S[0] ? 0 : t < S[1] ? 1 : 2, f = fasce[a * 2 + (r < M ? 0 : 1)], q = a === 0 ? (t + 1.35) / 1.05 : a === 1 ? (t + 0.3) / 0.6 : (t - 0.3) / 1.05; return { fascia: f, minuti: Math.round(f.da + (f.a - f.da) * Math.max(0, Math.min(1, q))) % 1440 }; }
export const orario = (h) => { const m = Math.round(h * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
export const quando = (h) => { h %= 24; if (Math.abs(h - 12) < 0.004) return "mezzogiorno"; if (h < 0.004) return "mezzanotte"; return h < 5 ? "di notte" : h < 12 ? "di mattina" : h < 18 ? "di pomeriggio" : h < 23 ? "di sera" : "di notte"; };
