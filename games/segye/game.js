// 세계 여행: 첫 화면 · 첫 여행(배우기) · 여행하기 · 세 놀이 · 여권 · 미션. 화면은 지구본(GS) 또는 내려선 곳(S) 하나만 그린다
import { $, clamp, ren, S, cam, GS, GC, W, H, hand, snd, V0, talk, loaded, wrap, D2R } from './base.js';
import { ICO, toast, say, tip, title, card, bar, pan, clearUI, ticket, modal, shut, isOpen, hint, hintGet, hintAt, did, at, hintDraw, tagEnd, nav, josa, euro } from './ui.js';
import { L, BY, CT, km, fmt, hours, nmOf } from './data.js';
import { G, drawGlobe } from './globe.js';
import { LIV } from './plane.js';
import { P as PP, build, clear, drawPlace, view, plane as dPlane } from './place.js';
import { loadNat, NEED_NAT } from './lmx.js';
import { A, arrive, hideFolk, intro, ACT, photo, stamp, stampSVG, stampOf, tickAct } from './act.js';
import { FIDS, flagSVG } from './flags.js';
import { SV, save, TEST, Qs, LVN } from './st.js';
import { Quest, autosave } from '../_common/quest.js?v=3';
import { CX, where, doc, flags, pinAt } from './quiz.js';
let VIEW = 'globe', MODE = null, tok = 0;
const live = k => k == tok, idx = id => L.findIndex(c => c.id == id), ro = n => n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10;
const nStamp = () => L.filter(c => SV.seen[c.id] && SV.seen[c.id].s).length, conts = () => new Set(L.filter(c => SV.seen[c.id] && SV.seen[c.id].s).map(c => c.ct)).size;
const livOf = () => LIV.find(l => l.id == SV.liv) || LIV[0];
/* ---------- 미션 ---------- */
const I = { home: '<path d="M12 21s-6.5-6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5-6.5 11-6.5 11z"/><path d="M9 10.5l3-2.5 3 2.5V13H9z"/>', fly: '<path d="M21 12.5c0-.9-.8-1.5-1.7-1.5H14L9.3 3.5H7.5L10 11H5.7L4 8.7H2.5L3.7 12.5 2.5 16.3H4L5.7 14H10l-2.5 7.5h1.8L14 14h5.3c.9 0 1.7-.6 1.7-1.5z"/>', stamp: '<path d="M9 3h6v5l3 3v2H6v-2l3-3z"/><path d="M5 16h14v3H5z"/>', hello: '<path d="M4 6.5C4 5.1 5.1 4 6.5 4h11C18.9 4 20 5.1 20 6.5v7c0 1.4-1.1 2.5-2.5 2.5H11l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 10h7"/>', flag: '<path d="M5 21V4"/><path d="M5 4.5h13l-2.5 4L18 12.5H5"/>', where: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', seven: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>', time: '<circle cx="8" cy="12" r="5"/><circle cx="17" cy="12" r="4"/><path d="M8 9.5V12l1.5 1M17 10v2h1.5"/>', circle: '<circle cx="12" cy="12" r="9"/><path d="M4.5 15c3-7 12-9 15-6"/><circle cx="4.5" cy="15" r="1.3" fill="currentColor"/><circle cx="19.5" cy="9" r="1.3" fill="currentColor"/>', round: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19.5 3.5v4.2h-4.2"/>' };
const Q = Quest({ game: 'segye', name: '세계 여행', test: TEST && !Qs.has('save'), mute: () => snd.mute, say: t => V0.voice && talk(t), busy: () => isOpen() || !!G.flight || (VIEW == 'place' && !!A.cur), onGift: () => gifts(), css: { a: '#e7ae37', g: '#2c8a6b', p: '#fbf7ec', i: '#22313b', s: '#66727b' }, ch: [
  { t: '첫걸음', done: '우리나라를 찾고, 비행기로 날아가서, 여권에 첫 도장을 받았어요.', gift: { t: '내 비행기 색', b: '색 고르기', s: '다섯 가지 색 가운데 골라 칠해요', ic: I.fly, go: () => livery() }, L: [
    { id: 'home', t: '지구에서 우리나라 찾기', s: '지구본에서 빨간 핀 대한민국을 눌러요', ic: I.home, go: () => SV.tut ? setMode('trip', { sel: 'kr' }) : setMode('tour') },
    { id: 'fly', t: '비행기 타고 날아가기', s: '가고 싶은 곳을 누르고 날아가요', ic: I.fly, go: () => SV.tut ? setMode('trip') : setMode('tour') },
    { id: 'stamp', t: '여권에 첫 도장 받기', s: '내려서 놀고, 사진 찍고, 도장을 쾅', ic: I.stamp, go: () => SV.tut ? setMode('trip') : setMode('tour') }] },
  { t: '여행 솜씨', done: '세 나라 말로 인사하고, 국기를 만들고, 지도에서 나라를 찾았어요.', gift: { t: '열기구', b: '타 보기', s: '비행기 대신 열기구를 타고 지구를 날아요', ic: '<path d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 3.5 3.5 6.5 5 7.5h3c1.5-1 5-4 5-7.5A6.5 6.5 0 0 0 12 3z"/><path d="M10.5 17l.5 2.5h2l.5-2.5M10.5 21.5h3"/>', go: () => { SV.ride = 'balloon'; save(); gifts(); setMode('trip'); } }, L: [
    { id: 'hello', t: '세 나라 말로 인사하기', s: '그곳 친구를 만나 그 나라 말로 인사해요', n: 3, u: '곳', ic: I.hello, go: () => setMode('trip', { act: 'hi' }) },
    { id: 'flag', t: '국기 세 개 만들기', s: '색을 골라 국기를 칠해요', n: 3, u: '개', ic: I.flag, go: () => start('flags') },
    { id: 'where', t: '단서 듣고 다섯 곳 찾기', s: '어디로 날아갈까에서 핀을 찾아 눌러요', n: 5, u: '곳', ic: I.where, go: () => start('where') },
    { id: 'clock', t: '그곳 시각 맞추기', s: '런던·모스크바·뉴욕에서 시계를 맞춰요', ic: I.clock, go: () => setMode('trip', { act: 'clock' }) }] },
  { t: '큰 도전', done: '일곱 대륙을 다 밟고, 시차와 하늘길까지 알게 됐어요.', gift: { t: '금빛 여권', b: '여권 보기', s: '여권이 금빛으로 바뀌고, 날아온 하늘길이 지구에 금빛으로 남아요', ic: ICO.pass.replace(/<\/?svg[^>]*>/g, ''), go: () => { menu(); passport(); } }, L: [
    { id: 'seven', t: '일곱 대륙 도장 모으기', s: '아시아부터 남극까지 대륙마다 도장 하나', n: 7, u: '대륙', ic: I.seven, go: () => setMode('trip', { ct: 1 }) },
    { id: 'time', t: '시차 문제 세 개 맞히기', s: '세계 박사에서 다른 나라 시각을 맞혀요', n: 3, u: '개', ic: I.time, go: () => start('doc', { only: 'time' }) },
    { id: 'circle', t: '가장 짧은 하늘길 찾기', s: '둥근 지구에서 가장 짧은 길을 골라요', ic: I.circle, go: () => start('doc', { only: 'circle' }) },
    { id: 'round', t: '지구 한 바퀴 날기', s: '날아간 거리를 모아 4만 km', n: 4, u: '만 km', ic: I.round, now: () => ({ t: `지금까지 ${fmt(SV.km)}km`, k: SV.km / 40000 }), go: () => setMode('trip') }] }] });
const gifts = () => { if (!Q.has(1)) SV.ride = 'plane'; const lv = Q.has(0) ? livOf() : LIV[0]; G.ride(SV.ride, lv); dPlane.set(lv); for (const e of [$('pass'), $('pass2')]) e.classList.toggle('gold', Q.has(2)); trail(); };
const trail = () => G.trail(Q.has(2) ? SV.hist.slice(-40).map(([a, b]) => [BY[a], BY[b]]).filter(p => p[0] && p[1] && p[0] != p[1]) : []);
A.onHit = (k, v) => { if (k == 'hello') Q.best('hello', SV.hello.length); if (k == 'flag') Q.best('flag', FIDS.filter(id => SV.flags[id]).length); if (k == 'clock') Q.hit('clock'); if (k == 'stamp') { if (v) Q.hit('stamp'); Q.best('seven', conts()); G.visited.add(A.c); } save(); };
/* ---------- 화면 틀 ---------- */
const hud = on => { $('hud').classList.toggle('off', !on); $('menu').classList.toggle('off', !!on); $('zoom').classList.toggle('on', !!on); };
const chip = m => { const e = $('lv'); if (!m) { e.classList.remove('on'); return; } const l = SV.lv[m] ?? 0; e.innerHTML = `<i>${[0, 1, 2].map(i => `<b class="${i <= l ? 'on' : ''}"></b>`).join('')}</i>${LVN[l]}`; e.dataset.m = m; e.classList.add('on'); };
const toGlobe = () => { if (VIEW == 'globe') return; VIEW = 'globe'; hideFolk(); clear(); A.cur = null; ren.toneMappingExposure = 1; };
/* ---------- 놀이 바꾸기 ---------- */
const MO = {};
const setMode = (m, o = {}) => { tok++; if (G.flight) { const f = G.flight; G.flight = null; f.res(); } const h = BY[SV.at]; if (h) G.at = { la: h.la, lo: h.lo }; /* 하늘길 보기 비행이 끝나기 전에 떠나도 비행기는 제자리로 */ if (isOpen()) shut(); if (MODE && MODE.leave) MODE.leave(); MODE = m ? MO[m] : null; clearUI(); G.arrow(null); G.spot(0); G.spot(1); G.hideRoute(); A.cur = null; toGlobe(); chip(null); G.auto = 0; G.names = 1; L.forEach((x, i) => G.show[i] = 1); G.sel = -1; if (!MODE) return; hud(1); if (o.resume && SV.cam) G.look(SV.cam.la, SV.cam.lo, SV.cam.d); MODE.enter(o); };
const WHY = { tour: '여행하며 나라 이름과 이름난 곳, 그곳의 말과 시각을 배워요.', where: where.why, flags: flags.why, doc: doc.why };
const LVD = { tour: ['그림과 쉬운 말로 봐요', '사람 수·넓이·시차도 함께 봐요', '숫자를 그대로 봐요. 어른도 배워요'], where: ['네 곳 가운데 골라요', '스물여섯 곳 가운데 골라요', '이름 없이 지도만 보고 골라요'], flags: ['옅은 밑그림을 따라 칠해요', '작은 본보기를 보며 칠해요', '기억해서 칠해요. 태극기는 괘 자리까지'], doc: ['둘 가운데 하나를 골라요', '수도·넓이·사람 수·시차', '어른 문제: 시차 계산과 가장 짧은 하늘길'] };
const MN = { tour: '여행하기', where: '어디로 날아갈까', flags: '국기 만들기', doc: '세계 박사' };
const levelSheet = (m, first) => { const l = SV.lv[m] ?? 0; modal(`<button class="x" data-a="x">${ICO.x}</button><h2>${MN[m]}</h2><p>${WHY[m]}</p><div class="lvs">${[0, 1, 2].map(i => `<button data-a="${i}" class="${i == l ? 'on' : ''}" ${i == l ? 'data-h="고르기"' : ''}><i>${[0, 1, 2].map(j => `<b class="${j <= i ? 'on' : ''}"></b>`).join('')}</i><span><b>${LVN[i]}</b><small>${LVD[m][i]}</small></span></button>`).join('')}</div><p class="sm2">${first ? '언제든 위쪽 단추로 바꿀 수 있어요.' : ''}</p>`, a => { shut(); if (a == 'x') return; const v = +a; if (v != SV.lv[m]) { SV.lv[m] = v; save(); chip(m == 'tour' ? 'tour' : m); MODE && MODE.relevel && MODE.relevel(); } }); };
const start = (m, o = {}) => { const first = SV.lv[m] == null; if (first) { SV.lv[m] = m == 'doc' ? 1 : 0; save(); } setMode(m, o); if (first && !o.only) levelSheet(m, 1); };
CX.Q = Q; CX.live = live; CX.tok = () => tok; CX.chip = chip; CX.menu = () => menu(); CX.trip = o => setMode('trip', o);
/* ---------- 날아가기 ---------- */
const flyTo = CX.flyTo = async (c, o = {}) => { const A0 = { ...G.at }, d = km(A0, c); G.sel = idx(c.id); card(); hint(null); const nm = nmOf(c); tip(`${euro(nm)} 날아가요`, d > 50 ? `${fmt(ro(d))}km · 곧게 날면 약 ${hours(d)}` : '', null, 1); snd.hum(.22); bar(`<button class="bt2" data-a="s">${ICO.next}빨리 가기</button>`, () => G.skip());
  await G.fly(A0, c, o); snd.hum(0); bar(); G.at = { la: c.la, lo: c.lo }; if (d > 50) { SV.km += d; SV.hist.push([SV.at, c.id]); if (SV.hist.length > 60) SV.hist.splice(0, SV.hist.length - 60); Q.hit('fly'); Q.best('round', SV.km / 10000); } SV.at = c.id; save(); trail(); };
/* ---------- 내려선 곳 한 바퀴: 소개 → 놀이 → 사진 → 도장 (걸음마다 저장) ---------- */
const visit = async (c, o = {}) => { const k = tok, ok = () => live(k); if (NEED_NAT.has(c.id)) { await loadNat(); if (!ok()) return; } /* 진짜 나무가 서는 곳은 나무 파일을 먼저 받는다(한 번만) */ hint(null); card(); bar(); pan(); tip(); VIEW = 'place'; A.c = c.id; G.at = { la: c.la, lo: c.lo }; SV.at = c.id; build(c); title(nmOf(c), c.lm); chip(MODE == MO.tour ? null : 'tour');
  const step = s => { SV.pos = { ...SV.pos, id: c.id, step: s }; save(); }; let st = o.step || 'intro'; step(st); await arrive(c, o.quick); if (!ok()) return;
  if (st == 'intro') { await intro(c); if (!ok()) return; st = 'act'; step(st); }
  if (st == 'act') { await ACT[c.act](c); if (!ok()) return; A.cur = null; st = 'photo'; step(st); }
  if (st == 'photo') { await photo(c); if (!ok()) return; st = 'stamp'; step(st); }
  if (st == 'stamp') { await stamp(c); if (!ok()) return; st = 'end'; step(st); }
  title(nmOf(c), `도장 ${nStamp()} / ${L.length}`); if (o.done) return o.done(c); endCard(c); };
const endCard = c => { tip(); card(`<div class="hd">${stampOf(c)}<div><h2>${nmOf(c)} 여행 끝</h2><small>도장 ${nStamp()} / ${L.length}</small></div></div><p>${nextLine()}</p><div class="row"><button class="bt2" data-a="s">${ICO.look}더 둘러보기</button><button class="bt2 r" data-a="g">${ICO.globe}다음 여행지</button></div>`, a => { card(); if (a == 'g') MO.trip.globe(); else { tip('손가락으로 밀어 둘러봐요', '두 손가락으로 벌리면 가까이 보여요', null, 1); bar(ticket('g', '다음 여행지 고르기', '지구본으로 돌아가요', 'globe'), () => MO.trip.globe()); hint(at('#bar .tk', { lab: '다음 여행지' }), 'go'); } }); hint(at('#card [data-a=g]', { lab: '다음 여행지' }), 'go'); };
const nextLine = () => { const n = conts(); if (n < 7) { const miss = Object.keys(CT).filter(k => !L.some(c => c.ct == k && SV.seen[c.id] && SV.seen[c.id].s)); return `아직 도장이 없는 대륙: ${miss.map(k => CT[k]).join(', ')}.`; } return `${L.length - nStamp()}곳이 더 기다리고 있어요.`; };
/* ---------- 여행하기 ---------- */
MO.trip = { key: 'trip',
  enter(o) { this.o = o; chip('tour'); const p = SV.pos && SV.pos.m == 'trip' ? SV.pos : null; if (p && p.id && p.step && p.step != 'end' && BY[p.id]) { visit(BY[p.id], { step: p.step, quick: 1 }); return; } SV.pos = { m: 'trip' }; save(); this.globe(o); if (SV.lv.tour == null) { SV.lv.tour = 0; save(); levelSheet('tour', 1); } },
  globe(o = {}) { tok++; toGlobe(); clearUI(); SV.pos = { m: 'trip' }; save(); title('여행하기', `도장 ${nStamp()} / ${L.length}`); chip('tour'); G.names = 1; G.sel = -1; this.sel = null;
    tip('가고 싶은 곳을 눌러요', '지구를 밀어 돌리고, 두 손가락으로 벌려 봐요', null, 1); if (o.fly) return this.select(BY[o.fly]); if (o.sel) return this.select(BY[o.sel]);
    const nx = (Q.next() || {}).id, m = o.act || o.ct ? o : nx == 'hello' ? { act: 'hi' } : nx == 'clock' ? { act: 'clock' } : nx == 'seven' ? { ct: 1 } : null; /* 다음 미션에 맞는 곳을 먼저 권한다 */
    const sg = this.suggest(m || o); if (sg) { G.look(sg.la, sg.lo, G.td); const i = idx(sg.id), t0 = performance.now(); hint(() => performance.now() - t0 > (o.act || o.ct ? 600 : m ? 2500 : 5000) ? pinAt(i, nmOf(sg), () => this.select(sg))() : null, 'pin'); } },
  suggest(o) { const un = L.filter(c => !(SV.seen[c.id] && SV.seen[c.id].s) && c.id != SV.at), near = l => l.sort((a, b) => km(G.at, a) - km(G.at, b))[0];
    if (o.act == 'hi') return near(L.filter(c => c.act == 'hi' && !SV.hello.includes(c.id))) || near(L.filter(c => c.act == 'hi'));
    if (o.act == 'clock') return near(L.filter(c => c.act == 'clock' && c.id != SV.at));
    if (o.ct) { const have = new Set(L.filter(c => SV.seen[c.id] && SV.seen[c.id].s).map(c => c.ct)); return near(un.filter(c => !have.has(c.ct))) || near(un); }
    return near(un) || null; },
  tap(p) { if (p.i >= 0) this.select(L[p.i]); },
  select(c) { const i = idx(c.id); this.sel = c; G.sel = i; G.look(c.la, c.lo, Math.min(G.td, G.dOf(.7))); snd.sel(); if (c.home) Q.hit('home'); const here = SV.at == c.id, d = km(G.at, c), done = SV.seen[c.id] && SV.seen[c.id].s;
    card(`<button class="x" data-a="x">${ICO.x}</button><div class="hd">${stampOf(c)}<div><h2>${nmOf(c)}</h2><small>${c.lm} · ${CT[c.ct]}${done ? ' · 도장 받음' : ''}</small></div></div>${c.home ? '<p>우리나라예요. 오른쪽 바다가 동해, 동해 가운데 작은 섬이 독도예요.</p>' : ''}<div class="row">${ticket('f', here ? '여기에 내리기' : `${euro(nmOf(c))} 날아가기`, here ? '다시 둘러봐요' : `${fmt(ro(d))}km · 곧게 날면 약 ${hours(d)}`, 'plane')}</div>`, a => { if (a == 'x') { card(); G.sel = -1; this.sel = null; return; } this.go(c); });
    hint(at('#card .tk', { lab: here ? '내리기' : '날아가기' }), 'fly'); },
  async go(c) { const k = tok; card(); tip(); if (SV.at != c.id || km(G.at, c) > 50) await flyTo(c); if (!live(k)) return; visit(c); },
  back() { if (VIEW == 'place') { this.globe(); return 1; } if (this.sel) { card(); G.sel = -1; this.sel = null; return 1; } menu(); return 1; },
  leave() { this.sel = null; } };
/* ---------- 첫 여행: 기본 손길을 한 번씩 ---------- */
MO.tour = { key: 'tour',
  enter() { const p = SV.pos && SV.pos.m == 'tour' ? SV.pos : { m: 'tour', s: 0 }; this.run(p); },
  pin(id, t, s, dots) { const i = idx(id); tip(t, s, dots); return new Promise(r => { this.want = { i, r }; hint(pinAt(i, nmOf(BY[id]), () => this.tap({ i })), 'tpin'); }); },
  tap(p) { const w = this.want; if (!w) { if (p.i >= 0) toast('손이 가리키는 곳을 눌러요'); return; } if (p.i == w.i) { this.want = null; hint(null); G.sel = p.i; snd.good(); w.r(); } else if (p.i >= 0) { snd.tick(); toast(`그곳은 ${josa(nmOf(L[p.i]), '이에요', '예요')}. 손이 가리키는 곳을 눌러요`); } },
  until(f) { const k = tok; return new Promise(r => { this.wait = () => { if (!live(k)) { this.wait = null; return; } if (f()) { this.wait = null; r(); } }; }); },
  note(h, p, b = '다음') { return new Promise(r => { card(`<div class="hd">${h}</div><p>${p}</p><div class="row"><button class="bt2 r" data-a="n">${ICO.next}${b}</button></div>`, () => { card(); r(); }); hint(at('#card .bt2.r', { lab: b }), 'go'); }); },
  async run(p) { const k = tok, ok = () => live(k), s0 = p.s || 0, set = (s, x = {}) => { SV.pos = { m: 'tour', s, ...x }; save(); }; title('첫 여행', '하나씩 배워요'); G.names = 1; const kr = BY.kr, fr = BY.fr;
    if (s0 <= 0) { set(0); G.at = { la: kr.la, lo: kr.lo }; SV.at = 'kr'; G.look(32, 112, G.dFit); await this.pin('kr', '우리나라를 찾아 톡 눌러요', '빨간 핀이 대한민국이에요', [0, 5]); if (!ok()) return; Q.hit('home'); say('찾았어요', 1, 'g');
      await this.note(`${stampOf(kr)}<div><h2>대한민국</h2><small>우리 집</small></div>`, '여기가 우리나라예요. 오른쪽 바다가 동해, 동해 가운데 작은 섬이 독도예요.'); if (!ok()) return; }
    if (s0 <= 1) { set(1); G.sel = -1; tip('지구를 손가락으로 밀어서 돌려요', '유럽 쪽으로 돌려 봐요', [1, 5]); this.dragged = 0; hint(() => ({ x: W / 2 + 70, y: H * .47, drag: [-140, 0], lab: '밀어 돌려요', help: () => G.look(46, 14, G.td) }), 'drag');
      await this.until(() => this.dragged > 260 || Math.abs(wrap((G.lo - 14) * D2R)) < 32 * D2R && Math.abs(G.la - 46) < 30); if (!ok()) return; hint(null); snd.ok(); }
    if (s0 <= 2) { set(2); G.look(46, 8, G.td); tip('두 손가락으로 벌리면 가까이 보여요', '오른쪽 + 단추를 눌러도 돼요', [2, 5]); hint(at('#zoom [data-z="1"]', { lab: '가까이' }), 'zoom'); await this.until(() => G.td < G.dFit * .74); if (!ok()) return; hint(null); snd.ok(); }
    if (s0 <= 3) { set(3); G.look(46, 6, Math.min(G.td, G.dFit * .74)); await this.pin('fr', '프랑스를 찾아 톡 눌러요', '에펠탑이 있는 나라예요', [3, 5]); if (!ok()) return; const d = km(G.at, fr);
      await new Promise(r => { card(`<div class="hd">${stampOf(fr)}<div><h2>프랑스</h2><small>에펠탑 · 유럽</small></div></div><p>서울에서 ${fmt(ro(d))}km. 여객기로 곧게 날면 약 ${hours(d)} 걸려요.</p><div class="row">${ticket('f', '프랑스로 날아가기', '탑승권을 눌러요', 'plane')}</div>`, () => r()); hint(at('#card .tk', { lab: '날아가기' }), 'fly'); }); if (!ok()) return;
      await flyTo(fr); if (!ok()) return; }
    if (s0 <= 4) { set(4, p.s == 4 ? { id: p.id, step: p.step } : {}); await new Promise(r => visit(fr, { step: p.s == 4 ? p.step : null, quick: p.s == 4 && p.step && p.step != 'intro', done: r })); if (!ok()) return; }
    set(5); SV.tut = 1; save(); tip(); card(`<div class="hd"><div><h2>첫 여행 끝!</h2><small>도장 ${nStamp()} / ${L.length}</small></div></div><p>이제 가고 싶은 곳 어디든 날아가요. 첫 화면의 ‘어디로 갈까’, ‘국기 만들기’, ‘세계 박사’도 해 봐요.</p><div class="row"><button class="bt2 r" data-a="g">${ICO.globe}여행 계속하기</button></div>`, () => { SV.pos = { m: 'trip' }; save(); setMode('trip'); }); hint(at('#card .bt2.r', { lab: '계속' }), 'go'); },
  back() { menu(); return 1; }, leave() { this.want = null; this.wait = null; } };
MO.where = where; MO.flags = flags; MO.doc = doc;
/* ---------- 첫 화면 ---------- */
const resumeTxt = () => { const p = SV.pos; if (!p || !p.m) return null; if (p.m == 'tour') return '첫 여행'; if (p.m == 'trip' && p.id && p.step && p.step != 'end' && BY[p.id]) return `${nmOf(BY[p.id])} ${BY[p.id].lm}`;
  if (p.m == 'where' && p.r && p.r.i < p.r.L.length) return `어디로 날아갈까 ${p.r.i + 1} / ${p.r.L.length}`; if (p.m == 'doc' && p.r && p.r.i < p.r.L.length) return `세계 박사 ${p.r.i + 1} / ${p.r.L.length}`; if (p.m == 'flags' && p.id && BY[p.id]) return `${nmOf(BY[p.id])} 국기 칠하기`; return null; };
const menu = () => { setMode(null); hud(0); title(''); G.auto = 5; G.names = 0; G.look(16, G.lo, G.dFit * 1.12); const r = resumeTxt(), n = nStamp(); $('qs').style.display = SV.tut || Q.k ? '' : 'none';
  const [t, s, ic] = !SV.tut && !(SV.pos && SV.pos.m == 'tour') ? ['첫 여행', '처음이면 여기부터 · 3분쯤', 'plane'] : r ? ['이어서 하기', r, 'redo'] : ['여행하기', `도장 ${n} / ${L.length} · 가고 싶은 곳으로`, 'plane'];
  $('go').innerHTML = `<span class="st">${ICO[ic]}</span><span class="bd"><b>${t}</b><small>${s}</small></span>`; $('menu').querySelector('.hd p').innerHTML = (n ? `도장 ${n}개, ${L.length - n}곳이 더 기다려요.` : '작은 비행기로 스물여섯 곳을 날아요.') + '<br>다 하면 나라를 찾고 그곳 시각을 셈할 수 있어요.';
  $('pass').innerHTML = ICO.pass + (n ? `<span class="n">${n}</span>` : ''); hint(at('#go', { lab: !SV.tut ? '여기부터' : r ? '이어서' : '출발' }), 'menu'); };
$('go').onclick = () => { snd.on(); snd.pop(); const p = SV.pos; if (!SV.tut && !(p && p.m == 'tour')) return setMode('tour'); if (resumeTxt()) return setMode(p.m, { resume: 1 }); setMode('trip'); };
$('menu').querySelector('.m3').innerHTML = [['where', '어디로 갈까', 'where'], ['flags', '국기 만들기', 'flag'], ['doc', '세계 박사', 'quiz']].map(([m, t, ic]) => `<button class="pb" data-m="${m}">${ICO[ic]}<span>${t}</span></button>`).join('');
$('menu').querySelectorAll('.m3 button').forEach(b => b.onclick = () => { snd.on(); snd.pop(); start(b.dataset.m, { resume: SV.pos && SV.pos.m == b.dataset.m }); });
$('out').innerHTML = ICO.out; $('set').innerHTML = ICO.set; $('back').innerHTML = ICO.back; $('pass2').innerHTML = ICO.pass; document.querySelectorAll('#zoom [data-z]').forEach(b => { b.innerHTML = b.dataset.z > 0 ? ICO.zi : ICO.zo; b.onclick = () => { snd.on(); snd.tick(); const k = b.dataset.z > 0 ? .8 : 1.25; VIEW == 'place' ? view.zoom(k) : G.zoom(k); did('zoom'); }; });
$('out').onclick = () => { snd.pop(); save(); try { if (parent != window && parent.cG) return parent.cG(); } catch { } location.href = '../../index.html'; };
$('back').onclick = () => { snd.pop(); nav.back(); }; $('pass').onclick = $('pass2').onclick = () => { snd.on(); snd.page(); passport(); }; $('set').onclick = () => { snd.on(); snd.pop(); settings(); }; $('lv').onclick = () => { snd.pop(); levelSheet($('lv').dataset.m); };
Q.strip($('qs'));
nav.fn = () => { if (Q.isOpen) { Q.shut(); return 1; } if (!MODE) return 0; if (G.flight) { G.skip(); return 1; } return MODE.back ? MODE.back() : (menu(), 1); };
/* ---------- 여권 ---------- */
const passport = (id) => { const gold = Q.has(2), n = nStamp();
  if (id) { const c = BY[id], s = SV.seen[id] || {}; return modal(`<button class="x" data-a="b">${ICO.back}</button><h2>${nmOf(c)}</h2><p class="sm2">${c.lm} · ${CT[c.ct]}</p><div class="pp2">${s.ph ? `<img src="${s.ph}" alt="">` : ''}<div style="flex:1">${stampSVG(c, s.s || '')}</div></div><div class="li">${c.cap ? `<div><small>${c.capk || '수도'}</small>${c.cap}</div>` : ''}<div><small>이름난 곳</small>${c.lmd}</div>${c.g ? `<div><small>인사</small>${c.g.hi[0]} (${c.g.hi[1]}) · ${c.g.ty[0]} (${c.g.ty[1]})</div>` : ''}${c.f ? `<div><small>만난 동물</small>${c.f.nm}</div>` : ''}${c.pop ? `<div><small>사람 수</small>${fmt(c.pop * 100)}만 명 (2023)</div>` : ''}<div><small>도장 날짜</small>${s.s || '-'}</div></div>`, a => passport()); }
  const hs = SV.hello.map(id => BY[id]).filter(c => c && c.g), fs = FIDS.filter(id => SV.flags[id]);
  modal(`<div class="pp ${gold ? 'gold' : ''}">${ICO.pass}<div><h2>내 여권</h2><small>도장 ${n} / ${L.length} · 대륙 ${conts()} / 7 · ${fmt(SV.km)}km</small></div></div><button class="x" data-a="x" data-h="닫기">${ICO.x}</button>
    <div class="pgs">${L.map((c, i) => { const s = SV.seen[c.id]; return s && s.s ? `<button class="pg1" data-a="p:${c.id}" style="--r:${((i * 37) % 7 - 3) * .8}deg"><div class="ph">${s.ph ? `<img src="${s.ph}" alt="">` : '<i></i>'}</div><i class="sm">${stampSVG(c, s.s)}</i><b>${nmOf(c)}</b><small>${c.lm}</small></button>` : `<div class="pg1 no"><div class="ph"><i></i></div><b>${nmOf(c)}</b><small>${CT[c.ct]}</small></div>`; }).join('')}</div>
    ${hs.length ? `<h3 class="ph3">배운 인사</h3><div class="li">${hs.map(c => `<div><small>${c.g.ln}</small>${c.g.hi[0]} ${c.g.hi[1]} · ${c.g.ty[0]} ${c.g.ty[1]}</div>`).join('')}</div>` : ''}
    ${fs.length ? `<h3 class="ph3">만든 국기 ${fs.length} / ${FIDS.length}</h3><div class="fls">${fs.map(id => flagSVG(id)).join('')}</div>` : ''}
    ${Q.has(0) || Q.has(1) ? `<h3 class="ph3">내 탈것</h3><div class="row">${Q.has(0) ? `<button class="bt2" data-a="liv">${ICO.paint}비행기 색</button>` : ''}${Q.has(1) ? `<button class="bt2" data-a="ride">${SV.ride == 'balloon' ? ICO.plane + '비행기 타기' : ICO.balloon + '열기구 타기'}</button>` : ''}</div>` : ''}`, a => { if (a == 'x') return shut(); if (a.startsWith('p:')) return passport(a.slice(2)); if (a == 'liv') return livery(); if (a == 'ride') { SV.ride = SV.ride == 'balloon' ? 'plane' : 'balloon'; save(); gifts(); passport(); } }, 1); };
const livery = (picked) => modal(`<button class="x" data-a="x" ${picked ? 'data-h="닫기"' : ''}>${ICO.x}</button><h2>내 비행기 색</h2><p>마음에 드는 색을 골라요. 지구를 나는 비행기와 내려앉은 비행기가 모두 이 색이 돼요.</p><div class="livs">${LIV.map((l, i) => `<button data-a="${l.id}" class="${l.id == SV.liv ? 'on' : ''}" aria-label="${l.nm}" ${!picked && i == (LIV.findIndex(x => x.id == SV.liv) + 1) % LIV.length ? 'data-h="이 색"' : ''}><i style="background:${l.a}"></i><small>${l.nm}</small></button>`).join('')}</div>`, a => { if (a == 'x') return shut(); SV.liv = a; save(); gifts(); snd.ok(); livery(1); });
const settings = () => { const sw = (k, on, t) => `<div class="srow"><span>${t}</span><button class="sw ${on ? 'on' : ''}" data-a="${k}" aria-label="${t}"></button></div>`;
  modal(`<button class="x" data-a="x">${ICO.x}</button><h2>설정</h2>${sw('voice', SV.opt.voice, '목소리로 읽어 주기')}${sw('mute', !SV.opt.mute, '소리')}${['tour', 'where', 'flags', 'doc'].map(m => `<div class="srow"><span>${MN[m]}</span><button class="chip" data-a="lv:${m}"><i>${[0, 1, 2].map(i => `<b class="${i <= (SV.lv[m] ?? 0) ? 'on' : ''}"></b>`).join('')}</i>${LVN[SV.lv[m] ?? 0]}</button></div>`).join('')}<p class="sm2">시각은 이 기기의 시계로 셉니다. 지도에 나라 경계선은 그리지 않았어요.</p>`, a => { if (a == 'x') return shut(); if (a == 'voice') { SV.opt.voice = SV.opt.voice ? 0 : 1; V0.voice = SV.opt.voice; } if (a == 'mute') { SV.opt.mute = SV.opt.mute ? 0 : 1; snd.mute = SV.opt.mute; } if (a.startsWith('lv:')) return levelSheet(a.slice(3)); save(); settings(); }); };
/* ---------- 손가락 ---------- */
let capt = 0;
hand.on = { down(x, y) { capt = VIEW == 'place' && A.cur && A.cur.down ? A.cur.down(x, y) : 0; },
  drag(dx, dy, x, y) { if (VIEW == 'place') { if (A.cur && A.cur.drag && (capt || !A.cur.down) && A.cur.drag(dx, dy, x, y)) return; view.drag(dx, dy); did('look'); return; } if (G.flight) return; G.drag(dx, dy); if (MODE && MODE == MO.tour) MO.tour.dragged = (MO.tour.dragged || 0) + Math.abs(dx) + Math.abs(dy); did('drag'); },
  up(x, y, mv) { if (VIEW == 'place') { A.cur && A.cur.up && A.cur.up(x, y); capt = 0; return; } if (mv > 12) G.fling(); },
  tap(x, y) { if (VIEW == 'place') { A.cur && A.cur.tap && A.cur.tap(x, y); return; } if (G.flight || !MODE || !MODE.tap) return; MODE.tap(G.pick(x, y), x, y); },
  zoom(k) { VIEW == 'place' ? view.zoom(k) : G.zoom(k); did('zoom'); }, cancel() { capt = 0; } };
/* ---------- 돌리기 ---------- */
SV.opt.voice ??= 1; V0.voice = SV.opt.voice; snd.mute = SV.opt.mute; if (BY[SV.at]) G.at = { la: BY[SV.at].la, lo: BY[SV.at].lo }; else SV.at = 'kr';
for (const c of L) if (SV.seen[c.id] && SV.seen[c.id].s) G.visited.add(c.id);
Q.grant([SV.tut && 'home', SV.hist.length && 'fly', nStamp() && 'stamp', SV.hello.length >= 3 && 'hello', FIDS.filter(id => SV.flags[id]).length >= 3 && 'flag', conts() >= 7 && 'seven', SV.km >= 40000 && 'round']);
gifts(); G.jump(16, 127, G.dFit * 1.12); menu();
autosave(() => { if (VIEW == 'globe') SV.cam = { la: +G.tla.toFixed(2), lo: +G.tlo.toFixed(2), d: +G.td.toFixed(3) }; save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) snd.hum(0); });
let last = performance.now(), t = 0, fr = 0, zf = 0, acc = 0, nf = 0, dpr = Math.min(devicePixelRatio, 2), qh = null, mq = null; const DPR = dpr;
/* 확대 단추: 내려선 곳에서는 비행기를 가리지 않게 오른쪽 위로. 카드·놀이 창·안내 글과 겹치면 비켜 서고, 자리가 없으면 잠깐 숨긴다 */
const zoomFit = () => { const z = $('zoom'); z.classList.toggle('pv', VIEW == 'place'); if (!z.classList.contains('on')) return; const d0 = +z.dataset.dy || 0, zr = z.getBoundingClientRect(), top = zr.top - d0, bot = zr.bottom - d0; let up = 0, dn = 0;
  for (const id of ['card', 'pan', 'tip']) { const e = $(id); if (!e.classList.contains('on')) continue; const r = e.getBoundingClientRect(); if (!r.width || r.left >= zr.right || zr.left >= r.right || r.top >= bot + 8 || r.bottom <= top - 8) continue; if (id == 'tip') dn = Math.max(dn, r.bottom + 8 - top); else up = Math.max(up, bot + 8 - r.top); }
  const dy = dn - up, hid = (up > 0 && dn > 0) || top + dy < 60; if (dy != d0) { z.dataset.dy = dy; z.style.translate = dy ? `0 ${dy}px` : ''; } z.classList.toggle('hid', !!hid); };
const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
  if (VIEW == 'place') { const cov = $('card').classList.contains('on') || $('pan').classList.contains('on'); PP.shift = cov ? (W > H * 1.1 ? { x: W * .2, y: 0 } : { x: 0, y: H * .2 }) : null; drawPlace(dt, t); tickAct(dt, t); ren.render(S, cam); } else { const ls = W > H * 1.1, cov = $('card').classList.contains('on') || $('pan').classList.contains('on'); G.shift = !MODE ? (ls ? { x: -W * .21, y: 0 } : null) : cov ? (ls ? { x: W * .2, y: 0 } : { x: 0, y: H * .13 }) : null; drawGlobe(dt, t); ren.render(GS, GC); }
  if (MODE && MODE.wait) MODE.wait();
  const qa = Q.isOpen && Q.at(); if (qa && (!qh || hintGet()[1] != 'qok')) { qh = hintGet(); hint(() => { const p = Q.at(); return p && { ...p, lab: '좋아요' }; }, 'qok'); } else if (!qa && qh) { hint(...qh); qh = null; }
  /* 창이 열리면 손은 창 안의 [data-h] 만 가리킨다 */ const mh = isOpen() && !qa && document.querySelector('#modal [data-h]'); if (mh && (!mq || hintGet()[1] != 'mod')) { mq = hintGet(); hint(() => { const e = document.querySelector('#modal [data-h]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .55, lab: e.dataset.h }; }, 'mod'); } else if (!mh && mq) { hint(...mq); mq = null; }
  hintDraw(t, isOpen() && !mh && !qa); tagEnd(); if (!(++zf % 8)) zoomFit();
  /* 느린 폰은 화면 결을 낮춘다 */ acc += dt; nf++; if (acc > 2.5) { const ms = acc / nf * 1000; if (ms > 30 && dpr > 1) { dpr = Math.max(1, dpr - .25); ren.setPixelRatio(dpr); } else if (ms < 17 && dpr < DPR) { dpr = Math.min(DPR, dpr + .25); ren.setPixelRatio(dpr); } acc = 0; nf = 0; }
  if (!fr && loaded() && G.ready !== 0) { fr = 1; window.__ok = 1; } };
requestAnimationFrame(loop);
window.__g = { hint: () => { const q = hintAt(); return q ? { x: q.x, y: q.y, drag: q.drag || null, lab: q.lab || '', k: hintGet()[1] } : null; }, SV, G, Q, A, L, BY, setMode, start, menu, visit, flyTo, passport, levelSheet, mode: () => MODE && MODE.key, view: () => VIEW, tok: () => tok, ren, MO };
