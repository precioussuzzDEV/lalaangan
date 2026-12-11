/* Lalaangan – map character sprite
 * Sprite sheet: 4 frames per row (8-bit sheet = 24x24 cells, HD sheet = 48x48).
 * Row 0 idle (facing down) · 1 walk down · 2 walk left · 3 walk right · 4 walk up
 */
class JellySprite {
  constructor(src = 'assets/creatures/lalaangan-jelly-8bit.png', cell = 24) {
    this.img = new Image();
    this.img.src = src;
    this.cell = cell;
    this.dir = 'down';
    this.moving = false;
    this.frame = 0;
    this.t = 0;
  }
  static ROWS = { idle: 0, down: 1, left: 2, right: 3, up: 4 };

  // vx, vy: movement this tick (any units). Call every frame.
  update(dt, vx, vy) {
    const speed = Math.hypot(vx, vy);
    this.moving = speed > 0.05;
    if (this.moving) {
      this.dir = Math.abs(vx) > Math.abs(vy)
        ? (vx > 0 ? 'right' : 'left')
        : (vy > 0 ? 'down' : 'up');
    }
    const fps = this.moving ? 6 + 4 * Math.min(speed, 1) : 3;
    this.t += dt;
    if (this.t > 1 / fps) { this.t = 0; this.frame = (this.frame + 1) % 4; }
  }

  // draws the sprite with its feet at (x, y)
  draw(ctx, x, y, scale = 4) {
    if (!this.img.complete || !this.img.naturalWidth) return;
    const c = this.cell, s = c * scale, u = c / 24 * scale;
    let row, col = this.frame;
    if (this.moving) row = JellySprite.ROWS[this.dir];
    else if (this.dir === 'down') row = JellySprite.ROWS.idle;
    else { row = JellySprite.ROWS[this.dir]; col = 1; }  // stand still facing that way
    // soft shadow
    ctx.save();
    ctx.fillStyle = 'rgba(120,80,30,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y - u, 6 * u, 1.5 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.img, col * c, row * c, c, c, Math.round(x - s / 2), Math.round(y - s + u), s, s);
    ctx.restore();
  }
}
