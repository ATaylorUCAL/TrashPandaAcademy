import { questions } from './data/questions.js';
import { createGame, answer, advance, retry } from './game/engine.js';
import { welcome, play, results, help, iconButton, story, storyBeats, howTo } from './components/views.js';
import { closet } from './components/closet.js';
import { normalizeOutfit, selectAccessory } from './game/closet.js';
import { attachDrag } from './game/drag.js';
const main=document.querySelector('main'), modal=document.querySelector('#modal');
let state=null,practice=false,sound=false,audio,best=0,screen='home',outfit=normalizeOutfit(null),storyStep=0;
const storyKey='tpa-story-seen-v1';let storySeen=false;try{storySeen=localStorage.getItem(storyKey)==='1';}catch{}
try{outfit=normalizeOutfit(JSON.parse(localStorage.getItem('tpa-outfit-v1')));}catch{}
const scoreKey='tpa-illustrated-best-v2';
try{best=Math.max(0,Math.min(questions.length*100,Number(localStorage.getItem(scoreKey))||0));}catch{}
const focus=s=>document.querySelector(s)?.focus({preventScroll:true});
const announce=text=>document.querySelector('#announcement').textContent=text;
function canChoose(){return screen==='game'&&state?.phase==='question'&&!modal.open;}
const clearDrag=attachDrag(main,{canDrag:canChoose,onDrop:choose,announce});
function render(){clearDrag();announce('');main.innerHTML=screen==='closet'?closet(outfit):screen==='story'?story(storyStep):screen==='howto'?howTo():!state?welcome(best,outfit):state.phase==='results'?results(state,practice,best):play(state,practice,outfit);}
function start(items=questions,isPractice=false){screen='game';practice=isPractice;state=createGame(items);render();focus('#item-title');}
function tone(correct){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();const t=audio.currentTime;[correct?523:330,correct?659:392].forEach((f,i)=>{const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);osc.frequency.value=f;gain.gain.setValueAtTime(0,t+i*.13);gain.gain.linearRampToValueAtTime(.06,t+i*.13+.02);gain.gain.exponentialRampToValueAtTime(.001,t+i*.13+.22);osc.start(t+i*.13);osc.stop(t+i*.13+.23);});}catch{}}
function choose(bin){if(!canChoose())return;const next=answer(state,bin);if(next===state)return;state=next;tone(state.lastAttempt.correct);render();focus('#feedback');}
function openModal(content){clearDrag();modal.innerHTML=iconButton('close.png','Close','close','modal-close')+content;modal.showModal();}
function settings(){openModal(`<h2 id="modal-title">Settings</h2><p>Little paws. Your pace.</p><button class="setting-toggle" data-action="sound" aria-pressed="${sound}">Sound effects <b>${sound?'On':'Off'}</b></button><button class="text-button" data-action="howto">How to Play</button><button class="text-button" data-action="story">Watch the story again</button><p class="small">Calgary sorting rules · No timer · No account needed</p>`);}
function handle(e){const button=e.target.closest('button');if(!button)return;
 if(button.dataset.accessory){outfit=selectAccessory(outfit,button.dataset.accessory);try{localStorage.setItem('tpa-outfit-v1',JSON.stringify(outfit));}catch{}render();focus(`[data-accessory="${button.dataset.accessory}"]`);announce('Outfit updated.');return;}
 if(button.dataset.bin){choose(button.dataset.bin);return;}
 switch(button.dataset.action){
 case 'start':if(!storySeen){storyStep=0;screen='story';render();focus('#story-title');break;}start();break;
 case 'replay':start();break;
 case 'story-next':storyStep=Math.min(storyBeats.length-1,storyStep+1);render();focus('#story-title');break;
 case 'story-skip':case 'story-done':storySeen=true;try{localStorage.setItem(storyKey,'1');}catch{}screen='howto';state=null;render();focus('.howto-title');break;
 case 'howto':if(modal.open)modal.close();screen='howto';state=null;render();focus('.howto-title');break;
 case 'story':if(modal.open)modal.close();storyStep=0;screen='story';state=null;render();focus('#story-title');break;
 case 'retry':state=retry(state);render();focus('#item-title');break;
 case 'next':state=advance(state);if(state.phase==='results'&&!practice){best=Math.max(best,state.score);try{localStorage.setItem(scoreKey,String(best));}catch{}}render();focus(state.phase==='results'?'h1':'#item-title');break;
 case 'home':modal.close();screen='home';state=null;render();focus('[data-action="start"]');break;
 case 'exit':openModal('<h2 id="modal-title">Back to home?</h2><p>This round will start over when you play again.</p><button class="pink-button" data-action="home">Go home</button><button class="text-button" data-action="close">Keep playing</button>');break;
 case 'practice':{const ids=new Set(state.answers.filter(a=>!a.correct).map(a=>a.id));start(questions.filter(q=>ids.has(q.id)),true);break;}
 case 'closet':screen='closet';state=null;render();focus('h1');break;
 case 'review':openModal('<h2 id="modal-title">Your field notes</h2>'+state.answers.map(a=>{const q=state.items.find(q=>q.id===a.id);return `<article class="review-note"><h3>${a.correct?'✓':'↻'} ${q.title}</h3><p>${q.explanation}</p><a href="${q.source}" target="_blank" rel="noopener noreferrer">City source ↗</a></article>`;}).join(''));break;
 case 'teachers':openModal('<h2 id="modal-title">For Teachers</h2><p>Help learners practise Calgary waste sorting with 12 illustrated items.</p><p>Play together, read each clue, and discuss Rocco’s explanation. Missed items can be retried and practised again after the round.</p><p>Each explanation links to its City of Calgary source.</p>');break;
 case 'parents':openModal('<h2 id="modal-title">For Parents</h2><p>Sort with Rocco at your own pace. Read the clues together, then drag each item into a bin.</p><p>There is no timer. First-try answers earn 100 points, and mistakes are a chance to try again.</p><p>No account is needed. Outfits and the best score are saved on this browser.</p>');break;
 case 'coins':openModal('<h2 id="modal-title">Coin shop</h2><p>Coin purchases are coming later.</p><p>For now, everything in Rocco’s Closet is free to try!</p>');break;
 case 'settings':settings();break;
 case 'help':if(modal.open)modal.close();screen='howto';state=null;render();focus('.howto-title');break;
 case 'close':modal.close();break;
 case 'sound':sound=!sound;button.setAttribute('aria-pressed',String(sound));button.querySelector('b').textContent=sound?'On':'Off';if(sound)tone(true);break;
 }
}
main.addEventListener('click',handle);modal.addEventListener('click',handle);
main.addEventListener('click',e=>{if(e.target.closest('#sorting-item')&&canChoose()){announce('Item selected. Tap a bin, or press 1, 2 or 3.');document.querySelector('#drag-instructions').textContent='Now tap a bin!';}});
document.addEventListener('keydown',e=>{if(!canChoose()||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const bin={'1':'blue','2':'green','3':'black'}[e.key];if(bin){e.preventDefault();choose(bin);}});
render();
