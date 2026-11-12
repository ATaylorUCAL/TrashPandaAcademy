# November 11, 2026 rebuild verification

## Automated: 10 passed

`npm test` passes: 12 unique sourced illustrated items with existing assets; perfect score and progression; wrong-answer streak reset; duplicate/invalid answer protection; independent practice; shuffle integrity; rank thresholds; rendered question/source/review content; hit-testing all three bins including boundaries; ignoring gaps and outside drops.

## Actual browser checks

- Home uses the supplied logo, neighbourhood, cheering Rocco, pink Play, How to Play and settings artwork.
- Real pointer drag from the table into recycling produced correct feedback and 100 points.
- Real pointer drag into garbage for a recyclable produced incorrect feedback and zero points.
- Drag outside every bin returned the item without consuming a turn or changing score. Fixed and rechecked the synthetic-click tap hint after a drag.
- Completed all 12 items with one deliberate mistake: 11/12 and 1,100 points.
- Practice included only the missed jar. Correct answer produced 1/1, 100 points, leaving full-round best at 1,100.
- Keyboard sorting and Next worked through a complete round. Feedback makes background controls inert.
- How to Play and settings open; Escape closes the modal.
- Back-to-home confirmation supports both Keep playing and Go home.
- Inspected desktop at 1280×800, phone at 390×844 and narrow phone at 320×740. No horizontal overflow or broken images in checked layouts. Preserved bin sprite proportions and increased small-screen art size.
- No browser console warnings/errors during the completed gameplay checks.
- Viewport override reset and home screen left open.

Current screenshots: `home-v2.png`, `game-v2.png`. Older screenshots are historical.

## Limits

Pointer-based drag supports mouse, pen and touch in code. Tests used the browser's pointer automation; physical touchscreen and stylus testing remain unperformed. No exhaustive Safari/Firefox or screen-reader audit. Optional sound has not been listening-reviewed. Audience playtesting and question difficulty validation remain human tasks.

The finished item pack contains eight recycling and four compost answers, with garbage as a distractor. See SOURCES.md. Do not claim balanced coverage of all three waste streams.


## Desktop-first + Closet revision

- 13 automated checks passed, including invalid saved outfits, independent accessory slots and presence of every accessory file.
- Inspected home, Closet, sorting, full-screen feedback and results at 1440×1000. The framed stage remains 16:10 and scales down in the browser side panel.
- Equipped Blue Star Cap and Heart Backpack, returned home and reloaded. Both persisted and appeared in gameplay. Checked tiara and wing preview too.
- Played a full round with one intentional error: 11/12, 1,100 points. Verified the level labels at items 5 and 9, and the review dialog.
- A real pointer drag in the resized landscape stage produced correct feedback and 100 points.
- No observed console warnings/errors.
- Feedback and results retain the dedicated original reaction/medal art; equipped accessories appear on Home, Closet and Sorting.
- Narrow windows scale down the desktop stage; this revision does not claim a phone-optimized reading or touch-target size.

## November 12 compact retry update
15 automated tests pass, including repeated retries, blocked advancement after incorrect drops, no duplicate scoring, and last-item completion. Browser checked at 1280×850: incorrect answer → retry same item → real pointer drag to correct bin → Good job → next item at zero points. Completed round: 11/12 first-try answers, 1100 points. Missed-item practice completed 1/1 at 100 points without changing the 1100 full-round best. Returned home. Screenshot: compact-feedback.png.

## Reference composition pass — November 12
Changed scene ratio to 7:5, centered and overlapped home elements, enlarged Rocco in feedback/results, stacked result actions, and filled the lower gameplay frame with bin artwork. Closet retains its wider layout. Verified actual pointer drag, full 1200-point round, retry and home navigation. Saved composition-home.png, composition-game.png, composition-feedback.png and composition-results.png. Mechanics unchanged.
