// The route of a front is predictable; individual lanes and enemies still vary.
const lessons=[
  { order:[0,1,2,3], style:'one', name:'ひとつの みち', cue:'まずは ひとつの みちを まもろう'},
  { order:[3,1,0,2], style:'opposed', name:'はさみうち', cue:'ひだりと みぎ、りょうほうを みよう'},
  { order:[2,3,1,0], style:'rotate', name:'まわりこみ', cue:'かけっこの てきが みちを かえるよ'},
  { order:[0,3,2,1], style:'escort', name:'よろいの れつ', cue:'かたい てきの うしろにも きをつけて'},
  { order:[1,0,3,2], style:'pair', name:'ななめの はさみうち', cue:'となりあう ふたつの みちから くるよ'},
  { order:[2,0,3,1], style:'test', name:'よんほうの まもり', cue:'ちずを みながら よんほうを まもろう'},
];
export function stagePlan(run) {
  const lesson=lessons[run.area], w=run.wave, challenge=run.trial!==null;
  const base=(challenge?[355,416,478]:[224,288,338])[w]+(challenge?run.area*5:run.area*15);
  const lateBonus=[12,18,26][w]+run.area+(challenge?6:0);
  const total=base+lateBonus;
  if(run.battlePacing===2){
    const counts=challenge?[112,137,161]:[82,106,130];
    const count=counts[w]+run.area*(challenge?3:5)+(challenge?0:Math.max(0,run.area-3)*[2,5,15][w]);
    return {
      ...lesson,total:count,learn:run.area===0&&w===0&&!challenge,settle:false,
      build:Math.ceil(count*[.35,.32,.29][w]),rush:Math.ceil(count*[.73,.62,.55][w]),
      actTimes:[[15,29,41],[14,26,43],[13,24,43]][w],bossKind:w===1?'midboss':w===2?'boss':null,
      rushExtra:[0,2,3][w]+Number(challenge), warning:w===1?'ちゅうボスが くる！':w===2?'おおボスが くる！':'よろいの てきが くる！',
    };
  }
  const learn=run.area===0 && w===0 && !challenge;
  const late=!challenge&&run.area>=4;
  return {
    ...lesson,total,learn,settle:!challenge&&run.area===5&&w===0,
    build:Math.ceil(base*(learn?.32:.29)),
    rush:Math.ceil(base*(w===0?.81:w===1?.77:.74)),
    rest:learn?6.6:late?7.1:w===2?5.2:5.7,
    rushExtra:[2,3,4][w]+(challenge?1:0),
    pulse:challenge?4.6:[4.65,4.55,4.5][w],
    warning:w===2?'おおボスが くる！':'よろいの てきが くる！',
  };
}
// Fixed spawn window by act. Player health, levels, loadout, and kills do not affect the schedule.
export function spawnTimeFor(plan,index){
  const breaks=[0,plan.build,plan.rush,plan.total], times=[.25,...plan.actTimes];
  const i=index<plan.build?0:index<plan.rush?1:2;
  return times[i]+(times[i+1]-times[i])*(index-breaks[i])/(breaks[i+1]-breaks[i]);
}
export function patternFor(run,plan,index,member) {
  const {order,style,learn,build,rush}=plan;
  const beat=Math.floor(index/(index>=rush?37:24));
  const start=(beat+run.wave)%4;
  if(index>=rush)return (order[start]+[0,2,1,3,0,1,2,3][member%8])%4;
  if(learn && index<build) {
    const first=index<24?0:1;
    return member%7===6&&index>=24 ? order[first+1] : order[first];
  }
  // Open the final area with visible lanes and give time to bank the first coins.
  // Its regular formation still rotates across four directions from then on.
  if(plan.settle&&index<24)return order[(Math.floor(index/12)+(member===5?1:0))%4];
  const active=(style==='one'&&run.wave>0)?'opposed':style;
  const patterns={
    one:[0,0,0,0,2,0,0,1,3,0],
    opposed:[0,2,0,2,0,2,1,2,0,3],
    rotate:[0,0,1,0,1,0,0,2,1,0],
    escort:[0,0,0,1,0,0,3,2,0,0],
    pair:[0,1,0,1,0,1,2,3,1,0],
    test:[0,2,0,3,1,2,3,0,1,2],
  };
  const list=patterns[active];
  return (order[start]+list[member%list.length])%4;
}
