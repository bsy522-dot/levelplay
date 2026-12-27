// 바탕: 화면·하늘·빛·소리·작은 도구. 길이 1 = 1m
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU, snd as sn0 } from '../munmyeong/core.js';
import { puff, fx, tween, tweens } from '../munmyeong/fx.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // 문명진화의 '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, CU, puff, fx, tween, tweens };
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; vec3 c=1.-exp(-color*1.1-color*color*.4); float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.08),0.,1.); }');
ren.toneMapping = T.CustomToneMapping; ren.toneMappingExposure = 1; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; cam.fov = 40; cam.near = .1; cam.far = 400;
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
export const shuf = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
/* 화면 크기. oy 만큼 그림을 위로 올린다(아래 판이 가리는 만큼) */
export let W = 1, H = 1; export const VW = { oy: 0 }; export const onsize = [];
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; view(); onsize.forEach(f => f()); }; addEventListener('resize', size);
export const view = () => { const y = Math.round(VW.oy * H); if (y) cam.setViewOffset(W, H, 0, y, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };
const rc = new T.Raycaster(), nv = new T.Vector2(); export const ray = (x, y) => { nv.set(x / W * 2 - 1, -(y / H) * 2 + 1); rc.setFromCamera(nv, cam); return rc.ray; };
export const onPlane = (x, y, n, p0) => { const r = ray(x, y), d = n.dot(r.direction); if (Math.abs(d) < 1e-4) return null; const t = n.dot(V().subVectors(p0, r.origin)) / d; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; };
export const pickObj = (x, y, L) => { const r = ray(x, y); rc.ray.copy(r); const h = rc.intersectObjects(L, true); return h[0] || null; };
/* ---------- 재질·모양 도구: 같은 색은 한 재질을 같이 쓴다 ---------- */
const MC = new Map(); export const M = (c, r = .8, m = 0, o) => { const k = c + r + m + (o ? JSON.stringify(o) : ''); let q = MC.get(k); if (!q) { const { tx, ta, ...p } = o || {}; q = new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...p }); if (tx) q.userData.tx = tx; if (ta != null) q.userData.ta = ta; q.keep = 1; MC.set(k, q); } return q; };
export const box = (w, h, d, m, x = 0, y = 0, z = 0, p) => add(new T.BoxGeometry(w, h, d), typeof m == 'string' ? M(m) : m, x, y, z, p);
export const cyl = (r0, r1, h, m, x = 0, y = 0, z = 0, p, n = 24) => add(new T.CylinderGeometry(r0, r1, h, n), typeof m == 'string' ? M(m) : m, x, y, z, p);
export const ball = (r, m, x = 0, y = 0, z = 0, p, n = 20) => add(new T.SphereGeometry(r, n, Math.round(n * .7)), typeof m == 'string' ? M(m) : m, x, y, z, p);
export const lat = (pts, m, x = 0, y = 0, z = 0, p, n = 40) => add(lathe(pts, n), typeof m == 'string' ? M(m) : m, x, y, z, p);
export const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p && p.add(g); return g; };
/* 다 쓴 장면을 치운다: 같이 쓰는 재질(keep)은 남긴다 */
export const drop = g => { if (!g) return; g.parent && g.parent.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); const L = o.material ? [].concat(o.material) : []; for (const m of L) if (!m.keep) { for (const k of ['map', 'normalMap', 'emissiveMap', 'alphaMap', 'roughnessMap']) m[k] && !m[k].keep && m[k].dispose(); m.dispose(); } }); };
/* 글자·그림을 그린 판 */
export const tex = (w, h, f, o) => cv(w, h, f, o);
/* ---------- 하늘: 위·가운데·아래 색, 해 빛무리, 밤별 ---------- */
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { top: { value: C('#5a9ee0') }, mid: { value: C('#cfe3f0') }, low: { value: C('#efe6d2') }, sunD: { value: V(0, 1, 0) }, sc: { value: C('#fff3d6') }, night: { value: 0 }, cl: { value: .6 }, tm: CU.time },
  vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }',
  fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,sunD,sc; uniform float night,cl,tm; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(mid,top,smoothstep(.0,.6,y)); c=mix(low,c,smoothstep(-.08,.16,y)); float s=max(0.,dot(n,sunD)); if(y>.0&&cl>0.){ vec2 p=n.xz/(y+.2)*1.4+vec2(tm*.004,0.); float q=vn(p)*.55+vn(p*2.1)*.3+vn(p*4.4)*.15; float a=smoothstep(.55,.8,q)*smoothstep(.0,.2,y)*cl; c=mix(c,mix(vec3(1.),low,.3)*(1.-night*.8),a*.8); } c+=sc*(pow(s,900.)*3.+pow(s,14.)*.22); vec2 g=floor(n.xz/(abs(y)+.4)*230.); c+=night*step(.9965,h2(g))*smoothstep(.04,.3,y)*(.6+.4*sin(tm*3.+g.x)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(300, 32, 18), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.background = new T.Color('#e9dcc0');
{ const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.95,.92,.86),vec3(.55,.68,.85),smoothstep(0.,.8,n.y)); c=mix(vec3(.45,.4,.33),c,smoothstep(-.05,.08,n.y)); c+=vec3(1.,.9,.75)*pow(max(0.,dot(n,normalize(vec3(-.5,.7,.55)))),30.)*5.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; S.environment.keep = 1; p.dispose(); }
/* 장면 빛 묶음: 하늘 세 색·해 방향·세기·안개 */
const LK = {
  day: { sky: ['#5a9ee0', '#cfe3f0', '#efe6d2'], sun: [-.45, .75, .5], sc: '#fff1d8', si: 2.6, hc: ['#dbe9ff', '#b9a988'], hi: 1.1, fog: ['#e4e2d6', 45, 190], ex: 1, cl: .6 },
  gold: { sky: ['#6f9fd6', '#f2d7b0', '#f6e2c2'], sun: [-.7, .32, .45], sc: '#ffd59a', si: 2.7, hc: ['#ffe6c7', '#8f7d63'], hi: 1, fog: ['#ecd8b8', 40, 170], ex: 1.05, cl: .5 },
  desert: { sky: ['#5d9ad6', '#f0dcb6', '#f7e5c4'], sun: [-.3, .8, .4], sc: '#fff0d0', si: 3, hc: ['#fff0d8', '#c7a46c'], hi: 1.15, fog: ['#f0dcb8', 50, 200], ex: 1, cl: .15 },
  rain: { sky: ['#7c8c98', '#b9c3c6', '#cfd2c9'], sun: [-.2, .85, .4], sc: '#e8ecef', si: 1.5, hc: ['#d6e0e8', '#8a8a78'], hi: 1.45, fog: ['#c3c8c4', 25, 120], ex: 1.05, cl: 1 },
  night: { sky: ['#0c1430', '#1f2b52', '#3a3d55'], sun: [.4, .7, -.5], sc: '#9fb3e0', si: .55, hc: ['#7f93c9', '#2a2a3a'], hi: .55, fog: ['#262c44', 40, 200], ex: 1.25, cl: .15, night: 1 },
  room: { sky: ['#e9dcc0', '#e9dcc0', '#e9dcc0'], sun: [-.5, .7, .6], sc: '#ffe9c8', si: 2.2, hc: ['#fff2dc', '#8a7660'], hi: .9, fog: ['#e9dcc0', 60, 220], ex: 1.05, cl: 0 },
  dark: { sky: ['#14161c', '#14161c', '#14161c'], sun: [-.4, .8, .5], sc: '#b8c4d8', si: .35, hc: ['#55607a', '#1e1e24'], hi: .35, fog: ['#14161c', 60, 220], ex: 1.1, cl: 0 },
  sea: { sky: ['#4f92d8', '#cde3f0', '#e8eee8'], sun: [.5, .6, -.2], sc: '#fff3dc', si: 2.6, hc: ['#d9e9ff', '#6f8a8a'], hi: 1.15, fog: ['#dbe6e8', 60, 240], ex: 1, cl: .5 },
};
export const look = k => { const L = LK[k] || LK.day; skyM.uniforms.top.value.set(L.sky[0]); skyM.uniforms.mid.value.set(L.sky[1]); skyM.uniforms.low.value.set(L.sky[2]); skyM.uniforms.night.value = L.night || 0; skyM.uniforms.cl.value = L.cl; const d = V(...L.sun).normalize(); skyM.uniforms.sunD.value.copy(d); skyM.uniforms.sc.value.set(L.sc); sun.color.set(L.sc); sun.intensity = L.si; hemi.color.set(L.hc[0]); hemi.groundColor.set(L.hc[1]); hemi.intensity = L.hi; S.fog.color.set(L.fog[0]); S.fog.near = L.fog[1]; S.fog.far = L.fog[2]; ren.toneMappingExposure = L.ex; sky.visible = k != 'room' && k != 'dark'; S.background.set(L.sky[2]); LOOK.dir.copy(d); LOOK.k = k; ren.shadowMap.needsUpdate = true; };
export const LOOK = { dir: V(0, 1, 0), k: 'day' };
export const fitSun = (x, z, r, y = 0) => { const s = sun.shadow.camera; if (s.right != r) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 160; s.updateProjectionMatrix(); } sun.target.position.set(x, y, z); sun.position.copy(sun.target.position).addScaledVector(LOOK.dir, 70); };
/* ---------- 카메라: 바라볼 곳(t)·거리(d)·방향(a 좌우, e 위아래). 세로 화면이면 조금 물러난다 ---------- */
export const CAM = { t: V(0, 1, 0), d: 8, a: 0, e: .3, fov: 40, k: 1, go: null, off: V() };
const camPos = (q, o) => { const t = V(...(q.t.isVector3 ? q.t.toArray() : q.t)).add(CAM.off), asp = W / H, far = q.d * (asp < 1 ? mix(1, q.fit ?? 1.55, clamp((1 - asp) / .55)) : 1); o.t.copy(t); o.p.set(t.x + Math.sin(q.a) * Math.cos(q.e) * far, t.y + Math.sin(q.e) * far, t.z + Math.cos(q.a) * Math.cos(q.e) * far); };
const A = { p: V(), t: V() }, B = { p: V(), t: V() }; let ct = 1, cd = 1, cq = null;
export const shot = (q, dur = 1.2) => { cq = q; CAM.off.set(0, 0, 0); camPos(q, B); A.p.copy(cam.position); A.t.copy(CAM.t); ct = dur ? 0 : 1; cd = dur || 1; if (!dur) { cam.position.copy(B.p); CAM.t.copy(B.t); cam.lookAt(CAM.t); } };
export const camBusy = () => ct < .9;
export const camTick = dt => { if (!cq) return; if (ct < 1) { ct = Math.min(1, ct + dt / cd); const e = ease(ct); cam.position.lerpVectors(A.p, B.p, e); CAM.t.lerpVectors(A.t, B.t, e); } else { camPos(cq, B); cam.position.lerp(B.p, Math.min(1, dt * 6)); CAM.t.lerp(B.t, Math.min(1, dt * 6)); } cam.lookAt(CAM.t); };
onsize.push(() => cq && camPos(cq, B)); size();
/* ---------- 소리: 모두 그 자리에서 만든다 ---------- */
let mute = 0; const { nz: n0, tone: t0, on } = sn0, nz = (...a) => mute || n0(...a), tone = (...a) => mute || t0(...a);
export const snd = { on, nz, tone, set mute(v) { mute = v; if (v) sn0.bg(0, 0, 0); }, get mute() { return mute; },
  pop: () => tone(460, .14, .08, 'sine', 820), tick: () => tone(1500, .05, .025, 'square', 1400), flap: () => { nz(2600, 2.5, .12, .025); tone(900, .04, .02, 'square', 600); },
  whistle: () => { for (const [f, a] of [[740, 0], [880, 0], [740, .55], [880, .55]]) { tone(f, .06, .45, 'sawtooth', f * .99, a); tone(f * 2, .02, .4, 'sine', f * 2, a); } nz(3000, .4, .05, .9); },
  chug: () => { nz(500, .7, .25, .09, 'lowpass'); nz(1800, 1, .06, .06); }, chime: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .1, .9, 'sine', f, i * .14)),
  ok: () => [659, 988].forEach((f, i) => tone(f, .12, .3, 'triangle', f, i * .08)), great: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, .45, 'triangle', f, i * .08)), bad: () => tone(230, .14, .22, 'triangle', 160),
  stamp: () => { nz(300, .7, .5, .12, 'lowpass'); tone(110, .4, .14, 'sine', 60); nz(2200, 1, .1, .04); }, wood: () => { nz(900, 1.6, .4, .06); tone(260, .3, .08, 'triangle', 170); }, clank: () => { tone(1900, .07, .2, 'triangle', 1700); tone(2900, .04, .15, 'sine'); nz(4000, 2, .08, .05); },
  water: () => { for (let i = 0; i < 5; i++) tone(500 + R() * 700, .05, .07, 'sine', 1400 + R() * 600, i * .045); nz(900, .7, .12, .25); }, drip: () => tone(1100 + R() * 400, .06, .08, 'sine', 2200), crank: () => { nz(1300, 3, .12, .05); tone(420, .05, .04, 'square', 380); },
  drum: (v = 1) => { tone(95, .5 * v, .28, 'sine', 55); nz(160, .8, .3 * v, .12, 'lowpass'); }, buzz: () => { tone(120, .05, .35, 'sawtooth', 118); nz(2400, 1, .03, .35); }, spark: () => { for (let i = 0; i < 4; i++) tone(2200 + R() * 1800, .03, .1, 'sine', 3800, i * .05); },
  wind: () => nz(500, .4, .12, 1.2, 'lowpass'), rope: () => { nz(1500, 2, .1, .12); }, swoosh: () => nz(900, .5, .18, .35, 'bandpass'),
  bell: (k = 1) => { /* 맥놀이: 아주 가까운 두 소리가 겹쳐 웅웅 */ if (mute) return; for (const [f, v, d] of [[64.06, .5, 9], [64.38, .5, 9], [128.5, .2, 6], [168, .14, 5], [271, .08, 3.5], [411, .05, 2.4]]) t0(f * (k > 0 ? 1 : 1), v * Math.abs(k), d, 'sine', f, 0); n0(240, .6, .25 * Math.abs(k), .25, 'lowpass'); },
  ring: () => { for (let i = 0; i < 6; i++) { tone(1320, .05, .05, 'square', 1320, i * .1); tone(1660, .04, .05, 'square', 1660, i * .1 + .05); } },
};
