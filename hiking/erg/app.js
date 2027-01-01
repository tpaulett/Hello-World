import { PM5 } from './pm5.js';
import { Recorder, title, describe, clock, pace, machineKind } from './recorder.js';
import { readLog, parseRecord } from './log.js';
import { toFit } from './fit.js';

// Same public project and per-browser key as the hiking page, so a Strava sign-in is shared.
const API = {
  url: 'https://npbdkresoynkicnxrhqf.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5wYmRrcmVzb3lua2ljbnhyaHFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1MTM5MjUsImV4cCI6MjExNDA4OTkyNX0.gr2TzVrDbEhN_G2C132aPVmXtXx1Y3AF3zLj1Lox5aI',
};
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = text => { $('message').textContent = text || ''; $('message').hidden = !text; };

// ── saved workouts (IndexedDB: a long row is too big to share the hiking page's localStorage) ──
const db = new Promise((ok, no) => {
  const r = indexedDB.open('erg', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('workouts', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const store = async (mode, fn) => {
  const tx = (await db).transaction('workouts', mode), req = fn(tx.objectStore('workouts'));
  return new Promise((ok, no) => { tx.oncomplete = () => ok(req.result); tx.onerror = tx.onabort = () => no(tx.error); });
};
const LIVE = 'live';   // the workout in progress, saved every few seconds in case the page dies
const save = w => store('readwrite', s => s.put(w));
const drop = id => store('readwrite', s => s.delete(id));
let workouts = [];

// ── Strava ─────────────────────────────────────────────────────────────────
const LS = 'hike_strava', LS_ERG = 'erg_settings';
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch { return {}; } };
const patch = (k, p) => localStorage.setItem(k, JSON.stringify({ ...read(k), ...p }));
function myKey() {
  let { key } = read(LS);
  if (!/^[a-f0-9]{64}$/.test(key || '')) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
    patch(LS, { key });
  }
  return key;
}
async function api(route, method = 'GET', body) {
  let res;
  try { res = await fetch(`${API.url}/functions/v1/strava/${route}`, { method, body, headers: { Authorization: `Bearer ${myKey()}`, apikey: API.key }, signal: AbortSignal.timeout(45000) }); }
  catch { throw new Error('Couldn’t reach the server. Check your connection.'); }
  const out = await res.json().catch(() => ({}));
  if (res.ok) return out;
  if (out.reconnect) strava = { connected: false };
  if (out.needs_write) patch(LS_ERG, { write: false });
  throw new Error(out.error === 'Unknown request.' ? 'The server needs updating before it can upload.' : out.error || `Server error ${res.status}`);
}
let strava = { connected: null };
const canUpload = () => strava.connected && read(LS_ERG).write === true;

async function checkStrava() {
  try { strava = await api('status'); } catch (e) { strava = { connected: null, error: e.message }; }
  render();
  if (canUpload() && $('auto').checked) uploadWaiting();
}
$('stravaConnect').onclick = async () => {
  say('');
  try {
    const { url } = await api('start?app=erg', 'POST');
    if (!/^https:\/\/www\.strava\.com\/oauth\/authorize\?/.test(url)) throw new Error('Unexpected sign-in address.');
    location.href = url;
  } catch (e) { say(e.message); }
};
function signInResult() {
  const m = /#strava=([a-z]+)/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', location.pathname);
  if (m[1] === 'connected') return patch(LS_ERG, { write: true });
  say({ denied: 'You cancelled the Strava sign-in.', noscope: 'Strava needs both the view and upload boxes ticked. Connect again and leave them on.', expired: 'That sign-in link expired. Try again.', notallowed: 'This Strava account isn’t allowed on this site.' }[m[1]] || 'Strava sign-in failed. Try again.');
}

// ── uploading, one at a time ───────────────────────────────────────────────
let queue = Promise.resolve();
const upload = w => (queue = queue.then(() => doUpload(w)).catch(() => {}));
async function doUpload(w) {
  if (w.strava?.state === 'done') return;
  const set = async s => { w.strava = s; await save(w); render(); };
  try {
    let r = w.strava?.id ? { state: 'processing', id: w.strava.id } : null;   // pick up where a closed page left off
    await set({ state: 'sending', id: r?.id });
    if (!r) {
      const f = new FormData();
      f.set('file', new Blob([toFit(w)]), `${w.id}.fit`);
      f.set('machine', w.machine); f.set('external_id', w.id); f.set('name', title(w)); f.set('description', describe(w));
      r = await api('upload', 'POST', f);
    }
    for (let i = 0; r.state === 'processing' && i < 20; i++) {
      await set({ state: 'sending', id: r.id });
      await sleep(2000);
      r = await api(`upload?id=${r.id}`);
    }
    if (r.state === 'processing') await set({ state: 'failed', id: r.id, error: 'Strava is still processing this. Check again shortly.' });
    else if (r.state === 'done' && w.stored) patch(LS_ERG, { storedOk: true });
    if (r.state !== 'processing') await set(r.state === 'done' ? { state: 'done', activity: r.activity } : { state: 'failed', error: r.error || 'Strava couldn’t read this workout.', final: true });
  } catch (e) { await set({ state: 'failed', id: w.strava?.id, error: e.message }); }
}
const MIN_AUTO = 60;   // seconds; a few test strokes shouldn't reach your followers
const visible = () => workouts.filter(w => !w.hidden);
function uploadWaiting() { workouts.filter(w => w.auto && w.strava?.state !== 'done' && !w.strava?.final).forEach(upload); }
addEventListener('online', () => { if (canUpload() && $('auto').checked) uploadWaiting(); });

// ── recording ──────────────────────────────────────────────────────────────
function finished(w) {
  w.auto = $('auto').checked && w.time >= MIN_AUTO;
  workouts.unshift(w);
  save(w).then(() => drop(LIVE)).catch(() => say('This workout couldn’t be saved on this device. Download it before closing the page.'));
  if (w.auto && canUpload()) upload(w);
  render();
}
let recorder = new Recorder(finished), last = { elapsed: 0, distance: 0 }, link = 'disconnected', ticks = 0;
const pm5 = new PM5({
  onMessage(m) { if (m.type === 'status') last = m; recorder.push(m, Date.now()); },
  onState(s) {
    link = s;
    if (s === 'disconnected') recorder.finish();
    if (s === 'connected') setTimeout(() => sync(), 1200);   // by then the monitor has said which machine it's on
    wake(); render();
  },
});
$('connect').onclick = async () => {
  say('');
  try { await pm5.connect(); }
  catch (e) { if (e.name !== 'NotFoundError') say(e.message || 'Couldn’t connect.'); }   // NotFoundError: the picker was closed
};
$('disconnect').onclick = () => pm5.disconnect();
$('finish').onclick = () => recorder.finish();

// ── workouts already in the monitor ────────────────────────────────────────
let reading = '', note = '';
// The monitor stamps a workout once, to the minute; accept either end of the live recording.
const sameRow = (live, stored) => [live.start, live.start + live.seconds * 1000].some(t => Math.abs(t - stored.start - stored.seconds * 1000) < 5 * 60000) && Math.abs(live.distance - stored.distance) <= 2;
async function sync(older = false) {
  if (reading || recorder.recording || link !== 'connected') return;
  const mine = workouts.filter(w => w.stored && w.monitor === pm5.serial), first = !mine.length, have = new Set(mine.map(w => w.id));
  reading = 'Reading workouts from the monitor…'; note = ''; say(''); render();
  try {
    const found = await readLog({
      params: await pm5.logParams(), read: (a, n) => pm5.logMemory(a, n), known: id => have.has(id),
      stopAtKnown: !older, max: older ? mine.length + 10 : first ? 10 : 50,
      onProgress: n => { reading = `Reading workouts from the monitor… ${n}`; live(); },
    });
    let added = 0, odd = 0;
    const machine = recorder.live.machine, trusted = read(LS_ERG).storedOk === true;
    for (const r of found) {
      if (have.has(r.id)) continue;
      const w = parseRecord(r, machine);
      if (!w) { odd++; continue; }
      w.monitor = pm5.serial;
      w.hidden = workouts.some(x => !x.stored && sameRow(x, w));   // recorded live already, in more detail
      // Until you've checked one against the monitor and sent it yourself, nothing stored is posted for you. Nor is history.
      w.auto = !w.hidden && trusted && !first && !older && $('auto').checked && w.time >= MIN_AUTO;
      await save(w); workouts.push(w);
      if (!w.hidden) added++;
      if (w.auto && canUpload()) upload(w);
    }
    workouts.sort((a, b) => b.start - a.start);
    note = [added ? `${added} new workout${added > 1 ? 's' : ''} from the monitor.` : older ? 'No older workouts found.' : 'No new workouts on the monitor.', odd && `${odd} couldn’t be read.`].filter(Boolean).join(' ');
  } catch (e) { say(e.message || 'Couldn’t read the monitor’s memory.'); }
  reading = ''; render();
}
$('sync').onclick = () => sync();
$('older').onclick = () => sync(true);
$('dump').onclick = () => saveFile(`pm5-memory-${Date.now()}.json`, JSON.stringify({ firmware: pm5.firmware, machine: recorder.live.machine, error: $('message').textContent, note, trace: pm5.trace }), 'application/json');

// Phones stop Bluetooth pages when the screen locks, so keep it on.
let lock = null;
async function wake() {
  const want = link === 'connected' || link === 'reconnecting';
  try {
    if (want && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; }
    else if (!want && lock) await lock.release();
  } catch { /* not supported or refused */ }
}
document.addEventListener('visibilitychange', wake);
addEventListener('beforeunload', e => { if (recorder.recording) e.preventDefault(); });

setInterval(() => {
  recorder.tick(Date.now());
  if (link === 'disconnected') return;
  if (recorder.recording && ++ticks % 5 === 0) save({ id: LIVE, rec: recorder.rec }).catch(() => {});
  live();
}, 1000);

// ── screen ─────────────────────────────────────────────────────────────────
function live() {
  const L = recorder.live, r = recorder.rec, kind = machineKind(L.machine), bike = kind === 'bike';
  const put = (id, v) => { $(id).textContent = v; };
  put('pace', pace(L.pace, kind)); put('paceUnit', bike ? '/1000m' : '/500m'); put('spmUnit', bike ? 'rpm' : 'spm');
  put('time', clock(last.elapsed)); put('distance', Math.round(last.distance).toLocaleString('en-US'));
  put('spm', L.spm || '–'); put('watts', L.watts || '–'); put('hr', L.hr || '–'); put('cal', L.calories || '–');
  put('hint', reading || (link === 'reconnecting' ? 'Lost the monitor. Keep rowing, reconnecting…' : !r ? `${note} If you row while this is open, it records live.`.trim() : r.endedAt ? 'Saving…' : 'Recording. Keep this screen open.'));
  $('numbers').hidden = !r;
  $('sync').hidden = $('older').hidden = !!r; $('sync').disabled = $('older').disabled = !!reading || link !== 'connected';
  $('dump').hidden = !!r || !!reading || !pm5.trace.length;
  $('finish').hidden = !r;
}
function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; }
const download = w => saveFile(`${w.id}.fit`, toFit(w), 'application/octet-stream');
function saveFile(name, data, type) {
  const a = el('a', { href: URL.createObjectURL(new Blob([data], { type })), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function item(w) {
  const s = w.strava || {};
  const when = new Date(w.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const facts = [clock(w.time), `${Math.round(w.distance).toLocaleString('en-US')} m`, w.avgHr && `${w.avgHr} bpm`].filter(Boolean).join(' · ');
  return el('li', {},
    el('strong', { textContent: title(w) }),
    el('span', { className: 'dim', textContent: `${when} · ${facts}` }),
    el('span', { className: 'dim', textContent: describe(w) }),
    w.complete ? null : el('span', { className: 'dim', textContent: 'Saved without the monitor’s final summary, so totals may be slightly off.' }),
    w.stored ? el('span', { className: 'dim', textContent: w.estimated ? 'From the monitor’s memory. Distance is estimated from calories.' : 'From the monitor’s memory: averages per split, not every stroke.' }) : null,
    s.state === 'failed' ? el('span', { className: 'bad', textContent: s.error }) : null,
    el('div', { className: 'row' },
      s.state === 'done' ? el('a', { className: 'btn', href: `https://www.strava.com/activities/${encodeURIComponent(s.activity)}`, target: '_blank', rel: 'noopener', textContent: 'View on Strava' })
        : s.state === 'sending' ? el('button', { disabled: true, textContent: 'Uploading…' })
        : canUpload() ? el('button', { className: 'primary', textContent: s.state === 'failed' ? 'Try again' : 'Upload to Strava', onclick: () => upload(w) }) : null,
      el('button', { textContent: 'Download FIT', onclick: () => download(w) }),
      s.state === 'sending' ? null : el('button', { textContent: 'Delete', onclick: async () => {
        if (!confirm(`Delete “${title(w)}” from this device?${s.state === 'done' ? ' It stays on Strava.' : ' It hasn’t been uploaded to Strava.'}`)) return;
        // A stored workout is still in the monitor, so remember not to bring it back.
        if (w.stored) { Object.assign(w, { hidden: true, auto: false, samples: [], laps: [] }); await save(w); }
        else { await drop(w.id); workouts = workouts.filter(x => x !== w); }
        render();
      } })));
}
function render() {
  const has = !!navigator.bluetooth, off = link === 'disconnected';
  $('unsupported').hidden = has; $('connectBox').hidden = !has || !off && link !== 'connecting'; $('connect').disabled = link === 'connecting';
  $('connect').textContent = link === 'connecting' ? 'Connecting…' : 'Connect to PM5';
  $('live').hidden = off || link === 'connecting';
  $('state').textContent = { disconnected: 'Not connected', connecting: 'Connecting…', reconnecting: 'Reconnecting…', connected: `Connected${pm5.serial ? ` to ${pm5.serial}` : ''}` }[link];
  live();
  const ok = canUpload();
  $('stravaText').textContent = strava.error || (strava.connected === null ? 'Checking…' : ok ? `Connected${strava.name ? ` as ${strava.name}` : ''}` : strava.connected ? 'Connected for reading only. Allow uploads to send workouts.' : 'Not connected');
  $('stravaConnect').hidden = strava.connected === null || ok;
  $('stravaConnect').textContent = strava.connected ? 'Allow uploads' : 'Connect with Strava';
  $('empty').hidden = visible().length > 0;
  $('list').replaceChildren(...visible().map(item));
}

$('auto').checked = read(LS_ERG).auto !== false;
$('auto').onchange = () => patch(LS_ERG, { auto: $('auto').checked });
signInResult();
try {
  const all = await store('readonly', s => s.getAll()), lost = all.find(w => w.id === LIVE);
  workouts = all.filter(w => w.id !== LIVE).sort((a, b) => b.start - a.start);
  workouts.forEach(w => { if (w.strava?.state === 'sending') w.strava = { ...w.strava, state: 'failed', error: 'The upload was interrupted.' }; });
  if (lost) {
    // Already saved if the page died between the two writes.
    if (workouts.some(w => w.start === lost.rec.start)) await drop(LIVE);
    else new Recorder(finished, lost.rec).finish();
  }
} catch { say('This browser isn’t letting the page save workouts (private mode?).'); }
render();
checkStrava();
