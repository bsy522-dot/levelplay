// 낱말 건지기: 해 지는 부두 앞바다에 낱말이 떠다닌다. 들은(또는 뜻에 맞는) 낱말을 손가락으로 끌어 위 카드에 올려놓는다.
// 때를 맞출 일은 없다 — 낱말은 고를 때까지 그 자리에서 기다린다
import { $, R, clamp, snd, say, shuffle, pick, canEn, hush } from './base.js';
import { ST, PPL, beamOn } from './town.js';
import { look, view, inp } from './rig.js';
import { panel, line, img } from './ui.js';
import { HB, hit, later, emit } from './hub.js';
import { LV, mark, pickWords } from './words.js';
import * as gd from './guide.js';
let ws = 0, on = 0, BE = null, cur = null, Q = [], wq = 0, idle = 0, dg = null;
const now = () => performance.now() / 1000;
const blank = w => { const ix = [...w.en].map((c, i) => /[a-z]/.test(c) ? i : -1).filter(i => i > 0), i = ix.length ? pick(ix) : 0; return { i, c: w.en[i] }; };
/* 문제: 들은 낱말 → 그림 / 그림 → 낱말 / 한국어 뜻 → 영어 / 빠진 글자 */
function make(lv) { if (!Q.length) Q = pickWords(lv, 12, w => !/\s/.test(w.en) || lv > 3); const w = Q.shift(), pics = LV[lv].filter(x => x.pic), md = HB.tut ? 'pic' : lv >= 2 && (wq % 3 == 2) && w.en.length >= 3 && !/\s/.test(w.en) ? 'spell' : lv <= 1 ? 'pic' : lv <= 3 ? (w.pic && R() < .5 ? 'word' : w.pic && lv == 2 ? 'pic' : 'hear') : 'mean'; wq++;
  if (md == 'spell') { const b = blank(w), al = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => c != b.c), opts = shuffle([b.c, ...shuffle(al).slice(0, 2)]); return { w, md, opts: opts.map(c => ({ t: c, ok: c == b.c })), cue: `${w.en.slice(0, b.i)}<u>_</u>${w.en.slice(b.i + 1)}<small>${w.ko}</small>`, say: w.en }; }
  const pool = (md == 'pic' ? pics : LV[lv]).filter(x => x.en != w.en && x.ko != w.ko && (md != 'pic' || x.pic != w.pic)), sp = pool.filter(x => x.pos == w.pos), ds = shuffle(sp.length >= 2 ? sp : pool).slice(0, 2), opts = shuffle([w, ...ds]).map(x => ({ t: md == 'pic' ? img(x.pic) : x.en, ok: x == w, w: x }));
  const cue = md == 'pic' ? `<span class="en">${w.en}</span><small>들리는 낱말의 그림을 건져요</small>` : md == 'word' ? `${img(w.pic)}<small>그림에 맞는 낱말을 건져요</small>` : md == 'hear' ? `<span class="hd">${canEn() ? '잘 들어 봐요' : w.ko}</span><small>${canEn() ? '들리는 낱말을 건져요' : '뜻에 맞는 낱말을 건져요'}</small>` : `${w.ko}<small>${w.pos ? '뜻에 맞는 영어를 건져요' : ''}</small>`;
  return { w, md, opts, cue, say: md == 'mean' ? '' : w.en }; }
const cueBox = () => $('cue').getBoundingClientRect();
/* 떠 있는 자리: 세 칸에 높낮이를 달리해 놓고 물결 따라 천천히 흔들린다 */
const home = (i, t) => { const w = BE.clientWidth, h = BE.clientHeight, low = h < 260; return { x: w * (i + .5) / 3 + Math.sin(t * .7 + i * 2.1) * w * .012, y: h * (low ? .5 : [.56, .7, .5][i]) + Math.sin(t * 1.3 + i * 1.7) * 7, a: Math.sin(t * 1.1 + i * 2) * 3 }; };
function spawn() { const q = make(HB.tut ? 1 : HB.lv), els = q.opts.map((o, i) => { const e = document.createElement('div'); e.className = 'nt'; e.innerHTML = o.t; const n = o.t.replace(/<[^>]*>/g, '').length; if (n == 1) e.style.fontSize = '40px'; if (!o.t.includes('<img') && n > 6) e.style.fontSize = Math.max(14, Math.min(21, Math.floor((Math.min(innerWidth, 560) * .31 - 14) / (n * .6)))) + 'px';
    e.onpointerdown = ev => { snd.on(); if (!cur || cur.res || cur.els[i] != e || e.classList.contains('no')) return; ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch { /* 시험용 손가락 */ } const b = e.getBoundingClientRect(); dg = { i, ox: b.left + b.width / 2 - ev.clientX, oy: b.top + b.height / 2 - ev.clientY, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY }; e.classList.add('up'); snd.pop && snd.pop(); idle = 0; };
    e.onpointermove = ev => { if (dg && dg.i == i) { dg.x = ev.clientX; dg.y = ev.clientY; $('cue').classList.toggle('rdy', over()); } };
    e.onpointerup = e.onpointercancel = () => { if (!dg || dg.i != i) return; const ok = over(), far = Math.hypot(dg.x - dg.x0, dg.y - dg.y0); dg = null; e.classList.remove('up'); $('cue').classList.remove('rdy'); if (ok) resolve(i); else if (far < 12) idle = 99; };
    BE.appendChild(e); return e; }); cur = { q, els, ts: now(), res: 0, P: q.opts.map((_, i) => ({ x: BE.clientWidth * (i + .5) / 3, y: BE.clientHeight + 70, a: 0 })) }; $('cue').querySelector('p').innerHTML = q.cue; if (q.say) later(() => cur && cur.q == q && say(q.say), 120); idle = 0; }
/* 카드에 닿았나: 눕힌 화면처럼 카드가 가까워도 손가락 반 마디(36px)는 끌어 올려야 한다 */
const over = () => dg && dg.y0 - dg.y > 36 && dg.y + dg.oy < cueBox().bottom + 46;
function resolve(i) { const c = cur; if (!c || c.res) return; const o = c.q.opts[i], A = c.q.opts.findIndex(o => o.ok), b = cueBox(), x = b.left + b.width / 2, y = b.bottom + 64; if (o && c.els[i].classList.contains('no')) return;
  /* 틀리면 그 낱말만 흐려져 물로 돌아가고, 나머지에서 다시 고른다 */
  if (!o || !o.ok) { if (o) c.els[i].classList.add('no'); c.tried = (c.tried || 0) + 1; if (c.tried == 1) { ws++; mark(c.q.w.en, false); Q.splice(2, 0, c.q.w); } gd.grade(0, x, y, { en: 'Try again', ko: '다시 골라 봐요' }); if (c.q.say) later(() => cur == c && !c.res && say(c.q.say), 700); idle = 0; return; }
  c.res = 1; c.t = now(); c.els[i].classList.add('ok'); gd.grade(c.tried || c.help ? 1 : 2, x, y, c.tried || c.help ? { en: 'Good!', ko: '맞아요!' } : {}); if (!c.tried) { mark(c.q.w.en, true); ws = 0; } emit('note', { md: c.q.md, first: !c.tried, help: !!c.help });
  const p = $('cue').querySelector('p'), u = p.querySelector('u'); if (u) { u.textContent = o.t; u.className = 'in'; } if (c.q.md != 'pic') later(() => say(c.q.w.en), 250);
  c.els.forEach((e, j) => j != i && e.classList.add('gone')); gd.SK.did('beat'); if (hit()) on = 0; later(() => { c.els.forEach(e => e.remove()); if (cur == c && on) spawn(); }, 1250); }
const kd = e => { if (!on || !cur) return; const c = e.key.toLowerCase(); let i = { '1': 0, '2': 1, '3': 2 }[c]; if (cur.q.md == 'spell' && /^[a-z]$/.test(c)) i = cur.q.opts.findIndex(o => o.t == c); if (i == null || i < 0) return; e.preventDefault(); resolve(i); };
export default {
  id: 'beat', name: '낱말 건지기',
  start() { look(ST.pier.cam, null); beamOn(.16); for (const k in PPL) PPL[k].G.visible = false; inp.h = null; panel(null); line(''); BE = $('beat'); BE.innerHTML = ''; BE.classList.add('on'); $('cue').classList.add('on'); Q = []; wq = 0; ws = 0; cur = null; dg = null; on = 1; view.T = 60; addEventListener('keydown', kd); $('cag').onclick = () => { snd.on(); cur && say(cur.q.w.en); }; $('csl').onclick = () => { snd.on(); cur && say(cur.q.w.en, 1); }; spawn(); },
  stop() { on = 0; if (!BE) return; removeEventListener('keydown', kd); BE.classList.remove('on'); BE.innerHTML = ''; $('cue').classList.remove('on', 'rdy'); beamOn(0); cur = null; dg = null; BE = null; hush(); },
  tick(dt) { if (!BE || !cur) { gd.aim(null); return; } const t = now(), c = cur, r = BE.getBoundingClientRect(), b = cueBox(), A = c.q.opts.findIndex(o => o.ok); idle += dt;
    c.els.forEach((e, i) => { const p = c.P[i], held = dg && dg.i == i, done = c.res && i == A, h = held ? { x: dg.x + dg.ox - r.left, y: dg.y + dg.oy - r.top, a: 0 } : done ? { x: b.left + b.width / 2 - r.left, y: b.bottom + 8 - r.top, a: 0 } : home(i, t), k = held ? 1 : 1 - Math.exp(-dt * 7); p.x += (h.x - p.x) * k; p.y += (h.y - p.y) * k; p.a += (h.a - p.a) * Math.min(1, k); e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) rotate(${p.a.toFixed(1)}deg)${held ? ' scale(1.08)' : ''}`; });
    /* 손 그림: 처음 몇 번은 끌어 올리는 시늉을 후보마다 차례로, 두 번 틀렸거나 배우기면 정답을 */
    if (c.res || dg || t < c.ts + .9) { gd.aim(null); return; } const show = HB.tut || ws >= 2 || c.tried > 1 || idle > 14, L = c.els.map((e, i) => i).filter(i => !c.els[i].classList.contains('no')); if (show) c.help = HB.tut ? 0 : 1; if (!show && !gd.SK.novice('beat') && idle < 7) { gd.aim(null); return; }
    const i = show ? A : L[Math.floor(t * .7) % L.length], p = c.P[i]; gd.aim({ x: r.left + p.x, y: r.top + p.y, hand: 'drag', to: { x: b.left + b.width / 2, y: b.bottom + 14 }, noArrow: !show, lab: '이거예요' }, t); },
  snap() { return BE ? {} : undefined; }, get cur() { return cur; }, tap: i => resolve(i) };
