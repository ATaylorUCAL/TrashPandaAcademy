import {createGame, shuffle} from './engine.js';

/* Three levels. Each level is its own short game: its own score, its own three hearts. */
export const stages = [
 {name:'Neighbourhood', ids:['banana','bottle','can','apple','sponge'], badge:'Badge_01_Neighbourhood'},
 {name:'Park', ids:['food','paper','yogurt','bag','floss'], badge:'Badge_02_Park'},
 {name:'Clean Town', ids:['pizza','cup','cardboard','jar','wrapper','tablet'], badge:'Badge_03_Clean_Town'},
];
export const COINS_PER_CORRECT = 10;   // every first-try correct sort, every time you play
export const NEW_BEST_BONUS = 20;      // beating your own best on a level you pass
export const ACHIEVEMENT_GOALS = {rookie: 10, compost: 5};

export function normalizeProgress(p){return {stats:{rookie:Math.max(0,Math.floor(Number(p?.stats?.rookie)||0)),compost:Math.max(0,Math.floor(Number(p?.stats?.compost)||0))},achievements:['rookie','compost'].filter(id=>p?.achievements?.includes(id)),records:stages.map((stage,i)=>stage.ids.flatMap(id=>{const a=(Array.isArray(p?.records?.[i])?p.records[i]:[]).find(a=>a?.id===id);return a&&['blue','green','black','dropoff'].includes(a.chosen)?[{id,chosen:a.chosen,correct:a.correct===true}]:[];})),completed:[0,1,2].filter(i=>Array.isArray(p?.completed)&&p.completed.includes(i)),best:[0,1,2].map(i=>Math.max(0,Math.min(stages[i].ids.length,Number(p?.best?.[i])||0))),badge:[0,1,2].includes(p?.badge)?p.badge:null};}

export function createCampaign(questions, level = 0, random = Math.random) {
 const stage = stages[level];
 const find = id => questions.find(q => q.id === id);
 const regular = stage.ids.filter(id => !find(id).boss).map(find), boss = stage.ids.filter(id => find(id).boss).map(find);
 return {...createGame([...shuffle(regular, random), ...boss], random), campaign: true, level, heartBonus: 0, adUsed: false, coinsEarned: 0};
}

/** Hearts left in this level attempt: three, minus every mistake (retries count), plus a demo-ad heart. */
export function heartsLeft(s) { return Math.max(0, 3 + (s.heartBonus || 0) - (s.mistakes || 0)); }

/** 3 stars = all right first try, 2 = 60%+, 1 = 40%+, 0 = below that. */
export function stageStars(correct, total) { return correct === total ? 3 : correct >= total * .6 ? 2 : correct >= total * .4 ? 1 : 0; }
/** A level counts as cleared (badge, next level unlocked) at 2 stars or more. */
export function passed(correct, total) { return stageStars(correct, total) >= 2; }

export function finishStage(progress, level, correct) {
 const p = normalizeProgress(progress), total = stages[level].ids.length, ok = passed(correct, total);
 const newBest = ok && correct > p.best[level];
 if (ok) { p.best[level] = Math.max(p.best[level], correct); p.completed = [...new Set([...p.completed, level])].sort(); }
 return {progress: p, passed: ok, newBest, bonus: newBest ? NEW_BEST_BONUS : 0, stars: stageStars(correct, total)};
}
export function unlocked(p, level) { return level === 0 || p.completed.includes(level - 1); }

export function recordAchievement(progress, question, correct) {
 if (!correct) return {progress, earned: []};
 const p = normalizeProgress(progress);
 p.stats.rookie++; if (question.bin === 'green') p.stats.compost++;
 const earned = ['rookie', 'compost'].filter(id => !p.achievements.includes(id) && p.stats[id] >= ACHIEVEMENT_GOALS[id]);
 p.achievements.push(...earned);
 return {progress: p, earned};
}

/** Short clues that point to the right thinking without naming the cart. Shown after a demo ad. */
const HINTS = {
 blue: 'Clean, empty packaging can become something new!',
 green: 'It’s food, or covered in food. Who eats scraps?',
 black: 'Worn out or stringy: it can’t be recycled or composted.',
 dropoff: 'It has a battery! It needs a special trip.',
};
export const hintFor = q => HINTS[q.bin];
