/* L'immersione, senza schermo. */
import { mescola } from "../comune/puri.js?v=b67ec872";
export const DOMANDE = 11, ARIA = 3;
/** Le zone vere dell'oceano, con la profondità dove cominciano (metri). */
export const ZONE = [[0, "Zona illuminata"], [200, "Zona del crepuscolo"], [1000, "Zona di mezzanotte"], [4000, "Zona abissale"], [6000, "Zona adopelagica"], [10900, "Fossa delle Marianne"]];
export const zona = (m) => ZONE.reduce((a, z) => (m >= z[0] ? z[1] : a), "");
/** Quanto è profondo dopo n risposte giuste: l'ultima arriva sul fondo della fossa. */
export const fondo = (n) => (n >= DOMANDE ? 10935 : n * 1000);
/** Tre bolle in ordine sparso. */
export const bolle = (d, caso) => mescola([[d[1], true], [d[2], false], [d[3], false]], caso);
/** Le domande si pescano dalle facili alle difficili: [quante dal livello 1, 2, 3]. */
export function rotta(l, visti, caso = Math.random) { const o = []; [4, 4, 3].forEach((n, i) => { const g = mescola(l.map((_, j) => j).filter((j) => l[j][5] === i + 1), caso); o.push(...[...g.filter((j) => !visti.includes(j)), ...g.filter((j) => visti.includes(j))].slice(0, n)); }); return o; }
export function rientro(m, giuste) { return giuste === DOMANDE ? ["Hai toccato il fondo", "In senso buono: sei nella fossa delle Marianne, dove sono scese pochissime persone."] : m >= 7000 ? ["Dove non vive quasi nessuno", "Quaggiù la pressione schiaccerebbe un’auto. Tu hai risposto a domande sulle lumache."] : m >= 4000 ? ["Buio pesto", "Hai superato la profondità del relitto del Titanic."] : m >= 1000 ? ["Prime lanterne", "Da qui in giù la luce se la fanno i pesci."] : ["Poco più di un tuffo", "Il mare è ancora azzurro. Riempi le bombole e riprova."]; }
