/* Open-air rendering: paint and weathering shader, sky occlusion from a height map of the ship, wave slopes, sky light. */
(function () {
const T = THREE, W = window.W, D = W.D, B = window.B, OUT = window.OUT = {};
/* phones and tablets get a lighter version of the shaders */
OUT.lite = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1 && /Android|iPhone|iPad|Mobile/.test(navigator.userAgent); const LT = OUT.lite;
/* the ship seen from above: x -24..24, z -8..396, 4 texels per foot */
const HW = 192, HL = 1616, blank = (w, h) => { const t = new T.DataTexture(new Uint16Array(w * h).fill(T.DataUtils.toHalfFloat(-20)), w, h, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
/* tiling sea: slopes and height from about 90 waves whose lengths divide the tile */
const waves = () => { const N = 256, h = new Float32Array(N * N), sx = new Float32Array(N * N), sy = new Float32Array(N * N); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, tb = Float32Array.from({ length: N }, (_, i) => Math.sin(i / N * 2 * Math.PI));
  for (let i = 0; i < 90; i++) { const k = 1 + Math.floor(Math.pow(rnd(), 1.5) * 26), a = .6 + (rnd() + rnd() - 1) * 1.35, kx = Math.round(k * Math.cos(a)), ky = Math.round(k * Math.sin(a)), m = Math.hypot(kx, ky); if (!m) continue; const am = Math.pow(m, -1.35), ph = Math.floor(rnd() * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = ((kx * x + ky * y + ph) % N + N) % N, c = tb[(q + 64) & 255] * am, j = y * N + x; h[j] += tb[q] * am; sx[j] += c * kx; sy[j] += c * ky; } }
  const mx = a => a.reduce((p, v) => Math.max(p, Math.abs(v)), 0), H = mx(h), S = Math.max(mx(sx), mx(sy)), d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i*4] = 127.5 + 127.5 * sx[i] / S; d[i*4+1] = 127.5 + 127.5 * sy[i] / S; d[i*4+2] = 127.5 + 127.5 * h[i] / H; d[i*4+3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
OUT.uniforms = { uHm: { value: blank(4, 4) }, uWl: { value: blank(4, 1) }, uWv: { value: waves() }, uShA: { value: new T.Color() }, uShS: { value: new T.Color() } };
OUT.HM = 'uniform highp sampler2D uHm;float Hs(vec2 p){return texture2D(uHm,vec2((p.x+24.)/48.,(p.y+8.)/404.)).r;}';
/* render the heights once, drop anything thinner than about a foot (rails, wires, poles), upload */
OUT.bake = (ren, scene, hide) => { const rt = new T.WebGLRenderTarget(HW, HL, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), cam = new T.OrthographicCamera(-500, 500, 500, -500, 1, 2000); cam.position.set(0, 600, 190); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 190); cam.updateMatrixWorld();
  const vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false); const cc = ren.getClearColor(new T.Color()).clone(), ca = ren.getClearAlpha(); ren.setClearColor(0, 0); scene.overrideMaterial = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=vec4(w.x/24.,(w.z+8.)/202.-1.,1.-(w.y+30.)/46.,1.);}', fragmentShader: 'varying float y;void main(){float q=clamp((y+30.)/256.,0.,.999)*255.;gl_FragColor=vec4(floor(q)/255.,fract(q),0.,1.);}' });
  ren.setRenderTarget(rt); ren.clear(); ren.render(scene, cam); const px = new Uint8Array(HW * HL * 4); ren.readRenderTargetPixels(rt, 0, 0, HW, HL, px); ren.setRenderTarget(null); scene.overrideMaterial = null; ren.setClearColor(cc, ca); hide.forEach((o, i) => o.visible = vis[i]); rt.dispose();
  let a = new Float32Array(HW * HL); for (let i = 0; i < a.length; i++) a[i] = px[i*4+3] > 127 ? (px[i*4] + px[i*4+1] / 255) / 255 * 256 - 30 : -20;
  const pass = (f, dx, dy, r) => { const o = new Float32Array(a.length); for (let y = 0; y < HL; y++) for (let x = 0; x < HW; x++) { let v = a[y * HW + x]; for (let k = -r; k <= r; k++) { const X = x + dx * k, Y = y + dy * k; if (X >= 0 && Y >= 0 && X < HW && Y < HL) v = f(v, a[Y * HW + X]); } o[y * HW + x] = v; } a = o; }; for (const f of [Math.min, Math.max]) { pass(f, 1, 0, 2); pass(f, 0, 1, 2); }
  const t = new T.DataTexture(Uint16Array.from(a, v => T.DataUtils.toHalfFloat(v)), HW, HL, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; OUT.uniforms.uHm.value = t; OUT.height = a;
  /* half breadth at the waterline, for foam */
  const n = 404, wl = new Uint16Array(n); for (let i = 0; i < n; i++) { const z = i - 8 + .5; wl[i] = T.DataUtils.toHalfFloat(z < .8 || z > 383.4 ? -3 : B.sideX(z, 0)[1]); } const w = new T.DataTexture(wl, n, 1, T.RedFormat, T.HalfFloatType); w.minFilter = w.magFilter = T.LinearFilter; w.needsUpdate = true; OUT.uniforms.uWl.value = w; };

/* ---- painted steel ---- */
const LIB = OUT.HM + `uniform vec3 uShS;
float bnd(float v){return smoothstep(0.,1.,v);}
float ln(float u,float p,float w){float d=abs(fract(u/p+.5)-.5)*p,f=max(fwidth(u),1e-4);return (1.-smoothstep(w,w+f*1.5,d))*min(1.,w*3./f);}
float skyAo(vec3 p,vec3 n){vec3 q=p+n*.4;float fl=abs(n.y),s=0.,w=0.;for(int i=0;i<${LT ? 4 : 8};i++){float a=float(i)*${LT ? 1.5708 : .7854}+.39;vec2 d=vec2(cos(a),sin(a));float k=fl+max(0.,dot(n.xz,d))*(1.-fl)+.001;float t=max(max((Hs(q.xz+d*1.1)-q.y-.25)/1.1,(Hs(q.xz+d*2.8)-q.y)/2.8),(Hs(q.xz+d*6.5)-q.y)/6.5);t=clamp(t,0.,4.);s+=k*(1.-t/sqrt(1.+t*t));w+=k;}float o=s/w;o*=mix(1.,.8,smoothstep(1.,3.5,Hs(q.xz)-q.y));o*=1.-.45*max(0.,-n.y);return mix(.42,1.,o);}
`;
OUT.patch = (m, hull, U, NOISE) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uSrc: U.uSrc, uHm: U.uHm, uShS: U.uShS });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float src;' + (hull ? 'attribute float dt;varying float vD;' : '') + 'varying float vS;varying vec3 vWp,vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=src;' + (hull ? 'vD=dt;' : '') + 'vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;');
  const col = hull ? `
float dk=distance(vWp,cameraPosition),fade=1./(1.+dk*.012);
bool wet=vWp.y<0.;diffuseColor.rgb=wet?vec3(.13,.028,.022):vWp.y<1.1?vec3(.012):vec3(.262,.318,.346);
float side=sign(vWp.x),big=n3(vec3(vWp.z*.045,vWp.y*.12,side*3.))*.6+n3(vec3(vWp.z*.21,vWp.y*.3,side*7.))*.4;
diffuseColor.rgb*=.9+.2*big;
/* repainted patches */
float pt=n3(vec3(floor(vWp.z/7.+side*.3),floor(vWp.y/3.4),side*5.));diffuseColor.rgb*=1.+(pt-.5)*.055*step(1.1,vWp.y);
/* plate edges: strakes along the sheer, butts staggered from strake to strake */
float st=floor(vD/5.6),sm=max(ln(vD,5.6,.045),ln(vWp.z+st*9.,18.,.045));diffuseColor.rgb*=1.-.2*sm;
/* wash from the scuppers and the deck edge */
if(vWp.y>1.1){float id=floor(vWp.z/11.7),r=h3(vec3(id*1.7,side*3.1,2.)),c=(id+.2+.6*r)*11.7,wb=(n3(vec3(id,vD*.35,4.))-.5)*.5,d=abs(vWp.z-c+wb*min(1.,vD*.3)),len=3.+9.*h3(vec3(id*3.1,side,9.));float run=smoothstep(.16+.05*vD,0.,d)*exp(-vD/len)*step(.35,r)*smoothstep(0.,.35,vD);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.062,.03),run*.62);diffuseColor.rgb*=1.-.35*smoothstep(.75,0.,d)*exp(-vD/(len*1.6))*step(.35,r);
float fine=n3(vec3(vWp.z*2.3,vWp.y*.13,side*2.+5.));diffuseColor.rgb*=1.-.13*smoothstep(.55,.95,fine);
float an=smoothstep(2.4,.2,abs(vWp.z-7.4))*smoothstep(15.,12.6,vWp.y)*exp(-(13.-vWp.y)*.13)*n3(vec3(vWp.z*3.,vWp.y*.3,8.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.066,.03),an*.75);
/* salt and scum just above the boot topping */
float sl=smoothstep(4.6,1.1,vWp.y+1.6*(n3(vec3(vWp.z*.5,2.,side))-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.355,.33),sl*.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.1,.07),smoothstep(1.9,1.1,vWp.y)*.5*n3(vec3(vWp.z*1.8,vWp.y,6.)));}
else diffuseColor.rgb*=.75+.5*n3(vec3(vWp.z*.8,vWp.y*2.,3.));
` : `
float dk=distance(vWp,cameraPosition),fade=1./(1.+dk*.02);int fin=int(floor(fract(vS+.001)*10.+.5));float up=abs(vWn.y),grit=0.;
diffuseColor.rgb*=.92+.1*n3(vWp*.55)+.06*n3(vWp*4.);
if(fin==2&&vWn.y>.7){/* non-skid deck paint: grit, plate edges, worn and bleached paths, damp stains */
 if(dk<60.)grit=n3(vWp*22.)-.5;float wr=n3(vec3(vWp.xz*.16,2.)),w2=n3(vec3(vWp.xz*.9,5.));diffuseColor.rgb*=1.+grit*.42*fade;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.12,.125),.5*smoothstep(.5,.85,wr)*(.5+w2));diffuseColor.rgb*=1.-.28*smoothstep(.6,.9,n3(vec3(vWp.xz*.35,9.)));
 diffuseColor.rgb*=1.-.3*max(ln(vWp.x+2.6,5.2,.035),ln(vWp.z+floor((vWp.x+2.6)/5.2+.5)*8.,20.,.035));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.07,.045),.24*smoothstep(.8,.95,n3(vec3(vWp.xz*1.3,13.))));}
else if(fin>0&&up<.6){/* bulkheads: welded seams, runs below the deck edge, grime at the foot */
 float u=abs(vWn.x)>abs(vWn.z)?vWp.z:vWp.x;if(fin==1)diffuseColor.rgb*=1.-.13*max(ln(vWp.y-19.4,4.35,.03),ln(u+floor((vWp.y-19.4)/4.35+.5)*4.,12.,.03));
 float r1=n3(vec3(u*1.9,vWp.y*.11,3.)),r2=n3(vec3(u*3.7,vWp.y*.2,11.));diffuseColor.rgb*=1.-.15*smoothstep(.5,.95,r1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.075,.04),.42*smoothstep(.8,.97,r2)*smoothstep(.35,.7,n3(vec3(u*.4,vWp.y*.3,17.))));diffuseColor.rgb*=.95+.12*n3(vec3(floor(u/6.),floor(vWp.y/3.),4.));}
`;
  const nrm = hull ? `
{/* plating dished between frames 21 in. apart: the hungry-horse look */
float f=fwidth(vWp.z),am=.034*smoothstep(1.2,.2,f)*(.35+1.1*n3(vec3(vWp.z*.13,vWp.y*.22,side*2.)))*smoothstep(0.,.8,vD);float b=sin(vWp.z*3.5904)*am+(n3(vec3(vWp.z*.5,vWp.y*.5,side))-.5)*.05;normal=normalize(normal+(viewMatrix*vec4(0.,(n3(vec3(vWp.z*.6,vWp.y*.7,4.))-.5)*.04,b,0.)).xyz);}
` : `
if(fin==1&&up<.6){vec3 tg=normalize(cross(vec3(0.,1.,0.),vWn));float u=dot(vWp,tg),f=fwidth(u),b=sin(u*3.5904)*.024*smoothstep(1.2,.2,f)*(.3+1.2*n3(vec3(u*.2,vWp.y*.3,2.)))+(n3(vec3(u*.45,vWp.y*.45,6.))-.5)*.045;normal=normalize(normal+(viewMatrix*vec4(tg*b,0.)).xyz);}
if(fin==2&&vWn.y>.7&&dk<22.){vec3 q=vWp*22.;vec2 gr=vec2(n3(q+vec3(.8,0.,0.)),n3(q+vec3(0.,0.,.8)))-.5-grit;normal=normalize(normal-(viewMatrix*vec4(gr.x,0.,gr.y,0.)).xyz*.42*fade*(1.-dk/22.));}
`;
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSrc;varying float vS;varying vec3 vWp,vWn;' + (hull ? 'varying float vD;' : '') + NOISE + LIB).replace('#include <color_fragment>', '#include <color_fragment>\n' + col + 'if(uSrc>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vS>.75?vec3(.9,.3,.03):vec3(.05,.5,.18),.6);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + nrm)
   .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (hull ? 'roughnessFactor=wet?.5:mix(.42,.62,big);' : 'if(fin==2)roughnessFactor=.9;else roughnessFactor=mix(.5,.74,n3(vWp*.7));'))
   .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float ao=' + (hull ? 'clamp(.82+normalize(vWn).y*.55,.4,1.)' : 'skyAo(vWp,normalize(vWn))') + ';reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;vec3 id=reflectedLight.indirectDiffuse;float lu=dot(id,vec3(.3,.55,.15));float cv=smoothstep(1.,3.5,Hs(vWp.xz+vWn.xz*.6)-vWp.y);reflectedLight.indirectDiffuse=mix(vec3(lu),id,.5)*1.3+diffuseColor.rgb*uShS*(.075*(1.-abs(vWn.y))+.13*max(0.,-vWn.y))*(1.-.35*cv);}'); };
  m.customProgramCacheKey = () => hull ? 'h7' : 'e7'; return m; };

/* ---- sea ---- */
OUT.sea = (SKY, cut) => SKY + OUT.HM + `varying vec3 v;uniform float uIn;uniform highp sampler2D uWv,uWl;uniform vec3 uShA,uShS;
vec3 wv(vec2 p,float s,vec2 d){return texture2D(uWv,p/s+d*uT/s).xyz*2.-1.;}
void main(){vec2 p=v.xz;${cut}
vec3 e=v-cameraPosition;float r=length(e);vec3 d=e/r;
vec2 pr=vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);
vec3 a=wv(p,310.,vec2(-7.,-4.)),b=wv(pr,97.,vec2(-5.,3.)),c1=wv(p.yx,29.,vec2(-2.6,2.)),c2=wv(pr.yx,8.3,vec2(1.6,-1.3));
vec2 g=a.xy*.2+vec2(b.x*.8+b.y*.6,-b.x*.6+b.y*.8)*.2+c1.yx*.17+vec2(c2.y*.8+c2.x*.6,-c2.y*.6+c2.x*.8)*.12/(1.+r*.01);
float far=smoothstep(60.,1400.,r);
vec3 n=normalize(vec3(-g.x,1.,-g.y));float ct=max(dot(n,-d),.0);
vec3 R=reflect(d,n);R.y=abs(R.y)+.02+.1*far;R=normalize(R);
float F=.02+.98*pow(1.-max(ct,.03),5.)/(1.+1.1*far+.35);
float ht=a.z*.5+b.z*.35+c1.z*.15;
vec3 deep=vec3(.007,.036,.05)*(.25+uSkyA*1.7+uSkyB*.25),sc=vec3(.01,.075,.07)*(uSkyB*.6)*smoothstep(-.1,.8,ht)*max(0.,1.-ct*.7);
vec3 rf=sky(R,false);float sh=0.,hit=0.;
if(abs(p.x)<200.&&p.y>-160.&&p.y<550.){
 /* the ship mirrored in the water, and her shadow on it: both marched through the height map */
 float hx=length(R.xz);vec2 m=R.xz/max(hx,1e-3);float up=R.y/max(hx,1e-3),t=abs(p.x)>22.?(abs(p.x)-22.)/max(-m.x*sign(p.x),1e-3):.6;
 if(t<420.){float s=1.5;for(int i=0;i<${LT ? 10 : 17};i++){vec2 q=p+m*t;float hq=Hs(q);if(t*up<hq&&hq>1.){hit=1.;float y=t*up;vec3 k=y<1.1?vec3(.02):vec3(.262,.318,.346);rf=k*(uShA+uShS*max(0.,-m.x*sign(uSun.x)*0.+sign(uSun.x)*sign(p.x)));break;}t+=s;s*=${LT ? 1.3 : 1.14};}}
 float hs=length(uSun.xz);vec2 ms=uSun.xz/hs;float us=uSun.y/hs,ts=abs(p.x)>22.?(abs(p.x)-22.)/max(-ms.x*sign(p.x),1e-3):.6;
 if(ts*us<60.)for(int i=0;i<${LT ? 6 : 11};i++){if(ts*us+.5<Hs(p+ms*ts))sh+=.5;ts+=${LT ? '7.' : '4.'};}
 sh=min(sh,1.);}
vec3 c=mix((deep+sc)*(1.-.45*sh),rf,F);
/* glitter */
float sp=max(dot(R,uSun),0.);c+=uSunC*(pow(sp,mix(170.,110.,far))*1.15+pow(sp,60.)*.12)*(1.-sh)*(1.-hit)*F*6.;
/* foam: a few crests, and the lap along the waterline */
float fm=c1.z*.5+.5,f2=c2.z*.5+.5,cr=smoothstep(.62,.86,ht+c1.z*.12)*smoothstep(.45,.8,fm*.6+f2*.4)*.55*(1.-far);
float q=abs(p.x)-texture2D(uWl,vec2((p.y+8.)/404.,.5)).r,en=step(0.,p.y)*step(p.y,384.5);
float lap=smoothstep(2.6+b.z*1.4,0.,q)*smoothstep(.3,.72,fm*.55+f2*.45)*en*.6+smoothstep(.5,0.,q)*en*.3;
c=mix(c,(vec3(.62,.68,.69)*(.004+uSkyB*.72)+uShS*.12*(1.-sh)),clamp(cr+lap,0.,.85));
c=mix(c,sky(normalize(vec3(d.x,.004,d.z)),false),smoothstep(1500.,9500.,r)*.92);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
/* ---- light from the whole sky, refiltered when the time of day changes ---- */
OUT.env = (ren, scene, U, SKY) => { const pm = new T.PMREMGenerator(ren), s = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(50, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY.replace('pow(s,900.)*8.+', '') + 'varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=sky(d,true);if(d.y<0.)c=mix(c*.55,vec3(.007,.036,.05)*(.3+uSkyA*2.)+uSkyB*.08,smoothstep(0.,-.25,d.y));gl_FragColor=vec4(c,1.);}' })); s.add(m); let old = null; return () => { const rt = pm.fromScene(s, 0, .1, 200); scene.environment = rt.texture; if (old) old.dispose(); old = rt; }; };
})();
