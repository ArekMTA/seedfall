/* Every plant. Leaves and flowers are painted once onto a picture sheet, then placed on small cards whose normals follow
   the whole crown, so a tree is lit as one soft shape. Stems, trunks and cacti are smooth curves. */
const CELLS = {
  solid: 0,
  broad: 1,
  small: 2,
  feather: 3,
  long: 4,
  frond: 5,
  fan: 6,
  bloom: 7,
  daisy: 8,
  spike: 9,
  plume: 10,
  needle: 11,
  trumpet: 12,
  puff: 13,
  lichen: 14,
  mat: 15,
};
const atlas = (() => {
  const S = innerWidth * (devicePixelRatio || 1) < 1100 ? 1024 : 2048,
    q = S / 4,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true }),
    r = rng(21),
    tone = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  const cell = (n, f) => {
    g.save();
    g.translate(((n % 4) + 0.5) * q, (((n / 4) | 0) + 0.5) * q);
    g.scale(q / 200, q / 200);
    g.beginPath();
    g.rect(-97, -97, 194, 194);
    g.clip();
    g.lineCap = 'round';
    f();
    g.restore();
  };
  // One leaf from its stalk outwards, with a lit half, a shaded half and a midrib
  const leaf = (x, y, a, l, w, v, belly = 0.42) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const half = (s) => {
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(l * belly * 0.4, w * s, l * (belly + 0.28), w * s, l, 0);
      g.closePath();
    };
    half(1);
    g.fillStyle = tone((v * 0.84) | 0);
    g.fill();
    half(-1);
    g.fillStyle = tone(Math.min(255, v * 1.03) | 0);
    g.fill();
    g.strokeStyle = tone(Math.min(255, v * 1.16) | 0, 0.7);
    g.lineWidth = Math.max(0.7, w * 0.07);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(l * 0.92, 0);
    g.stroke();
    g.restore();
  };
  const spray = (n, R, f) => {
    for (let i = 0; i < n; i++) {
      const t = i / n,
        a = i * 2.39996 + r() * 0.5,
        d = R * Math.sqrt(1 - t) * (0.75 + r() * 0.3);
      f(Math.cos(a) * d, Math.sin(a) * d, a, t, i);
    }
  };
  cell(CELLS.solid, () => {
    g.fillStyle = '#fff';
    g.fillRect(-100, -100, 200, 200);
  });
  cell(CELLS.broad, () => {
    g.strokeStyle = tone(120);
    g.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a + 0.3) * 34, Math.sin(a + 0.3) * 34, Math.cos(a) * 66, Math.sin(a) * 66);
      g.stroke();
    }
    spray(78, 70, (x, y, a, t) => {
      const b = a + (r() - 0.5) * 1.5,
        l = 21 + r() * 9;
      leaf(x - Math.cos(b) * l * 0.3, y - Math.sin(b) * l * 0.3, b, l, 10 + r() * 4, 125 + t * 80 + r() * 50, 0.3);
    });
  });
  cell(CELLS.small, () => {
    g.strokeStyle = tone(130);
    g.lineWidth = 1.8;
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571 + r() * 0.3,
        L = 62 + r() * 24;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(Math.cos(a + 0.25) * L * 0.5, Math.sin(a + 0.25) * L * 0.5, Math.cos(a) * L, Math.sin(a) * L);
      g.stroke();
    }
    spray(120, 78, (x, y, a, t) => {
      const b = a + (r() - 0.5) * 2.2;
      leaf(x, y, b, 15 + r() * 6, 5.5 + r() * 2, 125 + t * 75 + r() * 55, 0.45);
    });
  });
  cell(CELLS.feather, () => {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39996,
        x0 = Math.cos(a) * 14 * r(),
        y0 = Math.sin(a) * 14 * r(),
        L = 62 + r() * 24,
        bend = (r() - 0.5) * 0.8;
      const v = 145 + (i / 15) * 80;
      g.strokeStyle = tone((v * 0.8) | 0);
      g.lineWidth = 1.5;
      for (let k = 1; k < 15; k++) {
        const u = k / 15,
          b = a + bend * u,
          x = x0 + Math.cos(b) * L * u,
          y = y0 + Math.sin(b) * L * u,
          s = 17 * Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI * 0.8 + 0.25);
        for (const z of [-1, 1]) leaf(x, y, b + z * 1.15, s, 3.1, v + r() * 25, 0.5);
      }
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + Math.cos(a + bend) * L, y0 + Math.sin(a + bend) * L);
      g.stroke();
    }
  });
  cell(CELLS.long, () => {
    for (let i = 0; i < 46; i++) {
      const t = i / 46,
        x = (r() - 0.5) * 92,
        y = -78 + r() * 84;
      leaf(x, y, Math.PI / 2 + (r() - 0.5) * 1.3 + x * -0.006, 46 + r() * 32, 4.6 + r() * 2, 145 + t * 85 + r() * 20, 0.4);
    }
  });
  cell(CELLS.frond, () => {
    g.strokeStyle = tone(110);
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, 96);
    g.lineTo(0, -88);
    g.stroke();
    for (let k = 0; k < 25; k++) {
      const u = k / 25,
        y = 74 - u * 162,
        L = 58 * Math.pow(Math.sin(Math.min(1, u * 0.93 + 0.1) * Math.PI), 0.7) * (u > 0.5 ? 1.02 : 1) + 3;
      for (const z of [-1, 1]) {
        const a = -Math.PI / 2 + z * (1.28 - u * 0.45);
        for (let j = 1; j < 8; j++) {
          const w = j / 8,
            x1 = Math.cos(a) * L * w,
            y1 = y + Math.sin(a) * L * w;
          for (const e of [-1, 1]) leaf(x1, y1, a + e * 0.95, 7.5 * (1.15 - w * 0.75), 2.9, 165 + u * 55 + r() * 30, 0.5);
        }
        leaf(0, y, a, L, 2.2, 190);
      }
    }
  });
  cell(CELLS.fan, () => {
    for (let i = 0; i < 25; i++) {
      const a = -Math.PI / 2 + (i / 24 - 0.5) * 4.3,
        L = 146 - Math.abs(i / 24 - 0.5) * 62;
      g.save();
      g.translate(0, 52);
      leaf(0, 0, a, L * (0.92 + r() * 0.1), 8.4, 165 + (i % 2) * 38 + r() * 20, 0.62);
      g.restore();
    }
    g.strokeStyle = tone(170);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 97);
    g.lineTo(0, 48);
    g.stroke();
  });
  const petals = (n, L, w, v, belly, off = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + off;
      g.save();
      g.rotate(a);
      const gr = g.createLinearGradient(0, 0, L, 0);
      gr.addColorStop(0, tone((v * 0.72) | 0));
      gr.addColorStop(0.5, tone(v));
      gr.addColorStop(1, tone(255));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(L * belly * 0.5, w, L * 1.02, w * 1.05, L, 0);
      g.bezierCurveTo(L * 1.02, -w * 1.05, L * belly * 0.5, -w, 0, 0);
      g.fill();
      g.strokeStyle = tone((v * 0.8) | 0, 0.5);
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
    }
  };
  cell(CELLS.bloom, () => {
    petals(5, 88, 48, 225, 0.7);
    g.fillStyle = 'rgb(255,214,96)';
    g.beginPath();
    g.arc(0, 0, 15, 0, 7);
    g.fill();
    g.fillStyle = 'rgb(214,150,50)';
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      g.arc(Math.cos(i * 2.4) * 11, Math.sin(i * 2.4) * 11, 3.2, 0, 7);
      g.fill();
    }
  });
  cell(CELLS.daisy, () => {
    petals(15, 86, 14, 215, 0.9, 0.2);
    petals(15, 78, 13, 238, 0.9);
    g.fillStyle = 'rgb(206,120,40)';
    g.beginPath();
    g.arc(0, 0, 27, 0, 7);
    g.fill();
    for (let i = 0; i < 46; i++) {
      const d = Math.sqrt(i / 46) * 24;
      g.fillStyle = i % 2 ? 'rgb(240,170,60)' : 'rgb(176,92,30)';
      g.beginPath();
      g.arc(Math.cos(i * 2.4) * d, Math.sin(i * 2.4) * d, 3, 0, 7);
      g.fill();
    }
  });
  cell(CELLS.spike, () => {
    g.strokeStyle = tone(95);
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 97);
    g.lineTo(0, -86);
    g.stroke();
    for (let k = 0; k < 11; k++) {
      const u = k / 10.5,
        y = 58 - u * 142,
        w = 50 * (1 - u * 0.74);
      for (const x of [-1, 1, -0.5, 0.5, 0]) {
        const near = 1 - Math.abs(x),
          v = 118 + near * 62 + u * 45,
          s = w * (0.21 + near * 0.05);
        g.save();
        g.translate(x * w * 0.74, y + near * 5 + r() * 3);
        g.rotate(x * 0.9);
        g.fillStyle = tone(v | 0);
        g.beginPath();
        g.ellipse(0, 0, s, s * 0.86 + 1.5, 0, 0, 7);
        g.fill();
        g.fillStyle = tone(Math.min(255, v + 62) | 0);
        g.beginPath();
        g.ellipse(0, -s * 0.5, s * 0.8, s * 0.42 + 1, 0, 0, 7);
        g.fill();
        g.restore();
      }
    }
  });
  cell(CELLS.plume, () => {
    g.strokeStyle = tone(165);
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, 97);
    g.quadraticCurveTo(-4, 0, 5, -88);
    g.stroke();
    for (let k = 0; k < 120; k++) {
      const u = k / 120,
        y = 46 - u * 134,
        x = -3 + u * 8,
        L = 27 * Math.sin(Math.min(1, u * 0.85 + 0.15) * Math.PI) + 5,
        s = k % 2 ? 1 : -1;
      leaf(x, y, -Math.PI / 2 + s * (0.35 + r() * 0.35), L, 2.6, 175 + r() * 80, 0.5);
    }
  });
  cell(CELLS.needle, () => {
    for (let i = 0; i < 58; i++) {
      const a = i * 2.39996;
      leaf(Math.cos(a) * 5, Math.sin(a) * 5, a, 66 + r() * 26, 4.6, 140 + (i / 58) * 95, 0.25);
    }
  });
  cell(CELLS.trumpet, () => {
    spray(8, 50, (x, y, a, t) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(0.36, 0.36);
      petals(5, 82, 52, 190 + t * 45, 0.75, r());
      g.fillStyle = tone(140);
      g.beginPath();
      g.arc(0, 0, 17, 0, 7);
      g.fill();
      g.fillStyle = 'rgb(255,238,180)';
      g.beginPath();
      g.arc(0, 0, 9, 0, 7);
      g.fill();
      g.restore();
    });
  });
  cell(CELLS.puff, () => {
    spray(9, 56, (x, y, a, t) => {
      for (let i = 0; i < 46; i++) {
        const b = i * 2.4,
          d = 24 * Math.sqrt(i / 46);
        g.fillStyle = tone((170 + (1 - i / 46) * 40 + r() * 45) | 0);
        g.beginPath();
        g.arc(x + Math.cos(b) * d, y + Math.sin(b) * d, 3.4, 0, 7);
        g.fill();
      }
    });
  });
  cell(CELLS.lichen, () => {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4,
        d = k ? 48 * Math.sqrt(k / 9) + 8 : 0,
        x = Math.cos(a) * d,
        y = Math.sin(a) * d,
        R = 34 - k * 1.4;
      for (let ring = 3; ring >= 0; ring--) {
        g.fillStyle = tone([235, 195, 160, 205][ring]);
        g.beginPath();
        for (let j = 0; j <= 44; j++) {
          const b = (j / 44) * 6.2832,
            q2 = R * (0.35 + ring * 0.22) * (1 + 0.16 * Math.sin(b * 7 + k) + 0.1 * Math.sin(b * 13 + k * 2));
          g.lineTo(x + Math.cos(b) * q2, y + Math.sin(b) * q2);
        }
        g.fill();
      }
    }
  });
  cell(CELLS.mat, () => {
    spray(34, 74, (x, y, a, t) => {
      const b = a + (r() - 0.5),
        v = 150 + t * 75;
      g.save();
      g.translate(x, y);
      g.rotate(b);
      for (const s of [-1, 1]) {
        g.fillStyle = tone((s > 0 ? v * 0.85 : v) | 0);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(-4, s * 15, 18, s * 19, 27, 0);
        g.fill();
      }
      g.strokeStyle = tone(Math.min(255, v + 25) | 0);
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(23, 0);
      g.stroke();
      g.restore();
    });
  });
  // Colour under the clear parts is set to a leaf tone, so edges never go dark when the picture shrinks
  const d = g.getImageData(0, 0, S, S).data,
    o = new Uint8Array(d.buffer.slice(0));
  for (let i = 0; i < o.length; i += 4) if (o[i + 3] < 100) o[i] = o[i + 1] = o[i + 2] = 185;
  const t = new THREE.DataTexture(o, S, S);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
})();

const C = (...h) => h.map(col),
  V3 = (x, y, z) => new THREE.Vector3(x, y, z),
  tint = (a, b, t) => new THREE.Color(mix(a.r, b.r, t), mix(a.g, b.g, t), mix(a.b, b.b, t));
const ramp3 = (c, t) => (t < 0.5 ? tint(c[0], c[1], t * 2) : tint(c[1], c[2], t * 2 - 1));
class PlantGeo extends Geo {
  constructor(r, q, shape = null) {
    super(r);
    this.q = q;
    this.shape = shape;
  } // shape: dice for what makes this one an individual
  // q: 1 up close, about .3 far away
  many(n) {
    return Math.max(1, Math.round(n * this.q));
  }
  get grow() {
    return Math.min(3, Math.pow(1 / this.q, 0.5));
  } // fewer cards are bigger
  // Far off, round things are only a few pixels wide
  ball(x, y, z, rx, ry, rz, colour, o = {}) {
    const far = this.q < 0.2;
    super.ball(x, y, z, rx, ry, rz, colour, far ? { ...o, seg: Math.min(o.seg || 12, 6) } : o);
  }
  uvOf(cell, s, t) {
    return [((cell % 4) + 0.02 + s * 0.96) / 4, (((cell / 4) | 0) + 0.02 + t * 0.96) / 4];
  }
  // A flat card centred on a point, facing f, turned by roll. n is the normal it is lit with.
  card(x, y, z, f, roll, w, h, cell, c, n, { kind = 0, sway = 1, ao = 1, ao2 = ao } = {}) {
    let ax = Math.abs(f.y) > 0.95 ? V3(1, 0, 0) : V3(0, 1, 0).cross(f).normalize(),
      up = f.clone().cross(ax).normalize();
    const cr = Math.cos(roll),
      sr = Math.sin(roll),
      s = ax.clone().multiplyScalar(cr).addScaledVector(up, sr),
      u = up.multiplyScalar(cr).addScaledVector(ax, -sr),
      o = [];
    for (const [a, b] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const p = V3(x, y, z)
          .addScaledVector(s, (a * w) / 2)
          .addScaledVector(u, (b * h) / 2),
        uv = this.uvOf(cell, a * 0.5 + 0.5, 0.5 - b * 0.5);
      o.push(
        this.v(
          p.x,
          p.y,
          p.z,
          n.x + s.x * a * 0.22 + u.x * b * 0.22,
          n.y + s.y * a * 0.22 + u.y * b * 0.22,
          n.z + s.z * a * 0.22 + u.z * b * 0.22,
          c,
          ...uv,
          kind,
          sway,
          b > 0 ? ao : ao2,
        ),
      );
    }
    this.i.push(o[0], o[2], o[1], o[1], o[2], o[3]);
  }
  // A rounded mass of leaves. Dark and closed inside, light and open at the top.
  crown(
    x,
    y,
    z,
    rx,
    ry,
    rz,
    n,
    size,
    cell,
    cols,
    { sway = 1, core = 0.55, up = 0.35, spread = 0.6, flat = -0.75, hang = false } = {},
  ) {
    if (core)
      this.ball(x, y - ry * 0.05, z, rx * core, ry * core, rz * core, cols[0].clone().multiplyScalar(0.7), {
        seg: this.q < 1 ? 7 : 10,
        rough: 0.12,
        ao: 0.3,
        kind: 7,
      });
    n = this.many(n * 1.75);
    size *= this.grow * 0.8;
    for (let i = 0; i < n; i++) {
      const v = 1 - ((i + 0.5) / n) * (1 - flat),
        a = i * 2.39996 + this.r() * 0.6,
        k = Math.sqrt(Math.max(0, 1 - v * v)),
        d = V3(Math.cos(a) * k, v, Math.sin(a) * k),
        deep = 0.66 + 0.36 * Math.sqrt(this.r()),
        s = size * this.rand(0.8, 1.22);
      const nrm = V3(d.x / rx, d.y / ry, d.z / rz).normalize();
      nrm.y += up;
      nrm.normalize();
      const f = hang
          ? V3(d.x, 0.1, d.z).normalize()
          : d
              .clone()
              .add(V3(this.rand(-spread, spread), this.rand(-spread, spread), this.rand(-spread, spread)))
              .normalize(),
        open = clamp((deep - 0.6) * 1.9 + 0.25) * (0.55 + 0.45 * smooth(-0.8, 0.7, v)),
        c = ramp3(cols, clamp(0.06 + open * 0.46 + (v * 0.5 + 0.5) * 0.34 + this.rand(-0.1, 0.1)));
      this.card(
        x + d.x * rx * deep,
        y + d.y * ry * deep - (hang ? s * 0.25 : 0),
        z + d.z * rz * deep,
        f,
        hang ? this.rand(-0.2, 0.2) : this.r() * 6.28,
        s,
        s * (hang ? 1.35 : 1),
        cell,
        c,
        nrm,
        { sway, ao: mix(0.42, 1, open), ao2: mix(0.34, 0.95, open) },
      );
    }
  }
  // Small things scattered over the outside of a mass: blossoms, berries
  dots(x, y, z, rx, ry, rz, n, size, cell, cols, { flat = -0.35, kind = 3 } = {}) {
    if (rx > 1) {
      size *= 0.7;
      n = Math.round(n * 1.5);
    } // blossom on trees is small and plentiful

    n = this.many(n);
    for (let i = 0; i < n; i++) {
      const v = 1 - this.r() * (1 - flat),
        a = i * 2.39996 + this.r(),
        k = Math.sqrt(1 - v * v),
        d = V3(Math.cos(a) * k, v, Math.sin(a) * k),
        f = d
          .clone()
          .add(V3(this.rand(-0.3, 0.3), this.rand(-0.1, 0.4), this.rand(-0.3, 0.3)))
          .normalize(),
        s = size * this.rand(0.75, 1.25) * Math.sqrt(this.grow);
      this.card(
        x + d.x * rx * 0.97,
        y + d.y * ry * 0.97,
        z + d.z * rz * 0.97,
        f,
        this.r() * 6.28,
        s,
        s,
        cell,
        cols[i % cols.length],
        d
          .clone()
          .add(V3(0, 0.4, 0))
          .normalize(),
        { kind, sway: 1 },
      );
    }
  }
  // A limb that bends on its way
  limb(a, b, r0, r1, colour, { seg = 8, n = 4, sag = 0, wob = 0.06, flare = 0, sway = 0, ao = [0.72, 1] } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      P = [];
    if (this.q < 1) {
      seg = Math.max(4, seg - 3);
      n = Math.max(2, n - 1);
    }
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        w = Math.sin(t * Math.PI) * L * wob,
        r = mix(r0, r1, t) * (1 + flare * Math.pow(1 - t, 6));
      P.push([
        mix(a[0], b[0], t) + (this.r() - 0.5) * w,
        mix(a[1], b[1], t) + Math.sin(t * Math.PI) * sag,
        mix(a[2], b[2], t) + (this.r() - 0.5) * w,
        r,
      ]);
    }
    if (this.q === 1 && n > 2) {
      const S = [];
      for (let i = 0; i < P.length - 1; i++)
        for (let k = 0; k < 3; k++) {
          const t = k / 3,
            a = P[Math.max(0, i - 1)],
            b = P[i],
            c = P[i + 1],
            d = P[Math.min(P.length - 1, i + 2)];
          S.push(
            [0, 1, 2, 3].map(
              (q) =>
                0.5 *
                (2 * b[q] +
                  (c[q] - a[q]) * t +
                  (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
                  (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
            ),
          );
        }
      S.push(P[P.length - 1]);
      P.splice(0, P.length, ...S);
    }
    this.tube(P, seg, colour, { kind: 1, sway, ao });
  }
  // One curved blade of grass or strap leaf
  blade(x, y, z, a, h, lean, w, c0, c1, { seg = 3, kind = 4, ao = 0.35, droop = 1 } = {}) {
    if (this.q < 1) {
      seg = 2;
      w *= 1.7;
    }
    const ca = Math.cos(a),
      sa = Math.sin(a);
    let p, q;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg,
        out = lean * Math.pow(t, 1.7),
        Y = y + h * (t - ((droop * 0.32 * lean) / (h + 0.001)) * t * t * t),
        W1 = w * (1 - Math.pow(t, 1.8)) + 0.0008,
        c = tint(c0, c1, t),
        X = x + ca * out,
        Z = z + sa * out,
        nx = ca * 0.45,
        nz1 = sa * 0.45,
        uv = [0.125, 0.125];
      const A = this.v(
          X - (sa * W1) / 2,
          Y,
          Z + (ca * W1) / 2,
          nx - sa * 0.3,
          0.85,
          nz1 + ca * 0.3,
          c,
          ...uv,
          kind,
          t * t,
          mix(ao, 1, t),
        ),
        B = this.v(
          X + (sa * W1) / 2,
          Y,
          Z - (ca * W1) / 2,
          nx + sa * 0.3,
          0.85,
          nz1 - ca * 0.3,
          c,
          ...uv,
          kind,
          t * t,
          mix(ao, 1, t),
        );
      if (i) this.i.push(p, q, A, q, B, A);
      p = A;
      q = B;
    }
  }
  tuft(x, z, n, h, spread, w, base, tips, o = {}) {
    n = this.many(n);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + this.r(),
        d = Math.sqrt((i + 0.5) / n),
        H1 = h * this.rand(0.7, 1.12) * (1.06 - d * 0.28);
      this.blade(
        x + Math.cos(a) * d * spread * 0.22,
        0,
        z + Math.sin(a) * d * spread * 0.22,
        a + this.rand(-0.4, 0.4),
        H1,
        spread * d * this.rand(0.7, 1.15),
        w * this.rand(0.75, 1.2),
        base[i % base.length],
        tips[i % tips.length],
        o,
      );
    }
  }
  // A picture that stands on its stalk and may arch over: fronds, flower spikes, plumes
  stand(x, y, z, a, len, wid, lean, cell, c, { kind = 0, seg = 3, droop = 0.4, up = 0.8, sway = 1, ao = 0.6, start = 1 } = {}) {
    if (this.q < 1) seg = Math.min(seg, 2);
    const ca = Math.cos(a),
      sa = Math.sin(a);
    let p,
      q,
      X = x,
      Y = y,
      Z = z,
      pitch = Math.PI / 2 - lean;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      if (i) {
        pitch -= (droop / seg) * (0.5 + t);
        X += (Math.cos(pitch) * ca * len) / seg;
        Z += (Math.cos(pitch) * sa * len) / seg;
        Y += (Math.sin(pitch) * len) / seg;
      }
      const nx = -Math.sin(pitch) * ca,
        ny = Math.cos(pitch),
        n1 = V3(nx * 0.6, Math.abs(ny) * 0.5 + up, -Math.sin(pitch) * sa * 0.6),
        [u0, v0] = this.uvOf(cell, 0, start - t * start),
        [u1] = this.uvOf(cell, 1, 0),
        A = this.v(
          X - (sa * wid) / 2,
          Y,
          Z + (ca * wid) / 2,
          n1.x - sa * 0.25,
          n1.y,
          n1.z + ca * 0.25,
          c,
          u0,
          v0,
          kind,
          sway * t,
          mix(ao, 1, t),
        ),
        B = this.v(
          X + (sa * wid) / 2,
          Y,
          Z - (ca * wid) / 2,
          n1.x + sa * 0.25,
          n1.y,
          n1.z - ca * 0.25,
          c,
          u1,
          v0,
          kind,
          sway * t,
          mix(ao, 1, t),
        );
      if (i) this.i.push(p, q, A, q, B, A);
      p = A;
      q = B;
    }
  }
  // Crossed pair of standing pictures, so a spike looks full from every side
  cross(x, y, z, len, wid, cell, c, o = {}) {
    const a = this.r() * 3.14;
    for (const b of this.q < 1 ? [0] : [0, 1.57])
      this.stand(x, y, z, a + b, len, wid, 0, cell, c, { droop: 0.06, up: 0.5, ...o });
  }
  // A thick fleshy leaf with a hollow face, as on an agave
  lance(x, y, z, a, len, wid, pitch0, curve, cols, { thick = 0.28, seg = 6, kind = 2, spine = null } = {}) {
    if (this.q < 1) seg = 3;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      rows = [];
    let X = x,
      Y = y,
      Z = z,
      pitch = pitch0;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      if (i) {
        X += (Math.cos(pitch) * ca * len) / seg;
        Z += (Math.cos(pitch) * sa * len) / seg;
        Y += (Math.sin(pitch) * len) / seg;
        pitch += curve / seg;
      }
      const w = wid * (0.62 + 1.25 * t - 1.87 * Math.pow(t, 1.9)) * 0.5 + 0.003,
        up = [-Math.sin(pitch) * ca, Math.cos(pitch), -Math.sin(pitch) * sa],
        c = spine && t > 0.93 ? spine : ramp3(cols, clamp(t * 0.9 + 0.05)),
        row = [];
      for (const [s, h, ns, nu] of [
        [-1, 0.12, -0.75, 0.6],
        [0, -0.05, 0, 1],
        [1, 0.12, 0.75, 0.6],
        [0.55, -thick, 0.5, -0.85],
        [-0.55, -thick, -0.5, -0.85],
      ])
        row.push(
          this.v(
            X - sa * s * w + up[0] * h * w * 2,
            Y + up[1] * h * w * 2,
            Z + ca * s * w + up[2] * h * w * 2,
            -sa * ns + up[0] * nu,
            up[1] * nu,
            ca * ns + up[2] * nu,
            c,
            ...this.solid,
            kind,
            0,
            mix(0.4, 1, t) * (nu > 0 ? 1 : 0.7),
          ),
        );
      rows.push(row);
    }
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < 5; j++) {
        const k = (j + 1) % 5;
        this.i.push(rows[i][j], rows[i][k], rows[i + 1][j], rows[i][k], rows[i + 1][k], rows[i + 1][j]);
      }
  }
  // Turns and moves everything added since `from`
  pose(from, x, y, z, yaw, tilt = 0) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')),
      a = V3();
    for (let i = from * 3; i < this.p.length; i += 3) {
      a.set(this.p[i], this.p[i + 1], this.p[i + 2]).applyQuaternion(q);
      this.p[i] = a.x + x;
      this.p[i + 1] = a.y + y;
      this.p[i + 2] = a.z + z;
      a.set(this.n[i], this.n[i + 1], this.n[i + 2]).applyQuaternion(q);
      this.n[i] = a.x;
      this.n[i + 1] = a.y;
      this.n[i + 2] = a.z;
    }
  }
  // Makes one plant differ from the next of its kind: fuller on one side, a little bent, limbs at other heights
  warp(amount) {
    const S = this.shape;
    if (!S) return;
    const p = this.p,
      a = S() * 6.28,
      b = S() * 6.28,
      c = S() * 6.28,
      e = S() * 6.28,
      k = amount * (0.7 + S() * 0.6);
    let R = 0.01,
      T1 = 0.01;
    for (let i = 0; i < p.length; i += 3) {
      R = Math.max(R, Math.hypot(p[i], p[i + 2]));
      T1 = Math.max(T1, p[i + 1]);
    }
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i],
        y = p[i + 1],
        z = p[i + 2],
        r = Math.hypot(x, z),
        q = Math.atan2(z, x),
        out = smooth(0.05, 0.4, r / R),
        s = 1 + k * out * (Math.sin(q + a) * 0.8 + Math.sin(q * 2 + b) + Math.sin(q * 3 + c) * 0.5),
        t = Math.max(0, y / T1),
        m = k * 0.5 * t * t * T1;
      p[i] = x * s + Math.cos(e) * m;
      p[i + 2] = z * s + Math.sin(e) * m;
      if (y > 0) p[i + 1] = y * (1 + k * out * Math.sin(q + c) * 0.8);
    }
  }
  // Trunk, main limbs and a crown made of several masses
  tree({ bark, h, r, blobs, n = 34, size, cell, cols, lean = [0, 0], stems = 1, flare = 0.7, splay = 0.5, limbs = 1, o = {} }) {
    const S = this.shape,
      turn = S ? S() * 6.28 : 0;
    if (S)
      blobs = blobs.map(([x, y, z, R, Ry = R * 0.78]) => {
        const k = 0.84 + S() * 0.32;
        return [
          x + (S() - 0.5) * R * 0.55,
          y + (S() - 0.5) * Ry * 0.5,
          z + (S() - 0.5) * R * 0.55,
          R * k,
          Ry * k * (0.92 + S() * 0.16),
        ];
      });
    const top = [lean[0], h, lean[1]],
      hubs = [];
    for (let s = 0; s < stems; s++) {
      const a = (s / stems) * 6.283 + 0.7 + turn,
        e = stems > 1 ? [top[0] + Math.cos(a) * splay * h, h * this.rand(0.86, 1.08), top[2] + Math.sin(a) * splay * h] : top;
      this.limb(
        [Math.cos(a) * r * (stems > 1 ? 1 : 0), -0.12, Math.sin(a) * r * (stems > 1 ? 1 : 0)],
        e,
        r * (stems > 1 ? 0.8 : 1),
        r * 0.58,
        bark,
        { seg: 11, n: 6, flare, wob: 0.055 },
      );
      hubs.push(e);
      this.ball(...e, r * 0.6, r * 0.62, r * 0.6, typeof bark === 'function' ? bark(1) : bark, { kind: 1, seg: 8, ao: 0.8 });
    }
    blobs.forEach(([x, y, z, R, Ry = R * 0.78], i) => {
      if (i < blobs.length * limbs) {
        const hub = hubs.reduce((a, b) => (Math.hypot(a[0] - x, a[2] - z) < Math.hypot(b[0] - x, b[2] - z) ? a : b));
        this.limb(
          [hub[0], hub[1] - r * 0.25, hub[2]],
          [x * 0.9, y - Ry * 0.1, z * 0.9],
          r * 0.54,
          r * 0.12,
          (t) => (typeof bark === 'function' ? bark(0.75 + t * 0.25) : bark),
          { seg: 7, n: 3, wob: 0.16, sag: -0.05 * h, ao: [1, 1] },
        );
      }
      this.crown(x, y, z, R, Ry, R, n * (R > 1 ? 1 : 0.8), size, cell, cols, { core: 0.5, ...o });
    });
  }
}
const ring = (n, f) => {
  for (let i = 0; i < n; i++) f(i * 2.39996, Math.sqrt((i + 0.5) / n), i);
};

/* bend: how far it leans in the wind. fall: how much it colours in autumn. */
const FLORA = {
  crust: {
    bend: 0,
    make(g) {
      const c = C('#5b4b55', '#7f7f6c', '#8f7b5b', '#6b6f63', '#9b9a78');
      ring(g.many(15), (a, d, i) => {
        const s = g.rand(0.42, 0.8) * Math.sqrt(g.grow);
        g.card(
          Math.cos(a) * d * 0.85,
          0.025 + (i % 4) * 0.009,
          Math.sin(a) * d * 0.85,
          V3(g.rand(-0.08, 0.08), 1, g.rand(-0.08, 0.08)).normalize(),
          g.r() * 6.28,
          s,
          s,
          CELLS.lichen,
          c[i % 5],
          V3(0, 1, 0),
          { kind: 3, sway: 0, ao: 0.9 },
        );
      });
      ring(g.many(9), (a, d, i) =>
        g.ball(
          Math.cos(a) * d * 0.7,
          0.01,
          Math.sin(a) * d * 0.7,
          g.rand(0.07, 0.14),
          g.rand(0.035, 0.07),
          g.rand(0.07, 0.14),
          c[i % 5],
          { seg: 7, rough: 0.2, ao: 0.6 },
        ),
      );
    },
  },
  wheat: {
    bend: 0.5,
    make(g) {
      ring(g.q < 1 ? 5 : 9, (a, d, i) => {
        const x = Math.cos(a) * d * 0.75,
          z = Math.sin(a) * d * 0.75;
        g.tuft(x, z, 11, 0.3, 0.2, 0.012, C('#77833f', '#8f8f4b'), C('#d3bf7a', '#c1b768'));
        for (let k = 0; k < g.many(4); k++)
          g.stand(
            x + g.rand(-0.08, 0.08),
            0.16,
            z + g.rand(-0.08, 0.08),
            g.r() * 6.28,
            g.rand(0.24, 0.34),
            0.07,
            0.12,
            CELLS.plume,
            C('#f3e3b4', '#e8cf95')[k % 2],
            { kind: 3, droop: 0.3 },
          );
      });
    },
  },
  saltbush: {
    bend: 0.1,
    make(g) {
      const c = C('#56675a', '#8b9b80', '#cfd3b2');
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        g.limb([0, 0, 0], [Math.cos(a) * 0.55, 0.6, Math.sin(a) * 0.55], 0.035, 0.014, col('#8a7562'), { seg: 5, n: 3 });
      }
      for (const [x, y, z, r] of [
        [0, 0.72, 0, 0.62],
        [0.48, 0.5, 0.22, 0.5],
        [-0.42, 0.46, 0.32, 0.52],
        [0.05, 0.48, -0.5, 0.5],
      ])
        g.crown(x, y, z, r, r * 0.82, r, 34, 0.4, CELLS.small, c, { flat: -0.6 });
      g.dots(0, 0.68, 0, 0.85, 0.62, 0.85, 18, 0.22, CELLS.puff, C('#e9d9a0', '#dfc98c'));
    },
  },
  galleta: {
    bend: 0.42,
    make(g) {
      ring(g.q < 1 ? 3 : 5, (a, d) => {
        const x = Math.cos(a) * d * 0.7,
          z = Math.sin(a) * d * 0.7;
        g.tuft(x, z, 34, 0.62, 0.5, 0.014, C('#5c7449', '#6e8350'), C('#b9b878', '#d8c98b', '#a3b06e'));
        for (let k = 0; k < g.many(5); k++)
          g.stand(x, 0.3, z, g.r() * 6.28, 0.5, 0.09, 0.25, CELLS.plume, col('#eadfb2'), { kind: 3, droop: 0.45 });
      });
    },
  },
  lupine: {
    bend: 0.3,
    make(g) {
      ring(g.q < 1 ? 5 : 9, (a, d, i) => {
        const x = Math.cos(a) * d * 0.72,
          z = Math.sin(a) * d * 0.72;
        for (let k = 0; k < g.many(5); k++) {
          const b = k * 1.26 + a;
          g.card(
            x + Math.cos(b) * 0.13,
            0.15 + g.r() * 0.1,
            z + Math.sin(b) * 0.13,
            V3(Math.cos(b) * 0.5, 1, Math.sin(b) * 0.5).normalize(),
            g.r() * 6,
            0.3 * g.grow,
            0.3 * g.grow,
            CELLS.needle,
            C('#5e8a52', '#7ba564')[k % 2],
            V3(Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3),
            { ao: 0.8 },
          );
        }
        g.cross(x, 0.16, z, g.rand(0.46, 0.66), 0.24, CELLS.spike, C('#8377ea', '#a192f7', '#6d68dc')[i % 3], { kind: 3 });
      });
    },
  },
  creosote: {
    bend: 0.16,
    make(g) {
      const c = C('#42592c', '#6c8a40', '#aebb62');
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          s = g.rand(0.45, 1),
          x = Math.cos(a) * s,
          z = Math.sin(a) * s,
          y = g.rand(1.15, 1.75);
        g.limb([Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], [x, y, z], 0.03, 0.01, col('#5d4a40'), { seg: 5, n: 4, wob: 0.12 });
        g.crown(x, y - 0.1, z, 0.36, 0.32, 0.36, 12, 0.36, CELLS.small, c, { core: 0, flat: -0.9 });
      }
      g.dots(0, 1.3, 0, 0.95, 0.6, 0.95, 26, 0.12, CELLS.bloom, C('#ffd84a', '#ffe67d'));
    },
  },
  brittle: {
    bend: 0.12,
    make(g) {
      const c = C('#6d8078', '#a0b3a3', '#dfe6cf');
      g.crown(0, 0.34, 0, 0.82, 0.46, 0.82, 62, 0.38, CELLS.small, c, { flat: -0.2 });
      ring(g.many(30), (a, d, i) => {
        const x = Math.cos(a) * d * 0.95,
          z = Math.sin(a) * d * 0.95,
          y = 0.98 - d * 0.34 + g.r() * 0.1;
        g.tube(
          [
            [x * 0.7, 0.5, z * 0.7, 0.008],
            [x, y, z, 0.006],
          ],
          4,
          col('#8c9a5c'),
          { kind: 1 },
        );
        const f = V3(x * 0.6, 1, z * 0.6).normalize(),
          s = 0.17 * Math.sqrt(g.grow);
        g.card(x, y, z, f, g.r() * 6, s, s, CELLS.daisy, C('#ffd23e', '#ffe06a')[i % 2], f, { kind: 3 });
      });
    },
  },
  paloverde: {
    bend: 0.05,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#6f8a3a'), col('#97ab4d'), t),
        h: 1.25,
        r: 0.15,
        stems: 4,
        splay: 0.42,
        flare: 0.3,
        blobs: [
          [0, 3.5, 0, 1.45, 1.05],
          [1.35, 3, 0.5, 1.2, 0.9],
          [-1.25, 3.05, 0.6, 1.25, 0.9],
          [0.3, 2.95, -1.35, 1.2, 0.9],
          [-0.7, 3.7, -0.8, 1, 0.8],
          [0.8, 3.75, 0.9, 0.95, 0.75],
        ],
        n: 34,
        size: 0.95,
        cell: CELLS.feather,
        cols: C('#4a7038', '#7fa04c', '#c2cf7c'),
        o: { core: 0.4 },
      });
      g.dots(0, 3.35, 0, 2.2, 1.35, 2.2, 95, 0.34, CELLS.puff, C('#ffd74f', '#ffe685', '#f6c33a'));
    },
  },
  mesquite: {
    bend: 0.05,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#3f2f2a'), col('#5e473b'), t),
        h: 1.35,
        r: 0.2,
        stems: 3,
        splay: 0.5,
        blobs: [
          [0, 3.1, 0, 1.6, 1],
          [1.7, 2.7, 0.3, 1.3, 0.85],
          [-1.6, 2.75, 0.7, 1.35, 0.85],
          [0.2, 2.7, -1.6, 1.3, 0.85],
          [-0.9, 2.8, -1.2, 1.1, 0.8],
          [0.9, 2.85, 1.4, 1.15, 0.8],
        ],
        n: 36,
        size: 0.98,
        cell: CELLS.feather,
        cols: C('#2f4a2b', '#5b7a3c', '#a5b85c'),
      });
    },
  },
  saguaro: {
    bend: 0,
    make(g) {
      const c = (t) => tint(col('#3f6b4a'), col('#7da467'), t),
        seg = g.q < 1 ? 16 : 52,
        ribs = g.q < 1 ? 0 : 13,
        o = { kind: 2, ribs, ribDepth: 0.17, tip: true },
        dome = (P, r) => {
          const [x, y, z] = P[P.length - 1];
          for (const [h, k] of [
            [0.12, 0.93],
            [0.21, 0.74],
            [0.27, 0.45],
            [0.29, 0.12],
          ])
            P.push([x, y + h * r * 3.4, z, r * k]);
          return P;
        };
      g.tube(
        dome(
          [
            [0, -0.1, 0, 0.27],
            [0, 0.5, 0, 0.29],
            [0.02, 1.6, 0, 0.33],
            [0.03, 2.9, 0.01, 0.34],
            [0.02, 4, 0, 0.31],
            [0.02, 4.6, 0, 0.28],
          ],
          0.28,
        ),
        seg,
        c,
        o,
      );
      for (const [a, y, out, h, r] of [
        [0.4, 1.75, 0.72, 1.75, 0.19],
        [3.3, 2.2, 0.66, 1.35, 0.175],
        [1.9, 2.6, 0.6, 0.8, 0.15],
      ]) {
        const x = Math.cos(a),
          z = Math.sin(a),
          P = [[x * 0.2, y, z * 0.2, r * 0.8]];
        for (let i = 1; i <= 5; i++) {
          const t = (i / 5) * 1.57;
          P.push([
            x * (0.2 + (out - 0.2) * Math.sin(t)),
            y + (1 - Math.cos(t)) * 0.34,
            z * (0.2 + (out - 0.2) * Math.sin(t)),
            r * (0.86 + i * 0.03),
          ]);
        }
        P.push([x * out, y + 0.34 + h * 0.5, z * out, r * 1.04], [x * out, y + 0.34 + h, z * out, r * 0.9]);
        g.tube(dome(P, r), (seg * 0.8) | 0, c, { ...o, ribs: ribs ? 10 : 0 });
        ring(g.many(7), (b, d) => {
          const f = V3(Math.cos(b) * d, 1, Math.sin(b) * d).normalize();
          g.card(
            x * out + Math.cos(b) * d * r * 0.9,
            y + 0.34 + h + r * 0.95 - d * d * 0.1,
            z * out + Math.sin(b) * d * r * 0.9,
            f,
            g.r() * 6,
            0.15,
            0.15,
            CELLS.daisy,
            col('#fff6e2'),
            f,
            { kind: 3, sway: 0 },
          );
        });
      }
      ring(g.many(13), (b, d) => {
        const f = V3(Math.cos(b) * d, 0.9, Math.sin(b) * d).normalize();
        g.card(
          0.02 + Math.cos(b) * d * 0.25,
          4.92 - d * d * 0.14,
          Math.sin(b) * d * 0.25,
          f,
          g.r() * 6,
          0.17,
          0.17,
          CELLS.daisy,
          col('#fff6e2'),
          f,
          { kind: 3, sway: 0 },
        );
      });
    },
  },
  deergrass: {
    bend: 0.4,
    make(g) {
      g.tuft(0, 0, 120, 1.0, 0.95, 0.016, C('#4c6b3c', '#5e7d45'), C('#a7b768', '#c3c47c', '#8fa758'));
      g.tuft(0.3, 0.22, 40, 0.8, 0.7, 0.015, C('#4c6b3c'), C('#b6bf72'));
      ring(g.many(26), (a, d, i) =>
        g.stand(
          Math.cos(a) * 0.08,
          0.35,
          Math.sin(a) * 0.08,
          a,
          g.rand(0.95, 1.2),
          0.075,
          0.16 + d * 0.42,
          CELLS.plume,
          C('#e2cf96', '#cdbb7e')[i % 2],
          { kind: 3, droop: 0.35 },
        ),
      );
    },
  },
  willow: {
    bend: 0.1,
    fall: 0.6,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#6b5348'), col('#8b7161'), t),
        h: 1.5,
        r: 0.15,
        stems: 3,
        splay: 0.34,
        blobs: [
          [0, 4.3, 0, 1.3, 1.25],
          [1.05, 3.6, 0.3, 1.1, 1.1],
          [-1, 3.65, 0.5, 1.1, 1.1],
          [0.2, 3.5, -1.05, 1.1, 1.05],
          [-0.3, 3.3, 1.1, 1, 0.95],
        ],
        n: 34,
        size: 0.82,
        cell: CELLS.long,
        cols: C('#3f6a42', '#74a058', '#b9cf80'),
        o: { hang: true, core: 0.4 },
      });
      g.dots(0, 3.8, 0, 1.85, 1.6, 1.85, 70, 0.42, CELLS.trumpet, C('#ffb3d0', '#f789b6', '#ffd9e6'));
    },
  },
  cottonwood: {
    bend: 0.045,
    fall: 1,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#6e5d50'), col('#9c8a78'), t),
        h: 3.6,
        r: 0.46,
        flare: 1,
        limbs: 0.8,
        blobs: [
          [0, 9.6, 0, 2.7, 2.1],
          [2.4, 8.1, 0.6, 2.4, 1.9],
          [-2.3, 8.2, 1, 2.5, 1.9],
          [0.5, 7.9, -2.4, 2.4, 1.9],
          [-1.2, 7.4, -1.9, 2, 1.6],
          [1.2, 7.2, 2.3, 2.2, 1.7],
          [-1.4, 7, 2.2, 1.9, 1.5],
          [3.1, 6.4, -1.2, 1.7, 1.3],
          [-3.1, 6.5, -0.6, 1.7, 1.3],
        ],
        n: 52,
        size: 1.45,
        cell: CELLS.broad,
        cols: C('#2f5a35', '#649a45', '#c3d873'),
        o: { core: 0.56 },
      });
    },
  },
  fern: {
    bend: 0.25,
    make(g) {
      const c = C('#3d7a48', '#58994f', '#7fb862');
      ring(g.q < 1 ? 3 : 5, (a, d) => {
        const x = Math.cos(a) * d * 0.62,
          z = Math.sin(a) * d * 0.62;
        for (let i = 0; i < g.many(12); i++) {
          const b = i * 2.4 + a;
          g.stand(x, 0, z, b, g.rand(0.62, 0.92), g.rand(0.24, 0.31), g.rand(0.12, 0.62), CELLS.frond, c[i % 3], {
            droop: 1.15,
            seg: 6,
            ao: 0.35,
            sway: 0.8,
          });
        }
      });
    },
  },
  verbena: {
    bend: 0.08,
    make(g) {
      ring(g.many(17), (a, d, i) => {
        const x = Math.cos(a) * d * 0.9,
          z = Math.sin(a) * d * 0.9,
          s = 0.46 * Math.sqrt(g.grow);
        g.card(
          x,
          0.06 + g.r() * 0.06,
          z,
          V3(g.rand(-0.3, 0.3), 1, g.rand(-0.3, 0.3)).normalize(),
          g.r() * 6,
          s,
          s,
          CELLS.mat,
          C('#5c8250', '#7ba05f', '#6d9558')[i % 3],
          V3(0, 1, 0),
          { ao: 0.75 },
        );
      });
      ring(g.many(20), (a, d, i) => {
        const f = V3(g.rand(-0.35, 0.35), 1, g.rand(-0.35, 0.35)).normalize();
        g.card(
          Math.cos(a) * d * 0.85,
          0.17 + g.r() * 0.07,
          Math.sin(a) * d * 0.85,
          f,
          g.r() * 6,
          0.24,
          0.24,
          i % 3 ? CELLS.trumpet : CELLS.puff,
          C('#f07bc0', '#d95aa8', '#ffb0dc')[i % 3],
          f,
          { kind: 3 },
        );
      });
    },
  },
  ricegrass: {
    bend: 0.5,
    make(g) {
      ring(g.q < 1 ? 3 : 5, (a, d) => {
        const x = Math.cos(a) * d * 0.66,
          z = Math.sin(a) * d * 0.66;
        g.tuft(x, z, 22, 0.5, 0.36, 0.009, C('#8a9458', '#9aa062'), C('#d8cc94', '#e6d9a4'));
        for (let k = 0; k < g.many(9); k++)
          g.stand(
            x,
            0.2,
            z,
            g.r() * 6.28,
            g.rand(0.42, 0.6),
            0.2,
            g.rand(0.1, 0.5),
            CELLS.plume,
            C('#fff0c9', '#f0dcaa')[k % 2],
            { kind: 3, droop: 0.4 },
          );
      });
    },
  },
  globemallow: {
    bend: 0.2,
    make(g) {
      ring(g.q < 1 ? 7 : 14, (a, d, i) => {
        const x = Math.cos(a) * d * 0.55,
          z = Math.sin(a) * d * 0.55,
          h = g.rand(0.75, 1.15) * (1.1 - d * 0.3);
        g.limb([x * 0.25, 0, z * 0.25], [x, h, z], 0.014, 0.007, col('#84945c'), { seg: 4, n: 3, sway: 0.3 });
        for (let j = 0; j < g.many(5); j++) {
          const t = 0.15 + j * 0.13,
            b = j * 2.4 + i;
          g.card(
            x * (0.25 + 0.75 * t) + Math.cos(b) * 0.08,
            h * t,
            z * (0.25 + 0.75 * t) + Math.sin(b) * 0.08,
            V3(Math.cos(b), 0.8, Math.sin(b)).normalize(),
            g.r() * 6,
            0.24 * Math.sqrt(g.grow),
            0.24 * Math.sqrt(g.grow),
            CELLS.mat,
            C('#7c9063', '#9caf7c')[j % 2],
            V3(Math.cos(b) * 0.5, 0.9, Math.sin(b) * 0.5),
            { ao: 0.5 + t * 0.5 },
          );
        }
        for (let j = 0; j < g.many(7); j++) {
          const b = j * 2.4,
            f = V3(Math.cos(b), 0.5, Math.sin(b)).normalize();
          g.card(
            x + Math.cos(b) * 0.05,
            h - j * 0.075,
            z + Math.sin(b) * 0.05,
            f,
            g.r() * 6,
            0.125,
            0.125,
            CELLS.bloom,
            C('#ff7d46', '#ff9a63', '#f7683a')[j % 3],
            f,
            { kind: 3 },
          );
        }
      });
    },
  },
  ephedra: {
    bend: 0.1,
    make(g) {
      const a0 = C('#5f7a3c', '#73904a'),
        b0 = C('#a4b96a', '#bccb80', '#93ab5c');
      g.tuft(0, 0, 130, 1.12, 0.85, 0.021, a0, b0, { droop: 0.15, ao: 0.3 });
      g.tuft(0.34, 0.2, 50, 0.85, 0.6, 0.02, a0, b0, { droop: 0.15 });
      g.tuft(-0.32, -0.24, 50, 0.9, 0.6, 0.02, a0, b0, { droop: 0.15 });
    },
  },
  grama: {
    bend: 0.4,
    make(g) {
      ring(g.q < 1 ? 3 : 6, (a, d) => {
        const x = Math.cos(a) * d * 0.74,
          z = Math.sin(a) * d * 0.74;
        g.tuft(x, z, 32, 0.5, 0.4, 0.012, C('#5e7f45', '#6f8f4e'), C('#b7bd74', '#cfca86'));
        for (let k = 0; k < g.many(6); k++)
          g.stand(x, 0.25, z, g.r() * 6.28, 0.46, 0.08, 0.3, CELLS.plume, C('#c9764f', '#dc9a68')[k % 2], {
            kind: 3,
            droop: 0.6,
          });
      });
    },
  },
  indigo: {
    bend: 0.13,
    make(g) {
      const c = C('#5b6b66', '#8c9d91', '#c5cfbb');
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.4;
        g.limb([0, 0, 0], [Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5], 0.03, 0.01, col('#8d8076'), { seg: 5, n: 3 });
      }
      for (const [x, y, z, r] of [
        [0, 0.95, 0, 0.55],
        [0.42, 0.72, 0.2, 0.46],
        [-0.4, 0.7, 0.25, 0.46],
        [0, 0.7, -0.45, 0.46],
      ])
        g.crown(x, y, z, r, r * 0.85, r, 30, 0.38, CELLS.feather, c, { core: 0.4 });
      ring(g.many(38), (a, d, i) => {
        const v = 1 - d * d * 0.9,
          k = Math.sqrt(1 - v * v);
        g.stand(
          Math.cos(a) * k * 0.84,
          0.74 + v * 0.62,
          Math.sin(a) * k * 0.84,
          a,
          0.26,
          0.09,
          k * 0.9,
          CELLS.spike,
          C('#3c44c8', '#5a62ea', '#7b80f6')[i % 3],
          { kind: 3, droop: 0 },
        );
      });
    },
  },
  agave: {
    bend: 0,
    make(g) {
      const c = C('#3f6a6a', '#6b9a92', '#a8cbb6');
      const n = g.q < 1 ? 16 : 38;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        g.lance(
          0,
          0.04 + u * 0.1,
          0,
          i * 2.39996,
          mix(0.92, 0.5, u),
          mix(0.21, 0.13, u),
          mix(0.12, 1.36, Math.pow(u, 0.8)),
          mix(0.42, 0.06, u),
          c,
          { spine: col('#4a2f2a') },
        );
      }
    },
  },
  pricklypear: {
    bend: 0,
    make(g) {
      const pad = (x, y, z, r, yaw, tilt, bud) => {
        const f = g.at;
        g.ball(0, r * 1.05, 0, r, r * 1.18, r * 0.2, (t) => tint(col('#4d7f56'), col('#93b876'), t), {
          seg: g.q < 1 ? 7 : 14,
          ao: 0.6,
        });
        if (bud)
          for (let j = 0; j < 4; j++) {
            const q = (j - 1.5) * 0.42,
              px = Math.sin(q) * r,
              py = r * 1.05 + Math.cos(q) * r * 1.18;
            g.ball(px, py + 0.045, 0, 0.036, 0.062, 0.036, C('#c9356b', '#e05a87')[j % 2], { seg: 7, ao: 0.6 });
            if (j % 2) {
              const e = V3(Math.sin(q), 1, 0.2).normalize();
              g.card(px, py + 0.12, 0, e, 0, 0.16, 0.16, CELLS.bloom, col('#ffcf5a'), e, { kind: 3, sway: 0 });
            }
          }
        g.pose(f, x, y, z, yaw, tilt);
      };
      for (const [x, y, z, r, a, t, b] of [
        [0, -0.05, 0, 0.27, 0.2, 0.05, 0],
        [0.36, -0.04, 0.2, 0.25, 1.1, 0.25, 0],
        [-0.36, -0.04, 0.14, 0.25, -0.6, 0.2, 0],
        [0.08, -0.04, -0.38, 0.25, 1.9, -0.2, 0],
        [0.06, 0.5, 0.02, 0.24, 0.8, 0.12, 1],
        [0.44, 0.44, 0.26, 0.22, 0.2, 0.3, 1],
        [-0.46, 0.42, 0.2, 0.22, -1.2, 0.1, 1],
        [0.1, 0.45, -0.5, 0.22, 1.2, -0.3, 1],
        [-0.12, 0.46, 0.1, 0.2, 2.4, -0.15, 0],
        [0.03, 0.97, 0.05, 0.19, 1.5, 0.1, 1],
        [-0.2, 0.84, 0.16, 0.16, 2.2, 0.1, 1],
      ])
        pad(x, y, z, r, a, t, b);
    },
  },
  ocotillo: {
    bend: 0.06,
    make(g) {
      const n = g.q < 1 ? 8 : 13;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996,
          s = g.rand(0.5, 1.25),
          h = g.rand(2.9, 3.9),
          x = Math.cos(a) * s,
          z = Math.sin(a) * s;
        g.tube(
          [
            [x * 0.04, 0, z * 0.04, 0.034],
            [x * 0.2, h * 0.35, z * 0.2, 0.03],
            [x * 0.55, h * 0.7, z * 0.55, 0.023],
            [x, h, z, 0.012],
          ],
          g.q < 1 ? 4 : 7,
          (t) => tint(col('#6e6250'), col('#8b9a5a'), t),
          { sway: 0.3 },
        );
        for (let j = 0; j < g.many(26); j++) {
          const t = 0.1 + (j / g.many(26)) * 0.86,
            k = t < 0.35 ? mix(0.04, 0.2, t / 0.35) : t < 0.7 ? mix(0.2, 0.55, (t - 0.35) / 0.35) : mix(0.55, 1, (t - 0.7) / 0.3),
            b = j * 2.4,
            f = V3(Math.cos(b), 0.6, Math.sin(b)).normalize();
          g.card(
            x * k + Math.cos(b) * 0.045,
            h * t,
            z * k + Math.sin(b) * 0.045,
            f,
            g.r() * 6,
            0.15 * g.grow,
            0.15 * g.grow,
            CELLS.small,
            C('#6f9a48', '#93b95e')[j % 2],
            f,
            { sway: 0.4 },
          );
        }
        g.cross(x, h - 0.06, z, 0.42, 0.15, CELLS.spike, C('#ff5436', '#ff7a4e')[i % 2], { kind: 3, start: 0.92 });
      }
    },
  },
  jojoba: {
    bend: 0.07,
    make(g) {
      const c = C('#46604a', '#7b9668', '#bccb98');
      for (const [x, y, z, r] of [
        [0, 1.1, 0, 0.82],
        [0.6, 0.75, 0.25, 0.66],
        [-0.55, 0.72, 0.4, 0.68],
        [0.05, 0.72, -0.62, 0.68],
        [0.1, 0.55, 0.62, 0.55],
      ])
        g.crown(x, y, z, r, r * 0.88, r, 40, 0.44, CELLS.small, c, { flat: -0.7, core: 0.66 });
    },
  },
  ironwood: {
    bend: 0.035,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#5f5852'), col('#8a8279'), t),
        h: 1.9,
        r: 0.28,
        stems: 3,
        splay: 0.42,
        blobs: [
          [0, 5.2, 0, 1.9, 1.35],
          [1.9, 4.4, 0.4, 1.6, 1.15],
          [-1.8, 4.5, 0.8, 1.65, 1.15],
          [0.3, 4.35, -1.9, 1.6, 1.15],
          [-1, 4.7, -1.2, 1.35, 1],
          [1, 4.6, 1.5, 1.4, 1],
        ],
        n: 42,
        size: 1.0,
        cell: CELLS.small,
        cols: C('#3d5648', '#6d8a68', '#aec295'),
      });
      g.dots(0, 4.7, 0, 3, 1.75, 3, 90, 0.34, CELLS.puff, C('#d3a6df', '#e6c6ec', '#b988cc'));
    },
  },
  catclaw: {
    bend: 0.06,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#5c4236'), col('#7d5f4c'), t),
        h: 1,
        r: 0.13,
        stems: 5,
        splay: 0.55,
        blobs: [
          [0, 2.75, 0, 1.25, 0.9],
          [1.15, 2.3, 0.4, 1.05, 0.8],
          [-1.1, 2.35, 0.6, 1.1, 0.8],
          [0.2, 2.25, -1.15, 1.05, 0.8],
        ],
        n: 36,
        size: 0.85,
        cell: CELLS.feather,
        cols: C('#3f6334', '#6f9a4a', '#b3cc7a'),
      });
      g.dots(0, 2.4, 0, 1.95, 1.2, 1.95, 60, 0.3, CELLS.puff, C('#fff0b0', '#f7e08c'));
    },
  },
  joshua: {
    bend: 0.012,
    make(g) {
      const b = (t) => tint(col('#6a5747'), col('#8f7a62'), t),
        head = (x, y, z, d) => {
          const n = g.many(95);
          for (let i = 0; i < n; i++) {
            const v = 1 - (1.55 * i) / n,
              a = i * 2.39996,
              k = Math.sqrt(1 - v * v),
              dir = V3(Math.cos(a) * k, v, Math.sin(a) * k)
                .addScaledVector(d, 0.55)
                .normalize();
            g.blade(
              x,
              y,
              z,
              Math.atan2(dir.z, dir.x),
              dir.y * 0.72,
              Math.hypot(dir.x, dir.z) * 0.72,
              0.06,
              col('#4f6d42'),
              C('#8fae72', '#a9c084')[i % 2],
              { droop: 0, ao: 0.5, seg: 2 },
            );
          }
          g.ball(x, y, z, 0.16, 0.16, 0.16, col('#4c5c3a'), { seg: 6 });
        },
        arm = (p, q, r0, r1, end) => {
          g.limb(p, q, r0, r1, b, { seg: 9, n: 4, wob: 0.12, flare: p[1] < 0.1 ? 0.6 : 0 });
          const D = V3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
          for (let i = 0; i < g.many(26); i++) {
            const t = 0.35 + g.r() * 0.65,
              a = g.r() * 6.28,
              r = mix(r0, r1, t);
            g.blade(
              mix(p[0], q[0], t) + Math.cos(a) * r,
              mix(p[1], q[1], t),
              mix(p[2], q[2], t) + Math.sin(a) * r,
              a,
              -0.3,
              0.16,
              0.04,
              col('#a48c66'),
              col('#cdb68a'),
              { droop: 0, ao: 0.7, seg: 2 },
            );
          }
          if (end) head(...q, D);
        };
      arm([0, -0.1, 0], [0.06, 2.5, 0], 0.3, 0.24);
      for (const [x, y, z] of [
        [1.05, 3.7, 0.35],
        [-1.05, 3.9, -0.25],
        [0.15, 3.6, 1.05],
        [-0.1, 4.3, -0.85],
      ]) {
        arm([0.05, 2.35, 0], [x, y, z], 0.2, 0.16, 1);
        arm([x * 0.75, y - 0.35, z * 0.75], [x * 1.65, y + 0.85, z * 1.45], 0.14, 0.13, 1);
      }
    },
  },
  hackberry: {
    bend: 0.08,
    fall: 0.5,
    make(g) {
      const c = C('#2f5838', '#5b8a47', '#a2c26a');
      for (const [x, y, z, r] of [
        [0, 1.3, 0, 0.9],
        [0.65, 0.9, 0.3, 0.72],
        [-0.6, 0.88, 0.45, 0.74],
        [0.05, 0.88, -0.68, 0.74],
      ])
        g.crown(x, y, z, r, r * 0.88, r, 34, 0.56, CELLS.broad, c, { core: 0.62 });
      for (let i = 0; i < g.many(44); i++) {
        const a = i * 2.4,
          v = g.rand(-0.4, 0.9),
          k = Math.sqrt(1 - v * v);
        g.ball(
          Math.cos(a) * k * 1.18,
          1.05 + v * 0.95,
          Math.sin(a) * k * 1.18,
          0.034,
          0.034,
          0.034,
          C('#ff8a2e', '#ffab4d')[i % 2],
          { seg: 5, ao: 0.8 },
        );
      }
    },
  },
  sacaton: {
    bend: 0.3,
    make(g) {
      g.tuft(0, 0, 170, 1.55, 1.15, 0.02, C('#51703c', '#668347'), C('#b5bd70', '#d3cc86', '#9db162'));
      g.tuft(-0.3, 0.25, 60, 1.2, 0.8, 0.018, C('#51703c'), C('#c3c57a'));
      ring(g.many(24), (a, d, i) =>
        g.stand(
          Math.cos(a) * 0.12,
          0.7,
          Math.sin(a) * 0.12,
          a,
          g.rand(1.35, 1.75),
          0.24,
          0.1 + d * 0.32,
          CELLS.plume,
          C('#f1d9a0', '#e2bf82', '#f8e8c2')[i % 3],
          { kind: 3, droop: 0.3 },
        ),
      );
    },
  },
  fanpalm: {
    bend: 0.02,
    make(g) {
      const P = [];
      for (let i = 0; i <= 9; i++)
        P.push([Math.sin(i * 0.35) * 0.12, i * 0.98 - 0.1, 0, 0.38 - i * 0.017 + (i === 0 ? 0.12 : 0)]);
      g.tube(P, g.q < 1 ? 8 : 16, (t) => tint(col('#8c6f59'), col('#a98c6c'), t), { ao: [0.7, 1] });
      const top = 8.75,
        cs = C('#3a7440', '#5c9b4c', '#9bc66a');
      ring(g.many(56), (a, d, i) =>
        g.stand(
          Math.cos(a) * 0.3,
          6.2 + (1 - d) * 2.2,
          Math.sin(a) * 0.3,
          a,
          1.7,
          0.62,
          2.75,
          CELLS.fan,
          C('#c2a06b', '#a98755', '#d3b683')[i % 3],
          { droop: 0.15, seg: 1, ao: 0.55, sway: 0.15 },
        ),
      );
      const n = g.q < 1 ? 15 : 34;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996,
          u = i / n,
          lean = mix(0.12, 1.95, u),
          L = 1.25,
          x = Math.sin(lean) * Math.cos(a) * L,
          z = Math.sin(lean) * Math.sin(a) * L,
          y = top + Math.cos(lean) * L;
        g.tube(
          [
            [0, top, 0, 0.035],
            [x * 0.55, top + (y - top) * 0.62, z * 0.55, 0.026],
            [x, y, z, 0.018],
          ],
          4,
          col('#7ea354'),
        );
        g.stand(x * 0.82, top + (y - top) * 0.82, z * 0.82, a, 1.75, 1.95, lean + 0.1, CELLS.fan, ramp3(cs, 1 - u * 0.8), {
          droop: 0.75,
          seg: 3,
          ao: 0.75,
          up: 0.6,
        });
      }
    },
  },
  sycamore: {
    bend: 0.04,
    fall: 1,
    make(g) {
      g.tree({
        bark: (t) => tint(col('#cfc4b2'), col('#efe8da'), t),
        h: 3.4,
        r: 0.5,
        flare: 0.9,
        limbs: 1,
        lean: [-0.3, 0.1],
        blobs: [
          [0, 9.4, 0, 2.6, 2],
          [2.7, 7.9, 0.7, 2.4, 1.8],
          [-2.7, 8, 0.9, 2.5, 1.8],
          [0.4, 7.8, -2.7, 2.4, 1.8],
          [1.2, 7.3, 2.6, 2.2, 1.6],
          [-1.6, 7.2, -2, 2, 1.5],
          [-1.6, 7.2, 2.5, 1.9, 1.5],
        ],
        n: 48,
        size: 1.65,
        cell: CELLS.broad,
        cols: C('#3a6a35', '#82ae48', '#dbe588'),
      });
    },
  },
  seepwillow: {
    bend: 0.22,
    make(g) {
      ring(g.q < 1 ? 9 : 20, (a, d, i) => {
        const x = Math.cos(a) * d * 0.85,
          z = Math.sin(a) * d * 0.85,
          h = g.rand(1.6, 2.2) * (1.08 - d * 0.25);
        g.limb([x * 0.4, 0, z * 0.4], [x, h, z], 0.018, 0.008, col('#7f8f58'), { seg: 4, n: 3, sway: 0.3 });
        for (let j = 0; j < g.many(5); j++) {
          const t = 0.35 + j * 0.13,
            b = j * 2.4 + i,
            s = 0.42 * Math.sqrt(g.grow);
          g.card(
            x * mix(0.4, 1, t),
            h * t,
            z * mix(0.4, 1, t),
            V3(Math.cos(b), 0.3, Math.sin(b)).normalize(),
            3.14 + g.rand(-0.4, 0.4),
            s,
            s * 1.1,
            CELLS.long,
            C('#3f7844', '#68a052', '#98c36c')[j % 3],
            V3(x + Math.cos(b) * 0.3, 0.8, z + Math.sin(b) * 0.3).normalize(),
            { ao: 0.45 + t * 0.5 },
          );
        }
        g.card(x, h, z, V3(x, 1.5, z).normalize(), g.r() * 6, 0.3, 0.3, CELLS.puff, col('#fff4ea'), V3(0, 1, 0), { kind: 3 });
      });
    },
  },
  cattail: {
    bend: 0.16,
    make(g) {
      ring(g.q < 1 ? 3 : 6, (a, d) => {
        const x = Math.cos(a) * d * 0.7,
          z = Math.sin(a) * d * 0.7;
        g.tuft(x, z, 17, 1.95, 0.42, 0.032, C('#3f7a48', '#4f8b4d'), C('#92c06a', '#aace78'), { droop: 0.3, ao: 0.3 });
        for (let k = 0; k < g.many(3); k++) {
          const px = x + g.rand(-0.14, 0.14),
            pz = z + g.rand(-0.14, 0.14),
            h = g.rand(1.7, 2.2);
          g.tube(
            [
              [px, 0, pz, 0.012],
              [px + 0.02, h, pz, 0.009],
            ],
            5,
            col('#8aa85a'),
            { sway: 0.3 },
          );
          g.tube(
            [
              [px + 0.02, h - 0.32, pz, 0.02],
              [px + 0.02, h - 0.29, pz, 0.04],
              [px + 0.02, h - 0.06, pz, 0.04],
              [px + 0.02, h - 0.02, pz, 0.018],
            ],
            g.q < 1 ? 5 : 10,
            col('#6f4a30'),
            { kind: 1, sway: 0.3 },
          );
          g.tube(
            [
              [px + 0.02, h - 0.02, pz, 0.01],
              [px + 0.022, h + 0.16, pz, 0.004],
            ],
            4,
            col('#cdb277'),
            { sway: 0.3 },
          );
        }
      });
    },
  },
  yerba: {
    bend: 0.12,
    make(g) {
      ring(g.many(24), (a, d, i) => {
        const x = Math.cos(a) * d * 0.85,
          z = Math.sin(a) * d * 0.85,
          s = 0.44 * Math.sqrt(g.grow);
        g.card(
          x,
          0.1 + g.r() * 0.1,
          z,
          V3(g.rand(-0.45, 0.45), 1, g.rand(-0.45, 0.45)).normalize(),
          g.r() * 6,
          s,
          s,
          CELLS.mat,
          C('#417a45', '#5f9a52', '#86b968')[i % 3],
          V3(g.rand(-0.2, 0.2), 1, g.rand(-0.2, 0.2)),
          { ao: 0.7 },
        );
      });
      ring(g.many(11), (a, d) => {
        const x = Math.cos(a) * d * 0.72,
          z = Math.sin(a) * d * 0.72,
          h = g.rand(0.32, 0.48),
          f = V3(g.rand(-0.3, 0.3), 1, g.rand(-0.3, 0.3)).normalize();
        g.tube(
          [
            [x, 0, z, 0.009],
            [x, h, z, 0.007],
          ],
          4,
          col('#8aa460'),
          { sway: 0.3 },
        );
        g.card(x, h, z, f, g.r() * 6, 0.24, 0.24, CELLS.daisy, col('#fffaf0'), f, { kind: 3 });
        g.ball(x, h + 0.045, z, 0.026, 0.055, 0.026, col('#d9b04a'), { seg: 6 });
      });
    },
  },
};

const WINDY = `float gust(vec2 p){return texture2D(uWind,p/uSize+.5).r*(.30+1.15*nz(p*.0065-vec2(uTime*.030,uTime*.006)).r);}\n`;
const SWAY = `vK=aK;vC=color;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
#ifdef USE_INSTANCING
{vec3 root=M[3].xyz;float g=gust(root.xz),up=max(0.,w.y-root.y),ph=uTime*(1.1+g*1.3)-root.x*.33-root.z*.11;vec2 dir=normalize(vec2(1.,.18));
float lean=g*uBend*up*(.62+.38*sin(ph))*1.25;w.xz+=dir*lean;w.y-=lean*lean*.35/(up+.05);}
#endif
`;
// The same plant seen from further off
function farPlantMaterial(F, tree) {
  return farMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { uAtlas: { value: atlas }, uBend: { value: F.bend }, uFall: { value: F.fall || 0 } },
    head: `attribute vec3 aK;varying vec3 vK;uniform float uBend,uFall;\n${WINDY}`,
    vert:
      SWAY +
      `ao=aK.z;bool cardy=aK.x<.5||(aK.x>2.5&&aK.x<3.5);through=cardy?.62:aK.x>3.5&&aK.x<4.5?.85:0.;soft=cardy||aK.x>3.5?.55:.1;if(aK.x>.5&&aK.x<1.5){vC*=.9;${tree ? 'float mo=texture2D(uLive,w.xz/uSize+.5).g*step(w.y,300.);vC=mix(vC,vec3(.13,.20,.05),smoothstep(.3,.8,mo)*.75);' : ''}}if(aK.x>6.5)vC*=.8;
if(uFall>0.&&aK.x<.5){float q=nz(w.xz*.013+w.y*.02).r;float f=smoothstep(q*.7,q*.7+.35,uAutumn*uFall);float l=dot(vC,vec3(.3,.6,.1));vC=mix(vC,l*mix(vec3(2.5,1.4,.3),vec3(2.6,.9,.28),nz(w.xz*.05).g),f*.9);}
if(uScan>.5)vC=mix(vC,vec3(dot(vC,vec3(.33)))*vec3(1.05,1.,.95),.55);`,
    fhead: 'varying vec3 vK;uniform sampler2D uAtlas;uniform float uScan;',
    frag: 'if(vK.x<.5||(vK.x>2.5&&vK.x<3.5)){vec4 t=texture2D(uAtlas,vUv);float px=length(fwidth(vUv))*512.;float a=t.a*(1.+clamp(px-1.,0.,4.)*.22);alpha=clamp((a-.45)/max(fwidth(a),.04)+.5,0.,1.);if(alpha<.1)discard;alb*=t.rgb*t.rgb*1.18;}if(uScan>.5)alpha*=.45;',
  });
}
/* Beyond the 3D shapes, every plant is a picture of itself: one upright card that turns to face you. Two triangles each, so all of them
   can be drawn, right out to the horizon. The light still comes from the real sun, falling across the card as it would across the plant. */
function cardMaterial(F, l) {
  return farMaterial({
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { uPic: { value: null }, uFall: { value: F.fall || 0 } },
    head: 'varying float vFall,vMoss;uniform float uFall;\n',
    vert: `vC=vec3(1.);
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
{vec3 root=M[3].xyz;vec2 d=cameraPosition.xz-root.xz;d/=max(length(d),.01);vec3 rt=vec3(d.y,0.,-d.x);float wide=length(M[0].xyz),tall=M[1].y;
// Some are mirrored, so a stand of them doesn't repeat itself
float flip=fract(root.x*7.31+root.z*3.17)<.5?-1.:1.;
w=vec4(root+rt*position.x*wide*flip+vec3(0.,position.y*tall,0.)+vec3(d.x,0.,d.y)*normal.x*wide*.6,1.);
wn=normalize(rt*(uv.x-.5)*1.5*flip+vec3(d.x,0.,d.y)*.55+vec3(0.,.25+uv.y*.6,0.));}
ao=.55+.35*uv.y;through=${['.5', '.5', '.55'][l]};soft=.5;vFall=0.;vMoss=${l === 2 ? 'smoothstep(.3,.8,texture2D(uLive,M[3].xz/uSize+.5).g)*.75' : '0.'};
if(uFall>0.){float q=nz(w.xz*.013).r;vFall=smoothstep(q*.7,q*.7+.35,uAutumn*uFall)*.9;}`,
    fhead: 'varying float vFall,vMoss;uniform sampler2D uPic;uniform float uScan;',
    frag: `vec4 t=texture2D(uPic,vUv);float px=length(fwidth(vUv))*${CARD}.;alpha=clamp((t.a*(1.+clamp(px-1.,0.,6.)*.03)-.5)/max(fwidth(t.a),.25)+.5,0.,1.);if(alpha<.1)discard;
vec3 p=t.rgb/max(t.a,.02);p*=p;float l=dot(p,vec3(.3,.6,.1));p=mix(p,l*mix(vec3(2.5,1.4,.3),vec3(2.6,.9,.28),fract(vC.r*37.)),vFall*smoothstep(.0,.03,p.g-p.r*.9));p=mix(p,vec3(.10,.155,.04),vMoss*(1.-smoothstep(-.02,.01,p.g-p.r*.9)));alb*=p;
if(uScan>.5){alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.05,1.,.95),.55);alpha*=.45;}`,
  });
}
function plantMaterial(F, tree) {
  return litMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: { uAtlas: { value: atlas }, uBend: { value: F.bend }, uFall: { value: F.fall || 0 } },
    head: `attribute vec3 aK;varying vec3 vK,vC;varying float vFade;uniform float uBend;\n${WINDY}`,
    vert:
      SWAY +
      `
#ifdef USE_INSTANCING
{vec3 root=M[3].xyz;float g=gust(root.xz);float fl=aK.y*(.018+.075*g);vec3 q=position*3.1;w.xyz+=vec3(sin(uTime*2.7+q.x+q.z*2.+root.x),sin(uTime*2.1+q.y*2.+root.z)*.7,cos(uTime*2.4+q.z+q.x))*fl*step(aK.x,3.5);
 // Leaves lean aside as you brush past
 vec2 bq=w.xz-uEye.xz;float bl=length(bq);w.xz+=bq/(bl+.01)*smoothstep(1.2,.25,bl)*.42*clamp(w.y-root.y,0.,.9)*step(.01,aK.y);}
#endif`,
    fhead: `varying vec3 vK,vC;uniform sampler2D uAtlas;uniform float uFall;`,
    frag: `float kind=floor(vK.x+.5);alb=vC;ao=vK.z;bool cardy=kind<.5||(kind>2.5&&kind<3.5);
if(cardy){vec4 t=texture2D(uAtlas,vUv);alb*=t.rgb*t.rgb*1.18;float px=length(fwidth(vUv))*512.;float a=t.a*(1.+clamp(px-1.,0.,4.)*.22);
 vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));float edge=kind<.5?smoothstep(.06,.34,abs(dot(fn,V))):1.;float dist=length(cameraPosition-vW);a*=edge*smoothstep(.5,1.7,dist);alpha=clamp((a-.45)/max(fwidth(a),.04)+.5,0.,1.);if(alpha<.02)discard;
 through=kind<.5?.75:.55;soft=kind<.5?.55:.7;if(kind>2.5)alb*=1.12;
 if(uFall>0.&&kind<.5){float q=nz(vW.xz*.013+vW.y*.02).r;float f=smoothstep(q*.7,q*.7+.35,uAutumn*uFall);float l=dot(alb,vec3(.3,.6,.1));alb=mix(alb,l*mix(vec3(2.5,1.4,.3),vec3(2.6,.9,.28),nz(vW.xz*.05).g),f*.9);}}
else if(kind<1.5){float a=atan(vL.z,vL.x);vec4 b=nz(vec2(a*.55+vL.x*.9+vL.z*.7,vL.y*.16)),b2=nz(vec2(vL.x+vL.z,vL.y*.35)*1.7);float cr=b.r*.6+b2.g*.4;alb*=.58+.8*cr;{float near=smoothstep(7.,1.5,length(cameraPosition-vW));vec2 q=vec2(vL.x*2.6+vL.z*2.1+b.g*.22,vL.y*.42);float rg=nz(q).r,r2=nz(q+vec2(.012,.004)).r;float crack=smoothstep(.40,.56,rg);alb*=mix(1.,.52+.68*crack,near);ao*=mix(1.,.72+.34*crack,near);N=normalize(N+vec3((rg-r2)*5.,0.,(r2-rg)*4.)*near);}ao*=.7+.45*cr;N=normalize(N+vec3(b.g-.5,0.,b2.r-.5)*.5);
${
  tree
    ? `// Moss: thickest near the ground, on top of limbs and on the shaded side
{float mv=texture2D(uLive,vW.xz/uSize+.5).g*step(vW.y,300.);if(mv>.02){vec4 q=nz(vec2(a*.35+vL.x*.4,vL.y*.21+vL.z*.3)),q2=nz(vec2(vL.x+vL.z,vL.y)*1.9);float mo=smoothstep(1.02-.86*mv,1.14-.80*mv,q.g*.38+q2.r*.22+.20*exp(-max(vL.y,0.)*.35)+.16*(.5-vN.z*.5)+.24*max(vN.y,0.)+.1*q.b);
alb=mix(alb,mix(vec3(.06,.115,.028),vec3(.25,.36,.085),q2.r*.7+q.r*.3),mo*.94);ao=mix(ao,.75+.25*q2.g,mo);N=normalize(N+vec3(q2.g-.5,q2.b-.5,q2.r-.5)*.5*mo);soft=.4*mo+.1;}}`
    : ''
}}
else if(kind>6.5){alb*=.8+.4*nz(vL.xz*.9+vL.y).r;soft=.6;}
else if(kind<2.5){vec4 b=nz(vL.xy*.7+vL.z*.6),b2=nz(vec2(vL.x*3.+vL.z*3.,vL.y*3.));alb*=.84+.32*b.r;alb+=vec3(.30,.28,.2)*smoothstep(.13,.03,b2.b)*.45*smoothstep(9.,2.,length(cameraPosition-vW));gloss=.16;soft=.25;through=.06;}
else{through=.85;soft=.6;alb*=.92+.16*nz(vW.xz*.4).r;}
if(uScan>.5){alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.05,1.,.95),.55);if(cardy)alpha*=.4;else alpha=.5;}`,
  });
}
const plantDepth = new THREE.MeshDepthMaterial({
  depthPacking: THREE.RGBADepthPacking,
  map: atlas,
  alphaTest: 0.55,
  side: THREE.DoubleSide,
});
// The dark heart of a crown casts no shadow, so light comes down through the leaves in patches
plantDepth.onBeforeCompile = (sh) => {
  sh.vertexShader =
    'attribute vec3 aK;varying float vHeart;\n' +
    sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeart=aK.x;');
  sh.fragmentShader =
    'varying float vHeart;\n' +
    sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(vHeart>6.5)discard;');
};

/* Draws every plant with instancing. Each species comes in three shapes, and each plant has its own spot, size, lean and tint.
   A few species are refreshed per frame, and sizes ease in, so growth looks alive. */
const SHAPES = 3,
  CARD = 256; // pixels across the picture of a far plant
class Plants {
  constructor(scene) {
    this.next = 0;
    this.shown = [0, 1, 2].map(() => new Float32Array(N));
    this.was = [0, 1, 2].map(() => new Uint8Array(N));
    this.born = new Map();
    this.kinds = SPECIES.map((s, k) => {
      const F = FLORA[s.id],
        mat = plantMaterial(F, s.layer === 2),
        thin = farPlantMaterial(F, s.layer === 2),
        l = s.layer;
      const model = (q, far, v) => {
        const g = new PlantGeo(rng(k * 97 + 5 + v * 1009), q, v ? rng(k * 131 + v * 7) : null);
        F.make(g);
        g.warp(s.id === 'saguaro' || s.id === 'joshua' ? 0.05 : 0.08);
        const m = new THREE.InstancedMesh(g.done(), far ? thin : mat, far === 2 ? N : far ? 1500 : [900, 600, 300][l]);
        m.setColorAt(0, col('#fff'));
        m.customDepthMaterial = plantDepth;
        m.count = 0;
        m.visible = false;
        m.frustumCulled = false;
        m.receiveShadow = true;
        m.castShadow = l > 0 && far < 2;
        scene.add(m);
        return m;
      };
      // Up close, middle and far for the first shape, then up close and middle for the others
      const lod = [model(1, 0, 0), model(0.3, 1, 0), model(0.1, 2, 0)];
      for (let v = 1; v < SHAPES; v++) lod.push(model(1, 0, v), model(0.3, 1, v));
      // And last, the picture. Its size and texture come from takePictures.
      const card = new THREE.InstancedMesh(new THREE.BufferGeometry(), cardMaterial(F, l), N);
      card.setColorAt(0, col('#fff'));
      card.count = 0;
      card.visible = card.frustumCulled = false;
      scene.add(card);
      lod.push(card);
      return { s, k, lod };
    });
  }
  // One picture of each species, from the side and a little above, holding its plain colours without any light
  takePictures(gl) {
    const mat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        uniforms: { uAtlas: { value: atlas }, uTree: { value: 0 }, uTop: { value: 1 } }, // a tree's crown shades its own trunk
        vertexShader:
          'attribute vec3 aK;varying vec3 vK,vC;varying vec2 vUv;uniform float uTree,uTop;void main(){vK=aK;vC=color;if(aK.x>.5&&aK.x<1.5)vC*=mix(.9,.55,uTree);if(aK.x>6.5)vC*=.8;vC*=mix(1.,.62+.38*smoothstep(uTop*.35,uTop*.85,position.y),uTree);vC*=.52+.56*(dot(normalize(normal),vec3(.30,.84,.45))*.5+.5);vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 vK,vC;varying vec2 vUv;uniform sampler2D uAtlas;void main(){vec3 c=vC;if(vK.x<.5||(vK.x>2.5&&vK.x<3.5)){vec4 t=texture2D(uAtlas,vUv);float px=length(fwidth(vUv))*512.;if(t.a*(1.+clamp(px-1.,0.,4.)*.22)<.45)discard;c*=t.rgb*t.rgb*1.18;}gl_FragColor=vec4(sqrt(c*(.7+.3*vK.z)),1.);}',
      }),
      stage = new THREE.Scene(),
      model = new THREE.Mesh(undefined, mat),
      up = 0.14, // how far above the side view, in radians
      was = gl.getClearColor(new THREE.Color()),
      wasA = gl.getClearAlpha();
    model.frustumCulled = false;
    stage.add(model);
    gl.setClearColor(0, 0);
    for (const { s, lod } of this.kinds) {
      model.geometry = lod[0].geometry;
      model.geometry.computeBoundingBox();
      const b = model.geometry.boundingBox,
        R = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 1.04,
        lo = Math.max(b.min.y, -0.1) * Math.cos(up) - R * Math.sin(up),
        hi = b.max.y * Math.cos(up) + R * Math.sin(up),
        cam = new THREE.OrthographicCamera(-R, R, hi, lo, 0.1, 200),
        pic = new THREE.WebGLRenderTarget(CARD, CARD, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      cam.position.set(0, Math.sin(up) * 100, Math.cos(up) * 100);
      cam.lookAt(0, 0, 0);
      mat.uniforms.uTree.value = +(s.layer === 2 && !s.id.match(/saguaro|joshua/));
      mat.uniforms.uTop.value = b.max.y;
      gl.setRenderTarget(pic);
      gl.clear();
      gl.render(stage, cam);
      const card = lod[lod.length - 1],
        g = card.geometry,
        put = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
      put('position', [-R, lo, 0, R, lo, 0, R, hi, 0, -R, hi, 0], 3);
      put('normal', [R, 0, 0, R, 0, 0, R, 0, 0, R, 0, 0], 3); // the plant's reach, so the card can stand at its near side
      put('uv', [0, 0, 1, 0, 1, 1, 0, 1], 2);
      g.setIndex([0, 1, 2, 0, 2, 3]);
      card.material.uniforms.uPic.value = pic.texture;
    }
    gl.setRenderTarget(null);
    gl.setClearColor(was, wasA);
    mat.dispose();
  }
  // A plant just sown. It comes up softly once its seed has landed.
  sow(l, i, wait) {
    this.born.set(l * N + i, performance.now() + wait * 1000);
    this.shown[l][i] = 0.05;
  }
  // Three shapes of each plant by distance, listed nearest first so what they hide is never painted. Then pictures for all the rest.
  refresh(k, world, ground, eye, q) {
    const { s, lod } = this.kinds[k],
      l = s.layer,
      sp = world.sp[l],
      size = world.size[l],
      hp = world.hp[l],
      show = this.shown[l],
      was = this.was[l],
      cx = toTX(eye.x),
      cy = toTY(eye.z),
      near = (q.near[l] / T) ** 2,
      mid = (q.mid[l] / T) ** 2,
      far = (q.far[l] / T) ** 2,
      n = lod.map(() => 0),
      M = lod.map((m) => m.instanceMatrix.array),
      K = lod.map((m) => m.instanceColor.array),
      L = (this.list ||= []),
      P = (this.rest ||= []),
      CARDS = lod.length - 1,
      now = performance.now(),
      tilt = [0.22, 0.2, 0.1][l] * (s.id === 'saguaro' ? 0.4 : 1),
      range = [0.5, 0.46, 0.34][l],
      V = this.view,
      keep = ([7, 12, 26][l] / T) ** 2;
    let c0 = 0,
      c1 = 0; // out of sight, and too far off to throw a shadow into view: not drawn
    for (let i = 0; i < N; i++) {
      if (sp[i] !== k + 1) {
        if (!sp[i]) show[i] = was[i] = 0;
        continue;
      }
      if (was[i] !== k + 1) {
        was[i] = k + 1;
        if (!this.born.has(l * N + i)) show[i] = 0;
      }
      show[i] += (size[i] - show[i]) * 0.3;
      const d = (world.px(l, i) - cx) ** 2 + (world.py(l, i) - cy) ** 2;
      if (V && d > keep) {
        const a = toX(world.px(l, i)) - eye.x,
          b = toZ(world.py(l, i)) - eye.z;
        if (a * V.x + b * V.z < V.c * Math.sqrt(a * a + b * b)) continue;
      }
      if (d < far) L[c0++] = Math.round(d * 8) * N + i;
      else P[c1++] = Math.round(d * 8) * N + i;
    }
    L.length = c0;
    L.sort((a, b) => a - b);
    for (let j = 0; j < c1; j++) L.push(P[j]); // these need no order
    for (const e0 of L) {
      const i = e0 % N,
        d = (e0 - i) / N / 8,
        x = world.px(l, i),
        y = world.py(l, i),
        X = toX(x),
        Z = toZ(y);
      if (l && X * X + Z * Z < 5.8) continue; // nothing tall comes up through the lander
      const id = (hash(i + l * N, (world.sx[l][i] + 128) * 256 + world.sy[l][i] + 128) * 1e9) | 0,
        v = (hash(id, 1) * SHAPES) | 0;
      let o = d < near ? (v ? 1 + v * 2 : 0) : d < mid ? (v ? 2 + v * 2 : 1) : d < far ? 2 : CARDS;
      if (n[o] >= lod[o].instanceMatrix.count) o = 2;
      let up = smooth(0, 0.045, show[i]);
      if (this.born.size) {
        const t0 = this.born.get(l * N + i);
        if (t0 !== undefined) {
          const t = clamp((now - t0) / 1500);
          up = t * t * (3 - 2 * t);
          if (t >= 1) this.born.delete(l * N + i);
        }
      }
      const j = n[o]++,
        a = hash(id, 2) * 6.2832,
        z = up * (0.08 + 0.92 * Math.pow(show[i], 0.72)) * (1 - range / 2 + hash(id, 3) * range),
        wide = 1 + (hash(id, 4) - 0.5) * 0.26,
        tall = z * (0.88 + hash(id, 5) * 0.26),
        c = Math.cos(a) * z,
        e = Math.sin(a) * z,
        m = M[o],
        p = j * 16;
      m[p] = c * wide;
      m[p + 1] = 0;
      m[p + 2] = -e * wide;
      m[p + 3] = 0;
      m[p + 4] = (hash(id, 6) - 0.5) * tilt * tall;
      m[p + 5] = tall;
      m[p + 6] = (hash(id, 7) - 0.5) * tilt * tall;
      m[p + 7] = 0;
      m[p + 8] = e / wide;
      m[p + 9] = 0;
      m[p + 10] = c / wide;
      m[p + 11] = 0;
      m[p + 12] = X;
      m[p + 13] = ground.height(x, y) - 0.02;
      m[p + 14] = Z;
      m[p + 15] = 1;
      const sick = 1 - Math.min(1, hp[i] * 1.8),
        b = 0.84 + hash(id, 8) * 0.3,
        w = (hash(id, 9) - 0.5) * 0.16;
      K[o][j * 3] = b * (1 + w + sick * 0.25);
      K[o][j * 3 + 1] = b * (1 - sick * 0.22);
      K[o][j * 3 + 2] = b * (1 - w - sick * 0.5);
    }
    lod.forEach((m, o) => {
      m.count = n[o];
      m.visible = n[o] > 0;
      if (!n[o]) return;
      for (const [b, w] of [
        [m.instanceMatrix, 16],
        [m.instanceColor, 3],
      ]) {
        b.clearUpdateRanges();
        b.addUpdateRange(0, n[o] * w);
        b.needsUpdate = true;
      }
    });
  }
  step(world, ground, eye, q, n = 2) {
    for (let i = 0; i < n; i++) {
      this.refresh(this.next, world, ground, eye, q);
      this.next = (this.next + 1) % SPECIES.length;
    }
    if (this.born.size) {
      const due = new Set();
      for (const key of this.born.keys()) {
        const k = world.sp[(key / N) | 0][key % N];
        if (k) due.add(k - 1);
        else this.born.delete(key);
      }
      for (const k of due) this.refresh(k, world, ground, eye, q);
    }
  }
  all(world, ground, eye, q) {
    for (let k = 0; k < SPECIES.length; k++) this.refresh(k, world, ground, eye, q);
  }
  settle(world) {
    this.born.clear();
    for (let l = 0; l < 3; l++) {
      this.shown[l].set(world.size[l]);
      this.was[l].set(world.sp[l]);
    }
  }
}
