import {heartsLeft} from '../game/campaign.js';
import { rank } from '../game/engine.js';
import { picture, artButton, iconButton, art, A } from './ui.js';
import { avatar } from './closet.js';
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
  <div class="home-tools">${iconButton('settings.png', 'Settings', 'settings')}${iconButton('new/Button_Map_Circular.png','Town map','map')}${homeAsset('coin-shop-blue-v3.png', 'Coin shop', 'coins', 'home-circle')}${homeAsset('closet-blue-icon-v1.png', 'Rocco’s Closet', 'closet', 'home-circle')}</div>
  ${picture('logo.png', 'Trash Panda Academy', 'home-logo')}
  <img class="home-opener" src="public/assets/button-options/rocco-opener-v1.png" alt="Rocco smiling and welcoming you" draggable="false">
  <div class="home-actions">${homeAsset('play-reference-v2.png', 'Play!', 'start', 'home-play')}${homeAsset('how-to-play-reference-v2.png', 'How to Play', 'help', 'home-help')}</div>
  <span class="edition-tag">Calgary edition</span>
</section>`;
}

/* ----------------------------------------------------------------- Story */
export const storyBeats = [
  { title: 'Rocco’s first day', text: 'Rocco just got his very first job: sorting the town’s waste. He has a cap, a vest, and a clipboard!' },
  { title: 'Uh oh…', text: 'But banana peels, boxes, bottles, cans… everything looks the same to Rocco. Where does it all go?!' },
  { title: 'He needs YOU', text: 'There are three carts: blue, green and black. Help Rocco put every item in the right one!' },
];

export function story(step) {
  const beat = storyBeats[step], last = step === storyBeats.length - 1;
  return `<section class="screen story-screen" aria-label="Story, part ${step + 1} of ${storyBeats.length}" style="background-image:url('${art('story/panel-' + (step + 1) + '.jpg')}')">
  <button class="text-button story-skip" data-action="story-skip">Skip ›</button>
  <div class="story-dots" aria-hidden="true">${storyBeats.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
  <div class="story-card">
    <h1 id="story-title" tabindex="-1">${beat.title}</h1>
    <p>${beat.text}</p>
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
    <li><div class="howto-pic stacked"><img class="howto-tag" src="${A}tag-correct.png" alt=""><img src="${A}final/Rocco_08_Presenting_Teaching.png" alt=""></div><b>3. Learn why</b><span>Rocco explains the rule. Mistakes teach us. Three hearts per level.</span></li>
  </ol>
  <div class="howto-bins">
    ${[['recycling', 'Blue · Recycling', 'Empty, clean packaging'], ['compost', 'Green · Compost', 'Food scraps & yard waste'], ['garbage', 'Black · Garbage', 'What can’t be recycled or composted']]
      .map(([k, t, d]) => `<div><img src="${art('bins/guide-' + k + '.png')}" alt=""><b>${t}</b><span>${d}</span></div>`).join('')}
  </div>
  <div class="howto-actions">${homeAsset('play-reference-v2.png', 'Play!', 'start', 'howto-play')}</div>
</section>`;
}

/* ------------------------------------------------------------------ Game */
function heartsFor(s) {
  if(s.campaign)return heartsLeft(s);
  const { start, count } = levelOf(s.index);
  const wrong = s.answers.slice(start, start + count).filter(a => !a.correct).length;
  return Math.max(0, 3 - wrong);
}
function hud(s, practice) {
  const { level, start, count } = levelOf(s.index), hearts = heartsFor(s);
  return `<header class="game-hud">
    <div class="hearts" role="img" aria-label="${hearts} of 3 hearts">${[0, 1, 2].map(i => `<img src="${A}heart-full.png" class="${i < hearts ? '' : 'heart-lost'}" alt="">`).join('')}</div>
    <div class="level-pill"><span>${s.quest?'Bonus: Rocco’s Kitchen':s.classroom?'Classroom challenge':practice ? 'Practice round' : `Level ${level + 1}: ${levels[level].name}`}</span>
      <div class="progress" role="progressbar" aria-label="Items sorted" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${s.index-start}"><i style="width:${100 * (s.index-start) / count}%"></i></div>
      <small>Item ${s.index-start+1} of ${count}</small></div>
    <div class="score"><img src="${A}gold-star.png" alt=""><span>${s.score}</span><span class="sr-only">points</span></div>
    ${iconButton('final/Icon_Pause.png','Pause','pause','hud-exit')}${iconButton('back.png', 'Back to home', 'exit', 'hud-exit')}
  </header>`;
}

export function play(s, practice, outfit) {
  const q = s.items[s.index], done = s.phase === 'feedback', { level } = levelOf(s.index);
  if (done) return feedback(s, practice);
  const dressed = outfit?.hat !== 'classic' || outfit?.back !== 'none' || Number.isInteger(outfit?.badge);
  const { start, count } = levelOf(s.index), cleanliness = (s.index - start) / count;
  const finalLevel = level === levels.length - 1;
  return `<section class="screen game-screen level-${level} ${s.quest?'kitchen-screen':''}" aria-label="Sorting game">
  <div class="bg-dirty" style="opacity:${(1 - cleanliness).toFixed(2)}" aria-hidden="true"></div>
  ${hud(s, practice)}
  <div class="coach">
    ${dressed ? avatar(outfit, 'coach-rocco', 'rocco-think-hatless.png') : picture('rocco-think.png', 'Rocco thinking about where this belongs', 'coach-rocco')}
    ${picture('thinking-question.png', '', 'thinking-question')}<div class="bubble coach-bubble">
      <h1 id="item-title" tabindex="-1">${q.title}!<br><span>Where does it go?</span></h1>
    </div>
  </div>
  ${picture('counter-panel.png', '', 'table')}
  <div class="item-station">
    <button class="draggable-item" id="sorting-item" aria-label="Pick up ${q.title}. Drag to a bin or tap a bin below." aria-describedby="drag-instructions"><img src="${q.asset}" alt="${q.title}" draggable="false"></button>
    <span class="sr-only" id="drag-instructions">Drag it to a bin, or tap a bin.</span>
  </div>
  ${finalLevel ? `<button class="drop-bin dropoff" data-bin="dropoff" aria-label="Special drop-off. Keyboard 4."><span class="dropoff-sign"><b>Drop-off</b><small>not for any cart</small></span><span class="drop-label">Drop here!</span></button>` : ''}
  <div class="bins" role="group" aria-label="Drop the item into a bin">
    ${['blue', 'green', 'black'].map((b, i) => `<button class="drop-bin ${b}" data-bin="${b}" aria-label="${binNames[b]}, ${b} bin. Keyboard ${i + 1}.">${picture(b + '.png')}<span class="drop-label">Drop here!</span></button>`).join('')}
  </div>
</section>`;
}

export function feedback(s) {
  const q = s.items[s.index], correct = s.lastAttempt.correct;
  const tag = correct ? `${A}tag-correct.png` : art('ui/tag-not-quite.png');
  return `<section class="screen feedback-screen ${correct ? 'correct' : 'incorrect'}" aria-label="Sorting feedback">
  ${correct ? confetti() : ''}<img class="feedback-tag" src="${tag}" alt="${correct ? 'Correct!' : 'Not quite!'}">
  ${picture('new/feedback-glow.png','','feedback-glow')}${picture(correct ? 'rocco-cheer.png' : 'rocco-oops.png', 'Rocco ' + (correct ? 'celebrating' : 'encouraging you'), 'feedback-rocco')}
  <div class="feedback-content"><div class="bubble feedback-bubble" id="feedback" tabindex="-1" aria-label="Answer explanation">
    <p>${correct ? 'Nice! ' : 'Oops! '}${q.explanation}</p>
  </div>
  <div class="feedback-action">${correct ? artButton('new/Button_Next.png', s.index + 1 === s.items.length ? 'See results' : 'Next item', 'next') : artButton('new/Button_Try_Again.png', 'Try again', 'retry')}</div></div>
</section>`;
}

export function results(s, practice, best, coinsEarned = 0) {
  const right = s.answers.filter(a => a.correct).length, total = s.items.length;
  const stars = right === total ? 3 : right >= total * .75 ? 2 : right >= total * .5 ? 1 : 0;
  return `<section class="screen result-screen" aria-label="Round results">
  ${sparkle()}${confetti()}
  <img class="results-tag" src="${A}tag-great.png" alt="">
  <h1 class="sr-only" tabindex="-1">Great job! ${rank(right, total)}</h1>
  <div class="results-stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map(i => `<img src="${A}gold-star.png" alt="" class="${i < stars ? '' : 'dim'}">`).join('')}</div>
  ${picture('rocco-medal.png', 'Rocco holding a recycling medal', 'results-rocco')}
  <div class="bubble pill results-bubble">
    <p class="results-total">You sorted <b>${right}/${total}</b></p>
    <p class="results-rank">${rank(right, total)}</p>
    <p class="results-points">${s.score} points${practice||s.quest ? '' : ` · Best ${best}`}${coinsEarned ? ` · +${coinsEarned} coins this level` : ''}</p>
  </div>
  <div class="result-actions">
    ${artButton('new/Button_Go_to_Map_Green.png','Go to Map','map')}
    ${artButton('home-nov13.png', 'Home', 'home')}
    <div class="result-links">
      ${right < total ? '<button class="text-button" data-action="practice">Practise missed items</button>' : ''}
      <button class="text-button" data-action="review">Review my answers</button>
      <button class="text-button" data-action="closet">Dress up Rocco</button>
    </div>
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
const sparkle = () => `<div class="sparkles" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(i => `<img class="sparkle s${i}" src="${A}gold-star.png" alt="">`).join('')}</div>`;

/* --------------------------------------------------------- Level complete */
export function levelComplete(s, finishedLevel) {
  const { start, count } = { start: levels.slice(0, finishedLevel).reduce((n, l) => n + l.count, 0), count: levels[finishedLevel].count };
  const right = s.answers.slice(start, start + count).filter(a => a.correct).length;
  const stars = right === count ? 3 : right >= count * .6 ? 2 : 1;
  const next = levels[finishedLevel + 1];
  return `<section class="screen levelup-screen level-${finishedLevel}" aria-label="Level complete">
  ${sparkle()}${confetti()}
  <img class="results-tag" src="${A}tag-great.png" alt="Great job!">
  <div class="results-stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map(i => `<img src="${A}gold-star.png" alt="" class="${i < stars ? '' : 'dim'}">`).join('')}</div>
  ${picture('rocco-medal.png', 'Rocco holding a recycling medal', 'results-rocco')}
  <div class="bubble pill results-bubble">
    <p class="results-total">Level ${finishedLevel + 1} clean! <b>${right}/${count}</b></p>
    <p class="results-rank">Next up: ${next.name}</p>
  </div>
  ${picture('new/'+['Badge_01_Neighbourhood','Badge_02_Park','Badge_03_Clean_Town'][finishedLevel]+'.png','New badge earned','earned-badge')}<div class="result-actions">${artButton('new/Button_Go_to_Map_Green.png', 'Go to map', 'level-next')}${artButton('new/Button_Restart_Level.png', 'Play this level again', 'level-retry')}</div>
</section>`;
}

function confetti() { return `<div class="confetti" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="--x:${(i*37)%100}%;--delay:${(i%6)*.08}s;--hue:${i*43}deg"></i>`).join('')}</div>`; }
function levelMap(done) { return `<ol class="level-map" aria-label="Level progress">${levels.map((l,i)=>`<li class="${i<=done?'complete':''} ${i===done+1?'current':''}"><span>${i<=done?'✓':i+1}</span>${l.name}</li>`).join('')}</ol>`; }
