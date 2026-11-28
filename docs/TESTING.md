# Testing

## Automated (`npm test`, Node's built-in runner, 34 tests)

- **Data:** 16 unique items, every source on `calgary.ca`, every asset file exists, bin balance (9 blue / 4 green / 2 black / 1 drop-off), boss item last.
- **Engine:** perfect round = 1600 points and ends after the last feedback; all-wrong round scores 0; retry keeps the item and never awards correction points; shuffle preserves all items; ranks.
- **Drag:** drop-target hit testing and threshold.
- **Closet:** outfit normalisation, equip/unequip, avatar markup.
- **Wallet:** coins earned at 10 per correct answer, buying deducts once and unlocks, packs add coins, grown-up gate asks a sum.
- **Levels:** 5 / 5 / 6 and index→level mapping.
- **Campaign:** each level is its own game; first attempts recorded once; honest stars, unlocks and new-best bonus; coins can cover the whole closet; achievements reachable; hints never name the cart; every wrong choice has consequence art.
- **Level replay:** replaying a level keeps earlier scores and replaces only the replayed answers.
- **Flow + narration:** screen flow helpers, and read-aloud only ever plays the recorded Rocco and Ms Hazel files (never the browser's robot voice).

## Browser (headless Chrome via Playwright, run on every change)

A script plays a full round by brute force (tries carts until correct), opening every screen and screenshotting it: home → story (3 panels) → How to Play → Level 1 → Correct → Not Quite → level card → boss round with the drop-off sign → results → closet → coin shop → grown-up gate → purchase. The run reports any page errors (none at the time of writing).

## Manual checklist before the demo

- [ ] Play start to finish on a laptop and on a phone (portrait).
- [ ] Drag, tap and keys 1–4 all work on the same item.
- [ ] Wrong answer → Try again → correct earns 0 points.
- [ ] Settings: sound on/off, watch the story again, How to Play.
- [ ] For Teachers / For Parents panels open and close.
- [ ] Coin shop: tapping a pack opens the gate; wrong sum shakes; right sum adds coins; "Demo only" is visible.
- [ ] Refresh: best score and coins persist; story does not replay.

## Known limits

- Sponge and floss use placeholder SVGs until illustrated sprites arrive.
- Hearts are a per-level accuracy display; there is no game-over state by design (ages 7–10).
- Rules are Calgary residential rules as of the dates in `docs/SOURCES.md`.
