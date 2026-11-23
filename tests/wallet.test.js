import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWallet, earn, buy, canBuy, addPack, makeGate, prices, packs } from '../src/game/wallet.js';
import { levels, levelOf } from '../src/components/views.js';

test('coins are earned at 10 per 100 points and never go negative', () => {
  let w = normalizeWallet(null);
  assert.equal(w.coins, 0); assert.deepEqual(w.owned, ['classic', 'none']);
  w = earn(w, 1600); assert.equal(w.coins, 160);
  assert.equal(normalizeWallet({ coins: -5, owned: ['hack'] }).coins, 0);
  assert.deepEqual(normalizeWallet({ coins: 3, owned: ['hack', 'tiara'] }).owned, ['classic', 'none', 'tiara']);
});
test('buying an accessory deducts its price once and unlocks it', () => {
  let w = earn(normalizeWallet(null), 500);
  assert.ok(canBuy(w, 'tiara')); w = buy(w, 'tiara');
  assert.equal(w.coins, 50 - prices.tiara); assert.ok(w.owned.includes('tiara'));
  assert.ok(!canBuy(w, 'tiara')); assert.equal(buy(w, 'tiara'), w);
  assert.ok(!canBuy(w, 'wings')); assert.equal(buy(w, 'wings').coins, w.coins);
});
test('coin packs add coins and the grown-up gate asks a two-digit multiplication', () => {
  const w = addPack(normalizeWallet(null), 'medium');
  assert.equal(w.coins, packs.find(p => p.id === 'medium').coins);
  assert.equal(addPack(w, 'nope'), w);
  const g = makeGate(() => 0.5); assert.match(g.question, /What is \d\d × \d\?/); assert.equal(g.answer, 16 * 7);
});
test('levels are 5 / 5 / 6 and the boss item lands in the final level', () => {
  assert.deepEqual(levels.map(l => l.count), [5, 5, 6]);
  assert.equal(levelOf(0).level, 0); assert.equal(levelOf(4).level, 0); assert.equal(levelOf(5).level, 1); assert.equal(levelOf(10).level, 2); assert.equal(levelOf(15).level, 2);
  assert.deepEqual(levelOf(7), { level: 1, start: 5, count: 5 });
});
