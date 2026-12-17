/* ============================================================
   Soda Dash GP — road.js
   Pseudo-3D road engine: a track built from curved, hilly
   segments projected to the screen each frame, with rumble
   strips, lane lines, distance fog, roadside sprites and
   traffic cars. Classic arcade technique, original code.
   ============================================================ */

const Road = (() => {
  const SEG_LEN = 200;          // world length of one segment
  const RUMBLE = 3;             // segments per rumble stripe
  const ROAD_W = 2000;          // road half-width in world units
  const LANES = 3;
  const DRAW_DIST = 300;        // segments drawn
  const CAM_H = 1000;           // camera height
  const CAM_D = 1 / Math.tan((100 / 2) * Math.PI / 180);  // fov 100°
  const FOG_DENSITY = 4;

  let segments = [];
  let trackLength = 0;
  let checkpoints = [];

  const lastY = () => (segments.length ? segments[segments.length - 1].p2.world.y : 0);

  function addSegment(curve, y) {
    const n = segments.length;
    segments.push({
      index: n,
      p1: { world: { y: lastY(), z: n * SEG_LEN }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
      curve,
      sprites: [],
      cars: [],
      rumble: Math.floor(n / RUMBLE) % 2,
      checkpoint: false,
    });
  }

  const easeIn = (a, b, p) => a + (b - a) * p * p;
  const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);

  function addRoad(enter, hold, leave, curve, dy) {
    const startY = lastY();
    const endY = startY + dy * SEG_LEN;
    const total = enter + hold + leave;
    for (let i = 0; i < enter; i++) addSegment(easeIn(0, curve, i / enter), easeInOut(startY, endY, i / total));
    for (let i = 0; i < hold; i++) addSegment(curve, easeInOut(startY, endY, (enter + i) / total));
    for (let i = 0; i < leave; i++) addSegment(easeInOut(curve, 0, i / leave), easeInOut(startY, endY, (enter + hold + i) / total));
  }

  const addStraight = (n = 40) => addRoad(n, n, n, 0, 0);
  const addCurve = (n = 40, curve = 4, dy = 0) => addRoad(n, n, n, curve, dy);
  const addHill = (n = 40, dy = 40) => addRoad(n, n, n, 0, dy);
  function addSCurves() {
    addRoad(30, 30, 30, -3, 0);
    addRoad(30, 30, 30, 3, 15);
    addRoad(30, 30, 30, -4, -15);
    addRoad(30, 30, 30, 4, 0);
  }

  function build() {
    segments = [];
    addStraight(40);
    addSCurves();
    addCurve(50, 4, 20);
    addStraight(30);
    addHill(45, 55);
    addCurve(45, -5, -25);
    addStraight(25);
    addHill(40, -40);
    addCurve(55, 5, 10);
    addSCurves();
    addCurve(40, -6, 0);
    addHill(50, 45);
    addStraight(30);
    addCurve(45, 3, -35);
    addSCurves();
    addStraight(40);
    addCurve(50, -4, 25);
    addStraight(30);
    addHill(40, -35);
    addStraight(40);

    trackLength = segments.length * SEG_LEN;

    // Checkpoints at thirds of the track
    checkpoints = [];
    const cp = Math.floor(segments.length / 3);
    segments[cp].checkpoint = true;
    segments[cp * 2].checkpoint = true;
    checkpoints.push(cp, cp * 2);

    // Roadside scenery
    for (let n = 20; n < segments.length; n += 4) {
      const side = (n % 8 < 4) ? 1 : -1;
      if (n % 24 === 0) {
        segments[n].sprites.push({ source: 'billboard', offset: side * 1.7 });
      } else if (n % 12 === 0) {
        segments[n].sprites.push({ source: 'palm', offset: side * (1.6 + (n % 5) * 0.5) });
      } else if (n % 9 === 0) {
        segments[n].sprites.push({ source: 'bush', offset: side * (1.3 + (n % 4) * 0.35) });
      }
    }
    return trackLength;
  }

  function findSegment(z) {
    return segments[Math.floor(z / SEG_LEN) % segments.length];
  }

  function project(p, camX, camY, camZ, width, height) {
    p.camera.x = -camX;
    p.camera.y = p.world.y - camY;
    p.camera.z = p.world.z - camZ;
    p.screen.scale = CAM_D / p.camera.z;
    p.screen.x = Math.round(width / 2 + (p.screen.scale * p.camera.x * width) / 2);
    p.screen.y = Math.round(height / 2 - (p.screen.scale * p.camera.y * height) / 2);
    p.screen.w = Math.round((p.screen.scale * ROAD_W * width) / 2);
  }

  function fogFactor(dist) {
    return 1 / Math.pow(Math.E, (dist * dist * FOG_DENSITY));
  }

  const COLORS = {
    road: ['#3a3d4a', '#373a46'],
    grass: ['#4a3a5c', '#423452'],
    rumble: ['#c94f43', '#d8d3c8'],
    lane: '#cfc9d8',
    fog: [230, 150, 110],
  };

  function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  function renderSegment(ctx, width, lanes, y1, w1, x1, y2, w2, x2, rumble, fog) {
    const r1 = w1 / Math.max(6, 2 * lanes), r2 = w2 / Math.max(6, 2 * lanes);
    const l1 = w1 / Math.max(32, 8 * lanes), l2 = w2 / Math.max(32, 8 * lanes);

    ctx.fillStyle = COLORS.grass[rumble];
    ctx.fillRect(0, y2, width, y1 - y2);

    poly(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, COLORS.rumble[rumble]);
    poly(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, COLORS.rumble[rumble]);
    poly(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, COLORS.road[rumble]);

    if (rumble === 0) {
      const lw1 = (w1 * 2) / lanes, lw2 = (w2 * 2) / lanes;
      let lx1 = x1 - w1 + lw1, lx2 = x2 - w2 + lw2;
      for (let lane = 1; lane < lanes; lane++) {
        poly(ctx, lx1 - l1, y1, lx1 + l1, y1, lx2 + l2, y2, lx2 - l2, y2, COLORS.lane);
        lx1 += lw1; lx2 += lw2;
      }
    }

    if (fog < 1) {
      const [r, g, b] = COLORS.fog;
      ctx.fillStyle = `rgba(${r},${g},${b},${((1 - fog) * 0.85).toFixed(3)})`;
      ctx.fillRect(0, y2, width, y1 - y2);
    }
  }

  /* Render the full road; returns the player's world y for background parallax. */
  function render(ctx, width, height, position, playerX, cars) {
    const baseSegment = findSegment(position);
    const basePercent = (position % SEG_LEN) / SEG_LEN;
    const playerSegment = findSegment(position + playerZ());
    const playerPercent = ((position + playerZ()) % SEG_LEN) / SEG_LEN;
    const playerY = playerSegment.p1.world.y + (playerSegment.p2.world.y - playerSegment.p1.world.y) * playerPercent;
    const camY = playerY + CAM_H;

    let maxy = height;
    let x = 0;
    let dx = -(baseSegment.curve * basePercent);

    for (let n = 0; n < DRAW_DIST; n++) {
      const segment = segments[(baseSegment.index + n) % segments.length];
      segment.looped = segment.index < baseSegment.index;
      segment.fog = fogFactor(n / DRAW_DIST);
      segment.clip = maxy;

      const camZ = position - (segment.looped ? trackLength : 0);
      project(segment.p1, playerX * ROAD_W - x, camY, camZ, width, height);
      project(segment.p2, playerX * ROAD_W - x - dx, camY, camZ, width, height);

      x += dx;
      dx += segment.curve;

      if (segment.p1.camera.z <= CAM_D || segment.p2.screen.y >= maxy || segment.p2.screen.y >= segment.p1.screen.y) {
        continue;
      }

      renderSegment(ctx, width, LANES,
        segment.p1.screen.y, segment.p1.screen.w, segment.p1.screen.x,
        segment.p2.screen.y, segment.p2.screen.w, segment.p2.screen.x,
        segment.rumble, segment.fog);

      maxy = segment.p2.screen.y;
    }

    // Sprites and cars, far to near, clipped against the road already drawn
    for (let n = DRAW_DIST - 1; n > 0; n--) {
      const segment = segments[(baseSegment.index + n) % segments.length];
      for (const car of segment.cars) {
        const percent = (car.z % SEG_LEN) / SEG_LEN;
        const scale = segment.p1.screen.scale + (segment.p2.screen.scale - segment.p1.screen.scale) * percent;
        const cx = segment.p1.screen.x + (segment.p2.screen.x - segment.p1.screen.x) * percent
          + (scale * car.offset * ROAD_W * width) / 2;
        const baseY = segment.p1.screen.y + (segment.p2.screen.y - segment.p1.screen.y) * percent;
        drawScaled(ctx, car.source, cx, baseY, spriteWidth(car.source, scale, width), segment.clip);
      }
      for (const sprite of segment.sprites) {
        const scale = segment.p1.screen.scale;
        const cx = segment.p1.screen.x + (scale * sprite.offset * ROAD_W * width) / 2;
        drawScaled(ctx, sprite.source, cx, segment.p1.screen.y, spriteWidth(sprite.source, scale, width), segment.clip);
      }
    }

    return { playerY, playerSegment };
  }

  const SPRITE_SCALE = 0.22 / 24;   // tuned so the player car is ~20% of screen width
  function spriteWidth(source, scale, width) {
    const cv = SpriteCache[source];
    return cv ? (cv.width * scale * width * SPRITE_SCALE * ROAD_W) / 2 : 0;
  }

  function playerZ() { return CAM_H * CAM_D; }

  return {
    build, findSegment, render, playerZ, spriteWidth,
    get trackLength() { return trackLength; },
    get checkpoints() { return checkpoints; },
    get segmentCount() { return segments.length; },
    SEG_LEN, ROAD_W, LANES, CAM_H, CAM_D,
  };
})();
