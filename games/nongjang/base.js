// 바탕: 집짓기의 하늘·해(서울의 실제 해 높이)·소리를 빌려 쓰고, 농장 소리와 모양 도구를 더한다
export * from '../jip/base.js';
import { T, V, C, PI, R, merge, paint, snd } from '../jip/base.js';
import { snd as core } from '../munmyeong/core.js';
import { toy } from '../munmyeong/doll.js';
export { toy, fur, skinM, person } from '../munmyeong/doll.js';
export const bg = (rain, wind) => { if (!snd.mute) core.bg(rain, wind, 0); else core.bg(0, 0, 0); };
const { nz, tone } = snd;
export const sfx = {
  cluck: () => { for (let i = 0; i < 3; i++) tone(680 + R() * 220, .07, .06, 'square', 520, i * .09); }, moo: () => { tone(150, .2, .9, 'sawtooth', 110); tone(300, .05, .8, 'sine', 210); },
  oink: () => { nz(520, 4, .3, .1); tone(270, .1, .12, 'square', 210); nz(480, 4, .22, .09, 'bandpass', .17); }, baa: () => { for (let i = 0; i < 5; i++) tone(410 + (i % 2) * 30, .06, .1, 'sawtooth', 395, i * .08); },
  neigh: () => { for (let i = 0; i < 7; i++) tone(820 - i * 70 + (i % 2) * 60, .05, .09, 'sawtooth', 760 - i * 70, i * .07); nz(900, 2, .25, .05, 'bandpass', .5); },
  buzz: () => tone(205 + R() * 40, .025, .45, 'sawtooth', 235), coin: () => { tone(1320, .09, .08, 'square'); tone(1760, .09, .3, 'square', 1760, .07); },
  water: () => nz(2600 + R() * 600, .5, .09, .28), pluck: () => { tone(380, .16, .08, 'sine', 760); nz(2200, 1, .07, .05); }, swish: () => nz(1500, .6, .14, .13),
  dig: snd.dig, pop: snd.pop, tick: snd.tick, done: snd.done, great: snd.great, bad: snd.bad, put: snd.put, wood: snd.wood, brush: snd.brush, pour: snd.pour, tink: snd.tink,
  squirt: () => { nz(3400, 1.2, .16, .12); tone(900, .03, .1, 'sine', 600); }, crunch: () => { nz(2800, 2, .3, .04); nz(1200, 1, .2, .05, 'bandpass', .03); }, bubble: () => tone(300 + R() * 400, .05, .06, 'sine', 900),
};
/* ---------- 모양 도구: 모든 모양은 색칠한 조각을 합쳐 한 덩어리로 ---------- */
export const M0 = toy('#fff', { vertexColors: true });
export const paintN = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), q = C(); for (let i = 0; i < p.count; i++) { q.set(f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i))); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
export const rbox = (w, h, d, r = .05, s = 2) => { const g = new T.BoxGeometry(w, h, d, s * 2 + 1, s * 2 + 1, s * 2 + 1), p = g.attributes.position, n = g.attributes.normal, hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r, v = V(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ix = Math.max(-hw, Math.min(hw, x)), iy = Math.max(-hh, Math.min(hh, y)), iz = Math.max(-hd, Math.min(hd, z)); v.set(x - ix, y - iy, z - iz); const l = v.length(); if (l > 1e-6) { v.multiplyScalar(1 / l); p.setXYZ(i, ix + v.x * r, iy + v.y * r, iz + v.z * r); n.setXYZ(i, v.x, v.y, v.z); } } return g; };
export const box = (w, h, d, c, x = 0, y = 0, z = 0, r = 0, ry = 0) => { const g = r ? rbox(w, h, d, r) : new T.BoxGeometry(w, h, d); paint(g, c); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
export const cyl = (rt, rb, h, c, x = 0, y = 0, z = 0, n = 14) => paint(new T.CylinderGeometry(rt, rb, h, n), c).translate(x, y, z);
export const ball = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, n = 16) => paint(new T.SphereGeometry(r, n, Math.max(6, Math.round(n * .7))).scale(sx, sy, sz), c).translate(x, y, z);
export const cone = (r, h, c, x = 0, y = 0, z = 0, n = 12) => paint(new T.ConeGeometry(r, h, n), c).translate(x, y, z);
/* 맞배지붕: 세모 기둥을 길게. 아랫면은 어둡게 */
export const gable = (w, d, h, c, c2, t = .12) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(w / 2 - t * 1.6, 0); s.lineTo(0, h - t * 1.6); s.lineTo(-w / 2 + t * 1.6, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); return paintN(g, (x, y, z, nx, ny) => ny < -.2 ? c2 : ny > .2 ? c : c2); };
export const tri = (w, h, d, c) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); return paint(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), c); };
export const mesh = (gs, m = M0, p) => { const o = new T.Mesh(merge(gs), m); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
export const shade = (c, k) => '#' + C(c).multiplyScalar(k).getHexString();
