// Concept2 PM5 over Web Bluetooth.
// UUIDs and byte layouts follow Concept2's PM Bluetooth interface definition, taken from
// ergarcade/pm5-base (MIT, (c) 2019 ergarcade), which is checked against real monitors.
import { Unframer, PARAMS, readCommand, answer } from './log.js';

const uuid = n => `ce06${n}-43e5-11e4-916c-0800200c9a66`;
const DISCOVERY = uuid('0000'), INFO = uuid('0010'), CONTROL = uuid('0020'), ROWING = uuid('0030');
const SERIAL = uuid('0012'), FIRMWARE = uuid('0014'), RECEIVE = uuid('0021'), TRANSMIT = uuid('0022'), MULTIPLEXED = uuid('0080');

// Every rowing message arrives on one characteristic: byte 0 is the message id, numbers are little-endian.
export function decode(v) {
  const n = v.byteLength, id = n ? v.getUint8(0) : 0;
  const u8 = i => v.getUint8(i + 1), u16 = i => v.getUint16(i + 1, true), u24 = i => u16(i) + u8(i + 2) * 65536;
  const need = { 0x31: 19, 0x32: 16, 0x33: 6, 0x36: 9, 0x37: 18, 0x38: 18, 0x39: 18, 0x3a: 9 }[id];
  if (!need || n < need + 1) return null;
  switch (id) {
    case 0x31: return { type: 'status', elapsed: u24(0) / 100, distance: u24(3) / 10, workoutType: u8(6), state: u8(8), rowing: u8(9) === 1, drag: u8(18) };
    case 0x32: return { type: 'status1', speed: u16(3) / 1000, spm: u8(5), hr: heart(u8(6)), pace: u16(7) / 100, machine: n >= 20 ? u8(18) : null };
    case 0x33: return { type: 'status2', calories: u16(4) };
    case 0x36: return { type: 'stroke', watts: u16(3) };
    case 0x37: return { type: 'split', time: u24(6) / 10, distance: u24(9), number: u8(17) };
    case 0x38: return { type: 'split2', spm: u8(3), hr: heart(u8(4)), calories: u16(8), watts: u16(14), number: u8(17) };
    case 0x39: return { type: 'summary', time: u24(4) / 100, distance: u24(7) / 10, spm: u8(10), avgHr: heart(u8(12)), maxHr: heart(u8(14)), drag: u8(15), workoutType: u8(17) };
    case 0x3a: return { type: 'summary2', calories: u16(7), watts: u16(9) };
  }
}
const heart = b => (b > 0 && b < 255 ? b : 0);   // 0 and 255 both mean "no belt"

const sleep = ms => new Promise(r => setTimeout(r, ms));
const timeout = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw new Error('The monitor didn’t answer. Close ErgData or any other app using it, then try again.'); })]);

// onState: 'connecting' | 'connected' | 'reconnecting' | 'disconnected'
export class PM5 {
  constructor({ onMessage, onState, retryMs = 3000, giveUpMs = 10 * 60000 }) {
    Object.assign(this, { onMessage, onState, retryMs, giveUpMs, device: null, serial: '', firmware: '', wanted: false, trace: [], lastTurn: Promise.resolve() });
    this.onReply = e => {
      const v = e.target.value, bytes = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
      this.note('<', bytes);
      const reply = this.unframer.push(bytes);
      if (reply) this.waiting?.(reply);
    };
    this.onData = e => { const m = decode(e.target.value); if (m) this.onMessage(m); };
    this.onDrop = () => this.reconnect();
  }
  // Opens the browser's device picker, so call it from a tap.
  async connect() {
    const device = await navigator.bluetooth.requestDevice({
      // Newer firmware doesn't always advertise the discovery service, hence the name.
      filters: [{ services: [DISCOVERY] }, { services: [INFO] }, { namePrefix: 'PM5' }],
      optionalServices: [INFO, CONTROL, ROWING],
    });
    this.device?.removeEventListener('gattserverdisconnected', this.onDrop);
    this.device = device;
    this.wanted = true;
    this.onState('connecting');
    try { await this.open(); } catch (e) { this.wanted = false; device.gatt.disconnect(); this.onState('disconnected'); throw e; }
    device.addEventListener('gattserverdisconnected', this.onDrop);
    this.onState('connected');
  }
  async open() {
    const gatt = await timeout(this.device.gatt.connect(), 15000);
    try {
      const info = await gatt.getPrimaryService(INFO);
      const text = async u => new TextDecoder().decode(await (await info.getCharacteristic(u)).readValue()).replace(/\0+$/, '').trim();
      this.serial = await text(SERIAL);
      this.firmware = await text(FIRMWARE);
    } catch { /* only used for naming and the diagnostic file */ }
    const c = await (await gatt.getPrimaryService(ROWING)).getCharacteristic(MULTIPLEXED);
    c.removeEventListener('characteristicvaluechanged', this.onData);
    c.addEventListener('characteristicvaluechanged', this.onData);
    await c.startNotifications();
    this.commands = null;
    this.unframer = new Unframer();
    try {
      const control = await gatt.getPrimaryService(CONTROL), replies = await control.getCharacteristic(TRANSMIT);
      replies.removeEventListener('characteristicvaluechanged', this.onReply);
      replies.addEventListener('characteristicvaluechanged', this.onReply);
      await replies.startNotifications();
      this.commands = await control.getCharacteristic(RECEIVE);
    } catch { /* live recording still works */ }
  }
  note(way, bytes) { if (this.trace.length < 5000) this.trace.push(way + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')); }

  // One command at a time: a memory reply doesn't say which address it is for.
  ask(bytes, command) { return (this.lastTurn = this.lastTurn.catch(() => {}).then(() => this.exchange(bytes, command))); }
  async exchange(bytes, command) {
    if (!this.commands) throw new Error('This monitor or browser doesn’t allow reading stored workouts.');
    for (let attempt = 0; ; attempt++) {
      let timer;
      const reply = new Promise((ok, no) => {
        this.waiting = r => { try { const a = answer(r, command); if (a) ok(a); } catch (e) { no(e); } };
        timer = setTimeout(() => no(new Error('silent')), 2500);
      });
      reply.catch(() => {});
      try {
        for (let i = 0; i < bytes.length; i += 20) {
          const part = bytes.slice(i, i + 20);
          this.note('>', part);
          await (this.commands.writeValueWithResponse ? this.commands.writeValueWithResponse(part) : this.commands.writeValue(part));
        }
        return await reply;
      } catch (e) {
        if (!this.device.gatt.connected) throw new Error('The connection dropped while reading. Try again.');
        if (e.message !== 'silent' || attempt === 2) throw e.message === 'silent' ? new Error('The monitor didn’t answer when asked for stored workouts.') : e;
        this.waiting = null;
        await sleep(700);                  // let a late reply arrive and be ignored before asking again
      } finally { clearTimeout(timer); this.waiting = null; await sleep(50); }   // 50 ms between frames, per the spec
    }
  }
  logParams() { this.trace = []; return this.ask(PARAMS, 0x99); }
  async logMemory(address, n) {
    const a = await this.ask(readCommand(address, n), 0x6a);
    return a.slice(1, 1 + Math.min(a[0], n));
  }
  async reconnect() {
    if (!this.wanted || this.retrying) return;
    this.retrying = true;
    this.onState('reconnecting');
    const until = Date.now() + this.giveUpMs;
    let ok = false;
    while (this.wanted && !ok && Date.now() < until) {
      try { await this.open(); ok = this.device.gatt.connected; } catch { /* still away */ }
      if (!ok) await sleep(this.retryMs);
    }
    this.retrying = false;
    if (!this.wanted) return;
    this.wanted = ok;
    this.onState(ok ? 'connected' : 'disconnected');
  }
  disconnect() {
    this.wanted = false;
    this.device?.gatt.disconnect();
    this.onState('disconnected');
  }
}
