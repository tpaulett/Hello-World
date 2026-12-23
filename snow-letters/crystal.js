// Snow crystal growth after Gravner & Griffeath (2008), "Modeling snow crystal
// growth II". Hexagonal lattice, axial coordinates (q, r). The crystal has full
// twelve-fold symmetry, so only the wedge q >= r >= 0 is simulated and every
// neighbour outside it is folded back in through a precomputed table.
//
// Only + - * / and comparisons are used: IEEE arithmetic makes the same
// weather grow the same crystal, bit for bit, on every machine.

// Fold any lattice site into the wedge.
function fold(q, r) {
  if (q < 0) { q = -q; r = -r; }          // half turn
  if (r < 0) {                            // 4th sextant -> 1st
    if (q + r >= 0) { const t = q + r; r = -r; q = t; }
    else { const t = -q - r; r = q; q = t; }
  }
  return q >= r ? [q, r] : [r, q];
}

const lattices = new Map();
function lattice(R) {
  if (lattices.has(R)) return lattices.get(R);
  // Sites ordered by ring (q + r), so "everything within radius k" is a prefix.
  const start = new Int32Array(R + 3);
  for (let s = 0; s <= R + 1; s++) start[s + 1] = start[s] + (s >> 1) + 1;
  const n = start[R + 1];
  const Q = new Int16Array(n), S = new Int16Array(n), nb = new Int32Array(6 * n);
  const id = (q, r) => { const [a, b] = fold(q, r); const s = a + b; return s > R ? n : start[s] + b; };
  for (let s = 0, i = 0; s <= R; s++) for (let r = 0; r <= s >> 1; r++, i++) {
    const q = s - r; Q[i] = q; S[i] = r;
    nb[6*i] = id(q+1, r); nb[6*i+1] = id(q-1, r); nb[6*i+2] = id(q, r+1);
    nb[6*i+3] = id(q, r-1); nb[6*i+4] = id(q+1, r-1); nb[6*i+5] = id(q-1, r+1);
  }
  const L = { R, n, start, Q, S, nb, id };
  lattices.set(R, L);
  return L;
}

const MARGIN = 36;   // how far beyond the tip the humid air is simulated

class Crystal {
  constructor(R, rho) {
    const L = this.L = lattice(R);
    this.rho = rho;
    this.d = new Float64Array(L.n + 1).fill(rho);  // vapour; [n] = the far air
    this.e = new Float64Array(L.n + 1).fill(rho);
    this.b = new Float64Array(L.n + 1);            // quasi-liquid at the edge
    this.c = new Float64Array(L.n + 1);            // ice
    this.a = new Uint8Array(L.n + 1);              // 1 once part of the crystal
    this.edge = [];                                // sites touching the crystal
    this.isEdge = new Uint8Array(L.n + 1);
    this.tip = 0; this.steps = 0;
    this.added = [];                               // sites in order of attachment
    this.attach(0);
    this.c[0] = 1;
  }
  clone() {
    const k = Object.create(Crystal.prototype);
    Object.assign(k, this);
    for (const f of ['d', 'b', 'c']) k[f] = this[f].slice();
    k.e = new Float64Array(this.e.length).fill(this.rho);
    k.a = this.a.slice(); k.isEdge = this.isEdge.slice();
    k.edge = this.edge.slice(); k.added = this.added.slice();
    return k;
  }
  attach(i) {
    const { nb, Q, S, n } = this.L;
    this.a[i] = 1; this.isEdge[i] = 0; this.d[i] = 0;
    this.c[i] += this.b[i]; this.b[i] = 0;
    this.added.push(i);
    const s = Q[i] + S[i]; if (s > this.tip) this.tip = s;
    for (let k = 6*i; k < 6*i + 6; k++) {
      const j = nb[k];
      if (j < n && !this.a[j] && !this.isEdge[j]) { this.isEdge[j] = 1; this.edge.push(j); }
    }
  }
  step(w) {
    const { nb, start, R } = this.L, { a, b, c } = this;
    let { d, e } = this;
    const N = start[Math.min(R, this.tip + MARGIN) + 1];
    // 1. vapour diffuses; ice reflects it
    for (let i = 0, k = 0; i < N; i++, k += 6) {
      if (a[i]) { e[i] = 0; continue; }
      const x = d[i], j0 = nb[k], j1 = nb[k+1], j2 = nb[k+2], j3 = nb[k+3], j4 = nb[k+4], j5 = nb[k+5];
      e[i] = (x + (a[j0] ? x : d[j0]) + (a[j1] ? x : d[j1]) + (a[j2] ? x : d[j2])
                + (a[j3] ? x : d[j3]) + (a[j4] ? x : d[j4]) + (a[j5] ? x : d[j5])) / 7;
    }
    this.d = e; this.e = d; d = e;
    // 2. freezing, 3. attachment test, 4. melting -- on the edge only
    const E = this.edge, grow = [];
    for (let m = 0; m < E.length; m++) {
      const i = E[m];
      b[i] += (1 - w.kappa) * d[i]; c[i] += w.kappa * d[i]; d[i] = 0;
    }
    for (let m = 0; m < E.length; m++) {
      const i = E[m];
      let near = 0, vap = 0;
      for (let k = 6*i; k < 6*i + 6; k++) { const j = nb[k]; if (a[j]) near++; else vap += d[j]; }
      if (near >= 4 || (near === 3 ? b[i] >= 1 || (vap < w.theta && b[i] >= w.alpha) : b[i] >= w.beta)) grow.push(i);
    }
    for (const i of grow) this.attach(i);
    let k = 0;
    for (let m = 0; m < E.length; m++) {
      const i = E[m];
      if (a[i]) continue;
      E[k++] = i;
      d[i] += w.mu * b[i] + w.gamma * c[i];
      b[i] -= w.mu * b[i]; c[i] -= w.gamma * c[i];
    }
    E.length = k;
    this.steps++;
  }
}
if (typeof module !== 'undefined') module.exports = { Crystal, lattice, fold };
