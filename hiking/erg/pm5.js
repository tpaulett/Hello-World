// Concept2 PM5 over Web Bluetooth.
// UUIDs and byte layouts follow Concept2's PM Bluetooth interface definition, taken from
// ergarcade/pm5-base (MIT, (c) 2019 ergarcade), which is checked against real monitors.
const uuid = n => `ce06${n}-43e5-11e4-916c-0800200c9a66`;
const DISCOVERY = uuid('0000'), INFO = uuid('0010'), CONTROL = uuid('0020'), ROWING = uuid('0030');
const SERIAL = uuid('0012'), MULTIPLEXED = uuid('0080');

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
    Object.assign(this, { onMessage, onState, retryMs, giveUpMs, device: null, serial: '', wanted: false });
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
      const c = await (await gatt.getPrimaryService(INFO)).getCharacteristic(SERIAL);
      this.serial = new TextDecoder().decode(await c.readValue()).replace(/\0+$/, '').trim();
    } catch { /* only used for naming */ }
    const c = await (await gatt.getPrimaryService(ROWING)).getCharacteristic(MULTIPLEXED);
    c.removeEventListener('characteristicvaluechanged', this.onData);
    c.addEventListener('characteristicvaluechanged', this.onData);
    await c.startNotifications();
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
