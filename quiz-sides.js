import { KUKU_TABLES, startKuku, makeKukuQuestion } from './kuku.js?v=33';
import { makeKanjiQuestion } from './kanji-quiz.js?v=30';
import { makeMathQuestion } from './math-quiz.js?v=30';

// Both faces reward the same action. The subject and reading direction never
// change when the player turns the card over.
export function quizSides(base, settings, area, seen=[], rng=Math.random,{extraKuku=false}={}) {
  if (base.kind==='kanji') {
    const other=grade=>makeKanjiQuestion({grade,direction:base.direction,seen,rng});
    return base.difficulty==='hard'
      ? {hard:base,easy:other(settings.kanjiGrade==='2'?2:1)}
      : {hard:other(3),easy:base};
  }
  const other=math=>makeMathQuestion({math},area,rng);
  if(extraKuku&&rng()<.44){
    const a=KUKU_TABLES[Math.min(8,Math.floor(rng()*9))],b=KUKU_TABLES[Math.min(8,Math.floor(rng()*9))];
    const card=makeKukuQuestion({...startKuku(a),completed:b-1},rng);
    return {hard:{kind:'kuku',direction:'math',difficulty:'hard',badge:'超ムズ！',label:a+' × '+b+' ＝ ？',
      prompt:'かけざんに ちょうせん！',options:card.options.map(String),correct:String(card.correct),hint:{a,b}},
      easy:base.difficulty==='hard'?other('auto'):base};
  }
  return base.difficulty==='hard'
    ? {hard:base,easy:other('auto')}
    : {hard:other('hard'),easy:base};
}
