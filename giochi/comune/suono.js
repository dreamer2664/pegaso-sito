/* Il suono dei giochi: nessun file, tutto calcolato. Ogni materiale ha i suoi modi di vibrare (legno, pietra, vetro…), una stanza con la sua eco,
   un sottofondo e, dove serve, una musica che si scrive da sola. Spento finché chi gioca non lo accende.
   Ogni gioco ha il suo <slug>/suoni.js: { stanza, ambiente(S), musica, eventi: { nome: (S, o) => … } }. */
const TAU = Math.PI * 2, caso = (a = 1, b = 0) => b + Math.random() * (a - b);
export const midi = (n) => 440 * 2 ** ((n - 69) / 12);

/* modi: [rapporto, forza, secondi di smorzamento]; r: rumore dell'urto [forza, secondi, taglio]; f: altezza naturale; cala: quanto scende l'intonazione */
const CORPI = {
  legno: { f: 520, modi: [[1, 1, 0.055], [2.41, 0.5, 0.032], [3.9, 0.28, 0.02], [6.2, 0.16, 0.012]], r: [0.7, 0.008, 5200] },
  cassa: { f: 185, modi: [[1, 1, 0.11], [1.62, 0.55, 0.08], [2.9, 0.25, 0.04], [5.1, 0.12, 0.02]], r: [0.5, 0.014, 1900] },
  pietra: { f: 760, modi: [[1, 0.7, 0.03], [1.83, 0.6, 0.026], [2.71, 0.45, 0.02], [4.3, 0.35, 0.014]], r: [1.2, 0.022, 3600] },
  masso: { f: 92, modi: [[1, 1.2, 0.13], [1.9, 0.5, 0.08], [3.3, 0.28, 0.045]], r: [1.1, 0.07, 1000] },
  marmo: { f: 1320, modi: [[1, 1, 0.05], [2.32, 0.6, 0.036], [4.25, 0.35, 0.022], [6.6, 0.2, 0.012]], r: [0.55, 0.005, 8000] },
  ceramica: { f: 1700, modi: [[1, 0.9, 0.09], [2.1, 0.5, 0.065], [3.7, 0.35, 0.04], [5.3, 0.15, 0.03]], r: [0.35, 0.004, 9000] },
  metallo: { f: 900, modi: [[1, 0.6, 0.5], [2.76, 0.5, 0.38], [5.4, 0.35, 0.22], [8.93, 0.2, 0.12]], r: [0.2, 0.004, 9000] },
  latta: { f: 640, modi: [[1, 0.6, 0.12], [1.47, 0.6, 0.1], [2.63, 0.5, 0.09], [3.91, 0.45, 0.07], [6.1, 0.3, 0.05]], r: [0.5, 0.012, 6500] },
  vetro: { f: 1900, modi: [[1, 0.8, 0.5], [2.32, 0.4, 0.35], [4.25, 0.25, 0.2], [6.63, 0.1, 0.1]], r: [0.12, 0.003, 9000] },
  campana: { f: 523, modi: [[0.5, 0.5, 1.5], [1, 0.9, 1.2], [1.19, 0.4, 0.95], [1.5, 0.3, 0.75], [2, 0.5, 0.65], [2.74, 0.28, 0.4], [4.07, 0.14, 0.25]], r: [0.1, 0.004, 6000] },
  marimba: { f: 330, modi: [[1, 1, 0.32], [3.93, 0.28, 0.09], [9.2, 0.08, 0.03]], r: [0.12, 0.006, 2500] },
  kalimba: { f: 440, modi: [[1, 1, 0.5], [2, 0.1, 0.3], [5.4, 0.18, 0.07], [8.9, 0.05, 0.03]], r: [0.1, 0.004, 5000] },
  celesta: { f: 523, modi: [[1, 1, 0.8], [2, 0.15, 0.55], [4, 0.28, 0.28], [7.1, 0.05, 0.1]], r: [0.04, 0.003, 7000] },
  pelle: { f: 96, modi: [[1, 1.1, 0.2], [1.59, 0.5, 0.12], [2.14, 0.32, 0.09], [2.9, 0.18, 0.06]], r: [0.45, 0.012, 2400], cala: 0.55 },
  tasto: { f: 1450, modi: [[1, 0.5, 0.018], [1.71, 0.5, 0.022], [3.1, 0.35, 0.016], [0.16, 0.9, 0.03]], r: [1.1, 0.007, 7000] },
};
const PARTICOLARI = {
  /* corda pizzicata (Karplus–Strong) */
  corda: { f: 330, d: 1.5, fai(x, sr, f) { const n = Math.max(2, Math.round(sr / f)), g = new Float32Array(n); let v = 0; for (let i = 0; i < n; i++) { v += (caso(1, -1) - v) * 0.55; g[i] = v; } let j = 0; for (let i = 0; i < x.length; i++) { const a = g[j], b = g[(j + 1) % n]; x[i] = a; g[j] = (a + b) * 0.4985; j = (j + 1) % n; } } },
  /* bolla d'aria nell'acqua: sale di tono */
  goccia: { f: 700, d: 0.16, fai(x, sr, f) { let p = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; p += (TAU * f * (1 + t * 9)) / sr; x[i] = Math.sin(p) * Math.exp(-t / 0.032) * Math.min(1, t * 900); } } },
  schizzo: { f: 900, d: 0.7, fai(x, sr) { let l = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; l += (caso(1, -1) - l) * (0.5 * Math.exp(-t * 5) + 0.05); x[i] = l * Math.exp(-t / 0.13) * Math.min(1, t * 160) * 1.3; } for (let b = 0; b < 9; b++) { const o = Math.floor(caso(0.4, 0.02) * sr), f = caso(1500, 420); let p = 0; for (let i = 0; i < sr * 0.09 && o + i < x.length; i++) { const t = i / sr; p += (TAU * f * (1 + t * 8)) / sr; x[o + i] += Math.sin(p) * Math.exp(-t / 0.02) * 0.32; } } } },
  carta: { f: 900, d: 0.3, fai(x, sr) { let h = 0, e = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, w = caso(1, -1); h += (w - h) * 0.35; if (Math.random() < 0.006) e = caso(1, 0.3); e *= 0.985; x[i] = (w - h) * (0.25 + e) * Math.sin(Math.min(1, t / 0.3) * Math.PI) * 0.8; } } },
  /* terra o ghiaia che si muove */
  ghiaia: { f: 900, d: 0.45, fai(x, sr) { for (let b = 0; b < 42; b++) { const o = Math.floor(caso() ** 1.7 * 0.36 * sr), f = caso(3400, 700), g = (1 - o / sr / 0.45) * caso(0.6, 0.15); for (let i = 0; i < sr * 0.02 && o + i < x.length; i++) x[o + i] += (Math.sin((TAU * f * i) / sr) * 0.5 + caso(0.5, -0.5)) * Math.exp(-i / sr / 0.0035) * g; } } },
  /* passata d'aria: ali, vento, un gesto */
  aria: { f: 700, d: 0.4, fai(x, sr, f) { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const t = i / x.length, c = (f * (0.6 + 1.5 * Math.sin(t * Math.PI))) / sr * 6; a += c * (caso(1, -1) - a - b * 0.7); b += c * a; x[i] = a * Math.sin(t * Math.PI) ** 2 * 1.5; } } },
  scoppio: { f: 70, d: 1.1, fai(x, sr, f) { let l = 0, p = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; l += (caso(1, -1) - l) * (0.03 + 0.5 * Math.exp(-t * 14)); p += (TAU * f * (0.5 + 1.6 * Math.exp(-t * 12))) / sr; x[i] = l * Math.exp(-t / 0.2) * 1.5 + Math.sin(p) * Math.exp(-t / 0.24); } } },
  fiamma: { f: 500, d: 0.9, fai(x, sr) { let l = 0, m = 0; for (let i = 0; i < x.length; i++) { const t = i / sr; l += (caso(1, -1) - l) * 0.09; if (Math.random() < 0.0009) m = caso(1, 0.4); m *= 0.93; x[i] = l * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.72) * Math.exp(-t * 1.5) * 2.4 + m * caso(0.5, -0.5) * Math.exp(-t * 2); } } },
};

const S = {
  acceso: false, ctx: null, uscita: null, vive: 0, scorta: new Map(), gioco: null, fermi: [], timer: 0, forza: 0.4,
  accendi(v) {
    this.acceso = v;
    if (v && !this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) { this.acceso = false; return; }
      const c = (this.ctx = new A()), g = (val, a) => { const n = c.createGain(); n.gain.value = val; if (a) n.connect(a); return n; };
      const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = 0.003; lim.release.value = 0.16; lim.connect(c.destination);
      const eq = (tipo, f, db, a) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = f; if (tipo === "highpass") n.Q.value = 0.6; else n.gain.value = db; n.connect(a); return n; }; /* pensato per l'altoparlante di un telefono: meno rombo, più attacco e brillantezza */
      this.tutto = g(1, eq("highpass", 65, 0, eq("lowshelf", 210, -5, eq("highshelf", 1900, 6, lim)))); this.uscita = g(0.95, this.tutto); this.sottofondo = g(0, this.tutto); this.banda = g(0, this.tutto); this.eco = c.createConvolver(); this.eco.connect(g(0.9, this.tutto));
      const n = c.sampleRate * 4, b = (this.rumore = c.createBuffer(1, n, c.sampleRate)), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * 0.97 + caso(1, -1) * 0.13; d[i] = l; } for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[n - 4000 + i] * (1 - i / 4000); /* la fine si salda all'inizio */ this.rumoreFine = 4 - 4000 / c.sampleRate;
      this.preparaStanza();
    }
    if (this.ctx) { if (v) { this.ctx.resume(); this.parti(); } else { this.zitto(); this.ctx.suspend(); } }
  },
  /** I suoni del gioco aperto: li dà il suo suoni.js. */
  monta(gioco) { this.zitto(); this.gioco = gioco; this.forza = 0.4; if (this.ctx) this.preparaStanza(); if (this.acceso) this.parti(); },
  preparaStanza() {
    const { t = 0.9, buio = 0.45, pre = 0.008 } = this.gioco?.stanza || {}, c = this.ctx, n = Math.ceil(c.sampleRate * (t + pre)), b = c.createBuffer(2, n, c.sampleRate);
    for (let q = 0; q < 2; q++) { const d = b.getChannelData(q), p = Math.floor(pre * c.sampleRate * (1 + q * 0.4)); let l = 0; for (let i = p; i < n; i++) { const u = (i - p) / (n - p), k = 0.9 * (1 - buio) * (1 - u) + 0.07; l += (caso(1, -1) - l) * k; d[i] = l * (1 - u) ** 2.6 * (i - p < 60 ? (i - p) / 60 : 1); } for (let r = 0; r < 6; r++) { const i = p + Math.floor(caso(0.06, 0.006) * c.sampleRate); if (i < n) d[i] += caso(0.7, -0.7); } }
    this.eco.buffer = b;
  },
  corpo(nome, f) {
    const ch = nome + Math.round(f); let b = this.scorta.get(ch); if (b) return b; const c = this.ctx, sr = c.sampleRate, p = PARTICOLARI[nome], m = CORPI[nome]; let x, d;
    if (p) { d = p.d; b = c.createBuffer(1, Math.ceil(sr * d), sr); x = b.getChannelData(0); p.fai(x, sr, f); }
    else {
      d = Math.max(...m.modi.map((q) => q[2])) * 5.5 + 0.02; b = c.createBuffer(1, Math.ceil(sr * d), sr); x = b.getChannelData(0);
      for (const [r, a, tau] of m.modi) { const w = f * r; if (w > sr * 0.45) continue; let fase = 0; const n = Math.min(x.length, Math.ceil(tau * 6 * sr)); for (let i = 0; i < n; i++) { const t = i / sr; fase += (TAU * w * (m.cala ? 1 + m.cala * Math.exp(-t * 26) : 1)) / sr; x[i] += Math.sin(fase) * a * Math.exp(-t / tau); } }
      const [a, tau, tg] = m.r, k = Math.min(1, (TAU * tg) / sr); let l = 0; for (let i = 0; i < Math.min(x.length, tau * 8 * sr); i++) { l += (caso(1, -1) - l) * k; x[i] += l * a * Math.exp(-i / sr / tau); }
    }
    let mx = 1e-4; for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i])); const co = Math.min(x.length, 400); for (let i = 0; i < x.length; i++) x[i] /= mx; for (let i = 0; i < co; i++) x[x.length - 1 - i] *= i / co;
    if (this.scorta.size > 220) this.scorta.delete(this.scorta.keys().next().value); this.scorta.set(ch, b); return b;
  },
  /** Un urto su un materiale. f altezza, vol, pan (-1…1), dopo (secondi), eco (0…1), var quanto cambia ogni volta, vel velocità, taglio (ovattato). */
  colpo(nome, { f, vol = 0.4, pan = 0, dopo = 0, quando = null, eco = 0.22, varia = 0.05, vel = 1, taglio = 0, banda = false } = {}) {
    if (!this.acceso || !this.ctx || (this.vive > 34 && vol < 0.5) || this.vive > 60) return; const c = this.ctx, base = CORPI[nome] || PARTICOLARI[nome], alto = f || base.f, t = (quando ?? c.currentTime) + dopo, s = c.createBufferSource(), g = c.createGain();
    s.buffer = this.corpo(nome, alto); s.playbackRate.value = vel * (1 + caso(varia, -varia)); g.gain.value = vol * (1 + caso(varia, -varia) * 2); let u = g; s.connect(g);
    if (taglio) { const q = c.createBiquadFilter(); q.frequency.value = taglio; u.connect(q); u = q; } if (pan && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = Math.max(-0.8, Math.min(0.8, pan)); u.connect(q); u = q; }
    u.connect(banda ? this.banda : this.uscita); if (eco) { const e = c.createGain(); e.gain.value = eco * (banda ? this.banda.gain.value : 1); u.connect(e); e.connect(this.eco); }
    this.vive++; s.onended = () => { this.vive--; }; s.start(t);
  },
  /** Una nota: frequenza, durata, timbro, volume, frequenza d'arrivo, istante (tempo del contesto audio). */
  nota(f, dur = 0.12, { tipo = "triangle", vol = 0.3, a = null, quando = null, dopo = 0, attacco = 0.005, eco = 0.12, taglio = 0, pan = 0, banda = false } = {}) {
    if (!this.acceso || !this.ctx) return;
    const c = this.ctx, t = (quando ?? c.currentTime) + dopo, o = c.createOscillator(), g = c.createGain(); let u = g;
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (a) o.frequency.exponentialRampToValueAtTime(a, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g);
    if (taglio) { const q = c.createBiquadFilter(); q.frequency.value = taglio; u.connect(q); u = q; } if (pan && c.createStereoPanner) { const q = c.createStereoPanner(); q.pan.value = pan; u.connect(q); u = q; }
    u.connect(banda ? this.banda : this.uscita); if (eco) { const e = c.createGain(); e.gain.value = eco * (banda ? this.banda.gain.value : 1); u.connect(e); e.connect(this.eco); } o.start(t); o.stop(t + dur + 0.03);
  },
  /** Rumore filtrato: { taglio, a (dove arriva il filtro), tipo, q }. */
  soffio(dur = 0.15, { vol = 0.2, taglio = 1200, a = null, tipo = "lowpass", q = 0.7, quando = null, dopo = 0, eco = 0.12, attacco = 0.004, pan = 0 } = {}) {
    if (!this.acceso || !this.ctx) return;
    const c = this.ctx, t = (quando ?? c.currentTime) + dopo, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); let u = g; s.buffer = this.bianco || (this.bianco = (() => { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = caso(1, -1); return b; })());
    fl.type = tipo; fl.Q.value = q; fl.frequency.setValueAtTime(taglio, t); if (a) fl.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; u.connect(p); u = p; } u.connect(this.uscita); if (eco) { const e = c.createGain(); e.gain.value = eco; u.connect(e); e.connect(this.eco); } s.start(t, caso(1)); s.stop(t + dur + 0.03);
  },
  /** Più note di fila sullo stesso corpo: S.fila("kalimba", [72, 76, 79], 0.07, { vol }) in numeri MIDI. */
  fila(nome, note, passo = 0.08, o = {}) { note.forEach((n, i) => (Array.isArray(n) ? n : [n]).forEach((x) => this.colpo(nome, { varia: 0, eco: 0.35, ...o, f: midi(x), dopo: (o.dopo || 0) + i * passo }))); },
  dopo(ms, fn) { const id = setTimeout(() => this.acceso && fn(), ms); this.fermi.push(() => clearTimeout(id)); },

  /* ---- sottofondo ---- */
  /** Un letto di rumore continuo (mare, vento, stanza). onda: [ogni quanti secondi, quanto]. → { vol(v) } per alzarlo o spegnerlo (senza onda). */
  letto({ vol = 0.1, taglio = 500, tipo = "lowpass", q = 0.4, onda = null, pan = 0 }) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rumore; s.loop = true; s.loopEnd = this.rumoreFine; f.type = tipo; f.frequency.value = taglio; f.Q.value = q; g.gain.value = (vol *= 0.42); s.connect(f); f.connect(g); let u = g; if (pan && c.createStereoPanner) { u = c.createStereoPanner(); u.pan.value = pan; g.connect(u); } u.connect(this.sottofondo); s.start(0, caso(3)); const via = [s];
    if (onda) { const l = c.createOscillator(), a = c.createGain(), b = c.createGain(); l.frequency.value = 1 / onda[0]; a.gain.value = vol * onda[1]; b.gain.value = taglio * onda[1] * 0.6; l.connect(a); a.connect(g.gain); l.connect(b); b.connect(f.frequency); l.start(); via.push(l); } this.fermi.push(() => via.forEach((n) => { try { n.stop(); } catch (e) { /* già fermo */ } })); return { vol: (v2) => g.gain.setTargetAtTime(v2 * 0.42, c.currentTime, 0.5) };
  },
  /** Una voce che non si ferma (motore, ronzio, corda sfregata): S.motore({ f, tipo, taglio }) → { gira(f, vol, taglio) }. Parte muta. */
  motore({ f = 60, tipo = "sawtooth", sotto = 0.5, taglio = 400, q = 0.8 } = {}) {
    const c = this.ctx, a = c.createOscillator(), b = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(); a.type = tipo; b.type = "square"; a.frequency.value = f; b.frequency.value = f * sotto; l.frequency.value = taglio; l.Q.value = q; g.gain.value = 0; a.connect(l); b.connect(l); l.connect(g); g.connect(this.sottofondo); a.start(); b.start(); this.fermi.push(() => [a, b].forEach((n) => { try { n.stop(); } catch (e) { /* già fermo */ } }));
    return { gira: (f2, vol, t2 = taglio) => { const t = c.currentTime; a.frequency.setTargetAtTime(f2, t, 0.06); b.frequency.setTargetAtTime(f2 * sotto, t, 0.06); g.gain.setTargetAtTime(vol, t, 0.06); l.frequency.setTargetAtTime(t2, t, 0.06); } };
  },
  /** Ogni tanto succede qualcosa: fn() dopo un tempo a caso fra min e max secondi. */
  ognitanto(min, max, fn) { let id; const vai = () => { id = setTimeout(() => { if (this.acceso && !this.basso && !document.hidden) fn(this); vai(); }, caso(max, min) * 1000); }; vai(); this.fermi.push(() => clearTimeout(id)); },
  parti() {
    if (!this.gioco || this.attivo) return; this.attivo = true; const t = this.ctx.currentTime; this.livelli(1.4); void t; this.gioco.ambiente?.(this); if (this.gioco.musica) this.suonaMusica(this.gioco.musica);
  },
  get conMusica() { try { return localStorage.getItem("pegaso-musica") !== "no"; } catch (e) { return true; } }, set conMusica(v) { try { localStorage.setItem("pegaso-musica", v ? "si" : "no"); } catch (e) { /* memoria bloccata */ } this.livelli(0.3); },
  livelli(t = 0.5) { if (!this.ctx) return; const q = this.ctx.currentTime, m = this.conMusica ? (this.gioco?.musica?.vol ?? 0.5) : 0; for (const [n, v] of [[this.sottofondo, this.basso ? 0.45 : 1], [this.banda, m * (this.basso ? 0.35 : 1)]]) { n.gain.cancelScheduledValues(q); n.gain.setValueAtTime(n.gain.value, q); n.gain.linearRampToValueAtTime(v, q + t); } },
  /** In pausa e nei menu musica e sottofondo si abbassano. */
  abbassa(v) { if (this.basso === v) return; this.basso = v; this.livelli(0.5); },
  zitto() { this.attivo = false; this.fermi.forEach((f) => f()); this.fermi = []; clearInterval(this.timer); this.timer = 0; this.vai = null; if (this.ctx) for (const n of [this.sottofondo, this.banda]) { n.gain.cancelScheduledValues(0); n.gain.value = 0; } },

  /* ---- musica: accordi, arpeggio e una melodia che cammina sulla scala; `forza` (0…1) decide quanti strumenti entrano ---- */
  suonaMusica({ bpm = 90, accordi, arpa = [0, 1, 2, 1, 3, 2, 1, 2], corpo = "kalimba", canto = "celesta", basso = "corda", ritmo = null, scala = [0, 2, 4, 7, 9], tonica = 72, tappeto = 0.05, voce = 0.2 }) {
    let passo = 0, t = this.ctx.currentTime + 0.4, frase = [], grado = 2; const nuovaFrase = () => { frase = Array.from({ length: 16 }, (_, i) => { if (Math.random() > (i % 4 === 0 ? 0.75 : i % 2 ? 0.22 : 0.42)) return null; grado = Math.max(-2, Math.min(8, grado + Math.round(caso(2.6, -2.6)))); return tonica + 12 * Math.floor(grado / scala.length) + scala[((grado % scala.length) + scala.length) % scala.length]; }); };
    /* un gioco che va a tempo dice a che secondo della musica è: se la banda è fuori di oltre 50 ms, si riallinea */
    this.vai = (sec) => { const q = 60 / bpm / 2, ora = this.ctx.currentTime; if (Math.abs(((((t - passo * q) - (ora - sec)) / (q * 8)) % 1 + 1.5) % 1 - 0.5) * q * 8 < 0.05) return; passo = Math.ceil(sec / q); t = ora + passo * q - sec; };
    this.timer = setInterval(() => {
      if (!this.acceso || document.hidden) { t = this.ctx.currentTime + 0.2; return; } const q = 60 / bpm / 2; if (t < this.ctx.currentTime - 0.5) t = this.ctx.currentTime + 0.1; if (!this.conMusica) { t = this.ctx.currentTime + 0.1; return; }
      while (t < this.ctx.currentTime + 0.35) {
        const n = passo % 8, ac = accordi[Math.floor(passo / 8) % accordi.length], F = this.forza, um = caso(0.012), o = { banda: true, quando: t + um, varia: 0, eco: 0.4 }; if (passo % 32 === 0 && (passo % 64 === 0 || !frase.length)) nuovaFrase();
        if (n === 0 && tappeto) ac.forEach((x, i) => this.nota(midi(x), q * 8.6, { tipo: "triangle", vol: tappeto, attacco: q * 2.5, quando: t, banda: true, eco: 0.3, taglio: 1100, pan: (i - 1) * 0.4 }));
        const i = arpa[n]; if (i != null) this.colpo(corpo, { ...o, f: midi(ac[i % ac.length] + 12 * Math.floor(i / ac.length)), vol: voce * (n % 4 ? 0.7 : 1), pan: Math.sin(passo * 0.7) * 0.4 });
        if (F > 0.25 && (n === 0 || (n === 5 && F > 0.6))) this.colpo(basso, { ...o, f: midi(ac[0] - 24), vol: 0.34, eco: 0.1 });
        const c = frase[passo % 16]; if (c && F > 0.35 && passo % 128 > 15) this.colpo(canto, { ...o, f: midi(c), vol: voce * 0.85, pan: 0.15 });
        if (ritmo && F > 0.55) { if (ritmo[0][n]) this.colpo("pelle", { ...o, vol: 0.3 * ritmo[0][n], eco: 0.1, varia: 0.02 }); if (ritmo[1][n]) this.colpo("legno", { ...o, f: 900, vol: 0.1 * ritmo[1][n], eco: 0.15, varia: 0.04, pan: 0.3 }); }
        t += q; passo++;
      }
    }, 90);
  },
};
export default S;

/* gli effetti di base: un gioco li sostituisce con i suoi in suoni.js */
export const EFFETTI = {
  fila: (s) => { s.fila("celesta", [79, 84, 88], 0.07, { vol: 0.3, eco: 0.4 }); s.colpo("aria", { f: 1200, vol: 0.18 }); }, festa: (s) => { s.colpo("aria", { f: 700, vol: 0.4, eco: 0.4 }); s.fila("celesta", [84, 88, 91, 96, [91, 96, 100]], 0.08, { vol: 0.26, eco: 0.6 }); },
  aiuto: (s) => s.fila("celesta", [79, 84, 88], 0.07, { vol: 0.24, eco: 0.5 }),
  tic: (s) => s.colpo("legno", { f: 900, vol: 0.16 }), si: (s) => s.fila("celesta", [76, 83], 0.09, { vol: 0.32 }), no: (s) => { s.colpo("cassa", { f: 130, vol: 0.45 }); s.colpo("cassa", { f: 104, vol: 0.4, dopo: 0.11 }); },
  salto: (s) => s.colpo("aria", { f: 900, vol: 0.3 }), preso: (s) => s.fila("celesta", [84, 91], 0.06, { vol: 0.3 }), colpo: (s) => s.colpo("masso", { vol: 0.6 }), posa: (s) => s.colpo("legno", { f: 420, vol: 0.4 }),
  scelta: (s) => { s.colpo("legno", { f: 640, vol: 0.22 }); s.colpo("celesta", { f: midi(79), vol: 0.14, varia: 0, eco: 0.4 }); }, foglio: (s) => s.colpo("carta", { vol: 0.12 }), arrivo: (s) => { s.colpo("aria", { f: 420, vol: 0.3, vel: 0.5, eco: 0.5 }); },
  vinto: (s) => { s.fila("celesta", [72, 76, 79, 84, [88, 91]], 0.11, { vol: 0.34, eco: 0.5 }); s.fila("corda", [48, 55, 60], 0.22, { vol: 0.3 }); }, perso: (s) => { s.fila("kalimba", [67, 63, 60, 55], 0.17, { vol: 0.32, eco: 0.5 }); s.colpo("pelle", { vol: 0.4, dopo: 0.68, eco: 0.4 }); },
};
