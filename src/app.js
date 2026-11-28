import {academyMenu,cleanTownMap,packPopup,waitlistPopup,kitchen4Popup,adultPanel,teacherPanel,kid,listenButton} from './components/flow.js';
import {readAloud,stopReading} from './game/narration.js';
import {ui,pausePanel,exitPanel,comingPanel,insufficientPanel,coinPanel,teachersPanel,awardLockedPanel,howtoScreen,achievementPanel,progressPanel,settingsPanel,classPanel,gatePanel,coinsAddedPanel,toast} from './components/overhaul.js';
import {stopMusic} from './game/audio.js';
import {warmImages} from './game/preload.js';
const startMusic = () => {}; // music removed (Nov 24): the generated tune sounded bad
import {createCampaign,normalizeProgress,finishStage,unlocked,heartsLeft,recordAchievement,hintFor,COINS_PER_CORRECT,ACHIEVEMENT_GOALS} from './game/campaign.js';
import {heartsPill,coinCounter,consequenceView,gameOver,endingView,endingBeats,managerJoke} from './components/campaign.js';
import {sfx,sfxEnabled,preloadSfx} from './game/sfx.js';
import {TUTORIAL_LINE,ALMOST_LINE} from './data/lines.js';
import { questions } from './data/questions.js';
import { createGame, answer, advance, retry } from './game/engine.js';
import { welcome, play, results, iconButton, story, storyBeats, levelComplete } from './components/views.js';
import { normalizeWallet, buy, addPack, makeGate, canBuy, prices } from './game/wallet.js';
import { closet } from './components/closet.js';
import { normalizeOutfit, selectAccessory } from './game/closet.js';
import { attachDrag } from './game/drag.js';
import { applyLayout, startDesignMode } from './dev/design.js';

const main = document.querySelector('main'), modal = document.querySelector('#modal');
const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};
const read = (k, fallback) => { try { return JSON.parse(store.get(k)); } catch { return fallback; } };

const storyKey = 'tpa-story-seen-v1', scoreKey = 'tpa-illustrated-best-v2', walletKey = 'tpa-wallet-v1', progressKey = 'tpa-progress-v1', outfitKey = 'tpa-outfit-v1';
let progress = normalizeProgress(read(progressKey, null));
let wallet = normalizeWallet(read(walletKey, null));
let outfit = normalizeOutfit(read(outfitKey, null));
let music = false, sound = store.get('tpa-sound-v1') !== '0', storySeen = store.get(storyKey) === '1';
let best = Math.max(0, Math.min(questions.length * 100, Number(store.get(scoreKey)) || 0));
let state = null, practice = false, screen = 'home', storyStep = 0, endingStep = 0, levelInfo = null, pendingGate = null, audio;

const saveProgress = () => store.set(progressKey, JSON.stringify(progress));
const saveWallet = () => store.set(walletKey, JSON.stringify(wallet));
const saveOutfit = () => store.set(outfitKey, JSON.stringify(outfit));
const focus = s => document.querySelector(s)?.focus({preventScroll: true});
// Focus rings only for keyboard users: a tap or click hides them, Tab/arrows bring them back.
const root = document.documentElement; root.classList.add('pointer-input');
addEventListener('pointerdown', () => root.classList.add('pointer-input'), true);
addEventListener('keydown', e => { if (['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key) && !e.metaKey && !e.ctrlKey) root.classList.remove('pointer-input'); }, true);
const announce = text => { document.querySelector('#announcement').textContent = text; };
const dressed = () => ({...outfit, badge: progress.badge});

function canChoose() { return !matchMedia('(orientation: portrait)').matches && screen === 'game' && state?.phase === 'question' && !modal.open; }
const clearDrag = attachDrag(main, {canDrag: canChoose, onDrop: bin => choose(bin, true), announce});

let lineKey = null;
function render() { clearDrag(); announce(''); renderScreen(); if (new URLSearchParams(location.search).has('design')) applyLayout(main); autoVoice(); }
function autoVoice() { // each new line is read once, in Rocco's or Ms Hazel's voice
  const line = currentLine(), key = line ? line.join('|') : null;
  if (key === lineKey) return;
  lineKey = key; stopReading();
  if (line && sound) setTimeout(() => { if (lineKey === key && !modal.open) readAloud(...line); }, screen === 'story' || screen === 'ending' ? 450 : 250);
}
function renderScreen() {
  main.innerHTML =
    screen === 'home' ? welcome(best, dressed()) :
    screen === 'packs' ? academyMenu(`<button class="ac-closet-btn" data-action="closet" aria-label="Rocco’s Closet"><img src="public/assets/button-options/closet-blue-icon-v1.png" alt="" draggable="false"></button>`) :
    screen === 'map' ? cleanTownMap(progress, wallet, mapHud()) :
    screen === 'ending' ? endingView(endingStep) :
    screen === 'gameover' ? gameOver(state) :
    screen === 'levelup' ? levelComplete(state, levelInfo, dressed()) :
    screen === 'closet' ? closet(outfit, wallet, progress) :
    screen === 'story' ? story(storyStep) :
    !state ? academyMenu() :
    state.phase === 'feedback' && !state.lastAttempt.correct && !state.tutorial ? consequenceView(state) : // every miss shows its consequence scene
    state.phase === 'results' ? results(state, practice, best, 0, dressed()) :
    play(state, practice, dressed());
}

// Hub -> Clean Town: the camera zooms into the Clean Town card, then the next screen settles in.
// Story/ending page turn: current page slides out left, the next slides in from the right.
let turning = false;
function pageTurn(next) {
  const cur = main.querySelector('.story-screen, .ending-screen');
  if (!cur || turning || matchMedia('(prefers-reduced-motion: reduce)').matches) { next(); return; }
  turning = true; cur.classList.add('page-out'); sfx('page', .55);
  setTimeout(() => { turning = false; next(); main.querySelector('.story-screen, .ending-screen')?.classList.add('page-in'); }, 380);
}
let zooming = false;
function zoomIntoClean(next) {
  const hub = main.querySelector('.academy-menu.hub');
  if (!hub || zooming || matchMedia('(prefers-reduced-motion: reduce)').matches) { next(); return; }
  zooming = true; hub.classList.add('hub-zoom');
  setTimeout(() => { zooming = false; next(); main.querySelector('.screen')?.classList.add('screen-arrive'); }, 620);
}
function mapHud() {
  const L = 'Level_Map_v2_Assets__';
  return {
    logo: `<img class="ac-logo" src="public/assets/brand/logo-book.webp" alt="Trash Panda Academy" draggable="false">`,
    hearts: heartsPill(3, 'ac-hearts'), coins: coinCounter(wallet.coins, 'ac-coins'),
    back: `<button class="ac-map-btn back" data-action="start" aria-label="Back to adventures">${ui(L + 'Button_Back_Purple')}</button>`,
    progress: `<button class="ac-map-btn prog" data-action="progress" aria-label="My progress">${ui(L + 'Button_Progress_Blue')}</button>`,
    help: `<button class="ac-help" data-action="tutorial" aria-label="Show me how to play"><img src="public/assets/academy/btn-help.webp" alt="" draggable="false"></button>`,
  };
}
function openMap() { screen = 'map'; state = null; render(); focus('h1'); }
function startLevel(level) {
  if (!unlocked(progress, level)) { openModal('<h2 id="modal-title">Keep going!</h2><p>Clear the previous level to unlock this one.</p>'); return; }
  if (modal.open) modal.close();
  state = createCampaign(questions, level); screen = 'game'; practice = false; render(); focus('#item-title');
}
function startPractice(items) { screen = 'game'; practice = true; state = createGame(items); render(); focus('#item-title'); }

function tone(correct) { sfx('drop', .5); sfx(correct ? 'correct' : 'wrong', .6, 140); }

function choose(bin, dragged = false) {
  if (!canChoose()) return;
  if (state.tutorial) { // practice: a wrong bin just gets a gentle nudge, no hearts, no coins
    const q = state.items[state.index];
    if (bin !== q.bin) { tone(false); state = {...state, tutorialMsg: ALMOST_LINE}; render(); focus('#item-title'); return; }
    state = {...answer(state, bin), tutorial: true}; tone(true); render(); focus('#feedback'); return;
  }
  const next = answer(state, bin);
  if (next === state) return;
  state = next; tone(state.lastAttempt.correct);
  const q = state.items[state.index];
  if (state.campaign && state.lastAttempt.earned) {   // 10 coins for every first-try correct sort
    wallet = {...wallet, coins: wallet.coins + COINS_PER_CORRECT}; state.coinsEarned += COINS_PER_CORRECT; saveWallet(); sfx('coin', .5, 600);
  }
  if (state.lastAttempt.correct) state.hintFor = null; else if (state.campaign) sfx('heart', .5, 650);
  const result = recordAchievement(progress, q, state.lastAttempt.correct);
  progress = result.progress; saveProgress();
  result.earned.forEach((id, i) => setTimeout(() => showAchievement(id), 600 + i * 4200));
  (dragged ? (_b, _c, f) => f() : dropInto)(bin, state.lastAttempt.correct, () => { render(); main.querySelector('.screen')?.classList.add(state.lastAttempt.correct ? 'fb-arrive' : 'cq-arrive'); focus('#feedback'); });
}
// The item flies into the chosen bin (the bin bounces, or shakes on a miss), then the next scene comes in.
let dropping = false;
function dropInto(bin, correct, then) {
  const item = main.querySelector('#sorting-item'), target = main.querySelector(`[data-bin="${bin}"]`);
  if (!item || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; }
  dropping = true;
  const a = item.getBoundingClientRect(), b = target.getBoundingClientRect();
  item.style.setProperty('--tx', `${b.left + b.width / 2 - (a.left + a.width / 2)}px`); item.style.setProperty('--ty', `${b.top + b.height * .25 - (a.top + a.height / 2)}px`);
  item.classList.add('drop-to'); target.classList.add(correct ? 'bin-yes' : 'bin-no');
  setTimeout(() => { dropping = false; then(); }, correct ? 480 : 620);
}

function finishLevel() {
  const right = state.answers.filter(a => a.correct).length, total = state.items.length, level = state.level;
  progress.records[level] = state.answers.map(a => ({id: a.id, chosen: a.chosen, correct: a.correct}));
  const r = finishStage(progress, level, right);
  progress = r.progress; wallet = {...wallet, coins: wallet.coins + r.bonus}; saveWallet(); saveProgress();
  best = Math.max(best, state.score); store.set(scoreKey, String(best));
  levelInfo = {level, right, total, stars: r.stars, passed: r.passed, coins: state.coinsEarned + r.bonus, newBest: r.newBest};
  screen = 'levelup';
  if (r.passed) { sfx('win', .55, 250); for (let i = 0; i < r.stars; i++) sfx('star', .5, 900 + i * 450); } else sfx('wrong', .5, 250);
}

/* ---------------------------------------------------------------- Popups
 * The dialog closes at once (so the next click always lands), while a copy of the panel
 * drops out of frame on top. Closed popups are emptied so screen readers skip them. */
const nativeClose = HTMLDialogElement.prototype.close;
modal.close = function () {
  if (!this.open) return;
  const panel = this.firstElementChild, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (panel && !reduce) {
    const r = panel.getBoundingClientRect(), ghost = panel.cloneNode(true);
    Object.assign(ghost.style, {position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 4000, pointerEvents: 'none'});
    ghost.classList.add('pz-ghost'); ghost.setAttribute('aria-hidden', 'true'); document.body.append(ghost); setTimeout(() => ghost.remove(), 260);
  }
  nativeClose.call(this); this.innerHTML = ''; this.className = ''; window.scrollTo(0, 0);
};
function openModal(content) {
  stopReading(); lineKey = null; clearDrag(); sfx('popup', .45);
  const art = content.includes('pz-panel');
  const swap = modal.open;
  modal.className = art ? 'pz-modal' : 'text-modal';
  modal.innerHTML = (art ? '' : iconButton('final/Icon_Close.png', 'Close', 'close', 'modal-close')) + content;
  if (!swap) modal.showModal(); else modal.firstElementChild?.classList.add('pz-swap');
}
function showAchievement(id) {
  sfx('star', .5);
  const holder = document.createElement('div'); holder.innerHTML = toast(id);
  const el = holder.firstElementChild; document.body.append(el); setTimeout(() => el.remove(), 3800);
}
function showTutorial(){
  if(modal.open)modal.close();
  screen='game'; practice=false;
  state={...createGame(questions.filter(q=>q.id==='apple')),tutorial:true,tutorialMsg:''};
  render(); focus('#item-title'); demo();
}
function demo(){ // the item glides to the right bin and back, so kids see the move once
  const item=main.querySelector('#sorting-item'),bin=main.querySelector('.tutorial-target');if(!item||!bin)return;
  const a=item.getBoundingClientRect(),b=bin.getBoundingClientRect();
  item.style.setProperty('--dx',`${b.left+b.width/2-(a.left+a.width/2)}px`);item.style.setProperty('--dy',`${b.top+b.height*.3-(a.top+a.height/2)}px`);
  item.classList.remove('demo-move');void item.offsetWidth;item.classList.add('demo-move');
}
function speak(who, text) { if (!readAloud(who, text)) announce(text); }
function currentLine() {
  if (screen === 'story') return ['hazel', storyBeats[storyStep].text];
  if (screen === 'ending') return [endingStep === 0 ? 'hazel' : 'rocco', endingBeats[endingStep][2]];
  if (screen !== 'game' || !state || !state.items) return null;
  const q = state.items[state.index]; if (!q) return null; const t = kid(q);
  if (state.tutorial) return state.phase === 'question' ? ['hazel', state.tutorialMsg || TUTORIAL_LINE] : state.phase === 'feedback' ? ['rocco', 'Yes! ' + t[2]] : null;
  if (state.phase === 'question') return ['rocco', `${t[0]}. ${t[1]} Where does it go?`];
  if (state.phase === 'feedback') return state.lastAttempt.correct ? ['rocco', t[2]] : ['hazel', `Hold up, Rocco! ${managerJoke(q.bin)} ${t[2]}`];
  return null;
}
function speakCurrent() { const line = currentLine(); if (line) speak(...line); }
function settings() { openModal(settingsPanel(music, sound)); }

/* Grown-up gate: shop, demo ad and outside links. A new question every attempt. */
function askGrownUp(purpose, value, error = false) {
  pendingGate = {gate: makeGate(), purpose, value};
  openModal(gatePanel(pendingGate.gate, purpose, error)); setTimeout(() => focus('.gate-input'), 60);
}
function grownUpApproved({purpose, value}) {
  if (purpose === 'link') { const q = questions.find(q => q.id === value); modal.close(); if (q) window.open(q.source, '_blank', 'noopener'); }
}

function parentsPanel() { return adultPanel(); }

function fieldNotes() {
  return '<h2 id="modal-title">Your field notes</h2>' + state.answers.map(a => {
    const q = state.items.find(q => q.id === a.id);
    return `<article class="review-note"><h3>${a.correct ? '✓' : '↻'} ${q.title}</h3><p>${q.explanation}</p><button class="text-button source-inline" data-link="${q.id}">City of Calgary source ↗</button></article>`;
  }).join('');
}

function handle(e) {
  if (matchMedia('(orientation: portrait)').matches) return;
  if (music) startMusic();
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const d = button.dataset;
  if (!d.bin && !d.accessory && !d.buy && !['listen', 'story-next', 'ending-next'].includes(d.action)) sfx('tap', .4);
  if (d.learningPack) {
    if (d.learningPack === 'clean') zoomIntoClean(() => { if (!storySeen) { storyStep = 0; screen = 'story'; state = null; render(); focus('#story-title'); } else if (store.get('tpa-tutorial-v2') !== '1') showTutorial(); else openMap(); });
    else openModal(packPopup(d.learningPack));
    return;
  }
  if (d.notify) { // pack popup shrinks away, then the waitlist popup bounces in with a sparkle burst
    const cur = modal.querySelector('.pz-panel'), id = d.notify;
    const show = () => { openModal(waitlistPopup(id)); const p = modal.querySelector('.ac-waitlist'); p?.classList.remove('pz-swap'); p?.classList.add('wl-in'); announce('You’re on the list. Demo only, nothing is sent.'); };
    if (cur && !matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.classList.add('pz-out'); setTimeout(show, 260); } else show();
    return; }
  if (d.classStep !== undefined) { openModal(classPanel(Number(d.classStep))); return; }
  if (d.level !== undefined) { if (!button.getAttribute('aria-disabled')) startLevel(Number(d.level)); return; }
  if (d.link) { askGrownUp('link', d.link); return; }
  if (d.badge !== undefined) { const n = Number(d.badge); if (d.badge === 'none' || progress.completed.includes(n)) { progress.badge = d.badge === 'none' ? null : n; saveProgress(); render(); } return; }
  if (d.accessory) { outfit = selectAccessory(outfit, d.accessory); saveOutfit(); sfx('equip', .5); render(); focus(`[data-accessory="${d.accessory}"]`); announce('Outfit updated.'); return; }
  if (d.buy) {
    const id = d.buy;
    if (canBuy(wallet, id)) { wallet = buy(wallet, id); saveWallet(); outfit = selectAccessory(outfit, id); saveOutfit(); sfx('coin', .5); sfx('equip', .5, 250); render(); announce('Bought and equipped.'); focus(`[data-accessory="${id}"]`); }
    else openModal(insufficientPanel(prices[id], wallet.coins));
    return;
  }
  if (d.pack) return;
  if (d.bin) { choose(d.bin); return; }
  switch (d.action) {
    case 'listen': speakCurrent(); break;
    case 'tutorial': showTutorial(); break;
    case 'tutorial-done': store.set('tpa-tutorial-v2','1'); state=null; openMap(); break;
    case 'adult-detail':{const q=state?.items[state.index];if(q)openModal(`<h2 id="modal-title">${q.title}</h2><p>${q.explanation}</p><button class="text-button" data-link="${q.id}">City of Calgary source ↗</button>`);break;}
    case 'start': {
      const from = screen, go = () => { screen = 'packs'; state = null; render(); main.querySelector('.hub')?.classList.add(from === 'map' ? 'hub-return' : 'hub-arrive'); focus('h1'); };
      const home = from === 'home' && main.querySelector('.home-screen');
      if (home && !matchMedia('(prefers-reduced-motion: reduce)').matches) { home.classList.add('home-leave'); setTimeout(go, 520); } else go();
      break; }
    case 'replay': case 'level-next': openMap(); break;
    case 'map': if (modal.open) modal.close(); openMap(); break;
    case 'progress': openModal(progressPanel(progress)); break;
    case 'achievements': openModal(achievementPanel(progress)); break;
    case 'coming-soon': openModal(comingPanel()); break;
    case 'kitchen4': openModal(kitchen4Popup()); break;
    case 'ceremony': if (modal.open) modal.close(); if (progress.completed.includes(2)) { screen = 'ending'; endingStep = 0; state = null; render(); focus('h1'); } else openModal(awardLockedPanel()); break;
    case 'ending-next': if (endingStep < 3) pageTurn(() => { endingStep++; render(); focus('h1'); if (endingStep === 3) setTimeout(() => { if (screen === 'ending' && endingStep === 3 && !modal.open) openModal(kitchen4Popup()); }, 1600); }); else openMap(); break;
    case 'level-retry': startLevel(levelInfo?.level ?? 0); break;
    case 'restart-current': if (modal.open) modal.close(); startLevel(state?.level ?? 0); break;
    case 'retry': state = {...retry(state),guided:true}; render(); main.querySelector('.screen')?.classList.add('back-to-game'); focus('#item-title'); break;
    case 'next': setTimeout(() => main.querySelector('.game-screen')?.classList.add('back-to-game'), 0); {
      if (!state || state.phase !== 'feedback') break;
      if (!state.lastAttempt.correct) break; // Correct the item before advancing; never end practice for mistakes.
      state = advance(state);
      if (state.phase === 'results' && state.campaign) finishLevel();
      render(); focus(state.phase === 'question' ? '#item-title' : 'h1');
      break;
    }
    case 'practice': { const ids = new Set(state.answers.filter(a => !a.correct).map(a => a.id)); if (ids.size) startPractice(questions.filter(q => ids.has(q.id))); break; }
    case 'review': openModal(fieldNotes()); break;
    case 'home': modal.close(); screen = 'home'; state = null; render(); focus('[data-action="start"]'); break;
    case 'exit': openModal(exitPanel()); break;
    case 'pause': stopMusic(); openModal(pausePanel()); break;
    case 'close': modal.close(); break;
    case 'closet': if (modal.open) modal.close(); screen = 'closet'; state = null; render(); focus('h1'); break;
    case 'teachers': openModal(teacherPanel()); break;
    case 'classroom': openModal(classPanel(0)); break;
    case 'parents': openModal(parentsPanel()); break;
    case 'parents-shop': openModal(adultPanel()); break;
    case 'settings': settings(); break;
    case 'settings-default': music = false; sound = false; store.set('tpa-music-v1', '0'); store.set('tpa-sound-v1', '0'); stopMusic(); settings(); break;
    case 'music': music = !music; store.set('tpa-music-v1', music ? '1' : '0'); music ? startMusic() : stopMusic(); settings(); break;
    case 'sound': sound = !sound; store.set('tpa-sound-v1', sound ? '1' : '0'); if (!sound) stopReading(); settings(); if (sound) sfx('correct', .6); break;
    case 'fullscreen': if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => announce('Fullscreen is unavailable in this browser.')); break;
    case 'story-next': pageTurn(() => { storyStep = Math.min(storyBeats.length - 1, storyStep + 1); render(); focus('#story-title'); }); break;
    case 'story-skip': case 'story-done': storySeen = true; store.set(storyKey, '1'); showTutorial(); break;
    case 'howto': case 'help': if (modal.open) modal.close(); showTutorial(); break;
    case 'story': if (modal.open) modal.close(); storyStep = 0; screen = 'story'; state = null; render(); focus('#story-title'); break;
    case 'reset-prompt': openModal('<h2 id="modal-title">Start fresh?</h2><p>This clears this browser’s badges, coins, outfits, best score, and story progress.</p><button class="pink-button" data-action="reset-confirm">Reset everything</button><button class="text-button" data-action="close">Keep my progress</button>'); break;
    case 'reset-confirm':
      for (const key of [storyKey, scoreKey, walletKey, progressKey, outfitKey,'tpa-tutorial-v2']) { try { localStorage.removeItem(key); } catch {} }
      progress = normalizeProgress(null); wallet = normalizeWallet(null); outfit = normalizeOutfit(null); best = 0; storySeen = false;
      modal.close(); screen = 'home'; state = null; render(); break;
  }
}
sfxEnabled(() => sound); preloadSfx();
main.addEventListener('click', handle);
modal.addEventListener('click', handle);
modal.addEventListener('submit', e => {
  const form = e.target.closest('.gate-form'); if (!form || !pendingGate) return;
  e.preventDefault();
  const ok = Number(new FormData(form).get('answer')) === pendingGate.gate.answer, gate = pendingGate;
  if (ok) { pendingGate = null; grownUpApproved(gate); }
  else { announce('That answer was not right. Here is a new question for a grown-up.'); askGrownUp(gate.purpose, gate.value, true); }
});
main.addEventListener('click', e => {
  if (e.target.closest('#sorting-item') && canChoose()) { announce('Item selected. Tap a bin, or press 1, 2 or 3.'); document.querySelector('#drag-instructions').textContent = 'Now tap a bin!'; }
});
document.addEventListener('keydown', e => {
  if (!canChoose() || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const bin = {'1': 'blue', '2': 'green', '3': 'black', '4': 'dropoff'}[e.key];
  if (bin) { e.preventDefault(); choose(bin); }
});

// Saves from before achievements were counted still earn them: count every correct sort already recorded.
(function backfillAchievements() {
  const right = progress.records.flat().filter(a => a.correct);
  progress.stats.rookie = Math.max(progress.stats.rookie, right.length);
  progress.stats.compost = Math.max(progress.stats.compost, right.filter(a => a.chosen === 'green').length);
  const earned = ['rookie', 'compost'].filter(id => !progress.achievements.includes(id) && progress.stats[id] >= ACHIEVEMENT_GOALS[id]);
  if (earned.length) { progress.achievements.push(...earned); saveProgress(); earned.forEach((id, i) => setTimeout(() => showAchievement(id), 900 + i * 4000)); }
})();
render();
addEventListener('load', () => setTimeout(warmImages, 600), {once: true});

// Design mode (?design): jump to a screen without playing through.
window.__tpaShow = name => {
  if (modal.open) modal.close();
  practice = false;
  if (name === 'howto' || name === 'tutorial') { showTutorial(); return; }
  if (name === 'packs') { screen = 'packs'; state = null; render(); return; }
  if (['home', 'story', 'closet', 'map'].includes(name)) { screen = name; storyStep = 0; state = null; }
  else {
    screen = 'game'; state = createCampaign(questions, 0);
    if (name === 'correct') state = answer(state, state.items[0].bin);
    if (name === 'wrong') state = answer(state, state.items[0].bin === 'blue' ? 'green' : 'blue');
  }
  render();
};
if (new URLSearchParams(location.search).has('design')) startDesignMode(main);

let restoreModalAfterRotation = false;
const portrait = matchMedia('(orientation: portrait)');
function syncOrientation() {
  if (portrait.matches && modal.open) { restoreModalAfterRotation = modal.innerHTML; nativeClose.call(modal); }
  else if (!portrait.matches && restoreModalAfterRotation) { modal.showModal(); restoreModalAfterRotation = false; }
  main.inert = portrait.matches;
  if (portrait.matches || document.hidden) stopMusic(); else if (music) startMusic();
}
portrait.addEventListener('change', syncOrientation);
document.addEventListener('visibilitychange', syncOrientation);
syncOrientation();
