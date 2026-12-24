import { dado, mescola, conta } from "../comune/puri.js?v=fd4523ab";
export const PARTI = ["colore", "pelo", "occhi", "testa", "bocca", "zampe", "disegno"];
/** Una domanda per ogni parte del mostro, prima quelle non ancora uscite. */
export const scaletta = (D, visti, caso = dado) => PARTI.map((p) => { const l = mescola(D.map((_, i) => i).filter((i) => D[i][0] === p), caso); return l.find((i) => !visti.includes(i)) ?? l[0]; });
export const PESO = { frigo: 0.05, letto: -0.12, calzini: -0.06, lunedi: -0.12, feste: 0.02, abbracci: 0.1 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][2][r][3], 1], [D[d][2][r][2], 2]]), PESO);
const CAPO = { viola: "Gru", verde: "Blo", arancio: "Zar", azzurro: "Flu", rosa: "Mim", nero: "Omb", giallo: "Pip" }, MEZZO = { 1: "gu", 2: "bo", 3: "tri", 5: "zami" }, CODA = { corna: "rro", gatto: "ffo", antenne: "zzo", coniglio: "llo" };
/** Il nome viene dalle risposte: stessa bestia, stesso nome. */
export const nome = (a) => CAPO[a.colore] + MEZZO[a.occhi] + CODA[a.testa];
