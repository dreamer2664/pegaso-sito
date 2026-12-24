/* Il tabellone: ordine degli eventi, scelta del prossimo, testo delle righe. Niente schermo. */
import { dado } from "../comune/puri.js?v=d761a29d";
export const COL = 23, RIGHE = 8, VITE = 3;
export const ALFABETO = " ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙÖ0123456789’.,-/:";
export const pulisci = (t) => [...t.toUpperCase()].map((c) => (ALFABETO.includes(c) ? c : " ")).join("");
/** Una riga: anno (o spazi) e nome. */
export const riga = (e, anno) => pulisci(`${anno ? e[0] : "    "} ${e[1]}`).padEnd(COL);
export const testata = (punti, ritardi) => `PUNTI ${punti}`.padEnd(COL - 12) + `RITARDI ${ritardi}/${VITE}`.padStart(12);
/** Va bene in quella posizione? Gli anni sono tutti diversi. */
export const giusta = (lista, e, i) => (i === 0 || lista[i - 1][0] < e[0]) && (i === lista.length || lista[i][0] > e[0]);
export const posto = (lista, e) => { const i = lista.findIndex((x) => x[0] > e[0]); return i < 0 ? lista.length : i; };
/** All'inizio secoli di distanza, poi sempre meno. */
export function prossimo(mazzo, lista, punti, caso = dado) { const mira = Math.max(4, 160 * 0.86 ** punti), cand = Array.from({ length: Math.min(9, mazzo.length) }, () => mazzo[Math.floor(caso() * mazzo.length)]), d = (e) => Math.min(...lista.map((x) => Math.abs(x[0] - e[0]))); return cand.sort((a, b) => Math.abs(Math.log((d(a) + 1) / mira)) - Math.abs(Math.log((d(b) + 1) / mira)))[0]; }
export const voto = (p) => (p >= 30 ? ["Orario perfetto", "Hai in testa più date del capostazione."] : p >= 18 ? ["In perfetto orario", "Sai mettere in fila anche eventi vicini fra loro."] : p >= 8 ? ["Qualche minuto di ritardo", "I secoli sono giusti. Gli anni vicini fanno ancora scherzi."] : ["Treno soppresso", "Le prime righe sono le più facili: riparti da lì."]);
