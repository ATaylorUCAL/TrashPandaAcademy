import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {questions} from '../src/data/questions.js';
import {createCampaign,normalizeProgress,finishStage,heartsLeft,unlocked,stageStars,passed,recordAchievement,hintFor,NEW_BEST_BONUS} from '../src/game/campaign.js';
import {answer,advance,retry} from '../src/game/engine.js';
import {consequenceFor} from '../src/data/consequences.js';
const wrong = q => q.bin === 'blue' ? 'black' : 'blue';

test('each level is its own game: its own items, score from zero, tablet last in level 3', () => {
  const sizes = [5, 5, 6];
  for (const level of [0, 1, 2]) {
    const a = createCampaign(questions, level, () => .1), b = createCampaign(questions, level, () => .8);
    assert.equal(a.index, 0); assert.equal(a.score, 0); assert.equal(a.items.length, sizes[level]); assert.equal(heartsLeft(a), 3);
    assert.deepEqual(a.items.map(q => q.id).sort(), b.items.map(q => q.id).sort());
  }
  assert.equal(createCampaign(questions, 2).items.at(-1).id, 'tablet');
});

test('first attempts are recorded once and corrections require sorting the same item', () => {
  let s = createCampaign(questions, 0);
  const first = s.items[0];
  s = answer(s, wrong(first)); assert.equal(heartsLeft(s), 2);
  assert.equal(advance(s), s, 'cannot skip past a mistake');
  s = retry(s); assert.equal(s.items[s.index].id, first.id);
  s = answer(s, wrong(first)); assert.equal(s.mistakes, 1); assert.equal(heartsLeft(s), 2);
  s = answer(retry(s), first.bin); assert.equal(s.lastAttempt.earned, 0, 'no points for a corrected answer');
  s = advance(s); assert.equal(s.index, 1);
  s = answer(s, wrong(s.items[1])); assert.equal(s.mistakes, 2);
});

test('stars, passing, unlocks and the new-best bonus are honest', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => stageStars(n, 5)), [0, 0, 1, 2, 2, 3]);
  assert.equal(passed(2, 5), false); assert.equal(passed(3, 5), true); assert.equal(passed(4, 6), true); assert.equal(passed(3, 6), false);
  let p = normalizeProgress(null);
  let r = finishStage(p, 0, 2); assert.equal(r.passed, false); assert.equal(unlocked(r.progress, 1), false); assert.equal(r.bonus, 0); assert.deepEqual(r.progress.completed, []);
  r = finishStage(p, 0, 3); assert.equal(r.passed, true); assert.equal(unlocked(r.progress, 1), true); assert.equal(r.bonus, NEW_BEST_BONUS);
  r = finishStage(r.progress, 0, 3); assert.equal(r.bonus, 0, 'no bonus without a new best');
  r = finishStage(r.progress, 0, 5); assert.equal(r.bonus, NEW_BEST_BONUS); assert.equal(r.progress.best[0], 5);
  assert.deepEqual(normalizeProgress(JSON.parse(JSON.stringify(r.progress))), r.progress);
});

test('coins earnable by playing cover the whole closet', async () => {
  const {prices} = await import('../src/game/wallet.js');
  const closetTotal = Object.values(prices).reduce((a, b) => a + b, 0);
  const onePerfectRun = 16 * 10 + 3 * NEW_BEST_BONUS;
  assert.ok(onePerfectRun + 16 * 10 >= closetTotal, `two runs (${onePerfectRun + 160}) should buy everything (${closetTotal})`);
});

test('both achievements are reachable by playing (they count across replays)', () => {
  let p = normalizeProgress(null), earned = [];
  for (let run = 0; run < 2; run++) for (const q of questions) { const r = recordAchievement(p, q, true); p = r.progress; earned.push(...r.earned); }
  assert.deepEqual(earned.sort(), ['compost', 'rookie']);
});

test('every item has a hint that does not name its cart', () => {
  for (const q of questions) { const h = hintFor(q); assert.ok(h && h.length > 20); assert.doesNotMatch(h, /blue|green|black/i); }
});

test('every wrong item/bin combination resolves to existing consequence and manager art', async () => {
  const seen = new Set();
  for (const q of questions) for (const bin of ['blue', 'green', 'black', 'dropoff'].filter(b => b !== q.bin)) {
    const c = consequenceFor(q, bin); seen.add(c.file); assert.ok(c.joke.length > 20);
    await access(new URL('../public/assets/production/new/' + c.file, import.meta.url)); await access(new URL('../public/assets/production/new/' + c.manager, import.meta.url));
  }
  assert.equal(seen.size, 9);
});

test('map, progress, achievements and classroom render only existing artwork', async () => {
  const {mapView} = await import('../src/components/campaign.js');
  const {progressPanel, achievementPanel, classPanel, gatePanel, retryPanel} = await import('../src/components/overhaul.js');
  for (const p of [normalizeProgress(null), normalizeProgress({completed: [0, 1, 2], best: [5, 5, 6], achievements: ['rookie']})]) {
    const html = mapView(p, {coins: 0}) + progressPanel(p) + achievementPanel(p) + [0, 1, 2].map(classPanel).join('') + gatePanel({question: 'What is 12 × 4?'}, 'ad', true) + retryPanel(true) + retryPanel(false);
    for (const match of html.matchAll(/src="([^"]+)"/g)) await access(new URL('../' + match[1], import.meta.url));
  }
});

test('a fresh save shows no stars, no checks and no earned goals', async () => {
  const {progressPanel} = await import('../src/components/overhaul.js');
  const html = progressPanel(normalizeProgress(null));
  assert.match(html, /0 \/ 9/); assert.doesNotMatch(html, /_Checked\.webp/); assert.doesNotMatch(html, /pz-check on/);
  assert.match(html, /Level_1_Open/);
});
