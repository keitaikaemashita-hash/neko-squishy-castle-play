import { makeKanjiQuestion } from './kanji-quiz.js?v=30';

export const VIEW = { width: 780, height: 845 };
export const FIELD = { width: 1620, height: 1680, gate: { x: 810, y: 840 } };
export function cameraFor(player, view = VIEW) {
  return {
    x: Math.max(0, Math.min(FIELD.width - view.width, player.x - view.width / 2)),
    y: Math.max(0, Math.min(FIELD.height - view.height, player.y - view.height / 2)),
  };
}
export const spells = ['ほしの たま', 'ほしの シャワー', 'まわる おほしさま', 'つながる かみなり', 'ほしの あらし', 'にじいろ バースト'];
export const upgrades = {
  power: { name: 'まもり兵の こうげき', hint: 'まもり兵の こうげきが つよくなる', max: 5, levels: 3, caps:[5,10,15], base: 10, step: 6 },
  friend: { name: 'まもり兵の はんい', hint: 'Lv 3 から、みはりねこが とおい てきを うちかえす', max: 3, levels: 4, caps:[3,7,12], base: 13, step: 8 },
  castle: { name: 'おしろの たて', hint: 'おしろが げんきになる', max: 4, levels: 4, caps:[4,9,16], base: 15, step: 7 },
};
export const worlds = [
  { name: 'いちごの にわ', sky: '#fce7d6', lawn: '#b4d293', edge: '#759d64', path: '#f3dcac', boss: 'ぷるるん', pattern: 'charge', accessory: 'いちご', lineup: ['jelly', 'jelly', 'dash', 'guard'] },
  { name: 'はちみつの おか', sky: '#fbeac0', lawn: '#d2d68c', edge: '#a4aa5e', path: '#f2d292', boss: 'はちみつ ぷるるん', pattern: 'split', accessory: 'はちのす', lineup: ['jelly', 'guard', 'dash', 'dash'] },
  { name: 'ソーダの みずうみ', sky: '#def2ed', lawn: '#95cbb9', edge: '#5c9d9a', path: '#e4e3bb', boss: 'ソーダ ぷるるん', pattern: 'rally', accessory: 'あわ', lineup: ['dash', 'jelly', 'twin', 'guard'] },
  { name: 'すみれの もり', sky: '#ece6fa', lawn: '#aec0a5', edge: '#7e98a0', path: '#e4d8d5', boss: 'すみれ ぷるるん', pattern: 'charge', accessory: 'おはな', lineup: ['guard', 'dash', 'twin', 'twin'] },
  { name: 'ももいろの そら', sky: '#fde1e6', lawn: '#d7b8c3', edge: '#ad8daa', path: '#fae2ce', boss: 'ももいろ ぷるるん', pattern: 'split', accessory: 'もも', lineup: ['twin', 'guard', 'dash', 'twin'] },
  { name: 'おつきみの しろ', sky: '#dedcf9', lawn: '#9ca6ce', edge: '#6974a3', path: '#efe4db', boss: 'まんげつ ぷるるん', pattern: 'final', accessory: 'おつきさま', lineup: ['guard', 'twin', 'dash', 'guard'] },
];
export const trials = [
  { name: 'かけっこ', hint: 'はやい ぷるぷるが せめてくる！', rule: 'speed' },
  { name: 'まめと いっしょ', hint: 'まめが はじめから なかま！', rule: 'team' },
  { name: 'おしろ ピンチ', hint: 'おしろは ちょっと ちいさい。コインは おおめ！', rule: 'fragile' },
];
const classic = ['もちもち パン', 'いちご', 'ねこちゃん', 'ドーナツ', 'にくきゅう', 'にじいろ'];
const bonus = ['はなかんむり', 'いちごミルク', 'はちみつびん', 'たまごプリン', 'なみの しずく', 'ソーダフロート', 'すみれの はな', 'きのこ', 'もも', 'わたあめ', 'つきの クッキー', 'ほしの おまもり'];
const trialShapes = ['ブーツ', 'まめねこ', 'たからばこ'];
export const toys = worlds.flatMap((world, area) => [0, 1, 2].map(wave => ({
  id: area * 3 + wave, area, name: wave === 0 ? classic[area] : bonus[area * 2 + wave - 1],
  condition: world.name + '・なみ ' + (wave + 1),
}))).concat(worlds.flatMap((world, area) => trials.map((trial, index) => ({
  id: 18 + area * 3 + index, area, name: world.accessory + 'の ' + trialShapes[index],
  condition: world.name + '・' + trial.name,
}))));
export const legacyToys = [0, 3, 6, 9, 12, 15];

export function shuffle(items, rng) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
export function question(kind, settings, area, rng = Math.random, kanjiContext = {}) {
  const int = (min, max) => min + Math.floor(rng() * (max - min + 1));
  if (kind === 'rush-kanji' || kind === 'chest-kanji' || ((kind === 'friend' || kind === 'castle') && rng() < settings.kanji / 100)) {
    return makeKanjiQuestion({ grade: settings.kanjiGrade === '1' ? 1 : undefined, rng, ...kanjiContext });
  }
  const max = settings.math === 'auto' ? (area < 2 ? 10 : 20) : Number(settings.math);
  const subtract = rng() < .5;
  const a = subtract ? int(2, max) : int(1, max - 1);
  const b = subtract ? int(1, a) : int(1, max - a);
  const result = subtract ? a - b : a + b;
  const nearby = Array.from({ length: max + 1 }, (_, i) => i).filter(n => n !== result && Math.abs(n - result) <= 4);
  const options = shuffle([result, ...shuffle(nearby, rng).slice(0, 2)], rng).map(String);
  return { left:a, right:b, op: subtract ? '−' : '＋', label: a + (subtract ? ' − ' : ' ＋ ') + b + ' ＝ ？', correct: String(result), options, kind: 'math' };
}

export function dotGroups(n) {
  return Array.from({length:Math.ceil(n/5)},(_,i)=>Math.min(5,n-i*5));
}
