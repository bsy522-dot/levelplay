// 미션 선물 셋: 장을 다 깨면 항구 마을에 새것이 생기고 계속 남는다(첫 화면에서도 보인다)
// 0 항구 깃발 줄 · 1 열기구 · 2 유람선
import { T, V, PI, S, merge, paint } from './base.js';
import { VC } from './models.js';
const G = [null, null, null];
/* 화면 모양마다 첫 화면에서 잘 보이는 자리(세로 폰 · 낮은 세로 폰 · 가로 폰 · 세로 태블릿 · 가로 태블릿) */
const LAY = { port: { b: V(4.5, 5.4, -6), s: V(-3, -.75, 8.8) }, land: { b: V(-18, 4.9, -6), s: V(-6, -.75, 8.8) }, wide: { b: V(6, 14.9, -4), s: V(4, -.75, 16) }, wideL: { b: V(6, 7.9, -6), s: V(-1.2, -.5, 8.1), k: .6 }, short: { b: V(9.5, 3.9, 3), s: V(2, -.75, 8.6) } }; let lay = LAY.port;
export const giftLayout = k => { lay = LAY[k] || LAY.port; if (G[1]) G[1].position.copy(lay.b); if (G[2]) { G[2].position.copy(lay.s); G[2].scale.setScalar(lay.k || 1); } };
const bx = (w, h, d, x, y, z, c) => paint(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
const cy = (rt, rb, h, x, y, z, c, n = 16) => paint(new T.CylinderGeometry(rt, rb, h, n).translate(x, y, z), c);
/* a→b 를 잇는 가는 막대(줄) */
const rod = (a, b, r, c) => { const e = new T.Object3D(); e.position.copy(a).add(b).multiplyScalar(.5); e.lookAt(b); e.updateMatrix(); return paint(new T.CylinderGeometry(r, r, a.distanceTo(b), 5).rotateX(PI / 2).applyMatrix4(e.matrix), c); };
const FL = ['#e8433a', '#ffd23f', '#2a9d8f', '#ffffff', '#3f7fd9', '#ff8fb1'];
/* 두 점 사이에 늘어진 줄과 세모 깃발 */
function garland(a, b, sag, n, g, k0 = 0) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = a.clone().lerp(b, t); p.y -= Math.sin(t * PI) * sag; pts.push(p); }
  for (let i = 0; i < 24; i++) g.push(rod(pts[i], pts[i + 1], .018, '#f6efe2'));
  for (let i = 1; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * PI) * sag; const d = b.clone().sub(a).setY(0).normalize(), w = .26, s = new T.BufferGeometry(), A = p.clone().addScaledVector(d, -w / 2), B = p.clone().addScaledVector(d, w / 2), C2 = p.clone().add(V(0, -.42, 0));
    s.setAttribute('position', new T.Float32BufferAttribute([A.x, A.y, A.z, B.x, B.y, B.z, C2.x, C2.y, C2.z, B.x, B.y, B.z, A.x, A.y, A.z, C2.x, C2.y, C2.z], 3)); s.computeVertexNormals(); g.push(paint(s, FL[(i + k0) % FL.length])); } }
function bunting() { const g = [], L = [[V(-10, 3.25, 3.6), V(-1.6, 3.65, 3.6), 1.1, 16], [V(1.6, 3.65, 3.6), V(10, 3.25, 3.6), 1.1, 16], [V(-1.6, 3.65, 3.6), V(1.6, 3.65, 3.6), .35, 6], [V(-12, 4.6, -1.2), V(12, 4.6, -1.2), 1.6, 34], [V(-12, 4.4, -7.4), V(12, 4.4, -7.4), 1.5, 34], [V(-1.6, 3.65, 3.6), V(-12, 4.6, -1.2), .9, 14], [V(1.6, 3.65, 3.6), V(12, 4.6, -1.2), .9, 14]];
  L.forEach(([a, b, s, n], k) => garland(a, b, s, n, g, k * 2)); const m = new T.Mesh(merge(g), VC.clone()); m.material.side = 2; m.castShadow = false; return m; }
function balloon() { const o = new T.Group(), env = new T.SphereGeometry(1.6, 24, 16); paint(env, (x, y, z) => { const a = Math.atan2(z, x) / (PI * 2) + .5; return Math.floor(a * 12) % 2 ? '#e8433a' : y > 1.1 ? '#ffd23f' : '#fffaf0'; }); env.scale(1, 1.18, 1);
  const g = [env.translate(0, 2.2, 0), paint(new T.CylinderGeometry(.75, .32, .9, 24, 1, true).translate(0, .45, 0), '#e8433a'), bx(.62, .42, .62, 0, -.9, 0, '#a8723f'), bx(.66, .06, .66, 0, -.68, 0, '#6b4423')];
  for (const [x, z] of [[-.28, -.28], [.28, -.28], [-.28, .28], [.28, .28]]) g.push(rod(V(x, -.68, z), V(x * 1.25, .05, z * 1.25), .015, '#5a3a22'));
  g.push(paint(new T.ConeGeometry(.12, .3, 8).translate(0, -.2, 0), '#ffb347')); const m = new T.Mesh(merge(g), VC); m.castShadow = true; o.add(m); o.position.copy(lay.b); o.scale.setScalar(.95); return o; }
function ship() { const g = [], H = new T.Shape(); H.moveTo(-4.4, 0); H.lineTo(3.6, 0); H.quadraticCurveTo(4.9, .2, 5.2, 1.1); H.lineTo(-4.6, 1.1); H.lineTo(-4.4, 0);
  const hull = new T.ExtrudeGeometry(H, { depth: 2.2, bevelEnabled: false }).translate(0, 0, -1.1); paint(hull, (x, y) => y < .32 ? '#c83228' : y < .5 ? '#16323f' : '#fffaf0'); g.push(hull);
  g.push(bx(6.6, .9, 1.9, -.5, 1.55, 0, '#fffaf0'), bx(5.0, .8, 1.7, -.9, 2.4, 0, '#fffaf0'), bx(3.0, .6, 1.5, -1.2, 3.1, 0, '#e9f3f6'), bx(6.62, .07, 1.92, -.5, 2.0, 0, '#2a9d8f'), cy(.36, .42, 1.3, -1.8, 4.0, 0, '#e8433a', 18), cy(.38, .38, .22, -1.8, 4.7, 0, '#16323f', 18));
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) g.push(bx(.28, .26, .04, -3.4 + i * .58, 1.6, s * .97, '#3c6f8f'));
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) g.push(bx(.3, .26, .04, -3.3 + i * .6, 2.45, s * .87, '#3c6f8f'));
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) g.push(paint(new T.SphereGeometry(.09, 8, 6).translate(-4 + i * .62, .78, s * 1.12), '#ffd23f'));
  const m = new T.Mesh(merge(g), VC); m.castShadow = true; const o = new T.Group(); o.add(m); o.position.copy(lay.s); o.scale.setScalar(lay.k || 1); o.rotation.y = .08; return o; }
const MAKE = [bunting, balloon, ship];
/* on[i] 이 참이면 그 선물을 마을에 놓는다. 깃발 줄은 놀이 화면 바로 앞을 가로지르는 곳(시장·놀이방·부두)에서는 잠깐 걷어 둔다 */
let on = [0, 0, 0], scene = 'menu'; const HIDE = [['shop', 'put', 'beat'], [], []];
const vis = () => { for (let i = 0; i < 3; i++) if (G[i]) G[i].visible = !!on[i] && !HIDE[i].includes(scene); };
export const showGifts = o => { on = o; for (let i = 0; i < 3; i++) if (on[i] && !G[i]) { G[i] = MAKE[i](); S.add(G[i]); } vis(); };
export const giftScene = s => { scene = s; vis(); };
export const giftTick = t => { if (G[1] && G[1].visible) { G[1].position.y = lay.b.y + Math.sin(t * .5) * .35; G[1].rotation.y = t * .05; } if (G[2] && G[2].visible) { G[2].position.y = lay.s.y + Math.sin(t * .8) * .06; G[2].rotation.z = Math.sin(t * .6) * .015; } };
export const giftOn = i => !!(G[i] && G[i].visible);
/* 시험용: 선물마다 눈에 띄는 한 점 */
export const giftPts = () => [V(0, 3.2, 3.6), G[1] ? G[1].position.clone().add(V(0, 2.2, 0)) : null, G[2] ? G[2].position.clone().add(V(0, 2.5, 0)) : null];
