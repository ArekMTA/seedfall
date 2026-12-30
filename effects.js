/* Small moving things: puffs of dust and leaves, seeds in the air, clods of earth on their way to and from the hopper. */
const EARTH = {
  sand: col('#d79f6d'),
  rock: col('#8f6a5c'),
  soil: col('#4a3324'),
  // The colour of ground with this share of rock and organic matter, both 0..1
  mix: (rock, organic, o = new THREE.Color()) =>
    o
      .copy(EARTH.sand)
      .lerp(EARTH.rock, clamp(rock))
      .lerp(EARTH.soil, clamp(organic * 2.2)),
};
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;

class Effects {
  static MAX = 420;
  constructor(scene) {
    this.wind = 0;
    this.list = []; // puffs, reused in a ring
    this.next = 0;
    this.live = true;
    this.seeds = []; // { a: from, b: to, t: progress, below 0 while it waits, i: tile }
    this.clods = []; // { a: from, b: to, or null for the hopper, t, s: size, c: colour }
    this.m4 = new THREE.Matrix4();
    this.v = new THREE.Vector3();
    const n = Effects.MAX,
      g = (this.geometry = new THREE.BufferGeometry());
    for (const [name, size] of [
      ['position', 3],
      ['c', 4],
      ['z', 1],
    ])
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * size), size));
    const points = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uPx: Life.px },
        vertexShader:
          'attribute vec4 c;attribute float z;varying vec4 v;uniform float uPx;void main(){v=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(z*uPx/-m.z,240.);}',
        fragmentShader:
          'varying vec4 v;void main(){float r=length(gl_PointCoord*2.-1.);float a=smoothstep(1.,0.,r);gl_FragColor=vec4(v.rgb,v.a*a*a*(3.-2.*a));}',
      }),
    );
    points.frustumCulled = false;
    points.renderOrder = 6;
    this.points = points;
    this.seedMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.011, 8, 6),
      airMaterial({
        transparent: false,
        depthWrite: true,
        vert: '\n#ifdef USE_INSTANCING\nw=modelMatrix*instanceMatrix*vec4(position,1.);\n#endif',
        frag: 'c=vec4(vec3(.11,.07,.045)*(uSunCol*.3+uSkyCol*.8),1.);',
      }),
      60,
    );
    const clod = new Geo(rng(6));
    clod.ball(0, 0, 0, 0.05, 0.04, 0.046, col('#fff'), { seg: 7, rough: 0.3, ao: 0.8 });
    this.clodMesh = new THREE.InstancedMesh(
      clod.done(),
      litMaterial({
        vertexColors: true,
        head: 'varying vec3 vT;',
        vert: 'vT=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvT=instanceColor;\n#endif',
        fhead: 'varying vec3 vT;',
        frag: 'alb=vT*(.7+.6*nz(vL.xy*6.).r);',
      }),
      90,
    );
    this.clodMesh.setColorAt(0, new THREE.Color());
    this.seedMesh.frustumCulled = this.clodMesh.frustumCulled = false;
    scene.add(points, this.seedMesh, this.clodMesh);
  }
  // r, gg, b: colour (g is gravity). z0 to z1: size in metres over its life.
  puff(o) {
    this.list[this.next++ % Effects.MAX] = {
      t: 0,
      life: 1,
      vx: 0,
      vy: 0,
      vz: 0,
      g: 0,
      drag: 1.5,
      z0: 0.05,
      z1: 0.05,
      a: 1,
      ...o,
    };
    this.live = true;
  }
  dust(x, y, z, n, c, spread = 0.5, a = 0.28) {
    const L = 1.5 * (1 - U.uNight.value * 0.85);
    for (let i = 0; i < n; i++)
      this.puff({
        x: x + rnd(spread),
        y: y + Math.random() * 0.1,
        z: z + rnd(spread),
        vx: rnd(0.6) + this.wind * 0.08,
        vy: 0.25 + Math.random() * 0.5,
        vz: rnd(0.6),
        life: 0.9 + Math.random() * 0.9,
        z0: 0.15,
        z1: 0.7 + Math.random() * 0.6,
        r: c.r * L,
        gg: c.g * L,
        b: c.b * L,
        a: a * (0.6 + Math.random() * 0.5),
      });
  }
  clear() {
    this.seeds.length = this.clods.length = this.list.length = 0;
    this.live = true;
  }
  // hopper: where clods fly to and from
  step(dt, hopper, world) {
    this.stepSeeds(dt, world);
    this.stepClods(dt, hopper);
    this.stepPuffs(dt);
  }
  stepSeeds(dt, world) {
    const { seeds, seedMesh: mesh, m4 } = this;
    for (let i = seeds.length - 1; i >= 0; i--) {
      const f = seeds[i];
      f.t += dt * 1.9;
      if (f.t < 1) continue;
      const c = EARTH.mix(world.rock[f.i] / 100, world.soil[f.i] / 100),
        L = 1.4 - U.uNight.value * 1.2;
      this.puff({
        x: f.b.x,
        y: f.b.y + 0.03,
        z: f.b.z,
        vy: 0.12,
        life: 0.8,
        z0: 0.05,
        z1: 0.2,
        r: c.r * L,
        gg: c.g * L,
        b: c.b * L,
        a: 0.16,
      });
      seeds.splice(i, 1);
    }
    mesh.count = Math.min(60, seeds.length);
    mesh.visible = mesh.count > 0;
    for (let i = 0; i < mesh.count; i++) {
      const { a, b, t } = seeds[i];
      if (t <= 0) m4.makeScale(0, 0, 0);
      else m4.makeTranslation(mix(a.x, b.x, t), mix(a.y, b.y, t) + Math.sin(t * Math.PI) * 0.6, mix(a.z, b.z, t));
      mesh.setMatrixAt(i, m4);
    }
    if (mesh.count) mesh.instanceMatrix.needsUpdate = true;
  }
  stepClods(dt, hopper) {
    const { clods, clodMesh: mesh, m4, v } = this;
    for (let i = clods.length - 1; i >= 0; i--) if ((clods[i].t += dt * 2.3) >= 1) clods.splice(i, 1);
    mesh.count = Math.min(90, clods.length);
    mesh.visible = mesh.count > 0;
    for (let i = 0; i < mesh.count; i++) {
      const { a, t, s, c } = clods[i],
        b = clods[i].b || hopper,
        z = s * (clods[i].b ? 0.25 + t * 0.75 : 1 - t * 0.85);
      if (t < 0) {
        m4.makeScale(0, 0, 0);
        mesh.setMatrixAt(i, m4);
        continue;
      }
      m4.makeRotationY(i + t * 5)
        .scale(v.set(z, z, z))
        .setPosition(mix(a.x, b.x, t), mix(a.y, b.y, t) + Math.sin(t * Math.PI) * 0.5, mix(a.z, b.z, t));
      mesh.setMatrixAt(i, m4);
      mesh.setColorAt(i, c);
    }
    if (mesh.count) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  }
  stepPuffs(dt) {
    if (!this.live) return;
    this.live = false;
    const { position, c, z } = this.geometry.attributes;
    for (let i = 0; i < Effects.MAX; i++) {
      const f = this.list[i];
      if (!f || f.t >= f.life) {
        z.array[i] = 0;
        continue;
      }
      this.live = true;
      f.t += dt;
      const t = Math.min(1, f.t / f.life),
        d = Math.exp(-dt * f.drag);
      f.vx *= d;
      f.vy = f.vy * d - f.g * dt;
      f.vz *= d;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      position.setXYZ(i, f.x, f.y, f.z);
      c.setXYZW(i, f.r, f.gg, f.b, f.a * Math.min(1, t * 8) * (1 - t));
      z.array[i] = mix(f.z0, f.z1, t);
    }
    this.points.visible = this.live;
    position.needsUpdate = c.needsUpdate = z.needsUpdate = true;
  }
}
