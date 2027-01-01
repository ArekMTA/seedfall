/* The snow blanket. Where low plants stand together under winter snow, their separate lumps of snow melt into one smooth surface. It is a
   grid over the land, as high as the plants under it, and out of sight below the ground elsewhere. It rises as the snow comes, gets deeper
   and shallower with what falls (World.pack), and parts around you and around the spot you work on. What it covers sinks into it (BURY). */
const QUILT = {
  cell: 0.4, // metres
  melt: 5, // how readily lumps run together: lower is smoother
  bush: 1.6, // shrubs stand out above the ground cover
  top: 1.45, // metres, the most it lies above the ground on an ordinary day
  well: 1.1, // metres round a tree where the snow lies lower
  hide: 13, // metres from you beyond which plants under it aren't drawn at all
};
// How firmly the blanket covers a place, 0 to 1. And what that does to a plant rooted there
const COVERED = `
float uWorked(vec2 p){return uWork.z>0.?1.-smoothstep(uWork.z*.8,uWork.z+1.3,length(p-uWork.xy)):0.;}
float parted(vec2 p){return min(smoothstep(.4,1.7,length(p-uEye.xz)),1.-uWorked(p));}
float risen(vec3 w){return uQuilted*smoothstep(.5,.96,snowAt(w));}
vec4 quilted(vec2 p){vec2 n=vec2(textureSize(uQuilt,0));return texture2D(uQuilt,((p/uSize+.5)*(n-1.)+.5)/n);}
// How high it lies above the ground. top: as kept in the picture of it
float blanket(float top,float rise,float give){top=top*2.-.4;return mix(-.35,top>0.?top*give*(.62+.42*uPack)+.07*uPack*give:top,rise);}
`;
const BURY = `if(uQuilted>.01&&uScan<.5&&M[3].y<300.){float b=quilted(M[3].xz).r*risen(M[3].xyz)*parted(M[3].xz);w.xyz=mix(w.xyz,M[3].xyz-vec3(0.,.15,0.),smoothstep(.35,.95,b));}`;

class Quilt {
  constructor(scene, ground) {
    const c = QUILT.cell,
      nx = (this.nx = Math.round((W * T) / c) + 1),
      nz = (this.nz = Math.round((H * T) / c) + 1),
      n = nx * nz,
      g = (this.geo = new THREE.BufferGeometry()),
      grid = (name, size) => {
        const a = new Float32Array(n * size);
        g.setAttribute(name, new THREE.BufferAttribute(a, size));
        return a;
      };
    for (const k of ['high', 'wide', 'tmp']) this[k] = new Float32Array(n);
    this.pos = grid('position', 3);
    this.nor = grid('normal', 3);
    this.top = grid('aTop', 1);
    this.dip = grid('aDip', 1);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array((nx - 1) * (nz - 1) * 6), 1));
    this.tex = new THREE.DataTexture(new Uint8Array(n * 4), nx, nz);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter;
    U.uQuilt.value = this.tex;
    this.mesh = new THREE.Mesh(
      g,
      litMaterial({
        uniforms: { uRing: ground.uni.uRing, uRingCol: ground.uni.uRingCol, uDisc: ground.uni.uDisc },
        head: `attribute float aTop,aDip;varying float vDip,vDeep;${COVERED}${TRODDEN}`,
        vert: `float rise=risen(w.xyz),give=mix(.1,1.,parted(w.xz)),c=blanket(aTop,rise,give);vDip=aDip*rise*give;vDeep=max(c,0.);
w.y+=pressed(w.xz,c);wn=normalize(mix(vec3(0.,1.,0.),wn,rise*give));`,
        fhead: `varying float vDip,vDeep;uniform vec3 uRing,uRingCol;uniform float uDisc;${TRODDEN}`,
        // The fine sheet round you takes its place there
        frag: `if(max(abs(vW.x-uNear.x),abs(vW.z-uNear.y))<uNear.z)discard;${SNOWY}${RING}`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    scene.add(this.mesh);
  }
  // Blurs a grid: each cell becomes the average of those within r, twice over
  *soften(a, r) {
    const { nx, nz, tmp } = this,
      k = 1 / (2 * r + 1);
    for (let pass = 0; pass < 2; pass++) {
      for (let z = 0; z < nz; z++) {
        const o = z * nx;
        let s = 0;
        for (let x = -r; x <= r; x++) s += a[o + clamp(x, 0, nx - 1)];
        for (let x = 0; x < nx; x++) {
          tmp[o + x] = s * k;
          s += a[o + Math.min(nx - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
        }
      }
      yield;
      for (let x = 0; x < nx; x++) {
        let s = 0;
        for (let z = -r; z <= r; z++) s += tmp[clamp(z, 0, nz - 1) * nx + x];
        for (let z = 0; z < nz; z++) {
          a[z * nx + x] = s * k;
          s += tmp[Math.min(nz - 1, z + r + 1) * nx + x] - tmp[Math.max(0, z - r) * nx + x];
        }
      }
      yield;
    }
  }
  // Works the whole surface out again, a little at a time. Nothing on screen changes until it is done
  *lay(world, ground, plants) {
    const { nx, nz, high, wide, pos, nor, top, dip, tmp } = this,
      c = QUILT.cell,
      kinds = world.kinds.filter((k) => SPECIES[k].layer < 2);
    high.fill(0);
    for (const k of kinds) {
      const { layer } = SPECIES[k],
        { tall, wide: across } = plants.kinds[k].s.size;
      for (const g of placesFor(k)) {
        for (let i = 0; i < N; i++) {
          if (world.sp[g][i] !== k + 1 || world.cliff[i] > 0.4) continue;
          const z = Plants.grown(layer, world.size[g][i]),
            h = tall * z * world.stoop(g, i) * 0.86 * (layer ? QUILT.bush : 1),
            x0 = world.px(g, i) * T,
            z0 = world.py(g, i) * T,
            R = (across / 2) * z * 1.05 + c * 0.6;
          for (let b = Math.max(0, Math.ceil((z0 - R) / c)); b <= Math.min(nz - 1, (z0 + R) / c); b++)
            for (let a = Math.max(0, Math.ceil((x0 - R) / c)); a <= Math.min(nx - 1, (x0 + R) / c); a++) {
              const d2 = ((a * c - x0) ** 2 + (b * c - z0) ** 2) / (R * R);
              // Lumps that touch run together: their heights add up softly, and the tallest counts most
              if (d2 < 1) high[b * nx + a] += Math.exp(QUILT.melt * h * Math.sqrt(1 - d2)) - 1;
            }
        }
        yield;
      }
    }
    for (let o = 0; o < high.length; o++) high[o] = Math.log(1 + high[o]) / QUILT.melt;
    // A hollow round the foot of every tree, so the small ones still stand out
    for (const k of world.kinds)
      if (SPECIES[k].layer === 2)
        for (const g of placesFor(k))
          for (let i = 0; i < N; i++) {
            if (world.sp[g][i] !== k + 1 || world.size[g][i] < 0.06) continue;
            const x0 = world.px(g, i) * T,
              z0 = world.py(g, i) * T,
              young = plants.kinds[k].s.size.tall * Plants.grown(2, world.size[g][i]) < 3,
              R = QUILT.well * (young ? 1.7 : 1),
              foot = young ? 0.08 : 0.45;
            for (let b = Math.max(0, Math.ceil((z0 - R) / c)); b <= Math.min(nz - 1, (z0 + R) / c); b++)
              for (let a = Math.max(0, Math.ceil((x0 - R) / c)); a <= Math.min(nx - 1, (x0 + R) / c); a++)
                high[b * nx + a] *= mix(foot, 1, smooth(0.25, 1, Math.hypot(a * c - x0, b * c - z0) / R));
          }
    yield;
    yield* this.soften(high, 1);
    wide.set(high);
    yield* this.soften(wide, 4);
    // The ground under it. Not on a cliff, nor across the foot of one
    const land = tmp;
    for (let b = 0, o = 0; b < nz; b++) {
      for (let a = 0; a < nx; a++, o++) land[o] = ground.height((a * c) / T, (b * c) / T);
      if (b % 15 === 14) yield;
    }
    const near = (o, f) =>
        f(o % nx ? o - 1 : o, o % nx < nx - 1 ? o + 1 : o, o >= nx ? o - nx : o, o < nx * (nz - 1) ? o + nx : o),
      steep = (l, r, u, d) => Math.hypot(land[l] - land[r], land[u] - land[d]) / (c * 2),
      px = this.tex.image.data,
      next = (this.next ||= new Float32Array(nx * nz));
    for (let o = 0; o < next.length; o++) {
      const on = smooth(0.05, 0.16, high[o]) * smooth(0.75, 0.42, near(o, steep)),
        h = high[o] * 1.05 + (high[o] - wide[o]) * 1.1;
      next[o] = mix(
        -0.35,
        Math.max(0.03, h < 0.9 ? h : 0.9 + (QUILT.top - 0.9) * (1 - Math.exp((0.9 - h) / (QUILT.top - 0.9)))),
        on,
      );
      dip[o] = Math.max(0, wide[o] - high[o]) * on;
      px[o * 4] = on * 255;
      px[o * 4 + 1] = ((next[o] + 0.4) / 2) * 255;
      px[o * 4 + 2] = Math.min(255, dip[o] * 510);
      if (o % 8000 === 7999) yield;
    }
    // 0 to 1, with room for what lies out of sight below the ground
    for (let o = 0; o < next.length; o++) top[o] = (next[o] + 0.4) / 2;
    const I = this.geo.index.array,
      slope = (l, r, u, d) => [
        (land[l] + next[l] - land[r] - next[r]) / (c * 2),
        (land[u] + next[u] - land[d] - next[d]) / (c * 2),
      ];
    let n = 0;
    for (let b = 0, o = 0; b < nz; b++) {
      if (b % 20 === 19) yield;
      for (let a = 0; a < nx; a++, o++) {
        const [gx, gz] = near(o, slope),
          q = 1 / Math.hypot(gx, 1, gz);
        pos.set([a * c - (W * T) / 2, land[o], b * c - (H * T) / 2], o * 3);
        nor.set([gx * q, q, gz * q], o * 3);
        if (a < nx - 1 && b < nz - 1 && Math.max(next[o], next[o + 1], next[o + nx], next[o + nx + 1]) > -0.3) {
          I.set([o, o + nx, o + 1, o + 1, o + nx, o + nx + 1], n);
          n += 6;
        }
      }
    }
    yield;
    this.geo.setDrawRange(0, n);
    for (const a of Object.values(this.geo.attributes)) a.needsUpdate = true;
    this.geo.index.needsUpdate = this.tex.needsUpdate = true;
    this.ready = world;
  }
  // Two numbers that change when the plants do, and when the land does
  static mark(world) {
    let grown = 0,
      land = 0;
    for (const sp of world.sp) for (let i = 0; i < N; i++) grown = (grown * 31 + sp[i]) | 0;
    for (let i = 0; i < N; i++) land = (land * 31 + world.elev[i] * 50) | 0;
    return { grown, land };
  }
  // now: in ms. work: the spot you are busy with, and how wide. tinted: the scan colours the land, which snow would hide
  step(now, world, ground, plants, work, tinted) {
    const deep = smooth(0.3, 0.75, world.winter);
    if (this.ready && this.ready !== world) this.ready = this.was = this.work = null;
    U.uQuilted.value = this.ready && !tinted ? deep : 0;
    this.mesh.visible = U.uQuilted.value > 0.01;
    U.uPack.value += (world.pack - U.uPack.value) * 0.02;
    U.uWork.value.copy(work);
    if (!deep && !(world.winter > 0.1)) return;
    if (!this.work && !(this.ready && now - this.seen < 1000)) {
      this.seen = now;
      const mark = Quilt.mark(world),
        { was } = this;
      // New ground is covered soon, new plants can wait a little
      if (!this.ready || mark.land !== was.land || (mark.grown !== was.grown && now - this.at > 6000)) {
        this.at = now;
        this.was = mark;
        this.work = this.lay(world, ground, plants);
      }
    }
    const end = performance.now() + 2.5;
    while (this.work && performance.now() < end) if (this.work.next().done) this.work = null;
  }
  // All of it at once, when nobody is watching
  finish(world, ground, plants) {
    this.ready = this.work = null;
    if (world.winter < 0.1) return;
    const work = this.lay(world, ground, plants);
    while (!work.next().done);
    this.was = Quilt.mark(world);
    U.uPack.value = world.pack;
  }
  // Whether a plant at this tile lies wholly under it
  hides(world, x, y) {
    if (U.uQuilted.value < 0.99) return false;
    const { nx, nz } = this,
      a = clamp(Math.round((x * T) / QUILT.cell), 0, nx - 1),
      b = clamp(Math.round((y * T) / QUILT.cell), 0, nz - 1);
    return this.tex.image.data[(b * nx + a) * 4] > 250 && world.snowed(clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) > 97;
  }
}
