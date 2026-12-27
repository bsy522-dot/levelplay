// 화면 도구: 선 아이콘, 알림, 창, 말소리, 손 그림
import { $, SV, H, W } from './base.js';
const P = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  play: '<path d="M8 5.200v13.600L19 12z" fill="currentColor"/>',
  again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400"/><path d="M19.600 4.200v4.400h-4.400"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ok: '<path d="M5 12.500l4.500 4.500L19 7"/>',
  tip: '<path d="M9 17.500h6M10 20.500h4"/><path d="M8.700 15c-1.800-1.300-2.900-3.100-2.900-5.200a6.200 6.200 0 0 1 12.400 0c0 2.100-1.100 3.900-2.900 5.200v2.400H8.700z"/>',
  list: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20"/><path d="M4 6.500h.01M4 12h.01M4 17.500h.01" stroke-width="2.600"/>',
  bask: '<path d="M3.500 10h17l-1.800 9.500H5.300z"/><path d="M7 10c0-4 2-6.500 5-6.500s5 2.500 5 6.500M9.500 13.500v3M14.500 13.500v3"/>',
  tag: '<path d="M3.500 7.500h17v9h-17z"/><path d="M12 16.500V21M12 3v4.500"/><path d="M7 13.700l1.600-3.600h.300l1.600 3.600M7.600 12.600h2.300M13.500 10.100v3.600h1.500a1 1 0 0 0 0-2h-1.300 1a.8.8 0 0 0 0-1.600z"/>',
  bun: '<path d="M12 9c-5 1-7.500 4-7.500 7 0 2.700 3 4 7.500 4s7.500-1.300 7.500-4c0-3-2.500-6-7.500-7z"/><path d="M12 9C10 9 7.500 7.500 7 4c2.500 0 4.500 1.500 5 5 .5-3.500 2.500-5 5-5-.5 3.500-3 5-5 5z"/>',
  eye: '<path d="M2.500 12C5 7.500 8.300 5.500 12 5.500s7 2 9.500 6.500c-2.500 4.500-5.800 6.500-9.500 6.500S5 16.500 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  lamp: '<path d="M12 2.500v3M9 5.500h6M9 18.500h6M12 18.500v3"/><path d="M9 5.500C6 7 5 9.500 5 12s1 5 4 6.500M15 5.500c3 1.500 4 4 4 6.500s-1 5-4 6.500M12 5.500v13"/>',
  face: '<circle cx="12" cy="8.500" r="4.500"/><path d="M4 20.500c.7-4 3.800-6 8-6s7.300 2 8 6"/>',
  num: '<rect x="4" y="3.500" width="16" height="17" rx="2.500"/><path d="M8.500 8h.01M12 8h.01M15.500 8h.01M8.500 12h.01M12 12h.01M15.500 12h.01M12 16h.01" stroke-width="2.600"/>',
  path: '<path d="M6.500 20.500c-2.500 0-3.500-3 0-4l9-2.500c4-1.200 3-4.500 0-4.500h-3"/><path d="M8 11.500C6 9 5 7.500 5 6a3 3 0 0 1 6 0c0 1.500-1 3-3 5.500z"/><circle cx="17" cy="20" r=".6"/>',
  memo: '<path d="M5 3.500h10l4 4v13H5z"/><path d="M14.500 3.500V8H19M8.500 12h7M8.500 16h5"/>',
  fest: '<path d="M3 4.500c5 3.500 13 3.500 18 0"/><path d="M5.500 6l1 5 3-3.700M10.500 7.200L12 12l2-4.800M15 7l2.700 4 .8-5"/><path d="M5 20.500h14M8 20.500V16h8v4.500"/>',
  dog: '<path d="M5 9.500L4 4.500l4.500 2.200h7L20 4.500l-1 5c.6 4.500-2 9.500-7 9.500s-7.600-5-7-9.500z"/><path d="M9.500 11.500h.01M14.500 11.500h.01" stroke-width="2.600"/><path d="M12 14.500v1.500"/>',
  yard: '<path d="M3 10.500L5 4.500h14l2 6"/><path d="M3 10.500c0 1.600 1.300 2.500 3 2.500s3-1 3-2.500c0 1.600 1.300 2.500 3 2.500s3-1 3-2.500c0 1.600 1.300 2.500 3 2.500s3-1 3-2.500M5 13v7h14v-7M9.500 20v-4.500h5V20"/>',
  wear: '<path d="M8.500 4L4 7l1.800 4L8 10v10h8V10l2.200 1L20 7l-4.500-3a3.600 3.600 0 0 1-7 0z"/>',
  del: '<path d="M9 6h11v12H9l-5.500-6z"/><path d="M12 9.500l5 5M17 9.500l-5 5"/>',
  clk: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'
};
export const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
let tt = 0; export const toast = (s, ms = 2000) => { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
export const modal = (html, act = {}, o = {}) => { const m = $('modal'), d = m.firstElementChild; d.className = o.cls || ''; d.innerHTML = (o.nox ? '' : `<button class="x" data-a="x" aria-label="닫기">${ic('x')}</button>`) + html; m.classList.add('on'); d.scrollTop = 0; d.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a == 'x') { shut(); o.shut && o.shut(); } else if (act[a]) act[a](b, d); }; m.onclick = e => { if (e.target == m && !o.nox) { shut(); o.shut && o.shut(); } }; return d; };
export const shut = () => { $('modal').classList.remove('on'); hint(); }, isOpen = () => $('modal').classList.contains('on');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const say = s => { if (!SV.talk || SV.mute || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'ko-KR'; u.rate = 1.02; speechSynthesis.speak(u); } catch { } }, sayEn = s => { if (SV.mute || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u); } catch { } }, hushSay = () => { try { speechSynthesis.cancel(); } catch { } };
/* 손 그림: 단추(el) 또는 자리({x,y}) 또는 자리를 알려 주는 함수 */
let HT = null, HN = 0; export const hint = (t, press = 1) => { HT = t || null; HN = press; if (!t) $('hand').classList.remove('on'); };
export const hintTick = () => { if (!HT) return; const h = $('hand'); let p = typeof HT == 'function' ? HT() : HT; if (p && p.getBoundingClientRect) { const r = p.isConnected ? p.getBoundingClientRect() : { width: 0 }; p = r.width ? { x: r.left + Math.min(r.width * .5 + (r.width > 200 ? r.width * .3 : 0), r.width - 26), y: r.top + r.height * .56, t: 1 } : null; } if (!p || p.y > H - 4) { h.classList.remove('on'); return; } h.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; h.classList.add('on'); h.classList.toggle('t', !!(p.t ?? HN)); h.classList.toggle('up', p.dn === 0); };
export const word = (s, ms = 700, c = '') => { const e = $('word'); e.textContent = s; e.className = 'on ' + c; clearTimeout(word.t); word.t = setTimeout(() => e.className = c, ms); };
