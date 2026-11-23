# Audit fixes — November 20, 2026 (Claude Code)

Response to the full play-through audit. Game logic and honesty fixes; no new features.

## Game logic
- Each level is its own short game: score starts at 0, three fresh hearts. (Score used to carry over: Level 2 started at 200.)
- After a mistake the player sorts the same item again (campaign used to skip ahead). Retries cost a heart and earn no points.
- Honest results: 3 stars = all right first try, 2 = 60%+, 1 = 40%+, 0 below. A level is cleared (badge, next level) at 2+ stars. Below that the screen says "Almost there!" and offers Try Again; no "Great Job".
- Level 3 now shows its result screen, then an Award Ceremony button. After the ending the player returns to the map.

## Demo ad, coins, shop, gate
- Demo ad: once per attempt, behind the grown-up gate, gives one heart and a hint, then the player sorts the same item again. It can no longer pass a failed level.
- Coins: 10 for every first-try correct sort, every time you play, plus a 20-coin bonus for a new best on a level you clear. One full play-through earns about 200 coins; the whole closet costs 230. Every cosmetic is earnable by playing.
- Coin shop moved out of the kid's screens into For Parents, behind the gate. "Best Value" sticker removed. Not Enough Coins only offers Keep Sorting.
- Grown-up gate: two-digit multiplication (e.g. 18 × 5), a new question after every wrong answer with a message. Also guards the demo ad and every City of Calgary link.

## Screens that now tell the truth
- My Progress: real stars per level (3-star levels show 3), no green check until a level is cleared, Learning Goals start unchecked and tick as they're actually done; "reduce waste" goal removed (not taught).
- Achievements: only the two real ones (Recycling Rookie 10 correct, Compost Champ 5 compost items; both reachable, compost via a replay), with "x of y so far". The seven picture-only cards were removed from the art.
- Closet: the fake Hats/Backpacks/Badges/Outfits tabs removed from the background art (all sections show at once).
- Teacher demo: Join button works; leaderboard ranks by points, not speed (times removed from the art). Copy matches the screen.
- For Parents: explains coins, closet, the demo shop and demo ad, privacy. No timer claim conflicts remain.
- Field Notes and text popups stay inside the screen and scroll; popups no longer shift the game sideways; the click after closing a popup is never swallowed; closed popups are emptied for screen readers.

## Feel
- Correct! shows +100 pts and +10 coins chips; retries show "Got it on the retry!".
- PERFECT! stamp for a perfect level; BOSS ROUND! splash and a big glowing Special Drop-off sign on the counter; BOSS CLEARED! stamp.
- Points show as "PTS" (no longer the star icon shared with stars and coins).
- Practise missed items / Review my answers are real buttons.
- Rocco's outfit now shows on the Correct! and results screens (hats fitted for the cheer and medal poses); vest badge is larger.
- City of Calgary source link on every Correct! and consequence screen.
- No debug outline around the explanation bubble.
- Phones held sideways: side buttons have a ~40px tap size.

## Not changed (needs art or a team decision)
- Item art: banana peel (shows a bunch), old tablet (reads as a phone).
- The map art still shows levels 4–10 and "Eco Rookie Award" text on the ceremony stage.
- Item balance (9 of 16 go in blue) and a "New Rules" pack (foam, aerosols, tubes): content decisions for the team.
- Closet variety (more non-princess items), Settings "Save Changes" (toggles already save), design-mode file.

Checks: 29 automated tests; scripted Chromium play-throughs of every level, failure, ad, practice, ceremony, closet purchases, phone landscape; no console errors.
