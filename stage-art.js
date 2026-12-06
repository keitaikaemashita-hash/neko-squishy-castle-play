// Hand-drawn, deterministic world scenery. Low contrast decoration keeps combat
// silhouettes readable; landmarks and enemy motifs tell the six areas apart.
const TAU = 2*Math.PI;
export const stagePalettes = [
  { paper:'#d8dfa9', ground:'#a6c38a', shade:'#71966e', tint:'#e1ecc0', ink:'#793b56', light:'#ffc1cd', dark:'#d25777', trim:'#79ad75', bright:'#fff0c7' },
  { paper:'#f0db9e', ground:'#d6b66f', shade:'#b5945b', tint:'#fff0ba', ink:'#774c37', light:'#ffe283', dark:'#d38d40', trim:'#efaa50', bright:'#fff0ad' },
  { paper:'#c0e4e0', ground:'#89bdc2', shade:'#5e9fad', tint:'#d4f2e8', ink:'#315b74', light:'#c3f9f2', dark:'#479dbf', trim:'#70a5da', bright:'#e0fbff' },
  { paper:'#c8d4bd', ground:'#91ae9e', shade:'#698f86', tint:'#e4e7c8', ink:'#594573', light:'#e5c7f7', dark:'#9c78c0', trim:'#b075b4', bright:'#f9e2ff' },
  { paper:'#fae0dc', ground:'#dcb8cd', shade:'#bf9abd', tint:'#fff0e4', ink:'#84516d', light:'#ffd0ad', dark:'#e488ae', trim:'#a987c0', bright:'#fff1df' },
  { paper:'#c0c3e5', ground:'#898fbd', shade:'#6e77a7', tint:'#dce1ff', ink:'#464675', light:'#d4caff', dark:'#736ba9', trim:'#9ea2dc', bright:'#fff1b4' },
];
const palette = area => stagePalettes[area] ?? stagePalettes[0];
const noise = (n,k=0) => ((Math.sin((n+7)*117.348+k*67.93)*40943.436)%1+1)%1;
function oval(c,x,y,rx,ry,fill,edge,size=2) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
  if(fill){c.fillStyle=fill;c.fill();}
  if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke();}
}
function path(c,d,fill,edge,size=2) {
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke(p);}
}
function star(c,x,y,r,fill,edge) {
  const points=Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4-Math.PI/2,s=i%2?r*.33:r;
    return (i?'L':'M')+(x+Math.cos(a)*s)+' '+(y+Math.sin(a)*s);
  });
  path(c,points.join(' ')+'Z',fill,edge,1.1);
}
const shade = ['#4a6a5352','#8b64264d','#33667a50','#3c645c54','#926d8b38','#484d8050'];

function sprig(c,x,y,s,area) {
  const p=palette(area);
  c.save();c.translate(x,y);c.scale(s,s);
  if(area===0){
    path(c,'M0 5Q-3-9-12-15M0 5Q4-10 12-12M0 5Q1-6 0-10',null,p.shade,2.7);
    oval(c,-12,-14,4.3,3.9,'#e87d8f');oval(c,12,-12,3.7,4.2,'#fdeac5');
  }else if(area===1){
    path(c,'M1 6Q0-4-2-18M1 1Q6-9 13-12M0-2Q-6-9-12-9',null,p.shade,2.7);
    for(let i=0;i<3;i++)oval(c,-2+i*.9,-17+i*4,3.5,4.5,i%2?'#fff1bf':'#e2af52');
  }else if(area===2){
    path(c,'M0 4Q-4-5-10-12M1 5Q1-9 6-16M7 7Q9-1 15-5',null,p.shade,2.8);
    oval(c,-10,-13,2,4,'#e8f6d4');oval(c,6,-17,2,3,'#d9fcf0');
  }else if(area===3){
    path(c,'M-3 3Q2-7 2-20M-3 3Q2-1 10-7',null,p.shade,2.8);
    for(let i=0;i<4;i++)oval(c,2+(i%2?-1:1)*(i+2),-19+i*3.3,3.7,3.3,i%2?'#aa86c5':'#d5b4e5');
  }else if(area===4){
    path(c,'M-10-4Q-16-12-7-14Q2-13-1-5Q7-11 11-6Q13 1 2 2Q-7 4-10-4Z','#f7dfde');
    star(c,10,-11,4,'#fff1d5');
  }else{
    oval(c,-1,3,12,4,'#767fa65e');path(c,'M-6 2L-3-8 4-13 9-4 8 2Z','#adb8e0','#828bb3');
    star(c,10,-11,3.5,'#fff2c7');
  }
  c.restore();
}
function landmark(c,area,x,y,s,variant) {
  const p=palette(area);
  c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round';
  if(area!==2&&area!==4)oval(c,0,10,44,13,shade[area]);
  if(area===0){
    // Low strawberry hedges and blossoms, seen from above.
    for(let i=0;i<6;i++)oval(c,(i-2.5)*13,-5-Math.sin(i*2.6)*10,14,14,i%2?'#80ab78':'#8ab481');
    for(const [a,b,k] of [[-23,-5,.8],[2,0,1],[22,-9,.72]]) {
      c.save();c.translate(a,b);c.scale(k,k);
      path(c,'M-11-7C-20-26 19-26 13-7Q6 18 1 18Q-5 18-11-7Z','#e47d90','#a66371');
      path(c,'M-12-16L-7-23-1-17 6-23 10-15 3-8-2-13-9-10Z','#9bcc82');
      for(const [x,y] of [[-6,-4],[4,-6],[1,3],[-3,8]])oval(c,x,y,1.3,2,'#ffe5b5');
      c.restore();
    }
    if(variant%2)sprig(c,-21,14,.9,0);
  }else if(area===1){
    // Ochre contour banks, combs and wheat forms.
    for(let i=0;i<3;i++){
      const x=(i-1)*26, y=i%2?-16:-2;
      path(c,`M${x-13} ${y-8}l13-8 13 8v15l-13 8-13-8Z`,'#edc56a','#b98f4c',2.5);
      path(c,`M${x-7} ${y-4}l7-4 7 4v7l-7 4-7-4Z`,'#d9954c');
    }
    for(let i=0;i<4;i++)sprig(c,-34+i*20,21,1.12,1);
  }else if(area===2){
    // Soda-colored pools; no collision or hidden shoreline restrictions.
    oval(c,0,0,65,38,'#91c5bd','#bce3cd',4);
    oval(c,0,0,56,29,'#70b8c5','#d8f4e7',2.4);
    path(c,'M-45 0Q-31-12-11-9M-18 14Q3 20 30 12M14-12Q33-14 44-4',null,'#ccf4ea',2.2);
    for(const [x,y,r] of [[-33,2,8],[-10,-2,5],[24,6,7],[35,-6,4]])oval(c,x,y,r,r*.75,null,'#def4eb',1.65);
    for (const [x,y] of [[-39,19],[37,19],[-24,-19]])sprig(c,x,y,.72,2);
    oval(c,27,-5,10,6,'#9cce8d');oval(c,23,-7,3,3,'#e8cfe5');
  }else if(area===3){
    // Soft ferns and purple mushroom canopies.
    for(const [x,y,k] of [[-25,-1,1],[7,-10,1.2],[30,5,.65]]){
      c.save();c.translate(x,y);c.scale(k,k);
      path(c,'M-8-5Q-10 15-4 17Q9 18 8 9L7-5Z','#e2d7b9','#837f83');
      path(c,'M-22-6C-23-32 19-34 23-6Q18 5 1 1Q-16 5-22-6Z','#b396c2','#877aa1');
      oval(c,-6,-16,5,3,'#e0d0e8');oval(c,10,-20,3,2,'#e9d7e7');
      c.restore();
    }
    sprig(c,39,20,1.1,3);sprig(c,-35,22,.9,3);
  }else if(area===4){
    // Pink cloud islands, ribbon edges and peach drops.
    for(const [x,y,w,h] of [[0,13,57,19],[-33,1,23,19],[-10,-14,31,27],[22,-9,30,28],[42,5,25,19]])oval(c,x,y,w,h,'#f8e3e9');
    path(c,'M-49 12Q-21 28 17 24Q37 23 53 12M-27 28Q-2 39 31 32',null,'#efc6d7',2.7);
    if(variant%2){
      path(c,'M-7-3C-25-18-6-30 2-22C13-29 25-15 11-4L2 3Z','#efad9f','#d59692');
      path(c,'M0-24Q5-35 15-30Q9-22 0-24Z','#a6be8c');
    }
  }else{
    // Moon-paving, crystal clusters and a carved crescent stone.
    for(const [x,y,s] of [[-29,0,7],[27,6,8],[16,-9,12],[-40,10,6]]) {
      path(c,`M${x-s} ${y+7}l2 ${-s-8} 8 ${-s*.5} 7 ${s+9}-7 7Z`,'#adb6da','#68739c',2.3);
      path(c,`M${x+3} ${y-s-6}l2 ${s+15}`,null,'#d4e0f3',1.5);
    }
    path(c,'M6-35C-26-28-24 9 5 11Q15 9 20-1C-2 8-13-13 6-35Z','#eae3bb','#9898a8',2);
    star(c,-31,-30,7,'#f2e4a9');star(c,33,-24,5,'#d9deff');
  }
  c.restore();
}

export function paintStageScenery(c, area, width, height) {
  const p=palette(area);
  c.save();c.lineCap='round';c.lineJoin='round';
  const field=c.createLinearGradient(0,0,width*.8,height);
  field.addColorStop(0,p.paper);field.addColorStop(.58,p.ground);field.addColorStop(1,p.shade);
  c.fillStyle=field;c.fillRect(0,0,width,height);
  const ramp=c.createRadialGradient(width*.5,height*.5,120,width*.5,height*.5,width*.64);
  ramp.addColorStop(0,p.tint+'af');ramp.addColorStop(.65,p.ground+'00');ramp.addColorStop(1,p.shade+'8a');
  c.fillStyle=ramp;c.fillRect(0,0,width,height);
  // Broad banks/puffs add readable structure under the repeated little details.
  // Distinct painted shapes, rather than recoloring a single terrain texture.
  for (let i=0;i<11;i++){
    const x=noise(i,90+area)*width,y=noise(i,93+area)*height;
    const r=110+noise(i,97)*190, edge=p.shade+'44';
    if(area===0) {
      for(const [dx,dy,k] of [[-.52,.10,.58],[.45,-.08,.68],[0,0,.87]])
        oval(c,x+r*dx,y+r*dy,r*k,r*k*.44,p.tint+'37');
    } else if(area===1) {
      for(let band=0;band<4;band++){
        const v=y+band*18, rr=r-band*12;
        path(c,`M${x-rr} ${v+15}q${rr} ${-rr*.51} ${rr*2} ${-24+band*3}`,null,band%2?p.tint+'6b':edge,4);
      }
    } else if(area===2) {
      oval(c,x,y,r,r*.51,p.shade+'2e');
      path(c,`M${x-r*.78} ${y}q${r*.8} ${-r*.42} ${r*.9} ${-r*.06}t${r*.6} ${r*.13}`,null,p.tint+'74',4);
    } else if(area===3) {
      for(let leaf=0;leaf<5;leaf++)oval(c,x+(leaf%3-1)*r*.37,y-Math.sin(leaf*2)*r*.24,r*.53,r*.28,leaf%2?p.shade+'26':p.tint+'28');
    } else if(area===4) {
      for(const [dx,dy,k] of [[-.60,.10,.42],[.52,-.08,.44],[-.25,0,.57],[.18,-.16,.63]])
        oval(c,x+r*dx,y+r*dy,r*k,r*k*.54,p.tint+'42');
    } else {
      oval(c,x,y,r*.67,r*.29,p.shade+'31',p.tint+'3c',3);
      oval(c,x+10,y-3,r*.53,r*.23,null,p.shade+'61',2.4);
    }
  }
  c.globalAlpha=.48;
  // Terrain contour strokes characterize each place, far below battle contrast.
  for(let i=0;i<75;i++){
    const x=noise(i,area+1)*width,y=noise(i,area+11)*height;
    const w=28+noise(i,area+19)*150, h=8+noise(i,area+27)*22;
    if(area===1||area===2||area===4){
      path(c,`M${x-w} ${y}q${w*.8} ${-h} ${w} 0t${w} 0`,null,p.tint+'83',area===2?2:4);
    } else {
      oval(c,x,y,w,h,p.tint+'38');
      if(area===5)star(c,x+w*.25,y+h*1.1,3+noise(i,9)*6,p.bright+'96');
    }
  }
  c.globalAlpha=.63;
  for(let i=0;i<340;i++){
    const x=noise(i,4+area)*width,y=noise(i,59+area)*height;
    if(i%6===0)sprig(c,x,y,.37+noise(i,21)*.49,area);
    else oval(c,x,y,2+noise(i,9)*4,.8+noise(i,13)*1.35,i%2?p.shade+'7c':p.tint+'99');
  }
  c.globalAlpha=1;
  for(let i=0;i<24;i++){
    const col=i%5,row=Math.floor(i/5);
    const x=(col+.25+noise(i,10+area)*.45)*width/5,y=(row+.25+noise(i,20+area)*.48)*height/5;
    // Four travel lanes remain mostly free of large scenery.
    if(Math.abs(x-width*.5)<135||Math.abs(y-height*.5)<130)continue;
    landmark(c,area,x,y,.55+noise(i,32+area)*.65,i);
  }
  for (const [mx,my,s,k] of [[.34,.34,1.22,1],[.65,.33,1.15,2],[.35,.65,1.13,3],[.66,.65,1.31,4]]) {
    landmark(c,area,width*mx,height*my,s,k);
  }
  c.restore();
}

function insignia(c,area,x,y,s) {
  const p=palette(area);
  c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineCap='round';
  if(area===0){
    path(c,'M-10-6C-15-16 15-18 11-6Q7 8 0 12Q-7 8-10-6Z','#ee7589',p.ink,2);
    path(c,'M-10-11l5-6 5 4 4-6 6 7-6 3-4-2-5 3Z','#9bce82',p.ink,1.5);
    for(const [x,y] of [[-5,-5],[4,-5],[0,3]])oval(c,x,y,1,1.6,'#ffe5a9');
  }else if(area===1){
    path(c,'M-11-6L0-13 11-6V6L0 13-11 6Z','#ffd978',p.ink,2.4);
    path(c,'M-5-3L0-6 5-3V3L0 7-5 3Z','#d88c43',p.ink,1.3);
    path(c,'M-6-6l5-3',null,'#fff4b6',1.7);
  }else if(area===2){
    oval(c,-2,1,9,9,'#a8eeed',p.ink);oval(c,6,-7,5.5,5.5,'#b5ecff',p.ink,1.8);
    oval(c,-5,-3,3,2,'#fff');oval(c,5,-9,2,1,'#fff');
  }else if(area===3){
    for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,Math.sin(a)*6,Math.cos(a)*6,5.4,5.4,'#c698e5',p.ink,1.3);}
    oval(c,0,0,4,4,'#ffe2a0',p.ink,1.1);
  }else if(area===4){
    path(c,'M0-11C-14-18-19 3-4 11L1 14 6 9C19 3 16-15 0-11Z','#ffc0a8',p.ink,2.2);
    path(c,'M0-11Q6-20 14-15Q7-10 0-11Z','#aada99',p.ink,1.6);
    path(c,'M-2-9Q-8-2-5 5',null,'#ffe5cc',2);
  }else{
    path(c,'M3-14C-15-13-16 8-1 12Q8 14 13 5C-0 10-8-7 3-14Z','#fff1b3',p.ink,2.1);
    star(c,10,-8,5,'#fef0bf',p.ink);
  }
  c.restore();
}

// 6 worlds × 7 roles × 2 hit states; stamp reusable sprites instead of
// rebuilding many gradients and Béziers every frame during four-way rushes.
const enemyTiles=new Map();
function enemyTile(area,type,flash) {
  const key=area+'-'+type+'-'+Number(flash);
  if(enemyTiles.has(key))return enemyTiles.get(key);
  const tile=document.createElement('canvas');tile.width=144;tile.height=144;
  const c=tile.getContext('2d');
  c.setTransform(1.65,0,0,1.65,72,76);
  const p=palette(area), boss=type==='boss', armor=type==='guard'||type==='tin', caster=type==='caster';
  const quick=type==='dash'||type==='mini', tin=type==='tin';
  const ink=tin?'#405574':p.ink, light=tin?'#e0f0fd':p.light, dark=tin?'#809db9':p.dark;
  c.lineJoin='round';c.lineCap='round';
  const gel=c.createLinearGradient(0,-23,0,19);
  gel.addColorStop(0,flash?'#ffbeb2':light);gel.addColorStop(.32,flash?'#f37577':light);gel.addColorStop(1,flash?'#cf5267':dark);
  if(quick){
    path(c,'M-18-4L-30-6M-19 3L-33 5M-18 9L-25 11',null,'#fff3d9',2.2);
  }
  const body=boss?'M-24 11C-30 2-24-12-17-15C-12-28 11-28 18-15C25-11 31 2 25 11Q19 19 12 16Q3 21-4 16Q-18 21-24 11Z'
    :armor?'M-25 12Q-29-6-17-17L-7-23 7-23 17-17Q28-6 25 12L19 17 8 17 4 15-8 18-19 17Z'
    :caster?'M-23 13Q-24 5-17-10Q-9-25 0-24Q9-25 17-10Q25 4 23 13Q15 19 0 17Q-16 19-23 13Z'
    :quick?'M-23 10Q-25 2-15-8Q0-25 16-11Q30-1 24 11Q21 19 9 16L-11 17Q-20 18-23 10Z'
    :'M-23 11C-25 0-19-16-7-21Q7-27 16-15Q26-5 25 9Q26 18 11 16Q3 19-2 16Q-18 21-23 11Z';
  path(c,body,gel,ink,boss?2.2:2.65);
  if(armor){
    path(c,'M-24-2L-18-16-8-23H8L18-16 25-1 14-8 7-8 0-6-8-8-15-8Z',flash?'#f28d88':p.trim,ink,2);
    for(const x of [-16,16])oval(c,x,-12,2,2,p.bright,ink,1);
  }else if(caster){
    path(c,'M-25-7L-13-14-7-24Q-2-30 3-26L10-19 15-13 23-8Q7-11 0-6Q-10-12-25-7Z',flash?'#ec8d98':dark,ink,2);
    path(c,'M17 12Q20 6 22-10',null,ink,3);star(c,22,-12,7,p.bright,ink);
  }else if(boss){
    path(c,'M-16-18l-3-16 11 7 8-12 7 12 12-7-4 15Z',p.bright,ink,2.1);
    for(const [x,y,s] of [[-18,7,5],[18,7,5],[0,-28,4]])star(c,x,y,s,p.bright,ink);
  }else{
    oval(c,-9,-13,6.5,3.2,'#fffff483');
    if(type==='twin'){oval(c,-18,8,4,4,p.trim,ink,1.6);oval(c,18,8,4,4,p.trim,ink,1.6);}
    if(!quick)oval(c,2,-17,2,1.5,'#fffff4a4');
  }
  const eyes=quick?8:boss?9:7, oy=armor?1:caster?1:-1;
  for(const side of [-1,1]){
    oval(c,side*eyes,oy,2.6,3.9,ink);
    oval(c,side*eyes-.5,oy-1.2,.8,1.2,'#fffcf2');
    oval(c,side*(eyes+5),oy+5,3.1,1.8,'#ff95a799');
  }
  path(c,boss?'M-4 4Q0 12 4 4':'M-3 4Q0 8 3 4',null,ink,1.7);
  if(tin){
    path(c,'M-10-20h20v-11h-20Z','#d7eff9',ink,1.5);
    path(c,'M-6-22l3-6m2 6l3-6m2 6l3-6',null,ink,1.3);
  }else if(!quick)insignia(c,area,boss?0:armor?0:caster?-9:6,boss?-28:armor?-18:caster?-14:-14,boss?.47:armor?.5:caster?.43:.5);
  else insignia(c,area,13,-12,.50);
  enemyTiles.set(key,tile);
  return tile;
}

export function paintStageEnemy(c, e, time, soft, area) {
  const {x,y,type,radius:r}=e, boss=type==='boss', quick=type==='dash'||type==='mini';
  const beat=time*(quick?14:boss?5.4:7.8)+e.id*.79;
  const hop=soft?0:-Math.pow(Math.max(0,Math.cos(beat)),1.5)*(quick?7:4);
  const squish=soft?0:Math.sin(beat)*.076+Math.min(.12,(e.hit||0)*.46);
  const flash=e.hit>.127 || (!soft&&e.hit>.032&&e.hit<.082);
  oval(c,x,y+r*.35,r*1.06,r*.27,'#41344949');
  const sx=r/24*(1+squish)/1.65,sy=r/24*(1-squish)/1.65;
  c.drawImage(enemyTile(area,type,flash),x-72*sx,y+hop-76*sy,144*sx,144*sy);
}
