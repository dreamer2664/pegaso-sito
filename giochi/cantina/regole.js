/* Chi ha preso la lettera? Tre tratti per ognuno; due qualsiasi bastano a dire chi. Il colpevole cambia a ogni partita. */
export const OSPITI = {
  frate: { nome: "Fra’ Taddeo", mano: "mancino", piedi: "asciutto", statura: "alto" },
  soldato: { nome: "Ferrante", mano: "destro", piedi: "bagnato", statura: "alto" },
  mercante: { nome: "Messer Oddo", mano: "mancino", piedi: "bagnato", statura: "basso" },
  cantante: { nome: "Rosella", mano: "destro", piedi: "asciutto", statura: "basso" },
};
export const CHI = Object.keys(OSPITI), TRATTI = ["statura", "mano", "piedi"], TACCHE = 8, PROVE = { mensola: "statura", candela: "mano", pavimento: "piedi" };
export const nuova = (ladro) => ({ ladro, tacche: TACCHE, prove: {}, noti: Object.fromEntries(CHI.map((c) => [c, {}])), nomi: [], finita: false, preso: false });
/** Guardare o chiedere costa una tacca; tornare su una cosa già saputa non costa niente. */
export function guarda(s, prova) { const t = PROVE[prova]; if (s.prove[t]) return false; s.prove[t] = OSPITI[s.ladro][t]; s.tacche--; return true; }
export function chiedi(s, chi, tratto) { if (s.noti[chi][tratto]) return false; s.noti[chi][tratto] = OSPITI[chi][tratto]; s.tacche--; return true; }
export function accusa(s, chi) { s.nomi.push(chi); if (chi === s.ladro) { s.preso = s.finita = true; return true; } s.tacche = Math.max(0, s.tacche - 2); return false; }
/** Chi resta possibile con quello che si sa. */
export const restano = (s) => CHI.filter((c) => !s.nomi.includes(c) && TRATTI.every((t) => !s.prove[t] || OSPITI[c][t] === s.prove[t]));
export const punti = (s) => (s.preso ? 40 + s.tacche * 15 - (s.nomi.length - 1) * 20 : 0);
/** Il prossimo colpevole: prima quelli mai scoperti. */
export const pesca = (visti, ultimo, caso = Math.random) => { const l = CHI.filter((c) => !visti.includes(c)), q = l.length ? l : CHI.filter((c) => c !== ultimo); return q[Math.floor(caso() * q.length)]; };
export const voto = (s) => (!s.preso ? ["È arrivata l’alba", "La lettera è tornata da sola sul banco. Qualcuno ci ha ripensato, e tu non sai chi."] : s.nomi.length > 1 ? ["Al secondo tentativo", "Hai offeso un innocente, ma la lettera è partita."] : s.tacche >= 5 ? ["Occhi da gatta", "Un nome solo, giusto, con mezza candela ancora da bruciare."] : ["La lettera è salva", "Hai guardato, hai chiesto e hai detto un nome solo."]);
