import { makeKanjiQuestion } from './kanji-quiz.js?v=30';
import { makeMathQuestion } from './math-quiz.js?v=30';

// Both faces reward the same action. The subject and reading direction never
// change when the player turns the card over.
export function quizSides(base, settings, area, seen=[], rng=Math.random) {
  if (base.kind==='kanji') {
    const other=grade=>makeKanjiQuestion({grade,direction:base.direction,seen,rng});
    return base.difficulty==='hard'
      ? {hard:base,easy:other(settings.kanjiGrade==='2'?2:1)}
      : {hard:other(3),easy:base};
  }
  const other=math=>makeMathQuestion({math},area,rng);
  return base.difficulty==='hard'
    ? {hard:base,easy:other('auto')}
    : {hard:other('hard'),easy:base};
}
