import {pausePanel,exitPanel,comingPanel,insufficientPanel,retryPanel,coinPanel,teachersPanel,awardLockedPanel,howtoScreen,achievementPanel,progressPanel,settingsPanel,classPanel,gatePanel,coinsAddedPanel,toast,U} from './components/overhaul.js';
import {recordAchievement} from './game/campaign.js';
import {startMusic,stopMusic} from './game/audio.js';
import {createCampaign,normalizeProgress,finishStage,unlocked,heartsLeft,levelStart,stages,refillHearts} from './game/campaign.js';
import {mapView,consequenceView,gameOver,endingView} from './components/campaign.js';
import { questions } from './data/questions.js';
import { createGame, answer, advance, retry, restartLevel } from './game/engine.js';
import { welcome, play, results, help, iconButton, artButton, story, storyBeats, howTo, shop, gate, levelComplete, levelOf } from './components/views.js';
import { normalizeWallet, earn, buy, addPack, makeGate, canBuy, prices } from './game/wallet.js';
import { closet } from './components/closet.js';
import { normalizeOutfit, selectAccessory } from './game/closet.js';
import { attachDrag } from './game/drag.js';
import { applyLayout, startDesignMode } from './dev/design.js';
const main=document.querySelector('main'), modal=document.querySelector('#modal');
let progress=normalizeProgress(null),endingStep=0;try{progress=normalizeProgress(JSON.parse(localStorage.getItem('tpa-progress-v1')));}catch{}
function saveProgress(){try{localStorage.setItem('tpa-progress-v1',JSON.stringify(progress));}catch{}}
let music=false;try{music=localStorage.getItem('tpa-music-v1')==='1';}catch{}
let classroom=null;
let levelDone=0;let state=null,practice=false,sound=false,audio,best=0,screen='home',outfit=normalizeOutfit(null),storyStep=0;
try{sound=localStorage.getItem('tpa-sound-v1')==='1';}catch{}
const storyKey='tpa-story-seen-v1';let storySeen=false;try{storySeen=localStorage.getItem(storyKey)==='1';}catch{}
try{outfit=normalizeOutfit(JSON.parse(localStorage.getItem('tpa-outfit-v1')));}catch{}
const scoreKey='tpa-illustrated-best-v2';
const walletKey='tpa-wallet-v1';let wallet=normalizeWallet(null),roundCoins=0,pendingGate=null;try{wallet=normalizeWallet(JSON.parse(localStorage.getItem(walletKey)));}catch{}
function saveWallet(){try{localStorage.setItem(walletKey,JSON.stringify(wallet));}catch{}}
try{best=Math.max(0,Math.min(questions.length*100,Number(localStorage.getItem(scoreKey))||0));}catch{}
const focus=s=>document.querySelector(s)?.focus({preventScroll:true});
const announce=text=>document.querySelector('#announcement').textContent=text;
function canChoose(){return !matchMedia('(orientation: portrait)').matches&&screen==='game'&&state?.phase==='question'&&!modal.open;}
const clearDrag=attachDrag(main,{canDrag:canChoose,onDrop:choose,announce});
function render(){clearDrag();announce('');renderScreen();if(new URLSearchParams(location.search).has('design'))applyLayout(main);}
function renderScreen(){main.innerHTML=screen==='map'?mapView(progress,wallet):screen==='ending'?endingView(endingStep):screen==='gameover'?gameOver(state,wallet):screen==='game'&&state?.campaign&&state.phase==='feedback'&&!state.lastAttempt.correct?consequenceView(state):screen==='levelup'?levelComplete(state,levelDone):screen==='closet'?closet(outfit,wallet,progress):screen==='story'?story(storyStep):screen==='howto'?howtoScreen():!state?welcome(best,outfit):state.phase==='results'?results(state,practice,best,roundCoins):play(state,practice,{...outfit,badge:progress.badge});}
function openMap(){if(classroom)classroom.player=null;screen='map';state=null;render();focus('h1');}
function startLevel(level){if(!unlocked(progress,level)){openModal('<h2>Keep going!</h2><p>Complete the previous level to unlock this one.</p>');return;}if(modal.open)modal.close();state=createCampaign(questions,level);state.answers=progress.records.slice(0,level).flat();state.score=state.answers.filter(a=>a.correct).length*100;screen='game';practice=false;roundCoins=0;render();focus('#item-title');}
function start(items=questions,isPractice=false){screen='game';practice=isPractice;state=createGame(items);render();focus('#item-title');}
function tone(correct){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const t=audio.currentTime;[correct?523:330,correct?659:392].forEach((f,i)=>{const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);osc.frequency.value=f;gain.gain.setValueAtTime(0,t+i*.13);gain.gain.linearRampToValueAtTime(.06,t+i*.13+.02);gain.gain.exponentialRampToValueAtTime(.001,t+i*.13+.22);osc.start(t+i*.13);osc.stop(t+i*.13+.23);});}catch{}}
function choose(bin){if(!canChoose())return;const next=answer(state,bin);if(next===state)return;state=next;tone(state.lastAttempt.correct);if(!state.classroom){const result=recordAchievement(progress,state.items[state.index],state.lastAttempt.correct);progress=result.progress;saveProgress();result.earned.forEach((id,i)=>setTimeout(()=>showAchievement(id),i*4200));}render();focus('#feedback');}
const nativeClose=HTMLDialogElement.prototype.close;let closeToken=0;
// Popups tween up from below the frame and drop back down when closed.
modal.close=function(){if(!this.open)return;const token=++closeToken;this.classList.add('pz-closing');setTimeout(()=>{if(token!==closeToken)return;this.classList.remove('pz-closing');nativeClose.call(this);},matchMedia('(prefers-reduced-motion: reduce)').matches?0:230);};
function openModal(content){clearDrag();closeToken++;const art=content.includes('pz-panel');modal.className=art?'pz-modal':'';modal.innerHTML=(art?'':iconButton('final/Icon_Close.png','Close','close','modal-close'))+content;if(!modal.open)modal.showModal();else{const panel=modal.firstElementChild;panel?.classList.add('pz-swap');}}
// Only two achievements exist; each slides down, holds, and slides away on its own.
function showAchievement(id){const holder=document.createElement('div');holder.innerHTML=toast(id);const el=holder.firstElementChild;document.body.append(el);setTimeout(()=>el.remove(),3800);}
function classroomPanel(step=0){openModal(classPanel(step));}
function settings(){openModal(settingsPanel(music,sound));}
function handle(e){if(matchMedia('(orientation: portrait)').matches)return;if(music)startMusic();const button=e.target.closest('button');if(!button)return;
 if(button.dataset.classStep!==undefined){classroomPanel(Number(button.dataset.classStep));return;}
 if(button.dataset.level!==undefined){startLevel(Number(button.dataset.level));return;}
 if(button.dataset.badge!==undefined){const n=Number(button.dataset.badge);if(button.dataset.badge==='none'||progress.completed.includes(n)){progress.badge=button.dataset.badge==='none'?null:n;saveProgress();render();}return;}
 if(button.dataset.accessory){outfit=selectAccessory(outfit,button.dataset.accessory);try{localStorage.setItem('tpa-outfit-v1',JSON.stringify(outfit));}catch{}render();focus(`[data-accessory="${button.dataset.accessory}"]`);announce('Outfit updated.');return;}
 if(button.dataset.buy){const id=button.dataset.buy;if(canBuy(wallet,id)){wallet=buy(wallet,id);saveWallet();outfit=selectAccessory(outfit,id);try{localStorage.setItem('tpa-outfit-v1',JSON.stringify(outfit));}catch{}render();announce('Bought and equipped.');focus(`[data-accessory="${id}"]`);}else{openModal(insufficientPanel(prices[id],wallet.coins));}return;}
 if(button.dataset.pack){pendingGate={pack:button.dataset.pack,gate:makeGate()};openModal(gatePanel(pendingGate.gate,pendingGate.pack));setTimeout(()=>focus('.gate-input'),50);return;}
 if(button.dataset.bin){choose(button.dataset.bin);return;}
 switch(button.dataset.action){
 case 'start':if(!storySeen){storyStep=0;screen='story';render();focus('#story-title');break;}openMap();break;
 case 'replay':openMap();break;
 case 'progress':openModal(progressPanel(progress));break;
 case 'achievements':openModal(achievementPanel(progress));break;
 case 'coming-soon':openModal(comingPanel());break;
 case 'ceremony':if(progress.completed.includes(2)){screen='ending';endingStep=0;render();}else openModal(awardLockedPanel());break;
 case 'settings-default':music=false;sound=false;localStorage.setItem('tpa-music-v1','0');localStorage.setItem('tpa-sound-v1','0');stopMusic();settings();break;
 case 'refill':if(screen==='gameover'){const refill=refillHearts(state,wallet);if(refill.state!==state){state=refill.state;wallet=refill.wallet;saveWallet();screen='game';render();}}break;
 case 'demo-ad':openModal('<h2 id="modal-title">Demo reward</h2><p>This simulates a rewarded ad. No advertisement is playing and no money is involved.</p><button class="pink-button" data-action="demo-reward">Simulate completed ad · get 3 hearts</button>');break;
 case 'demo-reward':if(screen==='gameover'&&heartsLeft(state)===0){state={...state,heartBonus:(state.heartBonus||0)+3};modal.close();screen='game';render();}break;
 case 'music':music=!music;try{localStorage.setItem('tpa-music-v1',music?'1':'0');}catch{}music?startMusic():stopMusic();settings();break;
 case 'fullscreen':if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>announce('Fullscreen is unavailable in this browser.'));break;
 case 'classroom':classroomPanel();break;
 case 'class-start':classroom??={scores:[],player:null};classroom.player=['Clever Capybara','Mighty Moose','Speedy Squirrel','Brave Beaver','Cosmic Raccoon'][classroom.scores.length%5]+' '+(classroom.scores.length+1);modal.close();state=createCampaign(questions,0,()=>0.5);state.classroom=true;screen='game';practice=false;roundCoins=0;render();break;
 case 'map':if(modal.open)modal.close();openMap();break;
 case 'restart-current':if(modal.open)modal.close();startLevel(levelOf(state.index).level);break;
 case 'ending-next':if(endingStep<3){endingStep++;render();focus('h1');}else{screen='results';render();focus('h1');}break;
 case 'level-retry':startLevel(levelDone);break;
 case 'level-next':openMap();break;
 case 'story-next':storyStep=Math.min(storyBeats.length-1,storyStep+1);render();focus('#story-title');break;
 case 'story-skip':case 'story-done':storySeen=true;try{localStorage.setItem(storyKey,'1');}catch{}screen='howto';state=null;render();focus('.howto-title');break;
 case 'howto':if(modal.open)modal.close();screen='howto';state=null;render();focus('.howto-title');break;
 case 'story':if(modal.open)modal.close();storyStep=0;screen='story';state=null;render();focus('#story-title');break;
 case 'retry':state=retry(state);render();focus('#item-title');break;
 case 'next':{
 if(!state||state.phase!=='feedback')break;
 if(state.campaign){
  if(heartsLeft(state)===0){if(state.classroom){classroom.scores.push({name:classroom.player,score:state.score});openMap();classroomPanel();break;}screen='gameover';render();focus('h1');break;}
  const level=levelOf(state.index).level, end=state.index===[4,9,15][level];
  if(end){
   const ids=new Set(state.items.slice(levelStart(state.index),state.index+1).map(q=>q.id));
   const right=state.answers.filter(a=>ids.has(a.id)&&a.correct).length;
   if(classroom?.player){classroom.scores.push({name:classroom.player,score:right*100});classroom.player=null;openMap();classroomPanel();break;}
   progress.records[level]=state.answers.filter(a=>ids.has(a.id));
   const reward=finishStage(progress,level,right);progress=reward.progress;wallet={...wallet,coins:wallet.coins+reward.coins};roundCoins=reward.coins;saveWallet();saveProgress();
   best=Math.max(best,state.score);try{localStorage.setItem(scoreKey,String(best));}catch{}
   
   state=advance(state);levelDone=level;
   if(level===2){screen='ending';endingStep=0;}else screen='levelup';
  }else state=advance(state);
 }else {state=advance(state);if(state.phase==='results')roundCoins=0;}
 render();focus(state.phase==='question'?'#item-title':'h1');break;
 }
 case 'home':if(classroom)classroom.player=null;modal.close();screen='home';state=null;render();focus('[data-action="start"]');break;
 case 'exit':openModal(exitPanel());break;
 case 'practice':{const ids=new Set(state.answers.filter(a=>!a.correct).map(a=>a.id));start(questions.filter(q=>ids.has(q.id)),true);break;}
 case 'closet':if(modal.open)modal.close();screen='closet';state=null;render();focus('h1');break;
 case 'review':openModal('<h2 id="modal-title">Your field notes</h2>'+state.answers.map(a=>{const q=state.items.find(q=>q.id===a.id);return `<article class="review-note"><h3>${a.correct?'✓':'↻'} ${q.title}</h3><p>${q.explanation}</p><a href="${q.source}" target="_blank" rel="noopener noreferrer">City source ↗</a></article>`;}).join(''));break;
 case 'teachers':openModal(teachersPanel());break;
 case 'parents':openModal('<h2 id="modal-title">For Parents</h2><p>Sort with Rocco at your own pace. Read the clues together, then drag each item into a bin.</p><p>There is no timer. First-try answers earn 100 points, and mistakes show a consequence and teach the correct rule. Three mistakes end the level attempt.</p><p>No account is needed. Outfits and the best score are saved on this browser.</p>');break;
 case 'coins':if(modal.open)modal.close();openModal(coinPanel(wallet));break;
 case 'reset-prompt':openModal('<h2>Start fresh?</h2><p>This clears this browser’s badges, coins, outfits, best score, and story progress.</p><button class="pink-button" data-action="reset-confirm">Reset everything</button><button class="text-button" data-action="close">Keep my progress</button>');break;
 case 'reset-confirm':for(const key of [storyKey,scoreKey,walletKey,'tpa-progress-v1','tpa-outfit-v1'])localStorage.removeItem(key);progress=normalizeProgress(null);wallet=normalizeWallet(null);outfit=normalizeOutfit(null);best=0;storySeen=false;modal.close();screen='home';state=null;render();break;
 case 'settings':settings();break;
 case 'pause':stopMusic();openModal(pausePanel());break;
 case 'help':if(modal.open)modal.close();screen='howto';state=null;render();focus('.howto-title');break;
 case 'close':modal.close();break;
 case 'sound':sound=!sound;try{localStorage.setItem('tpa-sound-v1',sound?'1':'0');}catch{}settings();if(sound)tone(true);break;
 }
}
main.addEventListener('click',handle);modal.addEventListener('click',handle);
modal.addEventListener('submit',e=>{const form=e.target.closest('.gate-form');if(!form)return;e.preventDefault();const val=Number(new FormData(form).get('answer'));if(pendingGate&&val===pendingGate.gate.answer){wallet=addPack(wallet,pendingGate.pack);saveWallet();const added=wallet;pendingGate=null;openModal(coinsAddedPanel(added.coins));if(screen==='closet')render();}else{form.querySelector('.gate-input').value='';form.classList.add('shake');announce('That answer was not right. Ask a grown-up to try again.');setTimeout(()=>form.classList.remove('shake'),400);}});
main.addEventListener('click',e=>{if(e.target.closest('#sorting-item')&&canChoose()){announce('Item selected. Tap a bin, or press 1, 2 or 3.');document.querySelector('#drag-instructions').textContent='Now tap a bin!';}});
document.addEventListener('keydown',e=>{if(!canChoose()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const bin={'1':'blue','2':'green','3':'black','4':'dropoff'}[e.key];if(bin){e.preventDefault();choose(bin);}});
// Saves made before achievements were counted still earn them: count every correct sort already recorded.
function backfillAchievements(){const right=progress.records.flat().filter(a=>a.correct);progress.stats.rookie=Math.max(progress.stats.rookie,right.length);progress.stats.compost=Math.max(progress.stats.compost,right.filter(a=>a.chosen==='green').length);const earned=['rookie','compost'].filter(id=>!progress.achievements.includes(id)&&progress.stats[id]>=(id==='rookie'?10:5));if(earned.length){progress.achievements.push(...earned);saveProgress();earned.forEach((id,i)=>setTimeout(()=>showAchievement(id),900+i*4000));}}
backfillAchievements();
render();
// Design mode: jump to any screen without playing through.
window.__tpaShow=name=>{modal.open&&modal.close();practice=false;
 if(name==='home'){screen='home';state=null;}
 else if(name==='story'){screen='story';storyStep=0;state=null;}
 else if(name==='howto'){screen='howto';state=null;}
 else if(name==='closet'){screen='closet';state=null;}
 else{screen='game';state=createGame(questions);
  if(name==='correct')state=answer(state,state.items[0].bin);
  if(name==='wrong')state=answer(state,state.items[0].bin==='blue'?'green':'blue');
  if(name==='results'){for(let i=0;i<questions.length;i++){state=answer(state,state.items[state.index].bin);if(state.index+1<questions.length||state.phase!=='results')state=advance(state);}}
 }
 render();};
if(new URLSearchParams(location.search).has('design'))startDesignMode(main);

let restoreModalAfterRotation=false;const portrait=matchMedia('(orientation: portrait)');function syncOrientation(){if(portrait.matches&&modal.open){restoreModalAfterRotation=true;modal.close();}else if(!portrait.matches&&restoreModalAfterRotation){restoreModalAfterRotation=false;modal.showModal();}main.inert=portrait.matches;if(portrait.matches||document.hidden)stopMusic();else if(music)startMusic();}portrait.addEventListener('change',syncOrientation);document.addEventListener('visibilitychange',syncOrientation);syncOrientation();
