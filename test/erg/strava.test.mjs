import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../../supabase/functions/strava/handler.js';

const KEY = 'a'.repeat(64);
function setup(reply, acct = { athlete_id: 7, first_name: 'T', access_token: 'tok', refresh_token: 'r', expires_at: 9e9 }) {
  const calls = [], states = {};
  const rpc = async (fn, a) => {
    if (fn === 'strava_state_put') states[a.p_state] = a.p_key_hash;
    if (fn === 'strava_state_take') { const h = states[a.p_state]; delete states[a.p_state]; return h || null; }
    if (fn === 'strava_account') return acct;
    return null;
  };
  const h = createHandler({ env: { STRAVA_CLIENT_ID: '1', STRAVA_CLIENT_SECRET: 's', APP_URL: 'https://app.test/', CALLBACK_URL: 'https://fn.test/callback' }, rpc, fetch: async (u, o) => { calls.push([u, o]); return reply(u, o); } });
  const go = (path, method = 'GET', body) => h(new Request(`https://fn.test/strava/${path}`, { method, body, headers: { Authorization: `Bearer ${KEY}` } }));
  return { go, calls };
}
const form = (over = {}) => { const f = new FormData(); for (const [k, v] of Object.entries({ file: new Blob(['x']), machine: 'row', external_id: 'pm5-1', name: 'N', ...over })) f.set(k, v); return f; };
const J = (b, s = 200) => new Response(JSON.stringify(b), { status: s });

test('upload forwards the file as an indoor row and returns the upload id', async () => {
  const { go, calls } = setup(() => J({ id: 5, id_str: '5', error: null, activity_id: null }, 201));
  assert.deepEqual(await (await go('upload', 'POST', form())).json(), { state: 'processing', id: '5' });
  const [u, o] = calls[0];
  assert.equal(u, 'https://www.strava.com/api/v3/uploads'); assert.equal(o.headers.Authorization, 'Bearer tok');
  assert.deepEqual(['data_type', 'sport_type', 'trainer', 'external_id', 'name'].map(k => o.body.get(k)), ['fit', 'Rowing', '1', 'pm5-1', 'N']);
});
test('polling: done, duplicate, failure, missing permission', async () => {
  const poll = async (b, s) => { const r = await setup(() => J(b, s)).go('upload?id=5'); return [r.status, await r.json()]; };
  assert.deepEqual(await poll({ activity_id: 99, error: null }), [200, { state: 'done', activity: '99' }]);
  assert.deepEqual(await poll({ activity_id: null, error: "a.fit duplicate of <a href='/activities/21'>x</a>" }), [200, { state: 'done', activity: '21', duplicate: true }]);
  assert.deepEqual(await poll({ activity_id: null, error: 'Bad <b>file</b>' }), [200, { state: 'failed', error: 'Bad file' }]);
  const [s, b] = await poll({ message: 'Authorization Error' }, 401); assert.equal(s, 403); assert.equal(b.needs_write, true);
});
test('bad input never reaches Strava; neither does a browser that isn’t connected', async () => {
  const { go, calls } = setup(() => J({}));
  for (const o of [{ machine: 'x' }, { external_id: '../a' }, { file: 'text' }, { file: new Blob([new Uint8Array(2_000_001)]) }]) assert.ok((await go('upload', 'POST', form(o))).status >= 400);
  assert.equal((await go('upload?id=1/../2')).status, 400);
  assert.equal((await setup(() => J({}), null).go('upload', 'POST', form())).status, 401);
  assert.equal(calls.length, 0);
});
test('sign-in: erg asks for write and returns to /erg/, hiking is unchanged', async () => {
  for (const [path, write, home] of [['start?app=erg', true, 'https://app.test/erg/'], ['start', false, 'https://app.test/']]) {
    const { go } = setup(() => J({ access_token: 'a', refresh_token: 'b', expires_at: 1, athlete: { id: 7 } }));
    const q = new URL((await (await go(path, 'POST')).json()).url).searchParams;
    assert.equal(q.get('scope'), `read,activity:read_all${write ? ',activity:write' : ''}`);
    const ok = await go(`callback?state=${q.get('state')}&code=c&scope=${q.get('scope')}`);
    assert.equal(ok.headers.get('location'), `${home}#strava=connected`);
    const replay = await go(`callback?state=${q.get('state')}&code=c&scope=read`);
    assert.equal(replay.headers.get('location'), `${home}#strava=expired`);
  }
  const { go } = setup(() => J({}));
  const st = new URL((await (await go('start?app=erg', 'POST')).json()).url).searchParams.get('state');
  assert.match((await go(`callback?state=${st}&code=c&scope=read,activity:read_all`)).headers.get('location'), /erg\/#strava=noscope/);
});
