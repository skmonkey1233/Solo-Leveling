# Phase 14 - Admin Proof Review Fix

This update fixes the issue where proofs disappeared from the Admin Panel after `Finish Day` reset the user's Daily/Main Missions.

## What changed

- Proof uploads are now saved into a separate `proofSubmissions` review list.
- Admin Panel now reads from this review list instead of only the active quest object.
- Proofs remain visible after the user clicks `Finish Day`.
- Admin can reject/remove wrong proof, and the quest/boss becomes incomplete again if it is still active.
- Legacy proofs stored directly on quests/bosses are still shown as fallback.

## Deploy

```bash
git add .
git commit -m "Fix admin proof review after daily reset"
git push
```

No new Supabase SQL is required.
