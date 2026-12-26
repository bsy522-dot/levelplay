// 떨어지는 음표 길(비트매니아처럼): 건반마다 세로 길, 마디 줄, 보석 모양 음표(긴 음만 가는 꼬리), 맞힌 자리 불꽃, 위쪽 88건반 작은 지도
import { $, keyX, isB, LO, HI, nm, clamp, W, H } from './base.js';
import { KV, hitY, sx, guide, KEY } from './stage.js';
const cv = $('lane'), x = cv.getContext('2d');
export const COL = { R: ['#ff8a5c', '#ffb48f', '#c8512a'], L: ['#4fc0ff', '#8fd8ff', '#1f7fc0'], A: ['#e7c77a', '#f5e2ae', '#a8843a'] };
/* LN: 그릴 것들. mode = song(떨어짐) | free(누르면 솟아오름) | none */
export const LN = { mode: 'none', top: 96, mmTop: 58, mmH: 30, mmL: 48, mmR: 48, notes: [], sc: 0, bps: 1, fall: 3, label: 'name', bars: [], blk: null, count: '', mine: 'R', cross: null, rise: [], fx: [], words: [], ppb: 60 };
let dpr = 1; export const fit = () => { dpr = Math.min(devicePixelRatio, 2); cv.width = W * dpr; cv.height = H * dpr; };
const rr = (X, Y, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
export const yOf = t => hitY() - (t - LN.sc) * LN.ppb;
export const burst = (m, hand, word, good = 1) => { const X = sx(keyX(m)), c = (COL[hand] || COL.A)[1]; for (let i = 0; i < (good ? 14 : 5); i++) { const a = -Math.PI * Math.random(), v = 80 + Math.random() * 220; LN.fx.push({ x: X, y: hitY(), vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c }); } if (word) LN.words.push({ x: X, y: hitY() - 30, s: word, t: 0, c: good ? '#ffe9a8' : '#cfd6ff' }); if (LN.fx.length > 240) LN.fx.splice(0, LN.fx.length - 240); };
export const riseOn = (m, hand) => { if (LN.mode != 'free') return; LN.rise.push({ m, a: performance.now(), b: 0, hand }); if (LN.rise.length > 200) LN.rise.shift(); }, riseOff = m => { for (const r of LN.rise) if (r.m == m && !r.b) r.b = performance.now(); };
export function draw(dt, t) {
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); if (LN.mode == 'off' || LN.hide) return; // 목록이 덮으면 그리지 않는다
  const top = LN.top, hy = hitY(), s = KV.s, lo = Math.max(LO, 21), wi0 = Math.floor(KV.cx - KV.n / 2 - 1), wi1 = Math.ceil(KV.cx + KV.n / 2 + 1);
  if (hy - top > 8) {
    const g = x.createLinearGradient(0, top, 0, hy); g.addColorStop(0, 'rgba(6,8,20,.84)'); g.addColorStop(.7, 'rgba(14,19,44,.9)'); g.addColorStop(1, 'rgba(22,30,66,.93)'); x.fillStyle = g; x.fillRect(0, top, W, hy - top);
    // 흰 건반 길과 검은 건반 길, 도마다 조금 밝은 줄
    for (let m = lo; m <= HI; m++) { const k = keyX(m); if (k < wi0 - 26 || k > wi1 - 26) continue; const X = sx(k); if (isB(m)) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(X - s * .29, top, s * .58, hy - top); } else { x.fillStyle = m % 12 == 0 ? 'rgba(255,225,160,.16)' : 'rgba(255,255,255,.045)'; x.fillRect(X - s / 2, top, 1, hy - top); } if (guide.has(m)) { const gg = x.createLinearGradient(0, top, 0, hy); gg.addColorStop(0, 'rgba(255,214,120,0)'); gg.addColorStop(1, `rgba(255,214,120,${.16 + .08 * Math.sin(t * 7)})`); x.fillStyle = gg; x.fillRect(X - s * (isB(m) ? .29 : .5), top, s * (isB(m) ? .58 : 1), hy - top); } }
    for (let m = lo; m <= HI; m++) { const k = KEY[m]; if (!k || k.glow < .05) continue; const X = sx(keyX(m)); if (X < -s || X > W + s) continue; const c = (COL[k.hand] || COL.A)[1], w = s * (isB(m) ? .58 : .96), gg = x.createLinearGradient(0, hy - 90, 0, hy); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, c); x.globalAlpha = .55 * k.glow; x.fillStyle = gg; x.fillRect(X - w / 2, hy - 90, w, 90); x.globalAlpha = 1; } // 누른 건반 위로 빛
    x.save(); x.beginPath(); x.rect(0, top, W, hy - top + 2); x.clip();
    if (LN.mode == 'song') { // 마디 줄
      x.font = '600 11px SB,sans-serif'; x.textAlign = 'left';
      LN.bars.forEach((b, i) => { const y = yOf(b); if (y < top - 2 || y > hy) return; x.fillStyle = 'rgba(190,200,255,.16)'; x.fillRect(0, y, W, 1); x.fillStyle = 'rgba(190,200,255,.42)'; x.fillText(i + 1, 4, y - 3); });
      const ppb = LN.ppb, tMax = LN.sc + (hy - top) / ppb + .2;
      for (const n of LN.notes) {
        if (n.t > tMax) break; if (n.t + n.d < LN.sc - 2) continue; const y0 = yOf(n.t); if (LN.cross && !n.vx && y0 >= hy) { n.vx = 1; LN.cross(n); } if (n.st == 1) continue;
        const k = keyX(n.m), X = sx(k), b = isB(n.m), w = Math.min(70, s * (b ? .6 : .84)), mine = n.my, c = COL[mine ? n.h : 'A'], gh = clamp(ppb * Math.min(n.d, 1) * .7, Math.min(6, ppb * n.d * .6), 26), al = mine ? (n.st == 2 ? .35 : 1) : .42;
        if (X < -w || X > W + w) continue;
        x.globalAlpha = al;
        if (n.d >= 1.5 && n.d * ppb > gh + 16) { const y1 = yOf(n.t + n.d) + 3; x.fillStyle = c[0]; x.globalAlpha = al * .5; rr(X - w * .14, y1, w * .28, y0 - gh - y1 + 4, w * .14); x.fill(); x.globalAlpha = al; } // 긴 음만 꼬리
        const blk = LN.blk && n.my && n.st == 0 && Math.abs(n.t - LN.blk) < 1e-6, pul = blk ? 1 + .12 * Math.sin(t * 9) : 1, ww = w * pul, hh = gh * pul;
        const gr = x.createLinearGradient(0, y0 - hh, 0, y0); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]); x.fillStyle = gr; rr(X - ww / 2, y0 - hh, ww, hh, Math.min(8, hh / 2)); x.fill();
        x.lineWidth = blk ? 3 : 1.5; x.strokeStyle = blk ? '#fff3c4' : 'rgba(255,255,255,.75)'; x.stroke(); if (hh > 9) { x.fillStyle = 'rgba(255,255,255,.32)'; rr(X - ww / 2 + 3, y0 - hh + 2, ww - 6, hh * .38, Math.min(6, hh / 3)); x.fill(); }
        if (blk) { x.shadowColor = c[1]; x.shadowBlur = 22; x.stroke(); x.shadowBlur = 0; }
        if (mine && hh >= 14 && ww >= 22 && LN.label != 'none') { const lb = LN.label == 'finger' ? (n.f || '') : nm(n.m); if (lb) { x.fillStyle = '#1b1430'; x.font = `900 ${Math.min(14, hh - 3, ww * .42)}px BB,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lb, X, y0 - hh / 2 + .5); x.textBaseline = 'alphabetic'; } }
      }
      x.globalAlpha = 1;
    } else if (LN.mode == 'free') { // 누른 건반에서 빛 기둥이 솟는다
      const now = performance.now(), sp = .16;
      LN.rise = LN.rise.filter(r => !r.b || hy - (now - r.b) * sp > top - 10);
      for (const r of LN.rise) { const X = sx(keyX(r.m)), w = s * (isB(r.m) ? .55 : .8), y0 = r.b ? hy - (now - r.b) * sp : hy, y1 = hy - (now - r.a) * sp, c = COL[r.hand] || COL.R; const gr = x.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]); x.fillStyle = gr; x.globalAlpha = .85; rr(X - w / 2, y1, w, Math.max(4, y0 - y1), Math.min(7, w / 3)); x.fill(); x.globalAlpha = 1; }
    }
    x.restore();
    // 맞힐 줄(금빛)
    const lg = x.createLinearGradient(0, hy - 14, 0, hy + 2); lg.addColorStop(0, 'rgba(255,205,110,0)'); lg.addColorStop(1, 'rgba(255,205,110,.45)'); x.fillStyle = lg; x.fillRect(0, hy - 14, W, 16); x.fillStyle = '#ffd98a'; x.fillRect(0, hy - 2, W, 3);
    // 화면 밖 음표 알림: 왼쪽·오른쪽 끝 화살표
    if (LN.mode == 'song') { let lft = null, rgt = null; for (const n of LN.notes) { if (!n.my || n.st) continue; if (n.t > LN.sc + 3) break; const X = sx(keyX(n.m)); if (X < 6 && !lft) lft = n; if (X > W - 6 && !rgt) rgt = n; } for (const [n, sd] of [[lft, -1], [rgt, 1]]) if (n) { const X = sd < 0 ? 18 : W - 18, Y = hy - 44, c = COL[n.h][0]; x.fillStyle = c; x.beginPath(); x.moveTo(X + sd * 14, Y); x.lineTo(X - sd * 4, Y - 16); x.lineTo(X - sd * 4, Y + 16); x.fill(); x.font = '900 12px BB,sans-serif'; x.textAlign = 'center'; x.fillText(nm(n.m), X - sd * 4, Y + 32); } }
  }
  // 불꽃과 말
  for (const p of LN.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; x.globalAlpha = Math.max(0, 1 - p.t / .7); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.6, 0, 7); x.fill(); } LN.fx = LN.fx.filter(p => p.t < .7);
  x.textAlign = 'center'; for (const w of LN.words) { w.t += dt; x.globalAlpha = Math.max(0, 1 - Math.max(0, w.t - .45) / .4); x.font = '900 17px BB,sans-serif'; x.lineWidth = 4; x.strokeStyle = 'rgba(7,10,24,.85)'; x.strokeText(w.s, w.x, w.y - w.t * 40); x.fillStyle = w.c; x.fillText(w.s, w.x, w.y - w.t * 40); } LN.words = LN.words.filter(w => w.t < .85); x.globalAlpha = 1;
  if (LN.combo >= 5 && LN.mode == 'song') { x.font = '900 15px BB,sans-serif'; x.fillStyle = 'rgba(255,223,154,.9)'; x.textAlign = 'right'; x.fillText(LN.combo + ' 연속', W - 10, LN.top + 22); x.textAlign = 'center'; }
  if (LN.count) { x.font = '900 72px BB,sans-serif'; x.fillStyle = 'rgba(255,233,180,.95)'; x.strokeStyle = 'rgba(7,10,24,.6)'; x.lineWidth = 8; const cy = (top + hy) / 2 + 24; x.strokeText(LN.count, W / 2, cy); x.fillText(LN.count, W / 2, cy); }
  mini();
}
/* 88건반 작은 지도: 지금 보이는 곳은 금빛 네모, 칠 음은 색 점 */
export const mmX = wi => LN.mmL + wi / 52 * (W - LN.mmL - LN.mmR);
function mini() {
  const y = LN.mmTop, h = LN.mmH; if (h < 4) return; const w = (W - LN.mmL - LN.mmR) / 52;
  x.fillStyle = 'rgba(8,10,22,.82)'; rr(LN.mmL - 4, y - 3, W - LN.mmL - LN.mmR + 8, h + 6, 6); x.fill();
  for (let i = 0; i < 52; i++) { x.fillStyle = '#e9e3d6'; x.fillRect(mmX(i) + .5, y, w - 1, h); }
  for (let m = LO; m <= HI; m++) { const k = KEY[m]; if (isB(m)) { x.fillStyle = '#16161a'; x.fillRect(mmX(keyX(m) + 26) - w * .3, y, w * .6, h * .6); } if (k && k.down) { x.fillStyle = (COL[k.hand] || COL.A)[0]; x.fillRect(mmX(keyX(m) + 26) - w * .4, y + h * .62, w * .8, h * .36); } }
  if (LN.mode == 'song') for (const n of LN.notes) { if (n.t > LN.sc + 8) break; if (!n.my || n.st || n.t < LN.sc - .5) continue; x.fillStyle = COL[n.h][0]; x.beginPath(); x.arc(mmX(keyX(n.m) + 26), y + h * .82, 2.4, 0, 7); x.fill(); }
  const a = mmX(KV.cx - KV.n / 2 + 26), b = mmX(KV.cx + KV.n / 2 + 26); x.strokeStyle = '#ffcf6e'; x.lineWidth = 2.5; rr(a, y - 2, b - a, h + 4, 4); x.stroke(); x.fillStyle = 'rgba(255,207,110,.14)'; x.fill();
}
