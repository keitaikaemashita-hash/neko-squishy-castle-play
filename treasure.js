import { inCastle } from './engine.js?v=32';
import { worlds } from './worlds.js?v=30';
import { gachaDesigns, rewardDesign } from './toy-designs.js?v=30';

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
  ['#ee789d','#f17789','#bc8454','#e86a78','#ffc6a0','#f8c574'],
  ['#f2ae54','#eabd50','#bb815b','#f5bf6b','#efb84a','#e1a76e'],
  ['#7cd8c9','#53c5e5','#8bbfe5','#a3bde7','#a0e6df','#7babda'],
  ['#b69cdb','#a289d8','#9d775f','#c397dd','#deb5ea','#b3ac75'],
  ['#f09fa8','#f375aa','#d9d4ee','#ed9a9f','#ffbfd7','#f5ae91'],
  ['#e8d8a2','#dba85c','#c5dbed','#c4d2ed','#bec7ef','#e3bd78'],
];
const families = ['ぷるぷる','かけっこ','よろい','ふたご','ちび','おおボス'];
const classes = ['mochi','jelly','hard','wax','fur','foam'];
export const rarities = Object.freeze({
  normal:Object.freeze({key:'normal',label:'ノーマル',uses:10,unlock:0,color:'#a67662'}),
  rare:Object.freeze({key:'rare',label:'レア',uses:20,unlock:2,color:'#437da5'}),
  super:Object.freeze({key:'super',label:'スーパーレア',uses:30,unlock:2,color:'#9755a4'}),
});
const tiers=Object.values(rarities);
const allOdds = [
  {normal:100,rare:0,super:0},
  {normal:75,rare:25,super:0},
  {normal:65,rare:27,super:8},
];
export const specimens = worlds.flatMap((world, area) => classes.map((kind, shape) => ({
  id: area * 6 + shape,baseId:area * 6 + shape,area,shape,kind,family:families[shape],name:labels[area][shape],
  tint:colors[area][shape],design:gachaDesigns[area][shape],place:world.name,rarity:'normal',uses:rarities.normal.uses,
})));
// Stable indices preserve old normal collectibles and their wear, stock and history.
export const variantSpecimens = [
  ...specimens,
  ...tiers.slice(1).flatMap((tier,index) => specimens.map(base=>({
    ...base,id:base.id+(index+1)*specimens.length,rarity:tier.key,uses:tier.uses,
  }))),
];
const rewardTints=['#ff6f9b','#ffcc77','#54dfe2','#cf9bfa','#ff80b4','#8da1ff'];
const namedTints={berry:'#ef7196',peach:'#eea18e',violet:'#b38bda',honey:'#f1bc60',wave:'#61cce3',bubble:'#7ed9e9',moon:'#edce82',star:'#f9cf7d',bread:'#dda26b',caramel:'#f2c272'};
const finishes=['clear','lacquer','glitter','glow','mirror','opal'];
export function keepsake(toy) {
  const f=toy.id%6,design=rewardDesign(toy.id,toy.area);
  return { id:1000+toy.id,sourceId:toy.id, area:toy.area, shape:f, kind:finishes[f],
    name:toy.name,design,tint:namedTints[design.split('/')[1]]??rewardTints[(f+toy.area)%6], family:'クリアの たからもの', forever:true };
}
export const TREASURE_COST = 20;
export const SPARE_CAP = 3;
export const USES = rarities.normal.uses;
export const treasureState = () => ({ coins:0,opened:0,broken:0,items:{} });
const maxCount = 1000000;
const valid = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
const familySize=specimens.length;
const itemKey=(baseId,tier)=>baseId+tiers.findIndex(t=>t.key===tier)*familySize;
const breakCount=(items,baseId,tier)=>items[itemKey(baseId,tier)]?.broken??0;
const found=(items,baseId,tier)=>!!items[itemKey(baseId,tier)];
const superEligible=(items,base)=>breakCount(items,base,'rare')>=rarities.super.unlock||found(items,base,'super');
const rareEligible=(items,base)=>breakCount(items,base,'normal')>=rarities.rare.unlock||found(items,base,'rare')||superEligible(items,base);
const eligible=(profile,f)=>f.area<=profile.unlocked&&(profile.treasure.items[f.id]?.stock??0)<SPARE_CAP&&
  (f.rarity==='normal'||(f.rarity==='rare'?rareEligible(profile.treasure.items,f.baseId):superEligible(profile.treasure.items,f.baseId)));

export function glitterProgress(profile,baseId) {
  if(!valid(baseId,0,familySize-1))return null;
  const {items}=profile.treasure;
  const normal=breakCount(items,baseId,'normal'),rare=breakCount(items,baseId,'rare'),superCount=breakCount(items,baseId,'super');
  // Already earned variants remain eligible for this family, even on legacy saves.
  const superOpen=superEligible(items,baseId);
  const rareOpen=rareEligible(items,baseId);
  const unlocked=['normal',...(rareOpen?['rare']:[]),...(superOpen?['super']:[])];
  const next=superOpen?null:rareOpen?{tier:'super',amount:rare,goal:rarities.super.unlock}:{tier:'rare',amount:normal,goal:rarities.rare.unlock};
  return {normal,rare,super:superCount,total:normal+rare+superCount,unlocked,next};
}
function guaranteedFigure(profile,all) {
  // The first draw of each newly unlocked variant is guaranteed. Ownership
  // history, including worn-out copies, serves as the durable claim.
  for(const figure of all) {
    if(figure.rarity!=='normal'&&!profile.treasure.items[figure.id])return figure;
  }
  return null;
}
function focusedPool(profile,focus) {
  if(!valid(focus?.baseId,0,familySize-1))return [];
  const unlocked=glitterProgress(profile,focus.baseId).unlocked;
  const items=profile.treasure.items;
  const owned=tiers.some(t=>found(items,focus.baseId,t.key));
  if(!owned)return [];
  return unlocked.map(tier=>variantSpecimens[itemKey(focus.baseId,tier)])
    .filter(f=>(items[f.id]?.stock??0)<SPARE_CAP);
}
export function findFigure(profile,focus) {
  const pool=focusedPool(profile,focus);
  return guaranteedFigure(profile,pool)??pool.find(f=>f.rarity===focus?.tier)??pool.at(-1)??null;
}
export function rarityProgress(profile) {
  const all=chestPool(profile),available=new Set(all.map(f=>f.rarity));
  const index=Math.max(0,...tiers.map((t,i)=>available.has(t.key)?i:0));
  const weights=allOdds[index];
  const total=tiers.reduce((sum,{key})=>sum+(available.has(key)?weights[key]:0),0);
  let cumulative=0,printed=0;
  const odds=Object.fromEntries(tiers.map(({key})=>{
    if(!total||!available.has(key))return [key,0];
    cumulative+=weights[key];
    const percent=Math.round(cumulative*100/total);
    const tierOdds=percent-printed;
    printed=percent;
    return [key,tierOdds];
  }));
  const figure=guaranteedFigure(profile,all);
  return {broken:profile.treasure.broken??0,odds,guaranteed:figure?.rarity??null,figure};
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
    if(item.protected===true)out.items[id].protected=true;
    counted=Math.min(maxCount,counted+item.broken);
  }
  out.broken=Math.max(counted,valid(value.broken,0,maxCount)?value.broken:0);
  return out;
}
export function chestPool(profile) {
  return variantSpecimens.filter(f=>eligible(profile,f));
}
export function walletFor(profile,run,source) {
  if(source==='battle') return run?.outcome==='play' && inCastle(run.player) ? run.coins : -1;
  return source==='treasure' ? profile.treasure.coins : -1;
}
export function canOpen(profile,run,source,focus=null) {
  return walletFor(profile,run,source)>=TREASURE_COST && (focus?!!findFigure(profile,focus):variantSpecimens.some(f=>eligible(profile,f)));
}
function roll01(rng) {
  const n=rng();
  return Number.isFinite(n)?Math.max(0,Math.min(1-Number.EPSILON,n)):0;
}
export function openChest(profile,run,source,rng=Math.random,focus=null) {
  if(!canOpen(profile,run,source,focus)) return null;
  const box=profile.treasure;
  let figure=focus?findFigure(profile,focus):null;
  if(!figure) {
    const all=chestPool(profile);
    figure=guaranteedFigure(profile,all);
    if(!figure) {
      const available=new Set(all.map(f=>f.rarity));
      const index=Math.max(0,...tiers.map((tier,i)=>available.has(tier.key)?i:0));
      const odds=allOdds[index];
      const availableTiers=tiers.filter(tier=>available.has(tier.key));
      let roll=roll01(rng)*availableTiers.reduce((total,t)=>total+odds[t.key],0),tier=availableTiers[0];
      for(const t of availableTiers){tier=t;roll-=odds[t.key];if(roll<0)break;}
      const inTier=all.filter(f=>f.rarity===tier.key);
      const missing=inTier.filter(f=>!box.items[f.id]),wornOut=inTier.filter(f=>box.items[f.id]?.stock===0);
      const pool=missing.length?missing:wornOut.length?wornOut:inTier;
      figure=pool[Math.floor(roll01(rng)*pool.length)];
    }
  }
  if(source==='battle') run.coins-=TREASURE_COST;
  else box.coins-=TREASURE_COST;
  const item=box.items[figure.id]??={stock:0,wear:0,broken:0};
  item.stock++;
  box.opened=Math.min(maxCount,box.opened+1);
  return figure;
}
export function giftNormalSpecimen(profile, rotation = 0) {
  const all=variantSpecimens.filter(f=>f.rarity==='normal'&&eligible(profile,f));
  if(!all.length)return null;
  const fresh=all.filter(f=>!(profile.treasure.items[f.id]?.stock));
  const pool=fresh.length?fresh:all;
  const figure=pool[rotation%pool.length];
  const item=profile.treasure.items[figure.id]??={stock:0,wear:0,broken:0};
  item.stock++;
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
// A shelf lock belongs to the design AND rarity, including spare copies.
export function protectToy(profile,id,enabled) {
  const item=profile.treasure.items[id];
  if(!variantSpecimens[id]||!item?.stock) return false;
  if(enabled)item.protected=true;
  else delete item.protected;
  return true;
}

export function streakToys(profile) {
  return variantSpecimens.flatMap(figure=>{
    const item=profile.treasure.items[figure.id];
    return item?.stock>0&&!item.protected ? Array.from({length:item.stock},()=>figure) : [];
  });
}

export function popShelfToy(profile,id) {
  const item=profile.treasure.items[id], figure=variantSpecimens[id];
  if(!figure||!item?.stock||item.protected) return null;
  return squeeze(profile,id,true);
}

export function squeeze(profile,id,instant=false) {
  const box=profile.treasure,item=box.items[id],figure=variantSpecimens[id];
  if(!figure || !item?.stock) return null;
  const wear=instant ? figure.uses : ++item.wear,cracked=wear===figure.uses;
  let unlocked=[],glitter=null;
  if(cracked) {
    const before=glitterProgress(profile,figure.baseId);
    item.stock--;
    item.wear=0;
    item.broken=Math.min(maxCount,item.broken+1);
    box.broken=Math.min(maxCount,(box.broken??0)+1);
    glitter=glitterProgress(profile,figure.baseId);
    unlocked=glitter.unlocked.filter(tier=>!before.unlocked.includes(tier));
  }
  return {wear,cracked,stock:item.stock,uses:figure.uses,rarity:figure.rarity,unlocked,glitter};
}

export const LOOT_DIVISOR = 5;
export function stashLoot(profile,run) {
  if(!['wave','finish'].includes(run.outcome) || run.treasurePaid>=run.wave) return 0;
  const castle = run.coins;
  const amount=Math.min(1000000-profile.treasure.coins,Math.floor(castle/LOOT_DIVISOR));
  // Wave clears leave the other four fifths for battle upgrades. The final
  // result cashes out the remaining castle balance at 5:1 before leaving it.
  run.coins-=amount*(run.outcome==='finish'?LOOT_DIVISOR:1);
  profile.treasure.coins+=amount;
  run.treasurePaid=run.wave;
  run.rewardLoot={wave:run.wave,castle,amount};
  return amount;
}
