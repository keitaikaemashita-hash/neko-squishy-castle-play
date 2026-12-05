// Material and drag/stretch are painted by squish-art; these silhouettes provide readable identity.
const shapes={
 bun:'M48 213C48 129 104 88 200 88S352 137 352 213C352 266 299 296 200 296S48 267 48 213Z',
 bean:'M67 204C45 146 95 93 151 96C209 99 213 125 257 104C323 72 370 132 347 198C327 260 272 290 202 281C143 274 94 264 67 204Z',
 nut:'M200 68C242 64 260 91 266 113C320 117 346 151 336 203C326 253 277 294 200 301C123 294 74 253 64 203C54 151 80 117 134 113C140 91 158 64 200 68Z',
 berry:'M200 99C289 48 350 95 339 160C326 226 261 295 200 304C139 295 74 226 61 160C50 95 111 48 200 99Z',
 flower:'M200 102C230 26 296 62 289 122C362 103 383 171 324 201C370 251 313 302 255 268C234 332 165 324 146 268C83 301 33 246 77 201C20 164 47 103 113 122C104 62 173 27 200 102Z',
 pudding:'M94 112C101 68 299 68 306 112L345 247C349 287 51 287 55 247Z',
 shield:'M61 105Q144 105 200 62Q256 105 339 105L329 195Q311 270 200 309Q89 270 71 195Z',
 twin:'M200 146C242 68 330 76 350 142C379 228 318 286 251 285Q216 283 200 257Q181 284 148 285C82 285 21 228 49 142C69 76 158 68 200 146Z',
 bee:'M110 119C41 117 41 64 86 67Q134 69 153 104C211 88 258 91 282 114C321 58 368 64 368 98Q368 135 311 147C374 241 291 288 200 291C106 291 39 226 110 119Z',
 loaf:'M64 181C18 166 34 87 90 77C143 51 256 51 310 77C366 87 382 166 336 181L334 260Q332 296 289 296H111Q66 296 66 260Z',
 drop:'M200 48C223 91 335 151 340 220C344 284 276 306 200 306S57 280 60 220C65 151 177 91 200 48Z',
 crystal:'M120 74L239 58L326 107L347 207L264 292L143 297L55 232L62 139Z',
 cloud:'M98 150C78 85 148 66 175 111C201 26 293 58 299 128C355 121 377 170 348 207C379 267 313 291 271 275Q209 319 167 280C93 315 44 269 63 225C21 190 58 148 98 150Z',
 grapes:'M200 104C253 66 308 96 305 139C365 147 366 226 311 240C299 294 237 311 207 281C171 309 118 294 105 250C37 244 34 161 91 144C89 100 153 65 200 104Z',
 mushroom:'M94 223C14 224 42 143 71 106C120 39 280 39 329 106C358 143 386 224 306 223L262 215L270 268Q272 303 200 303Q128 303 130 268L138 215Z',
 peach:'M200 111C249 40 350 83 355 174C360 250 288 294 200 307C113 295 42 250 45 174C50 83 151 40 200 111Z',
 bottle:'M151 51Q200 43 249 51L250 101L271 135Q301 163 301 212V258Q301 298 200 299Q99 298 99 258V212Q99 163 130 135L150 101Z',
 cake:'M70 122Q197 87 330 122V251Q330 284 205 295Q70 284 70 251Z',
 star:'M200 52Q207 49 231 102L251 137L323 142Q352 145 330 169L277 215L298 275Q306 307 278 296L200 255L128 296Q102 306 110 276L126 214L68 169Q47 147 75 143L149 136Z',
 round:'M200 61C294 61 343 115 343 184C343 253 290 306 200 306C110 306 57 253 57 184C57 115 106 61 200 61Z',
 cat:'M72 151Q62 72 83 59Q101 53 145 96Q200 83 255 96Q299 53 317 59Q338 72 328 151C385 244 309 294 200 294S15 244 72 151Z',
 donut:'M200 65C294 65 351 111 351 183C351 255 290 306 200 306C110 306 49 255 49 183C49 111 106 65 200 65Z M200 124C172 124 151 143 151 169S172 211 200 211S249 195 249 169S228 124 200 124Z',
 paw:'M131 158C74 184 48 135 65 97C81 62 122 72 140 116C139 47 195 46 201 102C216 42 272 55 265 122C285 70 327 73 341 107C357 144 333 183 272 157L269 167C305 186 342 218 317 260C297 299 246 291 224 280Q204 271 179 281C134 298 91 294 79 257C62 214 106 181 131 158Z',
 rainbow:'M56 252C47 80 142 54 200 54C258 54 353 80 344 252Q334 287 279 265Q269 259 269 242C270 167 249 136 200 136C151 136 130 167 131 242Q133 267 112 271Q66 284 56 252Z',
 carton:'M111 105L164 59H252L289 110L293 275L248 303L106 281Z',
 jar:'M114 72Q200 58 286 72V115L277 129Q307 160 307 212V254Q307 298 200 298Q93 298 93 254V212Q93 160 123 129L114 115Z',
 float:'M102 116C115 81 135 66 171 74C181 41 235 42 252 74C286 71 305 99 293 128L278 252Q270 294 200 294Q130 294 122 252Z',
 moon:'M265 68C224 71 185 105 185 171C185 229 233 268 289 250C160 369 34 242 66 124C89 61 190 36 265 68Z',
 boot:'M140 71H294L281 213Q323 285 250 299H95Q54 299 55 262Q56 226 117 223L149 213Z',
 chest:'M58 144Q58 85 119 78H281Q342 85 342 145V255Q340 283 313 287H87Q58 283 58 255Z',
};

export function toyOutline(key){
  const path=shapes[key];
  if(!path)return null;
  const result=new Path2D(path);
  if(key!=='donut')return result;
  // Nonzero paths need the hole wound in the opposite direction.
  const outer=new Path2D(path.split(' M')[0]);
  outer.moveTo(249,169);outer.ellipse(200,169,49,42,0,0,Math.PI*2,true);outer.closePath();
  return outer;
}

const svg=(ctx,shape,fill,stroke,width=3)=>{
  const p=new Path2D(shape);
  if(fill){ctx.fillStyle=fill;ctx.fill(p);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p);}
};
const oval=(ctx,x,y,rx,ry,color,angle=0)=>{
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
};
const rose='#e56381', leaf='#559851', cream='#fff2cd', syrup='#ac562e', edge='#704361';
const fruit=(ctx,x,y,small=false)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(small?.62:1,small?.62:1);
  svg(ctx,'M0 9C-48-17-70 20-45 52Q-24 87 0 92Q24 87 45 52C70 20 48-17 0 9Z','#e64d6b','#a83a57');
  svg(ctx,'M0 14Q-35 0-42-21Q-13-23 0-10Q3-34 20-39Q26-16 15-5Q40-18 46-13Q31 11 0 14Z',leaf);
  for(const [sx,sy] of [[-27,19],[22,21],[-8,36],[-28,47],[26,49],[6,64],[-9,77]])oval(ctx,sx,sy,2.9,5,cream,-.3);
  ctx.restore();
};
const blossom=(ctx,x,y,color='#9c71cc',size=1)=>{
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(ctx,x+Math.sin(a)*25*size,y-Math.cos(a)*25*size,17*size,23*size,color,a);}
  oval(ctx,x,y,15*size,15*size,'#ffda81');oval(ctx,x-3*size,y-5*size,5*size,5*size,cream);
};
const stars=(ctx,x,y,z,color)=>svg(ctx,`M${x} ${y-z}l${z*.3} ${z*.69} ${z*.72} ${z*.31}-${z*.72} ${z*.31}-${z*.3} ${z*.69}-${z*.3}-${z*.69}-${z*.72}-${z*.31} ${z*.72}-${z*.31}Z`,color);
export function decorateToy(ctx,shape,motif){
  const ovalAt=(...args)=>oval(ctx,...args);
  const mark=(...args)=>svg(ctx,...args);
  ctx.save();
  if(shape==='shield'){
    mark('M93 129Q150 128 200 94Q250 128 307 129L298 193Q282 250 200 278Q118 250 102 193Z',null,'#fff4df99',8);
    for(const x of [112,288]){ovalAt(x,144,7,7,'#895881');ovalAt(x-2,141,4,4,cream);}
  }
  if(shape==='loaf'){
    mark('M87 178C42 140 75 82 200 83S358 140 313 178L311 254Q309 272 281 272H119Q91 272 89 254Z','#fff3c17f','#a86d4180',10);
  }
  if(shape==='pudding'){
    ovalAt(200,115,99,34,'#a75c3690');ovalAt(200,106,96,30,syrup);
    mark('M106 111Q115 158 140 160Q159 159 159 133Q171 159 194 148Q214 148 229 136Q249 161 270 149Q293 142 294 110',syrup);
    ovalAt(166,94,38,8,'#f2b77b',-.12);
  }
  if(shape==='bottle'||shape==='jar'){
    mark('M102 150Q197 136 298 150V237Q197 261 102 237Z','#fff4d8e0');
    mark('M105 51H295V110Q200 126 105 110Z',shape==='jar'?syrup:'#f28fa4');
    for(let x=126;x<280;x+=22)mark('M'+x+' 65v36',null,'#fff6da99',4);
  }
  if(shape==='carton'){
    mark('M111 105L250 105L251 303L111 282Z','#fff8e0ba');
    mark('M111 106H250L290 109M251 110v191M113 245l137 17 41-21',null,rose,7);
  }
  if(shape==='boot'){
    mark('M142 91H292V137H140Z','#fff5cbc9');
    mark('M55 262Q149 280 290 259L289 290H55Z','#633e7bb0');
  }
  if(shape==='chest'){
    mark('M61 151H340M112 83v186M289 83v186',null,'#ffda85dc',16);
    mark('M171 139H229V199H171Z','#f7c969',syrup,5);
    ovalAt(200,159,7,9,edge);mark('M200 164v15',null,edge,7);
  }
  if(shape==='cat'){
    mark('M82 78L132 109L86 132Z M318 78L268 109L314 132Z','#f8a1b7');
    mark('M91 185l35 7M91 209l37-6M309 185l-35 7M309 209l-37-6',null,edge,4);
  }
  if(shape==='twin')mark('M200 146Q187 212 200 257',null,'#75385d8c',6);
  if(shape==='mushroom'){
    mark('M54 185Q129 135 200 153Q267 140 346 185L324 224H75Z','#ac5584a0');
    for(const [x,y,s] of [[120,123,17],[185,103,13],[250,112,23],[290,163,11],[153,161,10]])ovalAt(x,y,s,s*.8,'#fff6d8e6');
  }
  if(shape==='bee'){
    for(const y of [139,229])mark(`M62 ${y} Q198 ${y+45} 352 ${y}`,null,'#775037af',22);
    for(const [x,y] of [[92,91],[311,95]])ovalAt(x,y,35,18,'#fff9ddbf');
  }
  if(shape==='peach')mark('M201 109Q166 161 204 249Q216 277 199 305',null,'#bb587785',7);
  if(shape==='cake'){
    mark('M65 125Q189 70 333 125V144Q320 170 300 146Q269 190 251 147Q227 182 201 150Q165 185 145 150Q108 180 65 145Z','#fff3d5');
    mark('M62 231Q189 255 333 231M62 254Q189 276 333 254',null,'#ffe4b8',10);
  }
  if(shape==='float'){
    mark('M107 118Q159 138 200 125Q245 110 291 120L273 239Q200 270 127 239Z','#4cc8e49e');
    ovalAt(200,101,94,28,'#fff4d3e8');
    mark('M242 99l20-58',null,rose,13);
  }
  if(shape==='rainbow'){
    for(let i=0;i<5;i++){
      ctx.beginPath();ctx.ellipse(200,239,139-i*14,178-i*15,0,Math.PI,0);
      ctx.strokeStyle=['#ee7491','#face7f','#fff090','#8fdbba','#8abce6'][i];ctx.lineWidth=14;ctx.stroke();
    }
  }
  if(shape==='grapes'){
    for(const [x,y,s] of [[137,137,40],[252,133,43],[116,192,37],[195,180,52],[279,186,42],[153,236,43],[243,238,47],[204,265,34]]){
      ovalAt(x,y,s,s*.83,'#7846b46b');ovalAt(x-s*.29,y-s*.3,s*.42,s*.15,'#f0d0ffac',-.2);
    }
  }
  switch(motif){
    case 'berry':
      if(shape==='berry'){
        for(const [x,y] of [[102,133],[148,116],[252,116],[298,137],[98,184],[304,183],[116,223],[283,223],[154,250],[246,250],[188,275],[213,258]])ovalAt(x,y,3.9,7,cream,-.25);
        mark('M197 108Q155 100 132 62Q176 63 200 82Q201 48 216 40Q231 71 216 86Q255 61 277 66Q253 106 197 108Z',leaf,'#356442');
      } else fruit(ctx,200,114,true);
      break;
    case 'speed':
      for(let i=0;i<3;i++)mark(`M${77+i*18} ${141+i*22}l65 -31`,null,'#fff2c6',8);
      stars(ctx,270,130,20,cream);break;
    case 'nut':case 'acorn':
      mark('M76 146Q103 91 150 106Q169 61 207 75Q240 65 264 109Q314 102 329 158Q206 132 76 160Z',motif==='acorn'?'#875934':'#a76c39');
      if(motif==='acorn') for(let x=115;x<304;x+=25)mark(`M${x} 109l18 37`,null,'#57352e8c',4);
      else for(const x of [125,151,248,272]) mark(`M${x} 136q-15 45 0 88`,null,'#804b3c88',5);
      break;
    case 'flower':case 'violet':case 'wreath':
      if(shape==='flower'&&motif!=='wreath'){
        ovalAt(200,179,73,60,'#ffe493');ovalAt(176,147,27,11,'#fff8cd');
      }else if(motif==='wreath'){
        for(let i=0;i<5;i++)blossom(ctx,109+i*45,145-Math.sin(i*Math.PI/4)*48,['#f2889b','#9db88c','#b696d9','#f4a1ad','#a389ce'][i],.62);
      }else blossom(ctx,200,126,motif==='violet'?'#9060ba':'#f1849d',.82);
      break;
    case 'honey':
      for(const [x,y] of [[177,114],[217,113],[196,143]])mark(`M${x} ${y-17}l15 8v18l-15 8-15-8v-18Z`,'#f8c15c',syrup);
      break;
    case 'candy': case 'swirl':
      ovalAt(200,131,39,25,'#fff2d5ea');
      mark('M169 139Q177 96 216 115Q246 139 212 148Q179 153 188 128Q199 115 213 129',null,rose,7);
      break;
    case 'crown':
      mark('M145 154l-8-47 38 18 25-36 24 36 39-19-8 48Z','#ffc95f','#9e5b38',5);
      ovalAt(200,131,9,13,'#e36793');break;
    case 'bubble':case 'wave':
      if(['boot','cat','chest'].includes(shape)){
        for(const [x,y,r] of [[190,111,16],[215,105,9],[214,126,11]]){
          ovalAt(x,y,r,r,'#418da9');ovalAt(x-3,y-4,r*.32,r*.24,'#fff');
        }
      }
      for(const [x,y,s] of [[131,133,16],[169,116,9],[257,139,21],[291,178,9],[117,212,11],[238,254,12]]){
        ovalAt(x,y,s,s,'#edfbff79');ovalAt(x-4,y-5,s*.35,s*.23,'#fffcebe3');
      }
      if(motif==='wave')mark('M72 216Q132 158 204 215T328 216',null,'#d0ffffbc',13);
      break;
    case 'ice':case 'snow':case 'sugar':
      if(shape==='crystal'){
        mark('M63 139L160 149L239 58M160 149L260 114L327 105M160 149L146 295M160 149L264 292M260 114L264 292M264 292L346 207',null,'#ecfaffcb',5);
        mark('M64 138L120 74L239 58L160 149Z','#fffaff88');
      }
      if(motif!=='sugar'){
        for(const a of [0,Math.PI/3,2*Math.PI/3]){ctx.save();ctx.translate(200,123);ctx.rotate(a);mark('M-28 0H28M-23 0l8 -7M-23 0l8 7M23 0l-8 -7M23 0l-8 7',null,'#f1fcff',4);ctx.restore();}
      }else for(const [x,y,z] of [[125,102,11],[277,125,18],[260,243,15]])stars(ctx,x,y,z,'#fffaff');
      break;
    case 'grapes':
      mark('M200 133Q198 92 168 84Q197 60 218 89Q225 65 256 64Q246 100 203 107',leaf);
      break;
    case 'forest':case 'bread':
      for(let i=0;i<3;i++)mark(`M${135+i*45} 128q17 -25 40 -23`,null,'#aa6d39',8);
      if(motif==='forest')for(const x of [115,278])mark(`M${x} 208l-22 36h44Z`,leaf);break;
    case 'peach':
      mark('M195 120Q176 93 172 78Q192 78 202 98Q225 77 251 79Q245 110 203 117Z',leaf,'#557d51');
      if(shape==='cake')for(const x of [143,202,258])ovalAt(x,143,20,10,'#ff879bab',-.44);
      break;
    case 'floss':
      for(const [x,y,a] of [[112,194,-.2],[163,130,.2],[240,129,-.3],[284,208,.1],[191,249,-.3]])ovalAt(x,y,43,24,'#fff3fac6',a);
      mark('M199 217l12 77',null,'#efcfaa',10);break;
    case 'cloud':
      for(const [x,y] of [[115,183],[162,150],[220,146],[268,150],[304,200]])ovalAt(x,y,36,27,'#f6faff86');break;
    case 'moon':
      if(shape!=='moon')mark('M211 93C158 83 165 159 215 154C196 146 185 117 211 93Z','#fff4b0',syrup,2);
      for(const [x,y,r] of [[106,163,13],[267,133,11],[249,241,13]])stars(ctx,x,y,r,'#fff4c7');break;
    case 'star':
      for(const [x,y,r] of [[198,107,18],[133,156,11],[263,156,11],[152,244,8],[249,244,8]])stars(ctx,x,y,r,'#fffae2');break;
    case 'sprinkle':
      for(let i=0;i<18;i++){const a=(i+.36)*Math.PI/9,x=200+112*Math.cos(a),y=173+91*Math.sin(a);
        ovalAt(x,y,8,3,['#fb83a9','#fff3a3','#ad9af1','#83d7b9'][i%4],a*2);}
      break;
    case 'paw':
      for(const [x,y,rx,ry] of [[103,120,28,35],[169,102,28,33],[235,103,28,34],[298,124,29,34],[198,231,83,46]])ovalAt(x,y,rx,ry,'#f98badb5');
      break;
  }
  ctx.restore();
}

export function crownToy(ctx,shape,motif){
  if(shape==='berry'&&motif==='berry')
    svg(ctx,'M197 108Q155 100 147 66Q176 61 200 82Q201 48 216 44Q231 71 216 86Q250 64 268 69Q253 106 197 108Z',leaf,'#356442');
  if(shape==='peach'&&motif==='peach')
    svg(ctx,'M186 115Q176 93 172 80Q192 78 202 98Q225 77 251 79Q245 110 203 117Z',leaf,'#557d51');
  if(shape==='float')svg(ctx,'M242 99l20-58',null,rose,10);
}
