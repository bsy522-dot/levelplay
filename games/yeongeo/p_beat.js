// 소리 박자: 해 지는 부두에서 북소리에 맞춰 낱말이 내려온다. 들은(또는 뜻에 맞는) 낱말이 줄에 닿을 때 톡
import { $, R, clamp, snd, say, shuffle, pick, canEn, hush } from './base.js';
import { ST, PPL, beamOn } from './town.js';
import { look, view, inp } from './rig.js';
import { panel, toast, line, img, ICO } from './ui.js';
import { HB, hit, later, emit } from './hub.js';
import { LV, WD, mark, pickWords } from './words.js';
import * as gd from './guide.js';
let ws = 0, on = 0, BE = null, P = 2.4, T0 = 0, k = -1, cur = null, nb = 0, Q = [], lineY = 0, lanes = 3, wq = 0, mode = '', key = null, idle = 0;
const now = () => performance.now() / 1000, bpm = lv => 84 + lv * 4, BAR = 4;
const blank = w => { const ix = [...w.en].map((c, i) => /[a-z]/.test(c) ? i : -1).filter(i => i > 0), i = ix.length ? pick(ix) : 0; return { i, c: w.en[i] }; };
/* 문제: 들은 낱말 → 그림 / 그림 → 낱말 / 한국어 뜻 → 영어 / 빠진 글자 */
function make(lv) { if (!Q.length) Q = pickWords(lv, 12, w => !/\s/.test(w.en) || lv > 3); const w = Q.shift(), pics = LV[lv].filter(x => x.pic), md = HB.tut ? 'pic' : lv >= 2 && (wq % 3 == 2) && w.en.length >= 3 && !/\s/.test(w.en) ? 'spell' : lv <= 1 ? 'pic' : lv <= 3 ? (w.pic && R() < .5 ? 'word' : w.pic && lv == 2 ? 'pic' : 'hear') : 'mean'; wq++;
  if (md == 'spell') { const b = blank(w), al = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(c => c != b.c), opts = shuffle([b.c, ...shuffle(al).slice(0, 2)]); return { w, md, opts: opts.map(c => ({ t: c, ok: c == b.c })), cue: `${w.en.slice(0, b.i)}<u>_</u>${w.en.slice(b.i + 1)}<small>${w.ko}</small>`, say: w.en }; }
  const pool = (md == 'pic' ? pics : LV[lv]).filter(x => x.en != w.en && x.ko != w.ko && (md != 'pic' || x.pic != w.pic)), sp = pool.filter(x => x.pos == w.pos), ds = shuffle(sp.length >= 2 ? sp : pool).slice(0, 2), opts = shuffle([w, ...ds]).map(x => ({ t: md == 'pic' ? img(x.pic) : x.en, ok: x == w, w: x }));
  const cue = md == 'pic' ? `<span class="en">${w.en}</span><small>들리는 낱말의 그림을 톡</small>` : md == 'word' ? `${img(w.pic)}<small>그림에 맞는 낱말을 톡</small>` : md == 'hear' ? `<span class="hd">${canEn() ? '잘 들어 봐요' : w.ko}</span><small>${canEn() ? '들리는 낱말을 톡' : '뜻에 맞는 낱말을 톡'}</small>` : `${w.ko}<small>${w.pos ? '뜻에 맞는 영어를 톡' : ''}</small>`;
  return { w, md, opts, cue, say: md == 'mean' ? '' : w.en }; }
const laneX = i => (i + .5) / lanes * BE.clientWidth;
function spawn(ts) { k++; const q = make(HB.tut ? 1 : HB.lv), els = q.opts.map((o, i) => { const e = document.createElement('div'); e.className = 'nt'; e.innerHTML = o.t; const n = o.t.replace(/<[^>]*>/g, '').length; if (!o.t.includes('<img') && n > 6) { const fs = Math.max(14, Math.min(19, Math.floor((innerWidth * .32 - 12) / (n * .6)))); e.style.fontSize = fs + 'px'; if (fs < 17) e.style.padding = '6px 4px'; } BE.appendChild(e); return e; }); cur = { q, els, ts, ta: ts + P, res: 0, t: 0, wt: HB.tut || k < 2 || ws >= 2 }; $('cue').querySelector('p').innerHTML = q.cue; if (q.say) later(() => cur && cur.q == q && say(q.say), 120); idle = 0; }
function resolve(i, t) { const c = cur; if (!c || c.res) return; const o = c.q.opts[i], dt = t - c.ta, x = laneX(i), y = BE.getBoundingClientRect().top + lineY, ok = o && o.ok, A = c.q.opts.findIndex(o => o.ok);
  /* 기다려 주는 문제에서 다른 칸을 누르면: 그 칸만 흐려지고 정답을 손이 가리키며 계속 기다린다 */
  if (o && !ok && c.wt) { if (c.els[i].classList.contains('no')) return; c.els[i].classList.add('no'); c.tried = 1; ws++; mark(c.q.w.en, false); gd.grade(0, x, y - 70, { en: 'Try again', ko: '다른 그림을 톡' }); return; }
  c.res = 1; c.t = t;
  if (ok) { const v = Math.abs(dt) <= .13 || c.wt && dt > 0 ? 2 : 1; c.els[i].classList.add('ok'); gd.grade(v, x, y - 70, v == 1 ? { en: 'Good!', ko: dt < 0 ? '맞아요! 줄에 닿을 때 누르면 Perfect' : '조금 늦었어요' } : {}); mark(c.q.w.en, true); idle = 0; ws = 0; emit('note', { md: c.q.md, first: !c.tried, help: !!c.help }); flash(i, 1); if (c.q.md != 'pic' && c.q.md != 'spell' && HB.lv >= 4) say(c.q.w.en); if (!HB.tut || 1) { gd.SK.did('beat'); if (hit()) { stop(); } } }
  else { gd.grade(0, x, y - 70, { en: o ? 'Try again' : 'Miss', ko: `정답: ${c.q.w.en} = ${c.q.w.ko}` }); c.els[A] && c.els[A].classList.add('ok'); if (i != null && c.els[i]) c.els[i].classList.add('no'); mark(c.q.w.en, false); ws++; Q.splice(2, 0, c.q.w); flash(A, 0); }
  for (const [j, e] of c.els.entries()) if (j != i && j != A) e.classList.add('gone'); }
const flash = (i, ok) => { const p = BE.querySelectorAll('.pad')[i]; if (p) { p.classList.add('dn'); later(() => p.classList.remove('dn'), 160); } void ok; };
function sched(t) { const b = 60 / bpm(HB.tut ? 1 : HB.lv); while (T0 + nb * b < t + .15) { const at = T0 + nb * b - t, n = nb % 8; if (at > -.05) { if (n % 4 == 0) snd.kick(Math.max(0, at)); if (n % 4 == 2) snd.snare(Math.max(0, at)); snd.hat(Math.max(0, at)); const sc = [262, 330, 392, 330, 294, 349, 440, 349]; if (n % 2 == 0) snd.note(sc[(nb >> 1) % 8] / 2, Math.max(0, at), .05, .3); } nb++; } }
function stop() { on = 0; }
const tap = (x, t) => { if (!cur || cur.res || !BE) return; const i = clamp(Math.floor(x / BE.clientWidth * lanes), 0, lanes - 1); if (t < cur.ts + .25) return; resolve(i, t); };
const kd = e => { if (!on || !cur) return; const c = e.key.toLowerCase(); let i = { '1': 0, '2': 1, '3': 2, arrowleft: 0, arrowdown: 1, arrowright: 2 }[c]; if (cur.q.md == 'spell' && /^[a-z]$/.test(c)) i = cur.q.opts.findIndex(o => o.t == c); if (i == null || i < 0) { if (cur.q.md == 'spell' && /^[a-z]$/.test(c)) resolve(-1, now()); return; } e.preventDefault(); resolve(i, now()); };
export default {
  id: 'beat', name: '소리 박자',
  start() { look(ST.pier.cam, null); beamOn(.16); for (const k in PPL) PPL[k].G.visible = false; inp.h = null; panel(null); line(''); BE = $('beat'); BE.innerHTML = `<div class="hl"></div>${[0, 1, 2].map(i => `<div class="pad" style="left:${i / 3 * 100 + 1.5}%;width:${100 / 3 - 3}%">${i + 1}</div>`).join('')}${[1, 2].map(i => `<div class="ln" style="left:${i / 3 * 100}%"></div>`).join('')}`; BE.classList.add('on'); $('cue').classList.add('on');
    lineY = BE.clientHeight - 96 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe')) || 0); BE.querySelector('.hl').style.top = lineY - 3 + 'px'; const b = 60 / bpm(HB.tut ? 1 : HB.lv); P = BAR * b * (HB.tut ? 1.6 : HB.lv <= 2 ? 1.25 : 1); Q = []; wq = 0; ws = 0; k = -1; cur = null; nb = 0; T0 = now() + 1.4; on = 1; view.T = 60;
    BE.onpointerdown = e => { snd.on(); tap(e.clientX - BE.getBoundingClientRect().left, now()); }; addEventListener('keydown', kd); $('cag').onclick = () => { snd.on(); cur && say(cur.q.w.en); }; $('csl').onclick = () => { snd.on(); cur && say(cur.q.w.en, 1); }; $('cue').querySelector('p').innerHTML = `Ready<small>북소리에 맞춰 줄에 닿을 때 톡</small>`; },
  stop() { on = 0; if (!BE) return; removeEventListener('keydown', kd); BE.onpointerdown = null; BE.classList.remove('on'); BE.innerHTML = ''; $('cue').classList.remove('on'); beamOn(0); cur = null; BE = null; hush(); },
  tick(dt) { if (!BE) return; const t = now(); idle += dt; if (on) sched(t); const ts = T0 + 2 * 60 / bpm(HB.tut ? 1 : HB.lv); if (on && (!cur ? t >= ts : t >= cur.ta && (cur.res ? t >= cur.t + (cur.wt ? .45 : 0) : !cur.wt && t >= cur.ta + .32))) { if (cur && !cur.res) resolve(null, t); const b = 60 / bpm(HB.tut ? 1 : HB.lv), nx = cur ? cur.wt ? Math.max(cur.ta, T0 + Math.ceil((t - T0) / b) * b) : cur.ta : ts; if (cur) { const old = cur; later(() => old.els.forEach(e => e.remove()), 500); } if (on) spawn(nx); }
    if (!cur) { gd.aim(null); return; } const top = -40, A = cur.q.opts.findIndex(o => o.ok); cur.els.forEach((e, i) => { const tt = cur.res && (i == A || e.classList.contains('no')) ? Math.min(t, cur.t) : cur.wt && !cur.res ? Math.min(t, cur.ta) : t, y = top + (tt - cur.ts) / P * (lineY - top); e.style.transform = `translate(${laneX(i).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)${cur.res && i == A ? ' scale(1.12)' : ''}`; });
    /* 손은 늘 줄 위의 누를 자리에. 처음 배우기거나 두 번 연달아 틀렸으면 정답 칸(고리가 줄어들며 때를 알려 줌), 아니면 세 칸을 차례로 */
    if (cur.res || t < cur.ts + .3) { gd.aim(null); return; } const show = HB.tut || ws >= 2 || cur.tried || cur.wt && t > cur.ta + 1, r = BE.getBoundingClientRect(), left = cur.ta - t; if (show) cur.help = 1;
    if (!show) { const c = $('cag').getBoundingClientRect(); gd.aim({ x: c.left + c.width / 2, y: c.top + c.height / 2, hand: 'tap', noArrow: 1 }, t); return; }
    gd.aim({ x: r.left + laneX(A), y: r.top + lineY, ring: left > 0 ? 1 + left * 1.4 : null, r: 42, now: Math.abs(left) < .14 || left < 0, lab: HB.tut ? '줄에 닿을 때 톡' : '이거예요', noArrow: left < .5 && left > -.5, hand: 'tap' }, t); },
  snap() { return BE ? {} : undefined; }, get cur() { return cur; }, tap: i => { if (cur) resolve(i, now()); }, get P() { return P; } };
