/* I rigori, senza schermo. Angoli: 0 alto a sinistra, 1 alto a destra, 2 basso a sinistra, 3 basso a destra. */
import { mescola } from "../comune/puri.js?v=018b69fe";
export const RIGORI = 5;
export const angoli = (d, caso) => mescola([[d[1], true], [d[2], false], [d[3], false], [d[4], false]], caso);
/** Dove si butta il portiere: sul pallone se sbagli, dalla parte opposta se la risposta è giusta. */
export const tuffo = (tiro, giusto) => (giusto ? 3 - tiro : tiro);
/** La serie continua finché mancano rigori, o a oltranza se i primi cinque sono tutti gol. */
export const continua = (tirati, gol) => tirati < RIGORI || (gol === tirati);
/** Prima i facili, poi i medi, poi i difficili. */
export function scaletta(l, visti, caso = Math.random) { const g = [1, 2, 3].map((n) => { const a = mescola(l.map((_, i) => i).filter((i) => l[i][6] === n), caso); return [...a.filter((i) => !visti.includes(i)), ...a.filter((i) => visti.includes(i))]; }); return [g[0][0], g[0][1], g[1][0], g[1][1], g[2][0], ...mescola([...g[2].slice(1), ...g[1].slice(2)], caso), ...g[0].slice(2)]; }
export function pagella(gol, tirati) { return gol > RIGORI ? ["Rigorista di professione", "Cinque su cinque e poi ancora. Il portiere chiede il cambio."] : gol === RIGORI ? ["Cinque su cinque", "Serie perfetta. A oltranza però serviva un sospiro in più."] : gol >= 3 ? ["Palla in rete, quasi sempre", "Si vince anche così, con un po’ di paura."] : gol >= 1 ? ["Il palo trema ancora", "Qualcuno è entrato. Gli altri li ha presi lui, in tuffo."] : ["Pallone in curva", "Capita anche ai campioni. Lui ha parato tutto e adesso festeggia."]; }
