// Original mini scenes supplement the device's pictograms when a place is
// hard to recognize from a single object (e.g. a rice stalk is not a paddy).
const sky = '<rect width="124" height="88" rx="12" fill="#e3f3f4"/><circle cx="99" cy="21" r="11" fill="#f6ca6d"/>';
const land = '<path d="M0 45Q24 32 59 44T124 43V88H0Z" fill="#b8d894"/>';
const tree = (x,y) => '<g transform="translate('+x+' '+y+')"><path d="M-2 1H3L4 25H-3Z" fill="#986b59"/><path d="M0-17C-16-16-21 4-11 9Q0 15 11 9C21 4 16-16 0-17" fill="#59997c"/></g>';
const row = (y, x, count) => Array.from({length:count},(_,i)=>'<path d="M'+(x+i*14)+' '+y+'q2-7 4 0m-2 0-2-7m2 7 4-6" fill="none" stroke="#51804e" stroke-width="1.6" stroke-linecap="round"/>').join('');
const sand='<path d="M0 61Q40 45 66 60T124 67V88H0Z" fill="#efd09b"/>';
const house=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M0 13L15 1 30 13Z" fill="#b87773"/><rect x="4" y="13" width="22" height="18" fill="#f7dcab"/><rect x="13" y="21" width="5" height="10" rx="1" fill="#8097a1"/></g>';
const scenes = {
  '林': sky+land+'<path d="M48 48h16l22 40H26Z" fill="#dfbf83"/>'+tree(15,47)+tree(37,44)+tree(85,46)+tree(108,44)+tree(16,62)+tree(104,61),
  '町': sky+land+'<path d="M0 69Q43 59 95 68L124 66V88H0Z" fill="#c6ac96"/>'+house(5,39)+house(35,39)+house(65,35)+house(95,39),
  '海岸': sky+'<path d="M0 39h124v49H0Z" fill="#80c6de"/>'+sand+'<path d="M0 65Q39 48 66 63T124 70m-120-20h28m56 4h27" fill="none" stroke="#fff8e8" stroke-width="2.5" stroke-linecap="round"/>',
  '湖': sky+'<path d="M0 55 27 26 48 48 69 19 97 47 119 32 124 50V88H0Z" fill="#861d71" opacity=".25"/>'+land+'<path d="M2 65Q21 48 51 54t25 0q28-5 44 13v15H5Z" fill="#78c7d9"/><path d="M43 63h34m-28 8h42m-62 7h35" fill="none" stroke="#dcf5eb" stroke-width="2" stroke-linecap="round"/>',
  '橋': sky+land+'<path d="M42 42h41L100 88H15Z" fill="#76bad6"/><path d="M2 65q60-34 120 0" fill="none" stroke="#a67556" stroke-width="8"/><path d="M8 61V49m19 1V41m17 3V35m18 6V31m18 13V35m17 15V41m19 19V49M2 52q60-34 120 0" fill="none" stroke="#c39369" stroke-width="4" stroke-linecap="round"/>',
  '二階': '<rect width="124" height="88" rx="12" fill="#e3f3f4"/><path d="M14 27 63 7l48 20Z" fill="#ae7885"/><rect x="21" y="28" width="82" height="51" rx="3" fill="#f8dfb5" stroke="#bd8f73" stroke-width="2"/><rect x="25" y="31" width="74" height="23" rx="4" fill="#ffec9c"/><path d="M21 55h82" stroke="#bd8f73" stroke-width="3"/><path d="M53 69V39m-10 10 10-10 10 10" fill="none" stroke="#66997b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  '島': '<rect width="124" height="88" rx="12" fill="#a3deec"/><ellipse cx="61" cy="62" rx="42" ry="14" fill="#f0d29a"/><ellipse cx="62" cy="59" rx="26" ry="9" fill="#a3c77d"/>'
    +tree(63,36)+'<path d="M10 50h14m72 5h17m-95 18h9m73 3h14" stroke="#e5faf3" stroke-width="3" stroke-linecap="round"/>',

  '山': sky+'<path d="M1 75 36 32 53 53 79 16 124 75Z" fill="#769dab"/><path d="m65 35 14-19 16 21-10-4-5 5-5-5Z" fill="#fff8e9"/><path d="M0 74Q35 61 65 74T124 72V88H0Z" fill="#91bb7b"/>',
  '川': sky+land+'<path d="M81 42C110 50 13 62 44 88H94C38 64 125 54 88 42Z" fill="#77c8df"/><path d="M47 69l33 8m-28-15 35 7m-40 0 5-7m28 15 7-8" fill="none" stroke="#a57556" stroke-width="5" stroke-linecap="round"/>'+tree(20,45),
  '田': sky+land+'<path d="M34 53h56l29 29H5Z" fill="#8dd1db" stroke="#7da56d" stroke-width="5"/><path d="M23 68h78M50 53 37 81m36-28 13 28" fill="none" stroke="#acd5a0" stroke-width="3"/>'+row(63,40,4)+row(77,20,7),
  '土': sky+'<path d="M0 49Q33 42 62 49T124 49V88H0Z" fill="#a77556"/><path d="M0 65Q44 58 79 64T124 64V88H0Z" fill="#8d5c46"/><path d="M60 51q9 9-3 18" fill="none" stroke="#f2c083" stroke-width="2"/><ellipse cx="62" cy="55" rx="6" ry="4" fill="#c49b57"/><path d="M62 53Q69 24 89 25Q83 45 65 45Q61 28 44 30Q46 45 64 46" fill="#69ad72"/>',
  '森': sky+land+tree(17,45)+tree(45,44)+tree(71,49)+tree(103,44)+tree(27,61)+tree(91,63),
  '池': sky+land+'<ellipse cx="62" cy="65" rx="46" ry="15" fill="#7bc3df"/><path d="M42 65q15 13 33 0l-5-7-12 2q3-11-8-11-8 0-8 8l-7 2 7 2Z" fill="#ffd36a"/><circle cx="49" cy="54" r="1.8" fill="#614d56"/><path d="M77 64h11m-12 7h17" stroke="#dff7ee" stroke-width="2" stroke-linecap="round"/>',
  '公園': sky+land+tree(23,45)+'<path d="M54 74V41h13v9m-13 3h13m-13 9h13m-13 8h13m0 4V41h13q5 25 25 28v5" fill="none" stroke="#977763" stroke-width="3"/><path d="M80 41q5 25 25 28h9" fill="none" stroke="#df8b85" stroke-width="6" stroke-linecap="round"/>',
  '教室': '<rect width="124" height="88" rx="12" fill="#eed8ba"/><rect x="26" y="10" width="76" height="29" rx="3" fill="#638a75" stroke="#ab795a" stroke-width="4"/><path d="M36 29q6-12 18 0m16-12 10 13 10-13" fill="none" stroke="#e4ebca" stroke-width="2"/><path d="M14 49h35v8H14Zm60 0h35v8H74ZM30 68h35v8H30Z" fill="#ba8059"/><path d="M18 57v10m28-10v10m32-10v10m27-10v10m-71 9v9m27-9v9" stroke="#71505b" stroke-width="3"/>',
  '道': sky+land+'<path d="M56 42h8l50 46H10Z" fill="#d8ad75"/><path d="M56 48 34 76m32-24 20 24" fill="none" stroke="#f1d5a7" stroke-width="2" stroke-linecap="round"/>'+row(67,4,2)+row(66,91,2)+tree(19,43)+tree(111,43),
  '野原': sky+'<path d="M0 46Q26 26 71 44T124 39V88H0Z" fill="#add282"/>'+row(77,8,8)+'<g fill="#f6d87e"><circle cx="24" cy="58" r="4"/><circle cx="41" cy="64" r="4"/><circle cx="78" cy="53" r="4"/><circle cx="96" cy="66" r="4"/></g>',
};
export function kanjiPicture({word,hint:{picture,alt}}) {
  if (!Object.hasOwn(scenes,word)) return '<span role="img" class="hint-picture" aria-label="'+alt+'">'+picture+'</span>';
  return '<span class="hint-picture hint-scene" role="img" aria-label="'+alt+'"><svg viewBox="0 0 124 88" aria-hidden="true">'+scenes[word]+'</svg></span>';
}
