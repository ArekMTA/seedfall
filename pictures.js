/* A small picture of every food and every dish, drawn with the same pen as the seeds: flat, with a dark outline inside a pale rim.
   To add one, give it an entry here under its id in FOODS, DISHES or FLOPS. */
const { FOOD_ART, DISH_ART, DECK_ART, flopArt } = (() => {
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
    // A jar of it, in front of the leaves it was drawn from
    syrup: (c) => {
      const lf = (x, y, a, l) =>
        part(
          put(leafy(l, 13), x, y, a),
          '#bfe0c4',
          '#3f7f7c',
          (c) => line(c, `M${x} ${y}L${x + Math.sin(a) * l} ${y - Math.cos(a) * l}`, 'rgba(255,255,230,.45)', 3),
          x,
          y - 30,
          70,
        );
      paint(
        c,
        lf(-18, 14, -0.9, 52),
        lf(18, 14, 0.9, 52),
        lf(-12, 6, -0.45, 64),
        lf(12, 6, 0.45, 64),
        part('M-23-20H23V-12C35-8 40 1 40 13V42Q40 56 26 56H-26Q-40 56-40 42V13C-40 1-35-8-23-12Z', '#fffdf0', '#d9cfae', (c) => {
          fill(c, P('M-40 6Q-20 0 0 5T40 5V60H-40Z'), '#ffc94e', '#b55c16', -14, 12, 62);
          line(c, 'M-40 6Q-20 0 0 5T40 5', '#ffe49a', 3.5);
          for (const [x, y, r] of [
            [14, 24, 3],
            [22, 36, 2.2],
            [6, 40, 2.4],
          ])
            dot(c, x, y, r, 'rgba(255,240,180,.75)');
        }),
        part(put(tile(56, 15, 5), 0, -25), '#e6bb84', '#93592f', (c) =>
          line(c, 'M-14-33V-18M4-33V-18M18-33V-18', 'rgba(90,50,24,.35)', 2.5),
        ),
      );
      shine(c, -29, 22, 3.4, 12, 0);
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
    // Green beans in their pod
    bean: (c) => {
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
    // Out of the cherry, and roasted
    coffee: (c) => {
      const bean = (x, y, a, s = 1) =>
        part(
          put(oval(18, 25), x, y, a, s),
          '#c98a56',
          '#4a2412',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            line(c, `M2 ${-25 * s}C${-9 * s} ${-8 * s} ${9 * s} ${8 * s}-2 ${25 * s}`, '#2c1409', 5);
            c.restore();
            shine(c, x - 9 * s, y - 9 * s, 2.4, 6, a);
          },
          x - 6,
          y - 9,
          36,
        );
      const lf = (a) =>
        part(
          put(leafy(56, 17), 0, -14, a),
          '#9ad070',
          '#2f7440',
          (c) => line(c, `M0-14L${Math.sin(a) * 56} ${-14 - Math.cos(a) * 56}`, '#d6efa8', 2.5),
          0,
          -34,
          70,
        );
      paint(c, lf(-0.85), lf(0.85), bean(1, -18, 0.15), bean(-28, 16, -0.6), bean(29, 15, 0.55), bean(1, 32, 1.35));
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
    // An opened pod, with its beans dried in front
    cocoa: (c) => {
      const b = 'M0-54C22-40 30-14 28 8C26 32 14 48 0 54C-14 48-26 32-28 8C-30-14-22-40 0-54Z';
      const bean = (x, y, a) =>
        part(
          put(oval(12, 17.5), x, y, a),
          '#c8794a',
          '#5e2612',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            line(c, 'M-4.500-15Q-8 0-4.500 15M4.500-15Q8 0 4.500 15', 'rgba(50,18,8,.45)', 2.2);
            c.restore();
            shine(c, x - 5, y - 6, 2, 4.5, a);
          },
          x - 4,
          y - 6,
          26,
        );
      paint(
        c,
        part(put(b, -8, -7, 0.75, 1.02), '#ffa548', '#a83f1a'),
        part(put(b, -8, -7, 0.75, 0.76), '#fff3dc', '#dcb884'),
        each(5, (i) =>
          [-1, 1].map((k) => {
            const t = i * 13.5 - 27,
              q = k * (i % 4 ? 7.5 : 4.5),
              x = -8 + q * 0.73 - t * 0.68,
              y = -7 + t * 0.73 + q * 0.68;
            return part(put(oval(6.2, 7.6), x, y, 0.75), '#fffdf4', '#d3b59a', null, x, y - 2, 16);
          }),
        ).flat(),
        bean(43, 14, 0.5),
        bean(6, 42, 1.2),
        bean(29, 38, -0.35),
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
    // From the highland
    blueberry: (c) => {
      const b = (x, y, r, a) =>
        part(
          oval(r, r * 0.96, x, y),
          '#93abea',
          '#2b397a',
          (c) => {
            c.save();
            c.translate(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
            dot(c, 0, 0, r * 0.4, '#1c2550', r * 0.36);
            for (let i = 0; i < 5; i++) dot(c, Math.cos(i * 1.26) * r * 0.36, Math.sin(i * 1.26) * r * 0.34, r * 0.11, '#5d70b6');
            c.restore();
            shine(c, x - r * 0.48, y - r * 0.4, r * 0.13, r * 0.26, 0.6);
          },
          x - r * 0.4,
          y - r * 0.4,
          r * 1.9,
        );
      paint(
        c,
        part(put(leafy(44, 15), -8, -18, -0.7), '#b6dc7c', '#3f7f3f'),
        part(put(leafy(46, 15), 12, -18, 0.75), '#a9d274', '#3a7a3c'),
        b(-26, 2, 22, -1.2),
        b(25, -2, 21, -0.6),
        b(0, 27, 25, -1.5),
        b(-2, -13, 17, -2.1),
      );
    },
    potato: (c) => {
      const t = (d, l, k, x, y, eyes) =>
        part(
          d,
          l,
          k,
          (c) => {
            for (const [u, v] of eyes) line(c, `M${u - 5} ${v}Q${u} ${v + 4} ${u + 5} ${v}`, 'rgba(110,68,28,.75)', 3);
            shine(c, x, y, 3.5, 8, 0.8);
          },
          x,
          y,
          64,
        );
      paint(
        c,
        t('M-8-44C18-54 50-40 46-14C42 8 12 8-10 2C-34-4-32-36-8-44Z', '#e9c17e', '#a06a34', 0, -32, [
          [18, -30],
          [32, -14],
          [4, -12],
        ]),
        t('M-50 8C-52-16-24-24-4-14C16-6 20 22 6 38C-10 52-34 46-44 32Q-50 22-50 8Z', '#f4d898', '#b07a3e', -36, 4, [
          [-24, 12],
          [-6, 26],
          [-10, 0],
        ]),
        t('M14 18C26 0 52 4 54 22C56 42 32 52 18 46C6 42 6 28 14 18Z', '#eda6a0', '#9a4a58', 24, 20, [
          [36, 22],
          [26, 36],
        ]),
      );
    },
    mint: (c) => {
      const l = (x, y, a, len, light, dark) =>
        part(
          put(leafy(len, len * 0.36), x, y, a),
          light,
          dark,
          (c) => {
            const e = [x + Math.sin(a) * len * 0.86, y - Math.cos(a) * len * 0.86];
            line(c, `M${x} ${y}L${e[0]} ${e[1]}`, 'rgba(24,92,58,.6)', 3);
            for (const t of [0.3, 0.52, 0.72])
              for (const s of [-1, 1]) {
                const b = a + s * 0.8;
                line(
                  c,
                  `M${mix(x, e[0], t)} ${mix(y, e[1], t)}l${Math.sin(b) * len * 0.22} ${-Math.cos(b) * len * 0.22}`,
                  'rgba(24,92,58,.45)',
                  2,
                );
              }
          },
          x + Math.sin(a) * len * 0.4,
          y - Math.cos(a) * len * 0.5,
          len * 0.9,
        );
      paint(
        c,
        cord('M4 54Q-2 28 0 2', 6, '#8f7464'),
        l(1, 34, -1.15, 46, '#93d8a0', '#2c7c52'),
        l(1, 34, 1.15, 46, '#8ad09a', '#2a784e'),
        l(0, 12, -0.95, 58, '#a6e4a8', '#35905c'),
        l(0, 12, 0.95, 58, '#9cdea2', '#328a58'),
        l(0, 2, 0, 58, '#c4f4b4', '#45a86c'),
      );
    },
    strawberry: (c) => {
      const s = (x, y, k, a) => {
        const at = (d) => put(d, x, y, a, k);
        return [
          part(
            at('M0-20C16-30 34-20 31 0C28 22 12 38 0 43C-12 38-28 22-31 0C-34-20-16-30 0-20Z'),
            '#ff7d64',
            '#b51d2c',
            (c) => {
              c.save();
              c.translate(x, y);
              c.rotate(a);
              c.scale(k, k);
              for (const [u, v] of [
                [-17, -5],
                [0, -4],
                [17, -5],
                [-9, 9],
                [9, 9],
                [0, 23],
                [-15, 18],
                [15, 18],
              ])
                dot(c, u, v, 2.1, '#ffe39a', 3.3);
              shine(c, -23, 2, 2.6, 6, 0.1);
              c.restore();
            },
            x - 8,
            y - 10,
            46 * k,
          ),
          part(
            at('M0-14C-6-22-22-20-28-14C-24-28-12-30-4-27L0-40L5-27C12-30 24-28 28-14C22-20 6-22 0-14Z'),
            '#b8de7a',
            '#4a8a3a',
            null,
            x,
            y - 22,
            34,
          ),
        ];
      };
      paint(c, s(24, -16, 0.85, 0.35), s(-20, -4, 1.05, -0.2), s(20, 28, 0.62, 0.15));
    },
    apple: (c) => {
      const a = (x, y, r, light, dark) => [
        cord(`M${x} ${y - r * 0.7}Q${x + 1} ${y - r * 1.15} ${x + r * 0.3} ${y - r * 1.4}`, 4, '#7a5230'),
        part(
          `M${x} ${y - r * 0.72}C${x + r * 0.5} ${y - r * 1.15} ${x + r * 1.15} ${y - r * 0.6} ${x + r} ${y + r * 0.1}C${x + r * 0.9} ${y + r * 0.8} ${x + r * 0.4} ${y + r * 1.1} ${x} ${y + r * 0.92}C${x - r * 0.4} ${y + r * 1.1} ${x - r * 0.9} ${y + r * 0.8} ${x - r} ${y + r * 0.1}C${x - r * 1.15} ${y - r * 0.6} ${x - r * 0.5} ${y - r * 1.15} ${x} ${y - r * 0.72}Z`,
          light,
          dark,
          (c) => {
            dot(c, x + r * 0.5, y + r * 0.3, r * 0.5, 'rgba(255,214,110,.35)', r * 0.7, 0.4);
            line(c, `M${x - r * 0.3} ${y - r * 0.72}Q${x} ${y - r * 0.5} ${x + r * 0.3} ${y - r * 0.72}`, 'rgba(90,24,16,.5)', 3);
            shine(c, x - r * 0.55, y - r * 0.2, r * 0.12, r * 0.28, 0.3);
          },
          x - r * 0.3,
          y - r * 0.4,
          r * 1.9,
        ),
      ];
      paint(
        c,
        part(put(leafy(32, 11), 26, -36, 1.1), '#b8de7a', '#4a8a3a'),
        a(22, -10, 26, '#ffb25c', '#c03a2c'),
        a(-20, 12, 32, '#ff8266', '#a81f2a'),
      );
    },
    pinenut: (c) => {
      const n = (x, y, a) =>
        part(
          put('M0-17C9-9 11 5 7 12C4 18-4 18-7 12C-11 5-9-9 0-17Z', x, y, a),
          '#fff4d0',
          '#dcb46c',
          (c) => shine(c, x - 3, y, 1.8, 5, a),
          x - 3,
          y - 4,
          24,
        );
      paint(
        c,
        part(
          'M-14-54C12-48 26-22 22 2C18 24 4 34-12 34C-30 34-44 22-46 2C-48-22-36-46-14-54Z',
          '#b98d84',
          '#57323e',
          (c) => {
            for (let y = 0; y < 6; y++)
              for (let x = -3; x < 3; x++) {
                const X = x * 17 + (y % 2) * 8.5,
                  Y = -48 + y * 15;
                line(c, `M${X - 9} ${Y}Q${X} ${Y + 17} ${X + 9} ${Y}`, '#3c202c', 3);
                dot(c, X, Y + 5, 2.4, '#e2bd9a');
              }
          },
          -24,
          -22,
          70,
        ),
        n(22, 12, 0.7),
        n(40, 26, -0.5),
        n(4, 36, 1.3),
        n(25, 42, 0.1),
      );
    },
    // One whole, and a wedge with its seeds
    melon: (c) => {
      paint(
        c,
        part(oval(40, 35, -12, -10), '#d8e88a', '#5f8f3c', (c) => {
          for (const x of [-34, -18, -2, 14])
            line(c, `M${-12 + (x + 10) * 0.35} -46Q${x * 1.3 - 8} -10 ${-12 + (x + 10) * 0.35} 26`, 'rgba(60,110,44,.6)', 5);
          shine(c, -36, -22, 4, 9, 0.5);
        }),
        cord('M-12-44Q-10-56 2-58', 5, '#8a9a4c'),
        part('M-18 8L56 2C58 34 36 54 12 54C-6 54-18 34-18 8Z', '#cfe48c', '#6a9a40'),
        part('M-13 9L50 4C51 30 33 46 12 46C-3 46-13 30-13 9Z', '#fff3c4', '#f2c96a', (c) =>
          strew(c, 9, 17, 20, 23, 12, (x, y, i) => dot(c, x, y, 2.6, '#6b3a22', 4, i)),
        ),
      );
    },
    // Tears of it on the bark they came out of
    gum: (c) => {
      const tear = (x, y, r, a) =>
        part(
          put('M0-20C9-12 17-2 17 8C17 18 9 24 0 24C-9 24-17 18-17 8C-17-2-9-12 0-20Z', x, y, a, r),
          '#ffe08a',
          '#d9781e',
          (c) => {
            dot(c, x + 5 * r, y + 10 * r, 6 * r, 'rgba(255,240,180,.55)');
            shine(c, x - 7 * r, y + 2 * r, 2.6 * r, 6 * r, 0.3);
          },
          x - 5,
          y - 2,
          30 * r,
        );
      paint(
        c,
        cord('M-56-34Q-10-52 54-28', 17, '#8d5f40', (c) => line(c, 'M-52-36Q-10-52 50-31M-40-28Q0-42 44-24', '#5f3b28', 3)),
        cord('M20-40L34-58', 7, '#8d5f40'),
        tear(-30, -4, 1, 0.1),
        tear(29, 0, 1.12, -0.1),
        tear(0, 24, 1.3, 0.05),
      );
    },
    // The furry shell cracked open on white chunks
    baobab: (c) => {
      paint(
        c,
        cord('M-36-40Q-46-50-44-60', 6, '#7c6a44'),
        part(put(oval(27, 42), -18, -6, -0.45), '#c3c183', '#6a6c3c', (c) => {
          strew(c, 30, -18, -6, 26, 36, (x, y, i) => line(c, `M${x} ${y}l2 5`, 'rgba(240,236,180,.5)', 2));
          shine(c, -34, -14, 3.5, 9, -0.3);
        }),
        part(put(oval(28, 43), 20, 10, 0.4), '#b8b67a', '#62643a'),
        part(put(oval(20, 34), 20, 10, 0.4), '#8a5a3c', '#553324'),
        [
          [25, -12, 9],
          [12, 2, 10],
          [29, 6, 10],
          [10, 19, 10],
          [22, 25, 9],
        ].map(([x, y, r], i) =>
          part(
            put(tile(r * 2, r * 1.7, 5), x, y, i * 0.7),
            '#fffdf2',
            '#ecdcc0',
            (c) => dot(c, x + 2, y + 2, 2, '#b88a6a', 3, i),
            x - 3,
            y - 3,
            r * 2,
          ),
        ),
      );
    },
    // A slim bottle of it, and two leaves
    birch: (c) => {
      const lf = (x, y, a, s) =>
        part(
          put('M0 0C14-6 20-20 14-30C10-36 4-42 0-50C-4-42-10-36-14-30C-20-20-14-6 0 0Z', x, y, a, s),
          '#ffe27a',
          '#c7902c',
          (c) => line(c, `M${x} ${y}L${x + Math.sin(a) * 46 * s} ${y - Math.cos(a) * 46 * s}`, 'rgba(140,90,20,.55)', 2.5),
        );
      paint(
        c,
        lf(20, 34, 0.75, 0.9),
        lf(18, 46, 1.35, 0.8),
        part('M-20-34H6V-16C6-8 22-4 22 12V46Q22 56 12 56H-26Q-36 56-36 46V12C-36-4-20-8-20-16Z', '#fffdf0', '#d6ccb0', (c) => {
          fill(c, P('M-40-4Q-22-8-8-4T26-4V60H-40Z'), '#c8692c', '#521d10', -16, 6, 56);
          line(c, 'M-40-4Q-22-8-8-4T26-4', '#f0a860', 3);
          c.fillStyle = '#fff6e0';
          c.fillRect(-40, 18, 66, 24);
          line(c, 'M-28 26H-16M-4 34H10M6 25H14M-24 35H-18', '#4a3a34', 3.5);
          shine(c, -28, 10, 2.8, 6, 0);
        }),
        part(put(tile(32, 14, 4), -7, -41), '#d9a870', '#8a5430'),
      );
    },
    // A bunch of three, tied by their leaves
    radish: (c) => {
      const r = (x, y, a, s) => [
        cord(`M${x + Math.sin(-a) * 22 * s} ${y + Math.cos(a) * 22 * s}q${-a * 14} 12 ${-a * 10} 24`, 3.5, '#f6e6ea'),
        part(
          put('M0-22C18-22 24-6 20 8C16 20 6 26 0 32C-6 26-16 20-20 8C-24-6-18-22 0-22Z', x, y, a, s),
          '#ff8fa6',
          '#c22c55',
          (c) => {
            c.save();
            c.translate(x, y);
            c.rotate(a);
            c.scale(s, s);
            fill(c, P('M-22 14Q0 4 22 14L0 40Z'), '#fff6f4', '#f0c4d0', 0, 16, 26);
            shine(c, -10, -8, 3, 7, 0.4);
            c.restore();
          },
          x - 6,
          y - 8,
          34 * s,
        ),
      ];
      paint(
        c,
        part(put(leafy(46, 15), -6, -12, -0.75), '#b6dc7c', '#3f7f3f'),
        part(put(leafy(46, 15), 6, -12, 0.75), '#a9d274', '#3a7a3c'),
        part(put(leafy(50, 15), 0, -12, 0), '#c4e48a', '#4a8a42', (c) => line(c, 'M0-14V-52', 'rgba(50,100,50,.5)', 3)),
        r(-25, 6, 0.42, 0.92),
        r(25, 6, -0.42, 0.92),
        r(0, 12, 0, 1.05),
      );
    },
    // Long red berries hanging from a twig
    wolfberry: (c) => {
      const b = (x, y, a) =>
        part(
          put('M0-20C11-18 13 2 9 13C6 22-6 22-9 13C-13 2-11-18 0-20Z', x, y, a),
          '#ff9a62',
          '#c3221f',
          (c) => shine(c, x - 3, y - 6, 2.4, 6, 0.2),
          x - 3,
          y - 8,
          30,
        );
      paint(
        c,
        cord('M-52-34Q-4-52 52-30', 6, '#a07a52'),
        part(put(leafy(34, 10), -34, -40, -0.5), '#c0dc98', '#5f8a4a'),
        part(put(leafy(34, 10), 6, -44, 0.35), '#b4d488', '#557f44'),
        part(put(leafy(30, 9), 38, -36, 0.9), '#c0dc98', '#5f8a4a'),
        cord('M-32-38V-20M-10-43V-8M14-42V-22M36-36V-10', 3, '#8a9a5a'),
        b(-32, 0, 0.1),
        b(36, 10, -0.12),
        b(14, -2, 0),
        b(-10, 16, 0.05),
      );
    },
    // Blue and dusty, between needles
    juniper: (c) => {
      const b = (x, y, r) =>
        part(
          oval(r, r, x, y),
          '#a9b4dc',
          '#39406e',
          (c) => {
            line(
              c,
              `M${x} ${y + r * 0.3}l0-${r * 0.3}M${x} ${y + r * 0.3}l${r * 0.28} ${r * 0.2}M${x} ${y + r * 0.3}l-${r * 0.28} ${r * 0.2}`,
              '#262b50',
              2.4,
            );
            shine(c, x - r * 0.42, y - r * 0.4, r * 0.15, r * 0.28, 0.6);
          },
          x - r * 0.4,
          y - r * 0.4,
          r * 1.9,
        );
      const needles = each(11, (i) => {
        const t = i / 10,
          x = -42 + t * 76,
          y = 20 - t * 52;
        return [-1, 1].map((s) => part(put(leafy(33 - t * 12, 5), x, y, 0.95 + s * (0.85 - t * 0.35)), '#a8d48c', '#3f7a4c'));
      });
      paint(c, cord('M-54 26L38-28', 6, '#8a5f40'), needles.flat(), b(-22, 20, 17), b(12, 24, 19), b(-2, -8, 16), b(34, -2, 15));
    },
    // ---- the shore
    samphire: (c) => {
      const stalk = (x, y, a, s) => [
        cord(put('M0 46Q3 10 0-30', x, y, a, s), 9 * s, '#6aa048'),
        ...[
          [-1, 24, -0.7],
          [1, 12, 0.7],
          [-1, -2, -0.6],
          [1, -12, 0.6],
        ].map(([, yy, b]) =>
          cord(put(`M0 ${yy}Q${Math.sin(b) * 16} ${yy - 10} ${Math.sin(b) * 26} ${yy - 30}`, x, y, a, s), 8 * s, '#85bb58'),
        ),
        cord(put('M0-28V-44', x, y, a, s), 8 * s, '#d8627a'),
      ];
      paint(c, stalk(-22, 4, -0.35, 0.86), stalk(22, 4, 0.35, 0.86), stalk(0, 4, 0, 1));
      paint(c, part('M-24 34Q0 26 24 34L22 46Q0 38-22 46Z', '#f4dcae', '#b98a4e'));
      for (const [x, y] of [
        [-2, 22],
        [1, 4],
        [-26, 14],
        [25, 12],
      ])
        line(c, `M${x - 5} ${y}h10`, 'rgba(30,70,30,.45)', 2.4);
    },
    coconut: (c) => {
      paint(
        c,
        part(oval(40, 38, 14, -12), '#b07a48', '#4a2716', (c) => {
          line(c, 'M-20-30Q10-44 50-26M-22-12Q14-26 54-10', 'rgba(255,214,150,.3)', 3);
          dot(c, 32, -28, 4.5, '#2a130a');
          dot(c, 42, -16, 4.5, '#2a130a');
        }),
        part('M-58 8A40 40 0 0 0 22 8Z', '#a06a3c', '#4a2716', (c) => line(c, 'M-50 24Q-20 36 14 24', 'rgba(255,214,150,.3)', 3)),
        part(oval(40, 15, -18, 8), '#ffffff', '#e4dcc8'),
        part(oval(28, 9, -18, 9), '#f2efe2', '#c3bfa8'),
      );
      shine(c, -34, 6, 8, 2.6, -0.2);
    },
    seagrape: (c) => {
      const at = [
        [-16, -26],
        [4, -30],
        [22, -22],
        [-24, -8],
        [-5, -11],
        [15, -5],
        [-14, 9],
        [5, 12],
        [-5, 30],
        [10, 44],
      ];
      paint(
        c,
        cord('M4-34Q2-48 10-58', 6, '#a5703c'),
        part('M8-50C22-68 50-62 58-44C50-28 22-28 8-50Z', '#9ccf68', '#3f7a42', (c) =>
          line(c, 'M12-48Q34-52 54-44', '#c8584a', 3),
        ),
        ...at.map(([x, y], i) =>
          part(
            oval(12.5, 13, x, y),
            i % 4 === 3 ? '#b8d878' : '#c078b4',
            i % 4 === 3 ? '#5f8a3c' : '#52205a',
            (c) => shine(c, x - 4, y - 5, 2.4, 4, 0.5),
            x - 4,
            y - 5,
            20,
          ),
        ),
      );
    },
    mangoapple: (c) => {
      paint(
        c,
        part(
          each(6, (i) => put('M-11-28L0-62L11-28Z', 0, 4, (i * TAU) / 6)).reduce((a, p) => (a.addPath(p), a), new Path2D()),
          '#d2e28c',
          '#6a8c40',
        ),
        part(oval(39, 36, 0, 4), '#c4e07c', '#55843c', (c) => {
          line(c, 'M0 0Q-20-6-34-2M0 0Q20-6 34-2M0 2Q-10 22-8 38M0 2Q12 20 12 38', 'rgba(50,90,34,.35)', 3);
        }),
        cord('M0 0Q10-18 6-34', 5, '#8a5a2c'),
      );
      dot(c, 0, 1, 5, '#6b4420');
      shine(c, -19, -9, 5, 10, 0.7);
    },
  };
  // What the printer has always made
  const cube = (x, y, r) => {
    const h = r * 0.5;
    return [
      part(`M${x - r} ${y - h}L${x} ${y}V${y + r * 1.15}L${x - r} ${y + r * 0.62}Z`, '#ecd3a4', '#c9a572'),
      part(`M${x + r} ${y - h}L${x} ${y}V${y + r * 1.15}L${x + r} ${y + r * 0.62}Z`, '#dcbd8a', '#ac875a'),
      part(`M${x - r} ${y - h}L${x} ${y - r}L${x + r} ${y - h}L${x} ${y}Z`, '#fbeac6', '#e2c596'),
    ];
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
    beans: (c) => {
      const b = (x, y) =>
        part(
          oval(11.5, 10.5, x, y),
          '#dcf29a',
          '#6fae3c',
          (c) => {
            dot(c, x + 1, y + 1, 3, 'rgba(60,110,30,.4)');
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
    dumplings: (c) => {
      const d = (x, y, s = 1) =>
        part(
          put('M-19 12C-25-2-13-11-5-14Q0-24 5-14C13-11 25-2 19 12Q0 20-19 12Z', x, y, 0, s),
          '#fffbea',
          '#dcc08c',
          (c) => {
            line(
              c,
              `M${x} ${y - 14}V${y + 1}M${x - 4} ${y - 13}Q${x - 11} ${y - 7} ${x - 12} ${y + 2}M${x + 4} ${y - 13}Q${x + 11} ${y - 7} ${x + 12} ${y + 2}`,
              'rgba(160,112,56,.55)',
              2.5,
            );
          },
          x - 5,
          y - 6,
          30,
        );
      steam(c, 0, -32);
      paint(
        c,
        part(oval(56, 18, 0, 4), '#ffe0a0', '#c08a44'),
        d(-18, -12, 0.95),
        d(19, -12, 0.95),
        d(-34, 2),
        d(35, 2),
        d(0, 5, 1.1),
        part('M-56 4Q-54 12-44 16Q0 31 44 16Q54 12 56 4V34Q48 54 0 54Q-48 54-56 34Z', '#ffdf9c', '#b87e3a', (c) => {
          line(c, 'M-56 32Q0 54 56 32', 'rgba(120,72,28,.6)', 4);
          line(c, 'M-38 14V60M-19 20V60M0 22V60M19 20V60M38 14V60', 'rgba(140,86,34,.4)', 3);
        }),
      );
    },
    // The biggest one has been started
    cookies: (c) => {
      const k = (d, x, y, n) =>
        part(
          put(d, x, y),
          '#ffdf9e',
          '#c4803a',
          (c) =>
            strew(c, n, x, y, 23, 23, (u, v, i) => {
              dot(c, u + 1, v + 1.5, 4.6, 'rgba(110,56,18,.45)', 4, i);
              dot(c, u, v, 4.2, '#6b3a20', 3.6, i);
            }),
          x - 9,
          y - 11,
          48,
        );
      paint(
        c,
        k(puff(0, 0, 28, 11), -24, -24, 8),
        k(puff(0, 0, 27, 11), 27, -18, 8),
        k('M32-4C36 20 18 36-2 34C-26 34-38 14-34-6C-30-28-12-36 6-33Q5-24 14-24Q14-14 23-14Q24-5 32-4Z', -1, 21, 10),
      );
      for (const [x, y] of [
        [40, 24],
        [48, 38],
        [37, 46],
      ])
        dot(c, x, y, 2.6, '#f3cd88');
    },
    stew: (c) => {
      const flame = (x, a, h, w) =>
        part(
          put(`M0 0C${-w} 0 ${-w} ${-h * 0.45} 0 ${-h}C${w} ${-h * 0.45} ${w} 0 0 0Z`, x, 58, a),
          '#fff6b0',
          '#f0642c',
          null,
          x,
          56,
          h,
        );
      paint(
        c,
        cord('M-42-14C-40-56 40-56 42-14', 4.5, '#6c7478'),
        part('M-48-14C-52 24-32 40 0 40C32 40 52 24 48-14Z', '#7d868c', '#2c3338', (c) => shine(c, -34, 6, 3.5, 11, -0.2)),
        flame(-23, -0.2, 27, 14),
        flame(23, 0.2, 27, 14),
        flame(0, 0, 34, 17),
        part(oval(49, 15, 0, -14), '#8d969c', '#4a5358'),
        part(oval(40, 10.5, 0, -13), '#e58a44', '#8f3a16'),
        [
          [-22, -14],
          [-6, -19],
          [22, -17],
        ].map(([x, y]) => part(oval(6.5, 5, x, y), '#dcf29a', '#6fae3c', null, x - 2, y - 2, 11)),
        part(put(tile(17, 9, 4), 7, -11, 0.2), '#ffcf8a', '#c47a34'),
        part(put(leafy(15, 6), -10, -7, 1.2), '#b9e07a', '#3f8a44'),
      );
    },
    // Two wedges, one with a bite out of it
    slices: (c) => {
      const w = (x, y, a, bite) => [
        part(put(`M-38 12Q0 52 38 12L0${bite ? ' -18Q6-26 -2-34' : ''}-46Z`, x, y, a), '#cfe48c', '#5f8f3c'),
        part(put('M-31 9Q0 40 31 9L0-38Z', x, y, a), '#fff0b8', '#f0b458', (c) => {
          c.save();
          c.translate(x, y);
          c.rotate(a);
          strew(c, 8, 0, 4, 17, 15, (u, v, i) => dot(c, u, v, 2.6, '#6b3a22', 4, i));
          strew(c, 7, 0, -6, 15, 20, (u, v) => {
            c.fillStyle = '#fff';
            c.fillRect(u, v, 3.6, 3.6);
          });
          c.restore();
        }),
      ];
      paint(c, plate(38), w(-21, 4, -0.3), w(23, 10, 0.3));
    },
    // All the colours at once
    slush: (c) => {
      paint(
        c,
        cord('M8 0L24-58', 6, '#ff8f7a'),
        part('M-30-16C-34-40-14-52 0-50C14-52 34-40 30-16Z', '#fff2a8', '#f0a84c', (c) => {
          strew(c, 18, 0, -28, 26, 18, (x, y, i) => dot(c, x, y, 3.4, i % 2 ? '#ffdc7a' : '#fffbe0', 3, i));
          shine(c, -16, -36, 3.5, 8, 0.6);
        }),
        part('M-36-18H36L27 46Q0 58-27 46Z', '#fff6dc', '#e0c48c', (c) => {
          fill(c, P('M-36-18H36L32 10Q0 22-32 10Z'), '#ffe68a', '#f0a04c', -10, -12, 50);
          fill(c, P('M-32 10Q0 22 32 10L27 50Q0 60-27 50Z'), '#ffb06a', '#d8603c', -10, 16, 46);
          strew(c, 16, 0, 16, 28, 30, (x, y, i) => dot(c, x, y, 2.6, 'rgba(255,250,225,.6)', 2.6, i));
          shine(c, -23, 12, 3, 16, -0.1);
        }),
        part(oval(38, 9, 0, -18), '#fffaf0', '#d8ccb0'),
      );
    },
    porridge: (c) => {
      steam(c, -8, -26);
      paint(
        c,
        bowl('#a8c8d8', '#4c7488', '#fff4d8', '#e0c090', '#f4f0e0'),
        cord('M16-4L30-56', 7, '#e3dccb'),
        part('M-20-9C-14-16 4-16 8-9C10-3-12 0-20-9Z', '#fffdf0', '#f0dcb4'),
      );
      strew(c, 14, -4, -4, 36, 8, (x, y, i) => dot(c, x, y, 2.4, 'rgba(170,124,66,.55)', 4, i));
      line(c, 'M-34-6Q-26-1-18-5', '#d98f3c', 3.5);
    },
    // A paper bag and something to dip
    sherbet: (c) => {
      paint(
        c,
        cord('M10-6L30-56', 7, '#e8c48a'),
        part(oval(11, 14, 31, -50), '#ff9aa8', '#c8345c', (c) => shine(c, 27, -55, 2.4, 5, 0.3)),
        part('M-30-20C-20-34-8-32 0-26C10-34 24-30 30-20Z', '#fffdf4', '#f0dcd8'),
        part('M-34-20L-26-12L-17-20L-8-12L0-20L8-12L17-20L26-12L34-20L38 46Q0 58-38 46Z', '#ffe9a8', '#eab04c', (c) => {
          for (const x of [-26, -9, 9, 26]) line(c, `M${x} -18L${x * 1.14} 56`, 'rgba(232,92,92,.75)', 7);
          shine(c, -28, 14, 2.6, 13, 0);
        }),
      );
      strew(c, 9, -4, -32, 26, 7, (x, y, i) => dot(c, x, y, 2, i % 2 ? '#ffc4cc' : '#fff'));
    },
    // The one on the left has been on fire
    mallows: (c) => {
      const m = (x, y, a, light, dark, top) => [
        part(put(tile(32, 27, 9), x, y, a), light, dark, null, x - 6, y - 8, 34),
        part(put(oval(15, 6.5, 0, -11), x, y, a), top, light),
      ];
      paint(
        c,
        cord('M-46 58L4-54', 5, '#a8703c'),
        cord('M50 56L16-50', 5, '#a8703c'),
        m(-28, 18, 0.42, '#a86a3c', '#3c2018', '#6a3a22'),
        m(-13, -14, 0.42, '#f0c080', '#a8642c', '#d89a54'),
        m(38, 20, -0.31, '#fffaf0', '#f0cfa0', '#fff'),
        m(28, -12, -0.31, '#fff4dc', '#e2a860', '#f6d09a'),
      );
    },
    // Mostly green ones
    gums: (c) => {
      const g = (x, y, a, l, d) =>
        part(
          put('M-15 10C-17-10-9-16 0-16C9-16 17-10 15 10Q0 16-15 10Z', x, y, a),
          l,
          d,
          (c) => strew(c, 12, x, y, 14, 13, (u, v) => dot(c, u, v, 1.3, 'rgba(255,255,255,.75)')),
          x - 5,
          y - 7,
          26,
        );
      const green = ['#c8ee8c', '#4f9a3c'];
      paint(
        c,
        g(-26, 22, -0.3, ...green),
        g(27, 22, 0.35, '#ffb08a', '#d8482c'),
        g(0, 26, 0.05, ...green),
        g(-15, -2, 0.2, '#ff9ab0', '#c42a54'),
        g(17, -2, -0.2, ...green),
        g(2, -27, 0.1, '#ffe48a', '#e09a24'),
      );
    },
    // Straight out of the oil
    fritters: (c) => {
      const f = (x, y, a) =>
        part(
          put('M-24 2C-26-12-14-16-4-14C6-20 22-14 24-3C28 8 16 15 4 13C-8 18-22 14-24 2Z', x, y, a),
          '#ffdc8a',
          '#b8682c',
          (c) =>
            strew(c, 9, x, y, 19, 11, (u, v, i) =>
              dot(c, u, v, 2.6, i % 2 ? 'rgba(130,66,22,.5)' : 'rgba(255,244,200,.8)', 3, i),
            ),
          x - 7,
          y - 9,
          36,
        );
      steam(c, 0, -36);
      paint(
        c,
        part('M-56 22L-38 4L-20 12L0 0L22 12L40 2L56 24L36 50H-38Z', '#fffaf0', '#d8c8a8'),
        f(-22, 18, 0.1),
        f(23, 20, -0.15),
        f(0, 30, 0.05),
        f(-9, -3, -0.2),
        f(17, -6, 0.3),
      );
    },
    // Two corners gone
    rocky: (c) => {
      paint(
        c,
        part('M-50-14L-8-36L26-28Q20-18 32-16L52-8L10 20Q-4 8-14 14Z', '#9a5c38', '#4a2414', (c) => {
          strew(c, 12, 0, -10, 42, 20, (x, y, i) => {
            c.fillStyle = ['#fff6ea', '#ffd0d4', '#e8b86a'][i % 3];
            c.fill(put(tile(13, 10, 4), x, y, i));
          });
        }),
        part('M-50-14L-14 14Q-4 8 10 20V48L-50 14Z', '#7a4426', '#341509', (c) => {
          for (const [x, y, k] of [
            [-36, 6, 0],
            [-20, 22, 2],
            [-4, 26, 1],
            [-30, 20, 1],
            [2, 38, 0],
          ]) {
            c.fillStyle = ['#fff6ea', '#ffd0d4', '#e8b86a'][k];
            c.fill(put(tile(12, 11, 4), x, y, x));
          }
        }),
        part('M10 20L52-8V18L10 48Z', '#62331c', '#2a1008', (c) => {
          for (const [x, y, k] of [
            [20, 28, 1],
            [34, 14, 0],
            [45, 8, 2],
            [30, 26, 2],
          ]) {
            c.fillStyle = ['#fff6ea', '#ffd0d4', '#e8b86a'][k];
            c.fill(put(tile(10, 11, 4), x, y, x));
          }
        }),
      );
    },
    // Split, with the steam getting out
    jacket: (c) => {
      steam(c, 0, -30);
      paint(
        c,
        plate(40),
        part('M-50 14C-52-10-28-24 0-24C28-24 52-10 50 14C48 36 26 44 0 44C-26 44-48 36-50 14Z', '#c99a62', '#6e4326', (c) =>
          strew(c, 16, 0, 14, 44, 26, (x, y, i) => dot(c, x, y, 2.4, 'rgba(70,38,18,.5)', 4, i)),
        ),
        part('M-38 2C-24-20-10-12 0-20C10-12 26-20 38 2C26 16 12 10 0 18C-12 10-26 16-38 2Z', '#fffbe0', '#f0cf86', (c) =>
          line(c, 'M-24 0Q-16-8-8 0M6-4Q14-10 22-2M-6 10Q0 4 8 10', 'rgba(200,150,66,.5)', 3),
        ),
        part(put(tile(17, 12, 3), 2, -6, 0.25), '#fffac8', '#f2cc54'),
      );
    },
    // Wound up on a stick before it sets
    taffy: (c) => {
      paint(
        c,
        part(
          'M-58 34C-52 14-34 20-26 12C-14 2 8 4 18 12C32 6 50 16 58 34Q40 54 0 54Q-40 54-58 34Z',
          '#ffffff',
          '#bcd2e4',
          (c) => {
            line(c, 'M-44 34Q-20 22 0 32T44 30', '#8a3f16', 9);
            line(c, 'M-44 33Q-20 21 0 31T44 29', '#e0893c', 4);
          },
        ),
        cord('M30 30L-14-44', 6, '#e8c48a'),
        part('M-34-40C-32-58-4-62 8-46C20-30 22-10 10-4C-4 2-22-6-30-20Z', '#ffb860', '#8a3a12', (c) => {
          line(c, 'M-34-30Q-10-50 10-42M-28-16Q0-38 17-26M-14-4Q6-18 18-12', 'rgba(110,40,10,.55)', 4);
          shine(c, -18, -42, 3.4, 9, 0.9);
        }),
      );
    },
    // Hot, in a cone of newspaper
    candied: (c) => {
      const n = (x, y, a) =>
        part(put('M0-15C9-8 11 4 7 11C4 16-4 16-7 11C-11 4-9-8 0-15Z', x, y, a), '#f0b060', '#8a4418', (c) => {
          dot(c, x + 2, y + 3, 1.8, '#fff3d0');
          dot(c, x - 3, y + 6, 1.5, '#fff3d0');
          shine(c, x - 3, y - 3, 1.6, 4, a);
        });
      steam(c, 0, -40);
      paint(
        c,
        n(-22, -20, -0.5),
        n(-6, -28, 0.3),
        n(12, -27, -0.2),
        n(26, -18, 0.6),
        n(-13, -12, 1.1),
        n(4, -14, -0.9),
        n(18, -10, 0.2),
        part('M-40-14Q0 6 40-14L6 56Q0 60-6 56Z', '#fffaf0', '#cdbb9a', (c) => {
          for (let y = 2; y < 50; y += 9) line(c, `M${-30 + y * 0.5} ${y}H${-4}M4 ${y}H${30 - y * 0.5}`, 'rgba(90,74,60,.4)', 3);
          line(c, 'M-40-14Q0 6 40-14', 'rgba(120,96,66,.4)', 5);
        }),
      );
    },
    // Out of a cardboard tub
    ripple: (c) => {
      const swirl = (x, y) => (c) =>
        line(
          c,
          `M${x - 26} ${y}Q${x - 10} ${y - 16} ${x + 4} ${y - 4}T${x + 28} ${y - 8}M${x - 20} ${y - 18}Q${x - 2} ${y - 28} ${x + 16} ${y - 18}`,
          '#6a5ab8',
          6,
        );
      paint(
        c,
        part(put(tile(10, 46, 5), 33, -32, 0.5), '#f3d9a4', '#c08a4c'),
        scoop(-15, -6, 24, '#fffbf0', '#d8cbe8', swirl(-15, -8)),
        scoop(16, -8, 24, '#fffbf0', '#d8cbe8', swirl(16, -10)),
        part('M-42-8Q0 6 42-8L32 46Q0 58-32 46Z', '#a9b8ee', '#4a589c', (c) => {
          line(c, 'M-44 12Q0 26 44 12M-40 28Q0 42 40 28', '#fff6e0', 5);
          shine(c, -30, 12, 2.8, 11, -0.15);
        }),
        berry(2, -32, 8, '#93abea', '#2b397a'),
      );
    },
    fizz: (c) => {
      paint(
        c,
        cord('M4 0L18-56', 5, '#8fd0c4'),
        part('M-27-38L-21 48Q0 56 21 48L27-38Z', '#f6fff4', '#b4d8cc', (c) => {
          fill(c, P('M-30-22H30L22 56H-22Z'), '#eefad0', '#9ccb9c', -8, -8, 66);
          for (const [x, y, a] of [
            [-7, -10, 0.3],
            [9, 6, -0.3],
            [-5, 22, 0.15],
          ]) {
            c.fillStyle = 'rgba(255,255,255,.62)';
            c.fill(put(tile(18, 18, 4), x, y, a));
          }
          strew(c, 14, 0, 12, 18, 34, (x, y, i) => dot(c, x, y, 1.2 + (i % 3) * 0.6, 'rgba(255,255,255,.95)'));
          for (const [x, y] of [
            [-11, 36],
            [4, 40],
            [12, 30],
          ])
            dot(c, x, y, 5, '#39406e');
          shine(c, -17, 8, 2.6, 18, -0.07);
        }),
        part(oval(27, 7, 0, -38), '#fbfff6', '#c4dccc'),
        part(put(leafy(28, 9), -6, -36, -0.55), '#b4ecae', '#3c9a64'),
        part(put(leafy(25, 8), -4, -36, 0.35), '#a2e0a4', '#358f5c'),
      );
    },
    // A jar with the lid off
    pickles: (c) => {
      const d = (x, y, a) => [
        part(oval(13, 11, x, y), '#ffe6ec', '#f09ab2', (c) => {
          c.strokeStyle = '#d83a66';
          c.lineWidth = 4;
          c.stroke(oval(12, 10, x, y));
          line(c, `M${x - 4} ${y}h8M${x} ${y - 4}v8`, 'rgba(216,58,102,.35)', 2);
        }),
      ];
      paint(
        c,
        part('M-34-26C-42-20-42-10-42 0V36Q-42 52-26 52H26Q42 52 42 36V0C42-10 42-20 34-26Z', '#fff0f2', '#eab0c0'),
        d(-20, 32),
        d(8, 36),
        d(26, 18),
        d(-4, 12),
        d(-26, 4),
        d(18, -6),
        part('M-36-42H36V-26H-36Z', '#fffaf0', '#cbbfae', (c) => line(c, 'M-36-34H36', 'rgba(120,96,66,.4)', 3)),
      );
      line(c, 'M-35-6V34', 'rgba(255,255,255,.85)', 5);
    },
    // Two, leaning on each other
    tacos: (c) => {
      const t = (x, y, a) => [
        part(put('M-36 4C-40-20-20-38 2-38C26-38 42-18 36 4Z', x + 5, y - 7, a), '#a9d86a', '#4f8f3a'),
        ...[
          [-20, -26],
          [0, -33],
          [20, -25],
        ].map(([u, v]) =>
          part(put(oval(9, 8), x + u + 4, y + v - 2, a), '#ffdfe6', '#e0557c', (c) => dot(c, x + u + 4, y + v - 2, 5, '#fff4f4')),
        ),
        part(put(oval(6, 8), x - 9, y - 29, a + 0.4), '#c98a5a', '#6a3a22'),
        part(put(oval(6, 8), x + 12, y - 30, a - 0.4), '#c98a5a', '#6a3a22'),
        part(put('M-40 16C-42-14-22-30 0-30C22-30 42-14 40 16Q0 24-40 16Z', x, y, a), '#ffe2a0', '#d39a48', (c) =>
          strew(c, 10, x, y, 32, 18, (u, v, i) => dot(c, u, v, 2.4 + (i % 3), 'rgba(160,96,36,.35)')),
        ),
      ];
      paint(c, plate(40), t(-8, 10, -0.16), t(14, 28, 0.1));
    },
    jug: (c) => {
      paint(
        c,
        part('M-27-34L-20 46Q0 56 20 46L27-34Z', '#fff2ea', '#e9c4b6', (c) => {
          fill(c, P('M-30-14Q0-8 30-14L22 60H-22Z'), '#ff8a66', '#c0282a', -8, 0, 60);
          for (const [x, y, a] of [
            [-8, 2, 0.3],
            [9, 14, -0.4],
          ]) {
            c.fillStyle = 'rgba(255,255,255,.45)';
            c.fill(put(tile(16, 16, 4), x, y, a));
          }
          shine(c, -17, 10, 2.8, 16, -0.08);
        }),
        part(oval(27, 7, 0, -34), '#fffaf4', '#e6cfc0', null, -8, -36, 40),
        part(put(leafy(26, 9), 16, -34, 0.6), '#b6dc7c', '#3f7f3f'),
        part(put('M0-14C8-12 9 2 6 9C4 15-4 15-6 9C-9 2-8-12 0-14Z', 20, -30, -0.5), '#ff9a62', '#c3221f'),
      );
    },
    // A strip of it, already unrolling
    leather: (c) => {
      paint(
        c,
        part('M-14 28C14 20 34 34 58 20V42C34 54 10 42-14 50Z', '#ff8a5e', '#b3202c', (c) =>
          strew(c, 9, 22, 35, 32, 8, (x, y) => dot(c, x, y, 1.9, '#ffe0a8')),
        ),
        part('M-52-22C-52-38 12-38 12-22V36C12 52-52 52-52 36Z', '#ff8a5e', '#a81c2a', (c) => {
          strew(c, 14, -20, 14, 28, 26, (x, y) => dot(c, x, y, 1.9, '#ffe0a8'));
          shine(c, -42, 6, 3.5, 16, 0);
        }),
        part(oval(32, 12, -20, -22), '#ffb48a', '#d04a3a', (c) => {
          c.strokeStyle = 'rgba(140,20,30,.65)';
          c.lineWidth = 3;
          for (const k of [0.74, 0.46, 0.2]) c.stroke(oval(32 * k, 12 * k, -20, -22));
        }),
      );
    },
    // Radishes, butter-pale, in a row on bread
    toastie: (c) => {
      paint(
        c,
        plate(38),
        part(
          'M-44-22C-56-44-20-50 0-44C20-50 56-44 44-22C50 0 46 22 40 34Q0 44-40 34C-46 22-50 0-44-22Z',
          '#ffe7b4',
          '#c08a46',
          (c) =>
            fill(
              c,
              P('M-36-22C-44-36-16-42 0-36C16-42 44-36 36-22C42-2 38 18 33 27Q0 35-33 27C-38 18-42-2-36-22Z'),
              '#fff8dc',
              '#f0d494',
              -10,
              -14,
              60,
            ),
        ),
        [
          [-20, -18],
          [4, -22],
          [24, -12],
          [-24, 6],
          [0, 2],
          [22, 12],
        ].map(([x, y]) =>
          part(oval(13, 12, x, y), '#fffafa', '#f6d3dc', (c) => {
            c.strokeStyle = '#d83a66';
            c.lineWidth = 5;
            c.stroke(oval(13, 12, x, y));
            strew(c, 4, x, y, 7, 6, (u, v) => {
              c.fillStyle = '#c9b8b0';
              c.fillRect(u, v, 2.4, 2.4);
            });
          }),
        ),
      );
    },
    granola: (c) => {
      paint(
        c,
        bowl('#f6ead0', '#b99a6c', '#fffdf4', '#e8dcc0', '#c9603c'),
        [
          [-28, -6],
          [-12, -11],
          [6, -6],
          [22, -11],
          [32, -3],
          [-18, 1],
          [14, 2],
          [-2, 2],
        ].map(([x, y], i) => part(put(oval(9, 6), x, y, i), '#f0c27a', '#a8682e')),
        [
          [-22, -14],
          [0, -15],
          [25, -14],
        ].map(([x, y], i) => part(put(oval(5, 8), x, y, 0.8 - i), '#ff9a62', '#c3221f')),
        cord('M30-10L50-44', 7, '#e3dccb'),
      );
    },
    // The lid has just come off
    hotpot: (c) => {
      steam(c, -6, -34);
      paint(
        c,
        cord('M-50 6H-60M50 6H60', 9, '#b8432c'),
        part('M-52-6C-52 34-36 48 0 48C36 48 52 34 52-6Z', '#f0785a', '#8f2a20', (c) => {
          line(c, 'M-56 8Q0 32 56 8', 'rgba(255,220,190,.45)', 4);
          shine(c, -38, 18, 3.5, 10, -0.3);
        }),
        part(oval(53, 17, 0, -6), '#f58a6a', '#a83a28'),
        part(oval(44, 12, 0, -5), '#e0a050', '#7a3c16'),
        [
          [-25, -7, 0.2],
          [-4, -12, -0.3],
          [20, -10, 0.4],
          [6, 0, 0.1],
        ].map(([x, y, a]) => part(put(tile(18, 12, 5), x, y, a), '#fff0b0', '#dcae58')),
        [
          [-14, -1],
          [31, -3],
          [-34, -2],
        ].map(([x, y]) => part(oval(4.5, 4, x, y), '#8a94c4', '#39406e')),
        part(put(leafy(20, 6), 14, -8, 0.9), '#a8d48c', '#3f7a4c'),
      );
    },
    // Nobody has touched it
    jelly: (c) => {
      line(c, 'M-50-24q-8 9 0 18t0 18M-60-14q-6 7 0 13M50-24q8 9 0 18t0 18M60-14q6 7 0 13', 'rgba(255,248,230,.75)', 4);
      paint(
        c,
        plate(40),
        part(
          'M-37 36C-44 16-36 2-26-6C-32-20-22-30-13-29C-10-42 10-42 13-29C22-30 32-20 26-6C36 2 44 16 37 36Q0 48-37 36Z',
          '#ffa89c',
          '#c4203c',
          (c) => {
            line(c, 'M-26-6Q0 3 26-6M-13-29Q0-24 13-29', 'rgba(140,16,40,.4)', 4);
            line(c, 'M-14 0C-19 12-20 26-18 46M14 0C19 12 20 26 18 46M0 2V48', 'rgba(255,214,200,.4)', 4);
            strew(c, 10, 0, 18, 28, 16, (x, y) => dot(c, x, y, 1.8, 'rgba(90,8,24,.55)', 2.6));
          },
          -12,
          -18,
          70,
        ),
      );
      shine(c, -19, -14, 3.4, 8, 0.5);
      shine(c, -29, 16, 3, 9, 0.2);
    },
    // Half out of its wrapper
    trail: (c) => {
      c.save();
      c.rotate(0.42);
      paint(
        c,
        part('M-23-54Q-12-60 0-55Q12-60 23-54L25 20H-25Z', '#ffdf9e', '#b9772e', (c) => {
          strew(c, 30, 0, -22, 22, 34, (x, y, i) => dot(c, x, y, 4.6, i % 3 ? '#ffefc4' : '#7a3f22', 3, i * 0.7));
          strew(c, 12, 2, -18, 18, 30, (x, y, i) => dot(c, x, y, 1.6, 'rgba(120,68,24,.6)', 2.6, i));
        }),
        part(
          'M-31-4L-22-12L-14-3L-5-12L4-3L13-12L22-3L31-11V52L24 46L17 53L10 46L3 53L-4 46L-11 53L-18 46L-25 53L-31 47Z',
          '#8fd0c4',
          '#2f7a78',
          (c) => {
            line(c, 'M-36 38H36', 'rgba(20,70,70,.45)', 3);
            line(c, 'M-20 24L-8 8L0 17L8 5L21 24Z', '#fff3d8', 4);
            shine(c, -24, 14, 2, 9, 0);
          },
        ),
      );
      c.restore();
    },
    // The good bits are gone already
    fruit: (c) => {
      const pear = (x, y, r) => [
        part(
          oval(r, r, x, y),
          '#ff8a78',
          '#b5203a',
          (c) => strew(c, 8, x, y, r * 0.75, r * 0.75, (u, v) => dot(c, u, v, 1.5, '#4a1420', 2.2)),
          x - 3,
          y - 4,
          r * 1.7,
        ),
      ];
      const fig = (x, y, a) =>
        part(put(oval(12, 14), x, y, a), '#a5719c', '#4b1f45', (c) => {
          fill(c, put(oval(9.5, 11.5), x, y, a), '#fff0d4', '#f0cfa4', x, y, 16);
          fill(c, put(oval(6.8, 8.6), x, y, a), '#ff8a78', '#b5283c', x, y, 13);
          strew(c, 8, x, y, 5, 6.5, (u, v) => dot(c, u, v, 1.1, '#ffe6b0'));
        });
      paint(
        c,
        part(put(leafy(24, 9), -14, -30, -0.5), '#b9e07a', '#3f8a44'),
        part(put(leafy(22, 8), -10, -30, 0.35), '#c6ec7c', '#4f9a3c'),
        pear(-14, -26, 14),
        part(put(oval(8.5, 15), 14, -28, 0.7), '#c98a4a', '#5f2f14', (c) => shine(c, 10, -33, 2, 5, 0.7)),
        fig(-34, -11, -0.4),
        pear(34, -11, 13),
        fig(-3, -10, 0.3),
        part(put(oval(8, 14), 17, -8, -0.5), '#c98a4a', '#5f2f14', (c) => shine(c, 13, -13, 2, 5, -0.5)),
        part('M-19 42H19L16 55H-16Z', '#8cc0cc', '#2f6478', null, -10, 42, 40),
        part('M-55-8Q-34 0-18 1L-13 10L-3 6L2 2Q34 1 55-8C53 24 32 47 0 47C-32 47-53 24-55-8Z', '#a9d8dc', '#3f7f8c', (c) => {
          line(c, 'M-56 15Q0 42 56 15', '#fff3d8', 5);
          shine(c, -37, 13, 3.4, 9, -0.45);
        }),
      );
    },
    // Corner to corner
    sandwich: (c) => {
      const half = (x, y, s) => {
        const g = (d) => put(d, x, y, 0, s);
        return [
          part(g('M-44 0L0-34L44 0V26Q44 30 40 30H-40Q-44 30-44 26Z'), '#ffeec0', '#d99a50', null, x - 10, y, 80 * s),
          part(g('M-40-1L0-32L40-1Z'), '#fff6d8', '#eecb88', (c) => {
            c.lineWidth = 9 * s;
            c.strokeStyle = '#c07a34';
            c.stroke(g('M-46 0L0-36L46 0'));
          }),
          part(
            g('M-45 11Q-34 8-24 11T-2 11T20 11T45 11V19Q38 23 32 19Q28 28 22 19Q8 24-6 19Q-12 25-18 19Q-32 23-45 19Z'),
            '#e8a85c',
            '#9c5a20',
          ),
        ];
      };
      paint(c, plate(42), half(11, -18, 0.8), half(-5, 14, 1));
      for (const [x, y] of [
        [-14, -3],
        [2, -10],
        [12, 4],
        [-4, 7],
      ])
        dot(c, x, y, 1.8, 'rgba(180,120,60,.5)');
    },
    // Every square of it
    waffles: (c) => {
      const slice = (x, y) =>
        part(oval(11.5, 11, x, y), '#fffbd6', '#ecc968', (c) => {
          for (let k = 0; k < 3; k++) dot(c, x + Math.cos(k * 2.1) * 3, y + Math.sin(k * 2.1) * 3, 1.3, '#9a6a34');
        });
      c.save();
      c.rotate(-0.12);
      paint(
        c,
        part(oval(60, 60), '#fffaf0', '#cdbfa6'),
        part(puff(0, 0, 46, 10), '#ffdf9a', '#c8803a', (c) => {
          for (let i = -2; i < 3; i++)
            for (let j = -2; j < 3; j++) {
              if (Math.hypot(i, j) > 2.5) continue;
              c.fillStyle = 'rgba(150,84,28,.6)';
              c.fill(put(tile(14, 14, 3), i * 18, j * 18));
              if (i === 2 || (i === 1 && j === 2)) continue;
              c.fillStyle = '#b5581a';
              c.fill(put(tile(12.5, 11.5, 3), i * 18, j * 18 + 1));
              dot(c, i * 18 - 3, j * 18 - 2, 1.5, 'rgba(255,226,170,.8)', 2.8, 0.8);
            }
        }),
        slice(-19, -24),
        slice(-29, -7),
        slice(-10, -9),
        part(put(tile(18, 15, 4), 15, 6, 0.3), '#fff9c0', '#f0c44c'),
      );
      c.restore();
    },
    // One bite in, and running down the stick
    lolly: (c) => {
      c.save();
      c.rotate(0.2);
      paint(
        c,
        part(put(tile(13, 36, 6), 0, 44), '#ffe6b0', '#c08a48'),
        part(
          'M-27 22V-24C-27-60 4-62 14-54Q9-46 17-42Q14-33 24-32Q26-28 27-24V22Q27 32 20 32Q14 32 14 38Q10 45 7 38Q7 32 0 32H-18Q-27 32-27 22Z',
          '#ffe884',
          '#f0a02c',
          (c) => {
            c.fillStyle = '#f2607a';
            c.fillRect(-40, -22, 80, 26);
            c.fillStyle = '#ff9a8a';
            c.fillRect(-40, 4, 80, 60);
            line(c, 'M-12-48V26M9-28V26', 'rgba(120,30,40,.22)', 5);
            shine(c, -20, -20, 3, 17, 0.02);
          },
        ),
      );
      dot(c, 11, 54, 3.4, '#ff9a8a', 4.6);
      c.restore();
    },
    // Neither is going to last the drive
    burger: (c) => {
      const chip = (x, y, a, h) => part(put(tile(9, h, 2.5), x, y, a), '#fff0a8', '#e0962c', null, x, y - 12, 34);
      paint(
        c,
        chip(26, -20, -0.24, 48),
        chip(49, -20, 0.26, 46),
        chip(37, -26, 0.04, 52),
        chip(31, -10, -0.1, 44),
        chip(44, -10, 0.14, 44),
        part('M17-8Q38 4 59-8L53 50H23Z', '#ff8a6a', '#b8301f', (c) => line(c, 'M26 26Q38 36 50 26', '#ffe28a', 5)),
        part('M-58 36H26V42Q26 54 14 54H-46Q-58 54-58 42Z', '#ffd996', '#c07a34'),
        part(put(tile(90, 15, 7), -16, 29), '#a8683c', '#4e2510'),
        part('M-60 14H28V20L18 32L8 22H-60Z', '#ffe27a', '#eea62c'),
        part('M-62 10Q-56 22-49 13T-35 13T-21 13T-7 13T7 13T21 13T31 10V4H-62Z', '#c6ec7c', '#4f9a3c'),
        part('M-60 6C-62-30-40-36-16-36C8-36 30-30 28 6Q-16 12-60 6Z', '#ffd996', '#c07a34', (c) => {
          for (const [x, y, a] of [
            [-40, -14, 0.5],
            [-26, -26, 1.2],
            [-12, -14, 0.2],
            [2, -26, 0.9],
            [12, -10, 1.5],
            [-50, -1, 0.9],
            [-26, -4, 1.4],
          ])
            dot(c, x, y, 2, '#fffbe8', 3.4, a);
        }),
      );
      shine(c, -48, -16, 2.6, 6, 0.6);
    },
    // The end of the glass is the best part
    milkshake: (c) => {
      paint(
        c,
        cord('M6 0L24-60', 7, '#fffaf0', (c) => {
          c.setLineDash([5, 6]);
          line(c, 'M6 0L24-60', '#e8574a', 7);
          c.setLineDash([]);
        }),
        part('M-22 58Q0 48 22 58Q0 65-22 58ZM-5 56V44H5V56Z', '#eef6f0', '#a9c4bc'),
        part('M-31-20L-20 36Q-16 46 0 46Q16 46 20 36L31-20Z', '#fffbd0', '#ecc25c', (c) => {
          line(c, 'M-13-22L-8 48M0-22V48M13-22L8 48', 'rgba(200,146,44,.35)', 3.5);
          shine(c, -21, 4, 2.6, 15, -0.18);
        }),
        part(
          'M-34-18C-40-28-30-36-22-34C-24-46-8-50-2-44C6-50 20-46 18-35C28-38 38-28 33-18Q0-8-34-18Z',
          '#fffef8',
          '#e6d6bc',
          (c) => line(c, 'M-24-24Q-10-18 4-24M-12-36Q-2-31 8-37', 'rgba(170,130,90,.4)', 3),
        ),
        part(put(oval(11, 10), -20, -43), '#fffbd6', '#ecc968', (c) => {
          for (let k = 0; k < 3; k++) dot(c, -20 + Math.cos(k * 2.1) * 3, -43 + Math.sin(k * 2.1) * 3, 1.3, '#9a6a34');
        }),
        berry(-2, -49, 7.5),
      );
    },
    doughnuts: (c) => {
      const ring = (x, y, R, r) =>
        `M${x - R} ${y}A${R} ${R} 0 1 1 ${x + R} ${y}A${R} ${R} 0 1 1 ${x - R} ${y}ZM${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
      const nut = (x, y, ice, deep, bits) =>
        part(
          ring(x, y, 29, 9),
          '#ffdc98',
          '#bd7430',
          (c) => {
            const p = new Path2D(ring(x, y, 24, 12));
            fill(c, p, ice, deep, x - 9, y - 11, 44);
            for (let i = 0; i < 14; i++) {
              const a = i * 2.4,
                r = 15.5 + (i % 3) * 2.6;
              dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.5, bits[i % bits.length], 3.6, i * 1.3);
            }
            shine(c, x - 15, y - 13, 2.2, 6, 0.8);
          },
          x - 9,
          y - 11,
          50,
        );
      paint(
        c,
        nut(-25, -24, '#fff8e8', '#e8cf9c', ['#e8574a', '#5fa8a0', '#f0b53c']),
        nut(28, -16, '#8a5230', '#4a2412', ['#fff3d8', '#ffc9a0']),
        nut(-3, 25, '#ffc4d0', '#ec7a98', ['#fffef8', '#7fc4c0', '#f0b53c']),
      );
    },
    // For somebody called something else
    iced: (c) => {
      paint(
        c,
        cord('M2 10L16-62', 6, '#5fa8a0'),
        part('M-31-22L-23 48Q0 58 23 48L31-22Z', '#e8bc84', '#8a5230', (c) => {
          c.fillStyle = '#5a3018';
          c.fillRect(-40, 22, 80, 50);
          c.fillStyle = 'rgba(90,48,24,.5)';
          c.fillRect(-40, 10, 80, 14);
          for (const [x, y, a] of [
            [-13, -8, 0.3],
            [9, -6, -0.4],
            [-3, 8, 0.8],
          ]) {
            c.fillStyle = 'rgba(255,250,240,.62)';
            c.fill(put(tile(17, 17, 4), x, y, a));
          }
        }),
        part(put(tile(38, 20, 4), 0, 31, -0.03), '#fffaf0', '#d9cbb0', (c) =>
          line(c, 'M-13 34L-11 25L-7 34L-4 26M1 30Q6 23 7 29Q3 36 9 34M12 27V34M12 22V22.2', '#4a3a2a', 2.6),
        ),
        part('M-34-20C-34-44-18-48 0-48C18-48 34-44 34-20Z', '#f4fbf6', '#b4d2cb', (c) => {
          c.fillStyle = '#fff6e0';
          c.fill(P('M-26-18C-26-32-12-38 0-38C12-38 26-32 26-18Z'));
          line(c, 'M-18-22Q-6-16 6-23T22-24M-8-32Q0-28 8-33', 'rgba(170,120,70,.45)', 3);
          shine(c, -23, -33, 2.6, 7, 0.6);
        }),
        part(put(tile(74, 9, 4), 0, -20), '#f4fbf6', '#a4c6bf'),
      );
      shine(c, -21, 6, 2.6, 12, -0.12);
    },
    // From the highland
    mash: (c) => {
      steam(c, 0, -34);
      paint(
        c,
        bowl('#8fb2c4', '#3f6378', '#fff0b8', '#e6c070', '#e8eef0').slice(0, 3),
        part(
          'M-46-6C-50-22-34-24-30-30C-20-42-6-36 2-38C16-44 26-32 34-26C48-24 50-10 46-4C30 8-30 8-46-6Z',
          '#fffbe0',
          '#eccb80',
          (c) => line(c, 'M-34-12Q-22-20-12-10M10-26Q22-24 30-12M-22-24Q-14-30-6-26', 'rgba(190,140,60,.5)', 3),
        ),
        part(oval(17, 8, 2, -19), '#f0b04c', '#a5601c', (c) => shine(c, -4, -21, 4, 1.8, 0)),
        part(put(tile(13, 10, 3), 4, -24, 0.3), '#fffac8', '#f2cc54'),
      );
    },
    mintea: (c) => {
      steam(c, 0, -46);
      paint(
        c,
        part(oval(44, 11, 0, 46), '#f2d68c', '#b98332'),
        part('M-28-36C-26-6-22 20-24 42Q0 50 24 42C22 20 26-6 28-36Z', '#eef6d8', '#a8c48c', (c) => {
          fill(c, P('M-28-20H28L24 44H-24Z'), '#f0dc7c', '#b9a034', -6, -4, 60);
          for (const [x, y, a] of [
            [-8, 18, -0.6],
            [8, 26, 0.7],
            [2, 4, 0.1],
          ]) {
            c.fillStyle = '#4fa868';
            c.fill(put(leafy(22, 7), x, y, a));
          }
          line(c, 'M-26 30H26M-27 24H27', '#d8a93c', 3);
          shine(c, -18, 0, 2.6, 16, 0);
        }),
        part(oval(28, 7.5, 0, -36), '#fbfff2', '#c2d4b0'),
        part(oval(22, 5, 0, -34), '#f4e48c', '#c4a83c'),
        part(put(leafy(26, 9), 6, -34, -0.5), '#b4ecae', '#3c9a64'),
        part(put(leafy(24, 8), 8, -34, 0.6), '#a2e0a4', '#358f5c'),
      );
    },
    muffins: (c) => {
      const m = (x, y, k) => {
        const at = (d) => put(d, x, y, 0, k);
        return [
          part(
            at('M-25 4H25L18 38H-18Z'),
            '#cfe2ee',
            '#6d94ac',
            (c) => {
              for (let i = -2; i < 3; i++)
                line(c, `M${x + i * 10 * k} ${y + 4 * k}L${x + i * 7.5 * k} ${y + 38 * k}`, 'rgba(50,84,108,.45)', 3);
            },
            x,
            y + 14 * k,
            44,
          ),
          part(
            at('M-32 6C-42-8-30-20-24-22C-18-38 18-38 24-22C32-20 42-8 32 6C18 13-18 13-32 6Z'),
            '#ffe2a0',
            '#c4803a',
            (c) => {
              for (const [u, v] of [
                [-16, -8],
                [2, -19],
                [16, -5],
                [-3, -2],
                [-24, 2],
                [25, 3],
              ]) {
                dot(c, x + u * k, y + v * k, 6.4 * k, '#33407e');
                dot(c, x + (u - 2) * k, y + (v - 2) * k, 1.8 * k, 'rgba(210,222,255,.8)');
              }
            },
            x - 8,
            y - 18,
            56 * k,
          ),
        ];
      };
      paint(c, m(27, -14, 0.84), m(-18, 10, 1.05));
    },
    gnocchi: (c) => {
      const g = (x, y, a) =>
        part(
          put('M-15 0C-15-11 15-11 15 0C15 11-15 11-15 0Z', x, y, a),
          '#fff2c2',
          '#deb468',
          (c) => {
            for (const t of [-7, 0, 7])
              line(
                c,
                `M${x + Math.cos(a) * t + Math.sin(a) * 7} ${y + Math.sin(a) * t - Math.cos(a) * 7}l${-Math.sin(a) * 14} ${Math.cos(a) * 14}`,
                'rgba(176,116,44,.55)',
                2.4,
              );
          },
          x - 4,
          y - 5,
          24,
        );
      paint(
        c,
        part(oval(61, 46, 0, 8), '#fffaf0', '#cdbfa6'),
        part(oval(46, 32, 0, 7), '#ffe9a8', '#dca850'),
        g(-25, -4, 0.3),
        g(2, -14, -0.4),
        g(27, -4, 0.7),
        g(-14, 14, -0.5),
        g(14, 12, 0.2),
        g(-1, 28, 0.1),
        g(33, 15, -0.8),
        part(put(leafy(26, 9), -2, 6, -0.9), '#b4ecae', '#3c9a64'),
        part(put(leafy(25, 9), 0, 6, 0.6), '#a2e0a4', '#358f5c'),
      );
    },
    rosti: (c) => {
      paint(
        c,
        plate(26),
        part(puff(0, 8, 42, 13), '#ffdc84', '#b36a22', (c) => {
          for (let i = 0; i < 34; i++) {
            const a = i * 2.4,
              r = 6.8 * Math.sqrt(i),
              x = Math.cos(a) * r,
              y = 8 + Math.sin(a) * r,
              b = i * 1.7;
            line(
              c,
              `M${x - Math.cos(b) * 8} ${y - Math.sin(b) * 8}Q${x} ${y + 3} ${x + Math.cos(b) * 8} ${y + Math.sin(b) * 8}`,
              i % 3 ? 'rgba(255,240,180,.8)' : 'rgba(140,72,20,.6)',
              2.6,
            );
          }
        }),
        part('M-18-2C-24-16-8-24 2-20C16-26 28-12 20-2C22 8 4 12-2 7C-12 11-20 6-18-2Z', '#fffdf0', '#ecd8a4', (c) =>
          shine(c, -6, -10, 2.6, 7, 1),
        ),
        part(put(leafy(24, 8), 2, -4, 0.4), '#b4ecae', '#3c9a64'),
      );
    },
    berries: (c) => {
      const s = (x, y, a) =>
        part(
          put('M0-13C11-19 21-12 19 0C17 13 7 22 0 25C-7 22-17 13-19 0C-21-12-11-19 0-13Z', x, y, a),
          '#ff7d64',
          '#b51d2c',
          (c) => {
            for (const [u, v] of [
              [-8, -2],
              [7, -3],
              [0, 7],
              [-5, 14],
              [8, 9],
            ])
              dot(c, x + u, y + v, 1.6, '#ffe39a', 2.5);
          },
          x - 5,
          y - 6,
          30,
        );
      const b = (x, y, r = 11) =>
        part(
          oval(r, r, x, y),
          '#93abea',
          '#2b397a',
          (c) => {
            dot(c, x + 1, y - 2, r * 0.36, '#1c2550');
            shine(c, x - r * 0.5, y - r * 0.4, 1.8, 3.6, 0.6);
          },
          x - 4,
          y - 4,
          20,
        );
      const [foot, , edge] = bowl('#fff6e4', '#d8b48c', '#fff', '#eee');
      paint(
        c,
        foot,
        edge,
        b(-38, -12),
        s(-20, -24, -0.3),
        b(-2, -32, 12),
        s(20, -24, 0.35),
        b(39, -13),
        b(-26, -6, 12),
        s(2, -14, 0.1),
        b(24, -6, 12),
        part(put(leafy(24, 9), 6, -30, 0.7), '#b4ecae', '#3c9a64'),
        part('M-55-6C-40 8 40 8 55-6C53 26 32 47 0 47C-32 47-53 26-55-6Z', '#fff6e4', '#d8b48c', (c) => {
          line(c, 'M-54 12Q0 42 54 12', '#7fa8c4', 5);
          shine(c, -38, 18, 3.5, 8, -0.5);
        }),
      );
    },
    strawberries: (c) => {
      const s = (x, y, a, k = 1) =>
        part(
          put('M0-15C12-22 24-14 22 0C20 15 8 26 0 30C-8 26-20 15-22 0C-24-14-12-22 0-15Z', x, y, a, k),
          '#ff7d64',
          '#b51d2c',
          (c) => {
            for (const [u, v] of [
              [-9, -2],
              [8, -3],
              [0, 8],
              [-6, 17],
              [9, 11],
            ])
              dot(c, x + u * k, y + v * k, 1.8, '#ffe39a', 2.8);
            shine(c, x - 14 * k, y - 2, 2, 5, 0.1);
          },
          x - 6,
          y - 8,
          36,
        );
      paint(
        c,
        part('M-10 30H10L18 54H-18Z', '#f3fbf4', '#a4c6bf'),
        s(-22, -22, -0.3),
        s(20, -24, 0.3),
        s(0, -32, 0),
        part('M-42-10C-44-24-26-24-20-16C-14-28 6-26 8-16C16-28 42-24 42-10Z', '#ffffff', '#f0e0c0'),
        part('M-48-12C-36-2 36-2 48-12C46 18 26 38 0 38C-26 38-46 18-48-12Z', '#fbfff8', '#b4d2cc', (c) => {
          fill(c, P('M-50 0C-30-12-20 8 0-2C18-12 30 8 50-2V40H-50Z'), '#ff9a8a', '#c8384a', -10, 4, 50);
          line(c, 'M-40-2C-24 8-12-6 2 4S30 0 44 4', '#fff6ec', 7);
          shine(c, -34, 6, 3, 9, -0.4);
        }),
      );
    },
    toffee: (c) => {
      paint(
        c,
        cord('M8 8L36 56', 7, '#f0d8a4'),
        part(
          'M-4-44C14-56 42-44 40-14C38 14 18 28-2 24C-26 28-46 12-46-14C-46-42-22-56-4-44Z',
          '#ff7a52',
          '#8f1420',
          (c) => {
            line(c, 'M-18-44Q-4-34 12-44', 'rgba(80,8,12,.6)', 4);
            shine(c, -28, -18, 6, 14, 0.4);
            shine(c, 20, -26, 3, 7, -0.5);
            dot(c, 8, 10, 15, 'rgba(255,190,90,.35)', 7, -0.3);
          },
          -14,
          -24,
          62,
        ),
        part('M-20 20C-22 30-30 32-26 38C-14 46 18 44 22 34C22 26 14 26 16 16C4 24-8 24-20 20Z', '#f2783c', '#9c2018'),
      );
    },
    pesto: (c) => {
      paint(
        c,
        part(oval(61, 46, 0, 8), '#fffaf0', '#cdbfa6'),
        part(oval(45, 32, 0, 6), '#a9cf64', '#4f8a34'),
        part('M-34 8C-38-16-14-28 4-26C28-28 40-8 34 10C30 28-28 30-34 8Z', '#f6e69c', '#b8b44c', (c) => {
          for (let i = 0; i < 9; i++)
            line(
              c,
              `M${-34 + i * 3} ${18 - i * 3}Q${-4 + i * 2} ${-34 + i * 7} ${36 - i * 2} ${12 - i}`,
              i % 2 ? 'rgba(92,140,48,.75)' : 'rgba(255,250,200,.85)',
              3.6,
            );
          strew(c, 18, 0, 0, 30, 20, (x, y) => dot(c, x, y, 1.8, '#3f7f34'));
        }),
        ...[
          [-14, -8, 0.5],
          [12, -12, -0.4],
          [4, 6, 1.2],
          [-20, 9, -0.9],
          [22, 6, 0.2],
        ].map(([x, y, a]) => part(put('M0-9C5-5 6 3 4 7C2 10-2 10-4 7C-6 3-5-5 0-9Z', x, y, a), '#fff4d0', '#dcb46c')),
        part(put(leafy(26, 10), -1, -12, -0.7), '#b4ecae', '#3c9a64'),
        part(put(leafy(26, 10), 1, -12, 0.7), '#a2e0a4', '#358f5c'),
      );
    },
    breakfast: (c) => {
      paint(
        c,
        part(oval(62, 52, 0, 6), '#fffaf0', '#c9bba2', (c) => {
          c.strokeStyle = 'rgba(90,140,172,.7)';
          c.lineWidth = 4;
          c.stroke(oval(53, 43, 0, 6));
        }),
        part('M-42 2C-50-16-34-32-16-26C2-34 14-14 6 0C4 16-18 16-24 10C-36 14-42 10-42 2Z', '#ffffff', '#ece0c4'),
        part(oval(11, 10, -19, -9), '#ffd75c', '#ec9524', (c) => shine(c, -23, -13, 2, 4, 0.8)),
        ...each(8, (i) =>
          part(
            oval(7.5, 5.4, 22 + Math.cos(i * 2.4) * 4.2 * Math.sqrt(i), 20 + Math.sin(i * 2.4) * 3.6 * Math.sqrt(i), i),
            '#e88a4c',
            '#9c3f1c',
          ),
        ),
        part(put(tile(25, 17, 5), 24, -18, 0.3), '#ffdc84', '#b8742a', (c) =>
          line(c, 'M14-22L30-12M20-28L36-16', 'rgba(140,72,20,.5)', 2.5),
        ),
        part(put(tile(25, 17, 5), 34, -3, -0.2), '#ffe29a', '#c07c30'),
        part(put(tile(44, 12, 6), -18, 28, 0.2), '#d97c54', '#7a3018', (c) =>
          line(c, 'M-32 22L-26 30M-20 24L-14 33M-8 26L-2 35', 'rgba(70,20,8,.6)', 3),
        ),
      );
    },
    spiced: (c) => {
      steam(c, 0, -38);
      paint(
        c,
        mug('#d9604c', '#8a2420', '#f2b04c', '#b0601c'),
        part(oval(14, 5.5, -4, -26), '#fff3c4', '#e6bc64', (c) => {
          for (let i = 0; i < 5; i++) dot(c, -4 + Math.cos(i * 1.26) * 5, -26 + Math.sin(i * 1.26) * 2, 1.4, '#7a4a20');
        }),
        cord('M12-26L26-52', 7, '#a5683a'),
        part('M-20 4L-8 4L-2-7L4 4L16 4L7 12L11 25L-2 17L-15 25L-11 12Z', '#fff6e0', '#e6cfa4'),
      );
    },
    pie: (c) => {
      steam(c, 0, -32);
      paint(
        c,
        part('M-50 8H50L40 42Q0 54-40 42Z', '#a9c8d6', '#4f7d94', (c) =>
          line(c, 'M-44 26Q0 40 44 26', 'rgba(255,255,255,.5)', 4),
        ),
        part('M-56 8C-58-22-26-36 0-36C26-36 58-22 56 8C40 20-40 20-56 8Z', '#ffdf98', '#c07a30', (c) => {
          line(c, 'M-34-14Q-22-4-20 8M34-14Q22-4 20 8M-10-26Q-6-12-8 0M10-26Q6-12 8 0', 'rgba(140,76,24,.55)', 4);
          shine(c, -24, -22, 3, 10, 1.1);
        }),
        part(each(13, (i) => `${i ? '' : 'M-58 8'}q4.5 11 8.9 0`).join('') + 'V2H-58Z', '#ffe6a8', '#c98638'),
        part('M0-22C7-32 17-26 13-16C11-10 4-7 0-4C-4-7-11-10-13-16C-17-26-7-32 0-22Z', '#f28a54', '#a8402a'),
      );
    },
    crumble: (c) => {
      steam(c, -4, -30);
      paint(
        c,
        cord('M-50 6H-60M50 6H60', 9, '#e8955c'),
        part('M-54-2H54L46 38Q0 48-46 38Z', '#f5a56c', '#a8502c', (c) => shine(c, -40, 18, 3, 10, 0.2)),
        part(oval(54, 20, 0, -3), '#ffc98c', '#b8653a'),
        part(oval(47, 15, 0, -4), '#8a4a86', '#3c1c50'),
        ...each(24, (i) => {
          const a = i * 2.4,
            r = Math.sqrt((i + 0.5) / 24);
          return part(
            oval(7 + (i % 3) * 1.5, 5 + (i % 2), -4 + Math.cos(a) * r * 37, -7 + Math.sin(a) * r * 11, a),
            i % 4 ? '#ffe2a0' : '#f2c478',
            '#b8762e',
          );
        }),
        ...[
          [30, 3],
          [-34, 0],
          [12, 6],
        ].map(([x, y]) => part(oval(5.5, 5, x, y), '#93abea', '#2b397a')),
      );
    },
    mintchoc: (c) => {
      const chips = (x, y, r) => (c) =>
        strew(c, 11, x, y - 6, r * 0.85, r * 0.8, (u, v, i) => {
          c.fillStyle = '#4a2414';
          c.fill(put(tile(7, 4.5, 1), u, v, i * 1.3));
        });
      paint(
        c,
        part('M-23 2H23L2 60Q0 62-2 60Z', '#ffd68a', '#b8702c', (c) =>
          line(c, 'M-24 6L8 48M-10 2L14 34M6 2L18 18M24 6L-8 48M10 2L-14 34M-6 2L-18 18', 'rgba(130,70,22,.55)', 2.6),
        ),
        scoop(0, -26, 23, '#d2f8dc', '#69bd94', chips(0, -28, 23)),
        scoop(0, 4, 28, '#c4f2d2', '#5db289', chips(0, -2, 28)),
        part(put(tile(9, 30, 3), 20, -48, 0.45), '#a5663c', '#4a2414'),
      );
    },
    // One of the squares is already somewhere else
    bar: (c) => {
      c.save();
      c.rotate(-0.38);
      paint(
        c,
        part('M-31-52H-10V-34H10V-52H31V26H-31Z', '#a5623a', '#421c0c', (c) => {
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 4; j++) {
              if (i === 1 && !j) continue;
              const x = i * 20.6 - 20.6,
                y = j * 18 - 43;
              c.fillStyle = 'rgba(255,196,140,.28)';
              c.fill(put(tile(15, 12.5, 2.5), x, y));
              c.fillStyle = '#7a4224';
              c.fill(put(tile(12.5, 10, 2), x + 1, y + 1));
            }
        }),
        part('M-39 4L-30-7L-20 3L-10-8L1 2L11-9L21 2L31-7L39 1V20H-39Z', '#ffffff', '#b8c4c8', (c) =>
          line(c, 'M-24 6L-20 18M-4 4L0 18M18 5L14 18', 'rgba(110,126,134,.45)', 2.6),
        ),
        part('M-38 13Q0 7 38 13V50Q0 57-38 50Z', '#f0787a', '#a02440', (c) => {
          line(c, 'M-42 22Q0 16 42 22M-42 43Q0 49 42 43', '#ffdf9c', 3.5);
          for (const x of [-15, 0, 15]) dot(c, x, 32, 5, '#ffe9bc', 7, 0.5);
        }),
      );
      c.restore();
      paint(
        c,
        part(put(tile(18, 15, 3), 42, 30, 0.5), '#b87044', '#4a2010', (c) => dot(c, 39, 26, 2, 'rgba(255,220,180,.6)', 4, 1)),
      );
    },
    // It was for everyone
    gateau: (c) => {
      const edge = 'M-48-6V26Q-44 46 0 46Q44 46 48 26V-6Z';
      paint(
        c,
        plate(42),
        part(edge, '#a5623a', '#421c0c', (c) => line(c, 'M-50 12Q0 34 50 12', '#ffe9c4', 5)),
        part(oval(48, 17, 0, -7), '#9c5a34', '#45200e'),
        // Where the slice was
        part('M2-8L-16 9V43Q2 49 26 43V8Z', '#fff6e4', '#d9c7a8'),
        part('M2-8L-16 9V43L2 27Z', '#8a4c28', '#5a2a12', (c) => line(c, 'M4 9L-18 26', '#ffe9c4', 5)),
        part('M2-8L26 8V43L2 27Z', '#b06c3e', '#74391a', (c) => line(c, 'M0 8L28 26', '#ffe9c4', 5)),
        [
          [-34, -10],
          [-19, -17],
          [2, -20],
          [23, -17],
          [37, -9],
        ].map(([x, y]) => berry(x, y, 6.8)),
        cord('M48 60L30 22', 5, '#dfe6e6'),
        part(put('M-6 8Q-8-2-7-12H-3V-3H-1.5V-12H1.5V-3H3V-12H7Q8-2 6 8Q0 14-6 8Z', 27, 16, -0.44), '#ffffff', '#a9b8bb'),
      );
      shine(c, -39, 14, 2.6, 8, 0.05);
    },
    // ---- the shore
    seachips: (c) => {
      paint(
        c,
        ...[
          [-30, -24, -0.5],
          [-8, -38, 0.2],
          [16, -34, -0.2],
          [34, -20, 0.6],
        ].map(([x, y, a]) =>
          part(put(oval(20, 13), x, y, a), '#a8d070', '#4c7c38', (c) => {
            line(c, `M${x - 14} ${y}Q${x} ${y - 7} ${x + 14} ${y}`, 'rgba(30,70,30,.4)', 2.5);
            dot(c, x - 5, y + 4, 2, '#fff');
            dot(c, x + 6, y - 3, 2, '#fff');
          }),
        ),
        part('M-40-20L-32 52H32L40-20L28-12L16-20L4-12L-8-20L-20-12L-30-20Z', '#a8e0e4', '#3f8a9c', (c) => {
          line(c, 'M-44 10Q0 0 44 10', '#fffaf0', 12);
          line(c, 'M-30 42H30', 'rgba(255,255,255,.4)', 4);
        }),
      );
      shine(c, -25, 26, 3, 9, 0.05);
    },
    focaccia: (c) => {
      paint(
        c,
        part(put(tile(112, 20, 9), 0, 40), '#d8a868', '#8a5a30', (c) => line(c, 'M-44 40H46', 'rgba(90,50,20,.3)', 3)),
        part('M-50 32C-58 4-46-26-22-30Q0-38 24-30C48-26 58 6 50 32Q0 42-50 32Z', '#ffe0a0', '#c8843c', (c) => {
          for (const [x, y] of [
            [-28, -8],
            [-4, -16],
            [22, -10],
            [-16, 14],
            [12, 10],
            [36, 14],
            [-38, 18],
          ])
            dot(c, x, y, 7, 'rgba(150,84,30,.45)', 4.5);
          for (const [x, y, a] of [
            [-30, -12, 0.4],
            [0, -20, -0.4],
            [24, -2, 0.9],
            [-10, 8, -0.9],
            [14, 20, 0.2],
          ]) {
            line(
              c,
              `M${x - Math.cos(a) * 11} ${y - Math.sin(a) * 11}L${x + Math.cos(a) * 11} ${y + Math.sin(a) * 11}`,
              '#4f8038',
              5,
            );
            dot(c, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 3, '#c9506a');
          }
          strew(c, 12, 0, 2, 42, 28, (x, y) => dot(c, x, y, 2, '#fff'));
        }),
      );
      steam(c, 0, -36);
    },
    grapeice: (c) => {
      paint(
        c,
        part(put(tile(15, 34, 6), 0, 44), '#f6d9a4', '#c08c4e'),
        part('M-27 30V-26C-27-66 27-66 27-26V30Q27 38 18 38H-18Q-27 38-27 30Z', '#d9a0e0', '#6a2c80', (c) => {
          line(c, 'M-10-36V22M10-36V22', 'rgba(70,20,90,.35)', 5);
          dot(c, 16, -18, 6, 'rgba(90,26,100,.6)');
          dot(c, -4, 4, 6, 'rgba(90,26,100,.6)');
          dot(c, 14, 20, 5, 'rgba(90,26,100,.6)');
        }),
        part('M27-44A14 14 0 0 1 6-54Q24-62 30-46Z', '#fffaf0', '#d8c8dc'),
      );
      shine(c, -18, -24, 3.5, 13, 0.1);
      dot(c, -22, 50, 5, '#8a4a9c', 3);
    },
    macaroons: (c) => {
      const one = (x, y, s) =>
        part(
          put(puff(0, 0, 23, 11), x, y, x, s),
          '#fff4d8',
          '#cf9a54',
          (c) =>
            strew(c, 16, x, y, 20 * s, 18 * s, (a, b, i) =>
              line(c, `M${a - 3} ${b - 2}l6 ${i % 2 ? 4 : -2}`, i % 3 ? 'rgba(255,255,255,.9)' : 'rgba(150,92,40,.5)', 2.4),
            ),
          x - 7,
          y - 8,
          36 * s,
        );
      paint(
        c,
        plate(36),
        one(-28, 18, 0.95),
        one(28, 18, 0.95),
        one(0, 24, 0.95),
        one(-14, -8, 0.95),
        one(15, -8, 0.95),
        one(0, -32, 0.9),
      );
    },
    ricepudding: (c) => {
      paint(c, bowl('#9fd8dc', '#2f7c90', '#fffdf2', '#e4d8b4', 'rgba(255,255,255,.55)'));
      strew(c, 16, 0, -5, 38, 8, (x, y, i) => line(c, `M${x - 3} ${y}l6 ${i % 2 ? 1.5 : -1.5}`, 'rgba(190,164,104,.6)', 2.6));
      line(c, 'M-22-6C-6-14 2 2 14-6Q22-10 24-4', '#c9803a', 4.5);
      steam(c, 0, -22);
    },
    sourfruit: (c) => {
      const wedge = (x, y, a) =>
        part(put('M-26 0C-22 22 22 22 26 0Q0-12-26 0Z', x, y, a), '#e6f2a8', '#8cb850', (c) => {
          strew(c, 8, x, y + 5, 16, 6, (p, q, i) => dot(c, p, q, 2.2, i % 2 ? '#d8402c' : '#fff'));
        });
      paint(
        c,
        plate(36),
        wedge(-26, 16, -0.25),
        wedge(26, 16, 0.25),
        wedge(0, 24, 0),
        wedge(-12, -4, -0.5),
        wedge(16, -6, 0.45),
        part(oval(16, 7, 2, -34), '#f06a48', '#a82a20'),
        part('M-14-34C-12-18 16-18 18-34Z', '#fffaf0', '#cdbfa6'),
      );
      strew(c, 9, 2, -35, 11, 3.5, (x, y) => dot(c, x, y, 1.6, '#ffe9c8'));
    },
    greencurry: (c) => {
      paint(c, bowl('#5a4a6a', '#241a34', '#c6dc88', '#6a9444', 'rgba(255,214,120,.7)'));
      line(c, 'M-30-6Q-14-14 0-6T32-6', '#fffdf0', 4);
      paint(
        c,
        part(oval(10, 7, -20, -10), '#d8ec9c', '#86ae4c'),
        part(oval(10, 7, 18, -8), '#d8ec9c', '#86ae4c'),
        part(put(leafy(30, 9), 2, -4, 0.5), '#8fca60', '#37733a'),
        part(put(leafy(26, 8), -2, -4, -0.55), '#8fca60', '#37733a'),
      );
      line(c, 'M28-4L36-16M26-2L40-8', '#4f8038', 5);
      steam(c, -8, -38);
    },
    pbj: (c) => {
      const slice = (x, y, a) =>
        part(
          put('M-34 34V-8C-50-20-42-44-20-42H20C42-44 50-20 34-8V34Q34 38 30 38H-30Q-34 38-34 34Z', x, y, a, 0.86),
          '#ffeec6',
          '#d8a25c',
          null,
          x - 10,
          y - 14,
          70,
        );
      paint(
        c,
        slice(-12, -8, -0.16),
        part('M-38 22C-44 34-26 40-20 30C-14 44 2 44 6 32C14 42 30 36 28 22Z', '#c070bc', '#54205e', null, -14, 24, 50),
        cord('M-32 20Q0 30 30 16', 9, '#cf8f4a'),
        slice(16, 6, 0.14),
      );
      line(c, 'M0-6Q18-12 34-2', 'rgba(160,100,40,.35)', 4);
      dot(c, -28, 46, 4.5, '#7a3484', 5.5);
      shine(c, -2, -14, 8, 3, 0.2);
    },
    colada: (c) => {
      paint(
        c,
        cord('M14-20L30-58', 6, '#f2607a'),
        part(
          'M-30-28C-34 0-20 10-10 20C-4 28-8 40-20 46Q0 54 20 46C8 40 4 28 10 20C20 10 34 0 30-28Z',
          '#fffbe0',
          '#e8c060',
          (c) => {
            line(c, 'M-20-4Q0 4 20-4', 'rgba(255,255,255,.7)', 4);
          },
        ),
        part(oval(30, 9, 0, -28), '#fffef2', '#ead89a'),
        part('M-44-34L-14-60L6-30Q-20-44-44-34Z', '#ffd95c', '#f0872c', (c) =>
          line(c, 'M-14-58L-22-38M-14-58L-8-36', 'rgba(160,50,30,.45)', 2.6),
        ),
        cord('M-14-58L-4-24', 3, '#c98d4f'),
        part(oval(7, 7, 20, -34), '#f0584a', '#a01f2a'),
      );
      shine(c, -20, -8, 3, 9, -0.2);
    },
    bounty: (c) => {
      const bar = (x, y, a, open) =>
        part(put(tile(66, 28, 12), x, y, a), '#a8643a', '#3e1a10', (c) => {
          line(c, `M${x - 24} ${y - 7}q8-5 16 0t16 0t16 0`, 'rgba(255,214,170,.35)', 3);
          if (open) return;
        });
      paint(
        c,
        plate(38),
        bar(-6, 20, 0.1),
        bar(-10, -8, -0.12),
        part(oval(10, 14, 24, -12, -0.1), '#5a2a18', '#2e120a'),
        part(oval(7.5, 11, 25, -12, -0.1), '#ffffff', '#e6dfd0'),
      );
      strew(c, 9, 25, -12, 5, 8, (x, y, i) => line(c, `M${x - 2} ${y}l4 ${i % 2 ? 2 : -2}`, 'rgba(170,150,120,.7)', 1.8));
      strew(c, 7, 34, 32, 14, 6, (x, y, i) => line(c, `M${x - 3} ${y}l6 ${i % 2 ? 2 : -2}`, '#ffffff', 3));
    },
    bottle: (c) => {
      c.rotate(0.35);
      paint(
        c,
        part(put(tile(17, 18, 4), 0, -52), '#d9a566', '#8a5a30'),
        part('M-11-44H11V-26C30-18 32-6 32 8V42Q32 54 20 54H-20Q-32 54-32 42V8C-32-6-30-18-11-26Z', '#d4f2ea', '#5ba39a', (c) => {
          const p = put(tile(32, 46, 4), 0, 20, -0.12);
          fill(c, p, '#fff6dc', '#dcbf88', -4, 10, 40);
          line(c, 'M-10 8L10 5M-9 18L11 15M-8 28L6 26', 'rgba(90,60,40,.6)', 3);
          dot(c, 8, 36, 4, '#d8402c');
        }),
      );
      shine(c, -22, 14, 3.5, 15, 0.05);
      shine(c, -5, -35, 2, 5);
    },
    // ---- the silly ones
    scale: (c) => {
      paint(
        c,
        part('M-52-22C-36 10 20 18 44-20L40-34L50-38L56-22C48 16 10 42-22 30C-42 22-54 2-58-16Z', '#fff29a', '#e0a02c', (c) => {
          line(c, 'M-52-12C-32 16 18 26 50-20', 'rgba(170,110,20,.45)', 3.5);
          dot(c, 47, -38, 8, '#7a5a2a', 5, 0.2);
          dot(c, -56, -19, 5, '#7a5a2a');
        }),
        part(put(tile(118, 20, 3), 0, 45), '#ffe9b0', '#d0a050', (c) => {
          for (let i = 0; i < 12; i++) line(c, `M${i * 10 - 55} 34V${i % 5 ? 41 : 46}`, '#5a3a1a', 2.4);
        }),
      );
    },
    letters: (c) => {
      const G = {
        H: 'M-4-6V6M4-6V6M-4 0H4',
        E: 'M4-6H-4V6H4M-4 0H2',
        L: 'M-4-6V6H4',
        O: 'M0-6C6-6 6 6 0 6C-6 6-6-6 0-6',
        Z: 'M-4-6H4L-4 6H4',
        Q: 'M0-6C6-6 6 6 0 6C-6 6-6-6 0-6M2 3L6 8',
        K: 'M-4-6V6M4-6L-4 0L4 6',
      };
      paint(
        c,
        part(oval(60, 57), '#fffaf0', '#c9ae88', (c) => {
          c.lineWidth = 5;
          c.strokeStyle = '#d9864a';
          c.stroke(oval(54, 51));
        }),
        part(oval(46, 43), '#ff9a62', '#b83a1c'),
      );
      [
        ['H', -29, -6, -0.24],
        ['E', -15, -10, 0.1],
        ['L', 0, -11, -0.06],
        ['L', 14, -9, 0.14],
        ['O', 29, -5, 0.1],
        ['Q', -23, 16, 0.7],
        ['Z', -5, 22, -0.5],
        ['K', 17, 18, 0.5],
        ['E', 3, -31, 1.9],
        ['O', -20, -29, 0],
      ].forEach(([k, x, y, a], i) => {
        const p = put(G[k], x, y, a, i < 5 ? 1.12 : 0.85);
        for (const [w, s] of [
          [8, i < 5 ? INK : 'rgba(120,40,16,.6)'],
          [4, i < 5 ? '#fff6d0' : '#ffd9a0'],
        ]) {
          c.lineWidth = w;
          c.strokeStyle = s;
          c.stroke(p);
        }
      });
    },
    disco: (c) => {
      c.save();
      for (const [a, b, s] of [
        [-62, -34, 'rgba(255,150,170,.5)'],
        [-20, 6, 'rgba(255,226,120,.5)'],
        [30, 60, 'rgba(130,214,206,.5)'],
      ]) {
        c.fillStyle = s;
        c.fill(P(`M0-24L${a} 44H${b}Z`));
      }
      c.restore();
      paint(
        c,
        part('M-56 38L0 20L56 38L0 60Z', '#fff3d8', '#d9a0b0', (c) => {
          const at = (u, v) => `${(u - v) * 14} ${20 + (u + v) * 4.8}`;
          for (let u = 0; u < 4; u++)
            for (let v = 0; v < 4; v++) {
              c.fillStyle = ['#f2607a', '#ffd95c', '#5fc0b4', '#fff6e0'][(u * 3 + v * 2) % 4];
              c.fill(P(`M${at(u, v)}L${at(u + 1, v)}L${at(u + 1, v + 1)}L${at(u, v + 1)}Z`));
            }
        }),
        cord('M0-44V-64', 3.5, '#6c7478'),
        part(oval(33, 33, 0, -18), '#ffffff', '#6f86a0', (c) => {
          for (let i = 0; i < 40; i++) {
            const y = Math.floor(i / 6) * 10 - 48,
              x = ((i % 6) - 2.5) * 11.5,
              s = ['#ffc4d0', '#ffe9a0', '#a6e4dc', null, null][(i * 7) % 5];
            if (!s) continue;
            c.fillStyle = s;
            c.fillRect(x - 5, y, 10, 9);
          }
          c.lineWidth = 1.8;
          c.strokeStyle = 'rgba(50,64,90,.55)';
          for (let i = -2; i < 3; i++)
            line(c, `M-40 ${i * 11 - 18}Q0 ${i * 11 - 18 + 5} 40 ${i * 11 - 18}`, 'rgba(50,64,90,.55)', 1.8);
          for (const w of [6, 18, 28]) {
            c.lineWidth = 1.8;
            c.stroke(oval(w, 33, 0, -18));
          }
        }),
      );
      const star = (x, y, r) => {
        c.fillStyle = '#fffef0';
        c.fill(
          P(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`),
        );
      };
      star(-13, -32, 11);
      star(46, -36, 9);
      star(-50, -10, 8);
    },
    // Unbothered
    shades: (c) => {
      paint(
        c,
        each(5, (i) =>
          part(put(leafy(i === 2 ? 44 : 36, 9), (i - 2) * 4, -14, (i - 2) * 0.46), '#c6ec7c', '#3f8a44', null, 0, -20, 44),
        ),
        part(oval(34, 38, 0, 22), '#ffe884', '#d9862c', (c) => {
          for (let i = -6; i < 7; i++)
            line(c, `M${i * 13 - 50} -20L${i * 13 + 30} 66M${i * 13 + 50} -20L${i * 13 - 30} 66`, 'rgba(150,84,20,.42)', 2.6);
        }),
        cord('M-32 8H32', 5, '#2c2a30'),
        part('M-31 5H-3Q-3 25-16 25Q-31 25-31 5Z', '#5a5a68', '#17161c', (c) =>
          line(c, 'M-26 18L-14 5', 'rgba(255,255,255,.5)', 4),
        ),
        part('M31 5H3Q3 25 16 25Q31 25 31 5Z', '#5a5a68', '#17161c', (c) => line(c, 'M8 18L20 5', 'rgba(255,255,255,.5)', 4)),
      );
      line(c, 'M-9 38Q3 47 14 36', INK, 4.5);
    },
    sock: (c) => {
      steam(c, -34, -10);
      const p = 'M-12-56H26V6C26 14 33 18 43 23C62 32 58 54 38 54H6C-12 54-18 42-16 28C-14 10-12-6-12-26Z';
      paint(
        c,
        part(p, '#fff3d8', '#d9b98a', (c) => {
          for (let i = 0; i < 4; i++) line(c, `M-24 ${i * 13 - 32}H40`, i % 2 ? '#e8574a' : '#4f9a9a', 5.5);
          dot(c, -8, 46, 21, '#4f9a9a', 19);
          dot(c, 54, 44, 20, '#e8574a', 24, 0.3);
        }),
        part(put(tile(46, 15, 5), 7, -52), '#ff8a6a', '#b8301f', (c) =>
          line(c, 'M-10-60V-44M-2-60V-44M6-60V-44M14-60V-44M22-60V-44', 'rgba(110,20,16,.4)', 2.6),
        ),
      );
      line(c, 'M12 24q5-5 9 0t9 1', 'rgba(90,60,40,.45)', 2.6);
    },
    // Please do not eat the inhabitants
    planet: (c) => {
      c.save();
      paint(c, plate(46));
      c.translate(0, -8);
      c.rotate(0.2);
      const band = new Path2D('M-57 0A57 17 0 1 0 57 0A57 17 0 1 0-57 0ZM-41 0A41 9 0 1 1 41 0A41 9 0 1 1-41 0Z');
      const land = (c) => {
        c.fillStyle = '#8fcf6a';
        c.fill(
          P(
            'M-30-6C-20-26-4-24-8-12C-4-4-14 4-20 2C-28 4-32 0-30-6ZM10-32C24-28 32-14 28-8C20-6 16-14 8-18ZM-6 14C6 8 20 12 16 22C8 30-6 26-6 14Z',
          ),
        );
        line(c, 'M-24-18Q-14-26-2-20M12-6Q20-10 30-5', 'rgba(255,255,255,.75)', 6);
      };
      paint(
        c,
        part(oval(31, 31), '#a6e4dc', '#2f6f8c', land, -14, -16, 70),
        part(band, '#ffe6a8', '#d9964c', (c) => {
          c.lineWidth = 2.6;
          c.strokeStyle = 'rgba(150,84,30,.5)';
          c.stroke(oval(49, 13));
        }),
      );
      // The near side of it goes behind the ring, the far side in front
      const top = P('M-30.7 4A31 31 0 1 1 30.7 4Q0 13-30.7 4Z');
      c.lineWidth = 6;
      c.strokeStyle = INK;
      c.stroke(top);
      fill(c, top, '#a6e4dc', '#2f6f8c', -14, -16, 70);
      c.save();
      c.clip(top);
      land(c);
      c.restore();
      shine(c, -17, -17, 3.4, 8, 0.8);
      c.restore();
      paint(c, part(puff(33, -46, 10, 7), '#ffffff', '#c4d2da'));
      line(c, 'M28-33L26-28M35-33L33-28', '#7fc4e8', 3);
    },
    deluxe: (c) => {
      paint(
        c,
        part(oval(61, 24, 0, 30), '#fffaf0', '#cdbfa6', (c) => {
          c.strokeStyle = '#d9a83c';
          c.lineWidth = 2.6;
          c.stroke(oval(54, 19, 0, 29));
        }),
        cube(0, 8, 23),
        part(put(leafy(26, 9), 0, -18, -0.5), '#b9e07a', '#3f8a44'),
        part(put(leafy(24, 8), 1, -18, 0.45), '#c6ec7c', '#4f9a3c'),
        berry(0, -19, 5.5),
      );
      for (let i = 0; i < 6; i++) dot(c, 23 + i * 5.4, 43 - i * 2.3, 4.2 - i * 0.5, '#a5283c');
      line(c, 'M-44 31Q-38 42-20 44', '#8a5a2a', 4);
      line(c, 'M-40-28V-14M-47-21H-33M42-26V-16M37-21H47', 'rgba(255,248,230,.85)', 3.5);
    },
  };
  /* When a mix is no dish. in: the foods that went in, as ids, so that bits of them stick out. tint: the light and dark of the one to blame */
  const tints = {
    grain: ['#ffe6a8', '#c08a3c'],
    salt: ['#d4e8c4', '#5f8f70'],
    syrup: ['#ffd06a', '#b5661a'],
    blossom: ['#ff9a72', '#b83a24'],
    bean: ['#d2ec8c', '#5f9a34'],
    pod: ['#eccb8c', '#9c6c30'],
    pear: ['#ff9aa0', '#b8284c'],
    date: ['#c98a4a', '#5f2f14'],
    fig: ['#c48aba', '#5c2a58'],
    cane: ['#e4f0a0', '#8fa83c'],
    pineapple: ['#ffec8a', '#e09a24'],
    peanut: ['#f3cf92', '#a5682c'],
    banana: ['#fff2a0', '#dfa63a'],
    ginger: ['#f8dc9c', '#c08a48'],
    coffee: ['#a5714a', '#3a1c0e'],
    breadfruit: ['#dcec98', '#7fa044'],
    cocoa: ['#a5623a', '#421c0c'],
    vanilla: ['#fff3c4', '#d9b46a'],
  };
  // Bits of what went in, x, y and tilt each
  const bits = (c, list, spots) =>
    list.slice(0, spots.length).forEach((id, i) => {
      const [x, y, a, s = 0.42] = spots[i];
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(s, s);
      foods[id](c);
      c.restore();
    });
  const eyes = (c, x, y, gap = 9, look = 1.5) => {
    for (const k of [-gap, gap]) {
      dot(c, x + k, y, 6.6, INK);
      dot(c, x + k, y, 5, '#fffef4');
      dot(c, x + k + look, y + 0.6, 2.4, INK);
    }
  };
  const flops = {
    // It won, against the knife
    brick: (c, list) => {
      steam(c, -8, -32);
      bits(c, list, [
        [-26, -20, -0.5],
        [4, -26, 0.1],
        [-44, -2, -0.9],
      ]);
      paint(
        c,
        part('M-52-4L14-20L52-6L-12 14Z', '#ffd7a4', '#d38a58'),
        part('M-52-4L-12 14V48L-52 26Z', '#d98a58', '#8f4a28', (c) =>
          line(c, 'M-40 2L-34 14L-40 22L-32 34', 'rgba(70,28,12,.65)', 3),
        ),
        part('M-12 14L52-6V24L-12 48Z', '#eda46c', '#a85a30', (c) => {
          line(c, 'M34 2L26 10L32 18L22 26', 'rgba(70,28,12,.6)', 3);
          strew(c, 9, 14, 20, 28, 12, (x, y) => dot(c, x, y, 1.7, 'rgba(90,40,16,.4)'));
        }),
        cord('M58-52L46-38', 9, '#4f9a9a'),
        part('M50-42L40-34C30-26 34-16 22-14C28-22 24-32 34-40L43-49Z', '#ffffff', '#a9b8bb'),
      );
    },
    burnt: (c, list) => {
      c.lineCap = 'round';
      line(c, 'M-22-26q-12-9-2-18t2-20M4-32q-10-8 0-17t0-14M26-24q-9-9 1-17t1-17', 'rgba(206,196,188,.5)', 7);
      paint(
        c,
        cord('M40 36L62 56', 11, '#8a4a28'),
        part(oval(52, 25, -4, 24), '#7d868c', '#2c3338'),
        part(oval(43, 18, -4, 21), '#4a5358', '#1c2226'),
      );
      bits(c, list, [
        [-28, -2, -0.6, 0.38],
        [18, -5, 0.6, 0.38],
        [-4, -14, 0.1, 0.38],
      ]);
      paint(
        c,
        part(puff(-4, 11, 24, 8), '#6a5a54', '#1c1412', (c) => {
          line(c, 'M-22 6L-12 14L-16 24M-2-8L2 6L-6 14M14 4L8 16L14 26', '#ff9a4a', 3.4);
          line(c, 'M-22 6L-12 14L-16 24M-2-8L2 6L-6 14M14 4L8 16L14 26', '#ffe08a', 1.2);
        }),
      );
      for (const [x, y] of [
        [-36, -14],
        [36, -10],
        [14, -26],
      ])
        dot(c, x, y, 2.2, '#ffb05a');
    },
    // The spoon stays
    goo: (c, list, [light, dark]) => {
      bits(c, list, [
        [-36, -4, -0.5],
        [46, 2, 0.5, 0.38],
        [-10, -14, 0, 0.36],
      ]);
      paint(
        c,
        cord('M9 22L25-52', 5.5, '#dfe6e6'),
        part(put(oval(9.5, 13), 27, -52, 0.2), '#ffffff', '#a9b8bb'),
        part(
          'M-50 44C-62 36-52 22-40 24C-36 8-18 8-10 14C-4 6 4-4 11-24C15-28 19-26 18-20C15-2 20 8 26 14C38 10 48 20 46 28C62 28 62 46 48 48Q0 60-50 44Z',
          light,
          dark,
          (c) => {
            shine(c, -34, 28, 3, 9, 1.1);
            shine(c, 38, 26, 2.6, 7, 1.2);
            dot(c, -8, 34, 6, 'rgba(255,255,255,.28)');
            dot(c, 12, 42, 4, 'rgba(255,255,255,.28)');
            dot(c, -24, 42, 3.4, 'rgba(255,255,255,.28)');
          },
          -14,
          16,
          70,
        ),
      );
      line(c, 'M14-8L16-22M22-4L24-16', light, 3);
    },
    // It has noticed you
    wobble: (c, list, [light, dark]) => {
      line(c, 'M-63-26q-5 6 0 11t0 11M63-26q5 6 0 11t0 11', 'rgba(255,248,230,.75)', 4);
      bits(c, list, [
        [-30, -26, -0.5],
        [31, -26, 0.5],
        [0, -40, 0.05],
      ]);
      paint(
        c,
        part('M-42 12C-48-12-32-28-16-24C-6-34 12-34 20-24C36-26 48-10 42 12Q0 24-42 12Z', light, dark, (c) => {
          strew(c, 9, 0, 0, 34, 20, (x, y, i) => dot(c, x, y, 2 + (i % 3), 'rgba(255,255,255,.25)'));
        }),
        part('M-19 42H19L16 55H-16Z', '#fff6e2', '#c9ae88', null, -10, 42, 40),
        part('M-55 4Q0 22 55 4C53 30 32 48 0 48C-32 48-53 30-55 4Z', '#fff6e2', '#c9ae88', (c) => {
          line(c, 'M-56 22Q0 48 56 22', '#d9864a', 5);
          shine(c, -37, 24, 3.2, 8, -0.45);
        }),
      );
      eyes(c, 0, -7, 10, 2);
    },
    // With an umbrella, in case that helps
    puddle: (c, list, [light, dark]) => {
      paint(
        c,
        part(
          'M-50 40C-66 32-56 16-38 18C-34 6-10 4 0 12C12 2 34 4 38 16C58 14 66 32 50 38C46 54 18 56 4 50C-14 60-44 54-50 40Z',
          light,
          dark,
          (c) => {
            shine(c, -34, 26, 3, 10, 1.3);
            shine(c, 40, 24, 2.4, 7, 1.4);
            line(c, 'M-22 40Q-6 46 12 40', 'rgba(255,255,255,.35)', 3.5);
          },
          -14,
          20,
          72,
        ),
      );
      bits(c, list, [
        [-26, 14, -0.7, 0.46],
        [32, 30, 0.9, 0.4],
        [-2, 38, 1.8, 0.34],
      ]);
      paint(
        c,
        cord('M6 30L16-34', 3.5, '#f3d59a'),
        part(
          'M-20-14C-16-44 6-56 19-52C36-48 52-30 50-2C42-12 34-12 27-4C20-16 8-18 2-8C-4-18-12-20-20-14Z',
          '#ffd95c',
          '#f08a2c',
          (c) => {
            c.fillStyle = '#f2607a';
            c.fill(P('M19-54L2-4L27 2ZM19-54L-24-34V-8L-8-14Z'));
            line(c, 'M19-52L2-6M19-52L27-2', 'rgba(110,30,30,.35)', 2.4);
          },
        ),
        part(oval(3.4, 3.4, 19, -54), '#fff3d8', '#d9a83c'),
      );
      dot(c, -58, 52, 4, dark, 3);
      dot(c, 58, 50, 3, dark, 2.4);
    },
    fizz: (c, list, [light, dark]) => {
      const pop = (x, y, r) =>
        part(
          oval(r, r, x, y),
          '#ffffff',
          light,
          (c) => shine(c, x - r * 0.35, y - r * 0.3, r * 0.2, r * 0.35, 0.6),
          x,
          y,
          r * 1.4,
        );
      line(c, 'M-34-46L-42-56M0-54V-66M35-44L44-54M-50-24L-62-28M52-22L63-26', 'rgba(255,248,230,.85)', 4);
      bits(c, list, [
        [-25, -40, -0.5],
        [27, -40, 0.5],
        [1, -46, 0],
      ]);
      paint(
        c,
        part('M-30-8H30V40Q30 54 16 54H-16Q-30 54-30 40Z', '#f4fbf6', '#a4c6bf', (c) => {
          c.fillStyle = light;
          c.fillRect(-40, 2, 80, 60);
          fill(c, P('M-30 4H30V56H-30Z'), light, dark, -8, 14, 62);
          strew(c, 12, 0, 28, 22, 20, (x, y, i) => dot(c, x, y, 2 + (i % 3) * 1.2, 'rgba(255,255,255,.55)'));
          shine(c, -21, 24, 3, 15, 0);
        }),
        part(
          'M-34-4C-48-6-46-22-34-22C-34-36-16-38-10-30C-2-40 16-38 18-28C32-34 44-22 36-12C46-4 40 14 32 12C32 24 22 24 21 12Q0 2-20 10C-20 34-34 34-34 18Z',
          '#fffef8',
          light,
          (c) => {
            for (const [x, y, r] of [
              [-22, -16, 6],
              [0, -20, 7],
              [22, -14, 6],
              [-8, -6, 4],
              [10, -4, 4],
            ]) {
              c.lineWidth = 2.4;
              c.strokeStyle = 'rgba(120,90,60,.3)';
              c.stroke(oval(r, r, x, y));
            }
          },
          -8,
          -20,
          90,
        ),
        pop(-46, -40, 6),
        pop(47, -34, 7.5),
        pop(13, -52, 5),
      );
    },
    cube: (c) => {
      paint(c, plate(38), cube(0, 8, 30));
      line(c, 'M-22 4L-10 10M-22 14L-12 19', 'rgba(255,255,255,.35)', 3);
    },
    // It wants this to go well
    hat: (c, list) => {
      line(c, 'M-44-30l4 8M46-26l-6 7M-52 0h8M54 4h-8', '#f2607a', 4.5);
      line(c, 'M-34-44l6 5M38-46l-4 7', '#5fc0b4', 4.5);
      paint(
        c,
        plate(42),
        cube(0, 16, 27),
        part('M-19-3L3-60L22-7Q2 6-19-3Z', '#ffd95c', '#f08a2c', (c) => {
          line(c, 'M-16-26L28-14M-8-46L24-34', '#f2607a', 6);
          line(c, 'M-24-8L26 4', '#5fc0b4', 6);
        }),
        part(puff(3, -58, 7, 6), '#ffffff', '#ffc4d0'),
      );
      eyes(c, -13, 18, 6, 0.6);
      line(c, 'M-18 30Q-13 34-8 31', INK, 3);
      bits(c, list, [[42, 30, 0.4, 0.34]]);
    },
  };
  // The doors on the ship's deck that don't lead to food
  const gem = (s) => `M0 ${-s}L${s * 0.8} 0L0 ${s}L${-s * 0.8} 0Z`;
  const decks = {
    // A toolbox with a shovel, a pickaxe and a seedling in it
    workshop: (c) => {
      dot(c, 0, 55, 54, 'rgba(20,8,0,.28)', 7);
      const wood = (c) => {
        for (const y of [13, 31]) line(c, `M-60 ${y}Q-20 ${y - 4} 10 ${y + 1}T62 ${y - 1}`, 'rgba(96,48,18,.4)', 3);
      };
      paint(
        c,
        // Shovel, handle up
        cord('M-25 14L-38-38', 6, '#d9a566'),
        part(put('M-11-7Q0-13 11-7L9 2Q0-3-9 2Z', -39, -45, -0.24, 1), '#f0b878', '#b8713a'),
        // Pickaxe
        cord('M20 14L31-44', 6.5, '#c98d4f'),
        part(
          put('M-33 9Q-20-12 0-12T33 9Q16-1 0-1T-33 9Z', 32, -46, 0.19, 0.86),
          '#dfeaec',
          '#7f989f',
          (c) => line(c, 'M12-52Q32-58 54-46', 'rgba(255,255,255,.7)', 3),
          24,
          -56,
          52,
        ),
        // A seedling that came along
        cord('M-3 10Q-5-8-2-20', 4.5, '#6f9a3c'),
        part(
          'M-2-16C-4-32-18-36-27-33C-26-20-16-12-2-16Z',
          '#b6dc6c',
          '#5f9440',
          (c) => line(c, 'M-4-17L-21-29', 'rgba(50,90,30,.5)', 2.4),
          -18,
          -28,
          30,
        ),
        part(
          'M-2-18C-3-33 8-41 18-39C19-26 11-17-2-18Z',
          '#c8e87c',
          '#6ba046',
          (c) => line(c, 'M0-20L13-34', 'rgba(50,90,30,.5)', 2.4),
          6,
          -34,
          30,
        ),
        // The box
        part('M-58 2H58L53 46Q52 52 46 52H-46Q-52 52-53 46Z', '#e9a063', '#a4562c', wood, -22, 6, 88),
        part(
          'M-63-5Q-63-9-59-9H59Q63-9 63-5V6Q63 10 59 10H-59Q-63 10-63 6Z',
          '#f4bd80',
          '#c27740',
          (c) => line(c, 'M-57-3H40', 'rgba(255,240,210,.6)', 3),
          -30,
          -4,
          90,
        ),
        // Brass clasp
        part('M-12 4H12V20Q12 29 0 29T-12 20Z', '#ffe08a', '#d1922e', (c) => shine(c, -6, 12, 2.4, 6, 0.1), -4, 8, 30),
        part(oval(3.4, 3.4, 0, 17), '#7a4a1c', INK),
      );
      for (const x of [-44, 44]) dot(c, x, 1, 2.6, 'rgba(70,32,10,.55)');
      shine(c, -43, 24, 3, 10, 0.1);
    },
    // The planet, with its three places, and the ship on its way round
    travel: (c) => {
      c.scale(0.95, 0.95);
      c.fillStyle = 'rgba(255,241,205,.9)';
      for (const [x, y, s] of [
        [-54, -45, 7],
        [58, 30, 6],
        [-60, 38, 4.5],
        [14, -62, 4],
      ])
        c.fill(put(gem(s), x, y));
      paint(
        c,
        part(
          oval(45, 45, -4, 8),
          '#ffd596',
          '#c9713f',
          (c) => {
            line(c, 'M-60-10Q-20-22 10-14T60-20', 'rgba(255,238,200,.55)', 6);
            line(c, 'M-60 40Q-20 52 10 42T60 44', 'rgba(140,62,30,.3)', 7);
            // Snow on the highland
            fill(
              c,
              P('M-34-34Q-14-44 10-40Q26-36 22-26Q10-28 2-21Q-8-26-16-20Q-30-20-34-34Z'),
              '#ffffff',
              '#c4dbe6',
              -6,
              -36,
              36,
            );
            // Green where things have been planted
            fill(c, P('M-50 10C-42-4-24-8-15 2C-7 8-12 18-22 20C-24 32-42 34-50 26Z'), '#b9dc74', '#5c9446', -32, 4, 34);
            // The crater
            fill(c, oval(14, 10, 17, 15, -0.15), '#8d6a62', '#51393c', 12, 18, 18);
            fill(c, oval(9, 5.5, 17, 17, -0.15), '#7cc4ae', '#3d8a84', 12, 24, 12);
            // Night side
            c.fillStyle = 'rgba(70,24,40,.24)';
            c.fill(P('M52-40V70H-30Q34 52 34 8Q34-24 16-40Z'));
          },
          -20,
          -12,
          78,
        ),
      );
      shine(c, -33, -15, 5, 11, 0.75);
      // The way round
      c.setLineDash([1, 11]);
      line(c, 'M-62 22C-40 62 52 40 48-22', INK, 8.5);
      line(c, 'M-62 22C-40 62 52 40 48-22', '#fff3d8', 4.6);
      c.setLineDash([]);
      c.save();
      c.translate(44, -40);
      c.rotate(0.35);
      c.scale(0.82, 0.82);
      paint(
        c,
        part('M-8 20Q0 44 8 20Z', '#fff2a8', '#f59a3a', null, 0, 20, 18),
        cord('M-13 14L-21 27M13 14L21 27', 4, '#dfe3dc'),
        part(
          'M0-32C17-24 24-8 20 8Q17 20 0 20T-20 8C-24-8-17-24 0-32Z',
          '#fffaf0',
          '#cdbb9f',
          (c) => {
            line(c, 'M-26 9Q0 17 26 9', '#e8765a', 8);
            shine(c, -12, -8, 2.6, 8, 0.25);
          },
          -8,
          -14,
          44,
        ),
        part(oval(7.5, 7.5, 2, -8), '#a8e4e0', '#3a8a90', (c) => shine(c, -1, -11, 2, 3, 0.5), 0, -11, 12),
      );
      c.restore();
    },
  };
  // A flop from flopOf, and the foods it was made of, as places in FOODS
  const flopped = (f, ks) => (c) => {
    const ids = ks.map((k) => FOODS[k].id);
    flops[f.id](c, ids, tints[f.blame || ids[0]]);
  };
  return { FOOD_ART: foods, DISH_ART: dishes, DECK_ART: decks, flopArt: flopped };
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
