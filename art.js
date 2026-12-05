import { cameraFor, FIELD, VIEW, worlds } from './worlds.js?v=10';
import { backingFor, fitView, viewFor } from './viewport.js?v=10';
import { HOME_RADIUS, allyCount, forgeRank, fortRank, friendSpot, patrolPins, rallyActive } from './engine.js?v=10';

const { width, height } = FIELD;
const plum = '#56354f';
const cream = '#fff1d9';
const TWO_PI = Math.PI * 2;
const colors = ['#df658b', '#efa34c', '#74c8c1', '#a786d7', '#f48eab', '#8b9cde'];
const enemyColors = { jelly: ['#dfbcf4', '#9a6cc8'], dash: ['#f5bbc8', '#d76789'], guard: ['#b6e0d8', '#5b9c96'], twin: ['#ffdb8c', '#d89853'], mini: ['#fbc1d1', '#ce7d9b'], boss: ['#e3bdf0', '#995ab7'] };

function ellipse(ctx, x, y, rx, ry, fill, edge) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TWO_PI);
  finish(ctx, fill, edge);
}
function finish(ctx, fill, edge) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.stroke(); }
}
function box(ctx, x, y, w, h, r, fill, edge) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  finish(ctx, fill, edge);
}
function polygon(ctx, points, fill, edge) {
  ctx.beginPath();
  for (const [index, [x, y]] of points.entries()) index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  ctx.closePath();
  finish(ctx, fill, edge);
}
function stroke(ctx, points, color, size) {
  ctx.beginPath();
  ctx.lineWidth = size;
  for (const [index, [x, y]] of points.entries()) index ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  finish(ctx, null, color);
}
function star(ctx, x, y, size, fill, edge, tips = 5) {
  const points = Array.from({ length: tips * 2 }, (_, i) => {
    const angle = i * Math.PI / tips - Math.PI / 2, r = i % 2 ? size * .49 : size;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
  polygon(ctx, points, fill, edge);
}
function tone(ctx, top, bottom, from = -35, to = 18) {
  const g = ctx.createLinearGradient(0, from, 0, to);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
function face(ctx, spread, y, happy = false) {
  ellipse(ctx, -spread, y, 2.8, 4.2, plum);
  ellipse(ctx, spread, y, 2.8, 4.2, plum);
  ellipse(ctx, -spread - .5, y - 1.2, .9, 1.2, '#fff5e7');
  ellipse(ctx, spread - .5, y - 1.2, .9, 1.2, '#fff5e7');
  ellipse(ctx, -spread - 5.5, y + 5, 3.4, 1.9, '#f09ca9');
  ellipse(ctx, spread + 5.5, y + 5, 3.4, 1.9, '#f09ca9');
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, y + 4);
  ctx.quadraticCurveTo(0, y + (happy ? 15 : 9), 4, y + 4);
  finish(ctx, happy ? '#973e65' : null, plum);
}
function cat(ctx, x, y, hero, time, moving, power) {
  const step = moving ? Math.sin(time * 20) : 0;
  ellipse(ctx, x, y + 12, 25, 8, '#46384a34');
  ctx.save();
  ctx.translate(x, y - Math.abs(step) * 4);
  ctx.scale(hero ? 1.12 : .88, hero ? 1.12 : .88);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.2;
  const fur = hero ? tone(ctx, '#ffe198', '#eca665') : tone(ctx, '#e5ecd8', '#a0af9f');
  ctx.beginPath();
  ctx.moveTo(-20, 6);
  ctx.quadraticCurveTo(-39, 2, -30, -12 + step * 2);
  ctx.lineWidth = 7;
  finish(ctx, null, hero ? '#d88b53' : '#899f91');
  ctx.lineWidth = 2;
  ellipse(ctx, 0, 2, 19, 17, fur, plum);
  if (hero) polygon(ctx, [[-14,-9], [12,-9], [21,10], [10,14], [-2,11], [-23,14]], tone(ctx, '#ee88a0', '#b54369'), plum);
  ellipse(ctx, -10, 12 + step * 3, 7.5, 5.5, cream, plum);
  ellipse(ctx, 10, 12 - step * 3, 7.5, 5.5, cream, plum);
  polygon(ctx, [[-22,-18], [-26,-43], [-7,-32], [9,-32], [26,-43], [23,-18]], fur, plum);
  polygon(ctx, [[-21,-25], [-22,-37], [-12,-30]], '#f3a3aa');
  polygon(ctx, [[21,-25], [22,-37], [12,-30]], '#f3a3aa');
  ellipse(ctx, 0, -20, 25, 19, fur, plum);
  ellipse(ctx, 0, -14, 17, 11, cream);
  for (const i of [-1, 0, 1]) {
    stroke(ctx, [[i * 7, -35], [i * 5, -30]], hero ? '#c77a45' : '#839388', 2.3);
  }
  face(ctx, 9, -20, true);
  ellipse(ctx, 0, -16, 2.1, 1.4, '#b56f76');
  for (const side of [-1, 1]) {
    stroke(ctx, [[side * 16,-14], [side * 25,-16]], plum, 1.35);
    stroke(ctx, [[side * 16,-11], [side * 25,-10]], plum, 1.35);
  }
  ctx.lineWidth = 2;
  if (hero) {
    ctx.save();
    ctx.rotate(-.12);
    polygon(ctx, [[-15,-35], [-19,-52], [-9,-46], [0,-56], [8,-46], [17,-52], [14,-36]], tone(ctx, '#fff0a2', '#e7a747', -56, -35), plum);
    ellipse(ctx, 0,-45,3.5,4.5,'#b74473', plum);
    ctx.restore();
    stroke(ctx, [[23,1], [36,-23]], '#a76842', 4);
    star(ctx, 37,-24, power > 2 ? 10 : 8, '#ffe487', plum);
  } else {
    polygon(ctx, [[5,-3],[24,-3],[23,9],[15,17],[7,9]], '#76b9a5', plum);
    star(ctx, 15,5,5,cream,null,4);
  }
  ctx.restore();
}
function jelly(ctx, enemy, time, area, soft) {
  const { x, y, radius: r, type } = enemy;
  const [light, dark] = enemyColors[type];
  const wave = soft ? 0 : Math.sin(time * 8 + enemy.id * .8) * .10;
  ellipse(ctx, x, y + r * .37, r * 1.07, r * .29, '#47394b37');
  if (enemy.cue > 0) {
    ctx.save();
    ctx.globalAlpha = soft ? .75 : .44 + .2 * Math.sin(time * 12);
    ctx.lineWidth = 4;
    ellipse(ctx, x, y, r + 11, r + 11, null, '#fff1a0');
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((1 + wave) * r / 23, (1 - wave) * r / 23);
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-23,10);
  ctx.bezierCurveTo(-27,5,-23,-8,-15,-16);
  ctx.bezierCurveTo(-6,-27,8,-26,17,-15);
  ctx.bezierCurveTo(22,-8,25,-2,25,8);
  ctx.bezierCurveTo(26,17,15,18,7,15);
  ctx.bezierCurveTo(0,19,-3,15,-11,16);
  ctx.bezierCurveTo(-18,19,-24,15,-23,10);
  const bottom = type === 'boss' ? colors[area] : dark;
  finish(ctx, enemy.hit > 0 ? '#fff0d2' : tone(ctx, light, bottom, -24, 18), plum);
  ellipse(ctx,-9,-13,7,3.4,'#fffcf36d');
  ellipse(ctx,0,-17,2.5,1.8,'#fffcf37d');
  face(ctx, type === 'twin' ? 10 : 7, -2, true);
  if (type === 'dash') {
    stroke(ctx,[[-28,-1],[-37,-1]],'#f7f0da',2);
    stroke(ctx,[[-27,5],[-40,6]],'#f7f0da',2);
  }
  if (type === 'guard') polygon(ctx, [[-15,-18],[0,-24],[15,-18],[12,-12],[-12,-12]], '#fff0ba', plum);
  if (type === 'twin') {
    ellipse(ctx, -21, 9, 4, 4, '#f7ca77', plum);
    ellipse(ctx, 21, 9, 4, 4, '#f7ca77', plum);
  }
  if (type === 'boss') {
    star(ctx, 0,-23,11,'#fff0a4',plum);
    ellipse(ctx,0,-23,3,3,colors[area],plum);
  }
  ctx.restore();
  if (enemy.hp !== enemy.max || type === 'boss') {
    const meter = type === 'boss' ? 90 : r * 1.6;
    box(ctx, x - meter / 2, y + r * .63, meter, 5, 3, '#583955b4');
    if (enemy.hp > 0) box(ctx, x - meter / 2, y + r * .63, meter * (enemy.hp / enemy.max), 5, 3, '#fce39b');
  }
}
function flower(ctx, x, y, color, s) {
  for (let i = 0; i < 5; i++) {
    const angle = i * TWO_PI / 5;
    ellipse(ctx, x + Math.cos(angle) * s, y + Math.sin(angle) * s, s * .65, s * .65, color);
  }
  ellipse(ctx, x, y, s * .55, s * .55, '#f0b55f');
}
function coin(ctx, x, y, width, time) {
  const squish = .64 + .36 * Math.abs(Math.cos(time * 4 + x));
  ctx.lineWidth = 2;
  ellipse(ctx, x, y + 4, width * .87, width * .28, '#503d462c');
  ellipse(ctx, x, y - 2, width * squish, width, '#ffd773', '#9e633a');
  ellipse(ctx, x, y - 2, width * .59 * squish, width * .64, '#ffeaa8', '#e5a750');
}
function scenery(ctx, area, width = 600, height = 650) {
  const world = worlds[area];
  ctx.fillStyle = tone(ctx, world.sky, world.lawn, 0, 155);
  ctx.fillRect(0, 0, width, height);
  ellipse(ctx, area % 2 ? 470 : 115, 70, 37, 37, area === 5 ? '#fff2ca' : '#fff0ae');
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, i * 76, 105 + i % 3 * 22, 114, 49, i % 2 ? world.lawn : world.edge);
  }
  ctx.fillStyle = world.lawn;
  ctx.fillRect(0, 119, width, height - 119);
  ctx.beginPath();
  ctx.moveTo(257,60);
  ctx.bezierCurveTo(447,167,220,270,313,349);
  ctx.bezierCurveTo(387,431,397,452,451,650);
  ctx.lineTo(145,650);
  ctx.bezierCurveTo(202,454,316,435,218,338);
  ctx.bezierCurveTo(99,216,365,162,204,68);
  ctx.closePath();
  finish(ctx, world.path);
  for (let i = 0; i < 190; i++) {
    const x = (i * 113 + 31) % width, y = 115 + (i * 83) % (height - 115);
    if (x > 149 && x < 433) {
      if (i % 5 === 0) ellipse(ctx, x, y, 5, 1.7, '#6c4d492b');
    } else if (i % 7 === 0) {
      flower(ctx, x, y, ['#fff1df','#f5b5c0','#e9d4fb'][i % 3], 3 + i % 3);
    } else {
      ellipse(ctx, x, y, 5 + i % 5, 2.0, world.edge + '67');
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? width - (i % 3 * 17 + 26) : i % 3 * 19 + 27;
    const y = 150 + Math.floor(i / 2) * 135;
    ellipse(ctx,x,y + 15,34,8,'#4b4c3f39');
    box(ctx,x - 5,y - 13,10,29,3,'#96715e');
    ellipse(ctx,x,y - 16,25,29,world.edge);
    ellipse(ctx,x - 6,y - 22,17,22,world.lawn);
    flower(ctx,x + 6,y - 16,i % 2 ? '#f8b1c5' : '#f7e7be',5);
  }
}
function illustratedScenery(ctx, area, image) {
  for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) {
    ctx.save();
    ctx.translate(width / 2, row ? height : 0);
    ctx.scale(col ? -1 : 1, row ? -1 : 1);
    ctx.drawImage(image, -width / 2, 0, width / 2, height / 2);
    ctx.restore();
  }
  const grades = ['#fff2d4', '#ecab50', '#75d8d0', '#aa9cda', '#e18fc2', '#6866b5'];
  const strengths = [.12,.29,.43,.42,.44,.52];
  ctx.save();
  ctx.globalAlpha = strengths[area];
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = grades[area];
  ctx.fillRect(0, 0, width, height);
  if (area === 5) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = '#b0b7ea';
    ctx.globalAlpha = .65;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
  for (let i = 0; i < 10; i++) {
    const x = i % 2 ? width - 30 - i % 3 * 16 : 30 + i % 3 * 16, y = 40 + i * 60;
    ctx.lineWidth = 1.6;
    if (area === 2) {
      ellipse(ctx, x, y, 10, 7, '#d6f6efcc', '#6b9d98aa');
      ellipse(ctx, x - 3, y - 2, 3, 2, '#fff8df');
    } else if (area === 5 || area === 1) {
      star(ctx, x, y, 7 + i % 3, area === 5 ? '#fff0c7b8' : '#f7c96ea6', null, area === 5 ? 4 : 6);
    } else {
      flower(ctx, x, y, ['#f691a9', '#f7c96e', '#a0ddd8', '#be9ae4', '#f8adde'][area], 3 + i % 2);
    }
  }
}
function castle(ctx, area, danger) {
  const roof = ['#9e80c1','#ba875f','#699eab','#9877b3','#bb759f','#8171aa'][area];
  const wall = danger ? '#ffe0dd' : '#fff0d0';
  ellipse(ctx,300,626,151,20,'#53424b49');
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  box(ctx,188,558,224,72,12,wall,'#a57870');
  for (let i = 0; i < 7; i++) box(ctx,190 + i * 32,549,20,17,4,wall,'#a57870');
  box(ctx,191,556,217,12,4,wall);
  for (const x of [192,408]) {
    box(ctx,x - 29,552,58,76,8,wall,'#a57870');
    polygon(ctx,[[x - 36,553],[x - 16,531],[x,510],[x + 16,531],[x + 36,553]],roof,plum);
    stroke(ctx,[[x,510],[x,491]],plum,2.4);
    polygon(ctx,[[x,492],[x + 26,498],[x,505]],'#ed8da9',plum);
    box(ctx,x - 8,567,16,26,8,'#ab8197','#79566a');
    stroke(ctx,[[x - 6,580],[x + 6,580]],'#f4c8b0',1.8);
  }
  box(ctx,270,576,60,53,22,'#a16683','#724d67');
  box(ctx,280,583,40,46,17,'#d89998','#925975');
  stroke(ctx,[[300,584],[300,625]],'#a56883',2);
  star(ctx,300,566,10,'#f6c46e','#b17b60',4);
}
const spriteTiles = { hero: 0, friend: 1, jelly: 2, dash: 3, guard: 4, boss: 5, twin: 3, mini: 2 };
const CELL = 192;
function blit(ctx, atlas, kind, x, y, size, phase = 0, squash = 0) {
  const index = spriteTiles[kind], sx = (index % 3) * CELL, sy = Math.floor(index / 3) * CELL;
  ellipse(ctx, x, y + size * .15, size * .33, size * .105, '#36283d40');
  const w = size * (1 + squash), h = size / (1 + squash);
  ctx.drawImage(atlas, sx, sy, CELL, CELL, x - w / 2, y + size * .21 - h + phase, w, h);
}
function spriteEnemy(ctx, atlas, enemy, time, soft, area) {
  const { x, y, type, radius } = enemy;
  const size = radius * (type === 'boss' ? 3.06 : 2.62);
  if (enemy.cue > 0) {
    ctx.lineWidth = 3.5;
    ellipse(ctx, x, y - size * .1, size * .42, size * .42, null, '#fff4be');
  }
  const squash = soft ? 0 : Math.sin(time * 10 + enemy.id) * .06 + Math.max(0, enemy.hit) * .93;
  blit(ctx, atlas, type, x, y, size, soft ? 0 : Math.sin(time * 8 + enemy.id) * 2, squash);
  if (enemy.elite) {
    ctx.lineWidth = 3;
    ellipse(ctx, x, y + size * .14, size * .43, size * .15, null, '#fff4a5');
    star(ctx, x, y - size * .70, 9, '#ffe69c', plum, 4);
  }
  if (enemy.rush && enemy.elite) {
    const r=radius*.77;
    ctx.lineWidth=2.4;
    ellipse(ctx,x,y-size*.14,r,r*.54,null,'#ffecad');
    star(ctx,x-r*.8,y+size*.14,7,'#f8d092','#9a486b',4);
    star(ctx,x+r*.8,y+size*.14,7,'#f8d092','#9a486b',4);
  }
  if (type === 'twin') {
    for (const side of [-1, 1]) ellipse(ctx, x + side * radius * .65, y + 3, 5, 5, '#ffdb95', plum);
  }
  if (type === 'boss' && area > 0) {
    ctx.lineWidth = 1.4;
    star(ctx, x, y - size * .59, 8.5, colors[area], '#fff2cd', 4);
  }
  if (enemy.hp !== enemy.max || type === 'boss') {
    const w = type === 'boss' ? 103 : radius * 1.6;
    box(ctx, x - w / 2, y + size * .19, w, 5, 3, '#583955d9');
    if (enemy.hp > 0) box(ctx, x - w / 2, y + size * .19, w * enemy.hp / enemy.max, 5, 3, '#ffe594');
  }
}
function drawBurst(ctx, effects, soft) {
  for (const ring of effects.rings) {
    const big = ring.style === 'burst';
    const progress = Math.max(0,Math.min(1,1-ring.life/(big ? .84 : .55)));
    const r = soft ? ring.radius : ring.radius * (1 - (1 - progress) ** 2.5) + 4;
    ctx.save();
    ctx.globalAlpha = Math.min(1, ring.life * (big ? 2.3 : 3));
    if (big && !soft) {
      const { x, y } = ring;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 1.36);
      glow.addColorStop(0, '#fff9d8c4');
      glow.addColorStop(.43, '#ffdfb99c');
      glow.addColorStop(.71, '#ef8cd29c');
      glow.addColorStop(1, '#ef8cd200');
      ellipse(ctx, x, y, r * 1.36, r * 1.36, glow);
      ctx.lineWidth = 12 * (1 - progress) + 3;
      ellipse(ctx, x, y, r, r, null, '#fff2aa');
      ctx.lineWidth = 4;
      ellipse(ctx, x, y, r * .82, r * .82, null, '#fc9ddc');
      ellipse(ctx, x, y, r * 1.10, r * 1.10, null, '#dca8ff');
      for (let i = 0; i < 22; i++) {
        const a = i * TWO_PI / 22 + progress * .45;
        const reach = r * (i % 3 === 0 ? 1.20 : .83) + progress * 35;
        const tip = [x + Math.cos(a) * reach, y + Math.sin(a) * reach];
        if (i % 3 === 0) stroke(ctx, [
          [x + Math.cos(a) * reach * .72, y + Math.sin(a) * reach * .72], tip,
        ], '#fff6bd', 3);
        star(ctx, ...tip, (1 - progress * .58) * (i % 3 === 0 ? 18 : 10),
          ['#fff4b1','#fca3d5','#cfe8ff'][i % 3], '#9a609b', i % 2 ? 4 : 5);
      }
      if (progress < .58) star(ctx, x, y, 56 * (1 - progress), '#fff7cb', '#e6a1ce', 5);
    } else {
      ctx.lineWidth = big ? 5 : soft ? 3 : 7;
      ellipse(ctx, ring.x, ring.y, r, r, '#eca2e127', ring.color || '#ffe2a6');
      if (big) {
        ctx.lineWidth = 2.5;
        ellipse(ctx, ring.x, ring.y, r * .82, r * .82, null, '#fff2aa');
      } else if (!soft) {
        for (let i = 0; i < 12; i++) {
          const a = i * TWO_PI / 12 + progress * .4;
          star(ctx, ring.x + Math.cos(a) * r, ring.y + Math.sin(a) * r, 8 + i % 3, '#fff3cf', '#9f588a', 4);
        }
      }
    }
    ctx.restore();
  }
}

function drawShot(ctx, shot, soft) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, shot.life * 7);
  const { x, y, tx, ty, color, style } = shot;
  if (style === 'bolt' && !soft) {
    const points = [[x,y]];
    for (let i = 1; i < 6; i++) {
      const offset = (i % 2 ? 1 : -1) * 8;
      points.push([x + (tx - x) * i / 6 + offset, y + (ty - y) * i / 6 - offset]);
    }
    points.push([tx,ty]);
    stroke(ctx, points, '#685aa5', 7);
    stroke(ctx, points, color, 3.5);
  } else {
    stroke(ctx, [[x,y],[tx,ty]], style === 'leaf' ? '#65ad9d' : '#b478a7', soft ? 3 : 5.5);
    stroke(ctx, [[x,y],[tx,ty]], color, soft ? 1.6 : 3);
  }
  if (style === 'leaf') ellipse(ctx, tx, ty, 7, 3.5, color, '#548b7f');
  else if (style === 'ward') { ctx.lineWidth = 2.5; ellipse(ctx, tx, ty, 12, 12, null, color); }
  else star(ctx, tx, ty, soft ? 5 : style === 'bolt' ? 10 : 7, color, null, style === 'bolt' ? 4 : 5);
  ctx.restore();
}
function drawOrbit(ctx, player, elapsed, power, blessed, soft) {
  if (power < 2 && !blessed) return;
  ctx.save();
  ctx.lineWidth = 1.5;
  for (let i = 0; i < (blessed ? 3 : 2); i++) {
    const a = (soft ? .35 : elapsed * 2.8) + i * TWO_PI / (blessed ? 3 : 2);
    star(ctx, player.x + Math.cos(a) * 62, player.y + Math.sin(a) * 48 - 19, blessed ? 11 : 7,
      blessed ? '#ffe6a2' : '#b4eede', '#6c467b', 5);
  }
  ctx.restore();
}
function defenseGround(ctx, area) {
  const { x, y } = FIELD.gate, world = worlds[area];
  ctx.save();
  ctx.lineCap = 'round';
  for (const [[px, py], [m1, n1], [m2, n2]] of [
    [[x, 6], [x + 92, y * .26], [x - 80, y * .63]],
    [[width - 5, y], [width - 220, y + 97], [x + 210, y - 45]],
    [[x, height - 6], [x - 110, height - 220], [x + 83, y + 270]],
    [[5, y], [240, y - 99], [x - 245, y + 70]],
  ]) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.bezierCurveTo(m1, n1, m2, n2, x, y);
    ctx.lineWidth = 94;
    ctx.strokeStyle = world.edge + '9b';
    ctx.stroke();
    ctx.lineWidth = 78;
    ctx.strokeStyle = world.path + 'df';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 20]);
    ctx.strokeStyle = '#fff0ca8c';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.lineWidth = 4;
  ellipse(ctx, x, y, HOME_RADIUS, HOME_RADIUS, world.path + 'c2', '#fff3bd');
  ctx.lineWidth = 1.8;
  ctx.setLineDash([7, 12]);
  ellipse(ctx, x, y, HOME_RADIUS - 10, HOME_RADIUS - 10, null, '#ab795694');
  ctx.restore();
}

function flight(ctx, part, player, soft) {
  const bank = part.style === 'bank', spill = part.style === 'spill', stationaryTarget = bank || spill;
  const time = 1 - part.life / part.duration;
  const t = time ** (bank ? 1.05 : 1.65);
  const tx = stationaryTarget ? part.tx : player.x, ty = stationaryTarget ? part.ty : player.y - 17;
  const bend = soft ? 0 : Math.sin(time * Math.PI);
  const spread = ((part.i % 2 ? -1 : 1) * (20 + part.i * 5)) * bend;
  const x = part.x + (tx - part.x) * t + (stationaryTarget ? spread : 0);
  const y = part.y + (ty - part.y) * t - bend * (bank ? 62 + part.i * 4 : 27);
  ctx.save();
  ctx.globalAlpha = Math.min(1, part.life * 9);
  if (!soft) {
    ellipse(ctx, x - (tx - part.x) * .10, y + 9, 8, 8, '#ffdf7d92');
    star(ctx, x + (part.i % 2 ? 12 : -12), y - 9, bank ? 11 : 8, '#fff3b5', null, 4);
  }
  coin(ctx, x, y, bank ? 11 : 9, soft ? 0 : 1.5 * time + part.i);
  ctx.restore();
}

function patrolGlow(ctx, pin, elapsed, visited, soft) {
  const t = elapsed * 3.6 + pin.bit;
  const bob = soft ? 0 : Math.sin(t) * 7;
  const x = pin.x, y = pin.y - 43 + bob;
  ctx.save();
  ctx.lineWidth = 3;
  ellipse(ctx,x,pin.y-2,visited?32:45,visited?13:19,visited?'#a3e8bd59':'#fff2ac72',visited?'#6ac4a9':'#bd7e34');
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  if (visited) {
    star(ctx,x,y,21,'#9be8c1','#3a5f55',5);
    ctx.lineWidth = 3;
    stroke(ctx,[[x-8,y],[x-2,y+6],[x+8,y-6]],'#295b4e',3);
  } else {
    const pulse = soft ? 1 : 1 + Math.sin(t * 1.35) * .065;
    ellipse(ctx,x,y,48,48,'#ffe18c56');
    ellipse(ctx,x,y,37,37,'#fff8b65f');
    star(ctx,x,y,33*pulse,'#ffe66b','#673650',5);
    star(ctx,x-2,y-2,22*pulse,'#fff4ac',null,5);
    for (let i=0;i<5;i++) {
      const a = i* TWO_PI/5 + (soft ? -.45 : t*.42);
      const shine = soft ? .85 : .65 + .35*Math.cos(t*2.3+i*2.1);
      ctx.globalAlpha = shine;
      const r = 45 + (soft ? 0 : Math.sin(t+i)*6);
      star(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,5+shine*7,'#fff9c9','#996164',4);
    }
  }
  ctx.restore();
}

function patrolPointer(ctx, pin, frame, elapsed, soft) {
  const { cx, cy, w, h, scale } = frame;
  const tx = pin.x, ty = pin.y - 43, dx = tx-cx-w*.5, dy = ty-cy-h*.5;
  const mx = Math.min(106,w*.24), my = Math.min(128,h*.25);
  const ratio = Math.min(1,(w*.5-mx)/(Math.abs(dx)||1),(h*.5-my)/(Math.abs(dy)||1));
  const x = cx+w*.5 + dx*ratio;
  let y = cy+h*.5 + dy*ratio;
  if ((x-cx)*scale > w*scale-190)
    y = Math.max(cy+Math.min(134/scale,h*.34),Math.min(y,cy+h-Math.min(155/scale,h*.34)));
  const angle = Math.atan2(ty-y,tx-x);
  ctx.save();
  ctx.lineWidth = 3;
  ellipse(ctx,x,y,22,22,'#583650','#fff0aa');
  star(ctx,x,y,(soft?13:13+Math.sin(elapsed*6+pin.bit)*1.5),'#ffe56c',null,5);
  ctx.translate(x,y);
  ctx.rotate(angle);
  polygon(ctx,[[19,-9],[32,0],[19,9]],'#ffe783','#5e3b53');
  ctx.restore();
}

function mapDrawer(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, pad = 12;
  const mx = x => pad + x / width * (w - pad * 2), my = y => pad + y / height * (h - pad * 2);
  return (run, cx, cy, view, soft) => {
    const x = mx(FIELD.gate.x), y = my(FIELD.gate.y);
    ctx.clearRect(0, 0, w, h);
    stroke(ctx, [[x, pad], [x, h - pad]], '#f3ddb07a', 5);
    stroke(ctx, [[pad, y], [w - pad, y]], '#f3ddb07a', 5);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f4e9dc88';
    ctx.strokeRect(mx(cx), my(cy), mx(view.width) - pad, my(view.height) - pad);
    for (const drop of run.drops) ellipse(ctx, mx(drop.x), my(drop.y), 2.2, 2.2, '#ffe49d');
    for (const enemy of run.enemies) ellipse(ctx, mx(enemy.x), my(enemy.y),
      enemy.type === 'boss' ? 7 : 3.2, enemy.type === 'boss' ? 7 : 3.2, enemy.type === 'boss' ? '#ff7fba' : '#f68d7e');
    star(ctx, x, y, 12, '#ffdaa1', '#433248', 4);
    if (run.waveTime >= 4 && !rallyActive(run)) for (const pin of patrolPins(run)) {
      const x = mx(pin.x), y = my(pin.y), visited = run.patrolMask & pin.bit;
      ctx.lineWidth = 2;
      if (!visited) ellipse(ctx,x,y,15,15,'#805555','#ffe687');
      star(ctx,x,y,visited?10:soft?12:12+Math.sin(run.elapsed*5+pin.bit),visited?'#91e8c8':'#ffe976','#523049',5);
      if (visited) stroke(ctx,[[x-4,y],[x-1,y+3],[x+4,y-3]],'#28524b',2);
    }
    ellipse(ctx, mx(run.player.x), my(run.player.y), 6, 6, '#c1fff0', '#2b554b');
  };
}
function castleDetails(ctx,run,soft){
  const {x,y}=FIELD.gate,rank=forgeRank(run,'castle'),pulse=soft?0:Math.sin(run.elapsed*3)*3;
  if(rank>=2){
    for(const side of [-1,1]){
      const x1=x+side*95,y1=y-88;
      stroke(ctx,[[x1,y1-23],[x1,y1+19]],'#74465e',4);
      polygon(ctx,[[x1,y1-20],[x1+side*30,y1-17+pulse],[x1+side*24,y1-6+pulse],[x1,y1-6]],rank>=8?'#ae9aff':'#f5a79e',plum);
      star(ctx,x1+side*11,y1-12+pulse,5,'#fff0a0',null,4);
    }
  }
  if(rank>=5){
    for(const side of [-1,1]){
      const x1=x+side*103,y1=y+38;
      ellipse(ctx,x1,y1+13,18,7,'#53354d5d');
      box(ctx,x1-11,y1-12,22,27,6,rank>=12?'#e4d8ff':'#ffe1bd','#925d70');
      star(ctx,x1,y1-12,12,rank>=12?'#b1fff0':'#ffc88c','#7a5f9d',4);
    }
  }
  if(rank>=9) {
    ctx.lineWidth=3;
    ellipse(ctx,x,y,HOME_RADIUS-2,HOME_RADIUS-2,'#c8a7f53a','#b8a7fdb0');
  }
  if(rank>=13) star(ctx,x,y-134+pulse,22,'#fff19a','#9e6587',5);
  if(rallyActive(run)){
    ctx.lineWidth=5;
    ellipse(ctx,x,y,HOME_RADIUS+9,HOME_RADIUS+9,null,'#84f2d9');
  }
}
function allyGear(ctx,spot,rank,extra){
  if(rank>=4||extra){
    const x=spot.x+19,y=spot.y-6;
    polygon(ctx,[[x-12,y-11],[x+2,y-15],[x+13,y-9],[x+12,y+5],[x+1,y+16],[x-10,y+7]],extra?'#91f5db':rank>=9?'#c6b0fc':'#fbd698','#705067');
    star(ctx,x+1,y-.5,5,rank>=7||extra?'#fff8bd':'#965778',null,4);
  }
  if(rank>=7){
    const x=spot.x,y=spot.y-61;
    polygon(ctx,[[x-14,y+8],[x-13,y-3],[x-6,y+1],[x,y-8],[x+6,y+1],[x+13,y-3],[x+14,y+8]],rank>=10?'#ffdb80':'#d7edff',plum);
    if(rank>=10) star(ctx,x,y+1,4,'#ea98c2',null,4);
  }
}
export function renderer(canvas, invalidate, minimap) {
  const drawMap = mapDrawer(minimap);
  const ctx = canvas.getContext('2d', { alpha:false });
  const landscape = document.createElement('canvas');
  landscape.width = width;
  landscape.height = height;
  let painted = -1, view = VIEW, shown = null;
  let compactPixels = false, lastMapAt = -Infinity, uiScale = 1;
  const garden = new Image();
  let gardenReady = false;
  garden.addEventListener('load', () => {
    gardenReady = true;
    painted = -1;
    invalidate();
  }, { once: true });
  garden.src = new URL('./assets/garden-v2.webp', import.meta.url).href;
  const loadSprite = filename => {
    const image = new Image();
    image.addEventListener('load', invalidate, { once: true });
    image.src = new URL('./assets/' + filename, import.meta.url).href;
    return image;
  };
  const atlas = loadSprite('battle-atlas.webp');
  const keep = loadSprite('castle-v2.webp');
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    const expand = getComputedStyle(canvas).getPropertyValue('--expand-camera').trim() === '1';
    const next = viewFor(w, h, expand);
    const pixels = backingFor(w, h, next, window.devicePixelRatio || 1, expand);
    const changed = canvas.width !== pixels.width || canvas.height !== pixels.height ||
      Math.abs(next.width - view.width) > .01 || Math.abs(next.height - view.height) > .01;
    if (canvas.width !== pixels.width) canvas.width = pixels.width;
    if (canvas.height !== pixels.height) canvas.height = pixels.height;
    view = next;
    uiScale = fitView(w,h,view).scale;
    compactPixels = expand;
    if (changed) lastMapAt = -Infinity;
    return changed;
  };
  function draw(run, effects, soft, moving = false) {
    if (!run) return;
    if (painted !== run.area) {
      const land = landscape.getContext('2d');
      if (gardenReady) illustratedScenery(land, run.area, garden);
      else {
        land.save();
        land.scale(width / 600, height / 650);
        scenery(land, run.area);
        land.restore();
      }
      defenseGround(land, run.area);
      painted = run.area;
    }
    const camera = cameraFor(run.player, view);
    shown = { view, camera };
    const { x: cx, y: cy } = camera;
    const logicalScale = canvas.width / view.width, sy = canvas.height / view.height;
    ctx.setTransform(logicalScale, 0, 0, sy, -cx * logicalScale, -cy * sy);
    ctx.drawImage(landscape, cx, cy, view.width, view.height, cx, cy, view.width, view.height);
    const { x: gx, y: gy } = FIELD.gate;
    const visible = (x, y, margin = 120) => x >= cx - margin && x <= cx + view.width + margin && y >= cy - margin && y <= cy + view.height + margin;
    const spritesReady = atlas.complete && atlas.naturalWidth > 0;
    const layers = [];
    if (visible(gx, gy, 185)) layers.push({ y: gy + 32, draw: () => {
      castleDetails(ctx,run,soft);
      if (keep.complete && keep.naturalWidth > 0) {
        const foot = gy + 42, h = 155, w = keep.naturalWidth * h / keep.naturalHeight;
        ellipse(ctx, gx, foot - 4, w * .48, 15, '#57413e4d');
        ctx.drawImage(keep, gx - w / 2, foot - h, w, h);
      } else {
        ctx.save();
        ctx.translate(gx - 177, gy + 42 - 630 * .59);
        ctx.scale(.59, .59);
        castle(ctx,run.area,effects.impact > 0);
        ctx.restore();
      }
      if (effects.impact > 0) {
        ctx.lineWidth = 5;
        ellipse(ctx, gx, gy, HOME_RADIUS, HOME_RADIUS, null, '#de6477');
      }
    } });
    for(const tap of effects.taps) if(visible(tap.x,tap.y,40)){
      const t=Math.max(0,1-tap.life/.50), r=soft?17:12+t*30;
      ctx.save();
      ctx.globalAlpha=Math.min(1,tap.life*3);
      ctx.lineWidth=3;
      ellipse(ctx,tap.x,tap.y,r,r*.61,tap.home?'#ffe69f8f':'#fdf4ff91','#754972');
      if(!soft) ellipse(ctx,tap.x,tap.y,r*1.2,r*.70,null,'#fff3b3');
      star(ctx,tap.x,tap.y-9,soft?7:10+t*3,tap.home?'#fff08e':'#fff1fc','#94637d',4);
      ctx.restore();
    }
    drawBurst(ctx, effects, soft);
    const pins = run.waveTime>=4&&!rallyActive(run) ? patrolPins(run) : [];
    const isOnscreen = pin => {
      const x=pin.x-cx, y=pin.y-43-cy;
      if (x<20 || x>view.width-20 || y<20 || y>view.height-20) return false;
      const right = (view.width-x)*uiScale, top = y*uiScale, bottom = (view.height-y)*uiScale;
      // On expanded layouts, replace a star covered by the map/controls
      // with its arrow instead of drawing an objective behind a button.
      return !compactPixels || !((right<145 && top<125) || (right<180 && bottom<142));
    };
    for(const pin of pins) if(isOnscreen(pin))
      patrolGlow(ctx,pin,run.elapsed,Boolean(run.patrolMask&pin.bit),soft);
    for (const drop of run.drops) if (drop.age >= (drop.landing || 0) && visible(drop.x, drop.y, 20)) coin(ctx,drop.x,drop.y,drop.value > 1 ? 13 : 10,soft ? 0 : run.elapsed);
    for (const enemy of run.enemies) if (visible(enemy.x, enemy.y, enemy.type === 'boss' ? 190 : 105)) layers.push({
      y: enemy.y, draw: () => {
        if (spritesReady) spriteEnemy(ctx,atlas,enemy,run.elapsed,soft,run.area);
        else jelly(ctx,enemy,run.elapsed,run.area,soft);
      },
    });
    const helpers = (count, guard, extra=false) => {
      for (let i = 0; i < count; i++) {
        const spot = friendSpot(i+(extra?3:0), guard);
        if (!visible(spot.x, spot.y)) continue;
        layers.push({ y: spot.y, draw: () => {
          if (spritesReady) blit(ctx,atlas,'friend',spot.x,spot.y,guard ? 77 : 87);
          else cat(ctx,spot.x,spot.y,false,run.elapsed,false,0);
          if (guard) star(ctx, spot.x, spot.y - 61, 8, extra?'#abffe7':'#ffe187', plum, 4);
          if(!guard||extra)allyGear(ctx,spot,forgeRank(run,'friend'),extra);
        } });
      }
    };
    helpers(allyCount(run),false);
    helpers(fortRank(run.deposited),true);
    if(rallyActive(run))helpers(2,true,true);
    const p = run.player;
    const traveling = Math.hypot(p.tx - p.x, p.ty - p.y) > 3;
    if (traveling && !moving) {
      ctx.lineWidth = 2;
      ellipse(ctx, p.tx, p.ty, 15, 7, '#fff7da72', '#93669b');
    }
    moving ||= traveling;
    if(moving&&!soft){
      // A light, deterministic puff, away from the target so it never looks tappable.
      const theta=Math.atan2(p.ty-p.y,p.tx-p.x);
      for(let i=0;i<3;i++){
        const cycle=(run.elapsed*4+i/3)%1, d=20+cycle*36;
        ctx.save();ctx.globalAlpha=(1-cycle)*.44;
        ellipse(ctx,p.x-Math.cos(theta)*d,p.y-Math.sin(theta)*d+9,6+cycle*7,4+cycle*4,'#fff4d7');
        ctx.restore();
      }
    }

    layers.push({ y: p.y, draw: () => {
      drawOrbit(ctx, p, run.elapsed, run.power, run.blessing > 0, soft);
      if (spritesReady) {
        const phase = !soft && moving ? Math.abs(Math.sin(run.elapsed * 18)) * -7 : 0;
        blit(ctx,atlas,'hero',p.x,p.y,112,phase);
      } else cat(ctx,p.x,p.y,true,run.elapsed,moving && !soft,run.power);
    } });
    for (const layer of layers.sort((a, b) => a.y - b.y)) layer.draw();
    for (const shot of effects.beams) drawShot(ctx, shot, soft);
    for (const part of effects.coins) flight(ctx, part, p, soft);
    for(const spark of effects.sparks) if(visible(spark.x,spark.y,40)){
      const t=Math.max(0,1-spark.life/.24);
      const r=soft?8:8+t*20, x=spark.x,y=spark.y;
      ctx.save();ctx.globalAlpha=Math.min(.88,spark.life*6);
      if(!soft){
        ctx.lineWidth=2;
        ellipse(ctx,x,y,r*1.10,r*.75,null,spark.shell?'#e7f9ff':spark.color);
        for(let i=0;i<3;i++){
          const a=i*TWO_PI/3-.35;
          star(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(2,5*(1-t)),spark.shell?'#aceeff':'#fff8ce','#8c5b83',4);
        }
      }
      star(ctx,x,y,soft?5:11*(1-t)+3,'#fff8da',spark.shell?'#436b91':'#9a637e',4);
      ctx.restore();
    }
    if(effects.impact>0&&visible(gx,gy,180)){
      const t=Math.max(0,1-effects.impact/.27);
      ctx.save();ctx.globalAlpha=Math.min(.78,effects.impact*3.5);
      ctx.lineWidth=soft?3:6;
      ellipse(ctx,gx,gy,HOME_RADIUS+(soft?0:t*35),HOME_RADIUS+(soft?0:t*35),null,'#d95772');
      if(!soft)for(let i=0;i<6;i++){
        const a=i*TWO_PI/6+t*.26,d=125+t*48;
        star(ctx,gx+Math.cos(a)*d,gy+Math.sin(a)*d,7-t*3,'#ffd5d5','#a5496b',4);
      }
      ctx.restore();
    }

    if (!compactPixels || run.elapsed < lastMapAt || run.elapsed - lastMapAt >= 1/15) {
      drawMap(run, cx, cy, view, soft);
      lastMapAt = run.elapsed;
    }
    for(const pin of pins) if (!(run.patrolMask&pin.bit) && !isOnscreen(pin))
      patrolPointer(ctx,pin,{cx,cy,w:view.width,h:view.height,scale:uiScale},run.elapsed,soft);
    for (const label of effects.labels) {
      ctx.save();
      ctx.font = '900 25px system-ui';
      ctx.textAlign = 'center';
      ctx.globalAlpha = Math.min(1, label.life * 4);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#4d3154';
      ctx.fillStyle = '#ffedaa';
      const y = label.y - 27 - (soft ? 0 : Math.max(0, 1 - label.life) * 40);
      ctx.strokeText(label.text, label.x, y);
      ctx.fillText(label.text, label.x, y);
      ctx.restore();
    }
    for (const spark of effects.motes) {
      const age = .50 - spark.life, n = soft ? 3 : spark.jumbo ? 12 : 7;
      ctx.save();
      ctx.globalAlpha = Math.min(1, spark.life * 3);
      for (let i = 0; i < n; i++) {
        const a = i * TWO_PI / n, d = 9 + age * (spark.jumbo ? 120 : 75);
        star(ctx,spark.x + Math.cos(a) * d,spark.y + Math.sin(a) * d,soft ? 3 : 4.5,spark.color,null,4);
      }
      ctx.restore();
    }
  }
  return { draw, resize, projection: () => shown };
}

function cookie(ctx, style, shade) {
  const fill = tone(ctx, cream, shade, -31, 26);
  if (style === 0) box(ctx,-26,-25,52,49,12,fill,plum);
  if (style === 1) {
    ctx.beginPath();
    ctx.moveTo(-27,-9);
    ctx.bezierCurveTo(-28,-42,27,-42,27,-9);
    ctx.bezierCurveTo(23,9,8,30,0,29);
    ctx.bezierCurveTo(-10,29,-22,13,-27,-9);
    finish(ctx,fill,plum);
    polygon(ctx,[[-15,-22],[0,-36],[15,-22],[0,-17]],'#a2c189',plum);
  }
  if (style === 2) {
    polygon(ctx,[[-27,-2],[-31,-28],[-8,-19],[8,-19],[31,-28],[27,-2]],fill,plum);
    ellipse(ctx,0,2,30,23,fill,plum);
  }
  if (style === 3) {
    ellipse(ctx,0,0,31,26,fill,plum);
    ellipse(ctx,0,0,9,8,cream,plum);
    for (let i = 0; i < 5; i++) {
      const a = -i * Math.PI / 5;
      ellipse(ctx,Math.cos(a) * 21,Math.sin(a) * 16,2.5,1.8,colors[i]);
    }
  }
  if (style === 4) {
    for (let i = 0; i < 4; i++) ellipse(ctx,(i - 1.5) * 15,-15 - (i === 1 || i === 2 ? 8 : 0),8,10,fill,plum);
    ellipse(ctx,0,11,26,18,fill,plum);
  }
  if (style === 5) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0,15,27 - i * 7,38 - i * 9,0,Math.PI,TWO_PI);
      ctx.lineWidth = 6;
      finish(ctx,null,colors[(i + 1) % colors.length]);
    }
    ellipse(ctx,-24,15,12,8,cream,plum);
    ellipse(ctx,24,15,12,8,cream,plum);
  }
}
function storyToy(ctx, area, second, fill, shade) {
  ctx.lineWidth = 2.15;
  if (area === 0 && !second || area === 3 && !second) {
    for (let i = 0; i < 7; i++) {
      const a = i * TWO_PI / 7;
      ellipse(ctx, Math.cos(a) * 21, Math.sin(a) * 20, 12, 11, i % 2 ? fill : shade, plum);
    }
    ellipse(ctx, 0, 0, 15, 14, cream, plum);
    face(ctx, 6, 0, true);
  } else if (area === 0 || area === 1 && !second) {
    box(ctx, -20, -23, 40, 50, 12, fill, plum);
    box(ctx, -17, -30, 34, 12, 5, area === 0 ? '#cb7593' : '#daa16a', plum);
    box(ctx, -17, -4, 34, 19, 7, cream);
    face(ctx, 7, 3, true);
  } else if (area === 1 || area === 3) {
    ellipse(ctx, 0, 11, area === 1 ? 28 : 13, 19, cream, plum);
    ellipse(ctx, 0, -7, 29, 16, area === 1 ? '#df9c65' : '#ad8acd', plum);
    for (const x of [-13, 0, 13]) ellipse(ctx, x, -10 + x * x / 90, 3, 3, '#fff0d0');
    face(ctx, 6, 11, true);
  } else if (area === 2 && !second) {
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.bezierCurveTo(14, -21, 33, -5, 28, 13);
    ctx.bezierCurveTo(24, 35, -22, 35, -28, 13);
    ctx.bezierCurveTo(-33, -5, -14, -21, 0, -34);
    finish(ctx, fill, plum);
    ellipse(ctx, -8, -10, 9, 3, '#ffffff83');
    face(ctx, 8, 6, true);
  } else if (area === 2) {
    polygon(ctx, [[-25,-11],[25,-11],[17,29],[-17,29]], '#87cacc', plum);
    ellipse(ctx, 0, -16, 22, 13, cream, plum);
    stroke(ctx, [[12,-22],[20,-34],[27,-34]], '#df7aa5', 3);
    face(ctx, 8, 5, true);
  } else if (area === 4 && !second) {
    ellipse(ctx, -11, 1, 18, 23, fill, plum);
    ellipse(ctx, 10, 0, 19, 24, fill, plum);
    polygon(ctx, [[-4,-19],[9,-32],[23,-29],[18,-20]], '#83b783', plum);
    face(ctx, 8, 6, true);
  } else if (area === 4) {
    stroke(ctx, [[0,30],[0,10]], '#bc825d', 5);
    for (const [x, y] of [[-16,-3],[14,-2],[0,-16],[0,4]]) ellipse(ctx, x, y, 16, 15, fill, plum);
    face(ctx, 8, 3, true);
  } else if (!second) {
    ctx.beginPath();
    ctx.moveTo(9,-27);
    ctx.bezierCurveTo(-26,-39,-39,6,-19,22);
    ctx.bezierCurveTo(-7,36,16,28,25,10);
    ctx.bezierCurveTo(-3,24,-17,-4,9,-27);
    finish(ctx, '#f2c773', plum);
    ellipse(ctx, -16, 9, 3, 3, '#e5a96b');
    ellipse(ctx, -15, 0, 2, 2, '#e5a96b');
  } else {
    star(ctx, 0, 1, 35, tone(ctx, cream, '#e9b85b'), plum);
    ellipse(ctx, -8, -5, 7, 2.8, '#fff8df');
    face(ctx, 8, 3, true);
  }
}

export function drawToy(canvas, item) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 108,canvas.height / 92);
  ctx.translate(54,47);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.2;
  const shade = colors[item.area];
  const kind = item.id % 3;
  ellipse(ctx,0,31,31,6,'#64406530');
  if (item.id < 18 && kind === 0) {
    cookie(ctx,item.area,shade);
    if (item.area < 3) face(ctx,8,4,true);
  } else if (item.id >= 18 && kind === 0) {
    box(ctx,-12,-25,32,38,9,tone(ctx,cream,shade),plum);
    box(ctx,-28,3,49,24,12,tone(ctx,cream,shade),plum);
    stroke(ctx,[[-10,-16],[18,-16]],'#fff3d5',3);
    face(ctx,8,11,true);
  } else if (item.id >= 18 && kind === 2) {
    box(ctx,-32,0,64,26,7,tone(ctx,cream,shade),plum);
    box(ctx,-34,-17,68,23,9,tone(ctx,'#fff0c6',shade),plum);
    box(ctx,-7,0,14,15,4,'#f4cd74',plum);
    star(ctx,0,-12,7,cream,plum,4);
  } else if (item.id >= 18) {
    cat(ctx,0,11,false,0,false,0);
    star(ctx,27,-22,8,shade,plum,4);
  } else {
    storyToy(ctx, item.area, kind === 2, tone(ctx, cream, shade, -32, 27), shade);
  }
  ctx.restore();
}
