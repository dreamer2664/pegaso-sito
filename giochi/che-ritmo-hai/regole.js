import { pesca, conta } from "../comune/puri.js?v=67603605";
export const QUANTE = 8;
export const scaletta = (D, visti, caso) => pesca(D.length, QUANTE, visti, caso);
export const PESO = { techno: -0.22, hiphop: -0.27, valzer: 0.73, reggae: -0.27, samba: 0.73, rock: -0.23, pizzica: -0.26, disco: -0.21 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
/* Gli otto strati, dal basso: cassa, rullante, piatti, percussioni, basso, accordi, melodia, colore.
   Sedicesimi; nei colpi una cifra è la forza, nel basso e nella melodia i semitoni sopra il la (a = 10, c = 12, f = 15). Il valzer e la pizzica ne hanno dodici. */
export const STRATI = ["Cassa", "Rullante", "Piatti", "Percussioni", "Basso", "Accordi", "Melodia", "Colore"];
export const RITMI = {
  techno: { bpm: 130, giro: ["A", "A", "A", "A"], b: "sawtooth", a: "sawtooth", m: "square", p: "latta", r: ["9...9...9...9...", "....7.......7...", "..8...8...8...8.", "...4..4....4..4.", "..0.0.0...0.0.3.", "...6......6.....", "c...7..c..a..7..", "9..............."] },
  hiphop: { bpm: 90, giro: ["A", "F", "A", "E"], b: "sine", a: "organo", m: "celesta", p: "legno", r: ["9......7..8.....", "....9.......9...", "7.5.7.5.7.5.7555", "......4......3..", "0......0..3.....", "6.....4.........", "....c.f...c.a...", "..........5....."] },
  valzer: { bpm: 168, giro: ["A", "D", "E", "A"], b: "corda", a: "corda", m: "celesta", p: "legno", r: ["9...........", "....3...3...", "....4...4...", "........3...", "0...........", "....7...7...", "c.......b.c.", "5..........."] },
  reggae: { bpm: 76, giro: ["A", "D", "A", "G"], b: "triangle", a: "organo", m: "corda", p: "marmo", r: ["........9.......", "........8.......", "6.4.6.4.6.4.6.4.", "...3..3....3..3.", "0..0..3.5..3....", "....8.......8...", "......c.a.......", "..............4."] },
  samba: { bpm: 104, giro: ["A", "D", "G", "C"], b: "corda", a: "corda", m: "marimba", p: "pelle", r: ["5...9..85...9..8", "3.63.63.3.63.63.", "7575757575757575", "8.8..8.8.8..8.8.", "0..77..00..77..0", "6..6..6...6..6..", "c..a.7..c.a7....", "9.9...9.9..9...."] },
  rock: { bpm: 132, giro: ["A", "C", "G", "D"], b: "sawtooth", a: "sawtooth", m: "sawtooth", p: "latta", r: ["9.....9.9.......", "....9.......9...", "8.6.8.6.8.6.8.6.", "............4.4.", "0.0.0.0.0.0.0.0.", "8.....8.8.....8.", "c...f.c...a.7...", "9..............."] },
  pizzica: { bpm: 184, giro: ["A", "A", "E", "A"], b: "corda", a: "corda", m: "corda", p: "latta", r: ["8.....6.....", "....5.....5.", "6.4.4.6.4.4.", "9.5.7.8.5.7.", "0.....7.....", "7...4.7...4.", "c.b.c.f.c.b.", "8.....8....."] },
  disco: { bpm: 118, giro: ["A", "D", "G", "C"], b: "sawtooth", a: "corda", m: "celesta", p: "cassa", r: ["9...9...9...9...", "....8.......8...", "..9...9...9...9.", "4..4..4.4..4..4.", "0.c.0.c.0.c.0.c.", "..6.6...6..6.6..", "f...c.a.c.......", "7..............."] },
};
export const ACCORDI = { A: [0, 3, 7], F: [-4, 0, 3], C: [3, 7, 10], G: [-2, 2, 5], D: [-7, -4, 0], E: [-5, -1, 2] };
/** Il colpo di uno strato in quel sedicesimo, o null. */
export const colpo = (id, strato, passo) => { const r = RITMI[id].r[strato], c = r[passo % r.length]; return c === "." ? null : parseInt(c, 16); };
