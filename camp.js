/* The camp you build from what you grow: one shape for each of the PROJECTS, standing on the ground by the lander. */
const CAMP_ART = (() => {
  const wood = col('#866350'),
    pale = col('#b99a78'),
    dark = col('#5a4138'),
    straw = col('#d9b96f'),
    reed = col('#b9a45e'),
    leaf = col('#6f9a4e'),
    lamp = col('#ffc875'),
    clay = col('#c4714c'),
    red = col('#e8765a'),
    teal = col('#4f8f86'),
    W0 = { kind: 1 },
    stick = (G, a, b, r, c = wood) =>
      G.tube(
        [
          [...a, r],
          [...b, r * 0.9],
        ],
        7,
        c,
        W0,
      ),
    // A flat round or oval thing woven in rings of two colours
    mat = (G, x, z, r, a, b) => {
      for (let i = 5; i > 0; i--)
        G.ball(x, 0.015 + (5 - i) * 0.004, z, (r * i) / 5, 0.022, (r * i) / 5, i % 2 ? a : b, { seg: 18, ao: 0.9 });
    },
    lantern = (G, x, y, z) => {
      G.ball(x, y, z, 0.07, 0.09, 0.07, lamp, { kind: 5, seg: 9, ao: 1 });
      G.ball(x, y + 0.095, z, 0.05, 0.02, 0.05, dark, { seg: 8 });
    },
    bloom = (G, x, y, z, c) => {
      G.ball(x, y, z, 0.055, 0.045, 0.055, c, { seg: 7, ao: 1 });
      G.ball(x, y + 0.035, z, 0.022, 0.02, 0.022, lamp, { seg: 6, ao: 1 });
    };
  return {
    fire(G) {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        G.ball(Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55, 0.15, 0.12, 0.13, col(i % 3 ? '#8d7a70' : '#a58e7e'), {
          seg: 8,
          rough: 0.2,
        });
      }
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        stick(
          G,
          [Math.cos(a) * 0.34, 0.05, Math.sin(a) * 0.34],
          [Math.cos(a + 2.7) * 0.06, 0.4, Math.sin(a + 2.7) * 0.06],
          0.045,
          dark,
        );
      }
      G.ball(0, 0.09, 0, 0.26, 0.07, 0.26, col('#ff7a35'), { kind: 5, seg: 10, ao: 1 });
      for (const a of [0.5, 2.5, 4.4]) {
        const c = Math.cos(a) * 1.45,
          s = Math.sin(a) * 1.45,
          u = -Math.sin(a) * 0.55,
          v = Math.cos(a) * 0.55;
        stick(G, [c - u, 0.17, s - v], [c + u, 0.17, s + v], 0.2);
        for (const e of [-1, 1]) G.ball(c + u * e, 0.17, s + v * e, 0.17, 0.17, 0.17, pale, { seg: 10, kind: 1 });
      }
    },
    mats(G) {
      mat(G, 0, 0, 1.15, straw, red);
      mat(G, 1.05, 0.95, 0.62, teal, straw);
      for (const [x, z, c] of [
        [-0.45, -0.4, red],
        [0.5, -0.45, teal],
        [0.1, 0.55, straw],
      ])
        G.rbox(x, 0.13, z, 0.5, 0.18, 0.46, 0.085, c, { yaw: x * 2 });
    },
    barrel(G) {
      G.lathe(
        [
          [0, 0.1],
          [0.34, 0.1],
          [0.42, 0.5],
          [0.36, 0.95],
          [0.32, 0.95],
          [0.31, 0.86],
        ],
        20,
        wood,
        { kind: 1, sharp: [1, 3] },
      );
      G.ball(0, 0.86, 0, 0.31, 0.012, 0.31, col('#6fb3bf'), { kind: 6, seg: 18, ao: 1 });
      for (const [y, r] of [
        [0.27, 0.385],
        [0.74, 0.402],
      ])
        G.tube(
          Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * TAU) * r, y, Math.sin((i / 24) * TAU) * r, 0.018]),
          5,
          col('#a9835a'),
          { kind: 6 },
        );
      for (const a of [0.8, 2.9, 5]) G.rbox(Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24, 0.16, 0.24, 0.16, 0.03, dark, W0);
      // A cloth funnel that catches the rain
      for (const s of [-1, 1]) stick(G, [s * 0.5, -0.2, -0.3], [s * 0.62, 1.75, -0.42], 0.028);
      stick(G, [-0.62, 1.72, -0.42], [0.62, 1.72, -0.42], 0.022);
      const id = [];
      for (let j = 0; j <= 5; j++)
        for (let i = 0; i <= 8; i++) {
          const u = i / 8 - 0.5,
            v = j / 5;
          id.push(
            G.v(
              u * mix(1.2, 0.3, v),
              mix(1.72, 1.02, v) - Math.sin(v * 3.14) * 0.12 + u * u * 0.3 * v,
              mix(-0.42, 0.05, v),
              0,
              0.7,
              0.7,
              i % 4 < 2 ? red : col('#fbeed3'),
              ...G.solid,
              4,
              0,
              1,
            ),
          );
        }
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 8; i++) {
          const a = j * 9 + i;
          G.i.push(id[a], id[a + 1], id[a + 9], id[a + 1], id[a + 10], id[a + 9]);
        }
    },
    tubs(G) {
      for (const s of [-1.5, 1.5]) {
        G.lathe(
          [
            [0, 0.04],
            [0.26, 0],
            [0.36, 0.42],
            [0.4, 0.44],
            [0.38, 0.5],
            [0.32, 0.47],
            [0, 0.44],
          ],
          18,
          clay,
          { x: s, sharp: [1, 2] },
        );
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4,
            r = 0.31 * Math.sqrt((i + 0.5) / 22),
            h = 0.62 + G.rand(0, 0.24) - r * 0.3,
            x = s + Math.cos(a) * r * 1.25,
            z = Math.sin(a) * r * 1.25;
          G.tube(
            [
              [s + Math.cos(a) * r * 0.7, 0.42, Math.sin(a) * r * 0.7, 0.012],
              [x, h, z, 0.008],
            ],
            4,
            leaf,
            { kind: 2 },
          );
          G.ball(x * 0.98 + s * 0.02, h - 0.13, z, 0.075, 0.05, 0.075, leaf, { seg: 6, rough: 0.3 });
          bloom(G, x, h, z, col(['#f4c64f', '#a583d6', '#f1efe2', '#ee8a70'][i % 4]));
        }
      }
    },
    lamps(G) {
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          const x = s * 1.25,
            z = -3.6 + i * 2.4 + s * 0.35;
          stick(G, [x, -0.4, z], [x + s * 0.05, 0.95, z], 0.032);
          stick(G, [x + s * 0.05, 0.92, z], [x - s * 0.24, 1.02, z], 0.02);
          lantern(G, x - s * 0.22, 0.86, z);
        }
    },
    rack(G) {
      for (const s of [-1, 1]) for (const e of [-1, 1]) stick(G, [s * 1.05, -0.2, e * 0.42], [s * 1.0, 1.7, e * 0.04], 0.032);
      for (const [y, z] of [
        [1.62, 0],
        [1.05, 0.14],
        [1.05, -0.14],
      ])
        stick(G, [-1.15, y, z], [1.15, y, z], 0.024, pale);
      // Bunches of reeds and flowers, hung head down
      for (let i = 0; i < 9; i++) {
        const x = -0.9 + i * 0.225;
        for (let j = 0; j < 7; j++) {
          const a = j * 0.9;
          G.tube(
            [
              [x, 1.6, 0, 0.012],
              [x + Math.cos(a) * 0.09, 1.12 + G.rand(-0.06, 0.06), Math.sin(a) * 0.08, 0.009],
            ],
            4,
            i % 3 === 1 ? leaf : reed,
            { kind: 2 },
          );
          if (i % 3 === 1) bloom(G, x + Math.cos(a) * 0.09, 1.1, Math.sin(a) * 0.08, col(i === 4 ? '#a583d6' : '#f4c64f'));
        }
        G.ball(x, 1.55, 0, 0.035, 0.03, 0.035, red, { seg: 6 });
      }
      G.rbox(0, 0.42, 0, 1.7, 0.05, 0.62, 0.02, reed, W0);
      for (let i = 0; i < 5; i++)
        G.ball(-0.62 + i * 0.31, 0.47, G.rand(-0.1, 0.1), 0.11, 0.05, 0.11, [straw, dark, clay][i % 3], { seg: 8, rough: 0.3 });
      for (const s of [-0.75, 0.75]) stick(G, [s, -0.2, 0], [s, 0.42, 0], 0.035);
    },
    pergola(G) {
      for (const x of [-1.8, 1.8]) for (const z of [-1.4, 1.4]) stick(G, [x, -0.5, z], [x, 2.35, z], 0.075);
      for (const z of [-1.4, 1.4]) stick(G, [-2.15, 2.35, z], [2.15, 2.35, z], 0.06);
      for (let i = 0; i < 5; i++) stick(G, [-1.8 + i * 0.9, 2.42, -1.75], [-1.8 + i * 0.9, 2.42, 1.75], 0.035, pale);
      // The roof: fronds laid over each other from the ridge outwards, drooping past the edge
      for (let i = 0; i < 34; i++) {
        const s = i % 2 ? 1 : -1,
          x = -2.1 + (i / 33) * 4.2,
          c = col(['#8fa75a', '#a9ad63', '#c2ac68'][i % 3]);
        for (let q = -2; q <= 2; q++) {
          let p;
          for (let j = 0; j <= 5; j++) {
            const t = j / 5,
              z = s * (t * 2.15 - 0.1),
              y = 2.72 - t * 0.28 - t * t * t * 0.34 + G.rand(-0.01, 0.01),
              w = 0.07 * (1 - t * 0.75),
              m = x + q * 0.12 * t + Math.sin(i * 7) * 0.12 * t,
              a = G.v(m - w, y, z, 0, 1, s * 0.3, c, ...G.solid, 4, 0, 0.75 + t * 0.25),
              b = G.v(m + w, y, z, 0, 1, s * 0.3, c, ...G.solid, 4, 0, 0.75 + t * 0.25);
            if (p) G.i.push(p[0], a, p[1], p[1], a, b);
            p = [a, b];
          }
        }
      }
      for (const [x, z] of [
        [-0.9, 0],
        [0.9, 0.2],
      ])
        (lantern(G, x, 2.02, z), stick(G, [x, 2.1, z], [x, 2.4, z], 0.008, dark));
      mat(G, 0, 0, 1.3, straw, teal);
      G.rbox(-0.5, 0.13, 0.2, 0.52, 0.19, 0.46, 0.085, red, { yaw: 0.4 });
      G.rbox(0.55, 0.13, -0.15, 0.52, 0.19, 0.46, 0.085, straw, { yaw: -0.5 });
    },
    table(G) {
      for (let i = 0; i < 4; i++) G.rbox(0, 0.74, -0.33 + i * 0.22, 2.3, 0.06, 0.2, 0.018, i % 2 ? pale : wood, W0);
      for (const s of [-0.85, 0.85]) {
        stick(G, [s, -0.2, -0.32], [s, 0.72, 0.16], 0.045);
        stick(G, [s, -0.2, 0.32], [s, 0.72, -0.16], 0.045);
        for (const z of [-0.85, 0.85]) stick(G, [s, -0.2, z], [s, 0.4, z], 0.05, dark);
      }
      for (const z of [-0.85, 0.85]) G.rbox(0, 0.43, z, 2.1, 0.07, 0.28, 0.025, wood, W0);
      G.lathe(
        [
          [0, 0.79],
          [0.1, 0.78],
          [0.27, 0.92],
          [0.25, 0.93],
          [0, 0.84],
        ],
        18,
        teal,
        { sharp: [2] },
      );
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = i < 7 ? 0.14 : 0.04;
        G.ball(Math.cos(a) * r, i < 7 ? 0.93 : 1.01, Math.sin(a) * r, 0.06, 0.065, 0.06, col(i % 2 ? '#7c3d68' : '#d8433f'), {
          seg: 9,
          ao: 0.95,
        });
      }
      for (const [x, z] of [
        [-0.75, 0.18],
        [0.75, -0.18],
        [-0.7, -0.2],
        [0.72, 0.2],
      ]) {
        G.ball(x, 0.78, z, 0.15, 0.014, 0.15, col('#efe2c9'), { kind: 6, seg: 16, ao: 1 });
        G.lathe(
          [
            [0, 0.775],
            [0.04, 0.775],
            [0.045, 0.87],
            [0.036, 0.87],
          ],
          10,
          clay,
          { x: x * 0.7, z },
        );
      }
      lantern(G, -0.42, 0.87, 0.05);
    },
  };
})();
class Camp {
  constructor(scene, ground, home) {
    Object.assign(this, { ground, home, solid: [] });
    const mat = madeMaterial({ clean: true });
    this.things = PROJECTS.map((p, k) => {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      m.visible = false;
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return Object.assign(m, { p, seed: k + 40, made: false, t: 1 });
    });
    // The flames, which only show from dusk
    this.flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.2, 0.75, 10, 6, true).translate(0, 0.42, 0),
      airMaterial({
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vert: '\nfloat k=position.y;w.x+=sin(uTime*7.+k*6.)*.09*k;w.z+=sin(uTime*5.3+k*7.)*.08*k;',
        frag: 'c=vec4(mix(vec3(2.6,1.5,.35),vec3(2.2,.45,.08),vUv.y),(1.-vUv.y)*.75*smoothstep(.12,.5,uNight)*(.85+.15*sin(uTime*17.)));',
      }),
    );
    scene.add(this.flame);
  }
  has(id) {
    return this.things.some((m) => m.p.id === id && m.visible);
  }
  // Shows what this world has built. `fresh` rises out of the ground instead of just being there.
  use(world, fresh) {
    this.solid.length = 0;
    for (const m of this.things) {
      m.visible = world.camp.includes(m.p.id);
      if (!m.visible) continue;
      if (!m.made) {
        const G = new Geo(rng(m.seed));
        CAMP_ART[m.p.id](G);
        m.geometry = G.done();
        m.made = true;
      }
      m.t = m.p.id === fresh ? 0 : 1;
      m.scale.setScalar(m.t || 0.01);
      for (const [x, z, r] of m.p.solid) this.solid.push([m.p.at[0] + x, m.p.at[1] + z, r]);
    }
    this.place();
  }
  place() {
    for (const m of this.things) {
      const [x, z] = m.p.at;
      m.position.set(x, this.ground.at(x, z), z);
      if (m.p.id === 'fire') this.flame.position.copy(m.position);
    }
  }
  // The camp comes and goes with the lander's own
  step(dt) {
    this.flame.visible = this.has('fire') && U.uNight.value > 0.12;
    for (const m of this.things) {
      if (m.t >= 1) continue;
      m.t = Math.min(1, m.t + dt / 1.1);
      m.scale.setScalar(Math.max(0.01, 1 - (1 - m.t) ** 3 * Math.cos(m.t * 5)));
    }
  }
}
