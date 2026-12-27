// 화면 글·단추·손 그림. 아이콘은 모두 선 그림
import { $, clamp, mix, sm, PI, W, H, snd } from './base.js';
const sv = (p, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ICO = Object.fromEntries(Object.entries({
  back: '<path d="M15 5l-7 7 7 7"/>', set: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  book: '<path d="M4 6h16v12H4z"/><path d="M9 6v12" stroke-dasharray="2 2"/><circle cx="15" cy="12" r="2.6"/>', go: '<path d="M5 12h13M13 6l6 6-6 6"/>', again: '<path d="M4 12a8 8 0 1 0 3-6.200"/><path d="M4 4v4h4"/>',
  train: '<path d="M6 4h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><circle cx="12" cy="9.500" r="3"/><path d="M12 8v1.500l1 .8M7 21l2-4M17 21l-2-4M4 13h16"/>',
  order: '<path d="M3 19h18"/><rect x="3.500" y="8" width="4.500" height="7" rx="1"/><rect x="9.750" y="5" width="4.500" height="10" rx="1"/><rect x="16" y="2.500" width="4.500" height="12.500" rx="1"/>',
  pair: '<rect x="2.500" y="5" width="8" height="11" rx="1.500"/><rect x="13.500" y="8" width="8" height="11" rx="1.500"/><path d="M8 19.500c2 1.500 6 1.500 8 0M10.500 4c1.500-1.500 3.500-1.500 5 0"/>',
  odd: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M10.500 7.500v3.500M10.500 13.500v.1"/>', lv: '<path d="M4 18V12M10 18V8M16 18V4M2 21h20"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800L3.500 9.700l5.900-.8z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', left: '<path d="M14 5l-7 7 7 7"/>', right: '<path d="M10 5l7 7-7 7"/>',
  lever: '<path d="M12 21V9"/><circle cx="12" cy="6" r="3.500"/><path d="M6 21h12"/>', check: '<path d="M4 12.500l5 5L20 6.500"/>', snd: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', hold: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
}).map(([k, p]) => [k, sv(p)]));
/* 순간마다 다이얼·수첩에 쓰는 선 그림 */
export const PIC = {
  pyramid: '<path d="M2 20h20L12 4z"/><path d="M7.500 13h9M5 17h14M12 4v16"/>', cheom: '<path d="M8 21c0-6 1.500-10 2-13h4c.5 3 2 7 2 13z"/><path d="M9.500 8V5h5v3M7 21h10M11 13h2v2h-2z"/>', bell: '<path d="M6 18c0-7 1.500-12 6-12s6 5 6 12z"/><path d="M4 18h16M12 6V3M9.500 3h5M10 14h4"/><path d="M19 10l3-1" />',
  sundial: '<path d="M3 10h18a9 9 0 0 1-18 0z"/><path d="M12 10l5-5"/><path d="M7 14.500h10" stroke-dasharray="1.5 2"/><path d="M10 21h4"/>', rain: '<path d="M8 6h8v14H8z"/><path d="M6 20h12M8 14h8"/><path d="M5 3l-1 2M20 3l-1 2M12 2.500l-.6 1.500"/>',
  turtle: '<path d="M3 15h18l-2 4H5z"/><path d="M5 15c1-5 13-5 14 0"/><path d="M19 13l3-2M7 12l1 1.500M11 10.500l.5 1.500M15 11l-.5 1.500"/>', galileo: '<path d="M3 14l14-6 1.500 3.500-14 6z"/><path d="M9 16l-2 5M11 15l2 6"/><circle cx="20.500" cy="5" r="1.500"/>',
  hwaseong: '<path d="M3 21V11h4v3h3v-3h4v3h3v-3h4v10z"/><path d="M8 21v-3a4 4 0 0 1 8 0v3M12 2v6M9 4h6"/>', daedong: '<path d="M3 5l5-2 8 2 5-2v16l-5 2-8-2-5 2z"/><path d="M8 3v16M16 5v16"/><path d="M5 10l3 2 4-1 4 2 3-1" stroke-dasharray="1.5 1.8"/>',
  phone: '<path d="M10 4h4l-1 8h-2z"/><path d="M12 12v7M8 20h8"/><path d="M14 8h3l1.500 2"/><circle cx="12" cy="4" r="1"/>', xray: '<path d="M8 21v-8l-2-4M10 13V4M12 13V3M14 13V4M16 13V6"/><path d="M8 13h8v8"/><circle cx="12" cy="8" r="1.300" fill="currentColor"/>',
  wright: '<path d="M2 9h20M2 14h20"/><path d="M6 9v5M12 9v5M18 9v5"/><path d="M12 14l-2 5h4z"/>', penicillin: '<circle cx="12" cy="12" r="9"/><circle cx="10" cy="11" r="3" fill="currentColor"/><circle cx="10" cy="11" r="5.500" stroke-dasharray="1.5 2"/><path d="M16.500 15.500h.1M15 7.500h.1M17.500 11h.1"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6"/><path d="M8.500 6.500h7M8.500 17.500h7M10 9.500h4M10 14.500h4"/>', moontv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l-3-4M16 7l3-4"/><circle cx="12" cy="13.500" r="3.500"/>', seoul88: '<circle cx="11" cy="12" r="8"/><path d="M17 17l5 4"/><path d="M5 20h14" stroke-dasharray="2 2"/>',
  home: '<path d="M4 21V9l8-6 8 6v12"/><circle cx="12" cy="11" r="3"/><path d="M12 9.500v1.500h1M9 21v-4h6v4"/>',
};
export const pic = (k, s = 24) => sv(PIC[k] || PIC.home, s);
/* 연도 글 */
export const yrs = (y, o = {}) => y < 0 ? `기원전 ${-y}년${o.c ? '쯤' : ''}` : `${y}년${o.c ? '쯤' : ''}`;
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c - 44032) % 28 ? a : b); };
/* ---------- 목소리 ---------- */
export const V0 = { voice: 1 }; let vo = null; const vk = () => vo ||= speechSynthesis.getVoices().find(v => /ko/i.test(v.lang));
export const talk = t => { if (!V0.voice || !window.speechSynthesis || snd.mute) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, '')); u.lang = 'ko-KR'; u.rate = 1.02; const v = vk(); if (v) u.voice = v; speechSynthesis.speak(u); } catch { } };
export const hush = () => { try { speechSynthesis.cancel(); } catch { } };
/* ---------- 글 ---------- */
let tt = 0; export const toast = (t, s = 2.2) => { const e = $('toast'); e.innerHTML = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), s * 1000); };
let lt = ''; export const line = (who, t, speak = 1) => { const e = $('line'); if (!t) { e.classList.remove('on'); lt = ''; return; } if (lt == who + t) return; lt = who + t; e.children[0].textContent = who || ''; e.children[1].innerHTML = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); speak && talk(t); };
export const title = (a, b, em) => { $('tt').children[0].innerHTML = (em ? `<em>${em}</em>` : '') + a; $('tt').children[1].textContent = b || ''; };
/* 뒤집히는 숫자판 */
let bd = ''; export const board = (y, lab) => { const e = $('board'); if (y == null) { e.classList.remove('on'); bd = ''; return; } e.classList.add('on'); const s = String(Math.abs(Math.round(y))).padStart(4, ' '), k = (y < 0 ? '-' : '') + s + (lab || ''); if (k == bd) return; const old = bd; bd = k; if (e.children.length != 6) e.innerHTML = '<span></span><i></i><i></i><i></i><i></i><span></span>'; e.children[0].textContent = y < 0 ? '기원전' : ''; e.children[0].style.display = y < 0 ? '' : 'none'; for (let i = 0; i < 4; i++) { const c = e.children[i + 1], v = s[i] == ' ' ? '' : s[i]; if (c.textContent != v) { c.textContent = v; c.classList.remove('f'); void c.offsetWidth; c.classList.add('f'); } } e.children[5].textContent = lab || '년'; void old; };
/* 고르기 단추: 정답 자리는 늘 섞는다(부르는 쪽이 섞어 준다) */
export const picks = (L, f) => { const e = $('picks'); if (!L) { e.classList.remove('on'); e.innerHTML = ''; return; } e.innerHTML = L.map((q, i) => `<button class="tk" data-i="${i}">${q.h || q}</button>`).join(''); e.classList.add('on'); e.querySelectorAll('button').forEach(b => b.onclick = () => { snd.on(); f(+b.dataset.i, b); }); return e; };
export const bar = (v, lo, hi, t) => { const e = $('bar'); if (v == null) { e.classList.remove('on'); return; } e.classList.add('on'); const [, u, s] = [0, e.querySelector('u'), e.querySelector('s')]; u.style.left = lo * 100 + '%'; u.style.width = (hi - lo) * 100 + '%'; u.style.display = hi > lo ? '' : 'none'; s.style.width = clamp(v) * 100 + '%'; e.querySelector('em').textContent = t ?? ''; };
export const pad = (L, f) => { const e = $('pad'); if (!L) { e.classList.remove('on'); e.innerHTML = ''; return; } e.innerHTML = L.map((q, i) => `<button data-i="${i}" class="${q.c || ''}" aria-label="${q.t}">${q.ic || ''}<span>${q.t}</span></button>`).join(''); e.classList.add('on'); e.querySelectorAll('button').forEach(b => { const i = +b.dataset.i; b.onpointerdown = ev => { ev.preventDefault(); snd.on(); b.classList.add('dn'); f(i, 1, b); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { if (!b.classList.contains('dn')) return; b.classList.remove('dn'); f(i, 0, b); }; }); return e; };
/* 딱·좋아요·아쉬워요 */
const T2 = ['딱!', '바로 그거예요!', '완벽해요!']; let hits = 0, cmt = 0;
export const pop = (v, x, y, t) => { const e = $('pop'); if (v == 2) hits++; e.className = ''; e.children[0].textContent = t || (v == 2 ? T2[hits % 3] : v == 1 ? '좋아요' : '조금 아쉬워요'); e.style.left = clamp(x, 100, W - 100) + 'px'; e.style.top = clamp(y, 140, H - 160) + 'px'; void e.offsetWidth; e.className = 'g' + v + ' on'; };
export const combo = n => { const e = $('combo'); e.textContent = n > 1 ? `${n}번 연속 딱!` : ''; e.classList.toggle('on', n > 1); clearTimeout(cmt); if (n > 1) cmt = setTimeout(() => e.classList.remove('on'), 2200); };
/* ---------- 창 ---------- */
let mcb = null; export const modal = (h, f) => { const m = $('modal'); m.firstChild.innerHTML = h; m.classList.add('on'); mcb = f; m.firstChild.querySelectorAll('[data-a]').forEach(b => b.onclick = e => { e.stopPropagation(); snd.on(); snd.pop(); f && f(b.dataset.a, b); }); return m.firstChild; };
export const shut = () => { $('modal').classList.remove('on'); $('modal').firstChild.innerHTML = ''; mcb = null; }; export const isOpen = () => $('modal').classList.contains('on') || $('done').classList.contains('on');
$('modal').onclick = e => { if (e.target == $('modal')) shut(); };
/* 도장: 둥근 고무 도장 */
export const stamp = (a, b, s = 86) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}" fill="none" stroke="currentColor"><circle cx="50" cy="50" r="45" stroke-width="5"/><circle cx="50" cy="50" r="37" stroke-width="2"/><path d="M14 50h72" stroke-width="2" stroke-dasharray="3 3"/><text x="50" y="42" text-anchor="middle" fill="currentColor" stroke="none" font-family="BB" font-size="${a.length > 5 ? 15 : 20}">${a}</text><text x="50" y="70" text-anchor="middle" fill="currentColor" stroke="none" font-family="BB" font-size="${b.length > 4 ? 13 : 16}">${b}</text></svg>`;
export const starIc = on => `<svg viewBox="0 0 24 24"${on ? ' class="in"' : ''}><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z" fill="${on ? '#e3bb62' : '#2b21181f'}" stroke="${on ? '#8a6224' : '#2b211833'}" stroke-width="1.400" stroke-linejoin="round"/></svg>`;
/* ---------- 손 그림·화살표·고리 ----------  c = { x,y 누를 곳, hand: tap|drag|turn|hold|lr, to:{x,y} 끌 곳, r 고리, lab 화살표 글, ring 0~1(때 맞추기), arrow:0 } */
const HD = `<g class="hd"><g class="hs"><path d="M23 64h30v13H23z" fill="#2f5d57" stroke="#2b2118" stroke-width="2.200"/><path d="M27 68h22M27 72h22" stroke="#f4ecd8" stroke-width="1.400"/><path d="M14 36V9a6 6 0 0 1 12 0v21c0-5 11-5 11 0 0-4.500 10-4.500 10 1 0-4 9-4 9 1v21c0 9-6 14-15 14H28c-5 0-8-2-11-6L5 44c-2.500-3.500 1.500-7.500 5-5l4 3.500z" fill="#fbf5e6" stroke="#2b2118" stroke-width="2.400" stroke-linejoin="round"/><path d="M26 31v8M37 31v7M47 32v6" stroke="#2b2118" stroke-width="1.600" stroke-linecap="round"/></g></g>`;
const svgH = $('hint'); svgH.innerHTML = `<g class="rg"><circle class="r0" r="40" fill="none" stroke="#f4ecd8" stroke-width="3" stroke-dasharray="7 6"/><circle class="r1" r="40" fill="none" stroke="#e3bb62" stroke-width="5"/></g><path class="tr" fill="none" stroke="#f4ecd8" stroke-width="3.500" stroke-dasharray="2 9" stroke-linecap="round" style="display:none"/><g class="ar"><path d="M0 0L-22-26H-9V-58H9V-26H22Z" fill="#e3bb62" stroke="#2b2118" stroke-width="2.600" stroke-linejoin="round"/></g><g class="lb"><rect rx="6" height="30" fill="#f4ecd8" stroke="#2b2118" stroke-width="2"/><text y="20" text-anchor="middle" fill="#2b2118"></text></g>${HD}`;
const q = s => svgH.querySelector(s), AR = q('.ar'), LB = q('.lb'), LBt = LB.querySelector('text'), LBr = LB.querySelector('rect'), RG = q('.rg'), R1 = q('.r1'), R0 = q('.r0'), HG = q('.hd'), HS = q('.hs'), TR = q('.tr');
const vis = (e, on) => { const c = e.classList.contains('on'); if (c != !!on) e.classList.toggle('on', !!on); };
export const sizeHint = () => svgH.setAttribute('viewBox', `0 0 ${W} ${H}`);
let lab0 = ''; export const HN = { c: null };
export function hint(c, t) {
  HN.c = c || null;
  if (!c) { for (const e of [AR, LB, RG, HG]) vis(e, 0); TR.style.display = 'none'; return; }
  const { x, y } = c, h = c.hand, r = c.r || 40, bob = Math.abs(Math.sin(t * 3.6)) * 12;
  const up = c.up ?? (h == 'turn' ? r + 34 : 46), side = y - up - 64 < 70 ? 1 : 0, ax = side ? x + up + bob + 10 : x, ay = side ? y : y - up - bob;
  vis(AR, c.arrow !== 0); if (c.arrow !== 0) AR.setAttribute('transform', `translate(${ax.toFixed(1)} ${ay.toFixed(1)})${side ? ' rotate(90)' : ''}`);
  const L = c.lab || ''; vis(LB, !!L && c.arrow !== 0); if (L) { if (L != lab0) { LBt.textContent = lab0 = L; const w = Math.max(60, L.length * 15 + 24); LBr.setAttribute('width', w); LBr.setAttribute('x', -w / 2); LBt.setAttribute('x', 0); LB.dataset.w = w; } const w = +LB.dataset.w, lx = clamp(side ? ax + 58 + w / 2 : ax, w / 2 + 6, W - w / 2 - 6), ly = side ? ay - 15 : ay - 96; LB.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)})`); }
  vis(RG, c.ring != null || h == 'hold' || h == 'turn' || h == 'tap'); const ring = c.ring ?? (h == 'hold' ? 1 - (t * .8) % 1 : h == 'tap' ? 1 + .25 * Math.sin(t * 5) : 1); RG.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); R0.setAttribute('r', r); R1.setAttribute('r', (r * Math.max(.2, ring)).toFixed(1)); R1.style.opacity = h == 'turn' ? 0 : c.ring != null && ring > 2.6 ? 0 : 1; R0.style.strokeDasharray = h == 'turn' ? '4 7' : '7 6';
  TR.style.display = (h == 'drag' && c.to) ? '' : 'none'; if (h == 'drag' && c.to) TR.setAttribute('d', `M${x} ${y}L${c.to.x} ${c.to.y}`);
  vis(HG, !!h && c.hand !== 0); if (!h) return; let hx = x, hy = y, s = 1; const f = (t * .75) % 1, e = sm(.12, .78, f);
  if (h == 'tap') s = 1 - .16 * Math.max(0, Math.sin(t * 5)); if (h == 'hold') s = .88;
  /* 박자: 손이 위에서 천천히 내려와 박자 순간에 딱 닿는다(글 못 읽는 아이도 손만 따라 누르면 맞게) */
  if (c.beat != null) { /* 손이 박자보다 0.1초 먼저 닿는다: 손을 보고 누르는 아이의 늦음을 메운다 */ const p = (c.beat + .1 / (c.bper || 1)) % 1, u = p < .1 ? 0 : p < .3 ? sm(.1, .3, p) : p < .5 ? 1 : 1 - ((p - .5) / .5) ** 2; hy = y - u * 52; s = u < .04 ? .86 : 1; }
  /* 물건을 누를 때: 손끝만 동그라미 아래쪽에 닿게(손이 물건을 덮지 않게) */
  if (c.low) hy = y + r * .5;
  if (h == 'drag' && c.to) { hx = mix(x, c.to.x, e); hy = mix(y, c.to.y, e); }
  if (h == 'turn') { const a = -PI / 2 + f * PI * 2; hx = x + Math.cos(a) * r; hy = y + Math.sin(a) * r; }
  if (h == 'lr') { hx = x + Math.sin(t * 2.6) * 60; }
  if (h == 'up') hy = y - e * 90; if (h == 'side') hx = x + e * (c.dx || 90);
  HS.style.opacity = (h == 'drag' || h == 'up' || h == 'side') ? 1 - sm(.82, 1, f) : 1; HG.setAttribute('transform', `translate(${(hx - 20 * s).toFixed(1)} ${(hy - 3 * s).toFixed(1)}) scale(${s.toFixed(3)})`);
}
