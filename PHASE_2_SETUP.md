# ShadowQuest Phase 2: Supabase Sync Setup

## 1. Create Supabase project

Go to Supabase, create a new project, and wait for it to finish setting up.

## 2. Create the cloud save table

Open:

`Supabase Dashboard -> SQL Editor -> New query`

Paste everything from:

`supabase/schema.sql`

Then click **Run**.

## 3. Get your keys

Open:

`Project Settings -> API`

Copy:

- Project URL
- anon public key

## 4. Create your local `.env` file

Copy `.env.example` and rename the copy to `.env`.

Fill it like this:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-public-key
```

## 5. Install and run

```bash
npm install
npm run dev
```

## 6. Test laptop + phone sync

1. Sign up in the app.
2. Complete one quest on laptop.
3. Open the app on phone using the same URL or deployed link.
4. Login with the same account.
5. Your XP/progress should load.

## Notes

- This phase stores the whole game state as JSON in the `user_states` table.
- Row Level Security is enabled, so each user can only access their own data.
- Local browser save still works as backup.
