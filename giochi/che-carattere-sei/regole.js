/* Quindici duelli: ogni coppia di caratteri si incontra una volta sola. Senza schermo. */
import { pescaGruppi } from "../comune/puri.js?v=5e3c44ca";
/** Un duello per ogni coppia di caratteri. */
export const scegli = (duelli, visti, caso) => pescaGruppi(duelli, (d) => d.v.join(), 1, visti, caso);
/** Mette in fila i duelli evitando, finché si può, lo stesso carattere due volte di seguito. */
export function fila(duelli, mescola) { let meglio = null, minimo = 99; for (let k = 0; k < 60; k++) { const o = mescola(duelli.map((_, i) => i)); let n = 0; for (let i = 1; i < o.length; i++) { const a = duelli[o[i - 1]].v, b = duelli[o[i]].v; if (b.some((x) => a.includes(x))) n++; } if (n < minimo) { minimo = n; meglio = o; } } return meglio; }
/** esiti: [[vincente, perdente], …] in ordine. Torna i caratteri dal primo all'ultimo con le vittorie. A pari merito: scontri diretti, poi chi ha vinto per ultimo. */
export function classifica(nomi, esiti) { const v = Object.fromEntries(nomi.map((n) => [n, 0])), u = Object.fromEntries(nomi.map((n) => [n, -1])); esiti.forEach(([a], i) => { v[a]++; u[a] = i; }); const max = {}; for (const n of nomi) max[n] = esiti.filter(([a, b]) => a === n && v[b] === v[n]).length; return nomi.slice().sort((a, b) => v[b] - v[a] || max[b] - max[a] || u[b] - u[a]).map((n) => [n, v[n]]); }
