import { html, testo, pesca, numero } from "../comune/sala.js?v=2d72f7c9";
import { mat, molla, tornio, tubo, blocco, piano, griglia, unisci, distanza } from "../comune/lente.js?v=2d72f7c9";
import { PROVE, punti, aiuto, segna, lingotti, verdetto } from "./regole.js?v=2d72f7c9";
/* Una porta da caveau vista di fronte. L'asse della porta è z; tutto è acciaio tornito, tranne il quadrante. */
const N = 6, TAU = Math.PI * 2, GIU = mat.rx(Math.PI / 2), anello = (R, r, n = 72) => tubo(Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * TAU) * R, Math.sin((i / n) * TAU) * R, 0]), r, 14);
function quadrante() {
  const c = document.createElement("canvas"), W = (c.width = c.height = 1024), g = c.getContext("2d"); g.fillStyle = "#0c0d0f"; g.fillRect(0, 0, W, W); g.translate(W / 2, W / 2); g.fillStyle = g.strokeStyle = "#f4f1e6"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "62px Insegna";
  for (let i = 0; i < 100; i++) { g.save(); g.rotate((i / 100) * TAU); const l = i % 10 === 0 ? 62 : i % 5 === 0 ? 46 : 28; g.fillRect(i % 10 ? -2.5 : -5, -500, i % 10 ? 5 : 10, l); if (i % 10 === 0) g.fillText(String(i), 0, -394); g.restore(); } return c;
}
const MURO = `void pelle(inout Pelle s) { vec2 q = vP.xy * .0085; s.c = lin(texture(uDt, q).rgb) * uC; vec3 t = texture(uSt, q).rgb; s.r = t.g; s.k = 0.; s.ao = t.r; vec3 b = texture(uBt, q).rgb * 2. - 1.; s.n = normalize(vec3(b.xy * .8, 1.)); }`;
/* acciaio tornito: cerchi finissimi, ognuno riflette un po' diverso */
const TORNITO = `float ca(float x) { return fract(sin(x * 91.7) * 43758.5); } void pelle(inout Pelle s) { vec3 l = vL; float r = length(l.xz), q = r * 5., w = clamp(1.2 - fwidth(q) * 1.6, 0., 1.), z = fract(q), f = mix(.5, mix(ca(floor(q)), ca(floor(q) + 1.), z * z * (3. - 2. * z)), w), a = atan(l.z, l.x); s.k = 1.; s.r = uR + .12 * f; s.c = uC * (.9 + .12 * f); float sp = smoothstep(.6, 1., abs(sin(a * 1.))) * .1; s.c *= 1. - sp * .4; s.n = normalize(s.n + normalize(vec3(vP.xy, 0.) + 1e-4) * (f - .5) * .05); }`;
/* il davanti del forziere, nella foto originale, è quasi nero: qui prende la luce della stanza */
const LEGNO_SCURO = `void pelle(inout Pelle s) { s.ao = max(s.ao, .6); s.c = s.c * 1.5 + vec3(.016, .008, .003); }`;
export default {
  stanza: { t: 1.9, buio: 0.5 }, tieni: true,
  ambiente(S) { S.letto({ vol: 0.09, taglio: 120, onda: [11, 0.3] }); S.ognitanto(9, 18, () => S.colpo("masso", { f: 60, vol: 0.05, eco: 0.9 })); },
  suoni: {
    scatto: (S, o) => S.colpo("tasto", { f: 2300 + (o.d ? 500 : 0), vol: o.d ? 0.22 : 0.09, eco: 0.1 }), chiavistello: (S) => { S.colpo("cassa", { f: 130, vol: 0.6, eco: 0.6 }); S.colpo("metallo", { f: 420, vol: 0.2, eco: 0.6, dopo: 0.02 }); },
    niente: (S) => { S.colpo("latta", { f: 190, vol: 0.4, eco: 0.4 }); S.nota(95, 0.4, { tipo: "sawtooth", vol: 0.12, taglio: 420 }); }, ruota: (S) => { for (let i = 0; i < 9; i++) S.colpo("tasto", { f: 700 + i * 30, vol: 0.2, dopo: i * 0.11 }); S.soffio(1.2, { vol: 0.12, taglio: 300, a: 900 }); },
    porta: (S) => { S.colpo("scoppio", { vol: 0.35, eco: 0.9 }); S.nota(62, 2.4, { tipo: "sawtooth", vol: 0.16, taglio: 260, a: 48, attacco: 0.3 }); S.soffio(2.2, { vol: 0.14, taglio: 240, a: 700, attacco: 0.5 }); }, oro: (S) => S.fila("metallo", [84, 88, 91, 96], 0.09, { vol: 0.14, eco: 0.8 }),
  },
  record: (l) => (l("migliore") === null ? [] : [["Bottino migliore", `${numero(l("migliore"))} lingotti`]]),
  async avvia(k) {
    const L = k.L || (await k.lente({ luce: "caveau" })); if (!L.pronto) {
      await document.fonts.load("20px Insegna", "0"); const F = (n, o) => L.foto(k.file(n), o), [d, s, b, calici, forziere] = await Promise.all([F("muro-d.webp", { rip: true }), F("muro-s.webp", { rip: true }), F("muro-b.webp", { rip: true }), L.modello(k.file("calici.bin")), L.modello(k.file("forziere.bin"))]);
      const M = (g) => L.maglia(g), cil = (r, h, n = 24) => tornio([[0, 0], [r, 0], [r, 0.001], [r, h], [r, h + 0.001], [r * 0.9, h + 0.25], [0, h + 0.25]], n), attorno = (n, R, f, z = 0, gira = 0) => unisci(Array.from({ length: n }, (_, i) => { const a = ((i + gira) / n) * TAU; return [f, mat.per(mat.rz(a), mat.va(R, 0, z), GIU)]; }));
      const barra = (() => { const g = blocco(9, 3.6, 18, 0.35); for (let i = 0; i < g.p.length; i += 3) { const q = 1 - 0.22 * (g.p[i + 1] / 3.6 + 0.5); g.p[i] *= q; g.p[i + 2] *= 0.5 + q * 0.5; } return g; })();
      const pos = []; for (let l = 0; l < 6; l++) for (let c = 0; c < 9; c++) pos.push([(c % 3 - 1) * 10.4 + (l % 2 ? 1 : 0), l * 3.75, -Math.floor(c / 3) * 19.5]);
      L.pronto = {
        d, s, b, calici, forziere, q: L.trama(quadrante()), muro: M(griglia(96, 1, (u, t) => { const a = u * TAU, c = Math.cos(a), n = Math.sin(a), m = 260 / Math.max(Math.abs(c), Math.abs(n)); return [c * (37 + (m - 37) * t), n * (37 + (m - 37) * t), 0]; })),
        cornice: M(tornio([[34.2, -26], [34.2, 0.8], [35, 2.6], [36.4, 3.2], [40, 3.2], [41.6, 2.4], [42.2, 0], [42.2, -1]], 96)), porta: M(tornio([[0, 3.4], [18.4, 3.4], [18.8, 3], [19.4, 2.2], [27, 2.2], [27.5, 1.9], [28.2, 0.6], [32.2, 0.2], [33.4, -0.6], [33.4, -8], [30.4, -9], [30.4, -15], [29.6, -15.6], [0, -15.6]].reverse(), 96)),
        rivetti: M(attorno(24, 38.2, tornio([[0, 0], [1.1, 0], [1.1, 0.35], [0.8, 0.8], [0, 1]], 14), 3.1)), perni: M(attorno(12, 30.2, tornio([[0, 0], [0.9, 0], [0.9, 0.5], [0.6, 0.9], [0, 1]], 14), 0.4, 0.5)),
        volano: M(unisci([[anello(23.6, 1.15)], ...Array.from({ length: 5 }, (_, i) => [tubo([[0, 0, 0], [0, 12, 0], [0, 23.6, 0], [0, 27.6, 0.4]], (t) => 1 + (t > 0.9 ? 0.45 : 0), 12), mat.rz((i / 5) * TAU)])])), chiavistello: M(attorno(12, 0, tornio([[0, 0], [1.5, 0], [1.5, 6], [1.3, 6.3], [0, 6.3]], 18))),
        base: M(tornio([[0, 0], [16.4, 0], [16.4, 1.6], [15.6, 2.4], [0, 2.4]], 96)), disco: M(piano(29, 29)), pomo: M(griglia(180, 12, (u, t) => { const a = u * TAU, pr = [[6.6, 0], [6.6, 0.5], [5.6, 0.9], [5.5, 4.2], [5.1, 4.8], [0, 5.1]], q = t * 5, i = Math.min(4, Math.floor(q)), f = q - i, r = pr[i][0] + (pr[i + 1][0] - pr[i][0]) * f, y = pr[i][1] + (pr[i + 1][1] - pr[i][1]) * f, z = y > 0.8 && y < 4.6 ? 1 + 0.035 * Math.sign(Math.sin(a * 30)) : 1; return [Math.sin(a) * r * z, y, Math.cos(a) * r * z]; })),
        indice: M({ p: [-1.5, 1.7, 0, 1.5, 1.7, 0, 0, -1.4, 0], n: [0, 0, 1, 0, 0, 1, 0, 0, 1], u: [0, 0, 1, 0, 0.5, 1], i: [0, 2, 1] }), spia: M(tornio([[0, 0], [1.5, 0], [1.4, 0.7], [0.8, 1.2], [0, 1.4]], 20)),
        stanza: M(blocco(150, 96, 190, 1)), ripiano: M(blocco(120, 2, 60, 0.4)), oro: (n) => M(unisci(pos.slice(0, n).map((p) => [barra, mat.va(...p)]))), cardine: M(unisci([[cil(3.2, 22), mat.va(-41, 9, -1)], [cil(3.2, 22), mat.va(-41, -31, -1)]])),
      };
    } const P = L.pronto, A = k.dati.numeri, scelti = pesca(A.length, N, k.leggi("visti") || []); k.salva("visti", [...(k.leggi("visti") || []).filter((i) => !scelti.includes(i)), ...scelti].slice(-(A.length - N)));
    const ui = html(`<div class="colpo"><div class="targa-c"><p class="passo-c"></p><h2 class="chiesta"></h2><p class="fatto" aria-live="polite"></p></div><div class="presa" role="slider" tabindex="0" aria-label="Manopola della cassaforte" aria-valuemin="0" aria-valuemax="99" aria-valuenow="0"></div>
      <div class="comandi"><p class="cifra" aria-hidden="true">0</p><button type="button" class="meno" aria-label="Uno in meno">−</button><button type="button" class="prova">Prova</button><button type="button" class="piu" aria-label="Uno in più">+</button></div></div>`); k.campo.append(ui); const $ = (s) => ui.querySelector(s);
    let i = 0, giri = 0, v = 0, prova = 0, stato = "gira", tot = 0, lampo = 0; const spie = Array(N).fill(0), man = molla(0, 260, 26), vol = molla(0, 26, 7), chiav = molla(0, 70, 13), porta = molla(0, 9, 5.6), dentro = molla(0, 7, 5), scossa = molla(0, 420, 15); let oro = null;
    const mostra = () => { $(".cifra").textContent = v; $(".presa").setAttribute("aria-valuenow", v); };
    const metti = (g) => { if (stato !== "gira") return; giri = g; const n = segna(giri); man.a = giri; if (n !== v) { v = n; k.suona("scatto", { d: v % 10 === 0 }); if (v % 10 === 0) k.vibra(6); mostra(); } };
    const domanda = () => { const d = A[scelti[i]]; stato = "gira"; prova = 0; ui.dataset.stato = "gira"; $(".passo-c").textContent = `Numero ${i + 1} di ${N}`; $(".chiesta").textContent = d[0]; $(".fatto").textContent = "Tre tentativi"; $(".prova").textContent = "Prova"; k.di(d[0]); k.tensione(i / N); };
    const premi = () => {
      if (stato === "gira") { const d = A[scelti[i]]; prova++; const ok = v === d[1];
        if (ok || prova >= PROVE) { const p = ok ? punti(prova) : 0; tot += p; spie[i] = ok ? 1 : -1; stato = "detto"; ui.dataset.stato = ok ? "si" : "no"; if (!ok) { giri = Math.round(giri) + d[1] / 100; man.a = giri; v = d[1]; mostra(); } $(".fatto").textContent = `${ok ? (prova === 1 ? "Al primo colpo." : "Aperto.") : `Era ${d[1]}.`} ${d[2]}`; $(".prova").textContent = i + 1 < N ? "Avanti" : "Apri la porta"; k.annota(ok, d[0], d[1], d[2]); k.suona(ok ? "chiavistello" : "niente"); k.vibra(ok ? 18 : [20, 40, 20]); scossa.u = ok ? 5 : 16; chiav.a = (i + 1) / N; }
        else { $(".fatto").textContent = `${aiuto(v, d[1])}. ${PROVE - prova === 1 ? "Ultimo tentativo" : "Ancora due tentativi"}`; scossa.u = 9; k.suona("niente"); k.vibra(12); }
      } else if (stato === "detto") { if (++i < N) domanda(); else apri(); }
    };
    const apri = async () => {
      stato = "apre"; ui.classList.add("via-c"); k.di("La porta si apre"); const n = lingotti(tot); oro = n ? P.oro(n) : null; vol.a = 1.5; k.suona("ruota"); await k.aspetta(k.calmo ? 0 : 1100); porta.a = 1; k.suona("porta"); await k.aspetta(k.calmo ? 0 : 900); dentro.a = 1; await k.aspetta(k.calmo ? 0 : 1500); k.suona("oro"); fine(n);
    };
    const fine = (n) => {
      stato = "fine"; const [t, x] = verdetto(tot), pr = k.primato("migliore", n), ch = String(n), f = html(`<div class="bottino"><p class="quanti">${ch}<small> lingotti su ${lingotti(N * PROVE)}</small></p><h2 tabindex="-1">${testo(t)}</h2><p>${testo(x)}</p><p class="primato">${pr.nuovo ? "È il tuo bottino migliore." : `Il tuo migliore: ${pr.migliore}.`}</p></div>`);
      f.append(k.azioni({ ancora: "Un altro colpo", condividi: `Cassaforte, sul Pegaso: ${n} lingotti su ${lingotti(N * PROVE)}. ${t}.` })); ui.remove(); k.campo.append(f); f.querySelector("h2").focus({ preventScroll: true });
    };
    $(".prova").addEventListener("click", premi); $(".meno").addEventListener("click", () => metti(Math.round(giri * 100 - 1) / 100)); $(".piu").addEventListener("click", () => metti(Math.round(giri * 100 + 1) / 100));
    let a0 = 0; const ang = (p) => { const c = L.proietta([0, 0, 6]); return Math.atan2(p.y - c[1], p.x - c[0]); };
    k.trascina(ui, { giu: (p) => { if (stato !== "gira") return false; a0 = ang(p); }, muovi: (p) => { const a = ang(p); let d = a - a0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; a0 = a; metti(giri - d / TAU); }, su: () => { if (stato === "gira") metti(Math.round(giri * 100) / 100); } });
    k.su(k.sala, "keydown", (ev) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (d && stato !== "fine") { ev.preventDefault(); metti(Math.round(giri * 100 + d * (ev.shiftKey ? 10 : 1)) / 100); } else if (ev.key === "Enter" && !ev.target.closest("button") && stato !== "fine") { ev.preventDefault(); premi(); } });
    const ACC = { c: [0.62, 0.64, 0.67], r: 0.24, k: 1, pelle: TORNITO }, SCURO = { c: [0.3, 0.32, 0.35], r: 0.3, k: 1, pelle: TORNITO }, OTTONE = { c: [0.86, 0.6, 0.26], r: 0.2, k: 1 }, CROMO = { c: [0.86, 0.87, 0.88], r: 0.13, k: 1 };
    k.giro((dt, t) => {
      const W = k.sala.clientWidth, H = k.sala.clientHeight, asp = W / H, v0 = asp < 0.9, fov = 26, g = man.passo(dt), vo = vol.passo(dt), c = chiav.passo(dt), po = porta.passo(dt), de = dentro.passo(dt), sc = k.calmo ? 0 : scossa.passo(dt) * 0.02;
      const D = v0 ? distanza(94, 100, fov, asp) : distanza(100, 98, fov, asp), s = v0 ? [0, 0.16 * (1 - de) + (-0.42) * de] : [-0.4 * (1 - de) - 0.44 * de, 0], z = D * (1 - de) + (v0 ? 86 : 78) * de, lum = Math.min(1, po * 1.6), buio = k.scuro ? 0.62 : 1;
      const T = mat.per(mat.va(-41, 0, -1), mat.ry(-po * 1.95), mat.va(41, 0, 1)), l = [
        { maglia: P.muro, mat: { d: P.d, s: P.s, b: P.b, c: [0.78 * buio, 0.8 * buio, 0.84 * buio], pelle: MURO } }, { maglia: P.cornice, mat: ACC, M: GIU }, { maglia: P.rivetti, mat: CROMO }, { maglia: P.cardine, mat: SCURO },
        { maglia: P.porta, mat: ACC, M: mat.per(T, GIU) }, { maglia: P.perni, mat: OTTONE, M: mat.per(T, mat.va(0, 0, 0)) }, { maglia: P.volano, mat: OTTONE, M: mat.per(T, mat.va(0, 0, 5.4), mat.rz(-vo * TAU + 0.31)) },
        { maglia: P.base, mat: { c: [0.02, 0.02, 0.025], r: 0.35, k: 0 }, M: mat.per(T, mat.va(0, 0, 5), GIU) }, { maglia: P.disco, mat: { d: P.q, r: 0.4, k: 0, tipo: 1, pelle: "void pelle(inout Pelle s) { if (length(vU - .5) > .497) discard; s.lacca = 1.; }" }, M: mat.per(T, mat.va(0, 0, 7.5), mat.rz(g * TAU + sc)) }, { maglia: P.pomo, mat: CROMO, M: mat.per(T, mat.va(0, 0, 7.6), mat.rz(g * TAU + sc), GIU) },
        { maglia: P.indice, mat: { c: [0.9, 0.03, 0.01], em: [0.5, 0.01, 0], r: 0.4, k: 0 }, M: mat.per(T, mat.va(0, 16.2, 8.2)) },
        ...(v0 ? [] : spie).map((x, n) => { const a = Math.PI / 2 + (2.5 - n) * 0.16, on = x === 0 ? (n === i && stato === "gira" ? 0.35 + 0.3 * Math.sin(t * 4) : 0) : 1, col = x > 0 ? [0.05, 1, 0.25] : x < 0 ? [1, 0.06, 0.02] : [1, 0.62, 0.08]; return { maglia: P.spia, mat: { c: col.map((q) => q * 0.25 + 0.02), em: col.map((q) => q * on * 2.6), r: 0.15, k: 0 }, M: mat.per(mat.rz(a), mat.va(46, 0, 0), GIU) }; }),
      ];
      if (po > 0.01) { for (let n = 0; n < 12; n++) { /* chiavistelli attorno al bordo */ const a = ((n + 0.5) / 12) * TAU; l.push({ maglia: P.spia, mat: CROMO, M: mat.per(T, mat.rz(a), mat.va(29 + 3 * (1 - c), 0, -12), mat.ry(Math.PI / 2), mat.sc(1.1, 1.1, 3), GIU) }); }
        l.push({ maglia: P.stanza, mat: { d: P.d, s: P.s, b: null, senzaOmbra: true, c: [1, 0.8, 0.55], em: [0.05 * lum, 0.03 * lum, 0.012 * lum], r: 0.9, k: 0, pelle: "void pelle(inout Pelle s) { if (vN.z > .5) discard; vec2 q = (abs(vN.y) > .5 ? vP.xz : abs(vN.x) > .5 ? vP.zy : vP.xy) * .012; s.c = lin(texture(uDt, q).rgb) * uC; s.em += s.c * .5 * exp(-length(vP - vec3(0., 24., -70.)) * .022); }" }, M: mat.va(0, 14, -112) }, { maglia: P.ripiano, mat: { c: [0.1, 0.09, 0.08], r: 0.5, k: 0.6 }, M: mat.va(0, -22, -74) });
        if (!oro) l.push([P.forziere, mat.posa(0, -21, -66, -0.45, 0, 0, 0.36), { treasure_chest_lid: mat.rx(-1.25) }, () => ({ pelle: LEGNO_SCURO })]); if (oro) l.push({ maglia: oro, mat: { c: [1, 0.72, 0.27], r: 0.2, k: 1, em: [0.42 * lum, 0.22 * lum, 0.035 * lum] }, M: mat.va(2, -19.1, -58) }); if (tot > 5) l.push([P.calici, mat.posa(-36, -21, -62, 0.4, 0, 0, 0.62)]); if (tot > 11) l.push([P.forziere, mat.posa(38, -21, -78, -0.5, 0, 0, 0.42), { treasure_chest_lid: mat.rx(-1.1) }, () => ({ pelle: LEGNO_SCURO })]); }
      L.disegna(l, { t, cam: { da: [Math.sin(t * 0.25) * (k.calmo ? 0 : 1.2) + sc * 6, 3 - 1 * de, z], a: [0, -4 * de, 0 - 60 * de], sposta: s, fov, vicino: 6, lontano: 900, fisso: true }, centro: [0, 0, -30 * de], taglia: 60, luce: { forza: (k.scuro ? 1.7 : 2.5) + lum * 0.8, amb: k.scuro ? 0.75 : 1.05, sole: [-0.45, 0.62, 0.75], larga: 0.02, colore: [1, 0.96, 0.9] }, pellicola: { film: true, esp: 0.92, vig: 0.32, alone: 0.07, con: 0.08 }, fuoco: { d: z + 60 * de, f: de > 0.5 ? 0.6 : 0.25 } });
    });
    domanda(); mostra(); setTimeout(() => $(".presa")?.focus({ preventScroll: true }), 50);
  },
};
