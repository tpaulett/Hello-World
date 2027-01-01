// Reads workouts already stored in the PM5: CSAFE frames, walking the log memory, decoding records.
// Commands: Concept2 PM CSAFE Communication Definition (0x99 log params, 0x6A log memory). Concept2 doesn't publish
// the record layout; this one comes from people who decoded the same log on USB sticks (A. Weinhold, M. Bottini).
// So every record must add up (splits against totals) before it is accepted. Nothing here writes to the monitor.
import { machineKind } from './recorder.js';

// ── frames ─────────────────────────────────────────────────────────────────
const xor = a => a.reduce((x, b) => x ^ b, 0);
export function frame(contents) {
  const body = [...contents, xor(contents)].flatMap(b => (b >= 0xf0 && b <= 0xf3 ? [0xf3, b & 3] : [b]));
  return Uint8Array.from([0xf1, ...body, 0xf2]);
}
// Joins notifications into frames; returns the contents (status byte first) of a good frame, else null.
export class Unframer {
  constructor() { this.buf = null; }
  push(bytes) {
    let out = null;
    for (const b of bytes) {
      if (b === 0xf1) this.buf = [];
      else if (b === 0xf2) { out = this.done() || out; this.buf = null; }
      else this.buf?.push(b);
    }
    return out;
  }
  done() {
    if (!this.buf) return null;
    const a = [];
    for (let i = 0; i < this.buf.length; i++) a.push(this.buf[i] === 0xf3 ? 0xf0 | this.buf[++i] : this.buf[i]);
    const sum = a.pop();
    return a.length && xor(a) === sum ? a : null;
  }
}
const be = (a, i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 256 + a[i + k]; return v; };
const u32 = v => [24, 16, 8, 0].map(s => (v >>> s) & 255);
export const PARAMS = frame([0x7e, 1, 0x99]);
export const readCommand = (address, n) => frame([0x7f, 7, 0x6a, 5, ...u32(address), n]);
// The data a reply carries for one command, or null if it is an answer to something else. Throws on a refusal.
export function answer(contents, command) {
  if (contents[0] & 0x30) throw new Error('The monitor refused to read its memory.');
  if (contents.length === 1) throw new Error('This monitor’s firmware doesn’t offer its stored workouts over Bluetooth.');
  if (contents[3] !== command || (contents[1] !== 0x7e && contents[1] !== 0x7f)) return null;
  const data = contents.slice(5, 5 + contents[4]);
  return data.length === contents[4] ? data : null;
}

// ── walking the log, newest first ──────────────────────────────────────────
const TYPES = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const FIXED_INTERVAL = new Set([6, 7, 12]), VARIABLE = new Set([8, 9]);
const fits = (type, size) => (VARIABLE.has(type) ? size > 52 && (size - 52) % 48 === 0
  : FIXED_INTERVAL.has(type) ? size > 52 && ((size - 52) % 32 === 0 || (size - 52) % 48 === 0) : size > 50 && (size - 50) % 32 === 0);
export function stamp(a, i = 8) {
  const v = be(a, i, 4), year = 2000 + Math.floor(v / 2 ** 25), day = (v >>> 20) & 31, month = (v >>> 16) & 15, hour = (v >>> 8) & 255, minute = v & 255;
  return month >= 1 && month <= 12 && day >= 1 && hour < 24 && minute < 60 ? new Date(year, month - 1, day, hour, minute) : null;
}
// read(address, n) → bytes. known(id) → already have it. Returns [{ id, address, bytes }].
export async function readLog({ params, read, known = () => false, stopAtKnown = true, max = 10, onProgress = () => {} }) {
  const address = be(params, 0, 4), length = be(params, 4, 2), out = [];
  if (!length || address === 0xffffffff) return out;
  let lo = address + length, mem = [];       // mem holds [lo, end of newest record)
  const down = async to => {
    while (lo > to) {
      const n = Math.min(64, lo - to), got = await read(lo - n, n);
      if (got.length !== n) throw new Error('The monitor sent an incomplete block.');
      mem = [...got, ...mem]; lo -= n;
    }
  };
  await down(address);
  const at = p => p - lo;
  const serial = mem.slice(4, 8).join();
  const header = (p, size) => mem[at(p)] === 0x95 && TYPES.has(mem[at(p) + 1]) && fits(mem[at(p) + 1], size) && mem.slice(at(p) + 4, at(p) + 8).join() === serial && !!stamp(mem, at(p) + 8);
  if (!header(address, length)) throw new Error('This monitor stores workouts in a layout the page doesn’t know yet.');
  let start = address, size = length;
  for (;;) {
    const bytes = mem.slice(at(start), at(start) + size), id = `pm5log-${be(bytes, 4, 4)}-${be(bytes, 8, 4).toString(16)}-${start}`, have = known(id);
    if (have && stopAtKnown) return out;
    out.push({ id, address: start, bytes });
    onProgress(out.length);
    if (out.length >= max) return out;
    // The previous record ends where this one starts.
    let p = start - 50, found = false;
    for (; p >= 0 && start - p <= 52 + 48 * 60; p--) {
      if (p < lo) await down(Math.max(0, lo - 64));
      if (header(p, start - p)) { found = true; break; }
    }
    if (!found) return out;
    size = start - p; start = p;
  }
}

// ── decoding one record ────────────────────────────────────────────────────
const beat = b => (b > 0 && b < 255 ? b : 0);
const total = (a, k) => a.reduce((x, y) => x + y[k], 0);
const round1 = x => Math.round(x * 10) / 10;
const wattsAt = (time, distance, kind) => (time && distance ? Math.round(2.8 * (distance / time / (kind === 'bike' ? 2 : 1)) ** 3) : 0);
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// Returns a workout in the recorder's shape, or null if the numbers don't add up.
export function parseRecord({ id, bytes: b }, machine = 0) {
  const type = b[1], when = stamp(b), kind = machineKind(machine);
  if (b[0] !== 0x95 || !when || !fits(type, b.length)) return null;
  let laps, time, distance, spm = 0, estimated = false;
  const frames = (from, n) => Array.from({ length: (b.length - from) / n }, (_, i) => b.slice(from + i * n, from + (i + 1) * n));
  if (VARIABLE.has(type)) {
    time = be(b, 20, 4) / 10; distance = be(b, 24, 4);
    laps = frames(52, 48).map(f => ({ time: be(f, 2, 4) / 10, distance: be(f, 6, 4), spm: f[1], hr: beat(f[10]), restHr: beat(f[11]), rest: be(f, 12, 2) }));
    if (laps.length !== b[19] || !near(total(laps, 'time'), time, laps.length * .1 + .5) || !near(total(laps, 'distance'), distance, laps.length + 1)) return null;
  } else if (FIXED_INTERVAL.has(type)) {
    const n = b[19], size = be(b, 20, 2), rest = be(b, 22, 2);
    if (b.length !== 52 + 32 * n) return null;
    time = be(b, 24, 4) / 10;
    laps = frames(52, 32).map(f => ({ value: be(f, 0, 2), hr: beat(f[2]), restHr: beat(f[3]), spm: f[4], rest }));
    if (type === 6) laps.forEach(l => { l.distance = l.value; l.time = round1(time / n); });
    else {
      laps.forEach(l => { l.time = l.value / 10; });
      if (!near(total(laps, 'time'), time, n * .1 + .5)) return null;
      // Calorie intervals don't store metres: work back through Concept2's calorie and watt formulas.
      estimated = type === 12;
      laps.forEach(l => { l.distance = type === 7 ? size : Math.round(Math.cbrt(Math.max(0, (size * 3600 / l.time - 300) / 3.4416) / 2.8) * l.time * (kind === 'bike' ? 2 : 1)); });
    }
    distance = total(laps, 'distance');
  } else {
    time = be(b, 20, 4) / 10; distance = be(b, 24, 4); spm = b[28];
    const size = be(b, 30, 2), fs = frames(50, 32).map(f => ({ value: be(f, 0, 2), hr: beat(f[2]), spm: f[3] })), n = fs.length;
    // A frame stores the half of the split that isn't fixed: seconds for distance splits, metres for time splits.
    const spread = (whole, unit) => { const s = size * unit; return s > 0 && Math.ceil(round1(whole / s)) === n ? fs.map((_, i) => round1(i < n - 1 ? s : whole - s * (n - 1))) : null; };
    const sum = total(fs, 'value');
    let other;
    if (near(sum / 10, time, n * .1 + .5) && (other = spread(distance, 1))) laps = fs.map((f, i) => ({ ...f, time: f.value / 10, distance: other[i] }));
    else if (near(sum, distance, n + 1) && (other = spread(time, .1) || spread(time, 1))) laps = fs.map((f, i) => ({ ...f, time: other[i], distance: f.value }));
    else if (type === 3 || type === 5 || !(near(sum / 10, time, n * .1 + .5) || near(sum, distance, n + 1))) return null;
    else laps = [{ time, distance, spm, hr: Math.round(total(fs, 'hr') / n) }];
  }
  const speed = time && distance / time;
  if (!(time >= 1 && distance >= 1 && speed > .3 && speed < 25) || laps.some(l => !(l.time > 0))) return null;
  return build({ id, when, type, kind, machine, laps, time, distance, spm, estimated });
}

// The monitor keeps averages per split, not strokes, so the trace is steady within each split.
function build({ id, when, type, kind, laps, time, distance, spm, estimated }) {
  const samples = [[0, 0, laps[0].hr || 0, laps[0].spm || 0, 0, 0]], interval = VARIABLE.has(type) || FIXED_INTERVAL.has(type);
  let t = 0, d = 0;
  const out = laps.map((l, i) => {
    const from = Math.round(t), to = Math.max(from + 1, Math.round(t + l.time)), watts = wattsAt(l.time, l.distance, kind), v = l.distance / l.time;
    for (let s = from + 1; s <= to; s++) samples.push([s, round1(d + l.distance * (s - from) / (to - from)), l.hr || 0, l.spm || 0, watts, Math.round(v * 1000) / 1000]);
    t += l.time; d += l.distance;
    if (interval && l.rest && i < laps.length - 1) {
      t += l.rest;
      for (let s = to + 1; s <= Math.round(t); s++) samples.push([s, round1(d), l.restHr || 0, 0, 0, 0]);
    }
    return { from, to, time: l.time, distance: l.distance, hr: l.hr || 0, spm: l.spm || 0, watts };
  });
  const seconds = samples.at(-1)[0], withHr = out.filter(l => l.hr);
  const mean = (a, k) => (a.length ? Math.round(a.reduce((x, l) => x + l[k] * l.time, 0) / total(a, 'time')) : 0);
  return {
    id, stored: true, estimated, start: when.getTime() - seconds * 1000, seconds, workoutType: type, interval, machine: kind, distance, time, calories: 0, drag: 0,
    watts: wattsAt(time, distance, kind), spm: spm || mean(out, 'spm'), avgHr: mean(withHr, 'hr'), maxHr: 0, samples, laps: out, complete: true,
  };
}
