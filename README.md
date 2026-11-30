# Workout

Zach's personal workout app: a home-screen web app for iPhone. PRD: https://claude.ai/artifact/V3zacBSNhbyJf2oCNESnAj

## Files
- `workouts.js`: the workouts. This is the only file you edit to add or change them.
- `app.js`, `style.css`, `index.html`: the app itself.
- `sw.js`: offline support. Bump `CACHE = "workout-vN"` whenever you change any file.
- `manifest.webmanifest`, `icons/`: the home-screen name and icon.

## Put it on your phone (GitHub Pages)
1. Create an empty **public** repo named `workout` at github.com.
2. Upload every file in this folder, keeping the `icons/` folder (Add file → Upload files).
3. Go to Settings → Pages → Deploy from a branch → `main` / root → Save.
4. Wait 1–2 minutes, then open `https://<your-username>.github.io/workout/` in Safari on your iPhone.
5. Tap Share → Add to Home Screen → name it "Workout" → Add.
6. Open it once on Wi-Fi so it saves itself for offline use.
