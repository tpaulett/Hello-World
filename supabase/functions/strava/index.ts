// Supabase Edge Function entry point. Secrets (set with `supabase secrets set`, never in the repo):
//   STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, APP_URL, optional STRAVA_ALLOWED_ATHLETES
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createHandler } from './handler.js';

const url = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

async function rpc(fn: string, args: Record<string, unknown>) {
  const res = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`database ${fn}: ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

Deno.serve(createHandler({
  env: {
    STRAVA_CLIENT_ID: Deno.env.get('STRAVA_CLIENT_ID'),
    STRAVA_CLIENT_SECRET: Deno.env.get('STRAVA_CLIENT_SECRET'),
    STRAVA_ALLOWED_ATHLETES: Deno.env.get('STRAVA_ALLOWED_ATHLETES'),
    APP_URL: Deno.env.get('APP_URL'),
    CALLBACK_URL: `${url}/functions/v1/strava/callback`,
  },
  rpc,
}));
