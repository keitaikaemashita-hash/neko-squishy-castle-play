import { PAID_BATCH_COUNT } from './treasure.js?v=33';
import { KUKU_TABLES, KUKU_PER_TABLE, KUKU_TEST_SECONDS, gachaKukuTable, startKuku, makeKukuQuestion, answerKuku, grantKukuFurniture } from './kuku.js?v=33';
import { furniturePicture, KUKU_FURNITURE } from './furniture.js?v=33';

const crown='<svg width="112" height="80" viewBox="0 0 112 80" aria-hidden="true"><path d="M20 54 14 23l23 12 19-21 19 21 23-12-6 31Z" fill="#ffda87" stroke="#9f654c" stroke-width="4" stroke-linejoin="round"/><path d="M20 54h72v12H20z" fill="#f5b56d" stroke="#9f654c" stroke-width="4" stroke-linejoin="round"/><circle cx="56" cy="43" r="8" fill="#ed9bb9" stroke="#9f654c" stroke-width="3"/><path d="M7 44v11m-5-5h10m92-20v11m-5-5h10" stroke="#a96d84" stroke-width="2.9" stroke-linecap="round"/></svg>';
const dotGroups=q=>`<div class="kuku-pears" role="img" aria-label="${q.a}こずつ、${q.b}グループ">${Array.from({length:q.b},(_,i)=>`<span style="--group:${i}">${Array.from({length:q.a},()=>'<i></i>').join('')}</span>`).join('')}</div>`;
const panelFrame=(back,inner)=>`<div class="kuku-shell" data-own-top-nav><nav class="kuku-nav" aria-label="もどる"><button type="button" id="kuku-back" class="button quiet">‹ ${back}</button></nav>${inner}</div>`;
const single=(id,label,kind='quiet')=>`<button type="button" id="${id}" class="button ${kind}">${label}</button>`;
// A fixed center-out order gives every question exactly one visually distinct
// piece. Use the same reward art, cropped into nine aligned sections.
const pieceOrder = [4,1,7,3,5,0,8,2,6];
const puzzleImage=item=>new URL('./assets/home/furniture/'+item.id+'.svg',import.meta.url).href;
function puzzleBoard(table,count){
  const item=KUKU_FURNITURE[table-1];
  return `<div class="kuku-puzzle" style="--puzzle-dye:${item.color}">
    <div id="kuku-puzzle-grid" class="kuku-puzzle-grid" role="img" aria-label="パズル ${count} / 9 ピース" style="--puzzle-picture:url('${puzzleImage(item)}')">
    ${Array.from({length:9},(_,i)=>{
      const filled=pieceOrder.indexOf(i)<count;
      return `<span class="kuku-piece ${filled?'is-filled':''}" data-kuku-piece="${i}" aria-hidden="true" style="--piece-x:${i%3*50}%;--piece-y:${Math.floor(i/3)*50}%"><i>•</i></span>`;
    }).join('')}</div>
    <div class="kuku-puzzle-label"><span>かぐの パズル</span><strong id="kuku-piece-count">${count} / 9</strong></div>
  </div>`;
}
function putPiece(n){
  const grid=document.getElementById('kuku-puzzle-grid');
  if(!grid)return;
  grid.querySelector('[data-kuku-piece="'+pieceOrder[n-1]+'"]').classList.add('is-filled','just-filled');
  grid.setAttribute('aria-label','パズル '+n+' / 9 ピース');
  document.getElementById('kuku-piece-count').textContent=n+' / 9';
}


export function kukuRoom({profile,openPanel,heading,on,save,cue,lessMotion,grantSpecimenReward=()=>null}){
  function hub(exit) {
    openPanel('kuku',panelFrame('もどる',`
      <div class="kuku-hero">${crown}<div>${heading('くくの ひろば')}<p>どちらで あそぶ？</p></div></div>
      <div class="kuku-mode-grid">
        <button type="button" id="kuku-practice-mode" class="kuku-mode practice"><span aria-hidden="true">🧩</span><b>れんしゅう</b><small>ヒントは なんどでも<br>パズルで レアかぐ</small></button>
        <button type="button" id="kuku-test-mode" class="kuku-mode test"><span aria-hidden="true">⏱</span><b>テスト</b><small>${KUKU_TEST_SECONDS}びょうで 9もん<br>ヒントなし</small></button>
      </div>`));
    on('kuku-back',exit);
    on('kuku-practice-mode',()=>choose('practice',exit));
    on('kuku-test-mode',()=>choose('test',exit));
  }
  function choose(mode,exit){
    const practice=mode==='practice';
    const cleared=profile.kuku?.cleared??[];
    openPanel('kuku',panelFrame('くくの ひろば',
      `<div class="kuku-hero">${crown}<div>${heading(practice?'くく れんしゅう':'くく テスト')}
      <p>${practice?'こたえると パズルが 1ピース できるよ。かんせいで レアな かぐを ゲット！':KUKU_TEST_SECONDS+'びょうで 9もん。ヒントなしで ちょうせん！'}</p></div></div>
      <h3 class="kuku-prompt">どの だんに する？</h3>
      <div class="kuku-dirs" aria-label="九九の だん">${KUKU_TABLES.map(n=>{
        const has=practice&&cleared.includes(n), gift=KUKU_FURNITURE[n-1];
        return `<button type="button" class="kuku-ticket" id="kuku-table-${n}" aria-label="${n}のだん${has?'、クリアずみ':''}" style="--ribbon:${gift.color}">
          <b>${n}<small>のだん</small></b>${practice?`<span class="kuku-card-art">${furniturePicture(gift)}</span>`:'<span aria-hidden="true">⏱</span>'}
          ${has?'<em>✓ クリア</em>':''}
        </button>`;
      }).join('')}</div>`));
    on('kuku-back',()=>hub(exit));
    for(const n of KUKU_TABLES)on('kuku-table-'+n,()=>{
      cue('step',.82,.08);
      play(startKuku(n),mode,()=>choose(mode,exit),exit);
    });
  }
  function gachaReady({back,onClear}){
    const before=profile.kuku?.gachaTable;
    const table=gachaKukuTable(profile);
    if(before!==table)save();
    const ready=()=>gachaReady({back,onClear});
    openPanel('kuku',panelFrame('たからばこに もどる',`
      <div class="kuku-hero">${crown}<div>${heading('九九の たからばこ')}<p>くじで だんが きまったよ！</p></div></div>
      <div class="kuku-drawn"><span>でた だん</span><strong>${table}<small>のだん</small></strong></div>
      <p class="kuku-rule">${KUKU_TEST_SECONDS}びょうで 9もん、ヒントなし。<br>クリアしたら スクイーズを ${PAID_BATCH_COUNT}こ あけよう！</p>
      ${single('kuku-gacha-start','はじめる','primary')}`));
    on('kuku-back',back);
    on('kuku-gacha-start',()=>play(startKuku(table),'gacha',back,back,()=>{
      // The existing reward transaction saves the coins, prizes and next draw together.
      profile.kuku.gachaTable=null;
      if(onClear?.()===false)profile.kuku.gachaTable=table;
    },ready));
  }
  function testResult(session,passed,back,exit,retry){
    openPanel('kuku',panelFrame('だんを えらぶ',`<div class="kuku-prize">
      ${heading(passed?'テスト クリア！':'じかん ぎれ',session.table+'のだん')}
      <strong class="kuku-result-count">${session.completed} / ${KUKU_PER_TABLE} せいかい</strong>
      <p>${passed?'さいごまで こたえられたね！':'もういちど やってみよう。'}</p>
      ${single('kuku-retry','もういちど','primary')}${single('kuku-more','べつの だんを えらぶ')}${single('kuku-exit','テストを おわる')}
    </div>`));
    on('kuku-back',back);on('kuku-retry',retry);on('kuku-more',back);on('kuku-exit',exit);
  }
  function play(session,mode,back,exit,onClear=null,retry=null){
    const practice=mode==='practice',gacha=mode==='gacha',timed=!practice;
    const max=KUKU_TEST_SECONDS*1000, deadline=performance.now()+max;
    let done=false,initial=true,timer,announced=null;
    const ele=id=>document.getElementById(id);
    const quit=()=>{done=true;clearInterval(timer);back();};
    function timeout(){
      if(done)return;
      done=true;
      clearInterval(timer);
      cue('wrong',.48,.06);
      if(!gacha)return testResult(session,false,back,exit,()=>play(startKuku(session.table),mode,back,exit));
      openPanel('kuku',panelFrame('たからばこに もどる',`<div class="kuku-prize">
        ${heading('じかん ぎれ',session.table+'のだん')}
        <strong class="kuku-result-count">${session.completed} / ${KUKU_PER_TABLE} せいかい</strong>
        <p>コインは へっていないよ。<br>つぎも おなじ だんだよ。</p>
        ${single('kuku-retry','もういちど','primary')}
      </div>`));
      on('kuku-back',back);on('kuku-retry',retry);
    }
    function questionView(){
      if(timed&&performance.now()>=deadline)return timeout();
      const q=makeKukuQuestion(session);if(!q)return;
      const num=session.completed+1;
      openPanel('kuku',panelFrame(gacha?'たからばこに もどる':'だんを えらぶ',
        `<div class="kuku-round ${practice?'with-puzzle':''}${lessMotion?.()?' kuku-still':''}">
        <div class="kuku-caption"><h2 id="dialog-title">${session.table}のだん</h2><b>${num} / ${KUKU_PER_TABLE} もん</b></div>
        ${timed?`<div class="kuku-timer" id="kuku-timer"><time id="kuku-seconds" aria-hidden="true"></time><progress max="${max}" value="${max}" aria-label="テストの のこりじかん"></progress><span class="sr-only" id="kuku-time-announce" role="status" aria-live="polite"></span></div>`:''}
        ${timed?`<div class="kuku-progress" aria-label="${session.completed}もん せいかい">${Array.from({length:KUKU_PER_TABLE},(_,i)=>`<i class="${i<session.completed?'earned':i===session.completed?'now':''}" aria-hidden="true">◆</i>`).join('')}</div>`:''}
        <div class="kuku-question-row">${practice?puzzleBoard(session.table,session.completed):''}
        <div id="kuku-equation" class="kuku-equation" aria-label="${q.a} かける ${q.b} は？"><span>${q.a}</span><i>×</i><span>${q.b}</span><i>＝</i><span id="kuku-result">？</span></div></div>
        <div class="kuku-answers" aria-label="こたえ">${q.options.map(n=>`<button type="button" class="button kuku-answer" id="kuku-answer-${n}">${n}</button>`).join('')}</div>
        <div class="kuku-bottom">${practice?single('kuku-hint','ヒントを みる'):''}<p id="kuku-feedback" role="status" aria-live="polite">${initial?'こたえを タップ！':timed?'つぎも いこう！':'つぎの ピースを ゲットしよう！'}</p></div>
        ${practice?`<div class="kuku-hint" id="kuku-hint-panel" hidden><b>${q.a}こずつ、${q.b}グループ。かぞえて みよう。</b>${dotGroups(q)}</div>`:''}
        </div>`));
      initial=false;
      const equation=ele('kuku-equation');
      clearInterval(timer);
      if(timed){
        const clock=ele('kuku-timer');
        const announce=ele('kuku-time-announce');
        const secondsEl=ele('kuku-seconds');
        const progress=clock.querySelector('progress');
        let prev=-1;
        const tick=()=>{
          if(!equation.isConnected||done){clearInterval(timer);return;}
          const ms=Math.max(0,deadline-performance.now()), remain=Math.ceil(ms/1000);
          if(ms<=0)return timeout();
          progress.value=ms;
          if(prev===remain)return;
          prev=remain;
          secondsEl.textContent='のこり '+remain+' びょう';
          progress.setAttribute('aria-valuetext',remain+'びょう');
          clock.classList.toggle('is-low',remain<=10);
          if(remain!==announced&&(announced===null||[30,10,5].includes(remain))){
            announced=remain;announce.textContent='のこり '+remain+'びょう';
          }
        };
        timer=setInterval(tick,100);tick();
      }
      const showHint=()=>{ele('kuku-hint-panel').hidden=false;ele('kuku-hint').setAttribute('aria-expanded','true');};
      if(practice){
        ele('kuku-hint').setAttribute('aria-controls','kuku-hint-panel');
        ele('kuku-hint').setAttribute('aria-expanded','false');
        on('kuku-hint',()=>{
          const pane=ele('kuku-hint-panel');
          if(pane.hidden){showHint();return;}
          pane.hidden=true;ele('kuku-hint').setAttribute('aria-expanded','false');
        });
      }
      on('kuku-back',quit);
      let settling=false;
      for(const n of q.options)on('kuku-answer-'+n,()=>{
        if(settling||done)return;
        if(timed&&performance.now()>=deadline)return timeout();
        const status=answerKuku(session,q,n);
        if(status==='stale')return;
        const feedback=ele('kuku-feedback');
        if(status==='again'){
          if(practice){
            ele('kuku-answer-'+n).classList.add('is-try');
            ele('kuku-answer-'+n).disabled=true;
            showHint();
          }
          feedback.textContent=practice?'おしい！ ヒントを みて もういちど。':'おしい！ もういちど。';
          cue('wrong',.52,.05);return;
        }
        settling=true;
        if(status==='clear')clearInterval(timer);
        equation.classList.add('is-right');
        ele('kuku-result').textContent=n;
        if(practice)putPiece(session.completed);
        feedback.textContent=status==='clear'?(practice?'パズル かんせい！':'だん クリア！'):(practice?'せいかい！ ピース ＋1':'せいかい！');
        for(const v of q.options){const b=ele('kuku-answer-'+v);b.disabled=true;if(v===n)b.classList.add('is-answer');}
        cue(status==='clear'?'unlock':'step',.83,.08);
        setTimeout(()=>{
          if(!equation.isConnected||done)return;
          if(status==='clear'){
            done=true;
            if(gacha)onClear?.();
            else if(practice)complete(session,back,exit);
            else testResult(session,true,back,exit,()=>play(startKuku(session.table),mode,back,exit));
          } else questionView();
        },timed?105:lessMotion?.()?100:status==='clear'?530:268);
      });
    }
    questionView();
  }
  function complete(session,back,exit){
    const prior={kuku:structuredClone(profile.kuku),shop:structuredClone(profile.shop),treasure:structuredClone(profile.treasure)};
    const won=grantKukuFurniture(profile,session);
    if(!won)return back();
    const {first,item}=won;
    const gift=grantSpecimenReward(profile);
    if(save()===false){
      Object.assign(profile,prior);
      openPanel('kuku',panelFrame('だんを えらぶ',heading('ほぞん できなかったよ')+
        '<p role="alert">ごほうびを のこすために、もういちど ほぞんしよう。</p>'+single('kuku-save-retry','もういちど ほぞん','primary')));
      on('kuku-back',back);on('kuku-save-retry',()=>complete(session,back,exit));return;
    }
    if(first)cue('unbox-rare',.94,.12);
    openPanel('kuku',panelFrame('だんを えらぶ',`<div class="kuku-prize ${first?'new-prize':''}">
      ${heading(session.table+'のだん クリア！', first?'レアかぐ ゲット！':'ぜんぶ せいかい！')}
      <div class="kuku-prize-art" style="--prize:${item.color}">${furniturePicture(item)}<span aria-hidden="true">✦</span></div>
      <h3>${item.name}</h3>
      <p>${first?'おうちの「かぐを おく」から かざれるよ。':'この かぐは もう もっているよ。'}</p>
      ${gift?'<p class="writing-squish-gift">🎁 スクイーズも ゲット！ <strong>'+gift.name+'</strong></p>':''}
      ${single('kuku-more','ほかの だんも やる','primary')}${single('kuku-exit','れんしゅうを おわる')}
    </div>`));
    on('kuku-back',back);on('kuku-more',back);on('kuku-exit',exit);
  }
  return {
    practice:hub,
    gacha:gachaReady,
  };
}
