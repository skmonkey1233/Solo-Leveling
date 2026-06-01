# ShadowQuest Superuser / Admin Setup

This upgrade adds:

- Admin-only `/admin` page
- Admin can view all registered users
- Admin can edit a user's level, XP, streak, name, title
- Admin can edit the full saved JSON for any user
- Admin can add, edit, and remove Boss Quests
- Normal users can still add custom daily quests, but the trash/delete button is hidden from them
- Admin can remove normal quests

## 1. Update Supabase SQL

Open Supabase:

`SQL Editor -> New Query`

Copy and run:

`supabase/schema-admin.sql`

Before running, replace:

```sql
YOUR_ADMIN_EMAIL_HERE
```

with the exact email you use to log in as admin.

Example:

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'yourmail@gmail.com'
on conflict (user_id) do nothing;
```

Important: the admin email must already have signed up in ShadowQuest at least once.

## 2. Redeploy

After replacing project files:

```bash
git add .
git commit -m "Add superuser admin controls"
git push
```

Vercel will redeploy automatically.

## 3. Login as admin

Log out and log back in with your admin email.

You should see a new sidebar item:

`Admin`

Normal users will not see this page.

## 4. Normal user delete button behavior

Daily quest trash/delete buttons are now only visible to admin.

Normal users can:

- add quests
- complete quests
- sync progress

Normal users cannot:

- delete quests from the UI
- access the admin panel
