import { pesca, conta } from "../comune/puri.js?v=1d889f4d";
export const QUANTE = 8;
export const scaletta = (D, visti, caso) => pesca(D.length, QUANTE, visti, caso);
export const PESO = { margherita: -0.4, marinara: -0.5, diavola: -0.2, stagioni: 0.1, formaggi: 0.5, ortolana: 0.1, patatine: 0.2, hawaiana: 0.5 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
/** Che cosa cade sulla pizza quando una risposta pende da quella parte. */
export const LANCIO = { margherita: "basilico", marinara: "aglio", diavola: "salame", stagioni: "funghi", formaggi: "gorgonzola", ortolana: "peperoni", patatine: "patatine", hawaiana: "ananas" };
/** La ricetta che esce dal forno. */
export const RICETTA = { margherita: ["mozzarella", "basilico"], marinara: ["aglio", "origano"], diavola: ["mozzarella", "salame", "peperoncino"], stagioni: ["mozzarella", "quarto"], formaggi: ["mozzarella", "gorgonzola", "grana"], ortolana: ["mozzarella", "peperoni", "zucchine"], patatine: ["mozzarella", "patatine", "wurstel"], hawaiana: ["mozzarella", "ananas", "prosciutto"] };
