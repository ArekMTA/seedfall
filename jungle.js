/* The plants of the crater, built with the same tools as the desert's in flora.js. */
{
  // A trunk that curves gently from the ground to its crown. Returns where its top is.
  const trunk = (g, top, r0, r1, curve, bark, x = 0, z = 0) => {
    const way = g.dice(0, 6.28),
      n = g.q < 1 ? 4 : 8,
      P = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      P.push([
        x + Math.cos(way) * curve * t * t,
        t * top - 0.1,
        z + Math.sin(way) * curve * t * t,
        mix(r0, r1, t) + (i ? 0 : r0 * 0.35),
      ]);
    }
    g.tube(P, g.q < 1 ? 6 : 11, bark, { ao: [0.7, 1] });
    const tip = P[n]; // closed at the top, for when you stand over it
    if (g.q > 0.2) g.ball(tip[0], tip[1], tip[2], r1 * 1.02, r1 * 1.1, r1 * 1.02, bark(1), { seg: 8 });
    return [
      x + Math.cos(way) * curve,
      top,
      z + Math.sin(way) * curve,
      (y) => {
        const t = y / top;
        return [x + Math.cos(way) * curve * t * t, z + Math.sin(way) * curve * t * t, mix(r0, r1, t)];
      },
    ];
  };
  const bark = (a, b) => (t) => tint(col(a), col(b), t);
  // A clump of arching leaves from one point
  const clump = (g, x, z, n, len, wid, cell, cs, lean, o) => {
    for (let i = 0; i < g.many(n); i++)
      g.stand(
        x,
        0,
        z,
        i * 2.4 + x * 7,
        g.rand(0.8, 1.1) * len,
        g.rand(0.85, 1.1) * wid,
        g.rand(...lean),
        cell,
        cs[i % cs.length],
        o,
      );
  };
  Object.assign(FLORA, {
    lavalichen: {
      bend: 0,
      make(g) {
        const c = g.of(
            C('#a9b39a', '#c6cbb0', '#8f9c86'),
            C('#b7bd9f', '#d6d6b8', '#98a287'),
            C('#c98a3a', '#b9bd9c', '#e0a94e'),
            C('#a9b39a', '#c6cbb0', '#d49a45'),
            C('#93a08c', '#b9c2a8', '#c6cbb0'),
            C('#bcc3a6', '#d8a24a', '#9aa68c'),
          ),
          wide = g.of(0.85, 0.6, 0.95, 0.7, 0.9, 0.5);
        ring(g.many(g.of(14, 9, 18, 12, 15, 7)), (a, d, i) => {
          const s = g.rand(0.35, 0.72) * Math.sqrt(g.grow);
          g.card(
            Math.cos(a) * d * wide,
            0.025 + (i % 4) * 0.009,
            Math.sin(a) * d * wide,
            V3(g.rand(-0.08, 0.08), 1, g.rand(-0.08, 0.08)).normalize(),
            g.r() * 6.28,
            s,
            s,
            CELLS.lichen,
            c[i % 3],
            V3(0, 1, 0),
            { kind: 3, sway: 0, ao: 0.9 },
          );
        });
        // Little bushy tufts of the kind that stands up
        ring(g.many(g.of(7, 4, 10, 12, 6, 3)), (a, d, i) => {
          const h = g.rand(0.03, 0.09);
          g.ball(Math.cos(a) * d * wide * 0.8, h * 0.6, Math.sin(a) * d * wide * 0.8, h * 1.3, h, h * 1.3, c[(i + 1) % 3], {
            seg: 7,
            rough: 0.45,
            ao: 0.5,
          });
        });
      },
    },
    swordfern: {
      bend: 0.22,
      make(g) {
        const c = C('#4f8f45', '#6fae4c', '#95c763'),
          clumps = g.of(4, 2, 5, 3, 6, 1),
          wide = g.of(0.55, 0.4, 0.68, 0.5, 0.62, 0);
        ring(clumps, (a, d) => {
          const k = g.dice(0.7, 1.1) * (clumps < 3 ? 1.2 : 1);
          clump(
            g,
            Math.cos(a) * d * wide,
            Math.sin(a) * d * wide,
            g.dice(9, 15),
            0.66 * k,
            0.15 * k,
            CELLS.frond,
            c,
            [0.05, 0.5],
            {
              droop: 0.75,
              seg: 5,
              ao: 0.35,
              sway: 0.7,
            },
          );
        });
      },
    },
    ohia: {
      bend: 0.03,
      fall: 0,
      make(g) {
        g.canopy({
          bark: bark('#6c625c', '#a1968c'),
          h: g.of(2.6, 3.4, 1.7, 2.2, 3.9, 1.5),
          r: g.of(0.26, 0.24, 0.22, 0.3, 0.24, 0.2),
          stems: g.of(1, 1, 2, 1, 1, 3),
          splay: 0.42,
          limbs: g.of(7, 6, 8, 9, 5, 6),
          fork: 0.45,
          snags: g.of(1, 2, 0, 2, 1, 1),
          wide: g.of(1.9, 1.5, 2.2, 2.5, 1.2, 2),
          top: g.of(6.6, 7.9, 5.6, 5.8, 8.6, 4.8),
          low: g.of(4.2, 4.9, 3.2, 3.3, 5.3, 2.8),
          blob: g.of(1.2, 1.1, 1.15, 1.2, 1.05, 1.1),
          lean: 0.22,
          n: 36,
          size: 0.8,
          cell: CELLS.small,
          cols: C('#3f5f3c', '#6f8f52', '#b0bd86'),
          bloom: { n: 9, size: 0.42, cell: CELLS.puff, cols: C('#d2332c', '#e8513a', '#b8232a') }, // brushes of red threads
          o: { core: 0.45 },
        });
      },
    },
    peanut: {
      bend: 0.05,
      make(g) {
        const wide = g.of(0.9, 0.65, 1, 0.8, 0.95, 0.6);
        ring(g.many(g.of(46, 28, 56, 40, 50, 24)), (a, d, i) =>
          g.card(
            Math.cos(a) * d * wide,
            0.07 + (1 - d) * 0.09 + g.rand(0, 0.05),
            Math.sin(a) * d * wide,
            V3(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(),
            g.r() * 6.28,
            0.27,
            0.27,
            CELLS.small,
            C('#4c9440', '#6bb04b', '#8cc75a')[i % 3],
            V3(0, 1, 0),
            { kind: 3, sway: 0.2, ao: mix(0.7, 1, d) },
          ),
        );
        ring(g.many(g.of(12, 5, 20, 9, 15, 7)), (a, d) => {
          const x = Math.cos(a) * d * wide * 0.9,
            z = Math.sin(a) * d * wide * 0.9,
            y = g.rand(0.19, 0.25);
          g.ball(x, y, z, 0.034, 0.024, 0.034, col('#ffcf33'), { seg: 6, ao: 1 });
        });
      },
    },
    pineapple: {
      bend: 0,
      make(g) {
        const one = (X, Z, k, fruit) => {
          const n = g.q < 1 ? 9 : 26,
            c = C('#3f6f58', '#6f9c74', '#b3c08c');
          for (let i = 0; i < n; i++) {
            const u = i / n;
            g.lance(
              X,
              0.05 * k,
              Z,
              i * 2.39996 + X * 5,
              mix(0.78, 0.46, u) * k * g.rand(0.9, 1.1),
              0.062 * k,
              mix(0.35, 1.25, u),
              -0.35,
              c,
              {
                thick: 0.2,
                seg: 5,
              },
            );
          }
          if (!fruit) return;
          g.crop(X, 0.3 * k, Z, () => golden(X, Z, k, c));
        };
        const golden = (X, Z, k, c) => {
          const y = 0.4 * k,
            r = 0.095 * k;
          g.tube(
            [
              [X, 0.05, Z, 0.025],
              [X, y, Z, 0.025],
            ],
            5,
            col('#7f9c5a'),
          );
          g.ball(X, y + r * 1.4, Z, r, r * 1.5, r, col('#d99a34'), { seg: 11, rough: 0.12, ao: 0.8 });
          if (g.q === 1)
            for (let i = 0; i < 34; i++) {
              const v = 1 - ((i + 0.5) / 34) * 2,
                s = Math.sqrt(1 - v * v),
                a = i * 2.4;
              g.ball(
                X + Math.cos(a) * s * r,
                y + r * 1.4 + v * r * 1.5,
                Z + Math.sin(a) * s * r,
                0.021 * k,
                0.019 * k,
                0.021 * k,
                col(i % 2 ? '#e8b545' : '#b9752a'),
                {
                  seg: 5,
                  ao: 1,
                },
              );
            }
          for (let i = 0; i < (g.q < 1 ? 4 : 11); i++)
            g.lance(X, y + r * 2.7, Z, i * 2.4, 0.19 * k, 0.035 * k, mix(0.7, 1.45, i / 11), 0.1, c, { thick: 0.2, seg: 3 });
        };
        one(0, 0, g.of(1.1, 0.9, 1.2, 0.95, 1, 1.15), g.form !== 1);
        const pups = g.q > 0.2 ? g.of(1, 3, 0, 2, 1, 0) : 0,
          turn = g.dice(0, 6.28);
        for (let i = 0; i < pups; i++)
          one(Math.cos(turn + i * 2) * 0.62, Math.sin(turn + i * 2) * 0.62, g.dice(0.5, 0.75), i === 1);
      },
    },
    cane: {
      bend: 0.1,
      make(g) {
        const c = C('#5d9a3f', '#7fb84c', '#a8cf68'),
          stems = g.of(11, 7, 14, 9, 12, 6),
          tall = g.of(2.7, 3.2, 2.4, 2.9, 2.2, 3.4);
        ring(g.many(g.less(stems)), (a, d, i) => {
          const h = tall * g.rand(0.72, 1.05),
            x = Math.cos(a) * d * 0.42,
            z = Math.sin(a) * d * 0.42,
            tx = x * 1.7,
            tz = z * 1.7,
            at = (t) => [mix(x, tx, t), h * t, mix(z, tz, t)];
          const one = () => {
            const n = g.q < 1 ? 2 : 8,
              P = [];
            for (let j = 0; j <= n; j++)
              P.push([...at((j / n) * 0.72), 0.03 - (j / n) * 0.006 + (g.q === 1 && j % 2 ? 0.005 : 0)]);
            g.tube(P, g.q < 1 ? 4 : 7, (t) => tint(col(g.form % 2 ? '#8a4a5c' : '#c3a94e'), col('#9bbb58'), t), { ao: [0.6, 1] });
            for (let j = 0; j < (g.q < 0.2 ? 4 : 7); j++) {
              const t = 0.35 + (j / 7) * 0.42;
              g.blade(...at(t), j * 2.4 + i, 0.85, 0.75, 0.075, c[0], c[1 + (j % 2)], { seg: 4, ao: 0.75, droop: 1.5 });
            }
            if (g.form === 3 || (g.form === 0 && i % 4 === 0))
              g.cross(...at(0.74), 0.8, 0.3, CELLS.plume, col('#e6d3c4'), { sway: 0.8 });
          };
          if (i % 2) g.crop(x, 0, z, one);
          else one();
        });
      },
    },
    treefern: {
      bend: 0.04,
      make(g) {
        const c = C('#2f7340', '#4d964a', '#82bd5c'),
          tops = [g.of(2.7, 3.7, 1.8, 3.1, 4.3, 2.3)];
        if (g.form === 3) tops.push(1.5);
        tops.forEach((top, m) => {
          const [x, y, z] = trunk(g, top, 0.17, 0.12, g.of(0.2, 0.7, 0.1, 0.5, 0.3, 0.9), bark('#3f2d22', '#6e4f35'), m * 0.7),
            n = g.many(g.of(15, 13, 17, 14, 12, 16)),
            L = g.of(1.9, 1.7, 2.1, 1.8, 1.6, 2) * (m ? 0.75 : 1);
          for (let i = 0; i < n; i++)
            g.stand(x, y - 0.1, z, i * 2.4, L * g.rand(0.85, 1.1), L * 0.36, mix(0.35, 1.25, i / n), CELLS.frond, c[i % 3], {
              droop: 1.15,
              seg: 6,
              ao: 0.55,
              sway: 0.7,
            });
          // Last year's fronds hang against the trunk
          for (let i = 0; i < g.many(g.of(4, 8, 2, 5, 7, 3)); i++)
            g.stand(x, y - 0.18, z, i * 2.4 + 1, L * 0.6, L * 0.24, 2.6, CELLS.frond, col('#a07a4a'), {
              droop: 0.3,
              seg: 2,
              ao: 0.6,
              sway: 0.2,
            });
          // Young ones still rolled up
          if (g.q === 1)
            for (let i = 0; i < 3; i++) {
              const a = i * 2.1,
                P = [];
              for (let j = 0; j < 10; j++) {
                const t = j / 9,
                  w = t * 7,
                  r = 0.09 * (1 - t);
                P.push(
                  j < 3
                    ? [x + Math.cos(a) * 0.07, y + j * 0.13, z + Math.sin(a) * 0.07, 0.022]
                    : [
                        x + Math.cos(a) * (0.07 + Math.sin(w) * r),
                        y + 0.32 + Math.cos(w) * r,
                        z + Math.sin(a) * (0.07 + Math.sin(w) * r),
                        0.016,
                      ],
                );
              }
              g.tube(P, 5, col('#8d6b3c'));
            }
        });
      },
    },
    banana: {
      bend: 0.05,
      make(g) {
        const c = C('#4c9a3e', '#74b84c', '#a9d465'),
          stems = g.of(2, 1, 3, 2, 4, 1);
        for (let m = 0; m < stems; m++) {
          const a0 = m * 2.3 + g.dice(0, 1),
            off = m ? 0.62 : 0,
            top = g.of(3, 3.6, 2.6, 3.3, 2.5, 4) * (m ? g.dice(0.45, 0.85) : 1),
            [x, y, z] = trunk(g, top, 0.17, 0.1, 0.25, bark('#9a8a52', '#a5bb62'), Math.cos(a0) * off, Math.sin(a0) * off),
            n = g.many(g.of(9, 10, 8, 9, 8, 11)),
            L = m ? 1.5 : 2;
          for (let i = 0; i < n; i++) {
            const u = i / n,
              a = i * 2.4 + a0,
              lean = mix(0.15, 1.05, u);
            // A leaf like a sail, folded along its rib
            for (const s of [-1, 1])
              g.stand(
                x - Math.sin(a) * 0.115 * s,
                y - 0.1,
                z + Math.cos(a) * 0.115 * s,
                a + s * 0.05,
                L * g.rand(0.88, 1.08),
                0.27,
                lean,
                CELLS.long,
                c[(i + (s > 0 ? 1 : 0)) % 3],
                { droop: 1.25, seg: 6, ao: 0.7, sway: 0.7, up: 0.8 },
              );
            if (g.q === 1)
              g.stand(x, y - 0.1, z, a, L * 1.02, 0.1, lean, CELLS.long, col('#cfe08a'), { droop: 1.25, seg: 6, sway: 0.7 });
          }
          if (m || g.q < 0.2) continue;
          // The bunch hangs on a bent stalk with the purple flower at its end
          const b = a0 + 1,
            X = x + Math.cos(b) * 0.42,
            Z = z + Math.sin(b) * 0.42;
          g.tube(
            [
              [x, y - 0.05, z, 0.035],
              [x + Math.cos(b) * 0.28, y + 0.1, z + Math.sin(b) * 0.28, 0.032],
              [X, y - 0.25, Z, 0.028],
              [X, y - 1.25, Z, 0.018],
            ],
            5,
            col('#86a04c'),
          );
          g.crop(X, y - 0.3, Z, () => {
            for (let i = 0; i < (g.q < 1 ? 9 : 34); i++) {
              const t = i / 34,
                q = i * 2.4,
                r = 0.12 * (1 - t * 0.35);
              g.ball(
                X + Math.cos(q) * r,
                y - 0.32 - t * 0.62,
                Z + Math.sin(q) * r,
                0.036,
                0.085,
                0.036,
                col(i % 3 ? '#e2c53c' : '#b9c24a'),
                { seg: 6, ao: 0.8 },
              );
            }
          });
          g.ball(X, y - 1.32, Z, 0.07, 0.13, 0.07, col('#6e2748'), { seg: 8, ao: 1 });
        }
      },
    },
    ginger: {
      bend: 0.18,
      make(g) {
        const c = C('#3f8f45', '#5fae4e', '#8cc964');
        ring(g.many(g.less(g.of(13, 8, 16, 11, 14, 6))), (a, d, i) => {
          const x = Math.cos(a) * d * 0.55,
            z = Math.sin(a) * d * 0.55,
            h = g.rand(0.6, 1.05),
            b = g.r() * 6.28;
          g.tube(
            [
              [x, 0, z, 0.014],
              [x * 1.15, h, z * 1.15, 0.008],
            ],
            4,
            col('#6f9f4a'),
          );
          for (let j = 0; j < (g.q < 1 ? 4 : 8); j++) {
            const t = 0.25 + (j / 8) * 0.75;
            g.stand(x * (1 + 0.15 * t), h * t, z * (1 + 0.15 * t), b + (j % 2) * 3.14, 0.34, 0.085, 1, CELLS.long, c[j % 3], {
              droop: 0.7,
              seg: 3,
              ao: 0.7,
            });
          }
        });
        for (let i = 0; i < (g.q < 0.2 ? 0 : g.of(3, 1, 5, 0, 2, 2)); i++) {
          const a = i * 2.4 + 1,
            x = Math.cos(a) * 0.3,
            z = Math.sin(a) * 0.3;
          g.tube(
            [
              [x, 0, z, 0.012],
              [x, 0.36, z, 0.012],
            ],
            4,
            col('#6f9f4a'),
          );
          for (let j = 0; j < 9; j++)
            g.ball(
              x + Math.cos(j * 2.4) * 0.03,
              0.34 + j * 0.019,
              z + Math.sin(j * 2.4) * 0.03,
              0.03 - j * 0.0018,
              0.022,
              0.03 - j * 0.0018,
              col(j % 2 ? '#d8434a' : '#ee6a55'),
              { seg: 6, ao: 1 },
            );
        }
      },
    },
    coffee: {
      bend: 0.05,
      make(g) {
        const tall = g.of(2, 2.5, 1.6, 2.2, 1.8, 2.7),
          c = C('#1f5a34', '#3a7d3f', '#6aa656'),
          stems = g.of(1, 1, 3, 2, 2, 1),
          cherry = (x, y, z, f) => g.crop(x, y, z, f);
        for (let m = 0; m < stems; m++) {
          const a0 = m * 2.2 + g.dice(0, 2),
            off = stems > 1 ? 0.14 : 0,
            [, , , at] = trunk(
              g,
              tall * (m ? 0.8 : 1),
              0.045,
              0.015,
              0.15,
              bark('#7a6a58', '#9a8b70'),
              Math.cos(a0) * off,
              Math.sin(a0) * off,
            ),
            tiers = g.q < 1 ? 5 : 9;
          for (let i = 0; i < tiers; i++) {
            const t = 0.22 + (i / tiers) * 0.76,
              y = t * tall * (m ? 0.8 : 1),
              [x, z] = at(y),
              L = (1.05 - t * 0.72) * g.dice(0.75, 1.15);
            for (let j = 0; j < 4; j++) {
              // Pairs of level branches, each pair across the one below
              const a = a0 + i * 1.2 + j * 1.571,
                X = x + Math.cos(a) * L,
                Z = z + Math.sin(a) * L;
              g.limb([x, y, z], [X, y + 0.04, Z], 0.014, 0.005, col('#7f7458'), { seg: 4, n: 2, sag: 0.05 });
              for (let k = 0; k < (g.q < 0.2 ? 2 : 4); k++) {
                const u = (k + 1) / 4,
                  px = mix(x, X, u),
                  pz = mix(z, Z, u);
                for (const s of [-1, 1])
                  g.stand(px, y + 0.02, pz, a + s * 1.1, 0.3, 0.13, 1.15, CELLS.long, c[(i + k) % 3], {
                    droop: 0.6,
                    seg: 2,
                    ao: 0.6,
                    up: 1,
                  });
                if (g.q === 1 && (i + k) % 2)
                  for (let n = 0; n < 3; n++)
                    cherry(px, y, pz, () =>
                      g.ball(
                        px + Math.cos(n * 2.1) * 0.03,
                        y - 0.01,
                        pz + Math.sin(n * 2.1) * 0.03,
                        0.021,
                        0.024,
                        0.021,
                        col(n ? '#c9302c' : '#e0862f'),
                        { seg: 6, ao: 1 },
                      ),
                    );
              }
            }
          }
          const [x, z] = at(tall * (m ? 0.8 : 1));
          for (let i = 0; i < 5; i++)
            g.stand(x, tall * (m ? 0.8 : 1) - 0.06, z, i * 2.4, 0.3, 0.13, 0.5, CELLS.long, c[2], { droop: 0.6, seg: 2 });
        }
      },
    },
    breadfruit: {
      bend: 0.03,
      fall: 0,
      make(g) {
        g.canopy({
          bark: bark('#776a5b', '#a59683'),
          h: g.of(5, 6.4, 3.6, 4.4, 7, 3.2),
          r: g.of(0.5, 0.46, 0.46, 0.56, 0.44, 0.42),
          flare: 1.3,
          stems: g.of(1, 1, 2, 1, 1, 2),
          splay: 0.3,
          limbs: g.of(10, 8, 11, 12, 8, 9),
          fork: 0.35,
          wide: g.of(3.9, 3.1, 4.3, 4.7, 2.7, 3.9),
          top: g.of(12.2, 13.9, 10.7, 11, 14.8, 9.5),
          low: g.of(7.2, 8.6, 5.9, 6, 9.1, 5.2),
          blob: g.of(2.4, 2.2, 2.35, 2.4, 2.15, 2.2),
          lean: 0.06,
          n: 46,
          size: 1.75,
          cell: CELLS.broad,
          cols: C('#1f5030', '#3c7d3b', '#86b84f'),
          bloom: { n: 1.2, size: 0.5, cell: CELLS.bloom, cols: C('#c5cf5a', '#a9bf4c') },
          fruit: { n: 4, r: 0.17, long: 1.12, seg: 7, cols: C('#b5bf52', '#9fb347', '#c6c463') },
          o: { core: 0.6 },
        });
      },
    },
    cocoa: {
      bend: 0.045,
      make(g) {
        const top = g.of(1.5, 2, 1.2, 1.7, 2.3, 1),
          wood = bark('#5a4334', '#8b705a'),
          [x, y, z, at] = trunk(g, top, 0.085, 0.06, g.of(0.12, 0.35, 0.1, 0.25, 0.1, 0.4), wood),
          arms = g.of(5, 4, 6, 5, 4, 7),
          cs = C('#1f5a30', '#4a8a3c', '#b57a45'); // the youngest leaves hang down red
        for (let i = 0; i < arms; i++) {
          const a = (i / arms) * 6.28 + g.dice(-0.4, 0.4),
            d = g.dice(0.55, 1.05),
            up = g.dice(0.45, 1),
            X = x + Math.cos(a) * d,
            Z = z + Math.sin(a) * d;
          g.limb([x, y - 0.06, z], [X, y + up, Z], 0.05, 0.015, wood(0.8), { seg: 5, n: 2, wob: 0.12 });
          for (let j = 0; j < g.many(26); j++) {
            const u = Math.sqrt((j + 0.5) / 26),
              b = j * 2.4;
            g.stand(
              X + Math.cos(b) * u * 0.5,
              y + up + g.rand(-0.22, 0.28),
              Z + Math.sin(b) * u * 0.5,
              b,
              0.46,
              0.18,
              g.rand(1.1, 1.9),
              CELLS.long,
              j % 9 ? cs[j % 2] : cs[2],
              {
                droop: 0.9,
                seg: 3,
                ao: 0.6,
                up: 0.9,
              },
            );
          }
        }
        const pods = g.q < 0.2 ? 0 : g.of(6, 4, 8, 3, 7, 5);
        for (let i = 0; i < pods; i++) {
          const h = mix(0.35, top * 0.92, i / pods),
            [px, pz, r] = at(h),
            a = i * 2.4 + 1,
            c = ['#d9862c', '#a8352c', '#e0b23a'][(i + g.form) % 3];
          const X = px + Math.cos(a) * (r + 0.055),
            Z = pz + Math.sin(a) * (r + 0.055);
          g.crop(px + Math.cos(a) * r, h + 0.03, pz + Math.sin(a) * r, () => {
            g.ball(X, h - 0.07, Z, 0.056, 0.115, 0.056, col(c), { seg: 9, rough: 0.05, ao: 0.9 });
            g.ball(X, h - 0.17, Z, 0.022, 0.045, 0.022, col(c), { seg: 6, ao: 1 });
          });
        }
      },
    },
    vanilla: {
      bend: 0.03,
      make(g) {
        // As it looks in the seed bank. In the land it goes up a tree: see climb.js
        const top = g.of(0.95, 1.25, 0.75, 1.1, 0.85, 1.4),
          [x, , z, at] = trunk(g, top, 0.15, 0.12, 0.08, bark('#4b392d', '#7d6550'));
        g.ball(x, top - 0.1, z, 0.125, 0.03, 0.125, col('#b08f68'), { kind: 1, seg: 9, ao: 1 });
        const c = C('#4f8f45', '#76b257', '#a6d071'),
          vines = g.of(2, 2, 3, 1, 3, 2);
        for (let m = 0; m < vines; m++) {
          const P = [],
            n = g.q < 1 ? 7 : 20,
            spot = (t) => {
              const h = Math.sin(Math.min(1, t * 1.25) * 1.57) * top * 1.02 - Math.max(0, t - 0.82) * 2.4,
                a = m * 2.1 + t * 6.5 + g.form,
                [px, pz, r] = at(clamp(h, 0, top)),
                R = r + 0.03 + Math.max(0, t - 0.78) * 0.55 + Math.max(0, 0.06 - t) * 4;
              return [px + Math.cos(a) * R, Math.max(0.02, h), pz + Math.sin(a) * R, a];
            };
          for (let j = 0; j <= n; j++) P.push([...spot(j / n).slice(0, 3), 0.015]);
          g.tube(P, 5, col('#7fae55'));
          const leaves = g.many(17);
          for (let j = 1; j < leaves; j++) {
            const [px, py, pz, a] = spot(j / leaves);
            g.stand(px, py, pz, a + (j % 2 ? 0.7 : -0.7), 0.25, 0.1, 0.95, CELLS.long, c[j % 3], {
              droop: 0.5,
              seg: 3,
              ao: 0.75,
              sway: 0.4,
            });
          }
          if (g.q < 0.2) continue;
          const [px, py, pz, a] = spot(0.66);
          for (let j = 0; j < 5; j++)
            g.crop(px, py, pz, () =>
              g.tube(
                [
                  [px + Math.cos(a + j * 0.25) * 0.03, py - 0.02, pz + Math.sin(a + j * 0.25) * 0.03, 0.009],
                  [px + Math.cos(a + j * 0.25) * 0.085, py - 0.3, pz + Math.sin(a + j * 0.25) * 0.085, 0.008],
                ],
                4,
                col(j % 2 ? '#6d8f3c' : '#4d3a22'),
              ),
            );
          const [fx, fy, fz, b] = spot(0.86);
          for (let j = 0; j < 3; j++)
            g.stand(fx, fy, fz, b + j * 1.1 - 1.1, 0.17, 0.17, 0.7, CELLS.trumpet, col('#f4f2b8'), { droop: 0.2, seg: 2, ao: 1 });
        }
      },
    },
  });
}
