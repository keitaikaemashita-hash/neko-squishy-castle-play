// Game cues are synthesized independently of the unmodified, credited BGM.
const TRACKS = { title: './assets/audio/title.m4a', battle: './assets/audio/battle.m4a' };
const CUES = {
  step: [[510,690,0,.10,.050,'sine']],
  hit: [[710,380,0,.075,.045,'triangle']],
  claw: [[840,325,0,.09,.075,'triangle'],[610,210,.043,.105,.047,'sine']],
  flame: [[210,95,0,.13,.095,'triangle'],[510,875,.031,.095,.060,'triangle']],
  shock: [[820,219,0,.08,.055,'square'],[1300,460,.037,.09,.045,'triangle']],
  frost: [[1110,1320,0,.18,.077,'sine'],[1800,1450,.035,.13,.057,'sine']],
  gust: [[310,810,0,.14,.067,'triangle'],[620,309,.085,.13,.050,'sine']],
  orbit: [[592,883,0,.15,.074,'sine'],[883,592,.09,.15,.058,'triangle']],
  shield: [[212,128,0,.16,.11,'triangle'],[407,632,.046,.16,.077,'sine']],
  'unbox-normal': [[628,794,0,.12,.06,'sine']],
  'unbox-rare': [[700,992,0,.15,.07,'triangle'],[1047,1320,.055,.17,.06,'sine']],
  'unbox-super': [[390,523,0,.16,.08,'triangle'],[659,987,.07,.19,.075,'triangle'],[1319,1570,.17,.30,.08,'sine']],
  'shop-open': [[440,523,0,.14,.058,'triangle'],[659,784,.065,.18,.053,'sine'],[880,988,.126,.21,.035,'sine']],
  'shop-buy': [[523,659,0,.12,.066,'triangle'],[784,1047,.068,.16,.064,'sine'],[1175,1318,.14,.20,.042,'sine']],
  unlock: [[404,620,0,.11,.07,'triangle'],[735,850,.09,.12,.066,'sine']],
  roulette: [[360,420,0,.06,.065,'triangle'],[477,540,.08,.08,.07,'sine'],[610,784,.17,.10,.08,'sine'],[1047,1300,.29,.24,.09,'triangle']],
  pop: [[235,410,0,.095,.055,'sine'],[580,340,.035,.08,.03,'triangle']],
  coin: [[880,1110,0,.105,.08,'sine'],[1320,1550,.052,.12,.062,'sine']],
  'magnet-start': [[122,49,0,.21,.090,'triangle'],[310,950,.012,.23,.055,'sine'],[510,1320,.078,.26,.045,'sine'],[659,988,.18,.18,.052,'triangle']],
  'magnet-coin': [[880,1490,0,.087,.062,'sine'],[1180,1840,.024,.095,.037,'triangle']],
  'magnet-land': [[174,93,0,.19,.076,'triangle'],[740,988,.043,.14,.064,'sine'],[988,1318,.106,.15,.055,'sine'],[1480,1770,.168,.19,.055,'triangle']],
  'xp-bead': [[1190,1540,0,.091,.049,'sine'],[760,990,.028,.12,.037,'triangle']],
  'level-beads': [[369,523,0,.17,.057,'triangle'],[659,784,.055,.17,.060,'sine'],[880,1174,.11,.24,.067,'sine'],[1318,1568,.19,.31,.050,'sine']],
  bank: [[523,524,0,.17,.08,'triangle'],[659,660,.075,.18,.078,'sine'],[1047,1050,.153,.24,.072,'sine']],
  patrol: [[659,700,0,.11,.08,'sine'],[880,970,.07,.16,.075,'sine'],[1320,1380,.14,.23,.062,'triangle']],
  return: [[540,500,0,.10,.056,'sine'],[360,425,.09,.14,.048,'triangle']],
  damage: [[142,59,0,.19,.14,'triangle'],[175,101,.045,.12,.044,'sine']],
  'boss-warn': [[93,53,0,.28,.109,'triangle'],[196,277,.025,.23,.074,'sine'],[247,392,.26,.29,.077,'triangle'],[392,494,.60,.18,.064,'triangle'],[523,659,.86,.20,.050,'sine']],
  'boss-arrive': [[121,44,0,.36,.12,'triangle'],[59,36,.042,.25,.092,'sine'],[147,97,.11,.25,.077,'triangle'],[419,247,.08,.21,.051,'triangle']],
  pressure: [[195,196,0,.145,.092,'triangle'],[233,234,.135,.14,.09,'triangle'],[294,340,.27,.24,.095,'triangle']],
  burst: [[103,45,0,.29,.13,'triangle'],[275,880,0,.25,.07,'sine'],[523,784,.12,.25,.08,'triangle'],[1047,1300,.21,.34,.08,'sine']],
  wrong: [[380,322,0,.11,.065,'triangle'],[280,235,.10,.15,.056,'sine']],
  loss: [[392,370,0,.19,.07,'triangle'],[311,290,.15,.19,.076,'sine'],[220,179,.31,.37,.075,'triangle']],
  clear: [[534,550,0,.16,.091,'triangle'],[659,660,.10,.18,.09,'triangle'],[784,785,.20,.21,.085,'sine'],[1047,1050,.31,.40,.085,'sine']],
};

export function audioMixer(settings) {
  let context, fx, music, track = null, active = null, loading = null, intent = 0;
  const buffers = new Map(), last = new Map();
  const halt = (fade = .12) => {
    if (!active) return;
    const { source, volume } = active;
    active = null;
    const now = context.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setTargetAtTime(0, now, Math.max(.003,fade/4));
    try { source.stop(now + fade + .05); } catch {}
  };
  const data = key => {
    if (!buffers.has(key)) {
      const pending = fetch(new URL(TRACKS[key], import.meta.url)).then(r => {
        if (!r.ok) throw Error('Music unavailable');
        return r.arrayBuffer();
      }).then(raw => context.decodeAudioData(raw));
      buffers.set(key,pending);
      pending.catch(() => { if(buffers.get(key)===pending) buffers.delete(key); });
    }
    return buffers.get(key);
  };
  function update() {
    if (!context) return;
    fx.gain.setTargetAtTime(settings().sound ? .66 : 0, context.currentTime, .012);
    const key = settings().bgm && !document.hidden && context.state==='running' ? track : null;
    if (!key) { intent++; loading=null; halt(.05); return; }
    if (active?.key===key || loading?.key===key) return;
    const id=++intent;
    loading={key,id};
    halt();
    void data(key).then(buffer => {
      if (intent!==id || document.hidden || !settings().bgm || track!==key || context.state!=='running') return;
      const source=context.createBufferSource(), volume=context.createGain();
      source.buffer=buffer;source.loop=true;
      source.connect(volume).connect(music);
      source.onended=()=>{source.disconnect();volume.disconnect();};
      const now=context.currentTime;
      volume.gain.setValueAtTime(0,now);
      volume.gain.linearRampToValueAtTime(key==='battle'?.18:.20,now+.26);
      source.start(now);active={key,source,volume};
    }).catch(()=>{}).finally(()=>{if(loading?.id===id)loading=null;});
  }
  function unlock() {
    if (!settings().bgm && !settings().sound) { update(); return context; }
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        fx=context.createGain();music=context.createGain();
        fx.connect(context.destination);music.connect(context.destination);
      }
      if (context.state!=='running') void context.resume().then(update).catch(()=>{});
      else update();
    } catch {}
    return context;
  }
  function play(which) {track=which;update();}
  function notes(rows, amp = 1) {
    if (!settings().sound || context?.state!=='running' || document.hidden) return;
    const now=context.currentTime;
    for (const [from,to,delay,span,level,type] of rows) {
      const at=now+delay, osc=context.createOscillator(), gain=context.createGain();
      osc.type=type;
      osc.frequency.setValueAtTime(from,at);
      if(to!==from)osc.frequency.exponentialRampToValueAtTime(to,at+span*.75);
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level*amp),at+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,at+span);
      osc.connect(gain).connect(fx);
      osc.onended=()=>{osc.disconnect();gain.disconnect();};
      osc.start(at);osc.stop(at+span+.012);
    }
  }
  function cue(key, scale=1, wait=.08) {
    if(!settings().sound || context?.state!=='running') return;
    const now=context.currentTime;
    if(now-(last.get(key)??-100)<wait) return;
    last.set(key,now);notes(CUES[key],scale);
  }
  const chirp=(tones,gain=.047)=>notes(tones.map((note,i)=>[note,note,i*.065,.145,gain,'sine']));
  return { unlock,play,update,chirp,cue,effectsOutput:()=>fx,stop:()=>{ intent++;loading=null;halt(.04); } };
}
