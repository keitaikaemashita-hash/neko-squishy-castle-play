// Presentation tuning is bounded and is separate from the combat hitboxes.
export const ATTACK_REACH_SCALE=1.20;
export const reach = n => Math.round(n*ATTACK_REACH_SCALE);
export const motionPower=(level=1,rank=0,skill=0,blessed=false)=>Math.max(0,Math.min(1,
 ((level-1)/14)*.37+rank/15*.42+skill*.09+(blessed?.24:0)));
export const spellRow=style=>({fire:0,lightning:1,bolt:1,ice:2,barrier:2,wind:3,orbit:3,burst:3})[style];
export const motionFrame=(age,hold,calm=false)=>calm?1:Math.min(3,Math.max(0,Math.floor(age/hold*4)));
export function drawMotionTile(ctx,atlas,columns,tile,x,y,w,h,flip=false){
  if(!atlas?.naturalWidth)return false;
  const edge=atlas.naturalWidth/columns;
  ctx.save();
  ctx.translate(x,y);
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(atlas,(tile%columns)*edge,Math.floor(tile/columns)*edge,edge,edge,-w/2,-h/2,w,h);
  ctx.restore();
  return true;
}
