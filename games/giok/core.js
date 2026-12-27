// 놀이 바탕: 게임 시계로 기다리기, 물건 움직이기, 화면·카드 누르기, 귀띔, 채점, 화면 바꾸기
import { $, T, V, W, H, clamp, cam, view, SV, save, toScreen, R, shuffle, S as SCN } from './base.js'; import { hint, say, esc, toast, ic } from './ui.js'; import * as A from './snd.js'; import { thumb, nameOf, isWord } from './item.js';
const STOP = { stop: 1 }; let RUN = 0, clock = 0, W8 = [], TW = [], ASK = null; export const P = { on: 0, id: '', lv: 1, w: 0, h: 0, ok: 0, paused: 0, teach: 0, fast: 1 };
export const isStop = e => e === STOP, now = () => clock;
export const halt = () => { RUN++; const a = W8, t = TW, k = ASK; W8 = []; TW = []; ASK = null; a.forEach(q => q.no(STOP)); t.forEach(q => q.no(STOP)); if (k) k.no(STOP); hint(); $('ch').innerHTML = ''; P.on = 0; };
export const wait = s => new Promise((ok, no) => W8.push({ t: clock + s, ok, no }));
/* 물건 옮기기: 자리·크기·돌림을 부드럽게, arc 만큼 포물선 */
export const move = (o, to, d = .5, arc = 0) => new Promise((ok, no) => { TW = TW.filter(q => q.o != o || (q.ok(), 0)); TW.push({ o, p0: o.position.clone(), p1: to.p, s0: o.scale.clone(), s1: to.s, r0: o.rotation.y, r1: to.r, t: 0, d, arc, ok, no }); });
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, back = t => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2; export const pop = (o, s, d = .38) => { o.scale.setScalar(.001); return new Promise((ok, no) => TW.push({ o, s0: V(.001, .001, .001), s1: s, t: 0, d, ok, no, pop: 1 })); };
export const coreTick = dt => { if (P.paused) return; clock += dt * P.fast; const g = dt * P.fast; for (const q of [...TW]) { q.t = Math.min(1, q.t + g / q.d); const k = q.pop ? back(q.t) : ease(q.t); if (q.p1) { q.o.position.lerpVectors(q.p0, q.p1, k); if (q.arc) q.o.position.y += Math.sin(q.t * Math.PI) * q.arc; } if (q.s1 != null) q.o.scale.setScalar(Math.max(.001, q.s0.x + ((q.s1.x ?? q.s1) - q.s0.x) * k)); if (q.r1 != null) q.o.rotation.y = q.r0 + (q.r1 - q.r0) * k; if (q.t >= 1) { TW.splice(TW.indexOf(q), 1); q.ok(); } } for (const q of [...W8]) if (clock >= q.t) { W8.splice(W8.indexOf(q), 1); q.ok(); } if (ASK) askTick(g); };
/* ---------- 말과 판 ---------- */
export const size = () => { view.b = $('pan').offsetHeight; document.body.style.setProperty('--pan-h', view.b + 'px'); };
export const how = (s, o = {}) => { $('how').innerHTML = s; if (o.say !== 0) say(o.say || s.replace(/<[^>]*>/g, ' ')); size(); }, prog = v => { $('pg').style.width = clamp(v) * 100 + '%'; };
export const cut = async f => { $('fade').classList.add('on'); await wait(.2); f(); $('fade').classList.remove('on'); };
/* ---------- 물어보기: 카드 / 장면 속 물건 / 둘 다 ---------- */
const HW = [0, 6, 13, 99]; const askTick = dt => { const a = ASK; a.t += dt; const lim = P.teach ? .5 : (a.idle ?? HW[P.lv]); const show = a.right && (a.t > lim || a.tip > 0); if (a.tip > 0) a.tip -= dt; if (show && !P.teach && !a.hc && a.t > lim) { a.hc = 1; a.free || P.h++; } hint(show ? a.at : null); };
export const tip = () => { const a = ASK; if (!a || !a.right) { toast('지금은 잘 보고 들을 때예요', 1400); return; } if (!a.hc) { a.hc = 1; a.free || P.h++; } a.tip = 2.6; };
const ask = (o, mk) => new Promise((ok, no) => { ASK = { t: 0, tip: 0, no, ...o, ok: v => { ASK = null; hint(); ok(v); } }; mk && mk(ASK); }); export const asking = () => ASK;
/* cs: [{id, t, img}] ; right: 맞는 id 들. 누른 id 를 돌려준다 */
export const cards = (cs, right, o = {}) => { const n = o.n || (cs.length <= 4 ? cs.length : cs.length <= 6 ? 3 : cs.length <= 8 ? 4 : 5), R_ = [].concat(right ?? []); $('ch').innerHTML = `<div class="cd ${o.nm ? 'nm' : 'i'}" style="--n:${n}">${cs.map(c => `<button data-c="${esc(c.id)}">${c.img ? `<img src="${c.img}" alt="">` : ''}<span>${esc(c.t)}</span></button>`).join('')}</div>`; size(); return ask({ right: R_.length, free: o.free, idle: o.idle, at: () => { const b = [...$('ch').querySelectorAll('[data-c]')].find(b => R_.includes(b.dataset.c)); return b || null; } }, a => { $('ch').onclick = e => { const b = e.target.closest('[data-c]'); if (b && ASK == a) { A.tap(); a.ok(b.dataset.c); } }; }); };
export const icards = (ids, right, o) => cards(ids.map(id => ({ id, t: nameOf(id), img: isWord(id) ? '' : thumb(id) })), right, o);
export const btn = (t, i = 'next', o = {}) => { $('ch').innerHTML = `<button class="go" data-c="go">${ic(i)}<b>${t}</b></button>`; size(); return ask({ right: 1, free: 1, idle: o.idle ?? (P.lv == 1 ? 2.5 : 8), at: () => $('ch').querySelector('.go') }, a => { $('ch').onclick = e => { if (e.target.closest('[data-c]') && ASK == a) { A.tap(); a.ok('go'); } }; }); };
export const clear = () => { ASK = null; hint(); $('ch').innerHTML = ''; size(); };
/* 숫자판: need(지금까지 누른 수) 가 다음에 눌러야 할 숫자. 하나 누를 때마다 돌려준다 */
export const keys = next => { if (!$('ch').querySelector('.kp')) { $('ch').innerHTML = `<div class="dg"></div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, ''].map(k => k === '' ? '<span class="z"></span>' : `<button data-c="${k}">${k}</button>`).join('')}</div>`; size(); } return ask({ right: 1, at: () => $('ch').querySelector(`[data-c="${next}"]`) }, a => { $('ch').onclick = e => { const b = e.target.closest('[data-c]'); if (b && ASK == a) { A.key(+b.dataset.c); a.ok(+b.dataset.c); } }; }); };
/* 장면 속 물건 누르기. L: [{o: 물건, y: 가운데 높이, id}] ; extra: 아래 단추 글 */
const wp = V(), sc = c => { c.o.getWorldPosition(wp); wp.y += c.y || 0; const p = toScreen(wp); return p; };
export const touch = (L, right, o = {}) => { if (o.btn) { $('ch').innerHTML = `<button class="go ${o.soft ? 's' : ''}" data-c="go">${ic(o.ic || 'ok')}<b>${o.btn}</b></button>`; } else $('ch').innerHTML = ''; size(); const ids = () => typeof right == 'function' ? right() : [].concat(right ?? []); return ask({ right: 1, L, free: o.free, idle: o.idle, r: o.r || 46, at: () => { const q = ids(); if (q[0] == 'go') return $('ch').querySelector('.go'); const c = L.find(c => q.includes(c.id)); if (!c) return null; const p = sc(c); return { x: p.x + 4, y: p.y + 4, t: 1 }; } }, a => { $('ch').onclick = e => { if (e.target.closest('[data-c]') && ASK == a) { A.tap(); a.ok({ id: 'go' }); } }; }); };
const v1 = V(); export const press = e => { const a = ASK; if (!a || !a.L || P.paused) return; let b = null, d = 1e9; for (const c of a.L) { const p = sc(c), q = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (q < d) { d = q; b = c; } } if (!b) return; const px = (H - view.now) / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.distanceTo(b.o.getWorldPosition(v1))); if (d < Math.max(a.r, px * .42)) a.ok(b); };
/* ---------- 채점 ---------- */
export const right = () => { P.ok++; A.good(); }, wrong = () => { P.w++; A.bad(); };
export const starsOf = e => e.w + e.h == 0 ? 3 : e.w + e.h <= Math.max(1, Math.ceil((e.w + e.ok) * .3)) ? 2 : 1;
export const keep = x => { SV.cur = { id: P.id, lv: P.lv, w: P.w, h: P.h, ok: P.ok, ...x }; save(); };
/* 섞되 바로 앞과 같은 차례가 되지 않게 */
export const mixed = a => { const k = a.join(); if (a.length < 2) return a; for (let i = 0; i < 8; i++) { shuffle(a); if (a.join() != k) break; } return a; }, some = (a, n) => shuffle([...a]).slice(0, n);
