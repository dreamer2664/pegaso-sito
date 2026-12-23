import { html, testo, pesca, ricorda, mescola, numero } from "../comune/sala.js?v=50b2a98b";
import { mat, molla, blocco, piano, griglia, unisci, distanza } from "../comune/lente.js?v=50b2a98b";
import { valore, alternative, righe, verdetto } from "./regole.js?v=50b2a98b";
/* Una sala di velluto rosso, buia. L'unica luce vera è lo schermo: la trama è proiettata lì. */
const N = 10, TINTE = { a: ["#14566b", "#0a2a3d"], f: ["#3a2a6b", "#160f33"], d: ["#5a3a1c", "#26150b"], c: ["#7a2450", "#340c26"], p: ["#26352e", "#0c1411"], z: ["#7a3413", "#2b0f08"] };
/* tende: pieghe vere, che ondeggiano appena */
const TENDA = `void piega(inout vec3 p, inout vec3 n, vec2 uv) { p.z += sin(uT * .7 + p.x * .35) * .18 * (1. - uv.y); }`;
const VELLUTO = `void pelle(inout Pelle s) { vec3 V = normalize(uOcchio - vP); float f = pow(1. - abs(dot(s.n, V)), 2.); s.c = uC * (.5 + 1.6 * f); s.r = .85; }`;
const PROIETTA = `void pelle(inout Pelle s) { vec3 c = s.c; float g = fract(sin(dot(floor(vU * 420.) + floor(uT * 14.), vec2(12.9, 78.2))) * 43758.5); float riga = smoothstep(.0012, .0, abs(vU.x - fract(sin(floor(uT * 3.)) * 91.) )) * step(.7, fract(sin(floor(uT * 3.) * 7.) * 17.)); s.em = c * uQ.x * (.93 + .1 * g + .02 * sin(uT * 60.)) + riga * .25 * uQ.x; s.c = vec3(.02); s.k = 0.; s.r = 1.; }`;
export default {
  stanza: { t: 0.7, buio: 0.75 }, tieni: true,
  ambiente(S) { S.letto({ vol: 0.07, taglio: 260 }); const f = () => { S.colpo("tasto", { f: 1500, vol: 0.022, eco: 0.05, varia: 0.12 }); S.dopo(82, f); }; f(); },
  suoni: { bip: (S, o) => S.nota(o.ultimo ? 1400 : 1000, 0.09, { tipo: "sine", vol: 0.14, eco: 0.3 }), strappa: (S) => { S.colpo("carta", { vol: 0.6, vel: 1.7 }); S.soffio(0.13, { vol: 0.2, taglio: 5200, a: 1900, tipo: "bandpass" }); }, bene: (S) => S.fila("celesta", [67, 71, 74, 79], 0.07, { vol: 0.24, eco: 0.5 }), male: (S) => { S.nota(196, 0.3, { tipo: "sawtooth", vol: 0.12, taglio: 900 }); S.nota(185, 0.7, { tipo: "sawtooth", vol: 0.12, taglio: 700, dopo: 0.28, a: 170 }); }, luci: (S) => S.fila("marimba", [55, 62, 67, 71, 74], 0.12, { vol: 0.3 }) },
  record: (l) => (l("migliore") === null ? [] : [["Miglior incasso", `${numero(l("migliore"))} punti`], ["Film visti", numero((l("visti") || []).length)]]),
  async avvia(k) {
    const L = k.L || (await k.lente({ luce: "cinema" })); if (!L.pronto) {
      await document.fonts.load("20px Insegna", "Aà"); const M = (g) => L.maglia(g), pieghe = (w, h, n, z) => griglia(n * 10, 6, (u, t) => { const x = (u - 0.5) * w; return [x + Math.sin(u * n * 12.566) * 0.35, (t - 0.5) * h, Math.sin(u * n * 6.283) * z + Math.sin(u * n * 14.1) * z * 0.22]; });
      const schienale = blocco(8.6, 11, 2.4, 1.15, 6), bracciolo = blocco(1.1, 1.2, 7, 0.4), fila = (n) => { const l = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 10.2; l.push([schienale, mat.per(mat.va(x, 0, 0), mat.rx(0.13))], [bracciolo, mat.va(x + 5.1, -1.5, -2.5)]); } return unisci(l); };
      L.pronto = { tela: document.createElement("canvas"), schermo: M(piano(1, 1)), tenda: M(pieghe(26, 74, 9, 1.5)), mant: M(pieghe(150, 13, 34, 1.1)), fila: M(fila(13)), muro: M(piano(260, 130)), palco: M(blocco(150, 7, 12, 0.5)), fascio: M(griglia(1, 1, (u, t) => [(u - 0.5) * (1 + t * 0), t, 0])) };
    } const P = L.pronto, F = k.dati.film, visti = k.leggi("visti") || [], giro = pesca(F.length, N, visti); k.salva("visti", ricorda(visti, giro, F.length - N)); const vert = () => k.sala.clientWidth < k.sala.clientHeight * 0.9;
    let tr = L.trastela, i = 0, tot = 0, indovinati = 0, stato = "conto", t0 = 0, scelte = [], ultima = ""; const luci = molla(0.25, 14, 7), lampo = molla(1, 60, 14), sala = molla(0, 10, 6), misure = () => (vert() ? [38, 36] : [70, 36]);
    const ui = html(`<div class="platea"><h2 class="sr" aria-live="polite"></h2><div class="pellicola" aria-hidden="true"><i></i></div><div class="biglietti"></div><p class="esito-f" aria-live="polite"></p><button type="button" class="segue" hidden>Prossimo film</button></div>`); k.campo.append(ui); const $ = (s) => ui.querySelector(s);
    /* ---- quello che si vede sullo schermo ---- */
    const dipingi = (cosa, ...a) => {
      ultima = [cosa, ...a]; const [w, h] = misure(), c = P.tela, W = (c.width = vert() ? 820 : 1330), H = (c.height = Math.round((W * h) / w)), g = c.getContext("2d"), crema = "#fff3d6"; g.textAlign = "center"; g.textBaseline = "middle";
      if (cosa === "conto") { g.fillStyle = "#b9b2a0"; g.fillRect(0, 0, W, H); const R = Math.min(W, H) * 0.4, q = a[1]; g.fillStyle = "#938c7c"; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, W, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); g.fill(); g.strokeStyle = "#211e19"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); for (const r of [R, R * 0.88]) { g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.strokeStyle = "#f7f0dc"; g.lineWidth = 12; g.stroke(); } g.fillStyle = "#16130f"; g.font = `${R * 1.25}px Insegna`; g.fillText(String(a[0]), W / 2, H / 2 + R * 0.06); }
      else { const [c1, c2] = a[1] || ["#5a1a1c", "#1d0708"], v = g.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.5, W * 0.72); v.addColorStop(0, c1); v.addColorStop(1, c2); g.fillStyle = v; g.fillRect(0, 0, W, H); g.fillStyle = crema; let f = vert() ? 74 : 92, r; do { g.font = `${f}px Insegna`; r = righe(a[0], W * 0.84, (x) => g.measureText(x).width); f -= 3; } while (r.length * f * 1.22 > H * (a[2] ? (vert() ? 0.36 : 0.62) : 0.8)); const y0 = H * (a[2] ? (vert() ? 0.27 : 0.4) : 0.5) - ((r.length - 1) * f * 1.22) / 2; r.forEach((x, n) => g.fillText(x, W / 2, y0 + n * f * 1.22)); if (a[2]) { g.font = `${f * 0.62}px Insegna`; g.fillStyle = "#ffc94a"; g.fillText(a[2], W / 2, H * (vert() ? 0.52 : 0.84)); } }
      tr ? L.ritrama(tr, c) : (tr = L.trastela = L.trama(c));
    };
    const film = async () => {
      const d = F[giro[i]]; stato = "conto"; ui.dataset.stato = "conto"; $(".esito-f").textContent = ""; $(".segue").hidden = true; $(".biglietti").replaceChildren(); $(".pellicola i").style.scale = "1 1"; luci.a = 0.1; k.tensione(i / N);
      if (!k.calmo) for (const n of i ? [2] : [3, 2]) { k.suona("bip", { ultimo: n === 2 }); for (let q = 0; q < 1; q += 0.12) { dipingi("conto", n, q); await k.aspetta(70); } }
      dipingi("trama", d[0], TINTE[d[3]]); $(".sr").textContent = `Film ${i + 1} di ${N}. ${d[0]}`; scelte = mescola([d[1], ...alternative(d, F)]);
      scelte.forEach((n, q) => { const b = html(`<button type="button" class="biglietto"><span class="matrice" aria-hidden="true">${q + 1}</span><span class="titolo-b">${testo(n)}</span></button>`); b.style.setProperty("--q", q); b.addEventListener("click", () => strappa(q)); $(".biglietti").append(b); }); t0 = performance.now(); stato = "scegli"; ui.dataset.stato = "scegli"; if (document.activeElement === document.body || k.sala === document.activeElement || i) $(".biglietto").focus({ preventScroll: true });
    };
    const strappa = (q) => {
      if (stato !== "scegli") return; stato = "detto"; ui.dataset.stato = "detto"; const d = F[giro[i]], ok = scelte[q] === d[1], p = ok ? valore((performance.now() - t0) / 1000) : 0, B = [...ui.querySelectorAll(".biglietto")]; tot += p; indovinati += ok; B.forEach((b, n) => { b.disabled = true; b.classList.add(n === q ? "strappato" : "resta"); if (scelte[n] === d[1]) b.classList.add("vero"); else if (n === q) b.classList.add("falso"); });
      k.suona("strappa"); k.S.dopo(170, () => k.suona(ok ? "bene" : "male")); k.vibra(ok ? 14 : [20, 40, 20]); luci.a = ok ? 0.6 : 0.2; lampo.v = ok ? 1.7 : 0.4; dipingi("trama", d[1], ok ? ["#1d6b4a", "#08281c"] : ["#7c1d18", "#2a0706"], String(d[2])); $(".esito-f").textContent = ok ? `Più ${p} punti` : `Era «${d[1]}»`; const s = $(".segue"); s.hidden = false; s.textContent = i + 1 < N ? "Prossimo film" : "Accendi le luci"; s.focus({ preventScroll: true });
    };
    const avanti = () => { if (stato !== "detto") return; k.suona("tic"); if (++i < N) film(); else fine(); };
    const fine = () => {
      stato = "fine"; const [a, b] = verdetto(tot, N), pr = k.primato("migliore", tot); dipingi("trama", `${numero(tot)} punti`, ["#5a1a1c", "#1d0708"], "Fine"); luci.a = 1.5; sala.a = 1; k.suona("luci"); ui.remove();
      const f = html(`<div class="uscita-s"><h2 tabindex="-1">${testo(a)}</h2><p>${indovinati} film su ${N}. ${testo(b)}</p><p>${pr.nuovo ? "È il tuo incasso migliore." : `Il tuo migliore: ${numero(pr.migliore)}.`}</p></div>`); f.append(k.azioni({ ancora: "Un altro spettacolo", condividi: `Spiegato male, sul Pegaso: ${indovinati} film su ${N}, ${numero(tot)} punti.` })); k.campo.append(f); f.querySelector("h2").focus({ preventScroll: true });
    };
    $(".segue").addEventListener("click", avanti); k.su(k.sala, "keydown", (ev) => { const n = +ev.key; if (n >= 1 && n <= 4) strappa(n - 1); }); k.su(window, "resize", () => ultima && dipingi(...ultima));
    const TEL = { get d() { return tr; }, r: 1, k: 0, pelle: PROIETTA, senzaOmbra: true };
    k.giro((dt, t) => {
      const W = k.sala.clientWidth, H = k.sala.clientHeight, asp = W / H, v = vert(), [w, h] = misure(), lu = luci.passo(dt), la = lampo.passo(dt), sa = sala.passo(dt), fov = 34; if (stato === "scegli") $(".pellicola i").style.scale = `${Math.max(0, (valore((performance.now() - t0) / 1000) - 20) / 80)} 1`;
      const D = v ? distanza(w + 3, 0.1, fov, asp) : distanza(w + 30, 74, fov, asp), y0 = 9, rosso = [0.42, 0.014, 0.018], tn = { c: rosso, r: 0.8, k: 0, piega: k.calmo ? "" : TENDA, pelle: VELLUTO }, l = [];
      if (tr) l.push({ maglia: P.schermo, mat: { ...TEL, d: tr, q: [1.25 * la, 0, 0, 0] }, M: mat.per(mat.va(0, y0, 0), mat.sc(w, h, 1)) });
      l.push({ maglia: P.muro, mat: { c: [0.02, 0.006, 0.008], r: 0.9, k: 0 }, M: mat.va(0, 10, -3) }, { maglia: P.mant, mat: tn, M: mat.va(0, y0 + h / 2 + 5.2, 4) }, { maglia: P.palco, mat: { c: [0.05, 0.02, 0.014], r: 0.35, k: 0 }, M: mat.va(0, y0 - h / 2 - 5, 3) }, { maglia: P.tenda, mat: tn, M: mat.va(-w / 2 - 12, 8, 3) }, { maglia: P.tenda, mat: tn, M: mat.va(w / 2 + 12, 8, 3) });
      for (let n = 0; n < 3; n++) l.push({ maglia: P.fila, mat: { c: [0.3, 0.012, 0.016], r: 0.75, k: 0, pelle: VELLUTO }, M: mat.per(mat.va(n % 2 ? 5.1 : 0, y0 - h / 2 - (v ? 8.5 : 12) - n * (v ? 7 : 6), 26 + n * 15), mat.ry(Math.PI)) });
      const lu2 = lu + sa * 0.6 + (k.scuro ? 0 : 0.12); L.disegna(l, { t, cam: { da: [k.calmo ? 0 : Math.sin(t * 0.2) * 0.8, y0 - (v ? 2 : 6), D], a: [0, y0 - (v ? 13 : 7), 0], sposta: [0, v ? -0.02 : -0.02], fov, vicino: 10, lontano: 400, fisso: true }, centro: [0, 0, 18], taglia: 62, luce: { forza: 0.5 * lu2 + 0.25 * la, amb: 0.35 + lu2 * 0.9, sole: [0.1, 0.45, -0.88 + 1.5 * sa], larga: 0.05, colore: [1, 0.85, 0.66] }, sfondo: ["#120305", "#050102"], pellicola: { film: true, esp: 1, alone: 0.16, vig: 0.4, grana: 0.03 }, fuoco: { d: D, f: 0.35 } });
    });
    dipingi("conto", 3, 0); film();
  },
};
