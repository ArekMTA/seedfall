/* A small picture of every plant's seed, drawn after the real ones, for the markers over ripe plants.
   All sit in one texture of COLS by ROWS squares, in the order of SPECIES. */
const SEED_COLS = 8,
  SEED_ROWS = 14, // the last five are for foods
  SEED_FOOD = 72; // the square of the first food
// What every seed, food and dish is drawn with. All fit a square 134 across, with its middle at 0, 0
const PEN = (() => {
  const PALE = 'rgba(255,240,205,.92)',
    INK = '#38200f';
  const P = (d) => new Path2D(d);
  // Every shape gets the same dark outline inside a pale rim, so it reads against sand, leaves and sky alike
  const rim = (c, paths) => {
    c.lineJoin = c.lineCap = 'round';
    for (const [w, s] of [
      [13, PALE],
      [6, INK],
    ]) {
      c.lineWidth = w;
      c.strokeStyle = s;
      for (const p of paths) c.stroke(p);
    }
  };
  const fill = (c, p, light, dark, x = -16, y = -18, r = 74) => {
    const g = c.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.fill(p);
  };
  const line = (c, d, s, w = 3) => {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke(P(d));
  };
  const dot = (c, x, y, r, s, ry = r, a = 0) => {
    c.fillStyle = s;
    c.beginPath();
    c.ellipse(x, y, r, ry, a, 0, TAU);
    c.fill();
  };
  const shine = (c, x, y, rx = 5, ry = 10, a = 0.5) => dot(c, x, y, rx, 'rgba(255,255,255,.62)', ry, a);
  const oval = (rx, ry, x = 0, y = 0, a = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, a, 0, TAU);
    return p;
  };
  // Hairs fanning out from a point
  const hairs = (x, y, from, to, n, len, bend = 0) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / (n - 1),
        l = len * (0.86 + 0.14 * Math.cos(i * 2.4));
      d += `M${x} ${y}Q${x + Math.cos(a + bend) * l * 0.55} ${y + Math.sin(a + bend) * l * 0.55} ${x + Math.cos(a) * l} ${y + Math.sin(a) * l}`;
    }
    return d;
  };
  const puff = (x, y, r, n = 9) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        b = ((i - 0.5) / n) * TAU,
        R = r * (1 + 0.08 * Math.sin(i * 5));
      d += i
        ? `Q${x + Math.cos(b) * r * 1.3} ${y + Math.sin(b) * r * 1.3} ${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`
        : `M${x + R} ${y}`;
    }
    return P(d + 'Z');
  };
  return { P, PALE, INK, rim, fill, line, dot, shine, oval, hairs, puff };
})();
const SEED_ART = (() => {
  const { P, rim, fill, line, dot, shine, oval, hairs, puff } = PEN;
  return {
    // A crumb of living crust, lobed like a lichen, with its spore cups
    crust(c) {
      const p = P(
        'M-6-42C8-50 20-40 22-30C38-34 48-18 40-6C50 6 42 26 28 26C24 42 4 44-6 34C-20 44-40 34-36 18C-50 10-48-12-34-16C-36-34-20-44-6-42Z',
      );
      rim(c, [p]);
      fill(c, p, '#8fc0a0', '#3f6b5c');
      for (const [x, y, r] of [
        [-14, -16, 10],
        [15, -11, 8],
        [-9, 14, 8],
        [17, 13, 9],
      ]) {
        dot(c, x, y, r + 3, '#d9ecc9');
        dot(c, x, y, r, '#5b3a2a');
      }
      shine(c, -28, 2, 3, 7);
    },
    // A little boat, with a groove along it
    wheat(c) {
      const p = P('M0-50C24-38 30-12 26 12C22 36 10 48 0 50C-10 48-22 36-26 12C-30-12-24-38 0-50Z');
      rim(c, [p]);
      fill(c, p, '#e9b578', '#96562a');
      dot(c, 0, 2, 9, '#70391b', 33);
      dot(c, 2, 3, 5, '#f0d3a4', 25);
      shine(c, -17, -12, 3.5, 14, 0.15);
    },
    // Four papery wings round a hard little fruit
    saltbush(c) {
      const wing = P(
        'M0 0C-22-12-26-40-8-52C-2-46 4-46 8-52C26-40 22-12 0 0ZM0 0C12-22 40-26 52-8C46-2 46 4 52 8C40 26 12 22 0 0ZM0 0C22 12 26 40 8 52C2 46-4 46-8 52C-26 40-22 12 0 0ZM0 0C-12 22-40 26-52 8C-46 2-46-4-52-8C-40-26-12-22 0 0Z',
      );
      rim(c, [wing]);
      fill(c, wing, '#f6e6b2', '#c9a45c', 0, 0, 60);
      line(
        c,
        'M0-16L-6-42M0-16L7-41M16 0L42-6M16 0L41 7M0 16L6 42M0 16L-7 41M-16 0L-42 6M-16 0L-41-7',
        'rgba(130,88,36,.65)',
        2.5,
      );
      dot(c, 0, 0, 14, '#8a5a2a');
      shine(c, -4, -5, 4, 5);
    },
    // A chaffy floret with stiff bristles at its foot
    galleta(c) {
      const h = P(hairs(0, 24, 0.35, 2.8, 9, 30)),
        p = P('M0-52C18-34 22-8 14 16C10 28-10 28-14 16C-22-8-18-34 0-52Z');
      rim(c, [h, p]);
      line(c, hairs(0, 24, 0.35, 2.8, 9, 30), '#fff3cf', 3.5);
      fill(c, p, '#f5d98c', '#b98336');
      line(c, 'M0-44V18M-8-26Q-10 0-6 16M8-26Q10 0 6 16', 'rgba(120,72,26,.7)', 2.5);
      shine(c, -9, -14, 2.5, 9, 0.1);
    },
    // A round speckled bean
    lupine(c) {
      const p = P('M-8-38C20-46 44-24 42 4C40 32 14 44-10 38C-36 32-46 8-36-6C-30-14-34-30-8-38Z');
      rim(c, [p]);
      fill(c, p, '#d9cbe4', '#7d6aa0');
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          r = 6 + 7.2 * Math.sqrt(i * 1.35);
        dot(c, 4 + Math.cos(a) * r, 2 + Math.sin(a) * r, 2.2 + (i % 3), '#4c3868', 2 + (i % 2), a);
      }
      dot(c, -27, 0, 3.5, '#fff1da', 8, 0.2);
      shine(c, -4, -25, 10, 4, -0.2);
    },
    // A dark wedge edged with silky hair
    brittle(c) {
      const h = P(hairs(0, -4, 0, TAU, 25, 52)),
        p = P('M-20-36C-8-28 8-28 20-36C28-14 18 22 0 42C-18 22-28-14-20-36Z');
      rim(c, [h]);
      line(c, hairs(0, -4, 0, TAU, 25, 52), '#fff0c0', 4);
      fill(c, p, '#7a5a44', '#2c1a14');
      line(c, 'M0-26V26', 'rgba(255,214,120,.7)', 3);
      shine(c, -11, -12, 3, 10, 0.05);
    },
    // Flat, black and shaped like a half moon, as they lie stacked in the pod
    agave(c) {
      const p = P('M-44 22C-46-14-22-40 4-40C32-40 48-12 44 22C42 30-42 30-44 22Z');
      rim(c, [p]);
      fill(c, p, '#5d5f6e', '#16151d');
      line(c, 'M-33 14C-32-10-14-27 4-27C22-27 34-8 33 14', 'rgba(190,200,220,.6)', 3);
      line(c, 'M-22 14C-20-3-8-14 4-14C15-14 23-2 22 14', 'rgba(190,200,220,.35)', 2.5);
      shine(c, -20, -20, 4, 11, 0.8);
    },
    // A pale sliver in a ragged white wing
    ocotillo(c) {
      const w = P(
          'M-4-54L6-46L16-48L18-36L28-32L25-18L33-8L26 4L31 16L21 24L20 38L8 40L0 54L-9 42L-20 40L-21 27L-31 18L-26 5L-33-8L-25-18L-28-32L-17-36L-15-48Z',
        ),
        p = oval(11, 30);
      rim(c, [w]);
      fill(c, w, '#ffffff', '#ead9c0', 0, 0, 60);
      line(
        c,
        'M14-20L22-26M15-6L26-8M15 8L24 12M12 22L17 32M-14-20L-22-26M-15-6L-26-8M-15 8L-24 12M-12 22L-17 32',
        'rgba(150,110,80,.5)',
        2,
      );
      fill(c, p, '#f2a15e', '#b04a24');
      shine(c, -4, -9, 2.5, 9, 0.1);
    },
    // A speck under a parachute
    cattail(c) {
      const d = hairs(0, 14, -2.75, -0.39, 13, 62, 0.12);
      rim(c, [P(d), P('M0 10V34'), oval(8, 14, 0, 38)]);
      line(c, d, '#fffaf0', 4);
      line(c, 'M0 10V30', '#c99a5e', 5);
      fill(c, oval(8, 14, 0, 38), '#b87840', '#6d3a1c', -3, 32, 22);
      shine(c, -3, 34, 1.8, 5, 0);
    },
    // A flat pod pinched between its two beans
    paloverde(c) {
      const p = P(
        'M-10-54C16-56 26-30 14-10C10-3 12 4 17 12C28 34 12 56-12 52C-32 46-30 22-18 10C-12 3-14-3-20-10C-32-30-26-50-10-54Z',
      );
      c.rotate(0.3);
      rim(c, [p]);
      fill(c, p, '#e6e08c', '#93983e');
      for (const y of [-29, 30]) {
        fill(c, oval(12, 16, -3, y), '#9a7a3a', '#5d4a20', -8, y - 6, 24);
        shine(c, -8, y - 5, 2.5, 6, 0.2);
      }
    },
    // A long curved pod, beaded with sweet pulp
    mesquite(c) {
      const beads = [
          [-30, -38, 11],
          [-14, -27, 13],
          [1, -12, 14],
          [11, 6, 14],
          [14, 25, 13],
          [9, 42, 10],
        ],
        all = beads.map(([x, y, r]) => oval(r, r, x, y)),
        tail = P('M-38-44Q-46-50-50-48M4 50Q0 56-6 56');
      rim(c, [...all, tail]);
      line(c, 'M-38-44Q-46-50-50-48M4 50Q0 56-6 56', '#d98a4a', 4);
      all.forEach((p, i) => fill(c, p, '#ffd9a0', '#c8683a', beads[i][0] - 5, beads[i][1] - 6, 23));
      for (const [x, y] of beads) shine(c, x - 5, y - 4, 2, 4, 0.6);
    },
    // Split red fruit, full of black specks
    saguaro(c) {
      const p = P('M0-50C28-46 44-20 38 10C34 36 16 48 0 50C-16 48-34 36-38 10C-44-20-28-46 0-50Z'),
        q = P('M0-34C18-30 26-10 23 8C20 26 10 34 0 36C-10 34-20 26-23 8C-26-10-18-30 0-34Z');
      rim(c, [p]);
      fill(c, p, '#a9c86a', '#5c7c34');
      fill(c, q, '#ff6f61', '#b81f35', -4, -6, 44);
      for (const [x, y] of [
        [-8, -18],
        [7, -12],
        [-12, -2],
        [2, 2],
        [14, 5],
        [-7, 13],
        [8, 18],
        [-1, 26],
      ])
        dot(c, x, y, 3.2, '#22101a', 4.4, x);
      shine(c, -29, -12, 3, 11, 0.2);
    },
    // A small disc with a hard pale rim
    nopal(c) {
      const p = P('M-6-42C22-46 44-22 42 6C40 32 16 44-8 40C-34 36-46 12-40-10C-36-28-24-40-6-42Z'),
        q = P('M-4-26C14-28 28-12 26 6C24 22 8 28-6 25C-22 22-28 8-25-6C-22-18-14-25-4-26Z');
      rim(c, [p]);
      fill(c, p, '#ffe9b4', '#c99a52');
      fill(c, q, '#b9854a', '#6d4420', -6, -6, 36);
      line(c, 'M-25-6C-22-18-14-25-4-26', 'rgba(255,240,200,.7)', 3);
      line(c, 'M30 26Q40 30 46 42', '#a8743a', 5);
      shine(c, -24, -24, 3, 9, 0.7);
    },
    // Nearly round, with the crease where the root will come out
    radish(c) {
      const p = P('M-4-42C22-46 44-26 42 2C40 30 20 44-4 42C-30 40-44 20-42-4C-40-26-26-40-4-42Z');
      rim(c, [p]);
      fill(c, p, '#e09a72', '#8a3c2c');
      line(c, 'M30-26Q4-8 12 34', 'rgba(90,30,20,.55)', 4);
      for (let i = 0; i < 9; i++)
        dot(c, Math.cos(i * 2.4) * 8 * Math.sqrt(i) - 8, Math.sin(i * 2.4) * 8 * Math.sqrt(i), 1.9, 'rgba(90,30,20,.4)');
      shine(c, -18, -22, 4, 10, 0.7);
    },
    // A slim grain, still between its two husks
    rivergrass(c) {
      const l = P('M-2 50C-34 34-34-14-12-52C-2-30 2 10-2 50Z'),
        r = P('M2 50C34 34 34-14 12-52C2-30-2 10 2 50Z'),
        p = P('M0-34C14-18 14 24 0 42C-14 24-14-18 0-34Z');
      rim(c, [l, r, p]);
      fill(c, l, '#fbe9b4', '#c9a050');
      fill(c, r, '#f3dc9c', '#b88d42');
      line(c, 'M-14-38Q-26-4-10 38M14-38Q26-4 10 38', 'rgba(130,88,36,.5)', 2.5);
      fill(c, p, '#e2a55e', '#8f5526', -3, -10, 44);
      shine(c, -3, -8, 2.2, 9, 0.05);
    },
    // Flat and bent like a kidney, with a pitted skin
    wolfberry(c) {
      const p = P('M-14-40C18-48 44-24 40 8C36 36 8 46-16 38C-34 32-32 14-20 6C-12 0-16-8-26-12C-40-18-34-36-14-40Z');
      rim(c, [p]);
      fill(c, p, '#ffe6a0', '#cf9440');
      for (let i = 0; i < 12; i++)
        dot(
          c,
          10 + Math.cos(i * 2.4) * 7.4 * Math.sqrt(i),
          Math.sin(i * 2.4) * 9.5 * Math.sqrt(i) - 2,
          2.2,
          'rgba(140,86,30,.5)',
        );
      shine(c, -6, -28, 9, 3.5, -0.2);
    },
    // A rust-red grain with a long awn that winds itself into the ground
    oatgrass(c) {
      const a = 'M4-10Q-10-26 6-36Q20-46 4-58',
        h = hairs(2, 38, 1.0, 2.2, 7, 22),
        p = P('M4-16C20 0 16 28 2 44C-14 28-14 0 4-16Z');
      rim(c, [P(a), P(h), p]);
      line(c, a, '#ffdf9a', 5);
      line(c, h, '#ffe7b8', 3.5);
      fill(c, p, '#e59a58', '#8a3f1e', -4, 6, 42);
      line(c, 'M4-8Q8 16 2 38', 'rgba(90,34,14,.6)', 2.5);
      shine(c, -5, 12, 2.5, 9, 0.1);
    },
    // A flat pip, dark at the edge
    melon(c) {
      const p = P('M0-50C14-44 34-10 32 16C30 38 14 48 0 48C-14 48-30 38-32 16C-34-10-14-44 0-50Z');
      c.rotate(0.35);
      rim(c, [p]);
      fill(c, p, '#8a5a34', '#3a2014');
      fill(c, P('M0-34C9-28 21-6 20 14C19 30 9 36 0 36C-9 36-19 30-20 14C-21-6-9-28 0-34Z'), '#d9a05c', '#8a5428', -6, 0, 42);
      shine(c, -9, 0, 3, 12, 0.15);
    },
    // A glossy brown bean with a horseshoe on its side
    acacia(c) {
      const p = P('M0-46C24-46 36-22 36 2C36 30 20 46 0 46C-20 46-36 30-36 2C-36-22-24-46 0-46Z');
      c.rotate(-0.4);
      rim(c, [p]);
      fill(c, p, '#a8703e', '#4a2714');
      line(c, 'M-17 24C-26-8-14-28 0-28C14-28 26-8 17 24', 'rgba(255,214,150,.75)', 4);
      shine(c, -22, -14, 3.5, 10, 0.3);
    },
    // Shaped like a kidney, still dusted with the white pulp it came in
    baobab(c) {
      const p = P('M-12-40C18-50 46-26 42 6C38 36 10 50-14 40C-32 32-30 16-18 8C-8 0-10-8-22-12C-36-18-32-34-12-40Z');
      rim(c, [p]);
      fill(c, p, '#8a5c3c', '#3c2216');
      for (const [x, y, r, v] of [
        [-8, -28, 9, 5],
        [16, -22, 6, 4],
        [26, 4, 7, 9],
        [6, 30, 9, 5],
        [-14, 28, 5, 4],
      ])
        dot(c, x, y, r, 'rgba(255,246,226,.85)', v, r);
      shine(c, 8, -4, 4, 11, -0.3);
    },
    // A slim grain with one long bent awn
    deergrass(c) {
      const a = 'M6-8Q2-34 24-54',
        p = P('M8-14C22 2 14 34-10 52C-24 34-18 2 8-14Z');
      rim(c, [P(a), p]);
      line(c, a, '#ffe7a6', 4.5);
      fill(c, p, '#ffe08a', '#c58a34', -8, 8, 48);
      line(c, 'M5-4Q4 22-9 42', 'rgba(130,80,28,.7)', 2.5);
      shine(c, -9, 18, 2.5, 10, 0.35);
    },
    // A flat seed with a tuft of silk at each end
    willow(c) {
      const l = hairs(-20, 0, 2.2, 4.08, 9, 36),
        r = hairs(20, 0, -0.94, 0.94, 9, 36),
        p = oval(25, 14);
      c.rotate(-0.45);
      rim(c, [P(l), P(r), p]);
      line(c, l, '#fff4fb', 4);
      line(c, r, '#fff4fb', 4);
      fill(c, p, '#e9a9c4', '#92486c', -8, -6, 34);
      line(c, 'M-13 2H13', 'rgba(80,28,56,.5)', 2.5);
      shine(c, -9, -6, 7, 2.5, 0);
    },
    // A ball of cotton with a green seed in it
    cottonwood(c) {
      const p = puff(0, 0, 38);
      rim(c, [p]);
      fill(c, p, '#ffffff', '#d5dfe8', -8, -12, 66);
      line(c, 'M-26-14Q-12-30 4-24M10-32Q28-24 26-8M-30 8Q-28 26-12 28M14 30Q30 24 30 10', 'rgba(140,160,180,.6)', 3);
      const q = P('M0-14C10-4 10 10 0 18C-10 10-10-4 0-14Z');
      fill(c, q, '#b9cc6c', '#5e7a30', -3, -2, 20);
      line(c, 'M0-14C10-4 10 10 0 18C-10 10-10-4 0-14Z', '#38200f', 3);
    },
    // A shiny black date on its stalk
    fanpalm(c) {
      const cap = P('M-15-30Q0-46 15-30Q10-20 0-23Q-10-20-15-30Z'),
        p = oval(29, 34, 0, 10);
      rim(c, [p, cap, P('M0-36V-52')]);
      line(c, 'M0-36V-52', '#d79a4c', 6);
      fill(c, p, '#7a4668', '#1f1020', -10, -4, 54);
      fill(c, cap, '#ffd27a', '#bd7a30', 0, -34, 24);
      shine(c, -13, 3, 5, 12, 0.35);
    },
    // A small ripe fig
    fig(c) {
      const p = P('M-4-48C4-50 8-46 7-36C12-22 40-10 38 18C36 40 18 48 0 48C-18 48-36 40-38 18C-40-10-12-22-7-36Z');
      rim(c, [p]);
      fill(c, p, '#c76a9c', '#54244e', -12, 4, 58);
      line(c, 'M0-28Q-4 6-1 42M-6-22Q-26 4-20 36M6-22Q26 4 20 36', 'rgba(255,190,225,.4)', 2.5);
      dot(c, 0, 41, 5, '#ffd0a0', 3);
      dot(c, 0, -44, 5, '#9dbb58', 5);
      shine(c, -20, 8, 4, 10, 0.4);
    },
    // A woody pod, open on its floss
    kapok(c) {
      const pod = P('M0-54C34-40 44 20 0 54C-44 20-34-40 0-54Z'),
        floss = puff(0, 2, 24, 8);
      rim(c, [pod]);
      fill(c, pod, '#c58a52', '#6a3b1c');
      line(c, 'M0-54V-34M0 54V36M-25-12Q-29 8-20 26M25-12Q29 8 20 26', 'rgba(60,28,10,.6)', 3);
      fill(c, floss, '#fffdf0', '#e8d6a4', -4, -6, 38);
      dot(c, -8, -6, 5.5, '#2b1a14');
      dot(c, 9, 0, 5.5, '#2b1a14');
      dot(c, -3, 14, 5.5, '#2b1a14');
      dot(c, -10, -8, 1.6, '#fff');
      dot(c, 7, -2, 1.6, '#fff');
      dot(c, -5, 12, 1.6, '#fff');
    },
    // Ferns have no seeds: a leaflet with brown spore cases round its edge
    fern(c) {
      const p = P(
        'M0 48C-6 24-44 20-46-6C-46-22-34-30-26-24C-24-40-8-46 0-36C8-46 24-40 26-24C34-30 46-22 46-6C44 20 6 24 0 48Z',
      );
      rim(c, [p]);
      fill(c, p, '#b6e07c', '#4a8a3c');
      line(c, 'M0 40V-16M0 26Q-14 14-28 0M0 26Q14 14 28 0M0 12Q-8 0-12-16M0 12Q8 0 12-16', 'rgba(40,84,34,.6)', 2.5);
      for (const [x, y, a] of [
        [-34, -9, -0.6],
        [-15, -27, -0.2],
        [15, -27, 0.2],
        [34, -9, 0.6],
      ])
        dot(c, x, y, 9, '#8a4f22', 5.5, a);
    },
    // From the crater. A flake of lichen with orange cups
    lavalichen(c) {
      const p = P(
        'M-4-46C14-50 22-36 34-34C50-28 42-10 48 2C52 20 34 24 28 36C14 50-4 38-16 42C-36 44-36 24-46 14C-54-4-40-14-36-28C-28-44-16-40-4-46Z',
      );
      rim(c, [p]);
      fill(c, p, '#e6ead2', '#8f9d84');
      for (const [x, y, r] of [
        [-16, -14, 9],
        [15, -10, 11],
        [-8, 17, 10],
        [21, 16, 6],
      ]) {
        dot(c, x, y, r + 3, '#f7f3dc');
        dot(c, x, y, r, '#d98a2e');
      }
      shine(c, -29, 4, 3, 8);
    },
    // A coiled young frond
    swordfern(c) {
      const d = 'M-6 50C-14 20-30 2-24-22C-16-50 26-50 32-20C36 6 2 16-4-4C-8-20 14-26 16-12';
      c.lineCap = 'round';
      for (const [w, s] of [
        [31, 'rgba(255,240,205,.92)'],
        [24, '#38200f'],
        [16, '#5f9c42'],
        [6, '#a9d36c'],
      ])
        line(c, d, s, w);
    },
    // A woody cup with red threads spilling out
    ohia(c) {
      const h = P(hairs(0, 6, -2.75, -0.4, 13, 56)),
        p = P('M-24 2C-10-6 10-6 24 2C26 28 14 46 0 48C-14 46-26 28-24 2Z');
      rim(c, [h, p]);
      line(c, hairs(0, 6, -2.75, -0.4, 13, 56), '#ee4a3a', 5);
      for (let i = 0; i < 13; i++) {
        const a = -2.75 + (2.35 * i) / 12;
        dot(c, Math.cos(a) * 50, 6 + Math.sin(a) * 50, 3.6, '#ffd35c');
      }
      fill(c, p, '#b99a80', '#5f4636');
      shine(c, -12, 18, 3, 8);
    },
    // A nut in its waisted shell
    peanut(c) {
      const p = P('M0-52C24-52 30-26 18-6C32 10 30 50 0 52C-30 50-32 10-18-6C-30-26-24-52 0-52Z');
      rim(c, [p]);
      fill(c, p, '#f2d49a', '#a9743a');
      line(
        c,
        'M0-44V44M-14-34Q-8-16-10-4Q-22 14-14 38M14-34Q8-16 10-4Q22 14 14 38M-16-22H16M-20 12H20M-20 28H20',
        'rgba(120,74,32,.5)',
        2.5,
      );
      shine(c, -11, -28, 4, 9);
    },
    // The leafy crown that is planted again
    pineapple(c) {
      const l = P(
          'M0 26C-10 0-8-30 0-54C8-30 10 0 0 26ZM-4 28C-28 10-38-14-40-38C-20-26-4-2-4 28ZM4 28C28 10 38-14 40-38C20-26 4-2 4 28ZM-6 32C-30 28-46 14-52-4C-30-4-12 10-6 32ZM6 32C30 28 46 14 52-4C30-4 12 10 6 32Z',
        ),
        p = P('M-24 26C-10 18 10 18 24 26C28 40 16 52 0 52C-16 52-28 40-24 26Z');
      rim(c, [l, p]);
      fill(c, l, '#a9d27c', '#3a7a4a', 0, -10);
      fill(c, p, '#f6c552', '#b8701f', -8, 28, 40);
      line(c, 'M-20 32L8 50M-6 24L20 42M20 32L-8 50M6 24L-20 42', 'rgba(110,60,16,.6)', 2.5);
    },
    // A piece of cane with an eye on each joint
    cane(c) {
      const p = P(
        'M-20-50H20C24-36 16-28 18-18C24-4 16 4 18 16C24 30 18 40 20 50H-20C-16 40-24 30-18 16C-16 4-24-4-18-18C-16-28-24-36-20-50Z',
      );
      rim(c, [p]);
      fill(c, p, '#e8d987', '#9a8a3a');
      line(c, 'M-18-18Q0-12 18-18M-18 16Q0 22 18 16', '#6b5a24', 4);
      dot(c, 4, -24, 5, '#8a3f56', 7);
      dot(c, -6, 9, 5, '#8a3f56', 7);
      dot(c, 0, -50, 20, '#fbf3cd', 5);
      shine(c, -10, 0, 3, 9, 0);
    },
    // Spore dots on the back of a leaflet
    treefern(c) {
      const p = P(
        'M0-54C10-44 14-40 22-34C20-26 28-20 32-10C26-4 34 8 34 18C26 22 26 34 20 42C12 40 8 50 0 52C-8 50-12 40-20 42C-26 34-26 22-34 18C-34 8-26-4-32-10C-28-20-20-26-22-34C-14-40-10-44 0-54Z',
      );
      rim(c, [p]);
      fill(c, p, '#8fce6e', '#2f6f3c');
      line(c, 'M0-46V46', '#d6efa8', 3);
      for (const y of [-26, -8, 10, 28]) for (const s of [-1, 1]) dot(c, s * 14, y, 6, '#8a5426');
    },
    // A young sucker, ready to plant
    banana(c) {
      const l = P('M-4 12C-12-20-2-44 12-54C20-34 18-6 6 12Z'),
        p = P('M-12 8C-2 2 8 2 14 8C20 26 34 32 26 44C14 54-14 54-26 44C-34 32-18 26-12 8Z');
      rim(c, [l, p]);
      fill(c, l, '#c8e67c', '#4f9a3e', 0, -30, 50);
      line(c, 'M2 8Q2-24 11-46', '#eef8b8', 2.5);
      fill(c, p, '#e8d6a0', '#8a7038', -8, 16, 44);
      line(c, 'M-24 40Q0 50 24 40', 'rgba(90,60,20,.6)', 2.5);
      shine(c, -8, 24, 3, 8);
    },
    // A knobbly root with a pink bud
    ginger(c) {
      const p = P(
        'M-50 10C-54-6-38-14-26-6C-28-26-14-40-2-32C10-28 8-14 6-6C16-16 34-16 38-6C54-4 56 16 42 22C36 34 20 28 14 20C14 38-2 48-12 40C-22 34-20 24-22 20C-34 28-48 24-50 10Z',
      );
      rim(c, [p]);
      fill(c, p, '#f0d9a4', '#b07f45');
      line(c, 'M-30-2Q-26 8-30 18M8-4Q14 6 10 18M-18-20Q-8-16 2-20', 'rgba(120,76,34,.65)', 3);
      dot(c, -4, -36, 8, '#e07a76', 10);
      shine(c, -36, 4, 3, 6);
    },
    // A bean, flat side up, with its crease
    coffee(c) {
      const p = oval(33, 48, 0, 0, 0.35);
      rim(c, [p]);
      fill(c, p, '#a5714a', '#4a2816');
      line(c, 'M14-42C-10-20 18 14-14 42', '#2a140a', 6);
      shine(c, -14, -18, 5, 11, 0.4);
    },
    // A whole small fruit, all bumps
    breadfruit(c) {
      const p = oval(44, 47, 0, 5);
      line(c, 'M0-40V-58', 'rgba(255,240,205,.92)', 17);
      line(c, 'M0-40V-56', '#38200f', 11);
      rim(c, [p]);
      fill(c, p, '#d8e67c', '#6f9a35');
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          r = 7.8 * Math.sqrt(i + 0.3);
        dot(c, Math.cos(a) * r, 5 + Math.sin(a) * r, 2.8, '#4f7a2a');
      }
      shine(c, -18, -16, 5, 9);
    },
    // A ribbed pod, cut to show its beans
    cocoa(c) {
      const p = P('M0-56C24-42 32-14 30 8C28 34 14 50 0 56C-14 50-28 34-30 8C-32-14-24-42 0-56Z');
      rim(c, [p]);
      fill(c, p, '#f0a044', '#a5441f');
      line(c, 'M-18-34Q-26 6-14 40M18-34Q26 6 14 40', 'rgba(110,36,12,.6)', 3);
      const q = P('M0-34C12-24 16-6 15 8C14 24 8 34 0 38C-8 34-14 24-15 8C-16-6-12-24 0-34Z');
      fill(c, q, '#fff6e2', '#e2c79c', 0, 0, 50);
      for (const y of [-18, 0, 18]) for (const s of [-1, 1]) dot(c, s * 5.5, y + s * 4, 5, '#6b3a22', 8);
      shine(c, -22, -12, 3, 9, 0.2);
    },
    // Two pods and the flower
    vanilla(c) {
      const d = 'M-8-4C-20 14-22 34-14 52M8-4C14 14 12 34 20 50';
      c.lineCap = 'round';
      line(c, d, 'rgba(255,240,205,.92)', 22);
      line(c, d, '#38200f', 15);
      line(c, d, '#7a5230', 7);
      const p = P(
        'M0-12C-14-24-14-46 0-56C14-46 14-24 0-12ZM0-12C-20-6-42-18-46-34C-28-44-8-32 0-12ZM0-12C20-6 42-18 46-34C28-44 8-32 0-12ZM0-12C-16-14-34 0-34 14C-16 18 0 6 0-12ZM0-12C16-14 34 0 34 14C16 18 0 6 0-12Z',
      );
      rim(c, [p]);
      fill(c, p, '#fffde0', '#cfd67c', 0, -14, 52);
      dot(c, 0, -10, 9, '#f0b53c');
    },
    // A silver branching sprig
    reindeer(c) {
      const d =
        'M0 52C-4 30 4 20 0 0M0 24C-12 14-26 12-30-6M-20 10C-32 10-40 4-46-4M0 8C14 0 26-4 30-20M18-2C32 0 40-6 46-14M0 0C-8-14-18-22-16-42M0 0C6-16 16-26 12-46M-28-4Q-28-16-36-24M28-16Q24-28 32-38';
      c.lineCap = 'round';
      for (const [w, s] of [
        [25, 'rgba(255,240,205,.92)'],
        [18, '#38200f'],
        [11, '#b9cabb'],
        [4, '#f1f5e6'],
      ])
        line(c, d, s, w);
    },
    // A toothed cup with the seeds showing
    campion(c) {
      const p = P('M-24-30L-14-46L-5-32L0-50L5-32L14-46L24-30C34-4 32 38 0 50C-32 38-34-4-24-30Z');
      rim(c, [p]);
      fill(c, p, '#f5a9c8', '#a5476f');
      line(c, 'M-12-22Q-24 10-8 42M12-22Q24 10 8 42M0-24V46', 'rgba(120,36,72,.55)', 3);
      dot(c, 0, -28, 19, '#5b2c35', 7);
      for (const x of [-9, 0, 9]) dot(c, x, -28, 4, '#e6b27c', 3.4);
      shine(c, -17, 4, 3, 10, 0.1);
    },
    // A seed on a long silver feather
    avens(c) {
      const t = P('M2 24C-16 2-14-32 12-54C10-34 24-10 6 24Z'),
        p = P('M4 18C16 26 14 46 2 54C-10 46-12 26 4 18Z');
      rim(c, [t, p]);
      fill(c, t, '#fffdf4', '#c9c2b0', 0, -20, 50);
      line(c, 'M3 22C-4 0-2-26 10-48M1 6L-10-4M2 4L14-6M0-10L-9-20M2-12L14-22M4-26L-2-34', 'rgba(130,110,84,.6)', 2.5);
      fill(c, p, '#c98f58', '#6d4224', 0, 30, 26);
    },
    // A blue berry with a bloom on it
    juniper(c) {
      const l = P(
          'M-6-26C-30-26-46-38-50-54C-28-54-10-46-6-26ZM6-26C30-26 46-38 50-54C28-54 10-46 6-26ZM-5-26C-10-40-6-52 0-58C6-52 10-40 5-26Z',
        ),
        p = oval(36, 35, 0, 14);
      rim(c, [l, p]);
      fill(c, l, '#9fc79a', '#3a6b52', 0, -36, 50);
      fill(c, p, '#9db1de', '#2f3f76');
      line(c, 'M0 8L-10 0M0 8L10 0M0 8V20', '#24305c', 4);
      shine(c, -17, 2, 5, 9);
    },
    // One dry bell
    heather(c) {
      const p = P('M0-44C26-44 36-16 32 12L24 40L12 26L0 46L-12 26L-24 40L-32 12C-36-16-26-44 0-44Z');
      c.lineCap = 'round';
      line(c, 'M0-44Q2-52 8-54', 'rgba(255,240,205,.92)', 15);
      line(c, 'M0-44Q2-52 8-54', '#38200f', 8);
      rim(c, [p]);
      fill(c, p, '#e6a8e0', '#8a4596');
      line(c, 'M-12-34Q-20 0-12 24M12-34Q20 0 12 24', 'rgba(96,36,104,.5)', 3);
      shine(c, -18, -12, 4, 11, 0.2);
    },
    // A tuft of white with a seed in the middle of it
    cottongrass(c) {
      const h = P(hairs(0, 34, -2.72, -0.42, 15, 76)),
        p = oval(9, 16, 0, 32);
      rim(c, [h, p]);
      line(c, hairs(0, 34, -2.72, -0.42, 15, 76), '#fffdf4', 6);
      line(c, hairs(0, 34, -2.6, -0.54, 11, 60), 'rgba(196,186,160,.7)', 2);
      fill(c, p, '#b9824e', '#5d3a20', 0, 26, 22);
    },
    // The berry, crown up
    blueberry(c) {
      const p = oval(44, 42, 0, 4);
      rim(c, [p]);
      fill(c, p, '#8ea6e6', '#2c3a7c');
      const s = P('M0-26L7-15L20-18L14-6L22 5L9 5L0 16L-9 5L-22 5L-14-6L-20-18L-7-15Z');
      fill(c, s, '#4d5c9e', '#1c2550', 0, -6, 26);
      dot(c, 0, -5, 6, '#6f82c4');
      shine(c, -28, 2, 5, 11, 0.2);
    },
    // A seed potato that has started without you
    potato(c) {
      const s = P('M-4-26C-14-36-12-50-2-56C6-48 8-36 4-26ZM16-20C18-36 28-42 38-42C38-30 32-20 24-14Z'),
        p = P('M-44 4C-46-24-16-34 10-28C40-24 52-2 42 22C32 44 0 46-20 40C-36 36-44 22-44 4Z');
      rim(c, [s, p]);
      fill(c, s, '#f4f0c8', '#b48ac0', 0, -30, 30);
      fill(c, p, '#eccb8c', '#a06f3a');
      for (const [x, y] of [
        [-18, 12],
        [8, 22],
        [24, 2],
        [-4, -8],
      ])
        line(c, `M${x - 6} ${y}Q${x} ${y + 5} ${x + 6} ${y}`, '#7d5228', 3.5);
      shine(c, -28, -6, 4, 8, 0.6);
    },
    // A winged seed, like a butterfly
    birch(c) {
      const w = P('M0-14C-22-46-54-34-50-6C-48 20-20 30 0 14C20 30 48 20 50-6C54-34 22-46 0-14Z'),
        p = P('M0-30C12-18 14 14 0 34C-14 14-12-18 0-30Z');
      line(c, 'M0-28L-7-50M0-28L7-50', 'rgba(255,240,205,.92)', 12);
      rim(c, [w, p]);
      line(c, 'M0-28L-7-50M0-28L7-50', '#38200f', 5);
      fill(c, w, '#fbe9b8', '#cf9d4e', 0, 0, 60);
      line(c, 'M-14-8Q-32-16-42-10M-14 2Q-30 2-40 6M14-8Q32-16 42-10M14 2Q30 2 40 6', 'rgba(140,90,36,.5)', 2.5);
      fill(c, p, '#c98d4c', '#6d4220', -2, -8, 34);
    },
    // A closed cone
    stonepine(c) {
      const p = P('M0-54C26-42 40-10 36 18C32 42 16 52 0 52C-16 52-32 42-36 18C-40-10-26-42 0-54Z');
      rim(c, [p]);
      fill(c, p, '#b58a86', '#5a3644');
      c.save();
      c.clip(p);
      for (let y = 0; y < 6; y++)
        for (let x = -2; x < 3; x++) {
          const X = x * 20 + (y % 2) * 10,
            Y = -42 + y * 18;
          line(c, `M${X - 10} ${Y}Q${X} ${Y + 20} ${X + 10} ${Y}`, '#3c202c', 3.5);
          dot(c, X, Y + 6, 3, '#e2bd9a');
        }
      c.restore();
      shine(c, -19, -10, 3.5, 11, 0.2);
    },
    // The berry, seeds and all
    strawberry(c) {
      const l = P('M0-28C-10-44-26-48-38-42C-34-28-20-22 0-24C20-22 34-28 38-42C26-48 10-44 0-28ZM-5-28L0-56L5-28Z'),
        p = P('M0-26C20-38 44-26 40 0C36 28 14 48 0 54C-14 48-36 28-40 0C-44-26-20-38 0-26Z');
      rim(c, [l, p]);
      fill(c, p, '#ff7a62', '#b01f2c');
      for (const [x, y] of [
        [-22, -6],
        [0, -8],
        [22, -6],
        [-12, 10],
        [12, 10],
        [0, 26],
        [-18, 24],
        [18, 24],
      ])
        dot(c, x, y, 2.6, '#ffe39a', 4);
      fill(c, l, '#b6dc78', '#4a8a3c', 0, -36, 40);
      shine(c, -29, 4, 3, 7, 0.1);
    },
    // A sprig, top pair open
    mint(c) {
      const a = P(
          'M0-4C-20-34-10-50 0-58C10-50 20-34 0-4ZM-2 4C-30 2-48-14-52-30C-30-34-8-22-2 4ZM2 4C30 2 48-14 52-30C30-34 8-22 2 4Z',
        ),
        b = P('M-2 30C-24 32-38 22-44 10C-26 4-8 12-2 30ZM2 30C24 32 38 22 44 10C26 4 8 12 2 30Z');
      line(c, 'M0 0V54', 'rgba(255,240,205,.92)', 18);
      line(c, 'M0 0V53', '#38200f', 12);
      rim(c, [b, a]);
      line(c, 'M0 0V53', '#7f6a5c', 5);
      fill(c, b, '#8ed29a', '#2f7f54', 0, 20, 46);
      fill(c, a, '#b4ecae', '#3c9a64', 0, -20, 50);
      line(c, 'M0-10V-46M-8 0Q-26-8-42-24M8 0Q26-8 42-24M-8 27Q-22 24-34 16M8 27Q22 24 34 16', 'rgba(30,96,62,.6)', 2.5);
    },
    // A pip
    apple(c) {
      const p = P('M4-52C26-28 34 2 24 28C16 48-16 48-24 28C-34 2-18-34 4-52Z');
      rim(c, [p]);
      fill(c, p, '#b5703c', '#4f2814');
      line(c, 'M8-34Q18 0 10 30', 'rgba(50,20,8,.5)', 3);
      shine(c, -13, 0, 4.5, 13, 0.1);
    },
    // A bulb with its first green tip
    bluebell(c) {
      const t = P('M-9-16C-12-34-4-50 4-58C10-46 12-30 9-16Z'),
        h = P('M-14 44L-20 56M-4 46L-5 58M6 46L8 58M16 43L23 54'),
        p = P('M0-26C14-14 38-4 34 22C30 42 14 48 0 48C-14 48-30 42-34 22C-38-4-14-14 0-26Z');
      rim(c, [t, h, p]);
      line(c, 'M-14 44L-20 56M-4 46L-5 58M6 46L8 58M16 43L23 54', '#e6d3a8', 4);
      fill(c, t, '#c4e884', '#4f9a4a', 0, -36, 30);
      fill(c, p, '#fff3dc', '#c2a2c8');
      line(c, 'M-4-18Q-26 14-10 44M4-18Q26 14 10 44M0-18V46', 'rgba(120,84,132,.45)', 2.5);
      shine(c, -20, 12, 3.5, 9, 0.2);
    },
    // ---- the shore
    // A seed in a coat of hooked hairs
    glasswort(c) {
      const h = P(hairs(0, 0, 0, 6.05, 22, 50, 0.3)),
        p = oval(25, 33, 0, 0, 0.25);
      rim(c, [h, p]);
      line(c, hairs(0, 0, 0, 6.05, 22, 50, 0.3), '#ffe9c4', 3.4);
      fill(c, p, '#e7a06a', '#8a4630');
      line(c, 'M-10-20Q8 0 4 24', 'rgba(90,34,20,.5)', 3);
      shine(c, -11, -6, 3.5, 10, 0.25);
    },
    // A long pale grain, flat, keeled down one side
    cordgrass(c) {
      const p = P('M10-56C26-30 22 8 4 54C-18 30-24-16 10-56Z');
      rim(c, [p]);
      fill(c, p, '#f4e6ac', '#b08a4a');
      line(c, 'M10-50Q10 0 4 46', 'rgba(118,80,32,.7)', 3.5);
      line(c, 'M0-34Q-10 0-3 30', 'rgba(118,80,32,.4)', 2.5);
      shine(c, -8, -4, 3, 13, 0.15);
    },
    // A velvety wedge
    goatsfoot(c) {
      const p = P('M-6-46C28-46 46-16 38 14C30 42-4 48-30 30C-46 18-42 2-34-14C-28-28-22-42-6-46Z');
      rim(c, [p]);
      fill(c, p, '#b88a5c', '#4e2c1e');
      line(c, 'M-4-42Q-2-6-28 26', 'rgba(255,224,170,.4)', 3);
      line(c, hairs(6, 4, -1.2, 1.6, 8, 32), 'rgba(255,226,180,.28)', 2.4);
      dot(c, -29, 22, 7, '#2e1710', 5, 0.6);
      shine(c, 8, -26, 9, 4, 0.5);
    },
    // A ribbed little barrel
    eelgrass(c) {
      const p = P('M0-50C16-48 24-26 24 0C24 28 16 48 0 50C-16 48-24 28-24 0C-24-26-16-48 0-50Z');
      c.rotate(0.45);
      rim(c, [p]);
      fill(c, p, '#a5c084', '#3c5c40');
      line(c, 'M-15-34Q-19 0-14 36M-5-44Q-8 0-5 44M6-44Q8 0 6 44M16-34Q19 0 15 36', 'rgba(24,48,30,.55)', 2.6);
      shine(c, -11, -14, 2.6, 10, 0.1);
    },
    // A papery violet funnel with the seed still in it
    lavender(c) {
      const f = P('M-7 40C-14 10-26-10-44-26Q-38-44-22-38Q-16-54 0-46Q16-54 22-38Q38-44 44-26C26-10 14 10 7 40Z'),
        p = P('M0 2C10 16 9 38 0 52C-9 38-10 16 0 2Z');
      rim(c, [f, p]);
      fill(c, f, '#ecdcff', '#8f74c8', 0, -34, 66);
      line(c, 'M-4 20Q-14-10-30-28M0 14V-42M4 20Q14-10 30-28', 'rgba(96,66,150,.5)', 2.6);
      fill(c, p, '#c98a5a', '#6a3422', -3, 18, 30);
      shine(c, -18, -30, 6, 3, -0.4);
    },
    // A warty bract shaped like a shield
    purslane(c) {
      const p = P(
        'M0 50C-10 40-12 26-20 18C-44 10-46-20-30-34C-24-22-18-30-14-46C-4-36 4-36 14-46C18-30 24-22 30-34C46-20 44 10 20 18C12 26 10 40 0 50Z',
      );
      rim(c, [p]);
      fill(c, p, '#dfe6bf', '#7d9468');
      for (const [x, y] of [
        [-16, -10],
        [14, -12],
        [0, -24],
        [-4, 4],
        [17, 4],
        [-20, 4],
      ])
        dot(c, x, y, 4.2, 'rgba(70,92,52,.5)');
      line(c, 'M0 40Q0 24 0 14', 'rgba(70,92,52,.6)', 3);
    },
    // A ridged stone, pointed at one end
    seagrape(c) {
      const p = P('M0-50C26-38 40-10 36 12C30 38 14 46 0 46C-14 46-30 38-36 12C-40-10-26-38 0-50Z');
      rim(c, [p]);
      fill(c, p, '#d2a06c', '#5c3220');
      line(c, 'M0-46V42M-5-40Q-24-4-16 36M5-40Q24-4 16 36', 'rgba(66,28,14,.55)', 3);
      shine(c, -23, 0, 3.5, 11, 0.1);
    },
    // The underside of a frond tip, brown with spores
    leatherfern(c) {
      const p = P('M2-58C20-36 24-2 18 30Q12 50 0 54Q-14 48-18 28C-24-4-16-38 2-58Z');
      c.rotate(-0.3);
      rim(c, [p]);
      fill(c, p, '#8fb860', '#37673c');
      for (let i = 0; i < 26; i++)
        dot(c, ((i % 4) - 1.5) * 8.4 * (1 - Math.abs(i - 14) / 40), -32 + i * 2.9, 3.6, i % 3 ? '#a8622e' : '#d08a48');
      line(c, 'M2-50Q3 0 0 50', '#dcd48c', 3.5);
    },
    // A plump green bulb-seed that floats
    spiderlily(c) {
      const t = P('M26-26Q38-40 34-54'),
        p = P('M-8-34C22-44 46-20 42 8C38 36 8 48-18 38C-44 28-48 0-36-18C-30-28-20-32-8-34Z');
      rim(c, [t, p]);
      line(c, 'M26-26Q38-40 34-54', '#9fd070', 6);
      fill(c, p, '#cdea9c', '#4f8a44');
      line(c, 'M26-26Q-2-10-30 16', 'rgba(36,84,38,.35)', 3);
      shine(c, -18, -12, 6, 10, 0.5);
    },
    // A coconut, its three eyes looking at you
    coconut(c) {
      const h = P('M-20-38L-28-54M0-44L2-60M20-38L30-52'),
        p = oval(42, 40, 0, 4);
      rim(c, [h, p]);
      line(c, 'M-20-38L-28-54M0-44L2-60M20-38L30-52', '#c99a5c', 5);
      fill(c, p, '#b07a48', '#4a2716');
      line(c, 'M-36-8Q-10-22 30-16M-40 10Q-6 0 40 8M-32 28Q0 20 34 26', 'rgba(255,214,150,.28)', 3);
      for (const [x, y] of [
        [-12, -4],
        [12, -4],
        [0, 15],
      ])
        dot(c, x, y, 5.6, '#2a130a', 6.6);
      shine(c, -25, -10, 4, 9, 0.5);
    },
    // A seedling like a dart, already growing when it falls
    redmangrove(c) {
      const cap = P('M-16-34C-18-52-6-60 0-60C6-60 18-52 16-34Q0-26-16-34Z'),
        p = P('M-8-34C-12-4-12 26 0 62C12 26 12-4 8-34Z');
      c.rotate(0.5);
      rim(c, [p, cap]);
      fill(c, p, '#c8dc74', '#54793a', -4, 0, 50);
      fill(c, cap, '#c98a58', '#6e3a24', -4, -50, 26);
      line(c, 'M-3-24Q-6 6 0 46', 'rgba(255,255,230,.5)', 3);
    },
    // A velvety bean with a root tip
    blackmangrove(c) {
      const p = P('M-4-42C26-46 46-18 40 10C34 36 8 44-14 38C-26 44-36 50-44 46C-42 38-38 32-36 26C-48-4-34-38-4-42Z');
      rim(c, [p]);
      fill(c, p, '#dfe4b4', '#7f9256');
      line(c, 'M4-40Q-14-4-34 30', 'rgba(84,100,48,.6)', 3.5);
      line(c, 'M28-24Q14 4-6 26', 'rgba(84,100,48,.3)', 2.6);
      shine(c, 16, -22, 8, 4, 0.5);
    },
    // A chestnut wedge, angled by its neighbours
    nipa(c) {
      const p = P('M0-54C14-50 18-34 30-22C42-6 30 22 18 46Q0 56-18 46C-30 22-42-6-30-22C-18-34-14-50 0-54Z');
      rim(c, [p]);
      fill(c, p, '#b8683c', '#4a2014');
      line(c, 'M0-48Q-4 0-8 46M4-46Q16-6 12 42M-5-44Q-24-14-22 32', 'rgba(255,196,138,.35)', 3);
      shine(c, -19, -8, 3.5, 10, 0.25);
    },
    // A flat green fruit sitting on its star
    mangroveapple(c) {
      let d = '';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2,
          r = i % 2 ? 31 : 58;
        d += `${i ? 'L' : 'M'}${Math.cos(a) * r} ${Math.sin(a) * r}`;
      }
      const s = P(d + 'Z'),
        p = oval(33, 32);
      rim(c, [s, p]);
      fill(c, s, '#cde08a', '#5f8a3e');
      fill(c, p, '#b4d878', '#4f7c3c');
      c.strokeStyle = 'rgba(30,64,28,.55)';
      c.lineWidth = 2.5;
      c.stroke(p);
      line(c, 'M0-4Q8-16 4-28', '#6b4a24', 4);
      dot(c, 0, -2, 4, '#6b4a24');
      shine(c, -14, -10, 5, 9, 0.6);
    },
  };
})();
// All of them on one canvas, each in its own square
function seedSheet(cell = 128) {
  const e = document.createElement('canvas');
  e.width = SEED_COLS * cell;
  e.height = SEED_ROWS * cell;
  const c = e.getContext('2d');
  SPECIES.forEach((s, k) => {
    c.save();
    c.translate(((k % SEED_COLS) + 0.5) * cell, (((k / SEED_COLS) | 0) + 0.5) * cell);
    c.scale(cell / 134, cell / 134);
    SEED_ART[s.id](c);
    c.restore();
  });
  FOODS.forEach((f, k) => {
    const n = SEED_FOOD + k;
    c.drawImage(picture(FOOD_ART[f.id], cell), (n % SEED_COLS) * cell, ((n / SEED_COLS) | 0) * cell);
  });
  return e;
}
