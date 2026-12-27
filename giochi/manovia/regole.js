/* La manovia: la catena avanza di un posto alla volta e quattro postazioni lavorano insieme. */
export const POSTI = 6, COLLA = 1, PRESSA = 2, LACCI = 3, CONTROLLO = 4, NODI = 3, CARICA = 0.95, BUONA = [0.6, 0.92];
export const TURNI = [
  { nome: "Primo turno", scarpe: 12, passo: 5.4, quota: 8, difetti: 2 },
  { nome: "Secondo turno", scarpe: 15, passo: 4.6, quota: 10, difetti: 4 },
  { nome: "L’ultima notte", scarpe: 18, passo: 3.9, quota: 12, difetti: 5 },
];
const dado = (seme) => { let s = (seme * 48271 + 17) % 2147483647; for (let i = 0; i < 3; i++) s = (s * 48271) % 2147483647; return () => ((s = (s * 48271) % 2147483647) / 2147483647); };
export const nuova = (seme = 5) => ({ seme, punti: 0, buoni: 0, rifatti: 0, turno: 0, tutte: 0 });
export function comincia(s, n) { if (s.finita && !s.vinta) { s.punti = s.base; s.buoni = s.primaBuoni; s.rifatti++; } s.base = s.punti; s.primaBuoni = s.buoni; const T = TURNI[n], c = dado(s.seme + n * 13 + s.rifatti * 5), d = new Set(); while (d.size < T.difetti) d.add(1 + Math.floor(c() * (T.scarpe - 1))); Object.assign(s, { turno: n, T, u: 0, giri: 0, tolte: 0, inScatola: 0, scarti: 0, persi: 0, serie: 0, carica: 0, preme: false, finita: false, vinta: false, scarpe: [], coda: Array.from({ length: T.scarpe }, (_, i) => ({ i, slot: 0, colla: false, pressa: 0, lacci: 0, difetto: d.has(i) ? (c() < 0.5 ? "macchia" : "suola") : null, modello: Math.floor(c() * 3), esito: null, t: 0 })) }); s.scarpe.push(s.coda.shift()); }
export const a = (s, slot) => s.scarpe.find((x) => x.slot === slot && !x.esito);
export const aPosto = (x) => x.colla && x.pressa === 1 && x.lacci >= NODI && !x.difetto;
const no = (che) => [{ che: "vuoto", dove: che }];
export function colla(s) { const x = a(s, COLLA); if (!x || x.colla) return no("colla"); x.colla = true; s.punti += 5; return [{ che: "colla", x }]; }
export function premi(s, giu) { const x = a(s, PRESSA); if (giu) { if (!x || x.pressa) return no("pressa"); s.preme = true; s.carica = 0; return [{ che: "scende", x }]; } if (!s.preme) return []; s.preme = false; const c = s.carica; s.carica = 0; if (!x || x.pressa) return []; if (c < BUONA[0]) return [{ che: "presto", x }]; x.pressa = c <= BUONA[1] ? 1 : 2; if (x.pressa === 1) s.punti += 10; return [{ che: x.pressa === 1 ? "incollata" : "bruciata", x }]; }
export function annoda(s) { const x = a(s, LACCI); if (!x || x.lacci >= NODI) return no("lacci"); x.lacci++; if (x.lacci === NODI) s.punti += 5; return [{ che: "laccio", x, n: x.lacci }]; }
export function giudica(s, buona) { const x = a(s, CONTROLLO); if (!x) return no("controllo"); const ok = aPosto(x), e = [{ che: "giudizio", x, buona, giusto: ok === buona }]; x.esito = buona ? "scatola" : "scarto"; x.t = 0; conta(s, x, ok === buona); return e.concat(chiudi(s)); }
function conta(s, x, giusto) { s.tolte++; const ok = aPosto(x); if (x.esito === "scatola") { if (ok) { s.inScatola++; s.buoni++; } else s.persi++; } else s.scarti++; if (giusto) { s.serie++; s.punti += (ok ? 20 : 15) + Math.min(5, s.serie) * 2; } else { s.serie = 0; s.punti = Math.max(0, s.punti - 15); } }
function chiudi(s) { if (s.tolte < s.T.scarpe) return []; s.finita = true; s.vinta = s.inScatola >= s.T.quota; s.tutte += s.T.scarpe; return [{ che: "fine", vinta: s.vinta }]; }
/** eventi: avanza, sfugge { x }, bruciata, fine. */
export function passo(s, dt) {
  const e = []; if (s.finita) return e; for (const x of s.scarpe) if (x.esito) x.t += dt;
  if (s.preme) { s.carica += dt / CARICA; if (s.carica > 1.25) { s.preme = false; s.carica = 0; const x = a(s, PRESSA); if (x) { x.pressa = 2; e.push({ che: "bruciata", x }); } } }
  s.u += dt / s.T.passo; if (s.u < 1) return e; s.u -= 1; s.giri++; if (s.preme) { s.preme = false; s.carica = 0; }
  for (const x of s.scarpe) if (!x.esito) { x.slot++; if (x.slot > CONTROLLO) { x.esito = "scatola"; x.t = 0; const ok = aPosto(x); conta(s, x, ok); e.push({ che: "sfugge", x, ok }); } }
  s.scarpe = s.scarpe.filter((x) => !x.esito || x.t < 2); if (s.coda.length) s.scarpe.push(s.coda.shift()); e.push({ che: "avanza" }); return e.concat(chiudi(s));
}
export const voto = (s) => (!s.rifatti && s.buoni >= 34 ? ["Capolinea", "La catena la potresti fermare tu. Ma non serve."] : s.rifatti < 2 && s.buoni >= 28 ? ["Mani buone", "Rosaria ti lascia la postazione della pressa."] : ["Primo giorno", "Hai ancora la colla sulle dita."]);
