/* What moves in the air: dust, blown sand, rain, and storms passing in the distance. */
class Life {
  constructor(scene) {
    this.wind = 0; // m/s, where you stand
    this.scene = scene;
    this.here = 0; // how hard it is coming down here, 0-1
    this.wet = 0; // and as rain, rather than snow
    this.bow = 0;
    this.seen = new WeakSet();
    const r = rng(31);
    const dots = (n, box, uniforms, head, body, frag, more = {}) => {
      const g = new THREE.BufferGeometry(),
        a = new Float32Array(n * 4);
      for (let i = 0; i < n * 4; i++) a[i] = r();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('s', new THREE.BufferAttribute(a, 4));
      const m = new THREE.Points(
        g,
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: Object.assign({}, U, uniforms, { uPx: Life.px }),
          vertexShader: `attribute vec4 s;varying float vA;varying vec4 vS;uniform float uPx;${GLSL.replace(/vec3 air[\s\S]*$/, '')}${head}\nvec3 around(vec3 p,vec3 b){return uEye+mod(p-uEye+b*.5,b)-b*.5;}void main(){vS=s;vA=1.;float size=.02;vec3 w;${body}\nvec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(size*uPx/-mv.z,90.);}`,
          fragmentShader: `varying float vA;varying vec4 vS;${GLSL}\nvoid main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);vec4 c;${frag}\ngl_FragColor=c;}`,
          ...more,
        }),
      );
      m.frustumCulled = false;
      m.renderOrder = 4;
      scene.add(m);
      return m;
    };
    // Dust hanging in the light by day, thinning into pollen as the land greens
    this.motes = dots(
      420,
      0,
      {},
      '',
      'w=around(s.xyz*vec3(26.,9.,26.)+vec3(uTime*(.35+s.w*.5),sin(uTime*.4+s.w*20.)*.6,sin(uTime*.3+s.x*20.)*.7),vec3(26.,9.,26.));size=.012+.012*s.w;float d=distance(w,uEye);vA=smoothstep(.6,2.5,d)*smoothstep(13.,7.,d)*(1.-uNight*.9)*(1.-uStorm);',
      'c=vec4(uSunCol*.42+vec3(.1,.08,.02),smoothstep(1.,.0,r)*vA*(.1+.14*vS.w));',
    );
    // Snow: big soft flakes that take their time, and go sideways in a wind
    this.flakes = dots(
      2600,
      0,
      { uK: { value: 0 }, uGo: { value: new THREE.Vector3() } },
      'uniform float uK;uniform vec3 uGo;',
      'vec3 b=vec3(24.,13.,24.);w=around(s.xyz*b+uGo*(.8+.4*s.w)+vec3(sin(uTime*.7+s.w*30.)*.35,-uTime*(.9+s.w*.6),cos(uTime*.5+s.y*30.)*.35),b);size=.048+.065*s.w*s.w;float d=distance(w,uEye);vA=smoothstep(.8,2.6,d)*smoothstep(12.,8.,d)*step(fract(s.w*7.13),uK);',
      'c=vec4(uSkyCol*1.1+uSunCol*.42,smoothstep(1.,.2,r)*vA*.95);if(c.a<.01)discard;',
    );
    // Blown sand: long soft streaks at the speed of the wind where you stand
    const strip = (n, frag, vert, uniforms) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
      g.setIndex([0, 1, 2, 1, 3, 2]);
      const a = new Float32Array(n * 4);
      for (let i = 0; i < n * 4; i++) a[i] = r();
      g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4));
      const m = new THREE.Mesh(
        g,
        airMaterial({
          side: THREE.DoubleSide,
          uniforms,
          head: 'attribute vec4 s;varying float vA;vec3 around(vec3 p,vec3 b){return uEye+mod(p-uEye+b*.5,b)-b*.5;}uniform float uK;uniform vec3 uGo;',
          vert,
          fhead: 'varying float vA;',
          frag,
        }),
      );
      m.frustumCulled = false;
      m.renderOrder = 4;
      scene.add(m);
      return m;
    };
    this.dust = strip(
      240,
      'float e=(1.-pow(abs(vUv.y*2.-1.),1.5))*smoothstep(0.,.35,vUv.x)*smoothstep(1.,.6,vUv.x);c=vec4(uSunCol*.18+uSkyCol*.5+vec3(.12,.06,.0),e*vA);',
      'vec3 b=vec3(46.,5.,46.),p=around(s.xyz*b+uGo*(.7+.6*s.w),b);p.y=uEye.y-1.62+s.y*s.y*2.6;vec3 dir=normalize(vec3(1.,.02*sin(uTime+s.w*9.),.18)),sd=normalize(cross(dir,normalize(uEye-p)));w=vec4(p+dir*position.x*(.5+s.w*1.6)+sd*position.y*(.010+.05*s.z*s.z),1.);float d=distance(p,uEye);vA=uK*(.10+.22*s.w)*smoothstep(1.5,5.,d)*smoothstep(23.,14.,d);',
      { uK: { value: 0 }, uGo: { value: new THREE.Vector3() } },
    );
    this.rain = strip(
      1500,
      'c=vec4(uSkyCol*.9+uSunCol*.25,vA*(1.-abs(vUv.y*2.-1.))*smoothstep(0.,.5,vUv.x));',
      'vec3 b=vec3(26.,15.,26.),p=around(s.xyz*b+uGo+vec3(0.,-uTime*(12.+s.w*3.),0.),b);vec3 dir=normalize(vec3(.10,-1.,.02)),sd=normalize(cross(dir,normalize(uEye-p)));w=vec4(p+dir*position.x*.5+sd*position.y*.0045,1.);float d=distance(p,uEye);vA=uK*.42*smoothstep(.5,2.,d)*smoothstep(13.,7.,d)*step(s.w,uK+.15);',
      { uK: { value: 0 }, uGo: { value: new THREE.Vector3() } },
    );
    this.mood = Object.fromEntries(SPELLS.map((s) => [s.id, 0]));
    this.flash = 0;
    this.strike = 4;
    // A fork of lightning, 60 m tall, seen from the front
    {
      const p = [];
      const branch = (x, y, to, w) => {
        while (y > to) {
          const nx = x + (r() - 0.5) * 7,
            ny = Math.max(to, y - 3 - r() * 4);
          p.push(x - w, y, 0, x + w, y, 0, nx + w, ny, 0, x - w, y, 0, nx + w, ny, 0, nx - w, ny, 0);
          if (w > 0.2 && r() < 0.22) branch(nx, ny, ny - 10 - r() * 10, w * 0.45);
          x = nx;
          y = ny;
        }
      };
      branch(0, 62, -4, 0.32);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
      this.bolt = new THREE.Mesh(
        g,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(3, 3.2, 4),
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
        }),
      );
      this.bolt.frustumCulled = this.bolt.visible = false;
      this.bolt.renderOrder = 4;
      scene.add(this.bolt);
    }
    // Storms you can see coming: a slanting grey veil under a dark cloud base
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 40, 8, true),
      disc = new THREE.PlaneGeometry(2, 2).rotateX(Math.PI / 2);
    this.fx = Array.from({ length: 5 }, () => {
      const u = { uA: { value: 0 }, uC: { value: new THREE.Vector3() } },
        veil = new THREE.Mesh(
          cyl,
          airMaterial({
            side: THREE.DoubleSide,
            uniforms: u,
            vert: 'w.x-=(1.-uv.y)*6.;',
            fhead: 'uniform float uA;uniform vec3 uC;',
            frag: 'vec3 e=normalize(vec3(cameraPosition.x-vW.x,0.,cameraPosition.z-vW.z)),n=normalize(vec3(vW.x-uC.x,0.,vW.z-uC.z));float f=pow(abs(dot(e,n)),1.4);float s=nz(vec2(vUv.x*5.,vUv.y*.10+uTime*.17)).g*.6+nz(vec2(vUv.x*11.,vUv.y*.2+uTime*.24)).r*.4;c=vec4(uSkyCol*.55+uFogCol*.25,uA*f*(.12+.55*s)*smoothstep(0.,.10,vUv.y)*smoothstep(1.,.75,vUv.y));',
          }),
        ),
        cloud = new THREE.Mesh(
          disc,
          airMaterial({
            side: THREE.DoubleSide,
            uniforms: u,
            vert: '',
            fhead: 'uniform float uA;',
            frag: 'vec2 q=vUv*2.-1.;float r=length(q);float k=nz(vUv*.42+uTime*.003).r*.65+nz(vUv*1.3-uTime*.004).g*.35;float a=smoothstep(1.,.35,r+(k-.5)*.7);c=vec4(uSkyCol*(.30+.45*k)+uSunCol*.05,a*uA*.9);',
          }),
        );
      veil.visible = cloud.visible = false;
      veil.renderOrder = 3;
      cloud.renderOrder = 3;
      scene.add(veil, cloud);
      return { veil, cloud, u, age: 99 };
    });
  }
  /* A spell of weather eases in and out, and is seen for forty seconds even when time runs fast. mood: how strong each kind is now, 0..1 */
  weather(dt, eye, world, still) {
    const now = world.spell?.id;
    if (now && world.spell !== this.last) this.hold = { id: now, t: 40 };
    this.last = world.spell;
    if (this.hold && (this.hold.t -= dt) < 0) this.hold = null;
    const m = this.mood;
    for (const s of SPELLS) m[s.id] += clamp((s.id === now || s.id === this.hold?.id) - m[s.id], -dt * 0.22, dt * 0.22);
    // Lightning: one soft pulse at a time, well apart, and never when the device asks for less motion
    this.flash = Math.max(0, this.flash - dt * 2.6);
    this.bolt.visible = this.flash > 0.35;
    if (m.thunder > 0.5 && (this.strike -= dt) < 0) {
      this.strike = 5 + Math.random() * 8;
      const d = 70 + Math.random() * 150,
        a = Math.random() * 6.28;
      this.thunder = { t: d / 130, far: d };
      if (!still) {
        this.flash = 1;
        this.bolt.position.set(eye.x + Math.sin(a) * d, 0, eye.z + Math.cos(a) * d);
        this.bolt.rotation.y = a;
        this.bolt.scale.x = Math.random() < 0.5 ? 1 : -1;
      }
    }
    if (this.thunder && (this.thunder.t -= dt) < 0) {
      this.boom = this.thunder.far; // for the sound
      this.thunder = null;
    }
  }
  // A gale is over in a few steps of the planet's time, but you feel it for as long as you can see it. The extra wind, m/s
  gale(world) {
    return this.mood.gale * 8 * !world.air?.blow;
  }
  clear() {
    this.hold = this.last = this.thunder = null;
    this.flash = 0;
    for (const s of SPELLS) this.mood[s.id] = 0;
    this.mood.flurry = 0;
    this.here = this.wet = this.bow = 0;
    U.uDamp.value = 0;
    for (const f of this.fx) f.age = 99;
    for (const m of [this.dust, this.flakes, this.rain]) {
      m.material.uniforms.uK.value = 0;
      m.visible = false;
    }
  }
  catch(world) {
    for (const q of world.storms) {
      if (this.seen.has(q)) continue;
      this.seen.add(q);
      const f = this.fx.reduce((a, b) => (a.age > b.age ? a : b));
      if (f.age < 6) continue;
      Object.assign(f, { age: 0, x: toX(q.x), z: toZ(q.y), rad: q.rad * T });
    }
  }
  // above: looking down from the map, where clouds would only hide the land
  update(dt, eye, world, still, above) {
    this.weather(dt, eye, world, still);
    const m = this.mood,
      falling = world.snowfall;
    m.flurry += (falling - (m.flurry || 0)) * Math.min(1, dt * 0.35);
    let here = 0;
    for (const f of this.fx) {
      f.age += dt;
      const a = clamp(f.age / 3) * clamp((19 - f.age) / 6);
      f.veil.visible = f.cloud.visible = a > 0 && !above;
      if (!a) continue;
      f.x += dt * 1.1;
      const d = Math.hypot(eye.x - f.x, eye.z - f.z),
        ins = clamp((f.rad + 2 - d) / 9);
      here = Math.max(here, a * ins);
      f.u.uA.value = a * (1 - ins * 0.9);
      f.u.uC.value.set(f.x, 0, f.z);
      f.veil.scale.set(f.rad * 0.9, 50, f.rad * 0.9);
      f.veil.position.set(f.x, 23, f.z);
      f.cloud.scale.set(f.rad * 1.8, 1, f.rad * 1.8);
      f.cloud.position.set(f.x, 47, f.z);
    }
    // Soft rain falls everywhere, and under a thunderstorm it is never quite dry
    here = Math.max(here, m.soak * 0.42, m.thunder * 0.3);
    const was = this.here;
    this.here += (here - this.here) * Math.min(1, dt * 1.1);
    this.bow = clamp(this.bow + (this.here < was && this.here > 0.02 ? dt * 0.5 : -dt * 0.035));
    const tx = clamp(toTX(eye.x) | 0, 0, W - 1),
      ty = clamp(toTY(eye.z) | 0, 0, H - 1),
      v = (this.wind = world.wind[ty * W + tx] + this.gale(world)),
      // Where it is near freezing it snows instead, and a few flakes are always coming down
      chill = world.frosty ? 1 : world.bio.cold ? clamp((1.5 - world.today('temp', ty * W + tx)) / 3) : 0,
      bl = Math.max(clamp((v - 3) / 7), m.dust * 1.5) * (1 - this.here) * (still ? 0 : 1);
    this.wet = this.here * (1 - chill);
    U.uDamp.value = clamp(U.uDamp.value + (this.wet > 0.15 ? dt * 0.16 * this.wet : -dt * 0.022));
    const F = this.flakes.material.uniforms,
      fall = Math.max(chill * Math.max(0.1, this.here * 0.8), m.flurry * 0.75, m.blizzard * (0.35 + 0.65 * chill));
    F.uK.value += (fall - F.uK.value) * Math.min(1, dt);
    F.uGo.value.x += dt * (v * 0.45 + m.blizzard * 4);
    F.uGo.value.z += dt * v * 0.08;
    this.flakes.visible = F.uK.value > 0.01 && !above;
    const D = this.dust.material.uniforms;
    D.uK.value += (bl - D.uK.value) * Math.min(1, dt * 2);
    D.uGo.value.x += dt * v * 1.15;
    D.uGo.value.z += dt * v * 0.2;
    this.dust.visible = D.uK.value > 0.02 && !above;
    const R = this.rain.material.uniforms;
    R.uK.value = this.wet;
    R.uGo.value.x += dt * v * 0.22;
    this.rain.visible = this.wet > 0.02 && !above;
    this.motes.visible = !above;
    if (above) this.bolt.visible = false;
  }
}
Life.px = { value: 900 };
