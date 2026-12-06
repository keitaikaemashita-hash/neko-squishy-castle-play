import { HOME_PIGS, PIG_VOICES, drawHomePig, pigVoiceIndex, playPigVoice } from './home-pigs.js?v=36';
import { toyFeelTier } from './feel-steps.js?v=30';
import { extraSquishSound } from './squish-sound-extra.js?v=33';
import { glitterBurst, shelfPopBurst, streakPoint, streakFragments, STREAK_GLITTER_MS } from './glitter-burst.js?v=33';
import { drawSpecimen, squishRecovery, tactileSound } from './squish-art.js?v=33';
import { canOpen, canOpenBatch, chestPool, materials, rarities, rarityProgress, glitterProgress, breakTickets, canRedeemBreakTicket, findFigure, specimens, variantSpecimens, squeeze, streakToys, popShelfToy, TREASURE_COST, PAID_BATCH_COUNT, PAID_BATCH_COST, USES } from './treasure.js?v=33';

export function toyRoom({profile,getRun,openPanel,heading,button,on,save,goBack,oldBook,askChest,redeemTicket,lessMotion,soundReady,soundOutput,soundSync,openShop,celebrateTouch}) {
  const el=id=>document.getElementById(id);
  const tag=tier=>'<span class="rarity-tag" data-rarity="'+tier+'">'+rarities[tier].label+'</span>';
  const summary=()=>{
    const {broken,odds}=rarityProgress(profile);
    const rates=Object.keys(rarities).map(tier=>'<li>'+tag(tier)+' '+(odds[tier]??0)+'%</li>').join('');
    return '<aside class="rarity-summary" aria-label="レアどの きろく"><p>どの レアども はじめから でるよ。</p>'+
      '<ul>'+rates+'</ul><p>われた かず：'+broken+'こ</p></aside>';
  };
  const glitterLabel=progress=>'この しゅるいの ラメ '+progress.total+'こ';
  const ticketLabel=tickets=>'🎟 10れんけん '+tickets.available+'まい ・ つぎまで あと '+tickets.remaining+'こ';
  const ticketMeter=(id,t)=>'<div class="streak-ticket" id="'+id+'"><strong>'+ticketLabel(t)+'</strong>'+
    '<progress max="'+t.goal+'" value="'+t.progress+'" aria-label="つぎの 10れんけんまで"></progress></div>';
  const updateTicketMeter=(node,t)=>{
    node.querySelector('strong').textContent=ticketLabel(t);
    node.querySelector('progress').value=t.progress;
  };
  const glitterCard=progress=>'<div class="family-glitter" id="family-glitter" data-tier="normal">'+
    '<span class="glitter-icon" aria-hidden="true">✦</span><div><strong id="glitter-label">'+glitterLabel(progress)+'</strong>'+
    '</div></div>';
  let chestReturn=null;
  const returnLabel=before=>before==='play'?'たたかいに もどる':before==='reward'?'ごほうびに もどる':'タイトルに もどる';
  const detail=(label,html)=>'<details class="toy-more"><summary>'+label+'</summary>'+html+'</details>';
  function chest(before,back=null,label='ごほうびに もどる') {
    chestReturn=back?{before,back,label}:null;
    returnToChest(before,null);
  }
  function chestFromGallery(before,area,tier,exitedFromChest=false,focus=null) {
    if(!exitedFromChest) chestReturn={before,area,tier};
    returnToChest(before,focus);
  }
  let chestFocus=null;
  function returnToChest(before,focus=chestFocus) {
    chestFocus=focus;
    const run=getRun(),target=focus?findFigure(profile,focus):null;
    const full=focus?!target:!chestPool(profile).length;
    const tickets=breakTickets(profile);
    const eligibleTicket=canRedeemBreakTicket(profile);
    const wallet=(name,coins,ready)=>{
      const id='open-coin';
      const batch=!focus&&canOpenBatch(profile,run,'treasure',PAID_BATCH_COUNT);
      const howMany=(cost,enabled)=>enabled?cost+'まい':full?'いれものが いっぱい':
        coins<cost?'あと '+(cost-coins)+'まい':'しまう ばしょが たりない';
      return '<section class="chest-wallet-block is-main"><div class="chest-wallet-head"><span>'+
        name+'</span><strong>'+coins+' <small>まい</small></strong></div>'+
        '<div class="row-actions chest-actions"><button type="button" class="button '+(ready?'primary':'quiet')+'" id="'+id+
        '-chest"'+(ready?'':' disabled')+'>1こ あける<small>'+howMany(TREASURE_COST,ready)+(ready?'・1もん':'')+'</small></button>'+
        (focus?'':'<button type="button" class="button quiet" id="'+id+'-batch"'+(batch?'':' disabled')+'>'+PAID_BATCH_COUNT+'こ あける<small>'+
        howMany(PAID_BATCH_COST,batch)+(batch?'・九九 1だん / 60びょう':'')+'</small></button>')+'</div></section>';
    };
    const bankWallet=wallet('たからコイン',profile.treasure.coins,canOpen(profile,run,'treasure',focus));
    const tip=full?'おうちの たなが いっぱいだよ。':'もんだいに こたえて カギを あけよう。';
    openPanel('chest','<p class="chest-shop-crumb">おみせ › たからばこ</p>'+heading(focus?'このこを さがす':'たからばこ',tip)+
      '<div class="chest-hero chest-cover'+(lessMotion()?' calm':'')+'" aria-hidden="true"><div class="chest-rays"></div><div class="chest-case"><i></i><b></b><em>✦</em></div>'+
      '<div class="chest-orbit"><b>✧</b><b>✦</b><b>✧</b><b>✦</b><b>✧</b><b>✦</b></div></div>'+
      (target?'<p class="chest-guarantee">さがす スクイーズ：'+target.name+'（'+rarities[target.rarity].label+'）</p>':'')+
      (!focus&&redeemTicket?'<section class="chest-wallet-block ticket-wallet">'+ticketMeter('chest-ticket-meter',tickets)+
       '<button type="button" class="button primary" id="use-break-ticket"'+(eligibleTicket?'':' disabled')+'>けんで 10こ あける<small>'+
       (tickets.available&&!eligibleTicket?'しまう ばしょが たりない':'コイン・もんだい なし')+'</small></button><p id="chest-ticket-note" role="status"></p></section>':'')+
      '<div class="chest-wallet-stack">'+bankWallet+'</div>'+
      '<div class="row-actions toy-back-row">'+
      button('chest-back',chestReturn?.before===before?(chestReturn.back?chestReturn.label:'おうちに もどる'):returnLabel(before))+'</div>'+
      (focus?button('all-squishies','いつもの たからばこ'):detail('レアど と でる かくりつ',summary()))+
      (openShop&&chestReturn?.label!=='おみせに もどる'?button('shop-from-chest','ほかの おかいもの'):'') );
    const returnToParent=()=>{
      const previous=chestReturn;
      if(previous?.before===before){
        chestReturn=null;
        if(previous.back)previous.back();
        else gallery(before,previous.area,previous.tier);
        return true;
      }
      return false;
    };
    if(el('use-break-ticket'))on('use-break-ticket',()=>redeemTicket(before));
    on('open-coin-chest',()=>askChest('treasure',before,1,focus));
    if(!focus)on('open-coin-batch',()=>askChest('treasure',before,PAID_BATCH_COUNT));
    if(focus)on('all-squishies',()=>returnToChest(before,null));
    if(el('shop-from-chest'))on('shop-from-chest',()=>{
      const previous=chestReturn;
      openShop(before,()=>{chestReturn=previous;returnToChest(before,focus);});
    });
    on('chest-back',()=>{if(!returnToParent())goBack(before);});
  }
  function reveal(figure,before) {
    const {name,description}=materials[figure.kind];
    openPanel('chest-reveal',
      '<div class="chest-unlock'+(lessMotion()?' calm':'')+'">'+heading(figure.name+' を みつけた！',name+'　'+description)+tag(figure.rarity??'normal')+
      '<div class="chest-hero chest-open" aria-hidden="true"><div class="chest-rays"></div><div class="chest-case"><i></i><b></b><em>✦</em></div>'+
      '<canvas id="chest-figure" width="440" height="330"></canvas></div></div>'+
      '<p class="toy-next">おうちの たなに いれたよ。</p>'+
      '<div class="row-actions">'+button('chest-back','たからばこに もどる',true)+'</div>');
    drawSpecimen(el('chest-figure'),figure,{tiny:true});
    on('chest-back',()=>returnToChest(before));
  }
  function gallery(before,area,tier,exitedFromChest=false) {
    const owned=Object.keys(profile.treasure.items).length;
    const ready=f=>profile.treasure.items[f.id]?.stock>0;
    const priority={normal:0,rare:1,super:2};
    const available=variantSpecimens.filter(ready).sort((a,b)=>priority[b.rarity]-priority[a.rarity]);
    const best=available.find(f=>f.area===area)??available[0];
    area??=best?.area??Math.min(getRun()?.area??0,profile.unlocked);
    tier??=best?.area===area?best.rarity:'normal';
    const columns=variantSpecimens.filter(f=>f.area===area&&f.rarity===tier);
    const options=Array.from({length:6},(_,a)=>specimens[a*6]).map((f,i)=>'<option value="'+i+'"'+(i===area?' selected':'')+'>'+f.place+'</option>').join('');
    const ranks=Object.values(rarities).map(r=>'<option value="'+r.key+'"'+(r.key===tier?' selected':'')+'>'+r.label+'</option>').join('');
    const tile=f=>{
      const item=profile.treasure.items[f.id], selected=ready(f), progress=glitterProgress(profile,f.baseId);
      const canFind=!selected&&Boolean(findFigure(profile,{baseId:f.baseId,tier:f.rarity}));
      const mark=selected?'のこり '+(f.uses-item.wear)+'かい'+(item.stock>1?'　＋'+(item.stock-1)+'ひき':'')
        :canFind?'また たからばこで':'まだ みつけていない';
      return (selected?'<button type="button" class="spec-card" data-specimen="'+f.id+'">':
        canFind?'<button type="button" class="spec-card empty" data-refill="'+f.id+'">':'<div class="spec-card empty">')+
        '<canvas width="200" height="166" data-spec-art="'+f.id+'" aria-hidden="true"></canvas><strong>'+((item||canFind)?f.name:'？？？')+
        '</strong><span>'+(selected?'さわる':canFind?'このこを さがす':'　')+'</span><small>'+mark+'</small>'+
        ((item||canFind)?'<small class="tile-glitter">✦ '+glitterLabel(progress)+'</small>':'')+(selected||canFind?'</button>':'</div>');
    };
    const playables=columns.filter(ready), emptyCollection=!best&&owned===0;
    const found='<div class="spec-grid rarity-grid" data-rarity="'+tier+'">'+playables.map(tile).join('')+'</div>';
    const hidden=columns.filter(f=>!ready(f));
    const unowned=hidden.length?detail('まだ さわれない てき', '<div class="spec-grid rarity-grid" data-rarity="'+tier+'">'+hidden.map(tile).join('')+'</div>'):'';
    const refill=!best&&owned?variantSpecimens.find(f=>findFigure(profile,{baseId:f.baseId,tier:f.rarity})):null;
    const action=emptyCollection?'<p class="toy-next">まず たからばこで 1ぴき みつけよう。</p>'+
      button('gallery-chest','たからばこを あける',true):refill?
      '<p class="toy-next">また おなじこを みつけられるよ。</p><button type="button" class="button primary" data-refill="'+refill.id+'">'+refill.name+' を さがす</button>':
      !playables.length&&best?'<button type="button" class="button primary" id="gallery-try" data-try="'+best.id+'">'+best.name+' を さわる</button>':'';
    openPanel('enemy-book',heading('ぷにぷにで あそぶ',best?'すきな スクイーズを えらんでね。':'')+
      action+found+
      (emptyCollection?'':'<div class="settings rarity-filters"><label>ばしょ<select id="enemy-area">'+options+'</select></label><label>レアど<select id="enemy-rarity">'+ranks+'</select></label></div>')+
      '<div class="row-actions toy-back-row">'+(!emptyCollection?button('gallery-chest','たからばこを あける'):'')+
      button('show-old-book','クリアの ごほうび')+button('gallery-back',exitedFromChest?'たからばこに もどる':returnLabel(before))+'</div>'+
      (emptyCollection?'':unowned)+
      detail('レアど と きろく','<p class="muted">みつけた てき '+owned+' / '+variantSpecimens.length+'</p>'+summary()));
    for(const preview of el('panel').querySelectorAll('[data-spec-art]')) {
      const f=variantSpecimens[Number(preview.dataset.specArt)];
      drawSpecimen(preview,f,{tiny:true,wear:profile.treasure.items[f.id]?.wear??0});
    }
    for(const node of el('panel').querySelectorAll('[data-specimen],[data-try]')) node.onclick=()=>{
      const f=variantSpecimens[Number(node.dataset.specimen??node.dataset.try)];
      room(f,before,exitedFromChest);
    };
    for(const node of el('panel').querySelectorAll('[data-refill]')) node.onclick=()=>{
      const f=variantSpecimens[Number(node.dataset.refill)];
      chestFromGallery(before,area,tier,exitedFromChest,{baseId:f.baseId,tier:f.rarity});
    };
    if(!emptyCollection){
      el('enemy-area').onchange=e=>gallery(before,Number(e.target.value),tier,exitedFromChest);
      el('enemy-rarity').onchange=e=>gallery(before,area,e.target.value,exitedFromChest);
    }
    on('show-old-book',()=>oldBook(before,area,()=>gallery(before,area,tier,exitedFromChest)));
    on('gallery-chest',()=>chestFromGallery(before,area,tier,exitedFromChest));
    on('gallery-back',()=>exitedFromChest?returnToChest(before):goBack(before));
  }
  function streak(before,back=()=>gallery(before)){
    const soft=lessMotion();
    let count=0, serial=0, burstFrame=0, paintFrame=0, bursts=[], priorPop=-1_000, combo=0;
    let lined=streakToys(profile);
    openPanel('squish-streak','<div class="streak-shell" data-own-top-nav><nav class="home-top" aria-label="もどる">'+
      button('toy-back','‹ たなに もどる')+'</nav>'+heading('れんぞくで わる')+
      '<p class="streak-instructions">ダブった こだけ、1タップで パン！</p>'+
      '<div id="streak-board" class="streak-board"><button id="streak-pop" type="button" aria-label="スクイーズを ひとつ わる">'+
      '<canvas id="streak-toy" width="520" height="340" aria-hidden="true"></canvas>'+
      '<span id="streak-label"></span></button><canvas id="streak-burst" width="520" height="340" aria-hidden="true"></canvas>'+
      '<b id="streak-word" aria-hidden="true"></b><span id="streak-combo" aria-hidden="true"></span></div>'+
      '<div class="streak-count"><span id="streak-total"></span><strong id="streak-status" role="status"></strong></div>'+
      '<div id="streak-next" class="streak-next" aria-label="つぎの スクイーズ"></div>'+
      ticketMeter('streak-ticket-meter',breakTickets(profile))+'<p id="streak-note" class="streak-note"></p></div>');
    const buttonNode=el('streak-pop'), board=el('streak-board'), glyph=el('streak-word'), canvas=el('streak-toy'), fx=el('streak-burst');
    const fxCtx=fx.getContext('2d'),chainBadge=el('streak-combo');
    let toyEnter=null,chainAnim=null;
    const next=el('streak-next'),status=el('streak-status'),note=el('streak-note');
    const refresh=(animate=false)=>{
      const figure=lined[0];
      el('streak-total').textContent='のこり '+lined.length+'こ';
      el('streak-label').textContent=figure ? figure.name+' を わる' : 'おしまい！';
      buttonNode.setAttribute('aria-label',figure?figure.name+'を ひとつ わる':'われる スクイーズは ありません');
      buttonNode.disabled=!figure;
      // Keep the whole pad in the same place even when the label or toy changes.
      if(paintFrame) cancelAnimationFrame(paintFrame);
      if(!figure)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
      else {
        const wear=profile.treasure.items[figure.id].wear;
        drawSpecimen(canvas,figure,{wear});
        if(animate&&!soft){
          toyEnter?.cancel();
          toyEnter=canvas.animate([
            {scale:'.62 .59',opacity:.34,translate:'0 9%'},
            {scale:'1.055 .96',opacity:1,translate:'0 0',offset:.63},
            {scale:'1 1',opacity:1,translate:'0 0'}
          ],{duration:190,fill:'none',easing:'cubic-bezier(.24,.65,.31,1)'});
        }
      }
      next.innerHTML=lined.slice(1,6).map((f,i)=>'<figure data-streak-next="'+f.id+'" data-rarity="'+f.rarity+'"><canvas width="144" height="107" aria-hidden="true"></canvas><figcaption>'+f.name+'</figcaption></figure>').join('');
      // Small queue artwork never delays the center button's immediate feedback.
      paintFrame=requestAnimationFrame(()=>{
        if(!next.isConnected)return;
        for(const slot of next.children)drawSpecimen(slot.querySelector('canvas'),variantSpecimens[Number(slot.dataset.streakNext)],{tiny:true});
        paintFrame=0;
      });
      updateTicketMeter(el('streak-ticket-meter'),breakTickets(profile));
      note.textContent=figure?'🔒 さいごの 1こ・ほごした こは のこるよ。':'われる ダブりが ないよ。さいごの 1こ・ほごした こは たなに のこるよ。';
    };
    function renderBursts(now){
      fxCtx.clearRect(0,0,fx.width,fx.height);
      bursts=bursts.filter(pop=>now-pop.at<STREAK_GLITTER_MS);
      for(const pop of bursts){
        const age=Math.max(0,now-pop.at)/1000;
        if(pop.image&&age<.325)streakFragments(fxCtx,pop.image,{...pop,age});
        else if(pop.image)pop.image=null;
        shelfPopBurst(fxCtx,fx.width,fx.height,pop.rarity,age,soft,pop.seed,pop);
      }
    }
    function paintBursts(now){
      if(!board.isConnected)return;
      renderBursts(now);
      if(bursts.length)burstFrame=requestAnimationFrame(paintBursts);
      else {glyph.textContent='';chainBadge.textContent='';burstFrame=0;}
    }
    function playPop(figure,chain){
      if(!profile.settings.sound||document.hidden)return;
      const audio=soundReady();
      const step=serial;
      const fire=()=>board.isConnected&&profile.settings.sound&&!document.hidden&&
        extraSquishSound(audio,figure,'streak',{power:1.15,serial:step,combo:chain,output:soundOutput?.()});
      if(audio?.state==='running')fire();
      else if(audio?.state==='suspended')void audio.resume().then(fire).catch(()=>{});
    }
    on('toy-back',back);
    on('streak-pop',e=>{
      const figure=lined[0];
      if(!figure)return;
      const item=profile.treasure.items[figure.id],prev={...item},total=profile.treasure.broken;
      const result=popShelfToy(profile,figure.id);
      if(!result){lined=streakToys(profile);refresh();return;}
      if(save()===false){
        Object.assign(item,prev);profile.treasure.broken=total;
        status.textContent='セーブできなかったので、のこしたよ。';
        return;
      }
      const now=performance.now(),rect=fx.getBoundingClientRect();
      const point=e.detail!==0?streakPoint(e.clientX,e.clientY,rect,fx.width,fx.height):{x:fx.width*.5,y:fx.height*.48};
      let image=null;
      if(!soft){
        image=document.createElement('canvas');image.width=fx.width;image.height=fx.height;
        image.getContext('2d').drawImage(canvas,0,0);
      }
      lined.shift();
      serial++;count++;
      combo=now-priorPop<=430?Math.min(12,combo+1):1;
      priorPop=now;
      bursts.push({...point,at:now,rarity:figure.rarity,tint:figure.tint,kind:figure.kind,seed:serial,combo,image});
      if(bursts.length>9)bursts.shift();
      // First snap is drawn within the click; a subsequent tap never waits for it.
      renderBursts(now+12);
      if(!burstFrame)burstFrame=requestAnimationFrame(paintBursts);
      glyph.textContent=({wax:'パキン！',hard:'カチン！',jelly:'ぷるパン！',fur:'ぱふっ！',foam:'ポフッ！'}[figure.kind])??(figure.rarity==='super'?'ぱぁん！':'パン！');
      const contain=Math.min(rect.width/fx.width,rect.height/fx.height);
      const px=(rect.width-fx.width*contain)*.5+point.x*contain,py=(rect.height-fx.height*contain)*.5+point.y*contain;
      glyph.style.left=Math.max(22,Math.min(78,px/rect.width*100))+'%';
      glyph.style.top=Math.max(5,Math.min(66,py/rect.height*100-15))+'%';
      for(const anim of glyph.getAnimations())anim.cancel();
      glyph.animate([{opacity:1,scale:soft?1:.61},{opacity:1,scale:soft?1:1.16,offset:.23},{opacity:0,scale:1}],{duration:365,fill:'both'});
      chainAnim?.cancel();
      chainBadge.textContent=combo>=2?combo+'れんぞく！':'';
      if(combo>=2)chainAnim=chainBadge.animate([{opacity:1,scale:soft?1:.85},{opacity:1,scale:1,offset:.60},{opacity:0,scale:1}],{duration:760,fill:'both'});
      playPop(figure,combo);
      status.textContent=count+'こ われた！ ラメ ＋'+count+(result.ticketEarned?' ・ 🎟 10れんけん ゲット！':'');
      refresh(true);
      if(!lined.length)el('toy-back').focus({preventScroll:true});
    });
    refresh();
  }
  function room(figure,before,exitedFromChest=false,returnToRewards=null) {
    const pig=figure.housePig===true,premium=figure.forever===true, fromHome=before==='home';
    const paintSpecimen=pig?drawHomePig:drawSpecimen;
    const item=premium?{stock:1,wear:0}:profile.treasure.items[figure.id];
    if(premium&&!pig&&!profile.collection.includes(figure.sourceId))return (returnToRewards??(()=>oldBook(before,figure.area)))();
    if(!item?.stock)return returnToRewards?returnToRewards():gallery(before,figure.area,figure.rarity??'normal',exitedFromChest);
    const mat=materials[figure.kind], tier=figure.rarity??'normal', uses=figure.uses??USES;
    const verticalOK=premium||tier!=='normal', diagonalOK=premium||tier==='super';
    const chips=['↔ よこに のばす',...(verticalOK?['↕ たてに ひっぱる']:[]),...(diagonalOK?['⤢ ななめに ねじる']:[]),...(premium?['● ながおしで じんわり']:[])].map(t=>'<li>'+t+'</li>').join('');
    openPanel('squish-room',heading(figure.name)+
      '<div class="toy-label">'+(pig?'<span class="pig-forever-label">🐽 おうちの スクイーズ</span>':premium?'':tag(tier))+'<span class="toy-material">'+figure.family+' ・ '+mat.name+'</span><span class="muted">'+mat.description+'</span></div>'+
      '<ul class="gesture-chips" aria-label="できる さわりかた">'+chips+'</ul>'+
      '<button type="button" class="touch-pad'+(pig?' home-pig-touch':'')+'" data-rarity="'+(premium?'keepsake':tier)+'" id="touch-toy" data-finish="'+figure.kind+'" aria-label="'+figure.name+'を おす。スペースキーでも おせます。">'+
      '<span class="touch-hint">'+(pig?'おすと ぶーぶー！':premium?'おす・のばす・ねじる':'タップで ぷにっ　スワイプは なんどでも')+'</span><canvas width="640" height="430" id="specimen" aria-hidden="true"></canvas>'+
      '<span id="toy-touch-word" class="touch-word" aria-hidden="true"></span><span class="toy-glisten" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span></button>'+
      '<div class="toy-life'+(premium?'':' break-meter')+'" data-rarity="'+tier+'">'+
      '<meter id="toy-meter" min="0" max="'+uses+'" aria-label="スクイーズの のこり"'+(premium&&!pig?'':' hidden')+'></meter>'+
      (premium?'':'<progress id="toy-break-meter" max="'+uses+'" value="0" aria-label="おした かず"></progress>')+
      '<strong id="toy-uses"></strong></div><p class="toy-status" id="toy-status" aria-live="polite"></p>'+
      (premium?'':glitterCard(glitterProgress(profile,figure.baseId))+ticketMeter('single-ticket-meter',breakTickets(profile)))+
      '<div class="row-actions">'+(premium?'':'<button type="button" class="button quiet" id="toy-sound" aria-pressed="'+profile.settings.sound+'">おと '+(profile.settings.sound?'オン':'オフ')+'</button>')+
      button('toy-back',pig?'‹ おへやに もどる':fromHome?'たなに もどる':premium?'ごほうびに もどる':returnToRewards?'けっかに もどる':'べつのを さわる')+(!premium?button('toy-spare','つぎの 1ぴき',true)+(fromHome?'':button('toy-chest','このこを さがす')):pig?button('other-home-pig',HOME_PIGS.find(x=>x.id!==figure.id).name+'へ ›',true):'')+'</div>');
    const pad=el('touch-toy'),canvas=el('specimen'),word=el('toy-touch-word');
    let pointer=null,origin=0,originY=0,pressAt=0,releaseAt=-1,breakAt=-1,nowDepth=0,amount=1,drag=0,wear=item.wear,raf=0,last=0;
    let swiped=false, gesture='', side=0, vertical=0, twist=0, reach=0, rise=0, rotation=0, soundAt=0, breakSound=false, accumulated=null, glitterShown=false;
    const soft=lessMotion();
    if(soft)pad.classList.add('calm-feel');
    let touches=0, glowRank=0, pigLast=-1, stopPig=null;
    const glints=[...pad.querySelectorAll('.toy-glisten i')];
    function recordTouch(keepQuiet=false) {
      const next=toyFeelTier(++touches);
      if(next===glowRank)return;
      glowRank=next;
      pad.dataset.glisten=next;
      for(const [i,spark] of glints.entries())spark.classList.toggle('lit',i<next);
      if(!soft&&!keepQuiet)pad.querySelector('.toy-glisten')?.animate([{scale:1},{scale:1.14},{scale:1}],{duration:360});
      if(!keepQuiet&&!pig)celebrateTouch?.(next);
    }
    let pointX=0,pointY=0,dragAt=0,gestureAge=0,pulseAt=0,soundSerial=0;
    let pressNumber=0,oldPressAt=-1000,premHold=false, heldDepth=0, markDepth=0, releasePressure=0, rim=0, pullStart=[0,0,0];
    let touchX=0,touchY=0;
    const creep={mochi:.27,jelly:.20,foam:.34,fur:.17,hard:.025,wax:.15}[figure.kind]??.20;
    const limits=v=>Math.max(-1,Math.min(1,v));
    function point(x,y) {
      const rect=canvas.getBoundingClientRect();
      pointX=limits((x-rect.x)/Math.max(1,rect.width)*2-1);
      pointY=limits((y-rect.y)/Math.max(1,rect.height)*2-1);
    }
    function updateLife(used, stock) {
      el('toy-meter').value=premium?uses:uses-used;
      if(!premium){
        el('toy-break-meter').value=used;
        pad.classList.toggle('wear-ready',used>=uses-2);
      }
      el('toy-uses').textContent=premium?'こわれない ∞':used+' / '+uses+'　あと '+(uses-used)+'かい'+(stock>1?'　よび '+(stock-1)+'ひき':'');
    }
    updateLife(wear,item.stock);
    if(!premium)el('toy-spare').hidden=true;
    if(premium)el('toy-status').textContent=pig?'こわれないよ。なんどでも ぷにぷに！':'なんどでも さわれる クリアほうしゅう。';
    function animate(now) {
      if(!pad.isConnected)return;
      const dt=Math.min(.05, Math.max(.001,(now-last)/1000));last=now;
      const breaking=breakAt>=0, beat=breaking?now-breakAt:0, hold=soft?22:tier==='super'?66:48;
      if (breaking) {
        nowDepth=Math.max(mat.depth*.88,nowDepth*.95);
        if(beat>=hold && !breakSound){
          breakSound=true;pad.classList.remove('tactile-prebreak');pad.classList.add('tactile-cracked');
          word.textContent=tier==='super'?'きらっ ぱぁん！':figure.kind==='wax'||figure.kind==='hard'?'ぱきん！':tier==='rare'?'ぱぁん！':'パン！';
          play('break',wear,1.20);
        }
      } else if (pointer!==null) {
        const warm=figure.kind==='wax' ? 1 + Math.min(1,wear/7)*.32 : 1;
        const age=(now-pressAt)/1000;
        if(premium&&!swiped&&age>.38){
          if(!premHold){premHold=true;word.textContent={clear:'ぷくっ…',lacquer:'とろぉ…',glitter:'きらきら…',glow:'ぽわぁ…',mirror:'すべる…',opal:'ゆらゆら…'}[figure.kind]??'むにぃ…';}
          if(now>=pulseAt&&age<5){play('pulse',0,.46+Math.min(.33,age*.10));pulseAt=now+380;}
        }
        const deep=swiped?1:premium?1+Math.min(.37,Math.max(0,age-.12)*.27):
          1+creep*(1-Math.exp(-Math.max(0,age-.075)*(figure.kind==='foam'?2.1:5.6)));
        if(!premium&&!swiped&&!premHold&&age>.56){
          premHold=true;
          word.textContent={mochi:'むにぃ…',jelly:'ぷるぷる…',foam:'ゆっくり へこむ…',fur:'ふさぁ…',wax:'みしっ…',hard:'コツ…'}[figure.kind]??mat.verb;
          play('settle',wear,.57);
        }
        const jiggle=premium&&!soft&&!swiped?Math.sin(age*13)*Math.max(0,Math.min(.038,age*.033)):0;
        const goal=(swiped?mat.depth*(premium?.32:.20):mat.depth*deep)*(soft?.78:1)*warm+jiggle;
        nowDepth+=(goal-nowDepth)*(1-Math.exp(-mat.press*dt));
        touchX+=(pointX-touchX)*(1-Math.exp(-27*dt));
        touchY+=(pointY-touchY)*(1-Math.exp(-27*dt));
        rim=0;
        markDepth+=((swiped?Math.min(.29,Math.abs(side)*.26+Math.abs(vertical)*.22+Math.abs(twist)*.24):
          Math.min(1,nowDepth/Math.max(.15,mat.depth)))-markDepth)*(1-Math.exp(-23*dt));
        reach+=(side-reach)*(1-Math.exp(-18*dt));
        rise+=(vertical-rise)*(1-Math.exp(-18*dt));
        rotation+=(twist-rotation)*(1-Math.exp(-20*dt));
      } else if (releaseAt>=0) {
        const age=(now-releaseAt)/1000;
        const recovery=squishRecovery(figure,age,heldDepth,releasePressure,1,soft);
        nowDepth=recovery.depth;markDepth=recovery.pressure;rim=recovery.rim;
        [reach,rise,rotation]=pullStart.map(x=>x*recovery.pull);
      }
      const broken=breaking, t=broken&&beat>=hold?Math.min(1,(beat-hold)/(soft?280:tier==='super'?1730:tier==='rare'?1670:1650)):-1;
      const touchPhase=pointer!==null?(swiped?'drag':'press'):releaseAt>=0?'release':'idle';
      gestureAge=Math.max(0,(now-(touchPhase==='drag'?dragAt:touchPhase==='release'?releaseAt:pressAt))/1000);
      const touchGesture=gesture||(premHold?'hold':'press');
      if(pad.dataset.touch!==touchPhase)pad.dataset.touch=touchPhase;
      if(pad.dataset.gesture!==touchGesture)pad.dataset.gesture=touchGesture;
      word.style.opacity=broken?(t<.80?'.93':'0'):pointer!==null?'1':gestureAge<.27&&releaseAt>=0?String(Math.max(0,.75-gestureAge*2.8)):'0';
      paintSpecimen(canvas,figure,{depth:nowDepth,drag:broken?0:drag*Math.max(0,pointer!==null?1:nowDepth/.32),wear,burst:t,
        prep:broken&&t<0,soft,touchPhase,touchAge:gestureAge,touchX,touchY,pressure:broken?0:markDepth,rim:broken?0:rim,swipe:soft?reach*.65:reach,lift:soft?rise*.65:rise,twist:soft?rotation*.40:rotation,
        shine:Math.min(1,Math.abs(reach)*1.4+Math.abs(rise)*.8+Math.abs(rotation)*.9+Math.max(0,nowDepth)*1.42+glowRank*(pointer!==null?.095:.04))});
      if (t>=0&&t<1) {
        const ctx=canvas.getContext('2d');
        glitterBurst(ctx,canvas.width,canvas.height,tier,t,soft,figure.kind);
        shelfPopBurst(ctx,canvas.width,canvas.height,tier,(beat-hold)/1000,soft,figure.id);
      }
      if (t>=.57&&accumulated&&!glitterShown) {
        glitterShown=true;
        el('glitter-label').textContent=glitterLabel(accumulated);
        const card=el('family-glitter');
        card.classList.add('glitter-earned');
        card.querySelector('.glitter-icon').textContent='✦ +1';
        play('glitter',wear,.79);
      }
      if ((broken && t<1)||pointer!==null||(!broken && releaseAt>=0 && now-releaseAt<2200 && ((premium&&now-releaseAt<1060) || Math.abs(nowDepth)>.0006 || markDepth>.018 || rim>.018 || Math.abs(reach)+Math.abs(rise)+Math.abs(rotation)>.006))) raf=requestAnimationFrame(animate);
      else {
        if(!broken){pad.dataset.touch='idle';paintSpecimen(canvas,figure,{wear});}
        raf=0;
      }
    }
    const paint=()=>{ if(!raf){last=performance.now();raf=requestAnimationFrame(animate);} };
    const play=(phase,used=wear,power=1)=>{
      if(pig&&phase!=='press')return;
      if(!profile.settings.sound||document.hidden)return;
      const pigVoice=pig?pigLast:-1;
      const audio=soundReady();
      const style={kind:gesture==='horizontal'?(side<0?'left':'right'):gesture==='vertical'?(vertical<0?'up':'down'):(gesture||'hold'),dx:side,dy:vertical};
      const params={power,wear:used,gesture:style,serial:++soundSerial};
      const synth=()=>{
        if(!pad.isConnected||!profile.settings.sound||document.hidden)return;
        const output=soundOutput?.();
        if(pig){if(pigVoice===pigLast)stopPig=playPigVoice(audio,pigVoice,figure,output);return;}
        if(!extraSquishSound(audio,figure,phase,{...params,output})&&['press','release','swipe','break'].includes(phase))tactileSound(audio,figure,phase,used,power,output);
      };
      if(audio?.state==='running')synth();
      else if(audio?.state==='suspended') void audio.resume().then(synth).catch(()=>{});
    };
    const press=(id,x,y)=>{
      if(pointer!==null||breakAt>=0)return;
      pointer=id;origin=x;originY=y;drag=0;side=0;vertical=0;twist=0;reach=0;rise=0;rotation=0;swiped=false;gesture='';pressAt=performance.now();releaseAt=-1;
      if(id==='keyboard'){pointX=0;pointY=0;} else point(x,y);
      touchX=pointX;touchY=pointY;heldDepth=0;markDepth=soft?.13:.25;rim=0;
      dragAt=pressAt;pulseAt=pressAt+420;premHold=false;
      pressNumber=pressAt-oldPressAt<290?Math.min(4,pressNumber+1):1;oldPressAt=pressAt;
      word.textContent=premium&&pressNumber>1?'ぷにぷに！':mat.verb;
      if(!premium&&pressNumber>1)word.textContent='ぷにぷに！';
      if(pig){pigLast=pigVoiceIndex(pigLast);pad.dataset.pigVoice=String(pigLast+1);word.textContent=PIG_VOICES[pigLast].word;}
      if(!premium&&!soft)nowDepth=Math.max(nowDepth,mat.depth*.22);
      play('press',wear,premium?Math.min(1,.64+pressNumber*.09):1);paint();
    };
    const lift=(commit)=>{
      if(pointer===null)return;
      pointer=null;releaseAt=performance.now();
      heldDepth=Math.max(nowDepth,swiped?0:mat.depth*(premium?.13:soft?.26:.54));
      releasePressure=markDepth;
      pullStart=[reach,rise,rotation];
      const t=releaseAt-pressAt;
      amount= Math.max(Math.min(1.3,nowDepth/mat.depth),Math.min(1,.50+t/150));
      if(swiped){
        if(commit&&gesture!=='locked')recordTouch();
        amount*=premium?.83:.27;
        if(commit && premium){word.textContent=gesture==='twist'?'くるりん！':'ぽよん！';play('release',0,amount);}
        if(commit && !premium){
          if(gesture!=='locked')play('release',wear,.56);
          el('toy-status').textContent=gesture==='locked'?'よこに スワイプ してみよう。':'スワイプは なんどでも！';
        }
      } else if(commit && premium){
        recordTouch();
        if(premHold)word.textContent='ゆっくり もどる…';
        play('release',0,amount);
      } else if(commit){
        const outcome=squeeze(profile,figure.id);
        if(!outcome)return;
        recordTouch(outcome.cracked);
        wear=outcome.wear;
        updateLife(wear,outcome.stock);
        save();
        if(outcome.cracked){
          breakAt=releaseAt;pad.disabled=true;pad.classList.add('tactile-prebreak');
          word.textContent='ぎゅっ…';
          play('tension',uses,.82);
          accumulated=outcome.glitter;
          updateTicketMeter(el('single-ticket-meter'),outcome.tickets);
          const glint=tier==='super'?'にじいろ ラメ':'キラキラ ラメ';
          el('toy-status').textContent='われた！ '+glint+' ＋1'+(outcome.ticketEarned?'　🎟 10れんけん ゲット！':'');
          el('toy-spare').hidden=!outcome.stock;
          (outcome.stock?el('toy-spare'):(el('toy-chest')??el('toy-back'))).focus({preventScroll:true});
        } else {
          play('release',wear,amount);
          el('toy-status').textContent=wear===uses-1?'つぎで われそう！':figure.kind==='wax'?'ヒビが はいった！':'';
        }
      }
      // The last animation frame might have been throttled during a short pointer gesture.
      paint();
    };
    pad.addEventListener('pointerdown',e=>{
      if(pointer!==null || (e.pointerType==='mouse'&&e.button!==0))return;
      press(e.pointerId,e.clientX,e.clientY);pad.setPointerCapture(e.pointerId);
    });
    const move=e=>{
      if(pointer!==e.pointerId)return;
      const dx=e.clientX-origin,dy=e.clientY-originY;
      point(e.clientX,e.clientY);
      if(!swiped&&Math.hypot(dx,dy)>11){
        swiped=true;dragAt=performance.now();
        if(Math.abs(dx)>Math.abs(dy)*1.65)gesture='horizontal';
        else if(Math.abs(dy)>Math.abs(dx)*1.65)gesture=verticalOK?'vertical':'locked';
        else gesture=diagonalOK?'twist':verticalOK?(Math.abs(dx)>=Math.abs(dy)?'horizontal':'vertical'):'horizontal';
        word.textContent={horizontal:'びよーん',vertical:'ぐいーっ',twist:'くるり！',locked:'↔ よこに'}[gesture];
        if(premium){
          side=gesture==='horizontal'?Math.sign(dx)*.25:0;
          vertical=gesture==='vertical'?Math.sign(dy)*.25:0;
        }
        if(gesture!=='locked')play('swipe');soundAt=performance.now();
      }
      if(swiped&&gesture!=='locked'){
        const x=Math.max(-1,Math.min(1,dx/Math.max(52,pad.clientWidth*.27)));
        const y=Math.max(-1,Math.min(1,dy/Math.max(52,pad.clientHeight*.31)));
        drag=gesture==='horizontal'?x:0;
        side=gesture==='horizontal'?x:0;
        vertical=gesture==='vertical'?y:0;
        twist=gesture==='twist'?Math.sign(dx || 1)*(dy<0?-1:1)*Math.min(1,(Math.abs(x)+Math.abs(y))*.91):0;
        const now=performance.now();
        const intensity=Math.hypot(x,y);
        if(now-soundAt>(premium?175:225) && (premium?intensity>.30:Math.hypot(e.movementX||0,e.movementY||0)>5)){
          play('swipe',wear,Math.min(.94,.46+intensity*.33));soundAt=now;
        }
      }

    };
    pad.addEventListener('pointermove',move);
    pad.addEventListener('pointerup',e=>{if(pointer===e.pointerId){move(e);lift(true);}});
    for(const event of ['lostpointercapture','pointercancel']) pad.addEventListener(event,e=>{if(pointer===e.pointerId)lift(false);});
    pad.addEventListener('click',e=>{
      if(e.detail!==0||pointer!==null||breakAt>=0)return;
      press('keyboard',0,0);setTimeout(()=>{if(pad.isConnected && pointer==='keyboard')lift(true);},108);
    });
    if(!premium)on('toy-sound',()=>{
      profile.settings.sound=!profile.settings.sound;save();soundSync?.();
      el('toy-sound').textContent='おと '+(profile.settings.sound?'オン':'オフ');
      el('toy-sound').setAttribute('aria-pressed',profile.settings.sound);
      if(profile.settings.sound)play('press',wear);
    });
    on('toy-back',()=>{stopPig?.();return returnToRewards?returnToRewards():premium?(before==='reward'?goBack(before):oldBook(before,figure.area)):gallery(before,figure.area,tier,exitedFromChest);});
    if(pig)on('other-home-pig',()=>{stopPig?.();room(HOME_PIGS.find(x=>x.id!==figure.id),before,exitedFromChest,returnToRewards);});
    if(!premium){
      if(!fromHome)on('toy-chest',()=>chestFromGallery(before,figure.area,tier,exitedFromChest,{baseId:figure.baseId,tier}));
      on('toy-spare',()=>room(figure,before,exitedFromChest,returnToRewards));
    }
    paintSpecimen(canvas,figure,{wear});
  }
  return {chest,returnToChest,reveal,gallery,room,streak};
}
