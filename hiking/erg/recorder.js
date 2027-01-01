// Turns the PM5's live messages into finished workouts. No browser APIs; times are passed in (ms).
const WORK = new Set([1, 4, 5]);           // rowing a piece or an interval
const TO_REST = new Set([8, 9]);           // the moment an interval ends
const OVER = new Set([10, 11, 12]);        // ended, terminated, logged
const READY = new Set([0, 13]);            // waiting for the first stroke, re-armed
const INTERVALS = new Set([6, 7, 8, 9, 12]);

export const machineKind = m => (m >= 128 && m < 192 ? 'ski' : m >= 192 && m < 224 || m === 226 ? 'bike' : 'row');
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const round1 = x => Math.round(x * 10) / 10;

export class Recorder {
  constructor(onDone, saved = null) {
    this.onDone = onDone;
    this.live = { pace: 0, spm: 0, hr: 0, watts: 0, speed: 0, machine: 0, calories: 0 };
    this.armed = true;
    this.lastDistance = 0;
    this.rec = saved;                      // plain JSON, so an interrupted workout can be restored
  }
  get recording() { return !!this.rec; }

  push(m, now) {
    const L = this.live, r = this.rec;
    switch (m.type) {
      case 'status': return this.status(m, now);
      case 'status1': Object.assign(L, { speed: m.speed, spm: m.spm, hr: m.hr, pace: m.pace }); if (m.machine != null) L.machine = m.machine; return;
      case 'status2': L.calories = m.calories; if (r && !r.endedAt) r.calories = Math.max(r.calories, m.calories); return;
      case 'stroke': L.watts = m.watts; return;
      case 'split': case 'split2': {
        if (!r) return;
        const { type, number, ...rest } = m;
        r.splits[number] = { ...r.splits[number], ...rest };
        return;
      }
      case 'summary': if (r) { r.summary = m; r.endedAt ||= now; } return;
      case 'summary2': if (r) r.summary2 = m; return;
    }
  }

  status(m, now) {
    const working = WORK.has(m.state);
    if (this.rec?.endedAt && working && m.distance < this.rec.raw.d) { this.finish(); this.armed = true; }   // already into the next piece
    if (READY.has(m.state) || m.distance < this.lastDistance) this.armed = true;
    this.lastDistance = m.distance;
    if (!this.rec) {
      if (!this.armed || !working || m.distance <= 0) return;
      const start = now - m.elapsed * 1000;
      this.armed = false;
      this.rec = { start, workoutType: m.workoutType, distance: 0, time: 0, calories: 0, samples: [[0, 0, this.live.hr, 0, 0, 0]], segs: [], splits: {}, raw: { d: 0, e: 0, work: false }, anchor: start, endedAt: 0, drag: 0 };
    }
    const r = this.rec;
    if (r.endedAt) return;
    const { d, e, work } = r.raw;
    const reset = m.distance < d;          // distance and clock restart with each interval
    const dd = reset ? m.distance : m.distance - d, de = m.elapsed < e ? m.elapsed : m.elapsed - e;
    if (working || (TO_REST.has(m.state) || OVER.has(m.state)) && work && !reset && dd < 30) {
      if (!r.segs.length || !work && working || reset) {
        r.segs.push({ from: this.last(), distance: 0, time: 0 });
        r.anchor = now - m.elapsed * 1000;
      }
      const seg = r.segs.at(-1);
      r.distance += dd; r.time += de; seg.distance += dd; seg.time += de;
      // Use the monitor's clock (radio delivery is bursty) unless it paused or jumped.
      let t = r.anchor + m.elapsed * 1000;
      if (Math.abs(now - t) > 3000) { r.anchor = now - m.elapsed * 1000; t = now; }
      this.sample(t, m.rowing);
      seg.to = this.last();
    } else this.sample(now, false);
    r.raw = { d: m.distance, e: m.elapsed, work: working };
    if (m.drag) r.drag = m.drag;
    r.machine = this.live.machine;
    if (OVER.has(m.state) || READY.has(m.state)) r.endedAt = now;
  }
  last() { return this.rec.samples.at(-1)[0]; }
  // One sample per second: [seconds since start, metres, heart rate, strokes/min, watts, m/s]
  sample(ms, rowing) {
    const r = this.rec, L = this.live, s = Math.max(this.last(), Math.round((ms - r.start) / 1000));
    const row = [s, round1(r.distance), L.hr, rowing ? L.spm : 0, rowing ? L.watts : 0, rowing ? L.speed : 0];
    if (s === this.last() && r.samples.length > 1) r.samples[r.samples.length - 1] = row;
    else if (s > this.last()) r.samples.push(row);
  }

  // Call about once a second. Final splits trail the end of the workout, so give them a moment.
  tick(now) {
    const r = this.rec;
    if (r?.endedAt && now - r.endedAt > (r.summary && r.summary2 ? 3000 : 8000)) this.finish();
  }

  finish() {
    const r = this.rec;
    if (!r) return null;
    this.rec = null;
    this.armed = false;
    const w = build(r);
    if (w.distance >= 10) { this.onDone(w); return w; }
    return null;
  }
}

function build(r) {
  const S = r.summary || {}, S2 = r.summary2 || {};
  const distance = S.distance > 0 ? S.distance : round1(r.distance), time = S.time > 0 ? S.time : round1(r.time);
  // Make the trace end on the monitor's official distance.
  const samples = r.samples.map(s => [s[0], Math.min(s[1], distance), ...s.slice(2)]);
  const end = samples.at(-1);
  if (end[1] < distance) end[1] = distance;
  const on = samples.filter(s => s[4] > 0), hrs = samples.map(s => s[2]).filter(Boolean);
  const type = S.workoutType ?? r.workoutType, interval = INTERVALS.has(type);
  return {
    id: `pm5-${Math.round(r.start / 1000)}`, start: r.start, seconds: Math.max(end[0], Math.round(time)), workoutType: type, interval,
    machine: machineKind(r.machine || 0), distance, time, calories: S2.calories || r.calories, drag: S.drag || r.drag,
    watts: S2.watts || Math.round(mean(on.map(s => s[4]))), spm: S.spm || Math.round(mean(on.map(s => s[3]))),
    avgHr: S.avgHr || Math.round(mean(hrs)), maxHr: S.maxHr || Math.max(0, ...hrs),
    samples, laps: laps(r, interval, samples, distance, time), complete: !!r.summary,
  };
}

function laps(r, interval, samples, distance, time) {
  const end = samples.at(-1)[0];
  const whole = [{ from: 0, to: end, distance, time }];
  const splits = Object.keys(r.splits).map(Number).sort((a, b) => a - b).map(k => r.splits[k]);
  if (interval) {
    const same = splits.length === r.segs.length;
    return r.segs.length ? r.segs.map((g, i) => {
      const s = same ? splits[i] : {};
      return { ...s, from: g.from, to: Math.max(g.to ?? g.from, g.from), distance: s.distance || round1(g.distance), time: s.time || round1(g.time) };
    }) : whole;
  }
  // Notifications can be lost; only trust the splits when they add up to the whole piece.
  const sum = k => splits.reduce((a, s) => a + (s[k] || 0), 0);
  if (splits.length < 2 || Math.abs(sum('distance') - distance) > splits.length + 1 || Math.abs(sum('time') - time) > splits.length * .1 + 1) return whole;
  let from = 0, covered = 0;
  return splits.map((s, i) => {
    covered += s.distance;
    const to = i === splits.length - 1 ? end : Math.max(from, (samples.find(x => x[1] >= covered) || samples.at(-1))[0]);
    const lap = { ...s, from, to };
    from = to;
    return lap;
  });
}

export const KIND = { row: 'Row', ski: 'SkiErg', bike: 'BikeErg' };
export const clock = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const metres = d => `${Math.round(d).toLocaleString('en-US')} m`;
export function title(w) {
  const k = KIND[w.machine];
  if (w.interval && w.laps.length > 1) {
    const near = (f, tol) => w.laps.every(l => Math.abs(l[f] - w.laps[0][f]) <= tol);
    if (w.workoutType === 7 && near('distance', 5)) return `${w.laps.length} × ${metres(Math.round(w.laps[0].distance / 10) * 10)} ${k}`;
    if (w.workoutType === 6 && near('time', 2)) return `${w.laps.length} × ${clock(w.laps[0].time)} ${k}`;
    return `${w.laps.length} intervals, ${metres(w.distance)} ${k}`;
  }
  return [4, 5].includes(w.workoutType) ? `${clock(w.time)} ${k}` : `${metres(w.distance)} ${k}`;
}
export function pace(secPer500, kind) { return secPer500 > 0 && secPer500 < 1200 ? clock(kind === 'bike' ? secPer500 * 2 : secPer500) : '–'; }
export function describe(w) {
  const p = w.distance ? w.time / w.distance * 500 : 0;
  return [`Pace ${pace(p, w.machine)} /${w.machine === 'bike' ? '1000' : '500'}m`, w.watts && `${w.watts} W`, w.spm && `${w.spm} ${w.machine === 'bike' ? 'rpm' : 'spm'}`, w.drag && `drag ${w.drag}`].filter(Boolean).join(' · ');
}
