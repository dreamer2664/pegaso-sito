import { dado, mescola, pesca } from "../comune/puri.js?v=67e2ed3a";
export const QUANTI = 10;
export const scaletta = (P, visti, caso = dado) => pesca(P.length, QUANTI, visti, caso);
export const significati = (p, caso = dado) => mescola([[p[1], true], [p[2], false], [p[3], false]], caso);
export const voto = (p) => p === 10 ? ["Oracolo", "Leggi le parole come se fossero trasparenti."] : p >= 8 ? ["Scavi eccellenti", "Sotto ogni parola trovi quella vecchia."] : p >= 5 ? ["Buon fiuto", "Un orecchio per il latino ce l’hai."] : p >= 2 ? ["Terra smossa", "Le parole ingannano: quasi mai somigliano a quello che erano."] : ["Pietra dura", "Adesso però sai dieci storie da raccontare a cena."];
