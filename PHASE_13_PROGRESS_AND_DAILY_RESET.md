# Phase 13 — Progress Graphs + Finish Day Reset Fix

## What changed

### Normal user mode
- Added a new **Progress** page in the sidebar.
- Added day/week/month/year progress graphs.
- Dashboard now shows a weekly progress snapshot.
- `Finish Day` now saves a daily progress record.
- `Finish Day` now resets daily/main missions immediately after finishing.
- Daily quests selected as **Show daily** stay in the daily list after reset.
- Shuffle pool quests remain in the shuffle pool; the random challenge still rotates by day.
- Streak counts only once per calendar day, so clicking Finish Day multiple times will not farm streaks.

### Admin panel
- Added progress graphs for selected users.
- Admin can view each user’s tracked days, XP history, completion %, perfect days, and best day.
- Admin proof review remains unchanged.

## Important behavior

When a normal user clicks **Finish Day**:

1. Current progress is saved into `dayHistory`.
2. XP, completion %, perfect day, and boss clears for that date are recorded.
3. All main/daily quest cards reset to incomplete.
4. Photo proof is cleared so the user must upload a fresh proof next run.
5. Streak increases only once per real date.

## Deployment

```bash
git add .
git commit -m "Add progress graphs and daily reset fix"
git push
```

No new Supabase SQL is required. Progress history is stored inside the existing `user_states.state` JSON save.
