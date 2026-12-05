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
