// 색소폰 연주판 — 바이올린 연주판과 같은 짜임: 어두운 무채색 바탕 위에 진짜 악기를 그리고, 손가락 굵기에 맞춘 칸을 둔다
//  왼쪽(가로 화면은 왼쪽 넓게): 금빛 알토 색소폰과 자개 키. 키 자리는 실제 악기 순서 — 위에서부터 옥타브(엄지)·왼손 1·2·3, 오른손 1·2·3,
//    곁키(비스·G♯·옆 B♭·E♭·C). 키 단추 자체는 #keys 의 단추(손가락 판정·손 그림이 같은 자리를 본다), 이 판은 그 아래 몸통·컵·막대를 그린다
//  오른쪽: 음 칸(운지표) — 여덟 개의 바른 음(도레미…)과 그 사이 반음. 칸마다 음 이름과 작은 운지 그림(막는 구멍 ●, 여는 구멍 ○)
//    '누르면 바로 소리'면 칸을 누르는 동안 그 운지로 소리가 나고, '키+불기'면 칸을 누를 때 잡을 키만 보여 준다
//  세로 화면: 왼쪽 악기 · 오른쪽 음 칸 · 아래 악보/설명 / 가로 화면: 악기를 눕혀 왼쪽, 음 칸 오른쪽(태블릿은 위에 악보 띠)
import { W, H, clamp } from './base.js'; import * as TU from './tunes.js';
export const SB = { ver: 0, pt: 1, keys: {}, tiles: [], tog: [], win: 60, blow: null, y0: 0, y1: 0, foot: null, bell: { x: 0, y: 0, r: 20 }, path: [], neck: [], rx: 0 };
const NAT = [0, 2, 4, 5, 7, 9, 11];
/* 이 색소폰으로 낼 수 있는 적힌 음(낮은 도#은 이 판에 없는 키라 뺀다) */
export const playable = m => m >= 60 && m <= 85 && m != 61 && !!TU.sFing(m);
export function naturals(from) { const o = []; for (let m = from; o.length < 8 && m < 100; m++) if (NAT.includes(m % 12)) o.push(m); return o; }
/* 칸 창: 바른 음 여덟 개. 혼자 연주는 '낮은 음'(도~높은 도)·'높은 음'(높은 도~더 높은 도), 노래·배우기는 쓰는 음이 다 들어가는 창 */
export const WINS = [60, 72];
export function fitWin(ms) { ms = (ms || []).filter(playable); if (!ms.length) return null; const lo = Math.min(...ms); let best = 60, bs = -1e9;
  for (let s = 60; s <= 77; s++) { if (!NAT.includes(s % 12)) continue; const n = naturals(s), a = n[0], b = n[7]; if (b > 85) break; const sc = ms.filter(m => m >= a && m <= b).length * 1000 - Math.abs(a - lo) * 4 - (WINS.includes(s) ? 0 : 1); if (sc > bs) { bs = sc; best = s; } }
  return best; }
export const inWin = (m, s = SB.win) => { const n = naturals(s); return m >= n[0] && m <= n[7]; };
const accOf = s => { const n = naturals(s), o = []; for (let m = n[0] + 1; m < n[7]; m++) if (!NAT.includes(m % 12) && playable(m)) o.push(m); return o; };
const MAIN = ['b1', 'a2', 'g3', 'f4', 'e5', 'd6'], SIDE = { gs: 'G♯', sb: 'B♭', eb: 'E♭', c: 'C', bis: 'bis' };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
/* ---------- 자리 잡기 ----------
   o: { real: 키+불기(불기 단추 자리를 둔다), strip: 가로 태블릿 위쪽 악보 띠 높이 } */
export function layout(o = {}) {
  const B = SB, pt = H > W * 1.05, K = {}; B.pt = pt; B.real = !!o.real; B.strip = o.strip || 0; let st, ks, ss, hg;
  if (pt) {
    const bot = o.foot === false ? 0 : clamp(Math.round(H * .17), 96, 200), y0 = 52, y1 = H - bot - 8, cw = Math.min(W - 16, 720), x0 = Math.round((W - cw) / 2), kw = Math.round(cw * .5);
    ks = Math.round(clamp(Math.min(kw * .36, (y1 - y0) / 8.7), 52, 104));
    const need = k => { const s = Math.round(clamp(k * .84, 48, 88)), t = k + Math.round(k * .1), h = Math.round(k * .3); return s + 14 + k / 2 + 5 * t + h + .9 * t + s / 2 + k * 1.1; };
    while (need(ks) > y1 - y0 && ks > 50) ks -= 2;
    ss = Math.round(clamp(ks * .84, 48, 88)); st = ks + Math.round(ks * .1); hg = Math.round(ks * .3);
    const xm = x0 + Math.round(kw * .42), xs = Math.round(xm + ks / 2 + ss / 2 + 6), extra = Math.max(0, (y1 - y0) - need(ks)), yo = Math.round(y0 + ss / 2 + 10 + extra * .35), y1k = yo + ss / 2 + 6 + ks / 2;
    Object.assign(K, { o: [Math.round(xm - ks * .42), yo, ss], b1: [xm, y1k, ks], bis: [xs, y1k + .5 * st, ss], a2: [xm, y1k + st, ks], g3: [xm, y1k + 2 * st, ks], gs: [xs, y1k + 2 * st, ss],
      f4: [xm, y1k + 3 * st + hg, ks], sb: [xs, y1k + 3.5 * st + hg, ss], e5: [xm, y1k + 4 * st + hg, ks], d6: [xm, y1k + 5 * st + hg, ks], eb: [xs, y1k + 5 * st + hg, ss], c: [xs, y1k + 5.9 * st + hg, ss] });
    for (const k in K) K[k] = K[k].map(Math.round);
    /* 몸통 중심선: 곧은 관(주 키 뒤) → 아래 U자 → 오른쪽에서 다시 올라 벨(곁키 E♭·C 바로 아래). 넥은 위에서 오른쪽으로 휘어 마우스피스 */
    const tw0 = ks * .36, tw1 = ks * .66, cb = K.c[1] + ss / 2, yb = cb + ks * .75, bx = xs + ss * .1;
    B.path = [[xm, yo - ss * .1, tw0], [xm, y1k + 2 * st, (tw0 + tw1) / 2 - 2], [xm, yb - ks * .35, tw1], [xm + ks * .12, yb - ks * .02, tw1 + 2], [(xm + bx) / 2, yb + ks * .08, tw1 + 3], [bx - ks * .1, yb - ks * .05, tw1 + 5], [bx, yb - ks * .25, tw1 + 7]];
    B.bell = { x: bx, y: yb - ks * .55, r: ks * .62 };
    B.neck = [[xm, yo - ss * .1], [xm + ks * .3, yo - ss * .5], [xm + ks * .8, yo - ss * .56]];
    B.lab = [['왼손', K.b1[1] - ks / 2, K.g3[1] + ks / 2], ['오른손', K.f4[1] - ks / 2, K.d6[1] + ks / 2]]; B.labX = Math.max(10, x0 + 8);
    /* 음 칸: 오른쪽 기둥. 키+불기면 맨 아래에 불기 */
    const tx0 = x0 + kw + 4, tx1 = x0 + cw, tcw = tx1 - tx0, bs = B.real ? Math.round(clamp(Math.min(tcw * .6, (y1 - y0) * .2), 92, 150)) : 0;
    B.blow = B.real ? [Math.round(tx0 + tcw / 2), Math.round(y1 - bs / 2), bs] : null;
    tilesGrid(tx0, y0, tx1, B.real ? y1 - bs - 14 : y1, 2, 3);
    B.y0 = y0; B.y1 = y1; B.foot = { x: x0, y: y1 + 10, w: cw, h: H - y1 - 18 }; B.rot = 0;
  } else {
    const y0 = 52 + B.strip, y1 = H - 8, x0 = 8, x1 = W - 8, tcols = 4, tmin = 64, tw = Math.round(clamp((x1 - x0) * .34, tcols * tmin + 18, tcols * 150 + 18)), kw = x1 - x0 - tw - 16;
    /* 눕힌 색소폰 폭 = 넥(위 왼쪽으로 세움) 1.05 + 주 키 다섯 칸 + 손 사이 + 벨 1.15 (키 크기 배) */
    const wid = k => { const t = k + Math.round(k * .08); return 1.05 * k + 5 * t + Math.round(k * .28) + .6 * t + .5 * k; };
    ks = Math.round(clamp(Math.min(kw / 7.9, (y1 - y0) / (B.real ? 4.9 : 3.3)), 52, 112)); while (wid(ks) > kw && ks > 50) ks -= 1;
    ss = Math.round(clamp(ks * .84, 48, 92)); const low = B.real && y1 - y0 < 290; B.low = low; if (low) { ks = Math.min(ks, 56); ss = 48; } st = ks + Math.round(ks * .08); hg = Math.round(ks * .28); // 납작한 폰 가로: 불기를 '8'과 'B♭' 사이 위쪽 빈자리로 올려 G♯ 을 덮지 않게
    const bw = wid(ks), xa = Math.round(x0 + (kw - bw) / 2 + 1.05 * ks), bh = ss + 6 + ks + 6 + ss, top = low ? y1 - 2 - bh : B.real ? y0 + 4 : y0 + Math.max(0, (y1 - y0 - bh) / 2), ym = Math.round(top + ss + 6 + ks / 2), ya = ym - ks / 2 - 6 - ss / 2, yb2 = ym + ks / 2 + 6 + ss / 2;
    const X = i => xa + i * st + (i >= 3 ? hg : 0);
    Object.assign(K, { o: [xa, ya, ss], b1: [xa, ym, ks], bis: [xa + .5 * st, yb2, ss], a2: [X(1), ym, ks], g3: [X(2), ym, ks], gs: [X(2) + .05 * st, yb2, ss],
      f4: [X(3), ym, ks], sb: [X(3) + .5 * st, ya, ss], e5: [X(4), ym, ks], d6: [X(5), ym, ks], eb: [X(5) - .45 * st, yb2, ss], c: [X(5) + .45 * st, yb2, ss] });
    for (const k in K) K[k] = K[k].map(Math.round);
    const tw0 = ks * .36, tw1 = ks * .62, xr = X(5) + st * .6;
    B.path = [[xa - ks * .55, ym, tw0], [X(2), ym, (tw0 + tw1) / 2 - 2], [X(5) + ks * .2, ym, tw1], [xr - ks * .08, ym - ks * .05, tw1 + 2], [xr + ks * .08, ym - ks * .42, tw1 + 3], [xr, ym - ks * .78, tw1 + 6]];
    B.bell = { x: xr, y: ym - ks * 1.05, r: ks * .5 };
    B.neck = [[xa - ks * .55, ym], [xa - ks * .76, ym - ks * .28], [xa - ks * .86, ym - ks * .72]];
    B.lab = null;
    if (low) { const x0_ = xa + ss / 2, x1_ = X(3) + .5 * st - ss / 2, bs = Math.round(clamp(Math.min(ym - ks / 2 - 5 - y0, x1_ - x0_ - 12), 60, 110)); B.blow = [Math.round((x0_ + x1_) / 2), Math.round(y0 + bs / 2), bs]; }
    else if (B.real) { const bs = Math.round(clamp(Math.min(y1 - (yb2 + ss / 2) - 14, ks * 1.6), 84, 140)); B.blow = [Math.round((X(2) + X(3)) / 2), Math.round(Math.min(y1 - bs / 2, yb2 + ss / 2 + 10 + bs / 2)), bs]; } else B.blow = null;
    tilesGrid(x1 - tw, y0, x1, y1, 4, 5, 1);
    B.y0 = y0; B.y1 = y1; B.foot = null; B.rot = 1;
  }
  { const N = B.neck, a = N[N.length - 2], b = N[N.length - 1]; B.mp = { x: b[0], y: b[1], a: Math.atan2(b[0] - a[0], -(b[1] - a[1])) }; }
  B.keys = K; B.ks = ks; B.ss = ss; B.ver++; return B;
}
/* 음 칸 자리: 맨 위 '낮은 음 | 높은 음', 바른 음 여덟 칸(cols 줄), 반음 칸(ac 개씩) */
function tilesGrid(x0, y0, x1, y1, cols, ac, mid) { const B = SB, w = x1 - x0, lo = y1 - y0 < 214, gap = lo ? 5 : 6, togH = lo ? 30 : 36, rows = 8 / cols, arows = Math.ceil(5 / ac);
  const ah = Math.round(clamp((y1 - y0) * .09, 44, 62)), th = Math.round(clamp((y1 - y0 - togH - 10 - arows * (ah + gap) - 6) / rows - gap, lo ? 42 : 50, 128)), tw = Math.round(Math.min(cols == 2 ? 170 : 150, (w - (cols - 1) * gap) / cols));
  const gx = x0 + (w - (cols * tw + (cols - 1) * gap)) / 2, used = togH + 10 + rows * (th + gap) + 6 + arows * (ah + gap), gy = y0 + Math.max(0, (y1 - y0 - used) * (mid ? .5 : .3));
  B.tg = { x: gx, y: gy, w: cols * tw + (cols - 1) * gap, h: togH }; B.tog = [0, 1].map(i => ({ i, x: gx + i * (B.tg.w / 2), y: gy, w: B.tg.w / 2, h: togH }));
  B.nat = []; for (let i = 0; i < 8; i++) { const r = Math.floor(i / cols), c = i % cols; B.nat.push({ x: Math.round(gx + c * (tw + gap)), y: Math.round(gy + togH + 10 + r * (th + gap)), w: tw, h: th }); }
  const ay = gy + togH + 10 + rows * (th + gap) + 6, aw = Math.round(Math.min(tw, (B.tg.w - (ac - 1) * gap) / ac)); B.acc = []; for (let i = 0; i < 5; i++) { const r = Math.floor(i / ac), c = i % ac; B.acc.push({ x: Math.round(gx + c * (aw + gap)), y: Math.round(ay + r * (ah + gap)), w: aw, h: ah }); }
  B.tx0 = x0; B.tx1 = x1; setWin(B.win, 1); }
/* 창을 바꾸면 칸에 음을 다시 단다 */
export function setWin(s, force) { const B = SB; if (s == null) return; if (s == B.win && !force && B.tiles.length) return; B.win = s; if (!B.nat) return; const n = naturals(s), a = accOf(s);
  B.tiles = [...n.map((m, i) => ({ m, ...B.nat[i], acc: 0 })), ...a.slice(0, 5).map((m, i) => ({ m, ...B.acc[i], acc: 1 }))]; B.ver++; }
export function pick(x, y) { const B = SB; for (const t of B.tiles) if (x >= t.x - 3 && x <= t.x + t.w + 3 && y >= t.y - 3 && y <= t.y + t.h + 3) return { t: 'tile', m: t.m };
  for (const t of B.tog) if (x >= t.x && x <= t.x + t.w && y >= t.y - 4 && y <= t.y + t.h + 4) return { t: 'tog', i: t.i }; return null; }
export const tileOf = m => SB.tiles.find(t => t.m == m) || null;
/* 음 이름: 높은 음역은 작은 '높은'을 위에 */
const oct = m => m >= 84 ? '아주 높은' : m >= 72 ? '높은' : '';
/* ---------- 그리기 ---------- */
let ST = null, STK = '';
const metal = (g, x0, y0, x1, y1, dark = 0) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, dark ? '#5a3c0e' : '#6b4810'); l.addColorStop(.18, '#b9862c'); l.addColorStop(.42, '#f3d68f'); l.addColorStop(.55, '#d8a444'); l.addColorStop(.82, '#8a5f18'); l.addColorStop(1, '#4a300a'); return l; };
/* 관 하나: 중심선(굵기 바뀜)을 따라 겹겹이 그어 둥근 금속 관처럼(어두운 가장자리 → 금빛 → 밝은 띠) */
function tubeDraw(g, P, rot) { const seg = (w, col, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < P.length - 1; i++) { const [ax, ay, aw] = P[i], [bx, by, bw] = P[i + 1]; for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6, ww = aw + (bw - aw) * (t0 + t1) / 2; g.lineWidth = Math.max(1, ww * w); g.beginPath(); g.moveTo(ax + (bx - ax) * t0 + dx * ww, ay + (by - ay) * t0 + dy * ww); g.lineTo(ax + (bx - ax) * t1 + dx * ww, ay + (by - ay) * t1 + dy * ww); g.stroke(); } } };
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.shadowOffsetX = 5; g.shadowOffsetY = 8; seg(1, '#3e2806'); g.restore();
  seg(1, '#5e3f0c'); seg(.86, '#94681e'); seg(.66, '#c8963a'); seg(.42, '#e2b65c', rot ? 0 : -.1, rot ? -.1 : 0); seg(.16, 'rgba(255,240,200,.85)', rot ? 0 : -.2, rot ? -.2 : 0); seg(.05, 'rgba(255,255,245,.9)', rot ? 0 : -.22, rot ? -.22 : 0); }
function buildStatic(r) { const B = SB, c = ST || mk(1, 1); if (c.width != Math.round(W * r) || c.height != Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
  /* 무채색 바탕(바이올린 판과 같은 빛) */ const cx = B.pt ? W * .3 : W * .35, bg = g.createRadialGradient(cx, H * .45, 40, cx, H * .45, Math.max(W, H) * .8); bg.addColorStop(0, '#24221f'); bg.addColorStop(1, '#121110'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  /* 음 칸 쪽 바닥: 아주 옅은 판 */ g.fillStyle = 'rgba(255,255,255,.025)'; rr(g, B.tx0 - 4, B.y0 - 4, B.tx1 - B.tx0 + 8, (B.real && B.pt ? B.blow[1] - B.blow[2] / 2 - 8 : B.y1) - B.y0 + 8, 16); g.fill();
  const K = B.keys, rot = !B.pt;
  /* 막대(키를 잇는 쇠막대)와 기둥: 관 옆을 따라 길게 */
  { const side = rot ? [0, 1] : [1, 0], off = B.ks * .42; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4; g.shadowOffsetX = 2; g.shadowOffsetY = 3;
    for (const [a, b] of [['b1', 'g3'], ['f4', 'd6']]) { const p = K[a], q = K[b]; g.strokeStyle = '#b88a34'; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0] + side[0] * off, p[1] + side[1] * off); g.lineTo(q[0] + side[0] * off, q[1] + side[1] * off); g.stroke(); }
    g.restore(); }
  /* 넥과 마우스피스(코르크 → 검은 마우스피스 → 쇠 리가처, 아래에 리드) */
  { const N = B.neck, w = B.ks * .3; tubeDraw(g, N.map(([x, y], i) => [x, y, w * (1 - i * .12)]), rot); const m = B.mp, L = B.ks * .62, hw = B.ks * .15; g.save(); g.translate(m.x, m.y); g.rotate(m.a);
    g.fillStyle = '#a8794a'; rr(g, -hw * 1.05, -L * .2, hw * 2.1, L * .24, 3); g.fill();
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 8; g.shadowOffsetY = 4; const mg = g.createLinearGradient(-hw, 0, hw, 0); mg.addColorStop(0, '#0b0a09'); mg.addColorStop(.35, '#3a3633'); mg.addColorStop(.5, '#1b1917'); mg.addColorStop(1, '#070606'); g.fillStyle = mg;
    g.beginPath(); g.moveTo(-hw, -L * .1); g.lineTo(-hw * .92, -L * .8); g.quadraticCurveTo(0, -L * 1.04, hw * .92, -L * .8); g.lineTo(hw, -L * .1); g.closePath(); g.fill(); g.restore();
    const lg = g.createLinearGradient(-hw, 0, hw, 0); lg.addColorStop(0, '#5d5a55'); lg.addColorStop(.4, '#eceae5'); lg.addColorStop(1, '#4b4844'); g.fillStyle = lg; rr(g, -hw * 1.08, -L * .44, hw * 2.16, L * .13, 2); g.fill(); g.fillStyle = '#d9c48c'; rr(g, hw * .55, -L * .76, hw * .3, L * .62, 2); g.fill(); g.restore(); }
  /* 몸통 관 */ tubeDraw(g, B.path, rot);
  /* 벨: 관 끝에서 퍼지는 나팔과 입구(안쪽은 어둡게, 테두리는 말린 금빛 띠) */
  { const b = B.bell, last = B.path[B.path.length - 1], r0 = last[2] * .5; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; g.shadowOffsetX = 4; g.shadowOffsetY = 8; g.fillStyle = metal(g, b.x - b.r, 0, b.x + b.r, 0);
    g.beginPath(); g.moveTo(last[0] - r0, last[1]); g.quadraticCurveTo(last[0] - r0, b.y + b.r * .4, b.x - b.r, b.y); g.lineTo(b.x + b.r, b.y); g.quadraticCurveTo(last[0] + r0, b.y + b.r * .4, last[0] + r0, last[1]); g.closePath(); g.fill(); g.restore();
    const eg = g.createRadialGradient(b.x, b.y + b.r * .05, 2, b.x, b.y, b.r); eg.addColorStop(0, '#1a1006'); eg.addColorStop(.7, '#4a2f0a'); eg.addColorStop(1, '#a87a2a'); g.fillStyle = eg; g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * .32, 0, 0, 7); g.fill();
    g.strokeStyle = metal(g, b.x - b.r, 0, b.x + b.r, 0); g.lineWidth = Math.max(4, b.r * .12); g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * .32, 0, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,244,210,.7)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(b.x, b.y - 1, b.r * .96, b.r * .3, 0, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    /* 벨 새김(아주 옅은 덩굴) */ g.strokeStyle = 'rgba(70,44,10,.35)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); const yy = b.y + b.r * (.3 + i * .18); g.moveTo(b.x - b.r * (.5 - i * .1), yy); g.quadraticCurveTo(b.x, yy + 6, b.x + b.r * (.45 - i * .1), yy - 2); g.stroke(); } }
  /* 곁키 팔: 곁키에서 관까지 짧은 금빛 팔 */
  { g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 2; for (const id of ['o', 'bis', 'gs', 'sb', 'eb', 'c']) { const [x, y] = K[id], t = rot ? [x, B.path[0][1]] : [B.path[0][0], y]; g.strokeStyle = '#a77a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(t[0], t[1]); g.stroke(); g.strokeStyle = 'rgba(255,230,170,.5)'; g.lineWidth = 1; g.stroke(); } g.restore(); }
  /* 키 컵: 자개 단추(#keys) 둘레의 금빛 받침과 그림자 */
  for (const id in K) { const [x, y, s] = K[id]; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = metal(g, x - s / 2, y - s / 2, x + s / 2, y + s / 2, 1); g.beginPath(); g.arc(x, y, s / 2 + 5, 0, 7); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,236,190,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, s / 2 + 4.5, Math.PI * 1.05, Math.PI * 1.65); g.stroke(); }
  /* 왼손·오른손 꼬리표(세로 화면: 왼쪽 여백에 세로 글씨와 묶음 선) */
  if (B.lab) { g.save(); g.font = '600 11px SB,sans-serif'; g.fillStyle = 'rgba(214,204,190,.6)'; g.strokeStyle = 'rgba(214,204,190,.25)'; g.lineWidth = 1; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, a, b] of B.lab) { const x = B.labX; g.beginPath(); g.moveTo(x + 6, a); g.lineTo(x, a); g.lineTo(x, b); g.lineTo(x + 6, b); g.stroke(); g.save(); g.translate(x - 1, (a + b) / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#1b1917'; g.fillRect(-20, -7, 40, 14); g.fillStyle = 'rgba(214,204,190,.66)'; g.fillText(t, 0, 0); g.restore(); } g.restore(); }
  else if (!B.low) { g.save(); g.font = '600 11px SB,sans-serif'; g.fillStyle = 'rgba(214,204,190,.6)'; g.textAlign = 'center'; g.textBaseline = 'top'; const y = B.keys.b1[1] - B.ks / 2 - 22; g.fillText('왼손', (K.a2[0] + K.g3[0]) / 2, Math.max(B.y0 - 2, y)); g.fillText('오른손', (K.e5[0] + K.d6[0]) / 2, Math.max(B.y0 - 2, y)); g.restore(); }
  /* 창 바꾸기: 낮은 음 | 높은 음 */
  { const t = B.tg; g.fillStyle = '#1b1917'; rr(g, t.x, t.y, t.w, t.h, t.h / 2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; rr(g, t.x + .5, t.y + .5, t.w - 1, t.h - 1, t.h / 2); g.stroke(); }
  for (const t of B.tiles) tileBase(g, t, 0);
  return c; }
/* 칸 하나: 음 이름(반음은 작게 위첨자) + 높은 음역 표시 + 작은 운지 그림 */
function tileBase(g, t, st) { const on = st == 1, amber = st == 2, { x, y, w, h } = t, r = Math.min(12, h * .2);
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = on ? 4 : 10; g.shadowOffsetY = on ? 1 : 4; let bg;
  if (amber) { bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, '#f1c46a'); bg.addColorStop(1, '#d99a32'); } else { bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, on ? '#4a4540' : '#2c2926'); bg.addColorStop(1, on ? '#3a3632' : '#22201e'); }
  g.fillStyle = bg; rr(g, x, y, w, h, r); g.fill(); g.restore();
  if (!amber) { g.strokeStyle = on ? 'rgba(255,240,215,.55)' : 'rgba(255,255,255,.08)'; g.lineWidth = on ? 1.5 : 1; rr(g, x + .5, y + .5, w - 1, h - 1, r); g.stroke(); }
  const ink = amber ? '#1d1712' : on ? '#fffaf2' : t.acc ? '#cfc6b8' : '#e9e2d6', sub = amber ? 'rgba(29,23,18,.75)' : on ? 'rgba(255,244,228,.8)' : 'rgba(196,186,172,.62)';
  const big = !t.acc, fing = h >= 56, px = Math.round(clamp(Math.min(w * .3, h * (fing ? .32 : .42)), 15, 30)), cy = fing ? y + h * .42 : y + h / 2, tx = TU.DO[t.m % 12], mm = /^(.+?)([#♭])$/.exec(tx), base = mm ? mm[1] : tx, ac = mm ? mm[2] : '';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${px}px BB,sans-serif`; const bw = g.measureText(base).width; g.font = `900 ${Math.round(px * .6)}px BB,sans-serif`; const aw = ac ? g.measureText(ac).width + 1 : 0, cx = x + w / 2;
  g.fillStyle = ink; g.font = `900 ${px}px BB,sans-serif`; g.fillText(base, cx - aw / 2, cy); if (ac) { g.font = `900 ${Math.round(px * .6)}px BB,sans-serif`; g.fillText(ac, cx + bw / 2 + 1, cy - px * .3); }
  const ot = oct(t.m); if (ot && h >= 44) { g.font = `600 ${Math.round(clamp(px * .42, 9, 12))}px SB,sans-serif`; g.fillStyle = sub; g.fillText(ot, cx, cy - px * .78); }
  if (big && w >= 60) { g.font = '600 10px SB,sans-serif'; g.fillStyle = sub; g.textAlign = 'right'; g.fillText(TU.AB[t.m % 12], x + w - 7, y + 11); g.textAlign = 'center'; }
  /* 작은 운지 그림: 왼손 셋 | 오른손 셋(● 막음 ○ 엶), 앞에 8 = 옥타브 키, 뒤에 곁키 이름 */
  if (fing) { const f = TU.sFing(t.m) || [], n8 = f.includes('o'), sd = f.filter(k => SIDE[k]).map(k => SIDE[k]).join(''); let dr = clamp(w * .045, 2.6, 5), sp = dr * 2.5, side = sd;
    const totW = () => 6 * sp + sp * .6 + (n8 ? sp * 1.2 : 0) + (side ? side.length * dr * 1.7 + 6 : 0); while (totW() > w - 10 && dr > 2.6) { dr -= .2; sp = dr * 2.5; } if (totW() > w - 10) side = '';
    const tot = 6 * sp + sp * .6 + (n8 ? sp * 1.2 : 0), sx = cx - (tot + (side ? side.length * dr * 1.7 + 6 : 0)) / 2 + (n8 ? sp * 1.2 : 0) + sp / 2, yy = y + h * .8;
    if (n8) { g.font = `700 ${Math.round(dr * 2.6)}px SB,sans-serif`; g.fillStyle = sub; g.fillText('8', sx - sp * 1.1, yy + .5); }
    MAIN.forEach((k, i) => { const xx = sx + i * sp + (i >= 3 ? sp * .6 : 0); g.beginPath(); g.arc(xx, yy, dr, 0, 7); if (f.includes(k)) { g.fillStyle = amber ? '#1d1712' : '#e9e2d6'; g.fill(); } else { g.strokeStyle = sub; g.lineWidth = 1.2; g.stroke(); } });
    if (side) { g.font = `700 ${Math.round(dr * 2.3)}px SB,sans-serif`; g.fillStyle = sub; g.textAlign = 'left'; g.fillText('+' + side, sx + 6 * sp + sp * .3 - sp / 2 + 2, yy + .5); g.textAlign = 'center'; } } }
/* 매 장면: o = { snd: 지금 나는 음|null, held: 누르는 칸 음|null, want, next, cue: {m,lead}, peek: 운지 보기 음, amp: 소리 크기(0~1), t } */
export function draw(g, r, o) { const B = SB, key = B.ver + '|' + W + 'x' + H + '|' + r;
  if (key != STK || !ST) { ST = buildStatic(r); STK = key; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ST, 0, 0); g.restore();
  /* 창 단추 글자(지금 창) */ { const cur = WINS.indexOf(B.win); for (const s of B.tog) { const on = s.i == cur; if (on) { g.fillStyle = '#4a4540'; rr(g, s.x + 3, s.y + 3, s.w - 6, s.h - 6, (s.h - 6) / 2); g.fill(); }
    g.font = '700 13px SB,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fffaf2' : 'rgba(214,204,190,.66)'; g.fillText(s.i ? '높은 음' : '낮은 음', s.x + s.w / 2, s.y + s.h / 2 + .5); } }
  for (const t of B.tiles) { const w = o.want == t.m, on = o.held == t.m || o.snd == t.m; if (w) tileBase(g, t, 2); else if (on) tileBase(g, t, 1); else if (o.peek == t.m) { g.strokeStyle = 'rgba(241,196,106,.9)'; g.lineWidth = 2; rr(g, t.x + 1, t.y + 1, t.w - 2, t.h - 2, 10); g.stroke(); }
    if (w) { const ph = (o.t * .9) % 1; g.strokeStyle = `rgba(241,196,106,${.7 * (1 - ph)})`; g.lineWidth = 3; rr(g, t.x - 9 * ph, t.y - 9 * ph, t.w + 18 * ph, t.h + 18 * ph, 10 + 9 * ph); g.stroke(); if (on) { g.strokeStyle = 'rgba(255,250,240,.9)'; g.lineWidth = 2; rr(g, t.x + 2, t.y + 2, t.w - 4, t.h - 4, 9); g.stroke(); } } }
  const nt = o.next != null && o.next != o.want ? tileOf(o.next) : null; if (nt) { g.setLineDash([6, 5]); g.strokeStyle = 'rgba(241,196,106,.8)'; g.lineWidth = 2; rr(g, nt.x + 2, nt.y + 2, nt.w - 4, nt.h - 4, 10); g.stroke(); g.setLineDash([]); }
  const ct = o.cue ? tileOf(o.cue.m) : null; if (ct) { const L = clamp(o.cue.lead / 1.5, 0, 1), d = L * Math.min(ct.w, ct.h) * .55; g.strokeStyle = `rgba(250,214,140,${.95 - .45 * L})`; g.lineWidth = 3; rr(g, ct.x - d, ct.y - d, ct.w + 2 * d, ct.h + 2 * d, 10 + d * .5); g.stroke(); }
  /* 소리가 나면 벨에서 옅은 물결 */ if (o.amp > .05) { const b = B.bell; for (let i = 0; i < 3; i++) { const ph = ((o.t * 1.1) + i / 3) % 1, rr2 = b.r * (1 + ph * .9); g.strokeStyle = `rgba(255,236,190,${(1 - ph) * .28 * o.amp})`; g.lineWidth = 2; g.beginPath(); g.ellipse(b.x, b.y - ph * b.r * .5, rr2, rr2 * .32, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } }
}
