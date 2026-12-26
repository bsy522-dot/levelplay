// 농장 미션 열 가지와 선물 셋(꽃길 · 풍차 · 조랑말). 어떤 놀이에서 했든 실제로 한 일을 보고 깨진다
import { T, S, PI, R, mesh, box, cyl, ball, cone, M0, snd } from './base.js';
import { Quest } from '../_common/quest.js?v=2';
import { X } from './ctx.js';
import { hAt } from './world.js';
import { CROP } from './data.js';
import { setPony, herd } from './beasts.js';
import { talk, isModal, shut, bubble } from './ui.js';
const $ = id => document.getElementById(id);
const I = {
  sow: '<path d="M12 21v-8"/><path d="M12 13C12 8.5 9 6 4.5 6c0 4.500 3 7 7.5 7z"/><path d="M12 15c0-3.500 2.5-6 7.5-6 0 3.5-2.5 6-7.5 6z"/><path d="M6 21h12"/>',
  crop: '<path d="M3 10h18l-2.2 10H5.2z"/><path d="M8 10l4-6 4 6"/><path d="M9 14v3M12 14v3M15 14v3"/>',
  sell: '<path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-4h4v4"/>',
  egg: '<path d="M12 3c3.5 0 6.500 6 6.500 10.5a6.5 6.5 0 0 1-13 0C5.5 9 8.5 3 12 3z"/>',
  cheese: '<path d="M3 17L13 6l8 6v5z"/><path d="M3 17v3h18v-3"/><circle cx="10" cy="14.500" r="1.300"/><circle cx="16" cy="14" r="1"/>',
  trans: '<path d="M3 20h18"/><path d="M7 20c0-5-1.5-8-3.5-10M7 20c0-5 1-9 4-11M17 20c0-5-1-8-3-10M17 20c0-5 1.500-8 3.5-10"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5V14"/><path d="M12 17.5h.01"/>',
  ssal: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M7 11c0-3 2.2-5 5-5s5 2 5 5"/><path d="M9 20.500h6"/>',
  four: '<path d="M12 21v-6"/><path d="M12 15c-4 0-6-2-6-6 4 0 6 2 6 6zM12 15c4 0 6-2 6-6-4 0-6 2-6 6z"/><circle cx="6" cy="20" r="1.500"/><circle cx="18" cy="20" r="1.500"/>',
  ribbon: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L6 21l3.5-2 2.5 2M15.5 13.5L18 21l-3.5-2"/>',
  flower: '<circle cx="12" cy="6.5" r="2.6"/><circle cx="17" cy="10.2" r="2.6"/><circle cx="15.1" cy="15.9" r="2.6"/><circle cx="8.9" cy="15.9" r="2.6"/><circle cx="7" cy="10.2" r="2.6"/><circle cx="12" cy="11.5" r="1.8" fill="currentColor"/>',
  mill: '<path d="M9.5 21l1.500-9h2l1.5 9z"/><path d="M12 10L6.5 4.5M12 10l5.5-5.5M12 10l-5.5 5.5M12 10l5.500 5.5"/>',
  pony: '<path d="M5 20v-6c0-3 2-5 5-5h4l2.5-4.500 1 2.500 2.5 1.5-1 3h-2.5"/><path d="M8 14v6M15 11v9"/><path d="M5 14c-1.500 0-2 1-2 2"/>' };
// 놀이를 열고(하던 게 있으면 그 자리부터) 필요하면 그 놀이의 몇째 할 일로 바로 간다
const hv = g => ((X.S && X.S.inv[g]) || []).reduce((a, b) => a + b[0], 0);
const play = (m, at) => { const jump = () => { const M = X.Story.M, i = typeof at == 'function' ? at() : at; if (i != null && M && M.id == m && M.i != i) X.Story.begin(m, i); };
  if (X.Kit.on) X.Kit.close(); if (X.work) X.Work.quit(1); shut();
  if (!X.title && X.S && X.mode == m) return jump();
  if (!X.title && X.S) X.save();
  const r = X.runOf(m); if (r) { X.start(m, r, { noAt: at != null }); return jump(); }
  X.askLv(() => { X.start(m); jump(); }); };
const tut = () => play('tut'), pets = i => () => play('pets', i), free = () => play('free');
export const Q = Quest({ game: 'nongjang', name: '햇살 농장', test: X.test && !/[?&]save/.test(location.search), mute: () => snd.mute, say: t => talk(t),
  busy: () => !!(X.work || (X.Kit && X.Kit.on) || isModal() || X.busy || $('fade').classList.contains('on')), onGift: () => gifts(),
  css: { a: '#ffc93c', g: '#3f8f4e', p: '#fffaf0', i: '#3b2a1a', s: '#76674f' }, ch: [
    { t: '첫걸음', done: '씨앗이 돈이 되는 한 바퀴를 해냈어요.', gift: { t: '꽃길', s: '집에서 밭까지 꽃이 피었어요', ic: I.flower, go: () => show(0) }, L: [
      { id: 'sow', t: '모종 심기', s: '갈아 놓은 두둑에 모종을 심어요', ic: I.sow, go: tut },
      { id: 'crop', t: '첫 수확', s: '다 자란 작물을 거둬요', ic: I.crop, go: tut },
      { id: 'sell', t: '장터에서 팔기', s: '거둔 것을 장터에 팔아요', ic: I.sell, go: tut }] },
    { t: '솜씨', done: '동물을 돌보고, 만들고, 따져 볼 줄 알아요.', gift: { t: '풍차', s: '농장에 빙글빙글 풍차가 섰어요', ic: I.mill, go: () => show(1) }, L: [
      { id: 'egg', t: '달걀 줍기', s: '닭장 둥지에서 달걀을 주워요', ic: I.egg, go: pets(0) },
      { id: 'cheese', t: '치즈 만들기', s: '젖을 짜서 가공소에서 치즈로 만들어요', ic: I.cheese, go: pets(() => hv('milk') >= 10 ? 3 : 2) },
      { id: 'trans', t: '모내기', s: '논에 줄을 맞춰 모를 심어요', ic: I.trans, go: () => play('rice') },
      { id: 'quiz', t: '장터 문제 맞히기', s: '값이 왜 바뀌는지 한 번에 맞혀요', ic: I.quiz, go: () => play('eco') }] },
    { t: '큰 도전', done: '햇살 농장의 진짜 농부예요.', gift: { t: '조랑말', s: '조랑말이 농장 마당에서 뛰놀아요', ic: I.pony, go: () => show(2) }, L: [
      { id: 'ssal', t: '쌀 한 그릇', s: '볍씨부터 방앗간까지 쌀을 만들어요', ic: I.ssal, go: () => play('rice') },
      { id: 'four', t: '네 가지 작물 거두기', s: '철마다 다른 작물을 길러 거둬요', n: 4, ic: I.four, go: free },
      { id: 'ribbon', t: '품평회 리본', s: '10월 25일 가을 품평회에 잘 키운 것을 내요', ic: I.ribbon, go: free }] }] });
/* ---------- 한 일을 보고 깬다 ---------- */
// 진행 알림(1/4)을 먼저 띄우고 '미션 성공'은 그 뒤에 줄 세운다(먼저 띄우면 진행 알림이 덮어쓴다)
const crop = g => { const h = X.prog.hk ||= {}; if (!h[g]) { h[g] = 1; X.saveProg(); } Q.best('four', Object.keys(h).length); Q.hit('crop'); };
X.on.push((e, d) => { if (!X.S || X.title) return; const k = d && d.kind;
  if (e == 'work' && d.ok) { if (k == 'plant') Q.hit('sow'); if (k == 'trans') Q.hit('trans'); }
  if (e == 'harvest' && d.q > 0) { if (d.g == 'egg') Q.hit('egg'); else if (CROP[d.g] || d.g == 'apple') crop(d.g); }
  if (e == 'reap') crop('rice');
  if (e == 'sold' || e == 'stall') Q.hit('sell');
  if (e == 'made' && d.r) { if (k == 'cheese') Q.hit('cheese'); if (k == 'ssal') Q.hit('ssal'); }
  if (e == 'quiz' && d.first) Q.hit('quiz');
  if (e == 'ribbon') Q.hit('ribbon'); });
/* 미션이 생기기 전에 해 둔 일은 축하 없이 인정한다(장터 경제 교실은 처음부터 물건이 있어 빼고 본다) */
export function old() { const L = [], P = X.prog || {}, hk = X.prog.hk ||= {}; let n0 = Object.keys(hk).length;
  if (P.tut) L.push('sow', 'crop', 'sell'); if (P.pets) L.push('egg', 'cheese'); if (P.rice) L.push('trans', 'ssal');
  for (const r of X.allRuns()) { const s = r && r.S; if (!s || !s.st || r.mode == 'eco') continue; const m = s.st.made || {};
    if (s.st.hv > 0) L.push('crop'); if (Object.values(s.st.sold || {}).some(v => v > 0)) L.push('sell'); if (m.egg > 0) L.push('egg'); if (m.cheese > 0) L.push('cheese'); if (m.ssal > 0) L.push('ssal');
    if ((s.rib || []).length) L.push('ribbon'); if ((s.paddy || []).some(p => p.c)) L.push('trans'); if ((s.beds || []).some(b => b.c)) L.push('sow');
    for (const g of Object.keys(m)) if (m[g] > 0 && (CROP[g] || g == 'apple' || g == 'rice')) hk[g] = 1; }
  if (Object.keys(hk).length > n0) X.saveProg(); if (Object.keys(hk).length >= 4) L.push('four'); Q.grant(L); if (Object.keys(hk).length && !Q.done('four')) Q.best('four', Object.keys(hk).length); }
/* ---------- 선물: 농장에 눈에 보이게 남는다 ---------- */
export const WM = [-6.3, -8.7]; // 풍차 자리: 집 앞 왼쪽 풀밭(첫 화면에서도 보인다)
const FL = ['#ff6b6b', '#ffd23f', '#ff9ecf', '#ffffff', '#ff9f43'];
function flowers() { const gs = [], P = [[.5, -10.3], [3.6, -7], [3.8, 6], [3.6, 12.5]]; let k = 0;
  for (let j = 0; j < P.length - 1; j++) { const [ax, az] = P[j], [bx, bz] = P[j + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / .4), nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let i = 0; i <= n; i++) { const t = i / n, x0 = ax + (bx - ax) * t, z0 = az + (bz - az) * t;
      for (const sd of [-1, 1]) { const x = x0 + nx * sd * 1.2 + (R() - .5) * .14, z = z0 + nz * sd * 1.2 + (R() - .5) * .14;
        if (x < 3.4 && x > -7.6 && z > -5 && z < 5) continue; if (x > 4 && Math.abs(z - 6) < 1.3) continue; if (j == 0 && i < 2) continue;
        for (const o of [0, .38]) { const xx = x + nx * sd * o, zz = z + nz * sd * o, y = hAt(xx, zz), h = .3 + R() * .18 - o * .2, c = FL[k++ % FL.length];
          gs.push(cyl(.016, .018, h, '#4f9a3a', xx, y + h / 2, zz, 4), ball(.06, '#5fae45', xx + .05, y + .08, zz, 1.7, .4, .8, 5), ball(.12, c, xx, y + h + .04, zz, 1, .72, 1, 7), ball(.045, c == '#ffd23f' ? '#ff9f43' : '#ffd23f', xx, y + h + .11, zz, 1, .6, 1, 5)); } } } }
  // 집 앞 꽃 아치
  const ax = .5 + 3.1 * .42, az = -10.3 + 3.3 * .42, A = [cyl(.06, .07, 2.1, '#8a5a3a', -1.05, 1.05, 0, 6), cyl(.06, .07, 2.1, '#8a5a3a', 1.05, 1.05, 0, 6)];
  const arc = new T.TorusGeometry(1.05, .055, 6, 18, PI); arc.translate(0, 2.1, 0); A.push(paintArc(arc));
  for (let i = 0; i <= 12; i++) { const a = i / 12 * PI, x = Math.cos(a) * 1.05, y = 2.1 + Math.sin(a) * 1.05; A.push(ball(.13, FL[i % FL.length], x, y, .02, 1, 1, .8, 7), ball(.1, '#5fae45', x * .96, y - .08, -.08, 1.2, .7, .6, 5)); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) A.push(ball(.1, FL[(i + 2) % FL.length], s * 1.05 + s * .05, .5 + i * .36, .07, 1, 1, .8, 6));
  const arch = mesh(A); arch.position.set(ax, hAt(ax, az), az); arch.rotation.y = Math.atan2(-.69, -.73); S.add(arch);
  const fl = mesh(gs); fl.castShadow = false; S.add(fl); return [fl, arch]; }
const paintArc = g => { const n = g.attributes.position.count, c = new Float32Array(n * 3), q = new T.Color('#8a5a3a'); for (let i = 0; i < n; i++) c.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
let hub = null;
function windmill() { const [x, z] = WM, g = new T.Group(); g.position.set(x, hAt(x, z), z); g.rotation.y = .25;
  mesh([cyl(1.3, 1.55, .5, '#b5ada2', 0, .25, 0, 8), cyl(.85, 1.25, 4.2, '#f3e6cc', 0, 2.6, 0, 8), cyl(.98, .98, .16, '#8a5a3a', 0, 4.72, 0, 8), cone(1.18, 1.5, '#c8553d', 0, 5.55, 0, 8), box(.7, 1.25, .14, '#7a5236', 0, 1.05, 1.24), box(.46, .46, .1, '#7ab6d9', 0, 3.05, 1.02), box(.58, .08, .12, '#8a5a3a', 0, 2.79, 1.04), box(.5, .5, .1, '#7ab6d9', 0, 1.9, -1.15)], M0, g);
  hub = new T.Group(); hub.position.set(0, 4.55, 1.08); g.add(hub); const B = [ball(.2, '#7a5236', 0, 0, .08, 1, 1, .8, 10)];
  for (let i = 0; i < 4; i++) { const a = i * PI / 2, L = [box(.1, 2.7, .08, '#7a5236', 0, 1.45, 0), box(.62, 2.15, .04, '#fff8ea', .37, 1.62, -.03), ...[0, 1, 2, 3].map(k => box(.66, .04, .06, '#7a5236', .37, .75 + k * .58, .01)), box(.04, 2.15, .06, '#7a5236', .68, 1.62, .01)]; for (const q of L) { q.rotateZ(a); B.push(q); } }
  mesh(B, M0, hub); S.add(g); return g; }
X.onTick(dt => { if (hub) hub.rotation.z -= dt * .9; });
let G0 = null, G1 = null;
export function gifts() { if (Q.has(0) && !G0) G0 = flowers(); if (Q.has(1) && !G1) { G1 = windmill(); X.obst && X.obst.push([WM, 1.7]); } setPony(Q.has(2)); }
/* '써 보기': 선물이 있는 곳을 보여 준다 */
function show(i) { if (X.title || !X.S) return; X.cardOff(); if (i == 0) X.look(2, -6.5, 13, .35, .68); if (i == 1) X.look(WM[0] + .5, WM[1] + 1.5, 15, .3, .5, 2);
  if (i == 2) { const p = herd.find(a => a.k == 'pony' && a.G.visible); if (p) { p.tx = p.x; p.tz = p.z; p.w = 6; p.ry = X.CV.tyaw + PI / 2 - .5; X.look(p.x, p.z, 6, .3, .42, .6); setTimeout(() => { const s = X.toScreenV(p.G.position.clone().setY(p.G.position.y + 1.6)); bubble('히힝!', s.x, s.y); }, 900); } } }
X.Q = Q; X.strip = e => Q.strip(e); X.gifts = gifts; X.giftsOn = () => [!!(G0 && G0[0].parent), !!(G1 && G1.parent), herd.some(a => a.k == 'pony' && a.G.visible)];
