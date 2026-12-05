// Original, small Web Audio gestures. Never uses played music as input.
const profiles = {
  clear:   { base:720, air:2850, color:'sine', span:.18, notes:[1,1.5,2.01] },
  lacquer: { base:246, air:1040, color:'triangle', span:.34, notes:[1,.90,.75] },
  glitter: { base:1100,air:3820, color:'sine', span:.15, notes:[1,1.26,1.5,2] },
  glow:    { base:390, air:1260, color:'sine', span:.39, notes:[1,1.5,2] },
  mirror:  { base:965, air:4240, color:'triangle', span:.135,notes:[1,1.61,2.36] },
  opal:    { base:586, air:2540, color:'sine', span:.31, notes:[1,1.22,1.5,1.98] },
};
const ctxStates = new WeakMap();
const floor = .0001;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const random = seed => () => {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
};
export function classifySquishGesture(input, dx=0, dy=0) {
  let kind = typeof input==='string' ? input : input?.kind;
  dx = typeof input==='object' ? input?.dx ?? input?.x ?? dx : dx;
  dy = typeof input==='object' ? input?.dy ?? input?.y ?? dy : dy;
  if(kind==='left')dx=-1;
  if(kind==='right')dx=1;
  if(kind==='up')dy=-1;
  if(kind==='down')dy=1;
  if(!kind || ['free','stretch','left','right','up','down'].includes(kind)){
    const x=Math.abs(dx),y=Math.abs(dy);
    kind=(x&&y&&x>y*.62&&y>x*.62)?'twist':(kind==='stretch'||x>=y)?'horizontal':'vertical';
  }
  if(!['horizontal','vertical','twist','locked','hold'].includes(kind))kind='hold';
  return {kind,sign:Math.sign(kind==='vertical'?dy:dx)||1};
}
function audioState(audio) {
  let state=ctxStates.get(audio);
  if (!state) {
    const sampleRate=audio.sampleRate || 44100;
    const noise=audio.createBuffer(1,Math.floor(sampleRate*.32),sampleRate);
    const samples=noise.getChannelData(0), rng=random(75132);
    for(let i=0;i<samples.length;i++)samples[i]=rng()*2-1;
    state={noise,active:0,last:{},serial:0};
    ctxStates.set(audio,state);
  }
  return state;
}
function synth(audio, state, output, power, seed) {
  const rng=random(seed>>>0), now=audio.currentTime;
  const bus=audio.createGain(), limiter=audio.createDynamicsCompressor();
  bus.gain.value=.65*(.55+.45*power);
  limiter.threshold.value=-16;limiter.knee.value=16;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.095;
  bus.connect(limiter).connect(output);
  state.active++;
  let pending=0;
  const clean=()=>{
    if(pending===0){bus.disconnect();limiter.disconnect();state.active--;}
  };
  function voice(src,nodes,at,span,gain,magnitude,attack,offset) {
    pending++;
    magnitude=Math.max(floor*2,magnitude);
    gain.gain.setValueAtTime(floor,at);
    gain.gain.exponentialRampToValueAtTime(magnitude,at+Math.min(attack,span*.4));
    gain.gain.exponentialRampToValueAtTime(floor,at+span);
    src.onended=()=>{src.disconnect();for(const n of nodes)n.disconnect();pending--;clean();};
    if(offset===undefined)src.start(at);
    else src.start(at,offset);
    src.stop(at+span+.008);
  }
  const hz=x=>clamp(x,30,Math.min(7600,audio.sampleRate*.45));
  const jitter=.96+rng()*.08;
  function tone(delay,from,to,span=0.16,amp=.12,type='sine',attack=.012,mid) {
    const at=now+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(hz(from*jitter),at);
    if(mid!==undefined)osc.frequency.exponentialRampToValueAtTime(hz(mid*jitter),at+span*.43);
    osc.frequency.exponentialRampToValueAtTime(hz(to*jitter),at+span*.88);
    osc.connect(gain).connect(bus);
    voice(osc,[gain],at,span,gain,amp,attack);
  }
  function hiss(delay,from,to,span=.105,amp=.10,q=1.1,type='bandpass') {
    const at=now+delay, src=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
    src.buffer=state.noise;filter.type=type;filter.Q.value=q;
    filter.frequency.setValueAtTime(hz(from*jitter),at);
    filter.frequency.exponentialRampToValueAtTime(hz(to*jitter),at+span*.88);
    src.connect(filter).connect(gain).connect(bus);
    voice(src,[filter,gain],at,span,gain,amp,.006,rng()*.024);
  }
  return {tone,hiss,rng};
}
function rewardSound(s, material, phase, motion) {
  const {kind,sign}=motion,{tone,hiss,rng}=s;
  const p=profiles[material],{base,air,color,span,notes}=p;
  if(phase==='pulse'){
    const shaped=kind==='twist'?[1.13,.86]:kind==='vertical'?[.74,1.27]:[.91,1.08];
    tone(0,base*shaped[sign>0?0:1],base*shaped[sign>0?1:0],span*.72,.035,color,.014);
    if(material==='glitter'||material==='opal')tone(.025,base*1.73,base*2.03,.095,.024);
    else hiss(.017,air*.77,air*1.12,.078,.035);
    return;
  }
  if(phase==='swipe'){
    if(kind==='locked')return;
    if(kind==='twist'){
      tone(0,base,base*.83,span*1.15,.10,color,.016,base*(sign===1?1.72:.62));
      tone(.031,base*1.49,base*1.53,span,.049,'sine',.02,base*.92);
      hiss(.008,air*.68,air*1.19,.19,.086,1.4);
    }else if(kind==='vertical'){
      const up=sign<0;
      tone(0,base*(up?.65:1.55),base*(up?1.72:.52),span*1.31,.12,color,.022);
      tone(.065,base*(up?1.34:.85),base*(up?1.83:.61),span*.84,.059);
      hiss(.01,air*(up?.48:1.33),air*(up?1.37:.53),.22,.107,1.5);
    }else{
      tone(0,base*(sign<0?1.22:.82),base*(sign<0?.67:1.28),span*1.06,.12,color,.022);
      hiss(.014,air*(sign<0?1.26:.63),air*(sign<0?.61:1.31),.195,.13,1.3);
      if(material==='mirror'||material==='clear')tone(.044,base*2.2,base*1.63,.105,.062);
    }
    if(material==='glitter'||material==='opal')notes.forEach((n,i)=>tone(.04+i*.042,base*n*(.97+rng()*.08),base*n*1.10,.14,.044-i*.004));
    if(material==='lacquer')tone(.088,base*.53,base*.32,.13,.11,'sine',.026);
    if(material==='glow')tone(.108,base*.48,base*.67,.224,.089,'sine',.04);
    return;
  }
  const release=phase==='release';
  switch(material){
    case 'clear':
      tone(0,base*(release?.66:1.36),base*(release?1.42:.79),span,.16);
      tone(.027,base*2.1,base*(release?2.36:1.71),.154,.077);
      hiss(.01,air*.72,air*(release?1.16:.64),.132,.097,1.8);
      if(release)tone(.119,base*1.14,base*.77,.095,.056);
      break;
    case 'lacquer':
      tone(0,base*(release?.55:1.38),base*(release?1.08:.42),span,.19,color,.034);
      tone(.047,base*.76,base*(release?1.47:.53),.235,.113,'sine',.035);
      hiss(.024,air*.67,air*.56,.237,.096,.72,'lowpass');
      if(release)tone(.167,base*1.36,base*.51,.13,.074);
      break;
    case 'glitter':
      hiss(0,air,air*1.46,.097,.091,2.1);
      notes.forEach((n,i)=>tone(i*.039,base*n*(release?.91:1.23),base*n*(release?1.09:.96),.138,.105-i*.014));
      break;
    case 'glow':
      tone(0,base*(release?.80:.60),base*(release?1.01:1.19),span,.148,'sine',.064);
      tone(.054,base*1.49,base*(release?1.32:1.52),.325,.097,'sine',.064);
      tone(.095,base*.45,base*.61,.277,.093,'sine',.047);
      hiss(.033,air*.7,air*1.14,.235,.068,.75,'lowpass');
      break;
    case 'mirror':
      tone(0,base*(release?.73:1.49),base*(release?1.28:.71),span,.134,color,.007);
      tone(.012,base*2.18,base*(release?2.55:1.75),.083,.083);
      hiss(.003,air*(release?.73:1.13),air*.61,.06,.145,2.2);
      tone(.068,base*1.77,base*1.14,.092,.047);
      break;
    default:
      notes.forEach((n,i)=>tone(i*.051,base*n*(release?.82:1.1),base*n*(release?1.13:.89),.176,.102-i*.015,'sine',.018));
      tone(.079,base*.66,base*(release?.91:.52),.264,.088,'sine',.023);
      hiss(.037,air*.65,air*1.17,.175,.080,1.3);
      break;
  }
}
function breakSound({tone,hiss,rng},figure,wear) {
  const type=figure.kind, rank=figure.rarity==='super'?2:figure.rarity==='rare'?1:0;
  const crack={mochi:[850,1.05,128],jelly:[1200,1.15,175],wax:[3100,2.1,137],hard:[3650,2.3,222],fur:[1780,.55,100],foam:[690,.7,94]}[type]??[1400,1.1,120];
  const [center,q,body]=crack, brittle=type==='wax'||type==='hard';
  const dry=type==='fur'||type==='foam', spring=type==='jelly'||type==='mochi';
  const tension=clamp(Number(wear)||0,0,40);
  tone(0,body,46,.245,.225,'triangle',.004);
  tone(.007,body*(spring?1.1:1.75),body*(spring?2.9:.60),spring?.168:.114,.153,'sine',.006);
  hiss(0,center*.79,center*1.39,dry?.193:.125,.236,q,dry?'lowpass':'bandpass');
  for(let i=0;i<(brittle?6:4);i++) {
    const peak=center*(.79+rng()*.8)+tension*7, d=.018+i*(brittle?.029:.036);
    hiss(d,peak,peak*(.52+rng()*.39),.055+i*.009,.145/(1+i*.23),q);
    if(i%2===0)tone(d+.009,(peak*.25+body),body*(1.17+i*.12),.095,.065/(1+i*.16));
  }
  if(spring)tone(.113,body*1.14,body*.76,.192,.121,'sine',.015,body*1.66);
  if(dry)hiss(.112,690,210,.23,.111,.7,'lowpass');
  const base=rank===2?587.33:rank===1?523.25:659.25;
  const heads=rank===2?[1,1.25,1.50,2,2.52,3]:rank===1?[1,1.26,1.5,2,2.51]:[1,1.52,2];
  heads.forEach((n,i)=>{
    const d=.15+i*(rank===2?.073:.082), f=base*n;
    tone(d,f*.98,f*1.005,.234+rank*.045,.098-i*.006,'sine',.020);
    if(rank)tone(d+.018,f*1.993,f*1.982,.167,.053-i*.004);
    if(i%2===0)hiss(d-.011,f*3.04,f*4.13,.087,.060,2);
  });
  if(rank) {
    for(let i=0;i<=rank;i++){
      const d=.36+i*.137;
      hiss(d,1750+i*890,5900-i*410,.178,.095,1.2,'highpass');
      tone(d+.036,base*(1.48+i*.40),base*(1.92+i*.49),.180,.074);
    }
    tone(.39+rank*.13,base*.50,base*.51,.29,.065,'sine',.04);
  }
}

// True means a cue was played or rate-limited. False means keep the legacy sound.
export function extraSquishSound(audio, figure, phase, {power=1, wear=0, gesture, serial, output}={}) {
  if(!figure)return false;
  const keepsake=figure.forever===true;
  const phaseKey=phase==='hold'?'pulse':phase;
  if(keepsake?(!profiles[figure.kind]||!['press','release','swipe','pulse'].includes(phaseKey)):phaseKey!=='break')return false;
  if(!audio||audio.state!=='running'&&typeof audio.startRendering!=='function')return false;
  const direction=classifySquishGesture(gesture);
  if(phaseKey==='swipe'&&direction.kind==='locked')return true;
  const cfg=audioState(audio),now=audio.currentTime;
  const interval={press:.074,release:.090,swipe:.136,pulse:.222,break:.44}[phaseKey];
  if(cfg.active>=7 || now-(cfg.last[phaseKey]??-10)<interval)return true;
  cfg.last[phaseKey]=now;
  const strength=clamp(Number(power)||.55,.24,1);
  const count=Number.isFinite(serial)?serial:++cfg.serial;
  const seed=14121+(figure.id??0)*311+count*1619;
  const s=synth(audio,cfg,output??audio.destination,strength,seed);
  if(phaseKey==='break')breakSound(s,figure,wear);
  else rewardSound(s,figure.kind,phaseKey,direction);
  return true;
}
