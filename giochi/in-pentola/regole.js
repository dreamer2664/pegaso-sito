import { pesca, mescola, dado } from "../comune/puri.js?v=67603605";
export const QUANTI = 8, MASSIMO = QUANTI * 5;
export const scaletta = (P, visti, caso = dado) => pesca(P.length, QUANTI, visti, caso);
/** Il piatto e tre dello stesso gruppo, scelti fra quelli che hanno più ingredienti in comune. */
export function scelte(P, i, caso = dado) { const mio = new Set(P[i][2].map((x) => x[0])), l = mescola(P.map((_, j) => j).filter((j) => j !== i && P[j][1] === P[i][1]), caso).map((j) => [j, P[j][2].filter((x) => mio.has(x[0])).length]).sort((a, b) => b[1] - a[1]); const vicini = l.slice(0, 2).map((x) => x[0]), altri = l.slice(2); return mescola([i, ...vicini, altri[Math.floor(caso() * altri.length)][0]], caso); }
/** Con un ingrediente solo vale 5, con tutti vale 1. */
export const vale = (n) => 6 - n;
export const voto = (p) => p >= 30 ? ["Chef stellato", "Ti basta il profumo."] : p >= 21 ? ["Cuoco di casa", "Se inviti a cena, veniamo."] : p >= 12 ? ["Aiuto cuoco", "Il mestolo lo tieni bene. Il resto arriva."] : ["Pizza d’asporto", "Va benissimo anche così. Il numero ce l’hai."];
