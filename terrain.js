/* The maths everything shares, then the lie of the land. */
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
// Eases from 0 at a to 1 at b. a may be the larger, to ease the other way
const smooth = (a, b, v) => {
  v = clamp((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};
// Numbers from 0 to 1 that look random but always come in the same order for one seed
const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/* The lie of the land before you touch it: open flats around the lander, mesas that step up in cliffs, a dry wash that has cut
   its way through them, and lone spires. One formula covers the plot and the country beyond, so there is no seam. Metres. */
// Where each step of a mesa begins, and how tall it is
const STEPS = [
  [0.17, 4.6],
  [0.3, 5.4],
  [0.44, 8],
];
class Terrain {
  constructor(seed) {
    const r = rng(seed ^ 0x7a31),
      p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = (r() * (i + 1)) | 0;
      [p[i], p[j]] = [p[j], p[i]];
    }
    this.p = Uint8Array.from({ length: 512 }, (_, i) => p[i & 255]);
    this.gx = Float32Array.from({ length: 256 }, (_, i) => Math.cos(i * 2.399));
    this.gz = Float32Array.from({ length: 256 }, (_, i) => Math.sin(i * 2.399));
    this.side = r() < 0.5 ? -1 : 1;
    this.off = 27 + r() * 8;
    // Spires: a few in the plot, more beyond it. Never on top of the lander or in the wash.
    this.spires = [];
    for (let n = 0; n < 400 && this.spires.length < 18; n++) {
      const near = this.spires.length < 4,
        x = near ? (r() - 0.5) * 170 : (r() - 0.5) * 560,
        z = near ? (r() - 0.5) * 108 : (r() - 0.5) * 460;
      if (
        Math.hypot(x, z) < 30 ||
        (!near && Math.abs(x) < 104 && Math.abs(z) < 72) ||
        Math.abs(z - this.wash(x)) < 13 ||
        this.spires.some((s) => Math.hypot(s.x - x, s.z - z) < (near ? 9 : 34))
      )
        continue;
      this.spires.push({
        x,
        z,
        r: (near ? 1.8 : 5) + r() * (near ? 1.6 : 8),
        h: (near ? 5 : 12) + r() * (near ? 5 : 20),
        s: r() * 99,
      });
    }
  }
  // Smooth gradient noise, about -.7 to .7
  n(x, z) {
    const i = Math.floor(x),
      j = Math.floor(z),
      a = x - i,
      b = z - j,
      { p, gx, gz } = this,
      u = a * a * a * (a * (a * 6 - 15) + 10),
      v = b * b * b * (b * (b * 6 - 15) + 10),
      X = i & 255,
      Z = j & 255;
    const g = (q, s, t) => gx[q] * s + gz[q] * t,
      A = g(p[p[X] + Z], a, b),
      B = g(p[p[X + 1] + Z], a - 1, b),
      C = g(p[p[X] + Z + 1], a, b - 1),
      D = g(p[p[X + 1] + Z + 1], a - 1, b - 1);
    return A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v;
  }
  // Where the middle of the wash runs, for a given x
  wash(x) {
    return this.side * this.off + this.n(x * 0.011, 7.7) * 34 + this.n(x * 0.038, 3.1) * 11;
  }
  // 0 to 1: how far into the bed of the wash
  bed(x, z) {
    const w = 5.6 + this.n(x * 0.03, 11.3) * 4,
      k = Math.abs(z - this.wash(x)) + this.n(x * 0.16, z * 0.16) * 1.9 + this.n(x * 0.55, z * 0.55) * 0.5;
    return 1 - smooth(w * 0.55, w + 1.4, k);
  }
  h(x, z) {
    const n = (a, b) => this.n(a, b),
      d = Math.hypot(x, z);
    if (d < 9) return 0;
    const open = smooth(9, 34, d),
      out = Math.max(Math.abs(x) - 96, Math.abs(z) - 64, 0),
      wide = smooth(0, 130, out);
    // Edges wander at every scale, which gives cliffs their buttresses and alcoves
    const w1 = n(x * 0.031 + 5, z * 0.031),
      w2 = n(x * 0.031, z * 0.031 + 9),
      rib = n(x * 0.15, z * 0.15) * 3.1 + n(x * 0.42 + 3, z * 0.42) * 1.35,
      X = x + w1 * 15 + rib,
      Z = z + w2 * 15 + rib * 0.8;
    let h = (n(x * 0.015, z * 0.015) * 2.4 + n(x * 0.045, z * 0.045) * 1.1) * open;
    const m =
      n(X * 0.0145 + 2, Z * 0.0145) * 1.05 +
      n(X * 0.034, Z * 0.034 + 4) * 0.34 +
      smooth(30, 62, d) * 0.1 +
      wide * 0.05 -
      (1 - smooth(22, 52, d)) * 0.9;
    // Most edges are sheer; here and there one has worn down into a slope you can walk up
    const soft = smooth(0.02, 0.26, n(x * 0.024 + 40, z * 0.024)),
      w = 0.016 + soft * 0.24,
      tall = 1 + wide * 1.7;
    let face = 0;
    for (const [t, s] of STEPS) {
      const s1 = s * tall,
        e = smooth(t, t + w, m);
      h += s1 * (0.8 * e + 0.2 * smooth(t - 0.085, t + 0.01, m));
      face += e * (1 - e) * 4;
    }
    // Harder beds stand out as ledges
    if (face > 0.02 && soft < 0.9) {
      const g = 1.55 + n(x * 0.02, 5.5) * 0.7,
        q = (h + n(x * 0.06, z * 0.06) * 1.6) / g,
        u = q - Math.floor(q);
      h += (smooth(0.38, 0.92, u) - u) * g * 0.95 * Math.min(1, face * 1.6) * (1 - soft);
    }
    if (m > 0.2) h += n(x * 0.09, z * 0.09) * 0.8;
    for (const s of this.spires) {
      const q = Math.hypot(x - s.x, z - s.z);
      if (q > s.r * 2.6) continue;
      const e = q / s.r + n(x * 0.5 + s.s, z * 0.5) * 0.42,
        top = s.h * (1 - smooth(0.62, 1, e)) * (0.86 + 0.14 * smooth(0.75, 0.2, e)) + s.h * 0.13 * (1 - smooth(0.9, 2.3, e));
      h += top;
    }
    // Low dunes out in the open country, long on the windward side
    if (out > 0) {
      const u = x * 0.021 + Math.sin(z * 0.017) * 1.5,
        q = u - Math.floor(u),
        dune = q < 0.68 ? q / 0.68 : (1 - q) / 0.32;
      h += dune * dune * (3 - 2 * dune) * 4.2 * smooth(4, 95, out) * (1 - smooth(0.02, 0.2, m));
    }
    const b = this.bed(x, z);
    if (b > 0) h += (-2.1 + n(x * 0.05, z * 0.05) * 0.9 + n(x * 0.2, z * 0.2) * 0.25 - h) * b;
    return h;
  }
}
/* A stony plain with nothing on it to stop the wind: a swell you feel more than see, pans where water might have stood once, and here and
   there a heap of boulders. The only heights are tables far out on the horizon. */
class Savanna extends Terrain {
  constructor(seed) {
    super(seed);
    this.spires = this.spires.slice(0, 4).map((s, n) => ({ ...s, r: 4 + (s.r - 1.8) * 2.2, h: 2.6 + (s.h - 5) * 0.45, n }));
  }
  bed() {
    return 0;
  }
  h(x, z) {
    const n = (a, b) => this.n(a, b),
      d = Math.hypot(x, z);
    if (d < 9) return 0;
    const open = smooth(9, 34, d),
      out = Math.max(Math.abs(x) - 96, Math.abs(z) - 64, 0),
      pan = smooth(0.2, 0.42, n(x * 0.019 + 60, z * 0.019));
    let h = (n(x * 0.011, z * 0.011) * 1.9 + n(x * 0.04, z * 0.04) * 0.5 + n(x * 0.17, z * 0.17) * 0.14 - pan * 0.55) * open;
    // Boulders heaped on each other, rounded by the wind
    for (const s of this.spires) {
      const q = Math.hypot(x - s.x, z - s.z);
      if (q > s.r * 2) continue;
      const u = q / s.r + n(x * 0.3 + s.s, z * 0.3) * 0.5,
        lump = Math.abs(n(x * 0.34 + s.s, z * 0.34)) * 1.5 + Math.abs(n(x * 0.8, z * 0.8 + s.s)) * 0.5;
      h += s.h * (1 - smooth(0.35, 1.15, u)) * (0.62 + lump);
    }
    if (out > 60) {
      const m = n(x * 0.0052 + 12, z * 0.0052) + n(x * 0.03, z * 0.03 + 4) * 0.1,
        far = smooth(60, 190, out);
      for (const [t, s] of [
        [0.2, 9],
        [0.3, 13],
      ])
        h += s * far * smooth(t, t + 0.045, m);
    }
    return h;
  }
}
/* The inside of an old volcano: a wide floor of lava benches inside an unbroken ring of cliffs. Rain soaks away through the lava, so there is no river. */
class Crater extends Terrain {
  constructor(seed) {
    super(seed);
    this.spires = this.spires.filter((s) => Math.abs(s.x) < 90 && Math.abs(s.z) < 58);
  }
  bed() {
    return 0;
  }
  h(x, z) {
    const n = (a, b) => this.n(a, b),
      d = Math.hypot(x, z);
    if (d < 9) return 0;
    const open = smooth(9, 30, d),
      rib = n(x * 0.13, z * 0.13) * 3 + n(x * 0.4 + 3, z * 0.4) * 1.3,
      X = x + n(x * 0.028 + 5, z * 0.028) * 16 + rib,
      Z = z + n(x * 0.028, z * 0.028 + 9) * 16 + rib * 0.8;
    let h = (n(x * 0.02, z * 0.02) * 2 + n(x * 0.06, z * 0.06) * 1.2 + n(x * 0.19, z * 0.19) * 0.45) * open;
    // Where one flow stopped on top of another: low, broken steps
    const m = n(X * 0.02 + 31, Z * 0.02) + n(X * 0.05, Z * 0.05 + 4) * 0.35 - (1 - smooth(18, 44, d)) * 0.8,
      soft = smooth(-0.05, 0.25, n(x * 0.03 + 40, z * 0.03));
    for (const [t, s] of [
      [0.12, 2.4],
      [0.27, 3.2],
      [0.4, 4],
    ])
      h += s * smooth(t, t + 0.014 + soft * 0.2, m);
    // The crater wall, in three great steps, falling away again on the far side
    const e = Math.hypot(X / 124, Z / 96);
    for (const [t, s] of [
      [0.92, 11],
      [1.04, 15],
      [1.2, 22],
    ])
      h += s * (0.82 * smooth(t, t + 0.03, e) + 0.18 * smooth(t - 0.09, t + 0.12, e));
    h -= 30 * smooth(1.5, 2.6, e);
    for (const s of this.spires) {
      const q = Math.hypot(x - s.x, z - s.z);
      if (q < s.r * 2.6) h += s.h * 0.6 * (1 - smooth(0.6, 1.1, q / s.r + n(x * 0.5 + s.s, z * 0.5) * 0.5));
    }
    return h;
  }
}
/* A high valley that ice once filled: a rolling floor of rubble and bare granite, a tarn, and mountains on both sides. The wind comes straight up it. */
class Highland extends Terrain {
  constructor(seed) {
    super(seed);
    this.spires = this.spires.slice(0, 4);
    const r = rng(seed ^ 0x1ce);
    // The tarn: a round lake a little way from the lander, its surface this high
    this.tarn = {
      x: (r() < 0.5 ? -1 : 1) * (38 + r() * 14),
      z: (r() < 0.5 ? -1 : 1) * (14 + r() * 8),
      r: 13 + r() * 3,
      level: -0.5,
    };
  }
  bed() {
    return 0;
  }
  // How far out from the tarn: under 1 is water
  shore(x, z) {
    const { tarn } = this,
      a = (x - tarn.x) * 0.82,
      b = z - tarn.z;
    return Math.hypot(a, b) / tarn.r + this.n(x * 0.07, z * 0.07 + 20) * 0.3;
  }
  h(x, z) {
    const n = (a, b) => this.n(a, b),
      d = Math.hypot(x, z);
    if (d < 9) return 0;
    const open = smooth(9, 30, d),
      // The land beyond the plot is drawn with few points, too few for narrow steps and ribs
      out = Math.max(0, Math.abs(x) - 97, Math.abs(z) - 65),
      fine = 1 - smooth(0, 30, out),
      rib = n(x * 0.13, z * 0.13) * 2.6 * fine + n(x * 0.4 + 3, z * 0.4) * 1.1 * fine,
      X = x + n(x * 0.028 + 5, z * 0.028) * 14 + rib,
      Z = z + n(x * 0.028, z * 0.028 + 9) * 14 + rib * 0.8;
    // Humps of rubble the ice left behind, longer along the valley than across it
    let h = (n(x * 0.018, z * 0.034) * 2.6 + n(x * 0.05, z * 0.085) * 1.5 + n(x * 0.19, z * 0.19) * 0.35) * open;
    // Whalebacks of granite: a long smooth rise, then a broken face
    const m = n(X * 0.021 + 31, Z * 0.03) + n(X * 0.05, Z * 0.05 + 4) * 0.3 - (1 - smooth(18, 42, d)) * 0.8,
      soft = smooth(-0.1, 0.22, n(x * 0.03 + 40, z * 0.03));
    for (const [t, s] of [
      [0.2, 2.6],
      [0.36, 3.6],
    ])
      h += s * smooth(t, t + 0.016 + soft * 0.24, m);
    // The sides of the valley, gullied and stepped, and the peaks above them
    const side = Math.abs(z - n(x * 0.007, 3.3) * 26 * smooth(80, 260, Math.abs(x))) + n(x * 0.021, z * 0.021 + 7) * 15 + rib,
      up = smooth(43, 82, side),
      far = smooth(70, 300, side) + 0.55 * smooth(300, 620, Math.abs(x)),
      ridge = (k, a, b) => 1 - Math.abs(n(x * k + a, z * k + b)) * 2.2;
    h += up * (13 + n(x * 0.05, z * 0.05) * 5);
    for (const [t, s] of [
      [52, 2.5],
      [66, 5],
    ])
      h += s * smooth(t, t + 2.6 + Math.min(40, out * 0.9), side + n(x * 0.06, 2.2) * 8);
    if (far > 0) {
      const a = Math.max(0, ridge(0.0068, 3, 8)),
        b = Math.max(0, ridge(0.017, 9, 1));
      h += far * (14 + 74 * a * a + 30 * a * b + 9 * ridge(0.05, 5, 5) * a * fine);
    }
    for (const s of this.spires) {
      const q = Math.hypot(x - s.x, z - s.z);
      if (q < s.r * 2.4) h += s.h * 0.42 * (1 - smooth(0.5, 1.15, q / s.r + n(x * 0.5 + s.s, z * 0.5) * 0.5));
    }
    const k = this.shore(x, z);
    if (k < 2.2) {
      h += (0.25 + n(x * 0.11, z * 0.11) * 0.5 - h) * (1 - smooth(1.05, 2.2, k));
      h += (-2.3 - h) * (1 - smooth(0.35, 1.2, k));
    }
    return h;
  }
}
/* Where the land runs out. From west to east: a sandy rise, a brackish lagoon, the flat top of a salt marsh, mud that the tide covers and uncovers, and the sea.
   A creek winds all the way in, and smaller ones branch off it. Heights are metres, and the sea stands at SEA.mean on average. */
const SEA = { mean: -1, range: 0.62 }; // it goes this far up, and as far down
class Coast extends Terrain {
  constructor(seed) {
    super(seed);
    // Stacks of old reef, out in the water
    const r = rng(seed ^ 0x5ea);
    this.spires = [];
    for (let n = 0; n < 200 && this.spires.length < 9; n++) {
      const near = this.spires.length < 2,
        x = near ? 62 + r() * 24 : 130 + r() * 330,
        z = near ? (r() - 0.5) * 104 : (r() - 0.5) * 620;
      if (Math.abs(z - this.wash(x)) < 15 || this.spires.some((s) => Math.hypot(s.x - x, s.z - z) < (near ? 34 : 70))) continue;
      this.spires.push({ x, z, r: near ? 3 + r() * 2 : 9 + r() * 13, h: near ? 4 + r() * 2.5 : 14 + r() * 24, s: r() * 99 });
    }
  }
  bed() {
    return 0; // nothing runs out of the hills here
  }
  // The middle of the creek. It leaves room for the ship
  wash(x) {
    return this.side * (this.off * 0.8 + 1) + this.n(x * 0.012, 7.7) * 20 + this.n(x * 0.036, 3.1) * 17;
  }
  // How far along from the land to the sea, in metres: the shore is not a straight line
  out(x, z) {
    return x + this.n(x * 0.012 + 3, z * 0.017) * 34 + this.n(x * 0.045, z * 0.045 + 8) * 11;
  }
  h(x, z) {
    const n = (a, b) => this.n(a, b),
      d = Math.hypot(x, z),
      s = this.out(x, z),
      far = Math.max(0, x - 96);
    let h =
      0.12 +
      1.5 * smooth(-70, -98, s) - // the rise behind
      1.12 * smooth(-16, -34, s) * smooth(-84, -64, s) - // the lagoon, where the creek brings brackish water
      0.34 * smooth(-30, -8, s) -
      1.05 * smooth(2, 44, s) -
      1.5 * smooth(42, 92, s) -
      6 * smooth(20, 220, far);
    h += n(x * 0.03, z * 0.03) * 0.34 + n(x * 0.1, z * 0.1) * 0.16;
    // Hammocks: low islands that stay dry
    h += 0.75 * smooth(0.26, 0.44, n(x * 0.03 + 70, z * 0.03)) * smooth(70, 40, s);
    // The creeks, widest at the sea. Small ones drain the mud between tides
    const wet = smooth(-96, 96, x),
      k = Math.abs(z - this.wash(x)) + n(x * 0.13, z * 0.13) * 2.2,
      w = 2.6 + 6.4 * wet * wet + 30 * smooth(0, 120, far),
      bed = -1.45 - 1.5 * wet,
      main = 1 - smooth(w * 0.35, w + 2.4, k),
      vein = Math.abs(n(x * 0.026 + 20, z * 0.026)) * 12 + Math.abs(n(x * 0.1, z * 0.1 + 31)) * 1.4,
      side = (1 - smooth(0.25, 1.15, vein)) * smooth(-88, -70, s) * smooth(64, 36, s) * smooth(13, 20, d);
    h += (Math.min(h, h * 0.4 - 1) - h) * side * 0.8;
    if (x > -150) h += (Math.min(h, bed) - h) * main;
    // Inland the ground climbs into low hills
    const back = Math.max(0, -x - 100) + Math.max(0, Math.abs(z) - 90) * smooth(20, -60, s);
    if (back > 0) h += smooth(0, 220, back) * (11 + n(x * 0.013, z * 0.013) * 22 + n(x * 0.04, z * 0.04) * 5);
    for (const q of this.spires) {
      const e = Math.hypot(x - q.x, z - q.z) / q.r + n(x * 0.22 + q.s, z * 0.22) * 0.4;
      // Undercut at the waterline, as the sea does
      if (e < 1.5) h += (q.h - h) * (1 - smooth(0.78, 1.02, e)) * (0.9 + n(x * 0.3, z * 0.3 + q.s) * 0.35);
    }
    return d < 17 ? h * smooth(8, 17, d) : h; // the ship stands on a flat of its own
  }
}
if (typeof module !== 'undefined') module.exports = { Terrain, Savanna, Crater, Highland, Coast, SEA, rng, clamp, smooth };
