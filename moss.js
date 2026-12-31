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
];
const VINE = 5,
  CLIMBER = 6;

class Creepers {
  static MAX = 2600;
  constructor(scene) {
    const near = plantMaterial({ bend: 0 }),
      far = farPlantMaterial({ bend: 0 });
    this.kinds = CREEPERS.map((s, k) => {
      const model = (q, mat, n) => {
        const g = new PlantGeo(rng(k * 31 + 7), q);
        s.make(g);
        const m = new THREE.InstancedMesh(g.done(), mat, n);
        m.setColorAt(0, col('#fff'));
        m.frustumCulled = false;
        m.receiveShadow = true;
        m.count = 0;
        m.visible = false;
        scene.add(m);
        return m;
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
      if (q[1] > Math.max(1.6, top * 0.8) || out.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 0.34)) continue;
      out.push(q);
    }
    this.barks.set(mesh, out);
    return out;
  }
  // Where vines hold on: up the trunk from the ground, then along the limbs
  hold(mesh) {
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
    out = { trunk: [], limbs: [] };
    for (let t = 0; t < 500 && all.length; t++) {
      const i = all[(r() * all.length) | 0],
        q = [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getZ(i)],
        off = Math.hypot(q[0], q[2]),
        limb = q[1] > Math.max(2, top * 0.42) && off > top * 0.05,
        list = limb ? out.limbs : out.trunk;
      if (list.length >= (limb ? 16 : 18) || (!limb && Math.abs(n.getY(i)) > 0.75)) continue;
      if (list.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < (limb ? 0.7 : 0.45))) continue;
      list.push(q);
    }
    out.trunk.sort((a, b) => a[1] - b[1]);
    this.holds.set(mesh, out);
    return out;
  }
  // The vines of one tree. grown: 0 to 1, from the first leaves at the foot to curtains from the crown
  drape(mesh, M, i, d2, grown) {
    const { trunk, limbs } = this.hold(mesh),
      thin = d2 > 24 * 24, // far off, half as many, each a little larger
      give = (k, q, size, n) =>
        this.put(
          k,
          d2,
          M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12],
          M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13],
          M[2] * q[0] + M[6] * q[1] + M[10] * q[2] + M[14],
          M[0] * q[3] + M[8] * q[4],
          0,
          M[2] * q[3] + M[10] * q[4],
          thin ? size * 1.2 : size,
          hash(i, n + 60),
        );
    trunk.forEach((q, n) => {
      if (thin && n % 2) return;
      const a = clamp((grown * 1.9 - n / trunk.length) * 5);
      if (a) give(CLIMBER, q, (0.8 + hash(i, n + 90) * 0.5) * (0.3 + 0.7 * a), n);
    });
    limbs.forEach((q, n) => {
      if (thin && n % 2) return;
      const a = clamp((grown - 0.35 - (n / limbs.length) * 0.5) / 0.2);
      if (a) give(VINE, q, Math.min(0.7 + hash(i, n + 120) * 0.95, (M[5] * q[1] - 0.5) / 2.5) * (0.2 + 0.8 * a), n + 20);
    });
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
    const R2 = reach * reach,
      { moss, lichen } = world;
    // Trees: the instances on screen already know where every trunk stands
    for (const { s, lod } of plants.kinds) {
      if (s.layer !== 2 || s.id === 'saguaro') continue;
      for (let o = 0; o < SHAPES * 3; o++) {
        if (o % 3 === 2) continue; // too far off for ferns to show
        const mesh = lod[o],
          A = mesh.instanceMatrix.array;
        for (let j = 0; j < mesh.count; j++) {
          const M = A.subarray(j * 16, j * 16 + 16),
            i = clamp(toTY(M[14]) | 0, 0, H - 1) * W + clamp(toTX(M[12]) | 0, 0, W - 1),
            wet = moss[i] / 100;
          const vines = (world.vine[i] - 40) / 60;
          if ((wet < 0.5 && vines <= 0) || M[5] < 0.3) continue;
          const d2 = (M[12] - eye.x) ** 2 + (M[14] - eye.z) ** 2;
          if (vines > 0 && d2 < 70 * 70) this.drape(mesh, M, i, d2, vines);
          if (wet < 0.5 || M[5] < 0.45) continue;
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
              n % 4 === 3 ? 1 : 2,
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
      const K = this.kinds[L.k],
        grown = clamp(((K.lichen ? lichen : moss)[L.i] / 100 - K.from - L.late) / 0.16);
      if (!grown) continue;
      const d2 = (L.x - eye.x) ** 2 + (L.z - eye.z) ** 2;
      if (d2 > R2 || hidden(L.x, L.z, d2)) continue;
      this.put(L.k, d2, L.x, L.y, L.z, ...L.n, L.size * (0.25 + 0.75 * grown), L.tone);
    }
    for (const K of this.kinds)
      for (const m of K.lod) {
        m.visible = m.count > 0;
        if (!m.count) continue;
        for (const [b, w] of [
          [m.instanceMatrix, 16],
          [m.instanceColor, 3],
        ]) {
          b.clearUpdateRanges();
          b.addUpdateRange(0, m.count * w);
          b.needsUpdate = true;
        }
      }
  }
}
