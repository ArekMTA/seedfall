/* Steam vents: crusted mounds on the crater floor, each with a plume that climbs straight up in still air and leans over in a gale.
   Now and then one of them clears its throat. Where they are is up to the world (`World.vents`). */
class Vents {
  static STEAM = 20; // puffs to a plume
  constructor(scene) {
    const mat = madeMaterial({ clean: true });
    this.shapes = [1, 2, 3].map((n) => Vents.mound(n * 17));
    this.mounds = Array.from({ length: VENTS }, (_, n) => {
      const m = new THREE.Mesh(this.shapes[n % 3], mat);
      m.castShadow = m.receiveShadow = true;
      m.visible = false;
      scene.add(m);
      return m;
    });
    const g = new THREE.InstancedBufferGeometry(),
      n = VENTS * Vents.STEAM,
      r = rng(5),
      s = new Float32Array(n * 4);
    // Puffs of all the plumes take turns, so drawing fewer thins every plume alike
    for (let i = 0; i < n; i++) s.set([i % VENTS, (((i / VENTS) | 0) + r() * 0.7) / Vents.STEAM, r(), r()], i * 4);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
    g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4));
    g.setIndex([0, 1, 2, 1, 3, 2]);
    this.at = Array.from({ length: VENTS }, () => new THREE.Vector4(0, -99, 0, 0)); // where each one is, and how hard it blows
    this.lean = { value: 0 };
    this.steam = new THREE.Mesh(
      g,
      airMaterial({
        side: THREE.DoubleSide,
        uniforms: { uVent: { value: this.at }, uLean: this.lean },
        head: `attribute vec4 s;uniform vec4 uVent[${VENTS}];uniform float uLean;varying float vA;varying vec3 vS;`,
        vert: `vec4 V=uVent[int(s.x)];float a=fract(uTime*.085+s.y),k=V.w,up=(1.-pow(1.-a,1.7))*(7.+3.*s.z)*mix(.6,1.,k)*(1.+max(0.,k-1.)*.9);
vec3 p=V.xyz+vec3(0.,.35+up,0.);p.x+=sin(uTime*.35+s.w*6.3+a*4.)*a*.9+uLean*a*(1.2+a)*1.1;p.z+=cos(uTime*.28+s.z*6.3+a*3.)*a*.8+uLean*a*.25;
vec3 e=uEye-p;float d=length(e);e/=d;vec3 r=normalize(cross(vec3(0.,1.,0.),e)),u=cross(e,r);float t=s.w*6.3+uTime*(s.z-.5)*.25,z=(.28+a*2.5)*(.8+.4*s.w);
vec2 q=mat2(cos(t),sin(t),-sin(t),cos(t))*position.xy*z;w=vec4(p+r*q.x+u*q.y,1.);
vA=smoothstep(0.,.07,a)*pow(1.-a,1.3)*min(k,1.4)*smoothstep(.8,3.5,d);vS=vec3(s.zw,a);`,
        fhead: 'varying float vA;varying vec3 vS;',
        frag: `vec2 q=vUv*2.-1.;float r=length(q),n=nz(vUv*.31+vS.xy+uTime*.006).r*.6+nz(vUv*.8-vS.yx).g*.4;float a=smoothstep(1.,.15,r+(n-.5)*1.1);
c=vec4(air(uSkyCol*(.62+.5*n)+uSunCol*(.17+.14*n),vW),a*vA*.36);`,
      }),
    );
    this.steam.frustumCulled = false;
    this.steam.renderOrder = 3;
    this.steam.visible = false;
    scene.add(this.steam);
  }
  // A low cone of lava, stained in patches by what comes up with the steam: iron at the foot, then sulphur, and pale salts round the mouth
  static mound(seed) {
    const G = new Geo(rng(seed)),
      r = rng(seed + 1),
      [lava, iron, sulphur, salt, dark] = ['#5a5250', '#64503f', '#9c8f62', '#b4ab98', '#1a1516'].map((h) => col(h)),
      stain = [lava, iron, iron, sulphur, sulphur, salt, salt, dark, dark],
      cone = (x, z, k) => {
        const f = G.at * 3;
        G.lathe(
          [
            [1.9, -0.35],
            [1.62, 0.03],
            [1.22, 0.14],
            [0.86, 0.31],
            [0.6, 0.47],
            [0.43, 0.56],
            [0.31, 0.53],
            [0.23, 0.3],
            [0, 0.1],
          ],
          40,
          (t, i) => stain[i],
          { kind: 2 },
        );
        // Nothing about it is round, and bare lava shows between the stains
        for (let i = f; i < G.p.length; i += 3) {
          const a = Math.atan2(G.p[i + 2], G.p[i]),
            h = G.p[i + 1],
            w = 1 + 0.15 * Math.sin(a * 2 + seed) + 0.09 * Math.sin(a * 5 + seed * 2) + 0.05 * Math.sin(a * 11 + h * 9),
            bare =
              smooth(-0.35, 0.55, Math.sin(a * 3 + seed + h * 5) * 0.6 + Math.sin(a * 8 - h * 11) * 0.5) *
              (h > 0.5 ? 0.25 : 0.85);
          G.p[i] = x + G.p[i] * w * k;
          G.p[i + 2] = z + G.p[i + 2] * w * k;
          G.p[i + 1] = h * k * (1 + 0.1 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 9));
          ['r', 'g', 'b'].forEach((c, n) => (G.c[i + n] = mix(G.c[i + n], lava[c], bare)));
        }
      };
    cone(0, 0, 1);
    cone(1.8, 0.7, 0.34);
    cone(-1.3, 1.6, 0.26);
    for (let n = 0; n < 16; n++) {
      const a = r() * 6.28,
        d = 1.2 + r() * 1.7,
        z = 0.08 + r() * 0.24;
      G.ball(Math.cos(a) * d, z * 0.3, Math.sin(a) * d, z * 1.3, z, z, r() < 0.2 ? iron : lava, {
        kind: 2,
        seg: 7,
        rough: 0.5,
        ao: 0.8,
      });
    }
    return G.done();
  }
  use(world, ground) {
    this.count = world.vents.length;
    this.steam.visible = this.count > 0;
    const r = rng(world.seed ^ 0x51);
    this.next = world.vents.map(() => 6 + r() * 50);
    this.push = world.vents.map(() => 0);
    this.mounds.forEach((m, n) => {
      m.visible = n < this.count;
      if (!m.visible) return void this.at[n].set(0, -99, 0, 0);
      const [x, y] = world.vents[n],
        k = 0.85 + r() * 0.55;
      m.position.set(toX(x), 0, toZ(y));
      m.rotation.y = r() * 6.28;
      m.scale.setScalar(k);
      this.at[n].set(toX(x), 0, toZ(y), 1);
    });
    this.settle(ground);
  }
  // They stand on the ground, wherever digging has left it
  settle(ground) {
    for (let n = 0; n < this.count; n++) {
      const m = this.mounds[n];
      m.position.y = ground.at(m.position.x, m.position.z) - 0.03;
      this.at[n].y = m.position.y + 0.4 * m.scale.y;
    }
  }
  // wind: m/s. few: draw thinner plumes. Returns how loud the steam is where you stand, 0..1
  step(dt, eye, wind, still, few) {
    if (!this.count) return 0;
    this.lean.value += (Math.max(0, wind - 1) - this.lean.value) * Math.min(1, dt);
    this.steam.geometry.instanceCount = VENTS * (few ? 11 : Vents.STEAM);
    let loud = 0;
    for (let n = 0; n < this.count; n++) {
      if (!still && (this.next[n] -= dt) < 0) this.next[n] = 25 + Math.random() * 50;
      // A burst: up in a second, then slowly back
      const up = this.next[n] > 0 && this.next[n] < 3;
      this.push[n] += ((up ? 1 : 0) - this.push[n]) * Math.min(1, dt * (up ? 1.6 : 0.35));
      const v = this.at[n];
      v.w = 0.85 + 0.15 * Math.sin(n * 2.1 + this.next[n] * 0.3) + this.push[n] * 0.9;
      loud = Math.max(loud, clamp(1 - Math.hypot(v.x - eye.x, v.z - eye.z) / 17) ** 2 * v.w);
    }
    return Math.min(1, loud);
  }
}
