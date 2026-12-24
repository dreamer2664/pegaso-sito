import { dado, mescola } from "../comune/puri.js?v=319d494f";
export const QUANTI = 10, ITALIA = 301340;
const prendi = (l, n, visti, caso) => { const m = mescola(l, caso); return [...m.filter((i) => !visti.includes(i)), ...m.filter((i) => visti.includes(i))].slice(0, n); };
/** Cinque facili, tre medi, due difficili. */
export const scaletta = (P, visti, caso = dado) => [1, 2, 3].flatMap((l, q) => prendi(P.map((_, i) => i).filter((i) => P[i][4] === l), [5, 3, 2][q], visti, caso));
/** Quattro nomi: quello giusto e tre dello stesso continente, se bastano. */
export function nomi(P, g, caso = dado) { const s = mescola(P.map((_, i) => i).filter((i) => i !== g && P[i][3] === P[g][3]), caso), a = mescola(P.map((_, i) => i).filter((i) => P[i][3] !== P[g][3]), caso); return mescola([g, ...[...s, ...a].slice(0, 3)], caso); }
export const punti = (sbagli) => Math.max(0, 3 - sbagli);
const nu = (x) => x.toLocaleString("it-IT", { maximumFractionDigits: x < 10 ? 1 : 0 });
export function quanto(p) { const r = p[2] / ITALIA; return p[0] === "Italia" ? "Casa nostra, stivale compreso." : r > 1.15 ? `Grande ${nu(r)} volte l’Italia.` : r > 0.87 ? "Grande più o meno come l’Italia." : 1 / r < 1.5 ? "Un po’ più piccolo dell’Italia." : `Dentro l’Italia ci starebbe ${nu(1 / r)} volte.`; }
/** Distanza dal bordo dentro la forma (0 fuori), su una griglia n × n di pieni e vuoti. */
export function distanze(pieno, n) {
  const G = 1e6, f = new Float32Array(n * n).map((_, i) => (pieno[i] ? G : 0)), riga = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), d = new Float32Array(n), una = () => { let k = 0; v[0] = 0; z[0] = -G; z[1] = G; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (riga[q] + q * q - riga[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = G; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + riga[v[k]]; } };
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) riga[y] = f[y * n + x]; una(); for (let y = 0; y < n; y++) f[y * n + x] = d[y]; } for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) riga[x] = f[y * n + x]; una(); for (let x = 0; x < n; x++) f[y * n + x] = Math.sqrt(d[x]); } return f;
}
export const voto = (p) => p === 30 ? ["Pasticciere geografo", "Dieci biscotti interi. Nemmeno una briciola sul piatto."] : p >= 23 ? ["Mano da cartografo", "Riconosci i confini anche fatti di pasta frolla."] : p >= 15 ? ["Buona infornata", "Qualche morso di troppo, ma il mondo lo conosci."] : p >= 7 ? ["Impasto da riposare", "Le coste frastagliate ingannano. Guarda prima la punta più lunga."] : ["Molte briciole", "Almeno la merenda è riuscita. Un’altra teglia?"];
