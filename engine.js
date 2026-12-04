import { FIELD, trials, upgrades, worlds } from './worlds.js?v=4';

const { width, gate } = FIELD;
export const BURST_CHARGE = 12;
export const BURST_RADIUS = 210;
export const STUDY_CHARGE = 8;
export const MAX_LEVEL = 12;
export const xpGoal = level => level >= MAX_LEVEL ? 0 : 9 + level * 5;
const CHAIN_TIME = 3.4;
const TYPES = {
  jelly: { speed: 56, hp: 6, damage: 3, radius: 21, coins: 2 },
  dash: { speed: 81, hp: 5, damage: 3, radius: 16, coins: 2 },
  guard: { speed: 45, hp: 14, damage: 5, radius: 26, coins: 3 },
  twin: { speed: 57, hp: 9, damage: 4, radius: 23, coins: 3 },
  mini: { speed: 65, hp: 3, damage: 1, radius: 13, coins: 1 },
  boss: { speed: 34, hp: 100, damage: 9, radius: 48, coins: 12 },
};
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const position = () => ({ x: gate.x, y: 465, tx: gate.x, ty: 465 });
export const emptyEffects = () => ({ motes: [], beams: [], rings: [], labels: [], impact: 0 });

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
  const maxHp = rule === 'fragile' ? 65 : 100;
  return {
    area, trial, wave: 0, elapsed: 0, waveTime: 0, rng: seed >>> 0, player: position(),
    hp: maxHp, maxHp, coins: rule === 'fragile' ? 14 : area === 0 && trial === null ? 0 : 5,
    arena: 3, level: 1, xp: 0, study: STUDY_CHARGE, studyCount: 0, blessing: 0, spellAt: 0,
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
  run.spawned = 0;
  run.chain = 0;
  run.chainUntil = 0;
  run.bossSpawned = false;
  run.drops = [];
  run.player = position();
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .33));
  run.outcome = 'play';
}
export function upgradeCost(run, key) {
  const item = upgrades[key];
  return item.base + run[key] * item.step;
}
export function canUpgrade(run, key) {
  return run.outcome === 'play' && run[key] < upgrades[key].max && run.coins >= upgradeCost(run, key);
}
export function applyUpgrade(run, key) {
  if (!canUpgrade(run, key)) return false;
  run.coins -= upgradeCost(run, key);
  run[key]++;
  if (key === 'castle') {
    run.maxHp += 22;
    run.hp = run.maxHp;
  }
  return true;
}
export function revive(run) {
  if (run.outcome !== 'lost') return false;
  run.hp = run.maxHp;
  run.player = position();
  for (const enemy of run.enemies) {
    enemy.y = Math.min(enemy.y, 570);
    enemy.attackAt = run.waveTime + 4;
  }
  run.outcome = 'play';
  run.blessing = Math.max(run.blessing, 9);
  return true;
}
export function setTarget(run, x, y) {
  run.player.tx = clamp(x, 24, width - 24);
  run.player.ty = clamp(y, 54, gate.y - 33);
}
export function stopMoving(run) {
  run.player.tx = run.player.x;
  run.player.ty = run.player.y;
}
export function tally(run) {
  const opening = [240, 302, 342];
  const trial = [323, 375, 450];
  return run.trial === null ? opening[run.wave] + run.area * 7 : trial[run.wave];
}
function isOpening(run, index) {
  return run.area === 0 && run.trial === null && run.wave === 0 && index < 22;
}
function chooseType(run, amount) {
  if (run.wave === 2 && !run.bossSpawned && run.spawned >= Math.floor(amount * .70)) return 'boss';
  if (isOpening(run, run.spawned)) return run.spawned % 7 === 3 ? 'dash' : 'jelly';
  if (run.trial === 0 && run.spawned % 3 !== 0) return 'dash';
  const lineup = worlds[run.area].lineup;
  return lineup[Math.floor(random(run) * lineup.length)];
}
function spawn(run, type, x, y, elite = false) {
  const spec = TYPES[type];
  const boss = type === 'boss';
  if (boss) run.bossSpawned = true;
  const hp = spec.hp + (boss ? 23 * run.area + 36 * (run.trial !== null) : Math.floor(run.area * 1.35 + run.wave)) + (elite ? 26 : 0);
  run.enemies.push({
    id: ++run.serial, x, y, type, elite, hp, max: hp, radius: spec.radius * (elite ? 1.60 : 1.16),
    speed: spec.speed * (run.trial === 0 ? 1.16 : 1),
    attackAt: 0, hit: 0, stage: 0, cue: 0,
  });
}
function waveSpawns(run) {
  const total = tally(run);
  if (run.spawned >= total) return;
  if (run.spawned && !run.enemies.length) run.spawnAt = Math.min(run.spawnAt, run.waveTime + 1.15);
  if (run.waveTime < run.spawnAt) return;
  const first = isOpening(run, run.spawned);
  const group = run.spawned === 0 ? 11 : 7 + (run.spawned % 4 === 0 ? 2 : 0);
  for (let i = 0; i < group && run.spawned < total; i++) {
    const lane = (run.spawned + run.area) % 7;
    const type = chooseType(run, total);
    const elite = !first && type !== 'boss' && run.spawned % 35 === 21;
    const x = type === 'boss' ? gate.x : first ? gate.x + (lane - 3) * 55
      : 74 + lane * 148 + (random(run) - .5) * 68;
    const y = first ? 285 - Math.floor(i / 4) * 32 : 74 + (i % 3) * 38;
    spawn(run, type, x, y, elite);
    run.spawned++;
  }
  const interval = run.trial === null ? [4.6, 4.6, 4.7][run.wave] : [4.9, 5.2, 5.5][run.wave];
  run.spawnAt = run.waveTime + (first ? 2.45 : interval * (.84 + random(run) * .30));
}
export function friendSpot(index) {
  return [{ x: 345, y: 765 }, { x: 695, y: 765 }, { x: 520, y: 830 }][index];
}
export function steer(run, x, y, dt) {
  const magnitude = Math.hypot(x,y);
  if (!magnitude) { stopMoving(run); return; }
  const ratio = Math.min(1, magnitude) / magnitude;
  const speed = run.blessing > 0 ? 383 : 344;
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
  run.blessing = Math.max(run.blessing, rush ? 14 : 8);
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
    run.hp = Math.min(run.maxHp, run.hp + (run.trial === 2 ? 4 : 9));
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
  enemy.hp -= damage;
  enemy.hit = .19;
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
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: BURST_RADIUS, life: .84, color: '#fdb9e9', style: 'burst' });
  for (const enemy of [...run.enemies]) {
    if (distance(enemy, run.player) > BURST_RADIUS + enemy.radius * .35) continue;
    hurt(run, fx, enemy, 13 + run.power * 4 + run.level, '#ed92cd', false);
  }
  for (const coin of run.drops) {
    if (distance(coin, run.player) <= BURST_RADIUS + 40) coin.age = Math.max(coin.age, 12);
  }
  return true;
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
  const piles = jumbo ? 6 : Math.min(amount, 4);
  for (let index = 0; index < piles; index++) {
    run.drops.push({
      x: clamp(enemy.x + (random(run) - .5) * 44, 24, width - 24), y: clamp(enemy.y + (random(run) - .5) * 31, 56, gate.y - 38),
      value: index === 0 ? amount - piles + 1 : 1, age: 0,
    });
  }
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
  move(run.player, run.player.tx, run.player.ty, run.blessing > 0 ? 383 : 344, dt);
  run.blessing = Math.max(0, run.blessing - dt);
  if (run.elapsed >= run.chainUntil) run.chain = 0;
  waveSpawns(run);
  specialSpell(run, fx);
  run.attack -= dt;
  if (run.attack <= 0) {
    const teamTrial = run.trial === 1;
    const damage = 3 + run.power * 2 + Math.floor(run.level / 3) + (run.blessing > 0 ? 3 : 0);
    const count = 2 + Math.floor((run.power + 1) / 2) + Math.floor(run.level / 6);
    shoot(run, fx, run.player, (teamTrial ? 155 : 196) + run.power * 13, damage, '#fff0a3', count);
    for (let i = 0; i < run.friend; i++) shoot(run, fx, friendSpot(i), teamTrial ? 285 : 245,
      (teamTrial ? 5 : 4) + Math.floor(run.power / 2) + Math.floor(run.level / 4), '#b3fff1', 2, 'leaf');
    if (run.castle > 0) shoot(run,fx, gate, 125 + run.castle * 21, 2 + run.castle * 2, '#ffc994', run.castle, 'ward');
    run.attack = Math.max(.21, .48 - .030 * run.power - .008 * run.level - (run.blessing > 0 ? .09 : 0));
  }
  for (const enemy of [...run.enemies]) {
    const pace = enemy.type === 'boss' ? doBossMove(run, enemy, dt) : 1;
    enemy.hit = Math.max(0, enemy.hit - dt);
    move(enemy, gate.x + ((enemy.id % 5) - 2) * 13, gate.y, enemy.speed * pace, dt);
    if (enemy.y >= gate.y - 11 && enemy.attackAt <= run.waveTime) {
      enemy.attackAt = run.waveTime + 1.72;
      run.hp = Math.max(0, run.hp - Math.max(1, TYPES[enemy.type].damage + (enemy.elite ? 2 : 0) - run.castle));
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
    if (distance(coin, run.player) < (run.chain >= 5 || run.blessing > 0 ? 175 : 111) || coin.age >= 12) move(coin, run.player.x, run.player.y, 510, dt);
    if (distance(coin, run.player) < 21) {
      run.coins += coin.value;
      run.drops.splice(index, 1);
    }
  }
  fx.beams = fx.beams.filter(effect => (effect.life -= dt) > 0);
  fx.motes = fx.motes.filter(effect => (effect.life -= dt) > 0);
  fx.rings = fx.rings.filter(effect => (effect.life -= dt) > 0);
  fx.labels = fx.labels.filter(effect => (effect.life -= dt) > 0);
  fx.impact = Math.max(0, fx.impact - dt);
  if (run.spawned >= tally(run) && run.enemies.length === 0) {
    for (const coin of run.drops) run.coins += coin.value;
    run.drops = [];
    run.coins += 5;
    run.outcome = run.wave === 2 ? 'finish' : 'wave';
  }
}
export function rewardId(run) {
  return run.trial === null ? run.area * 3 + run.wave : run.wave === 2 ? 18 + run.area * 3 + run.trial : null;
}
