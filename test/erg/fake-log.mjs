// A simulated PM5 log memory, laid out as documented in hiking/erg/log.js, that answers CSAFE frames.
import { frame, Unframer } from '../../hiking/erg/log.js';
const be = (v, n) => Array.from({ length: n }, (_, i) => Math.floor(v / 2 ** (8 * (n - 1 - i))) & 255);
const SERIAL = 430501610;
const head = (type, { year = 26, month = 12, day = 31, hour = 18, minute = 5 }) => [0x95, type, 0, 1, ...be(SERIAL, 4), ...be(year * 2 ** 25 + (day << 20) + (month << 16) + (hour << 8) + minute, 4), 0, 1, 0, 0, 0, 0];
const pad = (a, n) => [...a, ...Array(n - a.length).fill(0)];
const single = (type, time, dist, size, frames, when) => [...pad([...head(type, when), 0x96, 0, ...be(time * 10, 4), ...be(dist, 4), 24, 0, ...be(size, 2)], 50), ...frames.flatMap(f => pad([...be(f, 2), 150, 24], 32))];
const fixed = (type, size, rest, time, frames, when) => [...pad([...head(type, when), 0x98, frames.length, ...be(size, 2), ...be(rest, 2), ...be(time * 10, 4), 0, 30], 52), ...frames.flatMap(f => pad([...be(f, 2), 160, 120, 28], 32))];
export const rec = {
  distance: (w = {}) => single(3, 480, 2000, 500, [1200, 1210, 1210, 1180], w),
  time: (w = {}) => single(5, 1200, 5000, 2400, [1000, 1000, 1000, 1000, 1000], w),
  free: (w = {}) => single(1, 660, 2700, 3000, [1230, 1240, 230], w),
  long: (w = {}) => single(3, 9000.5, 42195, 10000, [21000, 21500, 21500, 21500, 4505], w),
  timed: (w = {}) => fixed(6, 600, 60, 180, [250, 255, 260], w),
  metres: (w = {}) => fixed(7, 500, 90, 350, [1150, 1160, 1190], w),
  calories: (w = {}) => fixed(12, 20, 60, 160, [800, 800], w),
  variable: (w = {}) => [...pad([...head(8, w), 0x9a, 2, ...be(1800, 4), ...be(750, 4)], 52), ...[[60, 250, 30], [120, 500, 0]].flatMap(([t, d, r]) => pad([0, 26, ...be(t * 10, 4), ...be(d, 4), 155, 130, ...be(r, 2), 0, 5], 48))],
};
export function memory(records, { base = 57000 } = {}) {
  const mem = new Map(); let end = base, last = 0;
  const m = {
    reads: 0,
    add(r) { last = r.length; r.forEach((b, i) => mem.set(end + i, b)); end += last; },
    read: async (a, n) => { m.reads++; return Array.from({ length: n }, (_, i) => mem.get(a + i) ?? 0xff); },
    get params() { return [...be(end - last, 4), ...be(last, 2)]; },
    async reply(bytes, odd) {
      const c = new Unframer().push(bytes), long = c[2] === 0x6a;
      if (!long) return [...frame([0x81, 0x7e, 8, 0x99, 6, ...m.params])];
      const a = c.slice(4, 8).reduce((x, b) => x * 256 + b, 0), n = c[8], data = await m.read(a, n);
      if (odd) data.fill(7);
      return [...frame([0x01, 0x7f, 67, 0x6a, 65, n, ...pad(data, 64)])];
    },
  };
  records.forEach(m.add);
  return m;
}
