/* Venti frasi, sì o no, senza schermo. Una frase: [testo, sì forte, sì leggero, no]. */
import { pesca, conta } from "../comune/puri.js?v=67e2ed3a";
export const QUANTE = 20;
export const scegli = (domande, visti, caso) => pesca(domande.length, QUANTE, visti, caso);
/* Piccole correzioni, scelte con risposte simulate: ogni carta esce circa una volta su sei. */
export const PESO = { asso: 0.55, re: -0.22, regina: 0.56, fante: -0.23, jolly: 0.55, due: -1.21 };
/** scelte: [[indice, 1 per sì o 0 per no], …]. Torna la classifica, dalla prima carta. */
export const esito = (ids, domande, scelte) => conta(ids, scelte.flatMap(([d, s]) => (s ? [[domande[d][2], 1], [domande[d][1], 2]] : [[domande[d][3], 2]])), PESO);
