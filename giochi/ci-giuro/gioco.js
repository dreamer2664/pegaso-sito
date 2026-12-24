import { html, testo, mescola, numero } from "../comune/sala.js?v=d761a29d";
import { mat, piano, OMBRE, molla } from "../comune/lente.js?v=d761a29d";
import { punti, bilancio } from "./regole.js?v=d761a29d";
const N = 10, MAX = 0.98;
/* la scala dipinta: falso a sinistra, vero a destra, «boh» in mezzo */
function scala() {
  const c = document.createElement("canvas"), W = (c.width = 1624), H = (c.height = 784), g = c.getContext("2d"); g.fillStyle = "#efe9d6"; g.fillRect(0, 0, W, H); const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, "rgba(120,100,60,.22)"); v.addColorStop(0.35, "rgba(120,100,60,0)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const ox = W / 2, oy = H + 168, P = (a, r) => [ox + Math.sin(a) * r, oy - Math.cos(a) * r], arco = (a, b, r, w, col) => { g.beginPath(); g.arc(ox, oy, r, a - Math.PI / 2, b - Math.PI / 2); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  arco(-MAX, MAX, 740, 6, "#1b1b18"); arco(-MAX, -MAX * 0.6, 764, 36, "#b3261a"); arco(MAX * 0.6, MAX, 764, 36, "#1f5a43");
  for (let i = -50; i <= 50; i++) { const a = (i / 50) * MAX, l = i % 10 === 0 ? 62 : i % 5 === 0 ? 44 : 26, [x, y] = P(a, 740), [q, z] = P(a, 740 - l); g.beginPath(); g.moveTo(x, y); g.lineTo(q, z); g.lineWidth = i % 10 === 0 ? 7 : 3.5; g.strokeStyle = "#1b1b18"; g.stroke(); }
  const scrivi = (t, a, r, f, col = "#1b1b18") => { const [x, y] = P(a, r); g.save(); g.translate(x, y); g.rotate(a); g.font = f; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 0, 0); g.restore(); };
  for (const i of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) scrivi(String(50 + Math.abs(i) * 10), (i / 5) * MAX, 632, "500 58px Insegna"); scrivi("boh", 0, 632, "500 58px Insegna"); scrivi("Falso", -MAX * 0.6, 500, "500 118px Insegna", "#b3261a"); scrivi("Vero", MAX * 0.6, 500, "500 118px Insegna", "#1f5a43"); g.font = "500 38px Insegna"; g.fillStyle = "#1b1b18"; g.textAlign = "center"; g.fillText("% di sicurezza", ox, H - 60); return c;
}
export default {
  stanza: { t: 0.6, buio: 0.6 }, tieni: true,
  ambiente: (S) => S.letto({ vol: 0.05, taglio: 180, onda: [9, 0.3] }),
  suoni: {
    tacca: (S, o) => S.colpo("tasto", { f: 2100, vol: 0.1, pan: o.pan || 0, eco: 0.05 }), scatto: (S) => { S.colpo("tasto", { f: 700, vol: 0.55 }); S.colpo("cassa", { f: 210, vol: 0.3, dopo: 0.03 }); },
    giusto: (S) => { S.nota(660, 0.5, { tipo: "sine", vol: 0.2, dopo: 0.12, eco: 0.4 }); S.nota(990, 0.6, { tipo: "sine", vol: 0.12, dopo: 0.2, eco: 0.4 }); }, sbagliato: (S) => { S.colpo("latta", { f: 210, vol: 0.5, dopo: 0.1 }); S.nota(110, 0.35, { tipo: "sawtooth", vol: 0.16, taglio: 500, dopo: 0.1 }); }, foglio: (S) => S.colpo("carta", { vol: 0.3 }),
  },
  record: (l) => (l("migliore") === null ? [] : [["Miglior punteggio", numero(l("migliore"))], ["Frasi viste", numero((l("viste") || []).length)]]),
  sfida: (v) => `${v} punti`,
  traguardi: [["Tarato", "Supera i 100 punti.", (p) => p.punti > 100], ["Mi fido di me", "Cinque frasi giuste di fila.", (p) => p.fila >= 5], ["Strumento di precisione", "Supera i 200 punti.", (p) => p.punti > 200]],
  async avvia(k) {
    const L = k.L || (await k.lente({ luce: "laboratorio" })); if (!k.L.pronto) { const [m] = await Promise.all([L.modello(k.file("multimetro.bin"))]); L.pronto = { m, quadrante: L.trama(scala()), f: L.maglia(piano(11.6, 5.6)), pav: L.maglia(piano(300, 300)) }; } const { m, quadrante, f, pav } = L.pronto;
    const viste = k.leggi("viste") || [], tutte = k.dati.frasi, nuove = mescola(tutte.map((_, i) => i).filter((i) => !viste.includes(i))), scelte = [...nuove, ...mescola(viste.filter((i) => i < tutte.length).sort())].slice(0, N * 3), vere = scelte.filter((i) => tutte[i][1]), false_ = scelte.filter((i) => !tutte[i][1]), q = 4 + Math.floor(k.dado() * 3), partita = mescola([...vere.slice(0, q), ...false_.slice(0, N - q)]);
    const ui = html(`<div class="banco"><div class="testo"><p class="conto"></p><ol class="lampade-g" aria-hidden="true">${"<li></li>".repeat(N)}</ol><h2 class="frase"></h2><div class="esito" aria-live="polite" hidden><p class="verdetto"></p><p class="spiega"></p></div></div>
      <div class="ago" role="slider" tabindex="0" aria-label="Quanto sei sicuro" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"></div><div class="fondo"><p class="lettura"></p><button type="button" class="premi">Ci giuro</button></div></div>`); k.campo.append(ui); const $ = (s) => ui.querySelector(s);
    let doppio = 1, i = 0, x = 0, tacca = 0, stato = "scegli", tot = 0; const storia = [], ago = molla(-1, 90, 9), botta = molla(0, 260, 14), spia = molla(0, 60, 9), zoom = molla(1, 40, 13), mano = molla(0, 60, 12);
    const leggi = () => { const p = Math.round(50 + Math.abs(x) * 50); return Math.abs(x) < 0.04 ? "Boh, 50 e 50" : `${x < 0 ? "Falso" : "Vero"}, sicuro al ${p}%`; };
    const metti = (v) => { if (stato !== "scegli") return; x = k.limita(v, -1, 1); ago.a = x; const t = Math.round(x * 10); if (t !== tacca) { tacca = t; k.suona("tacca", { pan: x * 0.5 }); k.vibra(4); } $(".lettura").textContent = leggi(); $(".ago").setAttribute("aria-valuenow", Math.round(x * 100)); $(".ago").setAttribute("aria-valuetext", leggi()); $(".premi").disabled = false; mano.a = 0; };
    const domanda = () => { const d = tutte[partita[i]]; stato = "scegli"; x = tacca = 0; ago.a = 0; spia.a = 0; $(".conto").textContent = `Frase ${i + 1} di ${N}. Punti ${numero(tot)}`; $(".frase").textContent = d[0]; $(".frase").classList.toggle("corta-g", d[0].length < 44); $(".esito").hidden = true; ui.classList.remove("detto", "bene", "male"); $(".premi").textContent = "Ci giuro"; $(".lettura").textContent = i ? leggi() : "Trascina l’ago"; $(".premi").disabled = true; k.di(d[0]); if (!k.calmo && i === 0) mano.u = 9; k.tensione(i / N); };
    const premi = () => {
      if (stato === "scegli") { if ($(".premi").disabled) return; const d = tutte[partita[i]], vero = !!d[1], p = 0.5 + Math.abs(x) / 2, neutro = Math.abs(x) < 0.02, bene = neutro ? null : x > 0 === vero, dp = punti(x, vero) * doppio; doppio = 1; tot += dp; storia.push([p, bene]); { const e = $(".lampade-g").children[i]; e.className = bene === false ? "male-g" : bene ? "bene-g" : "boh-g"; e.style.setProperty("--s", (0.35 + 0.65 * Math.abs(x)).toFixed(2)); } k.annota(bene === true, d[0], vero ? "Vero" : "Falso", d[2]); stato = "detto"; spia.a = vero ? 1 : -1; ago.a = vero ? 1 : -1; ago.u = (vero ? 1 : -1) * 6; botta.u = 14; k.suona("scatto"); k.suona(bene === false ? "sbagliato" : "giusto");
        ui.classList.add("detto", bene === false ? "male" : "bene"); $(".verdetto").textContent = `${vero ? "È vero." : "È falso."} ${dp > 0 ? "+" : dp < 0 ? "−" : ""}${Math.abs(dp)}`; $(".spiega").textContent = d[2]; $(".esito").hidden = false; $(".conto").textContent = `Frase ${i + 1} di ${N}. Punti ${numero(tot).replace("-", "−")}`; $(".premi").textContent = i + 1 < N ? "Avanti" : "Il referto"; $(".lettura").textContent = ""; const s = k.leggi("viste") || []; if (!s.includes(partita[i])) k.salva("viste", [...s, partita[i]].length >= tutte.length - 5 ? [] : [...s, partita[i]]); }
      else if (stato === "detto") { k.suona("foglio"); if (++i < N) domanda(); else fine(); }
    };
    const fine = () => {
      stato = "fine"; zoom.a = 0; ago.a = 0; spia.a = 0; const r = bilancio(storia), pr = k.primato("migliore", tot), pct = (v) => Math.round(v * 100) + "%"; ui.remove();
      const righe = r.fasce.map((q) => `<div class="fas"><span>${q.nome}</span><i style="--d:${q.detto};--v:${q.vero ?? 0}" class="${q.n ? "" : "vuota"}"><b></b><em></em></i><span>${q.n ? `${q.giuste} su ${q.n}` : "mai"}</span></div>`).join("");
      const f = html(`<div class="referto"><div class="foglio"><p class="punti">${numero(tot).replace("-", "−")}<small> punti su 250</small></p><h2 tabindex="-1">${testo(r.titolo)}</h2><p>${testo(r.testo)}</p><div class="fasce"><p class="legenda">La tacca nera è quanto eri sicuro, la barra quante volte avevi ragione.</p>${righe}</div>${pr.nuovo ? `<p class="nuovo">È il tuo miglior punteggio.</p>` : `<p class="nuovo">Il tuo migliore: ${numero(pr.migliore).replace("-", "−")}.</p>`}</div></div>`);
      f.firstChild.append(k.azioni({ ancora: "Altre dieci frasi", condividi: `Ci giuro, sul Pegaso: ${numero(tot)} punti su 250. ${r.titolo}` })); k.campo.append(f); f.querySelector("h2").focus({ preventScroll: true }); k.suona(tot > 60 ? "vinto" : "perso");
    };
    $(".premi").addEventListener("click", premi);
    k.trascina(ui, { giu: () => stato === "scegli", muovi: (p, dx) => metti(x + dx / Math.min(300, k.sala.clientWidth * 0.42)) });
    k.aiuto("Doppio", "M7 7l10 10M17 7L7 17M4 4h16v16H4z", "La frase di adesso vale doppio, nel bene e nel male.", () => { if (stato !== "scegli") return; doppio = 2; return "Questa frase vale doppio, nel bene e nel male."; });
    k.su(k.sala, "keydown", (ev) => { const d = { ArrowLeft: -0.1, ArrowRight: 0.1, ArrowDown: -0.02, ArrowUp: 0.02 }[ev.key]; if (d) { ev.preventDefault(); metti(Math.round((x + d) * 50) / 50); } else if (ev.key === "Enter" && !ev.target.closest("button")) { ev.preventDefault(); premi(); } });
    const rosso = { d: null, s: null, b: null, c: [0.55, 0.02, 0.01], r: 0.35, k: 0, em: [0.12, 0, 0] };
    k.giro((dt, t) => {
      const a = ago.passo(dt) + mano.passo(dt) * 0.06, b = botta.passo(dt), z = zoom.passo(dt), W = k.sala.clientWidth, H = k.sala.clientHeight, vert = W < H * 0.9, resp = k.calmo ? 0 : Math.sin(t * 0.6) * 0.25;
      const vicino = vert ? { da: [resp, 18, 34], a: [0, 14.6, 2], s: [0, 0.4 + Math.max(0, W / H - 0.55) * 1.1] } : { da: [-4 + resp, 19, 34], a: [0, 14.6, 2], s: [-0.36, 0.02] }, lontano = vert ? { da: [18, 24, 82], a: [0, 13, 0], s: [0, -0.62] } : { da: [16, 22, 74], a: [0, 13, 0], s: [-0.5, 0] }, mi = (u, v) => u.map((q, n) => v[n] + (q - v[n]) * z);
      const trema = k.calmo ? 0 : b * 0.05; L.disegna([[m, mat.posa(0, 0, trema * 2, 0, trema * 0.06), { retro_multimeter_needle_LOD0: mat.rz(-k.limita(a, -1.08, 1.08) * MAX), retro_multimeter_handle_LOD0: vert ? mat.rx(-2.2) : mat.id(), retro_multimeter_dial_LOD0: mat.perno([0, 9.3, 0], mat.rz(-a * 1.1)) }, (p) => (p.nome.includes("needle") ? rosso : null) || undefined], { maglia: f, mat: { d: quadrante, r: 0.7, senzaOmbra: true, q: [k.scuro ? 0.75 : 0.62, spia.passo(dt), 0, 0], pelle: `void pelle(inout Pelle s) { vec3 c = s.c; float lato = smoothstep(-.15, .15, (vU.x - .5) * sign(uQ.y)); float fo = 1. - .45 * length((vU - vec2(.5, .3)) * vec2(1.1, 1.)); s.em = c * vec3(1., .93, .74) * uQ.x * fo * (1. - .55 * abs(uQ.y) * (1. - lato)) + c * (uQ.y > 0. ? vec3(.1, 1., .35) : vec3(1., .16, .08)) * abs(uQ.y) * lato * 1.1; s.c *= .55; }` }, M: mat.va(0, 18.5, 2.37) }, { maglia: pav, mat: OMBRE, M: mat.rx(-Math.PI / 2) }],
        { t, cam: { da: mi(vicino.da, lontano.da), a: mi(vicino.a, lontano.a), sposta: mi(vicino.s, lontano.s), fov: vert ? 26 : 30, vicino: 8, lontano: 300, minimo: 0.5 }, centro: [0, 10, 4], taglia: 26, luce: { forza: 2.6, amb: 1.05, larga: 0.02, sole: [-0.55, 0.75, 0.7] }, sfondo: k.scuro ? ["#33453d", "#16201b"] : ["#cfdccb", "#a3b7a4"], pellicola: { esp: 1.16, con: 0.14, vig: 0.08, sat: 1.12, alone: 0.08 } });
    });
    domanda(); setTimeout(() => $(".ago")?.focus({ preventScroll: true }), 50);
  },
};
