import {charsByGrade} from './assets/writing/grades.js?v=33';
export {charsByGrade};
const legal=new Set(Object.values(charsByGrade).flatMap(chars=>[...chars]));
export const cleanWriting=(raw={})=>({
  grade:[1,2,3].includes(raw?.grade)?raw.grade:1,
  guide:raw?.guide!==false,
  training:cleanWritingTraining(raw?.training),
  active:Object.fromEntries([1,2,3].map(grade=>[
    grade,legal.has(raw?.active?.[grade]) && charsByGrade[grade].includes(raw.active[grade]) ? raw.active[grade] : charsByGrade[grade][0],
  ])),
  clear:[...new Set((Array.isArray(raw?.clear)?raw.clear:[]).filter(char=>legal.has(char)))],
});

export const WRITING_ROUND_SIZE=10;
const WRITING_LEVEL_CAP=10000;
const earlyCosts=[1,3,5,6,8,10,15,20,25];
// Cost resets each rank; after reaching the 25-clear tier, the next tier
// rises by five per rank. Both XP and rewards use the attained rank.
export function writingLevelCost(level){
  const n=Number.isSafeInteger(level)&&level>0?level:1;
  return earlyCosts[n-1]??25+(n-earlyCosts.length)*5;
}
export function cleanWritingTraining(raw={}){
  const level=Number.isSafeInteger(raw?.level)&&raw.level>=1&&raw.level<=WRITING_LEVEL_CAP?raw.level:1;
  return {
    level,
    xp:Number.isSafeInteger(raw?.xp)&&raw.xp>=0?Math.min(raw.xp,writingLevelCost(level)-1):0,
    clears:Number.isSafeInteger(raw?.clears)&&raw.clears>=0?raw.clears:0,
  };
}
export function clearWritingRound(raw){
  const state=cleanWritingTraining(raw);
  const rankedUp=state.level<WRITING_LEVEL_CAP&&state.xp+1>=writingLevelCost(state.level);
  return {rankedUp,progress:{level:state.level+Number(rankedUp),xp:rankedUp?0:Math.min(state.xp+1,writingLevelCost(state.level)-1),clears:Math.min(Number.MAX_SAFE_INTEGER,state.clears+1)}};
}

export function drawWritingRound(grade,rng=Math.random){
  const pool=[...(charsByGrade[grade]??charsByGrade[1])];
  for(let i=0;i<WRITING_ROUND_SIZE;i++){
    const pick=i+Math.min(pool.length-i-1,Math.max(0,Math.floor(rng()*(pool.length-i))));
    [pool[i],pool[pick]]=[pool[pick],pool[i]];
  }
  return pool.slice(0,WRITING_ROUND_SIZE);
}
