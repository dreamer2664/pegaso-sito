/* Una salina in piccolo: due file di quattro vasche. L'acqua matura al sole; si apre la paratoia quando è pronta. L'ultima vasca lascia il sale. */
export const FILE = 2, VASCHE = 4, DURA = 50, PRONTA = 0.75, TARDI = 1.7, UCCELLI = 6;
export const NOMI = ["Prima vasca", "Seconda vasca", "Terza vasca", "Vasca del sale"];
const RITMO = [0.135, 0.12, 0.105, 0.14];
export const GIORNI = [{ nome: "Giorno uno", cielo: "Sereno", vento: 1 }, { nome: "Giorno due", cielo: "Maestrale", vento: 1.45 }, { nome: "Giorno tre", cielo: "Nuvole", vento: 1.1, pioggia: true }];
export const indice = (f, v) => f * VASCHE + v;
export const nuova = () => ({ giorno: 0, t: 0, sale: 0, uccelli: 0, croste: 0, colpi: 0, finita: false, nube: null, vasche: Array.from({ length: FILE * VASCHE }, (_, i) => ({ i, f: Math.floor(i / VASCHE), v: i % VASCHE, piena: i % VASCHE < 3, m: [0.35, 0.5, 0.2, 0][i % VASCHE] * (i < VASCHE ? 1 : 0.6), q: 1, crosta: false, uccelli: 0, attesa: 0, riempie: 0 })) });
export function comincia(s, g) { s.giorno = g; s.t = 0; s.finita = false; s.nube = null; for (const b of s.vasche) if (b.crosta) { b.crosta = false; b.piena = b.v === 0; b.m = 0; } }
export const stato = (b) => (b.crosta ? "crosta" : !b.piena ? "vuota" : b.m < 0.35 ? "acerba" : b.m < PRONTA ? "quasi" : "pronta");
/** Tocca una vasca. Torna che cosa è successo, o null. */
export function apri(s, i) {
  const b = s.vasche[i]; if (b.crosta) { b.crosta = false; b.m = 0; b.q = 1; b.piena = false; return { che: "rotta", b }; }
  if (!b.piena || b.riempie > 0) return null; if (b.m < 0.35) return { che: "acerba", b };
  const buona = b.m >= PRONTA;
  if (b.v === VASCHE - 1) { if (!buona) return { che: "acerba", b }; const kg = Math.round(10 * b.q); s.sale += kg; b.piena = false; b.m = 0; b.q = 1; return { che: "sale", b, kg }; }
  const d = s.vasche[i + 1]; if (d.piena || d.crosta) return { che: "occupata", b, d };
  d.piena = true; d.m = buona ? 0.06 : 0; d.q = b.q * (buona ? 1 : 0.5); d.riempie = 0.8; const via = b.uccelli; b.uccelli = 0; b.attesa = 0; b.piena = false; b.m = 0; b.q = 1; if (buona) s.colpi++; else s.colpi = 0; return { che: buona ? "passa" : "presto", b, d, via };
}
export const sotto = (s, b) => (s.nube ? Math.hypot((b.f ? 1 : -1) - s.nube.x, b.v - s.nube.v) < 1.15 : false);
/** Un passo. eventi: crosta, arriva (un fenicottero), nube, pronta, fine. */
export function passo(s, dt, caso = Math.random) {
  const e = [], G = GIORNI[s.giorno]; if (s.finita) return e; s.t += dt;
  if (G.pioggia) { if (!s.nube && s.t % 14 > 5 && s.t % 14 < 5.2) { s.nube = { x: caso() < 0.5 ? -1 : 1, v: -1.6 }; e.push({ che: "nube" }); } if (s.nube) { s.nube.v += dt * 0.62; if (s.nube.v > VASCHE + 0.8) s.nube = null; } }
  for (const b of s.vasche) {
    if (b.riempie > 0) b.riempie -= dt; if (b.crosta) continue;
    if (!b.piena) { if (b.v === 0) { b.piena = true; b.m = 0; b.riempie = 0.9; } continue; }
    const prima = b.m, bagna = sotto(s, b); b.m = Math.max(0, b.m + dt * RITMO[b.v] * G.vento * (bagna ? -1.6 : 1)); if (b.v === VASCHE - 1) b.m = Math.min(1, b.m);
    if (prima < PRONTA && b.m >= PRONTA) e.push({ che: "pronta", b }); if (b.m > TARDI) { b.crosta = true; b.piena = false; s.croste++; s.colpi = 0; e.push({ che: "crosta", b, via: b.uccelli }); b.uccelli = 0; continue; }
    if (b.v === 2 && b.m > 0.5 && !bagna) { b.attesa += dt; if (b.attesa > 1.25 && b.uccelli < UCCELLI) { b.attesa = 0; b.uccelli++; s.uccelli++; e.push({ che: "arriva", b }); } }
  }
  if (s.t >= DURA) { s.finita = true; e.push({ che: "fine" }); } return e;
}
export const punti = (s) => s.sale * 10 + s.uccelli * 10;
export const voto = (s) => { const p = punti(s); return p > 2900 ? ["Mastro salinaro", "Hai aperto quando il mare era pronto, e quasi mai prima."] : p > 1700 ? ["Sale fino", "Il mucchio è alto e i fenicotteri si sono fidati."] : p > 700 ? ["Sale grosso", "Qualche crosta, qualche fretta. Si mangia lo stesso."] : ["Acqua di mare", "Per ora sa di onda. Ci vuole più pazienza."]; };
