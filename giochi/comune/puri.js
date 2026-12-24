/* Attrezzi senza schermo: li usano i giochi e le prove in Node. */
/* Il dado delle domande: con un seme la partita si può rifare uguale (le sfide fra amici). Gli effetti usano Math.random. */
let fonte = Math.random;
export const dado = () => fonte();
export const semina = (s) => { fonte = s === null || s === undefined ? Math.random : casoDa(s); };
export const limita = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mescola = (l, caso = dado) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Numeri a caso ripetibili: stesso seme, stessa partita per tutti. */
export function casoDa(seme) {
  let a = typeof seme === "number" ? seme >>> 0 : [...String(seme)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Il giorno a Roma, uguale per tutti: { chiave:"2027-03-06", n: giorni dal 1° gennaio 2026 }. */
export function oggi(d = new Date()) {
  const chiave = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return { chiave, n: Math.round((Date.parse(chiave + "T00:00:00Z") - Date.UTC(2026, 0, 1)) / 864e5) };
}
export const tempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const numero = (n) => Math.round(n).toLocaleString("it-IT", { useGrouping: "always" });
/** Un numero fisso di voci per ogni gruppo, prima quelle non ancora viste. Torna gli indici, gruppo per gruppo. */
export const pescaGruppi = (l, gruppo, quante, visti = [], caso = dado) => { const g = new Map(); for (const i of [...mescola(l.map((_, i) => i), caso)].sort((a, b) => visti.includes(a) - visti.includes(b))) { const c = gruppo(l[i]); if (!g.has(c)) g.set(c, []); if (g.get(c).length < quante) g.get(c).push(i); } return [...g.values()].flat(); };
/** Pesca n voci in modo che ogni etichetta esca lo stesso numero di volte. Prima quelle non viste, poi le altre. */
export function pescaPari(l, etichette, n, visti = [], caso = dado) {
  const tutte = [...new Set(l.flatMap(etichette))], tetto = (n * etichette(l[0]).length) / tutte.length;
  for (let giro = 0; giro < 40; giro++) {
    const o = mescola(l.map((_, i) => i), caso).sort((a, b) => visti.includes(a) - visti.includes(b)), c = Object.fromEntries(tutte.map((t) => [t, 0])), presi = []; let passi = 0;
    const prova = (da) => { if (presi.length === n) return true; if (++passi > 4000) return false; for (let k = da; k <= o.length - (n - presi.length); k++) { const e = etichette(l[o[k]]); if (e.some((t) => c[t] >= tetto)) continue; e.forEach((t) => c[t]++); presi.push(o[k]); if (prova(k + 1)) return true; presi.pop(); e.forEach((t) => c[t]--); if (passi > 4000) return false; } return false; };
    if (prova(0)) return mescola(presi, caso);
  }
  throw new Error("Pesca impossibile: controlla le etichette in dati.json");
}
/** Ricorda le ultime voci uscite, così la partita dopo ne porta di nuove. */
export const ricorda = (visti, nuovi, quante) => [...visti.filter((i) => !nuovi.includes(i)), ...nuovi].slice(-quante);
/** n indici a caso da una lista lunga `quanti`, prima quelli non ancora usciti. */
export const pesca = (quanti, n, visti = [], caso = dado) => { const l = mescola(Array.from({ length: quanti }, (_, i) => i), caso); return [...l.filter((i) => !visti.includes(i)), ...l.filter((i) => visti.includes(i))].slice(0, n); };
/** Conta i voti di un test e torna gli esiti dal primo all'ultimo: [[id, punti], …]. voti: [[id, peso], …] in ordine. A pari punti vince chi è stato votato per ultimo. */
export function conta(ids, voti, peso = {}) { const p = Object.fromEntries(ids.map((n) => [n, peso[n] || 0])), u = Object.fromEntries(ids.map((n) => [n, -1])); voti.forEach(([n, q], i) => { p[n] += q; u[n] = i; }); return ids.slice().sort((a, b) => p[b] - p[a] || u[b] - u[a]).map((n) => [n, p[n]]); }
