import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {academyMenu,cleanTownMap,packPopup,kid,packs,adultPanel,teacherPanel} from '../src/components/flow.js';
import {questions} from '../src/data/questions.js';
import {createCampaign,normalizeProgress,finishStage} from '../src/game/campaign.js';
import {answer,retry,advance} from '../src/game/engine.js';
import {readAloud,stopReading,voiceFor} from '../src/game/narration.js';

test('Academy exposes one playable pack and honest future previews',()=>{
 assert.equal(packs.filter(p=>p.status==='Play free').length,1);
 const menu=academyMenu();
 for(const id of ['clean','kitchen','street','online'])assert.match(menu,new RegExp(`data-learning-pack="${id}"`));
 for(const id of ['kitchen','street']){assert.match(packPopup(id),/data-notify=/);assert.match(packPopup(id),/data-action="close"/);assert.match(packPopup(id,true),/nothing is sent/);}
 assert.match(teacherPanel(),/do not connect devices/);assert.match(teacherPanel(),/data-action="classroom"/);assert.match(adultPanel(),/No purchases or ads/);
});
test('new flow artwork resolves and map locks only the two unreached stages',async()=>{
 const hud={logo:'',hearts:'',coins:'',back:'',help:'',progress:''};
 const html=cleanTownMap(normalizeProgress(null),{coins:0},hud);
 assert.equal((html.match(/aria-disabled="true"/g)||[]).length,2);
 assert.equal((html.match(/data-level=/g)||[]).length,3);
 assert.match(html,/map-locked\.webp/);
 const done=normalizeProgress({completed:[0,1,2],best:{0:5,1:5,2:6}});
 assert.match(cleanTownMap(done,{coins:0},hud),/map-open\.webp/);
 for(const h of [html,academyMenu(),packPopup('kitchen'),packPopup('street')])for(const m of h.matchAll(/src="([^"]+)"/g))await access(new URL('../'+m[1],import.meta.url));
 for(const q of questions){assert.equal(kid(q).length,3);assert.ok(kid(q).every(Boolean));}
});
test('a struggling child can correct every item without gaining a false pass',()=>{
 let s=createCampaign(questions,0);
 for(let i=0;i<5;i++){
  const q=s.items[s.index],wrong=q.bin==='blue'?'black':'blue';
  s=answer(s,wrong);
  for(let n=0;n<5;n++)s=answer(retry(s),wrong);
  assert.equal(s.mistakes,i+1);assert.equal(s.score,0);
  s=advance(answer(retry(s),q.bin));
 }
 assert.equal(s.phase,'results');assert.equal(s.answers.length,5);
 assert.equal(finishStage(normalizeProgress(null),0,0).passed,false);
});
test('read-aloud plays only the recorded Rocco and Ms Hazel files, never a robot voice',()=>{
 const oldSynth=globalThis.speechSynthesis;let robot=0;
 try{
  globalThis.speechSynthesis={getVoices:()=>[{localService:true,lang:'en-CA'}],cancel(){},speak:()=>robot++};
  assert.equal(readAloud('rocco','A line nobody recorded'),false);
  assert.equal(voiceFor('rocco','A line nobody recorded'),null);
  stopReading();assert.equal(robot,0);
 }finally{globalThis.speechSynthesis=oldSynth;}
});

test('classroom setup never shows the leaderboard until the last step',async()=>{
 const {classPanel}=await import('../src/components/overhaul.js');
 for(const step of [0,1,2]){const h=classPanel(step);assert.doesNotMatch(h,/Leaderboard_v2|pz-lb-pts/);assert.match(h,/Classroom Setup/);}
 assert.match(classPanel(2),/data-class-step="3"/);
 assert.match(classPanel(3),/pz-lb-pts/);
});
