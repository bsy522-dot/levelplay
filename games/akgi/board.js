// 바이올린 연주판 — 회장님이 고르신 옛 '나'(7월 판) 배치를 잇고 그림은 새로 그린다
//  왼손: 손가락 자리 = 솔·레·라·미 네 줄(왼쪽부터) × 반음 일곱 칸. 칸 이름은 줄 위의 동그란 자리에, 손가락 번호는 판 왼쪽에 한 번만
//  오른손: 아래 왼쪽 축에서 퍼지는 부채꼴 네 칸 = 활 기울기. 손이 높으면 굵은 솔 줄, 낮으면 가는 미 줄(진짜 바이올린과 같다)
//  칸은 손가락 굵기에 맞춘다
import { W as SW, H as SH, clamp } from './base.js';
/* 판 자리 크기(바이올린을 세워 본 방향). 가로 화면이면 판을 통째로 돌려 그린다 — 손가락 왼쪽, 활 오른쪽 */
let W = 390, H = 844;
import * as TU from './tunes.js';

export const OPEN = [55, 62, 69, 76], KO = ['솔', '레', '라', '미'], EN = ['G', 'D', 'A', 'E'];
/* 칸 자리와 몸통 자리(화면 px). fB·fT = 줄받침·줄걸이틀에서 줄 사이가 지판 위의 몇 배로 좁아지나(멀리 보이는 몸통)
   fan = 활 부채꼴: 축(px,py), 맨 위 선의 각 a0, 한 칸의 각 d, 먼 끝까지의 길이 R */
export const BL = { on: 0, top: 46, gx0: 22, gx1: 250, cw: 57, gy0: 72, S: 58, gy1: 480, by0: 480, bh: 213, cx: 136, yE: 484, yb: 650, yt: 680, HW: 110, fB: .78, fT: .62, ver: 0, fan: { px: -30, py: 590, a0: .4, d: .17, R: 370 } };
const LAB = 20;
/* o.rot = 가로 화면(판을 돌림), o.top = 판 위쪽에 비울 몫, o.right = 판 오른쪽에 비울 몫(돌렸을 때 화면 위 제목 줄) */
export function layout(o = {}) {
  const B = BL, rot = !!o.rot, top = o.top ?? 46, right = o.right ?? 0; B.rot = rot; W = rot ? SH : SW; H = rot ? SW : SH; B.W = W; B.H = H; B.top = top; B.right = right;
  /* 세로 화면: 지판은 왼쪽 4분의 3, 오른쪽 빈 기둥은 활 부채꼴이 올라올 자리. 태블릿에서도 칸은 112px 까지만 */
  const room = (rot ? W - right - 6 : W * .76) - LAB, cw = Math.min(112, room / 4); B.cw = cw; B.gx0 = LAB + Math.round((room - 4 * cw) / 2); B.gx1 = B.gx0 + 4 * cw;
  const body = Math.round(H * (rot ? .36 : .31)); B.gy0 = top + (rot ? 40 : 26); B.S = clamp(Math.floor((H - B.gy0 - body) / 7), 40, 104); const extra = H - B.gy0 - 7 * B.S - body; if (extra > 8) B.gy0 += Math.round(extra * .35);
  B.gy1 = B.gy0 + 7 * B.S; B.by0 = B.gy1; B.bh = H - B.by0; B.cx = (B.gx0 + B.gx1) / 2; B.yE = B.by0 + 4; B.yb = B.by0 + B.bh * .84; B.yt = B.by0 + B.bh * .95;
  const px = -W * .09, py = B.by0 + B.bh * .53, xr = W - right, t0 = Math.atan2(py - B.by0 - 3, B.gx1 - px), t1 = Math.atan2(H - 5 - py, xr - px), all = Math.min(t0 + t1, 1.1); B.fan = { px, py, a0: (t0 - t1 + all) / 2, d: all / 4, R: xr - px };
  B.HW = Math.min(W * .36, B.bh * .5, 1.05 * B.cw * 2 + 40); B.ver++; return B;
}
/* ---------- 활 부채꼴 ---------- */
export const fanA = (x, y) => Math.atan2(BL.fan.py - y, x - BL.fan.px), fanR = (x, y) => Math.hypot(x - BL.fan.px, y - BL.fan.py);
/* 각 → 줄(0=솔 … 3=미, 소수까지) */
export const fanS = a => (BL.fan.a0 - a) / BL.fan.d;
export const midA = s => BL.fan.a0 - BL.fan.d * (s + .5);
const pol = (r, a) => [BL.fan.px + r * Math.cos(a), BL.fan.py - r * Math.sin(a)];
/* 활 자리인가: 몸통 전체와, 지판 오른쪽으로 올라온 부채꼴 */
export const inFan = (x, y) => y >= BL.by0 + 3 || (x > BL.gx1 + 8 && fanA(x, y) < BL.fan.a0 + .16);
/* 활 선이 줄 s 를 지나는 곳 */
export function touchP(s, a) { const F = BL.fan; let x = BL.cx, y = F.py; for (let i = 0; i < 6; i++) { y = F.py - Math.tan(a) * (x - F.px); x = strX(s, y); } return { x, y: F.py - Math.tan(a) * (x - F.px), r: (x - F.px) / Math.cos(a) }; }
/* 활 1cm 가 화면 몇 px 인가 */ export const PPC = () => .9 * Math.min(W, 420) / 61;
/* 그 줄을 그을 자리(부채꼴 칸 가운데)와 내림활 방향 */
export const bowC = s => { const a = midA(s), [x, y] = pol(BL.fan.R * .74, a); return { x, y, dx: Math.cos(a), dy: -Math.sin(a) }; };
/* 판 자리 ↔ 화면 자리. 가로 화면: 판의 위(줄감개 쪽) = 화면 왼쪽, 판의 왼쪽(솔 줄) = 화면 아래 */
export const XF = r => BL.rot ? [0, -r, r, 0, 0, r * W] : [r, 0, 0, r, 0, 0];
export const scr = (u, v) => BL.rot ? { x: v, y: W - u } : { x: u, y: v };
export const loc = (x, y) => BL.rot ? [W - y, x] : [x, y];
export const scrR = q => BL.rot ? { x: q.y, y: W - q.x - q.w, w: q.h, h: q.w } : { ...q };
/* 글자는 언제나 똑바로: 판을 돌려 그려도 글자만 다시 세운다. dx·dy = 화면 기준으로 비켜 쓰기 */
const T = (g, s, x, y, dx = 0, dy = 0) => { if (BL.rot) { g.save(); g.translate(x - dy, y + dx); g.rotate(Math.PI / 2); g.fillText(s, 0, 0); g.restore(); } else g.fillText(s, x + dx, y + dy); };
/* 음 이름: '파#' 의 #·♭ 은 작게 위로 붙여 쓰고, 세로 판에서는 줄 왼쪽에서 줄과 떨어지게(오른쪽 끝 = 줄 - 9px) */
function nameDraw(g, tx, x, y, px, wt, col, ddx = 0, ddy = 0) { const m = /^(.+?)([#♭])$/.exec(tx), base = m ? m[1] : tx, acc = m ? m[2] : '', fa = `${wt} ${Math.round(px * .6)}px ${wt == 900 ? 'BB' : 'SB'},sans-serif`, fb = `${wt} ${px}px ${wt == 900 ? 'BB' : 'SB'},sans-serif`;
  g.font = fb; const bw = g.measureText(base).width; g.font = fa; const aw = acc ? g.measureText(acc).width + 1 : 0, tw = bw + aw, cx = x;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.font = fb; T(g, base, cx, y, ddx - tw / 2 + bw / 2, 1 + ddy); if (acc) { g.font = fa; T(g, acc, cx, y, ddx + tw / 2 - aw / 2, 1 + ddy - px * .32); } }
const fS = y => { const B = BL; if (y <= B.yE) return 1; if (y <= B.yb) return 1 - (1 - B.fB) * (y - B.yE) / (B.yb - B.yE); if (y <= B.yt) return B.fB - (B.fB - B.fT) * (y - B.yb) / (B.yt - B.yb); return B.fT; };
/* 줄 s 가 화면 높이 y 에서 지나는 x */
export const strX = (s, y) => BL.cx + (s - 1.5) * BL.cw * fS(y);
export const cellP = (s, k) => k > 0 ? { x: BL.gx0 + BL.cw * (s + .5), y: BL.gy0 + BL.S * (k - .5) } : bowC(s);
/* 손가락이 닿은 곳 → 가장 가까운 칸(빗나가도 가까운 칸). 지판에는 빈 줄 자리가 없다 */
export function pick(x, y) { const B = BL; if (y < B.gy0 - 16 || y > B.gy1 + 3 || x < B.gx0 - LAB || x > B.gx1 + 8) return null;
  return { s: clamp(Math.floor((x - B.gx0) / B.cw), 0, 3), k: clamp(Math.floor((y - B.gy0) / B.S) + 1, 1, 7) }; }
/* 칸 안에서 손가락이 위아래로 얼마나 비켜 있나(-.5~.5) — 짚은 채 미끄러지면 음이 미끄러진다 */
export const kCont = y => (y - BL.gy0) / BL.S + .5;
/* 첫 자리(1번 자리) 손가락 모양: 1번 = 2칸, 2번 = 4칸(높은 2), 3번 = 5칸, 4번 = 7칸 — 처음 배우는 사람에게 이 칸만 진하게 */
export const FIRST = new Set([2, 4, 5, 7]);
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(20261227);
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* ---------- 몸통 윤곽(오른쪽 반, cx 기준 dx) — 위 어깨 → 위 모서리 → 허리(C) → 아래 모서리 → 아래 몸통 ---------- */
function bodyPath(g, side) { const B = BL, c = B.cx, Hw = B.HW, y0 = B.by0, h = B.bh, X = dx => c + side * dx;
  const ub = 1.5 * Hw, c1 = [1.2 * Hw, y0 + .31 * h], wy = y0 + .5 * h, c2 = [1.24 * Hw, y0 + .73 * h], lb = 1.7 * Hw;
  g.moveTo(X(2.05 * B.cw), y0 - 2); g.bezierCurveTo(X(2.4 * B.cw), y0 - 2, X(ub), y0 + .02 * h, X(ub), y0 + .12 * h);
  g.bezierCurveTo(X(ub), y0 + .2 * h, X(1.25 * Hw), y0 + .25 * h, X(c1[0]), c1[1]);
  g.bezierCurveTo(X(1.04 * Hw), c1[1] - .025 * h, X(.97 * Hw), wy - .13 * h, X(Hw), wy); g.bezierCurveTo(X(1.02 * Hw), wy + .13 * h, X(1.06 * Hw), c2[1] + .025 * h, X(c2[0]), c2[1]);
  g.bezierCurveTo(X(1.27 * Hw), c2[1] + .06 * h, X(lb), y0 + .84 * h, X(lb), y0 + 1.1 * h); }
function bodyOutline(g) { const B = BL; g.beginPath(); bodyPath(g, 1); g.lineTo(B.cx + 2 * B.HW, H + 40); g.lineTo(B.cx - 2 * B.HW, H + 40);
  /* 왼쪽 반은 아래에서 위로 */ g.lineTo(B.cx - 1.7 * B.HW, B.by0 + 1.1 * B.bh); leftUp(g); g.closePath(); }
function leftUp(g) { const B = BL, c = B.cx, Hw = B.HW, y0 = B.by0, h = B.bh, X = dx => c - dx, ub = 1.5 * Hw, wy = y0 + .5 * h, lb = 1.7 * Hw;
  g.bezierCurveTo(X(lb), y0 + .84 * h, X(1.27 * Hw), y0 + .79 * h, X(1.24 * Hw), y0 + .73 * h); g.bezierCurveTo(X(1.06 * Hw), y0 + .755 * h, X(1.02 * Hw), wy + .13 * h, X(Hw), wy);
  g.bezierCurveTo(X(.97 * Hw), wy - .13 * h, X(1.04 * Hw), y0 + .285 * h, X(1.2 * Hw), y0 + .31 * h); g.bezierCurveTo(X(1.25 * Hw), y0 + .25 * h, X(ub), y0 + .2 * h, X(ub), y0 + .12 * h);
  g.bezierCurveTo(X(ub), y0 + .02 * h, X(2.4 * BL.cw), y0 - 2, X(2.05 * BL.cw), y0 - 2); }
/* ---------- f 구멍: 위 눈(안쪽) → S 자 줄기 → 아래 눈(바깥쪽), 가운데 홈 ---------- */
function fHole(g, side) { const B = BL, c = B.cx, Hw = B.HW, yU = B.yb - B.bh * .24, yL = B.yb + B.bh * .19, xU = .66 * Hw, xL = .86 * Hw, A = Hw * .06, N = 40, Lp = [], Rp = [];
  const P = t => { const x = xU + (xL - xU) * t + A * Math.sin(2 * Math.PI * t), y = yU + (yL - yU) * t; return [c + side * x, y]; };
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = P(t), [x2, y2] = P(Math.min(1, t + .01)), [x1, y1] = P(Math.max(0, t - .01)); let nx = -(y2 - y1), ny = x2 - x1; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    let w = .7 + 2.1 * Math.pow(Math.sin(Math.PI * t), .8); if (Math.abs(t - .5) < .03) w += 1.5; Lp.push([x - nx * w, y - ny * w]); Rp.push([x + nx * w, y + ny * w]); }
  const [ux, uy] = P(0), [lx, ly] = P(1); return { poly: [...Lp, ...Rp.reverse()], eyes: [[ux, uy, Hw * .042], [lx, ly, Hw * .052]] };
}
/* ---------- 바탕 그림(한 번 그려 두고 매 장면 복사) ---------- */
let ST = null, STv = -1, STk = '';
function spruce(g) { const B = BL, c = B.cx, top = B.by0 - 4, bot = H + 4, fG = y => 1 - .22 * (y - B.by0) / B.bh;
  const bg = g.createLinearGradient(0, top, 0, bot); bg.addColorStop(0, '#c2742f'); bg.addColorStop(.5, '#b0602a'); bg.addColorStop(1, '#9c4f22'); g.fillStyle = bg; g.fillRect(0, top, W, bot - top);
  /* 결: 가운데 이음매에서 바깥으로 갈수록 넓어지는 나이테 */
  for (const sd of [-1, 1]) { let xi = 1.2; while (xi < W * 1.3) { const sp = 2.1 + xi * .011 + rnd() * 1.4, dark = .16 + rnd() * .22, wv = rnd() * 6.28, lw = .5 + rnd() * .7;
      g.strokeStyle = `rgba(74,26,6,${dark})`; g.lineWidth = lw; g.beginPath(); for (let y = top; y <= bot; y += 9) { const x = c + sd * xi * fG(y) + Math.sin(y * .021 + wv) * .5; y == top ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      if (rnd() < .5) { g.strokeStyle = `rgba(255,214,150,${.05 + rnd() * .06})`; g.lineWidth = sp * .35; g.beginPath(); for (let y = top; y <= bot; y += 9) { const x = c + sd * (xi + sp * .5) * fG(y); y == top ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      xi += sp; } }
  /* 은결(가로로 짧게 비치는 무늬)과 니스 얼룩 */
  for (let i = 0; i < 220; i++) { const x = rnd() * W, y = top + rnd() * (bot - top), l = 3 + rnd() * 10; g.strokeStyle = `rgba(255,226,170,${.04 + rnd() * .06})`; g.lineWidth = .8 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (rnd() - .5) * 1.5); g.stroke(); }
  for (let i = 0; i < 14; i++) { const x = rnd() * W, y = top + rnd() * (bot - top), r = 20 + rnd() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rnd() < .5 ? '96,34,8' : '255,200,120'},${.05 + rnd() * .05})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  /* 니스 빛: 왼쪽 위에서 오는 빛 — 둥근 앞판의 왼쪽 비탈이 밝고 오른쪽이 어둡다 */
  const lg = g.createLinearGradient(c - 1.6 * B.HW, 0, c + 1.6 * B.HW, 0); lg.addColorStop(0, 'rgba(60,18,2,.38)'); lg.addColorStop(.28, 'rgba(255,214,150,.13)'); lg.addColorStop(.45, 'rgba(255,214,150,.04)'); lg.addColorStop(.72, 'rgba(60,18,2,.1)'); lg.addColorStop(1, 'rgba(40,10,0,.45)'); g.fillStyle = lg; g.fillRect(0, top, W, bot - top);
  for (const [x, y, r, a] of [[c - .55 * B.HW, B.by0 + .16 * B.bh, B.HW * .75, .2], [c - .62 * B.HW, B.by0 + .95 * B.bh, B.HW * .8, .16], [c - .2 * B.HW, B.by0 + .6 * B.bh, B.HW * .35, .07]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,232,190,${a})`); gr.addColorStop(1, 'rgba(255,232,190,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
function ebony(g, x0, y0, x1, y1) { const w = x1 - x0; const bg = g.createLinearGradient(x0, 0, x1, 0); bg.addColorStop(0, '#0c0a09'); bg.addColorStop(.1, '#191513'); bg.addColorStop(.42, '#211b17'); bg.addColorStop(.62, '#1a1512'); bg.addColorStop(.92, '#120f0d'); bg.addColorStop(1, '#080706'); g.fillStyle = bg; g.fillRect(x0, y0, w, y1 - y0);
  /* 흑단 결: 아주 옅은 갈색 줄과 숨구멍 */
  for (let i = 0; i < 90; i++) { const x = x0 + rnd() * w, a = .03 + rnd() * .07, wv = rnd() * 6.28; g.strokeStyle = rnd() < .6 ? `rgba(120,86,60,${a})` : `rgba(0,0,0,${a * 2})`; g.lineWidth = .4 + rnd() * 1.6; g.beginPath(); for (let y = y0; y <= y1; y += 12) { const xx = x + Math.sin(y * .012 + wv) * 1.2; y == y0 ? g.moveTo(xx, y) : g.lineTo(xx, y); } g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${.15 + rnd() * .2})`; g.fillRect(x0 + rnd() * w, y0 + rnd() * (y1 - y0), .7, 1.6 + rnd() * 2.4); }
  /* 둥근 지판 등의 윤기(왼쪽 위 빛) */ const sh = g.createLinearGradient(x0, 0, x1, 0); sh.addColorStop(0, 'rgba(255,240,220,0)'); sh.addColorStop(.3, 'rgba(255,240,220,.05)'); sh.addColorStop(.36, 'rgba(255,240,220,.1)'); sh.addColorStop(.42, 'rgba(255,240,220,.04)'); sh.addColorStop(.6, 'rgba(255,240,220,0)'); g.fillStyle = sh; g.fillRect(x0, y0, w, y1 - y0);
  g.fillStyle = 'rgba(255,240,220,.12)'; g.fillRect(x0, y0, 1, y1 - y0); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x1 - 1.5, y0, 1.5, y1 - y0); }
function buildStatic(r, nm) { const B = BL, c = ST || mk(1, 1); if (c.width != Math.round(SW * r) || c.height != Math.round(SH * r)) { c.width = Math.round(SW * r); c.height = Math.round(SH * r); } const g = c.getContext('2d'); g.setTransform(...XF(r)); g.clearRect(0, 0, W, H);
  /* 무채색 바탕 */ const bg = g.createRadialGradient(B.cx, H * .45, 40, B.cx, H * .45, H * .75); bg.addColorStop(0, '#24221f'); bg.addColorStop(1, '#121110'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  /* 몸통: 그림자 → 가문비 앞판 → 테두리 → 상감 → f 구멍 */
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 22; g.shadowOffsetY = 6; bodyOutline(g); g.fillStyle = '#5a2810'; g.fill(); g.restore();
  const bc = mk(c.width, c.height), bg2 = bc.getContext('2d'); bg2.setTransform(...XF(r)); spruce(bg2);
  /* 가장자리 골(테두리 안쪽이 살짝 꺼짐) */ bg2.save(); bodyOutline(bg2); bg2.clip(); bg2.lineJoin = 'round'; for (const [lw, a] of [[46, .1], [30, .12], [16, .16]]) { bg2.strokeStyle = `rgba(48,14,2,${a})`; bg2.lineWidth = lw; bodyOutline(bg2); bg2.stroke(); }
  /* 상감(검정·흰·검정 세 겹 띠, 가장자리에서 6px 안쪽) */ const band = (d0, d1, col) => { const t = mk(c.width, c.height), tg = t.getContext('2d'); tg.setTransform(...XF(r)); tg.lineJoin = 'round'; tg.strokeStyle = col; tg.lineWidth = 2 * d1; bodyOutline(tg); tg.stroke(); tg.globalCompositeOperation = 'destination-out'; tg.lineWidth = 2 * d0; bodyOutline(tg); tg.stroke(); bg2.save(); bg2.setTransform(1, 0, 0, 1, 0, 0); bg2.drawImage(t, 0, 0); bg2.restore(); };
  band(5.2, 6.4, 'rgba(22,10,4,.92)'); band(6.4, 7.3, 'rgba(226,200,150,.85)'); band(7.3, 8.5, 'rgba(22,10,4,.92)');
  /* 테두리 둥근 날의 빛 */ band(1.2, 2.4, 'rgba(255,220,170,.22)'); band(0, 1.1, 'rgba(30,10,2,.7)'); bg2.restore();
  for (const sd of [-1, 1]) { const f = fHole(bg2, sd); bg2.save(); bg2.beginPath(); f.poly.forEach(([x, y], i) => i ? bg2.lineTo(x, y) : bg2.moveTo(x, y)); bg2.closePath(); for (const [x, y, rr2] of f.eyes) { bg2.moveTo(x + rr2, y); bg2.arc(x, y, rr2, 0, 7); }
    bg2.shadowColor = 'rgba(255,214,160,.35)'; bg2.shadowOffsetX = -.8; bg2.shadowOffsetY = -.8; bg2.shadowBlur = 0; bg2.fillStyle = '#0d0604'; bg2.fill('nonzero'); bg2.shadowColor = 'transparent'; bg2.strokeStyle = 'rgba(40,14,4,.9)'; bg2.lineWidth = .8; bg2.stroke(); bg2.restore(); }
  g.save(); bodyOutline(g); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bc, 0, 0); g.restore();
  /* 줄걸이틀(흑단) — 줄받침 아래 */ { const yt = B.yt, hw = B.cw * B.fT * 1.5 + 13, g2 = g; g2.save(); g2.shadowColor = 'rgba(0,0,0,.55)'; g2.shadowBlur = 12; g2.shadowOffsetX = 5; g2.shadowOffsetY = 7; g2.beginPath(); g2.moveTo(B.cx - hw, yt + 10); g2.quadraticCurveTo(B.cx - hw, yt - 3, B.cx - hw + 12, yt - 4); g2.lineTo(B.cx + hw - 12, yt - 4); g2.quadraticCurveTo(B.cx + hw, yt - 3, B.cx + hw, yt + 10); g2.lineTo(B.cx + hw * .7, H + 30); g2.lineTo(B.cx - hw * .7, H + 30); g2.closePath(); g2.fillStyle = '#100c0a'; g2.fill(); g2.restore();
    g2.save(); g2.clip(); ebony(g2, B.cx - hw, yt - 4, B.cx + hw, H + 30); const rg = g2.createLinearGradient(B.cx - hw, 0, B.cx + hw, 0); rg.addColorStop(0, 'rgba(0,0,0,.4)'); rg.addColorStop(.45, 'rgba(255,240,220,.07)'); rg.addColorStop(.55, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,.45)'); g2.fillStyle = rg; g2.fillRect(B.cx - hw, yt - 4, 2 * hw, H - yt + 34); g2.restore();
    /* 줄 거는 턱(뼈) */ g2.fillStyle = '#d8c7a6'; rr(g2, B.cx - hw + 10, yt + 2, 2 * hw - 20, 4, 2); g2.fill(); g2.fillStyle = 'rgba(80,60,30,.5)'; g2.fillRect(B.cx - hw + 10, yt + 5, 2 * hw - 20, 1);
    /* 미 줄 미세 조율기(니켈) */ const fx = strX(3, yt) + 1, fy = yt + 16; g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 4; g2.shadowOffsetX = 2; g2.shadowOffsetY = 3; const mg = g2.createLinearGradient(fx - 6, 0, fx + 6, 0); mg.addColorStop(0, '#6d6a66'); mg.addColorStop(.4, '#e9e6e1'); mg.addColorStop(1, '#55524e'); g2.fillStyle = mg; rr(g2, fx - 5, fy - 10, 10, 26, 4); g2.fill(); g2.restore(); const kg = g2.createRadialGradient(fx - 1.5, fy + 18, .5, fx, fy + 20, 6); kg.addColorStop(0, '#fbfaf8'); kg.addColorStop(.5, '#a9a6a1'); kg.addColorStop(1, '#4a4743'); g2.fillStyle = kg; g2.beginPath(); g2.arc(fx, fy + 20, 5.5, 0, 7); g2.fill(); }
  /* 지판(흑단) — 줄받이(너트)에서 몸통 위까지. 끝은 살짝 둥글게 */
  { const x0 = B.gx0, x1 = B.gx1, y0 = B.gy0 - 8, y1 = B.yE; g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16; g.shadowOffsetX = 3; g.shadowOffsetY = 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y1 - 4); g.quadraticCurveTo(B.cx, y1 + 6, x0, y1 - 4); g.closePath(); g.fillStyle = '#100d0b'; g.fill(); g.restore();
    g.save(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y1 - 4); g.quadraticCurveTo(B.cx, y1 + 6, x0, y1 - 4); g.closePath(); g.clip(); ebony(g, x0, y0, x1, y1 + 8); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y1 - 5); g.quadraticCurveTo(B.cx, y1 + 5, x1, y1 - 5); g.stroke(); g.restore();
    /* 칸 사이 가는 금(반음 한 칸) */ for (let k = 1; k < 7; k++) { const y = B.gy0 + k * B.S; g.fillStyle = 'rgba(255,244,228,.055)'; g.fillRect(x0 + 6, y - .5, x1 - x0 - 12, 1); }
    /* 줄감개 통(단풍나무 벽 사이 어두운 홈) — 줄이 너트를 넘어 이 안으로 들어간다 */ const py0 = B.top - 4, a0 = x0 + 10, a1 = x1 - 10, b0 = x0 + 34, b1 = x1 - 34; g.beginPath(); g.moveTo(a0, y0 + 1); g.lineTo(b0, py0); g.lineTo(b1, py0); g.lineTo(a1, y0 + 1); g.closePath(); const pv = g.createLinearGradient(0, py0, 0, y0); pv.addColorStop(0, '#5a2510'); pv.addColorStop(1, '#2a0f05'); g.fillStyle = pv; g.fill();
    const iw = 9; g.beginPath(); g.moveTo(a0 + iw, y0 + 1); g.lineTo(b0 + iw, py0); g.lineTo(b1 - iw, py0); g.lineTo(a1 - iw, y0 + 1); g.closePath(); const iv = g.createLinearGradient(0, py0, 0, y0); iv.addColorStop(0, '#0a0503'); iv.addColorStop(1, '#170a05'); g.fillStyle = iv; g.fill();
    for (const [xa, xb, sd] of [[a0, b0, 1], [a1, b1, -1]]) { const wg = g.createLinearGradient(xa, 0, xa + sd * iw, 0); wg.addColorStop(0, 'rgba(255,190,130,.28)'); wg.addColorStop(1, 'rgba(255,190,130,0)'); g.fillStyle = wg; g.beginPath(); g.moveTo(xa, y0 + 1); g.lineTo(xb, py0); g.lineTo(xb + sd * iw, py0); g.lineTo(xa + sd * iw, y0 + 1); g.closePath(); g.fill(); }
    const ng = g.createLinearGradient(0, B.gy0 - 9, 0, B.gy0); ng.addColorStop(0, '#f1e6cf'); ng.addColorStop(.6, '#d9c8a6'); ng.addColorStop(1, '#a89676'); g.fillStyle = ng; rr(g, x0 - 1, B.gy0 - 9, x1 - x0 + 2, 8, 2); g.fill(); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x0, B.gy0 - 1, x1 - x0, 2); }
  /* 줄받침(단풍나무) — 위에서 본 얇은 띠와 발, 그림자 */
  { const yb = B.yb, hw = B.cw * B.fB * 1.5 + 16; g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(30,8,0,.55)'; rr(g, B.cx - hw + 8, yb + 3, 2 * hw, 12, 5); g.fill(); g.restore(); g.filter = 'none';
    for (const sd of [-1, 1]) { const fx = B.cx + sd * (hw - 13); const fg = g.createLinearGradient(0, yb - 7, 0, yb + 7); fg.addColorStop(0, '#c99c62'); fg.addColorStop(1, '#8a6232'); g.fillStyle = fg; rr(g, fx - 10, yb - 6, 20, 13, 3); g.fill(); }
    const ar = x => 4 * (1 - ((x - B.cx) / hw) ** 2), N = 30, top = [], bot = []; for (let i = 0; i <= N; i++) { const x = B.cx - hw + 2 * hw * i / N; top.push([x, yb - 5 - ar(x)]); bot.push([x, yb + 4 - ar(x) * .5]); }
    const mg = g.createLinearGradient(0, yb - 9, 0, yb + 4); mg.addColorStop(0, '#f6e2b8'); mg.addColorStop(.25, '#e6c690'); mg.addColorStop(1, '#a87c48'); g.fillStyle = mg; g.beginPath(); [...top, ...bot.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    g.fillStyle = 'rgba(140,92,44,.32)'; for (let i = 0; i < 40; i++) { const x = B.cx - hw + 6 + rnd() * (2 * hw - 12); g.fillRect(x, yb - 2 - ar(x) + rnd() * 4, 2 + rnd() * 4, .8); }
    g.strokeStyle = 'rgba(255,248,230,.85)'; g.lineWidth = 1.2; g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = 1; g.beginPath(); bot.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  /* 줄 그림자(지판 위 3px, 몸통 위로 갈수록 줄이 높아 그림자가 멀어진다) */
  g.save(); g.filter = 'blur(1.6px)'; for (let s = 0; s < 4; s++) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = GA[s] * .9; g.beginPath(); g.moveTo(strX(s, B.gy0) + 3, B.gy0 + 2); g.lineTo(strX(s, B.yE) + 3, B.yE + 2); g.stroke(); } g.filter = 'blur(3px)'; for (let s = 0; s < 4; s++) { g.strokeStyle = 'rgba(25,6,0,.4)'; g.lineWidth = GA[s]; g.beginPath(); g.moveTo(strX(s, B.yE) + 4, B.yE + 8); g.lineTo(strX(s, B.yb) + 9, B.yb + 9); g.lineTo(strX(s, B.yt) + 5, B.yt + 6); g.stroke(); } g.restore(); g.filter = 'none';
  /* 부채꼴: 활이 지나는 네 칸을 가르는 가는 빛줄기 */ { const F = B.fan, R = F.R * 1.5; g.save(); g.beginPath(); g.rect(0, 0, W - B.right, H); g.clip(); g.beginPath(); g.moveTo(F.px, F.py); g.lineTo(...pol(R, F.a0)); g.lineTo(...pol(R, F.a0 - 4 * F.d)); g.closePath(); const fg = g.createRadialGradient(F.px, F.py, F.R * .2, F.px, F.py, F.R); fg.addColorStop(0, 'rgba(10,6,3,.05)'); fg.addColorStop(1, 'rgba(10,6,3,.42)'); g.fillStyle = fg; g.fill();
    for (let i = 0; i <= 4; i++) { const a = F.a0 - i * F.d, [x, y] = pol(R, a), lg = g.createLinearGradient(F.px, F.py, x, y); lg.addColorStop(0, 'rgba(255,244,224,.05)'); lg.addColorStop(.6, 'rgba(255,244,224,.42)'); lg.addColorStop(1, 'rgba(255,244,224,.5)'); g.strokeStyle = lg; g.lineWidth = i && i < 4 ? 1.4 : .9; g.beginPath(); g.moveTo(F.px, F.py); g.lineTo(x, y); g.stroke(); } g.restore();
  }
  /* 줄감개 쪽 줄 이름, 손가락 번호(판 왼쪽에 한 번씩), 칸 이름 */
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let s = 0; s < 4; s++) { g.font = '600 11px SB,sans-serif'; g.fillStyle = 'rgba(226,218,206,.8)'; T(g, nm.nm == 1 ? TU.nm(OPEN[s], 2) : nm.nm == 2 && !B.rot ? KO[s] + ' ' + TU.nm(OPEN[s], 2) : KO[s], strX(s, B.gy0), B.gy0 - 17); }
  if (nm.fing !== false) for (const k of FIRST) { g.font = '600 13px SB,sans-serif'; g.fillStyle = 'rgba(206,196,182,.8)'; T(g, TU.V_FING[k], B.gx0 - 10, B.gy0 + B.S * (k - .5), 0, 1); }
  return c;
}
/* 줄 굵기(px)와 빛깔: 솔 = 은 감은 줄, 레 = 은, 라 = 알루미늄, 미 = 쇠줄 */
const GA = [3.3, 2.7, 2.2, 1.5], SC = [['#5b5853', '#c9c4bc', '#f4f1ec'], ['#55524d', '#bdb8b0', '#efebe4'], ['#5e5c59', '#cfcbc5', '#f7f5f1'], ['#6a5f48', '#d8cfb6', '#fffaf0']];
/* 이름표만 따로 그려 둔 겹: 줄 위에 얹는다(줄이 글자를 가르지 않게) */
let TP = null; function buildTop(r, nm) { const c = TP || mk(1, 1); c.width = Math.round(SW * r); c.height = Math.round(SH * r); const g = c.getContext('2d'); g.setTransform(...XF(r));
  for (let s = 0; s < 4; s++) { badge(g, s, 0, nm.nm); for (let k = 1; k <= 7; k++) { const p = cellP(s, k), m = OPEN[s] + k; disc(g, p.x, p.y, m, nm.nm, (nm.hot ? nm.hot.has(m) : FIRST.has(k)) ? 1 : 0); } } return c; }
/* 지금 나는 음을 지판 오른쪽 빈 기둥에 크게(세로 화면) */
function nowBig(g, m, sub, a) { const B = BL, x = (B.gx1 + W) / 2 + 2, y = B.gy0 + B.S * 1.3, w = W - B.gx1; if (B.rot || w < 64) return; const px = clamp(w * .36, 24, 56); g.globalAlpha = a; nameDraw(g, TU.nm(m), x, y, px, 900, '#f6efe2'); nameDraw(g, TU.nm(m, 2), x, y + px * .95, Math.round(px * .58), 900, '#eab553'); g.font = `600 ${Math.round(clamp(px * .36, 11, 16))}px SB,sans-serif`; g.fillStyle = 'rgba(214,204,190,.8)'; g.textAlign = 'center'; g.fillText(sub, x, y + px * 1.68); g.globalAlpha = 1; }
let NB = null;
/* 칸 이름표: 줄 위에 얹힌 뼈 빛 동그라미. kind 0 = 반음 칸(흐리게), 1 = 첫 자리 칸, 2 = 지금 누를 칸(호박색), 3 = 누르고 있는 칸 */
const discR = () => clamp(Math.min(BL.cw, BL.S) * .5 - 4, 16, 34);
function disc(g, x, y, m, mode, kind) { const R = discR() * (kind == 0 ? .84 : 1); g.save(); if (kind) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 2; } g.beginPath(); g.arc(x, y, R, 0, 7);
  if (kind) { const c = [0, ['#efe7d8', '#d3c7b2'], ['#f6cd77', '#dd9d34'], ['#fffdf8', '#efe6d6']][kind], lg = g.createRadialGradient(x - R * .3, y - R * .4, R * .1, x, y, R * 1.1); lg.addColorStop(0, c[0]); lg.addColorStop(1, c[1]); g.fillStyle = lg; } else g.fillStyle = 'rgba(44,39,35,.94)'; g.fill(); g.restore();
  g.lineWidth = 1; g.strokeStyle = kind ? 'rgba(60,40,20,.35)' : 'rgba(255,244,228,.16)'; g.beginPath(); g.arc(x, y, R - .5, 0, 7); g.stroke(); label(g, x, y, R, m, mode, kind ? '#241c15' : 'rgba(222,212,198,.72)'); }
/* 이름: 도레미 / G3 / 둘 다(위에 도레미, 아래에 작게 G3) */
function label(g, x, y, R, m, mode, col) { const ko = TU.nm(m), en = TU.nm(m, 2); if (mode == 2) { const px = Math.round(clamp(R * .78, 13, 24)); nameDraw(g, ko, x, y, px, 900, col, 0, -R * .2); g.globalAlpha *= .82; nameDraw(g, en, x, y, Math.round(clamp(R * .48, 9.5, 15)), 600, col, 0, R * .5); g.globalAlpha /= .82; }
  else nameDraw(g, mode ? en : ko, x, y, Math.round(clamp(R * (mode ? .76 : .92), 13, 28)), 900, col); }
/* 부채꼴 끝의 줄 이름표. on: 0 보통, 1 울리는 중, 2 그을 차례 */
const bdgR = () => clamp(BL.fan.R * BL.fan.d * .36, 15, 30);
function badge(g, s, on, mode) { const R = bdgR(), a = midA(s), [x, y] = pol(BL.fan.R - R - 7, a); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 7; g.shadowOffsetY = 2; g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = on == 2 ? '#eab553' : on ? '#fffaf0' : 'rgba(26,20,16,.86)'; g.fill(); g.restore(); g.strokeStyle = on ? 'rgba(255,255,255,.7)' : 'rgba(255,240,215,.5)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, R - .7, 0, 7); g.stroke(); label(g, x, y, R, OPEN[s], mode, on ? '#241c15' : '#f6efe2'); }
function wedge(g, s, fill) { const F = BL.fan, R = F.R * 1.5, a = F.a0 - s * F.d; g.save(); g.beginPath(); g.rect(0, 0, W - BL.right, H); g.clip(); g.beginPath(); g.moveTo(F.px, F.py); g.lineTo(...pol(R, a)); g.lineTo(...pol(R, a - F.d)); g.closePath(); const lg = g.createRadialGradient(F.px, F.py, F.R * .15, F.px, F.py, F.R); lg.addColorStop(0, `rgba(${fill},0)`); lg.addColorStop(1, `rgba(${fill},.5)`); g.fillStyle = lg; g.fill(); g.restore(); }
/* 줄받침을 앞에서 본 작은 그림: 줄 넷이 둥글게 놓여 있어서 활을 기울여야 한 줄만 닿는다 */
function bridge(g, s, a) { const F = BL.fan, cw = 74, ch = 46, u = BL.rot ? 6 + ch / 2 : 6 + cw / 2, v = BL.rot ? H - 8 - cw / 2 : H - 6 - ch / 2; if (F.py + (u + (BL.rot ? ch : cw) / 2 - F.px) * Math.tan(4 * F.d - F.a0) > v - (BL.rot ? cw : ch) / 2 + 2) return; const c = scr(u, v); g.save(); g.setTransform(DPR, 0, 0, DPR, c.x * DPR, c.y * DPR); g.fillStyle = 'rgba(20,16,13,.82)'; rr(g, -cw / 2, -ch / 2, cw, ch, 9); g.fill(); g.beginPath(); g.rect(-cw / 2 + 2, -ch / 2 + 2, cw - 4, ch - 4); g.clip();
  const R = 30, cy = 30, P4 = [0, 1, 2, 3].map(i => { const q = (1.5 - i) * .274; return [-R * Math.sin(q), cy - R * Math.cos(q)]; }); g.fillStyle = '#c99f66'; g.beginPath(); g.moveTo(-20, ch / 2); g.lineTo(-19, 8); g.quadraticCurveTo(0, -7, 19, 8); g.lineTo(20, ch / 2); g.closePath(); g.fill();
  P4.forEach(([x, y], i) => { g.fillStyle = i == s ? '#f1c46a' : '#f3ecdf'; g.beginPath(); g.arc(x, y, i == s ? 3.2 : 2.2, 0, 7); g.fill(); }); const [bx, by] = P4[s], t = (1.5 - s) * .274 + (a - midA(s)); g.strokeStyle = '#f6f1e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 60 * Math.cos(t), by - 4 + 60 * Math.sin(t)); g.lineTo(bx + 60 * Math.cos(t), by - 4 - 60 * Math.sin(t)); g.stroke(); g.restore(); }
let DPR = 1;
/* ---------- 매 장면 그리기 ----------
   o: { press: [{s,k,live,x,y}], act: [{s,k,amp,kf}], bow: {a,c,v,dir,str:[s..],alpha}|null, want: {s,k}|null, held: 바른 칸을 짚고 있나, names:{nm,hot,fing}, t } */
const PT = []; let lastT = 0; const ROS = [0, 0, 0, 0];
export function draw(g, r, o) { const B = BL, nk = o.names.nm + '|' + (o.names.hot ? [...o.names.hot].join(',') : '') + '|' + B.ver + '|' + SW + 'x' + SH + '|' + r + '|' + B.rot;
  if (!ST || nk != STk) { ST = buildStatic(r, o.names); TP = buildTop(r, o.names); STk = nk; } DPR = r; g.setTransform(r, 0, 0, r, 0, 0); g.drawImage(ST, 0, 0, SW, SH); g.setTransform(...XF(r)); const t = o.t, dt = clamp(t - lastT, 0, .1); lastT = t;
  /* 송진 가루가 쌓인 자리(줄 아래 몸통 위, 지판 끝과 줄받침 사이) */
  for (let s = 0; s < 4; s++) if (ROS[s] > .01) { const a = Math.min(.22, ROS[s] * .02), y0 = B.yE + 6, y1 = B.yb - 6; g.save(); g.filter = 'blur(3px)'; g.fillStyle = `rgba(250,246,236,${a})`; g.beginPath(); g.moveTo(strX(s, y0) - 7, y0); g.lineTo(strX(s, y0) + 7, y0); g.lineTo(strX(s, y1) + 6, y1); g.lineTo(strX(s, y1) - 6, y1); g.fill(); g.restore(); }
  const mode = o.names.nm, w = o.want, ring = (x, y, R, a, lw) => { g.strokeStyle = `rgba(246,205,119,${a})`; g.lineWidth = lw; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); };
  /* 활이 지나는 부채꼴 칸: 울리는 줄은 밝게, 그을 차례인 줄은 호박색 */
  if (w) wedge(g, w.s, '241,186,84'); if (o.bow) for (const s of o.bow.str) if (!w || s != w.s) wedge(g, s, '255,246,226');
  /* 줄: 떨리는 줄은 누른 곳(없으면 줄받이)에서 줄받침까지 흐릿하게 넓어진다 */
  for (let s = 0; s < 4; s++) { const a = o.act.find(q => q.s == s), yS = a && a.k > 0 ? B.gy0 + B.S * (a.kf - .5) : B.gy0 - 2, amp = a ? a.amp : 0, pts = []; const N = 46;
    for (let i = 0; i <= N; i++) { const y = B.gy0 - 9 + (B.yt + 2 - (B.gy0 - 9)) * i / N; pts.push([strX(s, y), y]); }
    if (amp > .02) { g.fillStyle = `rgba(245,240,230,${.08 + .12 * Math.min(1, amp)})`; g.beginPath(); const L = [], R = []; for (const [x, y] of pts) { const u = (y - yS) / (B.yb - yS), e = u > 0 && u < 1 ? Math.sin(Math.PI * u) * amp * 5 * (.85 + .15 * Math.sin(t * 80 + s)) : 0; L.push([x - e - GA[s] / 2, y]); R.push([x + e + GA[s] / 2, y]); } [...L, ...R.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
    const [d, m, l] = SC[s], line = (w, col, dx = 0, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y) : g.moveTo(x + dx, y)); g.stroke(); };
    line(GA[s] + 1, 'rgba(0,0,0,.55)'); line(GA[s], m); line(GA[s] * .35, l, -GA[s] * .18); if (s < 3) line(GA[s], 'rgba(40,36,30,.35)', 0, [.9, 1.1]); g.setLineDash([]); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TP, 0, 0); g.setTransform(...XF(r));
  if (o.act.length) NB = { ...o.act[0], t }; if (NB && t - NB.t < 1.6) nowBig(g, OPEN[NB.s] + NB.k, `${KO[NB.s]} 줄${NB.k ? ' ' + TU.V_FING[NB.k] + '번' : ''}`, clamp((1.6 - t + NB.t) / .5, 0, 1));
  /* 칸 이름표: 누른 칸, 누를 칸(번지는 고리), 그다음 칸(점선), 박자대로면 다가오는 고리 */
  { const R = discR(), ph = (t * .9) % 1, spot = q => q.k > 0 ? { ...cellP(q.s, q.k), R } : (([x, y]) => ({ x, y, R: bdgR() }))(pol(BL.fan.R - bdgR() - 7, midA(q.s)));
    for (const p of o.press) { const c = cellP(p.s, p.k); g.fillStyle = p.live ? 'rgba(255,240,212,.22)' : 'rgba(255,240,212,.1)'; g.beginPath(); g.arc(c.x, c.y, R + 9, 0, 7); g.fill(); disc(g, c.x, c.y, OPEN[p.s] + p.k, mode, 3); }
    for (let s = 0; s < 4; s++) { const on = o.bow && o.bow.str.includes(s); if (w && w.s == s) badge(g, s, 2, mode); else if (on) badge(g, s, 1, mode); }
    if (w) { const c = spot(w); if (w.k > 0) { const m = OPEN[w.s] + w.k; disc(g, c.x, c.y, m, mode, o.held ? 3 : 2); if (o.held) ring(c.x, c.y, R + 3, .95, 3); else { ring(c.x, c.y, R + 2, 1, 2.5); ring(c.x, c.y, R + 2 + 11 * ph, .7 * (1 - ph), 3); } } if (!w.k || o.held) { const q = spot({ s: w.s, k: 0 }); ring(q.x, q.y, q.R + 11 * ph, .8 * (1 - ph), 3); } }
    if (o.next && !(w && o.next.s == w.s && o.next.k == w.k)) { const c = spot(o.next); g.setLineDash([5, 4]); ring(c.x, c.y, c.R + 3, .85, 2); g.setLineDash([]); }
    if (o.cue) { const c = spot(o.cue), L = clamp(o.cue.lead / 1.5, 0, 1); ring(c.x, c.y, c.R + 2 + L * 30, .95 - .45 * L, 3); } }
  /* 활: 부채꼴 축을 지나는 각대로 기운다. 손가락이 쥔 쪽이 손잡이(활집) */
  if (o.bow) { g.save(); if (BL.rot) { g.beginPath(); g.rect(0, 0, W - 44, H); g.clip(); } bowDraw(g, o.bow, dt); g.restore(); }
  bridge(g, o.bow ? o.bow.str[0] : w ? w.s : 2, o.bow ? o.bow.a : midA(w ? w.s : 2));
  /* 송진 가루 날림 */ for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.l -= dt; if (p.l <= 0) { PT.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; g.fillStyle = `rgba(255,252,244,${Math.min(1, p.l * 1.6) * .8})`; g.fillRect(p.x, p.y, p.r, p.r); }
  /* 누른 손가락 위 말풍선(가로 화면만 — 세로는 오른쪽 기둥에 크게 나온다) */
  g.setTransform(r, 0, 0, r, 0, 0);
  if (B.rot) for (const p of o.press) { if (!p.live) continue; const m = OPEN[p.s] + p.k, tx = `${TU.V_FING[p.k]}번 · ${mode == 1 ? TU.nm(m, 2) : TU.nm(m) + (mode == 2 ? ' ' + TU.nm(m, 2) : '')}`; g.font = '900 17px BB,sans-serif'; const tw = g.measureText(tx).width + 24, q = scr(p.x, p.y);
    /* 손가락 왼쪽(줄감개 쪽) */ let bx = q.x - tw / 2 - 40, by = q.y - 26;
    bx = clamp(bx, tw / 2 + 4, SW - tw / 2 - 4); by = clamp(by, 20, SH - 20);
    g.fillStyle = 'rgba(24,22,20,.94)'; rr(g, bx - tw / 2, by - 17, tw, 34, 9); g.fill(); g.strokeStyle = 'rgba(255,240,215,.22)'; g.lineWidth = 1; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf6ee'; g.fillText(tx, bx, by + 1); }
}
function bowDraw(g, b, dt) { const F = BL.fan, tp = b.str.map(s => touchP(s, b.a)), ppc = PPC(), y = 0, frog = tp[0].r + b.c * ppc, tip = frog - 72 * ppc; g.save(); g.globalAlpha = b.alpha ?? 1; g.translate(F.px, F.py); g.rotate(-b.a);
  /* 그림자 */ g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(20,6,0,.5)'; g.fillRect(tip, y + 9, frog - tip + 30, 10); g.restore();
  /* 말총: 옅은 상아빛 가는 띠(털 결), 줄 위에 닿는다 */ const hy = y - 2.5, hh = 5; const hg = g.createLinearGradient(0, hy, 0, hy + hh); hg.addColorStop(0, 'rgba(248,244,234,.95)'); hg.addColorStop(.6, 'rgba(226,218,202,.92)'); hg.addColorStop(1, 'rgba(176,166,148,.9)'); g.fillStyle = hg; g.fillRect(tip + 8, hy, frog - tip - 8, hh);
  g.fillStyle = 'rgba(120,108,90,.28)'; for (let i = 1; i < 4; i++) g.fillRect(tip + 8, hy + i * hh / 4, frog - tip - 8, .45);
  /* 활대(페르남부코, 둥근 막대): 지판 쪽으로 기울어 말총 위쪽에 보인다 */ const sy = y - 11, sg = g.createLinearGradient(0, sy - 3, 0, sy + 3); sg.addColorStop(0, '#3e1506'); sg.addColorStop(.3, '#a54d24'); sg.addColorStop(.45, '#d98a58'); sg.addColorStop(.62, '#8a3814'); sg.addColorStop(1, '#2a0d03'); g.fillStyle = sg; rr(g, tip + 2, sy - 2.8, frog - tip + 40, 5.6, 2.8); g.fill(); g.fillStyle = 'rgba(255,226,196,.45)'; g.fillRect(tip + 6, sy - 1.3, frog - tip + 30, .8);
  /* 활 머리(상아 판)와 손잡이(흑단 활집, 자개 눈, 은 고리) */ g.fillStyle = '#2a1206'; g.beginPath(); g.moveTo(tip + 2, sy - 3); g.lineTo(tip - 6, sy - 5); g.lineTo(tip - 9, hy + hh); g.lineTo(tip + 9, hy + hh); g.closePath(); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(tip - 9, hy - 1, 3, hh + 2);
  g.fillStyle = '#16110e'; rr(g, frog - 4, hy - 7, 32, 17, 3); g.fill(); g.fillStyle = 'rgba(210,232,236,.92)'; g.beginPath(); g.arc(frog + 12, hy + 1.5, 2.8, 0, 7); g.fill(); const mg = g.createLinearGradient(0, hy - 7, 0, hy + 10); mg.addColorStop(0, '#f6f4f0'); mg.addColorStop(.45, '#a5a29c'); mg.addColorStop(1, '#55524e'); g.fillStyle = mg; g.fillRect(frog - 6, hy - 7, 3, 17); g.fillRect(frog + 26, sy - 3, 8, 6);
  /* 줄에 닿는 곳: 송진이 날리고 쌓인다 */ g.restore(); if (b.v > 3) for (const [i, s] of b.str.entries()) { const { x, y } = tp[i]; ROS[s] = Math.min(12, ROS[s] + dt * .5); if (Math.random() < b.v * .02) PT.push({ x: x + (Math.random() - .5) * 6, y: y + (Math.random() - .5) * 4, vx: (Math.random() - .5) * 30 - b.dir * 14, vy: -12 - Math.random() * 26, l: .5 + Math.random() * .7, r: .8 + Math.random() * 1.2 }); } }
