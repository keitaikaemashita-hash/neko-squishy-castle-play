import { WRITING_SETS } from './assets/writing/strokes.js?v=33';

export { WRITING_SETS };
export {charsByGrade,cleanWriting} from './writing-state.js?v=33';

const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b);
export const lengthOf=points=>points.reduce((len,p,i)=>len+(i?dist(p,points[i-1]):0),0);
export function sampleStroke(points, count=24) {
  if(points.length<2)return [];
  const spans=[0];
  for(let i=1;i<points.length;i++)spans.push(spans[i-1]+dist(points[i-1],points[i]));
  const len=spans.at(-1);
  if(!len)return [];
  let i=1;
  return Array.from({length:count},(_,j)=>{
    const goal=j/(count-1)*len;
    while(i<spans.length-1&&spans[i]<goal)i++;
    const before=points[i-1],after=points[i],mix=(goal-spans[i-1])/(spans[i]-spans[i-1]||1);
    return [before[0]+(after[0]-before[0])*mix,before[1]+(after[1]-before[1])*mix];
  });
}

// The shape is a template match, not handwriting OCR. It judges where the
// stroke starts and ends and the path between them, with room for a child's finger.
export function checkStroke(points, model) {
  if(points.length<2||model.length<2)return 'short';
  const n=24, a=sampleStroke(points,n), b=sampleStroke(model,n);
  const len=lengthOf(model), drawn=lengthOf(points);
  if(!a.length||drawn<Math.max(2.3,len*.46))return 'short';
  if(drawn>len*1.77+9)return 'shape';
  const endpoint=Math.min(15.6,Math.max(8.0,6.4+len*.137));
  const start=dist(a[0],b[0]),end=dist(a.at(-1),b.at(-1));
  const revStart=dist(a[0],b.at(-1)),revEnd=dist(a.at(-1),b[0]);
  if(revStart+revEnd+Math.min(7.1,len*.36)<start+end && revStart<=endpoint&&revEnd<=endpoint)return 'direction';
  if(start>endpoint)return 'start';
  if(end>endpoint+2)return 'end';
  const modelAxis=dist(b[0],b.at(-1));
  if(modelAxis>=6.0){
    const dx=b.at(-1)[0]-b[0][0],dy=b.at(-1)[1]-b[0][1], px=a.at(-1)[0]-a[0][0],py=a.at(-1)[1]-a[0][1];
    if((dx*px+dy*py)/(modelAxis*Math.hypot(px,py)||1)<.18)return 'direction';
  }
  const d=a.map((p,i)=>dist(p,b[i])).sort((x,y)=>x-y);
  const average=d.reduce((x,y)=>x+y,0)/n;
  return average<=Math.min(10.1,5.4+len*.09)&&d[21]<=Math.min(16,8+len*.15)?'ok':'shape';
}
