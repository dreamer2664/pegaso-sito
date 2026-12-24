import { dado, pesca } from "../comune/puri.js?v=d761a29d";
export const PAROLE = 3, PROVE = 6;
/** Le tre file della tastiera: l'italiano non ha bisogno di J, K, W, X e Y. */
export const FILE = ["qertuiop", "asdfghl", "<zcvbnm>"];
export const scaletta = (P, visti, caso = dado) => pesca(P.length, PAROLE, visti, caso);
export const valida = (tutte, w) => { for (let i = 0; i < tutte.length; i += 5) if (tutte.startsWith(w, i)) return true; return false; };
/** 2 = al posto giusto, 1 = c'è ma altrove, 0 = non c'è. Le lettere doppie contano una volta per ogni copia nella parola. */
export function colora(prova, parola) {
  const r = Array(5).fill(0), resto = [];
  for (let i = 0; i < 5; i++) if (prova[i] === parola[i]) r[i] = 2; else resto.push(parola[i]);
  for (let i = 0; i < 5; i++) if (!r[i]) { const j = resto.indexOf(prova[i]); if (j >= 0) { r[i] = 1; resto.splice(j, 1); } }
  return r;
}
export const punti = (tentativi) => (tentativi > PROVE ? 0 : 7 - tentativi);
export const voto = (p) => p >= 14 ? ["Dita d’oro", "Tre parole e quasi nessun tasto sprecato."] : p >= 10 ? ["Battuta pulita", "Vai spedito: ti basta un primo tentativo un po’ più furbo."] : p >= 6 ? ["Tasto dopo tasto", "Parti con parole piene di vocali: si scopre subito metà del lavoro."] : p >= 1 ? ["Polpastrelli freddi", "Riscaldati ancora un po’, le parole sono tutte comuni."] : ["Tilt", "Capita anche alle tastiere migliori. Riprova."];
