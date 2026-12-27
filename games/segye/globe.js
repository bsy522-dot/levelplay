// 지구본: 진짜 지구 사진을 종이 지도처럼(밝은 바다·해안선·경위선·낮과 밤), 핀·이름표, 큰 원 비행길, 밝은 하늘 배경
import { T, V, C, PI, TAU, D2R, clamp, mix, sm, GS, GC, W, H, tex, scr, reborn, damp, wrap, onsize, std } from './base.js';
import { L, LAB, sunLL, nmOf } from './data.js';
import { tag } from './ui.js';
import { makePlane, makeBalloon } from './plane.js';
export const ll2v = (la, lo, r = 1, o = V()) => { const a = la * D2R, b = lo * D2R, c = Math.cos(a); return o.set(c * Math.cos(b) * r, Math.sin(a) * r, -c * Math.sin(b) * r); };
export const v2ll = v => { const l = v.length(); return { la: Math.asin(clamp(v.y / l, -1, 1)) / D2R, lo: Math.atan2(-v.z, v.x) / D2R }; };
export const angOf = (a, b) => ll2v(a.la, a.lo).angleTo(ll2v(b.la, b.lo));
/* ---------- 바닷가 지도: 지구 사진에서 땅과 바다를 갈라 흐리게 번진 값(얕은 바다 색·해안선)을 한 번 굽는다 ---------- */
const CW = 1024, CH = 512, cd = new Uint8Array(CW * CH * 4).fill(0), coast = new T.DataTexture(cd, CW, CH); coast.wrapS = T.RepeatWrapping; coast.magFilter = coast.minFilter = T.LinearFilter; coast.generateMipmaps = false; coast.needsUpdate = true;
const blur = (m, r) => { const o = new Float32Array(m.length), t = new Float32Array(m.length), n = 2 * r + 1; for (let y = 0; y < CH; y++) { let s = 0; for (let k = -r; k <= r; k++) s += m[y * CW + (k + CW) % CW]; for (let x = 0; x < CW; x++) { t[y * CW + x] = s / n; s += m[y * CW + (x + r + 1) % CW] - m[y * CW + (x - r + CW) % CW]; } } for (let x = 0; x < CW; x++) { let s = 0; for (let k = -r; k <= r; k++) s += t[clamp(k, 0, CH - 1) * CW + x]; for (let y = 0; y < CH; y++) { o[y * CW + x] = s / n; s += t[Math.min(CH - 1, y + r + 1) * CW + x] - t[Math.max(0, y - r) * CW + x]; } } return o; };
let baked = 0; const bake = img => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, CW, CH); const p = g.getImageData(0, 0, CW, CH).data, m = new Float32Array(CW * CH);
  for (let i = 0; i < m.length; i++) m[i] = Math.abs(p[i * 4] - 30) + Math.abs(p[i * 4 + 1] - 59) + Math.abs(p[i * 4 + 2] - 117) > 44 ? 1 : 0; // 이 사진의 바다는 한 가지 색(30,59,117)
  const a = blur(blur(m, 2), 2), b = blur(blur(m, 10), 10); for (let i = 0; i < m.length; i++) { const y = CH - 1 - (i / CW | 0), j = (y * CW + i % CW) * 4; cd[j] = m[i] * 255; cd[j + 1] = Math.min(255, a[i] * 380); cd[j + 2] = Math.min(255, b[i] * 420); cd[j + 3] = 255; } coast.needsUpdate = true; baked = 1; };
reborn.push(() => coast.needsUpdate = true);
/* ---------- 지구 ---------- */
const EM = tex('earth.jpg'), NM = tex('earth_normal.jpg', 1), CL = tex('clouds.jpg', 1);
const GU = { map: { value: EM }, nm: { value: NM }, cld: { value: CL }, cst: { value: coast }, sunD: { value: V(1, 0, 0) }, lm: { value: V(0, 0, 1) }, tc: { value: 0 }, t: { value: 0 }, night: { value: .6 }, cldK: { value: .32 }, gridK: { value: 1 },
  spA: { value: new T.Vector4(0, 1, 0, 0) }, spB: { value: new T.Vector4(0, 1, 0, 0) }, spAc: { value: C('#e2543b') }, spBc: { value: C('#2c8a6b') }, seaD: { value: C('#3d9fd2') }, seaM: { value: C('#6cbde2') }, seaS: { value: C('#b2e3ee') }, ink: { value: C('#2a4d62') }, grid: { value: C('#1f5f86') }, red: { value: C('#e2543b') }, ready: { value: 0 } };
const VS = `varying vec3 vN,vW,vL; varying vec2 vu; void main(){ vu=uv; vL=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `uniform sampler2D map,nm,cld,cst; uniform vec3 sunD,lm,seaD,seaM,seaS,ink,grid,red,spAc,spBc; uniform vec4 spA,spB; uniform float tc,t,night,cldK,gridK,ready; varying vec3 vN,vW,vL; varying vec2 vu;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float gl(float v,float s,float f){ float d=abs(fract(v/s+.5)-.5)*s; return 1.-smoothstep(f*.55,f*1.6,d); }
vec3 spot(vec4 s,vec3 c,vec3 p,vec3 o){ if(s.w<=0.) return o; float a=acos(clamp(dot(p,s.xyz),-1.,1.)),r=s.w*(.94+.06*sin(t*4.)); o=mix(o,c,smoothstep(r,r*.55,a)*.28); return mix(o,c,(1.-smoothstep(0.,r*.12+.003,abs(a-r)))*.9); }
void main(){ vec3 N=normalize(vN),P=normalize(vL),E=normalize(cameraPosition-vW); vec3 c=texture2D(map,vu).rgb; vec4 k=texture2D(cst,vu);
 float land=ready>.5?smoothstep(.3,.7,k.r):smoothstep(.02,.07,distance(c,vec3(.0137,.0437,.178)));
 vec3 Te=normalize(vec3(P.z,0.,-P.x)+1e-6),Nt=cross(P,Te); vec3 q=texture2D(nm,vu).xyz*2.-1.; vec3 n=normalize(N+(Te*q.x+Nt*q.y)*.85); float rel=(dot(n,lm)-dot(N,lm))*2.4*land;
 vec3 lc=pow(max(c,vec3(0.)),vec3(.8))*1.1; lc=mix(lc,lc*vec3(1.05,1.,.86)+vec3(.02,.016,0.),.5); float snow=smoothstep(.5,.8,min(lc.r,min(lc.g,lc.b))); lc=mix(lc,vec3(.95,.96,.97),snow*.4);
 vec3 sc=mix(seaD,seaM,smoothstep(0.,.32,k.b)); sc=mix(sc,seaS,smoothstep(.06,.6,k.g)); float fk=fwidth(k.g)+1e-4; sc=mix(sc,seaS*1.06,(1.-smoothstep(0.,fk*1.3,abs(k.g-.1)))*.55*ready); sc=mix(sc,seaM*1.05,(1.-smoothstep(0.,fwidth(k.b)*1.3+1e-4,abs(k.b-.12)))*.35*ready);
 vec3 o=mix(sc,lc,land)*(1.+rel); float fr=fwidth(k.r)+1e-4; o=mix(o,ink,(1.-smoothstep(fr*.35,fr*1.5,abs(k.r-.5)))*.5*ready);
 float la=asin(clamp(P.y,-1.,1.))*57.29578,lo=atan(-P.z,P.x)*57.29578,lo2=lo<0.?lo+360.:lo; float fl=min(fwidth(lo),fwidth(lo2)),fa=fwidth(la);
 float g=max(gl(la,15.,fa),gl(lo2,15.,fl)*(1.-smoothstep(70.,80.,abs(la)))); o=mix(o,grid,g*.2*gridK); float eq=(1.-smoothstep(fa*.8,fa*2.,abs(la)))*step(.45,fract(lo2/5.)); o=mix(o,red,eq*.6*gridK);
 o=spot(spA,spAc,P,o); o=spot(spB,spBc,P,o);
 float lb=dot(P,sunD),nt=1.-smoothstep(-.1,.12,lb); o=mix(o,o*vec3(.36,.44,.74)+vec3(.012,.02,.05),nt*night); o+=vec3(1.,.55,.25)*exp(-lb*lb*140.)*.05*night;
 float ck=smoothstep(.32,.95,texture2D(cld,vu+vec2(tc,0.)).r)*cldK; o=mix(o,vec3(1.)*(1.-nt*night*.5),ck);
 o*=.84+.2*max(0.,dot(N,lm)); float f=1.-max(0.,dot(N,E)); o=mix(o,vec3(.88,.95,1.),pow(f,3.)*.5); o*=.985+.03*h2(floor(vu*vec2(4096.,2048.)));
 gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;
const gm = new T.ShaderMaterial({ uniforms: GU, vertexShader: VS, fragmentShader: FS, toneMapped: false, extensions: { derivatives: true } });
export const earth = new T.Mesh(new T.SphereGeometry(1, 128, 80), gm); GS.add(earth);
const halo = new T.Mesh(new T.SphereGeometry(1.085, 64, 40), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'varying vec3 n,w; void main(){ n=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: 'varying vec3 n,w; void main(){ float d=dot(normalize(n),normalize(cameraPosition-w)); float g=pow(clamp(-d/.4,0.,1.),2.2); gl_FragColor=vec4(vec3(.75,.9,1.)*g*.75,1.); }' })); GS.add(halo);
/* 하늘: 화면 전체에 밝은 하늘과 천천히 흐르는 구름 */
const SU = { t: { value: 0 }, asp: { value: 1 } };
const sky = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: SU, depthWrite: false, depthTest: false, toneMapped: false, vertexShader: 'varying vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,.9999,1.); }',
  fragmentShader: `uniform float t,asp; varying vec2 q; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 c=mix(vec3(.93,.97,.98),vec3(.42,.72,.9),pow(q.y,.9)); c=mix(c,vec3(1.,.97,.9),smoothstep(.5,0.,length((q-vec2(.85,.92))*vec2(asp,1.)))*.35); vec2 p=vec2(q.x*asp,q.y)*vec2(2.2,5.)+vec2(t*.02,0.); float k=n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15; float a=smoothstep(.56,.78,k)*smoothstep(.05,.45,q.y)*(1.-smoothstep(.85,1.,q.y)); c=mix(c,vec3(1.),a*.75); c=mix(c,c*vec3(.92,.96,1.),smoothstep(.2,.9,length(q-.5))*.3); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); sky.frustumCulled = false; sky.renderOrder = -9; GS.add(sky);
const hl = new T.HemisphereLight('#ffffff', '#9fb6c4', 1.9), dl = new T.DirectionalLight('#fff6e8', 1.6); GS.add(hl, dl, dl.target);
/* ---------- 핀: 압정 머리(공)와 바늘. 화면에서 늘 같은 크기 ---------- */
const NP = L.length, pinG = new T.SphereGeometry(1, 16, 12), ndG = new T.CylinderGeometry(.13, .03, 1, 6).translate(0, .5, 0);
const heads = new T.InstancedMesh(pinG, std('#fff', .32, 0), NP), needles = new T.InstancedMesh(ndG, std('#b8c0c6', .35, .6), NP); heads.frustumCulled = needles.frustumCulled = false; GS.add(heads, needles);
for (let i = 0; i < NP; i++) heads.setColorAt(i, C('#e2543b'));
const PC = ['#e2543b', '#2c8a6b', '#e7ae37'].map(C), UP = V(0, 1, 0), m4 = new T.Matrix4(), q4 = new T.Quaternion(), s3 = V(), p3 = V(), PV = L.map(c => ll2v(c.la, c.lo));
/* ---------- 비행길(리본): 큰 원 위 점선, 지나간 만큼 진하게 ---------- */
const ribM = (col, dash = 1) => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: { col: { value: C(col) }, prog: { value: 1 }, op: { value: 1 }, dash: { value: dash }, len: { value: 1 } },
  vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 col; uniform float prog,op,dash,len; varying vec2 q; void main(){ float s=q.x/len; if(s>prog+.001&&op<.01) discard; float d=dash>0.?step(.42,fract(q.x*dash)):1.; float a=(s<=prog?1.:.32)*d*op*smoothstep(0.,.25,1.-abs(q.y*2.-1.)); if(q.y>1.5) a=op; if(a<.01) discard; gl_FragColor=vec4(col,a);
#include <colorspace_fragment>
}` });
const ribbon = (A, B, w, frac = 1, head = 0, r = 1.003) => { const a = ll2v(A.la, A.lo), b = ll2v(B.la, B.lo), om = a.angleTo(b), n = Math.max(8, Math.ceil(om * 70 * frac)), P = [], U = [], I = []; const at = (t, o) => { if (om < 1e-5) return o.copy(a); const k = Math.sin(om); return o.copy(a).multiplyScalar(Math.sin((1 - t) * om) / k).addScaledVector(b, Math.sin(t * om) / k).normalize(); };
  const p = V(), p2 = V(), sd = V(); for (let i = 0; i <= n; i++) { const t = i / n * frac; at(t, p); at(Math.min(t + .002, 1), p2); if (t + .002 > 1) { at(t - .002, p2); p2.sub(p).negate(); } else p2.sub(p); sd.crossVectors(p, p2).normalize().multiplyScalar(w); P.push(...p.clone().multiplyScalar(r).add(sd).toArray(), ...p.clone().multiplyScalar(r).sub(sd).toArray()); U.push(t * om, 0, t * om, 1); if (i) { const j = i * 2; I.push(j - 2, j - 1, j, j - 1, j + 1, j); } }
  if (head) { at(frac, p); at(frac - .002, p2); const f = p.clone().sub(p2).normalize(); sd.crossVectors(p, f).normalize(); const b0 = P.length / 3; for (const v of [p.clone().multiplyScalar(r).addScaledVector(sd, w * 3.4), p.clone().multiplyScalar(r).addScaledVector(sd, -w * 3.4), p.clone().multiplyScalar(r).addScaledVector(f, w * 5)]) { P.push(...v.toArray()); U.push(frac * om, 2, ); } I.push(b0, b0 + 1, b0 + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return { g, om }; };
const route = new T.Mesh(new T.BufferGeometry(), ribM('#e2543b', 1 / .028)); route.visible = false; GS.add(route);
const arrow = new T.Mesh(new T.BufferGeometry(), ribM('#2a4d62', 0)); arrow.visible = false; GS.add(arrow);
const trail = new T.Mesh(new T.BufferGeometry(), ribM('#d9a01e', 1 / .016)); trail.visible = false; GS.add(trail);
/* ---------- 탈것 ---------- */
const PL = makePlane(), BL = makeBalloon(); GS.add(PL.G, BL.G); BL.G.visible = false; let ride = PL;
/* ---------- 바깥에 내보내는 것 ---------- */
const focal = () => H / 2 / Math.tan(GC.fov * D2R / 2);
export const G = { la: 36, lo: 127, d: 3.2, tla: 36, tlo: 127, td: 3.2, vla: 0, vlo: 0, dFit: 3.2, dMin: 1.3, names: 1, show: L.map(() => 1), visited: new Set(), sel: -1, hot: -1, auto: 0, at: { la: 37.56, lo: 126.99 }, flight: null, labels: 1, onTagTap: null,
  fit() { const vf = GC.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * GC.aspect); G.dFit = 1 / Math.sin(Math.min(vf, hf) / 2 * .86); },
  look(la, lo, d) { G.tla = clamp(la, -70, 78); G.tlo = lo; if (d != null) G.td = clamp(d, G.dMin, G.dFit * 1.3); },
  jump(la, lo, d) { G.look(la, lo, d); G.la = G.tla; G.lo = G.tlo; if (d != null) G.d = G.td; G.vla = G.vlo = 0; },
  drag(dx, dy) { const k = (G.d - 1) / focal() * 57.3, c = Math.max(.4, Math.cos(G.la * D2R)); G.tlo -= dx * k / c; G.tla = clamp(G.tla + dy * k, -70, 78); G.vlo = damp(G.vlo, -dx * k / c * 45, 10, .016); G.vla = damp(G.vla, dy * k * 45, 10, .016); G.auto = 0; G.fl = 0; },
  z: () => (G.d - 1) / (G.dFit - 1), dOf: z => 1 + (G.dFit - 1) * z,
  fling() { G.fl = 1; }, zoom(k) { G.td = clamp(G.td * (k > 1 ? 1 + (k - 1) * 1.2 : k), G.dMin, G.dFit * 1.3); },
  spot(i, ll, deg = 0, col) { const u = GU[i ? 'spB' : 'spA'].value; if (!ll || !deg) { u.w = 0; return; } const v = ll2v(ll.la, ll.lo); u.set(v.x, v.y, v.z, deg * D2R); if (col) GU[i ? 'spBc' : 'spAc'].value.set(col); },
  ride(kind, liv) { BL.G.visible = kind == 'balloon'; PL.G.visible = !BL.G.visible; ride = BL.G.visible ? BL : PL; if (liv) PL.set(liv); },
  /* 비행: 큰 원을 따라 날아가고, 카메라가 따라간다. 다 오면 resolve */
  fly(A, B, o = {}) { return new Promise(res => { const om = angOf(A, B), km = om * 6371, dur = o.dur || clamp(2.8 + km / 3000, 3, 8); const { g } = ribbon(A, B, 2.6 * (G.dOf(clamp(.3 + om * .4, .36, 1)) - 1) / focal()); route.geometry.dispose(); route.geometry = g; route.material.uniforms.len.value = Math.max(om, 1e-4); route.material.uniforms.prog.value = 0; route.material.uniforms.op.value = 1; route.visible = true; G.flight = { A, B, om, t: 0, dur, res, d0: G.d, d1: G.dOf(clamp(.3 + om * .4, .36, 1)), end: o.end, step: o.step }; }); },
  skip() { if (G.flight) G.flight.t = G.flight.dur; },
  hideRoute() { route.visible = false; },
  arrow(A, B, frac) { if (!A) { arrow.visible = false; return; } const { g, om } = ribbon(A, B, 3.2 * (G.td - 1) / focal(), frac, 1, 1.004); arrow.geometry.dispose(); arrow.geometry = g; arrow.material.uniforms.len.value = Math.max(om * frac, 1e-4); arrow.visible = true; },
  trail(pairs) { trail.geometry.dispose(); if (!pairs.length) { trail.visible = false; return; } const gs = pairs.map(([a, b]) => ribbon(a, b, 1.6 * (G.dFit - 1) / focal(), 1, 0, 1.0025).g); const P = [], U = [], I = []; let o = 0; for (const g of gs) { P.push(...g.attributes.position.array); U.push(...g.attributes.uv.array); I.push(...g.index.array.map(i => i + o)); o += g.attributes.position.count; g.dispose(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); trail.geometry = g; trail.material.uniforms.len.value = 1e9; trail.material.uniforms.prog.value = 1; trail.visible = true; },
  /* 화면 위 한 점 → 핀 번호(가까우면) 또는 지구 위 위도·경도 */
  pick(x, y, all) { let best = -1, bd = 44 * 44; for (let i = 0; i < NP; i++) { if (!G.show[i] && !all) continue; if (PV[i].dot(GC.position) / GC.position.length() < .12) continue; const s = scr(PV[i], GC), d = (s.x - x) ** 2 + (s.y - y + 8) ** 2; if (d < bd) { bd = d; best = i; } } const hit = G.ray(x, y); return { i: best, ll: hit && v2ll(hit) }; },
  ray(x, y) { const rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), GC); const o = rc.ray.origin, d = rc.ray.direction, b = o.dot(d), c = o.lengthSq() - 1, h = b * b - c; if (h < 0) return null; return o.clone().addScaledVector(d, -b - Math.sqrt(h)); },
  scrOf(i, lift = 0) { const s = scr(ll2v(L[i].la, L[i].lo, 1 + lift), GC); s.front = PV[i].dot(GC.position) / GC.position.length() > .15; return s; },
  scrLL(ll, lift = 0) { const v = ll2v(ll.la, ll.lo, 1 + lift), s = scr(v, GC); s.front = v.dot(GC.position) / GC.position.length() > .15; return s; },
  vehicle: () => ride, trailOn: () => trail.visible, setNight(k) { GU.night.value = k; }
};
onsize.push(() => { G.fit(); SU.asp.value = W / H; }); G.fit(); SU.asp.value = W / H;
const pinPx = () => clamp(Math.min(W, H) * .028, 9, 15);
const v1 = V(), v2 = V(), v3 = V(), mx = new T.Matrix4();
const place = (o, la, lo, h, fwd, sc) => { ll2v(la, lo, 1 + h, o.position); v1.copy(o.position).normalize(); v2.copy(fwd).addScaledVector(v1, -fwd.dot(v1)).normalize(); v3.crossVectors(v2, v1); mx.makeBasis(v2, v1, v3); o.quaternion.setFromRotationMatrix(mx); o.scale.setScalar(sc); };
let idleA = 0; const w1 = V(), w2 = V(), w3 = V(), w4 = V();
export const drawGlobe = (dt, t) => { /* 창이 가리는 쪽을 피해 지구를 옆으로 민다 */ const sh = G.shift || { x: 0, y: 0 }; G.ox = damp(G.ox || 0, sh.x, 5, dt); G.oy = damp(G.oy || 0, sh.y, 5, dt); if (Math.abs(G.ox) + Math.abs(G.oy) > .5) GC.setViewOffset(W, H, G.ox, G.oy, W, H); else if (GC.view && GC.view.enabled) GC.clearViewOffset();
  if (!baked && EM.image && EM.image.complete && EM.image.naturalWidth) { bake(EM.image); GU.ready.value = 1; }
  GU.t.value = t; GU.tc.value = t * .0016; SU.t.value = t; const s = sunLL(); ll2v(s.la, s.lo, 1, GU.sunD.value);
  const F = G.flight; let pv = null, fwd = V(1, 0, 0);
  if (F) { F.t = Math.min(F.dur, F.t + dt); const u = F.t / F.dur, e = u * u * u * (u * (u * 6 - 15) + 10), a = ll2v(F.A.la, F.A.lo), b = ll2v(F.B.la, F.B.lo), k = Math.sin(F.om) || 1, at = q => F.om < 1e-5 ? b.clone() : a.clone().multiplyScalar(Math.sin((1 - q) * F.om) / k).addScaledVector(b, Math.sin(q * F.om) / k).normalize();
    pv = at(e); const pn = at(Math.min(1, e + .01)); fwd = e >= .99 ? pv.clone().sub(at(e - .01)) : pn.sub(pv); const ll = v2ll(pv), alt = Math.sin(PI * e) * (.025 + .06 * F.om / PI) + .012;
    route.material.uniforms.prog.value = e; G.at = ll; G.look(ll.la - 6 * Math.sin(PI * e), ll.lo, mix(F.d0, F.d1, Math.sin(PI * Math.min(1, e * 1.25)))); if (u > .8) G.td = mix(F.d1, F.end || G.dOf(.3), sm(.8, 1, u));
    F.alt = alt; F.ll = ll; F.step && F.step(e);
    if (F.t >= F.dur) { G.flight = null; G.at = { la: F.B.la, lo: F.B.lo }; F.res(); }
  }
  // 카메라: 손을 떼면 조금 미끄러진다
  if (!F && G.fl) { G.tlo += G.vlo * dt; G.tla = clamp(G.tla + G.vla * dt, -70, 78); G.vlo = damp(G.vlo, 0, 4, dt); G.vla = damp(G.vla, 0, 4, dt); if (Math.abs(G.vlo) + Math.abs(G.vla) < .5) G.fl = 0; }
  if (G.auto) G.tlo += dt * G.auto;
  G.lo = G.lo + wrap((G.tlo - G.lo) * D2R) / D2R * (1 - Math.exp(-dt * (F ? 3 : 9))); G.la = damp(G.la, G.tla, F ? 3 : 9, dt); G.d = damp(G.d, G.td, 5, dt);
  ll2v(G.la, G.lo, G.d, GC.position); GC.up.set(0, 1, 0); GC.lookAt(0, 0, 0); GC.updateMatrixWorld();
  v1.setFromMatrixColumn(GC.matrixWorld, 0); v2.setFromMatrixColumn(GC.matrixWorld, 1); v3.copy(GC.position).normalize(); GU.lm.value.copy(v3).multiplyScalar(.75).addScaledVector(v2, .55).addScaledVector(v1, -.35).normalize(); dl.position.copy(GU.lm.value).multiplyScalar(5);
  // 핀
  const fp = focal(), px = pinPx();
  for (let i = 0; i < NP; i++) { const c = L[i], on = G.show[i], dist = PV[i].distanceTo(GC.position), s = on ? px * dist / fp : 0, hot = i == G.hot ? 1.45 + Math.sin(t * 6) * .12 : i == G.sel ? 1.3 : 1;
    q4.setFromUnitVectors(UP, PV[i]); p3.copy(PV[i]).multiplyScalar(1 + s * 1.6 * hot); m4.compose(p3, q4, s3.setScalar(s * .55 * hot)); heads.setMatrixAt(i, m4); m4.compose(PV[i], q4, s3.set(s * .55, s * 1.6 * hot, s * .55)); needles.setMatrixAt(i, m4);
    heads.setColorAt(i, G.visited.has(c.id) ? PC[1] : c.home ? PC[2] : PC[0]); }
  heads.instanceMatrix.needsUpdate = needles.instanceMatrix.needsUpdate = true; heads.instanceColor.needsUpdate = true;
  // 탈것
  const vd = (pv || ll2v(G.at.la, G.at.lo)).distanceTo(GC.position), vs = clamp(46 * vd / fp, .012, .16) * (ride == BL ? .8 : 1);
  if (F) place(ride.G, F.ll.la, F.ll.lo, F.alt, fwd, vs);
  else if (G.auto) { /* 첫 화면에선 보이는 쪽에서 둥글게 돈다 */ idleA += dt * .3; const co = Math.cos(idleA), si = Math.sin(idleA); w1.setFromMatrixColumn(GC.matrixWorld, 0); w2.setFromMatrixColumn(GC.matrixWorld, 1); w3.copy(GC.position).normalize().multiplyScalar(.78).addScaledVector(w1, co * .58).addScaledVector(w2, si * .42 + .08).normalize(); w4.copy(w1).multiplyScalar(-si * .58).addScaledVector(w2, co * .42); const ll = v2ll(w3); place(ride.G, ll.la, ll.lo, .08, w4, vs * 1.7); }
  else { const v = ll2v(G.at.la, G.at.lo); place(ride.G, G.at.la, G.at.lo, px * vd / fp * 2.7 + vs * .1, V(0, 1, 0).cross(v).negate().addScaledVector(V(0, 1, 0), .001), vs * .85); }
  ride.draw(dt);
  // 이름표
  if (G.labels) { const cz = GC.position.length();
    for (const [k, nm, la, lo] of LAB) { if (k == 'kr' && nm == '독도' && G.z() > .16) { tag('lab' + nm + la, null); continue; } const v = ll2v(la, lo), f = v.dot(GC.position) / cz; if (f < .3 || (k == 'ct' && G.z() < .1) || (k == 'oc' && G.z() < .06)) { tag('lab' + nm + la, null); continue; } const s = scr(v, GC); tag('lab' + nm + la, { x: s.x, y: s.y - 8, o: clamp((f - .3) * 4) }, nm, k, k == 'kr' ? 8 : k == 'ct' ? 3 : 1); }
    for (let i = 0; i < NP; i++) { const c = L[i]; if (!G.show[i] || !G.names && i != G.sel) { tag('p' + i, null); continue; } const f = PV[i].dot(GC.position) / cz; if (f < .2) { tag('p' + i, null); continue; } const dist = PV[i].distanceTo(GC.position), s = scr(ll2v(c.la, c.lo, 1 + px * dist / fp * 2.3), GC); tag('p' + i, { x: s.x, y: s.y, up: 1, o: clamp((f - .2) * 4) }, nmOf(c), (c.home ? 'kr' : G.visited.has(c.id) ? 'v' : '') + (i == G.sel ? ' big' : ''), i == G.sel ? 12 : 5); } }
};
