// 손길 부품: 물건 끌어 옮기기, 꾹 누르기, 손잡이 돌리기, 문지르기, 때 맞추는 고리
import { V, PI, TAU, clamp, mix, sm, BY, snd, toScreen } from './base.js';
import { A, onY } from './lab.js';
/* 끌어 옮기기: o 물체(Group), y 들고 다닐 높이, drop(p) 놓을 때, home 원래 자리로 돌아가기 */
/* 손가락이 8px 넘게 움직여야 들린다(톡 누르기와 끌기를 가른다) */
export const carry = (o, { y = BY + .12, r = 50, pri = 0, off, k = 'drag', down, move, drop, lift = 1, po } = {}) => { const h = { p: po || (() => o.position), r, pri, off, k, held: 0, down(e) { h.held = 1; h.mv = 0; h.s0 = [e.clientX, e.clientY]; snd.tick(); down && down(e); }, move(e) { if (!h.mv && Math.hypot(e.clientX - h.s0[0], e.clientY - h.s0[1]) < 8) return; const p = onY(e.clientX, e.clientY, y); if (!p) return; h.mv = 1; o.position.set(clamp(p.x, -1.6, 1.6), lift ? y : o.position.y, clamp(p.z, -.4, .5)); move && move(p, e); }, up(e, c) { h.held = 0; if (!c && h.mv) drop && drop(o.position.clone(), e); } }; return h; };
/* 손잡이 돌리기: c() 화면 가운데, set(t 0~1). 위가 0, 시계 방향으로 270도가 1 */
export const knob = (c, set, { r = 46, pri = 1, p } = {}) => ({ p, r, pri, down(e) { this.move(e); }, move(e) { const s = c(), a = Math.atan2(e.clientY - s.y, e.clientX - s.x); let f = (a + PI / 2 + TAU) % TAU; if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return; const t = f > PI * 1.5 + PI / 4 ? 0 : clamp(f / (PI * 1.5)); set(t); } });
/* 문지르기: 움직인 거리(px)를 모은다 */
export const rubber = (p, on, { r = 70, pri = 0 } = {}) => { let q = null; return { p, r, pri, down(e) { q = [e.clientX, e.clientY]; }, move(e) { if (!q) return; const d = Math.hypot(e.clientX - q[0], e.clientY - q[1]); q = [e.clientX, e.clientY]; on(d, e); }, up() { q = null; } }; };
/* 때 맞추는 고리: per 초마다 한 번 딱 겹친다 */
export const beat = (t0, per = 1.3) => { const f = ((A.t - t0) % per) / per; return { f, ring: 1 + 1.9 * (1 - f), now: f > .8, v: f > .84 || f < .04 ? 2 : f > .62 ? 1 : 0 }; };
/* 꾹 누르기: hold 동안 on(dt) 가 불린다 */
export const holder = (p, { r = 54, pri = 0, start, end } = {}) => { const h = { p, r, pri, on: 0, down() { h.on = 1; start && start(); }, up(e, c) { if (!h.on) return; h.on = 0; end && end(c); } }; return h; };
/* 화면 자리 */
export const sc = p => toScreen(p);
export const near2 = (a, b, r) => Math.hypot(a.x - b.x, a.z - b.z) < r;
/* 손을 뗀 화면 자리가 목표(세계 좌표)의 화면 자리와 가까운가: 보이는 대로 놓으면 맞는다 */
export const hitS = (e, w, r = 48) => { const s = sc(w); return s.d < 1 && Math.hypot(s.x - e.clientX, s.y - e.clientY) < r; };
export const nearS = (e, L, r = 44) => { let b = -1, bd = r; L.forEach((w, i) => { const s = sc(w), d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (s.d < 1 && d < bd) { bd = d; b = i; } }); return b; };
