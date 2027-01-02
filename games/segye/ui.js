// 화면 부품: 선 그림 아이콘, 알림, 안내 한 줄, 카드·창, 손 그림과 화살표, 이름표, 뒤로 가기 차례
import { $, clamp, hand, snd, talk, hush, V0, W, H } from './base.js';
const I = (d, o = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${o}>${d}</svg>`;
export const ICO = { back: I('<path d="M15 5l-7 7 7 7"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), set: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.300"/><circle cx="8" cy="17" r="2.300"/>'), out: I('<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M14 8l4 4-4 4M18 12H9"/>'),
  pass: I('<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10.500" r="3.300"/><path d="M8.700 10.500h6.600M12 7.200c-1.200 1.900-1.200 4.700 0 6.600M12 7.200c1.200 1.900 1.200 4.700 0 6.600M9 17h6"/>'),
  plane: I('<path d="M21 12.500c0-.9-.8-1.500-1.700-1.500H14L9.300 3.500H7.500L10 11H5.700L4 8.700H2.500L3.700 12.500 2.500 16.300H4L5.700 14H10l-2.500 7.500h1.800L14 14h5.300c.9 0 1.700-.6 1.700-1.500z"/>'),
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.600 2.600 3.800 5.600 3.800 9s-1.200 6.400-3.800 9c-2.600-2.600-3.800-5.600-3.800-9S9.400 5.600 12 3z"/>'),
  where: I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'),
  flag: I('<path d="M5 21V4"/><path d="M5 4.500h13l-2.500 4L18 12.500H5"/>'), quiz: I('<path d="M4 6.500C4 5.100 5.100 4 6.500 4h11C18.900 4 20 5.100 20 6.500v8c0 1.400-1.100 2.500-2.500 2.500H11l-4.500 3.500V17A2.500 2.500 0 0 1 4 14.500z"/><path d="M10 8.800a2.100 2.100 0 1 1 2.900 1.900c-.6.300-.9.700-.9 1.300M12 14v.1"/>'),
  next: I('<path d="M9 5l7 7-7 7"/>'), ok: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), say: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
  cam: I('<path d="M4 8h3l1.800-2.500h6.400L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.600"/>'), zi: I('<path d="M12 5v14M5 12h14"/>'), zo: I('<path d="M5 12h14"/>'), clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
  sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>'), moon: I('<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>'),
  pin: I('<path d="M12 21s-6.500-6-6.500-11A6.500 6.500 0 0 1 18.500 10c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/>'), lock: I('<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>'),
  redo: I('<path d="M19 12a7 7 0 1 1-2.200-5.100"/><path d="M19.500 3.500v4.200h-4.200"/>'), star: I('<path d="M12 4.200l2.350 4.900 5.350.7-3.900 3.750.950 5.350L12 16.300l-4.750 2.600.950-5.350-3.900-3.750 5.350-.7z"/>'), balloon: I('<path d="M12 3a6.500 6.500 0 0 0-6.500 6.500c0 3.500 3.500 6.500 5 7.500h3c1.500-1 5-4 5-7.500A6.500 6.500 0 0 0 12 3z"/><path d="M12 3c-2 2-2.600 4.500-2.600 6.500S10 15 10.500 17M12 3c2 2 2.600 4.500 2.600 6.500S14 15 13.500 17M10.500 17l.5 2.500h2l.5-2.500M10.500 21.500h3"/>'),
  trophy: I('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1.500 4.500 3.200 4.700M16 6h3c0 3-1.500 4.500-3.200 4.700M12 13v4M8.500 20.500h7L15 17H9z"/>'), wind: I('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>'), fire: I('<path d="M12 3c.5 4 5 5.500 5 11a5 5 0 0 1-10 0c0-2.500 1.100-3.700 2.100-4.800.3 1.400 1 2.100 1.800 2.400C10.500 9 10.600 6 12 3z"/>'),
  look: I('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'), hi: I('<path d="M7 11V6.500a1.500 1.500 0 0 1 3 0V11M10 10V4.500a1.500 1.500 0 0 1 3 0V10M13 10V5.500a1.500 1.500 0 0 1 3 0V12M16 9.500a1.500 1.500 0 0 1 3 0V14c0 4-2.700 7-6.500 7-2.800 0-4.300-1.200-5.800-3.400L4.300 13.700c-.8-1.200.4-2.600 1.700-1.900L7 13"/>'),
  paint: I('<path d="M14.500 4.500l5 5L10 19H5v-5z"/><path d="M12.500 6.500l5 5"/>'), home: I('<path d="M4 11l8-6.500 8 6.500M6 9.500V20h12V9.500"/>'), cal: I('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>') };
export const euro = w => { const c = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (c > 0 && c != 8 ? '으로' : '로'); };
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c <= 11171 && c % 28 ? a : b); };
/* 알림 */
let tt = 0, st = 0; export const toast = (t, s = 2.6) => { const e = $('toast'); e.innerHTML = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), s * 1000); };
export const say = (t, s = .9, c = '') => { const e = $('say'); e.textContent = t; e.className = 'on ' + c; clearTimeout(st); st = setTimeout(() => e.className = c, s * 1000); };
export const speak = t => V0.voice && talk(t);
/* 안내 한 줄(+작은 글, 걸음 점) */
let tipT = ''; export const tip = (t, small = '', dots = null, quiet) => { const e = $('tip'); if (!t) { e.classList.remove('on'); tipT = ''; return; } const h = `${t}${small ? `<small>${small}</small>` : ''}${dots ? `<div class="ds">${Array.from({ length: dots[1] }, (_, i) => `<i class="${i < dots[0] ? 'on' : i == dots[0] ? 'now' : ''}"></i>`).join('')}</div>` : ''}`; if (h == tipT) return; tipT = h; e.innerHTML = h; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (!quiet) speak(t.replace(/<[^>]+>/g, '')); };
export const title = (a, b = '') => { $('ttl').innerHTML = a ? `<b>${a}</b>${b ? `<small>${b}</small>` : ''}` : ''; };
/* 아래쪽 칸들: 카드 / 단추 줄 / 손으로 하는 판 */
const box = (id, h, on) => { const e = $(id); if (h == null) { e.classList.remove('on'); e.innerHTML = ''; return e; } e.innerHTML = h; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (on) e.querySelectorAll('[data-a]').forEach(b => b.onclick = ev => { ev.stopPropagation(); snd.on(); snd.pop(); on(b.dataset.a, b); }); return e; };
export const card = (h, on) => box('card', h, on), bar = (h, on) => box('bar', h, on), pan = (h, on, bare) => { const e = box('pan', h, on); e.classList.toggle('bare', !!bare); return e; };
export const clearUI = () => { card(); bar(); pan(); tip(); hint(); };
export const ticket = (a, t, s, ic = 'plane', c = '') => `<div class="tkw"><button class="tk ${c}" data-a="${a}"><span class="st">${ICO[ic]}</span><span class="bd"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button></div>`;
/* 창 */
export const modal = (h, on, big) => { const m = $('modal'), d = m.firstChild; d.className = big ? 'big' : ''; d.innerHTML = h; m.classList.add('on'); d.scrollTop = 0; d.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { snd.on(); snd.pop(); on && on(b.dataset.a, b); }); return d; };
export const shut = () => { $('modal').classList.remove('on'); $('modal').firstChild.innerHTML = ''; hush(); }, isOpen = () => $('modal').classList.contains('on');
export const fade = (c = '#fff', d = .5) => { const e = $('fade'); e.style.transition = 'none'; e.style.background = c; e.style.opacity = 1; requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transition = `opacity ${d}s`; e.style.opacity = 0; })); };
/* ---------- 손 그림·화살표: 다음에 할 것 하나를 늘 가리킨다 ----------
   hint(f, key): f() → {x, y, lab(화살표 글), drag:[dx,dy](끌기 손짓), help(가리킨 것을 톡 눌렀을 때 할 일)} 또는 null.
   같은 손길(key)을 세 번 해 본 사람에게는 잠깐 기다렸다가 보여 준다 */
export const fam = { n: {}, save: () => { } }; let hp = null, hk = '', since = 0, idle = 0;
addEventListener('pointerdown', () => idle = performance.now(), true);
export const hint = (f = null, key = '') => { hp = f; hk = key; since = performance.now(); if (!f) for (const i of ['hnd', 'ring', 'arw']) $(i).classList.remove('on'); };
export const hintGet = () => [hp, hk];
export const did = k => { if (!k) return; fam.n[k] = (fam.n[k] || 0) + 1; fam.save(); };
export const hintAt = () => { if (!hp) return null; try { return hp(); } catch { return null; } };
const overEl = sel => { const e = typeof sel == 'string' ? document.querySelector(sel) : sel; if (!e || !e.isConnected) return null; const r = e.getBoundingClientRect(); if (!r.width) return null; return { x: r.left + r.width * .5, y: r.top + r.height * .55 }; };
export const at = (sel, o = {}) => () => { const p = overEl(sel); return p && { ...p, ...o }; };
hand.help = (x, y) => { const q = hintAt(); if (!q || !(q.help || q.drag) || Math.hypot(x - q.x, y - q.y) > (q.r || 90)) return 0; /* 미는 일은 대신 해 주지 않는다 */ if (q.drag) { toast('손가락을 대고 쭉 밀어요', 1.8); return 1; } q.help(); did(hk); return 1; };
/* 손·이름표는 글을 가리지 않는다: 보이는 글자 칸을 모아, 손끝은 그대로 두고 손 방향·이름표 자리만 고른다 */
const ROOTS = '#card,#pan,#tip,#modal.on,#top,#menu,#bar,#toast.on,#say.on,#qs,.qx-l,.qx-c,.qx-mini';
const shown = e => { for (let p = e; p && p != document.body; p = p.parentElement) { const q = getComputedStyle(p); if (q.display == 'none' || q.visibility == 'hidden' || (+q.opacity < .05 && !p.classList.contains('on')) || p.classList.contains('off')) return 0; } return 1; };
export const textRects = () => { const out = []; for (const r of document.querySelectorAll(ROOTS)) { if (!r.getClientRects().length || !shown(r)) continue; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim() || !n.parentElement || n.parentElement.closest('#arw,#hnd')) continue; const g = document.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) if (b.width > 1 && b.height > 1 && b.bottom > 0 && b.top < innerHeight) out.push([b.left, b.top, b.right, b.bottom]); } } return out; };
const HB = [-14, 1, 28, 52], over = (b, T) => { let n = 0; for (const t of T) if (b[0] < t[2] - 1 && t[0] < b[2] - 1 && b[1] < t[3] - 1 && t[1] < b[3] - 1) n += (Math.min(b[2], t[2]) - Math.max(b[0], t[0])) * (Math.min(b[3], t[3]) - Math.max(b[1], t[1])); return n; };
export const handBox = (x, y, k, fx, fy) => { const a = HB.map(v => v * k), X = fx > 0 ? [x + a[0], x + a[2]] : [x - a[2], x - a[0]], Y = fy > 0 ? [y + a[1], y + a[3] + 6] : [y - a[3] - 6, y - a[1]]; return [X[0], Y[0], X[1], Y[1]]; };
const inScr = b => b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight;
const DIRS = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
let lay = null, layK = '', layT = 0, hl = null;
const layout = (q, ar) => { const T = textRects(), el = q.drag ? null : document.elementFromPoint(q.x, q.y), btn = el && el.closest('button'), r = btn && btn.getBoundingClientRect(), big = !!btn && r.width >= 40 && !!(btn.innerText || '').trim();
  let best = null; const tryH = (x, y, k) => { for (const [fx, fy] of DIRS) { let b = handBox(x, y, k, fx, fy); if (q.drag) { const e = handBox(x + q.drag[0], y + q.drag[1], k, fx, fy); b = [Math.min(b[0], e[0]), Math.min(b[1], e[1]), Math.max(b[2], e[2]), Math.max(b[3], e[3])]; } const n = over(b, T) + (inScr(b) ? 0 : 1e5); if (!best || n < best.n) best = { x, y, k, fx, fy, n, b }; if (!n) return 1; } return 0; };
  if (big) { /* 큰 단추: 이름표 없이, 손끝을 단추 안의 글 없는 곳에 */ for (const [x, y] of [[r.right - 24, r.top + r.height * .32], [r.left + 22, r.top + r.height * .3], [r.right - 24, r.bottom - 12], [r.left + 22, r.bottom - 12], [r.left + r.width / 2, r.top + 8], [r.left + r.width / 2, r.bottom - 8]]) if (tryH(x, y, .78)) break; return { ...best, btn, lab: null }; }
  tryH(q.x, q.y, q.drag ? 1 : .9); if (!q.lab) return { ...best, btn: null, lab: null };
  const w = ar.offsetWidth, h = ar.offsetHeight, hb = best.b, T2 = [...T, hb]; let lab = null;
  for (const [d, x, y] of [['u', q.x - w / 2, q.y - h - 30], ['d', q.x - w / 2, q.y + 32], ['l', q.x - w - 30, q.y - h / 2], ['r', q.x + 30, q.y - h / 2]]) { const lw = d == 'l' || d == 'r' ? w + 6 : w, b = [x, y, x + lw, y + h]; if (inScr(b) && b[1] > 56 && !over(b, T2)) { lab = { d, x, y }; break; } }
  return { ...best, btn: null, lab }; };
export const hintLay = () => lay;
export const hintDraw = (t, off) => { const q = off ? null : hintAt(), wait = (fam.n[hk] || 0) >= 3 ? 6000 : 500, show = q && performance.now() - Math.max(since, idle) > wait && !$('say').classList.contains('on'); /* '찾았어요' 같은 큰 글이 떠 있는 동안은 손을 쉰다 */ const hd = $('hnd'), rg = $('ring'), ar = $('arw');
  if (!show) { for (const i of ['hnd', 'ring', 'arw']) $(i).classList.remove('on'); if (hl) hl.classList.remove('hl'), hl = null; lay = null; return; }
  if (q.lab && ar.firstChild.textContent != q.lab) ar.firstChild.textContent = q.lab;
  const key = `${hk}|${q.lab}|${Math.round(q.x / 3)}|${Math.round(q.y / 3)}|${!!q.drag}|${$('say').className}|${$('toast').className}|${$('tip').className}|${$('card').className}|${$('pan').className}`, now = performance.now(); if (key != layK || now - layT > 300) { ar.style.flexDirection = ''; ar.lastChild.style.transform = ''; lay = layout(q, ar); layK = key; layT = now; }
  const L = lay; if (hl != L.btn) { if (hl) hl.classList.remove('hl'); hl = L.btn; if (hl) hl.classList.add('hl'); }
  hd.classList.add('on'); rg.classList.toggle('on', !L.btn && !q.drag); ar.classList.toggle('on', !!L.lab);
  let hx = L.x, hy = L.y; if (q.drag) { const f = (t * .7) % 1, e = f < .15 ? 0 : f > .8 ? 1 : (f - .15) / .65; hx += q.drag[0] * e; hy += q.drag[1] * e; hd.style.opacity = f > .85 ? 0 : 1; } else { hd.style.opacity = 1; hy += L.fy * Math.abs(Math.sin(t * 4)) * 6; }
  hd.style.transform = `translate(${(hx - 22).toFixed(1)}px,${(hy - 4).toFixed(1)}px) scale(${(L.k * L.fx).toFixed(2)},${(L.k * L.fy).toFixed(2)})`; rg.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
  if (L.lab) { const b = Math.abs(Math.sin(t * 3.5)) * 6, d = L.lab.d, D = { u: ['', '', 0, -b], d: ['column-reverse', 'rotate(180deg)', 0, b], l: ['row', 'rotate(-90deg)', -b, 0], r: ['row-reverse', 'rotate(90deg)', b, 0] }[d]; ar.style.flexDirection = D[0]; ar.lastChild.style.transform = D[1]; ar.style.transform = `translate(${(L.lab.x + D[2]).toFixed(1)}px,${(L.lab.y + D[3]).toFixed(1)}px)`; } };
/* ---------- 이름표: 겹치면 덜 중요한 것을 숨긴다 ---------- */
const tg = {}; export const tag = (k, p, t, c = '', pri = 0) => { let e = tg[k]; if (!p) { if (e) e.style.display = 'none'; return; } if (!e) { e = tg[k] = document.createElement('span'); $('tags').append(e); } if (e._t != t) e.innerHTML = e._t = t, e._w = 0; if (e.className != c) e.className = c, e._w = 0; e.style.display = ''; e._f = 1; if (!e._w) { e._w = e.offsetWidth; e._h = e.offsetHeight; } const x = p.x - e._w / 2, y = p.up ? p.y - e._h : p.y; e._r = [x, y, x + e._w, y + e._h, pri]; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; e.style.opacity = p.o ?? 1; };
export const tagEnd = () => { const L = []; for (const k in tg) { const e = tg[k]; if (!e._f) { if (e.style.display != 'none') e.style.display = 'none'; continue; } e._f = 0; L.push(e); } L.sort((a, b) => b._r[4] - a._r[4]); const ok = []; for (const e of L) { const r = e._r, hit = ok.some(q => r[0] < q[2] - 1 && r[2] > q[0] + 1 && r[1] < q[3] - 1 && r[3] > q[1] + 1); if (hit && r[4] < 9) e.style.opacity = 0; else ok.push(r); } };
export const tagsOff = () => { for (const k in tg) tg[k].style.display = 'none'; };
/* ---------- 뒤로 가기: 한 화면씩. 배움퀘스트 안에서는 lpBack, 혼자 열면 폰 뒤로가기(popstate) ---------- */
// 어디로 돌아갈지는 지금 화면이 정한다(nav.fn). 창이 열려 있으면 창부터 닫는다
const solo = parent == window; let arm = 0;
export const nav = { fn: () => 0, back() { if (isOpen()) { const x = $('modal').querySelector('.x'); x ? x.click() : shut(); return 1; } return nav.fn() ? 1 : 0; } };
window.lpBack = () => nav.back();
const trap = () => { try { history.pushState({ sg: 1 }, ''); } catch { } };
if (solo) { trap(); addEventListener('popstate', () => { if (nav.back()) { arm = 0; trap(); return; } if (arm) { history.back(); return; } arm = 1; trap(); toast('한 번 더 누르면 나가요'); setTimeout(() => arm = 0, 2200); }); }
