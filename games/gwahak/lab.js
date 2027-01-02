// 실험 돌리기: 카메라, 손가락(집기·끌기·두 손가락 확대), 길잡이, 맞혀 보기 → 손으로 하기 → 왜 그럴까, 이어 하기 자리
import { T, $, V, PI, clamp, mix, damp, cam, ren, S, W, H, toScreen, snd, BY, tweens, port, low, onsize } from './base.js';
import * as GD from './guide.js';
import { say, title, toast, talk, hush, readout, acts, tag, tagEnd, ask, why, result, safe, close as shClose, sheetOn, isOpen, btn, lay } from './ui.js';
export const LV = ['새싹', '초등', '중등', '어른'];
/* ---------- 카메라 ---------- */
export const vw = { t: V(0, BY + .08, 0), d: 1.4, y: 0, p: .5, d0: 1.4, y0: 0, p0: .5 }, cu = { t: V(0, BY, 0), d: 3, y: 0, p: .5 };
export const look = (t, d, y = 0, p = .5) => { vw.t.copy(t); vw.d = vw.d0 = d; vw.y = vw.y0 = y; vw.p = vw.p0 = p; };
/* 가로 w m, 세로 h m 가 화면(안내판·단추를 뺀 곳)에 들어오는 거리 */
export const fitD = (w, h, k = 1) => { const f = Math.tan(cam.fov * PI / 360), a = W / H, uh = low() ? .72 : port() ? .62 : .7; return Math.max(h / 2 / (f * uh), w / 2 / (f * a * (low() ? .42 : .92))) * k; };
let vo = 0; onsize.push(() => { vo = -1; }); /* 화면이 돌아가면 다시 맞춘다 */
export const camTick = dt => { const k = 1 - Math.exp(-dt * 5); cu.t.lerp(vw.t, k); cu.d = mix(cu.d, vw.d, k); cu.y = mix(cu.y, vw.y, k); cu.p = mix(cu.p, vw.p, k); const sy = low() ? .055 : port() ? .03 : 0; /* 세로 화면: 위 글줄·아래 단추 사이 가운데에 오게 · 가로 폰: 왼쪽은 글 상자 자리라 장면을 오른쪽 빈 곳 가운데로 */ const ox = low() ? .29 * W : 0; if (ox != vo) { vo = ox; if (ox) cam.setViewOffset(W, H, -ox / 2, 0, W, H); else cam.clearViewOffset(); } cam.position.set(cu.t.x + Math.sin(cu.y) * Math.cos(cu.p) * cu.d, cu.t.y + Math.sin(cu.p) * cu.d, cu.t.z + Math.cos(cu.y) * Math.cos(cu.p) * cu.d); cam.lookAt(cu.t.x, cu.t.y + sy * cu.d, cu.t.z); };
export const zoom = k => { vw.d = clamp(vw.d * k, vw.d0 * .4, vw.d0 * 1.9); }, near = () => vw.d < vw.d0 * .82, near1 = () => { vw.d = near() ? vw.d0 : vw.d0 * .62; }; /* 폰: 단추 하나로 가까이 ↔ 제자리 */
/* ---------- 손가락 ---------- */
const rc = new T.Raycaster(), nd = new T.Vector2(), pl = new T.Plane(), hit = V();
export const ray = (x, y) => { nd.set(x / W * 2 - 1, 1 - y / H * 2); rc.setFromCamera(nd, cam); return rc.ray; };
export const onY = (x, y, h) => { pl.set(V(0, 1, 0), -h); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
export const onZ = (x, y, z) => { pl.set(V(0, 0, 1), -z); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
export const onN = (x, y, n, p) => { pl.setFromNormalAndCoplanarPoint(n, p); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
const ptr = new Map(); let grab = null, pinch = null, orbit = null, dn = null;
export const A = { G: null, hot: [], cue: null, alive: 0, lv: 1, ex: null, t: 0, idle: 0, onFree: null, kd: {}, at: 0, over: 0, go: {} };
const pick = (x, y) => { let b = null, bd = 1e9; for (const h of A.hot) { if (h.off && h.off()) continue; const s = toScreen(h.p()); if (s.d > 1) continue; const r = Math.max(30, h.r || 44), d = Math.hypot(s.x - x, s.y - y); if (d < r && d - (h.pri || 0) * 20 < bd) { bd = d - (h.pri || 0) * 20; b = h; } } if (!b && A.hot.length && A.cue) { /* 화살표·손가락이 가리키는 곳을 눌렀으면 큰 화면이라 물건 가운데에서 멀어도 잡힌다 */ const c = A.cue(A.t); if (c && c.hand && Math.min(Math.hypot(c.x - x, c.y - y), Math.hypot((c.hx ?? c.x) - x, (c.hy ?? c.y) - y)) < 58) { bd = 1e9; for (const h of A.hot) { if (h.off && h.off()) continue; const s = toScreen(h.p()), d = Math.hypot(s.x - x, s.y - y); if (s.d <= 1 && d < bd) { bd = d; b = h; } } } } return b; };
const cv = ren.domElement;
cv.addEventListener('pointerdown', e => { snd.on(); if (sheetOn() || isOpen() || !A.alive) { return; } try { cv.setPointerCapture(e.pointerId); } catch { } ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); A.idle = 0; GD.G.idle = 0;
  if (ptr.size == 2) { if (grab) { grab.up && grab.up(e, 1); grab = null; } orbit = null; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), v: vw.d }; return; }
  dn = { x: e.clientX, y: e.clientY, t: performance.now(), c: cueNow() }; const h = pick(e.clientX, e.clientY); if (h) { grab = h; h.down && h.down(e); } else if (A.onFree && A.onFree(e)) { grab = { move: A.onFree.move, up: A.onFree.up }; } else orbit = { x: e.clientX, y: e.clientY, a: vw.y, b: vw.p }; });
cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; A.idle = 0;
  if (pinch && ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); vw.d = clamp(pinch.v * pinch.d / Math.max(20, d), vw.d0 * .4, vw.d0 * 1.9); return; }
  if (grab) { grab.move && grab.move(e); return; } if (orbit) { vw.y = clamp(orbit.a - (e.clientX - orbit.x) * .005, vw.y0 - .7, vw.y0 + .7); vw.p = clamp(orbit.b + (e.clientY - orbit.y) * .004, .08, 1.25); } });
const up = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (pinch) { if (ptr.size < 2) pinch = null; return; } const g = grab, hd = dn ? performance.now() - dn.t : 9e9, tap = hd < 450 && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 14; grab = null; orbit = null;
  /* 톡 눌러도 대신 해 주지 않는다 — 손 그림을 다시 보여 주고 어떻게 하는지 말해 준다(회장님 "힌트만 주던가 작업할때 버튼만 누르면 어떻게해") */
  if (tap && dn.c && dn.c.hand && dn.c.hand != 'tap' && !(dn.c.hand == 'hold' && hd > 200) && nearCue(dn.c, e.clientX, e.clientY)) { A.idle = 9; const h = HOW[dn.c.hand]; h && toast(h); }
  if (g) { g.up && g.up(e, tap && g.tap ? 2 : 0); tap && g.tap && g.tap(e); } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { if (A.alive) zoom(e.deltaY > 0 ? 1.1 : .9); }, { passive: true });
export const dropGrab = () => { if (grab && grab.up) grab.up({ clientX: 0, clientY: 0 }, 1); grab = null; orbit = null; pinch = null; ptr.clear(); };
/* ---------- 손 그림 가까이를 톡 눌렀을 때 하는 말 ---------- */
const HOW = { drag: '손가락을 대고 끌어 옮겨요', turn: '손가락을 대고 빙 돌려요', hold: '손가락으로 꾹 누르고 있어요', rub: '손가락으로 문질러요', up: '잡고 위로 올려요', down: '잡고 아래로 내려요', left: '잡고 왼쪽으로 밀어요', right: '잡고 오른쪽으로 밀어요' };
const cueNow = () => { try { return !A.paused && A.alive && A.cue ? A.cue(A.t) : null; } catch { return null; } };
const nearCue = (c, x, y) => [[c.hx ?? c.x, c.hy ?? c.y], [c.x, c.y], [c.tx, c.ty]].some(q => q[0] != null && Math.hypot(q[0] - x, q[1] - y) < 90);
/* ---------- 실험이 쓰는 도구 ---------- */
class Stop extends Error { } const waits = [];
const wait = f => new Promise((ok, no) => { if (!A.alive) return no(new Stop()); waits.push({ f, ok, no }); }), sleep = s => { const e = A.t + s; return wait(() => A.t >= e); };
const runWaits = () => { for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; let v = 0; try { v = w.f(); } catch (e) { console.error(e); } if (v) { waits.splice(i, 1); w.ok(v); } } };
const killWaits = () => { for (const w of waits.splice(0)) w.no(new Stop()); };
const sp = V(); export const scr = p => toScreen(p);
let lineK = ''; const line = (t, ic) => { if (say(t, ic) && (GD.novice('say') || A.lv == 0)) talk(t); };
Object.assign(A, { wait, sleep, Stop, look, fitD, scr, onY, onZ, onN, say: line, toast, talk, readout, acts, tag, safe, btn,
  grade: (v, p, o = {}) => { const s = p.isVector3 ? toScreen(p) : p; GD.grade(v, s.x, s.y - 30, { snd, ...o }); },
  ask: o => { GD.hide(); A.paused = 1; return ask(o).then(i => { if (o.ok != null) hooks.guess && hooks.guess(A.ex.id, i == o.ok); return i; }).finally(() => { A.paused = 0; }); }, why: o => { GD.hide(); A.paused = 1; return why(o).finally(() => { A.paused = 0; }); },
  bpos: k => { const b = document.querySelector(`#act [data-k="${k}"]`); if (!b || !b.offsetParent) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 4 }; },
  banner: GD.banner, did: GD.did, novice: GD.novice, step: i => { A.ph = i; nameBar(i); if (A.kd.st !== i) { A.kd.st = i; A.mark && A.mark(A.at); } },
  /* 걸음마다 저장: L = [[하기, 건너뛸 때 그 상태만 만들기], ...]. 이어 들어오면 from 앞 걸음은 ff 만 한다(소개·맞혀 보기를 다시 틀지 않음) */
  seq: async (from, L) => { for (let i = 0; i < L.length; i++) { const s = L[i]; if (!s) continue; const [run, ff] = typeof s == 'function' ? [s] : s; if (i < from) { if (ff) await ff(); continue; } A.at = i; A.mark && A.mark(i); await run(); } A.at = L.length; A.mark && A.mark(L.length); },
  keep: (k, v) => { A.kd[k] = v; A.mark && A.mark(A.at); return v; }, win: (id, v) => hooks.win && hooks.win(id, v) });
/* 걸음 이름: 실험마다 st = ['맞혀 보기', ['중등부터 하는 걸음', 2], …] 또는 수준 => 목록. 그 수준에서 하는 걸음만 추린다(cur 는 미션이 데려온 걸음) */
export const stList = (x, lv = A.lv, cur = -1) => (typeof x.st == 'function' ? x.st(lv) : x.st || []).map((s, i) => Array.isArray(s) ? { i, t: s[0], lv: s[1] } : { i, t: s, lv: 0 }).filter(q => q.lv <= lv || q.i == cur);
const nameBar = i => { const L = stList(A.ex, A.lv, i), p = Math.max(0, L.findIndex(q => q.i == i)); title(A.ex.nm, L.length, p, L[p] ? L[p].t : ''); };
/* ---------- 시작·끝 ---------- */
let hooks = {}; export const setHooks = h => { hooks = h; };
export async function start(ex, from = 0, kd = {}, gf = {}) {
  stop(); A.ex = ex; A.alive = 1; A.t = 0; A.idle = 0; A.ph = 0; A.cue = null; A.hot = []; A.onFree = null; A.paused = 0; A.kd = { lv: A.lv, ...kd }; A.at = from; A.over = 0; A.go = A.kd.go = { ...(kd.go || {}), ...(gf || {}) }; /* 미션이 데려온 자리(예: 새싹이어도 달걀 띄우기)도 저장해 둔다 */ GD.reset(); GD.hud(1); A.G = new T.Group(); S.add(A.G); nameBar(0); safe(ex.safe || ''); readout(null); acts(null); say(null);
  const X = ex.make(A); A.X = X; hooks.show && hooks.show(1); lay();
  try { await X.run(from); if (!A.alive) return; await end(); } catch (e) { if (!(e instanceof Stop)) { console.error(e); toast('잠깐 문제가 생겼어요. 다시 해 볼게요'); } }
}
async function end() { GD.hide(); acts(null); readout(null); say(null); A.over = 1; snd.great(); hooks.done && hooks.done(A.ex.id); const k = await result({ t: `${A.ex.nm} 끝!`, p: A.ex.life || '', strip: hooks.strip, btns: hooks.after ? hooks.after(A.ex) : [{ k: 'again', t: '한 번 더' }, { k: 'map', t: '지도 보기', c: 'g' }] }); if (!A.alive) return; k == 'again' ? hooks.again && hooks.again(A.ex) : k == 'next' ? hooks.next && hooks.next(A.ex) : hooks.menu && hooks.menu(A.ex); }
export function stop() { if (!A.G) return; cam.clearViewOffset(); vo = -1; A.alive = 0; killWaits(); dropGrab(); shClose(); hush(); snd.quiet(); A.X && A.X.free && A.X.free(); S.remove(A.G); A.G.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) for (const q of [].concat(m)) { for (const k in q) if (q[k] && q[k].isTexture) q[k].dispose(); q.dispose(); } }); A.G = null; A.X = null; A.hot = []; A.cue = null; GD.hide(); GD.hud(0); acts(null); readout(null); say(null); safe(''); tagEnd(); }
/* ---------- 매 장면 ---------- */
export function tick(dt) {
  if (!A.alive) return; A.t += dt; if (!A.paused) { A.idle += dt; GD.G.idle = A.idle; } runWaits(); A.X && A.X.tick && A.X.tick(dt, A.t);
  let c = !A.paused && A.cue ? A.cue(A.t) : null; if (c) { const help = c.always || GD.novice(c.v || 'x') || A.idle > 2.5 || A.lv == 0; if (!help) c = { ...c, hand: null }; } GD.draw(c, A.t); tagEnd();
}
