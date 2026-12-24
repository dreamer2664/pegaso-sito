import { dado, mescola } from "../comune/puri.js?v=67603605";
export const LASTRE = 12, VITE = 3;
/** Dodici salti: cinque facili, quattro medi, tre difficili, più le riserve per chi cade. */
export function scaletta(D, visti, caso = dado) { const g = (l, n) => { const m = mescola(D.map((_, i) => i).filter((i) => D[i][4] === l), caso); return [...m.filter((i) => !visti.includes(i)), ...m.filter((i) => visti.includes(i))].slice(0, n); }; return [...g(1, 5), ...g(2, 5), ...g(3, 4)]; }
/** Da che parte sta la lastra buona: 0 sinistra, 1 destra, mai più di tre volte di fila la stessa. */
export function lati(n, caso = dado) { const o = []; for (let i = 0; i < n; i++) { let l = caso() < 0.5 ? 0 : 1; if (i > 2 && o[i - 1] === l && o[i - 2] === l && o[i - 3] === l) l = 1 - l; o.push(l); } return o; }
export const voto = (p) => p >= 12 ? ["Imperatore dei ghiacci", "Dall’altra parte senza affogare. La colonia ti aspetta con il pesce."] : p >= 8 ? ["Passo sicuro", "La riva si vedeva già. Ancora qualche lastra."] : p >= 4 ? ["Zampe bagnate", "Gli animali sorprendono sempre. Adesso però ne sai di più."] : ["Tuffo polare", "Niente paura: i pinguini nuotano benissimo."];
