# Trash Panda Academy 🦝

**One world. More ways to learn.** Trash Panda Academy is a picture-first browser game for kids aged 6–10. Rocco the raccoon starts his first day on the job in Clean Town, and kids help him sort everyday items into Calgary's blue, green and black carts. Some items need a special drop-off. Every line is read aloud, so kids can play before they read well.

Built for **ENTI 333: Generative AI and Prompting** (Haskayne School of Business, University of Calgary, Fall 2026) as an AI-assisted software development project.

**▶ Play it online: https://ataylorucal.github.io/TrashPandaAcademy/**

![Choose an adventure: the Academy hub](docs/screens/hub.jpg)

---

## Contents

- [Why we built it](#why-we-built-it)
- [What's in the game](#whats-in-the-game)
- [Screenshots](#screenshots)
- [Run it yourself](#run-it-yourself)
- [How it works](#how-it-works)
- [How we used AI](#how-we-used-ai)
- [Accuracy, safety and privacy](#accuracy-safety-and-privacy)
- [Team](#team)
- [Licence and credits](#licence-and-credits)

## Why we built it

Young children already play on tablets every day. Our goal is to turn a few of those minutes into practice with real decisions kids face, starting with something every Calgary family deals with weekly: which cart does this go in?

- **Problem:** sorting rules are confusing, they change (chip bags moved to the blue cart in October 2026), and most guides are written for adults who read.
- **Who plays:** kids aged 6–10. **Who chooses:** parents, guardians and teachers.
- **Our twist:** short story-driven levels, a funny consequence scene for every mistake, and full voice-over, so kids learn the *why* and not only the answer.
- **Business model being tested:** Clean Town is free. Proposed paid adventure packs (Kitchen Safety, Street Smart, Online Safety) and a classroom offer are still hypotheses for interviews; nothing in this version charges money.

## What's in the game

| Part | What happens |
|---|---|
| **Academy hub** | Pick an adventure. **Clean Town** is playable. Kitchen Safety, Street Smart and Online Safety are shown as *coming soon* previews. |
| **Story intro** | Three illustrated pages introduce Rocco's first day. They can be skipped or replayed. |
| **Tutorial** | Rocco demonstrates one move: the apple core glides to the green bin. Then the child tries it, with a gentle nudge if they miss. |
| **Level map** | A ten-stop journey. Levels 1–3 are playable (**Neighbourhood → Park → Clean Town**, 16 items in all). Completing level 3 unlocks the **Award Ceremony**; level 4 (Rocco's Kitchen) is teased as coming next. |
| **Sorting** | Drag the item to a cart, tap a cart, or press **1 / 2 / 3** (**4** = special drop-off). Each item has a short spoken clue, and its *condition* matters (a food-covered pizza box goes somewhere different from a clean one). |
| **Mistakes teach** | A wrong cart opens a **consequence scene**: Ms Hazel, the town manager, shows what would really happen ("Hold up, Rocco! The worms missed their lunch!") and states the rule. Then the child tries again with the right cart glowing. |
| **Hearts and stars** | Three hearts per level. 3 stars = all right on the first try; 2 stars (60%+) unlocks the next level. Three mistakes offer a free fresh start. |
| **Boss item** | The last item is an old tablet. It belongs in **no** cart: batteries need a drop-off trip with a grown-up. |
| **Coins and Rocco's Closet** | 10 coins for every first-try correct sort (+20 for a new best). Spend them on hats and backpacks for Rocco and wear the badges you earn. Coins are earned only by playing and can never be bought. |
| **Achievements** | Badges for milestones such as 10 correct sorts and 5 compost sorts. |
| **Ending** | A four-page ending after the Award Ceremony, with a teaser for Rocco's next adventure. |
| **Results tools** | *Practise missed items* and *Review my answers* (every rule with its City of Calgary source). |
| **Voices and sound** | Rocco and Ms Hazel speak every line (recorded with ElevenLabs). Lines play automatically and the speaker button replays them. Short sound effects for taps, drops, right and wrong answers, coins and stars. No music. |
| **For grown-ups** | For Parents, For Teachers and For Grown-ups panels explain what the game teaches and how it works. A **classroom preview** (class code + leaderboard) shows a planned feature; it does not connect devices or collect data. |
| **Settings** | Sound on/off, full screen, replay the story, reset this player. |

## Screenshots

| | | |
|---|---|---|
| ![Home](docs/screens/home.jpg) | ![Story](docs/screens/story.jpg) | ![Level map](docs/screens/map.jpg) |
| Home | Story intro | Level map |
| ![Sorting](docs/screens/sorting.jpg) | ![Consequence](docs/screens/consequence.jpg) | ![Correct](docs/screens/correct.jpg) |
| Sorting | A mistake: Ms Hazel's consequence scene | Correct answer |
| ![Level complete](docs/screens/level-complete.jpg) | ![Rocco's Closet](docs/screens/closet.jpg) | ![Tutorial](docs/screens/tutorial.jpg) |
| Level complete | Rocco's Closet | Tutorial |

## Run it yourself

The game is plain HTML, CSS and JavaScript. There is **no build step and nothing to install**.

**Online:** https://ataylorucal.github.io/TrashPandaAcademy/ (hosted free on GitHub Pages).

**Locally** (needs [Node.js](https://nodejs.org) 20 or newer):

```sh
npm start     # serves the game at http://localhost:4180
npm test      # runs the 34 automated tests
```

On a Mac you can also double-click **`Start Game.command`**. Any static file server works too, because every path is relative.

Best on a laptop, desktop or tablet in landscape. Phones work when turned sideways.

## How it works

```text
index.html                  App shell
server.mjs                  Tiny local static server (port 4180), only for running locally
src/app.js                  Screen state machine, input handling, saving, voice + sound timing
src/components/             Markup for every screen and popup (hub, map, game, consequence, closet, panels)
src/game/engine.js          Pure game logic: shuffle, answer, retry, advance, score
src/game/campaign.js        Levels, hearts, stars, coins, achievements
src/game/drag.js            Pointer drag-and-drop with tap and keyboard fallbacks
src/game/wallet.js          Coin balance and Closet prices
src/game/narration.js       Plays the recorded Rocco / Ms Hazel line for whatever is on screen
src/game/sfx.js             Sound effects
src/data/questions.js       The 16 items: clue, correct cart, explanation, City of Calgary source
src/data/consequences.js    Which consequence scene each wrong choice shows
src/data/voice-manifest.js  Spoken line → audio file (generated by tools/voices.mjs)
src/styles.css              One stylesheet; sizes scale with the game stage
public/assets/              Artwork, UI sprites and audio (public/assets/audio)
tools/voices.mjs            Lists every spoken line and generates sound effects with the ElevenLabs API
tools/pull.mjs              Imports voice lines recorded on the ElevenLabs website from the account history
tests/                      node:test suites (engine, campaign, level replay, drag, closet, wallet, flow + narration)
docs/                       Sources, development log, testing notes, assets, screenshots
```

**Key technical choices**

- **Vanilla JavaScript ES modules, no framework.** It loads fast, runs from any static host, and AI coding tools could read and edit the whole codebase easily.
- **Deterministic answers.** Sorting rules come from a hand-checked answer key, not a language model at runtime. A kids' learning game has to be right every time.
- **Pre-recorded voices.** Every line was recorded once and ships as an MP3, so the game makes no API calls while kids play, works offline once loaded, and contains no API keys.
- **Saved on the device.** Progress, coins and outfits live in the browser's localStorage. There are no accounts and no server.
- **Tested.** `npm test` runs 34 automated tests covering scoring, retries, level unlocks, coins and prices, drag-and-drop and narration.

## How we used AI

AI did most of the building; people made the decisions. Full log: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

| Job | Tool |
|---|---|
| Ideation, scoping, research support, requirements | ChatGPT and Claude (chat) |
| Characters, scenes, items and UI art | ChatGPT image generation (prompts in [docs/ASSETS.md](docs/ASSETS.md)) |
| First playable build | ChatGPT Codex |
| Main development: features, UI rebuilds, campaign, closet, popups, audio integration, tests, this documentation | Claude Code (agentic coding in the repository, with every change committed to git) |
| Voices for Rocco and Ms Hazel; sound effects | ElevenLabs |
| Fact-checking every sorting rule | People, against calgary.ca (see [docs/SOURCES.md](docs/SOURCES.md)) |

Examples of human overrides are in the development log. One is an AI mock-up that put a food-covered pizza box in the garbage: Calgary composts it.

## Accuracy, safety and privacy

- Every rule was checked against City of Calgary residential guidance. Sources and dates are in [docs/SOURCES.md](docs/SOURCES.md). Rules change, so re-check before reusing the game elsewhere.
- No ads, no purchases, no accounts, no tracking, no analytics, and no live AI calls.
- The "watch a demo ad" button and the classroom screens are **demonstrations** of planned features. They do nothing behind the scenes.
- An independent student project, **not affiliated with or endorsed by the City of Calgary**.

## Team

Alexia Anderson · Katya Bondareva · Alexa DeFosse · Emily Hyde · Anaya Taylor · Sophia Blazio Tobar

ENTI 333 (L01), Haskayne School of Business, University of Calgary, Fall 2026.

## Licence and credits

- **Code:** MIT. See [LICENSE](LICENSE).
- **Artwork:** generated for this project with ChatGPT image generation; see [docs/ASSETS.md](docs/ASSETS.md).
- **Voices and sound effects** (`public/assets/audio/`): created with [ElevenLabs](https://elevenlabs.io) on a free, non-commercial plan. Rocco is voiced with "Gus – Natural Goofy Best Friend" and Ms Hazel with "Paige – Engaging Narrator" from the ElevenLabs Voice Library. **This audio is not covered by the MIT licence** and may only be used non-commercially.
