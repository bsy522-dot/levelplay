// 손 입력: 여러 손가락 동시 누르기·미끄러지며 치기(글리산도)·누른 자리 앞쪽일수록 세게, 음표 길에서는 밀어 옮기기·두 손가락 확대, 컴퓨터 자판, 전자 건반(MIDI)
import { ren, clamp } from './base.js';
import { KV, pick, hitY } from './stage.js';
import { LN } from './lane.js';
export const IN = { down: null, up: null, pedal: null, view: null, keys: 1, lane: 1, base: 60, held: new Map(), midi: 0 };
const ptr = new Map(); let pinch = null;
const zone = (x, y) => y >= hitY() - 2 ? 'k' : LN.mmH > 4 && y >= LN.mmTop - 6 && y <= LN.mmTop + LN.mmH + 8 && x > LN.mmL - 6 && x < KV.W - LN.mmR + 6 ? 'm' : y > LN.top ? 'l' : null;
const mmW = x => (x - LN.mmL) / (KV.W - LN.mmL - LN.mmR) * 52 - 26;
const el = ren.domElement;
el.addEventListener('pointerdown', e => {
  e.preventDefault(); const z = zone(e.clientX, e.clientY), p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, z, m: null };
  if (z == 'k' && IN.keys) { const k = pick(e.clientX, e.clientY); if (k) { p.m = k.m; IN.down && IN.down(k.m, k.v, 'touch'); } }
  ptr.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch { }
  if (z == 'm') IN.view && IN.view('to', mmW(e.clientX));
  const ls = [...ptr.values()].filter(q => q.z == 'l'); if (ls.length == 2) pinch = { d: dist(ls), n: KV.n, cx: KV.cx, mx: (ls[0].x + ls[1].x) / 2 };
});
const W = () => KV.W, dist = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
el.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
  if (p.z == 'k' && IN.keys) { const k = e.clientY >= hitY() - 30 ? pick(e.clientX, e.clientY) : null, m = k ? k.m : null; if (m != p.m) { if (p.m != null) IN.up && IN.up(p.m, 'touch'); p.m = m; if (m != null) IN.down && IN.down(m, .55, 'touch'); } }
  else if (p.z == 'm') IN.view && IN.view('to', mmW(e.clientX));
  else if (p.z == 'l' && IN.lane) { const ls = [...ptr.values()].filter(q => q.z == 'l'); if (ls.length >= 2 && pinch) { const f = pinch.d / dist(ls); IN.view && IN.view('zoom', pinch.n * f, pinch.cx + (pinch.mx / W() - .5) * pinch.n * (1 - f)); } else if (ls.length == 1) IN.view && IN.view('pan', -dx / KV.s); }
});
const end = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (p.m != null) IN.up && IN.up(p.m, 'touch'); if ([...ptr.values()].filter(q => q.z == 'l').length < 2) pinch = null; if (p.z == 'l' && Math.hypot(p.x - p.x0, p.y - p.y0) < 8) IN.view && IN.view('tap', p.x, p.y); };
el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
el.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) IN.view && IN.view('zoom', KV.n * (1 + clamp(e.deltaY, -60, 60) * .004), KV.cx); else IN.view && IN.view('pan', e.deltaX / KV.s); }, { passive: false });
/* 컴퓨터 자판: a=도, w=도#, s=레 … (z·x 로 옥타브), 띄어쓰기 = 페달 */
const KM = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17 };
addEventListener('keydown', e => {
  if (e.repeat || e.target.tagName == 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.key.toLowerCase();
  if (c == ' ') { e.preventDefault(); IN.pedal && IN.pedal(1); return; } if (c == 'z' || c == 'x') { IN.base = clamp(IN.base + (c == 'z' ? -12 : 12), 24, 96); IN.view && IN.view('oct', IN.base); return; }
  if (c in KM && IN.keys) { const m = IN.base + KM[c]; IN.held.set(c, m); IN.down && IN.down(m, .7, 'kbd'); }
});
addEventListener('keyup', e => { const c = e.key.toLowerCase(); if (c == ' ') { IN.pedal && IN.pedal(0); return; } const m = IN.held.get(c); if (m != null) { IN.held.delete(c); IN.up && IN.up(m, 'kbd'); } });
addEventListener('blur', () => { for (const [, m] of IN.held) IN.up && IN.up(m, 'kbd'); IN.held.clear(); for (const [, p] of ptr) if (p.m != null) IN.up && IN.up(p.m, 'touch'); ptr.clear(); });
/* 전자 건반(MIDI): 연결 단추를 눌렀을 때만 묻는다 */
export async function midi() {
  if (!navigator.requestMIDIAccess) return -1;
  try { const acc = await navigator.requestMIDIAccess(); const hook = () => { let n = 0; for (const i of acc.inputs.values()) { n++; i.onmidimessage = ev => { const [s, a, b] = ev.data, c = s & 0xf0; if (c == 0x90 && b > 0) IN.down && IN.down(a, b / 127, 'midi'); else if (c == 0x80 || (c == 0x90 && b == 0)) IN.up && IN.up(a, 'midi'); else if (c == 0xb0 && a == 64) IN.pedal && IN.pedal(b >= 64 ? 1 : 0); }; } IN.midi = n; }; hook(); acc.onstatechange = hook; return IN.midi; } catch { return -2; }
}
