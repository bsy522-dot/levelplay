// 시작: 첫 화면, 놀이 고르기, 준비, 한 판(여러 문제), 결과, 이어 하기, 설정, 선물
import { $, T, V, W, H, ren, S as SCN, cam, CU, clamp, SV, save, TEST, Q, viewTick, view, onsize, camTick, camJump, shot, darkness, sfx, toScreen, CAM } from './base.js';
import * as Y from './yard.js'; import * as MIX from './mix.js'; import * as DYE from './dye.js'; import * as LIGHT from './light.js'; import * as QZ from './quiz.js'; import * as ILLU from './illu.js';
import { nearName, shuffle, mixHex, clothHex, lightHex, NAMES, PAINT, deHex } from './color.js';
import { ic, toast, modal, shut, isOpen, say, hushSay, hint, hintTick, word, fade, chip, patCss, lum, josa } from './ui.js'; import { missions } from './mission.js'; import { autosave } from '../_common/quest.js?v=3';
for (const k in sfx) if (k != 'on') { const f = sfx[k]; sfx[k] = (...a) => SV.mute ? 0 : f(...a); }
const ENG = { mix: MIX, dye: DYE, light: LIGHT, name: QZ.name, code: QZ.code, odd: QZ.odd, stroop: QZ.stroop, illu: ILLU };
export const PLAYS = [
  { id: 'mix', t: '물감 섞기', s: '물감을 떨어뜨려 같은 색 만들기', ic: 'mix', how: '물감 단지를 눌러 접시에 한 방울씩 떨어뜨려요. 물감은 섞을수록 어두워져요.' },
  { id: 'dye', t: '천 물들이기', s: '쪽·치자·홍화 물에 담갔다 건지기', ic: 'dye', how: '항아리를 고르고 천을 담갔다가, 줄이 칸에 오면 건져요. 여러 번 담글수록 진해져요.' },
  { id: 'light', t: '빛 섞기', s: '빨강·초록·파랑 손전등 겹치기', ic: 'light', how: '어두운 광에서 손전등을 켜요. 빛은 겹칠수록 밝아져요.' },
  { id: 'name', t: '색 이름', s: '빨래 건조대에서 그 색 천 찾기', ic: 'name', how: '이름을 듣고 건조대에서 그 색 천을 눌러요.' },
  { id: 'code', t: '색 값 맞히기', s: '#코드·색상 각도로 천 찾기', ic: 'code', how: '#코드(빨강·초록·파랑 세기)와 색상 각도를 읽고 그 색 천을 찾아요. 어른 놀이예요.', one: 3 },
  { id: 'odd', t: '숨은 색 찾기', s: '조각보에서 다른 조각 하나', ic: 'odd', how: '조각보의 조각이 모두 같아 보이지만 하나만 색이 달라요. 갈수록 더 비슷해져요.' },
  { id: 'stroop', t: '글자 말고 색', s: '글자에 속지 말고 색 고르기', ic: 'stroop', how: '글자를 읽지 말고, 글자가 칠해진 색을 골라요.' },
  { id: 'illu', t: '눈속임 색', s: '같은 색이 달라 보이는 그림', ic: 'eye', how: '같은 색이 둘레에 따라 달라 보여요. 가리개로 덮어 확인해요.', one: 1 },
  { id: 'order', t: '주문 한복', s: '손님 한복 한 벌 물들이기', ic: 'coat', how: '손님이 고른 색대로 저고리·치마를 물들이고 고름 색을 섞어요.' }];
const byId = id => PLAYS.find(p => p.id == id), PATH = PLAYS.filter(p => p.one != 3).map(p => p.id), path = () => SV.lv >= 3 ? PLAYS.map(p => p.id) : PATH, LVN = ['어린이', '처음', '어른'], LVT = ['손 그림이 늘 도와줘요. 손이 가리키는 곳만 눌러도 끝까지 가요', '혼자 해 보고, 막히면 손 그림이 나와요', '명도·채도·색상과 색 차이(ΔE) 숫자로, 까닭까지 따져요'];
/* 다 하고 나면 할 수 있게 되는 것(수준마다 한 줄) */
const CAN = { mix: ['두 물감을 섞어 원하는 색을 만들고, 붓으로 종이에 칠할 수 있어요', '흰색·검정을 더해 밝기와 진하기를 맞출 수 있어요', '명도·채도·색상 숫자를 보고 어느 물감을 얼마나 더할지 고를 수 있어요'],
  dye: ['천을 물에 담갔다 건져 색을 들일 수 있어요', '몇 번 담가야 원하는 진하기가 되는지 어림할 수 있어요', '쪽·치자·홍화를 겹쳐 물들여 섞인 색을 미리 짐작할 수 있어요'],
  light: ['빛 세 가지를 겹쳐 노랑·하늘·자홍·흰빛을 만들 수 있어요', '빛 섞기(더하면 밝아짐)와 물감 섞기(섞으면 어두워짐)를 가려 말할 수 있어요', '보색 빛 둘이 만나면 흰빛이 되는 까닭을 더하는 섞기로 설명할 수 있어요'],
  name: ['기본 색 이름을 듣고 그 색을 찾을 수 있어요', '진한 빨강·연한 빨강처럼 진하기가 다른 색을 이름으로 가를 수 있어요', '아주 비슷한 색과 옛 색 이름까지 이름으로 가를 수 있어요'], code: ['#코드와 색상 각도만 보고 어떤 색인지 어림할 수 있어요'],
  odd: ['조금 다른 색을 눈으로 찾아낼 수 있어요', '색 차이 숫자(ΔE)가 작을수록 비슷한 색이라는 걸 알아요', '색 차이 2~3 정도의 아주 작은 차이까지 가려낼 수 있어요'],
  stroop: ['글자에 속지 않고 색을 고를 수 있어요', '글자 뜻과 색이 다르면 왜 느려지는지 말할 수 있어요', '스트룹 효과를 재고 내 반응 시간을 견줄 수 있어요'],
  illu: ['같은 색도 둘레에 따라 달라 보인다는 걸 확인할 수 있어요'], order: ['손님이 고른 색대로 한 벌을 물들일 수 있어요', '저고리·치마·고름 색을 어울리게 맞출 수 있어요', '주문 색을 색 차이 숫자로 맞춰 낼 수 있어요'] };
const STAR = ic('star').replace(/^<svg[^>]*>|<\/svg>$/g, ''), stars = (n, all = 3) => Array.from({ length: all }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}">${STAR}</svg>`).join('');
const bestOf = (id, lv) => SV.best[id + lv] | 0, done = id => [1, 2, 3].some(l => bestOf(id, l)), lvCnt = id => [1, 2, 3].filter(l => bestOf(id, l)).length;
let HOWM = ''; let mode = 'home', MQ = null, cur = null, E = null, lock = 0, pend = 0, idle = 0, helped = 0, inRoom = 0, resOpen = 0, homeHand = 1;
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- 놀이가 쓰는 도구 ---------- */
const K = {
  get area() { return $('area'); }, get lv() { return cur ? cur.lv : 1; }, get mem() { return cur ? cur.mem : {}; }, get Q() { return MQ; },
  /* 아래 판 설명은 한 줄만. 긴 까닭(m)은 물음표를 누르면. 따로 주지 않은 긴 글은 첫 문장만 보이고 나머지는 물음표로 */
  how: (s, loud, m = '') => { s = String(s); if (!m && s.length > 22) { const k = s.search(/[.!?]\s/); if (k > 3) { m = s; s = s.slice(0, k + 1); } } HOWM = m; $('qm').classList.toggle('new', !!m); const e = $('hw'); if (e.textContent == s) return; e.textContent = s; if (loud || cur && cur.lv == 1) say(m || s); },
  word, toast, sfx, say,
  save: () => { if (cur && E && !lock) { cur.st = E.snap(); SV.cur = cur; save(); } },
  finish: (r, ms) => roundEnd(r, ms), busy: () => lock || isOpen() || (MQ && MQ.isOpen), touch: () => { idle = 0; sfx.on(); }, helped: () => helped,
  cvd: () => !!SV.cvd, nm: h => nearName(h).t, sw: h => chip(h, nearName(h).t, 'sw'),
  setSw: (el, h) => { if (!el) return; if (!h) { el.style.background = 'repeating-linear-gradient(45deg,#f6f1e6 0 6px,#ebe3d2 6px 12px)'; el.innerHTML = ''; return; } el.style.background = h; if (SV.cvd) { const n = nearName(h).t, d = lum(h) > .55; el.style.backgroundImage = patCss(n, d); el.innerHTML = `<em style="color:${d ? '#1d1a17' : '#fff'}">${n}</em>`; } else el.innerHTML = ''; }
};

/* ---------- 문제 만들기: 한 판은 문제 여럿. 처음 만든 문제를 저장해 두어 이어 할 때 그대로 ---------- */
const distinct = (n, f, L = []) => { for (let g = 0; L.length < n && g < 80; g++) { const t = f(); if (!L.some(q => deHex(q.hex, t.hex) < 8)) L.push(t); } return L; };
const orderT = lv => { let a, b; if (lv == 1) [a, b] = shuffle(['yel', 'pink', 'sky']).slice(0, 2); else if (lv == 2) { a = pick(['yel', 'yd', 'pink']); b = pick(['jjok', 'dahong', 'green']); } const top = DYE.task(lv, a ? { k: a } : {}), low = DYE.task(lv, b ? { k: b } : {}); let g = 0; while (lv == 3 && deHex(top.hex, low.hex) < 15 && g++ < 30) Object.assign(low, DYE.task(3)); top.t = '저고리 감: ' + top.t; low.t = '치마 감: ' + low.t; const tie = MIX.task(lv); tie.t = '고름'; return [top, low, tie]; };
export const tasksOf = (id, lv, o = {}) => { if (o.T) return o.T; switch (id) {
  case 'mix': return distinct(3, () => MIX.task(lv), o.first ? [MIX.task(1, { r: { y: 1, b: 1 }, first: 1 })] : []);
  case 'dye': return distinct(2, () => DYE.task(lv), o.k ? [DYE.task(lv, { k: o.k, first: o.first })] : o.first ? [DYE.task(1, { k: 'sky', first: 1 })] : []);
  case 'light': { const S2 = shuffle([[1, 1, 0], [0, 1, 1], [1, 0, 1]]), L = w => LIGHT.task(lv, { w }); return lv == 1 ? [L(S2[0]), L(S2[1]), L([1, 1, 1]), LIGHT.task(1, { o: 'apple' })] : lv == 2 ? [...S2.map(L), LIGHT.task(2, { comp: pick([[1, 1, 0], [0, 1, 1], [1, 0, 1]]) }), LIGHT.task(2, { o: 'apple' })] : [LIGHT.task(3), LIGHT.task(3), LIGHT.task(3, { comp: pick([[1, 1, 0], [0, 1, 1], [1, 0, 1]]) }), LIGHT.task(3, { o: 'apple' }), LIGHT.task(3, { o: pick(['melon', 'bowl']) })]; }
  case 'name': return QZ.nameTask(lv, 5);
  case 'code': return QZ.codeTask(3, 6);
  case 'odd': return QZ.oddTask(lv, [0, 6, 8, 10][lv]);
  case 'stroop': return QZ.stroopTask(lv, [0, 8, 12, 16][lv]);
  case 'illu': return [0, 1, 2].map(ILLU.task);
  case 'order': return orderT(lv); } return []; };

/* ---------- 화면 틀 ---------- */
const help = () => { if (!cur || K.busy()) return; const p = byId(cur.id), L = CAN[p.id] || []; sfx.click(); $('qm').classList.remove('new'); modal(`<div class="in"><h2>${p.t}</h2>${HOWM ? `<p class="ln2">${HOWM}</p>` : ''}<p class="sm">${p.how}</p>${p.one ? '' : `<p class="sm">${LVN[cur.lv - 1]} · ${LVT[cur.lv - 1]}</p>`}${L.length ? `<div class="can"><small>다 하면 할 수 있어요</small>${L[Math.min(cur.lv, L.length) - 1]}</div>` : ''}</div>`, {}, { cls: 'low' }); };
$('qm').innerHTML = ic('help'); $('qm').onclick = help;
for (const [k, i] of [['back', 'back'], ['set', 'set'], ['out', 'back'], ['set2', 'set']]) $(k).innerHTML = ic(i);
const side = () => matchMedia('(max-height:560px) and (orientation:landscape)').matches, sideP = () => matchMedia('(orientation:landscape) and (max-height:560px),(orientation:landscape) and (min-aspect-ratio:4/3)').matches;
const size = () => { const on = mode == 'play', p = $('pan'); view.b = on && !sideP() ? p.offsetHeight : mode == 'home' && !side() ? $('hm').offsetHeight + 20 : 0; view.r = on && sideP() ? p.offsetWidth : 0; document.body.style.setProperty('--pan-h', view.b + 'px'); }; onsize.push(() => requestAnimationFrame(size));
const show = m => { mode = m; $('menu').classList.toggle('off', m != 'home'); $('hud').classList.toggle('off', m == 'home'); $('pan').classList.toggle('on', m == 'play'); size(); };
const name = (a, b = '') => { $('nm').innerHTML = `<b>${a}</b><small>${b}</small>`; }, cnt = () => { const c = $('cnt'); if (!cur || cur.T.length < 2) return c.classList.remove('on'); c.classList.add('on'); c.innerHTML = `<b>${Math.min(cur.i + 1, cur.T.length)}</b><small>/ ${cur.T.length}</small>`; };
let pushed = 0; const deep = () => { if (!pushed) { try { history.pushState({ sk: 1 }, ''); pushed = 1; } catch { } } };
addEventListener('popstate', () => { pushed = 0; let k = 1; if (MQ && MQ.isOpen) MQ.shut(); else if (isOpen()) { shut(); resOpen = 0; } else if (mode == 'play') home(); else k = 0; if (k) deep(); });
const room = on => { if (inRoom == on) return; inRoom = on; darkness(on ? 1 : 0); if (!on) Y.lamps([0, 0, 0], 0); Y.DK.value = 0; };

/* ---------- 첫 화면 ---------- */
const HOME = () => shot(V(-6, 2.4, 6), V(1, 1.5, -2), 1);
const home = () => { clearTimeout(pend); clearTimeout(word.t); $('word').className = ''; lock = 0; if (E && E.close) E.close(); E = null; cur = null; hushSay(); shut(); resOpen = 0; hint(want); show('home'); items(); scene(); if (inRoom) fade(() => { room(0); HOME(); camJump(); }); else HOME(); MQ && MQ.draw && MQ.draw(); };
const nextUp = () => { const P = path(); return P.find(id => !done(id)) || P.find(id => lvCnt(id) < 2 && !byId(id).one) || P.find(id => lvCnt(id) < 3 && !byId(id).one) || 'order'; };
const items = () => { const c = SV.cur, p = c && byId(c.id), B = []; if (p) B.push(['cur', p.ic, '이어서 하기', `${p.t} · ${(c.i | 0) + 1}번째 문제부터`]); else if (!SV.learn) B.push(['first', 'mix', '첫 판 배우기', '노랑과 파랑 물감을 섞어 봐요']); else { const n = byId(nextUp()); B.push(['go', n.ic, n.t, done(n.id) ? '한 단계 어렵게 해 봐요' : '다음 놀이예요']); }
  B.push(['list', 'list', '놀이 고르기']); if (B[0][0] != 'go' || nextUp() != 'order') B.push(['order', 'coat', '주문 받기']);
  $('items').innerHTML = B.map(([a, i, t, s], k) => `<button class="${k ? '' : 'w'}" data-a="${a}">${ic(i)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${k ? '' : ic('next')}</button>`).join(''); };
$('items').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; sfx.on(); sfx.click(); ({ cur: resume, first: () => begin('mix', 1, { first: 1 }), go: () => { const n = nextUp(); begin(n, done(n) ? Math.min(3, lvCnt(n) + 1) : 1, { first: !done(n) && (n == 'dye') }); }, list, order: () => ready('order') })[b.dataset.a](); };
const scene = () => { if (!cur) Y.rackHome(); Y.bunting.visible = !!(MQ && MQ.has(0)); Y.prism.visible = !!(MQ && MQ.has(1)); const g = MQ && MQ.has(2), o = cur && cur.id == 'order'; Y.guest.G.visible = !!(g || o); if (g && !o) Y.dressGuest(...(SV.coat || ['#f1c84b', '#2c5d86'])); Y.guest.G.position.set(.4, 0, 3.4); Y.guest.mood = 'happy'; };

/* ---------- 놀이 고르기·준비 ---------- */
const row = p => `<button data-a="p" data-id="${p.id}">${ic(p.ic)}<span><b>${p.t}</b><small>${p.s}</small></span><i class="st">${stars(p.one ? (done(p.id) ? 3 : 0) : lvCnt(p.id))}</i></button>`;
const list = () => { deep(); modal(`<div class="in"><h2>놀이 고르기</h2><h3>만들기</h3><div class="pl">${['mix', 'dye', 'light'].map(i => row(byId(i))).join('')}</div><h3>눈과 이름</h3><div class="pl">${['name', 'code', 'odd', 'stroop', 'illu'].map(i => row(byId(i))).join('')}</div><h3>큰 도전</h3><div class="pl">${row(byId('order'))}</div>${recs()}</div>`, { p: b => ready(b.dataset.id) }, { cls: 'big' }); };
const recs = () => { const r = SV.rec, L = []; if (r.odd) L.push(`숨은 색: 색 차이 ${r.odd.toFixed(1)}까지 찾음`); if (r.stroop) L.push(`글자 말고 색: 평균 ${(r.stroop / 1000).toFixed(2)}초`); if (r.mix != null) L.push(`물감 섞기: 색 차이 ${r.mix.toFixed(1)}`); return L.length ? `<h3>내 기록</h3><p class="sm">${L.join(' · ')}</p>` : ''; };
let RL = 1; const ready = (id, lv, o = {}) => { const p = byId(id); if (!p) return; if (mode != 'home') home(); deep(); RL = p.one || lv || Math.min(SV.lv, 3); let OT = id == 'order' ? orderT(RL) : null; const card = () => { const ord = OT ? `<div class="ord">${OT.map((t, i) => `<div>${chip(t.hex, nearName(t.hex).t, 'sw')}<small>${['저고리', '치마', '고름'][i]}</small></div>`).join('')}</div><p class="sm">손님: "${OT.map((t, i) => `${['저고리', '치마', '고름'][i]}는 ${nearName(t.hex).t}`).join(', ')}으로 해 주세요."</p>` : '';
    modal(`<div class="in rd"><h2>${p.t}</h2><p>${p.how}</p>${ord}${p.one ? '' : `<div class="seg">${LVN.map((t, i) => `<button data-a="lv" data-v="${i + 1}" class="${RL == i + 1 ? 'on' : ''}">${t}</button>`).join('')}</div><p class="sm">${LVT[RL - 1]}${bestOf(id, RL) ? ` · 별 ${bestOf(id, RL)}개 받았어요` : ''}</p>`}<button class="go" data-a="go">${ic(p.ic)}<b>${id == 'order' ? '주문 받기' : '시작하기'}</b></button></div>`, { lv: b => { RL = +b.dataset.v; SV.lv = RL; save(); if (OT) OT = orderT(RL); card(); }, go: () => begin(id, RL, { ...o, T: OT || undefined }) }, { cls: 'low' }); };
  if (id == 'order') { Y.guest.G.visible = true; Y.dressGuest('#f6f3ea', '#f6f3ea'); shot(V(.9, 1.5, 6.6), V(.4, .9, 3.4)); } card(); };

/* ---------- 한 판 ---------- */
const begin = (id, lv, o = {}) => { clearTimeout(pend); clearTimeout(word.t); $('word').className = ''; shut(); resOpen = 0; sfx.on(); const p = byId(id); if (!p) return home(); lv = p.one || clamp(lv | 0 || 1, 1, 3); cur = { id, lv, i: 0, T: tasksOf(id, lv, o), R: [], st: null, mem: {} }; SV.cur = cur; save(); go(); };
const go = () => { lock = 0; show('play'); deep(); const p = byId(cur.id); name(p.t, p.one == 3 ? LVN[2] : p.one ? p.s : LVN[cur.lv - 1]); scene(); if (cur.id == 'order' && !cur.mem.dressed) Y.dressGuest('#f6f3ea', '#f6f3ea'); hint(want); round(); };
const round = () => { const c = cur, t = c.T[c.i], e = ENG[t.e]; if (E && E.close && E != e) E.close(); E = null; idle = 0; helped = 0; cnt(); const open = () => { if (cur != c) return; E = e; try { e.open(K, t, c.st); } catch (er) { console.warn('문제를 열지 못함', er); E = null; SV.cur = null; save(); home(); toast('처음부터 다시 해요'); return; } e.cam(); requestAnimationFrame(size); setTimeout(size, 80); }; if (!!inRoom != (t.e == 'light')) fade(() => { room(t.e == 'light' ? 1 : 0); open(); camJump(); }, 300); else open(); };
const roundEnd = (r, ms = 1000) => { if (lock || !cur) return; lock = 1; hint(want); const c = cur, t = c.T[c.i]; c.R[c.i] = r || {}; c.i++; c.st = null; SV.cur = c.i < c.T.length ? c : null; save(); perRound(c, t, r || {});
  pend = setTimeout(() => { if (cur != c) return; lock = 0; if (c.i < c.T.length) { SV.cur = c; round(); } else end(c); }, ms); };
const perRound = (c, t, r) => { if (c.id == 'odd' && r.ok && r.de <= 4) MQ.hit('odd'); if (c.id == 'odd' && r.ok) SV.rec.odd = Math.min(SV.rec.odd || 99, r.de); };
const resume = () => { const c = SV.cur; if (!c || !byId(c.id) || !Array.isArray(c.T) || !c.T.length || c.T.some(t => !t || !ENG[t.e])) { SV.cur = null; save(); return home(); } cur = { id: c.id, lv: clamp(c.lv | 0 || 1, 1, 3), i: clamp(c.i | 0, 0, c.T.length - 1), T: c.T, R: Array.isArray(c.R) ? c.R : [], st: c.st && typeof c.st == 'object' ? c.st : null, mem: c.mem && typeof c.mem == 'object' ? c.mem : {} }; SV.cur = cur; go(); };

/* ---------- 결과 ---------- */
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const end = c => { cur = null; SV.cur = null; const p = byId(c.id), R = c.R, n3 = clamp(Math.round(avg(R.map(r => r.s | 0))), c.id == 'stroop' || c.id == 'odd' || c.id == 'name' ? 0 : 1, 3), k = c.id + c.lv; if (n3 > (SV.best[k] | 0)) SV.best[k] = n3; SV.learn = 1; const L = []; let title = n3 >= 2 ? '잘했어요!' : n3 ? '끝까지 했어요' : '한 번 더 해 봐요';
  if (c.id == 'mix') { const d = R.map(r => r.de || 0), a = avg(d); L.push(`<div class="chips">${c.T.map((t, i) => `<span>${chip(t.hex, nearName(t.hex).t, 'dot')}${chip(R[i].hex || t.hex, '', 'dot')}</span>`).join('')}</div>`, `보기와 내 색의 차이 평균 ${a.toFixed(1)}`); if (c.lv > 1) SV.rec.mix = Math.min(SV.rec.mix ?? 99, a); }
  if (c.id == 'dye' || c.id == 'order') L.push(`<div class="chips">${R.map((r, i) => `<span>${chip(r.hex || c.T[i].hex, nearName(r.hex || c.T[i].hex).t, 'dot')}<small>${c.id == 'order' ? ['저고리', '치마', '고름'][i] : nearName(r.hex || c.T[i].hex).t}</small></span>`).join('')}</div>`);
  if (c.id == 'dye') L.push(c.lv == 3 ? '쪽물 속 인디고는 물에 녹는 누르스름한 초록빛 꼴이라, 건져서 공기 속 산소를 만나면 녹지 않는 파란 인디고로 돌아가요. 담그고 말리기를 되풀이할수록 진해져요.' : '쪽물에서 막 건진 천은 누르스름한 초록빛이다가 공기를 만나면 파래져요. 여러 번 담글수록 진해져요.');
  if (c.id == 'light') L.push(c.lv == 3 ? '빛 섞기는 더하는 섞기예요. 빨강·초록·파랑을 다 더하면 흰빛, 서로 보색인 빛 둘(노랑+파랑 등)도 흰빛이 돼요. 물감은 빛을 빼앗는 빼는 섞기라 섞을수록 어두워져요.' : '빛은 더할수록 밝아지고(셋 다 = 흰빛), 물감은 섞을수록 어두워져요. 물체는 받은 빛 가운데 제 색만 되돌려 보내요.');
  if (c.id == 'name') { const ok = R.filter(r => r.ok).length; L.push(`처음에 바로 맞힌 색 ${ok} / ${R.length}`, `<div class="chips">${c.T.map(t => { const a = QZ.PAL[t.ans]; return `<span>${chip(a.h, a.t, 'dot')}<small>${a.t} · ${a.e}</small></span>`; }).join('')}</div>`); if (ok == R.length) MQ.hit('name'); title = ok == R.length ? '다 맞혔어요!' : title; }
  if (c.id == 'odd') { const f = R.filter(r => r.ok).map(r => r.de); L.push(f.length ? `가장 비슷한 색 차이 ${Math.min(...f).toFixed(1)}까지 찾았어요` : '아주 비슷했어요. 한 번 더 해 봐요', '색 차이(ΔE)는 숫자가 작을수록 더 비슷한 색이에요.'); }
  if (c.id == 'stroop') { const ok = R.filter(r => r.ok), a = avg(ok.filter(r => r.con).map(r => r.ms)), b = avg(ok.filter(r => !r.con).map(r => r.ms)); L.push(`맞힌 수 ${ok.length} / ${R.length}`); if (a && b) L.push(`글자와 색이 같을 때 ${(a / 1000).toFixed(2)}초, 다를 때 ${(b / 1000).toFixed(2)}초`); L.push('글자 뜻과 색이 다르면 조금 느려져요. 1935년 스트룹이 실험으로 널리 알렸어요.'); if (ok.length == R.length) { MQ.hit('stroop'); const m = avg(ok.map(r => r.ms)); SV.rec.stroop = Math.min(SV.rec.stroop || 1e9, m); title = '하나도 안 속았어요!'; } }
  if (c.id == 'illu') L.push('두 네모는 늘 같은 색이었어요. 눈은 둘레와 견주어 색을 봐요.');
  const cn = CAN[c.id]; if (cn && n3) L.unshift(`<p class="can"><small>이제 할 수 있어요</small>${cn[Math.min(cn.length, c.lv) - 1]}</p>`); save(); const after = () => result(c, n3, title, L); if (c.id == 'order') { const h = c.T.map((t, i) => (R[i] && R[i].hex) || t.hex); SV.coat = h; save(); Y.dressGuest(...h); Y.guest.G.visible = true; Y.guest.mood = 'happy'; MQ.hit('order'); shot(V(.9, 1.5, 6.4), V(.4, .9, 3.4)); hint(); $('pan').classList.remove('on'); size(); sfx.ding(); word('잘 어울려요!', 1600, 'w'); say('손님이 한복을 입었어요. 잘 어울려요!'); pend = setTimeout(after, 2200); } else { sfx.ding(); after(); } };
/* 처음 열 때: 누가 하나요? 고른 수준이 모든 놀이의 첫 수준이 된다(놀이마다 바꿀 수 있음) */
const who = () => { deep(); modal(`<div class="in who"><h2>누가 하나요?</h2><p class="sm">고른 수준으로 시작해요. 놀이마다 바꿀 수 있어요.</p>${LVN.map((t, i) => `<button class="${i ? 'pick' : 'go'}" data-a="w" data-v="${i + 1}"><b>${t}</b><small>${['그림만 보고 톡톡', '혼자 해 보고 막히면 도움', '명도·채도·색상, 숫자와 까닭'][i]}</small></button>`).join('')}</div>`, { w: b => { SV.lv = +b.dataset.v; SV.who = 1; save(); shut(); home(); } }, { nox: 1 }); };
const result = (c, n3, title, L) => { const nx = nextOf(c, n3); resOpen = 1; say(title); modal(`<div class="in"><h2>${title}</h2><div class="stars">${stars(n3)}</div>${L.map(x => x.startsWith('<') ? x : `<p class="ln2">${x}</p>`).join('')}<button class="go" data-a="n">${ic(nx[1])}<b>${nx[2]}</b></button><div class="row2"><button data-a="again">${ic('again')}다시</button><button data-a="list">${ic('list')}놀이 고르기</button><button data-a="home">${ic('yard')}마당으로</button></div></div>`, { n: () => { resOpen = 0; nx[0](); }, again: () => { resOpen = 0; begin(c.id, c.lv); }, list: () => { resOpen = 0; home(); list(); }, home: () => { resOpen = 0; home(); } }, { nox: 1 }); };
const nextOf = (c, n3) => { if (!n3) return [() => begin(c.id, c.lv), 'again', '한 번 더']; const n = path().find(id => !done(id)); if (n) return [() => begin(n, 1, { first: n == 'dye' }), byId(n).ic, `다음은 ${byId(n).t}`]; const p = byId(c.id); if (!p.one && c.lv < 3 && n3 >= 2) return [() => begin(c.id, c.lv + 1), 'next', `${LVN[c.lv]}으로 해 보기`]; const m = nextUp(); return [() => begin(m, done(m) ? Math.min(3, lvCnt(m) + 1) : 1), byId(m).ic, `다음은 ${byId(m).t}`]; };

/* ---------- 손 그림: 첫 화면은 큰 단추, 창이 뜨면 그 창의 큰 단추, 놀이 중에는 할 일 ---------- */
const DL = [0, 0, 6, 10];
const want = () => { if (MQ && MQ.isOpen) return MQ.at(); if (isOpen()) { const m = $('modal'); return m.querySelector('.go') || null; } if (mode == 'home') return homeHand ? $('items').querySelector('.w') : null; if (mode == 'play' && E && !lock && cur) { const d0 = E.delay ? E.delay[cur.lv] : DL[cur.lv], d = helped ? Math.min(1, d0) : d0; if (idle >= d) { const p = E.want(); if (p) helped = 1; return p; } } return null; };
hint(want);

/* ---------- 3D 누르기(건조대의 천) ---------- */
ren.domElement.addEventListener('pointerdown', e => { sfx.on(); if (mode != 'play' || !E || K.busy()) return; if (E.drag) { dragId = e.pointerId; try { ren.domElement.setPointerCapture(e.pointerId); } catch { } E.drag('down', e); } else if (E.tap3d) E.tap3d(e.clientX, e.clientY); });
/* 놀이 단추는 누르는 순간 톡 소리(손을 떼기 전에) */
$('area').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !b.disabled && mode == 'play') { sfx.on(); sfx.tap(); } });
/* 끌기(젓기·붓질): 누른 손가락 하나만 따라간다. 이벤트가 몰려 와도 빠진 점 없이(getCoalescedEvents) */
let dragId = null; const dragEv = tp => e => { if (e.pointerId != dragId || !E || !E.drag || mode != 'play') return; if (tp == 'move') { const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(q => E.drag('move', q)); } else { dragId = null; E.drag('up', e); } };
ren.domElement.addEventListener('pointermove', dragEv('move')); ren.domElement.addEventListener('pointerup', dragEv('up')); ren.domElement.addEventListener('pointercancel', dragEv('up'));

/* ---------- 설정 ---------- */
const settings = () => { deep(); const sw = (k, t, v, s = '') => `<div class="row"><span>${t}${s ? `<small>${s}</small>` : ''}</span><button class="tgl ${v ? 'on' : ''}" data-a="t" data-k="${k}" aria-label="${t}"></button></div>`; modal(`<div class="in"><h2>설정</h2>${sw('mute', '소리', !SV.mute)}${sw('talk', '읽어 주는 목소리', SV.talk)}${sw('cvd', '색 구분 도움', SV.cvd, '색마다 무늬와 이름표를 붙여요')}<p class="sm">색 이름은 한국산업표준 KS A 0011의 기본색 이름 15가지와 우리 옛 색 이름(쪽빛·다홍)을 썼어요. 이름마다 보여 주는 색은 이 게임에서 고른 대표 색이에요.</p></div>`, { t: b => { const k = b.dataset.k; SV[k] = k == 'mute' ? (SV.mute ? 0 : 1) : SV[k] ? 0 : 1; if ((k == 'talk' && !SV.talk) || (k == 'mute' && SV.mute)) hushSay(); save(); b.classList.toggle('on'); if (k == 'cvd' && mode == 'play' && cur && E) E.open(K, cur.T[cur.i], E.snap()); } }); };

/* ---------- 선물 보기 ---------- */
const see = k => { if (MQ) MQ.shut(); home(); homeHand = 0; setTimeout(() => homeHand = 1, 6000); if (k == 'flag') { shot(V(.3, 2.4, 6.5), V(0, 3, -1.4)); toast('마당 위에 색동 깃발이 걸렸어요', 2600); } if (k == 'prism') { shot(V(3.4, 1.9, -3.9), V(3.5, 1.75, -6.1)); toast('창가 프리즘이 무지개를 비춰요', 2600); } if (k == 'guest') { if (!SV.coat) { SV.coat = ['#f1c84b', '#2c5d86']; save(); } scene(); shot(V(.9, 1.5, 6.6), V(.4, .9, 3.4)); toast('내가 물들인 한복을 입은 손님이에요', 2600); } };

el('back', () => home()); el('set', settings); el('set2', settings); el('out', () => { if (parent != window && parent.cG) parent.cG(); else location.href = '../../index.html'; });
function el(id, f) { $(id).onclick = e => { sfx.on(); sfx.click(); f(e); }; }

/* ---------- 돌리기 ---------- */
let lt = 0, tm = 0, fr = 0, slow = 0, dpr = Math.min(2, devicePixelRatio || 1);
/* 미션 알림은 이름 줄(놀이) · 제목판(첫 화면) 바로 아래에 */ let qf = 0; const qtop = () => { if (++qf % 15) return; const m = !$('hud').classList.contains('off') ? $('top') : $('ttl'); if (!m) return; const r = m.getBoundingClientRect(), sf = Math.max(0, (parseFloat(getComputedStyle($('top')).top) || 8) - 8); document.documentElement.style.setProperty('--qt', Math.round(r.bottom - sf + 6) + 'px'); };
const step = d => { qtop(); tm += d; CU.time.value = tm; if (mode == 'play' && !K.busy()) idle += d; if (E && E.tick && mode == 'play') E.tick(d); Y.tick(d); viewTick(d); camTick(d, tm); hintTick(); ren.render(SCN, cam); if (LAG.t) { LAG.L.push(performance.now() - LAG.t); LAG.t = 0; if (LAG.L.length > 60) LAG.L.shift(); } };
/* 누른 때부터 그 결과가 그려질 때까지(시험이 잰다) */
const LAG = { t: 0, L: [] }; document.addEventListener('pointerdown', () => { if (!LAG.t) LAG.t = performance.now(); }, true);
const loop = n => { requestAnimationFrame(loop); const d = (n - lt) / 1000; lt = n; if (document.hidden) return; step(Math.min(.05, Math.max(0, d))); if (++fr > 90 && d < .2) { slow = slow * .97 + (d > 1 / 38 ? .03 : 0); if (slow > .55 && dpr > 1) { dpr = Math.max(1, dpr - .34); ren.setPixelRatio(dpr); ren.setSize(W, H); slow = 0; fr = 0; } } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { hushSay(); K.save(); } });
const open = () => { MQ = missions({ ready, see, busy: () => (mode == 'play' && !!cur) || (isOpen() && !resOpen), gifts: () => scene() }); if (!SV.learn && Object.keys(SV.best).length) SV.learn = 1; ren.setPixelRatio(dpr); ren.setSize(W, H); MQ.strip($('qs')); autosave(() => { K.save(); save(); }); home(); camJump(); requestAnimationFrame(loop); if (!SV.who && !SV.cur && !(TEST && !Q.has('who'))) who();
  window.__g = { T, V, SV, Y, K, ren, MQ, CAM, shot, camJump, PLAYS, ENG, tasksOf, home, list, ready, begin, resume, settings, see, step, toScreen, cam, mixHex, clothHex, lightHex, NAMES, PAINT, nearName, get E() { return E; }, get cur() { return cur; }, get mode() { return mode; }, get lock() { return lock; }, get idle() { return idle; }, set idle(v) { idle = v; }, LAG, who }; window.__ok = 1; };
Promise.race([document.fonts.load('900 20px BB'), new Promise(r => setTimeout(r, 1200))]).then(open, open);
