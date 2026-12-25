/* Voxel: materia che si scava e si ammucchia. Una griglia tiene per ogni punto la distanza dalla superficie; la pelle si tende sulla griglia (surface nets),
   così le pareti restano morbide come sabbia bagnata. Solo i blocchi toccati si rifanno. */
export function sabbia(L, { nx, ny, nz, c, x0, y0, z0, blocco = 16 }) {
  const X = nx + 1, Y = ny + 1, Z = nz + 1, D = new Float32Array(X * Y * Z).fill(1), T = new Float32Array(X * Y * Z), k = (i, j, l) => i + X * (j + Y * l), LIM = 2.2 * c;
  const BX = Math.ceil(nx / blocco), BY = Math.ceil(ny / blocco), BZ = Math.ceil(nz / blocco), B = Array.from({ length: BX * BY * BZ }, () => ({ sporco: true, m: null, vuoto: true })); let pieni = 0;
  const S = { D, T, k, c, dim: [X, Y, Z], blocchi: B,
    pos: (i, j, l) => [x0 + i * c, y0 + j * c, z0 + l * c],
    /** Riempie da una funzione distanza f(x, y, z) (negativa dentro). */
    riempi(f) { for (let l = 0; l < Z; l++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) D[k(i, j, l)] = Math.max(-LIM, Math.min(LIM, f(x0 + i * c, y0 + j * c, z0 + l * c))); B.forEach((b) => (b.sporco = true)); },
    /** Modifica in una scatola: g(distanza, x, y, z, indice) → nuova distanza. Restituisce quanta materia è entrata (+) o uscita (−), in metri cubi circa. */
    cambia(ax, ay, az, bx, by, bz, g) { const I = (v, o, m) => Math.max(0, Math.min(m, Math.floor((v - o) / c))), i0 = I(ax, x0, nx), i1 = I(bx, x0, nx) + 1, j0 = I(ay, y0, ny), j1 = I(by, y0, ny) + 1, l0 = I(az, z0, nz), l1 = I(bz, z0, nz) + 1; let dv = 0; const pi = (d) => Math.max(0, Math.min(1, 0.5 - d / c)); for (let l = l0; l <= Math.min(nz, l1); l++) for (let j = j0; j <= Math.min(ny, j1); j++) for (let i = i0; i <= Math.min(nx, i1); i++) { const q = k(i, j, l), d = D[q], e = Math.max(-LIM, Math.min(LIM, g(d, x0 + i * c, y0 + j * c, z0 + l * c, q))); if (e !== d) { D[q] = e; dv += pi(e) - pi(d); } } for (let l = Math.max(0, Math.floor((l0 - 1) / blocco)); l <= Math.min(BZ - 1, Math.floor((l1 + 1) / blocco)); l++) for (let j = Math.max(0, Math.floor((j0 - 1) / blocco)); j <= Math.min(BY - 1, Math.floor((j1 + 1) / blocco)); j++) for (let i = Math.max(0, Math.floor((i0 - 1) / blocco)); i <= Math.min(BX - 1, Math.floor((i1 + 1) / blocco)); i++) B[i + BX * (j + BY * l)].sporco = true; return dv * c ** 3; },
    /** Distanza in un punto qualunque. */
    leggi(x, y, z) { const fx = Math.max(0, Math.min(nx - 0.001, (x - x0) / c)), fy = Math.max(0, Math.min(ny - 0.001, (y - y0) / c)), fz = Math.max(0, Math.min(nz - 0.001, (z - z0) / c)), i = Math.floor(fx), j = Math.floor(fy), l = Math.floor(fz), u = fx - i, v = fy - j, w = fz - l, m = (a, b, t) => a + (b - a) * t; return m(m(m(D[k(i, j, l)], D[k(i + 1, j, l)], u), m(D[k(i, j + 1, l)], D[k(i + 1, j + 1, l)], u), v), m(m(D[k(i, j, l + 1)], D[k(i + 1, j, l + 1)], u), m(D[k(i, j + 1, l + 1)], D[k(i + 1, j + 1, l + 1)], u), v), w); },
    /** Quota della superficie più alta sotto a (x, z). */
    alta(x, z) { for (let j = ny; j >= 0; j--) { const y = y0 + j * c, d = S.leggi(x, y, z); if (d < 0) return y + -d; } return y0; },
    raggio(o, d, max = 60) { let t = 0; for (let n = 0; n < 160 && t < max; n++) { const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; if (p[1] < y0 - c) return null; const fuori = p[0] < x0 || p[2] < z0 || p[0] > x0 + nx * c || p[2] > z0 + nz * c || p[1] > y0 + ny * c, e = fuori ? c : S.leggi(...p); if (!fuori && e < c * 0.08) return p; t += Math.max(c * 0.25, Math.min(e, 2 * c) * 0.8); } return null; },
    /** Rifà la pelle dei blocchi toccati, al massimo `quanti` per volta. */
    pelle(quanti = 99) { let n = 0; for (let q = 0; q < B.length && n < quanti; q++) { const b = B[q]; if (!b.sporco) continue; b.sporco = false; n++; const bi = q % BX, bj = Math.floor(q / BX) % BY, bl = Math.floor(q / BX / BY), g = rete(bi * blocco, bj * blocco, bl * blocco); b.vuoto = !g.i.length; if (!b.vuoto) b.m = L ? L.maglia(g, b.m || undefined) : g; b.n = g.i.length / 3; } return n; },
    lista(mat, M) { return B.filter((b) => !b.vuoto).map((b) => ({ maglia: b.m, mat, M })); },
  };
  function rete(I, J, Q) {
    const p = [], n = [], u = [], ix = [], I1 = Math.min(nx, I + blocco), J1 = Math.min(ny, J + blocco), Q1 = Math.min(nz, Q + blocco), w = blocco + 2, V = new Int32Array(w ** 3).fill(-1), vi = (i, j, l) => i - I + 1 + w * (j - J + 1 + w * (l - Q + 1));
    /* un vertice per ogni cella attraversata dalla superficie: la media dei punti dove taglia gli spigoli */
    for (let l = Math.max(0, Q - 1); l < Q1; l++) for (let j = Math.max(0, J - 1); j < J1; j++) for (let i = Math.max(0, I - 1); i < I1; i++) { let m = 0; const d = []; for (let e = 0; e < 8; e++) { const v = D[k(i + (e & 1), j + ((e >> 1) & 1), l + (e >> 2))]; d.push(v); if (v < 0) m++; } if (!m || m === 8) continue; let sx = 0, sy = 0, sz = 0, c0 = 0; const sp = (a, b) => { if (d[a] < 0 === d[b] < 0) return; const t = d[a] / (d[a] - d[b]), P = (e, h) => (e >> h) & 1; sx += P(a, 0) + (P(b, 0) - P(a, 0)) * t; sy += P(a, 1) + (P(b, 1) - P(a, 1)) * t; sz += P(a, 2) + (P(b, 2) - P(a, 2)) * t; c0++; }; for (let a = 0; a < 8; a++) for (const h of [1, 2, 4]) if (!(a & h)) sp(a, a | h); const x = i + sx / c0, y = j + sy / c0, z = l + sz / c0, W = [x0 + x * c, y0 + y * c, z0 + z * c]; V[vi(i, j, l)] = p.length / 3; p.push(...W); const e = c * 0.9, gx = S.leggi(W[0] + e, W[1], W[2]) - S.leggi(W[0] - e, W[1], W[2]), gy = S.leggi(W[0], W[1] + e, W[2]) - S.leggi(W[0], W[1] - e, W[2]), gz = S.leggi(W[0], W[1], W[2] + e) - S.leggi(W[0], W[1], W[2] - e), g = Math.hypot(gx, gy, gz) || 1; n.push(gx / g, gy / g, gz / g); u.push(T[k(Math.round(x), Math.round(y), Math.round(z))], 0); }
    const q4 = (a, b, c1, d, s) => { if (a < 0 || b < 0 || c1 < 0 || d < 0) return; s ? ix.push(a, b, c1, a, c1, d) : ix.push(a, c1, b, a, d, c1); };
    for (let l = Q; l < Q1; l++) for (let j = J; j < J1; j++) for (let i = I; i < I1; i++) { const a = D[k(i, j, l)] < 0; if (j && l && a !== D[k(i + 1, j, l)] < 0) q4(V[vi(i, j - 1, l - 1)], V[vi(i, j, l - 1)], V[vi(i, j, l)], V[vi(i, j - 1, l)], a); if (i && l && a !== D[k(i, j + 1, l)] < 0) q4(V[vi(i - 1, j, l - 1)], V[vi(i - 1, j, l)], V[vi(i, j, l)], V[vi(i, j, l - 1)], a); if (i && j && a !== D[k(i, j, l + 1)] < 0) q4(V[vi(i - 1, j - 1, l)], V[vi(i, j - 1, l)], V[vi(i, j, l)], V[vi(i - 1, j, l)], a); }
    return { p, n, u, i: ix };
  }
  return S;
}
/** Unione e taglio morbidi: come due mucchi che si fondono. */
export const unisce = (a, b, r) => { const h = Math.max(r - Math.abs(a - b), 0) / r; return Math.min(a, b) - h * h * r * 0.25; };
export const taglia = (a, b, r) => -unisce(-a, b, r);
