/* Il Sistema solare in tasca: dove sta ogni mondo e quanti punti vale. */
/* id: [nome, raggio, distanza dal Sole, giri, inclinazione, partenza] — misure da vetrina, non in scala */
export const MONDI = { sole: ["Sole", 8.5, 0, 0.02, 0.12, 0], mercurio: ["Mercurio", 1.15, 15, 0.05, 0, 0.6], venere: ["Venere", 1.9, 21, -0.03, 0.05, 2.5], terra: ["Terra", 2.05, 28.5, 0.3, 0.41, 4.4], luna: ["Luna", 0.75, 28.5, 0.05, 0.03, 4.4], marte: ["Marte", 1.5, 36, 0.29, 0.44, 5.9], giove: ["Giove", 5.2, 49, 0.6, 0.05, 1.45], saturno: ["Saturno", 4.2, 65, 0.55, 0.47, 3.4], urano: ["Urano", 2.9, 79, 0.4, 1.7, 5.2], nettuno: ["Nettuno", 2.8, 90, 0.4, 0.49, 0.35] };
export const ORDINE = Object.keys(MONDI);
/** Dove si trova un mondo dopo t secondi: i vicini corrono, i lontani no. */
export function dove(id, t) { const [, , d, , , a0] = MONDI[id]; if (!d) return [0, 0, 0]; const a = a0 + (t * 0.9) / d ** 1.1, p = [Math.cos(a) * d, 0, Math.sin(a) * d]; if (id === "luna") { const b = 0.8 + t * 0.12; return [p[0] + Math.cos(b) * 4.1, 0.7, p[2] + Math.sin(b) * 4.1]; } return p; }
/** 10 punti alla prima, 5 alla seconda, 2 alla terza. */
export const punti = (errori) => [10, 5, 2][errori] ?? 0;
export function giudizio(p) { return p >= 90 ? ["Comandante di missione", "Potresti fare il giro a memoria, con le luci spente."] : p >= 65 ? ["Rotta sicura", "Qualche correzione di traiettoria, ma sei arrivato dove volevi."] : p >= 35 ? ["Orbita un po’ storta", "Hai visto parecchi mondi, non sempre quelli giusti."] : ["Alla deriva", "Bello, eh, qui fuori? Riprova: gli indizi cambiano."]; }
