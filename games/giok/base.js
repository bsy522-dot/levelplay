// 바탕: 화면, 벚꽃 날리는 봄 하늘(저녁으로도 바뀜), 빛, 꽃잎, 저장. 길이 1 = 1m, 골목 입구 = +z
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
export const SUN = V(-.42, .74, .52).normalize(), NI = { value: 0 };
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { sd: { value: SUN }, tm: CU.time, ni: NI }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sd; uniform float tm,ni; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=max(n.y,0.); vec3 c=mix(vec3(.93,.95,.93),vec3(.38,.65,.89),smoothstep(0.,.5,y)); vec3 k=mix(vec3(.86,.5,.36),vec3(.3,.24,.42),smoothstep(0.,.2,y)); k=mix(k,vec3(.07,.09,.22),smoothstep(.12,.6,y));
 if(n.y>.01){ vec2 p=n.xz/(n.y+.14)*1.5+vec2(tm*.006,0.); float q=vn(p)*.5+vn(p*2.2)*.3+vn(p*4.7)*.2; float a=smoothstep(.5,.78,q)*smoothstep(.02,.24,n.y); c=mix(c,vec3(1.,.99,.97),a*.85); k=mix(k,vec3(.55,.36,.42),a*.35); vec2 g=n.xz/(n.y+.4)*70.; float s=h2(floor(g)); k+=vec3(1.,.95,.85)*step(.986,s)*smoothstep(.34,.05,length(fract(g)-.5))*(.5+.5*sin(tm*2.+s*400.))*smoothstep(.2,.5,y); }
 c=mix(c,k,ni); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(320, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.fog = new T.Fog('#dfe9e6', 40, 190); S.background = null;
const bake = () => { const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.95,.93,.9),vec3(.45,.64,.88),smoothstep(0.,.8,n.y)); c=mix(vec3(.74,.72,.64),c,smoothstep(-.06,.06,n.y)); c+=vec3(1.,.93,.8)*pow(max(0.,dot(n,normalize(vec3(.5,.62,.62)))),24.)*5.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); };
bake(); ren.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(bake, 60));
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; { const s = sun.shadow.camera; s.left = -9; s.right = 9; s.top = 11; s.bottom = -9; s.near = 1; s.far = 90; s.updateProjectionMatrix(); }
export const sunAt = (x, z) => { sun.target.position.set(x, .6, z); sun.target.updateMatrixWorld(); sun.position.copy(sun.target.position).addScaledVector(SUN, 40); }; sunAt(0, 0);
let petal = () => { }; const dS = C('#fff0d8'), nS = C('#c99a96'), dH = C('#d6ebfa'), nH = C('#7d78b0'), dG = C('#b5ad94'), nG = C('#6e5048'), fD = C('#dfe9e6'), fN = C('#7a5a68');
export const dusk = n => { NI.value = n; sun.color.copy(dS).lerp(nS, n); sun.intensity = mix(2.9, .75, n); hemi.color.copy(dH).lerp(nH, n); hemi.groundColor.copy(dG).lerp(nG, n); hemi.intensity = mix(1.35, 1.05, n); S.fog.color.copy(fD).lerp(fN, n); S.environmentIntensity = mix(.85, .35, n); }; dusk(0);
/* ---------- 날리는 꽃잎 ---------- */
{ const N = 90, g = new T.PlaneGeometry(.055, .04), m = new T.MeshBasicMaterial({ color: '#ffd9df', side: 2, transparent: true, opacity: .92 }), I = new T.InstancedMesh(g, m, N), D = Array.from({ length: N }, () => [R() * 14 - 7, R() * 6, R() * 14 - 7, R() * 6, .25 + R() * .3]), o = new T.Object3D(); I.frustumCulled = false; I.castShadow = false; S.add(I);
  petal = t => { D.forEach((d, i) => { const y = 6 - (t * d[4] + d[1]) % 6, x = d[0] + Math.sin(t * .7 + d[3]) * .5 + t * .15, z = d[2] + Math.cos(t * .5 + d[3]) * .4; o.position.set(((x - cam.position.x + 7) % 14 + 14) % 14 - 7 + cam.position.x, y, ((z - cam.position.z + 9) % 14 + 14) % 14 - 13 + cam.position.z); o.rotation.set(t * 1.3 + d[3], t * .9 + d[3] * 2, t * .7); if (cam.position.distanceTo(o.position) < 2.6) o.position.y = -9; o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true; m.color.set(NI.value > .5 ? '#c98f9c' : '#ffd9df'); }; }
export const petals = t => petal(t);

/* ---------- 저장: 열쇠 하나(JSON). 깨진 저장이 있어도 처음부터 열린다 ---------- */
const KEY = 'giokMarket'; export const SV = { v: 1, who: 0, lv: 1, learn: 0, best: {}, span: {}, cur: null, path: null, due: 0, dog: 0, eve: 0, fest: 0, mute: 0, talk: 1 };
if (!NOSAVE) try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o == 'object' && !Array.isArray(o)) for (const k in SV) if (o[k] != null && (typeof o[k] == typeof SV[k] || (k == 'cur' || k == 'path') && typeof o[k] == 'object')) SV[k] = o[k]; } catch { }
for (const k of ['best', 'span']) { if (!SV[k] || typeof SV[k] != 'object' || Array.isArray(SV[k])) SV[k] = {}; for (const q in SV[k]) if (typeof SV[k][q] != 'number') delete SV[k][q]; } SV.lv = clamp(Math.round(SV.lv) || 1, 1, 3); if (SV.cur && typeof SV.cur.id != 'string') SV.cur = null; if (SV.path && !(Array.isArray(SV.path.L) && SV.path.L.length > 1 && SV.path.L.length < 11 && SV.path.L.every(x => typeof x == 'string' && x))) SV.path = null;
export const save = () => { if (!NOSAVE) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
