// 화면 도구: 손그림 아이콘(SVG), 알림, 큰 창, 말소리, 손가락 안내
import { $, clamp } from './base.js';
const P = {
  out: '<path d="M14 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19H14"/><path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/><circle cx="12" cy="12" r="6.6"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>', play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>', again: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.6 4.2v4.4h-4.4"/>',
  note: '<path d="M9.5 17.5V5.5l9-2v12"/><ellipse cx="7" cy="17.6" rx="2.9" ry="2.2" fill="currentColor"/><ellipse cx="16" cy="15.6" rx="2.9" ry="2.2" fill="currentColor"/>',
  hand: '<path d="M8.5 13V4.6a1.6 1.6 0 0 1 3.2 0V10l5.2 1.1c1.5.3 2.3 1.3 2.1 2.8l-.7 4.2c-.4 2.3-1.7 3.6-4.2 3.6h-2.4c-1.7 0-2.9-.7-3.9-2.1l-3.2-4.7c-.9-1.4.8-2.9 2.1-1.9z"/>',
  ear: '<path d="M7 9.5a5.5 5.5 0 0 1 11 0c0 3.2-2.6 4-3.3 6.2-.6 2-1.8 4.3-4.3 4.3-1.6 0-2.7-.8-3.2-2"/><path d="M10 10a2.5 2.5 0 0 1 5 0c0 1.5-1.4 1.8-1.4 3.2"/>',
  staff: '<path d="M3 6.5h18M3 10h18M3 13.5h18M3 17h18"/><ellipse cx="14.5" cy="15.2" rx="2.6" ry="1.9" fill="currentColor" transform="rotate(-20 14.5 15.2)"/><path d="M17 14.6V5"/>',
  keys: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8.5 5v14M15.5 5v14"/><path d="M7 5v7.5h3V5M14 5v7.5h3V5" fill="currentColor"/>',
  more: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  look: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/><path d="M8 9.5c.4-1.2 1.3-1.9 2.6-2"/>',
  star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  rec: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3" fill="#c25443" stroke="none"/>',
  lt: '<path d="M14 7l-5 5 5 5"/>', rt: '<path d="M10 7l5 5-5 5"/>', lt2: '<path d="M12 7l-5 5 5 5M18 7l-5 5 5 5"/>', rt2: '<path d="M6 7l5 5-5 5M12 7l5 5-5 5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', speed: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5"/>',
  palm: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1.3-5.3-3.4L4 14.5a1.5 1.5 0 0 1 2.5-1.6L8 15"/>', rot: '<rect x="4" y="7" width="16" height="10" rx="2"/><path d="M8 4h4M16 20h-4"/>', stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
  metro: '<path d="M9 3.5h6l3.5 17h-13z"/><path d="M12 15l5-9"/><path d="M7.5 15.5h9"/>', pedal: '<path d="M5 15.5c2.5-1.8 8-2.5 14-1v3.5c-6-1-11.5-.6-14 1.2z"/><path d="M12 13.6V5"/>',
  zin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M10.5 7.8v5.4M7.8 10.5h5.4"/>', zout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M7.8 10.5h5.4"/>', lie: '<rect x="3" y="7.5" width="18" height="9" rx="2"/>', stand: '<rect x="7.5" y="3" width="9" height="18" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', loop: '<path d="M17 7H8a4 4 0 0 0 0 8"/><path d="M14.5 4.5 17 7l-2.5 2.5"/><path d="M7 17h9a4 4 0 0 0 0-8"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>', mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  follow: '<path d="M3 12h4M17 12h4"/><path d="M7 9l-3 3 3 3M17 9l3 3-3 3"/><rect x="9" y="7" width="6" height="10" rx="1.5"/>', list: '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4.5" cy="6.5" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="17.5" r="1" fill="currentColor"/>',
  book: '<path d="M4 5.5c3-1.2 5.5-1 8 .8 2.5-1.8 5-2 8-.8v13c-3-1.2-5.5-1-8 .8-2.5-1.8-5-2-8-.8z"/><path d="M12 6.3v13"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  pen: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="M13 7.5l3.5 3.5"/>', del: '<path d="M9 6h10.5v12H9l-5.5-6z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/>', rest: '<path d="M10 3.5l4 4.5-3 3.5 3.5 4.2c-2.2-.9-4.2.2-2.8 3.3"/>',
  up: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14v5.5h14V14"/>', down: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 14v5.5h14V14"/>',
  midi: '<rect x="3.5" y="7" width="17" height="10" rx="2"/><path d="M7 7v5M10.5 7v5M14 7v5M17.5 7v5"/>', talk: '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5V16.5H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z"/>'
};
export const ic = (n, s = '') => `<svg ${s} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`; // 앞에 둔 속성이 이김
export const h = (tag, cls = '', html = '', on) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; if (on) e.onclick = on; return e; };
let tt = 0; export const toast = (s, ms = 1900) => { const t = $('toast'); t.innerHTML = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
export const modal = (html, cls = '') => { const m = $('modal'), d = m.firstElementChild; d.className = cls; d.innerHTML = `<button class="x" aria-label="닫기">${ic('x')}</button>` + html; d.querySelector('.x').onclick = close; m.classList.add('on'); d.scrollTop = 0; return d; };
export const close = () => $('modal').classList.remove('on'), isOpen = () => $('modal').classList.contains('on');
/* 말소리: 끌 수 있고, 새 말이 오면 앞 말은 멈춘다 */
export const talk = { on: 1, say(s) { if (!this.on || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s.replace(/<[^>]+>/g, '')); u.lang = 'ko-KR'; u.rate = 1.02; speechSynthesis.speak(u); } catch { } }, stop() { try { speechSynthesis.cancel(); } catch { } } };
/* 손가락 안내: 화면 한 점을 가리키며 톡톡 */
let pk = '';
export const point = (x, y) => { const f = $('finger'), k = x == null ? '' : Math.round(x) + ',' + Math.round(y); if (k == pk) return; pk = k; if (x == null) { f.classList.remove('on'); return; } f.style.left = Math.round(x) + 'px'; f.style.top = Math.round(y) + 'px'; f.classList.add('on'); }; // 그대로면 아무것도 안 건드림(매 장면 화면 다시 짜기 줄임)
/* 길잡이: 손 그림은 누를 자리 한가운데, 이름표(+화살표)는 글·그림·다른 단추를 가리지 않는 빈자리에. 빈자리가 없으면 손만 */
let aimLab = null, ak = '', obs = [], obsT = 0, obsK = '', lw = 0, lh = 0, hp = null;
const cut = (a, b, m = 3) => a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;
const shown = (el, r) => { const t = document.elementFromPoint(clamp(r.left + r.width / 2, 0, innerWidth - 1), clamp(r.top + r.height / 2, 0, innerHeight - 1)); return t && (t == el || el.contains(t) || t.contains(el)); };
function obstacles(near) { // near 근처(위아래 260px)에 실제로 보이는 글자 줄·그림·단추 자리
  const out = [], rg = document.createRange(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), ok = r => r.width > 1 && r.height > 1 && r.bottom > near.top - 260 && r.top < near.bottom + 260;
  for (let n; n = w.nextNode();) { if (!n.data.trim()) continue; const p = n.parentElement; if (!p || p.closest('#aim,#finger,script,style')) continue; rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (ok(r) && shown(p, r)) out.push({ r, el: p, t: 1 }); }
  for (const el of document.querySelectorAll('button,svg,.dots,.cnt,input')) { if (el.closest('#aim,#finger')) continue; const r = el.getBoundingClientRect(); if (ok(r) && shown(el, r)) out.push({ r, el, t: 0 }); }
  return out;
}
export function aim(a) { // a = { el, lab } 단추 · { x, y, lab } 건반 자리 · null 숨김
  const e = $('aim'); let x, y, R = null;
  if (a && a.el) { const r = a.el.getBoundingClientRect(); if (r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight) { x = r.left + r.width / 2; y = r.top + r.height / 2; R = r; } }
  else if (a) { x = a.x; y = a.y; }
  if (x == null) { point(); if (ak) { ak = ''; e.className = ''; } return; }
  const lab = a.lab || '', now = performance.now();
  const key = (a.el ? 'e' : 'k') + Math.round(x) + ',' + Math.round(y) + lab + innerWidth + 'x' + innerHeight;
  if (key == obsK && now - obsT < 400 && hp) { point(hp[0], hp[1]); return; } // 같은 자리면 0.4초마다만 다시 살핌
  obsK = key; obsT = now; const T = R || { left: x - 14, right: x + 14, top: y - 8, bottom: y + 8 }; obs = obstacles(T);
  if (R && R.width > 160) { const free = q => !obs.some(o => (o.t == 1 || o.el && o.el.tagName == 'svg') && cut({ left: q - 12, right: q + 30, top: y - 4, bottom: y + 44 }, o.r, 1)); for (let d = 0; d < R.width / 2; d += 12) { if (x + d + 30 < R.right - 4 && free(x + d)) { x += d; break; } if (x - d - 12 > R.left + 4 && free(x - d)) { x -= d; break; } } } // 넓은 단추는 손 그림이 단추 글씨를 가리지 않는 빈 곳을 누름
  hp = [x, y]; point(x, y);
  if (lab != aimLab) { e.firstChild.textContent = aimLab = lab; e.className = 'on k'; lw = e.firstChild.offsetWidth; lh = e.firstChild.offsetHeight; ak = ''; }
  if (!lab) { ak = ''; e.className = ''; return; }
  const hand = { left: x - 13, right: x + 31, top: y - 4, bottom: y + 46 }; obs.push({ r: hand, el: null, t: 1 });
  const W = innerWidth, H = innerHeight, cw = Math.max(lw, 30), ch = lh + 39, rw = lw + 34, rh = Math.max(lh, 35), C = [];
  if (a.el) {
    const cx = x; C.push(['dn', cx - cw / 2, T.top - ch - 2, cw, ch], ['lf', T.right + 2, y - rh / 2, rw, rh], ['rt', T.left - rw - 2, y - rh / 2, rw, rh]);
    for (let k = 0; k < 10; k++) { const l = T.right - 10 - lw - k * 24; if (l < T.left + 6) break; C.push(['in', l, y - lh / 2, lw, lh]); }
    C.push(['up', cx - cw / 2, T.bottom + 2, cw, ch]);
  } else { if (a.top != null) C.push(['dn', x - cw / 2, a.top - ch + 4, cw, ch], ['k', x - lw / 2, a.top - lh - 8, lw, lh]); C.push(['k', x - lw / 2, y - lh - 14, lw, lh], ['k', x + 40, y + 10 - lh / 2, lw, lh], ['k', x - 22 - lw, y + 10 - lh / 2, lw, lh]); } // 건반이면 이름표는 건반 위(손가락 바깥)에서 아래로 가리킴
  let pick = null; const why = [];
  for (const [d, l0, t, w, h] of C) {
    const l = d == 'dn' || d == 'up' || d == 'k' && (C[0][1] == l0 || C[1] && C[1][1] == l0) ? clamp(l0, 4, W - 4 - w) : l0, box = { left: l, top: t, right: l + w, bottom: t + h };
    if (l < 4 || t < 4 || l + w > W - 4 || t + h > H - 4) { why.push(d + ':밖'); continue; }
    const hit = obs.find(o => !(o.t == 0 && o.el == a.el) && cut(box, o.r)); if (hit) { why.push(d + ':' + (hit.el ? hit.el.tagName + (hit.el.id ? '#' + hit.el.id : '') : '손')); continue; } // 가리키는 단추 테두리 자체는 붙어도 됨
    pick = [d, l, t]; break;
  }
  aim.why = why; if (!pick) { ak = ''; e.className = ''; return; } // 빈자리가 없으면 손 그림만
  const cl = 'on ' + pick[0], k2 = cl + Math.round(pick[1]) + ',' + Math.round(pick[2]); if (k2 == ak) return; ak = k2;
  e.className = cl; e.style.left = Math.round(pick[1]) + 'px'; e.style.top = Math.round(pick[2]) + 'px';
}
/* 손 그림(손가락 번호): 오른손·왼손, 켜진 손가락은 색 */
export function handSvg(side, on = 0, col = '#e3a04a') {
  const R = side == 'R', fx = [0, 22, 40, 56, 72, 87], fy = [0, 70, 30, 22, 30, 46], fl = [0, 34, 52, 58, 52, 40];
  let s = `<svg viewBox="0 0 110 150" class="hs"><g transform="${R ? '' : 'translate(110 0) scale(-1 1)'}"><path d="M24 150c-4-24-10-36-10-58 0-10 8-16 18-14l70 0c8 0 12 8 10 16-2 12-8 20-8 56" fill="#f8e1cc" stroke="#7a5a44" stroke-width="2.5"/>`;
  for (let i = 1; i <= 5; i++) { const x = fx[i] + (i == 1 ? 0 : 6), y = fy[i], w = i == 1 ? 15 : 13, c = on == i ? col : '#f8e1cc'; s += i == 1 ? `<rect x="${x - 2}" y="${y}" width="${w}" height="${fl[i]}" rx="7.5" transform="rotate(-38 ${x + 6} ${y + fl[i]})" fill="${c}" stroke="#7a5a44" stroke-width="2.5"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${fl[i] + 40}" rx="6.5" fill="${c}" stroke="#7a5a44" stroke-width="2.5"/>`; }
  s += '</g>'; for (let i = 1; i <= 5; i++) { const x = (R ? fx[i] + (i == 1 ? -8 : 12.5) : 110 - fx[i] - (i == 1 ? -8 : 12.5)), y = i == 1 ? fy[i] + 22 : fy[i] + 16; s += `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-family="BB" fill="${on == i ? '#fff' : '#7a5a44'}">${i}</text>`; }
  return s + '</svg>';
}
