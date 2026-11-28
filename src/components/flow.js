import {shellPanel} from './overhaul.js';
import {A} from './ui.js';
import {stages,unlocked,stageStars} from '../game/campaign.js';
export const packs=[{id:'clean',name:'Clean Town',icon:'♻️',line:'Help Rocco sort!',status:'Play free'},{id:'kitchen',name:'Kitchen Safety',icon:'🍳',line:'Cook safely with Rocco.',status:'Coming soon'},{id:'street',name:'Street Smart',icon:'🚦',line:'Explore roads and crossings.',status:'Coming soon'},{id:'online',name:'Online Safety',icon:'💻',line:'Make smart choices online.',status:'Coming soon'}];
export const simple={banana:['Banana peel','Take the sticker off.','Food scraps go in the green bin.'],pizza:['Messy pizza box','Food is stuck on it.','Food-covered boxes go in the green bin.'],bottle:['Empty bottle','No drink left inside.','Empty bottles go in the blue bin.'],can:['Empty can','No drink left inside.','Empty cans go in the blue bin.'],apple:['Apple core','Take the sticker off.','Food scraps go in the green bin.'],cup:['Empty paper cup','Take the lid off.','Empty cups go in the blue bin.'],cardboard:['Cardboard box','Empty it. Flatten it.','Cardboard goes in the blue bin.'],paper:['Clean paper','Keep food off it.','Clean paper goes in the blue bin.'],yogurt:['Empty yogurt cup','Empty it first.','Empty plastic cups go in the blue bin.'],food:['Food scraps','Take the wrappers off.','Food scraps go in the green bin.'],bag:['Empty plastic bag','No food left inside.','Empty bags go in Calgary’s blue bin.'],jar:['Empty glass jar','Take the lid off.','Empty jars go in the blue bin.'],wrapper:['Empty chip bag','Shake out the crumbs.','Empty chip bags go in Calgary’s blue bin.'],sponge:['Old sponge','It is worn out.','Old sponges go in the black bin.'],floss:['Used floss','It cleaned your teeth.','Used floss goes in the black bin.'],tablet:['Old tablet','It has a battery.','Ask a grown-up for a drop-off trip.']};
export const kid=q=>simple[q.id]||[q.title,q.description,q.explanation];
export const listenButton=()=>'<button class="listen-button art-listen" data-action="listen" aria-label="Hear this again"><img src="public/assets/academy/btn-speaker.webp" alt="" draggable="false"></button>';
export function adultPanel(){return shellPanel('adult', 'For Grown-ups', `<div class="tp-info"><p><b>Free to play.</b> Clean Town has three Calgary sorting levels, a closet and an award ceremony. Tap or drag to sort; the speaker reads clues aloud.</p><p><b>Learning first.</b> A wrong bin shows what happens, then kids try again with the right bin glowing. Stars come from first tries; two stars unlock the next level.</p><p><b>Coins, no ads.</b> Each first-try correct answer earns 10 coins for closet outfits. No purchases or ads in this version.</p><p><b>Coming next.</b> Kitchen Safety, Street Safety and Online Safety are previews only. No checkout here.</p><p><b>Saved on this device.</b> No account needed; progress stays in this browser.</p><p><b>Voices and sounds.</b> Rocco and Ms Hazel’s voices and the sound effects were made with ElevenLabs.</p><div class="tp-actions"><button class="soft-btn" data-action="story">Replay the story</button><button class="soft-btn" data-action="reset-prompt">Reset this player</button></div></div>`, {ar: 1.12, f: .7});}
export function teacherPanel(){return `<section class="pz-panel ac-pop ac-teachers" style="--ar:1.3479;--f:.82" role="document" aria-label="For teachers">
  <h2 id="modal-title" class="sr-only">For teachers. How to play: play Clean Town together or individually; there are 16 items across three short levels. Learning approach: ask children to explain their choices, then use the full field notes for Calgary’s sorting guidance. Accessibility: short prompts, pictures, and optional read-aloud reduce reading demands; there is no timer or loss of lives, and children correct mistakes before moving on. Classroom use: the code and leaderboard screens illustrate a future classroom feature; they do not connect devices or record a real class. Lesson plans, activities, and classroom licences are proposed additions, not included products.</h2>
  <img class="pz-base" src="public/assets/academy/pop-teachers.webp" alt="" draggable="false">
  <button class="pz-ctl" style="left:23.2%;top:83.1%;width:53.5%;height:10.9%" data-action="classroom" aria-label="View classroom preview"></button>
  <button class="pz-ctl pz-x" style="left:89.4%;top:4.5%;width:8.8%;height:10.9%" data-action="close" aria-label="Close"></button>
</section>`;}

/* ======================================================================
   Academy menu, Clean Town map and pack popups, assembled from Anaya's art.
   Positions are % of the art, measured against her mockups.
   ====================================================================== */
const AC = 'public/assets/academy/';
const box = ([l, t, w, h]) => `left:${l}%;top:${t}%;width:${w}%;${h == null ? '' : `height:${h}%;`}`;
const img = (f, alt = '', cls = '') => `<img src="${AC}${f}" alt="${alt}" ${cls ? `class="${cls}"` : ''} draggable="false">`;
const btn = (f, label, attrs, b, cls = '') => `<button class="ac-btn ${cls}" style="${box(b)}" ${attrs} aria-label="${label}">${img(f + '.webp')}</button>`;

export function academyMenu(closetIcon = '') {
  // Adventure hub (Anaya's Nov 24 art, 16:9). Buttons sit on each card's bottom edge; the whole card is tappable too.
  const H = [
    ['clean', 'Clean Town: sort and help the town shine. Play free.', [13.6, 25, 21.4, 31.5], 'hub-play', [18.3, 52.5, 12]],
    ['kitchen', 'Kitchen Safety: learn safe kitchen habits. Coming soon.', [64, 15, 21, 37.5], 'hub-soon', [69.3, 49.2, 13]],
    ['street', 'Street Smart: learn about road safety. Coming soon.', [37.6, 54.6, 23.1, 33.4], 'hub-soon', [42.7, 84.9, 13]],
    ['online', 'Online Safety: make smart choices online. Coming soon.', [68.2, 54.6, 22.8, 33.4], 'hub-soon', [73.2, 84.9, 13]],
  ];
  const z = ([l, t, w, h]) => [(l - 3.5) / .93, (t - 3.5) / .93, w / .93, h == null ? null : h / .93]; // art is cropped 3.5% per side (pink frame removed)
  H.forEach(r => { r[2] = z(r[2]); r[4] = z(r[4]); });
  return `<section class="screen academy-menu hub" aria-label="Trash Panda Academy: pick an adventure">
  ${img('hub-bg.webp', '', 'ac-bg')}
  <h1 class="sr-only" tabindex="-1">Trash Panda Academy. Pick an adventure!</h1>
  <div class="hub-sign" aria-hidden="true">${img('hub-header.webp')}</div>
  ${H.map(([id, label, card]) => `<button class="ac-hit hub-card" style="${box(card)}" data-learning-pack="${id}" aria-label="${label}" tabindex="-1"></button>`).join('')}
  ${H.map(([id, label, , btnImg, b]) => btn(btnImg, label, `data-learning-pack="${id}"`, b, `hub-btn ${id === 'clean' ? 'hub-go' : ''}`)).join('')}
  ${btn('btn-home', 'Home', 'data-action="home"', [2.2, 3.2, 10.5])}
  ${btn('btn-settings', 'Settings', 'data-action="settings"', [13.3, 3.2, 11.5])}
  ${btn('btn-grownups', 'For grown-ups', 'data-action="parents"', [70.2, 3.2, 13.4])}
  ${btn('btn-teachers', 'For teachers', 'data-action="teachers"', [84.4, 3.2, 13.4])}
  <div class="ac-closet">${closetIcon}</div>
</section>`;
}

/* Level nodes are cut from the map art itself: 0–3 star versions and a grey locked version. */
const NODES = [[16.41, 38.57, 7.81], [25.26, 38.09, 7.94], [34.38, 37.4, 8.07]];
const SOON = [[73.2, 42.5], [84.1, 43], [86.6, 61], [74.7, 69.1], [61.2, 70.8], [48.2, 70.1], [33.7, 75.7]];
export function cleanTownMap(progress, wallet, hud) {
  const done = progress.completed.includes(2);
  const nodes = stages.map((s, i) => {
    const open = unlocked(progress, i), cleared = progress.completed.includes(i), n = cleared ? stageStars(progress.best[i], s.ids.length) : 0;
    return `<button class="ac-node ${open ? '' : 'locked'}" style="${box(NODES[i])}" data-level="${i}" ${open ? '' : 'aria-disabled="true"'} aria-label="Level ${i + 1}: ${s.name}${open ? (cleared ? `, ${n} of 3 stars` : ', ready to play') : ', locked. Finish the level before it.'}">${img(`node${i + 1}_${open ? n : 'locked'}.webp`)}</button>`;
  }).join('');
  const soon = SOON.map(([x, y], i) => `<button class="ac-hit" style="${box([x - 3.4, y - 6, 6.8, 11])}" data-action="${i === 0 ? 'kitchen4' : 'coming-soon'}" aria-label="Level ${i + 4}: coming soon"></button>`).join('');
  return `<section class="screen clean-town-map" aria-label="Clean Town level map">
  ${img(done ? 'map-open.webp' : 'map-locked.webp', '', 'ac-bg')}
  <h1 class="sr-only" tabindex="-1">Clean Town level map</h1>
  ${hud.logo}
  <div class="ac-wallet">${hud.hearts}${hud.coins}</div>
  ${soon}
  <button class="ac-hit" style="${box([13, 55, 17, 33])}" data-action="coming-soon" aria-label="Finish: graduation, coming soon"></button>
  <button class="ac-hit ceremony" style="${box([41.5, 21, 27.5, 40])}" data-action="ceremony" aria-label="${done ? 'Award ceremony: watch Mayor Hoot celebrate' : 'Award ceremony: complete Level 3 to unlock'}"></button>
  <button class="ac-hit" style="${box([4.5, 25, 13, 28])}" data-action="tutorial" aria-label="Rocco: show me how to play"></button>
  ${nodes}
  ${hud.back}${hud.help}${hud.progress}
</section>`;
}

/* Coming-soon pack popups (Kitchen Safety, Street Smart). Notify Me is a demo: nothing is sent. */
const POPS = {
  kitchen4: {name: 'Recycling Rocco’s Kitchen'},
  // Nov 24 popup art (cut out of its background); buttons are separate layers
  kitchen: {ar: 1.4177, x: [86.5, 21, 9, 13.7], notify: [35, 81, 30, 12.4], name: 'Kitchen Safety', line: 'Learn safe kitchen habits and cook with confidence! Coming soon.'},
  online: {ar: 1.4363, x: [87.5, 10, 9, 13.9], notify: [30, 78, 40, 14.7], name: 'Online Safety', line: 'Make smart choices online and learn how to stay safe on the internet! Coming soon.'},
  street: {ar: 1.3964, x: [89.5, 2.5, 9, 13.4], notify: [31, 79, 38, 14.9], name: 'Street Safety', line: 'Practice road safety and learn how to stay safe around traffic! Coming soon.'},
};
export function packPopup(id, notified = false) {
  const p = POPS[id] || POPS.kitchen, k = POPS[id] ? id : 'kitchen';
  const notify = notified
    ? `<div class="ac-notified" style="${box(p.notify)}" role="status">${img('pop-on-list.webp', 'You’re on the list! Demo only: nothing is sent.')}</div>`
    : `<button class="pz-ctl" style="${box(p.notify)}" data-notify="${k}" aria-label="Notify me when ${p.name} is ready">${img(`pop2-notify-${k}.webp`)}</button>`;
  return `<section class="pz-panel ac-pop" style="--ar:${p.ar};--f:.7" role="document" aria-label="${p.name}">
  <h2 id="modal-title" class="sr-only">${p.name}. ${p.line}</h2>${img(`pop2-${k}.webp`, '', 'pz-base')}
  ${notify}
  <button class="pz-ctl pz-x" style="${box(p.x)}" data-action="close" aria-label="Close">${img('pop2-x.webp')}</button>
</section>`;
}

/* Notify Me -> waitlist confirmation popup. Placeholder art until the Waitlist Confirmation base is saved; the X is its real button. */
export function waitlistPopup(id) {
  const p = POPS[id] || POPS.kitchen;
  return `<section class="pz-panel ac-pop ac-waitlist" style="--ar:1.1092;--f:.5" role="document" aria-label="You’re on the list">
  <h2 id="modal-title" class="sr-only">You’re on the list for ${p.name}! We’ll let you know as soon as this adventure is ready. (Demo only: nothing is sent.)</h2>${img('waitlist-base.webp', '', 'pz-base')}<div class="wl-burst" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
  <button class="pz-ctl" style="${box([33, 87.1, 34, 12.9])}" data-action="close" aria-label="Got it">${img('btn-got-it.webp')}</button>
</section>`;
}

/* Level 4: Recycling Rocco's Kitchen, coming soon (map level 4 + after the ending story). Notify Me runs the waitlist sequence. */
export function kitchen4Popup() {
  return `<section class="pz-panel ac-pop ac-k4" style="--ar:1.5133;--f:.64" role="document" aria-label="Level 4: Recycling Rocco’s Kitchen, coming soon">
  <h2 id="modal-title" class="sr-only">Level 4: Recycling Rocco’s Kitchen. Coming soon!</h2>${img('kitchen4-base.webp', '', 'pz-base')}
  <button class="pz-ctl" style="${box([33.5, 74.5, 33, 13.9])}" data-notify="kitchen4" aria-label="Notify me when Recycling Rocco’s Kitchen is ready">${img('kitchen4-notify.webp')}</button>
  <button class="pz-ctl pz-x" style="${box([87.5, 25, 9, 13.9])}" data-action="close" aria-label="Close">${img('kitchen4-x.webp')}</button>
</section>`;
}
