/* Domande e punti, senza schermo. Una domanda: [testo, [[risposta, prima, seconda] × 3]]: due punti alla prima, uno alla seconda. */
import { pesca, conta } from "../comune/puri.js?v=67e2ed3a";
export const QUANTE = 9;
export const scegli = (domande, visti, caso) => pesca(domande.length, QUANTE, visti, caso);
/* Piccole correzioni, scelte con risposte simulate: ogni esito esce circa una volta su sei. */
export const PESO = { orione: 0.01, orsa: 0.22, cassiopea: 0.36, scorpione: 0.21, cigno: -0.76, leone: -0.03 };
/** scelte: [[indice della domanda, risposta], …]. Torna la classifica, dal primo. */
export const esito = (ids, domande, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[domande[d][1][r][2], 1], [domande[d][1][r][1], 2]]), PESO);
