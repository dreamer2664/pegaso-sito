/* La cassaforte, senza schermo. */
export const PROVE = 3;
/** Punti di un numero trovato al tentativo t (1, 2, 3); 0 se non l'hai trovato. */
export const punti = (t) => (t >= 1 && t <= PROVE ? PROVE + 1 - t : 0);
/** Che cosa dice la cassaforte dopo un numero sbagliato. */
export const aiuto = (v, n) => { const d = Math.abs(v - n), su = v < n ? "Sali" : "Scendi"; return d <= 3 ? `${su}, di pochissimo` : d <= 10 ? `${su} un po’` : d <= 30 ? `${su}` : `${su}, e di parecchio`; };
/** Un numero sul quadrante, da 0 a 99, qualunque sia l'angolo. */
export const segna = (giri) => ((Math.round(giri * 100) % 100) + 100) % 100;
/** Quanti lingotti trovi con p punti su 18. */
export const lingotti = (p) => p * 3;
export function verdetto(p) {
  if (p >= 17) return ["Il colpo del secolo", "Sei numeri, quasi nessuna esitazione. La prossima volta però bussa."];
  if (p >= 13) return ["Mani di velluto", "La porta si è aperta quasi da sola. Hai lasciato giù giusto gli spiccioli."];
  if (p >= 8) return ["Ladro onesto", "Un po’ a memoria, un po’ a orecchio. Il furgone però è mezzo vuoto."];
  if (p >= 3) return ["Hai svegliato il custode", "Tanti tentativi, poco oro. Almeno sei uscito in tempo."];
  return ["La porta era aperta", "E tu sei rimasto fuori lo stesso."];
}
