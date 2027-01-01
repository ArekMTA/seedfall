/* Tracks in the snow. Your last steps are kept in a small map round you: how close each spot is to a boot print, how close to where your
   legs went through, and how fresh that is. Thin snow takes prints. In deep snow you leave a trench with raised sides. New snow fills both.
   Close by, a fine sheet of snow (Drift) lies over the land with real depth, and stands in for the blanket of quilt.js. */
const TRACKS = {
  span: 48, // metres the map covers before it repeats
  size: 768, // and its pixels
  seen: 20, // metres at which tracks have faded from sight
  keep: 420, // steps remembered
  stride: 0.85,
  reach: 0.8, // metres to each side that a step touches
};
// What feet have left. c: how deep the snow is
const TRODDEN = `
vec3 trodden(vec2 p){vec3 t=texture2D(uTrack,p/${TRACKS.span}.).rgb;t.b*=smoothstep(${TRACKS.seen}.,${TRACKS.seen - 4}.,length(p-uEye.xz));return t;}
float pressed(vec2 p,float c){if(c<.02)return c;p+=(nz(p*.55).rg-.5)*.10;vec3 t=trodden(p);if(t.b<.01)return c;float deep=smoothstep(.22,.50,c)*t.b;
float h=c*(1.-.80*deep*smoothstep(.44,.70,t.g))+.10*deep*smoothstep(.06,.28,t.g)*(1.-smoothstep(.32,.50,t.g));
return h-t.b*smoothstep(.36,.60,t.r)*min(.15,h*.8)+t.b*.022*smoothstep(.10,.26,t.r)*(1.-smoothstep(.26,.42,t.r));}
`;
// The look of lying snow. vDip: hollows of the blanket, vDeep: how deep it is before anyone trod on it
const SNOWY = `vec4 A=nz(vW.xz*.05),B=nz(vW.xz*.31),w1=nz(vW.xz*.16+vec2(A.r,B.r)*.3),w2=nz(vW.xz*.9);float dist=length(cameraPosition-vW),close=smoothstep(30.,4.,dist);
float sunk=0.;vec2 tilt=vec2(0.);if(length(vW.xz-uEye.xz)<${TRACKS.seen}.){float e=.045,h0=pressed(vW.xz,vDeep);sunk=max(0.,vDeep-h0);tilt=vec2(pressed(vW.xz+vec2(e,0.),vDeep)-h0,pressed(vW.xz+vec2(0.,e),vDeep)-h0)/e;}
alb=SNOW*(.90+.10*w1.r)*mix(vec3(1.),vec3(.66,.77,.93),clamp(vDip*3.6+sunk*1.5,0.,.85));ao=(1.-clamp(vDip*1.6,0.,.4))*(1.-clamp(sunk*1.3,0.,.38));
N=normalize(N-vec3(tilt.x,0.,tilt.y)*.9+vec3(w1.r-w1.g,0.,w1.b-.5)*.30+vec3(w2.r-.5,0.,w2.g-.5)*.12*close);soft=.45;through=.05;
glow+=uSunCol*step(.990,texture2D(uNoise,vW.xz*3.1,-1.).a)*close*pow(max(dot(reflect(-V,normalize(vec3(fract(w2.a*9.)-.5,1.,fract(A.a*9.)-.5))),uSunDir),0.),8.)*.8;
`;

class Tracks {
  constructor() {
    const { size } = TRACKS;
    this.map = new Uint8Array(size * size * 4);
    this.tex = new THREE.DataTexture(this.map, size, size);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter;
    this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping;
    this.tex.needsUpdate = true;
    this.patch = new THREE.DataTexture(new Uint8Array(4), 1, 1); // a corner of the map on its way to the graphics card
    this.at = new THREE.Vector2();
    U.uTrack.value = this.tex;
    this.clear();
  }
  clear() {
    this.steps = [];
    this.last = null; // where the last print was
    this.mid = { x: 1e9, z: 0 }; // where you were when the map was last gone over
    this.owed = 0; // snow fallen since then
    this.map.fill(0);
    this.tex.needsUpdate = true;
  }
  // Presses one step into the map, or wipes the map there. Returns the part of it that was touched
  stamp({ x, z, x0, z0, yaw, side, fresh }, wipe) {
    const { map } = this,
      { size, span, reach } = TRACKS,
      k = size / span,
      wrap = (v) => ((v % size) + size) % size,
      a0 = Math.floor((Math.min(x, x0) - reach) * k),
      a1 = Math.ceil((Math.max(x, x0) + reach) * k),
      b0 = Math.floor((Math.min(z, z0) - reach) * k),
      b1 = Math.ceil((Math.max(z, z0) + reach) * k),
      c = Math.cos(yaw),
      n = Math.sin(yaw),
      fx = x + c * side,
      fz = z - n * side,
      ex = x - x0,
      ez = z - z0,
      long = ex * ex + ez * ez || 1,
      near = reach * reach,
      bright = fresh * 255;
    for (let b = b0; b <= b1; b++) {
      const row = wrap(b) * size,
        pz = (b + 0.5) / k;
      for (let a = a0; a <= a1; a++) {
        if (wipe) {
          map.fill(0, (row + wrap(a)) * 4, (row + wrap(a)) * 4 + 4);
          continue;
        }
        const px = (a + 0.5) / k;
        // Your legs, all the way from the last step to this one
        let t = ((px - x0) * ex + (pz - z0) * ez) / long;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = px - x0 - ex * t,
          dz = pz - z0 - ez * t,
          d2 = dx * dx + dz * dz;
        if (d2 >= near) continue;
        // The boot: a sole and a heel
        const u = (px - fx) * c - (pz - fz) * n,
          v = (px - fx) * n + (pz - fz) * c,
          heel = (u / 0.085) ** 2 + ((v - 0.13) / 0.1) ** 2,
          sole = (u / 0.1) ** 2 + ((v + 0.07) / 0.15) ** 2,
          boot = (0.85 - 0.35 * Math.sqrt(sole < heel ? sole : heel)) * 255,
          legs = (1 - Math.sqrt(d2) / reach) * 255,
          o = (row + wrap(a)) * 4;
        if (boot > map[o]) map[o] = boot;
        if (legs > map[o + 1]) map[o + 1] = legs;
        if (bright > map[o + 2]) map[o + 2] = bright;
      }
    }
    return [wrap(a0), wrap(b0), a1 - a0 + 1, b1 - b0 + 1];
  }
  // You are at x, z, facing yaw, in snow or not. Returns whether that left a print
  walk(x, z, yaw, snow) {
    const from = this.last;
    if (!snow) this.last = null;
    else if (!from) this.last = { x, z };
    const far = from ? Math.hypot(x - from.x, z - from.z) : 0;
    if (!snow || far < TRACKS.stride) return false;
    this.left = !this.left;
    const leap = far > 2.5; // set down somewhere else, not walked there
    this.steps.push({ x, z, x0: leap ? x : from.x, z0: leap ? z : from.z, yaw, side: this.left ? -0.13 : 0.13, fresh: 1 });
    this.last = { x, z };
    // The oldest is forgotten once it is out of sight
    while (this.steps.length > TRACKS.keep && !this.steps[0].laid) this.steps.shift();
    this.fresh = this.steps.at(-1);
    return true;
  }
  // fallen: how much of a track the snow since the last frame has filled
  step(gl, x, z, fallen) {
    this.owed += fallen;
    if (this.owed > 0.03) this.fade();
    if (this.steps.length && Math.hypot(x - this.mid.x, z - this.mid.z) > 4) this.redraw(x, z);
    else if (this.fresh) {
      this.fresh.on = this.fresh.laid = true;
      const [a, b, w, h] = this.stamp(this.fresh),
        { size } = TRACKS;
      if (a + w > size || b + h > size) this.tex.needsUpdate = true;
      else {
        const part = new Uint8Array(w * h * 4);
        for (let r = 0; r < h; r++)
          part.set(this.map.subarray(((b + r) * size + a) * 4, ((b + r) * size + a + w) * 4), r * w * 4);
        this.patch.image = { data: part, width: w, height: h };
        gl.copyTextureToTexture(this.at.set(a, b), this.patch, this.tex);
      }
    }
    this.fresh = null;
  }
  // Snow falls into every track alike
  fade() {
    const { map } = this,
      by = Math.round(this.owed * 255);
    this.owed -= by / 255;
    for (const s of this.steps) s.fresh -= by / 255;
    this.steps = this.steps.filter((s) => s.fresh > 0.01);
    for (let o = 2; o < map.length; o += 4)
      if (map[o] > by) map[o] -= by;
      else map[o] = map[o - 1] = map[o - 2] = 0;
    this.tex.needsUpdate = true;
  }
  // Draws the steps that have come into sight, and wipes those that have gone out of it. The map repeats, so they would turn up elsewhere
  redraw(x, z) {
    const { seen } = TRACKS,
      off = (s) => Math.hypot(s.x - x, s.z - z);
    this.mid = { x, z };
    for (const s of this.steps)
      if (s.laid && off(s) > seen + 5) {
        this.stamp(s, true);
        s.laid = false;
      }
    for (const s of this.steps)
      if (off(s) > seen + 1.5)
        s.on = false; // wiping a neighbour may have touched it
      else if (!s.on) {
        s.on = s.laid = true;
        this.stamp(s);
      }
    this.tex.needsUpdate = true;
  }
}

/* The snow right round you: a fine sheet that moves along with you in whole cells, so it never swims. Under it are the blanket, where
   there is one, and open snow. Open snow thins out towards the edge of the sheet, down into the land that is drawn white there. */
class Drift {
  constructor(scene, ground) {
    this.cell = 0.08;
    this.half = 7.2;
    const n = Math.round((this.half * 2) / this.cell),
      g = new THREE.PlaneGeometry(this.half * 2, this.half * 2, n, n).rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(
      g,
      litMaterial({
        uniforms: {
          uRing: ground.uni.uRing,
          uRingCol: ground.uni.uRingCol,
          uDisc: ground.uni.uDisc,
          uHigh: ground.uni.uHigh,
          uDetail: ground.uni.uDetail,
        },
        head: `varying float vDip,vDeep;uniform sampler2D uDetail;${HEIGHT_GLSL}${COVERED}${TRODDEN}
// The land, and how deep the snow lies on it. z: hollows of the blanket
vec3 lies(vec2 p){float y=high(p);vec3 w=vec3(p.x,y,p.y);vec4 q=quilted(p);float give=mix(.1,1.,parted(p)),c=blanket(q.g,risen(w),give);
vec2 at=p/uSize+.5;float e=.5,steep=length(vec2(high(p+vec2(e,0.))-y,high(p+vec2(0.,e))-y))/e,edge=min(min(at.x,1.-at.x)*uSize.x,min(at.y,1.-at.y)*uSize.y);
float open=(.10+.11*uPack)*smoothstep(.45,.95,snowAt(w))*smoothstep(.75,.42,steep)*(1.-smoothstep(.05,.3,texture2D(uDetail,at).r))*smoothstep(0.,1.5,edge)*smoothstep(6.6,4.4,length(p-uNear.xy))*(1.-uWorked(p));
return vec3(y,max(c,open-.03),q.b*.5*risen(w)*give);}`,
        vert: `vec2 p=w.xz;vec3 o=lies(p);float e=.16;vec3 ox=lies(p+vec2(e,0.)),oz=lies(p+vec2(0.,e));vDip=o.z;vDeep=max(o.y,0.);
w.y=o.x+pressed(p,o.y);wn=normalize(vec3(o.x+o.y-ox.x-ox.y,e,o.x+o.y-oz.x-oz.y));if(abs(p.x)>uSize.x*.5||abs(p.y)>uSize.y*.5)w.y=-60.;`,
        fhead: `varying float vDip,vDeep;uniform vec3 uRing,uRingCol;uniform float uDisc;${TRODDEN}`,
        frag: `if(vW.y<-30.)discard;${SNOWY}${RING}`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  step(x, z, on) {
    const c = this.cell,
      at = this.mesh.position;
    at.set(Math.round(x / c) * c, 0, Math.round(z / c) * c);
    this.mesh.visible = on;
    U.uNear.value.set(at.x, at.z, on ? this.half - 0.12 : 0);
  }
}
