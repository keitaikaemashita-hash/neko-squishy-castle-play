import { FURNITURE,furnitureById,furniturePicture } from './furniture.js?v=27';
import { claimHomeGift, HOME_GIFT_LIMIT, HOME_GRID, homeSoldiers, setFurniture } from './home-state.js?v=27';
import { equipShopItem,SHOP_ITEMS } from './shop.js?v=27';
import { drawSpecimen } from './squish-art.js?v=27';

const el=id=>document.getElementById(id);
const slotPoint=i=>({x:11+(i%6)*15.6,y:49+Math.floor(i/6)*17});
const limits=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const statusFaces=['おさんぽ、きもちいいね。','もちおう、きょうも あそぼう！','おにわの におい、すきなんだ。','おしろ、おつかれさま！ ここでは のんびりしてね。'];
const sky=`<svg class="home-scenery" aria-hidden="true" viewBox="0 0 720 360" preserveAspectRatio="none">
 <defs><linearGradient id="yard-sky" x2="0" y2="1"><stop stop-color="#98dcee"/><stop offset="1" stop-color="#e0f7e8"/></linearGradient><linearGradient id="yard-lawn" x2="0" y2="1"><stop stop-color="#b8db8b"/><stop offset="1" stop-color="#80b788"/></linearGradient><pattern id="yard-leaf" patternUnits="userSpaceOnUse" width="61" height="49"><path d="M15 27l-4-4m4 4 3-8m31 15 5-6" stroke="#4d8c59" stroke-width="2" opacity=".25"/></pattern></defs>
 <path fill="url(#yard-sky)" d="M0 0h720v360H0z"/><circle cx="585" cy="44" r="24" fill="#fff1aa"/><path d="M55 61q4-20 25-17 6-21 27-12 18 4 16 19 21-3 27 10Z" fill="#fff9e5"/>
 <path d="M0 111q161-97 310-6 94-75 228-8 83-68 182-11v87H0Z" fill="#a5c997"/><path d="M0 142q228-73 430-12 159-37 290-16v246H0z" fill="url(#yard-lawn)"/><path d="M0 142q228-73 430-12 159-37 290-16v246H0z" fill="url(#yard-leaf)"/>
 <path d="M-20 268Q142 200 306 259T755 240" stroke="#83a87a" stroke-width="49" fill="none"/><path d="M-20 263Q142 195 306 254T755 235" stroke="#f0d6a9" stroke-width="43" fill="none"/><path d="M-20 263Q142 195 306 254T755 235" stroke="#fff1d2" stroke-width="2" stroke-dasharray="3 12" fill="none"/>
 <path d="M0 137h720m-720 16h720" stroke="#f4dfb1" stroke-width="6"/><path d="M35 130v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30m48-30v30" stroke="#fff1c4" stroke-width="6"/>
 <g fill="#ffe6a5"><circle cx="44" cy="316" r="4"/><circle cx="59" cy="323" r="6"/><circle cx="665" cy="317" r="6"/><circle cx="688" cy="311" r="4"/><circle cx="521" cy="172" r="5"/></g></svg>`;
const room=`<svg class="home-scenery" aria-hidden="true" viewBox="0 0 720 360" preserveAspectRatio="none">
 <defs><pattern id="room-paper" patternUnits="userSpaceOnUse" width="28" height="28"><path d="M0 0h28v28H0Z" fill="#f8dcd4"/><circle cx="14" cy="14" r="1.8" fill="#e7b6b1"/></pattern><pattern id="room-floor" patternUnits="userSpaceOnUse" width="130" height="36"><path d="M0 0h130v36H0Z" fill="#edc896"/><path d="M0 0h130M0 18h130M58 0v18m42 0v18" stroke="#d2a97e" stroke-width="1"/><path d="M15 11q18 3 32 0m29 14q11-2 17 0" stroke="#dfb489" fill="none"/></pattern></defs>
 <path fill="url(#room-paper)" d="M0 0h720v163H0Z"/><path d="M0 159h720v201H0Z" fill="url(#room-floor)"/><path d="M0 148h720v13H0Z" fill="#c48e6e"/><path d="M0 149h720" stroke="#ffe6b8" stroke-width="4"/>
 <path d="M288 128V62q0-40 70-40t70 40v66Z" fill="#8f624e"/><path d="M296 119V64q0-33 62-33t62 33v55Z" fill="#a9e2e8"/><path d="M296 97q25-30 63 4 40-38 61 5v13H296Z" fill="#9ac484"/><path d="M358 32v88m-62-42h124" stroke="#fff1cd" stroke-width="7"/><path d="M296 37q-5 61-20 76 15 8 39 2-15-37-19-78m124 0q5 61 20 76-15 8-39 2 15-37 19-78" fill="#c68abd"/>
 <path d="M283 125h149v10H283Z" fill="#fff1d3"/><rect x="64" y="41" width="69" height="70" rx="11" fill="#bc8d6d"/><rect x="70" y="47" width="57" height="58" rx="8" fill="#ffedce"/><path d="M90 68q-7-10-14 1-4 6 4 17 17 17 29-1 8-11 1-18-7-7-15 1Z" fill="#e7a3a7"/><g fill="#fff4cc"><path d="m597 50 6 14 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2Z"/><circle cx="628" cy="98" r="7"/></g></svg>`;
export function homeRoom({profile,openPanel,heading,button,on,save,goBack,shop,preview,cue,lessMotion,playToy}){
 let zone='room',mode='walk',chosen=null,back='title',district=0;
 let hero={x:48,y:82},target={...hero},message='';
 const owned=()=>FURNITURE.filter(item=>profile.shop.owned.includes(item.id));
 const paint=(node,x,y)=>{node.style.left=x+'%';node.style.top=y+'%';node.style.zIndex=Math.round(y);};
 function enter(from='title'){
  back=from;zone='room';mode='walk';chosen=null;message='';hero={x:48,y:82};target={...hero};display();
 }
 function update(change){
  const prior={home:structuredClone(profile.home),shop:structuredClone(profile.shop),treasure:structuredClone(profile.treasure)};
  const ok=change();if(!ok)return null;
  if(save()!==false)return ok;
  Object.assign(profile,prior);return null;
 }
 function switchZone(next){
  zone=next;mode='walk';chosen=null;message='';hero={x:48,y:82};target={...hero};display();
 }
 function display(){
  const gardening=zone==='garden',placing=mode==='place',wards=mode==='wardrobe';
  const guests=homeSoldiers(profile),parts=owned();
  const showGuests=guests.slice(district*6,district*6+6);
  const left=HOME_GIFT_LIMIT-profile.home.giftsUsed;
  const chosenItem=furnitureById.get(chosen);
  const outfit=SHOP_ITEMS.find(item=>item.id===profile.shop.equipped.outfit);
  const furnitureMarkup=Object.entries(profile.home.furniture).filter(([id])=>furnitureById.get(id)?.zone===zone).map(([id,i])=>{
   const it=furnitureById.get(id),{x,y}=slotPoint(i);
   return `<button type="button" class="home-prop" data-move="${it.id}" style="left:${x}%;top:${y}%;z-index:${it.shape==='rug'||it.shape==='stone'?40:y}" aria-label="${it.name}を うごかす">${furniturePicture(it)}</button>`;
  }).join('');
  const props=parts.map(item=>`<button type="button" class="home-choice" data-furniture="${item.id}" aria-pressed="${chosen===item.id}">${furniturePicture(item)}<strong>${item.name}</strong><small>${item.zone==='garden'?'おにわ':'おへや'}${profile.home.furniture[item.id]!==undefined?' ・ おいている':''}</small></button>`).join('');
  const clothes=SHOP_ITEMS.filter(item=>item.category==='outfit'&&profile.shop.owned.includes(item.id)).map(item=>
   `<button type="button" class="home-choice" data-wear="${item.id}" aria-pressed="${outfit.id===item.id}"><canvas width="144" height="97" aria-hidden="true"></canvas><strong>${item.name}</strong></button>`).join('');
  const dots=placing&&chosen?Array.from({length:HOME_GRID},(_,i)=>{
   const {x,y}=slotPoint(i),filled=Object.keys(profile.home.furniture).some(id=>id!==chosen&&furnitureById.get(id)?.zone===zone&&profile.home.furniture[id]===i);
   return `<button type="button" class="home-slot" data-slot="${i}" style="left:${x}%;top:${y}%" aria-label="${Math.floor(i/6)+1}だんめ ${i%6+1}ばん" ${filled?'disabled':''}>${filled?'':'＋'}</button>`;
  }).join(''):'';
  openPanel('home',`<div class="home-shell">${heading('もちおうの おうち')}<p class="home-sub">${gardening?'そよかぜの おにわ':'おかえり、もちおう！'}<span>🎁 ${left?'プレゼント 1こ':'つぎの ステージクリアで おかわり'}</span></p>
  <nav class="home-tabs" aria-label="おうちの ばしょ"><button id="home-room" aria-pressed="${!gardening}">🏠 おへや</button><button id="home-garden" aria-pressed="${gardening}">🌿 おさんぽ</button></nav>
  <div class="home-scene${placing?' decorating':''}" id="home-scene" tabindex="0" aria-label="ゆかを タップすると あるけます。やじるしキーでも うごきます。">
    ${gardening?sky:room}<img class="home-backdrop" src="./assets/home/${gardening?'garden':'room'}.webp" alt="" aria-hidden="true" decoding="async">
    ${furnitureMarkup}
    <div class="home-cat" id="home-hero" aria-hidden="true"><canvas width="180" height="124"></canvas><b>もちおう</b></div>
    ${showGuests.map((guest,i)=>`<button type="button" class="home-cat guest" data-guest="${i}" ${placing?'disabled':''} aria-label="${guest.name}と はなす"><canvas width="156" height="113" aria-hidden="true"></canvas>${i===0&&left?'<span class="home-gift-icon" aria-hidden="true">🎁</span>':''}<b>${guest.name}</b></button>`).join('')}${dots}
  </div>
  <p class="home-feedback" id="home-feedback" role="status">${message||(placing?(chosenItem?chosenItem.name+'：＋を タップ':'おきたい かぐを えらぼう'):wards?'きたい ふくを タップ':guests.length?'ゆかを タップで あるく。へいしを タップで おはなし。':'ゆかを タップで あるく。なかまに なった へいしは ここに くるよ。')}</p>
  <div class="home-actions"><button type="button" id="home-layout" aria-pressed="${placing}">🪑 かぐを おく</button><button type="button" id="home-wear" aria-pressed="${wards}">👕 きがえる</button><button type="button" id="home-shop">🛍 おみせ</button>${guests.length>6?'<button type="button" id="home-next-guests">🐾 つぎの なかま</button>':''}</div>
  ${placing?parts.length?'<div class="home-choices" aria-label="もっている かぐ">'+props+'</div>'+(chosen&&profile.home.furniture[chosen]!==undefined?button('home-store','この かぐを しまう'):''):'<p class="home-empty">まだ かぐが ないよ。おみせの「かぐ」を みてみよう。</p>':''}
  ${wards?'<div class="home-choices" aria-label="もっている ふく">'+clothes+'</div>':''}
  ${button('home-back',back==='reward'?'クリアの けっかに もどる':'タイトルに もどる')}</div>`);
  const scene=el('home-scene'),mochi=el('home-hero');
  preview(mochi.querySelector('canvas'),outfit);
  const npc=[...scene.querySelectorAll('[data-guest]')];
  for(const [i,node] of npc.entries())preview(node.querySelector('canvas'),showGuests[i].item);
  const say=text=>{message=text;el('home-feedback').textContent=text;};
  const place=(id,i)=>{
    if(update(()=>setFurniture(profile,id,i))){cue('bank',.68,.20);message=i===null?'かぐを しまったよ。':furnitureById.get(id).name+'を おいたよ！';chosen=null;display();}
    else say('ここには おけなかったよ。あいている ばしょを えらぼう。');
  };
  const select=id=>{chosen=id;mode='place';zone=furnitureById.get(id).zone;message='';cue('step',.52,.1);display();};
  on('home-room',()=>switchZone('room'));on('home-garden',()=>switchZone('garden'));
  on('home-layout',()=>{mode=placing?'walk':'place';chosen=null;message='';display();});
  on('home-wear',()=>{mode=wards?'walk':'wardrobe';chosen=null;message='';display();});
  on('home-shop',()=>shop(wards?'outfit':'furniture',display));
  on('home-back',()=>goBack(back));
  if(el('home-next-guests'))on('home-next-guests',()=>{district=(district+1)%Math.ceil(guests.length/6);display();});
  if(el('home-store'))on('home-store',()=>place(chosen,null));
  scene.addEventListener('click',e=>{
    if(e.target.closest('button')||placing)return;
    const r=scene.getBoundingClientRect();
    target={x:limits((e.clientX-r.left)/r.width*100,8,92),y:limits((e.clientY-r.top)/r.height*100,45,90)};
    cue('step',.57,.12);
  });
  scene.addEventListener('keydown',e=>{
    if(e.target!==scene||placing)return;
    const d={ArrowUp:[0,-9],ArrowDown:[0,9],ArrowLeft:[-9,0],ArrowRight:[9,0]}[e.key];
    if(!d)return;e.preventDefault();target={x:limits(target.x+d[0],8,92),y:limits(target.y+d[1],45,90)};
  });
  for(const node of document.querySelectorAll('[data-move],[data-furniture]'))node.onclick=()=>select(node.dataset.move??node.dataset.furniture);
  for(const node of scene.querySelectorAll('[data-slot]'))node.onclick=()=>place(chosen,Number(node.dataset.slot));
  for(const node of document.querySelectorAll('[data-wear]')){
   preview(node.querySelector('canvas'),SHOP_ITEMS.find(item=>item.id===node.dataset.wear));
   node.onclick=()=>{if(update(()=>equipShopItem(profile,node.dataset.wear))){message='きがえたよ！';cue('shop-buy',.8);display();}else say('きがえを セーブできなかったよ。');};
  }
  for(const [i,node] of npc.entries()) node.onclick=()=>talk(showGuests[i],i);
  const soft=lessMotion();
  let last;
  function walk(now){
   if(!scene.isConnected)return;
   const dt=last?Math.min(.04,(now-last)/1000):0;
   last=now;
   const travel=Math.hypot(target.x-hero.x,target.y-hero.y), step=soft?travel:dt*36;
   if(travel>.05){hero.x+=(target.x-hero.x)*Math.min(1,step/travel);hero.y+=(target.y-hero.y)*Math.min(1,step/travel);}
   paint(mochi,hero.x,hero.y);
   mochi.classList.toggle('walking',!soft&&travel>.5);
   for(const [i,node] of npc.entries()){
    const k=now*.00057+i*1.5, centerX=15+(i%3)*34, centerY=i<3?57:76;
    paint(node,soft||placing?centerX:centerX+Math.cos(k)*6,soft||placing?centerY:centerY+Math.sin(k*.91)*4);
   }
   if(!soft||travel>.05)requestAnimationFrame(walk);
  }
  // In reduced motion the single pending frame is enough for a tap or key.
  if(soft){
   scene.addEventListener('click',()=>{hero={...target};paint(mochi,hero.x,hero.y);});
   scene.addEventListener('keydown',()=>{hero={...target};paint(mochi,hero.x,hero.y);});
  }
  requestAnimationFrame(walk);
 }
 function talk(guest,i){
  const left=HOME_GIFT_LIMIT-profile.home.giftsUsed;
  openPanel('home-talk',heading(guest.name,statusFaces[(i+profile.home.clears)%statusFaces.length])+
   '<div class="home-chat"><canvas id="home-chat-cat" width="224" height="156" aria-hidden="true"></canvas><p>'+ (left?'もちおうに スクイーズを ひとつ よういしたよ。':'つぎの ステージを クリアしたら、また プレゼント するね。') +'</p></div>'+
   (left?button('home-take','🎁 プレゼントを もらう',true):'')+button('home-talk-back','おうちに もどる'));
  preview(el('home-chat-cat'),guest.item);
  on('home-talk-back',display);
  if(left)on('home-take',()=>{
   const figure=update(()=>claimHomeGift(profile,guest.id));
   if(!figure){message='いまは プレゼントを うけとれないよ。';display();return;}
   cue('loot-paid');
   openPanel('home-gift',heading('プレゼント ゲット！',figure.name+'を もらったよ。')+
      '<div class="home-chat home-gift-art"><canvas width="300" height="220" id="home-gift-toy" aria-hidden="true"></canvas></div>'+
      button('home-try-gift','ぷにぷに する',true)+button('home-gift-back','おうちに もどる'));
   drawSpecimen(el('home-gift-toy'),figure,{tiny:true});
   on('home-try-gift',()=>playToy(figure,display));
   on('home-gift-back',display);
  });
 }
 return {enter};
}
