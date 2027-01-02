// 피아노: 첫 화면(무대 위 그랜드 피아노), 노래 치기, 처음 배우기·귀와 악보·마음대로·피아노 속은 각 파일. 저장 열쇠 pianoHouse, ?t=1 은 저장 없는 시험
import { $, T, V, S, ren, cam, onsize, clamp, damp, mix, W, H, PI, keyX, nm, oct, isB } from './base.js';
import * as snd from './snd.js';
import { tick as stageTick, P, lid, press as press3, release as release3, releaseAll as releaseAll3, KEY, desk, inL } from './stage.js';
import { layout, KV, KS, hitY, keyPt, sx, guide, releaseAll, pick, keyRect, OPT as KO } from './kb.js';
import { SONGS, LV, beatLen, notes as songNotes } from './songs.js';
import { LN, draw as drawLane, fit as fitLane, mini } from './lane.js';
import { SC, place as placeStaff, draw as drawStaff } from './staff.js';
import { PL, start as plStart, stop as plStop, frame as plFrame, onPress, pause as plPause, due as plDue, barsOf, awaited } from './play.js';
import { IN, midi, choose, hookMap } from './input.js';
import { A, TEST, save, down, up, allUp, pedal, baseN, clampV, nMin, nMax, nOpts, lay, keyOn } from './app.js';
import { ic, h, toast, modal, close, isOpen, talk, point, aim } from './ui.js';
import { LEARN, LS } from './learn.js';
import { QUIZ } from './quiz.js';
import { FREE, INSIDE } from './free.js';
import { Q, gifts, wire } from './mission.js';
import { tick as giftTick, state as giftState } from './gift.js';
import { autosave } from '../_common/quest.js';
import { MAKE, famSong, famById, famTab, famEdit, famDel, draftAt, init as famInit, migrate, parse as solfParse, gen as solfGen } from './fam.js';
const D = A.D, O = D.opt;
/* ---------- 손 입력 연결 ---------- */
IN.down = (m, v, f) => { down(m, v, f); if (f == 'touch' && O.vib !== 0 && navigator.vibrate) try { navigator.vibrate(9); A.vib = (A.vib || 0) + 1; } catch { } }; // 소리를 먼저 낸 뒤 아주 짧게 떨림(안드로이드, 설정에서 끔)
IN.aim = () => { const s = A.sub; if (!s || !s.want || !s.snapR) return null; const r = s.snapR(); return r > 0 ? { ms: s.want(1), r } : null; }; IN.up = (m, f) => up(m, f); IN.pedal = d => pedal(d); // 손가락 원이 붙잡을 음과 반지름(배우기·쉬움 30px, 천천히 20px, 제 빠르기·놀이·마음대로는 0)
IN.kpinch = () => !(A.mode == 'play' && PL.on && !PL.paused && PL.mode == 'real' && !PL.listen); // 제 빠르기로 치는 동안만 빼고 건반 위 두 손가락 확대
IN.view = (k, a, b) => { const Vv = A.V; Vv.man = performance.now(); if (k == 'pan') { Vv.cx += a; Vv.tcx = null; Vv.tn = null; } else if (k == 'zoom') { Vv.n = clamp(a, nMin(), nMax()); Vv.base = Vv.n; Vv.cx = b; Vv.tcx = Vv.tn = null; } else if (k == 'zoomed') { O.cnt[lay()] = Vv.base = Math.round(Vv.n); Vv.tn = Vv.base; Vv.tcx = Vv.cx; save(); } else if (k == 'to') { Vv.cx = a; Vv.tcx = null; } else if (k == 'oct') { Vv.tcx = keyX(a + 6); } clampV(); };
/* ---------- 화면 자리: 위 띠·지도 줄·악보 한 줄·음표 칸·건반 (폰 가로 L · 폰 세로 P · 태블릿 T) ---------- */
let land = 0; const BH = { L: 44, P: 52, T: 56 };
const place = () => {
  const l = lay(), md = A.mode, kbm = md == 'play' || md == 'free' || md == 'learn' || md == 'quiz' || md == 'make', bh = BH[l], hud = $('hud'), row = $('row'), tp = $('top'), mg = $('mapg'), cn = $('cnt'), ch = $('chord');
  land = l == 'L'; hud.dataset.l = l; hud.dataset.m = md; document.documentElement.style.setProperty('--bh', bh + 'px');
  const rowOn = kbm && (l == 'P' || md == 'free'), rowH = rowOn ? (l == 'L' ? 40 : 44) : 0; row.classList.toggle('on', rowOn); row.classList.toggle('lq', md == 'free'); row.style.top = bh + 'px'; row.style.height = rowH + 'px';
  if (rowOn) { if (mg.parentNode != row) row.append(mg); } else if (mg.parentNode != tp) tp.insertBefore(mg, $('sp1')); // 지도: 폰 세로·자유 연주는 띠 아래 줄, 그 밖은 위 띠 안
  if (rowOn && l == 'P') { if (cn.parentNode != row) row.append(cn); } else if (cn.parentNode != tp) tp.insertBefore(cn, $('hd')); // 칸 수: 폰 세로는 지도 줄 끝
  mg.style.display = cn.style.display = kbm ? '' : 'none';
  const stOn = md == 'play' && O.staff !== 0 && l != 'L', stH = l == 'P' ? 100 : 120; placeStaff(bh + rowH, stOn ? stH : 0, l == 'P' ? 2 : 4, l == 'T');
  LN.top = bh + rowH + (stOn ? stH : 0);
  A.Hk = Math.round(md == 'inside' ? H * (land ? .3 : .27) : md == 'free' && l == 'L' ? H - LN.top - 6 : H * (l == 'L' ? .513 : l == 'P' ? .336 : .415)); // 노래: 폰 가로 200/390, 폰 세로 284/844, 태블릿 340/820. 자유 연주(폰 가로)는 건반이 77%
  const mc = $('mmc'), mw = rowOn ? l == 'P' ? W - (md == 'free' ? 144 : 72) - 88 - 16 : Math.round(W * (l == 'L' ? .5 : .4)) : Math.round(clamp(W * .27, 130, l == 'T' ? 420 : 320)), mh = rowOn ? l == 'P' ? 28 : 26 : l == 'T' ? 36 : 28; mc.style.width = Math.max(60, mw) + 'px'; mc.style.height = mh + 'px';
  $('nl2').style.display = $('nr2').style.display = md == 'free' ? '' : 'none';
  const fl = md == 'free' && l == 'P'; if (fl) { if (ch.parentNode != hud) hud.append(ch); ch.style.top = (LN.top + (H - A.Hk - LN.top) * .42) + 'px'; } else if (ch.parentNode != tp) { tp.insertBefore(ch, $('sp2')); ch.style.top = ''; } ch.classList.toggle('fl', fl); // 화음 이름: 폰 세로는 칸 가운데, 그 밖은 위 띠
  const bp = $('bpm'); bp.style.top = (md == 'free' && l != 'P' ? bh + (rowH - 32) / 2 : LN.top + 8) + 'px';
  $('card').style.top = (LN.top + 6) + 'px'; $('toast').style.top = (LN.top + 10) + 'px'; $('rot').style.top = (LN.top + 10) + 'px'; document.documentElement.style.setProperty('--qt', (A.kb ? LN.top + 8 : 6) + 'px'); // 미션 알림은 위 띠·지도 줄을 가리지 않게
  rotRef(); hud.classList.toggle('nr', W < 400);
  if (A.sub && A.sub.place) A.sub.place(LN.top, H - A.Hk); // 우리 노래 만들기: 음표 칸 자리에 판
};
onsize.push(() => { fitLane(); A.V.base = baseN(); A.V.n = A.V.tn = A.V.base; clampV(); place(); }); fitLane();
/* ---------- 위 띠: 나가기 · 제목 · 지도 · 칸 수 · 손 · 빠르기 · 멈춤 · 설정 (단추마다 선 아이콘과 작은 이름) ---------- */
const ib = (id, i, t) => { const b = $(id); if (b) b.innerHTML = ic(i) + (t != null ? `<i>${t}</i>` : ''); };
ib('home', 'back', '나가기'); ib('pz', 'pause', '멈춤'); ib('set', 'sliders', '설정'); ib('hd', 'palm', '오른손'); ib('spd', 'speed', '빠르기'); ib('zo', 'zout'); ib('zi', 'zin'); ib('nl2', 'lt2'); ib('nl', 'lt'); ib('nr', 'rt'); ib('nr2', 'rt2'); $('exit').innerHTML = ic('out'); $('bm').innerHTML = ic('minus'); $('bp').innerHTML = ic('plus');
$('finger').innerHTML = `<svg viewBox="0 0 24 24"><path d="M8.5 13V4.6a1.6 1.6 0 0 1 3.2 0V10l5.2 1.1c1.5.3 2.3 1.3 2.1 2.8l-.7 4.2c-.4 2.3-1.7 3.6-4.2 3.6h-2.4c-1.7 0-2.9-.7-3.9-2.1l-3.2-4.7c-.9-1.4.8-2.9 2.1-1.9z" fill="#fff" stroke="#1b1430" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const exitGame = () => { try { if (parent !== window && parent.cG) { parent.cG(); return; } } catch { } location.href = '../../index.html'; };
$('exit').onclick = exitGame; $('home').onclick = () => { snd.on(); if (Q.isOpen) { Q.shut(); return; } A.sub && A.sub.back ? A.sub.back() : go('menu'); };
$('set').onclick = () => settings(); $('pz').onclick = () => pauseMenu(); $('ttl').onclick = () => A.mode == 'play' ? pauseMenu() : A.sub && A.sub.info && A.sub.info();
/* 돋보기 −/+ : 건반을 작게(많이 보기)·크게(적게 보기). 화면 모양마다 기억 */
const setCount = d => { const o = nOpts(), b = A.V.tn ?? A.V.base, v = d > 0 ? o.find(q => q > b + .3) : o.filter(q => q < b - .3).pop(); if (v == null) { toast(d > 0 ? '여기까지가 가장 작은 크기예요' : '여기까지가 가장 큰 크기예요'); return; } A.V.base = A.V.tn = v; A.V.tcx = A.V.cx; O.cnt[lay()] = v; A.V.man = O.follow ? 0 : performance.now(); save(); };
$('zo').onclick = () => setCount(1); $('zi').onclick = () => setCount(-1);
/* 가로로·세로로: 배움퀘스트 안에서는 폰을 눕히지 않아도(화면 돌림이 잠겨 있어도) 단추로 돌린다 */
const LR = (() => { try { return parent !== window && matchMedia('(pointer:coarse)').matches && parent.lpRot || null; } catch { return null; } })();
const rotRef = () => { const b = $('rotb'), l = lay(), on = LR && (l == 'P' || (l == 'L' && LR.isOn())); b.style.display = on ? 'flex' : 'none'; if (on) { ib('rotb', l == 'P' ? 'lie' : 'stand', l == 'P' ? '가로로' : '세로로'); b.setAttribute('aria-label', l == 'P' ? '가로로 돌리기' : '세로로 돌리기'); } };
$('rotb').onclick = () => { if (LR) LR.set(lay() == 'P'); };
let cnL = 0; const cnRef = () => { const c = Math.round(A.V.tn ?? A.V.n); if (c != cnL) { cnL = c; $('cn').textContent = c; $('cnt').title = `흰 건반 ${c}개 보임`; } };
/* 지도 옆 화살표: 한 건반(◀ ▶), 한 옥타브(◀◀ ▶▶) */
const shift = k => { const Vv = A.V; Vv.man = performance.now(); Vv.tcx = (Vv.tcx ?? Vv.cx) + k; clampV(); };
$('nl').onclick = () => shift(-1); $('nr').onclick = () => shift(1); $('nl2').onclick = () => shift(-7); $('nr2').onclick = () => shift(7); hookMap($('mmc'));
/* 손 단추: 오른손 → 왼손 → 두 손, 지금 마디부터 다시 */
const curBar = () => { let bi = 0; PL.bars.forEach((b, i) => { if (b <= PL.pos + 1e-6) bi = i; }); return bi; };
$('hd').onclick = () => { if (A.mode != 'play' || !cur || PL.listen) return; const nx = { R: 'L', L: 'B', B: 'R' }[PL.hands] || 'R'; go('play', { ...cur, hands: nx, from: cur.loop ? 0 : curBar() }); };
/* 빠르기 단추(태블릿): 100 → 80 → 60% */
const spdRef = () => ib('spd', 'speed', O.tempo >= .99 ? '빠르기' : Math.round(O.tempo * 100) + '%');
$('spd').onclick = () => { const v = O.tempo >= .95 ? .8 : O.tempo >= .75 ? .6 : 1, run = PL.on && !PL.paused && !PL.done; if (run) plPause(1); O.tempo = v; if (PL.on) { PL.rate = PL.rate / PL.tempo * v; PL.tempo = v; } if (run) plPause(0); save(); spdRef(); };
/* 악보 띠를 끌면 그 마디들만 되풀이, 톡 누르면 되풀이 끝 */
SC.set = (a, b) => { if (A.mode != 'play' || !cur) return; go('play', { ...cur, loop: a == null ? null : [a, b], from: a == null ? curBar() : 0 }); };
let subL = ''; export const top = (t, s = '', pg = -1) => { $('ttl').querySelector('b').textContent = t; $('ttl').querySelector('small').textContent = subL = s; $('ttl').querySelector('i').style.width = pg < 0 ? 0 : (pg * 100).toFixed(1) + '%'; };
const topSub = s => { if (s != subL) $('ttl').querySelector('small').textContent = subL = s; };
/* 폰을 세워 들었으면 한 번만, 작게: 눕히면 건반이 몇 개 보이는지 */
const rotHint = () => { if (O.rot || LR || lay() != 'P') return; O.rot = 1; save(); const e = $('rot'); e.querySelector('span').textContent = `눕히면 건반 ${Math.round(Math.max(W, H) / 84.4)}개`; e.classList.add('on'); clearTimeout(rotHint.t); rotHint.t = setTimeout(() => e.classList.remove('on'), 4200); };
const nameRef = () => { const o = [1, 2, 3].includes(O.nm) ? O.nm : 3; KO.names = A.mode == 'quiz' ? o == 2 ? 2 : 1 : A.mode == 'learn' || O.kn !== 0 ? o : 0; }; // 배우기에서는 늘 이름이 보인다
/* ---------- 놀이 바꾸기 ---------- */
const MODES = { play: null, learn: LEARN, quiz: QUIZ, free: FREE, inside: INSIDE, make: MAKE };
export function go(mode, arg) {
  close(); talk.stop(); point(); $('toast').classList.remove('on'); allUp(); pedal(0); releaseAll(); releaseAll3(); if (PL.on) plStop(); if (A.sub && A.sub.exit) A.sub.exit(); A.sub = null; A.hand = null;
  $('card').classList.remove('on'); $('chord').classList.remove('on'); $('bpm').classList.remove('on'); $('list').classList.remove('on'); LN.mode = 'none'; LN.notes = []; LN.combo = 0; LN.word = '';
  A.mode = mode; const menu = mode == 'menu' || mode == 'songs' || mode == 'more'; $('menu').classList.toggle('off', mode != 'menu'); $('hud').classList.toggle('off', menu);
  A.kb = !menu; LN.mode = menu ? 'off' : mode == 'inside' ? 'kb' : 'none'; IN.keys = !menu; A.listOn(0);
  desk.visible = mode != 'inside'; inL.intensity = mode == 'inside' ? 1.3 : 0;
  nameRef(); place(); if (A.kb && mode != 'inside' && mode != 'make') rotHint(); // 노래 만들기는 위가 음 칸이라 '눕히면' 알림이 칸을 가림 → 다른 건반 화면에서 한 번
  if (mode == 'menu') { buildMenu(); D.last = D.last || null; }
  else if (mode == 'songs') songList(arg);
  else if (mode == 'more') moreList();
  else if (mode == 'play') startSong(arg);
  else { A.sub = MODES[mode]; A.sub.enter(arg); }
  place(); spdRef();
}
A.go = go; A.top = top; A.place = place;
/* ---------- 첫 화면 ---------- */
const MORE = [['quiz', 'staff', '귀·악보 놀이', '악보 읽기와 듣고 맞히기'], ['free', 'keys', '자유 연주', '녹음하고 화음 이름 보기'], ['inside', 'look', '피아노 속 들여다보기', '해머·줄·댐퍼가 움직여요']];
const songById = id => SONGS.find(s => s.id == id) || (famById(id) && famSong(famById(id))) || null; // 노래책 20곡 + 우리 노래
const lastSong = () => D.last && D.last.id && songById(D.last.id);
/* 하다 만 자리: 노래는 마디, 배우기는 걸음, 놀이는 문제, 피아노 속은 장 */
const songAt = () => { const ls = lastSong(); return ls && D.last.bar > 0 ? { k: 'songs', what: `${ls.t} ${D.last.bar + 1}마디부터`, t: '노래', go: () => go('play', { id: ls.id, hands: D.last.hands, mode: D.last.mode, from: D.last.bar, st: D.last.st }), list: () => go('songs', ls.lv) } : null; };
const learnAt = () => { const z = D.lstep, l = z && LS[z.i]; return l && !D.learn[l.id] ? { k: 'learn', what: `${l.t} ${Math.min(z.si, l.st.length - 1) + 1}/${l.st.length}걸음부터`, t: '배우기', go: () => go('learn', z), list: () => go('learn') } : null; };
const moreAt = () => { const z = D.qz; if (z && QUIZ.title(z.id) && (D.at == 'quiz' || !(D.ci > 0))) return { k: 'more', what: `${QUIZ.title(z.id)} ${z.qi + 1}/10문제부터`, t: '놀이', go: () => go('quiz', z.id), list: () => go('more') }; return D.ci > 0 ? { k: 'more', what: `피아노 속 ${D.ci + 1}장부터`, t: '구경', go: () => go('inside'), list: () => go('more') } : null; };
const resumeAt = () => { const A3 = { song: songAt(), learn: learnAt(), quiz: moreAt(), inside: moreAt(), make: draftAt() }; return A3[D.at] || null; };
A.resumeAt = resumeAt;
function goOn(w) { // 이어서 할까요? 다른 것 고르기 / 이어서 하기
  const d = modal(`<h2>이어서 할까요?</h2><p>${w.what} 하면 돼요.</p><div class="bs"><button class="bt" id="o1">${ic('list')}다른 ${w.t}</button><button class="bt g" id="o2">${ic('play')}이어서 하기</button></div>`);
  $('o1').onclick = () => { close(); w.list(); }; $('o2').onclick = () => { close(); w.go(); };
}
function buildMenu() { // 첫 화면은 고를 것 셋: 배우기 · 노래 · 더 해 보기
  const m = $('menu').querySelector('.m'); m.innerHTML = ''; const n = LS.filter(l => D.learn[l.id]).length, all = n == LS.length, half = n && !all, ls = lastSong(), W3 = { learn: learnAt(), songs: (D.at == 'make' && draftAt()) || songAt(), more: moreAt() }, now = resumeAt();
  const it = [['learn', 'hand', half || W3.learn ? '이어서 배우기' : all ? '다시 배우기' : '처음 배우기', half ? `${LS.length}과 가운데 ${n}과를 배웠어요` : '손가락 번호·도 찾기·박자'], ['songs', 'note', '노래 치기', ls ? `이어 하기 · ${ls.t}` : '전래 동요부터 클래식까지 20곡'], ['more', 'more', '더 해 보기', '귀·악보 놀이 · 자유 연주 · 피아노 속']];
  const gold = now ? now.k : all ? 'songs' : 'learn';
  A.mb = {}; it.forEach(([k, i, t, sub], j) => { const w = W3[k]; m.append(A.mb[k] = h('button', k == gold ? 'g' : j == 2 ? 'c' : '', `<b>${ic(i)}${t}</b><small>${w ? '이어서 하기: ' + w.what : sub}</small>`, () => { snd.on(); if (w) goOn(w); else go(k); })); });
}
function moreList() {
  const L = $('list'); A.listOn(1); $('menu').classList.add('off');
  L.innerHTML = `<div class="hd"><button class="ib p" id="lb">${ic('back')}</button><h2>더 해 보기</h2></div><div class="sc"><p class="why">귀와 눈을 기르는 놀이, 내 마음대로 치기, 피아노 속 구경.</p></div>`;
  $('lb').onclick = () => go('menu'); const sc = L.querySelector('.sc');
  MORE.forEach(([k, i, t, sub]) => { const b = h('button', 'it', `<span class="n">${ic(i)}</span><span><b>${t}</b><small>${sub}</small></span><span></span>`, () => { snd.on(); go(k); }); b.dataset.k = k; sc.append(b); });
}
const modeName = m => ({ wait: '기다려 주기', slow: '천천히', real: '제 빠르기' })[m] || '기다려 주기', handName = x => ({ R: '오른손', L: '왼손', B: '두 손' })[x] || '오른손';
/* ---------- 노래 목록 ---------- */
let lvTab = 1;
function songList(lv) {
  if (lv) lvTab = lv; const L = $('list'); A.listOn(1); $('menu').classList.add('off');
  L.innerHTML = `<div class="hd"><button class="ib p" id="lb">${ic('back')}</button><h2>노래 치기</h2></div><div class="tabs">${LV.slice(1).map((t, i) => `<button data-l="${i + 1}" class="${lvTab == i + 1 ? 'on' : ''}"><b>${i + 1}</b>${t}</button>`).join('')}<button data-l="5" class="${lvTab == 5 ? 'on' : ''}">우리 노래</button></div><div class="sc"><p class="why">노래 한 곡을 끝까지 치면 손가락이 저절로 길을 기억해요.</p></div>`;
  $('lb').onclick = () => go('menu'); L.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { A.sY = null; songList(+b.dataset.l); }); { const tb = L.querySelector('.tabs'), on = tb.querySelector('.on'); if (on && on.offsetLeft + on.offsetWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft + on.offsetWidth - tb.clientWidth + 10; } // 폰 세로에서 '우리 노래' 칸이 오른쪽에 잘려도 고른 칸은 보이게
  const sc = L.querySelector('.sc'); if (lvTab == 5) famTab(sc, (s, e) => { A.sY = { lv: 5, id: s.id, off: e.getBoundingClientRect().top - sc.getBoundingClientRect().top }; setup(s); }); // 우리 노래: 만들기·고르기·파일
  SONGS.filter(s => s.lv == lvTab).forEach((s, i) => { const b = D.best[s.id] || {}, st = Math.max(0, ...Object.values(b).map(v => v.s || 0)); const e = h('button', 'it' + (st ? ' done' : ''), `<span class="n">${SONGS.indexOf(s) + 1}</span><span><b>${s.t}</b><small>${s.by} · ${s.why}</small></span><span class="st">${[1, 2, 3].map(k => ic('star', k <= st ? 'fill="currentColor"' : 'class="e" fill="currentColor"')).join('')}</span>`, () => { A.sY = { lv: lvTab, id: s.id, off: e.getBoundingClientRect().top - sc.getBoundingClientRect().top }; setup(s); }); e.dataset.id = s.id; sc.append(e); });
  const ls = lastSong(); if (ls) { const w = songAt(); const c = h('button', 'it g', `<span class="n">${ic('play')}</span><span><b>이어 하기 · ${ls.t}</b><small>${w ? (D.last.bar + 1) + '마디부터 · ' : ''}${modeName(D.last.mode)} · ${handName(D.last.hands)}</small></span><span></span>`, () => { snd.on(); if (w) w.go(); else go('play', { id: ls.id, hands: D.last.hands, mode: D.last.mode }); }); c.id = 'cont'; sc.insertBefore(c, sc.querySelector('.it')); }
  const Y = A.sY, an = Y && Y.lv == lvTab && Y.id && sc.querySelector(`button[data-id="${Y.id}"]`); if (an) sc.scrollTop += an.getBoundingClientRect().top - sc.getBoundingClientRect().top - Y.off; // 노래 하다 나오면 고른 노래가 화면 같은 자리에 그대로
}
/* 노래 고른 뒤: 손·빠르기·구간 */
function setup(s, pre = {}) {
  const land2 = innerWidth > innerHeight, o = { hands: s.fam ? 'R' : pre.hands || (D.last && D.last.id == s.id && D.last.hands) || (s.lv == 1 ? 'R' : land2 ? 'B' : 'R'), mode: pre.mode || 'wait', loop: null }; // 우리 노래는 오른손 한 줄
  const bars = barsOf(s, Math.max(...songNotes(s).map(n => n.t + n.d))).length;
  const d = modal(`<h2>${s.t}</h2><p style="color:var(--sub);font-size:14px">${s.by} · ${s.why}</p>
  <div class="cols">${s.fam ? '' : `<div><div class="lab">어느 손으로 칠까요?</div><div class="seg" id="sh">${['R', 'L', 'B'].map(k => `<button data-k="${k}">${handName(k)}</button>`).join('')}</div></div>`}
  <div><div class="lab">어떻게 칠까요?</div><div class="seg" id="sm"><button data-k="wait">기다려 주기</button><button data-k="slow">천천히</button><button data-k="real">제 빠르기</button></div><p class="mh" id="mh"></p></div></div>
  <button class="tg" id="lp">구간만 되풀이하기<span class="sw"></span></button><div class="rg lp" id="lr" style="display:none"><span class="pr"><button class="bt sm" data-a="-1" aria-label="앞으로">${ic('minus')}</button><span id="la"></span><button class="bt sm" data-a="1" aria-label="뒤로">${ic('plus')}</button></span><span class="pr"><button class="bt sm" data-b="-1" aria-label="앞으로">${ic('minus')}</button><span id="lbr"></span><button class="bt sm" data-b="1" aria-label="뒤로">${ic('plus')}</button></span></div>
  ${s.fam ? `<div class="bs"><button class="bt bx" id="fed">${ic('pen')}고치기</button><button class="bt bx" id="fdl">${ic('x')}지우기</button></div>` : ''}<div class="bs st"><button class="bt" id="ls">${ic('ear')}먼저 듣기</button><button class="bt g" id="go">${ic('play')}시작</button></div>`);
  if (s.fam) { $('fed').onclick = () => famEdit(s.fam); $('fdl').onclick = () => famDel(s.fam, $('fdl')); }
  let la = 0, lb = Math.min(3, bars - 1);
  const ref = () => { d.querySelectorAll('#sh button').forEach(b => b.classList.toggle('on', b.dataset.k == o.hands)); d.querySelectorAll('#sm button').forEach(b => b.classList.toggle('on', b.dataset.k == o.mode)); d.querySelector('#lp .sw').classList.toggle('on', !!o.loop); $('lr').style.display = o.loop ? 'flex' : 'none'; $('mh').textContent = { wait: '건반을 누를 때까지 음표가 금빛 줄에서 기다려요.', slow: '노래를 조금 느리게 쳐요. 음표는 멈추지 않아요.', real: '원래 빠르기로 쳐요. 박자에 맞춰 누르면 점수가 올라가요.' }[o.mode]; $('la').textContent = (la + 1) + '마디부터'; $('lbr').textContent = (lb + 1) + '마디까지'; if (o.loop) o.loop = [la, lb]; };
  d.querySelectorAll('#sh button').forEach(b => b.onclick = () => { o.hands = b.dataset.k; ref(); }); d.querySelectorAll('#sm button').forEach(b => b.onclick = () => { o.mode = b.dataset.k; ref(); });
  $('lp').onclick = () => { o.loop = o.loop ? null : [la, lb]; ref(); };
  d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { la = clamp(la + +b.dataset.a, 0, lb); ref(); }); d.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { lb = clamp(lb + +b.dataset.b, la, bars - 1); ref(); });
  $('ls').onclick = () => { snd.on(); go('play', { id: s.id, hands: o.hands, mode: 'real', listen: 1 }); };
  $('go').onclick = () => { snd.on(); go('play', { id: s.id, ...o }); }; ref();
}
/* ---------- 노래 치기 ---------- */
let cur = null;
function startSong(a) {
  const s = songById(a.id) || SONGS[0]; cur = { id: s.id, hands: a.hands, mode: a.mode, listen: a.listen, loop: a.loop }; // 다시·처음부터는 늘 첫 마디부터
  const from = !a.listen && !a.loop && a.from > 0 ? a.from | 0 : 0, st = from && a.st ? { ...a.st, offs: (a.st.offs || []).map(v => v / 1000) } : null;
  plStart(s, { hands: a.hands, mode: a.mode, tempo: O.tempo, listen: a.listen, loop: a.loop, from, st });
  if (!a.listen) { D.last = { id: s.id, hands: a.hands || 'R', mode: a.mode || 'wait', bar: from, st: from ? a.st : null }; D.at = 'song'; save(); }
  if (from) setTimeout(() => PL.on && toast(`${from + 1}마디부터 이어서 쳐요`, 2200), 300); else if (a.concert) setTimeout(() => PL.on && toast('연주회가 시작돼요. 끝까지 치면 박수를 받아요', 2800), 300);
  A.hand = m => { const n = PL.mine.find(q => q.m == m && !q.st && Math.abs(q.t - PL.pos) < 2) || PL.mine.find(q => q.m == m && q.st == 1 && Math.abs(q.t - PL.pos) < 1); return n ? n.h : null; };
  A.sub = { down: m => onPress(m), back: () => go('songs', s.lv), aim: nov => A.noteAim(nov), want: () => awaited(), snapR: () => PL.mode == 'wait' ? 30 : PL.mode == 'slow' ? 20 : 0 };
  LN.label = O.label; ib('hd', 'palm', handName(PL.hands)); A.V.man = 0; A.V.tcx = null; const f = PL.ns.filter(n => (n.my || PL.listen) && !n.st).slice(0, 16).map(n => keyX(n.m)); if (f.length) { aimView(f, 1); clampV(); } // 처음 칠 음부터 보이게(건반은 줄이지 않음)
  PL.onEnd = r => result(s, r);
  if (!a.listen && PL.mode == 'wait' && !D.plays) setTimeout(() => { if (PL.on && PL.mode == 'wait') toast('음표가 금빛 줄에 닿으면<br>반짝이는 건반을 눌러요', 3200); }, 600);
  if (!a.listen) D.plays = (D.plays || 0) + 1;
}
const songTop = () => { if (!PL.on) return; const s = PL.s, bars = PL.bars, bi = Math.max(0, bars.findIndex(b => b > PL.pos + 1e-6) - 1); top(s.t, `${PL.listen ? '듣기' : modeName(PL.mode) + ' · ' + handName(PL.hands)} · ${(bi < 0 ? bars.length : bi + 1)}/${bars.length}마디${PL.loop ? ' · 구간' : ''}`, clamp(PL.pos / PL.end)); };
/* 노래 중간 저장: 새 마디에 들어설 때마다 그 마디와 그때까지의 기록을 적어 둔다 */
function barSave() {
  if (!PL.on || PL.done || PL.listen || PL.loop || PL.paused || !D.last || D.last.id != PL.s.id) return; const bars = PL.bars; let bi = 0; for (let i = 0; i < bars.length; i++) if (bars[i] <= PL.pos + 1e-6) bi = i;
  if (bi <= (D.last.bar || 0)) return; const t = PL.st; D.last.bar = bi; D.last.st = { hit: t.hit, wrong: t.wrong, per: t.per, good: t.good, ok: t.ok, miss: t.miss, best: t.best, offs: t.offs.slice(-600).map(v => Math.round(v * 1000)) }; D.at = 'song'; save();
}
function result(s, r) {
  const st = PL.st, key = PL.mode + PL.hands; if (!PL.listen) { const b = D.best[s.id] ||= {}; if (!b[key] || r.stars > b[key].s) b[key] = { s: r.stars, a: Math.round(r.sc * 100) }; if (D.last && D.last.id == s.id) { D.last.bar = 0; D.last.st = null; } save(); }
  A.ev && A.ev('song', { s, r, hands: PL.hands, mode: PL.mode, listen: PL.listen });
  const nextMode = PL.mode == 'wait' ? 'slow' : PL.mode == 'slow' ? 'real' : null, ms = Math.round(Math.abs(r.avg) * 1000);
  const d = modal(PL.listen ? `<h2>${s.t}</h2><p>이제 직접 쳐 볼까요? 처음엔 '기다려 주기'가 쉬워요.</p><div class="bs"><button class="bt" id="r1">${ic('list')}노래 목록</button><button class="bt g" id="r2">${ic('play')}직접 치기</button></div>` :
    `<h2>끝까지 쳤어요!</h2><div class="stars">${[1, 2, 3].map(k => ic('star', k <= r.stars ? 'fill="currentColor"' : 'class="e" fill="currentColor"')).join('')}</div><div class="big">${Math.round(r.sc * 100)}점</div>
    <div class="kv"><div>맞힌 음<b>${st.hit} / ${st.total}</b></div><div>가장 길게 이어서<b>${st.best}번</b></div>${PL.mode == 'wait' ? `<div>다른 건반<b>${st.wrong}번</b></div><div>빠르기<b>기다려 주기</b></div>` : `<div>딱 맞음 · 좋아요<b>${st.per} · ${st.good}</b></div><div>박자<b>${r.n ? ms < 25 ? '딱 맞아요' : `평균 ${ms}ms ${r.avg < 0 ? '빨라요' : '늦어요'}` : '-'}</b></div>`}</div>
    <p style="font-size:14px;color:var(--sub);margin-top:10px">${r.stars == 3 ? (nextMode ? `다음엔 '${modeName(nextMode)}'로 해 봐요.` : '연주자처럼 쳤어요!') : '한 번 더 치면 손가락이 더 익숙해져요.'}</p>
    <div class="bs"><button class="bt" id="r1">${ic('list')}목록</button><button class="bt" id="r3">${ic('again')}다시</button>${nextMode ? `<button class="bt g" id="r2">${ic('play')}${modeName(nextMode)}</button>` : ''}</div>`);
  if (r.stars == 3) snd.fx.star(); else snd.fx.ok();
  $('r1').onclick = () => go('songs', s.lv); const r2 = $('r2'), r3 = $('r3');
  if (r2) r2.onclick = () => go('play', PL.listen ? { id: s.id, hands: cur.hands || 'R', mode: 'wait' } : { ...cur, mode: nextMode });
  if (r3) r3.onclick = () => go('play', cur);
}
function pauseMenu() {
  if (A.mode != 'play') return; plPause(1); const d = modal(`<h2>잠깐 쉬어요</h2><div class="bs" style="flex-direction:column"><button class="bt g" id="p1">${ic('play')}계속하기</button><button class="bt" id="p2">${ic('again')}처음부터</button><button class="bt" id="p4">${ic('gear')}설정</button><button class="bt" id="p3">${ic('list')}노래 목록</button></div>`);
  const res = () => { close(); plPause(0); }; d.querySelector('.x').onclick = res; $('p1').onclick = res; $('p2').onclick = () => go('play', cur); $('p3').onclick = () => go('songs', PL.s.lv); $('p4').onclick = () => settings(1);
}
/* ---------- 설정 ---------- */
function settings(fromPause) {
  if (A.mode == 'play' && !fromPause) plPause(1);
  const d = modal(`<h2>설정</h2>
  <div class="lab">노트가 떨어지는 빠르기</div><div class="rg"><span>느리게</span><input type="range" id="sf" min="1.2" max="6" step=".1"><span>빠르게</span></div><p style="font-size:13px;color:var(--sub);margin-top:0">노래 빠르기는 그대로, 음표가 내려오는 속도만 바뀌어요.</p>
  <div class="lab">노래 빠르기 <b id="tv"></b></div><div class="rg"><span>50%</span><input type="range" id="st" min=".5" max="1.2" step=".05"><span>120%</span></div>
  <div class="lab">음표 안 글자</div><div class="seg" id="sl"><button data-k="name">계이름</button><button data-k="finger">손가락 번호</button><button data-k="none">없음</button></div>
  <div class="lab">소리 크기</div><div class="rg"><span>${ic('mute', 'style="width:22px"')}</span><input type="range" id="sv" min="0" max="1" step=".05"><span>${ic('sound', 'style="width:22px"')}</span></div>
  <div class="lab">건반 이름</div><div class="seg" id="sn"><button data-k="1">도 레 미</button><button data-k="2">C4 D4</button><button data-k="3">둘 다</button><button data-k="0">없음</button></div><p style="font-size:13px;color:var(--sub);margin-top:0">C는 도, D는 레예요. 뒤 숫자가 클수록 높은 소리이고 가운데 도가 C4예요.</p><button class="tg" id="sst">악보 한 줄 보기(폰 세로·태블릿)<span class="sw"></span></button>${navigator.vibrate ? '<button class="tg" id="svb">누를 때 살짝 떨림(안드로이드)<span class="sw"></span></button>' : ''}<button class="tg" id="sa">말로 안내하기<span class="sw"></span></button><button class="tg" id="sfo">노래 따라 건반 자동으로 옮기기<span class="sw"></span></button>
  ${Q.has(0) ? `<div class="lab">피아노 색 <small style="color:var(--sub)">· 미션 선물</small></div><div class="seg" id="sc"><button data-k="0">검은색</button><button data-k="1">하얀색</button></div>` : ''}${Q.has(1) ? `<div class="lab">소리 <small style="color:var(--sub)">· 미션 선물</small></div><div class="seg" id="svc"><button data-k="pno">피아노</button><button data-k="cel">첼레스타</button></div>` : ''}
  <div class="bs"><button class="bt" id="smi">${ic('midi')}전자 건반 연결</button><button class="bt g" id="sok">${ic('ok')}다 됐어요</button></div>`);
  const sf = $('sf'), st = $('st'), sv = $('sv'); sf.value = 7.2 - O.fall; st.value = O.tempo; sv.value = O.vol;
  const ref = () => { d.querySelectorAll('#sc button').forEach(b => b.classList.toggle('on', +b.dataset.k == (O.white !== 0 ? 1 : 0))); d.querySelectorAll('#svc button').forEach(b => b.classList.toggle('on', b.dataset.k == (O.voice == 'cel' ? 'cel' : 'pno'))); $('tv').textContent = Math.round(O.tempo * 100) + '%'; d.querySelectorAll('#sl button').forEach(b => b.classList.toggle('on', b.dataset.k == O.label)); d.querySelectorAll('#sn button').forEach(b => b.classList.toggle('on', +b.dataset.k == (O.kn === 0 ? 0 : O.nm || 3))); d.querySelector('#sst .sw').classList.toggle('on', O.staff !== 0); d.querySelector('#sa .sw').classList.toggle('on', !!O.talk); d.querySelector('#sfo .sw').classList.toggle('on', !!O.follow); const vb = d.querySelector('#svb .sw'); if (vb) vb.classList.toggle('on', O.vib !== 0); };
  sf.oninput = () => { O.fall = +(7.2 - sf.value).toFixed(2); }; st.oninput = () => { O.tempo = +st.value; ref(); }; sv.oninput = () => { O.vol = +sv.value; snd.setVol(O.vol); };
  d.querySelectorAll('#sl button').forEach(b => b.onclick = () => { O.label = LN.label = b.dataset.k; ref(); });
  d.querySelectorAll('#sc button').forEach(b => b.onclick = () => { O.white = +b.dataset.k; gifts(); ref(); }); d.querySelectorAll('#svc button').forEach(b => b.onclick = () => { O.voice = b.dataset.k; gifts(); snd.hit(72, .6); setTimeout(() => snd.up(72), 400); ref(); });
  d.querySelectorAll('#sn button').forEach(b => b.onclick = () => { const k = +b.dataset.k; O.kn = k ? 1 : 0; if (k) O.nm = k; nameRef(); ref(); }); $('sst').onclick = () => { O.staff = O.staff === 0 ? 1 : 0; place(); ref(); }; $('sa').onclick = () => { O.talk = talk.on = O.talk ? 0 : 1; if (!O.talk) talk.stop(); ref(); }; $('sfo').onclick = () => { O.follow = A.V.follow = O.follow ? 0 : 1; A.V.man = 0; ref(); };
  if ($('svb')) $('svb').onclick = () => { O.vib = O.vib === 0 ? 1 : 0; if (O.vib) try { navigator.vibrate(9); } catch { } ref(); };
  $('smi').onclick = async () => { const n = await midi(); toast(n > 0 ? `전자 건반 ${n}개가 연결됐어요` : n == 0 ? '연결된 전자 건반이 없어요. 줄을 꽂고 다시 눌러요' : '이 브라우저는 전자 건반 연결을 못 해요'); };
  const done = () => { save(); close(); if (A.mode == 'play') { if (PL.on && O.tempo != PL.tempo) { PL.rate = PL.rate / PL.tempo * O.tempo; PL.tempo = O.tempo; } plPause(0); } };
  $('sok').onclick = done; d.querySelector('.x').onclick = done; ref();
}
/* ---------- 건반 보기 자동 따라가기 ---------- */
const ahead = () => { const look = Math.max(2, (hitY() - LN.top) / Math.max(1, LN.ppb)), xs = []; for (const n of PL.ns) { if (n.t > PL.pos + look) break; if (n.st || n.t + n.d < PL.pos - .1) continue; if (!PL.listen && !n.my) continue; xs.push(keyX(n.m)); } return xs; }; // 곧 칠 음(시간 차례)
function aimView(xs, now) { // 먼저 칠 음부터 차례로, 화면에 들어가는 데까지 보이게 한다. 넘친 쪽으로 필요한 만큼만 민다
  const Vv = A.V, n = Vv.base; let lo = xs[0], hi = xs[0]; for (const x of xs) { const a = Math.min(lo, x), b = Math.max(hi, x); if (b - a + 1.3 > n) break; lo = a; hi = b; }
  let c = Vv.tcx ?? Vv.cx; const mg = clamp((n - (hi - lo)) / 2, .5, 1.2), outL = lo - .5 < c - n / 2, outR = hi + .5 > c + n / 2;
  if (outL && outR) c = (lo + hi) / 2; else if (outL) c = lo - mg + n / 2; else if (outR) c = hi + mg - n / 2; Vv.tn = n; Vv.tcx = c; if (now) { Vv.n = n; Vv.cx = c; }
}
function follow(dt) { // 건반은 줄이지 않고 다음 음 쪽으로 부드럽게 옮긴다. 치는 순간(0.28초)과, 누르고 있는데 다음 음이 이미 보일 때는 움직이지 않는다
  const Vv = A.V, now = performance.now();
  if (A.kb && Vv.follow && now - Vv.man > 3500 && now - IN.last > 280) {
    let xs = null; if (PL.on && !PL.done && (A.mode == 'play' || A.mode == 'learn')) xs = ahead(); else if (A.sub && A.sub.want) { const w = A.sub.want(0); if (w && w.length) xs = w.map(keyX); }
    if (xs && xs.length && !(IN.touching() && xs[0] - .5 >= Vv.cx - Vv.n / 2 && xs[0] + .5 <= Vv.cx + Vv.n / 2)) aimView(xs);
  }
  if (Vv.tn != null) Vv.n = damp(Vv.n, Vv.tn, 3, dt); if (Vv.tcx != null) Vv.cx = damp(Vv.cx, Vv.tcx, 3.2, dt); clampV();
}
/* ---------- 길잡이: 다음에 누를 곳 하나를 손 그림과 화살표로 (익숙해지면 조용해짐) ---------- */
A.novice = () => LS.some(l => !D.learn[l.id]) || Object.keys(D.best).length < 3;
const mmPt = m => { const r = $('mmc').getBoundingClientRect(); return r.width > 8 && r.height > 4 ? { x: r.left + 2 + (keyX(m) + 26) / 52 * (r.width - 4), y: r.top + r.height / 2 } : null; }; // 건반 지도에서 그 건반 자리
A.keyAim = (m, lab, bare) => { if (keyOn(m)) return { ...keyPt(m), lab: bare ? '' : lab || nm(m), top: hitY() }; const q = mmPt(m); return q ? { ...q, lab: '눌러서 옮겨요' } : null; }; // 안 보이는 건반은 위 작은 지도에서 그 자리를 가리킴
let blkT = 0;
A.noteAim = nov => { // 노래 중: 기다려 주기는 멈춰 선 음, 다른 빠르기는 곧 닿을 음
  if (!PL.on || PL.done || PL.listen || PL.paused) return null; const now = performance.now();
  if (PL.mode == 'wait') { blkT = PL.blocked ? blkT || now : 0; if (!nov && !(blkT && now - blkT > 3000)) return null; const n = PL.gate != null && (PL.gate - PL.pos) / PL.rate < .45 && PL.mine.find(q => !q.st && Math.abs(q.t - PL.gate) < 1e-6); return n ? A.keyAim(n.m, '', 1) : null; } // 받아 주는 때(줄 0.45초 앞)부터 가리킴. 이름은 떨어지는 음표에 있으니 손 그림만
  if (!nov) return null; const n = PL.mine.find(q => !q.st && (q.t - PL.pos) / PL.rate > -.2); return n && (n.t - PL.pos) / PL.rate < .35 ? A.keyAim(n.m, '', 1) : null; // 손 그림이 뜨면 바로 누를 때
};
function aimFrame() {
  let a = null; const nov = A.novice(), cel = document.querySelector('.qx-c.on .ok'), ql = document.querySelector('.qx-l.on');
  if (cel) a = { el: cel, lab: '' }; // 미션 축하: 단추만 가리킴(단추 글이 곧 할 일)
  else if (ql) { const n = ql.querySelector('.r.n'); a = n && nov ? { el: n.querySelector('em') || n, lab: '' } : null; }
  else if (isOpen()) { const b = $('modal').querySelector('.bt.g'); if (b && (nov || A.mode == 'learn')) a = { el: b, lab: '눌러요' }; }
  else if (A.mode == 'menu') { const n = LS.filter(l => D.learn[l.id]).length, w = resumeAt(); a = w ? { el: A.mb[w.k], lab: '이어서' } : n < LS.length ? { el: A.mb.learn, lab: n ? '이어서' : '여기부터' } : !Object.keys(D.best).length ? { el: A.mb.songs, lab: '눌러요' } : null; }
  else if (A.mode == 'songs') { if (Object.keys(D.best).length < 3) { const b = [...$('list').querySelectorAll('.sc button[data-id]')].find(e => !D.best[e.dataset.id]); if (b) a = { el: b, lab: '이 노래부터' }; } }
  else if (A.sub && A.sub.aim) a = A.sub.aim(nov);
  aim(a);
}
/* ---------- 카메라 ---------- */
const camT = { p: V(120, 70, 140), l: V(0, -6, -38) }, camP = camT.p.clone(), camL = camT.l.clone(); let camK = 2;
A.cam = (p, l, k = 2.2) => { camT.p.copy(p); camT.l.copy(l); camK = k; };
function camFrame(dt, t) {
  if (A.mode == 'menu' || A.mode == 'songs') { const asp = W / H, R = clamp(52 / (Math.tan(16 * PI / 180) * asp), 160, 400), a = .62 + .32 * Math.sin(t * .045); camT.p.set(Math.sin(a) * R, 42 + R * .2, Math.cos(a) * R - 38); camT.l.set(0, -8, -38); camK = 1.2; }
  else if (A.mode != 'inside') { camT.p.set(5, 27, 44); camT.l.set(-2, 7, -34); camK = 2; }
  camP.x = damp(camP.x, camT.p.x, camK, dt); camP.y = damp(camP.y, camT.p.y, camK, dt); camP.z = damp(camP.z, camT.p.z, camK, dt); camL.x = damp(camL.x, camT.l.x, camK, dt); camL.y = damp(camL.y, camT.l.y, camK, dt); camL.z = damp(camL.z, camT.l.z, camK, dt);
  cam.position.copy(camP); cam.lookAt(camL);
}
/* 첫 화면에서 건반이 혼자 '작은 별'을 친다(소리 없이) */
const DEMO = songNotes(SONGS[0]); let demoT = 0;
function demo(dt) { if (A.mode != 'menu' && A.mode != 'songs') return; demoT += dt * 1.6; const len = 50, b = demoT % len; for (const n of DEMO) { const on = b >= n.t && b < n.t + n.d * .85; const k = KEY[n.m]; if (on && !k.down) press3(n.m, n.h); else if (!on && k.down && !A.held.has(n.m) && DEMO.every(q => q.m != n.m || !(b >= q.t && b < q.t + q.d * .85))) release3(n.m); } }
/* ---------- 그리기: 첫 화면·목록은 3D 무대 전체, 피아노 속은 위 3D + 아래 건반, 나머지는 평면(음표 칸·건반)만 ---------- */
ren.shadowMap.autoUpdate = false; ren.autoClear = false; let blank = 0;
function render() {
  const d3 = !A.kb || A.mode == 'inside'; if (!d3) { if (!blank) { ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.clear(); blank = 1; } return; } blank = 0;
  ren.shadowMap.needsUpdate = true; ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.clear();
  if (!A.kb) { if (cam.aspect != W / H || cam.view) { cam.aspect = W / H; } const land3 = W > H; cam.setViewOffset(W, H, land3 ? -W * .2 : 0, land3 ? 0 : H * .2, W, H); cam.updateProjectionMatrix(); ren.render(S, cam); return; }
  const hk = A.Hk; ren.setScissorTest(true); ren.setViewport(0, hk, W, H - hk); ren.setScissor(0, hk, W, H - hk); cam.clearViewOffset(); cam.aspect = W / (H - hk); cam.updateProjectionMatrix(); ren.render(S, cam); ren.setScissorTest(false);
}
const WHK = []; for (let m = 21; m <= 108; m++) if (!isB(m)) WHK.push(m);
const freeSub = () => { const a = WHK[clamp(Math.ceil(A.V.cx - A.V.n / 2 + 26 - .35), 0, 51)], b = WHK[clamp(Math.floor(A.V.cx + A.V.n / 2 + 26 - .65), 0, 51)]; topSub(`${nm(a)} ${oct(a)} ~ ${nm(b)} ${oct(b)}`); }; // 자유 연주: 지금 보이는 음 넓이
let last = performance.now(), tt = 0, fr = 0, slow = 0;
function loop() {
  requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt; fr++;
  if (PL.on) { try { plFrame(dt); } catch (e) { if (!loop.e) console.error(loop.e = e); } LN.ppb = Math.max(hitY() - LN.top, 260) / (O.fall * PL.rate); /* 칸이 낮은 폰 가로에서도 1박이 너무 짧아지지 않게 */ LN.fall = O.fall; if (A.mode == 'play') { songTop(); barSave(); } LN.combo = !PL.listen ? PL.st.combo : 0; }
  const d3 = !A.kb || A.mode == 'inside'; if (d3) giftTick(dt, snd.getVoice() == 'cel');
  try { A.sub && A.sub.frame && A.sub.frame(dt, tt); aimFrame(); } catch (e) { if (!loop.e) console.error(loop.e = e); } demo(dt); follow(dt); if (d3) { camFrame(dt, tt); stageTick(dt, tt); } // 오류가 나도 화면은 계속 그린다(오류는 한 번만 알림)
  if (A.kb) { layout(W, H, A.V.n, A.V.cx, A.Hk); if (A.mode == 'free') freeSub(); cnRef(); } drawLane(dt, tt); { const L = IN.lat; if (L.pend) { const d = performance.now() - L.pend; L.pend = 0; if (d >= 0 && d < 1000) { L.vn = (L.vn || 0) + 1; L.vsum = (L.vsum || 0) + d; L.vmax = Math.max(L.vmax || 0, d); } } } /* 손이 닿은 때부터 눌린 건반을 그린 때까지(ms) */ if (A.kb && $('mapg').style.display != 'none') mini($('mmc')); drawStaff(); render();
  if (dt > .04) slow++;
}
/* ---------- 시험용 손잡이 ---------- */
window.__g = {
  A, PL, KV, KS, LN, SC, SONGS, V, Q, gifts, giftState, go, setup: id => setup(songById(id)), solf: { parse: solfParse, gen: solfGen }, down, up, pedal, keyPt, hitY, snd,
  pick, choose, keyRect, IN, awaited, keyOn, kv: () => ({ s: KV.s, n: KV.n, cx: KV.cx, Hk: KV.Hk, hit: hitY(), W, H, bw: KV.bw, bl: KV.bl, top: LN.top }),
  keyX, mm: m => mmPt(m) || { x: -1, y: -1 }, toScreen: v => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; },
  due: ms => plDue(ms).map(n => ({ ...n, ...keyPt(n.m) })),
  meter: () => ({ m: PL.meter, st: PL.st, fin: PL.fin, lat: snd.lat(), src: snd.src() }),
  count: () => ({ scene: countObj(S), fx: LN.fx.length, words: LN.words.length, rise: LN.rise.length, voices: snd.active(), vis: PL.vis.length, slow, fr, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 }),
  info: () => ({ calls: ren.info.render.calls, tri: ren.info.render.triangles }), envId: () => S.environment && S.environment.uuid, lose: () => { const x = ren.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 400); }, lost: () => ren.getContext().isContextLost(),
  lay: () => ({ l: lay(), bar: BH[lay()], top: LN.top, kbTop: KV.top, Hk: KV.Hk, s: KV.s, bw: KV.bw, bl: KV.bl, n: KV.n, strip: SC.on ? [SC.y, SC.h] : null }),
  state: () => ({ mode: A.mode, on: PL.on, done: PL.done, pos: PL.pos, gate: PL.gate, blocked: PL.blocked, view: { cx: A.V.cx, n: A.V.n }, hit: hitY(), Hk: KV.Hk, sub: A.sub && A.sub.state ? A.sub.state() : null })
};
const countObj = o => { let n = 0; o.traverse(() => n++); return n; };
addEventListener('pointerdown', () => snd.on(), { capture: true, passive: true }); addEventListener('keydown', () => snd.on(), { capture: true });
snd.setVol(O.vol); A.V.follow = O.follow; A.V.base = baseN(); A.V.n = A.V.base; clampV();
KO.gh = LN.mine = m => (A.hand && A.hand(m)) || (m < 60 ? 'L' : 'R'); // 반짝일 건반의 손 색
famInit(); migrate(); wire(go); gifts(); go('menu'); Q.strip($('msn')); autosave(() => { barSave(); save(); }); requestAnimationFrame(loop); window.__ok = 1;
