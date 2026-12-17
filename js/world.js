/* ============================================================
   Soda Dash GP — world.js
   Background for the racer: dusk sky with sun and clouds,
   two parallax mountain ridges that shift with road curves
   and hills, plus a vignette. All procedural.
   ============================================================ */

class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = canvas.width;
    this.H = canvas.height;
    this.horizon = Math.round(this.H * 0.5);   // matches the road projection
    this.offset = 0;                            // accumulated curve shift
    this.hillShift = 0;                         // accumulated hill shift
    this.t = 0;
    this.seed = 424242;

    this.clouds = this.makeClouds();
    this.ridgeFar = this.makeRidge('#3c3260', 0.55, 90);
    this.ridgeNear = this.makeRidge('#2c2748', 0.8, 130);
    this.vignette = this.makeVignette();
  }

  rand() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  makeClouds() {
    const clouds = [];
    for (let i = 0; i < 7; i++) {
      clouds.push({
        x: this.rand() * this.W,
        y: this.H * (0.08 + this.rand() * 0.3),
        rx: 40 + this.rand() * 70,
        ry: 9 + this.rand() * 13,
        a: 0.10 + this.rand() * 0.15,
      });
    }
    return clouds;
  }

  /* A mountain ridge silhouette strip, tiled horizontally. */
  makeRidge(color, maxH, detail) {
    const w = this.W * 2;
    const h = Math.round(this.H * 0.2);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d');
    c.fillStyle = color;
    let x = 0;
    let y = h;
    while (x < w) {
      const step = 30 + this.rand() * detail;
      const peak = h - this.rand() * h * maxH;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + step / 2, peak);
      c.lineTo(x + step, y);
      c.closePath();
      c.fill();
      x += step * (0.6 + this.rand() * 0.4);
    }
    c.fillRect(0, h - 6, w, 6);
    return cv;
  }

  makeVignette() {
    const cv = document.createElement('canvas');
    cv.width = this.W;
    cv.height = this.H;
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(
      this.W / 2, this.H / 2, this.H * 0.45,
      this.W / 2, this.H / 2, this.H * 0.95
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(8, 10, 22, 0.35)');
    c.fillStyle = g;
    c.fillRect(0, 0, this.W, this.H);
    return cv;
  }

  /* curve: current segment curve (-6..6); playerY: car's world height */
  update(dt, curve, speed, playerY) {
    this.offset += curve * (speed / 12000) * dt * 60 * 2.2;
    this.hillShift = Math.max(-40, Math.min(40, playerY * 0.004));
    this.t++;
  }

  draw() {
    const ctx = this.ctx;
    const hz = this.horizon;

    const sky = ctx.createLinearGradient(0, 0, 0, hz + 40);
    sky.addColorStop(0, '#191f42');
    sky.addColorStop(0.45, '#3b2f66');
    sky.addColorStop(0.75, '#8a4a6e');
    sky.addColorStop(1, '#e08a54');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.W, this.H);

    // Twinkling stars high in the sky
    if (!this.stars) {
      this.stars = [];
      for (let i = 0; i < 60; i++) {
        this.stars.push({
          x: this.rand() * this.W,
          y: this.rand() * this.H * 0.3,
          s: 0.8 + this.rand() * 1.4,
          ph: this.rand() * Math.PI * 2,
        });
      }
    }
    for (const s of this.stars) {
      ctx.globalAlpha = (0.4 + 0.6 * Math.abs(Math.sin(this.t * 0.03 + s.ph))) * 0.8;
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;

    // Sun with glow, drifting slightly against curves
    const sunX = ((this.W * 0.5 + this.offset * 0.12) % (this.W + 200) + this.W + 200) % (this.W + 200) - 100;
    const sunY = hz - 26;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 110);
    glow.addColorStop(0, 'rgba(255, 190, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 110, sunY - 110, 220, 220);
    ctx.fillStyle = 'rgba(255, 224, 170, 0.95)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    for (const cl of this.clouds) {
      const loop = this.W + 300;
      const cx = (((cl.x - this.t * 0.15 - this.offset * 0.25) % loop) + loop) % loop - 150;
      ctx.globalAlpha = cl.a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(cx, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cl.rx * 0.7, cl.y + 3, cl.rx * 0.55, cl.ry * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Mountain ridges, parallax against curves and hills
    const hillY = hz - Math.max(-40, Math.min(40, this.hillShift));
    this.drawTiled(this.ridgeFar, this.offset * 0.1, hillY - this.ridgeFar.height + 14);
    this.drawTiled(this.ridgeNear, this.offset * 0.25, hillY - this.ridgeNear.height + 30);

    // Haze over the horizon line
    const fog = ctx.createLinearGradient(0, hz - 30, 0, hz + 50);
    fog.addColorStop(0, 'rgba(230, 150, 110, 0)');
    fog.addColorStop(1, 'rgba(230, 150, 110, 0.35)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, hz - 30, this.W, 80);
  }

  drawTiled(cv, offset, y) {
    const w = cv.width;
    let ox = -((offset % w) + w) % w;
    for (let x = ox; x < this.W; x += w) {
      this.ctx.drawImage(cv, x, y);
    }
  }

  drawVignette() {
    this.ctx.drawImage(this.vignette, 0, 0);
  }
}
