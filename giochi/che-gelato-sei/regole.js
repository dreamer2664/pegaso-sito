/* Domande e punti, senza schermo. Una domanda: [testo, [[risposta, prima, seconda] × 3]]: due punti alla prima, uno alla seconda. */
import { pesca, conta } from "../comune/puri.js?v=319d494f";
export const QUANTE = 7;
export const scegli = (domande, visti, caso) => pesca(domande.length, QUANTE, visti, caso);
/* Piccole correzioni, scelte con risposte simulate: ogni esito esce circa una volta su sei. */
export const PESO = { pistacchio: 0.02, limone: -0.01, cioccolato: -0.01, fragola: 0.03, stracciatella: -0.01, puffo: -0.01 };
/** scelte: [[indice della domanda, risposta], …]. Torna la classifica, dal primo. */
export const esito = (ids, domande, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[domande[d][1][r][2], 1], [domande[d][1][r][1], 2]]), PESO);
