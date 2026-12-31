/* A small stage high above the world, where every plant and find has its portrait taken and the vault shows its plant in 3D. */
class Studio {
  static Y = 600;
  static SIZE = 224;
  constructor(scene, plants, sky, gl) {
    Object.assign(this, { scene, sky, gl, taken: 0 });
    const group = (this.group = new THREE.Group()),
      Y = Studio.Y;
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(260, 64, 0, 6.2832).rotateX(-Math.PI / 2),
      litMaterial({
        frag: 'vec2 q=vW.xz;float r=length(q);vec4 a=nz(q*.05),b=nz(q*.4),d=nz(q*1.7);alb=mix(vec3(.60,.335,.19),vec3(.75,.49,.31),a.r)*(.86+.28*b.r*d.g*1.6);float g2=smoothstep(3.6,1.2,r+(b.r-.5)*2.4);alb=mix(alb,mix(vec3(.13,.19,.055),vec3(.30,.36,.11),b.g),g2*.8);N=normalize(N+vec3(b.r-.5,0.,d.r-.5)*.35);',
      }),
    );
    floor.position.y = Y;
    floor.receiveShadow = true;
    group.add(floor);
    // Food is served on a cloth
    this.cloth = new THREE.Mesh(
      new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2),
      litMaterial({
        frag: 'vec4 a=nz(vW.xz*1.3);float t=step(.5,fract(vW.x*3.))*.5+step(.5,fract(vW.z*3.))*.5;alb=vec3(.035,.13,.13)*(.8+.22*t+.35*a.r);',
      }),
    );
    this.cloth.position.y = Y + 0.002;
    this.cloth.receiveShadow = true;
    group.add(this.cloth);
    group.visible = false;
    scene.add(group);
    this.at = new THREE.Vector3(0, Y, 0);
    // Sitters: the species in order, then the finds, the foods and the dishes (see Studio.FOOD and Studio.DISH)
    this.sitters = SPECIES.map((s, k) => {
      const { geometry, material } = plants.kinds[k].lod[0],
        m = new THREE.InstancedMesh(geometry, material, 1);
      m.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, Y, 0));
      m.setColorAt(0, col('#fff'));
      m.customDepthMaterial = plantDepth;
      return m;
    });
    this.relicMat = madeMaterial({ clean: true });
    this.relics = [
      ...FINDS.map((f) => (g) => f.make(g, col)),
      ...FOODS.map((f) => FOOD_ART[f.id]),
      ...DISHES.map((d) => DISH_ART[d.id]),
    ].map((make, k) => {
      const g = new Geo(rng(k + 70));
      make(g);
      return g.done();
    });
    for (const g of this.relics) {
      const m = new THREE.Mesh(g, this.relicMat);
      m.position.y = Y;
      this.sitters.push(m);
    }
    for (const m of this.sitters) {
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = m.visible = false;
      m.geometry.computeBoundingBox();
      group.add(m);
    }
    this.photos = this.sitters.map(() => this.blank());
    this.copies = this.sitters.map(() => []); // copies handed out before their picture was taken, on the page or not
    this.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 1900);
  }
  get done() {
    return this.taken >= this.sitters.length;
  }
  blank() {
    return Object.assign(document.createElement('canvas'), { width: Studio.SIZE, height: Studio.SIZE });
  }
  show(on, k = -1) {
    this.group.visible = on;
    this.sitters.forEach((m, i) => (m.visible = i === k));
    this.cloth.visible = k >= Studio.FOOD;
  }
  // Points a camera at sitter k and returns how big it is
  frame(k, cam, angle, fill = 1) {
    const b = this.sitters[k].geometry.boundingBox,
      h = Math.max(k < SPECIES.length ? 0.35 : 0.12, b.max.y),
      w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z),
      r = Math.max(h * 0.66, w * 0.68),
      food = k >= Studio.FOOD, // seen from above and close by, as on a table
      d = ((r / Math.tan((cam.fov * Math.PI) / 360)) * (food ? 0.98 : 1.22)) / fill;
    cam.position.set(Math.sin(angle) * d, Studio.Y + h * 0.5 + d * (food ? 0.62 : 0.17), Math.cos(angle) * d);
    cam.lookAt(0, Studio.Y + h * 0.49, 0);
    cam.updateMatrixWorld();
    return Math.max(h, w);
  }
  // Flattering late light, whatever the hour outside
  light(hour, reach) {
    const { sky } = this,
      life = sky.life;
    sky.life = 0.85;
    sky.update(0, this.at, hour, 0.85, 0, reach * 2);
    sky.life = life;
    sky.uni.uAurora.value = 0;
    sky.sun.target.position.y = Studio.Y;
    sky.sun.position.y += Studio.Y;
  }
  shadowBox(r) {
    const c = this.sky.sun.shadow.camera;
    if (c.right === r) return;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    c.updateProjectionMatrix();
  }
  // Takes the next portrait
  shoot() {
    const k = this.taken,
      P = Studio.SIZE,
      { gl } = this;
    if (this.done || this.snap?.fence) return;
    this.snap ||= new Snap(gl, P, P);
    this.show(true, k);
    const reach = Math.max(k < SPECIES.length ? 1.6 : 0.5, this.frame(k, this.camera, 0.62) * 1.3);
    this.shadowBox(reach);
    this.light(16.4, Math.max(1.6, reach));
    gl.shadowMap.needsUpdate = true;
    U.uScan.value = 0;
    this.snap.take(this.scene, this.camera);
  }
  // Collects the portrait that was asked for, if it is ready. Returns false while there is still one to wait for.
  collect() {
    if (!this.snap?.fence) return true;
    const k = this.taken;
    if (!this.snap.collect(this.photos[k])) return false;
    this.taken++;
    for (const d of this.copies[k]) d.getContext('2d').drawImage(this.photos[k], 0, 0);
    this.copies[k] = null;
    if (this.done) this.snap = this.snap.dispose();
    return true;
  }
  // A copy of a portrait for the page. It fills itself in if the picture has not been taken yet.
  photo(k) {
    const c = this.blank();
    if (this.copies[k]) this.copies[k].push(c);
    else c.getContext('2d').drawImage(this.photos[k], 0, 0);
    return c;
  }
}
// Where the foods and the dishes start among the portraits
Studio.FOOD = SPECIES.length + FINDS.length;
Studio.DISH = Studio.FOOD + FOODS.length;
/* Takes a picture without ever making the graphics card stop and wait: ask for it now, collect it some frames later. */
class Snap {
  constructor(gl, w, h) {
    Object.assign(this, { gl, w, h, fence: null, post: new Post(gl), buffer: gl.getContext().createBuffer() });
    this.post.size(w, h, 4);
    this.post.rayOn = false;
    this.target = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
  }
  take(scene, camera) {
    const { gl, w, h } = this,
      c = gl.getContext();
    this.post.render(scene, camera, U.uSunDir.value, 0, this.target);
    gl.setRenderTarget(this.target);
    c.bindBuffer(c.PIXEL_PACK_BUFFER, this.buffer);
    c.bufferData(c.PIXEL_PACK_BUFFER, w * h * 4, c.STREAM_READ);
    c.readPixels(0, 0, w, h, c.RGBA, c.UNSIGNED_BYTE, 0);
    c.bindBuffer(c.PIXEL_PACK_BUFFER, null);
    gl.setRenderTarget(null);
    this.fence = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0);
    c.flush();
  }
  // Draws the picture onto a canvas of the same size. False while it isn't ready.
  collect(canvas) {
    const { w, h } = this,
      c = this.gl.getContext();
    if (c.clientWaitSync(this.fence, 0, 0) === c.TIMEOUT_EXPIRED) return false;
    c.deleteSync(this.fence);
    this.fence = null;
    const px = new Uint8Array(w * h * 4),
      ctx = canvas.getContext('2d'),
      im = ctx.createImageData(w, h);
    c.bindBuffer(c.PIXEL_PACK_BUFFER, this.buffer);
    c.getBufferSubData(c.PIXEL_PACK_BUFFER, 0, px);
    c.bindBuffer(c.PIXEL_PACK_BUFFER, null);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    ctx.putImageData(im, 0, 0);
    return true;
  }
  dispose() {
    this.gl.getContext().deleteBuffer(this.buffer);
    this.post.size(1, 1, 0);
    this.target.dispose();
    return null;
  }
}
