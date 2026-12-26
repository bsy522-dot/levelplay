// 바탕: 그림판·장면·빛·카메라와 작은 도구. 길이 1 = 1cm, 위 = +y
import * as T from '../_vendor/three-0.160.0/build/three.module.min.js';
export { T };
export const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const QS = new URLSearchParams(location.search), TEST = QS.has('t'), KEEP = QS.has('save');
export const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: TEST });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setClearColor('#e9d9bf');
document.body.prepend(ren.domElement);
export const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 2, 4000);
S.fog = new T.Fog('#e6d3b4', 700, 1900);
export let W = 1, H = 1; export const onsize = [];
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
export const std = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }), phys = o => new T.MeshPhysicalMaterial(o);
export const cv = (w, h, d, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (!o.raw) t.colorSpace = T.SRGBColorSpace; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
export const add = (g, m, x = 0, y = 0, z = 0, p = S, sh = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !!sh; p.add(o); return o; };
export const grp = (p = S, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
/* 두 점 사이 원기둥(줄·막대) */
export const rod = (a, b, r, m, p, seg = 8) => { const d = b.clone().sub(a), o = add(new T.CylinderGeometry(r, r, d.length(), seg, 1), m, 0, 0, 0, p); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
/* 굵기가 바뀌는 관: 길을 따라 고리를 쌓는다(색소폰 몸통·바이올린 목) */
export function tube(curve, n, rad, radial = 20, o = {}) {
  const fr = curve.computeFrenetFrames(n, false), pos = [], nor = [], uv = [], idx = [], p = V(), N = V();
  for (let i = 0; i <= n; i++) { const t = i / n, c = curve.getPointAt(t), r = rad(t), dr = (rad(Math.min(1, t + .002)) - rad(Math.max(0, t - .002))) / (curve.getLength() * .004);
    for (let j = 0; j <= radial; j++) { const a = j / radial * PI * 2 + (o.rot || 0), cs = Math.cos(a), sn = Math.sin(a); N.copy(fr.normals[i]).multiplyScalar(cs).addScaledVector(fr.binormals[i], sn); p.copy(c).addScaledVector(N, r); pos.push(p.x, p.y, p.z); N.addScaledVector(fr.tangents[i], -dr).normalize(); if (o.in) N.negate(); nor.push(N.x, N.y, N.z); uv.push(j / radial, t); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; o.in ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/* 격자 면: f(u,v) → [x,y,z] 로 만든다(바이올린 앞판·뒤판) */
export function sheet(nu, nv, f, flip) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv; pos.push(...f(u, v)); uv.push(v, u); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; flip ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* 여러 모양을 하나로(그리는 횟수를 줄인다) */
export function merge(gs) {
  const L = gs.map(g => g.index ? g.toNonIndexed() : g), n = L.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of L) { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); return g;
}
export const at = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(s, s, s)); return g.applyMatrix4(m); };
/* 반사용 둘레: 창문 빛판 몇 장 → 칠과 쇠가 햇빛을 머금게. 폰이 화면을 되살리면 다시 굽는다 */
{ const E = new T.Scene(), bm = new T.MeshBasicMaterial({ color: '#b49a7a', side: 1 }); E.add(new T.Mesh(new T.SphereGeometry(50, 24, 16), bm)); const pan = (w, h, x, y, z, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  pan(18, 24, -40, 14, -10, '#fffaf0'); pan(18, 24, -38, 14, 14, '#fff6e4'); pan(10, 30, 36, 20, 30, '#ffffff'); pan(60, 30, 0, 40, 0, '#f2e3c6'); pan(80, 10, 0, -30, 0, '#6b4a2c'); pan(30, 20, 40, 8, -20, '#d9c09a'); pan(20, 14, 10, 12, 44, '#e8d4b0');
  const mk = () => { const p = new T.PMREMGenerator(ren); if (S.environment) S.environment.dispose(); S.environment = p.fromScene(E, .03).texture; p.dispose(); }; mk(); ren.domElement.addEventListener('webglcontextrestored', mk); }
/* 빛: 창으로 드는 햇빛 하나(그림자), 하늘빛, 방 안 반사빛 */
export const sun = new T.DirectionalLight('#ffe2b0', 2.6); sun.position.set(-420, 520, 160); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, near: 100, far: 1400 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .4; S.add(sun, sun.target);
S.add(new T.HemisphereLight('#fff3df', '#8a6a48', 1.1)); const fill = new T.DirectionalLight('#f3dcc0', .55); fill.position.set(300, 200, 400); S.add(fill);
export const U = { t: { value: 0 } };
const tv = V(); export const toScreen = (p, c = cam) => { tv.copy(p).project(c); return { x: (tv.x + 1) / 2 * W, y: (1 - tv.y) / 2 * H, z: tv.z }; };
export const world = o => o.getWorldPosition(V());
/* 카메라 맞추기: 두 점 A,B 가 화면의 sa,sb 에 오도록 카메라 자리·기울기를 찾는다(눈 높이 pitch, 방향 yaw 는 고정) */
export function fit(c, A, B, sa, sb, pitch, yaw, fov, out = {}) {
  c.fov = fov; c.aspect = W / H; c.updateProjectionMatrix(); const M = A.clone().add(B).multiplyScalar(.5), E = new T.Euler(); let d = 120, ox = 0, oy = 0, roll = out.roll || 0;
  for (let it = 0; it < 16; it++) {
    c.quaternion.setFromEuler(E.set(pitch, yaw, roll, 'YXZ')); const f = V(0, 0, -1).applyQuaternion(c.quaternion), r = V(1, 0, 0).applyQuaternion(c.quaternion), u = V(0, 1, 0).applyQuaternion(c.quaternion);
    c.position.copy(M).addScaledVector(f, -d).addScaledVector(r, ox).addScaledVector(u, oy); c.updateMatrixWorld(); const a = toScreen(A, c), b = toScreen(B, c);
    const want = Math.hypot(sb.x - sa.x, sb.y - sa.y), got = Math.hypot(b.x - a.x, b.y - a.y); d = clamp(d * got / want, 5, 2000);
    let e = Math.atan2(b.y - a.y, b.x - a.x) - Math.atan2(sb.y - sa.y, sb.x - sa.x); e = Math.atan2(Math.sin(e), Math.cos(e)); roll -= e;
    const ppu = H / (2 * d * Math.tan(fov * PI / 360)); ox += ((a.x + b.x) / 2 - (sa.x + sb.x) / 2) / ppu; oy -= ((a.y + b.y) / 2 - (sa.y + sb.y) / 2) / ppu;
  }
  out.roll = roll; out.pos = c.position.clone(); out.q = c.quaternion.clone(); return out;
}
