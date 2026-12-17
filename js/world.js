/* ============================================================
   Soda Dash — world.js
   Polished parallax dusk-city environment: sky with stars, moon,
   clouds and birds; layered skylines with rooftop clutter and haze;
   detailed storefronts; street furniture with lamp glow; tiled
   sidewalk; textured road; foreground silhouette strip. All drawn
   procedurally with a deterministic seed.
   ============================================================ */

class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = canvas.width;
    this.H = canvas.height;
    this.groundY = this.H * 0.78;   // where the runner's feet are
    this.scrollX = 0;
    this.t = 0;
    this.seed = 987654;

    this.stars = this.makeStars();
    this.clouds = this.makeClouds();
    this.birds = this.makeBirds();
    this.farCity = this.makeSkyline(0.20, '#26355c', '#1e2a4b', 0.55, true);
    this.midCity = this.makeSkyline(0.42, '#3a5484', '#2e4270', 0.42, false);
    this.shops = this.makeShops();
    this.props = this.makeProps();
    this.road = this.makeRoad();
    this.foreground = this.makeForeground();
    this.vignette = this.makeVignette();
  }

  reset() { this.scrollX = 0; }

  rand() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  /* ---------------- construction-time generators ---------------- */

  makeStars() {
    const stars = [];
    for (let i = 0; i < 110; i++) {
      stars.push({
        x: this.rand() * this.W,
        y: this.rand() * this.H * 0.38,
        s: 0.8 + this.rand() * 1.6,
        ph: this.rand() * Math.PI * 2,
      });
    }
    return stars;
  }

  makeClouds() {
    const clouds = [];
    for (let i = 0; i < 9; i++) {
      clouds.push({
        x: this.rand() * (this.W + 400),
        y: this.H * (0.06 + this.rand() * 0.22),
        rx: 45 + this.rand() * 55,
        ry: 10 + this.rand() * 12,
        p: 0.04 + this.rand() * 0.05,
        a: 0.10 + this.rand() * 0.14,
      });
    }
    return clouds;
  }

  makeBirds() {
    const birds = [];
    for (let i = 0; i < 4; i++) {
      birds.push({
        x: this.rand() * this.W,
        y: this.H * (0.12 + this.rand() * 0.18),
        sp: 0.22 + this.rand() * 0.18,
        ph: this.rand() * Math.PI * 2,
      });
    }
    return birds;
  }

  /* Layer of building silhouettes rendered once to an offscreen canvas. */
  makeSkyline(parallax, colorA, colorB, maxH, detailed) {
    const w = this.W * 2;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = this.H;
    const c = cv.getContext('2d');
    let x = 0;
    while (x < w) {
      const bw = 34 + this.rand() * 78;
      const bh = this.H * 0.08 + this.rand() * this.H * maxH;
      const top = this.groundY - bh - this.H * 0.20;
      const grad = c.createLinearGradient(x, 0, x + bw, 0);
      grad.addColorStop(0, colorA);
      grad.addColorStop(1, colorB);
      c.fillStyle = grad;

      // Stepped top on some buildings
      if (detailed && this.rand() > 0.6) {
        const stepW = bw * 0.5;
        const stepH = bh * 0.22;
        c.fillRect(x, top + stepH, bw, bh);
        c.fillRect(x + (bw - stepW) / 2, top, stepW, bh);
      } else {
        c.fillRect(x, top, bw, bh);
      }

      // Windows
      const winColors = ['rgba(255, 236, 150, 0.45)', 'rgba(180, 210, 255, 0.30)'];
      for (let wy = top + 8; wy < this.groundY - this.H * 0.24; wy += 13) {
        for (let wx = x + 4; wx < x + bw - 7; wx += 11) {
          if (this.rand() > 0.52) {
            c.fillStyle = winColors[this.rand() > 0.75 ? 1 : 0];
            c.fillRect(wx, wy, 5, 7);
          }
        }
      }

      // Rooftop clutter
      if (detailed) {
        const r = this.rand();
        c.fillStyle = colorB;
        if (r > 0.75) {                       // antenna
          const ax = x + bw * (0.25 + this.rand() * 0.5);
          c.fillRect(ax, top - 16, 2, 16);
          c.fillStyle = 'rgba(255, 90, 90, 0.8)';
          c.fillRect(ax - 1, top - 19, 4, 3);
        } else if (r > 0.5) {                 // water tank
          const tx = x + bw * (0.2 + this.rand() * 0.4);
          c.fillStyle = colorA;
          c.fillRect(tx, top - 14, 14, 12);
          c.fillRect(tx + 2, top - 2, 2, 4);
          c.fillRect(tx + 10, top - 2, 2, 4);
        } else if (r > 0.3) {                 // AC lump
          c.fillRect(x + bw * 0.6, top - 6, 12, 6);
        }
      }
      x += bw + 4 + this.rand() * 16;
    }
    return { canvas: cv, parallax };
  }

  /* Street-level storefronts at 0.75 parallax, sitting on the sidewalk. */
  makeShops() {
    const w = this.W * 2;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = this.H;
    const c = cv.getContext('2d');
    const baseY = this.groundY + 6;
    const colors = ['#b0543f', '#4f7d5b', '#5c6b9e', '#a3803c', '#7d5a8c', '#3f7d8c'];
    const neon = ['#ff7a5c', '#6cf0c0', '#7ab8ff', '#ffd76c', '#e08cff', '#6ce8ff'];
    const signs = ['CAFÉ', 'MART', 'RAMEN', 'BIKES', 'ARCADE', 'BOOKS', 'DINER', 'FLORIST'];
    let x = 0, i = 0;
    while (x < w) {
      const bw = 130 + Math.floor(this.rand() * 110);
      const bh = 95 + Math.floor(this.rand() * 60);
      const top = baseY - bh;
      const col = colors[i % colors.length];
      const nc = neon[i % neon.length];

      // Wall with subtle vertical shading
      const wall = c.createLinearGradient(x, 0, x + bw, 0);
      wall.addColorStop(0, col);
      wall.addColorStop(0.85, col);
      wall.addColorStop(1, 'rgba(0,0,0,0.25)');
      c.fillStyle = col;
      c.fillRect(x, top, bw, bh);
      c.fillStyle = 'rgba(0,0,0,0.14)';
      c.fillRect(x + bw - 14, top, 14, bh);

      // Awning with scalloped edge
      c.fillStyle = '#e8e0d0';
      c.fillRect(x + 6, top + 36, bw - 12, 11);
      c.fillStyle = col;
      for (let ax = x + 6; ax < x + bw - 12; ax += 16) c.fillRect(ax, top + 36, 8, 11);
      c.fillStyle = 'rgba(0,0,0,0.25)';
      for (let ax = x + 10; ax < x + bw - 12; ax += 16) c.fillRect(ax, top + 47, 4, 4);

      // Display window with shelves
      const winW = bw * 0.42, winH = bh - 66;
      c.fillStyle = 'rgba(18, 24, 40, 0.8)';
      c.fillRect(x + 10, top + 56, winW, winH);
      const glow = c.createLinearGradient(0, top + 56, 0, top + 56 + winH);
      glow.addColorStop(0, 'rgba(255, 224, 150, 0.38)');
      glow.addColorStop(1, 'rgba(255, 200, 120, 0.10)');
      c.fillStyle = glow;
      c.fillRect(x + 10, top + 56, winW, winH);
      c.fillStyle = 'rgba(255,255,255,0.25)';
      c.fillRect(x + 10, top + 56 + winH * 0.45, winW, 2);
      c.fillRect(x + 10, top + 56 + winH * 0.75, winW, 2);
      c.fillStyle = nc;                      // items on shelves
      for (let s = 0; s < 3; s++) {
        for (let it = 0; it < 4; it++) {
          if (this.rand() > 0.4) c.fillRect(x + 14 + it * (winW / 4.6), top + 60 + s * winH * 0.3, 5, 6);
        }
      }

      // Door with knob
      const dx = x + bw * 0.58;
      c.fillStyle = 'rgba(15, 20, 35, 0.9)';
      c.fillRect(dx, top + 56, 26, bh - 56);
      c.fillStyle = 'rgba(255, 224, 150, 0.5)';
      c.fillRect(dx + 4, top + 62, 18, 14);
      c.fillStyle = '#f5d23c';
      c.fillRect(dx + 20, top + 56 + (bh - 56) / 2, 3, 3);

      // Neon sign + halo
      c.fillStyle = nc;
      c.font = 'bold 15px monospace';
      c.textAlign = 'center';
      c.shadowColor = nc;
      c.shadowBlur = 9;
      c.fillText(signs[i % signs.length], x + bw / 2, top + 26);
      c.shadowBlur = 0;

      // String lights under awning
      for (let lx = x + 12; lx < x + bw - 14; lx += 14) {
        c.fillStyle = 'rgba(255, 236, 150, 0.85)';
        c.fillRect(lx, top + 51, 3, 3);
      }

      // AC box on some facades
      if (this.rand() > 0.55) {
        c.fillStyle = '#8b949e';
        c.fillRect(x + bw - 40, top + 40, 16, 10);
        c.fillStyle = 'rgba(0,0,0,0.35)';
        c.fillRect(x + bw - 37, top + 43, 10, 4);
      }

      // Roofline + optional water tank
      c.fillStyle = 'rgba(0,0,0,0.28)';
      c.fillRect(x, top, bw, 4);
      if (this.rand() > 0.7) {
        c.fillStyle = 'rgba(0,0,0,0.4)';
        c.fillRect(x + bw - 34, top - 14, 16, 14);
        c.fillRect(x + bw - 31, top - 18, 10, 4);
      }

      x += bw + 8 + Math.floor(this.rand() * 20);
      i++;
    }
    return { canvas: cv, parallax: 0.75 };
  }

  /* Street furniture pre-rendered as small sprites, scattered on a loop. */
  makeProps() {
    const lamp = this.propCanvas(96, 112, (c) => {
      // glow halo
      const g = c.createRadialGradient(72, 26, 4, 72, 26, 30);
      g.addColorStop(0, 'rgba(255, 214, 130, 0.55)');
      g.addColorStop(1, 'rgba(255, 214, 130, 0)');
      c.fillStyle = g;
      c.fillRect(30, 0, 66, 60);
      c.fillStyle = '#22252e';                       // pole
      c.fillRect(44, 24, 5, 88);
      c.fillRect(46, 22, 22, 4);                     // arm
      c.fillStyle = '#f5d98a';                       // head
      c.fillRect(64, 24, 14, 7);
      c.fillStyle = '#22252e';
      c.fillRect(62, 22, 18, 3);
      c.fillStyle = 'rgba(255, 214, 130, 0.25)';     // light cone
      c.beginPath();
      c.moveTo(64, 31); c.lineTo(78, 31);
      c.lineTo(96, 112); c.lineTo(46, 112);
      c.closePath(); c.fill();
    });

    const tree = this.propCanvas(74, 96, (c) => {
      c.fillStyle = '#4a3421';
      c.fillRect(33, 52, 8, 44);
      c.fillStyle = '#2f4a38';
      c.beginPath(); c.arc(37, 36, 22, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(19, 48, 15, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(56, 46, 16, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3e6047';
      c.beginPath(); c.arc(31, 30, 12, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(52, 40, 9, 0, Math.PI * 2); c.fill();
    });

    const bush = this.propCanvas(52, 30, (c) => {
      c.fillStyle = '#2c4534';
      c.beginPath(); c.arc(14, 20, 12, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(30, 16, 14, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(43, 22, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3a5a42';
      c.beginPath(); c.arc(26, 14, 8, 0, Math.PI * 2); c.fill();
    });

    const hydrant = this.propCanvas(16, 24, (c) => {
      c.fillStyle = '#c23b30';
      c.fillRect(4, 8, 8, 14);
      c.fillRect(6, 4, 4, 5);
      c.fillRect(1, 10, 14, 4);
      c.fillStyle = '#8f2a22';
      c.fillRect(4, 19, 8, 4);
    });

    const trash = this.propCanvas(20, 28, (c) => {
      c.fillStyle = '#3c4450';
      c.fillRect(3, 7, 14, 21);
      c.fillStyle = '#2b323c';
      c.fillRect(2, 4, 16, 4);
      c.fillRect(3, 12, 14, 2);
    });

    const bench = this.propCanvas(46, 26, (c) => {
      c.fillStyle = '#6b4a2a';
      c.fillRect(2, 8, 42, 5);
      c.fillRect(2, 16, 42, 4);
      c.fillStyle = '#3c3c46';
      c.fillRect(4, 13, 4, 13);
      c.fillRect(38, 13, 4, 13);
    });

    const extras = [
      { cv: tree, wt: 3 }, { cv: bush, wt: 4 }, { cv: hydrant, wt: 2 },
      { cv: trash, wt: 2 }, { cv: bench, wt: 1 },
    ];
    const extraTotal = extras.reduce((a, e) => a + e.wt, 0);

    const items = [];
    const loop = this.W * 2;
    let x = 30;
    while (x < loop) {
      items.push({ x, cv: lamp });
      x += 150 + this.rand() * 110;
      if (this.rand() > 0.3) {
        let r = this.rand() * extraTotal;
        let pick = extras[0];
        for (const e of extras) { r -= e.wt; if (r <= 0) { pick = e; break; } }
        items.push({ x: x - 60 - this.rand() * 40, cv: pick.cv });
      }
    }
    items.sort((a, b) => a.x - b.x);
    return { items, loop, parallax: 0.85, baseY: this.groundY - 78 };
  }

  propCanvas(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'));
    return cv;
  }

  /* Road strip pre-rendered: asphalt noise, dashes, manholes, cracks. */
  makeRoad() {
    const w = this.W * 2;
    const h = 42;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.fillStyle = '#3a3d46';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {                 // asphalt speckle
      c.fillStyle = this.rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.10)';
      c.fillRect(this.rand() * w, this.rand() * h, 2, 2);
    }
    c.fillStyle = '#e8d44c';                        // dashes
    for (let x = 0; x < w; x += 70) c.fillRect(x, 20, 38, 5);
    for (let x = 200; x < w; x += 420) {            // manholes
      c.fillStyle = '#2c2f36';
      c.beginPath(); c.ellipse(x, 32, 13, 4, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.10)';
      c.lineWidth = 1;
      c.beginPath(); c.ellipse(x, 32, 10, 3, 0, 0, Math.PI * 2); c.stroke();
    }
    c.strokeStyle = 'rgba(0,0,0,0.25)';             // cracks
    for (let i = 0; i < 26; i++) {
      const cx = this.rand() * w, cy = this.rand() * h;
      c.beginPath(); c.moveTo(cx, cy);
      c.lineTo(cx + 8 + this.rand() * 14, cy + (this.rand() - 0.5) * 8);
      c.stroke();
    }
    return { canvas: cv, parallax: 1.0 };
  }

  /* Dark silhouette strip drawn in front of everything (bushes, bollards). */
  makeForeground() {
    const w = this.W * 2;
    const h = 46;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    c.fillStyle = '#141722';
    for (let x = 0; x < w; x += 30 + this.rand() * 40) {   // bushes
      const r = 14 + this.rand() * 16;
      c.beginPath(); c.arc(x, h, r, Math.PI, 0); c.fill();
    }
    c.fillRect(0, h - 14, w, 14);
    for (let x = 60; x < w; x += 180 + this.rand() * 160) { // bollards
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
    this.scrollX += speed;
    this.t++;
  }

  drawLayer(layer, yOffset = 0) {
    const w = layer.canvas.width;
    let ox = -((this.scrollX * layer.parallax) % w);
    if (ox > 0) ox -= w;
    for (let x = ox; x < this.W; x += w) {
      this.ctx.drawImage(layer.canvas, x, yOffset);
    }
  }

  draw() {
    const ctx = this.ctx;
    const t = this.t;

    // Sky gradient (dusk)
    const sky = ctx.createLinearGradient(0, 0, 0, this.H);
    sky.addColorStop(0, '#141c38');
    sky.addColorStop(0.35, '#2c3260');
    sky.addColorStop(0.62, '#6a4a78');
    sky.addColorStop(0.82, '#c97a5a');
    sky.addColorStop(1, '#e8a05c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.W, this.H);

    // Stars with twinkle (fade out toward horizon)
    for (const s of this.stars) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.03 + s.ph));
      const fade = 1 - s.y / (this.H * 0.45);
      ctx.globalAlpha = tw * fade * 0.9;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;

    // Moon with craters and glow
    const mx = this.W * 0.18, my = this.H * 0.14, mr = 26;
    const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3);
    mg.addColorStop(0, 'rgba(220, 226, 255, 0.22)');
    mg.addColorStop(1, 'rgba(220, 226, 255, 0)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    ctx.fillStyle = '#e6e3d5';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(160, 160, 150, 0.5)';
    ctx.beginPath(); ctx.arc(mx - 8, my - 5, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 7, my + 8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 3, my - 10, 2.5, 0, Math.PI * 2); ctx.fill();

    // Low sun with warm glow
    const sx = this.W * 0.78, sy = this.H * 0.55, sr = 42;
    const sg = ctx.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3.2);
    sg.addColorStop(0, 'rgba(255, 190, 120, 0.5)');
    sg.addColorStop(1, 'rgba(255, 190, 120, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
    ctx.fillStyle = 'rgba(255, 224, 170, 0.95)';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();

    // Drifting clouds (two depths)
    for (const cl of this.clouds) {
      const loop = this.W + 500;
      const cx = (((cl.x - this.scrollX * cl.p - t * 0.12) % loop) + loop) % loop - 200;
      ctx.globalAlpha = cl.a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cl.rx * 0.7, cl.y + 4, cl.rx * 0.6, cl.ry * 0.8, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cl.rx * 0.6, cl.y + 3, cl.rx * 0.5, cl.ry * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Birds
    ctx.strokeStyle = 'rgba(20, 24, 40, 0.8)';
    ctx.lineWidth = 2;
    for (const b of this.birds) {
      const loop = this.W + 200;
      const bx = (((b.x - this.scrollX * b.sp - t * 0.5) % loop) + loop) % loop - 100;
      const by = b.y + Math.sin(t * 0.02 + b.ph) * 8;
      const flap = Math.sin(t * 0.25 + b.ph) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by - flap);
      ctx.quadraticCurveTo(bx, by + 3, bx + 7, by - flap);
      ctx.stroke();
    }

    // City layers with atmospheric haze between them
    this.drawLayer(this.farCity, this.H * 0.10);
    this.haze('rgba(210, 130, 100, 0.16)', this.H * 0.30, this.H * 0.34);
    this.drawLayer(this.midCity, this.H * 0.20);
    this.haze('rgba(230, 150, 110, 0.13)', this.H * 0.46, this.H * 0.30);
    this.drawLayer(this.shops, 0);

    // Sidewalk with tiles, curb, and wear
    const gy = this.groundY;
    ctx.fillStyle = '#6b6f7a';
    ctx.fillRect(0, gy, this.W, this.H - gy);
    ctx.fillStyle = '#7d828e';
    ctx.fillRect(0, gy, this.W, 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    ctx.lineWidth = 1;
    const tileOff = -((this.scrollX * 1.0) % 64);
    for (let x = tileOff; x < this.W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 5);
      ctx.lineTo(x - 4, gy + 34);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.10)';
    ctx.beginPath();
    ctx.moveTo(0, gy + 34); ctx.lineTo(this.W, gy + 34);
    ctx.stroke();
    for (let i = 0; i < 40; i++) {                  // fixed wear speckles
      const px = (((i * 137.5 - this.scrollX) % this.W) + this.W) % this.W;
      ctx.fillStyle = i % 3 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(px, gy + 8 + ((i * 53) % 28), 3, 2);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';             // curb shadow
    ctx.fillRect(0, this.H - 46, this.W, 4);

    // Street furniture (lamps, trees, hydrants…) behind the play lanes
    const P = this.props;
    const pOff = -((this.scrollX * P.parallax) % P.loop);
    for (const it of P.items) {
      let px = it.x + pOff;
      if (px < -120) px += P.loop;
      if (px > this.W || px < -120) continue;
      const baseY = P.baseY + (it.cv.height > 60 ? 0 : 10);
      ctx.drawImage(it.cv, px, baseY - it.cv.height);
      if (it.cv.height > 100) {                     // lamp light pool
        ctx.save();
        ctx.globalAlpha = 0.16;
        const pool = ctx.createRadialGradient(px + 71, baseY, 4, px + 71, baseY, 60);
        pool.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
        pool.addColorStop(1, 'rgba(255, 214, 130, 0)');
        ctx.fillStyle = pool;
        ctx.beginPath(); ctx.ellipse(px + 71, baseY, 62, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // Road
    this.drawLayer(this.road, this.H - 42);

    // Vignette
    ctx.drawImage(this.vignette, 0, 0);
  }

  haze(color, y, h) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, this.W, h);
  }

  /* Foreground silhouettes — call after gameplay drawing. */
  drawForeground() {
    const f = this.foreground;
    const w = f.canvas.width;
    let ox = -((this.scrollX * f.parallax) % w);
    if (ox > 0) ox -= w;
    for (let x = ox; x < this.W; x += w) {
      this.ctx.drawImage(f.canvas, x, this.H - f.h);
    }
  }
}
