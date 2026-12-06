import { GUEST_ATLAS, paintBurstGuest, paintBurstGuestEffects } from './burst-guest-art.js?v=35';
import { WRITING_WEAPONS } from './writing-rewards.js?v=33';
import { drawMotionTile, motionFrame, spellRow } from './battle-motion.js?v=30';
import { drawBattleMoments, drawLocalHit } from './battle-feel.js?v=30';
import { cameraFor, FIELD, VIEW, worlds } from './worlds.js?v=33';
import { backingFor, fitView, viewFor } from './viewport.js?v=33';
import { starOrbitRadius, magicDry, HOME_RADIUS, escortCount, escortSpot, chestGuardCount, lootGuardSpot, forgeRank, fortGuardCount, friendSpot, patrolPins, watchPosts } from './engine.js?v=35';

import { CHEST_REACH, CHEST_WARNING, fieldChests } from './field-loot.js?v=33';
import { SHOP_ITEMS } from './shop.js?v=33';

import { paintStageScenery, paintStageEnemy } from './stage-art.js?v=32';

const { width, height } = FIELD;
const plum = '#56354f';
const cream = '#fff1d9';
const TWO_PI = Math.PI * 2;
const colors = ['#df658b', '#efa34c', '#74c8c1', '#a786d7', '#f48eab', '#8b9cde'];


function ellipse(ctx, x, y, rx, ry, fill, edge) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI);
  finish(ctx, fill, edge);
}
function finish(ctx, fill, edge) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.stroke(); }
}
function box(ctx, x, y, w, h, r, fill, edge) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  finish(ctx, fill, edge);
}
function polygon(ctx, points, fill, edge) {
  ctx.beginPath();
  for (const [index, [x, y]] of points.entries()) index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  ctx.closePath();
  finish(ctx, fill, edge);
}
function stroke(ctx, points, color, size) {
  ctx.beginPath();
  ctx.lineWidth = size;
  for (const [index, [x, y]] of points.entries()) index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  finish(ctx, null, color);
}
function star(ctx, x, y, size, fill, edge, tips = 5) {
  const points = Array.from({ length: tips * 2 }, (_, i) => {
    const angle = i * Math.PI / tips - Math.PI / 2, r = i % 2 ? size * .49 : size;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  polygon(ctx, points, fill, edge);
}
function tone(ctx, top, bottom, from = -35, to = 18) {
  const g = ctx.createLinearGradient(0, from, 0, to);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
function face(ctx, spread, y, happy = false) {
  ellipse(ctx, -spread, y, 2.8, 4.2, plum);
  ellipse(ctx, spread, y, 2.8, 4.2, plum);
  ellipse(ctx, -spread - .5, y - 1.2, .9, 1.2, '#fff5e7');
  ellipse(ctx, spread - .5, y - 1.2, .9, 1.2, '#fff5e7');
  ellipse(ctx, -spread - 5.5, y + 5, 3.4, 1.9, '#f09ca9');
  ellipse(ctx, spread + 5.5, y + 5, 3.4, 1.9, '#f09ca9');
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, y + 4);
  ctx.quadraticCurveTo(0, y + (happy ? 15 : 9), 4, y + 4);
  finish(ctx, happy ? '#973e65' : null, plum);
}
function cat(ctx, x, y, hero, time, moving, power) {
  const step = moving ? Math.sin(time * 20) : 0;
  ellipse(ctx, x, y + 12, 25, 8, '#46384a34');
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 4);
  ctx.scale(hero ? 1.12 : .88, hero ? 1.12 : .88);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.2;
  const fur = hero ? tone(ctx, '#ffe198', '#eca665') : tone(ctx, '#e5ecd8', '#a0af9f');
  ctx.beginPath();
  ctx.moveTo(-20, 6);
  ctx.quadraticCurveTo(-39, 2, -30, -12 + step * 2);
  ctx.lineWidth = 7;
  finish(ctx, null, hero ? '#d88b53' : '#899f91');
  ctx.lineWidth = 2;
  ellipse(ctx, 0, 2, 19, 17, fur, plum);
  if (hero) polygon(ctx, [[-14,-9], [12,-9], [21,10], [10,14], [-2,11], [-23,14]], tone(ctx, '#ee88a0', '#b54369'), plum);
  ellipse(ctx, -10, 12 + step * 3, 7.5, 5.5, cream, plum);
  ellipse(ctx, 10, 12 - step * 3, 7.5, 5.5, cream, plum);
  polygon(ctx, [[-22,-18], [-26,-43], [-7,-32], [9,-32], [26,-43], [23,-18]], fur, plum);
  polygon(ctx, [[-21,-25], [-22,-37], [-12,-30]], '#f3a3aa');
  polygon(ctx, [[21,-25], [22,-37], [12,-30]], '#f3a3aa');
  ellipse(ctx, 0, -20, 25, 19, fur, plum);
  ellipse(ctx, 0, -14, 17, 11, cream);
  for (const i of [-1, 0, 1]) {
    stroke(ctx, [[i * 7, -35], [i * 5, -30]], hero ? '#c77a45' : '#839388', 2.3);
  }
  face(ctx, 9, -20, true);
  ellipse(ctx, 0, -16, 2.1, 1.4, '#b56f76');
  for (const side of [-1, 1]) {
    stroke(ctx, [[side * 16,-14], [side * 25,-16]], plum, 1.35);
    stroke(ctx, [[side * 16,-11], [side * 25,-10]], plum, 1.35);
  }
  ctx.lineWidth = 2;
  if (hero) {
    ctx.save();
    ctx.rotate(-.12);
    polygon(ctx, [[-15,-35], [-19,-52], [-9,-46], [0,-56], [8,-46], [17,-52], [14,-36]], tone(ctx, '#fff0a2', '#e7a747', -56, -35), plum);
    ellipse(ctx, 0,-45,3.5,4.5,'#b74473', plum);
    ctx.restore();
    stroke(ctx, [[23,1], [36,-23]], '#a76842', 4);
    star(ctx, 37,-24, power > 2 ? 10 : 8, '#ffe487', plum);
  } else {
    polygon(ctx, [[5,-3],[24,-3],[23,9],[15,17],[7,9]], '#76b9a5', plum);
    star(ctx, 15,5,5,cream,null,4);
  }
  ctx.restore();
}
function coin(ctx, x, y, width, time) {
  const squish = .64 + .36 * Math.abs(Math.cos(time * 4 + x));
  ctx.lineWidth = 2;
  ellipse(ctx, x, y + 4, width * .87, width * .28, '#503d462c');
  ellipse(ctx, x, y - 2, width * squish, width, '#ffd773', '#9e633a');
  ellipse(ctx, x, y - 2, width * .59 * squish, width * .64, '#ffeaa8', '#e5a750');
}
// Purple faceted gem: silhouette, halo and sparkles distinguish it from round loot.
function fieldGem(ctx,x,y,r,time=0,soft=false) {
  const phase=time*5+x*.07;
  const z=soft?0:Math.sin(phase)*3;
  ctx.save();
  ellipse(ctx,x,y+4,r*.85,r*.32,'#6a255650');
  ctx.translate(x,y-r*.44+z);
  ellipse(ctx,0,0,r*1.64,r*1.53,'#f971ee46');
  const rim=[[-r,-r*.28],[-r*.52,-r*.80],[r*.52,-r*.80],[r,-r*.28],[0,r*.83]];
  ctx.lineJoin='round';ctx.lineWidth=Math.max(1,r*.16);
  polygon(ctx,rim,'#b941cc','#592257');
  polygon(ctx,[rim[0],rim[1],rim[2],rim[3]],'#fed7ff');
  polygon(ctx,[[0,-r*.78],[r*.40,-r*.27],[0,r*.76],[-r*.39,-r*.27]],'#ed8cff');
  polygon(ctx,[[-r*.40,-r*.27],[0,-r*.78],[r*.40,-r*.27]],'#fff1ff');
  stroke(ctx,[rim[0],rim[3]],'#fce2ff',Math.max(.8,r*.09));
  if(!soft||r>=9)star(ctx,-r*.93,(-1.05+(soft?0:Math.sin(phase)*.14))*r,r*.36,'#fff5c5',null,4);
  ctx.restore();
}
// Pickups show a soft cat head, never a coin, blue bead, or purple jewel.
function fieldSqueeze(ctx,x,y,r,time=0,soft=false,age=1,stack=1){
  const phase=time*5+x*.04, bounce=soft?0:Math.abs(Math.sin(phase))*2.2;
  const land=soft?1:Math.min(1,age/.24);
  ctx.save();
  ellipse(ctx,x,y+2,r*.86,r*.28,'#56343749');
  ctx.translate(x,y-r*.46-9*Math.sin(land*Math.PI)-bounce);
  const puff=soft?1:.96+.04*Math.sin(phase);
  ctx.scale(r*puff,r/puff);
  const tone=ctx.createLinearGradient(-.37,-.86,.42,.78);
  tone.addColorStop(0,'#fffbe6');tone.addColorStop(.50,'#ffc9a8');tone.addColorStop(1,'#f57569');
  ctx.lineWidth=.13;ctx.lineJoin='round';ctx.strokeStyle='#6a3f54';ctx.fillStyle=tone;
  ctx.beginPath();ctx.moveTo(-.86,-.17);ctx.quadraticCurveTo(-.90,-.60,-.64,-.89);
  ctx.quadraticCurveTo(-.49,-.96,-.26,-.61);ctx.quadraticCurveTo(0,-.72,.29,-.58);
  ctx.quadraticCurveTo(.63,-.99,.74,-.80);ctx.quadraticCurveTo(.98,-.44,.87,-.16);
  ctx.bezierCurveTo(1.24,.49,.72,.80,0,.82);ctx.bezierCurveTo(-.74,.83,-1.24,.42,-.86,-.17);
  ctx.closePath();ctx.fill();ctx.stroke();
  ellipse(ctx,-.31,-.19,.12,.13,'#543545');ellipse(ctx,.31,-.19,.12,.13,'#543545');
  ellipse(ctx,-.54,.11,.15,.10,'#f27877');ellipse(ctx,.54,.11,.15,.10,'#f27877');
  stroke(ctx,[[-.19,.03],[-.11,.13],[0,.06],[.11,.13],[.19,.03]],'#633c4b',.08);
  if(r>=9){
    star(ctx,-.99,-.85,.28,'#fff4af',null,4);
    if(!soft)star(ctx,.90,-.91+.09*Math.sin(phase),.22,'#fff4af',null,4);
    if(stack>1){
      ellipse(ctx,.88,.61,.42,.41,'#654654');
      ctx.fillStyle='#fff9e4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.scale(.05,.05);ctx.font='bold 10px system-ui';ctx.fillText(stack,17.6,12.4);
    }
  }
  ctx.restore();
}
// XP looks like glass, not gold: a blue rim, pale inset, and a white lens glint.
function xpBead(ctx,x,y,r,time=0,soft=false,shadow=true) {
  const phase=soft?0:time*4+x*.11;
  const w=r*(soft?1:.93+.07*Math.cos(phase));
  const z=soft?0:Math.sin(phase)*1.2;
  ctx.save();
  if(shadow) ellipse(ctx,x,y+4,r*.99,r*.31,'#264f673a');
  const cy=y-3+z;
  const glass=ctx.createRadialGradient(x-w*.34,cy-r*.55,1,x,cy,r*1.16);
  glass.addColorStop(0,'#ffffff');glass.addColorStop(.29,'#e2feff');
  glass.addColorStop(.63,'#a7edf6');glass.addColorStop(.86,'#69bedb');glass.addColorStop(1,'#397aa5');
  ctx.lineWidth=Math.max(1.1,r*.17);
  ellipse(ctx,x,cy,w,r,glass,'#236082');
  ctx.lineWidth=1;
  ellipse(ctx,x,cy,w*.68,r*.68,'#ecfdff35','#edfbffca');
  ellipse(ctx,x-w*.31,cy-r*.41,r*.31,r*.14,'#ffffff');
  ellipse(ctx,x+w*.44,cy+r*.37,r*.13,r*.11,'#e7ffff');
  if(!soft&&Math.sin(phase*.51)>.86) star(ctx,x-w*.43,cy-r*.48,r*.37,'#ffffff',null,4);
  ctx.restore();
}
const magnetPaint={
  gold:{fade:'#ffe37e00',middle:'#ffac466b',tip:'#fff6af',track:'#f9ad5270',
    glint:'#fff8c4',dust:'#ffd279',bloom:'#fff4ba73',haze:'#ffdd5b41',end:'#ffe77500',line:'#fff4a9',edge:'#e7a33e',rim:'#b9793b'},
  cyan:{fade:'#bcf7ff00',middle:'#64c8f28c',tip:'#efffff',track:'#529acda4',
    glint:'#ecffff',dust:'#99eaff',bloom:'#d2ffff66',haze:'#8de9fa42',end:'#79dcff00',line:'#d6fcff',edge:'#62b9e2',rim:'#275c86'}
};
function magnetTrail(ctx,x,y,tx,ty,soft,edge=false,bead=false) {
  const ink=bead?magnetPaint.cyan:magnetPaint.gold;
  const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
  if(d<1) return;
  const axisX=dx/d,axisY=dy/d;
  const length=(edge?34:Math.min(68,19+d*.19))*(soft?.6:1);
  const sx=x-axisX*length,sy=y-axisY*length, bend=(soft?0:Math.min(27,10+d*.06))*(slotFor(x,y)%2?1:-1);
  ctx.save();
  ctx.lineCap='round';
  const paint=ctx.createLinearGradient(sx,sy,x,y);
  paint.addColorStop(0,ink.fade);paint.addColorStop(.5,ink.middle);paint.addColorStop(1,ink.tip);
  for(const [w,c] of [[soft?3:9,ink.track],[soft?1.8:4,paint]]){
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+x)/2+axisY*bend,(sy+y)/2-axisX*bend,x,y);
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
  }
  if(!soft){
    star(ctx,x+axisY*8,y-axisX*8,6,ink.glint,null,4);
    ellipse(ctx,sx+axisY*bend*.45,sy-axisX*bend*.45,2.6,2.6,ink.dust);
  }
  ctx.restore();
}
const slotFor=(x,y)=>Math.round(x*.033+y*.018);
function magnetAura(ctx,x,y,progress,soft,arrived=false,radius=120,bead=false) {
  const ink=bead?magnetPaint.cyan:magnetPaint.gold;
  const t=Math.max(0,Math.min(1,progress));
  const r=soft?(arrived?(bead?30:40):70):arrived?(bead?24+t*63:31+t*94):Math.min(143,Math.max(88,radius))*(1-t*.54);
  const n=soft?3:arrived?8:10;
  const fade=(arrived?.86:.82)*(1-t*.91);
  ctx.save();
  ctx.globalAlpha=fade;
  const glow=ctx.createRadialGradient(x,y,1,x,y,r*1.20);
  glow.addColorStop(0,ink.bloom);glow.addColorStop(.62,ink.haze);glow.addColorStop(1,ink.end);
  ellipse(ctx,x,y,r*1.18,r*.84,glow);
  ctx.lineCap='round';
  for(let i=0;i<n;i++){
    const a=i*TWO_PI/n-(soft?0:t*1.55);
    ctx.beginPath();ctx.ellipse(x,y,r,r*.59,0,a,a+TWO_PI/n*.65);
    ctx.lineWidth=soft?2.0:4.7-t*2;ctx.strokeStyle=i%2?ink.line:ink.edge;ctx.stroke();
    const cos=Math.cos(a),sin=Math.sin(a);
    star(ctx,x+cos*r,y+sin*r*.59,(soft?4:8+i%3*2)*(1-t*.4),ink.glint,ink.rim,4);
  }
  if(arrived&&!soft){
    ctx.globalAlpha=fade*.8;ctx.lineWidth=3;
    ellipse(ctx,x,y,r*.69,r*.40,null,ink.tip);
  }
  ctx.restore();
}
function edgeMagnet(ctx,drop,p,frame,soft,bead=false) {
  const {cx,cy,w,h}=frame;
  const dx=drop.x-p.x,dy=drop.y-p.y;
  const inset=bead?43:24,left=cx+inset,right=cx+w-inset,top=cy+inset+6,bottom=cy+h-inset-10;
  const tx=dx>0?(right-p.x)/dx:dx<0?(left-p.x)/dx:Infinity;
  const ty=dy>0?(bottom-p.y)/dy:dy<0?(top-p.y)/dy:Infinity;
  const t=Math.max(0,Math.min(tx,ty));
  if(!Number.isFinite(t)) return;
  const x=p.x+dx*t,y=p.y+dy*t;
  magnetTrail(ctx,x,y,p.x,p.y,soft,true,bead);
  if(bead)xpBead(ctx,x,y,7,0,soft,false);
  else if(soft)star(ctx,x,y,7,'#fff2ae','#b97634',4);
  else coin(ctx,x,y,7,drop.x*.035+drop.y*.012);
}
function chestBuffArt(ctx,player,speed,xp,moving,elapsed,soft) {
  if(!speed&&!xp)return;
  const {x,y}=player;
  ctx.save();ctx.lineCap='round';
  if(xp){
    ctx.globalAlpha=.60;ctx.lineWidth=2.25;
    ellipse(ctx,x,y+9,44,17,'#c6faff41','#64c3ea');
    const n=soft?2:4;
    for(let i=0;i<n;i++){
      const a=i*TWO_PI/n+(soft?.3:elapsed*1.55);
      star(ctx,x+Math.cos(a)*43,y+9+Math.sin(a)*17,soft?3.8:4.5,'#e8ffff','#447a9f',4);
    }
  }
  if(speed){
    ctx.globalAlpha=.79;
    const theta=Math.atan2(player.ty-y,player.tx-x);
    const dx=Math.cos(theta),dy=Math.sin(theta);
    if(moving&&!soft){
      const angle=Number.isFinite(theta)?theta:0,ax=Math.cos(angle),ay=Math.sin(angle);
      for(let i=-1;i<=1;i++){
        const front=21+Math.abs(i)*9, back=65+Math.abs(i)*13;
        ctx.strokeStyle=i?'#d1fdff':'#53b5c9';ctx.lineWidth=i?2.2:3.8;
        ctx.beginPath();ctx.moveTo(x-ax*front+ay*i*15,y+8-ay*front-ax*i*15);
        ctx.quadraticCurveTo(x-ax*42+ay*i*17,y+8-ay*42-ax*i*17,x-ax*back+ay*i*20,y+8-ay*back-ax*i*20);ctx.stroke();
      }
    } else {
      const dir=moving&&Number.isFinite(theta)?[dx,dy]:[1,0];
      for(const side of [-1,1]){
        const px=x-side*dir[1]*41,py=y+9+side*dir[0]*15;
        stroke(ctx,[[px-11,py-5],[px-4,py],[px-11,py+5]],'#40a8b5',2.5);
        stroke(ctx,[[px-4,py-5],[px+3,py],[px-4,py+5]],'#c7f8ec',2.2);
      }
    }
  }
  ctx.restore();
}
function castle(ctx, area, danger) {
  const roof = ['#9e80c1','#ba875f','#699eab','#9877b3','#bb759f','#8171aa'][area];
  const wall = danger ? '#ffe0dd' : '#fff0d0';
  ellipse(ctx,300,626,151,20,'#53424b49');
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  box(ctx,188,558,224,72,12,wall,'#a57870');
  for (let i = 0; i < 7; i++) box(ctx,190 + i * 32,549,20,17,4,wall,'#a57870');
  box(ctx,191,556,217,12,4,wall);
  for (const x of [192,408]) {
    box(ctx,x - 29,552,58,76,8,wall,'#a57870');
    polygon(ctx,[[x - 36,553],[x - 16,531],[x,510],[x + 16,531],[x + 36,553]],roof,plum);
    stroke(ctx,[[x,510],[x,491]],plum,2.4);
    polygon(ctx,[[x,492],[x + 26,498],[x,505]],'#ed8da9',plum);
    box(ctx,x - 8,567,16,26,8,'#ab8197','#79566a');
    stroke(ctx,[[x - 6,580],[x + 6,580]],'#f4c8b0',1.8);
  }
  box(ctx,270,576,60,53,22,'#a16683','#724d67');
  box(ctx,280,583,40,46,17,'#d89998','#925975');
  stroke(ctx,[[300,584],[300,625]],'#a56883',2);
  star(ctx,300,566,10,'#f6c46e','#b17b60',4);
}
const spriteTiles = { hero: 0, friend: 1, jelly: 2, dash: 3, guard: 4, tin:4, boss: 5, twin: 3, mini: 2 };
const CELL = 192;
const hurtTiles=new WeakMap(), tinTiles=new WeakMap();
function platedSprite(atlas){
 if(tinTiles.has(atlas))return tinTiles.get(atlas);
 const tile=document.createElement('canvas');tile.width=CELL;tile.height=CELL;
 const t=tile.getContext('2d',{willReadFrequently:true});
 t.drawImage(atlas,CELL,CELL,CELL,CELL,0,0,CELL,CELL);
 const im=t.getImageData(0,0,CELL,CELL),d=im.data;
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const l=d[i]*.28+d[i+1]*.52+d[i+2]*.20;
   d[i]=l*.88+6;d[i+1]=l*.93+13;d[i+2]=l*.99+27;
 }
 t.putImageData(im,0,0);tinTiles.set(atlas,tile);return tile;
}
function redSprite(atlas,index){
 let tiles=hurtTiles.get(atlas);
 if(!tiles){tiles=new Map();hurtTiles.set(atlas,tiles);}
 if(tiles.has(index))return tiles.get(index);
 const surface=document.createElement('canvas');surface.width=CELL;surface.height=CELL;
 const draw=surface.getContext('2d');
 draw.drawImage(atlas,index%3*CELL,Math.floor(index/3)*CELL,CELL,CELL,0,0,CELL,CELL);
 draw.globalCompositeOperation='source-in';draw.fillStyle='#f13b4e';draw.fillRect(0,0,CELL,CELL);
 tiles.set(index,surface);return surface;
}
function blit(ctx, atlas, kind, x, y, size, phase = 0, squash = 0, hurt = 0) {
  const index = spriteTiles[kind], sx = (index % 3) * CELL, sy = Math.floor(index / 3) * CELL;
  ellipse(ctx, x, y + size * .15, size * .33, size * .105, '#36283d40');
  const w = size * (1 + squash), h = size / (1 + squash);
  const left=x-w/2, top=y+size*.21-h+phase;
  if(kind==='tin')ctx.drawImage(platedSprite(atlas),left,top,w,h);
  else ctx.drawImage(atlas,sx,sy,CELL,CELL,left,top,w,h);
  if(hurt>0){ctx.save();ctx.globalAlpha=hurt;ctx.drawImage(redSprite(atlas,index),left,top,w,h);ctx.restore();}
}
const outfits={
  mint:{fur:[131,204,173],cape:[55,127,104],highlight:'#d8ffe8',edge:'#3d7262'},
  rose:{fur:[226,153,186],cape:[186,64,111],highlight:'#ffe1ef',edge:'#9a4870'},
  night:{fur:[144,148,218],cape:[64,54,121],highlight:'#f3da86',edge:'#51447b'},
  peach:{fur:[238,178,145],cape:[178,100,73],highlight:'#fff0b0',edge:'#8d574e'},
  sky:{fur:[131,184,232],cape:[65,130,199],highlight:'#e1f8ff',edge:'#476e9d'},
  lemon:{fur:[232,218,119],cape:[159,131,53],highlight:'#fff2ab',edge:'#8b6b35'},
  cocoa:{fur:[159,111,81],cape:[109,64,58],highlight:'#ffe9a9',edge:'#66504b'},
  cloud:{fur:[215,226,225],cape:[125,150,157],highlight:'#e5fcff',edge:'#657887'},
  berry:{fur:[187,139,210],cape:[113,68,152],highlight:'#ffc7e5',edge:'#6c4a90'},
};
const inventoryWeaponColors={
  wide:['#c1773c','#ffdc9a'],focus:['#327c9e','#bff6ff'],heavy:['#a34b59','#ffb0a4'],
  quick:['#4f9d79','#daffd0'],hook:['#6943a0','#eed4ff'],fork:['#478ba8','#c2f4ff'],
  broad:['#b56b4c','#fff2b8'],guard:['#5076a0','#d6efff'],lucky:['#a56d46','#ffdf82'],
  ...Object.fromEntries(WRITING_WEAPONS.map(w=>[w.id,w.palette])),
};
const writingWeaponShapes=new Map(WRITING_WEAPONS.map(w=>[w.id,w.shape]));
const shopArt=new Map(SHOP_ITEMS.map(item=>[item.id,item]));
const soldierOrdinal=new Map(['companion','defender'].flatMap(category=>SHOP_ITEMS.filter(item=>item.category===category).map((item,i)=>[item.id,i])));
const outfitTiles=new WeakMap();
function recoloredHero(atlas,outfit) {
  if(!Object.hasOwn(outfits,outfit))return null;
  let bank=outfitTiles.get(atlas);
  if(!bank){bank=new Map();outfitTiles.set(atlas,bank);}
  if(bank.has(outfit))return bank.get(outfit);
  const tile=document.createElement('canvas');tile.width=CELL;tile.height=CELL;
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(atlas,0,0,CELL,CELL,0,0,CELL,CELL);
  const data=ctx.getImageData(0,0,CELL,CELL);
  const pix=data.data,palette=outfits[outfit];
  for(let j=0;j<pix.length;j+=4) {
    if(pix[j+3]<=3)continue;
    const k=j/4, px=k%CELL, py=Math.floor(k/CELL), r=pix[j],g=pix[j+1],b=pix[j+2];
    const visibleFur=py>47&&py<182&&px<150&&r>g+15&&g>b+12&&r>105&&g>65;
    const visibleCape=py>117&&px<163&&r>g+18&&b>=g-7&&r>65;
    const saturation=visibleCape?.91:visibleFur?.86:0;
    if(!saturation)continue;
    const colors=visibleCape?palette.cape:palette.fur;
    const live=r*.299+g*.587+b*.114, tweak=(live-(visibleCape?85:161))*(visibleCape?.91:1.14);
    for(let c=0;c<3;c++)pix[j+c]=Math.max(0,Math.min(255,pix[j+c]*(1-saturation)+(colors[c]+tweak)*saturation));
  }
  ctx.putImageData(data,0,0);
  // Take off the default crown without erasing either ear before adding the hat.
  ctx.save();ctx.globalCompositeOperation='destination-out';
  costumePath(ctx,'M46 0H145V30L139 46L130 64Q100 52 62 66L54 53L46 47Z','#000');
  ctx.restore();
  costumeTile(ctx,outfit,palette);
  bank.set(outfit,tile);
  return tile;
}
function costumePath(ctx,path,fill,outline,width=2.1) {
  const p=new Path2D(path);
  if(fill){ctx.fillStyle=fill;ctx.fill(p);}
  if(outline){ctx.lineWidth=width;ctx.strokeStyle=outline;ctx.stroke(p);}
}
function sakura(ctx,x,y,size,ink) {
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  for(let i=0;i<5;i++){
    ctx.save();ctx.rotate(i*TWO_PI/5);
    costumePath(ctx,'M0 2C-10 0-13-12-7-16Q-3-18 0-13Q3-18 7-16C13-12 10 0 0 2Z','#ffc5da',ink,2);
    ctx.restore();
  }
  ellipse(ctx,0,0,4.4,4.4,'#ffdf83',ink);
  ctx.restore();
}
function leaf(ctx,x,y,width,angle,ink,shade) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(width,width);
  costumePath(ctx,'M-22 1Q-9-20 22-4Q9 15-22 1Z',shade,ink);
  costumePath(ctx,'M-17 0Q-2-1 17-4',null,'#f7ffd2',1.8);
  ctx.restore();
}
function citrus(ctx,x,y,r,ink) {
  ellipse(ctx,x,y,r,r,'#fbd354',ink);ellipse(ctx,x,y,r*.76,r*.76,'#fff5aa',ink);
  for(let i=0;i<6;i++){const a=i*TWO_PI/6;stroke(ctx,[[x,y],[x+Math.sin(a)*r*.75,y+Math.cos(a)*r*.75]],'#e4ae4c',2);}
  ellipse(ctx,x,y,r*.12,r*.12,'#fff8db');
}
function fabric(ctx,top,bottom,from,to){
  const g=ctx.createLinearGradient(0,from,0,to);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
}
function costumeTile(ctx,outfit,palette) {
  const ink=palette.edge;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2;
  if(outfit==='mint'){
    costumePath(ctx,'M59 65Q59 37 82 32Q120 23 137 53L132 63Q94 59 59 65Z',fabric(ctx,'#abf2a0','#55ab83',29,67),ink);
    leaf(ctx,72,40,1.18,-.91,ink,'#82d582');
    leaf(ctx,100,29,1.02,-.42,ink,'#bbef90');
    leaf(ctx,57,52,.79,.38,ink,'#68c196');
    for(const [x,y,a,s] of [[66,142,-.78,.49],[42,151,-.34,.52],[62,156,.08,.38],[140,144,.71,.43]])leaf(ctx,x,y,s,a,ink,'#91dab0');
    leaf(ctx,109,132,.64,-.68,ink,'#bff2a1');
  }else if(outfit==='rose'){
    costumePath(ctx,'M56 66Q94 41 140 59',null,'#a54d78',8);
    sakura(ctx,66,51,1.34,ink);sakura(ctx,100,47,.93,ink);sakura(ctx,125,56,.68,ink);
    for(const [x,y,s] of [[44,154,.34],[63,146,.48],[145,150,.46]])sakura(ctx,x,y,s,ink);
    sakura(ctx,109,133,.61,ink);
  }else if(outfit==='night'){
    costumePath(ctx,'M58 64Q77 48 92 25L116 5Q122 1 121 10L123 33Q126 46 132 55L147 62Q156 70 140 72L48 76Q37 73 58 64Z',fabric(ctx,'#7070ae','#363669',11,73),ink,2.8);
    costumePath(ctx,'M70 60Q101 46 131 54L139 63Q95 58 62 69Z','#fbd477',ink,1.5);
    ctx.lineWidth=1.5;
    star(ctx,105,33,11,'#fff1a5',ink,5);
    for(const [x,y,r] of [[46,153,4],[69,141,7],[140,145,6],[149,157,3]])star(ctx,x,y,r,'#f9e4a0',ink,4);
    star(ctx,109,133,12,'#ffdf78',ink,5);
  }else if(outfit==='peach'){
    costumePath(ctx,'M51 65Q51 35 71 28Q86 17 98 26Q129 17 144 47Q150 53 144 65Q98 60 51 65Z',fabric(ctx,'#ffe0a4','#f39485',26,66),ink,2.7);
    costumePath(ctx,'M95 28Q84 44 93 52',null,'#de7f87',3);
    leaf(ctx,110,22,.9,-.58,ink,'#9dd475');leaf(ctx,86,21,.75,.52,ink,'#b7e293');
    for(const [x,y] of [[56,150],[143,151]]){
      ellipse(ctx,x-3,y,8,8,'#ffd3ae',ink);ellipse(ctx,x+4,y,7,8,'#f7a890',ink);
      leaf(ctx,x+4,y-7,.31,-.4,ink,'#a7cf82');
    }
    costumePath(ctx,'M94 134C94 125 103 122 108 128C115 121 125 127 123 135Q121 143 109 149Q98 143 94 134Z','#ffc19e',ink,2);
  }else if(outfit==='sky'){
    costumePath(ctx,'M62 67Q54 50 65 38Q74 22 103 27Q128 30 132 49L149 61Q153 65 145 67Q95 61 62 67Z',fabric(ctx,'#a2def5','#428fcb',25,67),ink,2.5);
    costumePath(ctx,'M62 61Q83 52 116 53Q142 56 148 65Q112 60 63 68Z','#e0f7ff',ink);
    for(const [x,y] of [[96,42],[56,148],[146,150]]){
      ellipse(ctx,x-5,y,6,4,'#e6f9ff');ellipse(ctx,x+2,y-3,6,5,'#e6f9ff');ellipse(ctx,x+7,y,5,4,'#e6f9ff');
    }
    costumePath(ctx,'M97 132L109 121L121 132L109 144Z','#d7f8ff',ink,2.2);
    costumePath(ctx,'M109 126L109 141',null,'#f6ffff',1.8);
  }else if(outfit==='lemon'){
    costumePath(ctx,'M55 60Q55 44 67 40Q102 5 138 34Q149 43 140 61Q101 74 55 60Z',fabric(ctx,'#fff09d','#e8b64d',23,65),ink,2.6);
    citrus(ctx,101,44,18,ink);leaf(ctx,131,27,.81,-.49,ink,'#9acc66');
    for(const [x,y,r] of [[50,154,6],[69,143,5],[145,150,6]])citrus(ctx,x,y,r,ink);
    citrus(ctx,109,133,11,ink);
  }else if(outfit==='cocoa'){
    costumePath(ctx,'M58 63L58 43C41 33 52 17 70 22C76 6 98 7 104 19C121 11 137 17 138 31Q157 39 139 49L138 63Z',fabric(ctx,'#fff2d3','#e7c89c',14,64),ink,2.5);
    costumePath(ctx,'M58 49Q97 41 140 47L138 62Q99 56 58 64Z','#956348',ink);
    for(const [x,y] of [[61,147],[142,149]]){
      box(ctx,x-8,y-7,16,14,3,'#c48a63',ink);
      costumePath(ctx,'M'+(x-5)+' '+y+'h10m-5-5v10',null,'#ffdda7',1.55);
    }
    box(ctx,98,126,21,15,4,'#e2b187',ink);costumePath(ctx,'M101 133h15m-8-4v8',null,'#fff0ce',1.8);
  }else if(outfit==='cloud'){
    costumePath(ctx,'M50 63C37 56 46 42 60 42C54 23 78 16 88 28C91 7 123 9 129 31C147 26 156 44 147 51C159 61 145 71 132 67C105 64 82 65 67 67C59 72 49 68 50 63Z',fabric(ctx,'#feffff','#b8d6ee',14,69),ink,2.7);
    costumePath(ctx,'M70 42q7-12 19-7m10-7q13-7 19 4',null,'#fffdfa',2.5);
    for(const [x,y] of [[62,147],[49,154],[143,148]])costumePath(ctx,`M${x} ${y-7}q-9 10 0 11q9-1 0-11Z`,'#dff4ff',ink,1.4);
    ellipse(ctx,104,132,7,6,'#f2fbff',ink);ellipse(ctx,114,132,7,6,'#f2fbff',ink);ellipse(ctx,109,129,5,6,'#f2fbff');
  }else if(outfit==='berry'){
    costumePath(ctx,'M58 64Q96 44 142 61',null,'#b064a7',5);
    costumePath(ctx,'M92 47C60 16 40 19 46 41C43 64 61 70 92 55C113 72 145 67 144 43C144 18 119 19 97 45Z',fabric(ctx,'#ffc3e4','#cc6baf',24,69),ink,2.8);
    costumePath(ctx,'M88 53L72 75L90 72L97 58L111 76L119 71L103 52Z','#ebb1d0',ink);
    for(const [x,y] of [[61,44],[72,51],[122,46],[133,42],[50,147],[57,153],[69,143],[137,146],[147,152]])ellipse(ctx,x,y,2.4,2.4,'#ffe6f7');
    for(const [x,y,r] of [[94,48,7],[104,49,7],[100,56,7]]){ellipse(ctx,x,y,r,r,'#a0529c',ink);ellipse(ctx,x-2,y-2,1.8,1.8,'#f1bbde');}
    costumePath(ctx,'M95 132L108 130L121 126L121 141L109 136L99 143Z','#ffc8e3',ink,2.2);
  }
  ctx.restore();
}
function weaponBadge(ctx,x,y,weapon,scale=1) {
  const palette=inventoryWeaponColors[weapon];
  if(!palette)return;
  const [ink,light]=palette;
  weapon=writingWeaponShapes.get(weapon)??weapon;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.lineWidth=2.3;ctx.lineJoin='round';ctx.lineCap='round';
  if(weapon==='wide'){
    for(const n of [-1,0,1]){
      const px=n*7;
      polygon(ctx,[[px-6,7],[px-5,-3],[px+2,-12],[px+5,-6],[px+4,4]],light,ink);
    }
  } else if(weapon==='focus') {
    polygon(ctx,[[-11,10],[-6,-7],[0,-20],[10,-5],[9,8],[0,15]],light,ink);
    stroke(ctx,[[0,-17],[2,-5],[-2,11]],'#f4ffff',2.3);
    star(ctx,12,-9,5,'#edffff',ink,4);
  } else if(weapon==='quick'){
    polygon(ctx,[[-9,-9],[7,-13],[1,-3],[12,-3],[-3,15],[-1,4],[-11,6]],light,ink);
  } else if(weapon==='hook'){
    ctx.beginPath();ctx.moveTo(-9,12);ctx.bezierCurveTo(-2,2,-1,-13,11,-11);ctx.bezierCurveTo(18,-9,12,1,8,3);ctx.bezierCurveTo(12,-6,5,-8,2,8);ctx.closePath();finish(ctx,light,ink);
  } else if(weapon==='fork'){
    stroke(ctx,[[0,13],[0,-4],[0,-14]],ink,5);
    stroke(ctx,[[-11,-11],[-11,0],[0,6],[11,0],[11,-11]],light,4);
  } else if(weapon==='broad'){
    polygon(ctx,[[-15,2],[-7,-12],[7,-12],[15,2],[8,12],[-8,12]],light,ink);
    stroke(ctx,[[-8,2],[8,2]],'#fff9e2',2.2);
  } else if(weapon==='guard'){
    polygon(ctx,[[-12,-7],[0,-12],[12,-7],[9,7],[0,14],[-9,7]],light,ink);
    star(ctx,0,1,6,'#fffef5',ink,4);
  } else if(weapon==='lucky'){
    star(ctx,0,-1,15,light,ink,5);
    ellipse(ctx,0,0,5,4,'#fff5d4',ink);
  } else {
    ellipse(ctx,0,0,13,12,light,ink);
    ctx.lineWidth=2.9;
    stroke(ctx,[[-7,-5],[-1,-8],[5,-6],[9,-1]],'#fff6e6',2.9);
    star(ctx,-2,1,6,'#ffe6d6',ink,5);
  }
  ctx.restore();
}
const customOutfits=['ink-samurai','berry-dress','gold-knight','moon-mage','mint-hoodie','takoyaki'];
let wardrobeSheet=null;
const pendingWardrobeDraws=new Set();
function wardrobeArt(invalidate){
  if(!wardrobeSheet){
    wardrobeSheet=new Image();
    wardrobeSheet.onload=()=>{for(const redraw of pendingWardrobeDraws)redraw();pendingWardrobeDraws.clear();};
    wardrobeSheet.onerror=()=>pendingWardrobeDraws.clear();
    wardrobeSheet.src=new URL('./assets/wardrobe-v30.webp',import.meta.url).href;
  }
  if(!wardrobeSheet.complete&&invalidate)pendingWardrobeDraws.add(invalidate);
  return wardrobeSheet;
}
function dressedHero(ctx,atlas,x,y,size,phase,outfit,weapon) {
  const custom=customOutfits.indexOf(outfit), wardrobe=custom>=0?wardrobeArt():null;
  const recolored=recoloredHero(atlas,outfit);
  if(wardrobe?.naturalWidth){
    const cell=wardrobe.naturalWidth/3;
    ellipse(ctx,x,y+size*.15,size*.33,size*.105,'#36283d40');
    ctx.drawImage(wardrobe,custom%3*cell,Math.floor(custom/3)*cell,cell,cell,x-size*.5,y-size*.79+phase,size,size);
  }else if(recolored) {
    ellipse(ctx,x,y+size*.15,size*.33,size*.105,'#36283d40');
    ctx.drawImage(recolored,x-size*.5,y-size*.79+phase,size,size);
  } else blit(ctx,atlas,'hero',x,y,size,phase);
  const scale=size/112;
  weaponBadge(ctx,x+48*scale,y-31*scale+phase,weapon,scale*1.24);
}
const soldierTiles=new WeakMap();
const hexColor=s=>s.startsWith('#')&&s.length===7?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):[164,192,137];
function soldierTile(atlas,id) {
  let bank=soldierTiles.get(atlas);
  if(!bank){bank=new Map();soldierTiles.set(atlas,bank);}
  if(bank.has(id))return bank.get(id);
  const item=shopArt.get(id);if(!item)return null;
  const tile=document.createElement('canvas');tile.width=CELL;tile.height=CELL;
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(atlas,CELL,0,CELL,CELL,0,0,CELL,CELL);
  const data=ctx.getImageData(0,0,CELL,CELL),pix=data.data,rgb=hexColor(item.color);
  for(let j=0;j<pix.length;j+=4){
    const k=j/4,py=Math.floor(k/CELL),r=pix[j],g=pix[j+1],b=pix[j+2];
    if(py<104||pix[j+3]<12||g<r+3||g<b+9)continue;
    const dy=(r*.30+g*.59+b*.11-101)*.94;
    for(let c=0;c<3;c++)pix[j+c]=Math.max(0,Math.min(255,(rgb[c]+dy)*.78+pix[j+c]*.22));
  }
  ctx.putImageData(data,0,0);bank.set(id,tile);return tile;
}
function soldierArmor(ctx,x,y,id,scale){
  const item=shopArt.get(id);if(!item)return;
  const n=soldierOrdinal.get(id)??0, color=item.color,role=item.category;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineWidth=1.9;ctx.lineJoin='round';
  const edge=role==='defender'?'#58496e':'#516a69';
  if(role==='defender'){
    polygon(ctx,[[-12,-8],[0,-12],[12,-8],[10,6],[0,13],[-10,6]],color,edge);
    star(ctx,0,0,5,'#fff8dc',edge,(n%3)+4);
  } else {
    ellipse(ctx,0,0,12,11,color,edge);
    const theta=n*Math.PI/5;
    polygon(ctx,[[0,-7],[5,3],[0,7],[-5,3]].map(([x,y])=>[x*Math.cos(theta)-y*Math.sin(theta),x*Math.sin(theta)+y*Math.cos(theta)]),'#fff8dc',edge);
  }
  for(let i=0;i<(n%4)+1;i++)ellipse(ctx,(i-(n%4)/2)*4.6,role==='defender'?-17:15,1.5,1.5,'#fff6d5',edge);
  ctx.restore();
}
function dressedSoldier(ctx,atlas,id,x,y,size,hop=0) {
  const tile=soldierTile(atlas,id);
  if(!tile)return false;
  ellipse(ctx,x,y+size*.15,size*.32,size*.102,'#36283d40');
  ctx.drawImage(tile,x-size*.5,y-size*.79+hop,size,size);
  soldierArmor(ctx,x+size*.22,y-size*.17+hop,id,size/95);
  return true;
}
let previewAtlas;
export function paintShopPreview(canvas,item) {
  if(!['outfit','weapon','companion','defender'].includes(item?.category))return false;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const scale=Math.min(w/205,h/160), x=w/2,y=h*.75;
  function draw(){
    if(!canvas.isConnected)return;
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ellipse(ctx,0,11,52,17,'#664c7925');
    if(previewAtlas.complete&&previewAtlas.naturalWidth){
      if(item.category==='companion'||item.category==='defender')dressedSoldier(ctx,previewAtlas,item.id,0,0,132);
      else dressedHero(ctx,previewAtlas,0,0,130,0,item.category==='outfit'?item.id:'classic',item.category==='weapon'?item.id:'claw');
    }else cat(ctx,0,0,['outfit','weapon'].includes(item.category),0,false,0);
    ctx.restore();
  }
  if(!previewAtlas){
    previewAtlas=new Image();
    previewAtlas.src=new URL('./assets/battle-atlas.webp',import.meta.url).href;
  }
  if(customOutfits.includes(item.id))wardrobeArt(draw);
  if(!previewAtlas.complete)previewAtlas.addEventListener('load',draw,{once:true});
  draw();return true;
}
function spriteEnemy(ctx, enemy, time, soft, area) {
  const { x, y, type, radius } = enemy;
  const boss=type==='boss';
  const size = radius * (boss ? 3.06 : 2.62);
  if (enemy.cue > 0) {
    ctx.lineWidth = 3.5;
    ellipse(ctx, x, y - size * .1, size * .42, size * .42, null, '#fff4be');
  }
  if(type==='tin'&&enemy.wardFlash>0){
    ctx.save();ctx.lineWidth=4;ctx.globalAlpha=Math.min(.78,enemy.wardFlash*5);
    ellipse(ctx,x,y-9,size*.54,size*.45,null,'#c6f9ff');ctx.restore();
  }
  if(boss&&enemy.bossBrace>0){
    const r=radius*(1.24+(soft?0:Math.sin(time*5)*.035));
    ctx.lineWidth=5;
    ellipse(ctx,x,y-radius*.18,r,r*.96,'#ffcf9f27','#f6b678');
    ctx.lineWidth=2;
    ellipse(ctx,x,y-radius*.18,r*.91,r*.89,null,'#fff2c9');
  }else if(boss&&enemy.bossOpen>0){
    ctx.lineWidth=3;
    ellipse(ctx,x,y+radius*.15,radius*1.03,radius*.46,'#c9fff338','#b5fff0');
  }
  paintStageEnemy(ctx,enemy,time,soft,area);
  if(enemy.siege){
    const q=enemy.radius;
    ctx.lineWidth=4;
    ellipse(ctx,x,y+q*.38,q*.96,q*.38,'#f2a87429','#b76048');
    for(const n of [-1,1]){
      const dx=n*q*.71;
      polygon(ctx,[[x+dx,y-q*.45],[x+dx+n*10,y-q*.22],[x+dx,y+q*.21]],'#ffcc7f','#965249');
    }
  }
  if (enemy.elite && !boss) {
    ctx.lineWidth = 3;
    ellipse(ctx, x, y + size * .14, size * .43, size * .15, null, '#fff4a5');
    star(ctx, x, y - size * .62, 8, '#ffe69c', plum, 4);
  }
  if (enemy.hp !== enemy.max || boss) {
    const w = boss ? 103 : radius * 1.6;
    box(ctx, x - w / 2, y + size * .21, w, 5, 3, '#583955d9');
    if (enemy.hp > 0) box(ctx, x - w / 2, y + size * .21, w * (enemy.hp / enemy.max), 5, 3, '#ffe594');
  }
}

// World-space bar stays with the castle as the camera moves. Draw it last so
// a burst, enemy health bar or large character cannot cover it.
function castleHealthBar(ctx,x,y,run,impact){
  const f=Math.max(0,Math.min(1,run.hp/run.maxHp));
  const color=f<=.29?'#e45e73':f<=.56?'#ffc667':'#80e3a9';
  ctx.save();
  ctx.fillStyle='#583a58';ctx.strokeStyle=impact?'#ff9a95':'#fff5db';ctx.lineWidth=3;
  ctx.beginPath();ctx.roundRect(x-87,y-14,174,28,12);ctx.fill();ctx.stroke();
  ctx.fillStyle='#312639';
  ctx.beginPath();ctx.roundRect(x-79,y-8,158,16,7);ctx.fill();
  const width=158*f;
  if(width>0){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x-79,y-8,width,16,Math.min(7,width/2));ctx.fill();}
  ctx.font='bold 16px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2.9;
  ctx.strokeStyle='#3a2a40';ctx.fillStyle='#fffbee';ctx.lineJoin='round';
  const label=Math.ceil(run.hp)+' / '+Math.ceil(run.maxHp);
  ctx.strokeText(label,x,y+1);ctx.fillText(label,x,y+1);
  ctx.restore();
}
function enemyAim(ctx,e,soft) {
  const {x,y}=e, a=e.aim, boss=e.type==='boss', t=Math.max(0,1-a.left/a.total);
  const d=Math.hypot(a.x-x,a.y-y);
  if (!d) return;
  const dx=(a.x-x)/d, dy=(a.y-y)/d;
  const span=boss?570:530, r=boss?28:19;
  ctx.save();ctx.lineCap='round';
  // Mark the entire danger line, not just the original target point.
  stroke(ctx,[[x+dx*e.radius,y+dy*e.radius],[x+dx*span,y+dy*span]],'#773b6b68',boss?14:10);
  ctx.setLineDash([8,12]);
  if(!soft)ctx.lineDashOffset=-t*22;
  stroke(ctx,[[x+dx*e.radius,y+dy*e.radius],[x+dx*span,y+dy*span]],boss?'#ffd7bd':'#f6d8ff',boss?4.5:3);
  if(a.fan){
    const angle=Math.atan2(dy,dx);
    for(const turn of [-.36,.36]){
      const ux=Math.cos(angle+turn),uy=Math.sin(angle+turn);
      stroke(ctx,[[x+ux*e.radius,y+uy*e.radius],[x+ux*span,y+uy*span]],'#d897b380',3);
    }
  }
  ctx.setLineDash([]);
  ctx.lineWidth=3;
  ellipse(ctx,a.x,a.y,r,r,boss?'#f493934d':'#c6a2e34d','#843f70');
  ellipse(ctx,a.x,a.y,r*(1-t*.38),r*(1-t*.38),null,boss?'#ffe8bb':'#fbe3ff');
  for(let i=0;i<4;i++){
    const theta=i*Math.PI/2,g=r+3;
    stroke(ctx,[[a.x+Math.cos(theta)*g,a.y+Math.sin(theta)*g],[a.x+Math.cos(theta)*(g+7),a.y+Math.sin(theta)*(g+7)]],'#843f70',2.5);
  }
  ctx.restore();
}

function enemyShotArt(ctx,s,soft) {
  const {x,y,radius:r,boss}=s, angle=Math.atan2(s.ty-y,s.tx-x);
  const color=boss?'#fb9cc3':'#c6a9f8', ink=boss?'#893750':'#67458e', bright=boss?'#fff2bb':'#f7e7ff';
  ctx.save();
  ellipse(ctx,x,y+r*.58,r,r*.35,'#633e6477');
  ctx.translate(x,y);ctx.rotate(angle);
  if(!soft){
    const g=ctx.createLinearGradient(-r*3.8,0,r,0);
    g.addColorStop(0,color+'00');g.addColorStop(1,color+'e3');
    polygon(ctx,[[-r*4,0],[-r*.4,-r*.77],[r*.8,0],[-r*.4,r*.77]],g);
    for(const k of [1,2])star(ctx,-r*(1.25+k*.83),r*(k===1?.37:-.25),r*.28,bright,null,4);
  }
  ctx.lineWidth=boss?3:2.2;
  ellipse(ctx,0,0,r*1.12,r,color,ink);
  ellipse(ctx,r*.16,-r*.07,r*.72,r*.7,bright);
  star(ctx,r*.20,-r*.09,r*.49,'#fffcf7',null,boss?5:4);
  ctx.restore();
}

function watchPostArt(ctx,spot,time,soft) {
  const {x,y,pressure}=spot;
  const pushing=pressure>.18;
  ctx.save();ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.lineCap='round';
  ellipse(ctx,x,y+5,45,16,'#553e5d42');
  ellipse(ctx,x,y+3,41,13,pushing?'#e5b48fd1':'#b4e4c6c9',pushing?'#a75f60':'#657e73');
  const a=(spot.side-1)*Math.PI/2;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  // A ground-facing wedge makes the direction of the defense line explicit.
  polygon(ctx,[[51,0],[27,-12],[32,0],[27,12]],pushing?'#efa68b':'#bee7cb',pushing?'#a45961':'#688573');
  ctx.restore();
  if(pushing){
    const fill=pressure>.72?'#ec8a87':'#f2ca8b';
    box(ctx,x-24,y-43,48,7,3,'#68495c');
    box(ctx,x-23,y-42,46*Math.min(1,pressure),5,2,fill);
    if(pressure>.72&&!soft)star(ctx,x+31,y-41,5+2*Math.sin(time*5),'#ffe2a5','#b45564',4);
  }
  ctx.restore();
}
function drawBurst(ctx, effects, soft) {
  for (const ring of effects.rings) {
    if(ring.style==='magnet'){
      const span=ring.duration||.66;
      magnetAura(ctx,ring.x,ring.y-21,Math.max(0,1-ring.life/span),soft,false,ring.radius);
      continue;
    }
    if(ring.style==='star-orbit'){
      drawStarOrbitPulse(ctx,ring,soft);
      continue;
    }
    const big = ring.style === 'burst';
    const progress = Math.max(0,Math.min(1,1-ring.life/(big ? .84 : .55)));
    const r = soft ? ring.radius : ring.radius * (1 - (1 - progress) ** 2.5) + 4;
    ctx.save();
    ctx.globalAlpha = Math.min(1, ring.life * (big ? 2.3 : 3));
    if(ring.style==='orbit'||ring.style==='barrier'){
      const [dark,light]=magicColors[ring.style];
      ctx.lineWidth=soft?3:6;
      ellipse(ctx,ring.x,ring.y,r,r,ring.style==='barrier'?'#a9e9fc42':'#e7cdff27',dark);
      ctx.lineWidth=2.5;ellipse(ctx,ring.x,ring.y,r*.92,r*.92,null,light);
      for(let i=0;i<(soft?3:7);i++){
        const a=i*TWO_PI/(soft?3:7)+(soft?0:progress*1.4);
        magicMark(ctx,ring.style,ring.x+Math.cos(a)*r,ring.y+Math.sin(a)*r,soft?8:12,dark,light);
      }
    } else if (big && !soft) {
      const { x, y } = ring;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 1.36);
      glow.addColorStop(0, '#fff9d8c4');
      glow.addColorStop(.43, '#ffdfb99c');
      glow.addColorStop(.71, '#ef8cd29c');
      glow.addColorStop(1, '#ef8cd200');
      ellipse(ctx, x, y, r * 1.36, r * 1.36, glow);
      ctx.lineWidth = 12 * (1 - progress) + 3;
      ellipse(ctx, x, y, r, r, null, '#fff2aa');
      ctx.lineWidth = 4;
      ellipse(ctx, x, y, r * .82, r * .82, null, '#fc9ddc');
      ellipse(ctx, x, y, r * 1.10, r * 1.10, null, '#dca8ff');
      for (let i = 0; i < 22; i++) {
        const a = i * TWO_PI / 22 + progress * .45;
        const reach = r * (i % 3 === 0 ? 1.20 : .83) + progress * 35;
        const tip = [x + Math.cos(a) * reach, y + Math.sin(a) * reach];
        if (i % 3 === 0) stroke(ctx, [
          [x + Math.cos(a) * reach * .72, y + Math.sin(a) * reach * .72], tip,
        ], '#fff6bd', 3);
        star(ctx, ...tip, (1 - progress * .58) * (i % 3 === 0 ? 18 : 10),
          ['#fff4b1','#fca3d5','#cfe8ff'][i % 3], '#9a609b', i % 2 ? 4 : 5);
      }
      if (progress < .58) star(ctx, x, y, 56 * (1 - progress), '#fff7cb', '#e6a1ce', 5);
    } else {
      ctx.lineWidth = big ? 5 : soft ? 3 : 7;
      ellipse(ctx, ring.x, ring.y, r, r, '#eca2e127', ring.color || '#ffe2a6');
      if (big) {
        ctx.lineWidth = 2.5;
        ellipse(ctx, ring.x, ring.y, r * .82, r * .82, null, '#fff2aa');
      } else if (!soft) {
        for (let i = 0; i < 12; i++) {
          const a = i * TWO_PI / 12 + progress * .4;
          star(ctx, ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r, 8 + i % 3, '#fff3cf', '#9f588a', 4);
        }
      }
    }
    ctx.restore();
  }
}

const magicColors = {
  scratch:['#a04966','#ffdcc7'], fire:['#c6443b','#ffad47'], lightning:['#6647af','#fff29a'],
  ice:['#397ea9','#b7f5ff'], wind:['#287768','#b4f7c4'], orbit:['#6544a3','#fbe49f'],
  barrier:['#2f6c91','#a5f5ff'],
};

function fireDrop(ctx, x, y, size, dark, light) {
  ctx.beginPath();
  ctx.moveTo(x, y-size);
  ctx.quadraticCurveTo(x+size*.83,y-size*.3,x+size*.50,y+size*.47);
  ctx.quadraticCurveTo(x,y+size*.9,x-size*.47,y+size*.5);
  ctx.quadraticCurveTo(x-size*.71,y+size*.19,x-size*.37,y-size*.28);
  ctx.quadraticCurveTo(x-size*.15,y-size*.11,x,y-size);
  ctx.closePath();
  finish(ctx,light,dark);
}

function magicMark(ctx, style, x, y, r, dark, light) {
  if (style === 'scratch') {
    for (let i=-1;i<=1;i++) {
      const d=i*r*.45;
      stroke(ctx,[[x-r*.64+d,y+r*.62],[x-r*.25+d,y-r*.38],[x+r*.19+d,y-r*.91]],dark,Math.max(2,r*.19));
      stroke(ctx,[[x-r*.65+d,y+r*.57],[x-r*.29+d,y-r*.42],[x+r*.13+d,y-r*.92]],light,Math.max(1,r*.09));
    }
  } else if (style === 'fire') fireDrop(ctx,x,y,r,dark,light);
  else if (style === 'lightning')
    polygon(ctx,[[x-r*.46,y-r],[x+r*.38,y-r],[x-r*.12,y-r*.07],[x+r*.54,y-r*.08],[x-r*.44,y+r],[x-r*.12,y+r*.18],[x-r*.74,y+r*.18]],light,dark);
  else if (style === 'ice') {
    polygon(ctx,[[x,y-r],[x+r*.47,y-r*.32],[x+r*.57,y+r*.36],[x+r*.09,y+r*.80],[x-r*.49,y+r*.42],[x-r*.36,y-r*.34]],light,dark);
    stroke(ctx,[[x,y-r],[x+r*.08,y+r*.80],[x-r*.49,y+r*.42]],'#fff9ee',1.4);
  } else if (style === 'wind') {
    ctx.beginPath();
    ctx.lineWidth=Math.max(2,r*.19);
    ctx.ellipse(x,y,r,r*.46,-.12,Math.PI*.12,Math.PI*1.79);
    ctx.strokeStyle=dark;ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth=Math.max(1,r*.10);
    ctx.ellipse(x,y-2,r,r*.45,-.12,Math.PI*.12,Math.PI*1.79);
    ctx.strokeStyle=light;ctx.stroke();
    star(ctx,x+r*.76,y-r*.17,r*.31,light,dark,4);
  } else if (style === 'barrier') {
    polygon(ctx,[[x,y-r],[x+r*.72,y-r*.62],[x+r*.64,y+r*.35],[x,y+r*.93],[x-r*.64,y+r*.35],[x-r*.72,y-r*.62]],light,dark);
    star(ctx,x,y-r*.11,r*.40,'#fffcda',dark,4);
  } else star(ctx,x,y,r,light,dark,5);
}

function drawMagicShot(ctx, shot, soft) {
  const {x,y,tx,ty,style,life}=shot;
  const [dark,light]=magicColors[style];
  const phase=soft?.65:Math.max(0,Math.min(1,1-life/(shot.duration||.24)));
  const dx=tx-x, dy=ty-y, length=Math.hypot(dx,dy)||1, ux=dx/length, uy=dy/length;
  const between=(t,l=0)=>[x+dx*t-uy*l,y+dy*t+ux*l];
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=2;
  if(style==='scratch'){
    ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(dy,dx)+.3);
    magicMark(ctx,style,0,0,soft?20:19+phase*11,dark,light);ctx.restore();
  } else if(style==='lightning'){
    const points=[between(0),between(.20,9),between(.39,-11),between(.61,9),between(.76,-7),between(1)];
    stroke(ctx,points,dark,soft?4:8);stroke(ctx,points,light,soft?1.7:3.2);
    magicMark(ctx,style,tx,ty,soft?8:12,dark,light);
  } else if(style==='fire'){
    if(!soft) for(let i=1;i<=4;i++) {
      const [px,py]=between(.75-i*.12+phase*.16,(i%2?1:-1)*4);
      fireDrop(ctx,px,py,12-i*1.8,dark,['#ff9259','#ffe79d'][i%2]);
    }
    const [px,py]=between(soft?1:.69+phase*.31);
    magicMark(ctx,style,px,py,soft?11:16,dark,light);
  } else if(style==='ice'){
    stroke(ctx,[between(.22),between(1)],dark,3.5);
    stroke(ctx,[between(.22),between(1)],light,1.7);
    for(let i=0;i<(soft?1:3);i++){
      const [px,py]=between(1-i*.2,i===1?-6:4);
      magicMark(ctx,style,px,py,13-i*3,dark,light);
    }
  } else if(style==='wind'){
    for(let i=0;i<(soft?1:3);i++){
      const [px,py]=between(Math.min(1,.42+i*.24+phase*.08),(i%2?1:-1)*(3+i*3));
      magicMark(ctx,style,px,py,soft?12:13+i*2,dark,light);
    }
  } else {
    const [px,py]=between(soft?1:.68+phase*.32);
    magicMark(ctx,style,px,py,soft?10:14,dark,light);
  }
}

function drawShot(ctx, shot, soft, weapon) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, shot.life * 7);
  const { x, y, tx, ty, color, style } = shot;
  if (Object.hasOwn(magicColors,style)) {
    drawMagicShot(ctx,shot,soft);
    ctx.restore();
    return;
  }
  if(style==='scratch'&&Object.hasOwn(inventoryWeaponColors,weapon)){
    const [ink,light]=inventoryWeaponColors[weapon],dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy)||1;
    const nx=-dy/dist,ny=dx/dist, spread=soft?5:weapon==='wide'?16:weapon==='heavy'?12:7;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(x+nx*i*5,y+ny*i*5);
      ctx.quadraticCurveTo((x+tx)*.5+nx*spread*i,(y+ty)*.5+ny*spread*i,tx+nx*i*7,ty+ny*i*7);
      ctx.lineWidth=weapon==='heavy'?8:5.5;ctx.strokeStyle=ink;ctx.stroke();
      ctx.lineWidth=weapon==='heavy'?3.5:2;ctx.strokeStyle=light;ctx.stroke();
    }
    star(ctx,tx,ty,weapon==='heavy'?11:8,light,ink,4);
    ctx.restore();return;
  }
  if (style === 'bolt' && !soft) {
    const points = [[x,y]];
    for (let i = 1; i < 6; i++) {
      const offset = (i % 2 ? 1 : -1) * 8;
      points.push([x + (tx - x) * i / 6 + offset, y + (ty - y) * i / 6 - offset]);
    }
    points.push([tx,ty]);
    stroke(ctx, points, '#685aa5', 7);
    stroke(ctx, points, color, 3.5);
  } else {
    stroke(ctx, [[x,y],[tx,ty]], style === 'leaf' ? '#65ad9d' : '#b478a7', soft ? 3 : 5.5);
    stroke(ctx, [[x,y],[tx,ty]], color, soft ? 1.6 : 3);
  }
  if (style === 'leaf') ellipse(ctx, tx, ty, 7, 3.5, color, '#548b7f');
  else if (style === 'ward') { ctx.lineWidth = 2.5; ellipse(ctx, tx, ty, 12, 12, null, color); }
  else star(ctx, tx, ty, soft ? 5 : style === 'bolt' ? 10 : 7, color, null, style === 'bolt' ? 4 : 5);
  ctx.restore();
}
function rushAura(ctx, player, elapsed, soft) {
  const {x,y}=player,t=soft?0:elapsed;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  // The halo follows the cat without flashing or delaying control.
  const rise=soft?0:(t*92)%87;
  const aura=ctx.createRadialGradient(x,y-24,22,x,y-24,90);
  aura.addColorStop(0,'#fff3a500');aura.addColorStop(.52,'#e3e8ff48');aura.addColorStop(.78,'#d484ff8e');aura.addColorStop(1,'#b377ff00');
  ellipse(ctx,x,y-25,91,85,aura);
  if(!soft){
    ctx.save();ctx.globalAlpha=.22+.22*Math.sin(t*2)**2;ctx.lineWidth=4;
    ellipse(ctx,x,y+15-rise,53+rise*.22,13+rise*.10,null,'#eed4ff');ctx.restore();
  }
  ellipse(ctx,x,y-22,61,61,'#fff0a646');
  ctx.lineWidth=soft?4:6;
  ellipse(ctx,x,y+5,58,29,'#f8df8d66','#654d9d');
  ctx.lineWidth=2.5;
  ellipse(ctx,x,y+5,51,24,null,'#fff3a8');
  ctx.lineWidth=2;
  ellipse(ctx,x,y-21,65,63,null,'#d0a5ef');
  for(let i=0;i<(soft?3:6);i++){
    const a=i*TWO_PI/(soft?3:6)+t*2.1;
    const px=x+Math.cos(a)*59,py=y-24+Math.sin(a)*44;
    star(ctx,px,py,soft?7:8+Math.cos(t*4+i)*3,i%2?'#c7fff0':'#fff7bb','#7851ad',4);
  }
  ctx.restore();
}

function orbitArc(ctx,x,y,r,angle,length,color,width){
  ctx.beginPath();ctx.arc(x,y,r,angle-length,angle);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drawOrbit(ctx, player, elapsed, rank, blessed, soft) {
  if(rank<1)return;
  const {x,y}=player, r=starOrbitRadius(rank), count=soft?3:rank+2+(blessed?1:0);
  const phase=soft?.45:elapsed*(blessed?2.6:rank===2?2.1:1.7);
  ctx.save();ctx.lineCap='round';ctx.lineWidth=1.6;
  ellipse(ctx,x,y,r,r,null,soft?'#fdeeab85':'#8f58b972');
  for(let i=0;i<count;i++){
    const a=phase+i*TWO_PI/count, px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
    if(!soft){
      const trail=(blessed?1:.68)+rank*.14;
      orbitArc(ctx,x,y,r,a,trail,blessed?'#e3b3ff83':'#d89af578',blessed?17:13);
      orbitArc(ctx,x,y,r,a,trail*.84,'#ffce827c',blessed?8:6);
      orbitArc(ctx,x,y,r,a,trail*.56,'#fff0bd',blessed?3:2.4);
      for(let j=1;j<=(rank===2?4:3);j++){
        const t=a-j*.145, sr=r+(j%2?1:-1)*(10+j*3);
        star(ctx,x+Math.cos(t)*sr,y+Math.sin(t)*sr,j===1?7:4.5,j%2?'#ffe39a':'#eec8ff',null,4);
      }
    }
    ctx.lineWidth=soft?1.4:2.1;
    star(ctx,px,py,soft?9:15+rank*3+(blessed?4:0),'#fff0a8','#9862a5',5);
    if(!soft)star(ctx,px,py,6+rank,'#fffcdf',null,4);
  }
  ctx.restore();
}
function drawStarOrbitPulse(ctx,ring,soft){
  const {x,y,radius,rank}=ring, t=1-ring.life/ring.duration;
  const r=soft?radius:radius*(.34+.66*(1-(1-t)**4));
  const count=soft?6:rank===2?19:14;
  ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*1.42);
  ctx.lineWidth=soft?2.5:7+rank*1.9;
  ellipse(ctx,x,y,r,r,null,soft?'#edb570':'#bb7ddd90');
  ctx.lineWidth=soft?1.2:3.3;
  ellipse(ctx,x,y,r,r,null,'#fff4b4');
  if(!soft)ellipse(ctx,x,y,r*.945,r*.945,null,'#eec2faaf');
  for(let i=0;i<count;i++){
    const a=i*TWO_PI/count+(soft?.12:t*.83), outer=(!soft&&i%3===0);
    const size=(outer?15:soft?7:9)+(ring.blessed?2:0);
    const sr=r+(outer?10+t*12:0);
    if(outer)stroke(ctx,[[x+Math.cos(a)*(sr-18),y+Math.sin(a)*(sr-18)],[x+Math.cos(a)*sr,y+Math.sin(a)*sr]],'#ffdf91',2);
    ctx.lineWidth=1.35;
    star(ctx,x+Math.cos(a)*sr,y+Math.sin(a)*sr,size*(1-t*.3),i%3===1?'#ecc7ff':'#fff1a8','#a66fa7',outer?5:4);
  }
  ctx.restore();
}
function defenseGround(ctx, area) {
  const { x, y } = FIELD.gate, world = worlds[area];
  ctx.save();
  ctx.lineCap = 'round';
  for (const [[px, py], [m1, n1], [m2, n2]] of [
    [[x, 6], [x + 92, y * .26], [x - 80, y * .63]],
    [[width - 5, y], [width - 220, y + 97], [x + 210, y - 45]],
    [[x, height - 6], [x - 110, height - 220], [x + 83, y + 270]],
    [[5, y], [240, y - 99], [x - 245, y + 70]],
  ]) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.bezierCurveTo(m1, n1, m2, n2, x, y);
    ctx.lineWidth = 94;
    ctx.strokeStyle = world.edge + '9b';
    ctx.stroke();
    ctx.lineWidth = 78;
    ctx.strokeStyle = world.path + 'df';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 20]);
    ctx.strokeStyle = '#fff0ca8c';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.lineWidth = 4;
  ellipse(ctx, x, y, HOME_RADIUS, HOME_RADIUS, world.path + 'c2', '#fff3bd');
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 12]);
  ellipse(ctx, x, y, HOME_RADIUS - 10, HOME_RADIUS - 10, null, '#ab795694');
  ctx.restore();
}

function flight(ctx, part, player, soft) {
  const bank = part.style === 'bank', spill = part.style === 'spill', stationaryTarget = bank || spill;
  const magnetBead=part.style==='magnet-bead'||(part.style==='bead'&&part.magnet), bead=part.style==='bead'||magnetBead;
  const squeeze=part.style==='squeeze', gem=part.style==='gem', magnet=part.style==='magnet'||magnetBead;
  const time = Math.max(0,Math.min(1,1-part.life/part.duration));
  const t = time ** (bank ? 1.05 : 1.65);
  const tx = stationaryTarget ? part.tx : player.x, ty = stationaryTarget ? part.ty : player.y - 17;
  const bend = soft ? 0 : Math.sin(time * Math.PI);
  const spread = ((part.i % 2 ? -1 : 1) * (20 + part.i * 5)) * bend;
  const x = part.x + (tx - part.x) * t + (stationaryTarget ? spread : 0);
  const y = part.y + (ty - part.y) * t - bend * (bank ? 62 + part.i * 4 : 27);
  ctx.save();
  ctx.globalAlpha = Math.min(1, part.life * 9);
  if (magnet) magnetTrail(ctx,x,y,tx,ty,soft,false,bead);
  if (!soft) {
    ellipse(ctx, x - (tx - part.x) * .10, y + 9, bead?5:8, bead?5:8, squeeze?'#ffc3a382':gem?'#e886fc82':bead?'#a3eff682':'#ffdf7d92');
    star(ctx, x + (part.i % 2 ? 12 : -12), y - 9, bead?5:bank?11:8, squeeze?'#fff4b6':gem?'#fbe4ff':bead?'#e5feff':'#fff3b5', null, 4);
  }
  if(squeeze) fieldSqueeze(ctx,x,y,12,0,soft);
  else if(gem) fieldGem(ctx,x,y,12,0,soft);
  else if(bead) xpBead(ctx,x,y,8,0,soft,false);
  else coin(ctx, x, y, magnet?10:bank?11:9, soft ? 0 : 1.5 * time + part.i);
  ctx.restore();
}

function patrolGlow(ctx, pin, elapsed, visited, soft, atlas) {
  const t = elapsed * 3.6 + pin.bit;
  const bob = soft ? 0 : Math.sin(t) * 7;
  const x = pin.x, y = pin.y - 43 + bob;
  ctx.save();
  ctx.lineWidth = 3;
  ellipse(ctx,x,pin.y-2,visited?32:45,visited?13:19,visited?'#a3e8bd59':'#fff2ac72',visited?'#6ac4a9':'#bd7e34');
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  if (visited) {
    star(ctx,x,y,21,'#9be8c1','#3a5f55',5);
    ctx.lineWidth = 3;
    stroke(ctx,[[x-8,y],[x-2,y+6],[x+8,y-6]],'#295b4e',3);
  } else {
    const pulse = soft ? 1 : 1 + Math.sin(t * 1.35) * .065;
    ellipse(ctx,x,y,48,48,'#ffe18c56');
    ellipse(ctx,x,y,37,37,'#fff8b65f');
    if(!drawMotionTile(ctx,atlas,2,soft?0:Math.floor(elapsed*8+pin.bit)%4,x,y,106*pulse,106*pulse)){
      star(ctx,x,y,33*pulse,'#ffe66b','#673650',5);
      star(ctx,x-2,y-2,22*pulse,'#fff4ac',null,5);
    }
    for (let i=0;i<5;i++) {
      const a = i* TWO_PI/5 + (soft ? -.45 : t*.42);
      const shine = soft ? .85 : .65 + .35*Math.cos(t*2.3+i*2.1);
      ctx.globalAlpha = shine;
      const r = 45 + (soft ? 0 : Math.sin(t+i)*6);
      star(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,5+shine*7,'#fff9c9','#996164',4);
    }
  }
  ctx.restore();
}

function patrolPointer(ctx, pin, frame, elapsed, soft) {
  const { cx, cy, w, h, scale } = frame;
  const tx = pin.x, ty = pin.y - 43, dx = tx-cx-w*.5, dy = ty-cy-h*.5;
  const mx = Math.min(106,w*.24), my = Math.min(128,h*.25);
  const ratio = Math.min(1,(w*.5-mx)/(Math.abs(dx)||1),(h*.5-my)/(Math.abs(dy)||1));
  const x = cx+w*.5 + dx*ratio;
  let y = cy+h*.5 + dy*ratio;
  if ((x-cx)*scale > w*scale-190)
    y = Math.max(cy+Math.min(134/scale,h*.34),Math.min(y,cy+h-Math.min(155/scale,h*.34)));
  const angle = Math.atan2(ty-y,tx-x);
  ctx.save();
  ctx.lineWidth = 3;
  ellipse(ctx,x,y,22,22,'#583650','#fff0aa');
  star(ctx,x,y,(soft?13:13+Math.sin(elapsed*6+pin.bit)*1.5),'#ffe56c',null,5);
  ctx.translate(x,y);
  ctx.rotate(angle);
  polygon(ctx,[[19,-9],[32,0],[19,9]],'#ffe783','#5e3b53');
  ctx.restore();
}

function chestMarker(ctx,x,y,size,opened=false) {
  ctx.save();ctx.lineJoin='round';ctx.lineWidth=Math.max(1,size*.12);
  const dark=opened?'#5e5868':'#533c66';
  const edge=opened?'#bbb3bb':'#fff2b5';
  box(ctx,x-size,y-size*.57,size*2,size*1.28,size*.21,dark,edge);
  box(ctx,x-size*.86,y-size*.72,size*1.72,size*.78,size*.32,opened?'#9f8b9b':'#f4b65d',edge);
  stroke(ctx,[[x-size*.82,y+size*.09],[x+size*.82,y+size*.09]],dark,Math.max(1,size*.13));
  box(ctx,x-size*.23,y-size*.10,size*.46,size*.52,size*.12,opened?'#d9c8d1':'#fff2a0',dark);
  ctx.restore();
}

function fieldChestArt(ctx,chest,near,time,soft,waveTime) {
  const {x,y,opened}=chest;
  ctx.save();ctx.translate(x,y);
  const age=waveTime-chest.start, fading=!opened&&chest.left<=CHEST_WARNING;
  if(!soft&&age<.38)ctx.globalAlpha=.55+Math.max(0,age)*1.18;
  if(!soft&&chest.left<.60)ctx.globalAlpha=Math.min(ctx.globalAlpha,.52+chest.left*.8);
  ctx.lineJoin='round';
  ctx.lineWidth=near?3:2;
  ellipse(ctx,0,4,near?42:35,near?18:16,opened?'#65545950':'#f7d57385',near?'#9b5f36':null);
  if(!opened){
    const wave=soft?0:Math.sin(time*3+x*.035)*2.5;
    ellipse(ctx,0,-11,36,31,fading?'#f49b936d':'#ffe48e58');
    if (fading){
      ctx.lineWidth=3;
      ctx.strokeStyle='#d27a56';
      ctx.beginPath();
      ctx.ellipse(0,4,38,17,0,-Math.PI/2,-Math.PI/2+TWO_PI*chest.left/CHEST_WARNING);
      ctx.stroke();
    } else if(age<1.0 && !soft){
      const r=33+age*25;
      ellipse(ctx,0,-6,r,17+age*11,null,'#ffec9d');
    }
    ctx.translate(0,wave);
    box(ctx,-25,-22,50,34,8,'#9b592c','#533950');
    box(ctx,-25,-33,50,25,10,'#f5ae53','#59384b');
    box(ctx,-24,-16,48,6,2,'#ffe396','#93608a');
    for(const a of [-18,14]) box(ctx,a,-31,5,40,1,'#ffe092','#8d5d38');
    box(ctx,-9,-19,18,18,4,'#fff0a5','#724637');
    ellipse(ctx,0,-11,2.9,2.9,'#694049');
    box(ctx,-1.2,-9,2.4,4.4,.8,'#6d4545');
    if(!soft || near) {
      const pulse=soft?0:Math.sin(time*4+y*.028)*2;
      star(ctx,-33,-39,5.5+pulse,'#fff2bd','#8e5d49',4);
      star(ctx,33,-21,6-pulse,'#fff2bd','#8e5d49',4);
    }
  } else {
    box(ctx,-25,-32,48,18,6,'#ae8876','#65515b');
    box(ctx,-25,-17,50,29,8,'#ad8e7a','#604c5b');
    ellipse(ctx,0,-15,21,6,'#665663','#665663');
    box(ctx,-7,-12,14,11,3,'#d3b890','#745963');
  }
  ctx.restore();
}

function chestPointer(ctx,chest,frame) {
  const {cx,cy,w,h,scale}=frame;
  const dx=chest.x-cx-w*.5,dy=chest.y-cy-h*.5;
  const mx=Math.min(75,w*.20),my=Math.min(99,h*.24);
  const ratio=Math.min(1,(w*.5-mx)/(Math.abs(dx)||1),(h*.5-my)/(Math.abs(dy)||1));
  const x=cx+w*.5+dx*ratio;
  let y=cy+h*.5+dy*ratio;
  if((x-cx)*scale>w*scale-190)
    y=Math.max(cy+Math.min(140/scale,h*.34),Math.min(y,cy+h-Math.min(165/scale,h*.34)));
  const a=Math.atan2(chest.y-y,chest.x-x);
  ctx.save();ctx.lineWidth=2;
  ellipse(ctx,x,y,19,19,'#624454','#fff2b5');
  chestMarker(ctx,x,y-1,11);
  ctx.translate(x,y);ctx.rotate(a);
  polygon(ctx,[[17,-6],[27,0],[17,6]],'#ffe19c','#624454');
  ctx.restore();
}

function mapDrawer(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, pad = 12;
  const mx = x => pad + x / width * (w - pad * 2), my = y => pad + y / height * (h - pad * 2);
  return (run, cx, cy, view, soft, chests, castleAlert) => {
    const x = mx(FIELD.gate.x), y = my(FIELD.gate.y);
    ctx.clearRect(0, 0, w, h);
    stroke(ctx, [[x, pad], [x, h - pad]], '#f3ddb07a', 5);
    stroke(ctx, [[pad, y], [w - pad, y]], '#f3ddb07a', 5);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f4e9dc88';
    ctx.strokeRect(mx(cx), my(cy), mx(view.width) - pad, my(view.height) - pad);
    for (const drop of run.drops) ellipse(ctx, mx(drop.x), my(drop.y), 2.2, 2.2, '#ffe49d');
    for(const gem of run.gemDrops??[])fieldGem(ctx,mx(gem.x),my(gem.y),4,0,true);
    for(const item of run.squeezeDrops??[])fieldSqueeze(ctx,mx(item.x),my(item.y),4.5,0,true);
    for (const enemy of run.enemies) ellipse(ctx, mx(enemy.x), my(enemy.y),
      enemy.type === 'boss' ? 7 : 3.2, enemy.type === 'boss' ? 7 : 3.2, enemy.type === 'boss' ? '#ff7fba' : enemy.type==='tin'?'#c0f4ff':'#f68d7e');
    for(const chest of chests) {
      const x=mx(chest.x),y=my(chest.y);
      const fresh=run.waveTime-chest.start<2;
      if(!chest.opened && (fresh||chest.left<=CHEST_WARNING)){
        ctx.lineWidth=2;
        ellipse(ctx,x,y,12,10,null,fresh?'#a4edda':'#ff9e91');
      }
      chestMarker(ctx,x,y,chest.opened?5:9,chest.opened);
    }
    if (castleAlert) {
      ctx.lineWidth = 3;
      ellipse(ctx,x,y,17,17,'#9c203b','#ffd68e');
    }
    star(ctx, x, y, 12, castleAlert ? '#fff2ce' : '#ffdaa1', '#433248', 4);
    if (run.waveTime >= 4) for (const pin of patrolPins(run).filter(v=>run.waveTime>=v.availableAt)) {
      const x = mx(pin.x), y = my(pin.y), visited = run.patrolMask & pin.bit;
      ctx.lineWidth = 2;
      if (!visited) ellipse(ctx,x,y,15,15,'#805555','#ffe687');
      star(ctx,x,y,visited?10:soft?12:12+Math.sin(run.elapsed*5+pin.bit),visited?'#91e8c8':'#ffe976','#523049',5);
      if (visited) stroke(ctx,[[x-4,y],[x-1,y+3],[x+4,y-3]],'#28524b',2);
    }
    ellipse(ctx, mx(run.player.x), my(run.player.y), 6, 6, '#c1fff0', '#2b554b');
  };
}
function castleDetails(ctx,run,soft){
  const {x,y}=FIELD.gate,rank=forgeRank(run,'castle'),pulse=soft?0:Math.sin(run.elapsed*3)*3;
  if(rank>=2){
    for(const side of [-1,1]){
      const x1=x+side*95,y1=y-88;
      stroke(ctx,[[x1,y1-23],[x1,y1+19]],'#74465e',4);
      polygon(ctx,[[x1,y1-20],[x1+side*30,y1-17+pulse],[x1+side*24,y1-6+pulse],[x1,y1-6]],rank>=8?'#ae9aff':'#f5a79e',plum);
      star(ctx,x1+side*11,y1-12+pulse,5,'#fff0a0',null,4);
    }
  }
  if(rank>=5){
    for(const side of [-1,1]){
      const x1=x+side*103,y1=y+38;
      ellipse(ctx,x1,y1+13,18,7,'#53354d5d');
      box(ctx,x1-11,y1-12,22,27,6,rank>=12?'#e4d8ff':'#ffe1bd','#925d70');
      star(ctx,x1,y1-12,12,rank>=12?'#b1fff0':'#ffc88c','#7a5f9d',4);
    }
  }
  if(rank>=9) {
    ctx.lineWidth=3;
    ellipse(ctx,x,y,HOME_RADIUS-2,HOME_RADIUS-2,'#c8a7f53a','#b8a7fdb0');
  }
  if(rank>=13) star(ctx,x,y-134+pulse,22,'#fff19a','#9e6587',5);
}
const crewColors = {
  escort: [['#317666','#9ff0c9'],['#4e5896','#bcd4ff'],['#975281','#f9b5d1'],['#8d622e','#ffe59b']],
  defender: [['#65447a','#e6b8fa'],['#764624','#f7bd85'],['#336777','#a5e7ee'],['#774051','#ffc8bd']],
  fort: [['#895832','#ffe08d']],
  rally: [['#32685d','#8cebd1']],
};

function levelHalo(ctx, spot, level, side, ink, glow, soft, elapsed, boosted=false) {
  const rank=Math.max(0,Math.min(11,(level??1)-1));
  const main=side==='hero';
  const r=(main?40:27)+rank*(main?2.50:1.75);
  const ry=r*(main?.38:.32);
  const y=spot.y+(main?9:12);
  ctx.save();
  ctx.globalAlpha=boosted?.79:main?.90:.84;
  ctx.lineWidth=2+rank*.095;
  ellipse(ctx,spot.x,y,r,ry,rank>=5?glow+'35':glow+'23',ink);
  ctx.lineWidth=1.5;
  ellipse(ctx,spot.x,y,r*.88,ry*.82,null,glow);
  if(rank>=4){
    const n=rank>=8?4:2;
    for(let i=0;i<n;i++){
      const a=(soft?-.4:elapsed*.76)+i*TWO_PI/n;
      const x=spot.x+Math.cos(a)*r, py=y+Math.sin(a)*ry;
      star(ctx,x,py,(main?4.2:3.3)+rank*.17,glow,ink,4);
    }
  }
  ctx.restore();
}

function allyGear(ctx,role,x,y,rank,i,ink,accent) {
  ctx.save();ctx.translate(x,y);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=2.3;
  if(role==='escort'){
    // Individual expedition hats: leaf, star, bow, and sun.
    box(ctx,-16,-58,32,10,5,accent,ink);
    if(i%4===0){
      polygon(ctx,[[-15,-56],[-16,-67],[-5,-66],[-6,-61],[-12,-54]],accent,ink);
      stroke(ctx,[[-14,-63],[-9,-57]],ink,1.4);
    } else if(i%4===1) star(ctx,-11,-60,9,accent,ink,5);
    else if(i%4===2) {
      polygon(ctx,[[-14,-62],[-22,-69],[-22,-54],[-14,-57],[-6,-53],[-6,-68]],accent,ink);
      ellipse(ctx,-14,-60,3,3,accent,ink);
    } else {
      star(ctx,-11,-61,10,accent,ink,8);
      ellipse(ctx,-11,-61,4,4,ink);
    }
    polygon(ctx,[[1,-18],[26,-22],[28,-7],[17,6],[7,-1]],accent,ink);
    star(ctx,16,-10,6,'#fff6d5',ink,4);
    if(rank>=7) box(ctx,4,-2,22,5,2,'#fff6da',ink);
  } else if(role==='defender'){
    // The stationary cats have little crenellated caps, a keep insignia and a banner.
    polygon(ctx,[[-18,-55],[-18,-68],[-11,-68],[-11,-62],[-4,-62],[-4,-70],[4,-70],[4,-62],[11,-62],[11,-68],[18,-68],[18,-55]],accent,ink);
    stroke(ctx,[[-14,-56],[14,-56]],ink,1.3);
    stroke(ctx,[[28,6],[28,-54]],ink,3);
    polygon(ctx,[[29,-54],[48,-50],[44,-41],[29,-43]],accent,ink);
    box(ctx,2,-17,20,20,5,accent,ink);
    box(ctx,8,-12,8,15,1,ink);
    box(ctx,7,-13,10,3,1,ink);
  } else {
    star(ctx,0,-62,8,accent,ink,4);
    if(role==='rally'){
      polygon(ctx,[[7,-15],[23,-18],[23,-4],[15,7],[7,2]],accent,ink);
      stroke(ctx,[[10,-7],[20,-7]],ink,1.7);
    }
  }
  ctx.restore();
}
export function renderer(canvas, invalidate, minimap) {
  const drawMap = mapDrawer(minimap);
  const ctx = canvas.getContext('2d', { alpha:false });
  const landscape = document.createElement('canvas');
  landscape.width = width;
  landscape.height = height;
  let painted = -1, view = VIEW, shown = null;
  let compactPixels = false, lastMapAt = -Infinity, uiScale = 1;
  const loadSprite = filename => {
    const image = new Image();
    image.addEventListener('load', invalidate, { once: true });
    image.src = new URL('./assets/' + filename, import.meta.url).href;
    return image;
  };
  const atlas = loadSprite('battle-atlas.webp');
  const keep = loadSprite('castle-v2.webp');
  const kingMoves=loadSprite('motion/hero.webp');
  const crewMoves=loadSprite('motion/ally.webp');
  const spellMoves=loadSprite('motion/magic.webp');
  const starMoves=loadSprite('motion/patrol-star.webp');
  const guestAtlas=loadSprite(GUEST_ATLAS);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const expand = getComputedStyle(canvas).getPropertyValue('--expand-camera').trim() === '1';
    const next = viewFor(w, h, expand);
    const pixels = backingFor(w, h, next, window.devicePixelRatio || 1, expand);
    const changed = canvas.width !== pixels.width || canvas.height !== pixels.height ||
      Math.abs(next.width - view.width) > .01 || Math.abs(next.height - view.height) > .01;
    if (canvas.width !== pixels.width) canvas.width = pixels.width;
    if (canvas.height !== pixels.height) canvas.height = pixels.height;
    view = next;
    uiScale = fitView(w,h,view).scale;
    compactPixels = expand;
    if (changed) lastMapAt = -Infinity;
    return changed;
  };
  function draw(run, effects, soft, moving = false) {
    if (!run) return;
    if (painted !== run.area) {
      const land = landscape.getContext('2d');
      paintStageScenery(land, run.area, width, height);
      defenseGround(land, run.area);
      painted = run.area;
    }
    const camera = cameraFor(run.player, view);
    shown = { view, camera };
    const { x: cx, y: cy } = camera;
    const logicalScale = canvas.width / view.width, sy = canvas.height / view.height;
    ctx.setTransform(logicalScale, 0, 0, sy, -cx * logicalScale, -cy * sy);
    ctx.drawImage(landscape, cx, cy, view.width, view.height, cx, cy, view.width, view.height);
    const { x: gx, y: gy } = FIELD.gate;
    const visible = (x, y, margin = 120) => x >= cx - margin && x <= cx + view.width + margin && y >= cy - margin && y <= cy + view.height + margin;
    const chests = fieldChests(run);
    if(customOutfits.includes(run.shopKit?.outfit))wardrobeArt(invalidate);
    const spritesReady = atlas.complete && atlas.naturalWidth > 0;
    const layers = [];
    for(const chest of chests) if(visible(chest.x,chest.y,68)) layers.push({
      y:chest.y+3,draw:()=>fieldChestArt(ctx,chest,!chest.opened&&Math.hypot(run.player.x-chest.x,run.player.y-chest.y)<=CHEST_REACH,run.elapsed,soft,run.waveTime),
    });
    if (visible(gx, gy, 185)) layers.push({ y: gy + 32, draw: () => {
      castleDetails(ctx,run,soft);
      if (keep.complete && keep.naturalWidth > 0) {
        const foot = gy + 42, h = 155, w = keep.naturalWidth * h / keep.naturalHeight;
        ellipse(ctx, gx, foot - 4, w * .48, 15, '#57413e4d');
        ctx.drawImage(keep, gx - w / 2, foot - h, w, h);
      } else {
        ctx.save();
        ctx.translate(gx - 177, gy + 42 - 630 * .59);
        ctx.scale(.59, .59);
        castle(ctx,run.area,effects.impact > 0);
        ctx.restore();
      }
      if (effects.impact > 0) {
        ctx.lineWidth = 5;
        ellipse(ctx, gx, gy, HOME_RADIUS, HOME_RADIUS, null, '#de6477');
      }
    } });
    for(const tap of effects.taps) if(visible(tap.x,tap.y,40)){
      const t=Math.max(0,1-tap.life/.50), r=soft?17:12+t*30;
      ctx.save();
      ctx.globalAlpha=Math.min(1,tap.life*3);
      ctx.lineWidth=3;
      ellipse(ctx,tap.x,tap.y,r,r*.61,tap.home?'#ffe69f8f':'#fdf4ff91','#754972');
      if(!soft) ellipse(ctx,tap.x,tap.y,r*1.2,r*.70,null,'#fff3b3');
      star(ctx,tap.x,tap.y-9,soft?7:10+t*3,tap.home?'#fff08e':'#fff1fc','#94637d',4);
      ctx.restore();
    }
    drawBurst(ctx, effects, soft);
    const pins = patrolPins(run).filter(v=>run.waveTime>=v.availableAt);
    const isOnscreen = pin => {
      const x=pin.x-cx, y=pin.y-43-cy;
      if (x<20 || x>view.width-20 || y<20 || y>view.height-20) return false;
      const right = (view.width-x)*uiScale, top = y*uiScale, bottom = (view.height-y)*uiScale;
      // On expanded layouts, replace a star covered by the map/controls
      // with its arrow instead of drawing an objective behind a button.
      return !compactPixels || !((right<145 && top<125) || (right<180 && bottom<142));
    };
    for(const pin of pins) if(isOnscreen(pin))
      patrolGlow(ctx,pin,run.elapsed,Boolean(run.patrolMask&pin.bit),soft,starMoves);
    let offscreenPull=0,styledPull=0;
    for (const drop of run.drops) {
      if (!drop.magnet && drop.age < (drop.landing || 0)) continue;
      if (visible(drop.x,drop.y,drop.magnet?-9:20)) {
        if(drop.magnet&&styledPull++<(soft?12:30)) magnetTrail(ctx,drop.x,drop.y,run.player.x,run.player.y,soft);
        coin(ctx,drop.x,drop.y,drop.value > 1 ? 13 : 10,soft ? 0 : run.elapsed);
      } else if(drop.magnet&&offscreenPull++<(soft?3:6)) {
        edgeMagnet(ctx,drop,run.player,{cx,cy,w:view.width,h:view.height},soft);
      }
    }
    let beadEdges=0,beadTrails=0;
    for (const bead of run.beads??[]) {
      const pull=bead.magnet&&!(bead.magDelay>0);
      if(visible(bead.x,bead.y,pull?-9:19)) {
        if(pull&&beadTrails++<(soft?10:26))magnetTrail(ctx,bead.x,bead.y,run.player.x,run.player.y,soft,false,true);
        const r=bead.value>=10?12:bead.value>=4?11:9.2;
        if(bead.pulled&&!soft)ellipse(ctx,bead.x,bead.y,15,13,'#b8f5ff5c');
        xpBead(ctx,bead.x,bead.y,r,run.elapsed,soft);
      } else if(pull&&beadEdges++<(soft?2:5)) {
        edgeMagnet(ctx,bead,run.player,{cx,cy,w:view.width,h:view.height},soft,true);
      }
    }
    for(const gem of run.gemDrops??[]) if(visible(gem.x,gem.y,30))fieldGem(ctx,gem.x,gem.y,16,run.elapsed,soft);
    for(const item of run.squeezeDrops??[]) if(visible(item.x,item.y,34))fieldSqueeze(ctx,item.x,item.y,17,run.elapsed,soft,item.age,item.value);
    const guests=effects.burstGuests;
    if(guests&&guests.run===run&&guests.wave===run.wave&&run.outcome==='play'){
      paintBurstGuestEffects(ctx,guests,run.elapsed,visible,soft,false);
      for(const member of guests.allies)if(visible(member.x,member.y,110))
        layers.push({y:member.y,draw:()=>paintBurstGuest(ctx,guestAtlas,member,guests,run.elapsed,soft)});
    }
    for(const enemy of run.enemies) if(enemy.aim) enemyAim(ctx,enemy,soft);
    for(const shot of effects.enemyShots??[]) if(visible(shot.x,shot.y,65)) enemyShotArt(ctx,shot,soft);
    for (const enemy of run.enemies) if (visible(enemy.x, enemy.y, enemy.type === 'boss' ? 190 : 105)) layers.push({
      y: enemy.y, draw: () => spriteEnemy(ctx,enemy,run.elapsed,soft,run.area),
    });
    for(const spot of watchPosts(run)) if(visible(spot.x,spot.y,88)){
      watchPostArt(ctx,spot,run.elapsed,soft);
      layers.push({y:spot.y,draw:()=>{
        const [ink,accent]=spot.pressure>.54?['#98495d','#f0a68e']:['#43665e','#a5e1bd'];
        if(spritesReady)blit(ctx,atlas,'friend',spot.x,spot.y,66);
        else cat(ctx,spot.x,spot.y,false,run.elapsed,false,0);
        allyGear(ctx,'defender',spot.x,spot.y,0,spot.side,ink,accent);
      }});
    }
    const rank=forgeRank(run,'friend');
    const addCrew = (role,count,spotAt) => {
      for(let i=0;i<count;i++){
        const spot=spotAt(i);
        if(!visible(spot.x,spot.y))continue;
        const colors=crewColors[role], [ink,accent]=colors[i%colors.length];
        layers.push({y:spot.y,draw:()=>{
          const trotting=role==='escort'&&!soft&&moving;
          const hop=trotting?-Math.abs(Math.sin(run.elapsed*17+i*.9))*4:0;
          levelHalo(ctx,spot,run.level,role,ink,accent,soft,run.elapsed+i*.43);
          const equipment=i===0&&role!=='fort'&&role!=='rally'?run.shopKit?.[role==='escort'?'companion':'defender']:null;
          const bodySize=role==='escort'?88:77;
          const motion=effects.crewCasts?.[role+'-'+i],age=motion?run.elapsed-motion.at:1;
          if(age<.37&&crewMoves.naturalWidth){
            ellipse(ctx,spot.x,spot.y+10,31,8,'#36283d40');
            drawMotionTile(ctx,crewMoves,2,motionFrame(age,.37,soft),spot.x,spot.y-bodySize*.4,bodySize*1.22,bodySize*1.22,motion.left);
            if(equipment) soldierArmor(ctx,spot.x+(motion.left?-1:1)*bodySize*.21,spot.y-bodySize*.26,equipment,bodySize/95);
          } else if(spritesReady&&equipment&&dressedSoldier(ctx,atlas,equipment,spot.x,spot.y,bodySize,hop)) {
            star(ctx,spot.x,spot.y-bodySize*.81,6,shopArt.get(equipment)?.color??accent,ink,4);
          } else {
            if(spritesReady)blit(ctx,atlas,'friend',spot.x,spot.y,bodySize,hop);
            else cat(ctx,spot.x,spot.y+hop,false,run.elapsed,false,0);
            allyGear(ctx,role,spot.x,spot.y+hop,rank,i,ink,accent);
          }
        }});
      }
    };
    addCrew('escort',escortCount(run),i=>escortSpot(run,i));
    addCrew('defender',chestGuardCount(run),i=>lootGuardSpot(i,run));
    addCrew('fort',fortGuardCount(run),i=>friendSpot(i,true,run));
    const p = run.player;
    const traveling = Math.hypot(p.tx - p.x, p.ty - p.y) > 3;
    if (traveling && !moving) {
      ctx.lineWidth = 2;
      ellipse(ctx, p.tx, p.ty, 15, 7, '#fff7da72', '#93669b');
    }
    moving ||= traveling;
    if(moving&&!soft){
      // A light, deterministic puff, away from the target so it never looks tappable.
      const theta=Math.atan2(p.ty-p.y,p.tx-p.x);
      for(let i=0;i<3;i++){
        const cycle=(run.elapsed*4+i/3)%1, d=20+cycle*36;
        ctx.save();ctx.globalAlpha=(1-cycle)*.44;
        ellipse(ctx,p.x-Math.cos(theta)*d,p.y-Math.sin(theta)*d+9,6+cycle*7,4+cycle*4,'#fff4d7');
        ctx.restore();
      }
    }

    layers.push({ y: p.y, draw: () => {
      levelHalo(ctx,p,run.level,'hero','#8a5735','#ffe190',soft,run.elapsed,run.blessing>0);
      if(run.heroBarrier>0){
        ctx.save();
        ctx.lineWidth=soft?2:4;
        ellipse(ctx,p.x,p.y-30,61,60,'#b3ede936','#82d7d8');
        if(!soft) ellipse(ctx,p.x,p.y-30,66,64,null,'#c9acf4');
        ctx.restore();
      }
      if(effects.heroHit>0){
        ctx.save();ctx.globalAlpha=Math.min(.9,effects.heroHit*4);
        ctx.lineWidth=4;
        ellipse(ctx,p.x,p.y+3,43,17,null,'#d26882');
        ctx.restore();
      }
      if(run.magicRush) rushAura(ctx,p,run.elapsed,soft);
      chestBuffArt(ctx,p,run.chestSpeedUntil>run.elapsed,run.chestXpUntil>run.elapsed,moving,run.elapsed,soft);
      if(!magicDry(run))drawOrbit(ctx,p,run.elapsed,run.techs?.orbit??0,Boolean(run.magicRush),soft);
      if (spritesReady) {
        const phase = !soft && moving ? Math.abs(Math.sin(run.elapsed * 18)) * -7 : 0;
        const cast=effects.cast, age=cast?run.elapsed-cast.at:1;
        if(age<.32&&kingMoves.naturalWidth&&(!run.shopKit?.outfit||run.shopKit.outfit==='classic')){
          ellipse(ctx,p.x,p.y+11,37,10,'#36283d40');
          drawMotionTile(ctx,kingMoves,2,motionFrame(age,.32,soft),p.x,p.y-59,137,137,cast.left);
          if(run.shopKit?.weapon&&run.shopKit.weapon!=='claw') weaponBadge(ctx,p.x+(cast.left?-1:1)*51,p.y-53,run.shopKit.weapon,1.23);
        } else {
          // Purchased outfits keep their color and accessories throughout the cast.
          const push=age<.32&&!soft?Math.sin(Math.PI*Math.min(1,age/.32))*(cast.left?-1:1)*7:0;
          dressedHero(ctx,atlas,p.x+push,p.y,112,phase-(push?Math.abs(push)*.40:0),run.shopKit?.outfit,run.shopKit?.weapon);
        }
      } else cat(ctx,p.x,p.y,true,run.elapsed,moving && !soft,run.power);
    } });
    for (const layer of layers.sort((a, b) => a.y - b.y)) layer.draw();
    if(guests&&guests.run===run&&guests.wave===run.wave&&run.outcome==='play')paintBurstGuestEffects(ctx,guests,run.elapsed,visible,soft,true);
    for(const shot of effects.beams) if(visible(shot.x,shot.y,170)||visible(shot.tx,shot.ty,170)) drawShot(ctx,shot,soft,run.shopKit?.weapon);
    let recentArrival=-1,recentBead=-1;
    for (const part of effects.coins) {
      flight(ctx, part, p, soft);
      if(part.style==='magnet') recentArrival=Math.max(recentArrival,part.life/(part.duration||.29));
      if(part.style==='magnet-bead'||(part.style==='bead'&&part.magnet))recentBead=Math.max(recentBead,part.life/(part.duration||.29));
    }
    // Several coins may land in the same tick. Render one shared yellow arrival pulse.
    if(recentArrival>=0)magnetAura(ctx,p.x,p.y-10,1-recentArrival,soft,true);
    if(recentBead>=0)magnetAura(ctx,p.x,p.y-23,1-recentBead,soft,true,120,true);
    drawBattleMoments(ctx,effects,soft,visible);
    let motionBudget=soft?4:9;
    for(const spark of [...effects.sparks].reverse())if(visible(spark.x,spark.y,106)){
      drawLocalHit(ctx,spark,soft);
      const row=spellRow(spark.style);
      if(row===undefined||motionBudget<=0||!spellMoves.naturalWidth)continue;
      motionBudget--;
      const power=spark.power??0, age=spark.span-spark.life;
      const size=(spark.big?150:102)*(1+power*.62)*(soft?.76:1);
      const frame=soft?1:motionFrame(age,spark.span);
      const fade=Math.min(1,spark.life/(soft?.16:.12));
      ctx.save();
      ctx.globalAlpha=fade*(soft?.50:.71+power*.18);
      drawMotionTile(ctx,spellMoves,4,row*4+frame,spark.x,spark.y,size,size);
      // At higher strength an outer afterimage lingers over the transparent gaps.
      if(!soft&&power>=.46&&frame>=2){
        ctx.globalAlpha=fade*power*.22;
        drawMotionTile(ctx,spellMoves,4,row*4+3,spark.x,spark.y,size*1.42,size*1.42);
      }
      ctx.restore();
    }
    if(effects.impact>0&&visible(gx,gy,180)){
      const t=Math.max(0,1-effects.impact/.27);
      ctx.save();ctx.globalAlpha=Math.min(.78,effects.impact*3.5);
      ctx.lineWidth=soft?3:6;
      ellipse(ctx,gx,gy,HOME_RADIUS+(soft?0:t*35),HOME_RADIUS+(soft?0:t*35),null,'#d95772');
      if(!soft)for(let i=0;i<6;i++){
        const a=i*TWO_PI/6+t*.26,d=125+t*48;
        star(ctx,gx+Math.cos(a)*d,gy+Math.sin(a)*d,7-t*3,'#ffd5d5','#a5496b',4);
      }
      ctx.restore();
    }

    if(visible(gx,gy-132,18))castleHealthBar(ctx,gx,gy-132,run,effects.impact>0);
    if (!compactPixels || run.elapsed < lastMapAt || run.elapsed - lastMapAt >= 1/15) {
      drawMap(run, cx, cy, view, soft, chests, run.elapsed < (effects.castleAlertUntil ?? 0));
      lastMapAt = run.elapsed;
    }
    for(const pin of pins) if (!(run.patrolMask&pin.bit) && !isOnscreen(pin))
      patrolPointer(ctx,pin,{cx,cy,w:view.width,h:view.height,scale:uiScale},run.elapsed,soft);
    let nearestChest, chestDist=Infinity;
    for(const chest of chests){
      if(chest.opened||isOnscreen({x:chest.x,y:chest.y+23})) continue;
      const dist=Math.hypot(chest.x-p.x,chest.y-p.y)+(chest.left<3?240:0);
      if(dist<chestDist){ nearestChest=chest;chestDist=dist; }
    }
    if(nearestChest) chestPointer(ctx,nearestChest,{cx,cy,w:view.width,h:view.height,scale:uiScale});
    for (const label of effects.labels) {
      ctx.save();
      ctx.font = '900 25px system-ui';
      ctx.textAlign = 'center';
      ctx.globalAlpha = Math.min(1, label.life * 4);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#4d3154';
      ctx.fillStyle = '#ffedaa';
      const y = label.y - 27 - (soft ? 0 : Math.max(0, 1 - label.life) * 40);
      ctx.strokeText(label.text, label.x, y);
      ctx.fillText(label.text, label.x, y);
      ctx.restore();
    }
    for (const spark of effects.motes) {
      const age = .50 - spark.life, n = soft ? 3 : spark.jumbo ? 12 : 7;
      ctx.save();
      ctx.globalAlpha = Math.min(1, spark.life * 3);
      for (let i = 0; i < n; i++) {
        const a = i * TWO_PI / n, d = 9 + age * (spark.jumbo ? 120 : 75);
        star(ctx,spark.x + Math.cos(a) * d,spark.y + Math.sin(a) * d,soft ? 3 : 4.5,spark.color,null,4);
      }
      ctx.restore();
    }
  }
  return { draw, resize, projection: () => shown };
}

function cookie(ctx, style, shade) {
  const fill = tone(ctx, cream, shade, -31, 26);
  if (style === 0) box(ctx,-26,-25,52,49,12,fill,plum);
  if (style === 1) {
    ctx.beginPath();
    ctx.moveTo(-27,-9);
    ctx.bezierCurveTo(-28,-42,27,-42,27,-9);
    ctx.bezierCurveTo(23,9,8,30,0,29);
    ctx.bezierCurveTo(-10,29,-22,13,-27,-9);
    finish(ctx,fill,plum);
    polygon(ctx,[[-15,-22],[0,-36],[15,-22],[0,-17]],'#a2c189',plum);
  }
  if (style === 2) {
    polygon(ctx,[[-27,-2],[-31,-28],[-8,-19],[8,-19],[31,-28],[27,-2]],fill,plum);
    ellipse(ctx,0,2,30,23,fill,plum);
  }
  if (style === 3) {
    ellipse(ctx,0,0,31,26,fill,plum);
    ellipse(ctx,0,0,9,8,cream,plum);
    for (let i = 0; i < 5; i++) {
      const a = -i * Math.PI / 5;
      ellipse(ctx,Math.cos(a) * 21,Math.sin(a) * 16,2.5,1.8,colors[i]);
    }
  }
  if (style === 4) {
    for (let i = 0; i < 4; i++) ellipse(ctx,(i - 1.5) * 15,-15 - (i === 1 || i === 2 ? 8 : 0),8,10,fill,plum);
    ellipse(ctx,0,11,26,18,fill,plum);
  }
  if (style === 5) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0,15,27 - i * 7,38 - i * 9,0,Math.PI,TWO_PI);
      ctx.lineWidth = 6;
      finish(ctx,null,colors[(i + 1) % colors.length]);
    }
    ellipse(ctx,-24,15,12,8,cream,plum);
    ellipse(ctx,24,15,12,8,cream,plum);
  }
}
function storyToy(ctx, area, second, fill, shade) {
  ctx.lineWidth = 2.15;
  if (area === 0 && !second || area === 3 && !second) {
    for (let i = 0; i < 7; i++) {
      const a = i * TWO_PI / 7;
      ellipse(ctx, Math.cos(a) * 21, Math.sin(a) * 20, 12, 11, i % 2 ? fill : shade, plum);
    }
    ellipse(ctx, 0, 0, 15, 14, cream, plum);
    face(ctx, 6, 0, true);
  } else if (area === 0 || area === 1 && !second) {
    box(ctx, -20, -23, 40, 50, 12, fill, plum);
    box(ctx, -17, -30, 34, 12, 5, area === 0 ? '#cb7593' : '#daa16a', plum);
    box(ctx, -17, -4, 34, 19, 7, cream);
    face(ctx, 7, 3, true);
  } else if (area === 1 || area === 3) {
    ellipse(ctx, 0, 11, area === 1 ? 28 : 13, 19, cream, plum);
    ellipse(ctx, 0, -7, 29, 16, area === 1 ? '#df9c65' : '#ad8acd', plum);
    for (const x of [-13, 0, 13]) ellipse(ctx, x, -10 + x * x / 90, 3, 3, '#fff0d0');
    face(ctx, 6, 11, true);
  } else if (area === 2 && !second) {
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(14, -21, 33, -5, 28, 13);
    ctx.bezierCurveTo(24, 35, -22, 35, -28, 13);
    ctx.bezierCurveTo(-33, -5, -14, -21, 0, -34);
    finish(ctx, fill, plum);
    ellipse(ctx, -8, -10, 9, 3, '#ffffff83');
    face(ctx, 8, 6, true);
  } else if (area === 2) {
    polygon(ctx, [[-25,-11],[25,-11],[17,29],[-17,29]], '#87cacc', plum);
    ellipse(ctx, 0, -16, 22, 13, cream, plum);
    stroke(ctx, [[12,-22],[20,-34],[27,-34]], '#df7aa5', 3);
    face(ctx, 8, 5, true);
  } else if (area === 4 && !second) {
    ellipse(ctx, -11, 1, 18, 23, fill, plum);
    ellipse(ctx, 10, 0, 19, 24, fill, plum);
    polygon(ctx, [[-4,-19],[9,-32],[23,-29],[18,-20]], '#83b783', plum);
    face(ctx, 8, 6, true);
  } else if (area === 4) {
    stroke(ctx, [[0,30],[0,10]], '#bc825d', 5);
    for (const [x, y] of [[-16,-3],[14,-2],[0,-16],[0,4]]) ellipse(ctx, x, y, 16, 15, fill, plum);
    face(ctx, 8, 3, true);
  } else if (!second) {
    ctx.beginPath();
    ctx.moveTo(9,-27);
    ctx.bezierCurveTo(-26,-39,-39,6,-19,22);
    ctx.bezierCurveTo(-7,36,16,28,25,10);
    ctx.bezierCurveTo(-3,24,-17,-4,9,-27);
    finish(ctx, '#f2c773', plum);
    ellipse(ctx, -16, 9, 3, 3, '#e5a96b');
    ellipse(ctx, -15, 0, 2, 2, '#e5a96b');
  } else {
    star(ctx, 0, 1, 35, tone(ctx, cream, '#e9b85b'), plum);
    ellipse(ctx, -8, -5, 7, 2.8, '#fff8df');
    face(ctx, 8, 3, true);
  }
}

export function drawToy(canvas, item) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 108,canvas.height / 92);
  ctx.translate(54,47);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.2;
  const shade = colors[item.area];
  const kind = item.id % 3;
  ellipse(ctx,0,31,31,6,'#64406530');
  if (item.id < 18 && kind === 0) {
    cookie(ctx,item.area,shade);
    if (item.area < 3) face(ctx,8,4,true);
  } else if (item.id >= 18 && kind === 0) {
    box(ctx,-12,-25,32,38,9,tone(ctx,cream,shade),plum);
    box(ctx,-28,3,49,24,12,tone(ctx,cream,shade),plum);
    stroke(ctx,[[-10,-16],[18,-16]],'#fff3d5',3);
    face(ctx,8,11,true);
  } else if (item.id >= 18 && kind === 2) {
    box(ctx,-32,0,64,26,7,tone(ctx,cream,shade),plum);
    box(ctx,-34,-17,68,23,9,tone(ctx,'#fff0c6',shade),plum);
    box(ctx,-7,0,14,15,4,'#f4cd74',plum);
    star(ctx,0,-12,7,cream,plum,4);
  } else if (item.id >= 18) {
    cat(ctx,0,11,false,0,false,0);
    star(ctx,27,-22,8,shade,plum,4);
  } else {
    storyToy(ctx, item.area, kind === 2, tone(ctx, cream, shade, -32, 27), shade);
  }
  ctx.restore();
}
