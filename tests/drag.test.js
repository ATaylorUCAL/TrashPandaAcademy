import test from 'node:test';
import assert from 'node:assert/strict';
import { findDropTarget } from '../src/game/drag.js';
const targets=[{bin:'blue',rect:{left:10,right:110,top:200,bottom:300}},{bin:'green',rect:{left:130,right:230,top:200,bottom:300}},{bin:'black',rect:{left:250,right:350,top:200,bottom:300}}];
test('drop picks the bin under pointer, including edges',()=>{assert.equal(findDropTarget(50,250,targets),'blue');assert.equal(findDropTarget(230,300,targets),'green');assert.equal(findDropTarget(300,210,targets),'black');});
test('drop in a gap or outside all bins is not an answer',()=>{for(const [x,y] of [[120,250],[0,0],[50,199],[360,301]])assert.equal(findDropTarget(x,y,targets),null);assert.equal(findDropTarget(50,250,[]),null);});
