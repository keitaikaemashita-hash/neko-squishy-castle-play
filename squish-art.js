import { materials, USES } from './treasure.js?v=32';
import { toyOutline, decorateToy, crownToy } from './toy-shapes.js?v=30';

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
  const [shape,motif]=(figure.design??'').split('/');
  const designed=toyOutline(shape);
  const ctx=canvas.getContext('2d'),p=designed??outline(figure), m=figure.kind, c=figure.tint;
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
  if(designed)decorateToy(ctx,shape,motif);
  ctx.restore();ctx.lineWidth=m==='fur'?1.9:2.8;
  ctx.strokeStyle=dark(c,.48);ctx.stroke(p);
  if(designed)crownToy(ctx,shape,motif);
  if(m==='fur'&&!designed) for(let i=0;i<216;i++){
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
// Different substances keep their shape for different times after letting go.
const recovery={
  mochi:[.035,.102,.20,15,.052,5.2],jelly:[.012,.040,.11,25,.117,8.3],
  foam:[.13,.245,.46,0,0,2.15],fur:[.055,.13,.28,0,0,4.35],
  wax:[.020,.061,.23,10,.019,5.1],hard:[0,.022,.055,29,.018,18],
  clear:[.019,.052,.13,22,.074,7.4],lacquer:[.066,.15,.27,11,.038,4],
  glitter:[.024,.072,.14,21,.049,7],glow:[.085,.19,.32,9,.034,3.9],
  mirror:[.014,.040,.095,24,.054,10],opal:[.035,.078,.16,19,.07,5.7],
};
export function squishRecovery(figure,age,depth,pressure,motion=0,soft=false){
  const t=Math.max(0,age),p=materials[figure.kind];
  const [delay,slow,tail,hz,bounce,restore]=recovery[figure.kind]??recovery.mochi;
  const time=Math.max(0,t-delay), fade=Math.exp(-time*restore);
  const raw=Math.exp(-time*p.release);
  const body=depth*(raw*.72+fade*.28);
  const spring=soft?0:depth*bounce*2.7*Math.sin(time*hz)*Math.exp(-time/(tail||.1));
  const anchor=pressure*Math.exp(-Math.max(0,t-delay*.5)/(slow||.05));
  const drag=Math.exp(-time*(restore+3.5))*(soft||!hz?1:Math.cos(time*hz*.72));
  return {depth:Math.max(-.062,body-spring),pressure:anchor,pull:motion*drag,
    rim:soft?0:pressure*fade*Math.max(0,Math.sin(Math.PI*Math.min(1,time/(tail*1.9))))};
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
// Keepsakes use the shared shape and face, but each finish has its own rebound and optics.
const finishMotion={
  clear:{spread:.27,tall:.32,wave:20,decay:3.7,elastic:.17,colors:['#97eeff','#e6fbff','#ada1ed']},
  lacquer:{spread:.16,tall:.22,wave:13,decay:5.5,elastic:.085,colors:['#fff2b0','#ffa9b7','#ffcf81']},
  glitter:{spread:.29,tall:.31,wave:25,decay:4.3,elastic:.18,colors:['#ffe79b','#ffb8e1','#bcbbff']},
  glow:{spread:.25,tall:.27,wave:14,decay:3.4,elastic:.19,colors:['#fff19a','#adffc1','#fffad4']},
  mirror:{spread:.11,tall:.16,wave:27,decay:6.8,elastic:.10,colors:['#fff8e7','#abb8ff','#d5eaff']},
  opal:{spread:.25,tall:.35,wave:17,decay:3,elastic:.21,colors:['#acfaf3','#fea8ef','#d4b5ff']}
};
function keepsakeMotion(kind,age,phase,shine,side,tug,turn,soft) {
  const style=finishMotion[kind];
  if(!style) return null;
  const energy=clamp(shine),a=Math.max(0,Math.min(age,5));
  const release=phase==='release';
  const rebound=release&&!soft?-Math.sin(a*style.wave)*Math.exp(-a*style.decay)*style.elastic:0;
  const intensity=release?Math.max(energy,Math.exp(-a*(soft?6:3.4))*.91):energy;
  return {style,a,release,rebound,intensity,soft,side,tug,turn};
}
function auraTrail(ctx,kind,k) {
  const {intensity:v,a,release,soft,side,tug,style}=k;
  if(v<.035) return;
  ctx.save();
  if(kind==='glow'){
    const bloom=ctx.createRadialGradient(0,-114,28,0,-114,205);
    bloom.addColorStop(0,style.colors[0]);bloom.addColorStop(.55,'#ffe87b92');bloom.addColorStop(1,'transparent');
    ctx.globalAlpha=v*.49;dot(ctx,0,-118,194,142,bloom);
  }
  const count=soft?5:kind==='glitter'?23:kind==='glow'?11:kind==='opal'?13:9;
  for(let i=0;i<count;i++){
    const q=i*2.39996+.8;
    const scatter=release&&!soft?Math.min(1,a*(.9+(i%4)*.45)):0;
    const x=Math.cos(q)*(143+scatter*(19+i%4*19))+(soft?0:side*(13+i%5*8));
    const y=-109+Math.sin(q)*(89+scatter*(19+i%3*15))+(soft?0:tug*30);
    const size=(4+i%4*2)*(kind==='glitter'?1.07:1);
    ctx.globalAlpha=v*(i%3===0?.85:.52);
    const fill=style.colors[i%3];
    if(kind==='clear'){
      ctx.strokeStyle=fill;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(x,y,size,size*.81,0,0,tau);ctx.stroke();
      dot(ctx,x-size*.31,y-size*.3,2,1.4,'#ffffff');
    } else if(kind==='lacquer'){
      if(i%2)continue;
      line(ctx,[[x-23,y+9],[x-9,y+2],[x+9,y-4]],fill,3+i%3);
    } else if(kind==='mirror'){
      if(i%3===0)starMirror(ctx,x,y,size,fill);
      else line(ctx,[[x-12,y+6],[x+11,y-5]],fill,1.8);
    } else if(kind==='opal'){
      sparkle(ctx,x,y,size,fill);if(i%3===0)dot(ctx,x+12,y+5,3.5,2,style.colors[(i+1)%3]);
    } else if(kind==='glow'){
      dot(ctx,x,y,size*.63,size*.61,fill);ctx.globalAlpha*=.68;dot(ctx,x,y,size*1.35,size*1.25,fill);
    } else sparkle(ctx,x,y,size,fill);
  }
  ctx.restore();
}
function starMirror(ctx,x,y,size,color){
  sparkle(ctx,x,y,size*1.18,color);
  line(ctx,[[x-size*2.2,y],[x+size*2.2,y]],color,1);
}
function keepsakeFinish(ctx,kind,p,k,inputX,inputY) {
  const {intensity:v,style,side,tug,turn,a,release,soft}=k;
  if(v<.018) return;
  const drift=soft?0:release?Math.max(0,a)*36:0;
  const x=200+88*inputX+side*45, y=168+58*inputY+tug*27;
  ctx.save();ctx.clip(p);ctx.globalAlpha=v;
  if(kind==='clear'){
    const lens=ctx.createRadialGradient(x-11,y-10,2,x,y,111);
    lens.addColorStop(0,'#ffffffcc');lens.addColorStop(.40,'#9af8ff54');lens.addColorStop(.85,'#fff2ff37');lens.addColorStop(1,'transparent');
    dot(ctx,x,y,133,93,lens);
    for(let j=0;j<3;j++){
      ctx.beginPath();ctx.ellipse(x,y,111-j*23,80-j*19,.23+turn,2.9,5.1);
      ctx.strokeStyle=style.colors[j];ctx.lineWidth=j===0?5.5:2.2;ctx.stroke();
    }
    for(let j=0;j<7;j++){const r=3+j%3*2;dot(ctx,105+j*28+side*24,156+(j*19)%79-drift,r,r*.77,'#ebfcff9e');}
  } else if(kind==='lacquer'||kind==='mirror'){
    const mirrored=kind==='mirror', ang=mirrored?-.44+turn*.53:-.18+turn*.22;
    ctx.translate(x,y);ctx.rotate(ang);
    const shine=ctx.createLinearGradient(0,-53,0,45);
    if(mirrored){
      [[0,'#a29ef200'],[.22,'#42448870'],[.36,'#d7e9ffc9'],[.43,'#ffffff'],[.51,'#ffe4a6'],[.53,'#ffffff'],[.63,'#59549a90'],[1,'transparent']].forEach(([t,c])=>shine.addColorStop(t,c));
    } else {
      [[0,'#ffeed500'],[.26,'#fff6c937'],[.49,'#fff6d3f0'],[.63,'#fff2d263'],[1,'transparent']].forEach(([t,c])=>shine.addColorStop(t,c));
    }
    dot(ctx,0,0,mirrored?240:166,mirrored?64:41,shine);
    ctx.save();ctx.globalAlpha*=.82;
    line(ctx,[[-112,-12],[-60,-17],[-15,-18],[36,-14],[82,-7]],'#fffbed',mirrored?2:6);ctx.restore();
  } else if(kind==='glow'){
    const core=ctx.createRadialGradient(x,y,4,x,y,119);
    core.addColorStop(0,'#ffffe9');core.addColorStop(.25,'#fff7afdf');core.addColorStop(.61,'#e8fe8880');core.addColorStop(1,'transparent');
    dot(ctx,x,y,130,110,core);
    for(let j=0;j<3;j++){
      ctx.beginPath();ctx.ellipse(x,y,31+j*25+drift,23+j*18+drift*.68,turn,0,tau);
      ctx.strokeStyle=j%2?'#efffb1':'#fff9bf';ctx.lineWidth=2.7-j*.4;ctx.stroke();
    }
  } else if(kind==='opal'){
    for(let j=0;j<3;j++){
      const yy=y-44+j*37+drift*.45;
      ctx.beginPath();ctx.moveTo(x-194,yy+38);ctx.bezierCurveTo(x-120,yy-51,x+48,yy+42,x+190,yy-22);
      ctx.strokeStyle=style.colors[j];ctx.lineWidth=22;ctx.globalAlpha=v*.37;ctx.stroke();
      ctx.lineWidth=3;ctx.globalAlpha=v*.79;ctx.stroke();
    }
  } else {
    for(let j=0;j<(soft?12:32);j++){
      const t=j*2.39996, dist=17+j*3.7;
      const xx=x+Math.cos(t)*dist+side*21, yy=y+Math.sin(t)*dist*.7-drift*(j%4)*.45;
      ctx.globalAlpha=v*(.50+.4*(j%4)/3);
      if(j%4===0)sparkle(ctx,xx,yy,5+j%3*2,style.colors[j%3]);
      else dot(ctx,xx,yy,1.8+j%3,1.25+j%2,style.colors[j%3],t);
    }
  }
  ctx.restore();
}
// Push the actual outside edge out on neighboring rows. The outline is drawn from
// the same cached body; this is an edge-only accent, not another full-size mesh.
function elasticShoulder(ctx,img,w,h,tx,ty,force,figure,soft){
  const flex={mochi:1,jelly:.92,foam:.67,fur:.53,wax:.23,hard:.06,clear:.80,lacquer:.66,glitter:.61,glow:.78,mirror:.28,opal:.69}[figure.kind]??.60;
  const blend=flex*force*(soft?.53:1);
  if(blend<.045)return;
  const m=ctx.getTransform().inverse(), px=(tx+1)*w/2,py=(ty+1)*h/2;
  const x=clamp(m.a*px+m.c*py+m.e,66,334),y=clamp(m.b*px+m.d*py+m.f,85,262);
  const toward=x<200?-1:1, edge=toward<0?0:200;
  const middle=328*.5, stride=164/7;
  // Only the nearer half of the body has a local bulge; the whole-body squash is already rendered.
  for(let i=0;i<7;i++){
    const at=middle-82+i*stride, dist=(at+stride*.5-y)/57;
    const bump=Math.abs(dist)<1.22?Math.sin(Math.min(1,Math.abs(dist)) * Math.PI*.94)*Math.exp(-dist*dist*.65):0;
    if(bump<.05)continue;
    const extent=bump*blend*(flex>.80?23:14)*(Math.abs(x-200)/134*.59+.41);
    if(extent<.5)continue;
    ctx.drawImage(img,edge,at,200,stride+.5,edge-(toward<0?extent:0),at,200+extent,stride+.5);
  }
}
// A localized lens follows the finger. Material changes its size, grain and rebound,
// independently of the existing whole-body squash or the rare halo.
function fingerImpression(ctx,img,path,figure,w,h,tx,ty,force,phase,age,soft,rim){
  if(force<.018&&rim<.018)return;
  const hard=figure.kind==='hard'||figure.kind==='wax';
  const plush=figure.kind==='fur'||figure.kind==='foam';
  const wet=figure.kind==='jelly'||['clear','lacquer','opal'].includes(figure.kind);
  const inverse=ctx.getTransform().inverse();
  const px=(tx+1)*w/2,py=(ty+1)*h/2;
  const x=clamp(inverse.a*px+inverse.c*py+inverse.e,70,330);
  const y=clamp(inverse.b*px+inverse.d*py+inverse.f,92,266);
  const f=clamp(force,0,1)*(soft?.68:1), swell=clamp(rim,0,1);
  const rx=(hard?24:plush?48:53)*(0.77+f*.28),ry=rx*(phase==='drag'?.57:.76);
  ctx.save();ctx.clip(path);
  // Render a localized texture stretch, then light the shoulder around the depression.
  // Existing surface features stay recognizable; do not obscure the freckles/face.
  if(!hard){
    const side=x<200?-1:1, off=side*(rx*.91);
    ctx.save();ctx.translate(x+off,y+ry*.24);ctx.scale(1,.64);
    const shoulder=ctx.createRadialGradient(0,0,0,0,0,rx*.92);
    shoulder.addColorStop(0,wet?'#fffff488':'#ffefcb85');
    shoulder.addColorStop(.54,wet?'#f8ffff40':'#ffe2c536');
    shoulder.addColorStop(1,'#fff2dd00');
    ctx.globalAlpha=Math.min(.82,f*.72+swell*.86);
    dot(ctx,0,0,rx*.92,rx*.92,shoulder);
    ctx.restore();
  }
  const patch=new Path2D();
  patch.ellipse(x,y,rx,ry,-.18,0,tau);
  ctx.save();ctx.clip(patch);ctx.globalAlpha=f*(hard?.18:.34);
  ctx.translate(x,y);
  ctx.scale(1+f*(hard?.06:.23),1+f*(hard?.03:.15));
  ctx.drawImage(img,-x,-y);
  ctx.restore();
  ctx.translate(x,y);ctx.rotate(-.18);ctx.scale(1,ry/rx);
  const pit=ctx.createRadialGradient(-rx*.18,-rx*.27,1,0,0,rx);
  pit.addColorStop(0,hard?'#5e3f7044':plush?'#56364569':'#59296372');
  pit.addColorStop(.51,hard?'#613a504f':'#68405b48');
  pit.addColorStop(.78,'#613c540c');pit.addColorStop(1,'#613c5400');
  ctx.globalAlpha=f;dot(ctx,0,0,rx,rx,pit);
  ctx.beginPath();ctx.ellipse(0,0,rx*.68,rx*.60,0,.18,Math.PI*.86);
  ctx.strokeStyle=wet?'#fffdeed9':plush?'#fff1c786':'#fff4ddae';
  ctx.lineWidth=hard?1.7:3.2;ctx.stroke();
  if(plush){
    for(let i=0;i<8;i++){
      const a=i*.76,k=rx*(.64+(i%3)*.10);
      const u=Math.cos(a),v=Math.sin(a);
      line(ctx,[[u*k,v*k],[u*(k-9)-v*4,v*(k-9)+u*4]],i%2?'#fff2cc9b':'#61375c83',1.5);
    }
  }
  if(wet&&phase==='release'&&!soft&&age<.42){
    ctx.globalAlpha=swell*.68;
    ctx.beginPath();ctx.arc(0,0,rx*(.65+age*2.8),.2,Math.PI*1.48);ctx.lineWidth=2;ctx.strokeStyle='#f7feff';ctx.stroke();
  }
  ctx.restore();
}
export function drawSpecimen(canvas,figure,{depth=0, drag=0, wear=0, burst=-1, tiny=false, swipe=0, lift=0, twist=0, shine=0, prep=false, soft=false, touchPhase='idle', touchAge=0, touchX=0, touchY=0, pressure=0, rim=0}={}) {
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height, mat=materials[figure.kind],c=figure.tint;
  const scale=Math.min(w/470,h/410);
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.translate(w*.5,h*(tiny?.78:.70));ctx.scale(scale,scale);
  const shadow=ctx.createRadialGradient(0,0,6,0,0,159);
  shadow.addColorStop(0,'#2817356f');shadow.addColorStop(.56,'#2e173642');shadow.addColorStop(1,'#2e173600');
  dot(ctx,0,1,156+Math.max(depth,0)*72,30,shadow);
  if(burst>=0) {
    fracture(ctx,figure,burst,soft);
  } else {
    const {canvas:img,p}=body(figure), gem=figure.forever;
    const dx=clamp(drag,-1,1),side=clamp(swipe,-1,1),tug=clamp(lift,-1,1),turn=clamp(twist,-1,1);
    const strain=Math.abs(side), rarity=rarityLight[figure.rarity];
    const finish=gem&&!tiny?keepsakeMotion(figure.kind,touchAge,touchPhase,shine,side,tug,turn,soft):null;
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
    if(finish) auraTrail(ctx,figure.kind,finish);
    const extra=finish&&!soft?finish.style:null;
    const rebound=extra?finish.rebound:0;
    // Pulls upward get more headroom before the rotated silhouette reaches the canvas edge.
    if(extra)ctx.translate(0,Math.abs(turn)*22+Math.max(0,-tug)*58);
    ctx.rotate(side*(extra?.28:.17)+turn*(extra?.54:.45));
    ctx.transform(1+depth*.49+strain*(.25+(extra?.spread??0))-Math.abs(tug)*.08+rebound*.58,
      side*.08+turn*.20,
      -dx*Math.min(.19,depth*.30)+side*.14+turn*.23,
      extra?Math.max(.33,1-depth+Math.abs(tug)*(.30+extra.tall)-Math.abs(turn)*.10-rebound):
        1-depth+Math.abs(tug)*.30-Math.abs(turn)*.10,
      dx*24+side*(extra?43:29),tug*(extra?46:28)+rebound*33);
    ctx.translate(-200,-300);
    ctx.drawImage(img,0,0);
    if(!tiny&&!prep&&(pressure>.02||rim>.02)){
      elasticShoulder(ctx,img,w,h,touchX,touchY,pressure+rim*.37,figure,soft);
      fingerImpression(ctx,img,p,figure,w,h,touchX,touchY,pressure,touchPhase,touchAge,soft,rim);
    }
    cracks(ctx,figure,p,wear);
    if(prep&&!gem){
      ctx.save();ctx.clip(p);
      const seam=[[192,60],[207,110],[186,145],[207,181],[193,227],[214,279]];
      if(figure.kind==='wax'||figure.kind==='hard'){
        line(ctx,seam,'#fff2d8',4.8);
        line(ctx,seam.map(([x,y])=>[x-1,y]),'#623e65',1.45);
      } else {
        ctx.globalAlpha=.52;line(ctx,[[201,65],[193,110],[205,178],[197,221],[212,280]],light(c,.84),6.5);
      }
      if(!soft) {
        const fork=figure.kind==='wax'||figure.kind==='hard';
        const f=rarityLight[figure.rarity]??['#fff1a8','#ffe3a6'];
        ctx.globalAlpha=.81;
        for(let j=0;j<6;j++){
          const xx=176+(j*19)%50,yy=95+j*32;
          if(fork)line(ctx,[[201,yy+12],[xx,yy],[xx+(j%2?7:-8),yy-12]],f[j%2],2);
          else sparkle(ctx,xx,yy,3+j%3*2,f[j%2]);
        }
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
    if(finish) keepsakeFinish(ctx,figure.kind,p,finish,clamp(touchX,-1,1),clamp(touchY,-1,1));
    const shape=figure.design?.split('/')[0];
    if(!['rainbow','chest','boot'].includes(shape)){
      ctx.save();
      if(shape==='donut')ctx.translate(0,53);
      if(shape==='moon')ctx.translate(-69,0);
      if(shape==='twin'){
        ctx.save();ctx.translate(25,57);ctx.scale(.59,.64);face(ctx,figure,depth);ctx.restore();
        ctx.translate(139,57);ctx.scale(.59,.64);
      }
      face(ctx,figure,depth);
      ctx.restore();
    }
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
export function tactileSound(audio,figure,phase='press',wear=0,amount=1,output=audio?.destination) {
  if(!audio || (audio.state!=='running' && typeof audio.startRendering!=='function'))return;
  const now=audio.currentTime,kind=figure.kind;
  function hiss(delay,type,freq,duration,volume,q=.6) {
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),start=now+delay;
    src.buffer=noiseFor(audio);filter.type=type;filter.frequency.value=freq;filter.Q.value=q;
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);src.connect(filter).connect(gain).connect(output);
    src.start(start,delay*.11);src.stop(start+duration+.005);
  }
  function thump(start,from,to,time,volume) {
    const at=now+start,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+time);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,at+time);osc.connect(gain).connect(output);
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
