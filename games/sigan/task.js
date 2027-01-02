// 손으로 하는 일: 단계를 차례로 한다. 손 그림은 어떻게 하는지만 보여 주고, 끌기·당기기·꾹 누르기·돌리기는 모두 직접 한다
import { T, V, $, PI, clamp, mix, sm, ren, cam, toScreen, onPlane, shot, snd, W, H, shuf, CU, CAM, camBusy } from './base.js'; import { hint, pop, combo, bar, picks, pad, line, toast, ICO } from './ui.js';
export const K = { run: null, i: 0, st: null, g: { sum: 0, max: 0, n: 0, hit: 0, c: 0, best: 0 }, miss: 0, idle: 0, quiet: () => 0, busy: () => 0, lv: 0, onGest: null };
const P = { down: 0, x: 0, y: 0, x0: 0, y0: 0, t0: 0, far: 0 }, up0 = V(0, 1, 0);
const scr = q => { if (!q) return null; if (q.isVector3) { const s = toScreen(q); return s.d > 1 ? null : s; } return q; };
export const grade = (v, x, y, t, still) => { const g = K.g; g.sum += v; g.max += 2; g.n++; if (v == 2) { g.hit++; g.c++; g.best = Math.max(g.best, g.c); } else g.c = 0; still || combo(g.c); pop(v, x ?? W / 2, y ?? H * .42, t); v == 2 ? snd.great() : v == 1 ? snd.ok() : snd.bad(); K.onGrade && K.onGrade(v); };
export const stars = () => { const g = K.g; if (!g.max) return K.miss ? 2 : 3; const r = g.sum / g.max; return r >= .75 ? 3 : r >= .45 ? 2 : 1; };
/* ---------- 차례 돌리기 ---------- */
export const start = (run, i0 = 0) => { stop(); K.run = run; K.g = { sum: 0, max: 0, n: 0, hit: 0, c: 0, best: 0 }; K.miss = 0; for (let k = 0; k < i0 && k < run.steps.length; k++) run.steps[k].fin && run.steps[k].fin(); go(i0); };
export const stop = () => { const s = K.st; s && s.leave && s.leave(); K.run = null; K.st = null; clean(); };
const clean = () => { hint(); bar(); picks(); pad(); P.down = 0; };
const go = i => { const r = K.run; if (!r) return; clean(); K.i = i; if (i >= r.steps.length) { K.st = null; r.done && r.done(stars()); return; } const s = K.st = r.steps[i]; s.v = s.v0 ?? 0; s.t = 0; s.acc = 0; s.n = 0; s.ok = 0; s.wt = 0; s.tries = 0; s.full = 0; s.dir = null; K.idle = 0; if (s.k == 'drag' && !s.at) s.at = s.from; s.cam && shot(typeof s.cam == 'function' ? s.cam() : s.cam, s.camT ?? 1.1); s.enter && s.enter(s); s.say && line(r.who || '', typeof s.say == 'function' ? s.say() : s.say); ui(s); r.onStep && r.onStep(i); };
export const next = () => { const s = K.st; if (!s || s.ok) return; s.ok = 1; clean(); K.onGest && K.onGest(s.k); s.leave && s.leave(); const d = s.after ?? .6; setTimeout(() => { if (K.st == s) go(K.i + 1); }, d * 1000); };
export const redo = () => { if (K.st) go(K.i); };
/* 단계마다 화면 아래 단추·막대 */
const ui = s => { if (s.k == 'pick') { const L = shuf(s.opts.map((o, i) => ({ ...o, i }))); s.L = L; picks(L.map(o => ({ h: o.h })), (j, b) => { const o = L[j]; if (s.ok) return; if (o.ok) { b.classList.add('ok'); s.tries ? grade(0, b.getBoundingClientRect().x + 60, b.getBoundingClientRect().y - 30, '맞아요') : grade(2, b.getBoundingClientRect().x + 60, b.getBoundingClientRect().y - 30, '맞아요!'); s.on && s.on(o, 1); next(); } else { s.tries++; K.miss++; b.classList.add('no'); snd.bad(); s.on && s.on(o, 0); s.why && toast(typeof s.why == 'function' ? s.why(o) : s.why, 2.6); } }); }
  if (s.k == 'hold') pad([{ t: s.btn || '꾹', ic: s.ic || ICO.hold, c: 'big' }], (i, dn) => { if (s.k == 'hold') { if (dn) { P.hold = 1; s.hd = performance.now(); K.idle = 0; } else { P.hold = 0; if (performance.now() - s.hd < 260 && s.v < (s.lo ?? 0) * .9 + .04) help(s); else release(s); } } });
  if (s.k == 'tilt') pad([{ t: '왼쪽', ic: ICO.left }, { t: '오른쪽', ic: ICO.right }], (i, dn) => { s.key = dn ? (i ? 1 : -1) : 0; });
  if (s.k == 'hold' || s.k == 'slide' || s.k == 'tilt') bar(s.k == 'tilt' ? 0 : s.v, s.lo ?? 0, s.hi ?? 0, s.unit ? s.unit(s.v) : '');
};
/* ---------- 손가락 ---------- */
const cv = ren.domElement;
cv.addEventListener('pointerdown', e => { const s = K.st; if (!s || s.ok || K.busy()) return; e.preventDefault(); snd.on(); Object.assign(P, { down: 1, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), far: 0, a: null }); K.idle = 0; tfx(e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch { /* 시험용 손가락 */ } if (s.k == 'pull') { pstart(s); return; } if (s.k == 'drag') { const p = grab(s, e.clientX, e.clientY); P.g = p; } if (s.k == 'turn') { const c = scr(s.at()); P.a = c ? Math.atan2(e.clientY - c.y, e.clientX - c.x) : null; } });
cv.addEventListener('pointermove', e => { const s = K.st; if (!s || !P.down) return; const dx = e.clientX - P.x, dy = e.clientY - P.y; P.x = e.clientX; P.y = e.clientY; P.far = Math.max(P.far, Math.hypot(P.x - P.x0, P.y - P.y0)); if (s.k == 'drag' && P.g) dmove(s, P.x, P.y); if (s.k == 'slide') { s.v = clamp(s.v + dx / (s.sens || 260)); s.set && s.set(s.v); } if (s.k == 'pull') pmove(s, dx, dy); if (s.k == 'tilt') s.key = clamp((P.x - P.x0) / 90, -1, 1); if (s.k == 'turn') twist(s, P.x, P.y); });
const upH = e => { const s = K.st; if (!s || !P.down) return; P.down = 0; const quick = performance.now() - P.t0 < 450 && P.far < 14; if (s.ok) return; if (s.k == 'pull' && P.far > 14) { prel(s); return; } if (s.k == 'drag' && P.g && P.far > 14) { drop(s); return; } if (s.k == 'tilt') s.key = 0; if (s.k == 'slide' && P.far > 14) { s.rel = 1; return; } if (quick) tap(s, e.clientX, e.clientY); };
cv.addEventListener('pointerup', upH); cv.addEventListener('pointercancel', upH);
/* 손가락이 닿은 자리에 바로 물결(누르는 순간 보이게) */ const tfx = (x, y) => { const d = document.createElement('i'); d.className = 'tfx'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); window.__tfx = performance.now(); setTimeout(() => d.remove(), 450); };
const near = (s, x, y, r) => { const c = scr(s.at && s.at()); return c && Math.hypot(c.x - x, c.y - y) < (r || s.r || 70); };
/* 톡: 맞는 자리면 그 일, 끌거나 돌릴 자리면 방법 알려 주기 */
const tap = (s, x, y) => { if (s.k == 'tap') { const ok = s.hit ? s.hit(x, y) : near(s, x, y); K.tn = (K.tn || 0) + 1; if (ok) { K.tok = (K.tok || 0) + 1; snd.pop(); const r = s.go ? s.go(x, y) : 1; if (r !== false) next(); } else { s.tries++; if (s.tries > 1) K.idle = 99; s.nope && s.nope(x, y); } return; }
  if (s.k == 'count') { const L = s.pts(), i = s.n, c = scr(L[i]); K.tn = (K.tn || 0) + 1; if (c && Math.hypot(c.x - x, c.y - y) < 56) { K.tok = (K.tok || 0) + 1; s.n++; snd.tick(); s.on && s.on(i, c); if (s.n >= L.length) next(); } else { s.tries++; K.idle = 99; } return; }
  if (near(s, x, y, 90) || K.lv == 0) help(s); };
/* 대신 해 주지 않는다: 어떻게 하는지만 알려 주고 손 그림을 다시 보여 준다 */
const HOW = { drag: '물건을 손가락으로 끌어 옮겨요', slide: '손가락으로 옆으로 밀어요', pull: '손가락으로 끌어당겨요', turn: '손가락으로 동그랗게 돌려요', hold: '단추를 꾹 누르고 있어요', tilt: '단추를 꾹 누르고 있어요' };
export const help = s => { s = s || K.st; if (!s || s.ok) return; K.idle = 99; HOW[s.k] && toast(HOW[s.k], 1.8); };
/* 끌기 */
const plane = (s, p) => { const n = s.plane == 'v' ? V().subVectors(cam.position, p).setY(0).normalize() : s.plane && s.plane.n ? s.plane.n : up0; return { n, p: s.plane && s.plane.p ? s.plane.p() : p }; };
const grab = (s, x, y, force) => { const p = s.from(), c = scr(p); if (!force && (!c || Math.hypot(c.x - x, c.y - y) > (s.r || (K.lv ? 80 : 110)))) return null; s.pl = plane(s, p.clone()); const q = onPlane(x, y, s.pl.n, s.pl.p); s.off = q ? p.clone().sub(q) : V(); s.grab && s.grab(); snd.pop(); return 1; };
const dmove = (s, x, y) => { const q = onPlane(x, y, s.pl.n, s.pl.p); if (!q) return; q.add(s.off); s.move && s.move(q); s.cur = q; };
const drop = s => { const p = s.cur || s.from(), b = scr(s.to()), a = scr(p), ok = s.drop ? s.drop(p) : a && b && Math.hypot(a.x - b.x, a.y - b.y) < (s.tol || (K.lv ? 70 : 105)); P.g = null; s.cur = null; if (ok) { snd.ok(); s.put && s.put(); next(); } else { s.tries++; K.idle = 99; s.back && s.back(); } };
/* 꾹 누르기: 막대가 차오르고, 초록 칸에서 떼면 성공 */
const release = s => { if (s.ok) return; const v = s.v, lo = s.lo ?? 0, hi = s.hi ?? 1; if (v < lo * .9 && !(s.lo == null)) { s.v = 0; s.rel0 && s.rel0(); return; } const m = (lo + hi) / 2, w = Math.max(.01, (hi - lo) / 2), q = v > hi ? 0 : Math.abs(v - m) < w * .45 ? 2 : 1; const c = $('pad').getBoundingClientRect(); grade(q, c.left + c.width / 2, c.top - 40); s.done && s.done(q); if (q || s.anyOk) next(); else { s.v = 0; s.tries++; K.miss++; s.reset && s.reset(); } };
/* 당기기: at 에서 to 쪽으로 손가락을 끄는 만큼 따라온다. 끝까지 당기면(rls 면 놓을 때) 한 번. 빠르기·때는 따지지 않는다 */
const pstart = s => { /* 아직 덜 돌아왔을 때 다시 잡으면 처음 방향 그대로 */ if (s.v > .04 && s.dir) { P.dir = s.dir; return; } const a = scr(s.at()), b = scr(s.to()); if (!a || !b) { P.dir = null; return; } const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, L = clamp(d, 60, Math.min(W, H) * .42); P.dir = { x: (b.x - a.x) / d / L, y: (b.y - a.y) / d / L }; s.dir = P.dir; s.grab && s.v < .1 && s.grab(); };
const pmove = (s, dx, dy) => { if (!P.dir) return; s.v = clamp(s.v + dx * P.dir.x + dy * P.dir.y, 0, 1); if (s.full && s.v < .3) { s.full = 0; s.grab && s.grab(); } s.set && s.set(s.v, !s.full); if (!s.rls && !s.full && s.v >= .98) { s.full = 1; pone(s, 2); } };
const pone = (s, q) => { const c = scr(s.at()) || { x: W / 2, y: H / 2 }; s.n++; s.pt = s.t; grade(q, c.x, c.y - 70, s.cry, 1); s.on && s.on(q, s.n); if (s.n >= s.need) next(); };
const prel = s => { if (s.rls && s.v >= .5) { const q = s.v >= .85 ? 2 : 1; s.v = 0; pone(s, q); } else if (s.rls) { s.tries++; K.idle = 99; toast('더 뒤로 당겼다가 놓아요', 1.8); } };
/* 돌리기: 가운데를 둘러 원을 그리면 각도가 쌓인다 */
const twist = (s, x, y) => { const c = scr(s.at()); if (!c) return; const a = Math.atan2(y - c.y, x - c.x); if (P.a != null) { let d = a - P.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.hypot(x - c.x, y - c.y) > 22) turnBy(s, Math.abs(d)); } P.a = a; };
const turnBy = (s, d) => { const was = Math.floor(s.acc / (PI * 2)); s.acc += d; s.on && s.on(s.acc, d); if (Math.floor(s.acc / (PI * 2)) > was) snd.crank(); if (s.acc >= s.need * PI * 2) next(); };
/* ---------- 매 장면 ---------- */
export const tick = (dt, t) => { const s = K.st; if (!s) { hint(); return; } s.t += dt; K.idle += dt; s.tick && s.tick(dt, s);
  if (s.k == 'hold') { if (P.hold) { s.v = Math.min(1.08, s.v + dt * (s.rate || .5)); s.on && s.on(s.v, dt); } bar(s.v, s.lo ?? 0, s.hi ?? 0, s.unit ? s.unit(s.v) : ''); }
  if (s.k == 'slide') { bar(s.v, s.lo, s.hi, s.unit ? s.unit(s.v) : ''); if (s.rel && !P.down) { s.rel = 0; if (s.v >= s.lo && s.v <= s.hi) { const m = (s.lo + s.hi) / 2; grade(Math.abs(s.v - m) < (s.hi - s.lo) * .25 ? 2 : 1); next(); } else { s.tries++; K.idle = 99; } } }
  if (s.k == 'tilt') { if (s.assist > 0) { s.assist -= dt; s.key = clamp(-s.ang * 3, -1, 1); } s.ang = s.step(dt, s.key || 0); const steady = Math.abs(s.ang) < (s.lim || .35); if (steady) s.acc += dt; s.wt += steady ? 0 : dt; bar(s.acc / s.dur, 0, 0, `${Math.min(s.dur, s.acc).toFixed(0)}초`); if (s.acc >= s.dur) { grade(s.wt < s.dur * .2 ? 2 : s.wt < s.dur * .6 ? 1 : 0); next(); } }
  if (s.k == 'pull' && !P.down && s.v > 0) { s.v = Math.max(0, s.v - dt * 3); if (s.v < .3) s.full = 0; s.set && s.set(s.v, 0); }
  if (s.k == 'wait' && s.t >= (s.dur || 1)) next();
  if (s.k == 'tap' && s.auto && s.t >= s.auto) next();
  /* 손 닿을 곳이 화면 밖이면 사진기가 그쪽으로 조금씩 돈다 */ if (!P.down && s.k != 'tilt') for (const f of [s.at, (s.k == 'drag' || s.k == 'pull') && s.to]) { const p = f && f(); if (!p || !p.isVector3) continue; const q = toScreen(p); if (q.d > 1 || q.x < 34 || q.x > W - 34 || q.y < 150 || q.y > H - 120) { CAM.off.addScaledVector(V().subVectors(p, CAM.t), Math.min(.5, dt * 1.4)); if (CAM.off.length() > 7) CAM.off.setLength(7); } }
  /* 손 그림(카메라가 옮겨 가는 중이거나 자리가 화면 밖이면 기다린다) */ if (camBusy()) { hint(null, t); return; } let c = null; let pt = s.at && scr(s.at()); if (pt && (pt.x < 6 || pt.x > W - 6 || pt.y < 6 || pt.y > H - 6)) pt = null; const novice = !K.quiet(s.k) || K.idle > 6 || s.tries > 0 || K.lv == 0;
  if (s.k == 'pick') { if (s.tries || K.idle > (K.lv == 0 ? 3 : 8)) { const j = s.L.findIndex(o => o.ok), b = $('picks').children[j]; if (b) { const r = b.getBoundingClientRect(); c = { x: r.left + r.width / 2, y: r.top + r.height / 2, hand: 'tap', arrow: 0 }; } } }
  else if (s.k == 'hold') { const b = $('pad').firstChild, r = b && b.getBoundingClientRect(); if (b || pt) { c = b ? { x: r.left + r.width / 2, y: r.top + r.height / 2, hand: 'hold', lab: s.lab, r: 56 } : { ...pt, hand: 'tap', lab: s.lab, r: 46, low: 1 }; } }
  else if (s.k == 'tilt') { const r = $('pad').getBoundingClientRect(); if (Math.abs(s.ang || 0) > .12) { const b = $('pad').children[(s.ang > 0) ? 0 : 1]; if (b) { const q = b.getBoundingClientRect(); c = { x: q.left + q.width / 2, y: q.top + q.height / 2, hand: 'hold', lab: s.ang > 0 ? '왼쪽' : '오른쪽', r: 44 }; } } else if (pt) c = { ...pt, hand: 'lr', lab: s.lab || '반듯하게', arrow: 0 }; void r; }
  else if (s.k == 'count') { const L = s.pts(), q = scr(L[s.n]); if (q) c = { ...q, hand: 'tap', lab: `${s.n + 1}`, r: 30, low: 1 }; }
  else if (pt) { c = { ...pt, hand: s.k == 'drag' || s.k == 'pull' ? 'drag' : s.k == 'slide' ? 'side' : s.k == 'turn' ? 'turn' : s.k == 'wait' ? 0 : 'tap', lab: s.lab, r: s.k == 'turn' ? s.rr || 56 : s.k == 'tap' ? 40 : 40, low: s.k == 'tap' ? 1 : 0 }; if (s.k == 'drag') { const b = scr(s.to()), a = scr(s.cur || s.from()); if (a) { c.x = a.x; c.y = a.y; } if (b) c.to = b; } if (s.k == 'pull') { const b = scr(s.to()); if (b) { const d = Math.hypot(b.x - c.x, b.y - c.y) || 1, L = Math.max(110, d); c.to = { x: c.x + (b.x - c.x) / d * L, y: c.y + (b.y - c.y) / d * L }; } if (P.down || s.pt && s.t - s.pt < 1) c = null; } if (c && s.k == 'slide') c.dx = ((s.lo + s.hi) / 2 > s.v ? 1 : -1) * 90; if (s.k == 'wait') c = null; }
  if (s.secret && !(s.tries || K.idle > (K.lv == 0 ? 4 : 9))) c = null;
  if (c && !novice && s.k != 'pick') { c.hand = 0; if (s.k != 'tap') c.arrow = 0; }
  hint(c, t);
};
