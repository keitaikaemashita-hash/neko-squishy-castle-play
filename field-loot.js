import { FIELD } from './worlds.js?v=12';

// Skills are additive. No skill selection is required during combat.
export const ATTACKS = Object.freeze({
  fire:      {name:'ほのお',    category:'まほう',icon:'🔥',color:'#ff9a65',detail:'はじける ひのたま'},
  lightning: {name:'かみなり',  category:'まほう',icon:'ϟ',color:'#ffe477',detail:'ちかくの てきへ つながる'},
  ice:       {name:'こおり',    category:'まほう',icon:'❄',color:'#9be1ff',detail:'あたると てきが ゆっくりに'},
  wind:      {name:'かぜ',      category:'まほう',icon:'〰',color:'#a8ffe3',detail:'つむじかぜで おしもどす'},
  orbit:     {name:'まわる ほし',category:'まわり',icon:'✧',color:'#ffe89d',detail:'まわりの てきに あたる'},
  barrier:   {name:'バリア',   category:'まわり',icon:'⛨',color:'#c5b3ff',detail:'まもりながら まわりを おす'},
});
export const CHEST_REACH = 100;
export const TECH_CAP = 2;
export const CASTLE_RECRUIT_CAP = 4;
export const ESCORT_RECRUIT_CAP = 2;
const keys = Object.keys(ATTACKS);
const layouts = new Map();
function layout(run) {
  const stamp=run.area+':'+run.wave+':'+(run.trial??'s');
  if(layouts.has(stamp))return layouts.get(stamp);
  const layoutsForWave=[
    [[-230,155],[255,139],[-215,-250],[203,-288]],
    [[-324,110],[310,204],[-266,-271],[251,-258],[28,348]],
    [[-303,174],[340,181],[-224,-303],[299,-210],[20,341]]
  ];
  const a=((run.area+(run.trial===null?0:run.trial+1))%4)*Math.PI/2;
  const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
  const spots=layoutsForWave[run.wave].map(([x,y],id)=>({
    id,x:FIELD.gate.x+x*c-y*s,y:FIELD.gate.y+x*s+y*c
  }));
  layouts.set(stamp,spots);
  return spots;
}

export function fieldChests(run) {
  return layout(run).map(c=>({...c,opened:!!(run.fieldOpened & (1<<c.id))}));
}

export function nearbyChest(run) {
  let best=null, shortest=CHEST_REACH;
  for (const p of layout(run)) {
    if (run.fieldOpened & (1<<p.id)) continue;
    const gap=Math.hypot(p.x-run.player.x,p.y-run.player.y);
    if(gap<=shortest){best=p;shortest=gap;}
  }
  return best;
}

export function chestCount(run) {
  let opened=0;
  for (const p of layout(run)) if(run.fieldOpened & (1<<p.id)) opened++;
  return {opened,total:layout(run).length};
}

export function grantTechnique(run,rng=Math.random) {
  run.techs ??= {};
  const unseen=keys.filter(k=>!run.techs[k]);
  const choices=unseen.length?unseen:keys.filter(k=>run.techs[k]<TECH_CAP);
  if(!choices.length)return null;
  const key=choices[Math.max(0,Math.min(choices.length-1,Math.floor(rng()*choices.length)))];
  return {key,rank:run.techs[key]=(run.techs[key]??0)+1};
}

export function unlockFieldChest(run,id,rng=Math.random) {
  const chest=layout(run).find(p=>p.id===id);
  if(run.outcome!=='play'||!chest||(run.fieldOpened&(1<<id))||Math.hypot(chest.x-run.player.x,chest.y-run.player.y)>CHEST_REACH) return null;
  run.fieldOpened=(run.fieldOpened??0)|(1<<id);
  const technique=grantTechnique(run,rng);
  const coins=technique?0:14;
  run.coins+=coins;
  run.chestRecruitCount=(run.chestRecruitCount??0)+1;
  const castleGuard=Number((run.chestGuards??0)<CASTLE_RECRUIT_CAP);
  const escort=Number(run.chestRecruitCount%2===0 && (run.chestFollowers??0)<ESCORT_RECRUIT_CAP);
  run.chestGuards=(run.chestGuards??0)+castleGuard;
  run.chestFollowers=(run.chestFollowers??0)+escort;
  return { ...chest,technique,coins,castleGuard,escort };
}
