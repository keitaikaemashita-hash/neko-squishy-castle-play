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
// Repeated quick pops have a short percussive body, and tuned rather than
// competing after-rings. Keep the long theatrical break for single-toy mode.
function streakSound({tone,hiss,rng},figure,step,combo) {
  const rank=figure.rarity==='super'?2:figure.rarity==='rare'?1:0;
  const hard=figure.kind==='wax'||figure.kind==='hard';
  const soft=figure.kind==='fur'||figure.kind==='foam';
  const [body,crack]={
    mochi:[148,1490],jelly:[198,1860],wax:[174,2840],hard:[226,3200],fur:[114,1640],foam:[104,1150],
  }[figure.kind]??[146,1560];
  const pitch=[.94,1.06,.98,1.085][step%4]*(.985+rng()*.03);
  // A round, short kick anchors each tap. Leave room in the mix for a
  // crack at a different pitch, not more gain as the combo grows.
  tone(0,body*1.46*pitch,body*.42,.095,.285,'triangle',.004);
  tone(.006,body*(hard?1.92:1.44)*pitch,body*(hard?.69:.81),.10,.15,'sine',.006,body*1.75);
  hiss(0,crack*(hard?1.3:1.06)*pitch,crack*(soft?.38:.62),hard?.042:.077,hard?.31:.25,hard?1.72:.84);
  if(hard){
    hiss(.026,crack*.82,crack*1.13,.045,.16,2.26);
    hiss(.054,crack*.62,crack*.42,.043,.095,1.43);
  }else if(soft)hiss(.039,crack*.58,crack*.31,.092,.17,.69,'lowpass');
  else tone(.038,body*.93,body*1.46,.083,.108,'sine',.017,body*1.66);
  // Quick taps climb the same pentatonic steps; the fourth/fifth notes
  // sit softly behind new transients, never as competing full chords.
  const ix=Math.min(5,Math.max(0,combo-1));
  const chime=[523.25,587.33,659.25,783.99,880,1046.5][ix];
  tone(.047,chime,chime,.14,.070+rank*.013,'sine',.014);
  if(rank)tone(.086,chime*2,chime*2,.175,.042+rank*.008,'sine',.023);
  if(rank===2||combo>=5)tone(.122,chime*(rank===2?2.5:1.5),chime*(rank===2?2.5:1.5),.165,.037,'sine',.035);
}

function breakSound({tone,hiss,rng},figure,wear) {
  const type=figure.kind, rank=figure.rarity==='super'?2:figure.rarity==='rare'?1:0;
  const crack={mochi:[850,1.05,128],jelly:[1200,1.15,175],wax:[3100,2.1,137],hard:[3650,2.3,222],fur:[1780,.55,100],foam:[690,.7,94]}[type]??[1400,1.1,120];
  const [center,q,body]=crack, brittle=type==='wax'||type==='hard';
  const dry=type==='fur'||type==='foam', spring=type==='jelly'||type==='mochi';
  const tension=clamp(Number(wear)||0,0,40);
  tone(0,body*1.22,46,.21,.29,'triangle',.003);
  tone(.007,body*(spring?1.1:1.75),body*(spring?2.9:.60),spring?.168:.114,.153,'sine',.006);
  hiss(0,center*1.18,center*.75,dry?.14:.093,.33,q,dry?'lowpass':'bandpass');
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

const gachaMaterials={
  mochi:{body:158,air:970,span:.16}, jelly:{body:213,air:1370,span:.19},
  wax:{body:175,air:3450,span:.13}, hard:{body:303,air:2870,span:.085},
  fur:{body:104,air:2450,span:.19}, foam:{body:90,air:580,span:.26},
};
function gachaTouch({tone,hiss,rng},figure,phase,{kind,sign},wear) {
  const {body,air,span}=gachaMaterials[figure.kind];
  const brittle=figure.kind==='wax'||figure.kind==='hard';
  const soft=figure.kind==='foam'||figure.kind==='fur';
  const rubber=figure.kind==='mochi'||figure.kind==='jelly';
  const rank=figure.rarity==='super'?2:figure.rarity==='rare'?1:0;
  const near=wear>=Math.max(1,(figure.uses??(10+rank*10))-2);
  if(phase==='settle'){
    if(brittle) hiss(0,air*.83,air*.52,.062,.13,2);
    else{
      tone(0,body*.77,body*.43,span*.85,.146,'sine',.025);
      hiss(.018,air*.59,air*.28,span*.81,.142,.8,soft?'lowpass':'bandpass');
    }
    return;
  }
  if(phase==='tension'){
    if(brittle)for(let i=0;i<3;i++)hiss(i*.024,air*(.72+i*.19),air*(1+i*.19),.034,.115-i*.02,2);
    else tone(0,body*.83,body*.58,.115,.11,'triangle',.032,body*1.4);
    return;
  }
  if(phase==='glitter'){
    for(let i=0;i<2+rank*2;i++){
      const f=659*[1,1.25,1.50,2,2.5,3][i], d=i*.05;
      tone(d,f*.98,f,.15+rank*.025,.092-i*.007);
      hiss(d+.013,f*3,f*2.4,.042,.06,2.6);
    }
    return;
  }
  if(phase==='swipe'){
    if(kind==='twist'){
      tone(0,body*1.6,body*1.42,.20,.13,'triangle',.022,body*(sign<0?.72:2.5));
      hiss(.017,air*.78,air*1.28,.16,.15,1.2);
    }else if(kind==='vertical'){
      const up=sign<0;
      tone(0,body*(up?.75:2.05),body*(up?2.25:.55),.165,.15,'sine',.024);
      hiss(.012,air*(up?.62:1.24),air*(up?1.44:.61),.145,.12,1.4);
    }else{
      tone(0,body*(sign>0?1.55:.92),body*(sign>0?.56:1.35),.14,.13,'sine',.017);
      hiss(.008,air*.62,air*1.02,.155,.14,soft?.8:1.7,soft?'lowpass':'bandpass');
    }
    if(brittle)hiss(.06,air*1.25,air,.04,.106,2.1);
    if(rank)tone(.042,body*3.21,body*4.15,.125,.052+rank*.018);
    return;
  }
  if(phase==='release'){
    // Audible texture tracks the visual return: airy slow foam, damped jelly,
    // a stretchy mochi peel, small fibers, or a quick brittle tick.
    if(figure.kind==='foam'){
      hiss(.055,air*.84,air*.43,.27,.18,.76,'lowpass');
      tone(.128,body*.63,body*1.03,.19,.114,'sine',.050);
      hiss(.19,air*.56,air*.35,.21,.081,.74,'lowpass');
    }else if(figure.kind==='fur'){
      hiss(.012,air*.70,air*.36,.12,.145,1.08);
      hiss(.097,air*.74,air*.52,.14,.083,1.26);
      tone(.059,body*.64,body*.89,.132,.088,'sine',.026);
    }else if(figure.kind==='jelly'){
      tone(0,body*.72,body*1.94,span,.20,'sine',.012);
      [.059,.109,.16].forEach((d,i)=>tone(d,body*(1.43+i*.21),body*(.74+i*.07),.065,.107/(i*.65+1),'sine',.016));
      hiss(.016,air*.85,air*1.34,.087,.105,1.44);
    }else if(figure.kind==='mochi'){
      tone(.012,body*.67,body*1.56,.165,.192,'sine',.014,body*1.68);
      tone(.079,body*1.25,body*.62,.14,.124,'sine',.017);
      hiss(.031,air*.57,air*.43,.155,.112,1.04,'lowpass');
    }else{
      tone(0,body*.97,body*.54,span,.135,'triangle',.006);
      hiss(.014,air*.74,air*.63,.049,.106,1.95);
      if(figure.kind==='wax')hiss(.071,air*.71,air*.51,.061,.087,1.55);
    }
    if(rank)tone(.046,body*(3.6+rank*.85),body*(3.95+rank),.158,.052+rank*.017);
    return;
  }
  if(brittle){
    tone(0,body*1.39,body*.57,span,.21,'triangle',.006);
    const layers=figure.kind==='wax'?(near?4:2):1;
    for(let i=0;i<layers;i++)hiss(i*.018,air*(.86+rng()*.36),air*(1.18+i*.08),.043+i*.007,.21/(1+i*.38),2.1);
  }else if(soft){
    tone(.01,body*1.7,body*.47,span,.195,'sine',.023);
    hiss(0,air*1.12,air*.68,span*.9,.245,.71,figure.kind==='foam'?'lowpass':'bandpass');
    if(figure.kind==='fur')hiss(.043,air*.64,air*.39,.10,.101,.68);
  }else{
    tone(0,body*1.68,body*.46,span,.217,'sine',.009);
    tone(.027,body*1.3,body*.91,.078,.109,'triangle',.012,body*1.55);
    hiss(.012,air*.79,air*.41,.086,.142,1.45);
    if(figure.kind==='jelly')tone(.065,body*2.4,body*.85,.11,.083);
  }
  if(near)hiss(.062,air*.99,air*1.39,.06,.09,2.0);
}

export function toyChestSound(audio,event,{rarity='normal',step=0,output}={}){
  if(!audio||audio.state!=='running'&&typeof audio.startRendering!=='function')return false;
  const state=audioState(audio),now=audio.currentTime;
  if(!['key','latch','reveal','finish'].includes(event))return false;
  if(state.active>=8||now-(state.last[event]??-10)<.07)return false;
  state.last[event]=now;
  const rank=rarity==='super'?2:rarity==='rare'?1:0;
  const {tone,hiss}=synth(audio,state,output??audio.destination,1,82261+((++state.serial)*7177));
  if(event==='key'){
    const f=523*[1,1.125,1.25,1.333,1.5,1.667,1.875,2][Math.max(0,Math.min(7,step))];
    hiss(0,1800,2590,.048,.15,2.2);
    tone(.012,f*.83,f,.095,.11,'triangle',.008);
    tone(.039,f*1.5,f*1.5,.099,.078);
  }else if(event==='latch'){
    tone(0,274,155,.16,.18,'triangle',.012);
    hiss(.018,2460,1200,.077,.19,1.36);
    tone(.055,135,59,.19,.19,'sine',.012);
    hiss(.09,1150,2500,.14,.104,1.25);
  }else if(event==='reveal'){
    const f=[523,659,784,587,698][step%5]??523;
    tone(0,rank?156:207,rank?66:103,rank?.18:.11,.14+rank*.02,'triangle',.008);
    hiss(0,rank?2300:1030,rank?5600:1770,.09,.13,1.55);
    const notes=rank===2?[1,1.25,1.5,2,2.5,3]:rank===1?[1,1.5,2,2.5]:[1,1.5];
    notes.forEach((m,i)=>tone(.022+i*(rank===2?.05:.038),f*m*.98,f*m,rank?.20:.11,.11-i*.012,'sine',.013));
    if(rank===2)hiss(.18,2250,4700,.23,.074,1.7);
  }else{
    const chord=rank===2?[523,659,784,1047,1319,1568]:rank===1?[392,523,659,784,1047]:[392,523,659,784];
    chord.forEach((f,i)=>tone(i*.037,f*.99,f,.22+rank*.04,.087-i*.007,'sine',.02));
    tone(.03,rank?196:131,rank?130:93,.22,.13,'triangle',.024);
  }
  return true;
}

// True means a cue was played or rate-limited. False means keep the legacy sound.
export function extraSquishSound(audio, figure, phase, {power=1, wear=0, gesture, serial, output, combo=1}={}) {
  if(!figure)return false;
  const keepsake=figure.forever===true;
  const phaseKey=phase==='hold'?'pulse':phase;
  if(keepsake?(!profiles[figure.kind]||!['press','release','swipe','pulse'].includes(phaseKey)):(!gachaMaterials[figure.kind]||!['press','release','swipe','break','streak','tension','glitter','settle'].includes(phaseKey)))return false;
  if(!audio||audio.state!=='running'&&typeof audio.startRendering!=='function')return false;
  const direction=classifySquishGesture(gesture);
  if(phaseKey==='swipe'&&direction.kind==='locked')return true;
  const cfg=audioState(audio),now=audio.currentTime;
  const interval={press:.074,release:.090,swipe:.136,pulse:.222,break:.34,streak:.065,tension:.17,glitter:.22,settle:.23}[phaseKey];
  if(cfg.active>=7 || now-(cfg.last[phaseKey]??-10)<interval)return true;
  cfg.last[phaseKey]=now;
  const strength=clamp(Number(power)||.55,.24,phaseKey==='break'||phaseKey==='streak'?1.22:1);
  const count=Number.isFinite(serial)?serial:++cfg.serial;
  const seed=14121+(figure.id??0)*311+count*1619;
  const s=synth(audio,cfg,output??audio.destination,strength,seed);
  if(phaseKey==='streak')streakSound(s,figure,Math.abs(count),Math.round(clamp(Number(combo)||1,1,12)));
  else if(phaseKey==='break')breakSound(s,figure,wear);
  else if(keepsake)rewardSound(s,figure.kind,phaseKey,direction);
  else gachaTouch(s,figure,phaseKey,direction,wear);
  return true;
}
