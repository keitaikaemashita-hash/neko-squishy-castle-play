// These are training-only rewards, not shop merchandise.
export const WRITING_WEAPONS=Object.freeze([
  {id:'ink-claw',level:2,name:'すみの つめ',icon:'🖌️',color:'#9583c7',palette:['#553d8a','#e0d0ff'],shape:'focus',
    description:'おてほんを なぞった しるしの つめ。すこし とおくまで とどく。',detail:'はんい ＋14',range:14,damage:1,count:0},
  {id:'petal-quill',level:4,name:'さくらの ふで',icon:'🌸',color:'#ee97b8',palette:['#a74775','#ffe1ee'],shape:'wide',
    description:'はなびらが ひろがって、いちどに もう1ぴきに とどくよ。',detail:'＋1ぴき / いりょく −8%',range:0,damage:.92,count:1},
  {id:'jade-stylus',level:6,name:'ひすいの ふで',icon:'💎',color:'#79d3b0',palette:['#237761','#c2ffe4'],shape:'guard',
    description:'ちかくの かたい てきにも、するどい いちげき。',detail:'いりょく ＋13% / はんい −8',range:-8,damage:1.13,count:0},
  {id:'starlight-brush',level:9,name:'ほしあかりの ふで',icon:'🌠',color:'#edbc6b',palette:['#9c5947','#ffeaa6'],shape:'lucky',
    description:'ほしが とぶように とおくまで とどく。',detail:'はんい ＋41 / いりょく −8%',range:41,damage:.92,count:0},
  {id:'amber-pen',level:10,name:'こはくの ペン',icon:'🍯',color:'#e8ba66',palette:['#98532c','#ffdf9e'],shape:'broad',
    description:'ぽってりした いちげきで、はんいと あいての かずが ふえる。',detail:'＋1ぴき / はんい ＋19 / いりょく −14%',range:19,damage:.86,count:1},
  {id:'silver-nib',level:12,name:'ぎんの はねペン',icon:'🪶',color:'#96b4d5',palette:['#42618a','#e3f2ff'],shape:'hook',
    description:'ひらりと まがる ふでさき。はなれた てきを ひっかける。',detail:'はんい ＋53 / いりょく −15%',range:53,damage:.85,count:0},
  {id:'ember-quill',level:14,name:'ひのとりの ふで',icon:'🔥',color:'#f2a07a',palette:['#a64745','#ffd0a1'],shape:'quick',
    description:'ひのこが ちる、ちかくの てきに つよい ふで。',detail:'いりょく ＋22% / はんい −18',range:-18,damage:1.22,count:0},
  {id:'aurora-brush',level:16,name:'オーロラの おおぶで',icon:'🌈',color:'#bdadee',palette:['#594eae','#d6fff1'],shape:'fork',
    description:'ひかりが ひろがる、おおきな ふで。ならんだ てきに つよい。',detail:'＋2ぴき / いりょく −20%',range:0,damage:.80,count:2},
].map(Object.freeze));
const weaponRewards=new Map(WRITING_WEAPONS.map(w=>[w.level,Object.freeze({...w,kind:'weapon',rarity:w.level>=6?'スーパーレア':'レア'})]));
const boost=(id,name,icon,color)=>Object.freeze({kind:'boost',id,name,icon,color,rarity:'レア',detail:'きょうか ＋1（まんたん なら ジェム ＋6）'});
export const WRITING_FURNITURE=Object.freeze([
  {level:11,id:'training-ink-desk',name:'すみいろの ぶんづくえ',color:'#ad98d3',icon:'🖋️',zone:'room',shape:'table'},
  {level:13,id:'training-petal-fountain',name:'はなびらの ふんすい',color:'#e6a3ca',icon:'🌸',zone:'garden',shape:'pond'},
  {level:15,id:'training-aurora-hourglass',name:'オーロラの すなどけい',color:'#8bd3c0',icon:'⌛',zone:'room',shape:'clock'},
].map(w=>Object.freeze({...w,category:'furniture',currency:'coins',price:null,rewardOnly:true,kind:'furniture',rarity:'スーパーレア',
  description:'かきとり くんれんの ごほうび',detail:w.zone==='garden'?'おにわに おける':'おへやに かざれる',
  image:new URL('./assets/home/furniture/'+w.id+'.svg',import.meta.url).href})));
const furnitureRewards=new Map(WRITING_FURNITURE.map(w=>[w.level,w]));
const upgrades=new Map([[3,boost('fuel','まほうの すいとう','💧','#8ed4f2')],[5,boost('heart','げんきの おまもり','♥','#f6a2b8')],
  [7,boost('speed','かぜの リボン','🎀','#83d6c4')],[8,boost('power','ちからの ほし','★','#f6cd72')]]);

// One receipt per rank (up to the supported profile cap), written in the
// same save as the level-up and its reward. Never pay out twice on reload.
const LEVEL_MAX=10000;
export const cleanWritingRewards=value=>[...new Set(Array.isArray(value)?value.filter(n=>Number.isInteger(n)&&n>=2&&n<=LEVEL_MAX):[])].sort((a,b)=>a-b);
export function writingReward(level){
  if(!Number.isInteger(level)||level<2||level>LEVEL_MAX)return null;
  const fixed=weaponRewards.get(level)??upgrades.get(level)??furnitureRewards.get(level);if(fixed)return fixed;
  const amount=Math.min(45,10+level);
  return {name:level%2?'つきの ジェムぶくろ':'ほしの ジェムぶくろ',icon:level%2?'🌙':'💎',color:'#b8a9ed',
    kind:'gems',amount,rarity:'スーパーレア',detail:'ジェム ＋'+amount};
}
export function grantWritingReward(profile,level){
  const reward=writingReward(level);
  if(!reward||!Array.isArray(profile?.shop?.owned)||!profile.shop.levels)return null;
  const claimed=cleanWritingRewards(profile.writingRewardLevels);
  if(claimed.includes(level))return reward;
  const {shop}=profile;
  const addGems=n=>{shop.gems=Math.min(1000000,(shop.gems??0)+n);};
  if(reward.kind==='weapon'||reward.kind==='furniture'){
    if(!shop.owned.includes(reward.id))shop.owned.push(reward.id);
  }else if(reward.kind==='boost'){
    const lv=shop.levels[reward.id]??0;
    if(lv<3)shop.levels[reward.id]=lv+1;
    else addGems(6);
  }else addGems(reward.amount);
  profile.writingRewardLevels=cleanWritingRewards([...claimed,level]);
  return reward;
}
