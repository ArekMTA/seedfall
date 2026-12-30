/* The picture itself: drawn in high dynamic range, then bloom, sun shafts, a gentle film curve and warm grading. */
class Post {
  constructor(gl) {
    this.gl = gl;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.scene = new THREE.Scene();
    this.scene.add(this.quad);
    this.quad.frustumCulled = false;
    this.w = 0;
    const m = (frag, uniforms) =>
        new THREE.ShaderMaterial({
          depthTest: false,
          depthWrite: false,
          uniforms,
          vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader: 'varying vec2 v;' + frag,
        }),
      t = () => ({ value: null }),
      px = () => ({ value: new THREE.Vector2() });
    this.down = m(
      `uniform sampler2D a;uniform vec2 px;uniform float first;vec3 s(vec2 o){vec3 c=texture2D(a,v+o*px).rgb;if(first>.5){if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c=clamp(c,0.,12.);float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l)*.9+.02;c/=1.+l*.12;}return c;}
      void main(){vec3 c=s(vec2(0.))*.25;c+=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;c+=(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;gl_FragColor=vec4(c,1.);}`,
      { a: t(), px: px(), first: { value: 0 } },
    );
    this.up = m(
      `uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=(texture2D(a,v+vec2(px.x,0.)).rgb+texture2D(a,v-vec2(px.x,0.)).rgb+texture2D(a,v+vec2(0.,px.y)).rgb+texture2D(a,v-vec2(0.,px.y)).rgb)*2.;c+=texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`,
      { a: t(), b: t(), px: px(), k: { value: 0.85 } },
    );
    this.rays = m(
      `uniform sampler2D a,z;uniform vec2 sun;uniform float on;void main(){vec2 d=(sun-v)*.9/24.;vec2 p=v;float w=1.,s=0.;vec3 c=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);p+=d*j;for(int i=0;i<24;i++){float far=step(.99995,texture2D(z,p).r);vec3 q=min(texture2D(a,p).rgb,vec3(5.))*far;c+=q*w;s+=w;w*=.95;p+=d;}gl_FragColor=vec4(c/s*on*smoothstep(1.25,.05,length((sun-v)*vec2(1.3,1.))),1.);}`,
      { a: t(), z: t(), sun: px(), on: { value: 0 } },
    );
    this.last = m(
      `uniform sampler2D a,b,r,z;uniform float t,blurK,night,fade,desat;uniform vec2 px;
      vec3 film(vec3 x){x*=.66;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=clamp(texture2D(a,v).rgb,0.,60.);
        if(blurK>.01){vec2 q=px*blurK;vec3 s=c;for(int i=0;i<14;i++){float f=float(i)+.5,g=f*2.399;s+=texture2D(a,v+vec2(cos(g),sin(g))*sqrt(f/14.)*q*9.).rgb;}c=mix(c,s/15.,min(1.,blurK));}
        c+=texture2D(b,v).rgb*.20+texture2D(r,v).rgb*.13;
        c*=mix(1.02,1.3,night);c=film(c);
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2-desat);
        c+=vec3(.020,.006,.028)*(1.-smoothstep(0.,.4,l));c*=mix(vec3(.97,.985,1.03),vec3(1.025,1.,.955),smoothstep(.12,.8,l));
        vec2 e=v-.5;c*=1.-dot(e,e)*.42;c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(v*t+v,vec2(12.98,78.23)))*43758.5)-.5)*.011;gl_FragColor=vec4(c*fade,1.);}`,
      {
        a: t(),
        b: t(),
        r: t(),
        z: t(),
        px: px(),
        t: { value: 1 },
        blurK: { value: 0 },
        night: U.uNight,
        fade: { value: 1 },
        desat: { value: 0 },
      },
    );
    this.black = dataTex(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.steps = 5;
    this.rayOn = true;
  }
  size(w, h, samples) {
    if (w === this.w && h === this.h && samples === this.samples) return;
    this.w = w;
    this.h = h;
    this.samples = samples;
    this.main?.dispose();
    this.main?.depthTexture?.dispose();
    this.chain?.forEach((c) => c.forEach((r) => r.dispose()));
    this.ray?.dispose();
    const o = { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, depthBuffer: false },
      rt = (a, b, x = {}) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { ...o, ...x });
    this.main = rt(w, h, { depthBuffer: true, samples });
    this.main.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.chain = Array.from({ length: this.steps }, (_, i) => [rt(w >> (i + 1), h >> (i + 1)), rt(w >> (i + 1), h >> (i + 1))]);
    this.ray = rt(w >> 2, h >> 2);
  }
  pass(mat, target) {
    this.quad.material = mat;
    this.gl.setRenderTarget(target);
    this.gl.render(this.scene, this.cam);
  }
  render(scene, cam, sunDir, night, out = null) {
    const gl = this.gl;
    gl.setRenderTarget(this.main);
    gl.clear();
    gl.render(scene, cam);
    this.tris = gl.info.render.triangles;
    this.calls = gl.info.render.calls;
    let src = this.main.texture,
      sw = this.w,
      sh = this.h;
    this.chain.forEach(([r], i) => {
      this.down.uniforms.a.value = src;
      this.down.uniforms.px.value.set(1 / sw, 1 / sh);
      this.down.uniforms.first.value = i ? 0 : 1;
      this.pass(this.down, r);
      src = r.texture;
      sw = r.width;
      sh = r.height;
    });
    for (let i = this.steps - 2; i >= 0; i--) {
      const u = this.up.uniforms,
        a = i === this.steps - 2 ? this.chain[i + 1][0] : this.chain[i + 1][1];
      u.a.value = a.texture;
      u.b.value = this.chain[i][0].texture;
      u.px.value.set(1 / a.width, 1 / a.height);
      this.pass(this.up, this.chain[i][1]);
    }
    const s = Post.v.copy(sunDir).multiplyScalar(500).add(cam.position).project(cam),
      facing = Post.f.set(0, 0, -1).applyQuaternion(cam.quaternion).dot(sunDir),
      on = this.rayOn ? clamp((facing - 0.1) / 0.5) * (1 - night) * clamp(sunDir.y * 6 + 0.3) : 0;
    if (on > 0.01) {
      const u = this.rays.uniforms;
      u.a.value = this.main.texture;
      u.z.value = this.main.depthTexture;
      u.sun.value.set(s.x * 0.5 + 0.5, s.y * 0.5 + 0.5);
      u.on.value = on;
      this.pass(this.rays, this.ray);
    }
    const u = this.last.uniforms;
    u.a.value = this.main.texture;
    u.b.value = this.chain[0][1].texture;
    u.r.value = on > 0.01 ? this.ray.texture : this.black;
    u.px.value.set(1 / this.w, 1 / this.h);
    u.t.value = 1 + (performance.now() % 1000) / 1000;
    this.pass(this.last, out);
  }
}
Post.v = new THREE.Vector3();
Post.f = new THREE.Vector3();
