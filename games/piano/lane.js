// 떨어지는 음표 칸: 어두운 칸에 건반마다 세로 줄, 마디 줄, 건반 폭 막대 음표(계이름·손가락 번호), 맞힌 음은 빛나며 사라짐, 이어 맞힌 수는 작은 글씨 한 줄. 아래는 건반(kb.js). 88건반 작은 지도
import { $, keyX, isB, LO, HI, nm, clamp, W, H } from './base.js';
import { KV, hitY, sx, guide, KS, drawKeys, flash } from './kb.js';
const cv = $('lane'), x = cv.getContext('2d');
/* 손 색: [위, 아래, 글자, 빛날 때 위, 빛날 때 아래] — 오른손 호박색, 왼손 푸른 회색, 그 밖(자동·듣기) 옅은 금빛 */
export const COL = { R: ['#efb35a', '#e39c3c', '#3b2406', '#f6c477', '#eaa847', '240,170,70'], L: ['#97b2cb', '#7d9ab6', '#13212e', '#aec5da', '#8eaac3', '140,175,210'], A: ['#d6c9a8', '#bfb190', '#2a241a', '#e2d7ba', '#cdbf9e', '214,196,160'] };
/* LN: 그릴 것들. mode = song(떨어짐) | free(누르면 솟아오름) | none(빈 칸) | kb(건반만, 위는 3D) | off(아무것도 안 그림) */
export const LN = { mode: 'none', top: 96, notes: [], sc: 0, fall: 3, label: 'name', bars: [], blk: null, count: '', cross: null, rise: [], fx: [], words: [], ppb: 60, combo: 0, word: '', wordT: 0, hide: 0, mine: null };
let dpr = 1; export const fit = () => { dpr = Math.min(devicePixelRatio, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
const rr = (X, Y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
export const yOf = t => hitY() - (t - LN.sc) * LN.ppb;
/* 맞힌 순간: 건반 윗변 금빛 + 짧은 말 한마디(작은 글씨 한 줄에) */
export const burst = (m, hand, word) => { flash(m); if (word) { LN.word = word; LN.wordT = performance.now(); } };
export const riseOn = (m, hand) => { if (LN.mode != 'free') return; LN.rise.push({ m, a: performance.now(), b: 0, hand }); if (LN.rise.length > 200) LN.rise.shift(); }, riseOff = m => { for (const r of LN.rise) if (r.m == m && !r.b) r.b = performance.now(); };
const WHI = []; for (let m = LO; m <= HI; m++) if (!isB(m)) WHI.push(m);
export function draw(dt, t) {
  x.setTransform(dpr, 0, 0, dpr, 0, 0); if (LN.mode == 'off' || LN.hide) { x.clearRect(0, 0, W, H); return; } // 목록이 덮으면 그리지 않는다
  if (LN.mode == 'kb') { x.clearRect(0, 0, W, H); drawKeys(x, 0, t); return; } // 피아노 속: 위는 3D 무대
  const now = performance.now(), top = LN.top, hy = hitY(), s = KV.s, bw = KV.bw;
  x.fillStyle = '#1c1b19'; x.fillRect(0, 0, W, H);
  if (hy - top > 4) {
    x.fillStyle = '#211f1d'; x.fillRect(0, top, W, hy - top);
    const wi0 = Math.max(0, Math.floor(KV.cx - KV.n / 2 + 26) - 1), wi1 = Math.min(51, Math.ceil(KV.cx + KV.n / 2 + 26));
    for (let m = WHI[wi0]; m <= WHI[wi1]; m++) if (isB(m)) { const X = sx(keyX(m)); x.fillStyle = '#1b1a18'; x.fillRect(X - bw / 2, top, bw, hy - top); } // 검은 건반 길은 조금 더 어둡게
    for (let i = wi0; i <= wi1; i++) { const X = Math.round(sx(i - 26)); x.fillStyle = WHI[i] % 12 == 0 ? '#3a3733' : '#2c2a27'; x.fillRect(X, top, 1, hy - top); } // 흰 건반 경계 줄(도 앞은 조금 밝게)
    for (const m of guide) { const X = sx(keyX(m)), w = isB(m) ? bw : s, h = LN.mine && LN.mine(m) == 'L' ? COL.L[5] : COL.R[5]; const g = x.createLinearGradient(0, top, 0, hy); g.addColorStop(0, `rgba(${h},0)`); g.addColorStop(1, `rgba(${h},${.13 + .04 * Math.sin(t * 6)})`); x.fillStyle = g; x.fillRect(X - w / 2, top, w, hy - top); } // 기다리는 음의 길
    x.save(); x.beginPath(); x.rect(0, top, W, hy - top); x.clip();
    if (LN.mode == 'song') {
      x.font = '600 9.5px SB,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      LN.bars.forEach((b, i) => { const y = yOf(b); if (y < top - 2 || y > hy) return; x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, Math.round(y), W, 1); x.fillStyle = '#5f5a52'; x.fillText(i + 1, 5, y - 4); }); // 마디 줄과 마디 번호
      const ppb = LN.ppb, tMax = LN.sc + (hy - top) / ppb + .2;
      for (const n of LN.notes) {
        if (n.t > tMax) break; if (n.t + n.d < LN.sc - 2) continue; const y0 = yOf(n.t); if (LN.cross && !n.vx && y0 >= hy) { n.vx = 1; LN.cross(n); }
        let fade = 1; if (n.st == 1) { const e = now - (n.hitT || 0); if (e > 480) continue; fade = 1 - e / 480; } // 맞힌 음: 빛나며 사라짐
        const b = isB(n.m), X = sx(keyX(n.m)), w = b ? bw - 4 : s - 6; if (X < -w || X > W + w) continue;
        const yb = Math.min(y0, hy + 2), yt = yOf(n.t + n.d) + 2; if (yt >= hy) continue; const hh = yb - yt; if (hh < 2) continue;
        const c = COL[n.h] || COL.A, wait = LN.blk != null && n.my && n.st == 0 && Math.abs(n.t - LN.blk) < 1e-6, on = n.st == 1 || wait || (n.my && n.st == 0 && n.t <= LN.sc + .02 && LN.sc < n.t + n.d);
        x.globalAlpha = (n.my ? n.st == 2 ? .3 : 1 : .32) * fade; // 다른 손(자동 연주) 음은 옅게
        if (on) { x.shadowColor = `rgba(${c[5]},.55)`; x.shadowBlur = n.st == 1 ? 22 : 14; }
        const g = x.createLinearGradient(0, yt, 0, yb); g.addColorStop(0, on ? c[3] : c[0]); g.addColorStop(1, on ? c[4] : c[1]); x.fillStyle = g; rr(X - w / 2, yt, w, hh, 6); x.fill(); x.shadowBlur = 0;
        x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1; x.stroke(); x.fillStyle = on ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.45)'; x.fillRect(X - w / 2 + 3, yt + 1, w - 6, 1); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(X - w / 2 + 2, yb - 2, w - 4, 2);
        if (n.st == 1) { x.fillStyle = `rgba(255,244,214,${.45 * fade})`; rr(X - w / 2, yt, w, hh, 6); x.fill(); } // 눌린 만큼 밝게
        if (n.my && LN.label != 'none' && hh > 22 && w > 18) { const fin = LN.label == 'finger', big = fin ? String(n.f || '') : nm(n.m), sm = fin ? '' : n.f ? String(n.f) : ''; x.fillStyle = c[2]; x.textAlign = 'center'; const fs = Math.min(16, w * .45), two = sm && hh > 44; x.font = `900 ${fs}px BB,sans-serif`; if (big) x.fillText(big, X, yb - (two ? 19 : 6)); if (two) { x.globalAlpha *= .7; x.font = '600 10.5px SB,sans-serif'; x.fillText(sm, X, yb - 6); } else if (sm && w > 40 && big) { const bwid = x.measureText(big).width; x.font = '600 10.5px SB,sans-serif'; x.globalAlpha *= .7; x.textAlign = 'left'; x.fillText(sm, X + bwid / 2 + 3, yb - 6); x.textAlign = 'center'; } } // 글자는 막대 아래쪽: 계이름, 그 아래 작게 손가락 번호
        x.globalAlpha = 1;
      }
    } else if (LN.mode == 'free') { // 누른 건반에서 빛 막대가 솟는다
      const sp = .16; LN.rise = LN.rise.filter(r => !r.b || hy - (now - r.b) * sp > top - 10);
      for (const r of LN.rise) { const b = isB(r.m), X = sx(keyX(r.m)), w = b ? bw - 4 : s - 6, y0 = r.b ? hy - (now - r.b) * sp : hy, y1 = hy - (now - r.a) * sp, c = COL[r.hand] || COL.R; if (X < -w || X > W + w) continue; const g = x.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, c[3]); g.addColorStop(1, c[1]); x.fillStyle = g; x.globalAlpha = .9; rr(X - w / 2, y1, w, Math.max(4, y0 - y1), 6); x.fill(); x.globalAlpha = 1; }
    }
    x.restore();
    if (LN.mode == 'song') { let lft = null, rgt = null; for (const n of LN.notes) { if (!n.my || n.st) continue; if (n.t > LN.sc + 3) break; const X = sx(keyX(n.m)); if (X < 6 && !lft) lft = n; if (X > W - 6 && !rgt) rgt = n; } // 화면 밖 음표: 양 끝 작은 화살표와 계이름
      for (const [n, sd] of [[lft, -1], [rgt, 1]]) if (n) { const X = sd < 0 ? 14 : W - 14, Y = hy - 30; x.fillStyle = COL[n.h][0]; x.beginPath(); x.moveTo(X + sd * 9, Y); x.lineTo(X - sd * 3, Y - 10); x.lineTo(X - sd * 3, Y + 10); x.fill(); x.font = '600 11px SB,sans-serif'; x.textAlign = 'center'; x.fillText(nm(n.m), X - sd * 1, Y - 16); } }
  }
  drawKeys(x, LN.mode == 'song', t);
  /* 작은 글씨 한 줄: 맞힌 말(빠르기 판정)과 이어 맞힌 수 */
  const wd = LN.word && now - LN.wordT < 1100 ? LN.word : '', line = [wd, LN.combo >= 2 ? `이어서 ${LN.combo}번` : ''].filter(Boolean).join(' · ');
  if (line && hy - top > 30) { x.font = '600 11.5px SB,sans-serif'; x.textAlign = 'right'; x.fillStyle = '#a59d90'; x.fillText(line, W - 10, top + 17); }
  if (LN.count) { x.font = '900 44px BB,sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(232,226,214,.86)'; x.fillText(LN.count, W / 2, (top + hy) / 2 + 16); }
}
/* 88건반 작은 지도(위 띠 안 작은 그림판): 지금 보이는 곳은 금빛 틀, 칠 음은 손 색 점, 누른 건반은 손 색 */
export function mini(c) {
  const r = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight; if (w < 8 || h < 4) return; if (c.width != Math.round(w * r) || c.height != Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
  const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const p = 2, ww = (w - 2 * p) / 52, X = wi => p + wi * ww;
  for (let i = 0; i < 52; i++) { g.fillStyle = '#d2cbbd'; g.fillRect(X(i) + .3, p, ww - .6, h - 2 * p); }
  for (let m = LO; m <= HI; m++) { const k = KS[m], cx = X(keyX(m) + 26); if (isB(m)) { g.fillStyle = '#1b1a18'; g.fillRect(cx - ww * .3, p, ww * .6, (h - 2 * p) * .6); } if (k.down) { g.fillStyle = (COL[k.hand] || COL.R)[1]; g.fillRect(cx - ww * .42, p + (h - 2 * p) * .62, ww * .84, (h - 2 * p) * .36); } }
  if (LN.mode == 'song') for (const n of LN.notes) { if (n.t > LN.sc + 8) break; if (!n.my || n.st || n.t < LN.sc - .5) continue; g.fillStyle = COL[n.h][1]; g.beginPath(); g.arc(X(keyX(n.m) + 26), h - p - 3, 2, 0, 7); g.fill(); }
  const a = X(KV.cx - KV.n / 2 + 26), b = X(KV.cx + KV.n / 2 + 26); g.fillStyle = 'rgba(233,163,60,.22)'; g.strokeStyle = '#e9a33c'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(a, .75, b - a, h - 1.5, 2) : g.rect(a, .75, b - a, h - 1.5); g.fill(); g.stroke();
}
