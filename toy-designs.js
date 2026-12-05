// Names, shapes and decoration are paired for every collectible, independent of rarity/material.
export const gachaDesigns=[
 ['bun/berry','bean/speed','nut/nut','berry/berry','flower/flower','pudding/caramel'],
 ['bun/honey','pudding/honey','shield/candy','twin/honey','bee/bee','loaf/crown'],
 ['bun/bubble','drop/bubble','shield/ice','crystal/ice','cloud/bubble','bun/swirl'],
 ['bun/violet','grapes/grapes','nut/acorn','flower/violet','mushroom/mushroom','loaf/forest'],
 ['peach/peach','bottle/peach','crystal/sugar','peach/peach','cloud/floss','cake/peach'],
 ['bun/moon','star/star','shield/snow','crystal/snow','cloud/cloud','round/moon'],
];
export const rewardDesigns=[
 'loaf/bread','flower/wreath','carton/berry',
 'berry/berry','jar/honey','pudding/caramel',
 'cat/cat','drop/wave','float/bubble',
 'donut/sprinkle','flower/violet','mushroom/mushroom',
 'paw/paw','peach/peach','cloud/floss',
 'rainbow/rainbow','moon/moon','star/star',
];
const trialBodies=['boot','cat','chest'];
const trialThemes=['berry','honey','bubble','flower','peach','moon'];
export function rewardDesign(id,area){
  return rewardDesigns[id]??trialBodies[(id-18)%3]+'/'+trialThemes[area];
}
