// Deterministic, canvas-only layer for the 640×430 squishy room.
// progress: 0 (crack begins) to 1 (all glitter has settled).
const palettes = {
  normal: { colors:['#fff3a3','#ffe184','#ffb15a','#fffbea'], dust:44, stars:8, beads:6 },
  rare: { colors:['#c1ffff','#8deafb','#97bfff','#ffffff'], dust:68, stars:12, beads:9 },
  super: { colors:['#fff2a0','#f5aaff','#a7eaff','#ffffff','#cab2ff'], dust:94, stars:16, beads:13 }
};
const TAU=Math.PI*2;
const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=(v)=>1-(1-v)**3;
function random(index,salt){
  let bits=Math.imul((index+1)^(salt*0x6c8e9cf5),0x45d9f3b);
  bits=Math.imul(bits^(bits>>>16),0x45d9f3b);
  return ((bits^(bits>>>16))>>>0)/4294967296;
}
function star(ctx,x,y,r,turn,inner,points=4){
  ctx.beginPath();
  for(let i=0;i<points*2;i++){
    const angle=turn+i*Math.PI/points, k=i%2?r*inner:r;
    if(i) ctx.lineTo(x+Math.cos(angle)*k,y+Math.sin(angle)*k);
    else ctx.moveTo(x+Math.cos(angle)*k,y+Math.sin(angle)*k);
  }
  ctx.closePath();
  ctx.fill();
}
function dot(ctx,x,y,r){
  ctx.beginPath();
  ctx.arc(x,y,r,0,TAU);
  ctx.fill();
}
function jewel(ctx,x,y,r,spin,color,alpha){
  ctx.save(); ctx.translate(x,y); ctx.rotate(spin);
  ctx.globalAlpha=alpha;ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.94,-r*.22);ctx.lineTo(r*.6,r*.68);
  ctx.lineTo(0,r);ctx.lineTo(-r*.6,r*.68);ctx.lineTo(-r*.94,-r*.22);ctx.closePath();ctx.fill();
  ctx.globalAlpha=alpha*.64;ctx.fillStyle='#ffffff';
  ctx.beginPath();ctx.moveTo(0,-r*.86);ctx.lineTo(r*.62,-r*.22);ctx.lineTo(0,r*.1);
  ctx.lineTo(-r*.57,-r*.22);ctx.closePath();ctx.fill();
  ctx.globalAlpha=alpha*.23;ctx.fillStyle='#444172';
  ctx.beginPath();ctx.moveTo(0,r*.1);ctx.lineTo(r*.94,-r*.22);ctx.lineTo(r*.6,r*.68);
  ctx.lineTo(0,r);ctx.closePath();ctx.fill();ctx.restore();
}
function materialCascade(ctx,cx,cy,scale,p,tier,colors,kind,soft) {
  const shard=kind==='hard'||kind==='wax', fluff=kind==='fur'||kind==='foam', bubble=kind==='jelly';
  const strength=tier==='super'?1.36:tier==='rare'?1.13:1;
  const build=clamp(p/.13), fall=clamp((p-.09)/.51);
  const pulse=build*(1-fall)**1.6;
  const phase=clamp((p-.21)/.76), envelope=Math.sin(phase*Math.PI)**1.35;
  if(pulse>.003){
    // Local bloom behind the sparks: small and soft-edged, never a flash over the canvas.
    const r=(soft?101:93+fall*47)*strength*scale;
    const bloom=ctx.createRadialGradient(cx,cy,13*scale,cx,cy,r);
    bloom.addColorStop(0,'#fff9ebaa');bloom.addColorStop(.42,colors[0]+'75');bloom.addColorStop(1,'transparent');
    ctx.globalAlpha=pulse*(soft?.30:.58);ctx.fillStyle=bloom;dot(ctx,cx,cy,r);
    if(!soft){
      ctx.lineCap='round';
      for(let i=0;i<(tier==='super'?16:10);i++){
        const a=i*TAU/(tier==='super'?16:10)+random(i,22)*.1;
        const from=(23+fall*93)*scale, ray=(37+random(i,23)*103)*strength*scale;
        ctx.globalAlpha=pulse*(.35+random(i,24)*.43);
        ctx.strokeStyle=colors[i%colors.length];ctx.lineWidth=(shard?1.7:2.8)*scale;
        ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*from,cy+Math.sin(a)*from*.67);
        if(shard)ctx.lineTo(cx+Math.cos(a)*(from+ray*.55),cy+Math.sin(a)*(from+ray*.55)*.71+i%3*9*scale);
        ctx.lineTo(cx+Math.cos(a)*(from+ray),cy+Math.sin(a)*(from+ray)*.68);ctx.stroke();
      }
    }
  }
  if(envelope<.003)return;
  const n=soft?6:tier==='super'?23:tier==='rare'?16:11;
  for(let i=0;i<n;i++){
    const a=i*2.39996,spread=(56+random(i,30)*116)*strength*scale;
    const travel=soft?.68:.44+Math.sqrt(phase)*.65;
    const x=cx+Math.cos(a)*spread*travel;
    const y=cy+Math.sin(a)*spread*travel*.71+(soft?0:phase**2*(fluff?-65:111)*scale);
    const r=(3+random(i,29)*7)*strength*scale;
    ctx.globalAlpha=envelope*(.44+random(i,31)*.32)*(soft?.85:1);
    ctx.fillStyle=colors[(i+1)%colors.length];
    if(shard) {
      ctx.save(); ctx.translate(x,y);ctx.rotate(a+(soft?0:phase*6));
      ctx.beginPath();ctx.moveTo(r*1.55,-r*.4);ctx.lineTo(-r*.9,-r*.58);ctx.lineTo(-r*.57,r);ctx.closePath();ctx.fill();ctx.restore();
    } else if(fluff){
      dot(ctx,x,y,r*.76);ctx.globalAlpha*=.69;dot(ctx,x+r*.53,y+r*.3,r*.44);dot(ctx,x-r*.58,y+r*.33,r*.32);
    } else if(bubble){
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1.65*scale;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke();
      dot(ctx,x-r*.29,y-r*.32,r*.20);
    } else if(i%3===0) star(ctx,x,y,r*1.2,a,.34,5);
    else dot(ctx,x,y,r*.48);
  }
}
export function glitterBurst(ctx,width,height,rarity,progress,soft=false,kind=''){
  if(!ctx || !(width>0 && height>0) || !Number.isFinite(progress) || progress<0 || progress>=1) return;
  const p=progress, tier=rarity==='rare'||rarity==='super'?rarity:'normal', palette=palettes[tier];
  const colors=palette.colors, cx=width*.5, cy=height*.45;
  const scale=Math.min(width/640,height/430);
  if(!Number.isFinite(scale) || scale<=0) return;
  const fade=Math.sin(Math.PI*clamp(p/.97))**.62;
  const reachBoost=tier==='super'?1.64:tier==='rare'?1.25:1;
  const dist=(soft?.44:ease(clamp(p/.66)))*reachBoost;
  ctx.save();
  materialCascade(ctx,cx,cy,scale,p,tier,colors,kind,soft);
  if(!soft&&tier!=='normal'){
    const radius=(50+ease(p)*132)*reachBoost*scale;
    ctx.lineWidth=(tier==='super'?2.9:1.7)*scale;
    for(let i=0;i<(tier==='super'?10:1);i++){
      const begin=tier==='super'?i*TAU/10+p*.42:0;
      ctx.beginPath();
      ctx.ellipse(cx,cy+27*scale,radius,radius*.46,-.12,begin,begin+(tier==='super'?.46:TAU));
      ctx.strokeStyle=colors[i%colors.length];
      ctx.globalAlpha=fade*(tier==='super'?.51:.37)*(1-p*.6);
      ctx.stroke();
    }
  }

  // The dense core graduates into specks that spread and fall at different rates.
  for(let i=0;i<(soft?Math.ceil(palette.dust*.60):palette.dust);i++){
    const angle=random(i,3)*TAU, reach=16+random(i,4)*173;
    const x=cx+Math.cos(angle)*reach*dist*scale;
    const y=cy+(Math.sin(angle)*reach*.73*dist+(soft?0:p*p*66))*scale;
    const blink=soft?.62:.61+.23*Math.sin(p*(13+random(i,11)*9)+i*1.7);
    const radius=(.65+random(i,12)**2*2.05)*scale;
    ctx.globalAlpha=fade*blink;
    ctx.fillStyle=colors[i%colors.length];
    dot(ctx,x,y,radius);
    if(i%9===0){ ctx.globalAlpha*=.55; dot(ctx,x-3*scale,y+2*scale,radius*.62); }
  }

  // Larger shapes stay readable even at iPhone sizes. Never strobe the room.
  for(let i=0;i<(soft?Math.ceil(palette.stars*.57):palette.stars);i++){
    const angle=i*2.39996-.4, radius=58+random(i,14)*115;
    const x=cx+Math.cos(angle)*radius*dist*scale;
    const y=cy+(Math.sin(angle)*radius*.65*dist+(soft?0:p*p*24))*scale;
    const gleam=soft?.69:.70+.22*Math.sin(8*p+i*2.3);
    ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=fade*gleam;
    const r=(4.6+random(i,15)*7.2)*scale*(.85+gleam*.27)*(tier==='super'?1.55:tier==='rare'?1.21:1);
    star(ctx,x,y,r,(soft?0:p*.62)*(i%2?1:-1)-Math.PI/2,.29,i%3===0?5:4);
    ctx.fillStyle='#fffef6';ctx.globalAlpha*=.60;
    star(ctx,x,y,r*.47,-Math.PI/2,.3);
  }

  // Beads fly, touch a shared floor plane, and make one visibly smaller bounce.
  for(let i=0;i<(soft?Math.ceil(palette.beads*.50):palette.beads);i++){
    const vx=(i%2?1:-1)*(44+random(i,17)*151), rate=.76+random(i,18)*.28;
    const travel=p*rate, floor=height*.77;
    const contact=.53+random(i,20)*.11;
    let x=cx+(soft?vx*.33:vx*ease(clamp(travel*1.2))*reachBoost)*scale;
    let y;
    if (soft) y=cy+scale*(37+i*13);
    else if(travel<contact){
      const f=travel/contact;
      y=cy+(floor-cy)*f**2-Math.sin(Math.PI*f)*(46+random(i,21)*44)*scale;
    }else{
      const f=clamp((travel-contact)/.27);
      y=floor-Math.sin(Math.PI*f)*(19+random(i,21)*15)*scale;
    }
    const settle=soft?0:clamp((p-.76)/.23);
    x=x+(cx-x)*settle*.32;
    jewel(ctx,x,y,(4.4+random(i,19)*3.9)*scale*(tier==='super'?1.43:tier==='rare'?1.17:1),(soft?.2:travel*4.8)*(i%2?1:-1),colors[i%colors.length],fade*.92);
  }
  if(!soft && p>.65){
    // A few surviving motes arc inward at the very end (never a screen flash).
    const end=clamp((p-.65)/.35), goal=height*.75;
    for(let i=0;i<(tier==='super'?7:tier==='rare'?5:3);i++){
      const side=i%2?-1:1, x=cx+side*(145+i*11)*scale*(1-end)**1.55;
      const y=goal-Math.sin(Math.PI*end)*(31+i*12)*scale;
      ctx.globalAlpha=Math.sin(Math.PI*end)*.63;ctx.fillStyle=colors[i%colors.length];
      star(ctx,x,y,(2.8+i*.5)*scale,-Math.PI/2,.32);
    }
  }
  ctx.restore();
}

// A bright local snap, followed by slowly settling powder, stars and glass beads.
// Compose several layers on one transparent canvas so a new pop never wipes a tail.
export const STREAK_GLITTER_MS=1960;

// CSS object-fit:contain preserves the shared toy/glitter coordinate system.
export function streakPoint(x,y,rect,width=520,height=340) {
  const factor=Math.min(rect.width/width,rect.height/height)||1;
  const xx=(x-rect.left-(rect.width-width*factor)*.5)/factor;
  const yy=(y-rect.top-(rect.height-height*factor)*.5)/factor;
  return {x:Math.min(width*.94,Math.max(width*.06,xx)),y:Math.min(height*.89,Math.max(height*.11,yy))};
}

// Wedges sample the actual departing toy, not generic particles. Brittle
// pieces shear apart; jelly and foam stretch, sag and leave tinted droplets.
export function streakFragments(ctx,image,{x,y,age,kind,seed=1,tint='#fa98c4'}){
  if(!image || age<0 || age>.325)return;
  const hard=kind==='wax'||kind==='hard', wool=kind==='fur'||kind==='foam';
  const count=hard?7:wool?4:5, span=age/.325, t=ease(span);
  const w=image.width,h=image.height, seamX=w*.5+(x-w*.5)*.38,seamY=h*.5+(y-h*.5)*.30;
  for(let i=0;i<count;i++){
    const angle0=(i+(random(i,seed)-.5)*.34)*TAU/count;
    const angle1=(i+1+(random((i+1)%count,seed)-.5)*.34)*TAU/count;
    const angle=(angle0+angle1)*.5,d=43+random(i,seed+3)*(hard?109:72);
    const dir=Math.cos(angle), v=Math.sin(angle);
    ctx.save();
    ctx.globalAlpha=(1-span**1.13)*.94;
    ctx.translate(seamX+dir*d*t,seamY+v*d*t*.74+span*span*45);
    ctx.rotate((i%2?1:-1)*t*(hard?.66:.23));
    if(!hard)ctx.scale(1+(wool?.11:.23)*Math.sin(Math.PI*span),1-(wool?.10:.20)*Math.sin(Math.PI*span));
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.lineTo(Math.cos(angle0)*w*2,Math.sin(angle0)*w*2);
    ctx.lineTo(Math.cos(angle1)*w*2,Math.sin(angle1)*w*2);
    ctx.closePath();ctx.clip();
    ctx.drawImage(image,-seamX,-seamY);
    ctx.restore();
  }
  if(!hard){
    for(let i=0;i<(wool?9:6);i++){
      const a=i*2.39996+random(i,seed+4)*.6,d=20+random(i,seed+7)*103;
      ctx.save();
      ctx.translate(x+Math.cos(a)*d*t,y+Math.sin(a)*d*t+span*span*58);
      ctx.rotate(a);
      ctx.globalAlpha=(1-span)*.72;
      ctx.fillStyle=tint;ctx.beginPath();ctx.ellipse(0,0,wool?9:7+10*t,wool?4.6:3.5,0,0,TAU);ctx.fill();
      ctx.restore();
    }
  }
}

export function shelfPopBurst(ctx,width,height,rarity,age,soft=false,seed=1,options={}){
  const local=Number.isFinite(options.x)&&Number.isFinite(options.y), linger=local?STREAK_GLITTER_MS/1000:1.65;
  if(age<0||age>=linger)return;
  const tier=rarity==='super'?2:rarity==='rare'?1:0;
  const colors=palettes[rarity]?.colors??palettes.normal.colors;
  const scale=Math.min(width/520,height/340);
  const x=local?options.x:width*.5+(random(seed,8)-.5)*(soft?0:65)*scale,y=local?options.y:height*.51;
  const chain=local?Math.min(4,Math.max(0,(options.combo??1)-1)):0;
  const snap=clamp(age/.22),tail=clamp((age-.05)/(linger-.05));
  ctx.save();
  if(snap<1){
    const spread=ease(snap),fade=(1-snap)**1.9;
    if(!soft){
      const halo=ctx.createRadialGradient(x,y,0,x,y,(58+spread*72)*scale);
      halo.addColorStop(0,'#fffef4');halo.addColorStop(.56,colors[0]);halo.addColorStop(1,'#fff0');
      ctx.fillStyle=halo;ctx.globalAlpha=.57*fade;dot(ctx,x,y,(58+spread*72)*scale);
    }
    ctx.strokeStyle=colors[0];ctx.globalAlpha=.92*fade;ctx.lineWidth=(2+3*fade)*scale;
    ctx.beginPath();ctx.ellipse(x,y,(26+spread*(112+chain*13))*scale,(19+spread*(69+chain*6))*scale,-.12,0,TAU);ctx.stroke();
    for(let i=0;i<(soft?6:10+tier*4);i++){
      const a=i*2.39996+seed,r=(30+random(i,seed)*54+spread*42)*scale;
      ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=fade*.91;
      star(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r*.68,(4+random(i,seed+2)*7)*scale,a,.22);
    }
  }
  if(local&&age>.22){
    const settle=clamp((age-.22)/.25);
    ctx.globalAlpha=(1-tail)*settle*.33;ctx.fillStyle=colors[0];
    for(let i=0;i<9+tier*3;i++){
      const a=random(i,seed+5)*TAU,d=26+random(i,seed+14)*82;
      const px=x+Math.cos(a)*d*scale,py=Math.min(height*.91,y+26*scale+Math.sin(a)*d*scale*.29);
      star(ctx,px,py,(1.8+random(i,seed+2)*2.5)*scale,a,.36);
    }
  }
  const fly=soft?.42:ease(clamp(age/.66)),fade=(1-tail**1.7)*Math.min(1,age/.028);
  const count=soft?17+tier*6:37+tier*18+chain*4;
  for(let i=0;i<count;i++){
    const a=random(i,seed+10)*TAU,r=31+random(i,seed+11)*181,heavy=i%7===0;
    const px=x+Math.cos(a)*r*scale*fly,py=y+(Math.sin(a)*r*.57*fly+(soft?18:Math.min(69,age**2*(heavy?105:43))))*scale;
    const glint=soft?.81:.66+.21*Math.sin(age*(11+i%7)+i*2);
    ctx.fillStyle=colors[i%colors.length];ctx.globalAlpha=fade*glint;
    if(heavy)jewel(ctx,px,py,(3.7+tier*.9+random(i,seed+12)*3)*scale,soft?.15:a+age*1.8,colors[i%colors.length],fade*glint);
    else if(i%4===0)star(ctx,px,py,(3+tier*.9+random(i,seed+13)*6)*scale,a,.25,i%8===0?5:4);
    else dot(ctx,px,py,(.9+random(i,seed+14)**2*2.8)*scale);
  }
  ctx.restore();
}
