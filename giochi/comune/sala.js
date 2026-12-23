/* La sala: tutto quello che i giochi hanno in comune e che non si vede. L'aspetto lo decide ogni gioco (gioco.js e tema.css).
   Un gioco esporta: { suoni: { nome: (S, o) => … }, stanza, ambiente(S), musica, record(leggi), avvia: async (k) => {} }. Guida: sito/giochi/LEGGIMI.md */
import S, { EFFETTI, midi } from "./suono.js?v=50b2a98b";
import { limita, mescola, casoDa, numero } from "./puri.js?v=50b2a98b";
import { lente } from "./lente.js?v=50b2a98b";
export { midi, S };
export * from "./puri.js?v=50b2a98b";
const radice = document.documentElement, V = import.meta.url.match(/\?.*$/)?.[0] || "";
const ICONE = { esci: "M6 6l12 12M18 6 6 18", suono: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", muto: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" };
const icona = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONE[n]}"/></svg>`;
/** Da testo HTML a elemento. I dati passano da `testo()` o da textContent. */
export const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };
export const testo = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function memoria(slug) {
  const ch = "pegaso-gioco-" + slug; let d = {}; try { d = JSON.parse(localStorage.getItem(ch)) || {}; } catch (e) { /* memoria bloccata: si gioca lo stesso */ }
  return { leggi: (k, v = null) => (k in d ? d[k] : v), salva(k, v) { d[k] = v; try { localStorage.setItem(ch, JSON.stringify(d)); } catch (e) { /* idem */ } } };
}

function monta(gioco, { slug, nome, dati, bottone, record }) {
  const mem = memoria(slug); let sala, campo, voce, bSuono, aperta = false, stacca = null, pulizie = [], raf = 0, giri = [], t0 = 0, prima = null, vita = 0, L = null;
  const calmo = () => radice.classList.contains("calmo") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mostraRecord = () => { if (!record) return; const r = gioco.record?.(mem.leggi) || []; record.replaceChildren(...r.map(([a, b]) => html(`<div><dt>${testo(a)}</dt><dd>${testo(b)}</dd></div>`))); record.parentElement.hidden = !r.length; }; mostraRecord();
  const k = {
    slug, dati, mem, limita, mescola, casoDa, numero, html, testo, S, leggi: mem.leggi, salva: mem.salva, get calmo() { return calmo(); }, get scuro() { return radice.classList.contains("scuro"); }, get campo() { return campo; }, get sala() { return sala; }, get L() { return L; }, get suonoAcceso() { return S.acceso; },
    file: (n) => new URL(`../${slug}/${n}`, import.meta.url).href + V, comune: (n) => new URL(`../materiali/${n}`, import.meta.url).href + V,
    /** Apre la tela 3D dietro a tutto. Una sola per gioco. */
    async lente(o = {}) { const c = document.createElement("canvas"); c.className = "sala-tela"; c.setAttribute("aria-hidden", "true"); sala.prepend(c); k.tela = c; const v = vita, l = await lente(c, { piena: /[?&]piena/.test(location.search), tieni: /[?&]piena/.test(location.search), ...o, luce: k.comune((o.luce || "studio") + ".luce") }); if (v !== vita) { l.chiudi(); throw new Error("chiuso"); } L = l; return l; },
    su(chi, tipi, fn, o) { tipi.split(" ").forEach((t) => chi.addEventListener(t, fn, { signal: stacca.signal, ...o })); },
    dopo(ms, fn) { const v = vita, id = setTimeout(() => v === vita && fn(), ms); pulizie.push(() => clearTimeout(id)); return id; },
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
    primato(ch, v, meglio = "alto") { const p = mem.leggi(ch), nuovo = p === null || (meglio === "alto" ? v > p : v < p); if (nuovo) mem.salva(ch, v); mostraRecord(); return { nuovo: nuovo && p !== null, migliore: nuovo ? v : p }; },
    async condividi(t) { const s = t + "\n" + location.href.split(/[?#]/)[0]; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: s }); await navigator.clipboard.writeText(s); k.avviso("Copiato: incollalo dove vuoi."); } catch (e) { if (e.name !== "AbortError") k.avviso("Non riesco a copiare il risultato."); } },
    avviso(t) { const m = html(`<p class="sala-avviso" role="status">${testo(t)}</p>`); sala.append(m); setTimeout(() => m.remove(), 2600); },
    /** I bottoni di fine partita, uguali per funzione e diversi per aspetto. */
    azioni({ ancora = "Gioca ancora", condividi, altri = [] }) { const d = html(`<div class="mosse"></div>`), b = (t, fn, c = "") => { const x = html(`<button type="button" class="${c}">${testo(t)}</button>`); x.addEventListener("click", () => { k.suona("tic"); fn(); }); d.append(x); }; b(ancora, () => k.ricomincia(), "primo"); altri.forEach(([t, fn]) => b(t, fn)); if (condividi) b("Condividi", () => k.condividi(condividi)); b("Esci", () => history.back()); if (!sala.querySelector(".firma-sala")) { const f = html(`<p class="firma-sala">Ideazione e creazione: Carlo Rella</p>`); sala.append(f); pulizie.push(() => f.remove()); } return d; },
    ricomincia(x) { smonta(true); avvia(x); }, esci: () => history.back(), alTermine: (fn) => pulizie.push(fn),
  };
  function costruisci() {
    sala = html(`<div class="sala" role="dialog" aria-modal="true" tabindex="-1" data-gioco="${slug}"><div class="campo"></div><div class="tasti"><button type="button" data-esci aria-label="Esci dal gioco">${icona("esci")}</button><button type="button" data-suono></button></div><p class="vh" aria-live="polite"></p></div>`);
    sala.setAttribute("aria-label", nome); campo = sala.querySelector(".campo"); voce = sala.querySelector(".vh"); bSuono = sala.querySelector("[data-suono]"); sala.querySelector("[data-esci]").addEventListener("click", () => history.back());
    const segna = () => { bSuono.innerHTML = icona(S.acceso ? "suono" : "muto"); bSuono.setAttribute("aria-label", S.acceso ? "Spegni il suono" : "Accendi il suono"); bSuono.setAttribute("aria-pressed", S.acceso); }; bSuono.addEventListener("click", () => { S.accendi(!S.acceso); segna(); k.suona("tic"); }); segna(); k.segnaSuono = segna; document.body.append(sala);
  }
  function smonta(tieni) { vita++; stacca?.abort(); pulizie.forEach((f) => f()); pulizie = []; giri = []; gioco.lascia?.(); campo.replaceChildren(); campo.className = "campo"; sala.classList.remove("pronta"); if (L && !(tieni && gioco.tieni)) { L.chiudi(); L = null; } if (!L) sala.querySelectorAll(".sala-tela").forEach((c) => c.remove()); }
  async function avvia(x) {
    stacca = new AbortController(); const v = vita; sala.classList.add("carica"); try { await gioco.avvia(k, x); if (v !== vita) return; sala.classList.remove("carica"); sala.classList.add("pronta"); }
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
  addEventListener("keydown", (ev) => { if (!aperta) return; if (ev.key === "Escape") { ev.preventDefault(); history.back(); }
    if (ev.key === "Tab") { const f = [...sala.querySelectorAll("button:not([disabled]):not([tabindex='-1']), input, a[href], [tabindex='0']")].filter((x) => x.offsetParent && !x.closest("[inert]")); if (!f.length) return; const i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); } } });
  if (location.hash === "#gioca") history.replaceState(null, "", location.pathname + location.search);
}
/** Il gioco si scarica solo quando si apre la sua pagina. */
export async function prepara(slug, nome, modulo, dati) {
  const bottone = document.querySelector("[data-gioca]"), record = document.querySelector("[data-record]");
  try { const [m, d] = await Promise.all([import(modulo), dati ? fetch(dati).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }) : null]); await Promise.race([document.fonts?.load("20px Insegna", "Aà1"), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}); monta(m.default, { slug, nome, dati: d, bottone, record }); }
  catch (e) { bottone.textContent = "Il gioco non si è caricato. Riprova"; bottone.disabled = false; bottone.addEventListener("click", () => location.reload()); console.error(e); }
}
