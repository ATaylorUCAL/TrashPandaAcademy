# How this was built (AI-assisted development log)

This file is the honest record the course asks for: what the AI tools did, what the humans decided, and what we overrode.

## Tools, and the job each one had

| Job | Tool | Notes |
|---|---|---|
| Idea, scope, course alignment, task split | ChatGPT (chat) | Competitor check found the City of Calgary's own "Sort it Right!" game; we kept the mechanic but narrowed to household items, a story, and a safeguarded monetization demo. |
| Character, backgrounds, items, UI sprites | ChatGPT image generation | ~120 sprites: Rocco in 10 poses, 3 levels (clean + dirty), 3 story panels, bins, 14 items, buttons, bubbles, badges, shop art. Prompts in `docs/ASSETS.md`. |
| First playable (engine, drag & drop, closet, tests) | ChatGPT Codex (desktop agent) | Vanilla JS, no framework, Node test runner. |
| Story intro, How to Play, screen composition, coin economy, shop + grown-up gate, boss round, level cards, dirty→clean, docs, design mode | Claude Code (agentic, editing files in the repo, running tests, screenshotting in a headless browser) | Every change landed as a git commit with a message. |
| Content verification | Humans + web | Each rule checked against calgary.ca pages; one AI-generated "fact" (chip bags = garbage) was **wrong** since Oct 1, 2026 and corrected. |

## Things the humans overrode

- **The mock-up had a factual error.** The pitch board said a greasy pizza box goes in the Garbage. In Calgary it goes in the green cart. The verified data wins over the mock-up.
- **The AI drew a "Watch Ad" button and coin packs for 7-year-olds.** We kept the coin packs as a *demo* of the business model but put them behind a grown-up gate, removed ads entirely, and made coins buy cosmetics only.
- **Chip bags.** Older City guidance says black cart; since October 2026 they go in the blue cart. We searched before adding the item and used the newer rule.
- **Composition.** The first agent-built screens had everything far apart; the Product lead sent reference mock-ups and we rebuilt the game, feedback and results screens to match. A **design mode** (`?design`) was added so the designer can drag the real elements and export a layout instead of describing it in words.
- **Deterministic answers.** We deliberately do not ask an LLM to sort items at runtime. Accuracy matters more than novelty for a kids' educational game.

## Things that went wrong (and the fix)

- iCloud "Optimize Mac Storage" silently evicted the repo (0-byte files, broken git). Moved the project out of `Documents` into `~/Projects`.
- The static server mislabelled `.jpg` as octet-stream with `nosniff`, so backgrounds didn't render. Fixed the MIME map.
- A stray background server kept serving an old copy on port 4173; the game now uses 4180.
- Sprites came with huge transparent canvases, so Rocco rendered tiny. All production sprites were trimmed and resized for the web.

## Prompts worth keeping (examples)

- Asset consistency prefix: *"Same character and art style as the Trash Panda Academy asset sheet. Flat cartoon kids' game sticker, bold clean outlines, bright saturated colours, soft shading, no text, isolated on a transparent background, centered, square canvas."*
- Composition brief that worked: *"Take Rocco, make him larger so his legs are cropped like the example; the Correct/Incorrect banner larger across the top; the square bubble larger underneath the banner; the Next button below. Fewer words."*

## Later phases (Nov 17 to Nov 27)

| Phase | What changed | Tool |
|---|---|---|
| Campaign | Level map, three levels with hearts and stars, coins, achievements, Award Ceremony and a four-page ending | Claude Code |
| UI overhaul | Every screen and popup rebuilt from the product lead's layered art (separate base, buttons and text), checked with headless-browser screenshots | Claude Code |
| Academy hub | "Choose an adventure" hub with Clean Town plus three coming-soon packs; For Parents / Teachers / Grown-ups panels and a classroom preview | Claude Code |
| Consequence scenes | Every wrong answer shows Ms Hazel and a funny, true consequence, then the child retries with the right cart glowing | ChatGPT image generation + Claude Code |
| Rocco's Closet | No-cap Rocco poses; hats re-anchored on every pose; coins buy outfits | ChatGPT image generation + Claude Code |
| Voices and sound | The instructor disliked the browser's robot read-aloud and suggested ElevenLabs. All 54 unique lines were recorded with ElevenLabs voices (Gus for Rocco, Paige for Ms Hazel) and 11 sound effects were generated, all with no music. The browser voice was removed. | ElevenLabs + Claude Code |
| Documentation | README rewritten, fresh screenshots, repo cleaned for public release | Claude Code |

**A free-plan limit we hit:** ElevenLabs only lets paid accounts use Voice Library voices through the API. Instead of upgrading, the lines were generated on the ElevenLabs website, and `tools/pull.mjs` pulled them from the account history. Each take's character count was matched to its line before import, so no take landed on the wrong line.

## Still open

- Playtests with the target age group, and a before/after sorting check for the business case.
- The three coming-soon adventures (Kitchen Safety, Street Smart, Online Safety) and levels 4 to 10.
- A real classroom mode (the current screens are a preview only).
