/* Storia: dialoghi a nodi, scritti come un copione.
     title: Inizio
     ---
     Menico: Ragazzo, il mare stanotte non scherza.
     -> Accendo la lampada
         <<set $olio = $olio - 1>>
         <<jump Lampada>>
     -> Aspettiamo ancora <<if $olio > 2>>
         Menico: Come vuoi. {$olio} barili, poi basta.
     <<fa tuono>>
     ===
   `leggi` trasforma il testo in nodi, `controlla` trova rami morti e variabili mai dichiarate, `storia` lo recita. */
const ESP = /\$[a-z_]\w*/gi;
export function leggi(testo) {
  const nodi = {}, righe = testo.replace(/\r/g, "").split("\n"); let n = null, corpo = false;
  for (const r of righe) { if (!corpo) { const m = r.match(/^\s*title:\s*(\S+)/); if (m) n = { nome: m[1], righe: [] }; else if (/^\s*---/.test(r) && n) corpo = true; continue; } if (/^\s*===/.test(r)) { n.passi = blocco(n.righe, { i: 0 }, 0); delete n.righe; if (nodi[n.nome]) throw new Error("nodo doppio: " + n.nome); nodi[n.nome] = n; corpo = false; n = null; continue; } const t = r.replace(/\/\/.*$/, "").replace(/\t/g, "    ").trimEnd(); if (t.trim()) n.righe.push([t.match(/^ */)[0].length, t.trim()]); }
  if (n) throw new Error("nodo non chiuso: " + n.nome); return nodi;
}
function blocco(R, c, dentro) {
  const o = [];
  while (c.i < R.length) {
    const [k, t] = R[c.i]; if (k < dentro) break; let m;
    if (t.startsWith("->")) { const s = { tipo: "scelta", rami: [] }; while (c.i < R.length && R[c.i][0] === k && R[c.i][1].startsWith("->")) { let q = R[c.i][1].slice(2).trim(), se = null; if ((m = q.match(/<<if (.+?)>>\s*$/))) { se = m[1]; q = q.slice(0, m.index).trim(); } c.i++; s.rami.push({ testo: q, se, passi: c.i < R.length && R[c.i][0] > k ? blocco(R, c, R[c.i][0]) : [] }); } o.push(s); continue; }
    if ((m = t.match(/^<<if (.+)>>$/))) { const s = { tipo: "se", casi: [] }; let cond = m[1]; c.i++; for (;;) { const p = []; while (c.i < R.length && !/^<<(elseif .+|else|endif)>>$/.test(R[c.i][1])) p.push(...blocco1(R, c)); s.casi.push([cond, p]); if (c.i >= R.length) throw new Error("manca <<endif>>"); const f = R[c.i++][1]; if (f === "<<endif>>") break; cond = f === "<<else>>" ? "true" : f.match(/^<<elseif (.+)>>$/)[1]; } o.push(s); continue; }
    if (/^<<(elseif .+|else|endif)>>$/.test(t)) break;
    c.i++; if ((m = t.match(/^<<(\w+)\s*(.*?)>>$/))) o.push({ tipo: m[1], arg: m[2] }); else if ((m = t.match(/^([A-ZÀ-Ú][\wÀ-ú'’ .]{0,24}?):\s+(.+)$/))) o.push({ tipo: "dice", chi: m[1], testo: m[2] }); else o.push({ tipo: "dice", chi: "", testo: t });
  }
  return o;
}
const blocco1 = (R, c) => { const s = { i: 0 }, k = R[c.i][0], sub = []; if (/^(->|<<if )/.test(R[c.i][1])) return blocco(R, c, k).slice(0, 99); sub.push(R[c.i++]); return blocco(sub, s, 0); };
const calcola = (e, V, F) => { const js = e.replace(ESP, (v) => `V[${JSON.stringify(v)}]`).replace(/\bis not\b/g, "!==").replace(/\bis\b/g, "===").replace(/\band\b/g, "&&").replace(/\bor\b/g, "||").replace(/\bnot\b/g, "!"); if (/[;{}`\\]|=>|\b(window|document|fetch|eval|Function|import|this|constructor)\b/.test(js)) throw new Error("espressione: " + e); return new Function("V", "F", `with (F) { return (${js}); }`)(V, F); };
/** Errori di struttura: destinazioni che non esistono, nodi irraggiungibili, variabili usate senza dichiararle. */
export function controlla(nodi, inizi = ["Inizio"]) {
  const err = [], visti = new Set(), dich = new Set(), usate = new Set(), cammina = (P, da) => { for (const p of P) { if (p.tipo === "jump") { if (!nodi[p.arg]) err.push(`${da}: salta a «${p.arg}», che non esiste`); else visita(p.arg); } if (p.tipo === "declare" || p.tipo === "set") { const v = p.arg.match(ESP)?.[0]; if (p.tipo === "declare") dich.add(v); (p.arg.match(ESP) || []).forEach((x) => usate.add(x)); } if (p.testo) (p.testo.match(ESP) || []).forEach((x) => usate.add(x)); if (p.casi) for (const [c, q] of p.casi) { (c.match(ESP) || []).forEach((x) => usate.add(x)); cammina(q, da); } if (p.rami) { if (p.rami.every((r) => r.se)) err.push(`${da}: tutte le scelte hanno una condizione: si può restare senza risposta`); for (const r of p.rami) { (r.se?.match(ESP) || []).forEach((x) => usate.add(x)); cammina(r.passi, da); } } } }, visita = (n) => { if (visti.has(n)) return; visti.add(n); if (!nodi[n].passi.length) err.push(`${n}: vuoto`); cammina(nodi[n].passi, n); };
  for (const i of inizi) nodi[i] ? visita(i) : err.push(`manca il nodo «${i}»`); for (const n in nodi) if (!visti.has(n)) err.push(`${n}: non ci si arriva mai`); for (const v of usate) if (!dich.has(v)) err.push(`${v}: mai dichiarata`); return err;
}
/** Il motore, senza schermo: chiede a `ui` di dire, di far scegliere e di eseguire i comandi. */
export function motore(nodi, ui, { variabili = {}, funzioni = {} } = {}) {
  const V = Object.fromEntries(Object.entries(variabili).map(([k, v]) => ["$" + k.replace(/^\$/, ""), v])), visti = {}, F = { visto: (n) => !!visti[n], volte: (n) => visti[n] || 0, dado: (a) => 1 + Math.floor(Math.random() * a), ...funzioni }, riempi = (t) => t.replace(/\{([^}]+)\}/g, (_, e) => calcola(e, V, F)); let salto = null, fermo = false;
  async function fai(P) { for (const p of P) { if (fermo || salto) return; if (p.tipo === "dice") await ui.dice(p.chi, riempi(p.testo)); else if (p.tipo === "scelta") { const r = p.rami.filter((x) => !x.se || calcola(x.se, V, F)); if (!r.length) continue; const i = await ui.scegli(r.map((x) => riempi(x.testo))); if (fermo) return; await fai(r[i].passi); } else if (p.tipo === "se") { for (const [c, q] of p.casi) if (calcola(c, V, F)) { await fai(q); break; } } else if (p.tipo === "set" || p.tipo === "declare") { const m = p.arg.match(/^(\$\w+)\s*(=|to|\+=|-=)\s*(.+)$/); if (!m) throw new Error("set: " + p.arg); if (p.tipo === "declare" && m[1] in V) continue; const v = calcola(m[3], V, F); V[m[1]] = m[2] === "+=" ? V[m[1]] + v : m[2] === "-=" ? V[m[1]] - v : v; } else if (p.tipo === "jump") { salto = p.arg; return; } else if (p.tipo === "stop") { fermo = true; return; } else await ui.fa?.(p.tipo === "fa" ? p.arg.split(/\s+/)[0] : p.tipo, (p.tipo === "fa" ? p.arg.split(/\s+/).slice(1) : p.arg.split(/\s+/)).map((x) => riempi(x.startsWith("$") ? `{${x}}` : x)), V); } }
  return { V, visti, async vai(nome = "Inizio") { fermo = false; salto = nome; while (salto && !fermo) { const n = salto; salto = null; if (!nodi[n]) throw new Error("nodo: " + n); visti[n] = (visti[n] || 0) + 1; await fai(nodi[n].passi); } return V; }, ferma() { fermo = true; } };
}
/** La scena parlata: un fumetto in basso, il nome di chi parla, le scelte. Si va avanti con un tocco, Invio o spazio; le scelte anche con 1, 2, 3.
    opz.chi: { Nome: { colore, voce (frequenza, 0 = muta) } }; opz.parla(nome | null): chi muove la bocca; opz.fa(comando, argomenti, variabili). */
export function storia(k, testo, opz = {}) {
  const nodi = typeof testo === "string" ? leggi(testo) : testo, el = document.createElement("div"); el.className = "storia"; el.innerHTML = `<div class="storia-carta" data-carta><b data-nome></b><p data-testo></p><p class="vh" data-letto aria-live="polite"></p><div data-scelte></div><button type="button" data-avanti aria-label="Avanti"><i aria-hidden="true"></i></button></div>${opz.salta === false ? "" : `<button type="button" class="storia-salta" data-salta>Salta<i aria-hidden="true"></i></button>`}`; (opz.dove || k.sala).appendChild(el); el.hidden = true;
  const $ = (s) => el.querySelector(s), nome = $("[data-nome]"), te = $("[data-testo]"), sc = $("[data-scelte]"), av = $("[data-avanti]"); let sblocca = null, pieno = null, saltato = false, prima = null;
  const via = () => { if (pieno) { pieno(); return; } if (sblocca) { const f = sblocca; sblocca = null; f(); } };
  $("[data-carta]").addEventListener("click", (e) => { if (!e.target.closest("[data-scelte]")) via(); }); $("[data-salta]")?.addEventListener("click", () => { saltato = true; if (prima) prima(); else { via(); via(); } });
  const tasto = (e) => { if (el.hidden || e.ctrlKey || e.metaKey) return; if ((e.key === "Enter" || e.key === " ") && !sc.children.length) { e.preventDefault(); e.stopPropagation(); via(); } else if (/^[1-9]$/.test(e.key) && sc.children[+e.key - 1]) { e.preventDefault(); sc.children[+e.key - 1].click(); } }; addEventListener("keydown", tasto, true);
  /* si va avanti toccando anche la scena, non solo la carta */ const tocco = (e) => { if (!el.hidden && !sc.children.length && !e.target.closest("button, a, input, [data-carta], dialog")) via(); }; k.sala.addEventListener("click", tocco);
  const ui = {
    dice(chi, t) { if (saltato && !opz.importante) return Promise.resolve(); el.hidden = false; const p = opz.chi?.[chi] || {}; el.dataset.voce = chi ? "" : "narra"; nome.textContent = p.nome || chi; nome.hidden = !chi; el.style.setProperty("--voce", p.colore || "currentColor"); sc.replaceChildren(); av.hidden = false; $("[data-letto]").textContent = (chi ? (p.nome || chi) + ": " : "") + t; el.dataset.scrive = ""; opz.parla?.(chi || null, t);
      return new Promise((ok) => { const fine = () => { pieno = null; delete el.dataset.scrive; te.textContent = t; opz.parla?.(null); sblocca = () => ok(); }; if (k.calmo) { fine(); return; } te.innerHTML = ""; const visto = document.createElement("span"), resto = document.createElement("span"); resto.style.opacity = 0; resto.setAttribute("aria-hidden", "true"); te.append(visto, resto); let i = 0, ul = 0; const passo = () => { if (pieno !== fine) return; const f = Math.min(t.length, i + 1); i = f; visto.textContent = t.slice(0, i); resto.textContent = t.slice(i); if (p.voce && performance.now() - ul > 62 && /[a-zà-ú]/i.test(t[i - 1])) { ul = performance.now(); k.sillaba?.(p.voce * (0.94 + Math.random() * 0.12)); } if (i >= t.length) fine(); else setTimeout(passo, /[.!?…]/.test(t[i - 1]) ? 130 : /[,;:]/.test(t[i - 1]) ? 70 : 15); }; pieno = fine; passo(); }); },
    scegli(l) { if (saltato && !opz.importante) return Promise.resolve(0); el.hidden = false; pieno = null; av.hidden = true; opz.parla?.(null); saltato = false; k.sala.dataset.quante = l.length; return new Promise((ok_) => { const ok = (i) => { prima = null; sc.replaceChildren(); delete k.sala.dataset.quante; ok_(i); }; if (!opz.importante) prima = () => ok(0); sc.replaceChildren(...l.map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", () => { k.suona?.("tic"); ok(i); }); return b; })); if (matchMedia("(pointer: fine)").matches) sc.firstElementChild.focus({ preventScroll: true }); }); },
    fa: (n, a, V) => (saltato && n === "aspetta" ? null : opz.fa?.(n, a, V)),
  };
  const m = motore(nodi, ui, opz);
  return { ...m, V: m.V, el, async vai(n) { saltato = false; try { return await m.vai(n); } finally { el.hidden = true; opz.parla?.(null); } }, chiudi() { delete k.sala.dataset.quante; m.ferma(); removeEventListener("keydown", tasto, true); k.sala.removeEventListener("click", tocco); el.remove(); } };
}
