import { kanjiBank } from './kanji-bank.js?v=30';
import { charsByGrade } from './assets/writing/grades.js';
import { writingExamples } from './assets/writing/examples.js?v=34';

const entries = new Map(writingExamples.map(([char, ...example]) => [char, example]));
for (const [grade, chars] of Object.entries(charsByGrade)) {
  const bank = kanjiBank.filter(row => Number(grade) === row[0]);
  for (const char of chars) {
    if (entries.has(char)) continue;
    const row = bank.find(([, word]) => word === char)
      ?? bank.find(([, word]) => word.includes(char));
    if (row) entries.set(char, row.slice(1, 4));
  }
}

export function writingExample(char) {
  const row = entries.get(char);
  if (!row) return null;
  const [word, reading, sentence] = row;
  const [before, after] = sentence.split('□');
  return { word, reading, before, after };
}
