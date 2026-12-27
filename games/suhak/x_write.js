// 과일 가게 · 숫자 쓰기(유치원): 사과 수만큼의 숫자 0~10 을 획 순서대로 손가락으로 따라 쓴다.
// 획마다 초록 점(시작)과 화살표(방향)가 있고, 한 획을 떼면 바로 본보기와 견준다(한글 마을 strokes.js 와 같은 방식: 32점으로 고르게 나눠 평균 어긋남·시작점·길이·방향).
// 4 와 5 와 10 은 두 획: 4 = 비스듬히 내려 가로 → 세로, 5 = 세로와 둥근 배 → 위 가로, 10 = 1 → 0
import { T, snd } from './base.js';
import { TY, D, own, wipe, tools, board, piece, MAKE } from './desk.js';
/* 획: 0~100 네모 안(아래가 +y) 점들. 둥근 곳은 타원 조각으로 */
const arc = (cx, cy, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const P = Math.PI, ZERO = (cx, rx) => arc(cx, 50, rx, 42, -P / 2, -P / 2 - 2 * P, 26); // 위에서 시작해 왼쪽으로 한 바퀴
const DIG = {
  0: [ZERO(50, 27)],
  1: [[[50, 8], [50, 92]]],
  2: [[...arc(50, 32, 25, 24, P + .2, 2 * P + .5, 14), [24, 92], [78, 92]]],
  3: [[...arc(49, 29, 24, 21, P + .6, 2 * P + P / 2 + .2, 14), ...arc(49, 70, 26, 22, -P / 2 - .2, P - .5, 16).slice(1)]],
  4: [[[54, 8], [18, 64], [86, 64]], [[68, 8], [68, 92]]],
  5: [[[32, 8], [30, 46], ...arc(48, 65, 25, 23, -P / 2 - .75, P - .45, 16)], [[32, 8], [76, 8]]],
  6: [[[68, 9], [52, 18], [38, 34], [30, 52], ...arc(50, 70, 22, 21, P, -P + .25, 20)]],
  7: [[[24, 10], [76, 10], [40, 92]]],
  8: [[[64, 18], [56, 10], [46, 9], [36, 14], [32, 24], [36, 35], [46, 43], [56, 50], [66, 58], [72, 68], [70, 80], [60, 90], [48, 92], [36, 89], [28, 80], [28, 68], [35, 58], [45, 51], [55, 45], [64, 36], [68, 26], [65, 19]]],
  9: [[...arc(50, 30, 22, 21, -.3, -2 * P - .1, 22), [68, 92]]],
  10: [[[30, 8], [30, 92]], ZERO(67, 20)]
};
for (const k in DIG) DIG[k] = DIG[k].map(s => s.map(([x, y]) => [x / 100, y / 100]));
export const strokesOf = n => DIG[n];
/* ---------- 판정 ---------- */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), plen = s => { let l = 0; for (let i = 1; i < s.length; i++) l += dist(s[i - 1], s[i]); return l; };
const res = (s, n = 32) => { if (s.length < 2) return Array(n).fill(s[0] || [0, 0]); const L = [0]; for (let i = 1; i < s.length; i++) L.push(L[i - 1] + dist(s[i - 1], s[i])); const T0 = L.at(-1) || 1e-6, o = []; let j = 0; for (let k = 0; k < n; k++) { const t = T0 * k / (n - 1); while (j < s.length - 2 && L[j + 1] < t) j++; const g = (L[j + 1] - L[j]) || 1e-6, u = Math.min(1, Math.max(0, (t - L[j]) / g)); o.push([s[j][0] + (s[j + 1][0] - s[j][0]) * u, s[j][1] + (s[j + 1][1] - s[j][1]) * u]); } return o; };
export const judge = (u, r, k = 1.35) => { const n = 32, U = res(u, n), Rr = res(r, n); let d = 0, dr = 0; for (let i = 0; i < n; i++) { d += dist(U[i], Rr[i]); dr += dist(U[i], Rr[n - 1 - i]); } d /= n; dr /= n; const ds = dist(U[0], Rr[0]), lr = plen(u) / Math.max(.02, plen(r)), ok = d < .075 * k && ds < .15 * k && lr > .5 && lr < 1.9;
  return { ok, d, why: ok ? null : dr < d && dr < .12 * k ? 'rev' : ds > .15 * k && d < .15 * k ? 'start' : lr <= .5 ? 'short' : lr >= 1.9 && d < .15 * k ? 'long' : 'off' }; };
const WHY = { rev: '화살표 쪽으로 써요.', start: '초록 점에서 시작해요.', short: '손가락을 떼지 말고 끝까지 써요.', long: '끝나는 곳에서 손가락을 떼요.', off: '회색 길 위를 따라 써요.' };
/* ---------- 판: 1.5 m 네모, 글자 칸 1.3 m ---------- */
const BW = 1.5, GB = 1.3, CX = 0, CZ = .12, PX = 768, K = PX / BW, O = (BW - GB) / 2 * K;
const gx = p => [(p.x - CX) / GB + .5, (p.z - CZ) / GB + .5], loc = ([x, y]) => [CX + (x - .5) * GB, TY + .03, CZ + (y - .5) * GB], cp = ([x, y]) => [O + x * GB * K, O + y * GB * K];
MAKE.wapple = () => { const g = MAKE.apple(); g.scale.setScalar(.72); return g; };
const X = {
  bare: () => true,
  start(lv, q) { const L = this.G.L; wipe(L); tools([]); this.lv = lv; this.q = q; const S = this.S = { st: DIG[q.n], done: 0, ink: null };
    S.b = own(board(BW, BW, PX, (x, w, h) => this.draw(x, w, h)), 1); S.b.position.set(CX, TY + .006, CZ); L.add(S.b);
    for (let i = 0; i < q.n; i++) { const a = piece('wapple', 0, MAKE.wapple); a.fixed = 1; a.o.position.set(-.6 + (i % 5) * .3, TY, CZ - BW / 2 - .2 - Math.floor(i / 5) * .26); }
    D.free2 = { pl: { y: TY + .02 }, down: p => { if (S.done >= S.st.length) return 0; S.ink = [gx(p)]; this.redraw(); return 1; }, move: p => { if (!S.ink) return; const g = gx(p), l = S.ink.at(-1); if (Math.hypot(g[0] - l[0], g[1] - l[1]) > .006) { S.ink.push(g); this.redraw(); } }, up: () => this.lift() };
    this.redraw(); },
  redraw() { this.S.b.redraw(); },
  /* 한 획을 뗐을 때 */
  lift() { const S = this.S, u = S.ink; S.ink = null; if (!u || S.done >= S.st.length) return; let L = 0; for (let i = 1; i < u.length; i++) L += Math.hypot(u[i][0] - u[i - 1][0], u[i][1] - u[i - 1][1]); if (u.length < 3 || L < .06) return this.redraw(); // 톡 누르기는 셈하지 않는다
    const j = judge(u, S.st[S.done]); if (j.ok) { S.done++; snd.ding(); this.redraw(); if (S.done >= S.st.length) { snd.great(); D.change(1); } else D.change(1); return; }
    const other = S.st.findIndex((s, k) => k > S.done && judge(u, s).ok); snd.oops(); D.miss?.(); D.say(other > 0 ? `순서가 달라요. ${S.done + 1}번 획부터 써요.` : WHY[j.why]); this.redraw(); },
  draw(x, w, h) { const S = this.S; if (!S) return; x.fillStyle = '#fffdf5'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(79,143,240,.25)'; x.lineWidth = 3; x.setLineDash([14, 12]); for (const v of [.5]) { x.beginPath(); x.moveTo(w * v, O * .6); x.lineTo(w * v, h - O * .6); x.stroke(); x.beginPath(); x.moveTo(O * .6, h * v); x.lineTo(w - O * .6, h * v); x.stroke(); } x.setLineDash([]); x.strokeStyle = 'rgba(34,48,92,.5)'; x.lineWidth = 5; x.strokeRect(O * .5, O * .5, w - O, h - O);
    const path = (s, c, lw, dash) => { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.setLineDash(dash || []); x.beginPath(); s.forEach((p, i) => { const [a, b] = cp(p); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); x.setLineDash([]); };
    S.st.forEach(s => path(s, '#e3e8f2', 86)); S.st.forEach((s, k) => k < S.done && path(s, '#1fb38f', 64));
    const c = S.st[S.done]; if (c) { path(c, '#ffe39a', 86); path(c, '#ff9a3d', 8, [18, 16]);
      /* 화살표: 시작에서 조금 간 곳에 방향 */ const R0 = res(c, 32), a = cp(R0[3]), b = cp(R0[6]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); x.save(); x.translate(b[0], b[1]); x.rotate(an); x.fillStyle = '#ff7a3d'; x.beginPath(); x.moveTo(26, 0); x.lineTo(-14, -20); x.lineTo(-14, 20); x.closePath(); x.fill(); x.restore(); }
    [...S.st.keys()].reverse().forEach(k => { const s = S.st[k]; if (k < S.done) return; const [a, b] = cp(s[0]); x.fillStyle = k == S.done ? '#1fb38f' : '#b8c2d6'; x.beginPath(); x.arc(a, b, 30, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 36px BB,"Malgun Gothic",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k + 1, a, b + 2); });
    if (S.ink?.length > 1) path(S.ink, '#2f6fd8', 34); },
  state() { const S = this.S; return { left: S.st.length - S.done, at: S.done, n: S.st.length }; },
  /* 손: 지금 획을 처음부터 끝까지 따라 긋는다 */
  next() { const S = this.S, c = S.st[S.done]; if (!c) return null; const r = res(c, c.length > 3 ? 16 : 8); return { path: r.map(loc) }; },
  hintMsg: () => '초록 점에서 시작해 화살표를 따라, 손가락을 떼지 말고 그어요.',
  frame() { return { pts: [[-.9, TY, CZ - BW / 2 - .62], [.9, TY, CZ - BW / 2 - .62], [-.9, TY, CZ + BW / 2 + .05], [.9, TY, CZ + BW / 2 + .05]], pitch: 80 }; }
};
export default X;
