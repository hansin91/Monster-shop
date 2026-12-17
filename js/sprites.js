/* ============================================================
   Soda Dash GP — sprites.js
   Original pixel art for the pseudo-3D racer: rear-view cars
   (player + traffic tints), palms, billboards, bushes.
   Each sprite is a character grid rendered to an offscreen
   canvas at build time.
   ============================================================ */

const PALETTE = {
  '.': null,
  'K': '#14151d',               // outline / tires
  'R': '#d0392e',               // player body
  'r': '#9c2620',               // player shade
  'B': '#2e6fd8', 'b': '#1c4a9e',   // traffic blue
  'Y': '#e8b32e', 'y': '#b4821a',   // traffic yellow
  'G': '#3f9e58', 'g': '#2a6e3c',   // traffic green
  'D': '#23252f',               // window dark
  'X': '#ff9d3c',               // taillights
  'w': '#c9ced6',               // bumper silver
  'T': '#2b2c36',               // tire
  'S': '#7a4a21',               // trunk brown
  's': '#5c3517',               // trunk shade
  'L': '#2f7a4c',               // palm leaves
  'l': '#1f5a36',               // palm leaves shade
  'M': '#8b949e',               // metal post
  'm': '#5f666e',               // metal shade
  'W': '#e8e0d0',               // billboard panel
  'N': '#f5d23c',               // billboard text
  'F': '#3a6e40',               // bush
  'f': '#2a5230',               // bush shade
};

/* ---------------- Rear-view car, 24w x 14h ---------------- */

const CAR_BASE = [
  '........KKKKKKKK........',
  '.......KARRAAAAAK.......',
  '......KADDDDDDDAAK......',
  '......KADDDDDDDAaK......',
  '.....KAaAAAAAAAaAAK.....',
  '....KAAAAAAAAAAAAAAK....',
  '...KAAxxAAAAAAAAxxAAK...',
  '...KAaxAAAAAAAAAAxaAK...',
  '...KKKKKKKKKKKKKKKKKK...',
  '...KwwKKKKKKKKKKKKwwK...',
  '...KKKKKKKKKKKKKKKKKK...',
  '..KTTKK............KKTTK',
  '..KTTKK............KKTTK',
  '...KK................KK.',
];

/* Skew the cabin rows sideways to fake a steering lean. */
function skewGrid(rows, shift) {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.map((row, i) => {
    const amount = Math.round(shift * (1 - i / rows.length) * (i < 9 ? 1 : 0.25));
    if (amount === 0) return row;
    if (amount > 0) return '.'.repeat(amount) + row.slice(0, w - amount);
    return row.slice(-amount) + '.'.repeat(-amount);
  });
}

function tintGrid(rows, map) {
  return rows.map((row) => row.replace(/[Aax]/g, (ch) => map[ch] || ch));
}

const CAR_STRAIGHT = CAR_BASE;
const CAR_LEFT = skewGrid(CAR_BASE, -3);
const CAR_RIGHT = skewGrid(CAR_BASE, 3);

const TRAFFIC_BLUE = tintGrid(CAR_BASE, { A: 'B', a: 'b' });
const TRAFFIC_YELLOW = tintGrid(CAR_BASE, { A: 'Y', a: 'y' });
const TRAFFIC_GREEN = tintGrid(CAR_BASE, { A: 'G', a: 'g' });

/* ---------------- Palm tree, 22w x 30h ---------------- */

const PALM = [
  '......LL.....LL.......',
  '...LLLLLLL.LLLLLL.....',
  '..LLLlLLLLLLLLLLlL....',
  '.LLLLllLL..LLllLLLL...',
  '.LLll..........llLL...',
  '.LLl....LlLL....lLL...',
  '.LL....LlLlLL....LL...',
  '.ll....LlLlL.....ll...',
  '........LlLL..........',
  '........LlS...........',
  '.......LSs............',
  '.......Ss.............',
  '......LSs.............',
  '......Ss..............',
  '.....LSs..............',
  '.....Ss...............',
  '....LSs...............',
  '....Ss................',
  '...LSs................',
  '...Ss.................',
  '..LSs.................',
  '..Ss..................',
  '.LSs..................',
  '.Ss...................',
  'LSs...................',
  'Ss....................',
  'sS....................',
  'SS....................',
  'SS....................',
  'SS....................',
];

/* ---------------- Billboard, 22w x 16h ("SODA") ---------------- */

const BILLBOARD = [
  'KKKKKKKKKKKKKKKKKKKKKK',
  'KWWWWWWWWWWWWWWWWWWWWK',
  'KWNNN.WWN.WWNN.WWNNNWK',
  'KWN.WN.WNNN.WNN.WWN.WK',
  'KWNNNN.WWN.WWNN.WWNNWK',
  'KWN..N.WNNN.WNN.WWN.WK',
  'KWNNN..WWN.WWNN.WWNNWK',
  'KWWWWWWWWWWWWWWWWWWWWK',
  'KKKKKKKKKKKKKKKKKKKKKK',
  '.....KMM......MM.....',
  '.....KMM......MM.....',
  '.....KMM......MM.....',
  '.....KmM......Mm.....',
  '.....KMM......MM.....',
  '....KMMM....KMMM....',
  '....KKKK....KKKK....',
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

/* ---------------- Registry ---------------- */

const SPRITES = {
  carStraight: CAR_STRAIGHT,
  carLeft: CAR_LEFT,
  carRight: CAR_RIGHT,
  trafficBlue: TRAFFIC_BLUE,
  trafficYellow: TRAFFIC_YELLOW,
  trafficGreen: TRAFFIC_GREEN,
  palm: PALM,
  billboard: BILLBOARD,
  bush: BUSH,
};

/* Pre-render every sprite (and per-variant) to offscreen canvases. */
const SpriteCache = {};
function buildSprites() {
  for (const [name, rows] of Object.entries(SPRITES)) {
    SpriteCache[name] = renderGrid(rows);
  }
}

function renderGrid(rows) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const color = PALETTE[row[x]];
      if (!color) continue;
      c.fillStyle = color;
      c.fillRect(x, y, 1, 1);
    }
  }
  return cv;
}

/* Draw a sprite scaled so its width equals destW, bottom anchored at (cx, baseY). */
function drawScaled(ctx, name, cx, baseY, destW, clipY) {
  const cv = SpriteCache[name];
  if (!cv) return;
  const destH = destW * (cv.height / cv.width);
  const dx = cx - destW / 2;
  const dy = baseY - destH;
  let sH = cv.height, dH = destH;
  if (clipY != null && dy + destH > clipY) {
    dH = clipY - dy;
    if (dH <= 0) return;
    sH = (dH / destH) * cv.height;
  }
  ctx.drawImage(cv, 0, 0, cv.width, sH, dx, dy, destW, dH);
}
