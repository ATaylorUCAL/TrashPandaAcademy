# UI overhaul — November 18, 2026 (Claude Code)

UI only: no new features. Every screen now uses the layered `ui-2026` art and matches the approved mockups.

How positions were set
- The layered art was trimmed and converted to WebP in `public/assets/ui/` (274 MB → 13 MB). Originals are untouched.
- Each button was located inside the mockup by template matching, then converted to a percentage of its trimmed panel. Where the base art draws an empty slot or an empty circle for the X, the control sits in that slot.
- All popup geometry lives in one table: `src/components/overhaul.js` (`PANELS` + each panel function). Change a number there to move a button in every browser.

What changed
- Popups: buttons fill their slots, X buttons are attached to the panel corners, the popup slides up from below the frame and drops away on close. The backdrop is the blurred game instead of the flat purple overlay.
- Level map: final ceremony map art (locked/unlocked), levels 1–3 at the same size as the grey nodes using the star-score variants, new Back/Progress buttons, logo, hearts and coin counter.
- Hearts/coins: the supplied heart icons and coin counter, on the map and in gameplay.
- My Progress and All Achievements are assembled from the layered rows, cards and summary. Only two achievements; each appears as a toast that slides in and away.
- Classroom: presentation-only three-step demo (class code → students enter code → completed leaderboard). Nothing is live.
- Closet: Rocco's Closet Rework background; items sit in the measured slots with Equipped/price tags. Hats re-anchored on both poses.
- Parent gate and "Coins added" use the new popup art.
- Consequence scenes: each item now rests on the scene's plate/tray/mat/cargo bed (bottom-anchored).
- Removed the leftover bonus kitchen code and CSS.

Checks: 27 automated tests pass; Chromium screenshot tour of every screen and popup; no console errors.
