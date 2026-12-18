/* ============================================================
   Soda Dash GP — game.js
   Pseudo-3D arcade racing: accelerate down a curving, hilly
   highway, dodge traffic, beat the checkpoint clock.
   ============================================================ */

buildSprites();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World(canvas);

Road.build();

const MAX_SPEED = 12000;          // world units / second
const ACCEL = MAX_SPEED / 5;
const BRAKING = -MAX_SPEED;
const DECEL = -MAX_SPEED / 5;
const OFFROAD_DECEL = -MAX_SPEED / 2;
const OFFROAD_LIMIT = MAX_SPEED / 4;
const CENTRIFUGAL = 0.3;
const START_TIME = 70;
const CHECKPOINT_BONUS = 25;

const Game = {
  state: 'title',               // title | playing | gameover
  position: 0,
  playerX: 0,
  speed: 0,
  time: START_TIME,
  score: 0,
  distance: 0,
  frame: 0,
  shake: 0,
  msg: null,
  msgTimer: 0,
  cars: [],
  particles: [],
  lastSegmentIndex: 0,

  reset() {
    this.position = 0;
    this.playerX = 0;
    this.speed = 0;
    this.time = START_TIME;
    this.score = 0;
    this.distance = 0;
    this.frame = 0;
    this.shake = 0;
    this.msg = null;
    this.msgTimer = 0;
    this.particles = [];
    this.lastSegmentIndex = 0;
    world.offset = 0;
    world.hillShift = 0;
    this.spawnTraffic();
  },

  start() {
    this.reset();
    this.state = 'playing';
    Sfx.unlock();
    Engine.start();
    Music.start();
    Sfx.start();
  },

  gameOver() {
    this.state = 'gameover';
    Engine.stop();
    Music.stop();
    Sfx.gameover();
    const best = Number(localStorage.getItem('sodadash_best') || 0);
    if (this.score > best) localStorage.setItem('sodadash_best', this.score);
  },
};

/* ---------------- Traffic ---------------- */

Game.spawnTraffic = function () {
  this.cars = [];
  const sources = ['trafficBlue', 'trafficYellow', 'trafficGreen'];
  const lanes = [-0.66, 0, 0.66];
  for (let i = 0; i < 24; i++) {
    this.cars.push({
      source: sources[i % sources.length],
      offset: lanes[i % 3] + (Math.random() - 0.5) * 0.1,
      z: Math.floor(Math.random() * Road.segmentCount) * Road.SEG_LEN,
      speed: MAX_SPEED * (0.3 + Math.random() * 0.25),
    });
  }
};

/* ---------------- Input ---------------- */

const keys = {};
const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas',
  ArrowDown: 'brake', KeyS: 'brake',
};

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (keys[KEYMAP[e.code]]) return;
  keys[KEYMAP[e.code]] = true;
  if (Game.state !== 'playing' && (e.code === 'Space' || e.code === 'Enter')) Game.start();
  if (e.code === 'KeyM') Sfx.toggleMute();
});
window.addEventListener('keyup', (e) => { keys[KEYMAP[e.code]] = false; });

document.querySelectorAll('#touch-controls button').forEach((btn) => {
  const map = { left: 'left', right: 'right', gas: 'gas', brake: 'brake' };
  const k = map[btn.dataset.key];
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (Game.state !== 'playing') { Game.start(); return; }
    keys[k] = true;
  });
  btn.addEventListener('pointerup', () => { keys[k] = false; });
  btn.addEventListener('pointerleave', () => { keys[k] = false; });
});
canvas.addEventListener('pointerdown', () => {
  if (Game.state !== 'playing') Game.start();
});

/* ---------------- Update ---------------- */

function update(dt) {
  const g = Game;
  g.frame++;

  if (g.state !== 'playing') return;

  const playerSeg = Road.findSegment(g.position + Road.playerZ());
  const speedPercent = g.speed / MAX_SPEED;
  const dx = dt * 2 * speedPercent;

  if (keys.left) g.playerX -= dx;
  if (keys.right) g.playerX += dx;
  g.playerX -= dx * speedPercent * playerSeg.curve * CENTRIFUGAL;

  if (keys.gas) g.speed += ACCEL * dt;
  else if (keys.brake) g.speed += BRAKING * dt;
  else g.speed += DECEL * dt;

  // Off-road: heavy slowdown, bumps, dust
  if ((g.playerX < -1 || g.playerX > 1) && g.speed > OFFROAD_LIMIT) {
    g.speed += OFFROAD_DECEL * dt;
    if (g.frame % 6 === 0) { Sfx.bump(); spawnDust(); }
    g.shake = Math.max(g.shake, 3);
  }

  g.playerX = Math.max(-2.2, Math.min(2.2, g.playerX));
  g.speed = Math.max(0, Math.min(MAX_SPEED, g.speed));

  const prevIndex = Road.findSegment(g.position + Road.playerZ()).index;
  g.position = (g.position + g.speed * dt) % Road.trackLength;
  g.distance += g.speed * dt;
  const currIndex = Road.findSegment(g.position + Road.playerZ()).index;

  // Checkpoints (handle wrap-around)
  for (const cpIndex of Road.checkpoints) {
    const crossed = prevIndex < cpIndex && cpIndex <= currIndex;
    const wrapped = prevIndex > currIndex && (cpIndex > prevIndex || cpIndex <= currIndex);
    if (crossed || wrapped) {
      g.time += CHECKPOINT_BONUS;
      flash(`CHECKPOINT +${CHECKPOINT_BONUS}s`);
      Music.fanfare();
    }
  }

  g.time -= dt;
  if (g.time <= 0) {
    g.time = 0;
    flash('TIME UP');
    g.gameOver();
  }

  g.score += dt * (g.speed / MAX_SPEED) * 120;

  updateTraffic(dt);
  updateParticles(dt);

  if (g.shake > 0) g.shake--;
  if (g.msgTimer > 0) g.msgTimer--;

  world.update(dt, playerSeg.curve, g.speed, playerSeg.p1.world.y);
  Engine.setPitch(speedPercent);
}

function flash(text) {
  Game.msg = text;
  Game.msgTimer = 90;
}

function updateTraffic(dt) {
  const g = Game;
  for (const car of g.cars) {
    const oldSeg = Road.findSegment(car.z);
    car.z = (car.z + car.speed * dt) % Road.trackLength;
    const newSeg = Road.findSegment(car.z);
    if (oldSeg !== newSeg) {
      const idx = oldSeg.cars.indexOf(car);
      if (idx >= 0) oldSeg.cars.splice(idx, 1);
      newSeg.cars.push(car);
    }

    // Collision with the player
    const playerSeg = Road.findSegment(g.position + Road.playerZ());
    if (newSeg === playerSeg || Road.findSegment(car.z + Road.SEG_LEN) === playerSeg) {
      if (Math.abs(car.offset - g.playerX) < 0.45 && g.speed > car.speed) {
        g.speed = car.speed * 0.6;
        g.shake = 16;
        Sfx.crash();
        spawnDust();
        g.playerX += (g.playerX > car.offset ? 1 : -1) * 0.12;
      }
    }
  }
}

function spawnDust() {
  const g = Game;
  for (let i = 0; i < 5; i++) {
    g.particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 160,
      y: canvas.height * 0.88 + Math.random() * 20,
      vx: (Math.random() - 0.5) * 3,
      vy: -(1 + Math.random() * 2),
      life: 16 + Math.random() * 12,
      size: 2 + Math.random() * 4,
      color: 'rgba(200, 190, 175, 0.7)',
    });
  }
}

function updateParticles(dt) {
  const g = Game;
  for (const p of g.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= dt * 60;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
}

/* ---------------- Draw ---------------- */

function draw() {
  const g = Game;

  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }

  world.draw();

  const info = Road.render(ctx, canvas.width, canvas.height, g.position, g.playerX, g.cars);

  drawPlayerCar();

  for (const p of g.particles) {
    ctx.globalAlpha = Math.min(1, p.life / 18);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  world.drawVignette();
  ctx.restore();

  if (g.state === 'playing' || g.state === 'gameover') drawHUD();
  if (g.state === 'title') drawTitle();
  if (g.state === 'gameover') drawGameOver();
}

function drawPlayerCar() {
  const g = Game;
  const speedPercent = g.speed / MAX_SPEED;
  const sprite = SpriteCache.carStraight;
  const destW = Road.spriteWidth('carStraight', Road.CAM_D / Road.playerZ(), canvas.width);
  const destH = destW * (sprite.height / sprite.width);
  const bounce = keys.gas ? Math.sin(g.position / 12) * speedPercent * 2.4 : 0;
  const offroad = Math.abs(g.playerX) > 1 && g.speed > 100
    ? (Math.random() - 0.5) * 5 * speedPercent : 0;
  const rot = keys.left ? -0.09 : keys.right ? 0.09 : 0;
  const cx = canvas.width / 2;
  const baseY = canvas.height * 0.93 + bounce + offroad;
  drawScaled(ctx, 'carStraight', cx, baseY, destW, null, rot);
}

function drawHUD() {
  const g = Game;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px monospace';
  ctx.fillStyle = g.time < 10 && g.frame % 30 < 15 ? '#ff5c4a' : '#fff';
  ctx.fillText(`TIME ${Math.ceil(g.time)}`, canvas.width / 2, 38);

  ctx.textAlign = 'left';
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`SCORE ${Math.floor(g.score)}`, 16, 28);
  ctx.fillStyle = '#f5d23c';
  ctx.fillText(`${(g.distance / 12000).toFixed(1)} km`, 16, 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9be29b';
  ctx.fillText(`${Math.round((g.speed / MAX_SPEED) * 300)} km/h`, canvas.width - 16, 28);

  if (g.msgTimer > 0 && g.msg) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, g.msgTimer / 20);
    ctx.fillStyle = '#f5d23c';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(g.msg, canvas.width / 2, canvas.height * 0.35);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 30, 0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5d23c';
  ctx.font = 'bold 60px monospace';
  ctx.fillText('SODA DASH', canvas.width / 2, canvas.height / 2 - 80);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText('PSEUDO-3D ARCADE RACER', canvas.width / 2, canvas.height / 2 - 44);

  ctx.fillStyle = '#cfd6e4';
  ctx.font = '15px monospace';
  ctx.fillText('↑ / hold GAS to accelerate    ← → steer    ↓ BRAKE    M mute', canvas.width / 2, canvas.height / 2 + 6);
  ctx.fillText('Dodge traffic · Stay on the road · Beat the checkpoints', canvas.width / 2, canvas.height / 2 + 32);

  ctx.fillStyle = Math.floor(Date.now() / 450) % 2 === 0 ? '#fff' : '#8fa0c0';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PRESS SPACE TO DRIVE', canvas.width / 2, canvas.height / 2 + 90);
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
  ctx.fillText('TIME UP!', canvas.width / 2, canvas.height / 2 - 50);

  ctx.fillStyle = '#fff';
  ctx.font = '24px monospace';
  ctx.fillText(`Score: ${Math.floor(g.score)}`, canvas.width / 2, canvas.height / 2);
  ctx.fillText(`Distance: ${(g.distance / 12000).toFixed(1)} km`, canvas.width / 2, canvas.height / 2 + 36);

  const best = Number(localStorage.getItem('sodadash_best') || 0);
  ctx.fillStyle = g.score >= best ? '#f5d23c' : '#9aa3ad';
  ctx.font = '18px monospace';
  ctx.fillText(g.score >= best ? '★ NEW BEST! ★' : `Best: ${best}`, canvas.width / 2, canvas.height / 2 + 76);

  ctx.fillStyle = Math.floor(Date.now() / 450) % 2 === 0 ? '#fff' : '#8fa0c0';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS SPACE TO DRIVE AGAIN', canvas.width / 2, canvas.height / 2 + 124);
  ctx.restore();
}

/* ---------------- Main loop (fixed 60 Hz step) ---------------- */

let last = null;
function loop(ts) {
  if (last == null) last = ts;
  let dt = Math.min(0.05, (ts - last) / 1000);
  last = ts;
  while (dt > 0) {
    const step = Math.min(dt, 1 / 60);
    update(step);
    dt -= step;
  }
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
