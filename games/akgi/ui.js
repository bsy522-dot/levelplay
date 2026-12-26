// 화면 도우미: 그림 글자(직접 그린 선 아이콘), 알림, 창, 목록, 화살표·손 안내, 오선 그리기
import { $, clamp } from './base.js';
import { nm } from './tunes.js';
export const I = {
  loop: '<path d="M4 11V9a3 3 0 0 1 3-3h12"/><path d="m16 3 3 3-3 3"/><path d="M20 13v2a3 3 0 0 1-3 3H5"/><path d="m8 21-3-3 3-3"/>', acc: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/><path d="M7.5 4v9h3V4M13.5 4v9h3V4"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>', metro: '<path d="M9.5 3h5l3.5 17H6z"/><path d="M5 21h14"/><path d="M12 16l5-9"/><circle cx="15.6" cy="9.6" r="1.2"/>',
  pluck: '<path d="M2 17c5 0 7-3 10-3s5 3 10 3"/><path d="M10 3v8.5a2.5 2.5 0 0 0 5 0V5"/>',
  free: '<path d="M8 18V5l8 2.5"/><circle cx="5.5" cy="18" r="2.5"/><path d="M18 11l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', set: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17.2" r=".9" fill="currentColor"/>',
  exit: '<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  violin: '<path d="M12 2.5v4.5"/><path d="M9.6 7.5c-2.6 0-3.4 2.2-2.2 3.8.7 1 .3 1.8-.6 2.7-1.6 1.6-1.4 6.5 5.2 6.5s6.8-4.9 5.2-6.5c-.9-.9-1.3-1.7-.6-2.7 1.2-1.6.4-3.8-2.2-3.8z"/><path d="M12 9v8M10.2 16.5h3.6"/>',
  sax: '<path d="M14.5 2.5l-1.5 2.5v9.5a3.2 3.2 0 0 1-6.4.3"/><path d="M6.6 14.8c-1.9.1-3.1-1.2-2.9-2.9l.2-1.4 4.8.4"/><circle cx="13" cy="8" r=".9" fill="currentColor"/><circle cx="13" cy="11" r=".9" fill="currentColor"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>', song: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  ear: '<path d="M7 9.5a5.5 5.5 0 0 1 11 0c0 3.2-2.6 4-3.3 6.2-.6 2-1.8 4.3-4.3 4.3-1.6 0-2.7-.8-3.2-2"/><path d="M10 10a2.5 2.5 0 0 1 5 0c0 1.5-1.4 1.8-1.4 3.2"/>',
  peek: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/><path d="M8 10.5h5M10.5 8v5"/>',
  bow: '<path d="M3 18L20 4"/><path d="M4.5 19.5L21.5 5.5"/><path d="M3 18l1.5 1.5"/>', blow: '<path d="M4 9h9a3 3 0 1 0-3-3"/><path d="M4 13h13a3 3 0 1 1-3 3"/><path d="M4 17h5"/>',
  wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', beat: '<path d="M7 21l3-17h4l3 17z"/><path d="M12 15l5-9"/><path d="M8.5 15h7"/>', listen: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.8l-5.3 2.8 1.1-5.8-4.3-4.1 5.9-.8z" fill="currentColor" stroke="none"/>',
  learn: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/><path d="M21 8v6"/>', resume: '<path d="M5 12a7 7 0 1 0 2-5"/><path d="M4 4v4h4"/><path d="M10.5 9v6l4.5-3z" fill="currentColor"/>',
  up: '<path d="M6 15l6-6 6 6"/>', dn: '<path d="M6 9l6 6 6-6"/>', fork: '<path d="M9 3v8a3 3 0 0 0 6 0V3"/><path d="M12 14v7"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  len: '<path d="M3 12h18"/><path d="M6 9v6M18 9v6"/><path d="M12 10v4"/>', thick: '<path d="M4 6h16" stroke-width="1"/><path d="M4 11h16" stroke-width="1.8"/><path d="M4 17h16" stroke-width="3"/>', body: '<path d="M8 3c-3 0-4 3-2.5 5-2 2-2.5 7 1 10 2 1.6 9 1.6 11 0 3.5-3 3-8 1-10C20 6 19 3 16 3z"/><path d="M10 9c1 2 1 4 0 6M14 9c-1 2-1 4 0 6"/>',
  wave: '<path d="M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>', air: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/>', oct: '<circle cx="8" cy="15" r="3"/><circle cx="16" cy="7" r="3"/><path d="M11 15V4M19 7V2"/>', reed: '<path d="M8 3h8l-1 18h-6z"/><path d="M10 7h4"/>',
  cone: '<path d="M4 9l16-4v14L4 15z"/>', gift: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13"/><path d="M12 7c-2-3.5-6-3.5-5 0M12 7c2-3.5 6-3.5 5 0"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'
};
export const svg = (k, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k] || k}</svg>`;
export const stars = (n, s = 16) => [0, 1, 2].map(i => `<span class="${i < n ? '' : 'e'}">${svg('star', s)}</span>`).join('');
let tt = 0; export const toast = (t, ms = 2200) => { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); };
let pt = 0; export const pop = (t, x, y, c = '') => { const e = $('pop'); e.textContent = t; e.className = ''; e.style.left = x + 'px'; e.style.top = y + 'px'; void e.offsetWidth; e.className = 'on ' + c; clearTimeout(pt); pt = setTimeout(() => e.className = '', 900); };
/* 맞힌 음마다 소리 나는 자리에서 음표가 날아오른다(직접 그린 여덟분음표) */
const NOTE = '<svg viewBox="0 0 24 24"><ellipse cx="8.5" cy="18" rx="5.2" ry="3.7" transform="rotate(-22 8.5 18)" fill="currentColor"/><path d="M13 17.4V3.2c2.6 1.9 6.8 3.2 6.6 7.9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>', FC = ['#f4b942', '#fffaf1', '#f4b942', '#e98a4f'];
export const fly = (x, y, n = 1, spread = 18) => { if (!isFinite(x) || !isFinite(y) || document.querySelectorAll('.fly').length > 36 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'fly'; e.innerHTML = NOTE; e.style.color = FC[(Math.random() * FC.length) | 0]; const sz = 22 + Math.random() * 12; Object.assign(e.style, { left: x + (Math.random() - .5) * spread + 'px', top: y + (Math.random() - .5) * spread * .5 + 'px', width: sz + 'px', height: sz + 'px' }); document.body.append(e);
    const dx = (Math.random() - .5) * 90, dy = 90 + Math.random() * 90, r = (Math.random() - .5) * 70;
    const a = e.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% - ${dy}px)) scale(1.05) rotate(${r}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, delay: i * 70, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }); a.onfinish = () => e.remove(); } };
/* 창 */
let onShut = null; export const isOpen = () => $('modal').classList.contains('on') || $('sheet').classList.contains('on');
export const modal = (h, o = {}) => { const m = $('modal'), d = m.firstElementChild; d.innerHTML = (o.x === 0 ? '' : `<button class="x" aria-label="닫기">${svg('x')}</button>`) + h; m.classList.add('on'); onShut = o.shut || null; const x = d.querySelector('.x'); if (x) x.onclick = () => shut(); return d; };
export const shut = () => { const was = $('modal').classList.contains('on'); $('modal').classList.remove('on'); const f = onShut; onShut = null; if (was && f) f(); };
let sheetShut = null; export const sheet = (title, tabs, cur, fill, o = {}) => { const e = $('sheet'); e.innerHTML = `<div class="hd"><button class="ib pp" aria-label="뒤로">${svg('back')}</button><h2>${title}</h2></div>${tabs ? `<div class="tabs">${tabs.map(([k, t]) => `<button data-k="${k}" class="${k == cur ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}<div class="sc"></div>`; e.classList.add('on'); sheetShut = o.shut || null;
  e.querySelector('.hd button').onclick = () => sheetOff(); const sc = e.querySelector('.sc'), go = k => { e.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.k == k)); sc.innerHTML = ''; sc.scrollTop = 0; fill(sc, k); }; e.querySelectorAll('.tabs button').forEach(b => b.onclick = () => go(b.dataset.k)); go(cur); return e; };
export const sheetOff = () => { const e = $('sheet'); if (!e.classList.contains('on')) return; e.classList.remove('on'); const f = sheetShut; sheetShut = null; f && f(); };
export const item = (o) => { const b = document.createElement('button'); b.className = 'it' + (o.c ? ' ' + o.c : ''); b.innerHTML = `<span class="n">${o.n ?? ''}</span><span><b>${o.t}</b>${o.s ? `<small>${o.s}</small>` : ''}</span><span class="st">${o.r ?? ''}</span>`; if (o.id) b.dataset.id = o.id; b.onclick = o.go; return b; };
/* 안내: 화살표(글 붙임) · 누르는 손 · 둥근 고리. 처음 세 번은 글까지, 그 뒤엔 조용히(손과 고리만) */
const G = { k: '', x: 0, y: 0 }; export const NOV = {};
export const guide = (k, x, y, lab = '', o = {}) => { const ar = $('ar'), hd = $('hd'), ring = $('ring'); if (!k) { ar.className = ''; hd.classList.remove('on'); ring.classList.remove('on'); G.k = ''; return; }
  const quiet = (NOV[k] || 0) >= 3 && !o.loud; G.k = k; G.x = x; G.y = y; ring.classList.add('on'); ring.style.left = x + 'px'; ring.style.top = y + 'px';
  hd.classList.toggle('on', !o.noHand); const t = performance.now() / 1000, ph = o.drag ? Math.sin(t * 3.2) * o.drag : 0, dx = o.dx ?? 1, dy = o.dy ?? 0, bob = o.drag ? 0 : (Math.sin(t * 6) * .5 + .5) * 7;
  const hy = o.hy ?? -4; hd.style.transform = `translate(${x - 14 + ph * dx}px,${y + hy + bob + ph * dy}px)`;
  const showAr = !quiet && lab !== null; if (!showAr) { ar.className = ''; return; } arPlace(ar, x, y, lab, !o.noHand, hy, bob); };
/* 이름표 자리: 위 → 왼쪽 → 아래 → 오른쪽 차례로 보고, 악보·설명 카드·제목·키 단추·첫 화면 글과 겹치지 않는 첫 자리에 둔다(다 겹치면 이름표 없이 손과 고리만) */
const AVOID = '#staff.on,#card.on,#nm,#keys.on button,#menu:not(.off) .ov,#menu:not(.off) h1,#menu:not(.off)>p', AP = { key: '', t: 0, sd: '', w: 0, h: 0 };
const hit = (a, b) => a.l < b.right - 1 && a.r > b.left + 1 && a.t < b.bottom - 1 && a.b > b.top + 1;
const arBox = (sd, w, h, x, y, hand, hy, bob) => { let l = x - w / 2, t; if (sd == 'up') t = y - h - 30 - bob; else if (sd == 'dn') t = hand ? y + hy + 72 : y + 36; else if (sd == 'lf') { l = x - w - 34; t = y - h / 2; } else { l = x + (hand ? 50 : 34); t = y - h / 2 - (hand ? 26 : 0); }
  if (sd == 'up' || sd == 'dn') l = clamp(l, 4, innerWidth - w - 4); return { l, t, r: l + w, b: t + h }; };
function arPlace(ar, x, y, lab, hand, hy, bob) { const b0 = ar.querySelector('b'); if (b0.textContent != lab) { b0.textContent = lab; AP.key = ''; } const key = `${lab}|${Math.round(x / 8)}|${Math.round(y / 8)}|${hand}`, tn = performance.now();
  if (key != AP.key || tn - AP.t > 400) { AP.key = key; AP.t = tn; AP.sd = ''; const av = [...document.querySelectorAll(AVOID)].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0 && !(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom));
    for (const sd of ['up', 'lf', 'dn', 'rt']) { ar.className = 'on ' + sd; const r = ar.getBoundingClientRect(), bx = arBox(sd, r.width, r.height, x, y, hand, hy, 0); if (bx.l >= 2 && bx.r <= innerWidth - 2 && bx.t >= 2 && bx.b <= innerHeight - 2 && !av.some(a => hit(bx, a))) { AP.sd = sd; AP.w = r.width; AP.h = r.height; break; } } }
  if (!AP.sd) { ar.className = ''; return; } ar.className = 'on ' + AP.sd; const bx = arBox(AP.sd, AP.w, AP.h, x, y, hand, hy, bob); ar.style.transform = `translate(${bx.l}px,${bx.t}px)`; }
export const arSide = () => $('ar').classList.contains('on') ? AP.sd : '';
export const nov = k => { NOV[k] = (NOV[k] || 0) + 1; }, gNow = () => ({ ...G });
/* ---------- 오선: 오른쪽에서 왼쪽으로 흘러오는 음표 ---------- */
const LET = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6], ACC = ['', '#', '', 'b', '', '', '#', '', '#', '', 'b', ''];
export const step = m => { const pc = ((m % 12) + 12) % 12; return LET[pc] + 7 * (Math.floor(m / 12) - 1); };
const clef = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, 22); g.bezierCurveTo(-8, 18, -8, 4, 2, 2); g.bezierCurveTo(12, 0, 13, 14, 3, 15); g.bezierCurveTo(-4, 15, -4, 7, 2, 7); g.moveTo(2, 22); g.bezierCurveTo(10, 25, 14, 12, 6, 2); g.bezierCurveTo(0, -8, 2, -20, 8, -24); g.bezierCurveTo(12, -18, 8, -10, 3, -6); g.bezierCurveTo(-2, -2, 2, 30, 3, 32); g.bezierCurveTo(4, 38, -4, 38, -3, 33); g.stroke(); g.restore(); };
export function staff(cv, o) {
  const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width != Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
  const gap = Math.min(10, h / 13), base = h * .56 + 2 * gap, y = st => base - (st - 30) * gap / 2, nowX = Math.min(110, w * .26), ppb = o.ppb || 58;
  g.strokeStyle = '#2b1d14'; g.fillStyle = '#2b1d14'; g.globalAlpha = .55; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(6, y(30 + i * 2)); g.lineTo(w - 6, y(30 + i * 2)); g.stroke(); } g.globalAlpha = 1; clef(g, 14, y(32) - 2, gap / 10 * .95);
  g.fillStyle = 'rgba(244,185,66,.28)'; g.fillRect(nowX - 16, 6, 32, h - 12); g.fillStyle = '#2b1d14';
  const ns = o.ns || [], t0 = o.t;
  for (let i = Math.max(0, (o.i || 0) - 4); i < ns.length; i++) { const n = ns[i], x = nowX + (n.t - t0) * ppb; if (x > w + 20) break; if (x < -20) continue; const st = step(n.m), yy = y(st), pc = ((n.m % 12) + 12) % 12, done = i < (o.i || 0), cur = i == o.i;
    g.globalAlpha = done ? .3 : 1; const col = n.res == 2 ? '#4d7a52' : n.res == 1 ? '#9a7b2c' : n.res == -1 ? '#b9472f' : cur ? '#8c3a1d' : '#2b1d14'; g.fillStyle = g.strokeStyle = col; g.lineWidth = 1.2;
    for (let l = 28; l >= st; l -= 2) { g.beginPath(); g.moveTo(x - 9, y(l)); g.lineTo(x + 9, y(l)); g.stroke(); } for (let l = 40; l <= st; l += 2) { g.beginPath(); g.moveTo(x - 9, y(l)); g.lineTo(x + 9, y(l)); g.stroke(); }
    g.save(); g.translate(x, yy); g.rotate(-.35); g.beginPath(); g.ellipse(0, 0, gap * .62, gap * .44, 0, 0, Math.PI * 2); const hollow = n.d >= 2; if (hollow) { g.lineWidth = 2; g.stroke(); } else g.fill(); g.restore();
    if (n.d < 4) { const upS = st < 34, sx = upS ? x + gap * .55 : x - gap * .55; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sx, yy); g.lineTo(sx, yy + (upS ? -3.3 : 3.3) * gap); g.stroke(); const fl = n.d < .99 ? (n.d < .49 ? 2 : 1) : 0; for (let f = 0; f < fl; f++) { const fy = yy + (upS ? -3.3 : 3.3) * gap + (upS ? f : -f) * gap * .8; g.beginPath(); g.moveTo(sx, fy); g.quadraticCurveTo(sx + gap, fy + (upS ? gap : -gap), sx + gap * .8, fy + (upS ? gap * 2 : -gap * 2)); g.stroke(); } }
    if ([1.5, 3, .75].some(d => Math.abs(n.d - d) < .01)) { g.beginPath(); g.arc(x + gap * 1.1, yy - (st % 2 ? 0 : gap / 2), 1.8, 0, 7); g.fill(); }
    if (ACC[pc]) { g.font = `900 ${gap * 1.6}px BB,sans-serif`; g.textAlign = 'center'; g.fillText(ACC[pc] == 'b' ? '♭' : '#', x - gap * 1.5, yy + gap * .55); }
    if (o.lab && !done) { g.font = `600 ${cur ? 13 : 12}px SB,sans-serif`; g.textAlign = 'center'; g.fillStyle = cur ? '#8c3a1d' : '#7a6450'; g.fillText(o.lab(n), x, h - 6); }
  }
  g.globalAlpha = 1; if (o.combo > 2) { g.font = '900 15px BB,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#4d7a52'; g.fillText(o.combo + ' 연속', w - 10, 20); }
}
export const labOf = (lv, inst) => n => inst == 'violin' ? (lv >= 2 ? nm(n.m, 2) : nm(n.m)) : (lv >= 2 ? nm(n.m, 2) : nm(n.m));
export const shut0 = () => { onShut = null; $('modal').classList.remove('on'); };
export const shuffle0 = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
