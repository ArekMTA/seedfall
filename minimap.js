/* The round map: the land around you, painted from what it is, turning as you turn. */
class MiniMap {
  constructor(canvas) {
    this.out = canvas.getContext('2d');
    this.small = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
    this.image = this.small.createImageData(W, H);
  }
  // The land itself, only when it has changed
  paint(world, ground, layer) {
    const d = this.image.data,
      land = layer === 'land';
    for (let i = 0; i < N; i++) {
      const o = i * 4;
      d[o + 3] = 255;
      if (world.wall[i]) {
        d[o] = 246;
        d[o + 1] = 228;
        d[o + 2] = 204;
        continue;
      }
      if (!land) {
        d[o] = ground.pixels[o];
        d[o + 1] = ground.pixels[o + 1];
        d[o + 2] = ground.pixels[o + 2];
        continue;
      }
      const g = ground.cov[o] / 255,
        r = world.rock[i] / 100,
        s = clamp(world.soil[i] / 40),
        tr = world.sp[2][i] ? world.size[2][i] : 0,
        sl = clamp((world.high[i] - world.high[i > W ? i - W - 1 : i]) * 0.3, -0.4, 0.3),
        p = world.pool[i] > 7 ? 0.85 : 0;
      let a = mix(226, 164, r),
        b = mix(168, 122, r),
        c = mix(120, 104, r);
      a = mix(a, 104, s);
      b = mix(b, 78, s);
      c = mix(c, 54, s);
      a = mix(a, 128, g * 0.9);
      b = mix(b, 150, g * 0.9);
      c = mix(c, 72, g * 0.9);
      a = mix(a, 58, tr);
      b = mix(b, 104, tr);
      c = mix(c, 58, tr);
      const k = 1 + sl;
      d[o] = mix(a * k, 70, p);
      d[o + 1] = mix(b * k, 150, p);
      d[o + 2] = mix(c * k, 165, p);
    }
    this.small.putImageData(this.image, 0, 0);
  }
  draw(me, yaw) {
    const g = this.out,
      z = 5;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#c98f62';
    g.fillRect(0, 0, 192, 192);
    g.translate(96, 96);
    g.rotate(yaw);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(this.small.canvas, -toTX(me.x) * z, -toTY(me.z) * z, W * z, H * z);
    const hx = (W / 2 - toTX(me.x)) * z,
      hy = (H / 2 - toTY(me.z)) * z,
      hd = Math.hypot(hx, hy),
      q = hd > 84 ? 84 / hd : 1;
    g.beginPath();
    g.arc(hx * q, hy * q, 7, 0, 7);
    g.fillStyle = '#e8765a';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#fdf1da';
    g.stroke();
    g.setTransform(1, 0, 0, 1, 96, 96);
    g.beginPath();
    g.moveTo(0, -13);
    g.lineTo(9, 10);
    g.lineTo(0, 5);
    g.lineTo(-9, 10);
    g.closePath();
    g.fillStyle = '#ffbd6e';
    g.strokeStyle = '#2a1a14';
    g.lineWidth = 2.5;
    g.stroke();
    g.fill();
  }
}
