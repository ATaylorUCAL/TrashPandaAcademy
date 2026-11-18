# Demo integration — November 18

Active project: /Users/anayataylor/Projects/TrashPandaAcademy
Preview: http://localhost:4180/

Implemented and checked:
- New Level Map v2 background, sign, locked/unlocked numbered buttons, stars, Back and Progress.
- Landscape-only play on every screen. Portrait shows rotation notice, disables gameplay, preserves round and restores open popup when rotated back.
- Main campaign: three levels, nine consequence scenes, manager dialogue, badges and four-panel ending.
- Optional 30-coin heart refill and explicitly simulated ad reward; free restart remains available.
- Shared-device classroom demo, presentation code ROCCO-101, generated animal codenames, leaderboard. All players receive the same item order. Classroom rounds do not alter campaign progress or wallet. Leaderboard lasts for the current page session.
- Five-item kitchen bonus quest unlocked after Clean Town, with kitchen background, saved completion/best score and improvement-only coin rewards.
- New tutorial imagery, popup/confirmation panels, close/pause/music/sound/fullscreen controls. Spare production art remains available; not every alternate asset needs to appear simultaneously.
- Quiet original synthesized music loop and existing synthesized effects; saved independent switches. Music stops when page is hidden or rotated vertically.
- Tall hats adjusted on thinking pose; closet preview checked for tiara, blue cap, spinner, princess and both backpack types.

Validation:
- 27 automated tests pass, including refill charging/idempotence, lost hearts, map asset references, level membership, rewards and all consequence routes.
- Browser campaign completed through all three levels and ending; kitchen completed twice, new save and +50 reward verified after reload.
- Paid refill and simulated ad reward each restored three hearts. Rotation restored same item/hearts and restored an open progress popup.
- Classroom completed a 500-point round and showed codename on leaderboard.
- Settings music and sound switches toggled successfully; no listening approval claimed.
- Landscape phone-sized viewport and portrait rotation notice checked.
- Current Safari native verification attempt timed out; full latest Safari and physical iPhone testing remain outstanding.

Demo boundaries:
- No real ad network, payments, multiplayer connections or cloud accounts. Classroom code is clearly a presentation-only code.
- No custom recorded soundtrack/audio was available. Synthesized music is a placeholder.
- Character costumes appear in gameplay/closet; illustrated cutaways retain their drawn costumes.
- Visual preview: docs/previews/map-v2-nov18.png
