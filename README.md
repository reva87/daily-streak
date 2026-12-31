# Daily Streak — first working version

## What is included
- Add and edit separate daily tasks.
- Mark each task complete independently.
- Individual task streaks and attendance calendars.
- Overall daily streak increases only when **all active tasks** are completed.
- Daily celebration and a rotating mixed motivation quote after full completion.
- Milestone celebrations at 1, 3, 7, 14, 30, 50, 100 and 365 days.
- Weekly/monthly-ready attendance history, basic statistics, light/dark theme.
- Local offline storage and JSON export/import backup.
- Installable PWA for Android and desktop browsers.

## Run locally
For a quick preview, open `index.html`. Task tracking works, but service-worker offline caching and install prompts require serving the folder over localhost or HTTPS.

If Python is installed:
`python -m http.server 8000`
Then open `http://localhost:8000` in your browser.

## Use on Android and web
1. Upload the contents of this folder to any static HTTPS host (for example GitHub Pages or Netlify).
2. Open the HTTPS address in Chrome on Android.
3. Use Chrome menu → **Install app** or **Add to Home screen**.
4. Open it from the home screen. It runs as an app and caches its files for offline use.

The same PWA works as a website in desktop/mobile browsers. This package is not a native APK; it is an installable offline web app.

## Important data note
Data is saved in the browser's local storage on each device. It does not automatically sync between devices. Use Settings → Export backup to keep a copy, then Import backup on another device.
daily-streak/
│
├── index.html
├── style.css
├── app.js
├── manifest.webmanifest
├── sw.js
└── icon.svg
