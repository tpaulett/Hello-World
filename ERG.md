# Erg to Strava (`/erg/`)

Row with nothing connected, then open the page: it reads the workouts stored in the PM5 over Web Bluetooth and uploads them to Strava. If it's open while you row, it records live in more detail. Static page in `hiking/erg/`;
uploads go through the existing `strava` Supabase function, which holds the Strava login.

- `pm5.js` Bluetooth link and message decoding · `log.js` stored workouts: commands, memory walk, record decoding · `recorder.js` messages → workout · `fit.js` workout → FIT file · `app.js` screen, storage, uploads
- Needs a browser with Web Bluetooth: Chrome/Edge on Android, Mac, Windows; Bluefy on iPhone/iPad.
- Workouts stay in the browser (IndexedDB) until deleted. Pieces under a minute aren't auto-uploaded.

## Stored workouts: not yet checked on a real monitor
- The read commands (0x99, 0x6A) are in Concept2's spec, which says Bluetooth needs no authentication. The record layout isn't
  published; it comes from people who decoded the USB logbook. Records whose splits don't match their totals are refused.
- If a monitor differs, **Save monitor data file** keeps the raw exchange (it includes the serial number), enough to fix the decoder.
- Assumed: the monitor's timestamp is when the workout ended, in the phone's time zone. To check against a real workout.
- The monitor keeps averages per split, so Strava shows steady pace within each split.
- Nothing stored is posted automatically until one stored workout has been uploaded by hand; history never is.

## Going live
1. Deploy the page (merge) and the function: `supabase functions deploy strava`. No database change.
2. Open `/erg/`, press **Allow uploads** / **Connect with Strava**, and leave both permission boxes ticked.
   Reconnecting from the hiking page afterwards asks for reading only, so uploads may need allowing again.

## Tests
`npm run test:erg`, and `node test/erg/browser.cjs` (needs Playwright). Both use a simulated PM5, not a real one.
