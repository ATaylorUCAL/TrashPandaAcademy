import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {hub,cleanMap,tutorial,kid,packs,packPreview,adultPanel,teacherPanel} from '../src/components/flow.js';
import {questions} from '../src/data/questions.js';
import {createCampaign,normalizeProgress,finishStage} from '../src/game/campaign.js';
import {answer,retry,advance} from '../src/game/engine.js';
import {readAloud,stopReading} from '../src/game/narration.js';

test('Academy exposes one playable pack and honest future previews',()=>{
 assert.equal(packs.filter(p=>p.status==='Play free').length,1);
 assert.match(hub(),/data-learning-pack="clean"/);
 for(const p of packs.filter(p=>p.id!=='clean'))assert.match(packPreview(p.id),/not playable yet/);
 assert.match(teacherPanel(),/do not connect devices/);assert.match(adultPanel(),/no coin purchases or ads/);
});
test('new flow artwork resolves and map locks only the two unreached stages',async()=>{
 const html=cleanMap(normalizeProgress(null),{coins:0});
 assert.equal((html.match(/ disabled/g)||[]).length,2);
 assert.equal((html.match(/data-level=/g)||[]).length,3);
 for(const h of [html,tutorial(),tutorial(true)])for(const m of h.matchAll(/src="([^"]+)"/g))await access(new URL('../'+m[1],import.meta.url));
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
test('read-aloud uses local English only and does not use remote voices',()=>{
 const oldSynth=globalThis.speechSynthesis,oldUtterance=globalThis.SpeechSynthesisUtterance;
 try{
  let spoken=null,cancelled=0;
  globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  globalThis.speechSynthesis={getVoices:()=>[{localService:false,lang:'en-US'}],cancel:()=>cancelled++,speak:s=>spoken=s};
  assert.equal(readAloud('Hi Rocco'),false);assert.equal(spoken,null);
  globalThis.speechSynthesis.getVoices=()=>[{localService:true,lang:'en-CA'}];
  assert.equal(readAloud('Hi Rocco'),true);assert.equal(spoken.text,'Hi Rocco');assert.equal(spoken.lang,'en-CA');
  stopReading();assert.equal(cancelled,2);
 }finally{globalThis.speechSynthesis=oldSynth;globalThis.SpeechSynthesisUtterance=oldUtterance;}
});
