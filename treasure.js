import { inCastle } from './engine.js?v=12';
import { worlds } from './worlds.js?v=12';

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
export const rarities = Object.freeze({
  normal:Object.freeze({key:'normal',label:'ノーマル',uses:10,unlock:0,color:'#a67662'}),
  rare:Object.freeze({key:'rare',label:'レア',uses:20,unlock:3,color:'#437da5'}),
  super:Object.freeze({key:'super',label:'スーパーレア',uses:30,unlock:8,color:'#9755a4'}),
});
const tiers=Object.values(rarities);
const guaranteeBit={rare:1,super:2};
const allOdds = [
  {normal:100,rare:0,super:0},
  {normal:75,rare:25,super:0},
  {normal:65,rare:27,super:8},
];
export const specimens = worlds.flatMap((world, area) => classes.map((kind, shape) => ({
  id: area * 6 + shape,baseId:area * 6 + shape,area,shape,kind,family:families[shape],name:labels[area][shape],
  tint:colors[area][shape],place:world.name,rarity:'normal',uses:rarities.normal.uses,
})));
// Stable indices preserve old normal collectibles and their wear, stock and history.
export const variantSpecimens = [
  ...specimens,
  ...tiers.slice(1).flatMap((tier,index) => specimens.map(base=>({
    ...base,id:base.id+(index+1)*specimens.length,rarity:tier.key,uses:tier.uses,
  }))),
];
const rewardTints=['#ff6f9b','#ffcc77','#54dfe2','#cf9bfa','#ff80b4','#8da1ff'];
const finishes=['clear','lacquer','glitter','glow','mirror','opal'];
export function keepsake(toy) {
  const f=toy.id%6;
  return { id:1000+toy.id,sourceId:toy.id, area:toy.area, shape:f, kind:finishes[f],
    name:toy.name,tint:rewardTints[(f+toy.area)%6], family:'クリアの たからもの', forever:true };
}
export const TREASURE_COST = 20;
export const SPARE_CAP = 3;
export const USES = rarities.normal.uses;
export const treasureState = () => ({ coins:0,opened:0,broken:0,rarityClaims:0,items:{} });
const maxCount = 1000000;
const valid = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
const unlockedTiers = broken=>tiers.filter(tier=>broken>=tier.unlock);
const pendingTier = (box,unlocked,available=null)=>unlocked.find(({key})=>
  guaranteeBit[key] && !(box.rarityClaims & guaranteeBit[key]) && (!available || available.has(key)));
export function rarityProgress(profile) {
  const box=profile.treasure,broken=box.broken??0;
  const unlocked=unlockedTiers(broken);
  const next=tiers.find(tier=>broken<tier.unlock);
  const available=new Set(chestPool(profile).map(f=>f.rarity));
  const weights=allOdds[unlocked.length-1];
  const total=tiers.reduce((sum,{key})=>sum+(available.has(key)?weights[key]:0),0);
  // Exclude a tier that has no eligible stock; round so a full table sums to 100.
  let cumulative=0,printed=0;
  const odds=Object.fromEntries(tiers.map(({key})=>{
    if(!total||!available.has(key))return [key,0];
    cumulative+=weights[key];
    const percent=Math.round(cumulative*100/total);
    const tierOdds=percent-printed;
    printed=percent;
    return [key,tierOdds];
  }));
  return {
    broken,unlocked:unlocked.map(({key})=>key),
    next:next?{...next,remaining:next.unlock-broken}:null,
    odds,guaranteed:pendingTier(box,unlocked,available)?.key??null,
  };
}

export function cleanTreasure(value) {
  const out=treasureState();
  if (!value || typeof value !== 'object') return out;
  if(valid(value.coins,0,maxCount)) out.coins=value.coins;
  if(valid(value.opened,0,maxCount)) out.opened=value.opened;
  // A pre-rarity save has only item-level break history. Migrate by summing
  // those totals, not by adding them to the persisted global count each load.
  let counted=0;
  if(value.items && typeof value.items==='object') for(const {id,uses} of variantSpecimens) {
    const item=value.items[id];
    if(!item || !valid(item.stock,0,SPARE_CAP) || !valid(item.wear,0,uses-1) || !valid(item.broken,0,maxCount)) continue;
    out.items[id]={stock:item.stock,wear:item.stock?item.wear:0,broken:item.broken};
    counted=Math.min(maxCount,counted+item.broken);
  }
  out.broken=Math.max(counted,valid(value.broken,0,maxCount)?value.broken:0);
  if(valid(value.rarityClaims,0,3)) out.rarityClaims=value.rarityClaims;
  return out;
}
export function chestPool(profile) {
  const {items,broken=0}=profile.treasure;
  // Sorted by tier; slice only the portion already unlocked.
  const unlocked=unlockedTiers(broken).length;
  return variantSpecimens.slice(0,unlocked*specimens.length).filter(figure =>
    figure.area<=profile.unlocked && (items[figure.id]?.stock??0)<SPARE_CAP);
}
export function walletFor(profile,run,source) {
  if(source==='battle') return run?.outcome==='play' && inCastle(run.player) ? run.coins : -1;
  return source==='treasure' ? profile.treasure.coins : -1;
}
export function canOpen(profile,run,source) {
  return walletFor(profile,run,source)>=TREASURE_COST && chestPool(profile).length>0;
}
function roll01(rng) {
  const n=rng();
  return Number.isFinite(n)?Math.max(0,Math.min(1-Number.EPSILON,n)):0;
}
export function openChest(profile,run,source,rng=Math.random) {
  if(!canOpen(profile,run,source)) return null;
  const box=profile.treasure,all=chestPool(profile);
  const unlocked=unlockedTiers(box.broken??0), odds=allOdds[unlocked.length-1];
  const available=new Set(all.map(f=>f.rarity));
  const guaranteed=pendingTier(box,unlocked,available);
  const availableTiers=unlocked.filter(tier=>available.has(tier.key));
  let tier=guaranteed??availableTiers[0];
  if (!guaranteed && availableTiers.length>1) {
    let roll=roll01(rng)*availableTiers.reduce((total,t)=>total+odds[t.key],0);
    for(const t of availableTiers){
      tier=t;roll-=odds[t.key];
      if(roll<0)break;
    }
  }
  const inTier=all.filter(f=>f.rarity===tier.key);
  const missing=inTier.filter(figure=>!box.items[figure.id]);
  const wornOut=inTier.filter(figure=>box.items[figure.id]?.stock===0);
  const pool=missing.length?missing:wornOut.length?wornOut:inTier;
  const figure=pool[Math.floor(roll01(rng)*pool.length)];
  if(source==='battle') run.coins-=TREASURE_COST;
  else box.coins-=TREASURE_COST;
  const item=box.items[figure.id]??={stock:0,wear:0,broken:0};
  item.stock++;
  if(guaranteed)box.rarityClaims=(box.rarityClaims??0)|guaranteeBit[guaranteed.key];
  box.opened=Math.min(maxCount,box.opened+1);
  return figure;
}
export function canOpenBatch(profile,run,source,count=10) {
  if(!valid(count,1,10) || walletFor(profile,run,source)<TREASURE_COST*count) return false;
  const {items}=profile.treasure;
  let remaining=count;
  for(const figure of chestPool(profile)) {
    remaining-=SPARE_CAP-(items[figure.id]?.stock??0);
    if(remaining<=0)return true;
  }
  return false;
}
export function openChestBatch(profile,run,source,count=10,rng=Math.random) {
  if(!canOpenBatch(profile,run,source,count))return null;
  // Stage all wallet, stock and rarity changes before committing. Unlike
  // collecting ten individual results, failure never spends a partial amount.
  const box=profile.treasure;
  const items=Object.fromEntries(Object.entries(box.items).map(([id,item])=>[id,{...item}]));
  const staged={...profile,treasure:{...box,items}};
  const stagedRun=run?{...run}:null;
  const draws=[];
  for(let i=0;i<count;i++){
    const prize=openChest(staged,stagedRun,source,rng);
    if(!prize)return null;
    draws.push(prize);
  }
  Object.assign(box,staged.treasure);
  if(source==='battle')run.coins=stagedRun.coins;
  return draws;
}
export function squeeze(profile,id) {
  const box=profile.treasure,item=box.items[id],figure=variantSpecimens[id];
  if(!figure || !item?.stock) return null;
  const wear=++item.wear,cracked=wear===figure.uses;
  let unlocked=[];
  if(cracked) {
    item.stock--;
    item.wear=0;
    item.broken=Math.min(maxCount,item.broken+1);
    const before=box.broken??0;
    box.broken=Math.min(maxCount,before+1);
    unlocked=tiers.filter(tier=>before<tier.unlock&&box.broken>=tier.unlock).map(tier=>tier.key);
  }
  return {wear,cracked,stock:item.stock,uses:figure.uses,rarity:figure.rarity,unlocked};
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
