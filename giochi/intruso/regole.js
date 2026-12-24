import { dado, mescola, pesca } from "../comune/puri.js?v=67e2ed3a";
export const QUANTI = 12;
export const scaletta = (G, visti, caso = dado) => pesca(G.length, QUANTI, visti, caso);
/** Le quattro papere in ordine sparso: [[nome, è l'intruso], …]. */
export const papere = (g, caso = dado) => mescola([[g[0], false], [g[1], false], [g[2], false], [g[3], true]], caso);
export const voto = (p) => p === 12 ? ["Occhio di falco", "O di papera, che è lo stesso. Nessun intruso ti scappa."] : p >= 9 ? ["Bagno riuscito", "Trovi il legame prima che l’acqua si raffreddi."] : p >= 6 ? ["Mezza vasca", "Alcuni intrusi si nascondono bene sotto la schiuma."] : p >= 3 ? ["Schiuma negli occhi", "Prova così: cerca che cosa unisce tre parole, non che cosa ha di strano una."] : ["Papera!", "In tutti i sensi. L’acqua però è ancora calda."];
