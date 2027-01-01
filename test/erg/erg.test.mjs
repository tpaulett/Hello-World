import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Decoder, Stream } from '@garmin/fitsdk';
import { decode } from '../../hiking/erg/pm5.js';
import { Recorder, title, pace } from '../../hiking/erg/recorder.js';
import { toFit } from '../../hiking/erg/fit.js';
import { msg, row2k, intervals } from './fake-pm5.mjs';

const T0 = Date.UTC(2027, 0, 1, 12);
function play(events, { rec, skip = () => false } = {}) {
  const done = []; const r = rec || new Recorder(w => done.push(w));
  let at = 0;
  for (const [t, v] of events) { while (at + 1000 <= t) r.tick(T0 + (at += 1000)); if (!skip(t, v)) r.push(decode(v), T0 + t); }
  for (let i = 1; i <= 15; i++) r.tick(T0 + at + i * 1000);
  return { done, r };
}
function parse(w) {
  const bytes = toFit(w), d = new Decoder(Stream.fromByteArray([...bytes]));
  assert.ok(d.isFIT()); assert.ok(d.checkIntegrity());
  const { messages, errors } = d.read(); assert.deepEqual(errors, []);
  return messages;
}

test('decode: ignores short and unknown messages, honours a view offset', () => {
  assert.equal(decode(new DataView(new ArrayBuffer(0))), null);
  assert.equal(decode(new DataView(Uint8Array.of(0x31, 1, 2).buffer)), null);
  assert.equal(decode(new DataView(Uint8Array.of(0x3e, ...Array(19).fill(1)).buffer)), null);
  const v = msg.status({ t: 700.25, d: 7000.5 }), b = new Uint8Array(v.byteLength + 3);
  b.set(new Uint8Array(v.buffer), 3);
  const m = decode(new DataView(b.buffer, 3));
  assert.equal(m.elapsed, 700.25); assert.equal(m.distance, 7000.5);
});

test('a 2k: official totals, four laps, one workout', () => {
  const { done: [w, extra] } = play(row2k());
  assert.equal(extra, undefined);
  assert.deepEqual([w.distance, w.time, w.calories, w.watts, w.avgHr, w.machine, w.complete], [2000, 500, 125, 181, 150, 'row', true]);
  assert.equal(title(w), '2,000 m Row');
  assert.equal(w.laps.length, 4);
  assert.equal(w.samples.at(-1)[1], 2000);
  assert.ok(Math.abs(w.start - (T0 + 1000)) < 50);
  for (let i = 1; i < w.samples.length; i++) assert.ok(w.samples[i][0] > w.samples[i - 1][0] && w.samples[i][1] >= w.samples[i - 1][1]);
});

for (const keepCounting of [false, true]) test(`intervals: rest excluded from work, kept in the timeline (clock ${keepCounting ? 'runs on' : 'restarts'})`, () => {
  const { done: [w] } = play(intervals({ keepCounting }));
  assert.equal(w.distance, 720); assert.equal(w.time, 180); assert.equal(w.laps.length, 3);
  assert.ok(Math.abs(w.seconds - 300) <= 2, String(w.seconds));
  assert.deepEqual(w.laps.map(l => l.watts), [201, 202, 203]);
  assert.ok(Math.abs(w.laps[1].from - 120) <= 2 && Math.abs(w.laps[1].to - 180) <= 2);
  const atRest = w.samples.find(s => s[0] === 90); assert.equal(atRest[4], 0); assert.ok(Math.abs(atRest[1] - 240) < 1);
  assert.equal(title(w), '3 × 1:00 Row');
});

test('a dropped connection mid-row keeps the full distance', () => {
  const { done: [w] } = play(row2k(), { skip: t => t > 100000 && t < 160000 });
  assert.equal(w.distance, 2000); assert.equal(w.laps.length, 1 + 3 * (w.laps.length > 1)); assert.ok(Math.abs(w.seconds - 500) <= 2);
});

test('lost summary still saves, from live data', () => {
  const { done: [w] } = play(row2k(), { skip: (t, v) => [0x39, 0x3a].includes(v.getUint8(0)) });
  assert.equal(w.complete, false); assert.equal(w.distance, 2000); assert.equal(w.watts, 180);
});

test('an interrupted workout restores from JSON', () => {
  const done = [], r = new Recorder(w => done.push(w));
  for (const [t, v] of row2k().filter(([t]) => t < 200000)) r.push(decode(v), T0 + t);
  new Recorder(w => done.push(w), JSON.parse(JSON.stringify(r.rec))).finish();
  assert.equal(done.length, 1); assert.ok(Math.abs(done[0].distance - 796) < 5);
});

test('manual finish doesn’t start a second recording; the next piece does', () => {
  const done = [], r = new Recorder(w => done.push(w));
  for (const [t, v] of row2k()) { r.push(decode(v), T0 + t); if (t === 101000) r.finish(); }
  assert.equal(done.length, 1);
  const again = play(row2k().slice(1), { rec: r });
  assert.ok(again && done.length === 2);
});

test('FIT: Garmin’s own decoder reads every field back', () => {
  const { done: [w] } = play(row2k());
  const m = parse(w), s = m.sessionMesgs[0];
  assert.equal(m.fileIdMesgs[0].type, 'activity');
  assert.deepEqual([s.sport, s.subSport, s.totalDistance, s.totalTimerTime, s.avgPower, s.avgHeartRate, s.maxHeartRate, s.totalCalories, s.numLaps], ['rowing', 'indoorRowing', 2000, 500, 181, 150, 171, 125, 4]);
  assert.equal(s.startTime.getTime(), Math.round(w.start / 1000) * 1000);
  const r = m.recordMesgs[100];
  assert.deepEqual([r.heartRate, r.cadence, r.power, r.speed], [150, 24, 180, 4]); assert.ok(Math.abs(r.distance - 400) < 5);
  assert.equal(m.lapMesgs.length, 4); assert.equal(m.lapMesgs[0].avgPower, 180); assert.equal(m.activityMesgs.length, 1);
});

test('FIT: ski and bike sports, no heart-rate belt', () => {
  for (const [machine, sport] of [[128, 'crossCountrySkiing'], [192, 'cycling']]) {
    const { done: [w] } = play(row2k({ machine }));
    assert.equal(parse(w).sessionMesgs[0].sport, sport);
    w.samples.forEach(x => { x[2] = 0; }); w.avgHr = 0;
    assert.equal(parse(w).recordMesgs[50].heartRate, undefined);
  }
  assert.equal(pace(90, 'bike'), '3:00');
});
