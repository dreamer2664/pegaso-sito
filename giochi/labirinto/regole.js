/* Il labirinto, senza schermo. */
import { mescola } from "../comune/puri.js?v=319d494f";
export const BIVI = 10, VITE = 4;
/** Le tre porte: [{ r, ok }], in ordine sparso. */
export const porte = (d, caso) => mescola([{ r: d[1], ok: true }, { r: d[2], ok: false }, { r: d[3], ok: false }], caso);
/** Quanto è vicino il Minotauro. */
export const passi = (errori) => ["lontano", "sullo stesso corridoio", "a una svolta da qui", "dietro di te"][errori] ?? "qui";
export function finale(giusti, preso) {
  if (preso) return ["Ti ha preso", `${giusti === 1 ? "Un bivio giusto" : `${giusti} bivi giusti`}, poi hai sentito il fiato sul collo. Il filo però è rimasto lì: riprova.`];
  if (giusti === BIVI) return ["Teseo non avrebbe fatto meglio", "Dieci bivi, dieci corridoi giusti. Il filo non ti è mai servito."];
  if (giusti >= 8) return ["Fuori, e col filo intero", "Un paio di vicoli ciechi, ma il Minotauro ti ha visto solo di schiena."];
  return ["Fuori per un pelo", "Ti sei perso, sei tornato indietro, hai corso. Ma adesso c’è il sole."];
}
