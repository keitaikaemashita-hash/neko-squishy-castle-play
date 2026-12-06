const art = name=>new URL('./assets/home/'+name+'.png',import.meta.url).href;
export const HOME_PIGS=Object.freeze([
  Object.freeze({id:'butataro',name:'ぶたたろう',family:'ドーナツが だいすき',kind:'foam',tint:'#f4a58d',forever:true,housePig:true,art:art('butataro-v36')}),
  Object.freeze({id:'butajiro',name:'ぶたじろう',family:'おにぎりが だいすき',kind:'foam',tint:'#efb698',forever:true,housePig:true,art:art('butajiro-v36')}),
]);
export const PIG_VOICES=Object.freeze([
  {word:'ぶっ！',pulses:[[0,.19,143,86,1]]},
  {word:'ぶーぶー！',pulses:[[0,.23,120,93,.85],[.29,.24,136,92,1]]},
  {word:'ぶぅぅ〜',pulses:[[0,.57,125,73,1]]},
  {word:'ぶぃっ！',pulses:[[0,.28,90,163,.94]]},
  {word:'ぶ、ぶぶっ！',pulses:[[0,.13,109,72,.70],[.16,.14,119,92,.77],[.31,.17,137,80,1]]},
]);
export function pigVoiceIndex(previous=-1,rand=Math.random){
  const total=PIG_VOICES.length;
  const r=Math.max(0,rand());
  if(previous<0||previous>=total)return Math.min(total-1,Math.floor(r*total));
  const pick=Math.min(total-2,Math.floor(r*(total-1)));
  return pick+(pick>=previous?1:0);
}

export function pigVoiceSamples(index,sampleRate=24000,younger=false){
  const {pulses}=PIG_VOICES[index];
  const length=Math.max(...pulses.map(([at,dur])=>at+dur))+.022;
  const out=new Float32Array(Math.ceil(length*sampleRate));
  let rng=(0xaf03+(index+1)*12347)>>>0;
  const tau=Math.PI*2;
  for(const [at,duration,from,to,volume] of pulses){
    let phase=0,rough=0,breath=0;
    const start=Math.round(at*sampleRate), count=Math.floor(duration*sampleRate);
    for(let i=0;i<count;i++){
      const t=i/count,s=i/sampleRate;
      rng=(Math.imul(rng,1664525)+1013904223)>>>0;
      const random=rng/2147483648-1;
      rough+=.25*(random-rough); breath+=.12*(rough-breath);
      const bend=(from+(to-from)*t+(younger?24:0))*(1+.075*Math.sin(tau*13*s));
      phase+=tau*bend/sampleRate;
      const envelope=Math.min(1,s/.023,(duration-s)/.043)*Math.sin(Math.PI*(.075+.85*t))**.42;
      const wobble=.77+.23*Math.sin(tau*29*s+.4);
      const nasal=.49*Math.sin(phase)+.28*Math.sin(2*phase+.35)+.16*Math.sin(3*phase+.28)+.10*Math.sin(5*phase+.48);
      const snort=(rough-breath)*(.34-.20*t)+(Math.sin(phase*1.54)*.14);
      out[start+i]=.67*volume*envelope*Math.tanh((nasal*wobble+snort)*1.54);
    }
  }
  return out;
}
const buffers=new WeakMap(), playing=new WeakMap();
export function playPigVoice(context,index,figure,output){
  let cache=buffers.get(context);
  if(!cache){cache=new Map();buffers.set(context,cache);}
  const younger=figure.id==='butajiro', key=index+'-'+younger;
  if(!cache.has(key)){
    const samples=pigVoiceSamples(index,context.sampleRate,younger);
    const buffer=context.createBuffer(1,samples.length,context.sampleRate);
    buffer.copyToChannel(samples,0);
    cache.set(key,buffer);
  }
  const now=context.currentTime;
  const previous=playing.get(context);
  if(previous){
    previous.gain.gain.cancelScheduledValues(now);
    previous.gain.gain.setTargetAtTime(0,now,.018);
    try{previous.source.stop(now+.09);}catch{}
  }
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=cache.get(key);gain.gain.value=.76;
  source.connect(gain);gain.connect(output??context.destination);
  const voice={source,gain};
  playing.set(context,voice);
  const stop=()=>{
    if(playing.get(context)!==voice)return;
    gain.gain.cancelScheduledValues(context.currentTime);
    gain.gain.setTargetAtTime(0,context.currentTime,.016);
    try{source.stop(context.currentTime+.08);}catch{}
  };
  source.onended=()=>{if(playing.get(context)===voice)playing.delete(context);source.disconnect();gain.disconnect();};
  source.start();
  return stop;
}

const images=new Map(), latestCanvas=new WeakMap();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function drawHomePig(canvas,figure,options={}){
  const {depth=0,drag=0,swipe=0,lift=0,twist=0,soft=false,pressure=0,touchX=0,touchY=0,touchAge=0,touchPhase='idle'}=options;
  latestCanvas.set(canvas,{figure,options});
  let item=images.get(figure.id);
  if(!item){
    const image=new Image();
    item={image,waiters:new Set()};images.set(figure.id,item);
    image.addEventListener('load',()=>{
      for(const target of item.waiters){
        const job=latestCanvas.get(target);
        if(target.isConnected&&job?.figure.id===figure.id)drawHomePig(target,job.figure,job.options);
      }
      item.waiters.clear();
    },{once:true});
    image.src=figure.art;
  }
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const {image}=item;
  if(!image.naturalWidth){if(!image.complete)item.waiters.add(canvas);return;}
  const a=soft?.60:1;
  const p=clamp(depth*1.04,0,.62)*a,s=clamp(swipe||drag,-1,1)*a,up=clamp(lift,-1,1)*a,turn=clamp(twist,-1,1)*a;
  const foot=h*.86, scale=Math.min(w*.57/image.naturalWidth,h*.73/image.naturalHeight);
  const dw=image.naturalWidth*scale, dh=image.naturalHeight*scale;
  ctx.save();ctx.translate(w/2,foot-1);ctx.scale(1,.18);
  ctx.beginPath();ctx.ellipse(0,0,dw*(.63+p*.17),dw*.45,0,0,Math.PI*2);
  // Rebuild the gradient in transformed coordinates to keep the feet anchored.
  const ground=ctx.createRadialGradient(0,0,2,0,0,dw*.70);
  ground.addColorStop(0,'#59374462');ground.addColorStop(1,'#59374400');
  ctx.fillStyle=ground;ctx.fill();ctx.restore();
  const jump=touchPhase==='release'&&!soft?Math.sin(Math.min(1,touchAge/.21)*Math.PI)*pressure*24:0;
  ctx.save();ctx.translate(w/2+s*42,foot+Math.max(0,up)*dh*.13-jump);
  ctx.rotate(s*.12+turn*.20);
  ctx.scale(1+p*.49+Math.abs(s)*.21-Math.abs(up)*.12,1-p*.66+Math.abs(up)*.18);
  const bands=32, ih=image.naturalHeight, iw=image.naturalWidth;
  const finger=clamp((touchY+.56)/1.46,0,1);
  for(let i=0;i<bands;i++){
    const at=i/bands, local=Math.exp(-((at-finger)**2)/.044)*pressure*a;
    const width=dw*(1+local*.13*(1-at)+Math.abs(s)*.07*Math.sin(at*Math.PI));
    const shift=s*(1-at)**2*28+touchX*local*22+turn*Math.sin(at*Math.PI)*24;
    ctx.drawImage(image,0,ih*at,iw,ih/bands,-width/2+shift,-dh*(1-at),width,dh/bands+.45);
  }
  ctx.restore();
}
