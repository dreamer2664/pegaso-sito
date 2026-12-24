import { pesca, conta } from "../comune/puri.js?v=319d494f";
export const PIANI = 6;
export const scaletta = (D, visti, caso) => pesca(D.length, PIANI, visti, caso);
export const PESO = { faro: 0.24, castello: -0.26, trullo: -0.2, albero: 0.23, grattacielo: -0.25, camper: -0.3, barca: 0.69, baita: -0.1 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
