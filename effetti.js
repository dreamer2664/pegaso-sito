/* PEGASO – effetti del sito. Tutto si spegne con «riduci movimento» del telefono o con Effetti: pochi
   (impostazioni.html). Il sito funziona uguale anche senza questo file. Icone: Lucide (ISC). */
(function () {
  "use strict";
  var h = document.documentElement;
  var calmo = function () { return h.classList.contains("calmo") || matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var mouse = matchMedia("(pointer: fine)").matches;
  var NS = "http://www.w3.org/2000/svg";
  var FORME = {
    stella: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z",
    scintilla: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
    piuma: "M14.086 18.412A2 2 0 0 1 12.67 19H5v-7.672a2 2 0 0 1 .586-1.414L11.75 3.75a6 6 0 1 1 8.49 8.49zM16 8 2 22M17.488 15H9"
  };
  function icona(forma, classe) {
    var s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", classe);
    p.setAttribute("d", FORME[forma]); s.appendChild(p);
    if (forma === "piuma") s.classList.add("linea");
    return s;
  }

  /* ---------- avvisi nell'angolo ---------- */
  var zona;
  function avviso(testo) {
    if (!zona) {
      zona = document.createElement("div");
      zona.className = "avvisi"; zona.setAttribute("role", "status"); zona.setAttribute("aria-live", "polite");
      document.body.appendChild(zona);
    }
    var a = document.createElement("p");
    a.className = "avviso"; a.appendChild(icona("scintilla", "avviso-icona")); a.appendChild(document.createTextNode(testo));
    zona.appendChild(a);
    setTimeout(function () { a.classList.add("via"); setTimeout(function () { a.remove(); }, 400); }, 3200);
  }
  function copia(testo, ok) {
    (navigator.clipboard ? navigator.clipboard.writeText(testo) : Promise.reject())
      .then(function () { avviso(ok); }, function () { avviso("Non riesco a copiare: tieni premuto sull'indirizzo in alto."); });
  }

  /* ---------- copia il link, feed, modulo spunti ---------- */
  document.querySelectorAll("[data-copia]").forEach(function (b) {
    b.hidden = false;
    var link = location.href.split("#")[0], condivide = navigator.share && !mouse;
    if (condivide) b.querySelector("span").textContent = "Condividi";
    b.addEventListener("click", function () {
      if (!condivide) return copia(link, "Link copiato: incollalo dove vuoi.");
      navigator.share({ title: document.title, url: link }).catch(function (err) {
        if (err.name !== "AbortError") copia(link, "Link copiato: incollalo dove vuoi.");
      });
    });
  });
  document.querySelectorAll("[data-feed]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      copia(a.href, "Indirizzo del feed copiato: incollalo nella tua app di notizie per iscriverti.");
    });
  });
  var modulo = document.querySelector("iframe.modulo");
  if (modulo) {
    var caricamenti = 0;
    modulo.addEventListener("load", function () { if (++caricamenti === 2) avviso("Spunto inviato. Grazie, la redazione lo legge presto."); });
  }

  /* ---------- impostazioni: tema ed effetti ---------- */
  var scuroTel = matchMedia("(prefers-color-scheme: dark)");
  function leggi(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function salva(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* la barra del browser prende il colore della carta, anche con un tema scelto a mano */
  function coloreBarra() {
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.content = h.classList.contains("scuro") ? "#0F1517" : "#F4F5F1"; });
  }
  function applicaTema(animato) {
    var t = leggi("pegaso-tema", "auto"), scuro = t === "scuro" || (t === "auto" && scuroTel.matches);
    if (scuro === h.classList.contains("scuro")) return;
    var cambia = function () { h.classList.toggle("scuro", scuro); coloreBarra(); };
    if (animato && !calmo()) {
      h.classList.add("cambio-tema"); cambia();
      setTimeout(function () { h.classList.remove("cambio-tema"); }, 650);
    } else cambia();
  }
  coloreBarra();
  scuroTel.addEventListener("change", function () { applicaTema(true); });
  var form = document.querySelector("[data-impostazioni]");
  if (form) {
    form.tema.value = leggi("pegaso-tema", "auto");
    form.effetti.value = leggi("pegaso-effetti", "si");
    form.addEventListener("change", function (ev) {
      if (ev.target.name === "tema") {
        salva("pegaso-tema", ev.target.value); applicaTema(true);
        avviso({ auto: "Il tema segue il dispositivo.", chiaro: "Tema chiaro attivo.", scuro: "Tema scuro attivo." }[ev.target.value]);
      } else {
        salva("pegaso-effetti", ev.target.value); h.classList.toggle("calmo", ev.target.value === "no");
        avviso(ev.target.value === "no" ? "Effetti ridotti: niente stelline né movimenti." : "Effetti attivi. Ricarica la pagina per vederli tutti.");
      }
    });
  }

  /* ---------- barra di lettura (dove il CSS non ha scroll-timeline) ---------- */
  var barra = document.querySelector(".progresso");
  if (barra && !(window.CSS && CSS.supports("animation-timeline: scroll()"))) {
    var aggiorna = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      barra.style.transform = "scaleX(" + (max > 0 ? Math.min(1, scrollY / max) : 0) + ")";
    };
    addEventListener("scroll", aggiorna, { passive: true }); aggiorna();
  }

  if (calmo()) return;

  /* ---------- comparsa allo scorrimento ---------- */
  var DA_MOSTRARE = ".breve, .blocco, .agenda-prima, .invito-spunto, .copertina, .numeri-mini li, .passo, .quiz-domanda, .circolari li, .impostazioni fieldset, .sezione-modulo";
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add("visto"); io.unobserve(v.target);
        setTimeout(function () { v.target.classList.remove("rivela", "visto"); }, 1200); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(DA_MOSTRARE).forEach(function (el) {
      var posto = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--ritardo", Math.min(posto, 6) * 70 + "ms");
      el.classList.add("rivela"); io.observe(el);
    });
  }

  /* ---------- decorazioni sullo sfondo, a velocità diverse ---------- */
  var strati = [], cielo = document.createElement("div");
  cielo.className = "cielo-sfondo"; cielo.setAttribute("aria-hidden", "true"); document.body.appendChild(cielo);
  [["stella", 3, 22, 0.15, 14], ["piuma", 94, 30, 0.32, 28], ["scintilla", 2, 70, 0.22, 12], ["stella", 96, 82, 0.12, 10],
   ["scintilla", 95, 125, 0.28, 16], ["piuma", 2, 140, 0.18, 24], ["stella", 97, 175, 0.25, 12]].forEach(function (d) {
    var s = icona(d[0], "decoro");
    s.style.left = d[1] + "%"; s.style.top = d[2] + "vh"; s.style.width = s.style.height = d[4] + "px";
    s.dataset.v = d[3]; cielo.appendChild(s); strati.push(s);
  });
  var inCorsa = false;
  function parallasse() {
    inCorsa = false;
    strati.forEach(function (s) { s.style.transform = "translate3d(0," + (-scrollY * s.dataset.v).toFixed(1) + "px,0)"; });
  }
  addEventListener("scroll", function () { if (!inCorsa) { inCorsa = true; requestAnimationFrame(parallasse); } }, { passive: true });

  if (!mouse) return;

  /* ---------- scia dorata dietro il puntatore: poche particelle, brevi ---------- */
  var ultimo = 0, ux = 0, uy = 0, vive = 0, tipi = ["scintilla", "scintilla", "stella", "scintilla", "piuma"];
  addEventListener("pointermove", function (ev) {
    if (h.classList.contains("calmo") || ev.pointerType !== "mouse") return;
    var ora = performance.now(), dx = ev.clientX - ux, dy = ev.clientY - uy;
    if (ora - ultimo < 45 || dx * dx + dy * dy < 220 || vive > 14) return;
    ultimo = ora; ux = ev.clientX; uy = ev.clientY; vive++;
    var p = icona(tipi[Math.floor(Math.random() * tipi.length)], "scia"), lato = 7 + Math.random() * 7;
    p.style.width = p.style.height = lato + "px";
    p.style.left = ev.clientX + "px"; p.style.top = ev.clientY + "px";
    document.body.appendChild(p);
    var gx = (Math.random() - 0.5) * 30, gy = 16 + Math.random() * 26, rot = (Math.random() - 0.5) * 160;
    var anim = p.animate([
      { transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: 0.95 },
      { transform: "translate(calc(-50% + " + gx + "px), calc(-50% + " + gy + "px)) scale(.3) rotate(" + rot + "deg)", opacity: 0 }
    ], { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)" });
    anim.onfinish = function () { p.remove(); vive--; };
  }, { passive: true });

  /* ---------- schede che si inclinano verso il mouse (vanilla-tilt, MIT) ---------- */
  if (window.VanillaTilt) {
    VanillaTilt.init(document.querySelectorAll(".breve, .passo"), { max: 3, speed: 600, scale: 1, perspective: 1100, gyroscope: false });
    if (!calmo()) document.querySelectorAll(".copertina-gioco").forEach(function (n) { /* il link copre tutta la voce: è lei che sente il mouse */
      VanillaTilt.init(n, { max: 11, speed: 500, scale: 1.03, perspective: 800, gyroscope: false, glare: true, "max-glare": 0.35, "mouse-event-element": n.closest(".voce-gioco") || n });
    });
  }
})();
