// 귀·악보 놀이: 악보 읽기(높은음자리표·낮은음자리표·음표 길이)와 듣고 맞히기(높고 낮음·도미솔·계이름·밝은/슬픈 화음·따라 치기). 한 판 10문제. 소리 기억 놀이는 맞힐수록 한 음씩 늘어남(끝 없음)
import { $, nm, shuffle, keyX, isB } from './base.js';
import { A, save, showKeys } from './app.js';
import { ic, h, toast, modal, close, talk } from './ui.js';
import { guide, press, release } from './kb.js';
import { burst } from './lane.js';
import * as snd from './snd.js';
const WH = [0, 2, 4, 5, 7, 9, 11], dn = m => Math.floor(m / 12) * 7 + WH.indexOf(m % 12), range = (a, b) => { const r = []; for (let m = a; m <= b; m++) if (!isB(m)) r.push(m); return r; };
/* 오선 그림: 높은음자리표(맨 아랫줄 미) / 낮은음자리표(맨 아랫줄 솔) */
const TC = '<path d="M33 101c0 7-10 8-11 1-1-5 7-6 9-1M33 101 30 26c-1-9 8-14 9-3 1 13-21 21-22 38-1 14 11 20 19 16 9-5 6-18-3-18-8 0-10 10-3 13" fill="none" stroke="#1b1430" stroke-width="3" stroke-linecap="round"/>';
const BC = '<path d="M20 52c0-12 24-14 26 0 2 15-12 28-28 36" fill="none" stroke="#1b1430" stroke-width="3.4" stroke-linecap="round"/><circle cx="21" cy="52" r="4.5" fill="#1b1430"/><circle cx="53" cy="45" r="2.6" fill="#1b1430"/><circle cx="53" cy="55" r="2.6" fill="#1b1430"/>';
export function staff(m, clef, kind = 'q') {
  const y = 80 - (dn(m) - dn(clef == 't' ? 64 : 43)) * 5, x = 130, fill = kind == 'q' || kind == 'e' ? '#1b1430' : 'none';
  let s = `<svg viewBox="0 0 200 120">`; for (let i = 0; i < 5; i++) s += `<path d="M8 ${40 + i * 10}H192" stroke="#1b1430" stroke-width="1.4"/>`; s += clef == 't' ? TC : clef == 'b' ? BC : '';
  for (let l = 90; l <= y; l += 10) s += `<path d="M${x - 12} ${l}H${x + 12}" stroke="#1b1430" stroke-width="1.6"/>`; for (let l = 30; l >= y; l -= 10) s += `<path d="M${x - 12} ${l}H${x + 12}" stroke="#1b1430" stroke-width="1.6"/>`;
  s += `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="5.4" transform="rotate(-20 ${x} ${y})" fill="${fill}" stroke="#1b1430" stroke-width="2.2"/>`;
  if (kind != 'w') { const up = y >= 60, sx = up ? x + 6.6 : x - 6.6, ey = up ? y - 34 : y + 34; s += `<path d="M${sx} ${y + (up ? -1 : 1)}V${ey}" stroke="#1b1430" stroke-width="2"/>`; if (kind == 'e') s += `<path d="M${sx} ${ey}c4 8 14 10 10 24" fill="none" stroke="#1b1430" stroke-width="2.4"/>`; if (kind == 'dh') s += `<circle cx="${x + 13}" cy="${y - 2}" r="2.4" fill="#1b1430"/>`; }
  return s + '</svg>';
}
const READ = [
  { id: 'r1', t: '높은음자리표 도~솔', why: '오른손 악보는 거의 높은음자리표예요', q: () => ({ m: pick(range(60, 67)), clef: 't' }) },
  { id: 'r2', t: '높은음자리표 도~높은 도', why: '줄과 칸을 번갈아 세면 금방 읽어요', q: () => ({ m: pick(range(60, 77)), clef: 't' }) },
  { id: 'r3', t: '낮은음자리표', why: '왼손 악보는 낮은음자리표로 적어요', q: () => ({ m: pick(range(43, 60)), clef: 'b' }) },
  { id: 'r4', t: '두 자리표 섞어서', why: '덧줄이 붙은 음까지 읽어요', q: () => Math.random() < .5 ? { m: pick(range(57, 84)), clef: 't' } : { m: pick(range(36, 64)), clef: 'b' } },
  { id: 'r5', t: '음표 길이', why: '모양을 보면 몇 박인지 알 수 있어요', q: () => pick([{ k: 'w', a: '4박' }, { k: 'h', a: '2박' }, { k: 'q', a: '1박' }, { k: 'e', a: '반 박' }, { k: 'dh', a: '3박' }]), len: 1 }
];
const EAR = [
  { id: 'e1', t: '높을까, 낮을까?', why: '두 소리를 견주는 귀가 모든 음악의 시작이에요', q: () => { const a = 55 + rnd(14), d = (2 + rnd(7)) * (Math.random() < .5 ? -1 : 1); return { two: [a, a + d], ans: d > 0 ? 'hi' : 'lo' }; } },
  { id: 'e2', t: '도·미·솔 중 어느 소리?', why: '세 음만 골라 들으면 귀가 쉽게 열려요', q: () => ({ m: pick([60, 64, 67]), keys: [60, 64, 67] }) },
  { id: 'e3', t: '도부터 높은 도까지', why: '도를 먼저 듣고 견주면 음 이름이 들려요', q: () => ({ m: pick(range(60, 72)), keys: range(60, 72), ref: 1 }) },
  { id: 'e4', t: '밝은 화음, 슬픈 화음', why: '장화음은 밝고 단화음은 어둡게 들려요', q: () => { const r = 52 + rnd(14), mj = Math.random() < .5; return { ch: [r, r + (mj ? 4 : 3), r + 7], ans: mj ? 'maj' : 'min' }; } },
  { id: 'e5', t: '듣고 따라 치기', why: '들은 가락을 손으로 옮기면 귀와 손이 이어져요', q: () => { let m = pick(range(60, 67)); const s = [m]; while (s.length < 3) { const r = range(60, 67), i = r.indexOf(m) + pick([-2, -1, 1, 2]); if (r[i]) { m = r[i]; s.push(m); } } return { seq: s }; } },
  { id: 'e6', t: '소리 기억 놀이', why: '들려준 차례대로 눌러요. 맞히면 한 음씩 늘어나요', mem: 1 }
];
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
let G = null, Q = null, qi = 0, ok1 = 0, tried = 0, seqI = 0, tab = 'read', busy = 0, askT = 0;
export const QUIZ = {
  title: id => ([...READ, ...EAR].find(g => g.id == id) || {}).t || '',
  enter(arg) { if (arg) open(arg); else list(); },
  exit() { guide.clear(); G = null; if (M) M.tok++; M = null; },
  back() { if (G) { G = null; A.go('quiz'); } else A.go('more'); },
  want: sn => sn || !Q ? [] : Q.keys || [], snapR: () => 0, // 놀이는 답을 붙잡아 주지 않는다(정확히). 반짝이는 후보 건반만 보이게 옮김
  down(m) { if (G && G.mem) { memIn(m); return; } if (!G || busy) return; if (Q.m != null && !Q.two) answer(m == Q.m, m); else if (Q.seq) { if (m == Q.seq[seqI]) { seqI++; if (seqI == Q.seq.length) answer(1, m); } else { answer(0, m); seqI = 0; } } },
  aim() { // 목록: 처음 몇 판은 안 해 본 놀이를 가리킴. 문제: 한 번 틀리거나 6초 동안 못 고르면 답 자리를 가리킴(그 문제는 첫 번에 맞힌 것으로 세지 않음)
    if (!G) { if (Object.keys(A.D.quiz).length >= 3) return null; const gs = tab == 'read' ? READ : EAR, b = [...$('list').querySelectorAll('.sc button')].find((e, i) => gs[i] && !A.D.quiz[gs[i].id]); return b ? { el: b, lab: '해 봐요' } : null; }
    if (G.mem) return null; // 기억 놀이는 답을 가리키지 않음
    if (busy || !Q || !tried && performance.now() - askT < 6000) return null; tried = 1;
    if (Q.seq) return A.keyAim(Q.seq[seqI]); if (Q.m != null && !Q.two) return A.keyAim(Q.m);
    const b = $('qc') && $('qc').querySelector('button[data-ok="1"]'); return b && { el: b, lab: '이거예요' };
  },
  state: () => ({ game: G && G.id, q: qi, ok: ok1, ans: Q && (Q.m ?? Q.ans ?? (Q.seq && Q.seq[seqI]) ?? Q.a), seq: Q && Q.seq, two: Q && !!Q.two, mem: M && { seq: M.seq.slice(), ph: M.ph, step: M.step, pads: M.pads, best: A.D.mem | 0 } })
};
function list(t) {
  G = null; if (t) tab = t; const el = $('list'); A.listOn(1);
  el.innerHTML = `<div class="hd"><button class="ib p" id="lb">${ic('back')}</button><h2>귀·악보 놀이</h2></div><div class="tabs"><button data-t="read" class="${tab == 'read' ? 'on' : ''}">악보 읽기</button><button data-t="ear" class="${tab == 'ear' ? 'on' : ''}">듣고 맞히기</button></div><div class="sc"><p class="why">${tab == 'read' ? '악보를 읽으면 처음 보는 노래도 혼자 칠 수 있어요.' : '귀로 음을 알아들으면 좋아하는 노래를 듣고 칠 수 있어요.'}</p></div>`;
  $('lb').onclick = () => A.go('more'); el.querySelectorAll('.tabs button').forEach(b => b.onclick = () => list(b.dataset.t));
  const sc = el.querySelector('.sc'); (tab == 'read' ? READ : EAR).forEach((g, i) => { const b = g.mem ? 0 : A.D.quiz[g.id] || 0, mb = g.mem && A.D.mem; sc.append(h('button', 'it' + (b >= 8 ? ' done' : ''), `<span class="n">${ic(tab == 'read' ? 'staff' : 'ear')}</span><span><b>${g.t}</b><small>${A.D.qz && A.D.qz.id == g.id ? `이어서 하기 · ${A.D.qz.qi + 1}번째 문제부터` : mb ? `가장 길게 ${mb}음까지 기억했어요` : g.why}</small></span><span style="font-family:BB;color:var(--gold2)">${b ? b + '/10' : mb ? mb + '음' : ''}</span>`, () => open(g.id))); });
}
function open(id) { A.listOn(0); G = [...READ, ...EAR].find(g => g.id == id); if (G.mem) { memStart(); return; } const z = A.D.qz; if (z && z.id == id && z.qi > 0 && z.qi < 10) { qi = z.qi; ok1 = z.ok | 0; } else { qi = 0; ok1 = 0; } ask(); } // 하다 만 놀이는 그 문제부터
function ask() {
  busy = 0; tried = 0; seqI = 0; askT = performance.now(); A.D.qz = { id: G.id, qi, ok: ok1 }; A.D.at = 'quiz'; save(); Q = G.q(); guide.clear(); A.top(G.t, `${qi + 1} / 10문제 · 맞힘 ${ok1}`, qi / 10);
  const c = $('card'); c.classList.add('on'); let body = '', ch = '';
  if (G.id[0] == 'r') { body = Q.k ? `<p>이 음표는 몇 박일까요?</p><div class="stf">${staff(71, '', Q.k)}</div>` : `<p>이 음을 건반에서 찾아 눌러요.</p><div class="stf">${staff(Q.m, Q.clef)}</div>`; if (Q.k) ch = shuffle(['4박', '2박', '1박', '반 박', '3박'].filter(a => a != Q.a)).slice(0, 2).concat(Q.a); }
  else if (Q.two) { body = '<p>두 번째 소리는 첫 소리보다 높을까요, 낮을까요?</p>'; ch = [['hi', '두 번째가 높아요'], ['lo', '두 번째가 낮아요']]; }
  else if (Q.ch) { body = '<p>이 화음은 밝게 들리나요, 슬프게 들리나요?</p>'; ch = [['maj', '밝은 소리'], ['min', '슬픈 소리']]; }
  else if (Q.seq) body = '<p>들려준 세 음을 차례로 따라 쳐요.</p>'; else body = `<p>${Q.ref ? '먼저 도, 그다음 문제 소리예요. ' : ''}어느 건반 소리일까요? 반짝이는 건반 중에서 눌러요.</p>`;
  c.innerHTML = `<h3>${G.t}</h3>${body}<div class="ch" id="qc"></div><div class="row">${G.id[0] == 'e' ? `<button class="bt sm" id="qa">${ic('ear')}다시 듣기</button>` : ''}<span class="dots">${Array.from({ length: 10 }, (_, j) => `<i class="${j < qi ? 'y' : ''}"></i>`).join('')}</span></div>`;
  const qc = $('qc'); if (ch) for (const it of shuffle(ch)) { const [k, lab] = Array.isArray(it) ? it : [it, it]; const b = h('button', '', lab, () => { if (busy) return; const r = (Q.ans ?? Q.a) == k; b.classList.add(r ? 'y' : 'n'); answer(r); }); b.dataset.ok = (Q.ans ?? Q.a) == k ? 1 : 0; qc.append(b); } else qc.remove();
  if (Q.keys) { Q.keys.forEach(m => guide.add(m)); showKeys(Q.keys[0] - 1, Q.keys[Q.keys.length - 1] + 1); } else if (Q.m != null) showKeys(Q.clef == 'b' ? 43 : 60, Q.clef == 'b' ? 64 : 79); else if (Q.seq) showKeys(57, 72);
  if ($('qa')) $('qa').onclick = () => playQ(); if (G.id[0] == 'e') setTimeout(playQ, 350); A.place();
}
/* 문제 소리 들려주기(건반도 함께 움직임) */
function playQ() {
  snd.on(); const at = (m, d, v = .65) => setTimeout(() => { snd.hit(m, v, 0, 'q'); press(m, 'A'); setTimeout(() => { snd.up(m, 0, 'q'); release(m); }, 520); }, d);
  if (Q.two) { at(Q.two[0], 0); at(Q.two[1], 750); } else if (Q.ch) Q.ch.forEach(m => at(m, 0, .5)); else if (Q.seq) Q.seq.forEach((m, i) => at(m, i * 650)); else if (Q.ref) { at(60, 0); at(Q.m, 900); } else at(Q.m, 0);
}
function answer(r, m) {
  if (r) { busy = 1; if (!tried) ok1++; snd.fx.ok(); if (m != null) burst(m, 'A', '맞아요'); else toast('맞아요!', 900); setTimeout(() => { qi++; if (qi < 10) ask(); else done(); }, 900); }
  else { tried = 1; snd.fx.no(); if (m != null && Q.m != null) { const s = Q.m % 12 == m % 12 ? (m < Q.m ? '이름은 맞아요! 한 옥타브 위예요' : '이름은 맞아요! 한 옥타브 아래예요') : keyX(Q.m) > keyX(m) ? '조금 더 오른쪽(높은 쪽)이에요' : '조금 더 왼쪽(낮은 쪽)이에요'; toast(s); } else if (Q.seq) { toast('다시 들어 볼까요?'); setTimeout(playQ, 700); } else toast('한 번 더 들어 봐요'); }
}
function done() {
  const best = A.D.quiz[G.id] || 0; if (ok1 > best) A.D.quiz[G.id] = ok1; delete A.D.qz; save(); A.ev && A.ev('quiz', { id: G.id, ok: ok1 }); snd.fx.star(); const t = G.id[0] == 'r' ? 'read' : 'ear';
  const d = modal(`<h2>${G.t}</h2><div class="big">${ok1} / 10</div><p style="text-align:center">${ok1 >= 9 ? '귀와 눈이 아주 밝아요!' : ok1 >= 6 ? '잘했어요. 한 번 더 하면 더 잘할 거예요.' : '처음엔 누구나 헷갈려요. 천천히 다시 해 봐요.'}</p><div class="bs"><button class="bt" id="q1">${ic('list')}목록</button><button class="bt g" id="q2">${ic('again')}한 판 더</button></div>`);
  $('q1').onclick = () => { close(); G = null; A.go('quiz'); tab = t; list(t); }; $('q2').onclick = () => { close(); qi = 0; ok1 = 0; ask(); }; d.querySelector('.x').onclick = () => { close(); G = null; A.go('quiz'); list(t); };
}
/* ---------- 소리 기억 놀이: 불빛과 소리로 들려준 차례대로 누르기. 두 음·건반 셋에서 시작해 맞힐 때마다 한 음씩 늘고, 건반도 다섯까지 늘어남. 두 번 잇달아 틀리면 한 음 줄여 줌. 옥타브는 안 따짐(도는 어디서 눌러도 도) ---------- */
const MEMK = [60, 62, 64, 65, 67]; let M = null;
const later = (f, ms) => { const k = M.tok; setTimeout(() => { if (M && M.tok == k) f(); }, ms); }; // 놀이를 나가면 남은 차례는 버림
const memPick = () => { const last = M.seq[M.seq.length - 1], p = MEMK.slice(0, M.pads).filter(m => m != last); return pick(p); }; // 바로 앞 음과는 다르게
const memMsg = (t, s) => { const e = $('mmg'); if (e) e.textContent = t; const bs = A.D.mem ? ` · 가장 길게 ${A.D.mem}음` : '', c = $('mmn'); if (c) c.textContent = `${M.seq.length}음${bs}`; A.top(G.t, s || `지금 ${M.seq.length}음${bs}`); };
function memPads() { guide.clear(); MEMK.slice(0, M.pads).forEach(m => guide.add(m)); Q = { keys: MEMK.slice(0, M.pads), mem: 1 }; showKeys(60, 67, .3); } // 도~솔 다섯 건반이 폰 세로에서도 한 화면에
function memStart() {
  M = { pads: 3, seq: [], step: 0, fails: 0, ph: 'wait', tok: (M ? M.tok : 0) + 1 }; M.seq = [pick(MEMK.slice(0, 3))]; M.seq.push(memPick()); memPads();
  const c = $('card'); c.classList.add('on'); c.innerHTML = `<h3>${G.t}</h3><p id="mmg"></p><div class="row"><button class="bt bx" id="qa">${ic('ear')}다시 듣기</button><span class="cnt" id="mmn"></span></div>`;
  $('qa').onclick = () => { if (M.ph != 'show') memShow(); }; memMsg('잘 듣고 똑같은 차례로 눌러요'); later(memShow, 800); A.place();
}
function memShow() {
  snd.on(); M.ph = 'show'; M.step = 0; memMsg('잘 들어 봐요');
  M.seq.forEach((m, i) => later(() => { snd.hit(m, .65, 0, 'q'); press(m, 'A'); setTimeout(() => { snd.up(m, 0, 'q'); release(m); }, 420); }, 300 + i * 650));
  later(() => { M.ph = 'in'; memMsg('이제 눌러요'); }, 300 + M.seq.length * 650);
}
function memIn(m) {
  if (!M || M.ph != 'in') return; const w = M.seq[M.step];
  if (m % 12 == w % 12) { burst(m, 'A', ''); if (++M.step < M.seq.length) return;
    M.ph = 'wait'; M.fails = 0; if (M.seq.length > (A.D.mem | 0)) { A.D.mem = M.seq.length; save(); } snd.fx.ok(); memMsg(`맞았어요! 이제 ${M.seq.length + 1}음`);
    const p = Math.min(MEMK.length, 3 + Math.floor((M.seq.length - 1) / 2)); if (p != M.pads) { M.pads = p; memPads(); } M.seq.push(memPick()); later(memShow, 1300); return; } // 다음 줄이 네 음이면 건반 넷, 여섯 음이면 다섯
  M.ph = 'wait'; snd.fx.no(); if (++M.fails >= 2 && M.seq.length > 2) { M.seq.pop(); M.fails = 0; } memMsg('다시 들어 봐요'); later(memShow, 1300);
}
