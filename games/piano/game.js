// 피아노: 첫 화면(무대 위 그랜드 피아노), 노래 치기, 처음 배우기·귀와 악보·마음대로·피아노 속은 각 파일. 저장 열쇠 pianoHouse, ?t=1 은 저장 없는 시험
import { $, T, V, S, ren, cam, kcam, onsize, clamp, damp, mix, W, H, PI, keyX, nm } from './base.js';
import * as snd from './snd.js';
import { tick as stageTick, layout, KV, hitY, keyPt, sx, P, lid, setNames, press, release, releaseAll, KEY, guide, desk, inL } from './stage.js';
import { SONGS, LV, beatLen, notes as songNotes } from './songs.js';
import { LN, draw as drawLane, fit as fitLane } from './lane.js';
import { PL, start as plStart, stop as plStop, frame as plFrame, onPress, pause as plPause, due as plDue, barsOf } from './play.js';
import { IN, midi } from './input.js';
import { A, TEST, save, down, up, allUp, pedal, baseN, clampV, nMin, nMax, keyOn } from './app.js';
import { ic, h, toast, modal, close, isOpen, talk, point, aim } from './ui.js';
import { LEARN, LS } from './learn.js';
import { QUIZ } from './quiz.js';
import { FREE, INSIDE } from './free.js';
import { Q, gifts, wire } from './mission.js';
import { tick as giftTick, state as giftState } from './gift.js';
import { autosave } from '../_common/quest.js';
const D = A.D, O = D.opt;
/* ---------- 손 입력 연결 ---------- */
IN.down = (m, v, f) => down(m, v, f); IN.up = (m, f) => up(m, f); IN.pedal = d => pedal(d);
IN.view = (k, a, b) => { const Vv = A.V; Vv.man = performance.now(); if (k == 'pan') { Vv.cx += a; Vv.tcx = null; Vv.tn = null; } else if (k == 'zoom') { Vv.n = clamp(a, nMin(), nMax()); Vv.base = Vv.n; Vv.cx = b; Vv.tcx = Vv.tn = null; } else if (k == 'to') { Vv.cx = a; Vv.tcx = null; } else if (k == 'oct') { Vv.tcx = keyX(a + 6); } clampV(); };
/* ---------- 화면 자리 ---------- */
let land = 0;
const place = () => {
  land = W > H && H < 520; A.Hk = Math.round(H * (A.mode == 'inside' ? (land ? .3 : .27) : land ? .46 : W < 700 ? .34 : .31));
  const tb = $('top').getBoundingClientRect(), mm = A.mode == 'play' || A.mode == 'free' || A.mode == 'learn' || A.mode == 'quiz';
  if (land) { const a = $('ttl').getBoundingClientRect().right, b = $('fo').style.display == 'none' ? ($('pz').style.display == 'none' ? $('set') : $('pz')).getBoundingClientRect().left : $('fo').getBoundingClientRect().left; LN.mmL = a + 66; LN.mmR = W - b + 66; LN.mmTop = tb.top + 9; LN.mmH = mm ? 22 : 0; LN.top = tb.bottom + 4; }
  else { LN.mmL = LN.mmR = 66; LN.mmTop = tb.bottom + 11; LN.mmH = mm ? 26 : 0; LN.top = mm ? LN.mmTop + LN.mmH + 8 : tb.bottom + 6; }
  for (const [id, x] of [['zo', LN.mmL - 62], ['zi', W - LN.mmR + 18]]) { const e = $(id); e.style.display = mm ? '' : 'none'; e.style.left = x + 'px'; e.style.right = 'auto'; e.style.top = (LN.mmTop + LN.mmH / 2 - 22) + 'px'; } // 작은 지도 끝을 눌러도 확대 단추가 눌리지 않게 띄움
  $('card').style.top = (LN.top + 6) + 'px'; $('tools').style.top = (LN.top + 6) + 'px'; const tl = $('tools'); $('chord').style.top = (tl.classList.contains('on') ? tl.getBoundingClientRect().bottom + 8 : LN.top + (land ? 52 : 58)) + 'px'; $('toast').style.top = (LN.top + 10) + 'px'; // 화음 칸: 도구 단추가 두 줄이 되어도 가리지 않게
};
onsize.push(() => { fitLane(); A.V.base = baseN(); A.V.n = A.V.tn = A.V.base; clampV(); place(); }); fitLane();
/* ---------- 위 막대 ---------- */
$('home').innerHTML = ic('back'); $('exit').innerHTML = ic('out'); $('pz').innerHTML = ic('pause'); $('set').innerHTML = ic('gear'); $('fo').innerHTML = ic('follow'); $('zo').innerHTML = ic('minus'); $('zi').innerHTML = ic('plus');
$('finger').innerHTML = `<svg viewBox="0 0 24 24"><path d="M8.5 13V4.6a1.6 1.6 0 0 1 3.2 0V10l5.2 1.1c1.5.3 2.3 1.3 2.1 2.8l-.7 4.2c-.4 2.3-1.7 3.6-4.2 3.6h-2.4c-1.7 0-2.9-.7-3.9-2.1l-3.2-4.7c-.9-1.4.8-2.9 2.1-1.9z" fill="#fff" stroke="#1b1430" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const exitGame = () => { try { if (parent !== window && parent.cG) { parent.cG(); return; } } catch { } location.href = '../../index.html'; };
$('exit').onclick = exitGame; $('home').onclick = () => { snd.on(); if (Q.isOpen) { Q.shut(); return; } A.sub && A.sub.back ? A.sub.back() : go('menu'); };
$('set').onclick = () => settings(); $('pz').onclick = () => pauseMenu(); $('ttl').onclick = () => A.mode == 'play' ? pauseMenu() : A.sub && A.sub.info && A.sub.info();
$('fo').onclick = () => { A.V.follow = O.follow = O.follow ? 0 : 1; A.V.man = 0; $('fo').classList.toggle('on', !!O.follow); save(); toast(O.follow ? '노래에 맞춰 건반이 저절로 움직여요' : '건반을 손으로 밀어 옮겨요'); };
const zoom = f => { const Vv = A.V; Vv.base = clamp(Vv.base * f, nMin(), nMax()); Vv.tn = Vv.base; Vv.man = O.follow ? 0 : performance.now(); };
$('zo').onclick = () => zoom(1.3); $('zi').onclick = () => zoom(1 / 1.3);
export const top = (t, s = '', pg = -1) => { $('ttl').querySelector('b').textContent = t; $('ttl').querySelector('small').textContent = s; $('ttl').querySelector('i').style.width = pg < 0 ? 0 : (pg * 100).toFixed(1) + '%'; };
/* ---------- 놀이 바꾸기 ---------- */
const MODES = { play: null, learn: LEARN, quiz: QUIZ, free: FREE, inside: INSIDE };
export function go(mode, arg) {
  close(); talk.stop(); point(); allUp(); pedal(0); releaseAll(); if (PL.on) plStop(); if (A.sub && A.sub.exit) A.sub.exit(); A.sub = null; A.hand = null;
  $('card').classList.remove('on'); $('tools').classList.remove('on'); $('chord').classList.remove('on'); $('list').classList.remove('on'); LN.mode = 'none'; LN.notes = [];
  A.mode = mode; const menu = mode == 'menu' || mode == 'songs' || mode == 'more'; $('menu').classList.toggle('off', mode != 'menu'); $('hud').classList.toggle('off', menu);
  A.kb = !menu; A.persp = !menu; LN.mode = menu || mode == 'inside' ? 'off' : 'none'; IN.keys = !menu; A.listOn(0);
  for (const id of ['fo', 'pz']) $(id).style.display = mode == 'play' ? '' : 'none'; $('fo').classList.toggle('on', !!O.follow);
  desk.visible = mode != 'inside'; inL.intensity = mode == 'inside' ? 1.3 : 0;
  setNames(mode == 'learn' || mode == 'quiz' || O.names ? 1 : 0); place();
  if (mode == 'menu') { buildMenu(); D.last = D.last || null; }
  else if (mode == 'songs') songList(arg);
  else if (mode == 'more') moreList();
  else if (mode == 'play') startSong(arg);
  else { A.sub = MODES[mode]; A.sub.enter(arg); }
  place();
}
A.go = go; A.top = top; A.place = place;
/* ---------- 첫 화면 ---------- */
const MORE = [['quiz', 'staff', '귀·악보 놀이', '악보 읽기와 듣고 맞히기'], ['free', 'keys', '마음대로 치기', '녹음하고 화음 이름 보기'], ['inside', 'look', '피아노 속 들여다보기', '해머·줄·댐퍼가 움직여요']];
const lastSong = () => D.last && D.last.id && SONGS.find(s => s.id == D.last.id);
/* 하다 만 자리: 노래는 마디, 배우기는 걸음, 놀이는 문제, 피아노 속은 장 */
const songAt = () => { const ls = lastSong(); return ls && D.last.bar > 0 ? { k: 'songs', what: `${ls.t} ${D.last.bar + 1}마디부터`, t: '노래', go: () => go('play', { id: ls.id, hands: D.last.hands, mode: D.last.mode, from: D.last.bar, st: D.last.st }), list: () => go('songs', ls.lv) } : null; };
const learnAt = () => { const z = D.lstep, l = z && LS[z.i]; return l && !D.learn[l.id] ? { k: 'learn', what: `${l.t} ${Math.min(z.si, l.st.length - 1) + 1}/${l.st.length}걸음부터`, t: '배우기', go: () => go('learn', z), list: () => go('learn') } : null; };
const moreAt = () => { const z = D.qz; if (z && QUIZ.title(z.id) && (D.at == 'quiz' || !(D.ci > 0))) return { k: 'more', what: `${QUIZ.title(z.id)} ${z.qi + 1}/10문제부터`, t: '놀이', go: () => go('quiz', z.id), list: () => go('more') }; return D.ci > 0 ? { k: 'more', what: `피아노 속 ${D.ci + 1}장부터`, t: '구경', go: () => go('inside'), list: () => go('more') } : null; };
const resumeAt = () => { const A3 = { song: songAt(), learn: learnAt(), quiz: moreAt(), inside: moreAt() }; return A3[D.at] || null; };
A.resumeAt = resumeAt;
function goOn(w) { // 이어서 할까요? 다른 것 고르기 / 이어서 하기
  const d = modal(`<h2>이어서 할까요?</h2><p>${w.what} 하면 돼요.</p><div class="bs"><button class="bt" id="o1">${ic('list')}다른 ${w.t}</button><button class="bt g" id="o2">${ic('play')}이어서 하기</button></div>`);
  $('o1').onclick = () => { close(); w.list(); }; $('o2').onclick = () => { close(); w.go(); };
}
function buildMenu() { // 첫 화면은 고를 것 셋: 배우기 · 노래 · 더 해 보기
  const m = $('menu').querySelector('.m'); m.innerHTML = ''; const n = LS.filter(l => D.learn[l.id]).length, all = n == LS.length, half = n && !all, ls = lastSong(), W3 = { learn: learnAt(), songs: songAt(), more: moreAt() }, now = resumeAt();
  const it = [['learn', 'hand', half || W3.learn ? '이어서 배우기' : all ? '다시 배우기' : '처음 배우기', half ? `${LS.length}과 가운데 ${n}과를 배웠어요` : '손가락 번호·도 찾기·박자'], ['songs', 'note', '노래 치기', ls ? `이어 하기 · ${ls.t}` : '전래 동요부터 클래식까지 20곡'], ['more', 'more', '더 해 보기', '귀·악보 놀이 · 마음대로 치기 · 피아노 속']];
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
  L.innerHTML = `<div class="hd"><button class="ib p" id="lb">${ic('back')}</button><h2>노래 치기</h2></div><div class="tabs">${LV.slice(1).map((t, i) => `<button data-l="${i + 1}" class="${lvTab == i + 1 ? 'on' : ''}"><b>${i + 1}</b>${t}</button>`).join('')}</div><div class="sc"><p class="why">노래 한 곡을 끝까지 치면 손가락이 저절로 길을 기억해요.</p></div>`;
  $('lb').onclick = () => go('menu'); L.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { A.sY = null; songList(+b.dataset.l); });
  const sc = L.querySelector('.sc'); SONGS.filter(s => s.lv == lvTab).forEach((s, i) => { const b = D.best[s.id] || {}, st = Math.max(0, ...Object.values(b).map(v => v.s || 0)); const e = h('button', 'it' + (st ? ' done' : ''), `<span class="n">${SONGS.indexOf(s) + 1}</span><span><b>${s.t}</b><small>${s.by} · ${s.why}</small></span><span class="st">${[1, 2, 3].map(k => ic('star', k <= st ? 'fill="currentColor"' : 'class="e" fill="currentColor"')).join('')}</span>`, () => { A.sY = { lv: lvTab, id: s.id, off: e.getBoundingClientRect().top - sc.getBoundingClientRect().top }; setup(s); }); e.dataset.id = s.id; sc.append(e); });
  const ls = lastSong(); if (ls) { const w = songAt(); const c = h('button', 'it g', `<span class="n">${ic('play')}</span><span><b>이어 하기 · ${ls.t}</b><small>${w ? (D.last.bar + 1) + '마디부터 · ' : ''}${modeName(D.last.mode)} · ${handName(D.last.hands)}</small></span><span></span>`, () => { snd.on(); if (w) w.go(); else go('play', { id: ls.id, hands: D.last.hands, mode: D.last.mode }); }); c.id = 'cont'; sc.insertBefore(c, sc.querySelector('.it')); }
  const Y = A.sY, an = Y && Y.lv == lvTab && Y.id && sc.querySelector(`button[data-id="${Y.id}"]`); if (an) sc.scrollTop += an.getBoundingClientRect().top - sc.getBoundingClientRect().top - Y.off; // 노래 하다 나오면 고른 노래가 화면 같은 자리에 그대로
}
/* 노래 고른 뒤: 손·빠르기·구간 */
function setup(s, pre = {}) {
  const land2 = innerWidth > innerHeight, o = { hands: pre.hands || (D.last && D.last.id == s.id && D.last.hands) || (s.lv == 1 ? 'R' : land2 ? 'B' : 'R'), mode: pre.mode || 'wait', loop: null };
  const bars = barsOf(s, Math.max(...songNotes(s).map(n => n.t + n.d))).length;
  const d = modal(`<h2>${s.t}</h2><p style="color:var(--sub);font-size:14px">${s.by} · ${s.why}</p>
  <div class="cols"><div><div class="lab">어느 손으로 칠까요?</div><div class="seg" id="sh">${['R', 'L', 'B'].map(k => `<button data-k="${k}">${handName(k)}</button>`).join('')}</div></div>
  <div><div class="lab">어떻게 칠까요?</div><div class="seg" id="sm"><button data-k="wait">기다려 주기</button><button data-k="slow">천천히</button><button data-k="real">제 빠르기</button></div><p class="mh" id="mh"></p></div></div>
  <button class="tg" id="lp">구간만 되풀이하기<span class="sw"></span></button><div class="rg lp" id="lr" style="display:none"><span class="pr"><button class="bt sm" data-a="-1" aria-label="앞으로">${ic('minus')}</button><span id="la"></span><button class="bt sm" data-a="1" aria-label="뒤로">${ic('plus')}</button></span><span class="pr"><button class="bt sm" data-b="-1" aria-label="앞으로">${ic('minus')}</button><span id="lbr"></span><button class="bt sm" data-b="1" aria-label="뒤로">${ic('plus')}</button></span></div>
  <div class="bs st"><button class="bt" id="ls">${ic('ear')}먼저 듣기</button><button class="bt g" id="go">${ic('play')}시작</button></div>`);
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
  const s = SONGS.find(q => q.id == a.id) || SONGS[0]; cur = { id: s.id, hands: a.hands, mode: a.mode, listen: a.listen, loop: a.loop }; // 다시·처음부터는 늘 첫 마디부터
  const from = !a.listen && !a.loop && a.from > 0 ? a.from | 0 : 0, st = from && a.st ? { ...a.st, offs: (a.st.offs || []).map(v => v / 1000) } : null;
  plStart(s, { hands: a.hands, mode: a.mode, tempo: O.tempo, listen: a.listen, loop: a.loop, from, st });
  if (!a.listen) { D.last = { id: s.id, hands: a.hands || 'R', mode: a.mode || 'wait', bar: from, st: from ? a.st : null }; D.at = 'song'; save(); }
  if (from) setTimeout(() => PL.on && toast(`${from + 1}마디부터 이어서 쳐요`, 2200), 300); else if (a.concert) setTimeout(() => PL.on && toast('연주회가 시작돼요. 끝까지 치면 박수를 받아요', 2800), 300);
  A.hand = m => { const n = PL.mine.find(q => q.m == m && !q.st && Math.abs(q.t - PL.pos) < 2) || PL.mine.find(q => q.m == m && q.st == 1 && Math.abs(q.t - PL.pos) < 1); return n ? n.h : null; };
  A.sub = { down: m => onPress(m), back: () => go('songs', s.lv), aim: nov => A.noteAim(nov) };
  LN.label = O.label; A.V.man = 0; const f = PL.ns.slice(0, 12); if (f.length) { const ms = f.map(n => n.m); const lo = Math.min(...ms), hi = Math.max(...ms); A.V.cx = A.V.tcx = (keyX(lo) + keyX(hi)) / 2; A.V.n = A.V.tn = clamp(Math.max(A.V.base, keyX(hi) - keyX(lo) + 1.4), nMin(), nMax()); clampV(); }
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
  <button class="tg" id="sn">건반에 계이름 쓰기<span class="sw"></span></button><button class="tg" id="sa">말로 안내하기<span class="sw"></span></button><button class="tg" id="sfo">노래 따라 건반 자동으로 옮기기<span class="sw"></span></button>
  ${Q.has(0) ? `<div class="lab">피아노 색 <small style="color:var(--sub)">· 미션 선물</small></div><div class="seg" id="sc"><button data-k="0">검은색</button><button data-k="1">하얀색</button></div>` : ''}${Q.has(1) ? `<div class="lab">소리 <small style="color:var(--sub)">· 미션 선물</small></div><div class="seg" id="svc"><button data-k="pno">피아노</button><button data-k="cel">첼레스타</button></div>` : ''}
  <div class="bs"><button class="bt" id="smi">${ic('midi')}전자 건반 연결</button><button class="bt g" id="sok">${ic('ok')}다 됐어요</button></div>`);
  const sf = $('sf'), st = $('st'), sv = $('sv'); sf.value = 7.2 - O.fall; st.value = O.tempo; sv.value = O.vol;
  const ref = () => { d.querySelectorAll('#sc button').forEach(b => b.classList.toggle('on', +b.dataset.k == (O.white !== 0 ? 1 : 0))); d.querySelectorAll('#svc button').forEach(b => b.classList.toggle('on', b.dataset.k == (O.voice == 'cel' ? 'cel' : 'pno'))); $('tv').textContent = Math.round(O.tempo * 100) + '%'; d.querySelectorAll('#sl button').forEach(b => b.classList.toggle('on', b.dataset.k == O.label)); d.querySelector('#sn .sw').classList.toggle('on', !!O.names); d.querySelector('#sa .sw').classList.toggle('on', !!O.talk); d.querySelector('#sfo .sw').classList.toggle('on', !!O.follow); };
  sf.oninput = () => { O.fall = +(7.2 - sf.value).toFixed(2); }; st.oninput = () => { O.tempo = +st.value; ref(); }; sv.oninput = () => { O.vol = +sv.value; snd.setVol(O.vol); };
  d.querySelectorAll('#sl button').forEach(b => b.onclick = () => { O.label = LN.label = b.dataset.k; ref(); });
  d.querySelectorAll('#sc button').forEach(b => b.onclick = () => { O.white = +b.dataset.k; gifts(); ref(); }); d.querySelectorAll('#svc button').forEach(b => b.onclick = () => { O.voice = b.dataset.k; gifts(); snd.hit(72, .6); setTimeout(() => snd.up(72), 400); ref(); });
  $('sn').onclick = () => { O.names = O.names ? 0 : 1; setNames(O.names || A.mode == 'learn' || A.mode == 'quiz'); ref(); }; $('sa').onclick = () => { O.talk = talk.on = O.talk ? 0 : 1; if (!O.talk) talk.stop(); ref(); }; $('sfo').onclick = () => { O.follow = A.V.follow = O.follow ? 0 : 1; A.V.man = 0; $('fo').classList.toggle('on', !!O.follow); ref(); };
  $('smi').onclick = async () => { const n = await midi(); toast(n > 0 ? `전자 건반 ${n}개가 연결됐어요` : n == 0 ? '연결된 전자 건반이 없어요. 줄을 꽂고 다시 눌러요' : '이 브라우저는 전자 건반 연결을 못 해요'); };
  const done = () => { save(); close(); if (A.mode == 'play') { if (PL.on && O.tempo != PL.tempo) { PL.rate = PL.rate / PL.tempo * O.tempo; PL.tempo = O.tempo; } plPause(0); } };
  $('sok').onclick = done; d.querySelector('.x').onclick = done; ref();
}
/* ---------- 건반 보기 자동 따라가기 ---------- */
function follow(dt) {
  const Vv = A.V, now = performance.now();
  if (A.mode == 'play' && PL.on && Vv.follow && now - Vv.man > 3500) {
    const look = Math.max(2, (hitY() - LN.top) / Math.max(1, LN.ppb)); let lo = 99, hi = -99;
    for (const n of PL.ns) { if (n.t > PL.pos + look) break; if (n.t + n.d < PL.pos - .1 || n.st == 1 && n.t < PL.pos) continue; if (!PL.listen && !n.my) continue; const x = keyX(n.m); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    if (lo <= hi) { const need = hi - lo + 1.6, tn = clamp(Math.max(Vv.base, need), nMin(), nMax()); let c = Vv.tcx ?? Vv.cx; const outL = lo - .5 < c - tn / 2, outR = hi + .5 > c + tn / 2; if (outL && outR || need > tn - 2.4) c = (lo + hi) / 2; else if (outL) c = lo - 1.2 + tn / 2; else if (outR) c = hi + 1.2 - tn / 2; Vv.tn = tn; Vv.tcx = c; } // 넘친 쪽으로 필요한 만큼만 밀어 손가락 밑 건반이 덜 움직이게
  }
  if (Vv.tn != null) Vv.n = damp(Vv.n, Vv.tn, 3, dt); if (Vv.tcx != null) Vv.cx = damp(Vv.cx, Vv.tcx, 3.2, dt); clampV();
}
/* ---------- 길잡이: 다음에 누를 곳 하나를 손 그림과 화살표로 (익숙해지면 조용해짐) ---------- */
A.novice = () => LS.some(l => !D.learn[l.id]) || Object.keys(D.best).length < 3;
A.keyAim = (m, lab) => keyOn(m) ? { ...keyPt(m), lab: lab || nm(m) } : LN.mmH > 4 ? { x: LN.mmL + (keyX(m) + 26) / 52 * (W - LN.mmL - LN.mmR), y: LN.mmTop + LN.mmH / 2, lab: '눌러서 옮겨요' } : null; // 안 보이는 건반은 위 작은 지도에서 그 자리를 가리킴
let blkT = 0;
A.noteAim = nov => { // 노래 중: 기다려 주기는 멈춰 선 음, 다른 빠르기는 곧 닿을 음
  if (!PL.on || PL.done || PL.listen || PL.paused) return null; const now = performance.now();
  if (PL.mode == 'wait') { blkT = PL.blocked ? blkT || now : 0; if (!nov && !(blkT && now - blkT > 3000)) return null; const n = PL.gate != null && (PL.gate - PL.pos) / PL.rate < .45 && PL.mine.find(q => !q.st && Math.abs(q.t - PL.gate) < 1e-6); return n ? A.keyAim(n.m) : null; } // 받아 주는 때(줄 0.45초 앞)부터 가리킴
  if (!nov) return null; const n = PL.mine.find(q => !q.st && (q.t - PL.pos) / PL.rate > -.2); return n && (n.t - PL.pos) / PL.rate < .35 ? A.keyAim(n.m) : null; // 손 그림이 뜨면 바로 누를 때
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
function demo(dt) { if (A.mode != 'menu' && A.mode != 'songs') return; demoT += dt * 1.6; const len = 50, b = demoT % len; for (const n of DEMO) { const on = b >= n.t && b < n.t + n.d * .85; const k = KEY[n.m]; if (on && !k.down) press(n.m, n.h); else if (!on && k.down && !A.held.has(n.m) && DEMO.every(q => q.m != n.m || !(b >= q.t && b < q.t + q.d * .85))) release(n.m); } }
/* ---------- 그리기 ---------- */
ren.shadowMap.autoUpdate = false; ren.autoClear = false;
function render() {
  ren.shadowMap.needsUpdate = true; ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.clear();
  if (!A.kb) { if (cam.aspect != W / H || cam.view) { cam.aspect = W / H; } const land3 = W > H; cam.setViewOffset(W, H, land3 ? -W * .2 : 0, land3 ? 0 : H * .2, W, H); cam.updateProjectionMatrix(); ren.render(S, cam); return; }
  layout(W, H, A.V.n, A.V.cx, A.Hk); const hk = KV.Hk;
  if (A.persp) { ren.setScissorTest(true); ren.setViewport(0, hk, W, H - hk); ren.setScissor(0, hk, W, H - hk); cam.clearViewOffset(); cam.aspect = W / (H - hk); cam.updateProjectionMatrix(); ren.render(S, cam); }
  ren.setScissorTest(true); ren.setViewport(0, 0, W, hk); ren.setScissor(0, 0, W, hk); ren.clearDepth(); ren.render(S, kcam); ren.setScissorTest(false);
}
let last = performance.now(), tt = 0, fr = 0, slow = 0;
function loop() {
  requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt; fr++;
  if (PL.on) { try { plFrame(dt); } catch (e) { if (!loop.e) console.error(loop.e = e); } LN.ppb = (hitY() - LN.top) / (O.fall * PL.rate); LN.fall = O.fall; if (A.mode == 'play') { songTop(); barSave(); } LN.combo = PL.mode != 'wait' && !PL.listen ? PL.st.combo : 0; }
  giftTick(dt, snd.getVoice() == 'cel');
  try { A.sub && A.sub.frame && A.sub.frame(dt, tt); aimFrame(); } catch (e) { if (!loop.e) console.error(loop.e = e); } demo(dt); follow(dt); camFrame(dt, tt); stageTick(dt, tt); // 오류가 나도 화면은 계속 그린다(오류는 한 번만 알림)
  if (A.kb) layout(W, H, A.V.n, A.V.cx, A.Hk); drawLane(dt, tt); render();
  if (dt > .04) slow++;
}
/* ---------- 시험용 손잡이 ---------- */
window.__g = {
  A, PL, KV, LN, SONGS, V, Q, gifts, giftState, go, setup: id => setup(SONGS.find(s => s.id == id)), down, up, pedal, keyPt, hitY, snd,
  keyX, mm: m => ({ x: LN.mmL + (keyX(m) + 26) / 52 * (W - LN.mmL - LN.mmR), y: LN.mmTop + LN.mmH / 2 }), toScreen: v => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; },
  due: ms => plDue(ms).map(n => ({ ...n, ...keyPt(n.m) })),
  meter: () => ({ m: PL.meter, st: PL.st, fin: PL.fin, lat: snd.lat(), src: snd.src() }),
  count: () => ({ scene: countObj(S), fx: LN.fx.length, words: LN.words.length, rise: LN.rise.length, voices: snd.active(), vis: PL.vis.length, slow, fr, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0 }),
  envId: () => S.environment && S.environment.uuid, lose: () => { const x = ren.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 400); }, lost: () => ren.getContext().isContextLost(),
  state: () => ({ mode: A.mode, on: PL.on, done: PL.done, pos: PL.pos, gate: PL.gate, blocked: PL.blocked, view: { cx: A.V.cx, n: A.V.n }, hit: hitY(), Hk: KV.Hk, sub: A.sub && A.sub.state ? A.sub.state() : null })
};
const countObj = o => { let n = 0; o.traverse(() => n++); return n; };
addEventListener('pointerdown', () => snd.on(), { capture: true, passive: true }); addEventListener('keydown', () => snd.on(), { capture: true });
snd.setVol(O.vol); A.V.follow = O.follow; A.V.base = baseN(); A.V.n = A.V.base; clampV();
document.fonts && document.fonts.ready.then(() => { if (O.names) setNames(1); });
wire(go); gifts(); go('menu'); Q.strip($('msn')); autosave(() => { barSave(); save(); }); requestAnimationFrame(loop); window.__ok = 1;
