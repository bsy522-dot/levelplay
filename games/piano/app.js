// 함께 쓰는 상태: 저장(한 열쇠 pianoHouse), 설정, 건반 보기 자리, 소리·건반·불빛을 한 번에 내는 '누름' 길목
import { $, clamp, W, H, keyX, isB } from './base.js';
import * as snd from './snd.js';
import { press, release, sparkle, setPedal, KV } from './stage.js';
import { riseOn, riseOff, LN } from './lane.js';
import { talk } from './ui.js';
export const TEST = /[?&]t=1/.test(location.search), KEYN = 'pianoHouse';
const DEF = () => ({ v: 1, opt: { vol: .9, fall: 3, tempo: 1, label: 'name', follow: 1, talk: 1, names: 0 }, best: {}, learn: {}, quiz: {}, rec: [], last: null, plays: 0 });
const read = () => { if (TEST && !/[?&]keep=1/.test(location.search)) return DEF(); try { const d = JSON.parse(localStorage.getItem(KEYN)); if (!d || typeof d != 'object' || d.v != 1) return DEF(); const b = DEF(); return { ...b, ...d, opt: { ...b.opt, ...(d.opt || {}) }, best: d.best && typeof d.best == 'object' ? d.best : {}, learn: d.learn && typeof d.learn == 'object' ? d.learn : {}, quiz: d.quiz && typeof d.quiz == 'object' ? d.quiz : {}, rec: Array.isArray(d.rec) ? d.rec.filter(r => r && Array.isArray(r.ev)) : [] }; } catch { return DEF(); } };
export const A = { D: read(), mode: 'menu', sub: null, held: new Map(), hand: null, V: { cx: -2, n: 8, base: 8, tcx: null, tn: null, man: 0, follow: 1 }, Hk: 280, kb: 0, persp: 0 };
/* 목록 화면이 떠 있으면 위 막대·건반 조작을 숨긴다 */
A.listOn = v => { $('list').classList.toggle('on', !!v); $('hud').classList.toggle('hid', !!v); LN.hide = !!v; if (!v && A.place) A.place(); }; // 다시 보이면 자리를 새로 잰다
export const save = () => { if (TEST && !/[?&]keep=1/.test(location.search)) return; try { localStorage.setItem(KEYN, JSON.stringify(A.D)); } catch { } };
talk.on = A.D.opt.talk;
/* 건반 하나 누름: 어디서 왔든(손가락·자판·전자 건반·시험 로봇) 같은 길을 지난다 */
export function down(m, v = .7, from = '') {
  if (m < 21 || m > 108) return; snd.on(); if (TEST) { const l = A.log ||= []; if (l.length < 4000) l.push([m, from, Math.round(performance.now())]); } const c = (A.held.get(m) || 0) + 1; A.held.set(m, c); // 시험 때만 무슨 건반이 눌렸는지 적어 둠
  const hand = (A.hand && A.hand(m)) || (m < 60 ? 'L' : 'R'); snd.hit(m, v); press(m, hand, v); sparkle(m, hand == 'L' ? '#8fd8ff' : '#ffc4a8'); riseOn(m, hand);
  A.sub && A.sub.down && A.sub.down(m, v, from);
}
export function up(m, from = '') { const c = (A.held.get(m) || 0) - 1; if (c > 0) { A.held.set(m, c); return; } A.held.delete(m); snd.up(m); release(m); riseOff(m); A.sub && A.sub.up && A.sub.up(m, from); }
export const allUp = () => { for (const m of [...A.held.keys()]) { A.held.set(m, 1); up(m); } };
export const pedal = d => { snd.pedal(d); setPedal(d); A.ped = d; const b = $('ped'); if (b) b.classList.toggle('on', !!d); };
/* 건반 보기: 가운데(cx, 흰 건반 단위)와 보이는 흰 건반 수(n) */
export const nMax = () => Math.min(52, Math.max(10, W / 9)), nMin = () => Math.max(4, W / 90);
export const baseN = () => clamp(W / (W >= 1000 ? clamp(W / 36, 28, 46) : clamp(Math.min(W, H) / 8.2, 34, 60)), nMin(), nMax());
export const clampV = () => { const V = A.V; V.n = clamp(V.n, nMin(), nMax()); V.cx = V.n >= 52 ? 0 : clamp(V.cx, -26 + V.n / 2, 26 - V.n / 2); };
export const showKeys = (lo, hi, pad = .7) => { const a = keyX(lo) - pad, b = keyX(hi) + pad; A.V.tn = clamp(Math.max(A.V.base, b - a), nMin(), nMax()); A.V.tcx = (a + b) / 2; };
export const keyOn = m => { const x = keyX(m); return x > KV.cx - KV.n / 2 + .2 && x < KV.cx + KV.n / 2 - .2; };
export { isB, LN };
