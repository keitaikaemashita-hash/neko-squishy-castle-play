import { callBurstGuests, tickBurstGuests } from './burst-guests.js?v=35';
import { emptyCombatBeat, recordLaunch } from './combat-mix.js?v=30';
import { motionPower, reach, spellRow } from './battle-motion.js?v=30';
import { battleMoment, strongestHit } from './battle-feel.js?v=30';
import { FIELD, trials, upgrades, worlds } from './worlds.js?v=33';

import { stagePlan, patternFor, spawnTimeFor } from './waves.js?v=30';
import { ATTACKS, TECH_CAP } from './field-loot.js?v=33';
import { defaultShopKit, shopRoleId, SHOP_BOOST_STATS, SHOP_SOLDIERS, SHOP_WEAPONS } from './shop.js?v=33';

const { width, height, gate } = FIELD;
export const BURST_CHARGE = 12;
export const BURST_RADIUS = reach(240);
export const HOME_RADIUS = 150;
export const DELIVERY_HINT=16;
export const FORGE_HOLD=.92;
export const FORGE_ORDER=['power','friend','castle'];
const rankFromLevel = run => Math.max(0,(run.level ?? 1) - 1);
export const heroMaxHp = run => 54 + rankFromLevel(run) * 3 + (run.shopKit?.heart ?? 0) * SHOP_BOOST_STATS.heart;
export const heroAttack = run => 8 + rankFromLevel(run) * .45 + (run.shopKit?.power ?? 0) * SHOP_BOOST_STATS.power;
export const chestSpeedActive = run => (run.chestSpeedUntil ?? 0) > run.elapsed;
export const chestXpActive = run => (run.chestXpUntil ?? 0) > run.elapsed;
export const MAGIC_MAX=100;
export const OTOMO_CAP=6;
export const STAR_RUSH_SECONDS=8;
export const STAR_CHARGE_INTERVAL=1.2;
export const STAR_BURST_INTERVAL=STAR_CHARGE_INTERVAL; // compatibility for saved timer normalization
export const MAGIC_RUSH_SECONDS=24;
export const magicRushActive=run=>run.blessing>8 || (run.blessing>0&&run.magicRush===true);
export const magicLevel = run => run.magic ?? MAGIC_MAX;
export const magicRate = run => 100/25 * Math.max(.58,1-rankFromLevel(run)*.024-(run.shopKit?.fuel??0)*.065);
export const magicDry = run => magicLevel(run)<=0;
export const starRushActive = run => (run.starRushUntil??0)>run.elapsed;
export const playerSpeed = run => ((run.blessing > 0 ? 410 : 355) + rankFromLevel(run) * 2) * (1 + (run.shopKit?.speed ?? 0) * SHOP_BOOST_STATS.speed) * (chestSpeedActive(run) ? 1.25 : 1) * (starRushActive(run)?1.22:1);

export const FORT_THRESHOLDS = [20, 110, 315];
export const inCastle = point => Math.hypot(point.x - gate.x, point.y - gate.y) <= HOME_RADIUS;
export const fortRank = deposited => FORT_THRESHOLDS.filter(n => n <= deposited).length;
export const STUDY_CHARGE = 8;
export const MAX_LEVEL = 12;
export const xpGoal = level => level >= MAX_LEVEL ? 0 : 9 + level * 5;
const CHAIN_TIME = 3.4;
export const MAGNET_MILESTONE = 50;
export const BOSS_ALERT_DURATION = 1.65;
export const bossAlertActive = run => (run.bossAlertUntil ?? 0) > run.elapsed;
export const bossAlertKind = run => bossAlertActive(run)?(run.wave===1?'midboss':'boss'):null;
export const TECH_STAGES=Object.freeze(['orbit','fire','lightning','ice','wind','barrier']);
const cleanTechids=ids=>Array.isArray(ids)?TECH_STAGES.filter(key=>ids.includes(key)):[];
export const stageTechniqueReward=run=>run?.outcome==='finish'&&run.trial===null&&!run.techs?.[TECH_STAGES[run.area]]?TECH_STAGES[run.area]??null:null;
export const techniqueUnlocks=run=>cleanTechids([...Object.keys(run?.techs??{}).filter(key=>run.techs[key]>0),stageTechniqueReward(run)]);
const MAX_BEADS = 168;
const MAX_COINS = 390;
export const MAX_GEM_DROPS = 32;
export const MAX_SQUEEZE_DROPS = 32;
// Age is for the landing animation only. Uncollected toys are always recovered on a wave clear.
export const SQUEEZE_DROP_LIFETIME = 86400;
export const squeezeStageTarget = run => 26 + run.area*2 + (run.trial===null?0:2);
function crossedSqueezeBudget(run, kills) {
  const bosses = run.battlePacing===2?2:1;
  const regular = [0,1,2].reduce((sum,wave)=>sum+stagePlan({area:run.area,trial:run.trial,battlePacing:run.battlePacing,wave}).total,0)-bosses;
  const budget = squeezeStageTarget(run)-bosses;
  return kills<regular&&Math.floor((kills+1)*budget/regular)>Math.floor(kills*budget/regular);
}
export const GEM_LIFETIME = 75;
export const gemDropChance = enemy => enemy.type === 'mini' ? 0 : enemy.type === 'boss' ? .28 : enemy.elite ? .06 : .01;
export function dropsGem(seed, enemy) {
  // Dedicated, reload-stable roll that does not advance combat RNG.
  let n = (seed ^ Math.imul(enemy.id, 0x9e3779b1)) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 < gemDropChance(enemy);
}
const TYPES = {
  jelly: { speed: 69, hp: 10, damage: 3, radius: 21, coins: 2 },
  dash: { speed: 144, hp: 6, damage: 2, radius: 13, coins: 2 },
  tin:{speed:69,hp:12,damage:3,radius:24,coins:3},
  guard: { speed: 48, hp: 25, damage: 6, radius: 27, coins: 3 },
  caster: { speed: 77, hp: 13, damage: 2, radius: 21, coins: 3 },
  twin: { speed: 72, hp: 16, damage: 4, radius: 23, coins: 3 },
  mini: { speed: 65, hp: 3, damage: 1, radius: 13, coins: 1 },
  boss: { speed: 40, hp: 230, damage: 12, radius: 48, coins: 12 },
};
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const position = () => ({ x: gate.x, y: gate.y + 91, tx: gate.x, ty: gate.y + 91 });
export const CASTLE_ALERT_SECONDS = 2.4;
export const castleUnderAttack = (run, fx) => run.elapsed < (fx.castleAlertUntil ?? 0);
export const emptyEffects = () => ({ burstGuests:null, enemyShots: [], motes: [], beams: [], rings: [], labels: [], coins: [], taps: [], sparks: [], moments: [], soundBeat:emptyCombatBeat(), hitSignal:null, bossDefeatSerial:0, cast:null, crewCasts:{}, castleHitSerial:0, castleAlertUntil:0, impact: 0, heroHit: 0, lastHitStyle: null });

export function random(state) {
  state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
  return state.rng / 4294967296;
}
function move(o, x, y, speed, dt) {
  const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy);
  if (d < .01) return;
  const amount = Math.min(1, speed * dt / d);
  o.x += dx * amount;
  o.y += dy * amount;
}
export function newRun(area, trial = null, seed = Date.now(), unlockedTechs=[]) {
  const rule = trial === null ? null : trials[trial].rule;
  const maxHp = rule === 'fragile' ? 71 : 104;
  return {
    area, trial, wave: 0, watchPressure:[0,0,0,0], elapsed: 0, waveTime: 0, rng: seed >>> 0, player: position(),
    shopKit:defaultShopKit(), heroHp: 54, heroSafe: 0, heroFalls: 0, heroBarrier: 0, techs: Object.fromEntries(cleanTechids(unlockedTechs).map(key=>[key,1])), techAt: {}, fieldOpened: 0, fieldClaims: {}, chestGuards: 0, chestFollowers: 0, chestRecruitCount: 0, escortHeading: -Math.PI/2,
    hp: maxHp, maxHp, coins: rule === 'fragile' ? 14 : area === 0 && trial === null ? 0 : 5,
    arena: 4, battlePacing:2, treasurePaid: -1, forgeNext:0, allyAt:0, forgeRanks:{power:0,friend:rule==='team'?4:0,castle:0}, patrolMask:0, legacyMagicRank:0, starFollowers:0, starRushUntil:0, starBurstAt:0, magic:MAGIC_MAX, clearSweep:null, calls:0, cargo: 0, deposited: 0, deposits: 0, depositAt: 0, pickups: 0, bursts: 0, level: 1, xp: 0, study: STUDY_CHARGE, studyCount: 0, blessing: 0, magicRush:false, spellAt: 0,
    charge: 0, chain: 0, chainUntil: 0, bossSpawned: false, midbossSpawned:false, bossAlertUntil:0,
    gemSeed:seed>>>0, gemDrops:[], gemPickups:0,
    squeezeKills:0, squeezeDrops:[], squeezePickups:0, squeezeGranted:0,
    magCalls:0, magArrival:0, magValue:0, magXp:0, beadPickups:0, beads:[], chestSpeedUntil:0, chestXpUntil:0,
    power: 0, friend: rule === 'team' ? 1 : 0, castle: 0, enemies: [], drops: [],
    attack: 0, spawnAt: .25, spawned: 0, serial: 0, kills: 0, hits: 0, outcome: 'play',
  };
}
export function nextWave(run) {
  run.wave++;
  run.watchPressure=[0,0,0,0];
  run.waveTime = 0;
  run.spawnAt = .14;
  run.spellAt = 0;
  run.allyAt = 0;
  run.fieldOpened = 0;
  run.fieldClaims = {};
  run.techAt = {};
  run.heroBarrier = 0;
  run.heroSafe = 0;
  run.heroHp = heroMaxHp(run);
  run.patrolMask=0;
  run.starRushUntil=0;
  run.starBurstAt=0;
  run.magic=MAGIC_MAX;
  run.clearSweep=null;
  run.spawned = 0;
  run.chain = 0;
  run.chainUntil = 0;
  run.bossSpawned = false;
  run.midbossSpawned = false;
  run.bossAlertUntil = 0;
  run.drops = [];
  // The clear settlement already banked remaining drop items.
  run.beads ??= [];
  run.gemDrops ??= [];
  run.squeezeDrops ??= [];
  run.player = position();
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .33));
  run.outcome = 'play';
}
export const forgeCap = (run,key) => upgrades[key].caps[run.wave];
export const forgeRank = (run,key) => Math.max(run[key]*upgrades[key].levels,run.forgeRanks?.[key]??0);
const finePower = run => Math.max((run.legacyMagicRank??0)/upgrades.power.levels,Math.min(4,rankFromLevel(run)*.34));
const legacyPower = run => Math.floor(finePower(run));
export const allyCount = run => Math.min(upgrades.friend.max,Math.floor((forgeRank(run,'friend')+2)/4));
export const escortCount = run => Math.min(OTOMO_CAP, Number(!!shopRoleId(run,'companion'))+(run.trial===1?1:0)+Math.max(0,run.chestFollowers??0)+Math.max(0,run.starFollowers??0));
export const otomoDamage = (run,base=4) => base + rankFromLevel(run)*.30;
export const guardDamageBonus = run => forgeRank(run,'power')*.34;
export const guardRangeBonus = run => forgeRank(run,'friend')*5;
export const WATCH_COUNTER_RANK=3;
export function sentryCounterTarget(run,post){
  const rank=forgeRank(run,'friend');
  if(rank<WATCH_COUNTER_RANK || post.pressure>=.67)return null;
  const reach=278+rank*5;
  return run.enemies.reduce((best,e)=>e.type==='caster'&&watchLane(e)===post.side&&distance(post,e)<=reach&&
    (!best||distance(post,e)<distance(post,best))?e:best,null);
}
export const fortGuardCount = run => Math.max(fortRank(run.deposited),Number(forgeRank(run,'power')>0||forgeRank(run,'friend')>0));
export const chestGuardCount = run => Math.max(shopRoleId(run,'defender')?1:0,Math.min(4,run.chestGuards??0));

// The same positions are used to draw allies and originate their attacks.
export function escortSpot(run,i) {
  const p=run.player, angle=Number.isFinite(run.escortHeading)?run.escortHeading:-Math.PI/2;
  const row=Math.floor(i/2), behind=52+row*36, side=(i%2?-1:1)*(38+row*12);
  return {
    x:clamp(p.x-Math.cos(angle)*behind-Math.sin(angle)*side,26,width-26),
    y:clamp(p.y-Math.sin(angle)*behind+Math.cos(angle)*side,35,height-35),
  };
}
export function lootGuardSpot(i,run=null) {
  const post=watchPosts(run??{})[i%4],angle=(i-1)*Math.PI/2;
  return {x:post.x-Math.cos(angle)*31+Math.sin(angle)*44,y:post.y-Math.sin(angle)*31-Math.cos(angle)*44};
}
export function upgradeCost(run,key) {
  const item=upgrades[key], rank=forgeRank(run,key);
  return item.base+Math.ceil((rank*item.step+rank*rank*.51)*(1+run.area*.13*Math.min(1,rank/8)));
}
export function canUpgrade(run,key) {
  return run.outcome==='play' && inCastle(run.player) && forgeRank(run,key)<forgeCap(run,key) && run.coins>=upgradeCost(run,key);
}
export function applyUpgrade(run,key) {
  if(!canUpgrade(run,key))return false;
  run.coins-=upgradeCost(run,key);
  run.forgeRanks??={power:0,friend:0,castle:0};
  const rank=forgeRank(run,key)+1;
  const item=upgrades[key];
  run.forgeRanks[key]=rank;
  run[key]=Math.floor(rank/item.levels);
  if(key==='castle'){
    const health=rank%item.levels===0?7:5;
    run.maxHp+=health;run.hp=Math.min(run.maxHp,run.hp+health+6);
  }
  return true;
}
export function nextForge(run) {
  for(let i=0;i<FORGE_ORDER.length;i++){
    const index=((run.forgeNext??0)+i)%FORGE_ORDER.length,key=FORGE_ORDER[index];
    if(forgeRank(run,key)<forgeCap(run,key))return {key,index,cost:upgradeCost(run,key)};
  }
  return null;
}
export function forgeStep(run,fx) {
  const next=nextForge(run);
  if(!next||!applyUpgrade(run,next.key))return null;
  run.forgeNext=(next.index+1)%FORGE_ORDER.length;
  const {x,y}=run.player,color={power:'#ffe189',friend:'#acffe6',castle:'#fba3cb'}[next.key];
  fx.rings.push({x,y,radius:136,life:.55,color});
  fx.labels.push({x,y:y-18,text:upgrades[next.key].name+' Lv '+forgeRank(run,next.key),life:1.15});
  return next.key;
}

const starsPerWave=3;
export const scoutCount=run=>Array.from({length:starsPerWave},(_,i)=>Number(Boolean(run.patrolMask&(1<<i)))).reduce((a,b)=>a+b,0);
export function patrolPins(run) {
  const angle=((run.area+run.wave)%4)*Math.PI/2 + Math.PI*.06;
  return [0,1,2].map(i=>{
    const a=angle+i*Math.PI*(run.wave===0?.63:.69);
    return {x:gate.x+Math.sin(a)*431,y:gate.y-Math.cos(a)*435,bit:1<<i,availableAt:[4,14,25][i]};
  });
}
function trackPatrol(run,fx){
  const near=patrolPins(run).find(pin=>run.waveTime>=pin.availableAt&&!(run.patrolMask&pin.bit)&&distance(run.player,pin)<77);
  if(!near)return;
  run.patrolMask|=near.bit;
  const room=escortCount(run)<OTOMO_CAP;
  if(room)run.starFollowers=(run.starFollowers??0)+1;
  else{
    if(!starRushActive(run))run.starBurstAt=run.elapsed+STAR_CHARGE_INTERVAL;
    addBurstCharge(run,3);
    run.starRushUntil=run.elapsed+STAR_RUSH_SECONDS;
  }
  fx.rings.push({x:near.x,y:near.y,radius:93,life:.52,color:'#fff0a5'});
  fx.labels.push({x:near.x,y:near.y-38,life:1.5,text:room?'オトモが ふえた！':'8びょう スピードアップ！'});
}

export function revive(run) {
  if (run.outcome !== 'lost') return false;
  run.hp = run.maxHp;
  run.watchPressure=[0,0,0,0];
  run.heroHp = heroMaxHp(run);
  run.heroSafe = 2.5;
  run.player = position();
  for (const enemy of run.enemies) {
    const angle = Math.atan2(enemy.y - gate.y, enemy.x - gate.x);
    const safe = Math.max(345, distance(enemy, gate));
    enemy.x = clamp(gate.x + Math.cos(angle) * safe, 24, width - 24);
    enemy.y = clamp(gate.y + Math.sin(angle) * safe, 36, height - 36);
    enemy.attackAt = run.waveTime + 4;
    enemy.rangedAt=run.waveTime+4;delete enemy.aim;
  }
  run.outcome = 'play';
  run.blessing = Math.max(run.blessing, 9);
  return true;
}
export function setTarget(run, x, y) {
  run.player.tx = clamp(x, 24, width - 24);
  run.player.ty = clamp(y, 36, height - 36);
}
export function stopMoving(run) {
  run.player.tx = run.player.x;
  run.player.ty = run.player.y;
}
export const rushStart = run => stagePlan(run).rush;
export const isRush = run => run.battlePacing===2&&run.wave>0?(run.wave===1?!!run.midbossSpawned:!!run.bossSpawned):run.spawned>=rushStart(run);
export const tally = run => stagePlan(run).total;
function isOpening(run, index) {
  return run.trial === null && run.wave === 0 && index < 22;
}
function chooseType(run, rush) {
  if (rush) {
    const pattern = ['dash','dash','dash','jelly','dash','guard','dash','twin','dash','dash','guard','dash'];
    return pattern[(run.spawned + run.area + run.wave * 2) % pattern.length];
  }
  if (isOpening(run, run.spawned)) return run.spawned % 7 === 3 ? 'dash' : 'jelly';
  if (run.trial === 0 && run.spawned % 3 !== 0) return 'dash';
  const lineup = worlds[run.area].lineup;
  return lineup[Math.floor(random(run) * lineup.length)];
}
function spawn(run, type, x, y, elite = false, rush = false, midboss=false) {
  const spec = TYPES[type];
  const boss = type === 'boss';
  if (boss) run.bossSpawned = true;
  if(midboss)run.midbossSpawned=true;
  const hp = midboss?131+16*run.area+37*Number(run.trial!==null):type==='tin'?spec.hp+run.area:spec.hp + (boss ? 23 * run.area + 36 * (run.trial !== null) : Math.floor(run.area * (isOpening(run,run.spawned) ? .65 : 1.7) + run.wave * 3.3)) + (elite ? (run.trial===null && run.area>=3?29:40) : 0) + (rush ? boss ? (run.trial===null?70+20*run.area:100+34*run.area) : elite ? (run.trial===null?7+5*run.area:7+8*run.area) : 2 + run.wave * 2 : 0);
  const durable = boss ? Math.round(hp*1.30) : midboss ? Math.round(hp*1.12) : hp;
  run.enemies.push({
    id: ++run.serial, x, y, type, elite, rush, ...(midboss?{midboss:true}:{}), hp:durable, max:durable, radius: spec.radius * (midboss?1.89:elite ? 1.60 : 1.16),
    speed: spec.speed * (run.trial === 0 ? 1.16 : 1) * (rush && !elite ? (type==='dash'?1.14+run.area*.012:1.10) : 1),
    attackAt: 0, rangedAt:run.waveTime+1.7+(run.serial%5)*.39, hit: 0, slow: 0, stage: 0, cue: 0,
  });
}
function waveSpawns(run) {
  const plan=stagePlan(run), total=plan.total;
  const compact=run.battlePacing===2;
  const mode=compact?plan.bossKind:run.wave===2?'boss':null;
  const stillPending=()=>mode==='midboss'?!run.midbossSpawned:mode==='boss'?!run.bossSpawned:false;
  const reserveBoss=()=>stillPending()&&run.spawned<total;
  const eventAt=compact?(plan.actTimes?.[1]??0):null;
  if(reserveBoss()&&(compact?run.waveTime>=eventAt-BOSS_ALERT_DURATION:run.spawned>=Math.floor(total*.83))){
    if(!run.bossAlertUntil)run.bossAlertUntil=run.elapsed+BOSS_ALERT_DURATION;
    else if(run.elapsed>=run.bossAlertUntil){
      const side=patternFor(run,plan,Math.max(run.spawned,plan.rush),0);
      const edge=mode==='midboss'?510+random(run)*74:550+random(run)*131, spread=(random(run)-.5)*300;
      spawn(run,mode==='midboss'?'guard':'boss',
        side===1?gate.x+edge:side===3?gate.x-edge:gate.x+spread,
        side===2?gate.y+edge:side===0?gate.y-edge:gate.y+spread,
        mode==='midboss',true,mode==='midboss');
      run.spawned++;
      run.bossAlertUntil=0;
    }
  }
  const index=run.spawned;
  if(index>=total||(reserveBoss()&&index>=total-1))return;
  if(compact&&stillPending()&&index>=plan.rush)return;
  if(!compact&&index && !run.enemies.length && index!==plan.build && index!==plan.rush) run.spawnAt=Math.min(run.spawnAt,run.waveTime+1.15);
  if(run.waveTime<run.spawnAt)return;
  const first=isOpening(run,index), rush=index>=plan.rush;
  const boundary=index<plan.build ? plan.build : index<plan.rush ? plan.rush : total;
  const number = plan.settle&&index<24?6:plan.learn && index===0 ? 9 : rush ? 13+run.wave+Math.floor(run.area*1.7)+Number(run.trial!==null)*2+(plan.rushExtra??0)
    : index<plan.build ? 7+run.wave+Math.floor(run.area/2) : 9+run.wave+Number(index%5===0);
  const group=Math.min(number,boundary-index-(boundary===total&&reserveBoss()?1:0));
  for(let i=0;i<group;i++){
    const siege=run.battlePacing===2&&rush&&index<=plan.rush+3&&run.wave>=1&&run.trial===null&&i<Math.min(group,run.wave===2?8:4);
    const side=patternFor(run,plan,index,i);
    const family=chooseType(run,rush);
    // Replace a few regular spawns, not a full front; no early tutorial or boss change.
    const tin=!first && run.wave===1 && i===1 && index===plan.rush && !run.enemies.some(e=>e.type==='tin');
    const type=tin?'tin':siege?'guard':(!first && index>=plan.build && (run.wave>0||run.area>0) && i===Math.min(4,group-1) && group>=4)?'caster':(rush && i===0) || (!rush && plan.style==='escort' && i===0 && index>=plan.build) ? 'guard' : family;
    const elite=type!=='tin'&&type!=='caster'&&type!=='dash'&&!first && (rush ? type==='guard' && (i===0 || run.area>=2 && i%3!==1) : run.spawned%32===21);
    const spread=(random(run)-.5)*(first?158:rush?300:312);
    const stagger=type==='dash'&&rush?[-35,12,64,30][(i+side)%4]:0;
    const edge=first ? 322+i*18+random(run)*80 : (rush?550:594)+random(run)*(rush?131:135)+(type==='caster'?34:0)+stagger;
    const distance=siege&&!tin?298+(i%3)*24+run.area*4:edge;
    const x=side===1?gate.x+distance:side===3?gate.x-distance:gate.x+spread;
    const y=side===2?gate.y+distance:side===0?gate.y-distance:gate.y+spread;
    spawn(run,type,x,y,elite,rush);
    if(siege&&!tin){
      const ram=run.enemies.at(-1);
      ram.siege=true;ram.speed=116+run.area*2;
      ram.hp=ram.max=Math.round(ram.max*1.37+22);
    }
    run.spawned++;
  }
  const gap=run.spawned===plan.rush ? plan.rest : run.spawned===plan.build ? 4.8
    : first ? plan.settle?6.1:4.65 : rush ? 3.8-Math.min(5,run.area)*.065+.30*random(run) : plan.pulse*(.89+random(run)*.22);
  run.spawnAt=compact?spawnTimeFor(plan,run.spawned):run.waveTime+gap;
}
// Four visible sentries start outside the refill circle. A busy lane gradually
// gives ground; a cleared lane walks back out instead of snapping to its post.
const WATCH_DISTANCE=251;
const WATCH_RETREAT=131;
export const watchLane=e=>(Math.round(Math.atan2(e.y-gate.y,e.x-gate.x)/(Math.PI/2))+1+4)%4;
export function watchPosts(run) {
  return Array.from({length:4},(_,side)=>{
    const pressure=run.watchPressure?.[side]??0;
    const angle=(side-1)*Math.PI/2, r=WATCH_DISTANCE-WATCH_RETREAT*pressure;
    return {x:gate.x+Math.cos(angle)*r,y:gate.y+Math.sin(angle)*r,side,pressure};
  });
}
function updateWatch(run,dt){
  run.watchPressure??=[0,0,0,0];
  const loads=[0,0,0,0];
  const fronts=watchPosts(run);
  for(const e of run.enemies){
    if(e.type==='caster')continue;
    const lane=watchLane(e), post=fronts[lane];
    const radial=distance(e,gate), front=distance(post,gate);
    if(radial<=front+58&&radial>=95)
      loads[lane]+=e.siege?2.25:e.type==='boss'?3.4:e.midboss?2.7:e.type==='guard'?1.65:e.type==='dash'?.66:.91;
  }
  const resilience=1+forgeRank(run,'friend')*.042+(fortGuardCount(run)+chestGuardCount(run))*.075;
  for(let i=0;i<4;i++){
    const load=loads[i];
    const rate=load>0?Math.min(.38,(.072+load*.049+run.area*.007)/resilience):-.30;
    run.watchPressure[i]=clamp(run.watchPressure[i]+dt*rate,0,1);
  }
  return watchPosts(run);
}
export function friendSpot(index, guard = false, run=null) {
  if(guard){
    const post=watchPosts(run??{})[(index+1)%4],a=index*Math.PI/2;
    return {x:post.x-Math.cos(a)*27-Math.sin(a)*44,y:post.y-Math.sin(a)*27+Math.cos(a)*44};
  }
  const angle = (index>=3 ? (index===3?.05:1.05) : index * 2 / 3+1.17) * Math.PI;
  return { x: gate.x + Math.cos(angle) * 176, y: gate.y + Math.sin(angle) * 176 };
}
function coinFlight(fx, from, to, style, count = 1) {
  for (let i = 0; i < count; i++) {
    const life = style === 'bank' ? .48 + i * .032 : style === 'spill' ? .30 : style === 'magnet' ? .29 : style === 'bead' ? .37 : .34;
    fx.coins.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, style, i, life, duration: life });
  }
  if (fx.coins.length > 64) fx.coins.splice(0, fx.coins.length - 64);
}
export function depositCoins(run, fx) {
  if (run.outcome !== 'play' || !run.cargo || !inCastle(run.player) || run.elapsed < run.depositAt) return false;
  const amount = run.cargo, before = fortGuardCount(run), hpBefore = run.hp;
  run.cargo = 0;
  run.coins += amount;
  run.deposited += amount;
  run.deposits++;
  run.depositAt = run.elapsed + .72;
  const after = fortGuardCount(run);
  run.maxHp += 9 * (after - before);
  run.hp = Math.min(run.maxHp, run.hp + Math.floor(amount * .59) + 9 * (after - before));
  coinFlight(fx, run.player, { x: gate.x, y: gate.y - 30 }, 'bank', Math.min(12, Math.max(4, Math.ceil(amount / 3))));
  battleMoment(fx,'bank',gate.x,gate.y);
  fx.labels.push({ x: gate.x, y: gate.y + 20, life: 1.25, text: 'おしろに ＋' + amount + (run.hp > hpBefore ? '　♥＋' + (run.hp - hpBefore) : '') });
  if (after > before) fx.labels.push({ x: gate.x, y: gate.y - 54, life: 1.3, text: 'まもりねこ ＋' + (after - before) + '！' });
  return true;
}
export function steer(run, x, y, dt) {
  const magnitude = Math.hypot(x,y);
  if (!magnitude) { stopMoving(run); return; }
  const ratio = Math.min(1, magnitude) / magnitude;
  const speed = playerSpeed(run);
  const p = run.player;
  setTarget(run, p.x + x * ratio * speed * dt, p.y + y * ratio * speed * dt);
}
export function learnReward(run, fx, rush = false) {
  if (run.outcome !== 'play' || (rush && run.study < STUDY_CHARGE)) return false;
  if (rush) {
    run.study = 0;
    run.studyCount++;
    run.heroHp = Math.min(heroMaxHp(run),(run.heroHp ?? heroMaxHp(run))+Math.ceil(heroMaxHp(run)*.35));
    run.coins += 14 + run.level;
    run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .20));
    run.charge = BURST_CHARGE;
  }
  run.blessing = Math.max(run.blessing, rush ? MAGIC_RUSH_SECONDS : 8);
  if(rush){run.magicRush=true;run.techAt={};run.spellAt=run.waveTime;}
  if(rush)run.magic=MAGIC_MAX;
  earnXp(run, fx, rush ? 24 : 15);
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: 150, life: .55, color: '#fff0a8' });
  return true;
}
// Award a tangible benefit for every correct answer, even at full skill rank.
export function correctAnswerBonus(run,fx) {
  if(run.outcome!=='play')return null;
  const oldCastle=run.hp, oldHero=run.heroHp??heroMaxHp(run), oldLevel=run.level, oldXp=run.xp, coins=8;
  run.coins+=coins;
  run.hp=Math.min(run.maxHp,run.hp+7);
  run.heroHp=Math.min(heroMaxHp(run),oldHero+11);
  earnXp(run,fx,8);
  const {x,y}=run.player;
  fx.rings.push({x,y,radius:76,life:.46,color:'#ffe9a2'});
  let xp=run.xp-oldXp;
  for(let level=oldLevel;level<run.level;level++)xp+=xpGoal(level);
  return {coins,castleHp:Math.round(run.hp-oldCastle),heroHp:Math.round(run.heroHp-oldHero),xp};
}
function earnXp(run, fx, amount) {
  if (run.level >= MAX_LEVEL) return;
  run.xp += amount;
  let gained = false;
  while (run.level < MAX_LEVEL && run.xp >= xpGoal(run.level)) {
    run.xp -= xpGoal(run.level);
    run.level++;
    run.coins += 3;
    run.hp = Math.min(run.maxHp, run.hp + (run.trial === 2 ? 2 : 4));
    gained = true;
  }
  if (run.level >= MAX_LEVEL) run.xp = 0;
  if (gained) {
    run.heroHp = heroMaxHp(run);
    run.heroSafe = Math.max(run.heroSafe ?? 0,.65);
    fx.labels.push({ x: run.player.x, y: run.player.y - 14, text: 'レベル ' + run.level + '！', life: .9 });
    fx.rings.push({ x: run.player.x, y: run.player.y, radius: 83, life: .55, color: '#a1ffe1' });
  }
}
function nearest(run, origin, range, excluded, onlyTin=false, targetFilter=null) {
  let selected = null;
  for (const enemy of run.enemies) {
    if (excluded.has(enemy.id)||(onlyTin&&enemy.type!=='tin')||(targetFilter&&!targetFilter(enemy))) continue;
    const gap = distance(origin, enemy);
    if (gap < range + enemy.radius * .55) {
      range = gap - enemy.radius * .55;
      selected = enemy;
    }
  }
  return selected;
}
const guardTarget=e=>e.type!=='caster';
const beamLife = {'watch-bolt':.33,scratch:.23,fire:.27,lightning:.25,ice:.31,wind:.29,orbit:.28,barrier:.28,bolt:.26};
function castPose(run,fx,origin,enemy,actor=null) {
  if(origin!==run.player&&!actor)return;
  const motion={at:run.elapsed,left:enemy.x<origin.x};
  if(actor)(fx.crewCasts??={})[actor]=motion;
  else if(!fx.cast||run.elapsed-fx.cast.at>.19)fx.cast=motion;
}
function strike(run,fx,origin,enemy,damage,color,style,actor=null) {
  castPose(run,fx,origin,enemy,actor);
  recordLaunch(fx.soundBeat,style);
  const duration=(beamLife[style]??.20)+.045+motionPower(run.level,finePower(run)*3)*.075;
  fx.beams.push({x:origin.x,y:origin.y-9,tx:enemy.x,ty:enemy.y-4,life:duration,duration,color,style});
  hurt(run,fx,enemy,damage,color,true,style,Math.atan2(enemy.y-origin.y,enemy.x-origin.x));
}
function shoot(run, fx, origin, range, damage, color, count = 1, style = 'star', actor=null, targetFilter=null) {
  const targeted = new Set();
  for (let index = 0; index < count; index++) {
    const enemy = (style==='scratch'&&nearest(run,origin,reach(range)+24,targeted,true)) || nearest(run, origin, reach(range), targeted,false,targetFilter);
    if (!enemy) return;
    targeted.add(enemy.id);
    strike(run,fx,origin,enemy,damage,color,style,actor);
  }
}
function hurt(run, fx, enemy, damage, color, charge = true, style='star',angle=0) {
  if(enemy.type==='tin'&&style!=='scratch'){
    if(!(enemy.wardFlash>.10)){
      enemy.wardFlash=.18;
      if(fx.sparks.length<24)fx.sparks.push({x:enemy.x,y:enemy.y-18,life:.27,span:.27,color:'#c6f9ff',shell:true,style:'reflect',angle});
    }
    fx.soundBeat.reflect++;
    return false;
  }
  // Advanced raid shields resist chip shots, not the auto burst or the quiz spell.
  const shell=enemy.rush && run.area>=2 && (enemy.elite||enemy.type==='boss') && charge && run.blessing<=0;
  let applied=shell?Math.max(1,Math.floor(damage*(run.trial===null?.84-(run.area-2)*.044:.67-(run.area-2)*.073))):damage;
  if(enemy.siege&&!magicRushActive(run)&&!['scratch','burst','ward','watch-bolt','leaf'].includes(style))applied*=.70;
  if(enemy.type==='boss'){
    const guard=enemy.bossBrace??0;
    const near=distance(enemy,run.player)<195;
    if(guard>0){
      if(style==='scratch'&&near){
        // Not an immune phase: a child who stays close can break the brace
        // without needing to read a HUD or dodge on a timer.
        enemy.bossBrace=Math.min(guard,Math.max(enemy.bossBraceMin??0,.17,guard-.45));
        applied*=1.23;
      } else applied*=(style==='burst'||magicRushActive(run))?.78:.46;
    }else if((enemy.bossOpen??0)>0&&(style==='scratch'||magicRushActive(run)))applied*=1.22;
    else if(!near&&!magicRushActive(run)&&style!=='burst')applied*=.77;
    const marks=[.63,.29];
    const mark=marks.findIndex((ratio,i)=>i>=(enemy.stage??0)&&enemy.hp>enemy.max*ratio&&enemy.hp-applied<=enemy.max*ratio);
    if(mark>=0&&guard<=0){
      applied=enemy.hp-enemy.max*marks[mark];
      enemy.stage=mark+1;
      enemy.bossBrace=mark===0?2.15:1.95;
      enemy.bossBraceMin=mark===0?1.18:1.04;
      enemy.cue=0;
      delete enemy.aim;
      fx.rings.push({x:enemy.x,y:enemy.y,radius:enemy.radius*2.1,life:.58,color:'#ffc581'});
      fx.labels.push({x:enemy.x,y:enemy.y-55,text:'ボスが ふんばった！',life:1.08});
    }else if(guard>0){
      // Soft floor gives each attack change a chance to appear; duration is
      // short and can be cut down with scratches.
      const floor=enemy.max*(marks[Math.max(0,enemy.stage-1)]??.29)*.71;
      applied=Math.min(applied,Math.max(0,enemy.hp-floor));
    }
  }
  enemy.hp-=applied;
  enemy.hit = .19;
  const big=enemy.type==='boss'||style==='burst'||style==='lightning';
  const power=motionPower(run.level,finePower(run)*3,run.techs?.[style]??0,run.blessing>0);
  const core=big?.32:.255;
  const span=core+(spellRow(style)!==undefined?.13+power*.18:power*.07);
  const mark={x:enemy.x,y:enemy.y-12,life:span,span,color,shell,style,big,angle,power};
  if(fx.sparks.length<24)fx.sparks.push(mark);
  else if(big||shell){
    const i=fx.sparks.findIndex(p=>!p.big&&!p.shell);
    if(i>=0)fx.sparks.splice(i,1,mark);
  }
  fx.hitSignal=strongestHit(fx.hitSignal,style,shell,enemy.type==='boss',enemy.hp<=0);
  fx.soundBeat.hit=fx.hitSignal;
  fx.lastHitStyle = style;
  run.hits++;
  if (enemy.hp <= 0) defeat(run, fx, enemy, color, charge);
}
// Real damage and visual radius share this measurement (field pixels).
export const starOrbitRadius=(rank)=>rank>0?reach(250+rank*32):0;
export const starOrbitDamage=(run,rank)=>2+rank*.85+Math.min(1.6,rankFromLevel(run)*.11+finePower(run)*.12);
const techCadence=Object.freeze({fire:2.38,lightning:3.25,ice:1.18,wind:1.10,orbit:2.10,barrier:3.75});
const fastSpell=run=>magicDry(run)||legacyPower(run)<2&&run.blessing<=0;
const spellCooldown=run=>fastSpell(run)?1.50:magicRushActive(run)?.78:run.blessing>0?1.38:2.60;
const meleeCooldown=run=>Math.max(.19,.50-.029*finePower(run)-.008*run.level-(magicRushActive(run)?.12:run.blessing>0?.06:0));
const techCooldown=(run,key,rank)=>techCadence[key]*(rank===2?.82:1)*(magicRushActive(run)?.45:run.blessing>0?.78:1);
export function combatCooldowns(run){
  if(!run)return [];
  const row=(key,group,label,rem,duration)=>{
    const remaining=Math.max(0,rem);
    return {key,group,label,remaining,duration,progress:clamp(1-remaining/duration,0,1)};
  };
  const spell=fastSpell(run);
  return [row('scratch','melee','ひっかき',run.attack??0,meleeCooldown(run)),
    row('spell',spell?'fast':'strong','おしろの まほう',(run.spellAt??0)-run.waveTime,spellCooldown(run)),
    ...Object.entries(ATTACKS).filter(([key])=>run.techs?.[key]>0).map(([key,data])=>
      row(key,['orbit','barrier'].includes(key)?'orbit':['fire','lightning'].includes(key)?'strong':'fast',data.name,
        (run.techAt?.[key]??0)-run.waveTime,techCooldown(run,key,run.techs[key])))];
}
// Chests improve learned attacks; each triggers automatically when a nearby target is in range.
const techList=Object.keys(ATTACKS);
function chestAttacks(run,fx) {
  if(magicDry(run) || !run.enemies.length || !run.techs || !techList.some(key=>run.techs[key]>0)) return;
  const o=run.player, bonus=rankFromLevel(run)*.25+finePower(run)*.72;
  const ready=(key,action)=>{
    const n=Math.min(TECH_CAP,run.techs[key]??0);
    if(n<1||run.waveTime<(run.techAt?.[key]??0))return;
    if(action(n)){
      run.techAt??={};
      run.techAt[key]=run.waveTime+techCooldown(run,key,n);
    }
  };
  for(const key of techList) switch(key){
    case 'fire': ready(key,n=>{
      const e=nearest(run,o,reach(248+n*16),new Set());
      if(!e)return false;
      const close=run.enemies.filter(v=>v!==e&&distance(v,e)<reach(62+n*9)).slice(0,2+n);
      strike(run,fx,o,e,12+n*4+bonus,'#ffa05c',key);
      for(const v of close) strike(run,fx,e,v,4+n*2+bonus*.5,'#ffb067',key);
      return true;
    });break;
    case 'lightning':ready(key,n=>{
      let source=o;
      const hit=new Set();
      for(let i=0;i<2+n;i++){
        const e=nearest(run,source,reach(i===0?277:156),hit);
        if(!e)break;
        hit.add(e.id);strike(run,fx,source,e,8+n*2.5+bonus,'#f5de7d',key);
        source=e;
      }
      return hit.size>0;
    });break;
    case 'ice':ready(key,n=>{
      const hit=new Set();
      for(let i=0;i<n+1;i++){
        const e=nearest(run,o,reach(251),hit);
        if(!e)break;
        if(e.type!=='tin')e.slow=Math.max(e.slow??0,1.0+n*.36);
        hit.add(e.id);strike(run,fx,o,e,3.8+n*1.6+bonus,'#9ee6ff',key);
      }
      return hit.size>0;
    });break;
    case 'wind':ready(key,n=>{
      const first=nearest(run,o,reach(278),new Set());
      if(!first)return false;
      const a=Math.atan2(first.y-o.y,first.x-o.x);
      const swept=run.enemies.filter(v=>distance(v,o)<reach(280) && Math.cos(Math.atan2(v.y-o.y,v.x-o.x)-a)>.64).slice(0,n+3);
      for(const e of swept){
        const angle=Math.atan2(e.y-gate.y,e.x-gate.x);
        const d=e.type==='tin'?0:e.type==='boss'?13:31+n*12;
        // Always push attackers away from the castle, never into the wall.
        e.x=clamp(e.x+Math.cos(angle)*d,24,width-24);
        e.y=clamp(e.y+Math.sin(angle)*d,36,height-36);
        strike(run,fx,o,e,3+n*1.1+bonus,'#9af3cb',key);
      }
      return swept.length>0;
    });break;
    case 'orbit':ready(key,n=>{
      const r=starOrbitRadius(n), close=run.enemies.filter(v=>distance(v,o)<=r).slice(0,18+n*5);
      if(!close.length)return false;
      const duration=n===2?.76:.67, color='#ffe89d';
      fx.rings.push({x:o.x,y:o.y,radius:r,life:duration,duration,color,style:'star-orbit',rank:n,blessed:magicRushActive(run)});
      castPose(run,fx,o,close[0]);
      recordLaunch(fx.soundBeat,key); // one sweep, not one cast sound per enemy
      const damage=starOrbitDamage(run,n);
      for(let i=0;i<close.length;i++){
        const e=close[i], angle=Math.atan2(e.y-o.y,e.x-o.x);
        if(i<5)fx.beams.push({x:e.x-Math.cos(angle)*32,y:e.y-Math.sin(angle)*32-4,tx:e.x,ty:e.y-4,life:.26,duration:.26,color,style:key});
        hurt(run,fx,e,damage,color,true,key,angle);
      }
      return true;
    });break;
    case 'barrier':ready(key,n=>{
      const close=run.enemies.filter(v=>distance(v,o)<reach(118)+v.radius*.35).slice(0,4+n);
      if(!close.length)return false;
      run.heroBarrier=.95+n*.56;
      fx.rings.push({x:o.x,y:o.y,radius:reach(110+n*12),life:.52,color:'#a3fff0',style:key});
      for(const e of close) {
        const a=Math.atan2(e.y-gate.y,e.x-gate.x), d=e.type==='boss'||e.type==='tin'?0:18+n*5;
        e.x=clamp(e.x+Math.cos(a)*d,24,width-24);
        e.y=clamp(e.y+Math.sin(a)*d,36,height-36);
        strike(run,fx,o,e,3.4+n*1.7+bonus,'#a3fff0',key);
      }
      return true;
    });break;
  }
}

function hitHero(run,fx,enemy) {
  run.heroSafe = .82;
  if(run.heroBarrier>0){
    fx.rings.push({x:run.player.x,y:run.player.y,radius:68,life:.40,color:'#a3fff0',style:'barrier'});
    return;
  }
  const damage = enemy.projectile ? (enemy.type==='boss'?(inCastle(run.player)?4:6):5) : enemy.type==='boss' ? 12 : enemy.midboss?10:enemy.elite ? 8 : 4;
  run.heroHp=Math.max(0,run.heroHp-damage);
  fx.heroHit=.29;
  if (run.heroHp>0)return;
  run.heroFalls=(run.heroFalls??0)+1;
  run.player=position();
  run.heroHp=Math.ceil(heroMaxHp(run)*.61);
  run.heroSafe=2.7;
  fx.labels.push({x:run.player.x,y:run.player.y-26,text:'おしろで ひとやすみ！',life:1.8});
  fx.rings.push({x:run.player.x,y:run.player.y,radius:80,life:.55,color:'#a3fff0'});
}
function specialSpell(run, fx) {
  const power=legacyPower(run);
  if(magicDry(run)){
    if(run.waveTime>=run.spellAt && nearest(run,run.player,reach(152),new Set())){
      shoot(run,fx,run.player,152,(4+run.level*.30)*.5,'#b8bad3',1,'star');
      run.spellAt=run.waveTime+spellCooldown(run);
    }
    return;
  }
  const blessed = run.blessing > 0;
  if (power < 2 && !blessed){
    if(run.waveTime>=run.spellAt && nearest(run,run.player,reach(152),new Set())){
      shoot(run,fx,run.player,152,4+run.level*.30,'#cfecff',1,'star');
      run.spellAt=run.waveTime+spellCooldown(run);
    }
    return;
  }
  if (run.waveTime < run.spellAt) return;
  const origin = run.player;
  const radius = power >= 4 ? 249 : 125 + 13 * power;
  const damage = 3 + power * 2 + Math.floor(run.level / 3) + (magicRushActive(run)?7:blessed?5:0);
  if (power >= 3 && power !== 4) {
    const color = '#b9eaff';
    shoot(run, fx, origin, radius + 45, damage + 2, color, power >= 5 ? 8 : 4, 'bolt');
  } else {
    const color = power >= 4 ? '#f9a9df' : '#ffe09b';
    const targets = [...run.enemies].filter(enemy => distance(enemy, origin) < reach(radius));
    if (!targets.length) return;
    fx.rings.push({ x: origin.x, y: origin.y, radius:reach(radius), life: .55, color, style:'orbit' });
    castPose(run,fx,origin,targets[0]);
    recordLaunch(fx.soundBeat,'orbit');
    for (const enemy of targets) hurt(run, fx, enemy, damage, color, true, 'orbit');
  }
  run.spellAt = run.waveTime + spellCooldown(run);
}
const addBurstCharge=(run,n)=>{run.charge=Math.min(BURST_CHARGE,(run.charge??0)+n);};
export const burstMeter = run => clamp((run.charge??0)/BURST_CHARGE,0,1);
export const burstReady = run => run.outcome==='play'&&burstMeter(run)===1;
export function releaseBurst(run, fx) {
  if (!burstReady(run)) return false;
  run.charge=0;
  const weak=magicDry(run);
  run.bursts++;
  callBurstGuests(run,fx,FIELD);
  castPose(run,fx,run.player,nearest(run,run.player,BURST_RADIUS,new Set())??run.player);
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: BURST_RADIUS, life: .84, color: weak?'#c4bbd2':'#fdb9e9', style: weak?'orbit':'burst' });
  for (const enemy of [...run.enemies]) {
    if (distance(enemy, run.player) > BURST_RADIUS + enemy.radius * .35) continue;
    hurt(run, fx, enemy, (20 + finePower(run) * 4 + run.level)*(weak?.5:1), weak?'#b8bad3':'#ed92cd', false, 'burst');
  }
  for (const coin of run.drops) {
    if (!inCastle(run.player) && distance(coin, run.player) <= BURST_RADIUS + 40) coin.pulled = true;
  }
  return true;
}
function dropSpot(run, enemy) {
  const angle = Math.atan2(enemy.y - gate.y, enemy.x - gate.x);
  // Loot from the final ring rolls outside the plaza: you have to leave the gate to harvest it.
  const reach = Math.max(HOME_RADIUS + 83, distance(enemy, gate));
  return {
    x: clamp(gate.x + Math.cos(angle) * reach + (random(run) - .5) * 26, 24, width - 24),
    y: clamp(gate.y + Math.sin(angle) * reach + (random(run) - .5) * 26, 36, height - 36),
  };
}
// Merge only when a crowded field reaches its drawing budget; keep every
// reward's value and preserve the remaining floor positions.
function nearestFloor(items,p,skip=()=>false) {
  let best=null,min=Infinity;
  for(const item of items) if(!skip(item)){
    const d=distance(item,p);
    if(d<min){min=d;best=item;}
  }
  return best;
}
function dropBead(run,enemy,value) {
  const beads=run.beads??=[];
  value *= chestXpActive(run) ? 2 : 1;
  const p={x:clamp(enemy.x,24,width-24),y:clamp(enemy.y,36,height-36),value,age:0};
  if(beads.length<MAX_BEADS) beads.push(p);
  else (nearestFloor(beads,p,b=>b.pulled||b.magnet)||nearestFloor(beads,p)).value+=value;
}
function addFloorCoin(run,coin) {
  if(run.drops.length<MAX_COINS)run.drops.push(coin);
  else (nearestFloor(run.drops,coin,c=>c.magnet)||nearestFloor(run.drops,coin)).value+=coin.value;
}
function markMagnet(items,player) {
  for(const item of items) if(!item.magnet){
    item.magnet=true;
    item.magDelay=.11+Math.min(.22,distance(item,player)*.00016);
  }
}
function chaseMagnet(item,player,dt){
  item.magDelay=Math.max(0,(item.magDelay??0)-dt);
  if(item.magDelay>0)return false;
  move(item,player.x,player.y,Math.max(645,distance(item,player)*.92),dt);
  return true;
}
function triggerMagnet(run,fx) {
  run.magCalls=(run.magCalls??0)+1;
  // Both drops from the triggering kill already exist. Do not restart old sweeps.
  markMagnet(run.drops,run.player);
  markMagnet(run.beads??[],run.player);
  const {x,y}=run.player;
  fx.rings.push({x,y,radius:285,life:.66,color:'#fff19d',style:'magnet'});
}
function collectBeads(run,fx,dt) {
  const beads=run.beads??=[];
  let xp=0;
  for(let i=beads.length-1;i>=0;i--){
    const b=beads[i];
    b.age=Math.min(86400,b.age+dt);
    if(b.magnet){
      if(!chaseMagnet(b,run.player,dt))continue;
    }else{
      if(b.age<.11)continue;
      const near=run.blessing>0?188:169, gap=distance(b,run.player);
      if(gap<near)b.pulled=true;
      if(b.pulled)move(b,run.player.x,run.player.y,526,dt);
    }
    if(distance(b,run.player)<44){
      xp+=b.value;
      if(b.magnet)run.magXp=(run.magXp??0)+b.value;
      run.beadPickups=(run.beadPickups??0)+1;
      if(fx.coins.length<60)coinFlight(fx,b,run.player,b.magnet?'magnet-bead':'bead');
      if(!b.magnet)battleMoment(fx,'bead',run.player.x,run.player.y-17);
      beads.splice(i,1);
    }
  }
  if(xp>0)earnXp(run,fx,xp);
}
function collectGems(run,fx,dt) {
  const gems=run.gemDrops??=[];
  for(let i=gems.length-1;i>=0;i--){
    const gem=gems[i];
    gem.age+=dt;
    if(gem.age>=GEM_LIFETIME){gems.splice(i,1);continue;}
    if(gem.age<.16)continue;
    const gap=distance(gem,run.player);
    if(gap>86)continue;
    if(gap>=37)move(gem,run.player.x,run.player.y,590,dt);
    if(distance(gem,run.player)>=37)continue;
    run.gemPickups=(run.gemPickups??0)+1;
    gems.splice(i,1);
    coinFlight(fx,gem,run.player,'gem');
    battleMoment(fx,'gem',run.player.x,run.player.y-10);
    fx.labels.push({x:gem.x,y:gem.y-28,text:'ジェム ＋1',life:1.18});
  }
}
function dropSqueeze(run,enemy) {
  if(enemy.type==='mini')return;
  if(enemy.type!=='boss'&&!enemy.midboss){
    const before=run.squeezeKills??0;
    run.squeezeKills=before+1;
    if(!crossedSqueezeBudget(run,before))return;
  }
  const drops=run.squeezeDrops??=[];
  const pickup={x:clamp(enemy.x,30,width-30),y:clamp(enemy.y,42,height-42),age:0,value:1};
  if(drops.length<MAX_SQUEEZE_DROPS)drops.push(pickup);
  else {
    // No lost rewards if a long unattended fight fills the drawing budget.
    const pile=nearestFloor(drops,pickup);
    pile.value++;
  }
}
function collectSqueezes(run,fx,dt) {
  const drops=run.squeezeDrops??=[];
  let count=0;
  for(let i=drops.length-1;i>=0;i--){
    const item=drops[i];
    item.age=Math.min(SQUEEZE_DROP_LIFETIME,item.age+dt);
    if(item.age<.24)continue;
    const gap=distance(item,run.player);
    if(gap>96)continue;
    if(gap>=42)move(item,run.player.x,run.player.y,540,dt);
    if(distance(item,run.player)>=42)continue;
    count+=item.value;
    drops.splice(i,1);
    if(fx.coins.length<60)coinFlight(fx,item,run.player,'squeeze');
  }
  if(count){
    run.squeezePickups=(run.squeezePickups??0)+count;
    fx.labels.push({x:run.player.x,y:run.player.y-48,text:'スクイーズ ＋'+count,life:1.28});
  }
}
function defeat(run, fx, enemy, color, charge = true) {
  run.enemies.splice(run.enemies.indexOf(enemy), 1);
  run.kills++;
  const jumbo = enemy.type === 'boss';
  dropSqueeze(run,enemy);
  if(jumbo){fx.bossDefeatSerial=(fx.bossDefeatSerial??0)+1;battleMoment(fx,'boss-defeat',enemy.x,enemy.y-16);}
  else {fx.soundBeat.defeats++;battleMoment(fx,'enemy-defeat',enemy.x,enemy.y-10);}
  if(enemy.midboss){
    fx.labels.push({x:enemy.x,y:enemy.y-24,text:'ちゅうボスを たおした！',life:1.65});
    fx.rings.push({x:enemy.x,y:enemy.y,radius:95,life:.65,color:'#ffd38b',style:'orbit'});
  }
  dropBead(run,enemy,jumbo ? 36 : enemy.elite ? 14 : enemy.type === 'mini' ? 1 : 2);
  if(dropsGem(run.gemSeed??run.rng,enemy)){
    const gems=run.gemDrops??=[];
    if(gems.length>=MAX_GEM_DROPS)gems.shift();
    gems.push({x:clamp(enemy.x,24,width-24),y:clamp(enemy.y,36,height-36),age:0});
  }
  if (enemy.type !== 'mini') run.study = Math.min(STUDY_CHARGE, run.study + (enemy.elite ? 3 : 1));
  if (charge) addBurstCharge(run,jumbo?4:1);
  run.chain = run.elapsed < run.chainUntil ? run.chain + 1 : 1;
  run.chainUntil = run.elapsed + CHAIN_TIME;
  const chainBonus = run.chain % 5 === 0 ? Math.min(6, run.chain / 5 + 1) : 0;
  if (chainBonus && run.chain%MAGNET_MILESTONE!==0) fx.labels.push({ x: enemy.x, y: enemy.y, life: .9, text: run.chain + 'れんさ ＋' + chainBonus });
  if(fx.motes.length<22||jumbo)fx.motes.push({x:enemy.x,y:enemy.y,life:.50,color,jumbo});
  const amount = (isOpening(run, enemy.id - 1) ? 1 : TYPES[enemy.type].coins) + Number(run.trial === 2) + chainBonus + (enemy.elite ? 7 : 0);
  const spot = dropSpot(run, enemy);
  const sweep=run.chain%MAGNET_MILESTONE===0;
  const start=sweep?{x:clamp(enemy.x,24,width-24),y:clamp(enemy.y,36,height-36)}:spot;
  addFloorCoin(run,{...start,value:amount,age:0,landing:.30});
  if(sweep) triggerMagnet(run,fx);
  else coinFlight(fx, enemy, spot, 'spill', amount >= 8 ? 3 : 1);
  if (enemy.type === 'twin') {
    for (const offset of [-17, 17]) spawn(run, 'mini', enemy.x + offset, enemy.y - 19);
  }
}
function doBossMove(run,fx,enemy,dt) {
  if(enemy.bossOpen>0)enemy.bossOpen=Math.max(0,enemy.bossOpen-dt);
  if(!(enemy.bossBrace>0))return (enemy.bossOpen??0)>0?.86:1;
  enemy.bossBraceMin=Math.max(0,(enemy.bossBraceMin??0)-dt);
  enemy.bossBrace=Math.max(enemy.bossBraceMin,enemy.bossBrace-dt);
  if(enemy.bossBrace>0)return .42;
  enemy.bossOpen=2.8;
  const pattern=worlds[run.area].pattern, side=watchLane(enemy);
  const reinforce=pattern==='split'||pattern==='rally'||pattern==='final'&&enemy.stage===2;
  if(reinforce){
    const type=pattern==='split'?'mini':'dash';
    const angles=pattern==='rally'?[-.58,.58]:[-.34,.34];
    const a=(side-1)*Math.PI/2;
    for(const turn of angles)spawn(run,type,
      clamp(enemy.x+Math.cos(a+turn)*115,28,width-28),
      clamp(enemy.y+Math.sin(a+turn)*115,42,height-42));
  }
  enemy.rangedAt=Math.min(enemy.rangedAt??Infinity,run.waveTime+(pattern==='charge'?.35:.65));
  fx.rings.push({x:enemy.x,y:enemy.y,radius:enemy.radius*2.4,life:.63,color:'#c6f6f6'});
  if(pattern==='charge'||pattern==='final')enemy.bossMarch=1.45;
  return 1;
}
export const RANGED_HALT=437;
function rangedAttack(run,fx,enemy,dt) {
  const boss=enemy.type==='boss';
  const gap=distance(enemy,run.player);
  if(enemy.aim){
    enemy.aim.left-=dt;
    if(enemy.aim.left<=0){
      const {x,y}=enemy.aim;
      const a=Math.atan2(y-enemy.y,x-enemy.x),span=boss?570:530;
      const radius=boss?19:11,speed=boss?163:190;
      const family=worlds[run.area].pattern;
      const fan=boss&&enemy.stage>0&&(family==='split'||family==='final');
      for(const turn of fan?[0,-.36,.36]:[0]){
        const dir=a+turn;
        const startX=enemy.x+Math.cos(dir)*enemy.radius*.52,startY=enemy.y+Math.sin(dir)*enemy.radius*.52;
        const pace=turn?speed*.83:speed;
        (fx.enemyShots??=[]).push({x:startX,y:startY,tx:startX+Math.cos(dir)*span,ty:startY+Math.sin(dir)*span,boss,radius:turn?radius*.78:radius,side:!!turn,speed:pace,life:.25+span/pace,wave:run.wave});
      }
      delete enemy.aim;
      enemy.rangedAt=run.waveTime+(boss?4.25:5.5)+(enemy.id%4)*.34;
    }
    return true;
  }
  if(gap<(boss?540:530)&&run.waveTime>=(enemy.rangedAt??2)){
    const delay=boss?1.05:.76;
    enemy.aim={x:run.player.x,y:run.player.y,left:delay,total:delay,fan:boss&&enemy.stage>0&&['split','final'].includes(worlds[run.area].pattern)};
    return true;
  }
  return false;
}
function updateEnemyShots(run,fx,dt){
  fx.enemyShots=(fx.enemyShots??[]).filter(shot=>{
    if(shot.wave!==run.wave || (shot.life-=dt)<=0)return false;
    move(shot,shot.tx,shot.ty,shot.speed,dt);
    if(shot.side && inCastle(shot)&&inCastle(run.player) && distance(shot,run.player)>shot.radius+19){
      // The refill circle absorbs wide side shots. Center-line shots still hit
      // softly, so a player can hold near the wall without precision dodges.
      fx.rings.push({x:shot.x,y:shot.y,radius:25,life:.22,color:'#ffddb3'});
      return false;
    }
    if(distance(shot,run.player)<=shot.radius+19){
      if(!run.heroSafe)hitHero(run,fx,{type:shot.boss?'boss':'caster',projectile:true});
      fx.rings.push({x:shot.x,y:shot.y,radius:shot.boss?48:29,life:.27,color:shot.boss?'#ff9ad4':'#bbacff'});
      return false;
    }
    return distance(shot,{x:shot.tx,y:shot.ty})>1;
  });
}
export function tick(run, fx, dt) {
  if (run.outcome !== 'play') {fx.burstGuests=null;return;}
  run.elapsed += dt;
  run.waveTime += dt;
  const {player:p}=run, dx=p.tx-p.x, dy=p.ty-p.y;
  if (Math.hypot(dx,dy)>3) {
    const goal=Math.atan2(dy,dx), angle=Number.isFinite(run.escortHeading)?run.escortHeading:-Math.PI/2;
    const turn=Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle));
    const eased=angle+turn*Math.min(1,dt*9);
    run.escortHeading=Math.atan2(Math.sin(eased),Math.cos(eased));
  }
  move(p,p.tx,p.ty,playerSpeed(run),dt);
  trackPatrol(run,fx);
  const wasMagic=magicLevel(run);
  run.magic=inCastle(p)?MAGIC_MAX:Math.max(0,wasMagic-magicRate(run)*dt);
  if(wasMagic<MAGIC_MAX-4&&inCastle(p)){
    fx.rings.push({x:p.x,y:p.y,radius:117,life:.46,color:'#a9f0ff'});
    if(wasMagic<=30)fx.labels.push({x:p.x,y:p.y-60,life:1.25,text:'まほう まんたん！'});
  }
  run.blessing = Math.max(0, run.blessing - dt);
  if(run.blessing===0)run.magicRush=false;
  run.heroSafe = Math.max(0,(run.heroSafe??0)-dt);
  run.heroBarrier = Math.max(0,(run.heroBarrier??0)-dt);
  run.heroHp = Math.min(heroMaxHp(run),(run.heroHp ?? heroMaxHp(run))+(inCastle(run.player)?3*dt:0));
  if (run.elapsed >= run.chainUntil) run.chain = 0;
  waveSpawns(run);
  const posts=updateWatch(run,dt);
  if(starRushActive(run)&&run.elapsed>=(run.starBurstAt??0)){
    addBurstCharge(run,1);
    run.starBurstAt=run.elapsed+STAR_CHARGE_INTERVAL;
  }
  specialSpell(run, fx);
  chestAttacks(run,fx);
  run.attack -= dt;
  if (run.attack <= 0) {
    const teamTrial = run.trial === 1;
    const roaming = !inCastle(run.player);
    const weapon=Object.hasOwn(SHOP_WEAPONS,run.shopKit?.weapon)?SHOP_WEAPONS[run.shopKit.weapon]:SHOP_WEAPONS.claw;
    const damage = heroAttack(run) + (roaming ? 2.6 : 0) + finePower(run) * 2.05 + (run.blessing > 0 ? 4 : 0);
    const count = (roaming || run.blessing > 0 ? 3 : 2) + Math.floor(legacyPower(run) / 2) + Math.floor(run.level / 6);
    shoot(run, fx, run.player, (teamTrial ? 96 : 112) + finePower(run) * 7 + (run.blessing > 0 ? 39 : 0) + weapon.range, damage * weapon.damage, '#fff0a3', count + weapon.count, 'scratch');
    if(run.waveTime >= (run.allyAt??0)){
    const companion=SHOP_SOLDIERS[shopRoleId(run,'companion')];
    const defender=SHOP_SOLDIERS[shopRoleId(run,'defender')];
    const allyScaling=guardDamageBonus(run), allyReach=guardRangeBonus(run);
    // Sentries start as blockers, not ranged DPS. Range upgrades let each
    // unbroken post return fire down its own lane.
    for(const post of posts){
      const sniper=sentryCounterTarget(run,post);
      if(sniper)strike(run,fx,post,sniper,2.45+allyScaling*.67,'#8cf2d9','watch-bolt','watch-'+post.side);
    }
    const defenderScaling=run.wave+Math.floor(run.level/5);
    for (let i=0;i<escortCount(run);i++){
      const hired=i===0?companion:null;
      shoot(run,fx,escortSpot(run,i),hired?.range??(teamTrial?218:183),
        otomoDamage(run,hired?.damage??(teamTrial?5:4)),hired?.color??'#b3fff1',hired?.targets??2,'leaf','escort-'+i);
    }
    for (let i=0;i<chestGuardCount(run);i++){
      const hired=i===0?defender:null;
      shoot(run,fx,lootGuardSpot(i,run),(hired?.range??153)+allyReach,((hired?.damage??3.5)+defenderScaling+allyScaling)*.55,
        hired?.color??'#fbc57f',hired?.targets??1,'ward','defender-'+i,guardTarget);
    }
    for (let i = 0; i < fortGuardCount(run); i++) shoot(run, fx, friendSpot(i, true,run), 141+allyReach,
      1.5 + Math.floor(run.level / 6)*.5+allyScaling*.58, '#ffdf88', 1, 'leaf',null,guardTarget);
    if (run.castle > 0) shoot(run,fx, gate, 109 + run.castle * 17, 2 + Math.round(run.castle * 1.65), '#ffc994', Math.min(3,run.castle), 'ward');
    run.allyAt=run.waveTime+(teamTrial?.68:.92);
    }
    run.attack = meleeCooldown(run);
  }
  tickBurstGuests(run,fx,dt,FIELD,(id,e,damage,color,origin)=>hurt(run,fx,e,damage,color,false,
    id==='ishishi'?'scratch':id==='noshishi'?'orbit':'bolt',Math.atan2(e.y-origin.y,e.x-origin.x)),
    id=>recordLaunch(fx.soundBeat,id==='zorori'?'wind':id==='noshishi'?'orbit':'scratch'));
  depositCoins(run, fx);
  for (const enemy of [...run.enemies]) {
    const patternPace=enemy.type==='boss'?doBossMove(run,fx,enemy,dt):1;
    if(enemy.bossMarch>0)enemy.bossMarch=Math.max(0,enemy.bossMarch-dt);
    const pace=patternPace*(enemy.bossMarch>0?1.38:1)*(enemy.slow>0?(enemy.type==='boss'?.80:.55):1);
    if(enemy.slow>0)enemy.slow=Math.max(0,enemy.slow-dt);
    enemy.hit = Math.max(0, enemy.hit - dt);
    if(enemy.wardFlash>0)enemy.wardFlash=Math.max(0,enemy.wardFlash-dt);
    const angle = Math.atan2(enemy.y - gate.y, enemy.x - gate.x);
    const arrival = 96 + (enemy.id % 4) * 11;
    const caster=enemy.type==='caster';
    const ranged=caster||enemy.type==='boss';
    const aiming=ranged&&!(enemy.bossBrace>0)&&rangedAttack(run,fx,enemy,dt);
    const front=posts[watchLane(enemy)];
    const gap=distance(enemy,gate),postRadius=WATCH_DISTANCE-WATCH_RETREAT*front.pressure;
    // Holding slows the incoming group, it does not kill anything automatically.
    const blocked=!caster&&front.pressure<.86&&gap>=postRadius-32&&gap<postRadius+51;
    const stride=aiming?(caster?0:.26):blocked?(enemy.type==='guard'||enemy.type==='boss'?.43:.30):1;
    const stop=caster?(enemy.holdRadius??RANGED_HALT+(enemy.id%3)*18):arrival;
    // Never pull a held or knocked-back monster backwards toward its stand-off target.
    if(gap>stop)move(enemy,gate.x+Math.cos(angle)*stop,gate.y+Math.sin(angle)*stop,enemy.speed*pace*stride,dt);
    if (!inCastle(run.player) && !run.heroSafe && distance(enemy,run.player) <= enemy.radius + 24) hitHero(run,fx,enemy);
    if (distance(enemy, gate) <= arrival + .8 && enemy.attackAt <= run.waveTime) {
      if (enemy.attackAt === 0) { enemy.attackAt = run.waveTime + (enemy.siege?.22:.58 + (enemy.id % 6) * .15); continue; }
      enemy.attackAt = run.waveTime + 1.9;
      const damage = TYPES[enemy.type].damage + (enemy.elite ? (run.trial===null&&run.area>=3?2:3) : 0) + Math.floor((run.area + run.wave) / (run.trial===null?5:4)) - Number(isOpening(run, enemy.id - 1));
      const shield=forgeRank(run,'castle');
      const siegeDamage=enemy.siege?Math.max(0,(run.area>=4?7:10+Math.round(run.area*.55))-shield*2):0;
      const applied=Math.max(1,damage+siegeDamage-Math.ceil(run.castle*.67)-Math.floor(fortRank(run.deposited)/2)-(enemy.siege?Math.floor(shield/2)+Number(run.area>=4):0));
      run.hp = Math.max(0, run.hp - applied);
      fx.impact = .27;
      fx.castleHitSerial = (fx.castleHitSerial ?? 0) + 1;
      fx.castleAlertUntil = run.elapsed + CASTLE_ALERT_SECONDS;
      if (run.hp === 0) {
        run.outcome = 'lost';
        return;
      }
    }
  }
  updateEnemyShots(run,fx,dt);
  for (let index = run.drops.length - 1; index >= 0; index--) {
    const coin = run.drops[index];
    coin.age=Math.min(86400,coin.age+dt);
    const gap=distance(coin,run.player);
    if(coin.magnet){
      if(!chaseMagnet(coin,run.player,dt))continue;
    } else {
      if(coin.age<(coin.landing||0))continue;
      if(coin.age>42){run.drops.splice(index,1);continue;}
      const near=inCastle(run.player)?(run.blessing>0?105:60):(run.chain>=5||run.blessing>0?156:97);
      if(gap<near||coin.pulled)move(coin,run.player.x,run.player.y,570,dt);
    }
    if(distance(coin,run.player)<45){
      run.cargo+=coin.value;
      run.pickups++;
      if(coin.magnet){
        run.magArrival=(run.magArrival??0)+1;
        run.magValue=(run.magValue??0)+coin.value;
        if(fx.coins.length<60)coinFlight(fx,coin,run.player,'magnet');
      }else{coinFlight(fx,coin,run.player,'pick');battleMoment(fx,'coin',run.player.x,run.player.y-7);}
      run.drops.splice(index,1);
    }
  }
  collectBeads(run,fx,dt);
  collectGems(run,fx,dt);
  collectSqueezes(run,fx,dt);
  depositCoins(run, fx);
  fx.coins = fx.coins.filter(effect => (effect.life -= dt) > 0);
  fx.taps = fx.taps.filter(effect => (effect.life -= dt) > 0);
  fx.sparks = fx.sparks.filter(effect => (effect.life -= dt) > 0);
  fx.moments = (fx.moments??[]).filter(effect => (effect.life -= dt) > 0);
  fx.beams = fx.beams.filter(effect => (effect.life -= dt) > 0);
  fx.motes = fx.motes.filter(effect => (effect.life -= dt) > 0);
  fx.rings = fx.rings.filter(effect => (effect.life -= dt) > 0);
  fx.labels = fx.labels.filter(effect => (effect.life -= dt) > 0);
  fx.impact = Math.max(0, fx.impact - dt);
  fx.heroHit = Math.max(0, fx.heroHit - dt);
  // Wait for existing magnet animation, then settle the distant floor loot once.
  if (run.spawned >= tally(run) && !run.enemies.length && inCastle(run.player) && !run.cargo && run.elapsed >= run.depositAt &&
      !run.drops.some(c=>c.magnet) && !run.beads.some(b=>b.magnet)) {
    const coins=run.drops.reduce((n,c)=>n+c.value,0),gems=run.gemDrops.length,xp=run.beads.reduce((n,b)=>n+b.value,0);
    const squeezes=(run.squeezeDrops??[]).reduce((n,item)=>n+item.value,0);
    run.clearSweep={wave:run.wave,coins,gems,xp,...(squeezes?{squeezes}:{})};
    run.drops=[];run.gemDrops=[];run.beads=[];run.squeezeDrops=[];
    run.squeezePickups=(run.squeezePickups??0)+squeezes;
    run.coins=Math.min(1000000,run.coins+coins+5);
    run.gemPickups=(run.gemPickups??0)+gems;
    if(xp)earnXp(run,fx,xp);
    run.outcome = run.wave === 2 ? 'finish' : 'wave';
    fx.burstGuests=null;
  }
}
export function rewardId(run) {
  return run.trial === null ? run.area * 3 + run.wave : run.wave === 2 ? 18 + run.area * 3 + run.trial : null;
}
