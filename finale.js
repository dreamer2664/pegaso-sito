/* Il finale della prima pagina: scorrendo, il foglio si solleva e sotto c'è un film di fotogrammi disegnati da noi (scripts/film/LEGGIMI.md).
   Senza JavaScript, con «Effetti: pochi», con «riduci movimento» o col risparmio dati restano le tavole ferme con i loro testi. */
(function () {
  "use strict";
  var h = document.documentElement, F = document.querySelector(".finale"); if (!F) return;
  var rete = navigator.connection || {}, fermo = matchMedia("(prefers-reduced-motion: reduce)");
  var calmo = function () { return h.classList.contains("calmo") || fermo.matches; };
  if (calmo() || rete.saveData || /(^|-)2g/.test(rete.effectiveType || "") || !window.createImageBitmap || !window.IntersectionObserver || !window.ReadableStream) return;
  F.classList.add("viva");
  var scena = F.querySelector(".finale-scena"), salta = F.querySelector(".finale-salta"), tela = document.createElement("canvas"), g = tela.getContext("2d", { alpha: false }), atti = [].slice.call(F.querySelectorAll(".atto")), cielo = document.querySelector(".piede.notte");
  tela.setAttribute("aria-hidden", "true"); scena.insertBefore(tela, scena.firstChild);

  /* ---------- il montaggio: a che punto dello scorrimento sta ogni fotogramma ---------- */
  var A = 44, B = 30, C = 42, N = A + B + C, MONTAGGIO = [[0, 0], [0.36, A - 1], [0.395, A], [0.62, A + B - 1], [0.655, A + B], [1, N - 1]];
  function fotogramma(p) { for (var i = 1; i < MONTAGGIO.length; i++) if (p <= MONTAGGIO[i][0]) { var a = MONTAGGIO[i - 1], b = MONTAGGIO[i]; return a[1] + (b[1] - a[1]) * Math.max(0, (p - a[0]) / (b[0] - a[0])); } return N - 1; }

  /* ---------- la pellicola: un file solo, letto mentre arriva; prima un fotogramma ogni quattro, poi gli altri ---------- */
  var verticale = innerWidth / innerHeight < 0.8, file = F.dataset[verticale ? "v" : "o"], pezzi = new Array(N), pronti = new Array(N), incorso = {}, chiesto = false;
  function carica() {
    if (chiesto) return; chiesto = true;
    fetch(file).then(function (r) {
      if (!r.ok || !r.body) throw 0;
      var l = r.body.getReader(), buf = new Uint8Array(+r.headers.get("content-length") || 6e6), n = 0, T = null, fatti = 0;
      function mangia() {
        if (!T) { if (n < 4) return; var t = new DataView(buf.buffer).getUint32(0, true); if (n < 4 + t) return; T = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + t))); T.base = 4 + t; }
        while (fatti < T.f.length && n >= T.base + T.f[fatti][2]) { var v = T.f[fatti++]; pezzi[v[0]] = new Blob([buf.slice(T.base + v[1], T.base + v[2])], { type: "image/webp" }); sveglia(); }
      }
      return l.read().then(function passo(q) { if (q.done) return; if (n + q.value.length > buf.length) { var b2 = new Uint8Array(Math.max(buf.length * 2, n + q.value.length)); b2.set(buf.subarray(0, n)); buf = b2; } buf.set(q.value, n); n += q.value.length; mangia(); return l.read().then(passo); });
    }).catch(function () { if (!pezzi.some(Boolean)) { F.classList.remove("viva"); tela.remove(); vivo = false; } });
  }
  function vicino(i) { for (var d = 0; d < N; d++) { if (pezzi[i - d]) return i - d; if (pezzi[i + d]) return i + d; } return -1; }
  function apri(i) {
    if (i < 0 || i >= N || !pezzi[i] || pronti[i] || incorso[i]) return; incorso[i] = 1;
    createImageBitmap(pezzi[i]).then(function (b) { delete incorso[i]; if (Math.abs(i - vista) > 16) { b.close(); return; } pronti[i] = b; sveglia(); }, function () { delete incorso[i]; pezzi[i] = null; });
  }
  function pulisci() { for (var i = 0; i < N; i++) if (pronti[i] && Math.abs(i - vista) > 16) { pronti[i].close(); pronti[i] = null; } }
  function aperto(i) { for (var d = 0; d < 17; d++) { if (pronti[i - d]) return pronti[i - d]; if (pronti[i + d]) return pronti[i + d]; } return null; }

  /* ---------- pulviscolo d'oro, sempre in moto anche se la pagina sta ferma ---------- */
  var grano = document.createElement("canvas"); grano.width = grano.height = 32; var gg = grano.getContext("2d"), sf = gg.createRadialGradient(16, 16, 0, 16, 16, 16); sf.addColorStop(0, "rgba(255,240,205,1)"); sf.addColorStop(0.18, "rgba(255,205,120,.85)"); sf.addColorStop(0.5, "rgba(255,170,70,.18)"); sf.addColorStop(1, "rgba(255,160,60,0)"); gg.fillStyle = sf; gg.fillRect(0, 0, 32, 32);
  var polvere = []; for (var i = 0; i < (verticale ? 26 : 46); i++) polvere.push([Math.random(), Math.random(), 0.3 + Math.random() * 1.1, Math.random() * 6.3, 0.3 + Math.random()]);

  var L = 0, H = 0, dpr = 1, meta = 0, vista = -1, mostrato = 0, vivo = true, dentro = false, corre = false, prima = 0, mx = 0, my = 0, sx = 0, sy = 0, scarto = 0;
  function misura() { dpr = Math.min(devicePixelRatio || 1, 2); L = scena.clientWidth; H = scena.clientHeight; tela.width = Math.round(L * dpr); tela.height = Math.round(H * dpr); leggi(); }
  function leggi() { var r = F.getBoundingClientRect(), inizio = H * 0.42 /* prima c'è il foglio che sale */, corsa = r.height - H - inizio; meta = Math.max(0, Math.min(1, (-r.top - inizio) / corsa)); h.classList.toggle("in-volo", -r.top > H * 0.94); sveglia(); }
  function stendi(b, alfa, z) { if (!b) return; var s = Math.max(tela.width / b.width, tela.height / b.height) * z, w = b.width * s, a = b.height * s; g.globalAlpha = alfa; g.drawImage(b, (tela.width - w) / 2 + sx * dpr, (tela.height - a) / 2 + sy * dpr, w, a); }
  function giro(t) {
    if (!vivo || !dentro || document.hidden) { corre = false; return; }
    var dt = Math.min(0.05, (t - prima) / 1000 || 0.016); prima = t; mostrato += (meta - mostrato) * (1 - Math.exp(-dt * 8)); if (Math.abs(meta - mostrato) < 0.00005) mostrato = meta;
    sx += (mx * -14 - sx) * (1 - Math.exp(-dt * 3)); sy += (my * -9 - sy) * (1 - Math.exp(-dt * 3));
    var f = fotogramma(mostrato), fermo = 1 - Math.min(1, Math.abs(fotogramma(meta) - f) * 2.5); /* da fermi si posa su un'immagine sola: niente ali doppie */
    scarto += ((Math.round(f) - f) * fermo - scarto) * (1 - Math.exp(-dt * 9)); f = Math.max(0, Math.min(N - 1, f + scarto)); if (Math.abs(f - Math.round(f)) < 0.004) f = Math.round(f);
    var i = Math.floor(f), q = f - i, taglio = i === A - 1 || i === A + B - 1; vista = i;
    for (var d = 0; d < 9; d++) { apri(i + d); apri(i - d); } if (!pezzi[i]) apri(vicino(i)); pulisci();
    var a = aperto(i), b = pronti[i + 1]; q = taglio ? q : Math.max(0, Math.min(1, (q - 0.22) / 0.56)); q = q * q * (3 - 2 * q);
    if (a) { g.globalCompositeOperation = "source-over"; stendi(a, 1, 1.03); if (b && q > 0) stendi(b, q, 1.03); if (!F.classList.contains("pronta")) F.classList.add("pronta");
      g.globalCompositeOperation = "lighter"; polvere.forEach(function (p) { var y = (p[1] - t * 0.000012 * p[4] - mostrato * 1.6 * p[2]) % 1; if (y < 0) y += 1; var x = p[0] + Math.sin(t * 0.0003 * p[4] + p[3]) * 0.02, r = (2.2 + p[2] * 4.6) * dpr; g.globalAlpha = (0.25 + 0.35 * Math.sin(t * 0.0012 * p[4] + p[3] * 3)) * Math.min(1, 4 * y * (1 - y) + 0.1); if (g.globalAlpha > 0.02 && g.globalAlpha < 1) g.drawImage(grano, x * tela.width + sx * p[2] * dpr - r, y * tela.height - r, 2 * r, 2 * r); }); g.globalAlpha = 1; }
    var via = mostrato > 0.965; if (salta._v !== via) { salta._v = via; salta.style.visibility = via ? "hidden" : ""; }
    atti.forEach(function (n) { var da = +n.dataset.da, al = +n.dataset.a, m = 0.018, o = Math.max(0, Math.min(1, da <= 0 ? 1 : (mostrato - da) / m)) * Math.max(0, Math.min(1, al >= 1 ? 1 : (al - mostrato) / m)); if (n._o !== o) { n._o = o; n.style.opacity = o.toFixed(3); n.style.transform = "translate3d(0," + ((1 - o) * (mostrato < (da + al) / 2 ? 26 : -26)).toFixed(1) + "px,0)"; } });
    requestAnimationFrame(giro);
  }
  function sveglia() { if (!corre && dentro && vivo) { corre = true; prima = performance.now(); requestAnimationFrame(giro); } }
  new IntersectionObserver(function (v) { if (v[v.length - 1].isIntersecting) carica(); }, { rootMargin: "250% 0px" }).observe(F);
  new IntersectionObserver(function (v) { dentro = v[v.length - 1].isIntersecting; if (dentro) { leggi(); mostrato = Math.abs(meta - mostrato) > 0.3 ? meta : mostrato; } sveglia(); }).observe(scena);
  addEventListener("scroll", function () { if (vivo) leggi(); }, { passive: true }); addEventListener("resize", misura); document.addEventListener("visibilitychange", sveglia);
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  /* «Effetti: pochi» scelto mentre la pagina è aperta */ new MutationObserver(function () { if (calmo() && vivo) { vivo = false; F.classList.remove("viva", "pronta"); h.classList.remove("in-volo"); tela.remove(); atti.forEach(function (n) { n.style.cssText = ""; }); } }).observe(h, { attributes: true, attributeFilter: ["class"] });
  misura();
})();
