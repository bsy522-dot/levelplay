// 함께 쓰는 상태: 저장(한 열쇠 pianoHouse), 설정, 건반 보기 자리, 소리·건반·불빛을 한 번에 내는 '누름' 길목
import { $, clamp, W, H, keyX, isB } from './base.js';
import * as snd from './snd.js';
import { press, release, setPedal, KV } from './kb.js';
import { press as press3, release as release3, setPedal as setPedal3, sparkle } from './stage.js';
import { riseOn, riseOff, LN } from './lane.js';
import { talk } from './ui.js';
export const TEST = /[?&]t=1/.test(location.search), KEYN = 'pianoHouse';
const DEF = () => ({ v: 1, opt: { vol: .9, fall: 3, tempo: 1, label: 'name', follow: 1, talk: 1, names: 0, kn: 1, nm: 3, staff: 1, cnt: {} }, best: {}, learn: {}, quiz: {}, rec: [], last: null, plays: 0, fam: [], famDraft: null, mem: 0 }); // kn: 흰 건반에 이름(0 끔), nm: 이름 모양 1 도 · 2 C4 · 3 둘 다, staff: 악보 한 줄, cnt: 화면 모양마다 고른 건반 수, fam: 우리 노래, famDraft: 만들던 노래, mem: 소리 기억 놀이 가장 긴 줄, mig: 옛판 기록을 옮겼음
const read = () => { if (TEST && !/[?&]keep=1/.test(location.search)) return DEF(); try { const d = JSON.parse(localStorage.getItem(KEYN)); if (!d || typeof d != 'object' || d.v != 1) return DEF(); const b = DEF(); const o = { ...b, ...d, opt: { ...b.opt, ...(d.opt || {}) }, best: d.best && typeof d.best == 'object' ? d.best : {}, learn: d.learn && typeof d.learn == 'object' ? d.learn : {}, quiz: d.quiz && typeof d.quiz == 'object' ? d.quiz : {}, rec: Array.isArray(d.rec) ? d.rec.filter(r => r && Array.isArray(r.ev)) : [] }; if (!o.opt.cnt || typeof o.opt.cnt != 'object') o.opt.cnt = {}; return o; } catch { return DEF(); } };
export const A = { D: read(), mode: 'menu', sub: null, held: new Map(), hand: null, V: { cx: -2, n: 10, base: 10, tcx: null, tn: null, man: 0, follow: 1 }, Hk: 200, kb: 0 };
/* 목록 화면이 떠 있으면 위 막대·건반 조작을 숨긴다 */
A.listOn = v => { $('list').classList.toggle('on', !!v); $('hud').classList.toggle('hid', !!v); LN.hide = !!v; if (!v && A.place) A.place(); }; // 다시 보이면 자리를 새로 잰다
export const save = () => { if (TEST && !/[?&]keep=1/.test(location.search)) return; try { localStorage.setItem(KEYN, JSON.stringify(A.D)); } catch { } };
talk.on = A.D.opt.talk;
/* 건반 하나 누름: 어디서 왔든(손가락·자판·전자 건반·시험 로봇) 같은 길을 지난다 */
export function down(m, v = .7, from = '') {
  if (m < 21 || m > 108) return; snd.on(); if (TEST) { const l = A.log ||= []; if (l.length < 4000) l.push([m, from, Math.round(performance.now())]); } const c = (A.held.get(m) || 0) + 1; A.held.set(m, c); // 시험 때만 무슨 건반이 눌렸는지 적어 둠
  const hand = (A.hand && A.hand(m)) || (m < 60 ? 'L' : 'R'); snd.hit(m, v); press(m, hand, v); riseOn(m, hand); if (A.mode == 'inside') { press3(m, hand, v); sparkle(m, hand == 'L' ? '#8fd8ff' : '#ffc4a8'); } // 피아노 속에서는 3D 해머도 함께
  A.sub && A.sub.down && A.sub.down(m, v, from);
}
export function up(m, from = '') { const c = (A.held.get(m) || 0) - 1; if (c > 0) { A.held.set(m, c); return; } A.held.delete(m); snd.up(m); release(m); release3(m); riseOff(m); A.sub && A.sub.up && A.sub.up(m, from); }
export const allUp = () => { for (const m of [...A.held.keys()]) { A.held.set(m, 1); up(m); } };
export const pedal = d => { snd.pedal(d); setPedal(d); setPedal3(d); A.ped = d; const b = $('ped'); if (b) b.classList.toggle('on', !!d); };
/* 화면 모양: L 폰 가로, P 폰 세로, T 태블릿·컴퓨터 */
export const lay = () => W > H && H < 520 ? 'L' : Math.min(W, H) >= 600 ? 'T' : 'P';
/* 보이는 흰 건반 수: 처음 크기는 손가락에 맞춘 84px 쯤(폰 세로 5개), 돋보기 −/+ 나 두 손가락으로 4개부터 88건반 전부(흰 건반 52개)까지. 건반 폭이 14px 아래로는 줄이지 않는다 */
export const defN = () => lay() == 'P' ? 5 : Math.round(W / 84.4);
export const nMin = () => 4, nMax = () => Math.min(52, Math.max(defN(), Math.floor(W / 14)));
export const nOpts = () => [...new Set([4, 5, 6, 7, 8, 10, 12, 15, 18, 22, 29, 36, 45, 52, defN(), nMax()])].filter(v => v <= nMax()).sort((a, b) => a - b);
export const baseN = () => { const c = A.D.opt.cnt[lay()]; return c >= nMin() && c <= nMax() ? c : defN(); };
export const clampV = () => { const V = A.V; V.n = clamp(V.n, nMin(), nMax()); V.cx = V.n >= 52 ? 0 : clamp(V.cx, -26 + V.n / 2, 26 - V.n / 2); if (V.tcx != null) { const nn = Math.round(V.tn ?? V.n); V.tcx = clamp(Math.round(V.tcx - nn / 2) + nn / 2, -26 + V.n / 2, 26 - V.n / 2); } }; // 옮겨 갈 자리는 건반 경계에 맞춰 양 끝 건반이 반쯤 잘리지 않게
export const showKeys = (lo, hi, pad = .7) => { const a = keyX(lo) - pad, b = keyX(hi) + pad; A.V.tn = A.V.base; A.V.tcx = b - a <= A.V.base ? (a + b) / 2 : a + A.V.base / 2; }; // 건반을 줄이지 않는다: 다 안 들어가면 왼쪽(먼저 칠 쪽)부터 보이고 나머지는 따라 옮긴다
export const keyOn = m => { const x = keyX(m); return x > KV.cx - KV.n / 2 + .2 && x < KV.cx + KV.n / 2 - .2; };
export { isB, LN };
