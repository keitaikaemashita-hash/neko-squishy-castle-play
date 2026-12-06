import { KUKU_FURNITURE } from './furniture.js?v=33';

export const KUKU_TABLES=Object.freeze([1,2,3,4,5,6,7,8,9]);
export const KUKU_PER_TABLE=9;
export const KUKU_TEST_SECONDS=60;
const validTable=n=>KUKU_TABLES.includes(n);
export const kukuState=()=>({cleared:[],gachaTable:null});
export const cleanKuku=source=>({
  cleared:KUKU_TABLES.filter(n=>Array.isArray(source?.cleared)&&source.cleared.includes(n)),
  gachaTable:validTable(source?.gachaTable)?source.gachaTable:null,
});
export function gachaKukuTable(profile,rng=Math.random){
  profile.kuku=cleanKuku(profile.kuku);
  profile.kuku.gachaTable??=KUKU_TABLES[Math.floor(rng()*KUKU_TABLES.length)]??1;
  return profile.kuku.gachaTable;
}

export function startKuku(table){
  if(!validTable(table))return null;
  return {table,completed:0,mistakes:0};
}
export function makeKukuQuestion(session,rng=Math.random) {
  if(!validTable(session?.table)||!Number.isInteger(session.completed)||session.completed<0||session.completed>=KUKU_PER_TABLE)return null;
  const a=session.table,b=session.completed+1,correct=a*b;
  const near=[a*(b+1),a*(b-1),correct+a*2,correct-a*2,correct+1,correct-1,correct+2,correct-2];
  // Wrong choices resemble nearby steps, but never include values outside the times tables.
  const options=[correct,...[...new Set(near)].filter(n=>n>0&&n<=81&&n!==correct).slice(0,2)];
  for(let i=options.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
  return {a,b,correct,options};
}
export function answerKuku(session,question,n){
  if(!question||!session||question.a!==session.table||question.b!==session.completed+1||
      session.completed>=KUKU_PER_TABLE||!question.options.includes(n))return 'stale';
  if(n!==question.correct){session.mistakes++;return 'again';}
  session.completed++;
  return session.completed===KUKU_PER_TABLE?'clear':'next';
}
export function grantKukuFurniture(profile,session) {
  if(!validTable(session?.table)||session.completed!==KUKU_PER_TABLE||!Array.isArray(profile?.shop?.owned))return null;
  const item=KUKU_FURNITURE[session.table-1], first=!profile.shop.owned.includes(item.id);
  profile.kuku=cleanKuku(profile.kuku);
  if(!profile.kuku.cleared.includes(session.table))profile.kuku.cleared.push(session.table);
  profile.kuku=cleanKuku(profile.kuku);
  if(first)profile.shop.owned.push(item.id);
  return {item,first};
}
