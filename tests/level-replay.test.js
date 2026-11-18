import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, answer, advance, restartLevel } from '../src/game/engine.js';
test('replaying a level keeps earlier scores and removes the replayed answers', () => {
 const items = Array.from({length: 16}, (_, i) => ({id: String(i), bin: 'blue'}));
 let state = createGame(items, () => .5);
 for(let i=0;i<10;i++) state=advance(answer(state,'blue'));
 state=restartLevel(state,5);
 assert.equal(state.index,5); assert.equal(state.score,500); assert.equal(state.answers.length,5);
 state=answer(state,'blue'); assert.equal(state.score,600);
});
