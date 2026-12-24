import { dado, mescola } from "../comune/puri.js?v=319d494f";
export const QUANTI = 12, NOTI = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 22, 24, 26, 27, 28, 29, 30, 33, 35, 47, 50, 53, 56, 74, 78, 79, 80, 82, 86, 88, 92, 94].map((z) => z - 1);
/** Sette elementi famosi, tre meno, due difficili: indici, prima quelli non ancora usciti. */
export function scaletta(E, visti, caso = dado) {
  const noti = new Set(NOTI), altri = E.map((_, i) => i).filter((i) => !noti.has(i)), medi = altri.filter((i) => E[i][3] !== "r"), duri = altri.filter((i) => E[i][3] === "r");
  const prendi = (l, n) => { const m = mescola(l, caso); return [...m.filter((i) => !visti.includes(i)), ...m.filter((i) => visti.includes(i))].slice(0, n); }; const a = prendi(NOTI, 7), b = prendi(medi, 3), c = prendi(duri, 2);
  return [...a.slice(0, 5), b[0], a[5], b[1], a[6], c[0], b[2], c[1]];
}
/** Sei cubi: quello giusto e cinque della stessa fama, mai due volte lo stesso colore di famiglia se si può. */
export function cubi(E, giusto, caso = dado) { const noti = new Set(NOTI), f = noti.has(giusto), l = mescola(E.map((_, i) => i).filter((i) => i !== giusto && noti.has(i) === f && (f || (E[i][3] === "r") === (E[giusto][3] === "r"))), caso), o = [giusto], stati = {}; for (const i of l) { if (o.length === 6) break; if (f && (stati[E[i][3]] || 0) >= 2) continue; stati[E[i][3]] = (stati[E[i][3]] || 0) + 1; o.push(i); } for (const i of l) if (o.length < 6 && !o.includes(i)) o.push(i); return mescola(o, caso); }
export const voto = (p) => p === 12 ? ["Mendeleev prende appunti", "Dodici su dodici: potresti insegnarla tu, la tavola."] : p >= 9 ? ["Chimica in tasca", "Conosci gli elementi per quello che fanno, non solo per il simbolo."] : p >= 6 ? ["Reazione avviata", "Metà della tavola ti è già amica. L’altra metà ti aspetta."] : p >= 3 ? ["Provetta tiepida", "Hai acceso le prime caselle: ora sai dove stanno."] : ["Laboratorio da riordinare", "Ogni partita accende qualche casella in più. Riprova."];
