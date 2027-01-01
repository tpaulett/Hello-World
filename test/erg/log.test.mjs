import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Decoder, Stream } from '@garmin/fitsdk';
import { frame, Unframer, PARAMS, readCommand, answer, readLog, parseRecord, stamp } from '../../hiking/erg/log.js';
import { title } from '../../hiking/erg/recorder.js';
import { PM5 } from '../../hiking/erg/pm5.js';
import { toFit } from '../../hiking/erg/fit.js';
import { memory, rec } from './fake-log.mjs';

const hex = a => Buffer.from(a).toString('hex');
const one = async (r, machine) => parseRecord((await readLog(memoryOf([r])))[0], machine);
const memoryOf = (rs, more = {}) => { const m = memory(rs); return { params: m.params, read: m.read, m, ...more }; };

test('frames match Concept2’s published framing, and survive stuffing and 20-byte pieces', () => {
  assert.equal(hex(PARAMS), 'f17e0199e6f2');
  assert.equal(hex(readCommand(0x1f2, 64)), 'f17f076a05000001f302' + '40' + (0x7f ^ 7 ^ 0x6a ^ 5 ^ 1 ^ 0xf2 ^ 0x40).toString(16) + 'f2');
  const body = [1, 0xf0, 0xf1, 0xf2, 0xf3, ...Array(60).fill(0xf3), 9], f = frame(body), u = new Unframer();
  let got = null; for (let i = 0; i < f.length; i += 20) got = u.push(f.slice(i, i + 20)) || got;
  assert.deepEqual(got, body);
  const bad = [...f]; bad[1] ^= 4; assert.equal(new Unframer().push(bad), null);
  assert.throws(() => answer([0x91], 0x99), /refused/); assert.throws(() => answer([0x81], 0x99), /firmware/);
  assert.equal(answer([1, 0x7e, 8, 0x99, 6, 0, 0, 0, 0, 0, 0], 0x6a), null);
});

test('every workout type decodes to the right totals', async () => {
  const want = { distance: ['2,000 m Row', 2000, 480, 4], time: ['20:00 Row', 5000, 1200, 5], free: ['2,700 m Row', 2700, 660, 3], long: ['42,195 m Row', 42195, 9000.5, 5],
    timed: ['3 × 1:00 Row', 765, 180, 3], metres: ['3 × 500 m Row', 1500, 350, 3], variable: ['2 intervals, 750 m Row', 750, 180, 2] };
  for (const [k, [name, d, t, n]] of Object.entries(want)) {
    const w = await one(rec[k]());
    assert.ok(w, k); assert.deepEqual([title(w), w.distance, w.time, w.laps.length], [name, d, t, n], k);
    assert.equal(w.samples.at(-1)[1], d, k); assert.equal(w.samples.at(-1)[0], w.seconds);
    for (let i = 1; i < w.samples.length; i++) assert.ok(w.samples[i][0] === w.samples[i - 1][0] + 1 && w.samples[i][1] >= w.samples[i - 1][1], k);
    const bytes = toFit(w), dec = new Decoder(Stream.fromByteArray([...bytes])); assert.ok(dec.checkIntegrity());
    const { messages: m, errors } = dec.read(); assert.deepEqual(errors, []);
    assert.equal(m.sessionMesgs[0].totalDistance, d); assert.equal(m.lapMesgs.length, n);
  }
  const w = await one(rec.metres()); assert.equal(w.seconds, 350 + 180); assert.equal(w.avgHr, 160);
  const c = await one(rec.calories()); assert.equal(c.estimated, true); assert.ok(c.distance > 600 && c.distance < 800, String(c.distance));
  assert.equal((await one(rec.distance())).watts, 203);   // 2:00 /500m on Concept2's own chart
  assert.equal(stamp(rec.distance()).toString(), new Date(2026, 11, 31, 18, 5).toString());
});

test('walks back newest first, stops at what it already has, and can go past it', async () => {
  const all = [rec.free({ day: 1 }), rec.calories({ day: 2 }), rec.variable({ day: 3 }), rec.time({ day: 4 }), rec.timed({ day: 5 }), rec.distance({ day: 6 })];
  const src = memoryOf(all), got = await readLog(src);
  assert.deepEqual(got.map(r => r.bytes), [...all].reverse());
  assert.equal(new Set(got.map(r => r.id)).size, 6);
  assert.equal((await readLog({ ...src, max: 2 })).length, 2);
  const ids = new Set(got.slice(1).map(r => r.id));
  const next = memoryOf(all); assert.equal((await readLog({ ...next, known: i => ids.has(i) })).length, 1); assert.ok(next.m.reads < 9);
  assert.equal((await readLog({ ...src, known: i => ids.has(i), stopAtKnown: false })).length, 6);
  assert.deepEqual(await readLog({ ...src, params: [0, 0, 0, 0, 0, 0] }), []);
  await assert.rejects(readLog({ ...src, read: async (a, n) => Array(n).fill(0) }), /layout/);
});

test('a record whose numbers don’t add up is refused', async () => {
  const id = 'x';
  for (const [k, i] of [['distance', 26], ['metres', 27], ['variable', 27], ['timed', 19]]) {
    const b = rec[k](); b[i] ^= 0x3c;
    assert.equal(parseRecord({ id, bytes: b }), null, k);
  }
});

test('commands over the link: pieces, a lost reply, a drop', async () => {
  const m = memory([rec.distance(), rec.variable()]); let lose = 1, sent = [];
  const pm = new PM5({ onMessage() {}, onState() {} });
  pm.unframer = new Unframer(); pm.device = { gatt: { connected: true } };
  pm.commands = { writeValueWithResponse: async p => {
    assert.ok(p.length <= 20); sent.push(...p); if (p.at(-1) !== 0xf2) return;
    const reply = await m.reply(sent); sent = []; if (lose-- === 0) return;
    setTimeout(() => { for (let i = 0; i < reply.length; i += 20) pm.onReply({ target: { value: new DataView(Uint8Array.from(reply.slice(i, i + 20)).buffer) } }); }, 1);
  } };
  assert.equal((await readLog({ params: await pm.logParams(), read: (a, n) => pm.logMemory(a, n) })).length, 2);
  assert.ok(pm.trace.length > 10);
  pm.commands.writeValueWithResponse = async () => { pm.device.gatt.connected = false; throw new Error('GATT'); };
  await assert.rejects(pm.logParams(), /dropped/);
});
