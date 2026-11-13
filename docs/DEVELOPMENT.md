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

## Still open

- No-cap Rocco pose so hats fit (Closet is hidden until then).
- Proper sprites for the sponge and floss (currently simple SVG placeholders).
- Playtests with the target age group and the pre/post sorting check for the business case.
