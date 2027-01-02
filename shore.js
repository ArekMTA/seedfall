/* The shapes of the plants that only the mangrove coast has. Each entry works like those in flora.js. */
{
  const wood = (a, b) => (t) => tint(col(a), col(b), t);
  // Roots that leave a trunk, arch over and go down into the mud. They are what a mangrove stands on
  const stilts = (g, n, top, out, thick, bark, x = 0, z = 0, turn = 0) => {
    for (let i = 0; i < n; i++) {
      const a = turn + i * 2.39996 + g.dice(-0.2, 0.2),
        u = Math.sqrt((i + 0.6) / n),
        R = out * (0.35 + 0.75 * u) * g.dice(0.85, 1.15),
        h = top * g.dice(0.62, 1),
        c = Math.cos(a),
        s = Math.sin(a),
        r = thick * g.dice(0.75, 1.2);
      if (g.q < 0.2 && i % 2) continue;
      g.tube(
        [
          [x + c * 0.08, h, z + s * 0.08, r * 1.1],
          [x + c * R * 0.34, h * 0.93, z + s * R * 0.34, r],
          [x + c * R * 0.72, h * 0.6, z + s * R * 0.72, r * 0.92],
          [x + c * R * 0.94, h * 0.2, z + s * R * 0.94, r * 0.9],
          [x + c * R, -0.5, z + s * R, r],
        ],
        g.q < 1 ? 4 : 6,
        bark,
        { ao: [0.8, 0.9] },
      );
      // Some fork on the way down
      if (g.q === 1 && i % 3 === 0)
        g.tube(
          [
            [x + c * R * 0.6, h * 0.72, z + s * R * 0.6, r * 0.7],
            [x + Math.cos(a + 0.35) * R * 0.86, h * 0.34, z + Math.sin(a + 0.35) * R * 0.86, r * 0.6],
            [x + Math.cos(a + 0.45) * R * 0.95, -0.5, z + Math.sin(a + 0.45) * R * 0.95, r * 0.6],
          ],
          5,
          bark,
          { ao: [0.8, 0.9] },
        );
    }
  };
  // Fingers that stand up out of the mud and breathe while the tide is out
  const fingers = (g, n, out, tall, thick, c) => {
    if (g.q < 0.2) return;
    ring(g.many(n), (a, d, i) => {
      const r = 0.5 + d * out,
        h = tall * g.rand(0.55, 1.15),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      g.tube(
        [
          [x, -0.25, z, thick],
          [x + 0.01, h * 0.6, z, thick * 0.85],
          [x + 0.02, h, z + 0.01, thick * 0.3],
        ],
        g.q < 1 ? 3 : 5,
        c[i % c.length],
        { ao: [0.7, 1] },
      );
    });
  };
  Object.assign(FLORA, {
    // Jointed candles, green at the foot and crimson at the tips
    glasswort: {
      bend: 0.06,
      make(g) {
        const plants = g.of(7, 4, 10, 6, 8, 12),
          wide = g.of(0.66, 0.42, 0.85, 0.75, 0.55, 0.9),
          red = g.of(0.35, 0.8, 0.15, 1, 0.5, 0.65),
          base = C('#5f8a3a', '#6f9a44', '#547d38'),
          tip = C('#c2364a', '#d8525a', '#a82c48');
        ring(g.q < 0.2 ? Math.ceil(plants * 0.7) : plants, (a, d, i) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = g.dice(0.2, 0.36),
            stalks = g.many(8);
          for (let k = 0; k < stalks; k++) {
            const b = k * 2.39996 + a,
              o = k ? 0.3 + 0.7 * Math.sqrt(k / stalks) : 0,
              H1 = h * (1.05 - o * 0.35) * g.rand(0.85, 1.15),
              lean = o * h * 0.7,
              c = (t) => tint(base[(i + k) % 3], tip[k % 3], clamp((t - 0.25) * 1.5) * red);
            g.tube(
              [0, 0.3, 0.32, 0.62, 0.64, 1].map((t, n) => [
                x + Math.cos(b) * lean * Math.sqrt(t),
                H1 * t,
                z + Math.sin(b) * lean * Math.sqrt(t),
                (n === 5 ? 0.008 : n % 2 ? 0.019 : 0.014) * g.grow,
              ]),
              g.q < 1 ? 4 : 6,
              c,
              { kind: 2, sway: 0.4, ao: [0.55, 1] },
            );
          }
        });
      },
    },
    // A dense stand of stiff blades, bluish below and straw-gold on top, with pale one-sided ears
    cordgrass: {
      bend: 0.42,
      make(g) {
        const clumps = g.of(7, 5, 9, 6, 8, 4),
          wide = g.of(0.85, 0.7, 0.95, 0.9, 0.75, 0.6),
          tall = g.of(1, 1.3, 0.82, 1.12, 0.92, 1.45);
        ring(clumps, (a, d) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = tall * g.dice(0.85, 1.15);
          g.tuft(x, z, g.less(26), 0.95 * h, 0.5, 0.022, C('#4f7a50', '#5f8a58', '#6d9460'), C('#a8b864', '#c8c272', '#8fac5e'), {
            droop: 0.45,
          });
          for (let k = 0; k < g.many(g.less(3)); k++) {
            const b = g.r() * 6.28;
            g.stand(
              x + Math.cos(b) * 0.08,
              0.45 * h,
              z + Math.sin(b) * 0.08,
              b,
              g.rand(0.7, 0.95) * h,
              0.055,
              g.rand(0.06, 0.2),
              CELLS.spike,
              C('#e8dcae', '#dccb94')[k % 2],
              { kind: 3, droop: 0.25, seg: 3 },
            );
          }
        });
      },
    },
    // Runners flat on the sand, leaves like little saddles, and wide pink trumpets
    goatsfoot: {
      bend: 0.08,
      make(g) {
        const runs = g.of(6, 4, 8, 5, 7, 3),
          far = g.of(0.95, 1.1, 0.85, 1, 0.9, 1.15),
          turn = g.dice(0, 6.28),
          greens = C('#4a8040', '#659a4c', '#82b058');
        for (let i = 0; i < runs; i++) {
          const a = turn + i * 2.39996,
            curl = g.dice(-0.9, 0.9),
            at = (t) => [
              Math.cos(a + curl * t) * far * t,
              0.035 + 0.05 * Math.sin(t * 9 + i) ** 2,
              Math.sin(a + curl * t) * far * t,
            ];
          if (g.q > 0.2)
            g.tube(
              [0, 0.25, 0.5, 0.75, 1].map((t) => [...at(t), 0.012]),
              4,
              col('#9a5f58'),
            );
          const n = g.many(g.less(9));
          for (let k = 0; k < n; k++) {
            const t = (k + 0.7) / n,
              [x, y, z] = at(t),
              b = a + curl * t + (k % 2 ? 1.1 : -1.1);
            g.stand(x, y, z, b, 0.24 * g.rand(0.8, 1.15), 0.2 * g.grow ** 0.5, 0.75, CELLS.broad, greens[(k + i) % 3], {
              droop: 1,
              seg: 2,
            });
            if (k % 4 === 1 && g.q > 0.2)
              g.card(
                x,
                y + 0.15,
                z,
                V3(Math.cos(b) * 0.5, 0.85, Math.sin(b) * 0.5).normalize(),
                b,
                0.17,
                0.17,
                CELLS.trumpet,
                C('#e06aa8', '#ee8fc0', '#d4589c')[k % 3],
                V3(0, 1, 0),
                { kind: 3 },
              );
          }
        }
      },
    },
    // Long ribbons, all leaning with the water
    eelgrass: {
      bend: 1.1,
      make(g) {
        const clumps = g.of(8, 6, 10, 7, 9, 5),
          wide = g.of(0.9, 0.8, 0.95, 0.85, 0.95, 0.7),
          tall = g.of(0.62, 0.8, 0.5, 0.7, 0.56, 0.9);
        ring(clumps, (a, d) => {
          g.tuft(
            Math.cos(a) * d * wide,
            Math.sin(a) * d * wide,
            g.less(13),
            tall * g.dice(0.8, 1.2),
            0.9,
            0.032,
            C('#3f6b38', '#4c7c3e'),
            C('#7fae4e', '#9cc25c', '#6a9c48'),
            { droop: 1.5 },
          );
        });
      },
    },
    // Wiry sprays covered in papery violet, over a rosette of leaves
    lavender: {
      bend: 0.3,
      make(g) {
        const heads = g.of(5, 3, 7, 4, 6, 8),
          wide = g.of(0.64, 0.42, 0.8, 0.7, 0.55, 0.85),
          tall = g.of(0.4, 0.52, 0.32, 0.45, 0.36, 0.3),
          greens = C('#6a8a58', '#7f9c64'),
          petals = C('#9a7fd0', '#b79be4', '#8468c0', '#c8b0ee');
        ring(heads, (a, d) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = tall * g.dice(0.85, 1.2);
          for (let k = 0; k < g.many(6); k++)
            g.stand(x, 0.01, z, a + k * 2.4, 0.2, 0.085 * g.grow, 1.05, CELLS.broad, greens[k % 2], { droop: 0.4, seg: 2 });
          for (let k = 0; k < g.many(5); k++) {
            const b = a + k * 2.39996,
              o = k ? g.rand(0.12, 0.24) : 0.02,
              X = x + Math.cos(b) * o,
              Z = z + Math.sin(b) * o,
              y = h * g.rand(0.85, 1.1);
            if (g.q > 0.2) g.limb([x, 0.02, z], [X, y, Z], 0.007, 0.003, col('#8a9a68'), { seg: 4, n: 2, sway: 0.7 });
            for (let f = 0; f < g.many(7); f++) {
              const t = f * 2.4 + b;
              g.card(
                X + Math.cos(t) * 0.07,
                y + g.rand(-0.05, 0.04),
                Z + Math.sin(t) * 0.07,
                V3(Math.cos(t) * 0.5, 0.9, Math.sin(t) * 0.5).normalize(),
                t,
                0.075 * g.grow,
                0.075 * g.grow,
                CELLS.puff,
                petals[(f + k) % 4],
                V3(0, 1, 0),
                { kind: 3, sway: 0.9 },
              );
            }
          }
        });
      },
    },
    // A low silver hedge, knee high, sprawling at the edges
    purslane: {
      bend: 0.08,
      make(g) {
        const mounds = g.of(6, 4, 8, 5, 7, 9),
          wide = g.of(0.66, 0.48, 0.82, 0.74, 0.58, 0.88),
          tall = g.of(0.42, 0.58, 0.32, 0.46, 0.38, 0.3),
          cs = C('#6f8568', '#93a684', '#bcc9a4');
        ring(mounds, (a, d) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            r = g.dice(0.24, 0.38),
            h = tall * (1.1 - d * 0.4) * g.dice(0.85, 1.15);
          if (g.q === 1)
            for (let k = 0; k < 3; k++)
              g.limb(
                [x * 0.7, 0, z * 0.7],
                [x + Math.cos(k * 2.1) * r * 0.6, h, z + Math.sin(k * 2.1) * r * 0.6],
                0.012,
                0.005,
                col('#8a7560'),
                {
                  seg: 4,
                  n: 2,
                },
              );
          g.crown(x, h * 0.62, z, r, h * 0.58, r, g.less(46), 0.12, CELLS.small, cs, { core: 0.55, flat: -0.7 });
          g.dots(x, h * 0.72, z, r * 0.95, h * 0.55, r * 0.95, 5, 0.06, CELLS.puff, C('#d8d08a', '#c9b46a'), {});
        });
      },
    },
    // Crooked stems under big round leaves, with red veins and hanging bunches
    seagrape: {
      bend: 0.045,
      make(g) {
        const stems = g.of(4, 3, 6, 5, 4, 2),
          wide = g.of(0.95, 0.7, 1.2, 1.05, 0.85, 0.6),
          tall = g.of(2, 2.6, 1.6, 2.2, 1.8, 3),
          turn = g.dice(0, 6.28),
          cs = C('#3f6e42', '#5c9050', '#93b868', '#b8704c');
        for (let i = 0; i < stems; i++) {
          const a = turn + i * 2.39996,
            o = wide * g.dice(0.5, 1.05),
            h = tall * g.dice(0.6, 1),
            p = [Math.cos(a) * o, h, Math.sin(a) * o],
            r = g.dice(0.5, 0.72);
          if (g.q > 0.2) g.limb([0, 0, 0], p, 0.065, 0.025, wood('#a08a74', '#c0aa90'), { seg: 6, wob: 0.16 });
          g.crown(...p, r, r * 0.8, r, g.less(34), 0.36, CELLS.broad, cs, { core: 0.3, flat: -0.75 });
          // Grapes in tails, green and purple together
          if (g.q > 0.2)
            for (let k = 0; k < 2; k++) {
              const b = a + k * 2 + 0.6,
                x = p[0] + Math.cos(b) * r * 0.9,
                z = p[2] + Math.sin(b) * r * 0.9,
                y = h - r * 0.25;
              g.crop(x, y, z, () => {
                for (let j = 0; j < (g.q < 1 ? 5 : 16); j++) {
                  const t = j / (g.q < 1 ? 5 : 16),
                    w = 0.055 * (1 - t * 0.6);
                  g.ball(
                    x + Math.cos(j * 2.4) * w,
                    y - t * 0.42,
                    z + Math.sin(j * 2.4) * w,
                    0.03 * g.grow,
                    0.032 * g.grow,
                    0.03 * g.grow,
                    C('#7a3a6e', '#9a4a80', '#8fa850')[j % 3],
                    {
                      kind: 2,
                      seg: 5,
                      ao: 1,
                    },
                  );
                }
              });
            }
        }
      },
    },
    // Tall leathery fronds, the youngest bronze
    leatherfern: {
      bend: 0.12,
      make(g) {
        const n = g.many(g.less(g.of(20, 15, 25, 18, 22, 13))),
          L = g.of(1.7, 2, 1.4, 1.85, 1.55, 2.25),
          cs = C('#2f6138', '#4a8040', '#6c9a4c', '#9a6e44');
        for (let i = 0; i < n; i++) {
          const u = Math.sqrt((i + 0.5) / n),
            a = i * 2.39996;
          g.stand(
            Math.cos(a) * 0.14 * u,
            0.03,
            Math.sin(a) * 0.14 * u,
            a,
            L * g.rand(0.8, 1.12),
            0.5 * g.grow ** 0.5,
            0.08 + u * 0.62,
            CELLS.frond,
            cs[i < n * 0.16 ? 3 : i % 3],
            { droop: 0.55 + u * 0.55, seg: 5, ao: 0.4 },
          );
        }
      },
    },
    // Dark straps, and white flowers all threads
    spiderlily: {
      bend: 0.18,
      make(g) {
        const clumps = g.of(3, 2, 4, 3, 5, 1),
          wide = g.of(0.55, 0.45, 0.66, 0.6, 0.75, 0),
          cs = C('#2f6a3c', '#427f44', '#5f9a50');
        ring(clumps, (a, d) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            s = g.dice(0.8, 1.2);
          for (let k = 0; k < g.many(g.less(11)); k++)
            g.stand(
              x,
              0.02,
              z,
              a + k * 2.4,
              0.66 * s * g.rand(0.8, 1.15),
              0.075 * g.grow,
              g.rand(0.2, 0.75),
              CELLS.long,
              cs[k % 3],
              {
                droop: 1.1,
                seg: 4,
                ao: 0.4,
              },
            );
          if (g.q < 0.2) return g.dots(x, 0.6 * s, z, 0.18, 0.08, 0.18, 3, 0.2, CELLS.puff, C('#ffffff'), {});
          for (let k = 0; k < (g.dice(0.6, 2.9) | 0); k++) {
            const b = a + 1 + k * 2.2,
              X = x + Math.cos(b) * 0.13,
              Z = z + Math.sin(b) * 0.13,
              y = g.dice(0.56, 0.74) * s;
            g.limb([x, 0.02, z], [X, y, Z], 0.013, 0.01, col('#6f9a52'), { seg: 4, n: 2, sway: 0.5 });
            for (let f = 0; f < 3; f++) {
              const t = b + f * 2.1,
                fx = X + Math.cos(t) * 0.08,
                fz = Z + Math.sin(t) * 0.08;
              // Six thin petals bent back from a small cup
              for (let e = 0; e < (g.q < 1 ? 4 : 6); e++)
                g.stand(fx, y + 0.02, fz, t + e * 1.047, 0.17, 0.018 * g.grow, 0.9, CELLS.long, col('#ffffff'), {
                  kind: 3,
                  droop: 1.5,
                  seg: 3,
                  ao: 1,
                });
              g.card(
                fx,
                y + 0.06,
                fz,
                V3(Math.cos(t) * 0.3, 1, Math.sin(t) * 0.3).normalize(),
                t,
                0.09,
                0.09,
                CELLS.bloom,
                col('#fffdf0'),
                V3(0, 1, 0),
                {
                  kind: 3,
                },
              );
            }
          }
        });
      },
    },
    // A ringed trunk that leans out, curves up, and carries a crown of long feathers
    coconut: {
      bend: 0.03,
      make(g) {
        const tops = [g.of(11.5, 13.5, 9, 12.4, 10.4, 7.5)],
          cs = C('#3c7a3c', '#5f9c46', '#94bf58'),
          bark = wood('#8f7f6a', '#b3a48c');
        if (g.form === 2) tops.push(6.4);
        if (g.form === 4) tops.push(8.2);
        tops.forEach((top, m) => {
          const way = g.dice(0, 6.28) + m * 2.6,
            reach = g.of(3.4, 2.2, 3, 4.6, 2.6, 1.8) * (m ? 0.8 : 1),
            at = (t) => reach * (1 - (1 - t) ** 1.8), // leans first, then straightens
            n = g.q < 1 ? 5 : 11,
            P = [];
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            P.push([Math.cos(way) * at(t), t * top - 0.15, Math.sin(way) * at(t), 0.17 * (1 - t * 0.38) + (i ? 0 : 0.17)]);
          }
          g.tube(P, g.q < 1 ? 6 : 10, bark, { ao: [0.7, 1] });
          if (g.q === 1)
            for (let i = 1; i < 26; i++) {
              const t = i / 26,
                r = 0.17 * (1 - t * 0.38) + 0.008;
              g.ball(Math.cos(way) * at(t), t * top - 0.15, Math.sin(way) * at(t), r, 0.02, r, col('#7c6c58'), {
                kind: 1,
                seg: 8,
                ao: 0.8,
              });
            }
          const [cx, , cz] = P[n],
            leaves = g.many(g.less(40));
          for (let i = 0; i < leaves; i++) {
            const u = i / leaves,
              a = i * 2.39996 + way,
              old = u > 0.9;
            g.stand(
              cx + Math.cos(a) * 0.08,
              top - 0.12,
              cz + Math.sin(a) * 0.08,
              a,
              g.rand(3.7, 4.6) * (0.75 + 0.35 * Math.min(1, u * 2)),
              1.05 * g.grow ** 0.5,
              mix(0.12, 1.75, u),
              CELLS.feather,
              old ? col('#b89a58') : cs[i % 3],
              { droop: mix(1.5, 0.75, u), seg: 6, ao: 0.6, sway: 0.8 },
            );
          }
          if (g.q > 0.2)
            for (let i = 0; i < 8; i++) {
              const a = i * 2.4,
                x = cx + Math.cos(a) * 0.3,
                z = cz + Math.sin(a) * 0.3,
                y = top - 0.42 - (i % 3) * 0.13;
              g.crop(x, y + 0.14, z, () =>
                g.ball(x, y, z, 0.135, 0.165, 0.135, C('#7f9a3c', '#a8a044', '#94703a')[i % 3], { kind: 2, seg: 8, ao: 0.9 }),
              );
            }
        });
      },
    },
    // Glossy dark crowns on a basket of arching roots
    redmangrove: {
      bend: 0.016,
      make(g) {
        const bark = wood('#7c5a4a', '#a08474'),
          top = g.of(2, 1.6, 2.4, 1.8, 2.2, 1.4),
          out = g.of(2.3, 1.9, 2.8, 2.5, 2.1, 1.6);
        g.canopy({
          bark,
          h: g.of(4, 4.8, 3.3, 3.9, 3.5, 5.2),
          r: g.of(0.2, 0.17, 0.22, 0.19, 0.18, 0.16),
          flare: 0.1,
          stems: g.of(1, 1, 3, 2, 3, 1),
          splay: 0.3,
          limbs: g.of(9, 7, 12, 10, 11, 6),
          fork: 0.35,
          wide: g.of(2.5, 2, 3.1, 2.8, 2.6, 1.6),
          top: g.of(6.8, 8, 5.6, 6.5, 5.9, 8.4),
          low: g.of(4, 4.6, 3.2, 3.7, 3.4, 5),
          blob: g.of(1.3, 1.25, 1.35, 1.3, 1.25, 1.15),
          flat: 0.7,
          lean: 0.1,
          n: 40,
          size: 0.72,
          cell: CELLS.broad,
          cols: C('#23563a', '#3b7c42', '#74ab50'),
          o: { core: 0.58 },
        });
        stilts(g, g.of(13, 9, 18, 15, 16, 8), top, out, 0.06, bark, 0, 0, g.dice(0, 6));
        // Roots on their way down from the branches, and seedlings like long green darts
        if (g.q === 1)
          for (let i = 0; i < 12; i++) {
            const a = i * 2.39996,
              d = out * g.rand(0.3, 1),
              y = 3.9;
            if (i < 4)
              g.tube(
                [
                  [Math.cos(a) * d, y + 0.5, Math.sin(a) * d, 0.022],
                  [Math.cos(a) * d, g.rand(0.9, 2.2), Math.sin(a) * d, 0.014],
                ],
                4,
                bark,
              );
            else
              g.tube(
                [
                  [Math.cos(a) * d, y, Math.sin(a) * d, 0.012],
                  [Math.cos(a) * d, y - 0.14, Math.sin(a) * d, 0.02],
                  [Math.cos(a) * d, y - 0.46, Math.sin(a) * d, 0.005],
                ],
                4,
                col('#8fae4a'),
                { kind: 2, sway: 0.3 },
              );
          }
      },
    },
    // A grey tree with silver under its leaves, standing in a field of its own breathing roots
    blackmangrove: {
      bend: 0.015,
      make(g) {
        const bark = wood('#5b5450', '#85796e');
        g.canopy({
          bark,
          h: g.of(3.8, 4.6, 2.9, 4.2, 3.2, 5.2),
          r: g.of(0.3, 0.26, 0.34, 0.28, 0.27, 0.22),
          flare: 0.5,
          stems: g.of(1, 1, 2, 3, 2, 1),
          splay: 0.34,
          limbs: g.of(10, 8, 12, 11, 10, 7),
          fork: 0.45,
          snags: g.of(0, 1, 1, 0, 2, 0),
          wide: g.of(2.9, 2.3, 3.5, 3.1, 2.8, 2),
          top: g.of(8.4, 9.8, 6.8, 8, 7, 10.4),
          low: g.of(4.2, 5, 3.3, 4.1, 3.5, 5.6),
          blob: g.of(1.45, 1.4, 1.5, 1.4, 1.35, 1.3),
          flat: 0.78,
          n: 60,
          size: 0.74,
          cell: CELLS.broad,
          cols: C('#3f5f48', '#6a8a5e', '#a9b98c'),
          bloom: { n: 6, size: 0.14, cell: CELLS.bloom, cols: C('#fff8e0', '#f6e6b0') },
          o: { core: 0.24 },
        });
        fingers(
          g,
          g.of(80, 60, 110, 90, 70, 50),
          g.of(3.2, 2.6, 3.8, 3.4, 3, 2.3),
          0.26,
          0.013,
          C('#6a5a4c', '#7d6c5a', '#584a40'),
        );
      },
    },
    // Fronds the length of a bus, straight up out of the mud, and a brown knuckled fruit between them
    nipa: {
      bend: 0.03,
      make(g) {
        const crowns = g.of(2, 1, 3, 2, 3, 1),
          off = g.of(0.9, 0, 1.3, 1.1, 1, 0),
          L = g.of(5.4, 6.4, 4.6, 5.8, 5, 7),
          cs = C('#2f6e3a', '#4f9244', '#86b856'),
          turn = g.dice(0, 6.28);
        for (let m = 0; m < crowns; m++) {
          const b = turn + m * 2.2,
            x = Math.cos(b) * off,
            z = Math.sin(b) * off,
            n = g.many(g.less(m ? 11 : 15));
          for (let i = 0; i < n; i++) {
            const u = Math.sqrt((i + 0.4) / n),
              a = b + i * 2.39996,
              l = L * g.rand(0.8, 1.1) * (m ? 0.85 : 1),
              lean = 0.06 + u * 0.5;
            if (g.q === 1)
              g.tube(
                [
                  [x + Math.cos(a) * 0.12, -0.1, z + Math.sin(a) * 0.12, 0.06],
                  [
                    x + Math.cos(a) * (0.12 + Math.sin(lean) * l * 0.3),
                    Math.cos(lean) * l * 0.3,
                    z + Math.sin(a) * (0.12 + Math.sin(lean) * l * 0.3),
                    0.035,
                  ],
                ],
                5,
                col('#7f9a48'),
                { sway: 0.15 },
              );
            g.stand(
              x + Math.cos(a) * 0.12,
              0.1,
              z + Math.sin(a) * 0.12,
              a,
              l,
              0.95 * g.grow ** 0.5,
              lean,
              CELLS.feather,
              cs[i % 3],
              {
                droop: 0.35 + u * 0.55,
                seg: 6,
                ao: 0.45,
                sway: 0.8,
              },
            );
          }
          // The fruit: a head of chestnut wedges on a thick stalk
          const X = x + Math.cos(b + 1.2) * 0.42,
            Z = z + Math.sin(b + 1.2) * 0.42;
          if (g.q > 0.2)
            g.crop(X, 0.5, Z, () => {
              g.tube(
                [
                  [x, 0, z, 0.05],
                  [X, 0.72, Z, 0.045],
                ],
                5,
                col('#b8934a'),
              );
              ring(g.q < 1 ? 7 : 20, (a, d) =>
                g.ball(
                  X + Math.cos(a) * d * 0.17,
                  0.92 + Math.sqrt(Math.max(0, 1 - d * d)) * 0.14 - d * 0.08,
                  Z + Math.sin(a) * d * 0.17,
                  0.06,
                  0.08,
                  0.06,
                  C('#6e3c22', '#8a5030', '#5a301c')[((a * 7) % 3) | 0],
                  {
                    kind: 2,
                    seg: 5,
                  },
                ),
              );
            });
        }
      },
    },
    // The giant: a pale buttressed trunk, a wide soft crown, brushes of pink, and a crowd of knee-high spikes around it
    mangroveapple: {
      bend: 0.011,
      make(g) {
        const bark = wood('#8a7c70', '#b4a594'),
          R = g.of(6.4, 7.4, 5.4, 6.9, 5.8, 4.8);
        g.canopy({
          bark,
          h: g.of(6.2, 7.4, 4.8, 6.8, 5.2, 7.8),
          r: g.of(0.62, 0.56, 0.72, 0.6, 0.58, 0.48),
          flare: 1.1,
          stems: g.of(1, 1, 2, 1, 3, 1),
          splay: 0.3,
          limbs: g.of(15, 13, 17, 15, 16, 11),
          fork: 0.4,
          snags: 1,
          wide: g.of(5.4, 4.8, 6.4, 5.8, 5.6, 4),
          top: g.of(14.6, 16.4, 11.8, 15.4, 12.4, 16.8),
          low: g.of(6.6, 7.8, 5, 7, 5.4, 8.6),
          blob: g.of(2.3, 2.3, 2.4, 2.3, 2.2, 2.1),
          flat: 0.72,
          n: 50,
          size: 1.05,
          cell: CELLS.small,
          cols: C('#2f6444', '#549058', '#9cc278'),
          bloom: { n: 12, size: 0.34, cell: CELLS.puff, cols: C('#ffd9ea', '#f7a3c6', '#ffffff') },
          fruit: { n: 4, r: 0.13, seg: 7, cols: C('#7fa648', '#93b454', '#6c9440') },
          o: { core: 0.5 },
        });
        fingers(g, g.of(54, 44, 66, 58, 50, 36), R * 0.8, 0.6, 0.032, C('#8f8070', '#a39482', '#786a5c'));
      },
    },
  });
}
