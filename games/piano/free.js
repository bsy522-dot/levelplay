// 자유 연주(녹음·다시 듣기·똑딱이·페달·화음 이름)와 피아노 속 들여다보기(해머·댐퍼·줄·향판·페달·역사)
import { $, V, nm, EN, clamp } from './base.js';
import { A, save, pedal, showKeys } from './app.js';
import { ic, h, toast, modal, close, talk } from './ui.js';
import { press, release } from './kb.js';
import { ham, dam, M, lid } from './stage.js';
import { LN } from './lane.js';
import * as snd from './snd.js';
import { REC_MAX } from './fam.js';
/* ---------- 화음 이름 ---------- */
const CH = [[[0, 4, 7], '', '장화음'], [[0, 3, 7], 'm', '단화음'], [[0, 3, 6], 'dim', '감화음'], [[0, 4, 8], 'aug', '증화음'], [[0, 4, 7, 10], '7', '딸림7화음'], [[0, 4, 7, 11], 'maj7', '장7화음'], [[0, 3, 7, 10], 'm7', '단7화음'], [[0, 3, 6, 9], 'dim7', '감7화음'], [[0, 3, 6, 10], 'm7♭5', '반감7화음'], [[0, 5, 7], 'sus4', '서스4'], [[0, 2, 7], 'sus2', '서스2'], [[0, 4], '', '장3도'], [[0, 7], '5', '완전5도']];
const IV = ['같은 음', '단2도', '장2도', '단3도', '장3도', '완전4도', '증4도', '완전5도', '단6도', '장6도', '단7도', '장7도', '옥타브'];
export function chordName(ms) {
  if (!ms.length) return null; const s = [...ms].sort((a, b) => a - b), pcs = [...new Set(s.map(m => m % 12))], bass = s[0] % 12, names = s.map(m => nm(m)).filter((v, i, a) => a.indexOf(v) == i).join(' ');
  if (pcs.length == 1) return { b: EN[bass], s: nm(bass) + (s.length > 1 ? ' 옥타브' : '') };
  for (const [iv, suf, ko] of CH) for (const r of pcs) { const set = pcs.map(p => (p - r + 12) % 12).sort((a, b) => a - b); if (set.length == iv.length && set.every((v, i) => v == iv[i]) && (iv.length > 2 || pcs.length == 2)) { if (iv.length == 2 && s.length == 2) break; return { b: EN[r] + suf + (bass != r ? '/' + EN[bass] : ''), s: `${nm(r)} ${ko} · ${names}` }; } }
  if (s.length == 2) { const d = s[1] - s[0]; return { b: IV[d > 12 ? (d % 12 || 12) : d], s: names }; }
  return { b: '', s: names };
}
/* ---------- 자유 연주 ---------- */
let rec = null, pb = null, met = 0, bpm = 90, metT = 0;
/* 위 띠 단추: 녹음(누르면 멈춤)·듣기·똑딱이(켜면 빠르기 −/+)·페달 */
const lab = (id, i, t, on) => { const b = $(id); if (!b) return; b.innerHTML = ic(i) + `<i>${t}</i>`; b.classList.toggle('on', !!on); };
const tools = () => {
  lab('rec', rec ? 'stop' : 'rec', rec ? '멈춤' : '녹음', rec); lab('pb', pb ? 'stop' : 'play', pb ? '그만' : '듣기', pb); lab('met', 'metro', met ? bpm : '똑딱이', met); lab('ped', 'pedal', '페달', A.ped);
  $('rec').onclick = () => rec ? stopRec() : startRec(); $('pb').onclick = () => pb ? stopPb() : recList(); $('met').onclick = () => { met = met ? 0 : 1; metT = 0; tools(); }; $('ped').onclick = () => { pedal(A.ped ? 0 : 1); tools(); };
  const bp = $('bpm'); bp.classList.toggle('on', !!met); bp.querySelector('span').textContent = bpm; $('bm').onclick = () => { bpm = clamp(bpm - 10, 40, 200); tools(); }; $('bp').onclick = () => { bpm = clamp(bpm + 10, 40, 200); tools(); };
};
function startRec() { snd.on(); rec = { t0: performance.now(), ev: [], on: {} }; tools(); toast('치는 대로 녹음해요'); }
function stopRec() { const r = rec; rec = null; if (r && r.ev.length) { const n = (A.D.rec.reduce((a, q) => Math.max(a, q.n || 0), 0)) + 1; A.D.rec.unshift({ n, at: Date.now(), ev: r.ev.slice(0, 3000) }); A.D.rec = A.D.rec.slice(0, REC_MAX); save(); toast(`녹음 ${n}을 담았어요`); } tools(); }
function recList() {
  if (!A.D.rec.length) { toast('아직 녹음이 없어요. 녹음을 눌러 쳐 보세요'); return; }
  const d = modal(`<h2>녹음</h2><div id="rl"></div>`); const rl = $('rl');
  A.D.rec.forEach((r, i) => { const row = h('div', 'tg', `<span>${r.t ? r.t.replace(/[<>&]/g, '') : '녹음 ' + r.n} <small style="color:var(--sub)">· ${r.ev.length}음 · ${Math.round(r.ev[r.ev.length - 1][0] / 100) / 10}초${r.old ? ' · 예전 피아노' : ''}</small></span>`); const p = h('button', 'bt sm g', ic('play') + '듣기', () => { close(); play(r); }); const x = h('button', 'bt sm', ic('x'), () => { A.D.rec.splice(i, 1); save(); close(); recList(); }); x.setAttribute('aria-label', '지우기'); const w = h('span', ''); w.style.cssText = 'display:flex;gap:6px'; w.append(p, x); row.append(w); rl.append(row); });
}
function play(r) { snd.on(); pb = { t0: performance.now() + 200, i: 0, r, held: [] }; tools(); }
function stopPb() { if (pb) for (const m of pb.held) { snd.up(m, 0, 'r'); release(m); } pb = null; tools(); }
let fn = 0, lastC = '';
export const FREE = {
  back: () => A.go('more'),
  aim: () => fn < 3 ? A.keyAim(60, '눌러 보세요') : null, // 처음 세 번은 가운데 도를 가리킴
  enter() { fn = 0; A.top('자유 연주', '녹음 · 화음 이름 · 똑딱이'); LN.mode = 'free'; tools(); $('chord').classList.add('on'); showKeys(60, 67); }, // 가운데 도부터 솔까지(오른손 자리)가 크게 보이게, 나머지는 밀어서
  exit() { if (rec) stopRec(); stopPb(); met = 0; $('chord').classList.remove('on'); $('bpm').classList.remove('on'); },
  down(m, v) { fn++; if (rec) rec.ev.push([Math.round(performance.now() - rec.t0), m, Math.round(v * 100), 0]); },
  up(m) { if (rec) for (let i = rec.ev.length - 1; i >= 0; i--) if (rec.ev[i][1] == m && !rec.ev[i][3]) { rec.ev[i][3] = Math.max(30, Math.round(performance.now() - rec.t0) - rec.ev[i][0]); break; } },
  frame(dt) {
    const c = chordName([...A.held.keys()]), el = $('chord'); el.querySelector('b').textContent = c ? c.b : ''; const cb = c ? c.b : ''; if (cb != lastC) { lastC = cb; if (cb && A.ev) A.ev('chord', cb); } el.querySelector('small').textContent = c ? c.s : '여러 건반을 함께 누르면 화음 이름이 나와요';
    if (met) { metT -= dt; if (metT <= 0) { metT += 60 / bpm; snd.on(); snd.fx.tick((met = met % 4 + 1) == 1); } }
    if (pb) { const t = performance.now() - pb.t0, ev = pb.r.ev; while (pb.i < ev.length && ev[pb.i][0] <= t) { const [, m, v, d] = ev[pb.i++]; snd.hit(m, v / 100, 0, 'r'); press(m, 'A'); pb.held.push(m); setTimeout(() => { snd.up(m, 0, 'r'); release(m); }, d || 200); } if (pb.i >= ev.length && t > ev[ev.length - 1][0] + 1500) stopPb(); }
  },
  state: () => ({ rec: !!rec, n: rec ? rec.ev.length : 0, pb: !!pb, saved: A.D.rec.length, chord: chordName([...A.held.keys()]) })
};
/* ---------- 피아노 속 ---------- */
const CARDS = [
  { t: '피아노 속을 들여다봐요', s: '소리가 나는 길을 알면 세게, 여리게를 마음대로 칠 수 있어요. 건반을 눌러 보세요. 무엇이 움직이나요?', p: [40, 24, 18], l: [-6, -3, -30], k: [55, 79] },
  { t: '해머가 줄을 때려요', s: '건반을 누르면 펠트(양털 천)로 싼 나무 망치, 해머가 튀어 올라 줄을 때리고 곧 내려와요.', p: [9, 12, 3], l: [3, -3.8, -8], hl: 'ham', k: [60, 79] },
  { t: '댐퍼가 소리를 멈춰요', s: '건반을 누르고 있으면 댐퍼가 들려 줄이 계속 울려요. 손을 떼면 댐퍼가 내려앉아 소리가 멈춰요.', p: [10, 13, 0], l: [2, -2, -11], hl: 'dam', k: [60, 79] },
  { t: '음마다 줄이 있어요', s: '대부분의 음은 줄이 3가닥이고, 가장 낮은 쪽으로 가면 2가닥, 1가닥이 돼요. 낮은 음 줄은 구리선을 감아 굵고 길어요.', p: [26, 16, -12], l: [-6, -3, -55], hl: 'str', k: [28, 52] },
  { t: '향판이 소리를 키워요', s: '줄 아래 넓은 나무판(향판)은 가문비나무로 만들어요. 줄의 떨림이 이 판을 울려 큰 소리가 돼요.', p: [36, 30, -30], l: [-8, -5, -50], k: [36, 60] },
  { t: '페달 세 개', s: '오른쪽 페달은 모든 댐퍼를 들어 소리를 이어 줘요. 왼쪽은 소리를 부드럽게, 가운데는 이미 들린 댐퍼만 붙잡아 둬요.', p: [16, -14, 34], l: [0, -27, -4], ped: 1, k: [48, 72] },
  { t: '88개의 건반', s: '흰 건반 52개, 검은 건반 36개예요. 가장 낮은 라는 1초에 27.5번, 가운데 라는 440번, 가장 높은 도는 약 4186번 떨려요.', p: [0, 22, 40], l: [0, -2, 0], k: [21, 108] },
  { t: '줄이 당기는 힘', s: '줄들이 당기는 힘을 모두 합치면 20톤 가까이 돼요. 그래서 금빛 쇠틀이 그 힘을 버텨요.', p: [22, 40, -18], l: [-5, -3, -45], k: [36, 72] },
  { t: '피아노만의 소리', s: '줄은 기본음 위에 여러 배음을 함께 내요. 피아노 줄은 뻣뻣해서 배음이 정확한 배수보다 조금씩 높아요. 이것이 피아노다운 소리를 만들어요.', p: [6, 5, -15], l: [-2, -2.5, -30], hl: 'str', k: [48, 72] },
  { t: '처음 만든 사람', s: '1700년 무렵 이탈리아 피렌체에서 바르톨로메오 크리스토포리가 처음 만들었어요. 여리게(피아노)도 세게(포르테)도 칠 수 있어 "피아노포르테"라 불렸어요.', p: [110, 55, 60], l: [0, -8, -38], k: [48, 72] }
];
let ci = 0;
const show = () => {
  const c = CARDS[ci], el = $('card'); el.classList.add('on'); A.D.ci = ci; A.D.at = 'inside'; save(); A.top('피아노 속 들여다보기', `${ci + 1} / ${CARDS.length}`, ci / (CARDS.length - 1));
  el.innerHTML = `<h3>${c.t}</h3><p>${c.s}</p><div class="row"><button class="bt sm" id="ip">${ic('back')}앞</button>${c.ped ? `<button class="bt sm${A.ped ? ' on' : ''}" id="ipd">${ic('pedal')}오른쪽 페달</button>` : ''}<button class="bt sm g" id="in">${ci < CARDS.length - 1 ? '다음' : '처음으로'}${ic('back', 'style="transform:scaleX(-1)"')}</button><span class="dots">${CARDS.map((_, j) => `<i class="${j <= ci ? 'y' : ''}"></i>`).join('')}</span></div>`;
  $('ip').onclick = () => { ci = (ci + CARDS.length - 1) % CARDS.length; show(); }; $('in').onclick = () => { ci = (ci + 1) % CARDS.length; show(); };
  if (c.ped) $('ipd').onclick = () => { pedal(A.ped ? 0 : 1); show(); };
  const asp = innerWidth / Math.max(1, innerHeight - A.Hk), f = clamp(1.3 / asp, 1, 2.4), l = V(...c.l); A.cam(V(...c.p).sub(l).multiplyScalar(f).add(l), l); showKeys(c.k[0], c.k[1]); talk.say(c.t + '. ' + c.s); // 좁은 화면이면 카메라가 뒤로 물러남
};
const HL = { ham: () => [ham.material], dam: () => [dam.material], str: () => [M.steel, M.copper] }, base = new Map();
export const INSIDE = {
  back: () => A.go('more'),
  aim: nov => !nov || !$('in') ? null : ci == CARDS.length - 1 ? { el: $('home'), lab: '다 봤어요' } : { el: $('in'), lab: '다음' },
  enter() { ci = Math.min(CARDS.length - 1, Math.max(0, A.D.ci | 0)); show(); }, // 보던 장부터
  exit() { for (const [m, c] of base) m.color.copy(c); base.clear(); pedal(0); },
  frame(dt, t) { const c = CARDS[ci]; for (const [m, col] of base) m.color.copy(col); if (c && c.hl) for (const m of HL[c.hl]()) { if (!base.has(m)) base.set(m, m.color.clone()); m.color.copy(base.get(m)).lerp(new m.color.constructor('#ffb347'), .35 + .25 * Math.sin(t * 5)); } },
  info() { talk.say(CARDS[ci].s); },
  state: () => ({ card: ci, n: CARDS.length })
};
