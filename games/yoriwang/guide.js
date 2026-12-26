// 길잡이: 다음에 만질 곳을 가리키는 화살표, 줄어드는 고리(딱 맞을 때 누른다), 손짓, 익은 정도 막대, 붓기·불 눈금, 연속 점수와 별
import { $, clamp, mix, sm, PI } from './base.js';
const NS = 'http://www.w3.org/2000/svg', box = document.createElement('div'); box.id = 'gd'; document.body.insertBefore(box, $('tab'));
box.innerHTML = `<svg id="gs"><g id="dial"><path class="d0"/><path class="dz"/><path class="dn"/><path class="da"/></g><g id="rub"><ellipse rx="66" ry="44"/><path d="M58 -30 L72 -12 L48 -10 Z"/></g><g id="rg"><circle class="r0" r="38"/><circle class="r1" r="38"/></g></svg>
<div id="ar"><b></b><svg viewBox="0 0 60 66" width="60" height="66"><path d="M20 4h20a4 4 0 0 1 4 4v22h9a4 4 0 0 1 3 6.6L33.2 61a4.2 4.2 0 0 1-6.4 0L4 36.6A4 4 0 0 1 7 30h9V8a4 4 0 0 1 4-4z"/></svg></div>
<svg id="hd" viewBox="0 0 64 78" width="64" height="78"><path d="M22 6c5 0 8 3 8 8v17c1-3 4-4 7-3 2 .6 3.5 2 4 4 2-1.5 4-2 6-1 2 .8 3.3 2.3 3.6 4 1.5-.8 3.5-.8 5.200.4 1.9 1.2 2.7 3 2.7 5.6v13c0 12-7 20-18 20-9 0-14-4-18-10L10 45c-2-3-2-6 1-8s6-1 8 1l-5-6V14c0-5 3-8 8-8z"/></svg>
<div id="ga"><i class="z"></i><i class="f"></i><i class="p"></i><span></span></div><div id="po"></div>
<div id="bn"><b></b><span></span></div>
<div id="hu"><div id="st3"><i></i><i></i><i></i></div><div id="cb"></div></div>`;
const Q = s => box.querySelector(s), ar = $('ar'), arT = ar.firstChild, rg = $('rg'), r1 = Q('.r1'), hd = $('hd'), ga = $('ga'), po = $('po'), dial = $('dial'), rub = $('rub'), cb = $('cb'), bn = $('bn'), st3 = [...$('st3').children];
export const SK = { g: {}, save() { } }; // 손에 익은 정도: 하는 일마다 몇 번 해 봤는지
export const M = { ff: 0 }; /* 하던 자리로 되짚는 동안에는 점수·글을 쉬게 한다 */
export const G = { sum: 0, max: 0, n: 0, hit: 0, combo: 0, best: 0, idle: 0, on: 1 };
export const reset = () => { Object.assign(G, { sum: 0, max: 0, n: 0, hit: 0, combo: 0, best: 0, idle: 0 }); cb.className = cb.textContent = bn.className = ''; stars(); hide(); };
export const novice = v => (SK.g[v] || 0) < 3;
export const did = v => { if (M.ff) return; SK.g[v] = (SK.g[v] || 0) + 1; SK.save(); };
export const ratio = () => G.max ? G.sum / G.max : 0;
export const starN = ok => ratio() >= .78 && ok ? 3 : ratio() >= .5 ? 2 : 1;
const stars = () => { const q = ratio() * Math.min(1, G.n / 4) * 3.3; st3.forEach((e, i) => e.style.setProperty('--f', Math.round(clamp(q - i) * 100) + '%')); };
const T2 = ['딱 좋아요!', '바로 그거예요!', '완벽해요!'];
export function grade(v, x, y, o = {}) { // v 2 딱 · 1 좋아요 · 0 아쉬움
  if (M.ff) return;
  const w = o.w ?? 1; G.sum += v * w; G.max += 2 * w; G.n += w; if (v == 2) { G.hit++; G.combo++; G.best = Math.max(G.best, G.combo); } else G.combo = 0; stars();
  po.innerHTML = `<b class="g${v}">${o.t || (v == 2 ? T2[G.hit % 3] : v == 1 ? '좋아요' : '조금 아쉬워요')}</b>${v == 2 ? [...Array(10)].map((_, i) => `<i style="--a:${i * 36}deg"></i>`).join('') : ''}`; po.style.left = clamp(x, 90, innerWidth - 90) + 'px'; po.style.top = clamp(y, 120, innerHeight - 150) + 'px'; po.className = ''; void po.offsetWidth; po.className = 'on';
  cb.textContent = G.combo > 1 ? `${G.combo}번 연속` : ''; cb.className = ''; if (G.combo > 1) { void cb.offsetWidth; cb.className = 'on'; }
  if (o.snd) { if (v == 2) { const f = 660 * 2 ** (Math.min(12, [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, G.combo - 1)]) / 12); o.snd.hit(f * 1.6, .32, .16); setTimeout(() => o.snd.hit(f * 2.4, .4, .1), 70); } else if (v == 1) o.snd.hit(700, .16, .1); else o.snd.hit(260, .2, .12); }
}
const vis = (e, on) => { const d = on ? '' : 'none'; if (e.style.display != d) e.style.display = d; }, arc = (r, a, b) => { const p = t => { const q = -PI / 2 + t * 4.712; return `${(Math.cos(q) * r).toFixed(1)} ${(Math.sin(q) * r).toFixed(1)}`; }; return `M${p(a)}A${r} ${r} 0 ${(b - a) * 4.712 > PI ? 1 : 0} 1 ${p(b)}`; };
export function hide() { for (const e of [ar, rg, hd, ga, dial, rub]) vis(e, 0); }
hide();
bn.onanimationend = () => { bn.className = ''; };
export const back = g => { Object.assign(G, g, { idle: 0 }); stars(); };
export const banner = (a, b) => { if (!a || M.ff) { bn.className = ''; return; } bn.innerHTML = `<b>${a}</b><span>${b}</span>`; bn.className = ''; void bn.offsetWidth; bn.className = 'on'; };
export function finish(n, snd) { hide(); bn.className = ''; st3.forEach((e, i) => { e.style.setProperty('--f', '0%'); if (i < n) setTimeout(() => { e.style.setProperty('--f', '100%'); e.className = ''; void e.offsetWidth; e.className = 'in'; snd.hit(660 * [1, 1.26, 1.5][i], .5, .16); }, 350 + i * 380); }); cb.className = 'end'; cb.textContent = `딱 맞춘 손길 ${G.hit}번` + (G.best > 2 ? ` · ${G.best}번 연속` : ''); }
/* c = { x,y 자리, r 고리 크기, up 화살표 높이, wait 아직 기다림, lab 화살표 글, ring 고리 배율(1이면 딱), now 지금!, hand 손짓, dial [L,lo,hi], bar {p,z0,z1,t,c} } */
let lab = '', bt = '';
export function draw(c, t) {
  if (!c) return hide(); const { x, y } = c, up = c.up ?? 44, side = c.side || (y - up < 104 ? (x + up + 170 > innerWidth ? -1 : 1) : 0);
  vis(ar, c.arrow !== 0); if (c.arrow !== 0) { const b = Math.abs(Math.sin(t * 3.6)) * (c.wait ? 4 : 14), ox = side * (up + b), oy = side ? 0 : -up - b; let ay = y + oy; ar.style.transform = `translate(${(x + ox).toFixed(1)}px,${ay.toFixed(1)}px)`; ar.className = (c.wait ? 'w ' : '') + (c.now ? 'n ' : '') + (side > 0 ? 'r' : side < 0 ? 'l' : ''); if (c.lab != lab) arT.textContent = lab = c.lab || ''; vis(arT, !!lab); }
  vis(rg, c.ring != null); if (c.ring != null) { const r = c.r || 38; rg.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 38).toFixed(3)})`); r1.setAttribute('r', (38 * c.ring).toFixed(1)); rg.setAttribute('class', c.now ? 'now' : c.wait ? 'wait' : ''); r1.style.opacity = c.ring > 2.9 ? 0 : 1; }
  vis(dial, !!c.dial); if (c.dial) { const [L, lo, hi] = c.dial, R = c.dr || 62, mid = hi < .1 ? 0 : (lo + hi) / 2, P = dial.children; dial.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); P[0].setAttribute('d', arc(R, 0, 1)); P[1].setAttribute('d', arc(R, Math.max(0, lo - (hi < .1 ? 0 : 0)), Math.max(hi, .05))); const q = -PI / 2 + L * 4.712; P[2].setAttribute('d', `M${Math.cos(q) * (R - 17)} ${Math.sin(q) * (R - 17)}L${Math.cos(q) * (R + 17)} ${Math.sin(q) * (R + 17)}`);
    const s = Math.sign(mid - L), k = mix(L, mid, (t * .8) % 1), Z = R + 26, a = -PI / 2 + k * 4.712, tx = Math.cos(a) * Z, ty = Math.sin(a) * Z, dx = -Math.sin(a) * s, dy = Math.cos(a) * s; P[3].setAttribute('d', c.in ? '' : `M${tx + dx * 16} ${ty + dy * 16}L${tx - dx * 8 - dy * 13} ${ty - dy * 8 + dx * 13}L${tx - dx * 8 + dy * 13} ${ty - dy * 8 - dx * 13}Z`); }
  const h = c.hand, X = c.hx ?? x, Y = c.hy ?? y, hr = c.hr || c.r || 60; vis(rub, h == 'rub'); if (h == 'rub') rub.setAttribute('transform', `translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${(hr / 60).toFixed(2)})`);
  vis(hd, !!h); if (h) { let hx = 0, hy = 0, s = 1; const f = (t * .9) % 1; if (h == 'tap') s = 1 - .18 * Math.max(0, Math.sin(t * 5)); if (h == 'tap' || h == 'hold') { hx = 6; hy = 8; if (h == 'hold') s = .86 + .03 * Math.sin(t * 5); } if (h == 'rub') { const k = hr / 60; hx = Math.cos(t * 3.4) * 66 * k; hy = Math.sin(t * 3.4) * 44 * k; } if (h == 'turn') { const [L, lo, hi] = c.dial, m = hi < .1 ? 0 : (lo + hi) / 2, a = -PI / 2 + mix(L, m, sm(.1, .8, f)) * 4.712; hx = Math.cos(a) * 40; hy = Math.sin(a) * 40; } const e = sm(.1, .75, f); if (h == 'up') hy = mix(34, -74, e); if (h == 'left') hx = mix(80, -80, e); if (h == 'right') hx = mix(-80, 80, e); hd.style.opacity = h == 'up' || h == 'left' || h == 'right' ? 1 - sm(.82, 1, f) : 1; hd.style.transform = `translate(${(X + hx - 20).toFixed(1)}px,${(Y + hy - 4).toFixed(1)}px) scale(${s.toFixed(3)})`; }
  const b = c.bar; vis(ga, !!b); if (b) { const [z, f, p, s] = ga.children; z.style.left = b.z0 * 100 + '%'; z.style.width = (b.z1 - b.z0) * 100 + '%'; f.style.width = clamp(b.p) * 100 + '%'; p.style.left = clamp(b.p) * 100 + '%'; ga.className = b.p >= b.z0 && b.p <= b.z1 ? 'ok' : b.p > b.z1 ? 'ov' : ''; if (b.t != bt) s.textContent = bt = b.t; }
}
