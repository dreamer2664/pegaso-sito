/* Domande e punti, senza schermo. Una domanda: [testo, [[risposta, prima, seconda] × 3]]: due punti alla prima, uno alla seconda. */
import { pesca, conta } from "../comune/puri.js?v=24494da3";
export const QUANTE = 8;
export const scegli = (domande, visti, caso) => pesca(domande.length, QUANTE, visti, caso);
/* Piccole correzioni, scelte con risposte simulate: ogni esito esce circa una volta su sei. */
export const PESO = { cactus: 0.4, girasole: -0.53, ulivo: 0.45, edera: 0.42, monstera: -0.58, lavanda: -0.15 };
/** scelte: [[indice della domanda, risposta], …]. Torna la classifica, dal primo. */
export const esito = (ids, domande, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[domande[d][1][r][2], 1], [domande[d][1][r][1], 2]]), PESO);
