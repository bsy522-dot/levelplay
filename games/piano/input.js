// 손 입력: 손가락은 지름 60px 원(기다리는 음이 원에 걸치면 그 음), 열 손가락 동시 누르기·미끄러지며 이어 치기, 누른 자리·힘·닿은 넓이로 세기, 음표 칸에서는 밀어 옮기기·두 손가락 확대, 위 띠의 88건반 지도, 컴퓨터 자판, 전자 건반(MIDI)
import { ren, clamp } from './base.js';
import { KV, pick, near, keyRect, hitY } from './kb.js';
import { LN } from './lane.js';
export const IN = { down: null, up: null, pedal: null, view: null, aim: null, keys: 1, lane: 1, base: 60, held: new Map(), midi: 0, last: 0, lat: { n: 0, sum: 0, max: 0 }, snaps: 0 };
const ptr = new Map(); let pinch = null, kp = null; IN.touching = () => { for (const q of ptr.values()) if (q.m != null) return 1; return 0; };
const zone = (x, y) => y >= hitY() - 22 ? 'k' : y > LN.top ? 'l' : null;
const el = ren.domElement;
const force = (e, v) => { if (e.pointerType != 'touch') return v; const pr = e.pressure, w = Math.max(e.width || 0, e.height || 0); if (pr > 0 && pr < 1 && Math.abs(pr - .5) > .01) v *= .7 + .6 * pr; if (w > 4) v *= clamp(.85 + (w - 30) / 120, .8, 1.15); return clamp(v, .3, 1); }; // 힘을 알려 주는 기기는 힘으로, 닿은 넓이가 크면 조금 세게
const busy = () => { const s = new Set(); for (const q of ptr.values()) if (q.m != null) s.add(q.m); return s; };
export function choose(x, y) { // 정확히 닿은 건반이 기다리는 음이면 그대로, 아니면 원에 걸친 기다리는 음, 그것도 없으면 닿은 건반
  const k = pick(x, y), a = IN.aim ? IN.aim() : null;
  if (a && a.r > 0 && a.ms && a.ms.length) { const b = busy(); if (k && a.ms.includes(k.m) && !b.has(k.m)) return { ...k, snap: 0 }; const m = near(x, y, a.r, a.ms, b); if (m != null) return { m, v: k ? k.v : .7, snap: k && k.m == m ? 0 : 1 }; }
  return k ? { ...k, snap: 0 } : null;
}
el.addEventListener('pointerdown', e => {
  const t0 = performance.now(); e.preventDefault(); const z = zone(e.clientX, e.clientY), p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, z, m: null, snap: 0 };
  if (z == 'k' && IN.keys) { const k = choose(e.clientX, e.clientY); if (k) { p.m = k.m; p.snap = k.snap; IN.snaps += k.snap; IN.last = performance.now(); IN.down && IN.down(k.m, force(e, k.v), 'touch'); const t1 = performance.now(), d = t1 - e.timeStamp; if (d >= 0 && d < 1000) { const L = IN.lat; L.n++; L.sum += d; L.max = Math.max(L.max, d); L.work = (L.work || 0) + t1 - t0; L.wmax = Math.max(L.wmax || 0, t1 - t0); if (!L.pend) L.pend = e.timeStamp; } } } // 손이 닿은 때부터 소리를 낸 때까지(ms), work = 그중 이 게임이 음을 고르고 소리를 거는 데 쓴 시간
  ptr.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch { }
  { const ks = [...ptr.values()].filter(q => q.z == 'k'); kp = ks.length == 2 && ptr.size == 2 && IN.kpinch && IN.kpinch() ? { a: ks[0], b: ks[1], d: dist(ks), on: 0 } : null; } // 건반 위에서도 두 손가락으로 벌리면 크게, 오므리면 작게
  const ls = [...ptr.values()].filter(q => q.z == 'l'); if (ls.length == 2) pinch = { d: dist(ls), n: KV.n, cx: KV.cx, mx: (ls[0].x + ls[1].x) / 2 };
});
const W = () => KV.W, dist = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
el.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
  if (kp && (p == kp.a || p == kp.b)) { // 둘이 서로 반대로 28px 넘게, 사이가 40px 넘게 달라졌을 때만 확대·축소(그 전에는 그냥 두 음)
    const da = kp.a.x - kp.a.x0, db = kp.b.x - kp.b.x0;
    if (!kp.on && da * db < 0 && Math.abs(da) > 14 && Math.abs(db) > 14 && Math.abs(da - db) > 40) { kp.on = 1; for (const q of [kp.a, kp.b]) { if (q.m != null) IN.up && IN.up(q.m, 'touch'); q.m = null; } kp.d = dist([kp.a, kp.b]); kp.n = KV.n; kp.cx = KV.cx; kp.mx = (kp.a.x + kp.b.x) / 2; }
    if (kp.on) { const f = kp.d / dist([kp.a, kp.b]); IN.view && IN.view('zoom', kp.n * f, kp.cx + (kp.mx / W() - .5) * kp.n * (1 - f)); return; }
    if (da * db < 0 && Math.abs(da - db) > 12) return; // 벌리는 중: 옆 건반이 드르륵 울리지 않게
  }
  if (p.zoomed) return;
  if (p.z == 'k' && IN.keys) { // 미끄러지며 이어 치기(글리산도): 옆 건반으로 넘어가면 그 건반이 울림. 손끝 떨림(붙잡은 음은 26px, 그 밖은 건반 끝 6px)으로는 바뀌지 않음
    const mv = Math.hypot(e.clientX - p.x0, e.clientY - p.y0); if (p.snap && mv < 26) return;
    const k = e.clientY >= hitY() - 30 ? pick(e.clientX, e.clientY) : null, m = k ? k.m : null; if (m == p.m) return;
    if (p.m != null && m != null) { const q = keyRect(p.m); if (e.clientX > q.x0 - 6 && e.clientX < q.x1 + 6 && e.clientY > q.y0 - 6 && e.clientY < q.y1 + 6) return; }
    if (p.m != null) IN.up && IN.up(p.m, 'touch'); p.m = m; p.snap = 0; if (m != null) { IN.last = performance.now(); IN.down && IN.down(m, force(e, k.v) * .85, 'touch'); }
  }
  else if (p.z == 'l' && IN.lane) { const ls = [...ptr.values()].filter(q => q.z == 'l'); if (ls.length >= 2 && pinch) { const f = pinch.d / dist(ls); IN.view && IN.view('zoom', pinch.n * f, pinch.cx + (pinch.mx / W() - .5) * pinch.n * (1 - f)); } else if (ls.length == 1) IN.view && IN.view('pan', -dx / KV.s); }
});
const end = e => { const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); if (kp && (p == kp.a || p == kp.b)) { if (kp.on) { kp.a.zoomed = kp.b.zoomed = 1; IN.view && IN.view('zoomed'); } kp = null; } if (p.m != null) IN.up && IN.up(p.m, 'touch'); if ([...ptr.values()].filter(q => q.z == 'l').length < 2 && pinch) { pinch = null; IN.view && IN.view('zoomed'); } if (p.z == 'l' && Math.hypot(p.x - p.x0, p.y - p.y0) < 8) IN.view && IN.view('tap', p.x, p.y); };
el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
el.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) IN.view && IN.view('zoom', KV.n * (1 + clamp(e.deltaY, -60, 60) * .004), KV.cx); else IN.view && IN.view('pan', e.deltaX / KV.s); }, { passive: false });
/* 88건반 지도(위 띠 안 그림판): 누르거나 끌면 그 자리로 */
export function hookMap(c) {
  const to = e => { const r = c.getBoundingClientRect(); IN.view && IN.view('to', clamp((e.clientX - r.left - 2) / Math.max(1, r.width - 4), 0, 1) * 52 - 26); };
  c.addEventListener('pointerdown', e => { e.preventDefault(); c.dragId = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch { } to(e); });
  c.addEventListener('pointermove', e => { if (c.dragId == e.pointerId) to(e); });
  const off = e => { if (c.dragId == e.pointerId) c.dragId = null; }; c.addEventListener('pointerup', off); c.addEventListener('pointercancel', off);
  c.addEventListener('click', e => to(e)); // 누를 수 있는 것으로 알려야 손가락이 옆 화살표 단추로 끌려가지 않는다(브라우저 터치 보정)
}
/* 컴퓨터 자판: a=도, w=도#, s=레 … (z·x 로 옥타브), 띄어쓰기 = 페달 */
const KM = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17 };
addEventListener('keydown', e => {
  if (e.repeat || e.target.tagName == 'INPUT' || e.target.tagName == 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.key.toLowerCase();
  if (c == ' ') { e.preventDefault(); IN.pedal && IN.pedal(1); return; } if (c == 'z' || c == 'x') { IN.base = clamp(IN.base + (c == 'z' ? -12 : 12), 24, 96); IN.view && IN.view('oct', IN.base); return; }
  if (c in KM && IN.keys) { const m = IN.base + KM[c]; IN.held.set(c, m); IN.down && IN.down(m, .7, 'kbd'); }
});
addEventListener('keyup', e => { if (e.target.tagName == 'TEXTAREA' || e.target.tagName == 'INPUT') return; const c = e.key.toLowerCase(); if (c == ' ') { IN.pedal && IN.pedal(0); return; } const m = IN.held.get(c); if (m != null) { IN.held.delete(c); IN.up && IN.up(m, 'kbd'); } });
addEventListener('blur', () => { for (const [, m] of IN.held) IN.up && IN.up(m, 'kbd'); IN.held.clear(); for (const [, p] of ptr) if (p.m != null) IN.up && IN.up(p.m, 'touch'); ptr.clear(); kp = null; });
/* 전자 건반(MIDI): 연결 단추를 눌렀을 때만 묻는다 */
export async function midi() {
  if (!navigator.requestMIDIAccess) return -1;
  try { const acc = await navigator.requestMIDIAccess(); const hook = () => { let n = 0; for (const i of acc.inputs.values()) { n++; i.onmidimessage = ev => { const [s, a, b] = ev.data, c = s & 0xf0; if (c == 0x90 && b > 0) IN.down && IN.down(a, b / 127, 'midi'); else if (c == 0x80 || (c == 0x90 && b == 0)) IN.up && IN.up(a, 'midi'); else if (c == 0xb0 && a == 64) IN.pedal && IN.pedal(b >= 64 ? 1 : 0); }; } IN.midi = n; }; hook(); acc.onstatechange = hook; return IN.midi; } catch { return -2; }
}
