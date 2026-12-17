/* ============================================================
   Soda Dash GP — sprites.js
   Original pixel art for the pseudo-3D racer: rear-view sports
   cars (player + traffic recolors), palms, billboards, bushes.
   Grids rendered to offscreen canvases at build time; traffic
   variants recolor the same grid; steering lean is a rotation.
   ============================================================ */

const PALETTE = {
  '.': null,
  'K': '#14151d',               // outline
  'R': '#d0392e',               // player body
  'r': '#9c2620',               // body shade
  'D': '#1c2740',               // rear window
  'd': '#46648c',               // window reflection
  'X': '#ff5340',               // taillights
  'w': '#c9ced6',               // bumper
  'T': '#2b2c36',               // tires
  'L': '#2f8a54',               // palm fronds
  'l': '#1d5c37',               // frond shade
  'S': '#7a4a21',               // trunk
  's': '#5c3517',               // trunk shade
  'W': '#e8e0d0',               // billboard panel
  'N': '#f5d23c',               // billboard text
  'F': '#3a6e40',               // bush
  'f': '#2a5230',               // bush shade
};

/* ---------------- Rear-view sports coupe, 32w x 18h ---------------- */

const CAR_BASE = [
  '...KKKKKKKKKKKKKKKKKKKKKKKKKK...',
  '...KrrrrrrrrrrrrrrrrrrrrrrrrK...',
  '...KK..K..KKKKKKKKKKKK..K..KK...',
  '.........KRDDdddDDDDDRK.........',
  '.........KRDDDDDDDDDDRK.........',
  '........KRRDDDDDDDDDDRRK........',
  '.......KRRRDDDDDDDDDDRRRK.......',
  '...KRRRRRRRRRRRRRRRRRRRRRRRRK...',
  '..KRRRRRRRRRRRRRRRRRRRRRRRRRRK..',
  '..KRrXXXRRRRRRRRRRRRRRRRXXXrRK..',
  '..KRrXXXRRRRRRRRRRRRRRRRXXXrRK..',
  '..KrrrrRRRRRRRRRRRRRRRRRRrrrrK..',
  '..KwwwwwwwwwwwwwwwwwwwwwwwwwwK..',
  '..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
  '.KTTTTTKKKKKKKKKKKKKKKKKKTTTTK..',
  '.KTTTTT..................TTTTK..',
  '.KTTTTT..................TTTTK..',
  '..KKKKK..................KKKK...',
];

/* ---------------- Billboard, 19w x 15h ("SODA") ---------------- */

const BILLBOARD = [
  'KKKKKKKKKKKKKKKKKKK',
  'KWWWWWWWWWWWWWWWWWK',
  'KWNNN.NNN.NN..NNNWK',
  'KWN...N.N.N.N.N.NWK',
  'KWNNN.N.N.N.N.NNNWK',
  'KW..N.N.N.N.N.N.NWK',
  'KWNNN.NNN.NN..N.NWK',
  'KWWWWWWWWWWWWWWWWWK',
  'KKKKKKKKKKKKKKKKKKK',
  '....KK.......KK....',
  '....KK.......KK....',
  '....KK.......KK....',
  '....KK.......KK....',
  '....KK.......KK....',
  '...KKKK.....KKKK...',
];

/* ---------------- Palm, 22w x 26h ---------------- */

const PALM = [
  '........LLLLLLLL......',
  '.....LLLLLLLLLLLL.....',
  '..LLLLLLLLllLLLLLLLL..',
  '.LLLLLL..........LLLL.',
  'LLLLL..............LLL',
  '.llL................ll',
  '...ll............ll...',
  '.........LLLL.........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
  '..........SS..........',
  '..........sS..........',
  '..........SS..........',
];

/* ---------------- Bush, 12w x 6h ---------------- */

const BUSH = [
  '...FFFF.....',
  '.FFFFFFFFF..',
  'FFfFFFFFFFF.',
  'FFFFFFFFfFFF',
  'FfFFFFFFFFFF',
  'FFFFFfFFFFFf',
];

/* ---------------- Registry (traffic = recolored player grid) ---------------- */

const SPRITES = {
  carStraight: { rows: CAR_BASE },
  trafficBlue:   { rows: CAR_BASE, colors: { R: '#2e6fd8', r: '#1c4a9e' } },
  trafficYellow: { rows: CAR_BASE, colors: { R: '#e8b32e', r: '#b4821a' } },
  trafficGreen:  { rows: CAR_BASE, colors: { R: '#3f9e58', r: '#2a6e3c' } },
  palm:    { rows: PALM },
  billboard: { rows: BILLBOARD },
  bush:    { rows: BUSH },
};

/* Render a grid to an offscreen canvas; `colors` overrides palette entries. */
function renderGrid(rows, colors) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = (colors && colors[ch]) || PALETTE[ch];
      if (!color) continue;
      c.fillStyle = color;
      c.fillRect(x, y, 1, 1);
    }
  }
  return cv;
}

const SpriteCache = {};
function buildSprites() {
  for (const [name, def] of Object.entries(SPRITES)) {
    SpriteCache[name] = renderGrid(def.rows, def.colors);
  }
}

/* Draw a sprite scaled to destW, bottom-anchored at (cx, baseY),
   optionally rotated (steering lean) and clipped by a hill crest. */
function drawScaled(ctx, name, cx, baseY, destW, clipY, rot = 0) {
  const cv = SpriteCache[name];
  if (!cv || destW <= 0) return;
  const destH = destW * (cv.height / cv.width);
  let sH = cv.height, dH = destH;
  const dy = baseY - destH;
  if (clipY != null && dy + destH > clipY) {
    dH = clipY - dy;
    if (dH <= 0) return;
    sH = (dH / destH) * cv.height;
  }
  if (rot) {
    ctx.save();
    ctx.translate(cx, baseY - destH / 2);
    ctx.rotate(rot);
    ctx.drawImage(cv, 0, 0, cv.width, sH, -destW / 2, -destH / 2, destW, dH);
    ctx.restore();
  } else {
    ctx.drawImage(cv, 0, 0, cv.width, sH, cx - destW / 2, baseY - destH, destW, dH);
  }
}
