import { writingExample } from './writing-examples.js?v=34';
import { checkStroke, WRITING_SETS } from './writing.js?v=33';
import { cleanWriting, clearWritingRound, drawWritingRound, writingLevelCost, WRITING_ROUND_SIZE } from './writing-state.js?v=33';

const el=id=>document.getElementById(id);
const SVG='http://www.w3.org/2000/svg';
const BOARD_SIZE=109;
const BATCH=16;
const escape=x=>String(x??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const exampleWord=(word,char)=>word.split(char).map(escape).join('<mark>'+escape(char)+'</mark>');
function exampleCard(char){
  const example=writingExample(char);
  if(!example)return '';
  const {word,reading,before,after}=example;
  const written=exampleWord(word,char);
  return '<aside class="writing-context" aria-label="ことばの よみと れいぶん">'
    +'<p class="writing-reading"><span class="writing-context-label">よみ</span><ruby>'+written
    +'<rp>（</rp><rt>'+escape(reading)+'</rt><rp>）</rp></ruby></p>'
    +'<p class="writing-example"><span class="writing-context-label">れいぶん</span><span>'+escape(before)+written+escape(after)+'</span></p></aside>';
}
const feedback={
  short:'ゆびを すべらせて、ひとつの せんを かこう。',
  start:'はじまりの てんを たしかめよう。',
  end:'せんの おわりまで かいてみよう。',
  direction:'かきはじめと おわりが ぎゃくだよ。',
  shape:'せんの かたちを よく みて、もういちど。',
};
const glyphs=Object.fromEntries(Object.values(WRITING_SETS).flat());
function svgel(name,attributes){
  const node=document.createElementNS(SVG,name);
  for(const [k,v] of Object.entries(attributes))node.setAttribute(k,String(v));
  return node;
}
function polyline(points){
  return points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
}
const badge='<svg viewBox="0 0 58 58" aria-hidden="true"><path d="M8 18c2-7 14-14 20-14s20 7 22 14l3 16c0 10-10 18-24 18S5 44 5 34Z" fill="#fff3dc" stroke="#845b72" stroke-width="3"/><path d="M12 18 13 7l12 9M34 16 47 7l1 13" fill="#f4b8c8" stroke="#845b72" stroke-width="3" stroke-linejoin="round"/><path d="M17 31h1m21 0h1m-13 6 2 2 2-2m-12 5q4 3 8 1m4 0q4 2 8-1" fill="none" stroke="#63354e" stroke-width="3" stroke-linecap="round"/><path d="m51 16 4 5" fill="none" stroke="#c97a68" stroke-width="3"/></svg>';
const marks='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m5 25 3-9L21 3l8 8-13 13Z" fill="#f4c56b" stroke="#724b67" stroke-width="2" stroke-linejoin="round"/><path d="m10 17 6 6m4-17 6 6m-19 7 5 5" fill="none" stroke="#724b67" stroke-width="2"/></svg>';

/**
 * The room is deliberately separate from battle quizzes. It never spends loot,
 * changes combat settings, or stores pointer trajectories.
 */
export function writingRoom({profile,openPanel,heading,button,on,save,cue=()=>{},rewardFor=()=>null,grantReward=()=>null,grantSpecimenReward=()=>null,rng=Math.random}){
  let book=cleanWriting(profile.writing),back=()=>{}, page=0;
  let generation=0,session=null,shelfReturn=null;
  const update=()=>{
    profile.writing=cleanWriting(book);
    save();
  };
  const current=()=>book.active[book.grade];
  const rows=()=>WRITING_SETS[book.grade];
  const goPageToCurrent=()=>{page=Math.floor(rows().findIndex(row=>row[0]===current())/BATCH)};
  function enter(returnTo){
    session=null;shelfReturn=null;
    book=cleanWriting(profile.writing);
    if(typeof returnTo==='function')back=returnTo;
    goPageToCurrent();
    library();
  }
  function train(returnTo){
    session=null;
    book=cleanWriting(profile.writing);
    if(typeof returnTo==='function')back=returnTo;
    trainingLobby();
  }
  function rewardCard(reward,level,unlocked=false){
    if(!reward)return '';
    const image=reward.image?'<img src="'+escape(reward.image)+'" alt="" loading="lazy">':'<span aria-hidden="true">'+escape(reward.icon||'🎁')+'</span>';
    return '<aside class="writing-loot'+(unlocked?' writing-loot-won':'')+'"><div class="writing-loot-art">'+image+'</div><div>'
      +'<small>Lv. '+level+' '+(unlocked?'の ごほうびを ゲット！':'の ごほうび')+(reward.rarity?' ・ '+escape(reward.rarity):'')+'</small>'
      +'<strong>'+escape(reward.name)+'</strong>'+(reward.detail?'<p>'+escape(reward.detail)+'</p>':'')+'</div></aside>';
  }
  function rankCard(progress){
    const cost=writingLevelCost(progress.level);
    return '<div class="writing-rank"><span class="writing-medal" aria-hidden="true">✦</span><div>'
      +'<div class="writing-rank-line"><strong>Lv. '+progress.level+'</strong><span>けいけんち '+progress.xp+' / '+cost+'</span></div>'
      +'<progress value="'+progress.xp+'" max="'+cost+'" aria-label="つぎの レベルまでの けいけんち"></progress>'
      +'<small>あと '+(cost-progress.xp)+' クリアで レベルアップ！</small></div></div>';
  }
  function trainingLobby(){
    session=null;shelfReturn=null;
    generation++;
    const {level}=book.training;
    shell(heading('かきとり くんれんじょう')
      +'<div class="writing-note">'+badge+'<p>ランダムな かんじを 10もん！<br>ぜんぶ かけたら けいけんち ＋1。</p></div>'
      +rankCard(book.training)
      +rewardCard(rewardFor(level+1),level+1)
      +'<div class="writing-grade" aria-label="がくねん">'+[1,2,3].map(grade=>
        '<button type="button" data-writing-training-grade="'+grade+'" aria-pressed="'+(grade===book.grade)+'">'+grade+'ねん</button>').join('')+'</div>'
      +button('writing-start-training','10もんに ちょうせん！',true)+button('writing-free-practice','じゆうに れんしゅう'));
    on('writing-back',back);
    for(const item of document.querySelectorAll('[data-writing-training-grade]'))item.addEventListener('click',()=>{
      book.grade=Number(item.dataset.writingTrainingGrade);
      update();trainingLobby();document.querySelector('[data-writing-training-grade="'+book.grade+'"]')?.focus();
    });
    on('writing-start-training',startRound);
    on('writing-free-practice',()=>{shelfReturn=trainingLobby;goPageToCurrent();library();});
  }
  function startRound(){
    if(session)return;
    session={chars:drawWritingRound(book.grade,rng),index:0,settled:false};
    exercise(session.chars[0]);
  }
  function leaveRound(){
    const round=session;
    if(!round||round.settled){trainingLobby();return;}
    shell(heading('くんれんを おわる？')
      +'<p class="writing-confirm-note">とちゅうの くんれんでは けいけんちは ふえないよ。</p>'
      +button('writing-keep-round','まだ つづける',true)+button('writing-drop-round','くんれんを やめる'));
    // Keep the current question, including accepted strokes, when closing this
    // confirmation. The exercise overlay was not retained, so rebuild it.
    on('writing-back',()=>exercise(round.chars[round.index],round.resume));
    on('writing-keep-round',()=>exercise(round.chars[round.index],round.resume));
    on('writing-drop-round',trainingLobby);
  }
  function roundResult(round){
    const previous=book.training;
    if(round!==session||round.settled||round.index!==WRITING_ROUND_SIZE-1)return;
    const writingSnapshot=profile.writing;
    const shopSnapshot=profile.shop===undefined?undefined:structuredClone(profile.shop);
    const treasure=profile.treasure===undefined?undefined:structuredClone(profile.treasure);
    const receipts=profile.writingRewardLevels===undefined?undefined:structuredClone(profile.writingRewardLevels);
    const {progress,rankedUp}=clearWritingRound(previous);
    let reward=null,figure=null;
    try{
      book.training=progress;
      profile.writing=cleanWriting(book);
      reward=rankedUp?grantReward(profile,progress.level):null;
      figure=grantSpecimenReward(profile);
      if(save()===false)throw new Error('write failed');
    }catch{
      profile.writing=writingSnapshot;
      if(treasure!==undefined)profile.treasure=treasure;
      if(shopSnapshot===undefined)delete profile.shop;else profile.shop=shopSnapshot;
      if(receipts===undefined)delete profile.writingRewardLevels;else profile.writingRewardLevels=receipts;
      book.training=previous;
      generation++;
      shell(heading('10もん かけたよ！')+'<p role="alert">けいけんちを まだ ほぞん できていないよ。</p>'
        +button('writing-retry-save','もういちど ほぞん',true));
      on('writing-back',leaveRound);
      on('writing-retry-save',()=>roundResult(round));
      return;
    }
    round.settled=true;
    generation++;
    cue(rankedUp?'loot-paid':'clear',.68);
    shell(heading(rankedUp?'レベルアップ！':'10もん クリア！')
      +'<div class="writing-note">'+badge+'<p>10 / 10 もん かけた！<br><strong>けいけんち ＋1</strong></p></div>'
      +(figure?'<p class="writing-squish-gift">🎁 スクイーズも ゲット！ <strong>'+escape(figure.name)+'</strong></p>':'')
      +(reward?rewardCard(reward,progress.level,true):'')
      +rankCard(progress)+rewardCard(rewardFor(progress.level+1),progress.level+1)
      +button('writing-play-again','もう10もん あそぶ',true)
      +button('writing-result-lobby','くんれんじょうに もどる'));
    on('writing-back',trainingLobby);
    on('writing-result-lobby',trainingLobby);
    on('writing-play-again',()=>{session=null;startRound();});
  }
  function shell(inner){
    openPanel('writing','<section class="writing-room" data-own-top-nav>'
      +'<header class="writing-head">'+button('writing-back','‹ もどる')+'<span>'+marks+' かきとりの へや</span></header>'
      +inner+'<details class="writing-credit"><summary>おてほんについて</summary>'
      +'<a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel・'
      +'<a href="./assets/writing/CC-BY-SA-3.0.txt" target="_blank" rel="noopener">CC BY-SA 3.0</a>（書き順データを加工）'
      +'</details></section>');
  }
  function library(){
    generation++;
    const set=rows(), done=new Set(book.clear), count=set.filter(row=>done.has(row[0])).length;
    const max=Math.ceil(set.length/BATCH);
    const items=set.slice(page*BATCH,page*BATCH+BATCH);
    shell(heading('かんじの おけいこ')
      +'<div class="writing-note">'+badge+'<p>もちおうと、ゆびで かんじを かいてみよう！</p></div>'
      +'<div class="writing-grade" aria-label="がくねん">'+[1,2,3].map(grade=>
        '<button type="button" data-writing-grade="'+grade+'" aria-pressed="'+(grade===book.grade)+'">'+grade+'ねん</button>').join('')+'</div>'
      +'<div class="writing-book-count"><span>かけた もじ</span><strong>★ '+count+' / '+set.length+'</strong></div>'
      +'<div class="writing-letter-grid" aria-label="かんじ">'+items.map(([char,paths])=>
        '<button type="button" data-writing-char="'+char+'" aria-label="'+char+(done.has(char)?'、れんしゅうずみ':'')+'">'
        +'<span>'+char+'</span><small>'+paths.length+'かく</small>'+(done.has(char)?'<i aria-hidden="true">★</i>':'')+'</button>').join('')+'</div>'
      +'<div class="writing-book-nav">'+button('writing-prev','‹ まえ')+'<span>'+(page+1)+' / '+max+'</span>'+button('writing-next','つぎ ›')+'</div>');
    on('writing-back',shelfReturn??back);
    el('writing-prev').disabled=page<=0;
    el('writing-next').disabled=page+1>=max;
    on('writing-prev',()=>{page--;library();});
    on('writing-next',()=>{page++;library();});
    for(const g of document.querySelectorAll('[data-writing-grade]'))g.addEventListener('click',()=>{
      book.grade=Number(g.dataset.writingGrade);update();goPageToCurrent();library();document.querySelector('[data-writing-grade="'+book.grade+'"]')?.focus();
    });
    for(const tile of document.querySelectorAll('[data-writing-char]'))tile.addEventListener('click',()=>exercise(tile.dataset.writingChar));
  }
  function exercise(char,restored=null){
    const paths=glyphs[char];
    if(!paths)return;
    const version=++generation;
    const round=session;
    if(!round){book.active[book.grade]=char;update();}
    let trace=restored?.trace??[], index=trace.length, samples=[], pointer=null, demoId=0, feedbackToken=0, finished=index===paths.length, hinted=false;
    shell(heading(char+' を かこう')
      +(round?'<div class="writing-round-meter" aria-label="くんれん '+(round.index+1)+'もんめ">'
        +'<strong>'+(round.index+1)+' / '+WRITING_ROUND_SIZE+' もんめ</strong>'
        +'<div aria-hidden="true">'+Array.from({length:WRITING_ROUND_SIZE},(_,i)=>'<i class="'+(i<round.index?'done':i===round.index?'now':'')+'"></i>').join('')+'</div></div>':'')
      +'<div class="writing-practice">'+exampleCard(char)+'<div class="writing-board-box"><svg class="writing-board" id="writing-board" aria-label="'+char+' の かきとりマス" viewBox="0 0 109 109">'
      +'<path d="M54.5 3V106M3 54.5H106" class="writing-cross"/>'
      +'<g id="writing-guide"></g><g id="writing-drawn"></g><g id="writing-demo"></g>'
      +'<path id="writing-ink" class="writing-own" d=""/><g id="writing-start"></g></svg>'
      +'<div id="writing-party" class="writing-party" aria-hidden="true">'+Array.from({length:9},(_,i)=>'<i style="--i:'+i+'">✦</i>').join('')+'</div></div>'
      +'<div class="writing-coach">'+badge+'<div class="writing-meter"><span id="writing-count"></span><span id="writing-figure">'+book.grade+'ねん</span></div>'
      +'<p id="writing-feedback" role="status" aria-live="polite"></p><div class="writing-controls">'
      +button('writing-show','▷ おてほん')+button('writing-guide-toggle','ガイド')+button('writing-undo','↶ 1かく もどす')
      +button('writing-next-char','つぎの かんじ ›',true)+'</div></div></div>');
    const board=el('writing-board'), guide=el('writing-guide'), pen=el('writing-ink'), start=el('writing-start');
    const drawn=el('writing-drawn'), demo=el('writing-demo'), result=el('writing-feedback');
    const templates=paths.map(d=>{
      const path=svgel('path',{d});
      const len=path.getTotalLength();
      const n=Math.max(14,Math.ceil(len*.8));
      return Array.from({length:n},(_,i)=>{
        const p=path.getPointAtLength(len*i/(n-1));
        return [p.x,p.y];
      });
    });
    function cancelDemo(){demoId++;demo.replaceChildren();board.classList.remove('writing-demoing');}
    function refresh(message=''){
      feedbackToken++;
      guide.replaceChildren(...((book.guide||hinted)?paths.slice(index).map((d,i)=>
        svgel('path',{d,class:i===0?'writing-active-guide':'writing-other-guide'})):[]));
      drawn.replaceChildren(...trace.map(points=>svgel('path',{d:polyline(points),class:'writing-own'})));

      start.replaceChildren();
      if(index<paths.length && (book.guide||hinted)){
        const [x,y]=templates[index][0]; const a=svgel('circle',{cx:x,cy:y,r:2.35,class:'writing-start-point'});
        start.append(a);
      }
      el('writing-count').textContent=finished?paths.length+' / '+paths.length+' かく':(index+1)+' / '+paths.length+' かくめ';
      el('writing-next-char').hidden=!finished;
      el('writing-undo').disabled=!index;
      const toggle=el('writing-guide-toggle');
      toggle.setAttribute('aria-pressed',String(book.guide));
      toggle.textContent=book.guide?'ガイド あり':'ガイド なし';
      result.textContent=message||(finished?(round?'かけた！ つぎの かんじへ。':'かけた！ 「'+char+'」の スタンプを ゲット！')
        :book.guide?'ひかる てん から かいてね。':'おてほんを おもいだして かこう。');
      board.classList.toggle('writing-complete',finished);
    }
    const still=()=>generation===version&&board.isConnected;
    function animation(){
      if(pointer!==null)return;
      cancelDemo();
      const id=demoId;
      hinted=!book.guide;refresh('かきじゅんを みてみよう。');
      board.classList.add('writing-demoing');
      let delay=0;
      const used=[];
      const offsets=[[-5,-6],[6,-6],[-6,6],[6,6],[-9,0],[9,0],[0,-9],[0,9]];
      const slow=matchMedia('(prefers-reduced-motion: reduce)').matches || profile.settings?.motion==='soft';
      for(let i=0;i<paths.length;i++){
        const p=svgel('path',{d:paths[i],class:'writing-demo-stroke'});
        const len=p.getTotalLength();
        const duration=Math.max(140,Math.min(430,len*5.6+105));
        if(!slow){
          p.style.setProperty('--writing-length',String(len));
          p.style.setProperty('--writing-delay',delay+'ms');
          p.style.setProperty('--writing-time',duration+'ms');
        }else p.classList.add('writing-show-static');
        demo.append(p);
        const [x,y]=templates[i][0];
        const options=offsets.map(([a,b])=>[Math.max(5,Math.min(104,x+a)),Math.max(5,Math.min(104,y+b))]);
        const best=options.find(([a,b])=>used.every(([c,d])=>Math.hypot(c-a,d-b)>8))??options[0];
        used.push(best);
        const label=svgel('text',{x:best[0],y:best[1],class:'writing-order-no',dy:'.35em'});
        label.textContent=i+1;
        if(!slow){
          label.style.setProperty('--writing-delay',delay+'ms');
          label.classList.add('writing-order-animation');
        }
        demo.append(label);
        delay+=duration+38;
      }
      setTimeout(()=>{if(still()&&id===demoId){cancelDemo();refresh();}},slow?1600:delay+510);
    }
    function position(event){
      const matrix=board.getScreenCTM();
      if(!matrix)return null;
      const p=board.createSVGPoint();p.x=event.clientX;p.y=event.clientY;
      const n=p.matrixTransform(matrix.inverse());
      return [Math.min(BOARD_SIZE+5,Math.max(-5,n.x)),Math.min(BOARD_SIZE+5,Math.max(-5,n.y))];
    }
    function add(e,force=false){
      const p=position(e);
      if(!p)return;
      if(samples.length>=420)samples=samples.filter((_,i)=>i%2===0);
      const last=samples.at(-1);
      if(!last||force||Math.hypot(p[0]-last[0],p[1]-last[1])>.30)samples.push(p);
    }
    board.addEventListener('pointerdown',e=>{
      if(finished||pointer!==null||e.button!==0||e.isPrimary===false)return;
      cancelDemo();feedbackToken++;board.classList.remove('writing-miss');
      e.preventDefault();pointer=e.pointerId;samples=[];add(e,true);
      board.setPointerCapture(e.pointerId);
      pen.setAttribute('d',polyline(samples));
    });
    board.addEventListener('pointermove',e=>{
      if(e.pointerId!==pointer)return;
      const newer=e.getCoalescedEvents?.()??[];
      for(const ev of newer.length?newer:[e])add(ev);
      pen.setAttribute('d',polyline(samples));
    });
    const stop=e=>{
      if(e.pointerId!==pointer)return;
      pointer=null;samples=[];pen.setAttribute('d','');
    };
    board.addEventListener('pointercancel',stop);
    board.addEventListener('lostpointercapture',stop);
    board.addEventListener('pointerup',e=>{
      if(e.pointerId!==pointer)return;
      add(e,true);
      const attempt=samples;
      stop(e);
      const verdict=checkStroke(attempt,templates[index]);
      if(verdict!=='ok'){
        hinted=!book.guide;refresh(feedback[verdict]);board.classList.add('writing-miss');cue('wrong',.40);
        pen.setAttribute('d',polyline(attempt));
        const token=feedbackToken;
        setTimeout(()=>{if(still()&&token===feedbackToken){pen.setAttribute('d','');board.classList.remove('writing-miss');}},300);
        return;
      }
      index=trace.push(attempt);hinted=false;
      finished=index===paths.length;
      if(finished){
        if(!round){
          if(!book.clear.includes(char))book.clear.push(char);
          update();
        }else if(round.index===WRITING_ROUND_SIZE-1){
          round.resume={trace};
          roundResult(round);
          return;
        }
        if(profile.settings?.motion!=='soft')el('writing-party').classList.add('writing-party-on');
        cue('clear',.68);
      }else cue('loot-tick',.48,.08);
      refresh(finished?'':'いいね！ つぎの せんを かこう。');
    });
    on('writing-back',()=>{
      cancelDemo();
      if(round){round.resume={trace};leaveRound();}
      else {goPageToCurrent();library();}
    });
    on('writing-show',animation);
    on('writing-guide-toggle',()=>{
      cancelDemo();book.guide=!book.guide;hinted=false;update();refresh();
    });
    on('writing-undo',()=>{
      if(pointer!==null||index===0)return;
      cancelDemo();finished=false;index--;trace.pop();
      el('writing-party').classList.remove('writing-party-on');refresh('ひとつ まえの せんに もどったよ。');
    });
    on('writing-next-char',()=>{
      const set=rows(), at=set.findIndex(row=>row[0]===char);
      if(!finished)return;
      if(round){
        round.resume=null;
        if(round.index<WRITING_ROUND_SIZE-1){round.index++;exercise(round.chars[round.index]);}
        else roundResult(round);
        return;
      }
      if(at+1<set.length)exercise(set[at+1][0]);else {goPageToCurrent();library();}
    });
    refresh();
  }
  return {enter,train};
}
