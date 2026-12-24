/* La bilancia, senza schermo. Una categoria: { domanda, unita, distacco, piccolo, voci: [[nome, valore, testo, …fonte]] } */
import { dado } from "../comune/puri.js?v=d761a29d";
export const ERRORI = 3;
/** Una coppia della stessa categoria, più stretta man mano che la serie si allunga. Evita le voci appena viste. */
export function coppia(categorie, serie, viste, caso = dado) {
  for (let giro = 0; giro < 400; giro++) {
    const c = Math.floor(caso() * categorie.length), C = categorie[c], n = C.voci.length, a = Math.floor(caso() * n), b = Math.floor(caso() * n); if (a === b) continue;
    const x = C.voci[a][1], y = C.voci[b][1], d = C.data ? Math.abs(x - y) : Math.max(x, y) / Math.min(x, y); if (d < C.distacco) continue;
    const facile = C.data ? d / C.distacco : Math.log(d) / Math.log(C.distacco), tetto = Math.max(5, 26 - serie * 1.6); if (giro < 200 && (facile > tetto || viste.includes(c + "-" + a) || viste.includes(c + "-" + b))) continue; if (giro < 60 && viste.length && viste[viste.length - 1].split("-")[0] === String(c)) continue;
    return { c, a, b, giusto: (C.minore ? x < y : x > y) ? 0 : 1 };
  }
  throw new Error("nessuna coppia");
}
/** Quanti pesi cadono su ciascun piatto: chi vince ne ha sempre di più. */
export function pesi(C, a, b) { const x = C.voci[a][1], y = C.voci[b][1], va = C.minore ? x < y : x > y, r = C.data ? 2 : Math.max(x, y) / Math.min(x, y), m = r > 20 ? 1 : r > 5 ? 2 : r > 2 ? 3 : 4; return va ? [6, m] : [m, 6]; }
export function sentenza(n) { return n >= 25 ? ["Bilancia di precisione", "Hai pesato mezzo mondo senza battere ciglio."] : n >= 14 ? ["Mano ferma", "Una serie così non è fortuna. Non tutta, almeno."] : n >= 6 ? ["A occhio", "Il tuo occhio funziona. Ogni tanto però sbatte."] : ["Fuori taratura", "Il mondo è pieno di sorprese, e le hai trovate tutte."]; }
