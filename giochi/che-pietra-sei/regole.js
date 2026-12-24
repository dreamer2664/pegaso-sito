import { pesca, conta } from "../comune/puri.js?v=fd4523ab";
export const QUANTE = 8;
export const scaletta = (D, visti, caso) => pesca(D.length, QUANTE, visti, caso);
export const PESO = { diamante: 0, rubino: 0, smeraldo: 0, zaffiro: 0, ametista: 0, topazio: 0, tormalina: 0, ossidiana: 0 };
export const esito = (ids, D, scelte) => conta(ids, scelte.flatMap(([d, r]) => [[D[d][1][r][2], 1], [D[d][1][r][1], 2]]), PESO);
/* I tagli. Una pietra è l'incrocio di tanti piani: [nx, ny, nz, distanza]. */
const giro = (n, sf, th, d, h) => Array.from({ length: n }, (_, i) => { const a = ((i + sf) / n) * 2 * Math.PI, s = Math.sin(th), c = Math.cos(th); return [Math.sin(a) * s, c, Math.cos(a) * s, h ? h(a) * s * d + 0 : d]; });
const tappo = (y) => [[0, 1, 0, y]];
/** Contorni: quanto è larga la pietra in ogni direzione. */
const ov = (ax, az) => (a) => Math.hypot(Math.sin(a) * ax, Math.cos(a) * az), g = (r) => (r * Math.PI) / 180;
/** Una fascia di faccette appoggiate alla cintura (y = y0): n facce, inclinate di th dalla verticale. */
const fascia = (n, sf, th, h, y0, k = 1) => Array.from({ length: n }, (_, i) => { const a = ((i + sf) / n) * 2 * Math.PI, s = Math.sin(g(th)), c = Math.cos(g(th)); return [Math.sin(a) * s, c, Math.cos(a) * s, h(a) * k * s + y0 * c]; });
export const TAGLI = {
  diamante: () => { const h = ov(1, 1); return [...tappo(0.36), ...fascia(8, 0, 34, h, 0.03), ...fascia(8, 0.5, 23, h, 0.02, 0.93), ...fascia(16, 0.5, 42, h, 0.035, 1.012), ...fascia(8, 0, 139, h, -0.02), ...fascia(16, 0.5, 137, h, -0.03, 1.015)]; },
  rubino: () => { const h = ov(1.12, 0.92); return [...tappo(0.36), ...fascia(8, 0, 36, h, 0.03), ...fascia(8, 0.5, 26, h, 0.03, 0.95), ...fascia(16, 0.5, 47, h, 0.04, 1.01), ...fascia(8, 0, 137, h, -0.03), ...fascia(8, 0.5, 131, h, -0.03, 0.97), ...fascia(16, 0.5, 122, h, -0.03, 1.01)]; },
  smeraldo: () => { const L = [0.78, 0.92, 1.12, 0.92], p = (th, f, y) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * Math.PI, s = Math.sin(g(th)), c = Math.cos(g(th)); return [Math.sin(a) * s, c, Math.cos(a) * s, (L[i % 4] - f) * s + y * c]; }); return [...tappo(0.3), ...p(90, 0, 0), ...p(52, 0, 0.05), ...p(38, 0.09, 0.14), ...p(128, 0, -0.05), ...p(136, 0.1, -0.2), ...p(146, 0.24, -0.35)]; },
  zaffiro: () => { const h = (a) => { const q = Math.min(1.15, 0.98 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)), 0.001)); return 0.5 * q + 0.5; }; return [...tappo(0.38), ...fascia(8, 0, 33, h, 0.03), ...fascia(8, 0.5, 24, h, 0.03, 0.95), ...fascia(16, 0.5, 45, h, 0.04, 1), ...fascia(8, 0, 138, h, -0.03), ...fascia(8, 0.5, 134, h, -0.03, 0.98), ...fascia(16, 0.5, 118, h, -0.03, 1)]; },
  ametista: () => { const h = () => 0.92, p = (th, k, y, sf = 0) => fascia(6, sf, th, h, y, k); return [...tappo(0.34), ...p(90, 1, 0), ...p(48, 1, 0.05), ...p(34, 0.92, 0.12), ...p(28, 1.02, 0.08, 0.5), ...p(125, 1, -0.05), ...p(136, 0.93, -0.12), ...p(142, 0.98, -0.1, 0.5)]; },
  topazio: () => { const h = (a) => { const s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)); return Math.max(0.68 * s + 0.0 * c, 1.28 * c, Math.hypot(0.72 * s, 1.18 * c)); }; return [...tappo(0.32), ...fascia(12, 0, 38, h, 0.03), ...fascia(12, 0.5, 28, h, 0.03, 0.95), ...fascia(12, 0.5, 86, h, 0), ...fascia(12, 0, 134, h, -0.03), ...fascia(12, 0.5, 126, h, -0.03, 0.98)]; },
  tormalina: () => { const L = [0.58, 0.95, 1.28, 0.95], p = (th, f, y) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 2 * Math.PI, s = Math.sin(g(th)), c = Math.cos(g(th)); return [Math.sin(a) * s, c, Math.cos(a) * s, (L[i % 4] - f) * s + y * c]; }); return [...tappo(0.28), ...p(90, 0, 0), ...p(50, 0, 0.06), ...p(34, 0.08, 0.14), ...p(130, 0, -0.06), ...p(142, 0.1, -0.2)]; },
  ossidiana: () => { const h = (a) => { const q = ((a % 2.0944) + 2.0944) % 2.0944 - 1.0472; return 1.24 * Math.cos(q) * 0.72 + 0.22; }; return [...tappo(0.36), ...fascia(9, 0, 88, h, 0), ...fascia(9, 0, 46, h, 0.05), ...fascia(9, 0.5, 32, h, 0.06, 0.94), ...fascia(9, 0, 130, h, -0.05), ...fascia(9, 0.5, 142, h, -0.05, 0.95)]; },
};
/** La pietra grezza: gli stessi piani, storti e più lontani. */
export const grezza = (P, caso) => P.map(([x, y, z, d]) => { const e = () => (caso() - 0.5) * 0.55, a = x + e(), b = y * 0.9 + e(), c = z + e(), l = Math.hypot(a, b, c); return [a / l, b / l, c / l, Math.max(d, 0.55) * 0.4 + 0.42 + caso() * 0.16]; });
