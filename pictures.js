/* A small picture of every food and every dish, drawn with the same pen as the seeds: flat, with a dark outline inside a pale rim.
   To add one, give it an entry here under its id in FOODS or DISHES. */
const { FOOD_ART, DISH_ART } = (() => {
  const { P, PALE, INK, fill, line, dot, shine, oval, puff } = PEN;
  const path = (d) => (typeof d === 'string' ? P(d) : d);
  // A shape moved to x, y, turned by a and made s times as big
  const put = (d, x = 0, y = 0, a = 0, s = 1) => {
    const p = new Path2D(),
      k = Math.cos(a) * s,
      q = Math.sin(a) * s;
    p.addPath(path(d), new DOMMatrix([k, q, -q, k, x, y]));
    return p;
  };
  // A filled part of a picture: its outline, its light and dark colour, what is drawn inside it, and where the light falls
  const part = (d, light, dark, more, x, y, r) => ({ p: path(d), light, dark, more, at: [x, y, r] });
  // A part that is a line, w wide
  const cord = (d, w, light, more) => ({ p: path(d), w, light, more });
  // Draws the parts from back to front, with one pale rim round all of them
  const paint = (c, ...list) => {
    const parts = list.flat();
    c.lineJoin = c.lineCap = 'round';
    const stroke = (q, w, s) => {
      c.lineWidth = (q.w || 0) + w;
      c.strokeStyle = s;
      c.stroke(q.p);
    };
    for (const q of parts) stroke(q, 13, PALE);
    for (const q of parts) {
      stroke(q, 6, INK);
      if (q.w) stroke(q, 0, q.light);
      else fill(c, q.p, q.light, q.dark, ...q.at);
      if (!q.more) continue;
      c.save();
      if (!q.w) c.clip(q.p);
      q.more(c);
      c.restore();
    }
  };
  const tile = (w, h, r = 6) =>
    `M${-w / 2 + r} ${-h / 2}H${w / 2 - r}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + r}V${h / 2 - r}Q${w / 2} ${h / 2} ${w / 2 - r} ${h / 2}H${-w / 2 + r}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - r}V${-h / 2 + r}Q${-w / 2} ${-h / 2} ${-w / 2 + r} ${-h / 2}Z`;
  const leafy = (l, w) => `M0 0C${w} ${-l * 0.25} ${w} ${-l * 0.7} 0 ${-l}C${-w} ${-l * 0.7} ${-w} ${-l * 0.25} 0 0Z`;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // Specks strewn over a round patch
  const strew = (c, n, x, y, rx, ry, f) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        r = Math.sqrt((i + 0.5) / n);
      f(x + Math.cos(a) * r * rx, y + Math.sin(a) * r * ry, i);
    }
  };
  const steam = (c, x = 0, y = -30) => {
    c.lineCap = 'round';
    line(
      c,
      `M${x - 16} ${y}q-8-8 0-15t0-13M${x} ${y - 2}q-8-9 0-16t0-14M${x + 16} ${y}q-8-8 0-15t0-13`,
      'rgba(255,248,230,.75)',
      5,
    );
  };
  // ---- crockery
  const plate = (y = 34, light = '#fffaf0', dark = '#cdbfa6') =>
    part(oval(57, 18, 0, y), light, dark, (c) => {
      c.strokeStyle = 'rgba(120,96,66,.35)';
      c.lineWidth = 3;
      c.stroke(oval(42, 11, 0, y - 1));
    });
  const bowl = (light, dark, broth, deep, band) => [
    part('M-19 40H19L16 54H-16Z', light, dark, null, -10, 40, 40),
    part('M-55-4C-53 26-32 47 0 47C32 47 53 26 55-4Z', light, dark, (c) => {
      if (band) line(c, 'M-56 12Q0 44 56 12', band, 5);
      shine(c, -36, 18, 3.5, 9, -0.5);
    }),
    part(oval(55, 18, 0, -5), light, dark, null, -20, -10, 90),
    part(oval(46, 12.5, 0, -4), broth, deep, null, -14, -8, 60),
  ];
  const mug = (light, dark, drink, deep) => [
    cord('M30-12C58-18 58 28 28 24', 9, dark),
    part('M-38-26C-38 10-36 34-30 44Q0 56 30 44C36 34 38 10 38-26Z', light, dark, (c) => shine(c, -26, 8, 4, 15, 0.05)),
    part(oval(38, 12, 0, -26), light, dark, null, -14, -30, 60),
    part(oval(30, 8, 0, -25), drink, deep, null, -8, -28, 36),
  ];
  const saucer = () => part(oval(56, 14, 0, 40), '#fffaf0', '#cdbfa6');
  const cup = (light, dark, drink, deep, more) => [
    saucer(),
    cord('M30-4C52-8 50 24 24 22', 7, light),
    part('M-38-14C-37 16-26 38 0 38C26 38 37 16 38-14Z', light, dark, (c) => {
      more?.(c);
      shine(c, -25, 6, 3.5, 9, -0.35);
    }),
    part(oval(38, 12, 0, -14), light, dark, null, -14, -18, 60),
    part(oval(30, 8, 0, -13), drink, deep, null, -8, -16, 36),
  ];
  const scoop = (x, y, r, light, dark, more) =>
    part(
      `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}${each(5, () => `q${-r / 5} ${r * 0.42} ${(-r * 2) / 5} 0`).join('')}Z`,
      light,
      dark,
      (c) => {
        more?.(c);
        shine(c, x - r * 0.45, y - r * 0.42, r * 0.13, r * 0.26, 0.6);
      },
      x - r * 0.3,
      y - r * 0.5,
      r * 1.8,
    );
  const berry = (x, y, r, light = '#f0584a', dark = '#a01f2a') =>
    part(
      oval(r, r, x, y),
      light,
      dark,
      (c) => shine(c, x - r * 0.35, y - r * 0.35, r * 0.16, r * 0.3, 0.6),
      x - r * 0.3,
      y - r * 0.4,
      r * 1.6,
    );
  const sticks = (d) => cord(d, 3.5, '#b5713f');
  // A heap of noodles in loops
  const strands = (light, dark, edge) =>
    part('M-42-6C-46-24-32-36-16-34C-6-44 14-42 20-32C36-34 46-22 42-6Q0 10-42-6Z', light, dark, (c) => {
      for (const [w, s] of [
        [7, edge],
        [4, light],
      ])
        for (const [x, y, a] of [
          [-24, -13, 0.2],
          [22, -13, -0.2],
          [-1, -23, 0],
        ])
          for (let j = 0; j < 4; j++) {
            c.lineWidth = w;
            c.strokeStyle = s;
            c.beginPath();
            c.ellipse(x, y, 5 + j * 6.8, 3.4 + j * 5.4, a, 0, TAU);
            c.stroke();
          }
    });
  const foods = {
    // Two ears, heavy with grain
    grain: (c) => {
      const ear = (x, y, a, s) => [
        cord(put('M0 60Q4 30 0-6', x, y, a, s), 4, '#c98f3a'),
        cord(put('M-10-34L-20-58M0-40V-64M10-34L20-58', x, y, a, s), 2, '#f0cd7c'),
        ...each(4, (i) =>
          [-1, 1].map((k) =>
            part(
              put(
                leafy(24, 9),
                x + (k * 3 * Math.cos(a) - (4 - i * 13) * Math.sin(a)) * s,
                y + (k * 3 * Math.sin(a) + (4 - i * 13) * Math.cos(a)) * s,
                a + k * 0.55,
                s,
              ),
              '#ffe08a',
              '#c98a2c',
              null,
              x,
              y - 20,
              60,
            ),
          ),
        ).flat(),
        part(
          put(leafy(24, 9), x + 40 * Math.sin(a) * s, y - 40 * Math.cos(a) * s, a, s),
          '#ffe08a',
          '#c98a2c',
          null,
          x,
          y - 20,
          60,
        ),
      ];
      paint(c, ear(17, 4, 0.34, 0.84), ear(-13, 2, -0.2, 0.98));
    },
    // A silvery sprig, crusted with salt
    salt: (c) => {
      const leaf = (x, y, a, s) =>
        part(
          put('M0 0C16-8 20-26 12-38C6-46-6-46-12-38C-20-26-16-8 0 0Z', x, y, a, s),
          '#dcebc8',
          '#7d9e82',
          (c) => line(c, `M${x} ${y}L${x + Math.sin(a) * 34 * s} ${y - Math.cos(a) * 34 * s}`, 'rgba(70,104,84,.55)', 2.5),
          x,
          y - 20,
          60,
        );
      paint(
        c,
        cord('M2 58Q-4 20 0-14', 5, '#9a8a5c'),
        leaf(0, 34, -1.15, 0.95),
        leaf(0, 32, 1.2, 0.95),
        leaf(-2, 10, -0.95, 1),
        leaf(1, 8, 1, 1),
        leaf(0, -8, 0, 1.08),
      );
      strew(c, 22, 0, 2, 44, 44, (x, y, i) => {
        c.fillStyle = '#fff';
        c.fill(put(tile(5, 5, 1), x, y, i));
      });
    },
    // A handful of little seeds
    seed: (c) => {
      const at = [
        [-30, 30],
        [-10, 34],
        [12, 34],
        [33, 29],
        [-20, 14],
        [1, 17],
        [23, 13],
        [-9, -2],
        [13, -4],
        [2, -20],
      ];
      paint(
        c,
        at.map(([x, y], i) =>
          part(
            put(leafy(38, 13), x + Math.sin(i * 1.9) * 9, y + 17 - Math.abs(Math.sin(i * 1.9)) * 7, Math.sin(i * 1.9) * -1.1),
            ['#ffe3a0', '#f3c67a', '#e8cf8f'][i % 3],
            ['#b8792e', '#a3622a', '#9a7a3a'][i % 3],
            null,
            x - 6,
            y - 6,
            34,
          ),
        ),
      );
      for (const [x, y] of at) shine(c, x - 4, y - 5, 1.8, 5, 0.3);
    },
    // An open pod with its flat yellow beans
    bean: (c) => {
      const bean = (x, y, r) =>
        part(
          oval(r, r * 0.92, x, y),
          '#fff0a0',
          '#dba53a',
          (c) => {
            dot(c, x, y + 1, r * 0.3, 'rgba(160,104,28,.5)');
            shine(c, x - r * 0.4, y - r * 0.4, 2, 4, 0.6);
          },
          x - 4,
          y - 5,
          r * 1.7,
        );
      paint(
        c,
        part('M-56 10C-50-16-22-32 6-34C30-36 48-32 56-24C52 2 26 26-8 32C-32 36-50 28-56 10Z', '#cfe08a', '#6f8f3c', (c) =>
          line(c, 'M-46 12C-34-10-6-24 44-22', 'rgba(255,255,220,.5)', 4),
        ),
        bean(-32, 9, 13),
        bean(-7, 0, 14.5),
        bean(20, -11, 13),
        bean(-24, 45, 12),
        bean(8, 44, 13),
        bean(37, 30, 12),
      );
    },
    // The heart of the plant with its leaves cut away
    heart: (c) => {
      paint(
        c,
        [-1.35, 1.35, -0.8, 0.8, -0.28, 0.28].map((a) =>
          part(put(leafy(46, 10), Math.sin(a) * 22, 8 - Math.cos(a) * 18, a), '#bfe0c4', '#3f7f7c', null, 0, -20, 60),
        ),
        part('M0-18C27-18 41-2 40 18C39 40 20 54 0 54C-20 54-39 40-40 18C-41-2-27-18 0-18Z', '#fffbe4', '#cdbb80', (c) => {
          // where the other leaves were cut away
          for (let j = 0; j < 5; j++)
            for (let i = -2; i < 3; i++) {
              const x = i * 19 + (j % 2 ? 9.5 : 0),
                y = -10 + j * 15;
              dot(c, x, y + 1.5, 8.5, 'rgba(110,120,60,.55)', 6.5);
              dot(c, x, y, 7.5, '#dfeab8', 5.2);
            }
        }),
      );
      shine(c, -27, 6, 3, 9, 0.4);
    },
    // A spray of red trumpets
    blossom: (c) => {
      const bell = (x, y, a, s = 1) =>
        part(
          put('M-5 0C-9-14-10-24-15-34C-10-32-7-36-5-39C-2-35 2-35 5-39C7-36 10-32 15-34C10-24 9-14 5 0Z', x, y, a, s),
          '#ff9560',
          '#c22c26',
          (c) => {
            const k = [Math.sin(a), -Math.cos(a)];
            line(c, `M${x + k[0] * 6} ${y + k[1] * 6}L${x + k[0] * 26} ${y + k[1] * 26}`, 'rgba(255,220,150,.6)', 3);
          },
          x,
          y - 26,
          50,
        );
      paint(
        c,
        cord('M-6 58C-4 38 2 18 0-8', 5, '#8a6a3a'),
        part(put(leafy(28, 9), -4, 46, -1.1), '#b9dc7a', '#4f8a3c', null, -20, 30, 40),
        part(put(leafy(26, 9), -2, 40, 1.05), '#b9dc7a', '#4f8a3c', null, 16, 24, 40),
        bell(-3, 30, -1.05),
        bell(3, 28, 1.05),
        bell(-3, 12, -0.85),
        bell(4, 10, 0.85),
        bell(-2, -6, -0.38),
        bell(3, -6, 0.4),
        bell(0, -18, 0),
      );
    },
    // Peas in their pod
    pea: (c) => {
      const pea = (x, y, r) =>
        part(
          oval(r, r, x, y),
          '#dcf29a',
          '#6fae3c',
          (c) => shine(c, x - r * 0.35, y - r * 0.4, 2.2, 4, 0.6),
          x - 4,
          y - 5,
          r * 1.6,
        );
      paint(
        c,
        cord('M42-38Q50-46 54-55', 5, '#6f9a45'),
        part('M-54 40C-58 8-22-42 46-42C54-14 20 48-54 40Z', '#a8d86a', '#3f7f36'),
        part('M-45 32C-42 8-14-28 38-34C34-8 4 34-45 32Z', '#e4f5b0', '#8fbf56'),
        pea(-28, 19, 10),
        pea(-9, 6, 12),
        pea(12, -10, 11.5),
        pea(29, -24, 8.5),
        pea(20, 40, 11),
        pea(42, 24, 10),
      );
    },
    // Long sweet pods, bumpy with beans
    pod: (c) => {
      const pod = (d, a, b, bumps) => [
        cord(d, 16, b, (c) => {
          line(c, d, a, 9);
          for (const [x, y] of bumps) dot(c, x, y, 5, 'rgba(140,84,34,.42)', 6.5);
        }),
      ];
      paint(
        c,
        pod('M44-42C24-50-14-38-34-12C-44 2-48 16-46 30', '#e9c98a', '#c39250', [
          [24, -42],
          [2, -36],
          [-18, -24],
          [-33, -6],
          [-43, 14],
        ]),
        pod('M50-20C38-8 26 14 4 30C-6 38-20 46-34 48', '#f3dba0', '#cf9f58', [
          [38, -6],
          [26, 10],
          [11, 24],
          [-6, 36],
          [-23, 45],
        ]),
        cord('M46-42L54-50M50-22L58-30', 4, '#8a6a3a'),
      );
      shine(c, -4, -42, 2, 9, 1.2);
    },
    // Pale tender shoots, tied together
    shoot: (c) => {
      const s = (x, a, h) =>
        part(
          put(
            `M-8 54C-9 20-8-10-7-20L-9-${h}Q-1-${h - 8} 0-${h - 14}Q4-${h - 4} 10-${h + 2}L7-18C8-8 9 20 8 54Q0 58-8 54Z`,
            x,
            0,
            a,
          ),
          '#fbfbe0',
          '#c9d68c',
          (c) => {
            c.save();
            c.translate(x, 0);
            c.rotate(a);
            const g = c.createLinearGradient(0, -8, 0, -46);
            g.addColorStop(0, 'rgba(110,165,70,0)');
            g.addColorStop(1, 'rgba(84,145,58,.95)');
            c.fillStyle = g;
            c.fillRect(-14, -66, 28, 60);
            line(c, 'M-2 50Q-3 0-2-30', 'rgba(120,140,70,.45)', 2.5);
            c.restore();
          },
          x,
          20,
          90,
        );
      paint(
        c,
        s(-24, -0.16, 52),
        s(24, 0.16, 50),
        s(-9, -0.05, 56),
        s(9, 0.06, 54),
        part('M-34 12Q0 24 34 12L33 24Q0 36-33 24Z', '#e8b878', '#a8662f'),
      );
    },
    // The red fruit, split open
    pear: (c) => {
      const flesh = (c) => strew(c, 26, 0, 6, 27, 25, (x, y) => dot(c, x, y, 2.6, '#2a1512', 3.4, x));
      paint(
        c,
        part(
          'M0-12C-14-32-30-50-46-50C-48-34-40-20-30-10C-46-10-56 0-58 14C-44 16-34 14-28 12C-34 28-34 42-26 52C-12 46-4 38 0 32C4 38 12 46 26 52C34 42 34 28 28 12C34 14 44 16 58 14C56 0 46-10 30-10C40-20 48-34 46-50C30-50 14-32 0-12Z',
          '#ff9a8a',
          '#c93a4c',
        ),
        part(oval(32, 30, 0, 6), '#ff6a5c', '#a81830', flesh),
      );
      shine(c, -16, -10, 4, 8, 0.8);
    },
    // Three dates on their stalk
    date: (c) => {
      const d = (x, y, a, s = 1) =>
        part(
          put(oval(15, 25), x, y, a, s),
          '#c9793c',
          '#54240f',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            line(c, 'M-6-18Q-10 0-5 18M4-20Q8 0 5 19', 'rgba(50,18,6,.5)', 2.5);
            shine(c, -5, -8, 2.6, 7, 0.1);
            c.restore();
          },
          x - 5,
          y - 12,
          44,
        );
      paint(
        c,
        cord('M10-56C4-40-20-34-28-18M6-42Q6-28 4-14M8-44Q26-34 32-16', 5, '#d0a04a'),
        d(-32, 8, 0.25),
        d(33, 10, -0.25),
        d(1, 24, 0, 1.15),
      );
      for (const [x, y] of [
        [-26, -15],
        [2, -5],
        [27, -14],
      ])
        dot(c, x, y, 6, '#e8c070', 4);
    },
    // One whole and one cut
    fig: (c) => {
      const b = 'M-4-50C2-54 8-50 7-42C10-28 34-10 34 14C34 36 18 48 0 48C-18 48-34 36-34 14C-34-10-8-28-4-50Z';
      paint(
        c,
        part(put(b, -20, -2, -0.12, 0.96), '#a5719c', '#3f1c45', (c) =>
          line(c, 'M-28-36Q-50-4-40 34M-22-34Q-24 0-22 42', 'rgba(230,190,220,.4)', 3),
        ),
        part(put(b, 22, 10, 0.16, 0.92), '#8d5a88', '#4b2350'),
        part(put(b, 22, 11, 0.16, 0.76), '#fff3d8', '#e8cfa0'),
        part(
          put('M0-22C10-12 24 0 24 15C24 30 12 38 0 38C-12 38-24 30-24 15C-24 0-10-12 0-22Z', 22, 10, 0.16, 0.86),
          '#ff9a86',
          '#b5283c',
          (c) => strew(c, 22, 20, 19, 17, 20, (x, y) => dot(c, x, y, 1.7, '#ffe6b0', 2.6, x)),
        ),
      );
      shine(c, -40, 6, 4, 11, 0.2);
    },
    // Round nuts, one cracked open
    nut: (c) => {
      const n = (x, y, r) =>
        part(
          oval(r, r * 0.96, x, y),
          '#d9a066',
          '#6b3a1c',
          (c) => {
            line(c, `M${x - r} ${y + r * 0.3}Q${x} ${y + r * 0.9} ${x + r} ${y + r * 0.3}`, 'rgba(60,28,10,.4)', 3);
            shine(c, x - r * 0.4, y - r * 0.4, 3, 7, 0.6);
          },
          x - 6,
          y - 8,
          r * 1.8,
        );
      paint(
        c,
        n(-22, -26, 20),
        n(18, -30, 18),
        n(36, 0, 20),
        part(oval(30, 28, -14, 22), '#c98a50', '#5f3218'),
        part(oval(22, 20, -12, 21), '#fff6da', '#e3c284', (c) => line(c, 'M-12 4C-20 14-4 26-12 38', 'rgba(150,100,48,.6)', 3)),
      );
      shine(c, -22, 14, 3, 7, 0.6);
    },
    // Two fresh fronds
    fern: (c) => {
      const f = (x, y, a, s) =>
        [
          cord(put('M0 56Q4 10 0-44', x, y, a, s), 4, '#5f8f3c'),
          each(6, (i) =>
            [-1, 1].map((k) =>
              part(
                put(
                  leafy(30 - i * 3.4, 7.5 - i * 0.6),
                  x + Math.sin(a) * (i * 14 - 30) * s,
                  y - Math.cos(a) * (i * 14 - 30) * s,
                  a + k * (1.25 - i * 0.07),
                  s,
                ),
                '#b4e07a',
                '#3f8a44',
                null,
                x,
                y - 20,
                70,
              ),
            ),
          ),
          part(put(leafy(18, 5), x + Math.sin(a) * 42 * s, y - Math.cos(a) * 42 * s, a, s), '#b4e07a', '#3f8a44'),
        ].flat(2);
      paint(c, f(-17, 0, -0.3, 0.92), f(14, 2, 0.24, 1));
    },
    // Lengths of cane, freshly cut
    cane: (c) => {
      const s = (x, a, l, d) => [
        part(
          put('M-10-52L-10 50Q0 56 10 50L10-52Z', x, 0, a),
          l,
          d,
          (c) => {
            c.save();
            c.translate(x, 0);
            c.rotate(a);
            line(c, 'M-12-18Q0-12 12-18M-12 20Q0 26 12 20', '#6b4a2a', 4);
            line(c, 'M-5-46V46', 'rgba(255,255,230,.55)', 3);
            c.restore();
          },
          x - 4,
          -20,
          90,
        ),
        part(put(oval(10, 5, 0, -52), x, 0, a), '#fffbe0', '#dcd090', null, x, -50, 30),
      ];
      paint(c, s(-22, -0.2, '#d3e07c', '#7d8f34'), s(23, 0.2, '#c7a0a8', '#7a4560'), s(0, 0.02, '#e3e68a', '#8f9a38'));
    },
    pineapple: (c) => {
      paint(
        c,
        [-1.05, 1.05, -0.62, 0.62, -0.26, 0.26, 0].map((a) =>
          part(put(leafy(36 - Math.abs(a) * 8, 9), Math.sin(a) * 8, -10, a), '#b9e07a', '#3f8545', null, 0, -36, 44),
        ),
        part('M0-18C24-18 34 0 34 20C34 42 20 57 0 57C-20 57-34 42-34 20C-34 0-24-18 0-18Z', '#ffe07a', '#d98324', (c) => {
          for (let i = -4; i < 6; i++)
            line(c, `M${i * 17 - 50} -22L${i * 17 + 20} 62M${50 - i * 17} -22L${-20 - i * 17} 62`, 'rgba(140,74,20,.62)', 3);
          for (let j = 0; j < 7; j++) for (let i = -2; i < 3; i++) dot(c, i * 17 + (j % 2 ? 8.5 : 0), -13 + j * 11, 2, '#8a4a16');
        }),
      );
      shine(c, -20, 4, 3.5, 9, 0.3);
    },
    // One in its shell, one open
    peanut: (c) => {
      const sh =
          'M0-46C16-46 24-34 20-20C17-10 17-4 22 8C30 28 18 48 0 48C-18 48-30 28-22 8C-17-4-17-10-20-20C-24-34-16-46 0-46Z',
        nut = (x, y) =>
          part(put(oval(11, 14), x, y, 0.45), '#f0a880', '#a5502c', (c) => shine(c, x - 4, y - 4, 2, 4, 0.6), x - 4, y - 5, 24);
      paint(
        c,
        part(put(sh, -24, -2, -0.35), '#f6dda0', '#b98a4a', (c) => {
          c.save();
          c.translate(-24, -2);
          c.rotate(-0.35);
          line(
            c,
            'M-8-44Q-14-20-8-4T-10 44M8-44Q14-20 8-4T10 44M-24-28Q0-22 24-28M-22-6Q0 0 22-6M-28 16Q0 22 28 16M-26 34Q0 40 26 34',
            'rgba(140,92,40,.5)',
            2.5,
          );
          c.restore();
        }),
        part(put(sh, 24, 4, 0.45), '#ffeec2', '#d3a866'),
        nut(33, -14),
        nut(17, 22),
      );
      shine(c, -34, -30, 2.5, 6, 0.4);
    },
    banana: (c) => {
      const b = 'M-6-50C-2-54 6-54 8-48C14-20 10 18-12 46C-18 50-26 46-24 40C-14 14-10-20-6-50Z';
      const f = (x, y, a, s) =>
        part(
          put(b, x, y, a, s),
          '#fff08a',
          '#e0a52c',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            c.scale(s, s);
            line(c, 'M2-44C6-16 2 16-18 42', 'rgba(170,110,20,.5)', 3);
            dot(c, -19, 44, 6, '#7a5424');
            c.restore();
          },
          x - 10,
          y - 10,
          70,
        );
      paint(
        c,
        f(28, -2, -0.72, 1.04),
        f(16, 0, -0.28, 1.08),
        f(4, 0, 0.18, 1.08),
        part(put(tile(26, 14, 5), 3, -50, 0.12), '#c9b04a', '#7a6428'),
      );
      shine(c, -7, 2, 2.4, 11, 0.32);
    },
    // A knob of root with a slice off the end
    ginger: (c) => {
      paint(
        c,
        part(
          'M-56-4C-58-18-44-24-32-18C-32-38-16-50-4-42C8-38 6-24 4-16C14-28 34-30 38-18C52-16 52 2 40 6C34 18 18 14 12 6C12 24-2 34-12 28C-22 24-20 12-22 8C-34 16-52 12-56-4Z',
          '#f3dca4',
          '#b5803f',
          (c) => line(c, 'M-34-14Q-30-2-34 10M2-14Q8-4 4 10M-26-30Q-12-24 0-30M22-22Q28-12 24 6', 'rgba(130,84,36,.6)', 3),
        ),
        [
          [-10, 44],
          [28, 38],
        ].map(([x, y]) =>
          part(oval(19, 13, x, y), '#e0bc7c', '#a87838', (c) => {
            fill(c, oval(15, 9.5, x, y), '#fff3b0', '#f0cc5c', x, y, 24);
            c.lineWidth = 2;
            c.strokeStyle = 'rgba(190,130,40,.6)';
            c.stroke(oval(9, 5.5, x, y));
          }),
        ),
      );
      shine(c, -44, -8, 2.6, 6, 0.8);
    },
    // Ripe cherries on the twig
    coffee: (c) => {
      const lf = (x, y, a, l = 54) =>
        part(
          put(leafy(l, 17), x, y, a),
          '#9ad070',
          '#2f7440',
          (c) => line(c, `M${x} ${y}L${x + Math.sin(a) * l} ${y - Math.cos(a) * l}`, '#d6efa8', 2.5),
          x,
          y - 20,
          70,
        );
      paint(
        c,
        lf(-4, -14, -1.1),
        lf(4, -14, 1.1),
        cord('M0-56V2', 5, '#8a6236'),
        berry(-21, 6, 15),
        berry(22, 5, 15, '#ffa552', '#c4462a'),
        berry(0, -4, 14.5, '#ff7a5a', '#b02a2a'),
        berry(-12, 32, 16, '#ff6a58', '#9a1c2c'),
        berry(17, 32, 16),
      );
      for (const [x, y] of [
        [-21, 17],
        [22, 16],
        [-12, 44],
        [17, 44],
      ])
        dot(c, x, y, 2.5, '#5a1a16');
    },
    breadfruit: (c) => {
      paint(
        c,
        cord('M-14-40V-55', 7, '#8a6a3a'),
        part(oval(40, 42, -14, 2), '#dcea86', '#6f9a35', (c) =>
          strew(c, 30, -14, 2, 40, 42, (x, y) => dot(c, x, y, 2.8, '#567f2c')),
        ),
        part('M-4 34C-6 2 12-20 38-20C54-18 60 2 54 22C46 46 22 58 4 50C-2 47-4 42-4 34Z', '#b9cf5c', '#6f9a35'),
        part(
          'M4 34C2 8 18-12 38-12C48-10 52 4 47 20C40 38 22 48 10 44C6 42 4 40 4 34Z',
          '#fffbe0',
          '#e8d490',
          (c) => {
            fill(c, put(oval(8, 20), 26, 17, 0.6), '#f6e3a4', '#d9b45c', 26, 17, 24);
            for (const [x, y] of [
              [16, 32],
              [12, 20],
              [24, 2],
              [37, -2],
              [40, 12],
              [32, 28],
            ])
              dot(c, x, y, 2.4, '#b98a44', 4, 0.6);
          },
          24,
          0,
          60,
        ),
      );
      shine(c, -34, -16, 4, 9, 0.5);
    },
    // One whole, one opened on its white beans
    cocoa: (c) => {
      const b = 'M0-54C22-40 30-14 28 8C26 32 14 48 0 54C-14 48-26 32-28 8C-30-14-22-40 0-54Z';
      paint(
        c,
        part(put(b, -20, -4, -0.42, 0.96), '#ffb04c', '#b0431c', (c) => {
          c.save();
          c.translate(-20, -4);
          c.rotate(-0.42);
          line(c, 'M-12-36Q-20 4-10 42M0-46V46M12-36Q20 4 10 42', 'rgba(120,40,12,.55)', 3);
          c.restore();
          shine(c, -44, -14, 3, 10, -0.3);
        }),
        part(put(b, 21, 8, 0.4, 0.92), '#d98a3a', '#8a3a18'),
        part(put(b, 21, 8, 0.4, 0.7), '#fff3dc', '#dcb884'),
        each(5, (i) =>
          [-1, 1].map((k) => {
            const t = i * 12.5 - 25,
              q = k * (i % 4 ? 6.5 : 4);
            return part(
              put(oval(5.6, 7), 21 + q * 0.92 - t * 0.39, 8 + t * 0.92 + q * 0.39, 0.4),
              '#fffdf4',
              '#d3b59a',
              null,
              21 + q,
              6 + t,
              16,
            );
          }),
        ).flat(),
      );
    },
    // A tied bundle of black pods and their flower
    vanilla: (c) => {
      const p = [-0.34, -0.14, 0.05, 0.24].map((a, i) =>
        cord(put('M0 56C-5 30 5 4 0-30Q-2-42 5-52', i * 4 - 14, 0, a), 7.5, ['#6b4028', '#54301e', '#7a4a2e', '#5f3622'][i]),
      );
      const petals = each(5, (i) => part(put(leafy(27, 10.5), 24, -22, (i * TAU) / 5), '#fffff0', '#d6dc8c', null, 24, -22, 34));
      paint(
        c,
        p,
        part(put(tile(34, 11, 4), -8, 22, 0.06), '#f0cf90', '#b57f3c'),
        petals,
        part(oval(8, 8, 24, -22), '#ffd95c', '#e09a2c'),
      );
      line(c, 'M-24-26C-20 0-22 10-20 14M-6-30C-4-10-6 4-6 12', 'rgba(255,220,180,.35)', 2.5);
    },
  };
  const dishes = {
    // Two rounds straight off the heat
    bread: (c) => {
      steam(c, 0, -16);
      const round = (x, y, rx, ry, a) =>
        part(
          put(oval(rx, ry), x, y, a),
          '#ffe9b8',
          '#d3984c',
          (c) => {
            strew(c, 13, x, y, rx * 0.86, ry * 0.82, (u, v, i) =>
              dot(c, u, v, 4 + (i % 3) * 1.8, i % 2 ? 'rgba(120,62,22,.62)' : 'rgba(168,98,40,.5)', 2.4 + (i % 2), 0.2),
            );
          },
          x - 12,
          y - 10,
          rx * 1.3,
        );
      paint(c, round(3, 33, 54, 20, 0.04), round(-3, 20, 52, 20, -0.06), round(2, 6, 49, 19, 0.05));
    },
    crackers: (c) => {
      const k = (x, y, a) =>
        part(
          put(tile(54, 54, 7), x, y, a),
          '#ffe6ae',
          '#d0923f',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) dot(c, i * 15, j * 15, 2.8, 'rgba(120,68,24,.7)');
            for (let i = 0; i < 9; i++) {
              c.fillStyle = '#fff';
              c.fill(put(tile(4.4, 4.4, 1), Math.cos(i * 2.4) * (8 + i * 1.7), Math.sin(i * 2.4) * (8 + i * 1.7), i));
            }
            c.restore();
          },
          x - 12,
          y - 14,
          62,
        );
      paint(c, k(-23, -18, -0.28), k(26, -14, 0.34), k(0, 20, 0.05));
    },
    // A paper cone of beans
    lupini: (c) => {
      const b = (x, y) =>
        part(
          oval(11.5, 10.5, x, y),
          '#fff0a0',
          '#dba53a',
          (c) => {
            dot(c, x + 1, y + 1, 3, 'rgba(160,104,28,.45)');
            shine(c, x - 5, y - 4, 1.8, 3.6, 0.6);
          },
          x - 3,
          y - 4,
          19,
        );
      paint(
        c,
        [
          [-22, -22],
          [0, -26],
          [22, -22],
          [-12, -40],
          [11, -41],
          [0, -52],
        ]
          .reverse()
          .map(([x, y]) => b(x, y)),
        b(-25, -14),
        b(-3, -14),
        b(20, -13),
        part('M-39-12Q0 6 39-12L5 57Q0 60-5 57Z', '#fff7e2', '#d6b88a', (c) => {
          line(c, 'M-26-8L-4 60M26-8L4 60M0-2V60', 'rgba(196,84,58,.75)', 6);
          line(c, 'M-39-12Q0 6 39-12', 'rgba(130,90,50,.35)', 5);
        }),
      );
    },
    pancakes: (c) => {
      const cake = (y, w) =>
        part(
          put(tile(w, 19, 9), 0, y),
          '#ffe7ac',
          '#cf8a3e',
          (c) => line(c, `M-60 ${y + 4}H60`, 'rgba(150,84,28,.35)', 5),
          -14,
          y - 8,
          70,
        );
      paint(
        c,
        plate(38),
        cake(33, 88),
        cake(19, 92),
        cake(5, 86),
        part(oval(44, 15, 0, -7), '#f3bd6c', '#a8602a'),
        part(
          'M-34-8C-34-17-12-20 2-19C22-19 38-14 37-6C37 2 34 6 33 16C32 23 24 23 24 15C24 8 22 5 17 6C12 7 13 14 12 28C11 36 2 36 2 28C2 16 2 8-5 7C-12 6-12 12-13 18C-14 25-22 24-22 16C-22 6-34 4-34-8Z',
          '#f0943c',
          '#96400f',
          (c) => shine(c, -20, -8, 2.6, 8, 1.3),
          -8,
          -14,
          60,
        ),
        part(put(tile(22, 15, 4), 3, -16, -0.12), '#fff6b4', '#f0c44c'),
      );
      shine(c, 7, 20, 1.6, 7);
    },
    // A warm wrap, stuffed too full
    falafel: (c) => {
      const f = (x, y, r = 13) =>
        part(
          oval(r, r * 0.94, x, y),
          '#d9964c',
          '#7a4218',
          (c) => {
            strew(c, 9, x, y, r * 0.8, r * 0.8, (u, v, i) => dot(c, u, v, 1.7, i % 2 ? '#5a3010' : '#f3c67c'));
          },
          x - 4,
          y - 5,
          r * 1.8,
        );
      paint(
        c,
        part(
          'M-42-22C-50-34-36-44-28-38C-24-52-8-54-2-44C6-56 24-52 26-40C38-46 50-32 42-22L28-6H-28Z',
          '#c6ec7c',
          '#4f9a3c',
          (c) => line(c, 'M-34-30L-20-10M-14-44L-8-12M14-46L8-12M36-32L20-10', 'rgba(230,250,180,.7)', 3),
          0,
          -40,
          60,
        ),
        f(-19, -24),
        f(18, -25),
        f(0, -32, 14),
        part(oval(8, 8, -3, -14), '#ff8a6a', '#c0392f'),
        part('M-38-20C-26-10 26-10 38-20L20 48Q0 58-20 48Z', '#ffeec4', '#d8a35c', (c) =>
          strew(c, 8, 0, 0, 30, 22, (x, y) => dot(c, x, y, 3.4, 'rgba(168,98,40,.4)', 2.4)),
        ),
        part('M-32 6L34 0L19 52Q0 60-19 52Z', '#fffaf0', '#cfc0a4', (c) =>
          line(c, 'M-34 18L34 12M-30 32L30 26M-26 46L26 40', 'rgba(74,132,120,.65)', 5),
        ),
      );
    },
    // Pink, with a flower in it
    lemonade: (c) => {
      paint(
        c,
        cord('M4 20L22-58', 5, '#fff3d8'),
        part('M-32-38L-23 48Q0 58 23 48L32-38Z', '#ffd3c4', '#e0605c', (c) => {
          c.fillStyle = 'rgba(255,250,240,.55)';
          c.fillRect(-40, -44, 80, 18);
          for (const [x, y, a] of [
            [-10, -8, 0.3],
            [11, 2, -0.4],
            [-6, 20, 0.7],
          ]) {
            c.fillStyle = 'rgba(255,255,255,.5)';
            c.fill(put(tile(18, 18, 4), x, y, a));
          }
          line(c, 'M-34-26Q0-20 34-26', 'rgba(176,50,56,.55)', 3);
          shine(c, -20, 10, 3, 17, -0.1);
        }),
        part(oval(17, 17, -32, -34), '#fff3a0', '#f0c93c', (c) => {
          fill(c, oval(12, 12, -32, -34), '#fffde0', '#f6dc6a', -32, -34, 18);
          line(c, 'M-32-46V-22M-44-34H-20M-40-42L-24-26M-24-42L-40-26', 'rgba(255,255,255,.9)', 2.5);
        }),
        each(5, (i) => part(put(leafy(19, 9.5), 12, -28, (i * TAU) / 5 + 0.3), '#ffae7a', '#dc4030', null, 12, -28, 24)),
        part(oval(4.5, 4.5, 12, -28), '#ffe28a', '#e8a83c'),
      );
    },
    soup: (c) => {
      steam(c, -6, -24);
      paint(
        c,
        bowl('#fff6e2', '#c9ae88', '#cdeb86', '#6fa03c', '#d9864a'),
        cord('M22-6L52-42', 6, '#e3dccb'),
        part(oval(5, 5, -26, -3), '#d8f29a', '#5f9a34'),
        part(oval(5, 5, -14, 2), '#d8f29a', '#5f9a34'),
        part(oval(5, 5, 3, 3), '#d8f29a', '#5f9a34'),
      );
      line(c, 'M-16-8C-6-14 10-12 8-7C6-2-6-4-2-7', '#fffbe8', 3.5);
    },
    // One scoop, already running
    caramel: (c) => {
      paint(
        c,
        part('M-26 2L0 58L26 2Z', '#ffd996', '#c07a30', (c) => {
          for (let i = -5; i < 6; i++)
            line(c, `M${i * 11 - 30} 0L${i * 11 + 10} 60M${30 - i * 11} 0L${-10 - i * 11} 60`, 'rgba(140,76,24,.6)', 2.8);
        }),
        scoop(0, -2, 34, '#fff0c8', '#dba45c'),
        part(
          put(
            'M-24-28C-18-42 18-42 24-28C28-18 22-16 20-8C18-2 11-2 11-10C11-16 4-16 3-10C2 2-8 4-8-6C-8-14-14-14-16-10C-20-6-30-16-24-28Z',
            0,
            -9,
            0,
            0.94,
          ),
          '#e0833a',
          '#8a3c14',
          null,
          -8,
          -40,
          44,
        ),
      );
      shine(c, -10, -38, 2.8, 7, 1);
      shine(c, -26, -14, 2.4, 6, 0.3);
    },
    // A tin mug of something brown
    cocoa: (c) => {
      steam(c, 0, -36);
      paint(c, mug('#a9d4d6', '#3f7f8c', '#d3a474', '#8a5a34'));
      line(c, 'M-31 42Q0 53 31 42', 'rgba(255,255,255,.5)', 3);
    },
    // A small house with a crooked chimney
    gingerbread: (c) => {
      const wall = ['#dc9a58', '#96552a'];
      paint(
        c,
        part(put(tile(14, 26, 2), 25, -38, 0.05), ...wall),
        part('M-36-12L0-46L36-12V48H-36Z', ...wall, null, -14, -10, 90),
        part('M0-56L52-8L43 3L0-36L-43 3L-52-8Z', '#fffdf4', '#e3d3bc'),
        part('M-10 48V22Q0 10 10 22V48Z', '#8a4a28', '#5a2c14'),
        part(put(tile(15, 15, 3), -23, 14), '#ffe28a', '#e8a03c'),
        part(put(tile(15, 15, 3), 23, 14), '#ffe28a', '#e8a03c'),
      );
      line(c, 'M-36 40Q-30 34-24 40T-14 40M14 40Q20 34 26 40T36 40M-23 7V21M-30 14H-16M23 7V21M16 14H30', '#fffdf4', 3);
      for (const [x, y, s] of [
        [0, -14, '#e8574a'],
        [-14, -4, '#7fbf5a'],
        [14, -4, '#7fbf5a'],
        [-30, -14, '#e8574a'],
        [30, -14, '#e8574a'],
        [-15, -30, '#f0b53c'],
        [15, -30, '#f0b53c'],
      ])
        dot(c, x, y, 4, s);
      dot(c, 6, 36, 2, '#ffe28a');
      line(c, 'M17-51H33', '#fffdf4', 6);
    },
    noodles: (c) => {
      paint(
        c,
        bowl('#8cc0cc', '#2f6478', '#f0ab5a', '#a5501f', '#fff3d8'),
        sticks('M10-24L42-60M18-22L53-54'),
        strands('#ffe9ae', '#dba550', 'rgba(150,90,30,.75)'),
        part(oval(11, 7, -26, -20), '#fffde8', '#cfdc9a', (c) => dot(c, -26, -20, 4, '#dfe8a8', 2.4)),
        part(oval(11, 7, -9, -28), '#fffde8', '#cfdc9a', (c) => dot(c, -9, -28, 4, '#dfe8a8', 2.4)),
      );
      for (const [x, y] of [
        [8, -14],
        [17, -19],
        [24, -11],
        [14, -7],
        [-2, -10],
        [30, -17],
      ]) {
        dot(c, x, y, 3.8, '#3f7f36');
        dot(c, x, y, 1.6, '#d6f29a');
      }
    },
    // One bite gone
    jam: (c) => {
      paint(
        c,
        part(
          'M-46-22C-58-34-44-52-26-48C-10-54 14-54 28-48C46-52 58-34 46-22L44 40Q44 50 34 50H-34Q-44 50-44 40Z',
          '#f0b468',
          '#8f5222',
        ),
        part(
          'M-37-22C-48-32-38-43-24-40C-8-45 12-45 26-40C40-43 48-32 37-22L36 36Q36 42 30 42H-30Q-36 42-36 36Z',
          '#fff0c4',
          '#e3b468',
        ),
        part(
          'M-28-20C-36-32-18-36-6-32C8-38 34-34 30-18C38-8 28 4 30 16C34 32 14 36 4 30C-8 38-30 34-28 18C-36 6-24-6-28-20Z',
          '#ff6e60',
          '#a81a30',
          (c) => {
            strew(c, 16, 0, 0, 27, 26, (x, y) => dot(c, x, y, 1.9, 'rgba(90,10,24,.65)', 2.8, x));
            shine(c, -14, -18, 3.6, 9, 0.9);
            shine(c, 14, 14, 2.6, 6, 0.9);
          },
        ),
      );
    },
    // A paper tub of something very cold
    sorbet: (c) => {
      paint(
        c,
        part(put(tile(9, 44, 4), 34, -32, 0.5), '#f3d59a', '#b98444'),
        scoop(-17, -8, 22, '#ffa3a8', '#d03a5c', (c) =>
          strew(c, 9, -17, -18, 17, 14, (x, y) => dot(c, x, y, 1.6, '#4a1420', 2.4)),
        ),
        scoop(18, -8, 21, '#ffc9a0', '#f0705a'),
        scoop(1, -24, 22, '#ff8f9c', '#c02a50', (c) => strew(c, 9, 1, -34, 17, 14, (x, y) => dot(c, x, y, 1.6, '#4a1420', 2.4))),
        part('M-43-8Q0 6 43-8L30 48Q0 58-30 48Z', '#fffaf0', '#cfe0dc', (c) => {
          line(c, 'M-46 14Q0 28 46 14', '#5fa8a0', 12);
          line(c, 'M-43-8Q0 6 43-8', 'rgba(120,96,66,.25)', 5);
        }),
        part(put(leafy(18, 7), 2, -44, -0.7), '#b9e07a', '#3f8a44'),
      );
    },
    // The green bottle from the highest shelf
    cordial: (c) => {
      paint(
        c,
        part(put(tile(15, 14, 3), -12, -52), '#e8b878', '#96602c'),
        part(
          'M-20-44H-4V-28C-4-18 14-16 14 0V46Q14 55 5 55H-29Q-38 55-38 46V0C-38-16-20-18-20-28Z',
          '#b4e08a',
          '#2f7a44',
          (c) => {
            line(c, 'M-22-44H-2', 'rgba(255,255,255,.35)', 5);
            shine(c, -30, 6, 2.6, 13, 0);
          },
          -20,
          -20,
          90,
        ),
        part(put(tile(38, 28, 4), -12, 24), '#fffaf0', '#e0cda4', (c) => {
          line(c, 'M-12 34V15M-12 28L-20 22M-12 28L-4 22M-12 22L-18 16M-12 22L-6 16', '#4f8a3c', 3);
        }),
        part(
          'M20 12H54L48 50Q37 56 26 50Z',
          '#e9f8c0',
          '#8fc85a',
          (c) => {
            c.fillStyle = 'rgba(255,255,255,.6)';
            c.fillRect(16, 8, 44, 13);
            shine(c, 28, 34, 2, 8, -0.1);
          },
          32,
          20,
          50,
        ),
      );
    },
    // Dark sponge under a lot of sauce
    pudding: (c) => {
      steam(c, -40, -8);
      paint(
        c,
        plate(36),
        part(oval(43, 11, 0, 34), '#d98032', '#7a3410'),
        part('M-34 32C-38 4-28-26 0-26C28-26 38 4 34 32Q0 44-34 32Z', '#b86f3a', '#5a2a12', (c) =>
          strew(c, 20, 0, 14, 34, 24, (x, y) => dot(c, x, y, 2.4, 'rgba(50,20,8,.55)')),
        ),
        part(
          'M-28-4C-26-24-14-30 0-30C14-30 26-24 28-4C30 8 25 14 21 8C18 2 14 2 13 10C12 24 2 24 1 12C0 4-6 4-8 10C-10 18-18 16-18 8C-20 0-28 8-28-4Z',
          '#ffbe64',
          '#b5581c',
          (c) => shine(c, -13, -17, 3, 9, 0.8),
        ),
        scoop(4, -30, 15, '#fffdf0', '#e8d4a4'),
      );
    },
    // Fig halves in a crimped crust
    tart: (c) => {
      const f = (x, y, a, s = 1) => [
        part(
          put(oval(13, 15), x, y, a, s),
          '#a5719c',
          '#4b1f45',
          (c) => {
            fill(c, put(oval(10.5, 12.5), x, y, a, s), '#fff0d4', '#f0cfa4', x, y, 16);
            fill(c, put(oval(7.5, 9.5), x, y, a, s), '#ff8a78', '#b5283c', x, y, 13);
            strew(c, 9, x, y, 6 * s, 7.5 * s, (u, v) => dot(c, u, v, 1.2, '#ffe6b0'));
          },
          x - 4,
          y - 4,
          24,
        ),
      ];
      const crust =
        each(20, (i) => {
          const a = (i / 20) * TAU,
            b = ((i + 0.5) / 20) * TAU,
            e = ((i + 1) / 20) * TAU;
          return `${i ? '' : `M${Math.cos(a) * 52} ${Math.sin(a) * 52}`}Q${Math.cos(b) * 62} ${Math.sin(b) * 62} ${Math.cos(e) * 52} ${Math.sin(e) * 52}`;
        }).join('') + 'Z';
      paint(
        c,
        part(crust, '#ffdf9c', '#b9722e'),
        part(oval(43, 43), '#fff0b8', '#e0a04c'),
        each(6, (i) => f(Math.cos(i * 1.047 + 0.3) * 27, Math.sin(i * 1.047 + 0.3) * 27, i * 1.047 + 1.87)).flat(),
        f(0, 0, 0.4, 0.86),
      );
    },
    curry: (c) => {
      steam(c, 16, -26);
      paint(
        c,
        bowl('#f0b088', '#a5492c', '#ffb04a', '#b5480f', '#ffe3b4'),
        part('M-44-6C-44-24-30-32-16-30C-4-28 2-16 2-4Q-22 6-44-6Z', '#ffffff', '#ddd2ba', (c) =>
          strew(c, 18, -21, -14, 21, 13, (x, y, i) => dot(c, x, y, 3, 'rgba(160,140,104,.35)', 1.5, i)),
        ),
        [
          [15, -9],
          [31, -5],
          [18, 1],
        ].map(([x, y]) => part(oval(7.5, 6, x, y), '#ffeac0', '#b9783c', null, x - 2, y - 2, 13)),
        [
          [7, -13],
          [25, -13],
          [30, 2],
        ].map(([x, y]) => part(oval(4, 4, x, y), '#d8f29a', '#5f9a34', null, x - 1, y - 1, 8)),
        part(put(leafy(20, 7), -18, -26, 0.5), '#b9e07a', '#3f8a44'),
      );
    },
    popcorn: (c) => {
      const pop = (x, y, r = 12) =>
        part(
          puff(x, y, r, 6),
          '#fffdf0',
          '#ecd08c',
          (c) => dot(c, x + 2, y + 3, 3.4, 'rgba(214,150,60,.6)'),
          x - 3,
          y - 4,
          r * 2,
        );
      paint(
        c,
        [
          [-13, -44],
          [10, -46],
          [-28, -31],
          [-3, -33],
          [24, -33],
          [-33, -15],
          [-14, -18],
          [8, -19],
          [31, -16],
        ].map((q) => pop(...q)),
        part('M-41-10L-28 54H28L41-10Q34-4 27-10T14-10T0-10T-14-10T-27-10T-41-10Z', '#fffaf0', '#d9cbb0', (c) => {
          c.fillStyle = '#d8483c';
          for (const x of [-36, -12, 12, 36]) c.fill(P(`M${x - 6.5}-20H${x + 6.5}L${x * 0.7 + 4.5} 60H${x * 0.7 - 4.5}Z`));
        }),
      );
    },
    // Tall glass, long spoon
    sundae: (c) => {
      paint(
        c,
        cord('M14-12L34-60', 4.5, '#e3dccb'),
        part('M-16 58Q0 50 16 58Q0 63-16 58ZM-4 56V44H4V56Z', '#eef6f0', '#a9c4bc'),
        part('M-27-14C-26 14-16 40-6 46H6C16 40 26 14 27-14Z', '#fff6e0', '#e0b884', (c) => {
          line(c, 'M-30 0Q0 10 30 0', '#a5502c', 9);
          line(c, 'M-26 17Q0 26 26 17', '#8a4a80', 9);
          line(c, 'M-20 34Q0 42 20 34', '#c98a3c', 9);
          shine(c, -17, 8, 2.6, 13, -0.25);
        }),
        scoop(-12, -16, 17, '#ffe6b8', '#d9984e'),
        scoop(13, -16, 16, '#d9a6cc', '#7f3f74'),
        scoop(0, -31, 16, '#fffdf0', '#e8d4a4'),
        part('M-13-40C-10-48 10-48 13-40C15-34 9-32 8-28C6-24 2-26 2-30C0-34-4-32-5-28C-8-26-16-32-13-40Z', '#e0833a', '#8a3c14'),
        part(oval(8, 9, -1, -51), '#a5719c', '#4b1f45', (c) => {
          fill(c, oval(6, 7, -1, -51), '#ff9a86', '#b5283c', -1, -51, 9);
          for (const [x, y] of [
            [-3, -53],
            [1, -50],
            [-2, -48],
          ])
            dot(c, x, y, 1.1, '#ffe6b0');
        }),
      );
      for (const [x, y] of [
        [-20, -20],
        [-10, -22],
        [18, -22],
        [10, -18],
      ])
        dot(c, x, y, 2.4, '#8a5226', 3.2, x);
    },
    cake: (c) => {
      const candle = (x, y, s) => [
        cord(`M${x} ${y}V${y - 17}`, 5, s),
        part(put('M0 6C-6 2-4-5 0-10C4-5 6 2 0 6Z', x, y - 27), '#fff6a8', '#f0912c', null, x, y - 26, 12),
      ];
      paint(
        c,
        plate(42),
        part('M-44 0V36Q0 54 44 36V0Z', '#ffe9b8', '#d9a25c', (c) => {
          line(c, 'M-46 21Q0 39 46 21', '#c8415a', 7);
          line(c, 'M-46 26Q0 44 46 26', 'rgba(150,90,40,.35)', 3);
        }),
        part(
          'M-46-2C-46-14-24-19 0-19C24-19 46-14 46-2C46 8 45 16 39 16C32 16 34 8 28 8C22 8 24 22 16 22C8 22 11 11 4 11C-4 11-1 26-10 26C-18 26-14 11-22 9C-29 8-27 18-35 17C-45 16-46 8-46-2Z',
          '#ffe0e4',
          '#e58a9c',
          (c) => shine(c, -36, 4, 2.4, 6, 0),
        ),
        candle(-20, -5, '#7fc4c0'),
        candle(20, -5, '#f0b04c'),
        candle(0, 0, '#fff3d8'),
        berry(-33, -7, 6.5),
        berry(33, -7, 6.5),
        berry(12, 3, 6.5, '#b57fae', '#4b1f45'),
        berry(-13, 3, 6.5, '#b57fae', '#4b1f45'),
      );
    },
    juice: (c) => {
      paint(
        c,
        cord('M-4 20L-20-56', 5, '#ff8f7a'),
        cord('M10 0L28-46', 3.5, '#c99a5c'),
        part(
          'M2-42C8-58 40-64 56-40C50-42 46-40 43-35C38-42 32-42 27-37C22-44 16-44 12-39C9-42 5-43 2-42Z',
          '#ff9ab0',
          '#d23a62',
          (c) => line(c, 'M29-58L12-38M29-58L27-36M29-58L43-34', 'rgba(255,240,220,.65)', 3),
        ),
        part('M-30-30L-23 48Q0 58 23 48L30-30Z', '#fff29a', '#f0a52c', (c) => {
          c.fillStyle = 'rgba(255,255,245,.6)';
          c.fillRect(-40, -36, 80, 15);
          for (const [x, y, a] of [
            [-8, -4, 0.4],
            [10, 10, -0.3],
          ]) {
            c.fillStyle = 'rgba(255,255,255,.45)';
            c.fill(put(tile(18, 18, 4), x, y, a));
          }
          line(c, 'M-34-20Q0-14 34-20', 'rgba(190,110,20,.5)', 3);
          shine(c, -19, 14, 3, 17, -0.08);
        }),
        part('M-52-24Q-34-50-12-30L-28-6Q-44-8-52-24Z', '#fff0a0', '#e8a02c', (c) => {
          line(c, 'M-52-24Q-34-50-12-30', '#a5702a', 9);
          line(c, 'M-32-34L-28-10M-42-26L-32-12M-20-28L-26-12', 'rgba(190,110,20,.55)', 2.5);
        }),
      );
    },
    // Snapped on the edge of the table
    brittle: (c) => {
      const s = (d, nuts, x, y) =>
        part(
          d,
          '#ffd070',
          '#b5581a',
          (c) => {
            for (const [u, v, a] of nuts) {
              dot(c, u + 1, v + 1.5, 7, 'rgba(110,50,12,.55)', 9, a);
              dot(c, u, v, 6, '#ffe9bc', 8, a);
              line(
                c,
                `M${u + Math.sin(a) * 5} ${v - Math.cos(a) * 5}L${u - Math.sin(a) * 5} ${v + Math.cos(a) * 5}`,
                'rgba(180,120,60,.7)',
                2,
              );
            }
          },
          x,
          y,
          62,
        );
      paint(
        c,
        s(
          'M-54-18L-22-52L8-38L2-4L-30 8Z',
          [
            [-34, -20, 0.6],
            [-14, -36, 1.8],
            [-14, -10, 2.6],
          ],
          -30,
          -34,
        ),
        s(
          'M16-46L52-34L56 6L24 14L8-8Z',
          [
            [30, -28, 0.4],
            [40, -6, 1.9],
            [22, -4, 2.8],
          ],
          24,
          -32,
        ),
        s(
          'M-40 18L-4 2L30 20L20 52L-26 54Z',
          [
            [-20, 26, 1.2],
            [4, 18, 2.3],
            [10, 38, 0.3],
            [-12, 44, 1.9],
          ],
          -20,
          14,
        ),
      );
      shine(c, -38, -32, 2.4, 8, 0.8);
      shine(c, 48, -22, 2.2, 7, 0);
      shine(c, -30, 40, 2.2, 7, 0.2);
    },
    // Still not a subject for polite company
    pizza: (c) => {
      const bit = (x, y, a) =>
        part(
          put('M-9 5L-7-6L7-6L9 5Q0 9-9 5Z', x, y, a),
          '#fff6a0',
          '#eeb02c',
          (c) => line(c, `M${x - 3} ${y - 4}L${x - 4} ${y + 5}M${x + 3} ${y - 4}L${x + 4} ${y + 5}`, 'rgba(200,130,20,.6)', 2),
          x,
          y - 3,
          14,
        );
      paint(
        c,
        part('M-50-32C-20-46 20-46 50-32L4 55Q0 59-4 55Z', '#ffe48c', '#eb9a34', (c) => {
          strew(c, 7, 0, -10, 34, 26, (x, y) => dot(c, x, y, 6, 'rgba(224,92,40,.42)', 4));
        }),
        part(
          'M-54-32C-60-46-46-54-36-50C-14-58 14-58 36-50C46-54 60-46 54-32C48-24 40-28 34-30C12-36-12-36-34-30C-40-28-48-24-54-32Z',
          '#ffdc9a',
          '#bd7430',
          (c) => strew(c, 6, 0, -44, 50, 7, (x, y) => dot(c, x, y, 5, 'rgba(150,76,24,.4)', 3)),
        ),
        bit(-22, -15, 0.3),
        bit(16, -18, -0.4),
        bit(-2, 6, 0.1),
        bit(5, 32, -0.5),
        part(put(leafy(17, 6), 24, 2, -1.2), '#a9d86a', '#3f8a44'),
        part(put(leafy(15, 6), -12, -3, 0.9 - 2.6), '#a9d86a', '#3f8a44'),
      );
    },
    tea: (c) => {
      steam(c, 0, -26);
      paint(
        c,
        cup('#fffaf0', '#cbbfa8', '#ffc85c', '#c4761c', (c) => line(c, 'M-40 6Q0 22 40 6', '#5a93ac', 5)),
        part(oval(10, 5.5, -4, -14), '#fff3b0', '#e8bc4c'),
        part(oval(12, 7, -38, 42), '#e0bc7c', '#a87838', (c) =>
          fill(c, oval(8.5, 4.6, -38, 42), '#fff3b0', '#f0cc5c', -38, 42, 12),
        ),
      );
    },
    // Three scoops between two halves
    split: (c) => {
      paint(
        c,
        part('M-14 46H14L20 56H-20Z', '#eef6f0', '#a9c4bc'),
        part('M-56 0C-50-14-40-18-36-14C-20-2 20-2 36-14C40-18 50-14 56 0C40 22-40 22-56 0Z', '#fff29a', '#e0a83a'),
        scoop(-24, -4, 19, '#fffdf0', '#e8d4a4'),
        scoop(25, -4, 19, '#ffb3bc', '#d8546e'),
        scoop(0, -12, 21, '#c98a5a', '#6b3518'),
        part('M-14-30C-10-38 10-38 14-30C16-22 9-22 8-17C6-12 1-14 1-19C0-23-4-22-5-17C-8-14-17-22-14-30Z', '#fffdf4', '#e6d6bc'),
        berry(0, -41, 7.5),
        cord('M1-48Q4-56 11-58', 2.5, '#7a4a2a'),
        part('M-57 4C-34 20 34 20 57 4C54 30 32 48 0 48C-32 48-54 30-57 4Z', '#f3fbf4', '#a4c6bf', (c) => {
          line(c, 'M-40 10L-24 48M-20 14L-10 48M0 15V48M20 14L10 48M40 10L24 48', 'rgba(90,140,130,.35)', 3);
          shine(c, -40, 20, 3, 9, -0.5);
        }),
      );
      for (const [x, y] of [
        [-30, -14],
        [-20, -17],
        [22, -17],
        [32, -13],
      ])
        dot(c, x, y, 2.4, '#a5642c', 3.4, x);
    },
    // Noodles in a paper bowl
    satay: (c) => {
      paint(
        c,
        sticks('M10-22L38-60M18-20L50-55'),
        strands('#f8cf82', '#b5682a', 'rgba(122,66,20,.8)'),
        part('M-48-10Q0 4 48-10L34 46Q0 56-34 46Z', '#fffaf0', '#d8c8ac', (c) => {
          line(c, 'M-50 12L-38 24L-26 14L-13 27L0 16L13 27L26 14L38 24L50 12', '#d8483c', 5.5);
          line(c, 'M-50 25L-38 37L-26 27L-13 40L0 29L13 40L26 27L38 37L50 25', '#eca04a', 4);
        }),
        [
          [-22, -25, 0.5],
          [2, -34, 1.4],
          [22, -22, 2.3],
        ].map(([x, y, a]) => part(put(oval(5, 7), x, y, a), '#fff0cc', '#c98a48', null, x - 1, y - 2, 12)),
        part(put(leafy(17, 6), -8, -16, 1.1), '#b9e07a', '#3f8a44'),
      );
    },
    // Hot, in paper
    chips: (c) => {
      const chip = (x, y, a, h) =>
        part(
          put(tile(12.5, h, 3), x, y, a),
          '#fff0a8',
          '#e0962c',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            line(c, `M3-${h / 2 - 4}V${h / 2}`, 'rgba(190,116,24,.5)', 3);
            c.restore();
          },
          x,
          y - 16,
          46,
        );
      paint(
        c,
        chip(-24, -22, -0.42, 60),
        chip(24, -22, 0.4, 58),
        chip(-9, -28, -0.14, 62),
        chip(11, -28, 0.16, 60),
        chip(-30, -8, -0.6, 48),
        chip(31, -8, 0.62, 46),
        chip(-17, -14, -0.3, 54),
        chip(1, -18, 0.03, 60),
        chip(19, -13, 0.28, 52),
        part('M-44-10L-20 2L0-8L20 2L44-10L28 52Q0 60-28 52Z', '#fffaf0', '#cbbd9f', (c) => {
          for (let i = 0; i < 6; i++)
            line(
              c,
              `M${-34 + (i % 2) * 6} ${10 + i * 7.5}H${-6 - (i % 3) * 3}M4 ${10 + i * 7.5}H${30 - (i % 2) * 5}`,
              'rgba(90,74,54,.32)',
              2.6,
            );
        }),
      );
      for (const [x, y, a] of [
        [-10, -34, 0.2],
        [14, -30, 0.6],
        [-26, -20, 0.9],
        [26, -20, 0.1],
        [2, -20, 0.5],
      ]) {
        c.fillStyle = '#fff';
        c.fill(put(tile(4.4, 4.4, 1), x, y, a));
      }
    },
    // A loaf with the first slice gone
    loaf: (c) => {
      const cut = 'M-20 38V-2C-32-8-26-26-8-26H8C26-26 32-8 20-2V38Z';
      paint(
        c,
        plate(40),
        part('M-26-14C-28-32-12-38 2-36L40-30C56-26 58-10 48-4V30L10 44H-14Z', '#e0a05a', '#7a431c', (c) =>
          line(c, 'M4-34Q30-28 44-16', 'rgba(255,220,160,.4)', 5),
        ),
        part(put(cut, -12, 6), '#d3924c', '#8a4e20'),
        part(put(cut, -12, 7, 0, 0.8), '#ffeab8', '#e0ac60', (c) =>
          strew(c, 15, -12, 8, 15, 22, (x, y, i) => dot(c, x, y, i % 3 ? 1.8 : 3, 'rgba(120,64,24,.6)', i % 3 ? 2.4 : 2)),
        ),
        [
          [10, -33, 0.2],
          [29, -28, 0.25],
        ].map(([x, y, a]) =>
          part(put(oval(11, 6.5), x, y, a), '#fffbd6', '#eccb70', (c) => {
            for (let k = -1; k < 2; k++) dot(c, x + k * 3, y, 1.2, '#8a5a2a');
          }),
        ),
      );
    },
    coffee: (c) => {
      steam(c, 0, -26);
      paint(
        c,
        cup('#f0b088', '#b0502e', '#8a5230', '#3a1c0e'),
        [
          [-36, 43, 0.6],
          [-20, 48, -0.5],
        ].map(([x, y, a]) =>
          part(
            put(oval(8, 5.5), x, y, a),
            '#a5714a',
            '#4a2816',
            (c) => line(c, `M${x - 7} ${y}Q${x} ${y + 3} ${x + 7} ${y}`, '#2a140a', 2),
            x - 2,
            y - 2,
            12,
          ),
        ),
      );
      c.lineWidth = 3;
      c.strokeStyle = '#d9a066';
      c.stroke(oval(24, 5.6, 0, -13));
    },
    // Cream, shavings and all
    hotchoc: (c) => {
      paint(
        c,
        cord('M24-24L42-54', 8, '#a5602e', (c) => line(c, 'M24-26L40-53', 'rgba(255,210,150,.5)', 2.5)),
        mug('#ff9a72', '#b83a2a', '#6b3a20', '#3a1a0c'),
        part(
          'M-28-24C-36-34-26-42-18-40C-18-50-6-54 0-48C8-54 20-48 18-40C28-42 34-32 27-24Q0-14-28-24Z',
          '#fffef8',
          '#e3d0b4',
          (c) => {
            line(c, 'M-20-30Q-8-24 6-30M-6-42Q4-36 14-42', 'rgba(170,130,90,.45)', 3);
          },
        ),
      );
      for (const [x, y, a] of [
        [-16, -34, 0.4],
        [-4, -43, 1.6],
        [8, -37, 2.4],
        [16, -31, 0.9],
        [-7, -30, 2.8],
        [3, -28, 1.2],
      ])
        dot(c, x, y, 1.8, '#6b3218', 4.6, a);
    },
    tiramisu: (c) => {
      paint(
        c,
        plate(38),
        part('M-38-8L4 6V44L-38 28Z', '#fff6de', '#e8d0a0', (c) => {
          line(c, 'M-42 3L8 20', '#8f5a34', 9);
          line(c, 'M-42 22L8 39', '#8f5a34', 9);
        }),
        part('M4 6L40-10V24L4 44Z', '#f3dfb8', '#c9a56c', (c) => {
          line(c, 'M0 21L44 1', '#7a4826', 9);
          line(c, 'M0 40L44 20', '#7a4826', 9);
        }),
        part('M-38-8L-2-23L40-10L4 6Z', '#8a5230', '#4a2412', (c) =>
          strew(c, 26, 1, -9, 34, 12, (x, y, i) => dot(c, x, y, 1.6, i % 2 ? '#c08a5a' : '#2f140a')),
        ),
        [
          [-6, -14, 0.5],
          [13, -11, -0.6],
        ].map(([x, y, a]) =>
          part(
            put(oval(8, 5.5), x, y, a),
            '#a5714a',
            '#3a1c0e',
            (c) => line(c, `M${x - 7} ${y}Q${x} ${y + 3} ${x + 7} ${y}`, '#1f0d06', 2),
            x - 2,
            y - 2,
            12,
          ),
        ),
      );
    },
    // The one worth crossing the dark for
    chocolate: (c) => {
      const flakes = (x, y) => (c) =>
        strew(c, 8, x, y - 6, 15, 12, (u, v, i) => dot(c, u, v, 1.5, i % 2 ? '#d9a878' : '#2a1008', 3, i));
      paint(
        c,
        part(put(tile(12, 40, 3), 24, -36, 0.42), '#ffdf9c', '#c98a3e', (c) =>
          line(c, 'M10-30L36-18M14-42L42-30M20-54L46-42', 'rgba(150,84,28,.55)', 2.6),
        ),
        part('M-20 58Q0 48 20 58Q0 64-20 58ZM-4 54V38H4V54Z', '#eef6f0', '#a9c4bc'),
        scoop(-17, -4, 20, '#a5623a', '#421c0c', flakes(-17, -8)),
        scoop(18, -4, 19, '#a5623a', '#421c0c', flakes(18, -8)),
        scoop(0, -22, 21, '#b87044', '#4a2010', flakes(0, -28)),
        part(
          'M-15-38C-10-46 10-46 15-38C18-30 11-28 9-23C7-18 2-20 2-26C0-30-4-28-5-22C-8-18-19-28-15-38Z',
          '#7a3f22',
          '#2a1008',
          (c) => shine(c, -6, -38, 2, 6, 1.2),
        ),
        each(5, (i) => part(put(leafy(13, 5.5), -5, -44, (i * TAU) / 5), '#fffff0', '#dce09a', null, -5, -44, 16)),
        part(oval(4, 4, -5, -44), '#ffd95c', '#e09a2c'),
        part('M-42-4Q0 12 42-4C38 24 20 42 0 42C-20 42-38 24-42-4Z', '#f3fbf4', '#a4c6bf', (c) => {
          line(c, 'M-44 8Q0 24 44 8', 'rgba(110,58,30,.45)', 7);
          shine(c, -28, 16, 2.8, 9, -0.5);
        }),
      );
    },
  };
  return { FOOD_ART: foods, DISH_ART: dishes };
})();
// One of them on a canvas of its own
function picture(draw, size = 224) {
  const e = Object.assign(document.createElement('canvas'), { width: size, height: size }),
    c = e.getContext('2d');
  c.translate(size / 2, size / 2);
  c.scale(size / 142, size / 142);
  draw(c);
  return e;
}
