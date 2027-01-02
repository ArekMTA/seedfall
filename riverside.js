/* The shapes of the plants that only the riverlands have. Each entry works like those in flora.js. */
Object.assign(FLORA, {
  // A flat rosette with a pale shoulder of root showing, and four-petalled flowers held above it
  radish: {
    bend: 0.3,
    make(g) {
      const heads = g.of(4, 3, 6, 5, 7, 2),
        wide = g.of(0.62, 0.45, 0.78, 0.7, 0.85, 0.3),
        tall = g.of(1, 1.25, 0.7, 0.9, 0.8, 1.4),
        petals = g.of(C('#f6eef8'), C('#d9b8ea'), C('#fbf3d8'), C('#e9d0f2'), C('#ffffff'), C('#cfa6e4')),
        greens = C('#4f7f3c', '#6b9a48', '#87b058');
      ring(heads, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          s = g.dice(0.75, 1.2),
          leaves = g.many(g.less(9)),
          stalks = g.dice(0, 3.4) | 0;
        if (g.q > 0.2)
          g.ball(x, 0.015, z, 0.045 * s, 0.075 * s, 0.045 * s, C('#e0708c', '#d8507a', '#c93f68')[((a * 9) % 3) | 0], {
            kind: 2,
            seg: 8,
            ao: 0.9,
          });
        for (let k = 0; k < leaves; k++) {
          const b = k * 2.39996 + a,
            up = 0.25 + (k / leaves) * 0.8,
            L = s * g.rand(0.26, 0.36);
          g.stand(
            x + Math.cos(b) * 0.03,
            0.05,
            z + Math.sin(b) * 0.03,
            b,
            L,
            0.13 * s * g.grow,
            1.25 - up * 0.7,
            CELLS.broad,
            greens[k % 3],
            { droop: 0.55 },
          );
        }
        for (let k = 0; k < stalks; k++) {
          const b = a + k * 2.1,
            h = tall * s * g.dice(0.36, 0.6),
            X = x + Math.cos(b) * 0.09,
            Z = z + Math.sin(b) * 0.09;
          if (g.q > 0.2) g.limb([x, 0.04, z], [X, h, Z], 0.007, 0.004, col('#86a155'), { seg: 4, n: 2, sway: 0.6 });
          for (let f = 0; f < g.many(4); f++) {
            const t = f * 2.4;
            g.card(
              X + Math.cos(t) * 0.05,
              h - f * 0.045,
              Z + Math.sin(t) * 0.05,
              V3(Math.cos(t) * 0.8, 0.8, Math.sin(t) * 0.8).normalize(),
              t,
              0.085 * g.grow,
              0.085 * g.grow,
              CELLS.bloom,
              petals[f % petals.length],
              V3(0, 1, 0),
              { kind: 3 },
            );
          }
        }
      });
    },
  },
  // Head-high fountains, with loose golden heads standing well clear of the blades
  rivergrass: {
    bend: 0.55,
    make(g) {
      const clumps = g.of(3, 1, 4, 2, 3, 5),
        wide = g.of(0.5, 0, 0.7, 0.45, 0.62, 0.78),
        tall = g.of(1, 1.25, 0.82, 1.12, 0.92, 0.74),
        ears = g.of(13, 22, 9, 15, 7, 8);
      ring(clumps, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          h = tall * g.dice(0.85, 1.15);
        g.tuft(x, z, g.less(64), 1.15 * h, 0.72, 0.017, C('#56713a', '#688246'), C('#b9bf68', '#d6c67c', '#98ac58'));
        for (let k = 0; k < g.many(g.less(ears)); k++) {
          const b = g.r() * 6.28;
          g.stand(
            x + Math.cos(b) * 0.07,
            0.5 * h,
            z + Math.sin(b) * 0.07,
            b,
            g.rand(0.95, 1.35) * h,
            0.17,
            g.rand(0.1, 0.3),
            CELLS.plume,
            C('#efd08a', '#f6e0a8', '#dcb56e')[k % 3],
            { kind: 3, droop: 0.4, seg: 4 },
          );
        }
      });
    },
  },
  // Arching thorny canes, small grey leaves, and berries strung along them
  wolfberry: {
    bend: 0.12,
    make(g) {
      const canes = g.of(8, 5, 11, 7, 9, 6),
        wide = g.of(0.72, 0.5, 0.9, 0.6, 0.82, 0.45),
        tall = g.of(0.95, 1.2, 0.8, 1.05, 0.72, 1.3),
        turn = g.dice(0, 6.28),
        greens = C('#5d7a50', '#7f9a66', '#a8b98a');
      for (let i = 0; i < canes; i++) {
        const a = turn + i * 2.39996,
          R = wide * g.dice(0.6, 1.1),
          h = tall * g.dice(0.7, 1.1),
          at = (t) => [Math.cos(a) * R * t, h * Math.sin(t * 2.25), Math.sin(a) * R * t];
        if (g.q > 0.2)
          g.tube(
            [0, 0.3, 0.6, 0.85, 1].map((t) => [...at(t), 0.02 * (1.25 - t)]),
            5,
            col('#9a8a72'),
            { sway: 0.3 },
          );
        // Leaves all the way down, so it is a thicket and not a parasol
        for (const t of [0.2, 0.5, 0.8, 1]) {
          const [x, y, z] = at(t),
            r = (0.25 - t * 0.05) * g.dice(0.85, 1.2);
          g.crown(x, Math.max(y, r * 0.6), z, r, r * 0.85, r, g.q < 1 ? 8 : 18, 0.19, CELLS.small, greens, {
            core: 0.32,
            flat: -1,
          });
          if (t < 0.4) continue;
          // The berries sit among them, close to the cane
          for (let k = 0; k < g.many(4); k++) {
            const b = k * 2.4 + i,
              p = [x + Math.cos(b) * r * 0.72, y + r * g.rand(-0.35, 0.3), z + Math.sin(b) * r * 0.72];
            if (g.q > 0.2)
              g.crop(...p, () =>
                g.ball(...p, 0.016, 0.027, 0.016, C('#e0392e', '#f0553a', '#c62a2c')[k % 3], { kind: 2, seg: 6, ao: 1 }),
              );
          }
          if (i % 3 === 0) g.dots(x, y, z, r * 0.9, r * 0.75, r * 0.9, 4, 0.06, CELLS.bloom, C('#a98be0', '#c3a9ee'), {});
        }
      }
    },
  },
});
