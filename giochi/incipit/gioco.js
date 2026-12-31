import { html, testo, ricorda, limita } from "../comune/sala.js?v=a25258f2";
import { molla } from "../comune/lente.js?v=a25258f2";
import { QUANTI, MASSIMO, scaletta, scelte, righe, vale, voto } from "./regole.js?v=a25258f2";
/* Notte, una lampada, una macchina a pallina che scrive da sola. In primo piano, quattro libri: si sfila quello giusto.
   La stanza è un rendering (due luci: lampada e alba); carta, pallina e libri sono vivi. */
const RIGA = 20, CASELLE = RIGA + 2, CELLA = 47, ALTA = 90, TW = CASELLE * CELLA, TH = 936;
/* dove stanno le cose nelle due inquadrature: angoli del foglio (alto sx, alto dx, basso sx, basso dx), pallina, fra 0 e 1 */
const PIANI = {
  v: { w: 860, h: 1864, foglio: [[0.02062, -0.05839], [0.97938, -0.05839], [0.10352, 0.32405], [0.89648, 0.32405]], palla: [0.36, 0.3, 0.28, 0.1] },
  o: { w: 1600, h: 1000, foglio: [[0.02239, -0.23924], [0.47726, -0.23924], [0.06745, 0.38378], [0.4794, 0.38378]], palla: [0.2, 0.36, 0.2, 0.18] },
};
/* la tela stesa sul foglio in prospettiva: la matrice che porta un rettangolo w×h su quattro punti */
function stendi(w, h, [a, b, c, d]) {
  const dx1 = b[0] - d[0], dx2 = c[0] - d[0], dx3 = a[0] - b[0] + d[0] - c[0], dy1 = b[1] - d[1], dy2 = c[1] - d[1], dy3 = a[1] - b[1] + d[1] - c[1], q = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / q, i = (dx1 * dy3 - dx3 * dy1) / q, A = b[0] - a[0] + g * b[0], B = c[0] - a[0] + i * c[0], D = b[1] - a[1] + g * b[1], E = c[1] - a[1] + i * c[1];
  const M = [A / w, D / w, 0, g / w, B / h, E / h, 0, i / h, 0, 0, 1, 0, a[0], a[1], 0, 1];
  return { css: `matrix3d(${M.map((x) => +x.toFixed(8)).join()})`, punto: (x, y) => { const z = M[3] * x + M[7] * y + 1; return [(M[0] * x + M[4] * y + M[12]) / z, (M[1] * x + M[5] * y + M[13]) / z]; } };
}
const TELE = [["#7d1420", "#f6d58d"], ["#143a66", "#f3dc9c"], ["#c98a12", "#2a1503"], ["#175238", "#f3dc9c"], ["#53235c", "#f6d58d"], ["#c9b894", "#3a1410"]];
export default {
  stanza: { t: 0.5, buio: 0.5 },
  musica: { bpm: 72, accordi: [[45, 52, 57, 60], [41, 48, 57, 60], [48, 52, 55, 60], [43, 50, 55, 59]], arpa: [0, null, 2, null, 3, null, 1, null], corpo: "kalimba", canto: "celesta", basso: "corda", tonica: 69, vol: 0.26, tappeto: 0.05, voce: 0.1 },
  ambiente(S) { S.letto({ vol: 0.035, taglio: 150, onda: [9, 0.2] }); S.ognitanto(7, 16, (s) => s.colpo("legno", { f: 210, vol: 0.05, eco: 0.5 })); },
  suoni: {
    batte: (S) => { S.colpo("tasto", { f: 860 + Math.random() * 300, vol: 0.26 }); S.colpo("latta", { f: 1500, vol: 0.05 }); S.soffio(0.022, { vol: 0.2, taglio: 2600, tipo: "bandpass", attacco: 0.002 }); },
    spazio: (S) => S.colpo("tasto", { f: 340, vol: 0.14 }),
    ritorno: (S) => { S.colpo("campana", { f: 1900, vol: 0.13 }); S.soffio(0.24, { vol: 0.15, taglio: 500, a: 1500, tipo: "bandpass", attacco: 0.02 }); S.colpo("legno", { f: 190, vol: 0.32, dopo: 0.24 }); },
    carta: (S) => { for (let i = 0; i < 9; i++) S.colpo("tasto", { f: 1200 + i * 60, vol: 0.13, dopo: i * 0.032 }); S.soffio(0.42, { vol: 0.16, taglio: 1800, a: 3800, tipo: "bandpass", attacco: 0.05 }); },
    lampada: (S) => { S.colpo("tasto", { f: 520, vol: 0.5 }); S.nota(120, 0.7, { tipo: "sine", vol: 0.04, dopo: 0.05 }); },
    sfila: (S) => { S.soffio(0.2, { vol: 0.17, taglio: 900, a: 2200, tipo: "bandpass", attacco: 0.03 }); S.colpo("cassa", { f: 150, vol: 0.32, dopo: 0.12 }); },
    cade: (S) => { S.colpo("cassa", { f: 96, vol: 0.7, dopo: 0.2 }); S.colpo("carta", { vol: 0.4, dopo: 0.22 }); },
    bravo: (S) => { S.fila("celesta", [76, 81, 88], 0.08, { vol: 0.26, eco: 0.5 }); S.colpo("cassa", { f: 140, vol: 0.3 }); },
  },
  record: (l) => (l("punti") ? [["Il tuo meglio", `${l("punti")} su ${MASSIMO}`]] : []),
  sfida: (v) => `${v} punti su ${MASSIMO}`,
  traguardi: [["Prima riga", "Leggi otto inizi", () => true], ["Lettore forte", "Fai almeno 13 punti", (p) => p.punti >= 13], ["Topo di biblioteca", "Fai almeno 19 punti", (p) => p.punti >= 19]],
  async avvia(k) {
    k.conCopertina = true;
    const B = k.dati.libri, visti = k.leggi("visti") || [], giro = scaletta(B, visti); k.salva("visti", ricorda(visti, giro, 4));
    const ui = html(`<div class="scrittoio" data-stato="attesa"><div class="stanza-i"><div class="inquadra-i"><img class="lume-i" alt=""><img class="alba-i" alt=""><canvas class="battuto-i" width="${TW}" height="${TH}" aria-hidden="true"></canvas><i class="palla-i"></i><i class="penombra-i"></i></div></div><p class="testata-i"><span></span><b></b></p><p class="lettore-i" aria-live="polite"></p><div class="mensola-i"></div><div class="scheda-i" hidden></div></div>`);
    k.campo.append(ui); const $ = (s) => ui.querySelector(s), tela = $(".battuto-i"), X = tela.getContext("2d"), palla = $(".palla-i"), quadro = $(".inquadra-i"), mensola = $(".mensola-i"), carta = $(".scheda-i");
    let i = -1, somma = 0, stato = "titolo", R = [], tot = 0, fatti = 0, acc = 0, pausa = 0, op = [], rr = 0, cc = 0, veloce = 1, P = PIANI.v, F = null, scala = 1, W = 0, H = 0, salta = null; const letti = [];
    const alba = molla(0, 6, 5), px = molla(0, 1500, 74), sale = molla(0, 260, 26), scossa = molla(0, 420, 15), vicino = molla(0, 90, 13); let battuta = 0, giraA = 0;

    /* ---- l'inquadratura ---- */
    const misura = () => {
      const w = k.sala.clientWidth, h = k.sala.clientHeight; if (w === W && h === H) return; W = w; H = h; const oriz = w / h > 0.9, n = oriz ? "o" : "v", nuovo = PIANI[n]; ui.dataset.vista = n;
      if (nuovo !== P || !F) { P = nuovo; $(".lume-i").src = k.file(`lampada-${n}.webp`); $(".alba-i").src = k.file(`alba-${n}.webp`); quadro.style.width = P.w + "px"; quadro.style.height = P.h + "px"; F = stendi(TW, TH, P.foglio.map(([x, y]) => [x * P.w, y * P.h])); tela.style.transform = F.css; const [x, y, a, b] = P.palla; palla.style.cssText = `left:${x * P.w}px;top:${y * P.h}px;width:${a * P.w}px;height:${b * P.h}px;background-image:url("${k.file(`palla-${n}.webp`)}")`; }
      scala = Math.max(w / P.w, h / P.h); ui.style.setProperty("--riga-i", `${(F.punto(0, TH)[1] * scala).toFixed(0)}px`); disegna();
    };
    const colonna = (c) => (c + 1.5) * CELLA;

    /* ---- la carta: righe battute, con l'inchiostro mai uguale ---- */
    const seme = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
    let grande = null;
    const disegna = () => {
      X.clearRect(0, 0, TW, TH); const s = sale.v; X.fillStyle = X.strokeStyle = "#17130f"; X.textAlign = "center"; X.textBaseline = "alphabetic"; X.lineJoin = "round";
      if (grande) { const n = grande.fatte, px_ = grande.px; X.font = `${px_}px Insegna, monospace`; X.lineWidth = px_ * 0.055; [...grande.t].slice(0, n).forEach((l, j) => { const x = TW / 2 + (j - (grande.t.length - 1) / 2) * px_ * 0.6, y = TH - 84 - s; X.save(); X.globalAlpha = 0.9 + seme(j) * 0.1; X.translate(x, y + (seme(j + 5) - 0.5) * 6); X.rotate((seme(j + 9) - 0.5) * 0.03); X.strokeText(l, 0, 0); X.fillText(l, 0, 0); X.restore(); }); return; }
      X.font = "70px Insegna, monospace"; X.lineWidth = 3.4;
      for (let r = 0; r <= rr && r < R.length; r++) { const y = TH - 58 - (rr - r) * ALTA - s, lim = r < rr ? 99 : cc; if (y < -60) continue; [...R[r]].slice(0, lim).forEach((l, c) => { if (l === " ") return; const q = seme(r * 31 + c * 7 + l.charCodeAt(0)); X.globalAlpha = 0.8 + q * 0.2; X.save(); X.translate(colonna(c), y + (q - 0.5) * 3.4); X.strokeText(l, 0, 0); X.fillText(l, 0, 0); X.restore(); }); X.globalAlpha = 1; }
    };
    const fotogramma = (n) => { palla.style.backgroundPosition = `${n * 20}% 0`; };
    const colpisce = (l) => { giraA = l.charCodeAt(0) % 4; battuta = 0.075; if (!k.calmo) { fotogramma(4 + (l.charCodeAt(0) & 1)); scossa.v += 5; } };

    /* ---- la battitura ---- */
    const testata = () => { $(".testata-i span").textContent = `Libro ${Math.max(1, i + 1)} di ${QUANTI}`; $(".testata-i b").textContent = stato === "scegli" ? `ora vale ${vale(fatti, tot)}` : `${somma} ${somma === 1 ? "punto" : "punti"}`; };
    const batti = () => {
      const l = R[rr][cc]; cc++; fatti++; px.a = colonna(Math.min(cc, R[rr].length)); if (l !== " ") { colpisce(l); if (veloce === 1 || fatti % 4 === 0) k.suona("batte"); } else if (veloce === 1) k.suona("spazio");
      if (cc >= R[rr].length && rr < R.length - 1) { rr++; cc = 0; px.a = colonna(0); if (!k.calmo) { sale.v = -ALTA; sale.u = 0; } sale.a = 0; pausa = veloce === 1 ? 0.4 : 0.05; if (veloce === 1) k.suona("ritorno"); }
      if (stato === "scegli" && vale(fatti, tot) !== vale(fatti - 1, tot)) testata(); if (fatti >= tot || cc === 0) $(".lettore-i").textContent = R.slice(0, fatti >= tot ? R.length : rr).join(" "); disegna();
    };
    const strappa = async () => { if (k.calmo) return; k.suona("carta"); await k.anima(330, (u) => { sale.v = sale.a = u * TH * 1.1; disegna(); }, (x) => x * x * x); };
    const foglioNuovo = () => { R = []; rr = cc = fatti = 0; grande = null; sale.a = sale.v = sale.u = 0; px.a = colonna(0); disegna(); };

    /* ---- i libri ---- */
    const pulsazione = (b, j) => {
      let y0 = null, tirato = 0, preso = false; const su = (v) => b.style.setProperty("--tira", `${v}px`);
      b.addEventListener("pointerdown", (ev) => { if (ev.button || b.disabled) return; y0 = ev.clientY; preso = false; tirato = 0; b.setPointerCapture(ev.pointerId); b.classList.add("preso-i"); });
      b.addEventListener("pointermove", (ev) => { if (y0 === null) return; tirato = limita(ev.clientY - y0, -140, 6); su(tirato); });
      const fine = () => { if (y0 === null) return; y0 = null; b.classList.remove("preso-i"); if (tirato < -44) { preso = true; dico(j, b); } else su(0); }; b.addEventListener("pointerup", fine); b.addEventListener("pointercancel", () => { y0 = null; b.classList.remove("preso-i"); su(0); });
      b.addEventListener("click", () => { if (preso) { preso = false; return; } dico(j, b); });
    };
    const dorso = (j, tag = "button") => { const [fondo, inchio] = TELE[j % 6], l = B[j][0].length, b = html(`<${tag} ${tag === "button" ? 'type="button"' : ""} class="libro-i" style="--dorso:url('${k.file(`libro-${j % 6}.webp`)}');--oro:${inchio};--tela:${fondo}"><span><strong${l > 13 ? ' class="lungo-i"' : ""}>${testo(B[j][0])}</strong><small>${testo(B[j][1])}</small></span></${tag}>`); return b; };
    const prossimo = async () => {
      if (++i >= QUANTI) return fine(); stato = "attesa"; ui.dataset.stato = "attesa"; carta.hidden = true; mensola.replaceChildren(); vicino.a = 0; alba.a = i / (QUANTI - 1); k.tensione(i / QUANTI); if (i) await strappa(); foglioNuovo();
      /* quattro tele diverse, sempre */ op = scelte(B, giro[i]); const usate = new Set(); R = righe(B[giro[i]][3], RIGA); tot = R.reduce((s, r) => s + r.length, 0); acc = 0; pausa = k.calmo ? 0.1 : 0.75; veloce = 1;
      mensola.replaceChildren(...op.map((j, n) => { let t = j % 6; while (usate.has(t)) t = (t + 1) % 6; usate.add(t); const b = dorso(j); b.style.setProperty("--dorso", `url('${k.file(`libro-${t}.webp`)}')`); b.style.setProperty("--oro", TELE[t][1]); b.style.setProperty("--n", n); b.style.setProperty("--alto", [1, 0.955, 1.03, 0.975, 0.965, 1.01][t]); b.dataset.tela = t; pulsazione(b, j); return b; }));
      $(".lettore-i").textContent = ""; stato = "scegli"; ui.dataset.stato = "scegli"; testata(); mensola.firstChild.focus({ preventScroll: true });
    };
    const dico = async (j, b) => {
      if (stato !== "scegli") return; const p = B[giro[i]], ok = j === giro[i], v = ok ? vale(fatti, tot) : 0, mio = i, libri = [...mensola.children], vero = libri[op.indexOf(giro[i])]; stato = "detto"; ui.dataset.stato = "detto"; somma += v; letti.push([giro[i], ok, +vero.dataset.tela]);
      k.suona("sfila"); k.annota(ok, p[3], `${p[0]}, ${p[1]}`, p[4]); libri.forEach((x) => { x.disabled = true; }); b.classList.add(ok ? "sfilato-i" : "caduto-i"); if (ok) { vicino.a = 1; scossa.v += 9; } else { k.suona("cade"); scossa.v -= 22; }
      veloce = 8; testata(); await k.aspetta(k.calmo ? 250 : ok ? 480 : 760); if (mio !== i) return; k.suona(ok ? "bravo" : "no"); vero.classList.add("vero-i"); libri.forEach((x) => { if (x !== vero) x.classList.add("via-libro-i"); });
      carta.replaceChildren(html(`<h2 tabindex="-1">${testo(p[0])}</h2>`), html(`<p class="chi-i">${testo(p[1])}, ${testo(p[2])}</p>`), html(`<p>${testo(p[4])}</p>`), html(`<b class="bollo-i" ${ok ? "" : "data-no"}>${ok ? `+${v}` : "zero"}</b>`), html(`<button type="button" class="foglio-i">${i + 1 < QUANTI ? "Foglio nuovo" : "Rileggi la notte"}</button>`)); carta.hidden = false; const via = carta.querySelector("button"); via.addEventListener("click", prossimo); via.focus({ preventScroll: true });
    };
    const fine = async () => {
      stato = "fine"; ui.dataset.stato = "fine"; carta.hidden = true; mensola.replaceChildren(); alba.a = 1.15; vicino.a = 0; await strappa(); foglioNuovo(); const { nuovo, migliore } = k.primato("punti", somma), [t, d] = voto(somma); $(".testata-i").remove(); palla.classList.add("ferma-i");
      /* il verdetto lo batte la macchina; sotto, gli otto libri della notte */
      mensola.replaceChildren(...letti.map(([j, ok, tl], n) => { const b = dorso(j, "div"); b.style.setProperty("--dorso", `url('${k.file(`libro-${tl}.webp`)}')`); b.style.setProperty("--oro", TELE[tl][1]); b.style.setProperty("--n", n); b.style.setProperty("--alto", [1, 0.955, 1.03, 0.975, 0.965, 1.01][tl]); if (!ok) b.classList.add("mancato-i"); return b; })); mensola.setAttribute("aria-hidden", "true");
      const e = html(`<div class="verdetto-i"><div class="battuta-i"><p class="numero-i"><b>${somma}</b> <small>${somma === 1 ? "punto" : "punti"} su ${MASSIMO}</small></p><h2 tabindex="-1">${testo(t)}</h2><p>${testo(d)}</p><p>${nuovo ? "Il tuo nuovo record." : `Il tuo meglio: ${migliore}.`}</p></div></div>`); e.append(k.azioni({ ancora: "Altri otto libri", condividi: `${somma} punti su ${MASSIMO} a Incipit, sul Pegaso.` })); ui.append(e); k.suona(somma >= 13 ? "vinto" : "perso"); if (!k.calmo) { let n = 0; for (const p of e.querySelectorAll(".battuta-i > *")) { p.style.setProperty("--d", `${(n += 1) * 0.28}s`); k.dopo(n * 280, () => { k.suona("batte"); scossa.v += 5; }); } } e.querySelector("h2").focus({ preventScroll: true });
    };
    k.aiuto("Bibliotecaria", "M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z", "Ti dice quando è uscito il libro", () => { if (stato !== "scegli") return; const a = B[giro[i]][2]; return /a\.C/.test(a) ? `«È dell’${a}.»` : `«Anno ${a}, terzo scaffale.»`; });
    k.su(k.sala, "keydown", (ev) => { if (stato === "titolo") { salta?.(); return; } const q = +ev.key; if (q >= 1 && q <= 4 && stato === "scegli") return mensola.children[q - 1]?.click(); const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d && stato === "scegli") { ev.preventDefault(); const l = [...mensola.children], n = l.indexOf(document.activeElement); l[(n + d + 4) % 4].focus({ preventScroll: true }); } });
    k.su(k.sala, "pointerdown", () => salta?.());

    /* ---- in scena ---- */
    await Promise.all([document.fonts.load("40px Insegna", "aàè«»’").catch(() => 0), ...["v", "o"].filter((n) => n === (k.sala.clientWidth / k.sala.clientHeight > 0.9 ? "o" : "v")).flatMap((n) => [`lampada-${n}`, `alba-${n}`, `palla-${n}`]).concat([0, 1, 2, 3, 4, 5].map((n) => `libro-${n}`)).map((n) => { const im = new Image(); im.src = k.file(`${n}.webp`); return im.decode(); })]);
    foglioNuovo(); misura(); fotogramma(0); let largo = 0, luce = k.calmo ? 1 : 0; const punta = { x: 0, y: 0, a: 0, b: 0 }; k.su(k.sala, "pointermove", (ev) => { punta.a = (ev.clientX / W) * 2 - 1; punta.b = (ev.clientY / H) * 2 - 1; });
    k.giro((dt, t) => {
      misura(); const passo = (m) => (k.calmo ? (m.ferma(), m.a) : m.passo(dt)), al = passo(alba), sc = passo(scossa), vi = passo(vicino);
      if (fatti < tot && (stato === "scegli" || stato === "detto")) { if (pausa > 0) pausa -= dt; else { acc += dt * 12 * veloce; while (acc >= 1 && fatti < tot && pausa <= 0) { acc--; batti(); } } }
      if (Math.abs(sale.v - sale.a) > 0.4 && stato !== "fine" && !largo) { passo(sale); disegna(); }
      const x = passo(px), [ux] = F.punto(x, TH), [u0] = F.punto(TW / 2, TH), io = P.palla[0] * P.w + (P.palla[2] * P.w) / 2; palla.style.translate = `${(ux - u0 + (u0 - io)).toFixed(1)}px 0`;
      if (battuta > 0) { battuta -= dt; if (battuta <= 0) fotogramma(giraA); }
      punta.x += (punta.a - punta.x) * 0.07; punta.y += (punta.b - punta.y) * 0.07; const m = k.calmo ? 0 : 1, z = 1 + 0.012 * m + 0.02 * vi + m * 0.004 * Math.sin(t * 0.4), ox = m * (punta.x * -5 + Math.sin(t * 0.31) * 1.5), oy = m * (Math.sin(t * 0.43) * 1.2) + sc * 0.35;
      quadro.style.transform = `translate(${((W - P.w * scala) / 2 + ox).toFixed(2)}px, ${oy.toFixed(2)}px) scale(${(scala * z).toFixed(5)})`; mensola.style.translate = `${(m * punta.x * 7).toFixed(1)}px ${(sc * -0.25).toFixed(2)}px`;
      const lume = luce * (1 - 0.72 * limita(al, 0, 1)); $(".lume-i").style.opacity = lume.toFixed(3); $(".alba-i").style.opacity = (0.16 + 0.84 * limita(al, 0, 1.1)).toFixed(3); ui.style.setProperty("--alba", limita(al, 0, 1).toFixed(3)); ui.style.setProperty("--lume", luce.toFixed(3));
    });
    if (!k.sala.classList.contains("pronta")) k.dopo(60, async function titolo() {
      /* l'arrivo: scatta la lampada, la macchina batte il suo nome a lettere enormi */
      let basta = false; const attesa = (ms) => (basta ? Promise.resolve() : Promise.race([k.aspetta(ms), new Promise((r) => { const v = salta; salta = () => { basta = true; v?.(); r(); }; })])); salta = () => { basta = true; }; ui.dataset.stato = "titolo"; grande = { t: "Incipit", fatte: k.calmo ? 7 : 0, px: 226 }; disegna(); testata();
      if (!k.calmo) { await attesa(420); k.suona("lampada"); luce = 0.75; await attesa(70); luce = 0.35; await attesa(60); luce = 1; await attesa(260); for (let n = 1; n <= 7 && !basta; n++) { grande.fatte = n; px.a = TW / 2 + (n - 3) * 226 * 0.6; colpisce("Incipit"[n - 1]); k.suona("batte"); scossa.v += 9; disegna(); await attesa(n === 1 ? 260 : 120); } }
      luce = 1; grande.fatte = 7; disegna(); await attesa(k.calmo ? 1100 : 850); if (!basta) await strappa(); salta = null; prossimo();
    });
  },
};
