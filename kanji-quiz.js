import { kanjiBank } from './kanji-bank.js?v=30';

export const DEFAULT_KANJI_RATE = 75;

// Start with kanji instead of making a player solve several math questions
// before ever encountering one. Each cycle retains its exact selected ratio.
const cycles = {0:[false],25:[true,false,false,false],50:[true,false],75:[true,true,false,true],100:[true]};
export function kanjiAt(slot, rate = DEFAULT_KANJI_RATE) {
  const cycle = cycles[rate] ?? cycles[DEFAULT_KANJI_RATE];
  return cycle[slot % cycle.length];
}
const mix = Object.fromEntries([1,2,3].map(grade=>[grade,kanjiBank.filter(word=>word[0]===grade)]));
export function gradeAt(index, gradeSetting) {
  if (['1','2','3'].includes(String(gradeSetting))) return Number(gradeSetting);
  if (gradeSetting==='all') return [1,1,2,1,2,3][index%6];
  return index % 3 === 2 ? 2 : 1;
}
function shuffled(items,rng) {
  for(let i=items.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
export function makeKanjiQuestion({grade=1,index,direction='reading',seen=[],rng=Math.random}={}) {
  grade = mix[grade] ? Number(grade) : 1;
  const all = mix[grade];
  const available = all.filter(word => !seen.includes(word[1]));
  const pool = available.length ? available : all;
  const entry = pool[(index ?? Math.floor(rng()*pool.length)) % pool.length];
  const [,word,kana,example,picture,alt]=entry;
  const reading=direction==='reading';
  const prompt=reading?'いろの ついた ことばを なんて よむ？':'ひらがなに あう かんじを えらんでね';
  const field=reading?2:1;
  const alternatives=shuffled(all.filter(w=>w[1]!==word&&w[2]!==kana),rng)
    .sort((a,b)=>Math.abs(a[field].length-entry[field].length)-Math.abs(b[field].length-entry[field].length));
  const wrong=[...new Set(alternatives.map(w=>w[field]))].slice(0,2);
  const correct=reading?kana:word;
  const mark=reading?word:kana;
  return {
    kind:'kanji',direction,grade,word,kana,prompt,correct,
    difficulty:grade===3?'hard':'normal',badge:grade===3?'激ムズ！':null,
    label:example.replace('□','<b>'+mark+'</b>'),
    options:shuffled([correct,...wrong],rng),
    hint:{ example, picture, alt },
  };
}
