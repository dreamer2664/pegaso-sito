/* Il palco: apre la tela, mette il cielo, fa entrare la compagnia, muove la macchina da presa e disegna ogni fotogramma.
   Un gioco scrive solo che cosa c'è in scena: P.scena = (dt, t, l) => { l.push(…); return { …vista } }. */
import { mat, OMBRE } from "./lente.js?v=3ea1cf7e";
import { cielo, ORE } from "./cieli.js?v=3ea1cf7e";
import { compagnia } from "./compagnia.js?v=3ea1cf7e";
import { effetti } from "./effetti.js?v=3ea1cf7e";
import { macchina, atto } from "./regia.js?v=3ea1cf7e";
import { leggi } from "./storia.js?v=3ea1cf7e";
export { mat, OMBRE, cielo, ORE };
const unisciV = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? { ...o[k], ...b[k] } : b[k]; return o; };
/** ora: nome in ORE, descrizione per cielo() o un cielo già scritto { glsl, sole, q }; cast: opzioni di compagnia(); luce: file .luce al posto del cielo; vista: luci, nebbia, pellicola di base; prepara(P): costruisce le maglie una volta sola. */
export async function palco(k, { ora = "mattino", luce, cast = null, vista = {}, ombre = 2048, particelle = 700, prepara } = {}) {
  let P = k.L?.palco;
  if (!P) {
    const C = luce ? null : ora.glsl ? ora : cielo(typeof ora === "string" ? ORE[ora] : ora), L = k.L || (await k.lente({ luce: C || luce, ombre })); P = L.palco = { L, C, visti: new Set(), vista };
    [P.A] = await Promise.all([cast ? compagnia(k, cast) : null, prepara ? prepara(P, L) : null]); P.E = particelle ? effetti(L, particelle) : null;
  }
  const { L, A, E, C } = P; E?.svuota(); for (const p of P.gente || []) p.via(); P.gente = []; P.M = macchina({ da: [0, 2, 8], a: [0, 1, 0], fov: 40 }); P.scena = () => ({}); P.dt = 1; P.fermo = 0; P.dopo = null; P.vento = [0, 0, 0]; P.terra = undefined; P.spingi = 0; P.vista = vista;
  P.entra = (ruolo, o) => { const p = A.entra(ruolo, o); P.gente.push(p); return p; };
  P.esce = (p) => { p.via(); P.gente = P.gente.filter((q) => q !== p); };
  /** Colpo sentito: si ferma tutto per un attimo e la macchina trema. */
  P.urto = (forza = 0.4, fermo = 0) => { P.M.trema(k.calmo ? 0 : forza); if (!k.calmo) P.fermo = Math.max(P.fermo, fermo); };
  Object.defineProperty(P, "dritto", { configurable: true, get: () => k.sala.clientWidth / k.sala.clientHeight < 0.9 }); Object.defineProperty(P, "asp", { configurable: true, get: () => k.sala.clientWidth / k.sala.clientHeight });
  /** Angolo di campo che tiene dentro una larghezza: su un telefono stretto l'angolo si apre. largo: gradi in orizzontale, alto: gradi in verticale. */
  P.campo = (largo, alto) => { const v = (2 * Math.atan(Math.tan((largo * Math.PI) / 360) / P.asp) * 180) / Math.PI; return Math.min(88, Math.max(alto, v)); };
  let tempo = 0;
  k.giro((dt0, t) => {
    let dt = dt0 * P.dt; if (P.fermo > 0) { P.fermo -= dt0; dt *= 0.04; } tempo += dt; const l = []; let v; try { v = P.scena(dt, tempo, l, dt0) || {}; } catch (e) { if (globalThis.__errore) globalThis.__errore(e); throw e; }
    if (A) { A.passo(dt); l.push(...A.lista()); } if (E) { E.passo(dt, { vento: P.vento, terra: P.terra }); if (E.quante) l.push(...E.voci()); }
    const c = P.M.passo(dt0, k.calmo), storia = k.sala.classList.contains("in-storia"), sp = P.spingi = P.spingi + ((storia ? 1 + Math.max(0, (+k.sala.dataset.quante || 0) - 1) * 0.32 : 0) - P.spingi) * (k.calmo ? 1 : Math.min(1, dt0 * 6)), W = unisciV({ t: tempo, taglia: 14, centro: c.a, cielo: C ? { glsl: C.glsl } : undefined, luce: { sole: C?.sole, forza: 3, amb: 1, ao: 0.85 }, pellicola: { film: true, esp: 1, alone: 0.05, vig: 0.24, grana: 0.012 } }, unisciV(P.vista, v));
    L.disegna(l, { ...W, cam: { vicino: 0.08, lontano: 600, fisso: true, ferma: true, ...c, fov: P.asp < 0.75 && c.fov < 46 ? c.fov * (1 + (0.75 - P.asp) * 0.55) : c.fov, sposta: [0, (P.dritto ? -0.2 : -0.1) * sp], ...(v.cam || {}) } }); P.dopo?.(dt0);
  });
  /** Una scena scritta in un copione (storia.js). nodo: quale; una: solo la prima volta. */
  P.recita = async (copione, nodo, { chi, fa = {}, una, importante, variabili, funzioni, stacco, salta } = {}) => { if (una && P.visti.has(nodo)) return null; P.visti.add(nodo); const a = atto(k, copione, { chi, M: P.M, fa, importante, variabili, funzioni, stacco, salta }); try { return await a.vai(nodo); } finally { a.chiudi(); } };
  return P;
}
/** Il titolo del gioco sopra la prima inquadratura. */
export function titolo(k, nome, sotto = "") { const e = document.createElement("div"); e.className = "titolo-palco"; e.innerHTML = "<b></b><span></span>"; e.firstChild.textContent = nome; e.lastChild.textContent = sotto; k.sala.append(e); return k.aspetta(k.calmo ? 900 : 2600).then(() => e.remove()); }
/** Il disegno del terreno sotto i piedi: un piano con la sua pelle. */
export const suolo = (L, lato, pelle, o = {}) => ({ maglia: L.maglia({ p: [-lato, 0, lato, lato, 0, lato, lato, 0, -lato, -lato, 0, -lato], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 1, 1, 1, 1, 0, 0, 0], i: [0, 1, 2, 0, 2, 3] }), mat: { pelle, r: 0.9, senzaOmbra: true, ...o } });
export { leggi };
