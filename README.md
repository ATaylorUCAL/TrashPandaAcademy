# Trash Panda Academy 🦝

A desktop-first, illustrated browser game. Updated November 11, 2026 around the supplied pitch board and asset sheet. The game keeps a 16:10 landscape stage as the browser resizes, rather than switching to a tall phone layout. A desktop browser window is the primary experience.

## Play locally

Requires Node.js 20+. No packages, API keys or paid services are needed.

```sh
npm start
```

Open http://localhost:4173. Leave the server running while playing; stop it with Control+C. Mac users can double-click `Start Game.command` instead. Run commands from this folder. Use a server, not a `file://` double-click on index.html, because the game uses JavaScript modules.

## Screens and controls

- **Home:** original logo, neighbourhood, cheering Rocco, pink Play button, How to Play and settings.
- **Rocco’s Closet:** free headwear and backpack/wing selections, live preview, automatic local saving, and equipped accessories on Home and in the sorting scene. Feedback/results use the dedicated original reaction poses.
- **Game:** drag the illustrated item from the wooden table onto a bin. The hovered bin highlights. Releasing outside all bins returns the item without changing score or consuming a turn.
- Mouse, pen and touch use Pointer Events. Tap a bin or use keyboard keys **1 / 2 / 3** as alternatives. Escape cancels an active drag. Losing focus or a pointer cancellation also clears the drag.
- One answer per item: correct = 100 points, incorrect = 0. Maximum 1,200. Feedback explains the answer and links to the City source. Next advances the round.
- Feedback is a full scene with a large Rocco reaction and speech bubble.
- Results use the medal pose and include replay, answer review, the Closet and missed-item practice.
- Three visual stages: Neighbourhood Cleanup (items 1–4), Park Patrol (5–8), Town Heroes (9–12). This is scenery progression; questions are shuffled and do not imply escalating difficulty.
- Settings provide optional sound effects. No timer. Back-to-home asks before discarding a round.
- Only the best full-round score is saved locally. Practice does not overwrite it. The illustrated version uses a separate record from the old prototype.

## Current item pack

The user chose the **12 completed item illustrations** over the old quiz items. Under current Calgary guidance these are **eight recycling and four compost answers**. The black bin is a valid selectable distractor, but no supplied item has a correct garbage answer in this pack. Garbage artwork such as wipes or sponges is needed for a balanced future pack; answers have not been made inaccurate just to fill that category.

Each question states the condition, including an empty coffee cup with its lid removed and a pizza box with stuck-on food. See [SOURCES.md](docs/SOURCES.md), checked November 11, 2026. Independent student project; not City-affiliated.

## Files

```text
index.html                       App shell and modal
src/app.js                       Events, settings, persistence, screen transitions
src/styles.css                   Home/game layout and responsive styles
src/components/views.js          Home, game, help, feedback, results
src/data/questions.js            Illustrated question pack and City URLs
src/game/engine.js               Shuffle, scores, progression and ranks
src/game/drag.js                 Pointer capture, drag ghost, drop hit-testing
src/game/closet.js               Accessory catalogue and saved outfit validation
src/components/closet.js         Closet UI and layered Rocco preview
public/assets/production/        Copies of completed user artwork
public/assets/production/manifest.json  Filename-to-source mapping
public/assets/{items,bins,...}/  Earlier prototype artwork, unused by this version
server.mjs                       Localhost-only preview server
Start Game.command               Mac launcher
 tests/                          Automated checks (npm test)
docs/                            Sources, provenance and testing record
.github/workflows/test.yml       Tests on GitHub push/pull request
```

The previous source was preserved in the workspace's `work/previous-build/` before rebuilding. Original production assets were copied, never changed. No new image generation was used in this rebuild.

## Tests

```sh
npm test
```

Thirteen checks cover content assets, progression, scoring, repeat-answer protection, practice, shuffle, result views drop boundaries and saved outfit validation. See [TESTING.md](docs/TESTING.md) for actual browser checks and their limits.

## GitHub-ready

No build step is required. Initialize a repository, commit this folder and connect a remote you own when ready. GitHub Pages can serve `main` / repository root. All URLs are relative. Nothing has been published. No open-source licence is selected.

No analytics, logins, remote fonts, database or live AI calls. City source links need internet; gameplay uses local assets. Reload starts over. Only the best score persists.

## Desktop revision

Current screenshots: `docs/desktop-home.png`, `desktop-game.png`, `desktop-feedback.png`, `desktop-results.png`, `desktop-closet.png`. The local game is already web-based HTML/CSS/JavaScript; it can be statically hosted without a backend, but has not been published. Claude’s separate React project in Documents was not modified or merged.

No real-money shop, ad flow, countdown or lives system was added. All Closet options are free. The earlier artwork and game source were preserved before this revision.

### Compact mechanics update — November 12
Wrong drops show Try again and return to the same item. Correct drops show Good job and unlock Next. Only first-try answers earn 100 points; corrections cannot inflate scores. Results explicitly count first-try answers, and missed-item practice remains separate from the saved full-round best. The desktop stage is capped at 1060px with tighter scene spacing. Rocco’s existing hat remains unchanged.
