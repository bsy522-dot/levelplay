// 한글 마을: 첫 화면·놀이 고르기·수준 고르기·저장·이어 하기·화면 틀을 맡는다. 놀이마다 따로 파일(write·sori·jitgi·mal·keys·story)
import { snd, clamp } from '../jip/base.js';
import * as W from './world.js';
import { $, IC, toast, sheet, shut, sheetOn, hand, voice, starRow, cancelLater } from './ui.js';
import { glyph } from './strokes.js';
import * as GD from './guide.js';
import { ink } from './brush.js';
import { Q, seen as mSeen, grantOld, gifts, tick as gTick, wire as mWire, info as gInfo } from './mission.js'; import { autosave } from '../_common/quest.js?v=2';
import write from './write.js'; import sori from './sori.js'; import jitgi from './jitgi.js'; import mal from './mal.js'; import keys from './keys.js'; import story from './story.js';
const KEY = 'hangeulVillage', TEST = /[?&]t=1/.test(location.search), SAVE = !TEST || /[?&]save/.test(location.search), MODES = { write, sori, jitgi, mal, keys, story };
/* ---------- 저장: 깨져 있어도 새로 시작해 열린다 ---------- */
const fresh = () => ({ v: 1, st: {}, made: [], hung: [], cur: null, opt: { vo: 1, snd: 1 }, tut: 0, gs: {} });
let P = (() => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'), f = fresh(); if (!s || s.v != 1) return f; const ob = o => o && typeof o == 'object' && !Array.isArray(o), ws = a => Array.isArray(a) ? a.filter(w => typeof w == 'string' && w.length < 12).slice(-20) : [];
  if (ob(s.st)) for (const [k, n] of Object.entries(s.st)) if (+n >= 1 && +n <= 3) f.st[k] = Math.round(+n);
  const pt = q => Array.isArray(q) && q.length == 2 && q.every(n => typeof n == 'number' && n > -1 && n < 2), num = n => typeof n == 'number' && isFinite(n) && Math.abs(n) < 1e4, okS = o => ob(o) && Object.keys(o).length < 8 && Object.values(o).every(v => num(v) || Array.isArray(v) && v.length < 40 && v.every(q => num(q) || Array.isArray(q) && q.length < 400 && q.every(pt)));
  f.made = ws(s.made); f.hung = Array.isArray(s.hung) ? s.hung.filter(st => Array.isArray(st) && st.length < 30 && st.every(q => Array.isArray(q) && q.length < 400 && q.every(pt))).slice(-7) : []; if (+s.best > 0 && +s.best < 1000) f.best = Math.round(+s.best); if (typeof s.name == 'string' && /^[가-힣]{1,6}$/.test(s.name)) f.name = s.name;
  // 하던 자리: 놀이·수준·몇 번째 + 그 판의 문제 목록(it)과 쓰던 획 같은 걸음(s). 모양이 틀리면 버리고, 놀이가 받아 보다 틀리면 수준 고르기로
  if (ob(s.cur) && typeof s.cur.m == 'string' && /^(write|sori|jitgi|mal|keys|story)$/.test(s.cur.m)) { const c = s.cur; f.cur = { m: c.m, lv: Math.max(0, Math.min(9, ~~c.lv)), i: Math.max(0, Math.min(40, ~~c.i)) }; if (Array.isArray(c.it) && c.it.length <= 40 && c.it.every(x => typeof x == 'string' && x.length < 40)) f.cur.it = c.it; if (okS(c.s)) f.cur.s = c.s; if (c.fin) f.cur.fin = 1; }
  if (ob(s.opt)) f.opt = { vo: s.opt.vo ? 1 : 0, snd: s.opt.snd === 0 ? 0 : 1 }; f.tut = s.tut ? 1 : 0; if (ob(s.gs)) for (const [k, n] of Object.entries(s.gs)) if (k.length < 24 && +n >= 0 && +n < 1000) f.gs[k] = Math.round(+n); return f; } catch { } return fresh(); })();
const save = () => { P.gs = GD.seen; if (SAVE) try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
const total = () => Object.values(P.st).reduce((a, b) => a + (+b || 0), 0);
let mode = null, ratio = .58, playing = 0;

/* ---------- 놀이가 쓰는 도구 ---------- */
const A = {
  get P() { return P; }, save, W, TEST,
  done(k, s) { const b = P.st[k] || 0; if (s > b) P.st[k] = s; save(); pg(); W.lampsOn(Math.min(7, Math.floor(total() / 6))); GD.stars(s, ...lastAt); },
  // 손맛: 잘했을 때 그 자리에 '딱!'과 소리(v 2 딱 · 1 좋아요), 틀리면 연속만 끊긴다
  good(p, v = 2, o) { const q = at(p); if (q) lastAt = q; GD.good(...(q || lastAt), v, o); }, miss: () => GD.miss(),
  stars: k => P.st[k] || 0,
  cur(m, lv, i, it) { if (A.tut) return; P.cur = { m, lv, i }; if (it) P.cur.it = it; save(); }, tut: null, it: null,
  step(s) { if (A.tut || !P.cur || !s) return; P.cur.s = s; save(); }, // 한 걸음(획 하나·글자 하나)마다 그 자리를 저장
  take() { const r = A.it; A.it = null; return r; }, // 이어 하기로 들어올 때 받은 목록·걸음
  hot(m, n) { const c = P.cur; return c && c.m == m ? Math.min(n - 1, c.lv + (c.fin ? 1 : 0)) : 0; },
  helped: g => GD.followed(g), ev: (t, d) => { try { mSeen(t, d); } catch (e) { console.warn(e); } }, paused: () => Q.isOpen,
  top(t, s = '') { $('tt').firstElementChild.textContent = t; $('tt').lastElementChild.textContent = s; },
  panel(html, r = .58) { ratio = r; const e = $('pin'); e.innerHTML = html; $('panel').classList.remove('off'); layout(); return e; },
  say(t, sp) { bub.t = t; bub.on = 1; bub.k = performance.now(); $('bub').textContent = t; $('bub').classList.add('on'); if (sp !== false) voice.say(sp || t); },
  hush() { bub.on = 0; $('bub').classList.remove('on'); },
  snd, hand, toast, voice, layout: () => layout(),
  // 수준 고르기 판: L=[{n,why,k(진행 열쇠들)}]
  levels(m, L, pick, hot = 0) {
    cancelLater();
    const row = (q, i) => { const ks = q.k || [], got = ks.filter(k => P.st[k]).length; return `<button data-a="${i}" class="${i == hot ? 'hot' : ''}"><span class="n">${i + 1}</span><span><b>${q.n}</b><small>${q.why}</small></span><i>${i == hot ? '<em class="gob" data-gd="" data-in="1">이것부터</em>' : ''}${ks.length ? got + '/' + ks.length : ''}</i></button>`; };
    sheet(`<div class="dan"></div><div class="in"><h2>${m.name}</h2><p>${m.why}</p><div class="lv">${L.map(row).join('')}</div><div class="bs" style="margin-top:12px"><button class="bt o" data-a="x">${IC.back}다른 놀이</button></div></div>`, a => { if (a == 'x') { shut(); home(); return; } shut(); pick(+a); });
  },
  // 다 끝났을 때: 별과 다음 일
  finish(s, msg, next, again) { if (A.tut) return tutDone(s); if (P.cur) { P.cur.fin = 1; delete P.cur.s; save(); } snd.great(); W.cheer(); sheet(`<div class="dan"></div><div class="in" style="text-align:center"><h2>${msg}</h2>${starRow(s)}<div class="bs" style="margin-top:10px">${again ? `<button class="bt o" data-a="a">${IC.again}다시</button>` : ''}<button class="bt" data-a="l"${next ? '' : ' data-gd="다른 수준"'}>수준 고르기</button>${next ? `<button class="bt g" data-a="n" data-gd="다음">${IC.next}다음</button>` : ''}</div></div>`, a => { shut(); if (a == 'n') next(); else if (a == 'a') again(); else if (a == 'l' || a == 'x') mode?.levels(); }); },
  go: (id, lv, i) => start(id, lv, i)
};
const bub = { on: 0, t: '', k: 0 };
let lastAt = [innerWidth / 2, innerHeight / 2]; const at = p => !p ? null : Array.isArray(p) ? p : p.getBoundingClientRect ? (r => [r.left + r.width / 2, r.top - 12])(p.getBoundingClientRect()) : null;
const pg = () => { $('pg').innerHTML = `<span style="color:#e2a32c">${IC.star}</span>${total()}`; };

/* ---------- 화면 틀: 세로는 아래 판, 가로·큰 화면은 오른쪽 판 ---------- */
function layout() {
  const w = innerWidth, h = innerHeight, side = w > h * 1.05 && w >= 600; document.body.classList.toggle('side', side); const st = document.documentElement.style;
  const tb = playing ? ($('top').getBoundingClientRect().bottom || 56) : 0; // 위 막대 밑까지는 장면이 가려진다
  if (playing) { if (side) { const pw = Math.round(clamp(w * .52, 360, 620)); st.setProperty('--pw', pw + 'px'); W.setRect(0, 0, w - pw, h, tb); } else { const ph = Math.round(clamp(h * ratio, 330, h - 168)); st.setProperty('--ph', ph + 'px'); W.setRect(0, 0, w, h - ph, tb); } }
  else W.setRect(0, 0, w, h);
  st.setProperty('--cbx', W.rect.x + 10 + 'px'); st.setProperty('--cby', W.rect.y + W.rect.h - 44 + 'px');
  mode?.resize?.();
}
addEventListener('resize', () => setTimeout(layout, 30));

/* ---------- 첫 화면 ---------- */
const MENU = [['write', '쓰기', '붓으로 한 획씩 바르게 쓰기'], ['sori', '소리', '입 모양 · 하늘 땅 사람'], ['jitgi', '글자 짓기', '조각 맞춰 물건 만들기'], ['mal', '낱말·문장', '이름표 · 띄어쓰기 · 맞춤법'], ['keys', '자판', '두벌식 타자 연습']];
function home() {
  stop(); GD.reset(); playing = 0; W.view('home'); $('hud').classList.add('off'); $('panel').classList.add('off'); $('menu').classList.remove('off'); A.hush(); hand.hide(); layout();
  // 첫 자리: 처음 온 사람은 '첫 판 배우기', 첫 판을 마쳤거나 이미 하던 놀이가 있으면 '이어서 하기'(첫 판은 설정에서 다시 할 수 있다)
  const c = P.cur && MODES[P.cur.m], one = !P.tut && !c ? ['first', '첫 판 배우기', '처음이면 여기부터 · 손길 네 가지'] : ['go', '이어서 하기', where(P.cur)];
  $('menu').querySelector('.m').innerHTML = `<button data-m="${one[0]}" class="w1">${IC.first}<span><b>${one[1]}</b><small>${one[2]}</small></span></button><button data-m="pick">${IC.pick}<span><b>놀이 고르기</b><small>쓰기 · 소리 · 짓기 · 낱말 · 자판</small></span></button><button data-m="story">${IC.book}<span><b>한글 이야기</b><small>세종과 훈민정음</small></span></button>`;
  const ms = document.createElement('div'); $('menu').querySelector('.m').append(ms); Q.strip(ms); // 미션 띠: 다음 미션과 메달 수
  setTimeout(() => { if (!playing) W.wave(2.5); }, 900); title();
}
// '이어서 하기' 밑줄: 어느 놀이의 어느 수준 몇 번째부터인지
function where(c) { const m = c && MODES[c.m]; if (!m) return '쓰기부터 차례로'; if (c.m == 'story') return `한글 이야기 · ${c.fin ? '처음' : c.i + 1 + '장'}부터`; const n = m.lvName?.(c.fin ? c.lv + 1 : c.lv); return n ? `${m.name} · ${n}${c.fin || !c.i ? '' : ` ${c.i + 1}번째`}부터` : `${m.name} · 하던 곳부터`; }
function resume() { const c = P.cur, m = c && MODES[c.m]; if (!m) return start('write'); if (c.fin) return m.lvName?.(c.lv + 1) ? start(c.m, c.lv + 1, 0) : start(c.m); start(c.m, c.lv, c.i, null, { it: c.it, s: c.s }); }
// 미션의 '하러 가기': 그 미션을 바로 할 수 있는 자리로. 같은 수준을 하던 중이면 하던 자리로
function goM(id, lv, o = {}) {
  if (id == 'home') { if (playing) home(); W.cheer(); return; }
  const c = P.cur; if (c && c.m == id && (id == 'story' || c.lv == lv) && !c.fin && !o.it) return start(id, c.lv, c.i, null, { it: c.it, s: c.s });
  start(id, lv, id == 'sori' && lv == 0 ? Math.max(0, [...'ㄱㄴㅁㅅㅇ'].findIndex(k => !P.st['s0:' + k])) : 0, null, o.it ? { it: o.it } : null);
}
// 놀이 고르기: 다섯 놀이가 한 판에. 하던 놀이(없으면 쓰기)에 '이것부터'
function pick() {
  const hot = P.cur && P.cur.m != 'story' ? P.cur.m : 'write', n = m => Object.keys(P.st).filter(k => k.startsWith(m)).length;
  sheet(`<div class="dan"></div><div class="in"><h2>놀이 고르기</h2><div class="lv gm">${MENU.map(([id, nm, s]) => `<button data-a="${id}" class="${id == hot ? 'hot' : ''}"><span class="n">${IC[id]}</span><span><b>${nm}</b><small>${s}</small></span><i>${id == hot ? '<em class="gob" data-gd="" data-in="1">이것부터</em>' : ''}</i></button>`).join('')}</div><div class="bs" style="margin-top:12px"><button class="bt o" data-a="x">${IC.back}첫 화면</button></div></div>`, a => { shut(); if (a != 'x' && MODES[a]) start(a); });
}
$('menu').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; snd.on(); snd.pop(); const m = b.dataset.m; if (m == 'first') tutGo(0); else if (m == 'pick') pick(); else if (m == 'go') resume(); else start(m); };
/* ---------- 첫 판 배우기: 붓 긋기 → 조각 옮기기 → 고르기 → 자판, 네 가지 손길을 '나비' 하나로 한 번씩 ---------- */
const TUT = [['write', 0, ['ㄴ'], '붓으로 ㄴ 쓰기'], ['jitgi', 0, ['나비'], '조각을 모아 나비 짓기'], ['sori', 4, [{ w: '나비', k: 'c' }], '나비의 첫소리 고르기'], ['keys', 1, ['나비'], '자판으로 나비 치기']];
function tutGo(n) {
  if (n >= TUT.length) { A.tut = null; P.tut = 1; save(); home(); return; }
  const [m, lv, it, t] = TUT[n]; start(m, lv, 0, { it, n }); A.top('첫 판 배우기', `${n + 1} / ${TUT.length} · ${t}`);
}
function tutDone(s) {
  const n = A.tut.n, last = n + 1 >= TUT.length; snd.great(); W.cheer(); A.hush();
  const dots = TUT.map((q, i) => `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;margin:0 4px;background:${i <= n ? 'var(--green)' : 'var(--line)'}"></span>`).join('');
  sheet(`<div class="dan"></div><div class="in" style="text-align:center"><h2>${last ? '첫 판 끝! 네 가지 손길을 다 해 봤어요' : '잘했어요!'}</h2>${starRow(3)}<div style="margin:6px 0">${dots}</div><p>${last ? '이제 무엇이든 골라 해 봐요. 나비가 평상 위에 있어요.' : `다음은 <b>${TUT[n + 1][3]}</b>`}</p><div class="bs" style="margin-top:10px"><button class="bt g" data-a="n" data-gd="${last ? '놀이 고르기' : '다음'}">${IC.next}${last ? '놀이 고르기' : '다음'}</button></div></div>`, () => { shut(); tutGo(n + 1); });
}
function start(id, lv, i, tut, rs) {
  const m = MODES[id]; if (!m) return; stop(); A.tut = tut || null; A.it = rs || null; GD.reset(); snd.on(); mode = m; playing = 1; $('menu').classList.add('off'); $('hud').classList.remove('off'); A.top(m.name); pg(); layout(); W.view(m.view || 'wide');
  if (lv == null) { A.it = null; return m.levels(); } try { m.start(A, lv, i); } catch (e) { console.warn('이어 하기 자리가 맞지 않아 수준 고르기로', e); P.cur = null; save(); try { m.stop?.(); } catch { } m.levels(); } A.it = null; // 저장된 자리가 틀려도 멈추지 않는다
}
function stop() { cancelLater(); A.tut = null; if (mode) { try { mode.stop?.(); } catch (e) { console.warn(e); } } mode = null; A.hush(); hand.hide(); shut(); document.querySelectorAll('.lab,.fly').forEach(e => e.remove()); }
for (const m of Object.values(MODES)) m.init?.(A);
$('back').onclick = () => { snd.pop(); if (Q.isOpen) { Q.shut(); return; } if (sheetOn()) { shut(); } stop(); home(); };
// 길잡이가 가리킬 곳: 열린 판의 단추 → 놀이 안의 다음 손길 → 첫 화면의 시작 단추
function aim() {
  if (Q.isOpen) { const p = Q.at(); if (p) return { x: p.x, y: p.y, lab: '', k: 'gift', arrow: 0 }; const n = document.querySelector('.qx-l .r.n em'); return n ? { el: n, lab: '', k: 'mgo', arrow: 0 } : null; } // 미션 축하 창의 단추 → 목록의 '하러 가기'
  if (sheetOn()) { const e = document.querySelector('#sheet.on [data-gd]'); return e ? { el: e, lab: e.dataset.gd, k: 'sheet', arrow: e.dataset.in ? 0 : 1, fx: e.dataset.in ? .38 : .5 } : null; }
  if (playing) { try { return mode?.next?.() || null; } catch (e) { console.warn(e); return null; } }
  const b = document.querySelector('#menu .w1');
  return b ? { el: b, lab: b.dataset.m == 'go' ? '이어서' : '여기부터', k: 'home', fx: .5, fy: .5 } : null;
}
const out = () => { try { if (parent !== window && parent.cG) { parent.cG(); return; } } catch { } location.href = '../../index.html'; };
$('exit').onclick = out;
$('vo').onclick = () => { P.opt.vo = voice.on = !voice.on ? 1 : 0; save(); vo(); toast(voice.on ? (voice.ok ? '목소리로 읽어 줘요' : '이 기기에는 한국어 목소리가 없어요. 글로 보여 줄게요') : '목소리를 껐어요'); };
const vo = () => { $('vo').innerHTML = voice.on ? IC.vo : IC.vox; };
$('opt').onclick = () => sheet(`<div class="dan"></div><div class="in"><h2>설정</h2><div class="bs" style="margin-top:12px;flex-direction:column"><button class="bt" data-a="v">${voice.on ? IC.vo + '목소리 켜짐' : IC.vox + '목소리 꺼짐'}</button><button class="bt" data-a="s">${snd.mute ? '효과음 꺼짐' : '효과음 켜짐'}</button><button class="bt" data-a="t">첫 판 다시 배우기</button><button class="bt o" data-a="r">처음부터 다시(기록 지우기)</button><button class="bt g" data-a="x">닫기</button></div></div>`, a => { if (a == 'v') { $('vo').onclick(); $('opt').onclick(); } else if (a == 's') { snd.mute = !snd.mute; P.opt.snd = snd.mute ? 0 : 1; save(); $('opt').onclick(); } else if (a == 't') { shut(); tutGo(0); } else if (a == 'r') { P = fresh(); for (const k in GD.seen) delete GD.seen[k]; save(); if (SAVE) { try { localStorage.removeItem('msn_hangeul'); } catch { } location.reload(); return; } W.clearTable(); W.lampsOn(0); shut(); toast('기록을 지웠어요'); home(); } else shut(); }); // 기록을 지우면 메달도 함께
$('exit').innerHTML = IC.exit; $('opt').innerHTML = IC.gear; $('back').innerHTML = IC.back;

/* ---------- 제목: 붓으로 한 획씩 써지는 '한글 마을' ---------- */
let tAnim = null; function title() {
  const c = $('ttl'), x = c.getContext('2d'), L = [['한', 8], ['글', 160], ['마', 345], ['을', 497]], all = []; for (const [ch, ox] of L) for (const g of glyph(ch)) all.push(g.s.map(([a, b]) => [ox + a * 150, 30 + b * 150]));
  let t0 = performance.now(); cancelAnimationFrame(tAnim); const seal = () => { x.save(); x.translate(612, 236); x.rotate(-.08); x.fillStyle = '#cf4a2e'; x.beginPath(); x.roundRect(-34, -34, 68, 68, 8); x.fill(); x.fillStyle = '#fff8ea'; x.font = '900 25px BB'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('배움', 0, -11); x.fillText('마을', 0, 15); x.restore(); };
  const f = () => { const k = (performance.now() - t0) / 1000 * 9; x.clearRect(0, 0, 660, 300); all.forEach((s, i) => { if (i > k) return; const u = Math.min(1, k - i), n = Math.max(2, Math.round(s.length * u)), q = s.slice(0, n); if (u < 1) { const a = s[n - 1], b = s[Math.min(s.length - 1, n)], f = s.length * u - (n - 1); q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } ink(x, q, 27, { seed: i + 3 }); }); if (k > all.length + 1) seal(); if (k < all.length + 2 && !playing) tAnim = requestAnimationFrame(f); };
  document.fonts.load('900 25px BB').finally(f);
}

/* ---------- 매 장면 ---------- */
let last = performance.now();
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t; W.tick(dt); gTick(dt); if (!Q.isOpen) try { mode?.tick?.(dt); } catch (e) { console.error(e); } /* 미션 창이 열려 있으면 놀이는 멈춘다 */ hand.tick(dt); GD.tick(dt, aim());
  if (bub.on) placeBub();
  W.render(); requestAnimationFrame(frame);
}
// 말풍선은 아이 얼굴 옆(자리가 넓은 쪽)에 두고 꼬리가 얼굴을 가리킨다. 옆자리가 좁으면 머리 위에
function placeBub() {
  const b = $('bub'), r = W.rect, c = W.screen(W.headC()), tp = W.screen(W.headAt()), topY = ($('top')?.getBoundingClientRect().bottom || 60) + 6, bot = r.y + r.h - 48;
  const ok = c.z < 1 && c.x > r.x + 10 && c.x < r.x + r.w - 10 && c.y > r.y + 30 && c.y < r.y + r.h, hr = ok ? clamp(Math.abs(c.y - tp.y) * .8, 12, 90) : 0;
  const L = c.x - r.x - hr - 22, Rr = r.x + r.w - c.x - hr - 22, side = !ok ? '' : L >= Rr ? (L >= 110 ? 'r' : '') : (Rr >= 110 ? 'l' : '');
  b.style.maxWidth = Math.min(270, side ? (side == 'r' ? L : Rr) : r.w - 24) + 'px'; b.classList.toggle('r', side == 'r'); b.classList.toggle('l', side == 'l');
  const bw = b.offsetWidth, bh = b.offsetHeight; let x, y;
  if (side) { x = side == 'r' ? c.x - hr - 14 - bw : c.x + hr + 14; y = clamp(c.y - bh * .6, topY, Math.max(topY, bot - bh)); b.style.setProperty('--ty', clamp(c.y - y, 14, bh - 14) + 'px'); }
  else { const hx = ok ? c.x : r.x + r.w / 2; x = clamp(hx - bw / 2, r.x + 8, r.x + r.w - bw - 8); y = Math.max(topY, (ok ? tp.y : r.y + 120) - bh - 10); b.style.setProperty('--tx', clamp(hx - x, 16, bw - 16) + 'px'); }
  b.style.left = x.toFixed(0) + 'px'; b.style.top = y.toFixed(0) + 'px';
}
/* ---------- 시작 ---------- */
voice.on = P.opt.vo; snd.mute = !P.opt.snd; vo(); Object.assign(GD.seen, P.gs); GD.useSnd(snd);
// 폰이 그림판을 잃었다 되살리면 간판 글씨를 다시 그린다
document.querySelector('body>canvas')?.addEventListener('webglcontextrestored', () => { try { W.signDraw(); } catch { } });
for (const w of P.made.slice(-7)) W.place(w, null, 1); for (const h of P.hung.slice(-7)) W.hang(h); W.lampsOn(Math.min(7, Math.floor(total() / 6)));
document.fonts.load('900 80px BB').then(W.signDraw);
// 미션: 이미 해 둔 일 인정 → 받은 선물 입히기 → 나가거나 화면을 끌 때·8초마다 하던 걸음 저장
let pdn = 0; addEventListener('pointerdown', () => pdn = 1, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => pdn = 0, true);
mWire(goM, () => P, () => !!A.tut || pdn); grantOld(P); gifts(); autosave(() => { if (playing && mode?.snap) A.step(mode.snap()); });
W.view('home', 1); home(); requestAnimationFrame(frame);
window.__g = { W, A, get P() { return P; }, get mode() { return mode; }, V: W.V, toScreen: p => W.screen(p), start, home, layout, MODES, tutGo, GD, gd: () => GD.at(), pick, Q, goM, gift: gInfo, gifts, resume };
window.__ok = 1;
