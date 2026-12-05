import { emptyCombatBeat } from './combat-mix.js?v=30';
import { chainFeelTier, chainTones, toyTones } from './feel-steps.js?v=30';
import { homeRoom } from './home-ui.js?v=30';
import { homeStageCleared, rememberHomeRecruits } from './home-state.js?v=30';
import { battleMoment } from './battle-feel.js?v=30';
import { dotGroups, question, toys, trials, FIELD, worlds } from './worlds.js?v=30';
import {
  BURST_CHARGE, STUDY_CHARGE, MAGIC_RUSH_SECONDS, burstReady, releaseBurst, combatCooldowns, bossAlertKind, stageTechniqueReward, techniqueUnlocks, MAGNET_MILESTONE, bossAlertActive, castleUnderAttack, emptyEffects, learnReward, correctAnswerBonus, newRun, nextWave,
  FORGE_HOLD, DELIVERY_HINT, forgeStep, nextForge, forgeRank, forgeCap, magicLevel, MAGIC_MAX, OTOMO_CAP, starRushActive, fortGuardCount,
  FORT_THRESHOLDS, fortRank, inCastle, isRush, revive, heroMaxHp, escortCount, chestGuardCount, rewardId, setTarget, steer, stopMoving, tally, tick, xpGoal,
} from './engine.js?v=30';
import { renderer,paintShopPreview } from './art.js?v=30';
import { shopRoom } from './shop-ui.js?v=30';
import { applyShopKit } from './shop.js?v=30';
import { persist, readProfile, storyFromBeginning } from './save.js?v=30';
import { canOpen, canOpenBatch, keepsake, LOOT_DIVISOR, openChest, openChestBatch, rarities, stashLoot } from './treasure.js?v=30';
import { drawSpecimen } from './squish-art.js?v=30';
import { toyRoom } from './squish-ui.js?v=30';
import { toyChestSound } from './squish-sound-extra.js?v=30';
import { stagePlan } from './waves.js?v=30';
import { worldPoint } from './viewport.js?v=30';
import { audioMixer } from './audio.js?v=30';
import { ATTACKS, FIELD_BONUSES, CHEST_WARNING, chestCount, fieldChests, nearbyChest, unlockFieldChest } from './field-loot.js?v=30';
import { fieldQuestion } from './field-quiz.js?v=30';
import { gradeAt, kanjiAt, makeKanjiQuestion } from './kanji-quiz.js?v=30';
import { makeMathQuestion } from './math-quiz.js?v=30';
import { kanjiPicture } from './kanji-picture.js?v=30';

const $ = id => document.getElementById(id);
const storage = {
  getItem: key => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};
const profile = readProfile(storage);
let run = profile.run;
let fx = emptyEffects();
let mode = 'title';
let activeQuiz = null;
const recentWords = [];
let sharedKanjiCount = 0;
const fieldsByRun = new WeakMap();
function rememberKanji(quiz) {
  if (quiz.kind !== 'kanji') return;
  recentWords.push(quiz.word);
  if (recentWords.length > 12) recentWords.shift();
}
function regularQuiz(kind, area, rng = Math.random) {
  if (kind.endsWith('-math') || kind === 'continue') return makeMathQuestion(profile.settings, area, rng);
  return question(kind, profile.settings, area, rng, {
    grade: gradeAt(sharedKanjiCount, profile.settings.kanjiGrade),
    direction: sharedKanjiCount % 2 === 0 ? 'reading' : 'kanji',
    seen: recentWords,
  });
}
function rememberRegularQuiz(quiz) {
  rememberKanji(quiz);
  if (quiz.kind === 'kanji') sharedKanjiCount++;
}
let pendingTap = null;
let skippedChest = null;
const FIELD_CHEST_TOUCH = 57, FIELD_CHEST_REENTER = 88;
const audio = audioMixer(() => profile.settings);
const audioReady = audio.unlock;
const { chirp, cue } = audio;
function gachaSound(event,opts={},valid=()=>true){
  if(!profile.settings.sound||document.hidden||!valid())return;
  const context=audioReady();
  const fire=()=>{if(profile.settings.sound&&!document.hidden&&valid())toyChestSound(context,event,{...opts,output:audio.effectsOutput()});};
  if(context?.state==='running')fire();
  else if(context?.state==='suspended')void context.resume().then(fire).catch(()=>{});
}
let lastFrame = 0;
let lag = 0;
let bannerUntil = 0;
let magnetNoticeRun=null, magnetNoticeUntil=0, magnetBase=0, magnetXpBase=0;
let lastSave = 0;
let saveAvailable = true;
let needsDraw = true;
const down = new Set();
const canvas = $('field');
const dialog = $('dialog');
const panel = $('panel');
const painter = renderer(canvas, () => { needsDraw = true; }, $('minimap'));
const mediaMotion = matchMedia('(prefers-reduced-motion: reduce)');
const forgeButton=$('forge');
let forgePress=null, forgeProgress=0;

function save() {
  profile.run = run;
  rememberHomeRecruits(profile,run);
  saveAvailable = persist(storage, profile);
  return saveAvailable;
}
function halfMotion() {
  return profile.settings.motion === 'soft' || mediaMotion.matches;
}
function setText(el, value) {
  const next = String(value);
  if (el.textContent !== next) el.textContent = next;
}
function updateFieldBuffs() {
  const speed=Math.max(0,Math.ceil((run.chestSpeedUntil??0)-run.elapsed));
  const xp=Math.max(0,Math.ceil((run.chestXpUntil??0)-run.elapsed));
  $('field-buffs').hidden=!speed&&!xp;
  $('speed-buff').hidden=!speed;
  $('xp-buff').hidden=!xp;
  if(speed)setText($('speed-buff'),'➤ はやさ UP　'+speed+'びょう');
  if(xp)setText($('xp-buff'),'✦ ビーズ 2ばい　'+xp+'びょう');
}
function syncBossWarning() {
  const show=!!run&&mode==='play'&&bossAlertActive(run);
  const overlay=$('boss-warning');
  if(overlay.hidden===!show)return;
  overlay.classList.toggle('calm',halfMotion());
  if(show){
    const mid=bossAlertKind(run)==='midboss';
    setText($('warning-title'),mid?'MID BOSS!':'RUSH ＋ BOSS!');
    setText($('warning-subtitle'),mid?'なかボスが くる！':'ボスと てきが おしよせる！');
    overlay.setAttribute('aria-label', $('warning-subtitle').textContent);
  }
  overlay.hidden=!show;
}
let bossShakeTimer;
function bossShake(entering) {
  if(halfMotion())return;
  canvas.classList.remove('boss-kick','boss-land');
  void canvas.offsetWidth; // restart the short hit without moving the input controls
  canvas.classList.add(entering?'boss-land':'boss-kick');
  clearTimeout(bossShakeTimer);
  bossShakeTimer=setTimeout(()=>canvas.classList.remove('boss-kick','boss-land'),620);
}
function syncCastleWarning() {
  const active = mode === 'play' && run && castleUnderAttack(run, fx);
  const warning = $('castle-warning');
  if (warning.hidden === !active) return;
  warning.hidden = !active;
  $('battle').classList.toggle('castle-under-attack', Boolean(active));
}
function readout() {
  syncCastleWarning();
  if (!run) return;
  updateFieldBuffs();syncBossWarning();
  setText($('world-name'), worlds[run.area].name);
  setText($('wave'), '●'.repeat(run.wave+1)+'○'.repeat(2-run.wave));
  $('wave').classList.toggle('wave-rush',isRush(run));
  $('battle').classList.toggle('under-rush',isRush(run));
  $('battle').classList.toggle('low-castle',run.hp<=run.maxHp*.28);
  $('wave').setAttribute('aria-label',['はじめ','なかボス','おおボス'][run.wave]);
  $('hp').max = run.maxHp;
  $('hp').value = run.hp;
  const hero = $('hero-hp');
  hero.max = heroMaxHp(run);
  hero.value = run.heroHp ?? hero.max;
  const near=nearbyChest(run);
  const button=$('field-chest'), count=chestCount(run), time=$('field-chest-time');
  button.hidden = mode!=='play'||!near;
  const warning=near&&near.left<=CHEST_WARNING;
  time.hidden=!warning;
  button.classList.toggle('chest-expiring',Boolean(warning));
  setText($('field-chest-note'),near?.id===skippedChest?'はなれて ふれなおす':'ふれると カギの もんだい');
  if(warning)setText(time,'あと '+Math.ceil(near.left)+'びょう');
  setText($('field-chest-count'),'🔑 にわ '+count.total+' ・あけた '+count.opened);
  setText($('tech-list'),['✧ ひっかき',...Object.entries(ATTACKS).filter(([key])=>run.techs?.[key]).map(([key,a])=>a.icon+' '+a.name+(run.techs[key]===2?' Ⅱ':''))].join('　'));
  $('battle').classList.toggle('hero-low',hero.value<=hero.max*.3);
  setText($('crew-summary'),'🛡 おしろ '+(chestGuardCount(run)+fortGuardCount(run))+'　🐾 おとも '+escortCount(run));
  setText($('hp-label'), Math.ceil(run.hp));
  setText($('coins'), run.coins);
  setText($('cargo'), run.cargo);
  $('cargo').closest('.wallet').classList.toggle('carrying', run.cargo > 0);
  const goalFort = FORT_THRESHOLDS[fortRank(run.deposited)];
  const countdown = !goalFort ? '' : ' まもりねこ まで あと ' + (goalFort - run.deposited) + ' コイン';
  const waveDone = run.spawned >= tally(run) && !run.enemies.length;
  const home = inCastle(run.player);
  const returnButton = $('castle-home');
  returnButton.classList.toggle('loaded', run.cargo > 0 || waveDone);
  setText(returnButton, '🏰');
  returnButton.setAttribute('aria-label', 'おしろへ もどる' + countdown);
  $('castle-tools').hidden = mode !== 'play' || !home;
  returnButton.title = countdown.trim();
  const goal = xpGoal(run.level);
  setText($('level'), 'Lv ' + run.level);
  $('xp').max = goal || 1;
  $('xp').value = goal ? run.xp : 1;
  $('xp').setAttribute('aria-valuetext',goal?run.xp+' / '+goal:'さいこう レベル');
  const studyReady = run.study >= STUDY_CHARGE;
  $('study').disabled = mode !== 'play' || !studyReady || !!run.magicRush;
  $('study').classList.toggle('ready', studyReady && !run.magicRush);
  const meter=$('study-meter');
  meter.max=run.magicRush?MAGIC_RUSH_SECONDS:STUDY_CHARGE;
  meter.value=run.magicRush?run.blessing:run.study;
  setText($('study-charge'),run.magicRush?'パワーアップ中！':studyReady?'こたえて はつどう':'チャージ中');
  const ready=burstReady(run);
  $('burst').disabled=mode!=='play'||!ready;
  $('burst').classList.toggle('ready',ready);
  $('burst-meter').value=run.charge;
  setText($('burst-charge'),ready?'おして はつどう！':'チャージ中');
  $('battle').classList.toggle('soft-motion',halfMotion());
  renderCooldowns();
  const chainBadge=$('chain');
  chainBadge.hidden = run.chain < 2;
  chainBadge.dataset.feel=chainFeelTier(run.chain);
  const toward=run.chain%MAGNET_MILESTONE;
  $('chain').classList.toggle('chain-near',toward>=40);
  setText($('chain'),run.chain+' れんさ'+(toward>=25?'　◉ あと '+(MAGNET_MILESTONE-toward):''));
  $('chain').setAttribute('aria-label',run.chain+' れんさ。コインが あつまるまで あと '+(MAGNET_MILESTONE-toward)+' れんさ');
  const cargoHint=$('cargo-warning');
  const magic=Math.ceil(magicLevel(run)), low=magic<=26;
  const chargeNode=$('magic-meter');
  chargeNode.value=magic;
  chargeNode.setAttribute('aria-valuetext',magic+'%');
  $('magic-hud').classList.toggle('low',low);
  setText($('magic-label'),magic===0?'まほう はんぶん':magic+'%');
  const rush=starRushActive(run);
  $('otomo-rush').hidden=!rush;
  if(rush)setText($('otomo-rush'),'★ はやさ UP！ '+Math.ceil(run.starRushUntil-run.elapsed)+'びょう');
  cargoHint.hidden=home||mode!=='play'||(run.cargo<DELIVERY_HINT&&!low);
  setText(cargoHint,low?'おしろで まほうを まんたんに！':'おしろに コインを とどけよう！');
  $('battle').classList.toggle('loaded-coin',!cargoHint.hidden);
  for(const key of ['power','friend','castle']){
    const rank=forgeRank(run,key);
    setText($('rank-'+key),rank+'/'+Math.max(rank,forgeCap(run,key)));
  }
  const next=nextForge(run);
  forgeButton.disabled=mode!=='play'||!home||!next||run.coins<next.cost;
  const shortName={power:'まもり兵の こうげき',friend:'まもり兵の はんい',castle:'おしろの たいきゅう'};
  $('forge-next').textContent=!next?(run.wave===2?'このステージの さいこうLv':'つぎの なみで Lvが ひらく'):!home?'おしろに もどると つよくできる':
    'つぎ：'+shortName[next.key]+'　◉ '+next.cost+(run.coins<next.cost?'（あと '+(next.cost-run.coins)+'）':'');
  const followers=escortCount(run);
  setText($('otomo-label'),'★ オトモ '+followers+' / '+OTOMO_CAP);
  setText($('otomo-tip'),followers<OTOMO_CAP?'ほしを とると すぐ ふえる':'つぎの ほしで はやさと ゲージ UP！');
}
let cooldownStamp='', readyRun=null, previousBurstReady=false, pendingReadyCue=false;
function renderCooldowns(){
  const root=$('cooldowns'), rows=combatCooldowns(run);
  const stamp=rows.map(r=>r.key).join(',');
  if(stamp!==cooldownStamp){
    cooldownStamp=stamp;
    root.replaceChildren(...rows.map(({key,label})=>{
      const span=document.createElement('span'), icon=document.createElement('i');
      span.className='cooldown';span.title=label;span.setAttribute('aria-label',label);
      icon.textContent=key==='scratch'?'🐾':key==='spell'?'🔮':(ATTACKS[key]?.icon??'✧'); icon.setAttribute('aria-hidden','true');
      span.append(icon);return span;
    }));
  }
  rows.forEach((row,i)=>root.children[i]?.style.setProperty('--fill',row.progress.toFixed(2)));
  if(run.magicRush)$('study-meter').value=run.blessing;
}
function syncBurstCue(){
  if(readyRun!==run){readyRun=run;previousBurstReady=burstReady(run);pendingReadyCue=false;return;}
  const ready=burstReady(run);
  if(ready&&!previousBurstReady)pendingReadyCue=true;
  if(!ready)pendingReadyCue=false;
  previousBurstReady=ready;
  if(ready&&pendingReadyCue&&mode==='play'){pendingReadyCue=false;cue('burst-ready',1,0);}
}
const topBackTargets='#home-talk-back,#home-gift-back,#home-back,#shop-cancel,#shop-back,#toy-back,#gallery-back,#batch-done,#chest-back,#new-story-back,#book-back,#trial-back,#settings-back,#close-map,#keep-run,#status-back,#loss-title,#reward-home,#go-back,#quiz-back,#reveal-next,#field-reward-next';
function topBackButton(){
  for(const selector of topBackTargets.split(',')){
    const found=panel.querySelector(selector);
    if(found)return found;
  }
  return null;
}
function topFight(){
  activeQuiz=null;
  if(run) returnToRun();
  else if(profile.unlocked)map();
  else startRun(0);
}
function showStatus(){
  openPanel('status',heading('もちおうの つよさ')+
    '<div class="status-cards"><div>🐱<strong>Lv '+run.level+'</strong><span>もちおう</span></div>'+
    '<div>🔮<strong>'+Object.keys(run.techs??{}).length+'</strong><span>まほう</span></div>'+
    '<div>🐾<strong>'+escortCount(run)+'</strong><span>おとも</span></div></div>'+
    '<p class="status-tech">'+['🐾 ひっかき',...Object.entries(ATTACKS).filter(([k])=>run.techs?.[k]).map(([k,a])=>a.icon+' '+a.name+' '+(run.techs[k]===2?'★★':'★'))].join('　')+'</p>'+
    '<p class="muted">レベルと まほうの ★ は、つぎの ステージで リセット。おぼえた まほうは のこるよ。</p>'+button('status-back','もどる'));
  on('status-back',resume);
}
function stopForge() {
  const id=forgePress;
  forgePress=null;
  forgeProgress=0;
  $('forge-meter').value=0;
  forgeButton.classList.remove('holding');
  if(typeof id==='number' && forgeButton.hasPointerCapture(id)) forgeButton.releasePointerCapture(id);
}
function startForge(id) {
  if(forgeButton.disabled||forgePress!==null||mode!=='play')return false;
  stopInput();
  forgePress=id;
  forgeButton.classList.add('holding');
  audioReady();
  return true;
}
function workForge(dt) {
  if(forgePress===null)return;
  if(forgeButton.disabled||!inCastle(run.player)){stopForge();return;}
  forgeProgress+=dt/FORGE_HOLD;
  if(forgeProgress>=1){
    const key=forgeStep(run,fx);
    if(!key){stopForge();return;}
    forgeProgress-=1;
    if(forgePress==='field' && pendingTap)pendingTap.forged=true;
    save();
    chirp(key==='power'?[392,523,784]:key==='friend'?[440,587,698]:[330,440,660],.054);
    readout();
    if(forgeButton.disabled){stopForge();return;}
  }
  $('forge-meter').value=forgeProgress;
}
function clearTap() {
  if(forgePress==='field')stopForge();
  const id = pendingTap?.id;
  pendingTap = null;
  if (id !== undefined && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
}
function stopInput() {
  stopForge();
  clearTap();
  down.clear();
  if (run) stopMoving(run);
}
function toast(message, seconds = 3) {
  setText($('banner'), message);
  bannerUntil = (run?.elapsed ?? 0) + seconds;
}
function redraw() {
  if (!run || $('battle').hidden) return;
  painter.resize();
  painter.draw(run, fx, halfMotion(), down.size > 0);
  needsDraw = false;
}
function setBattle(view) {
  $('landing').hidden = view;
  $('battle').hidden = !view;
  if (view) redraw();
}
function closePanel() {
  if (dialog.open) dialog.close();
}
function openPanel(state, inner) {
  stopInput();
  mode = state;
  audio.clearCombat();
  if (state==='lost'||state==='reward'||state==='reveal') audio.play('title');
  dialog.dataset.mode = state;
  panel.innerHTML = inner;
  const ownsNav=state.startsWith('home') || Boolean(panel.querySelector('[data-own-top-nav]'));
  const top=topBackButton();
  const useTop=!!top&&!ownsNav && !['quiz','reveal','field-reward','pause','lost','reward'].includes(state);
  $('overlay-nav').hidden=!useTop;
  if(useTop)top.dataset.topDuplicate='';
  $('overlay-fight').hidden=!useTop||state==='map'||state==='trial';
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (panel.querySelector('[autofocus]') || panel.querySelector('button'))?.focus();
  readout();
}
function heading(title, detail = '') {
  return '<div class="panel-head"><h2 id="dialog-title">' + title + '</h2></div>' + (detail ? '<p class="panel-copy">' + detail + '</p>' : '');
}
function button(id, label, primary = false) {
  return '<button type="button" id="' + id + '" class="button ' + (primary ? 'primary' : 'quiet') + '">' + label + '</button>';
}
function on(id, action) {
  $(id).addEventListener('click', action);
}
function home() {
  mode = 'title';
  audio.play('title');
  activeQuiz = null;
  stopInput();
  closePanel();
  setBattle(false);
  $('start').innerHTML = (run ? 'つづきから' : 'あそぶ') + ' <span aria-hidden="true">›</span>';
  save();
}
function resume() {
  activeQuiz = null;
  mode = 'play';
  audio.play('battle');
  lag = 0;
  lastFrame = 0;
  setBattle(true);
  closePanel();
  readout();syncBurstCue();
}
function returnToRun() {
  setBattle(true);
  if (run.outcome === 'lost') showLoss();
  else if (run.outcome === 'wave') continueWave();
  else if (run.outcome === 'finish') showReward(false);
  else {
    resume();
    if (run.elapsed === 0) toast(run.area===0 && run.wave===0 ? 'たからばこは ばしょが かわるよ。ちずを みて さがそう！' : stagePlan(run).cue,7);
  }
}
function startRun(area, trial = null) {
  skippedChest=null;
  audioReady();
  run = newRun(area, trial, Date.now(),profile.magicUnlocks);
  applyShopKit(profile,run);
  fx = emptyEffects();
  lastSave = 0;
  toast('');
  save();
  returnToRun();
}
function map() {
  const cards = worlds.map((world, area) => {
    const locked = area > profile.unlocked;
    return '<button type="button" class="world-card" data-area="' + area + '"' + (locked ? ' disabled' : '') +
      '><img src="./assets/paw.svg" alt="" style="background:' + world.lawn + '"><strong>' + world.name +
      '</strong><small>' + (locked ? 'まだ いけないよ' : stagePlan({area,wave:0,trial:null}).name) + '</small></button>';
  }).join('');
  const bonus = profile.complete ? button('go-trials', 'クリアごの チャレンジ', true) : '';
  openPanel('map', heading('どこを まもる？') + '<div class="world-grid">' + cards +
    '</div><div class="row-actions">' + bonus + button('close-map', 'タイトル') + '</div>');
  panel.querySelectorAll('[data-area]:not(:disabled)').forEach(node => node.onclick = () => startRun(Number(node.dataset.area)));
  if ($('go-trials')) on('go-trials', () => trialMap(0));
  on('close-map', home);
}
function trialMap(area) {
  const cards = trials.map((trial, index) => {
    const found = profile.collection.includes(18 + area * 3 + index);
    return '<button type="button" class="world-card" data-trial="' + index + '"><strong>' + trial.name +
      '</strong><small>' + trial.hint + '</small>' + (found ? '<small>スクイーズ みつけた！</small>' : '') + '</button>';
  }).join('');
  const selector = worlds.map((world, index) => '<option value="' + index + '"' +
    (index === area ? ' selected' : '') + '>' + world.name + '</option>').join('');
  openPanel('trials', heading('チャレンジ') + '<div class="settings"><label>ばしょ<select id="trial-area">' +
    selector + '</select></label></div><div class="world-grid">' + cards + '</div>' + button('trial-back', 'もどる'));
  $('trial-area').onchange = event => trialMap(Number(event.target.value));
  panel.querySelectorAll('[data-trial]').forEach(node => node.onclick = () => startRun(area, Number(node.dataset.trial)));
  on('trial-back', map);
}
function pause() {
  if (mode !== 'play') return;
  stopInput();
  save();
  openPanel('pause', heading('ひとやすみ', saveAvailable ? 'もちおうは ここで まってるよ。' : 'このブラウザでは つづきを ほぞんできません。') +
    button('go-back', 'つづける', true) + '<div class="row-actions">' + button('pause-settings', 'せってい') +
    button('to-title', 'タイトル') + button('choose-again', 'ばしょを えらびなおす') + '</div>');
  on('go-back', resume);
  on('pause-settings', () => settings('pause'));
  on('to-title', home);
  on('choose-again', () => openRestart());
}
function openRestart() {
  openPanel('restart', heading('ばしょを えらびなおす？', 'いまの たたかいを おわります。あつめた スクイーズは のこります。') +
    button('do-restart', 'えらびなおす') + button('keep-run', 'たたかいに もどる', true));
  on('do-restart', () => { run = null; save(); setBattle(false); map(); });
  on('keep-run', resume);
}
function settings(before) {
  const options = (list, current) => list.map(([value, name]) => '<option value="' + value + '"' +
    (String(value) === String(current) ? ' selected' : '') + '>' + name + '</option>').join('');
  const cfg = profile.settings;
  openPanel('settings', heading('せってい') + '<div class="settings">' +
    '<label>さんすう<select id="math">' + options([['auto','ステージに あわせる'],['10','こたえが 10 まで'],['20','こたえが 20 まで'],['hard','激ムズ！ 3つの かず']], cfg.math) + '</select></label>' +
    '<label>ラッシュ・たからばこの かんじ<select id="kanji">' + options([[0,'ださない'],[25,'すくなめ'],[50,'はんぶん'],[75,'おおめ'],[100,'かんじだけ']], cfg.kanji) + '</select></label>' +
    '<label>かんじの レベル<select id="kanji-grade">' + options([['mixed','1ねんせい と 2ねんせい'],['all','1〜3ねんせい（激ムズ！あり）'],['1','1ねんせい だけ'],['2','2ねんせい だけ'],['3','激ムズ！ 3ねんせい']], cfg.kanjiGrade) + '</select></label>' +
    '<label>こうかおん<select id="sound">' + options([['false','ならさない'],['true','ならす']], cfg.sound) + '</select></label>' +
    '<label>BGM<select id="bgm">' + options([['false','ならさない'],['true','ならす']], cfg.bgm) + '</select></label>' +
    '<label>うごきの えんしゅつ<select id="motion">' + options([['system','iPadの せっていに あわせる'],['soft','ひかえめ']], cfg.motion) + '</select></label>' +
    '</div><p class="music-credit">音楽：<a href="https://maou.audio/" target="_blank" rel="noopener noreferrer">魔王魂</a>（森田交一）</p>' +
    '<div class="row-actions settings-actions">' + button('settings-back', 'もどる', true) + button('settings-new-story','はじめから') + '</div>');
  $('math').onchange = event => { cfg.math = event.target.value; save(); };
  $('kanji').onchange = event => { cfg.kanji = Number(event.target.value); save(); };
  $('kanji-grade').onchange = event => { cfg.kanjiGrade = event.target.value; save(); };
  $('sound').onchange = event => { cfg.sound = event.target.value === 'true'; audioReady(); save(); };
  $('bgm').onchange = event => { cfg.bgm = event.target.value === 'true'; audioReady(); save(); };
  $('motion').onchange = event => { cfg.motion = event.target.value; save(); };
  on('settings-new-story', () => confirmNewStory(before));
  on('settings-back', () => {
    if (before === 'pause') { mode = 'play'; pause(); } else home();
  });
}
function confirmNewStory(before) {
  openPanel('new-story', heading('はじめから あそぶ？',
    'いまの たたかいと、ひらいた ステージと まほうは リセットされます。ずかん・スクイーズ・おみせの もちもの・コイン・ジェム・せっていは のこります。') +
    '<div class="row-actions settings-actions">' + button('new-story-back','やめる',true) +
    button('new-story-confirm','はじめから あそぶ') + '</div><p id="reset-feedback" class="feedback" role="status"></p>');
  on('new-story-back',()=>settings(before));
  on('new-story-confirm',()=>{
    const first=newRun(0);applyShopKit(profile,first);
  const next=storyFromBeginning(profile,first);
    // Store the replacement before switching the live slot.
    if(!persist(storage,next)){
      $('reset-feedback').textContent='セーブできないため、いまの たたかいは そのままです。';
      return;
    }
    Object.assign(profile,next);
    run=first;fx=emptyEffects();lastSave=0;skippedChest=null;
    toast('');
    returnToRun();
    cue('clear',.78);
  });
}
function showBook(before, area = Math.min(run?.area ?? 0, worlds.length - 1), returnParent=null) {
  const items = toys.filter(item => item.area === area);
  const filter = worlds.map((world, index) => '<option value="' + index + '"' +
    (index === area ? ' selected' : '') + '>' + world.name + '</option>').join('');
  const tiles = items.map(item => {
    const found = profile.collection.includes(item.id);
    const content = '<canvas width="108" height="92" data-art="' + item.id + '" aria-hidden="true"></canvas><strong>' +
      (found ? item.name : '？？？') + '</strong><small>' + item.condition.split('・')[1] + '</small>';
    return found ? '<button type="button" class="toy-card" data-toy="' + item.id + '" aria-label="' + item.name +
      'を ぷにぷにする">' + content + '</button>' : '<div class="toy-card locked">' + content + '</div>';
  }).join('');
  openPanel('book', heading('クリアの ごほうび', profile.collection.length + ' / ' + toys.length + '　ここにある スクイーズは こわれないよ。') +
    '<div class="row-actions">'+button('show-enemy-book','もっている スクイーズ',true)+button('chest-from-book','たからばこを あける')+'</div>'+
    '<div class="settings"><label>ばしょ<select id="book-area">' + filter + '</select></label></div>' +
    '<div class="book-grid">' + tiles + '</div>' + button('book-back', returnParent?'ぷにぷにに もどる':'ごほうびに もどる', true));
  for (const preview of panel.querySelectorAll('[data-art]')) drawSpecimen(preview,keepsake(toys[Number(preview.dataset.art)]),{tiny:true});
  for (const tile of panel.querySelectorAll('[data-toy]')) tile.onclick=()=>toyUI.room(keepsake(toys[Number(tile.dataset.toy)]),before,false,()=>showBook(before,area,returnParent));
  $('book-area').onchange = event => showBook(before, Number(event.target.value),returnParent);
  on('show-enemy-book',()=>returnParent?returnParent():toyUI.gallery(before,area));
  on('chest-from-book',()=>toyUI.chest(before,()=>showBook(before,area,returnParent)));
  on('book-back', () => {
    if(returnParent)returnParent();
    else if (before==='reward') showReward(false);
    else toyUI.gallery(before,area);
  });
}
function showLoss() {
  cue('loss');
  save();
  openPanel('lost', heading('おしろが ピンチ！', 'もちおうと、おしろを げんきに しよう。') +
    button('continue', 'こたえて おしろを ふっかつ', true) + button('retry-area', 'さいしょから やりなおす') + button('loss-title', 'タイトル'));
  on('continue', () => ask('continue'));
  on('retry-area', () => startRun(run.area, run.trial));
  on('loss-title', home);
}
function ask(key) {
  const allowed = key === 'continue' ? mode === 'lost' : key==='study' && mode==='play' && run.study>=STUDY_CHARGE;
  if (!allowed) return;
  const kind = key === 'study' ? (kanjiAt(run.studyCount, profile.settings.kanji) ? 'rush-kanji' : 'rush-math') : key;
  const quiz = regularQuiz(kind, run.area);
  rememberRegularQuiz(quiz);
  activeQuiz = { key, quiz };
  const reward = key === 'continue' ? 'おしろを げんきに' : 'まほうラッシュ！';
  renderQuiz(reward,quiz);
}
const BATCH_QUESTIONS=8;
function askChest(source,before,count=1,focus=null) {
  const batch=count===10;
  if(mode!=='chest' || (batch&&focus) || !(batch?canOpenBatch(profile,run,source,count):canOpen(profile,run,source,focus)))return;
  activeQuiz={key:'chest',quiz:null,source,before,count,focus,answered:0,seen:new Set(), seed:Math.floor(Math.random()*4294967296)};
  nextToyQuestion();
}
function nextToyQuestion() {
  const pending=activeQuiz;
  const kind = kanjiAt(profile.toyQuestionCount + pending.answered, profile.settings.kanji) ? 'chest-kanji' : 'chest-math';
  const rng=()=>{
    pending.seed=(Math.imul(pending.seed,1664525)+1013904223)>>>0;
    return pending.seed/4294967296;
  };
  let quiz;
  for(let i=0;i<32;i++){
    quiz=regularQuiz(kind,run?.area??profile.unlocked,rng);
    if(!pending.seen.has(quiz.label)) break;
  }
  pending.seen.add(quiz.label);
  rememberRegularQuiz(quiz);
  pending.quiz=quiz;
  pending.resolving=false;
  renderQuiz(pending.count===10?'10こぶんの カギ':'たからばこの カギ',quiz,true,pending.count===10?pending.answered:null);
}
function askFieldChest(chest=null) {
  if(mode!=='play'||!run||run.outcome!=='play')return;
  const here=nearbyChest(run);
  if(!here || (chest && here.id!==chest.id))return;
  if (!fieldsByRun.has(run)) fieldsByRun.set(run,new Map());
  const questions=fieldsByRun.get(run);
  const quizKey=run.wave+':'+here.id+':'+profile.settings.kanjiGrade;
  if (!questions.has(quizKey)) {
    const next=fieldQuestion(run.area,run.wave,here.id,profile.settings,Math.random,recentWords);
    questions.set(quizKey,next);
    rememberKanji(next);
  }
  const quiz=questions.get(quizKey);
  const {tx,ty}=run.player;
  const onward=Math.hypot(tx-here.x,ty-here.y)>=FIELD_CHEST_REENTER ? {x:tx,y:ty} : null;
  activeQuiz={key:'field',quiz,chest:here.id,onward};
  cue('unlock');
  renderQuiz('にわの たからばこ',quiz,true);
}
function techReveal(tech) {
  if(!tech)return '';
  const a=ATTACKS[tech.key], icons=Object.values(ATTACKS).map(v=>'<i>'+v.icon+'</i>').join('');
  return '<div class="tech-reveal'+(halfMotion()?' calm':'')+'" style="--tech:'+a.color+'">'+
    '<div class="tech-window" aria-hidden="true"><div>'+icons+icons+'<i>'+a.icon+'</i></div></div>'+
    '<div><strong>'+a.name+(tech.rank>1?' Ⅱ':'')+'</strong>'+
    '<small>'+a.category+' ・ '+a.detail+'</small></div></div>';
}
function fieldBonusReveal(extra) {
  if(!extra)return '';
  const icons=Object.values(FIELD_BONUSES).map(v=>'<i>'+v.icon+'</i>').join('');
  return '<div class="tech-reveal field-bonus-reveal'+(halfMotion()?' calm':'')+'" data-reward="'+extra.key+'" style="--tech:'+extra.color+'">'+
    '<div class="tech-window" aria-hidden="true"><div>'+icons+icons+icons+icons+'<i>'+extra.icon+'</i></div></div>'+
    '<div><strong>'+extra.name+'</strong><small>'+extra.detail+'</small></div></div>';
}
function showFieldReward(gain) {
  const b=gain.bonus;
  const benefits=['コイン ＋'+(gain.extra?.key==='coins'?b.coins:gain.coins+b.coins)];
  if (b.castleHp>0) benefits.push('おしろ ＋'+Math.ceil(b.castleHp));
  if (b.heroHp>0) benefits.push('もちおう ＋'+Math.ceil(b.heroHp));
  if (b.xp>0) benefits.push('けいけんち ＋'+b.xp);
  const title=gain.technique?'あたらしい わざ！':gain.extra?'ボーナス チャンス！':'たからばこ オープン！';
  const detail=gain.technique?'わざは たたかいで じどうで でるよ。':gain.extra?'わざが そろった！ きょうかの かわりに ごほうび！':'せいかい！ たたかいの たすけに なるよ。';
  openPanel('field-reward', heading(title,detail) +
    techReveal(gain.technique) + fieldBonusReveal(gain.extra) + ((gain.castleGuard||gain.escort)?'<ul class="recruit-list">'+
    (gain.castleGuard?'<li class="castle-recruit">🛡 おしろの まもりねこ ＋1</li>':'') +
    (gain.escort?'<li class="escort-recruit">🐾 もちおうの おとも ＋1</li>':'') +
    '</ul>':'') + '<ul class="reveal-benefits quiz-perks">'+benefits.map(v=>'<li>'+v+'</li>').join('')+'</ul>' +
    button('field-reward-next','たたかいに もどる',true));
  on('field-reward-next',resume);
}
function quizQuestion(quiz) {
  const terms=quiz.terms??[quiz.left,quiz.right];
  const ops=quiz.ops??[quiz.op];
  if(quiz.kind!=='math'||!terms.every(v=>Number.isInteger(v)&&v>=0&&v<=20))return '<p class="question">'+quiz.label+'</p>';
  const operand=n=>'<span class="math-operand"><span>'+n+'</span><span class="math-dots" aria-hidden="true">'+
    dotGroups(n).map(count=>'<span class="dot-five">'+Array.from({length:5},(_,i)=>'<i class="'+(i<count?'pip filled':'pip')+'"></i>').join('')+'</span>').join('')+
    '</span></span>';
  const shown=terms.map((n,i)=>(i?'<span>'+ops[i-1]+'</span> ':'')+operand(n)).join(' ');
  return '<p class="question dot-question" aria-label="'+quiz.label+'">'+shown+' <span>＝</span> <span>？</span></p>';
}
function hintCard(quiz) {
  if (!quiz.hint) return '';
  const {example,alt}=quiz.hint;
  return '<div class="quiz-help"><button type="button" id="quiz-hint" class="button quiet" aria-controls="hint-card" aria-expanded="false">💡 ヒントを みる</button>'+
    '<div id="hint-card" class="hint-card" hidden>'+kanjiPicture(quiz)+
    '<div class="hint-body"><strong>えを みて かんがえよう</strong>'+
    '<p>'+example.replace('□','<span class="hint-blank">？</span>')+'</p>'+
    '<p class="hint-caption">'+alt+'</p>'+
    '<button type="button" id="hint-answer" class="button quiet" aria-controls="hint-word" aria-expanded="false">ことばを たしかめる</button>'+
    '<p id="hint-word" class="hint-word" hidden><ruby>'+quiz.word+'<rt>'+quiz.kana+'</rt></ruby></p></div></div></div>';
}
function showHint() {
  $('hint-card').hidden=false;
  $('quiz-hint').setAttribute('aria-expanded','true');
  $('quiz-hint').hidden=true;
}
function renderQuiz(reward,quiz,bigKey=false,batchProgress=null) {
  const ready=batchProgress??0;
  const stars=batchProgress===null?'':('<span class="quiz-shards" aria-hidden="true">'+Array.from({length:BATCH_QUESTIONS},(_,i)=>'<i'+(i<ready?' class="lit"':'')+'>✦</i>').join('')+'</span>');
  openPanel('quiz', heading(reward,
    quiz.prompt || (quiz.kind === 'kanji' ? 'いろの ついた じは、なんて よむ？' : 'こたえを えらんでね')) +
    (quiz.badge?'<strong class="quiz-badge">'+quiz.badge+'</strong>':'')+
    (batchProgress===null && activeQuiz && (activeQuiz.originalQuiz || !quiz.badge)?
      '<button type="button" class="button quiet quiz-choice-difficulty" id="quiz-hard">'+(activeQuiz.originalQuiz?'‹ ふつうの もんだい':'🔥 激ムズ！を えらぶ')+'</button>':'')+
    (batchProgress===null?'':'<div class="batch-quiz-status"><strong id="batch-question">'+(batchProgress+1)+' / '+BATCH_QUESTIONS+' もんめ</strong>'+
    '<progress max="'+BATCH_QUESTIONS+'" value="'+batchProgress+'" aria-label="せいかいした かず"></progress></div>') +
    (bigKey&&batchProgress===null&&!quiz.hint?'<div class="quiz-key" aria-hidden="true"><i></i></div>':'')+
    quizQuestion(quiz)+'<div class="answers">' +
    quiz.options.map((value, index) => '<button type="button" class="button quiet" data-answer="' + index + '">' + value + '</button>').join('') +
    '</div>'+hintCard(quiz)+'<div id="quiz-response" class="quiz-response'+(halfMotion()?' calm':'')+'" data-tier="'+(ready>=5?2:ready>=2?1:0)+'"><span class="quiz-signal" aria-hidden="true">✦</span><p id="feedback" class="feedback" aria-live="polite"></p>'+stars+'</div>' + button('quiz-back', activeQuiz?.key==='chest'?'やめる（コインは へらない）':'あとで'));
  for (const choice of panel.querySelectorAll('[data-answer]')) {
    choice.onclick = () => answer(choice, quiz.options[Number(choice.dataset.answer)], quiz);
  }
  if(quiz.hint) {
    on('quiz-hint', () => { showHint(); $('hint-answer').focus({preventScroll:true}); });
    on('hint-answer', () => {
      $('hint-word').hidden=false;
      $('hint-answer').setAttribute('aria-expanded','true');
    });
  }
  if($('quiz-hard'))on('quiz-hard',()=>{
    const pending=activeQuiz;
    if(!pending||pending.quiz!==quiz||pending.resolving)return;
    if(pending.originalQuiz){pending.quiz=pending.originalQuiz;delete pending.originalQuiz;}
    else{
      pending.originalQuiz=quiz;
      pending.quiz=quiz.kind==='kanji'?makeKanjiQuestion({grade:3,direction:quiz.direction,seen:recentWords}):
        makeMathQuestion({...profile.settings,math:'hard'},run?.area??0);
      rememberKanji(pending.quiz);
    }
    renderQuiz(reward,pending.quiz,bigKey,batchProgress);
  });
  on('quiz-back', leaveQuiz);
}
function leaveQuiz() {
  const pending=activeQuiz;
  activeQuiz = null;
  if(pending?.key==='chest') toyUI.returnToChest(pending.before);
  else if (pending?.key === 'continue') showLoss();
  else {
    if(pending?.key==='field') skippedChest=pending.chest;
    resume();
    if(pending?.key==='field'&&pending.onward) setTarget(run,pending.onward.x,pending.onward.y);
  }
}
function answer(choice, text, quiz) {
  if (mode !== 'quiz' || activeQuiz?.quiz !== quiz || activeQuiz.resolving) return;
  if (text !== quiz.correct) {
    cue('wrong');
    $('quiz-response').classList.add('try-again');
    choice.disabled = true;
    $('feedback').textContent = quiz.hint ? 'おしい！ ヒントを みて もういちど。' : 'おしい！ もういちど。';
    if (quiz.hint && $('hint-card').hidden) showHint();
    panel.querySelector('[data-answer]:not([disabled])')?.focus({preventScroll:true});
    return;
  }
  const solved=activeQuiz;
  solved.resolving=true;
  const number=(solved.answered??0)+1;
  const tier=number>=5?2:number>=3?1:0;
  const final=solved.count===10&&number===BATCH_QUESTIONS;
  const response=$('quiz-response');
  response.dataset.tier=tier;
  response.classList.remove('try-again');
  response.classList.add('solved',...(final?['opened']:[]));
  $('feedback').textContent=final?'せいかい！ カギが あいた！':'せいかい！';
  choice.classList.add('answer-correct');
  const stones=response.querySelectorAll('.quiz-shards i');
  stones[number-1]?.classList.add('lit','fresh');
  const progress=panel.querySelector('.batch-quiz-status progress');
  if(progress)progress.value=number;
  for(const node of panel.querySelectorAll('[data-answer]')) node.disabled=true;
  // Pitch climbs with answered questions. It does not depend on speed or retries.
  const note=[523,587,659,698,784,880,988,1047][Math.min(7,number-1)];
  chirp(tier===0?[note,Math.round(note*1.25)]:[note,Math.round(note*1.25),Math.round(note*1.50)],final?.069:.060);
  setTimeout(()=>{
    if(mode==='quiz'&&activeQuiz===solved)finishCorrectAnswer();
  },halfMotion()?145:final?360:220);
}
function finishCorrectAnswer() {
  const { key, source, before, chest } = activeQuiz;
  if(key==='field') {
    activeQuiz=null;
    const gained=unlockFieldChest(run,chest,Math.random,{allowXp:xpGoal(run.level)>0});
    if(!gained){resume();return;}
    profile.correct++;
    gained.bonus=correctAnswerBonus(run,fx);
    fx.rings.push({x:gained.x,y:gained.y,radius:112,life:.55,color:'#ffeda4'});
    save();
    cue('roulette');
    showFieldReward(gained);
    return;
  }
  if(key==='chest') {
    const pending=activeQuiz;
    if (pending.count===10) {
      pending.answered++;
      if(pending.answered<BATCH_QUESTIONS){
        nextToyQuestion();
        return;
      }
      activeQuiz=null;
      const figures=openChestBatch(profile,run,source,10);
      if(!figures){toyUI.returnToChest(before);return;}
      profile.correct+=BATCH_QUESTIONS;
      profile.toyQuestionCount+=BATCH_QUESTIONS;
      save();
      showToyBatch(figures,before);
      return;
    }
    const focus=activeQuiz.focus;
    activeQuiz=null;
    const figure=openChest(profile,run,source,Math.random,focus);
    if(!figure){toyUI.returnToChest(before);return;}
    profile.correct++;
    profile.toyQuestionCount++;
    save();toyUI.reveal(figure,before);
    const card=$('chest-figure');
    gachaSound('latch');
    setTimeout(()=>gachaSound('reveal',{rarity:figure.rarity},()=>!!card?.isConnected),halfMotion()?75:185);
    return;
  }
  const previous = { level: run.level, hp: run.hp, coins: run.coins };
  activeQuiz = null;
  const success = key === 'continue' ? revive(run) : learnReward(run,fx,true);
  if (!success) { resume(); return; }
  profile.correct++;
  const technique=null;
  syncBurstCue();
  if(key==='study') correctAnswerBonus(run,fx);
  save();
  chirp(key === 'continue' ? [523, 659, 880] : [392, 523, 659, 784, 1047], .052);
  if (key === 'continue') {
    resume();
    toast('おしろ ふっかつ！');
  } else showUpgrade(key, previous, technique);
}
function showToyBatch(figures,before,instant=false) {
  const soft=halfMotion()||instant;
  const ranks={normal:0,rare:1,super:2};
  const best=figures.reduce((prev,f)=>ranks[f.rarity]>ranks[prev.rarity]?f:prev);
  const cards=figures.map((f,i)=>{
    const tier=rarities[f.rarity]??rarities.normal;
    return '<div class="batch-card" data-batch-index="'+i+'" data-figure="'+f.id+'" data-rarity="'+tier.key+'">'+
    '<span class="batch-cover" aria-hidden="true">✦</span><canvas width="240" height="185" aria-hidden="true"></canvas>'+
    '<span class="rarity-tag" data-rarity="'+tier.key+'">'+tier.label+'</span><strong>'+f.name+'</strong></div>';
  }).join('');
  openPanel('batch-reveal', heading('10こ みつけた！','おうちの たなに いれたよ。') +
    '<div id="batch-result" data-rarity="'+best.rarity+'" class="batch-result'+(soft?' calm':'')+'"><div class="batch-stage" aria-hidden="true">'+
      '<div class="batch-rings"></div><div class="chest-case"><b></b><i></i><em>10</em></div></div>'+
      '<p id="batch-status" class="batch-status" role="status">カギが あいたよ！</p><div id="batch-progress" class="batch-progress"><progress max="'+figures.length+'" value="0" aria-label="みつけた かず"></progress><span aria-hidden="true">0 / '+figures.length+'</span></div>'+
      '<div class="batch-grid">'+cards+'</div>'+
      '<div class="row-actions"><button type="button" class="button quiet" id="batch-skip">ぜんぶ みる</button>'+
      button('batch-done','たからばこに もどる',true)+'</div></div>');
  const root=$('batch-result'), progress=$('batch-progress');
  const tokens=[...root.querySelectorAll('[data-batch-index]')];
  let revealed=0,timer=null,finishTimer=null;
  const visible=()=>root.isConnected;
  if(!instant)gachaSound('latch',{},visible);
  const report=()=>{
    progress.firstElementChild.value=revealed;
    setText(progress.lastElementChild,revealed+' / '+figures.length);
    if(revealed<figures.length)return;
    const labels=Object.values(rarities).map(t=>[t.label,figures.filter(f=>f.rarity===t.key).length]).filter(([,n])=>n);
    setText($('batch-status'),labels.map(([label,n])=>label+' '+n+'こ').join('　'));
    root.classList.add('is-complete');
    $('batch-skip').hidden=true;
  };
  const turn=(i,silent=false)=>{
    const token=tokens[i],f=figures[i];
    if(!token || !root.isConnected || token.classList.contains('shown'))return;
    token.classList.add('shown');
    drawSpecimen(token.querySelector('canvas'),f,{tiny:true,wear:profile.treasure.items[f.id]?.wear??0});
    revealed++;
    if(!silent){
      gachaSound('reveal',{rarity:f.rarity,step:i},visible);
      if(revealed===figures.length)finishTimer=setTimeout(()=>gachaSound('finish',{rarity:best.rarity},visible),f.rarity==='super'?440:260);
    }
    report();
  };
  const revealNext=(i)=>{
    if(!root.isConnected)return;
    turn(i);
    if(i+1<figures.length)timer=setTimeout(()=>revealNext(i+1),figures[i].rarity==='super'?450:i%5===4?285:135);
  };
  on('batch-skip',()=>{
    clearTimeout(timer);
    if(document.activeElement===$('batch-skip'))$('batch-done').focus({preventScroll:true});
    tokens.forEach((_,idx)=>turn(idx,true));
    gachaSound('finish',{rarity:best.rarity},visible);
  });
  on('batch-done',()=>{clearTimeout(timer);clearTimeout(finishTimer);toyUI.returnToChest(before);});
  if(soft){
    tokens.forEach((_,idx)=>turn(idx,true));
    if(!instant)finishTimer=setTimeout(()=>gachaSound('finish',{rarity:best.rarity},visible),210);
  }
  else timer=setTimeout(()=>revealNext(0),560);
}
function showUpgrade(key, previous, technique) {
  const name='まほうラッシュ',symbol='✧';
  const benefits=['まほうラッシュ '+MAGIC_RUSH_SECONDS+'びょう'];
  if (run.level > previous.level) benefits.push('Lv ' + previous.level + ' → ' + run.level);
  if (run.coins > previous.coins) benefits.push('コイン ＋' + (run.coins - previous.coins));
  if (run.hp > previous.hp) benefits.push('おしろ ＋' + (run.hp - previous.hp));
  if (key === 'study') benefits.push('ぷにバーストの ゲージも まんたん！');
  const confetti = [[-53,-34],[-50,29],[-28,-52],[-31,52],[54,-23],[52,27],[22,-55],[27,49]]
    .map(([x,y], i) => '<i style="--dx:' + x + 'px;--dy:' + y + 'px;--angle:' + (i * 57) + 'deg"></i>').join('');
  openPanel('reveal', '<div class="reveal' + (halfMotion() ? ' reveal-soft' : '') + '" data-reward="' + key + '">' +
    '<div class="reveal-stage" aria-hidden="true"><div class="reveal-rays"></div><div class="reveal-confetti">' +
    confetti + '</div><div class="reveal-capsule"></div><div class="reveal-token">' + symbol + '</div></div>' +
    '<h2 id="dialog-title">' + name + ' ゲット！</h2><ul class="reveal-benefits">' +
    benefits.map(item => '<li>' + item + '</li>').join('') + '</ul>' + techReveal(technique) + button('reveal-next', 'つづける', true) + '</div>');
  on('reveal-next', resume);
}
function acceptReward() {
  homeStageCleared(profile,run);
  const stashed=stashLoot(profile,run);
  const id = rewardId(run);
  if (id !== null && !profile.collection.includes(id)) profile.collection.push(id);
  if (run.outcome === 'finish' && run.trial === null) {
    profile.magicUnlocks=[...new Set([...profile.magicUnlocks,...techniqueUnlocks(run)])];
    profile.unlocked = Math.max(profile.unlocked, Math.min(run.area + 1, worlds.length - 1));
    if (run.area === worlds.length - 1) profile.complete = true;
  }
  save();
  return stashed;
}
const lootCoins = new Intl.NumberFormat('ja-JP');
function rewardSummary(receipt, playing, cleared) {
  if (!receipt) return '<p class="reward-stash">たからコインは うけとりずみ</p>';
  const {castle,amount}=receipt, balance=profile.treasure.coins;
  const sweep=run.clearSweep;
  const gathered=sweep?[
    sweep.coins?'コイン ＋'+lootCoins.format(sweep.coins):'',
    sweep.gems?'ジェム ＋'+lootCoins.format(sweep.gems):'',
    sweep.xp?'けいけんち ＋'+lootCoins.format(sweep.xp):''
  ].filter(Boolean):[];
  const sparks=playing?'<span class="loot-sparks" aria-hidden="true">'+Array.from({length:7},(_,i)=>
    '<i style="--x:'+(-83+i*27)+'px;--lift:'+(-24-i%3*11)+'px;--wait:'+(i*43)+'ms"></i>').join('')+'</span>':'';
  return '<section class="reward-summary" id="reward-summary" aria-label="クリアの けっか">'+
    '<h3>クリアの けっか</h3>'+(gathered.length?'<p id="reward-recovered" class="reward-recovered"><span>にわで かいしゅう</span><strong>'+gathered.join(' ・ ')+'</strong></p>':'')+'<div class="reward-source"><span>おしろコイン</span><strong>'+lootCoins.format(castle)+' まい</strong></div>'+
    '<p class="reward-ratio">'+LOOT_DIVISOR+' まいに つき たからコイン 1 まい</p>'+
    '<div class="reward-payout">'+sparks+'<span>たからコイン ゲット！</span><strong id="loot-amount" aria-hidden="true">＋'+lootCoins.format(playing?0:amount)+'</strong><span class="sr-only">たからコイン '+lootCoins.format(amount)+' まい</span></div>'+
    (!cleared?'<p class="reward-balance">つぎの なみに もっていく<strong>'+lootCoins.format(run.coins)+' まい</strong></p>':'')+
    '<p class="reward-balance"><span>たからコインの のこり</span><strong id="loot-balance">'+lootCoins.format(playing?balance-amount:balance)+' まい</strong></p></section>';
}
function animateReward(receipt, animated, sound) {
  const card=$('reward-summary');
  if (!card || !receipt?.amount) return;
  const {amount}=receipt,balance=profile.treasure.coins;
  const amountNode=$('loot-amount'),balanceNode=$('loot-balance');
  const alive=()=>card.isConnected&&mode==='reward'&&dialog.open;
  if (!animated) {
    if(sound)setTimeout(()=>{if(alive())cue('loot-paid');},640);
    return;
  }
  let start,ticked=0;
  const count=now=>{
    if(!alive())return;
    start??=now;
    const t=Math.max(0,Math.min(1,(now-start-430)/760));
    if(t>0&&!card.classList.contains('counting'))card.classList.add('counting');
    const n=Math.floor(amount*(1-Math.pow(1-t,2)));
    setText(amountNode,'＋'+lootCoins.format(n));
    setText(balanceNode,lootCoins.format(balance-amount+n)+' まい');
    const step=Math.floor(t*4);
    if(sound&&step>ticked&&step<4){ticked=step;cue('loot-tick',.87,.13);}
    if(t<1) requestAnimationFrame(count);
    else { card.classList.add('paid');if(sound)cue('loot-paid'); }
  };
  requestAnimationFrame(count);
}
function continueWave(){
  acceptReward();
  nextWave(run);skipPhaseBanner();
  save();resume();
  toast(run.wave===1?'なかボスに そなえよう！':'さいごの ラッシュ！',2.4);
}
function skipPhaseBanner(){
  skippedChest=null;
  fx=emptyEffects();
}
function showReward(animate = true, playSound = animate) {
  if(run.outcome==='wave')return continueWave();
  const earned=stageTechniqueReward(run);
  const newMagic=profile.magicUnlocks.includes(earned)&&animate?null:earned;
  const stashed=acceptReward();
  const id = rewardId(run);
  const cleared = run.outcome === 'finish';
  const ending = cleared && run.trial === null && run.area === worlds.length - 1;
  const title = ending ? 'おしろに へいわが もどった！' : cleared ? 'おしろを まもった！' : 'なみを クリア！';
  const detail = ending ? 'もちおうと ぷるるんは、なかなおり。あたらしい チャレンジで、スクイーズを さがそう！' :
    id !== null ? toys[id].name + 'を おうちの たなに いれたよ！' : 'つぎの なみに そなえよう。';
  if (playSound) cue('clear');
  const calm=halfMotion()||!animate;
  const celebration='<div class="victory-medal'+(calm?' calm':'')+(cleared?' stage':'')+'" aria-hidden="true"><div class="victory-medal-ring"></div>'+
    '<div class="victory-pips"><i>✦</i><i>✧</i><i>★</i><i>✧</i><i>✦</i></div>'+
    '<span class="victory-mark">'+(cleared?'♜':'★')+'</span></div>';
  const receipt=run.rewardLoot?.wave===run.wave?run.rewardLoot:null;
  const countCoins=Boolean(stashed&&!calm);
  openPanel('reward', heading(title, detail) + techReveal(newMagic?{key:newMagic,rank:1}:null) + celebration + rewardSummary(receipt,countCoins,cleared) + (id === null ? '' : '<canvas id="reward-art" class="reward-art" width="330" height="258" aria-hidden="true"></canvas>') +
    button('reward-next', cleared ? ending ? 'チャレンジへ' : 'つぎの ばしょへ' : 'つぎの なみ', true) +
    '<div class="row-actions">' + button('reward-chest', 'おみせ') + button('reward-home', 'タイトル') + '</div>');
  animateReward(receipt,countCoins,Boolean(stashed&&animate));
  if(animate&&run.clearSweep?.gems){
    const shown=$('reward-summary');setTimeout(()=>{if(shown?.isConnected)cue('gem-get',.78);},260);
  }
  if ($('reward-art')) {
    drawSpecimen($('reward-art'), keepsake(toys[id]),{tiny:true});
  }
  on('reward-chest', () => openShop('reward'));
  on('reward-next', () => {
    if (cleared) {
      const previousArea = run.area, previousTrial = run.trial;
      run = null;
      save();
      setBattle(false);
      if (ending || previousTrial !== null) trialMap(previousArea);
      else map();
    } else {
      nextWave(run);
      skippedChest=null;
      fx = emptyEffects();
      save();
      toast(stagePlan(run).cue,6);
      resume();
    }
  });
  on('reward-home', () => {
    if (cleared) run = null;
    home();
  });
}
function aimAt(x,y,home=false) {
  setTarget(run,x,y);
  fx.taps.push({x,y,life:.50,home});
  if(fx.taps.length>6)fx.taps.shift();
  cue(home?'return':'step',.8,.105);
}
function fieldPoint(event) {
  const shown = painter.projection();
  return shown && worldPoint(canvas.getBoundingClientRect(), shown.view, shown.camera, event.clientX, event.clientY);
}
canvas.addEventListener('pointerdown', event => {
  if (mode !== 'play' || pendingTap || (event.pointerType === 'mouse' && event.button !== 0)) return;
  const point=fieldPoint(event);
  if(!point)return;
  stopForge();
  if(inCastle(point))startForge('field');
  pendingTap = { id: event.pointerId, x: event.clientX, y: event.clientY, point, moved: false, forged:false };
  canvas.setPointerCapture(event.pointerId);
  audioReady();
});
canvas.addEventListener('pointermove', event => {
  if (pendingTap?.id !== event.pointerId) return;
  if(Math.hypot(event.clientX-pendingTap.x,event.clientY-pendingTap.y)>16){
    pendingTap.moved=true;
    if(forgePress==='field')stopForge();
  }
});
canvas.addEventListener('pointerup', event => {
  if (pendingTap?.id !== event.pointerId) return;
  const wasTap = !pendingTap.moved && !pendingTap.forged && Math.hypot(event.clientX - pendingTap.x, event.clientY - pendingTap.y) <= 16;
  const target = wasTap && mode === 'play' && pendingTap.point;
  clearTap();
  if (target) aimAt(target.x,target.y);
});
for (const name of ['pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, event => {
    if (event.pointerId === pendingTap?.id) clearTap();
  });
}
const direction = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
window.addEventListener('keydown', event => {
  if (mode === 'play' && event.key in direction) {
    event.preventDefault();
    if(forgePress!==null)stopForge();
    down.add(event.key);
  }
  if (mode === 'play' && event.key === 'Escape') pause();
});
window.addEventListener('keyup', event => {
  if (down.delete(event.key) && !down.size) stopMoving(run);
});
window.addEventListener('blur', () => {
  if (down.size || pendingTap || forgePress!==null) stopInput();
});
function suspend() {
  stopInput();
  if (mode === 'play') pause();
  else if (run) save();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { audio.stop(); suspend(); }
});
window.addEventListener('pagehide', () => { audio.stop(); suspend(); });
document.addEventListener('click', () => { audioReady(); }, {capture:true});
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  if (mode === 'quiz') leaveQuiz();
  else if (mode === 'pause' || mode === 'reveal' || mode === 'field-reward') resume();
  else topBackButton()?.click();
});
let shopBack=null;
function leaveShop(before){
  const custom=shopBack;shopBack=null;
  if(custom)custom();
  else if(before==='play')resume();
  else if(before==='reward')showReward(false);
  else home();
}
function openShop(before,tab='outfit',back=null){
  shopBack=back;
  audioReady();cue('shop-open',.82,.18);
  shopUI.open(before,tab);
}
const shopUI=shopRoom({
  profile,openPanel,heading,button,on,save:()=>{const ok=save();if(ok)cue('shop-buy');return ok;},goBack:leaveShop,lessMotion:halfMotion,paintPreview:paintShopPreview,
  onChanged:()=>{applyShopKit(profile,run);needsDraw=true;readout();},
  openGacha:(before,back)=>toyUI.chest(before,back,'おみせに もどる'),
});
const toyUI=toyRoom({
  profile,getRun:()=>run,openPanel,heading,button,on,save,oldBook:(before,area,back)=>showBook(before,area,back??(()=>toyUI.gallery(before,area))),askChest,lessMotion:halfMotion,soundOutput:audio.effectsOutput,soundSync:audio.update,
  soundReady:audioReady, celebrateTouch:tier=>chirp(toyTones[tier],.043),
  openShop:(before,back)=>openShop(before,'outfit',back),
  goBack:before=>{if(before==='play')resume();else if(before==='reward')showReward(false);else home();},
});
on('start', () => { audioReady(); run ? returnToRun() : profile.collection.length || profile.unlocked ? map() : startRun(0); });
const homeUI=homeRoom({profile,openPanel,heading,button,on,save,preview:paintShopPreview,cue,lessMotion:halfMotion,
  goBack:before=>before==='play'?topFight():before==='reward'?showReward(false):home(),
  fight:topFight,
  shop:(tab,back)=>openShop('home',tab,back),
  playToy:(figure,back)=>toyUI.room(figure,'home',false,back),
});
on('title-room',()=>homeUI.enter());
on('title-chest', () => openShop('title'));
on('title-settings', () => settings('title'));
on('pause', pause);
on('battle-home',home);
on('battle-room',()=>{save();homeUI.enter('play');});
on('battle-shop',()=>{save();openShop('play');});
on('battle-status',showStatus);
on('burst',()=>{
  if(mode!=='play'||!releaseBurst(run,fx))return;
  cue('burst',1,0);syncBurstCue();readout();save();
});
on('overlay-back',()=>topBackButton()?.click());
on('overlay-fight',topFight);
on('study', () => ask('study'));
on('castle-home',goToCastle);
function goToCastle() {
  if (mode !== 'play') return;
  clearTap();
  down.clear();
  audioReady();
  aimAt(FIELD.gate.x, FIELD.gate.y + 95, true);
}
forgeButton.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse' && e.button!==0)return;
  if(startForge(e.pointerId))forgeButton.setPointerCapture(e.pointerId);
});
for(const name of ['pointerup','pointercancel','lostpointercapture']) forgeButton.addEventListener(name,e=>{if(forgePress===e.pointerId)stopForge();});
forgeButton.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)startForge('keys');}
});
forgeButton.addEventListener('keyup',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(forgePress==='keys')stopForge();}
});
forgeButton.addEventListener('blur',()=>{if(forgePress==='keys')stopForge();});
// Resize cancels in-progress gestures, not an already selected destination.
let fieldSize = null;
new ResizeObserver(([entry]) => {
  const size = [entry.contentRect.width, entry.contentRect.height];
  if (fieldSize && size.some((n,i) => n !== fieldSize[i])) {
    clearTap();
    if (forgePress !== null) stopForge();
  }
  fieldSize = size;
  redraw();
}).observe(canvas);
for (const node of [canvas,forgeButton]) node.addEventListener('contextmenu', e => e.preventDefault());

function frame(now) {
  const dt = lastFrame ? Math.min(.075, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  if (run && mode === 'play') {
    workForge(dt);
    let x = 0, y = 0;
    for (const key of down) { x += direction[key][0]; y += direction[key][1]; }
    const oldNear=nearbyChest(run), oldChestTime=oldNear&&Math.ceil(oldNear.left);
    const oldBoxes=fieldChests(run).filter(v=>!v.opened).length;
    fx.hitSignal=null;
    fx.soundBeat=emptyCombatBeat();
    const before = { castleHits:fx.castleHitSerial, bossDefeats:fx.bossDefeatSerial??0, coins: run.coins, hp: run.hp, hero:Math.ceil(run.heroHp ?? heroMaxHp(run)), falls:run.heroFalls, chest:nearbyChest(run)?.id, kills: run.kills, chain: run.chain, charge: run.charge,
      level: run.level, xp: run.xp, study: run.study, blessed: run.blessing > 0, cargo: run.cargo, deposits: run.deposits, hits:run.hits, boss:run.bossSpawned, midboss:run.midbossSpawned,
      pickups: run.pickups, gems:run.gemPickups??0, beads:run.beadPickups??0, mags:run.magCalls??0, magArrival:run.magArrival??0, magValue:run.magValue??0, magXp:run.magXp??0, bossAlert:bossAlertActive(run), tickSecond:Math.floor(run.elapsed),
      bursts: run.bursts, inside: inCastle(run.player), ready: fx.rings.some(ring => ring.style === 'burst'),
      patrol:run.patrolMask,magic:Math.ceil(magicLevel(run)),starRush:starRushActive(run), rush:isRush(run), spawned:run.spawned, cleared: run.spawned >= tally(run) && !run.enemies.length };
    lag += dt;
    while (lag >= 1 / 60 && run.outcome === 'play') {
      if (down.size) steer(run, x, y, 1 / 60);
      tick(run, fx, 1 / 60);
      lag -= 1 / 60;
    }
    const collectedGems=(run.gemPickups??0)-before.gems;
    if(collectedGems>0) {
      // Bank immediately, including on the last tick before the reward screen.
      profile.shop.gems=Math.min(1000000,profile.shop.gems+collectedGems);
      save();
    }
    const near=nearbyChest(run), newBoxes=fieldChests(run).filter(v=>!v.opened).length;
    if(skippedChest!==null){
      const prior=fieldChests(run).find(c=>!c.opened&&c.id===skippedChest);
      if(!prior||Math.hypot(prior.x-run.player.x,prior.y-run.player.y)>=FIELD_CHEST_REENTER)skippedChest=null;
    }
    if(near&&near.id!==skippedChest&&run.outcome==='play'&&Math.hypot(near.x-run.player.x,near.y-run.player.y)<=FIELD_CHEST_TOUCH){
      askFieldChest(near);
      needsDraw=true;
    }
    if (before.coins !== run.coins || before.hp !== run.hp || before.hero !== Math.ceil(run.heroHp ?? heroMaxHp(run)) || before.chest!==near?.id || (near?.left<=CHEST_WARNING && oldChestTime!==Math.ceil(near.left)) || oldBoxes!==newBoxes || before.chain !== run.chain || before.charge !== run.charge ||
        before.rush !== isRush(run) || before.patrol!==run.patrolMask||before.magic!==Math.ceil(magicLevel(run))||before.starRush!==starRushActive(run)||(starRushActive(run)&&before.tickSecond!==Math.floor(run.elapsed)) || before.cargo !== run.cargo || before.deposits !== run.deposits || before.bursts !== run.bursts ||
        before.inside !== inCastle(run.player) || before.ready !== fx.rings.some(ring => ring.style === 'burst') ||
        before.cleared !== (run.spawned >= tally(run) && !run.enemies.length) || before.xp !== run.xp || before.level !== run.level || before.study !== run.study || before.blessed !== (run.blessing > 0)) readout();
    if (now % 160 < dt*1000)renderCooldowns();
    syncBurstCue();
    if (before.spawned<stagePlan(run).build && run.spawned===stagePlan(run).build) {
      toast('ひとやすみ。ほしや たからばこを さがそう！',4.8);
    }
    const magnetNew=(run.magCalls??0)!==before.mags;
    const magnetArrival=(run.magArrival??0)!==before.magArrival;
    const xpArrival=(run.magXp??0)!==before.magXp;
    const alert=bossAlertActive(run);
    if(alert!==before.bossAlert){syncBossWarning();if(alert){bossShake(false);cue('boss-warn');}}
    if(Math.floor(run.elapsed)!==before.tickSecond||($('field-buffs').hidden===false && !(run.chestSpeedUntil>run.elapsed||run.chestXpUntil>run.elapsed)))updateFieldBuffs();
    if(magnetNew){
      const notice=$('magnet-notice');
      magnetNoticeRun=run;magnetNoticeUntil=run.elapsed+2.35;magnetBase=before.magValue;magnetXpBase=before.magXp;
      notice.hidden=false;notice.classList.remove('magnet-land');notice.classList.toggle('magnet-calm',halfMotion());
      setText($('magnet-title'),Math.max(MAGNET_MILESTONE,Math.floor(run.chain/MAGNET_MILESTONE)*MAGNET_MILESTONE)+'れんさ！');
      setText($('magnet-count'),'コインと ビーズが あつまる！');
      cue('magnet-start',1,.16);
    }
    if(magnetArrival||xpArrival){
      if(magnetNoticeRun===run){
        magnetNoticeUntil=Math.max(magnetNoticeUntil,run.elapsed+1.20);
        $('magnet-notice').hidden=false;
        const amount=(run.magValue??0)-magnetBase, xp=(run.magXp??0)-magnetXpBase;
        const total=[...(amount>0?['コイン ＋'+amount+'まい']:[]),...(xp>0?['ビーズ ＋'+xp]:[])];
        if(total.length)setText($('magnet-count'),total.join('　'));
        if(!run.drops.some(c=>c.magnet)&&!(run.beads??[]).some(b=>b.magnet)){
          const sweepNotice=$('magnet-notice');
          if(!sweepNotice.classList.contains('magnet-land')){
            sweepNotice.classList.add('magnet-land');
            battleMoment(fx,'magnet-land',run.player.x,run.player.y-12);cue('magnet-land',.88,.16);
          }
        }else if(magnetArrival)cue('magnet-coin',Math.min(1,.70+((run.magArrival??0)-before.magArrival)*.08),.10);
      } else if(magnetArrival) cue('magnet-coin',.74,.12);
    }
    if(!$('magnet-notice').hidden&&(magnetNoticeRun!==run||run.elapsed>=magnetNoticeUntil))$('magnet-notice').hidden=true;
    if (before.level !== run.level) {
      battleMoment(fx,'level',run.player.x,run.player.y-20);
      cue('level-beads');
      if(!halfMotion()){
        $('level').classList.add('level-up-pulse');
        $('level').addEventListener('animationend',()=> $('level').classList.remove('level-up-pulse'),{once:true});
      }
    } else if((run.beadPickups??0)!==before.beads) {
      if(before.beads===0&&run.area===0&&run.wave===0)toast('みずいろの ビーズで レベルアップ！',3.2);
      cue('xp-bead',Math.min(1,.66+((run.beadPickups??0)-before.beads)*.09),.095);
    }
    const bossDefeated=(fx.bossDefeatSerial??0)!==before.bossDefeats;
    if(bossDefeated){
      cue('boss-defeat');bossShake(true);toast('おおボスを たおした！',3.25);
    }else if (before.bursts !== run.bursts) cue('burst');
    const criticalCast=bossDefeated||alert||before.boss!==run.bossSpawned||fx.castleHitSerial!==before.castleHits;
    audio.combat(fx.soundBeat,{blocked:criticalCast,flush:run.outcome!=='play'});
    if(fx.soundBeat.reflect>0&&!criticalCast&&$('banner').textContent===''){
      toast('まほうを はじく！ ひっかきで たおそう',2.6);
    }
    const feel=chainFeelTier(run.chain);
    if(feel>chainFeelTier(before.chain) && !bossDefeated && !alert && !magnetNew &&
       before.boss===run.bossSpawned && fx.castleHitSerial===before.castleHits){
      if(!halfMotion())$('chain').animate([{scale:1},{scale:1.10},{scale:1}],{duration:280, easing:'ease-out'});
      chirp(chainTones[feel],.045);
    }
    if (run.heroFalls !== before.falls) {
      toast('もちおうを おしろで ひとやすみ！',3.5);cue('damage',.95,.23);save();
    } else if (Math.ceil(run.heroHp) < before.hero) cue('damage',.74,.23);
    if (fx.castleHitSerial !== before.castleHits) cue('damage',1,.25);
    syncCastleWarning();
    if(run.patrolMask!==before.patrol&&run.patrolMask){cue('star-pick',.93,.15);save();}
    if(before.magic<=26&&magicLevel(run)===MAGIC_MAX&&inCastle(run.player)){chirp([440,659,880],.055);save();}
    if(!bossDefeated&&!before.midboss&&run.midbossSpawned){bossShake(true);cue('boss-arrive',.76);}
    if (!bossDefeated && !before.boss && run.bossSpawned) {
      toast('おおきな ぷるるんが きた！',4);
      const boss=run.enemies.find(enemy=>enemy.type==='boss');
      if(boss)battleMoment(fx,'boss-entry',boss.x,boss.y-17);
      bossShake(true);cue('boss-arrive');
    }
    if (before.deposits !== run.deposits) {
      cue('bank',1,.22);
      if (before.deposits === 0) toast('コインを いれた！ ながおしで つよくしよう', 4);
    } else if (before.pickups !== run.pickups && !magnetArrival) cue('coin',Math.min(1.2,.88+run.chain*.036),.11);
    if (!before.cleared && !inCastle(run.player) && run.spawned >= tally(run) && !run.enemies.length) {
      toast('てきを たおした！ おしろへ もどろう', 5);
    }
    if(collectedGems>0&&run.outcome==='play'&&!bossDefeated&&before.boss===run.bossSpawned){
      toast('ジェム ＋'+collectedGems+'こ！ おみせで つかえるよ。',4);
      cue('gem-get',1,.14);
    }
    if (run.elapsed >= bannerUntil && $('banner').textContent) $('banner').textContent = '';
    if (magnetNew||magnetArrival||xpArrival||alert!==before.bossAlert||before.level!==run.level||run.elapsed - lastSave >= 4) { lastSave = run.elapsed; save(); }
    needsDraw = true;
    if (run.outcome === 'lost') showLoss();
    else if (run.outcome === 'wave' || run.outcome === 'finish') showReward(true,!bossDefeated);
  }
  if (needsDraw && run && !$('battle').hidden) {
    painter.draw(run, fx, halfMotion(), down.size > 0);
    needsDraw = false;
  }
  requestAnimationFrame(frame);
}
$('boss-sparks').innerHTML=Array.from({length:18},(_,i)=>{
  const angle=i*Math.PI*2/18,reach=32+(i*7%8)*5;
  return '<i style="--sx:'+Math.round(Math.cos(angle)*reach)+'vmin;--sy:'+Math.round(Math.sin(angle)*reach)+'vmin;--kick:'+(i*17%100)+'ms;--spark-size:'+(5+i%4*3)+'px"></i>';
}).join('');
home();
$('start').disabled = false;
requestAnimationFrame(frame);
