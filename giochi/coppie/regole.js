import { pesca, mescola, dado } from "../comune/puri.js?v=319d494f";
export const COPPIE = 8;
export const scaletta = (C, visti, caso = dado) => pesca(C.length, COPPIE, visti, caso);
/** Sedici calzini: [numero della coppia, lato]. I due compagni non stanno mai uno accanto all'altro. */
export function stendi(giro, caso = dado) { for (let n = 0; ; n++) { const l = mescola(giro.flatMap((i) => [[i, 0], [i, 1]]), caso); if (n > 200 || !l.some(([i], p) => (p % 4 < 3 && l[p + 1][0] === i) || (p < 12 && l[p + 4][0] === i))) return l; } }
export const voto = (m) => m <= 12 ? ["Memoria di ferro", "I calzini spaiati, da te, non esistono."] : m <= 17 ? ["Cassetto in ordine", "Poche mosse e tutto piegato."] : m <= 24 ? ["Bucato riuscito", "Qualche giro a vuoto, ma nessun calzino perso."] : ["Mistero della lavatrice", "Alla fine tornano tutti. Con calma."];
