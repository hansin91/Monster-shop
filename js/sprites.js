/* ============================================================
   Soda Dash — sprites.js
   Original hand-crafted pixel art, defined as character grids.
   Each sprite: array of strings, one char per pixel, palette map.
   ============================================================ */

const PALETTE = {
  '.': null,                    // transparent
  'K': '#1b1b23',               // outline
  'S': '#f2c390',               // skin
  's': '#d99a66',               // skin shade
  'C': '#2e6fd8',               // cap / clothing blue
  'c': '#1c4a9e',               // blue shade
  'W': '#f4f4f4',               // white shirt
  'w': '#c9ced6',               // shirt shade
  'R': '#d94436',               // red accent
  'r': '#a52c22',               // red shade
  'D': '#3a4668',               // pants
  'd': '#27304a',               // pants shade
  'O': '#e8862e',               // shoes / can orange
  'o': '#b45f1a',               // shoe shade
  'G': '#9aa3ad',               // can silver
  'g': '#6e7680',               // silver shade
  'Y': '#f5d23c',               // yellow
  'B': '#7a4a21',               // brown (crates)
  'b': '#5c3517',               // brown shade
  'M': '#8b949e',               // metal
  'm': '#5f666e',               // metal shade
  'L': '#c8e64a',               // lime
  'T': '#3b3b45',               // tire / dark metal
  'X': '#e8e8f0',               // highlight white
};

/* ---------------- Runner: 16w x 22h, 4-frame run cycle ---------------- */

const RUN_1 = [
  '....CCCC........',
  '...CCCCCC.......',
  '...CCCCCCC......',
  '...KKKKKKK......',
  '...SSSSSSs......',
  '...SSwSSSs......',
  '....SSSSs.......',
  '..WWWWWWWW......',
  '.WWWWWWWWWW.....',
  '.WWwWWWWwWW.....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '...SSSSSS.......',
  '...DDDDDD.......',
  '...DDDDd........',
  '..DDD.DDD.......',
  '..DD...DD.......',
  '.DDD...DDD......',
  '.DD.....DD......',
  '.DD.....ddd.....',
  'OOO......OOO....',
  'OOO.......OOO...',
];

const RUN_2 = [
  '....CCCC........',
  '...CCCCCC.......',
  '...CCCCCCC......',
  '...KKKKKKK......',
  '...SSSSSSs......',
  '...SSwSSSs......',
  '....SSSSs.......',
  '..WWWWWWWW......',
  '.WWWWWWWWWW.....',
  '.WWwWWWWwWW.....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '...SSSSSS.......',
  '...DDDDDD.......',
  '...DDDDDD.......',
  '...DDDD.........',
  '...DDD..........',
  '..DDDD..........',
  '..DD..DDD.......',
  '.DDD....dd......',
  'OOO.....OOO.....',
  'OOO......OOO....',
];

const RUN_3 = [
  '....CCCC........',
  '...CCCCCC.......',
  '...CCCCCCC......',
  '...KKKKKKK......',
  '...SSSSSSs......',
  '...SSwSSSs......',
  '....SSSSs.......',
  '..WWWWWWWW......',
  '.WWWWWWWWWW.....',
  '.WWwWWWWwWW.....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '...SSSSSS.......',
  '...DDDDDD.......',
  '..dDDDDD........',
  '.DDD..DD........',
  '.DD....DD.......',
  'DDD.....DDD.....',
  'DD.......DD.....',
  'ddd......DD.....',
  'OOO......OOO....',
  '.OOO....OOO.....',
];

const RUN_4 = [
  '....CCCC........',
  '...CCCCCC.......',
  '...CCCCCCC......',
  '...KKKKKKK......',
  '...SSSSSSs......',
  '...SSwSSSs......',
  '....SSSSs.......',
  '..WWWWWWWW......',
  '.WWWWWWWWWW.....',
  '.WWwWWWWwWW.....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '...SSSSSS.......',
  '...DDDDDD.......',
  '...DDDDDD.......',
  '....DDDD........',
  '.....DDD........',
  '....DDDD........',
  '...DD..DDD......',
  '..dd....dd......',
  '.OOO....OOO.....',
  'OOO......OOO....',
];

const JUMP = [
  '....CCCC........',
  '...CCCCCC.......',
  '...CCCCCCC......',
  '...KKKKKKK......',
  '...SSSSSSs......',
  '...SSwSSSs..R...',
  '....SSSSs..R....',
  '..WWWWWWWW.R....',
  '.WWWWWWWWWWR....',
  '.WWwWWWWwWW.....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '...SSSSSS.......',
  '...DDDDDDd......',
  '..dDDDDDDD......',
  '..DDD..DDD......',
  '..DD....DD......',
  '.DDD....DDD.....',
  '.dd......dd.....',
  'OOO......OOO....',
  '.OO......OO.....',
  '................',
];

const SLIDE = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '....CCCC........',
  '...CCCCCC.......',
  '..sSSSSSSS......',
  '..sSSwSSSs..R...',
  '.WWWWWWWWWWWR...',
  '.WWwWWWWwWW.....',
  '.DDDDDDDD.......',
  '.DDDDD.DDD......',
  'ddd......DDD....',
  '..........ddd...',
  '.........OOOO...',
  '.........OOOO...',
];

const STUMBLE = [
  '........CCCC....',
  '.......CCCCCC...',
  '......CCCCCCC...',
  '......KKKKKKK...',
  '......SSSSSSs...',
  '...R.SSwSSSs....',
  '..R..SSSSSs.....',
  '.R.WWWWWWWW.....',
  'R.WWWWWWWWWW....',
  '.WWwWWWWwWW.....',
  '..WwWWWWwW......',
  '..SSSSSSSs......',
  '...DDDDDD.......',
  '...DDDDd........',
  '..DDDD..........',
  '.DD..DDD........',
  '.D.....DD.......',
  '.......DDD......',
  '........dd......',
  '.....OOO........',
  '....OOOO........',
  '................',
];

/* ---------------- Obstacles ---------------- */

const CRATE = [
  'BBBBBBBBBBBBBBBB',
  'BXXXXXXXXXXXXXXb',
  'BXBBBBBBBBBBBBXb',
  'BXBXXXXXXXXXXBXb',
  'BXBXBBBBBBBBXBXb',
  'BXBXBXXXXXXBXBXb',
  'BXBXBbbbbbbXBXBb',
  'BXBXBBBBBBBBXBXb',
  'BXBXBBBBBBBBXBXb',
  'BXBXbbbbbbbbXBXb',
  'BXBBBBBBBBBBBBXb',
  'BXXXXXXXXXXXXXbb',
  'BBBBBBBBBBBBBBBB',
  'BbBBBBBBBBBBBbBb',
  'BbbBBBBBBBBBBbbB',
  'BBBBBBBBBBBBBBBB',
];

const CONE = [
  '.......R........',
  '.......R........',
  '......XRX.......',
  '......XRX.......',
  '.....XXRXX......',
  '.....RRRRR......',
  '....XXRXXRX.....',
  '....XRRRRRX.....',
  '...XXXRXXXRX....',
  '...XRRRRRRRX....',
  '..XXXXRXXXXRX...',
  '..XRRRRRRRRRX...',
  '.XXXXXRMXXXXX...',
  '.XRRRRRRRRRRX...',
  'XXXXXXXXXXXXXX..',
  'XXXXXXXXXXXXXX..',
];

const BARRIER = [
  'MYYYYYYYYYYYYYYM',
  'MYXXXXXXXXXXXXYM',
  'MYRRRRRRRRRRRRYM',
  'MYXXXXXXXXXXXXYM',
  'MYYYYYYYYYYYYYYM',
  'MYYYYYYYYYYYYYYM',
  'TTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTT',
  '..mm........mm..',
  '..mm........mm..',
  '..mm........mm..',
  '..mm........mm..',
  '..Tm........mT..',
  '..TT........TT..',
  '..TT........TT..',
  '..TT........TT..',
];

/* Tall truck: must dodge, cannot jump (24w x 30h) */
const TRUCK = [
  'GGGGGGGGGGGGGGGGGGGGKKKKKKKK',
  'GXXXXXXXXXXXXXXXXXXGKTTTTTTK',
  'GXCCCCCCCCCCCCCCCCXGKTOOOOTK',
  'GXCXXXXXXXXXXXXXXCXGKTTOOOTK',
  'GXCCGGGGGGGGGGGGCCXGKTOOOOTK',
  'GXCCGXXXXXXXXXXGCCXGKTTTTTTK',
  'GXCCGXCCCCCCCCGXCXGKKKKKKKKK',
  'GXCCGXCKKKKKKCGXCXGKKKKKKKKK',
  'GXCCGXCKWWWWKCGXCXGGGGGGGGGK',
  'GXCCGXCKWSSWKCGXCXGMMMMMMMMK',
  'GXCCGXCKWSSWKCGXCXGMXXXXXXmK',
  'GXCCGXCKWWWWKCGXCXGMXOOOOXmK',
  'GXCCGXCKKKKKKCGXCXGMXOOOOXmK',
  'GXCCGXCCCCCCCCGXCXGMXXXXXXmK',
  'GXCCGGGGGGGGGGGGCCXGMMMMMMmK',
  'GXCCCCCCCCCCCCCCCCXGGGGGGGGK',
  'GXXXXXXXXXXXXXXXXXXGKKKKKKKK',
  'GGGGGGGGGGGGGGGGGGGKKKKKKKKK',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  '.TTT.............TTT........',
  '.TTT.............TTT........',
  '.TTT.............TTT........',
  '.TTT.............TTT........',
  '.TTTT...........TTTT........',
  '.TTTTT.........TTTTT........',
  '..TTTTTTTTTTTTTTTT..........',
  '..TTTTTTTTTTTTTTTT..........',
  '...TTTTTTTTTTTTTT...........',
  '....TTTTTTTTTTTT............',
];

/* ---------------- Collectible: soda can (8x12) */
const CAN = [
  '..GGGG..',
  '.Gggggg.',
  '.GXXXXG.',
  '.GRRRRG.',
  '.GRRRRG.',
  '.GRRRRG.',
  '.GRRRRG.',
  '.GRRRRG.',
  '.GXXXXG.',
  '.GRRRRG.',
  '.Gggggg.',
  '..GGGG..',
];

/* ---------------- Sprite registry ---------------- */

const SPRITES = {
  run1: RUN_1, run2: RUN_2, run3: RUN_3, run4: RUN_4,
  jump: JUMP, slide: SLIDE, stumble: STUMBLE,
  crate: CRATE, cone: CONE, barrier: BARRIER, truck: TRUCK,
  can: CAN,
};

/* Pre-render each sprite to an offscreen canvas for fast drawing. */
const SpriteCache = {};
function buildSprites(scale) {
  for (const [name, rows] of Object.entries(SPRITES)) {
    const h = rows.length;
    const w = Math.max(...rows.map(r => r.length));
    const cv = document.createElement('canvas');
    cv.width = w * scale;
    cv.height = h * scale;
    const ctx = cv.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const color = PALETTE[row[x]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    SpriteCache[name] = cv;
  }
}

function drawSprite(ctx, name, x, y, flip = false, shadowAlpha = 0) {
  const cv = SpriteCache[name];
  if (!cv) return;
  if (shadowAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = shadowAlpha;
    ctx.filter = 'brightness(0)';
    ctx.drawImage(cv, x, y);
    ctx.restore();
  }
  if (flip) {
    ctx.save();
    ctx.translate(x + cv.width, y);
    ctx.scale(-1, 1);
    ctx.drawImage(cv, 0, 0);
    ctx.restore();
  } else {
    ctx.drawImage(cv, x, y);
  }
}
