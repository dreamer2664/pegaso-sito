import { pesca, conta } from "../comune/puri.js?v=1d889f4d";
export const QUANTE = 8;
export const scaletta = (D, visti, caso) => pesca(D.length, QUANTE, visti, caso);
export const PESO = { bianca: 0, corsa: 0, montagna: 0, leopardata: 0, neon: 0, psichedelica: 0, lunare: 0, scarabocchiata: 0 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
