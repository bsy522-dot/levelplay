// 건반(평면): 상아 흰 건반·흑단 검은 건반·빨간 펠트·금빛 판정선. 화면 자리 계산, 손가락이 닿은 점 → 건반과 세기, 누름 상태, 맞힌 순간 금빛
import { keyX, isB, LO, HI, nm, oct, sci, clamp } from './base.js';
/* KV: 보이는 흰 건반 n 개, 가운데 cx(흰 건반 단위), 흰 건반 폭 s(px), 건반 높이 Hk, 건반 윗변 top, 검은 건반 폭 bw·길이 bl */
export const KV = { n: 10, cx: 0, s: 84, W: 844, H: 390, Hk: 200, top: 190, bw: 50, bl: 124 };
export const KS = {}; for (let m = LO; m <= HI; m++) KS[m] = { down: 0, hand: 'R', v: 0, t: 0, hit: 0 };
export const guide = new Set(); // 눌러야 할 건반(윗부분이 손 색으로 빛남)
export const OPT = { names: 3, gh: null }; // names: 흰 건반 이름(0 없음, 1 도, 2 C4, 3 둘 다), gh(m): 반짝일 건반의 손(R·L)
export function layout(Wd, Hd, n, cx, Hk) { const s = Wd / n; Object.assign(KV, { n, cx, s, W: Wd, H: Hd, Hk, top: Hd - Hk, bw: Math.round(s * .59), bl: Math.round(Hk * .62) }); return KV; }
export const hitY = () => KV.top; // 판정선 = 건반 윗변
export const sx = x => (x - KV.cx) / KV.n * KV.W + KV.W / 2;
const bHalf = () => Math.min(Math.max(KV.s * .38, 22.5), 32, KV.s * .4); // 검은 건반은 보이는 폭(흰 건반의 0.59)보다 넓게 받는다: 보통 크기에서 누르는 폭 60~64px, 건반을 작게 줄이면 흰 건반 자리를 빼앗지 않게 함께 좁아짐
const BL = [], WH = []; for (let m = LO; m <= HI; m++) (isB(m) ? BL : WH).push(m);
/* 건반 위 누르기 좋은 한 점: 흰 건반은 검은 건반 아래 앞쪽, 검은 건반은 가운데 */
export const keyPt = m => isB(m) ? { x: sx(keyX(m)), y: KV.top + KV.bl * .55 } : { x: sx(keyX(m)), y: KV.top + KV.bl + (KV.Hk - KV.bl) * .45 };
/* 건반이 받는 네모(건반 위 22px 도 그 건반) */
export const keyRect = m => { const X = sx(keyX(m)); return isB(m) ? { x0: X - bHalf(), x1: X + bHalf(), y0: KV.top - 22, y1: KV.top + KV.bl } : { x0: X - KV.s / 2, x1: X + KV.s / 2, y0: KV.top - 22, y1: KV.H }; };
/* 화면의 한 점 → 어느 건반, 얼마나 앞쪽(앞일수록 세게) */
export function pick(px, py) {
  if (py < KV.top - 22 || py > KV.H) return null; const yk = Math.max(0, py - KV.top), h = bHalf();
  if (yk <= KV.bl) for (const m of BL) { const X = sx(keyX(m)); if (X > px + h) break; if (px >= X - h && px <= X + h) return { m, v: clamp(.45 + .55 * yk / KV.bl, .4, 1) }; }
  const w = Math.floor((px - KV.W / 2) / KV.s + KV.cx + 26); if (w < 0 || w > 51) return null; return { m: WH[w], v: clamp(.45 + .55 * yk / KV.Hk, .4, 1) };
}
/* 손가락은 지름 60px 원: 기다리는 음 가운데 원에 걸치는 가장 가까운 건반(없으면 null) */
export function near(px, py, r, ms, skip) { let best = null, bd = 1e9; for (const m of ms) { if (skip && skip.has(m)) continue; const q = keyRect(m), dx = Math.max(q.x0 - px, 0, px - q.x1), dy = Math.max(q.y0 - py, 0, py - q.y1), d = Math.hypot(dx, dy), c = Math.abs(px - (q.x0 + q.x1) / 2) * .01; if (d <= r && d + c < bd) { bd = d + c; best = m; } } return best; }
/* 누름 상태 */
export const press = (m, hand = 'R', v = .7) => { const k = KS[m]; if (!k) return; k.down = 1; k.hand = hand; k.v = v; k.t = performance.now(); };
export const release = m => { const k = KS[m]; if (k) k.down = 0; };
export const releaseAll = () => { for (const m in KS) KS[m].down = 0; guide.clear(); };
export const flash = m => { const k = KS[m]; if (k) k.hit = performance.now(); }; // 맞힌 순간: 건반 윗변에서 금빛이 짧게 번짐
let ped = 0; export const setPedal = d => { ped = d; }; export const pedOn = () => ped;
/* ---------- 그리기 ---------- */
const HC = { R: ['#a8763a', '#e3b475', '#f0ca91', '#e6ba7e', '240,170,70'], L: ['#6c8399', '#a6bccf', '#bccede', '#a9bed1', '140,175,210'], A: ['#8c8270', '#d6ccb8', '#e5ddcd', '#d9d0bf', '214,196,160'] };
const bot = (x, l, t, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(l, t); x.lineTo(l + w, t); x.lineTo(l + w, t + h - r); x.arcTo(l + w, t + h, l + w - r, t + h, r); x.lineTo(l + r, t + h); x.arcTo(l, t + h, l, t + h - r, r); x.closePath(); }; // 아래 모서리만 둥근 네모
const vg = (x, y0, y1, st) => { const g = x.createLinearGradient(0, y0, 0, y1); for (const [c, p] of st) g.addColorStop(clamp(p), c); return g; };
let feltP = null, feltX = null;
const felt = x => { if (feltP && feltX === x) return feltP; const c = document.createElement('canvas'); c.width = 3; c.height = 7; const g = c.getContext('2d'); g.fillStyle = vg(g, 0, 7, [['#4f0c17', 0], ['#87202f', .45], ['#5f101c', 1]]); g.fillRect(0, 0, 3, 7); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 0, 1, 7); feltX = x; return feltP = x.createPattern(c, 'repeat'); };
/* 흰 건반 이름: 도 · C4 · 둘 다(도 아래에 C4). 건반이 좁아지면 글자를 줄이고, 아주 좁으면 도 자리에만 C4 처럼 쓴다 */
function keyName(x, m, X, w, by, d) {
  const o = OPT.names, c = m % 12 == 0, big = d ? '#6d5332' : m == 60 ? '#b4553f' : '#7d7464', sm = d ? '#6d5332' : m == 60 ? '#b4553f' : '#8a8071';
  const put = (t, px, y, col) => { x.fillStyle = col; x.font = `600 ${px}px SB,sans-serif`; x.fillText(t, X, y); };
  if (w < 19) { if (c) put(o == 1 ? '도' : sci(m), w < 15 ? 9 : 10, by, big); return; }
  const f = w > 44 ? 13 : w > 27 ? 12 : 11, g = w > 44 ? 11.5 : w > 27 ? 11 : 10;
  if (o == 2) put(sci(m), w > 44 ? 13 : g, by, big); else if (o == 3) { put(nm(m), f, by - g - 3, big); put(sci(m), g, by, sm); } else put(nm(m), f, by, big);
}
/* 건반 전부: judge = 금빛 판정선(노래·배우기), t = 초(반짝임) */
export function drawKeys(x, judge, t) {
  const { s, W: Wd, H: Hd, Hk, top, bw, bl } = KV, now = performance.now(), lip = Math.max(9, Math.round(Hk * .05)), fr = Math.max(7, Math.round(bl * .07)), pul = .82 + .18 * Math.sin(t * 6);
  x.fillStyle = '#4a4338'; x.fillRect(0, top, Wd, Hk);
  const wi0 = Math.max(0, Math.floor(KV.cx - KV.n / 2 + 26) - 1), wi1 = Math.min(51, Math.ceil(KV.cx + KV.n / 2 + 26)), G = {};
  const gw = d => G['w' + d] ||= d ? vg(x, top + 3, top + 3 + Hk, [[HC[d][0], 0], [HC[d][1], 12 / Hk], [HC[d][2], .5], [HC[d][3], 1]]) : vg(x, top, top + Hk, [['#cfc4ae', 0], ['#efe8da', 9 / Hk], ['#f8f3e9', .4], ['#f1eadc', 1]]);
  const gl = vg(x, Hd - lip, Hd, [['#e6dccb', 0], ['#c7bba4', 1]]);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  for (let i = wi0; i <= wi1; i++) {
    const m = WH[i], k = KS[m], X = sx(i - 26 + .5), l = X - s / 2 + .7, w = s - 1.4, d = k.down ? (HC[k.hand] ? k.hand : 'R') : '', yt = top + (d ? 3 : 0);
    x.fillStyle = gw(d); bot(x, l, yt, w, Hk + 4, 4); x.fill();
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(l, yt, 1, Hk - lip); x.fillStyle = 'rgba(110,95,70,.28)'; x.fillRect(l + w - 1, yt, 1, Hk - lip);
    if (guide.has(m) && !d) { const c = HC[(OPT.gh && OPT.gh(m)) || 'R'][4]; x.fillStyle = vg(x, top, top + Hk * .46, [[`rgba(${c},${.62 * pul})`, 0], [`rgba(${c},0)`, 1]]); x.fillRect(l, top, w, Hk * .46); }
    { const e = now - k.hit; if (e >= 0 && e < 420) { x.fillStyle = vg(x, top, top + 34, [[`rgba(255,226,160,${.42 * (1 - e / 420)})`, 0], ['rgba(255,226,160,0)', 1]]); x.fillRect(l, top, w, 34); } } // 맞힌 흰 건반 윗변이 밝아짐
    const lh = d ? lip - 4 : lip; x.fillStyle = gl; bot(x, l, Hd - lh, w, lh, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(l, Hd - lh, w, 1);
    if (OPT.names) keyName(x, m, X, w, Hd - lh - 8, d); // 가운데 도는 붉은 글씨(배우기에서 '빨간 글씨 도')
  }
  const gb = x.createLinearGradient(0, 0, bw, 0); gb.addColorStop(0, '#2a2827'); gb.addColorStop(.14, '#100f0f'); gb.addColorStop(.86, '#0a0909'); gb.addColorStop(1, '#211f1e');
  const gs = vg(x, top + 5, top + bl - fr - 6, [['rgba(255,255,255,.18)', 0], ['rgba(255,255,255,.03)', 1]]), gf = vg(x, top + bl - fr, top + bl + 3, [['#3d3a38', 0], ['#171615', 1]]);
  for (const m of BL) {
    const X = sx(keyX(m)); if (X < -bw || X > Wd + bw) continue; const k = KS[m], d = k.down ? (HC[k.hand] ? k.hand : 'R') : '', l = X - bw / 2, yt = top + (d ? 3 : 0), h = bl - (d ? 3 : 0);
    x.fillStyle = 'rgba(0,0,0,.26)'; bot(x, l + 2, yt + 3, bw, h + 3, 4); x.fill(); x.fillStyle = 'rgba(0,0,0,.14)'; bot(x, l + 3, yt + 5, bw + 2, h + 5, 5); x.fill(); // 그림자(흐림 대신 두 겹)
    x.save(); x.translate(l, 0); x.fillStyle = gb; bot(x, 0, yt, bw, h, 4); x.fill(); x.restore();
    x.fillStyle = gs; x.fillRect(l + bw * .17, yt + 5, bw * .11, Math.max(4, h - fr - 11));
    const fh = d ? fr - 3 : fr; x.fillStyle = gf; bot(x, l, yt + h - fh, bw, fh, 4); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(l, yt + h - fh, bw, 1);
    { const e = now - k.hit; if (e >= 0 && e < 420) { x.fillStyle = vg(x, top, top + 34, [[`rgba(255,226,160,${.3 * (1 - e / 420)})`, 0], ['rgba(255,226,160,0)', 1]]); bot(x, l, yt, bw, 34, 3); x.fill(); } } // 맞힌 검은 건반
    if (d) { x.fillStyle = `rgba(${HC[d][4]},.45)`; bot(x, l, yt, bw, h * .6, 3); x.fill(); }
    else if (guide.has(m)) { const c = HC[(OPT.gh && OPT.gh(m)) || 'R'][4]; x.fillStyle = vg(x, top, top + h * .6, [[`rgba(${c},${.55 * pul})`, 0], [`rgba(${c},0)`, 1]]); bot(x, l, top, bw, h * .6, 3); x.fill(); }
  }
  x.save(); x.translate(0, top - 7); x.fillStyle = felt(x); x.fillRect(0, 0, Wd, 7); x.restore(); // 빨간 펠트 띠
  if (judge) { x.fillStyle = vg(x, top - 16, top, [['rgba(226,186,98,0)', 0], ['rgba(226,186,98,.30)', 1]]); x.fillRect(0, top - 16, Wd, 16); x.fillStyle = vg(x, top - 1.5, top + 1.5, [['#f0d28a', 0], ['#c9a04a', 1]]); x.fillRect(0, top - 1.5, Wd, 3); }
  for (let m = LO; m <= HI; m++) { const e = now - KS[m].hit; if (e < 0 || e > 420) continue; const a = 1 - e / 420, X = sx(keyX(m)), r = s * (.55 + .35 * (1 - a)); if (X < -r || X > Wd + r) continue; // 맞힌 자리: 윗변에서 금빛이 번졌다 사라짐
    x.save(); x.translate(X, top); x.scale(1, 12 / r); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,236,196,${.95 * a})`); g.addColorStop(.28, `rgba(244,184,92,${.55 * a})`); g.addColorStop(1, 'rgba(240,170,70,0)'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
  }
}
