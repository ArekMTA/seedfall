/* The shapes of the plants that only the open desert has. Each entry works like those in flora.js. */
Object.assign(FLORA, {
  nopal: {
    bend: 0,
    make(g) {
      const greens = g.of(
          C('#5f8a5a', '#7ba066'),
          C('#6a9170', '#8fb08a'),
          C('#577f4c', '#86a35c'),
          C('#6f8f78', '#93aa8f'),
          C('#64905c', '#94ad62'),
          C('#5c8565', '#7f9f74'),
        ),
        feet = g.of(3, 1, 5, 2, 4, 2),
        high = g.of(3, 4, 2, 3, 2, 4), // pads on top of each other
        turn = g.dice(0, 6.28),
        fruits = C('#b8325c', '#d8524e', '#a32a5e');
      // One pad: flat, and wider near the top. It stands on the rim of the one below
      const pad = (x, y, z, yaw, tilt, s, up) => {
        const from = g.p.length / 3,
          w = s * g.dice(0.74, 0.92),
          c = tint(greens[0], greens[1], clamp(up / high + g.dice(-0.2, 0.2)));
        g.ball(0, s * 0.96, 0, w, s, s * 0.2, c, { kind: 2, seg: g.q === 1 ? 12 : 7, ao: mix(0.65, 1, up / high), rough: 0.04 });
        // Tufts of pale spines, in rows
        if (g.q === 1)
          for (let n = 0; n < 12; n++) {
            const a = n * 2.39996,
              d = Math.sqrt((n + 0.5) / 12) * 0.8,
              side = n % 2 ? 1 : -1;
            g.card(Math.cos(a) * d * w, s * (0.96 + Math.sin(a) * d), side * s * 0.2 * Math.sqrt(1 - d * d), V3(0, 0, side), a, 0.028, 0.028, CELLS.puff, col('#d9d3a4'), V3(0, 0.4, side), { kind: 3, sway: 0 }); // prettier-ignore
          }
        g.pose(from, x, y, z, yaw, tilt);
        // Where a point on the rim ends up once the pad has been tilted and turned
        const rim = (a, k = 1) => {
          const u = Math.sin(a) * w * k,
            v = s * 0.96 + Math.cos(a) * s * k,
            t = v * Math.sin(tilt);
          return [x + u * Math.cos(yaw) + t * Math.sin(yaw), y + v * Math.cos(tilt), z - u * Math.sin(yaw) + t * Math.cos(yaw)];
        };
        const more = up < high ? (up ? g.dice(0.7, 2.6) | 0 : g.dice(1.5, 3.4) | 0) : 0;
        for (let n = 0; n < more; n++) {
          const a = (n - (more - 1) / 2) * g.dice(0.8, 1.15) + g.dice(-0.25, 0.25);
          pad(...rim(a, 0.93), yaw + g.dice(-1, 1), tilt * 0.5 + g.dice(-0.35, 0.35), s * g.dice(0.74, 0.94), up + 1);
        }
        const ripe = more ? 0 : g.dice(0, 5.5) | 0;
        for (let n = 0; n < ripe; n++) {
          const at = rim((n - (ripe - 1) / 2) * 0.42, 1.07),
            colour = fruits[n % 3];
          if (g.q > 0.2) g.crop(...at, () => g.ball(...at, 0.032, 0.052, 0.032, colour, { kind: 2, seg: 6, ao: 1 }));
        }
      };
      for (let i = 0; i < feet; i++) {
        const a = turn + i * 2.39996,
          d = i ? g.dice(0.28, 0.62) : 0;
        pad(
          Math.cos(a) * d,
          -0.05,
          Math.sin(a) * d,
          g.dice(0, 6.28),
          g.dice(-0.25, 0.25),
          g.dice(0.19, 0.27) * (feet < 2 ? 1.25 : 1),
          0,
        );
      }
    },
  },
  oatgrass: {
    bend: 0.5,
    make(g) {
      const clumps = g.of(5, 3, 6, 4, 7, 3),
        wide = g.of(0.72, 0.5, 0.85, 0.66, 0.8, 0.42),
        tall = g.of(1, 1.22, 0.82, 1.1, 0.92, 1.3),
        ears = g.of(7, 9, 4, 8, 5, 10);
      ring(clumps, (a, d) => {
        const x = Math.cos(a) * d * wide,
          z = Math.sin(a) * d * wide,
          h = tall * g.dice(0.78, 1.18);
        g.tuft(x, z, g.less(30), 0.84 * h, 0.5, 0.013, C('#7c7a3c', '#94823f'), C('#dcbd69', '#d3a552', '#e6cf86'));
        // Heads that hang over at the top, rust red against the gold
        for (let k = 0; k < g.many(g.less(ears)); k++)
          g.stand(
            x + g.rand(-0.06, 0.06),
            0.42 * h,
            z + g.rand(-0.06, 0.06),
            g.r() * 6.28,
            g.rand(0.5, 0.74) * h,
            0.1,
            0.16,
            CELLS.plume,
            C('#b8683a', '#cf8a4a', '#a65a38')[k % 3],
            { kind: 3, droop: 0.75, seg: 4 },
          );
      });
    },
  },
  melon: {
    bend: 0.05,
    make(g) {
      const runners = g.of(5, 3, 6, 4, 7, 3),
        reach = g.of(1, 0.8, 1.15, 1.2, 0.9, 0.7),
        melons = g.of(3, 2, 4, 1, 3, 2),
        turn = g.dice(0, 6.28),
        leaves = C('#5f7f43', '#789a50', '#8fa860');
      for (let i = 0; i < runners; i++) {
        const a = turn + (i / runners) * 6.283 + g.dice(-0.35, 0.35),
          L = reach * g.dice(0.65, 1.1),
          bend = g.dice(-0.7, 0.7),
          at = (t) => {
            const b = a + bend * t;
            return [Math.cos(b) * L * t, Math.sin(b) * L * t];
          };
        if (g.q > 0.2)
          g.tube(
            [0, 0.35, 0.7, 1].map((t) => [at(t)[0], 0.03 + 0.03 * Math.sin(t * 9 + i), at(t)[1], 0.011 * (1.2 - t)]),
            4,
            col('#7d8c4c'),
            { sway: 0 },
          );
        const n = g.many(g.less(8));
        for (let k = 0; k < n; k++) {
          const t = 0.14 + (k / n) * 0.86,
            [x, z] = at(t),
            s = g.rand(0.17, 0.26) * g.grow;
          g.card(x + g.rand(-0.08, 0.08), 0.08 + g.r() * 0.08, z + g.rand(-0.08, 0.08), V3(g.rand(-0.4, 0.4), 1, g.rand(-0.4, 0.4)).normalize(), g.r() * 6.28, s, s, CELLS.broad, leaves[k % 3], V3(0, 1, 0), { sway: 0.15, ao: 0.9 }); // prettier-ignore
        }
      }
      for (let i = 0; i < melons; i++) {
        const a = turn + 0.5 + i * 2.39996,
          d = reach * g.dice(0.35, 0.75),
          r = g.dice(0.1, 0.16),
          x = Math.cos(a) * d,
          z = Math.sin(a) * d;
        // Pale, with darker stripes running from end to end
        g.crop(x, r * 0.85, z, () => {
          g.ball(x, r * 0.85, z, r, r * 0.92, r, C('#c9cf86', '#dcd78f', '#b9c67a')[i % 3], { kind: 2, seg: 12, ao: 0.95 });
          if (g.q === 1)
            for (let k = 0; k < 7; k++) {
              const b = (k / 7) * 6.283;
              g.tube(
                [-1.1, -0.4, 0.4, 1.1].map((u) => [
                  x + Math.cos(b) * Math.cos(u) * r,
                  r * 0.85 + Math.sin(u) * r * 0.92,
                  z + Math.sin(b) * Math.cos(u) * r,
                  r * 0.09,
                ]),
                4,
                col('#64863f'),
                { sway: 0 },
              );
            }
        });
      }
    },
  },
  acacia: {
    bend: 0.025,
    make(g) {
      const top = g.of(5, 5.9, 4.3, 5.3, 6.3, 4.6),
        wide = g.of(3.7, 3.2, 4.1, 4.3, 3, 2.7);
      g.canopy({
        bark: (t) => tint(col('#5a4335'), col('#8b6a4c'), t),
        h: top * g.of(0.5, 0.56, 0.4, 0.36, 0.6, 0.48),
        r: g.of(0.24, 0.25, 0.22, 0.2, 0.25, 0.18),
        stems: g.of(1, 1, 2, 3, 1, 2),
        splay: 0.34,
        flare: 0.55,
        limbs: g.of(11, 9, 12, 13, 9, 8),
        fork: g.of(0.35, 0.5, 0.25, 0.2, 0.55, 0.4),
        snags: g.of(0, 1, 0, 1, 2, 0),
        wide,
        // The whole crown in one thin sheet, a little lower at the edge
        top,
        low: top - 0.5,
        blob: g.of(1.45, 1.4, 1.5, 1.45, 1.35, 1.3),
        flat: 0.25,
        lean: g.of(0.05, 0.16, 0.08, 0.04, 0.2, 0.1),
        n: 46,
        size: 0.85,
        cell: CELLS.feather,
        cols: C('#4c5f2c', '#7c8d3f', '#b5b462'),
        bloom: { n: g.of(0, 9, 0, 6, 0, 8), size: 0.24, cell: CELLS.puff, cols: C('#fbefc0', '#f2dc8e') },
        o: { core: 0, up: 0.7, flat: -0.8 }, // seen from below, so nothing solid inside
      });
    },
  },
  baobab: {
    bend: 0.006,
    make(g) {
      const bark = (t) => tint(col('#8f7a6c'), col('#b39d8b'), t),
        h = g.of(5.6, 6.6, 4.8, 5.8, 7.2, 4.4),
        r = g.of(1.35, 1.15, 1.6, 1.3, 1.05, 1.45),
        belly = g.of(1.12, 1.02, 1.22, 0.96, 1.05, 1.18),
        arms = g.of(8, 6, 9, 7, 7, 8),
        cols = C('#4f6b34', '#7c9646', '#aebb64'),
        turn = g.dice(0, 6.28),
        lean = g.dice(0, 0.5);
      // A bottle, folded and creased where it has shrunk in dry years
      g.tube(
        [0, 0.06, 0.25, 0.5, 0.75, 0.92, 1].map((t, i) => [
          lean * t * t,
          i ? h * t : -0.2,
          lean * 0.4 * t * t,
          r * [1.34, 1.16, belly, belly * 0.98, 0.84, 0.66, 0.42][i],
        ]),
        g.q === 1 ? 30 : g.q > 0.2 ? 14 : 9,
        bark,
        { kind: 1, sway: 0, ribs: g.q === 1 ? 7 : 0, ribDepth: 0.1, ao: [0.7, 1] },
      );
      // Short thick arms all from the top, like roots in the air
      for (let i = 0; i < arms; i++) {
        const a = turn + (i / arms) * 6.283 + g.dice(-0.3, 0.3),
          out = g.dice(2.4, 4.2) * (i % 3 === 2 ? 0.55 : 1),
          up = h + g.dice(0.9, 2.5) * (i % 3 === 2 ? 1.35 : 1),
          x = Math.cos(a),
          z = Math.sin(a),
          foot = [lean + x * r * 0.3, h * g.dice(0.84, 0.95), lean * 0.4 + z * r * 0.3],
          elbow = [lean + x * out * 0.55, mix(foot[1], up, 0.45), z * out * 0.55],
          tip = [lean + x * out, up, z * out],
          thick = r * g.dice(0.26, 0.36),
          wood = { n: 3, wob: 0.14, seg: 7, ao: [0.9, 1] };
        g.limb(foot, elbow, thick, thick * 0.6, bark, wood);
        g.limb(elbow, tip, thick * 0.6, thick * 0.24, bark, wood);
        const twigs = g.of(3, 2, 4, 3, 2, 3);
        for (let k = 0; k < twigs; k++) {
          const b = a + (k - (twigs - 1) / 2) * 0.75 + g.dice(-0.2, 0.2),
            L = g.dice(0.9, 1.6),
            e = [tip[0] + Math.cos(b) * L, tip[1] + g.dice(0.2, 0.75), tip[2] + Math.sin(b) * L],
            R = g.dice(0.6, 0.95);
          if (g.q > 0.2) g.limb(tip, e, thick * 0.24, thick * 0.08, bark, { ...wood, n: 2, seg: 5 });
          g.crown(...e, R, R * 0.5, R, 15, 0.62, CELLS.broad, cols, { core: 0, up: 0.6 });
        }
      }
    },
  },
});
