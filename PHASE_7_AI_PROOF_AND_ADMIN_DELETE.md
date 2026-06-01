# ShadowQuest Phase 7: Strict AI Photo Proof + Admin User Delete

## What changed

- Normal users cannot tick/complete Daily Quests manually anymore.
- Normal users cannot clear Boss Quests manually anymore.
- Every normal-user completion must go through **Verify Photo**.
- AI vision checks whether the image actually matches the quest.
- Admin can still manually complete/undo/remove quests.
- Admin can edit/remove Boss Quests.
- Admin can delete normal users from the Admin Panel.

---

## 1) Run the admin delete SQL

Open Supabase:

```txt
SQL Editor -> New Query
```

Run:

```txt
supabase/schema-admin-delete-user.sql
```

This creates the secure `admin_delete_user` RPC.

---

## 2) Deploy the AI vision Edge Function

Install Supabase CLI if you do not have it:

```bash
npm install -g supabase
```

Login:

```bash
supabase login
```

Link your project:

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

Your project ref is the first part of your Supabase URL:

```txt
https://YOUR_PROJECT_REF.supabase.co
```

Set your OpenAI API key as a Supabase secret:

```bash
supabase secrets set OPENAI_API_KEY=your_openai_api_key
```

Optional model override:

```bash
supabase secrets set OPENAI_VISION_MODEL=gpt-4.1-mini
```

Deploy:

```bash
supabase functions deploy verify-photo-proof
```

---

## 3) Keep these app env variables

In Vercel, keep:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_or_anon_key
```

Optional, only for emergency local testing without AI:

```env
VITE_PHOTO_PROOF_MODE=local
```

Do **not** add your OpenAI key to Vercel React env. Keep it only inside Supabase Edge Function secrets.

---

## 4) Deploy frontend update

```bash
git add .
git commit -m "Add strict AI photo proof and admin user delete"
git push
```

Vercel redeploys automatically.

---

## 5) Test

Normal user:

- Open Daily Quests.
- There should be no tick button.
- Upload a photo through **Verify Photo**.
- Quest completes only if AI accepts it.

Admin:

- Admin still sees manual controls.
- Admin Panel has **Delete User**.
