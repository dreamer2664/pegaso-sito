/* Quanto vale una risposta, da dove si guarda, chi fa da distrattore. */
import { dado } from "../comune/puri.js?v=d761a29d";
export const DURATA = 26;
export const valore = (e) => Math.max(20, Math.round((100 - 80 * Math.min(1, Math.max(0, e))) / 5) * 5);
/** Quadro in unità di scena: stessa superficie per tutti, proporzioni vere. */
export const misura = (r) => { const s = 42 * Math.min(1, 1.25 / Math.max(r, 1 / r) + 0.12); return [s * Math.sqrt(r), s / Math.sqrt(r)]; };
/** Lo sguardo: e da 0 (naso sulla tela) a 1 (tutto il quadro). m = metà lato inquadrato. */
export function sguardo(q, e, fine = 1.62) { const [w, h] = misura(q.r), da = Math.max(w, h) * 0.075, a = (Math.max(w, h) / 2) * fine, m = da * (a / da) ** e, k = (a - m) / (a - da); return { m, x: (q.x - 0.5) * w * k, y: (0.5 - q.v) * h * k }; }
/** Tre alternative credibili: quadri di epoche vicine. */
export function alternative(q, tutti, caso = dado) { const l = tutti.filter((x) => x.id !== q.id && x.t !== q.t).sort((a, b) => Math.abs(a.y - q.y) - Math.abs(b.y - q.y)).slice(0, 11), out = []; while (out.length < 3) out.push(l.splice(Math.floor(caso() * l.length), 1)[0]); return out; }
export const voto = (p) => (p >= 800 ? ["Occhio da restauratore", "Ti basta una pennellata per sapere chi l’ha data."] : p >= 600 ? ["Visita guidata: la fai tu", "Li riconosci quasi tutti prima che si veda la cornice."] : p >= 350 ? ["Socio del museo", "Quando il quadro si apre, ci arrivi. Da vicino è un’altra storia."] : ["Primo giro", "Adesso li hai visti da vicino, e non succede nemmeno al museo."]);
/** La parete finale: due file di quadri centrate. */
export function parete(lista, file = 2) { const n = Math.ceil(lista.length / file), out = []; for (let f = 0; f < file; f++) { const riga = lista.slice(f * n, (f + 1) * n), lar = riga.map((q) => misura(q.r)[0] + 17), tot = lar.reduce((a, b) => a + b, 0); let x = -tot / 2; riga.forEach((q, i) => { out.push([x + lar[i] / 2, ((file - 1) / 2 - f) * 66]); x += lar[i]; }); } return out; }
