import { question, shuffle } from './worlds.js?v=12';

// Common first-year kanji, always shown in a phrase that fixes the reading.
// The blank is either a kanji to read or its hiragana to convert.
const words = [
  ['山','やま','に のぼる'],
  ['川','かわ','を わたる'],
  ['木','き','に のぼる'],
  ['火','ひ','が つく'],
  ['水','みず','を のむ'],
  ['月','つき','が でる'],
  ['犬','いぬ','が はしる'],
  ['空','そら','を みる'],
  ['雨','あめ','が ふる'],
  ['花','はな','が さく'],
  ['口','くち','を あける'],
  ['手','て','を あらう'],
  ['足','あし','で ける'],
  ['目','め','を とじる'],
  ['耳','みみ','で きく'],
  ['石','いし','を ひろう'],
  ['田','た','に イネを うえる'],
  ['虫','むし','が とぶ'],
  ['貝','かい','を ひろう'],
  ['草','くさ','が はえる'],
  ['竹','たけ','が のびる'],
  ['糸','いと','を むすぶ'],
  ['車','くるま','に のる'],
  ['本','ほん','を よむ'],
  ['音','おと','が きこえる'],
  ['力','ちから','を いれる'],
  ['夕','ゆう','がたに かえる'],
  ['日','ひ','が くれる'],
  ['名','な','まえを かく'],
  ['村','むら','に すむ'],
  ['赤','あか','い りんご'],
  ['青','あお','い そら'],
  ['白','しろ','い ゆき'],
  ['森','もり','を あるく'],
  ['林','はやし','を ぬける'],
  ['土','つち','を ほる'],
];

export function fieldQuestion(area, wave, chestIndex, settings, rng = Math.random) {
  const slot = area + wave + chestIndex;
  if (slot % 6 === 5) {
    return { ...question('chest-math', settings, area, rng), direction:'math', prompt:'こたえを えらんでね' };
  }
  const direction = (slot + Math.floor(slot / 6)) % 2 === 0 ? 'reading' : 'kanji';
  const reading = direction === 'reading';
  const [glyph,kana,phrase] = words[(area * 19 + wave * 11 + chestIndex * 3) % words.length];
  // Avoid homophones (e.g. 火 and 日) even when context could distinguish them.
  const wrong = shuffle(words.filter(([g,k]) => g !== glyph && k !== kana), rng)
    .slice(0,2).map(word => word[reading ? 1 : 0]);
  const correct = reading ? kana : glyph;
  return {
    label: '<b>' + (reading ? glyph : kana) + '</b> ' + phrase,
    correct,
    options: shuffle([correct,...wrong],rng),
    kind:'kanji',
    direction,
    prompt: reading ? 'よみかたを えらんでね' : 'ひらがなに あう かんじを えらんでね',
  };
}
