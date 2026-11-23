import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { questions } from '../src/data/questions.js';
import { createGame, answer, advance, retry, shuffle, rank } from '../src/game/engine.js';
import {kid} from '../src/components/flow.js';
import { welcome, play, results } from '../src/components/views.js';
test('16 unique, sourced illustrated questions with existing assets',async()=>{
 assert.equal(questions.length,16); assert.equal(new Set(questions.map(q=>q.id)).size,16);
 assert.equal(questions.filter(q=>q.bin==='blue').length,9);
 assert.equal(questions.filter(q=>q.bin==='green').length,4);
 assert.equal(questions.filter(q=>q.bin==='black').length,2);
 assert.equal(questions.filter(q=>q.bin==='dropoff').length,1);
 assert.ok(questions.at(-1).boss,'the drop-off item is the boss and comes last');
 for(const q of questions){assert.equal(new URL(q.source).hostname,'www.calgary.ca');assert.ok(q.explanation.length>30);await access(new URL('../'+q.asset,import.meta.url));}
});
test('perfect round scores 1600 and ends after final feedback',()=>{
 let s=createGame(questions);
 for(let i=0;i<16;i++){s=answer(s,s.items[s.index].bin);assert.equal(s.phase,'feedback');assert.equal(s.score,(i+1)*100);s=advance(s);}
 assert.equal(s.phase,'results');assert.equal(s.bestStreak,16);assert.equal(s.answers.length,16);assert.equal(s.items.at(-1).id,'tablet');assert.equal(answer(s,'blue'),s);assert.equal(advance(s),s);
});
test('wrong answers earn zero, reset streak, and preserve review records',()=>{
 let s=createGame(questions);s=advance(answer(s,s.items[0].bin));
 const wrong=s.items[1].bin==='blue'?'black':'blue';s=answer(s,wrong);
 assert.equal(s.score,100);assert.equal(s.streak,0);assert.equal(s.bestStreak,1);assert.equal(s.answers[1].chosen,wrong);assert.equal(s.answers[1].correct,false);
});
test('duplicate clicks and invalid inputs cannot change a scored answer',()=>{
 let s=createGame(questions);assert.equal(advance(s),s);assert.equal(answer(s,'purple'),s);
 s=answer(s,s.items[0].bin);assert.equal(answer(s,'black'),s);assert.equal(s.answers.length,1);
});
test('all-wrong round ends at zero and practice scores independently',()=>{
 let s=createGame(questions);for(let i=0;i<16;i++){s=answer(s,s.items[s.index].bin==='blue'?'green':'blue');s=advance(answer(retry(s),s.items[s.index].bin));}
 assert.equal(s.phase,'results');assert.equal(s.score,0);assert.equal(s.bestStreak,0);
 const done=advance(answer(createGame([questions[0]]),questions[0].bin));assert.equal(done.phase,'results');assert.equal(done.score,100);assert.equal(s.score,0);
});
test('shuffle keeps input unchanged and preserves all items',()=>{
 const original=questions.map(q=>q.id), mixed=shuffle(questions,()=>0);assert.deepEqual(questions.map(q=>q.id),original);assert.equal(new Set(mixed).size,16);assert.notDeepEqual(mixed,questions);
});
test('rank boundaries and empty-question guard',()=>{
 assert.equal(rank(12,12),'Master Trash Panda');assert.equal(rank(9,12),'Neighbourhood Hero');assert.equal(rank(6,12),'Sorting Scout');assert.equal(rank(0,12),'Curious Cub');assert.throws(()=>createGame([]));
});
test('every question renders short feedback and retains adult explanation access',()=>{
 assert.match(welcome(0),/aria-label="Play!"/);
 for(const q of questions){let s=createGame([q]);assert.ok(play(s,false).includes(q.title));s=answer(s,q.bin);assert.ok(play(s,false).includes(kid(q)[2]));assert.ok(results(advance(s),false,100).includes('Review my answers')); }
});

test('retry keeps the item, blocks skipping and never awards correction points',()=>{
 let s=createGame([questions[0]]);const bin=s.items[0].bin;
 assert.equal(retry(s),s);
 s=answer(s,'black');assert.equal(advance(s),s);
 for(let n=0;n<3;n++){s=answer(retry(s),'black');assert.equal(s.answers.length,1);assert.equal(s.score,0);assert.equal(advance(s),s);}
 s=answer(retry(s),bin);assert.equal(s.lastAttempt.correct,true);assert.equal(s.lastAttempt.earned,0);assert.equal(s.answers[0].correct,false);assert.equal(s.answers.length,1);assert.equal(retry(s),s);
 assert.match(play(s,false),/Got it on the retry!/);s=advance(s);assert.equal(s.phase,'results');assert.equal(s.score,0);
});
test('wrong feedback offers retry rather than next',()=>{
 const s=answer(createGame([questions[0]]),'black');
 assert.match(play(s,false),/data-action="retry"/);assert.doesNotMatch(play(s,false),/data-action="next"/);
});
