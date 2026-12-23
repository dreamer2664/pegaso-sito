/* Scaffali, richieste e voto. Senza schermo. */
export const GIRI = 3, PER = 5;
/** Le cinque richieste di uno scaffale: quattro oggetti veri e una cosa che non c'è, mai per prima. */
export function richieste(s, mescola) { const l = mescola(s.o.slice()).slice(0, PER - 1).map((o) => ({ id: o.id, testo: o.r, nome: o.n, fatto: o.f })), p = 1 + Math.floor(Math.random() * (PER - 1)); l.splice(p, 0, { id: null, testo: s.finto, nome: "Qui non c’è", fatto: `Cercava ${s.cosa}. Torni domani.` }); return l; }
/** Preferisce gli scaffali non ancora visti. */
export function scegli(n, visti, mescola) { const t = mescola(Array.from({ length: n }, (_, i) => i)); return [...t.filter((i) => !visti.includes(i)), ...t.filter((i) => visti.includes(i))].slice(0, GIRI); }
/** Spezza un testo in righe con una funzione che misura. */
export function vaACapo(t, max, misura) { const r = [""]; for (const p of t.split(" ")) { const c = r[r.length - 1] ? r[r.length - 1] + " " + p : p; if (misura(c) > max && r[r.length - 1]) r.push(p); else r[r.length - 1] = c; } return r; }
export const voto = (n) => (n === 15 ? ["Direzione generale", "Nessun reclamo. Da oggi le chiavi del magazzino le tieni tu."] : n >= 12 ? ["Impiegato del mese", "Qualche scatola sbagliata, ma la fila è contenta."] : n >= 8 ? ["In prova", "Metà fila è uscita col sorriso. L’altra metà sta scrivendo una lettera."] : ["Oggetto smarrito", "Per oggi il più disorientato dell’ufficio eri tu."]);
