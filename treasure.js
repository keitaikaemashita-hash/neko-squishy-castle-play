import { inCastle } from './engine.js?v=33';
import { worlds } from './worlds.js?v=33';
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
  normal:Object.freeze({key:'normal',label:'ノーマル',uses:10,color:'#a67662'}),
  rare:Object.freeze({key:'rare',label:'レア',uses:20,color:'#437da5'}),
  super:Object.freeze({key:'super',label:'スーパーレア',uses:30,color:'#9755a4'}),
});
const tiers=Object.values(rarities);
export const GACHA_ODDS = Object.freeze({normal:75,rare:20,super:5});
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
export const PAID_BATCH_COUNT = 30;
export const PAID_BATCH_COST = 200;
export const SPARE_CAP = 20;
export const USES = rarities.normal.uses;
export const BREAKS_PER_TICKET = 10;
export const treasureState = () => ({ coins:0,opened:0,broken:0,breakTicketsSpent:0,items:{} });
const maxCount = 1000000;
const valid = (n,a,b) => Number.isInteger(n) && n>=a && n<=b;
const familySize=specimens.length;
const itemKey=(baseId,tier)=>baseId+tiers.findIndex(t=>t.key===tier)*familySize;
const breakCount=(items,baseId,tier)=>items[itemKey(baseId,tier)]?.broken??0;
const eligible=(profile,f)=>f.area<=profile.unlocked&&(profile.treasure.items[f.id]?.stock??0)<SPARE_CAP;

export function glitterProgress(profile,baseId) {
  if(!valid(baseId,0,familySize-1))return null;
  const {items}=profile.treasure;
  const normal=breakCount(items,baseId,'normal'),rare=breakCount(items,baseId,'rare'),superCount=breakCount(items,baseId,'super');
  return {normal,rare,super:superCount,total:normal+rare+superCount};
}

export function breakTickets(profile) {
  const {broken=0,breakTicketsSpent=0}=profile.treasure;
  const earned=Math.floor(broken/BREAKS_PER_TICKET),spent=Math.min(earned,breakTicketsSpent),progress=broken% BREAKS_PER_TICKET;
  return { available:earned-spent, earned, spent, goal:BREAKS_PER_TICKET, progress, remaining:BREAKS_PER_TICKET-progress };
}

// The separate replacement action applies only to the exact variant already
// found; the ordinary chest, tickets and reward draws are always random.
export function findFigure(profile,focus) {
  if(!valid(focus?.baseId,0,familySize-1)||!Object.hasOwn(rarities,focus?.tier))return null;
  const f=variantSpecimens[itemKey(focus.baseId,focus.tier)];
  return profile.treasure.items[f.id]&&eligible(profile,f)?f:null;
}

export function rarityProgress(profile) {
  const available=new Set(chestPool(profile).map(f=>f.rarity));
  const total=tiers.reduce((sum,{key})=>sum+(available.has(key)?GACHA_ODDS[key]:0),0);
  let cumulative=0,printed=0;
  const odds=Object.fromEntries(tiers.map(({key})=>{
    if(!total||!available.has(key))return [key,0];
    cumulative+=GACHA_ODDS[key];
    const percent=Math.round(cumulative*100/total);
    const tierOdds=percent-printed;
    printed=percent;
    return [key,tierOdds];
  }));
  return {broken:profile.treasure.broken??0,odds};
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
  if(valid(value.breakTicketsSpent,0,Math.floor(maxCount/BREAKS_PER_TICKET)))
    out.breakTicketsSpent=Math.min(value.breakTicketsSpent,Math.floor(out.broken/BREAKS_PER_TICKET));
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
function randomPrize(profile,rng) {
  const all=chestPool(profile);
  if(!all.length)return null;
  const available=new Set(all.map(f=>f.rarity)), options=tiers.filter(t=>available.has(t.key));
  let roll=roll01(rng)*options.reduce((sum,t)=>sum+GACHA_ODDS[t.key],0), tier=options[0];
  for(const t of options){tier=t;roll-=GACHA_ODDS[t.key];if(roll<0)break;}
  // Uniform within the rolled rarity, leaving ordinary odds for duplicates.
  const pool=all.filter(f=>f.rarity===tier.key);
  return pool[Math.floor(roll01(rng)*pool.length)];
}
function putInShelf(box,figure) {
  const item=box.items[figure.id]??={stock:0,wear:0,broken:0};
  item.stock++;
  return figure;
}
export function grantSpecimen(profile,rng=Math.random) {
  const figure=randomPrize(profile,rng);
  return figure?putInShelf(profile.treasure,figure):null;
}
export function openChest(profile,run,source,rng=Math.random,focus=null) {
  if(!canOpen(profile,run,source,focus)) return null;
  const box=profile.treasure,figure=focus?findFigure(profile,focus):randomPrize(profile,rng);
  if(!figure)return null;
  if(source==='battle') run.coins-=TREASURE_COST;
  else box.coins-=TREASURE_COST;
  box.opened=Math.min(maxCount,box.opened+1);
  return putInShelf(box,figure);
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
function hasSlots(profile,count) {
  const {items}=profile.treasure;
  let remaining=count;
  for(const figure of chestPool(profile)) {
    remaining-=SPARE_CAP-(items[figure.id]?.stock??0);
    if(remaining<=0)return true;
  }
  return false;
}
export function canOpenBatch(profile,run,source,count=PAID_BATCH_COUNT) {
  return count===PAID_BATCH_COUNT&&walletFor(profile,run,source)>=PAID_BATCH_COST&&hasSlots(profile,count);
}
export function canRedeemBreakTicket(profile) {
  return breakTickets(profile).available>0&&hasSlots(profile,10);
}
function stagedBox(box) {
  const items=Object.fromEntries(Object.entries(box.items).map(([id,item])=>[id,{...item}]));
  return {...box,items};
}
export function redeemBreakTicket(profile,rng=Math.random) {
  if(!canRedeemBreakTicket(profile))return null;
  const box=profile.treasure,staged={...profile,treasure:stagedBox(box)},draws=[];
  for(let i=0;i<10;i++){
    const prize=grantSpecimen(staged,rng);
    if(!prize)return null;
    draws.push(prize);
  }
  staged.treasure.breakTicketsSpent=(box.breakTicketsSpent??0)+1;
  Object.assign(box,staged.treasure);
  return draws;
}
export function openChestBatch(profile,run,source,count=PAID_BATCH_COUNT,rng=Math.random) {
  if(!canOpenBatch(profile,run,source,count))return null;
  const box=profile.treasure,staged={...profile,treasure:stagedBox(box)},draws=[];
  for(let i=0;i<count;i++){
    const prize=grantSpecimen(staged,rng);
    if(!prize)return null;
    draws.push(prize);
  }
  staged.treasure.opened=Math.min(maxCount,staged.treasure.opened+count);
  if(source==='treasure')staged.treasure.coins-=PAID_BATCH_COST;
  Object.assign(box,staged.treasure);
  if(source==='battle')run.coins-=PAID_BATCH_COST;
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
    return item?.stock>1&&!item.protected ? Array.from({length:item.stock-1},()=>figure) : [];
  });
}

export function popShelfToy(profile,id) {
  const item=profile.treasure.items[id], figure=variantSpecimens[id];
  if(!figure||!(item?.stock>1)||item.protected) return null;
  return squeeze(profile,id,true);
}

export function squeeze(profile,id,instant=false) {
  const box=profile.treasure,item=box.items[id],figure=variantSpecimens[id];
  if(!figure || !item?.stock) return null;
  const wear=instant ? figure.uses : ++item.wear,cracked=wear===figure.uses;
  const before=breakTickets(profile);
  let glitter=null;
  if(cracked) {
    item.stock--;
    item.wear=0;
    item.broken=Math.min(maxCount,item.broken+1);
    box.broken=Math.min(maxCount,(box.broken??0)+1);
    glitter=glitterProgress(profile,figure.baseId);
  }
  const tickets=cracked?breakTickets(profile):before;
  return {wear,cracked,stock:item.stock,uses:figure.uses,rarity:figure.rarity,glitter,tickets,ticketEarned:tickets.earned>before.earned};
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
