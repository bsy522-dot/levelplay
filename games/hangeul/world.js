// 마을: 한글 공방(한옥)과 마당, 평상, 빨랫줄의 한지, 청사초롱, 장독대, 감나무, 돌담, 먼 산. 길이 1 = 1m, 정면(보는 쪽) = +z
import { T, S, V, C, PI, R, clamp, mix, sm, rng, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, ren, cam, sun, hemi, day, fitSun, CU } from '../jip/base.js';
import { person, toy } from '../munmyeong/doll.js';
import * as fx from '../munmyeong/fx.js';
import { thing } from './things.js';
import { ink, paper } from './brush.js';
export { V, T, fx };
const ROOF_T = cv(256, 256, (c, w, h) => { c.fillStyle = '#4a4f57'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { const g = c.createLinearGradient(x, 0, x + 32, 0); g.addColorStop(0, '#3a3e45'); g.addColorStop(.35, '#6d737c'); g.addColorStop(.6, '#5a6068'); g.addColorStop(1, '#33373d'); c.fillStyle = g; c.fillRect(x + 2, 0, 20, h); } c.globalAlpha = .25; c.fillStyle = '#1c1e22'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 3); c.globalAlpha = 1; }, { rep: 1 });
const RAFT_T = cv(128, 128, (c, w, h) => { c.fillStyle = '#9a6a44'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = '#6e4529'; c.fillRect(x, 0, 6, h); } }, { rep: 1 });
const WALL_T = cv(256, 256, (c, w, h) => { c.fillStyle = '#f4ede0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4c2e'; c.lineWidth = 14; c.strokeRect(0, 0, w, h); c.lineWidth = 10; c.beginPath(); c.moveTo(0, h * .62); c.lineTo(w, h * .62); c.stroke(); c.fillStyle = '#e8dcc6'; c.fillRect(7, h * .62 + 5, w - 14, h * .38 - 12); });
const DOOR_T = cv(256, 256, (c, w, h) => { c.fillStyle = '#7a4c2e'; c.fillRect(0, 0, w, h); for (const x0 of [10, w / 2 + 4]) { c.fillStyle = '#fbf4e2'; c.fillRect(x0, 14, w / 2 - 14, h - 50); c.strokeStyle = '#7a4c2e'; c.lineWidth = 3; for (let x = x0 + 12; x < x0 + w / 2 - 14; x += 13) { c.beginPath(); c.moveTo(x, 14); c.lineTo(x, h - 36); c.stroke(); } for (let y = 30; y < h - 40; y += 34) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w / 2 - 14, y); c.stroke(); } } c.fillStyle = '#5a3620'; c.fillRect(0, h - 36, w, 36); });
const DAN_T = cv(512, 64, (c, w, h) => { c.fillStyle = '#3c7d6a'; c.fillRect(0, 0, w, h); for (let x = 32; x < w; x += 64) { c.fillStyle = '#d24a2f'; c.beginPath(); c.ellipse(x, h / 2, 22, 18, 0, 0, 7); c.fill(); c.fillStyle = '#f2c75c'; c.beginPath(); c.ellipse(x, h / 2, 13, 10, 0, 0, 7); c.fill(); c.fillStyle = '#2f5d8a'; c.beginPath(); c.arc(x, h / 2, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 26, 8, 5, h - 16); } c.fillStyle = '#20453a'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); }, { rep: 1 });
const STONE_T = cv(256, 128, (c, w, h) => { c.fillStyle = '#b5ad9e'; c.fillRect(0, 0, w, h); const r = rng(4); for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 30 - 30; x < w; x += 60) { c.fillStyle = `hsl(36,${8 + r() * 8}%,${62 + r() * 12}%)`; c.fillRect(x + 2, y + 2, 56, 28); } }, { rep: 1 });
const PLANK_T = cv(256, 256, (c, w, h) => { const r = rng(9); for (let y = 0; y < h; y += 32) { c.fillStyle = `hsl(30,${42 + r() * 10}%,${50 + r() * 8}%)`; c.fillRect(0, y, w, 31); c.fillStyle = 'rgba(80,45,20,.5)'; c.fillRect(0, y + 30, w, 2); c.globalAlpha = .15; for (let k = 0; k < 6; k++) { c.fillStyle = '#5a3418'; c.fillRect(0, y + 4 + r() * 24, w, 1); } c.globalAlpha = 1; } }, { rep: 1 });
const roofM = toy('#fff', { map: ROOF_T }), raftM = toy('#fff', { map: RAFT_T, side: T.BackSide }), woodM = toy('#7a4a2e'), wallM = toy('#fff', { map: WALL_T }), doorM = toy('#fff', { map: DOOR_T }), danM = toy('#fff', { map: DAN_T }), stoneM = toy('#fff', { map: STONE_T }), plankM = toy('#fff', { map: PLANK_T });

/* ---------- 땅 ---------- */
{ const tx = cv(1024, 1024, (c, w, h) => { const im = c.createImageData(w, h), d = im.data, U = x => (x + 35) / 70 * w; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const wx = x / w * 70 - 35, wz = y / h * 70 - 35, n = fbm(wx * .35, wz * .35, 4), m = noise(wx * 3, wz * 3); const yard = sm(.6, 0, Math.max(Math.abs(wx) / 7.6, Math.abs(wz - .2) / 5.4) - .82 + n * .12); let r = mix(96, 146, n) + m * 14, g = mix(140, 178, n) + m * 12, b = mix(62, 84, n); r = mix(r, 222 + m * 14 - n * 16, yard); g = mix(g, 204 + m * 12 - n * 16, yard); b = mix(b, 166 + m * 10 - n * 14, yard); const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; } c.putImageData(im, 0, 0); const r = rng(3); for (let z = 5.2; z > -4.6; z -= .62) { const x = (r() - .5) * .3; c.fillStyle = `hsl(35,${6 + r() * 6}%,${70 + r() * 8}%)`; c.beginPath(); c.ellipse(U(x), U(z), 6 + r() * 2, 4.5 + r(), r() * 3, 0, 7); c.fill(); c.fillStyle = 'rgba(80,60,40,.18)'; c.beginPath(); c.ellipse(U(x) + 1, U(z) + 1.5, 6.4, 4.6, 0, 0, 7); c.globalCompositeOperation = 'destination-over'; c.fill(); c.globalCompositeOperation = 'source-over'; } });
  const g = add(new T.PlaneGeometry(70, 70).rotateX(-PI / 2), toy('#fff', { map: tx }), 0, 0, 0); g.castShadow = false; }
// 먼 산과 소나무
{ const hm = lam('#fff', { vertexColors: true }); for (const [x, z, r, k, c0, c1] of [[-34, -52, 30, .42, '#87a978', '#b9c9b0'], [14, -62, 38, .5, '#7d9f78', '#b3c4ae'], [52, -36, 30, .36, '#8aab79', '#bccab2'], [-58, -14, 26, .34, '#8cad7c', '#c0cdb6'], [0, -90, 60, .55, '#a8b9b5', '#cdd8d6']]) { const o = add(paint(warp(new T.SphereGeometry(r, 40, 20, 0, PI * 2, 0, PI / 2), (a, b, d) => [a, b * k * (.85 + .3 * noise(a * .06 + 9, d * .06)), d]), (a, b) => '#' + C(c0).lerp(C(c1), clamp(b / (r * k))).getHexString()), hm, x, -1, z); o.castShadow = false; }
  const pine = merge([paint(new T.ConeGeometry(1, 2.2, 7).translate(0, 2.2, 0), '#2f5d3a'), paint(new T.ConeGeometry(.75, 1.7, 7).translate(0, 3.2, 0), '#3a6c44'), paint(new T.CylinderGeometry(.12, .16, 1.2, 6).translate(0, .6, 0), '#5a3a24')]), ins = new T.InstancedMesh(pine, lam('#fff', { vertexColors: true }), 46), m = new T.Matrix4(), r = rng(11);
  for (let i = 0; i < 46; i++) { const a = -PI * .95 + r() * PI * .9, d = 17 + r() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d - 4, s = .8 + r() * .9; m.compose(V(x, -.3, z), new T.Quaternion(), V(s, s * (1 + r() * .4), s)); ins.setMatrixAt(i, m); } ins.castShadow = true; S.add(ins); }

/* ---------- 한옥: 기단·기둥·벽·창호·단청 띠·휘어 올라간 지붕 ---------- */
function hanok(w, d, bays, sign) {
  const g = new T.Group(), H = 2.15, y0 = .5; add(new T.BoxGeometry(w + 1.1, y0, d + 1.1), stoneM, 0, y0 / 2, 0, g); add(new T.BoxGeometry(w + .5, .08, d + .5), plankM, 0, y0 + .04, 0, g);
  for (let i = 0; i <= bays; i++) for (const z of [-d / 2, d / 2]) add(new T.CylinderGeometry(.11, .125, H, 12), woodM, -w / 2 + i * w / bays, y0 + H / 2, z, g);
  add(new T.BoxGeometry(w, H, .12), wallM, 0, y0 + H / 2, -d / 2 + .06, g); for (const s of [-1, 1]) add(new T.BoxGeometry(.12, H, d), wallM, s * (w / 2 - .06), y0 + H / 2, 0, g);
  for (let i = 0; i < bays; i++) { const o = add(new T.BoxGeometry(w / bays - .24, H - .25, .08), doorM, -w / 2 + (i + .5) * w / bays, y0 + (H - .25) / 2 + .04, d / 2 - .04, g); }
  for (const z of [-d / 2, d / 2]) { add(new T.BoxGeometry(w + .3, .26, .24), danM, 0, y0 + H + .05, z, g); }
  for (const s of [-1, 1]) add(new T.BoxGeometry(.24, .26, d + .3), danM, s * w / 2, y0 + H + .05, 0, g);
  // 지붕: 용마루 쪽은 가파르고 처마 쪽은 누운 곡선, 네 귀가 들린다
  const Lx = w / 2 + 1.05, Z1 = d / 2 + 1.15, top = y0 + H + 1.75, drop = 1.85, geo = new T.PlaneGeometry(1, 1, 30, 12), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = .5 - p.getY(i), a = Math.abs(u); p.setXYZ(i, u * Lx * (1 + .05 * v * a ** 3), top - drop * (1 - (1 - v) ** 1.75) + .55 * a ** 3.2 * v ** 2, v * Z1 + .5 * a ** 4 * v); uv.setXY(i, u * Lx * .9, v * 2.4); }
  geo.computeVertexNormals(); for (const s of [1, -1]) { const q = geo.clone(); if (s < 0) { q.scale(1, 1, -1); const ix = q.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 2]] = [ix[i + 2], ix[i]]; q.computeVertexNormals(); } add(q, roofM, 0, 0, 0, g); add(q, raftM, 0, -.04, 0, g).castShadow = false; }
  add(new T.BoxGeometry(Lx * 1.72, .26, .34), toy('#3a3e45'), 0, top + .1, 0, g); add(new T.BoxGeometry(Lx * 1.72, .05, .36), toy('#e8e2d6'), 0, top - .02, 0, g); for (const s of [-1, 1]) { const o = add(new T.BoxGeometry(.3, .5, .36), toy('#3a3e45'), s * Lx * .86, top + .25, 0, g); o.rotation.z = -s * .25; }
  for (const s of [-1, 1]) { const sh = new T.Shape(); sh.moveTo(-d / 2 - .1, 0); sh.lineTo(d / 2 + .1, 0); sh.lineTo(0, 1.6); sh.lineTo(-d / 2 - .1, 0); const o = add(new T.ShapeGeometry(sh).rotateY(s * PI / 2), toy('#efe6d3', { side: 2 }), s * (w / 2 + .05), y0 + H + .18, 0, g); }
  if (sign) { const bd = add(new T.BoxGeometry(2.3, .66, .08), toy('#fff', { map: sign }), 0, y0 + H + .62, d / 2 + .16, g); bd.castShadow = false; }
  return g;
}
const SIGN = cv(512, 148, (c, w, h) => { c.fillStyle = '#4a2c1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b1a10'; c.fillRect(10, 10, w - 20, h - 20); });
export const signDraw = () => { const c = SIGN.image.getContext('2d'), w = 512, h = 148; c.fillStyle = '#2b1a10'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#f6d98a'; c.font = '900 84px BB'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('한글 공방', w / 2, h / 2 + 4); SIGN.needsUpdate = true; };
const main = hanok(9, 3.6, 4, SIGN); main.position.set(0, 0, -6.4); S.add(main);
const wing = hanok(6, 3.2, 3); wing.position.set(-8.4, 0, -1.2); wing.rotation.y = PI / 2; S.add(wing);

/* ---------- 돌담 ---------- */
{ const pts = []; const seg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / .5); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const t = (i + (r % 2) * .5) / n; if (t > 1) continue; pts.push([mix(x0, x1, t), .2 + r * .28, mix(z0, z1, t), Math.atan2(z1 - z0, x1 - x0)]); } }; seg(7.6, -4.6, 7.6, 4.2); seg(7.6, -4.6, 4.8, -4.6); seg(-6.4, -4.6, -4.9, -4.6); seg(4.9, -4.6, 4.9, -4.3);
  const ins = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), lam('#fff'), pts.length), m = new T.Matrix4(), r = rng(5), c = C(); pts.forEach(([x, y, z, a], i) => { m.compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(r(), a, r())), V(.3 + r() * .08, .17 + r() * .05, .22)); ins.setMatrixAt(i, m); ins.setColorAt(i, c.setHSL(.08 + r() * .04, .12 + r() * .1, .5 + r() * .16)); }); ins.castShadow = ins.receiveShadow = true; S.add(ins);
  for (const [x, z, l, a] of [[7.6, -.2, 8.8, PI / 2], [6.2, -4.6, 2.8, 0]]) { const o = add(new T.BoxGeometry(l, .14, .7), toy('#3e434b'), x, .98, z); o.rotation.y = a; } }
/* ---------- 장독대와 감나무 ---------- */
{ add(new T.BoxGeometry(2.4, .32, 1.4), stoneM, 5.5, .16, -2.7); const jar = (s, x, z) => { add(lathe([[0, 0], [.17, 0], [.27, .14], [.31, .32], [.29, .48], [.21, .58], [.19, .63], [0, .63]].map(([a, b]) => [a * s, b * s]), 32), std('#5a3624', .32, 0), x, .32, z); add(lathe([[0, .07], [.2, .05], [.22, 0]].map(([a, b]) => [a * s, b * s]), 24), std('#4a2c1c', .4), x, .32 + .62 * s, z); }; jar(1.2, 4.8, -2.9); jar(1, 5.6, -2.5); jar(.85, 6.3, -2.9); jar(.7, 6.1, -2.2); jar(.75, 5.1, -2.2);
  const tr = new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, 0), V(.15, 1, 0), V(-.1, 2, .1), V(.2, 2.8, 0)]), 16, .16, 8), g = new T.Group(); g.position.set(6.4, 0, -4.9); S.add(g); add(warp(tr, (x, y, z) => { const k = 1 - y * .18; return [x * k, y, z * k]; }), toy('#5e4130'), 0, 0, 0, g);
  for (const [a, b] of [[V(-.1, 2, .1), V(-1.2, 2.9, .4)], [V(.1, 1.8, 0), V(1.1, 2.7, -.2)], [V(.1, 2.6, 0), V(.4, 3.4, .5)]]) add(new T.TubeGeometry(new T.LineCurve3(a, b), 2, .06, 6), toy('#5e4130'), 0, 0, 0, g);
  const lf = lam('#fff', { vertexColors: true }), r = rng(21); for (const [x, y, z, s] of [[-1, 3, .3, .85], [1, 2.9, -.1, .9], [.2, 3.5, .4, .95], [-.2, 3.1, -.5, .8], [.6, 3.2, .6, .7]]) { add(paint(warp(new T.IcosahedronGeometry(s, 2), (a, b, c) => { const k = .8 + .4 * noise(a * 2 + x * 5, b * 2 + c); return [a * k, b * k * .8, c * k]; }), () => r() < .3 ? '#b9a03e' : r() < .5 ? '#7c9a3c' : '#6a8a34'), lf, x, y, z, g); for (let i = 0; i < 4; i++) { const a = r() * 7, e = r() * 1.2 - .4, q = V(Math.cos(a) * Math.cos(e), Math.sin(e) * .8, Math.sin(a) * Math.cos(e)).multiplyScalar(s * .95); add(new T.SphereGeometry(.09, 12, 9), toy('#f07a1e'), x + q.x, y + q.y, z + q.z, g); } } }
/* ---------- 평상: 지은 물건이 놓이는 곳 ---------- */
export const TABLE = V(0, .46, .5);
{ add(new T.BoxGeometry(2.8, .09, 1.6), plankM, TABLE.x, TABLE.y - .045, TABLE.z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(new T.BoxGeometry(.1, TABLE.y - .09, .1), woodM, TABLE.x + a * 1.3, (TABLE.y - .09) / 2, TABLE.z + b * .7); add(new T.BoxGeometry(2.9, .06, .06), woodM, TABLE.x, TABLE.y - .02, TABLE.z + .8); }
const SLOT = [[-.95, -.35], [-.32, -.35], [.32, -.35], [.95, -.35], [-.62, .32], [0, .32], [.62, .32], /* 이름표 붙이기: 네 개를 가운데 두 줄로 */[-.42, -.42], [.42, -.42], [-.42, .38], [.42, .38]];
export const table = []; let slotN = 0;
export const slotPos = i => { const s = SLOT[i] || SLOT[i % 7]; return V(TABLE.x + s[0], TABLE.y, TABLE.z + s[1]); };
const drop = o => { o.traverse(q => { if (q.isMesh) { q.geometry.dispose(); if (q.material !== q.material.__shared) { } } }); S.remove(o); };
// 물건을 평상에 올린다(빈자리가 없으면 가장 오래된 것을 내림). 톡 튀어나오며 반짝
export function place(w, i = null, quiet) { const o = thing(w); if (!o) return null; const sz = new T.Box3().setFromObject(o).getSize(V()), f = clamp(.46 / Math.max(sz.x, sz.y, sz.z, .01), .75, 1.5); /* 물건 크기를 고르게(나무·산은 줄이고 밤·고추는 키움) */ const k = i ?? slotN++ % 7, old = table.find(q => q.slot == k); if (old) { drop(old.o); table.splice(table.indexOf(old), 1); } o.position.copy(slotPos(k)); o.rotation.y = (R() - .5) * .5; S.add(o); const q = { o, w, slot: k, t: quiet ? 1 : 0, f }; o.scale.setScalar(f); table.push(q); if (!quiet) { o.scale.setScalar(.01); const p = o.position.clone(); p.y += .25; fx.puff(p, { c: '#fff6c8', s: .05, n: 16, v: [0, 1.4, 0], j: 1.8, g: 3, l: .8, a: 1, gr: .6 }); } return o; }
// 새로 지은 물건은 가운데(5번 자리)에 크게 보이게 놓고, 있던 물건은 옆자리로 비켜 둔다
const SIDE = [0, 1, 2, 3, 4, 6]; let sideN = 0;
export function show(w) { const d = table.find(q => q.w == w); if (d) { drop(d.o); table.splice(table.indexOf(d), 1); } /* 같은 물건은 하나만 */ const c = table.find(q => q.slot == 5); if (c) { const k = SIDE[sideN++ % 6], old = table.find(q => q.slot == k); if (old) { drop(old.o); table.splice(table.indexOf(old), 1); } c.slot = k; c.o.position.copy(slotPos(k)); } return place(w, 5); }
export const clearTable = () => { for (const q of table) drop(q.o); table.length = 0; slotN = 0; };
export const setTable = (ws, at) => { clearTable(); return ws.map((w, i) => place(w, at ? at[i] : i, 1)); };

/* ---------- 빨랫줄과 한지: 내가 쓴 글자가 걸린다 ---------- */
const LINE = [V(-5.9, 1.95, 2.3), V(-1.6, 1.95, 2.7)], sheets = [];
{ for (const p of LINE) { add(new T.CylinderGeometry(.06, .08, 2.05, 8), woodM, p.x, 1.02, p.z); } const mid = LINE[0].clone().lerp(LINE[1], .5); mid.y -= .22; add(new T.TubeGeometry(new T.QuadraticBezierCurve3(LINE[0], mid.clone().setY(mid.y - .22), LINE[1]), 24, .012, 5), toy('#e8dcc0'), 0, 0, 0).castShadow = false; }
const lineAt = t => { const a = LINE[0], b = LINE[1], m = a.clone().lerp(b, .5).setY(a.y - .44); return V(mix(mix(a.x, m.x, t), mix(m.x, b.x, t), t), mix(mix(a.y, m.y, t), mix(m.y, b.y, t), t), mix(mix(a.z, m.z, t), mix(m.z, b.z, t), t)); };
export function hang(st) { // st: 0~1 점으로 된 획들
  const c = document.createElement('canvas'); c.width = 160; c.height = 192; const x = c.getContext('2d'); paper(x, 160, 192, { bg: '#fbf3df' }); for (const s of st) ink(x, s.map(([a, b]) => [14 + a * 132, 24 + b * 140]), 13); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const g = new T.Group(), m = add(new T.PlaneGeometry(.46, .55).translate(0, -.3, 0), toy('#fff', { map: t, side: 2 }), 0, 0, 0, g); add(new T.BoxGeometry(.04, .08, .03), toy('#c9a46a'), 0, -.02, .01, g); S.add(g); sheets.push({ g, t }); if (sheets.length > 7) { const o = sheets.shift(); o.t.dispose(); o.g.traverse(q => q.geometry?.dispose()); S.remove(o.g); }
  sheets.forEach((q, i) => { const p = lineAt((i + .7) / (sheets.length + .4)); q.g.position.copy(p); q.i = i; }); return g;
}
/* ---------- 청사초롱: 배운 만큼 하나씩 켜진다 ---------- */
const lamps = []; { const top = toy('#2b2420'), gold = toy('#e2a32c'); for (let i = 0; i < 7; i++) { const g = new T.Group(), x = -3.9 + i * 1.3; g.position.set(x, 2.36, -6.4 + 1.8 + .45); const mb = lam('#2f5d8a', { emissive: '#8fc0ff', emissiveIntensity: 0 }), mr = lam('#cf4a2e', { emissive: '#ffb060', emissiveIntensity: 0 }); add(new T.CylinderGeometry(.004, .004, .3), top, 0, .5, 0, g); add(new T.CylinderGeometry(.1, .12, .06, 12), top, 0, .35, 0, g); add(new T.CylinderGeometry(.16, .16, .2, 14), mb, 0, .22, 0, g); add(new T.CylinderGeometry(.16, .16, .2, 14), mr, 0, .02, 0, g); add(new T.CylinderGeometry(.12, .1, .06, 12), top, 0, -.11, 0, g); for (const y of [.12, -.08]) add(new T.TorusGeometry(.162, .008, 5, 20).rotateX(PI / 2), gold, 0, y, 0, g); add(new T.CylinderGeometry(.03, .005, .18, 8), toy('#cf4a2e'), 0, -.24, 0, g); main.parent.add(g); lamps.push({ g, mb, mr, on: 0, k: 0 }); } }
export const lampsOn = n => lamps.forEach((q, i) => q.on = i < n);

/* ---------- 누리: 곁에서 손짓하고 웃어 주는 아이 ---------- */
export const nuri = person({ girl: 1, wear: 'hanbok', k: .9, seed: 4, style: 'braid', hair: '#2e1c14', skin: '#ffd0aa' }); nuri.G.position.set(1.85, 0, 1.6); nuri.ry = -.25; nuri.G.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
let cheerT = 0, pointT = 0, waveT = 0; const spot = { x: 1.85, z: 1.6, ry: null }; export const goTo = (x, z, ry = null) => Object.assign(spot, { x, z, ry }); export const cheer = () => { cheerT = 1.6; nuri.mood = 'happy'; }, wave = (s = 2) => { waveT = s; }, point = (s = 2) => { pointT = s; };
// 장면이 바뀌면 아이는 그 장면의 제자리로 바로 옮겨 선다(걸어가는 동안 등을 보이지 않게)
const kidTo = (x, z) => { const G = nuri.G.position; spot.x = x; spot.z = z; spot.ry = null; if (Math.hypot(G.x - x, G.z - z) > .05) { G.x = x; G.z = z; nuri.sp = 0; } };
export const headAt = () => { const v = V(); nuri.head.getWorldPosition(v); v.y += .42; return v; };
export const headC = () => { const v = V(); nuri.head.getWorldPosition(v); v.y += .19; return v; }; // 얼굴 한가운데(말풍선 꼬리가 가리킬 곳)

/* ---------- 사진기: 보는 곳 바꾸기, 끌어 돌리기, 두 손가락 확대 ---------- */
/* 장면마다: p 사진기, t 보는 곳, kid 아이가 서는 자리[x,z], see 꼭 보여야 할 곳들, w 꼭 보여야 할 너비(m).
   사진기는 이 방향 그대로 물러나며 아이(머리부터 허리까지)와 see 가 위 막대·화면 가장자리 안에 다 들어오는 거리를 스스로 찾는다 — 화면 크기·방향이 달라도 */
const OBJ = (x, z, h = .55) => [[x - .27, .46, z + .22], [x + .27, .46, z + .22], [x - .27, .46 + h, z], [x + .27, .46 + h, z]];
export const VIEWS = {
  home: { p: [0, 4.6, 15.5], t: [0, 1.4, -1.6], kid: [1.85, 1.6], fit: 0 },
  table: { p: [.35, 1.75, 3.2], t: [.35, .78, .2], kid: [1.05, -.75], see: [[-1.4, .46, 1.3], [1.4, .46, 1.3]] },
  tags: { p: [0, 1.95, 3.1], t: [0, .62, .45], kid: [0, -1.05], see: [...OBJ(-.42, .08), ...OBJ(.42, .08), ...OBJ(-.42, .88), ...OBJ(.42, .88)] },
  make: { p: [-.02, 1.3, 2.85], t: [.02, .84, .2], kid: [.68, -2.7], see: OBJ(0, .82, .6) },
  line: { p: [-2.7, 1.75, 7.6], t: [-2.95, 1.25, 2.6], kid: [-1.55, 3.55], see: [[-5.9, 2.05, 2.3], [-1.6, 2.05, 2.7], [-5.9, 1.3, 2.3], [-1.6, 1.3, 2.7]] },
  nuri: { p: [1.2, 1.25, 4.4], t: [1.42, .82, 1.4], kid: [1.85, 1.6] },
  lamps: { p: [.6, 1.55, 3.9], t: [-.2, 1.75, -3.6], kid: [1.45, 1.15], see: [[-2.6, 2.6, -4.15], [2.6, 2.6, -4.15], [-2.6, 2.1, -4.15], [2.6, 2.1, -4.15]] },
  wide: { p: [0, 3.2, 10.5], t: [0, 1.2, -1], kid: [2.0, 4.9], w: 7 },
  yard: { p: [.6, 2.5, 10.5], t: [-.2, 1.6, -3], kid: [2.1, 4.7] }
};
const cur = { p: V(0, 6, 22), t: V(0, 1.4, -1.6) }, goal = { p: V(...VIEWS.home.p), t: V(...VIEWS.home.t) }, orb = { yaw: 0, pit: 0, zoom: 1 }; export let viewName = 'home';
const tc = cam.clone(); let topPx = 0, fitN = 0;
function fitR() {
  const v = VIEWS[viewName]; if (!v || v.fit === 0) return 0; const pts = (v.see || []).map(a => V(...a)); if (v.kid) { const [x, z] = v.kid; for (const dz of [-.2, .2]) pts.push(V(x, 1.36, z + dz), V(x, .5, z + dz), V(x - .42, 1, z + dz), V(x + .42, 1, z + dz)); } if (!pts.length) return 0;
  const t = V(...v.t), d0 = V(...v.p).sub(t), r0 = d0.length(), q = V(), ya = Math.atan2(d0.x, d0.z), pi = clamp(Math.asin(d0.y / r0), -.12, 1.2), d = V(Math.sin(ya) * Math.cos(pi), Math.sin(pi), Math.cos(ya) * Math.cos(pi)); /* 실제 사진기와 같은 방향 */ tc.fov = cam.fov; tc.aspect = cam.aspect; tc.updateProjectionMatrix();
  const yT = 1 - 2 * (Math.max(0, topPx - rect.y) + 6) / rect.h, yB = -1 + 12 / rect.h, xS = 1 - 24 / rect.w;
  const fits = r => { tc.position.copy(t).addScaledVector(d, r); tc.lookAt(t); tc.updateMatrixWorld(); return pts.every(p => { q.copy(p).project(tc); return q.z < 1 && Math.abs(q.x) < xS && q.y < yT && q.y > yB; }); };
  if (fits(r0)) return 0; let lo = r0, hi = r0 * 1.6; while (!fits(hi) && hi < r0 * 12) { lo = hi; hi *= 1.6; } for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; fits(m) ? hi = m : lo = m; } return hi;
}
export const view = (n, now) => { viewName = n; const v = VIEWS[n]; goal.p.set(...v.p); goal.t.set(...v.t); orb.yaw = orb.pit = 0; orb.zoom = 1; if (now) { cur.p.copy(goal.p); cur.t.copy(goal.t); } if (v.kid) kidTo(...v.kid); fitN = fitR(); };
export const rect = { x: 0, y: 0, w: innerWidth, h: innerHeight };
export const setRect = (x, y, w, h, top = 0) => { topPx = top; Object.assign(rect, { x, y, w: Math.max(1, w), h: Math.max(1, h) }); cam.aspect = rect.w / rect.h; cam.fov = rect.w / rect.h < .8 ? 44 : 34; cam.updateProjectionMatrix(); fitN = fitR(); };
const pv = V(); export const screen = p => { pv.copy(p).project(cam); return { x: rect.x + (pv.x + 1) / 2 * rect.w, y: rect.y + (1 - pv.y) / 2 * rect.h, z: pv.z }; };
{ const pts = new Map(); let d0 = 0, z0 = 1, last = 0; const el = ren.domElement; const inR = e => e.clientX >= rect.x && e.clientX <= rect.x + rect.w && e.clientY >= rect.y && e.clientY <= rect.y + rect.h;
  el.addEventListener('pointerdown', e => { if (!inR(e)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size == 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = orb.zoom; } const t = performance.now(); if (t - last < 320) { orb.yaw = orb.pit = 0; orb.zoom = 1; } last = t; });
  el.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; if (pts.size == 1) { orb.yaw = clamp(orb.yaw - (e.clientX - p[0]) * .006, -.75, .75); orb.pit = clamp(orb.pit + (e.clientY - p[1]) * .004, -.25, .45); } p[0] = e.clientX; p[1] = e.clientY; if (pts.size == 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); orb.zoom = clamp(z0 * d0 / Math.max(20, d), .45, 1.8); } });
  const up = e => pts.delete(e.pointerId); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { if (inR(e)) orb.zoom = clamp(orb.zoom * (1 + Math.sign(e.deltaY) * .1), .45, 1.8); }, { passive: true }); }
export const zoomBy = k => orb.zoom = clamp(orb.zoom * k, .45, 1.8);

/* ---------- 매 장면 ---------- */
// 장면마다 꼭 보여야 할 너비(m): 세로로 긴 화면에서도 평상·빨랫줄·초롱이 잘리지 않게 뒤로 물러난다
let rn = 0;
let tm = 0; const BG = C('#e9dcc3'), dv = V(), q0 = new T.Quaternion();
export function tick(dt) {
  tm += dt; const k = 1 - Math.exp(-dt * 3.2); cur.p.lerp(goal.p, k); cur.t.lerp(goal.t, k);
  dv.copy(cur.p).sub(cur.t); const hf = 2 * Math.atan(Math.tan(cam.fov * PI / 360) * cam.aspect); rn += (Math.max(fitN, (VIEWS[viewName]?.w || 0) / 2 / Math.tan(hf / 2)) - rn) * k; const r = Math.max(dv.length(), rn) * orb.zoom, yaw = Math.atan2(dv.x, dv.z) + orb.yaw, pit = clamp(Math.asin(dv.y / dv.length()) + orb.pit, -.12, 1.2); cam.position.set(cur.t.x + Math.sin(yaw) * Math.cos(pit) * r, Math.max(.3, cur.t.y + Math.sin(pit) * r), cur.t.z + Math.cos(yaw) * Math.cos(pit) * r); cam.lookAt(cur.t);
  for (const q of table) { if (q.t < 1) { q.t = Math.min(1, q.t + dt * 2); const e = q.t, s = e < .6 ? sm(0, .6, e) * 1.18 : 1.18 - .18 * sm(.6, 1, e); q.o.scale.setScalar(Math.max(.01, s) * q.f); q.o.position.y = TABLE.y + Math.sin(e * PI) * .25; } q.o.children.forEach(c => c.userData.tick?.(tm)); q.o.userData.tick?.(tm); }
  sheets.forEach((q, i) => { q.g.rotation.x = Math.sin(tm * 1.3 + i * 1.7) * .08; q.g.rotation.y = Math.sin(tm * .9 + i) * .06; });
  for (const q of lamps) { q.k += ((q.on ? 1 : 0) - q.k) * Math.min(1, dt * 2.5); const f = q.k * (.85 + .15 * Math.sin(tm * 7 + q.g.position.x)); q.mb.emissiveIntensity = f * .55; q.mr.emissiveIntensity = f * .7; q.g.rotation.z = Math.sin(tm * 1.1 + q.g.position.x) * .03; }
  // 누리: 몸도 얼굴도 보는 사람(사진기) 쪽을 보고, 기쁘면 두 손을 들고, 손짓하면 한 손을 흔든다
  cheerT -= dt; pointT -= dt; waveT -= dt; nuri.look = cam.position; if (cheerT < 0 && nuri.mood == 'happy') nuri.mood = 'calm';
  nuri.hands = cheerT > 0 ? [V(-.2, .62 + .05 * Math.sin(tm * 12), .1), V(.2, .62 + .05 * Math.sin(tm * 12 + 1), .1)] : waveT > 0 ? [null, V(.24 + .06 * Math.sin(tm * 9), .6, .08)] : pointT > 0 ? [V(-.32, .36, .26), null] : null; nuri.hk = 1;
  { const G = nuri.G.position, dx = spot.x - G.x, dz = spot.z - G.z, d = Math.hypot(dx, dz); let ry = spot.ry ?? Math.atan2(cam.position.x - G.x, cam.position.z - G.z); if (d > .04) { const v = Math.min(1.25, d * 2.2); G.x += dx / d * v * dt; G.z += dz / d * v * dt; nuri.sp = v; ry = Math.atan2(dx, dz); } else nuri.sp *= .8; const e = Math.atan2(Math.sin(ry - nuri.ry), Math.cos(ry - nuri.ry)); nuri.ry += e * Math.min(1, dt * 7); }
  nuri.G.position.y = cheerT > 0 && nuri.sp < .1 ? Math.abs(Math.sin(tm * 9)) * .06 : 0; nuri.draw(dt);
  fx.fx(dt, rect.h); fx.tweens(dt);
}
export function render() {
  ren.setScissorTest(false); ren.setViewport(0, 0, innerWidth, innerHeight); ren.setClearColor(BG, 1); ren.clear();
  const y = innerHeight - rect.y - rect.h; ren.setViewport(rect.x, y, rect.w, rect.h); ren.setScissor(rect.x, y, rect.w, rect.h); ren.setScissorTest(true); ren.render(S, cam); ren.setScissorTest(false);
}
day.set(15.6, 6); fitSun(0, -1, 15); ren.shadowMap.autoUpdate = true;
export const info = () => ({ calls: ren.info.render.calls, geo: ren.info.memory.geometries, tex: ren.info.memory.textures, objs: S.children.length });
