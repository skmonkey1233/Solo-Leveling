# Remove Quest Update

This build adds a delete/remove option for daily quests.

## What changed

- Every quest card now has a trash button.
- Tapping the trash button asks for confirmation.
- After confirmation, the quest is removed from today's quest list.
- The change is saved locally and synced to Supabase automatically when logged in.

## Update your deployed app

1. Replace your current project files with this version.
2. Keep your existing `.env` file.
3. Run locally:

```bash
npm install
npm run dev
```

4. Push to GitHub:

```bash
git add .
git commit -m "Add quest removal"
git push
```

5. Vercel will redeploy automatically.
