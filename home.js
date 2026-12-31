/* Things made by people: your lander and its little camp, and the planter in your hand. */
const madeMaterial = (more = {}) =>
  litMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    head: 'attribute vec3 aK;varying vec3 vK,vC;' + (more.head || ''),
    vert: 'vK=aK;vC=color;' + (more.vert || ''),
    fhead: 'varying vec3 vK,vC;',
    frag: `float kind=floor(vK.x+.5);alb=vC;ao=vK.z;vec4 a=nz(vL.xy*.5+vL.z*.3),b=nz(vec2(vL.x+vL.z,vL.y)*2.1);
if(kind>4.5&&kind<5.5){glow=vC*(.35+2.6*uNight)*(.93+.07*sin(uTime*2.+vL.x*9.));alb*=.6;}
else if(kind>5.5){gloss=.38;alb*=.90+.14*a.r;float dust=smoothstep(.7,.0,vL.y*.55+(a.g-.5)*.8);alb=mix(alb,vec3(.55,.36,.24),dust*.45*${more.clean ? '0.' : '1.'});}
else if(kind>3.5){through=.55;soft=.5;alb*=.88+.24*b.g;}
else if(kind<1.5){float g=nz(vec2(vL.x*3.+vL.z*3.,vL.y*.5+vL.x*.2)).r;alb*=.72+.55*g;}
else{alb*=.86+.26*b.r;soft=.2;gloss=.05;}`,
  });
function buildHome(scene, ground) {
  const G = new Geo(rng(4)),
    k = (h) => col(h),
    cream = k('#efe2c9'),
    coral = k('#e8765a'),
    teal = k('#3f7f7c'),
    brass = k('#a9835a'),
    wood = k('#9a6a44'),
    dark = k('#4a3b3c'),
    cloth = k('#f3c98b'),
    cloth2 = k('#ef8f6b'),
    lampC = k('#ffc875'),
    home = new THREE.Group();
  const M = { kind: 6 },
    tube = (p, r, c, o = {}) =>
      G.tube(
        p.map((q) => [...q, r]),
        o.seg || 8,
        c,
        { kind: 6, ...o },
      );
  // Body: a round-shouldered pod
  G.lathe(
    [
      [0, 0.62],
      [0.75, 0.64],
      [1.12, 0.82],
      [1.33, 1.2],
      [1.4, 1.62],
      [1.4, 1.78],
      [1.38, 2.1],
      [1.26, 2.5],
      [1.02, 2.84],
      [0.7, 3.04],
      [0.62, 3.06],
    ],
    40,
    (t, i) => (i === 5 || i === 4 ? coral : cream),
    { sharp: [1, 4, 5], ...M },
  );
  G.lathe(
    [
      [0.66, 3.02],
      [0.72, 3.06],
      [0.72, 3.15],
      [0.64, 3.18],
    ],
    32,
    brass,
    { sharp: [1, 2] },
  );
  for (const y of [1.2, 2.1]) {
    const r = y < 2 ? 1.345 : 1.39;
    G.tube(
      Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * 6.2832) * r, y, Math.sin((i / 40) * 6.2832) * r, 0.016]),
      5,
      brass,
      M,
    );
  }
  // Portholes, lit from inside
  for (const a of [0.35, 2.3, 3.55, 5.0]) {
    const f = G.at;
    G.tube(
      Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * 6.2832) * 0.25, Math.sin((i / 24) * 6.2832) * 0.25, 0.03, 0.042]),
      8,
      brass,
      M,
    );
    G.ball(0, 0, -0.02, 0.24, 0.24, 0.05, lampC, { kind: 5, seg: 16, ao: 1 });
    turnGeo(G, f, 1.38, 1.98, a, -0.08);
  }
  // Hatch with a rounded frame, and steps down to the sand
  {
    const f = G.at;
    G.rbox(0, 0, -0.02, 0.86, 1.36, 0.14, 0.07, teal, { kind: 6 });
    G.rbox(0, 0, 0.03, 0.72, 1.2, 0.12, 0.06, k('#5c9b93'), { kind: 6 });
    G.ball(0, 0.3, 0.08, 0.17, 0.17, 0.05, lampC, { kind: 5, seg: 14, ao: 1 });
    G.tube(
      [
        [0.25, -0.12, 0.1, 0.02],
        [0.25, -0.12, 0.17, 0.02],
        [0.25, -0.3, 0.17, 0.02],
        [0.25, -0.3, 0.1, 0.02],
      ],
      6,
      brass,
      M,
    );
    turnGeo(G, f, 1.33, 1.48, Math.PI / 2, 0);
  }
  for (let i = 0; i < 4; i++) G.rbox(0, 0.66 - i * 0.19, 1.62 + i * 0.23, 0.92 - i * 0.02, 0.055, 0.25, 0.025, wood, { kind: 1 });
  for (const s of [-1, 1])
    tube(
      [
        [s * 0.42, 0.72, 1.45],
        [s * 0.42, 0.04, 2.42],
      ],
      0.03,
      brass,
    );
  // Legs with wide feet
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4,
      c = Math.cos(a),
      s = Math.sin(a);
    tube(
      [
        [c * 1.05, 1.0, s * 1.05],
        [c * 1.6, 0.62, s * 1.6],
        [c * 1.95, 0.1, s * 1.95],
      ],
      0.06,
      cream,
      { seg: 10 },
    );
    tube(
      [
        [c * 0.8, 0.72, s * 0.8],
        [c * 1.75, 0.34, s * 1.75],
      ],
      0.035,
      brass,
    );
    G.lathe(
      [
        [0, 0.12],
        [0.13, 0.11],
        [0.29, 0.05],
        [0.32, 0.0],
        [0.3, -0.06],
      ],
      20,
      dark,
      { x: c * 1.95, z: s * 1.95 },
    );
  }
  const camp0 = G.i.length;
  // A striped awning on two poles, with a chair, a crate and a kettle in its shade
  {
    const n = 12,
      m = 8,
      id = [];
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5,
          v = j / m,
          x = 1.18 + v * 2.0,
          y = 2.42 - v * 0.62 - Math.sin(v * 3.14) * 0.16 - (1 - 4 * u * u) * 0 + Math.abs(u) * -0.06,
          z = u * 2.7;
        id.push(G.v(x, y, z, 0.28, 1, u * 0.2, i % 4 < 2 ? cloth : k('#fbeed3'), ...G.solid, 4, 0, 1));
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = j * (n + 1) + i;
        G.i.push(id[a], id[a + 1], id[a + n + 1], id[a + 1], id[a + n + 2], id[a + n + 1]);
      }
    for (let i = 0; i < n; i++) {
      const z0 = (i / n - 0.5) * 2.7,
        z1 = z0 + 2.7 / n,
        c = i % 4 < 2 ? cloth : k('#fbeed3'),
        y0 = 1.8 - Math.abs(i / n - 0.5) * 0.06,
        a = G.v(3.18, y0, z0, 1, 0.2, 0, c, ...G.solid, 4, 0, 1),
        b = G.v(3.18, y0, z1, 1, 0.2, 0, c, ...G.solid, 4, 0, 1),
        d = G.v(3.2, y0 - 0.2, (z0 + z1) / 2, 1, 0.2, 0, c, ...G.solid, 4, 0, 1);
      G.i.push(a, d, b);
    }
    for (const s of [-1, 1]) {
      tube(
        [
          [3.17, -0.1, s * 1.33],
          [3.17, 1.8, s * 1.33],
        ],
        0.032,
        wood,
        { kind: 1 },
      );
      G.ball(3.17, 1.84, s * 1.33, 0.055, 0.055, 0.055, brass, { kind: 6, seg: 8 });
    }
  }
  {
    const f = G.at;
    for (const s of [-0.27, 0.27]) {
      tube(
        [
          [s, 0.02, 0.32],
          [s, 0.42, 0.1],
          [s, 1.02, -0.34],
        ],
        0.022,
        wood,
        { kind: 1 },
      );
      tube(
        [
          [s, 0.02, -0.3],
          [s, 0.42, 0.12],
          [s, 0.6, 0.3],
        ],
        0.022,
        wood,
        { kind: 1 },
      );
    }
    let p;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        y = mix(0.98, 0.56, t) - Math.sin(t * 3.14) * 0.26,
        z = mix(-0.32, 0.28, t),
        a = G.v(-0.26, y, z, 0, 0.7, 0.7, cloth2, ...G.solid, 4, 0, 0.9),
        b = G.v(0.26, y, z, 0, 0.7, 0.7, cloth2, ...G.solid, 4, 0, 0.9);
      if (p) G.i.push(p[0], p[1], a, p[1], b, a);
      p = [a, b];
    }
    turnGeo(G, f, 2.35, 0, -0.42, 0);
  }
  G.rbox(2.35, 0.25, 0.35, 0.56, 0.5, 0.5, 0.05, k('#7d9a78'), { kind: 1, yaw: 0.2 });
  G.rbox(2.35, 0.52, 0.35, 0.6, 0.05, 0.54, 0.022, wood, { kind: 1, yaw: 0.2 });
  G.lathe(
    [
      [0, 0.55],
      [0.1, 0.55],
      [0.12, 0.6],
      [0.1, 0.7],
      [0.05, 0.74],
      [0.02, 0.76],
    ],
    16,
    teal,
    { x: 2.28, z: 0.42 },
  );
  G.tube(
    [
      [2.38, 0.62, 0.42, 0.022],
      [2.47, 0.7, 0.42, 0.014],
    ],
    6,
    teal,
    M,
  );
  G.tube(
    Array.from({ length: 9 }, (_, i) => [
      2.28 + Math.cos((i / 8) * 3.14) * 0.1,
      0.7 + Math.sin((i / 8) * 3.14) * 0.1,
      0.42,
      0.008,
    ]),
    5,
    brass,
    M,
  );
  G.lathe(
    [
      [0, 0.55],
      [0.035, 0.55],
      [0.045, 0.63],
      [0.04, 0.63],
    ],
    12,
    cream,
    { x: 2.5, z: 0.2 },
  );
  for (const [x, z, s, a, c] of [
    [-1.75, 1.35, 0.52, 0.4, '#c98f5b'],
    [-2.15, 0.75, 0.42, 1.1, '#7d9a78'],
    [-1.72, 1.3, 0.36, 0.9, '#d9b27a'],
  ]) {
    const up = s < 0.4 ? 0.54 : 0;
    G.rbox(x, up + s / 2, z, s * 1.15, s, s, 0.035, k(c), { kind: 1, yaw: a });
    for (const e of [-1, 1])
      G.rbox(
        x + Math.cos(a) * e * s * 0.36,
        up + s / 2,
        z - Math.sin(a) * e * s * 0.36,
        s * 0.1,
        s * 1.03,
        s * 1.04,
        0.015,
        brass,
        { kind: 6, yaw: a, n: 1 },
      );
  }
  // Strings of lanterns from the roof to the awning and to a pole
  tube(
    [
      [-2.1, -0.1, 2.1],
      [-2.1, 2.5, 2.1],
    ],
    0.035,
    wood,
    { kind: 1 },
  );
  for (const [a, b, n] of [
    [[0.6, 3.1, 0.4], [-2.1, 2.45, 2.1], 7],
    [[0.9, 2.95, -0.2], [3.17, 1.86, -1.33], 6],
    [[0.9, 2.95, 0.3], [3.17, 1.86, 1.33], 6],
  ]) {
    const P = [];
    for (let i = 0; i <= n * 2; i++) {
      const t = i / n / 2;
      P.push([mix(a[0], b[0], t), mix(a[1], b[1], t) - Math.sin(t * 3.14) * 0.42, mix(a[2], b[2], t), 0.007]);
    }
    G.tube(P, 4, dark, { kind: 2 });
    for (let i = 1; i < n * 2; i += 2) {
      const p = P[i];
      G.ball(p[0], p[1] - 0.075, p[2], 0.048, 0.062, 0.048, i % 4 === 1 ? lampC : k('#ff9d6b'), { kind: 5, seg: 8, ao: 1 });
    }
  }
  // Folding solar panels, and the cells they fill: water in, hydrogen kept
  const array = G.at,
    navy = k('#25406b'),
    steel = k('#b9b4a8');
  for (const s of [-1, 1]) {
    const f = G.at;
    G.rbox(0, 0, 0, 1.12, 0.92, 0.035, 0.015, steel, { ...M, n: 1 });
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) G.rbox((i - 1.5) * 0.265, (j - 1) * 0.29, 0.02, 0.25, 0.275, 0.02, 0.006, navy, { ...M, n: 1 });
    PlantGeo.prototype.pose.call(G, f, s * 0.58, 0.82, 0, s * 0.07, -0.72);
    for (const [y, z] of [
      [0.52, 0.3],
      [1.1, -0.3],
    ])
      tube(
        [
          [s * 0.95, 0, z],
          [s * 0.95, y, z],
        ],
        0.018,
        brass,
      );
  }
  turnGeo(G, array, 3.1, 0, 3.75, 0);
  const RACK = [-2.05, -0.35]; // beside the leg, on the way from the panels to the hull
  for (let i = 0; i < 3; i++)
    G.lathe(
      [
        [0, 0.06],
        [0.1, 0.07],
        [0.12, 0.11],
        [0.12, 0.54],
        [0.12, 0.54],
        [0.12, 0.62],
        [0.1, 0.7],
        [0.04, 0.74],
        [0.035, 0.8],
        [0, 0.8],
      ],
      16,
      (t, n) => (n === 4 || n === 5 ? teal : cream),
      { x: RACK[0], z: RACK[1] + (i - 1) * 0.29, sharp: [5], ...M },
    );
  for (const y of [0.2, 0.5]) G.rbox(RACK[0], y, RACK[1], 0.27, 0.035, 0.92, 0.012, wood, { kind: 1, n: 1 });
  G.rbox(RACK[0], 0.03, RACK[1], 0.4, 0.06, 0.98, 0.02, wood, { kind: 1, n: 1 });
  // Hoses, sagging a little: one from the panels, one up to the hull
  for (const [a, b, sag] of [
    [[-2.5, 0.42, -1.35], [RACK[0], 0.79, RACK[1] - 0.29], 0.5],
    [[RACK[0], 0.79, RACK[1] + 0.29], [-1.2, 1.12, -0.1], 0.22],
  ])
    tube(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return [mix(a[0], b[0], t), mix(a[1], b[1], t) - Math.sin(t * 3.14) * sag * (1 - t * 0.5), mix(a[2], b[2], t)];
      }),
      0.016,
      dark,
      { kind: 2 },
    );
  const camp1 = G.i.length;
  // Radio mast and a wind streamer
  tube(
    [
      [-0.5, 2.8, -0.5],
      [-0.62, 4.5, -0.6],
    ],
    0.022,
    brass,
  );
  for (const [y, r] of [
    [4.1, 0.22],
    [4.28, 0.15],
    [4.42, 0.09],
  ])
    tube(
      [
        [-0.59 - r, y, -0.58],
        [-0.59 + r, y, -0.58],
      ],
      0.009,
      brass,
    );
  const mat = madeMaterial(),
    all = G.done(),
    // The ship, and the camp it unpacks: one set of points, two lists of triangles
    part = (list) => {
      const g = new THREE.BufferGeometry();
      for (const n in all.attributes) g.setAttribute(n, all.attributes[n]);
      g.setIndex(list);
      const m = new THREE.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      home.add(m);
      return m;
    };
  part([...G.i.slice(0, camp0), ...G.i.slice(camp1)]);
  home.camp = part(G.i.slice(camp0, camp1));
  // The seedling under glass, brought from another world
  const S = new PlantGeo(rng(2), 1);
  for (let i = 0; i < 7; i++)
    S.stand(0, 0, 0, i * 2.4, 0.5, 0.22, 0.3 + i * 0.06, CELLS.frond, C('#4f8f52', '#73ad60')[i % 2], { droop: 1, seg: 4 });
  const sprout = new THREE.Mesh(S.done(), plantMaterial({ bend: 0 }));
  sprout.position.y = 3.14;
  home.add(sprout);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.64, 32, 16, 0, 6.2832, 0, 1.5708), glassMaterial());
  glass.position.y = 3.16;
  glass.renderOrder = 3;
  home.add(glass);
  const F = new Geo(rng(1)),
    fl = [];
  for (let i = 0; i <= 14; i++)
    for (const s of [0, 1])
      fl.push(
        F.v(
          (i / 14) * 1.15,
          (s - 0.5) * 0.26 * (1 - (i / 14) * 0.55),
          0,
          0,
          0.5,
          1,
          i % 4 < 2 ? cloth2 : cloth,
          0.1,
          0.1,
          4,
          i / 14,
          1,
        ),
      );
  for (let i = 0; i < 14; i++) F.i.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  const flag = new THREE.Mesh(
    F.done(),
    madeMaterial({
      head: 'uniform float uBreeze;',
      // It flies in the wind, and hangs down the pole where there is none
      vert: 'float t=aK.y,k=smoothstep(.5,7.,uBreeze);w.x-=position.x*(1.-k)*.86;w.z+=sin(uTime*(1.+4.*k)-t*7.)*mix(.03,.16,k)*t;w.y+=sin(uTime*3.7-t*5.)*.09*t*k-t*t*.16*k-position.x*(1.-k)*.95;',
    }),
  );
  flag.position.set(-0.62, 4.5, -0.6);
  home.add(flag);
  home.flag = flag;
  scene.add(home);
  home.place = () => {
    home.position.y = ground.at(0, 0);
  };
  // A small light on each cell, lit once it is full
  const L = new Geo(rng(1));
  for (let i = 0; i < 3; i++)
    L.ball(RACK[0] - 0.115, 0.36, RACK[1] + (i - 1) * 0.29, 0.02, 0.028, 0.028, k('#9dffd0'), { kind: 5, seg: 8, ao: 1 });
  home.cells = new THREE.Mesh(L.done(), madeMaterial());
  home.cells.visible = false;
  home.camp.add(home.cells);
  home.lamp = (v) => {
    v.set(2.2, home.position.y + 1.9, 0.6, U.uNight.value * 2.6);
  };
  return home;
}
// Turns what was added since `from` to face outwards at angle a, d metres out and y up
function turnGeo(G, from, d, y, a, tilt) {
  PlantGeo.prototype.pose.call(G, from, Math.cos(a) * d, y, Math.sin(a) * d, Math.PI / 2 - a, tilt);
}
const glassMaterial = () =>
  airMaterial({
    side: THREE.DoubleSide,
    head: 'varying vec3 vG;',
    vert: 'vG=normalize(mat3(modelMatrix)*normal);',
    fhead: 'varying vec3 vG;',
    frag: 'vec3 n=normalize(vG),e=normalize(cameraPosition-vW);if(dot(n,e)<0.)n=-n;float f=pow(1.-dot(n,e),2.6);vec3 r=reflect(-e,n);c=vec4(skyTone(vec3(r.x,abs(r.y),r.z))*1.1+uSunCol*pow(max(dot(r,uSunDir),0.),160.)*3.,.05+f*.55+pow(max(dot(r,uSunDir),0.),160.));',
  });

/* The planter: a wooden grip, brass fittings and a glass bulb where a small living copy of your seed turns. A gloved hand holds it. */
class Hand {
  constructor(cam) {
    this.root = new THREE.Group();
    this.tool = new THREE.Group();
    this.root.add(this.tool);
    this.front = true;
    cam.add(this.root);
    const G = new Geo(rng(1)),
      k = col,
      brass = k('#ab8458'),
      wood = k('#8d5c3a'),
      cream = k('#efe2c9'),
      glove = k('#7a8f74'),
      glove2 = k('#97a888'),
      cuff = k('#e8765a'),
      z = (a, r) => a.map(([x, y, q, R]) => [x, y, q, R ?? r]);
    G.tube(
      z([
        [0, 0, 0.205, 0.056],
        [0, 0, 0.1, 0.062],
        [0, 0, -0.02, 0.06],
      ]),
      24,
      cream,
      { kind: 6 },
    );
    G.tube(
      z([
        [0, 0, 0.272, 0.001],
        [0, 0, 0.27, 0.022],
        [0, 0, 0.255, 0.046],
        [0, 0, 0.222, 0.064],
        [0, 0, 0.204, 0.065],
        [0, 0, 0.2, 0.054],
      ]),
      24,
      brass,
      { kind: 6 },
    );
    G.tube(
      z([
        [0, 0, 0.18, 0.058],
        [0, 0, 0.178, 0.0615],
        [0, 0, 0.16, 0.0625],
        [0, 0, 0.158, 0.058],
      ]),
      24,
      cuff,
      { kind: 6 },
    );
    G.tube(
      z([
        [0, 0, 0.01, 0.058],
        [0, 0, 0.008, 0.0645],
        [0, 0, 0.0, 0.0645],
        [0, 0, -0.002, 0.058],
      ]),
      24,
      cuff,
      { kind: 6 },
    );
    G.tube(
      z([
        [0, 0, -0.02, 0.06],
        [0, 0, -0.022, 0.092],
        [0, 0, -0.052, 0.094],
        [0, 0, -0.056, 0.072],
      ]),
      24,
      brass,
      { kind: 6 },
    );
    G.tube(
      z([
        [0, 0, -0.3, 0.072],
        [0, 0, -0.304, 0.094],
        [0, 0, -0.33, 0.092],
        [0, 0, -0.36, 0.06],
        [0, 0, -0.41, 0.032],
        [0, 0, -0.455, 0.046],
        [0, 0, -0.46, 0.04],
      ]),
      24,
      brass,
      { kind: 6 },
    );
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5,
        c = Math.cos(a) * 0.088,
        s = Math.sin(a) * 0.088;
      G.tube(
        z(
          [
            [c, s, -0.04],
            [c * 1.13, s * 1.13, -0.175],
            [c, s, -0.31],
          ],
          0.0065,
        ),
        6,
        brass,
        { kind: 6 },
      );
    }
    G.tube(
      z([
        [0, -0.045, 0.17, 0.03],
        [0, -0.12, 0.195, 0.029],
        [0, -0.21, 0.225, 0.033],
        [0, -0.235, 0.232, 0.026],
      ]),
      14,
      wood,
      { kind: 1 },
    );
    G.ball(0, 0.062, 0.12, 0.018, 0.012, 0.03, cuff, { kind: 6, seg: 8 });
    G.tube(
      Array.from({ length: 13 }, (_, i) => [
        0.0,
        -0.085 + Math.sin((i / 12) * 3.14 + 3.14) * 0.05,
        0.05 + (i / 12) * 0.12,
        0.006,
      ]),
      6,
      brass,
      { kind: 6 },
    );
    // Glove: palm, fingers wrapped round the grip, thumb along the side, knitted cuff
    G.ball(0.026, -0.15, 0.235, 0.045, 0.062, 0.05, glove, { seg: 14, ao: 0.7 });
    for (let i = 0; i < 4; i++) {
      const y = -0.098 - i * 0.034,
        q = 0.182 + i * 0.012;
      G.tube(
        [
          [0.045, y, q + 0.03, 0.0195],
          [0.034, y, q - 0.018, 0.0195],
          [-0.004, y - 0.001, q - 0.036, 0.0185],
          [-0.036, y - 0.002, q - 0.012, 0.017],
          [-0.036, y - 0.002, q + 0.008, 0.014],
        ],
        9,
        (t) => tint(glove, glove2, t),
        { kind: 2, tip: true },
      );
    }
    G.tube(
      [
        [0.035, -0.115, 0.245, 0.024],
        [0.018, -0.082, 0.205, 0.021],
        [-0.022, -0.078, 0.178, 0.018],
        [-0.036, -0.08, 0.16, 0.014],
      ],
      9,
      glove2,
      { kind: 2, tip: true },
    );
    G.tube(
      [
        [0.03, -0.175, 0.262, 0.046],
        [0.045, -0.215, 0.335, 0.044],
      ],
      14,
      glove,
      { kind: 2 },
    );
    for (let i = 0; i < 4; i++) {
      const t = i * 0.016;
      G.ball(0.047 + t * 0.3, -0.222 - t * 0.5, 0.345 + t * 0.9, 0.056, 0.056, 0.016, i % 2 ? cream : cuff, { seg: 14, ao: 0.8 });
    }
    G.tube(
      [
        [0.055, -0.245, 0.39, 0.052],
        [0.16, -0.4, 0.74, 0.075],
      ],
      14,
      k('#d7c19a'),
      { kind: 2 },
    );
    const body = new THREE.Mesh(G.done(), madeMaterial({ clean: true }));
    body.receiveShadow = true;
    this.tool.add(body);
    this.glow = airMaterial({
      transparent: false,
      depthWrite: true,
      uniforms: { uTone: { value: col('#a9d46a') } },
      fhead: 'uniform vec3 uTone;',
      vert: '',
      frag: 'c=vec4(uTone*(1.5+.35*sin(uTime*2.4)),1.);',
    });
    this.tone = this.glow.uniforms.uTone.value;
    const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0055, 8, 28), this.glow);
    ringM.position.z = -0.457;
    this.tool.add(ringM);
    const g = new THREE.LatheGeometry(
        [
          [0.07, -0.135],
          [0.092, -0.1],
          [0.106, -0.04],
          [0.106, 0.04],
          [0.092, 0.1],
          [0.07, 0.135],
        ].map((p) => new THREE.Vector2(...p)),
        28,
      ).rotateX(Math.PI / 2),
      glass = new THREE.Mesh(g, glassMaterial());
    glass.position.z = -0.175;
    glass.renderOrder = 4;
    this.tool.add(glass);
    this.fill = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14),
      litMaterial({
        uniforms: { uEarth: { value: col('#c96') } },
        fhead: 'uniform vec3 uEarth;',
        frag: 'alb=uEarth*(.7+.6*nz(vL.xy*.9+vL.z).r);',
      }),
    );
    this.fill.position.z = -0.175;
    this.fill.visible = false;
    this.tool.add(this.fill);
    this.earth = this.fill.material.uniforms.uEarth.value;
    this.tool.scale.setScalar(0.6);
    this.tool.traverse((o) => {
      if (o.isMesh && !o.material.transparent) o.renderOrder = -5;
    });
    this.kick = 0;
    this.raise = 0;
    this.swap = 0;
    this.sway = new THREE.Vector2();
    this.tip = new THREE.Vector3();
  }
  load(mesh) {
    if (this.seed) this.tool.remove(this.seed);
    this.seed = null;
    if (mesh) {
      const g = mesh.geometry;
      g.computeBoundingBox();
      const b = g.boundingBox,
        k = 0.175 / Math.max(b.max.y, (b.max.x - b.min.x) * 0.92);
      this.seed = new THREE.Mesh(g, mesh.material);
      this.seed.scale.setScalar(k);
      this.seed.position.set(0, (-b.max.y * k) / 2, -0.175);
      this.tool.add(this.seed);
    }
    this.swap = 1;
  }
  // x, y: how far the view just turned. walk: 0-1. busy: tool is running
  update(dt, t, aspect, turnX, turnY, step, walk, busy, shown, still) {
    const k = clamp(aspect / 1.5, 0.4, 1),
      e = (r) => 1 - Math.exp(-dt * r);
    this.raise += ((shown ? 1 : 0) - this.raise) * e(5);
    this.kick *= Math.exp(-dt * 9);
    this.swap *= Math.exp(-dt * 7);
    this.sway.x += (clamp(turnX * 2.2, -0.09, 0.09) - this.sway.x) * e(9);
    this.sway.y += (clamp(turnY * 2.2, -0.07, 0.07) - this.sway.y) * e(9);
    const b = still ? 0 : walk,
      low = 1 - this.raise;
    this.root.visible = this.raise > 0.02;
    this.root.position.set(
      0.325 * k + Math.cos(step * 0.5) * 0.012 * b + this.sway.x * 0.3,
      -0.215 -
        low * 0.45 -
        this.swap * 0.07 +
        Math.abs(Math.sin(step * 0.5)) * 0.013 * b +
        Math.sin(t * 1.3) * 0.0025 +
        this.sway.y * 0.25,
      -0.56 + this.kick * 0.1 + (busy && !still ? Math.sin(t * 43) * 0.0016 : 0),
    );
    this.root.rotation.set(
      0.1 + this.sway.y * 0.8 + low * 0.7 + this.kick * 0.16,
      0.3 + this.sway.x * 1.1,
      Math.sin(step * 0.5) * 0.014 * b + this.sway.x * 0.5,
    );
    if (this.seed && !still) this.seed.rotation.y = t * 0.6;
  }
  muzzle(out) {
    return this.tool.localToWorld(out.set(0, 0, -0.47));
  }
}
