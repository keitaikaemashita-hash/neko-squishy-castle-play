import {GUESTS,GUEST_SECONDS} from './burst-guests.js?v=35';

export const GUEST_ATLAS='motion/burst-guests-v35.png';
const TAU=Math.PI*2;
function ellipse(ctx,x,y,rx,ry,fill){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=fill;ctx.fill();
}
function arc(ctx,r,start,end,color,width){
  ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
}
function diamond(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*1.54);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r*1.54);ctx.closePath();ctx.fill();
}

export function paintBurstGuest(ctx,atlas,guest,group,t,soft){
  const g=GUESTS[guest.index], born=t-guest.appears, left=group.until-t;
  if(born<0||left<=0)return;
  const hop=soft?0:guest.attack&&g.id==='noshishi'
    ? Math.max(0,Math.sin(Math.min(1,(t-guest.attack.at)/(g.wind*1.14))*Math.PI))*22
    : guest.pace*Math.abs(Math.sin((t+guest.index*.08)*28))*(g.id==='ishishi'?9:5);
  ctx.save();ctx.translate(guest.x,guest.y);
  ctx.globalAlpha=Math.min(1,born*8+.09,left*3.2);
  ellipse(ctx,0,1,24,8,'#2b1b3547');
  ctx.save();ctx.scale(1,.34);
  arc(ctx,34,-Math.PI/2,TAU*Math.max(.015,left/GUEST_SECONDS)-Math.PI/2,g.color,4);
  if(born<.45)arc(ctx,20+76*born,0,TAU,g.color,2.8);
  ctx.restore();
  if(atlas.naturalWidth){
    const stride=guest.pace>.42?Math.floor((t+guest.index*.07)*(guest.index===1?12:9))%2:0;
    const frame=guest.attack?(guest.attack.landed?3:2):soft?0:stride;
    const tw=atlas.naturalWidth/4,th=atlas.naturalHeight/3;
    const h=g.height,w=h*tw/th;
    const pop=soft?1:Math.min(1,born/.14)*(.83+.17*Math.min(1,born/.29));
    ctx.save();ctx.translate(0,-hop+4);ctx.scale(guest.face,pop);
    ctx.drawImage(atlas,frame*tw,guest.index*th,tw,th,-w/2,-h,w,h);
    ctx.restore();
  }else{
    // Readable fallback while the tiny atlas is fetched.
    ellipse(ctx,0,-35,22,24,g.dark);
    ctx.fillStyle=g.color;ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.fillText(g.name[0],0,-29);
  }
  if(born<1.55){
    ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;
    ctx.strokeStyle='#503545';ctx.strokeText(g.name,0,-g.height-hop-6);
    ctx.fillStyle='#fff8db';ctx.fillText(g.name,0,-g.height-hop-6);
  }
  ctx.restore();
}

export function paintBurstGuestEffects(ctx,group,t,visible,soft,above){
  for(const v of group.visuals){
    if((v.kind!=='dust')!==above||!visible(v.x,v.y,175)&&!(v.tx!==undefined&&visible(v.tx,v.ty,160)))continue;
    const p=(t-v.start)/(v.until-v.start), fade=1-p;
    if(p<0||p>=1)continue;
    ctx.save();
    if(v.kind==='dust'){
      if(!soft){ctx.globalAlpha=fade*.26;ellipse(ctx,v.x-v.face*(6+25*p),v.y-1,5+12*p,2.6+4*p,v.color);}
    }else if(v.kind==='card'){
      const k=Math.min(1,p*1.28);
      const x=v.x+(v.tx-v.x)*k,y=v.y-54+(v.ty-v.y+38)*k-Math.sin(k*Math.PI)*46;
      ctx.globalAlpha=Math.min(1,fade*4);
      ctx.translate(x,y);ctx.rotate(soft?.25:p*6.5);
      ctx.fillStyle='#fff8e3';ctx.strokeStyle='#704585';ctx.lineWidth=2.3;ctx.beginPath();ctx.roundRect(-8,-11,16,22,2.5);ctx.fill();ctx.stroke();
      diamond(ctx,0,0,4.7,'#dd678a');
      if(!soft){diamond(ctx,-v.face*19,9,2.5,v.color);diamond(ctx,-v.face*30,14,1.9,'#fff6ce');}
    }else if(v.kind==='charge'){
      ctx.globalAlpha=fade*.95;ctx.strokeStyle=v.color;ctx.lineWidth=7*fade+1;ctx.lineCap='round';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(v.x-v.face*(15+i*10),v.y-12-i*13);ctx.lineTo(v.tx-v.face*i*13,v.ty-25-i*11);ctx.stroke();}
      diamond(ctx,v.tx,v.ty-18,(5+8*p)*fade,'#fff9d3');
    }else{
      ctx.translate(v.x,v.y);ctx.scale(1,.51);ctx.globalAlpha=fade*.9;
      arc(ctx,18+110*p,0,TAU,v.color,7*fade+1);
      if(!soft){arc(ctx,8+69*p,0,TAU,'#fff6bc',4*fade+1);
        for(let i=0;i<7;i++){const a=i*TAU/7+p*.27;diamond(ctx,Math.cos(a)*(22+121*p),Math.sin(a)*(22+121*p),fade*3.7,'#e7fff1');}}
    }
    ctx.restore();
  }
}
