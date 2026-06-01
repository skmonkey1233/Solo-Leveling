# Phase 12 — User-Controlled Quest System + Admin Review

## Normal user changes

- Normal users can add and delete their own daily quests.
- Every quest can be set as:
  - **Daily**: appears every day.
  - **Shuffle Pool**: waits in the pool; one shuffled quest appears daily as the Random Challenge.
- Normal users still cannot bypass quests with a tick button. They must upload photo proof.
- Boss Dungeon is now user-controlled:
  - Users can add custom boss quests.
  - Users can edit boss quests.
  - Users can delete boss quests.
  - Users can choose **Repeat weekly** or **One-time/manual reset**.

## Admin changes

Admin Panel was simplified. It now only includes:

- User list.
- Delete normal user.
- Send password reset email.
- View user progress overview.
- Review submitted daily quest proof photos.
- Review submitted boss proof photos.
- Reject wrong proof so the quest/boss becomes incomplete again and the user must reupload.

Removed from Admin Panel:

- System daily quest templates.
- Admin daily/shuffle quest management.
- Quick stat editor.
- Full JSON editor.

## Current photo verification behavior

- Photo upload marks the quest as completed.
- The photo is saved in the user's cloud state.
- Admin can manually review and reject it.

## Future auto-block system

Later, this can be upgraded with AI vision or rule-based image checking:

1. User uploads photo.
2. System checks if the photo matches the quest.
3. If it looks wrong, the photo is automatically rejected.
4. Admin gets an alert/log.
5. User must upload again.

For now, no AI/Gemini/OpenAI is used.
