// 실험 돌리기: 카메라, 손가락(집기·끌기·두 손가락 확대), 길잡이, 맞혀 보기 → 손으로 하기 → 왜 그럴까, 이어 하기 자리
import { T, $, V, PI, clamp, mix, damp, cam, ren, S, W, H, toScreen, snd, BY, tweens, port, low } from './base.js';
import * as GD from './guide.js';
import { say, title, toast, talk, hush, readout, acts, tag, tagEnd, ask, why, result, safe, close as shClose, sheetOn, isOpen, btn, lay } from './ui.js';
export const LV = ['새싹', '초등', '중등', '어른'];
/* ---------- 카메라 ---------- */
export const vw = { t: V(0, BY + .08, 0), d: 1.4, y: 0, p: .5, d0: 1.4, y0: 0, p0: .5 }, cu = { t: V(0, BY, 0), d: 3, y: 0, p: .5 };
export const look = (t, d, y = 0, p = .5) => { vw.t.copy(t); vw.d = vw.d0 = d; vw.y = vw.y0 = y; vw.p = vw.p0 = p; };
/* 가로 w m, 세로 h m 가 화면(안내판·단추를 뺀 곳)에 들어오는 거리 */
export const fitD = (w, h, k = 1) => { const f = Math.tan(cam.fov * PI / 360), a = W / H, uh = low() ? .78 : port() ? .62 : .7; return Math.max(h / 2 / (f * uh), w / 2 / (f * a * (low() ? .62 : .92))) * k; };
export const camTick = dt => { const k = 1 - Math.exp(-dt * 5); cu.t.lerp(vw.t, k); cu.d = mix(cu.d, vw.d, k); cu.y = mix(cu.y, vw.y, k); cu.p = mix(cu.p, vw.p, k); const sy = low() ? .02 : port() ? .03 : 0; /* 세로 화면: 위 글줄·아래 단추 사이 가운데에 오게 */ cam.position.set(cu.t.x + Math.sin(cu.y) * Math.cos(cu.p) * cu.d, cu.t.y + Math.sin(cu.p) * cu.d, cu.t.z + Math.cos(cu.y) * Math.cos(cu.p) * cu.d); cam.lookAt(cu.t.x, cu.t.y + sy * cu.d, cu.t.z); };
export const zoom = k => { vw.d = clamp(vw.d * k, vw.d0 * .4, vw.d0 * 1.9); };
/* ---------- 손가락 ---------- */
const rc = new T.Raycaster(), nd = new T.Vector2(), pl = new T.Plane(), hit = V();
export const ray = (x, y) => { nd.set(x / W * 2 - 1, 1 - y / H * 2); rc.setFromCamera(nd, cam); return rc.ray; };
export const onY = (x, y, h) => { pl.set(V(0, 1, 0), -h); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
export const onZ = (x, y, z) => { pl.set(V(0, 0, 1), -z); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
export const onN = (x, y, n, p) => { pl.setFromNormalAndCoplanarPoint(n, p); return ray(x, y).intersectPlane(pl, hit) ? hit.clone() : null; };
const ptr = new Map(); let grab = null, pinch = null, orbit = null, dn = null;
export const A = { G: null, hot: [], cue: null, alive: 0, lv: 1, ex: null, t: 0, idle: 0, onFree: null, kd: {}, at: 0, over: 0, go: {} };
const pick = (x, y) => { let b = null, bd = 1e9; for (const h of A.hot) { if (h.off && h.off()) continue; const s = toScreen(h.p()); if (s.d > 1) continue; const r = Math.max(30, h.r || 44), d = Math.hypot(s.x - x, s.y - y); if (d < r && d - (h.pri || 0) * 20 < bd) { bd = d - (h.pri || 0) * 20; b = h; } } return b; };
const cv = ren.domElement;
cv.addEventListener('pointerdown', e => { snd.on(); if (sheetOn() || isOpen() || !A.alive || gh) { return; } try { cv.setPointerCapture(e.pointerId); } catch { } ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); A.idle = 0; GD.G.idle = 0;
  if (ptr.size == 2) { if (grab) { grab.up && grab.up(e, 1); grab = null; } orbit = null; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), v: vw.d }; return; }
  dn = { x: e.clientX, y: e.clientY, t: performance.now(), c: cueNow() }; /* 누르는 순간의 손 그림(누르면 바뀌는 것이 있어서) */ const h = pick(e.clientX, e.clientY); if (h) { grab = h; h.down && h.down(e); } else if (A.onFree && A.onFree(e)) { grab = { move: A.onFree.move, up: A.onFree.up }; } else orbit = { x: e.clientX, y: e.clientY, a: vw.y, b: vw.p }; });
cv.addEventListener('pointermove', e => { const q = ptr.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; A.idle = 0;
  if (pinch && ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); vw.d = clamp(pinch.v * pinch.d / Math.max(20, d), vw.d0 * .4, vw.d0 * 1.9); return; }
  if (grab) { grab.move && grab.move(e); return; } if (orbit) { vw.y = clamp(orbit.a - (e.clientX - orbit.x) * .005, vw.y0 - .7, vw.y0 + .7); vw.p = clamp(orbit.b + (e.clientY - orbit.y) * .004, .08, 1.25); } });
const up = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (pinch) { if (ptr.size < 2) pinch = null; return; } const g = grab, tap = dn && performance.now() - dn.t < 450 && Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 14; grab = null; orbit = null;
  const c = tap && !gh ? dn.c : null; /* 톡 눌렀는데 손 그림이 끌기·돌리기·꾹·문지르기거나 톡 자리를 빗나갔으면 손이 대신 한다 */
  if (c && c.hand && !(g && g.tap && (c.hand == 'tap' || c.ring != null)) && (!g || nearCue(c, e.clientX, e.clientY)) && ghStart(c, g, e.clientX, e.clientY)) return;
  if (g) { g.up && g.up(e, tap && g.tap ? 2 : 0); tap && g.tap && g.tap(e); } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { if (A.alive) zoom(e.deltaY > 0 ? 1.1 : .9); }, { passive: true });
export const dropGrab = () => { if (grab && grab.up) grab.up({ clientX: 0, clientY: 0 }, 1); if (gh && gh.h && gh.h.up) gh.h.up(gev(0, 0), 1); gh = null; grab = null; orbit = null; pinch = null; ptr.clear(); };
/* ---------- 도와주는 손: 손 그림 자리를 톡 누르면 그 손길(끌기·돌리기·꾹·문지르기·때 맞춰 톡)을 한 번 대신 해 준다 ---------- */
let gh = null; const gev = (x, y) => ({ clientX: x, clientY: y, pointerId: -7, gh: 1 }), DIR = { up: [0, -130], down: [0, 130], left: [-130, 0], right: [130, 0] };
const cueNow = () => { try { return !A.paused && A.alive && A.cue ? A.cue(A.t) : null; } catch { return null; } };
const nearCue = (c, x, y) => [[c.hx ?? c.x, c.hy ?? c.y], [c.x, c.y], [c.tx, c.ty]].some(q => q[0] != null && Math.hypot(q[0] - x, q[1] - y) < 90);
export const helping = () => !!gh;
const actAt = (X, Y) => { let b = null, bd = 64; document.querySelectorAll('#act.on button').forEach(e => { const r = e.getBoundingClientRect(), d = Math.hypot(Math.max(0, Math.abs(r.left + r.width / 2 - X) - r.width / 2), Math.max(0, Math.abs(r.top + r.height / 2 - Y) - r.height / 2)); if (d < bd) { bd = d; b = e; } }); return b; };
function ghStart(c, g, x, y) {
  const h = c.hand, X = c.hx ?? c.x, Y = c.hy ?? c.y, own = (px, py) => { const q = pick(px, py); if (g && g != q) { g.up && g.up(gev(x, y), 1); g = null; } if (!q) return null; if (!g) q.down && q.down(gev(px, py)); return q; };
  if (h == 'drag' || DIR[h]) { const q = own(X, Y); if (!q) return 0; const b = h == 'drag' ? (c.alt ? c.alt[Math.random() * c.alt.length | 0] : [c.tx, c.ty]) : [X + DIR[h][0], Y + DIR[h][1]]; gh = { k: 'drag', h: q, a: [X, Y], b, t: 0, d: .85 }; return 1; }
  if (h == 'turn' && c.dial) { g && g.up && g.up(gev(x, y), 1); gh = { k: 'turn', t: 0, d: 1.2 }; return 1; }
  if (h == 'hold') { const q = own(c.x, c.y); if (!q) return 0; gh = { k: 'hold', h: q, x: c.x, y: c.y, t: 0 }; return 1; }
  if (h == 'rub') { const r = Math.min(60, c.hr || 50), q = own(X + r, Y); if (!q) return 0; gh = { k: 'rub', h: q, x: X, y: Y, r, t: 0, d: 2.4 }; return 1; }
  if (h == 'tap') { if (g) { g.up && g.up(gev(x, y), 1); } gh = { k: 'tap', t: 0 }; return 1; }
  return 0; }
function ghTick(dt) {
  const g = gh; g.t += dt; const c = cueNow(), end = (p, k = 0) => { if (gh == g) gh = null; g.h && g.h.up && g.h.up(gev(p[0], p[1]), k); return p; };
  if (g.k == 'drag') { const f = Math.min(1, g.t / g.d), e = f * f * (3 - 2 * f), p = [mix(g.a[0], g.b[0], e), mix(g.a[1], g.b[1], e)]; g.h.move && g.h.move(gev(p[0], p[1])); return f >= 1 ? end(p) : p; }
  if (g.k == 'turn') { const pt = v => { const q = -PI / 2 + v * 4.712; return [g.c[0] + Math.cos(q) * 40, g.c[1] + Math.sin(q) * 40]; };
    if (!g.h) { if (!c || !c.dial) { gh = null; return null; } const [L, lo, hi] = c.dial; g.c = [c.x, c.y]; g.L = L; g.m = (lo + hi) / 2; const p = pt(L); g.h = pick(p[0], p[1]); if (!g.h) { gh = null; return null; } g.h.down && g.h.down(gev(p[0], p[1])); }
    const p = pt(mix(g.L, g.m, Math.min(1, g.t / .8))); g.h.move && g.h.move(gev(p[0], p[1])); return g.t > g.d ? end(p) : p; }
  if (g.k == 'hold') { const b = c && c.bar, p = [g.x, g.y]; return !c || (b ? b.p >= b.z0 + (b.z1 - b.z0) * .4 : g.t > 1.5 || (c.hand && c.hand != 'hold')) || g.t > 25 ? end(p) : p; } /* 붓는 동안엔 손 그림이 숨으니 눈금만 본다 */
  if (g.k == 'rub') { const a = g.t * 7, p = [g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r * .7]; g.h.move && g.h.move(gev(p[0], p[1])); return g.t > g.d || !c || (c.hand && c.hand != 'rub') ? end(p) : p; }
  if (g.k == 'tap') { if (!c) { gh = null; return null; } const X = c.hx ?? c.x, Y = c.hy ?? c.y; if (c.ring != null && !c.now && g.t < 4) return [X, Y]; gh = null; const ab = actAt(X, Y); if (ab) { const o = $('act')._on; o && o(ab.dataset.k, 1); o && o(ab.dataset.k, 0); return [X, Y]; } /* 아래 단추를 가리키면 그 단추를 */
    const q = pick(X, Y); if (q) { q.down && q.down(gev(X, Y)); q.up && q.up(gev(X, Y), q.tap ? 2 : 0); q.tap && q.tap(gev(X, Y)); } return [X, Y]; }
  gh = null; return null; }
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
  banner: GD.banner, did: GD.did, novice: GD.novice, step: (i, n) => { A.ph = i; title(A.ex.nm, n || A.ex.n || 0, i); },
  /* 걸음마다 저장: L = [[하기, 건너뛸 때 그 상태만 만들기], ...]. 이어 들어오면 from 앞 걸음은 ff 만 한다(소개·맞혀 보기를 다시 틀지 않음) */
  seq: async (from, L) => { for (let i = 0; i < L.length; i++) { const s = L[i]; if (!s) continue; const [run, ff] = typeof s == 'function' ? [s] : s; if (i < from) { if (ff) await ff(); continue; } A.at = i; A.mark && A.mark(i); await run(); } A.at = L.length; A.mark && A.mark(L.length); },
  keep: (k, v) => { A.kd[k] = v; A.mark && A.mark(A.at); return v; }, win: (id, v) => hooks.win && hooks.win(id, v) });
/* ---------- 시작·끝 ---------- */
let hooks = {}; export const setHooks = h => { hooks = h; };
export async function start(ex, from = 0, kd = {}, gf = {}) {
  stop(); A.ex = ex; A.alive = 1; A.t = 0; A.idle = 0; A.ph = 0; A.cue = null; A.hot = []; A.onFree = null; A.paused = 0; A.kd = { lv: A.lv, ...kd }; A.at = from; A.over = 0; A.go = A.kd.go = { ...(kd.go || {}), ...(gf || {}) }; /* 미션이 데려온 자리(예: 새싹이어도 달걀 띄우기)도 저장해 둔다 */ GD.reset(); GD.hud(1); A.G = new T.Group(); S.add(A.G); title(ex.nm, ex.n || 0, 0); safe(ex.safe || ''); readout(null); acts(null); say(null);
  const X = ex.make(A); A.X = X; hooks.show && hooks.show(1); lay();
  try { await X.run(from); if (!A.alive) return; await end(); } catch (e) { if (!(e instanceof Stop)) { console.error(e); toast('잠깐 문제가 생겼어요. 다시 해 볼게요'); } }
}
async function end() { GD.hide(); acts(null); readout(null); say(null); A.over = 1; snd.great(); hooks.done && hooks.done(A.ex.id); const k = await result({ t: `${A.ex.nm} 끝!`, p: (GD.G.hit ? `딱 맞춘 손길 ${GD.G.hit}번` + (GD.G.best > 2 ? ` · ${GD.G.best}번 연속` : '') + '. ' : '') + (A.ex.life || ''), strip: hooks.strip, btns: [{ k: 'again', t: '한 번 더' }, { k: 'next', t: '다른 실험', c: 'g' }] }); if (!A.alive) return; k == 'again' ? hooks.again && hooks.again(A.ex) : k == 'mis' ? hooks.mis && hooks.mis() : hooks.menu && hooks.menu('pick'); }
export function stop() { if (!A.G) return; A.alive = 0; killWaits(); dropGrab(); shClose(); hush(); snd.quiet(); A.X && A.X.free && A.X.free(); S.remove(A.G); A.G.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) for (const q of [].concat(m)) { for (const k in q) if (q[k] && q[k].isTexture) q[k].dispose(); q.dispose(); } }); A.G = null; A.X = null; A.hot = []; A.cue = null; GD.hide(); GD.hud(0); acts(null); readout(null); say(null); safe(''); tagEnd(); }
/* ---------- 매 장면 ---------- */
export function tick(dt) {
  if (!A.alive) return; A.t += dt; if (!A.paused) { A.idle += dt; GD.G.idle = A.idle; } runWaits(); A.X && A.X.tick && A.X.tick(dt, A.t);
  const gp = gh && !A.paused ? ghTick(dt) : null; if (gp) A.idle = 0;
  let c = !A.paused && A.cue ? A.cue(A.t) : null; if (c) { const help = c.always || GD.novice(c.v || 'x') || A.idle > 2.5 || A.lv == 0; if (gp) c = { ...c, hand: 'hold', hx: gp[0], hy: gp[1] }; else if (!help) c = { ...c, hand: null }; } GD.draw(c, A.t); tagEnd();
}
