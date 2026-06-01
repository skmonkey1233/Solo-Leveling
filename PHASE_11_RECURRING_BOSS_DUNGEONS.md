# Phase 11: Recurring Boss Dungeons

Boss quests are no longer one-time only.

## New behavior

- Boss quests can be set to **Repeat weekly** or **One-time/manual reset**.
- Weekly boss quests automatically reopen in the next calendar week.
- When a weekly boss reopens, the old proof is moved into **Previous clears**.
- Users can complete the same boss again next week and earn XP again.
- Admin can use **Reset Run** to manually reopen any boss quest.
- Admin can edit the repeat mode when adding or editing a boss quest.

## Recommended boss flow

- Daily/Main Mission = daily discipline board.
- Boss Dungeon = bigger weekly missions.
- Photo proof is still required for normal users.
- Admin can review current proof and previous proof history.

## Deploy

```bash
git add .
git commit -m "Add recurring weekly boss dungeons"
git push
```

Vercel should redeploy automatically.
