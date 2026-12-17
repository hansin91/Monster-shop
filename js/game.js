/* ============================================================
   Soda Dash — game.js
   VERTICAL endless runner: the runner dashes UP the screen.
   Three lanes across the road; obstacles and soda cans come
   down from the horizon; jump / slide / lane-switch to survive.
   ============================================================ */

const SCALE = 3;
const LANES = 3;

const GRAVITY_RISE = 0.40;     // gentle ascent
const GRAVITY_APEX = 0.20;     // hang zone near the top of the arc
const GRAVITY_FALL = 0.52;     // soft but slightly firmer descent
const APEX_WINDOW = 2.4;       // |vy| below this counts as "apex"
const JUMP_V = -10.4;
const FAST_FALL_V = 7;         // slide-input fast-fall, tuned for the floatier arc
const SLIDE_TIME = 42;         // frames
const INVULN_TIME = 80;        // frames after a hit
const BASE_SPEED = 5.2;
const MAX_SPEED = 13;

buildSprites(SCALE);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World(canvas);

const PLAYER_Y = Math.round(canvas.height * 0.70);   // runner's feet baseline
const SPRITE_W = 16 * SCALE;
const SPRITE_H = 22 * SCALE;

const Game = {
  state: 'title',              // title | playing | gameover
  speed: BASE_SPEED,
  distance: 0,
  cans: 0,
  lives: 3,
  frame: 0,
  shake: 0,
  obstacles: [],
  pickups: [],
  particles: [],
  scorePops: [],
  spawnCooldown: 60,
  canCooldown: 40,

  player: {
    lane: 1,                   // 0 left, 1 center, 2 right
    laneOffset: 1,             // smooth interpolation
    y: 0,                      // relative to ground (0 = grounded, negative = airborne)
    vy: 0,
    sliding: 0,
    stumbling: 0,
    invuln: 0,
    animFrame: 0,
  },

  reset() {
    this.speed = BASE_SPEED;
    this.distance = 0;
    this.cans = 0;
    this.lives = 3;
    this.frame = 0;
    this.shake = 0;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.scorePops = [];
    this.spawnCooldown = 60;
    this.canCooldown = 40;
    Object.assign(this.player, {
      lane: 1, laneOffset: 1, y: 0, vy: 0,
      sliding: 0, stumbling: 0, invuln: 0, animFrame: 0,
    });
    world.reset();
  },

  start() {
    this.reset();
    this.state = 'playing';
    Sfx.start();
  },

  score() { return Math.floor(this.distance) + this.cans * 50; },
};

/* ---------------- Input ---------------- */

const keys = {};
window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (keys[e.code]) return;
  keys[e.code] = true;
  handleAction(e.code);
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function handleAction(code) {
  if (Game.state === 'title' || Game.state === 'gameover') {
    if (code === 'Space' || code === 'Enter' || code === 'ArrowUp') Game.start();
    return;
  }
  const p = Game.player;
  switch (code) {
    case 'ArrowLeft': case 'KeyA': if (p.lane > 0) p.lane--; break;
    case 'ArrowRight': case 'KeyD': if (p.lane < LANES - 1) p.lane++; break;
    case 'ArrowUp': case 'Space': case 'KeyW': tryJump(); break;
    case 'ArrowDown': case 'KeyS': trySlide(); break;
    case 'KeyM': Sfx.toggleMute(); break;
  }
}

function tryJump() {
  const p = Game.player;
  if (p.y === 0 && p.sliding <= 0 && p.stumbling <= 0) {
    p.vy = JUMP_V;
    Sfx.jump();
    spawnDust(6);
  }
}

function trySlide() {
  const p = Game.player;
  if (p.y < 0) { p.vy = Math.max(p.vy, FAST_FALL_V); return; }  // airborne: slam down into slide
  if (p.sliding <= 0 && p.stumbling <= 0) {
    p.sliding = SLIDE_TIME;
    Sfx.slide();
    spawnDust(4);
  }
}

/* Touch controls */
document.querySelectorAll('#touch-controls button').forEach((btn) => {
  const map = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', slide: 'ArrowDown' };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleAction(map[btn.dataset.key]);
  });
});
canvas.addEventListener('pointerdown', () => {
  if (Game.state !== 'playing') Game.start();
});

/* ---------------- Spawning ---------------- */

function spawnStuff() {
  const g = Game;
  if (--g.spawnCooldown <= 0) {
    g.spawnCooldown = Math.max(28, 70 - g.speed * 3);
    spawnObstacleGroup();
  }
  if (--g.canCooldown <= 0) {
    g.canCooldown = 30 + Math.floor(Math.random() * 50);
    spawnCanTrail();
  }
}

function spawnObstacleGroup() {
  const g = Game;
  const types = ['crate', 'cone', 'barrier', 'truck'];
  const weights = [30, 25, 20, 15];   // trucks rarer, harder
  const type = weightedPick(types, weights);
  const lane = Math.floor(Math.random() * LANES);

  g.obstacles.push(makeObstacle(type, lane));

  // Occasionally pair with an obstacle in another lane so lane choice matters
  if (Math.random() < 0.3) {
    const other = (lane + 1 + Math.floor(Math.random() * (LANES - 1))) % LANES;
    const t2 = weightedPick(['crate', 'cone', 'barrier'], [40, 35, 25]);
    g.obstacles.push(makeObstacle(t2, other));
  }
}

function weightedPick(items, weights) {
  let sum = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[0];
}

const OBSTACLE_SPECS = {
  crate:   { w: 16 * SCALE, h: 16 * SCALE, hitboxTop: 4,  jumpable: true,  slideable: false },
  cone:    { w: 16 * SCALE, h: 16 * SCALE, hitboxTop: 10, jumpable: true,  slideable: false },
  barrier: { w: 16 * SCALE, h: 16 * SCALE, hitboxH: 8 * SCALE, jumpable: false, slideable: true },
  truck:   { w: 28 * SCALE, h: 30 * SCALE, hitboxTop: 0,  jumpable: false, slideable: false },
};

function makeObstacle(type, lane) {
  const spec = OBSTACLE_SPECS[type];
  return {
    type, lane, spec,
    x: world.laneX(lane) - spec.w / 2,
    y: world.horizon - spec.h - 10,     // emerges at the horizon
    passed: false,
  };
}

function spawnCanTrail() {
  const lane = Math.floor(Math.random() * LANES);
  const n = 3 + Math.floor(Math.random() * 4);
  const zig = Math.random() < 0.3 && n >= 4;   // trail drifts into a neighbor lane
  const l2 = Math.max(0, Math.min(LANES - 1, lane + (Math.random() < 0.5 ? -1 : 1)));
  for (let i = 0; i < n; i++) {
    Game.pickups.push({
      lane: zig && i >= n / 2 ? l2 : lane,
      y: world.horizon - 30 - i * 46,
      sway: Math.random() * Math.PI * 2,
    });
  }
}

/* ---------------- Particles & popups ---------------- */

function spawnDust(n) {
  const g = Game;
  const cx = world.laneX(g.player.laneOffset);
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x: cx - 8 + Math.random() * 32,
      y: PLAYER_Y - 6,
      vx: (Math.random() - 0.5) * 2.5,
      vy: Math.random() * 1.4,
      life: 18 + Math.random() * 14,
      size: 2 + Math.random() * 3,
      color: 'rgba(220, 214, 200, 0.7)',
    });
  }
}

function spawnScorePop(x, y, text) {
  Game.scorePops.push({ x, y, text, life: 40 });
}

/* ---------------- Geometry helpers ---------------- */

function playerCenterX() {
  return world.laneX(Game.player.laneOffset);
}

function playerRect(p) {
  const cx = playerCenterX();
  if (p.sliding > 0) {
    // Low profile: a barrier's beam bottom passes 1-2px above this band
    return { x: cx - SPRITE_W / 2, y: PLAYER_Y - 22, w: SPRITE_W, h: 22 };
  }
  return { x: cx - 18, y: PLAYER_Y - SPRITE_H + p.y, w: 36, h: SPRITE_H };
}

function obstacleRect(o) {
  const spec = o.spec;
  // Barriers are hit only on their beam; the space beneath is open for slides
  const h = spec.hitboxH || spec.h;
  return { x: o.x, y: o.y + (spec.hitboxTop || 0), w: spec.w, h };
}

function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* ---------------- Update ---------------- */

function update() {
  const g = Game;
  g.frame++;

  if (g.state !== 'playing') return;

  g.speed = Math.min(MAX_SPEED, BASE_SPEED + g.distance / 900);
  g.distance += g.speed / 10;
  world.update(g.speed);
  spawnStuff();

  const p = g.player;

  // Lane interpolation (horizontal)
  p.laneOffset += (p.lane - p.laneOffset) * 0.18;
  if (Math.abs(p.lane - p.laneOffset) < 0.01) p.laneOffset = p.lane;

  // Vertical physics (jump) — asymmetric gravity for a floaty arc
  if (p.y < 0 || p.vy < 0) {
    let grav;
    if (p.vy < 0) {
      grav = Math.abs(p.vy) < APEX_WINDOW ? GRAVITY_APEX : GRAVITY_RISE;
    } else {
      grav = p.vy < APEX_WINDOW ? GRAVITY_APEX : GRAVITY_FALL;
    }
    p.vy += grav;
    p.y += p.vy;
    if (p.y >= 0) {
      p.y = 0;
      p.vy = 0;
      Sfx.land();
      spawnDust(5);
    }
  }
  if (p.sliding > 0) {
    p.sliding--;
    if (p.sliding === 0 || p.y < 0) p.sliding = 0;
  }
  if (p.stumbling > 0) p.stumbling--;
  if (p.invuln > 0) p.invuln--;

  p.animFrame += g.speed * 0.045;

  // Obstacles descend from the horizon
  for (const o of g.obstacles) {
    o.y += g.speed;
    if (!o.passed && o.y > PLAYER_Y) o.passed = true;
  }
  g.obstacles = g.obstacles.filter((o) => o.y < canvas.height + 60);

  // Pickups descend too
  for (const c of g.pickups) {
    c.y += g.speed;
    c.sway += 0.12;
  }
  g.pickups = g.pickups.filter((c) => c.y < canvas.height + 60);

  // Collisions
  if (p.invuln <= 0 && p.stumbling <= 0) {
    const pr = playerRect(p);
    for (const o of g.obstacles) {
      if (Math.abs(o.lane - p.laneOffset) < 0.5) {
        // A timed slide ducks under a barrier's beam as it passes overhead
        if (o.type === 'barrier' && p.sliding > 0) continue;
        if (aabb(pr, obstacleRect(o))) {
          hitObstacle(o);
          break;
        }
      }
    }
  }

  // Pickup grabs (generous box)
  const cx = playerCenterX();
  const grab = { x: cx - 30, y: PLAYER_Y - SPRITE_H + p.y - 10, w: 60, h: SPRITE_H + 20 };
  for (const c of g.pickups) {
    const cxx = world.laneX(c.lane) + Math.sin(c.sway * 1.3) * 3;
    const cy = c.y + Math.sin(c.sway) * 4;
    if (aabb(grab, { x: cxx, y: cy, w: 8 * SCALE, h: 12 * SCALE })) {
      c.taken = true;
      g.cans++;
      Sfx.pickup();
      spawnScorePop(cxx, cy, '+50');
      for (let i = 0; i < 6; i++) {
        g.particles.push({
          x: cxx + 12, y: cy + 14,
          vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 3,
          life: 20, size: 2 + Math.random() * 2, color: '#f5d23c',
        });
      }
    }
  }
  g.pickups = g.pickups.filter((c) => !c.taken);

  // Particles drift downward behind the runner
  for (const pt of g.particles) {
    pt.x += pt.vx;
    pt.y += pt.vy + g.speed * 0.35;
    pt.life--;
  }
  g.particles = g.particles.filter((pt) => pt.life > 0);

  for (const s of g.scorePops) { s.y -= 1; s.life--; }
  g.scorePops = g.scorePops.filter((s) => s.life > 0);

  if (g.shake > 0) g.shake--;
}

function hitObstacle(o) {
  const g = Game;
  const p = g.player;
  g.lives--;
  g.shake = 16;
  Sfx.hit();
  p.stumbling = 55;
  p.invuln = INVULN_TIME;
  p.sliding = 0;
  p.y = 0;
  p.vy = 0;
  // Knock the obstacle off-screen so we run through it
  o.y = canvas.height + 200;
  spawnDust(12);
  if (g.lives <= 0) {
    g.state = 'gameover';
    Sfx.gameover();
  }
}

/* ---------------- Draw ---------------- */

function draw() {
  const g = Game;
  const p = g.player;

  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }

  world.draw();

  const cx = playerCenterX();

  // Shadows
  drawShadow(cx, PLAYER_Y + 4, 20 * SCALE, 0.30);
  for (const o of g.obstacles) {
    drawShadow(o.x + o.spec.w / 2, o.y + o.spec.h + 2, o.spec.w * 0.9, 0.22);
  }

  // Obstacles (descending, draw in distance order)
  const sorted = [...g.obstacles].sort((a, b) => a.y - b.y);
  for (const o of sorted) {
    drawSprite(ctx, o.type, o.x, o.y);
  }

  // Pickups
  for (const c of g.pickups) {
    const cxx = world.laneX(c.lane) + Math.sin(c.sway * 1.3) * 3;
    const cy = c.y + Math.sin(c.sway) * 4;
    drawShadow(cxx + 12, cy + 12 * SCALE + 4, 10 * SCALE, 0.12);
    drawSprite(ctx, 'can', cxx, cy);
  }

  // Player
  if (g.state === 'playing' || g.state === 'gameover') {
    const flicker = p.invuln > 0 && Math.floor(g.frame / 4) % 2 === 0;
    if (!flicker) {
      let name;
      if (p.stumbling > 0) name = 'stumble';
      else if (p.sliding > 0) name = 'slide';
      else if (p.y < 0) name = 'jump';
      else name = ['run1', 'run2', 'run3', 'run4'][Math.floor(p.animFrame) % 4];
      drawSprite(ctx, name, cx - SPRITE_W / 2, PLAYER_Y - SPRITE_H + p.y, false, 0);
    }
  }

  // Particles
  for (const pt of g.particles) {
    ctx.globalAlpha = Math.min(1, pt.life / 20);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // Score pops
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#fff';
  for (const s of g.scorePops) {
    ctx.globalAlpha = Math.min(1, s.life / 15);
    ctx.fillText(s.text, s.x, s.y);
  }
  ctx.globalAlpha = 1;

  world.drawForeground();

  ctx.restore();

  if (g.state === 'playing' || g.state === 'gameover') drawHUD();
  if (g.state === 'title') drawTitle();
  if (g.state === 'gameover') drawGameOver();
}

function drawShadow(centerX, y, w, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(centerX, y, w / 2, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHUD() {
  const g = Game;
  ctx.save();
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, canvas.width, 44);

  ctx.fillStyle = '#fff';
  ctx.fillText(`SCORE ${g.score()}`, 16, 29);
  ctx.fillStyle = '#f5d23c';
  ctx.fillText(`🥫 ${g.cans}`, 230, 29);
  ctx.fillStyle = '#9be29b';
  ctx.fillText(`SPD ${(g.speed / BASE_SPEED).toFixed(1)}x`, 330, 29);

  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < g.lives ? '#e8534a' : 'rgba(255,255,255,0.2)';
    drawHeart(canvas.width - 40 - i * 30, 12, 10);
  }
  ctx.restore();
}

function drawHeart(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x + s / 2, y + s * 0.35);
  ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * 0.35);
  ctx.bezierCurveTo(x, y + s * 0.7, x + s / 2, y + s * 0.9, x + s / 2, y + s);
  ctx.bezierCurveTo(x + s / 2, y + s * 0.9, x + s, y + s * 0.7, x + s, y + s * 0.35);
  ctx.bezierCurveTo(x + s, y, x + s / 2, y, x + s / 2, y + s * 0.35);
  ctx.fill();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 30, 0.72)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5d23c';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('SODA DASH', canvas.width / 2, canvas.height / 2 - 70);

  const bob = Math.sin(Date.now() / 180) * 4;
  drawSprite(ctx, ['run1', 'run2', 'run3', 'run4'][Math.floor(Date.now() / 120) % 4],
    canvas.width / 2 - 24, canvas.height / 2 - 40 + bob);

  ctx.fillStyle = '#fff';
  ctx.font = '18px monospace';
  ctx.fillText('Run up the street — an endless runner homage', canvas.width / 2, canvas.height / 2 + 46);
  ctx.fillStyle = '#cfd6e4';
  ctx.font = '15px monospace';
  ctx.fillText('← → switch lanes    ↑ / SPACE jump    ↓ slide    M mute', canvas.width / 2, canvas.height / 2 + 84);
  ctx.fillText('Jump crates & cones · Slide under barriers · Dodge trucks', canvas.width / 2, canvas.height / 2 + 110);

  ctx.fillStyle = Math.floor(Date.now() / 450) % 2 === 0 ? '#fff' : '#8fa0c0';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PRESS SPACE TO RUN', canvas.width / 2, canvas.height / 2 + 160);
  ctx.restore();
}

function drawGameOver() {
  const g = Game;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 30, 0.68)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8534a';
  ctx.font = 'bold 52px monospace';
  ctx.fillText('WIPEOUT!', canvas.width / 2, canvas.height / 2 - 40);

  ctx.fillStyle = '#fff';
  ctx.font = '24px monospace';
  ctx.fillText(`Score: ${g.score()}`, canvas.width / 2, canvas.height / 2 + 8);
  ctx.fillText(`Distance: ${Math.floor(g.distance)} m    Cans: ${g.cans}`, canvas.width / 2, canvas.height / 2 + 42);

  const best = Number(localStorage.getItem('sodadash_best') || 0);
  const isBest = g.score() > best;
  if (isBest) localStorage.setItem('sodadash_best', g.score());
  ctx.fillStyle = isBest ? '#f5d23c' : '#9aa3ad';
  ctx.font = '18px monospace';
  ctx.fillText(isBest ? '★ NEW BEST! ★' : `Best: ${best}`, canvas.width / 2, canvas.height / 2 + 80);

  ctx.fillStyle = Math.floor(Date.now() / 450) % 2 === 0 ? '#fff' : '#8fa0c0';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS SPACE TO RETRY', canvas.width / 2, canvas.height / 2 + 126);
  ctx.restore();
}

/* ---------------- Main loop ---------------- */

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();
