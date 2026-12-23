const G = Math.PI / 180;
/** Chilometri in linea d'aria fra due punti [lat, lon] in gradi. */
export function km(a, b) { const p = a[0] * G, q = b[0] * G, d = (b[0] - a[0]) * G, l = (b[1] - a[1]) * G, h = Math.sin(d / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin(l / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
/** Punto sulla sfera di raggio 1: longitudine 0 davanti (z), nord in su. */
export const sulGlobo = (la, lo) => [Math.cos(la * G) * Math.sin(lo * G), Math.sin(la * G), Math.cos(la * G) * Math.cos(lo * G)];
export const inGradi = ([x, y, z]) => [Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y, z)))) / G, Math.atan2(x, z) / G];
export const coordinate = (la, lo) => `${Math.abs(la).toFixed(1).replace(".", ",")}° ${la >= 0 ? "N" : "S"}  ${Math.abs(lo).toFixed(1).replace(".", ",")}° ${lo >= 0 ? "E" : "O"}`;
export const giudizio = (d) => (d < 120 ? "Centro pieno" : d < 400 ? "Vicinissimo" : d < 1000 ? "Buona rotta" : d < 2500 ? "Ci sei quasi" : d < 6000 ? "Fuori rotta" : "Dall’altra parte del mondo");
export const grado = (m) => (m < 400 ? ["Comandante", "Con te la bussola è un soprammobile."] : m < 1000 ? ["Ufficiale di rotta", "Sbagli di poco, e quasi sempre il continente è quello."] : m < 2200 ? ["Buon marinaio", "Si arriva, magari con uno scalo in più."] : m < 4000 ? ["Mozzo", "I continenti li hai. Adesso i Paesi."] : ["Alla deriva", "Il mondo è grande. Un altro giro lo rimpicciolisce."]);
