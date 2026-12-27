// 바탕: 화면, 맑은 가을 하늘(밤 무대로도 바뀜), 빛, 저장. 길이 1 = 1m, 무대 앞 = +z
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, CU };
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[Math.floor(R() * a.length)], std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const Q = new URLSearchParams(location.search), TEST = Q.has('t'), NOSAVE = TEST && !Q.has('save');
ren.toneMappingExposure = 1.08; cam.fov = 34; cam.near = .1; cam.far = 420;
/* 아래쪽 노래판이 화면을 가리므로 3D 장면은 가려지지 않는 위쪽(또는 전체)에 맞춰 그린다 */
export let W = 1, H = 1; export const onsize = [], view = { b: 0, now: 0 };
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); fit(); onsize.forEach(f => f()); };
export const fit = () => { const h = H - view.now; cam.aspect = W / h; cam.setViewOffset(W, h, 0, 0, W, H); cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
export const viewTick = dt => { if (Math.abs(view.now - view.b) < .5) { if (view.now != view.b) { view.now = view.b; fit(); } return; } view.now = damp(view.now, view.b, 5, dt); fit(); };
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };

/* ---------- 하늘: 낮(가을 한낮)과 밤 ---------- */
export const SUN = V(.5, .62, .62).normalize(), NI = { value: 0 };
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { sd: { value: SUN }, tm: CU.time, ni: NI }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sd; uniform float tm,ni; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(vec3(.80,.91,.95),vec3(.22,.53,.86),smoothstep(0.,.6,y)); vec3 k=mix(vec3(.16,.2,.36),vec3(.035,.05,.13),smoothstep(0.,.5,y));
 if(n.y>.01){ vec2 p=n.xz/(n.y+.14)*1.5+vec2(tm*.006,0.); float q=vn(p)*.5+vn(p*2.2)*.3+vn(p*4.7)*.2; float a=smoothstep(.5,.78,q)*smoothstep(.02,.24,n.y); c=mix(c,vec3(1.,.99,.97),a*.85); k=mix(k,vec3(.13,.15,.27),a*.5); vec2 g=n.xz/(n.y+.4)*70.; float s=h2(floor(g)); k+=vec3(1.,.95,.85)*step(.986,s)*smoothstep(.34,.05,length(fract(g)-.5))*(.5+.5*sin(tm*2.+s*400.)); }
 c=mix(c,k,ni); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(320, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.fog = new T.Fog('#cfe6ee', 60, 300); S.background = null;
const bake = () => { const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.9,.94,.94),vec3(.35,.6,.92),smoothstep(0.,.8,n.y)); c=mix(vec3(.5,.45,.38),c,smoothstep(-.06,.06,n.y)); c+=vec3(1.,.93,.8)*pow(max(0.,dot(n,normalize(vec3(.5,.62,.62)))),24.)*5.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); };
bake(); ren.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(bake, 60));
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; { const s = sun.shadow.camera; s.left = -11; s.right = 11; s.top = 12; s.bottom = -9; s.near = 1; s.far = 90; s.updateProjectionMatrix(); sun.target.position.set(0, .6, -.5); sun.position.copy(sun.target.position).addScaledVector(SUN, 40); }
const dS = C('#fff0d6'), nS = C('#ffd9a8'), dH = C('#d8ecff'), nH = C('#5a6aa8'), dG = C('#c9a878'), nG = C('#40364a'), fD = C('#cfe6ee'), fN = C('#1c2440');
export const night = n => { NI.value = n; sun.color.copy(dS).lerp(nS, n); sun.intensity = mix(3.3, 1.35, n); hemi.color.copy(dH).lerp(nH, n); hemi.groundColor.copy(dG).lerp(nG, n); hemi.intensity = mix(1.35, .75, n); S.fog.color.copy(fD).lerp(fN, n); S.environmentIntensity = mix(1, .3, n); }; night(0);

/* ---------- 저장: 열쇠 하나(JSON). 깨진 저장이 있어도 처음부터 열린다 ---------- */
const KEY = 'noraeHall'; export const SV = { v: 1, who: 0, wear: 0, lv: 1, guide: 1, key: 0, mic: -1, learn: 0, best: {}, cur: null, lo: 0, hi: 0, night: 0, fin: null, bal: 0, long: 0, echo: 0, mute: 0, talk: 1, lang: 'ko', nm: 0, lat: 0 };
if (!NOSAVE) try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o == 'object' && !Array.isArray(o)) for (const k in SV) if (o[k] != null && (typeof o[k] == typeof SV[k] || (k == 'cur' || k == 'fin') && typeof o[k] == 'object')) SV[k] = o[k]; } catch { }
if (!SV.best || typeof SV.best != 'object' || Array.isArray(SV.best)) SV.best = {}; SV.lv = clamp(Math.round(SV.lv) || 1, 1, 3); SV.lat = clamp(+SV.lat || 0, 0, .5); if (SV.cur && typeof SV.cur.k != 'string') SV.cur = null; if (SV.fin && !Array.isArray(SV.fin.s)) SV.fin = null;
export const save = () => { if (!NOSAVE) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
