// 악보 한 줄(폰 세로·태블릿, 설정에서 켜고 끔): 지금 치는 마디들을 오선에 보여 주고 지금 음은 호박색으로. 띠를 손가락으로 끌면 그 마디들만 되풀이(A·B), 톡 누르면 되풀이 끝
import { $, isB, nm, clamp, W } from './base.js';
import { PL } from './play.js';
const cv = $('scc'), x = cv.getContext('2d');
export const SC = { on: 0, y: 96, h: 100, nb: 2, hint: 0, set: null, x0: 58, x1: 374, b0: 0, b1: 8, drag: null };
const WHs = [0, 2, 4, 5, 7, 9, 11], dn = m => { const w = isB(m) ? m - 1 : m; return Math.floor(w / 12) * 7 + WHs.indexOf(w % 12); };
const TC = new Path2D('M33 101c0 7-10 8-11 1-1-5 7-6 9-1M33 101 30 26c-1-9 8-14 9-3 1 13-21 21-22 38-1 14 11 20 19 16 9-5 6-18-3-18-8 0-10 10-3 13'), BCp = new Path2D('M20 52c0-12 24-14 26 0 2 15-12 28-28 36'); // 높은음자리표·낮은음자리표(오선 간격 10 기준)
export function place(y, h, nb, hint) { Object.assign(SC, { on: h > 0 ? 1 : 0, y, h, nb, hint }); cv.style.display = SC.on ? 'block' : 'none'; if (!SC.on) return; const r = Math.min(devicePixelRatio, 2); cv.style.top = y + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(W * r); cv.height = Math.round(h * r); }
const barAt = t => { const b = PL.bars; let i = 0; for (let k = 0; k < b.length; k++) if (b[k] <= t + 1e-6) i = k; return i; };
export function draw() {
  if (!SC.on || !PL.on || !PL.s) return; const r = Math.min(devicePixelRatio, 2), h = SC.h, g = h >= 110 ? 10 : 8.5, base = h / 2 + 2 * g + (h >= 110 ? -4 : -2);
  x.setTransform(r, 0, 0, r, 0, 0); x.fillStyle = '#ece6d8'; x.fillRect(0, 0, W, h); x.fillStyle = '#c9bfab'; x.fillRect(0, h - 1, W, 1);
  const bass = PL.hands == 'L', hand = bass ? 'L' : 'R', ref = bass ? 43 : 64, bars = PL.bars, nb = SC.nb, bi = barAt(Math.max(0, PL.pos)), p0 = Math.floor(bi / nb) * nb;
  const b0 = bars[p0] ?? 0, b1 = p0 + nb < bars.length ? bars[p0 + nb] : PL.end, x0 = h >= 110 ? 78 : 58, x1 = W - 16, bx = t => x0 + (t - b0) / Math.max(.5, b1 - b0) * (x1 - x0 - 14) + 4; Object.assign(SC, { x0, x1, b0, b1, p0 });
  if (PL.loop) { const a = PL.loop[0], b = PL.loop[1]; if (b > b0 && a < b1) { const xa = a >= b0 ? bx(a) - 6 : x0 - 4, xb = b <= b1 ? bx(b) - 6 : x1; x.fillStyle = 'rgba(70,58,44,.08)'; x.fillRect(xa, 6, xb - xa, h - 12); for (const [v, xv, ok] of [['A', xa, a >= b0], ['B', xb, b <= b1]]) if (ok) { x.fillStyle = '#6b5f4d'; x.fillRect(xv - 1, 6, 2.5, h - 12); x.fillStyle = '#4a4238'; x.beginPath(); x.roundRect ? x.roundRect(xv - 9, 6, 19, 15, 3) : x.rect(xv - 9, 6, 19, 15); x.fill(); x.fillStyle = '#efe9dc'; x.font = '600 10.5px SB,sans-serif'; x.textAlign = 'center'; x.fillText(v, xv + .5, 17.5); } } }
  else if (SC.hint) { x.fillStyle = '#7a7062'; x.font = '600 10.5px SB,sans-serif'; x.textAlign = 'left'; x.fillText('끌어서 되풀이 구간', x0 + 6, 17.5); }
  x.fillStyle = '#8f8676'; for (let i = 0; i < 5; i++) x.fillRect(10, Math.round(base - i * g), x1 - 10, 1);
  x.save(); x.fillStyle = x.strokeStyle = '#3a342c'; x.lineCap = 'round'; const k = g / 10; // 자리표: 오선 간격 10 그림을 g 로 줄임
  if (bass) { x.translate(8, base - 80 * k); x.scale(k, k); x.lineWidth = 3.4; x.stroke(BCp); x.beginPath(); x.arc(21, 52, 4.5, 0, 7); x.arc(53, 45, 2.6, 0, 7); x.fill(); x.beginPath(); x.arc(53, 55, 2.6, 0, 7); x.fill(); }
  else { x.translate(2, base - 80 * k); x.scale(k, k); x.lineWidth = 3; x.stroke(TC); }
  x.restore();
  for (let i = p0 + 1; i <= p0 + nb; i++) { const t = i < bars.length ? bars[i] : PL.end; if (t > b1 + 1e-6) break; const X = Math.round(bx(t) - 6); x.fillStyle = '#8f8676'; x.fillRect(X, base - 4 * g, 1, 4 * g); }
  const cur = n => PL.mode == 'wait' && !PL.listen ? PL.gate != null && Math.abs(n.t - PL.gate) < 1e-6 && n.st == 0 : n.t <= PL.pos + .02 && PL.pos < n.t + n.d;
  x.textAlign = 'center';
  for (const n of PL.ns) {
    if (n.t >= b1 - 1e-6) break; if (n.t < b0 - 1e-6 || n.h != hand) continue; const X = bx(n.t) + 6, st = dn(n.m) - dn(ref), y = base - st * g / 2, on = cur(n), half = n.d >= 2 - 1e-6;
    if (on) { x.fillStyle = 'rgba(233,163,60,.34)'; x.beginPath(); x.roundRect ? x.roundRect(X - 13, base - 4 * g - 8, 26, 4 * g + 26, 5) : x.rect(X - 13, base - 4 * g - 8, 26, 4 * g + 26); x.fill(); }
    x.fillStyle = '#3a342c'; for (let s = -2; s >= st; s -= 2) x.fillRect(X - 9, Math.round(base - s * g / 2), 18, 1); for (let s = 10; s <= st; s += 2) x.fillRect(X - 9, Math.round(base - s * g / 2), 18, 1); // 덧줄
    x.save(); x.translate(X, y); x.rotate(-20 * Math.PI / 180); x.beginPath(); x.ellipse(0, 0, g * .62, g * .44, 0, 0, 7); if (half) { x.strokeStyle = '#2b2722'; x.lineWidth = 1.6; x.stroke(); } else { x.fillStyle = n.st == 1 ? '#7a6a52' : '#2b2722'; x.fill(); } x.restore();
    if (n.d < 4 - 1e-6) { const up = st < 4; x.fillStyle = '#2b2722'; x.fillRect(up ? X + g * .5 : X - g * .62, up ? y - g * 3.4 : y, 1.2, g * 3.4); }
    if (isB(n.m)) { x.fillStyle = '#2b2722'; x.font = `600 ${g * 1.3}px SB,sans-serif`; x.fillText('#', X - g * 1.25, y + g * .45); }
    x.font = `${on ? 900 : 600} 10px ${on ? 'BB' : 'SB'},sans-serif`; x.fillStyle = on ? '#7a4f14' : '#7a7062'; x.fillText(nm(n.m), X, Math.min(h - 4, base + g * 2.9 + Math.max(0, -st - 2) * g / 2));
  }
  if (PL.pos >= b0 && PL.pos <= b1) { const X = bx(PL.pos) + 6; x.fillStyle = 'rgba(185,128,46,.7)'; x.fillRect(X, base - 4 * g - 8, 1.4, 4 * g + 22); }
}
/* 끌어서 되풀이: 누른 마디부터 뗀 마디까지. 톡 = 되풀이 끝 */
const tBar = px => { const t = SC.b0 + (px - SC.x0 - 4) / Math.max(1, SC.x1 - SC.x0 - 14) * (SC.b1 - SC.b0); return barAt(clamp(t, SC.b0, SC.b1 - .01)); };
cv.addEventListener('pointerdown', e => { if (!SC.on || !PL.on) return; e.preventDefault(); SC.drag = { x: e.clientX, a: tBar(e.clientX), b: tBar(e.clientX), id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', e => { const d = SC.drag; if (!d || d.id != e.pointerId) return; d.b = tBar(e.clientX); d.mv = Math.max(d.mv || 0, Math.abs(e.clientX - d.x)); });
const end = e => { const d = SC.drag; if (!d || d.id != e.pointerId) return; SC.drag = null; if (!SC.set) return; if ((d.mv || 0) > 14) SC.set(Math.min(d.a, d.b), Math.max(d.a, d.b)); else if (PL.loop) SC.set(null); };
cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
