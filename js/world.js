/* ============================================================
   Soda Dash — world.js
   Parallax city environment: sky, far skyline, mid buildings,
   storefronts, sidewalk and road. All drawn procedurally.
   ============================================================ */

class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.W = canvas.width;
    this.H = canvas.height;
    this.groundY = this.H * 0.78;   // where the runner's feet are
    this.scrollX = 0;

    // Deterministic pseudo-random for stable building layouts
    this.seed = 1234567;

    this.farCity = this.makeSkyline(0.22, this.H * 0.42, '#2b3a5c', '#22304d');
    this.midCity = this.makeSkyline(0.45, this.H * 0.55, '#3d5a86', '#324a70');
    this.shops = this.makeShops();
  }

  reset() { this.scrollX = 0; }

  rand() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }

  /* Layer of building silhouettes rendered once to an offscreen canvas. */
  makeSkyline(parallax, baseTop, colorA, colorB) {
    const w = this.W * 2;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = this.H;
    const c = cv.getContext('2d');
    let x = 0;
    while (x < w) {
      const bw = 40 + this.rand() * 80;
      const bh = this.H * 0.10 + this.rand() * (this.H * 0.28);
      const grad = c.createLinearGradient(x, 0, x + bw, 0);
      grad.addColorStop(0, colorA);
      grad.addColorStop(1, colorB);
      c.fillStyle = grad;
      c.fillRect(x, baseTop - bh + this.H * 0.36, bw, this.H);
      // windows
      c.fillStyle = 'rgba(255, 236, 150, 0.35)';
      for (let wy = baseTop - bh + this.H * 0.36 + 8; wy < this.H * 0.72; wy += 14) {
        for (let wx = x + 5; wx < x + bw - 8; wx += 12) {
          if (this.rand() > 0.55) c.fillRect(wx, wy, 5, 7);
        }
      }
      x += bw + 4 + this.rand() * 18;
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
    const signs = ['CAFÉ', 'MART', 'RAMEN', 'BIKES', 'ARCADE', 'BOOKS', 'DINER', 'FLORIST'];
    let x = 0, i = 0;
    while (x < w) {
      const bw = 130 + Math.floor(this.rand() * 110);
      const bh = 90 + Math.floor(this.rand() * 60);
      const top = baseY - bh;
      const col = colors[i % colors.length];
      const r = () => this.rand();

      c.fillStyle = col;
      c.fillRect(x, top, bw, bh);
      // awning
      c.fillStyle = '#e8e0d0';
      c.fillRect(x + 6, top + 34, bw - 12, 12);
      c.fillStyle = col;
      for (let ax = x + 6; ax < x + bw - 12; ax += 16) c.fillRect(ax, top + 34, 8, 12);
      // windows / door
      c.fillStyle = 'rgba(20,25,40,0.75)';
      c.fillRect(x + 10, top + 52, bw * 0.45, bh - 52);
      c.fillRect(x + bw * 0.6, top + 52, 26, bh - 52);
      c.fillStyle = 'rgba(255,236,150,0.30)';
      c.fillRect(x + 10, top + 52, bw * 0.45, bh - 52);
      // sign text
      c.fillStyle = '#f4f0e0';
      c.font = 'bold 15px monospace';
      c.textAlign = 'center';
      c.fillText(signs[i % signs.length], x + bw / 2, top + 26);
      // roofline
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.fillRect(x, top, bw, 4);

      x += bw + 8 + Math.floor(r() * 20);
      i++;
    }
    return { canvas: cv, parallax: 0.75 };
  }

  update(speed) {
    this.scrollX += speed;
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

    // Sky gradient (dusk)
    const sky = ctx.createLinearGradient(0, 0, 0, this.H);
    sky.addColorStop(0, '#1e2a4a');
    sky.addColorStop(0.5, '#4a4a7a');
    sky.addColorStop(0.8, '#c97a5a');
    sky.addColorStop(1, '#e8a05c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.W, this.H);

    // Sun
    ctx.fillStyle = 'rgba(255, 220, 160, 0.9)';
    ctx.beginPath();
    ctx.arc(this.W * 0.78, this.H * 0.52, 46, 0, Math.PI * 2);
    ctx.fill();

    // Clouds (slow parallax)
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    const cloudOff = -((this.scrollX * 0.06) % (this.W + 300));
    for (let i = 0; i < 5; i++) {
      const cx = cloudOff + i * (this.W / 4 + 90) + (i % 2) * 60;
      const cy = this.H * (0.10 + (i % 3) * 0.07);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 60 + (i % 3) * 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawLayer(this.farCity, this.H * 0.16);
    this.drawLayer(this.midCity, this.H * 0.24);
    this.drawLayer(this.shops, 0);

    // Sidewalk
    ctx.fillStyle = '#6b6f7a';
    ctx.fillRect(0, this.groundY, this.W, this.H - this.groundY);
    ctx.fillStyle = '#7d828e';
    ctx.fillRect(0, this.groundY, this.W, 6);
    // sidewalk cracks
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1;
    const crackOff = -((this.scrollX * 1.0) % 48);
    for (let x = crackOff; x < this.W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, this.groundY + 6);
      ctx.lineTo(x - 6, this.H);
      ctx.stroke();
    }

    // Road strip at bottom
    ctx.fillStyle = '#3a3d46';
    ctx.fillRect(0, this.H - 42, this.W, 42);
    ctx.fillStyle = '#e8d44c';
    const dashOff = -((this.scrollX * 1.0) % 70);
    for (let x = dashOff; x < this.W; x += 70) {
      ctx.fillRect(x, this.H - 22, 38, 5);
    }
  }
}
