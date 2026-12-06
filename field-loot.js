import { FIELD } from './worlds.js?v=33';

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
const legacyStride=7;
const legacyCount=wave=>wave===0?4:5;
const firstTwo=2;
const routeIdStart=70000;
const blockSize=4;
const openDisplay=6;
const schedule = [
  [[0,29],[0,32],[14,30]],
  [[0,29],[0,32],[11,30],[23,31]],
  [[0,29],[0,32],[10,30],[22,32]],
];
const period = [44,46,46];
const bearings = [6,2,0,4]; // Opposite directions for the first pair, then the other axis.
const radii = [502,598,689,571,652,526,710,615];
export const CHEST_WARNING=8;

function layout(run) {
  const stamp=run.area+':'+run.wave+':'+(run.trial??'s');
  if(layouts.has(stamp))return layouts.get(stamp);
  const rotation=(run.area*2+run.wave+(run.trial===null?0:(run.trial??0)+1))%8;
  const route=(lane,round)=>{
    const octant=(rotation+bearings[lane]+round*3)%8;
    const a=octant*Math.PI/4;
    // Alternate rings out toward the edges; stay in bounds when a map is rotated.
    // Adjacent octants are always far apart even when different waves overlap.
    const r=radii[(round*3+lane*2+run.area+run.wave)%radii.length];
    const id=round===0&&lane<firstTwo?lane:routeIdStart+round*blockSize+lane;
    return {id,x:Math.round(FIELD.gate.x+Math.cos(a)*r),y:Math.round(FIELD.gate.y+Math.sin(a)*r)};
  };
  const response={route,lanes:schedule[run.wave],cycle:period[run.wave]};
  layouts.set(stamp,response);
  return response;
}
export function normalizeFieldClaims(run) {
  const claims={};
  const t=Math.max(0,run.waveTime??0),raw=run.fieldClaims,lanes=schedule[run.wave],cycle=period[run.wave];
  for(const [key,value] of Object.entries(raw??{})){
    const id=Number(key);
    if(!Number.isInteger(id)||id<0||!Number.isFinite(value)||value<0||value>t+.01)continue;
    if(id<routeIdStart){
      if(id%legacyStride<legacyCount(run.wave)+2)claims[id]=value;
    } else {
      const lane=(id-routeIdStart)%blockSize, round=Math.floor((id-routeIdStart)/blockSize);
      const slot=lanes[lane];
      if(!slot||(!round&&lane<firstTwo))continue;
      const start=round*cycle+slot[0];
      if(value>=start&&value<start+slot[1])claims[id]=value;
    }
  }
  // Keep old opened boxes as history, not as extra rewards after migration.
  for(let lane=0;lane<legacyCount(run.wave);lane++)if((run.fieldOpened&(1<<lane))&&claims[lane]===undefined)
    claims[lane]=Math.min(t,10);
  return claims;
}

export function fieldChests(run) {
  const t=Math.max(0,run.waveTime??0),claims=run.fieldClaims;
  const old=cache.get(run);
  if(old&&old.t===t&&old.claims===claims&&old.wave===run.wave&&old.bits===run.fieldOpened)return old.value;
  const {route,lanes,cycle}=layout(run), value=[];
  for(let lane=0;lane<lanes.length;lane++){
    const [offset,duration]=lanes[lane], round=Math.floor((t-offset)/cycle);
    if(round<0)continue;
    const start=round*cycle+offset;
    if(t>=start+duration)continue;
    const point=route(lane,round);
    const legacy=round===0&&lane<firstTwo&&(run.fieldOpened&(1<<lane));
    const claim=claims?.[point.id]??(legacy?Math.min(10,t):undefined);
    const opened=Number.isFinite(claim)&&claim>=start&&claim<start+duration;
    const until=opened?Math.min(start+duration,claim+openDisplay):start+duration;
    if(t<until)value.push({...point,opened,start,until,left:until-t});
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
  const ranked=keys.filter(k=>run.techs[k]>0&&run.techs[k]<TECH_CAP);
  const choices=run.battlePacing===2?ranked:unseen.length?unseen:ranked;
  if(!choices.length)return null;
  const key=choices[Math.max(0,Math.min(choices.length-1,Math.floor(rng()*choices.length)))];
  return {key,rank:run.techs[key]=(run.techs[key]??0)+1};
}

export const FIELD_BONUS_SECONDS=18;
export const FIELD_BONUS_COINS=30;
export const FIELD_BONUSES=Object.freeze({
  speed:{key:'speed',icon:'➤',color:'#ffd38b',name:'スピードアップ！',detail:'18びょう、25% はやく うごける'},
  coins:{key:'coins',icon:'◉',color:'#ffe38c',name:'コイン ＋30まい！',detail:'おしろの コインが ふえる'},
  xp:{key:'xp',icon:'✦',color:'#97e9ff',name:'けいけんち 2ばい！',detail:'18びょう、あたらしい ビーズが 2ばい'},
});
function chooseFieldBonus(run,rng,allowXp){
  const choices=[];
  if((run.chestSpeedUntil??0)<=run.elapsed)choices.push('speed');
  choices.push('coins');
  if(allowXp&&(run.chestXpUntil??0)<=run.elapsed)choices.push('xp');
  const i=Math.max(0,Math.min(choices.length-1,Math.floor(rng()*choices.length)));
  const key=choices[i]??'coins';
  if(key==='speed')run.chestSpeedUntil=run.elapsed+FIELD_BONUS_SECONDS;
  if(key==='xp')run.chestXpUntil=run.elapsed+FIELD_BONUS_SECONDS;
  return FIELD_BONUSES[key];
}

export function unlockFieldChest(run,id,rng=Math.random,{allowXp=true}={}) {
  const chest=fieldChests(run).find(p=>p.id===id);
  if(run.outcome!=='play'||!chest||chest.opened||Math.hypot(chest.x-run.player.x,chest.y-run.player.y)>CHEST_REACH) return null;
  run.fieldClaims={...normalizeFieldClaims(run),[id]:run.waveTime};
  if(id<firstTwo)run.fieldOpened=(run.fieldOpened??0)|(1<<id);
  const technique=grantTechnique(run,rng);
  run.chestRecruitCount=(run.chestRecruitCount??0)+1;
  const castleGuard=Number((run.chestGuards??0)<CASTLE_RECRUIT_CAP);
  const escort=Number(run.chestRecruitCount%2===0 && (run.chestFollowers??0)<ESCORT_RECRUIT_CAP);
  run.chestGuards=(run.chestGuards??0)+castleGuard;
  run.chestFollowers=(run.chestFollowers??0)+escort;
  const full=!technique&&(run.chestGuards??0)>=CASTLE_RECRUIT_CAP&&(run.chestFollowers??0)>=ESCORT_RECRUIT_CAP&&!castleGuard&&!escort;
  const extra=full?chooseFieldBonus(run,rng,allowXp):null;
  const coins=extra?(extra.key==='coins'?FIELD_BONUS_COINS:0):technique?0:14;
  run.coins+=coins;
  return { ...chest,technique,coins,castleGuard,escort,extra };
}
