import { inCastle } from './engine.js?v=10';
import { worlds } from './worlds.js?v=10';

export const materials = {
  mochi: { name:'もちもち', verb:'むにっ', description:'深くへこんで、もちっと戻る。', depth:.46, press:22, release:8, bounce:.053 },
  foam:  { name:'ふわふわフォーム', verb:'しゅう…', description:'指のあとが残って、ゆっくりふくらむ。', depth:.55, press:14, release:2.1, bounce:0 },
  hard:  { name:'カチカチ', verb:'コツン', description:'かたいから少しだけへこむ。', depth:.14, press:34, release:20, bounce:.024 },
  wax:   { name:'パリパリワックス', verb:'パキッ', description:'はじめは硬い。ヒビの下はやわらかい。', depth:.32, press:27, release:6, bounce:.018 },
  fur:   { name:'モフモフ', verb:'ふさっ', description:'毛並みがねて、放すとふわっと立つ。', depth:.38, press:19, release:6, bounce:.026 },
  clear: {name:'クリアクリスタル', verb:'きゅるん',description:'すきとおって、つるりと かえってくる。',depth:.37,press:25,release:11,bounce:.08},
  lacquer:{name:'つやつやシロップ',verb:'とろん',description:'とろっと へこんで、光が すべる。',depth:.49,press:17,release:4.3,bounce:.028},
  glitter:{name:'きらきらラメ',verb:'きらっ',description:'おすたび、なかの ラメが ちらちら。',depth:.41,press:19,release:7,bounce:.047},
  glow: {name:'ひかる ほし',verb:'ぽわん',description:'ふれると、なかから ぼうっと ひかる。',depth:.51,press:16,release:3.0,bounce:.014},
  mirror:{name:'てかてかミラー',verb:'つるん',description:'かたくて、しまの 光が すばやく うごく。',depth:.19,press:34,release:14,bounce:.064},
  opal:{name:'にじいろオパール',verb:'ふるん',description:'ゆらすと、にじいろの 光が かさなる。',depth:.32,press:22,release:7.4,bounce:.12},
  jelly: { name:'ぷるぷるゼリー', verb:'ぷるん', description:'放すと、何度かぷるぷる揺れる。', depth:.42, press:28, release:10, bounce:.115 },
};
const labels=[
  ['いちごもち','すばやい グミ','かたい ナッツ','いちごワックス','はなモフ','おおきな プリン'],
  ['はちみつもち','ハニーゼリー','アメよろい','みつろう ツイン','はちモフ','おうさまパン'],
  ['ソーダもち','しずくゼリー','こおりよろい','こおりワックス','あわモフ','ソーダまんじゅう'],
  ['すみれもち','ぶどうゼリー','どんぐりよろい','すみれワックス','きのこモフ','もりの パン'],
  ['ももち','ももソーダ','こおりざとう','ももワックス','わたあめモフ','ももの ケーキ'],
  ['つきもち','ほしゼリー','ゆきよろい','ゆきワックス','くもモフ','まんげつ パン'],
];
const colors=[
  ['#ee789d','#f17789','#bc8454','#f2a0a0','#ffc6a0','#eeb166'],
  ['#f2ae54','#eabd50','#bb815b','#f5bf6b','#efb84a','#e1a76e'],
  ['#7cd8c9','#53c5e5','#8bbfe5','#a3bde7','#a0e6df','#7babda'],
  ['#b69cdb','#a289d8','#9d775f','#c397dd','#deb5ea','#b3ac75'],
  ['#f09fa8','#f375aa','#b8a2e3','#ed9a9f','#ffbfd7','#f5ae91'],
  ['#c5aaef','#939ef5','#9fa9d3','#abb7f4','#bec7ef','#a594d5'],
];
const families = ['ぷるぷる','かけっこ','よろい','ふたご','ちび','おおボス'];
const classes = ['mochi','jelly','hard','wax','fur','foam'];
export const specimens = worlds.flatMap((world, area) => classes.map((kind, shape) => ({
  id: area * 6 + shape, area, shape, kind, family:families[shape], name: labels[area][shape], tint: colors[area][shape], place:world.name,
})));
const rewardTints=['#ff6f9b','#ffcc77','#54dfe2','#cf9bfa','#ff80b4','#8da1ff'];
const finishes=['clear','lacquer','glitter','glow','mirror','opal'];
export function keepsake(toy) {
  const f=toy.id%6;
  return { id:1000+toy.id,sourceId:toy.id, area:toy.area, shape:f, kind:finishes[f],
    name:toy.name,tint:rewardTints[(f+toy.area)%6], family:'クリアの たからもの', forever:true };
}
export const TREASURE_COST = 20;
export const SPARE_CAP = 3;
export const USES = 10;
export const treasureState = () => ({ coins:0, opened:0, items:{} });

export function cleanTreasure(value) {
  const out=treasureState();
  if (!value || typeof value !== 'object') return out;
  const valid = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
  if(valid(value.coins,0,1000000)) out.coins=value.coins;
  if(valid(value.opened,0,1000000)) out.opened=value.opened;
  if(value.items && typeof value.items==='object') for(const {id} of specimens) {
    const item=value.items[id];
    if(!item || !valid(item.stock,0,SPARE_CAP) || !valid(item.wear,0,USES-1) || !valid(item.broken,0,1000000)) continue;
    out.items[id]={stock:item.stock,wear:item.stock?item.wear:0,broken:item.broken};
  }
  return out;
}
export function chestPool(profile) {
  return specimens.filter(figure => figure.area <= profile.unlocked && (profile.treasure.items[figure.id]?.stock ?? 0) < SPARE_CAP);
}
export function walletFor(profile,run,source) {
  if(source==='battle') return run?.outcome==='play' && inCastle(run.player) ? run.coins : -1;
  return source==='treasure' ? profile.treasure.coins : -1;
}
export function canOpen(profile,run,source) {
  return walletFor(profile,run,source)>=TREASURE_COST && chestPool(profile).length>0;
}
export function openChest(profile,run,source,rng=Math.random) {
  if(!canOpen(profile,run,source)) return null;
  const box=profile.treasure, all=chestPool(profile);
  const missing=all.filter(figure => !box.items[figure.id]);
  const wornOut=all.filter(figure => box.items[figure.id]?.stock===0);
  const pool=missing.length?missing:wornOut.length?wornOut:all;
  const figure=pool[Math.max(0,Math.min(pool.length-1,Math.floor(rng()*pool.length)))];
  if(source==='battle') run.coins-=TREASURE_COST;
  else box.coins-=TREASURE_COST;
  const item=box.items[figure.id]??={stock:0,wear:0,broken:0};
  item.stock++;
  box.opened=Math.min(1000000,box.opened+1);
  return figure;
}
export function squeeze(profile,id) {
  const item=profile.treasure.items[id];
  if(!specimens[id] || !item?.stock) return null;
  const wear=++item.wear;
  const cracked=wear===USES;
  if(cracked) {
    item.stock--;
    item.wear=0;
    item.broken=Math.min(1000000,item.broken+1);
  }
  return {wear,cracked,stock:item.stock};
}
export function stashLoot(profile,run) {
  if(!['wave','finish'].includes(run.outcome) || run.treasurePaid>=run.wave) return 0;
  run.treasurePaid=run.wave;
  const rate=run.outcome==='finish'?8:1;
  const amount=Math.min(1000000-profile.treasure.coins,rate===8?250:45,
    Math.floor(rate===8 ? run.coins/rate : run.coins*.30));
  run.coins-=amount*rate;
  profile.treasure.coins+=amount;
  return amount;
}
