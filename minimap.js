/* The round map: the land around you, painted from what it is, turning as you turn. */
const SAND = [226, 168, 120],
  STONE = [246, 228, 204],
  SALT = [226, 214, 176],
  POND = [70, 150, 165],
  FRESH = [226, 234, 244], // snow
  // What lies on the sand: rock, soil, low plants, trees. Each covers the last
  LIE = [
    [164, 122, 104], // these two take the colours of the place, in main.js
    [104, 78, 54],
    [128, 150, 72],
    [58, 104, 58],
  ];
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
    const deep = new Float32Array(LIE.length); // how thickly each layer lies on a tile
    for (let i = 0; i < N; i++) {
      const o = i * 4,
        white = world.bio.cold ? smooth(15, 80, world.snowed(i)) * 0.85 : 0,
        wall = world.wall[i],
        slope = clamp((world.high[i] - world.high[i > W ? i - W - 1 : i]) * 0.3, -0.4, 0.3);
      deep[0] = world.rock[i] / 100;
      deep[1] = clamp(world.soil[i] / 40);
      deep[2] = (ground.cov[o] / 255) * 0.9;
      deep[3] = world.sp[2][i] ? world.size[2][i] : 0;
      for (let n = 0; n < 3; n++) {
        let c = SAND[n];
        for (let j = 0; j < deep.length; j++) c = mix(c, LIE[j][n], deep[j]);
        c *= 1 + slope;
        d[o + n] = wall
          ? STONE[n]
          : world.hot[i]
            ? SALT[n]
            : !land
              ? ground.pixels[o + n]
              : world.pool[i] > 7
                ? mix(mix(c, POND[n], 0.85), FRESH[n], white)
                : mix(c, FRESH[n] * (1 + slope), white * (1 - deep[3] * 0.5));
      }
      d[o + 3] = 255;
    }
    this.small.putImageData(this.image, 0, 0);
  }
  // ills: [x, y] in tiles, of plants in trouble
  draw(me, yaw, ills = []) {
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
    g.fillStyle = '#ffbd6e';
    g.strokeStyle = '#2a1a14';
    g.lineWidth = 1.5;
    for (const [x, y] of ills) {
      g.beginPath();
      g.arc((x - toTX(me.x)) * z, (y - toTY(me.z)) * z, 3.5, 0, 7);
      g.fill();
      g.stroke();
    }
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
