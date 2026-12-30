import { html, testo, ricorda } from "../comune/sala.js?v=89c256b4";
import { mat, molla } from "../comune/lente.js?v=89c256b4";
import { scegli as pescaNuove, assi, ora, orario, quando, OROLOGI } from "./regole.js?v=89c256b4";
import { torre, clima, FINESTRE, CIELO, PIETRA, ASSI, TRAVE, ORO, OTTONE, VETRO, CITTA } from "./torre.js?v=89c256b4";
/* La soffitta di un orologio da torre, vista da dentro. Girando le lancette gira il giorno: il sole attraversa il vetro, le ombre dei numeri strisciano sul pavimento, la città si accende.
   Ogni ora fermata lascia uno spillo d'ottone sul quadrante; ogni due domande cambia la stagione. */
const PI = Math.PI, G = PI / 180;
/* cinque stagioni, due domande ciascuna: nuvole, pioggia, neve */
const TEMPI = [{ nu: 0.16 }, { nu: 0.42 }, { nu: 0.60 }, { nu: 0.95, pio: 1 }, { nu: 0.62, ne: 1 }];
export default {
  stanza: { t: 2.2, buio: 0.45 }, tieni: true,
  ambiente(S) { let p = 0; S.ognitanto(1, 1, () => { S.colpo("legno", { f: p++ % 2 ? 190 : 230, vol: 0.09, eco: 0.5 }); S.colpo("tasto", { f: 700, vol: 0.03, eco: 0.5 }); }); S.letto({ vol: 0.05, taglio: 380, onda: [9, 0.5] }); },
  suoni: {
    scatto: (S) => { S.colpo("tasto", { f: 1500, vol: 0.14, varia: 0.05 }); S.colpo("legno", { f: 420, vol: 0.05 }); }, mezza: (S) => S.colpo("metallo", { f: 1300, vol: 0.09, eco: 0.4 }),
    leva: (S) => { S.colpo("metallo", { f: 240, vol: 0.32 }); S.colpo("legno", { f: 120, vol: 0.4, dopo: 0.10 }); S.colpo("tasto", { f: 600, vol: 0.4, dopo: 0.16 }); }, spillo: (S) => { S.colpo("campana", { f: 1174, vol: 0.12, eco: 0.7 }); S.colpo("metallo", { f: 2300, vol: 0.12 }); },
    campana: (S) => { S.colpo("campana", { f: 165, vol: 0.4, eco: 0.9 }); S.colpo("cassa", { f: 82, vol: 0.18 }); }, rintocco: (S) => { for (let i = 0; i < 3; i++) { S.colpo("campana", { f: 147, vol: 0.44, eco: 0.9, dopo: i * 1.15 }); S.colpo("cassa", { f: 74, vol: 0.2, dopo: i * 1.15 }); } }, corsa: (S) => { for (let i = 0; i < 22; i++) S.colpo("tasto", { f: 1100, vol: 0.12, dopo: 0.09 * i * (1 + i * 0.02) }); },
  },
  record: (l) => (l("ultimo") ? [["L’ultima volta", l("ultimo")]] : []),
  album: (d) => d.fasce.map((f) => [f.id, f.n]),
  async avvia(k) {
    const L = k.L || (await k.lente({ luce: "caveau", ombre: 2048, dpr: 2 })), P = (L.pronto ||= torre(L));
    const TUTTE = k.dati.domande, pesca = pescaNuove(TUTTE, k.leggi("visti") || []); k.salva("visti", ricorda(k.leggi("visti") || [], pesca, TUTTE.length - 10));
    const D = pesca.map((i) => TUTTE[i]), r = []; let i = 0, T = 0, v = 9, finito = null, mosso = false, tacca = 0, fase = k.calmo ? "gioca" : "arrivo", spilli = [], posa = 0;
    const H = molla(4.4, 60, 15), leva = molla(0, 160, 15), passo = molla(0, 5, 4.4), te = { nu: 0.16, pio: 0, ne: 0 }, punta = [0, 0], scossa = molla(0, 200, 9);
    const ui = html(`<div class="torre-o"><h2 class="chiede-o" tabindex="-1"></h2><div class="ruota" role="slider" tabindex="0" aria-label="Lancette"></div><p class="legge"><b></b> <span></span></p><button type="button" class="ferma-ora" disabled><span>Ferma l’ora</span></button></div>`), $ = (s) => ui.querySelector(s), R = $(".ruota"), F = $(".ferma-ora"); k.campo.append(ui);
    const largo = () => k.sala.clientWidth > k.sala.clientHeight * 1.05;
    const scrivi = () => { $(".legge b").textContent = orario(v); $(".legge span").textContent = quando(v); R.setAttribute("aria-valuetext", `${orario(v)} ${quando(v)}`); R.setAttribute("aria-valuenow", Math.round(v * 60)); };
    const vai = (n) => { if (fase !== "gioca") return; const d = D[i]; n = k.limita(n, d[3], d[4]); if (Math.abs(n - v) < 1e-6) return; v = n; H.a = v; const q = Math.floor(Math.round(v * 60) / (d[7] ? 5 : 15)); if (q !== tacca) { tacca = q; k.suona(q % (d[7] ? 3 : 4) ? "scatto" : "mezza"); k.vibra?.(4); } mosso = true; F.disabled = false; scrivi(); };
    let ang = null, grezzo = v; const centro = [0, 0];
    const mostra = () => { const d = D[i], n = TEMPI[Math.max(0, OROLOGI.indexOf(d[2]))]; te.a = { nu: 0, pio: 0, ne: 0, ...n }; if (k.calmo) Object.assign(te, te.a); $(".chiede-o").textContent = d[1].replace(/([.?] )(\S{1,3}) /g, "$1$2\u00a0"); ui.classList.remove("cambia"); v = Math.round(((d[3] + d[4]) / 2) * 12) / 12; /* le lancette vanno alla nuova domanda per la via più corta */ while (H.v - v > 12) H.ferma(H.v - 24); while (v - H.v > 12) H.ferma(H.v + 24); H.a = v; if (k.calmo) H.ferma(v); mosso = false; F.disabled = true; R.setAttribute("aria-valuemin", Math.round(d[3] * 60)); R.setAttribute("aria-valuemax", Math.round(d[4] * 60)); scrivi(); k.di(`${d[1]} Domanda ${i + 1} di ${D.length}.`); grezzo = v; passo.a = i / 9; if (k.calmo) passo.ferma(); fase = "gioca"; };
    const angolo = (e) => Math.atan2(e.clientX - centro[0], centro[1] - e.clientY);
    k.su(R, "pointerdown", (e) => { if (fase !== "gioca") return; try { R.setPointerCapture(e.pointerId); } catch (x) { /* già andato */ } ang = angolo(e); grezzo = v; });
    k.su(R, "pointermove", (e) => { if (ang === null || fase !== "gioca") return; const a = angolo(e); let d = a - ang; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; ang = a; const q = D[i]; grezzo = k.limita(grezzo + (d / (2 * PI)) * (q[7] ? 1 : 12), q[3] - 0.05, q[4] + 0.05); const pa = q[7] ? 60 : 12; vai(Math.round(grezzo * pa) / pa); });
    for (const n of ["pointerup", "pointercancel"]) k.su(R, n, () => { ang = null; });
    k.su(R, "keydown", (e) => { const q = D[i]; if (!q || fase !== "gioca") return; const p = q[7] ? 1 / 60 : 0.25, m = { ArrowRight: p, ArrowUp: p, ArrowLeft: -p, ArrowDown: -p, PageUp: p * 5, PageDown: -p * 5 }[e.key]; if (m) { e.preventDefault(); vai(v + m); } else if (e.key === "Enter" && mosso) { e.preventDefault(); F.click(); } });
    F.addEventListener("click", async () => { if (fase !== "gioca") return; fase = "ferma"; r[i] = v; H.ferma(v); leva.a = 1; k.vibra([8, 60, 22]); k.suona("leva"); await k.aspetta(k.calmo ? 0 : 150); scossa.u = 5; spilli.push({ h: v, t: 0, m: D[i][7] }); k.suona("spillo"); k.suona("campana"); ui.classList.add("cambia"); await k.aspetta(k.calmo ? 80 : 620); leva.a = 0; if (++i < D.length) { mostra(); R.focus({ preventScroll: true }); } else fine(); });
    k.su(k.sala, "pointermove", (e) => { punta[0] = e.clientX / innerWidth - 0.5; punta[1] = e.clientY / innerHeight - 0.5; });
    /* la fine: un giorno intero passa sul vetro, poi le lancette si fermano sulla tua ora */
    const fine = async () => {
      const { fascia: f, minuti: m } = ora(k.dati.fasce, assi(D, r)), h = m / 60, s = orario(h); fase = "corre"; ui.remove(); k.salva("ultimo", s); k.trovato(f.id); te.a = { nu: 0.40, pio: 0, ne: 0 }; passo.a = 1.5; if (k.calmo) { Object.assign(te, te.a); passo.ferma(); H.ferma(h); } else { k.suona("corsa"); const da = H.v; let a = h; while (a < da + 14) a += 24; await k.anima(3400, (e) => H.ferma(da + (a - da) * e), (x) => 1 - (1 - x) ** 2.6 * (1 + 0.6 * x)); }
      finito = f; k.vibra(12); scossa.u = 6; k.suona("rintocco");
      const e = html(`<div class="scocca"><p class="dice-o">Sei le</p><h2 tabindex="-1">${s}</h2><h3>${testo(f.n)}</h3><p>${testo(f.t)}</p><p class="gioco-o">È un gioco, non un test psicologico. L’ora esatta viene dalle tue dieci risposte: sono gli spilli sul quadrante.</p></div>`); e.append(k.azioni({ ancora: "Rimetti a zero", condividi: `Sul Pegaso sono le ${s}: ${f.n}. E tu, che ora sei?` })); k.campo.append(e); e.querySelector("h2").focus({ preventScroll: true });
    };
    const D0 = 9.5, per = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => mat.per(mat.va(x, y, z), mat.ry(ry), mat.rx(rx), mat.rz(rz), mat.sc(sx, sy, sz));
    k.giro((dt) => {
      T += k.calmo ? 0 : dt; const w = k.sala.clientWidth, h = k.sala.clientHeight, g = largo(), As = w / h, hh = k.calmo ? (H.ferma(H.a), H.a) : H.passo(dt), C = clima(hh), st = Math.min(1, dt * 1.3), pa = k.calmo ? passo.v : passo.passo(dt), sc = k.calmo ? 0 : scossa.passo(dt), le = k.calmo ? leva.a : leva.passo(dt); if (te.a) for (const n of ["nu", "pio", "ne"]) te[n] += (te.a[n] - te[n]) * st;
      const l = [], me = (maglia, m, M, q) => l.push({ maglia, mat: q ? { ...m, q } : m, M: M || mat.id() }), lam = C.notte * 0.9 + 0.12 + te.pio * 0.25;
      const pietra = { c: [1, 1, 1], pelle: PIETRA, k: 0 }, oro = { c: [1, 1, 1], pelle: ORO, k: 1 }, ott = { c: [1, 1, 1], pelle: OTTONE, k: 1 }, tr = { c: [1, 1, 1], pelle: TRAVE, k: 0 };
      me(P.muro, pietra); me(P.conci, pietra); me(P.ferri, oro, null, [0.35, 0, 0, 0]); me(P.numeri, oro, null, [1, 0.12 + lam * 0.16, 0, 0]);
      const gh = -hh * 30 * G, gm = -(((hh * 60) % 60) * 6) * G; me(P.ore, oro, mat.per(mat.va(0, 0, 0.16), mat.rz(gh)), [1, 0.16 + lam * 0.22, 0, 0]); me(P.minuti, oro, mat.per(mat.va(0, 0, 0.27), mat.rz(gm)), [1, 0.16 + lam * 0.22, 0, 0]); me(P.pomo, ott, mat.per(mat.va(0, 0, 0.26), mat.rx(PI / 2), mat.sc(0.8, 0.6, 0.8)));
      /* gli spilli delle ore già fermate */ for (const s of spilli) { s.t += dt; const q = k.calmo ? 1 : Math.min(1, s.t / 0.16), a = s.h * 30 * G, r0 = 2.5; me(P.spillo, { ...ott, c: [1, 1, 1], pelle: `void pelle(inout Pelle s) { s.c = mix(vec3(1., .72, .30), vec3(.40, .60, 1.), uQ.x); s.k = .9; s.r = .22; s.em = s.c * .22; }` }, mat.per(mat.va(Math.sin(a) * r0, Math.cos(a) * r0, 0.10 + (1 - q) * 1.6), mat.rx(PI / 2), mat.sc(0.92)), [(s.h % 24 + 24) % 24 < 6 || (s.h % 24) > 20 ? 1 : 0, 0, 0, 0]); }
      /* la città e il cielo dietro al vetro */ me(P.citta, { pelle: CITTA, c: [1, 1, 1], em: C.cie, senzaOmbra: true }, mat.va(0, -0.4, 0), [FINESTRE(hh), te.ne, te.nu * 0.35 + te.pio * 0.65 + te.ne * 0.4, C.giorno]);
      me(P.vetro, { tipo: 2, pelle: VETRO, c: [1, 1, 1] }, null, [te.pio, te.ne, 0.1 + C.giorno, 0]);
      /* la soffitta */ me(P.piano, { pelle: ASSI, c: [1, 1, 1], k: 0 }, per(0, -2.98, 5, 16, 11, 1, -PI / 2)); me(P.piano, pietra, per(-5.2, 0, 5, 11, 12, 1, 0, PI / 2)); me(P.piano, pietra, per(5.2, 0, 5, 11, 12, 1, 0, -PI / 2));
      me(P.trave, tr, per(0, 3.62, 2.6, 13, 0.62, 0.55), [1, 0, 0, 0]); me(P.trave, tr, per(-3.15, 0.2, 2.1, 0.42, 8, 0.42), [0, 0, 0, 0]); me(P.trave, tr, per(3.15, 0.2, 2.1, 0.42, 8, 0.42), [0, 0, 0, 0]); me(P.trave, tr, per(-2.55, 2.85, 2.1, 0.26, 2.0, 0.26, 0, 0, -0.8), [0, 0, 0, 0]); me(P.trave, tr, per(2.55, 2.85, 2.1, 0.26, 2.0, 0.26, 0, 0, 0.8), [0, 0, 0, 0]);
      /* il treno di ruote: gira davvero con le lancette */ const a1 = gm * 0.5; me(P.rA, ott, per(2.42, -1.98, 1.35, 1.06, 1.06, 1, 0, 0, a1)); me(P.rB, ott, per(1.02, -2.52, 1.42, 0.38, 0.38, 1, 0, 0, -a1 * 2.8 + 0.1)); me(P.rC, ott, per(-2.75, -2.05, 1.2, 1.34, 1.34, 1, 0, 0, gh * 3)); me(P.perno, ott, per(2.42, -1.98, 0.3, 1.4, 1.5, 1.4, PI / 2)); me(P.perno, ott, per(-2.75, -2.05, 0.3, 1.6, 1.4, 1.6, PI / 2));
      /* la leva che ferma il tempo */ const lx = g ? 1.1 : 0.80, lz = g ? 3.4 : 3.75; if (!finito && fase !== "corre") { me(P.settore, { ...ott }, per(lx, -2.95, lz, 1, 1, 1)); me(P.leva, ott, mat.per(mat.va(lx, -2.9, lz), mat.rx(-0.42 + le * 1.15), mat.sc(1, 0.92, 1))); me(P.pomo, { c: [0.42, 0.02, 0.015], r: 0.22, k: 0, lacca: 1, pelle: "void pelle(inout Pelle s) { s.lacca = 1.; s.r = .3; s.em = uC * uQ.x; }" }, mat.per(mat.va(lx, -2.9, lz), mat.rx(-0.42 + le * 1.15), mat.va(0, 0.88, 0)), [mosso ? 0.35 + 0.2 * Math.sin(T * 4) : 0.04, 0, 0, 0]); }
      /* la lampada: si accende quando fuori fa buio */ const os = k.calmo ? 0 : Math.sin(T * 0.9) * 0.05 + sc * 0.02, La = mat.per(mat.va(-1.62, 3.35, 2.7), mat.rz(os), mat.va(0, -1.42, 0)); me(P.corda, { c: [0.05, 0.035, 0.02], r: 0.9 }, mat.per(La, mat.va(0, 0.55, 0), mat.sc(0.014, 0.9, 0.014))); me(P.lampada, oro, La, [0.2, 0, 0, 0]); me(P.fiamma, { c: [0, 0, 0], em: [5 * lam, 2.3 * lam, 0.6 * lam], senzaOmbra: true, pelle: "void pelle(inout Pelle s) {}" }, La); const lp = mat.punto(La, [0, 0.2, 0.05]), tre = k.calmo ? 1 : 0.94 + 0.06 * Math.sin(T * 9) * Math.sin(T * 5.3);
      /* inquadratura: il quadrante largo quanto lo schermo, e ogni domanda un passo più vicini */ const tanH = 0.292 - 0.017 * pa, tv = g ? 2.62 / D0 / (0.80 + 0.06 * pa) : tanH / As, fov = (2 * Math.atan(tv)) / G, cy = -0.75 + 0.35 * pa, fin = !!finito || fase === "corre";
      posa += ((fin ? 1 : 0) - posa) * Math.min(1, dt * 2); const po = k.calmo ? +fin : posa, sp = g ? [-0.36, 0.02] : [0, (h / w > 1.95 ? 0.08 : 0.06) - 0.42 * po];
      const cie = C.cie, f = C.forza * (1 - te.nu * 0.42) * (1 - te.pio * 0.35);
      L.disegna(l, { t: T, festa: false, cam: { da: [punta[0] * 0.5 * (k.calmo ? 0 : 1), cy, D0], a: [0, cy * 0.12, 0], fov, fisso: true, ferma: true, vicino: 0.8, lontano: 260, minimo: 0.1, sposta: [sp[0], sp[1] + sc * 0.004] }, centro: [0, -0.6, 3.6], taglia: 6.6, scarta: false, cielo: { glsl: CIELO, q: [((hh % 24) + 24) % 24, te.nu, Math.max(te.pio * 0.8, te.ne * 0.45), 0] },
        luce: { sole: C.dir, colore: C.sole, forza: f * 2.1, amb: 0.2, larga: 0.0035, ao: 0.75, giro: 0 }, lumi: [{ p: [0, 0.2, 0.9], c: cie.map((x) => x * (7 + te.nu * 5)), r: 9, m: 3.2 }, { p: lp, c: [9 * lam * tre, 4.4 * lam * tre, 1.4 * lam * tre], r: 8.5, m: 0.25 }], raggi: { f: 0.55 * (1 - te.nu * 0.5), c: C.sole.map((x) => x * (0.35 + 0.65 * Math.min(1, f / 4))) },
        aria: [{ n: 60, c: C.sole.map((x) => x * 1.6), s: 0.014, area: [7, 6, 7], da: [0, 0, 4], su: [0.02, 0.05, 0.01] }, ...(te.ne > 0.05 ? [{ n: Math.round(420 * te.ne), c: [0.5 + C.giorno, 0.55 + C.giorno, 0.75 + C.giorno], s: 0.055, area: [14, 12, 10], da: [0, 0, -7], su: [0.3, -1.1, 0], opaco: 0.7 }] : [])],
        fessure: 0.7, raggio: 0.05, sfondo: ["#000000", "#000000"], pellicola: { film: true, esp: 1.12, vig: 0.24, con: 0.06, sat: 1.08, grana: 0.012, alone: 0.09 } });
      const c = L.proietta([0, 0, 0.1]), b = k.sala.getBoundingClientRect(); centro[0] = b.left + c[0]; centro[1] = b.top + c[1]; if (ui.isConnected) { const e = L.proietta([2.5, 0, 0.1]), ra = Math.abs(e[0] - c[0]); R.style.cssText = `left:${c[0] - ra}px;top:${c[1] - ra}px;width:${ra * 2}px;height:${ra * 2}px`; const q = L.proietta([lx, -2.55, lz]); F.style.left = `${q[0]}px`; F.style.top = `${Math.min(q[1], h - 72)}px`; }
    });
    /* l'arrivo: tre rintocchi prima dell'alba, una parola per rintocco, e la luce entra */
    const comincia = async () => {
      const d = D[0]; const primo = (d[3] + d[4]) / 2; if (k.calmo) { H.ferma(primo); return mostra(); } ui.classList.add("attesa-o"); let salta = false; const t = html(`<p class="nome-o" aria-hidden="true"><span>Che</span><span>ora</span><span>sei</span></p>`), via = () => { salta = true; }; k.campo.append(t); k.su(k.sala, "pointerdown", via, { once: true }); k.su(k.sala, "keydown", (e) => { if (!/Tab|Escape/.test(e.key)) via(); }, { once: true }); H.ferma(4.6); H.a = 5; await k.aspetta(350);
      for (let n = 0; n < 3 && !salta; n++) { t.children[n].classList.add("suona-o"); H.a = 5.6 + n * 0.75; scossa.u = 3; k.suona("campana"); for (let q = 0; q < 6 && !salta; q++) await k.aspetta(100); } if (!salta) { H.a = 7.6; for (let q = 0; q < 6 && !salta; q++) await k.aspetta(100); }
      t.classList.add("via-o"); k.dopo(500, () => t.remove()); ui.classList.remove("attesa-o"); mostra();
    };
    comincia();
  },
};
