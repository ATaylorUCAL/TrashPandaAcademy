import {createGame, shuffle} from './engine.js';
export const stages = [
 {name:'Neighbourhood', ids:['banana','bottle','can','apple','sponge'], badge:'Badge_01_Neighbourhood'},
 {name:'Park', ids:['food','paper','yogurt','bag','floss'], badge:'Badge_02_Park'},
 {name:'Clean Town', ids:['pizza','cup','cardboard','jar','wrapper','tablet'], badge:'Badge_03_Clean_Town'},
];
export function normalizeProgress(p){return {stats:{rookie:Math.max(0,Math.floor(Number(p?.stats?.rookie)||0)),compost:Math.max(0,Math.floor(Number(p?.stats?.compost)||0))},achievements:['rookie','compost'].filter(id=>p?.achievements?.includes(id)),records:stages.map((stage,i)=>stage.ids.flatMap(id=>{const a=(Array.isArray(p?.records?.[i])?p.records[i]:[]).find(a=>a?.id===id);return a&&['blue','green','black','dropoff'].includes(a.chosen)?[{id,chosen:a.chosen,correct:a.correct===true}]:[];})),completed:[0,1,2].filter(i=>Array.isArray(p?.completed)&&p.completed.includes(i)),best:[0,1,2].map(i=>Math.max(0,Math.min(stages[i].ids.length,Number(p?.best?.[i])||0))),badge:[0,1,2].includes(p?.badge)?p.badge:null};}
export function createCampaign(questions,level=0,random=Math.random){
 const items=stages.flatMap(s=>{const regular=s.ids.filter(id=>id!=='tablet').map(id=>questions.find(q=>q.id===id));return [...shuffle(regular,random),...s.ids.filter(id=>id==='tablet').map(id=>questions.find(q=>q.id===id))];});
 return {...createGame(items,random),items,index:level===0?0:level===1?5:10,campaign:true};
}
export function levelStart(index){return index<5?0:index<10?5:10;}
export function heartsLeft(s){const ids=new Set(s.items.slice(levelStart(s.index),s.index+1).map(q=>q.id));return Math.min(3,Math.max(0,3+(s.heartBonus||0)-s.answers.filter(a=>ids.has(a.id)&&!a.correct).length));}
export function finishStage(progress,level,correct){const p=normalizeProgress(progress);const coins=Math.max(0,correct-p.best[level])*10; p.best[level]=Math.max(p.best[level],correct);p.completed=[...new Set([...p.completed,level])].sort();return {progress:p,coins};}
export function unlocked(p,level){return level===0||p.completed.includes(level-1);}

export function refillHearts(state,wallet,cost=30){if(heartsLeft(state)!==0||wallet.coins<cost)return {state,wallet};return {state:{...state,heartBonus:(state.heartBonus||0)+3},wallet:{...wallet,coins:wallet.coins-cost}};}

export function stageStars(correct,total){return correct===total?3:correct>=total*.6?2:1;}

export function recordAchievement(progress,question,correct){if(!correct)return {progress,earned:[]};const p=normalizeProgress(progress);p.stats.rookie++;if(question.bin==='green')p.stats.compost++;const earned=['rookie','compost'].filter(id=>!p.achievements.includes(id)&&p.stats[id]>=(id==='rookie'?10:5));p.achievements.push(...earned);return {progress:p,earned};}
