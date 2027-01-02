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
  constructor(r, q, shape = null, v = 0) {
    super(r);
    this.q = q;
    this.shape = shape;
    this.form = v;
    this.boles = [];
  }
  // form is which of its kind this is, and shape the dice for it. Both are the same at every distance, so a plant keeps its form as you
  // walk up to it. Anything about the build of a plant comes from `of` and `dice`; `r` and `rand` are for small untidiness.
  of(...forms) {
    return forms[this.form % forms.length];
  }
  // Fewer of something, past the first few metres
  less(n) {
    return this.q < 1 ? n * 0.6 : n;
  }
  dice(a, b) {
    return a + this.shape() * (b - a);
  }
  // q: 1 up close, about .3 far away
  many(n) {
    return Math.max(1, Math.round(n * this.q));
  }
  get grow() {
    return Math.min(3, Math.pow(1 / this.q, 0.5));
  } // fewer cards are bigger
  // Past the first few metres, fruit and pods are only a few pixels wide
  ball(x, y, z, rx, ry, rz, colour, o = {}) {
    const most = this.q === 1 ? 99 : Math.max(rx, ry, rz) < 0.2 ? 5 : this.q < 0.2 ? 6 : 9;
    super.ball(x, y, z, rx, ry, rz, colour, { ...o, seg: Math.min(o.seg || 12, most) });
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
  dots(x, y, z, rx, ry, rz, n, size, cell, cols, { flat = -0.35, kind = 3, pick = 0 } = {}) {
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
        s = size * this.rand(0.75, 1.25) * Math.sqrt(this.grow),
        at = [x + d.x * rx * 0.97, y + d.y * ry * 0.97, z + d.z * rz * 0.97],
        one = () =>
          this.card(
            ...at,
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
      if ((i * 0.618) % 1 < pick) this.crop(...at, one);
      else one();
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
    return P;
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
    const bent = (p, i) => {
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
    };
    for (let i = 0; i < p.length; i += 3) bent(p, i);
    for (const b of this.boles) for (const q of b) bent(q, 0);
  }
  /* A tree, built differently for every form: stems, limbs and forks each vary in number, height, reach and thickness.
     limbs is how many main limbs there are, each ending in a mass of leaves. wide, top and low say how far out and how high they reach,
     blob how big the masses are. fork is the chance that a limb splits, and snags how many bare branches are left. n is leaves per mass. */
  canopy({
    bark,
    h,
    r,
    stems = 1,
    splay = 0.4,
    limbs,
    fork = 0.4,
    snags = 0,
    wide,
    top,
    low,
    blob,
    flat = 0.76,
    lean = 0.12,
    flare = 0.7,
    n,
    size,
    cell,
    cols,
    bloom,
    fruit,
    o = {},
  }) {
    const turn = this.dice(0, 6.28),
      la = this.dice(0, 6.28),
      by = lean * h * this.dice(0.3, 1.3),
      mid = [Math.cos(la) * by, Math.sin(la) * by],
      shade = typeof bark === 'function' ? bark : () => bark,
      hubs = [];
    for (let s = 0; s < stems; s++) {
      const a = turn + (s / stems) * 6.283 + this.dice(-0.4, 0.4),
        out = stems > 1 ? splay * h * this.dice(0.65, 1.35) : 0,
        foot = stems > 1 ? r * this.dice(0.7, 1.5) : 0,
        thick = (stems > 1 ? 0.82 : 1) * this.dice(0.78, 1.15),
        e = [
          mid[0] + Math.cos(a) * out,
          h * (stems > 1 ? this.dice(0.72, 1.22) : this.dice(0.92, 1.1)),
          mid[1] + Math.sin(a) * out,
        ];
      const bole = this.limb([Math.cos(a) * foot, -0.12, Math.sin(a) * foot], e, r * thick, r * 0.58 * thick, bark, {
        seg: 11,
        n: 6,
        flare,
        wob: 0.055,
      });
      const up = bole.map((q) => [...q]);
      this.boles.push(up); // what a climber goes up
      hubs.push([...e, thick, Math.cos(a) * foot, Math.sin(a) * foot, up]);
      this.ball(e[0], e[1], e[2], r * 0.6 * thick, r * 0.62 * thick, r * 0.6 * thick, shade(1), { kind: 1, seg: 8, ao: 0.8 });
    }
    const late = (t) => shade(0.75 + t * 0.25),
      wood = { n: 3, wob: 0.13, ao: [1, 1] };
    n /= 1 + fork * 0.45 + 0.08; // limbs that split share out the same leaves
    const mass = (x, y, z, R, main = true) => {
      this.crown(x, y, z, R, R * flat, R, n * (R / blob) ** 2, size, cell, cols, {
        core: 0.5,
        ...o,
        ...(main ? {} : { core: 0 }),
      });
      if (bloom)
        this.dots(x, y, z, R * 1.04, R * flat * 1.04, R * 1.04, bloom.n * (R / blob) ** 2, bloom.size, bloom.cell, bloom.cols, {
          pick: bloom.pick,
        });
      // Fruit hangs round the sides and underneath
      if (fruit && this.q === 1)
        for (let i = this.many(fruit.n * (R / blob) ** 2); i > 0; i--) {
          const a = this.r() * 6.28,
            up = this.rand(-0.75, 0.35),
            k = R * Math.sqrt(1 - up * up) * 1.02,
            s = fruit.r * this.rand(0.85, 1.15),
            long = fruit.long || 0.94, // pods hang down
            at = [x + Math.cos(a) * k, y + R * flat * up, z + Math.sin(a) * k];
          this.crop(...at, () =>
            this.ball(at[0], at[1] - (long > 1 ? s * long : 0), at[2], s, s * long, s, fruit.cols[i % fruit.cols.length], {
              kind: 2,
              seg: fruit.seg || 6,
              sway: 0.4,
              ao: 1,
            }),
          );
        }
    };
    for (let i = 0; i < limbs; i++) {
      const u = i ? Math.sqrt((i + 0.4) / limbs) : 0.1,
        a = turn + i * 2.39996 + this.dice(-0.6, 0.6),
        d = wide * u * this.dice(0.72, 1.14),
        R = blob * this.dice(0.7, 1.26),
        x = mid[0] + Math.cos(a) * d,
        z = mid[1] + Math.sin(a) * d,
        y = mix(top, low, u ** 1.5) + this.dice(-0.14, 0.14) * (top - low),
        hub = hubs.reduce((a, b) => (Math.hypot(a[0] - x, a[2] - z) < Math.hypot(b[0] - x, b[2] - z) ? a : b)),
        // Limbs leave the trunk at different heights, the widest lowest
        t = i ? this.dice(1 - 0.3 * u, 1) : 1,
        from = [mix(hub[4], hub[0], t), hub[1] * t - r * 0.2, mix(hub[5], hub[2], t)],
        thick = r * 0.54 * hub[3] * this.dice(0.7, 1.2),
        k = this.dice(0.42, 0.62),
        elbow = [
          mix(from[0], x, k) + this.dice(-0.12, 0.12) * d,
          mix(from[1], y, k + this.dice(-0.1, 0.16)),
          mix(from[2], z, k) + this.dice(-0.12, 0.12) * d,
        ];
      const tip = [x, y - R * flat * 0.1, z];
      if (this.q === 1) {
        this.limb(from, elbow, thick, thick * 0.62, late, { ...wood, seg: 6, n: 2 });
        this.limb(elbow, tip, thick * 0.62, thick * 0.22, late, { ...wood, seg: 5, n: 2 });
      } else this.limb(from, tip, thick, thick * 0.22, late, { ...wood, seg: 7 });
      // Where the trunk ends, a climber goes on up the steepest limb
      const way = this.q === 1 ? elbow : from.map((v, n) => mix(v, tip[n], 0.5)),
        slant = Math.hypot(way[0] - hub[0], way[2] - hub[2]) / Math.max(0.01, way[1] - hub[1]);
      if (t > 0.92 && slant < (hub[6].slant ?? 1.1))
        Object.assign(hub[6], {
          slant,
          on: [[...way, thick * 0.62], from.map((_, n) => mix(way[n], tip[n], 0.6)).concat(thick * 0.4)],
        });
      mass(x, y, z, R);
      const splits = this.dice(0, 1) < fork,
        b = a + this.dice(0.5, 0.95) * (this.dice(-1, 1) < 0 ? -1 : 1),
        far = d * this.dice(0.75, 1.1) + R * 0.5,
        rise = this.dice(-0.45, 0.3) * R,
        small = R * this.dice(0.5, 0.72);
      if (splits) {
        const p = [mid[0] + Math.cos(b) * far, y + rise, mid[1] + Math.sin(b) * far];
        if (this.q === 1) this.limb(elbow, p, thick * 0.5, thick * 0.16, late, { ...wood, seg: 5, n: 2 });
        mass(...p, small, false);
      }
    }
    for (const b of this.boles) if (b.on) b.push(...b.on);
    for (let i = 0; i < snags; i++) {
      const a = turn + 1.1 + i * 2.2 + this.dice(-0.5, 0.5),
        hub = hubs[i % hubs.length],
        t = this.dice(0.6, 0.95),
        L = wide * this.dice(0.45, 0.8),
        up = this.dice(0.15, 0.6);
      if (this.q < 0.2) continue;
      this.limb(
        [mix(hub[4], hub[0], t), hub[1] * t, mix(hub[5], hub[2], t)],
        [hub[0] + Math.cos(a) * L, hub[1] * t + L * up, hub[2] + Math.sin(a) * L],
        r * 0.26,
        r * 0.05,
        late,
        { ...wood, seg: 5, wob: 0.2 },
      );
    }
  }
}
const ring = (n, f) => {
  for (let i = 0; i < n; i++) f(i * 2.39996, Math.sqrt((i + 0.5) / n), i);
};

/* bend: how far it leans in the wind. fall: how much it colours in autumn. scarlet: it turns red, not gold. fine: how big its pillows of snow are. drop: how many of its leaves it loses where there is a winter. */
const FLORA = {
  crust: {
    bend: 0,
    make(g) {
      const c = C('#5b4b55', '#7f7f6c', '#8f7b5b', '#6b6f63', '#9b9a78'),
        wide = g.of(0.85, 0.6, 1, 0.75, 0.95, 0.5),
        ax = g.of(1, 1.25, 0.8, 1.15, 0.7, 1),
        from = g.of(0, 2, 1, 3, 4, 2);
      ring(g.many(g.of(15, 9, 19, 12, 16, 7)), (a, d, i) => {
        const s = g.rand(0.42, 0.8) * Math.sqrt(g.grow);
        g.card(
          Math.cos(a) * d * wide * ax,
          0.025 + (i % 4) * 0.009,
          (Math.sin(a) * d * wide) / ax,
          V3(g.rand(-0.08, 0.08), 1, g.rand(-0.08, 0.08)).normalize(),
          g.r() * 6.28,
          s,
          s,
          CELLS.lichen,
          c[(i + from) % 5],
          V3(0, 1, 0),
          { kind: 3, sway: 0, ao: 0.9 },
        );
      });
      ring(g.many(g.of(9, 5, 13, 16, 7, 4)), (a, d, i) =>
        g.ball(
          Math.cos(a) * d * wide * 0.85 * ax,
          0.01,
          (Math.sin(a) * d * wide * 0.85) / ax,
          g.rand(0.06, 0.15),
          g.rand(0.03, 0.08),
          g.rand(0.06, 0.15),
          c[(i + from) % 5],
          { seg: 7, rough: 0.2, ao: 0.6 },
        ),
      );
    },
  },
  wheat: {
    bend: 0.5,
    make(g) {
      const tufts = g.of(9, 5, 12, 7, 10, 4),
        wide = g.of(0.75, 0.5, 0.85, 0.8, 0.6, 0.42),
        tall = g.of(1, 1.3, 0.8, 1.1, 0.9, 1.45),
        ripe = g.of(4, 5, 2, 6, 3, 7);
      ring(tufts, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          h = tall * g.dice(0.7, 1.25);
        g.tuft(x, z, g.less(10), 0.3 * h, 0.2, 0.012, C('#77833f', '#8f8f4b'), C('#d3bf7a', '#c1b768'));
        for (let k = 0; k < g.many(g.less(ripe)); k++) {
          const at = [x + g.rand(-0.08, 0.08), 0.16 * h, z + g.rand(-0.08, 0.08)];
          g.crop(...at, () =>
            g.stand(...at, g.r() * 6.28, g.rand(0.24, 0.34) * h, 0.07, 0.12, CELLS.plume, C('#f3e3b4', '#e8cf95')[k % 2], {
              kind: 3,
              droop: 0.3,
            }),
          );
        }
      });
    },
  },
  saltbush: {
    bend: 0.1,
    make(g) {
      const c = C('#56675a', '#8b9b80', '#cfd3b2'),
        mounds = g.of(4, 2, 6, 3, 5, 7),
        wide = g.of(0.5, 0.3, 0.72, 0.6, 0.42, 0.85),
        tall = g.of(0.72, 1, 0.6, 0.55, 1.05, 0.7),
        turn = g.dice(0, 6.28);
      for (let i = 0; i < mounds + 2; i++) {
        const a = turn + i * 2.4 + g.dice(-0.4, 0.4),
          d = wide * g.dice(0.5, 1.2),
          up = tall * g.dice(0.6, 1);
        if (g.q < 1 && i > 2) continue; // rolled all the same, so the form stays as it is
        g.limb([0, 0, 0], [Math.cos(a) * d, up, Math.sin(a) * d], 0.035, 0.014, col('#8a7562'), {
          seg: 5,
          n: 3,
        });
      }
      for (let i = 0; i < mounds; i++) {
        const a = turn + i * 2.4 + g.dice(-0.5, 0.5),
          u = i ? Math.sqrt(i / mounds) : 0.1,
          r = g.dice(0.36, 0.6) * (i ? 1 : 1.12),
          x = Math.cos(a) * u * wide * 1.15,
          z = Math.sin(a) * u * wide * 1.15,
          y = tall * (1.02 - u * 0.42) * g.dice(0.88, 1.1);
        g.crown(x, y, z, r, r * g.dice(0.7, 0.95), r, g.q < 1 ? 105 * r * r : 120 * r * r, 0.4, CELLS.small, c, { flat: -0.6 });
        if (g.form % 3 !== 1)
          g.dots(x, y, z, r * 1.02, r * 0.85, r * 1.02, 22 * r, 0.22, CELLS.puff, C('#e9d9a0', '#dfc98c'), { pick: 0.6 });
      }
    },
  },
  galleta: {
    bend: 0.42,
    make(g) {
      const clumps = g.of(5, 3, 7, 4, 6, 2),
        wide = g.of(0.7, 0.45, 0.85, 0.75, 0.6, 0.35);
      ring(clumps, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          h = g.dice(0.62, 1.3),
          s = g.dice(0.7, 1.2),
          ears = g.dice(1, 9);
        g.tuft(x, z, g.less(34) * s, 0.62 * h, 0.5 * s, 0.014, C('#5c7449', '#6e8350'), C('#b9b878', '#d8c98b', '#a3b06e'));
        for (let k = 0; k < g.many(g.less(ears)); k++)
          g.stand(x, 0.3 * h, z, g.r() * 6.28, 0.5 * h, 0.09, 0.25, CELLS.plume, col('#eadfb2'), { kind: 3, droop: 0.45 });
      });
    },
  },
  lupine: {
    bend: 0.3,
    make(g) {
      const stalks = g.of(9, 5, 13, 7, 11, 4),
        wide = g.of(0.72, 0.45, 0.85, 0.78, 0.55, 0.4),
        tall = g.of(1, 1.3, 0.8, 1.1, 0.9, 1.45),
        hue = g.of(
          C('#8377ea', '#a192f7', '#6d68dc'),
          C('#7a6ee6', '#8f83f0', '#6a62d8'),
          C('#9a86f2', '#b7a3fa', '#8377ea'),
          C('#6f7bea', '#8f9cf7', '#5f69dc'),
          C('#a07fe6', '#c0a2f5', '#8c6ddc'),
          C('#8377ea', '#cfc6ff', '#a192f7'),
        );
      ring(stalks, (a, d, i) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          leaves = g.dice(3, 7),
          h = tall * g.dice(0.32, 0.72),
          blooms = g.dice(0, 1) > 0.14;
        for (let k = 0; k < g.many(g.less(leaves)); k++) {
          const b = k * 1.26 + a;
          g.card(
            x + Math.cos(b) * 0.13,
            0.13 + g.r() * 0.16 * tall,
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
        if (blooms) g.cross(x, 0.16, z, h, 0.16 + h * 0.13, CELLS.spike, hue[i % 3], { kind: 3 });
      });
    },
  },
  brittle: {
    bend: 0.12,
    make(g) {
      const c = C('#6d8078', '#a0b3a3', '#dfe6cf'),
        mounds = g.of(1, 2, 3, 1, 2, 4),
        R = g.of(0.82, 0.62, 0.55, 0.68, 0.7, 0.5),
        tall = g.of(1, 0.9, 0.85, 1.3, 1.1, 0.9),
        flowers = g.of(26, 12, 38, 8, 22, 32),
        turn = g.dice(0, 6.28);
      for (let i = 0; i < mounds; i++) {
        const a = turn + i * 2.4 + g.dice(-0.4, 0.4),
          d = mounds > 1 ? R * g.dice(0.55, 0.95) : 0,
          r = R * g.dice(0.8, 1.15),
          X = Math.cos(a) * d,
          Z = Math.sin(a) * d,
          Y = 0.34 * tall * g.dice(0.85, 1.15);
        g.crown(X, Y, Z, r, r * 0.56 * tall, r, g.less(74) * r * r * (g.q < 1 ? 1.2 : 1), 0.38, CELLS.small, c, { flat: -0.2 });
        ring(g.many(g.less(flowers) / mounds), (b, e, j) => {
          const x = Math.cos(b) * e * r * 1.15,
            z = Math.sin(b) * e * r * 1.15,
            y = Y + r * 0.56 * tall + 0.18 - e * 0.32 + g.r() * 0.14;
          g.tube(
            [
              [X + x * 0.7, Y + 0.1, Z + z * 0.7, 0.008],
              [X + x, y, Z + z, 0.006],
            ],
            4,
            col('#8c9a5c'),
            { kind: 1 },
          );
          const f = V3(x * 0.6, 1, z * 0.6).normalize(),
            s = g.rand(0.13, 0.19) * Math.sqrt(g.grow);
          g.card(X + x, y, Z + z, f, g.r() * 6, s, s, CELLS.daisy, C('#ffd23e', '#ffe06a')[j % 2], f, { kind: 3 });
        });
      }
    },
  },
  agave: {
    bend: 0,
    make(g) {
      const c = g.of(
          C('#3f6a6a', '#6b9a92', '#a8cbb6'),
          C('#46705f', '#7aa386', '#b9d0a4'),
          C('#3d6271', '#6a93a0', '#a9c8cd'),
          C('#4a7064', '#7fa58f', '#c3d3a8'),
          C('#3f6a6a', '#6b9a92', '#a8cbb6'),
          C('#53705a', '#8ba680', '#cfd6a2'),
        ),
        rosette = (X, Z, n, k, slim) => {
          if (g.q < 1) n = Math.max(5, Math.round(n * 0.3));
          for (let i = 0; i < n; i++) {
            const u = i / n;
            g.lance(
              X,
              (0.04 + u * 0.1) * k,
              Z,
              i * 2.39996 + X * 5,
              mix(0.92, 0.5, u) * k * g.rand(0.9, 1.08),
              mix(0.21, 0.13, u) * k * slim,
              mix(0.12, 1.36, Math.pow(u, 0.8)),
              mix(0.42, 0.06, u),
              c,
              { spine: col('#4a2f2a') },
            );
          }
        };
      rosette(0, 0, g.of(38, 22, 40, 28, 32, 20), g.of(1, 0.8, 1.12, 0.85, 1, 1.05), g.of(1, 1.25, 0.8, 1.05, 0.95, 1.3));
      // Young ones around the mother plant
      const pups = g.of(0, 2, 0, 4, 1, 1),
        turn = g.dice(0, 6.28);
      for (let i = 0; i < pups; i++) {
        const a = turn + i * 1.7 + g.dice(-0.3, 0.3),
          d = g.dice(0.72, 0.98),
          k = g.dice(0.36, 0.58);
        if (g.q > 0.2) rosette(Math.cos(a) * d, Math.sin(a) * d, 12, k, 1.1);
      }
      // Some are in flower: one tall stalk, once in a lifetime
      if (g.form === 4) {
        const H1 = 3.3;
        g.limb([0, 0.2, 0], [0.12, H1, 0.05], 0.05, 0.02, col('#8f9a62'), { seg: 7, n: 4, wob: 0.02 });
        for (let i = 0; i < 9; i++) {
          const a = i * 2.39996,
            t = i / 8,
            y = mix(H1 * 0.58, H1, t),
            L = mix(0.46, 0.08, t),
            x = 0.09 + Math.cos(a) * L,
            z = 0.04 + Math.sin(a) * L;
          g.limb([0.12 * (y / H1), y - 0.06, 0.05 * (y / H1)], [x, y + 0.08, z], 0.014, 0.008, col('#8f9a62'), { seg: 4, n: 2 });
          g.dots(x, y + 0.13, z, 0.13, 0.08, 0.13, 7, 0.19, CELLS.puff, C('#f6d45c', '#ffe88f'));
        }
      }
    },
  },
  ocotillo: {
    bend: 0.06,
    make(g) {
      const n = g.of(13, 7, 18, 10, 15, 5),
        open = g.of(1, 0.7, 1.15, 1.4, 0.6, 1),
        tall = g.of(1, 1.12, 0.85, 0.9, 1.15, 0.78),
        leafy = g.of(26, 30, 22, 8, 26, 30);
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996 + g.dice(-0.35, 0.35),
          s = g.dice(0.45, 1.3) * open,
          h = g.dice(2.3, 3.9) * tall,
          x = Math.cos(a) * s,
          z = Math.sin(a) * s,
          flowers = g.dice(0, 1) < 0.78;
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
        for (let j = 0; j < g.many(g.less(leafy)); j++) {
          const t = 0.1 + (j / g.many(g.less(leafy))) * 0.86,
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
        // You take the flowers you can reach, and leave a few for later
        const flame = () =>
          g.cross(x, h - 0.06, z, g.rand(0.3, 0.5), 0.15, CELLS.spike, C('#ff5436', '#ff7a4e')[i % 2], { kind: 3, start: 0.92 });
        if (flowers && i % 4) g.crop(x, h, z, flame);
        else if (flowers) flame();
      }
    },
  },
  cattail: {
    bend: 0.16,
    make(g) {
      const clumps = g.of(6, 3, 8, 4, 7, 5),
        wide = g.of(0.7, 0.42, 0.85, 0.75, 0.55, 0.8);
      ring(clumps, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          tall = g.dice(1, 1.7),
          heads = Math.floor(g.dice(0, 5.4));
        g.tuft(x, z, g.less(g.dice(12, 21)), 1.95 * tall, 0.46, 0.036, C('#3f7a48', '#4f8b4d'), C('#92c06a', '#aace78'), {
          droop: 0.3,
          ao: 0.3,
        });
        for (let k = 0; k < (heads && g.many(g.less(heads))); k++) {
          const px = x + g.rand(-0.14, 0.14),
            pz = z + g.rand(-0.14, 0.14),
            h = g.rand(1.6, 2.3) * tall,
            fat = g.rand(0.75, 1.15),
            stem = (list, seg, c) =>
              g.tube(
                list.map(([dx, y, r]) => [px + dx, y, pz, r]),
                seg,
                col(c),
                { kind: 1, sway: 0.3 },
              );
          stem(
            [
              [0, 0, 0.012],
              [0.02, h, 0.009],
            ],
            5,
            '#8aa85a',
          );
          stem(
            [
              [0.02, h - 0.32, 0.02],
              [0.02, h - 0.29, 0.04 * fat],
              [0.02, h - 0.06, 0.04 * fat],
              [0.02, h - 0.02, 0.018],
            ],
            g.q < 1 ? 5 : 10,
            '#6f4a30',
          );
          stem(
            [
              [0.02, h - 0.02, 0.01],
              [0.022, h + 0.16, 0.004],
            ],
            4,
            '#cdb277',
          );
        }
      });
    },
  },
  paloverde: {
    bend: 0.05,
    make(g) {
      g.canopy({
        bark: (t) => tint(col('#6f8a3a'), col('#97ab4d'), t),
        h: g.of(1.25, 1.7, 1, 1.15, 1.9, 0.9),
        r: g.of(0.15, 0.17, 0.14, 0.13, 0.19, 0.12),
        stems: g.of(4, 2, 3, 5, 1, 3),
        splay: g.of(0.42, 0.3, 0.6, 0.5, 0, 0.45),
        flare: 0.3,
        limbs: g.of(6, 4, 7, 8, 5, 3),
        fork: g.of(0.3, 0.7, 0.25, 0.2, 0.6, 0.8),
        snags: g.of(0, 1, 1, 0, 1, 2),
        wide: g.of(1.6, 1.15, 2.1, 1.8, 1.4, 1.15),
        top: g.of(3.65, 4.2, 3.3, 3.7, 4.6, 3.1),
        low: g.of(2.85, 3, 2.6, 2.7, 3.2, 2.5),
        blob: g.of(1.2, 1.15, 1.1, 1.05, 1.2, 1.05),
        n: 32,
        size: 0.95,
        cell: CELLS.feather,
        cols: C('#4a7038', '#7fa04c', '#c2cf7c'),
        fruit: { n: 6, r: 0.022, long: 4.6, seg: 5, cols: C('#9aa656', '#b9a766', '#87984a') },
        bloom: { n: g.of(13, 18, 9, 14, 6, 16), size: 0.34, cell: CELLS.puff, cols: C('#ffd74f', '#ffe685', '#f6c33a') },
        o: { core: 0.4 },
      });
    },
  },
  mesquite: {
    bend: 0.05,
    make(g) {
      g.canopy({
        bark: (t) => tint(col('#3f2f2a'), col('#5e473b'), t),
        h: g.of(1.35, 1.8, 1.5, 1, 0.8, 1.3),
        r: g.of(0.2, 0.27, 0.21, 0.18, 0.16, 0.17),
        stems: g.of(3, 1, 2, 4, 5, 2),
        splay: g.of(0.5, 0, 0.42, 0.75, 0.9, 0.35),
        limbs: g.of(6, 8, 5, 9, 7, 4),
        fork: g.of(0.35, 0.3, 0.7, 0.15, 0.3, 0.75),
        snags: g.of(0, 1, 1, 0, 2, 1),
        wide: g.of(1.85, 2.3, 1.4, 2.5, 2, 1.2),
        top: g.of(3.1, 3.7, 3.9, 2.9, 2.8, 3.1),
        low: g.of(2.5, 2.8, 2.7, 2.4, 2.3, 2.5),
        blob: g.of(1.3, 1.25, 1.2, 1.2, 1.1, 1.1),
        flat: 0.66,
        lean: 0.3,
        n: 34,
        size: 0.98,
        cell: CELLS.feather,
        cols: C('#2f4a2b', '#5b7a3c', '#a5b85c'),
        fruit: { n: 7, r: 0.022, long: 5, seg: 5, cols: C('#d8b36a', '#c99a55', '#e0c285') },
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
        },
        crown = (x, y, z, r, n) =>
          ring(g.many(n), (b, d, i) => {
            const f = V3(Math.cos(b) * d, 1, Math.sin(b) * d).normalize();
            g.card(
              x + Math.cos(b) * d * r * 0.9,
              y + r * 0.95 - d * d * 0.11,
              z + Math.sin(b) * d * r * 0.9,
              f,
              g.r() * 6,
              0.16,
              0.16,
              CELLS.daisy,
              col('#fff6e2'),
              f,
              { kind: 3, sway: 0 },
            );
            // Red fruit between the flowers
            if (i % 3 === 0 && g.q > 0.2) {
              const at = [x + Math.cos(b + 1) * d * r * 0.95, y + r * 0.9 - d * d * 0.11, z + Math.sin(b + 1) * d * r * 0.95];
              g.crop(...at, () =>
                g.ball(at[0], at[1] + 0.05, at[2], 0.042, 0.07, 0.042, C('#c8324a', '#a92a44')[((i / 3) % 2) | 0], {
                  seg: 7,
                  ao: 1,
                }),
              );
            }
          });
      // The young ones are a single column. Arms come with age, each at its own height
      const H1 = g.of(4.6, 3.1, 4.2, 5.4, 5, 4.4),
        fat = g.of(1, 0.92, 1.05, 1.12, 0.9, 1),
        arms = g.of(3, 0, 1, 6, 2, 4),
        lx = g.dice(-0.14, 0.14),
        lz = g.dice(-0.14, 0.14),
        turn = g.dice(0, 6.28);
      g.tube(
        dome(
          [0, 0.12, 0.35, 0.63, 0.87, 1].map((t, i) => [
            lx * t * t,
            i ? H1 * t : -0.1,
            lz * t * t,
            [0.27, 0.29, 0.33, 0.34, 0.31, 0.28][i] * fat,
          ]),
          0.28 * fat,
        ),
        seg,
        c,
        o,
      );
      crown(lx, H1, lz, 0.28 * fat, 13);
      for (let n = 0; n < arms; n++) {
        const a = turn + n * 2.39996 + g.dice(-0.35, 0.35),
          y = H1 * g.dice(0.32, 0.58),
          out = g.dice(0.56, 0.86) * fat,
          r = g.dice(0.14, 0.2) * fat,
          h = Math.min(H1 * 1.04 - y - 0.4, g.dice(0.35, 2.1)),
          drop = g.dice(-0.12, 0.1), // some dip before they turn up
          x = Math.cos(a),
          z = Math.sin(a),
          at = (y / H1) ** 2,
          X = lx * at,
          Z = lz * at,
          P = [[X + x * 0.2, y, Z + z * 0.2, r * 0.8]];
        for (let i = 1; i <= 5; i++) {
          const t = (i / 5) * 1.57;
          P.push([
            X + x * (0.2 + (out - 0.2) * Math.sin(t)),
            y + (1 - Math.cos(t)) * 0.34 + drop * Math.sin(t * 2),
            Z + z * (0.2 + (out - 0.2) * Math.sin(t)),
            r * (0.86 + i * 0.03),
          ]);
        }
        P.push([X + x * out, y + 0.34 + h * 0.5, Z + z * out, r * 1.04], [X + x * out, y + 0.34 + h, Z + z * out, r * 0.9]);
        g.tube(dome(P, r), (seg * 0.8) | 0, c, { ...o, ribs: ribs ? 10 : 0 });
        crown(X + x * out, y + 0.34 + h, Z + z * out, r, 7);
      }
    },
  },
  deergrass: {
    bend: 0.4,
    make(g) {
      const s = g.of(1, 0.7, 1.15, 0.85, 0.95, 0.75),
        sides = g.of(1, 0, 2, 3, 1, 2),
        plumes = g.of(26, 10, 34, 20, 4, 40),
        turn = g.dice(0, 6.28);
      g.tuft(0, 0, 112 * s, s * g.dice(0.9, 1.12), 0.95 * s, 0.016, C('#4c6b3c', '#5e7d45'), C('#a7b768', '#c3c47c', '#8fa758'));
      for (let i = 0; i < sides; i++) {
        const a = turn + i * 2.2,
          d = g.dice(0.32, 0.62),
          k = g.dice(0.5, 0.85);
        g.tuft(Math.cos(a) * d, Math.sin(a) * d, 46 * k, 0.95 * k, 0.8 * k, 0.015, C('#4c6b3c'), C('#b6bf72', '#c9c27e'));
      }
      ring(g.many(plumes), (a, d, i) =>
        g.stand(
          Math.cos(a) * 0.08,
          0.35 * s,
          Math.sin(a) * 0.08,
          a,
          g.rand(0.85, 1.28) * s,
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
      g.canopy({
        bark: (t) => tint(col('#6b5348'), col('#8b7161'), t),
        h: g.of(1.5, 2.2, 1.2, 1.7, 1, 1.9),
        r: g.of(0.15, 0.2, 0.14, 0.15, 0.12, 0.17),
        stems: g.of(3, 1, 4, 2, 5, 2),
        splay: g.of(0.34, 0, 0.5, 0.3, 0.55, 0.22),
        limbs: g.of(5, 6, 7, 4, 6, 3),
        fork: g.of(0.3, 0.35, 0.2, 0.7, 0.25, 0.8),
        snags: g.of(0, 0, 1, 1, 0, 1),
        wide: g.of(1.35, 1.6, 1.75, 1, 1.45, 0.9),
        top: g.of(4.3, 5, 4, 4.9, 3.6, 4.6),
        low: g.of(3.3, 3.6, 3.1, 3.5, 2.9, 3.4),
        blob: g.of(1.12, 1.1, 1.05, 1.1, 0.95, 1.15),
        flat: 1,
        lean: 0.22,
        n: 32,
        size: 0.82,
        cell: CELLS.long,
        cols: C('#3f6a42', '#74a058', '#b9cf80'),
        bloom: { n: g.of(12, 7, 14, 4, 16, 10), size: 0.4, cell: CELLS.trumpet, cols: C('#ffb3d0', '#f789b6', '#ffd9e6') },
        o: { hang: true, core: 0.4 },
      });
    },
  },
  cottonwood: {
    bend: 0.045,
    fall: 1,
    make(g) {
      g.canopy({
        bark: (t) => tint(col('#6e5d50'), col('#9c8a78'), t),
        h: g.of(3.6, 4.7, 2.5, 3, 5.2, 2.3),
        r: g.of(0.46, 0.42, 0.4, 0.54, 0.38, 0.36),
        flare: 1,
        stems: g.of(1, 1, 2, 1, 1, 3),
        splay: 0.34,
        limbs: g.of(9, 7, 9, 11, 6, 8),
        fork: g.of(0.25, 0.4, 0.3, 0.2, 0.5, 0.3),
        snags: g.of(0, 1, 0, 2, 1, 1),
        wide: g.of(3, 2.4, 3.3, 3.8, 1.9, 3),
        top: g.of(9.6, 11.2, 9, 8.6, 12, 8.1),
        low: g.of(6.5, 7.2, 5.6, 5.3, 7.4, 5.2),
        blob: g.of(2.15, 2.05, 2, 2, 1.95, 1.95),
        lean: 0.1,
        n: 48,
        size: 1.45,
        cell: CELLS.broad,
        cols: C('#2f5a35', '#649a45', '#c3d873'),
        o: { core: 0.56 },
      });
    },
  },
  fanpalm: {
    bend: 0.018,
    make(g) {
      const wood = (t) => tint(col('#8c6f59'), col('#a98c6c'), t),
        cs = C('#3a7440', '#5c9b4c', '#9bc66a'),
        tops = [g.of(13.4, 11, 15.2, 12.4, 14, 9.6)];
      if (g.form === 3) tops.push(8.8);
      if (g.form === 5) tops.push(7.2, 5.4);
      tops.forEach((top, m) => {
        const way = g.dice(0, 6.28),
          curve = g.dice(0.2, 1) * g.of(0.8, 2.2, 0.6, 1.6, 1.2, 1.5),
          foot = m ? 0.75 : 0,
          at = (t) => [Math.cos(way) * (foot + curve * t * t), Math.sin(way) * (foot + curve * t * t)],
          r = g.of(0.4, 0.34, 0.36, 0.36, 0.46, 0.32) * (m ? 0.85 : 1),
          P = [],
          n = g.q < 1 ? 5 : 10;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          P.push([at(t)[0], t * top - 0.1, at(t)[1], r * (1 - t * 0.35) + (i ? 0 : 0.14)]);
        }
        g.tube(P, g.q < 1 ? 6 : 13, wood, { ao: [0.7, 1] });
        const [cx, cz] = at(1),
          skirt = g.of(3.2, 0.9, 1.6, 2.4, 5, 1.2); // dead leaves hang down the trunk
        ring(g.many(g.less(12 + skirt * 11)), (a, d, i) => {
          const t = 1 - ((1 - d) * skirt) / top;
          g.stand(
            at(t)[0] + Math.cos(a) * 0.28,
            t * top - 0.3,
            at(t)[1] + Math.sin(a) * 0.28,
            a,
            1.7,
            0.7,
            2.75,
            CELLS.fan,
            C('#c2a06b', '#a98755', '#d3b683')[i % 3],
            {
              droop: 0.15,
              seg: 1,
              ao: 0.55,
              sway: 0.15,
            },
          );
        });
        // Dates, in long bunches under the crown
        if (g.q > 0.2)
          for (let i = 0; i < 4; i++) {
            const a = way + i * 1.57 + 0.5,
              [dx, dz] = [Math.cos(a), Math.sin(a)],
              X = cx + dx * 1.15,
              Z = cz + dz * 1.15;
            g.crop(cx + dx * 0.2, top, cz + dz * 0.2, () => {
              g.tube(
                [
                  [cx + dx * 0.15, top + 0.05, cz + dz * 0.15, 0.03],
                  [cx + dx * 0.8, top + 0.2, cz + dz * 0.8, 0.025],
                  [X, top - 0.35, Z, 0.018],
                ],
                4,
                col('#d9a441'),
              );
              for (let j = 0; j < (g.q < 1 ? 2 : 13); j++) {
                const t = j / (g.q < 1 ? 2 : 13),
                  w = 0.17 * Math.sin(0.5 + t * 2.4),
                  s = g.q < 1 ? 0.16 : 0.068;
                g.ball(
                  X + Math.cos(j * 2.4) * w,
                  top - 0.3 - t * 0.8,
                  Z + Math.sin(j * 2.4) * w,
                  s,
                  s * 1.35,
                  s,
                  C('#8a4a22', '#b56a2c', '#6e3a1f')[j % 3],
                  {
                    seg: 5,
                    ao: 0.9,
                  },
                );
              }
            });
          }
        const leaves = Math.round((g.q === 1 ? 34 : g.q > 0.2 ? 17 : 11) * (m ? 0.8 : 1)),
          big = g.q < 0.2 ? 1.25 : 1;
        for (let i = 0; i < leaves; i++) {
          const a = i * 2.39996 + way,
            u = i / leaves,
            lean = mix(0.12, 1.95, u),
            L = 1.45,
            x = Math.sin(lean) * Math.cos(a) * L,
            z = Math.sin(lean) * Math.sin(a) * L,
            y = Math.cos(lean) * L;
          if (g.q === 1)
            g.tube(
              [
                [cx, top, cz, 0.04],
                [cx + x * 0.55, top + y * 0.62, cz + z * 0.55, 0.03],
                [cx + x, top + y, cz + z, 0.02],
              ],
              4,
              col('#7ea354'),
            );
          g.stand(
            cx + x * 0.82,
            top + y * 0.82,
            cz + z * 0.82,
            a,
            2.05 * big,
            2.2 * big,
            lean + 0.1,
            CELLS.fan,
            ramp3(cs, 1 - u * 0.8),
            {
              droop: 0.75,
              seg: g.q < 1 ? 2 : 3,
              ao: 0.75,
              up: 0.6,
            },
          );
        }
      });
    },
  },
  fig: {
    bend: 0.02,
    make(g) {
      const bark = (t) => tint(col('#7d7064'), col('#a3968a'), t),
        wide = g.of(6, 5, 6.8, 5.4, 6.2, 4.4),
        low = g.of(6.2, 6.6, 5.8, 7, 5.6, 6.2);
      g.canopy({
        bark,
        h: g.of(3, 3.6, 2.6, 3.4, 2.4, 3.2),
        r: g.of(0.75, 0.62, 0.7, 0.66, 0.6, 0.55),
        flare: 1.3,
        stems: g.of(1, 2, 3, 1, 4, 2),
        splay: 0.42,
        limbs: g.of(13, 11, 15, 12, 14, 9),
        fork: 0.2,
        wide,
        top: g.of(10.6, 11.6, 9.8, 12.4, 9.4, 10.4),
        low,
        blob: g.of(2.6, 2.5, 2.6, 2.5, 2.5, 2.4),
        flat: 0.66,
        lean: 0.06,
        n: 44,
        size: 1.6,
        cell: CELLS.broad,
        cols: C('#1f4a30', '#3c7c40', '#86b858'),
        fruit: { n: 6, r: 0.1, seg: 5, cols: C('#6b3f63', '#8a4f6a', '#7d8f4a') },
        o: { core: 0.6 },
      });
      // Roots let down from the branches. The old ones have reached the ground and thickened into props.
      const roots = g.of(13, 8, 17, 6, 14, 5),
        turn = g.dice(0, 6.28);
      for (let i = 0; i < roots; i++) {
        const a = turn + i * 2.39996,
          d = wide * g.dice(0.28, 0.82),
          thick = g.dice(0.05, 0.2),
          drop = thick > 0.09 ? 1 : g.dice(0.35, 0.8),
          top = low + 0.3,
          x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        if (g.q < 0.2 && thick < 0.09) continue;
        const root = g.limb(
          [x * 0.96, top, z * 0.96],
          [x, top - (top + 0.1) * drop, z],
          thick,
          drop < 1 ? 0.02 : thick * 1.25,
          bark,
          {
            seg: 6,
            n: 2,
            wob: 0.05,
            ao: [0.75, 0.85],
          },
        );
        // The ones that reach the ground are pillars, and a climber takes those close by
        if (drop === 1 && d < wide * 0.6) g.boles.push(root.map((q) => [...q]).reverse());
      }
    },
  },
  kapok: {
    bend: 0.012,
    make(g) {
      const bark = (t) => tint(col('#8d8576'), col('#b5ad9b'), t),
        r = g.of(0.72, 0.6, 0.8, 0.66, 0.56, 0.7),
        fins = g.of(5, 4, 7, 6, 3, 5),
        turn = g.dice(0, 6.28);
      g.canopy({
        bark,
        h: g.of(13.5, 15.5, 11.5, 13, 17, 10),
        r,
        flare: 0.5,
        stems: 1,
        limbs: g.of(12, 9, 14, 11, 8, 12),
        fork: 0.3,
        snags: g.of(1, 2, 0, 1, 3, 0),
        wide: g.of(5.8, 4.4, 6.8, 5.2, 3.8, 6),
        top: g.of(20, 22, 18.4, 21, 23.4, 16.6),
        low: g.of(16, 17.4, 14.6, 15.6, 18.6, 13),
        blob: g.of(2.6, 2.5, 2.7, 2.5, 2.4, 2.6),
        flat: 0.62,
        lean: 0.035,
        n: 44,
        size: 1.7,
        cell: CELLS.broad,
        cols: C('#27563a', '#4f9048', '#a9cf6c'),
        bloom: { n: g.of(0, 3, 0, 4, 0, 3), size: 0.7, cell: CELLS.puff, cols: C('#fff6ea', '#f7dfe2', '#ffffff'), pick: 0.8 },
        o: { core: 0.56 },
      });
      // Buttresses, like walls leaning on the trunk
      for (let i = 0; i < fins; i++) {
        const a = turn + (i / fins) * 6.283 + g.dice(-0.25, 0.25),
          out = g.dice(1.5, 2.9),
          up = g.dice(2, 4.4),
          c = Math.cos(a),
          s = Math.sin(a);
        g.limb([c * r * 0.75, up, s * r * 0.75], [c * out, -0.12, s * out], 0.17, 0.12, bark, {
          seg: 6,
          n: g.q < 0.2 ? 1 : 3,
          sag: -up * 0.2,
          wob: 0.03,
        });
        if (g.q > 0.2)
          g.limb([c * r * 0.7, up * 0.5, s * r * 0.7], [c * out * 0.7, -0.12, s * out * 0.7], 0.24, 0.2, bark, {
            seg: 6,
            n: 2,
            sag: -up * 0.06,
            wob: 0.02,
          });
      }
    },
  },
  fern: {
    bend: 0.25,
    make(g) {
      const c = C('#3d7a48', '#58994f', '#7fb862'),
        clumps = g.of(5, 2, 6, 3, 4, 1),
        wide = g.of(0.62, 0.4, 0.75, 0.6, 0.5, 0);
      ring(clumps, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          k = g.dice(0.7, 1.2) * (clumps < 3 ? 1.25 : 1),
          fronds = g.dice(8, 15) * (clumps < 3 ? 1.5 : 1),
          upright = g.dice(0, 0.2);
        for (let i = 0; i < g.many(fronds); i++) {
          const b = i * 2.4 + a;
          g.stand(
            x,
            0,
            z,
            b,
            g.rand(0.62, 0.92) * k,
            g.rand(0.24, 0.31) * k,
            Math.max(0.05, g.rand(0.12, 0.62) - upright),
            CELLS.frond,
            c[i % 3],
            { droop: 1.15, seg: 6, ao: 0.35, sway: 0.8 },
          );
        }
      });
    },
  },
};

/* Wind in the leaves. The pace is fixed and only the reach follows the wind: multiplying time by a gust that changes makes plants thrash
   faster and faster as the hours go by. */
const WINDY = `float gust(vec2 p){return texture2D(uWind,p/uSize+.5).r*(.30+1.15*nz(p*.0065-vec2(uTime*.009,uTime*.002)).r);}\n`;
/* Fruit, pods and flowers that you pick. aAt: the way from a corner to where its fruit hangs. aGone: how much of the crop is missing from this
   plant, 1 just after you picked it. Plants without a crop have neither, which reads as 0. */
const PICKED = `
attribute vec3 aAt;attribute float aGone;uniform float uDrop;${LAID}#define PLACE (position+aAt*aGone+aSnow.xyz*(1.-laid(M[3].xyz,aSnow.w)))
`;
const SWAY = `vK=aK;vC=color;${LEAFLESS('w.xyz=M[3].xyz')}
if(aGone>.01&&dot(aAt,aAt)>0.)vC=mix(vC,vec3(.20,.31,.07),smoothstep(.0,.45,aGone)*.8); // still green
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
#ifdef USE_INSTANCING
{vec3 root=M[3].xyz;float g=gust(root.xz),up=max(0.,w.y-root.y),ph=uTime*.5-root.x*.33-root.z*.11;vec2 dir=normalize(vec2(1.,.18));
float lean=g*uBend*up*(.62+.38*sin(ph))*1.25;w.xz+=dir*lean;w.y-=lean*lean*.35/(up+.05);}
#endif
`;
/* On the scanned map you look through the plants at the ground: one pixel in four is drawn, always the same one, so a thicket is no denser
   than a single plant. */
const SHEER = 'if(uScan*uFlat>.5&&mod(floor(gl_FragCoord.x),2.)+mod(floor(gl_FragCoord.y),2.)>.5)discard;';
// The same plant seen from further off
function farPlantMaterial(F, tree) {
  return farMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: {
      uAtlas: { value: atlas },
      uBend: { value: F.bend },
      uFall: { value: F.fall || 0 },
      uFallen: { value: new THREE.Color(...(F.scarlet ? [2.7, 0.2, 0.16] : [2.6, 0.9, 0.28])) },
      uDrop: { value: F.drop || 0 },
    },
    head: `attribute vec3 aK;varying vec3 vK;uniform float uBend,uFall;uniform vec3 uFallen;\n${WINDY}${PICKED}${COVERED}`,
    vert:
      SWAY +
      `ao=aK.z;bool cardy=aK.x<.5||(aK.x>2.5&&aK.x<3.5);through=cardy?.62:aK.x>3.5&&aK.x<4.5?.85:0.;soft=cardy||aK.x>3.5?.55:.1;if(aK.x>.5&&aK.x<1.5){vC*=.9;${tree ? 'float mo=texture2D(uLive,w.xz/uSize+.5).g*step(w.y,300.);vC=mix(vC,mossy(vec3(.13,.20,.05),.55,.5),smoothstep(.3,.8,mo)*(uCold>.5?.5:.75));' : ''}}if(aK.x>6.5&&aK.x<7.5)vC*=.8;
if(uFall>0.&&aK.x<.5){float q=nz(w.xz*.013+w.y*.02).r;float f=smoothstep(q*.7,q*.7+.35,uAutumn*uFall);float l=dot(vC,vec3(.3,.6,.1));vC=mix(vC,l*mix(mix(vec3(2.5,1.4,.3),uFallen,step(uFallen.g,.5)*.8),uFallen,nz(w.xz*.05).g),f*.9);}
if(uCold>.5&&(aK.x<5.||aK.x>6.)&&aK.x<7.5)vC=mix(vC,SNOW,smoothstep(.1,.7,wn.y+.2*position.y)*smoothstep(.25,.9,snowAt(w.xyz))*.75);
if(uScan>.5)vC=mix(vC,vec3(dot(vC,vec3(.33)))*vec3(1.05,1.,.95),.55);${tree ? '' : BURY}`,
    fhead: 'varying vec3 vK;uniform sampler2D uAtlas;uniform float uScan,uFlat;',
    frag:
      SHEER +
      'if(vK.x<.5||(vK.x>2.5&&vK.x<3.5)){vec4 t=texture2D(uAtlas,vUv);float px=length(fwidth(vUv))*512.;float a=t.a*(1.+clamp(px-1.,0.,4.)*.22);alpha=clamp((a-.45)/max(fwidth(a),.04)+.5,0.,1.);if(alpha<.1)discard;alb*=t.rgb*t.rgb*1.18;}if(uScan>.5)alpha*=mix(.45,1.,uFlat);',
  });
}
/* Beyond the 3D shapes, every plant is a picture of itself: one upright card that turns to face you. Two triangles each, so all of them
   can be drawn, right out to the horizon. The light still comes from the real sun, falling across the card as it would across the plant. */
function cardMaterial(F, l) {
  return farMaterial({
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: {
      uPic: { value: null },
      uFall: { value: F.fall || 0 },
      uFallen: { value: new THREE.Color(...(F.scarlet ? [2.7, 0.2, 0.16] : [2.6, 0.9, 0.28])) },
      uDrop: { value: F.drop || 0 },
      uRows: { value: 2 },
    }, // rows: two more where there is a winter
    head: 'varying float vFall,vMoss,vSnow;varying vec3 vMossy;varying vec2 vCell;uniform float uFall,uDrop;\n' + COVERED,
    vert: `vC=vec3(1.);
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
{vec3 root=M[3].xyz;vec2 d=cameraPosition.xz-root.xz;d/=max(length(d),.01);vec3 rt=vec3(d.y,0.,-d.x);float wide=length(M[0].xyz),tall=M[1].y;
// Some are mirrored, so a stand of them doesn't repeat itself
float flip=fract(root.x*7.31+root.z*3.17)<.5?-1.:1.;
vCell=vec2(mod(M[0].w,3.),floor(M[0].w/3.+.01));
w=vec4(root+rt*position.x*wide*flip+vec3(0.,position.y*tall,0.)+vec3(d.x,0.,d.y)*normal.x*wide*.6,1.);
wn=normalize(rt*(uv.x-.5)*1.5*flip+vec3(d.x,0.,d.y)*.55+vec3(0.,.25+uv.y*.6,0.));}
ao=.55+.35*uv.y;through=${['.5', '.5', '.55'][l]};soft=.5;vSnow=max(smoothstep(.14,.85,snowAt(M[3].xyz)),uBare*step(.9,uDrop));vFall=0.;vMossy=mossy(vec3(.10,.155,.04),.5,.5);vMoss=${l === 2 ? 'smoothstep(.3,.8,texture2D(uLive,M[3].xz/uSize+.5).g)*(uCold>.5?.45:.75)' : '0.'};
if(uFall>0.){float q=nz(w.xz*.013).r;vFall=smoothstep(q*.7,q*.7+.35,uAutumn*uFall)*.9;}${l < 2 ? BURY : ''}`,
    fhead:
      'varying float vFall,vMoss,vSnow;varying vec3 vMossy;varying vec2 vCell;uniform sampler2D uPic,uNoise;uniform float uScan,uFlat,uRows;uniform vec3 uFallen;',
    frag: `${SHEER}vec2 cl=floor(vCell+.5),pu=clamp(vUv,.006,.994);vec4 t=texture2D(uPic,(cl+pu)/vec2(3.,uRows));
// The picture of it under snow comes through patch by patch
float white=0.;if(vSnow>.01&&uRows>3.){white=smoothstep(0.,.3,vSnow*1.3-texture2D(uNoise,vUv*.09+cl*.17).r);t=mix(t,texture2D(uPic,(cl+vec2(0.,2.)+pu)/vec2(3.,uRows)),white);}float px=length(fwidth(vUv))*${CARD}.;alpha=clamp((t.a*(1.+clamp(px-1.,0.,6.)*.03)-.5)/max(fwidth(t.a),.25)+.5,0.,1.);if(alpha<.1)discard;
vec3 p=t.rgb/max(t.a,.02);p*=p;float l=dot(p,vec3(.3,.6,.1));p=mix(p,l*mix(mix(vec3(2.5,1.4,.3),uFallen,step(uFallen.g,.5)*.8),uFallen,fract(vC.r*37.)),vFall*(1.-white)*smoothstep(.0,.03,p.g-p.r*.9));p=mix(p,vMossy,vMoss*(1.-smoothstep(-.02,.01,p.g-p.r*.9)));alb=mix(alb,vec3(1.),white)*p;
if(uScan>.5){alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.05,1.,.95),.55);alpha*=mix(.45,1.,uFlat);}`,
  });
}
function plantMaterial(F, tree, climbs) {
  return litMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaToCoverage: true,
    uniforms: {
      uAtlas: { value: atlas },
      uBend: { value: F.bend },
      uFall: { value: F.fall || 0 },
      uFallen: { value: new THREE.Color(...(F.scarlet ? [2.7, 0.2, 0.16] : [2.6, 0.9, 0.28])) },
      uDrop: { value: F.drop || 0 },
    },
    head: `attribute vec3 aK;varying vec3 vK,vC;varying float vFade;uniform float uBend;\n${WINDY}${climbs ? Climb.HEAD + Climb.place(PICKED) : PICKED}${COVERED}`,
    vert:
      SWAY +
      `
#ifdef USE_INSTANCING
{vec3 root=M[3].xyz;float g=gust(root.xz);float fl=aK.y*(.012+.042*g);vec3 q=position*3.1;w.xyz+=vec3(sin(uTime*.75+q.x+q.z*2.+root.x),sin(uTime*.58+q.y*2.+root.z)*.7,cos(uTime*.66+q.z+q.x))*fl*step(aK.x,3.5);
 // Leaves lean aside as you brush past
 vec2 bq=w.xz-uEye.xz;float bl=length(bq);w.xz+=bq/(bl+.01)*smoothstep(1.2,.25,bl)*.42*clamp(w.y-root.y,0.,.9)*step(.01,aK.y);}
#endif
${tree ? '' : BURY}`,
    fhead: `varying vec3 vK,vC;uniform sampler2D uAtlas;uniform float uFall;uniform vec3 uFallen;`,
    frag: `${SHEER}float kind=floor(vK.x+.5);alb=vC;ao=vK.z;bool cardy=kind<.5||(kind>2.5&&kind<3.5);
if(cardy){vec4 t=texture2D(uAtlas,vUv);alb*=t.rgb*t.rgb*1.18;float px=length(fwidth(vUv))*512.;float a=t.a*(1.+clamp(px-1.,0.,4.)*.22);
 vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));float edge=kind<.5?smoothstep(.06,.34,abs(dot(fn,V))):1.;float dist=length(cameraPosition-vW);a*=edge*smoothstep(.5,1.7,dist);alpha=clamp((a-.45)/max(fwidth(a),.04)+.5,0.,1.);if(alpha<.02)discard;
 through=kind<.5?.75:.55;soft=kind<.5?.55:.7;if(kind>2.5)alb*=1.12;
 if(uFall>0.&&kind<.5){float q=nz(vW.xz*.013+vW.y*.02).r;float f=smoothstep(q*.7,q*.7+.35,uAutumn*uFall);float l=dot(alb,vec3(.3,.6,.1));alb=mix(alb,l*mix(mix(vec3(2.5,1.4,.3),uFallen,step(uFallen.g,.5)*.8),uFallen,nz(vW.xz*.05).g),f*.9);}}
else if(kind<1.5){float a=atan(vL.z,vL.x);vec4 b=nz(vec2(a*.55+vL.x*.9+vL.z*.7,vL.y*.16)),b2=nz(vec2(vL.x+vL.z,vL.y*.35)*1.7);float cr=b.r*.6+b2.g*.4;alb*=.58+.8*cr;{float near=smoothstep(7.,1.5,length(cameraPosition-vW));vec2 q=vec2(vL.x*2.6+vL.z*2.1+b.g*.22,vL.y*.42);float rg=nz(q).r,r2=nz(q+vec2(.012,.004)).r;float crack=smoothstep(.40,.56,rg);alb*=mix(1.,.52+.68*crack,near);ao*=mix(1.,.72+.34*crack,near);N=normalize(N+vec3((rg-r2)*5.,0.,(r2-rg)*4.)*near);}ao*=.7+.45*cr;N=normalize(N+vec3(b.g-.5,0.,b2.r-.5)*.5);
${
  tree
    ? `// Moss: thickest near the ground, on top of limbs and on the shaded side
{float mv=texture2D(uLive,vW.xz/uSize+.5).g*step(vW.y,300.);if(mv>.02){vec4 q=nz(vec2(a*.35+vL.x*.4,vL.y*.21+vL.z*.3)),q2=nz(vec2(vL.x+vL.z,vL.y)*1.9);float mo=smoothstep(1.02-.86*mv,1.14-.80*mv,q.g*.38+q2.r*.22+.20*exp(-max(vL.y,0.)*.35)+.16*(.5-vN.z*.5)+.24*max(vN.y,0.)+.1*q.b);
alb=mix(alb,mossy(mix(vec3(.06,.115,.028),vec3(.25,.36,.085),q2.r*.7+q.r*.3),q2.r,q.g*.5+q2.b*.5),mo*(uCold>.5?.35+.6*smoothstep(.40,.52,q2.g*.6+q.b*.4):.94));ao=mix(ao,.75+.25*q2.g,mo);N=normalize(N+vec3(q2.g-.5,q2.b-.5,q2.r-.5)*.5*mo);soft=.4*mo+.1;}}`
    : ''
}}
else if(kind>7.5){vec4 q=nz(vW.xz*.9+vW.y*.6),q2=nz(vW.xz*3.1+vW.y*2.);alb=SNOW*(.95+.1*q.r);N=normalize(N+vec3(q.r-q.g,0.,q.b-.5)*.45+vec3(q2.r-.5,0.,q2.g-.5)*.2);soft=.6;through=.12;}
else if(kind>6.5){alb*=.8+.4*nz(vL.xz*.9+vL.y).r;soft=.6;}
else if(kind<2.5){vec4 b=nz(vL.xy*.7+vL.z*.6),b2=nz(vec2(vL.x*3.+vL.z*3.,vL.y*3.));alb*=.84+.32*b.r;alb+=vec3(.30,.28,.2)*smoothstep(.13,.03,b2.b)*.45*smoothstep(9.,2.,length(cameraPosition-vW));gloss=.16;soft=.25;through=.06;}
else{through=.85;soft=.6;alb*=.92+.16*nz(vW.xz*.4).r;}
if(uCold>.5&&(kind<5.5||kind>6.5)){float sn=snowAt(vW);if(sn>.15){vec4 q=nz(vW.xz*.8+vW.y*.37);float s=smoothstep(.15,.62,N.y*.62+(q.r-.5)*.9+.42*(sn-.5))*smoothstep(.15,.5,sn);alb=mix(alb,SNOW,kind>6.5?max(s*.9,.6*sn):s*.9);through*=1.-s*.8;gloss*=1.-s;ao=mix(ao,1.,s*.4);}}
if(uScan>.5){alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.05,1.,.95),.55);if(uFlat<.5){if(cardy)alpha*=.4;else alpha=.5;}}`,
  });
}
const depthFor = (drop) => {
  const m = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: atlas,
    alphaTest: 0.55,
    side: THREE.DoubleSide,
  });
  // The dark heart of a crown casts no shadow, so light comes down through the leaves in patches. Nor does snow: what it lies on does
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBare = U.uBare;
    sh.uniforms.uDrop = { value: drop };
    sh.vertexShader =
      'attribute vec3 aK,aAt,color;attribute float aGone;varying float vHeart;uniform float uBare,uDrop;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\ntransformed+=aAt*aGone;vHeart=aK.x;${LEAFLESS('transformed=vec3(0.)')}`,
      );
    sh.fragmentShader =
      'varying float vHeart;\n' +
      sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(vHeart>6.5)discard;');
  };
  return m;
};
const plantDepth = depthFor(0);

/* Draws every plant with instancing. Each species comes in six forms, and each plant has its own spot, size, lean and tint.
   A few species are refreshed per frame, and sizes ease in, so growth looks alive. */
const SHAPES = 6,
  CARD = 256; // pixels across the picture of a far plant
class Plants {
  constructor(scene) {
    this.next = 0;
    this.shown = PLACES.map(() => new Float32Array(N));
    this.was = PLACES.map(() => new Uint8Array(N));
    this.bare = PLACES.map(() => new Float32Array(N)); // how much of its crop each plant is missing, eased
    this.born = new Map();
    this.scene = scene;
    this.kinds = SPECIES.map((s, k) => ({ s, k, lod: [] })); // empty until `bring`
    this.here = [];
  }
  // Makes ready the kinds that grow in this place, and puts away the rest. Returns those that are new.
  // Where there is a winter, each also gets its snowy pictures
  bring(kinds, gl, winter) {
    const { scene } = this,
      fresh = kinds.filter((k) => !this.kinds[k].lod.length);
    for (const k of this.here)
      if (!kinds.includes(k)) for (const m of [...this.kinds[k].lod, ...(this.kinds[k].vines || [])]) showCrowd(m, 0);
    this.here = kinds;
    for (const k of fresh) {
      const { s } = this.kinds[k],
        F = FLORA[s.id],
        mat = plantMaterial(F, s.layer === 2),
        thin = farPlantMaterial(F, s.layer === 2),
        depth = F.drop ? depthFor(F.drop) : plantDepth,
        l = s.layer;
      const model = (q, far, v) => {
        const g = new PlantGeo(rng(k * 97 + 5 + v * 1009), q, rng(k * 131 + v * 7 + 3), v);
        F.make(g);
        g.warp(s.id === 'saguaro' ? 0.04 : 0.1);
        const most = far === 2 ? 1500 : far ? 700 : [400, 300, 150][l],
          shape = g.done();
        shape.boles = g.boles;
        if (g.off) shape.setAttribute('aGone', new THREE.InstancedBufferAttribute(new Float32Array(most), 1));
        return crowd(scene, shape, far ? thin : mat, most, true, {
          customDepthMaterial: depth,
          visible: false,
          receiveShadow: true,
          castShadow: l > 0 && far < 2,
        });
      };
      // Up close, middle and far for each form in turn
      const lod = [];
      for (let v = 0; v < SHAPES; v++) lod.push(model(1, 0, v), model(0.3, 1, v), model(0.1, 2, v));
      // And last, the picture. Its size and texture come from takePictures.
      lod.push(crowd(scene, new THREE.BufferGeometry(), cardMaterial(F, l), N, true, { visible: false }));
      Object.assign(this.kinds[k], { lod, plain: lod.map((m) => m.geometry), coat: [] });
    }
    for (const k of kinds) if (CLIMBS[k]) this.train(k);
    const due = kinds.filter((k) => fresh.includes(k) || (winter && !this.kinds[k].coat.length));
    if (due.length) this.takePictures(gl, due, winter);
    return fresh;
  }
  // Makes the models of a climber for every tree that can hold it
  train(k) {
    const hosts = [...CLIMBS[k]].map((h) => this.kinds[h - 1]).filter((h) => h.lod.length);
    for (const host of hosts) {
      if (host.vines) continue;
      const mat = plantMaterial(FLORA[host.s.id], true, true); // it sways as the tree does
      host.climber = k;
      host.vines = host.plain.slice(0, SHAPES * 3).map((shape, o) => {
        const most = [90, 160, 320][o % 3],
          g = Climb.vine(shape, [1, 0.3, 0.1][o % 3], (o / 3) | 0, k * 41 + host.k);
        for (const a of ['aGone', 'aGrown']) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(most), 1));
        return crowd(this.scene, g, mat, most, true, { visible: false, receiveShadow: true });
      });
    }
  }
  // A climber has no picture of its own in the land. Its growth is eased here, and the tree it is on draws it
  creep(k, world) {
    for (const l of placesFor(k)) {
      const show = this.shown[l],
        size = world.size[l];
      for (let i = 0; i < N; i++) {
        if (world.sp[l][i] !== k + 1) continue;
        if (this.was[l][i] !== k + 1) [this.was[l][i], show[i], this.bare[l][i]] = [k + 1, 0, 1];
        const t0 = this.born.get(l * N + i);
        if (t0 > performance.now()) continue; // the seed is still in the air
        if (t0) this.born.delete(l * N + i);
        show[i] += (size[i] - show[i]) * 0.3;
        this.bare[l][i] += (Plants.missing(world, k, l, i) - this.bare[l][i]) * 0.6;
      }
    }
  }
  // The model of a kind under snow, made when it is first wanted
  coat(k, o) {
    const { s, plain, coat } = this.kinds[k];
    return (coat[o] ||= winterCoat(plain[o], {
      fine: FLORA[s.id].fine,
      l: s.layer,
      q: [1, 0.3, 0.1][o % 3],
      drop: FLORA[s.id].drop,
      seed: k * 31 + ((o / 3) | 0) * 7 + 1, // the same dice at every distance
    }));
  }
  // One picture of each species, from the side and a little above, holding its plain colours without any light
  takePictures(gl, kinds, winter) {
    const mat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        uniforms: {
          uAtlas: { value: atlas },
          uTree: { value: 0 },
          uTop: { value: 1 },
          uWhite: { value: 0 },
          uDrop: { value: 0 },
        }, // a tree's crown shades its own trunk
        vertexShader:
          'attribute vec3 aK,aAt;varying vec3 vK,vC;varying vec2 vUv;uniform float uTree,uTop,uWhite,uDrop;void main(){vK=aK;vC=color;if(aK.x<7.5&&(aK.x<5.||aK.x>6.)&&uWhite>.5)vC=mix(vC,vec3(.72,.78,.87),smoothstep(.15,.85,normal.y)*.6);if(aK.x>.5&&aK.x<1.5)vC*=mix(.9,.55,uTree);if(aK.x>6.5&&aK.x<7.5)vC*=.8;if(aK.x<7.5)vC*=mix(1.,.62+.38*smoothstep(uTop*.35,uTop*.85,position.y),uTree);vC*=.52+.56*(dot(normalize(normal),vec3(.30,.84,.45))*.5+.5);vUv=uv;vec3 w=position+aAt*uWhite;float uBare=uWhite;' +
          LEAFLESS('w=vec3(0.)') +
          'gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}',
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
    for (const k of kinds) {
      const { s, lod, plain } = this.kinds[k];
      // All forms are photographed at one scale, side by side in one picture
      const b = new THREE.Box3(),
        mean = Plants.MEAN[s.layer] / SHAPES;
      s.size = { tall: 0, wide: 0 }; // metres, on average, for a full-grown one
      for (let v = 0; v < SHAPES; v++) {
        plain[v * 3].computeBoundingBox();
        const f = plain[v * 3].boundingBox;
        b.union(f);
        s.size.tall += f.max.y * mean;
        s.size.wide += ((f.max.x - f.min.x + f.max.z - f.min.z) / 2) * mean;
      }
      if (CLIMBS[k]) {
        // As long as the trunks let it be
        const all = [...CLIMBS[k]].flatMap((h) => this.kinds[h - 1].vines?.filter((_, o) => o % 3 === 0) || []);
        if (all.length)
          s.size = { tall: (all.reduce((a, m) => a + m.geometry.tall, 0) / all.length) * Plants.MEAN[2], wide: 1.4 };
      }
      const R = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 1.04,
        lo = Math.max(b.min.y, -0.1) * Math.cos(up) - R * Math.sin(up),
        hi = b.max.y * Math.cos(up) + R * Math.sin(up),
        cam = new THREE.OrthographicCamera(-R, R, hi, lo, 0.1, 200),
        pic = new THREE.WebGLRenderTarget(CARD * 3, CARD * (winter ? 4 : 2), {
          generateMipmaps: true,
          minFilter: THREE.LinearMipmapLinearFilter,
        });
      cam.position.set(0, Math.sin(up) * 100, Math.cos(up) * 100);
      cam.lookAt(0, 0, 0);
      mat.uniforms.uTree.value = +(s.layer === 2 && s.id !== 'saguaro');
      pic.scissorTest = true;
      mat.uniforms.uDrop.value = FLORA[s.id].drop || 0;
      for (let v = 0; v < SHAPES * (winter ? 2 : 1); v++) {
        const o = (v % SHAPES) * 3;
        mat.uniforms.uWhite.value = +(v >= SHAPES);
        model.geometry = v < SHAPES ? plain[o] : this.coat(k, o);
        if (model.geometry.leaves) model.geometry.setDrawRange(0, Infinity);
        mat.uniforms.uTop.value = plain[o].boundingBox.max.y;
        for (const box of [pic.viewport, pic.scissor]) box.set((v % 3) * CARD, ((v / 3) | 0) * CARD, CARD, CARD);
        gl.setRenderTarget(pic);
        gl.clear();
        gl.render(stage, cam);
      }
      const card = lod[lod.length - 1],
        g = card.geometry,
        put = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
      put('position', [-R, lo, 0, R, lo, 0, R, hi, 0, -R, hi, 0], 3);
      put('normal', [R, 0, 0, R, 0, 0, R, 0, 0, R, 0, 0], 3); // the plant's reach, so the card can stand at its near side
      put('uv', [0, 0, 1, 0, 1, 1, 0, 1], 2);
      g.setIndex([0, 1, 2, 0, 2, 3]);
      this.kinds[k].pic?.dispose();
      this.kinds[k].pic = pic;
      card.material.uniforms.uPic.value = pic.texture;
      card.material.uniforms.uRows.value = winter ? 4 : 2;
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
  // Each form has three shapes by distance, listed nearest first so what they hide is never painted. Then pictures for all the rest.
  refresh(k, world, ground, eye, q) {
    if (CLIMBS[k]) return this.creep(k, world);
    const { s, lod, plain, coat, vines, climber } = this.kinds[k],
      vined = vines?.map(() => 0),
      l = s.layer,
      cold = !!world.bio.cold,
      bare = world.winter > 0.02 && FLORA[s.id].drop > 0,
      white = lod.map(() => bare), // which of these crowds have snow on any of them
      places = placesFor(k),
      ALL = N * PLACES.length,
      cx = toTX(eye.x),
      cy = toTY(eye.z),
      near = (q.near[l] / T) ** 2,
      mid = (q.mid[l] / T) ** 2,
      far = (q.far[l] / T) ** 2,
      n = lod.map(() => 0),
      M = lod.map((m) => m.instanceMatrix.array),
      K = lod.map((m) => m.instanceColor.array),
      G = lod.map((m) => m.geometry.attributes.aGone?.array),
      bears = G.some(Boolean),
      L = (this.list ||= []),
      P = (this.rest ||= []),
      CARDS = lod.length - 1,
      now = performance.now(),
      tilt = [0.22, 0.2, 0.1][l] * (s.id === 'saguaro' ? 0.4 : 1),
      range = [0.55, 0.55, 0][l],
      V = this.view,
      under = l < 2 && this.quilt?.mesh.visible,
      buried = (QUILT.hide / T) ** 2,
      keep = ((l < 2 ? [7, 12][l] : 20 + s.tall * 1.6) / T) ** 2;
    let c0 = 0,
      c1 = 0; // out of sight, and too far off to throw a shadow into view: not drawn
    for (const g of places) {
      const sp = world.sp[g],
        size = world.size[g],
        show = this.shown[g],
        was = this.was[g];
      for (let i = 0; i < N; i++) {
        if (sp[i] !== k + 1) {
          if (!sp[i]) show[i] = was[i] = 0;
          continue;
        }
        if (was[i] !== k + 1) {
          was[i] = k + 1;
          if (!this.born.has(g * N + i)) show[i] = 0;
          this.bare[g][i] = 1;
        }
        // Picked fruit goes at once, and comes back as the next crop swells. Plants too young for a crop have none
        if (bears) this.bare[g][i] += (Plants.missing(world, k, g, i) - this.bare[g][i]) * 0.6;
        // Growth is eased. A new plant in an old one's place just starts small: only grass dies back in view
        if (l && size[i] < show[i] - 0.02) show[i] = size[i];
        else show[i] += (size[i] - show[i]) * 0.3;
        const d = (world.px(g, i) - cx) ** 2 + (world.py(g, i) - cy) ** 2;
        if (V && d > keep) {
          const a = toX(world.px(g, i)) - eye.x,
            b = toZ(world.py(g, i)) - eye.z;
          if (a * V.x + b * V.z < V.c * Math.sqrt(a * a + b * b)) continue;
        }
        if (d < far) L[c0++] = Math.round(d * 8) * ALL + g * N + i;
        else P[c1++] = Math.round(d * 8) * ALL + g * N + i;
      }
    }
    L.length = c0;
    L.sort((a, b) => a - b);
    for (let j = 0; j < c1; j++) L.push(P[j]); // these need no order
    for (const e0 of L) {
      const at = e0 % ALL,
        i = at % N,
        g = (at - i) / N,
        d = (e0 - at) / ALL / 8,
        grown = this.shown[g][i],
        x = world.px(g, i),
        y = world.py(g, i),
        X = toX(x),
        Z = toZ(y);
      if (under && d > buried && this.quilt.hides(world, x, y)) continue;
      if (l && X * X + Z * Z < 5.8) continue; // nothing tall comes up through the lander
      const id = (hash(at, (world.sx[g][i] + 128) * 256 + world.sy[g][i] + 128) * 1e9) | 0,
        v = (hash(id, 1) * SHAPES) | 0;
      let o = d < far ? v * 3 + (d < near ? 0 : d < mid ? 1 : 2) : CARDS;
      while (o < CARDS && n[o] >= lod[o].instanceMatrix.count) o = o % 3 === 2 ? CARDS : o + 1; // full: make do with the next one down
      if (n[o] >= lod[o].instanceMatrix.count) continue;
      let up = smooth(0, 0.045, grown);
      if (this.born.size) {
        const t0 = this.born.get(at);
        if (t0 !== undefined) {
          const t = clamp((now - t0) / 1500);
          up = t * t * (3 - 2 * t);
          if (t >= 1) this.born.delete(at);
        }
      }
      if (cold && !white[o]) white[o] = world.snowed(i) > 8;
      const j = n[o]++,
        a = hash(id, 2) * 6.2832,
        low = world.low[g][i],
        stoop = world.stoop(g, i),
        // Trees differ most: many middling ones, a few real giants. Saplings are slender and fill out with age.
        z =
          up *
          (l === 2
            ? Plants.grown(l, grown) * (0.64 + 0.8 * hash(id, 3) ** 1.7)
            : Plants.grown(l, grown) * (1 - range / 2 + hash(id, 3) * range)),
        wide = (1 + (hash(id, 4) - 0.5) * 0.34) * (l === 2 ? 0.7 + 0.3 * Math.min(1, grown * 1.6) : 1) * (1 + low * 0.12),
        tall = z * (0.84 + hash(id, 5) * 0.34) * stoop,
        lean = low * [0.12, 0.3, 0.45][l] * tall, // bent away from the wind, which blows east and a little south
        c = Math.cos(a) * z,
        e = Math.sin(a) * z,
        m = M[o],
        p = j * 16;
      m[p] = c * wide;
      m[p + 1] = 0;
      m[p + 2] = -e * wide;
      m[p + 3] = o === CARDS ? v : 0; // tells the picture which form to show
      m[p + 4] = (hash(id, 6) - 0.5) * tilt * tall + lean;
      m[p + 5] = tall;
      m[p + 6] = (hash(id, 7) - 0.5) * tilt * tall + lean * 0.18;
      m[p + 7] = 0;
      m[p + 8] = e / wide;
      m[p + 9] = 0;
      m[p + 10] = c / wide;
      m[p + 11] = 0;
      m[p + 12] = X;
      m[p + 13] = ground.height(x, y) - 0.02;
      m[p + 14] = Z;
      m[p + 15] = 1;
      const sick = 1 - Math.min(1, world.hp[g][i] * 1.8),
        b = 0.84 + hash(id, 8) * 0.3,
        w = (hash(id, 9) - 0.5) * 0.16;
      K[o][j * 3] = b * (1 + w + sick * 0.25);
      K[o][j * 3 + 1] = b * (1 - sick * 0.22);
      K[o][j * 3 + 2] = b * (1 - w - sick * 0.5);
      if (G[o]) G[o][j] = this.bare[g][i];
      if (!vines || o === CARDS) continue;
      const at1 = placesFor(climber).find((l) => world.sp[l][i] === climber + 1),
        V1 = vines[o],
        c1 = vined[o];
      if (at1 === undefined || c1 >= V1.instanceMatrix.count) continue;
      const ill = 1 - Math.min(1, world.hp[at1][i] * 1.8);
      vined[o]++;
      V1.instanceMatrix.array.set(m.subarray(p, p + 16), c1 * 16);
      V1.instanceColor.array.set([1 + ill * 0.25, 1 - ill * 0.22, 1 - ill * 0.5], c1 * 3);
      V1.geometry.attributes.aGone.array[c1] = this.bare[at1][i];
      V1.geometry.attributes.aGrown.array[c1] = 0.1 + 0.97 * clamp(this.shown[at1][i] / 0.95) ** 0.8;
    }
    vines?.forEach((m, o) => showCrowd(m, vined[o]));
    let fresh = 0;
    for (let o = 0; cold && o < CARDS; o++) {
      if (!n[o]) continue;
      if (white[o] && !coat[o] && !this.haste && ++fresh > 2) continue; // a few at a time, so making them is never felt
      const g = (lod[o].geometry = white[o] ? this.coat(k, o) : plain[o]);
      if (g.leaves) g.setDrawRange(U.uBare.value > 0.999 ? g.leaves : 0, Infinity);
    }
    lod.forEach((m, o) => showCrowd(m, n[o]));
  }
  step(world, ground, eye, q, n = 2) {
    for (let i = 0; i < n; i++) {
      this.next = (this.next + 1) % this.here.length;
      this.refresh(this.here[this.next], world, ground, eye, q);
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
    this.haste = true;
    for (const k of this.here) this.refresh(k, world, ground, eye, q);
    this.haste = false;
  }
  settle(world) {
    this.born.clear();
    for (let l = 0; l < PLACES.length; l++) {
      this.shown[l].set(world.size[l]);
      this.was[l].set(world.sp[l]);
      world.sp[l].forEach((k, i) => k && (this.bare[l][i] = Plants.missing(world, k - 1, l, i)));
    }
  }
}
// How much of its crop a plant is missing: food if it bears any, or else seeds
// What still hangs on it when winter comes drops, one plant after another
Plants.missing = (world, k, l, i) =>
  world.winter > 0.15 + 0.3 * Math.abs(world.vary[i] % 1)
    ? 1
    : 1 - smooth(0.25, 1, (foodOf(SPECIES[k]) ? world.ripe : world.set)[l][i]);
// How much of its full size a plant shows, from how far it has grown (0 to 1)
Plants.grown = (l, k) => (l === 2 ? 0.03 + 0.97 * k ** 0.85 : 0.08 + 0.92 * k ** 0.72);
Plants.MEAN = [1, 1, 0.64 + 0.8 / 2.7]; // the average of the size differences drawn in `refresh`, by layer
