/* The sun's day, and everything above the ground: sky, clouds, a ringed planet, stars, far mesas. */
const DAY = [
  // hour, zenith, horizon, sunlight, strength, sky light, bounce light, haze, haze near the sun
  [0, '#0c1a3a', '#2a4468', '#93b2ea', 0.72, '#38558a', '#20304a', '#22304f', '#4a5f8c'],
  [4.6, '#152149', '#54527a', '#86a8e6', 0.3, '#3a4c80', '#2a2c48', '#3c4468', '#7a6a86'],
  [5.7, '#3d558f', '#f0a58c', '#ff8a5a', 0.55, '#7583b4', '#6b4c58', '#c08d8c', '#ffb084'],
  [7, '#5a93c6', '#ffd0a4', '#ffb27a', 2.5, '#8fa9cf', '#9a7363', '#e9bfa2', '#ffd2a0'],
  [10, '#3f8fcc', '#f3e0c4', '#ffe4ba', 3.0, '#93b7da', '#b48c6c', '#e6d3bd', '#fff0d0'],
  [14, '#3b8bcb', '#efe2ca', '#ffe8c2', 3.05, '#95bbdc', '#b8906e', '#e4d6c2', '#fff0d2'],
  [17, '#4c8dc0', '#ffd9a2', '#ffbd74', 3.5, '#93aed0', '#b5805c', '#efc79c', '#ffdf9e'],
  [18.4, '#5a78b0', '#ffb079', '#ff9c5c', 2.6, '#a3a9d2', '#b27a66', '#e8a583', '#ffc07a'],
  [19.3, '#39467f', '#e58279', '#ff855c', 0.75, '#8489c0', '#86607a', '#a87482', '#ff9c78'],
  [20.4, '#1a2752', '#6a5a86', '#86a8e6', 0.28, '#42528a', '#2f2f50', '#4b4c75', '#8a7494'],
  [24, '#0c1a3a', '#2a4468', '#93b2ea', 0.72, '#38558a', '#20304a', '#22304f', '#4a5f8c'],
].map((r) => [r[0], col(r[1]), col(r[2]), col(r[3]), r[4], col(r[5]), col(r[6]), col(r[7]), col(r[8])]);

class Sky {
  constructor(scene) {
    this.hour = 16.4;
    this.life = 0;
    this.brew = 0; // 0 a sky that never held a cloud, 1 a planet with weather
    this.tmp = Array.from({ length: 8 }, () => new THREE.Color());
    this.tip = new THREE.Vector3();
    this.sun = new THREE.DirectionalLight('#fff', 1);
    const s = this.sun.shadow;
    s.camera.near = 1;
    s.camera.far = 260;
    s.bias = -0.0007;
    s.normalBias = 0.05;
    s.radius = 3;
    scene.add(this.sun, this.sun.target);
    this.uni = {
      uMoon: { value: new THREE.Vector3(0.55, 0.62, -0.55).normalize() },
      uCover: { value: 0.4 },
      uPlanet: { value: new THREE.Vector3(-0.62, 0.36, -0.7).normalize() },
      uAurora: { value: 0 },
      uTail: { value: new THREE.Vector4(0, 1, 0, 0) }, // a shooting star: where its tail ends and how bright it is, and where it is now
      uHead: { value: new THREE.Vector3(0, 1, 0) },
      uBow: { value: 0 },
    };
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(1500, 48, 32),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: Object.assign({}, U, this.uni),
        vertexShader:
          'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
        fragmentShader: `varying vec3 vD;uniform vec3 uMoon,uPlanet;uniform float uCover,uAurora,uBow;uniform vec4 uTail;uniform vec3 uHead;\n${GLSL}
float cloudAt(vec2 p){vec4 a=nz(p*.045+uDrift*.00055),b=nz(p*.13-uDrift*.0004+a.g*.05),c=nz(p*.41+a.r*.06);return a.r*.62+b.g*.28+c.r*.13;}
// Distant mesas: flat tops and broken shoulders, drawn as soft layers of haze
float mesa(float u,float s,float k){float a=textureLod(uNoise,vec2(u*k,s*.37),0.).r,b=textureLod(uNoise,vec2(u*k*4.,s*.7),0.).g,c=textureLod(uNoise,vec2(u*k*14.,s),0.).r;float top=smoothstep(.53,.575,a)*.55+smoothstep(.66,.69,a)*.42;return top*(.86+b*.2)+b*.24+c*.03;}
// Mountains: sharp ridges, one behind another, where it is cold
float peak(float u,float s,float k){float a=textureLod(uNoise,vec2(u*k*.9,s*.37),0.).r,b=textureLod(uNoise,vec2(u*k*3.1,s*.7),0.).g,c=textureLod(uNoise,vec2(u*k*11.,s),0.).r;return smoothstep(.34,.72,a)*(1.-abs(b-.5)*2.4)+(1.-abs(c-.5)*2.)*.11+.16;}
void main(){
  vec3 d=normalize(vD);float up=d.y,sd=dot(d,uSunDir);vec3 c=skyTone(vec3(d.x,max(up,0.),d.z));
  float day=1.-uNight;
  // Stars, a band of faint dust
  if(uNight>.02&&up>0.){vec2 q=d.xz/(1.+up);vec4 s=nz(q*2.6),s2=nz(q*5.3+.3);float tw=.75+.25*sin(uTime*2.+s2.r*60.);float st=smoothstep(.985,1.,texture2D(uNoise,q*1.9,-4.).a)*smoothstep(.35,.8,s2.g+s.r*.4);
    float band=smoothstep(.5,0.,abs(dot(d,normalize(vec3(.5,.35,-.6)))));c+=vec3(.85,.92,1.)*st*tw*uNight*smoothstep(0.,.25,up)*2.2+vec3(.20,.21,.36)*band*(s.r*.7+.1)*uNight*smoothstep(.05,.5,up)*.55;
    float az=atan(d.x,d.z);float cur=nz(vec2(az*.5+uTime*.004,uTime*.006)).r;float ray=nz(vec2(az*4.+cur*.8,uTime*.01)).g;float arc=smoothstep(.0,.1,up-.16-cur*.2)*smoothstep(.62,.2,up-cur*.25);c+=mix(vec3(.12,.75,.5),vec3(.45,.25,.8),smoothstep(.2,.6,up))*arc*ray*ray*min(uAurora,1.)*uNight*.75;
    // On a great night: folded curtains, sharp at the foot and streaming upwards, green into violet and rose
    float big=smoothstep(.9,2.4,uAurora);if(big>.01&&up>.02){vec3 sum=vec3(0.);for(int i=0;i<3;i++){float k=float(i);vec2 p=d.xz/(up+.28)*(.55+.22*k);
      float fold=nz(p*.22+vec2(uTime*.0032,k*.37)).r+.45*nz(p*.55+vec2(-uTime*.0045,k*.61)).g;float e=fold*3.1-1.9-k*.28+p.y*.16;
      float body=smoothstep(-.10,.10,e)*exp(-max(e,0.)*(4.2-k*.6));float str=.35+.65*smoothstep(.25,.8,nz(vec2(az*7.+fold*.5+k,uTime*.012+k*.3)).b);
      float ht=clamp(e*1.7+up*.35,0.,1.);sum+=mix(mix(vec3(.10,.95,.52),vec3(.16,.62,.85),smoothstep(.1,.45,ht)),vec3(.78,.28,.80),smoothstep(.35,.95,ht))*body*str*(1.-.22*k);}
    c+=sum*big*uNight*smoothstep(.03,.22,up)*(.55+.18*uAurora)*.8;}}
  // A shooting star
  if(uTail.w>.0){vec3 l=uHead-uTail.xyz;float t=clamp(dot(d-uTail.xyz,l)/max(dot(l,l),1e-6),0.,1.),r=length(d-uTail.xyz-l*t);c+=mix(vec3(.45,.7,1.),vec3(1.,.96,.85),t)*(t*t*exp(-r*r*5.e5)*2.6+t*t*t*t*exp(-r*r*4.e4)*.35)*uTail.w*uNight;}
  // The ringed planet
  {vec3 z=uPlanet,x=normalize(cross(vec3(.28,1.,.1),z)),y=cross(z,x);vec2 q=vec2(dot(d,x),dot(d,y))/max(dot(d,z),.001)/.17;float r=length(q);
   if(dot(d,z)>.7&&r<3.){vec3 L=normalize(vec3(dot(uSunDir,x),dot(uSunDir,y),dot(uSunDir,z)*-1.)+vec3(0.,0.,.35));float disc=smoothstep(1.,.985,r);vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));float lit=smoothstep(-.12,.75,dot(n,L));
     float bn=q.y*1.6+q.x*.25+nz(q*.12).r*.35;vec3 pc=mix(vec3(.93,.66,.52),vec3(.98,.86,.70),smoothstep(.2,.8,nz(vec2(.1,bn*.55)).r));pc=mix(pc,vec3(.75,.48,.50),smoothstep(.55,.7,nz(vec2(.6,bn*.9)).g)*.5);
     vec2 e=mat2(.94,.34,-.34,.94)*q;float rr=length(e*vec2(1.,4.6));float ring=smoothstep(1.32,1.36,rr)*smoothstep(2.35,2.25,rr)*(.45+.55*nz(vec2(rr*.35,.2)).g)*(1.-smoothstep(.02,.0,abs(rr-1.86))*.8);float front=step(0.,-e.y);
     float vis=mix(.52,.95,uNight)*smoothstep(.0,.14,up);vec3 hazeC=c;vec3 pl=hazeC*mix(.93,.5,uNight)+pc*lit*mix(.36,.75,uNight);c=mix(c,pl,disc*vis);
     float rl=ring*(1.-disc*(1.-front))*vis;c+=vec3(1.,.86,.72)*rl*mix(.20,.38,uNight);}}
  // Small moon
  {float m=dot(d,uMoon);float md=smoothstep(.99965,.9997,m);c=mix(c,vec3(1.,.97,.9)*mix(.9,1.8,uNight),md*mix(.45,1.,uNight));c+=vec3(.5,.6,.9)*pow(max(m,0.),420.)*uNight*.35;}
  // Sun
  c+=uSunCol*(smoothstep(.99935,.9997,sd)*7.+pow(max(sd,0.),900.)*.9+pow(max(sd,0.),90.)*.12)*day*smoothstep(-.06,.02,up);
  // Clouds, lit from the sun's side, silver at the rim
  if(up>.015){vec2 p=d.xz/(up+.11);float k=cloudAt(p),cv=mix(.70,.47,uCover);float den=smoothstep(cv,cv+.17,k);if(den>.002){float k2=cloudAt(p+uSunDir.xz*.55/(abs(uSunDir.y)+.35));float li=clamp(.62+(k-k2)*4.2,0.,1.);float thick=smoothstep(cv+.05,cv+.34,k);
     vec3 lightC=mix(uSkyCol*1.15,uSunCol*.36+uSkyCol*.55,li)*mix(1.,.72,thick*(1.-li));lightC+=uSunCol*pow(max(sd,0.),10.)*(1.-thick)*.55*day;lightC=mix(lightC,uSkyCol*.55,uStorm*.6);c=mix(c,lightC,den*smoothstep(.015,.17,up)*.94);}}
  // A rainbow, opposite the sun, as rain moves off
  if(uBow>.01){float a=acos(clamp(dot(d,-uSunDir),-1.,1.))*57.3;float t=(a-39.5)/3.2;vec3 rb=clamp(vec3(1.2-abs(t-.95)*2.6,1.1-abs(t-.55)*2.6,1.1-abs(t-.12)*2.4),0.,1.);c+=rb*uBow*day*.30*smoothstep(0.,.08,up)*step(-.4,t)*step(t,1.5);c*=1.+.06*uBow*step(a,39.);}
  // Mesas on the horizon
  {float az=atan(d.x,d.z)/6.28318;vec3 hz=mix(uFogCol,uFogSun,(pow(max(sd,0.),3.)*.35+pow(max(sd,0.),18.)*.35)*(1.-uNight*.7));for(int i=0;i<3;i++){float f=float(i);float h=uCold>.5?peak(az+f*.31,3.7+f*2.3,2.+f)*(.085+f*.05)+.01:mesa(az+f*.31,3.7+f*2.3,2.+f)*(.088-f*.022)*(1.-.86*uSea*smoothstep(-.35,.25,d.x))+.008;float e=smoothstep(h+.0018,h-.0018,up);
     float layer=textureLod(uNoise,vec2(az*6.,up*9.+f),0.).r;vec3 rock=mix(mix(vec3(.56,.30,.27),vec3(.24,.24,.27),uAsh),vec3(.42,.37,.34),uLife*.6)*(uSunCol*.17+uSkyCol*.75)*(.86+.28*layer);if(uCold>.5)rock=mix(rock,vec3(.80,.85,.93)*(uSunCol*.24+uSkyCol*.72),smoothstep(h*.25,h*.62,up+(layer-.5)*h*1.1)*(1.-.5*uLife*smoothstep(h*.6,0.,up)));vec3 m=mix(rock,hz,.80-f*.13+.16*smoothstep(h,0.,up));c=mix(c,m,e);}
   c=mix(c,hz,smoothstep(.03,-.01,up));}
  gl_FragColor=vec4(max(c,0.),1.);}`,
      }),
    );
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 3;
    scene.add(this.dome);
  }
  /* hour 0-24; life 0-1 clears the dust from the air; storm 0-1 is rain overhead */
  /* Shooting stars, in every place. One every few minutes of the night, mostly in the part of the sky you are looking at (`facing`, set by
     main.js), and one night in fifteen there are dozens. `onStar` is told about each. */
  streak(dt, dark) {
    const { uTail, uHead } = this.uni,
      s = this.star;
    uTail.value.w = 0;
    if (!dt) return;
    if (dark < 0.01) this.shower = Math.random() < 1 / 15; // tonight's
    if (!s) {
      if (dark < 0.7 || Math.random() > dt / (this.shower ? 5 : 150)) return;
      const a = (this.facing || 0) + (Math.random() - 0.5) * 1.5,
        up = 0.3 + Math.random() * 0.45,
        from = new THREE.Vector3(-Math.sin(a) * Math.cos(up), Math.sin(up), -Math.cos(a) * Math.cos(up)),
        side = Math.random() < 0.5 ? 1 : -1,
        way = new THREE.Vector3(Math.cos(a) * side, -0.25 - Math.random() * 0.6, -Math.sin(a) * side).normalize();
      this.star = { from, way, t: 0, long: 0.7 + Math.random() * 0.7, far: 0.35 + Math.random() * 0.4 };
      return this.onStar?.();
    }
    s.t += dt / s.long;
    if (s.t >= 1) return (this.star = null);
    const at = (v, t) =>
      v
        .copy(s.from)
        .addScaledVector(s.way, s.far * t)
        .normalize();
    at(uHead.value, s.t);
    const tail = at(this.tip, Math.max(0, s.t - 0.45));
    uTail.value.set(tail.x, tail.y, tail.z, Math.sin(Math.PI * Math.min(1, s.t * 1.05)) ** 0.7 * dark);
  }
  /* Where the ringed planet hangs for somebody at this latitude. It stands over the equator, so the nearer the pole you are, the lower it is.
     South of the equator it is in the other half of the sky. */
  hang(lat) {
    const far = Math.abs(lat),
      up = ((30 - far * 0.42) * Math.PI) / 180,
      a = ((48 - far * 0.7) * Math.PI) / 180; // and the further round to the west
    this.uni.uPlanet.value.set(-Math.cos(a) * Math.cos(up), Math.sin(up), -Math.sin(a) * Math.cos(up) * (Math.sign(lat) || 1));
  }
  // Takes on the colours of a place
  tint({ ash, haze, sky, dye, cold = 0, gold = 0, open = 0 }) {
    U.uSea.value = open;
    U.uAsh.value = ash;
    U.uGold.value = gold;
    U.uCold.value = cold;
    if (dye) U.uDye.value.fromArray(dye);
    this.pall = ash === 1 && !cold; // the crater is always under steam
    this.haze = haze;
    [Sky.d1, Sky.d2, Sky.d3].forEach((c, n) => c.copy(col(sky[n])));
  }
  update(dt, eye, hour, life, storm, shadowSize, mood = null, flash = 0) {
    this.life += (life - this.life) * Math.min(1, dt * 0.4);
    const h = (this.hour = (hour + 24) % 24);
    let i = 0;
    while (h >= DAY[i + 1][0]) i++;
    const a = DAY[i],
      b = DAY[i + 1],
      t = (h - a[0]) / (b[0] - a[0]),
      C = (n) => this.tmp[n].copy(a[n]).lerp(b[n], t),
      night = clamp(h < 12 ? (5.9 - h) / 1.3 : (h - 19) / 1.2);
    // Dust hangs in the desert's air until things grow
    const pall = +this.pall * (1 - 0.55 * this.life), // and the crater's steam turns to forest mist
      dust = (1 - night) * mix(1 - this.life, 2.4, pall),
      z = C(1),
      o = C(2),
      e = C(5),
      g = C(6),
      f = C(7);
    U.uZenith.value
      .copy(z)
      .lerp(Sky.d1, dust * 0.34)
      .multiplyScalar(1 - storm * 0.35);
    U.uHorizon.value
      .copy(o)
      .lerp(Sky.d2, dust * 0.38)
      .multiplyScalar(1 - storm * 0.28);
    U.uSkyCol.value
      .copy(e)
      .lerp(Sky.d3, dust * 0.2)
      .multiplyScalar(0.92 * (1 - storm * 0.15));
    U.uBounce.value
      .copy(g)
      .lerp(Sky.g, this.life * (this.pall ? 0.55 : 0.3) * (1 - night))
      .multiplyScalar(this.pall ? 0.62 + 0.3 * this.life : 0.62);
    U.uFogCol.value
      .copy(f)
      .lerp(Sky.d2, dust * 0.3)
      .multiplyScalar(1 - storm * 0.25);
    U.uFogSun.value.copy(this.tmp[0].copy(a[8]).lerp(b[8], t)).lerp(Sky.d2, pall * 0.5 * (1 - night));
    const sun = U.uSunCol.value.copy(C(3)).multiplyScalar(mix(a[4], b[4], t) * (1 - storm * 0.72)),
      pale = (sun.r + sun.g + sun.b) / 3;
    sun.lerp(this.tmp[0].setRGB(pale * 0.86, pale * 0.88, pale * 0.86), pall * 0.85);
    // Thin mountain air: whiter sunlight
    if (U.uCold.value) sun.lerp(this.tmp[0].setRGB(pale * 0.97, pale, pale * 1.06), 0.62);
    U.uNight.value = night;
    U.uFogK.value = mix(1.25, 0.8, this.life) * this.haze;
    // A grown crater breathes: green light under the leaves, and mist between the trunks
    const lush = (U.uSteamy.value = this.pall ? smooth(0.25, 0.85, this.life) : 0);
    if (lush) {
      U.uFogK.value += 3.4 * lush * (1 - night * 0.4);
      U.uFogCol.value.lerp(this.tmp[0].copy(Sky.breath).multiplyScalar(1 - night * 0.85), lush * 0.55);
    }
    // Winter skies are paler, and when it snows there is no blue left in them
    const snowing = mood?.flurry || 0,
      wan = mood ? U.uBare.value * (1 - night) : 0;
    if (mood) {
      // Weather in the air. Haze closes in, but the shapes of the land stay readable.
      const day = 1 - night * 0.8,
        veil = (c, to, k) => c.value.lerp(this.tmp[0].copy(to).multiplyScalar(day), k);
      for (const [k, to, thick, dim] of [
        [mood.dust, Sky.dust, 4.2, 0.4],
        [mood.mist, Sky.mist, 5, 0.32],
        [mood.heat, Sky.heat, 0.5, -0.08],
        [mood.soak, Sky.mist, 0.6, 0.35],
        [snowing, Sky.squall, 1.7, 0.5],
        [mood.thunder, Sky.gloom, 0.6, 0.45],
        [mood.blizzard, Sky.squall, 5, 0.45],
      ]) {
        if (k < 0.01) continue;
        U.uFogK.value += thick * k * k;
        U.uSunCol.value.multiplyScalar(1 - dim * k);
        veil(U.uFogCol, to, k * 0.7);
        veil(U.uHorizon, to, k * 0.65);
        veil(U.uZenith, to, k * 0.42);
        veil(U.uFogSun, to, k * 0.4);
      }
      veil(U.uZenith, Sky.squall, Math.max(wan * 0.3, snowing * 0.8));
      veil(U.uHorizon, Sky.squall, Math.max(wan * 0.25, snowing * 0.7));
      if (flash > 0) for (const c of [U.uSkyCol, U.uZenith, U.uHorizon, U.uFogCol]) c.value.lerp(Sky.flash, flash * 0.3);
    }
    U.uLife.value = this.life;
    U.uStorm.value = storm;
    U.uCloudy.value = mix(0.35, 0.75, this.life) * mix(0.25, 1, this.brew) * (1 - night * 0.5);
    this.uni.uCover.value = clamp(
      mix(-0.25, mix(0.3, 0.56, this.life), this.brew) +
        Math.max(storm, mood ? Math.max(mood.soak, mood.thunder) * 0.9 : 0) * 0.5,
    );
    // Snow clouds come whether or not it has ever rained here
    this.uni.uCover.value = clamp(Math.max(this.uni.uCover.value + wan * 0.12, wan * 0.42, snowing * 1.05));
    this.streak(dt, night * (1 - storm));
    // Northern lights, near the pole only. Each night has its own: mostly faint, and now and then the whole sky. They swell and fade
    if (dt && h > 9 && h < 17) this.lights = 0;
    else if (dt && !this.lights) {
      this.lights = Math.random() < 0.3 ? 2.3 + Math.random() * 0.9 : 0.15 + 0.85 * Math.random() ** 1.2;
    }
    const lit =
      (this.lights || 0) *
      (0.72 + 0.28 * Math.sin(U.uTime.value * 0.05)) *
      U.uCold.value *
      Math.max(smooth(0.25, 0.8, this.life), 0.6);
    this.uni.uAurora.value = lit * (1 - storm * 0.7);
    // A strong one lights the land too
    const glow = smooth(0.9, 2.6, lit) * night * (1 - storm);
    if (glow > 0.01) {
      U.uSkyCol.value.add(this.tmp[0].setRGB(0.02 * glow, 0.13 * glow, 0.085 * glow));
      U.uFogCol.value.add(this.tmp[0].setRGB(0.004 * glow, 0.035 * glow, 0.026 * glow));
    }
    // The sun swings low across the south, so shadows stay long. After dark the moon takes over.
    const moon = h < 5.2 || h > 19.9,
      q = moon ? ((h > 12 ? h - 24 : h) + 4.1) / 9.3 : (h - 5.4) / 14.1,
      el = Math.sin(clamp(q) * Math.PI) * (moon ? 0.95 : 0.92) + 0.035,
      az = mix(1.9, -1.35, clamp(q));
    const D = U.uSunDir.value
      .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * 0.8 + 0.12)
      .normalize();
    if (moon) this.uni.uMoon.value.copy(D);
    U.uDrift.value.x += dt * 1.5;
    U.uDrift.value.y += dt * 0.35;
    U.uEye.value.copy(eye);
    const st = shadowSize / 700;
    this.sun.target.position.set(Math.round(eye.x / st) * st, 0, Math.round(eye.z / st) * st);
    this.sun.position.copy(this.sun.target.position).addScaledVector(D, 130);
  }
}
Sky.d1 = col('#b58f88');
Sky.d2 = col('#f2b78f');
Sky.d3 = col('#b79c98');
Sky.g = col('#6f7a48');
Sky.breath = col('#a9c3a4');
Sky.dust = col('#cf9a62');
Sky.mist = col('#cfdad8');
Sky.heat = col('#ffcf96');
Sky.gloom = col('#66708a');
Sky.squall = col('#b9c6d6');
Sky.flash = col('#dfe6ff');
