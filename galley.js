/* Ripe food lying under the plants that dropped it. Its picture in the pantry is in pictures.js. */
const FOOD_SHAPES = (() => {
  // n blobs in a loose heap. each(i) gives [colour, width, height, depth]
  const heap = (G, all, spread, each) => {
    const n = Math.ceil(all / 3),
      k = 1.6;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        r = spread * Math.sqrt(i / n),
        [c, ...sizes] = each(i),
        [w, h, d] = sizes.map((v) => v * k);
      G.ball(Math.cos(a) * r, h * 0.85 + (1 - r / spread) * h * 0.7, Math.sin(a) * r, w, h, d ?? w, col(c), { seg: 8, ao: 0.9 });
    }
  };
  const pod = (G, x, z, a, c, c2, beads, size) => {
    const n = Math.ceil(beads / 2),
      w = (size * beads) / n;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5,
        b = a + t * 0.9;
      G.ball(
        x + Math.cos(b) * t * n * w * 1.5,
        w * 0.8,
        z + Math.sin(b) * t * n * w * 1.5,
        w,
        w * 0.75,
        w * 0.9,
        col(i % 2 ? c : c2),
        { seg: 7, ao: 0.95 },
      );
    }
  };
  const leaf = (G, a, c, r, w) =>
    G.ball(
      Math.cos(a) * r * 0.8,
      0.03 + r * 0.12,
      Math.sin(a) * r * 0.8,
      w + Math.abs(Math.cos(a)) * r * 0.5,
      0.016,
      w + Math.abs(Math.sin(a)) * r * 0.5,
      col(c),
      { seg: 8, ao: 1 },
    );
  return {
    grain: (G) => heap(G, 26, 0.15, (i) => [i % 3 ? '#dcb45e' : '#c4923f', 0.034, 0.024]),
    salt: (G) => {
      for (let i = 0; i < 9; i++) leaf(G, i * 2.4, i % 2 ? '#a9bd9a' : '#8ea583', 0.06 + i * 0.012, 0.035);
    },
    seed: (G) => heap(G, 30, 0.13, (i) => [i % 2 ? '#8a6a44' : '#c8a878', 0.022, 0.018]),
    bean: (G) => heap(G, 11, 0.13, (i) => [i % 4 ? '#f0cf6a' : '#e2b64a', 0.045, 0.028]),
    heart: (G) => {
      G.ball(0, 0.14, 0, 0.15, 0.14, 0.15, col('#e9dcae'), { seg: 14, rough: 0.05, ao: 0.95 });
      for (let i = 0; i < 26; i++) {
        const y = 1 - (i + 0.5) / 15,
          a = i * 2.4,
          r = Math.sqrt(Math.max(0, 1 - y * y));
        if (y > -0.7)
          G.ball(
            Math.cos(a) * r * 0.145,
            0.14 + y * 0.135,
            Math.sin(a) * r * 0.145,
            0.032,
            0.02,
            0.032,
            col(i % 2 ? '#b8c58c' : '#d6cf98'),
            { seg: 6 },
          );
      }
    },
    blossom: (G) => {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          x = Math.cos(a) * 0.03 * i * 0.6,
          z = Math.sin(a) * 0.03 * i * 0.6;
        G.tube(
          [
            [x, 0.02, z, 0.01],
            [x + Math.cos(a) * 0.05, 0.06, z + Math.sin(a) * 0.05, 0.018],
            [x + Math.cos(a) * 0.1, 0.085, z + Math.sin(a) * 0.1, 0.026],
          ],
          6,
          col(i % 2 ? '#e8503a' : '#f0764e'),
          { kind: 2 },
        );
      }
    },
    pea: (G) => {
      pod(G, 0, 0.05, 0.3, '#a8c65a', '#8fb048', 6, 0.036);
      pod(G, 0.02, -0.06, 2.4, '#b9cf6c', '#98b850', 5, 0.034);
      heap(G, 4, 0.1, () => ['#cfe07c', 0.03, 0.03]);
    },
    pod: (G) => {
      for (const [x, z, a] of [
        [0, 0.06, 0.2],
        [0.02, -0.05, 2.7],
        [-0.03, 0, 1.4],
      ])
        pod(G, x, z, a, '#d8b878', '#c59d58', 8, 0.028);
    },
    shoot: (G) => {
      for (let i = 0; i < 5; i++) {
        const z = -0.08 + i * 0.04,
          k = i % 2 ? 0.02 : -0.02;
        G.tube(
          [
            [-0.18 + k, 0.03, z, 0.02],
            [0.05 + k, 0.035, z * 0.8, 0.018],
            [0.2 + k, 0.05, z * 1.3, 0.007],
          ],
          7,
          (t) => col('#f3efd2').lerp(col('#8fb457'), t),
          { kind: 2 },
        );
      }
    },
    pear: (G) => {
      for (const [x, z] of [
        [-0.07, 0.03],
        [0.09, 0.05],
      ]) {
        G.ball(x, 0.08, z, 0.07, 0.08, 0.07, col('#c43d4a'), { seg: 12, ao: 1 });
        G.ball(x, 0.155, z, 0.035, 0.014, 0.035, col('#8c5a3a'), { seg: 8 });
      }
      G.ball(0.02, 0.045, -0.08, 0.085, 0.045, 0.06, col('#d8304c'), { seg: 12, ao: 1 });
      for (let i = 0; i < 9; i++)
        G.ball(
          0.02 + Math.cos(i * 2.4) * 0.016 * Math.sqrt(i),
          0.09,
          -0.08 + Math.sin(i * 2.4) * 0.013 * Math.sqrt(i),
          0.007,
          0.005,
          0.007,
          col('#2c1418'),
          { seg: 5 },
        );
    },
    date: (G) => heap(G, 9, 0.13, (i) => [i % 2 ? '#6b3a22' : '#87502c', 0.036, 0.034, 0.055]),
    fig: (G) => {
      for (const [x, z, c] of [
        [-0.08, 0.02, '#6a3a6e'],
        [0.07, 0.06, '#7d4a7c'],
        [0.03, -0.09, '#5c3262'],
      ])
        G.lathe(
          [
            [0, 0],
            [0.05, 0.01],
            [0.072, 0.05],
            [0.055, 0.095],
            [0.02, 0.13],
            [0.012, 0.155],
            [0, 0.158],
          ],
          12,
          col(c),
          { kind: 2, x, z },
        );
    },
    nut: (G) => heap(G, 9, 0.12, (i) => [i % 3 ? '#a87444' : '#c39460', 0.042, 0.038]),
    fern: (G) => {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.3 + 0.3;
        G.tube(
          [
            [0, 0.02, 0, 0.007],
            [Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2, 0.004],
          ],
          4,
          col('#4a3a2c'),
          { kind: 2 },
        );
        for (let j = 1; j < 7; j += 2)
          for (const s of [-1, 1])
            G.ball(
              Math.cos(a) * j * 0.032 - Math.sin(a) * s * 0.026,
              0.025 + j * 0.006,
              Math.sin(a) * j * 0.032 + Math.cos(a) * s * 0.026,
              0.021,
              0.006,
              0.021,
              col(j % 2 ? '#6fb04c' : '#8cc862'),
              { seg: 6, ao: 1 },
            );
      }
    },
    cane: (G) => {
      for (let i = 0; i < 5; i++) {
        const z = (i % 3) * 0.075 - 0.075,
          y = 0.034 + (i > 2 ? 0.06 : 0),
          P = [];
        for (let j = 0; j < 8; j++) P.push([-0.19 + j * 0.054, y, z + (i > 2 ? 0.037 : 0), j % 2 ? 0.034 : 0.03]);
        G.tube(P, 5, col(i % 2 ? '#c9a94e' : '#a5b856'), { kind: 2 });
        G.ball(0.19, y, z + (i > 2 ? 0.037 : 0), 0.006, 0.028, 0.028, col('#f6efc4'), { seg: 8, ao: 1 });
      }
    },
    pineapple: (G) => {
      G.ball(0, 0.135, 0, 0.1, 0.135, 0.1, col('#c98a2c'), { seg: 14, ao: 0.9 });
      for (let i = 0; i < 12; i++) {
        const v = 1 - ((i + 0.5) / 12) * 2,
          s = Math.sqrt(1 - v * v);
        G.ball(
          Math.cos(i * 2.4) * s * 0.1,
          0.135 + v * 0.133,
          Math.sin(i * 2.4) * s * 0.1,
          0.019,
          0.017,
          0.019,
          col(i % 2 ? '#efbe4a' : '#d99a34'),
          { seg: 6, ao: 1 },
        );
      }
      for (let i = 0; i < 4; i++) {
        const u = i / 13,
          a = i * 2.4,
          r = 0.1 * (1 - u);
        G.tube(
          [
            [0, 0.25, 0, 0.016],
            [Math.cos(a) * r * 0.6, 0.31 + u * 0.04, Math.sin(a) * r * 0.6, 0.012],
            [Math.cos(a) * r * 1.2, 0.35 + u * 0.09, Math.sin(a) * r * 1.2, 0.002],
          ],
          5,
          col(i % 2 ? '#4f8f52' : '#86b06a'),
          { kind: 2 },
        );
      }
    },
    peanut: (G) => {
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4,
          r = 0.14 * Math.sqrt(i / 13),
          y = 0.03 + (1 - r / 0.14) * 0.05,
          b = i * 1.7;
        for (const s of [-1, 1])
          G.ball(
            Math.cos(a) * r + Math.cos(b) * 0.026 * s,
            y,
            Math.sin(a) * r + Math.sin(b) * 0.026 * s,
            0.034,
            0.029,
            0.034,
            col(i % 3 ? '#dcb173' : '#c8975a'),
            { seg: 8, rough: 0.08, ao: 0.95 },
          );
      }
    },
    banana: (G) => {
      for (let i = 0; i < 3; i++) {
        const P = [];
        for (let j = 0; j < 8; j++) {
          const t = j / 7,
            w = -1.1 + t * 2.2;
          P.push([
            Math.sin(w) * 0.19,
            0.045 + (1 - Math.cos(w)) * 0.16 + (i % 2) * 0.012,
            (i - 1) * 0.055 * (0.35 + t),
            [0.012, 0.03, 0.036, 0.038, 0.038, 0.036, 0.024, 0.01][7 - j],
          ]);
        }
        G.tube(P, 5, (t) => (t < 0.08 || t > 0.95 ? col('#6e4a24') : col(i % 2 ? '#f2cf3e' : '#e7bd30')), { kind: 2 });
      }
    },
    ginger: (G) => {
      for (const [x, z, w, d, c] of [
        [0, 0, 0.1, 0.05, 0],
        [-0.1, 0.04, 0.06, 0.045, 1],
        [0.1, 0.03, 0.065, 0.045, 0],
        [0.03, -0.075, 0.04, 0.06, 1],
        [-0.05, 0.09, 0.035, 0.05, 0],
        [0.15, -0.02, 0.035, 0.045, 1],
        [-0.15, 0, 0.035, 0.04, 0],
      ])
        G.ball(x, 0.042, z, w, 0.042, d, col(c ? '#d2a56a' : '#e0bb82'), { seg: 11, rough: 0.12, ao: 0.9 });
      G.ball(0.18, 0.045, -0.03, 0.012, 0.03, 0.03, col('#f7e59a'), { seg: 8, ao: 1 });
    },
    coffee: (G) => heap(G, 24, 0.14, (i) => [['#c9302c', '#a8232a', '#e0702f'][i % 3], 0.033, 0.034]),
    breadfruit: (G) => {
      G.ball(0, 0.15, 0, 0.145, 0.155, 0.145, col('#a9bf4c'), { seg: 16, ao: 0.9 });
      G.tube(
        [
          [0, 0.29, 0, 0.016],
          [0.02, 0.37, 0, 0.013],
        ],
        6,
        col('#7c6a40'),
      );
    },
    cocoa: (G) => {
      for (const [x, z, a, c] of [
        [-0.05, -0.06, 0.4, '#d9862c'],
        [0.05, 0.07, -0.3, '#a8352c'],
      ])
        for (let j = 0; j < 1; j++) {
          // Ribs, laid side by side, make the ridges
          const b = (j / 7) * TAU,
            o = 0;
          G.ball(
            x - Math.sin(a) * Math.cos(b) * o,
            0.062 + Math.sin(b) * o,
            z + Math.cos(a) * Math.cos(b) * o,
            0.05 + Math.abs(Math.cos(a)) * 0.095,
            0.06,
            0.04 + Math.abs(Math.sin(a)) * 0.07,
            col(c),
            { seg: 12, ao: 0.9 },
          );
        }
    },
    vanilla: (G) => {
      for (let i = 0; i < 4; i++) {
        const z = (i - 4) * 0.017,
          y = 0.012 + (i % 2) * 0.014;
        G.tube(
          [
            [-0.2 + (i % 3) * 0.02, y, z * 1.7, 0.006],
            [-0.08, y + 0.006, z, 0.011],
            [0.08, y + 0.006, z * 0.8, 0.011],
            [0.2 - (i % 2) * 0.02, y, z * 1.9, 0.005],
          ],
          6,
          col(i % 2 ? '#3d2415' : '#55331d'),
          { kind: 2 },
        );
      }
      G.ball(0, 0.022, 0, 0.012, 0.026, 0.075, col('#e2cfa0'), { seg: 8, ao: 1 });
    },
  };
})();
// Ripe food on the ground under the plants that dropped it
class Windfall {
  static SEEN = 60; // metres
  static MOST = 200;
  constructor(scene) {
    const mat = madeMaterial({ clean: true });
    this.heaps = FOODS.map((f, k) => {
      const G = new Geo(rng(k + 90));
      // They are small and there are many, so these are made of far fewer triangles than the ones in the pantry
      for (const [shape, at, seg] of [
        ['ball', 7, 5],
        ['lathe', 3, 6],
      ])
        G[shape] = (...a) => {
          a[at] = { ...a[at], seg };
          if (shape === 'lathe') a[1] = seg;
          return Geo.prototype[shape].apply(G, a);
        };
      FOOD_SHAPES[f.id](G);
      return crowd(scene, G.done(), mat, Windfall.MOST, false, { castShadow: false, receiveShadow: true, visible: false });
    });
    this.week = -1;
  }
  // Laid out again when a week has passed, something was gathered (week = -1), or you have walked a way
  lay(world, ground, me) {
    if (this.week === world.week && Math.hypot(me.x - this.x, me.z - this.z) < 8) return;
    Object.assign(this, { week: world.week, x: me.x, z: me.z });
    const { heaps } = this,
      { m, q, p, s, up } = Windfall;
    for (const h of heaps) h.count = 0;
    const list = [];
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < N; i++) {
        if (world.ripe[l][i] < 1) continue;
        const S = SPECIES[world.sp[l][i] - 1],
          f = S && foodOf(S);
        if (!f) continue;
        const x = toX(world.px(l, i)),
          z = toZ(world.py(l, i));
        const d = Math.hypot(x - me.x, z - me.z);
        if (d < Windfall.SEEN) list.push({ l, i, S, f, x, z, d });
      }
    list.sort((a, b) => a.d - b.d); // should there be too much, what is nearest shows
    for (const { l, i, S, f, x, z } of list) {
      const n = 1 + PLACES[l],
        r = [0.3, 0.55, 0.9][PLACES[l]] + (S.tall || 1) * 0.03;
      for (let j = 0; j < n; j++) {
        const h = heaps[f[0]];
        if (h.count >= Windfall.MOST) break;
        const a = i * 2.399 + j * 2.2,
          u = x + Math.cos(a) * r * (1 + j * 0.25),
          v = z + Math.sin(a) * r * (1 + j * 0.25);
        m.compose(p.set(u, ground.at(u, v), v), q.setFromAxisAngle(up, a * 3), s.setScalar(1.15 + ((i * 7 + j * 3) % 5) * 0.09));
        h.setMatrixAt(h.count++, m);
      }
    }
    heaps.forEach((h) => showCrowd(h));
  }
}
Object.assign(Windfall, {
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  p: new THREE.Vector3(),
  s: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
});
