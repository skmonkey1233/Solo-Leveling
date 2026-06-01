# ShadowQuest Phase 4 — Deploy + Phone Install

This phase makes ShadowQuest usable without keeping your laptop running.
After deployment, your phone opens the live HTTPS app and Supabase keeps your data synced.

## What changed in this package

- Added `vercel.json` for Vercel deployment.
- Added `netlify.toml` for Netlify deployment fallback.
- Added `.gitignore` so your `.env` keys are not uploaded.
- Kept Supabase cloud sync from Phase 2.
- Kept PWA manifest, app icons, and service worker from Phase 3.

## Important

PWA install prompts usually require HTTPS. A local phone URL such as `http://192.168.x.x:5173` can open correctly but may not show install properly. Deploying to Vercel/Netlify gives the HTTPS URL needed for proper installation.

## Deploy with Vercel

### 1. Create a GitHub repo

Create a new GitHub repository, for example:

```txt
shadowquest-pwa
```

Then push this project folder:

```bash
git init
git add .
git commit -m "Deploy ShadowQuest PWA"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Import into Vercel

1. Open Vercel.
2. Click **Add New → Project**.
3. Import the GitHub repo.
4. Framework should be detected as **Vite**.
5. Build command: `npm run build`
6. Output directory: `dist`

### 3. Add environment variables in Vercel

Go to:

```txt
Vercel Project → Settings → Environment Variables
```

Add:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_or_anon_key
```

Add these to Production, Preview, and Development if Vercel gives checkboxes.

Then redeploy:

```txt
Vercel Project → Deployments → Redeploy
```

### 4. Update Supabase Auth URL

After Vercel gives your live URL, for example:

```txt
https://shadowquest-pwa.vercel.app
```

Go to Supabase:

```txt
Authentication → URL Configuration
```

Set:

```txt
Site URL = https://your-live-vercel-url.vercel.app
```

Add Redirect URLs:

```txt
https://your-live-vercel-url.vercel.app/**
http://localhost:5173/**
```

The localhost entry lets you still test locally.

## Install on Android

1. Open your deployed Vercel URL in Chrome on Android.
2. Login with your Supabase account.
3. Tap **Install App** inside ShadowQuest.
4. If no popup appears, tap Chrome menu → **Add to Home screen** or **Install app**.

## Install on laptop

Open the deployed Vercel URL in Chrome or Edge. Use the install icon in the address bar, or open Settings inside ShadowQuest and click **Install App**.

## How syncing works now

- Your app is hosted online by Vercel.
- Your login and data are stored in Supabase.
- Laptop and phone both talk to the same Supabase database.
- You no longer need to run `npm run dev` unless you are editing the code.

## Quick test checklist

- [ ] Live Vercel URL opens.
- [ ] Signup/login works.
- [ ] Complete one quest on laptop.
- [ ] Open same account on phone.
- [ ] Quest/XP appears on phone.
- [ ] Install app from Chrome.
- [ ] Open installed icon and verify it opens standalone.
