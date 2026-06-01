# Phase 6: Photo Proof Verification

This upgrade adds a photo-proof completion flow for Daily Quests and Boss Quests.

## What changed

- Daily quests now show a **Photo Proof** button.
- Boss quests now show a **Photo Proof** button.
- When a user takes/uploads a valid photo, the app checks that it is a readable image with enough resolution/detail.
- If the proof check passes, the quest is automatically marked completed and XP is awarded.
- Custom quests can be marked as **Require photo**. For those quests, the normal complete button will not work until photo proof is added.
- Photo proof is compressed before saving, then synced with Supabase inside the existing cloud save.
- Normal users still cannot see admin delete controls.

## Important note

This is a browser-side proof check, not true AI object recognition yet. It verifies that the user submitted a real photo file and stores it as evidence. For full AI verification later, add a backend endpoint that sends the photo to a vision model and returns approved/rejected based on the quest title.

## Deploy

```bash
git add .
git commit -m "Add photo proof quest verification"
git push
```

Vercel will redeploy automatically.
