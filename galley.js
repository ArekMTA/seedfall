/* The shapes of what you grow and what the ship makes of it, and the ripe food lying under the plants. */
const FOOD_ART = (() => {
  // n blobs in a loose heap. each(i) gives [colour, width, height, depth]
  const heap = (G, all, spread, each) => {
    const n = G.plain ? Math.ceil(all / 3) : all,
      k = G.plain ? 1.6 : 1;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        r = spread * Math.sqrt(i / n),
        [c, ...sizes] = each(i),
        [w, h, d] = sizes.map((v) => v * k);
      G.ball(Math.cos(a) * r, h * 0.85 + (1 - r / spread) * h * 0.7, Math.sin(a) * r, w, h, d ?? w, col(c), { seg: 8, ao: 0.9 });
    }
  };
  const pod = (G, x, z, a, c, c2, beads, size) => {
    const n = G.plain ? Math.ceil(beads / 2) : beads,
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
        for (let j = 1; j < 7; j += G.plain ? 2 : 1)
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
  };
})();
const DISH_ART = (() => {
  const plate = (G, r = 0.3, c = '#efe6d6') =>
      G.lathe(
        [
          [0, 0.012],
          [r * 0.6, 0.008],
          [r, 0.04],
          [r * 0.985, 0.05],
          [r * 0.62, 0.024],
          [0, 0.022],
        ],
        30,
        col(c),
        { sharp: [2, 3] },
      ),
    bowl = (G, soup, c = '#4f8f86') => {
      G.lathe(
        [
          [0, 0],
          [0.11, 0],
          [0.12, 0.02],
          [0.23, 0.11],
          [0.265, 0.2],
          [0.25, 0.2],
          [0.21, 0.11],
          [0, 0.06],
        ],
        28,
        col(c),
        { sharp: [1, 4, 5] },
      );
      if (soup) G.ball(0, 0.155, 0, 0.236, 0.012, 0.236, col(soup), { kind: 6, seg: 24, ao: 1 });
    },
    glass = (G, drink, h = 0.36) => {
      G.lathe(
        [
          [0, 0],
          [0.09, 0],
          [0.12, h],
        ],
        22,
        col(drink),
        { sharp: [1] },
      );
      G.ball(0, h, 0, 0.118, 0.008, 0.118, col(drink).lerp(col('#ffffff'), 0.35), { kind: 6, seg: 18, ao: 1 });
      G.tube(
        [
          [0.02, h * 0.5, 0, 0.011],
          [0.09, h + 0.14, 0.02, 0.011],
        ],
        6,
        col('#f3f0e6'),
      );
    },
    scoop = (G, x, y, z, r, c) => {
      G.ball(x, y, z, r, r * 0.94, r, col(c), { seg: 16, rough: 0.07, ao: 0.98 });
      G.ball(x, y - r * 0.6, z, r * 1.06, r * 0.3, r * 1.06, col(c), { seg: 14, rough: 0.12, ao: 0.9 });
    },
    round = (G, x, y, z, r, h, c, top) => {
      G.lathe(
        [
          [0, y],
          [r * 0.95, y],
          [r, y + h * 0.3],
          [r, y + h * 0.7],
          [r * 0.95, y + h],
          [0, y + h],
        ],
        24,
        col(c),
        { kind: 2, x, z },
      );
      if (top) G.ball(x, y + h, z, r * 0.86, 0.006, r * 0.86, col(top), { seg: 18, ao: 1 });
    },
    bits = (G, n, r, y, c, w = 0.02, h = 0.014) => {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + 0.5,
          d = r * Math.sqrt((i + 0.4) / n);
        G.ball(Math.cos(a) * d, y, Math.sin(a) * d, w, h, w, col(c[i % c.length]), { seg: 7, ao: 1 });
      }
    };
  return {
    bread(G) {
      plate(G);
      for (const [x, z, y] of [
        [-0.04, 0.02, 0.03],
        [0.05, -0.03, 0.065],
        [0, 0.03, 0.1],
      ]) {
        G.ball(x, y, z, 0.19, 0.028, 0.18, col('#e3b978'), { seg: 20, rough: 0.05, ao: 0.95 });
        for (let i = 0; i < 9; i++)
          G.ball(
            x + Math.cos(i * 2.4) * 0.045 * Math.sqrt(i),
            y + 0.022,
            z + Math.sin(i * 2.4) * 0.043 * Math.sqrt(i),
            0.018,
            0.007,
            0.018,
            col('#9a5f30'),
            { seg: 6, ao: 1 },
          );
      }
    },
    crackers(G) {
      plate(G);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7,
          x = Math.cos(a) * 0.13,
          z = Math.sin(a) * 0.13;
        G.rbox(x, 0.045 + (i % 3) * 0.016, z, 0.14, 0.014, 0.14, 0.006, col(i % 2 ? '#dca75c' : '#cf9548'), { yaw: a });
        for (let j = 0; j < 4; j++)
          G.ball(x + G.rand(-0.04, 0.04), 0.056 + (i % 3) * 0.016, z + G.rand(-0.04, 0.04), 0.007, 0.005, 0.007, col('#5c3c22'), {
            seg: 5,
          });
      }
    },
    lupini(G) {
      bowl(G, '#e6c25a', '#c4714c');
      bits(G, 34, 0.2, 0.172, ['#f3d472', '#e8bf52', '#f8e08c'], 0.034, 0.024);
    },
    pancakes(G) {
      plate(G);
      for (let i = 0; i < 5; i++)
        round(G, (i % 2) * 0.016 - 0.008, 0.026 + i * 0.036, (i % 3) * 0.012 - 0.01, 0.18, 0.034, '#f0cf90', '#bd7a3c');
      G.ball(0.01, 0.208, 0, 0.11, 0.012, 0.1, col('#a5571c'), { kind: 6, seg: 16, rough: 0.12, ao: 1 });
      for (const a of [0.4, 2, 3.6, 5])
        G.tube(
          [
            [Math.cos(a) * 0.08, 0.21, Math.sin(a) * 0.08, 0.022],
            [Math.cos(a) * 0.188, 0.19, Math.sin(a) * 0.188, 0.018],
            [Math.cos(a) * 0.196, 0.1, Math.sin(a) * 0.196, 0.015],
          ],
          6,
          col('#a5571c'),
        );
    },
    falafel(G) {
      plate(G, 0.28, '#4f8f86');
      G.lathe(
        [
          [0.02, -0.2],
          [0.085, -0.17],
          [0.1, 0.02],
          [0.115, 0.16],
          [0.105, 0.162],
          [0.08, 0.02],
        ],
        18,
        col('#ecd0a0'),
        { kind: 2, y: 0.24 },
      );
      bits(G, 5, 0.075, 0.41, ['#8a5a2c', '#9c6a34'], 0.048, 0.045);
      bits(G, 9, 0.1, 0.4, ['#7db34e', '#d8484a', '#a5cf6a'], 0.03, 0.016);
    },
    lemonade: (G) => (glass(G, '#f6b7a0'), bits(G, 4, 0.08, 0.372, ['#e8503a', '#f8e2a0'], 0.026)),
    soup: (G) => (
      bowl(G, '#8fae4a', '#efe2c9'),
      bits(G, 12, 0.18, 0.168, ['#b7d368', '#a5c456'], 0.02),
      G.tube(
        [
          [-0.1, 0.17, 0.02, 0.012],
          [0, 0.172, -0.05, 0.016],
          [0.1, 0.17, 0.02, 0.01],
        ],
        6,
        col('#f4efdc'),
        { kind: 2 },
      )
    ),
    caramel(G) {
      G.lathe(
        [
          [0.004, 0],
          [0.1, 0.27],
          [0.092, 0.27],
          [0, 0.1],
        ],
        20,
        col('#d79a50'),
        { kind: 2, sharp: [1] },
      );
      for (let j = 0; j < 6; j++)
        for (const s of [-1, 1])
          G.tube(
            Array.from({ length: 7 }, (_, i) => {
              const t = i / 6,
                a = (j / 6) * TAU + s * t * 1.4;
              return [Math.cos(a) * (0.006 + t * 0.098), t * 0.27, Math.sin(a) * (0.006 + t * 0.098), 0.005];
            }),
            4,
            col('#a96a2c'),
            { kind: 2 },
          );
      scoop(G, 0, 0.33, 0, 0.115, '#d99a56');
      scoop(G, 0.012, 0.47, 0, 0.098, '#f3dfb4');
      for (const a of [0.3, 1.7, 3, 4.6])
        G.tube(
          [
            [0.012, 0.565, 0, 0.018],
            [Math.cos(a) * 0.075, 0.53, Math.sin(a) * 0.075, 0.016],
            [Math.cos(a) * 0.104, 0.46, Math.sin(a) * 0.1, 0.012],
          ],
          6,
          col('#8a4316'),
        );
    },
    cocoa(G) {
      G.lathe(
        [
          [0, 0],
          [0.12, 0],
          [0.13, 0.02],
          [0.135, 0.22],
          [0.122, 0.22],
          [0.12, 0.05],
        ],
        24,
        col('#e8765a'),
        { sharp: [1, 3, 4] },
      );
      G.tube(
        Array.from({ length: 11 }, (_, i) => [0.13 + Math.sin((i / 10) * Math.PI) * 0.085, 0.06 + i * 0.012, 0, 0.016]),
        7,
        col('#e8765a'),
      );
      G.ball(0, 0.2, 0, 0.122, 0.008, 0.122, col('#7a4526'), { kind: 6, seg: 20, ao: 1 });
      bits(G, 5, 0.07, 0.212, ['#fbf4e4', '#f3e6cc'], 0.03, 0.02);
    },
    gingerbread(G) {
      plate(G, 0.3, '#5c9b93');
      const c = col('#a9632f'),
        w = col('#fbf4e6');
      for (const [x, z, s] of [
        [-0.11, 0.01, 1],
        [0.12, 0.02, 0.94],
      ]) {
        G.ball(x, 0.05, z - 0.115 * s, 0.056 * s, 0.018, 0.056 * s, c, { seg: 14, ao: 1 });
        G.tube(
          [
            [x, 0.05, z - 0.08, 0.034],
            [x, 0.05, z + 0.05, 0.044],
          ],
          10,
          c,
          { kind: 2 },
        );
        for (const e of [-1, 1]) {
          G.tube(
            [
              [x, 0.05, z - 0.04, 0.026],
              [x + e * 0.095, 0.05, z - 0.055, 0.026],
            ],
            8,
            c,
            { kind: 2 },
          );
          G.ball(x + e * 0.095, 0.05, z - 0.055, 0.027, 0.024, 0.027, w, { seg: 8 });
          G.tube(
            [
              [x + e * 0.018, 0.05, z + 0.04, 0.03],
              [x + e * 0.05, 0.05, z + 0.15, 0.029],
            ],
            8,
            c,
            { kind: 2 },
          );
          G.ball(x + e * 0.02, 0.071, z - 0.122 * s, 0.008, 0.006, 0.008, w, { seg: 6 });
        }
        for (let i = 0; i < 3; i++)
          G.ball(x, 0.092, z - 0.04 + i * 0.035, 0.012, 0.008, 0.012, col(['#e8503a', '#f4c64f', '#6fb04c'][i]), {
            seg: 7,
            ao: 1,
          });
      }
    },
    noodles(G) {
      bowl(G, '#c98a45', '#2f5f66');
      for (let j = 0; j < 9; j++)
        G.tube(
          Array.from({ length: 12 }, (_, i) => [
            Math.cos(i * 0.5 + j) * (0.05 + (j % 5) * 0.03),
            0.165 + Math.sin(i + j) * 0.014,
            Math.sin(i * 0.5 + j) * (0.05 + (j % 5) * 0.03),
            0.009,
          ]),
          5,
          col(j % 2 ? '#f4dc9c' : '#ecca80'),
          { kind: 2 },
        );
      bits(G, 8, 0.17, 0.185, ['#8fb457', '#f3efd2', '#d8484a'], 0.026);
      for (const z of [-0.02, 0.02])
        G.tube(
          [
            [-0.05, 0.19, z, 0.008],
            [0.36, 0.25, z * 3, 0.01],
          ],
          6,
          col('#8a4c34'),
        );
    },
    jam(G) {
      plate(G);
      for (const [x, z, a, y] of [
        [-0.05, 0.02, 0.3, 0.05],
        [0.07, -0.03, -0.35, 0.09],
      ]) {
        G.rbox(x, y, z, 0.26, 0.036, 0.24, 0.016, col('#b9783c'), { yaw: a });
        G.rbox(x, y + 0.012, z, 0.215, 0.022, 0.195, 0.01, col('#ecc98c'), { yaw: a });
        G.ball(x, y + 0.026, z, 0.088, 0.011, 0.078, col('#c4203c'), { kind: 6, seg: 14, rough: 0.12, ao: 1 });
      }
    },
    sorbet(G) {
      G.lathe(
        [
          [0, 0],
          [0.1, 0],
          [0.09, 0.015],
          [0.018, 0.03],
          [0.018, 0.13],
          [0.09, 0.17],
          [0.155, 0.26],
          [0.145, 0.26],
          [0, 0.18],
        ],
        24,
        col('#bfe0dc'),
        { sharp: [1, 7] },
      );
      scoop(G, -0.05, 0.3, 0.02, 0.088, '#e8415e');
      scoop(G, 0.058, 0.3, 0, 0.084, '#f0607a');
      scoop(G, 0, 0.4, 0.01, 0.08, '#f58aa0');
      for (const a of [1, 1.7])
        G.ball(Math.cos(a) * 0.05, 0.485, Math.sin(a) * 0.02, 0.04, 0.008, 0.022, col('#7dba56'), { seg: 8, ao: 1 });
    },
    cordial: (G) => (
      glass(G, '#86c79a', 0.34),
      G.tube(
        [
          [-0.04, 0.33, 0, 0.005],
          [-0.11, 0.45, 0.02, 0.004],
        ],
        4,
        col('#4a3a2c'),
      ),
      [0, 1, 2, 3].forEach((i) =>
        G.ball(-0.07 - i * 0.014, 0.385 + i * 0.022, (i % 2 ? 1 : -1) * 0.024, 0.022, 0.01, 0.022, col('#6fb04c'), {
          seg: 6,
          ao: 1,
        }),
      )
    ),
    pudding(G) {
      plate(G);
      G.lathe(
        [
          [0, 0.02],
          [0.17, 0.02],
          [0.165, 0.06],
          [0.12, 0.19],
          [0.1, 0.205],
          [0, 0.21],
        ],
        22,
        col('#6e3a1c'),
        { kind: 2 },
      );
      G.ball(0, 0.028, 0, 0.225, 0.012, 0.21, col('#b0641f'), { kind: 6, seg: 22, rough: 0.07, ao: 1 });
      G.ball(0, 0.208, 0, 0.108, 0.018, 0.108, col('#b0641f'), { kind: 6, seg: 16, ao: 1 });
      for (const a of [0.2, 1.3, 2.6, 3.7, 5.1])
        G.tube(
          [
            [Math.cos(a) * 0.09, 0.212, Math.sin(a) * 0.09, 0.02],
            [Math.cos(a) * 0.145, 0.13, Math.sin(a) * 0.145, 0.018],
            [Math.cos(a) * 0.168, 0.07, Math.sin(a) * 0.168, 0.014],
          ],
          6,
          col('#b0641f'),
        );
      scoop(G, 0, 0.255, 0, 0.055, '#fbf0d8');
    },
    tart(G) {
      plate(G, 0.31, '#4f8f86');
      G.lathe(
        [
          [0, 0.025],
          [0.2, 0.025],
          [0.24, 0.08],
          [0.225, 0.09],
          [0.2, 0.065],
          [0, 0.065],
        ],
        30,
        col('#d79a50'),
        { kind: 2, sharp: [2] },
      );
      for (let i = 0; i < 12; i++) {
        const o = i < 8,
          a = o ? (i / 8) * TAU : (i / 4) * TAU + 0.4,
          r = o ? 0.15 : 0.062;
        G.ball(Math.cos(a) * r, 0.078, Math.sin(a) * r, 0.055, 0.024, 0.055, col('#6a3a6e'), { seg: 11, ao: 1 });
        G.ball(Math.cos(a) * r, 0.098, Math.sin(a) * r, 0.043, 0.009, 0.043, col('#e06a70'), { seg: 11, ao: 1 });
        G.ball(Math.cos(a) * r, 0.105, Math.sin(a) * r, 0.016, 0.006, 0.016, col('#f8d9a0'), { seg: 7, ao: 1 });
      }
    },
    curry(G) {
      bowl(G, '#d8842c', '#efe2c9');
      bits(G, 9, 0.18, 0.17, ['#a87444', '#f0cf6a', '#8fb048'], 0.032, 0.024);
      G.ball(-0.09, 0.18, -0.07, 0.1, 0.055, 0.09, col('#f8f2e2'), { seg: 14, rough: 0.16, ao: 1 });
      G.ball(0.05, 0.19, 0.06, 0.04, 0.008, 0.02, col('#6fb04c'), { seg: 7, ao: 1 });
    },
    popcorn(G) {
      G.lathe(
        [
          [0, 0],
          [0.12, 0],
          [0.165, 0.3],
          [0.155, 0.3],
        ],
        20,
        (t, i, j) => col('#f8f2e2'),
        { kind: 2, sharp: [1, 2] },
      );
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        G.tube(
          [
            [Math.cos(a) * 0.121, 0.005, Math.sin(a) * 0.121, 0.014],
            [Math.cos(a) * 0.164, 0.295, Math.sin(a) * 0.164, 0.019],
          ],
          5,
          col('#d8433f'),
          { kind: 2 },
        );
      }
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4,
          r = 0.15 * Math.sqrt(i / 44);
        G.ball(
          Math.cos(a) * r,
          0.31 + (1 - (r / 0.15) ** 2) * 0.08 + G.rand(0, 0.02),
          Math.sin(a) * r,
          0.031,
          0.027,
          0.031,
          col(i % 3 ? '#fdf3d4' : '#f4d98c'),
          { seg: 7, rough: 0.35, ao: 0.95 },
        );
      }
    },
    sundae(G) {
      G.lathe(
        [
          [0, 0],
          [0.09, 0],
          [0.085, 0.014],
          [0.02, 0.03],
          [0.02, 0.07],
          [0.06, 0.12],
          [0.11, 0.33],
          [0.102, 0.33],
          [0, 0.2],
        ],
        24,
        col('#d6ebe6'),
        { sharp: [1, 7] },
      );
      scoop(G, -0.036, 0.36, 0, 0.074, '#f6e6c4');
      scoop(G, 0.042, 0.36, 0.01, 0.07, '#b98ac0');
      scoop(G, 0, 0.44, 0, 0.066, '#f6e6c4');
      G.ball(0, 0.496, 0, 0.05, 0.02, 0.05, col('#7a3c18'), { kind: 6, seg: 12, ao: 1 });
      bits(G, 8, 0.05, 0.515, ['#c39460', '#a87444'], 0.013);
      G.ball(0, 0.535, 0, 0.026, 0.028, 0.026, col('#7d3a70'), { seg: 10, ao: 1 });
      G.tube(
        [
          [0.05, 0.36, -0.03, 0.007],
          [0.15, 0.6, -0.05, 0.007],
        ],
        5,
        col('#d8d2c4'),
      );
    },
    cake(G) {
      plate(G, 0.34);
      round(G, 0, 0.03, 0, 0.235, 0.12, '#fbeed3', '#fdf6e6');
      round(G, 0, 0.15, 0, 0.165, 0.1, '#f7b8ae', '#fdf6e6');
      for (const [r, y, n, c] of [
        [0.235, 0.15, 18, '#f7b8ae'],
        [0.165, 0.25, 13, '#fdf6e6'],
        [0.238, 0.035, 18, '#fdf6e6'],
      ])
        for (let i = 0; i < n; i++)
          G.ball(Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r, 0.03, 0.022, 0.03, col(c), { seg: 8, ao: 1 });
      for (let i = 0; i < 10; i++)
        G.ball(
          Math.cos(i * 0.628) * 0.2,
          0.168,
          Math.sin(i * 0.628) * 0.2,
          0.02,
          0.02,
          0.02,
          col(i % 2 ? '#c43d4a' : '#6a3a6e'),
          { seg: 8, ao: 1 },
        );
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3,
          x = Math.cos(a) * 0.085,
          z = Math.sin(a) * 0.085;
        G.tube(
          [
            [x, 0.25, z, 0.01],
            [x, 0.35, z, 0.01],
          ],
          6,
          col(['#4f8f86', '#e8765a', '#f4c64f', '#a583d6', '#6fb04c'][i]),
          { kind: 2 },
        );
        G.ball(x, 0.375, z, 0.011, 0.024, 0.011, col('#ffc04a'), { kind: 5, seg: 7, ao: 1 });
      }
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
      G.plain = true;
      for (const [shape, at, seg] of [
        ['ball', 7, 5],
        ['lathe', 3, 6],
      ])
        G[shape] = (...a) => {
          a[at] = { ...a[at], seg };
          if (shape === 'lathe') a[1] = seg;
          return Geo.prototype[shape].apply(G, a);
        };
      FOOD_ART[f.id](G);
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
