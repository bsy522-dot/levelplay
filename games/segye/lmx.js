// 세계 여행: 약한 곳을 다시 지을 때 쓰는 부품
// 진짜 나무(문명진화 nature.js 의 TREES) · 폭포 물줄기·물안개·물거품 · 둥근 돌덩이 · 오페라하우스 껍질 · 계단 · 돌짐승
import { T, V, C, PI, lam, merge, paint, warp, noise } from './base.js';

/* ---------- 진짜 나무: 문명진화 nature.js 의 TREES(참나무 둘·소나무 둘)를 그대로 쓴다 ----------
   불러오는 데 PC 0.07초·느린 폰 0.3초라 처음부터 싣지 않고, 나무가 필요한 곳을 지을 때만 기다린다(game.js visit). */
let NAT = null, NATP = null;
export const loadNat = () => NATP ||= import('../munmyeong/nature.js').then(m => (NAT = m)).catch(() => null);
export const NEED_NAT = new Set(['br', 'jp']);
const LEAFM = new Map();
const leafMat = map => { if (!LEAFM.has(map)) { const m = lam('#fff', { map, vertexColors: true, alphaTest: .45, side: 2 }); m.userData.keep = true; LEAFM.set(map, m); } return LEAFM.get(map); };
/* list: [x, y, z, 크기, 나무 번호(0·1 참나무, 2·3 소나무), 돌림]. 줄기는 섬 그물에 합치고 잎은 잎 그림마다 한 묶음.
   tint: 잎 색을 밝기만 남기고 이 색으로(벚꽃) */
export const realTrees = (K, X, list, tint = null) => {
  if (!NAT) return false; const by = new Map(), tc = tint && C(tint);
  for (const [x, y, z, s, k = 0, ry = 0] of list) { const t = NAT.TREES[k];
    K.put(t.t.clone().scale(s, s, s).rotateY(ry), null, x, y, z);
    const l = t.l.clone().scale(s, s, s).rotateY(ry).translate(x, y, z);
    if (tc) { const c = l.attributes.color; for (let i = 0; i < c.count; i++) { const L = .45 + (c.getX(i) * .3 + c.getY(i) * .59 + c.getZ(i) * .11) * 1.7; c.setXYZ(i, Math.min(1, tc.r * L), Math.min(1, tc.g * L), Math.min(1, tc.b * L)); } }
    if (!by.has(t.m)) by.set(t.m, []); by.get(t.m).push(l); }
  for (const [map, gs] of by) X.dyn.push(new T.Mesh(merge(gs), leafMat(map)));
  return true; };

/* ---------- 휘어 도는 띠: prof = [[반지름, 높이, v], …] 를 각 th0→th1 로 돌린다(x = r·sinθ, z = r·cosθ) ---------- */
export const sweep = (prof, th0, th1, n) => { const P = [], U = [], I = [], m = prof.length;
  for (let i = 0; i <= n; i++) { const th = th0 + (th1 - th0) * i / n, s = Math.sin(th), c = Math.cos(th); for (const [r, y, v] of prof) { P.push(r * s, y, r * c); U.push(i / n, v); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('fq', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };

/* ---------- 물줄기: 세로로 흐르는 결 두 겹(느린 굵은 결 + 빠른 가는 결), 위는 맑은 청록, 아래로 갈수록 거품이 섞여 희다 ----------
   빛을 받는 재질이라 밤에는 함께 어두워진다. veil = 앞에 한 겹 더 드리운 반투명 물보라 */
const FALL = `uniform float ft; varying vec2 vfq; float fh(float x){ return fract(sin(x*91.7)*437.5); } float fn(float x){ float i=floor(x),f=fract(x); return mix(fh(i),fh(i+1.),f*f*(3.-2.*f)); }
vec4 fallC(vec2 q,float veil){ float x=q.x*150., y=q.y; float s=fn(x*.37)+.5*fn(x*1.3+7.), sp=.9+.6*fn(x*.23+3.);
  float a=fract(y*2.4-ft*sp+s), b=fract(y*5.3-ft*sp*1.7+s*2.3+fn(x*.11)*3.); float st=smoothstep(0.,.55,a)*smoothstep(1.,.7,a), st2=smoothstep(.35,.95,b), w=clamp(.55*st+.45*st2,0.,1.);
  vec3 c=mix(vec3(.24,.54,.55),vec3(.55,.76,.78),smoothstep(.02,.4,y)); c=mix(c,vec3(.96,.98,1.),clamp(w*(.3+.9*y)+smoothstep(.72,1.,y)*.75,0.,1.)); c*=.84+.22*fn(x*.8+11.);
  float al=veil>.5?clamp(w*(.3+.8*y),0.,1.)*smoothstep(0.,.12,y)*smoothstep(1.,.86,y)*.85:1.; return vec4(c,al); }`;
const MIST = `uniform float ft; varying vec2 vfq; float mh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float mn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y); }`;
const fluid = (key, head, body, o, t, glow) => { const m = lam('#fff', { side: 2, ...o }); m.userData.noCast = 1;
  m.onBeforeCompile = s => { s.uniforms.ft = t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fq; varying vec2 vfq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvfq=fq;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
    if (glow) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.2;'); };
  m.customProgramCacheKey = () => key; return m; };
export const fallMats = t => ({
  a: fluid('fallA', FALL, '{ vec4 fc=fallC(vfq,0.); diffuseColor.rgb=fc.rgb; }', {}, t, 1),
  b: fluid('fallB', FALL, '{ vec4 fc=fallC(vfq,1.); diffuseColor.rgb=fc.rgb; diffuseColor.a=fc.a; }', { transparent: true, depthWrite: false }, t, 1),
  /* 물거품 띠(물 위, 폭포 쪽이 짙다)와 물안개 막(발치에서 피어올라 위로 옅어진다) */
  foam: fluid('foam', MIST, '{ vec2 q=vfq; float k=mn(q*vec2(70.,5.)+vec2(0.,-ft*1.2))*.6+mn(q*vec2(150.,11.)+vec2(ft*.6,-ft*2.))*.4; diffuseColor.rgb=vec3(.97,.99,1.); diffuseColor.a=smoothstep(.32,.7,k+(1.-q.y)*.35)*pow(1.-q.y,1.2)*.95; }', { transparent: true, depthWrite: false }, t, 1),
  mist: fluid('mist', MIST, '{ vec2 q=vfq; float k=mn(q*vec2(26.,2.5)+vec2(0.,-ft*.45))*.55+mn(q*vec2(60.,5.)+vec2(ft*.25,-ft*.8))*.45; diffuseColor.rgb=vec3(.95,.97,1.); diffuseColor.a=smoothstep(.25,.8,k)*pow(1.-q.y,1.4)*smoothstep(0.,.08,q.y)*.8; }', { transparent: true, depthWrite: false }, t, 0) });

/* ---------- 모서리가 둥근 상자(p 가 클수록 각진다): 돌을 깎은 덩이 ---------- */
export const rbox = (w, h, d, p = 4, sx = 6, sy = 4) => { const g = new T.BoxGeometry(w, h, d, sx, sy, sx); const hw = w / 2, hd = d / 2;
  return warp(g, (x, y, z) => { const u = x / hw, v = z / hd, m = Math.max(Math.abs(u), Math.abs(v)); if (!m) return [x, y, z]; const r = (Math.abs(u) ** p + Math.abs(v) ** p) ** (1 / p), k = m / r; return [x * k, y, z * k]; }); };

/* ---------- 오페라하우스 껍질: 앞은 뾰족한 아치, 뒤로 갈수록 땅으로 내려앉는다. 타일은 꼭대기에서 퍼지는 갈매기 무늬 ----------
   얇은 껍질 두 장(겉·속)을 맞붙이고, 앞 아치에는 청동빛 유리벽 */
export const shellGeo = (w, h, d, glass = '#3a3430') => { const n = 22, m = 14, out = [], inn = [], P = [], Q = [];
  const pt = (s, t, k0) => { const k = Math.sqrt(Math.max(0, 1 - t * t)), y = h * Math.pow(Math.max(0, 1 - Math.abs(s)), .62) * k * k0; return [s * w / 2 * (.22 + .78 * k), y, -t * d]; };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = -1 + 2 * i / n, t = j / m; P.push(...pt(s, t, 1)); Q.push(...pt(s * .985, t, .96)); }
  const I = [], J = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); J.push(a, a + 1, b, b, a + 1, b + 1); }
  const mk = (p, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g.toNonIndexed(); };
  const tile = (x, y, z) => { const s = Math.abs(x) / (w / 2), t = -z / d; return Math.floor(s * 3.5 + t * 2.5) % 2 ? '#f9f7f1' : '#e8e2d4'; };
  out.push(paint(mk(P, I), tile)); inn.push(paint(mk(Q, J), '#d8d2c2'));
  const sh = new T.Shape(); for (let i = 0; i <= 24; i++) { const s = -1 + 2 * i / 24; sh.lineTo(s * w / 2 * .97, h * .97 * Math.pow(1 - Math.abs(s), .62)); }
  const gl = new T.ShapeGeometry(sh).translate(0, 0, -.22); const mul = []; for (let x = -w / 2 + w / 8; x < w / 2 - .01; x += w / 8) { const hh = h * .95 * Math.pow(Math.max(0, 1 - Math.abs(x) / (w / 2 * .97)), .62); if (hh > .1) mul.push(new T.BoxGeometry(.035, hh, .05).translate(x, hh / 2, -.2)); }
  return merge([...out, ...inn, paint(gl, glass), ...mul.map(g => paint(g, '#5a4e44'))]); };

/* ---------- 계단: z0 에서 +z 쪽으로 n 칸, 높이 H, 바닥 y0 ---------- */
export const stairs = (K, x, y0, z0, w, H, n, dz, c) => { for (let k = 0; k < n; k++) K.box(w, H * (n - k) / n, dz, x, y0, z0 + k * dz + dz / 2, c); return K; };

/* ---------- 앉은 돌짐승(서수): 받침 · 몸 · 가슴 · 머리 · 주둥이 · 귀 · 말린 꼬리 ---------- */
export const beast = (K, x, y, z, ry = 0, s = 1, c = '#d9d1bf') => { const g = []; const P = (geo, px, py, pz) => g.push(geo.translate(px * s, py * s, pz * s));
  P(new T.BoxGeometry(.22 * s, .07 * s, .3 * s), 0, .035, 0); P(new T.SphereGeometry(.1 * s, 12, 9).scale(1, .95, 1.25), 0, .15, -.02); P(new T.SphereGeometry(.085 * s, 12, 9), 0, .22, .07);
  P(new T.SphereGeometry(.075 * s, 12, 9).scale(1.05, 1, 1), 0, .31, .09); P(new T.BoxGeometry(.08 * s, .05 * s, .06 * s), 0, .29, .16); for (const a of [-1, 1]) { P(new T.ConeGeometry(.025 * s, .06 * s, 6), a * .05, .38, .08); P(new T.CylinderGeometry(.022 * s, .026 * s, .12 * s, 6), a * .05, .1, .09); }
  P(new T.TorusGeometry(.045 * s, .016 * s, 6, 12, PI * 1.4).rotateY(PI / 2), 0, .2, -.15);
  const m = merge(g.map(q => paint(q, c))); K.put(m, null, x, y, z, ry); return K; };
