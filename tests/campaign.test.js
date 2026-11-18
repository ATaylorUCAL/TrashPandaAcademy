import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {questions} from '../src/data/questions.js';
import {createCampaign,normalizeProgress,finishStage,heartsLeft,unlocked} from '../src/game/campaign.js';
import {answer,advance} from '../src/game/engine.js';
import {consequenceFor} from '../src/data/consequences.js';
test('campaign keeps stable level membership and the tablet last',()=>{
 const a=createCampaign(questions,1,()=>.1),b=createCampaign(questions,1,()=>.8);
 assert.equal(a.index,5);assert.equal(a.items.at(-1).id,'tablet');
 for(const [start,end] of [[0,5],[5,10],[10,16]])assert.deepEqual(a.items.slice(start,end).map(q=>q.id).sort(),b.items.slice(start,end).map(q=>q.id).sort());
});
test('wrong campaign answers advance once and lose exactly one heart',()=>{
 let s=createCampaign(questions);for(let n=0;n<3;n++){s=answer(s,s.items[s.index].bin==='blue'?'black':'blue');assert.equal(heartsLeft(s),2-n);assert.equal(answer(s,'black'),s);if(n<2)s=advance(s);}
 assert.equal(s.answers.length,3);assert.equal(heartsLeft(s),0);
 assert.equal(heartsLeft(createCampaign(questions,1)),3);
});
test('badge unlocks and reward improvements persist without duplicate rewards',()=>{
 let p=normalizeProgress(null);assert.equal(unlocked(p,1),false);
 let r=finishStage(p,0,3);assert.equal(r.coins,30);assert.equal(unlocked(r.progress,1),true);
 r=finishStage(r.progress,0,3);assert.equal(r.coins,0);
 r=finishStage(r.progress,0,5);assert.equal(r.coins,20);
 assert.deepEqual(r.progress.completed,[0]);assert.equal(unlocked(r.progress,2),false);
 assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(r.progress))),r.progress);
});
test('every wrong item/bin combination resolves to existing consequence and manager art',async()=>{
 const seen=new Set();
 for(const q of questions)for(const bin of ['blue','green','black','dropoff'].filter(b=>b!==q.bin)){
 const c=consequenceFor(q,bin);seen.add(c.file);assert.ok(c.joke.length>20);
 await access(new URL('../public/assets/production/new/'+c.file,import.meta.url));await access(new URL('../public/assets/production/new/'+c.manager,import.meta.url));
 }
 assert.equal(seen.size,9);
});

test('coin refill restores three hearts once without erasing wrong answers',async()=>{
 const {refillHearts}=await import('../src/game/campaign.js');
 let s=createCampaign(questions);for(let n=0;n<3;n++){s=answer(s,s.items[s.index].bin==='blue'?'black':'blue');if(n<2)s=advance(s);}
 assert.equal(refillHearts(s,{coins:29}).state,s);
 const r=refillHearts(s,{coins:80,owned:['classic']});assert.equal(r.wallet.coins,50);assert.equal(heartsLeft(r.state),3);assert.equal(r.state.answers,s.answers);
 assert.equal(refillHearts(r.state,r.wallet).wallet,r.wallet);
 const next=answer(advance(r.state),'dropoff');assert.equal(heartsLeft(next),2);
});
test('kitchen save values are bounded and map stars match level celebration',async()=>{
 const {stageStars}=await import('../src/game/campaign.js');
 assert.equal(normalizeProgress({kitchenBest:999,kitchenComplete:true}).kitchenBest,5);
 assert.equal(stageStars(2,5),1);assert.equal(stageStars(3,5),2);assert.equal(stageStars(5,5),3);
});
test('new map renders valid locked and unlocked artwork',async()=>{
 const {mapView}=await import('../src/components/campaign.js');
 for(const p of [normalizeProgress(null),normalizeProgress({completed:[0,1,2],best:[5,5,6]})]){
 const html=mapView(p);for(const match of html.matchAll(/src="([^"]+)"/g))await access(new URL('../'+match[1],import.meta.url));
 }
});
