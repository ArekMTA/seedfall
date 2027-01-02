/* Ripe food lying under the plants that dropped it: only the kinds that fall by themselves. The rest is picked, cut or dug up when you gather.
   The pictures for the pantry are in pictures.js. */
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
  return {
    // What the tide leaves: cut stalks, windfall nuts, grapes, and a fruit on its star
    samphire: (G) => {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          x = Math.cos(a) * 0.05,
          z = Math.sin(a) * 0.05;
        G.tube(
          [
            [x, 0.014 + i * 0.004, z, 0.009],
            [x + Math.cos(a + 1) * 0.13, 0.03, z + Math.sin(a + 1) * 0.13, 0.007],
          ],
          5,
          col(i % 3 ? '#7cae50' : '#c95a6c'),
        );
      }
    },
    coconut: (G) => {
      for (const [x, z, r, c] of [
        [-0.1, 0.02, 0.1, '#94703a'],
        [0.13, 0.05, 0.09, '#7f9a3c'],
      ])
        G.ball(x, r * 0.9, z, r * 1.15, r, r, col(c), { seg: 10, rough: 0.05, ao: 0.95 });
    },
    seagrape: (G) => heap(G, 21, 0.1, (i) => [i % 4 ? '#8a4480' : '#93ac54', 0.018, 0.018]),
    mangoapple: (G) => {
      for (const [x, z, r] of [
        [-0.08, 0.03, 0.062],
        [0.07, 0.06, 0.056],
        [0, -0.07, 0.058],
      ])
        G.ball(x, r * 0.8, z, r * 1.1, r * 0.85, r * 1.1, col('#86ac4c'), { seg: 9, ao: 0.95 });
    },
    // Fallen from a baobab
    baobab: (G) => {
      for (const [x, z, r] of [
        [-0.09, 0.02, 0.075],
        [0.1, 0.06, 0.068],
      ])
        G.ball(x, r * 0.9, z, r * 1.5, r, r, col('#9a9a5c'), { seg: 10, rough: 0.1, ao: 0.95 });
    },
    // Blueberries, strawberries, apples, and nuts shaken out of a cone
    blueberry: (G) => heap(G, 21, 0.1, (i) => [i % 3 ? '#4a5ca0' : '#7386c4', 0.016, 0.015]),
    strawberry: (G) => heap(G, 15, 0.1, (i) => [i % 4 ? '#d9302f' : '#ee6a4e', 0.018, 0.021]),
    apple: (G) => {
      for (const [x, z, r, c] of [
        [-0.08, 0.03, 0.06, '#c8392e'],
        [0.07, 0.07, 0.055, '#e0733a'],
        [0.03, -0.09, 0.062, '#d24a32'],
      ]) {
        G.ball(x, r * 0.9, z, r, r * 0.9, r, col(c), { seg: 11, ao: 1 });
        G.ball(x, r * 1.85, z, r * 0.12, r * 0.3, r * 0.12, col('#6e4a30'), { seg: 5 });
      }
    },
    potato: (G) => heap(G, 12, 0.13, (i) => [['#c9a468', '#b98a5c', '#a8607a'][i % 3], 0.04, 0.026, 0.03]),
    pinenut: (G) => {
      G.ball(-0.05, 0.05, 0, 0.055, 0.05, 0.085, col('#6b4a5e'), { seg: 9, rough: 0.2, ao: 0.8 });
      const from = G.at;
      heap(G, 18, 0.1, (i) => [i % 3 ? '#ecd09a' : '#c9a468', 0.012, 0.009, 0.017]);
      for (let i = from * 3; i < G.p.length; i += 3) G.p[i] += 0.09;
    },
    pod: (G) => {
      for (const [x, z, a] of [
        [0, 0.06, 0.2],
        [0.02, -0.05, 2.7],
        [-0.03, 0, 1.4],
      ])
        pod(G, x, z, a, '#d8b878', '#c59d58', 8, 0.028);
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
  };
})();
// Ripe food on the ground under the plants that dropped it
class Windfall {
  static SEEN = 60; // metres
  static MOST = 200;
  constructor(scene) {
    const mat = madeMaterial({ clean: true });
    this.heaps = FOODS.map((f, k) => {
      if (!FOOD_SHAPES[f.id]) return null;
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
  clear() {
    this.week = -1;
    for (const h of this.heaps) if (h) showCrowd(h, 0);
  }
  // Laid out again when a week has passed, something was gathered (week = -1), or you have walked a way
  lay(world, ground, me) {
    if (this.week === world.week && Math.hypot(me.x - this.x, me.z - this.z) < 8) return;
    Object.assign(this, { week: world.week, x: me.x, z: me.z });
    const { heaps } = this,
      { m, q, p, s, up } = Windfall;
    for (const h of heaps) if (h) h.count = 0;
    const list = [];
    for (let l = 0; l < PLACES.length; l++)
      for (let i = 0; i < N; i++) {
        if (world.ripe[l][i] < 1) continue;
        const S = SPECIES[world.sp[l][i] - 1],
          f = S && foodOf(S);
        if (!f || !heaps[f[0]]) continue;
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
    heaps.forEach((h) => h && showCrowd(h));
  }
}
Object.assign(Windfall, {
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  p: new THREE.Vector3(),
  s: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
});
