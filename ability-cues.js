// Metronome-independent, one-shot cues across frames, pausing and menu hops.
export const abilityEvents=Object.freeze({
  'rush-ready':{target:'study',label:'まほうラッシュ まんたん！',span:1.7,audio:.45},
  'rush-end':{target:'study',label:'まほうラッシュ おわり！',span:1.4,audio:.48},
  'burst-ready':{target:'burst',label:'ぷにバースト まんたん！',span:1.6,audio:.40},
  'burst-fire':{target:'burst',label:'ぷにバースト はつどう！',span:1.15,audio:.56},
});
const snapshot=(study,burst,rush)=>({study:!!study,burst:!!burst,rush:!!rush});
export function abilityTransitions(previous,next,announceInitial=false){
  const from=previous??snapshot(false,false,false);
  if(!previous&&!announceInitial)return [];
  const events=[];
  if(from.rush&&!next.rush)events.push('rush-end');
  if(next.study&&!from.study)events.push('rush-ready');
  if(next.burst&&!from.burst)events.push('burst-ready');
  return events;
}
export function abilityCues({effect,play,reset}){
  let owner=null,state=null,soundQueue=[],nextSound=0,nextRushNotice=null;
  const ready=key=>key==='rush-ready'||key==='burst-ready';
  const emit=(key,at)=>{
    effect(key,abilityEvents[key],at);
    soundQueue=soundQueue.filter(q=>q.key!==key);
    soundQueue.push({key,at});
  };
  function observe(run,next,playing){
    if(run!==owner){
      owner=run;state=null;soundQueue=[];nextSound=0;nextRushNotice=null;reset();
    }
    if(!playing)return;
    const normalized=snapshot(next.study,next.burst,next.rush);
    const entersFreshRun=!state&&run.elapsed<.25;
    const events=abilityTransitions(state,normalized,entersFreshRun);
    state=normalized;
    soundQueue=soundQueue.filter(({key,at})=>run.elapsed-at<1.8&&(!ready(key)||(key==='rush-ready'?state.study:state.burst)));
    if(!state.study)nextRushNotice=null;
    for(const key of events){
      if(key==='rush-ready'&&events.includes('rush-end'))nextRushNotice=run.elapsed+.77;
      else emit(key,run.elapsed);
    }
    if(nextRushNotice!==null&&run.elapsed>=nextRushNotice){
      nextRushNotice=null;
      if(state.study)emit('rush-ready',run.elapsed);
    }
    flush(run.elapsed);
  }
  function flush(now){
    if(now<nextSound||!soundQueue.length)return;
    if(play(soundQueue[0].key)!==false){
      const {key}=soundQueue.shift();nextSound=now+abilityEvents[key].audio;
    }
  }
  function fire(run){
    if(run!==owner)return;
    // Manual input takes precedence over queued "ready" jingles.
    soundQueue=soundQueue.filter(q=>q.key!=='burst-ready');
    effect('burst-fire',abilityEvents['burst-fire'],run.elapsed);
    if(play('burst-fire')===false)soundQueue.unshift({key:'burst-fire',at:run.elapsed});
    else nextSound=run.elapsed+abilityEvents['burst-fire'].audio;
  }
  return {observe,fire};
}
