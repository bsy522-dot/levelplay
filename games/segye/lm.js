// 이름난 곳 26곳을 작은 모형으로(높이 10m 안쪽, 섬 반지름 10m). 앞(+z)은 비행기와 나를 위해 비워 둔다
// 돌려주는 것: bio(땅 색), sea(앞바다), find(숨은 동물 자리 [x,z,ry]), dyn(움직이는 것), top(눈높이)
import { T, V, C, PI, noise, rng, lathe, paint, merge, warp, lam, std, clamp } from './base.js';
import { kit, house } from './kit.js';
import { realTrees, sweep, fallMats, rbox, shellGeo, stairs, beast } from './lmx.js';
import { makeBalloon } from './plane.js';
const nz = (x, y, z, s = 1) => noise(x * s + z * .7 * s + 9, y * s - z * .3 * s + 3);
const dyn = (X, f, x = 0, y = 0, z = 0) => { const K = kit(); f(K); const m = K.mesh(); const g = new T.Group(); g.add(m); g.position.set(x, y, z); X.dyn.push(g); return g; };
const water = '#5fb4dc';
/* 나무 선착장: 앞바다 띠 위에 서는 사람·비행기가 물 위에 떠 있지 않게(널빤지와 말뚝) */
const pier = (K, z, d) => { K.box(8.2, .08, d + .3, 1.4, .02, z, '#a8825a'); for (let x = -2.5; x <= 5.4; x += 1.3) for (const s of [-1, 1]) K.cyl(.07, .06, .55, x, -.3, z + s * (d / 2 + .1), '#6b4c34', 7); return K; };
const hill = (K, x, z, r, h, c = '#7fa95c', c2) => K.put(paint(lathe([[r, 0], [r * .92, h * .3], [r * .7, h * .7], [r * .4, h * .93], [0, h]], 24), (a, y) => c2 && y > h * .6 ? c2 : c), null, x, 0, z);
export const LM = {
  kr: (K, X) => { const st = '#d7cfbd', st2 = '#c9c0ab', red = '#a8432f', dan = '#3d8b77', roof = '#5d6670', rail = '#ece6d8', lat = '#c99a5e', pan = '#8a3f2c';
    /* 월대 두 단 */ K.box(14, .45, 10.5, 0, 0, -3.2, st2); K.box(10.4, .5, 7.6, 0, .45, -3.9, st);
    /* 월대 계단: 가운데는 두 줄 계단 사이에 봉황을 새긴 답도, 양옆 소맷돌, 끝에 작은 계단 */
    for (const [y0, z0, H] of [[0, 2.05, .45], [.45, -.1, .5]]) { const ax = Math.atan2(H, .8);
      for (const a of [-1, 1]) { stairs(K, a * .62, y0, z0, .5, H, 4, .2, st); stairs(K, a * 4.4, y0, z0, .9, H, 4, .2, st); for (const b of [-1, 1]) K.put(new T.BoxGeometry(.1, .16, .9).rotateX(ax), rail, a * .62 + b * .3, y0 + H / 2 + .04, z0 + .4); }
      K.put(new T.BoxGeometry(.7, .08, .9).rotateX(ax), rail, 0, y0 + H / 2, z0 + .4); for (let k = 0; k < 2; k++) { const zc = z0 + .18 + k * .34; K.put(new T.BoxGeometry(.34, .03, .24).rotateX(ax), '#d9d1bf', 0, y0 + H / 2 + (z0 + .4 - zc) * H / .8 + .055, zc); } }
    /* 돌난간: 계단 자리만 비우고, 위 단은 옆면까지 */
    const rails = (z, y, X0, gaps) => { const c = [-X0, ...gaps.flatMap(([m, w]) => [m - w, m + w]), X0].sort((a, b) => a - b); for (let i = 0; i < c.length; i += 2) { const x0 = c[i], x1 = c[i + 1]; if (x1 - x0 < .3) continue; K.box(x1 - x0, .05, .07, (x0 + x1) / 2, y + .34, z, rail); K.box(x1 - x0, .04, .05, (x0 + x1) / 2, y + .1, z, rail); const n = Math.max(1, Math.round((x1 - x0) / .55)); for (let k = 0; k <= n; k++) K.box(.09, .42, .09, x0 + (x1 - x0) * k / n, y, z, rail); } };
    const gp = [[0, 1.02], [-4.4, .56], [4.4, .56]]; rails(-.1, .95, 5.1, gp); rails(1.98, .45, 6.9, gp);
    for (const a of [-1, 1]) { K.box(.07, .05, 7.5, a * 5.12, 1.29, -3.9, rail); K.box(.05, .04, 7.5, a * 5.12, 1.05, -3.9, rail); for (let z = -7.6; z < -.2; z += .6) K.box(.09, .42, .09, a * 5.12, .95, z, rail); }
    /* 돌짐승(서수): 계단 옆과 모서리 난간 기둥 위 */
    for (const [x, y, z] of [[1.02, .95, -.1], [-1.02, .95, -.1], [5.1, .95, -.1], [-5.1, .95, -.1], [1.02, .45, 1.98], [-1.02, .45, 1.98], [6.9, .45, 1.98], [-6.9, .45, 1.98]]) { K.box(.26, .3, .3, x, y, z, rail); beast(K, x, y + .3, z, 0, 1.1); }
    /* 근정전: 기단·초석 위 기둥, 칸마다 아래 궁판·위 꽃살, 가운데 어칸은 두 짝 문을 열어 안이 어둡게 보인다 */
    K.box(8.3, .16, 4.3, 0, .95, -4.6, st); K.box(7.6, 2.4, 3.6, 0, .95, -4.6, '#d4b07a');
    for (let i = 0; i < 8; i++) { const x = -3.85 + i * 1.1; K.box(.36, .1, .36, x, 1.11, -2.65, st2); K.cyl(.15, .14, 2.14, x, 1.21, -2.65, red, 10); }
    K.box(7.8, .1, .1, 0, 1.18, -2.74, red); K.box(7.8, .12, .1, 0, 2.74, -2.74, red);
    for (let i = 0; i < 7; i++) { const x = -3.3 + i * 1.1; if (i == 3) continue; K.box(.8, .42, .05, x, 1.24, -2.77, pan); K.box(.8, .05, .07, x, 1.66, -2.75, red); K.box(.8, 1.02, .04, x, 1.71, -2.78, lat); K.box(.05, 1.5, .06, x, 1.24, -2.75, red); }
    K.box(.82, 1.52, .01, 0, 1.22, -2.785, '#2a2420'); for (const a of [-1, 1]) { const q = -a; const g = merge([paint(new T.BoxGeometry(.4, .42, .05).translate(q * .2, .21, 0), pan), paint(new T.BoxGeometry(.4, 1.06, .04).translate(q * .2, .95, 0), lat), paint(new T.BoxGeometry(.4, .05, .06).translate(q * .2, .44, 0), red), paint(new T.TorusGeometry(.035, .008, 6, 12).translate(q * .33, .62, .04), '#c9a24a')]); g.rotateY(a * .62); K.put(g, null, a * .41, 1.22, -2.76); }
    K.box(8.4, .34, 4.6, 0, 3.3, -4.6, dan); K.hip(11, 7.2, 1.15, 8.8, 4.4, 0, 3.55, -4.6, roof, .55);
    K.box(6.6, 1.1, 3.0, 0, 4.7, -4.6, '#d4b07a'); for (let i = 0; i < 6; i++) K.cyl(.12, .12, 1.1, -2.9 + i * 1.16, 4.7, -3.15, red, 8); for (let i = 0; i < 5; i++) if (i != 2) K.box(.9, .62, .04, -2.32 + i * 1.16, 4.86, -3.085, lat);
    /* 현판: 검은 바탕에 금빛 테·글자 셋 */ K.box(.98, .46, .06, 0, 4.98, -3.08, '#2a2622'); K.box(1.06, .04, .07, 0, 5.44, -3.07, '#c9a24a'); K.box(1.06, .04, .07, 0, 4.96, -3.07, '#c9a24a'); for (const x of [-.27, 0, .27]) K.box(.14, .22, .02, x, 5.09, -3.04, '#c9a24a');
    K.box(7, .3, 3.4, 0, 5.75, -4.6, dan); K.hip(9.6, 5.8, 1.85, 5.6, .35, 0, 5.95, -4.6, roof, .6); K.box(5.9, .34, .42, 0, 7.75, -4.6, '#ebe5da'); for (const s of [-1, 1]) K.box(.3, .55, .5, s * 2.95, 7.7, -4.6, '#ebe5da');
    /* 드므: 불 막는 물을 담아 둔 청동 그릇, 돌 받침 위 */ for (const a of [-1, 1]) { K.box(.6, .1, .6, a * 3.7, .95, -1.35, st2); K.lathe([[0, 0], [.22, 0], [.27, .05], [.33, .2], [.35, .33], [.32, .35], [.29, .22], [0, .2]], a * 3.7, 1.05, -1.35, '#4b4036', 20); K.cyl(.29, .29, .02, a * 3.7, 1.33, -1.35, '#5fa8b8', 16); for (const b of [-1, 1]) K.tor(.05, .012, a * 3.7 + b * .34, 1.32, -1.35, '#4b4036', PI * 2, 0, PI / 2, 10); }
    K.box(13, .03, 5.6, 0, 0, 4.2, '#d6ccb5'); /* 품계석: 조정 마당에, 친구 자리 뒤 */ for (let i = 0; i < 2; i++) for (const s of [-1, 1]) K.box(.25, .5, .25, s * 1.6, 0, 3.45 - i * .7, '#c9c0ab');
    hill(K, -4.5, -9, 5, 3.2, '#7aa364'); hill(K, 4, -9.5, 4, 2.4, '#86ad6a'); K.tree(-7.8, -4.5, 1.3, 'cone', 1); K.tree(-7.2, -1.5, 1.1, 'cone', 2); K.tree(7.6, -4, 1.25, 'cone', 3); K.tree(7.8, -1, 1, 'round', 4);
    return { bio: 'grass', top: 4, find: null }; },
  jp: (K, X) => { /* 후지산: 매끈한 원뿔에 꼭대기 분화구, 골짜기마다 눈이 더 내려온다. 발치는 숲(아오키가하라) */
    const fj = lathe([[5.7, 0], [5.35, .28], [4.75, .78], [4.05, 1.36], [3.35, 1.98], [2.72, 2.56], [2.15, 3.12], [1.65, 3.66], [1.25, 4.1], [.98, 4.42], [.8, 4.58], [.56, 4.62], [.34, 4.54], [0, 4.46]], 96);
    warp(fj, (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z); if (r < .6) return [x, y, z]; const k = 1 + (.028 * Math.sin(a * 23 + noise(a * 2, 1) * 3) + (noise(a * 6, y * .5) - .5) * .05) * Math.min(1, y / 1.2) * clamp((4.4 - y) / .5, 0, 1); return [x * k, y, z * k]; });
    K.put(paint(fj, (x, y, z) => { const a = Math.atan2(z, x), g = Math.sin(a * 23 + noise(a * 2, 1) * 3), sl = 3.35 - g * .45 + (noise(a * 9, 0) - .5) * .5; return y > sl ? '#fbfdff' : y > sl - .18 ? '#c9d4e2' : y > 2.4 ? '#7d95b4' : y > .7 + noise(a * 5, 2) * .3 ? '#6c88a6' : '#4c7a4a'; }), null, 1.8, 0, -5.4);
    const px = -4.2, pz = -.8, red = '#c94a2f', rf = '#40454c'; K.box(2.6, .4, 2.6, px, 0, pz, '#cfc8ba'); for (let i = 0; i < 5; i++) { const s = 2 - i * .28, y = .4 + i * 1.1; K.box(s * .78, .8, s * .78, px, y, pz, '#e9dfcc'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(.1, .8, .1, px + a * s * .37, y, pz + b * s * .37, red); K.hip(s * 1.45, s * 1.45, .38, s * .55, s * .55, px, y + .78, pz, rf, .28); }
    K.cyl(.06, .04, 1.2, px, 6.0, pz, '#c9a24a', 6); for (let i = 0; i < 5; i++) K.tor(.13, .025, px, 6.2 + i * .2, pz, '#c9a24a', PI * 2, PI / 2);
    /* 벚나무: 문명진화 참나무 모양에 꽃빛 */ const ch = [[-7.4, -3.5, 1.1], [-1.6, -.4, .9], [6.8, -.5, 1], [7.5, -3.5, .9], [-7, 1.5, .8]];
    if (!realTrees(K, X, ch.map(([x, z, s], i) => [x, 0, z, .4 * s, i % 2, x * 3]), '#ffc4d6')) for (const [x, z, s] of ch) K.tree(x, z, s, 'cherry', x * 3);
    const g = dyn(X, K2 => { K2.box(.25, 1.8, .25, -.9, 0, 0, '#d0452c'); K2.box(.25, 1.8, .25, .9, 0, 0, '#d0452c'); K2.box(2.5, .22, .3, 0, 1.75, 0, '#d0452c'); K2.box(2.1, .14, .22, 0, 1.4, 0, '#d0452c'); }, -1.5, 0, 2.2); g.rotation.y = .3;
    return { bio: 'grass', top: 3.5 }; },
  cn: (K, X) => { const H = [[-5, -4.5, 4.2, 2.6], [1, -6.5, 4.6, 3.4], [6, -3.8, 3.4, 2.1], [-1, -1.2, 2.6, 1.1]], hAt = (x, z) => { let h = 0; for (const [cx, cz, r, hh] of H) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h = Math.max(h, hh * (1 - d * d) ** .85); } return h; };
    for (const [cx, cz, r, hh] of H) K.put(paint(lathe(Array.from({ length: 9 }, (_, i) => { const d = 1 - i / 8; return [r * d, hh * (1 - d * d) ** .85]; }), 28), (x, y) => y > hh * .7 ? '#8cb06a' : '#78a457'), null, cx, 0, cz);
    let px = -9.2, pz = -2.2, py = hAt(px, pz); const wl = '#bba889', tw = '#c7b597';
    for (let i = 1; i <= 60; i++) { const x = -9.2 + i * .31, z = -2.6 - Math.sin(x * .42 + .6) * 2.6 + Math.cos(x * .9) * .5, y = hAt(x, z), dx = x - px, dz = z - pz, L = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - PI / 2, ym = Math.min(py, y); K.put(new T.BoxGeometry(L + .05, 1 + Math.abs(y - py) + .4, .8), wl, (x + px) / 2, ym - .4 + (1 + Math.abs(y - py) + .4) / 2, (z + pz) / 2, a);
      if (i % 2) for (const s of [-1, 1]) K.put(new T.BoxGeometry(.18, .22, .1), tw, (x + px) / 2 - Math.sin(a) * s * .36, Math.max(py, y) + .6 + .11, (z + pz) / 2 - Math.cos(a) * s * .36, a);
      if (i % 15 == 7) { K.box(1.5, 2.2, 1.5, x, y - .3, z, tw, a); K.hip(1.9, 1.9, .5, .5, .5, x, y + 1.9, z, '#7d6a52', .1, a); } px = x; pz = z; py = y; }
    K.tree(-7, 2, 1.2, 'bamboo', 1); K.tree(-5.6, 3.4, 1, 'bamboo', 2); K.tree(6.8, 1.5, 1.1, 'bamboo', 3); K.tree(7.6, -.8, 1, 'cone', 4); K.tree(-8.2, -5.5, 1, 'cone', 5);
    return { bio: 'grass', top: 3, find: [-6.3, 2.7, .6] }; },
  in: (K, X) => { const W = '#f5f2ea', W2 = '#e7e1d4', z0 = -4.6; K.box(12, .45, 9.4, 0, 0, -4.2, '#c9a98a'); K.box(9, .6, 7.4, 0, .45, z0, W2);
    K.cyl(3.05, 3.05, 3.3, 0, 1.05, z0, W, 8, PI / 8); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8, r = 2.83; K.box(1.1, 2.1, .1, Math.sin(a) * r, 1.4, z0 + Math.cos(a) * r, '#ddd6c7', a); K.tri(1.1, .7, .1, Math.sin(a) * r, 3.5, z0 + Math.cos(a) * r, '#d5cebf', a); }
    K.cyl(1.45, 1.45, .7, 0, 4.35, z0, W, 28); K.lathe([[1.5, 0], [1.78, .5], [1.86, 1.05], [1.6, 1.75], [1.0, 2.35], [.38, 2.8], [.1, 3.1], [0, 3.15]], 0, 5.05, z0, W, 36); K.cyl(.06, .03, .75, 0, 8.15, z0, '#d6b257', 6); K.sph(.1, 0, 8.4, z0, '#d6b257');
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const x = a * 2.05, z = z0 + b * 2.05; K.cyl(.5, .5, .65, x, 4.35, z, W, 8); K.lathe([[.52, 0], [.6, .2], [.48, .55], [.2, .8], [0, .9]], x, 5, z, W, 16);
      const mx = a * 4.15, mz = z0 + b * 3.3; K.cyl(.33, .25, 5.2, mx, 1.05, mz, W, 12); for (const y of [2.6, 4.2, 6.2]) K.cyl(.42, .42, .1, mx, y, mz, W2, 12); K.cyl(.32, .32, .5, mx, 6.3, mz, W, 8); K.lathe([[.34, 0], [.38, .15], [.28, .38], [0, .55]], mx, 6.8, mz, W, 12); }
    K.box(1.3, .05, 6.2, 0, 0, 2.3, '#6fc2e2'); for (const s of [-1, 1]) { K.box(.7, .04, 6.2, s * 1.05, 0, 2.3, '#e9e2d4'); for (let i = 0; i < 6; i++) K.tree(s * 2, -.2 + i * 1.15, .9, 'cypress', i + s * 9); } K.tree(-7.6, -1, 1.1, 'round', 1); K.tree(7.6, -1.5, 1.1, 'round', 2);
    return { bio: 'grass', top: 4.5 }; },
  th: (K, X) => { const prang = (x, z, s, y0 = 0) => K.put(paint(lathe([[1.7, 0], [1.62, .55], [1.36, .65], [1.3, 1.55], [1.12, 1.65], [1.06, 3.1], [.88, 3.2], [.78, 4.5], [.58, 5.3], [.34, 6.1], [.14, 6.75], [.05, 7.3], [0, 7.55]].map(([r, y]) => [r * s, y * s]), 12), (a, y) => y / s > 6.9 ? '#c9a24a' : Math.round(y / s * 4) % 3 == 0 ? '#e0d3ba' : '#f4efe5') /* 흰 탑에 도자기 조각 — 무지개 색은 쓰지 않는다 */, null, x, y0, z);
    K.box(8.4, .6, 8.4, 0, 0, -4.4, '#ebe6da'); K.box(6.2, .6, 6.2, 0, .6, -4.4, '#e1dbcd'); K.box(4.4, .55, 4.4, 0, 1.2, -4.4, '#ebe6da'); prang(0, -4.4, 1.02, 1.75);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) prang(a * 3.1, -4.4 + b * 3.1, .42, .6);
    K.box(20, .05, 3.4, 0, 0, 5.2, water); pier(K, 5.2, 3.4); for (const [x, z] of [[-7, -1], [7.2, -.5], [-6.5, 2], [6.8, 2.3], [-8, -4.5]]) K.tree(x, z, 1.1, 'palm', x);
    return { bio: 'grass', top: 4.5, find: [6.4, -4.6, -.7] }; },
  vn: (K, X) => { const k = (x, z, r, h, s) => K.put(paint(lathe([[r, 0], [r * 1.06, h * .22], [r * .96, h * .55], [r * .78, h * .82], [r * .45, h * .97], [0, h]], 14), (a, y, c) => y > h * .7 + nz(a, c, 0, 2) * h * .2 ? '#4f8f4a' : nz(a * 3, y * 2, c * 3) > .55 ? '#9a958a' : '#b3ad9f'), null, x, -.3, z);
    for (const [x, z, r, h] of [[-5.5, -5, 1.8, 6.5], [-2.2, -7.5, 1.5, 5], [1.5, -5.8, 2.1, 7.8], [5.4, -6.8, 1.6, 5.4], [7.2, -3, 1.2, 4.2], [-7.6, -1.8, 1.2, 3.6], [-3.6, -3, .9, 3.2], [4, -2.4, .8, 2.6]]) k(x, z, r, h);
    const b = dyn(X, K2 => { K2.put(paint(new T.CylinderGeometry(.9, .5, .7, 12, 1).scale(1, 1, 2.2).translate(0, .35, 0), '#8a5a34'), null); K2.box(1.6, .2, 3.4, 0, .65, 0, '#a46a3c'); K2.box(1, .7, 1.2, 0, .85, -.6, '#7b4b2a'); for (const [z, h] of [[-1.2, 2.4], [.2, 3], [1.4, 2.2]]) { K2.cyl(.05, .04, h + .5, 0, .8, z, '#5a3a22', 6); K2.put(paint(new T.BoxGeometry(.05, h, 1.3), (x, y) => Math.abs(y % .5) < .05 ? '#9a4a22' : '#e07a3a').translate(0, .9 + h / 2 + .3, z), null); } }, 1.8, 0, .2);
    X.bob = b; return { bio: 'bay', top: 3 }; },
  ae: (K, X) => { const gl = '#a9bfcf', g2 = '#d6e2ea'; for (let i = 0; i < 12; i++) { const y = i * .72, s = 1 - i / 13; for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2 + i * .07, cut = (i + k * 3) % 5 == 4 ? .6 : 1; K.cyl(.55 * s * cut, .55 * s * cut, .72, Math.cos(a) * .55 * s, y, -4 + Math.sin(a) * .55 * s, i % 2 ? gl : g2, 10); } K.cyl(.75 * s, .75 * s, .72, 0, y, -4, gl, 12); }
    K.cyl(.22, .03, 1.6, 0, 8.6, -4, '#c3ced6', 8); for (const [x, z, w, d, h, c] of [[-5.5, -5, 1.6, 1.6, 2.6, '#e9e1d2'], [-3.5, -7.5, 1.4, 1.2, 3.4, '#c9d6de'], [4.5, -6.5, 1.6, 1.4, 3, '#e9e1d2'], [6.2, -3.2, 1.2, 1.2, 2, '#d9cfbd'], [-6.5, -2, 1.2, 1.4, 1.6, '#efe7d6'], [3, -8.4, 1.2, 1, 2.2, '#cfd9df']]) K.box(w, h, d, x, 0, z, c);
    K.cyl(2.6, 2.6, .12, 0, 0, -.6, '#6fc2e2', 32); K.cyl(2.75, 2.75, .1, 0, 0, -.6, '#e9e1d2', 32); for (const [x, z] of [[-4, 0], [4, .4], [-6.6, 2.6], [6.4, 2.4], [-2.6, 2.8]]) K.tree(x, z, 1, 'palm', x);
    return { bio: 'sand', top: 5 }; },
  tr: (K, X) => { const ch = (x, z, s, cap = 1) => { K.put(paint(lathe([[1.1, 0], [.95, .6], [.7, 1.7], [.5, 2.8], [.42, 3.4], [.36, 3.75], [0, 3.8]].map(([r, y]) => [r * s, y * s]), 14), (a, y) => Math.floor(y / s * 2.2) % 2 ? '#e2c49a' : '#d6b283'), null, x, 0, z); if (cap) K.sph(.55 * s, x, 3.85 * s, z, '#8a6c56', 1, .5, 1, 12); K.box(.22 * s, .32 * s, .08, x, 1.2 * s, z + .72 * s, '#5a4436'); };
    for (const [x, z, s, c] of [[-5.5, -4.5, 1.3, 1], [-3, -6.8, 1.6, 1], [.2, -4.8, 1.2, 1], [2.6, -7.2, 1.7, 1], [5.2, -4.4, 1.25, 1], [7.2, -6, 1, 0], [-7.4, -1.6, .9, 1], [6.8, -1.2, .8, 1], [-1.5, -8.6, 1.1, 0]]) ch(x, z, s, c);
        for (const [x, y, z, s] of [[-4, 7.5, -8, 2.2], [5, 8.6, -9, 1.8], [8.5, 6, -6, 1.5]]) { const b = makeBalloon(); b.G.position.set(x, y, z); b.G.scale.setScalar(s); X.dyn.push(b.G); }
    X.bal = makeBalloon(); X.bal.G.scale.setScalar(2.3); X.bal.G.position.set(-3.6, .44, 3.2); X.dyn.push(X.bal.G); X.ring = new T.Mesh(new T.TorusGeometry(1.6, .06, 6, 40).rotateX(PI / 2), new T.MeshBasicMaterial({ color: '#e2543b', transparent: true, opacity: .8 })); X.ring.position.set(-3.6, 6.9 + .44 + 2.3 * .9, 3.2); X.ring.visible = false; X.dyn.push(X.ring);
    return { bio: 'sand2', top: 3 }; },
  fr: (K, X) => { const c = '#8a6a4a', c2 = '#9c7a55', z0 = -3.6, hw = y => .3 + 2.05 * Math.exp(-y * .56), leg = (sx, sz) => { let p = V(sx * hw(0) * .85, 0, z0 + sz * hw(0) * .85); for (let i = 1; i <= 12; i++) { const y = i * .47, q = V(sx * hw(y) * .82, y, z0 + sz * hw(y) * .82), d = q.clone().sub(p), g = new T.BoxGeometry(.5 - i * .025, d.length() + .1, .5 - i * .025); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); K.put(g, i % 3 ? c : c2, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); p = q; } };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx, sz); for (const [ax, az, r] of [[0, 1.72, 0], [0, -1.72, 0], [1.72, 0, PI / 2], [-1.72, 0, PI / 2]]) K.tor(1.5, .12, ax, .1, z0 + az, c, PI, 0, r);
    K.box(hw(2) * 1.95, .28, hw(2) * 1.95, 0, 1.95, z0, c2); K.box(hw(4.2) * 1.8, .24, hw(4.2) * 1.8, 0, 4.1, z0, c2); K.put(new T.CylinderGeometry(.12, .48, 3.1, 4).rotateY(PI / 4), c, 0, 5.6 + 1.55, z0); K.box(.55, .35, .55, 0, 8.6, z0, c2); K.cyl(.06, .02, 1.05, 0, 8.95, z0, '#c9b28a', 6);
    K.box(4.5, .03, 7, 0, 0, 2.6, '#86bd62'); for (const s of [-1, 1]) { K.box(.9, .035, 7, s * 2.7, 0, 2.6, '#e8dcc0'); for (let i = 0; i < 5; i++) K.tree(s * 3.6, -.6 + i * 1.6, .9, 'round', i * 3 + s); } house(K, -7.4, -5.5, 2, 1.6, 2.2, '#efe6d4', '#5b6774'); house(K, 7.2, -5.8, 2.2, 1.6, 2.6, '#f1e8d6', '#5b6774');
    return { bio: 'grass', top: 4.2 }; },
  gb: (K, X) => { const st = '#d6c194', st2 = '#c7ae7f', x = 2.6, z = -3.6; K.box(1.9, 5.3, 1.9, x, 0, z, st); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) K.box(.06, 5.2, .06, x - .76 + i * .38, 0, z + s * .96, st2);
    K.box(2.3, 1.95, 2.3, x, 5.3, z, st2); for (let k = 0; k < 4; k++) { const a = k * PI / 2; K.put(new T.CylinderGeometry(.78, .78, .06, 36).rotateX(PI / 2), '#f6f1e2', x + Math.sin(a) * 1.16, 6.27, z + Math.cos(a) * 1.16, a); K.put(new T.TorusGeometry(.8, .06, 6, 36), '#c9a24a', x + Math.sin(a) * 1.18, 6.27, z + Math.cos(a) * 1.18, a); }
    K.box(1.9, .9, 1.9, x, 7.25, z, st); K.put(new T.CylinderGeometry(.02, 1.3, 1.9, 4).rotateY(PI / 4), '#3e4b5c', x, 8.15 + .95, z); for (const a of [-1, 1]) for (const b of [-1, 1]) K.cone(.12, .7, x + a * .95, 8.15, z + b * .95, '#c9a24a', 6);
    K.box(6.2, 2.7, 2.1, -2.2, 0, -4.4, st); for (let i = 0; i < 9; i++) { K.box(.3, .9, .05, -4.9 + i * .68, .5, -3.33, '#5d6878'); K.box(.3, .7, .05, -4.9 + i * .68, 1.7, -3.33, '#5d6878'); K.cone(.1, .7, -5.2 + i * .75, 2.7, -3.5, st2, 6); }
    const bus = dyn(X, K2 => { K2.box(2.6, 1.4, 1, 0, .25, 0, '#d1392b'); for (let i = 0; i < 5; i++) for (const y of [.65, 1.2]) K2.box(.36, .32, 1.02, -1 + i * .5, y, 0, '#3e4a56'); for (const s of [-1, 1]) for (const w of [-.85, .85]) K2.put(new T.CylinderGeometry(.22, .22, .2, 14).rotateX(PI / 2), '#2a2e33', w, .22, s * .45); }, -3.2, 0, 1.8); bus.rotation.y = .25;
    X.clock = { p: V(x, 6.27, z + 1.21), r: .74 }; K.tree(-7.6, -1, 1, 'round', 1); K.tree(7.4, -1.6, 1.1, 'round', 2); K.box(20, .05, 2.6, 0, 0, -7.4, water);
    return { bio: 'grass', top: 5 }; },
  it: (K, X) => { const c = '#d9c49e', c2 = '#c8b088', z0 = -3.6, A = 4.4, B = 3.5, N = 40; for (let i = 0; i < N; i++) { const a = i / N * PI * 2, x = Math.cos(a) * A, z = z0 + Math.sin(a) * B, ry = Math.atan2(-B * Math.cos(a), -A * Math.sin(a)), d = (a / PI * 180 + 360) % 360, ruin = d > 205 && d < 315, tiers = ruin ? (d > 230 && d < 290 ? 2 : 3) : 4;
      for (let t = 0; t < Math.min(3, tiers); t++) { K.box(.32, 1.45, .7, x, t * 1.55, z, c, ry); K.box(.72, .22, .7, x + Math.cos(a + PI / 2) * 0, t * 1.55 + 1.3, z, c2, ry); } if (tiers == 4) K.box(.72, 1.1, .6, x, 4.65, z, c, ry); }
    K.put(new T.CylinderGeometry(A - .4, A - 2, 3.6, 40, 1, true).scale(1, 1, B / A), '#cbb790', 0, 1.8, z0); K.put(new T.CylinderGeometry(A - 2.1, A - 2.1, .08, 40).scale(1, 1, B / A), '#e5d2a6', 0, .04, z0);
    for (const [x, z] of [[-7.6, 0], [7.4, .5], [-6.8, -6.5], [7.4, -6], [-4, 3]]) K.tree(x, z, 1, 'cone', x); K.tree(5, 3, .8, 'olive', 3);
    return { bio: 'grass', top: 2.8 }; },
  de: (K, X) => { const s = '#dccca6', s2 = '#c9b78e', z0 = -2.6; K.box(10, .4, 2.8, 0, 0, z0, s2); for (let i = 0; i < 6; i++) for (const dz of [-.95, .95]) { const x = -3.75 + i * 1.5; K.cyl(.28, .24, 4.2, x, .4, z0 + dz, s, 14); K.box(.66, .18, .66, x, 4.6, z0 + dz, s); K.box(.6, .12, .6, x, .4, z0 + dz, s); }
    for (const x of [-4.9, 4.9]) K.box(.7, 4.4, 2.6, x, .4, z0, s); K.box(10.4, .8, 2.8, 0, 4.78, z0, s); K.box(10.45, .22, 2.85, 0, 5.15, z0, s2); K.box(5.6, 1, 2.1, 0, 5.58, z0, s); K.box(3.4, .35, 1.7, 0, 6.58, z0, s2);
    const gc = '#4e8e7a'; K.box(.8, .45, .5, 0, 6.93, z0 + .1, gc); for (let i = 0; i < 4; i++) { const x = -.6 + i * .4; K.sph(.13, x, 7.35, z0 + .55, gc, 1, 1, 2); K.sph(.08, x, 7.55, z0 + .85, gc, 1, 1.4, 1.2); for (const lz of [.35, .75]) K.cyl(.03, .03, .4, x, 6.93, z0 + lz, gc, 5); } K.cone(.2, .8, 0, 7.38, z0 - .1, gc, 8); K.sph(.1, 0, 8.25, z0 - .1, gc); K.cyl(.025, .025, 1.3, .25, 7.4, z0 - .1, gc, 5);
    K.box(12, .03, 6, 0, 0, 2.4, '#d9d2c2'); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) K.tree(sx * 6.4, -1 + i * 2.6, 1.05, 'round', i + sx); house(K, -6.6, -6, 2.4, 2, 3.4, '#efe7d8', '#4d5762', 0, 1); house(K, 6.6, -6, 2.4, 2, 3.8, '#e8dccb', '#4d5762', 0, 1);
    return { bio: 'grass', top: 4 }; },
  gr: (K, X) => { const m = '#efe9dc', z0 = -4; K.put(paint(lathe([[8.2, 0], [7.9, .7], [7, 1.5], [6.4, 2], [0, 2.05]], 28).scale(1, 1, .72), (x, y, z) => y > 1.9 ? '#d8ccb2' : nz(x, y * 2, z, .8) > .5 ? '#b3a283' : '#c2b292'), null, 0, 0, z0);
    K.box(6.8, .2, 3.6, 0, 2.05, z0, '#e2dacb'); K.box(6.5, .2, 3.3, 0, 2.25, z0, '#e7e0d1'); K.box(6.2, .2, 3, 0, 2.45, z0, m);
    const cols = []; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) cols.push([-2.8 + i * .8, z0 + s * 1.3]); for (let i = 1; i < 4; i++) for (const s of [-1, 1]) cols.push([s * 2.8, z0 - 1.3 + i * .65]);
    cols.forEach(([x, z], i) => { if (i == 13 || i == 15) { K.cyl(.2, .19, .9, x, 2.65, z, m, 12); return; } K.cyl(.21, .18, 2.2, x, 2.65, z, m, 12); K.box(.48, .12, .48, x, 4.85, z, m); });
    K.box(6.1, .5, .5, 0, 4.97, z0 + 1.3, m); K.box(6.1, .5, .5, 0, 4.97, z0 - 1.3, '#e5ddce'); for (const s of [-1, 1]) K.box(.5, .5, 3.1, s * 2.8, 4.97, z0, m); K.tri(6.1, .75, .25, 0, 5.47, z0 + 1.35, '#e9e1d0');
    for (const [x, z] of [[-6.5, 1.2], [5.8, 1.8], [-3.2, 3.2], [7.2, -1.5]]) K.tree(x, z, .95, 'olive', x);
    return { bio: 'grass2', top: 4 }; },
  ru: (K, X) => { const br = '#b5452f', z0 = -4; K.box(7.4, 1.7, 6.4, 0, 0, z0, br); K.box(7.5, .14, 6.5, 0, 1.7, z0, '#f3ede0'); for (let i = 0; i < 7; i++) K.box(.5, .8, .05, -3 + i, .5, z0 + 3.21, '#f3ede0');
    const dome = (x, z, r, y, c1, c2) => K.put(paint(lathe([[r * .72, 0], [r * 1.02, .35 * r], [r * 1.14, .78 * r], [r * .95, 1.28 * r], [r * .55, 1.72 * r], [r * .2, 2.05 * r], [r * .05, 2.32 * r], [0, 2.42 * r]], 20), (a, yy, c) => Math.floor((Math.atan2(c, a) * 3 + yy / r * 3.2) / 1.05) % 2 ? c1 : c2), null, x, y, z);
    K.cyl(1.25, 1.25, 2.4, 0, 1.7, z0, '#c9573f', 8); K.put(paint(new T.CylinderGeometry(.28, 1.3, 3.1, 8, 4), (x, y) => Math.floor(y * 3) % 2 ? '#e8d9b8' : '#d3613f'), null, 0, 4.1 + 1.55, z0); dome(0, z0, .34, 7.2, '#d9b04a', '#f0cf6a'); K.box(.06, .6, .06, 0, 8.05, z0, '#d9b04a');
    const D = [[0, 2.5, '#2f8f6a', '#f3ede0'], [PI / 2, 2.5, '#d9443a', '#f0c35a'], [PI, 2.5, '#2f6aa8', '#f3ede0'], [-PI / 2, 2.5, '#e0a23a', '#2f8f6a'], [PI / 4, 2.6, '#c9433a', '#f3ede0'], [3 * PI / 4, 2.6, '#3f9a6a', '#f0c35a'], [-PI / 4, 2.6, '#e07a3a', '#3f7fb8'], [-3 * PI / 4, 2.6, '#2f8f6a', '#d9443a']];
    D.forEach(([a, r, c1, c2], i) => { const x = Math.sin(a) * r, z = z0 + Math.cos(a) * r, big = i < 4, h = big ? 2.4 : 1.7, rr = big ? .62 : .46; K.cyl(rr, rr, h, x, 1.7, z, i % 2 ? '#c9573f' : '#d8644a', 8); dome(x, z, rr * .92, 1.7 + h, c1, c2); K.box(.05, .45, .05, x, 1.7 + h + rr * 2.2, z, '#d9b04a'); });
    K.box(16, .03, 5.4, 0, 0, 2.4, '#c9bfae'); house(K, -7, -6.5, 2.2, 2, 2.6, '#c84a35', '#4e8a5e'); house(K, 7, -6.6, 2.2, 2, 2.6, '#c84a35', '#4e8a5e');
    return { bio: 'grass', top: 4.5 }; },
  nl: (K, X) => { K.box(20, .05, 2.6, 0, 0, .8, water); K.box(5, .02, 3.4, -5.4, 0, 4, '#7a6a4a'); X.pond = dyn(X, K2 => K2.box(4.8, .3, 3.2, 0, -.3, 0, water), -5.4, .05, 4); X.tulip = dyn(X, K2 => { const C3 = ['#e2543b', '#f0c35a', '#f28aa8', '#e2543b', '#ffffff']; for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) { K2.cyl(.02, .02, .3, -1.9 + i * .54, 0, -1.2 + r * .6, '#4f8f3a', 4); K2.sph(.09, -1.9 + i * .54, .34, -1.2 + r * .6, C3[r], 1, 1.3, 1, 6); } }, -5.4, -.5, 4);
    X.sails = []; for (const [x, z, s] of [[-5.4, -3.2, 1], [0, -4.4, 1.12], [5.4, -3.2, 1]]) { K.cyl(1.7 * s, 1.7 * s, .6, x, 0, z, '#8f4d38', 8); K.cyl(1.4 * s, .82 * s, 4.1 * s, x, .6, z, '#5d4b3b', 8); K.box(.55, .9, .1, x, .6, z + 1.45 * s, '#efe8d8'); K.box(.4, .4, .1, x, 2.4 * s, z + 1.1 * s, '#efe8d8'); K.sph(.95 * s, x, 4.75 * s, z, '#4a3a2c', 1, .62, 1.12, 10);
      const g = dyn(X, K2 => { for (let k = 0; k < 4; k++) { const a = k * PI / 2; K2.put(new T.BoxGeometry(.16, 3.6, .1).translate(0, 1.85, 0).rotateZ(a), '#f2ebdb'); for (let j = 0; j < 7; j++) K2.put(new T.BoxGeometry(.7, .05, .06).translate(.4, .5 + j * .5, 0).rotateZ(a), '#f2ebdb'); K2.put(new T.BoxGeometry(.6, 2.6, .03).translate(.42, 2.1, -.03).rotateZ(a), '#d8cdb6'); } K2.sph(.2, 0, 0, 0, '#4a3a2c'); }, x, 4.75 * s, z + 1.15 * s); g.scale.setScalar(s); X.sails.push(g); }
    for (const [x, z] of [[-8, -1.5], [8, -1.2], [-7.6, -6.6], [7.6, -6.4]]) K.tree(x, z, 1, 'round', x);
    return { bio: 'grass', top: 3 }; },
  eg: (K, X) => { const pyr = (x, z, b, h) => K.put(paint(new T.CylinderGeometry(.001, b * .7071, h, 4, 8).rotateY(PI / 4), (a, y) => Math.floor((y + h / 2) / .28) % 2 ? '#e3c58f' : '#d4b37a').translate(0, h / 2, 0), null, x, 0, z);
    pyr(-.6, -4.6, 7.4, 4.7); pyr(-6.2, -6.4, 4.8, 3.1); pyr(5.3, -7.4, 3.6, 2.3); const sx = 4.6, sz = -.6; K.box(.95, .8, 2.7, sx, 0, sz, '#d2ae72'); for (const s of [-1, 1]) K.box(.28, .25, 1.1, sx + s * .32, 0, sz + 1.75, '#d2ae72'); K.box(.62, .75, .62, sx, .7, sz + 1.05, '#d8b67c'); K.tri(.9, .65, .4, sx, .75, sz + .85, '#c9a467'); K.box(.18, .24, .1, sx, .9, sz + 1.38, '#b38f58');
    for (const [x, z, r] of [[-6.8, 1.5, 2.6], [7.2, -3.5, 2.2], [-3.5, 3.6, 2]]) K.put(paint(new T.SphereGeometry(r, 16, 8, 0, PI * 2, 0, PI / 2).scale(1.4, .26, 1), '#e8cc95'), null, x, 0, z); for (const [x, z] of [[7.4, 1.4], [8, 2.8], [-8.2, -2.6]]) K.tree(x, z, 1, 'palm', x);
    return { bio: 'sand', top: 3, find: [-5.6, 2.8, 1.2] }; },
  ke: (K, X) => { for (const [x, z, s] of [[-5.5, -4, 1.3], [1.5, -6.5, 1.5], [6.5, -3.8, 1.2], [-1.6, -2.4, 1], [-8, -.5, 1], [4, 1.5, .9], [-6.5, -7.2, 1.1]]) K.tree(x, z, s, 'acacia', x * 7);
    const r = rng(3); for (let i = 0; i < 9; i++) { const x = -4 + r() * 9, z = -9 + r() * 3.4; /* 코끼리: 큰 귀·긴 코·상아·굵은 다리 */ const ek = .8 + r() * .35, ex = (u, v, w) => [x + u * ek, v * ek, z + w * ek]; K.sph(.42 * ek, ...ex(0, .82, 0), '#8a837a', 1.35, .92, 1, 12); K.sph(.24 * ek, ...ex(.62, .98, 0), '#837c72', 1, 1.05, 1, 10); for (const s2 of [-1, 1]) K.sph(.25 * ek, ...ex(.52, 1, s2 * .2), '#7a736a', .22, 1, 1.1, 8); for (let j = 0; j < 4; j++) K.cyl(.07 * ek * (1 - j * .15), .06 * ek * (1 - j * .15), .2 * ek, ...ex(.8 + j * .05, .82 - j * .2, 0), '#837c72', 6); for (const s2 of [-1, 1]) K.put(new T.ConeGeometry(.03 * ek, .26 * ek, 5).rotateZ(-2.2), '#f1ead8', ...ex(.84, .76, s2 * .1)); for (const a2 of [-.34, .34]) for (const b2 of [-.18, .18]) K.cyl(.1 * ek, .09 * ek, .52 * ek, ...ex(a2, 0, b2), '#7d766c', 7); K.cyl(.015, .01, .3 * ek, ...ex(-.6, .62, 0), '#6d665c', 4); }
    for (const [x, z] of [[-2.6, 3.4], [6.8, -.8], [2.8, -3.6]]) K.rock(x, .1, z, .7, '#8f8576', '#b7ab96', x); for (let i = 0; i < 70; i++) { const x = (r() - .5) * 18, z = (r() - .5) * 18; if (Math.hypot(x, z) < 9.4 && z < 3) K.cone(.12, .3 + r() * .3, x, 0, z, r() > .5 ? '#c9a95a' : '#b89a4c', 4); }
    return { bio: 'sav', top: 3, find: [6.1, -4.4, -.5] }; },
  za: (K, X) => { /* 테이블산: 아래는 덤불 덮인 비탈, 위는 세로 결이 선 사암 절벽, 꼭대기는 식탁처럼 평평. 왼쪽 악마봉·오른쪽 사자머리 */
    const tm = lathe([[7.4, 0], [6.85, .42], [6.2, .98], [5.7, 1.38], [5.42, 1.56], [5.3, 2.1], [5.24, 2.9], [5.18, 3.7], [5.1, 4.45], [4.95, 4.62], [4.6, 4.7], [2.5, 4.74], [0, 4.76]], 120);
    const rib = (x, y, z) => { const a = Math.atan2(z, x); return Math.sin(a * 30 + noise(a * 3, 2) * 4) * .17 + (noise(a * 11, y * .9) - .5) * .26 + (noise(a * 60, y * 2.2) - .5) * .08; };
    warp(tm, (x, y, z) => { if (y < 1.5 || y > 4.66) return [x, y, z]; const k = 1 + rib(x, y, z) / 5.2; return [x * k, y, z * k]; }); tm.scale(1.3, 1, .5);
    K.put(paint(tm, (x, y, z) => { const a = Math.atan2(z / .5, x / 1.3); if (y > 4.66) return noise(x * .8, z * 1.6) > .55 ? '#8f9a6a' : '#9aa478'; if (y > 1.5) { /* 버팀벽 등은 밝게, 골은 어둡게(아래쪽 골에는 덤불), 옆으로 사암 켜 */ const rv = rib(x / 1.3, y, z / .5), st = Math.floor(y * 2.6 + noise(a * 4, 1) * 1.2) % 3; if (rv < -.1 && y < 2.4) return '#6f8a55'; return rv > .14 ? '#b3aa98' : rv < -.12 ? '#6b665e' : st == 0 ? '#8d8a82' : noise(a * 34, y * .15) > .5 ? '#9c9384' : '#a29e94'; } return noise(x * 1.2, z * 2.4) > .5 ? '#6f8a55' : '#7e9a5e'; }), null, 0, 0, -6);
    const pk = (pts, x, z, sx, sz, rk) => { const g = lathe(pts, 48); warp(g, (a, b, c) => { const k = 1 + (noise(Math.atan2(c, a) * 4 + x, b * .7) - .5) * .16; return [a * k, b, c * k]; }); g.scale(sx, 1, sz); K.put(paint(g, (a, b, c) => b > rk ? (noise(a * 3, b * 2) > .5 ? '#8d8a82' : '#a29e94') : (noise(a * 1.5, c * 1.5) > .5 ? '#6f8a55' : '#7e9a5e')), null, x, 0, z); };
    pk([[2.4, 0], [2.0, 1.1], [1.45, 2.3], [.85, 3.5], [.35, 4.4], [0, 4.6]], -7.4, -4.8, .9, .7, 2.6); pk([[2.5, 0], [2.15, 1.0], [1.7, 2.0], [1.3, 2.7], [1.05, 3.2], [.7, 3.62], [0, 3.82]], 7.6, -4.4, .95, .75, 2.5);
    const cl = ['#f2a63a', '#e2543b', '#5aa9d6', '#f0d24a', '#7cc28a', '#f28aa8', '#ffffff']; let i = 0; for (const [x, z] of [[-5, -1.5], [-3.8, -1.2], [-2.6, -1.4], [3, -1.2], [4.2, -1.5], [5.4, -1.1], [-6.4, -2.2], [6.6, -2], [-1.2, -1.8], [1.6, -1.6]]) house(K, x, z, 1.05, 1, 1.1 + (i % 3) * .25, cl[i++ % cl.length], '#5d6670', 0, 1);
    K.box(20, .05, 3, 0, 0, 4.8, water); pier(K, 4.8, 3);
    /* 식탁보 구름: 꼭대기를 덮고 앞 가장자리로 흘러내린다 */ X.cloud = dyn(X, K2 => { const r = rng(5), ez = x => .5 * Math.sqrt(Math.max(0, 26 - (x / 1.3) ** 2)); for (let k = 0; k < 13; k++) { const x = -4.8 + k * .8; K2.sph(.8 + r() * .3, x, -.55 + r() * .12, ez(x) - 1.2 - r() * 1.4, '#ffffff', 1.3, .42, 1.1, 10); } for (let k = 0; k < 11; k++) { const x = -4.5 + k * .9 + (r() - .5) * .3; K2.sph(.45 + r() * .15, x, -1.0 - r() * .2, ez(x) + .05, '#f4f7fa', 1.35, .95, .5, 9); } }, 5.5, 7.6, -1.5); X.cloud.traverse(o => o.userData.noCast = 1); /* 구름 그림자가 절벽에 얼룩으로 앉지 않게 */
    return { bio: 'grass', top: 3.5 }; },
  us: (K, X) => { const cu = '#6fae9a', cu2 = '#5f9b88', cu3 = '#83bfab', z0 = -3.2, S = 1.22; K.put(paint(new T.CylinderGeometry(3.3, 3.5, .7, 11), '#c8bda8'), null, 0, .35, z0); K.box(2.3, 1.6, 2.3, 0, .7, z0, '#cbbfa6'); K.box(2.45, .25, 2.45, 0, 1.2, z0, '#bfb299'); K.box(2.6, .28, 2.6, 0, 2.27, z0, '#bfb299'); const y0 = 2.55;
    /* 긴 옷: 세로 주름이 지게 */ const robe = lathe([[.78, 0], [.74, .5], [.64, 1.5], [.55, 2.4], [.46, 3], [.33, 3.35], [0, 3.42]].map(([r, y]) => [r * S, y * S]), 30); warp(robe, (x, y, z) => { const a = Math.atan2(z, x), k = 1 + .075 * Math.sin(a * 11 + y * 1.2) * (1 - y / (3.9 * S)); return [x * k, y, z * k]; }); K.put(paint(robe, (x, y, z) => Math.sin(Math.atan2(z, x) * 11 + y * 1.2) > .3 ? cu3 : cu), null, 0, y0, z0);
    K.put(new T.BoxGeometry(1.05 * S, .15 * S, .2).rotateZ(.5), cu2, .04, y0 + 2.62 * S, z0 + .4 * S); const hy = y0 + 3.86 * S; K.cyl(.15 * S, .17 * S, .34 * S, 0, y0 + 3.3 * S, z0, cu, 10); K.sph(.35 * S, 0, hy, z0 + .03, cu, 1, 1.12, 1, 16); K.sph(.07 * S, 0, hy - .03, z0 + .4 * S, cu2, 1, 1.4, 1, 8);
    /* 왕관: 띠와 뾰족한 살 일곱 */ K.tor(.34 * S, .075 * S, 0, hy + .2 * S, z0 + .03, cu2, PI * 2, PI / 2); for (let i = 0; i < 7; i++) { const a = (i - 3) * .37; K.put(new T.ConeGeometry(.09 * S, .82 * S, 6).translate(0, .41 * S, 0).rotateX(PI / 2 - .42).rotateY(a), cu3, Math.sin(a) * .34 * S, hy + .24 * S, z0 + .03 + Math.cos(a) * .34 * S); }
    /* 오른손(보는 쪽 왼쪽)은 횃불을 높이, 왼손은 서판을 안고 */ K.put(new T.CylinderGeometry(.11 * S, .13 * S, 1.75 * S, 8).rotateZ(.2), cu, -.52 * S, y0 + 4.02 * S, z0); K.cyl(.13 * S, .16 * S, .4 * S, -.7 * S, y0 + 4.85 * S, z0, '#c9a24a', 10); K.put(new T.ConeGeometry(.22 * S, .6 * S, 10), '#f2b33d', -.7 * S, y0 + 5.55 * S, z0);
    K.put(new T.CylinderGeometry(.1 * S, .12 * S, .9 * S, 8).rotateZ(.95).rotateY(-.3), cu, .42 * S, y0 + 2.75 * S, z0 + .22 * S); K.put(new T.BoxGeometry(.52 * S, .82 * S, .13 * S).rotateZ(-.25).rotateY(-.3), cu2, .6 * S, y0 + 2.75 * S, z0 + .45 * S); for (const k of [.1, -.08]) K.put(new T.BoxGeometry(.3 * S, .045 * S, .02).rotateZ(-.25).rotateY(-.3), '#4d8676', .62 * S, y0 + (2.75 + k) * S, z0 + .53 * S);
    K.box(20, .05, 3.2, 0, 0, 5.6, water); pier(K, 5.6, 3.2); for (const [x, z] of [[-6.6, -1], [6.6, -1.4], [-5.6, -6.4], [5.8, -6.6]]) K.tree(x, z, 1, 'round', x);
    return { bio: 'grass', top: 5.8, lz: -.6, ux: 2.6 }; },
  ca: (K, X) => { const Hc = 2.6, zc = -1.2, Rn = 3.4, sh = new T.Shape(); sh.moveTo(-9.3, -zc); for (let x = -8.9; x < -Rn - .2; x += .4) sh.lineTo(x, -zc); sh.lineTo(-Rn, -zc); sh.absarc(0, -zc, Rn, PI, 0, true); for (let x = Rn + .4; x < 9.1; x += .4) sh.lineTo(x, -zc); sh.lineTo(9.3, -zc); sh.absarc(0, 0, 9.4, Math.asin(-zc / 9.4), PI - Math.asin(-zc / 9.4), false);
    /* 말굽 절벽: 옆면을 층층이 들쭉날쭉하게(위·아래 테두리는 그대로) */
    const g = new T.ExtrudeGeometry(sh, { depth: Hc, bevelEnabled: false, curveSegments: 64, steps: 6 }).rotateX(-PI / 2);
    warp(g, (x, y, z) => { if (y < .03 || y > Hc - .03) return [x, y, z]; const d = (noise(x * 1.1 + y * .7, z * 1.1 - y * .9) - .5) * .32 + Math.sin(y * 7.3) * .04, dx = x, dz = z - zc, r = Math.hypot(dx, dz); if (r < Rn + .3 && z < zc + .05) { const e = Math.abs(d) * .9 + .02; return [x + dx / r * e, y, z + dz / r * e]; } if (Math.abs(z - zc) < .05) return [x, y, z - d]; const R0 = Math.hypot(x, z); return [x * (1 + d / R0), y, z * (1 + d / R0)]; });
    K.put(paint(g, (x, y, z) => y > Hc - .05 ? '#7caa5c' : Math.hypot(x, z - zc) < Rn + .45 && z < zc + .1 ? (y > Hc * .55 ? '#6a6459' : '#5f5a52') : (Math.floor(y * 2.3 + noise(x * .5, z * .5)) % 2 ? '#8a8070' : '#9b9180')), null, 0, 0, 0);
    /* 위쪽 강·아래 물웅덩이 */ K.put(new T.RingGeometry(Rn, Rn + 2.4, 48, 1, 0, PI).rotateX(-PI / 2), '#5fa8b8', 0, Hc + .02, zc); K.box(5.4, .05, 4.6, 0, Hc, zc - 5.6, '#5fa8b8');
    K.box(10.6, .05, 4.4, 0, 0, zc + 2.3, water); K.put(new T.CircleGeometry(Rn, 40, 0, PI).rotateX(-PI / 2), water, 0, .05, zc);
    /* 물줄기: 가장자리에서 둥글게 넘어가 두껍게 쏟아지는 본 물줄기 + 앞에 드리운 물보라 한 겹, 발치에 물거품 띠와 물안개 */
    const F = fallMats(X.time), t0 = PI / 2 + .02, t1 = PI * 1.5 - .02;
    const ms = [new T.Mesh(sweep([[Rn + .6, Hc + .04, 0], [Rn + .22, Hc + .04, .04], [Rn + .03, Hc - .03, .08], [Rn - .09, Hc - .24, .14], [Rn - .19, Hc - .68, .26], [Rn - .3, Hc - 1.24, .45], [Rn - .42, Hc - 1.84, .66], [Rn - .55, .34, .88], [Rn - .63, .06, 1]], t0, t1, 72), F.a),
      new T.Mesh(sweep([[Rn - .3, Hc - .3, 0], [Rn - .45, Hc - .95, .3], [Rn - .62, Hc - 1.75, .62], [Rn - .8, .32, .9], [Rn - .88, .07, 1]], t0 + .03, t1 - .03, 64), F.b),
      new T.Mesh(sweep([[Rn - .5, .078, 0], [Rn - 1.1, .078, .4], [Rn - 2.1, .078, 1]], t0 - .05, t1 + .05, 48), F.foam),
      new T.Mesh(sweep([[Rn - .7, .05, 0], [Rn - 1.0, .7, .45], [Rn - 1.25, 1.6, 1]], t0 - .05, t1 + .05, 48), F.mist)];
    ms.forEach((m, i) => { m.position.set(0, 0, zc); m.renderOrder = [0, 3, 4, 5][i]; X.dyn.push(m); }); X.mist = V(0, .3, zc - 1.8);
    /* 절벽 발치 너럭바위, 말굽 양 끝 물속 바위 */ const rr = rng(31); for (let i = 0; i < 16; i++) { const a = i % 2 ? 1 : -1; K.rock(a * (3.9 + rr() * 4.6), .05, zc + .3 + rr() * .5, .3 + rr() * .35, '#7d7468', '#9b9180', i + 3, .6); }
    for (const a of [-1, 1]) for (let i = 0; i < 3; i++) K.rock(a * (Rn - .35 - i * .32), .02, zc + .45 + i * .22, .32 - i * .06, '#6a6459', '#8a8070', i + 9, .55);
    /* 유람선(메이드 오브 더 미스트): 뾰족한 이물·납작한 고물, 아래층 선실 창 띠, 위 갑판 난간, 파란 비옷 손님 */
    const b = dyn(X, K2 => { const hs = new T.Shape(); hs.moveTo(-.55, 1.25); hs.lineTo(.55, 1.25); hs.lineTo(.62, -.35); hs.quadraticCurveTo(.52, -1.1, 0, -1.6); hs.quadraticCurveTo(-.52, -1.1, -.62, -.35); hs.closePath();
      const hull = new T.ExtrudeGeometry(hs, { depth: .52, bevelEnabled: false, curveSegments: 10, steps: 3 }).rotateX(-PI / 2); warp(hull, (x, y, z) => [x * (.62 + .38 * Math.min(1, y / .3)), y, z]);
      K2.put(paint(hull, (x, y) => y > .5 ? '#d9d2c4' : y > .33 ? '#f3ede0' : '#2f6aa8'), null, 0, -.12, 0);
      K2.box(1.0, .5, 1.7, 0, .4, -.2, '#f3ede0'); K2.box(1.02, .16, 1.5, 0, .58, -.2, '#4a6478'); K2.box(1.12, .05, 2.0, 0, .9, -.15, '#2f6aa8');
      for (const a of [-1, 1]) K2.box(.03, .2, 1.9, a * .55, .95, -.15, '#f3ede0'); K2.box(1.1, .2, .03, 0, .95, -1.13, '#f3ede0'); K2.box(1.1, .2, .03, 0, .95, .82, '#f3ede0');
      K2.box(.6, .32, .45, 0, .95, -.75, '#f3ede0'); K2.box(.62, .1, .47, 0, 1.1, -.75, '#4a6478'); K2.box(.7, .04, .55, 0, 1.27, -.75, '#2f6aa8'); K2.cyl(.02, .02, .5, 0, 1.31, -.75, '#f3ede0', 6); K2.box(.02, .14, .22, 0, 1.64, -.64, '#d83a2e');
      for (let i = 0; i < 8; i++) { const x = (i % 2 - .5) * .62, z = .55 - (i >> 1) * .32; K2.cone(.11, .3, x, .95, z, '#3f86c8', 8); K2.sph(.065, x, 1.3, z, '#e9b48e', 1, 1, 1, 8); } }, 1.5, 0, zc + 1.4); b.rotation.y = .5; X.bob = b;
    { const TK = kit(); for (const [x, z] of [[-7.4, -3], [-5.4, -5.8], [6.8, -3.6], [5, -6.6], [-2.2, -7.6]]) TK.tree(x, z, 1.1, 'cone', x); K.put(TK.geo(), null, 0, Hc, 0); } K.tree(7.8, -.2, 1.1, 'cone', 3); K.tree(-8.4, .4, 1, 'cone', 4); K.put(paint(new T.SphereGeometry(.9, 12, 8, 0, PI * 2, 0, PI / 2).scale(1.3, .8, 1), '#7a5636'), null, -7.1, 0, 2.6); for (let i = 0; i < 6; i++) K.put(new T.CylinderGeometry(.06, .06, 1.6, 5).rotateZ(PI / 2).rotateY(i), '#6b4a2e', -7.1 + Math.cos(i) * .3, .5, 2.6);
    return { bio: 'grass', top: 2.4, find: [-6, 3.9, -.8], lz: .6, ux: 3.8 }; },
  mx: (K, X) => { const z0 = -3.8; for (let i = 0; i < 9; i++) { const s = 7.4 - i * .64; K.box(s, .55, s, 0, i * .55, z0, i % 2 ? '#d8c7a3' : '#cbb791'); }
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; for (let j = 0; j < 18; j++) { const d = 3.95 - j * .178, h = (j + 1) * .275; K.put(new T.BoxGeometry(1.4, h, .2).translate(0, h / 2, d), j % 2 ? '#e2d3b3' : '#d6c6a4', 0, 0, 0, a); K.gs[K.gs.length - 1].translate(0, 0, z0); } }
    K.box(2.5, 1.35, 2.5, 0, 4.95, z0, '#d8c7a3'); K.box(.7, .9, .1, 0, 4.95, z0 + 1.26, '#4a4038'); K.box(2.7, .3, 2.7, 0, 6.3, z0, '#c9b58f'); for (const s of [-1, 1]) K.box(.3, .3, .5, s * .9, 0, z0 + 4.05, '#9fb36a');
    for (const [x, z, s] of [[-7.4, -1, 1.2], [7.4, -1.5, 1.3], [-6.6, -7, 1.2], [6.8, -7, 1.1], [-8, 2.5, 1], [8, 2.2, 1], [-4.6, 3.6, .8]]) K.tree(x, z, s, 'round', x * 5);
    return { bio: 'grass', top: 3.5 }; },
  br: (K, X) => { const z0 = -4.2, pr = [[5.6, 0], [4.8, 1.1], [3.4, 2.9], [2.1, 4.5], [1.2, 5.45], [.8, 5.85], [0, 5.95]];
    K.put(paint(lathe(pr, 48), (x, y, z) => y > 4.6 + nz(x, 0, z, 2) * .6 ? '#8c8478' : '#4f9a4a'), null, 0, 0, z0);
    const s = '#ebe6dc'; K.box(.7, .5, .7, 0, 5.9, z0, '#d8d2c6'); K.lathe([[.42, 0], [.4, .8], [.34, 1.5], [.27, 1.92], [0, 2.0]], 0, 6.4, z0, s, 14); K.box(2.5, .22, .24, 0, 8.08, z0, s); K.sph(.17, 0, 8.55, z0, s);
    K.put(paint(lathe([[2.3, 0], [2.1, 1.4], [1.6, 2.9], [.9, 3.8], [0, 4.05]], 24), (x, y) => y > 1 ? '#8b7d6a' : '#4f9a4a'), null, 6.6, 0, -6.2); K.box(20, .05, 3.4, 0, 0, 5.3, water); pier(K, 5.3, 3.4);
    /* 숲: 산비탈은 숲 결(canopy) 위에 문명진화 참나무(nature.js TREES)를 작게, 섬 위 둥근 나무도 같은 참나무 */
    const yAt = r => { for (let i = 0; i < pr.length - 1; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1]; if (r <= r0 && r >= r1) return y0 + (y1 - y0) * (r0 - r) / (r0 - r1); } return 0; }, rr = rng(21), L = [];
    for (let i = 0; i < 56; i++) { const a = (rr() - .5) * PI * 1.6, r = 2.25 + rr() * 3.2; L.push([Math.sin(a) * r, yAt(r) - .06, z0 + Math.cos(a) * r, .11 + rr() * .07, rr() > .5 ? 1 : 0, rr() * 7]); }
    const isl = [[-6.4, -.6, 1.2], [-4.4, 1.6, 1], [-7.6, -4.4, 1.1]];
    if (!realTrees(K, X, L.concat(isl.map(([x, z, q], i) => [x, 0, z, .36 * q, i % 2, x])))) { for (const [x, y, z, q] of L.slice(0, 34)) { K.cyl(.04, .03, .4, x, y, z, '#6b4c34', 5); K.sph(2.2 * q, x, y + .5, z, '#3f8a3e', 1, .8, 1, 7); } for (const [x, z, q] of isl) K.tree(x, z, q, 'round', x * 3); }
    for (const [x, z, q] of [[6.8, 0, 1.1], [4, 1.8, .9], [3.2, -1, .9]]) K.tree(x, z, q, 'palm', x * 3);
    return { bio: 'grass', top: 4, find: [-6.4, -.6, .9] }; },
  pe: (K, X) => { for (let i = 0; i < 6; i++) { const w = 15 - i * 1.7, d = 8.6 - i * 1.15, z = -3.4 - i * .25; K.box(w, .55, d, 0, i * .55, z, i % 2 ? '#80ad5c' : '#76a454'); K.box(w, .5, .12, 0, i * .55 + .02, z + d / 2, '#8f8b80'); }
    for (const [x, z, y] of [[-2.4, -4.2, 3.3], [-.4, -4.6, 3.3], [1.8, -4.3, 3.3], [-3.6, -2.4, 2.2], [3.4, -2.3, 2.2], [0, -2, 2.2]]) { K.box(1.2, .9, 1, x, y, z, '#9c978b'); K.put(new T.CylinderGeometry(.02, .95, .7, 4).rotateY(PI / 4).scale(1, 1, .85), '#b99350', x, y + 1.25, z); }
    K.put(paint(lathe([[3.4, 0], [2.8, 2], [1.8, 4.4], [.9, 6.4], [.35, 7.4], [0, 7.6]], 18), (x, y, z) => y > 6.4 ? '#8c8478' : '#4f8f46'), null, 3.2, 0, -8.2); hill(K, -6, -8.4, 3.4, 4.6, '#5f9a50');
    return { bio: 'grass', top: 3.2, find: [-4.6, 1.6, .5] }; },
  cl: (K, X) => { const z = -3.6; /* 아후(제단): 맞춰 쌓은 돌, 앞에 둥근 몽돌 */ K.box(12.2, .6, 2.4, 0, 0, z, '#8f887b'); K.box(12.6, .12, 2.7, 0, .6, z, '#9a9285');
    { const r = rng(17); for (let i = 0; i < 26; i++) K.rock(-5.8 + i * .46 + (r() - .5) * .2, .02, z + 1.55 + r() * .6, .14 + r() * .1, '#7d776c', '#a49d90', i + 40, .5); }
    /* 모아이: 둥글게 깎은 덩이. 무거운 눈썹 아래 깊은 눈두덩, 긴 코, 다문 얇은 입술, 내민 턱, 긴 귀, 배 위로 모은 긴 손가락. 일부는 붉은 푸카오 */
    const mo = (x, s, hat) => { const M = kit(), c = '#978b7d', c2 = '#887d70', dk = '#5a5148', ln = '#4e463e';
      M.put(rbox(.98, 1.05, .64, 3).translate(0, .525, 0).scale(s, s, s), c2); const hb = 1.02 * s;
      const hd = rbox(.84, 1.6, .74, 3, 6, 6); warp(hd, (a, b, q) => [a * (1 - .06 * (b + .8)), b, q - (q > 0 ? .05 * Math.max(0, b - .3) : 0)]); M.put(hd.translate(0, .8, .03).scale(s, s, s), c, 0, hb - .02 * s, 0);
      M.put(rbox(.9, .17, .26, 3).scale(s, s, s), c2, 0, hb + 1.16 * s, .33 * s); for (const a of [-1, 1]) M.put(rbox(.26, .17, .06, 3).scale(s, s, s), dk, a * .2 * s, hb + 1.0 * s, .38 * s);
      M.put(new T.CylinderGeometry(.06 * s, .16 * s, .7 * s, 4).rotateY(PI / 4).scale(1.05, 1, 1), c, 0, hb + .74 * s, .43 * s); for (const a of [-1, 1]) M.sph(.06 * s, a * .09 * s, hb + .42 * s, .47 * s, c, 1.2, .8, 1, 8);
      M.put(rbox(.4, .09, .12, 3).scale(s, s, s), c, 0, hb + .3 * s, .4 * s); M.box(.42 * s, .03 * s, .04, 0, hb + .245 * s, .44 * s, ln); M.put(rbox(.48, .22, .2, 3).scale(s, s, s), c2, 0, hb + .1 * s, .37 * s);
      for (const a of [-1, 1]) { M.put(rbox(.1, .86, .2, 3).scale(s, s, s), c2, a * .45 * s, hb + .85 * s, .06 * s); M.put(new T.BoxGeometry(.07 * s, .75 * s, .07 * s).rotateZ(a * .12), c2, a * .47 * s, .55 * s, .1 * s); for (let f = 0; f < 4; f++) M.box(.3 * s, .028 * s, .03 * s, a * .22 * s, (.2 + f * .045) * s, .33 * s, c2); }
      if (hat) M.cyl(.37 * s, .33 * s, .42 * s, 0, hb + 1.6 * s, .03 * s, '#a9513a', 14); const g = M.geo(); g.rotateY(Math.atan2(-x, 3 - z) * .8); K.put(g, null, x, .72, z); };
    [[-4.6, 1.3, 0], [-2.3, 1.42, 1], [0, 1.5, 0], [2.3, 1.42, 1], [4.6, 1.3, 0]].forEach(([x, s, h]) => mo(x, s, h)); K.box(20, .05, 4.4, 0, 0, -8.2, water); hill(K, -6.8, -1.6, 2.6, 1.1, '#86b25e'); hill(K, 7.1, -1.2, 2.4, .9, '#86b25e'); K.tree(6.4, 2.2, 1, 'palm', 2);
    return { bio: 'grass', top: 3.2, lz: -1.2, ux: 3.6 }; },
  au: (K, X) => { const z0 = -3.6; /* 붉은 화강암 받침과 넓은 계단 */ K.box(9.6, 1.1, 5.4, 0, 0, z0, '#d9c6a2'); K.box(9.8, .08, 5.6, 0, 1.06, z0, '#cdb894'); stairs(K, 0, 0, z0 + 2.7, 4.2, 1.06, 6, .16, '#d9c6a2');
    /* 껍질: 큰 홀 둘(콘서트홀·오페라극장)과 작은 식당, 앞은 뾰족한 아치에 청동빛 유리, 뒤로 갈수록 작아지며 겹친다 */
    const sh = (x, z, w, h, d, ry = 0) => K.put(shellGeo(w, h, d), null, x, 1.1, z, ry);
    const R = PI / 2; for (const [z, k, dx] of [[z0 + 1.15, 1, 0], [z0 - 1.25, .88, .4]]) { sh(2.3 + dx, z, 2.3 * k, 3.2 * k, 2.5 * k, R); sh(.2 + dx, z, 2.0 * k, 2.6 * k, 2.1 * k, R); sh(-1.6 + dx, z, 1.65 * k, 2.0 * k, 1.7 * k, R); sh(-4.0 + dx * .5, z, 1.5 * k, 1.6 * k, 1.4 * k, -R); }
    sh(4.2, z0 + 2.2, 1.0, 1.15, .9, R); sh(3.4, z0 + 2.2, .8, .85, .7, R);
    K.box(20, .05, 2.8, 0, 0, 1.6, water); K.box(20, .05, 3, 0, 0, -8.2, water); const ax = -5.6; K.tor(4.2, .16, 0, 0, 0, '#8e9aa4', PI); K.gs[K.gs.length - 1].translate(ax + 4.2, .2, -8.6); K.box(10, .25, .8, ax + 4.2, 2.4, -8.6, '#8e9aa4');
    for (const [x, z] of [[6.8, 3.2], [-7.4, 3], [7.8, -1.4]]) K.tree(x, z, 1, 'round', x);
    return { bio: 'grass', top: 3, find: [-6.8, 3.6, .8] }; },
  aq: (K, X) => { for (const [x, z, r, h] of [[-6, -6.4, 3.6, 3.4], [1.4, -8.2, 4, 4.4], [6.6, -5.6, 3, 2.6]]) K.put(paint(lathe([[r, 0], [r * .85, h * .35], [r * .6, h * .7], [r * .25, h * .95], [0, h]], 12), (x, y, zz) => y > h * .45 + nz(x, 0, zz, 1.5) * h * .3 ? '#f6f8fb' : '#5c5a58'), null, x, 0, z);
    const st = (x, z, w, d, h, c, ry = 0) => { for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(.12, .6, .12, x + a * (w / 2 - .2), 0, z + b * (d / 2 - .2), '#7d848a'); K.box(w, h, d, x, .6, z, c, ry); K.box(w + .1, .1, d + .1, x, .6 + h, z, '#e9edf0', ry); };
    st(-2.4, -2.6, 4.2, 2, 1.5, '#e9573a'); st(2.6, -3.6, 3.4, 1.8, 1.4, '#2f6aa8'); st(-.2, -5.4, 2.6, 1.6, 1.3, '#f0c35a'); for (let i = 0; i < 6; i++) K.box(.5, .4, .04, -4 + i * .7, 1.05, -1.58, '#cfe7f2');
    K.cyl(.05, .05, 4.6, 4.6, 0, -1.2, '#c7ccd1', 6); K.cyl(.12, .12, 6.4, 6.6, 0, -2.4, '#e9edf0', 8); for (let k = 0; k < 3; k++) K.put(new T.BoxGeometry(.12, 1.6, .05).translate(0, .8, 0).rotateZ(k * PI * 2 / 3), '#ffffff', 6.6, 6.4, -2.25);
    for (const [x, z] of [[-6.2, -1.2], [-5.2, -.8]]) K.cyl(.55, .55, .9, x, 0, z, '#dfe4e8', 14); X.flag = V(0, 0, -.2);
    for (const [x, z, s] of [[-8.6, 3.2, 1], [7.8, 3.8, 1.3], [8.6, -.6, .9]]) K.rock(x, .1, z, s, '#55585c', '#7d8186', x);
    return { bio: 'snow', top: 2.5, find: [7.2, 4.6, -.6] }; }
};
/* 재질 표: 색 → 돌·벽돌·기와·금… (없는 색은 초록=잎, 짙은 갈색=나무, 나머지=얼룩 조금) */
const WA = { water: ['#5fb4dc', '#6fc2e2'] };
export const MAT = {
  kr: { stone: ['#d7cfbd', '#c9c0ab', '#d6ccb5'], marble: ['#ece6d8', '#d9d1bf'], gold: ['#c9a24a'], patina: ['#4b4036'], wood: ['#8a3f2c'], plaster: ['#d4b07a', '#ebe5da'], lattice: ['#c99a5e'], lacquer: ['#a8432f'], dancheong: ['#3d8b77'], tile: ['#5d6670'] },
  jp: { snow: ['#fbfdff', '#c9d4e2'], rock: ['#7d95b4', '#6c88a6'], canopy: ['#4c7a4a'], stone: ['#cfc8ba'], plaster: ['#e9dfcc'], lacquer: ['#c94a2f', '#d0452c'], tile: ['#40454c'], gold: ['#c9a24a'] },
  cn: { brick: ['#bba889', '#c7b597'], tile: ['#7d6a52'] },
  in: { marble: ['#f5f2ea', '#e7e1d4', '#ddd6c7', '#d5cebf'], stone: ['#c9a98a', '#e9e2d4'], gold: ['#d6b257'], ...WA },
  th: { stone: ['#ebe6da', '#e1dbcd'], ceramic: ['#e0d3ba', '#f4efe5'], gold: ['#c9a24a'], ...WA },
  vn: { rock: ['#9a958a', '#b3ad9f'], wood: ['#8a5a34', '#a46a3c', '#7b4b2a', '#5a3a22'], cloth: ['#e07a3a', '#9a4a22'], ...WA },
  ae: { glass: ['#a9bfcf', '#c9d6de', '#cfd9df'], metal: ['#d6e2ea', '#c3ced6'], plaster: ['#e9e1d2', '#d9cfbd', '#efe7d6'], ...WA },
  tr: { rock: ['#e2c49a', '#d6b283', '#8a6c56'] },
  fr: { iron: ['#8a6a4a', '#9c7a55', '#c9b28a'], sand: ['#e8dcc0'], lawn: ['#86bd62'], plaster: ['#efe6d4', '#f1e8d6'], tile: ['#5b6774'] },
  gb: { stone: ['#d6c194', '#c7ae7f'], gold: ['#c9a24a'], tile: ['#3e4b5c'], glass: ['#5d6878', '#3e4a56'], metal: ['#d1392b'], ...WA },
  it: { stone: ['#d9c49e', '#c8b088', '#cbb790', '#e5d2a6'] },
  de: { stone: ['#dccca6', '#c9b78e', '#d9d2c2'], patina: ['#4e8e7a'], plaster: ['#efe7d8', '#e8dccb'], tile: ['#4d5762'] },
  gr: { fluted: ['#efe9dc'], marble: ['#e2dacb', '#e7e0d1', '#e5ddce', '#e9e1d0'], rock: ['#d8ccb2', '#b3a283', '#c2b292'] },
  ru: { brick: ['#b5452f', '#c9573f', '#d8644a'], plaster: ['#f3ede0', '#c84a35'], tile: ['#e8d9b8', '#d3613f', '#4e8a5e'], gold: ['#d9b04a', '#f0cf6a'], glazed: ['#2f8f6a', '#d9443a', '#f0c35a', '#2f6aa8', '#e0a23a', '#c9433a', '#3f9a6a', '#e07a3a', '#3f7fb8'], stone: ['#c9bfae'] },
  nl: { brick: ['#8f4d38'], wood: ['#5d4b3b', '#f2ebdb'], thatch: ['#4a3a2c'], cloth: ['#d8cdb6'], sand: ['#7a6a4a'], ...WA },
  eg: { stone: ['#e3c58f', '#d4b37a'], rock: ['#d2ae72', '#d8b67c', '#c9a467', '#b38f58'], sand: ['#e8cc95'] },
  ke: { rock: ['#8f8576', '#b7ab96'], thatch: ['#c9a95a', '#b89a4c'] },
  za: { rock: ['#8d8a82', '#a29e94', '#7d7a73', '#b3aa98', '#6b665e', '#9c9384'], leaf: ['#6f8a55', '#7e9a5e', '#8f9a6a', '#9aa478'], plaster: ['#f2a63a', '#e2543b', '#5aa9d6', '#f0d24a', '#7cc28a', '#f28aa8'], ...WA },
  us: { patina: ['#6fae9a', '#5f9b88', '#83bfab', '#4d8676'], stone: ['#c8bda8', '#cbbfa6', '#bfb299'], gold: ['#c9a24a'], ...WA },
  ca: { rock: ['#5f5a52', '#6a6459', '#8a8070', '#9b9180', '#7d7468'], glass: ['#4a6478'], metal: ['#2f6aa8', '#f3ede0'], cloth: ['#3f86c8'], wood: ['#7a5636', '#6b4a2e'], water: ['#5fa8b8', '#5fb4dc'] },
  mx: { stone: ['#d8c7a3', '#cbb791', '#e2d3b3', '#d6c6a4', '#c9b58f'] },
  br: { rock: ['#8c8478', '#8b7d6a'], canopy: ['#4f9a4a'], marble: ['#ebe6dc', '#d8d2c6'], ...WA },
  pe: { stone: ['#8f8b80', '#9c978b'], thatch: ['#b99350'], rock: ['#8c8478'] },
  cl: { stone: ['#8f887b', '#9a9285'], rock: ['#978b7d', '#887d70', '#a9513a'], ...WA },
  au: { stone: ['#d9c6a2', '#cdb894'], glass: ['#3a3430'], ceramic: ['#f9f7f1', '#e8e2d4'], iron: ['#8e9aa4'], ...WA },
  aq: { snow: ['#f6f8fb', '#e9edf0'], rock: ['#5c5a58', '#55585c', '#7d8186'], metal: ['#7d848a', '#e9573a', '#2f6aa8', '#f0c35a', '#c7ccd1', '#ffffff', '#dfe4e8'], glass: ['#cfe7f2'] }
};
