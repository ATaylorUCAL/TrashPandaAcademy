# Trash Panda Academy 🦝

**Rocco's first day on the job.** A browser game for kids aged 7–10: help an over-confident raccoon sort 16 everyday items into Calgary's blue, green and black carts (and learn that some things go to a drop-off instead). Built for ENTI 333 (Generative AI & Prompting), Haskayne School of Business, University of Calgary, Fall 2026.

![Home screen](docs/screens/home.png)

## Play it

**Live:** see the link in the repo description once GitHub Pages is enabled (Settings → Pages → Deploy from branch → `main` / root). Every asset path is relative, so it works from a repo subpath with no build step.

**Locally** (Node 20+, no dependencies to install):

```sh
npm start          # serves http://localhost:4180
npm test           # 19 automated tests (engine, data, drag, closet, wallet, levels)
```

On a Mac you can also double-click `Start Game.command`.

## The game

| Screen | What happens |
|---|---|
| Story | First-time players get a three-panel intro (Rocco's first day → chaos → "help me!"). Skippable; replayable from Settings. |
| How to Play | Three picture steps (pick it up, drag it to a bin, learn why) plus the three cart rules. |
| Levels | **Neighbourhood (5) → Park (5) → Clean Town (6)**. The street starts littered and cleans up as you sort. A level card with stars appears between levels. |
| Sorting | Drag the item to a cart, tap a cart, or press **1 / 2 / 3** (**4** = drop-off on the final level). Rocco gives a clue; the item's *condition* matters (greasy vs clean pizza box). |
| Feedback | Correct: +100 points, Rocco cheers, one-line rule. Wrong: Rocco winces, you try the same item again (no points for the correction). |
| Boss round | The final item is a broken tablet: it belongs in **no** cart. A "Special drop-off" option appears on the last level. |
| Results | Score, rank, stars, best score, **Practise missed items**, **Review my answers** (every rule with its City of Calgary source). |
| Coins & Closet | 10 coins per correct answer. Coins buy hats and backpacks for Rocco in his Closet. *(Closet entry points are hidden until the no-cap Rocco art lands.)* |
| Coin Shop | A **demonstration** of the monetization model: three coin packs behind an "ask a grown-up" sum. Nothing is ever charged. No ads anywhere. |
| Grown-ups | For Teachers / For Parents panels explain what the game teaches, sources, and that no data is collected. |

No account, no tracking, no analytics, no live AI call. Best score, outfit and coins are saved in the browser only.

## Why these rules are deterministic

Waste-sorting answers must be *right*, so the game uses a hand-verified answer key (`src/data/questions.js`, audited in [docs/SOURCES.md](docs/SOURCES.md)) rather than asking a language model at runtime. Generative AI was used heavily to *build* the game (art, code, copy, docs); it is deliberately not used to *answer* inside it.

## Project map

```text
index.html                 App shell, settings dialog
server.mjs                 Tiny localhost static server (port 4180)
src/app.js                 Screen state machine, events, persistence, sound
src/components/views.js    Every screen's markup (home, story, how-to, game, feedback, level card, results, shop, gate)
src/components/closet.js   Rocco's Closet + dressed-avatar rendering
src/components/ui.js       Asset path helpers
src/game/engine.js         Pure game logic: shuffle, answer, retry, advance, rank
src/game/drag.js           Pointer drag-and-drop with keyboard/tap fallbacks
src/game/wallet.js         Coin economy, prices, packs, grown-up gate
src/game/closet.js         Outfit data
src/data/questions.js      16 items: clue, correct cart, explanation, source
src/dev/design.js          Design mode (open ?design): drag/resize any element, export layout JSON
src/styles.css             One stylesheet; all sizes in % / cqw of the 7:5 stage
public/assets/production/  Sprites referenced by the game (trimmed, web-sized)
public/assets/art/         Full web-ready art pack (backgrounds, story panels, bubbles, UI)
tests/                     node --test suites
docs/                      SOURCES.md, TESTING.md, DEVELOPMENT.md, ASSETS.md, screenshots
```

## Edit or extend

- **Add an item:** append to `src/data/questions.js` (clue, `bin`, explanation, source, asset). Levels are defined in `levels` at the top of `views.js`; adjust the counts to match the item total.
- **Change scoring:** `src/game/engine.js`.
- **Rearrange a screen:** open the game with `?design`, drag things where you want them, Export, and paste the JSON into the matching CSS block (values are percentages of the stage).
- **Art:** `docs/ASSETS.md` has the prompts and the sprite inventory.

## Team and course

Trash Panda Academy was built by a six-person ENTI 333 team: product & creative, AI development, content, customer discovery, business, and documentation leads. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for how the AI tools were used and where humans overrode them.

This is an independent student project, **not affiliated with or endorsed by the City of Calgary**. Rules are Calgary residential rules as of the dates in `docs/SOURCES.md`.

## Licence

MIT, see [LICENSE](LICENSE). Character and artwork were generated for this project; see `docs/ASSETS.md`.
