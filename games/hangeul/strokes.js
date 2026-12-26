// 획: 낱자마다 쓰는 차례와 방향(0~1 네모 안, 아래가 +y), 글자 모아쓰기 자리, 손글씨 판정
import { split, VCLASS, VPART, JPART, DOUBLE } from './han.js';
const circ = (cx, cy, rx, ry, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 - Math.PI * 2 * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); // 위에서 시작해 시계 반대 방향
const D = {
  ㄱ: [[[20, 24], [78, 24], [77, 54], [70, 82]]],
  ㄴ: [[[26, 18], [26, 78], [82, 78]]],
  ㄷ: [[[24, 22], [78, 22]], [[24, 22], [24, 78], [80, 78]]],
  ㄹ: [[[22, 18], [76, 18], [76, 48]], [[24, 48], [76, 48]], [[24, 48], [24, 82], [80, 82]]],
  ㅁ: [[[24, 22], [24, 78]], [[24, 22], [76, 22], [76, 78]], [[24, 78], [76, 78]]],
  ㅂ: [[[26, 16], [26, 82]], [[74, 16], [74, 82]], [[26, 48], [74, 48]], [[26, 82], [74, 82]]],
  ㅅ: [[[52, 14], [46, 42], [34, 64], [16, 84]], [[45, 46], [60, 64], [84, 84]]],
  ㅇ: [circ(50, 50, 31, 32)],
  ㅈ: [[[20, 20], [78, 20], [52, 46], [18, 84]], [[50, 50], [64, 66], [84, 84]]],
  ㅊ: [[[50, 6], [50, 20]], [[20, 28], [78, 28], [52, 52], [18, 86]], [[50, 55], [64, 70], [84, 86]]],
  ㅋ: [[[20, 22], [78, 22], [77, 54], [70, 82]], [[22, 52], [76, 52]]],
  ㅌ: [[[24, 20], [78, 20]], [[24, 50], [76, 50]], [[24, 20], [24, 80], [80, 80]]],
  ㅍ: [[[16, 22], [84, 22]], [[36, 22], [38, 78]], [[64, 22], [62, 78]], [[12, 78], [88, 78]]],
  ㅎ: [[[50, 6], [50, 18]], [[20, 28], [80, 28]], circ(50, 62, 22, 23)],
  ㅏ: [[[40, 8], [40, 92]], [[40, 48], [72, 48]]], ㅑ: [[[40, 8], [40, 92]], [[40, 36], [72, 36]], [[40, 62], [72, 62]]],
  ㅓ: [[[28, 48], [60, 48]], [[60, 8], [60, 92]]], ㅕ: [[[28, 36], [60, 36]], [[28, 62], [60, 62]], [[60, 8], [60, 92]]],
  ㅗ: [[[50, 36], [50, 64]], [[10, 64], [90, 64]]], ㅛ: [[[37, 36], [37, 64]], [[63, 36], [63, 64]], [[10, 64], [90, 64]]],
  ㅜ: [[[10, 38], [90, 38]], [[50, 38], [50, 70]]], ㅠ: [[[10, 38], [90, 38]], [[37, 38], [37, 70]], [[63, 38], [63, 70]]],
  ㅡ: [[[10, 50], [90, 50]]], ㅣ: [[[50, 8], [50, 92]]],
  ㅐ: [[[32, 8], [32, 92]], [[32, 48], [58, 48]], [[68, 8], [68, 92]]], ㅒ: [[[32, 8], [32, 92]], [[32, 36], [58, 36]], [[32, 62], [58, 62]], [[68, 8], [68, 92]]],
  ㅔ: [[[20, 48], [46, 48]], [[46, 8], [46, 92]], [[70, 8], [70, 92]]], ㅖ: [[[20, 36], [46, 36]], [[20, 62], [46, 62]], [[46, 8], [46, 92]], [[70, 8], [70, 92]]]
};
for (const k in D) D[k] = D[k].map(s => s.map(([x, y]) => [x / 100, y / 100]));
for (const k in DOUBLE) D[k] = [.04, .5].flatMap(o => D[DOUBLE[k]].map(s => s.map(([x, y]) => [o + x * .46, y]))); // 쌍자음: 같은 글자 둘을 나란히
const box = ss => { let a = 9, b = 9, c = -9, d = -9; for (const s of ss) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const place = (ss, z) => { const [a, b, c, d] = box(ss), w = c - a, h = d - b, zw = z[2] - z[0], zh = z[3] - z[1]; return ss.map(s => s.map(([x, y]) => [z[0] + (w < .06 ? x : (x - a) / w) * zw, z[1] + (h < .06 ? y : (y - b) / h) * zh])); };
const half = (z, i) => { const w = z[2] - z[0]; return i ? [z[0] + w * .54, z[1], z[2], z[3]] : [z[0], z[1], z[0] + w * .46, z[3]]; };
const HZ = { ㅗ: 0, ㅛ: 0, ㅜ: 1, ㅠ: 1, ㅡ: 2 };
// 모아쓰기 자리 [x0,y0,x1,y1]: 받침 없음 / 받침 있음
const Z = {
  V: [{ c: [.08, .16, .5, .84], v: [.56, .05, .9, .95] }, { c: [.09, .06, .5, .54], v: [.56, .03, .9, .62], j: [.16, .66, .84, .95] }],
  H: [{ c: [.24, .07, .76, .45], h: [[.07, .46, .93, .82], [.07, .5, .93, .92], [.07, .52, .93, .64]] }, { c: [.26, .04, .74, .3], h: [[.08, .3, .92, .54], [.08, .33, .92, .64], [.08, .38, .92, .48]], j: [.18, .68, .82, .96] }],
  M: [{ c: [.1, .07, .5, .42], h: [[.05, .44, .62, .74], [.05, .42, .62, .86], [.05, .5, .62, .62]], v: [.64, .04, .94, .96] }, { c: [.12, .04, .5, .3], h: [[.06, .31, .62, .52], [.06, .3, .62, .62], [.06, .36, .62, .46]], v: [.64, .02, .94, .64], j: [.16, .68, .84, .96] }],
  S: { h: [[.06, .4, .6, .7], [.06, .36, .6, .76], [.06, .52, .6, .62]], v: [.62, .06, .94, .94] }
};
// 글자 하나(낱자나 음절)를 획 목록으로: [{k: 낱자, s: [[x,y]…], part: 'c'|'v'|'j'}]
export function glyph(ch) {
  const out = [], put = (k, ss, part) => ss.forEach(s => out.push({ k, s, part }));
  const p = split(ch);
  if (!p) { if (D[ch]) { put(ch, D[ch], 'c'); return out; } const vp = VPART[ch]; if (!vp) return out; put(vp[0], place(D[vp[0]], Z.S.h[HZ[vp[0]]]), 'v'); put(vp[1], place(D[vp[1]], Z.S.v), 'v'); return out; }
  const [c, v, j] = p, cl = VCLASS(v), z = Z[cl][j ? 1 : 0];
  put(c, place(D[c], z.c), 'c');
  if (cl == 'V') put(v, place(D[v], z.v), 'v'); else if (cl == 'H') put(v, place(D[v], z.h[HZ[v]]), 'v'); else { const vp = VPART[v]; put(vp[0], place(D[vp[0]], z.h[HZ[vp[0]]]), 'v'); put(vp[1], place(D[vp[1]], z.v), 'v'); }
  if (j) { const jp = JPART[j]; if (jp) { put(jp[0], place(D[jp[0]], half(z.j, 0)), 'j'); put(jp[1], place(D[jp[1]], half(z.j, 1)), 'j'); } else put(j, place(D[j], z.j), 'j'); }
  return out;
}
export const has = ch => glyph(ch).length > 0;

/* ---------- 판정 ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const plen = s => { let l = 0; for (let i = 1; i < s.length; i++) l += dist(s[i - 1], s[i]); return l; };
export function resample(s, n = 32) {
  if (s.length < 2) return Array.from({ length: n }, () => s[0] || [0, 0]);
  const L = [0]; for (let i = 1; i < s.length; i++) L.push(L[i - 1] + dist(s[i - 1], s[i])); const T = L.at(-1) || 1e-6, o = []; let j = 0;
  for (let k = 0; k < n; k++) { const t = T * k / (n - 1); while (j < s.length - 2 && L[j + 1] < t) j++; const g = (L[j + 1] - L[j]) || 1e-6, u = Math.min(1, Math.max(0, (t - L[j]) / g)); o.push([s[j][0] + (s[j + 1][0] - s[j][0]) * u, s[j][1] + (s[j + 1][1] - s[j][1]) * u]); }
  return o;
}
const area = s => { let a = 0; for (let i = 1; i < s.length; i++) a += s[i - 1][0] * s[i][1] - s[i][0] * s[i - 1][1]; return a; };
export const closed = r => dist(r[0], r.at(-1)) < .05;
// 한 획 견주기: d 평균 어긋남, ds·de 시작·끝 어긋남, lr 길이 비율 → ok, why(어긋난 까닭)
export function judge(u, r, k = 1) {
  const n = 32, U = resample(u, n), R = resample(r, n); let d = 0, dr = 0;
  for (let i = 0; i < n; i++) { d += dist(U[i], R[i]); dr += dist(U[i], R[n - 1 - i]); } d /= n; dr /= n;
  const ds = dist(U[0], R[0]), de = dist(U[n - 1], R[n - 1]), lr = plen(u) / Math.max(.02, plen(r)), cl = closed(r), rl = plen(r);
  let dir = 1; if (!cl && rl > .04) { const a = [U[n - 1][0] - U[0][0], U[n - 1][1] - U[0][1]], b = [R[n - 1][0] - R[0][0], R[n - 1][1] - R[0][1]], la = Math.hypot(...a), lb = Math.hypot(...b); dir = la < .02 ? 0 : (a[0] * b[0] + a[1] * b[1]) / la / lb; }
  const tol = Math.min(1, .55 + rl * .9); // 짧은 획은 조금 더 엄하게
  let ok = d < .075 * k && ds < .15 * k && de < .16 * k && lr > .5 && lr < 1.9 && dir > .45, why = null;
  if (cl && Math.sign(area(U)) != Math.sign(area(R))) { ok = false; why = 'turn'; }
  if (!ok && !why) why = !cl && dir < -.2 && dr < .1 * k ? 'rev' : lr >= 1.9 || d > .2 ? (lr > 2.4 ? 'scrib' : 'off') : ds > .15 * k && d < .14 * k ? 'start' : lr <= .5 ? 'short' : lr >= 1.9 ? 'long' : 'off';
  return { ok, why, d, ds, de, lr, dir, tol };
}
// 따라 쓰기가 아닌 '혼자 쓰기': 쓴 것 전체를 본보기 크기에 맞춘 뒤 견준다(가운데·크기만 맞추고 모양은 그대로)
export function fit(us, rs) {
  const a = box(us), b = box(rs), su = Math.max(a[2] - a[0], a[3] - a[1], .05), sr = Math.max(b[2] - b[0], b[3] - b[1], .05), s = sr / su, cu = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2], cr = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  return us.map(q => q.map(([x, y]) => [cr[0] + (x - cu[0]) * s, cr[1] + (y - cu[1]) * s]));
}
// 획 하나가 틀렸을 때 다른 획(아직 안 쓴 것)과 맞는지 — 순서가 바뀐 것을 알려 주려고
export const whichFits = (u, refs, from, k) => { for (let i = from; i < refs.length; i++) if (judge(u, refs[i], k).ok) return i; return -1; };
export const stars = ds => { const m = ds.reduce((a, b) => a + b, 0) / Math.max(1, ds.length); return m < .036 ? 3 : m < .055 ? 2 : 1; };
