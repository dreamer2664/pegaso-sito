/* Una formula è un elenco di quantità. Senza schermo. */
import { pescaPari } from "../comune/puri.js?v=b67ec872";
/** Sei domande in cui ogni essenza compare tre volte. */
export const scegli = (domande, visti, caso) => pescaPari(domande, (d) => d.slice(1).map((b) => b[1]), 6, visti, caso);
/** versi: [[essenza, quantità], …]. Torna le percentuali intere, dalla più alta, con somma 100. */
export function formula(essenze, versi) { const q = Object.fromEntries(essenze.map((e) => [e, 0])); let tot = 0; for (const [e, v] of versi) { q[e] += v; tot += v; } const l = essenze.map((e) => { const x = tot ? (q[e] / tot) * 100 : 0; return { e, p: Math.floor(x), r: x - Math.floor(x), x }; }); let manca = tot ? 100 - l.reduce((s, o) => s + o.p, 0) : 0; for (const o of l.slice().sort((a, b) => b.r - a.r)) if (manca-- > 0) o.p++; return l.sort((a, b) => b.x - a.x).map(({ e, p }) => [e, p]); }
/** Aggiunge del liquido: se è lo stesso di prima lo strato cresce, altrimenti ne comincia un altro. */
export function aggiungi(strati, e, v) { const u = strati[strati.length - 1]; if (u && u[0] === e) u[1] += v; else strati.push([e, v]); return strati; }
