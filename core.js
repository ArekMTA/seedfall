/* Shared ground rules for everything that is drawn: scale, noise, light, air, and one lit material that all things use,
   so that every leaf, stone and wall sits in the same light. */
const TAU = Math.PI * 2;
const T = 2; // one simulation tile is 2 m across
const toX = (tx) => (tx - W / 2) * T,
  toZ = (ty) => (ty - H / 2) * T,
  toTX = (x) => x / T + W / 2,
  toTY = (z) => z / T + H / 2;
const hash = (i, s = 0) => {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(s + 11, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mix = (a, b, t) => a + (b - a) * t;
const col = (h) => new THREE.Color(h);

/* Tiling noise: R and G are soft clouds, B is distance to scattered points (cells), A is fine grain. */
const noiseTex = (() => {
  const S = 256,
    d = new Uint8Array(S * S * 4),
    r = rng(77);
  const cloud = (seed, base, oct) => {
    const out = new Float32Array(S * S);
    let amp = 1;
    for (let o = 0; o < oct; o++) {
      const p = base << o,
        q = rng(seed + o * 13),
        g = Float32Array.from({ length: p * p }, q),
        c = S / p;
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const u = x / c,
            v = y / c,
            i = u | 0,
            j = v | 0;
          let a = u - i,
            b = v - j;
          a = a * a * a * (a * (a * 6 - 15) + 10);
          b = b * b * b * (b * (b * 6 - 15) + 10);
          const i1 = (i + 1) % p,
            j1 = (j + 1) % p;
          out[y * S + x] += amp * mix(mix(g[j * p + i], g[j * p + i1], a), mix(g[j1 * p + i], g[j1 * p + i1], a), b);
        }
      amp *= 0.52;
    }
    let lo = 9,
      hi = -9;
    for (const v of out) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    return out.map((v) => (v - lo) / (hi - lo));
  };
  const A = cloud(3, 4, 6),
    B = cloud(91, 8, 5),
    P = 14,
    pts = Array.from({ length: P * P }, () => [r(), r()]);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x,
        u = (x / S) * P,
        v = (y / S) * P,
        a = u | 0,
        b = v | 0;
      let m = 9;
      for (let q = -1; q < 2; q++)
        for (let p = -1; p < 2; p++) {
          const c = pts[((b + q + P) % P) * P + ((a + p + P) % P)];
          m = Math.min(m, Math.hypot(a + p + c[0] - u, b + q + c[1] - v));
        }
      d[i * 4] = A[i] * 255;
      d[i * 4 + 1] = B[i] * 255;
      d[i * 4 + 2] = Math.min(1, m) * 255;
      d[i * 4 + 3] = r() * 255;
    }
  const t = new THREE.DataTexture(d, S, S);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
})();
// Many copies of one shape, drawn together. `tinted`: each copy has a colour of its own
function crowd(scene, shape, material, most, tinted, props) {
  const m = new THREE.InstancedMesh(shape, material, most);
  if (tinted) m.setColorAt(0, new THREE.Color(1, 1, 1));
  m.count = 0;
  m.frustumCulled = false;
  scene.add(m);
  return Object.assign(m, props);
}
// Sends the copies in use to the graphics card, and hides a crowd of none
function showCrowd(m, n = m.count) {
  m.count = n;
  m.visible = n > 0;
  if (n)
    for (const b of [m.instanceMatrix, m.instanceColor, m.geometry.attributes.aGone, m.geometry.attributes.aGrown]) {
      if (!b) continue; // not every crowd is tinted, or can be picked
      b.clearUpdateRanges();
      b.addUpdateRange(0, n * b.itemSize);
      b.needsUpdate = true;
    }
}
const dataTex = (a, w, h, opt = {}) => {
  const t = new THREE.DataTexture(a, w, h, opt.format || THREE.RGBAFormat, opt.type || THREE.UnsignedByteType);
  t.magFilter = t.minFilter = opt.filter || THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  if (opt.srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
};

/* Uniforms shared by every material. Changing one here changes it everywhere. */
const U = {
  uTime: { value: 0 },
  uNoise: { value: noiseTex },
  uSize: { value: new THREE.Vector2(W * T, H * T) },
  uSunDir: { value: new THREE.Vector3(0.4, 0.6, 0.3) },
  uSunCol: { value: col('#fff') },
  uSkyCol: { value: col('#9bd') },
  uBounce: { value: col('#a86') },
  uFogCol: { value: col('#edc') },
  uFogSun: { value: col('#fc9') },
  uFogK: { value: 1 },
  uSteamy: { value: 0 }, // how far the crater has turned to jungle, 0..1
  uBreeze: { value: 9 }, // the wind over the whole place, m/s
  uNight: { value: 0 },
  uCloudy: { value: 0.4 },
  uDrift: { value: new THREE.Vector2() },
  uZenith: { value: col('#48c') },
  uHorizon: { value: col('#fdb') },
  uLife: { value: 0 },
  uStorm: { value: 0 },
  uQuilt: { value: null }, // where the snow on the bushes has closed into one blanket (see quilt.js)
  uQuilted: { value: 0 }, // how far it has come up, 0 to 1
  uPack: { value: 0.8 }, // how deep the snow is, 1 on an ordinary day
  uTrack: { value: null }, // your tracks in the snow (see tracks.js)
  uNear: { value: new THREE.Vector3() }, // the middle of the fine sheet of snow round you, and half its width
  uWork: { value: new THREE.Vector3() }, // the spot you are working on, and how wide
  uLampA: { value: new THREE.Vector4(0, -99, 0, 0) },
  uLampB: { value: new THREE.Vector4(0, -99, 0, 0) },
  uLampCol: { value: col('#ffb86b') },
  uWind: { value: null }, // wind, and how much of each tile lies under snow
  uLive: { value: null }, // lichen and moss
  uScan: { value: 0 },
  uAutumn: { value: 0 },
  uDamp: { value: 0 },
  uEye: { value: new THREE.Vector3() },
  uFlat: { value: 0 },
  uSea: { value: 0 }, // 1 where there is open sea to the east
  uGold: { value: 0 }, // 1 where the grass is straw, not green
  uAsh: { value: 0 }, // 1 where the land isn't sandstone, and uDye is the colour it is instead
  uDye: { value: new THREE.Vector3(0.17, 0.18, 0.2) },
  uCold: { value: 0 }, // 1 where there can be snow
  uBare: { value: 0 }, // how many of the leaves that drop in winter have dropped
  uSoft: { value: 1 },
};
const GLSL = `
uniform sampler2D uQuilt,uTrack;uniform float uQuilted,uPack;uniform vec3 uWork,uNear;uniform float uTime,uFogK,uNight,uCloudy,uLife,uStorm,uScan,uAutumn,uDamp,uFlat,uAsh,uGold,uCold,uBare,uSea;uniform vec3 uDye;
uniform sampler2D uNoise,uWind,uLive; uniform vec2 uSize,uDrift; uniform vec3 uSunDir,uSunCol,uSkyCol,uBounce,uFogCol,uFogSun,uZenith,uHorizon,uLampCol,uEye; uniform vec4 uLampA,uLampB;
vec4 nz(vec2 p){return texture2D(uNoise,p);}
// What grows as moss elsewhere is red lichen where it is cold: crimson and rust, with pale grey-green crusts between. a, b: two noises
vec3 mossy(vec3 green,float a,float b){if(uCold<.5)return green;vec3 c=mix(vec3(.13,.022,.022),vec3(.29,.046,.036),smoothstep(.25,.75,a));c=mix(c,vec3(.33,.105,.05),smoothstep(.62,.80,b)*.5);return mix(c,vec3(.40,.43,.35),smoothstep(.40,.28,b)*.85);}
vec3 ash(vec3 c){float l=dot(c,vec3(.36,.4,.24));return mix(c,mix(uDye*l,c*mix(.22,1.,uCold),mix(.3,.08,uCold)),uAsh);}
const vec3 SNOW=vec3(.72,.78,.87);
// How much snow lies here, 0 to 1. It is white all round the plot.
float snowAt(vec3 w){vec2 p=w.xz/uSize+.5;float o=max(max(-p.x,p.x-1.)*uSize.x,max(-p.y,p.y-1.)*uSize.y);return uCold*step(w.y,300.)*mix(texture2D(uWind,p).g,.92,smoothstep(0.,18.,o));}
float cloudShade(vec3 w){float c=nz((w.xz-uDrift)*.0031+w.y*.001).r;return mix(1.,.42+.58*smoothstep(.62,.38,c),uCloudy*(1.-uFlat));}
vec3 skyTone(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHorizon,uZenith,1.-exp(-h*3.6));float s=max(dot(d,uSunDir),0.);return c+uFogSun*(pow(s,6.)*.22+pow(s,40.)*.35)*(1.-uNight*.8);}
vec3 lamp(vec4 L,vec3 w,vec3 n){vec3 d=L.xyz-w;float r=dot(d,d);return uLampCol*L.w*(.35+.65*max(dot(n,normalize(d)),0.))/(1.+r*.34)*smoothstep(260.,20.,r);}
// w place, n normal, v towards the eye, sh shadow, ao openness, through light coming through leaves, soft wrap, gloss
vec3 shade(vec3 alb,vec3 w,vec3 n,vec3 v,float sh,float ao,float through,float soft,float gloss){
  float nl=dot(n,uSunDir),d=mix(max(nl,0.),pow(clamp(nl*.5+.5,0.,1.),1.6),soft);float c=cloudShade(w);sh*=c;
  vec3 sky=mix(uBounce,uSkyCol,n.y*.5+.5)*ao;
  vec3 col=alb*(uSunCol*d*sh+sky);
  float back=pow(max(dot(-v,uSunDir),0.),2.5);
  col+=alb*uSunCol*through*sh*(.10*(1.-d)+back*1.0)*vec3(.98,1.12,.6);
  vec3 h=normalize(uSunDir+v);float f=pow(clamp(1.-dot(n,v),0.,1.),4.);
  col+=uSunCol*sh*gloss*pow(max(dot(n,h),0.),mix(18.,140.,gloss))*(.4+gloss)+skyTone(reflect(-v,n))*gloss*(.06+.6*f)*ao;
  col+=uSkyCol*f*.10*ao*(1.-gloss);
  return col+alb*(lamp(uLampA,w,n)+lamp(uLampB,w,n));
}
// Distance haze: warm towards the sun, thicker near the ground
vec3 air(vec3 c,vec3 w){if(uFlat>.5)return c;vec3 d=w-cameraPosition;float l=length(d);d/=l;float k=uFogK*(.00155+.0032*uStorm);float hgt=exp(-max(w.y+2.,0.)*.030);float f=1.-exp(-l*k*(.35+.9*hgt)-pow(l*k*.55,2.));
  float s=max(dot(d,uSunDir),0.);vec3 fc=mix(uFogCol,uFogSun,(pow(s,3.)*.35+pow(s,18.)*.35)*(1.-uNight*.7));return mix(c,fc,clamp(f,0.,1.));}
`;
// Where a corner of a shape is, unless a material has its own idea
const PLACE = '#ifndef PLACE\n#define PLACE position\n#endif';
/* One lit material. vert can move w (world position) and wn (world normal); frag fills in alb, N, ao, through, soft, gloss, glow, alpha. */
function litMaterial({ head = '', vert = '', fhead = '', frag = '', uniforms = {}, defines = {}, shadow = true, ...rest }) {
  const m = new THREE.ShaderMaterial({
    lights: true,
    defines,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U, uniforms),
    vertexShader: `#include <common>\n#include <shadowmap_pars_vertex>\nvarying vec3 vW,vN,vL;varying vec2 vUv;\n${GLSL.replace(/vec3 air[\s\S]*$/, '')}${head}
${PLACE}
void main(){vUv=uv;vL=position;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec4 w=M*vec4(PLACE,1.);vec3 wn=normalize(mat3(M)*normal);
${vert}
vW=w.xyz;vN=wn;vec4 worldPosition=w;vec3 transformedNormal=(viewMatrix*vec4(wn,0.)).xyz;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `#include <common>\n#include <packing>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvarying vec3 vW,vN,vL;varying vec2 vUv;\n${GLSL}${fhead}
uniform float uSoft;
// Quick shadow: one smoothed sample. The soft one is kept for High.
float sunMask(){
#if NUM_DIR_LIGHT_SHADOWS > 0
if(uSoft>.5)return getShadowMask();vec3 c=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;if(!receiveShadow||c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;vec2 z=directionalLightShadows[0].shadowMapSize,p=c.xy*z-.5,f=fract(p);p=floor(p)+.5;float d=c.z+directionalLightShadows[0].shadowBias;
#define SH(o) step(d,unpackRGBAToDepth(texture2D(directionalShadowMap[0],(p+o)/z)))
return mix(mix(SH(vec2(0.,0.)),SH(vec2(1.,0.)),f.x),mix(SH(vec2(0.,1.)),SH(vec2(1.,1.)),f.x),f.y);
#else
return 1.;
#endif
}
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN),alb=vec3(.5),glow=vec3(0.);float alpha=1.,ao=1.,through=0.,soft=0.,gloss=0.;
${frag}
float sh=${shadow ? 'sunMask()' : '1.'};sh=mix(sh,1.,uScan*uFlat*.85); // no shadows over a scanned map
vec3 c=shade(alb,vW,N,V,sh,ao,through,soft,gloss)+glow;gl_FragColor=vec4(air(c,vW),alpha);}`,
    ...rest,
  });
  return m;
}
/* For things in the distance: all light and haze is worked out at the corners, and each pixel only looks up its picture.
   vert also sets the light inputs: ao, through, soft and the colour vC. */
function farMaterial({ head = '', vert = '', fhead = '', frag = '', uniforms = {}, ...rest }) {
  return new THREE.ShaderMaterial({
    lights: true,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U, uniforms),
    vertexShader: `#include <common>\n#include <packing>\n#include <shadowmap_pars_vertex>\n${GLSL}${head}
${PLACE}
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D directionalShadowMap[NUM_DIR_LIGHT_SHADOWS];
#endif
varying vec2 vUv;varying vec3 vC,vLit;varying vec4 vFog;
void main(){vUv=uv;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vec4 w=M*vec4(PLACE,1.);vec3 wn=normalize(mat3(M)*normal);float ao=1.,through=0.,soft=0.;
${vert}
float sh=1.;
#if NUM_DIR_LIGHT_SHADOWS > 0
{vec4 q=directionalShadowMatrix[0]*vec4(w.xyz+wn*.2,1.);vec3 c=q.xyz/q.w;if(c.x>0.&&c.y>0.&&c.x<1.&&c.y<1.&&c.z<1.)sh=.15+.85*step(c.z-.002,unpackRGBAToDepth(texture2D(directionalShadowMap[0],c.xy)));}
#endif
vec3 V=normalize(cameraPosition-w.xyz);vLit=shade(vec3(1.),w.xyz,wn,V,sh,ao,through,soft,0.);
vec3 a=air(vec3(0.),w.xyz),b=air(vec3(1.),w.xyz);vFog=vec4(a,b.x-a.x);
gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec2 vUv;varying vec3 vC,vLit;varying vec4 vFog;${fhead}\nvoid main(){vec3 alb=vC;float alpha=1.;${frag}\ngl_FragColor=vec4(alb*clamp(vLit,0.,16.)*clamp(vFog.a,0.,1.)+clamp(vFog.rgb,0.,16.),alpha);}`,
    ...rest,
  });
}
/* The same atmosphere for things that make or carry their own light */
function airMaterial({ head = '', vert, fhead = '', frag, uniforms = {}, ...rest }) {
  return new THREE.ShaderMaterial({
    uniforms: Object.assign({}, U, uniforms),
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 vUv;varying vec3 vW;\n${GLSL.replace(/vec3 air[\s\S]*$/, '')}${head}\nvoid main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);\n${vert}\nvW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec2 vUv;varying vec3 vW;\n${GLSL}${fhead}\nvoid main(){vec4 c=vec4(1.);\n${frag}\ngl_FragColor=c;}`,
    ...rest,
  });
}

/* Builds smooth shapes. Every vertex carries: colour, picture coordinates, and k = (kind, sway, openness).
   Kinds: 0 leaf card, 1 bark, 2 smooth skin, 3 flower card, 4 grass blade, 5 glowing, 6 metal or glaze */
class Geo {
  constructor(r) {
    this.r = r;
    this.p = [];
    this.n = [];
    this.c = [];
    this.u = [];
    this.k = [];
    this.i = [];
    this.solid = [0.125, 0.125];
  }
  get at() {
    return this.p.length / 3;
  }
  v(x, y, z, nx, ny, nz, c, u, w, kind, sway, ao) {
    this.p.push(x, y, z);
    const l = Math.hypot(nx, ny, nz) || 1;
    this.n.push(nx / l, ny / l, nz / l);
    this.c.push(c.r, c.g, c.b);
    this.u.push(u, w);
    this.k.push(kind, sway, ao);
    return this.at - 1;
  }
  rand(a, b) {
    return a + (b - a) * this.r();
  }
  // Whatever f makes can be picked: it shrinks away into the point where it hangs, and grows out of it again
  crop(x, y, z, f) {
    const from = this.at;
    f();
    this.off ||= [];
    for (let j = from * 3; j < this.p.length; j += 3) {
      this.off[j] = x - this.p[j];
      this.off[j + 1] = y - this.p[j + 1];
      this.off[j + 2] = z - this.p[j + 2];
    }
  }
  // A tube along a bent path. pts: [x, y, z, radius]
  tube(pts, seg, colour, { kind = 1, sway = 0, tip = false, ribs = 0, ribDepth = 0.1, ao = [1, 1] } = {}) {
    const P = [];
    const n = pts.length;
    let ux = 1,
      uy = 0,
      uz = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)],
        p = pts[i];
      let dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      dx /= l;
      dy /= l;
      dz /= l;
      let s = ux * dx + uy * dy + uz * dz;
      ux -= dx * s;
      uy -= dy * s;
      uz -= dz * s;
      let q = Math.hypot(ux, uy, uz);
      if (q < 0.01) {
        ux = 0;
        uy = 0;
        uz = 1;
        s = dz;
        ux -= dx * s;
        uy -= dy * s;
        uz -= dz * s;
        q = Math.hypot(ux, uy, uz);
      }
      ux /= q;
      uy /= q;
      uz /= q;
      const vx = dy * uz - dz * uy,
        vy = dz * ux - dx * uz,
        vz = dx * uy - dy * ux,
        t = i / (n - 1),
        c = typeof colour === 'function' ? colour(t) : colour,
        o = [];
      for (let j = 0; j <= seg; j++) {
        const g = (j / seg) * Math.PI * 2,
          rb = ribs ? 1 - ribDepth * (0.5 - 0.5 * Math.cos(g * ribs)) : 1,
          R = p[3] * rb,
          ca = Math.cos(g),
          sa = Math.sin(g),
          rs = ribs ? -ribDepth * 0.5 * Math.sin(g * ribs) * ribs * 0.55 : 0,
          na = ca - sa * rs * -1,
          nb = sa + ca * rs * -1;
        const slope = (a[3] - b[3]) / l,
          nx = ux * na + vx * nb + dx * slope,
          ny = uy * na + vy * nb + dy * slope,
          nz = uz * na + vz * nb + dz * slope;
        o.push(
          this.v(
            p[0] + (ux * ca + vx * sa) * R,
            p[1] + (uy * ca + vy * sa) * R,
            p[2] + (uz * ca + vz * sa) * R,
            nx,
            ny,
            nz,
            c,
            this.solid[0],
            this.solid[1],
            kind,
            sway * t * t,
            mix(ao[0], ao[1], t) * (ribs ? 0.55 + (0.45 * (rb - 1 + ribDepth)) / ribDepth : 1),
          ),
        );
      }
      P.push(o);
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < seg; j++) {
        const a = P[i][j],
          b = P[i][j + 1],
          c = P[i + 1][j],
          d = P[i + 1][j + 1];
        this.i.push(a, b, c, b, d, c);
      }
    if (tip) {
      const p = pts[n - 1],
        q = pts[n - 2],
        c = typeof colour === 'function' ? colour(1) : colour,
        l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) || 1,
        d = [(p[0] - q[0]) / l, (p[1] - q[1]) / l, (p[2] - q[2]) / l],
        e = this.v(
          p[0] + d[0] * p[3] * 0.45,
          p[1] + d[1] * p[3] * 0.45,
          p[2] + d[2] * p[3] * 0.45,
          ...d,
          c,
          ...this.solid,
          kind,
          sway,
          1,
        );
      for (let j = 0; j < seg; j++) this.i.push(P[n - 1][j], P[n - 1][j + 1], e);
    }
  }
  // A smooth ball, gently uneven
  ball(x, y, z, rx, ry, rz, colour, { kind = 2, seg = 12, rough = 0, sway = 0, ao = 0.5, flat = -1 } = {}) {
    const rows = Math.max(3, (seg * 0.6) | 0),
      s = this.r() * 9,
      o = [];
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= seg; j++) {
        const a = (i / rows) * Math.PI,
          b = (j / seg) * Math.PI * 2,
          sx = Math.sin(a) * Math.cos(b),
          sy = Math.max(flat, Math.cos(a)),
          sz = Math.sin(a) * Math.sin(b),
          q = 1 + rough * (Math.sin(sx * 3.1 + s) * Math.cos(sy * 2.7 + s * 2) + 0.5 * Math.sin(sz * 5.3 + sx * 4 + s)),
          c = typeof colour === 'function' ? colour(sy * 0.5 + 0.5) : colour;
        o.push(
          this.v(
            x + sx * rx * q,
            y + sy * ry * q,
            z + sz * rz * q,
            sx / rx,
            sy / ry,
            sz / rz,
            c,
            ...this.solid,
            kind,
            sway,
            mix(ao, 1, sy * 0.5 + 0.5),
          ),
        );
      }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < seg; j++) {
        const a = i * (seg + 1) + j,
          b = a + seg + 1;
        // At the poles a row is a single point, so each step round has one triangle there and not two
        if (i) this.i.push(o[a], o[a + 1], o[b]);
        if (i < rows - 1) this.i.push(o[a + 1], o[b + 1], o[b]);
      }
  }
  // Turned on a lathe: profile [radius, height], optional colours per point
  lathe(prof, seg, colour, { kind = 6, x = 0, y = 0, z = 0, sharp = [] } = {}) {
    const row = [];
    const n = prof.length;
    for (let i = 0; i < n; i++)
      for (const side of sharp.includes(i) ? [0, 1] : [2]) {
        const a = prof[Math.max(0, side === 1 ? i : i - 1)],
          b = prof[Math.min(n - 1, side === 0 ? i : i + 1)],
          dr = b[0] - a[0],
          dy = b[1] - a[1],
          c = typeof colour === 'function' ? colour(i / (n - 1), i, side) : colour,
          o = [];
        for (let j = 0; j <= seg; j++) {
          const g = (j / seg) * Math.PI * 2,
            ca = Math.cos(g),
            sa = Math.sin(g);
          o.push(
            this.v(x + ca * prof[i][0], y + prof[i][1], z + sa * prof[i][0], ca * dy, -dr, sa * dy, c, ...this.solid, kind, 0, 1),
          );
        }
        row.push([o, side]);
      }
    for (let i = 0; i < row.length - 1; i++) {
      if (row[i][1] === 0) continue;
      const [A] = row[i],
        [B] = row[i + 1];
      for (let j = 0; j < seg; j++) this.i.push(A[j], B[j], A[j + 1], A[j + 1], B[j], B[j + 1]);
    }
  }
  // A box with soft edges
  rbox(cx, cy, cz, sx, sy, sz, rad, colour, { kind = 2, yaw = 0, n = 3 } = {}) {
    const h = [sx / 2, sy / 2, sz / 2],
      ca = Math.cos(yaw),
      sa = Math.sin(yaw);
    for (let f = 0; f < 6; f++) {
      const ax = f >> 1,
        s = f & 1 ? 1 : -1,
        b = (ax + 1) % 3,
        c = (ax + 2) % 3,
        g = [];
      const steps = [];
      for (let i = 0; i <= n; i++) steps.push(-1 + (i / n) * 1);
      const line = (H1) => {
        const e = Math.max(0, H1 - rad),
          o = [];
        for (let i = 0; i <= n; i++) o.push(-e - rad * Math.cos(((i / n) * Math.PI) / 2));
        for (let i = n; i >= 0; i--) o.push(e + rad * Math.cos(((i / n) * Math.PI) / 2));
        return o;
      };
      const L1 = line(h[b]),
        L2 = line(h[c]);
      for (const q of L2)
        for (const p of L1) {
          const v = [0, 0, 0];
          v[ax] = s * h[ax];
          v[b] = p;
          v[c] = q;
          const inn = v.map((t, i) => Math.max(-(h[i] - rad), Math.min(h[i] - rad, t))),
            d = v.map((t, i) => t - inn[i]),
            l = Math.hypot(...d) || 1,
            P = inn.map((t, i) => t + (d[i] / l) * rad);
          g.push(
            this.v(
              cx + P[0] * ca + P[2] * sa,
              cy + P[1],
              cz - P[0] * sa + P[2] * ca,
              (d[0] / l) * ca + (d[2] / l) * sa,
              d[1] / l,
              (-d[0] / l) * sa + (d[2] / l) * ca,
              colour,
              ...this.solid,
              kind,
              0,
              0.75 + 0.25 * ((P[1] / h[1]) * 0.5 + 0.5),
            ),
          );
        }
      const w = L1.length;
      for (let i = 0; i < L2.length - 1; i++)
        for (let j = 0; j < w - 1; j++) {
          const a = g[i * w + j],
            a1 = g[i * w + j + 1],
            a2 = g[(i + 1) * w + j],
            a3 = g[(i + 1) * w + j + 1];
          s > 0 ? this.i.push(a, a1, a2, a1, a3, a2) : this.i.push(a, a2, a1, a1, a2, a3);
        }
    }
  }
  done() {
    const g = new THREE.BufferGeometry(),
      f = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    f('position', this.p, 3);
    f('normal', this.n, 3);
    f('color', this.c, 3);
    f('uv', this.u, 2);
    f('aK', this.k, 3);
    if (this.off)
      f(
        'aAt',
        Array.from(this.p, (_, j) => this.off[j] || 0),
        3,
      );
    g.setIndex(
      this.at > 65535
        ? new THREE.BufferAttribute(new Uint32Array(this.i), 1)
        : new THREE.BufferAttribute(new Uint16Array(this.i), 1),
    );
    return g;
  }
}
