// 바탕: 화면, 햇살 드는 오후 하늘, 빛, 카메라 옮기기, 소리, 저장. 길이 1 = 1m, 마당 앞 = +z
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU, snd } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, CU, snd };
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const Q = new URLSearchParams(location.search), TEST = Q.has('t'), NOSAVE = TEST && !Q.has('save');
ren.toneMappingExposure = 1.08; cam.fov = 40; cam.near = .05; cam.far = 300;
/* 아래 판이 화면을 가리므로 3D 장면은 가려지지 않는 위쪽에 맞춰 그린다 */
export let W = 1, H = 1; export const onsize = [], view = { b: 0, now: 0, r: 0, nr: 0 }; // b: 아래 판 높이, r: 오른쪽 판 너비(가로로 낮은 화면)
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); fit(); onsize.forEach(f => f()); };
export const fit = () => { const h = Math.max(80, H - view.now), w = Math.max(80, W - view.nr); cam.aspect = w / h; cam.setViewOffset(w, h, 0, 0, W, H); cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
export const viewTick = dt => { if (Math.abs(view.now - view.b) < .5 && Math.abs(view.nr - view.r) < .5) { if (view.now != view.b || view.nr != view.r) { view.now = view.b; view.nr = view.r; fit(); } return; } view.now = damp(view.now, view.b, 6, dt); view.nr = damp(view.nr, view.r, 6, dt); fit(); };
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };
/* 카메라: 자리(눈·볼 곳)를 주면 부드럽게 옮겨 간다. 세로 화면이면 조금 뒤로 물러나 주인공 물건이 가로를 채우게 */
export const CAM = { p: V(0, 4, 14), l: V(0, 1, 0), tp: V(0, 4, 14), tl: V(0, 1, 0), orbit: 0, a: 0 };
export const shot = (p, l, orbit = 0) => { CAM.tp.copy(p); CAM.tl.copy(l); CAM.orbit = orbit; };
export const camTick = (dt, t) => { const narrow = clamp((1.1 - cam.aspect) / .6, 0, 1), d = V().subVectors(CAM.tp, CAM.tl), k = 1 + narrow * .32 * (CAM.orbit ? 1 : .75); d.multiplyScalar(k); if (CAM.orbit) { CAM.a += dt * .045; const r = Math.hypot(d.x, d.z), a0 = Math.atan2(d.x, d.z) + Math.sin(CAM.a) * .38; d.x = Math.sin(a0) * r; d.z = Math.cos(a0) * r; } const want = V().addVectors(CAM.tl, d); CAM.p.lerp(want, 1 - Math.exp(-dt * 3)); CAM.l.lerp(CAM.tl, 1 - Math.exp(-dt * 3)); cam.position.copy(CAM.p); cam.lookAt(CAM.l); };
export const camJump = () => { CAM.p.copy(CAM.tp); CAM.l.copy(CAM.tl); };

/* ---------- 하늘: 맑은 오후, 해는 왼쪽 위 ---------- */
export const SUN = V(-.5, .62, .6).normalize(), DARK = { value: 0 };
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { sd: { value: SUN }, tm: CU.time, dk: DARK }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sd; uniform float tm,dk; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(vec3(.98,.9,.78),vec3(.36,.62,.9),smoothstep(0.,.5,y)); c+=vec3(1.,.82,.55)*pow(max(0.,dot(n,sd)),12.)*.45;
 if(n.y>.01){ vec2 p=n.xz/(n.y+.16)*1.4+vec2(tm*.008,0.); float q=vn(p)*.5+vn(p*2.3)*.3+vn(p*5.1)*.2; float a=smoothstep(.52,.8,q)*smoothstep(.03,.25,n.y); c=mix(c,vec3(1.,.97,.93),a*.8); }
 c=mix(c,vec3(.02,.02,.03),dk); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(200, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.fog = new T.Fog('#efe6d6', 40, 150); S.background = null;
const bake = () => { const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.96,.9,.82),vec3(.42,.64,.9),smoothstep(0.,.7,n.y)); c=mix(vec3(.62,.52,.4),c,smoothstep(-.08,.06,n.y)); c+=vec3(1.,.9,.7)*pow(max(0.,dot(n,normalize(vec3(-.5,.62,.6)))),20.)*5.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); };
bake(); export const onRestore = [bake]; ren.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(() => onRestore.forEach(f => f()), 60));
sun.color.set('#fff0d8'); sun.intensity = 3.1; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; { const s = sun.shadow.camera; s.left = -12; s.right = 12; s.top = 12; s.bottom = -10; s.near = 1; s.far = 90; s.updateProjectionMatrix(); }
sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld(); sun.position.copy(SUN).multiplyScalar(40); hemi.color.set('#d8e8ff'); hemi.groundColor.set('#a8875c'); hemi.intensity = 1.25; S.environmentIntensity = .8;
/* 뒤에서 비추는 테 빛: 사람·항아리 가장자리를 하늘빛으로 살짝 띄운다(그림자 없음) */
export const rim = new T.DirectionalLight('#d6e4ff', 1.1); rim.position.set(6, 4.5, -8); S.add(rim);
/* 어두운 방(빛 섞기)에 들어가면 해와 하늘빛을 줄인다 */
export const darkness = k => { DARK.value = k; sun.intensity = mix(3.1, 0, k); hemi.intensity = mix(1.25, .45, k); rim.intensity = mix(1.1, 0, k); S.environmentIntensity = mix(.8, .02, k); S.fog.color.set('#efe6d6').lerp(C('#050507'), k); sun.castShadow = k < .99; };

/* ---------- 소리: 물방울·첨벙·짠 ---------- */
export const sfx = { on: () => snd.on(), drop: (p = 1) => { snd.tone(900 * p, .14, .09, 'sine', 380 * p); snd.nz(2400, 1.5, .05, .04); }, plop: () => { snd.tone(260, .22, .16, 'sine', 110); snd.nz(700, .8, .18, .22); }, swish: (v = .5) => snd.nz(900 + v * 1600, .7, .05 + v * .12, .12 + v * .2), tap: () => { snd.nz(1800, 1.2, .08, .03); snd.tone(520, .05, .04, 'triangle', 380); }, click: () => snd.tone(1600, .06, .03, 'triangle', 1200), lamp: on => snd.tone(on ? 520 : 300, .08, .06, 'square', on ? 760 : 220),
  ok: () => [659, 880].forEach((f, i) => snd.tone(f, .12, .28, 'sine', f, i * .09)), no: () => snd.tone(240, .1, .2, 'triangle', 200), ding: () => snd.ding(), pop: () => snd.pop() };

/* ---------- 저장: 열쇠 하나(JSON). 깨진 저장이 있어도 처음부터 열린다 ---------- */
const KEY = 'saekkalHouse'; export const SV = { v: 1, lv: 1, learn: 0, cur: null, best: {}, rec: {}, mute: 0, talk: 1, cvd: 0, coat: null, seen: {}, who: 0 };
if (!NOSAVE) try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o == 'object' && !Array.isArray(o)) for (const k in SV) if (o[k] != null && (typeof o[k] == typeof SV[k] || (k == 'cur' || k == 'coat') && typeof o[k] == 'object')) SV[k] = o[k]; } catch { }
for (const k of ['best', 'rec', 'seen']) if (!SV[k] || typeof SV[k] != 'object' || Array.isArray(SV[k])) SV[k] = {};
SV.lv = clamp(Math.round(SV.lv) || 1, 1, 3); if (SV.cur && (typeof SV.cur != 'object' || typeof SV.cur.id != 'string' || !Array.isArray(SV.cur.T))) SV.cur = null; if (SV.coat && !(Array.isArray(SV.coat) && SV.coat.length >= 2 && SV.coat.length <= 3 && SV.coat.every(h => /^#[0-9a-f]{6}$/.test(h)))) SV.coat = null;
export const save = () => { if (!NOSAVE) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
