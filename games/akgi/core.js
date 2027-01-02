// 공통 바탕: 저장(akgiRoom), 지금 화면(M), 윗줄·카드 같은 화면 틀
import { $, QS, TEST, KEEP, W, H, clamp } from './base.js';
import { P, keysLayout, KBOX, KP, vBase, vLayout, VL, camFor, boardOn, sbOn, SXB } from './inst.js'; import { BL } from './board.js';
export const KEY = 'akgiRoom', KO = { violin: '바이올린', sax: '색소폰' }, VERB = { violin: '켜기', sax: '불기' }, ALT = { violin: '비올라', sax: '테너 색소폰' };
const D0 = () => ({ v: 1, inst: 'violin', lv: 1, set: { mute: 0, vib: 1, col: { violin: 0, sax: 0 }, alt: { violin: 0, sax: 0 }, free: { pz: 0, bpm: 80 } }, learn: { violin: 0, sax: 0 }, at: null, best: {}, used: { violin: 0, sax: 0 }, notes: [], first: 1 });
const ok = (x, f) => { try { return f(x); } catch { return false; } };
/* 망가진 저장도 열리게: 칸마다 모양을 보고 맞는 것만 받는다 */
function load() { const d = D0(); if (TEST && !KEEP) return d; let j = null; try { j = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!j || typeof j != 'object' || j.v != 1) return d;
  if (j.inst == 'violin' || j.inst == 'sax') d.inst = j.inst; if ([0, 1, 2].includes(j.lv)) d.lv = j.lv; d.first = j.first === 0 ? 0 : 1;
  if (j.set && typeof j.set == 'object') { d.set.mute = j.set.mute ? 1 : 0; d.set.vib = j.set.vib === 0 ? 0 : 1; for (const k of ['col', 'alt']) for (const i of ['violin', 'sax']) { const v = j.set[k] && j.set[k][i]; if ([0, 1, 2].includes(v)) d.set[k][i] = v; } const f = j.set.free; if (f && typeof f == 'object') { d.set.free.pz = f.pz ? 1 : 0; if (Number.isFinite(f.bpm) && f.bpm >= 40 && f.bpm <= 208) d.set.free.bpm = Math.round(f.bpm); } if ([0, 1, 2].includes(j.set.nm)) d.set.nm = j.set.nm; if (j.set.auto) d.set.auto = 1; }
  for (const i of ['violin', 'sax']) { const l = j.learn && j.learn[i]; if (Number.isFinite(l) && l >= 0 && l <= 99) d.learn[i] = Math.floor(l); if (j.used && j.used[i]) d.used[i] = 1; }
  if (j.best && typeof j.best == 'object' && !Array.isArray(j.best)) for (const [k, v] of Object.entries(j.best)) if (typeof k == 'string' && Number.isFinite(v) && v >= 0 && v <= 3) d.best[k] = v;
  if (Array.isArray(j.notes)) d.notes = j.notes.filter(Number.isFinite).slice(0, 40);
  const a = j.at; if (a && typeof a == 'object' && ['learn', 'play', 'ear', 'peek', 'free'].includes(a.m) && (a.inst == 'violin' || a.inst == 'sax')) d.at = { m: a.m, inst: a.inst, id: typeof a.id == 'string' ? a.id.slice(0, 20) : '', mode: ['wait', 'beat'].includes(a.mode) ? a.mode : 'wait', i: Number.isFinite(a.i) ? Math.max(0, Math.floor(a.i)) : 0, k: typeof a.k == 'string' ? a.k.slice(0, 12) : '' };
  return d; }
export const D = load();
{ const qi = QS.get('i'); if (qi == 'violin' || qi == 'sax') D.inst = qi; }
export const save = () => { if (TEST && !KEEP) return; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { } };
export const M = { m: 'menu' };
/* 화면 틀: 쓰는 조각만 켠다 */
export function hud(o = {}) { $('hud').classList.toggle('off', !o.on); for (const [id, on] of [['staff', o.staff], ['card', o.card], ['ear', o.ear], ['meter', o.meter], ['keys', o.keys], ['kz', o.keys], ['blow', o.blow], ['tools', o.tools], ['name', o.name]]) $(id).classList.toggle('on', !!on); band(); }
export const title = (b, s = '', k = 0) => { const n = $('nm'); n.querySelector('b').textContent = b; n.querySelector('small').textContent = s; n.querySelector('i').style.width = Math.round(k * 100) + '%'; };
export const port = () => H > W * 1.05;
/* 카드와 도구 자리: 악기와 화면 방향에 따라 손이 닿는 곳(바이올린 두 창·색소폰 키 기둥)을 비운다 */
const isOn = e => e.classList.contains('on'), bot = (...L) => Math.max(56, ...L.filter(e => e && isOn(e)).map(e => e.getBoundingClientRect().bottom));
export function place() { const pt = port(), card = $('card'), tools = $('tools'), staff = $('staff'), ear = $('ear'), meter = $('meter'), sOn = isOn(staff), tOn = isOn(tools), sax = P.inst == 'sax', split = !sax && P.split && P.view != 'menu';
  const top0 = 60 + (tOn ? 54 : 0); Object.assign(tools.style, { top: 'calc(60px + var(--top))', left: '0px', right: '0px', width: '', transform: '', flexWrap: '', rowGap: '' }); Object.assign(staff.style, { top: `calc(${top0}px + var(--top))`, left: '', right: '8px', width: '', height: '', transform: '' }); meter.querySelector('.tr').style.height = '';
  card.style.maxHeight = ''; for (const e of [card, ear]) Object.assign(e.style, { top: 'auto', bottom: 'auto', left: '8px', right: '8px', width: '' });
  const col = (e, x0, x1) => Object.assign(e.style, { left: Math.round(x0) + 'px', right: 'auto', width: Math.round(x1 - x0) + 'px', transform: 'none' });
  const sbd = sax && sbOn(), bd = split && boardOn() || sbd, tb = $('top'), rot = bd && W > H * 1.05, room = rot && H >= 600, cOn = isOn(card); document.documentElement.classList.toggle('bd', bd); document.documentElement.classList.toggle('sbd', sbd); document.documentElement.classList.toggle('bdn', rot && !room); tb.style.right = '';
  /* 색소폰 연주판: 윗줄에 뒤로·이름·도구, 세로는 악기·음 칸 아래에 악보/설명, 가로 태블릿은 위 띠, 가로 폰은 판 위 안내만 */
  if (sbd) { Object.assign(tools.style, { top: 'calc(3px + var(--top))', left: 'auto', right: '6px', width: 'auto', transform: 'none', flexWrap: 'nowrap', rowGap: '' }); tb.style.right = Math.round((tOn ? tools.getBoundingClientRect().width : 0) + 12) + 'px';
    const strip = room && (sOn || cOn) ? 104 : 0; keysLayout(60, strip, sOn || cOn); const B = SXB.SB;
    if (!rot) { const f = B.foot, cw = Math.min(W - 16, 620); col(card, (W - cw) / 2, (W + cw) / 2); Object.assign(card.style, { top: Math.round(f.y) + 'px', maxHeight: Math.round(Math.max(64, f.h)) + 'px' }); col(staff, (W - cw) / 2, (W + cw) / 2); Object.assign(staff.style, { top: Math.round(f.y + 2) + 'px', height: Math.round(Math.max(60, f.h - 4)) + 'px' }); }
    else if (strip) { const x1 = Math.min(W - 12, 12 + 760); col(staff, 12, x1); Object.assign(staff.style, { top: 'calc(50px + var(--top))', height: (strip - 10) + 'px' }); col(card, 12, x1); Object.assign(card.style, { top: 'calc(50px + var(--top))', maxHeight: (strip - 6) + 'px' }); }
    /* 가로 폰: 잠깐 뜨는 안내 글은 키 아래 빈 곳(불기 단추가 있으면 그 옆 넓은 쪽)에, 밑에서 위로 자람 — 음 칸·누를 키를 가리지 않게 */
    else { const bl = B.blow; let x0 = 8, x1 = Math.min(...B.tiles.map(t => t.x)) - 10; if (bl) { const a = bl[0] - bl[2] / 2 - 8, b = bl[0] + bl[2] / 2 + 8; if (a - x0 >= x1 - b) x1 = a; else x0 = b; } const ds = document.documentElement.style; ds.setProperty('--tl', Math.round(x0) + 'px'); ds.setProperty('--tw', Math.round(x1 - x0) + 'px'); ds.setProperty('--tt', 'auto'); ds.setProperty('--tb', 'calc(8px + var(--safe))'); ds.setProperty('--tm', Math.round(H - 60) + 'px'); } }
  /* 바이올린 연주판(옛 '나' 배치): 윗줄 48px 안에 뒤로·이름·도구, 그 아래는 전부 연주판 */
  else if (bd) { Object.assign(tools.style, { top: 'calc(3px + var(--top))', left: 'auto', right: '6px', width: 'auto', transform: 'none', flexWrap: 'nowrap', rowGap: '' }); tb.style.right = Math.round((tOn ? tools.getBoundingClientRect().width : 0) + 12) + 'px';
    /* 가로 태블릿: 제목 줄 밑에 악보·설명 띠(판을 그만큼 좁힘). 가로 폰: 띠를 둘 자리가 없어 악보·설명은 숨기고 판 위 안내만 */
    const strip = rot ? room && (sOn || cOn) ? 104 : 0 : cOn ? H < 720 ? 80 : 96 : sOn ? H < 720 ? 62 : H < 900 ? 76 : 104 : 0; vLayout(strip);
    /* 가로 폰: 잠깐 뜨는 안내 글은 제목 칸 위에(칸과 활 자리를 가리지 않게) */ if (rot && !room) { const r = $('nm').getBoundingClientRect(), ds = document.documentElement.style; ds.setProperty('--tl', Math.round(r.left) + 'px'); ds.setProperty('--tw', Math.round(W - r.left - (tOn ? tools.getBoundingClientRect().width : 0) - 110) + 'px'); ds.setProperty('--tt', 'calc(3px + var(--top))'); ds.setProperty('--tb', 'auto'); ds.setProperty('--tm', Math.round(H - 60) + 'px'); }
    /* 세로: 악보·설명은 윗줄 바로 밑 띠(판을 그만큼 내림) — 활 긋는 자리를 가리지 않는다 */ if (!rot) { const cw = Math.min(W - 12, 640); for (const e of [card, staff]) { col(e, (W - cw) / 2, (W + cw) / 2); e.style.top = 'calc(46px + var(--top))'; } card.style.maxHeight = (strip - 2) + 'px'; staff.style.height = Math.max(56, strip - 4) + 'px'; }
    else { if (strip) { const x1 = Math.min(W - 12, 12 + 760); col(staff, 12, x1); Object.assign(staff.style, { top: 'calc(50px + var(--top))', height: (strip - 10) + 'px' }); col(card, 12, x1); Object.assign(card.style, { top: 'calc(50px + var(--top))', maxHeight: (strip - 6) + 'px' }); } } }
  else if (split) { const L = vBase();
    if (pt) { const sw = Math.min(W - 16, 720); col(staff, (W - sw) / 2, (W + sw) / 2); staff.style.height = (H < 700 ? 84 : H < 900 ? 100 : 120) + 'px'; Object.assign(card.style, { top: sOn ? Math.round(staff.getBoundingClientRect().bottom + 8) + 'px' : `calc(${top0}px + var(--top))`, maxHeight: Math.round(Math.max(96, H * .2)) + 'px' }); }
    else { const x0 = L.xb + 8; col(tools, 0, W); col(staff, x0, W - 8); staff.style.height = Math.round(clamp(H * .26, 84, 128)) + 'px'; col(card, x0, W - 8); Object.assign(card.style, { top: sOn ? Math.round(staff.getBoundingClientRect().bottom + 8) + 'px' : `calc(${top0}px + var(--top))`, maxHeight: Math.round(H * .5) + 'px' }); }
    vLayout(bot(tools, staff, card), tOn ? Math.round(tools.getBoundingClientRect().bottom + 4) : 62); const z = VL.bz, th = clamp(z.h - 64, 56, 150); meter.querySelector('.tr').style.height = th + 'px'; Object.assign(meter.style, { top: Math.round(z.y + (z.h - th - 40) / 2) + 'px', right: '6px' }); }
  else if (sax && !sbd) {
    if (pt) { const sw = Math.min(W - 16, 720); col(staff, (W - sw) / 2, (W + sw) / 2); staff.style.height = (H < 700 ? 84 : H < 900 ? 104 : 120) + 'px'; Object.assign(card.style, { top: sOn ? Math.round(staff.getBoundingClientRect().bottom + 8) + 'px' : `calc(${top0}px + var(--top))`, maxHeight: Math.round(Math.max(110, H * .24)) + 'px' }); keysLayout(bot(tools, staff, card)); }
    else { keysLayout(60); const x0 = KBOX.xl, x1 = KBOX.xr, bl = KP.blow; col(tools, x0 - 8, x1 + 8 + KBOX.sw); col(staff, x0, x1); staff.style.height = Math.round(clamp(H * .2, 72, 128)) + 'px'; const ct = sOn ? staff.getBoundingClientRect().bottom + 8 : top0; col(card, x0, x1); Object.assign(card.style, { top: Math.round(ct) + 'px', maxHeight: Math.round(Math.max(60, bl[1] - bl[2] / 2 - 8 - ct)) + 'px' }); } if (P.view != 'menu') camFor(); }
  else if (pt) Object.assign(card.style, { top: sOn ? Math.round(staff.getBoundingClientRect().bottom + 8) + 'px' : `calc(${top0}px + var(--top))` });
  else { const cw = Math.min(340, W * .42); Object.assign(card.style, { bottom: 'calc(10px + var(--safe))', left: 'auto', right: '62px', width: cw + 'px', maxHeight: H - 20 - (tOn ? 104 : 60) + 'px' }); staff.style.right = (isOn(card) ? 62 + cw + 10 : 62) + 'px'; }
  if (pt) Object.assign(ear.style, { bottom: 'calc(10px + var(--safe))' }); else Object.assign(ear.style, { top: 'calc(60px + var(--top))', left: 'auto', right: '10px', width: 'min(360px,44vw)' });
  if (!split) { const cr = isOn(card) ? card.getBoundingClientRect() : null; Object.assign(meter.style, { top: (pt ? Math.max(H * .56, 300) : 120) + 'px', right: (pt ? 6 : 10) + 'px' }); if (cr && pt && cr.top > H / 2) meter.style.top = Math.min(parseFloat(meter.style.top), cr.top - 190) + 'px'; if (cr && pt && cr.top < H / 2) meter.style.top = Math.max(parseFloat(meter.style.top), cr.bottom + 230) + 'px'; if (isOn(meter)) { const mh = meter.offsetHeight || 200; meter.style.top = Math.max(cr && pt && cr.top < H / 2 ? cr.bottom + 8 : 64, Math.min(parseFloat(meter.style.top), H - mh - 12)) + 'px'; } }
  rotBtn(bd && !sbd, rot); band(); }
/* '가로로' 단추: 배움퀘스트가 게임 창을 눕혀 준다(폰의 자동 회전이 꺼져 있어도). 세로는 지판 오른쪽 빈 기둥, 가로는 윗줄에 '세로로' */
const LR = (() => { try { return parent !== window && matchMedia('(pointer:coarse)').matches && parent.lpRot || null; } catch { return null; } })();
function rotBtn(show, rot) { const b = $('rotb'), on = !!(LR && show && (!rot || LR.isOn())); b.classList.toggle('on', on); if (!on) return; b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="${rot ? 8 : 3}" y="${rot ? 3 : 8}" width="${rot ? 8 : 18}" height="${rot ? 18 : 8}" rx="2"/></svg><span>${rot ? '세로로' : '가로로'}</span>`; b.setAttribute('aria-label', rot ? '세로로' : '가로로');
  if (rot) { $('top').insertBefore(b, $('hint')); b.style.left = b.style.top = ''; } else { $('hud').append(b); Object.assign(b.style, { left: Math.round((BL.gx1 + W) / 2 - 31) + 'px', top: Math.round(BL.gy0 + BL.S * 3.6) + 'px' }); } b.onclick = () => LR.set(!LR.isOn()); }
/* 미션 알림 자리: 곡 이름 줄 아래에서 단추·악보·카드·키를 덮지 않는 빈 곳을 찾는다.
   연주 화면(바이올린 두 창·색소폰 키)은 악보 아래가 바로 누르는 자리라 활 창 아래쪽·불기 단추 옆 빈 곳을 먼저 본다 */
const TW = 200, TH = 62;
const obst = () => [...document.querySelectorAll('#top,#card,#ear,#staff,#tools .bt,#meter,#blow,#keys button,#now')].filter(e => { if (!e.getClientRects().length) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility != 'hidden' && c.display != 'none'; }).map(e => e.getBoundingClientRect());
const hits = (R, l, t, w) => R.some(r => r.left < l + w / 2 && r.right > l - w / 2 && r.top < t + TH && r.bottom > t);
function gap(R, t, mw = 150) { if (t < 0 || t + TH > H - 4) return null; let iv = [[4, W - 4]]; for (const r of R) { if (!(r.top < t + TH && r.bottom > t)) continue; const a = r.left - 6, b = r.right + 6; iv = iv.flatMap(([x, y]) => b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(([u, v]) => v - u > 1)); }
  let best = null; for (const [x, y] of iv) if (y - x >= mw && (!best || y - x > best[1] - best[0])) best = [x, y]; return best && { l: (best[0] + best[1]) / 2, w: Math.min(best[1] - best[0] - 4, W * .94), t }; }
export function band() { const on = id => $(id).classList.contains('on'), menuOn = !$('menu').classList.contains('off'), pt = port(); let t = 6, l = W / 2, w = 0, qf = false; if (!menuOn && !$('hud').classList.contains('off')) { const r = (on('staff') ? $('staff') : on('tools') ? $('tools') : $('nm')).getBoundingClientRect(); if (r.height) t = Math.round(r.bottom + 6); const R = obst(); let sp = null;
    if (document.documentElement.classList.contains('bd') && P.view != 'menu') { const r = $('nm').getBoundingClientRect(); const nw = r.width - 8 < 176, w = nw ? Math.min(176, W - r.left - 10) : r.width - 8; qf = nw; sp = { t: Math.round(r.top + 2), l: Math.round(r.left + (nw ? 4 + w / 2 : r.width / 2)), w: Math.round(w), bd: 1 }; }   /* 제목 칸이 좁으면(도구 단추가 많은 세로 폰) 오른쪽 도구 위로 잠깐 넓혀 두 줄로 다 보이게 */   /* 연주판: 미션 쪽지는 맨 위 제목 칸 안(활·칸을 가리지 않게) */
    else if (P.inst == 'violin' && P.split && P.view != 'menu') { const B = VL.B, bw = Math.min(W / 2 - 50, 230); sp = { t: Math.round(B.y + B.h - TH - 4), l: pt ? 8 + bw / 2 : (B.x + B.x + B.w - 52) / 2, w: pt ? bw : B.w - 64 }; }   /* 세로: 활 창 왼쪽 아래(가운데 활 자리를 비움) */
    else if (P.inst == 'sax' && on('keys') && KP.blow) { const [, by, bs] = KP.blow, e = k => KP[k][1] + KP[k][2] / 2;
      if (pt) { const y0 = Math.max(e('gs'), e('g3')) + 8, y1 = by - bs / 2 - 6, x1 = Math.min(KP.eb[0] - KP.eb[2] / 2, KP.c[0] - KP.c[2] / 2) - 6; sp = { t: Math.round(Math.max(y0, (y0 + y1) / 2 - TH / 2)), l: (4 + x1) / 2, w: x1 - 8 }; }
      else { const x0 = KBOX.xr + 6; sp = { t: Math.round(H - TH - 4), l: x0 + KBOX.sw / 2, w: KBOX.sw - 4 }; } }
    if (sp && !sp.bd && hits(R, sp.l, sp.t, Math.min(TW, sp.w))) sp = null;
    if (!sp && !hits(R, W / 2, t, TW)) sp = { t, l: W / 2, w: 0 };
    const cr = on('card') ? $('card').getBoundingClientRect() : null;
    sp ||= gap(R, t) || (cr && gap(R, Math.round(cr.bottom + 6))) || gap(R, Math.round(H - TH - 10)) || gap(R, Math.round(H - TH - 10), 104) || (cr && gap(R, Math.round(cr.bottom + 6), 104)) || { t, l: W / 2, w: 0 }; ({ t, l, w } = sp); }
  document.documentElement.classList.toggle('qc', !!w && w < 170 && !document.documentElement.classList.contains('bd')); document.documentElement.classList.toggle('qfix', qf);
  const ds = document.documentElement.style; ds.setProperty('--qt', t + 'px'); ds.setProperty('--ql', Math.round(l) + 'px'); ds.setProperty('--qw', w ? Math.round(w) + 'px' : '94vw');
  const ov = document.querySelector('#menu .ov'), r = ov && ov.getBoundingClientRect(); if (r && r.height) $('menu').style.setProperty('--fog', Math.round(H - r.top + 46) + 'px'); }
