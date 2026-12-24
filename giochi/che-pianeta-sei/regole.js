/** Piccoli pesi perché, con leve a caso, gli esiti escano tutti più o meno altrettanto spesso. */
export const PESO = { oceano: -0.1, ghiaccio: -0.02, lava: 0.12, giungla: -0.19, deserto: 0.13, gigante: -0.04, terra: -0.03, nomade: 0.12 };
/** Il mondo più vicino alle otto leve (valori fra 0 e 1), dal più simile al più lontano. */
export const esito = (E, v) => Object.entries(E).map(([id, e]) => [id, PESO[id] - e[3].reduce((s, x, i) => s + (x - v[i]) ** 2, 0)]).sort((a, b) => b[1] - a[1]);
/** Un nome che dipende solo dalle leve: due pianeti uguali si chiamano uguale. */
export const nome = (v) => { const n = v.map((x) => Math.round(x * 20)), A = ["Ve", "Or", "Ka", "Lu", "Mi", "Ta", "Ne", "Sa", "Io", "Ru", "Ze"], B = ["la", "ri", "do", "mu", "ne", "sti", "ra", "vo", "ki", "le", "na"], C = ["ra", "n", "ssa", "lia", "x", "ndo", "ma", "ris", "", "ne", "thra"]; return A[(n[0] + n[3] * 2 + n[6]) % 11] + B[(n[1] * 2 + n[4] + n[7]) % 11] + C[(n[2] + n[5] * 3) % 11]; };
