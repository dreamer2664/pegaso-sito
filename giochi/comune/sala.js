/* La sala: tutto quello che i giochi hanno in comune e che non si vede. L'aspetto lo decide ogni gioco (gioco.js e tema.css).
   Un gioco esporta: { suoni: { nome: (S, o) => … }, stanza, ambiente(S), musica, record(leggi), avvia: async (k) => {} }. Guida: sito/giochi/LEGGIMI.md */
import S, { EFFETTI, midi } from "./suono.js?v=5e3c44ca";
import { limita, mescola, casoDa, numero } from "./puri.js?v=5e3c44ca";
import { lente } from "./lente.js?v=5e3c44ca";
export { midi, S };
export * from "./puri.js?v=5e3c44ca";
const radice = document.documentElement, V = import.meta.url.match(/\?.*$/)?.[0] || "";
const ICONE = { esci: "M6 6l12 12M18 6 6 18", suono: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", muto: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" };
const PI2 = Math.PI * 2;
const icona = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONE[n]}"/></svg>`;
/** Da testo HTML a elemento. I dati passano da `testo()` o da textContent. */
export const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };
export const testo = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function memoria(slug) {
  const ch = "pegaso-gioco-" + slug; let d = {}; try { d = JSON.parse(localStorage.getItem(ch)) || {}; } catch (e) { /* memoria bloccata: si gioca lo stesso */ }
  return { leggi: (k, v = null) => (k in d ? d[k] : v), salva(k, v) { d[k] = v; try { localStorage.setItem(ch, JSON.stringify(d)); } catch (e) { /* idem */ } } };
}

function monta(gioco, { slug, nome, dati, bottone, record }) {
  const mem = memoria(slug); let sala, campo, voce, bSuono, aperta = false, stacca = null, pulizie = [], raf = 0, giri = [], t0 = 0, prima = null, vita = 0, L = null, note = [], foglio = null, fila = 0, record_ = false;
  const calmo = () => radice.classList.contains("calmo") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mostraRecord = () => { if (!record) return; const r = gioco.record?.(mem.leggi) || []; record.replaceChildren(...r.map(([a, b]) => html(`<div><dt>${testo(a)}</dt><dd>${testo(b)}</dd></div>`))); record.parentElement.hidden = !r.length; }; mostraRecord();
  const k = {
    slug, dati, mem, limita, mescola, casoDa, numero, html, testo, S, leggi: mem.leggi, salva: mem.salva, get calmo() { return calmo(); }, get scuro() { return radice.classList.contains("scuro"); }, get campo() { return campo; }, get sala() { return sala; }, get L() { return L; }, get suonoAcceso() { return S.acceso; },
    file: (n) => new URL(`../${slug}/${n}`, import.meta.url).href + V, comune: (n) => new URL(`../materiali/${n}`, import.meta.url).href + V,
    /** Apre la tela 3D dietro a tutto. Una sola per gioco. */
    async lente(o = {}) { const c = document.createElement("canvas"); c.className = "sala-tela"; c.setAttribute("aria-hidden", "true"); sala.prepend(c); k.tela = c; const v = vita, l = await lente(c, { piena: /[?&]piena/.test(location.search), tieni: /[?&]piena/.test(location.search), calmo, ...o, luce: k.comune((o.luce || "studio") + ".luce") }); if (v !== vita) { l.chiudi(); throw new Error("chiuso"); } L = l; return l; },
    su(chi, tipi, fn, o) { tipi.split(" ").forEach((t) => chi.addEventListener(t, fn, { signal: stacca.signal, ...o })); },
    dopo(ms, fn) { const v = vita, id = setTimeout(() => v === vita && fn(), ms); pulizie.push(() => clearTimeout(id)); return id; },
    /* prepara(fn): caricamenti per dopo, solo quando la scena si vede già */ prepara(fn) { k.dopo(400, () => (sala.classList.contains("pronta") ? fn() : k.prepara(fn))); },
    aspetta: (ms) => new Promise((r) => k.dopo(ms, r)),
    /** fn(dt, t) a ogni quadro. Restituisce la funzione che lo ferma. */
    giro(fn) { giri.push(fn); return () => { giri = giri.filter((g) => g !== fn); }; },
    /** Cambia un valore nel tempo: anima(400, (e) => …) con e da 0 a 1; con «riduci movimento» salta alla fine. */
    anima(ms, fn, curva = (x) => 1 - (1 - x) ** 3) { return new Promise((r) => { if (calmo()) { fn(1); return r(); } let t = 0; const via = k.giro((dt) => { t += dt * 1000; fn(curva(Math.min(1, t / ms))); if (t >= ms) { via(); r(); } }); }); },
    /** Trascinamento con il dito o il mouse: { giu(p), muovi(p, dx, dy), su(p, mosso) }. */
    trascina(chi, { giu, muovi, su }) {
      let id = null, a = null, m = 0; const p = (ev) => { const r = sala.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top, ev }; };
      k.su(chi, "pointerdown", (ev) => { if (id !== null || ev.button || ev.target.closest("button, a, input, [data-fermo]") && ev.target !== chi) return; const q = p(ev); if (giu?.(q) === false) return; id = ev.pointerId; a = q; m = 0; try { chi.setPointerCapture(id); } catch (e) { /* già andato */ } });
      k.su(chi, "pointermove", (ev) => { if (ev.pointerId !== id) return; const q = p(ev); m += Math.hypot(q.x - a.x, q.y - a.y); muovi?.(q, q.x - a.x, q.y - a.y, m); a = q; });
      k.su(chi, "pointerup pointercancel", (ev) => { if (ev.pointerId !== id) return; id = null; su?.(p(ev), m); });
    },
    suona(n, o = {}) { if (S.acceso) (gioco.suoni?.[n] || EFFETTI[n])?.(S, o); }, accendiSuono() { if (!S.acceso) bSuono.click(); }, tensione(v) { S.forza = limita(v, 0, 1); }, vibra(x) { if (!calmo()) try { navigator.vibrate?.(x); } catch (e) { /* non c'è */ } },
    di(t) { voce.textContent = ""; setTimeout(() => (voce.textContent = t), 60); },
    primato(ch, v, meglio = "alto") { const p = mem.leggi(ch), nuovo = p === null || (meglio === "alto" ? v > p : v < p); if (nuovo) mem.salva(ch, v); if (nuovo && p !== null) record_ = true; mostraRecord(); return { nuovo: nuovo && p !== null, migliore: nuovo ? v : p }; },
    /** Una risposta data: a fine partita si può rileggere. annota(giusta?, domanda, risposta, perché) */
    annota(ok, domanda, risposta, nota = "") { note.push([!!ok, String(domanda), String(risposta), String(nota || "")]); k.esito(ok); },
    /** Il contraccolpo di una risposta: la camera scatta o trema, e le file di risposte giuste si festeggiano. */
    esito(ok) { L?.colpo(!!ok); k.vibra(ok ? 14 : [30, 40, 30]); fila = ok ? fila + 1 : 0; const t = { 3: "Tre di fila!", 5: "Cinque di fila!", 8: "Otto di fila!", 10: "Dieci di fila!", 15: "Quindici di fila!", 20: "Venti di fila!" }[fila]; if (!t || calmo()) return; k.dopo(420, () => { const e = html(`<p class="fila-sala" aria-hidden="true">${t}</p>`); sala.append(e); k.suona("fila"); setTimeout(() => e.remove(), 1500); }); },
    /** Coriandoli sopra alla scena, nei colori del gioco. */
    coriandoli(colori, n = 110) {
      if (calmo()) return; const c = document.createElement("canvas"), g = c.getContext("2d"), q = Math.min(2, devicePixelRatio || 1), w = sala.clientWidth, h = sala.clientHeight; c.className = "coriandoli-sala"; c.setAttribute("aria-hidden", "true"); c.width = w * q; c.height = h * q; g.scale(q, q); sala.append(c);
      const p = Array.from({ length: n }, (_, i) => { const lato = i % 2 ? 1 : -1, a = -PI2 * (0.13 + Math.random() * 0.1), v = h * (0.85 + Math.random() * 0.75); return { x: lato > 0 ? -10 : w + 10, y: h * (0.62 + Math.random() * 0.1), u: Math.cos(a) * v * lato * Math.min(1, w / h + 0.25), v: Math.sin(a) * v, a: Math.random() * 6, r: (Math.random() - 0.5) * 11, l: 6 + Math.random() * 8, t: i % 3, c: colori[i % colori.length], d: Math.random() * 0.25 }; }); let t = 0;
      const via = k.giro((dt) => { t += dt; g.clearRect(0, 0, w, h); for (const o of p) { if (t < o.d) continue; o.v += h * 1.15 * dt; o.u *= 1 - 1.5 * dt; o.v *= 1 - 1.1 * dt; o.x += (o.u + Math.sin(t * 5 + o.a) * 26) * dt; o.y += o.v * dt; o.a += o.r * dt; g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.scale(1, Math.cos(o.a * 2.3)); g.globalAlpha = limita((3.4 - t) * 2, 0, 1); g.fillStyle = o.c; if (o.t === 1) { g.beginPath(); g.arc(0, 0, o.l * 0.45, 0, 7); g.fill(); } else g.fillRect(-o.l / 2, -o.l * 0.3, o.l, o.l * (o.t ? 0.28 : 0.6)); g.restore(); } if (t > 3.4) { via(); c.remove(); } }); pulizie.push(() => c.remove());
    },
    /* il risultato arriva: il numero grande sale, il record si vede, i coriandoli solo se è andata bene */
    arrivo(d) {
      let e = d.parentElement; while (e && e !== campo && !e.querySelector("h2")) e = e.parentElement; if (!e) return; const bene = note.length > 3 && note.filter((x) => x[0]).length >= note.length * 0.8, tasto = d.querySelector(".tasto-capo"), st = getComputedStyle(tasto);
      if (record_) { const h = e.querySelector("h2"); if (h && getComputedStyle(h).textAlign === "center") e.dataset.centro = ""; if (h && !h.classList.contains("sr")) h.before(html(`<p class="record-sala" style="--fondo-r:${/rgba\(.*, 0\)|transparent/.test(st.backgroundColor) ? "#e9c46a" : st.backgroundColor};--testo-r:${/rgba\(.*, 0\)|transparent/.test(st.backgroundColor) ? "#111" : st.color}">Nuovo record</p>`)); }
      if (record_ || bene) k.dopo(350, () => { k.coriandoli([.../rgba\(.*, 0\)|transparent/.test(st.backgroundColor) ? [] : [st.backgroundColor], "#ffd257", "#ffffff", "#ff6b4a", "#39b8a6"]); k.suona("festa"); });
      if (calmo()) return; let n = null, max = 30; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const x = w.currentNode; if (!/^\s*[\d.]+\s*$/.test(x.data) || x.parentElement.closest("li, .mosse")) continue; const s = parseFloat(getComputedStyle(x.parentElement).fontSize); if (s > max) { max = s; n = x; } }
      if (!n) return; const fine = n.data, v = +fine.replace(/\./g, ""); if (!(v > 0)) return; const punto = /\./.test(fine) || v >= 1000; k.anima(Math.min(1500, 500 + v * 40), (q) => { n.data = q >= 1 ? fine : punto ? numero(v * q) : String(Math.round(v * q)); });
    },
    /** Un foglio sopra al gioco, con il titolo e un tasto per chiuderlo. */
    foglio(titolo, dentro, classe = "") { foglio?.chiudi(); const da = document.activeElement, f = html(`<section class="foglio-sala ${classe}" role="dialog" aria-modal="true" aria-label="${testo(titolo)}"><header><h2 tabindex="-1">${testo(titolo)}</h2><button type="button" aria-label="Chiudi">${icona("esci")}</button></header><div class="corpo-foglio"></div></section>`); f.lastChild.append(dentro); f.chiudi = () => { f.remove(); foglio = null; campo.inert = false; da?.isConnected && da.focus({ preventScroll: true }); }; f.querySelector("header button").addEventListener("click", () => { k.suona("tic"); f.chiudi(); }); campo.inert = true; sala.append(f); foglio = f; f.querySelector("h2").focus({ preventScroll: true }); return f; },
    rivedi() { const n = note.filter((x) => x[0]).length, d = html(`<div><p class="conto-foglio">${n} su ${note.length}</p><ol>${note.map(([ok, q, a, w]) => `<li class="${ok ? "" : "mancata"}"><p>${testo(q)}</p><p><strong>${testo(a)}</strong><span class="vh">${ok ? " (giusta)" : " (sbagliata)"}</span></p>${w ? `<p class="perche">${testo(w)}</p>` : ""}</li>`).join("")}</ol></div>`); k.foglio("Le tue risposte", d, "ripasso"); },
    /** Il risultato in un'immagine 4:5, con la scena vera del gioco dietro. */
    async figurina(t) {
      const W = 1080, H = 1350, c = document.createElement("canvas"), g = c.getContext("2d"), s = k.conCopertina ? null : L?.scatta(); c.width = W; c.height = H; g.fillStyle = "#0b1f25"; g.fillRect(0, 0, W, H);
      if (k.conCopertina) { /* a fine partita la scena è coperta o vuota: si mostra la copertina */ const i = new Image(); i.src = k.file("copertina.webp"); await i.decode(); g.drawImage(i, 0, 0, W, 720); }
      if (s) { const q = Math.max(W / s.width, H / s.height), w = s.width * q, h = s.height * q; g.drawImage(s, (W - w) * (s.width > s.height ? 0.72 : 0.5), (H - h) * 0.3, w, h); }
      const v = g.createLinearGradient(0, H * (k.conCopertina ? 0.33 : 0.5), 0, H); v.addColorStop(0, "#04101400"); v.addColorStop(k.conCopertina ? 0.3 : 0.45, k.conCopertina ? "#041014" : "#041014d9"); v.addColorStop(1, "#041014"); g.fillStyle = v; g.fillRect(0, 0, W, H);
      let dove = campo.querySelector(".mosse"); while (dove && dove !== campo && !dove.querySelector("h2")) dove = dove.parentElement; const h2 = (dove || campo).querySelector("h2")?.cloneNode(true); h2?.querySelectorAll("small").forEach((x) => x.prepend(" ")); const titolo = h2?.dataset.titolo || h2?.textContent || nome, detto = !note.length && t.includes("sei, sul Pegaso") ? "E tu?" : t.includes("sul Pegaso: ") ? t.split("sul Pegaso: ")[1] : "E tu?", righe = (x, f, m) => { g.font = f; const o = []; let l = ""; for (const w of x.split(/\s+/)) { if (l && g.measureText(l + " " + w).width > m) { o.push(l); l = w; } else l = l ? l + " " + w : w; } return [...o, l]; };
      let gr = 118, R = righe(titolo, `${gr}px Insegna`, W - 140); while ((R.length > 2 || R.some((x) => g.measureText(x).width > W - 140)) && gr > 60) R = righe(titolo, `${(gr -= 8)}px Insegna`, W - 140);
      const D = detto && !detto.startsWith(titolo) ? righe(detto.replace(new RegExp("\\s*" + titolo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\.?$", "i"), ""), "500 42px system-ui, sans-serif", W - 140).slice(0, 3) : []; if (D.length) D[0] = D[0][0].toUpperCase() + D[0].slice(1); g.textBaseline = "alphabetic";
      let y = H - 150 - D.length * 56 - (R.length - 1) * gr * 1.02 - (D.length ? 34 : 0); g.fillStyle = "#e9c46a"; g.font = "600 40px system-ui, sans-serif"; g.fillText(nome, 70, y - gr * 0.98); g.fillStyle = "#fff"; g.font = `${gr}px Insegna`; for (const x of R) { g.fillText(x, 70, y); y += gr * 1.02; } y += 34 - gr * 1.02 + 34; g.font = "500 42px system-ui, sans-serif"; g.fillStyle = "#e6eef0"; for (const x of D) { g.fillText(x, 70, y); y += 56; }
      g.fillStyle = "#ffffff55"; g.fillRect(70, H - 112, W - 140, 2); g.font = "600 34px system-ui, sans-serif"; g.fillStyle = "#fff"; g.fillText("Il Pegaso", 70, H - 56); g.font = "400 30px system-ui, sans-serif"; g.fillStyle = "#c3d2d6"; const u = location.host.replace(/^www\./, "") + location.pathname.split("/giochi/")[0]; g.fillText(u, W - 70 - g.measureText(u).width, H - 56);
      return new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.9));
    },
    async condividi(t) {
      let b = null; try { b = await k.figurina(t); } catch (e) { console.error(e); } if (!b) return k.manda(t);
      const u = URL.createObjectURL(b), f = new File([b], `pegaso-${slug}.jpg`, { type: "image/jpeg" }), puo = navigator.canShare?.({ files: [f] }) && matchMedia("(pointer: coarse)").matches, s = t + "\n" + location.href.split(/[?#]/)[0];
      const d = html(`<div><img src="${u}" alt="Il tuo risultato in un’immagine" width="1080" height="1350"><div class="gesti-foglio">${puo ? `<button type="button" class="spicca" data-manda>Condividi</button>` : ""}<a class="${puo ? "" : "spicca"}" href="${u}" download="${f.name}">Salva l’immagine</a><button type="button" data-copia>Copia il testo</button></div></div>`);
      d.querySelector("[data-manda]")?.addEventListener("click", async () => { try { await navigator.share({ files: [f], text: s }); } catch (e) { if (e.name !== "AbortError") k.manda(t); } }); d.querySelector("[data-copia]").addEventListener("click", () => k.manda(t, true)); k.foglio("Condividi", d, "figurina"); pulizie.push(() => URL.revokeObjectURL(u));
    },
    async manda(t, copia) { const s = t + "\n" + location.href.split(/[?#]/)[0]; try { if (!copia && navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: s }); await navigator.clipboard.writeText(s); k.avviso("Copiato: incollalo dove vuoi."); } catch (e) { if (e.name !== "AbortError") k.avviso("Non riesco a copiare il risultato."); } },
    avviso(t) { const m = html(`<p class="sala-avviso" role="status">${testo(t)}</p>`); sala.append(m); setTimeout(() => m.remove(), 2600); },
    /** I bottoni di fine partita, uguali per funzione e diversi per aspetto. */
    azioni({ ancora = "Gioca ancora", condividi, altri = [] }) { const d = html(`<div class="mosse tasti-fine"></div>`), b = (t, fn, c = "") => { const x = html(`<button type="button" class="${c}">${testo(t)}</button>`); x.addEventListener("click", () => { k.suona("tic"); fn(); }); d.append(x); }; b(ancora, () => k.ricomincia(), "primo tasto-capo"); altri.forEach(([t, fn]) => b(t, fn)); if (condividi) b("Condividi", () => k.condividi(condividi)); note.length ? b("Le risposte", () => k.rivedi()) : b("Esci", () => history.back()); if (!sala.querySelector(".firma-sala")) { const f = html(`<p class="firma-sala">Ideazione e creazione: Carlo Rella</p>`); sala.append(f); pulizie.push(() => f.remove()); } requestAnimationFrame(() => d.isConnected && k.arrivo(d)); return d; },
    ricomincia(x) { smonta(true); avvia(x); }, esci: () => history.back(), alTermine: (fn) => pulizie.push(fn),
  };
  function costruisci() {
    sala = html(`<div class="sala" role="dialog" aria-modal="true" tabindex="-1" data-gioco="${slug}"><div class="campo"></div><div class="tasti"><button type="button" data-esci aria-label="Esci dal gioco">${icona("esci")}</button><button type="button" data-suono></button></div><p class="vh" aria-live="polite"></p></div>`);
    sala.setAttribute("aria-label", nome); sala.style.setProperty("--copertina", `url("${k.file("copertina.webp").replace(V, "")}")`); campo = sala.querySelector(".campo"); voce = sala.querySelector(".vh"); bSuono = sala.querySelector("[data-suono]"); sala.querySelector("[data-esci]").addEventListener("click", () => history.back());
    const segna = () => { bSuono.innerHTML = icona(S.acceso ? "suono" : "muto"); bSuono.setAttribute("aria-label", S.acceso ? "Spegni il suono" : "Accendi il suono"); bSuono.setAttribute("aria-pressed", S.acceso); }; bSuono.addEventListener("click", () => { S.accendi(!S.acceso); segna(); k.suona("tic"); }); segna(); k.segnaSuono = segna; document.body.append(sala);
  }
  function smonta(tieni) { vita++; note = []; fila = 0; record_ = false; sala.querySelectorAll(".fila-sala").forEach((x) => x.remove()); foglio?.chiudi(); stacca?.abort(); pulizie.forEach((f) => f()); pulizie = []; giri = []; gioco.lascia?.(); campo.replaceChildren(); campo.className = "campo"; sala.classList.remove("pronta"); if (L && !(tieni && gioco.tieni)) { L.chiudi(); L = null; } if (!L) sala.querySelectorAll(".sala-tela").forEach((c) => c.remove()); }
  async function avvia(x) {
    stacca = new AbortController(); const v = vita; sala.classList.add("carica"); try { await gioco.avvia(k, x); if (v !== vita) return; /* il primo quadro prepara i colori: si mostra quando è pronto */ await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); if (v !== vita) return; sala.classList.remove("carica"); sala.classList.add("pronta"); L?.entra(); }
    catch (e) { if (v !== vita) return; console.error(e); sala.classList.remove("carica"); campo.replaceChildren(html(`<div class="sala-guasto"><p>${/webgl2|hdr/.test(e.message) ? "Questo gioco usa la grafica 3D, e qui il browser non la offre. Prova con un altro browser aggiornato." : "Qualcosa non si è caricato. Controlla la connessione e riprova."}</p></div>`)); }
  }
  function giro(t) { raf = requestAnimationFrame(giro); const dt = Math.min(0.05, (t - (t0 || t)) / 1000); t0 = t; for (const g of giri.slice()) g(dt, t / 1000); }
  function apri() {
    if (aperta) return; aperta = true; prima = document.activeElement; if (!sala) costruisci(); sala.hidden = false; radice.classList.add("in-sala"); [...document.body.children].forEach((x) => { if (x !== sala && !/SCRIPT|STYLE/.test(x.tagName)) x.inert = true; });
    S.monta({ stanza: gioco.stanza, ambiente: gioco.ambiente, musica: gioco.musica }); sala.focus({ preventScroll: true }); t0 = 0; raf = requestAnimationFrame(giro); avvia();
  }
  function chiudi() { if (!aperta) return; aperta = false; smonta(); cancelAnimationFrame(raf); S.accendi(false); k.segnaSuono(); sala.hidden = true; radice.classList.remove("in-sala"); [...document.body.children].forEach((x) => (x.inert = false)); mostraRecord(); prima?.focus?.(); }
  bottone.disabled = false; bottone.addEventListener("click", () => { history.pushState({ sala: slug }, "", "#gioca"); apri(); });
  addEventListener("popstate", () => (location.hash === "#gioca" ? apri() : chiudi()));
  document.addEventListener("visibilitychange", () => { if (aperta && S.acceso && S.ctx) document.hidden ? S.ctx.suspend() : S.ctx.resume(); });
  addEventListener("keydown", (ev) => { if (!aperta) return; /* il tasto che aveva il fuoco è sparito: le frecce e Invio devono arrivare lo stesso al gioco */ if (ev.isTrusted && !foglio && !sala.contains(ev.target)) { sala.focus({ preventScroll: true }); const c = new KeyboardEvent("keydown", { key: ev.key, code: ev.code, shiftKey: ev.shiftKey, repeat: ev.repeat, bubbles: false, cancelable: true }); sala.dispatchEvent(c); if (c.defaultPrevented) ev.preventDefault(); }
    if (ev.key === "Escape") { ev.preventDefault(); foglio ? foglio.chiudi() : history.back(); }
    if (ev.key === "Tab") { const f = [...sala.querySelectorAll("button:not([disabled]):not([tabindex='-1']), input, a[href], [tabindex='0']")].filter((x) => (x.offsetParent || foglio?.contains(x)) && (!foglio || foglio.contains(x)) && !x.closest("[inert]")); if (!f.length) return; const i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); } } });
  if (location.hash === "#gioca") history.replaceState(null, "", location.pathname + location.search);
}
/** Il gioco si scarica solo quando si apre la sua pagina. */
export async function prepara(slug, nome, modulo, dati) {
  const bottone = document.querySelector("[data-gioca]"), record = document.querySelector("[data-record]");
  try { const [m, d] = await Promise.all([import(modulo), dati ? fetch(dati).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }) : null]); await Promise.race([document.fonts?.load("20px Insegna", "Aà1"), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}); monta(m.default, { slug, nome, dati: d, bottone, record }); }
  catch (e) { bottone.textContent = "Il gioco non si è caricato. Riprova"; bottone.disabled = false; bottone.addEventListener("click", () => location.reload()); console.error(e); }
}
