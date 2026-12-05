import { makeMathQuestion } from './math-quiz.js?v=30';
import { gradeAt, makeKanjiQuestion } from './kanji-quiz.js?v=30';

export function fieldQuestion(area, wave, chestIndex, settings, rng = Math.random, seen = []) {
  const slot = area + wave + chestIndex;
  if (slot % 6 === 5) {
    return makeMathQuestion(settings,area,rng);
  }
  const kanjiSlot = slot - Math.floor(slot / 6);
  const direction = kanjiSlot % 2 === 0 ? 'reading' : 'kanji';
  const grade = gradeAt(kanjiSlot,settings.kanjiGrade);
  const index = (area * 13 + wave * 19 + chestIndex * 7) >>> 0;
  return makeKanjiQuestion({ grade, index, direction, seen, rng });
}
