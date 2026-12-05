import { FIELD, trials, upgrades, worlds } from './worlds.js?v=10';

import { stagePlan, patternFor } from './waves.js?v=10';

const { width, height, gate } = FIELD;
export const BURST_CHARGE = 12;
export const BURST_RADIUS = 240;
export const HOME_RADIUS = 150;
export const DELIVERY_HINT=16;
export const FORGE_HOLD=.92;
export const FORGE_ORDER=['power','friend','castle'];
export const playerSpeed = run => run.blessing>0?410:355;

export const FORT_THRESHOLDS = [20, 110, 315];
export const inCastle = point => Math.hypot(point.x - gate.x, point.y - gate.y) <= HOME_RADIUS;
export const fortRank = deposited => FORT_THRESHOLDS.filter(n => n <= deposited).length;
export const STUDY_CHARGE = 8;
export const MAX_LEVEL = 12;
export const xpGoal = level => level >= MAX_LEVEL ? 0 : 9 + level * 5;
const CHAIN_TIME = 3.4;
const TYPES = {
  jelly: { speed: 69, hp: 10, damage: 3, radius: 21, coins: 2 },
  dash: { speed: 104, hp: 8, damage: 3, radius: 16, coins: 2 },
  guard: { speed: 58, hp: 25, damage: 6, radius: 26, coins: 3 },
  twin: { speed: 72, hp: 16, damage: 4, radius: 23, coins: 3 },
  mini: { speed: 65, hp: 3, damage: 1, radius: 13, coins: 1 },
  boss: { speed: 46, hp: 230, damage: 12, radius: 48, coins: 12 },
};
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const position = () => ({ x: gate.x, y: gate.y + 91, tx: gate.x, ty: gate.y + 91 });
export const emptyEffects = () => ({ motes: [], beams: [], rings: [], labels: [], coins: [], taps: [], sparks: [], impact: 0 });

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
export function newRun(area, trial = null, seed = Date.now()) {
  const rule = trial === null ? null : trials[trial].rule;
  const maxHp = rule === 'fragile' ? 71 : 104;
  return {
    area, trial, wave: 0, elapsed: 0, waveTime: 0, rng: seed >>> 0, player: position(),
    hp: maxHp, maxHp, coins: rule === 'fragile' ? 14 : area === 0 && trial === null ? 0 : 5,
    arena: 4, treasurePaid: -1, forgeNext:0, allyAt:0, forgeRanks:{power:0,friend:rule==='team'?4:0,castle:0}, patrolMask:0, patrolReady:false, rallyUntil:0, calls:0, cargo: 0, deposited: 0, deposits: 0, depositAt: 0, pickups: 0, bursts: 0, level: 1, xp: 0, study: STUDY_CHARGE, studyCount: 0, blessing: 0, spellAt: 0,
    charge: 0, chain: 0, chainUntil: 0, bossSpawned: false,
    power: 0, friend: rule === 'team' ? 1 : 0, castle: 0, enemies: [], drops: [],
    attack: 0, spawnAt: .25, spawned: 0, serial: 0, kills: 0, hits: 0, outcome: 'play',
  };
}
export function nextWave(run) {
  run.wave++;
  run.waveTime = 0;
  run.spawnAt = .14;
  run.spellAt = 0;
  run.allyAt = 0;
  run.patrolMask=0;
  run.patrolReady=false;
  run.rallyUntil=0;
  run.spawned = 0;
  run.chain = 0;
  run.chainUntil = 0;
  run.bossSpawned = false;
  run.drops = [];
  run.player = position();
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .33));
  run.outcome = 'play';
}
export const forgeCap = (run,key) => upgrades[key].caps[run.wave];
export const forgeRank = (run,key) => Math.max(run[key]*upgrades[key].levels,run.forgeRanks?.[key]??0);
const finePower = run => forgeRank(run,'power') / upgrades.power.levels;
export const allyCount = run => Math.min(upgrades.friend.max,Math.floor((forgeRank(run,'friend')+2)/4));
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

export const rallyActive=run=>run.rallyUntil>run.elapsed;
export const rallyCost=run=>36+15*run.wave+7*run.area+Math.min(96,run.calls*9);
export const scoutCount=run=>Number(Boolean(run.patrolMask&1))+Number(Boolean(run.patrolMask&2));
export function patrolPins(run) {
  const angle=((run.area+run.wave+run.calls)%4)*Math.PI/2 + Math.PI*.06;
  return [0,1].map(i=>{
    const a=angle+i*Math.PI*(run.wave===0?.58:.73);
    return {x:gate.x+Math.sin(a)*431,y:gate.y-Math.cos(a)*435,bit:1<<i};
  });
}
export function canCallRally(run){
  return run.outcome==='play' && run.patrolReady && !rallyActive(run) && inCastle(run.player) && run.coins>=rallyCost(run);
}
export function callRally(run,fx){
  if(!canCallRally(run))return false;
  run.coins-=rallyCost(run);run.calls++;run.patrolMask=0;run.patrolReady=false;
  run.rallyUntil=run.elapsed+18;
  fx.labels=fx.labels.filter(label=>label.tag!=='patrol-ready');
  run.hp=Math.min(run.maxHp,run.hp+16);
  fx.rings.push({x:gate.x,y:gate.y,radius:227,life:.60,color:'#8cf0df'});
  fx.labels.push({x:gate.x,y:gate.y-95,life:1.5,text:'えんぐん とうちゃく！'});
  return true;
}
function trackPatrol(run,fx){
  if(rallyActive(run)||run.patrolReady||run.waveTime<4)return;
  const near=patrolPins(run).find(pin=>!(run.patrolMask&pin.bit)&&distance(run.player,pin)<77);
  if(near){
    run.patrolMask|=near.bit;
    fx.rings.push({x:near.x,y:near.y,radius:93,life:.52,color:'#fff0a5'});
    fx.labels.push({x:near.x,y:near.y-38,life:1.3,text:'ほしを みつけた！ '+scoutCount(run)+'/2'});
  }
  if(run.patrolMask===3 && inCastle(run.player)){
    run.patrolReady=true;
    fx.rings.push({x:gate.x,y:gate.y,radius:160,life:.60,color:'#fff2a0'});
    fx.labels.push({x:gate.x,y:gate.y-75,life:1.4,tag:'patrol-ready',text:'えんぐんを よべるよ！'});
  }
}

export function revive(run) {
  if (run.outcome !== 'lost') return false;
  run.hp = run.maxHp;
  run.player = position();
  for (const enemy of run.enemies) {
    const angle = Math.atan2(enemy.y - gate.y, enemy.x - gate.x);
    const safe = Math.max(345, distance(enemy, gate));
    enemy.x = clamp(gate.x + Math.cos(angle) * safe, 24, width - 24);
    enemy.y = clamp(gate.y + Math.sin(angle) * safe, 36, height - 36);
    enemy.attackAt = run.waveTime + 4;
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
export const isRush = run => run.spawned >= rushStart(run);
export const tally = run => stagePlan(run).total;
function isOpening(run, index) {
  return run.trial === null && run.wave === 0 && index < 22;
}
function chooseType(run, amount, rush) {
  if (run.wave === 2 && !run.bossSpawned && run.spawned >= Math.floor(amount * .83)) return 'boss';
  if (rush) {
    const pattern = ['guard','dash','dash','jelly','guard','twin','dash','jelly','guard','dash','twin'];
    return pattern[(run.spawned + run.area + run.wave * 2) % pattern.length];
  }
  if (isOpening(run, run.spawned)) return run.spawned % 7 === 3 ? 'dash' : 'jelly';
  if (run.trial === 0 && run.spawned % 3 !== 0) return 'dash';
  const lineup = worlds[run.area].lineup;
  return lineup[Math.floor(random(run) * lineup.length)];
}
function spawn(run, type, x, y, elite = false, rush = false) {
  const spec = TYPES[type];
  const boss = type === 'boss';
  if (boss) run.bossSpawned = true;
  const hp = spec.hp + (boss ? 23 * run.area + 36 * (run.trial !== null) : Math.floor(run.area * (isOpening(run,run.spawned) ? .65 : 1.7) + run.wave * 3.3)) + (elite ? 40 : 0) + (rush ? boss ? 100 + 34 * run.area : elite ? 7 + 8 * run.area : 2 + run.wave * 2 : 0);
  run.enemies.push({
    id: ++run.serial, x, y, type, elite, rush, hp, max: hp, radius: spec.radius * (elite ? 1.60 : 1.16),
    speed: spec.speed * (run.trial === 0 ? 1.16 : 1) * (rush && !elite ? 1.10 : 1),
    attackAt: 0, hit: 0, stage: 0, cue: 0,
  });
}
function waveSpawns(run) {
  const plan=stagePlan(run), total=plan.total, index=run.spawned;
  if(index>=total)return;
  if(index && !run.enemies.length && index!==plan.build && index!==plan.rush) run.spawnAt=Math.min(run.spawnAt,run.waveTime+1.15);
  if(run.waveTime<run.spawnAt)return;
  const first=isOpening(run,index), rush=index>=plan.rush;
  const boundary=index<plan.build ? plan.build : index<plan.rush ? plan.rush : total;
  const number = plan.learn && index===0 ? 9 : rush ? 13+run.wave+Math.floor(run.area*1.7)+Number(run.trial!==null)*2
    : index<plan.build ? 7+run.wave+Math.floor(run.area/2) : 9+run.wave+Number(index%5===0);
  const group=Math.min(number,boundary-index);
  for(let i=0;i<group;i++){
    const side=patternFor(run,plan,index,i);
    const family=chooseType(run,total,rush);
    const type=(rush && i===0 && family!=='boss') || (!rush && plan.style==='escort' && i===0 && index>=plan.build) ? 'guard' : family;
    const elite=!first && type!=='boss' && (rush ? type==='guard' && (i===0 || run.area>=2 && i%3!==1) : run.spawned%32===21);
    const spread=(random(run)-.5)*(first?158:rush?300:312);
    const edge=first ? 322+i*18+random(run)*80 : (rush?550:594)+random(run)*(rush?131:135);
    const x=side===1?gate.x+edge:side===3?gate.x-edge:gate.x+spread;
    const y=side===2?gate.y+edge:side===0?gate.y-edge:gate.y+spread;
    spawn(run,type,x,y,elite,rush);run.spawned++;
  }
  const gap=run.spawned===plan.rush ? plan.rest : run.spawned===plan.build ? 4.8
    : first ? 4.65 : rush ? 3.8-Math.min(5,run.area)*.065+.30*random(run) : plan.pulse*(.89+random(run)*.22);
  run.spawnAt=run.waveTime+gap;
}
export function friendSpot(index, guard = false) {
  const angle = (index>=3 ? (index===3?.05:1.05) : index * 2 / 3 + (guard ? .17 : 1.17)) * Math.PI;
  return { x: gate.x + Math.cos(angle) * (guard ? 112 : 176), y: gate.y + Math.sin(angle) * (guard ? 112 : 176) };
}
function coinFlight(fx, from, to, style, count = 1) {
  for (let i = 0; i < count; i++) {
    const life = style === 'bank' ? .48 + i * .032 : style === 'spill' ? .30 : .34;
    fx.coins.push({ x: from.x, y: from.y, tx: to.x, ty: to.y, style, i, life, duration: life });
  }
  if (fx.coins.length > 64) fx.coins.splice(0, fx.coins.length - 64);
}
export function depositCoins(run, fx) {
  if (run.outcome !== 'play' || !run.cargo || !inCastle(run.player) || run.elapsed < run.depositAt) return false;
  const amount = run.cargo, before = fortRank(run.deposited), hpBefore = run.hp;
  run.cargo = 0;
  run.coins += amount;
  run.deposited += amount;
  run.deposits++;
  run.depositAt = run.elapsed + .72;
  const after = fortRank(run.deposited);
  run.maxHp += 9 * (after - before);
  run.hp = Math.min(run.maxHp, run.hp + Math.floor(amount * .59) + 9 * (after - before));
  coinFlight(fx, run.player, { x: gate.x, y: gate.y - 30 }, 'bank', Math.min(12, Math.max(4, Math.ceil(amount / 3))));
  fx.rings.push({ x: gate.x, y: gate.y, radius: HOME_RADIUS, life: .55, color: '#ffd66b' });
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
    run.coins += 14 + run.level;
    run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .20));
    run.charge = BURST_CHARGE;
  }
  run.blessing = Math.max(run.blessing, rush ? 16 : 8);
  earnXp(run, fx, rush ? 24 : 15);
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: 150, life: .55, color: '#fff0a8' });
  return true;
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
    fx.labels.push({ x: run.player.x, y: run.player.y - 14, text: 'レベル ' + run.level + '！', life: .9 });
    fx.rings.push({ x: run.player.x, y: run.player.y, radius: 83, life: .55, color: '#a1ffe1' });
  }
}
function nearest(run, origin, range, excluded) {
  let selected = null;
  for (const enemy of run.enemies) {
    if (excluded.has(enemy.id)) continue;
    const gap = distance(origin, enemy);
    if (gap < range + enemy.radius * .55) {
      range = gap - enemy.radius * .55;
      selected = enemy;
    }
  }
  return selected;
}
function shoot(run, fx, origin, range, damage, color, count = 1, style = 'star') {
  const targeted = new Set();
  for (let index = 0; index < count; index++) {
    const enemy = nearest(run, origin, range, targeted);
    if (!enemy) return;
    targeted.add(enemy.id);
    fx.beams.push({ x: origin.x, y: origin.y - 9, tx: enemy.x, ty: enemy.y - 4, life: style === 'bolt' ? .26 : .20, color, style });
    hurt(run, fx, enemy, damage, color);
  }
}
function hurt(run, fx, enemy, damage, color, charge = true) {
  // Advanced raid shields resist chip shots, not the auto burst or the quiz spell.
  const shell=enemy.rush && run.area>=2 && (enemy.elite||enemy.type==='boss') && charge && run.blessing<=0;
  enemy.hp -= shell?Math.max(1,Math.floor(damage*(.67-(run.area-2)*.073))):damage;
  enemy.hit = .19;
  if(fx.sparks.length<40) fx.sparks.push({x:enemy.x,y:enemy.y-12,life:.24,color,shell});
  run.hits++;
  if (enemy.hp <= 0) defeat(run, fx, enemy, color, charge);
}
function specialSpell(run, fx) {
  const blessed = run.blessing > 0;
  if (run.power < 2 && !blessed) return;
  if (run.waveTime < run.spellAt) return;
  const origin = run.player;
  const radius = run.power >= 4 ? 249 : 125 + 13 * run.power;
  const damage = 3 + run.power * 2 + Math.floor(run.level / 3) + (blessed ? 5 : 0);
  if (run.power >= 3 && run.power !== 4) {
    const color = '#b9eaff';
    shoot(run, fx, origin, radius + 45, damage + 2, color, run.power >= 5 ? 8 : 4, 'bolt');
  } else {
    const color = run.power >= 4 ? '#f9a9df' : '#ffe09b';
    const targets = [...run.enemies].filter(enemy => distance(enemy, origin) < radius);
    if (!targets.length) return;
    fx.rings.push({ x: origin.x, y: origin.y, radius, life: .55, color });
    for (const enemy of targets) hurt(run, fx, enemy, damage, color);
  }
  run.spellAt = run.waveTime + (blessed ? 1.55 : 2.75);
}
export function releaseBurst(run, fx) {
  if (run.outcome !== 'play' || run.charge < BURST_CHARGE) return false;
  run.charge = 0;
  run.bursts++;
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: BURST_RADIUS, life: .84, color: '#fdb9e9', style: 'burst' });
  for (const enemy of [...run.enemies]) {
    if (distance(enemy, run.player) > BURST_RADIUS + enemy.radius * .35) continue;
    hurt(run, fx, enemy, 20 + finePower(run) * 4 + run.level, '#ed92cd', false);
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
function defeat(run, fx, enemy, color, charge = true) {
  run.enemies.splice(run.enemies.indexOf(enemy), 1);
  run.kills++;
  const jumbo = enemy.type === 'boss';
  earnXp(run, fx, jumbo ? 36 : enemy.elite ? 14 : enemy.type === 'mini' ? 1 : 2);
  if (enemy.type !== 'mini') run.study = Math.min(STUDY_CHARGE, run.study + (enemy.elite ? 3 : 1));
  if (charge) run.charge = Math.min(BURST_CHARGE, run.charge + (jumbo ? 4 : 1));
  run.chain = run.elapsed < run.chainUntil ? run.chain + 1 : 1;
  run.chainUntil = run.elapsed + CHAIN_TIME;
  const chainBonus = run.chain % 5 === 0 ? Math.min(6, run.chain / 5 + 1) : 0;
  if (chainBonus) fx.labels.push({ x: enemy.x, y: enemy.y, life: .9, text: run.chain + 'れんさ ＋' + chainBonus });
  fx.motes.push({ x: enemy.x, y: enemy.y, life: .50, color, jumbo });
  const amount = (isOpening(run, enemy.id - 1) ? 1 : TYPES[enemy.type].coins) + Number(run.trial === 2) + chainBonus + (enemy.elite ? 7 : 0);
  const spot = dropSpot(run, enemy);
  run.drops.push({ ...spot, value: amount, age: 0, landing: .30 });
  coinFlight(fx, enemy, spot, 'spill', amount >= 8 ? 3 : 1);
  if (run.drops.length > 350) run.drops.shift();
  if (enemy.type === 'twin') {
    for (const offset of [-17, 17]) spawn(run, 'mini', enemy.x + offset, enemy.y - 19);
  }
}
function doBossMove(run, enemy, dt) {
  const pattern = worlds[run.area].pattern;
  const threshold = enemy.stage === 0 ? .72 : .38;
  if (enemy.stage < 2 && enemy.hp <= enemy.max * threshold && enemy.cue === 0) {
    enemy.stage++;
    enemy.cue = 1.3;
  }
  if (enemy.cue === 0) return 1;
  if (enemy.cue < 0) {
    enemy.cue = Math.min(0, enemy.cue + dt);
    return pattern === 'charge' || pattern === 'final' ? 4 : 1;
  }
  enemy.cue -= dt;
  if (enemy.cue <= 0) {
    const type = pattern === 'rally' ? 'dash' : 'mini';
    if (pattern === 'split' || pattern === 'final' || pattern === 'rally') {
      for (const offset of [-42, 42]) spawn(run, type, enemy.x + offset, enemy.y - 21);
    }
    enemy.cue = -1.3;
  }
  return .24;
}
export function tick(run, fx, dt) {
  if (run.outcome !== 'play') return;
  run.elapsed += dt;
  run.waveTime += dt;
  move(run.player, run.player.tx, run.player.ty, playerSpeed(run), dt);
  trackPatrol(run,fx);
  run.blessing = Math.max(0, run.blessing - dt);
  if (run.elapsed >= run.chainUntil) run.chain = 0;
  waveSpawns(run);
  releaseBurst(run, fx);
  specialSpell(run, fx);
  run.attack -= dt;
  if (run.attack <= 0) {
    const teamTrial = run.trial === 1;
    const roaming = !inCastle(run.player);
    const damage = (roaming ? 8 : 5) + finePower(run) * 2 + Math.floor(run.level / 2.8) + (run.blessing > 0 ? 4 : 0);
    const count = (roaming || run.blessing > 0 ? 3 : 2) + Math.floor(run.power / 2) + Math.floor(run.level / 6);
    shoot(run, fx, run.player, (teamTrial ? 157 : 209) + finePower(run) * 13 + (run.blessing > 0 ? 42 : 0), damage, '#fff0a3', count);
    if(run.waveTime >= (run.allyAt??0)){
    for (let i = 0; i < allyCount(run); i++) shoot(run, fx, friendSpot(i), teamTrial ? 285 : 225,
      (teamTrial ? 5 : 4) + forgeRank(run,'friend')*.24 + Math.floor(run.power / 2) + Math.floor(run.level / 4), '#b3fff1', 2, 'leaf');
    for (let i = 0; i < fortRank(run.deposited); i++) shoot(run, fx, friendSpot(i, true), 170,
      3 + Math.floor(run.level / 6), '#ffdf88', 1, 'leaf');
    if (run.castle > 0) shoot(run,fx, gate, 109 + run.castle * 17, 2 + Math.round(run.castle * 1.65), '#ffc994', Math.min(3,run.castle), 'ward');
    if(rallyActive(run)){
      for(let i=0;i<2;i++)shoot(run,fx,friendSpot(i+3,true),245,14+run.wave*4,'#91f5e8',3,'leaf');
      shoot(run,fx,gate,232,8+run.wave*3,'#a1ffe7',3,'ward');
    }
    run.allyAt=run.waveTime+(teamTrial?.68:.92);
    }
    run.attack = Math.max(.21, .52 - .030 * finePower(run) - .008 * run.level - (run.blessing > 0 ? .09 : 0));
  }
  releaseBurst(run, fx);
  depositCoins(run, fx);
  for (const enemy of [...run.enemies]) {
    const pace = enemy.type === 'boss' ? doBossMove(run, enemy, dt) : 1;
    enemy.hit = Math.max(0, enemy.hit - dt);
    const angle = Math.atan2(enemy.y - gate.y, enemy.x - gate.x);
    const arrival = 96 + (enemy.id % 4) * 11;
    move(enemy, gate.x + Math.cos(angle) * arrival, gate.y + Math.sin(angle) * arrival, enemy.speed * pace, dt);
    if (distance(enemy, gate) <= arrival + .8 && enemy.attackAt <= run.waveTime) {
      if (enemy.attackAt === 0) { enemy.attackAt = run.waveTime + .58 + (enemy.id % 6) * .15; continue; }
      enemy.attackAt = run.waveTime + 1.9;
      const damage = TYPES[enemy.type].damage + (enemy.elite ? 3 : 0) + Math.floor((run.area + run.wave) / 4) - Number(isOpening(run, enemy.id - 1));
      run.hp = Math.max(0, run.hp - Math.max(1, damage - Math.ceil(run.castle*.67) - Math.floor(fortRank(run.deposited) / 2)));
      fx.impact = .27;
      if (run.hp === 0) {
        run.outcome = 'lost';
        return;
      }
    }
  }
  for (let index = run.drops.length - 1; index >= 0; index--) {
    const coin = run.drops[index];
    coin.age += dt;
    if (coin.age < (coin.landing || 0)) continue;
    if (coin.age > 42) { run.drops.splice(index, 1); continue; }
    const gap = distance(coin, run.player);
    const magnet = inCastle(run.player) ? (run.blessing > 0 ? 105 : 60) : (run.chain >= 5 || run.blessing > 0 ? 156 : 97);
    if (gap < magnet || coin.pulled) move(coin, run.player.x, run.player.y, 570, dt);
    if (distance(coin, run.player) < 45) {
      run.cargo += coin.value;
      run.pickups++;
      coinFlight(fx, { x: coin.x, y: coin.y }, run.player, 'pick');
      run.drops.splice(index, 1);
    }
  }
  depositCoins(run, fx);
  fx.coins = fx.coins.filter(effect => (effect.life -= dt) > 0);
  fx.taps = fx.taps.filter(effect => (effect.life -= dt) > 0);
  fx.sparks = fx.sparks.filter(effect => (effect.life -= dt) > 0);
  fx.beams = fx.beams.filter(effect => (effect.life -= dt) > 0);
  fx.motes = fx.motes.filter(effect => (effect.life -= dt) > 0);
  fx.rings = fx.rings.filter(effect => (effect.life -= dt) > 0);
  fx.labels = fx.labels.filter(effect => (effect.life -= dt) > 0);
  fx.impact = Math.max(0, fx.impact - dt);
  if (run.spawned >= tally(run) && !run.enemies.length && inCastle(run.player) && !run.cargo && run.elapsed >= run.depositAt) {
    run.drops = [];
    run.coins += 5;
    run.outcome = run.wave === 2 ? 'finish' : 'wave';
  }
}
export function rewardId(run) {
  return run.trial === null ? run.area * 3 + run.wave : run.wave === 2 ? 18 + run.area * 3 + run.trial : null;
}
