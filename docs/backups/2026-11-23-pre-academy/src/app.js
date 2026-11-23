import {pausePanel,exitPanel,comingPanel,insufficientPanel,coinPanel,teachersPanel,awardLockedPanel,howtoScreen,achievementPanel,progressPanel,settingsPanel,classPanel,gatePanel,coinsAddedPanel,toast} from './components/overhaul.js';
import {startMusic,stopMusic} from './game/audio.js';
import {createCampaign,normalizeProgress,finishStage,unlocked,heartsLeft,recordAchievement,hintFor,COINS_PER_CORRECT,ACHIEVEMENT_GOALS} from './game/campaign.js';
import {mapView,consequenceView,gameOver,endingView} from './components/campaign.js';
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
let music = store.get('tpa-music-v1') === '1', sound = store.get('tpa-sound-v1') === '1', storySeen = store.get(storyKey) === '1';
let best = Math.max(0, Math.min(questions.length * 100, Number(store.get(scoreKey)) || 0));
let state = null, practice = false, screen = 'home', storyStep = 0, endingStep = 0, levelInfo = null, pendingGate = null, audio;

const saveProgress = () => store.set(progressKey, JSON.stringify(progress));
const saveWallet = () => store.set(walletKey, JSON.stringify(wallet));
const saveOutfit = () => store.set(outfitKey, JSON.stringify(outfit));
const focus = s => document.querySelector(s)?.focus({preventScroll: true});
const announce = text => { document.querySelector('#announcement').textContent = text; };
const dressed = () => ({...outfit, badge: progress.badge});

function canChoose() { return !matchMedia('(orientation: portrait)').matches && screen === 'game' && state?.phase === 'question' && !modal.open; }
const clearDrag = attachDrag(main, {canDrag: canChoose, onDrop: choose, announce});

function render() { clearDrag(); announce(''); renderScreen(); if (new URLSearchParams(location.search).has('design')) applyLayout(main); }
function renderScreen() {
  main.innerHTML =
    screen === 'map' ? mapView(progress, wallet) :
    screen === 'ending' ? endingView(endingStep) :
    screen === 'gameover' ? gameOver(state) :
    screen === 'levelup' ? levelComplete(state, levelInfo, dressed()) :
    screen === 'closet' ? closet(outfit, wallet, progress) :
    screen === 'story' ? story(storyStep) :
    screen === 'howto' ? howtoScreen() :
    !state ? welcome(best, outfit) :
    state.campaign && state.phase === 'feedback' && !state.lastAttempt.correct ? consequenceView(state) :
    state.phase === 'results' ? results(state, practice, best, 0, dressed()) :
    play(state, practice, dressed());
}

function openMap() { screen = 'map'; state = null; render(); focus('h1'); }
function startLevel(level) {
  if (!unlocked(progress, level)) { openModal('<h2 id="modal-title">Keep going!</h2><p>Clear the previous level to unlock this one.</p>'); return; }
  if (modal.open) modal.close();
  state = createCampaign(questions, level); screen = 'game'; practice = false; render(); focus('#item-title');
}
function startPractice(items) { screen = 'game'; practice = true; state = createGame(items); render(); focus('#item-title'); }

function tone(correct) {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const t = audio.currentTime;
    [correct ? 523 : 330, correct ? 659 : 392].forEach((f, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain(); osc.connect(gain); gain.connect(audio.destination); osc.frequency.value = f;
      gain.gain.setValueAtTime(0, t + i * .13); gain.gain.linearRampToValueAtTime(.06, t + i * .13 + .02); gain.gain.exponentialRampToValueAtTime(.001, t + i * .13 + .22);
      osc.start(t + i * .13); osc.stop(t + i * .13 + .23);
    });
  } catch {}
}

function choose(bin) {
  if (!canChoose()) return;
  const next = answer(state, bin);
  if (next === state) return;
  state = next; tone(state.lastAttempt.correct);
  const q = state.items[state.index];
  if (state.campaign && state.lastAttempt.earned) {   // 10 coins for every first-try correct sort
    wallet = {...wallet, coins: wallet.coins + COINS_PER_CORRECT}; state.coinsEarned += COINS_PER_CORRECT; saveWallet();
  }
  if (state.lastAttempt.correct) state.hintFor = null;
  const result = recordAchievement(progress, q, state.lastAttempt.correct);
  progress = result.progress; saveProgress();
  result.earned.forEach((id, i) => setTimeout(() => showAchievement(id), 600 + i * 4200));
  render(); focus('#feedback');
}

function finishLevel() {
  const right = state.answers.filter(a => a.correct).length, total = state.items.length, level = state.level;
  progress.records[level] = state.answers.map(a => ({id: a.id, chosen: a.chosen, correct: a.correct}));
  const r = finishStage(progress, level, right);
  progress = r.progress; wallet = {...wallet, coins: wallet.coins + r.bonus}; saveWallet(); saveProgress();
  best = Math.max(best, state.score); store.set(scoreKey, String(best));
  levelInfo = {level, right, total, stars: r.stars, passed: r.passed, coins: state.coinsEarned + r.bonus, newBest: r.newBest};
  screen = 'levelup';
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
  clearDrag();
  const art = content.includes('pz-panel');
  const swap = modal.open;
  modal.className = art ? 'pz-modal' : 'text-modal';
  modal.innerHTML = (art ? '' : iconButton('final/Icon_Close.png', 'Close', 'close', 'modal-close')) + content;
  if (!swap) modal.showModal(); else modal.firstElementChild?.classList.add('pz-swap');
}
function showAchievement(id) {
  const holder = document.createElement('div'); holder.innerHTML = toast(id);
  const el = holder.firstElementChild; document.body.append(el); setTimeout(() => el.remove(), 3800);
}
function settings() { openModal(settingsPanel(music, sound)); }

/* Grown-up gate: shop, demo ad and outside links. A new question every attempt. */
function askGrownUp(purpose, value, error = false) {
  pendingGate = {gate: makeGate(), purpose, value};
  openModal(gatePanel(pendingGate.gate, purpose, error)); setTimeout(() => focus('.gate-input'), 60);
}
function grownUpApproved({purpose, value}) {
  if (purpose === 'shop') openModal(coinPanel(wallet));
  else if (purpose === 'ad') openModal('<h2 id="modal-title">Demo ad</h2><p>In a real release a grown-up would watch a short, non-tracking ad here. This demo just pretends it finished.</p><p>Reward: <b>one heart</b> and a <b>hint from Rocco</b>, then you sort the same item again.</p><button class="pink-button" data-action="demo-reward">Finish demo ad</button>');
  else if (purpose === 'link') { const q = questions.find(q => q.id === value); modal.close(); if (q) window.open(q.source, '_blank', 'noopener'); }
}

function parentsPanel() {
  return `<h2 id="modal-title">For Parents</h2>
  <p><b>How it plays.</b> Kids sort 16 everyday items into Calgary’s carts across three short levels. A mistake shows a funny consequence, explains the real rule, and then they sort the same item again. Three mistakes end the attempt, and restarting is always free. There is no timer.</p>
  <p><b>Coins and Rocco’s closet.</b> Every item sorted right on the first try earns 10 coins, and beating a best score on a level earns a 20-coin bonus. Coins only buy cosmetics. Every outfit can be earned just by playing.</p>
  <p><b>Coin shop and ads (demo).</b> The coin shop is a demo of how the game could be funded. It never charges money and only opens after a grown-up question. There are no real ads. The “demo ad” on the game-over screen also sits behind a grown-up question and only gives one heart and a hint.</p>
  <p><b>Privacy.</b> No account, no names, no tracking. Progress is saved only in this browser.</p>
  <div class="parent-actions"><button class="pink-button" data-action="parents-shop">Coin shop (grown-ups)</button><button class="text-button" data-action="story">Replay the story</button><button class="text-button" data-action="reset-prompt">Reset progress</button></div>`;
}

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
  if (d.classStep !== undefined) { openModal(classPanel(Number(d.classStep))); return; }
  if (d.level !== undefined) { if (!button.getAttribute('aria-disabled')) startLevel(Number(d.level)); return; }
  if (d.link) { askGrownUp('link', d.link); return; }
  if (d.badge !== undefined) { const n = Number(d.badge); if (d.badge === 'none' || progress.completed.includes(n)) { progress.badge = d.badge === 'none' ? null : n; saveProgress(); render(); } return; }
  if (d.accessory) { outfit = selectAccessory(outfit, d.accessory); saveOutfit(); render(); focus(`[data-accessory="${d.accessory}"]`); announce('Outfit updated.'); return; }
  if (d.buy) {
    const id = d.buy;
    if (canBuy(wallet, id)) { wallet = buy(wallet, id); saveWallet(); outfit = selectAccessory(outfit, id); saveOutfit(); render(); announce('Bought and equipped.'); focus(`[data-accessory="${id}"]`); }
    else openModal(insufficientPanel(prices[id], wallet.coins));
    return;
  }
  if (d.pack) { wallet = addPack(wallet, d.pack); saveWallet(); openModal(coinsAddedPanel(wallet.coins)); if (screen === 'closet' || screen === 'map') render(); return; }
  if (d.bin) { choose(d.bin); return; }
  switch (d.action) {
    case 'start': if (!storySeen) { storyStep = 0; screen = 'story'; state = null; render(); focus('#story-title'); break; } openMap(); break;
    case 'replay': case 'level-next': openMap(); break;
    case 'map': if (modal.open) modal.close(); openMap(); break;
    case 'progress': openModal(progressPanel(progress)); break;
    case 'achievements': openModal(achievementPanel(progress)); break;
    case 'coming-soon': openModal(comingPanel()); break;
    case 'ceremony': if (modal.open) modal.close(); if (progress.completed.includes(2)) { screen = 'ending'; endingStep = 0; state = null; render(); focus('h1'); } else openModal(awardLockedPanel()); break;
    case 'ending-next': if (endingStep < 3) { endingStep++; render(); focus('h1'); } else openMap(); break;
    case 'level-retry': startLevel(levelInfo?.level ?? 0); break;
    case 'restart-current': if (modal.open) modal.close(); startLevel(state?.level ?? 0); break;
    case 'retry': state = retry(state); render(); focus('#item-title'); break;
    case 'next': {
      if (!state || state.phase !== 'feedback') break;
      if (!state.lastAttempt.correct) {            // campaign, out of hearts
        if (state.campaign && heartsLeft(state) === 0) { screen = 'gameover'; render(); focus('[data-action="restart-current"]'); }
        break;
      }
      state = advance(state);
      if (state.phase === 'results' && state.campaign) finishLevel();
      render(); focus(state.phase === 'question' ? '#item-title' : 'h1');
      break;
    }
    case 'demo-ad': if (screen === 'gameover' && !state.adUsed) askGrownUp('ad'); break;
    case 'demo-reward':
      if (screen === 'gameover' && !state.adUsed) {
        const q = state.items[state.index];
        state = retry({...state, heartBonus: (state.heartBonus || 0) + 1, adUsed: true, hintFor: q.id, hint: hintFor(q)});
        modal.close(); screen = 'game'; render(); focus('#item-title');
      }
      break;
    case 'practice': { const ids = new Set(state.answers.filter(a => !a.correct).map(a => a.id)); if (ids.size) startPractice(questions.filter(q => ids.has(q.id))); break; }
    case 'review': openModal(fieldNotes()); break;
    case 'home': modal.close(); screen = 'home'; state = null; render(); focus('[data-action="start"]'); break;
    case 'exit': openModal(exitPanel()); break;
    case 'pause': stopMusic(); openModal(pausePanel()); break;
    case 'close': modal.close(); break;
    case 'closet': if (modal.open) modal.close(); screen = 'closet'; state = null; render(); focus('h1'); break;
    case 'teachers': openModal(teachersPanel()); break;
    case 'classroom': openModal(classPanel(0)); break;
    case 'parents': openModal(parentsPanel()); break;
    case 'parents-shop': askGrownUp('shop'); break;
    case 'settings': settings(); break;
    case 'settings-default': music = false; sound = false; store.set('tpa-music-v1', '0'); store.set('tpa-sound-v1', '0'); stopMusic(); settings(); break;
    case 'music': music = !music; store.set('tpa-music-v1', music ? '1' : '0'); music ? startMusic() : stopMusic(); settings(); break;
    case 'sound': sound = !sound; store.set('tpa-sound-v1', sound ? '1' : '0'); settings(); if (sound) tone(true); break;
    case 'fullscreen': if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => announce('Fullscreen is unavailable in this browser.')); break;
    case 'story-next': storyStep = Math.min(storyBeats.length - 1, storyStep + 1); render(); focus('#story-title'); break;
    case 'story-skip': case 'story-done': storySeen = true; store.set(storyKey, '1'); screen = 'howto'; state = null; render(); focus('.howto-title'); break;
    case 'howto': case 'help': if (modal.open) modal.close(); screen = 'howto'; state = null; render(); focus('.howto-title'); break;
    case 'story': if (modal.open) modal.close(); storyStep = 0; screen = 'story'; state = null; render(); focus('#story-title'); break;
    case 'reset-prompt': openModal('<h2 id="modal-title">Start fresh?</h2><p>This clears this browser’s badges, coins, outfits, best score, and story progress.</p><button class="pink-button" data-action="reset-confirm">Reset everything</button><button class="text-button" data-action="close">Keep my progress</button>'); break;
    case 'reset-confirm':
      for (const key of [storyKey, scoreKey, walletKey, progressKey, outfitKey]) { try { localStorage.removeItem(key); } catch {} }
      progress = normalizeProgress(null); wallet = normalizeWallet(null); outfit = normalizeOutfit(null); best = 0; storySeen = false;
      modal.close(); screen = 'home'; state = null; render(); break;
  }
}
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

// Design mode (?design): jump to a screen without playing through.
window.__tpaShow = name => {
  if (modal.open) modal.close();
  practice = false;
  if (['home', 'story', 'howto', 'closet', 'map'].includes(name)) { screen = name; storyStep = 0; state = null; }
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
