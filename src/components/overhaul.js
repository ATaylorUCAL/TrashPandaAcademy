/* Trash Panda Academy — layered popup art.
 *
 * Each popup is a clean base image with separate buttons placed on top. Every
 * position below is a percentage of the trimmed base image, measured against the
 * approved mockups (template matching + the empty button slots drawn in the base
 * art). Change a number here and the button moves the same way in every browser.
 */
import {stages, stageStars, unlocked} from '../game/campaign.js';

export const UI = 'public/assets/ui/';
export const U = UI; // older imports
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const ui = (slug, alt = '', cls = '') => `<img src="${UI + slug}.webp" alt="${esc(alt)}" ${cls ? `class="${cls}"` : ''} draggable="false">`;
export const pos = (l, t, w, h) => `left:${l}%;top:${t}%;width:${w}%;${h == null ? '' : `height:${h}%;`}`;

/* Panel table. ar = base width / height. f = width as a share of the game frame.
 * x = close button [centre-x %, centre-y %, width %] — sits on the panel corner like the mockups. */
const PANELS = {
  pause:    {base: 'Pause_Menu_v2__Base', ar: 1438 / 1094, f: .70, x: [94, 21.5, 8.2], close: 'Pause_Menu_Popup__Button_Close_X'},
  home:     {base: 'Back_to_Home_v2__Base', ar: 1525 / 1017, f: .66, x: [88.2, 37.4, 10.5], close: null}, // X is baked into the art: invisible tap zone
  coming:   {base: 'Coming_Soon_Popup__Popup_Coming_Soon_Base', ar: 1303 / 904, f: .74, x: [89.7, 21, 8.6], close: 'Coming_Soon_Popup__Button_Close_X'},
  retry:    {base: 'Fresh_Start_Retry_Popup__Popup_Fresh_Start_Base_Clean', ar: 1400 / 935, f: .84, x: [93.1, 14.7, 8.6], close: 'Fresh_Start_Retry_Popup__Button_Close_X'},
  broke:    {base: 'Not_Enough_Coins_Popup__Popup_Not_Enough_Coins_Base', ar: 1400 / 860, f: .74, x: [89.8, 20.7, 8.6], close: 'Not_Enough_Coins_Popup__Button_Close_X'},
  shop:     {base: 'Coin_Shop_Popup__Popup_Coin_Shop_Base_Clean', ar: 1400 / 937, f: .86, x: [93.9, 12.7, 7.6], close: 'Coin_Shop_Popup__Button_Close_X'},
  award:    {base: 'Award_Ceremony_Locked_Popup__Popup_Award_Ceremony_Locked_Base_Clean', ar: 1147 / 1075, f: .56, x: [91.1, 17.5, 9.5], close: 'Award_Ceremony_Locked_Popup__Button_Close_X'},
  settings: {base: 'Compact_Settings_UI__v2-separated__Settings_Panel_Blank', ar: 1400 / 766, f: .70, x: [89.5, 18.5, 9.5], close: 'Compact_Settings_UI__v2-separated__Button_Close_X'},
  progress: {base: 'Progress_Dashboard_Layered__Progress_Dashboard_Base_v2', ar: 1400 / 805, f: .94, x: [93.4, 12.6, 7.9], close: 'Progress_Dashboard_Layered__Button_Close_X'},
  achieve:  {base: 'Achievement_Gallery_Layered__Achievement_Gallery_Base_v2', ar: 1400 / 559, f: .9, x: [92.6, 19.32, 7.1], close: 'Achievement_Gallery_Layered__Button_Close_X'},
  teachers: {base: 'For_Teachers_Popup__Popup_For_Teachers_Base', ar: 1359 / 1086, f: .70, x: [93.5, 14, 8.6], close: 'For_Teachers_Popup__Button_Close_X'},
  class:    {base: 'Teacher_Leaderboard_Popup__Popup_Teacher_Leaderboard_v2', ar: 1375 / 985, f: .76, x: [94.6, 15.6, 7.2], close: 'Teacher_Leaderboard_Popup__Button_Close_X'},
  gate:     {base: 'Parent_Gate_and_Coin_Success_Popups__Popup_Ask_Grown_Up_Blank', ar: 1400 / 890, f: .70, x: [91.8, 17.3, 9.3], close: 'Parent_Gate_and_Coin_Success_Popups__Button_Close_X'},
  added:    {base: 'Parent_Gate_and_Coin_Success_Popups__Popup_Coins_Added_Blank', ar: 1400 / 807, f: .66, x: [91.8, 24.2, 8.6], close: 'Parent_Gate_and_Coin_Success_Popups__Button_Close_X'},
};

/** One layered button. box = [left, top, width, height] in % of the panel. */
export function control(slug, label, action, box, attr = '') {
  const [l, t, w, h] = box;
  return `<button class="pz-ctl" style="${pos(l, t, w, h)}" ${attr || `data-action="${action}"`} aria-label="${esc(label)}">${ui(slug)}</button>`;
}

/** A complete popup. closeAction lets a panel's X do something other than close (game over → map). */
export function panel(id, label, content = '', {closeAction = 'close'} = {}) {
  const p = PANELS[id], [cx, cy, w] = p.x;
  const x = `<button class="pz-ctl pz-x" style="${pos(cx - w / 2, cy - (w * p.ar) / 2, w)}" data-action="${closeAction}" aria-label="Close">${p.close ? ui(p.close) : ''}</button>`;
  return `<section class="pz-panel pz-p-${id}" style="--ar:${p.ar.toFixed(4)};--f:${p.f}" role="document" aria-label="${esc(label)}"><h2 id="modal-title" class="sr-only">${esc(label)}</h2>${ui(p.base, '', 'pz-base')}${content}${x}</section>`;
}

const text = (box, html, cls = '') => `<div class="pz-text ${cls}" style="${pos(...box)}">${html}</div>`;

/* ------------------------------------------------------------ Popups */
export function pausePanel() {
  const f = 'Pause_Menu_Popup__';
  return panel('pause', 'Paused', [
    ['Button_Resume_Pink', 'Resume', 'close'], ['Button_Restart_Level', 'Restart level', 'restart-current'],
    ['Button_Go_to_Map', 'Go to map', 'map'], ['Button_Settings', 'Settings', 'settings'],
  ].map(([s, label, a], i) => control(f + s, label, a, [47.5, 30.5 + i * 14.6, 41, 11.2])).join(''));
}

export function exitPanel() {
  const A2 = 'public/assets/academy/', im = f => `<img src="${A2}${f}.webp" alt="" draggable="false">`;
  return `<section class="pz-panel pz-p-home2" style="--ar:1.5088;--f:.72" role="document" aria-label="Back to Home? This attempt will start over. Earned badges and coins stay saved.">
  <h2 id="modal-title" class="sr-only">Back to Home? This attempt will start over. Earned badges and coins stay saved.</h2>${im('home-base').replace('<img','<img class="pz-base"')}
  <button class="pz-ctl" style="${pos(15.5, 68.5, 28.5, 18)}" data-action="close" aria-label="Cancel, keep playing">${im('home-cancel')}</button>
  <button class="pz-ctl" style="${pos(46.5, 70, 39.5, 16)}" data-action="home" aria-label="Yes, back to home">${im('home-yes')}</button>
  <button class="pz-ctl pz-x" style="${pos(85.5, 27, 9.5, 14.5)}" data-action="close" aria-label="Close">${im('home-x')}</button>
</section>`;
}

export function comingPanel() {
  return panel('coming', 'Coming Soon! This level is under construction. Rocco and the team are building something awesome here.',
    control('Coming_Soon_Popup__Button_Got_It', 'Got it', 'close', [35.5, 76.5, 31, 15]));
}

export function retryPanel(showAd = true) {
  const f = 'Fresh_Start_Retry_Popup__';
  return panel('retry', 'Fresh start? That is three mistakes. Your coins and badges are safe. Restart this level with three full hearts.' + (showAd ? ' Or a grown-up can watch a demo ad for one heart and a hint.' : ''),
    control(f + 'Button_Restart_Level', 'Restart level', 'restart-current', [38.8, 61, 47, 15]) +
    (showAd ? control(f + 'Button_Watch_Demo_Ad_Refill_Hearts', 'Grown-ups: watch a demo ad for one heart and a hint', 'demo-ad', [30.5, 76.6, 33.6, 12.6]) : '') +
    control(f + 'Button_Go_to_Map', 'Go to map', 'map', showAd ? [64.6, 76.6, 29.2, 12.6] : [47.3, 76.6, 29.2, 12.6]), {closeAction: 'map'});
}

export function insufficientPanel(cost, coins) {
  const A2 = 'public/assets/academy/', im = f => `<img src="${A2}${f}.webp" alt="" draggable="false">`;
  const label = `Keep sorting! This costs ${cost} coins. You have ${coins} coins. Play again to earn more.`;
  return `<section class="pz-panel pz-p-coins" style="--ar:${(1578 / 940).toFixed(4)};--f:.74" role="document" aria-label="${esc(label)}">
  <h2 id="modal-title" class="sr-only">${esc(label)}</h2>${im('coins-base').replace('<img', '<img class="pz-base"')}
  <div class="pz-text pz-coin-line" style="${pos(50.05, 35.4, 35, 9.5)}">This costs ${cost} coins.</div>
  <div class="pz-text pz-coin-line" style="${pos(50.05, 47.3, 35, 9.5)}">You have ${coins} coins.</div>
  <button class="pz-ctl" style="${pos(34.54, 74.57, 35.74, 18.3)}" data-action="map" aria-label="Let’s play">${im('coins-play')}</button>
  <button class="pz-ctl pz-x" style="${pos(87.9, 13.3, 10.01, 17.02)}" data-action="close" aria-label="Close">${im('coins-x')}</button>
</section>`;
}

export function coinPanel(wallet) {
  const f = 'Coin_Shop_Popup__';
  return panel('shop', `Coin shop. You have ${wallet.coins} coins. Demo only, nothing is ever charged.`,
    text([40.8, 21.3, 25.8, 8], `You have <b>${wallet.coins}</b> coins`, 'pz-balance') +
    [['Button_100_Coins_099', 'small', '100 coins for $0.99', [31.2, 32.4, 18.8, 38]],
     ['Button_300_Coins_249_Best_Value', 'medium', '300 coins for $2.49, best value', [50.8, 30.6, 21.7, 40.6]],
     ['Button_800_Coins_499', 'large', '800 coins for $4.99', [73.3, 32.4, 19.5, 37.6]]]
      .map(([s, pack, label, box]) => control(f + s, label + ' (demo)', '', box, `data-pack="${pack}"`)).join(''));
}

const GATE_NOTE = {shop: '', ad: 'This only simulates an ad. Nothing plays and nothing is tracked.', link: 'This opens the City of Calgary website in a new tab.'};
export function gatePanel(g, purpose = 'shop', error = false) {
  const note = GATE_NOTE[purpose];
  return panel('gate', 'Ask a grown-up. To continue, a parent or teacher answers: ' + g.question,
    text([9, 39.5, 82, 22], `<span class="pz-question">${esc(g.question)}</span>${error ? '<span class="pz-gate-error" role="alert">Not quite! Here’s a new question for a grown-up.</span>' : ''}`) +
    `<form class="gate-form pz-gate"><input class="gate-input" style="${pos(17.2, 67.6, 33.6, 14.4)}" name="answer" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Answer" required>` +
    `<button class="pz-ctl gate-check" type="submit" style="${pos(53.9, 67.8, 30, 13.8)}" aria-label="Check answer">${ui('Parent_Gate_and_Coin_Success_Popups__Button_Check')}</button></form>` +
    (note ? `<div class="pz-gate-note" style="${pos(12, 85.5, 76, 7)}">${note}</div>` : ''));
}

export function coinsAddedPanel(coins) {
  return panel('added', `Coins added! This was a demo purchase. You now have ${coins} coins.`,
    text([64.5, 36.5, 18, 9.4], `<b>${coins}</b>`, 'pz-chip pz-chip-light') +
    control('Parent_Gate_and_Coin_Success_Popups__Button_Go_to_Closet', 'Go to closet', 'closet', [30, 56, 40, 21]));
}

export function teachersPanel() {
  return panel('teachers', 'For Teachers. Help learners practise Calgary waste sorting with 16 illustrated items across three levels. Play together, read each clue, and discuss Rocco’s explanation. Each mistake shows a funny consequence and the correct rule. Three mistakes end the level attempt; restarting is free. Each explanation links to its City of Calgary source.',
    `<button class="pz-ctl pz-purple-btn" style="${pos(16.55, 76.3, 31, 11.4)}" data-action="classroom"><span>▶ Class Demo</span></button>` +
    control('For_Teachers_Popup__Button_Resume_Green', 'Resume', 'close', [54.25, 76.3, 31, 11.4]));
}

export function awardLockedPanel() {
  return panel('award', 'Award Ceremony locked. Complete Level 3 to unlock the Award Ceremony and receive your eco award.',
    control('Award_Ceremony_Locked_Popup__Button_Keep_Playing', 'Keep playing', 'close', [25.5, 83, 49, 12.5]));
}

export function settingsPanel(music, sound) {
  const f = 'Compact_Settings_UI__v2-separated__';
  const row = (top, icon, label, action, on) => `<div class="pz-row" style="${pos(8, top, 84, 16)}"><span class="pz-row-icon" aria-hidden="true">${icon}</span><span class="pz-row-label">${label}</span>` +
    `<button class="pz-toggle" data-action="${action}" role="switch" aria-checked="${on}" aria-label="${label}">${ui(f + 'Toggle_' + (on ? 'ON' : 'OFF'))}</button></div>`;
  return panel('settings', 'Settings',
    row(40, '🔊', 'Sound Effects', 'sound', sound) +
    control(f + 'Button_Reset_to_Default', 'Reset to default', 'settings-default', [8, 66, 40, 18.1]) +
    control(f + 'Button_Save_Changes', 'Done', 'close', [52, 66, 40, 19.3]));
}

/* ------------------------------------------------------------ How to play (full screen) */
export function howtoScreen() {
  const f = 'How_to_Play_UI__';
  return `<section class="screen howto-new" aria-label="How to Play"><h1 class="sr-only howto-title" tabindex="-1">How to Play: pick up an item, sort it, learn and improve. Three hearts per level.</h1>${ui(f + 'How_to_Play_Base_Clean', '', 'pz-base')}` +
    control(f + 'Button_Back_Arrow', 'Back', 'home', [2.4, 2.4, 6.6, 10.6]) + control(f + 'Button_Play', 'Play', 'start', [35.6, 83.6, 28.6, 14.6]) + `</section>`;
}

/* ------------------------------------------------------------ Progress + achievements */
export const achievements = [{id: 'rookie', name: 'Recycling Rookie', file: 'Recycling_Rookie', goal: 10}, {id: 'compost', name: 'Compost Champ', file: 'Compost_Champ', goal: 5}];
const starsFor = (p, i) => p.completed.includes(i) ? stageStars(p.best[i], stages[i].ids.length) : 0;

const GOALS = [
  ['Identify recyclables', p => p.records.flat().some(a => a.correct && a.chosen === 'blue')],
  ['Sort waste into the right bins', p => p.completed.includes(0)],
  ['Understand what can be composted', p => p.records.flat().filter(a => a.correct && a.chosen === 'green').length >= 2],
  ['Keep your community clean', p => p.completed.includes(2)],
];
export function progressPanel(p) {
  const f = 'Progress_Dashboard_Layered__';
  const total = stages.reduce((n, _, i) => n + starsFor(p, i), 0), done = p.completed.length;
  const summary = ['Summary_Level_1_Rookie_Collector', 'Summary_Level_1_Rookie_Collector', 'Summary_Level_2_Trash_Panda_Trainee', 'Summary_Level_3_Clean_Town_Champion'][done];
  const rows = stages.map((s, i) => {
    const open = unlocked(p, i), complete = p.completed.includes(i), n = starsFor(p, i), top = 48.6 + i * 12.2;
    const file = !open ? `Level_${i + 1}_Locked` : complete ? `Level_${i + 1}_${Math.min(n, 2)}_Stars_Checked` : `Level_${i + 1}_Open`;
    const third = complete && n === 3 ? `<img class="pz-third-star" src="${UI}Level_Map_v2_Assets__Star_Earned_Gold.webp" alt="">` : '';
    return `<button class="pz-ctl pz-level-row" style="${pos(3.2, top, 30, 9.2)}" ${open ? `data-level="${i}"` : 'disabled'} aria-label="Level ${i + 1}: ${s.name}${!open ? ', locked' : complete ? `, cleared, ${n} of 3 stars` : ', not cleared yet'}">${ui(f + file)}${third}</button>`;
  }).join('');
  const ach = achievements.map((a, i) => `<div class="pz-img" style="${pos(35.6, 48 + i * 12.2, 30)}">${ui(f + `Achievement_${a.file}_${p.achievements.includes(a.id) ? 'Checked' : 'Locked'}`, a.name + (p.achievements.includes(a.id) ? ', earned' : `: ${Math.min(p.stats[a.id], a.goal)} of ${a.goal}`))}</div>`).join('')
    + `<div class="pz-soon" style="${pos(35.8, 72.6, 29.4, 9)}">More achievements coming soon!</div>`;
  const goals = GOALS.map(([name, test], i) => { const ok = test(p); return `<span class="pz-check ${ok ? 'on' : ''}" style="${pos(68.55, 48.15 + i * 5.1, 3.2)}" role="img" aria-label="${name}: ${ok ? 'done' : 'not yet'}">${ok ? '✓' : ''}</span>`; }).join('');
  return panel('progress', 'My Progress',
    text([33.6, 21.4, 11, 6], `${total} / 9`, 'pz-stat') + text([55.6, 21.4, 11, 6], `${p.achievements.length} / 2`, 'pz-stat') +
    (done ? `<div class="pz-img" style="${pos(68.4, 17.6, 22.6)}">${ui(f + summary, `Level ${done} summary`)}</div>` : '') +
    rows + ach + goals +
    control(f + 'Button_View_Full_Map', 'View full map', 'map', [5.4, 84, 25, 9]) +
    control(f + 'Button_View_All_Achievements', 'View all achievements', 'achievements', [36.4, 84.5, 28.4, 8.2]));
}

export function achievementPanel(p) {
  const f = 'Achievement_Gallery_Layered__';
  return panel('achieve', `All achievements: ${p.achievements.length} of 2 unlocked`,
    achievements.map((a, i) => { const got = p.achievements.includes(a.id), n = Math.min(p.stats[a.id], a.goal);
      return `<div class="pz-img" style="${pos(4.3 + i * 31.7, 47.8, 29.6)}">${ui(f + a.file + '_' + (got ? 'Completed' : 'Locked'), a.name + (got ? ' completed' : `: ${n} of ${a.goal}`))}${got ? '' : `<span class="pz-count">${n} of ${a.goal} so far</span>`}</div>`; }).join('') +
    `<div class="pz-soon" style="${pos(65.6, 48.6, 30.2, 23.4)}">More achievements<br>coming soon!</div>`);
}

/* ------------------------------------------------------------ Classroom demo (presentation only, ranked by points) */
const board = [['SunnyFox', '🦊', 1600], ['BravePenguin', '🐧', 1500], ['CleverBunny', '🐰', 1400], ['KindBear', '🐻', 1300], ['SteadyKoala', '🐨', 1200]];
/* Clean popup shell (no baked title art) for flows that need their own content: classroom setup, grown-ups info. */
export function shellPanel(id, title, body, {ar = 1.42, f = .72, label = title} = {}) {
  return `<section class="pz-panel tp-shell tp-${id}" style="--ar:${ar};--f:${f}" role="document" aria-label="${esc(label)}">
  <h2 id="modal-title" class="sr-only">${esc(label)}</h2>
  <div class="tp-frame">${body}</div>
  <div class="tp-ribbon" aria-hidden="true">${title}</div>
  <img class="tp-rocco" src="public/assets/brand/rocco-home-pink.webp" alt="" draggable="false">
  <button class="pz-ctl tp-x" data-action="close" aria-label="Close"><img src="public/assets/academy/pop2-x.webp" alt="" draggable="false"></button>
</section>`;
}

/* Classroom demo: three setup steps in a clean popup; the leaderboard only appears after the last step. */
export function classPanel(step = 0) {
  if (step >= 3) {
    const nav = `<div class="pz-steps" style="${pos(40, 89.2, 46, 7)}"><button class="pz-step-next" data-class-step="0">↺ Replay demo</button></div>`;
    return panel('class', 'Teacher leaderboard: class rankings by points. ' + board.map((b, i) => `${i + 1}. ${b[0]}, 3 of 3 levels, ${b[2]} points`).join('; '),
      board.map((b, i) => `<span class="pz-lb-pts" style="${pos(80.6, [41.3, 50.8, 60.5, 70.2, 79.8][i], 9.4, 3.2)}">${b[2]} pts</span>`).join('') + `<span class="pz-demo-tag" style="${pos(7, 90.6, 17, 3.6)}">Demo only · not live</span>` + nav);
  }
  const steps = [
    ['Step 1 · Teacher', 'Share your class code', '<div class="pz-code" aria-label="Class code R O C C O 1 0 1">ROCCO-101</div>', 'Put it on the board. Students open Trash Panda Academy on their own device.'],
    ['Step 2 · Each student', 'Enter the code', '<div class="pz-phone"><span class="pz-input">ROCCO-101</span><span class="pz-join">Join ▸</span></div>', 'Everyone gets a fun codename, like <b>🦊 SunnyFox</b>, so no real names are shared.'],
    ['Step 3 · Everyone', 'Play Clean Town', '<div class="tp-play-row" aria-hidden="true"><span>♻️</span><span>🍎</span><span>🗑️</span></div>', 'Students sort through all three levels. Their points add up on the class leaderboard.'],
  ];
  const [small, h, art, p] = steps[step];
  const next = step < 2
    ? `<button class="pz-step-next pz-step-art" data-class-step="${step + 1}" aria-label="Next"><img src="public/assets/production/new/Button_Next.webp" alt="" draggable="false"></button>`
    : `<button class="pz-step-next tp-see" data-class-step="3">🏆 See the leaderboard</button>`;
  return shellPanel('class', 'Classroom Setup', `<div class="tp-step" data-step="${step}"><small>${small}</small><h3>${h}</h3>${art}<p>${p}</p></div>
    <div class="tp-nav"><div class="tp-dots">${[0, 1, 2].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>${next}</div>
    <span class="tp-demo">Demo only · not live</span>`, {label: `Classroom demo, step ${step + 1} of 3: ${h}`});
}

/* ------------------------------------------------------------ Achievement toast */
export function toast(id) {
  const name = id === 'rookie' ? 'Recycling_Rookie' : 'Compost_Champ';
  return `<div class="pz-toast" role="status">${ui('Achievement_Unlock_Toasts__Toast_' + name + '_Unlocked', (id === 'rookie' ? 'Recycling Rookie' : 'Compost Champ') + ' achievement unlocked!')}</div>`;
}
