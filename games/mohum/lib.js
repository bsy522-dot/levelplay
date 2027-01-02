// 도형 맞추기 조각: 한 변이 1. 꼭짓점은 화면처럼 아래가 +y, 시계 방향. 쓸 때는 무게중심이 0,0 이 되게 옮겨 쓴다
import { area } from './logic.js';
const H = Math.sqrt(3) / 2, D = Math.PI / 180, ring = (n, r, a = 0) => Array.from({ length: n }, (_, i) => [Math.cos((a + 360 * i / n) * D) * r, Math.sin((a + 360 * i / n) * D) * r]);
const star = () => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .46 : 1; return [Math.cos((-90 + 36 * i) * D) * r, Math.sin((-90 + 36 * i) * D) * r]; }), heart = () => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return [16 * Math.sin(t) ** 3 / 17, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]; });
/* 네모 칸 조각: 칸 글자 → 테두리 */
const poly = s => { const R = s.split('/'), on = (x, y) => R[y] && R[y][x] === '#', E = new Map(); R.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') return; if (!on(x, y - 1)) E.set(x + ',' + y, [x + 1, y]); if (!on(x + 1, y)) E.set((x + 1) + ',' + y, [x + 1, y + 1]); if (!on(x, y + 1)) E.set((x + 1) + ',' + (y + 1), [x, y + 1]); if (!on(x - 1, y)) E.set(x + ',' + (y + 1), [x, y]); })); const k0 = E.keys().next().value, P = []; let k = k0; do { const p = k.split(',').map(Number); P.push(p); k = E.get(k).join(); } while (k !== k0); return P.filter((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return !(a[0] === p[0] && p[0] === b[0] || a[1] === p[1] && p[1] === b[1]); }); };
export const CELL = { I3: '###', V3: '##/#.', O4: '##/##', L4: '#./#./##', T4: '###/.#.', S4: '.##/##.', I4: '####', P5: '##/##/#.', L5: '#./#./#./##', T5: '###/.#./.#.', V5: '#../#../###', U5: '#.#/###', W5: '#../##./.##', N5: '.#/.#/##/#.', Y5: '.#/##/.#/.#', Z5: '##./.#./.##', X5: '.#./###/.#.', F5: '.##/##./.#.', I5: '#####' };
const RAW = {
  tri: [[0, 0], [1, 0], [.5, H]], rh: [[0, 0], [1, 0], [1.5, H], [.5, H]], tz: [[0, 0], [1, 0], [1.5, H], [-.5, H]], hx: ring(6, 1), sq: [[0, 0], [1, 0], [1, 1], [0, 1]], th: [[0, 0], [1, 0], [1 + H, .5], [H, .5]], oc: ring(8, .5 / Math.sin(22.5 * D), 22.5),
  c1: ring(40, .5), c2: ring(48, .8), c3: ring(56, 1.1), hc: [[-1, 0], ...Array.from({ length: 21 }, (_, i) => [-Math.cos(i * 9 * D), -Math.sin(i * 9 * D)]).slice(1)], bar: [[0, 0], [2, 0], [2, 1], [0, 1]], st: star(), ht: heart(), bs: [[0, 0], [1.6, 0], [1.6, 1.6], [0, 1.6]], bt: [[0, 1.6], [.95, 0], [1.9, 1.6]], el: ring(48, 1).map(([x, y]) => [x, y * .6]),
  TL: [[0, 0], [2, 0], [0, 2]], TM: [[0, 0], [2, 0], [1, 1]], TS: [[0, 0], [1, 0], [0, 1]], Q: [[0, 0], [1, 0], [1, 1], [0, 1]], PG: [[0, 0], [1, 0], [2, 1], [1, 1]],
};
for (const k in CELL) RAW[k] = poly(CELL[k]);
const cen = P => { let a = 0, x = 0, y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / 3 / a, y / 3 / a]; };
export const BASE = {}, AREA = {}; for (const k in RAW) { let P = RAW[k]; if (area(P) < 0) P = [...P].reverse(); const [x, y] = cen(P); BASE[k] = P.map(p => [p[0] - x, p[1] - y]); AREA[k] = Math.abs(area(P)); }
/* 조각 하나의 꼭짓점: t 종류, r 15도씩 몇 번(시계 방향), f 뒤집기, x y 가운데 */
export const shape = (t, r = 0, f = 0, x = 0, y = 0) => { const a = r * 15 * D, c = Math.cos(a), s = Math.sin(a), P = BASE[t].map(([u, v]) => { if (f) u = -u; return [x + u * c - v * s, y + u * s + v * c]; }); return f ? P.reverse() : P; };
const key = P => P.map(([a, b]) => Math.round(a * 200) + ',' + Math.round(b * 200)).sort().join(' '), KC = {}; const k0 = (t, r, f) => KC[t + r + '/' + f] ||= key(shape(t, r, f));
/* 같은 모양으로 보이나 */ export const like = (t, r, f, r2, f2) => k0(t, ((r % 24) + 24) % 24, f) === k0(t, ((r2 % 24) + 24) % 24, f2);
/* 이름표: 같은 모양이면 같은 수 */ export const norm = (t, r, f = 0) => { for (let g = 0; g <= f; g++) for (let q = 0; q < 24; q++) if (like(t, r, f, q, g)) return [q, g]; return [r, f]; };
