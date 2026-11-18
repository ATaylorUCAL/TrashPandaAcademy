import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {accessories,normalizeOutfit,selectAccessory} from '../src/game/closet.js';
import {closet,avatar} from '../src/components/closet.js';
test('corrupt saved outfits fall back to safe known selections',()=>{
 assert.deepEqual(normalizeOutfit(null),{hat:'classic',back:'none'});
 assert.deepEqual(normalizeOutfit({hat:'missing',back:'wings'}),{hat:'classic',back:'wings'});
 assert.deepEqual(normalizeOutfit({hat:'heart',back:'blue'}),{hat:'classic',back:'none'});
});
test('accessories change one slot without losing another',()=>{
 let a=selectAccessory({hat:'classic',back:'none'},'blue');a=selectAccessory(a,'heart');assert.deepEqual(a,{hat:'blue',back:'heart'});
 assert.deepEqual(selectAccessory(a,'none'),{hat:'blue',back:'none'});
 assert.deepEqual(selectAccessory(a,'invalid'),a);
});
test('all closet assets exist and selected styles render consistently',async()=>{
 for(const a of accessories)if(a.asset)await access(new URL('../public/assets/production/'+a.asset,import.meta.url));
 const html=closet({hat:'blue',back:'heart'});
 assert.equal((html.match(/aria-pressed="true"/g)||[]).length,2);
 assert.ok(html.includes('Overlay_Equipped'));
 assert.ok(avatar({hat:'blue',back:'heart'}).includes('Blue Star Cap with Heart Backpack'));
});
