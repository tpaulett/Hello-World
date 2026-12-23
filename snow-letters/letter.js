// Message -> weather -> crystal -> picture, and back again.
if (typeof require !== 'undefined') {
  Object.assign(globalThis, require('./crystal.js'), require('./codec.js'));
}

// Four kinds of weather, two bits each. A new one arrives every RING cells of
// growth at the arm tips, so the crystal keeps its own time.
const AIR = 0.6, RING = 4, MAX_TIP = 340, MIN_SYMBOLS = 34;
const MAX_SYMBOLS = MAX_TIP / RING;
const W0 = { alpha: 0.02, theta: 0.02, kappa: 0.01, mu: 0.05, gamma: 0.0005 };
const WEATHER = [
  { ...W0, beta: 1.3, name: 'fern' },
  { ...W0, beta: 1.5, name: 'branch' },
  { ...W0, beta: 1.8, name: 'sector' },
  { ...W0, beta: 2.2, name: 'plate' },
];
const LATTICE = MAX_TIP + 40;

function encode(text, salt = 0) {
  const r = toSymbols(text, salt, MIN_SYMBOLS);
  return { ...r, fits: r.symbols.length <= MAX_SYMBOLS };
}
function seedCrystal() { return new Crystal(LATTICE, AIR); }
function growRing(x, s) { const to = x.tip + RING; while (x.tip < to) x.step(WEATHER[s]); }

// Brightness of ice of thickness c: 0 is sky.
const FLOOR = 0.2;
function bright(c) { const u = c * c; return FLOOR + (1 - FLOOR) * u / (u + 2); }

// Pictures are square with the crystal centred, its horizontal arms reaching
// REACH of the half width. Green carries brightness; red and blue are for looks.
const REACH = 0.94, SKY = [7, 20, 48];
const green = v => SKY[1] + (255 - SKY[1]) * v;
function paint(x, tip, size, data) {
  const px = REACH * size / 2 / tip, mid = (size - 1) / 2, H = Math.sqrt(3) / 2;
  const { L, a, c } = x;
  for (let y = 0, o = 0; y < size; y++) for (let i = 0; i < size; i++, o += 4) {
    const fr = (y - mid) / px / H, fq = (i - mid) / px - fr / 2;
    let q = Math.round(fq), r = Math.round(fr); const t = -fq - fr, s = Math.round(t);
    const dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - t);
    if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
    const j = L.id(q, r);
    let v = 0; if (j < L.n && a[j]) v = bright(c[j]);
    data[o] = SKY[0] + 248 * v * v; data[o+1] = green(v); data[o+2] = SKY[2] + 207 * Math.min(1, v * 1.25); data[o+3] = 255;
  }
}

// ---- reading -------------------------------------------------------------

const TURNS = (q, r) => { const o = []; for (let k = 0; k < 6; k++) { o.push([q, r], [r, q]); [q, r] = [-r, q + r]; } return o; };

// Where might the crystal be? Either the picture is framed as we paint it, or it
// was cropped or padded and the ice itself shows its centre and span.
function frames(img) {
  const { data, width: w, height: h } = img, size = Math.min(w, h);
  const out = [{ cx: (w - 1) / 2, cy: (h - 1) / 2, reach: REACH * size / 2, rim: 0 }];
  const cols = new Uint32Array(w), rows = new Uint32Array(h), cut = SKY[1] + 60;
  for (let y = 0, o = 1; y < h; y++) for (let x = 0; x < w; x++, o += 4) if (data[o] > cut) { cols[x]++; rows[y]++; }
  const ends = a => { let i = 0, j = a.length - 1; while (i < j && a[i] < 2) i++; while (j > i && a[j] < 2) j--; return [i, j]; };
  const [l, r] = ends(cols), [t, b] = ends(rows), half = (r - l + 1) / 2;
  const f = { cx: (l + r) / 2, cy: (t + b) / 2, reach: half, rim: 0.5 };
  // An intact crystal is 2 wide by about sqrt(3) high.
  if (half > 40 && Math.abs((b - t + 1) / (r - l + 1) - 0.866) < 0.02 &&
      (Math.abs(f.cx - out[0].cx) > 1.5 || Math.abs(f.cy - out[0].cy) > 1.5 || Math.abs(half / out[0].reach - 1) > 0.01)) out.unshift(f);
  return out;
}

// Look at a picture assuming its arms are `tip` cells long. Returns, for any
// wedge site, the brightness of all twelve places that should match it.
function lens(img, tip, frame = frames(img).at(-1)) {
  const { data, width, height } = img, { cx, cy } = frame;
  const px = frame.reach / (tip + frame.rim), H = Math.sqrt(3) / 2;
  const L = lattice(LATTICE), cache = new Array(L.n);
  const at = (x, y) => (data[4 * (y * width + x) + 1] - SKY[1]) / (255 - SKY[1]);
  const look = j => cache[j] || (cache[j] = TURNS(L.Q[j], L.S[j]).map(([q, r]) => {
    const x = Math.max(0, Math.min(width - 1.001, cx + (q + r / 2) * px)), y = Math.max(0, Math.min(height - 1.001, cy + r * H * px));
    const x0 = x | 0, y0 = y | 0, u = x - x0, v = y - y0;
    return (at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) + (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v;
  }));
  return witnesses(look, tip);
}

// Damage comes in regions: a snapped arm, a melted patch. In bands of distance
// from the centre, compare how much ice each of the twelve half-arms still
// shows. That share is how far its darkness can be trusted later on.
const BAND = 20;
function witnesses(look, tip) {
  const { start } = lattice(LATTICE), trust = [];
  let dim = 0, m = 0;
  for (let j = start[tip + 3]; j < start[tip + 9]; j += 5) for (const v of look(j)) { dim += v; m++; }
  dim /= m;
  for (let s = 0; s <= tip; s += BAND) {
    const sum = new Array(12).fill(0), end = start[Math.min(s + BAND, tip + 1)];
    for (let j = start[s], n = 0; j < end; j += s < 60 ? 1 : 3, n++) { const o = look(j); for (let k = 0; k < 12; k++) sum[k] += o[k] - dim; }
    const top = Math.max(...sum);
    trust.push(sum.map(v => Math.min(0.97, Math.max(0.03, v / top))));
  }
  return Object.assign(look, { dim, trust, band: j => trust[Math.min(trust.length - 1, (lattice(LATTICE).Q[j] + lattice(LATTICE).S[j]) / BAND | 0)] });
}

// How well do the sites frozen since `from` explain the picture? Each of the
// twelve copies votes alone, with room for outliers, so missing arms abstain.
// The score is relative to the best any thickness could do at that site:
// otherwise a history would win simply by freezing more ice. BONUS is the small
// credit for having explained a site at all.
const BONUS = 1.5;
// Damage is lopsided: ice goes missing from a picture but is never added. So ice
// may look like ice or, where a half-arm is damaged, like sky; sky is only sky.
const DARK = FLOOR / 2;
function fit(o, v, sigma, trust, dim) {
  let sum = 0;
  for (let k = 0; k < 12; k++) {
    const y = (o[k] - dim) / sigma, sky = Math.exp(-y * y / 2);
    if (v === 0) { sum += Math.log(1e-5 + sky); continue; }
    const z = (o[k] - v) / sigma, t = trust[k];
    sum += Math.log(0.004 + t * Math.exp(-z * z / 2) + (1 - t) * sky);
  }
  return sum;
}
function explain(x, from, see, sigma) {
  const { L, c, added } = x; let sum = 0;
  for (let m = from; m < added.length; m++) {
    const o = see(added[m]), t = see.band(added[m]);
    if (o.best === undefined) { o.best = fit(o, 0, sigma, t, see.dim); for (const v of o) if (v > FLOOR) o.best = Math.max(o.best, fit(o, v, sigma, t, see.dim)); }
    sum += fit(o, bright(c[added[m]]), sigma, t, see.dim) - o.best + BONUS;
  }
  return sum;
}

// Regrow the crystal ring by ring, trying each weather and keeping the few
// histories that best match. Yields after every trial so a page can breathe.
function* follow(see, rings, { sigma = 0.06, beam = 8, slack = 40 } = {}) {
  let front = [{ x: seedCrystal(), sym: [], score: 0 }];
  for (let n = 0; n < rings; n++) {
    const next = [];
    for (const h of front) for (let s = 0; s < 4; s++) {
      const x = s < 3 ? h.x.clone() : h.x, from = x.added.length;
      growRing(x, s);
      next.push({ x, sym: [...h.sym, s], score: h.score + explain(x, from, see, sigma) });
      yield { front, trial: x };
    }
    next.sort((a, b) => b.score - a.score);
    front = next.filter((h, i) => i < beam && h.score > next[0].score - slack);
    front.margin = next[0].score - next[1].score;
    yield { front, ring: n + 1, rings };
  }
  return front;
}

// Grain in the picture: how much do places that should match disagree? Only
// places that still hold ice count, or missing arms would make it look clean.
function grain(see) {
  const dev = [];
  for (let j = 0; j < 150; j++) {
    const o = see(j).filter(v => v > DARK);
    for (let k = 1; k < o.length; k++) dev.push(Math.abs(o[k] - o[k - 1]));
  }
  dev.sort((a, b) => a - b);
  return Math.min(0.25, 1.2 * (dev[dev.length >> 1] || 0));
}

// Run a generator to the end, passing on what it yields.
function finish(it) { let r; while (!(r = it.next()).done); return r.value; }

// Nobody tells the reader how long the arms are in cells: try every length on
// the crystal's heart, then the best few further out, then read in earnest.
function* read(img, opts = {}) {
  let best = { ok: false, text: '', rings: 0 };
  // A strict reading first, then a lenient one for blurred or shrunken pictures.
  for (const blur of [0.04, 0.15]) for (const frame of frames(img)) {
    let sizes = [];
    for (let n = MIN_SYMBOLS; n <= MAX_SYMBOLS; n++) {
      const see = lens(img, n * RING, frame), small = frame.reach / (n * RING) < 1.9;
      const sigma = Math.max(grain(see), blur, small ? 0.13 : 0);
      const h = finish(follow(see, 5, { sigma, beam: 1 }))[0];
      sizes.push({ n, see, sigma, fit: h.score / h.x.added.length });
      yield { stage: 'size', n };
    }
    sizes = sizes.sort((a, b) => b.fit - a.fit).slice(0, 5);
    for (const z of sizes) {
      const h = finish(follow(z.see, 14, { sigma: z.sigma, beam: 1 }))[0];
      z.fit = h.score / h.x.added.length;
      yield { stage: 'size', n: z.n };
    }
    sizes.sort((a, b) => b.fit - a.fit);
    for (const { n, see, sigma } of sizes.slice(0, 3)) {
      const it = follow(see, n, { sigma, ...opts }); let r;
      while (!(r = it.next()).done) {
        const v = r.value;
        if (!v.ring) { yield { stage: 'trial', n, trial: v.trial }; continue; }
        const got = v.front.map(h => fromSymbols(h.sym)), hit = Math.max(0, got.findIndex(g => g.ok)), h = v.front[hit];
        const now = { ...got[hit], n, rings: v.ring, symbols: h.sym, crystal: h.x };
        yield { stage: 'ring', margin: v.front.margin, ...now };
        if (now.ok) return now;
        if (v.ring > best.rings) best = now;
        if (v.ring > 12 && h.score < 0) break;     // it stopped making sense
      }
    }
  }
  return { ...best, ok: false };
}
if (typeof module !== 'undefined') module.exports = { frames, grain, encode, seedCrystal, growRing, paint, read, follow, lens, explain, RING, MAX_SYMBOLS, WEATHER };
