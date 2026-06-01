# ShadowQuest Phase 9: Local Photo Proof + Custom Starter Quests

This version removes AI photo verification for now.

## What changed

- Normal users still cannot tick quests manually.
- A quest is completed only after the user uploads/takes a photo.
- The uploaded photo is saved inside the app state as proof and can be opened/reviewed later.
- No Gemini/OpenAI API key is required.
- No Supabase Edge Function is required for photo proof.
- New users get a fresh start.
- New users must customize their character.
- New users must write at least 5 starter quests before entering the app.
- Those starter quests become their own daily quest list.
- Settings now includes character customization with 2D/3D-style archetypes and emoji avatar choices.

## Deploy

Commit and push as usual:

```bash
git add .
git commit -m "Add local photo proof and custom starter quests"
git push
```

Vercel will redeploy automatically.

## Important

You can delete/ignore old Gemini/OpenAI Edge Function setup. It is not used in this version.
