import { furnitureById } from './furniture.js?v=33';
import { SHOP_ITEMS } from './shop.js?v=33';
import { toys } from './worlds.js?v=33';
import { giftNormalSpecimen, grantSpecimen, keepsake, rarities, variantSpecimens } from './treasure.js?v=33';

export const HOME_GIFT_LIMIT = 1;
export const HOME_GRID = 18;
export const homeState=()=>({furniture:{},guards:0,escorts:0,giftsUsed:0,gardenPicked:false,clears:0});
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export function cleanHome(value,owned=[]){
 const result=homeState(), slots=new Set();
 for(const [id,slot] of Object.entries(value?.furniture??{})){
  const item=furnitureById.get(id), key=item?.zone+':'+slot;
  if(item&&owned.includes(id)&&int(slot,0,HOME_GRID-1)&&!slots.has(key)){
   result.furniture[id]=slot; slots.add(key);
  }
 }
 for(const [key,max] of [['guards',4],['escorts',4],['giftsUsed',HOME_GIFT_LIMIT],['clears',1000000]])if(int(value?.[key],0,max))result[key]=value[key];
 result.gardenPicked=value?.gardenPicked===true;
 return result;
}
export function setFurniture(profile,id,slot){
 const item=furnitureById.get(id);
 if(!item||!profile.shop.owned.includes(id))return false;
 const layout=profile.home.furniture;
 if(slot===null){delete layout[id];return true;}
 if(!int(slot,0,HOME_GRID-1))return false;
 const occupant=Object.keys(layout).find(other=>other!==id&&layout[other]===slot&&furnitureById.get(other)?.zone===item.zone);
 if(occupant)return false;
 layout[id]=slot;
 return true;
}
export function rememberHomeRecruits(profile,run){
 if(!run)return;
 const home=profile.home;
 home.guards=Math.max(home.guards,Math.min(4,run.chestGuards??0));
 home.escorts=Math.max(home.escorts,Math.min(4,run.chestFollowers??0));
}
export function homeStageCleared(profile,run){
 if(run.outcome!=='finish'||run.treasurePaid>=run.wave)return false;
 profile.home.giftsUsed=0;
 profile.home.gardenPicked=false;
 profile.home.clears=Math.min(1000000,profile.home.clears+1);
 return true;
}
const recruitStyles={defender:['def-oak','def-iron','def-frost','def-bee'],companion:['comp-leaf','comp-spark','comp-snow','comp-wind']};
export function homeSoldiers(profile){
 const owned=new Set(profile.shop.owned);
 const purchased=SHOP_ITEMS.filter(item=>owned.has(item.id)&&['companion','defender'].includes(item.category));
 return [...purchased.map(item=>({id:item.id,item,name:item.name})),
  ...[['defender',profile.home.guards,'まもりへいし'],['companion',profile.home.escorts,'おともへいし']].flatMap(([role,n,name])=>
    Array.from({length:n},(_,i)=>({id:role+'-'+i,item:SHOP_ITEMS.find(item=>item.id===recruitStyles[role][i]),name:name+' '+(i+1)+'ごう'})))];
}
export function claimHomeGift(profile,soldierId){
 if(profile.home.giftsUsed>=HOME_GIFT_LIMIT)return null;
 if(!homeSoldiers(profile).some(soldier=>soldier.id===soldierId))return null;
 const figure=giftNormalSpecimen(profile,profile.home.clears);
 if(!figure)return null;
 profile.home.giftsUsed++;
 return figure;
}

export function claimGardenSpecimen(profile,rng=Math.random){
 if(profile.home.gardenPicked)return null;
 const figure=grantSpecimen(profile,rng);
 if(figure)profile.home.gardenPicked=true;
 return figure;
}
export function homeShelves(profile){
 const clear=toys.filter(toy=>profile.collection.includes(toy.id)).map(toy=>({figure:keepsake(toy),stock:1,wear:0}));
 const gacha=variantSpecimens.flatMap(figure=>{
  const item=profile.treasure.items[figure.id];
  return item?.stock>0?[{figure,stock:item.stock,wear:item.wear,rarity:rarities[figure.rarity].label}]:[];
 });
 return {clear,gacha};
}
