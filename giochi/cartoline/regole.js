import { pesca, mescola, dado } from "../comune/puri.js?v=67603605";
export const QUANTI = 10, MASSIMO = QUANTI * 2;
export const scaletta = (C, visti, caso = dado) => pesca(C.length, QUANTI, visti, caso);
/** La giusta e tre dello stesso gruppo; mai due volte lo stesso luogo fra le sbagliate, se si può. */
export function scelte(C, i, caso = dado) { const l = mescola(C.map((_, j) => j).filter((j) => j !== i && C[j][4] === C[i][4]), caso), r = [], v = new Set([C[i][3]]); for (const j of l) if (r.length < 3 && !v.has(C[j][3])) { r.push(j); v.add(C[j][3]); } for (const j of l) if (r.length < 3 && !r.includes(j)) r.push(j); return mescola([i, ...r], caso); }
export const voto = (p) => p >= 18 ? ["Giramondo", "Con te la guida turistica resta in valigia."] : p >= 13 ? ["Viaggiatore", "Hai i timbri giusti sul passaporto."] : p >= 7 ? ["In gita", "Qualche monumento lo riconosci anche in bianco e nero. O quasi."] : ["Rimasto a casa", "La posta di oggi: tante cartoline e nessuna idea."];
