// 바탕: 화면, 눈 온 설날 아침 하늘(밤으로도 바뀜), 빛, 눈송이, 저장. 길이 1 = 1m, 마당 앞 = +z
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, CU };
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[Math.floor(R() * a.length)], std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const Q = new URLSearchParams(location.search), TEST = Q.has('t'), NOSAVE = TEST && !Q.has('save');
ren.toneMappingExposure = 1.12; cam.fov = 36; cam.near = .1; cam.far = 420;
/* 아래쪽 리듬판이 화면을 가리므로 3D 장면은 가려지지 않는 위쪽(또는 전체)에 맞춰 그린다 */
export let W = 1, H = 1; export const onsize = [], view = { b: 0, now: 0 };
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); fit(); onsize.forEach(f => f()); };
export const fit = () => { const h = H - view.now; cam.aspect = W / h; cam.setViewOffset(W, h, 0, 0, W, H); cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
export const viewTick = dt => { if (Math.abs(view.now - view.b) < .5) { if (view.now != view.b) { view.now = view.b; fit(); } return; } view.now = damp(view.now, view.b, 5, dt); fit(); };
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };

/* ---------- 하늘: 낮(가을 한낮)과 밤 ---------- */
export const SUN = V(-.56, .5, .6).normalize(), NI = { value: 0 };
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { sd: { value: SUN }, tm: CU.time, ni: NI }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sd; uniform float tm,ni; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(vec3(.93,.90,.86),vec3(.42,.66,.86),smoothstep(0.,.55,y)); vec3 k=mix(vec3(.16,.2,.36),vec3(.035,.05,.13),smoothstep(0.,.5,y));
 if(n.y>.01){ vec2 p=n.xz/(n.y+.14)*1.5+vec2(tm*.006,0.); float q=vn(p)*.5+vn(p*2.2)*.3+vn(p*4.7)*.2; float a=smoothstep(.5,.78,q)*smoothstep(.02,.24,n.y); c=mix(c,vec3(1.,.99,.97),a*.85); k=mix(k,vec3(.13,.15,.27),a*.5); vec2 g=n.xz/(n.y+.4)*70.; float s=h2(floor(g)); k+=vec3(1.,.95,.85)*step(.986,s)*smoothstep(.34,.05,length(fract(g)-.5))*(.5+.5*sin(tm*2.+s*400.)); }
 c=mix(c,k,ni); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(320, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.fog = new T.Fog('#e3e8ea', 45, 210); S.background = null;
const bake = () => { const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.95,.93,.9),vec3(.45,.64,.88),smoothstep(0.,.8,n.y)); c=mix(vec3(.72,.76,.82),c,smoothstep(-.06,.06,n.y)); c+=vec3(1.,.93,.8)*pow(max(0.,dot(n,normalize(vec3(.5,.62,.62)))),24.)*5.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); };
bake(); ren.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(bake, 60));
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; { const s = sun.shadow.camera; s.left = -9; s.right = 9; s.top = 10; s.bottom = -8; s.near = 1; s.far = 90; s.updateProjectionMatrix(); }
export const sunAt = (x, z) => { sun.target.position.set(x, .6, z); sun.target.updateMatrixWorld(); sun.position.copy(sun.target.position).addScaledVector(SUN, 40); }; sunAt(0, 0);
let snowTick = () => { }; const dS = C('#ffe9cc'), nS = C('#8fa6dc'), dH = C('#cfe2f6'), nH = C('#4a5c98'), dG = C('#aebccc'), nG = C('#5a4c50'), fD = C('#e3e8ea'), fN = C('#1b2442');
export const night = n => { NI.value = n; sun.color.copy(dS).lerp(nS, n); sun.intensity = mix(3.05, .8, n); hemi.color.copy(dH).lerp(nH, n); hemi.groundColor.copy(dG).lerp(nG, n); hemi.intensity = mix(1.2, .8, n); S.fog.color.copy(fD).lerp(fN, n); S.environmentIntensity = mix(.85, .28, n); }; night(0);

/* ---------- 눈송이 ---------- */
{ const N = 420, g = new T.BufferGeometry(), p = new Float32Array(N * 3), a = new Float32Array(N); for (let i = 0; i < N; i++) { p.set([R() * 26 - 13, R() * 11, R() * 26 - 13], i * 3); a[i] = R(); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tm: CU.time, c: { value: V() }, px: { value: 1 } }, vertexShader: 'attribute float a; uniform float tm,px; uniform vec3 c; varying float o; void main(){ vec3 p=position; p.y=mod(p.y-tm*(.35+a*.4),11.); p.x+=sin(tm*.6+a*40.)*.5; p.z+=cos(tm*.5+a*23.)*.4; p.xz=mod(p.xz-c.xz+13.,26.)-13.+c.xz; vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; o=smoothstep(.8,2.5,-q.z)*(1.-smoothstep(8.,18.,-q.z)); gl_PointSize=clamp(px*(.02+a*.022)/-q.z,1.,9.); }', fragmentShader: 'varying float o; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,o*.85*smoothstep(.5,.2,d)); }' });
  const s = new T.Points(g, m); s.frustumCulled = false; S.add(s); snowTick = () => { m.uniforms.c.value.copy(cam.position); m.uniforms.px.value = H * ren.getPixelRatio() * 1.5; }; }
export const snowfall = () => snowTick(); 

/* ---------- 저장: 열쇠 하나(JSON). 깨진 저장이 있어도 처음부터 열린다 ---------- */
const KEY = 'rideumYard'; export const SV = { v: 1, who: 0, wear: 0, lv: 1, learn: 0, best: {}, cur: null, make: '', bpm: 1, off: 0, note: 0, hat: 0, night: 0, mute: 0, talk: 1, far: 0 };
if (!NOSAVE) try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o == 'object' && !Array.isArray(o)) for (const k in SV) if (o[k] != null && (typeof o[k] == typeof SV[k] || k == 'cur' && typeof o[k] == 'object')) SV[k] = o[k]; } catch { }
if (!SV.best || typeof SV.best != 'object' || Array.isArray(SV.best)) SV.best = {}; SV.lv = clamp(Math.round(SV.lv) || 1, 1, 3); SV.off = clamp(+SV.off || 0, -.12, .35); if (SV.cur && typeof SV.cur.id != 'string') SV.cur = null;
export const save = () => { if (!NOSAVE) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
