// Presentation only: bounded deterministic effects, never advances the simulation or consumes its RNG.
const TAU=Math.PI*2;
const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n));
const colors={
  scratch:['#834361','#ffe2bc'],fire:['#a54144','#ffbc62'],ice:['#356f9d','#c3f7ff'],
  lightning:['#63418c','#fff392'],wind:['#317d68','#d6ffc5'],
  orbit:['#784897','#f5d9ff'],barrier:['#376a90','#cbfaff'],burst:['#9e4d99','#ffd8ee'],
  star:['#765083','#fff1a6'],
};
const moments={
  coin:[.30,26,3,'#98682d','#ffe29c'],
  bead:[.31,29,3,'#387798','#c6f8ff'],
  gem:[.58,49,7,'#765284','#f1c7ff'],
  bank:[.66,117,11,'#8b5c36','#fff0a9'],
  level:[.67,70,9,'#466c9d','#fff0b4'],
  'magnet-land':[.57,91,9,'#8b6739','#fcf4ae'],
  'enemy-defeat':[.54,52,8,'#af547b','#ffe2f3'],
  'boss-entry':[.91,119,12,'#754264','#ffc68f'],
  'boss-defeat':[1.12,135,16,'#86508a','#ffe89b'],
};
const strength={coin:0,bead:0,gem:1,bank:2,level:2,'magnet-land':2,'enemy-defeat':1,'boss-entry':3,'boss-defeat':4};
export function battleMoment(fx,kind,x,y){
  const cfg=moments[kind];
  if(!cfg)return;
  const list=fx.moments??=[];
  const nearby=list.find(m=>m.kind===kind&&Math.hypot(x-m.x,y-m.y)<34&&cfg[0]-m.life<.09);
  if(nearby)return;
  if(list.length>=16){
    let least=0;
    for(let i=1;i<list.length;i++)if(strength[list[i].kind]<strength[list[least].kind])least=i;
    if(strength[kind]<strength[list[least].kind])return;
    list.splice(least,1);
  }
  list.push({kind,x,y,life:cfg[0]});
}
export function strongestHit(current,style,shell,boss,dead){
  const weight=(boss?4:0)+(shell?3:0)+(dead?2:0)+({burst:6,lightning:3,fire:2,ice:2,wind:2,barrier:2,orbit:2,scratch:1}[style]??0);
  return !current||weight>current.weight?{style,shell,boss,dead,weight}:current;
}
function arc(ctx,x,y,r,ratio,stroke,width,from=0,to=TAU){
  ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,0,from,to);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function mark(ctx,x,y,r,kind,ink,fill){
  ctx.beginPath();
  if(kind==='round')ctx.arc(x,y,r*.72,0,TAU);
  else{
    const count=kind==='bolt'?6:kind==='diamond'?4:8;
    for(let i=0;i<count;i++){
      const a=-Math.PI/2+i*TAU/count,p=i%2&&count>4?r*.34:r;
      const xx=x+Math.cos(a)*p,yy=y+Math.sin(a)*p;
      i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
    }
    ctx.closePath();
  }
  ctx.fillStyle=fill;ctx.fill();
  ctx.lineWidth=1.4;ctx.strokeStyle=ink;ctx.stroke();
}
function line(ctx,x,y,tx,ty,ink,w){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.lineWidth=w;ctx.strokeStyle=ink;ctx.stroke();
}
export function drawLocalHit(ctx,hit,soft=false){
  const span=hit.span??.24,p=clamp(1-hit.life/span),s=hit.shell?1.14:hit.big?1.30:1;
  const [ink,glow]=hit.shell?['#375c7c','#d8faff']:(colors[hit.style]??colors.star);
  const spread=soft?1:1-(1-p)**2, r=(10+28*spread)*s;
  ctx.save();ctx.translate(hit.x,hit.y);ctx.globalAlpha=Math.min(.90,(1-p)*1.55);
  arc(ctx,0,0,r*.82,.63,ink,soft?2:4);
  arc(ctx,0,0,r*.82,.63,glow,soft?1.2:2.5);
  const shape=hit.shell||hit.style==='ice'?'diamond':hit.style==='fire'?'round':hit.style==='lightning'?'bolt':'star';
  if(p<.53||soft)mark(ctx,0,0,(soft?7:12+(1-p)*7)*s,shape,ink,glow);
  if(!soft){
    const n=hit.big?6:hit.shell?5:3,a=hit.angle??0;
    for(let i=0;i<n;i++){
      const theta=a+(i-(n-1)/2)*.66+.12*(i%2),u=Math.cos(theta),v=Math.sin(theta);
      const reach=r*(.65+(i%3)*.23),trail=(1-p)*(9+i%3*2);
      line(ctx,u*(reach-trail),v*(reach-trail),u*reach,v*reach,ink,3.2);
      line(ctx,u*(reach-trail),v*(reach-trail),u*reach,v*reach,glow,1.7);
      if(i%2===0)mark(ctx,u*reach,v*reach,(5.7-p*3)*s,shape,ink,glow);
    }
  }
  ctx.restore();
}
export function drawBattleMoments(ctx,fx,soft,visible){
  for(const m of fx.moments??[]){
    const [duration,size,count,ink,glow]=moments[m.kind];
    if(!visible(m.x,m.y,size+45))continue;
    const p=clamp(1-m.life/duration), strong=strength[m.kind]>=2;
    const r=size*(soft?.65:.18+.86*(1-(1-p)**2.6));
    const shape=m.kind==='bead'||m.kind==='enemy-defeat'?'round':m.kind==='gem'?'diamond':'star';
    ctx.save();ctx.translate(m.x,m.y);ctx.globalAlpha=Math.min(.88,(1-p)*1.45);
    const y=strong?2:-5;
    arc(ctx,0,y,r,strong?.52:.68,ink,strong?6:3.6);
    arc(ctx,0,y,r,strong?.52:.68,glow,strong?3:1.9);
    if(strong&&!soft)arc(ctx,0,y,r*.78,.45,glow,2);
    for(let i=0;i<(soft?Math.min(3,count):count);i++){
      const a=i*TAU/count+(soft?0:p*.48),reach=r*(.74+i%3*.12);
      const x=Math.cos(a)*reach, yy=Math.sin(a)*reach*.61-(soft?7:p*(9+i%4*7));
      mark(ctx,x,yy,(strong?9:5.6)*(1-p*.54),shape,ink,glow);
    }
    if(strong&&p<.49)mark(ctx,0,-13,12+(1-p)*18,'star',ink,glow);
    ctx.restore();
  }
}
