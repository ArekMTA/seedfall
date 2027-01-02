/* The ground you walk on, and what rests on it: sand, stones, soil, grass, water, boulders and dry-stone walls. */
// The circle that shows where a tool will work: a soft pool of light, or a crisp ring. The snow blanket draws it too
const RING = `if(uRing.z>0.&&uDisc>0.){float r=length(vW.xz-uRing.xy)/uRing.z,q=1.-smoothstep(.62,1.12,r);vec3 rc=uRingCol*(.35+.65*(1.-uNight));q*=uDisc*(.8+.2*smoothstep(.2,.85,r));alb=mix(alb,rc,q*.30);glow+=rc*q*.16;}
else if(uRing.z>0.){float r=length(vW.xz-uRing.xy),w=.028+dist*.0035;float e=1.-smoothstep(w*.35,w,abs(r-uRing.z));glow+=uRingCol*(e*.55+step(r,uRing.z)*.06);}`;
const HEIGHT_GLSL = `uniform sampler2D uHigh;
float hAt(ivec2 p){return texelFetch(uHigh,clamp(p,ivec2(0),ivec2(${FW - 1},${FH - 1})),0).r;}
float high(vec2 xz){vec2 p=(xz/uSize+.5)*vec2(${FW}.,${FH}.)-.5,f=fract(p);ivec2 i=ivec2(floor(p));return mix(mix(hAt(i),hAt(i+ivec2(1,0)),f.x),mix(hAt(i+ivec2(0,1)),hAt(i+ivec2(1,1)),f.x),f.y);}\n`;
const REACHES = 40; // points along each ribbon of river outside the plot
const GRAVEL = 1040; // extra rocks on the stony plain
class Ground {
  constructor(scene) {
    const NX = FW + 2,
      NZ = FH + 2;
    this.NX = NX;
    this.NZ = NZ; // one vertex on every fine cell, plus the edges
    this.pixels = new Uint8Array(N * 4);
    this.tex = dataTex(this.pixels, W, H); // colour of a scanned layer
    this.mark = new Uint8Array(N * 4);
    this.markTex = dataTex(this.mark, W, H, { filter: THREE.NearestFilter });
    this.marked = [];
    this.detail = new Uint8Array(FN * 4);
    this.detailTex = dataTex(this.detail, FW, FH); // moved, freshly cut, sunk
    this.mix = new Uint8Array(N * 4);
    this.mixTex = dataTex(this.mix, W, H); // rock, organic, litter, moisture
    this.cov = new Uint8Array(N * 4);
    this.covTex = dataTex(this.cov, W, H); // green carpet, crust, leaf shade
    this.high = new Float32Array(FN);
    this.top = this.high; // the real surface: landform plus whatever has been dug, blown or poured
    this.highTex = dataTex(this.high, FW, FH, { format: THREE.RedFormat, type: THREE.FloatType, filter: THREE.NearestFilter });
    this.live = new Uint8Array(N * 4);
    U.uLive.value = this.liveTex = dataTex(this.live, W, H); // lichen, moss
    this.feet = new Uint8Array(512 * 512);
    this.feetTex = dataTex(this.feet, 512, 512, { format: THREE.RedFormat });
    this.feetTex.wrapS = this.feetTex.wrapT = THREE.RepeatWrapping;
    this.steps = [];
    this.uni = {
      uMap: { value: this.tex },
      uMark: { value: this.markTex },
      uDetail: { value: this.detailTex },
      uMix: { value: this.mixTex },
      uCov: { value: this.covTex },
      uHigh: { value: this.highTex },
      uFeet: { value: this.feetTex },
      uRing: { value: new THREE.Vector3() },
      uRingCol: { value: col('#ffe9b8') },
      uDisc: { value: 0 }, // 0 is a crisp ring; above it, a soft pool of light this strong
      uFine: { value: 1 },
    };
    const mat = (this.mat = litMaterial({
      uniforms: this.uni,
      fhead: `uniform sampler2D uMap,uMark,uDetail,uMix,uCov,uFeet;uniform vec3 uRing,uRingCol;uniform float uFine,uDisc;${TRODDEN}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`,
      frag: `// Metres of ground under one pixel. Anything thinner than that is widened and faded, or it would blink as you turn.
float mp=length(fwidth(vW))*.6;
vec2 at=vW.xz/uSize+.5;float dist=length(cameraPosition-vW),close=1.-smoothstep(9.,55.,dist),near_=(1.-smoothstep(uFine>.5?22.:11.,uFine>.5?48.:24.,dist));
vec4 A=nz(vW.xz*.011),B=nz(vW.xz*.057+.3),D=nz(vW.xz*.31);
vec2 at2=at+(vec2(B.r,B.g)-.5)*1.5/uSize;float out_=max(max(-at.x,at.x-1.)*uSize.x,max(-at.y,at.y-1.)*uSize.y),in_=step(out_,0.),blend_=smoothstep(26.,0.,out_);
vec4 det=texture2D(uDetail,at)*in_,mx=mix(vec4(.30+.25*A.g,.0,.0,.05),texture2D(uMix,at2),blend_),cv=texture2D(uCov,at2)*smoothstep(9.,1.,out_+(A.g-.4)*14.);
vec4 lv=texture2D(uLive,at2)*smoothstep(46.,8.,out_);
float steep=1.-smoothstep(.62,.9,N.y),crag=(1.-smoothstep(.60,.80,N.y+(B.g-.5)*.16))*max(step(.5,out_),smoothstep(.02,.22,texture2D(uCov,at).a)),org=clamp(mx.g*2.5,0.,1.);
float trail=smoothstep(.10,.75,det.a+(D.g-.5)*.22*step(.02,det.a));float grass=smoothstep(.30,.62,cv.r*1.25+(D.r-.5)*.55+(B.g-.5)*.35)*(1.-steep*.7)*(1.-det.r)*(1.-trail*.85);
// Sand: warm drifts of two tones, a little rosier in the hollows between them
vec3 sand=mix(vec3(.60,.325,.190),vec3(.76,.500,.330),smoothstep(.25,.75,A.r*.6+B.r*.4));sand=mix(sand,vec3(.66,.36,.235),smoothstep(.55,.85,A.g)*.45);
// Silt is paler and greyer. Clay is brick red, and splits into plates when it dries
sand=mix(sand,vec3(.56,.44,.33),smoothstep(.15,.6,lv.a)*.4);float cl=smoothstep(.16,.55,lv.b+(D.r-.5)*.10);sand=mix(sand,mix(vec3(.44,.205,.135),vec3(.56,.30,.205),B.g*.6+D.g*.4),cl*.8);
vec3 rocky=mix(vec3(.33,.205,.155),vec3(.50,.345,.26),B.g);vec3 soil=mix(vec3(.105,.062,.038),vec3(.21,.13,.078),D.g*.7+B.r*.3);
sand=mix(ash(sand),vec3(.25,.105,.065),step(.95,uAsh)*(1.-uCold)*smoothstep(.56,.74,A.b)*.55);rocky=ash(rocky);
if(uGold>.5)rocky=mix(rocky,mix(vec3(.235,.125,.085),vec3(.47,.285,.19),D.g*.6+B.r*.4),.75);alb=mix(sand,rocky,smoothstep(.12,mix(.85,.58,uGold),mx.r+(D.r-.5)*.35+(B.g-.5)*.3*uGold)*.8);alb=mix(alb,soil,smoothstep(.05,.85,org+(D.g-.5)*.45*org));
alb=mix(alb,mix(vec3(.24,.185,.17),vec3(.33,.31,.2),D.r),smoothstep(.35,.8,cv.g+(D.g-.5)*.5)*.7);
vec3 moss=mix(vec3(.085,.155,.045),vec3(.245,.355,.105),B.r*.55+D.r*.45);moss=mix(moss,vec3(.42,.40,.16),smoothstep(.5,.2,mx.a*2.2+B.g*.4)*.55);moss=mix(moss,mix(vec3(.36,.27,.105),vec3(.62,.47,.20),B.r*.5+D.r*.5),uGold*.9);alb=mix(alb,moss,grass*(.9-.25*uGold));
// Moss on the ground, in soft cushions where it is shaded and humid
float gm=smoothstep(.92-.62*lv.g,1.04-.60*lv.g,D.g*.55+B.r*.45)*step(.02,lv.g)*(1.-trail)*(1.-det.r)*(1.-crag);alb=mix(alb,mossy(mix(vec3(.075,.135,.03),vec3(.27,.37,.09),D.r),D.r,B.g),gm*.8);
vec3 bump=vec3(0.);float sandy=(1.-smoothstep(.2,.7,mx.r))*(1.-org)*(1.-max(det.r,det.g))*(1.-steep)*(1.-grass)*(1.-smoothstep(.12,.35,mx.a));
sandy*=(1.-cl)*(1.-.75*uGold);
if(cl*close>.02){vec2 cp=vW.xz*1.55+(D.rg-.5)*.7,ci=floor(cp),cf=fract(cp);float d1=9.,d2=9.;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){vec2 g=vec2(float(a),float(b)),h=ci+g,o=fract(sin(vec2(dot(h,vec2(127.1,311.7)),dot(h,vec2(269.5,183.3))))*43758.5)*.8+.1;float q=length(g+o-cf);if(q<d1){d2=d1;d1=q;}else d2=min(d2,q);}
 float ck=(1.-smoothstep(.03,.075+mp*1.6,d2-d1))*cl*close*(1.-smoothstep(.12,.32,mx.a))*(1.-org)*(1.-grass)*(1.-steep)*.06/(.06+mp);alb*=1.-.55*ck;}
// Wind ripples, wandering and breaking up
if(close>0.){float wv=vW.x*5.2+vW.z*.8+A.r*34.+B.g*7.,am=sandy*close*smoothstep(.28,.6,B.r)*(1.-smoothstep(6.,24.,dist)*.6);float s1=sin(wv);bump.x+=cos(wv)*.20*am;alb*=1.+s1*.045*am;
 vec4 E=nz(vW.xz*1.7),G=nz(vW.xz*6.1);bump.xz+=(vec2(E.r-nz(vW.xz*1.7+vec2(.012,0.)).r,E.r-nz(vW.xz*1.7+vec2(0.,.012)).r))*(1.6+3.*det.r+2.*mx.r+2.*grass)*close;alb*=.88+.24*mix(E.g,G.r,.5*near_);
 // Grains that catch the sun
 float gl=step(.992,texture2D(uNoise,vW.xz*3.1,-1.).a)*sandy*near_*(1.-smoothstep(4.,16.,dist));glow+=uSunCol*gl*pow(max(dot(reflect(-V,normalize(vec3(fract(E.a*7.)-.5,1.2,fract(G.a*9.)-.5))),uSunDir),0.),10.)*.5;}
if(crag>.01){vec2 aw=abs(N.xz);float k=smoothstep(.30,.70,aw.x/(aw.x+aw.y+.001)),y=vW.y+(A.r-.5)*3.2+(B.g-.5)*.4,cl2=1.-smoothstep(10.,45.,dist);
 // Beds of stone: rust, cream and plum, each its own thickness, warped a little as they run
 vec4 s1=nz(vec2(y*.030,.31)),s3=nz(vec2(y*.085,.77));
 vec3 rk=mix(vec3(.42,.185,.105),vec3(.60,.325,.190),smoothstep(.3,.7,s1.r));rk=mix(rk,vec3(.72,.52,.365),smoothstep(.50,.70,s1.g)*.5);rk=mix(rk,vec3(.33,.150,.115),smoothstep(.52,.76,s3.r)*.38);
 rk=ash(rk);
 // The face, looked at from both sides and blended, so nothing smears round a corner
 #define FACE(q) mix(nz(vec2(vW.x,vW.y)*q),nz(vec2(vW.z+7.3,vW.y)*q),k)
 vec4 f1=FACE(vec2(.050,.012)),f2=FACE(vec2(.17,.040)),f3=FACE(vec2(.43,.47)),f4=FACE(vec2(1.3,1.5));
 float yb=y+(f3.r-.5)*.12,ledge=nz(vec2(yb*.24,.13)).r,ld=nz(vec2((yb+.2)*.24,.13)).r-ledge;rk*=.84+.32*ledge;
 float seam=smoothstep(.035+mp*.7,.0,abs(fract(yb*.71+s1.b*2.)-.5)-.012)*.06/(.06+mp)*(.35+.65*f1.b);rk*=1.-.42*seam;
 // Cracks and columns down the face, and the dark varnish water leaves
 float crack=smoothstep(.055+mp*.4,.012,abs(f1.r-.5))*.8*.12/(.12+mp)+smoothstep(.045+mp*1.5,.008,abs(f2.g-.48))*.55*.05/(.05+mp);crack*=smoothstep(.42,.60,f3.g+.12);rk*=1.-.55*min(1.,crack);rk*=mix(1.,.60,smoothstep(.55,.80,f2.r)*smoothstep(.35,.7,f1.g));
 rk*=.70+.36*f3.r+.26*mix(.5,f4.g,cl2);
 alb=mix(alb,rk,crag);ao*=mix(1.,.60+.40*smoothstep(-.3,.25,ld*5.+N.y*.5),crag);vec2 tn=normalize(vec2(-N.z,N.x)+1e-4);
 vec3 rb=vec3(tn.x,0.,tn.y)*((f2.g-.5)*.8+(f3.r-.5)*.7+(f4.r-.5)*.55*cl2)+vec3(0.,ld*3.+(f3.r-.5)*.4+(f4.g-.5)*.5*cl2-seam*.3,0.);bump+=rb*crag*(1.-smoothstep(50.,160.,dist)*.6);
 org*=1.-crag;grass*=1.-crag;moss=mix(vec3(.10,.15,.05),vec3(.26,.32,.11),f3.g);
 // Lichen in crusted blotches, then moss that starts on ledges and in cracks and hangs down from them
 float shelf=clamp(ledge+ld*4.+N.y*.6,0.,1.),lb=f3.g*.6+f2.b*.4,sf=min(.2,mp*1.5);float li=smoothstep(.80-.42*lv.r-sf,.86-.40*lv.r+sf,lb)*step(.02,lv.r)*(.55+.45*cl2);
 vec3 lc=mix(vec3(.36,.40,.27),vec3(.56,.55,.42),f4.r);lc=mix(lc,uCold>.5?vec3(.36,.38,.33):vec3(.62,.40,.09),smoothstep(.55,.66,f2.g)*.8);alb=mix(alb,lc,crag*li*.72);
 float mz=f1.g*.30+f3.r*.26+shelf*.30+f2.r*.20+crack*.10,mo=smoothstep(.98-.80*lv.g-sf*.5,1.12-.78*lv.g+sf*.5,mz+.12*f4.r)*step(.02,lv.g);
 moss=mix(vec3(.105,.175,.045),vec3(.33,.45,.115),f4.g*.55+shelf*.45);moss=mix(moss,vec3(.48,.50,.15),smoothstep(.55,.8,f3.g)*.5);
 alb=mix(alb,mossy(moss,f4.g*.6+f3.r*.4,f3.g)*(.75+.5*f4.r),crag*mo*(uCold>.5?.55+.4*smoothstep(.38,.5,f4.r*.5+f3.g*.5):.94));ao*=1.-crag*mo*.18*(1.-f4.r);bump*=1.-crag*mo*.35;}
else if(steep>.02){float st=nz(vec2(vW.y*.9+B.r*.35,(vW.x+vW.z)*.012)).r,s2=nz(vec2(vW.y*3.1,(vW.x-vW.z)*.03)).g;alb*=mix(1.,.62+.5*st+.25*s2,steep);bump.y+=(s2-.5)*.5*steep;}
alb=mix(alb,mix(alb*.80,ash(vec3(.50,.34,.225)),.35),trail*.75);if(det.r>.02)alb*=1.-.16*det.r*(.5+D.g);alb*=(1.-det.g*.2);ao*=1.-det.b*.62;
// Stones, half sunk, as many as there is rock
vec2 p=(vW.xz+vW.y*vec2(.8,.6))*2.6,pdx=dFdx(p),pdy=dFdy(p);float ro=(nz(p*.13).r-.5)*.34;
if(near_>0.&&mx.r>.05&&uScan<.5&&grass<.9){float top=0.,edge=.13,seen=1.;vec2 bo=vec2(0.);vec3 tint=vec3(0.);vec2 g0=floor(p-.5);
 for(int b=0;b<2;b++)for(int a=0;a<2;a++){vec2 id=g0+vec2(a,b);float q=h21(id+3.7);if(q>mx.r*(.8+.55*uGold)*(1.-trail)*(1.-crag))continue;float z=h21(id+9.1),rad=(.09+.33*z*z*(.6+mx.r*.6))*(1.+.45*uGold);vec2 o=p-id-.5-(vec2(h21(id+1.3),h21(id+5.9))-.5)*.55;float an=z*40.;o=mat2(cos(an),sin(an),-sin(an),cos(an))*o*vec2(1.,1.25+z*.4)+ro*rad*2.2;float e=1.-length(o)/rad;
  // How many stone-widths one pixel spans, across the stone in this direction
  float px1=(length(pdx)+length(pdy))/rad,px2=min(px1,(abs(dot(pdx,p-id-.5))+abs(dot(pdy,p-id-.5)))/(rad*max(length(p-id-.5),.02))),vis=1.-smoothstep(.35,1.3,px1);if(e+px2*.5>top&&vis>0.){top=e+px2*.5;edge=.13+px2;seen=vis;bo=(mat2(cos(an),-sin(an),sin(an),cos(an))*o)/rad;tint=mix(vec3(.27,.17,.135),vec3(.56,.40,.30),h21(id+7.7));}
  ao*=1.-.4*near_*vis*smoothstep(-.45,.0,e)*(1.-smoothstep(-.01-px2*.5,.01+px2*.5,e))*in_;}
 float m=smoothstep(0.,edge,top)*seen*near_*(1.-grass);tint=ash(tint)*(1.+.35*uAsh);alb=mix(alb,tint*(.75+.5*D.g),m);bump=mix(bump,vec3(bo.x,.0,bo.y)*.95,m);}
// Fallen leaves and crumbs
if(close>0.&&uScan<.5){vec4 L=nz(vW.xz*vec2(1.05,1.35)+.4);float lf=smoothstep(.70-mx.b*.42,.75-mx.b*.42,L.g)*smoothstep(.03,.25,mx.b)*close*(1.-grass*.6)*(1.-crag)*(1.-steep);alb=mix(alb,mix(vec3(.30,.155,.05),vec3(.55,.36,.13),L.r),lf*.8);float cr=smoothstep(.10,.05,nz(vW.xz*1.9).b)*org*near_*(1.-grass);alb*=1.-cr*.35;}
// Snow, going in patches as it melts: last out of the hollows, and never on a steep face
float wh=0.;if(uCold>.5){float sn=snowAt(vW);if(sn>.03){float lie=A.r*.34+B.g*.34+D.r*.20+.12*clamp(bump.y*.5+.5,0.,1.);wh=smoothstep(.80-.74*sn,.86-.72*sn,lie)*smoothstep(.60,.80,N.y+(B.r-.5)*.16+crag*(D.g-.5)*.25)*(1.-det.r*.85)*(1.-trail*.5);
 // In deep winter, rime clings even to steep faces
 alb=mix(alb,SNOW*.86,smoothstep(.55,1.,sn)*smoothstep(.30,.62,A.g*.5+B.r*.5)*.55*(1.-trail*.5));
 vec4 w1=nz(vW.xz*.16+vec2(A.r,B.r)*.3),w2=nz(vW.xz*.9);alb=mix(alb,SNOW*(.93+.10*w1.r),wh);bump=mix(bump,vec3(w1.r-w1.g,0.,w1.b-.5)*.28+vec3(w2.r-.5,0.,w2.g-.5)*.10*close,wh);ao=mix(ao,1.,wh*.7);grass*=1.-wh;org*=1.-wh;
 glow+=uSunCol*wh*step(.990,texture2D(uNoise,vW.xz*3.1,-1.).a)*near_*pow(max(dot(reflect(-V,normalize(vec3(fract(w2.a*9.)-.5,1.,fract(D.a*9.)-.5))),uSunDir),0.),8.)*.8;}}
// Tracks in the snow, then footprints
if(wh>.05&&dist<30.){float c=.10+.11*uPack,e=.045,h0=pressed(vW.xz,c);vec2 tl=vec2(pressed(vW.xz+vec2(e,0.),c)-h0,pressed(vW.xz+vec2(0.,e),c)-h0)/e;float sk=clamp((c-h0)*1.5,0.,.5)*wh;alb*=mix(vec3(1.),vec3(.62,.74,.92),sk*1.6);ao*=1.-sk*.6;bump-=vec3(tl.x,0.,tl.y)*.9*wh;}
if(dist<13.){vec2 fu=vW.xz/24.;float f=texture2D(uFeet,fu).r,fx=texture2D(uFeet,fu+vec2(.0025,0.)).r-f,fz=texture2D(uFeet,fu+vec2(0.,.0025)).r-f;float k=(1.-grass*.8)*smoothstep(13.,8.,dist)*(1.-wh);alb*=1.-f*.17*k;bump+=vec3(-fx,0.,-fz)*1.1*k;}
float wet=smoothstep(.10,.55,mx.a);wet=max(wet,uDamp*.55)*(1.-wh);alb*=1.-wet*.46*(1.-crag*.6);gloss=wet*.26*(1.-crag*.7)*(1.-grass)*smoothstep(.2,.7,B.g+wet*.4);
N=normalize(N+bump);soft=.22+grass*.4+wh*.3;through=grass*.12;
if(uScan>.5){vec3 s=texture2D(uMap,at).rgb;s=s*s;s=mix(vec3(dot(s,vec3(.3,.6,.1))),s,.74)*.82;alb=mix(s,alb,smoothstep(0.,14.,out_)*.75)*(.93+.14*D.r);float y=high(vW.xz);float ln=abs(fract(y*2.+.5)-.5)/max(fwidth(y*2.),.001);alb*=1.-.22*(1.-smoothstep(.6,1.6,ln))*in_*close;glow+=alb*.16*(1.-smoothstep(0.,14.,out_));}
// The spots a tool would touch, as soft discs of light
vec4 mk=texture2D(uMark,at);if(mk.a>.5&&in_>.5){vec2 c=fract(at*vec2(${W}.,${H}.))-.5;float r=length(c);float d=smoothstep(.46,.40,r)*(.30+.70*smoothstep(.27,.42,r));vec3 mc=mk.rgb*mk.rgb;alb=mix(alb,mc,d*.55);glow+=mc*d*(.32+.10*sin(uTime*2.6))*(.35+.65*(1.-uNight));}
${RING}`.replace('uniform', 'uniform'),
    }));
    mat.fragmentShader = mat.fragmentShader.replace('float h21(', HEIGHT_GLSL + 'float h21(');
    const grid = (nx, nz) => {
      const g = new THREE.BufferGeometry(),
        ix = new Uint32Array((nx - 1) * (nz - 1) * 6);
      let q = 0;
      for (let z = 0; z < nz - 1; z++)
        for (let x = 0; x < nx - 1; x++) {
          const a = z * nx + x;
          ix.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], q);
          q += 6;
        }
      for (const [n, s] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
      ])
        g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(nx * nz * s), s));
      g.setIndex(new THREE.BufferAttribute(ix, 1));
      return g;
    };
    // Far off, 4 x 4 cells become one fan of triangles. Fans on the edge of a block keep every edge vertex, so blocks always meet exactly.
    const coarse = (w, h) => {
      const cuts = (n) => {
          const o = [];
          for (let i = 0; i + 4 <= n - 1; i += 4) o.push(i);
          o.push(n - 1);
          return o;
        },
        X1 = cuts(w),
        Z1 = cuts(h),
        ix = [];
      for (let j = 0; j < Z1.length - 1; j++)
        for (let i = 0; i < X1.length - 1; i++) {
          const [a, b, c, d] = [X1[i], X1[i + 1], Z1[j], Z1[j + 1]],
            ring = [],
            line = (x, z, u, v, n, full) => {
              for (let k = 0; k < n; k += full ? 1 : n) ring.push((z + v * k) * w + x + u * k);
            };
          line(a, c, 0, 1, d - c, a === 0);
          line(a, d, 1, 0, b - a, d === h - 1);
          line(b, d, 0, -1, d - c, b === w - 1);
          line(b, c, -1, 0, b - a, c === 0);
          const mid = (c + 2) * w + a + 2;
          ring.forEach((v, k) => ix.push(mid, v, ring[(k + 1) % ring.length]));
        }
      return new THREE.BufferAttribute(new Uint32Array(ix), 1);
    };
    this.blocks = [];
    const BS = 64;
    for (let z = 0; z < NZ - 1; z += BS)
      for (let x = 0; x < NX - 1; x += BS) {
        if (NX - 1 - x < 8 || NZ - 1 - z < 8) continue;
        const w = NX - 1 - x < BS + 8 ? NX - x : BS + 1,
          h = NZ - 1 - z < BS + 8 ? NZ - z : BS + 1,
          m = new THREE.Mesh(grid(w, h), mat);
        m.receiveShadow = m.castShadow = true;
        m.renderOrder = 2;
        m.geometry.boundingSphere = new THREE.Sphere(
          new THREE.Vector3(toX((x + w / 2) / FINE), 0, toZ((z + h / 2) / FINE)),
          (Math.hypot(w, h) * CELL) / 2 + 4,
        );
        scene.add(m);
        this.blocks.push({ x, z, w, h, m, fine: m.geometry.index, far: coarse(w, h), isFar: false });
      }
    // The desert beyond: rings of ground from the edge of the plot out to the horizon
    this.rim = [];
    for (let x = 0; x < NX; x++) this.rim.push([x, 0]);
    for (let z = 1; z < NZ; z++) this.rim.push([NX - 1, z]);
    for (let x = NX - 2; x >= 0; x--) this.rim.push([x, NZ - 1]);
    for (let z = NZ - 2; z >= 0; z--) this.rim.push([0, z]);
    // Close to the plot there is a vertex for every one on its edge. Further out every fifth is enough, on many more rings, so cliffs keep their shape.
    this.rings = [0, 1.5, 4, 8, 13, 19, 26];
    {
      const R = this.rim.length,
        near = this.rings.length,
        M = (this.sparse = Math.floor((R - 1) / 5) + 1),
        rr = (this.ringsFar = []);
      for (let q = 28; q < 1000; q += Math.max(2, (q - 8) * 0.043)) rr.push(q);
      const pos = R * near + M * rr.length,
        ix = [];
      for (let k = 0; k < near - 1; k++)
        for (let j = 0; j < R - 1; j++) {
          const a = k * R + j;
          ix.push(a, a + 1, a + R, a + 1, a + R + 1, a + R);
        }
      const o = R * near,
        l = (near - 1) * R;
      for (let j = 0; j < M - 1; j++) {
        const e = j === M - 2 ? R - 1 : (j + 1) * 5;
        for (let i = j * 5; i < e; i++) ix.push(l + i, l + i + 1, o + j);
        ix.push(l + e, o + j + 1, o + j);
      }
      for (let k = 0; k < rr.length - 1; k++)
        for (let j = 0; j < M - 1; j++) {
          const a = o + k * M + j;
          ix.push(a, a + 1, a + M, a + 1, a + M + 1, a + M);
        }
      const g = new THREE.BufferGeometry();
      for (const [n, c] of [
        ['position', 3],
        ['normal', 3],
        ['uv', 2],
      ])
        g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(pos * c), c));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix), 1));
      this.far = new THREE.Mesh(g, mat);
      this.far.frustumCulled = false;
      this.far.receiveShadow = true;
      this.far.renderOrder = 2;
      scene.add(this.far);
    }
    this.buildWater(scene, grid);
    this.buildRocks(scene);
    this.buildGrass(scene);
  }
  buildWater(scene, grid) {
    // Which way the water runs and how fast (red, green), and how muddy it is (blue)
    this.stream = new Uint8Array(N * 4).fill(128);
    this.streamTex = dataTex(this.stream, W, H);
    this.vx = new Float32Array(N);
    this.vz = new Float32Array(N);
    const material = (outer) =>
      litMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uHigh: this.uni.uHigh, uFeet: this.uni.uFeet, uStream: { value: this.streamTex } },
        fhead:
          HEIGHT_GLSL +
          `uniform sampler2D uStream;
float ripple(vec2 p){float s=0.;for(int i=0;i<2;i++){vec2 q=p*(1.3+float(i)*.7)+float(i)*7.3,c=floor(q);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5),t=fract(uTime*.9+h);vec2 o=fract(q)-.5-(vec2(h,fract(h*7.))-.5)*.4;float r=length(o);s+=sin((r-t*.45)*55.)*smoothstep(.06,0.,abs(r-t*.45))*(1.-t);}return s;}`,
        frag: `{vec3 f=normalize(cross(dFdx(vW),dFdy(vW)));if(abs(f.y)<.94)discard;} // water lies nearly level, or it isn't there
${outer === 'sea' ? 'if(abs(vW.x)<uSize.x*.5-1.&&abs(vW.z)<uSize.y*.5-1.)discard;' : ''}float dep=${outer === 'sea' ? 'vW.y-vUv.x' : outer ? 'vUv.x' : 'vW.y-high(vW.xz)'};if(dep<-.02)discard;vec2 q=vW.xz;float t=uTime;vec4 a=nz(q*.09+vec2(-t*.011,t*.006)),b=nz(q*.23+vec2(-t*.022,-t*.013)),c2=nz(q*.71+vec2(-t*.05,t*.03));
float wv=.35+.65*texture2D(uWind,vW.xz/uSize+.5).r;vec2 e=(vec2(a.r-a.g,b.r-b.g)*.35+vec2(b.g-.5,c2.r-.5)*.16)*wv*.42;e+=vec2(ripple(q),ripple(q+3.1))*.10*uStorm;
// A current carries its own ripples along. Two sets take turns, so they never stretch.
vec4 st=texture2D(uStream,q/uSize+.5);vec2 fv=(st.rg-.502)*2.;float sp=length(fv),p1=fract(t*.3),p2=fract(t*.3+.5),turn=abs(p1*2.-1.);
vec2 qs=vec2(dot(q,fv),dot(q,vec2(-fv.y,fv.x)))/max(sp,.04);vec4 s1=nz((q-fv*7.*p1)*.55),s2=nz((q-fv*7.*p2)*.55+.37);vec4 cur=mix(s1,s2,turn);
float run=smoothstep(.05,.5,sp);e+=(cur.rg-.5)*run*.34;N=normalize(vec3(e.x,1.,e.y));
// Ice: it holds still, whitens towards the shore and cracks across
float ice=0.,ck=0.;if(uCold>.5){float sn=snowAt(vW);if(sn>.1){ice=smoothstep(.16,.26,sn+(a.b-.5)*.10);N=normalize(mix(N,vec3((b.r-b.g)*.05,1.,(b.b-.5)*.05),ice));vec4 i1=nz(q*.045),i2=nz(q*.13+.2);ck=smoothstep(.016,.004,abs(i1.r-.5)*(.6+i2.g))+smoothstep(.02,.004,abs(i2.b-.5))*.45;}}
float fr=.03+.97*pow(1.-max(dot(N,V),0.),4.2);float d=clamp(dep/1.1,0.,1.);vec3 body=mix(vec3(.16,.30,.24),vec3(.018,.095,.115),smoothstep(0.,1.,d));body=mix(body,vec3(.30,.19,.105),st.b*.8); // floods come down brown
vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sk=skyTone(R);float cl=smoothstep(.45,.7,nz(R.xz/(R.y+.2)*.045+uDrift*.00055).r)*uCloudy;sk=mix(sk,uSunCol*.28+uSkyCol*.5,cl*.7);
float sh2=sunMask();vec3 col=body*(uSkyCol*.9+uSunCol*(.35+.3*max(uSunDir.y,0.))*sh2);
col=mix(col,sk,fr);col+=uSunCol*sh2*pow(max(dot(R,uSunDir),0.),420.)*7.;col+=uSunCol*sh2*pow(max(dot(R,uSunDir),0.),40.)*.12;
col+=(lamp(uLampA,vW,N)+lamp(uLampB,vW,N))*(.12+fr);
if(ice>0.){vec4 f1=nz(q*.07+.5),f2=nz(q*.6);float dust=smoothstep(.50,.62,f1.r*.7+f2.g*.3+.10*snowAt(vW))*.9+smoothstep(.55,.1,dep)*.6;vec3 lit=uSkyCol*.9+uSunCol*(.25+.45*max(uSunDir.y,0.))*sh2,
 iceC=mix(mix(vec3(.10,.24,.30),vec3(.26,.42,.47),f2.r*.5+f1.g*.5)*lit,sk,fr*.8);iceC=mix(iceC,vec3(.66,.76,.82)*lit,min(1.,ck)*.5);iceC=mix(iceC,SNOW*lit,clamp(dust,0.,1.)*.9);iceC+=uSunCol*sh2*pow(max(dot(R,uSunDir),0.),60.)*.25*(1.-dust);col=mix(col,iceC,ice);}
float shore=smoothstep(.10,.0,dep+(b.r-.5)*.08);col=mix(col,(uSunCol*.3+uSkyCol*.8)*.9,shore*.38*smoothstep(.35,.6,c2.g)*(1.-ice));
float foam=smoothstep(.56,.74,cur.b*.6+c2.r*.4)*smoothstep(.22,.8,sp)*(1.-.6*d);col=mix(col,(uSunCol*.34*sh2+uSkyCol*.85)*.95,foam*.5);
gl_FragColor=vec4(air(col,vW),clamp(smoothstep(-.01,.05,dep)*mix(.62,.94,max(d,st.b*.7))+fr*.4+foam*.2+ice*.4,0.,1.)*${outer ? '1.' : '(1.-.85*uScan*uFlat)'});return;`, // on a scanned map it must not hide the colours
      });
    this.waterMat = material(false);
    this.water = new THREE.Mesh(grid(W, H), this.waterMat);
    this.water.frustumCulled = false;
    this.water.receiveShadow = true;
    this.water.renderOrder = 2;
    scene.add(this.water);
    // The river beyond the plot: a ribbon along the wash on each side. Its depth is in uv.x.
    this.beyond = [-1, 1].map((side) => {
      const m = new THREE.Mesh(grid(REACHES, 9), side < 0 ? (this.outerMat = material(true)) : this.outerMat);
      m.frustumCulled = false;
      m.renderOrder = 2;
      m.visible = false;
      m.userData.side = side;
      scene.add(m);
      return m;
    });
    // The sea outside the plot, out to the horizon. uv.x holds how high the ground is under each point
    const M = 150;
    this.ocean = new THREE.Mesh(grid(M, M), null);
    this.ocean.frustumCulled = false;
    this.ocean.renderOrder = 2;
    this.ocean.visible = false;
    this.ocean.userData.mat = () => material('sea');
    this.ocean.userData.M = M;
    scene.add(this.ocean);
    this.level = new Float32Array(N);
    this.goal = new Float32Array(N); // where each point of the surface is heading
    this.low = new Float32Array(N); // lowest point of each tile
    this.mid = new Float32Array(N); // and its average height
  }
  // Wind-worn boulders: smooth shapes, banded colour, moss on top once the land is alive
  buildRocks(scene) {
    const shape = (seed, detail) => {
      const r = rng(seed),
        g = new THREE.IcosahedronGeometry(1, detail),
        p = g.attributes.position,
        s = Array.from({ length: 9 }, () => r() * 6.28),
        flat = [1, 0.62 + r() * 0.2, 0.8 + r() * 0.25],
        cuts = Array.from({ length: 5 }, () => {
          const v = new THREE.Vector3(r() - 0.5, r() - 0.35, r() - 0.5).normalize();
          return [v, 0.62 + r() * 0.25];
        }),
        v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize();
        const n =
          Math.sin(v.x * 2.3 + s[0]) * Math.sin(v.y * 2.1 + s[1]) * 0.5 +
          Math.sin(v.z * 3.4 + s[2] + v.x) * 0.3 +
          Math.sin(v.x * 6.1 + s[3]) * Math.sin(v.z * 5.7 + s[4]) * 0.13;
        v.multiplyScalar(1 + n * 0.2);
        for (const [c, d] of cuts) {
          const o = v.dot(c) - d;
          if (o > 0) v.addScaledVector(c, -o * 0.84);
        }
        v.y += Math.sin(v.y * 17 + s[5]) * 0.012;
        p.setXYZ(i, v.x * flat[0], v.y * flat[1] + 0.16, v.z * flat[2]);
      }
      g.deleteAttribute('normal');
      g.deleteAttribute('uv');
      const k = 1e4,
        seen = new Map(),
        idx = [],
        P = [];
      for (let i = 0; i < p.count; i++) {
        const key = `${Math.round(p.getX(i) * k)},${Math.round(p.getY(i) * k)},${Math.round(p.getZ(i) * k)}`;
        let j = seen.get(key);
        if (j === undefined) {
          j = P.length / 3;
          seen.set(key, j);
          P.push(p.getX(i), p.getY(i), p.getZ(i));
        }
        idx.push(j);
      }
      const o = new THREE.BufferGeometry();
      o.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
      o.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
      o.setIndex(idx);
      o.computeVertexNormals();
      return o;
    };
    this.rockMat = litMaterial({ uniforms: { uCov: this.uni.uCov }, fhead: 'uniform sampler2D uCov;', frag: Ground.stone });
    this.rockKinds = [5, 23, 41, 67].map((s) => {
      // Smooth up close, simple when it is only a few pixels across
      return [4, 1].map((detail) =>
        crowd(scene, shape(s, detail), this.rockMat, 130 + GRAVEL / 4, false, { castShadow: true, receiveShadow: true }),
      );
    });
    const r = rng(12);
    this.rockAt = Array.from({ length: 520 }, (_, i) => {
      const inside = i < 260;
      let x = r() * W,
        y = r() * H;
      if (!inside) {
        const a = r() * 6.28,
          d = 60 + r() ** 1.6 * 190;
        x = W / 2 + Math.cos(a) * d;
        y = H / 2 + Math.sin(a) * d;
        if (x > -2 && x < W + 2 && y > -2 && y < H + 2) x += W;
      }
      if (Math.hypot(x - W / 2, y - H / 2) < 7) x += 11;
      return [x, y, 0.1 + r() ** 4 * (inside ? 0.95 : 7), r() * 6.28, r()];
    });
    this.rockAt.forEach((k, i) => k.push(i % 4));
    this.rock0 = this.rockAt;
    this.rockPose = new Float32Array((this.rockAt.length + GRAVEL) * 16);
    this.rockWait = 0;
  }
  /* A carpet of short grass and small flowers around you. It follows the green map, so it thickens as the land recovers. */
  buildGrass(scene) {
    const g = new PlantGeo(rng(5), 1),
      f = new PlantGeo(rng(6), 1), // the flower that one tuft in five has
      a = col('#46602a'),
      b = col('#a4b256');
    for (let i = 0; i < 6; i++) {
      const k = i * 2.4;
      g.blade(
        Math.cos(k) * 0.09 * (i > 0),
        0,
        Math.sin(k) * 0.09 * (i > 0),
        k + g.r(),
        g.rand(0.13, 0.27),
        g.rand(0.05, 0.16),
        0.013,
        a,
        b,
        { seg: 2, droop: 0.5 },
      );
    }
    f.blade(0, 0, 0, 1, 0.27, 0.02, 0.008, a, b, { seg: 2, kind: 5 });
    for (let i = 0; i < 5; i++) {
      const t = i * 1.2566;
      const c = col('#fff'),
        o = [0, 1, 2, 3].map((j) => {
          const q = [
            [0, 0],
            [0.022, 0.011],
            [0.034, 0],
            [0.022, -0.011],
          ][j];
          return f.v(
            Math.cos(t) * q[0] - Math.sin(t) * q[1],
            0.27 + (j ? 0.006 : 0),
            Math.sin(t) * q[0] + Math.cos(t) * q[1],
            0,
            1,
            0,
            j ? c : col('#ffd76a'),
            0.1,
            0.1,
            7,
            1,
            1,
          );
        });
      f.i.push(o[0], o[2], o[1], o[0], o[3], o[2]);
    }
    const n = 26000,
      r = rng(9),
      off = new Float32Array(n * 4),
      some = [];
    for (let i = 0; i < n * 4; i++) off[i] = r();
    for (let i = 0; i < n * 4; i += 20) {
      off[i + 3] = 0.8 + off[i + 3] * 0.2;
      some.push(...off.subarray(i, i + 4));
    }
    this.grassMat = litMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uCov: this.uni.uCov,
        uMix: this.uni.uMix,
        uHigh: this.uni.uHigh,
        uDetail: this.uni.uDetail,
        uReach: { value: 34 },
        uFwd: { value: new THREE.Vector2() },
      },
      head: `attribute vec3 aK,color;attribute vec4 aOff;uniform sampler2D uCov,uMix,uDetail;uniform float uReach;uniform vec2 uFwd;varying vec3 vC;varying vec2 vQ;\n${HEIGHT_GLSL}${WINDY}`,
      vert: `vec2 mid=uEye.xz+uFwd*uReach*.28,g=mid+mod(aOff.xy*uReach-mid+uReach*.5,uReach)-uReach*.5;vec2 at=g/uSize+.5;vec4 bn=nz(g*.057+.3),dn=nz(g*.31);vec4 cv=texture2D(uCov,at+(bn.rg-.5)*1.5/uSize),mx=texture2D(uMix,at);
float want=cv.r*1.25+(dn.r-.5)*.55+(bn.g-.5)*.35,k=smoothstep(.34+aOff.z*.36,.60+aOff.z*.36,want);if(at.x<.003||at.y<.003||at.x>.997||at.y>.997)k=0.;k*=1.-smoothstep(.2,.5,cv.a);if(uCold>.5)k*=1.-smoothstep(.25,.6,snowAt(vec3(g.x,0.,g.y)));
float d=length(g-mid);k*=1.-uScan*.7;{vec4 dt=texture2D(uDetail,at);k*=1.-.8*smoothstep(.1,.6,dt.a);k*=1.-smoothstep(.2,.6,dt.r);}k*=smoothstep(uReach*.5,uReach*.36,d);bool fl=aK.x>4.5;if(fl)k*=step(.45,cv.r);
if(k<.01){w=vec4(g.x,-900.,g.y,1.);vC=vec3(0.);vQ=vec2(0.);}else{      // nothing grows here: skip the rest
float an=aOff.w*40.,c=cos(an),s=sin(an);vec3 p=position;p.xz=mat2(c,s,-s,c)*p.xz;float tall=(.7+.85*aOff.z)*(.75+.6*cv.r);p*=vec3(1.1,tall,1.1)*k;if(fl&&k>0.)p*=1.25;
w=vec4(g.x+p.x,high(g)+p.y-.012,g.y+p.z,1.);float gu=gust(g),ph=uTime*.6-g.x*.45-g.y*.13;w.x+=(gu*.55*(.6+.4*sin(ph))+.02*sin(uTime*.7+an))*p.y;w.z+=gu*.2*sin(ph*.7)*p.y;{vec2 q=w.xz-uEye.xz;float r=length(q);w.xz+=q/(r+.01)*smoothstep(1.1,.15,r)*p.y*1.3;w.y-=p.y*smoothstep(.8,.1,r)*.45;}
wn=normalize(vec3(0.,1.,0.)+vec3(mat2(c,s,-s,c)*normal.xz,0.).xzy*.35);vC=color;float dry=smoothstep(.45,.15,mx.a*2.2+bn.g*.4);vC=mix(vC,vC*vec3(1.6,1.18,.8),dry*.6);vC=mix(vC,mix(vec3(.30,.22,.07),vec3(.72,.54,.24),aK.y),uGold*(.72+.28*bn.r));vC*=.75+.5*dn.g;
if(aK.x>6.5){float h=fract(aOff.w*173.);vC=color*(h<.3?vec3(1.,.82,.30):h<.55?vec3(1.,.93,.88):h<.8?vec3(.98,.52,.70):vec3(.66,.56,1.));}vQ=vec2(aK.x,aK.y);}`,
      fhead: 'varying vec3 vC;varying vec2 vQ;',
      frag: 'alb=vC;ao=mix(.42,1.,vQ.y);soft=.75;through=.7*vQ.y;',
    });
    this.grass = new THREE.Group();
    for (const [shape, at] of [
      [g, off],
      [f, new Float32Array(some)],
    ]) {
      const base = shape.done(),
        geo = new THREE.InstancedBufferGeometry();
      for (const k in base.attributes) geo.setAttribute(k, base.attributes[k]);
      geo.setIndex(base.index);
      geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(at, 4));
      const m = new THREE.Mesh(geo, this.grassMat);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.renderOrder = 1;
      this.grass.add(m);
    }
    scene.add(this.grass);
  }
  // How many tufts of grass to draw
  turf(n) {
    this.grass.children.forEach((m, k) => (m.geometry.instanceCount = k ? n / 5 : n));
  }
  use(world) {
    this.world = world;
    this.farDone = false;
    this.scatter();
    this.shape();
    this.vx.fill(0);
    this.vz.fill(0);
    this.pools();
    this.ripple(9);
  }
  // Ground height in metres at a fractional tile position
  height(tx, ty, F = this.top) {
    const x = clamp(tx * FINE - 0.5, 0, FW - 1),
      y = clamp(ty * FINE - 0.5, 0, FH - 1),
      i = Math.min(FW - 2, x | 0),
      j = Math.min(FH - 2, y | 0),
      a = x - i,
      b = y - j,
      p = j * FW + i;
    return (F[p] * (1 - a) + F[p + 1] * a) * (1 - b) + (F[p + FW] * (1 - a) + F[p + FW + 1] * a) * b;
  }
  // Dunes beyond the plot: long gentle backs, steeper on the side away from the wind
  // h: the height of the landform there, if it is known already
  outside(x, z, h) {
    const d = Math.max(Math.abs(x) - (W * T) / 2, Math.abs(z) - (H * T) / 2, 0);
    if (!d) return 0;
    const L = this.world.terrain;
    if (L) {
      const s = smooth(0, 3, d),
        e = this.height(toTX(x), toTY(z));
      return ((h ?? L.h(x, z)) - e) * s + Math.max(0, d - 260) * 0.012;
    }
    const k = smooth(4, 95, d),
      u = x * 0.021 + Math.sin(z * 0.017) * 1.5,
      s = u - Math.floor(u),
      dune = s < 0.68 ? s / 0.68 : (1 - s) / 0.32,
      e = dune * dune * (3 - 2 * dune);
    return (e * (6 + 4 * Math.sin(z * 0.013 + 2)) + Math.sin(x * 0.061 + z * 0.04) * 1.1) * k + Math.max(0, d - 260) * 0.012;
  }
  // Only what has changed since you landed, without the landform
  rise(x, z) {
    return this.height(toTX(x), toTY(z), this.world.fine);
  }
  at(x, z, h) {
    return this.height(toTX(x), toTY(z)) + this.outside(x, z, h);
  }
  // Whether the ground in a box has moved far enough to see since it was last drawn, or its marks have faded that far
  differs([x0, y0, x1, y1]) {
    const { top, detail: D } = this,
      { fine: F, base: B, loose, cut, tread } = this.world;
    for (let y = y0 * FINE; y < (y1 + 1) * FINE; y++)
      for (let c = y * FW + x0 * FINE, end = y * FW + (x1 + 1) * FINE; c < end; c++)
        if (
          Math.abs(F[c] + B[c] - top[c]) > 0.01 ||
          Math.abs(loose[c] * 255 - D[c * 4]) > 14 ||
          Math.abs(cut[c] * 255 - D[c * 4 + 1]) > 14 ||
          Math.abs(tread[c] - D[c * 4 + 3]) > 14
        )
          return true;
    return false;
  }
  patch(box) {
    const { NX, NZ, detail: D } = this,
      w = this.world,
      F = w.fine,
      x0 = Math.max(0, box[0] * FINE - 3),
      y0 = Math.max(0, box[1] * FINE - 3),
      x1 = Math.min(FW - 1, box[2] * FINE + FINE + 2),
      y1 = Math.min(FH - 1, box[3] * FINE + FINE + 2);
    const cx = (v) => (v < 0 ? 0 : v >= FW ? FW - 1 : v),
      cy = (v) => (v < 0 ? 0 : v >= FH ? FH - 1 : v) * FW;
    const Q0 = this.top,
      G0 = w.base;
    for (let y = y0 && y0 - 1; y <= Math.min(FH - 1, y1 + 1); y++)
      for (let c = y * FW + (x0 && x0 - 1), e = y * FW + Math.min(FW - 1, x1 + 1); c <= e; c++) Q0[c] = F[c] + G0[c];
    this.highTex.needsUpdate = true;
    for (const { x: bx, z: bz, w: bw, h: bh, m } of this.blocks) {
      if (bx > x1 + 1 || bz > y1 + 1 || bx + bw <= x0 || bz + bh <= y0) continue;
      const p = m.geometry.attributes.position,
        n = m.geometry.attributes.normal,
        P = p.array,
        Q = n.array;
      for (let z = Math.max(bz, y0 ? y0 + 1 : 0), ze = Math.min(bz + bh - 1, y1 === FH - 1 ? NZ - 1 : y1 + 1); z <= ze; z++)
        for (let x = Math.max(bx, x0 ? x0 + 1 : 0), xe = Math.min(bx + bw - 1, x1 === FW - 1 ? NX - 1 : x1 + 1); x <= xe; x++) {
          const i = ((z - bz) * bw + x - bx) * 3,
            X1 = cx(x - 1),
            Y1 = cy(z - 1);
          P[i] = toX(this.edge(x, NX, W));
          P[i + 1] = Q0[Y1 + X1];
          P[i + 2] = toZ(this.edge(z, NZ, H));
          const dx = (Q0[Y1 + cx(x - 2)] - Q0[Y1 + cx(x)]) / (2 * CELL),
            dz = (Q0[cy(z - 2) + X1] - Q0[cy(z) + X1]) / (2 * CELL),
            l = Math.sqrt(dx * dx + 1 + dz * dz);
          Q[i] = dx / l;
          Q[i + 1] = 1 / l;
          Q[i + 2] = dz / l;
        }
      p.needsUpdate = n.needsUpdate = true;
    }
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = y * FW + x,
          o = c * 4,
          h = F[c],
          a1 = y * FW + cx(x - 3),
          a2 = y * FW + cx(x + 3),
          a3 = cy(y - 3) + x,
          a4 = cy(y + 3) + x,
          sunk = (F[a1] + F[a2] + F[a3] + F[a4]) / 4 - h + clamp((G0[a1] + G0[a2] + G0[a3] + G0[a4]) / 4 - G0[c], -1, 1.6) * 0.34;
        D[o] = w.loose[c] * 255;
        D[o + 1] = w.cut[c] * 255;
        D[o + 2] = clamp(sunk * 0.75) * 255;
        D[o + 3] = w.tread[c];
      }
    this.detailTex.needsUpdate = true;
    this.moved = true;
    if (!x0 || !y0 || x1 === FW - 1 || y1 === FH - 1) this.skirt();
    this.boulders(box);
  }
  detailNear(x, z, reach) {
    for (const b of this.blocks) {
      const x0 = toX(b.x / FINE),
        z0 = toZ(b.z / FINE),
        d = Math.hypot(Math.max(x0 - x, 0, x - x0 - b.w * CELL), Math.max(z0 - z, 0, z - z0 - b.h * CELL)),
        far = d > reach * (b.craggy ? 1.9 : 1) + (b.isFar ? 0 : 4);
      if (far !== b.isFar) {
        b.isFar = far;
        b.m.castShadow = !far;
        b.m.geometry.setIndex(far ? b.far : b.fine);
      }
    }
  }
  edge(k, n, tiles) {
    return k === 0 ? 0 : k === n - 1 ? tiles : (k - 0.5) / FINE;
  }
  shape() {
    this.patch([0, 0, W - 1, H - 1]);
    for (const b of this.blocks) {
      let lo = 99,
        hi = -99,
        n = 0;
      for (let y = b.z; y < b.z + b.h - 2; y += 2)
        for (let x = b.x; x < b.x + b.w - 2; x += 2) {
          const c = Math.min(FH - 1, y) * FW + Math.min(FW - 1, x),
            h = this.top[c];
          if (h < lo) lo = h;
          if (h > hi) hi = h;
          n += this.world.bed[c];
        }
      b.craggy = n > 14;
      const s = b.m.geometry.boundingSphere;
      s.center.y = (lo + hi) / 2;
      s.radius = Math.hypot((Math.hypot(b.w, b.h) * CELL) / 2, (hi - lo) / 2 + 3);
    }
  }
  // Fallen rocks gather at the foot of cliffs; the rest lie about in the open
  scatter() {
    const w = this.world,
      r = rng(w.seed ^ 0x99),
      foot = [];
    if (!w.flat)
      for (let y = 3; y < FH - 3; y += 2)
        for (let x = 3; x < FW - 3; x += 2) {
          const c = y * FW + x;
          if (!w.bed[c] && [3, -3, 3 * FW, -3 * FW].some((d) => w.bed[c + d] && w.base[c + d] > w.base[c] + 0.5)) foot.push(c);
        }
    this.rockAt = this.rock0.map((k, i) => {
      k = k.slice();
      if (i < 210 && foot.length) {
        const c = foot[(r() * foot.length) | 0];
        k[0] = ((c % FW) + r() * 2) / FINE;
        k[1] = (((c / FW) | 0) + r() * 2) / FINE;
        k[2] = 0.16 + r() ** 3 * 1.25;
      }
      return k;
    });
    // The stony plain has many more, in loose fields
    if (w.bio.arid)
      for (let i = 0, x = 0, y = 0, wide = 1; i < GRAVEL; i++) {
        if (i % 13 === 0) [x, y, wide] = [r() * (W + 50) - 25, r() * (H + 50) - 25, 1.5 + r() * 5];
        const a = r() * 6.28,
          d = wide * Math.sqrt(r()),
          at = [x + Math.cos(a) * d, y + Math.sin(a) * d];
        if (Math.hypot(at[0] - W / 2, at[1] - H / 2) < 5) at[0] += 9;
        this.rockAt.push([...at, 0.11 + r() ** 3 * (i % 13 ? 0.7 : 1.9), r() * 6.28, r(), i % 4]);
      }
  }
  skirt() {
    const f = this.far.geometry,
      F = f.attributes.position.array,
      R = this.rim.length,
      near = this.rings.length,
      M = this.sparse,
      all = !this.farDone,
      L = this.world.terrain,
      h = (this.landform ||= new Float32Array(F.length / 3)); // the landform out there never changes, and is slow to work out
    const put = (i, j, d) => {
      const [a, b] = this.rim[j],
        x = toX(this.edge(a, this.NX, W)),
        z = toZ(this.edge(b, this.NZ, H)),
        l = Math.hypot(x, z),
        X1 = x + (x / l) * d,
        Z1 = z + (z / l) * d;
      F[i * 3] = X1;
      if (all && L) h[i] = L.h(X1, Z1);
      F[i * 3 + 1] = this.at(X1, Z1, h[i]);
      F[i * 3 + 2] = Z1;
    };
    for (let k = 0; k < (all ? near : 3); k++) for (let j = 0; j < R; j++) put(k * R + j, j, this.rings[k]);
    if (all)
      this.ringsFar.forEach((d, k) => {
        for (let j = 0; j < M; j++) put(R * near + k * M + j, j === M - 1 ? R - 1 : j * 5, d);
      });
    f.attributes.position.needsUpdate = true;
    if (all) {
      this.farDone = true;
      f.computeVertexNormals();
      const q = f.attributes.normal.array,
        join = (a, b) => {
          for (let c = 0; c < 3; c++) q[a * 3 + c] = q[b * 3 + c] = (q[a * 3 + c] + q[b * 3 + c]) / 2;
        };
      for (let k = 0; k < near; k++) join(k * R, k * R + R - 1);
      for (let k = 0; k < this.ringsFar.length; k++) join(R * near + k * M, R * near + k * M + M - 1);
      // The first ring takes the slope of the plot it meets
      const cx = (v) => clamp(v, 0, FW - 1),
        cy = (v) => clamp(v, 0, FH - 1) * FW,
        Q = this.top;
      this.rim.forEach(([a, b], j) => {
        const X1 = cx(a - 1),
          Y1 = cy(b - 1),
          dx = (Q[Y1 + cx(a - 2)] - Q[Y1 + cx(a)]) / (2 * CELL),
          dz = (Q[cy(b - 2) + X1] - Q[cy(b) + X1]) / (2 * CELL),
          l = Math.hypot(dx, 1, dz);
        q[j * 3] = dx / l;
        q[j * 3 + 1] = 1 / l;
        q[j * 3 + 2] = dz / l;
      });
      f.attributes.normal.needsUpdate = true;
    }
  }
  boulders([x0, y0, x1, y1]) {
    const m = new THREE.Matrix4(),
      e = new THREE.Euler(),
      qn = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      s = new THREE.Vector3();
    this.rockAt.forEach(([x, y, z, a, w], n) => {
      const inside = x >= 0 && y >= 0 && x < W && y < H;
      // Those outside the plot never move
      if (inside ? x < x0 - 1 || y < y0 - 1 || x > x1 + 2 || y > y1 + 2 : x0 || y0 || x1 < W - 1 || y1 < H - 1) return;
      if (inside && this.world.flat) z *= 0.35 + this.world.stone0[(y | 0) * W + (x | 0)] * 1.7;
      v.set(
        toX(x),
        Math.min(
          this.at(toX(x), toZ(y)),
          this.at(toX(x) + z, toZ(y)),
          this.at(toX(x) - z, toZ(y)),
          this.at(toX(x), toZ(y) + z),
          this.at(toX(x), toZ(y) - z),
        ) -
          z * 0.12,
        toZ(y),
      );
      m.compose(v, qn.setFromEuler(e.set(w * 0.3, a, w * 0.2)), s.set(z, z * (0.75 + w * 0.5), z));
      m.toArray(this.rockPose, n * 16);
    });
    this.rockWait = 0;
  }
  // Now and then: which boulders are near enough to need their full shape
  sortRocks(dt, eye) {
    if ((this.rockWait -= dt) > 0) return;
    this.rockWait = 0.5;
    const P = this.rockPose,
      m4 = new THREE.Matrix4(),
      v = new THREE.Vector3();
    for (const K of this.rockKinds) K[0].count = K[1].count = 0;
    this.rockAt.forEach((k, n) => {
      const o = n * 16,
        far = Math.hypot(P[o + 12] - eye.x, P[o + 13] - eye.y, P[o + 14] - eye.z),
        m = this.rockKinds[k[5]][k[2] < far * 0.016 ? 1 : 0],
        s = clamp((k[2] / far - 0.0022) / 0.002); // a pebble a pixel wide only twinkles, so it sinks away before that
      if (!s) return;
      m4.fromArray(P, o);
      if (s < 1) m4.scale(v.setScalar(s));
      m4.toArray(m.instanceMatrix.array, m.count++ * 16);
    });
    for (const K of this.rockKinds)
      for (const m of K) {
        m.visible = m.count > 0;
        m.instanceMatrix.needsUpdate = true;
      }
  }
  // Water finds its level among the fine cells, so a small pit holds a small pool
  pools() {
    const w = this.world,
      L = this.level,
      P = this.goal;
    let any = false;
    const F = this.top,
      h = (this._h16 ||= new Float32Array(FINE * FINE));
    if (this.moved)
      for (let i = 0; i < N; i++) {
        const base = ((i / W) | 0) * FINE * FW + (i % W) * FINE;
        let low = F[base],
          sum = low;
        for (let k = 1; k < 16; k++) {
          const f = F[base + (k >> 2) * FW + (k & 3)];
          sum += f;
          if (f < low) low = f;
        }
        this.low[i] = low;
        this.mid[i] = sum / 16;
      }
    this.moved = false;
    for (let i = 0; i < N; i++) {
      L[i] = NaN;
      if (w.pool[i] < 2.5 || w.cliff[i] > 0.3) continue; // water on a ledge runs off, it doesn't stand
      const o = ((i / W) | 0) * FINE * FW + (i % W) * FINE;
      for (let k = 0; k < h.length; k++) h[k] = F[o + (k >> 2) * FW + (k & 3)];
      h.sort();
      let left = (w.pool[i] / 200) * h.length,
        y = h[0],
        k = 1;
      for (; k < h.length; k++) {
        const need = (h[k] - y) * k;
        if (need >= left) break;
        left -= need;
        y = h[k];
      }
      y += left / k;
      if (w.pool[i] > 7 || y - h[0] > 0.14) {
        L[i] = y;
        any = true;
      }
    }
    for (let i = 0; i < N; i++) {
      if (!any) {
        P[i] = this.low[i] - 0.5;
        continue;
      }
      const x = i % W,
        y = (i / W) | 0;
      let v = L[i];
      if (v !== v) {
        // The water next to this tile: the lowest that stands above its lowest point, so a puddle on a ledge never spreads over the river below
        v = -1e9;
        let near = 1e9;
        const low = this.low[i];
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const X1 = x + a,
              Y1 = y + b;
            if (X1 < 0 || Y1 < 0 || X1 >= W || Y1 >= H) continue;
            const l = L[Y1 * W + X1];
            if (l > v) v = l;
            if (l > low && l < near) near = l;
          }
        if (near < 1e8) v = near;
        // On a bank the surface runs on level, and the shape of the ground draws the shoreline. Lower dry ground, such as behind a dam, keeps it buried.
        const bank = !w.wall[i] && (this.mid[i] > v - 0.04 || (w.cliff[i] > 0.3 && v - low < 1.6));
        v = v < -1e8 ? low - 0.5 : bank ? v : Math.min(v, low - 0.05);
      }
      P[i] = v;
    }
    this.water.visible = this.wetNow = any;
    this.current();
  }
  // The current, smoothed so it never flickers
  current() {
    const w = this.world,
      { stream: S, vx, vz } = this,
      down = w.source?.length && w.mouth.length ? (w.mouth[0] % W ? 1 : -1) : 0,
      mud = clamp(w.surge * 0.8) * 255;
    for (let i = 0; i < N; i++) {
      let a = 0,
        b = 0;
      if (w.pool[i] > 2) {
        const k = 7 / (w.pool[i] + 12);
        a = (w.fx[i] + (i % W ? w.fx[i - 1] : 0)) * 0.5 * k;
        b = (w.fy[i] + (i >= W ? w.fy[i - W] : 0)) * 0.5 * k;
        if (down && w.gravel[i] > 0.3) {
          const x = toX((i % W) + 0.5);
          a += down * 0.2;
          b += down * 0.2 * clamp((w.terrain.wash(x + 2) - w.terrain.wash(x - 2)) / 4, -1.5, 1.5);
        }
      }
      vx[i] += (clamp(a, -1, 1) - vx[i]) * 0.2;
      vz[i] += (clamp(b, -1, 1) - vz[i]) * 0.2;
      S[i * 4] = 128 + vx[i] * 127;
      S[i * 4 + 1] = 128 + vz[i] * 127;
      S[i * 4 + 2] = w.gravel[i] > 0.05 ? mud : 0;
    }
    this.streamTex.needsUpdate = true;
  }
  // Eases the surface towards its level, every frame, so floods rise instead of jumping
  ripple(dt) {
    if (this.world.bio.sea) {
      this.offshore();
      const y = this.world.tide();
      this.ocean.position.y +=
        (y - this.ocean.position.y) * (Math.abs(y - this.ocean.position.y) > 0.3 ? 1 : Math.min(1, dt * 3.2));
    } else this.ocean.visible = false;
    if (!this.wetNow && !this.moving) return;
    const p = this.water.geometry.attributes.position,
      n = this.water.geometry.attributes.normal,
      P = p.array,
      G = this.goal,
      k = Math.min(1, dt * 3.2);
    if (!this.laid)
      for (let i = 0; i < N; i++) {
        P[i * 3] = toX((i % W) + 0.5);
        P[i * 3 + 2] = toZ(((i / W) | 0) + 0.5);
        n.array[i * 3 + 1] = 1;
        n.needsUpdate = this.laid = true;
      }
    for (let i = 0; i < N; i++) P[i * 3 + 1] += (G[i] - P[i * 3 + 1]) * k;
    p.needsUpdate = true;
    this.moving = this.wetNow;
    this.reaches();
  }
  // Lays the sea around a coast, closely near the plot and in ever larger steps further out
  offshore() {
    const o = this.ocean,
      w = this.world;
    o.visible = !!w.bio.sea && !w.flat;
    if (!o.visible || o.userData.for === w) return;
    o.userData.for = w;
    o.material = this.seaMat ||= o.userData.mat();
    const { M } = o.userData,
      { position: p, normal: n, uv } = o.geometry.attributes,
      step = (k, half) => {
        const u = (k / (M - 1)) * 2 - 1,
          a = Math.abs(u);
        return Math.sign(u) * (a < 0.7 ? (a / 0.7) * (half + 4) : half + 4 + ((a - 0.7) / 0.3) ** 3 * 1100);
      };
    for (let b = 0; b < M; b++)
      for (let a = 0; a < M; a++) {
        const x = step(a, (W * T) / 2),
          z = step(b, (H * T) / 2),
          i = b * M + a;
        p.setXYZ(i, x, 0, z);
        n.setXYZ(i, 0, 1, 0);
        uv.setXY(i, this.at(x, z), 0);
      }
    p.needsUpdate = n.needsUpdate = uv.needsUpdate = true;
  }
  // Keeps the river outside the plot level with the river inside it
  reaches() {
    const w = this.world,
      P = this.water.geometry.attributes.position.array;
    for (const m of this.beyond) {
      const side = m.userData.side,
        ends = w.source?.concat(w.mouth).filter((i) => (i % W ? 1 : -1) === side && w.pool[i] > POOL) || [];
      m.visible = ends.length > 0;
      if (!ends.length) continue;
      const y = ends.reduce((a, i) => a + P[i * 3 + 1], 0) / ends.length;
      if (m.userData.for === w && Math.abs(m.userData.y - y) < 0.01) continue;
      Object.assign(m.userData, { for: w, y });
      const { position: p, normal: n, uv } = m.geometry.attributes;
      for (let b = 0; b < 9; b++)
        for (let a = 0; a < REACHES; a++) {
          const x = side * (W * T * 0.5 - 1 + (a * a) / 11),
            z = w.terrain.wash(x) + (b - 4) * 2.4 * side,
            i = b * REACHES + a;
          p.setXYZ(i, x, y, z);
          n.setXYZ(i, 0, 1, 0);
          uv.setXY(i, y - this.at(x, z), 0);
        }
      p.needsUpdate = n.needsUpdate = uv.needsUpdate = true;
    }
  }
  // Height of the water's surface at a point, wherever the ground is lower than it
  surface(x, z) {
    if (!this.wetNow) return -1e9;
    const P = this.water.geometry.attributes.position.array,
      u = clamp(toTX(x) - 0.5, 0, W - 1.001),
      v = clamp(toTY(z) - 0.5, 0, H - 1.001),
      i = (v | 0) * W + (u | 0),
      a = u % 1,
      b = v % 1,
      h = (j) => P[j * 3 + 1];
    return (h(i) * (1 - a) + h(i + 1) * a) * (1 - b) + (h(i + W) * (1 - a) + h(i + W + 1) * a) * b;
  }
  // What the ground is made of and what covers it, and the colours of a scanned layer
  paint(layer, seed) {
    const w = this.world,
      d = this.pixels,
      L = LAYERS.find((l) => l.id === layer),
      [low, high] = L ? spanOf(L, w.bio) : [],
      M = this.mix,
      C1 = this.cov;
    for (let i = 0; i < N; i++) {
      const o = i * 4;
      M[o] = w.rock[i] * 2.55;
      M[o + 1] = Math.min(255, w.soil[i] * 2.55);
      M[o + 2] = Math.min(255, Math.max(w.dead[i] * 14, w.mulch[i] * 255));
      M[o + 3] = clamp((w.wet[i] - 4) / 55) * 255;
      if (w.bio.sea) M[o + 1] = Math.max(M[o + 1], 110 * smooth(-6, 20, w.flood[i] + w.vary[i] * 8) * (1 - w.cliff[i])); // black mud, as far up as the tide goes
      let c = 0,
        cr = 0;
      for (let l = 0; l < PLACES.length; l++) {
        const k = w.sp[l][i];
        if (!k) continue;
        if (k === 1) cr += w.size[l][i];
        else c += w.size[l][i] * [0.55, 0.3, 0.25][PLACES[l]];
      }
      C1[o] = clamp(c + clamp((w.soil[i] - 2) / 16) * clamp((w.wet[i] - 4) / 14) * 0.75) * 255;
      C1[o + 1] = clamp(cr) * 255;
      C1[o + 2] = clamp(w.shadeTree[i] / 100) * 255;
      C1[o + 3] = Math.min(255, w.cliff[i] * 340);
      this.live[o] = w.lichen[i] * 2.55;
      this.live[o + 1] = w.moss[i] * 2.55;
      this.live[o + 2] = w.clay[i] * 2.55;
      this.live[o + 3] = w.silty[i] * 2.55;
      if (w.wall[i] || (w.pool[i] > 9 && !w.bio.sea)) C1[o] *= 0.15;
      else if (w.bio.sea) C1[o] *= 1 - 0.94 * smooth(0.5, 9, w.flood[i]); // no meadow on the mud, whichever way the tide is
      if (layer === 'land') continue;
      d[o + 3] = 255;
      if (layer === 'mix') d.set(mixRGB(w, i), o);
      else if (layer === 'texture') d.set(textureRGB(w, i), o);
      else if (layer === 'fit' && (w.cliff[i] > 0.5 || w.wall[i] || w.under(seed, i))) d.set(CLIFF_TONE, o);
      else {
        const t = L ? (w.today(layer, i) - low) / (high - low) : fitAt(w, seed, i),
          n = ((clamp(t) * 255) | 0) * 3,
          u = LUT[layer];
        d[o] = u[n];
        d[o + 1] = u[n + 1];
        d[o + 2] = u[n + 2];
      }
    }
    this.mixTex.needsUpdate = this.covTex.needsUpdate = this.liveTex.needsUpdate = true;
    if (layer !== 'land') this.tex.needsUpdate = true;
  }
  highlight(tiles, colour) {
    for (const i of this.marked) this.mark[i * 4 + 3] = 0;
    this.marked = tiles;
    for (const i of tiles) {
      const c = colour(i);
      this.mark.set([c[0], c[1], c[2], 255], i * 4);
    }
    this.markTex.needsUpdate = true;
  }
  // One footprint, pressed into a small map that wraps around you. Old ones are smoothed away.
  foot(x, z, yaw, left) {
    this.steps.push([x, z]);
    const S = 512,
      k = S / 24,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    x += c * (left ? -0.11 : 0.11);
    z -= s * (left ? -0.11 : 0.11);
    const px = x * k,
      pz = z * k;
    if (this.steps.length > 46) {
      const [ox, oz] = this.steps.shift(),
        a = Math.round(ox * k),
        b = Math.round(oz * k);
      for (let j = -9; j <= 9; j++)
        for (let i = -9; i <= 9; i++) this.feet[((((b + j) % S) + S) % S) * S + ((((a + i) % S) + S) % S)] = 0;
    }
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++) {
        const a = Math.round(px) + i,
          b = Math.round(pz) + j,
          dx = a - px,
          dz = b - pz,
          u = dx * c - dz * s,
          v = dx * s + dz * c,
          sole = Math.max(1 - Math.hypot(u / 1.25, (v + 1.1) / 1.9), 1 - Math.hypot(u / 1.05, (v - 2) / 1.35));
        if (sole > 0) {
          const q = (((b % S) + S) % S) * S + (((a % S) + S) % S);
          this.feet[q] = Math.max(this.feet[q], Math.min(1, sole * 2.2) * 255);
        }
      }
    this.feetTex.needsUpdate = true;
  }
}
Ground.stone = `vec4 a=nz(vW.xz*.09+vW.y*.05),b=nz(vec2(vW.x+vW.z,vW.y)*.42),s=nz(vec2(vW.y*.55+a.r*.22,(vW.x+vW.z)*.015));alb=mix(vec3(.38,.215,.150),vec3(.66,.445,.305),s.r*.7+a.g*.3);alb=mix(alb,vec3(.30,.19,.16),smoothstep(.55,.7,s.g)*.5);alb=ash(alb)*(.78+.44*b.r);
vec4 e=nz(vec2(vW.x-vW.z,vW.y*1.3)*1.1);N=normalize(N+vec3(b.g-.5,e.r-.5,b.r-.5)*.55);ao=.55+.45*smoothstep(-.5,.7,N.y);soft=.15;
vec4 cv=texture2D(uCov,vW.xz/uSize+.5);float m=smoothstep(.35,.75,N.y+(b.g-.5)*.7)*smoothstep(.15,.6,cv.r+(a.r-.5)*.4)*(1.-uGold);alb=mix(alb,mix(vec3(.13,.18,.06),vec3(.33,.37,.12),e.g),m*.9);alb=mix(alb,vec3(.55,.52,.36),smoothstep(.09,.03,nz(vW.xz*.9+vW.y*.7).b)*.35);gloss=uDamp*.2;
if(uCold>.5){float sn=snowAt(vW);alb=mix(alb,SNOW,smoothstep(.25,.55,N.y+(b.g-.5)*.5-.45*(1.-sn))*smoothstep(.1,.5,sn));}
vec2 lv=texture2D(uLive,vW.xz/uSize+.5).rg;vec4 g1=nz(vec2(vW.x+vW.z*.6,vW.y+vW.z*.8)*.9),g2=nz(vec2(vW.x-vW.z*.7,vW.y*1.1-vW.x*.5)*2.3);float li=smoothstep(.78-.40*lv.r,.84-.38*lv.r,g1.g*.6+g2.r*.4)*step(.02,lv.r);
alb=mix(alb,mix(mix(vec3(.38,.42,.29),vec3(.58,.57,.44),g2.g),uCold>.5?vec3(.36,.38,.33):vec3(.62,.40,.09),smoothstep(.55,.66,g1.r)*.8),li*.7);
float mo=smoothstep(.98-.80*lv.g,1.12-.78*lv.g,g1.b*.35+g2.r*.25+(N.y*.5+.5)*.5)*step(.02,lv.g);alb=mix(alb,mossy(mix(vec3(.065,.12,.03),vec3(.25,.35,.085),g2.r),g2.r,g1.g),mo*(uCold>.5?.55+.4*smoothstep(.4,.52,g2.g):.92));`;

/* Dry-stone walls: rounded stones, laid in courses, joined to the walls next to them. */
function wallArms(w, x, y) {
  const on = (a, b) => x + a >= 0 && y + b >= 0 && x + a < W && y + b < H && w[(y + b) * W + x + a],
    out = [];
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    if (on(a, b)) out.push([a, b]);
  for (const [a, b] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ])
    if (on(a, b) && !on(a, 0) && !on(0, b)) out.push([a, b]);
  if (!out.length) out.push([0, 1], [0, -1]);
  else if (out.length === 1) out.push([-out[0][0] * 0.55, -out[0][1] * 0.55]);
  return out;
}
function wallNear(w, x, y, mx, mz, f) {
  const cx = toX(x + 0.5),
    cz = toZ(y + 0.5);
  for (const [a, b] of wallArms(w, x, y)) {
    const ax = (a * T) / 2,
      az = (b * T) / 2,
      t = clamp(((mx - cx) * ax + (mz - cz) * az) / (ax * ax + az * az));
    f(cx + ax * t, cz + az * t);
  }
}
// Walls can't be built any more. Older planets keep theirs, so the stones are only made for those.
class Walls {
  constructor(scene, ground) {
    this.count = 0;
    this.make = () => this.stones(scene, ground.uni.uCov);
  }
  stones(scene, uCov) {
    return [3, 8].map((s) => {
      const g = new Geo(rng(s));
      g.rbox(0, 0, 0, 1, 1, 1, 0.24, col('#fff'), { n: 1 });
      const r = rng(s),
        q = g.p,
        a = Array.from({ length: 6 }, () => r() * 6);
      for (let i = 0; i < q.length; i += 3) {
        const x = q[i],
          y = q[i + 1],
          z = q[i + 2];
        q[i] += Math.sin(y * 3 + a[0]) * 0.05 + Math.sin(z * 4 + a[1]) * 0.04;
        q[i + 1] += Math.sin(x * 3.4 + a[2]) * 0.06;
        q[i + 2] += Math.sin(x * 3 + a[3]) * 0.06 + Math.sin(y * 4 + a[4]) * 0.05;
      }
      return crowd(
        scene,
        g.done(),
        litMaterial({
          vertexColors: true,
          uniforms: { uCov },
          head: 'varying vec3 vT;',
          vert: 'vT=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvT=instanceColor;\n#endif',
          fhead: 'varying vec3 vT;uniform sampler2D uCov;',
          frag: Ground.stone.replace('vec4 cv=', 'alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.08,.98,.93),.72)*vT;vec4 cv='),
        }),
        9000,
        true,
        { castShadow: true, receiveShadow: true },
      );
    });
  }
  build(world, ground) {
    this.count = 0;
    if (!this.kinds && !world.wall.includes(1)) return;
    this.kinds ||= this.make();
    const w = world.wall,
      m = new THREE.Matrix4(),
      e = new THREE.Euler(),
      q = new THREE.Quaternion(),
      p = new THREE.Vector3(),
      s = new THREE.Vector3(),
      c = new THREE.Color(),
      n = [0, 0];
    const lay = (x, y, z, yaw, L, hh, d, h1) => {
      const k = h1 > 0.5 ? 1 : 0;
      if (n[k] >= 9000) return;
      q.setFromEuler(
        e.set((h1 - 0.5) * 0.14, yaw + (hash((h1 * 9999) | 0, 2) - 0.5) * 0.16, (hash((h1 * 9999) | 0, 3) - 0.5) * 0.12),
      );
      m.compose(p.set(x, y, z), q, s.set(L, hh, d));
      this.kinds[k].setMatrixAt(n[k], m);
      const v = 0.74 + hash((h1 * 9999) | 0, 4) * 0.46;
      this.kinds[k].setColorAt(n[k]++, c.setRGB(v * 1.03, v, v * 0.95));
    };
    for (let i = 0; i < N; i++) {
      if (!w[i]) continue;
      const x = i % W,
        y = (i / W) | 0,
        cx = toX(x + 0.5),
        cz = toZ(y + 0.5);
      let a0 = 0;
      for (const [a, b] of wallArms(w, x, y)) {
        const len = (Math.hypot(a, b) * T) / 2,
          yaw = -Math.atan2(b, a),
          ux = a / Math.hypot(a, b),
          uz = b / Math.hypot(a, b);
        a0++;
        for (let r = 0; r < 5; r++) {
          const cap = r === 4,
            hh = cap ? 0.2 : 0.36,
            yy = [0.12, 0.46, 0.8, 1.13, 1.42][r];
          let u = r % 2 ? -0.2 : 0,
            k = 0;
          while (u < len - 0.05) {
            const h1 = hash(i * 40 + r * 7 + k++, a0),
              L = cap ? 0.5 + h1 * 0.3 : 0.34 + h1 * 0.34,
              mid = u + L / 2,
              x1 = cx + ux * mid,
              z1 = cz + uz * mid;
            lay(
              x1 + (hash(i, r * 9 + k) - 0.5) * 0.05,
              ground.at(x1, z1) + yy + (h1 - 0.5) * 0.05,
              z1 + (hash(i, r * 9 + k + 50) - 0.5) * 0.05,
              yaw,
              L * 1.06,
              hh * (1.02 + h1 * 0.12),
              (cap ? 0.56 : 0.64 - r * 0.05) * (0.92 + h1 * 0.16),
              h1,
            );
            u += L;
          }
        }
      }
      this.count++;
    }
    this.kinds.forEach((k, j) => {
      k.count = n[j];
      k.visible = n[j] > 0;
      k.instanceMatrix.needsUpdate = k.instanceColor.needsUpdate = true;
    });
  }
}
