// Strava bridge: holds the app secret and the user's tokens; returns activities for review.
// Pure (no Deno APIs) so it can be tested in Node. env, rpc and fetch are injected.
const API = 'https://www.strava.com/api/v3';
const OAUTH = 'https://www.strava.com/oauth';
export const FOOT_SPORTS = ['Hike', 'Walk', 'Run', 'TrailRun', 'Snowshoe'];

export function createHandler({ env, rpc, fetch: http = fetch, now = () => Math.floor(Date.now() / 1000) }) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS' };
  const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  // Always redirect to the configured app, never to a caller-supplied address.
  const back = result => new Response(null, { status: 302, headers: { Location: `${env.APP_URL}#strava=${result}` } });
  const sha256 = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), b => b.toString(16).padStart(2, '0')).join('');
  const random = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');

  async function keyHash(req) {
    const m = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization') || '');
    return m ? sha256(m[1]) : null;
  }
  const form = (url, data) => http(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() });

  async function accessToken(acct) {
    if (acct.expires_at - now() > 120) return acct.access_token;
    const res = await form(`${OAUTH}/token`, { client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, grant_type: 'refresh_token', refresh_token: acct.refresh_token });
    if (res.status === 400 || res.status === 401) { await rpc('strava_unlink', { p_athlete: acct.athlete_id }); return null; }  // access was revoked
    if (!res.ok) throw new Error('refresh');
    const t = await res.json();
    await rpc('strava_tokens', { p_athlete: acct.athlete_id, p_access: t.access_token, p_refresh: t.refresh_token, p_expires: t.expires_at });
    return t.access_token;
  }

  async function vault(req, athlete) {
    try {
      if (req.method === 'GET') return json(200, (await rpc('strava_vault_get', { p_athlete: athlete })) || { version: 0, doc: null });
      if (req.method === 'DELETE') { await rpc('strava_vault_delete', { p_athlete: athlete }); return json(200, { ok: true }); }
      if (req.method !== 'PUT') return json(404, { error: 'Unknown request.' });
      const text = await req.text();
      if (text.length > 8_000_000) return json(413, { error: 'Too much data for the cloud copy. Import without route maps to shrink it.' });
      let body; try { body = JSON.parse(text); } catch { body = null; }
      if (!body || typeof body.doc !== 'object' || !body.doc || Array.isArray(body.doc) || !Number.isInteger(body.base) || body.base < 0) return json(400, { error: 'Bad request.' });
      const version = await rpc('strava_vault_put', { p_athlete: athlete, p_doc: body.doc, p_base: body.base });
      return version ? json(200, { version }) : json(409, { error: 'Changed elsewhere.' });
    } catch (e) {
      console.error('vault error:', e && e.message);
      return json(503, { error: 'Cloud save isn’t set up on the server yet.' });   // usually the database step is missing
    }
  }

  async function activities(token, after, before) {
    const list = [], ids = [];
    let complete = false;
    for (let page = 1; page <= 15; page++) {
      const q = new URLSearchParams({ per_page: '200', page: String(page) });
      if (after) q.set('after', String(after));
      if (before) q.set('before', String(before));
      const res = await http(`${API}/athlete/activities?${q}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 429) return { status: 429, body: { error: 'Strava’s rate limit was reached. Try again in 15 minutes.' } };
      if (!res.ok) return { status: 502, body: { error: `Strava returned an error (${res.status}).` } };
      const rows = await res.json();
      for (const a of rows) {
        ids.push(a.id);
        const type = a.sport_type || a.type;
        if (!FOOT_SPORTS.includes(type)) continue;
        list.push({
          id: a.id, name: String(a.name || '').slice(0, 200), type,
          date: String(a.start_date_local || a.start_date || '').slice(0, 10),
          distance_m: a.distance || 0, moving_s: a.moving_time || 0, elev_m: a.total_elevation_gain || 0,
          start: Array.isArray(a.start_latlng) && a.start_latlng.length === 2 ? a.start_latlng : null,
          polyline: (a.map && a.map.summary_polyline) || '',
          hr: a.average_heartrate || 0, hr_max: a.max_heartrate || 0,
        });
      }
      if (rows.length < 200) { complete = true; break; }
    }
    return { status: 200, body: { activities: list, ids, complete } };
  }

  return async function handle(req) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    const route = url.pathname.replace(/\/+$/, '').split('/').pop();
    if (!env.STRAVA_CLIENT_ID || !env.STRAVA_CLIENT_SECRET || !env.APP_URL) return json(503, { error: 'Strava isn’t configured on the server yet.' });
    try {
      if (route === 'callback' && req.method === 'GET') {
        const q = url.searchParams;
        const hash = q.get('state') ? await rpc('strava_state_take', { p_state: q.get('state') }) : null;
        if (!hash) return back('expired');
        if (q.get('error') || !q.get('code')) return back('denied');
        if (!/activity:read/.test(q.get('scope') || '')) return back('noscope');
        const res = await form(`${OAUTH}/token`, { client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, code: q.get('code'), grant_type: 'authorization_code' });
        if (!res.ok) return back('error');
        const t = await res.json();
        const allowed = (env.STRAVA_ALLOWED_ATHLETES || '').split(',').map(s => s.trim()).filter(Boolean);
        if (allowed.length && !allowed.includes(String(t.athlete.id))) return back('notallowed');
        await rpc('strava_link', { p_key_hash: hash, p_athlete: t.athlete.id, p_name: String(t.athlete.firstname || '').slice(0, 80), p_access: t.access_token, p_refresh: t.refresh_token, p_expires: t.expires_at });
        return back('connected');
      }

      const hash = await keyHash(req);
      if (!hash) return json(401, { error: 'Missing or malformed key.' });

      if (route === 'start' && req.method === 'POST') {
        const state = random();
        await rpc('strava_state_put', { p_state: state, p_key_hash: hash });
        const q = new URLSearchParams({ client_id: env.STRAVA_CLIENT_ID, response_type: 'code', redirect_uri: env.CALLBACK_URL, approval_prompt: 'auto', scope: 'read,activity:read_all', state });
        return json(200, { url: `${OAUTH}/authorize?${q}` });
      }

      const acct = await rpc('strava_account', { p_key_hash: hash });
      if (route === 'status' && req.method === 'GET') return json(200, acct ? { connected: true, name: acct.first_name || '', athlete: acct.athlete_id } : { connected: false });
      if (!acct) return json(401, { error: 'Not connected to Strava.', reconnect: true });
      // The private cloud copy. The athlete comes from the verified key, never from the request.
      if (route === 'vault') return vault(req, acct.athlete_id);
      const token = await accessToken(acct);

      if (route === 'disconnect' && req.method === 'POST') {
        if (token) await form(`${OAUTH}/deauthorize`, { access_token: token }).catch(() => {});
        await rpc('strava_unlink', { p_athlete: acct.athlete_id });   // removes tokens and every linked browser
        return json(200, { ok: true });
      }
      if (!token) return json(401, { error: 'Strava access was removed. Connect again.', reconnect: true });
      if (route === 'activities' && req.method === 'GET') {
        const int = k => { const v = Number(url.searchParams.get(k)); return Number.isInteger(v) && v > 0 ? v : null; };
        const r = await activities(token, int('after'), int('before'));
        return json(r.status, r.body);
      }
      return json(404, { error: 'Unknown request.' });
    } catch (e) {
      console.error('strava function error:', e && e.message);   // never log tokens
      return route === 'callback' ? back('error') : json(500, { error: 'Something went wrong talking to Strava.' });
    }
  };
}
