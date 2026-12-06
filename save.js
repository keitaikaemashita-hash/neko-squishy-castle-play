import { cleanWritingRewards } from './writing-rewards.js?v=33';
import { cleanWriting } from './writing-state.js?v=33';
import { cleanKuku, kukuState } from './kuku.js?v=33';
import { BOSS_ALERT_DURATION, BURST_CHARGE, MAX_LEVEL, STUDY_CHARGE, GEM_LIFETIME, MAX_GEM_DROPS, MAX_SQUEEZE_DROPS, SQUEEZE_DROP_LIFETIME, MAGIC_MAX, OTOMO_CAP, STAR_RUSH_SECONDS, STAR_BURST_INTERVAL, heroMaxHp } from './engine.js?v=33';
import { FIELD, toys, upgrades, worlds, trials } from './worlds.js?v=33';

import { cleanTreasure, LOOT_DIVISOR, treasureState } from './treasure.js?v=33';
import { ATTACKS, TECH_CAP, CASTLE_RECRUIT_CAP, ESCORT_RECRUIT_CAP, normalizeFieldClaims } from './field-loot.js?v=33';

import { cleanHome, homeState, rememberHomeRecruits } from './home-state.js?v=33';
import { DEFAULT_KANJI_RATE } from './kanji-quiz.js?v=30';
import { applyShopKit, cleanShop, shopState } from './shop.js?v=33';

// v30 clean start: ignore all pre-v30 progress. Never clear unrelated localStorage.
export const KEY = 'nekoSquishyCastle:3';
export const createProfile = () => ({
  version: 2, collection: [], magicUnlocks: [], unlocked: 0, complete: false, correct: 0, toyQuestionCount: 0, run: null, treasure: treasureState(), kuku:kukuState(), writing:cleanWriting(), writingRewardLevels:[], shop: shopState(), home:homeState(),
  settings: { math: 'auto', kanji: DEFAULT_KANJI_RATE, kanjiGrade: 'mixed', sound: true, bgm: true, motion: 'system' },
});
const validNumber = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const validInt = (value, min, max) => Number.isInteger(value) && validNumber(value, min, max);
const validPoint = point => !!point && validNumber(point.x, -50, FIELD.width + 50) && validNumber(point.y, -50, FIELD.height + 50);
const validItems = (items, check) => Array.isArray(items) && items.length < 400 && items.every(item => item && check(item));
const waveOutcomes = ['play', 'lost', 'wave', 'finish'];

function upgradeProgress(run) {
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  const ranks=run.forgeRanks;
  run.forgeRanks=Object.fromEntries(Object.entries(upgrades).map(([key,item])=>[
    key,valid(ranks?.[key],item.max*item.levels)?Math.max(ranks[key],run[key]*item.levels):run[key]*item.levels,
  ]));
  run.legacyMagicRank=valid(run.legacyMagicRank,15)?run.legacyMagicRank:(run.magic===undefined?run.forgeRanks.power:0);
  run.magic=validNumber(run.magic,0,MAGIC_MAX)?run.magic:MAGIC_MAX;
  run.patrolMask=valid(run.patrolMask,7)?run.patrolMask:0;
  run.starFollowers=valid(run.starFollowers,OTOMO_CAP)?run.starFollowers:0;
  run.starRushUntil=validNumber(run.starRushUntil,run.elapsed,run.elapsed+STAR_RUSH_SECONDS)?run.starRushUntil:0;
  run.starBurstAt=run.starRushUntil===0?0:validNumber(run.starBurstAt,run.elapsed-.15,run.elapsed+STAR_BURST_INTERVAL)?run.starBurstAt:run.elapsed;
  delete run.starBankMask;
  const sweep=run.clearSweep;
  run.clearSweep=sweep?.wave===run.wave&&['wave','finish'].includes(run.outcome)&&
    ['coins','gems','xp'].every(k=>valid(sweep[k],1000000))?{wave:sweep.wave,coins:sweep.coins,gems:sweep.gems,xp:sweep.xp,...(valid(sweep.squeezes,1000000)&&sweep.squeezes?{squeezes:sweep.squeezes}:{})}:null;
  delete run.patrolReady;delete run.rallyUntil;delete run.castleWardUntil;
  run.calls=valid(run.calls,1000000)?run.calls:0;
  return run;
}
function upgradeHero(run) {
  const max=heroMaxHp(run);
  run.heroHp=validNumber(run.heroHp,0,max) ? run.heroHp : max;
  run.heroFalls=validInt(run.heroFalls,0,100000) ? run.heroFalls : 0;
  run.heroSafe=validNumber(run.heroSafe,0,8) ? run.heroSafe : 0;
  run.heroBarrier=validNumber(run.heroBarrier,0,8) ? run.heroBarrier : 0;
  run.fieldOpened=validInt(run.fieldOpened,0,31) ? run.fieldOpened & (run.wave===0?15:31) : 0;
  run.fieldClaims=normalizeFieldClaims(run);
  run.escortHeading=validNumber(run.escortHeading,-Math.PI,Math.PI) ? run.escortHeading : -Math.PI/2;
  run.chestGuards=validInt(run.chestGuards,0,CASTLE_RECRUIT_CAP) ? run.chestGuards : 0;
  run.chestFollowers=validInt(run.chestFollowers,0,ESCORT_RECRUIT_CAP) ? run.chestFollowers : 0;
  if(run.wave===2 && run.enemies.some(enemy=>enemy.type==='boss'))run.bossSpawned=true;
  run.midbossSpawned=run.midbossSpawned===true || (run.wave===1 && run.enemies.some(enemy=>enemy.midboss===true));
  run.magicRush=run.magicRush===true && run.blessing>0;
  const waiting=run.wave===2?!run.bossSpawned:run.wave===1&&!run.midbossSpawned;
  run.bossAlertUntil=waiting&&validNumber(run.bossAlertUntil,0,run.elapsed+BOSS_ALERT_DURATION+.001)?run.bossAlertUntil:0;
  run.chestRecruitCount=validInt(run.chestRecruitCount,0,100000) ? run.chestRecruitCount : 0;
  run.techs=Object.fromEntries(Object.keys(ATTACKS).filter(k=>validInt(run.techs?.[k],1,TECH_CAP)).map(k=>[k,run.techs[k]]));
  run.techAt=Object.fromEntries(Object.keys(ATTACKS).filter(k=>validNumber(run.techAt?.[k],0,86410)).map(k=>[k,run.techAt[k]]));
  run.watchPressure=Array.from({length:4},(_,i)=>validNumber(run.watchPressure?.[i],0,1)?run.watchPressure[i]:0);
  for(const e of run.enemies){
    e.slow=validNumber(e.slow,0,8) ? e.slow : 0;
    for(const [key,limit] of [['bossOpen',3],['bossBrace',2.2],['bossBraceMin',1.2],['bossMarch',1.5]])if(!validNumber(e[key],0,limit))delete e[key];
    e.rangedAt=validNumber(e.rangedAt,0,86410)?e.rangedAt:run.waveTime+2;
    if(!validPoint(e.aim)||!validNumber(e.aim.total,.76,1.05)||!validNumber(e.aim.left,0,e.aim.total))delete e.aim;
  }
  return run;
}
function upgradeGroundLoot(run) {
  run.gemSeed=validInt(run.gemSeed,0,4294967295)?run.gemSeed:run.rng;
  run.gemPickups=validInt(run.gemPickups,0,1000000)?run.gemPickups:0;
  run.squeezeKills=validInt(run.squeezeKills,0,1000000)?run.squeezeKills:0;
  run.squeezePickups=validInt(run.squeezePickups,0,1000000)?run.squeezePickups:0;
  run.squeezeGranted=validInt(run.squeezeGranted,0,run.squeezePickups)?run.squeezeGranted:0;
  run.squeezeDrops=Array.isArray(run.squeezeDrops)?run.squeezeDrops.slice(0,MAX_SQUEEZE_DROPS)
    .filter(d=>validPoint(d)&&validNumber(d.age,0,SQUEEZE_DROP_LIFETIME)&&validInt(d.value,1,1000))
    .map(({x,y,age,value})=>({x,y,age,value})):[];
  run.gemDrops=Array.isArray(run.gemDrops)?run.gemDrops.slice(0,MAX_GEM_DROPS)
    .filter(gem=>validPoint(gem)&&validNumber(gem.age,0,GEM_LIFETIME))
    .map(({x,y,age})=>({x,y,age})):[];
  for(const key of ['magCalls','magArrival','magValue','magXp','beadPickups'])
    run[key]=validInt(run[key],0,1000000)?run[key]:0;
  for(const key of ['chestSpeedUntil','chestXpUntil'])
    run[key]=validNumber(run[key],0,run.elapsed+18.001)?run[key]:0;
  run.beads=Array.isArray(run.beads)?run.beads.slice(0,168).filter(b=>validPoint(b)&&validInt(b.value,1,1000000)&&validNumber(b.age,0,86400)).map(b=>({
    x:b.x,y:b.y,value:b.value,age:b.age,...(b.pulled===true?{pulled:true}:{}),
    ...(b.magnet===true?{magnet:true,magDelay:validNumber(b.magDelay,0,1)?b.magDelay:0}:{})
  })):[];
  for(const coin of run.drops){
    if(coin.magnet===true)coin.magDelay=validNumber(coin.magDelay,0,1)?coin.magDelay:0;
    else {delete coin.magnet;delete coin.magDelay;}
  }
  return run;
}
function upgradeArena(run) {
  if (run.arena === 4) {
    run.allyAt = validNumber(run.allyAt,0,86400) ? run.allyAt : 0;
    run.forgeNext = Number.isInteger(run.forgeNext) && run.forgeNext >= 0 && run.forgeNext <= 2 ? run.forgeNext : 0;
    run.treasurePaid = Number.isInteger(run.treasurePaid) && run.treasurePaid >= -1 && run.treasurePaid <= run.wave ? run.treasurePaid : -1;
    const receipt=run.rewardLoot;
    if (!receipt || receipt.wave!==run.wave || run.treasurePaid!==run.wave ||
        !validInt(receipt.castle,0,1000000) || !validInt(receipt.amount,0,Math.floor(receipt.castle/LOOT_DIVISOR))) delete run.rewardLoot;
    return upgradeProgress(run);
  }
  const dims = run.arena === 3 ? [1040,1127,520,957] : run.arena === 2 ? [780,845,390,718] : [600,650,300,552];
  const [w, h, x0, y0] = dims;
  // Preserve the army and wave; place the old battlefield on the north side of the new fort.
  const x = value => FIELD.gate.x + (value - x0) * FIELD.width / w * .79;
  const y = value => Math.max(36, Math.min(FIELD.height - 36, FIELD.gate.y + (value - y0) * (FIELD.gate.y - 44) / h));
  const convert = point => { point.x = x(point.x); point.y = y(point.y); };
  convert(run.player);
  run.player.tx = x(run.player.tx);
  run.player.ty = y(run.player.ty);
  for (const enemy of run.enemies) convert(enemy);
  for (const coin of run.drops) { convert(coin); coin.age = Math.min(22, coin.age); }
  const oldTotal = run.trial === null ? 67 + run.area * 2 : 76;
  return upgradeProgress(Object.assign(run, {
    arena: 4, allyAt:0, forgeNext:0, treasurePaid: -1, charge: run.charge ?? 0, chain: run.chain ?? 0, chainUntil: run.chainUntil ?? 0,
    bossSpawned: run.bossSpawned ?? (run.wave === 2 && run.spawned > Math.floor(oldTotal * .70)),
    level: run.level ?? Math.min(MAX_LEVEL, 1 + Math.floor(run.kills / 32)), xp: run.xp ?? 0,
    study: run.study ?? STUDY_CHARGE, studyCount: run.studyCount ?? 0, blessing: run.blessing ?? 0, spellAt: run.spellAt ?? 0,
    cargo: 0, deposited: 0, deposits: 0, depositAt: 0, pickups: 0, bursts: 0,
  }));
}

function validRun(run) {
  if (!run || !validInt(run.area, 0, worlds.length - 1) || !validInt(run.wave, 0, 2) ||
      (run.trial !== null && !validInt(run.trial, 0, trials.length - 1))) return false;
  const supportedArena = run.arena === undefined || ([2, 3, 4].includes(run.arena) &&
    validInt(run.charge, 0, BURST_CHARGE) && validInt(run.chain, 0, 1000000) &&
    validNumber(run.chainUntil, 0, 86410) && typeof run.bossSpawned === 'boolean');
  const supportedLevel = ![3, 4].includes(run.arena) || (validInt(run.level, 1, MAX_LEVEL) && validInt(run.xp, 0, 1000) &&
    validInt(run.study, 0, STUDY_CHARGE) && validInt(run.studyCount, 0, 100000) &&
    validNumber(run.blessing, 0, 30) && validNumber(run.spellAt, 0, 86410));
  const supportedCargo = run.arena !== 4 || ['cargo','deposited','deposits','pickups','bursts']
    .every(key => validInt(run[key], 0, 1000000)) && validNumber(run.depositAt, 0, 86410);
  return supportedArena && supportedLevel && supportedCargo && waveOutcomes.includes(run.outcome) && validPoint(run.player) &&
    validPoint({ x: run.player.tx, y: run.player.ty }) &&
    Object.entries(upgrades).every(([key, item]) => validInt(run[key], 0, item.max)) &&
    validNumber(run.maxHp, 1, 220) && validNumber(run.hp, 0, run.maxHp) &&
    ['elapsed', 'waveTime', 'spawnAt'].every(key => validNumber(run[key], 0, 86400)) &&
    ['serial', 'spawned', 'kills', 'hits', 'coins'].every(key => validInt(run[key], 0, 1000000)) &&
    validInt(run.rng, 0, 4294967295) && validNumber(run.attack, -1, 2) &&
    validItems(run.enemies, enemy => validPoint(enemy) &&
      ['jelly', 'dash', 'guard', 'twin', 'mini', 'tin', 'boss', 'caster'].includes(enemy.type) &&
      ['id', 'hp', 'max', 'radius', 'speed', 'attackAt', 'hit', 'stage', 'cue']
        .every(key => validNumber(enemy[key], -2, 86410))) &&
    validItems(run.drops, coin => validPoint(coin) && validInt(coin.value, 1, 1000000) && validNumber(coin.age, 0, 86400));
}
export function readProfile(storage) {
  const profile = createProfile();
  try {
    const source = JSON.parse(storage.getItem(KEY));
    if (source?.version === 2) {
      if (Array.isArray(source.collection)) profile.collection = [...new Set(source.collection.filter(id => validInt(id, 0, toys.length - 1)))];
      if(Array.isArray(source.magicUnlocks))profile.magicUnlocks=[...new Set(source.magicUnlocks.filter(key=>Object.hasOwn(ATTACKS,key)))];
      if (validInt(source.unlocked, 0, worlds.length - 1)) profile.unlocked = source.unlocked;
      profile.complete = source.complete === true;
      profile.treasure = cleanTreasure(source.treasure);
      profile.kuku = cleanKuku(source.kuku);
      profile.writing = cleanWriting(source.writing);
      profile.writingRewardLevels=cleanWritingRewards(source.writingRewardLevels);
      profile.shop = cleanShop(source.shop);
      profile.home = cleanHome(source.home,profile.shop.owned);
      if (validInt(source.toyQuestionCount, 0, 1000000)) profile.toyQuestionCount = source.toyQuestionCount;
      if (validInt(source.correct, 0, 1000000)) profile.correct = source.correct;
      if (validRun(source.run)) {
        const run=upgradeArena(source.run);
        applyShopKit(profile,run,false);
        profile.run=upgradeGroundLoot(upgradeHero(run));
        rememberHomeRecruits(profile,run);
      }
      const cfg = source.settings;
      if (['auto', '10', '20', 'hard'].includes(cfg?.math)) profile.settings.math = cfg.math;
      if ([0, 50, 75, 100].includes(cfg?.kanji) || (cfg?.kanji === 25 && 'kanjiGrade' in cfg)) profile.settings.kanji = cfg.kanji;
      if (['1','2','3','all','mixed'].includes(cfg?.kanjiGrade)) profile.settings.kanjiGrade = cfg.kanjiGrade;
      if (typeof cfg?.sound === 'boolean') profile.settings.sound = cfg.sound;
      if (typeof cfg?.bgm === 'boolean') profile.settings.bgm = cfg.bgm;
      if (['system', 'soft'].includes(cfg?.motion)) profile.settings.motion = cfg.motion;
    }
  } catch {
    // The default profile keeps the game playable if storage is broken or denied.
  }
  return profile;
}
export function persist(storage, profile) {
  try {
    storage.setItem(KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

// Replaces the story in the existing slot. Rewards and preferences are retained.
export function storyFromBeginning(profile, firstRun) {
  applyShopKit(profile,firstRun);
  return { ...profile, run: firstRun, unlocked: 0, complete: false, magicUnlocks: [] };
}
