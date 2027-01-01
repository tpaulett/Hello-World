// Runs the page in Chromium with a simulated PM5 and a stubbed server: node test/erg/browser.cjs [screenshot folder]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const shots = process.argv[2], root = path.join(__dirname, '../../hiking');
(async () => {
  const { row2k } = await import('./fake-pm5.mjs');
  const srv = http.createServer((q, s) => {
    const p = new URL(q.url, 'http://x').pathname, f = path.join(root, p.endsWith('/') ? p + 'index.html' : p);
    if (!fs.existsSync(f)) return s.writeHead(404).end();
    s.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html' }[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${srv.address().port}/erg/`;
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    const ch = new EventTarget(); ch.startNotifications = async () => {}; ch.readValue = async () => new TextEncoder().encode('430501610\0');
    const dev = new EventTarget(), svc = { getCharacteristic: async () => ch };
    dev.gatt = { connected: false, down: false, async connect() { if (this.down) throw new Error('away'); this.connected = true; return { getPrimaryService: async () => svc }; }, disconnect() { this.connected = false; dev.dispatchEvent(new Event('gattserverdisconnected')); } };
    Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => dev } });
    window.erg = { dev, emit: list => list.forEach(b => { ch.value = new DataView(Uint8Array.from(b).buffer); ch.dispatchEvent(new Event('characteristicvaluechanged')); }) };
  });
  const posts = []; let polls = 0;
  await ctx.route('**/functions/v1/strava/**', r => {
    const u = new URL(r.request().url()), route = u.pathname.split('/').pop(), ok = b => r.fulfill({ json: b, headers: { 'Access-Control-Allow-Origin': '*' } });
    if (route === 'status') return ok({ connected: true, name: 'Tom', athlete: 7 });
    if (r.request().method() === 'POST') { posts.push(r.request().postDataBuffer().toString('latin1')); return ok({ state: 'processing', id: '5' }); }
    return ok(++polls < 2 ? { state: 'processing', id: '5' } : { state: 'done', activity: '12345' });
  });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text())); page.on('dialog', d => d.accept());
  await page.clock.install({ time: new Date('2027-01-01T12:00:00') });
  const shot = n => shots && page.screenshot({ path: `${shots}/${n}.png`, fullPage: true });
  const events = row2k().map(([t, v]) => [t, [...new Uint8Array(v.buffer)]]);
  let at = 0;
  const play = async (from, to) => {
    const by = new Map(); at = from;
    for (const [t, b] of events) if (t >= from && t < to) { const k = Math.ceil(t / 1000) * 1000; by.set(k, [...(by.get(k) || []), b]); }
    for (const [k, list] of by) { if (k > at) await page.clock.runFor(k - at); at = Math.max(at, k); await page.evaluate(l => erg.emit(l), list); }
  };
  await page.goto(base);
  await page.getByText('Connected for reading only').waitFor(); await shot('1-start');
  await page.goto(base + '#strava=connected'); await page.reload();
  await page.getByText('Connected as Tom').waitFor();

  await page.click('#connect'); await page.getByText('Connected to 430501610').waitFor();
  await play(0, 150000); await page.clock.runFor(1000);
  assert.match(await page.textContent('#hint'), /Recording/); assert.equal(await page.textContent('#pace'), '2:05'); await shot('2-rowing');
  // the link drops for 20 s and comes back by itself
  await page.evaluate(() => { erg.dev.gatt.down = true; erg.dev.gatt.disconnect(); });
  await page.getByText('reconnecting…').first().waitFor();
  await page.evaluate(() => { erg.dev.gatt.down = false; });
  for (let i = 0; i < 20; i++) await page.clock.runFor(1000);
  await page.locator('#state', { hasText: 'Connected to' }).waitFor();
  await play(171000, 504000);
  for (let i = 0; i < 12; i++) { await page.clock.runFor(1000); await page.waitForTimeout(20); }
  await page.getByRole('link', { name: 'View on Strava' }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'View on Strava' }).getAttribute('href'), 'https://www.strava.com/activities/12345');
  assert.equal(posts.length, 1); assert.match(posts[0], /2,000 m Row/); assert.match(posts[0], /\.FIT/); await shot('3-done');

  // the page dies mid-row: what was rowed so far is there next time
  await play(0, 90000); await page.waitForTimeout(100); await page.reload();
  await page.getByText('without the monitor’s final summary').waitFor();
  assert.equal(await page.locator('#list li').count(), 2);
  await page.reload(); await page.locator('#list li').nth(1).waitFor(); assert.equal(await page.locator('#list li').count(), 2);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download FIT' }).first().click()]);
  assert.match(dl.suggestedFilename(), /^pm5-\d+\.fit$/);
  assert.deepEqual(errors, []);
  const plain = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await plain.addInitScript(() => Object.defineProperty(navigator, 'bluetooth', { value: undefined }));
  await plain.route('**/functions/v1/**', r => r.abort()); await plain.goto(base);
  await plain.getByText('can’t use Bluetooth').waitFor(); assert.equal(await plain.isVisible('#connect'), false);
  await browser.close(); srv.close(); console.log('browser checks passed');
})().catch(e => { console.error(e); process.exit(1); });
