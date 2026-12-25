/* La compagnia: i ruoli già vestiti. Un gioco chiede «pescatore, nina, oste» e scarica solo quegli abiti e quelle mosse (materiali/gente).
   Ogni ruolo: [corpo, abiti, { zona: [colore o elenco di colori, stoffa] }, { barba, fattezze }]. I colori in elenco cambiano con il seme. */
import { attori, veste } from "./attori.js?v=24494da3";
import { casoDa } from "./puri.js?v=24494da3";
const C = ["testa", "occhi", "mani", "sopracciglia"], S = "scollo", A = "avambracci";
const PELLI = ["#dba98a", "#d09a78", "#c68d6a", "#e2b496", "#b87d5b"], CHIOME = ["#1c120c", "#2c1c12", "#3b2415", "#5b3418", "#14100e", "#6e4a24"], IRIDI = ["#4a2e18", "#5a3a20", "#3b2a1c", "#4f5a3a", "#5b6e7a"];
const JEANS = [["#2b3a55", "#3c5a86", "#23262c", "#4a5a6e"], "jeans"], SNEAKER = [["#e8e6e0", "#d8d8d8", "#2a2a2e", "#c84f2c"], "vernice"], CUOIO = [["#3a261a", "#4a2c18", "#2a1c14"], "cuoio"], NERO = ["#1c1a1a", "cuoio"];
const LINO = [["#e8e0cc", "#d9cdb2", "#efe8d8", "#cfc4a8"], "tela"], LANA = [["#7a2f26", "#3d4a3a", "#2c3a55", "#6b5030", "#5a2c40"], "lana"];
export const RUOLI = {
  /* oggi */
  ragazzo: ["u", [...C, "felpa", "pantaloni", "scarpe", "c_corti"], { sopra: [["#2f6f62", "#b23a2e", "#2c3f66", "#d9a441", "#e6e1d5", "#4a3a5c"], "lana"], sotto: JEANS, scarpe: SNEAKER }],
  ragazza: ["d", [...C, "maglietta", "braccia", S, "pantaloni", "scarpe", "c_lunghi"], { sopra: [["#e8b230", "#d95f4b", "#f0ece2", "#5f8f7a", "#7d6fb0", "#c9466b"], "tela"], sotto: JEANS, scarpe: SNEAKER }],
  amica: ["d", [...C, "felpa", "gonna", "gambe", "scarpe", "c_coda"], { sopra: [["#c9466b", "#3a6f8f", "#e9e4d6", "#4f7a4a"], "lana"], sotto: [["#23262c", "#6b2a36", "#33507a"], "tela"], scarpe: SNEAKER, cinta: ["#d9a441", "tela"] }],
  estivo: ["u", [...C, "maglietta", "braccia", S, "corti", "gambe", "scarpe", "c_ricci"], { sopra: [["#f0ece2", "#e0663a", "#3a8f8a", "#f2c84a", "#4a6fae"], "tela"], sotto: [["#3c4a5a", "#c9b48a", "#2f3a34"], "tela"], scarpe: SNEAKER }],
  signore: ["u", [...C, "giacca", "sparato", "pantaloni", "scarpe", "c_ciuffo"], { extra: [["#2b3140", "#59483a", "#3a4a40", "#23262c"], "lana"], sopra: ["#eceae4", "tela"], sotto: [["#33363c", "#4a4238"], "lana"], cinta: [["#7a2f26", "#2c3f66", "#b08a4a"], "seta"], scarpe: NERO }, { barba: 0.3 }],
  signora: ["d", [...C, "camicia", "gonna", "gambe", S, "scarpe", "c_mossi"], { sopra: [["#a8433a", "#efe6d6", "#3f6a6a", "#c98a3a"], "seta"], sotto: [["#27324d", "#3a2a2a", "#5a4a3a"], "tela"], scarpe: NERO }],
  nonno: ["u", [...C, "camicia", "gilet", "pantaloni", "scarpe", "cinta", "coppola", "c_sotto", "baffi"], { sopra: [["#e4dcc8", "#bcc8d0", "#d8c8a8"], "tela"], altro: [["#5a4a3a", "#4a4a44"], "lana"], sotto: [["#4a4a44", "#54483a"], "lana"], testa: [["#5b5348", "#3a3a3a"], "lana"], capelli: ["#b8b4ac", "capelli"], scarpe: CUOIO }, { barba: 0.4, fattezze: { naso: 0.9, pancia: 0.8, guance: 0.2, mascella: 0.3 } }],
  nonna: ["d", [...C, "camicia", "gonna_lunga", "grembiule", S, "scarpe", "c_chignon"], { sopra: [["#6a5a72", "#8a4a42", "#5a6a72"], "tela"], sotto: [["#3a3440", "#3a3a3a"], "lana"], extra: [["#d8cdb4", "#b8c4b0"], "tela"], capelli: ["#c2beb6", "capelli"], scarpe: NERO }, { fattezze: { guance: 0.9, pancia: 0.8, naso: 0.4 } }],
  barista: ["u", [...C, "rimboccata", A, S, "grembiule", "pantaloni", "scarpe", "c_corti"], { sopra: ["#f0ece2", "tela"], extra: [["#7a2f26", "#2f4a3f"], "tela"], sotto: ["#23262c", "tela"], scarpe: NERO }, { barba: 0.6, fattezze: { mascella: 0.4 } }],
  musicista: ["u", [...C, "giacca", "sparato", "papillon", "pantaloni", "scarpe", "c_corti"], { extra: ["#15161a", "lana"], sopra: ["#f4f2ee", "tela"], sotto: ["#15161a", "lana"], altro: ["#101010", "seta"], cinta: ["#15161a", "seta"], scarpe: ["#0c0c0c", "vernice"] }],
  musicista_d: ["d", [...C, "camicia", "gonna_lunga", S, "scarpe", "c_chignon"], { sopra: ["#17181c", "seta"], sotto: ["#141519", "seta"], scarpe: ["#0c0c0c", "vernice"] }],
  /* tra Ottocento e primo Novecento */
  pescatore: ["u", [...C, "rimboccata", A, S, "pantaloni", "scarpe", "cinta", "coppola", "c_sotto", "barba"], { sopra: LINO, sotto: [["#33424e", "#4a4438", "#2c3a44"], "lana"], testa: [["#2c3a44", "#5b5348"], "lana"], cinta: CUOIO, scarpe: CUOIO }, { fattezze: { naso: 0.5, mascella: 0.6, spalle: 0.5 } }],
  guardiano: ["u", [...C, "camicia", "gilet", "giacca", "pantaloni", "stivali", "cinta", "capotreno", "c_sotto", "barbone"], { sopra: ["#dcd4c0", "tela"], altro: ["#3a4450", "lana"], extra: ["#22303e", "lana"], sotto: ["#2a323a", "lana"], testa: ["#1c2834", "lana"], cinta: ["#b08a4a", "lastra"], capelli: ["#a8a49c", "capelli"], scarpe: NERO }, { fattezze: { naso: 0.8, guance: 0.4, pancia: 0.4 } }],
  signorotto: ["u", [...C, "giacca", "sparato", "papillon", "pantaloni", "scarpe", "c_ciuffo", "baffi"], { extra: [["#2a2622", "#3a3a48", "#4a3a2c"], "lana"], sopra: ["#efeae0", "tela"], sotto: [["#5a544a", "#33363c"], "righelle"], altro: [["#7a2f26", "#1c1a1a"], "seta"], cinta: ["#b08a4a", "seta"], scarpe: ["#1c1a1a", "vernice"] }],
  popolana: ["d", [...C, "camicia", "corpetto", "gonna_lunga", "grembiule", "fazzoletto", S, "scarpe"], { sopra: LINO, altro: LANA, sotto: [["#4a3b33", "#3a4450", "#5a2f2a", "#3d4a3a"], "lana"], extra: [["#d9cdb2", "#b8b0a0", "#8a9aa4"], "tela"], testa: [["#b8472f", "#d9cdb2", "#3a5a6a", "#c98a3a"], "tela"], scarpe: CUOIO }],
  dama: ["d", [...C, "camicia", "corpetto", "gonna_lunga", S, "scarpe", "c_chignon"], { sopra: [["#efe6d6", "#e9d9d2"], "seta"], altro: [["#27324d", "#5a1f2c", "#1d1c22", "#3f5a52"], "seta"], sotto: [["#27324d", "#5a1f2c", "#1d1c22", "#3f5a52"], "seta"], scarpe: NERO }],
  contadino: ["u", [...C, "rimboccata", A, S, "gilet", "pantaloni", "scarpe", "cinta", "paglia", "c_sotto", "baffi"], { sopra: LINO, altro: [["#6b5030", "#4a4a44"], "lana"], sotto: [["#6a5a44", "#4a4438"], "lana"], testa: ["#d8b86a", "tela"], cinta: CUOIO, scarpe: CUOIO }, { barba: 0.5, fattezze: { naso: 0.6, mascella: 0.4 } }],
  capotreno: ["u", [...C, "camicia", "gilet", "giacca", "pantaloni", "scarpe", "capotreno", "c_sotto", "baffi"], { sopra: ["#eceae4", "tela"], altro: ["#1f2a3a", "lana"], extra: ["#1f2a3a", "lana"], sotto: ["#1f2a3a", "lana"], testa: ["#17202c", "lana"], cinta: ["#c9a24a", "oro"], scarpe: NERO }],
  /* Medioevo e 1503 */
  paggio: ["u", [...C, "tunica", "calze", "stivali", "cinta", S, "c_mossi"], { sopra: [["#7a2f26", "#2c5a6a", "#5a6a34", "#8a5a24", "#4a3560"], "lana"], sotto: [["#2f2a26", "#4a4438", "#3a3f55"], "tela"], cinta: CUOIO, scarpe: CUOIO }],
  oste: ["u", [...C, "tunica", "calze", "stivali", "grembiule", "cinta", S, "c_corti", "barbone"], { sopra: [["#8a7a5a", "#7a5a44"], "tela"], sotto: ["#3a3028", "tela"], extra: ["#cfc4a8", "tela"], cinta: CUOIO, scarpe: CUOIO }, { fattezze: { pancia: 1, guance: 0.8, naso: 0.7, mascella: 0.5 } }],
  maestro: ["u", [...C, "tunica", "calze", "stivali", "cinta", S, "gilet", "c_corti", "barba"], { sopra: ["#d8ccb0", "tela"], altro: ["#4a2620", "cuoio"], sotto: ["#25211e", "tela"], cinta: CUOIO, capelli: ["#8a857c", "capelli"], scarpe: NERO }, { fattezze: { naso: 0.9, mascella: 0.4, guance: -0.7 } }],
  soldato: ["u", [...C, A, "cotta", "sorcotto", "calze", "stivali", "cinta", "elmetto", "barba"], { testa: ["#8f959c", "maglia"], ferro: ["#9aa0a6", "lastra"], sopra: [["#7a2620", "#2c3f66", "#c9b98e"], "lana"], sotto: ["#3a3028", "tela"], altro: ["#2a1c14", "cuoio"], cinta: CUOIO, scarpe: CUOIO }, { barba: 0.4, fattezze: { mascella: 0.7 } }],
  cavaliere: ["u", [...C, A, S, "cotta", "corazza", "spallacci", "schinieri", "calze", "stivali", "c_corti"], { testa: ["#9aa0a6", "maglia"], ferro: ["#b4b9c0", "lastra"], altro: ["#2a1c14", "cuoio"], sotto: [["#7a2620", "#2c3f66", "#3a3028"], "tela"], scarpe: NERO }, { barba: 0.5, fattezze: { mascella: 0.8, mento: 0.4, spalle: 0.6 } }],
  nobile: ["u", [...C, "tunica", "calze", "stivali", "cinta", "mantello", S, "c_mossi"], { sopra: [["#4a1f28", "#1f3a44", "#3a3a24"], "seta"], extra: [["#2a1a1c", "#1c2a30"], "lana"], sotto: ["#1c1a1a", "tela"], cinta: ["#c9a24a", "oro"], scarpe: NERO }],
  frate: ["u", [...C, "tunica", "mantello", "cinta", "sandali", "stinchi", S, "c_chierica", "barba"], { sopra: ["#5a4634", "lana"], extra: ["#4a3828", "lana"], cinta: ["#d8ccb0", "tela"], scarpe: CUOIO }, { fattezze: { guance: 0.5, pancia: 0.6 } }],
  locandiera: ["d", [...C, "camicia", "corpetto", "gonna_lunga", "grembiule", S, "scarpe", "c_coda"], { sopra: LINO, altro: [["#6a2a24", "#2f4a3f", "#3a3f60"], "lana"], sotto: [["#4a3b33", "#3a2a2a"], "lana"], extra: ["#d9cdb2", "tela"], cinta: ["#b8472f", "tela"], scarpe: CUOIO }],
};
const fra = (l, c) => (Array.isArray(l) ? l[Math.floor(c() * l.length)] : l);
const lontano = (v) => v.filter((n) => n !== "sopracciglia").map((n) => (n === "occhi" ? n : n + "~"));
/** Apre la compagnia. ruoli: nomi in primo piano; folla: nomi sullo sfondo (corpi leggeri); mosse: "cammina,parla"; abiti: altri capi "u:sciarpa". */
export async function compagnia(k, { ruoli = [], folla = [], mosse = "attesa,parla", quanti = 24, abiti = "" }) {
  const L = k.L, capi = { u: new Set(), d: new Set() }; for (const r of ruoli) for (const n of RUOLI[r][1]) capi[RUOLI[r][0]].add(n); for (const r of folla) for (const n of lontano(RUOLI[r][1])) capi[RUOLI[r][0]].add(n); for (const x of abiti.split(";").filter(Boolean)) { const [a, l] = x.split(":"); l.split(",").forEach((n) => capi[a].add(n)); }
  const A = await attori(L, (n) => k.comune(`gente/${n}.pz`), quanti, { capi: ["u", "d"].filter((x) => capi[x].size).map((x) => `${x}:${[...capi[x]].join()}`).join(";"), mosse });
  /** Fa entrare qualcuno. o: { seme, x, y, z, ry, s, mossa, folla, piu: [abiti in più], meno: [abiti tolti], colori: { zona: [colore, stoffa] }, fattezze, barba }. */
  A.entra = (ruolo, o = {}) => {
    const [corpo, v, c, f = {}] = RUOLI[ruolo], seme = o.seme ?? Math.floor(Math.random() * 1e5), caso = casoDa(seme * 7919 + ruolo.length), abiti = [...v.filter((n) => !(o.meno || []).includes(n)), ...(o.piu || [])], col = { pelle: veste(fra(PELLI, caso), "pelle"), capelli: veste(fra(CHIOME, caso), "capelli"), occhi: veste(fra(IRIDI, caso), "occhi") };
    for (const [z, [t, st]] of Object.entries({ ...c, ...(o.colori || {}) })) col[z] = veste(fra(t, caso), st); const w = () => caso() * 1.6 - 0.8;
    const p = A.persona(corpo, o.folla ? lontano(abiti) : abiti, col, { folla: o.folla, seme: (seme % 90) / 10, barba: o.barba ?? f.barba ?? 0, fattezze: { naso: w(), mascella: w(), mento: w(), guance: w(), ...(f.fattezze || {}), ...(o.fattezze || {}) }, misure: o.misure });
    p.ruolo = ruolo; for (const q of ["x", "y", "z", "ry", "s"]) if (o[q] !== undefined) p[q] = o[q]; if (o.mossa !== null) p.usa(o.mossa || "attesa", { sfuma: 0.01, da: caso() * 3 }); return p;
  };
  return A;
}
