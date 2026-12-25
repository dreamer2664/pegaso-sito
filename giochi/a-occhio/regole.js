/* La scala del metro è logaritmica: ogni centimetro di nastro moltiplica. Punti sull'errore in proporzione. */
import { dado } from "../comune/puri.js?v=24494da3";
const buoni = [1, 1.5, 2, 3, 4, 5, 7, 10];
export const tondo = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return +(buoni.reduce((m, b) => (Math.abs(Math.log(b * e / v)) < Math.abs(Math.log(m * e / v)) ? b : m), 1) * e).toPrecision(3); };
/** Da dove a dove va il nastro: ampio 150 volte, con la risposta ogni volta in un punto diverso. */
export function campo(v, caso = dado) { const p = 0.22 + caso() * 0.6, A = Math.log(150); const a = tondo(v * Math.exp(-p * A)), b = tondo(v * Math.exp((1 - p) * A)); return [a, b]; }
export const leggi = ([a, b], f) => { const v = a * (b / a) ** Math.min(1, Math.max(0, f)), c = v >= 1000 ? 3 : v >= 10 ? 2 + (v >= 100) : 2; return +v.toPrecision(c); };
export const dove = ([a, b], v) => Math.log(v / a) / Math.log(b / a);
export const punti = (mio, vero) => { const e = Math.abs(Math.log(mio / vero)); return e < 0.035 ? 100 : Math.max(0, Math.round(103 * Math.exp(-e / 0.42) - 4)); };
export const scarto = (mio, vero) => { const r = Math.max(mio, vero) / Math.min(mio, vero); return r < 1.035 ? "A bolla" : r < 1.95 ? `${mio > vero ? "Troppo" : "Poco"}: ${Math.round((Math.abs(mio - vero) / vero) * 100)}% ${mio > vero ? "in più" : "in meno"}` : `${mio > vero ? "Troppo" : "Poco"}: ${r < 10 ? r.toFixed(1).replace(".", ",").replace(",0", "") : Math.round(r)} volte ${mio > vero ? "di più" : "di meno"}`; };
/** Le tacche: [valore, posizione 0-1, importanza 0-2]. */
export function tacche([a, b]) { const out = []; for (let e = Math.floor(Math.log10(a)); e <= Math.log10(b) + 1; e++) for (let m = 10; m < 100; m++) { const v = (m / 10) * 10 ** e, p = dove([a, b], v); if (p < -0.001 || p > 1.001) continue; const i = m === 10 || m === 20 || m === 50 ? 2 : m % 10 === 0 ? 1 : 0; if (i || m < 30 || m % 5 === 0) out.push([+v.toPrecision(3), p, i]); } return out; }
export const voto = (p) => (p >= 750 ? ["Metro umano", "Potresti misurare il mondo a occhio, e quasi non servirebbe controllare."] : p >= 520 ? ["Occhio clinico", "Gli ordini di grandezza sono giusti, e spesso anche le cifre."] : p >= 300 ? ["Spanna più, spanna meno", "Qualche volta il nastro ti è scappato di mano."] : ["A braccio", "Il mondo ha sorpreso anche te. Adesso però queste misure le sai."]);
