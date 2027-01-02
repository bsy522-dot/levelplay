// 길잡이: 다음에 할 것 하나를 큰 화살표(이름표)와 손으로 가리킨다. 끌 일이면(to) 손이 끌어 옮기는 시늉을 되풀이한다 — 대신 해 주지는 않는다.
// 손맛: 잘 맞히면 그 자리에서 '딱!'·소리, 이어서 맞히면 'N번 연속', 다 하면 별이 위 별 칸으로 날아간다. 틀려도 벌은 없고 연속만 끊긴다.
import { $ } from './ui.js';
const HAND = '<svg viewBox="0 0 24 24"><path d="M8.5 13V4.2a1.7 1.7 0 0 1 3.4 0V10l5.3 1.1c1.5.3 2.3 1.3 2.1 2.9l-.7 4.2c-.4 2.3-1.7 3.6-4.2 3.6h-2.5c-1.7 0-2.9-.7-3.9-2.1l-3.3-4.8c-.9-1.4.8-2.9 2.1-1.9z" fill="#fff" stroke="#2b2420" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const box = document.createElement('div'); box.id = 'gd';
box.innerHTML = `<div id="gar"><b></b><svg viewBox="0 0 40 44"><path d="M14 3h12v19h9L20 41 5 22h9z"/></svg></div><svg id="grg" viewBox="-50 -50 100 100"><circle r="40"/></svg><div id="gh">${HAND}</div><div id="gcb"></div><div id="gpop"></div>`;
document.body.append(box);
const ar = $('gar'), arT = ar.firstChild, gh = $('gh'), rg = $('grg'), cb = $('gcb'), pop = $('gpop');
let idle = 9, help = '', shown = null, lab = null, side = '', T = 0, lastK = '', howT = 0;
export const seen = {}; // 손길마다 몇 번 따라 했는지 — 세 번이면 조용해진다
export const G = { combo: 0, best: 0, hit: 0 };
const vis = (e, on) => { const d = on ? 'block' : 'none'; if (e.style.display != d) e.style.display = d; };
// 손이 가리키는 자리를 누르면: 이 손길을 익힌 횟수를 세고, 정답 손짓(기다렸다 뜨는 것)은 그 문제 동안 계속 바로 뜨게
addEventListener('pointerdown', e => { idle = 0; if (shown && Math.hypot(e.clientX - shown.x, e.clientY - shown.y) < 50) { if (shown.k && !shown.to) seen[shown.k] = (seen[shown.k] || 0) + 1; if (shown.g) help = shown.g; lastK = shown.to ? shown.k : ''; } }, true);
// 끌지 않고 톡 누르기만 하면: 손이 가리키던 조각이면 이름표가 잠깐 바뀌며 끄는 시늉을 처음부터, 다른 조각이면 그 위에 글로
addEventListener('dragno', e => { const r = e.detail.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (shown?.to && ar.style.display == 'block' && Math.hypot(x - shown.x, y - shown.y) < 40) { howT = 2.2; T = 0; } else { pop.innerHTML = '<b class="g1">누른 채 끌어요</b>'; pop.style.left = Math.max(70, Math.min(innerWidth - 70, x)) + 'px'; pop.style.top = r.top - 16 + 'px'; pop.className = ''; void pop.offsetWidth; pop.className = 'on'; } });
addEventListener('dragok', () => { if (lastK) seen[lastK] = (seen[lastK] || 0) + 1; lastK = ''; });
addEventListener('keydown', () => { idle = 0; }, true);
export const hide = () => { vis(ar, 0); vis(gh, 0); vis(rg, 0); shown = null; };
/* c = { el 가리킬 요소 | x,y 화면 자리, lab 이름표, k 손길 이름(세 번 하면 조용), wait 이만큼 가만히 있어야 뜸(문제의 답), g 문제 이름(한 번 손을 따르면 그 문제 동안 바로 뜸), ring 때 맞추기 고리 배율(1이면 딱), to 끌어다 놓을 곳 [x,y]를 돌려주는 함수 } */
export function tick(dt, c) {
  T += dt; idle += dt; howT = Math.max(0, howT - dt); let x, y;
  if (c?.el) { if (!c.el.isConnected) c = null; else { const r = c.el.getBoundingClientRect(); if (!r.width && !r.height) c = null; else { x = r.left + r.width * (c.fx ?? .5); y = r.top + r.height * (c.fy ?? .5); } } }
  else if (c) { x = c.x; y = c.y; }
  if (!c || !(x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight)) return hide();
  const quiet = c.k && (seen[c.k] || 0) >= 3, wait = c.wait && help != c.g ? c.wait : quiet ? .6 : 0;
  if (idle < wait) return hide();
  const to = c.to && c.to(); shown = { x, y, k: c.k, g: c.g, to };
  let hx = x, hy = y, op = quiet ? .75 : 1; if (to) { const f = (T * .6) % 1, e = f < .15 ? 0 : f > .8 ? 1 : (f - .15) / .65, w = e * e * (3 - 2 * e); hx += (to[0] - x) * w; hy += (to[1] - y) * w; if (f > .9) op *= (1 - f) * 10; }
  vis(gh, 1); gh.style.transform = `translate(${(hx - 25).toFixed(1)}px,${(hy - 7).toFixed(1)}px)`; gh.style.opacity = op;
  vis(rg, c.ring != null); if (c.ring != null) { const s = Math.max(.5, c.ring) * (c.r || 30) / 40; rg.style.transform = `translate(${x - 50}px,${y - 50}px) scale(${s.toFixed(3)})`; rg.classList.toggle('now', Math.abs(c.ring - 1) < .18); }
  const showAr = !quiet && c.arrow !== 0; vis(ar, showAr); if (!showAr) return;
  const t = to && howT > 0 ? '누른 채 끌어요' : c.lab || ''; if (t != lab) { arT.textContent = lab = t; vis(arT, !!t); }
  const w = ar.offsetWidth, h = ar.offsetHeight, bob = Math.abs(Math.sin(T * 3.4)) * 10, up = c.up ?? 14;
  let s = y - h - up - bob < 58 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 0) ? (x > innerWidth / 2 ? 'l' : 'r') : '';
  if (s != side) { side = s; ar.className = s; }
  if (!s) { ar.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h - up - bob).toFixed(1)}px)`; const bw = arT.offsetWidth, l = x - bw / 2, dx = l < 4 ? 4 - l : l + bw > innerWidth - 4 ? innerWidth - 4 - l - bw : 0; arT.style.transform = dx ? `translateX(${dx.toFixed(0)}px)` : ''; } /* 이름표가 화면 밖으로 나가지 않게 */
  else { arT.style.transform = ''; const ww = ar.offsetWidth; ar.style.transform = s == 'l' ? `translate(${(x - ww - 22 - bob).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)` : `translate(${(x + 40 + bob).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`; }
}
export const at = () => shown && [Math.round(shown.x), Math.round(shown.y), ...(shown.to ? shown.to.map(Math.round) : [])]; // 시험용: 손이 가리키는 자리
/* 손맛 */
const T3 = ['딱!', '바로 그거예요!', '참 잘했어요!'];
let snd = null; export const useSnd = s => { snd = s; };
export function good(x, y, v = 2, o = {}) {
  if (v == 2) { G.hit++; G.combo++; G.best = Math.max(G.best, G.combo); } else G.combo = 0;
  if (snd && !o.mute) { if (v == 2) { const f = 520 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, G.combo - 1)] / 12); snd.tone(f, .07, .22, 'triangle', f); snd.tone(f * 1.5, .05, .18, 'sine', f * 1.5, .06); } else snd.tone(700, .06, .14, 'triangle', 700); }
  const showPop = !o.quiet || (v == 2 && G.combo > 2 && G.combo % 5 == 0);
  if (showPop && x != null) { pop.innerHTML = `<b class="g${v}">${o.t || (o.quiet && G.combo > 2 ? `${G.combo}번 연속!` : v == 2 ? T3[G.hit % 3] : '좋아요')}</b>`; pop.style.left = Math.max(70, Math.min(innerWidth - 70, x)) + 'px'; pop.style.top = Math.max(90, Math.min(innerHeight - 40, y)) + 'px'; pop.className = ''; void pop.offsetWidth; pop.className = 'on'; }
  if (G.combo > 2) { cb.textContent = `${G.combo}번 연속`; cb.className = ''; void cb.offsetWidth; cb.className = 'on'; } else cb.className = '';
}
export function miss() { G.combo = 0; cb.className = ''; }
export const followed = g => !!g && help == g; /* 이 문제에서 정답 손을 따라 눌렀는지 — 미션 '한 번에'는 스스로 맞힌 것만 */
export function reset() { help = ''; idle = 0; G.combo = 0; cb.className = ''; box.querySelectorAll('.gst').forEach(e => e.remove()); }
// 별이 그 자리에서 위 별 칸(#pg)으로 날아간다
export function stars(n, x, y) {
  const to = $('pg')?.getBoundingClientRect(); if (!to || !to.width || !n || $('hud')?.classList.contains('off')) return; x ??= innerWidth / 2; y ??= innerHeight / 2;
  for (let i = 0; i < n; i++) { const s = document.createElement('div'); s.className = 'gst'; s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" stroke="#b07a12" stroke-width="1" stroke-linejoin="round"/></svg>'; s.style.transform = `translate(${x - 15 + (i - (n - 1) / 2) * 30}px,${y - 15}px) scale(1.3)`; box.append(s);
    setTimeout(() => { s.style.transform = `translate(${to.left + 8}px,${to.top + 10}px) scale(.6)`; s.style.opacity = .4; }, 60 + i * 140);
    setTimeout(() => { s.remove(); const p = $('pg'); if (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } snd?.tone(880 * [1, 1.26, 1.5][i % 3], .05, .25, 'triangle', 880 * [1, 1.26, 1.5][i % 3]); }, 780 + i * 140); }
}
