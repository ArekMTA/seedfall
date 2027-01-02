/* The plants of the highland, built with the same tools as the desert's in flora.js. Most keep low, and make their own shelter. */
{
  const bark = (a, b) => (t) => tint(col(a), col(b), t);
  // Little flowers on short stalks, turned towards the sun
  const nods = (g, n, wide, lift, size, cell, cs, stalk = '#7f9560') =>
    ring(g.many(n), (a, d, i) => {
      const x = Math.cos(a) * d * wide,
        z = Math.sin(a) * d * wide,
        y = g.rand(...lift);
      if (g.q === 1)
        g.tube(
          [
            [x, 0, z, 0.005],
            [x + 0.01, y, z, 0.004],
          ],
          3,
          col(stalk),
        );
      const s = size * g.rand(0.8, 1.2) * Math.sqrt(g.grow);
      g.card(
        x + 0.01,
        y + 0.01,
        z,
        V3(g.rand(-0.3, 0.3), 1, g.rand(0, 0.5)).normalize(),
        g.r() * 6.28,
        s,
        s,
        cell,
        cs[i % cs.length],
        V3(0, 1, 0.2),
        { kind: 3, sway: 0.5 },
      );
    });
  // A branch of needles: flat sprays to both sides and over the top, longest in the middle, dipping under their own weight
  const bough = (g, x, y, z, a, L, rise, c) => {
    const n = g.q === 1 ? 26 : 7,
      big = g.q === 1 ? 1 : 1.45;
    for (let i = 0; i < n; i++) {
      const t = mix(0.28, 1, i / (n - 1)),
        side = i === n - 1 ? 0 : i % 3 === 2 ? 0 : i % 3 ? 1 : -1,
        d = L * t * 0.8,
        len = (g.q === 1 ? 0.78 : 1) * (0.55 + 0.42 * L) * (1.12 - 0.5 * t) * g.rand(0.85, 1.15) * Math.sqrt(big);
      g.stand(
        x + Math.cos(a) * d,
        y + rise * t - 0.12 * t * t * L + (side ? 0 : 0.07),
        z + Math.sin(a) * d,
        a + side * g.rand(0.75, 1.15),
        len,
        len * 0.6 * big,
        side ? g.rand(1.2, 1.5) : g.rand(0.85, 1.25),
        CELLS.frond,
        ramp3(c, clamp(0.18 + t * 0.45 + g.rand(-0.14, 0.18))),
        { droop: 0.55, sway: 0.5, ao: mix(0.45, 0.85, t), seg: 2 },
      );
    }
  };
  // Berries over the outside of a low mound. Too small to see from further off
  const berries = (g, n, wide, tall, r, cs) => {
    if (g.q === 1)
      ring(g.many(n), (a, d, i) => {
        const s = r * g.rand(0.8, 1.2) * Math.sqrt(g.grow),
          at = [Math.cos(a) * d * wide, tall * Math.sqrt(1.08 - d * d) * g.rand(0.8, 1.02), Math.sin(a) * d * wide];
        g.crop(...at, () => g.ball(...at, s, s * 0.94, s, cs[i % cs.length], { seg: 4, ao: 1 }));
      });
  };
  Object.assign(FLORA, {
    reindeer: {
      bend: 0,
      make(g) {
        const c = g.of(
            C('#8f9f92', '#bfccb9', '#e6ebd9'),
            C('#9aa697', '#c8d0b8', '#ecedd6'),
            C('#869a94', '#b4c7be', '#dfe9de'),
            C('#a3a58a', '#cfcfae', '#eeeacb'),
            C('#8f9f92', '#c3cdb6', '#e9ebd2'),
            C('#93a39c', '#bccabf', '#e2e8da'),
          ),
          wide = g.of(0.75, 0.5, 0.9, 0.65, 0.85, 0.4);
        ring(g.less(g.of(10, 6, 14, 8, 12, 5)) | 0, (a, d) => {
          const r = g.dice(0.13, 0.25) * (1.15 - d * 0.35);
          g.crown(Math.cos(a) * d * wide, r * 0.35, Math.sin(a) * d * wide, r, r * 0.72, r, 22, 0.15, CELLS.lichen, c, {
            core: 0.86,
            flat: -0.1,
            sway: 0,
            spread: 0.9,
          });
        });
      },
    },
    campion: {
      bend: 0,
      make(g) {
        const c = C('#3c6b38', '#5f9446', '#8dba58'),
          pink = g.of(
            C('#f07fb4', '#f6a3c8', '#e5639f'),
            C('#f6a3c8', '#fbc6dc', '#ee86b6'),
            C('#e5639f', '#f07fb4', '#d84f90'),
            C('#f08cba', '#fde0ea', '#f6a3c8'),
            C('#f07fb4', '#e86aa6', '#f6a3c8'),
            C('#ee86b6', '#f6a3c8', '#f9b6d2'),
          ),
          mats = g.of(3, 1, 5, 2, 4, 1),
          wide = g.of(0.5, 0, 0.66, 0.45, 0.55, 0);
        ring(mats, (a, d) => {
          const r = g.dice(0.28, 0.44) * (mats < 2 ? 1.3 : 1),
            x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = r * g.dice(0.36, 0.5);
          g.ball(x, 0.01, z, r, h, r, c[1], { kind: 7, seg: g.q < 1 ? 8 : 14, rough: 0.07, ao: 0.6 });
          g.crown(x, 0.01, z, r, h, r, 40 * r, 0.13, CELLS.needle, c, { core: 0, flat: 0.05, sway: 0, spread: 0.3 });
          g.dots(x, 0.015, z, r, h, r, (g.form === 1 ? 34 : 60) * r, 0.085, CELLS.bloom, pink, { flat: 0.1 });
        });
      },
    },
    avens: {
      bend: 0.05,
      make(g) {
        const wide = g.of(0.85, 0.6, 1, 0.75, 0.9, 0.5);
        ring(g.many(g.of(52, 34, 64, 44, 56, 26)), (a, d, i) =>
          g.card(
            Math.cos(a) * d * wide,
            0.035 + (1 - d) * 0.05 + g.rand(0, 0.035),
            Math.sin(a) * d * wide,
            V3(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize(),
            g.r() * 6.28,
            0.24 * g.grow,
            0.24 * g.grow,
            CELLS.small,
            C('#2f5f38', '#4b7f42', '#71a055')[i % 3],
            V3(0, 1, 0),
            { kind: 3, sway: 0.1, ao: mix(0.7, 1, d) },
          ),
        );
        nods(g, g.of(15, 9, 21, 7, 18, 11), wide * 0.92, [0.1, 0.19], 0.115, CELLS.bloom, C('#fffdf2', '#ffffff', '#fff6e2'));
        // Some have gone to seed: twists of silver feather
        if (g.q > 0.2)
          ring(g.many(g.of(3, 2, 2, 12, 3, 0)), (a, d) =>
            g.cross(
              Math.cos(a + 1) * d * wide * 0.8,
              0.05,
              Math.sin(a + 1) * d * wide * 0.8,
              0.17,
              0.1,
              CELLS.plume,
              col('#e9e4d6'),
              {
                kind: 3,
              },
            ),
          );
      },
    },
    juniper: {
      bend: 0.02,
      make(g) {
        const c = g.form % 2 ? C('#2f5650', '#4f7d6c', '#8fb49a') : C('#2f5140', '#4d7a54', '#8aac72'),
          arms = g.of(7, 5, 9, 6, 8, 10),
          wide = g.of(0.95, 0.75, 1.1, 1.2, 0.85, 1),
          tall = g.of(0.34, 0.5, 0.28, 0.24, 0.6, 0.4),
          turn = g.dice(0, 6.28);
        for (let i = 0; i < arms; i++) {
          const a = turn + (i / arms) * 6.28 + g.dice(-0.35, 0.35),
            L = wide * g.dice(0.55, 1.1),
            up = tall * g.dice(0.7, 1.2),
            x = Math.cos(a) * L,
            z = Math.sin(a) * L;
          if (g.q === 1) g.limb([0, 0.02, 0], [x, up * 0.7, z], 0.045, 0.012, col('#7d5b48'), { seg: 5, n: 3, wob: 0.14 });
          for (const [t, r] of [
            [0.45, 0.3],
            [0.95, 0.27],
          ])
            if (g.q === 1 || t > 0.5)
              g.crown(x * t, up * (0.6 + t * 0.35), z * t, r * 1.15, r * 0.62, r * 1.15, 15, 0.25, CELLS.needle, c, {
                core: 0.6,
                flat: -0.35,
                up: 0.6,
              });
        }
        if (g.form % 3 !== 1) berries(g, 26, wide * 0.85, tall * 1.55, 0.027, C('#4a5f96', '#6f83b5', '#39497a'));
      },
    },
    heather: {
      bend: 0.07,
      make(g) {
        const c = C('#38502f', '#587544', '#87995a'),
          hue = g.of(
            C('#b566b8', '#cf8ccb', '#9a4c9f'),
            C('#a557b0', '#c07cc6', '#8b4496'),
            C('#c479c2', '#dea6d8', '#aa5cab'),
            C('#b566b8', '#9a4c9f', '#d493cd'),
            C('#cf7fae', '#e3a5c6', '#b55e93'),
            C('#d9c0dc', '#f0e2f0', '#b98fc0'),
          ),
          mounds = g.of(4, 2, 6, 3, 5, 3),
          wide = g.of(0.5, 0.3, 0.7, 0.55, 0.6, 0.4),
          tall = g.of(0.42, 0.55, 0.34, 0.48, 0.38, 0.62);
        ring(mounds, (a, d) => {
          const r = g.dice(0.3, 0.45),
            x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = tall * g.dice(0.8, 1.15),
            thick = g.dice(26, 40);
          g.crown(x, h * 0.42, z, r, h * 0.5, r, 26, 0.24, CELLS.needle, c, { core: 0.75, flat: -0.5 });
          // Sprigs crowded with tiny bells, all reaching up
          ring(g.many(thick * 1.3), (b, e, i) =>
            g.stand(
              x + Math.cos(b) * e * r * 0.95,
              h * (0.72 - e * 0.35),
              z + Math.sin(b) * e * r * 0.95,
              b,
              h * 0.55 * g.rand(0.75, 1.2),
              0.062 * g.grow,
              e * 0.5,
              CELLS.spike,
              hue[i % 3],
              { kind: 3, droop: 0.1, seg: 1, ao: 0.75 },
            ),
          );
        });
      },
    },
    cottongrass: {
      bend: 0.35,
      make(g) {
        const clumps = g.of(4, 2, 6, 3, 5, 2),
          wide = g.of(0.62, 0.4, 0.8, 0.66, 0.7, 0.3);
        ring(clumps, (a, d) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            h = g.dice(0.42, 0.68),
            heads = g.dice(5, 12);
          g.tuft(x, z, g.less(34), h * 0.72, 0.3, 0.011, C('#4f7a48', '#6b8f4e'), C('#a5ad62', '#c29a5a', '#8fa85c'));
          ring(g.many(heads), (b, e) => {
            const L = h * g.rand(0.9, 1.3),
              out = e * 0.26,
              X = x + Math.cos(b) * out,
              Z = z + Math.sin(b) * out;
            if (g.q > 0.2)
              g.tube(
                [
                  [x + Math.cos(b) * out * 0.3, 0, z + Math.sin(b) * out * 0.3, 0.006],
                  [X, L, Z, 0.005],
                ],
                3,
                col('#8fa45f'),
                { kind: 4, sway: 0.5 },
              );
            const tuft = () => {
              const s = 0.05 * g.rand(0.8, 1.25) * Math.sqrt(g.grow);
              g.ball(X + 0.015, L + s * 0.3, Z, s, s * 0.85, s, col('#fbf7ea'), {
                kind: 2,
                seg: 7,
                rough: 0.28,
                sway: 0.5,
                ao: 0.95,
              });
              if (g.q === 1)
                for (let k = 0; k < 2; k++)
                  g.stand(X, L + s * 0.6, Z, b + k * 2.6, 0.12, 0.1, 1.7, CELLS.plume, col('#ffffff'), {
                    kind: 3,
                    droop: 1,
                    seg: 2,
                  });
            };
            if (g.r() < 0.7) g.crop(X, L, Z, tuft);
            else tuft();
          });
        });
      },
    },
    blueberry: {
      bend: 0.06,
      fall: 1.25,
      scarlet: true,
      drop: 0.5,
      make(g) {
        const c = C('#3b6a3c', '#639a4b', '#a3c96a'),
          mounds = g.of(4, 2, 5, 3, 6, 3),
          wide = g.of(0.5, 0.3, 0.68, 0.5, 0.62, 0.42),
          tall = g.of(0.48, 0.66, 0.4, 0.56, 0.44, 0.74);
        ring(mounds, (a, d) => {
          const r = g.dice(0.3, 0.44),
            h = tall * g.dice(0.8, 1.15),
            x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide;
          for (let i = 0; i < 3; i++) {
            const b = g.dice(0, 6.28);
            if (g.q === 1 && !i)
              g.limb([x, 0, z], [x + Math.cos(b) * r * 0.6, h * 0.8, z + Math.sin(b) * r * 0.6], 0.012, 0.005, col('#8a5a44'), {
                seg: 4,
                n: 2,
              });
          }
          g.crown(x, h * 0.6, z, r, h * 0.48, r, 30, 0.27, CELLS.small, c, { core: 0.6, flat: -0.7 });
          const from = g.at;
          berries(g, 26, r * 1.02, h * 0.53, 0.036, C('#2b3a8c', '#3f55b0', '#6079cf'));
          g.pose(from, x, h * 0.52, z, 0);
        });
      },
    },
    potato: {
      bend: 0.1,
      make(g) {
        const c = C('#3c6f3a', '#5f9a48', '#93bf60'),
          bloom = g.of(C('#ffffff'), C('#c6a2e0'), C('#ffffff', '#f3dcf0'), C('#a983d6'), C('#fdf3f6'), C('#c6a2e0')),
          stems = g.of(7, 4, 10, 6, 8, 5),
          tall = g.of(0.46, 0.58, 0.4, 0.5, 0.36, 0.62);
        ring(stems, (a, d, i) => {
          const h = tall * g.dice(0.75, 1.15),
            x0 = Math.cos(a) * d * 0.25,
            z0 = Math.sin(a) * d * 0.25,
            x1 = Math.cos(a) * d * 0.66,
            z1 = Math.sin(a) * d * 0.66;
          if (g.q > 0.2) g.limb([x0, 0, z0], [x1, h, z1], 0.014, 0.008, col('#7f9a52'), { seg: 4, n: 2, sag: 0.05 });
          for (let k = 0; k < g.many(7); k++) {
            const t = 0.3 + (k / 7) * 0.7,
              b = k * 2.4 + a;
            g.card(
              mix(x0, x1, t) + Math.cos(b) * 0.12,
              h * t + 0.02,
              mix(z0, z1, t) + Math.sin(b) * 0.12,
              V3(Math.cos(b) * 0.6, 1, Math.sin(b) * 0.6).normalize(),
              b,
              0.3 * g.grow,
              0.3 * g.grow,
              CELLS.broad,
              c[k % 3],
              V3(Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3),
              { ao: mix(0.55, 1, t) },
            );
          }
          if (i % 2 === g.form % 2)
            for (let k = 0; k < (g.q < 1 ? 1 : 3); k++)
              g.card(
                x1 + Math.cos(k * 2.1) * 0.05,
                h + 0.07 + k * 0.014,
                z1 + Math.sin(k * 2.1) * 0.05,
                V3(Math.cos(k * 2.1) * 0.5, 1, Math.sin(k * 2.1) * 0.5).normalize(),
                k,
                0.085 * Math.sqrt(g.grow),
                0.085 * Math.sqrt(g.grow),
                CELLS.bloom,
                bloom[k % bloom.length],
                V3(0, 1, 0),
                { kind: 3 },
              );
        });
        // A few have pushed up out of the ground
        if (g.q > 0.2)
          ring(g.of(3, 1, 4, 2, 3, 2), (a, d, i) =>
            g.crop(Math.cos(a) * 0.34, -0.08, Math.sin(a) * 0.34, () =>
              g.ball(
                Math.cos(a) * 0.34,
                0.012,
                Math.sin(a) * 0.34,
                0.062,
                0.042,
                0.05,
                C('#c9a468', '#b98a5c', '#a8607a')[(i + g.form) % 3],
                {
                  seg: 8,
                  rough: 0.1,
                  ao: 0.8,
                },
              ),
            ),
          );
      },
    },
    birch: {
      bend: 0.06,
      fall: 1,
      drop: 1,
      make(g) {
        g.canopy({
          bark: bark('#d8d0c4', '#f0ebe0'),
          h: g.of(3.6, 4.5, 2.6, 3.2, 4.8, 2.2),
          r: g.of(0.15, 0.15, 0.12, 0.17, 0.14, 0.11),
          flare: 0.5,
          stems: g.of(1, 1, 3, 2, 1, 4),
          splay: 0.2,
          limbs: g.of(9, 8, 10, 10, 7, 9),
          fork: 0.35,
          snags: g.of(1, 0, 1, 2, 1, 0),
          wide: g.of(1.35, 1.05, 1.7, 1.65, 0.95, 1.75),
          top: g.of(7.4, 8.8, 6.4, 7, 9.6, 5.4),
          low: g.of(3.5, 4.3, 3, 3.2, 4.8, 2.4),
          blob: g.of(1.12, 1.05, 1.08, 1.15, 1, 1.05),
          lean: 0.12,
          n: 38,
          size: 0.72,
          cell: CELLS.small,
          cols: C('#4f7f3c', '#87b04e', '#cfdc7c'),
          o: { core: 0.3 },
        });
      },
    },
    stonepine: {
      bend: 0.016,
      fine: 0.55,
      make(g) {
        const top = g.of(14.5, 17, 11.5, 13, 18.5, 9.5),
          wide = g.of(2.5, 2.1, 2.7, 3, 2, 2.6),
          foot = g.of(1.5, 2.2, 0.9, 1.8, 2.6, 0.6), // where the lowest branches start
          tiers = g.of(8, 9, 7, 7, 10, 6),
          lean = g.dice(0, 0.5),
          way = g.dice(0, 6.28),
          wood = bark('#57504b', '#857468'),
          c = g.of(
            C('#2b5743', '#4b8058', '#90b070'),
            C('#295044', '#467a5c', '#86ab7a'),
            C('#305a45', '#52855c', '#9bb876'),
            C('#2b5743', '#4b8058', '#90b070'),
            C('#274d41', '#407456', '#7da572'),
            C('#2a4b38', '#4a7a52', '#96b070'),
          ),
          at = (y) => [Math.cos(way) * lean * (y / top) ** 2, Math.sin(way) * lean * (y / top) ** 2],
          P = [];
        for (let i = 0; i <= 7; i++) {
          const y = (i / 7) * top * 0.96;
          P.push([at(y)[0], y - 0.12, at(y)[1], mix(0.36, 0.05, i / 7) * (i ? 1 : 1.5) * (top / 14)]);
        }
        g.tube(P, g.q < 1 ? 6 : 10, wood, { ao: [0.7, 1] });
        for (let t = 0; t < tiers; t++) {
          const u = t / (tiers - 1),
            y = mix(foot, top * 0.95, u),
            // Fullest a third of the way up, and blunt at the top
            R = wide * Math.sin(mix(0.85, 2.85, u ** 0.9)) * g.dice(0.86, 1.1) + 0.25,
            arms = Math.max(1, Math.round(mix(6, 2, u) * g.dice(0.85, 1.15))),
            turn = g.dice(0, 6.28),
            [cx, cz] = at(y);
          for (let i = 0; i < arms; i++) {
            const a = turn + (i / arms) * 6.28 + g.dice(-0.25, 0.25),
              d = R * g.dice(0.5, 0.78),
              r = (0.5 + R * 0.36) * g.dice(0.82, 1.2),
              x = cx + Math.cos(a) * d,
              z = cz + Math.sin(a) * d,
              Y = y + g.dice(-0.25, 0.3);
            if (g.q > 0.2)
              g.limb([cx, y - 0.25, cz], [x, Y, z], 0.1 * (1.1 - u * 0.7), 0.02, wood(0.7), { seg: 5, n: 2, sag: -0.1 });
            if (g.q < 0.2)
              g.crown(x, Y, z, r, r * 0.66, r, 40, 0.46, CELLS.needle, c, { core: 0, flat: -0.6, up: 0.5, sway: 0.5 });
            else bough(g, cx, y - 0.1, cz, a, d + r * 0.55, Y - y + r * 0.1, c);
            // Cones sit upright, purple and sticky
            if (g.q === 1 && u > 0.45 && i % 2 === 0)
              g.crop(x, Y + r * 0.6, z, () =>
                g.ball(x, Y + r * 0.68, z, 0.07, 0.11, 0.07, col('#6b4a5e'), { seg: 7, rough: 0.16, ao: 1 }),
              );
          }
        }
        const [tx, tz] = at(top);
        if (g.q < 0.2) g.crown(tx, top, tz, 0.5, 0.75, 0.5, 26, 0.42, CELLS.needle, c, { core: 0, up: 0.5, sway: 0.5 });
        else
          for (let i = 0; i < 9; i++)
            g.stand(tx, top - 0.5 + i * 0.07, tz, way + i * 2.4, 0.95, 0.5, 0.95 - i * 0.1, CELLS.frond, c[1 + (i % 2)], {
              droop: 0.3,
              sway: 0.5,
              ao: 0.8,
            });
        // Snapped lower limbs, from before it was this tall
        if (g.q > 0.2)
          for (let i = 0; i < g.of(2, 4, 0, 3, 5, 1); i++) {
            const a = way + i * 2.1,
              y = foot * g.dice(0.35, 0.85);
            g.limb([0, y, 0], [Math.cos(a) * 0.9, y + 0.12, Math.sin(a) * 0.9], 0.05, 0.012, col('#8c8078'), {
              seg: 4,
              n: 2,
              wob: 0.2,
            });
          }
      },
    },
    strawberry: {
      bend: 0.06,
      make(g) {
        const wide = g.of(0.85, 0.55, 1, 0.75, 0.9, 0.5),
          c = C('#3f7f3c', '#62a04a', '#96c763');
        ring(g.many(g.of(34, 20, 44, 28, 38, 18)), (a, d, i) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            y = g.rand(0.07, 0.17);
          g.card(
            x,
            y,
            z,
            V3(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35).normalize(),
            g.r() * 6.28,
            0.2 * g.grow,
            0.2 * g.grow,
            CELLS.broad,
            c[i % 3],
            V3(0, 1, 0),
            { kind: 3, sway: 0.25, ao: mix(0.65, 1, d) },
          );
        });
        nods(g, g.of(6, 4, 8, 11, 5, 3), wide * 0.9, [0.14, 0.21], 0.075, CELLS.bloom, C('#ffffff', '#fffaf0'));
        // The fruit hangs out at the edges, where you can find it
        if (g.q > 0.2)
          ring(g.many(g.of(14, 9, 18, 5, 16, 12)), (a, d) => {
            const x = Math.cos(a + 0.7) * (0.35 + d * 0.65) * wide,
              z = Math.sin(a + 0.7) * (0.35 + d * 0.65) * wide,
              y = g.rand(0.09, 0.17),
              s = 0.021 * Math.sqrt(g.grow);
            g.crop(x, y + s * 1.3, z, () => {
              g.ball(x, y, z, s, s * 1.3, s, col(g.r() < 0.18 ? '#f1c9a0' : '#d9302f'), { seg: 7, ao: 1 });
              if (g.q === 1) g.ball(x, y + s * 1.2, z, s * 0.9, s * 0.25, s * 0.9, col('#6fa04a'), { seg: 5, ao: 1 });
            });
          });
        // Runners, feeling their way out
        if (g.q === 1)
          for (let i = 0; i < g.of(3, 2, 5, 3, 4, 2); i++) {
            const a = i * 2.1 + g.form;
            g.tube(
              [
                [Math.cos(a) * wide * 0.5, 0.05, Math.sin(a) * wide * 0.5, 0.005],
                [Math.cos(a) * wide * 0.85, 0.11, Math.sin(a) * wide * 0.85, 0.005],
                [Math.cos(a + 0.2) * wide * 1.2, 0.015, Math.sin(a + 0.2) * wide * 1.2, 0.004],
              ],
              4,
              col('#c2705c'),
            );
          }
      },
    },
    mint: {
      bend: 0.16,
      make(g) {
        const c = C('#2f7d4e', '#4fa862', '#8fd08a'),
          lilac = C('#c3a5e2', '#dcc8f0', '#b18fd8');
        ring(g.many(g.less(g.of(22, 13, 28, 18, 24, 10))), (a, d, i) => {
          const x = Math.cos(a) * d * 0.72,
            z = Math.sin(a) * d * 0.72,
            h = g.rand(0.26, 0.46) * g.of(1, 1.25, 0.85, 1, 0.9, 1.35),
            b = g.r() * 3.14;
          const sprig = () => {
            if (g.q > 0.2)
              g.tube(
                [
                  [x, 0, z, 0.008],
                  [x * 1.06, h, z * 1.06, 0.005],
                ],
                4,
                col('#7f6a5c'),
                { kind: 4, sway: 0.5 },
              );
            // Leaves in pairs, each pair across the last
            const pairs = g.q < 1 ? 3 : 6;
            for (let k = 0; k < pairs; k++) {
              const t = 0.22 + (k / pairs) * 0.8;
              for (const s of [0, 3.14])
                g.stand(
                  x * (1 + 0.06 * t),
                  h * t,
                  z * (1 + 0.06 * t),
                  b + (k % 2) * 1.57 + s,
                  (0.15 - t * 0.055) * g.grow,
                  0.085 * g.grow,
                  1.15,
                  CELLS.long,
                  c[(k + i) % 3],
                  {
                    droop: 0.5,
                    seg: 2,
                    ao: mix(0.55, 1, t),
                  },
                );
            }
            if (i % 3 === 0 || g.form === 3)
              g.cross(x * 1.06, h * 0.98, z * 1.06, 0.13, 0.05 * g.grow, CELLS.spike, lilac[i % 3], { kind: 3, seg: 1 });
          };
          // Every other sprig is cut, and comes up again
          if (i % 2) g.crop(x, 0, z, sprig);
          else sprig();
        });
      },
    },
    apple: {
      bend: 0.035,
      fall: 0.7,
      drop: 1,
      make(g) {
        // All of them bear apples. Half have some late blossom as well, which you leave alone
        const ripe = g.form % 2,
          load = {
            fruit: { n: 9, r: 0.066, cols: C('#d23b30', '#e66a3c', '#c22c33') },
            ...(ripe ? {} : { bloom: { n: 16, size: 0.21, cell: CELLS.bloom, cols: C('#fff3f4', '#fbd3de', '#f6b6cb') } }),
          };
        g.canopy({
          bark: bark('#6a5a50', '#9a8878'),
          h: g.of(1.7, 2, 1.3, 1.5, 2.3, 1.2),
          r: g.of(0.2, 0.19, 0.17, 0.23, 0.18, 0.17),
          stems: g.of(1, 1, 2, 1, 1, 2),
          splay: 0.42,
          limbs: g.of(7, 6, 8, 9, 6, 7),
          fork: 0.4,
          snags: g.of(0, 1, 0, 1, 1, 0),
          wide: g.of(2, 1.7, 2.3, 2.5, 1.4, 2.2),
          top: g.of(4.7, 5.5, 4, 4.3, 6, 3.6),
          low: g.of(2.7, 3.1, 2.1, 2.3, 3.4, 1.9),
          blob: g.of(1.25, 1.15, 1.2, 1.25, 1.1, 1.15),
          lean: 0.2,
          n: 34,
          size: 0.82,
          cell: CELLS.broad,
          cols: ripe ? C('#3a6a34', '#69994a', '#b0cc6c') : C('#4d7f3e', '#86b257', '#c6dd88'),
          ...load,
          o: { core: g.q < 1 ? 0 : 0.45 },
        });
      },
    },
    bluebell: {
      bend: 0.24,
      make(g) {
        const wide = g.of(0.72, 0.45, 0.85, 0.65, 0.78, 0.4),
          hue = g.of(
            C('#5661d8', '#7480ea', '#4a50c0'),
            C('#5f66dd', '#8b92f0', '#4c55c8'),
            C('#6a63dc', '#8f85ec', '#5850c4'),
            C('#5661d8', '#6f7be6', '#4a50c0'),
            C('#5661d8', '#9aa2f4', '#5f66dd'),
            C('#7480ea', '#eceafd', '#5661d8'),
          );
        ring(g.less(g.of(11, 6, 15, 9, 13, 5)) | 0, (a, d, i) => {
          const x = Math.cos(a) * d * wide,
            z = Math.sin(a) * d * wide,
            b = a + g.dice(-1, 1),
            h = g.dice(0.32, 0.5);
          g.tuft(x, z, 7, h * 0.72, 0.24, 0.022, C('#35703f'), C('#6da557', '#86b961'), { droop: 1.5 });
          const bend = (t) => [
            x + Math.cos(b) * 0.17 * t ** 3,
            h * (1 - (1 - t) ** 1.6) - 0.05 * Math.max(0, t - 0.8) * 5 * (t - 0.8),
            z + Math.sin(b) * 0.17 * t ** 3,
          ];
          if (g.q < 1)
            return g.stand(x, h * 0.35, z, b, h * 0.75, 0.13, 0.25, CELLS.spike, hue[i % 3], { kind: 3, droop: 0.9, seg: 2 });
          g.tube(
            [0, 0.35, 0.65, 0.85, 1].map((t) => [...bend(t), 0.0065 - t * 0.003]),
            4,
            col('#6f8f5c'),
            { kind: 4, sway: 0.6 },
          );
          const bells = 5;
          for (let k = 0; k < bells; k++) {
            const t = 0.54 + (k / bells) * 0.48,
              [X, Y, Z] = bend(Math.min(1, t)),
              o = b + (k % 2 ? 0.7 : -0.7),
              s = 0.021 * Math.sqrt(g.grow) * (1.25 - t * 0.45);
            g.ball(X + Math.cos(o) * 0.022, Y - s * 1.3, Z + Math.sin(o) * 0.022, s, s * 1.55, s, hue[(i + k) % 3], {
              kind: 2,
              seg: 5,
              sway: 0.6,
              ao: 0.95,
            });
            g.ball(X + Math.cos(o) * 0.022, Y - s * 2.7, Z + Math.sin(o) * 0.022, s * 1.28, s * 0.26, s * 1.28, hue[1], {
              seg: 5,
              sway: 0.6,
              ao: 1,
            });
          }
        });
      },
    },
  });
}
