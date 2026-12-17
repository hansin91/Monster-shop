/* ============================================================
   Soda Dash — world.js
   VERTICAL parallax city: the runner dashes UP the screen.
   Sky, moon, stars, clouds and birds ahead; a skyline on the
   horizon; building facades lining both sides of a vertical
   road that scrolls toward the camera with dashes, crosswalks,
   manholes and lamp posts. All procedural, deterministic seed.
   ============================================================ */

class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = canvas.width;
    this.H = canvas.height;
    this.horizon = Math.round(this.H * 0.30);
    this.roadLeft = Math.round(this.W * 0.20);
    this.roadRight = Math.round(this.W * 0.80);
    this.scrollY = 0;
    this.t = 0;
    this.seed = 987654;

    this.stars = this.makeStars();
    this.clouds = this.makeClouds();
    this.birds = this.makeBirds();
    this.skyline = this.makeSkylineStrip();
    this.cityL = this.makeSideStrip();
    this.cityR = this.makeSideStrip();
    this.roadTile = this.makeRoadTile();
    this.props = this.makeProps();
    this.foreground = this.makeForeground();
    this.vignette = this.makeVignette();
  }

  reset() { this.scrollY = 0; }

  rand() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  /* Gameplay lane centers across the road (0 = left, 1 = center, 2 = right). */
  laneX(l) {
    const rw = this.roadRight - this.roadLeft;
    return this.roadLeft + (rw * (l * 2 + 1)) / 6;
  }

  /* ---------------- construction-time generators ---------------- */

  makeStars() {
    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: this.rand() * this.W,
        y: this.rand() * this.horizon * 0.75,
        s: 0.8 + this.rand() * 1.6,
        ph: this.rand() * Math.PI * 2,
      });
    }
    return stars;
  }

  makeClouds() {
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: this.rand() * this.W,
        y: this.horizon * (0.15 + this.rand() * 0.45),
        rx: 40 + this.rand() * 55,
        ry: 9 + this.rand() * 11,
        a: 0.10 + this.rand() * 0.14,
      });
    }
    return clouds;
  }

  makeBirds() {
    const birds = [];
    for (let i = 0; i < 3; i++) {
      birds.push({
        x: this.rand() * this.W,
        y: this.horizon * (0.25 + this.rand() * 0.45),
        sp: 0.3 + this.rand() * 0.3,
        ph: this.rand() * Math.PI * 2,
      });
    }
    return birds;
  }

  /* Distant skyline sitting on the horizon (static strip). */
  makeSkylineStrip() {
    const w = this.W * 2;
    const h = Math.round(this.H * 0.24);
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    let x = 0;
    while (x < w) {
      const bw = 34 + this.rand() * 80;
      const bh = h * 0.3 + this.rand() * h * 0.65;
      const top = h - bh;
      const grad = c.createLinearGradient(x, 0, x + bw, 0);
      grad.addColorStop(0, '#26355c');
      grad.addColorStop(1, '#1e2a4b');
      c.fillStyle = grad;
      if (this.rand() > 0.65) {
        const stepW = bw * 0.5;
        c.fillRect(x, top + bh * 0.2, bw, bh);
        c.fillRect(x + (bw - stepW) / 2, top, stepW, bh);
      } else {
        c.fillRect(x, top, bw, bh);
      }
      const winColors = ['rgba(255, 236, 150, 0.45)', 'rgba(180, 210, 255, 0.30)'];
      for (let wy = top + 7; wy < h - 6; wy += 12) {
        for (let wx = x + 4; wx < x + bw - 7; wx += 10) {
          if (this.rand() > 0.5) {
            c.fillStyle = winColors[this.rand() > 0.75 ? 1 : 0];
            c.fillRect(wx, wy, 4, 6);
          }
        }
      }
      const r = this.rand();
      if (r > 0.78) {
        const ax = x + bw * (0.25 + this.rand() * 0.5);
        c.fillStyle = '#1e2a4b';
        c.fillRect(ax, top - 12, 2, 12);
        c.fillStyle = 'rgba(255, 90, 90, 0.8)';
        c.fillRect(ax - 1, top - 15, 4, 3);
      } else if (r > 0.55) {
        c.fillStyle = '#26355c';
        c.fillRect(x + bw * 0.25, top - 10, 12, 10);
        c.fillRect(x + bw * 0.25 + 2, top - 2, 2, 3);
        c.fillRect(x + bw * 0.25 + 8, top - 2, 2, 3);
      }
      x += bw + 4 + this.rand() * 14;
    }
    return cv;
  }

  /* Vertical strip of building facades lining one side of the street. */
  makeSideStrip() {
    const w = this.roadLeft;                       // 192
    const th = 1600;                               // tile height
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = th;
    const c = cv.getContext('2d');
    const colors = ['#8c5646', '#4f6b58', '#566494', '#96794a', '#6f5480', '#3f6b78'];
    const neon = ['#ff7a5c', '#6cf0c0', '#7ab8ff', '#ffd76c', '#e08cff', '#6ce8ff'];
    const signs = ['CAFÉ', 'MART', 'RAMEN', 'BIKES', 'ARCADE', 'BOOKS', 'DINER', 'FLORIST'];
    let y = 0, i = 0;
    while (y < th) {
      const bh = 150 + Math.floor(this.rand() * 120);
      const col = colors[i % colors.length];
      const nc = neon[i % neon.length];
      const top = y;

      // Wall with shading toward the road edge
      c.fillStyle = col;
      c.fillRect(0, top, w, bh);
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.fillRect(w - 16, top, 16, bh);

      // Window grid
      const win = ['rgba(255, 236, 150, 0.4)', 'rgba(180, 210, 255, 0.25)'];
      for (let wy = top + 14; wy < top + bh - 44; wy += 22) {
        for (let wx = 10; wx < w - 26; wx += 26) {
          if (this.rand() > 0.4) {
            c.fillStyle = win[this.rand() > 0.7 ? 1 : 0];
            c.fillRect(wx, wy, 14, 12);
            c.fillStyle = 'rgba(0,0,0,0.3)';
            c.fillRect(wx, wy + 12, 14, 2);
          }
        }
      }

      // Balcony on some floors
      if (this.rand() > 0.6) {
        const by = top + 30 + this.rand() * (bh - 80);
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.fillRect(8, by, w - 30, 4);
        c.fillRect(8, by - 12, 3, 12);
        c.fillRect(w - 26, by - 12, 3, 12);
      }

      // Ground-floor shop band
      const shopTop = top + bh - 42;
      c.fillStyle = 'rgba(15, 20, 35, 0.75)';
      c.fillRect(4, shopTop, w - 24, 42);
      const glow = c.createLinearGradient(0, shopTop, 0, shopTop + 42);
      glow.addColorStop(0, 'rgba(255, 224, 150, 0.4)');
      glow.addColorStop(1, 'rgba(255, 200, 120, 0.08)');
      c.fillStyle = glow;
      c.fillRect(4, shopTop, w - 24, 42);
      // awning
      c.fillStyle = '#e8e0d0';
      c.fillRect(2, shopTop - 10, w - 20, 8);
      c.fillStyle = col;
      for (let ax = 2; ax < w - 22; ax += 14) c.fillRect(ax, shopTop - 10, 7, 8);
      // neon sign
      c.fillStyle = nc;
      c.font = 'bold 12px monospace';
      c.textAlign = 'center';
      c.shadowColor = nc;
      c.shadowBlur = 8;
      c.fillText(signs[i % signs.length], w / 2 - 6, shopTop - 16);
      c.shadowBlur = 0;

      // Roofline + clutter
      c.fillStyle = 'rgba(0,0,0,0.3)';
      c.fillRect(0, top, w, 5);
      if (this.rand() > 0.6) {
        c.fillStyle = 'rgba(0,0,0,0.4)';
        c.fillRect(w - 44, top - 12, 18, 12);
      }

      y += bh + 6;
      i++;
    }
    return cv;
  }

  /* Road tile: asphalt, lane dashes, crosswalks, manholes, cracks, sidewalks. */
  makeRoadTile() {
    const w = this.W;
    const th = 1200;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = th;
    const c = cv.getContext('2d');
    const rl = this.roadLeft, rr = this.roadRight;

    // Sidewalk strips both sides
    c.fillStyle = '#6b6f7a';
    c.fillRect(rl - 18, 0, 18, th);
    c.fillRect(rr, 0, 18, th);
    c.strokeStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < th; y += 64) {
      c.beginPath(); c.moveTo(rl - 18, y); c.lineTo(rl, y + 4); c.stroke();
      c.beginPath(); c.moveTo(rr, y); c.lineTo(rr + 18, y + 4); c.stroke();
    }
    c.fillStyle = '#7d828e';
    c.fillRect(rl - 3, 0, 3, th);
    c.fillRect(rr, 0, 3, th);
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.fillRect(rl - 18, 0, 2, th);
    c.fillRect(rr + 16, 0, 2, th);

    // Asphalt
    c.fillStyle = '#3a3d46';
    c.fillRect(rl, 0, rr - rl, th);
    for (let i = 0; i < 420; i++) {
      c.fillStyle = this.rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.10)';
      c.fillRect(rl + this.rand() * (rr - rl), this.rand() * th, 2, 2);
    }

    // Lane divider dashes (between the 3 lanes)
    const b1 = Math.round((this.laneX(0) + this.laneX(1)) / 2);
    const b2 = Math.round((this.laneX(1) + this.laneX(2)) / 2);
    c.fillStyle = 'rgba(220, 220, 210, 0.75)';
    for (let y = 0; y < th; y += 64) {
      c.fillRect(b1 - 2, y, 4, 34);
      c.fillRect(b2 - 2, y, 4, 34);
    }

    // Crosswalk bands
    for (let y = 180; y < th; y += 700) {
      c.fillStyle = 'rgba(230, 230, 225, 0.45)';
      for (let k = 0; k < 5; k++) {
        c.fillRect(rl + 8, y + k * 14, rr - rl - 16, 7);
      }
    }

    // Manholes
    for (let y = 320; y < th; y += 470) {
      const mx = this.laneX(Math.floor(this.rand() * 3));
      c.fillStyle = '#2c2f36';
      c.beginPath(); c.ellipse(mx, y, 13, 8, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.10)';
      c.lineWidth = 1;
      c.beginPath(); c.ellipse(mx, y, 10, 6, 0, 0, Math.PI * 2); c.stroke();
    }

    // Oil stains + cracks
    for (let i = 0; i < 14; i++) {
      c.fillStyle = 'rgba(0,0,0,0.14)';
      c.beginPath();
      c.ellipse(rl + 30 + this.rand() * (rr - rl - 60), this.rand() * th,
        10 + this.rand() * 16, 6 + this.rand() * 8, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 22; i++) {
      const cx = rl + this.rand() * (rr - rl), cy = this.rand() * th;
      c.beginPath(); c.moveTo(cx, cy);
      c.lineTo(cx + (this.rand() - 0.5) * 14, cy + 8 + this.rand() * 14);
      c.stroke();
    }
    return cv;
  }

  /* Lamp posts along both sidewalks (pre-rendered, one flipped). */
  makeProps() {
    const lampCv = this.propCanvas(96, 112, (c) => {
      const g = c.createRadialGradient(72, 26, 4, 72, 26, 30);
      g.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
      g.addColorStop(1, 'rgba(255, 214, 130, 0)');
      c.fillStyle = g;
      c.fillRect(30, 0, 66, 60);
      c.fillStyle = '#22252e';
      c.fillRect(44, 24, 5, 88);
      c.fillRect(46, 22, 22, 4);
      c.fillStyle = '#f5d98a';
      c.fillRect(64, 24, 14, 7);
      c.fillStyle = '#22252e';
      c.fillRect(62, 22, 18, 3);
      c.fillStyle = 'rgba(255, 214, 130, 0.22)';
      c.beginPath();
      c.moveTo(64, 31); c.lineTo(78, 31);
      c.lineTo(96, 112); c.lineTo(46, 112);
      c.closePath(); c.fill();
    });
    const lampR = this.propCanvas(96, 112, (c) => {
      c.translate(96, 0);
      c.scale(-1, 1);
      c.drawImage(lampCv, 0, 0);
    });

    const items = [];
    const loop = this.H + 240;
    let y = 0, side = 1;
    while (y < loop) {
      items.push({ y, side });
      y += 250 + this.rand() * 130;
      side = -side;
    }
    return { items, loop, lampL: lampCv, lampR };
  }

  propCanvas(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'));
    return cv;
  }

  /* Dark silhouette strip (bushes + bollards) drawn in front of everything. */
  makeForeground() {
    const w = this.W * 2;
    const h = 46;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.fillStyle = '#141722';
    for (let x = 0; x < w; x += 30 + this.rand() * 40) {
      const r = 14 + this.rand() * 16;
      c.beginPath(); c.arc(x, h, r, Math.PI, 0); c.fill();
    }
    c.fillRect(0, h - 14, w, 14);
    for (let x = 60; x < w; x += 180 + this.rand() * 160) {
      c.fillRect(x, h - 34, 7, 24);
      c.fillRect(x - 2, h - 37, 11, 4);
    }
    c.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 60; i++) {
      c.fillRect(this.rand() * w, h - 10 - this.rand() * 10, 2, 2);
    }
    return { canvas: cv, parallax: 1.35, h };
  }

  makeVignette() {
    const cv = document.createElement('canvas');
    cv.width = this.W; cv.height = this.H;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(
      this.W / 2, this.H / 2, this.H * 0.45,
      this.W / 2, this.H / 2, this.H * 0.95
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(8, 10, 22, 0.38)');
    c.fillStyle = g;
    c.fillRect(0, 0, this.W, this.H);
    return cv;
  }

  /* ---------------- per-frame ---------------- */

  update(speed) {
    this.scrollY += speed;
    this.t++;
  }

  draw() {
    const ctx = this.ctx;
    const t = this.t;
    const hz = this.horizon;

    // Sky ahead (dusk gradient compressed above the horizon)
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#141c38');
    sky.addColorStop(0.5, '#2c3260');
    sky.addColorStop(0.8, '#6a4a78');
    sky.addColorStop(1, '#c97a5a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.W, hz + 2);

    // Twinkling stars
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.03 + s.ph));
      ctx.globalAlpha = tw * 0.9;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;

    // Moon with glow and craters
    const mx = this.W * 0.16, my = hz * 0.35, mr = 22;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3);
    mg.addColorStop(0, 'rgba(220, 226, 255, 0.22)');
    mg.addColorStop(1, 'rgba(220, 226, 255, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    ctx.fillStyle = '#e6e3d5';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160, 160, 150, 0.5)';
    ctx.beginPath(); ctx.arc(mx - 7, my - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 6, my + 7, 3, 0, Math.PI * 2); ctx.fill();

    // Low sun bleeding over the horizon
    const sx = this.W * 0.75, sy = hz - 6, sr = 30;
    const sg = ctx.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3);
    sg.addColorStop(0, 'rgba(255, 190, 120, 0.5)');
    sg.addColorStop(1, 'rgba(255, 190, 120, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx - sr * 3, sy - sr * 3, sr * 6, sr * 6);
    ctx.fillStyle = 'rgba(255, 224, 170, 0.95)';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

    // Clouds
    for (const cl of this.clouds) {
      ctx.globalAlpha = cl.a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.ellipse(cl.x + cl.rx * 0.7, cl.y + 3, cl.rx * 0.6, cl.ry * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Birds
    ctx.strokeStyle = 'rgba(20, 24, 40, 0.8)';
    ctx.lineWidth = 2;
    for (const b of this.birds) {
      const bx = (b.x - t * b.sp) % (this.W + 100);
      const px = bx < -50 ? bx + this.W + 100 : bx;
      const by = b.y + Math.sin(t * 0.02 + b.ph) * 6;
      const flap = Math.sin(t * 0.25 + b.ph) * 4;
      ctx.beginPath();
      ctx.moveTo(px - 7, by - flap);
      ctx.quadraticCurveTo(px, by + 3, px + 7, by - flap);
      ctx.stroke();
    }

    // Distant skyline on the horizon
    const slH = this.skyline.height;
    for (let x = 0; x < this.W; x += this.skyline.width) {
      ctx.drawImage(this.skyline, x, hz - slH);
    }

    // Everything below the horizon (street scrolling toward the camera)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, hz, this.W, this.H - hz);
    ctx.clip();
    ctx.fillStyle = '#20242e';
    ctx.fillRect(0, hz, this.W, this.H - hz);

    // Side building strips (slightly slower than the road for depth)
    const stripH = this.cityL.height;
    const so = -((this.scrollY * 0.85) % stripH);
    for (let y = so - stripH; y < this.H; y += stripH) {
      ctx.drawImage(this.cityL, 0, y);
      ctx.drawImage(this.cityR, this.W - this.cityR.width, y);
    }

    // Road tile
    const rtH = this.roadTile.height;
    const ro = -((this.scrollY * 1.0) % rtH);
    for (let y = ro - rtH; y < this.H; y += rtH) {
      ctx.drawImage(this.roadTile, 0, y);
    }

    // Distance haze on the road
    const fog = ctx.createLinearGradient(0, hz, 0, hz + 90);
    fog.addColorStop(0, 'rgba(230, 150, 110, 0.30)');
    fog.addColorStop(1, 'rgba(230, 150, 110, 0)');
    ctx.fillStyle = fog;
    ctx.fillRect(this.roadLeft - 18, hz, this.W, 90);

    // Lamp posts (scroll with the road)
    const P = this.props;
    const span = this.H - hz + 240;
    for (const it of P.items) {
      const py = hz - 130 + ((it.y + this.scrollY) % span);
      if (py < hz - 120 || py > this.H + 10) continue;
      const cv = it.side < 0 ? P.lampL : P.lampR;
      const lx = it.side < 0 ? this.roadLeft - 53 : this.roadRight - 43;
      ctx.drawImage(cv, lx, py - cv.height);
      const poolX = it.side < 0 ? this.roadLeft + 18 : this.roadRight - 18;
      ctx.save();
      ctx.globalAlpha = 0.15;
      const pool = ctx.createRadialGradient(poolX, py, 4, poolX, py, 55);
      pool.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
      pool.addColorStop(1, 'rgba(255, 214, 130, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath(); ctx.ellipse(poolX, py, 56, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Vignette
    ctx.drawImage(this.vignette, 0, 0);
  }

  /* Foreground silhouettes — call after gameplay drawing. */
  drawForeground() {
    const f = this.foreground;
    const w = f.canvas.width;
    let ox = -((this.scrollY * 0.5) % w);
    if (ox > 0) ox -= w;
    for (let x = ox; x < this.W; x += w) {
      this.ctx.drawImage(f.canvas, x, this.H - f.h);
    }
  }
}
