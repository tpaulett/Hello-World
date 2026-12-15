# Calorie Tracker (iOS / Android, Expo)

A food diary with three fast ways to log food:

1. **Search by name.** USDA FoodData Central covers generic foods like "banana" or "chicken breast". Open Food Facts covers branded products like Cheerios.
2. **Scan a barcode.** The phone camera reads the barcode and the app looks the product up in Open Food Facts.
3. **Photograph a nutrition label.** The phone reads the text on-device with Google ML Kit, and the app fills in calories, protein, carbs, fat, fiber, sugar and sodium. You review the numbers before saving.

4. **Apple Health.** The app reads the active calories you burn (workouts and steps) and adds them to your daily budget: Goal − Food + Exercise = Remaining. It also shows resting calories.
5. **TDEE calculator.** Uses the Mifflin-St Jeor equation, your activity level and a target weekly rate to set calorie and macro goals. It can fill in weight, height, age and sex from Apple Health, and shows your measured average burn over the last 14 days.

It also has a daily diary (Breakfast, Lunch, Dinner, Snacks), goals for calories and macros, a recent-foods list, Quick add, and day-by-day navigation. All data is stored on the device.

## Web app (works on iPhone with no Apple account)

The same code builds as a web app. Open it in Safari, then tap Share → **Add to Home Screen** and it opens full-screen like a regular app.

| Feature | Web app | Native iPhone app |
|---|---|---|
| Search, barcode scan, diary, goals, TDEE | ✅ | ✅ |
| Label photo reading | ✅ Tesseract.js in the browser (first scan downloads ~4 MB) | ✅ Google ML Kit on-device |
| Calories burned | Enter manually (tap **Exercise ✎**, copy the Move number from the Fitness app) | ✅ Read automatically from Apple Health |
| Where data lives | In the browser on that device. Use Goals → **Backup** now and then | On the device |

```bash
npm run build:web        # outputs static files to dist/
npx expo start --web     # local development
```

**Live:** https://calorie-tracker-kappa-nine.vercel.app (Vercel project `calorie-tracker`). Redeploy from `calorie-app/` with `npx vercel deploy --prod`.

Any static host works. `vercel.json` is set up for Vercel: set the project's Root Directory to `calorie-app`, and add `EXPO_PUBLIC_USDA_API_KEY` as an environment variable.

Notes:
- Use the same home-screen icon every time. iPhone keeps home-screen web app data separate from Safari tabs.
- Browsers can't read Apple Health. That's the only feature that needs the native app (and the $99 Apple account).

## Project layout

```
src/app/(tabs)/index.tsx   Diary (today's totals, meals)
src/app/(tabs)/goals.tsx   Daily goals, Apple Health toggle
src/app/tdee.tsx           TDEE calculator
src/app/add.tsx            Search + recent foods + scan buttons
src/app/barcode.tsx        Barcode scanner (expo-camera)
src/app/label.tsx          Label photo -> OCR -> parse
src/app/confirm.tsx        Review/edit servings and nutrients, then save
src/lib/foodApi.ts         USDA + Open Food Facts clients
src/lib/labelParser.ts     OCR text -> nutrients (unit tested)
src/lib/ocr.ts             ML Kit text recognition wrapper (native)
src/lib/ocr.web.ts         Tesseract.js text recognition (web)
src/lib/health.ts          Apple Health: calories burned, profile (native; health.web.ts is a stub)
src/lib/dialog.ts          Alerts/prompts that also work in the browser
src/lib/tdee.ts            BMR/TDEE/macro math (unit tested)
src/lib/store.tsx          Diary state, saved with AsyncStorage
```

## Run it

```bash
npm install
cp .env.example .env    # add a free USDA key: https://fdc.nal.usda.gov/api-key-signup
npm test                # label parser + TDEE tests
npm run typecheck
```

Label scanning uses a native module, so **Expo Go can't run the full app**. Build a development client once, then iterate with hot reload:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform ios   # installs on your registered iPhone
npx expo start --dev-client
```

## Install on your own iPhone (no App Store)

Apple Health and label scanning need a real native build, so a web app saved to the home screen can't do them. You have two options:

**Option A: Apple Developer account ($99/yr), no Mac needed (recommended)**

```bash
npx eas-cli@latest login
npx eas-cli@latest device:create            # open the link on your iPhone to register it
npx eas-cli@latest build --profile preview --platform ios
```

When the build finishes (~20 min), open the install link or QR code on your iPhone. If iOS asks, turn on Settings → Privacy & Security → Developer Mode. The app keeps working for a year; rebuilding renews it. TestFlight is another option on this account (no App Store review for your own testing, builds last 90 days).

**Option B: Free Apple ID + a Mac with Xcode**

Plug in the iPhone, then run `npx expo run:ios --device`. Choose your Apple ID ("Personal Team") under Signing in Xcode if asked. Free signing expires after **7 days**, so you have to rebuild from the Mac each week.

For day-to-day development, install a dev client once (`--profile development` instead of `preview`) and run `npx expo start --dev-client`. Code changes then reload instantly without rebuilding.

## Getting it on the App Store

| Step | What | Cost / time |
|---|---|---|
| 1 | Enroll in the [Apple Developer Program](https://developer.apple.com/programs/) | $99/year, 1–2 days to approve |
| 2 | Create an [Expo](https://expo.dev) account (EAS builds in the cloud, so no Mac is required) | Free tier is enough to start |
| 3 | Set a unique `ios.bundleIdentifier` in `app.json` (replace `com.yourname...`) | – |
| 4 | Replace `assets/icon.png` (1024×1024, no transparency) and the splash screen | Design time |
| 5 | `npx eas-cli@latest build --platform ios --profile production` (EAS creates certificates and profiles for you) | ~15–30 min per build |
| 6 | `npx eas-cli@latest submit --platform ios` uploads the build to App Store Connect / TestFlight | – |
| 7 | Test on TestFlight with friends (up to 10,000 testers) | 1–2 weeks recommended |
| 8 | In App Store Connect, add screenshots (6.9" iPhone), a description, keywords, support URL, **privacy policy URL**, App Privacy answers, and age rating | A few hours |
| 9 | Submit for review | Usually 1–3 days |

### Review items specific to this app
- **Privacy policy** (required). State that diary data stays on the device, and that search terms and barcodes are sent to USDA and Open Food Facts.
- **Health disclaimer.** Add a line in the app and the description saying it isn't medical advice. Apple pays close attention to health apps.
- **Camera permission text** is already in `app.json`. Apple rejects vague permission text.
- **Open Food Facts data is ODbL licensed.** Credit "Data from Open Food Facts" in the app (a Settings or About screen).
- **Guideline 4.2, minimum functionality.** The barcode and label features help here. HealthKit sync would help more.

## What a full production version still needs

- **Accounts and cloud sync** (Supabase or Firebase), so data survives a phone change and works on more than one device. Right now everything is local.
- **A small backend proxy** for the USDA key and for caching and rate limiting. Shipping one shared key inside the app works but can be abused.
- **Better label reading.** Regex on OCR text works for clean, single-column labels. For curved packages, glare or two-column layouts, send the photo to a vision AI model through your backend (around $0.01 per scan) and keep the review screen.
- **Your own food database.** Save user-created foods and favorites, and let users submit corrections.
- **Apple HealthKit.** Write dietary energy, and optionally read steps and workouts to adjust calories.
- **Progress over time:** weight log, charts, streaks, reminders (expo-notifications).
- **Recipes and meals**, copying yesterday's meals, and editing serving size in grams.
- **Monetization** if wanted: StoreKit subscriptions through RevenueCat. Apple requires in-app purchase for digital features.
- **Crash reporting** (Sentry) and analytics.
