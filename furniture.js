import { WRITING_FURNITURE } from './writing-rewards.js?v=33';
// Each pair shares geometry but has its own finish, illustration and place in the catalogue.
const groups=[
 ['bed','room',[['berry-bed','いちごベッド','#e6809e','🍓',14],['moon-bed','おつきさまベッド','#a591de','☽',19]]],
 ['sofa','room',[['cocoa-sofa','ココアソファ','#b67862','◆',18],['mint-sofa','ミントソファ','#79c6aa','✿',22]]],
 ['table','room',[['cookie-table','クッキーの テーブル','#df9b59','●',10],['flower-table','おはなの テーブル','#e293c3','✿',14]]],
 ['rug','room',[['paw-rug','にくきゅうマット','#eea3b5','🐾',8],['spark-rug','ほしの じゅうたん','#fac878','★',12]]],
 ['shelf','room',[['story-shelf','えほんだな','#ce9865','▧',16],['treasure-shelf','たからものだな','#a38ecb','◇',22]]],
 ['lamp','room',[['mushroom-lamp','きのこランプ','#ee8a75','•',13],['starlight-lamp','ほしあかりランプ','#ffca6d','★',16]]],
 ['clock','room',[['pendulum-clock','どんぐりどけい','#c59465','◔',14],['cat-clock','ねこどけい','#9cabd8','🐾',21]]],
 ['cabinet','room',[['ribbon-cabinet','リボンの たんす','#df9db6','⋈',16],['honey-cabinet','はちみつの たんす','#dcad5f','⬡',20]]],
 ['basket','room',[['yarn-basket','けいとの かご','#a58cd2','●',8],['toy-basket','おもちゃの かご','#e88e7b','✦',11]]],
 ['bedflowers','garden',[['tulip-plot','チューリップの かだん','#f382a6','✿',12],['soda-plot','ソーダいろの かだん','#83c9e7','✿',15]]],
 ['swing','garden',[['oak-swing','こかげの ブランコ','#b17d55','🍃',20],['rainbow-swing','にじいろブランコ','#b29cde','★',25]]],
 ['bench','garden',[['sun-bench','ひなたの ベンチ','#e7ad67','☀',12],['rose-bench','ばらの ベンチ','#cf8fa8','✿',18]]],
 ['pond','garden',[['lotus-pond','はすの いけ','#82cce2','✿',19],['star-pond','ほしうつしの いけ','#9baee8','★',24]]],
 ['tree','garden',[['apple-tree','りんごの き','#7ab96f','🍎',18],['lemon-tree','レモンの き','#9dc36d','🍋',22]]],
 ['stone','garden',[['paw-stone','にくきゅうの いし','#a3a1c3','🐾',8],['moon-stone','つきの いし','#a5b5d6','☽',12]]],
 ['stool','room',[['pistachio-stool','ピスタチオの いす','#acd187','✿',12]]],
 ['birdbath','garden',[['mint-birdbath','ことりの みずば','#a9d9c7','✿',17]]],
];
const catalogue=groups.flatMap(([shape,zone,rows])=>rows.map(([id,name,color,icon,price])=>Object.freeze({
 id,name,color,icon,price,shape,zone,category:'furniture',currency:'coins',
 description:zone==='room'?'おへやに かざれるよ。':'おにわに おけるよ。',
})));
const giftRows=[
  ['puni-cushion','もちねこクッション','#df92aa','room','rug'],
  ['berry-clock','いちごの かべどけい','#e78398','room','clock'],
  ['honey-lamp','はちみつの あかり','#edb55a','room','lamp'],
  ['soda-fountain','ソーダの ふんすい','#8dd2db','garden','pond'],
  ['violet-seat','すみれの おはないす','#ad91ca','room','stool'],
  ['peach-lounge','ももの ふかふかソファ','#e99ca5','room','sofa'],
  ['cloud-swing','くもの ブランコ','#adc6e4','garden','swing'],
  ['moon-library','おつきさまの えほんだな','#9d89c8','room','shelf'],
  ['rainbow-tree','にじいろの ほしのき','#a6be8e','garden','tree'],
];
export const KUKU_FURNITURE=Object.freeze(giftRows.map(([key,name,color,zone,shape],i)=>Object.freeze({
 id:'kuku-'+key,name,color,icon:'✦',zone,shape,category:'furniture',currency:'coins',price:null,
 rewardOnly:true,table:i+1,description:(i+1)+'のだんを クリアした ごほうび',
})));
export const FURNITURE=Object.freeze([...catalogue,...KUKU_FURNITURE,...WRITING_FURNITURE]);
export const furnitureById=new Map(FURNITURE.map(item=>[item.id,item]));
export function furniturePicture(item){
 const source=new URL('./assets/home/furniture/'+item.id+(item.rewardOnly?'.svg':'.webp'),import.meta.url).href;
 return `<img class="furniture-sprite" alt="" aria-hidden="true" decoding="async" src="${source}">`;
}
