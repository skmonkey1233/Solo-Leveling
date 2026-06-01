# ShadowQuest Phase 3: Installable PWA + Offline Mode

Phase 3 turns ShadowQuest into an installable app experience for laptop and phone.

## What changed

- Added install prompt inside the app.
- Added online/offline indicator.
- Added improved web app manifest.
- Added Android-friendly PNG icons.
- Added Apple touch icon support.
- Added a better service worker for offline app shell caching.
- Kept Supabase cloud sync from Phase 2.

## Run locally

```bash
npm install
npm run dev
```

For best PWA testing, use the production build:

```bash
npm run build
npm run preview
```

Then open the preview URL in Chrome/Edge.

## Install on Android

1. Open the app URL in Chrome.
2. Sign in.
3. Open Settings inside ShadowQuest.
4. Tap **Install App**.
5. If the button does not show, use Chrome menu → **Add to Home screen** or **Install app**.

## Install on Windows laptop

1. Open the app URL in Chrome or Edge.
2. Look for the install icon in the address bar.
3. Or open ShadowQuest → Settings → **Install App**.

## Install on iPhone/iPad

1. Open the app URL in Safari.
2. Tap Share.
3. Tap **Add to Home Screen**.

## Important note about local development

PWA install prompts usually work best from:

- `https://` deployed sites
- `localhost`
- Vite preview after running `npm run build`

For phone testing from your laptop, deployment is better than a raw local network IP. The next phase can be deployment using Vercel/Netlify so your phone can install it from a stable HTTPS URL.

## Offline behavior

- The app shell opens offline after the first successful load.
- Your browser local save still works.
- Supabase cloud sync needs internet.
- When internet returns, new changes will sync again after app state changes.
