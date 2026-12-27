// 처음 배우기: 손가락 번호 → 도 찾기 → 도레미파솔(오른손·왼손) → 높고 낮은 소리 → 검은 건반 → 박자 → 두 손 → 자세 → 첫 노래
import { $, keyX, nm, isB, shuffle } from './base.js';
import { A, save, showKeys, keyOn } from './app.js';
import { ic, h, toast, modal, close, talk, handSvg, point } from './ui.js';
import { guide, keyPt } from './kb.js';
import { PL, start as plStart, stop as plStop, onPress, awaited } from './play.js';
import { LN } from './lane.js';
import * as snd from './snd.js';
const C = m => m % 12 == 0, F = m => m % 12 == 5;
const tiny = (R, L, o = {}) => ({ id: 'lesson', t: '', by: '', lv: 0, ts: [4, 4], bpm: o.bpm || 80, R: R || L.replace(/[a-g]#?\d/g, 'r').replace(/r(?:\+r)+/g, 'r').replace(/-\d/g, ''), L: L || R.replace(/[a-g]#?\d/g, 'r').replace(/r(?:\+r)+/g, 'r').replace(/-\d/g, '') });
const NOTES = '<svg viewBox="0 0 300 92" width="300"><g fill="none" stroke="#f7f1e3" stroke-width="2.4"><ellipse cx="34" cy="50" rx="11" ry="7.5" transform="rotate(-20 34 50)"/><ellipse cx="104" cy="50" rx="10" ry="7" transform="rotate(-20 104 50)"/><path d="M113 47V12"/><path d="M182 47V12"/><path d="M251 47V12c4 8 16 12 12 26"/></g><g fill="#f7f1e3"><ellipse cx="173" cy="50" rx="10" ry="7" transform="rotate(-20 173 50)"/><ellipse cx="242" cy="50" rx="10" ry="7" transform="rotate(-20 242 50)"/></g><g fill="#e9c46a" font-family="BB" font-size="15" text-anchor="middle"><text x="34" y="84">4박</text><text x="104" y="84">2박</text><text x="173" y="84">1박</text><text x="245" y="84">반 박</text></g></svg>';
const ROUND = '<svg viewBox="0 0 120 84"><path d="M10 70c10-30 30-46 54-46s40 14 46 46" fill="none" stroke="#f8e1cc" stroke-width="9" stroke-linecap="round"/><path d="M8 72h104" stroke="#e9c46a" stroke-width="3"/><circle cx="62" cy="24" r="5" fill="#ffdf9a"/></svg>', FLAT = '<svg viewBox="0 0 120 84"><path d="M10 64c20-6 50-8 100-4" fill="none" stroke="#f8e1cc" stroke-width="9" stroke-linecap="round"/><path d="M8 72h104" stroke="#e9c46a" stroke-width="3"/></svg>';
export const LS = [
  { id: 'fing', t: '손가락 번호', why: '악보에 적힌 숫자가 어느 손가락인지 알려 줘요', st: [
    { say: '두 손을 펴 보세요. 엄지가 1번, 새끼손가락이 5번이에요. 오른손도 왼손도 똑같아요.', fig: 'both' },
    { k: [60], hd: 'R', f: 1, s: '오른손 1번(엄지)으로 가운데 도를 눌러요.' }, { k: [62], hd: 'R', f: 2, s: '2번(검지)으로 바로 옆 레를 눌러요.' }, { k: [64], hd: 'R', f: 3, s: '3번(가운뎃손가락)으로 미를 눌러요.' }, { k: [65], hd: 'R', f: 4, s: '4번(약지)으로 파를 눌러요.' }, { k: [67], hd: 'R', f: 5, s: '5번(새끼손가락)으로 솔을 눌러요.' },
    { k: [48], hd: 'L', f: 5, s: '이번엔 왼손이에요. 왼손 5번(새끼손가락)으로 낮은 도를 눌러요.' }, { k: [55], hd: 'L', f: 1, s: '왼손 1번(엄지)으로 낮은 솔을 눌러요.' }] },
  { id: 'do', t: '도 찾기', why: '도를 찾으면 모든 건반 이름을 알 수 있어요', st: [
    { say: '검은 건반은 2개, 3개씩 모여 있어요. 2개 모인 검은 건반 바로 왼쪽 흰 건반이 "도"예요.', hl: C, view: [48, 72] },
    { any: C, n: 3, s: '도를 세 군데 찾아 눌러 보세요.', view: [48, 72] }, { k: [60], s: '가운데에 있는 도를 "가운데 도"라고 해요. 빨간 글씨 도를 눌러요.' },
    { any: F, n: 2, s: '검은 건반 3개 바로 왼쪽은 "파"예요. 파를 두 군데 눌러요.', view: [48, 72] }] },
  { id: 'rh5', t: '오른손 도레미파솔', why: '손가락마다 한 건반씩 맡으면 손이 길을 잃지 않아요', st: [
    { say: '오른손 엄지를 가운데 도에 두고, 손가락마다 한 건반씩 맡아요.', fig: 'R' },
    { song: tiny('c4q-1 d4-2 e4-3 f4-4 | g4w-5 | g4q-5 f4-4 e4-3 d4-2 | c4w-1', ''), hands: 'R', s: '음표가 금빛 줄에 닿으면 반짝이는 건반을 눌러요.' }] },
  { id: 'lh5', t: '왼손 도레미파솔', why: '왼손은 새끼손가락부터 시작해요', st: [
    { say: '왼손 새끼손가락(5번)을 낮은 도에 두어요. 엄지(1번)는 솔에 와요.', fig: 'L' },
    { song: tiny('', 'c3q-5 d3-4 e3-3 f3-2 | g3w-1 | g3q-1 f3-2 e3-3 d3-4 | c3w-5'), hands: 'L', s: '파란 음표는 왼손이에요. 줄에 닿으면 눌러요.' }] },
  { id: 'hilo', t: '높은 소리, 낮은 소리', why: '피아노는 왼쪽이 낮고 오른쪽이 높아요', st: [
    { say: '피아노 건반은 88개예요. 흰 건반 52개, 검은 건반 36개. 오른쪽으로 갈수록 소리가 높아요.', view: [21, 108] },
    { k: [21], s: '가장 왼쪽 끝 건반(가장 낮은 라)을 눌러 보세요. 위의 작은 건반 지도를 눌러도 옮겨 가요.', free: 1 },
    { k: [108], s: '이번엔 가장 오른쪽 끝(가장 높은 도)을 눌러요.', free: 1 }] },
  { id: 'blk', t: '검은 건반', why: '검은 건반은 옆 흰 건반보다 반음 높거나 낮아요', st: [
    { say: '도와 레 사이 검은 건반은 "도#(올림 도)"예요. 레보다 반음 낮아서 "레♭(내림 레)"이라고도 불러요.', view: [60, 72] },
    { k: [61], s: '도#을 눌러 보세요.' }, { k: [64, 65], s: '미와 파 사이에는 검은 건반이 없어요. 미, 파를 차례로 눌러요.' }, { k: [71, 72], s: '시와 도 사이에도 없어요. 시, 도를 차례로 눌러요.' }, { k: [70], s: '라와 시 사이 검은 건반 "라#"을 눌러요.' }] },
  { id: 'beat', t: '박자 세기', why: '음표 모양마다 소리를 얼마나 길게 낼지 정해져 있어요', st: [
    { say: '음표 모양을 보면 길이를 알 수 있어요.', fig: NOTES },
    { song: tiny('c4q c4 c4 c4 | e4h e4 | g4w | c4q e4 g4h', '', { bpm: 72 }), hands: 'R', mode: 'real', metro: 1, s: '똑딱 소리에 맞춰, 줄에 닿을 때 눌러요. 4박 음은 길게 누르고 있어요.' }] },
  { id: 'two', t: '두 손 함께', why: '두 손이 같이 움직이면 노래가 풍성해져요', st: [
    { say: '왼손 새끼손가락은 낮은 도, 오른손 엄지는 가운데 도에 두어요.', fig: 'both' },
    { song: tiny('c4h-1 e4-3 | g4h-5 e4-3 | d4h-2 f4-4 | e4w-3', 'c3w-5 | c3w-5 | g2w-5 | c3w-5'), hands: 'B', s: '주황은 오른손, 파랑은 왼손이에요. 같이 닿으면 함께 눌러요.' }] },
  { id: 'pose', t: '바른 자세와 손 모양', why: '좋은 자세는 손목과 어깨를 편하게 해 줘요', st: [
    { pick: '어떤 손 모양이 좋을까요?', ch: [[ROUND, 1], [FLAT, 0]], ok: '맞아요. 공을 살짝 쥔 것처럼 둥근 손이 좋아요.' },
    { pick: '의자에 어떻게 앉을까요?', ch: [['의자 앞쪽 절반에 앉아 등을 펴요', 1], ['의자 깊숙이 기대어 앉아요', 0]], ok: '맞아요. 앞쪽에 앉으면 팔이 자유롭게 움직여요.' },
    { pick: '팔꿈치는 어느 높이가 좋을까요?', ch: [['건반과 비슷한 높이', 1], ['건반보다 훨씬 낮게', 0]], ok: '맞아요. 팔뚝이 건반과 나란하면 손목이 편해요.' }] },
  { id: 'first', t: '첫 노래: 작은 별', why: '배운 것을 모아 노래 한 곡을 끝까지 쳐요', st: [{ say: '오른손 엄지를 가운데 도에 두어요. "작은 별"을 기다려 주기로 쳐 볼까요?', fig: 'R', go: 'star' }] }
];
let L = null, si = 0, got = [], cnt = 0, songOn = 0, wait = 0; // wait: 맞힌 뒤 다음 단계로 넘어가는 동안(두 번 눌러도 한 단계만 넘어감)
const card = () => $('card');
export const LEARN = {
  enter(arg) { if (arg && typeof arg == 'object' && LS[arg.i]) open(arg.i, arg.si); else if (arg != null && LS[arg]) open(arg); else list(); }, // {i, si} 는 하던 걸음부터
  exit() { if (PL.on) plStop(); songOn = 0; LN.mode = 'none'; guide.clear(); point(); },
  back() { if (L) { this.exit(); L = null; A.go('learn'); } else A.go('menu'); },
  down(m) {
    if (!L) return; const s = L.st[si]; if (!s) return;
    if (s.song) { onPress(m); return; } if (wait) return;
    if (s.k) { const need = s.k[got.length]; if (m == need) { got.push(m); snd.fx.pop(); if (got.length == s.k.length) good(); else hint(); } else if (s.k.includes(m)) { } else miss(m, need); }
    else if (s.any) { if (s.any(m) && !got.includes(m)) { got.push(m); snd.fx.pop(); cnt++; sub(`${cnt} / ${s.n}`); if (cnt >= s.n) good(); } else if (!s.any(m)) miss(m); }
  },
  frame(dt, t) {
    if (!L) return; const s = L.st[si]; if (!s) return;
    if (s.song && songOn) { LN.top = Math.max(LN.top, card().getBoundingClientRect().bottom + 4); if (PL.done && songOn == 1) { songOn = 2; setTimeout(() => { if (L && L.st[si] === s) next(); }, 900); } }
    if (s.hl) { guide.clear(); for (let m = 21; m <= 108; m++) if (s.hl(m)) guide.add(m); }
  },
  want(sn) { // 지금 누를 건반(손가락 원이 붙잡을 것·건반을 그쪽으로 옮길 것). 끝 건반 찾기(free)는 손으로 찾아가게 옮기지 않음
    const s = L && L.st[si]; if (!s || wait) return []; if (s.song) return songOn == 1 ? awaited() : [];
    if (s.k) return s.free && !sn ? [] : got.length < s.k.length ? [s.k[got.length]] : [];
    if (s.any) { const c = Array.from({ length: 88 }, (_, i) => i + 21).filter(m => s.any(m) && !got.includes(m)), v = c.filter(keyOn); return v.length ? v : c.sort((a, b) => Math.abs(keyX(a) - A.V.cx) - Math.abs(keyX(b) - A.V.cx)).slice(0, 1); }
    return [];
  },
  snapR: () => 30, // 배우기는 너그럽게
  state: () => { const s = L && L.st[si]; return { lesson: L && L.id, step: si, got: got.length, need: s && s.k, cand: s && s.any ? Array.from({ length: 88 }, (_, i) => i + 21).filter(m => s.any(m) && !got.includes(m) && keyOn(m)) : null, song: !!(s && s.song), pick: !!(s && s.pick) }; },
  info() { if (L) talk.say(L.st[si].s || L.st[si].say || L.st[si].pick || ''); },
  aim() { // 배우기는 늘 다음 누를 곳을 가리킨다
    if (!L) { const i = LS.findIndex(l => !A.D.learn[l.id]), b = i >= 0 && $('list').querySelectorAll('.sc button')[i]; return b ? { el: b, lab: i ? '다음' : '여기부터' } : null; }
    const s = L.st[si]; if (!s || wait) return null;
    if (s.say) return $('nx') && { el: $('nx'), lab: '눌러요' };
    if (s.pick) { const b = card().querySelector('.ch button[data-ok="1"]'); return b && { el: b, lab: '이거예요' }; }
    if (s.k) return got.length < s.k.length ? A.keyAim(s.k[got.length]) : null;
    if (s.any) { const c = Array.from({ length: 88 }, (_, i) => i + 21).filter(m => s.any(m) && !got.includes(m)).sort((a, b) => keyOn(b) - keyOn(a) || Math.abs(a - 60) - Math.abs(b - 60)); return c.length ? A.keyAim(c[0]) : null; }
    if (s.song) return A.noteAim(1);
  }
};
function list() {
  L = null; const el = $('list'); A.listOn(1); A.top('처음 배우기');
  el.innerHTML = `<div class="hd"><button class="ib p" id="lb">${ic('back')}</button><h2>처음 배우기</h2></div><div class="sc"><p class="why">하나씩 차례로 배우면 다섯 살도 어른도 금방 손에 익어요.</p></div>`;
  $('lb').onclick = () => A.go('menu'); const sc = el.querySelector('.sc');
  LS.forEach((l, i) => sc.append(h('button', 'it' + (A.D.learn[l.id] ? ' done' : ''), `<span class="n">${A.D.learn[l.id] ? ic('ok') : i + 1}</span><span><b>${l.t}</b><small>${l.why}</small></span><span></span>`, () => { A.listOn(0); open(i); })));
}
function open(i, s0 = 0) { A.listOn(0); L = LS[i]; L.i = i; si = Math.max(0, Math.min(s0 | 0, L.st.length - 1)); step(); }
const sub = s => { const d = card().querySelector('.cnt'); if (d) d.textContent = s; };
function step() {
  const s = L.st[si]; got = []; cnt = 0; songOn = 0; wait = 0; guide.clear(); point(); if (PL.on) plStop(); LN.mode = 'none'; A.place();
  A.D.lstep = { i: L.i, si }; A.D.at = 'learn'; save(); // 걸음마다 저장: 나갔다 와도 이 걸음부터
  A.top(`${L.i + 1}. ${L.t}`, `${si + 1} / ${L.st.length}`, si / L.st.length); A.hand = () => s.hd || null;
  const c = card(); c.classList.add('on'); const txt = s.s || s.say || s.pick;
  let fig = s.fig == 'both' ? `<div class="hands">${handSvg('L', 0, '#8eaac3')}${handSvg('R', 0)}</div>` : s.fig == 'R' || s.fig == 'L' ? `<div class="hands">${handSvg(s.fig, 1, s.fig == 'L' ? '#8eaac3' : '#e3a04a')}</div>` : s.fig ? `<div class="fig">${s.fig}</div>` : '';
  if (s.k && s.f) fig = `<div class="hands">${handSvg(s.hd, s.f, s.hd == 'L' ? '#8eaac3' : '#e3a04a')}</div>`;
  const dots = `<span class="dots">${L.st.map((_, j) => `<i class="${j <= si ? 'y' : ''}"></i>`).join('')}</span>`;
  if (s.song) { c.innerHTML = `<p style="margin:0"><b style="color:var(--gold2)">${L.t}</b> · ${txt}</p>`; } else c.innerHTML = `<h3>${L.t}</h3><p>${txt}</p>${fig}<div class="row">${s.say ? `<button class="bt g" id="nx">${ic('ok')}${s.go ? '노래 치러 가기' : '알겠어요'}</button>` : ''}${s.any ? '<b class="cnt" style="font-size:18px;color:var(--gold2)">0 / ' + s.n + '</b>' : ''}${s.pick ? '<div class="ch" style="width:100%"></div>' : ''}${dots}</div>`;
  c.classList.toggle('side', !!(s.k && s.f && s.fig !== 0)); // 손가락 번호 그림은 글 오른쪽 칸에(상자 안에 다 들어오게)
  if (s.say) $('nx').onclick = () => { snd.on(); if (s.go) { A.D.learn[L.id] = 1; delete A.D.lstep; save(); A.ev && A.ev('lesson', L.id); A.go('play', { id: s.go, hands: 'R', mode: 'wait' }); } else next(); };
  if (s.pick) { const ch = c.querySelector('.ch'); for (const [lab, ok] of shuffle(s.ch)) { const b = h('button', '', lab, () => { if (wait) return; if (ok) { wait = 1; b.classList.add('y'); snd.fx.ok(); toast(s.ok, 2200); setTimeout(next, 1500); } else { b.classList.add('n'); snd.fx.no(); toast('다른 쪽을 골라 볼까요?'); } }); b.dataset.ok = ok ? 1 : 0; ch.append(b); } }
  if (s.view) showKeys(s.view[0], s.view[1]); else if (s.k && !s.free) showKeys(Math.min(...s.k) - 4, Math.max(...s.k) + 4); else if (s.free) { A.V.tn = A.V.base; A.V.tcx = keyX(60); } // 끝 건반은 손으로 찾아가게 보통 크기로
  if (s.song) { songOn = 1; plStart(s.song, { hands: s.hands, mode: s.mode || 'wait', metro: s.metro, tempo: 1 }); LN.label = s.hands == 'B' || s.mode ? 'finger' : 'name'; const ms = PL.ns.map(n => n.m); showKeys(Math.min(...ms) - 2, Math.max(...ms) + 2); PL.onEnd = null; }
  hint(); if (txt) talk.say(txt);
}
function hint() { const s = L.st[si]; if (s.k) { guide.clear(); if (got.length < s.k.length) guide.add(s.k[got.length]); } }
function miss(m, need) { snd.fx.no(); if (need == null) { toast('조금 다른 건반이에요'); return; } const d = keyX(need) - keyX(m); toast(d > 0 ? `조금 더 오른쪽이에요` : `조금 더 왼쪽이에요`); }
function good() { if (wait) return; wait = 1; snd.fx.ok(); point(); guide.clear(); setTimeout(() => { if (L) next(); }, 650); }
function next() {
  si++; if (si < L.st.length) { step(); return; }
  A.D.learn[L.id] = 1; delete A.D.lstep; save(); snd.fx.star(); const nx = LS[L.i + 1]; A.ev && A.ev('lesson', L.id);
  const d = modal(`<h2>${L.t} 끝!</h2><p>${L.why}. 잘했어요.</p><div class="bs"><button class="bt" id="l1">${ic('list')}목록</button>${nx ? `<button class="bt g" id="l2">${ic('play')}다음: ${nx.t}</button>` : ''}</div>`);
  $('l1').onclick = () => { close(); L = null; A.go('learn'); }; if (nx) $('l2').onclick = () => { close(); const k = L.i + 1; A.go('learn', k); };
  d.querySelector('.x').onclick = () => { close(); L = null; A.go('learn'); };
}
