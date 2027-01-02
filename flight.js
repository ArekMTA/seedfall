/* Arriving: the lander crosses space to a dead planet, comes down on its engine and unpacks the camp. Plays once for each new planet.
   On the title screen the ship drifts in space; Begin sends it down. `scene` is space, and the landing itself happens in the real world. */
class Flight {
  static LEG = [7.2, 8.6, 2.2, 6]; // seconds: across space, down to the ground, unpacking, and taking off
  constructor(home, sky, out, fx) {
    Object.assign(this, { home, sky, out, fx, stage: '', t: 0, drift: 0, power: 0 });
    this.veil = document.querySelector('#veil');
    this.a = new THREE.Vector3();
    this.b = new THREE.Vector3();
    this.b1 = new THREE.Vector3();
    this.b2 = new THREE.Vector3();
    this.way = null; // on a hop, the direction it goes in
    this.q = new THREE.Quaternion();
    this.turn = new THREE.Matrix3(); // how the planet is turned, for its shader
    this.spots = Object.keys(BIOMES).map(() => new THREE.Vector3(0, 0, 9)); // its four places, in the order of BIOMES, and how green each is
    this.grown = new THREE.Vector4();
    this.reach = new THREE.Vector4();
    this.spread = new THREE.Vector4();
    this.fifth = new THREE.Vector3(); // the coast: how far along it is, and how far its green and the plain green beyond go
    this.life = new THREE.Vector3();
    // The engine: a soft cone of light under the ship, seen in space and on the way down
    this.flame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.06, 1, 24, 1, true).translate(0, -0.5, 0),
      airMaterial({
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uK: { value: 0 } },
        vert: '',
        fhead: 'uniform float uK;',
        frag: 'float s=nz(vec2(vUv.x*2.,vUv.y*.5+uTime*2.2)).r;float y=vUv.y;c=vec4(mix(vec3(1.6,.55,.18),vec3(1.5,1.5,1.7),y*y),uK*y*(.35+.75*s));',
      }),
    );
    this.flame.position.y = 0.66;
    this.flame.renderOrder = 5;
    this.flame.visible = false;
    home.add(this.flame);
  }
  get on() {
    return !!this.stage;
  }
  // What the planet looks like by now: see planetOf
  paint({ shares, reach, spread, cloud, lush, blue }) {
    this.grown.fromArray(shares);
    this.fifth.set(shares[4] || 0, reach[4] || 0, spread[4] || 0);
    this.reach.fromArray(reach);
    this.spread.fromArray(spread);
    this.life.set(cloud, lush, blue);
  }
  // Space is only built if it is needed
  space() {
    if (this.scene) return;
    const scene = (this.scene = new THREE.Scene()),
      shader = (o) =>
        new THREE.ShaderMaterial({
          uniforms: Object.assign({}, U, o.uniforms),
          vertexShader:
            o.vert ||
            'varying vec3 vP,vN,vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader:
            'varying vec3 vP,vN,vW;' +
            GLSL +
            (o.head || '') +
            'void main(){vec4 c=vec4(0.,0.,0.,1.);' +
            o.frag +
            'gl_FragColor=c;}',
          ...o.more,
        }),
      ball = (r, mat, n = 64) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, n, n / 2), mat);
        scene.add(m);
        return m;
      };
    this.stars = ball(
      1700,
      shader({
        more: { side: THREE.BackSide, depthWrite: false },
        frag: `vec3 d=normalize(vP);vec3 g=floor(d*150.),f=fract(d*150.)-.5;float h=fract(sin(dot(g,vec3(127.1,311.7,74.7)))*43758.5);
float s=step(.9955,h)*smoothstep(.42,.0,length(f))*(.35+.65*fract(h*913.));float b=dot(d,normalize(vec3(.35,.8,.3)));float m=nz(d.xy*.33+d.z*.21).r,n=nz(d.zy*.8+d.x*.5).g;
float band=exp(-b*b*16.)*(m*.7+n*.4);c.rgb=vec3(.010,.013,.032)+vec3(.09,.08,.16)*band*band+vec3(.10,.05,.05)*band*n*n+mix(vec3(1.,.86,.7),vec3(.8,.9,1.),fract(h*77.))*s*1.5;`,
      }),
      48,
    );
    this.stars.renderOrder = -2;
    /* The planet: dunes, dark rock, shallow seas, thin rivers and ice at the poles, and not one cloud when you find it.
       uGrown is how far along each place is and uReach and uSpread how far its green goes (all green on the planet comes from there);
       uAlive is clouds, how lush it is, and air.
       They come from planetOf in planet.js. */
    this.planet = ball(
      420,
      shader({
        uniforms: {
          uM: { value: this.turn },
          uSpots: { value: this.spots },
          uGrown: { value: this.grown },
          uFifth: { value: this.fifth },
          uReach: { value: this.reach },
          uSpread: { value: this.spread },
          uAlive: { value: this.life },
        },
        head: `uniform mat3 uM;uniform vec3 uSpots[5],uAlive,uFifth;uniform vec4 uGrown,uReach,uSpread;
float n3(vec3 p,float s){vec3 a=abs(normalize(p));a*=a*a;a/=a.x+a.y+a.z;p*=s;return nz(p.yz).r*a.x+nz(p.xz+.37).r*a.y+nz(p.xy+.71).r*a.z;}
// Every place stands on dry land, whatever the noise says
float land(vec3 p){vec3 w=p+(n3(p,.0011)-.5)*150.,o=normalize(p);float h=n3(w,.0016)*.62+n3(w,.0052)*.26+n3(p,.017)*.12,
d=min(distance(o,uSpots[0]),min(distance(o,uSpots[2]),distance(o,uSpots[3]))+.02);
h=mix(h,max(h,.53+(h-.5)*.4),smoothstep(.30,.16,d));return mix(h,max(h,.505+(h-.5)*.4),smoothstep(.20,.08,distance(o,uSpots[1])));}
vec3 spin(vec3 p){float a=uTime*.004,s=sin(a),c=cos(a);return vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}
float sky(vec3 p){p=spin(p);vec3 w=p+(vec3(n3(p,.0021),n3(p+90.,.0021),n3(p-140.,.0021))-.5)*210.;return n3(w,.0044)*.58+n3(w,.0125)*.28+n3(p,.036)*.14;}
// How much of a place's green has got here. edge: 0 to 1, ragged
float patch4(float d,float reach,float edge){float r=max(reach,.001);return smoothstep(r,r*.55,d+(edge-.5)*(.05+reach*.55))*step(.001,reach);}`,
        frag: `vec3 V=normalize(cameraPosition-vW),N0=normalize(vN),N=N0,p=vP,o=normalize(p);float h=land(p),e=2.4;vec3 t=normalize(cross(vec3(0.,1.,0.),p)),u=normalize(cross(p,t));
float hx=land(p+t*e*2.),hy=land(p+u*e*2.),m=n3(p,.012),f=n3(p,.03);N=normalize(N-(uM*t*(hx-h)+uM*u*(hy-h))*5.5);
float S=.429+uAlive.z*.012,wet=smoothstep(S+.10,S+.005,h);
vec3 a=mix(vec3(.44,.19,.10),vec3(.74,.40,.21),smoothstep(.42,.58,h));a=mix(a,vec3(.86,.61,.38),smoothstep(.57,.70,h));a=mix(a,vec3(.27,.16,.15),smoothstep(.47,.36,n3(p,.0027))*.75);
// Canyons, and in the low ones rivers on their way to the sea
float k=abs(n3(p+h*60.,.0042)-.5),d1=distance(o,uSpots[1]);a*=mix(.62,1.,smoothstep(.0,.022,k));
a=mix(a,vec3(.86,.72,.55),smoothstep(S+.014,S+.002,h)*.6*(1.-uAlive.y));
float low=max(smoothstep(S+.085,S+.03,h),smoothstep(.26,.16,d1)),river=smoothstep(.0052,.0022,k)*low,bank=smoothstep(.05,.006,k)*low;
// Green spreads out from the places you have grown and from nowhere else. It gets along quickly where there is water, slowly over dry or cold land
float damp=max(wet,bank),cold=smoothstep(.62,.95,abs(o.y)),slow=max(.5,1.12-damp*.34+cold*.3+(n3(p,.0068)-.5)*1.1+(m-.5)*.3);
vec4 off=vec4(distance(o,uSpots[0]),d1,distance(o,uSpots[2]),distance(o,uSpots[3]))*slow,came=smoothstep(uSpread+.001,uSpread*.8,off)*step(.001,uSpread);
float d4=distance(o,uSpots[4]),g0=max(max(max(came.x,came.y),max(came.z,came.w)),smoothstep(uFifth.z+.001,uFifth.z*.8,d4*slow)*step(.001,uFifth.z));
vec3 green=mix(mix(vec3(.030,.105,.035),vec3(.13,.22,.07),f),vec3(.30,.29,.11),smoothstep(.52,.66,h)*.6);a=mix(a,green,g0*.93);
// The places themselves
float v=distance(o,uSpots[0]),z=distance(o,uSpots[2])+(m-.5)*.035,y=distance(o,uSpots[3])+(m-.5)*.09;
a=mix(a,mix(vec3(.27,.22,.06),vec3(.47,.37,.11),f),patch4(v,uReach.x,m)*.92);
a=mix(a,mix(vec3(.055,.15,.04),vec3(.17,.27,.07),f),patch4(d1,uReach.y,m)*.93);
a=mix(a,mix(vec3(.02,.10,.045),vec3(.07,.20,.075),f),patch4(d4,uFifth.y,m)*.94);
a=mix(a,vec3(.040,.030,.036),smoothstep(.34,.17,z)*.93*(1.-g0*.6*uGrown.z));a+=vec3(.26,.15,.09)*smoothstep(.024,.0,abs(z-.15))*(1.-.6*uGrown.z);
a=mix(a,mix(vec3(.015,.085,.035),vec3(.055,.17,.05),f),patch4(z,uReach.z,m)*.95);
{float pk=1.-abs(n3(p,.011)-.5)*3.2,mt=smoothstep(.34,.14,y);a=mix(a,mix(vec3(.25,.26,.29),vec3(.90,.93,.97),smoothstep(.15,.55,pk+(.24-y)*1.6)),mt*.96*(1.-.45*g0*uGrown.w));
a=mix(a,mix(vec3(.07,.13,.06),vec3(.20,.25,.10),f),patch4(y,uReach.w,m)*.9*smoothstep(.75,.35,pk*.8));N=normalize(N+(uM*t*(n3(p+t*e*2.,.011)-n3(p,.011))+uM*u*(n3(p+u*e*2.,.011)-n3(p,.011)))*9.*mt);}
// Water: pale over the shallows, darker where it is deep
float sea=smoothstep(S+.0025,S-.0025,h),deep=clamp((S-h)*13.,0.,1.);river*=1.-sea;
vec3 blue=mix(mix(vec3(.24,.33,.43),vec3(.10,.42,.44),uAlive.z),mix(vec3(.035,.095,.18),vec3(.012,.085,.20),uAlive.z),sqrt(deep));
a=mix(a,mix(vec3(.13,.23,.34),vec3(.05,.22,.28),uAlive.z),river*.9);a=mix(a,blue,sea);N=normalize(mix(N,N0,sea));
// Ice, on land and on the sea
float ice=smoothstep(.0,.035,abs(o.y)+(h-.5)*.42+(m-.5)*.10-.815-uAlive.z*.05);a=mix(a,mix(vec3(.80,.87,.92),vec3(.95,.96,.97),smoothstep(.3,.6,f)),ice*.97);
a=mix(a,vec3(.86,.84,.82),smoothstep(.13,.0,z)*smoothstep(.46,.62,n3(spin(p),.016))*.6);
// Clouds gather over the living places first. Their shadow lies a little to one side
vec4 near=smoothstep(uReach+.16,uReach*.4,vec4(9.,d1,z,y))*uGrown;
float much=uAlive.x+.24*max(near.y,max(near.z,near.w))*(1.-uAlive.x),top=.655-.235*much,
cl=much>.01?smoothstep(top,top+.13,sky(p))*smoothstep(.01,.12,much):0.,sh=much>.01?smoothstep(top,top+.13,sky(p+(uSunDir*uM)*11.))*smoothstep(.01,.12,much):0.;
float d=dot(N,uSunDir),g=dot(N0,uSunDir),day=smoothstep(-.14,.12,g),lit=smoothstep(-.06,.9,d)*day;
vec3 sun=vec3(1.5,1.32,1.12)*1.25,dim=vec3(.016,.018,.035);c.rgb=a*(sun*lit*(1.-.55*sh)+dim);
c.rgb+=sun*pow(max(dot(reflect(-uSunDir,N),V),0.),38.)*max(sea,river*.5)*(1.-ice)*(1.-cl)*.30*day;
c.rgb=mix(c.rgb,vec3(.94,.94,.95)*(sun*smoothstep(-.1,.85,g)*day*(.72+.28*smoothstep(top,top+.3,sky(p)))+dim*1.6),cl*.9);
float fr=pow(1.-max(dot(N0,V),0.),3.);c.rgb=mix(c.rgb,mix(vec3(1.,.62,.36),vec3(.42,.66,1.),uAlive.z*.85)*smoothstep(-.2,.6,g)*1.15,clamp(fr*.85+.05,0.,1.)*smoothstep(-.2,.3,g));`,
      }),
      128,
    );
    this.air = ball(
      439,
      shader({
        more: { side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending },
        uniforms: { uAlive: { value: this.life } },
        head: 'uniform vec3 uAlive;',
        frag: `vec3 V=normalize(cameraPosition-vW);float f=pow(clamp(dot(-normalize(vN),-V)*-1.,0.,1.)*3.1,2.2);c=vec4(mix(vec3(1.,.55,.32),vec3(.30,.55,1.),uAlive.z*.9)*smoothstep(-.35,.5,dot(normalize(vN),uSunDir))*min(f,1.)*.6,1.);`,
      }),
      96,
    );
    // The ringed neighbour you will see in the sky
    this.neighbour = new THREE.Group();
    const giant = new THREE.Mesh(
        new THREE.SphereGeometry(62, 48, 32),
        shader({
          frag: 'float y=vP.y/62.+nz(vP.xy*.004).r*.06;vec3 a=mix(vec3(.80,.52,.42),vec3(.98,.84,.66),smoothstep(.3,.7,nz(vec2(.1,y*.5)).r));c.rgb=a*(smoothstep(-.1,.9,dot(normalize(vN),uSunDir))*.9+.01);',
        }),
      ),
      ring = new THREE.Mesh(
        new THREE.RingGeometry(84, 146, 96),
        shader({
          more: { side: THREE.DoubleSide, transparent: true, depthWrite: false },
          frag: 'float r=(length(vP.xy)-84.)/62.;c=vec4(vec3(.95,.80,.66)*.6,(.25+.6*nz(vec2(r*.5,.2)).g)*smoothstep(0.,.06,r)*smoothstep(1.,.9,r)*smoothstep(.02,.05,abs(r-.62)));',
        }),
      );
    ring.rotation.x = 1.25;
    this.neighbour.add(giant, ring);
    this.neighbour.rotation.z = 0.4;
    this.neighbour.position.set(-900, 330, -1100);
    scene.add(this.neighbour);
  }
  // Out among the stars, waiting for Begin
  wait() {
    this.space();
    this.stage = 'space';
    this.leaving = false;
    this.t = 0;
    this.veil.style.opacity = 0;
    this.scene.add(this.home, this.sky.sun, this.sky.sun.target);
    this.home.camp.visible = this.home.flag.visible = false;
  }
  go() {
    this.leaving = true;
    this.t = 0;
  }
  /* To another place on the same planet, below the clouds all the way. way: the direction it lies in, as [x, z] of length 1.
     hazes: the colour of the air here and there. `there` is called once the haze has closed, and changes the land. */
  hop(there, way, hazes) {
    this.stage = 'up';
    this.t = 0;
    this.there = there;
    this.way = way;
    this.side = Math.atan2(-way[0], -way[1]) + 0.5; // you watch from behind, a little to one side
    this.hazes = hazes;
    this.floor = this.home.position.y;
    this.haze(hazes[0]);
  }
  haze(c) {
    this.veil.style.background = c;
  }
  // The camera beside the ship: from standing on the ground (k 0) to flying along behind it (k 1)
  follow(cam, ground, k, stand, look) {
    const { home, way, a, b } = this,
      [u, v] = way,
      p = home.position;
    a.set(p.x - u * 12 - v * 4, p.y + 4.6, p.z - v * 12 + u * 4);
    b.set(p.x + u * 9, p.y - 4.2, p.z + v * 9);
    cam.position.copy(stand).lerp(a, k);
    cam.position.y = Math.max(cam.position.y, ground.at(cam.position.x, cam.position.z) + 1.3);
    look.lerp(b, k).y += Math.sin(k * Math.PI) * 1.8; // so the ship stays in the picture halfway
    cam.lookAt(look);
  }
  // It leans into the way it is going
  lean(k) {
    const { home, way } = this;
    home.quaternion.premultiply(this.q.setFromAxisAngle(this.a.set(way[1], 0, -way[0]), k));
  }
  // Shreds of cloud going by
  shreds(dt, k) {
    if (Math.random() > dt * 26 * k) return;
    const { x, y, z } = this.home.position,
      [u, v] = this.way,
      on = 14 + Math.random() * 16,
      off = (Math.random() - 0.5) * 30,
      { r, g, b } = U.uSkyCol.value;
    this.fx.puff({
      x: x + u * on - v * off,
      y: y - 5 + Math.random() * 9,
      z: z + v * on + u * off,
      vx: -u * 9,
      vz: -v * 9,
      drag: 0,
      life: 1.6 + Math.random(),
      z0: 3,
      z1: 7,
      r: 0.55 + r * 0.5,
      gg: 0.55 + g * 0.5,
      b: 0.55 + b * 0.5,
      a: 0.1,
    });
  }
  // The land changes, wherever the flight has got to
  swap() {
    const f = this.there;
    this.there = null;
    f?.();
  }
  // One frame of taking off
  rise(dt, cam, ground, tall) {
    const { home, fx, way } = this;
    this.drift += dt;
    this.t += dt;
    const D = this.drift,
      p = clamp((this.t - 1.1) / (Flight.LEG[3] - 1.1)),
      h = 54 * p ** 2.1,
      out = 105 * p ** 3,
      sway = Math.min(1, h / 20),
      fold = clamp(this.t / 0.8);
    home.camp.visible = home.flag.visible = fold < 1;
    home.camp.scale.setScalar(Math.max(0.01, 1 - fold ** 2));
    home.position.set(
      way[0] * out + Math.sin(D * 0.9) * 0.4 * sway,
      this.floor + h,
      way[1] * out + Math.cos(D * 0.7) * 0.3 * sway,
    );
    home.rotation.set(Math.sin(D * 0.8) * 0.035 * sway, 0, Math.cos(D * 0.9) * 0.04 * sway);
    this.lean(0.46 * smooth(0.2, 0.75, p));
    this.burn(smooth(0.5, 1.6, this.t) * 0.95);
    if (this.t > 0.7 && h < 8 && Math.random() < dt * 34) this.blast(ground, fx, h);
    this.shreds(dt, smooth(0.45, 0.8, p));
    const w = this.side + 0.3 - p * 0.3,
      r = tall ? 15 : 11,
      x = Math.sin(w) * r,
      z = Math.cos(w) * r;
    this.follow(
      cam,
      ground,
      smooth(0.12, 0.7, p),
      this.b1.set(x, Math.max(ground.at(x, z) + 1.3, this.floor + 1.5), z),
      this.b2.set(home.position.x * 0.5, home.position.y + 1.7, home.position.z * 0.5),
    );
    this.veil.style.opacity = smooth(0.76, 0.97, p);
    if (p < 1) return;
    // Inside the haze the land changes, and it comes out over the other place
    this.haze(this.hazes[1]);
    this.swap();
    this.stage = 'down';
    this.t = 0;
    home.camp.visible = home.flag.visible = false;
    this.floor = home.position.y;
  }
  // The ship and the sun come back from space to their places on the planet
  bringHome() {
    const { home, out, sky } = this;
    out.add(home);
    out.parent.add(sky.sun, sky.sun.target);
    home.rotation.set(0, 0, 0);
    home.position.set(0, 0, 0);
    home.place();
  }
  // Back to an ordinary planet, camp and all. Also how it is skipped.
  end() {
    if (!this.on) return;
    const { home } = this;
    this.bringHome();
    home.camp.visible = home.flag.visible = true;
    home.camp.scale.setScalar(1);
    this.flame.visible = false;
    this.veil.style.opacity = 0;
    this.stage = '';
    this.power = 0;
    this.swap();
    this.way = null;
    this.haze('');
  }
  blast(ground, fx, h) {
    const a = Math.random() * 6.28,
      x = Math.cos(a) * 1.4,
      z = Math.sin(a) * 1.4,
      v = 2.6 * (1 - h / 11),
      ash = U.uAsh.value;
    fx.puff({
      x,
      y: ground.at(x, z) + 0.15,
      z,
      vx: Math.cos(a) * v,
      vz: Math.sin(a) * v,
      vy: 0.25,
      drag: 0.9,
      life: 1.8 + Math.random(),
      z0: 0.4,
      z1: 2,
      r: mix(1.05, 0.75, ash),
      gg: mix(0.74, 0.74, ash),
      b: mix(0.5, 0.74, ash),
      a: 0.2,
    });
  }
  burn(k) {
    this.power = k;
    this.flame.visible = k > 0.02;
    this.flame.material.uniforms.uK.value = Math.min(1, k * 1.2);
    this.flame.scale.set(0.8 + k * 0.4, (0.9 + k * 2.6) * (1 + 0.05 * Math.sin(this.drift * 41)), 0.8 + k * 0.4);
  }
  // One frame of space
  cross(dt, cam, tall) {
    const { home, a, b, q } = this;
    this.drift += dt;
    if (this.leaving) this.t += dt;
    const D = this.drift,
      p = clamp(this.t / Flight.LEG[0]),
      near = p * p * (1.6 - 0.6 * p),
      over = smooth(0.52, 0.86, p), // turning its feet to the ground
      sun = U.uSunDir.value.set(0.72, 0.42, 0.55).normalize();
    // Light out here: hard sun, dark sky, a warm glow from the planet
    U.uSunCol.value.setRGB(2.9, 2.6, 2.3);
    U.uSkyCol.value.setRGB(0.1, 0.12, 0.2);
    U.uBounce.value.setRGB(0.32, 0.17, 0.1).multiplyScalar(0.6 + near);
    U.uZenith.value.setRGB(0.02, 0.03, 0.08);
    U.uHorizon.value.setRGB(0.3, 0.17, 0.12);
    U.uFogSun.value.setRGB(0.2, 0.15, 0.1);
    U.uFogK.value = U.uCloudy.value = U.uStorm.value = 0;
    U.uNight.value = 0.45;
    U.uLampA.value.set(0, -99, 0, 0);
    U.uLampB.value.set(0, -99, 0, 0);
    const s = this.sky.sun;
    s.target.position.set(0, 0, 0);
    s.position.copy(sun).multiplyScalar(60);
    s.target.updateMatrixWorld();
    // The ship stays by the middle of space, and the planet comes to it
    const to = a.set(tall ? -0.3 : -0.06, tall ? 0.24 : 0.06, -1).normalize(),
      far = mix(1250, 505, near);
    this.planet.position.copy(to).multiplyScalar(far);
    this.air.position.copy(this.planet.position);
    this.planet.scale.setScalar(1);
    this.air.scale.setScalar(1);
    this.neighbour.visible = true;
    this.planet.rotation.set(0.25, 1.1 + D * 0.006, 0.12);
    this.planet.updateMatrixWorld();
    this.turn.setFromMatrix4(this.planet.matrixWorld);
    b.copy(to).multiplyScalar(Math.cos(over * Math.PI));
    b.x += 0.5 * (1 - over);
    b.y += 0.55 * (1 - over) + Math.sin(over * Math.PI) * 1.2;
    home.quaternion.setFromUnitVectors(Flight.UP, b.normalize());
    home.quaternion.multiply(q.setFromAxisAngle(Flight.UP, 0.6 + D * 0.09));
    home.position.set(0, Math.sin(D * 0.7) * 0.12, 0).addScaledVector(to, near * 7);
    this.burn(this.leaving ? 0.35 + 0.5 * smooth(0, 0.2, p) * (1 - over) + over * 0.4 : 0.22);
    // The camera hangs behind it and swings slowly round
    const w = 0.42 + Math.sin(D * 0.08) * 0.07 - near * 0.36,
      r = (tall ? 15 : 10.5) - near * 2.5;
    cam.position.set(Math.sin(w) * r, 1.6 + Math.sin(D * 0.11) * 0.4 + p * 1.6, Math.cos(w) * r);
    b.copy(home.position).multiplyScalar(0.8);
    // On the title the ship keeps clear of the words
    const aside = 1 - smooth(0, 0.35, p);
    b.x -= (tall ? 0 : 2.9) * aside;
    b.y += (tall ? -3.6 : 0.4) * aside + 1.2;
    cam.lookAt(b);
    cam.updateMatrixWorld();
    this.stars.position.copy(cam.position);
    this.veil.style.opacity = smooth(0.84, 0.99, p);
    if (p < 1) return;
    // Into the air
    this.stage = 'down';
    this.t = 0;
    this.bringHome();
    this.floor = home.position.y;
  }
  // One frame of the landing, in the real world. After a hop it comes in from the side, over the rim. True when it is over.
  fall(dt, cam, ground, tall) {
    const { home, fx, way } = this,
      [, down, unpack] = Flight.LEG;
    this.drift += dt;
    this.t += dt;
    const D = this.drift,
      p = clamp(this.t / down),
      h = 58 * (1 - p) ** 2.3,
      sway = Math.min(1, h / 20),
      after = this.t - down,
      far = way ? -78 * (1 - p) ** 2.6 : 0;
    home.position.set(
      Math.sin(D * 0.9) * 0.5 * sway + (way ? way[0] * far : 0),
      this.floor + h - (after > 0 ? Math.sin(clamp(after / 0.5) * Math.PI) * 0.09 : 0),
      Math.cos(D * 0.7) * 0.4 * sway + (way ? way[1] * far : 0),
    );
    home.rotation.set(Math.sin(D * 0.8) * 0.035 * sway, 0, Math.cos(D * 0.9) * 0.04 * sway);
    if (way) this.lean(0.4 * (1 - smooth(0.1, 0.36, p)) - 0.2 * smooth(0.25, 0.5, p) * (1 - smooth(0.6, 0.85, p)));
    this.burn(after > 0 ? Math.max(0, 0.5 - after * 1.6) : 0.55 + 0.35 * smooth(0.5, 0.9, p));
    // Dust runs outwards along the ground as it comes close
    if (h < 9 && after < 0.25 && Math.random() < dt * 34) this.blast(ground, fx, h);
    // The camp unfolds out of the ship
    const u = clamp((after - 0.8) / 1.1);
    home.camp.visible = home.flag.visible = u > 0;
    home.camp.scale.setScalar(Math.max(0.01, 1 - (1 - u) ** 3 * Math.cos(u * 5)));
    const w = way ? this.side : 0.62 + p * 0.3,
      r = (tall ? 19 : 15) - p * (tall ? 5 : 4.5),
      x = Math.sin(w) * r,
      z = Math.cos(w) * r;
    this.b1.set(x, Math.max(ground.at(x, z) + 1.3, this.floor + 1.5), z);
    this.b2.set(home.position.x * 0.5, home.position.y + mix(0.6, 1.9, p), home.position.z * 0.5);
    if (way) {
      this.shreds(dt, 1 - smooth(0.15, 0.35, p));
      this.follow(cam, ground, 1 - smooth(0.3, 0.82, p), this.b1, this.b2);
    } else {
      cam.position.copy(this.b1);
      cam.lookAt(this.b2);
    }
    this.veil.style.opacity = 1 - (way ? smooth(0.5, 1.9, this.t) : smooth(0, 1.5, this.t));
    return after > unpack;
  }
}
Flight.UP = new THREE.Vector3(0, 1, 0);
