// 화면 도구: 그림 단추, 알림, 말풍선, 손가락 표시, 아래 판, 끌어 놓기, 목소리
export const $ = i => document.getElementById(i), R = Math.random;
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 정답 자리를 섞되, 바로 앞 문제와 같은 자리에 오지 않게
let lastAt = -1; export const mixAns = (ans, other) => { const n = other.length + 1; let at; do at = R() * n | 0; while (n > 1 && at == lastAt && R() < .85); lastAt = at; const o = shuffle(other); o.splice(at, 0, ans); return o; };
const S = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const IC = {
  back: S('<path d="M15 5l-7 7 7 7"/>', 2.4), exit: S('<path d="M10 5l-6 7 6 7M4 12h11a5 5 0 0 1 5 5v2"/>', 2.2), gear: S('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>'),
  vo: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke-width="1.6"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'), vox: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke-width="1.6"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill="currentColor" stroke="#b07a12" stroke-width="1" stroke-linejoin="round"/></svg>',
  brush: S('<path d="M14.5 4.5l5 5-7.5 7.5-5-5z" fill="currentColor" fill-opacity=".18"/><path d="M7 12l-2.6 2.6c-1.2 1.2-1 3 .4 4.1 1 .8 2.3.8 3.3-.2L10.6 16"/><path d="M14.5 4.5l5 5"/>'),
  pen: S('<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>'), undo: S('<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -5)"/>'),
  eye: S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'), ear: S('<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.5"/><path d="M10 10a2 2 0 0 1 4 0"/>'),
  ok: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6), again: S('<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4v4h-4"/>'), next: S('<path d="M5 12h13M13 6l6 6-6 6"/>', 2.4), hint: S('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  write: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#f6e7c9"/><path d="M10 12h17M10 12v17h20" stroke="#221a16" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="M29 6l5 5-9 11-5 1 1-5z" fill="#cf4a2e"/></svg>',
  sori: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#dcebf5"/><path d="M11 25c3 5 15 5 18 0" stroke="#cf4a2e" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M11 25c5-2 13-2 18 0" stroke="#cf4a2e" stroke-width="2.2" fill="#f6a48c"/><path d="M14 12c0-2 12-2 12 0" stroke="#2f5d8a" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="31" cy="12" r="2" fill="#2f5d8a"/><circle cx="34" cy="17" r="1.4" fill="#2f5d8a"/></svg>',
  jitgi: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#fbe1d6"/><rect x="7" y="9" width="12" height="13" rx="3" fill="#f2b9a2"/><rect x="21" y="9" width="12" height="13" rx="3" fill="#a9cbe4"/><rect x="11" y="24" width="18" height="10" rx="3" fill="#a8d8bb"/><path d="M10 13h6v5M24 12v7M24 15.5h5M15 29h10" stroke="#3a2a1c" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  mal: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#dff1e6"/><path d="M9 12h15l7 7-7 7H9z" fill="#fffdf6" stroke="#2f8a6a" stroke-width="2.2" stroke-linejoin="round"/><circle cx="13" cy="19" r="2" fill="#2f8a6a"/><path d="M17 17h7M17 21h5" stroke="#2b2420" stroke-width="2" stroke-linecap="round"/></svg>',
  keys: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#ece3f5"/><rect x="6" y="12" width="28" height="17" rx="3" fill="#fff" stroke="#6a4c93" stroke-width="2"/><path d="M10 17h2M15 17h2M20 17h2M25 17h2M30 17h0M11 21h2M16 21h2M21 21h2M26 21h2M14 25h12" stroke="#6a4c93" stroke-width="2.2" stroke-linecap="round"/></svg>',
  first: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#fff3e8"/><circle cx="20" cy="20" r="11.5" fill="#cf4a2e"/><path d="M17 14v12l9.5-6z" fill="#fff"/></svg>',
  pick: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#f3e8d3"/><rect x="8" y="8" width="11" height="11" rx="3" fill="#f2b9a2"/><rect x="21" y="8" width="11" height="11" rx="3" fill="#a9cbe4"/><rect x="8" y="21" width="11" height="11" rx="3" fill="#a8d8bb"/><rect x="21" y="21" width="11" height="11" rx="3" fill="#d7c6ea"/></svg>',
  book: '<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="8" fill="#f6e7c9"/><path d="M9 11c3.5-1.5 7.5-1.5 11 1 3.5-2.5 7.5-2.5 11-1v18c-3.5-1.5-7.5-1.5-11 1-3.5-2.5-7.5-2.5-11-1z" fill="#fffaf0" stroke="#7a4a2a" stroke-width="2" stroke-linejoin="round"/><path d="M20 12v18" stroke="#7a4a2a" stroke-width="2"/><path d="M12 16h5M12 20h5M23 16h5M23 20h5" stroke="#cf4a2e" stroke-width="1.8" stroke-linecap="round"/></svg>',
  story: S('<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6.5c2.5-2 5.5-2 8-1v13c-2.5-1-5.5-1-8 1-2.5-2-5.5-2-8-1z"/><path d="M12 6.5v12.5"/>'), lamp: '<svg viewBox="0 0 24 24"><path d="M12 2v2" stroke="#7a4a2a" stroke-width="2"/><rect x="7" y="4" width="10" height="3" rx="1" fill="#2b2420"/><path d="M7 7h10l1 7H6z" fill="#2f5d8a"/><path d="M6 14h12l-1 5H7z" fill="#cf4a2e"/><rect x="8" y="19" width="8" height="2.5" rx="1" fill="#2b2420"/></svg>'
};
export const starRow = (n, of = 3) => `<div class="st">${Array.from({ length: of }, (_, i) => `<span style="color:${i < n ? '#f2b630' : '#e3d6bd'}">${IC.star}</span>`).join('')}</div>`;

let tt = 0; export const toast = (m, ms = 2200) => { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), ms); };
// 아래 판(고르기·결과): html 과 data-a 단추를 누르면 cb(값)
export const sheet = (html, cb) => { const s = $('sheet'), d = s.firstElementChild; d.innerHTML = html; s.classList.add('on'); d.scrollTop = 0; d.onclick = e => { const b = e.target.closest('[data-a]'); if (b) cb?.(b.dataset.a, b); }; s.onclick = e => { if (e.target == s) { shut(); cb?.('x'); } }; return d; };
export const shut = () => $('sheet').classList.remove('on'), sheetOn = () => $('sheet').classList.contains('on');

/* 손가락 표시: 점 하나를 가리키거나, 길을 따라 움직인다 */
let hp = null; const hd = () => $('hand');
export const hand = {
  at(x, y) { hp = null; const e = hd(); e.style.transition = 'opacity .25s'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.opacity = 1; e.style.transform = ''; },
  // 가리키기는 길잡이(guide.js)가 맡는다. 이 손은 '써 보이기'처럼 붓을 따라가는 데만 쓴다
  tap() { }, path() { },
  hide() { hp = null; hd().style.opacity = 0; },
  tick(dt) { if (!hp) return; const e = hd(); hp.t += dt; if (hp.tap) { e.style.transform = `scale(${1 - .12 * Math.max(0, Math.sin(hp.t * 5))})`; return; } const k = Math.min(1, (hp.t % (hp.dur + .6)) / hp.dur), P = hp.pts, f = k * (P.length - 1), i = Math.min(P.length - 2, f | 0), u = f - i; e.style.left = P[i][0] + (P[i + 1][0] - P[i][0]) * u + 'px'; e.style.top = P[i][1] + (P[i + 1][1] - P[i][1]) * u + 'px'; e.style.opacity = hp.t % (hp.dur + .6) > hp.dur + .3 ? 0 : 1; if (!hp.loop && hp.t > hp.dur + .5) this.hide(); }
};

/* 끌어 놓기: 누르면 떠오른 복사본이 손가락을 따라오고, 놓은 자리에서 drop(x,y)가 참이면 받아 준다 */
// tap 이 있으면: 끌지 않고 톡 누르기만 해도 tap() 이 대신 옮겨 준다(끌기를 못 하는 아이도 끝까지)
export function dragger(el, { drop, move, pick, tap, cls = 'fly' } = {}) {
  el.onpointerdown = e => {
    if (el.classList.contains('gone')) return; e.preventDefault(); pick?.(); const x0 = e.clientX, y0 = e.clientY, t0 = performance.now(); let far = 0; const f = el.cloneNode(true); f.classList.add(cls); document.body.append(f); const mv = q => { far = Math.max(far, Math.hypot(q.clientX - x0, q.clientY - y0)); f.style.left = q.clientX + 'px'; f.style.top = q.clientY + 'px'; move?.(q.clientX, q.clientY); }; mv(e); el.classList.add('gone');
    const up = q => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); f.remove(); if (tap && q.type == 'pointerup' && far < 14 && performance.now() - t0 < 900) { el.classList.remove('gone'); tap(); return; } const ok = q.type == 'pointerup' && drop(q.clientX, q.clientY); if (!ok) el.classList.remove('gone'); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
}

/* 목소리: 한국어 목소리가 있으면 읽어 주고, 없으면 글로만 */
const SY = window.speechSynthesis; let VO = null, on = 1;
const pickV = () => { const v = SY?.getVoices?.() || []; VO = v.find(q => /ko[-_]KR/i.test(q.lang) && /google|natural|online/i.test(q.name)) || v.find(q => /^ko/i.test(q.lang)) || null; };
if (SY) { pickV(); SY.onvoiceschanged = pickV; }
export const voice = {
  get ok() { return !!(SY && VO); }, get on() { return on; }, set on(v) { on = v; if (!v) SY?.cancel(); },
  say(t, rate = .9) { if (!on || !SY || !VO) return false; try { SY.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.voice = VO; u.rate = rate; u.pitch = 1.05; SY.speak(u); return true; } catch { return false; } }
};

// 놀이를 바꾸거나 나가면 기다리던 일(다음 문제 띄우기 등)을 모두 거둔다 — 사라진 칸에 쓰다 멈추지 않게
const TM = new Set(); export const later = (f, ms) => { const id = setTimeout(() => { TM.delete(id); f(); }, ms); TM.add(id); return id; }; export const cancelLater = () => { TM.forEach(clearTimeout); TM.clear(); };
// 조각이 제자리로 날아가 놓인다(톡 눌렀을 때). cb(x,y) 가 참이면 놓인 것
export function fly(el, x, y, cb) {
  if (!el?.isConnected || el.classList.contains('gone')) return; const r = el.getBoundingClientRect(), f = el.cloneNode(true); f.classList.add('fly'); f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.top + r.height / 2 + 'px'; document.body.append(f); el.classList.add('gone');
  requestAnimationFrame(() => { f.style.transition = 'left .3s ease-in-out,top .3s ease-in-out'; f.style.left = x + 'px'; f.style.top = y + 'px'; });
  later(() => { f.remove(); const ok = cb(x, y); if (!ok && el.isConnected) el.classList.remove('gone'); }, 330);
}
