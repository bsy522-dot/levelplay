// 영어 여행 미션 열두 가지와 선물 셋(항구 깃발 줄 · 열기구 · 유람선). 판정은 놀이에서 실제로 한 일(hub.js emit)로 한다
import { Quest, autosave } from '../_common/quest.js?v=2';
export { autosave };
import { SV, save, snd, sayKo, clamp, Q as URLQ, TEST } from './base.js';
import { HB, ON } from './hub.js';
import { showGifts } from './gifts.js';
let A = {}; export const wire = api => { A = api; };
const I = { trip: '<path d="M4 7h16v10H4z"/><path d="M9 7V5h6v2M4 12h16"/>', hello: '<path d="M4 9h16l-2 10H6z"/><path d="M8 9l4-5 4 5"/>', act: '<path d="M4 5h16v4c0 5-4 9-8 9s-8-4-8-9z"/><path d="M9 10h.1M15 10h.1M9 14c2 1.5 4 1.5 6 0"/>', life: '<circle cx="8" cy="8" r="3"/><path d="M2.5 20c0-3.500 2.500-6 5.500-6s5.500 2.500 5.500 6"/><path d="M14 4h7v5h-3l-2 2V9h-2z"/>', pic: '<rect x="4" y="5" width="16" height="13" rx="2"/><path d="M4 5l16 13"/>', prep: '<path d="M5 15h14v4H5z"/><circle cx="12" cy="9" r="3"/><path d="M12 12v3"/>', swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', spell: '<path d="M5 18L10 5l5 13M7 13h6"/><path d="M17 18h3"/>', chg: '<path d="M12 4a8 8 0 1 0 8 8"/><path d="M20 4v5h-5"/><path d="M12 8v4l3 2"/>', next: '<rect x="3" y="9" width="7" height="9" rx="1.5"/><rect x="14" y="9" width="7" height="9" rx="1.5"/><path d="M10 13.5h4"/>', uni: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v5"/>', day: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M9 9l6 6"/>',
  flag: '<path d="M3 6c6 4 12 4 18 0"/><path d="M6 7.5l1.5 5 1.5-4.5M11 9l1 5 1-5M16 8.5l1.5 4.5L19 7.5"/>', bal: '<path d="M12 3a6 6 0 0 1 6 6c0 4-4 6.500-6 8-2-1.500-6-4-6-8a6 6 0 0 1 6-6z"/><path d="M10 20h4v2h-4zM9.5 16.5L10 20M14.5 16.5L14 20"/>', ship: '<path d="M3 15h18l-2 5H5z"/><path d="M6 15v-4h12v4M9 11V8h5v3M12 8V5"/>' };
const PR = ['under', 'behind', 'in front of'], PO = ['shop', 'put', 'sent', 'beat'];
const ms = () => { if (!SV.ms || typeof SV.ms != 'object') SV.ms = {}; for (const k of ['prep', 'day']) if (!SV.ms[k] || typeof SV.ms[k] != 'object') SV.ms[k] = {}; return SV.ms; };
const home = () => { A.keep(); A.stopPlay(); A.M.pick = 0; A.menu(); };
const lvl = (a, b) => clamp(SV.lv, a, b);
export const Q = Quest({ game: 'yeongeo', name: '영어 여행', test: TEST && !URLQ.has('save'), mute: () => snd.mute, say: t => { if (!(A.M && A.M.mode == 'play' && HB.id == 'beat')) sayKo(t); },
  busy: () => A.M && A.M.mode == 'play' && (HB.id == 'beat' || A.isOpen() || HB.busy), onGift: () => gifts(),
  css: { a: '#ffc93d', g: '#14a3a8', p: '#fffaf1', i: '#16323f', s: '#5c6b73', b: 'BB' }, ch: [
  { t: '첫걸음', done: '항구 마을의 첫 손님이 되었어요.', gift: { t: '항구 깃발 줄', b: '보러 가기', s: '광장 위에 알록달록 깃발이 걸려요', ic: I.flag, go: home }, L: [
    { id: 'trip', t: '첫 판 배우기', s: '네 가지 손놀림을 한 번씩 해 봐요', ic: I.trip, go: () => A.learn() },
    { id: 'hello', t: '첫 손님 맞이', s: '손님 부탁을 듣고 물건을 건네요', ic: I.hello, go: () => A.go('shop', SV.lv) },
    { id: 'act', t: '배우를 움직이는 말', s: '낱말을 차례로 이어 연극을 해요', ic: I.act, go: () => A.go('sent', SV.lv) },
    { id: 'life', t: '사람이 하는 말', s: '나 · 그녀 · 우리가 하는 말 세 문장을 이어요', n: 3, ic: I.life, go: () => A.go('sent', SV.lv, { focus: 'life' }) }] },
  { t: '솜씨', done: '듣고, 놓고, 바꿔 보고, 글자까지 찾았어요.', gift: { t: '열기구', b: '보러 가기', s: '마을 하늘에 열기구가 떠다녀요', ic: I.bal, go: home }, L: [
    { id: 'pic0', t: '그림 없이 심부름', s: '수준 2부터, 그림을 안 보고 한 번에 건네요', ic: I.pic, go: () => A.go('shop', lvl(2, 10)) },
    { id: 'prep', t: '숨은 자리 세 가지', s: 'under · behind · in front of 에 한 번에 놓아요', n: 3, ic: I.prep, go: () => A.go('put', lvl(3, 5), { focus: PR.filter(p => !ms().prep[p]) }) },
    { id: 'swap', t: '차례 바꾸기 실험', s: '누가와 무엇을을 바꿔 이으면 무슨 일이?', ic: I.swap, go: () => A.go('sent', lvl(2, 4)) },
    { id: 'spell', t: '빠진 글자 찾기', s: '낱말 건지기에서 빠진 글자를 한 번에 맞혀요', ic: I.spell, go: () => A.go('beat', lvl(2, 10)) }] },
  { t: '큰 도전', done: '영어로 혼자 여행할 수 있는 사람이에요.', gift: { t: '유람선', b: '보러 가기', s: '항구에 커다란 유람선이 들어와요', ic: I.ship, go: home }, L: [
    { id: 'chg', t: '말 바꾼 손님', s: '“Oh, wait.” 뒤의 말까지 듣고 담아요', ic: I.chg, go: () => A.go('shop', 6, { focus: 'chg' }) },
    { id: 'next', t: '옆에 있는 그것', s: '‘next to’를 듣고 그 기구를 한 번에 건네요', ic: I.next, go: () => A.go('shop', 8) },
    { id: 'uni', t: '대학 낱말 한 번에', s: '수준 10에서 틀리지 않고 한 판 맞혀요', ic: I.uni, go: () => A.go('shop', 10) },
    { id: 'day', t: '도움 없는 여행 하루', s: '수준 5부터, 네 놀이를 하나씩 한 번에 맞혀요', n: 4, ic: I.day, go: () => A.go(PO.find(p => !ms().day[p]) || 'shop', lvl(5, 10)) }] }] });
export const gifts = () => showGifts([0, 1, 2].map(i => Q.has(i)));
const day = id => { const d = ms().day; if (d[id]) return; d[id] = 1; save(); Q.best('day', Object.keys(d).length); };
/* 놀이에서 일어난 일을 보고 미션을 깬다 */
ON.push((k, d) => {
  if (k == 'learn') return Q.hit('trip');
  if (d.tut) return; const clean = !d.mis && !d.hints;
  if (k == 'win') { if (d.id == 'shop') { Q.hit('hello'); if (d.lv >= 2 && clean) Q.hit('pic0'); if (d.kind == 'chg' && clean) Q.hit('chg'); if (d.kind == 'rel' && clean) Q.hit('next'); }
    if (d.id == 'sent') { Q.hit('act'); if (d.life) Q.hit('life'); } if (d.lv == 10 && clean) Q.hit('uni'); if (d.lv >= 5 && clean) day(d.id); }
  if (k == 'place' && PR.includes(d.p) && !d.mis) { const p = ms().prep; if (!p[d.p]) { p[d.p] = 1; save(); } Q.best('prep', Object.keys(p).length); }
  if (k == 'alt') Q.hit('swap');
  if (k == 'note' && d.first && !d.help) { if (d.md == 'spell') Q.hit('spell'); if (d.lv == 10) Q.hit('uni'); if (d.lv >= 5) day('beat'); } });
/* 예전에 해 둔 일은 조용히 인정 */
export const grantOld = () => { const p = SV.prog || {}; Q.grant([SV.learn && 'trip', p.shop && 'hello', p.sent && 'act']); gifts(); };
