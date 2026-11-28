import {kid,listenButton} from './flow.js';
import {retryPanel, ui} from './overhaul.js';
import {picture,artButton,iconButton,A} from './ui.js';
import {stages,unlocked,heartsLeft,stageStars} from '../game/campaign.js';
import {consequenceFor} from '../data/consequences.js';
/* Level map: the illustrated town (levels 4–10, ceremony stage and Rocco are painted in)
 * plus layered level buttons, sign and controls. Positions are % of the 16:9 map art,
 * measured against the approved Level Map mockups. */
const MAP_NODES = [[10, 39.5], [19.25, 39.5], [28.25, 39.4]];
const COMING = [[65.3, 45.5, 'Level 4'], [75, 43.8, 'Level 5'], [88.1, 31, 'Level 6'], [93.1, 54, 'Level 7'], [83, 69, 'Level 8'], [66, 79.3, 'Level 9'], [47.9, 81.8, 'Level 10']];
export const heartsPill = (n = 3, cls = '') => `<div class="tpa-hearts ${cls}" role="img" aria-label="${n} of 3 hearts">${[0, 1, 2].map(i => `<img src="public/assets/production/heart-${i < n ? 'full' : 'empty'}.png" alt="" draggable="false">`).join('')}</div>`;
export const coinCounter = (coins, cls = '') => `<div class="tpa-coins ${cls}" data-digits="${String(coins).length}" role="img" aria-label="${coins} coins">${ui('HUD__Counter_Coin_Blank')}<b>${coins}</b></div>`;
export function mapView(progress, wallet = {coins: 0}) {
  const done = progress.completed.includes(2), L = 'Level_Map_v2_Assets__';
  const nodes = stages.map((s, i) => {
    const open = unlocked(progress, i), n = progress.completed.includes(i) ? stageStars(progress.best[i], s.ids.length) : 0;
    const [x, y] = MAP_NODES[i];
    const art = open ? `${L}Level_Score_Variants__Level_0${i + 1}_${n}_Star${n === 1 ? '' : 's'}` : `${L}Level_0${i + 1}_Locked`;
    return `<button class="tpa-node ${open ? '' : 'locked'}" style="left:${x}%;top:${y}%" data-level="${i}" ${open ? '' : 'aria-disabled="true"'} aria-label="Level ${i + 1}: ${s.name}${open ? `, ${n} of 3 stars` : ', locked'}">${ui(art)}</button>`;
  }).join('');
  const soon = COMING.map(([x, y, name]) => `<button class="tpa-hit" style="left:${x - 3.6}%;top:${y - 6.4}%;width:7.2%;height:12.8%" data-action="coming-soon" aria-label="${name}: coming soon"></button>`).join('') +
    `<button class="tpa-hit" style="left:24%;top:62%;width:14%;height:30%" data-action="coming-soon" aria-label="Graduation: coming soon"></button>`;
  return `<section class="screen tpa-map" aria-label="Level Map"><h1 class="sr-only" tabindex="-1">Level Map</h1>
  ${ui(L + (done ? 'Level_Map_Final_Unlocked_Ceremony' : 'Level_Map_Final_Locked_Ceremony'), '', 'tpa-map-bg')}
  ${ui('HUD__Trash_Panda_Academy_Logo_Primary', 'Trash Panda Academy', 'tpa-map-logo')}
  ${ui(L + 'Level_Map_Title_Sign', '', 'tpa-map-sign')}
  ${heartsPill(3, 'tpa-map-hearts')}${coinCounter(wallet.coins, 'tpa-map-coins')}
  ${soon}<button class="tpa-hit" style="left:36%;top:15%;width:26%;height:50%" data-action="ceremony" aria-label="${done ? 'Watch the award ceremony' : 'Award ceremony: locked until Level 3 is complete'}"></button>
  ${nodes}
  <button class="tpa-map-btn back" data-action="home" aria-label="Back">${ui(L + 'Button_Back_Purple')}</button>
  <button class="tpa-map-btn prog-btn" data-action="progress" aria-label="My progress">${ui(L + 'Button_Progress_Blue')}</button>
</section>`;
}
export const managerJoke=bin=>bin==='green'?'The worms missed their lunch!':bin==='blue'?'This can become something new!':bin==='dropoff'?'Batteries need a special trip!':'Oops! This belongs in the rubbish!';
export function consequenceView(s){const q=s.items[s.index],c=consequenceFor(q,s.lastAttempt.chosen),hearts=heartsLeft(s);return `<section class="screen consequence-screen" aria-label="Sorting consequence"><img class="cq-notquite" src="public/assets/academy/banner-notquite.webp" alt="Not quite!" draggable="false"><div class="consequence-picture" style="background-image:url('${A}new/${c.file.replace(/\.png$/,'.webp')}')"><img class="consequence-item" src="${q.asset}" alt="${q.title}" style="left:${c.x}%;top:${c.y}%;height:${c.width}%"></div><div class="consequence-dialog cq2"><img class="manager-reaction" src="public/assets/academy/managers/${c.manager.replace('.png','.webp')}" alt="The manager reacts" draggable="false"><div class="cq-text" id="feedback" tabindex="-1"><h1>Hold up, Rocco!</h1><p class="manager-joke">${managerJoke(q.bin)}</p><p class="sorting-rule">${kid(q)[2]}<button class="fb-listen cq-listen art-listen" data-action="listen" aria-label="Hear this again"><img src="public/assets/academy/btn-speaker.webp" alt="" draggable="false"></button></p><button class="fb-why" data-action="adult-detail">For grown-ups · Why?</button></div>${artButton('new/Button_Try_Again.png','Try again','retry','consequence-next')}</div></section>`;}
export function gameOver(s){return `<section class="screen gameover-new">${retryPanel(!s?.adUsed)}</section>`;}
export const endingBeats=[
 ['Ending_01_Town_Awards_Celebration.png','A town-sized thank you!','You helped Rocco clean our town. Thank you!'],
 ['Ending_02_Rocco_Travels_Home.png','Clocking out','Town cleaned! Time to head home.'],
 ['Ending_03_Tidy_Kitchen_Closed.png','Home sweet home','My kitchen is tidy… right?'],
 ['Ending_04_Messy_Kitchen_Reveal.png','Oh. Right.','Oops! More adventures are coming soon.'],
];
export function endingView(step){const [file,title,text]=endingBeats[step];return `<section class="screen ending-screen" aria-label="Ending story"><img class="ending-art" src="${A}new/${file.replace(/\.png$/,'.webp')}" alt="${title}"><div class="ending-card"><h1 tabindex="-1">${title}</h1><p class="say"><span>${text}</span>${listenButton()}</p>${artButton('new/'+(step===3?'Button_Go_to_Map_Green.png':'Button_Next.png'),step===3?'Back to the map':'Next','ending-next')}</div></section>`;}
export function badgesView(progress){return `<fieldset class="badge-wardrobe"><legend>Earned badges</legend><div class="badge-grid"><button class="accessory-card" data-badge="none" aria-label="Remove badge"><span>No badge</span></button>${stages.map((s,i)=>`<button class="accessory-card ${progress.badge===i?'equipped':''}" data-badge="${i}" ${progress.completed.includes(i)?'':'disabled'} aria-label="${s.name} badge${progress.completed.includes(i)?'':', locked'}">${picture('new/'+s.badge+'.png')}<span>${s.name}</span><small>${progress.completed.includes(i)?progress.badge===i?'✓ Wearing':'Wear badge':'Finish level '+(i+1)}</small></button>`).join('')}</div></fieldset>`;}
