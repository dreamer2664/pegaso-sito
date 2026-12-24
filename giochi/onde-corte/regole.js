import { pesca, mescola, dado } from "../comune/puri.js?v=319d494f";
export const QUANTI = 10;
export const scaletta = (L, visti, caso = dado) => pesca(L.length, QUANTI, visti, caso);
/** La giusta, due della stessa famiglia e una di un'altra. */
export const scelte = (L, i, caso = dado) => { const t = mescola(L.map((_, j) => j).filter((j) => j !== i), caso), v = t.filter((j) => L[j][1] === L[i][1]).slice(0, 2), a = t.filter((j) => L[j][1] !== L[i][1]).slice(0, 3 - v.length); return mescola([i, ...v, ...a], caso); };
/** La prossima stazione, lontana almeno 24 tacche da dov'è la lancetta. */
export const stazione = (da, caso = dado) => { let f = da; while (Math.abs(f - da) < 24) f = 6 + caso() * 88; return f; };
/** Quanto si sente la voce e quanto si chiude l'occhio magico, a d tacche di distanza. */
export const segnale = (d) => Math.exp(-((d / 3.4) ** 2)), occhio = (d) => Math.exp(-((d / 15) ** 2));
export const voto = (p) => p === 10 ? ["Orecchio d’oro", "Dieci lingue su dieci. A che ambasciata lavori?"] : p >= 7 ? ["Radioamatore", "Il mondo ti arriva forte e chiaro."] : p >= 4 ? ["Buona ricezione", "C’è un po’ di fruscio, ma ti orienti."] : ["Solo fruscio", "Muovi l’antenna e riprova."];
