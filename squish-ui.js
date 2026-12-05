import { drawSpecimen, releaseDepth, tactileSound } from './squish-art.js?v=10';
import { canOpen, chestPool, materials, specimens, squeeze, TREASURE_COST, USES } from './treasure.js?v=10';

export function toyRoom({profile,getRun,openPanel,heading,button,on,save,goBack,oldBook,askChest,lessMotion,soundReady}) {
  const el=id=>document.getElementById(id);
  function chest(before) {
    const run=getRun(), inBattle=before==='play';
    const isFull=!chestPool(profile).length;
    const battlefield=inBattle && run ? '<div class="chest-wallet"><span>おしろの コイン</span><strong>'+run.coins+'</strong></div>' : '';
    const buttons=(inBattle ? '<button type="button" class="button primary" id="open-battle-chest"'+(canOpen(profile,run,'battle')?'':' disabled')+'>おしろの コインで あける</button>' : '') +
      '<button type="button" class="button '+(inBattle?'quiet':'primary')+'" id="open-coin-chest"'+(canOpen(profile,run,'treasure')?'':' disabled')+'>たからコインで あける</button>';
    const tip=isFull?'いれものが いっぱい。スクイーズで あそぼう。':inBattle && !canOpen(profile,run,'battle')
      ?'おしろで、コイン 20まいから。なみを クリアすると、たからコインも たまるよ。'
      :'もんだいに こたえると カギが あくよ。かならず 1ぴき でてくる！';
    openPanel('chest',heading('ぷにぷに たからばこ',tip)+
      '<div class="chest-hero" aria-hidden="true"><div class="chest-rays"></div><div class="chest-case"><i></i><b></b><em>✦</em></div></div>'+
      '<div class="chest-coins">'+battlefield+'<div class="chest-wallet"><span>たからコイン</span><strong>'+profile.treasure.coins+'</strong></div></div>'+
      '<p class="chest-cost">1かい '+TREASURE_COST+' まい</p><div class="row-actions chest-actions">'+buttons+'</div>'+
      '<div class="row-actions">'+button('enemy-from-chest','てきずかん')+button('chest-back','もどる')+'</div>');
    if(inBattle) on('open-battle-chest',()=>askChest('battle',before));
    on('open-coin-chest',()=>askChest('treasure',before));
    on('enemy-from-chest',()=>gallery(before));
    on('chest-back',()=>goBack(before));
  }
  function reveal(figure,before) {
    const {name,description}=materials[figure.kind];
    openPanel('chest-reveal',
      '<div class="chest-unlock'+(lessMotion()?' calm':'')+'">'+heading(figure.name+' を みつけた！',name+'　'+description)+
      '<div class="chest-hero chest-open" aria-hidden="true"><div class="chest-rays"></div><div class="chest-case"><i></i><b></b><em>✦</em></div>'+
      '<canvas id="chest-figure" width="440" height="330"></canvas></div></div>'+
      '<div class="row-actions">'+button('touch-found','さわって みる',true)+button('chest-back','もどる')+'</div>');
    drawSpecimen(el('chest-figure'),figure,{tiny:true});
    on('touch-found',()=>room(figure,before));
    on('chest-back',()=>goBack(before));
  }
  function gallery(before,area=Math.min(getRun()?.area??specimens.find(f=>profile.treasure.items[f.id]?.stock)?.area??0,profile.unlocked)) {
    const owned=Object.keys(profile.treasure.items).length;
    const columns=specimens.filter(f=>f.area===area);
    const options=Array.from({length:6},(_,a)=>specimens[a*6]).map((f,i)=>'<option value="'+i+'"'+(i===area?' selected':'')+'>'+f.place+'</option>').join('');
    const tiles=columns.map(f=>{
      const item=profile.treasure.items[f.id];
      const mark=item?.stock ? 'のこり '+(USES-item.wear)+'かい'+(item.stock>1?'　＋'+(item.stock-1)+'ぴき':'')
        : item ? 'また たからばこで' : 'まだ みつけていない';
      return (item?.stock?'<button type="button" class="spec-card" data-specimen="'+f.id+'">':'<div class="spec-card empty">')+
        '<canvas width="200" height="166" data-spec-art="'+f.id+'" aria-hidden="true"></canvas><strong>'+(item?f.name:'？？？')+
        '</strong><span>'+(item?materials[f.kind].name:'　')+'</span><small>'+mark+'</small>'+(item?.stock?'</button>':'</div>');
    }).join('');
    openPanel('enemy-book',heading('てきずかん','みつけた てき '+owned+' / '+specimens.length+'　きになる てきを さわろう。')+
      '<div class="row-actions">'+button('show-old-book','スクイーズずかん')+button('gallery-chest','たからばこ',true)+'</div>'+
      '<div class="settings"><label>ばしょ<select id="enemy-area">'+options+'</select></label></div>'+
      '<div class="spec-grid">'+tiles+'</div>'+button('gallery-back','もどる'));
    for(const preview of el('panel').querySelectorAll('[data-spec-art]')) {
      const f=specimens[Number(preview.dataset.specArt)];
      drawSpecimen(preview,f,{tiny:true,wear:profile.treasure.items[f.id]?.wear??0});
    }
    for(const tile of el('panel').querySelectorAll('[data-specimen]')) tile.onclick=()=>room(specimens[Number(tile.dataset.specimen)],before);
    el('enemy-area').onchange=e=>gallery(before,Number(e.target.value));
    on('show-old-book',()=>oldBook(before,area));
    on('gallery-chest',()=>chest(before));
    on('gallery-back',()=>goBack(before));
  }
  function room(figure,before) {
    const premium=figure.forever===true;
    const item=premium?{stock:1,wear:0}:profile.treasure.items[figure.id];
    if(premium&&!profile.collection.includes(figure.sourceId))return oldBook(before,figure.area);
    if(!item?.stock)return gallery(before,figure.area);
    const mat=materials[figure.kind];
    openPanel('squish-room',heading(figure.name)+
      '<div class="toy-label"><span class="toy-material">'+figure.family+' ・ '+mat.name+'</span><span class="muted">'+mat.description+'</span></div>'+
      '<button type="button" class="touch-pad" id="touch-toy" aria-label="'+figure.name+'を おす。スペースキーでも おせます。">'+
      '<span class="touch-hint">タップで ぷにっ　スワイプで のびる</span><canvas width="640" height="430" id="specimen" aria-hidden="true"></canvas>'+
      '<span id="toy-touch-word" class="touch-word" aria-hidden="true"></span></button>'+
      '<div class="toy-life"><meter id="toy-meter" min="0" max="'+USES+'" aria-label="スクイーズの のこり"></meter>'+
      '<strong id="toy-uses"></strong></div><p class="toy-status" id="toy-status" aria-live="polite"></p>'+
      '<div class="row-actions"><button type="button" class="button quiet" id="toy-sound" aria-pressed="'+profile.settings.sound+'">おと '+(profile.settings.sound?'オン':'オフ')+'</button>'+
      button('toy-back',premium?'もどる':'てきずかん')+(!premium?button('toy-spare','つぎの 1ぴき',true)+button('toy-chest','たからばこ'):'')+'</div>');
    const pad=el('touch-toy'),canvas=el('specimen'),word=el('toy-touch-word');
    let pointer=null,origin=0,originY=0,pressAt=0,releaseAt=-1,breakAt=-1,nowDepth=0,amount=1,drag=0,wear=item.wear,raf=0,last=0;
    let swiped=false, side=0, vertical=0, reach=0, rise=0, soundAt=0;
    const soft=lessMotion();
    function updateLife(used, stock) {
      el('toy-meter').value=premium?USES:USES-used;
      el('toy-uses').textContent=premium?'こわれない ∞':'あと '+(USES-used)+'かい'+(stock>1?'　よび '+(stock-1)+'ぴき':'');
    }
    updateLife(wear,item.stock);
    if(!premium)el('toy-spare').hidden=true;
    if(premium)el('toy-status').textContent='なんどでも さわれる クリアほうしゅう。';
    function animate(now) {
      if(!pad.isConnected)return;
      const dt=Math.min(.05, Math.max(.001,(now-last)/1000));last=now;
      if (pointer!==null) {
        const warm=figure.kind==='wax' ? 1 + Math.min(1,wear/7)*.32 : 1;
        const goal=(swiped?mat.depth*.20:mat.depth)*(soft?.78:1)*warm;
        nowDepth+=(goal-nowDepth)*(1-Math.exp(-mat.press*dt));
        reach+=(side-reach)*(1-Math.exp(-18*dt));
        rise+=(vertical-rise)*(1-Math.exp(-18*dt));
      } else if (releaseAt>=0) {
        nowDepth=releaseDepth(figure,(now-releaseAt)/1000,amount,soft);
        const age=(now-releaseAt)/1000;
        const settle=Math.exp(-age*7)*(soft?1:Math.cos(age*19));
        reach=side*settle;rise=vertical*settle;
      }
      const broken=breakAt>=0, t=broken?Math.min(1,(now-breakAt)/(soft?290:680)):-1;
      word.style.opacity=broken?(t<.80?'.93':'0'):pointer!==null?'1':'0';
      drawSpecimen(canvas,figure,{depth:nowDepth,drag:broken?0:drag*Math.max(0,pointer!==null?1:nowDepth/.32),wear,burst:t,
        swipe:soft?reach*.65:reach,lift:soft?rise*.65:rise,shine:Math.min(1,Math.abs(reach)*1.4+Math.abs(rise)*.8+Math.max(0,nowDepth)*1.42)});
      if ((broken && t<1)||pointer!==null||(!broken && releaseAt>=0 && now-releaseAt<2200 && (Math.abs(nowDepth)>.0006 || Math.abs(reach)+Math.abs(rise)>.006))) raf=requestAnimationFrame(animate);
      else {
        if(!broken) drawSpecimen(canvas,figure,{wear});
        raf=0;
      }
    }
    const paint=()=>{ if(!raf){last=performance.now();raf=requestAnimationFrame(animate);} };
    const play=(phase,used=wear,power=1)=>{
      if(!profile.settings.sound)return;
      const audio=soundReady();
      if(audio?.state==='running')tactileSound(audio,figure,phase,used,power);
      else if(audio?.state==='suspended') void audio.resume().then(()=>{
        if(pad.isConnected && profile.settings.sound)tactileSound(audio,figure,phase,used,power);
      }).catch(()=>{});
    };
    const press=(id,x,y)=>{
      if(pointer!==null||breakAt>=0)return;
      pointer=id;origin=x;originY=y;drag=0;side=0;vertical=0;reach=0;rise=0;swiped=false;pressAt=performance.now();releaseAt=-1;
      word.textContent=mat.verb;
      play('press');paint();
    };
    const lift=(commit)=>{
      if(pointer===null)return;
      pointer=null;releaseAt=performance.now();
      const t=releaseAt-pressAt;
      amount= Math.max(Math.min(1.3,nowDepth/mat.depth),Math.min(1,.50+t/150));
      if(swiped){
        amount*=.27;
        if(commit && !premium)el('toy-status').textContent='スワイプは なんどでも！';
      } else if(commit && premium){
        play('release',0,amount);
      } else if(commit){
        const outcome=squeeze(profile,figure.id);
        if(!outcome)return;
        wear=outcome.wear;
        updateLife(wear,outcome.stock);
        save();
        if(outcome.cracked){
          play('break',wear);breakAt=releaseAt;pad.disabled=true;
          word.textContent=figure.kind==='wax'||figure.kind==='hard'?'ぱきん！':'ぱふっ！';
          el('toy-status').textContent=outcome.stock?'われた！ よびの 1ぴきは まだ さわれるよ。':'われた！ ずかんには のこるよ。';
          el('toy-spare').hidden=!outcome.stock;
          (outcome.stock?el('toy-spare'):el('toy-back')).focus({preventScroll:true});
        } else {
          play('release',wear,amount);
          el('toy-status').textContent=wear===9?'つぎで われそう！':figure.kind==='wax'?'ヒビが はいった！':'';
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
      if(!swiped&&Math.hypot(dx,dy)>11){swiped=true;word.textContent=figure.forever?'きらり！':'びよーん';play('swipe');soundAt=performance.now();}
      drag=Math.max(-1,Math.min(1,dx/Math.max(65,pad.clientWidth*.37)));
      if(swiped){
        side=drag;vertical=Math.max(-1,Math.min(1,dy/Math.max(65,pad.clientHeight*.44)));
        const now=performance.now();
        if(now-soundAt>225 && Math.hypot(e.movementX||0,e.movementY||0)>5){play('swipe',wear,.7);soundAt=now;}
      }
    };
    pad.addEventListener('pointermove',move);
    pad.addEventListener('pointerup',e=>{if(pointer===e.pointerId){move(e);lift(true);}});
    for(const event of ['lostpointercapture','pointercancel']) pad.addEventListener(event,e=>{if(pointer===e.pointerId)lift(false);});
    pad.addEventListener('click',e=>{
      if(e.detail!==0||pointer!==null||breakAt>=0)return;
      press('keyboard',0,0);setTimeout(()=>{if(pad.isConnected && pointer==='keyboard')lift(true);},108);
    });
    on('toy-sound',()=>{
      profile.settings.sound=!profile.settings.sound;save();
      el('toy-sound').textContent='おと '+(profile.settings.sound?'オン':'オフ');
      el('toy-sound').setAttribute('aria-pressed',profile.settings.sound);
      if(profile.settings.sound)play('press',wear);
    });
    on('toy-back',()=>premium?(before==='reward'?goBack(before):oldBook(before,figure.area)):gallery(before,figure.area));
    if(!premium){
      on('toy-chest',()=>chest(before));
      on('toy-spare',()=>room(figure,before));
    }
    drawSpecimen(canvas,figure,{wear});
  }
  return {chest,reveal,gallery,room};
}
