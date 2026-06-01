# Phase 8: Admin Daily Quest Templates + Character Customization

## Added

- Admin Panel now has **System Daily Quests**.
- Admin can add/edit/remove quest templates.
- Admin can toggle which templates are **Daily**.
- Admin can mark templates as **Main** quests for penalty tracking.
- New users get the admin-selected daily quest list.
- Existing users get the admin-selected list on the next daily reset.
- New normal users see **Character Customization** before entering the app.
- Character setup includes player name, class title, archetype, and avatar.

## Required Supabase SQL

Run this file in Supabase SQL Editor:

```txt
supabase/schema-system-daily-templates.sql
```

## Deploy

```bash
git add .
git commit -m "Add admin daily templates and character customization"
git push
```

After Vercel redeploys, log in as admin and open:

```txt
Admin → System Daily Quests
```

Save templates once, then create a new normal user to test the new-user quest and character flow.
