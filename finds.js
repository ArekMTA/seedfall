/* Small things worth finding in the ground. World.buried says where they lie. */
const FINDS = [
  {
    id: 'shell',
    name: 'Spiral shell',
    note: 'There was a sea here once.',
    make: (g, c) => {
      for (let i = 0; i < 26; i++) {
        const t = i / 25,
          a = t * 13,
          r = 0.03 + t * 0.17;
        g.ball(
          Math.cos(a) * r,
          0.22 + Math.sin(a) * r,
          0,
          0.02 + t * 0.055,
          0.02 + t * 0.055,
          0.03 + t * 0.05,
          c(i % 4 < 2 ? '#e9c9a4' : '#b98663'),
          { seg: 9, ao: 0.8 },
        );
      }
    },
  },
  {
    id: 'amber',
    name: 'Drop of amber',
    note: 'A tree wept this, longer ago than anyone can count.',
    make: (g, c) => {
      g.ball(0, 0.2, 0, 0.14, 0.2, 0.12, c('#f0a02c'), { kind: 6, seg: 18, rough: 0.06, ao: 1 });
      g.ball(0, 0.21, 0.05, 0.05, 0.02, 0.08, c('#5a2c10'), { seg: 8 });
    },
  },
  {
    id: 'geode',
    name: 'Geode',
    note: 'Plain outside. Not inside.',
    make: (g, c) => {
      g.ball(0, 0.2, -0.03, 0.24, 0.22, 0.2, c('#8d7466'), { seg: 16, rough: 0.12 });
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i / 46) * 0.16;
        g.ball(
          Math.cos(a) * r,
          0.2 + Math.sin(a) * r,
          0.16 - r * 0.3,
          0.022,
          0.022,
          0.05,
          c(['#9a6fd6', '#c6a2f0', '#6f4bb0'][i % 3]),
          { kind: 6, seg: 5, ao: 1 },
        );
      }
    },
  },
  {
    id: 'leaf',
    name: 'Leaf print',
    note: 'Every vein is still there, pressed in stone.',
    make: (g, c) => {
      g.rbox(0, 0.2, 0, 0.4, 0.36, 0.07, 0.03, c('#c2a07c'), { kind: 2 });
      g.tube(
        [
          [0, 0.06, 0.045, 0.007],
          [0, 0.34, 0.045, 0.004],
        ],
        5,
        c('#5e4a35'),
        { kind: 2 },
      );
      for (let i = 0; i < 6; i++)
        for (const s of [-1, 1])
          g.tube(
            [
              [0, 0.1 + i * 0.035, 0.045, 0.005],
              [s * (0.11 - Math.abs(i - 2) * 0.02), 0.14 + i * 0.037, 0.045, 0.003],
            ],
            4,
            c('#5e4a35'),
            { kind: 2 },
          );
    },
  },
  {
    id: 'glass',
    name: 'Lightning glass',
    note: 'Sand, where a storm once touched down.',
    make: (g, c) => {
      g.tube(
        [
          [0, 0, 0, 0.05],
          [0.03, 0.14, 0.01, 0.04],
          [-0.02, 0.26, 0.02, 0.035],
          [0.03, 0.42, 0, 0.018],
        ],
        9,
        c('#b9c4a8'),
        { kind: 6 },
      );
      g.tube(
        [
          [-0.01, 0.2, 0.02, 0.025],
          [-0.1, 0.3, 0.03, 0.018],
          [-0.13, 0.37, 0.02, 0.008],
        ],
        7,
        c('#a7b59a'),
        { kind: 6 },
      );
    },
  },
  {
    id: 'tooth',
    name: 'Great tooth',
    note: 'Something large lived well here.',
    make: (g, c) => {
      g.tube(
        [
          [0, 0.02, 0, 0.1],
          [0.01, 0.16, 0, 0.09],
          [0.05, 0.28, 0, 0.055],
          [0.12, 0.38, 0, 0.008],
        ],
        14,
        (t) => c(t < 0.3 ? '#8a6a4c' : '#efe0c4'),
        { kind: 6 },
      );
    },
  },
  {
    id: 'wood',
    name: 'Stone wood',
    note: 'A forest grew here before yours.',
    make: (g, c) => {
      g.tube(
        [
          [-0.2, 0.16, 0, 0.13],
          [-0.05, 0.17, 0.01, 0.125],
          [0.2, 0.16, 0, 0.13],
        ],
        16,
        c('#7c4a34'),
        { ribs: 11, ribDepth: 0.12, kind: 1 },
      );
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++)
          g.ball(
            s * 0.2,
            0.16,
            0,
            0.012 + (4 - i) * 0.001,
            0.125 - i * 0.024,
            0.125 - i * 0.024,
            c(['#5b3527', '#c77d4d', '#8c4a34', '#e0a068', '#a85c3c'][i]),
            { kind: 6, seg: 14, ao: 1 },
          );
    },
  },
  {
    id: 'rose',
    name: 'Sand rose',
    note: 'Water left, and this is what it wrote.',
    make: (g, c) => {
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
          v = 0.1 + (i / 22) * 0.8;
        g.rbox(
          Math.cos(a) * 0.1 * (1 - v * 0.4),
          0.1 + v * 0.2,
          Math.sin(a) * 0.1 * (1 - v * 0.4),
          0.2 - v * 0.06,
          0.17,
          0.022,
          0.01,
          c(i % 2 ? '#e0b58c' : '#c98f68'),
          { kind: 2, yaw: a, n: 1 },
        );
      }
    },
  },
  {
    id: 'star',
    name: 'Star stone',
    note: 'Five arms. It used to hold on to a reef.',
    make: (g, c) => {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566 + 1.571;
        g.tube(
          [
            [0, 0.22, 0, 0.06],
            [Math.cos(a) * 0.12, 0.22 + Math.sin(a) * 0.12, 0, 0.042],
            [Math.cos(a) * 0.22, 0.22 + Math.sin(a) * 0.22, 0, 0.012],
          ],
          9,
          c('#d9a987'),
          { kind: 2 },
        );
      }
      g.ball(0, 0.22, 0.02, 0.06, 0.06, 0.05, c('#eccaa8'), { seg: 10 });
    },
  },
  {
    id: 'sky',
    name: 'Sky iron',
    note: 'It fell a long way to be here, like you.',
    make: (g, c) => {
      g.ball(0, 0.18, 0, 0.2, 0.16, 0.17, c('#4a4347'), { kind: 6, seg: 14, rough: 0.3, ao: 0.9 });
    },
  },
  {
    id: 'pod',
    name: 'Ancient seed pod',
    note: 'Empty now. Somebody else kept seeds.',
    make: (g, c) => {
      for (let k = 0; k < 7; k++) {
        const a = k * 0.898;
        g.tube(
          [
            [0, 0.02, 0, 0.012],
            [Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12, 0.055],
            [Math.cos(a) * 0.1, 0.3, Math.sin(a) * 0.1, 0.04],
            [0, 0.42, 0, 0.008],
          ],
          8,
          c(k % 2 ? '#8b6a43' : '#a98656'),
          { kind: 1 },
        );
      }
    },
  },
  {
    id: 'whistle',
    name: 'Clay whistle',
    note: 'It still plays one note. You are not the first to sit here.',
    make: (g, c) => {
      g.ball(0, 0.17, 0, 0.15, 0.14, 0.13, c('#b5633f'), { kind: 2, seg: 16 });
      g.tube(
        [
          [0.1, 0.22, 0, 0.05],
          [0.24, 0.28, 0, 0.035],
        ],
        10,
        c('#b5633f'),
        { kind: 2 },
      );
      for (const [x, y] of [
        [-0.05, 0.22],
        [0.02, 0.16],
        [-0.06, 0.12],
      ])
        g.ball(x, y, 0.115, 0.018, 0.018, 0.018, c('#3a1c12'), { seg: 8, ao: 0.4 });
      g.tube(
        Array.from({ length: 17 }, (_, i) => [
          Math.cos((i / 16) * 6.283) * 0.152,
          0.17 + Math.sin(i * 1.57) * 0.012,
          Math.sin((i / 16) * 6.283) * 0.132,
          0.006,
        ]),
        4,
        c('#f0d2a4'),
        { kind: 2 },
      );
    },
  },
];
