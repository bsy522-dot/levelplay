// 놀이 판 공통: 지금 놀이·수준·맞힌 수(10개면 도장), 걸어가는 사람, 한국어 조사, 물건 크기 맞추기
import { T, V, SV, save, damp } from './base.js';
import { dots } from './ui.js';
export const HB = { id: '', lv: 1, n: 0, tut: 0, busy: 0, win: null, t: 0, sid: 0, focus: null };
/* 놀이에서 일어난 일 알리기(미션이 듣는다): win 한 판 · place 자리 놓기 · alt 웃긴 장면 · note 박자 하나 · learn 첫 판 배우기 끝 */
export const ON = []; export const emit = (k, d = {}) => { for (const f of ON) try { f(k, { id: HB.id, lv: HB.lv, tut: HB.tut, ...d }); } catch (e) { console.warn(e); } };
/* 판이 바뀐 뒤에 늦게 오는 예약은 버린다 */
export const later = (f, ms) => { const id = HB.sid; return setTimeout(() => { if (id == HB.sid) f(); }, ms); };
/* 한 판 맞힘: 점 하나. 10개(첫 판 배우기는 1개)면 도장 창 */
export const hit = () => { HB.n++; dots(HB.n, HB.tut ? 1 : 10); if (!HB.tut) { SV.prog[HB.id] = { lv: HB.lv, n: HB.n % 10 }; save(); } HB.saved && HB.saved(); if (HB.n >= (HB.tut ? 1 : 10)) { HB.busy = 1; later(() => HB.win && HB.win(), 1300); return 1; } return 0; };
/* 사람 걷기: 목표까지 걸어가 멈추고 바라볼 쪽으로 돈다 */
const walks = new Map(); export const walk = (P, to, face, sp = 1.3, then) => walks.set(P, { to: to.clone(), face, sp, then });
export const walking = P => walks.has(P), stopWalk = P => { walks.delete(P); P.sp = 0; }, clearWalks = () => { for (const P of walks.keys()) P.sp = 0; walks.clear(); };
export const walkTick = dt => { for (const [P, w] of walks) { const g = P.G.position, dx = w.to.x - g.x, dz = w.to.z - g.z, d = Math.hypot(dx, dz); if (d < .04) { P.sp = damp(P.sp, 0, 10, dt); if (w.face != null) P.ry += Math.atan2(Math.sin(w.face - P.ry), Math.cos(w.face - P.ry)) * Math.min(1, dt * 8); if (P.sp < .05) { walks.delete(P); P.sp = 0; if (w.face != null) P.ry = w.face; w.then && w.then(); } continue; } P.sp = damp(P.sp, w.sp, 6, dt); const s = Math.min(d, P.sp * dt); g.x += dx / d * s; g.z += dz / d * s; const a = Math.atan2(dx, dz); P.ry += Math.atan2(Math.sin(a - P.ry), Math.cos(a - P.ry)) * Math.min(1, dt * 9); } };
/* 받침 따라 조사: 이/가, 을/를, 은/는, 와/과, (으)로 */
const bat = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
export const jo = (w, a, b) => w + (bat(w) ? a : b), ro = w => w + (bat(w) && bat(w) != 8 ? '으로' : '로');
/* 모델 크기를 한 칸 크기에 맞춘다 */
const bb = new T.Box3(), sz = V(); export const fit = (o, s) => { o.scale.setScalar(1); bb.setFromObject(o); bb.getSize(sz); const m = Math.max(sz.x, sz.y, sz.z) || 1; o.scale.setScalar(s / m); return o; };
/* 화면에 남은 3D 물건 세기(오래 놀아도 늘지 않는지 시험용) */
export const count = S => { let n = 0; S.traverse(() => n++); return n; };
