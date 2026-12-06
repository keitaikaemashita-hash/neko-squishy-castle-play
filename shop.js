import { WRITING_WEAPONS } from './writing-rewards.js?v=33';
import { FURNITURE } from './furniture.js?v=33';
// This shop uses only the same local treasure wallet as ordinary toy draws.
export const GEM_EXCHANGE = Object.freeze({coins:30,gems:6});
export const SHOP_LEVEL_CAP = 3;
export const SHOP_BOOST_STATS = Object.freeze({heart:5,speed:.03,power:.6});
const WALLET_CAP=1000000;
const BOOSTS=['heart','speed','power','fuel'];
const FREE={outfit:'classic',weapon:'claw'};
const EQUIPPED={...FREE,companion:null,defender:null};
const outf=(id,name,description,color,icon,currency,price)=>({id,category:'outfit',name,description,color,icon,currency,price});
const weapon=(id,name,description,color,icon,currency,price,detail)=>({id,category:'weapon',name,description,color,icon,currency,price,detail});
const SOLDIER_ROWS=[
  ['comp-leaf','はっぱの オトモ','#7add9b','🍃','coins',28,182,4,2],
  ['comp-spark','ひばなの オトモ','#faca63','⚡','coins',32,219,4.5,1],
  ['comp-snow','こゆきの オトモ','#ace9fa','❄','gems',6,204,3.5,2],
  ['comp-wind','つむじの オトモ','#8be2cf','🌀','coins',36,235,4,1],
  ['comp-honey','はちみつの オトモ','#ffca70','🍯','gems',8,164,6,1],
  ['comp-bell','すずの オトモ','#ffe096','🔔','coins',39,193,4.4,1],
  ['comp-luna','つきよの オトモ','#ab98f2','🌙','gems',10,222,3.3,2],
  ['comp-stone','こいしの オトモ','#b6b3bd','◆','coins',42,148,6.8,1],
  ['comp-cloud','わたぐもの オトモ','#edf0ff','☁','gems',8,174,4.4,2],
  ['comp-flare','ほのおの オトモ','#ff9475','🔥','gems',12,155,4.8,2],
  ['def-oak','どんぐりの まもり兵','#dcaf78','🌰','coins',28,174,4,1],
  ['def-iron','てつの まもり兵','#a9b9c9','🛡','coins',32,143,6.5,1],
  ['def-frost','こおりの まもり兵','#a3ddff','❄','gems',6,210,3.8,1],
  ['def-bee','みつばちの まもり兵','#ffe081','🐝','coins',36,155,3.6,2],
  ['def-flame','ひのこの まもり兵','#f99974','🔥','gems',8,170,5.2,1],
  ['def-star','ほしの まもり兵','#f9db80','⭐','gems',10,193,3.5,2],
  ['def-moss','こけむす まもり兵','#9ac984','🌿','coins',39,180,3.1,2],
  ['def-coral','さんごの まもり兵','#ffacb3','🪸','gems',8,223,4.3,1],
  ['def-moon','つきの まもり兵','#bcb9fd','🌙','coins',42,158,4,2],
  ['def-thunder','いなずまの まもり兵','#f7c578','⚡','gems',12,200,5.6,1],
];
const BASE_ITEMS=[
  {id:'classic',category:'outfit',name:'いつもの ねこ',description:'いつもの すがた。',color:'#ffc477',icon:'🐱',currency:'coins',price:0},
  {id:'mint',category:'outfit',name:'ミントねこ',description:'おおきな はっぱの ぼうし。マントにも はっぱ！',color:'#7ce6bd',icon:'🍃',currency:'coins',price:24},
  {id:'rose',category:'outfit',name:'さくらねこ',description:'さくらの はなかんむりと はなびらの マント。',color:'#ff99be',icon:'🌸',currency:'gems',price:6},
  {id:'night',category:'outfit',name:'よぞらねこ',description:'ほしが ついた とんがりぼうし。',color:'#9899ed',icon:'🌙',currency:'gems',price:12},
  outf('peach','ももねこ','はっぱが のった ももの ぼうし。','#ffab96','🍑','coins',29),
  outf('sky','そらねこ','しろい くもの そらいろキャップ。','#87c9f5','☁','coins',32),
  outf('lemon','レモンねこ','まんなかに レモンの わぎり！','#ffe46e','🍋','gems',6),
  outf('cocoa','ココアねこ','クリームの コックぼうと チョコの ボタン。','#bb8a75','🍫','coins',35),
  outf('cloud','わたぐもねこ','ふわふわ わたぐもの ぼうし。マントに しずく。','#e8e7f8','☁','gems',9),
  outf('berry','ベリーねこ','おおきな ピンクリボンに ベリーの かざり。','#d988ca','🫐','gems',11),
  {...outf('ink-samurai','よるの サムライ','こんいろの はおりに、ぎんの かざり。','#697ca8','🌙','coins',34), costume:true},
  {...outf('berry-dress','いちごの ドレス','いちごの ぼうしと、ひらひらの ドレス。','#f981a4','🍓','coins',38), costume:true},
  {...outf('gold-knight','きんの よろい','ぴかぴかの よろい。もちおうは にっこり。','#f8bf58','🛡️','gems',10), costume:true},
  {...outf('moon-mage','つきの まほうつかい','みかづきの ぼうしと むらさきの ローブ。','#a186e3','🔮','gems',8), costume:true},
  {...outf('mint-hoodie','ミント パーカー','ポケットつきの、らくちんな パーカー。','#6acfc0','🧢','coins',30), costume:true},
  {...outf('takoyaki','たこやき もちおう','もちおうが まんまるの たこやきに！','#e5a160','🐙','coins',42), costume:true},
  {id:'claw',category:'weapon',name:'ねこの つめ',description:'はんい・つよさの バランスが いい。',color:'#ffc477',icon:'🐾',currency:'coins',price:0},
  {id:'wide',category:'weapon',name:'おおきな つめ',description:'いちどに もう1ぴき。1ぱつは すこし よわい。',color:'#f6a96e',icon:'🌀',currency:'coins',price:28,detail:'+1ぴき / いりょく −10%'},
  {id:'focus',category:'weapon',name:'ながい つめ',description:'はなれた てきも ひっかける。1ぱつは すこし よわい。',color:'#92dbe9',icon:'✨',currency:'gems',price:8,detail:'はんい ＋34 / いりょく −8%'},
  {id:'heavy',category:'weapon',name:'おもい つめ',description:'ちかくの かたい てきに つよい。',color:'#f59487',icon:'💥',currency:'gems',price:10,detail:'いりょく ＋24% / はんい −22'},
  weapon('quick','こつぶの つめ','ぐっと ちかづくほど つよい。','#fde58e','⚡','coins',32,'いりょく ＋12% / はんい −10'),
  weapon('hook','かぎの つめ','とおくから ひっかける。','#e9a5cf','↪','gems',9,'はんい ＋49 / いりょく −17%'),
  weapon('fork','ふたまたの つめ','まえに ならんだ てきに つよい。','#b5e7d5','🔱','coins',36,'＋1ぴき / いりょく −5% / はんい −16'),
  weapon('broad','おおなみの つめ','ひろく うすく こうげきする。','#98b8f2','🌊','gems',11,'＋1ぴき / はんい ＋24 / いりょく −19%'),
  weapon('guard','がんじょうな つめ','すこし とおくに するどい いちげき。','#c7c8eb','🛡','coins',42,'はんい ＋12 / いりょく ＋5% / −1ぴき'),
  weapon('lucky','ほしの つめ','すこし とおくまで とどく つめ。','#ffe297','⭐','gems',7,'はんい ＋19 / いりょく −3%'),
  ...SOLDIER_ROWS.map(([id,name,color,icon,currency,price,range,damage,targets])=>({
    id,name,color,icon,currency,price,category:id.startsWith('comp-')?'companion':'defender',
    description:id.startsWith('comp-')?'ねこの うしろを ついていくよ。':'おしろの そばで たたかうよ。',
    detail:'はんい '+range+' / いりょく '+damage+' / '+(targets===1?'1ぴき':'2ひき')+' まで',
  })),
  {id:'fuel',category:'boost',name:'まほうの すいとう',description:'まほうゲージが ゆっくり へる。',color:'#8bdeff',icon:'💧',currency:'coins',price:24,prices:[24,42,62],detail:'1だんかい：まほうの へりかた −6.5%'},
  {id:'heart',category:'boost',name:'たいりょく',description:'ねこの ハートが ふえる。',color:'#ff8aa0',icon:'♥',currency:'coins',price:26,prices:[26,44,66],detail:'1だんかい：たいりょく ＋5'},
  {id:'speed',category:'boost',name:'すばやさ',description:'いつもより すこし はやく はしれる。',color:'#8eeee5',icon:'⚡',currency:'coins',price:30,prices:[30,49,72],detail:'1だんかい：いどう ＋3%'},
  {id:'power',category:'boost',name:'こうげき',description:'ひっかきが すこし つよくなる。',color:'#ffc46e',icon:'⭐',currency:'gems',price:6,prices:[6,10,14],detail:'1だんかい：こうげき ＋0.6'},
];
export const SHOP_ITEMS=Object.freeze([...BASE_ITEMS,...FURNITURE,...WRITING_WEAPONS.map(w=>({...w,category:'weapon',currency:'coins',price:0,rewardOnly:true}))].map(item=>Object.freeze({...item,...(item.prices?{prices:Object.freeze(item.prices)}:{})})));
const byId=new Map(SHOP_ITEMS.map(item=>[item.id,item]));
export const SHOP_WEAPONS=Object.freeze({
  claw:Object.freeze({range:0,damage:1,count:0}),
  wide:Object.freeze({range:0,damage:.90,count:1}),
  focus:Object.freeze({range:34,damage:.92,count:0}),
  heavy:Object.freeze({range:-22,damage:1.24,count:0}),
  quick:Object.freeze({range:-10,damage:1.12,count:0}),
  hook:Object.freeze({range:49,damage:.83,count:0}),
  fork:Object.freeze({range:-16,damage:.95,count:1}),
  broad:Object.freeze({range:24,damage:.81,count:1}),
  guard:Object.freeze({range:12,damage:1.05,count:-1}),
  lucky:Object.freeze({range:19,damage:.97,count:0}),
  ...Object.fromEntries(WRITING_WEAPONS.map(({id,range,damage,count})=>[id,Object.freeze({range,damage,count})])),
});
export const SHOP_SOLDIERS=Object.freeze(Object.fromEntries(SOLDIER_ROWS.map(
  ([id,,,,,,range,damage,targets])=>[id,Object.freeze({range,damage,targets,color:byId.get(id).color})],
)));
export const shopRoleId=(run,role)=>{
  if(role!=='companion'&&role!=='defender')return null;
  const item=byId.get(run?.shopKit?.[role]);
  return item?.category===role?item.id:null;
};
export const defaultShopKit=()=>({...EQUIPPED,heart:0,speed:0,power:0,fuel:0});
export const shopState=()=>({gems:0,owned:Object.values(FREE),equipped:{...EQUIPPED},levels:{heart:0,speed:0,power:0,fuel:0}});
const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const itemFrom=item=>byId.get(typeof item==='string'?item:item?.id);
export function cleanShop(value){
  const shop=shopState();
  if(int(value?.gems,0,WALLET_CAP))shop.gems=value.gems;
  if(Array.isArray(value?.owned)){
    const claimed=new Set(value.owned);
    for(const item of SHOP_ITEMS)if((item.price>0||item.rewardOnly)&&item.category!=='boost'&&claimed.has(item.id))shop.owned.push(item.id);
  }
  for(const category of Object.keys(EQUIPPED)){
    const item=byId.get(value?.equipped?.[category]);
    if(item?.category===category&&shop.owned.includes(item.id))shop.equipped[category]=item.id;
  }
  for(const key of BOOSTS)if(int(value?.levels?.[key],0,SHOP_LEVEL_CAP))shop.levels[key]=value.levels[key];
  return shop;
}
export function shopPrice(profile,item){
  const row=itemFrom(item);
  if(!row||row.rewardOnly)return null;
  if(row.category!=='boost')return row.price;
  const level=profile?.shop?.levels?.[row.id]??0;
  return int(level,0,SHOP_LEVEL_CAP-1)?row.prices[level]:null;
}
export function buyShopItem(profile,id){
  if(!profile)return false;
  const item=byId.get(id), s=cleanShop(profile.shop);
  if(!item||(item.category!=='boost'&&s.owned.includes(id)))return false;
  const price=shopPrice({shop:s},item);
  const wallet=item.currency==='gems'?s.gems:profile.treasure?.coins;
  if(price===null||!int(wallet,price,WALLET_CAP))return false;
  if(item.currency==='gems')s.gems-=price;
  else profile.treasure.coins-=price;
  if(item.category==='boost')s.levels[id]++;
  else s.owned.push(id);
  profile.shop=s;
  applyShopKit(profile,profile.run);
  return true;
}
export function equipShopItem(profile,id){
  if(!profile)return false;
  const item=byId.get(id), s=cleanShop(profile.shop);
  if(!item||!(item.category in EQUIPPED)||!s.owned.includes(id))return false;
  s.equipped[item.category]=item.id;
  profile.shop=s;
  applyShopKit(profile,profile.run);
  return true;
}
export function unequipShopRole(profile,role){
  if(!profile||!['companion','defender'].includes(role))return false;
  const s=cleanShop(profile.shop);
  if(!s.equipped[role])return false;
  s.equipped[role]=null;
  profile.shop=s;
  applyShopKit(profile,profile.run);
  return true;
}
export function exchangeShopGems(profile,units=1){
  if(!profile||!int(units,1,2))return false;
  const s=cleanShop(profile.shop), price=GEM_EXCHANGE.coins*units, grant=GEM_EXCHANGE.gems*units;
  if(!int(profile.treasure?.coins,price,WALLET_CAP)||s.gems+grant>WALLET_CAP)return false;
  profile.treasure.coins-=price;
  s.gems+=grant;
  profile.shop=s;
  return true;
}
export function applyShopKit(profile,run,adjustHp=true){
  if(!run)return null;
  const shop=cleanShop(profile?.shop);
  const oldHeart=int(run.shopKit?.heart,0,SHOP_LEVEL_CAP)?run.shopKit.heart:0;
  const kit={...shop.equipped,...shop.levels};
  run.shopKit=kit;
  if(adjustHp&&Number.isFinite(run.heroHp)&&kit.heart!==oldHeart){
    // Adding exactly the max-HP delta preserves damage already taken.
    run.heroHp=Math.max(0,run.heroHp+(kit.heart-oldHeart)*SHOP_BOOST_STATS.heart);
  }
  return kit;
}
