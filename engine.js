import { FIELD, trials, upgrades, worlds } from './worlds.js?v=2';

const { width, gate } = FIELD;
export const BURST_CHARGE = 12;
export const BURST_RADIUS = 190;
const CHAIN_TIME = 3.4;
const TYPES = {
  jelly: { speed: 39, hp: 2, damage: 4, radius: 21, coins: 2 },
  dash: { speed: 66, hp: 2, damage: 4, radius: 16, coins: 2 },
  guard: { speed: 31, hp: 6, damage: 6, radius: 26, coins: 3 },
  twin: { speed: 43, hp: 4, damage: 5, radius: 23, coins: 3 },
  mini: { speed: 51, hp: 1, damage: 2, radius: 13, coins: 1 },
  boss: { speed: 23, hp: 44, damage: 12, radius: 48, coins: 12 },
};
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const position = () => ({ x: gate.x, y: 350, tx: gate.x, ty: 350 });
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
    arena: 2, charge: 0, chain: 0, chainUntil: 0, bossSpawned: false,
    power: 0, friend: rule === 'team' ? 1 : 0, castle: 0, enemies: [], drops: [],
    attack: 0, spawnAt: .25, spawned: 0, serial: 0, kills: 0, hits: 0, outcome: 'play',
  };
}
export function nextWave(run) {
  run.wave++;
  run.waveTime = 0;
  run.spawnAt = .5;
  run.spawned = 0;
  run.chain = 0;
  run.chainUntil = 0;
  run.bossSpawned = false;
  run.drops = [];
  run.player = position();
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * .22));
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
    enemy.y = Math.min(enemy.y, 435);
    enemy.attackAt = run.waveTime + 2;
  }
  run.outcome = 'play';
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
  const opening = [88, 108, 118];
  const trial = [116, 138, 152];
  return run.trial === null ? opening[run.wave] + run.area * 3 : trial[run.wave];
}
function isOpening(run, index) {
  return run.area === 0 && run.trial === null && run.wave === 0 && index < 20;
}
function chooseType(run, amount) {
  if (run.wave === 2 && !run.bossSpawned && run.spawned >= Math.floor(amount * .70)) return 'boss';
  if (isOpening(run, run.spawned)) return 'jelly';
  if (run.trial === 0 && run.spawned % 3 !== 0) return 'dash';
  const lineup = worlds[run.area].lineup;
  return lineup[Math.floor(random(run) * lineup.length)];
}
function spawn(run, type, x, y) {
  const spec = TYPES[type];
  const boss = type === 'boss';
  if (boss) run.bossSpawned = true;
  const hp = spec.hp + (boss ? 7 * run.area + (run.trial === null ? 0 : 24) : Math.floor(run.area / 3));
  run.enemies.push({
    id: ++run.serial, x, y, type, hp, max: hp, radius: spec.radius * 1.16,
    speed: spec.speed * 1.20 * (run.trial === 0 ? 1.16 : 1),
    attackAt: 0, hit: 0, stage: 0, cue: 0,
  });
}
function waveSpawns(run) {
  const total = tally(run);
  if (run.spawned >= total || run.waveTime < run.spawnAt) return;
  const first = isOpening(run, run.spawned);
  const group = first ? (run.spawned === 0 ? 7 : 5) : 5 + Number(random(run) < .46);
  for (let i = 0; i < group && run.spawned < total; i++) {
    const lane = (run.spawned + run.area) % 5;
    const type = chooseType(run, total);
    const x = type === 'boss' ? gate.x : first ? gate.x + (lane - 2) * 54 : 74 + lane * 158 + (random(run) - .5) * 72;
    const y = first ? 184 - Math.floor(i / 3) * 23 : 39 - Math.floor(i / 4) * 31;
    spawn(run, type, x, y);
    run.spawned++;
  }
  const interval = run.trial === null ? [9.1, 8.5, 8.7][run.wave] : [10.6, 10.6, 10.7][run.wave];
  run.spawnAt = run.waveTime + (first ? 3.6 : interval * (.82 + random(run) * .40));
}
export function friendSpot(index) {
  return [{ x: 264, y: 574 }, { x: 516, y: 574 }, { x: 390, y: 626 }][index];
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
function shoot(run, fx, origin, range, damage, color, count = 1) {
  const targeted = new Set();
  for (let index = 0; index < count; index++) {
    const enemy = nearest(run, origin, range, targeted);
    if (!enemy) return;
    targeted.add(enemy.id);
    fx.beams.push({ x: origin.x, y: origin.y - 9, tx: enemy.x, ty: enemy.y - 4, life: .16, color });
    enemy.hp -= damage;
    enemy.hit = .14;
    run.hits++;
    if (enemy.hp <= 0) defeat(run, fx, enemy, color);
  }
}
export function releaseBurst(run, fx) {
  if (run.outcome !== 'play' || run.charge < BURST_CHARGE) return false;
  run.charge = 0;
  fx.rings.push({ x: run.player.x, y: run.player.y, radius: BURST_RADIUS, life: .55 });
  for (const enemy of [...run.enemies]) {
    if (distance(enemy, run.player) > BURST_RADIUS + enemy.radius * .35) continue;
    enemy.hp -= 5 + run.power * 2;
    enemy.hit = .22;
    run.hits++;
    if (enemy.hp <= 0) defeat(run, fx, enemy, '#ed92cd', false);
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
  if (charge) run.charge = Math.min(BURST_CHARGE, run.charge + (jumbo ? 4 : 1));
  run.chain = run.elapsed < run.chainUntil ? run.chain + 1 : 1;
  run.chainUntil = run.elapsed + CHAIN_TIME;
  const chainBonus = run.chain % 5 === 0 ? Math.min(6, run.chain / 5 + 1) : 0;
  if (chainBonus) fx.labels.push({ x: enemy.x, y: enemy.y, life: .9, text: run.chain + 'れんさ ＋' + chainBonus });
  fx.motes.push({ x: enemy.x, y: enemy.y, life: .50, color, jumbo });
  const amount = (isOpening(run, enemy.id - 1) ? 1 : TYPES[enemy.type].coins) + Number(run.trial === 2) + chainBonus;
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
  move(run.player, run.player.tx, run.player.ty, 295, dt);
  if (run.elapsed >= run.chainUntil) run.chain = 0;
  waveSpawns(run);
  run.attack -= dt;
  if (run.attack <= 0) {
    const teamTrial = run.trial === 1;
    shoot(run, fx, run.player, (teamTrial ? 145 : 174) + run.power * 13, 2 + run.power, '#fff0a3', 2 + Math.floor(run.power / 2));
    for (let i = 0; i < run.friend; i++) shoot(run, fx, friendSpot(i), teamTrial ? 253 : 218,
      (teamTrial ? 3 : 2) + Math.floor(run.power / 2), '#b3fff1');
    run.attack = .49 - .032 * run.power;
  }
  for (const enemy of [...run.enemies]) {
    const pace = enemy.type === 'boss' ? doBossMove(run, enemy, dt) : 1;
    enemy.hit = Math.max(0, enemy.hit - dt);
    move(enemy, gate.x + ((enemy.id % 5) - 2) * 13, gate.y, enemy.speed * pace, dt);
    if (enemy.y >= gate.y - 11 && enemy.attackAt <= run.waveTime) {
      enemy.attackAt = run.waveTime + 1.16;
      run.hp = Math.max(0, run.hp - Math.max(1, TYPES[enemy.type].damage - run.castle));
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
    if (distance(coin, run.player) < (run.chain >= 5 ? 150 : 103) || coin.age >= 12) move(coin, run.player.x, run.player.y, 510, dt);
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
