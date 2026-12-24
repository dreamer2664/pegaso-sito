/* Il controllo passaporti, senza schermo. Un paese: [nome, capitale, città famosa, moneta, [lingue], codice] */
import { mescola } from "../comune/puri.js?v=5e3c44ca";
export const RIGHE = ["capitale", "moneta", "lingua"];
/** Dieci passaporti: quattro in regola e sei con una riga falsa, due per tipo. */
export const turni = (caso) => mescola([-1, -1, -1, -1, 0, 0, 1, 1, 2, 2], caso);
/** Le tre righe stampate. `falsa` è l'indice della riga sbagliata, o -1. */
export function compila(p, falsa, tutti, caso = Math.random) {
  const v = [p[1], p[3], p[4][0]]; if (falsa === 0) v[0] = p[2];
  if (falsa > 0) { const altri = falsa === 1 ? tutti.map((x) => x[3]).filter((m) => m !== p[3]) : tutti.map((x) => x[4][0]).filter((l) => !p[4].includes(l)); v[falsa] = altri[Math.floor(caso() * altri.length)]; }
  return v;
}
export const correzione = (p, r) => (r === 0 ? `${p[2]} è famosa, ma la capitale è ${p[1]}.` : r === 1 ? `Lì si paga in ${p[3]}.` : `Lì si parla ${p[4].join(", ")}.`);
export function grado(n) { return n === 10 ? ["Capo della frontiera", "Nessun errore. Ti chiamano dagli altri aeroporti per un parere."] : n >= 8 ? ["Occhio da doganiere", "Ti sfugge poco. Quel poco però è già in vacanza."] : n >= 5 ? ["Turno di prova", "Metà fila scorre bene, l’altra metà ringrazia e passa."] : ["Frontiera aperta", "Passano tutti. Alcuni salutano anche."]; }
