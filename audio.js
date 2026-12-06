// Game cues are synthesized independently of the unmodified, credited BGM.
import { emptyCombatBeat, hasCombatBeat, mergeCombatBeat, planCombatAudio } from './combat-mix.js?v=30';
const STAGES = Object.freeze(['battle','honey','soda','violet','peach','moon']);
export const battleTrack = (area,boss=false) => boss?'boss':STAGES[area]??STAGES[0];
const TRACKS = Object.freeze(Object.fromEntries(['title',...STAGES,'boss'].map(key=>[key,'./assets/audio/'+key+'.m4a'])));
const MUSIC_GAIN = Object.freeze({title:.20,battle:.18,honey:.18,soda:.17,violet:.18,peach:.19,moon:.17,boss:.20});
const UI_CUES = {
  'burst-ready': [[936,1600,0,.095,.155,'triangle'],[1980,1830,.02,.22,.122,'sine'],[1175,1970,.105,.10,.117,'triangle'],[2637,2450,.129,.23,.069,'sine']],
  'rush-ready': [[659,659,0,.18,.133,'triangle'],[988,988,.102,.20,.146,'triangle'],[1568,1568,.211,.29,.145,'sine'],[2349,2349,.246,.21,.063,'sine']],
  'rush-end': [[494,349,0,.16,.143,'triangle'],[330,226,.11,.20,.126,'triangle'],[196,143,.223,.223,.122,'sine']],
  'burst-fire': [[165,55,0,.285,.225,'triangle'],[85,42,.014,.33,.190,'sine'],[440,183,.022,.13,.142,'triangle'],[880,515,.078,.19,.095,'sine'],[1174,886,.174,.20,.081,'triangle']],
  step: [[510,690,0,.10,.050,'sine']],
  'unbox-normal': [[628,794,0,.12,.06,'sine']],
  'unbox-rare': [[700,992,0,.15,.07,'triangle'],[1047,1320,.055,.17,.06,'sine']],
  'unbox-super': [[390,523,0,.16,.08,'triangle'],[659,987,.07,.19,.075,'triangle'],[1319,1570,.17,.30,.08,'sine']],
  'shop-open': [[440,523,0,.14,.058,'triangle'],[659,784,.065,.18,.053,'sine'],[880,988,.126,.21,.035,'sine']],
  'shop-buy': [[523,659,0,.12,.066,'triangle'],[784,1047,.068,.16,.064,'sine'],[1175,1318,.14,.20,.042,'sine']],
  unlock: [[404,620,0,.11,.07,'triangle'],[735,850,.09,.12,.066,'sine']],
  roulette: [[360,420,0,.06,.065,'triangle'],[477,540,.08,.08,.07,'sine'],[610,784,.17,.10,.08,'sine'],[1047,1300,.29,.24,.09,'triangle']],
  patrol: [[659,700,0,.11,.08,'sine'],[880,970,.07,.16,.075,'sine'],[1320,1380,.14,.23,.062,'triangle']],
  return: [[540,500,0,.10,.056,'sine'],[360,425,.09,.14,.048,'triangle']],
  damage: [[142,59,0,.19,.14,'triangle'],[175,101,.045,.12,.044,'sine']],
  pressure: [[195,196,0,.145,.092,'triangle'],[233,234,.135,.14,.09,'triangle'],[294,340,.27,.24,.095,'triangle']],
  wrong: [[380,322,0,.11,.065,'triangle'],[280,235,.10,.15,.056,'sine']],
  loss: [[392,370,0,.19,.07,'triangle'],[311,290,.15,.19,.076,'sine'],[220,179,.31,.37,.075,'triangle']],
};

// Start of an impact = filtered transient; body and tail communicate the material.
const BATTLE = {
  hit: [[420,145,0,.10,.083,'triangle'],[190,96,0,.12,.088,'sine']],
  'cast-fire':[[294,588,0,.105,.08,'triangle'],[393,786,.022,.10,.053,'sine']],
  'cast-ice':[[523,784,0,.095,.082,'sine'],[1047,1568,.024,.125,.044,'triangle']],
  'cast-wind':[[330,494,0,.11,.078,'sine'],[659,880,.027,.098,.050,'triangle']],
  'cast-spark':[[440,880,0,.073,.078,'triangle'],[660,1320,.021,.092,.063,'sine']],
  'spell-reflect':[[1175,1110,0,.18,.114,'triangle'],[2350,2180,.008,.16,.069,'sine'],[1760,1661,.042,.115,.049,'sine']],
  claw: [[780,270,0,.08,.11,'triangle'],[368,153,.013,.12,.09,'sine'],[170,89,.024,.14,.073,'sine']],
  flame: [[172,89,0,.18,.115,'triangle'],[220,305,.028,.18,.059,'sine'],[628,416,.078,.16,.048,'triangle']],
  shock: [[690,319,0,.062,.087,'sawtooth'],[1174,414,.018,.07,.064,'triangle'],[866,1230,.067,.08,.063,'triangle']],
  frost: [[1147,1174,0,.115,.093,'sine'],[1725,1572,.018,.16,.073,'sine'],[2338,2220,.07,.18,.054,'triangle']],
  gust: [[215,350,.01,.14,.075,'sine'],[780,448,.042,.105,.079,'triangle'],[329,163,.095,.115,.052,'sine']],
  orbit: [[576,768,0,.12,.093,'triangle'],[765,529,.075,.14,.078,'sine'],[1057,699,.123,.14,.039,'sine']],
  shield: [[243,125,0,.17,.13,'triangle'],[482,538,.016,.19,.072,'sine'],[813,572,.041,.14,.062,'sine']],
  'armor-hit': [[547,539,0,.15,.107,'triangle'],[1207,1150,0,.09,.090,'sine'],[1764,1563,.02,.16,.053,'sine'],[198,111,.01,.09,.074,'sine']],
  pop: [[238,95,0,.15,.112,'sine'],[312,622,.018,.139,.087,'sine'],[700,1190,.061,.14,.049,'triangle'],[667,454,.103,.099,.06,'sine']],
  coin: [[821,1001,0,.106,.098,'triangle'],[1379,1421,.024,.106,.079,'sine'],[2086,2154,.063,.11,.05,'sine']],
  'star-pick':[[1319,1568,0,.11,.105,'triangle'],[2093,2093,.045,.26,.096,'sine'],[2637,2637,.088,.23,.05,'sine']],
  'star-bank':[[494,494,0,.22,.085,'triangle'],[659,659,.055,.23,.084,'sine'],[988,988,.119,.36,.080,'sine']],
  'loot-tick': [[960,1130,0,.078,.092,'triangle'],[1670,1740,.031,.109,.062,'sine']],
  'loot-paid': [[293,172,0,.135,.103,'triangle'],[784,784,.03,.18,.09,'triangle'],[1047,1047,.11,.20,.084,'sine'],[1568,1568,.19,.34,.082,'sine'],[2093,2093,.28,.24,.049,'sine']],
  'xp-bead': [[649,942,0,.119,.089,'sine'],[946,1354,.028,.12,.061,'sine'],[559,475,.052,.129,.062,'triangle']],
  'gem-get': [[784,784,0,.19,.10,'triangle'],[988,988,.059,.22,.08,'sine'],[1175,1175,.114,.22,.08,'sine'],[1568,1568,.173,.28,.078,'triangle'],[2350,2210,.243,.26,.046,'sine']],
  bank: [[179,90,0,.245,.138,'triangle'],[524,522,.049,.19,.079,'triangle'],[785,784,.10,.22,.084,'sine'],[1047,1047,.17,.284,.087,'sine'],[1319,1319,.215,.23,.057,'sine']],
  'magnet-start': [[111,56,0,.22,.12,'triangle'],[190,464,.045,.24,.08,'sine'],[420,847,.095,.218,.086,'sine'],[874,1175,.158,.22,.067,'triangle']],
  'magnet-coin': [[887,1272,0,.11,.080,'sine'],[1512,1552,.019,.095,.045,'sine']],
  'magnet-land': [[176,70,0,.19,.127,'triangle'],[739,784,.035,.17,.085,'triangle'],[988,1047,.106,.18,.087,'sine'],[1319,1568,.17,.27,.08,'sine']],
  'level-beads': [[391,392,0,.18,.078,'triangle'],[523,523,.054,.17,.073,'triangle'],[659,659,.112,.17,.077,'sine'],[784,784,.17,.21,.09,'sine'],[1047,1047,.226,.28,.09,'triangle'],[1568,1568,.295,.26,.048,'sine']],
  'boss-warn': [[123,93,0,.22,.113,'triangle'],[231,231,.03,.19,.088,'sine'],[247,181,.237,.26,.105,'triangle'],[311,311,.274,.20,.083,'sine'],[311,374,.571,.21,.10,'triangle'],[458,514,.685,.336,.072,'triangle']],
  'boss-arrive': [[146,56,0,.43,.167,'triangle'],[78,47,.012,.38,.119,'sine'],[527,185,.059,.25,.09,'triangle'],[292,118,.127,.30,.076,'sine']],
  'boss-defeat': [[215,55,0,.32,.165,'triangle'],[92,49,.024,.35,.096,'sine'],[483,621,.134,.209,.084,'triangle'],[659,659,.233,.2,.088,'sine'],[784,784,.289,.24,.094,'sine'],[1047,1047,.359,.29,.094,'triangle'],[1568,1568,.437,.23,.049,'sine']],
  burst: [[152,53,0,.29,.147,'triangle'],[75,47,.025,.22,.104,'sine'],[294,494,.061,.22,.087,'triangle'],[526,790,.113,.24,.091,'triangle'],[1047,1326,.186,.25,.087,'sine'],[1568,1571,.263,.31,.065,'sine']],
  clear: [[392,392,0,.23,.088,'triangle'],[523,523,.068,.18,.089,'triangle'],[659,660,.147,.208,.085,'sine'],[784,784,.227,.225,.088,'sine'],[1047,1047,.30,.39,.09,'triangle'],[1319,1319,.354,.34,.056,'sine']],
};
// [band center at onset, center at tail, delay, duration, level, Q]
const TEXTURES = {
  'burst-fire': [[2750,312,.004,.177,.20,.68],[1000,193,.042,.264,.142,.76]],
  hit: [[1580,540,0,.075,.085,.74]],
  claw: [[2490,690,0,.081,.151,1.4],[1880,410,.033,.061,.073,1.1]],
  flame: [[470,780,0,.22,.129,.59],[2390,950,.028,.045,.093,1.3],[971,527,.087,.092,.077,.61]],
  shock: [[4220,1900,0,.047,.132,1.72],[3670,870,.041,.043,.12,1.51]],
  frost: [[3370,4710,0,.088,.114,2.1],[2490,1680,.031,.097,.083,1.65]],
  gust: [[481,1280,0,.145,.147,.58],[1270,336,.089,.099,.084,.66]],
  orbit: [[1180,485,.04,.116,.085,.93]],
  shield: [[1040,470,0,.12,.101,.68]],
  'cast-fire':[[1030,2850,0,.09,.058,.85]],
  'spell-reflect':[[3650,2490,0,.068,.087,3.4]],
  'armor-hit': [[3300,1980,0,.081,.155,2.4],[2390,1490,.027,.066,.076,1.8]],
  pop: [[660,405,.008,.113,.104,.68]],
  coin: [[2650,1950,0,.067,.094,2.2]],
  'loot-paid': [[2320,1670,0,.11,.102,1.9]],
  'gem-get': [[4080,5450,.089,.151,.082,2.4]],
  bank: [[870,1550,0,.125,.125,1.2],[2680,1830,.042,.093,.088,1.7]],
  'magnet-start': [[515,2390,0,.186,.115,.66]],
  'magnet-land': [[1760,2860,.051,.116,.087,1.2]],
  'boss-warn': [[795,1580,.211,.138,.084,.9],[750,2200,.531,.22,.094,.84]],
  'boss-arrive': [[321,164,0,.29,.169,.63],[1310,523,.028,.17,.139,.74]],
  'boss-defeat': [[440,200,0,.252,.155,.69],[1550,762,.054,.176,.112,.85],[3860,1900,.17,.17,.056,1.8]],
  burst: [[389,1452,0,.227,.170,.65],[1720,2720,.094,.207,.097,1.4]],
};
const abilityPriority=new Set(['rush-ready','rush-end','burst-ready','burst-fire']);
const accents={
  'rush-ready':[.49,.55], 'rush-end':[.45,.56], 'burst-ready':[.37,.58], 'burst-fire':[.57,.47],
  'boss-warn':[.75,.55], 'boss-arrive':[.43,.50], 'boss-defeat':[.65,.52],
  burst:[.28,.70], clear:[.48,.60], 'level-beads':[.32,.76], 'gem-get':[.31,.77],
};
const busy=new Set(['step','hit','claw','flame','shock','frost','gust','orbit','shield','armor-hit','pop']);
const noiseSource = new WeakMap();
function getNoise(ac){
  if(noiseSource.has(ac))return noiseSource.get(ac);
  const b=ac.createBuffer(1,Math.floor(.45*ac.sampleRate),ac.sampleRate);
  const d=b.getChannelData(0);let seed=69477;
  for(let i=0;i<d.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    d[i]=seed/2147483648-1;
  }
  noiseSource.set(ac,b);
  return b;
}
function voice(ac, output, node, path, at, span, power, attack, offset){
  const gain=ac.createGain();
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,power),at+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,at+span);
  if(path){node.connect(path);path.connect(gain);}else node.connect(gain);
  gain.connect(output);
  node.onended=()=>{node.disconnect();path?.disconnect();gain.disconnect();};
  if(offset===undefined)node.start(at);else node.start(at,offset);
  node.stop(at+span+.01);
}
function playRows(ac,output,rows,amp=1,spread=1,offset=0){
  const now=ac.currentTime+offset;
  for(const [from,to,delay,span,level,type] of rows){
    const at=now+delay, osc=ac.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(from*spread,at);
    if(to!==from)osc.frequency.exponentialRampToValueAtTime(to*spread,at+span*.78);
    voice(ac,output,osc,null,at,span,level*amp,.007);
  }
}
// The live mixer and OfflineAudioContext smoke test both render these same cues.
export function renderEffectCue(ac,output,key,amp=1,pass=0,offset=0){
  const rows=BATTLE[key]??UI_CUES[key];
  if(!rows)return false;
  const gain=Math.max(0,Math.min(1.22,Number(amp)||0));
  if(!gain)return false;
  const variant=busy.has(key)?[1,.974,1.029,.988,1.014][pass%5]:1;
  playRows(ac,output,rows,gain,variant,offset);
  const now=ac.currentTime+offset;
  for(const [from,to,delay,span,level,q] of TEXTURES[key]??[]){
    const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),at=now+delay;
    src.buffer=getNoise(ac);filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(from*variant,at);
    filter.frequency.exponentialRampToValueAtTime(to*variant,at+span*.84);
    voice(ac,output,src,filter,at,span,level*gain,.005,.013+(pass%5)*.017);
  }
  return true;
}
export function audioMixer(settings) {
  let context, fx, music, track = null, active = null, loading = null, intent = 0;
  // Avoid retaining every decoded (far larger than the M4A) song on iPad.
  const buffers = new Map(), musicOffsets=new Map(), retryAt=new Map(), last = new Map(), serial = new Map();
  const justWarmed=new Set();
  let foregroundUntil=0, priorityUntil=0, busyAt=-100;
  let beat=emptyCombatBeat(), since=0, lastBeat=-100, mixSerial=0;
  function clearCombat(){beat=emptyCombatBeat();since=0;}
  function combat(events,{blocked=false,flush=false}={}){
    if(!settings().sound||context?.state!=='running'||document.hidden||blocked){clearCombat();return;}
    const now=context.currentTime;
    if(!hasCombatBeat(beat)&&hasCombatBeat(events))since=now;
    mergeCombatBeat(beat,events);
    if(!hasCombatBeat(beat)||(!flush&&(now-since<.038||now-lastBeat<.105)))return;
    if(now-since<.24||flush)for(const row of planCombatAudio(beat,{quiet:now<foregroundUntil}))
      renderEffectCue(context,fx,row.name,row.gain,mixSerial,row.delay);
    lastBeat=now;mixSerial++;clearCombat();
  }
  const musicDip=(now,duck,duration)=>{
    const g=music.gain;
    if(typeof g.cancelAndHoldAtTime==='function')g.cancelAndHoldAtTime(now);
    else {g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);}
    g.setTargetAtTime(duck,now,.018);
    g.setTargetAtTime(1,now+duration,.105);
  };
  const halt = (fade = .12) => {
    if (!active) return;
    const { source, volume, key, started, offset } = active;
    active = null;
    const now = context.currentTime;
    if(source.buffer?.duration)musicOffsets.set(key,(Math.max(0,now-started)+offset)%source.buffer.duration);
    volume.gain.cancelScheduledValues(now);
    volume.gain.setTargetAtTime(0, now, Math.max(.003,fade/4));
    try { source.stop(now + fade + .05); } catch {}
  };
  const data = key => {
    if (buffers.has(key)) {
      const pending=buffers.get(key);
      buffers.delete(key);
      buffers.set(key,pending);
      return pending;
    }
    if ((retryAt.get(key)??0)>Date.now())return Promise.reject(Error('Music retry deferred'));
    {
      const pending = fetch(new URL(TRACKS[key], import.meta.url)).then(r => {
        if (!r.ok) throw Error('Music unavailable');
        return r.arrayBuffer();
      }).then(raw => context.decodeAudioData(raw));
      buffers.set(key,pending);
      if(buffers.size>3){
        for(const old of buffers.keys()){
          if(buffers.size<=3)break;
          if(old!==key&&old!==track&&old!==active?.key&&old!=='boss')buffers.delete(old);
        }
      }
      pending.catch(() => {
        if(buffers.get(key)===pending)buffers.delete(key);
        retryAt.set(key,Date.now()+4000);
      });
    }
    return buffers.get(key);
  };
  function update() {
    if (!context) return;
    fx.gain.setTargetAtTime(settings().sound ? .77 : 0, context.currentTime, .012);
    const key = settings().bgm && !document.hidden && context.state==='running' ? track : null;
    if (!key) { intent++; loading=null; halt(.05); return; }
    if (active?.key===key) {
      if(loading){intent++;loading=null;}
      return;
    }
    if(loading?.key===key||(retryAt.get(key)??0)>Date.now()) return;
    const id=++intent;
    loading={key,id};
    void data(key).then(buffer => {
      if (intent!==id || document.hidden || !settings().bgm || track!==key || context.state!=='running') return;
      halt(.19);
      const source=context.createBufferSource(), volume=context.createGain();
      source.buffer=buffer;source.loop=true;
      source.connect(volume).connect(music);
      source.onended=()=>{source.disconnect();volume.disconnect();};
      const now=context.currentTime;
      volume.gain.setValueAtTime(0,now);
      volume.gain.linearRampToValueAtTime(MUSIC_GAIN[key],now+.24);
      const offset=(musicOffsets.get(key)??0)%buffer.duration;
      source.start(now,offset);active={key,source,volume,started:now,offset};
    }).catch(()=>{}).finally(()=>{if(loading?.id===id)loading=null;});
  }
  function unlock() {
    if (!settings().bgm && !settings().sound) { update(); return context; }
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        fx=context.createGain();music=context.createGain();
        const limiter=context.createDynamicsCompressor();
        limiter.threshold.value=-12;limiter.knee.value=13;limiter.ratio.value=4;
        limiter.attack.value=.004;limiter.release.value=.11;
        fx.connect(limiter).connect(context.destination);music.connect(context.destination);
      }
      if (context.state!=='running') void context.resume().then(update).catch(()=>{});
      else update();
    } catch {}
    return context;
  }
  function play(which) {
    if(!Object.hasOwn(TRACKS,which))return;
    if(track!==which&&which==='boss')musicOffsets.delete('boss');
    track=which;update();
  }
  function warmBattle(area) {
    if(context?.state!=='running'||!settings().bgm||document.hidden)return;
    const key=battleTrack(area);
    for(const name of [key,'boss']) {
      if(buffers.has(name)||justWarmed.has(name)||(retryAt.get(name)??0)>Date.now())continue;
      justWarmed.add(name);
      data(name).catch(()=>{}).finally(()=>justWarmed.delete(name));
    }
  }
  function playBattle(area,boss=false) {
    play(battleTrack(area,boss));
    warmBattle(area);
  }
  function notes(rows, amp = 1) {
    if (!settings().sound || context?.state!=='running' || document.hidden) return;
    playRows(context,fx,rows,amp);
  }
  function cue(key, scale=1, wait=.08) {
    if(!settings().sound)return true;
    if(context?.state!=='running'||document.hidden)return false;
    const now=context.currentTime;
    if(now-(last.get(key)??-100)<wait)return;
    const accent=accents[key], isBusy=busy.has(key);
    // Don't let a piled-up mob, or a UI beep, drown a boss warning.
    if(isBusy&&now-busyAt<.059)return;
    if(isBusy&&now<priorityUntil&&key!=='armor-hit')return;
    const inForeground=now<foregroundUntil;
    const adjusted=scale*(inForeground&&!accent?(isBusy?.44:.68):1);
    const pass=serial.get(key)??0;
    if(!renderEffectCue(context,fx,key,adjusted,pass))return;
    last.set(key,now);serial.set(key,pass+1);if(isBusy)busyAt=now;
    if(accent){
      const [duration,duck]=accent;
      foregroundUntil=Math.max(foregroundUntil,now+duration);
      if(abilityPriority.has(key)||key==='boss-warn'||key==='boss-arrive'||key==='boss-defeat')priorityUntil=Math.max(priorityUntil,now+(key==='boss-warn'?.38:abilityPriority.has(key)?.36:.23));
      musicDip(now,duck,foregroundUntil-now);
    }
    return true;
  }
  const chirp=(tones,gain=.047)=>notes(tones.map((note,i)=>[note,note,i*.065,.145,gain,'sine']));
  return { unlock,play,playBattle,warmBattle,update,chirp,cue,combat,clearCombat,effectsOutput:()=>fx,stop:()=>{ intent++;loading=null;halt(.04); } };
}
