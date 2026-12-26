// 길잡이: 다음에 만질 곳을 가리키는 화살표, 끌어 옮기는 손짓, 줄어드는 고리(지금 누르기), 칭찬 글·별·연속
import { $, clamp, SV, save, snd } from './base.js';
const box = document.createElement('div'); box.id = 'gd'; document.body.appendChild(box);
box.innerHTML = `<svg id="gl"><path id="gp"/><circle id="g0" r="40"/><circle id="g1" r="40"/></svg>
<div id="ga"><span></span><svg viewBox="0 0 56 62" width="56" height="62"><path d="M14 3h28a5 5 0 0 1 5 5v19h4.500a4 4 0 0 1 3 6.700L31 58.500a4 4 0 0 1-6 0L1.500 33.700A4 4 0 0 1 4.500 27H9V8a5 5 0 0 1 5-5z"/><path class="s" d="M14 14h28M14 21h28" /></svg></div>
<svg id="gh" viewBox="0 0 60 72" width="60" height="72"><path d="M20 5c4.600 0 7.400 2.800 7.400 7.400v16.800c1-2.700 3.700-3.700 6.400-2.800 1.900.6 3.200 1.900 3.700 3.700 1.900-1.400 3.700-1.900 5.600-.9 1.900.7 3 2.100 3.300 3.700 1.400-.7 3.200-.7 4.800.4 1.800 1.100 2.500 2.800 2.500 5.200v12c0 11.100-6.500 18.500-16.700 18.500-8.300 0-13-3.700-16.700-9.300L8.800 42c-1.900-2.800-1.900-5.600.9-7.400s5.600-.9 7.400.9l-4.600-5.600V12.400C12.500 7.800 15.300 5 20 5z"/></svg>
<div id="gpop"></div><div id="gcb"></div>`;
const ga = $('ga'), gl = $('gl'), gh = $('gh'), gp = $('gp'), g0 = $('g0'), g1 = $('g1'), pop = $('gpop'), gcb = $('gcb'), lab = ga.firstChild;
const vis = (e, on) => { const d = on ? '' : 'none'; if (e.style.display != d) e.style.display = d; };
export const SK = { novice: k => (SV.sk[k] || 0) < 3, did: k => { SV.sk[k] = (SV.sk[k] || 0) + 1; save(); } };
export const G = { n: 0, ok: 0, perfect: 0, combo: 0, best: 0, sum: 0 };
export const reset = () => { Object.assign(G, { n: 0, ok: 0, perfect: 0, combo: 0, best: 0, sum: 0 }); gcb.textContent = ''; gcb.className = ''; aim(null); };
/* c = { x, y, lab, hand:'tap'|'drag', to:{x,y}, ring(1 딱 맞음, 클수록 멀었음), now, quiet } */
/* 고르기 문제: 정답을 바로 알려 주지 않고 손이 후보를 차례로 짚는다(두 번 틀리면 정답을 가리킨다) */
export const sweep = (L, t, d = .9) => L.length ? L[Math.floor(t / d) % L.length] : null;
let lt = '';
export function aim(c, t = performance.now() / 1000) {
  G.at = c ? { x: c.x, y: c.y } : null;
  if (!c) { for (const e of [ga, gh, gp, g0, g1]) vis(e, 0); return; }
  const { x, y } = c, b = Math.abs(Math.sin(t * 3.8)) * 12, up = c.up ?? 34, side = c.side ?? (y - up < 120 ? 1 : 0);
  vis(ga, !c.noArrow); if (!c.noArrow) { const L = c.lab || ''; if (L != lt) { lab.textContent = lt = L; } vis(lab, !!L); ga.className = (side ? 'sd ' : '') + (c.now ? 'now' : ''); ga.style.transform = side ? `translate(${(x + up + b).toFixed(1)}px,${y.toFixed(1)}px) rotate(90deg)` : `translate(${x.toFixed(1)}px,${(y - up - b).toFixed(1)}px)`; }
  vis(g0, c.ring != null); vis(g1, c.ring != null); if (c.ring != null) { const r = c.r || 40; g0.setAttribute('cx', x); g0.setAttribute('cy', y); g0.setAttribute('r', r); g1.setAttribute('cx', x); g1.setAttribute('cy', y); g1.setAttribute('r', (r * clamp(c.ring, .2, 3.2)).toFixed(1)); g0.setAttribute('class', c.now ? 'now' : ''); g1.style.opacity = c.ring > 3 ? 0 : 1; }
  const h = c.hand; vis(gh, !!h); vis(gp, h == 'drag'); if (h) { let hx = x, hy = y, s = 1; const f = (t * .7) % 1; if (h == 'tap') s = 1 - .16 * Math.max(0, Math.sin(t * 6)); if (h == 'drag' && c.to) { const e = f < .15 ? 0 : f > .8 ? 1 : (f - .15) / .65, k = e * e * (3 - 2 * e); hx = x + (c.to.x - x) * k; hy = y + (c.to.y - y) * k; s = f < .12 || f > .86 ? .9 : .82; gh.style.opacity = f > .9 ? (1 - f) * 10 : 1; gp.setAttribute('d', `M${x} ${y}Q${(x + c.to.x) / 2} ${Math.min(y, c.to.y) - 60} ${c.to.x} ${c.to.y}`); } else gh.style.opacity = 1; gh.style.transform = `translate(${(hx - 20).toFixed(1)}px,${(hy - 6).toFixed(1)}px) scale(${s.toFixed(3)})`; }
}
aim(null);
/* 칭찬: v 2 딱·1 좋아요·0 다시 */
const T2 = ['Perfect!', 'Great!', 'Excellent!', 'Wonderful!'], K2 = ['딱 맞았어요', '바로 그거예요', '아주 잘했어요', '훌륭해요'];
export function grade(v, x, y, o = {}) { G.n++; G.sum += v; if (v) G.ok++; if (v == 2) { G.perfect++; G.combo++; G.best = Math.max(G.best, G.combo); } else if (v == 1) { G.combo++; G.best = Math.max(G.best, G.combo); } else G.combo = 0;
  const en = o.en || (v == 2 ? T2[G.perfect % 4] : v == 1 ? 'Good!' : 'Try again'), ko = o.ko || (v == 2 ? K2[G.perfect % 4] : v == 1 ? '좋아요' : '괜찮아요, 다시 해 봐요');
  pop.innerHTML = `<b class="v${v}">${en}</b><small>${ko}</small>${v ? [...Array(v == 2 ? 12 : 6)].map((_, i) => `<i style="--a:${i * (v == 2 ? 30 : 60)}deg;--d:${v == 2 ? 92 : 64}px"></i>`).join('') : ''}`; PA = { x: clamp(x, 100, innerWidth - 100), y: clamp(y, 110, innerHeight - 140), av: o.avoid, until: performance.now() + 1300 }; popTick(1); pop.className = ''; void pop.offsetWidth; pop.className = 'on';
  gcb.textContent = G.combo > 1 ? `${G.combo}번 연속` : ''; gcb.className = ''; if (G.combo > 1) { void gcb.offsetWidth; gcb.className = 'on'; }
  if (!o.quiet) { if (v == 2) { const f = 660 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, Math.max(0, G.combo - 1))] / 12); snd.note(f, 0, .12, .3); snd.note(f * 1.5, .07, .1, .35); } else if (v == 1) snd.note(700, 0, .1, .2); else snd.bad(); } }
/* 칭찬 글자가 말하는 사람 얼굴(avoid: 얼굴 칸을 돌려주는 함수)을 덮으면 얼굴 아래로, 자리가 없으면 위로 비켜 뜬다.
   화면(카메라)이 움직여도 떠 있는 동안 매 순간 다시 맞춘다 */
let PA = null;
export const popTick = (f = 0) => { if (!PA || !f && performance.now() > PA.until) return; let { x, y } = PA, b = null; try { b = PA.av && PA.av(); } catch { b = null; }
  if (b && Math.abs(x - (b.x + b.w / 2)) < 120 + b.w / 2 && Math.abs(y - (b.y + b.h / 2)) < 66 + b.h / 2) { y = b.y + b.h + 70; if (y > innerHeight - 110) y = b.y - 42; y = clamp(y, 70, innerHeight - 100); }
  pop.style.left = x + 'px'; pop.style.top = y + 'px'; };
export const stars = () => { const r = G.n ? G.sum / (G.n * 2) : 0; return r >= .8 ? 3 : r >= .55 ? 2 : 1; };
