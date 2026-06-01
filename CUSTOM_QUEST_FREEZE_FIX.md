# Custom Quest Freeze Fix

This patch fixes custom quest creation freezing on phone/local network builds.

## Cause
Some browsers/devices do not allow `crypto.randomUUID()` on non-HTTPS local IP addresses such as `http://192.168.x.x:5173`. When adding a custom quest, the app tried to create an ID with `crypto.randomUUID()`, which could crash or freeze the UI.

## Fix
Added a safe `makeId()` helper that uses `crypto.randomUUID()` when available and falls back to a timestamp/random ID when not available.

Updated:
- `src/lib/gameSystem.js`
- `src/main.jsx`
- `src/pages/AdminPanel.jsx`

## Deploy
```bash
git add .
git commit -m "Fix custom quest creation freeze"
git push
```
