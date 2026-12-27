// 작은 모형 도구: 모양을 색과 함께 모아 한 덩어리로 합친다(그리기 한 번). 아래 y 는 바닥 높이, 길이 1 = 1m
import { T, V, C, PI, merge, paint, lathe, lam, std, warp, rng, noise } from './base.js';
/* 밤 불빛: 창·횃불 같은 색은 밤에 스스로 빛난다(색 → 불빛 색, 세기) */
export const GLOW = { k: { value: 0 } };
const GC = [['#4a6478', '#ffcf73', 1], ['#5d6878', '#ffcf73', 1], ['#a9bfcf', '#dfe9ff', .45], ['#f2b33d', '#ffb040', 1.6]].map(([a, b, k]) => [C(a), C(b).multiplyScalar(k)]);
/* 재질: 색마다 돌·벽돌·기와·금·나무… 를 정해 두면 그림 위에 줄눈·결·비침을 그린다(그림 파일 없이 계산으로) */
export const MID = { stone: 1, brick: 2, tile: 3, gold: 4, wood: 5, iron: 6, patina: 7, glass: 8, marble: 9, rock: 10, plaster: 11, leaf: 12, thatch: 13, ceramic: 14, lattice: 15, sand: 16, lacquer: 17, metal: 18, dancheong: 19, cloth: 20, glazed: 21, snow: 22, plain: 23, water: 24, fluted: 25, lawn: 26, canopy: 27 };
const MG = { glass: ['#4a6478'], wood: ['#7b5a3e', '#7a6a58', '#6b4c34', '#6e5640', '#9b7b55', '#86694a', '#a8825a'], leaf: ['#5f9e4a'] };
let MON = 0, MT = [];
const mtab = o => { const L = []; for (const k in o) for (const h of o[k]) L.push([C(h), MID[k]]); return L; };
const MGL = mtab(MG), hsl = {};
/* 명소를 짓는 동안만 켠다(동물·비행기는 끈 채로) */
export const matSet = o => { MON = o ? 1 : 0; MT = o ? mtab(o).concat(MGL) : []; };
const near = (k, r, g, b) => Math.abs(r - k.r) + Math.abs(g - k.g) + Math.abs(b - k.b) < .004;
const guess = q => { q.getHSL(hsl, T.SRGBColorSpace); const { h, s, l } = hsl; return h > .17 && h < .45 && s > .16 ? MID.leaf : h > .02 && h < .12 && l < .42 && s > .15 ? MID.wood : MID.plain; };
const glowAttr = g => { const c = g.attributes.color, n = c ? c.count : 0, a = new Float32Array(n * 3), m = new Float32Array(n), q = C(); let lr = -1, lg = -1, lb = -1, lm = 0;
  for (let i = 0; i < n; i++) { const r = c.getX(i), gg = c.getY(i), b = c.getZ(i); for (const [k, v] of GC) if (near(k, r, gg, b)) { a[i * 3] = v.r; a[i * 3 + 1] = v.g; a[i * 3 + 2] = v.b; break; }
    if (MON) { if (r != lr || gg != lg || b != lb) { lr = r; lg = gg; lb = b; lm = 0; for (const [k, id] of MT) if (near(k, r, gg, b)) { lm = id; break; } if (!lm) lm = guess(q.setRGB(r, gg, b)); } m[i] = lm; } }
  g.setAttribute('gc', new T.BufferAttribute(a, 3)); g.setAttribute('mt', new T.BufferAttribute(m, 1)); return g; };
const VS = `attribute vec3 gc; attribute float mt; varying vec3 vGc; varying vec3 vP; varying vec3 vN; varying vec3 vWn; varying float vWy; flat varying float vMt;\n`;
const FS = `uniform float glowK; varying vec3 vGc; varying vec3 vP; varying vec3 vN; varying vec3 vWn; varying float vWy; flat varying float vMt;
float mH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float mN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mH(i),mH(i+vec2(1,0)),f.x),mix(mH(i+vec2(0,1)),mH(i+vec2(1,1)),f.x),f.y); }
float mF(vec2 p){ return mN(p)*.62+mN(p*2.37+5.3)*.38; }
vec2 mUV(vec3 p,vec3 n){ vec3 a=abs(n); return a.y>max(a.x,a.z)?p.xz:(a.x>a.z?vec2(p.z,p.y):vec2(p.x,p.y)); }
vec2 mBlk(vec2 u,vec2 s,float j){ float r=floor(u.y/s.y); u.x+=mod(r,2.)*.5*s.x; vec2 c=floor(u/s), f=u-c*s; float d=min(min(f.x,s.x-f.x),min(f.y,s.y-f.y)); return vec2(1.-smoothstep(j*.45,j,d), mH(c+vec2(r*1.7,3.1))); }
`;
/* 무늬: 돌은 줄눈과 얼룩, 벽돌은 벽돌, 기와는 골과 줄, 나무는 결, 쇠는 격자, 유리는 창틀 */
const PAT = `{ int mt=int(vMt+.5); if(mt>0){ vec3 n=normalize(vN); vec2 u=mUV(vP,n); vec3 c=diffuseColor.rgb; float lu=dot(c,vec3(.3,.59,.11));
 if(mt==1){ bool tp=abs(n.y)>.7; vec2 b=mBlk(u,tp?vec2(.74,.52):vec2(.58,.29),tp?.03:.036); c*=.86+.22*b.y; c*=.8+.32*mF(u*1.5); c*=1.-.14*smoothstep(.55,.9,mN(vec2(u.x*7.,u.y*.35))); c=mix(c,c*(tp?.74:.62),b.x); }
 else if(mt==2){ vec2 b=mBlk(u,vec2(.25,.085),.024); c*=.78+.36*b.y; c*=.88+.18*mF(u*3.); c=mix(c,vec3(lu*1.2+.1),b.x*.85); }
 else if(mt==3){ float h=length(n.xz); if(h>.2){ vec2 s=n.xz/h; float a=dot(vP.xz,vec2(-s.y,s.x)); c*=.66+.34*smoothstep(-.8,.9,sin(a*30.)); c*=.72+.28*smoothstep(0.,.4,fract(vP.y*6.)); } c*=.86+.2*mF(vP.xz*2.1+vP.y); }
 else if(mt==4){ c*=.62+.12*mF(u*5.); }
 else if(mt==5){ float g=mN(vec2(u.x*24.,u.y*1.4)+mN(u*2.6)*2.); c*=.78+.3*g; c*=1.-.22*smoothstep(.9,.97,fract(u.x*3.1)); }
 else if(mt==6){ vec2 q=u/.3; float d1=abs(fract(q.x+q.y)-.5), d2=abs(fract(q.x-q.y)-.5), hb=abs(fract(u.y/.6)-.5); float m=max(max(1.-smoothstep(.06,.12,d1),1.-smoothstep(.06,.12,d2)),1.-smoothstep(.04,.08,hb)); c*=mix(.4,1.15,m); }
 else if(mt==7){ c=mix(c,c*vec3(1.1,1.2,1.08)+.04,smoothstep(.45,.8,mF(u*2.2))); c*=.84+.24*mN(vec2(u.x*11.,u.y*.8)); }
 else if(mt==8){ vec2 g=abs(fract(u/vec2(.3,.26))-.5); float f=smoothstep(.42,.46,max(g.x,g.y)); c=mix(c*.42,vec3(lu*.9+.15),f); }
 else if(mt==9||mt==25){ float v=abs(sin((u.x*1.3+u.y*.7)*2.2+mF(u*1.5)*5.)); c*=1.-.1*smoothstep(.9,1.,1.-v); c*=.95+.08*mF(u*4.); if(mt==25&&abs(n.y)<.3) c*=.9+.1*sin(atan(n.z,n.x)*24.); }
 else if(mt==10){ vec2 r=vec2(vP.x+vP.z*.7,vP.y); c*=.7+.42*mF(r*1.2+vP.z*.3); c*=.9+.13*mN(vec2((vP.x+vP.z)*3.,vP.y*.8)); c*=.93+.08*sin(vP.y*7.+mF(vP.xz*.8)*5.); c*=.92+.1*mF(r*6.); }
 else if(mt==11){ c*=.92+.1*mF(u*3.); }
 else if(mt==12){ c*=.72+.42*mF(vP.xz*4.+vP.y*2.7)*(.6+.4*mF(vP.xy*6.)); c*=.82+.3*mF(vP.xz*.9+vP.y*.7); c*=.86+.24*clamp(n.y,0.,1.); }
 else if(mt==13){ c*=.7+.38*mN(vec2(u.x*40.,u.y*2.4)); c*=.9+.12*mF(u*2.); }
 else if(mt==14){ vec2 b=mBlk(u,vec2(.12,.12),.014); c*=.96+.06*b.y; c=mix(c,c*.86,b.x); }
 else if(mt==15){ vec2 g=abs(fract(u/.11)-.5); float bar=max(smoothstep(.34,.38,g.x),smoothstep(.34,.38,g.y)); c=mix(vec3(.86,.8,.68),c*.9,bar); }
 else if(mt==16){ c*=.9+.14*mF(vP.xz*3.)+.08*(mH(floor(vP.xz*36.))-.5); }
 else if(mt==17){ c*=.95+.07*mF(u*2.); }
 else if(mt==18){ vec2 b=mBlk(u,vec2(.9,.45),.02); c=mix(c,c*.7,b.x); c*=.95+.06*mF(u*2.); }
 else if(mt==19){ float x=fract(u.x*2.2), y=fract(u.y*3.2); float r=length(vec2(x-.5,(y-.5)*.8)); c=mix(c,vec3(.93,.88,.76),smoothstep(.36,.32,r)-smoothstep(.27,.23,r)); c=mix(c,vec3(.74,.2,.16),smoothstep(.17,.13,r)); c=mix(c,vec3(.93,.88,.76),step(.9,y)); }
 else if(mt==20){ c*=.86+.18*mN(vec2(u.x*3.,u.y*.6)); }
 else if(mt==21){ c*=.95+.07*mF(u*3.); }
 else if(mt==22){ c*=.96+.05*mF(vP.xz*2.+vP.y); }
 else if(mt==23){ c*=.92+.12*mF(u*2.2+vP.y*.3); }
 else if(mt==26){ c*=.9+.12*step(.5,fract(vP.x*.75)); c*=.9+.16*mF(vP.xz*3.); }
 else if(mt==27){ vec2 u=vec2(vP.x+vP.z*.3,vP.y-vP.z*.8)*3.4, ci=floor(u), cf=fract(u); float d=9., id=0.; for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 g=vec2(float(a),float(b)), o=vec2(mH(ci+g),mH(ci+g+vec2(5.2,1.3))); float q=length(g+o*.8+.1-cf); if(q<d){ d=q; id=mH(ci+g+vec2(2.7,9.1)); } }
   c*=(.52+.62*smoothstep(.85,.12,d))*(.8+.4*id); c.r*=.9+.2*id; c*=.88+.2*mF(vP.xz*1.3); c*=.86+.24*clamp(n.y,0.,1.); }
 else if(mt==24){ c*=.9+.12*mF(vP.xz*vec2(1.2,3.)); }
 diffuseColor.rgb=c; } }
`;
/* 빛: 금·유리·구리는 하늘을 비추고, 뒤에서 비추는 테두리 빛, 땅에 닿는 곳은 그늘 */
const LIT = `{ int mt=int(vMt+.5); vec3 Vv=normalize(vViewPosition), Nv=normalize(normal); float ndv=clamp(dot(Nv,Vv),0.,1.), fr=pow(1.-ndv,4.); vec3 rv=reflect(-Vv,Nv), rw=inverseTransformDirection(rv,viewMatrix);
 vec3 sk=vec3(.7,.8,1.), gr=vec3(.4,.38,.32);
 #if NUM_HEMI_LIGHTS > 0
 sk=hemisphereLights[0].skyColor; gr=hemisphereLights[0].groundColor;
 #endif
 vec3 env=mix(gr*.5,sk,smoothstep(-.3,.4,rw.y)), sl=vec3(0.); float back=.5;
 #if NUM_DIR_LIGHTS > 0
 sl=directLight.color*pow(max(dot(rv,directLight.direction),0.),36.); back=.3+.7*max(0.,-dot(directLight.direction,Vv));
 #endif
 float rs=0.; vec3 tn=vec3(1.);
 if(mt==4){ rs=.9; tn=diffuseColor.rgb*2.4; } else if(mt==8){ rs=.6*(.3+.7*fr+.15); tn=vec3(.85,.92,1.); } else if(mt==7){ rs=.14; tn=vec3(.85,1.,.95); } else if(mt==6||mt==18){ rs=.12; } else if(mt==14||mt==21||mt==17){ rs=.16+.3*fr; } else if(mt==9||mt==25){ rs=.06; } else if(mt==24){ rs=.55*(.25+.75*fr); tn=vec3(.9,.97,1.); }
 totalEmissiveRadiance+=rs*tn*(env*.3+sl*.8);
 totalEmissiveRadiance+=sk*fr*back*.16*(.35+.65*diffuseColor.rgb);
 float ao=1.-(1.-abs(normalize(vWn).y))*(1.-smoothstep(.0,.6,vWy))*.55; reflectedLight.indirectDiffuse*=ao; reflectedLight.directDiffuse*=mix(1.,ao,.55); }
`;
const glowMat = m => { m.onBeforeCompile = s => { s.uniforms.glowK = GLOW.k;
  s.vertexShader = VS + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGc = gc; vMt = mt; vP = position; vN = normal; vWn = mat3(modelMatrix) * normal; vWy = (modelMatrix * vec4(transformed, 1.)).y;');
  s.fragmentShader = FS + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PAT).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGc * glowK;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + LIT); };
  m.customProgramCacheKey = () => 'mat4'; return m; };
export const kit = () => { const gs = [];
  const put = (g, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); gs.push(c == null ? g : paint(g, c)); return K; };
  const K = { gs, put,
    box: (w, h, d, x, y, z, c, ry = 0) => put(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry),
    cyl: (r0, r1, h, x, y, z, c, n = 16, ry = 0) => put(new T.CylinderGeometry(r1, r0, h, n), c, x, y + h / 2, z, ry),
    cone: (r, h, x, y, z, c, n = 16, ry = 0) => put(new T.ConeGeometry(r, h, n), c, x, y + h / 2, z, ry),
    sph: (r, x, y, z, c, sx = 1, sy = 1, sz = 1, n = 16) => put(new T.SphereGeometry(r, n, Math.max(6, n * .7 | 0)).scale(sx, sy, sz), c, x, y, z),
    lathe: (pts, x, y, z, c, n = 24, ry = 0) => put(lathe(pts, n), c, x, y, z, ry),
    tor: (R, r, x, y, z, c, arc = PI * 2, rx = 0, ry = 0, n = 24) => put(new T.TorusGeometry(R, r, 8, n, arc), c, x, y, z, ry, rx),
    /* 사방으로 내려오는 지붕: 아래 네 귀가 살짝 들린다(lift) */
    hip: (w, d, h, tw, td, x, y, z, c, lift = 0, ry = 0, n = 40) => { const g = new T.CylinderGeometry(1, 1, h, n, 1); warp(g, (px, py, pz) => { const a = Math.max(Math.abs(px), Math.abs(pz)) || 1, sx = px / a, sz = pz / a, top = py > 0, e = top ? 0 : lift * Math.min(Math.abs(sx), Math.abs(sz)) ** 3 + lift * .25 * Math.max(Math.abs(sx), Math.abs(sz)) ** 8; return [sx * (top ? tw : w) / 2, py + h / 2 + e, sz * (top ? td : d) / 2]; }); return put(g, c, x, y, z, ry); },
    tri: (w, h, d, x, y, z, c, ry = 0) => { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]); return put(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c, x, y, z, ry); },
    tree: (x, z, s = 1, kind = 'round', seed = 1) => tree(K, x, z, s, kind, seed),
    rock: (x, y, z, s, c0 = '#8b8478', c1 = '#b9b2a4', seed = 1, sq = .7) => { const g = new T.IcosahedronGeometry(1, 1); warp(g, (a, b, c) => { const k = .8 + .4 * noise(a * 1.7 + seed * 3.1, c * 1.7 + b + seed); return [a * k, b * k * sq, c * k]; }); return put(paint(g, (a, b, c) => C(c0).lerp(C(c1), Math.min(1, Math.max(0, b * .5 + .45 + (noise(a * 4 + seed, c * 4) - .5) * .5)))).scale(s, s, s), null, x, y, z); },
    geo: () => merge(gs),
    mesh: (o = {}) => { const m = new T.Mesh(glowAttr(merge(gs)), glowMat(o.std ? std('#fff', o.r ?? .5, o.m ?? 0, { vertexColors: true }) : lam('#fff', { vertexColors: true, ...(o.mo || {}) }))); m.castShadow = o.cast ?? true; m.receiveShadow = true; return m; } };
  return K; };
/* 나무: 모양마다 둥근 장난감 느낌 */
const vary = (c, r, k = .08) => '#' + C(c).offsetHSL((r() - .5) * .03, (r() - .5) * k, (r() - .5) * k).getHexString();
export const tree = (K, x, z, s, kind, seed) => { const r = rng(seed * 97 + (x * 13 | 0) + (z * 7 | 0));
  if (kind == 'round' || kind == 'cherry' || kind == 'olive') { const lc = kind == 'cherry' ? '#f4b6c6' : kind == 'olive' ? '#9fae86' : '#5f9e4a'; K.cyl(.09 * s, .06 * s, 1.1 * s, x, 0, z, kind == 'olive' ? '#7a6a58' : '#7b5a3e', 7); for (let i = 0; i < 3; i++) K.sph(.55 * s * (1 - i * .15), x + (r() - .5) * .5 * s, (1.35 + i * .32) * s, z + (r() - .5) * .5 * s, vary(lc, r), 1, .85, 1, 10); }
  else if (kind == 'cone') { K.cyl(.08 * s, .06 * s, .5 * s, x, 0, z, '#6b4c34', 6); for (let i = 0; i < 3; i++) K.cone((.75 - i * .2) * s, (1 - i * .12) * s, x, (.35 + i * .55) * s, z, vary('#3f7d52', r), 9); }
  else if (kind == 'cypress') { K.cyl(.06 * s, .05 * s, .3 * s, x, 0, z, '#6b4c34', 6); K.sph(.36 * s, x, 1.25 * s, z, vary('#2f6a45', r), 1, 3.2, 1, 10); }
  else if (kind == 'palm') { const h = 2.6 * s, lean = (r() - .5) * .5; for (let i = 0; i < 6; i++) { const t = i / 6, t2 = (i + 1) / 6; K.cyl(.12 * s * (1 - t * .3), .12 * s * (1 - t2 * .3), h / 6, x + lean * t * t * s, h * t, z, i % 2 ? '#9b7b55' : '#86694a', 7); } const tx = x + lean * s, ty = h; for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + r(); K.put(new T.SphereGeometry(1, 8, 5).scale(.75 * s, .05 * s, .18 * s).translate(.7 * s, 0, 0).rotateZ(-.45).rotateY(a), vary('#4f9a45', r), tx, ty, z); } K.sph(.14 * s, tx, ty - .05, z, '#6b5a2e'); }
  else if (kind == 'acacia') { K.cyl(.1 * s, .07 * s, 1.6 * s, x, 0, z, '#6e5640', 7); K.cyl(.06 * s, .04 * s, .9 * s, x + .3 * s, 1.2 * s, z, '#6e5640', 6, 0); K.sph(1.2 * s, x + .15 * s, 2.15 * s, z, vary('#6f8f3a', r), 1, .22, .9, 14); }
  else if (kind == 'bamboo') { for (let i = 0; i < 6; i++) { const bx = x + (r() - .5) * .9 * s, bz = z + (r() - .5) * .9 * s, h = (2 + r() * 1.4) * s; K.cyl(.05 * s, .045 * s, h, bx, 0, bz, vary('#7fae4a', r), 6); for (let j = 1; j < 4; j++) K.sph(.28 * s, bx + (r() - .5) * .3, h * (.55 + j * .15), bz + (r() - .5) * .3, vary('#5a9a3c', r), 1, .35, 1, 8); } }
  else if (kind == 'bush') K.sph(.5 * s, x, .3 * s, z, vary('#5f9e4a', r), 1.2, .7, 1, 10);
  return K; };
/* 작은 집(유럽풍·흰 벽·지붕 색 고르기) */
export const house = (K, x, z, w, d, h, wall, roof, ry = 0, flat = 0) => { K.box(w, h, d, x, 0, z, wall, ry); if (flat) K.box(w + .1, .12, d + .1, x, h, z, roof, ry); else K.put(new T.CylinderGeometry(.001, w * .62, h * .55, 4, 1).rotateY(PI / 4).scale(1, 1, d / w), roof, x, h + h * .275, z, ry); const c = Math.cos(ry), s = Math.sin(ry); for (const k of [-.25, .25]) K.box(w * .16, h * .22, .02, x + c * k * w + s * d / 2, h * .45, z - s * k * w + c * d / 2, '#4a6478', ry); return K; };
