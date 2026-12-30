# Sync and Strava setup

Both features stay switched off until the app has your Supabase project URL and public key
(`SYNC_DEFAULT` in `hiking/index.html`).

## 1. Supabase
1. Create a project (or pick one). Note the **project ref** (the `xxxx` in `https://xxxx.supabase.co`).
2. Settings → API keys: copy the **Project URL** and the **publishable** (or anon) key. Both are safe to put in the web page.
3. Deploy the database and the function from this folder:

       supabase link --project-ref <ref>
       supabase db push
       supabase functions deploy strava

   Supabase's GitHub integration (Project Settings → Integrations) can do the same on each push to `master`.

## 2. Strava (only for the Strava button)
1. Strava currently requires a paid subscription to use the API.
2. Create an app at https://www.strava.com/settings/api with **Authorization Callback Domain** = `<ref>.supabase.co`.
3. Put its ID and secret into Supabase (never into the repository or a chat):

       supabase secrets set STRAVA_CLIENT_ID=... STRAVA_CLIENT_SECRET=... APP_URL=https://co-hiking-trails.vercel.app/

   Optional: `STRAVA_ALLOWED_ATHLETES=<your athlete id>` so nobody else can connect.
   (The same secrets can be added in the dashboard under Edge Functions → Secrets.)

## What is stored
- `sync_lists`: your shared list, one document per sync code (only a hash of the code).
- `strava_*`: your Strava login tokens. Activity searches are never written to the database.
- `strava_vault`: only if you press **Save to cloud**: your imported activities, trails built from them,
  goals, plan and import settings, readable only by a browser connected to your Strava account.
  Excluded areas are never uploaded. Note that Strava's API policy limits keeping its data beyond 7 days.
  Set up: run `migrations/20261230120000_strava_vault.sql` in the SQL Editor and redeploy the function.
- Saved Strava activities, and trails built from them, stay in your browser and are never synced.
- The app saves an activity only after you confirm it: title, type, date, distance, climb, duration, heart rate,
  Strava activity id and (unless you untick it) a simplified route map and start point.

## A note on Strava's terms
Strava's API Policy (sections 5.5 and 6.2) says API data, and data derived from it, may not be kept
longer than 7 days, and may be shown only to the person it came from. Saving confirmed hikes keeps
derived data longer than that. Strava can revoke API access
for this. Read https://www.strava.com/legal/api_policy before turning it on.
