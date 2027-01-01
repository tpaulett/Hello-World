// Builds PM5 messages byte by byte, and simulates whole workouts for the recorder.
const le = (v, n) => Array.from({ length: n }, (_, i) => Math.floor(Math.round(v) / 2 ** (8 * i)) & 255);
const view = a => new DataView(Uint8Array.from(a).buffer);
export const msg = {
  status: ({ t, d, type = 3, state = 1, rowing = 1, drag = 120 }) => view([0x31, ...le(t * 100, 3), ...le(d * 10, 3), type, 0, state, rowing, 2, ...le(0, 3), ...le(0, 3), 0, drag]),
  status1: ({ t = 0, speed = 4, spm = 24, hr = 150, pace = 125, machine = 0 }) => view([0x32, ...le(t * 100, 3), ...le(speed * 1000, 2), spm, hr, ...le(pace * 100, 2), ...le(0, 2), ...le(0, 2), ...le(0, 3), ...le(180, 2), machine]),
  status2: ({ cal }) => view([0x33, 0, 0, 0, 0, ...le(cal, 2), ...Array(12).fill(0)]),
  stroke: ({ watts }) => view([0x36, 0, 0, 0, ...le(watts, 2), ...Array(12).fill(0)]),
  split: ({ time, dist, n }) => view([0x37, ...le(0, 6), ...le(time * 10, 3), ...le(dist, 3), 0, 0, 0, 0, 0, n]),
  split2: ({ spm = 24, hr = 150, watts = 180, cal = 30, n }) => view([0x38, 0, 0, 0, spm, hr, 0, 0, 0, ...le(cal, 2), 0, 0, 0, 0, ...le(watts, 2), 120, n]),
  summary: ({ time, dist, type = 3, hr = 150 }) => view([0x39, 0, 0, 0, 0, ...le(time * 100, 3), ...le(dist * 10, 3), 24, hr, hr, 120, 171, 120, 0, type]),
  summary2: ({ cal, watts }) => view([0x3a, 0, 0, 0, 0, 0, 0, 1, ...le(cal, 2), ...le(watts, 2), ...Array(7).fill(0)]),
};
// [time in ms, message]: 2,000 m at 4 m/s (8:20) with four 500 m splits
export function row2k({ machine = 0 } = {}) {
  const out = [[0, msg.status({ t: 0, d: 0, state: 0, rowing: 0 })]];
  for (let s = .5; s <= 500; s += .5) {
    const at = 1000 + s * 1000;
    out.push([at, msg.status1({ t: s, machine })], [at, msg.stroke({ watts: 180 })], [at, msg.status2({ cal: s / 4 })], [at, msg.status({ t: s, d: Math.min(s * 4, 1998) })]);
    if (s % 125 === 0) out.push([at + 50, msg.split({ time: 125, dist: 500, n: s / 125 })], [at + 60, msg.split2({ n: s / 125 })]);
  }
  out.push([501500, msg.status({ t: 500, d: 2000, state: 10, rowing: 0 })], [501700, msg.summary({ time: 500, dist: 2000 })], [501800, msg.summary2({ cal: 125, watts: 181 })], [503000, msg.status({ t: 500, d: 2000, state: 12, rowing: 0 })]);
  return out;
}
// 3 x 1:00 / 1:00. keepCounting: the clock runs on through the rest instead of showing the last value
export function intervals({ keepCounting = false } = {}) {
  const out = []; let at = 1000;
  for (let n = 1; n <= 3; n++) {
    for (let s = 1; s <= 60; s++) out.push([at += 1000, msg.status1({ hr: 160 })], [at, msg.stroke({ watts: 200 })], [at, msg.status({ t: s, d: s * 4, type: 6, state: 4 })]);
    out.push([at + 100, msg.status({ t: 60, d: 240, type: 6, state: 8, rowing: 0 })]);
    for (let s = 1; s <= 60 && n < 3; s++) out.push([at += 1000, msg.status1({ hr: 120, spm: 0 })], [at, msg.status({ t: keepCounting ? 60 + s : s, d: keepCounting ? 240 + s / 10 : 0, type: 6, state: 3, rowing: 0 })]);
    out.push([at, msg.split({ time: 60, dist: 240, n })], [at, msg.split2({ n, watts: 200 + n })]);
  }
  out.push([at + 200, msg.status({ t: 60, d: 240, type: 6, state: 10, rowing: 0 })], [at + 300, msg.summary({ time: 180, dist: 720, type: 6 })], [at + 400, msg.summary2({ cal: 60, watts: 200 })]);
  return out;
}
