/* L'insegna, senza schermo. */
export const INSEGNE = 6, FUSIBILI = 6;
const PIANE = { À: "A", Á: "A", È: "E", É: "E", Ì: "I", Ò: "O", Ó: "O", Ù: "U", Ö: "O", Ü: "U", Ç: "C" };
export const piana = (c) => PIANE[c] || c;
export const lettera = (c) => /[A-Z]/.test(piana(c));
/** Le lettere ancora spente: quelle da accendere per leggere tutto. */
export const mancano = (t, accese) => new Set([...t].map(piana).filter((c) => /[A-Z]/.test(c) && !accese.has(c)));
/** Spezza il titolo in righe di al massimo n caratteri, senza rompere le parole. */
export function aCapo(t, n) { const o = []; let r = ""; for (const p of t.split(" ")) { if (r && (r + " " + p).length > n) { o.push(r); r = p; } else r = r ? r + " " + p : p; } return [...o, r]; }
/** Punti di un'insegna: 10, più 2 per ogni fusibile rimasto. */
export const punti = (fusibili) => (fusibili > 0 ? 10 + fusibili * 2 : 0);
export function luce(p) { const m = INSEGNE * (10 + FUSIBILI * 2); return p > m * 0.8 ? ["La strada è illuminata a giorno", "Hai acceso tutto senza bruciare quasi niente."] : p > m * 0.5 ? ["Si legge da lontano", "Qualche fusibile è partito, ma le insegne ci sono."] : p > 0 ? ["Luci intermittenti", "Due insegne sì, una no. Ha il suo fascino."] : ["Corrente staccata", "Stasera la via resta al buio."]; }
