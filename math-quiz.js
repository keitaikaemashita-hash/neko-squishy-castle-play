const MAX = 20;
const operator = ['＋','−'];
const random01 = (rng) => {
  const n=rng();
  return Number.isFinite(n) ? Math.min(1-Number.EPSILON,Math.max(0,n)) : 0;
};
function shuffled(items,rng){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(random01(rng)*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
export function mathDifficulty(setting) {
  return setting==='hard' ? 'hard' : 'normal';
}
export function makeMathQuestion(settings={},area=0,rng=Math.random) {
  const int=(min,max)=>min+Math.floor(random01(rng)*(max-min+1));
  const difficulty=mathDifficulty(typeof settings==='string'?settings:settings.math);
  const hard=difficulty==='hard', pref=typeof settings==='string'?settings:settings.math;
  const max=hard||pref==='20'||(pref!=='10'&&area>=2)?MAX:10;
  const subtract=random01(rng)<.5;
  let a,b,c,first,final;
  if(hard) {
    a=int(6,18);
    b=subtract ? int(2,a) : int(2,max-a);
    first=subtract ? a-b : a+b;
    c=subtract ? int(2,max-first) : int(2,first);
    final=subtract ? first+c : first-c;
  } else {
    a=subtract?int(2,max):int(1,max-1);
    b=subtract?int(1,a):int(1,max-a);
    first=subtract?a-b:a+b;
    final=first;
  }
  const ops=hard ? [operator[+subtract],operator[+!subtract]] : [operator[+subtract]];
  const terms=hard?[a,b,c]:[a,b];
  const label=terms.slice(1).reduce((line,n,i)=>line+' '+ops[i]+' '+n,String(a))+' ＝ ？';
  const nearest=Array.from({length:max+1},(_,i)=>i).filter(n=>n!==final&&Math.abs(n-final)<=4);
  const options=shuffled([final,...shuffled(nearest,rng).slice(0,2)],rng).map(String);
  return {
    kind:'math',direction:'math',difficulty,badge:hard?'激ムズ！':null,
    left:a,right:b,op:ops[0],terms,ops,intermediate:first,label,correct:String(final),options,
    prompt:hard?'ひだりから じゅんに けいさんしよう':'こたえを えらんでね',
  };
}
