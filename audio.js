// Game cues are synthesized independently of the unmodified, credited BGM.
const TRACKS = { title: './assets/audio/title.m4a', battle: './assets/audio/battle.m4a' };
const CUES = {
  step: [[510,690,0,.10,.050,'sine']],
  hit: [[710,380,0,.075,.045,'triangle']],
  pop: [[235,410,0,.095,.055,'sine'],[580,340,.035,.08,.03,'triangle']],
  coin: [[880,1110,0,.105,.08,'sine'],[1320,1550,.052,.12,.062,'sine']],
  bank: [[523,524,0,.17,.08,'triangle'],[659,660,.075,.18,.078,'sine'],[1047,1050,.153,.24,.072,'sine']],
  patrol: [[659,700,0,.11,.08,'sine'],[880,970,.07,.16,.075,'sine'],[1320,1380,.14,.23,.062,'triangle']],
  return: [[540,500,0,.10,.056,'sine'],[360,425,.09,.14,.048,'triangle']],
  damage: [[142,59,0,.19,.14,'triangle'],[175,101,.045,.12,.044,'sine']],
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
  return { unlock,play,update,chirp,cue,stop:()=>{ intent++;loading=null;halt(.04); } };
}
