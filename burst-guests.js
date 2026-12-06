// Temporary guests live only in the battle effects object, never in a save.
export const GUEST_SECONDS = 10;
export const GUESTS = [
  {id:'zorori',name:'ゾロリ',speed:252,range:237,cycle:1.13,wind:.21,strike:.27,damage:8.2,color:'#ffe174',dark:'#6b447e',height:119},
  {id:'ishishi',name:'イシシ',speed:320,range:73,cycle:1.24,wind:.16,strike:.27,damage:9.8,color:'#ffac5f',dark:'#a14848',height:91},
  {id:'noshishi',name:'ノシシ',speed:242,range:95,cycle:1.58,wind:.29,strike:.34,damage:7.1,color:'#9ff7cb',dark:'#3d6a5f',height:91},
];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const TAU=Math.PI*2;

export function callBurstGuests(run,fx,field){
  const {x,y}=run.player;
  fx.burstGuests={
    at:run.elapsed, until:run.elapsed+GUEST_SECONDS,wave:run.wave,run,x,y,calledFromCastle:Math.hypot(x-field.gate.x,y-field.gate.y)<=150,
    allies:GUESTS.map((g,i)=>{
      const a=i*TAU/3-Math.PI/2;
      return {index:i,x:clamp(x+Math.cos(a)*107,34,field.width-34),
        y:clamp(y+Math.sin(a)*87,40,field.height-34),angle:a,face:Math.cos(a)<0?-1:1,
        appears:run.elapsed+i*.09,next:run.elapsed+.48+i*.15,lock:null,pace:0,trail:0,hits:0};
    }),
    visuals:[],
  };
  return fx.burstGuests;
}

export function tickBurstGuests(run,fx,dt,field,impact,launch){
  const group=fx.burstGuests;
  if(!group)return;
  if(group.run!==run||group.wave!==run.wave||run.elapsed>=group.until||run.outcome!=='play'){
    fx.burstGuests=null;return;
  }
  const now=run.elapsed, age=now-group.at;
  group.visuals=group.visuals.filter(v=>now<v.until);
  const limit=pt=>({x:clamp(pt.x,34,field.width-34),y:clamp(pt.y,40,field.height-34)});
  const byId=id=>run.enemies.find(e=>e.id===id&&e.hp>0);
  const able=(g,e)=>e&&e.hp>0&&(g.id==='ishishi'||e.type!=='tin')&&!(group.calledFromCastle&&(e.type==='caster'||e.ranged)&&d(field.gate,e)>300);
  const mark=(kind,g,a,e,seconds)=>group.visuals.push({kind,color:g.color,x:a.x,y:a.y,
    tx:e?.x,ty:e?.y,start:now,until:now+seconds,face:a.face});
  for(const a of group.allies){
    if(now<a.appears)continue;
    const g=GUESTS[a.index];
    if(a.attack&&now>=a.attack.at+g.wind&&!a.attack.landed){
      a.attack.landed=true;
      const e=byId(a.attack.target);
      const power=g.damage*.72*(1+Math.min(.40,(run.level-1)*.035));
      if(able(g,e)&&d(a,e)<=g.range+37+(e.radius??0)*.26){
        if(g.id==='zorori')mark('card',g,a,e,.24);
        if(g.id==='ishishi'){
          const dx=e.x-a.x,dy=e.y-a.y, dist=d(a,e);
          const t=Math.max(0,dist-26)/Math.max(1,dist);
          const end=limit({x:a.x+dx*t,y:a.y+dy*t});
          mark('charge',g,a,end,.23);
          a.x=end.x;a.y=end.y;
        }
        if(g.id==='noshishi')mark('stomp',g,a,e,.43);
        a.hits++;
        launch?.(g.id);
        if(g.id==='noshishi'){
          const enemies=[e,...run.enemies.filter(v=>v!==e)];
          for(const t of enemies.filter(v=>able(g,v)&&d(a,v)<145).slice(0,3))impact(g.id,t,t===e?power:power*.63,g.color,a);
        }else impact(g.id,e,power,g.color,a);
      }else if(g.id==='noshishi')mark('stomp',g,a,null,.31);
    }
    if(a.attack&&now>=a.attack.at+g.wind+g.strike)a.attack=null;
    if(a.attack){a.pace*=Math.max(0,1-dt*9);continue;}
    const roamRadius=[310,375,340][a.index];
    // Choose independently, slightly prefer the guest's own sector, and avoid
    // repeating locks while the other guest is running toward the same enemy.
    const sector=a.angle+age*[.64,-.72,.53][a.index];
    const roam=limit({x:group.x+Math.cos(sector)*roamRadius,y:group.y+Math.sin(sector)*roamRadius*.89});
    let enemy=a.hits>=2?null:byId(a.lock);
    if(!able(g,enemy)||d(a,enemy)>480||d(group,enemy)>650){
      enemy=null;let best=Infinity;
      for(const e of run.enemies){
        if(a.hits>=2||!able(g,e)||d(group,e)>650||d(a,e)>455)continue;
        const crowded=group.allies.some(o=>o!==a&&o.lock===e.id);
        const score=d(a,e)+d(roam,e)*.18+(crowded?105:0)+(g.id==='ishishi'&&e.type==='tin'?-165:0);
        if(score<best){enemy=e;best=score;}
      }
      a.lock=enemy?.id??null;
    }
    const target=enemy??roam;
    const dist=d(a,target), dx=target.x-a.x,dy=target.y-a.y;
    const reach=enemy?g.range+(enemy.radius??0)*.31:2;
    const canAttack=enemy&&dist<=reach&&now>=a.next&&now+g.wind<group.until;
    if(Math.abs(dx)>6)a.face=dx<0?-1:1;
    if(canAttack){
      a.attack={at:now,target:enemy.id,landed:false};a.next=now+g.cycle;continue;
    }
    const step=Math.min(g.speed*dt,Math.max(0,dist-(enemy?reach*.78:0)));
    if(step>0&&dist>.01){const pos=limit({x:a.x+dx/dist*step,y:a.y+dy/dist*step});a.x=pos.x;a.y=pos.y;}
    a.pace=step>.25?1:Math.max(0,a.pace-dt*9);
    if(a.pace>.6&&now>=a.trail){mark('dust',g,a,null,.26);a.trail=now+.105;}
  }
}
