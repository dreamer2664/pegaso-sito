/* Punti alla Brier: conviene dire quanto sei sicuro davvero. x da -1 (falso) a 1 (vero). Sicuro e giusto +25, boh 0, sicuro e sbagliato −75. */
export const punti = (x, vero) => { const p = 0.5 + (vero ? x : -x) / 2; return Math.round(25 - 100 * (1 - p) ** 2); };
const FASCE = [["fino al 65%", 0.5, 0.65], ["66–85%", 0.65, 0.85], ["oltre l’85%", 0.85, 1.01]];
/** storia: [[sicurezza 0.5…1, giusto true/false/null]]. */
export function bilancio(storia) {
  const st = storia.map(([p, b]) => [p, b === null ? 0.5 : b ? 1 : 0]), n = st.length, sic = st.reduce((s, [p]) => s + p, 0) / n, gi = st.reduce((s, [, b]) => s + b, 0) / n, d = sic - gi;
  const fasce = FASCE.map(([nome, a, b]) => { const l = st.filter(([p]) => p > a - (a === 0.5 ? 0.01 : 0) && p <= b), g = l.reduce((s, x) => s + x[1], 0); return { nome, n: l.length, giuste: String(g).replace(".5", "½").replace(/^0½/, "½"), detto: l.length ? l.reduce((s, x) => s + x[0], 0) / l.length : (a + Math.min(1, b)) / 2, vero: l.length ? g / l.length : null }; });
  const P = Math.round(sic * 100), G = Math.round(gi * 100);
  const [titolo, t] = sic < 0.6 && gi < 0.75 ? ["Ago fermo", `Ti sei fidato poco di te: in media ${P}%. Con così poco rischio si perde poco, ma non si vince niente.`] : d > 0.28 ? ["Fuori scala", `Eri sicuro al ${P}% e avevi ragione nel ${G}% dei casi. Le bufale dette con sicurezza funzionano così, anche dall’interno.`] : d > 0.1 ? ["Tarato in alto", `Eri sicuro al ${P}%, avevi ragione nel ${G}% dei casi. È l’errore più comune: quasi tutti si sopravvalutano un po’.`] : d < -0.1 ? ["Tarato in basso", `Avevi ragione nel ${G}% dei casi, ma eri sicuro solo al ${P}%. Sai più di quello che credi.`] : ["Strumento preciso", `Eri sicuro al ${P}% e avevi ragione nel ${G}% dei casi. Sai quello che sai, e sai quello che non sai: è raro.`];
  return { titolo, testo: t, fasce, sic, gi };
}
