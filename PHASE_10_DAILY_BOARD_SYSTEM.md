# Phase 10: Daily/Main Mission Board System

This upgrade separates the quest system into clear sources:

## Daily/Main Mission Board
Normal users complete everything from the **Quests** page using photo proof only.

The board is now divided into:

1. **Personal Quests**
   - Starter quests created during signup
   - Custom quests created later by the user
   - These stay every day and are not shuffled away

2. **System Quests**
   - Admin-created fixed daily quests
   - Admin controls these from Admin → System Daily Quests
   - These appear on daily reset, and also get applied once when the user first loads after this update

3. **Random Challenge**
   - Admin marks templates as **Shuffle**
   - The system selects one shuffled quest per day from the admin shuffle pool
   - This is separate from personal quests

4. **Boss Dungeon**
   - Boss quests stay on the Boss page because they are bigger weekly/high-value missions
   - Dashboard shows a Boss Dungeon preview
   - Boss quests also require photo proof for normal users

## Admin Template Controls

Admin can mark each system template as:

- **Daily**: becomes a fixed system quest
- **Shuffle**: goes into the random challenge pool
- **Main**: counts toward penalty tracking

Tip: For a quest, use either **Daily** or **Shuffle**. If Shuffle is enabled, it is treated as a random challenge pool item.

## Deployment

After replacing files:

```bash
git add .
git commit -m "Add grouped daily board and admin shuffle system"
git push
```

Vercel should redeploy automatically.

No new Supabase SQL is required if you already ran the `system_settings` schema from Phase 8. The templates are still stored in the same `daily_quest_templates` setting, with an added `randomPool` field.
