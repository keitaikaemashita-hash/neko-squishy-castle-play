// One picked event per stage of a combat beat, never one voice per target.
export const emptyCombatBeat=()=>({launch:null,hit:null,reflect:0,defeats:0});
const launches={fire:'cast-fire',ice:'cast-ice',wind:'cast-wind',lightning:'cast-spark',bolt:'cast-spark',orbit:'cast-wind',barrier:'cast-ice'};
const impacts={scratch:'claw',fire:'flame',ice:'frost',lightning:'shock',wind:'gust',orbit:'orbit',barrier:'shield',bolt:'shock'};
const launchWeight={fire:1,wind:2,ice:3,orbit:3,barrier:3,bolt:4,lightning:4};
export function recordLaunch(beat,style){
 if((launchWeight[style]??0)>(launchWeight[beat.launch]??0))beat.launch=style;
}
export function mergeCombatBeat(dst,src){
 if(!src)return dst;
 recordLaunch(dst,src.launch);
 if(src.hit&&(!dst.hit||src.hit.weight>dst.hit.weight))dst.hit=src.hit;
 dst.reflect=Math.min(9,dst.reflect+(src.reflect??0));
 dst.defeats=Math.min(12,dst.defeats+(src.defeats??0));
 return dst;
}
export const hasCombatBeat = b => Boolean(b.launch||b.hit||b.reflect||b.defeats);
export function planCombatAudio(beat,{quiet=false}={}){
 const cues=[];
 const launch=launches[beat.launch];
 if(launch&&!quiet)cues.push({name:launch,delay:0,gain:.63});
 if(beat.reflect)cues.push({name:'spell-reflect',delay:cues.length?.035:0,gain:.84});
 else if(beat.hit)cues.push({name:beat.hit.shell?'armor-hit':impacts[beat.hit.style]??'hit',
   delay:cues.length?.038:0,gain:beat.hit.boss?.90:.74});
 if(beat.defeats)cues.push({name:'pop',delay:cues.length?(cues.length===2?.084:.054):0,
   gain:Math.min(.83,.66+(beat.defeats-1)*.025)});
 const scale=(cues.length===3?.81:cues.length===2?.92:1)*(quiet?.55:1);
 return cues.map(item=>({...item,gain:item.gain*scale}));
}
