// 바이올린 연주판 — 회장님이 고르신 옛 '나'(7월 판) 배치를 잇고 그림은 새로 그린다
//  위: 손가락 자리 = 솔·레·라·미 네 줄(왼쪽부터) × 반음 일곱 칸, 왼쪽에 세로로 빈 줄 단추 넷
//  아래(화면 35% 안팎): 줄이 끊기지 않고 이어지는 몸통 = 활 긋는 자리. 흑단 지판, 가문비 앞판 결과 테두리 상감, f 구멍, 줄받침, 줄걸이틀
//  칸은 손가락 굵기에 맞춘다(폰 세로 390 에서 칸 너비 72px·높이 60px 넘게, 빈 줄 단추 60px 넘게)
import { W as SW, H as SH, clamp } from './base.js';
/* 판 자리 크기(바이올린을 세워 본 방향). 가로 화면이면 판을 통째로 돌려 그린다 — 손가락 왼쪽, 활 오른쪽 */
let W = 390, H = 844;
import * as TU from './tunes.js';

export const OPEN = [55, 62, 69, 76], KO = ['솔', '레', '라', '미'], EN = ['G', 'D', 'A', 'E'];
/* 칸 자리와 몸통 자리(화면 px). fB·fT = 줄받침·줄걸이틀에서 줄 사이가 지판 위의 몇 배로 좁아지나(멀리 보이는 몸통) */
export const BL = { on: 0, top: 46, ox: 6, ow: 62, gx0: 74, gx1: 384, cw: 77.5, gy0: 72, S: 69, gy1: 555, obH: 114, by0: 555, bh: 289, cx: 229, yE: 559, yb: 714, yt: 763, HW: 135, fB: .78, fT: .62, ver: 0 };
/* o.rot = 가로 화면(판을 돌림), o.top = 판 위쪽에 비울 몫, o.right = 판 오른쪽에 비울 몫(돌렸을 때 화면 위 제목 줄) */
export function layout(o = {}) {
  const B = BL, rot = !!o.rot, top = o.top ?? 46, right = o.right ?? 0; B.rot = rot; W = rot ? SH : SW; H = rot ? SW : SH; B.W = W; B.H = H; B.top = top;
  /* 칸 너비는 넓어도 되지만 태블릿에서 너무 퍼지지 않게 124px 까지, 남는 자리는 양옆에 고르게 */
  const ow = clamp(Math.round(W * .16), 60, 76), cw = Math.min(124, (W - right - ow - 18) / 4), wid = ow + 6 + 4 * cw; B.ow = ow; B.ox = Math.max(6, Math.round((W - right - wid) / 2)); B.gx0 = B.ox + ow + 6; B.cw = cw; B.gx1 = B.gx0 + 4 * cw;
  /* 몸통은 화면의 3분의 1 안쪽(31%). 칸 길이가 끝(112px)에 닿으면 남는 자리를 판 위와 몸통에 나눈다 */
  const body = Math.round(H * .31); B.gy0 = top + 26; B.S = clamp(Math.floor((H - B.gy0 - body) / 7), 44, 112); const extra = H - B.gy0 - 7 * B.S - body; if (extra > 8) B.gy0 += Math.round(extra * .5);
  B.gy1 = B.gy0 + 7 * B.S; B.obH = (7 * B.S - 24) / 4;
  B.by0 = B.gy1; B.bh = H - B.by0; B.cx = (B.gx0 + B.gx1) / 2; B.yE = B.by0 + 4; B.yb = B.by0 + B.bh * .55; B.yt = B.by0 + B.bh * .72;
  B.HW = Math.min(B.cx - 88, W - B.cx - 20, B.bh * .5, 1.05 * B.cw * 4 * .5 + 40); B.ver++; return B;
}
/* 판 자리 ↔ 화면 자리. 가로 화면: 판의 위(줄감개 쪽) = 화면 왼쪽, 판의 왼쪽(솔 줄) = 화면 아래 */
export const XF = r => BL.rot ? [0, -r, r, 0, 0, r * W] : [r, 0, 0, r, 0, 0];
export const scr = (u, v) => BL.rot ? { x: v, y: W - u } : { x: u, y: v };
export const loc = (x, y) => BL.rot ? [W - y, x] : [x, y];
export const scrR = q => BL.rot ? { x: q.y, y: W - q.x - q.w, w: q.h, h: q.w } : { ...q };
/* 글자는 언제나 똑바로: 판을 돌려 그려도 글자만 다시 세운다. dx·dy = 화면 기준으로 비켜 쓰기 */
const T = (g, s, x, y, dx = 0, dy = 0) => { if (BL.rot) { g.save(); g.translate(x - dy, y + dx); g.rotate(Math.PI / 2); g.fillText(s, 0, 0); g.restore(); } else g.fillText(s, x + dx, y + dy); };
/* 음 이름: '파#' 의 #·♭ 은 작게 위로 붙여 쓰고, 세로 판에서는 줄 왼쪽에서 줄과 떨어지게(오른쪽 끝 = 줄 - 9px) */
function nameDraw(g, tx, x, y, px, wt, col, xr) { const m = /^(.+?)([#♭])$/.exec(tx), base = m ? m[1] : tx, acc = m ? m[2] : '', fa = `${wt} ${Math.round(px * .6)}px ${wt == 900 ? 'BB' : 'SB'},sans-serif`, fb = `${wt} ${px}px ${wt == 900 ? 'BB' : 'SB'},sans-serif`;
  g.font = fb; const bw = g.measureText(base).width; g.font = fa; const aw = acc ? g.measureText(acc).width + 1 : 0, tw = bw + aw, cx = !BL.rot && xr != null ? Math.min(x, xr - tw / 2) : x;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.font = fb; T(g, base, cx, y, -tw / 2 + bw / 2, 1); if (acc) { g.font = fa; T(g, acc, cx, y, tw / 2 - aw / 2, 1 - px * .32); } }
const fS = y => { const B = BL; if (y <= B.yE) return 1; if (y <= B.yb) return 1 - (1 - B.fB) * (y - B.yE) / (B.yb - B.yE); if (y <= B.yt) return B.fB - (B.fB - B.fT) * (y - B.yb) / (B.yt - B.yb); return B.fT; };
/* 줄 s 가 화면 높이 y 에서 지나는 x */
export const strX = (s, y) => BL.cx + (s - 1.5) * BL.cw * fS(y);
export const cellP = (s, k) => k > 0 ? { x: BL.gx0 + BL.cw * (s + .5), y: BL.gy0 + BL.S * (k - .5) } : obC(s);
export const obR = s => ({ x: BL.ox, y: BL.gy0 + s * (BL.obH + 8), w: BL.ow, h: BL.obH });
const obC = s => { const r = obR(s); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
/* 손가락이 닿은 곳 → 가장 가까운 칸(빗나가도 가까운 칸). 왼쪽 기둥 = 빈 줄 */
export function pick(x, y) { const B = BL; if (y < B.gy0 - 16 || y > B.gy1 + 6) return null;
  if (x < B.gx0 - 3) return { s: clamp(Math.floor((y - B.gy0 + 4) / (B.obH + 8)), 0, 3), k: 0 };
  return { s: clamp(Math.floor((x - B.gx0) / B.cw), 0, 3), k: clamp(Math.floor((y - B.gy0) / B.S) + 1, 1, 7) }; }
/* 칸 안에서 손가락이 위아래로 얼마나 비켜 있나(-.5~.5) — 짚은 채 미끄러지면 음이 미끄러진다 */
export const kCont = y => (y - BL.gy0) / BL.S + .5;
export const inBody = (x, y) => y >= BL.by0;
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
  /* 빈 줄 단추 넷(왼쪽 기둥) */ for (let s = 0; s < 4; s++) obDraw(g, s, 0);
  /* 칸 글자: 도레미(영어로 바꿀 수 있음). 첫 자리 칸만 진하게, 손가락 번호는 귀퉁이에 작게 */
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let s = 0; s < 4; s++) { const x = strX(s, B.gy0); g.font = '600 11px SB,sans-serif'; g.fillStyle = 'rgba(226,218,206,.72)'; T(g, nm.en ? EN[s] : KO[s], x + (s < 2 ? -10 : 10), B.gy0 - 16);
    for (let k = 1; k <= 7; k++) { const p = cellP(s, k), m = OPEN[s] + k, hot = nm.hot ? nm.hot.has(m) : FIRST.has(k), tx = nm.en ? TU.nm(m, 2).replace(/\d/, '') : TU.nm(m, 1);
      if (hot) { g.fillStyle = 'rgba(255,248,236,.035)'; rr(g, p.x - B.cw / 2 + 5, p.y - B.S / 2 + 5, B.cw - 10, B.S - 10, 9); g.fill(); }
      /* 줄을 사이에 두고 왼쪽(가로 화면은 아래) = 음 이름, 오른쪽(위) = 손가락 번호 */ const px = Math.round(clamp(Math.min(B.cw, B.S) * .3, 19, 30));
      nameDraw(g, tx, p.x - B.cw * .25, p.y, hot ? px : px - 5, hot ? 900 : 600, hot ? '#f3ecdf' : 'rgba(214,204,190,.42)', p.x - 9);
      if (hot && nm.fing !== false) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${px - 7}px SB,sans-serif`; g.fillStyle = 'rgba(196,186,172,.66)'; T(g, TU.V_FING[k], p.x + B.cw * .25, p.y, 0, 1); } } }
  return c;
}
/* 줄 굵기(px)와 빛깔: 솔 = 은 감은 줄, 레 = 은, 라 = 알루미늄, 미 = 쇠줄 */
const GA = [3.3, 2.7, 2.2, 1.5], SC = [['#5b5853', '#c9c4bc', '#f4f1ec'], ['#55524d', '#bdb8b0', '#efebe4'], ['#5e5c59', '#cfcbc5', '#f7f5f1'], ['#6a5f48', '#d8cfb6', '#fffaf0']];
function obDraw(g, s, on) { const r = obR(s), en = OB_EN; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = on ? 4 : 10; g.shadowOffsetY = on ? 1 : 4; const bg = g.createLinearGradient(0, r.y, 0, r.y + r.h); bg.addColorStop(0, on ? '#4a4540' : '#2c2926'); bg.addColorStop(1, on ? '#3a3632' : '#22201e'); g.fillStyle = bg; rr(g, r.x, r.y, r.w, r.h, 12); g.fill(); g.restore();
  g.strokeStyle = on ? 'rgba(255,240,215,.55)' : 'rgba(255,255,255,.08)'; g.lineWidth = on ? 1.5 : 1; rr(g, r.x + .5, r.y + .5, r.w - 1, r.h - 1, 12); g.stroke();
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#fffaf2' : '#e9e2d6'; g.font = '900 22px BB,sans-serif'; T(g, en ? EN[s] : KO[s], cx, cy, 0, -8); g.font = '600 11px SB,sans-serif'; g.fillStyle = on ? 'rgba(255,244,228,.8)' : 'rgba(196,186,172,.62)'; T(g, en ? TU.nm(OPEN[s], 2) : '빈 줄', cx, cy, 0, 14);
  /* 그 줄의 굵기와 빛깔(아래 작은 줄 조각) */ const [d, m, l] = SC[s]; if (BL.rot) { const u = cx - 25; g.fillStyle = d; g.fillRect(u - GA[s] / 2, cy - 16, GA[s], 32); g.fillStyle = m; g.fillRect(u - GA[s] / 2 + .3, cy - 16, GA[s] * .55, 32); } else { const y = r.y + r.h - 12; g.fillStyle = d; g.fillRect(cx - 16, y - GA[s] / 2, 32, GA[s]); g.fillStyle = m; g.fillRect(cx - 16, y - GA[s] / 2 + .3, 32, GA[s] * .55); } }
let OB_EN = 0;
/* ---------- 매 장면 그리기 ----------
   o: { press: [{s,k,live,x,y,kc}], act: [{s,k,amp,kf}], bow: {y,c,v,dir,str:[s..]}|null, want: {s,k}|null, names:{en,hot,fing}, t } */
const PT = []; let lastT = 0; const ROS = [0, 0, 0, 0];
export function draw(g, r, o) { const B = BL, nk = (o.names.en ? 1 : 0) + '|' + (o.names.hot ? [...o.names.hot].join(',') : '') + '|' + B.ver + '|' + SW + 'x' + SH + '|' + r + '|' + B.rot;
  if (!ST || nk != STk) { OB_EN = o.names.en ? 1 : 0; ST = buildStatic(r, o.names); STk = nk; } g.setTransform(r, 0, 0, r, 0, 0); g.drawImage(ST, 0, 0, SW, SH); g.setTransform(...XF(r)); const t = o.t, dt = clamp(t - lastT, 0, .1); lastT = t;
  /* 송진 가루가 쌓인 자리(줄 아래 몸통 위, 지판 끝과 줄받침 사이) */
  for (let s = 0; s < 4; s++) if (ROS[s] > .01) { const a = Math.min(.22, ROS[s] * .02), y0 = B.yE + 6, y1 = B.yb - 6; g.save(); g.filter = 'blur(3px)'; g.fillStyle = `rgba(250,246,236,${a})`; g.beginPath(); g.moveTo(strX(s, y0) - 7, y0); g.lineTo(strX(s, y0) + 7, y0); g.lineTo(strX(s, y1) + 6, y1); g.lineTo(strX(s, y1) - 6, y1); g.fill(); g.restore(); }
  /* 누른 칸·빈 줄 단추 */
  for (const p of o.press) { if (p.k == 0) { obDraw(g, p.s, 1); continue; } const c = cellP(p.s, p.k); g.fillStyle = p.live ? 'rgba(255,236,200,.14)' : 'rgba(255,236,200,.07)'; rr(g, c.x - B.cw / 2 + 3, c.y - B.S / 2 + 3, B.cw - 6, B.S - 6, 10); g.fill(); g.strokeStyle = p.live ? 'rgba(255,236,200,.55)' : 'rgba(255,236,200,.25)'; g.lineWidth = 1.5; g.stroke(); }
  /* 눌러야 할 칸(노래·배우기): 테두리 고리가 줄어들며 다가온다 */
  /* 다음 누를 칸: 호박색 판을 깔고 이름을 진하게 — 멀리서도 한눈에. 바깥으로 퍼지는 고리가 '여기'를 알린다 */
  if (o.want) { const w = o.want, c = w.k > 0 ? cellP(w.s, w.k) : obC(w.s), q = w.k > 0 ? { x: c.x - B.cw / 2 + 4, y: c.y - B.S / 2 + 4, w: B.cw - 8, h: B.S - 8 } : obR(w.s), ph = (t * .9) % 1, m = OPEN[w.s] + w.k;
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, q.x, q.y + 2, q.w, q.h, 10); g.fill(); const ag = g.createLinearGradient(0, q.y, 0, q.y + q.h); ag.addColorStop(0, '#f1c46a'); ag.addColorStop(1, '#d99a32'); g.fillStyle = ag; rr(g, q.x, q.y, q.w, q.h, 10); g.fill();
    g.strokeStyle = `rgba(241,196,106,${.7 * (1 - ph)})`; g.lineWidth = 3; rr(g, q.x - 9 * ph, q.y - 9 * ph, q.w + 18 * ph, q.h + 18 * ph, 10 + 9 * ph); g.stroke();
    const tx = w.k > 0 ? (o.names.en ? TU.nm(m, 2).replace(/\d/, '') : TU.nm(m, 1)) : (o.names.en ? EN[w.s] : KO[w.s]), px = Math.round(clamp(Math.min(B.cw, B.S) * .3, 19, 30)) + 2;
    if (w.k > 0) { nameDraw(g, tx, c.x - B.cw * .25, c.y, px, 900, '#1d1712', c.x - 9); g.textAlign = 'center'; g.font = `700 ${px - 9}px SB,sans-serif`; T(g, TU.V_FING[w.k] + '번', c.x + B.cw * .25, c.y, 0, 1); } else { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1d1712'; g.font = '900 23px BB,sans-serif'; T(g, tx, c.x, c.y, 0, -8); } }
  /* 그다음 칸(점선)과 곧 칠 칸에 다가오는 고리(박자대로: 한 박 반 앞에서 줄어들어 시작 순간 칸 테두리에 닿음) */
  const box = w => w.k > 0 ? (c => ({ x: c.x - B.cw / 2 + 4, y: c.y - B.S / 2 + 4, w: B.cw - 8, h: B.S - 8 }))(cellP(w.s, w.k)) : (q => ({ x: q.x + 2, y: q.y + 2, w: q.w - 4, h: q.h - 4 }))(obR(w.s));
  if (o.next && !(o.want && o.next.s == o.want.s && o.next.k == o.want.k)) { const q = box(o.next); g.setLineDash([6, 5]); g.strokeStyle = 'rgba(241,196,106,.8)'; g.lineWidth = 2; rr(g, q.x, q.y, q.w, q.h, 10); g.stroke(); g.setLineDash([]); }
  if (o.cue) { const q = box(o.cue), L = clamp(o.cue.lead / 1.5, 0, 1), d = L * Math.min(B.cw, B.S) * .55; g.strokeStyle = `rgba(250,214,140,${.95 - .45 * L})`; g.lineWidth = 3; rr(g, q.x - d, q.y - d, q.w + 2 * d, q.h + 2 * d, 10 + d * .5); g.stroke(); }
  /* 줄: 떨리는 줄은 누른 곳(없으면 줄받이)에서 줄받침까지 흐릿하게 넓어진다 */
  for (let s = 0; s < 4; s++) { const a = o.act.find(q => q.s == s), yS = a && a.k > 0 ? B.gy0 + B.S * (a.kf - .5) : B.gy0 - 2, amp = a ? a.amp : 0, pts = []; const N = 46;
    for (let i = 0; i <= N; i++) { const y = B.gy0 - 9 + (B.yt + 2 - (B.gy0 - 9)) * i / N; pts.push([strX(s, y), y]); }
    if (amp > .02) { g.fillStyle = `rgba(245,240,230,${.08 + .12 * Math.min(1, amp)})`; g.beginPath(); const L = [], R = []; for (const [x, y] of pts) { const u = (y - yS) / (B.yb - yS), e = u > 0 && u < 1 ? Math.sin(Math.PI * u) * amp * 5 * (.85 + .15 * Math.sin(t * 80 + s)) : 0; L.push([x - e - GA[s] / 2, y]); R.push([x + e + GA[s] / 2, y]); } [...L, ...R.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
    const [d, m, l] = SC[s], line = (w, col, dx = 0, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y) : g.moveTo(x + dx, y)); g.stroke(); };
    line(GA[s] + 1, 'rgba(0,0,0,.55)'); line(GA[s], m); line(GA[s] * .35, l, -GA[s] * .18); if (s < 3) line(GA[s], 'rgba(40,36,30,.35)', 0, [.9, 1.1]); g.setLineDash([]); }
  /* 활: 오른쪽이 손잡이(활집), 왼쪽이 활 끝. 말총은 줄 위, 활대는 지판 쪽으로 살짝 기울어 위에 보인다 */
  /* 판을 돌린 가로 화면: 활대가 맨 위 제목 줄 밑으로만 보이게 */ if (o.bow) { g.save(); if (BL.rot) { g.beginPath(); g.rect(0, 0, W - 44, H); g.clip(); } bowDraw(g, o.bow, dt); g.restore(); }
  /* 송진 가루 날림 */ for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.l -= dt; if (p.l <= 0) { PT.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; g.fillStyle = `rgba(255,252,244,${Math.min(1, p.l * 1.6) * .8})`; g.fillRect(p.x, p.y, p.r, p.r); }
  /* 누른 손가락 위 말풍선: 손가락에 가리지 않게 위쪽에 크게 */
  g.setTransform(r, 0, 0, r, 0, 0);
  for (const p of o.press) { if (!p.live) continue; const c = p.k > 0 ? cellP(p.s, p.k) : obC(p.s), m = OPEN[p.s] + p.k, tx = p.k ? `${TU.V_FING[p.k]}번 · ${o.names.en ? TU.nm(m, 2) : TU.nm(m, 1)}` : `${o.names.en ? EN[p.s] : KO[p.s]} 빈 줄`; g.font = '900 17px BB,sans-serif'; const tw = g.measureText(tx).width + 24, q = p.k > 0 ? scr(p.x, p.y) : scr(c.x, c.y);
    /* 세로: 손가락 위쪽(줄감개 쪽) 76px, 빈 줄 단추는 오른쪽 옆. 가로: 손가락 왼쪽(줄감개 쪽), 빈 줄 단추는 위쪽 */
    let bx, by; if (!B.rot) { bx = p.k > 0 ? q.x : q.x + B.ow * .5 + tw / 2 + 6; by = p.k > 0 ? Math.max(B.top + 16, q.y - 76) : q.y; } else { bx = p.k > 0 ? q.x - tw / 2 - 40 : q.x; by = p.k > 0 ? q.y - 26 : q.y - B.ow * .5 - 24; }
    bx = clamp(bx, tw / 2 + 4, SW - tw / 2 - 4); by = clamp(by, 20, SH - 20);
    g.fillStyle = 'rgba(24,22,20,.94)'; rr(g, bx - tw / 2, by - 17, tw, 34, 9); g.fill(); g.strokeStyle = 'rgba(255,240,215,.22)'; g.lineWidth = 1; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fbf6ee'; g.fillText(tx, bx, by + 1); }
}
function bowDraw(g, b, dt) { const B = BL, y = b.y, ppc = 1.25 * W / 61, sx = strX(b.str[0] ?? 2, y), frog = sx + b.c * ppc, tip = frog - 72 * ppc, a = b.alpha ?? 1; g.save(); g.globalAlpha = a;
  /* 그림자 */ g.save(); g.filter = 'blur(6px)'; g.fillStyle = 'rgba(20,6,0,.5)'; g.fillRect(tip, y + 9, frog - tip + 30, 10); g.restore();
  /* 말총: 옅은 상아빛 가는 띠(털 결), 줄 위에 닿는다 */ const hy = y - 2.5, hh = 5; const hg = g.createLinearGradient(0, hy, 0, hy + hh); hg.addColorStop(0, 'rgba(248,244,234,.95)'); hg.addColorStop(.6, 'rgba(226,218,202,.92)'); hg.addColorStop(1, 'rgba(176,166,148,.9)'); g.fillStyle = hg; g.fillRect(tip + 8, hy, frog - tip - 8, hh);
  g.fillStyle = 'rgba(120,108,90,.28)'; for (let i = 1; i < 4; i++) g.fillRect(tip + 8, hy + i * hh / 4, frog - tip - 8, .45);
  /* 활대(페르남부코, 둥근 막대): 지판 쪽으로 기울어 말총 위쪽에 보인다 */ const sy = y - 11, sg = g.createLinearGradient(0, sy - 3, 0, sy + 3); sg.addColorStop(0, '#3e1506'); sg.addColorStop(.3, '#a54d24'); sg.addColorStop(.45, '#d98a58'); sg.addColorStop(.62, '#8a3814'); sg.addColorStop(1, '#2a0d03'); g.fillStyle = sg; rr(g, tip + 2, sy - 2.8, frog - tip + 40, 5.6, 2.8); g.fill(); g.fillStyle = 'rgba(255,226,196,.45)'; g.fillRect(tip + 6, sy - 1.3, frog - tip + 30, .8);
  /* 활 머리(상아 판)와 손잡이(흑단 활집, 자개 눈, 은 고리) */ g.fillStyle = '#2a1206'; g.beginPath(); g.moveTo(tip + 2, sy - 3); g.lineTo(tip - 6, sy - 5); g.lineTo(tip - 9, hy + hh); g.lineTo(tip + 9, hy + hh); g.closePath(); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(tip - 9, hy - 1, 3, hh + 2);
  g.fillStyle = '#16110e'; rr(g, frog - 4, hy - 7, 32, 17, 3); g.fill(); g.fillStyle = 'rgba(210,232,236,.92)'; g.beginPath(); g.arc(frog + 12, hy + 1.5, 2.8, 0, 7); g.fill(); const mg = g.createLinearGradient(0, hy - 7, 0, hy + 10); mg.addColorStop(0, '#f6f4f0'); mg.addColorStop(.45, '#a5a29c'); mg.addColorStop(1, '#55524e'); g.fillStyle = mg; g.fillRect(frog - 6, hy - 7, 3, 17); g.fillRect(frog + 26, sy - 3, 8, 6);
  /* 줄에 닿는 곳: 송진이 날리고 쌓인다 */ if (b.v > 3) for (const s of b.str) { const x = strX(s, y); ROS[s] = Math.min(12, ROS[s] + dt * .5); if (Math.random() < b.v * .02) PT.push({ x: x + (Math.random() - .5) * 6, y: y + (Math.random() - .5) * 4, vx: (Math.random() - .5) * 30 - b.dir * 14, vy: -12 - Math.random() * 26, l: .5 + Math.random() * .7, r: .8 + Math.random() * 1.2 }); }
  g.restore(); }
