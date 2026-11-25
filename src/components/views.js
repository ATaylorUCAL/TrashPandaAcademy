import {kid,listenButton} from './flow.js';
import {heartsLeft} from '../game/campaign.js';
import { rank } from '../game/engine.js';
import { picture, artButton, iconButton, art, A } from './ui.js';
import { avatar } from './closet.js';
import { heartsPill } from './campaign.js';
export { picture, artButton, iconButton } from './ui.js';

export const binNames = { blue: 'Recycling', green: 'Compost', black: 'Garbage', dropoff: 'Special drop-off' };
export const levels = [
  { name: 'Neighbourhood', count: 5 },
  { name: 'Park', count: 5 },
  { name: 'Clean Town', count: 6 },
];
export function levelOf(index) {
  let start = 0;
  for (let i = 0; i < levels.length; i++) { if (index < start + levels[i].count) return { level: i, start, count: levels[i].count }; start += levels[i].count; }
  return { level: levels.length - 1, start: start - levels.at(-1).count, count: levels.at(-1).count };
}

/* ------------------------------------------------------------------ Home */
const homeAsset = (file, label, action, cls = '') =>
  `<button class="home-asset ${cls}" data-action="${action}" aria-label="${label}" style="--art:url('../public/assets/button-options/${file}')"></button>`;

export function welcome(best, outfit) {
  return `<section class="screen home-screen" aria-label="Trash Panda Academy home">
  <h1 class="sr-only">Trash Panda Academy</h1>
  <nav class="home-grownups" aria-label="For grown-ups">${homeAsset('for-teachers-v1.png', 'For Teachers', 'teachers')}${homeAsset('for-parents-v1.png', 'For Parents', 'parents')}</nav>
  <div class="home-tools">${iconButton('settings.png', 'Settings', 'settings')}${homeAsset('closet-blue-icon-v1.png', 'Rocco’s Closet', 'closet', 'home-circle')}</div>
  <img class="home-logo" src="public/assets/brand/logo-book.webp" alt="Trash Panda Academy" draggable="false">
  <img class="home-opener" src="public/assets/brand/rocco-home-pink.webp" alt="Rocco in his pink book cap, waving hello" draggable="false">
  <div class="home-actions">${homeAsset('play-reference-v2.png', 'Play!', 'start', 'home-play')}</div>
  <span class="edition-tag">Calgary edition</span>
</section>`;
}

/* ----------------------------------------------------------------- Story */
export const storyBeats = [
  { title: 'Rocco’s first day', text: 'Meet Rocco. Let’s clean our town!' },
  { title: 'Uh oh…', text: 'So much rubbish! Where does it go?' },
  { title: 'He needs YOU', text: 'Pick a bin. Help Rocco sort!' },
];

export function story(step) {
  const beat = storyBeats[step], last = step === storyBeats.length - 1;
  return `<section class="screen story-screen" aria-label="Story, part ${step + 1} of ${storyBeats.length}" style="background-image:url('${art('story/panel-' + (step + 1) + '.jpg')}')">
  <button class="text-button story-skip" data-action="story-skip">Skip ›</button>
  <div class="story-dots" aria-hidden="true">${storyBeats.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
  <div class="story-card">
    <h1 id="story-title" tabindex="-1">${beat.title}</h1>
    <p class="say"><span>${beat.text}</span>${listenButton()}</p>
    ${last ? `${artButton('new/Button_Lets_Go.png','Let’s go!','story-done','story-next')}` : `${artButton('new/Button_Next.png', 'Next', 'story-next', 'story-next')}`}
  </div>
</section>`;
}

/* ----------------------------------------------------------- How to play */
export function howTo() {
  return `<section class="screen howto-screen" aria-label="How to play">
  ${iconButton('back.png', 'Back to home', 'home', 'corner-back')}
  <h1 class="howto-title" tabindex="-1">How to Play</h1>
  <ol class="howto-steps">
    <li><div class="howto-pic"><img src="${A}Item_01_Banana_Peel.png" alt=""><img class="howto-tap" src="${A}final/Gesture_Tap.png" alt=""></div><b>1. Pick it up</b><span>Read Rocco’s clue, then grab the item.</span></li>
    <li><div class="howto-pic"><img src="${A}final/Demo_Item_To_Compost_Bin.png" alt=""></div><b>2. Drag it to a bin</b><span>Or tap a bin. Keys 1, 2, 3 work too!</span></li>
    <li><div class="howto-pic stacked"><img class="howto-tag" src="${A}tag-correct.png" alt=""><img src="${A}final/Rocco_08_Presenting_Teaching.png" alt=""></div><b>3. Learn why</b><span>Rocco explains the rule. Mistakes teach us. Try again. Keep learning.</span></li>
  </ol>
  <div class="howto-bins">
    ${[['recycling', 'Blue · Recycling', 'Empty, clean packaging'], ['compost', 'Green · Compost', 'Food scraps & yard waste'], ['garbage', 'Black · Garbage', 'What can’t be recycled or composted']]
      .map(([k, t, d]) => `<div><img src="${art('bins/guide-' + k + '.png')}" alt=""><b>${t}</b><span>${d}</span></div>`).join('')}
  </div>
  <div class="howto-actions">${homeAsset('play-reference-v2.png', 'Play!', 'start', 'howto-play')}</div>
</section>`;
}

/* ------------------------------------------------------------------ Game */
function heartsFor(s) { return s.campaign ? heartsLeft(s) : 3; }
const levelName = s => s.tutorial ? 'Let’s try together!' : s.classroom ? 'Classroom challenge' : s.campaign ? `Level ${s.level + 1}: ${levels[s.level].name}` : 'Practice round';
const coinIcon = `<img class="coin-ico" src="public/assets/art/shop/coin.png" alt="">`;

function hud(s) {
  const count = s.items.length, hearts = heartsFor(s);
  return `<header class="game-hud">
    <span class="learning-label">🌱 Keep learning</span>
    <div class="level-pill"><span>${levelName(s)}</span>
      <div class="progress" role="progressbar" aria-label="Items sorted" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${s.index}"><i style="width:${100 * s.index / count}%"></i></div>
      <small>${s.tutorial ? 'Rocco will show you!' : `Item ${s.index + 1} of ${count}`}</small></div>
    ${s.tutorial ? '<div class="score tutorial-chip">Practice</div>' : `<div class="score" aria-label="${s.score} points"><b>${s.score}</b><small>PTS</small></div>`}
    ${s.tutorial ? `<button class="tutorial-skip" data-action="tutorial-done">Skip ›</button>` : `${iconButton('final/Icon_Pause.png','Pause','pause','hud-exit')}${iconButton('back.png', 'Back to home', 'exit', 'hud-exit')}`}
  </header>`;
}

export function play(s, practice, outfit) {
  const q = s.items[s.index];
  if (s.phase === 'feedback') return feedback(s, practice, outfit);
  const dressed = outfit?.hat !== 'classic' || outfit?.back !== 'none' || Number.isInteger(outfit?.badge);
  const cleanliness = s.index / s.items.length, finalLevel = s.campaign && s.level === 2;
  const firstBossLook = q.boss && !s.answers.some(a => a.id === q.id);
  const hint = s.tutorial ? `<span class="hint-line">${s.tutorialMsg || 'Drag it to the glowing bin!'}</span>` : s.guided ? `<span class="hint-line">Try the glowing bin!</span>` : s.hintFor === q.id ? `<span class="hint-line">💡 ${s.hint}</span>` : '';
  return `<section class="screen game-screen level-${s.campaign ? s.level : 0} ${q.boss ? 'boss-item' : ''} ${s.tutorial ? 'tutorial-mode' + (s.tutorialMsg ? ' tutorial-retry' : '') : ''}" aria-label="${s.tutorial ? 'Practice with Rocco' : 'Sorting game'}">
  <div class="bg-dirty" style="opacity:${(1 - cleanliness).toFixed(2)}" aria-hidden="true"></div>
  ${hud(s)}
  <div class="coach">
    ${dressed ? avatar(outfit, 'coach-rocco', 'rocco-think-hatless.png') : picture('rocco-think.png', 'Rocco thinking about where this belongs', 'coach-rocco')}
    ${s.tutorial ? '' : picture('thinking-question.png', '', 'thinking-question')}<div class="bubble coach-bubble ${hint ? 'has-hint' : ''}">
      <h1 id="item-title" tabindex="-1">${kid(q)[0]}<br>${hint || `<small class="kid-clue">${kid(q)[1]}</small><span>Where does it go?</span>`}</h1>
    </div>
  </div>
  ${listenButton()}
  ${picture('counter-panel.png', '', 'table')}
  <div class="item-station">
    <button class="draggable-item" id="sorting-item" aria-label="Pick up ${q.title}. Drag to a bin or tap a bin below." aria-describedby="drag-instructions"><img src="${q.asset}" alt="${q.title}" draggable="false"></button>
    <span class="sr-only" id="drag-instructions">Drag it to a bin, or tap a bin.</span>
  </div>
  ${finalLevel ? `<button class="drop-bin dropoff ${s.guided&&q.bin==='dropoff'?'guided-target':''}" data-bin="dropoff" aria-label="Special drop-off, for things that don’t go in any cart. Keyboard 4."><span class="dropoff-sign"><span class="dropoff-icon" aria-hidden="true">🔋</span><b>Special<br>Drop-off</b><small>not for any cart</small></span><span class="drop-label">Drop here!</span></button>` : ''}
  <div class="bins" role="group" aria-label="Drop the item into a bin">
    ${['blue', 'green', 'black'].map((b, i) => `<button class="drop-bin ${b} ${s.guided&&q.bin===b?'guided-target':''}${s.tutorial&&q.bin===b?' tutorial-target':''}" data-bin="${b}" aria-label="${binNames[b]}, ${b} bin. Keyboard ${i + 1}.">${picture(b + '.png')}<span class="drop-label">Drop here!</span></button>`).join('')}
  </div>
  ${firstBossLook ? `<div class="boss-splash" aria-hidden="true"><b>BOSS ROUND!</b><span>Not every item goes in a cart…</span></div><p class="sr-only" role="status">Boss round! This one may not go in any cart.</p>` : ''}
</section>`;
}

const roccoPose = (outfit, pose, fallback, alt, cls) => {
  const dressed = outfit && (outfit.hat !== 'classic' || outfit.back !== 'none' || Number.isInteger(outfit.badge));
  return dressed ? avatar(outfit, cls, `rocco-${pose}-hatless.png`) : picture(fallback, alt, cls);
};

export function feedback(s, practice, outfit) {
  const q = s.items[s.index], correct = s.lastAttempt.correct, earned = s.lastAttempt.earned;
  const tag = correct ? `${A}tag-correct.png` : 'public/assets/academy/banner-notquite.webp';
  const listen = '<button class="fb-listen art-listen" data-action="listen" aria-label="Hear this again"><img src="public/assets/academy/btn-speaker.webp" alt="" draggable="false"></button>';
  // Layout (Anaya's Nov 13 reference): "Correct!" on top, Rocco left, big speech bubble right, chips above it, Next below.
  const layout = (cls, label, tagSrc, tagAlt, chips, text, action, why = true, extra = '') => `<section class="screen feedback-screen fb3 ${cls}" aria-label="${label}">
  ${cls.includes('correct') && !cls.includes('incorrect') ? confetti() : ''}${picture('new/feedback-glow.png','','feedback-glow')}
  <img class="fb-tag" src="${tagSrc}" alt="${tagAlt}">${extra}
  ${correct ? roccoPose(outfit, 'cheer', 'rocco-cheer.png', 'Rocco celebrating', 'fb-rocco') : picture('rocco-oops.png', 'Rocco encouraging you', 'fb-rocco')}
  <div class="fb-right">
    <div class="fb-chips">${chips}</div>
    <div class="fb-bubble ${text.replace(/<[^>]+>/g, '').length > 44 ? 'xlong' : text.length > 35 ? 'long' : ''}" id="feedback" tabindex="-1" aria-label="Rocco says"><p>${text}</p></div>${listen}
    <div class="fb-next">${action}</div>
    ${why ? '<button class="fb-why" data-action="adult-detail">For grown-ups · Why?</button>' : ''}
  </div>
</section>`;
  if (s.tutorial) return layout('correct tutorial-done', 'You did it', `${A}tag-correct.png`, 'You did it!', '<span class="chip retry">You did it!</span>', `Yes! ${kid(q)[2]} Now you know how to play!`, artButton('new/Button_Lets_Go.png', 'Let’s go to the map!', 'tutorial-done'), false);
  const reward = correct ? (earned ? `<div class="reward-chips fb-chip-row" aria-label="Plus ${earned} points${s.campaign && !s.classroom ? ' and 10 coins' : ''}">${earned === 100 ? '<img class="chip-art" src="public/assets/academy/chip-100.webp" alt="">' : `<span class="chip pts">+${earned} pts</span>`}${s.campaign && !s.classroom ? '<img class="chip-art" src="public/assets/academy/chip-10coins.webp" alt="">' : ''}</div>` : `<div class="reward-chips fb-chip-row"><span class="chip retry">Got it on the retry!</span></div>`) : '';
  return layout(`${correct ? 'correct' : 'incorrect'} ${q.boss && correct ? 'boss-cleared' : ''}`, 'Sorting feedback', tag, correct ? 'Correct!' : 'Not quite!',
    reward, kid(q)[2],
    correct ? artButton('new/Button_Next.png', s.index + 1 === s.items.length ? 'See results' : 'Next item', 'next') : artButton('new/Button_Try_Again.png', 'Try again', 'retry'),
    true, q.boss && correct ? '<div class="stamp boss-stamp fb-boss" aria-hidden="true">BOSS CLEARED!</div>' : '');
}

const learnButtons = (missed) => `<div class="learn-actions">${missed ? '<button class="soft-btn" data-action="practice">↻ Practise missed items</button>' : ''}<button class="soft-btn" data-action="review">📒 Review my answers</button></div>`;
const starsRow = stars => `<div class="results-stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map(i => `<img src="${A}gold-star.webp" alt="" class="${i < stars ? '' : 'dim'}">`).join('')}</div>`;
const banner = (stars, perfect) => stars >= 2
  ? `<img class="results-tag" src="${A}tag-great.png" alt="${perfect ? 'Perfect!' : 'Great job!'}">${perfect ? '<div class="stamp perfect-stamp" aria-hidden="true">PERFECT!</div>' : ''}`
  : `<img class="results-tag banner-almost" src="public/assets/academy/banner-almost.webp" alt="Almost there!" draggable="false">`;

/* Practice rounds (missed items only). */
export function results(s, practice, best, coinsEarned = 0, outfit) {
  const right = s.answers.filter(a => a.correct).length, total = s.items.length, stars = Math.min(3, right === total ? 3 : right >= total * .6 ? 2 : right >= total * .4 ? 1 : 0);
  return resultsLayout({cls: 'result-screen practice-results', label: 'Practice results', happy: stars >= 2, stars, perfect: right === total,
    sr: `Practice done: ${right} of ${total} right on the first try.`, title: `Practice: <b>${right}/${total}</b>`,
    line: right === total ? 'You’ve got these now!' : 'Keep practising, you’re learning!',
    buttons: [artButton('new/Button_Go_to_Map_Green.png', 'Go to Map', 'map')], missed: right < total, outfit});
}

/* End of a campaign level: honest about the result. Passing needs 2+ stars. */
export function levelComplete(s, info, outfit) {
  const { level, right, total, stars, passed, coins, newBest } = info, perfect = right === total, next = levels[level + 1];
  const needed = Math.ceil(total * .6);
  const line = passed ? (level < 2 ? `Next up: ${next.name}` : 'Award ceremony unlocked!') : `Get ${needed} of ${total} right to clear this level.`;
  const primary = passed
    ? (level < 2 ? artButton('new/Button_Go_to_Map_Green.png', 'Go to map', 'level-next') : `<button class="soft-btn big gold rs-ceremony" data-action="ceremony">🏆 Award Ceremony</button>`)
    : `<button class="art-button" data-action="level-retry" aria-label="Try this level again"><img src="public/assets/academy/btn-try-again-green.webp" alt="" draggable="false"></button>`;
  const secondary = passed ? artButton('new/Button_Restart_Level.png', 'Play this level again', 'level-retry') : artButton('new/Button_Go_to_Map_Green.png', 'Go to map', 'level-next');
  return resultsLayout({cls: `levelup-screen level-${level} ${passed ? '' : 'not-passed'}`, label: `Level ${passed ? 'complete' : 'result'}`, happy: passed, stars, perfect,
    sr: `${passed ? (perfect ? 'Perfect!' : 'Great job!') : 'Almost there!'} Level ${level + 1}: ${right} of ${total} right on the first try. ${stars} of 3 stars.`,
    title: `Level ${level + 1}${passed ? ' clean!' : ':'} <b>${right}/${total}</b>`, line,
    extra: `<p class="rs-points">${s.score} pts <span class="rs-dot">·</span> ${coinIcon} +${coins}${newBest ? ' <span class="rs-dot">·</span> New best!' : ''}</p>`,
    buttons: [primary, secondary], missed: !perfect, outfit});
}

/* Shared results layout: banner, Rocco left; stars, score card and two button rows on the right. */
function resultsLayout({cls, label, happy, stars, perfect, sr, title, line, extra = '', buttons, missed, outfit}) {
  return `<section class="screen rs2 ${cls}" aria-label="${label}">
  ${happy ? sparkle() + confetti() : ''}
  <div class="rs-banner">${banner(happy ? Math.max(stars, 2) : stars, perfect)}</div>
  <h1 class="sr-only" tabindex="-1">${sr}</h1>
  ${happy ? roccoPose(outfit, 'medal', 'rocco-medal.png', 'Rocco holding a recycling medal', 'rs-rocco') : picture('rocco-oops.png', 'Rocco cheering you on', 'rs-rocco')}
  <div class="rs-right">
    ${starsRow(stars)}
    <div class="rs-card"><p class="rs-title">${title}</p><p class="rs-line">${line}</p>${extra}</div>
    <div class="rs-row rs-main">${buttons.join('')}</div>
    <div class="rs-row rs-learn">${missed ? '<button class="art-button" data-action="practice" aria-label="Practise missed items"><img src="public/assets/academy/btn-practise.webp" alt="" draggable="false"></button>' : ''}<button class="art-button" data-action="review" aria-label="Review my answers"><img src="public/assets/academy/btn-review.webp" alt="" draggable="false"></button></div>
  </div>
</section>`;
}

/* Settings-modal version of help, kept short. */
export function help() {
  return `<h2 id="modal-title">How to Play</h2>${picture('demo-drag.png', 'Drag an item into a bin', 'help-demo')}<ol><li><b>Read Rocco’s clue</b> about the item.</li><li><b>Drag the item</b> to a bin, or tap a bin. Keys <b>1</b> recycling, <b>2</b> compost, <b>3</b> garbage.</li><li><b>Learn why.</b> 100 points on your first try. Missed it? Try again, then move on.</li></ol><p class="small">No timer. Take your time!</p><button class="text-button" data-action="howto">See the picture guide</button>`;
}

/* ------------------------------------------------------------------ Shop */
import { packs } from '../game/wallet.js';
export function shop(wallet) {
  return `<div class="shop"><h2 id="modal-title">Coin Shop</h2>
  <p class="shop-balance">You have <b>${wallet.coins}</b> coins</p>
  <div class="packs">${packs.map(p => `<button class="pack ${p.best ? 'best' : ''}" data-pack="${p.id}" aria-label="${p.name}: ${p.coins} coins for ${p.price}">
    ${p.best ? `<img class="pack-badge" src="${art('shop/badge-best-value.png')}" alt="Best value">` : ''}
    <img src="${art('shop/' + p.asset)}" alt=""><b>${p.coins} coins</b><span>${p.name}</span><em>${p.price}</em></button>`).join('')}</div>
  <p class="shop-demo">Demo only. Nothing is ever charged. A grown-up question keeps little paws out.</p>
  <p class="small">Coins only buy outfits for Rocco. Earn 10 coins for each correct answer when you complete a level. Improving a completed level earns the difference.</p></div>`;
}
export function gate(g, packId) {
  return `<div class="gate"><h2 id="modal-title">Ask a grown-up</h2>
  <p>To continue, a parent or teacher answers:</p>
  <p class="gate-q">${g.question}</p>
  <form class="gate-form" data-pack="${packId}"><input class="gate-input" name="answer" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Your answer" required><button class="art-button gate-check" type="submit" aria-label="Check answer">${picture('new/Button_Check.png')}</button></form>
  <p class="small">This is a demo purchase. No money changes hands.</p></div>`;
}

/* Decorative stars scattered around the Great Job banner. */
const sparkle = () => `<div class="sparkles" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(i => `<img class="sparkle s${i}" src="${A}gold-star.webp" alt="">`).join('')}</div>`;

/* --------------------------------------------------------- Level complete */
function confetti() { return `<div class="confetti" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--x:${(i*37)%100}%;--delay:${(i%6)*.08}s;--hue:${i*43}deg"></i>`).join('')}</div>`; }
function levelMap(done) { return `<ol class="level-map" aria-label="Level progress">${levels.map((l,i)=>`<li class="${i<=done?'complete':''} ${i===done+1?'current':''}"><span>${i<=done?'✓':i+1}</span>${l.name}</li>`).join('')}</ol>`; }
