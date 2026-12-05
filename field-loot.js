import { FIELD } from './worlds.js?v=13';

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
const cache = new WeakMap();
const stride = 7;
const rest = 4;
const openDisplay = 6;
const initial = [
  [[-230,155],[255,139],[-215,-250],[203,-288]],
  [[-324,110],[310,204],[-266,-271],[251,-258],[28,348]],
  [[-303,174],[340,181],[-224,-303],[299,-210],[20,341]],
];
const countOf=wave=>initial[wave].length;
const lifetime=lane=>29 + (lane%4)*3;
export const CHEST_WARNING=8;
function layout(run) {
  const stamp=run.area+':'+run.wave+':'+(run.trial??'s');
  if(layouts.has(stamp))return layouts.get(stamp);
  const raw=initial[run.wave], size=raw.length;
  const rotation=((run.area+(run.trial===null?0:run.trial+1))%4)*Math.PI/2;
  const c=Math.round(Math.cos(rotation)),s=Math.round(Math.sin(rotation));
  const spots=raw.map(([x,y],id)=>({id,x:FIELD.gate.x+x*c-y*s,y:FIELD.gate.y+x*s+y*c}));
  const route=(lane,round)=>{
    if (round===0 && lane<size) return spots[lane];
    // Routes cover inside, middle and outside rings. A lane's next box is
    // always on another side, including when the previous box was opened early.
    const offset=(lane*5+round*5+run.wave*3)%stride;
    const a=rotation+offset*2*Math.PI/stride+(lane-3)*.085;
    const r=[250,313,376,439,502,565,628][(lane+run.wave)%stride];
    let point;
    for(const gap of [0,.32,-.32,.56,-.56]){
      point={id:lane+round*stride,x:Math.round(FIELD.gate.x+Math.cos(a+gap)*r),y:Math.round(FIELD.gate.y+Math.sin(a+gap)*r)};
      if(spots.every(p=>Math.hypot(p.x-point.x,p.y-point.y)>=67)) break;
    }
    return point;
  };
  const response={size,route};
  layouts.set(stamp,response);
  return response;
}

export function normalizeFieldClaims(run) {
  const claims={};
  const size=countOf(run.wave), time=Math.max(0,run.waveTime??0), raw=run.fieldClaims;
  for (const [key,value] of Object.entries(raw??{})) {
    const id=Number(key);
    if(Number.isInteger(id)&&id>=0&&id<70000&&id%stride<size+2&&Number.isFinite(value)&&value>=0&&value<=time+.01)
      claims[id]=value;
  }
  // Initial boxes opened in v12 didn't store an opening instant. Preserve
  // the opening rather than refilling an old box. Treat it as an early visit.
  for(let lane=0;lane<size;lane++) if((run.fieldOpened&(1<<lane)) && claims[lane]===undefined)
    claims[lane]=Math.min(time,10);
  return claims;
}

export function fieldChests(run) {
  const t=Math.max(0,run.waveTime??0), claims=run.fieldClaims;
  const old=cache.get(run);
  if(old&&old.t===t&&old.claims===claims&&old.wave===run.wave&&old.bits===run.fieldOpened)return old.value;
  const {size,route}=layout(run), value=[];
  for(let lane=0;lane<size+2;lane++){
    let start=lane<size?0:10+(lane-size)*6;
    const duration=lifetime(lane);
    let round=0;
    while(start<=t){
      const id=lane+round*stride;
      const legacy=round===0&&lane<size&&(run.fieldOpened&(1<<lane));
      const claim=claims?.[id]??(legacy?Math.min(10,t):undefined);
      const claimed=Number.isFinite(claim)&&claim>=start&&claim<start+duration;
      const until=claimed?Math.min(start+duration,claim+openDisplay):start+duration;
      if(t<until){
        value.push({...route(lane,round),opened:claimed,start,until,left:until-t});
        break;
      }
      if(t<until+rest)break;
      start=until+rest;round++;
    }
  }
  cache.set(run,{t,claims,wave:run.wave,bits:run.fieldOpened,value});
  return value;
}

export function nearbyChest(run) {
  let best=null, shortest=CHEST_REACH;
  for (const p of fieldChests(run)) {
    if (p.opened) continue;
    const gap=Math.hypot(p.x-run.player.x,p.y-run.player.y);
    if(gap<=shortest){best=p;shortest=gap;}
  }
  return best;
}

export function chestCount(run) {
  const chests=fieldChests(run);
  return {opened:Object.keys(run.fieldClaims??normalizeFieldClaims(run)).length,total:chests.filter(p=>!p.opened).length};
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
  const chest=fieldChests(run).find(p=>p.id===id);
  if(run.outcome!=='play'||!chest||chest.opened||Math.hypot(chest.x-run.player.x,chest.y-run.player.y)>CHEST_REACH) return null;
  run.fieldClaims={...normalizeFieldClaims(run),[id]:run.waveTime};
  if(id<countOf(run.wave))run.fieldOpened=(run.fieldOpened??0)|(1<<id);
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
