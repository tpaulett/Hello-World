// Writes a workout as a FIT activity file (the format Strava reads power, heart rate, cadence and distance from).
const EPOCH = 631065600;                   // FIT time starts 1989-12-31 UTC
const T = { enum: [0x00, 1], u8: [0x02, 1], u16: [0x84, 2], u32: [0x86, 4], u32z: [0x8c, 4] };
const EMPTY = { enum: 0xff, u8: 0xff, u16: 0xffff, u32: 0xffffffff, u32z: 0 };
const SPORT = { row: [15, 14], ski: [12, 0], bike: [2, 6] };   // sport, sub-sport

// message: [global number, [[field number, type, scale], …]]
const M = {
  file_id: [0, [[0, 'enum'], [1, 'u16'], [2, 'u16'], [3, 'u32z'], [4, 'u32']]],
  event: [21, [[253, 'u32'], [0, 'enum'], [1, 'enum']]],
  record: [20, [[253, 'u32'], [5, 'u32', 100], [3, 'u8'], [4, 'u8'], [7, 'u16'], [6, 'u16', 1000]]],
  lap: [19, [[253, 'u32'], [254, 'u16'], [0, 'enum'], [1, 'enum'], [2, 'u32'], [7, 'u32', 1000], [8, 'u32', 1000], [9, 'u32', 100], [11, 'u16'], [15, 'u8'], [17, 'u8'], [19, 'u16'], [25, 'enum']]],
  session: [18, [[253, 'u32'], [254, 'u16'], [0, 'enum'], [1, 'enum'], [2, 'u32'], [5, 'enum'], [6, 'enum'], [7, 'u32', 1000], [8, 'u32', 1000], [9, 'u32', 100], [11, 'u16'], [16, 'u8'], [17, 'u8'], [18, 'u8'], [20, 'u16'], [25, 'u16'], [26, 'u16']]],
  activity: [34, [[253, 'u32'], [0, 'u32', 1000], [1, 'u16'], [2, 'enum'], [3, 'enum'], [4, 'enum']]],
};

function crc16(bytes) {
  let c = 0;
  for (const b of bytes) { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >> 1) ^ 0xa001 : c >> 1; }
  return c;
}

export function toFit(w) {
  const out = [], ids = {};
  const num = (v, n) => { for (let i = 0; i < n; i++) out.push(Math.floor(v / 2 ** (8 * i)) & 255); };
  const put = (name, values) => {
    const [global, fields] = M[name];
    if (!(name in ids)) {
      ids[name] = Object.keys(ids).length;
      out.push(0x40 | ids[name], 0, 0); num(global, 2); out.push(fields.length);
      for (const [f, t] of fields) out.push(f, T[t][1], T[t][0]);
    }
    out.push(ids[name]);
    fields.forEach(([, t, scale = 1], i) => {
      const v = values[i], max = EMPTY[t] || 0xffffffff;
      num(v == null ? EMPTY[t] : Math.min(Math.max(0, Math.round(v * scale)), max - 1), T[t][1]);
    });
  };
  const some = v => v || null;
  const start = Math.round(w.start / 1000) - EPOCH, end = start + w.seconds, [sport, sub] = SPORT[w.machine];

  put('file_id', [4, 255, 0, null, start]);                       // activity, "development" maker
  put('event', [start, 0, 0]);                                    // timer start
  for (const [s, d, hr, spm, watts, speed] of w.samples) put('record', [start + s, d, some(hr), spm, watts, speed]);
  put('event', [end, 0, 4]);                                      // timer stop all
  w.laps.forEach((l, i) => put('lap', [start + l.to, i, 9, 1, start + l.from, Math.max(l.to - l.from, l.time), l.time, l.distance, some(l.calories), some(l.hr), some(l.spm), some(l.watts), sport]));
  put('session', [end, 0, 8, 1, start, sport, sub, w.seconds, Math.min(w.time, w.seconds), w.distance, some(w.calories), some(w.avgHr), some(w.maxHr), some(w.spm), some(w.watts), 0, w.laps.length]);
  put('activity', [end, Math.min(w.time, w.seconds), 1, 0, 26, 1]);

  const head = [14, 0x20, 0x54, 0x08, ...[0, 8, 16, 24].map(b => (out.length >> b) & 255), 0x2e, 0x46, 0x49, 0x54];
  const h = crc16(head), all = [...head, h & 255, h >> 8].concat(out), c = crc16(all);
  return Uint8Array.from(all.concat([c & 255, c >> 8]));
}
