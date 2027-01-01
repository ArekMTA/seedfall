/* What moves in by itself once the air is humid: ferns, hanging plants and cushions on the cliffs, ferns on tree trunks,
   and vines on trees that have been mossy for years.
   The green film of moss and lichen is painted by the ground, stone and bark shaders. All of it follows World.moss and World.lichen. */
const CREEPERS = [
  // Small grey-green rosettes, first to arrive. They only need lichen.
  {
    id: 'rosette',
    from: 0.42,
    lichen: true,
    make(g) {
      const n = g.q < 1 ? 5 : 13;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          u = i / n;
        g.lance(
          0,
          0,
          0.02,
          a,
          0.13 * (1.1 - u * 0.6),
          g.q < 1 ? 0.075 : 0.05,
          0.25 + u * 1.1,
          0.5,
          C('#7f9a86', '#a9bfa0', '#e3a58c'),
          { seg: 3 },
        );
      }
      for (const x of [-0.05, 0.06])
        g.stand(x, 0.03, 0.03, 1.2 + x * 9, 0.26, 0.1, 0.5, CELLS.plume, col('#f0b06a'), { kind: 3 });
    },
  },
  {
    id: 'cushion',
    from: 0.3,
    make(g) {
      for (let i = 0; i < (g.q < 1 ? 3 : 8); i++) {
        const a = i * 2.4,
          d = 0.085 * Math.sqrt(i),
          r = (g.q < 1 ? 0.15 : 0.11) - i * 0.006,
          x = Math.cos(a) * d * 1.7,
          y = Math.sin(a) * d,
          c = C('#4a6b29', '#587c31', '#6a8a3b')[i % 3];
        g.ball(x, y, -0.02, r * 1.2, r * 0.85, r * 0.4, c, { seg: g.q < 1 ? 5 : 7, rough: 0.06, ao: 0.75 });
        // A nap of short stems, so it reads as moss and not as pebbles
        for (let k = 0; k < g.many(6); k++) {
          const b = k * 2.4 + i,
            e = r * 0.95 * Math.sqrt(k / 6);
          g.blade(x + Math.cos(b) * e * 1.2, y + Math.sin(b) * e * 0.8, r * 0.3, b, 0.05, 0.03, 0.006, c, col('#7d9145'), {
            seg: 1,
            ao: 0.8,
          });
        }
      }
    },
  },
  {
    id: 'fern',
    from: 0.42,
    make(g) {
      const c = C('#3c7034', '#558a41', '#78a550');
      const n = g.q < 1 ? 8 : 15;
      for (let i = 0; i < n; i++) {
        const a = Math.PI / 2 + ((i / (n - 1)) * 2 - 1) * 1.4;
        g.stand(0, 0, 0, a, g.rand(0.36, 0.68), 0.19, g.rand(0.1, 1.15), CELLS.frond, c[i % 3], {
          droop: 1.9,
          up: 0.7,
          ao: 0.4,
          sway: 0.5,
        });
      }
    },
  },
  {
    id: 'trailer',
    from: 0.55,
    make(g) {
      const c = C('#3d7437', '#588d40', '#7baa50');
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.12 + g.rand(-0.04, 0.04),
          L = g.rand(0.7, 1.7);
        for (let k = 0; k < 6; k++) {
          const t = k / 5;
          g.card(
            x + Math.sin(t * 4 + i) * 0.05,
            0.05 - t * L,
            0.09 + Math.sin(t * 3 + i) * 0.03,
            V3(g.rand(-0.4, 0.4), 0.25, 1).normalize(),
            3.14 + g.rand(-0.5, 0.5),
            0.27 * (1 - t * 0.45),
            0.34 * (1 - t * 0.35),
            CELLS.small,
            c[(i + k) % 3],
            V3(0, 0.35, 1),
            { ao: 0.6 + t * 0.4, sway: 0.4 + t },
          );
        }
      }
    },
  },
  // Columbine and monkeyflower, where water would seep
  {
    id: 'flower',
    from: 0.62,
    make(g) {
      const c = C('#4f8f46', '#78ac52', '#a2c768');
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4,
          d = 0.055 * Math.sqrt(i);
        g.card(
          Math.cos(a) * d * 1.3,
          Math.sin(a) * d,
          0.07,
          V3(Math.cos(a) * 0.5, 0.45, 1).normalize(),
          a,
          0.22,
          0.22,
          CELLS.mat,
          c[i % 3],
          V3(0, 0.4, 1),
          {
            ao: 0.75,
          },
        );
      }
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + 1,
          d = 0.06 * Math.sqrt(i + 1);
        g.card(
          Math.cos(a) * d * 1.3,
          Math.sin(a) * d + 0.06,
          0.17,
          V3(Math.cos(a) * 0.4, 0.3, 1).normalize(),
          a,
          0.095,
          0.095,
          CELLS.bloom,
          C('#ff9d3c', '#ffd25e', '#f2715e')[i % 3],
          V3(0, 0.3, 1),
          {
            kind: 3,
          },
        );
      }
    },
  },
  // Vines on trees. They hang two and a half metres from the limbs at full size, a few strands together.
  {
    id: 'vine',
    make(g) {
      const c = C('#2f6a32', '#437f38', '#639a45');
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.13 + g.rand(-0.05, 0.05),
          z = g.rand(-0.08, 0.1),
          L = g.rand(1.5, 2.5),
          m = g.q < 1 ? 6 : 13,
          at = (t) => [x + Math.sin(t * 5 + i * 2) * 0.07 * t, 0.05 - t * L, z + Math.cos(t * 4 + i) * 0.06 * t];
        if (g.q === 1)
          g.tube(
            [at(0), at(0.35), at(0.7), at(1)].map((p, n) => [...p, 0.013 - n * 0.003]),
            4,
            col('#5b5a30'),
            { sway: 0.6 },
          );
        for (let k = 0; k < m; k++) {
          const t = (k + 0.4) / m,
            p = at(t),
            s = (g.q < 1 ? 0.34 : 0.23) * (1 - t * 0.45);
          g.card(
            p[0] + (k % 2 ? 0.05 : -0.05),
            p[1],
            p[2],
            V3(k % 2 ? 0.5 : -0.5, 0.3, 1).normalize(),
            3.14 + (k % 2 ? 0.5 : -0.5),
            s,
            s * 1.25,
            CELLS.small,
            c[(i + k) % 3],
            V3(0, 0.35, 1),
            {
              ao: 0.6 + t * 0.4,
              sway: 0.3 + t,
            },
          );
        }
      }
    },
  },
  // The same leaves, creeping up the bark
  {
    id: 'climber',
    make(g) {
      const c = C('#2f6a32', '#437f38', '#639a45');
      for (let k = 0; k < (g.q < 1 ? 6 : 14); k++) {
        const t = k / (g.q < 1 ? 6 : 14),
          s = g.rand(0.2, 0.29) * (g.q < 1 ? 1.35 : 1);
        g.card(
          Math.sin(k * 2.4) * 0.17,
          (t - 0.5) * 1.15,
          0.05 + g.rand(0, 0.05),
          V3(Math.sin(k * 2.4) * 0.5, 0.25, 1).normalize(),
          Math.sin(k * 1.7) * 0.9,
          s,
          s,
          CELLS.small,
          c[k % 3],
          V3(0, 0.3, 1),
          {
            ao: 0.7 + g.rand(0, 0.25),
            sway: 0.15,
          },
        );
      }
    },
  },
  // Woody ropes. A swag and a hoop hang between x = 0 and x = 1, one shallow and one deep. The last hangs straight, 1 long.
  ...[0.42, 1.5].map((deep, k) => ({
    id: k ? 'hoop' : 'swag',
    make(g) {
      twine(g, 18, k ? 0.05 : 0.021, (t) => [t, -deep * (1 - (2 * t - 1) ** 2) ** (k ? 0.75 : 1), Math.sin(t * 7) * 0.02]);
    },
  })),
  {
    id: 'rope',
    make(g) {
      // Its end curls up into a hook. Width is in metres here, length is not.
      twine(g, 24, 0.062, (t) =>
        t < 0.8
          ? [Math.sin(t * 6) * 0.16, -t * 1.2, Math.cos(t * 5) * 0.12 - 0.12]
          : [-0.16 + (1 - Math.cos((t - 0.8) * 15)) * 0.24, -0.96 - Math.sin((t - 0.8) * 15) * 0.045, -0.2],
      );
    },
  },
  // For cold places, where lichens stand in for moss and ferns. Flat crusts with curled lobes, in rust and crimson
  {
    id: 'crust',
    from: 0.3,
    make(g) {
      const c = C('#7e2418', '#b5482a', '#c8743a', '#9a3220');
      for (let i = 0; i < (g.q < 1 ? 2 : 5); i++) {
        const a = i * 2.4,
          d = 0.1 * Math.sqrt(i),
          s = (g.q < 1 ? 0.34 : 0.27) - i * 0.022,
          n = V3(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 1).normalize();
        g.card(Math.cos(a) * d * 1.4, Math.sin(a) * d, 0.02 + i * 0.006, n, a, s, s, CELLS.lichen, c[i % 4], V3(0, 0.3, 1), {
          ao: 0.85,
          sway: 0,
        });
      }
      if (g.q < 1) return;
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          d = 0.06 * Math.sqrt(i);
        g.lance(Math.cos(a) * d * 1.4, Math.sin(a) * d, 0.02, a, 0.075, 0.05, 0.35, 0.6, C('#8e2c1c', '#c4552f', '#d99a63'), {
          seg: 3,
        });
      }
    },
  },
  // Cup lichen: pale stalks, each with a scarlet tip
  {
    id: 'cups',
    from: 0.42,
    make(g) {
      const pale = C('#8f9c86', '#b3bba2', '#a3ab8d'),
        red = C('#c81f1c', '#e03a26', '#a81a1e');
      for (let i = 0; i < (g.q < 1 ? 7 : 17); i++) {
        const a = i * 2.4,
          d = 0.042 * Math.sqrt(i),
          x = Math.cos(a) * d * 1.5,
          y = Math.sin(a) * d,
          L = g.rand(0.08, 0.17),
          w = g.q < 1 ? 0.016 : 0.01,
          tx = x + Math.cos(a) * 0.02,
          ty = y + L * 0.75;
        g.tube(
          [
            [x, y, 0, w],
            [tx, ty, L * 0.8, w * 0.9],
          ],
          g.q < 1 ? 3 : 5,
          pale[i % 3],
          { sway: 0 },
        );
        g.ball(tx, ty, L * 0.84, w * 2, w * 1.6, w * 1.8, red[i % 3], { seg: g.q < 1 ? 4 : 6 });
      }
    },
  },
  // Beard lichen, in fine hanging tufts
  {
    id: 'beard',
    from: 0.55,
    make(g) {
      const c = C('#a2492c', '#8a2f22', '#b98a5c');
      for (let i = 0; i < (g.q < 1 ? 4 : 9); i++) {
        const x = (i / (g.q < 1 ? 3 : 8) - 0.5) * 0.34,
          L = g.rand(0.22, 0.52);
        g.card(
          x,
          0.03 - L * 0.5,
          0.05 + g.rand(0, 0.05),
          V3(g.rand(-0.4, 0.4), 0.15, 1).normalize(),
          3.14 + g.rand(-0.2, 0.2),
          0.15,
          L,
          CELLS.plume,
          c[i % 3],
          V3(0, 0.35, 1),
          { ao: 0.7, sway: 0.5 },
        );
      }
    },
  },
];
// Two strands wound round each other, so it reads as rope and not as pipe
function twine(g, n, r, at) {
  const near = g.q === 1,
    m = near ? n : 8,
    bark = C('#3f5a2a', '#56783a');
  for (let s = 0; s < (near ? 2 : 1); s++) {
    const P = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m,
        p = at(t),
        a = t * 24 + s * Math.PI,
        thin = r > 0.06 ? 1 - 0.6 * clamp((t - 0.7) / 0.3) : 1, // a loose end tapers
        o = near ? r * 0.62 * thin : 0;
      P.push([
        p[0] + Math.cos(a) * o * 0.5,
        p[1] + Math.cos(a) * o * 0.5 * (r > 0.06 ? 0.2 : 1),
        p[2] + Math.sin(a) * o,
        r * thin * (near ? (s ? 0.62 : 0.85) : 1.15),
      ]);
    }
    g.tube(P, near ? 6 : 3, bark[s], { kind: 1, sway: 0.12, ao: [0.85, 0.85] });
  }
}
const VINE = 5,
  CLIMBER = 6,
  SWAG = 7,
  HOOP = 8,
  ROPE = 9,
  // What grows in the cold in place of a cushion, a fern, a trailer and a flower
  COLD = { 1: 10, 2: 11, 3: 12, 4: 11 },
  HANGS = 3; // metres of wood a tree needs before a rope hangs from it

class Creepers {
  static MAX = 2600;
  constructor(scene) {
    const near = plantMaterial({ bend: 0 }),
      far = farPlantMaterial({ bend: 0 });
    this.kinds = CREEPERS.map((s, k) => {
      const model = (q, mat, n) => {
        const g = new PlantGeo(rng(k * 31 + 7), q);
        s.make(g);
        return crowd(scene, g.done(), mat, n, true, { receiveShadow: true, visible: false });
      };
      return { ...s, lod: [model(1, near, 500), model(0.3, far, Creepers.MAX)] };
    });
    this.ledges = []; // places on the cliffs, worked out once for each planet
    this.barks = new Map(); // places on each tree model's trunk
    this.holds = new Map(); // and for its vines
    this.wait = 0;
  }
  use(world, ground) {
    this.ledges = [];
    this.wait = 0;
    // Nothing from the place before may linger while the new one comes into view
    for (const K of this.kinds) for (const m of K.lod) showCrowd(m, 0);
    if (world.flat) return;
    const r = rng(world.seed ^ 0x77),
      B = world.base;
    for (let y = 1; y < FH - 1; y++)
      for (let x = 1; x < FW - 1; x++) {
        const c = y * FW + x;
        if (!world.bed[c]) continue;
        const gx = (B[c + 1] - B[c - 1]) / (2 * CELL),
          gz = (B[c + FW] - B[c - FW]) / (2 * CELL),
          steep = Math.hypot(gx, gz);
        // Taller faces cover more wall in the same cell, so they get more
        for (let n = Math.floor(steep * 0.17 + r()); n > 0; n--) {
          const tx = (x + r()) / FINE,
            ty = (y + r()) / FINE,
            l = Math.hypot(steep, 1),
            q = r();
          this.ledges.push({
            x: toX(tx),
            y: ground.height(tx, ty),
            z: toZ(ty),
            n: [-gx / l, 1 / l, -gz / l],
            i: Math.min(H - 1, ty | 0) * W + Math.min(W - 1, tx | 0),
            // Some places suit rosettes, others cushions, and so on. Steep faces get the hanging plants.
            k: q < 0.17 ? 0 : q < 0.42 ? 1 : q < 0.7 ? 2 : q < 0.88 ? (steep > 1.6 ? 3 : 2) : 4,
            late: r() * 0.4,
            size: 0.75 + r() * 0.9,
            tone: r(),
          });
        }
      }
  }
  // A cliff has been cut back: what grows on it moves with the rock
  settle(ground) {
    for (const L of this.ledges) L.y = Math.min(L.y, ground.at(L.x, L.z));
  }
  // Points spread over the bark of a tree model, for ferns to hold on to
  bark(mesh) {
    let out = this.barks.get(mesh);
    if (out) return out;
    const { position: p, normal: n, aK: k } = mesh.geometry.attributes,
      r = rng(p.count);
    out = [];
    const all = [];
    let top = 0;
    for (let i = 0; i < p.count; i++) {
      if (k.getX(i) !== 1) continue;
      top = Math.max(top, p.getY(i));
      if (p.getY(i) > 0.25 && Math.abs(n.getY(i)) < 0.75) all.push(i);
    }
    for (let t = 0; t < 160 && out.length < 14 && all.length; t++) {
      const i = all[(r() * all.length) | 0],
        q = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getZ(i)];
      if (q[1] > Math.max(1.6, top * 0.5) || out.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 0.34)) continue;
      out.push(q);
    }
    this.barks.set(mesh, out);
    return out;
  }
  // Where vines hold on: up the trunk from the ground, then along the limbs
  hold(mesh, others = []) {
    let out = this.holds.get(mesh);
    if (out) return out;
    const { position: p, normal: n, aK: k } = mesh.geometry.attributes,
      r = rng(p.count + 5),
      all = [];
    let top = 0;
    for (let i = 0; i < p.count; i++)
      if (k.getX(i) === 1) {
        top = Math.max(top, p.getY(i));
        if (p.getY(i) > 0.3) all.push(i);
      }
    // A limb bends one way up close and another far off. Ropes only hold where the wood is in the same place in every model.
    const woods = others.map(({ geometry: { attributes: A } }) => {
        const o = [];
        for (let i = 0; i < A.position.count; i++)
          if (A.aK.getX(i) === 1) o.push([A.position.getX(i), A.position.getY(i), A.position.getZ(i)]);
        return o;
      }),
      steady = (q, by) =>
        woods.every((W1) => W1.some((v) => (v[0] - q[0]) ** 2 + (v[1] - q[1]) ** 2 + (v[2] - q[2]) ** 2 < by * by));
    out = { trunk: [], limbs: [], pairs: [], top };
    for (let t = 0; t < 500 && all.length; t++) {
      const i = all[(r() * all.length) | 0],
        q = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getZ(i)],
        off = Math.hypot(q[0], q[2]),
        limb = q[1] > Math.max(2, top * 0.42) && off > top * 0.05,
        list = limb ? out.limbs : out.trunk;
      if (limb && !steady(q, t < 400 ? 0.2 : 0.35)) continue;
      if (list.length >= (limb ? 60 : 18) || (!limb && Math.abs(n.getY(i)) > 0.75)) continue;
      if (list.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < (limb ? 0.5 : 0.45))) continue;
      list.push(q);
    }
    out.trunk.sort((a, b) => a[1] - b[1]);
    // The first `most` of a list, farthest from each other first, so that even a few reach all round the crown
    const spread = (list, most, at) => {
      const P = list.map(at),
        near = P.map((p) => p[0] ** 2 + p[2] ** 2),
        o = [];
      while (o.length < most && o.length < list.length) {
        const n = near.indexOf(Math.max(...near));
        o.push(list[n]);
        P.forEach((p, m) => {
          const d = (p[0] - P[n][0]) ** 2 + (p[1] - P[n][1]) ** 2 + (p[2] - P[n][2]) ** 2;
          near[m] = m === n || near[m] < 0 ? -1 : o.length > 1 ? Math.min(near[m], d) : d;
        });
      }
      return o;
    };
    out.limbs = spread(out.limbs, 30, (q) => q);
    // Which points a rope could hang between. Not through the trunk, and not much steeper than a stair.
    const slings = [];
    out.limbs.forEach((a, i) => {
      for (let j = i + 1; j < out.limbs.length; j++) {
        const b = out.limbs[j],
          x = b[0] - a[0],
          z = b[2] - a[2],
          d = Math.hypot(x, z);
        if (d < 0.7 || d > 6 || Math.abs(b[1] - a[1]) > d * 0.8) continue;
        const t = clamp(-(a[0] * x + a[2] * z) / (d * d));
        if (Math.hypot(a[0] + x * t, a[2] + z * t) < top * 0.035) continue;
        slings.push([a, b, d]);
      }
    });
    out.pairs = spread(slings, 12, ([a, b]) => [0, 1, 2].map((c) => (a[c] + b[c]) / 2));
    this.holds.set(mesh, out);
    return out;
  }
  // The vines of one tree. grown: 0 to 1, from the first strands to a crown full of ropes
  drape(lods, M, i, d2, grown, floor) {
    const { trunk, limbs, pairs, top } = this.hold(lods[2], lods.slice(0, 2));
    const tall = clamp((top * M[5] - HANGS) / 11), // a short tree gets a rope or two, a giant a crown full of long ones
      slung = Math.round(1 + tall * 11),
      loose = Math.round(tall * 8);
    if (top * M[5] < HANGS) return;
    const at = (q) => [0, 1, 2].map((c) => M[c] * q[0] + M[4 + c] * q[1] + M[8 + c] * q[2] + M[12 + c]),
      leafy = (k, q, size, n) =>
        this.put(k, d2, ...at(q), M[0] * q[3] + M[8] * q[4], 0, M[2] * q[3] + M[10] * q[4], size, hash(i, n + 60));
    // Ropes slung from limb to limb. They start short of slack and sink as they grow.
    pairs.slice(0, slung).forEach(([a, b], n) => {
      const old = clamp((grown - (n / slung) * 0.7) / 0.3);
      if (!old) return;
      const A = at(a),
        B = at(b),
        x = B[0] - A[0],
        z = B[2] - A[2],
        d = Math.hypot(x, z),
        hoop = d < 2.6,
        room = Math.min(A[1], B[1]) - floor - 1.4,
        sag = Math.min(d * (0.7 + hash(i, n + 11) * 0.7), room / (hoop ? 1.5 : 0.42)) * (0.3 + 0.7 * old) * (0.55 + 0.45 * tall),
        s = (hoop ? 1.7 : 4) * (0.7 + hash(i, n + 31) * 0.8); // thickness stays the same whatever the span
      if (sag > 0.3)
        this.lay(hoop ? HOOP : SWAG, d2, [x, B[1] - A[1], z], sag, [(-z / d) * s, 0, (x / d) * s], A, hash(i, n + 51));
    });
    // Ropes that hang free, some nearly to the ground, and now and then a leafy one
    limbs.forEach((q, n) => {
      if (n % 3 || n / 3 >= loose) return;
      const old = clamp((grown - 0.2 - (n / 3 / loose) * 0.6) / 0.2);
      if (!old) return;
      const A = at(q),
        e = hash(i, n + 120),
        w = 0.7 + hash(i, n + 71) * 0.8,
        t = e * 6.28;
      if (n % 9 === 6) leafy(VINE, q, (0.8 + e * 0.8) * (0.2 + 0.8 * old), n + 20);
      else
        this.lay(
          ROPE,
          d2,
          [Math.cos(t) * w, 0, Math.sin(t) * w],
          (A[1] - floor - 0.8) * (0.2 + 0.25 * tall + e * 0.5) * old,
          [-Math.sin(t) * w, 0, Math.cos(t) * w],
          A,
          e,
        );
    });
    trunk.forEach((q, n) => {
      if (n % 5 === 2 && tall > 0.3 && grown * 1.9 > n / trunk.length) leafy(CLIMBER, q, 0.8 + hash(i, n + 90) * 0.4, n);
    });
  }
  // A rope from its three axes, so it can be stretched between two points and still hang straight down
  lay(k, d2, X, down, Z, at, tone) {
    const K = this.kinds[k],
      m = K.lod[d2 < 400 && K.lod[0].count < 500 ? 0 : 1];
    if (m.count >= m.instanceMatrix.count) return;
    m.instanceMatrix.array.set([...X, 0, 0, down, 0, 0, ...Z, 0, ...at, 1], m.count * 16);
    const t = 0.75 + tone * 0.45;
    m.instanceColor.array.set([t, t * (0.96 + tone * 0.08), t * 0.94], m.count * 3);
    m.count++;
  }
  put(k, d2, x, y, z, nx, ny, nz, size, tone) {
    const K = this.kinds[k],
      o = d2 < 170 && K.lod[0].count < 500 ? 0 : 1,
      m = K.lod[o];
    if (m.count >= m.instanceMatrix.count) return;
    // Its back to the rock or bark, its head up
    const h = Math.hypot(nx, nz) || 1,
      a = nx / h,
      b = nz / h,
      M = m.instanceMatrix.array,
      p = m.count * 16,
      flat = k < 2 || k === 4 ? clamp(ny * 1.1) : 0, // cushions and rosettes lie along the face
      c = Math.sqrt(1 - flat * flat);
    M.set(
      [
        b * size,
        0,
        -a * size,
        0,
        -a * flat * size,
        c * size,
        -b * flat * size,
        0,
        a * c * size,
        flat * size,
        b * c * size,
        0,
        x,
        y,
        z,
        1,
      ],
      p,
    );
    const t = 0.82 + tone * 0.36;
    m.instanceColor.array.set([t * (0.92 + tone * 0.16), t, t * 0.94], m.count * 3);
    m.count++;
  }
  // Called every frame. The list is made afresh about twice a second.
  step(dt, world, plants, eye, reach) {
    // After a turn the trees arrive over a few frames. Wait for the last of them, or the ferns on their trunks blink out.
    const late = plants.view?.left > 0;
    if ((this.wait -= dt) > 0 && (late || (this.turned === plants.view?.x && !this.partial))) return;
    this.partial = late;
    this.wait = 0.45;
    const V = plants.view,
      hidden = (x, z, d2) => V && V.c > -1 && d2 > 150 && (x - eye.x) * V.x + (z - eye.z) * V.z < V.c * Math.sqrt(d2); // behind you
    this.turned = V?.x;
    for (const K of this.kinds) for (const m of K.lod) m.count = 0;
    const cold = !!world.bio.cold,
      R2 = reach * reach,
      { moss, lichen } = world;
    // Trees: the instances on screen already know where every trunk stands
    for (const { s, lod } of plants.kinds) {
      if (!lod.length || s.layer !== 2 || s.id === 'saguaro' || s.id === 'banana') continue;
      for (let o = 0; o < SHAPES * 3; o++) {
        const afar = o % 3 === 2; // too far off for ferns to show, but not for ropes
        const roped = s.id !== 'fanpalm';
        if (afar && !(roped && s.tall >= 12)) continue;
        const mesh = lod[o],
          A = mesh.instanceMatrix.array;
        for (let j = 0; j < mesh.count; j++) {
          const M = A.subarray(j * 16, j * 16 + 16),
            i = clamp(toTY(M[14]) | 0, 0, H - 1) * W + clamp(toTX(M[12]) | 0, 0, W - 1),
            wet = moss[i] / 100;
          const vines = roped ? (world.vine[i] - 40) / 60 : 0;
          if ((wet < 0.5 && vines <= 0) || M[5] < 0.3) continue;
          const d2 = (M[12] - eye.x) ** 2 + (M[14] - eye.z) ** 2;
          if (vines > 0 && d2 < 70 * 70) this.drape(lod.slice(o - (o % 3), o - (o % 3) + 3), M, i, d2, vines, M[13]);
          if (afar || wet < 0.5 || M[5] < 0.45) continue;
          if (d2 > 60 * 60) continue;
          const spots = this.bark(mesh),
            first = (hash(i, 77) * 14) | 0;
          for (let n = 0; n < spots.length; n++) {
            const grown = clamp((wet - 0.5 - n * 0.032) / 0.1);
            if (!grown) break;
            const q = spots[(first + n) % spots.length],
              x = M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12],
              y = M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13],
              z = M[2] * q[0] + M[6] * q[1] + M[10] * q[2] + M[14];
            this.put(
              cold ? [10, 12, 10, 11][n % 4] : n % 4 === 3 ? 1 : 2,
              d2,
              x,
              y,
              z,
              M[0] * q[3] + M[8] * q[4],
              0,
              M[2] * q[3] + M[10] * q[4],
              (0.55 + hash(i, n) * 0.5) * (0.3 + 0.7 * grown),
              hash(i, n + 40),
            );
          }
        }
      }
    }
    // Then the cliffs, with whatever is left of the allowance
    for (const L of this.ledges) {
      const k = (cold && COLD[L.k]) || L.k,
        K = this.kinds[k],
        grown = clamp(((K.lichen ? lichen : moss)[L.i] / 100 - K.from - L.late) / 0.16);
      if (!grown) continue;
      const d2 = (L.x - eye.x) ** 2 + (L.z - eye.z) ** 2;
      if (d2 > R2 || hidden(L.x, L.z, d2)) continue;
      this.put(k, d2, L.x, L.y, L.z, ...L.n, L.size * (0.25 + 0.75 * grown), L.tone);
    }
    for (const K of this.kinds)
      for (const m of K.lod) {
        showCrowd(m);
      }
  }
}
