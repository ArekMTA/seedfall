/* A small picture of every plant's seed, drawn after the real ones, for the markers over ripe plants.
   All sit in one texture of COLS by ROWS squares, in the order of SPECIES. */
const SEED_COLS = 8,
  SEED_ROWS = 7, // the last three are for foods
  SEED_FOOD = 32; // the square of the first food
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
