/* Otto cose in valigia, una da lasciare. Senza schermo. */
import { pescaPari } from "../comune/puri.js?v=50b2a98b";
export const POSTI = 8;
/** Otto momenti in cui ogni viaggio compare quattro volte. */
export const scegli = (momenti, visti, caso) => pescaPari(momenti, (m) => m.slice(1).map((o) => o[2]), POSTI, visti, caso);
/** Un punto per oggetto, meno uno e mezzo per quello lasciato. A pari merito decide la valigia intera: stesse cose, stesso viaggio, e nessun viaggio parte favorito. */
export function viaggio(tipi, scelte, lasciata) { const v = Object.fromEntries(tipi.map((t) => [t, 0])); scelte.forEach((t) => v[t]++); if (lasciata) v[lasciata] -= 1.5; const caso = (t) => { let h = 2166136261; for (const c of scelte.join() + lasciata + t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; }; return tipi.slice().sort((a, b) => v[b] - v[a] || caso(a) - caso(b)); }
/** Misura e verso di un oggetto dentro una casella. Restituisce [scala, girato di un quarto]. */
export function entra([w, h, d], [cw, ch], alto) { const gira = Math.max(w / h, h / w) > 1.55 && w > h !== cw > ch, [a, b] = gira ? [h, w] : [w, h]; return [Math.min(cw / a, ch / b, alto / d), gira]; }
