import { materials, USES } from './treasure.js?v=12';

const tau = 2*Math.PI;
const cached=new Map();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const rngFor=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function tone(hex, target, amount) {
  const n=parseInt(hex.slice(1),16);
  const ch=[n>>16,n>>8&255,n&255].map((v,i)=>Math.round(v+(target[i]-v)*amount));
  return 'rgb('+ch.join(',')+')';
}
const light=(c,a)=>tone(c,[255,251,237],a), dark=(c,a)=>tone(c,[49,25,74],a);
function dot(ctx,x,y,rx,ry,color,angle=0) {
  ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,tau);ctx.fillStyle=color;ctx.fill();
}
function line(ctx,points,fill,width=1) {
  ctx.strokeStyle=fill;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
}
function outline(figure) {
  const shape=figure.shape,rng=rngFor(90+figure.area*33+figure.shape*448);
  const p=new Path2D();
  const cx=200,cy=180;
  for(let i=0;i<=180;i++) {
    const a=i/180*tau, s=Math.sin(a),c=Math.cos(a);
    let rad=1+.034*Math.sin(a*3+figure.area*.58);
    if(shape===1) rad+=.12*Math.max(0,-s)**7+.08*Math.cos(a*2);
    if(shape===2) rad+=.073*Math.cos(a*6);
    if(shape===3) rad+=.14*Math.cos(a*2)-.075*Math.cos(a*4);
    if(shape===4) rad+=.032*Math.sin(a*19)+rng()*.022 + .16*(Math.max(0,-s)**4)*Math.abs(Math.sin(a*3));
    if(shape===5) rad+=.06*Math.cos(a*4);
    const x=c*149*rad+cx, y=s*125*rad+cy;
    i?p.lineTo(x,y):p.moveTo(x,y);
  }
  p.closePath();return p;
}
function sparkle(ctx,x,y,r,color) {
  ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x-1,y-1,x,y-r);ctx.quadraticCurveTo(x+1,y-1,x+r,y);
  ctx.quadraticCurveTo(x+1,y+1,x,y+r);ctx.quadraticCurveTo(x-1,y+1,x-r,y);ctx.fillStyle=color;ctx.fill();
}
function makeBody(figure) {
  const canvas=document.createElement('canvas');
  canvas.width=400;canvas.height=328;
  const ctx=canvas.getContext('2d'),p=outline(figure), m=figure.kind, c=figure.tint;
  const rng=rngFor((((figure.baseId??figure.id)+1)*1631457)>>>0);
  const gem=figure.forever;
  const g=ctx.createRadialGradient(133,103,8,205,170,218);
  g.addColorStop(0,light(c,m==='hard'?.86:.73));
  g.addColorStop(.36,light(c,m==='foam'?.26:.16));
  g.addColorStop(.65,c);
  g.addColorStop(.85,dark(c,.37));
  g.addColorStop(1,dark(c,.72));
  if(gem) {
    const polar=ctx.createLinearGradient(74,41,349,292);
    const stops=m==='mirror'?[[0,'#573f8a'],[.11,'#fffef2'],[.23,light(c,.48)],[.39,dark(c,.68)],[.49,'#fffdf4'],[.56,light(c,.59)],[.66,dark(c,.61)],[.84,c],[1,'#ffeed0']]:
      m==='clear'?[[0,'#fff3f5de'],[.25,light(c,.68)],[.46,'#ffffff32'],[.65,'#ffeeff18'],[.89,c],[1,dark(c,.34)]]:
      m==='opal'?[[0,'#fdf6b9'],[.22,'#f3b2f0'],[.43,'#b3fff0'],[.64,c],[.87,'#8a84e1'],[1,'#fff2e8']]:
      m==='glow'?[[0,light(c,.47)],[.35,'#fffbd8'],[.58,light(c,.37)],[.78,c],[1,dark(c,.48)]]:
      m==='lacquer'?[[0,'#fff1d9'],[.24,light(c,.34)],[.43,c],[.68,dark(c,.49)],[.8,dark(c,.61)],[.91,c],[1,'#fff4ca']]:
      [[0,'#f8e4ff'],[.24,light(c,.46)],[.45,c],[.70,dark(c,.48)],[.89,'#afa6f2'],[1,'#f9deef']];
    stops.forEach(([a,k])=>polar.addColorStop(a,k));ctx.fillStyle=polar;
  } else ctx.fillStyle=g;
  ctx.fill(p);
  ctx.save();ctx.clip(p);
  const bounce=ctx.createLinearGradient(0,209,0,320);
  bounce.addColorStop(0,'transparent');bounce.addColorStop(.84,'#ffe7b47d');bounce.addColorStop(1,'#f9b8d526');
  ctx.fillStyle=bounce;ctx.fillRect(0,200,400,128);
  const count={mochi:2100,foam:2250,hard:460,wax:820,fur:1240,jelly:145}[m];
  for(let i=0;i<count;i++) {
    const x=29+rng()*345,y=35+rng()*280;
    const hi = i%2 ? 'rgba(255,251,231,' : 'rgba(54,25,72,';
    if(m==='fur') {
      const lean=(x-196)*.043 + (rng()-.5)*10;
      ctx.strokeStyle=hi+(i%2?.26:.19)+')';
      ctx.lineWidth=.5+rng()*1.6;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+lean*.31,y-6-rng()*11,x+lean,y-3-rng()*19);ctx.stroke();
    } else if(m==='foam') {
      dot(ctx,x,y,.58+rng()**2*3.25,.28+rng()**2*2.18,hi+(i%2?.17:.19)+')',rng()*4);
      if(i%9===0) dot(ctx,x-1,y-1,1.5,1,'#fff8e65f');
    } else if(m==='jelly') {
      const r=.8+rng()**3*7;
      dot(ctx,x,y,r,r*.82,'#fff6ef33');
      if(i%4===0) {dot(ctx,x,y,r*.74,r*.68,'#9c448d23');dot(ctx,x-r*.40,y-r*.4,r*.29,r*.20,'#fffdfabc');}
    } else {
      const r=.35+rng()**3*(m==='mochi'?4.8:2.4);
      dot(ctx,x,y,r,r*(.42+rng()*.53),hi+(i%2 ? .24 : .15)+')',rng()*3);
    }
  }
  if(gem) {
    const hi=ctx.createRadialGradient(134,115,4,143,129,126);
    hi.addColorStop(0,'#fffcf2e6');hi.addColorStop(.22,'#fff8f5a3');hi.addColorStop(1,'#fff2ee00');
    ctx.fillStyle=hi;ctx.fillRect(40,40,330,275);
    if(m==='clear') {
      for(let i=0;i<52;i++){
        const x=64+rng()*270,y=62+rng()*226,r=2+rng()**3*11;
        dot(ctx,x,y,r,r*.84,'#e8e8ff3d');dot(ctx,x-r*.4,y-r*.4,r*.34,r*.26,'#fffdf5bd');
      }
      ctx.beginPath();ctx.ellipse(203,176,133,101,.19,0,tau);ctx.strokeStyle='#eafaffbd';ctx.lineWidth=3.4;ctx.stroke();
    }
    if(m==='glitter'||m==='opal') for(let i=0;i<(m==='glitter'?410:122);i++){
      const x=48+rng()*306,y=50+rng()*250,r=.6+rng()**3*4.5;
      dot(ctx,x,y,r*1.2,r*.50,['#fff0cee8','#fff9f2d4','#31398c60','#d4efffbb','#ff9fbcbe'][i%5],i);
      if(i%12===0) sparkle(ctx,x,y,r+3,'#fff8d6be');
    }
    if(m==='mirror'||m==='lacquer') {
      for(let j=0;j<3;j++) {
        const y=115+j*33;
        ctx.beginPath();ctx.ellipse(194,y,163,18+m.length,.17,0,tau);ctx.fillStyle=j%2?'#ffdbec48':'#fff3d95e';ctx.fill();
      }
    }
    if(m==='glow')for(let i=0;i<8;i++) {
      const a=i*tau/8;
      sparkle(ctx,200+Math.cos(a)*86,179+Math.sin(a)*72,7+i%3*3,'#fffcede0');
    }
    dot(ctx,111,105,43,10,'#fffff1de',-.43);dot(ctx,146,87,18,5,'#ffffffdf',-.32);
    dot(ctx,284,263,29,6,'#fffaf0a2',-.30);
  }
  if(m==='hard') {
    const points=[[43,172],[111,78],[201,47],[286,73],[354,155],[328,260],[231,305],[100,280]];
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],next=points[(i+1)%points.length];
      const inside=[x*.27+142,y*.24+126];
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...next);ctx.lineTo(...inside);ctx.closePath();
      ctx.fillStyle=i%3===1?'#fff9ed4d':i%3===0?'#45235b27':'#f0dfff23';ctx.fill();
      line(ctx,[[x,y],inside,next],i%2?'#fff1d06d':'#6c386a56',1.4);
    }
  }
  if(m==='jelly') {
    const wash=ctx.createLinearGradient(50,98,310,240);
    wash.addColorStop(0,'#fffbdc75');wash.addColorStop(.52,'#ffe9f11a');wash.addColorStop(1,'#8d70ee65');
    ctx.beginPath();ctx.ellipse(197,160,132,100,.17,0,tau);ctx.fillStyle=wash;ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='#ffeef19c';ctx.stroke();
    dot(ctx,109,103,43,13,'#fff9f7b6',-.50);dot(ctx,111,97,33,5,'#fffdf4',-.48);
    dot(ctx,295,244,23,7,'#f9e2ff89',-.62);
  } else if(m==='wax') {
    for(let i=0;i<24;i++){
      const x=60+rng()*280,y=64+rng()*227,w=8+rng()*24;
      ctx.fillStyle=i%2?'#fff4db26':'#5d3a7a24';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y-7);ctx.lineTo(x+w*.59,y+10);ctx.fill();
    }
    dot(ctx,112,104,38,11,'#fff4dd77',-.42);
  } else if(m==='mochi') {
    dot(ctx,137,109,46,19,'#fffae537',-.31);
    for(let i=0;i<40;i++){
      const x=88+rng()*171,y=76+rng()*57;
      dot(ctx,x,y,1+rng()*2,.6+rng(),'#fff9ee83');
    }
  }
  ctx.restore();ctx.lineWidth=m==='fur'?1.25:2.4;
  ctx.strokeStyle=dark(c,.48);ctx.stroke(p);
  if(m==='fur') for(let i=0;i<216;i++){
    const a=i*tau/216, c1=Math.cos(a),s=Math.sin(a);
    const rad=1+.034*Math.sin(a*3+figure.area*.58)+.032*Math.sin(a*19)+.16*Math.max(0,-s)**4*Math.abs(Math.sin(a*3));
    const x=200+149*c1*rad,y=180+125*s*rad;
    const v=4+rng()*14;
    line(ctx,[[x-c1*7,y-s*5],[x+c1*v+s*5,y+s*v]],i%4?light(c,.27):dark(c,.37),.5+rng()*1.7);
  }
  return {canvas,p};
}
function body(figure) {
  const key=figure.baseId??figure.id;
  if(!cached.has(key)) {
    if(cached.size>=20) cached.delete(cached.keys().next().value);
    cached.set(key,makeBody(figure));
  }
  return cached.get(key);
}
function cracks(ctx,figure,p,wear) {
  wear=Math.ceil(wear*USES/(figure.uses??USES));
  if(!wear)return;
  const wax=figure.kind==='wax',hard=figure.kind==='hard';
  if(!wax && wear<7)return;
  const count=wax?Math.min(19,wear*2+2):hard?wear-4:wear-6;
  const rng=rngFor(655846+figure.id*983);
  ctx.save();ctx.clip(p);
  for(let i=0;i<count;i++){
    const a=rng()*tau,s=rng()*69+21,ox=199+Math.cos(a)*s,oy=177+Math.sin(a)*s;
    const length=14+rng()*53 + (wax?16:0);
    const arr=[[ox,oy]];
    for(let j=1;j<=4;j++){
      const n=j/4*length;
      arr.push([ox+Math.cos(a)*n+Math.sin(a)*((j%2?1:-1)*rng()*11),oy+Math.sin(a)*n+Math.cos(a)*((j%2?-1:1)*rng()*11)]);
    }
    line(ctx,arr.map(([x,y])=>[x+1.4,y+1.5]),'#fff6e391',wax?2.0:1.45);
    line(ctx,arr,wax?'#86586bb0':'#71437680',wax?1.32:.90);
    if(i%2===0) line(ctx,[arr[2],[arr[2][0]+Math.sin(a)*15,arr[2][1]-Math.cos(a)*17]],'#7c516a84',1);
  }
  ctx.restore();
}
export function releaseDepth(figure,seconds,from=1,soft=false) {
  const mat=materials[figure.kind],t=Math.max(0,seconds);
  return from*(mat.depth*Math.exp(-mat.release*t) -
    (soft?0:mat.bounce*Math.sin(t*(figure.kind==='jelly'?24:18))*Math.exp(-t*5.1)));
}
function face(ctx,figure,strength){
  const s=Math.max(0,strength);
  dot(ctx,152,197,15,8,'#ef65905b',-.10);dot(ctx,246,197,15,8,'#ef65905b',.10);
  for(const x of [165,235]) {
    if(s>.19) {
      line(ctx,[[x-8,180],[x,175],[x+8,181]],'#492a4c',4);
    } else {
      dot(ctx,x,175,7.2,9.2,'#4f3152');dot(ctx,x-2,172,2.2,2.75,'#fff9ec');
    }
  }
  ctx.beginPath();ctx.moveTo(188,191);ctx.quadraticCurveTo(200,204+s*16,212,191);
  ctx.lineCap='round';ctx.lineWidth=3.25;ctx.strokeStyle='#5f364c';ctx.stroke();
}
const rarityLight={rare:['#c5e9ff','#faf6ff','#b5bcff'],super:['#ffe0f1','#fff1ad','#bff2ec']};
function fracture(ctx,figure,burst,soft) {
  const kind=figure.kind,c=figure.tint,brittle=kind==='hard'||kind==='wax';
  const {canvas:bodyCanvas}=body(figure),t=clamp(burst),ease=1-(1-t)**2;
  const span=soft?38:brittle?104:77;
  if(t<.48){
    const spread=(soft?16:33)*ease;
    ctx.save();ctx.globalAlpha=clamp(1-t*2.10);
    for(const side of [-1,1]){
      ctx.save();ctx.translate(side*spread,14+t*t*75);
      if(!soft)ctx.rotate(side*t*(brittle?.81:.46));
      const part=side<0?0:200;
      ctx.drawImage(bodyCanvas,part,0,200,328,part-200,-300,200,328);
      ctx.translate(-200,-300);ctx.beginPath();ctx.rect(part,0,200,328);ctx.clip();
      face(ctx,figure,.30);ctx.restore();
    }
    ctx.restore();
  }
  if(t<.54){
    ctx.save();ctx.globalAlpha=(1-t/.54)*.55;
    ctx.beginPath();ctx.ellipse(0,-105,14+ease*72,10+ease*55,0,0,tau);
    ctx.strokeStyle=brittle?'#fff1bd':'#fff8da';ctx.lineWidth=(1-t)*3;ctx.stroke();
    ctx.restore();
  }
  const rng=rngFor(991827+figure.id*263),count=soft?12:kind==='fur'?21:kind==='wax'?31:23;
  for(let i=0;i<count;i++) {
    const a=(i/count)*tau+(rng()-.5)*.21,vel=span*(.65+rng()*1.25);
    const x=Math.cos(a)*vel*ease,y=-110+Math.sin(a)*vel*ease-(soft?0:21)*Math.sin(t*Math.PI)+t*t*104;
    const r=(3+rng()*9)*(1-t*.64), collar=rarityLight[figure.rarity];
    const color=i%6===0&&collar?collar[i%3]:i%3===1?light(c,.61):i%3===0?dark(c,.25):c;
    ctx.save();ctx.globalAlpha=clamp((1-t)*1.31);
    ctx.translate(x,y);
    if(!soft)ctx.rotate(a+rng()*t*4);
    if(brittle){
      ctx.beginPath();ctx.moveTo(-r,r*.58);ctx.lineTo(r,-r*.8);ctx.lineTo(r*.3,r);ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
      if(!soft)line(ctx,[[-r,r*.58],[r,-r*.8]],light(c,.78),.85);
    }else if(kind==='fur'){
      line(ctx,[[-r,r*.25],[0,-r*.22],[r,r*.14]],color,Math.max(1,r*.36));
    }else{
      dot(ctx,0,0,r*(kind==='jelly'?1.18:1),r*(kind==='foam'?1:.69),color);
      if(kind==='jelly')dot(ctx,-r*.32,-r*.19,r*.31,r*.19,'#fffdf3ab');
    }
    ctx.restore();
  }
}
export function drawSpecimen(canvas,figure,{depth=0, drag=0, wear=0, burst=-1, tiny=false, swipe=0, lift=0, twist=0, shine=0, prep=false, soft=false}={}) {
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height, mat=materials[figure.kind],c=figure.tint;
  const scale=Math.min(w/470,h/410);
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.translate(w*.5,h*(tiny?.57:.68));ctx.scale(scale,scale);
  const shadow=ctx.createRadialGradient(0,0,6,0,0,159);
  shadow.addColorStop(0,'#2817356f');shadow.addColorStop(.56,'#2e173642');shadow.addColorStop(1,'#2e173600');
  dot(ctx,0,1,156+Math.max(depth,0)*72,30,shadow);
  if(burst>=0) {
    fracture(ctx,figure,burst,soft);
  } else {
    const {canvas:img,p}=body(figure), gem=figure.forever;
    const dx=clamp(drag,-1,1),side=clamp(swipe,-1,1),tug=clamp(lift,-1,1),turn=clamp(twist,-1,1);
    const strain=Math.abs(side), rarity=rarityLight[figure.rarity];
    if(rarity){
      const halo=ctx.createRadialGradient(0,-112,15,0,-112,181);
      halo.addColorStop(0,rarity[0]+'81');halo.addColorStop(.59,rarity[2]+'58');halo.addColorStop(1,'transparent');
      dot(ctx,0,-116,179,147,halo);
      ctx.save();ctx.lineWidth=2.2;
      ctx.beginPath();ctx.ellipse(0,-5,145,30,-.05,0,tau);ctx.strokeStyle=rarity[2];ctx.stroke();
      for(let i=0;i<(figure.rarity==='super'?6:3);i++){
        const a=i*2.1+.35,x=Math.cos(a)*164,y=-104+Math.sin(a)*97;
        sparkle(ctx,x,y,5+i%3*2+shine*5,rarity[i%3]);
      }
      ctx.restore();
    }
    if(gem && (shine>0 || figure.kind==='glow')){
      const halo=ctx.createRadialGradient(0,-116,12,0,-116,190);
      halo.addColorStop(0,light(c,.57));halo.addColorStop(1,'transparent');
      ctx.save();ctx.globalAlpha=(figure.kind==='glow'?.30:.10)+Math.min(.48,shine*.5);
      dot(ctx,0,-117,190,147,halo);ctx.restore();
    }
    ctx.rotate(side*.17+turn*.45);
    ctx.transform(1+depth*.49+strain*.25-Math.abs(tug)*.08,side*.08+turn*.20,
      -dx*Math.min(.19,depth*.30)+side*.14+turn*.23,1-depth+Math.abs(tug)*.30-Math.abs(turn)*.10,dx*24+side*29,tug*28);
    ctx.translate(-200,-300);
    ctx.drawImage(img,0,0);
    cracks(ctx,figure,p,wear);
    if(prep&&!gem){
      ctx.save();ctx.clip(p);
      const seam=[[192,60],[207,110],[186,145],[207,181],[193,227],[214,279]];
      if(figure.kind==='wax'||figure.kind==='hard'){
        line(ctx,seam,'#fff2d8',4.8);
        line(ctx,seam.map(([x,y])=>[x-1,y]),'#623e65',1.45);
      } else {
        ctx.globalAlpha=.43;line(ctx,[[201,65],[193,110],[205,178],[197,221],[212,280]],light(c,.84),5.5);
      }
      ctx.restore();
    }
    if(gem||rarity){
      const marks=rarity?(figure.rarity==='super'?10:6):figure.kind==='glitter'||figure.kind==='opal'?13:figure.kind==='glow'?11:7;
      ctx.save();ctx.clip(p);
      for(let i=0;i<marks;i++){
        const xx=81+(i*7%13)*18+side*27,yy=101+(i*43%153)+lift*12;
        ctx.globalAlpha=(tiny?.48:.40)+shine*.47*(i%2?.8:.4);
        sparkle(ctx,xx,yy,4+(i%4)*2+shine*4,rarity?rarity[i%3]:i%3===0?'#ffe7aa':'#fffcf0');
      }
      if(shine>.01){
        ctx.globalAlpha=Math.min(.76,shine);
        const x=115+side*84;
        dot(ctx,x,127+lift*28,45,7,'#fff9eeeb',-.61);
      }
      ctx.restore();
    }
    face(ctx,figure,depth);
    if(wear>=(figure.uses??USES)-2 && (figure.kind==='jelly'||figure.kind==='mochi')) dot(ctx,295,242,7,12,'#fff3e497',-.42);
  }
  ctx.restore();
}

const noiseCache=new WeakMap();
function noiseFor(audio) {
  if (!noiseCache.has(audio)) {
    const n=audio.createBuffer(1,Math.floor(audio.sampleRate*.54),audio.sampleRate);
    const data=n.getChannelData(0),rng=rngFor(45213);
    for(let i=0;i<data.length;i++) data[i]=rng()*2-1;
    noiseCache.set(audio,n);
  }
  return noiseCache.get(audio);
}
export function tactileSound(audio,figure,phase='press',wear=0,amount=1) {
  if(!audio || (audio.state!=='running' && typeof audio.startRendering!=='function'))return;
  const now=audio.currentTime,kind=figure.kind;
  function hiss(delay,type,freq,duration,volume,q=.6) {
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),start=now+delay;
    src.buffer=noiseFor(audio);filter.type=type;filter.frequency.value=freq;filter.Q.value=q;
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);src.connect(filter).connect(gain).connect(audio.destination);
    src.start(start,delay*.11);src.stop(start+duration+.005);
  }
  function thump(start,from,to,time,volume) {
    const at=now+start,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+time);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,at+time);osc.connect(gain).connect(audio.destination);
    osc.start(at);osc.stop(at+time+.004);
  }
  if(phase==='break') {
    const brittle=kind==='wax'||kind==='hard', airy=kind==='fur'||kind==='foam';
    const base=brittle?(kind==='wax'?2060:2990):kind==='jelly'?735:airy?410:1050;
    const layers=kind==='wax'?6:kind==='foam'?3:4;
    for(let i=0;i<layers;i++)hiss(i*(brittle?.023:.035),airy?'lowpass':'bandpass',base+i*(brittle?272:120),.05+i*.014, .084-i*.010,brittle?1.72:1.12);
    thump(.004,kind==='hard'?221:kind==='jelly'?165:112,airy?55:73,.18,airy?.08:.10);
    if(kind==='jelly'||kind==='mochi')thump(.073,265,114,.105,.038);
    return;
  }
  const rel=phase==='release',a=clamp(amount,.48,1);
  if(phase==='swipe') {
    const table={mochi:850,jelly:1290,hard:2160,wax:2400,fur:3200,foam:550,clear:2800,lacquer:980,glitter:3950,glow:1210,mirror:4600,opal:3200};
    const pitch=table[kind]??1200;
    hiss(0,'bandpass',pitch,.187,.054*a,1.08);
    if(figure.forever)thump(.022,pitch*.29,pitch*.19,.13,.033*a);
    else if(kind==='jelly')thump(.026,335,224,.13,.028*a);
    return;
  }
  if(figure.forever){
    const base={clear:940,lacquer:252,glitter:1220,glow:464,mirror:1310,opal:732}[kind];
    const time={clear:.23,lacquer:.30,glitter:.14,glow:.37,mirror:.11,opal:.26}[kind];
    thump(0,base*(rel?.58:1.22),base*(rel?1.34:.68),time,.061*a);
    hiss(.008,kind==='glow'?'lowpass':'bandpass',base*2.8,time*.91,.043*a,1.24);
    if(kind==='glitter'||kind==='opal')for(let i=1;i<=3;i++)thump(.033*i,base*(1+i*.24),base*(1.04+i*.09),.094,.026*a);
    if(kind==='clear'||kind==='mirror')thump(.027,base*2.02,base*1.46,.12,.022*a);
    return;
  }
  if(kind==='wax'){
    if(rel)hiss(0,'bandpass',920,.19,.035);
    else for(let i=0;i<Math.min(4,2+Math.floor(wear/3));i++)hiss(i*.021,'highpass',1650+i*450,.038+i*.004,.10*a/(1+i*.42),.7);
  } else if(kind==='hard') {
    if(!rel){hiss(0,'bandpass',2710,.048,.084*a,2.0);thump(.001,650,264,.1,.058*a);}
    else thump(0,260,160,.06,.019);
  } else if(kind==='fur') {
    hiss(0,'bandpass',rel?1330:2850,rel?.23:.15,(rel?.034:.057)*a,.68);
    hiss(.028,'lowpass',530,.18,.029*a,.67);
  } else if(kind==='foam') {
    hiss(0,'lowpass',rel?610:440,rel?.40:.24,(rel?.055:.082)*a,.58);
    if(!rel)thump(0,88,44,.165,.036*a);
  } else if(kind==='jelly') {
    thump(0,rel?114:182,rel?530:62,rel?.18:.10,.069*a);
    if(rel)thump(.074,256,112,.105,.039*a);
    else hiss(.008,'bandpass',560,.09,.043*a,1.8);
  } else {
    thump(0,rel?130:166,rel?239:53,.14,.081*a);
    hiss(0,'bandpass',rel?1380:665,rel?.16:.095,.049*a);
  }
}
