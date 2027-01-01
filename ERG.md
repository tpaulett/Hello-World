# Erg to Strava (`/erg/`)

Records Concept2 PM5 workouts over Web Bluetooth and uploads them to Strava. Static page in `hiking/erg/`;
uploads go through the existing `strava` Supabase function, which holds the Strava login.

- `pm5.js` Bluetooth link and message decoding · `recorder.js` messages → workout · `fit.js` workout → FIT file · `app.js` screen, storage, uploads
- Needs a browser with Web Bluetooth: Chrome/Edge on Android, Mac, Windows; Bluefy on iPhone/iPad.
- Workouts stay in the browser (IndexedDB) until deleted. Pieces under a minute aren't auto-uploaded.
- It records workouts rowed while connected. It does not read older workouts from the monitor's memory.

## Going live
1. Deploy the page (merge) and the function: `supabase functions deploy strava`. No database change.
2. Open `/erg/`, press **Allow uploads** / **Connect with Strava**, and leave both permission boxes ticked.
   Reconnecting from the hiking page afterwards asks for reading only, so uploads may need allowing again.

## Tests
`npm run test:erg`, and `node test/erg/browser.cjs` (needs Playwright). Both use a simulated PM5, not a real one.
