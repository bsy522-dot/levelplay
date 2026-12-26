// 놀이마다 이어지는 이야기: 할 일 판(#mis), 손가락 안내, 목표 리본, 마을 사람 부탁, 품평회, 경제 교실 문제
import { V, sfx, person, S as SC, PI } from './base.js';
import { X } from './ctx.js';
import { LAY, bedAt, hAt } from './world.js';
import { cal, doy, G, CROP, F, YEAR, MON } from './data.js';
import * as FM from './farm.js';
import { won, have, put, worth, pay } from './econ.js';
import { ICO, jo, gimg, toast, talk, modal, shut, hand, coins, isModal } from './ui.js';
const $ = id => document.getElementById(id), Sx = () => X.S, im = g => `<img src="${gimg(g)}" alt="">`;
/* ---------- 손가락이 가리킬 곳 ---------- */
const el = q => () => { for (const s of q.split('|')) { const e = document.querySelector(s); if (!e) continue; const r = e.getBoundingClientRect(); if (r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight) return { x: r.left + r.width * .5, y: r.top + r.height * .55 }; } return null; };
const any = (...L) => () => { for (const f of L) { const p = f(); if (p) return p; } return null; };
const at = (x, z, y = .8) => () => V(x, hAt(x, z) + y, z), lay = (k, y = 1.6) => () => V(LAY[k][0], hAt(LAY[k][0], LAY[k][1]) + y, LAY[k][1]);
const paddyP = at(LAY.paddy[0][0], LAY.paddy[0][1], .3), trayP = at(-12, -4.5, .3);
const card = (a, ...more) => el([`#card [data-a="${a}"]`, ...more].join('|'));
const sel = k => () => X.sel && X.sel.k == k;
/* ---------- 할 일 판 ---------- */
const mis = $('mis'); let M = null, ev = {}, own = 0, idle = 0, flash = 0; const Q = [], later = f => Q.push(f); // 문제·끝 창은 하던 창이 닫힌 뒤 띄운다
// 처음 해 보기 동안엔 아래 다섯 단추 가운데 지금 쓸 것만 보인다
const barOnly = () => { const s = M && M.id == 'tut' ? M.steps[M.i] : null; for (const id of ['b1', 'b2', 'b3', 'b4', 'b5']) $(id).style.display = !s || s.bar == id ? '' : 'none'; };
const panel = () => { barOnly(); if (!M) { mis.classList.remove('on'); return; } const s = M.steps[M.i], n = M.steps.length; mis.innerHTML = `<h3>${s.ic || ICO.check}${s.t}</h3><p>${s.s || ''}</p><div class="pg"><i style="width:${Math.round(M.i / n * 100)}%"></i></div>`; mis.classList.add('on'); };
mis.addEventListener('click', () => { if (!M) return; if (M.id == 'free') { flash = 6; guideCam(); return X.Mkt.goals(); } const s = M.steps[M.i]; talk(s.s || s.t); flash = 6; own = 0; guideCam(); });
function begin(id, i = 0) { const L = STEPS[id] && STEPS[id](); if (!L) { M = null; panel(); return; } M = { id, steps: L, i: Math.min(i, L.length - 1) }; ev = {}; own = 0; enter(); }
const offScr = q => q.d > 1 || q.x < 24 || q.x > innerWidth - 24 || q.y < 190 || q.y > innerHeight - 120;
function guideCam() { if (!M) return; const f = M.id == 'free' ? M.hint : M.steps[M.i].p, p = f && f(); if (!p || !p.isVector3) return; const c = (M.id != 'free' && M.steps[M.i].cam) || []; if (c.length || offScr(X.toScreenV(p))) X.look(p.x, p.z + (c[0] > 2 ? -1.5 : 1.5), Math.min(Math.max(X.CV.td, 14), 24), c[0], c[1]); } // 가리킬 곳이 화면 밖이면 그리로 돌려 준다
function enter() { const s = M.steps[M.i]; X.step = M.i; ev = {}; M.lk = 0; setTimeout(guideCam, 350); s.on && s.on(); panel(); if (M.id != 'free' && s.s) talk(s.s); }
function nextStep() { const s = M.steps[M.i]; s.after && s.after(); sfx.great(); if (M.id != 'free') coins(innerWidth * .3, 150, 3, !X.lv); M.i++; if (M.i >= M.steps.length) { const id = M.id; M = null; hand(null); own = 0; panel(); return later(() => done(id)); } enter(); X.save(); }
const MSG = { tut: ['씨앗이 돈이 되기까지 한 바퀴를 해냈어요!', '심고(일) → 기다리고(시간) → 거두고(수확) → 팔면(돈) 이게 농사의 한 바퀴예요. 씨앗값보다 판 돈이 많으면 이익이에요.'], rice: ['쌀 한 그릇이 완성됐어요!', '볍씨 고르기부터 도정까지 반년이 넘게 걸려요. 쌀 한 톨에도 많은 손길이 들어 있어요.'], eco: ['장터 경제 교실을 마쳤어요!', '값은 사려는 사람과 파는 물건의 양으로 정해져요. 가공하면 더 받고, 맡긴 돈엔 이자가 붙어요.'], pets: ['동물 친구들을 다 돌봤어요!', '동물을 잘 돌보면 달걀·우유·털·꿀을 나눠 줘요. 굶어도 죽지는 않지만 내는 것이 줄어요.'] };
function done(id) { X.prog[id] = 1; X.saveProg(); sfx.great(); coins(innerWidth / 2, innerHeight / 2, 8, !X.lv); if (!X.lv) Sx().stars += 10;
  // 내 농장이 따로 있으면 그 농장을 덮어쓰지 않고 그리로 데려간다
  const [t, s] = MSG[id] || ['잘했어요!', '']; talk(t); const keep = !X.runOf('free'); const m = modal(`<h2>${ICO.ribbon}${t}</h2><p>${s}</p><div class="bs"><button class="bt g" data-f>${ICO.home}${keep ? '이 농장에서 계속하기' : '내 농장으로 가기'}</button><button class="bt" data-h>${ICO.back}처음 화면</button></div>`);
  own = null; hand(el('#modal.on [data-f]')); // 글을 못 읽어도 '계속하기'로 간다
  const toFree = () => { X.dropRun(id); if (keep) { X.mode = 'free'; Sx().mode = 'free'; X.save(); } };
  m.querySelector('[data-f]').onclick = () => { shut(); toFree(); if (keep) begin('free'); else X.start('free', X.runOf('free')); }; m.querySelector('[data-h]').onclick = () => { shut(); toFree(); X.toTitle(); }; }
/* ---------- 문제(정답 자리는 섞는다). 틀려도 꾸짖지 않고 까닭을 보여 준다 ---------- */
function quiz(q, ans, why, cb) { const L = ans.map((a, i) => [a, i]).sort(() => Math.random() - .5); const m = modal(`<h2>${ICO.info}${q}</h2><div class="bs" style="flex-direction:column">${L.map(([a, i]) => `<button class="bt" data-i="${i}" style="justify-content:flex-start;text-align:left">${a[0]}</button>`).join('')}</div><div id="qw"></div>`, 0, () => cb && cb());
  m.miss = 0; m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const a = ans[+b.dataset.i]; if (+b.dataset.i == 0) { sfx.great(); b.classList.add('g'); X.emit('quiz', { first: !m.miss }); m.querySelector('#qw').innerHTML = `<div class="why"><b>맞아요!</b> ${why}</div><div class="bs"><button class="bt g" data-x>다음</button></div>`; talk('맞아요! ' + why); } else { m.miss = 1; sfx.tick(); b.style.opacity = .5; b.disabled = true; m.querySelector('#qw').innerHTML = `<div class="why">${a[1] || '다시 골라 봐요.'}</div>`; talk(a[1] || '다시 골라 봐요'); } }); talk(q); }
/* ---------- 놀이마다 할 일 ---------- */
const bedOf = () => { const L = Sx().beds; let i = L.findIndex(b => b.own && b.c); if (i < 0) i = L.findIndex(b => b.own && b.st == 'soil'); return i < 0 ? 4 : i; };
const bedHint = () => X.bedP(bedOf());
const STEPS = {
  tut: () => [
    { t: '밭 갈기', s: '두둑을 눌러 괭이로 흙을 갈아요.', ic: ICO.hoe, p: any(card('till'), bedHint), ok: () => Sx().beds.some(b => b.own && (b.st == 'soil' || b.c)) },
    { t: '상추 심기', s: '갈아 놓은 두둑을 누르고 상추 모종을 심어요.', ic: ICO.plant, p: any(el('#card [data-k="lettuce"]'), card('pick'), bedHint), ok: () => Sx().beds.some(b => b.c) },
    { t: '물 주기', s: '모종을 심은 뒤엔 물을 듬뿍 줘요.', ic: ICO.water, on: () => { const b = Sx().beds[bedOf()]; if (b) b.wet = Math.min(b.wet, .4); }, p: any(card('water'), bedHint), ok: () => ev.water },
    { t: '빨리 감기', s: '빨리 단추를 누르면 날이 휙휙 지나가요. 상추가 다 자랄 때까지 기다려요.', ic: ICO.fast, p: () => X.fast ? null : el('#bfast')(), ok: () => Sx().beds.some(b => FM.ready(Sx(), b)), after: () => X.setFast(0) },
    { t: '상추 거두기', s: '다 자란 상추를 눌러 바깥 잎부터 따요.', ic: ICO.basket, p: any(card('harvest'), bedHint), ok: () => have(Sx(), 'lettuce') > 0 },
    { t: '장터에 팔기', s: '장터 단추를 누르고 상추를 팔아요.', ic: ICO.stall, bar: 'b3', p: any(el('#modal [data-s]'), () => isModal() ? null : el('#b3')()), ok: () => ev.sold }],
  rice: () => [
    { t: '볍씨 고르기', s: '모판을 누르고 소금물로 튼튼한 볍씨를 골라요.', ic: ICO.seed, p: any(card('seed'), trayP), ok: () => Sx().rseed > 0 || Sx().tray },
    { t: '모판에 씨 뿌리기', s: '고른 볍씨를 모판에 고루 뿌려요.', ic: ICO.plant, p: any(card('seed'), trayP), ok: () => !!Sx().tray },
    { t: '논 갈기', s: '논을 눌러 흙을 갈아엎어요.', ic: ICO.hoe, p: any(card('plow'), paddyP), ok: () => Sx().paddy[0].st != 'dry' && Sx().paddy[0].st != 'cut' },
    { t: '논에 물 대기', s: '연못 물꼬를 열어 논에 물을 대요.', ic: ICO.water, p: any(card('flood'), paddyP), ok: () => Sx().paddy[0].st == 'wet' },
    { t: '써레질', s: '물 댄 논의 흙을 고르게 펴요.', ic: ICO.hoe, p: any(card('level'), paddyP), ok: () => Sx().paddy[0].lev },
    { t: '모 기르기', s: '모가 한 뼘 넘게 자라려면 한 달쯤 걸려요. 빨리 감기를 눌러요.', ic: ICO.fast, p: () => X.fast ? null : el('#bfast')(), ok: () => FM.trayReady(Sx()), after: () => X.setFast(0) },
    { t: '모내기', s: '논을 누르고 줄을 맞춰 모를 심어요.', ic: ICO.paddy, p: any(card('trans'), paddyP), ok: () => !!Sx().paddy[0].c },
    { t: '벼 키우기', s: '빨리 감기로 여름을 보내요. 논물이 마르면 물을 대요.', ic: ICO.sun, w: () => { if (X.fast && Sx().paddy[0].wet < .2) { X.setFast(0); toast('논물이 거의 말랐어요. 논에 물을 대요'); } }, p: () => Sx().paddy[0].wet < .3 ? any(card('flood'), paddyP)() : X.fast ? null : el('#bfast')(), ok: () => FM.riceReady(Sx().paddy[0]), after: () => X.setFast(0) },
    { t: '벼 베기', s: '누렇게 익은 벼를 낫으로 베어요.', ic: ICO.sickle, p: any(card('reap'), paddyP), ok: () => Sx().bundles > 0 || have(Sx(), 'rice') > 0 },
    { t: '벼 털기', s: '볏단을 탈곡기에 대고 낟알을 털어요.', ic: ICO.sickle, p: any(card('thresh'), paddyP), ok: () => have(Sx(), 'rice') > 0 || have(Sx(), 'ssal') > 0 },
    { t: '방앗간에서 쌀 찧기', s: '방앗간에서 껍질을 벗겨 하얀 쌀로 만들어요.', ic: ICO.mill, p: any(el('#modal [data-n]'), el('#card [data-r="ssal"]'), lay('mill', 2.5)), ok: () => have(Sx(), 'ssal') > 0 },
    { t: '쌀 팔기', s: '장터에 쌀을 팔거나 부탁한 이웃에게 드려요.', ic: ICO.stall, p: any(el('#modal [data-g="ssal"]:not(.on)'), el('#modal [data-s]'), () => isModal() ? null : el('#b3')()), ok: () => ev.sold || ev.give }],
  pets: () => [
    { t: '달걀 줍기', s: '닭장을 누르고 둥지의 달걀을 주워요.', ic: ICO.egg, p: any(card('eggs'), lay('coop', 1)), ok: () => ev.egg },
    { t: '닭 모이 주기', s: '닭장에서 모이를 채워 줘요.', ic: ICO.feed, p: any(el('#card [data-n="hen"]'), lay('coop', 1)), ok: () => ev.feed },
    { t: '젖 짜기', s: '외양간을 누르고 젖소의 젖을 짜요.', ic: ICO.milk, p: any(card('milk'), lay('shed', 2)), ok: () => ev.milk },
    { t: '치즈 만들기', s: '가공소에서 우유로 치즈를 만들어요.', ic: ICO.pot, p: any(el('#modal [data-n]'), el('#card [data-r="cheese"]'), lay('kit', 2.5)), ok: () => ev.cheese },
    { t: '양털 깎기', s: '양 목장에서 복슬복슬한 털을 깎아요.', ic: ICO.shear, p: any(card('shear'), at(LAY.meadow[0] + 4, LAY.meadow[1] + 5, 1)), ok: () => ev.wool },
    { t: '꿀 뜨기', s: '벌통을 누르고 꿀이 찬 벌집에서 꿀을 떠요.', ic: ICO.honey, cam: [PI + .35, .75], p: any(card('honey'), at(LAY.hives[0][0], LAY.hives[0][1], 1)), ok: () => ev.honey },
    { t: '동물 쓰다듬기', s: '강아지나 고양이를 눌러 쓰다듬어 줘요.', ic: ICO.heart, pet: 1, on: () => { X.cardOff(); X.go(2.5, -7.5); X.look(2.5, -6.5, 11, .25, .8); }, p: () => { const d = X.herdOf && X.herdOf('dog'); return d ? d.G.position.clone().add(V(0, .6, 0)) : null; }, ok: () => ev.pet }],
  eco: () => { const L = [
    { t: '배추 10포기 팔기', s: '장터에서 배추를 10포기만 팔아요. 한 포기에 얼마 받았는지 봐요.', ic: ICO.stall, p: any(el('#modal [data-g="cabbage"]:not(.on)'), el('#modal [data-q="10"]:not(.on)'), el('#modal [data-s]'), () => isModal() ? null : el('#b3')()), ok: () => ev.cab, after: () => { M.u1 = ev.cab; } },
    { t: '배추 10포기 더 팔기', s: '한 번 더 10포기를 팔아요. 값이 어떻게 될까요?', ic: ICO.stall, p: any(el('#modal [data-g="cabbage"]:not(.on)'), el('#modal [data-q="10"]:not(.on)'), el('#modal [data-s]'), () => isModal() ? null : el('#b3')()), ok: () => ev.cab,
      after: () => { M.u2 = ev.cab; later(() => quiz(X.lv ? `처음엔 한 포기 ${won(M.u1)}원, 두 번째엔 ${won(M.u2)}원이었어요. 왜 값이 내려갔을까요?` : '두 번째엔 별이 적었어요. 왜 그럴까요?', [['같은 날 배추가 많이 나와서 사려는 사람보다 많아졌어요'], ['배추가 상해서요', '배추는 싱싱해요. 같은 날 물건이 많아진 것이 까닭이에요.'], ['상인이 화가 나서요', '상인은 화나지 않았어요. 물건이 많아지면 값이 내려가요.']], F['E1.0'])); } }];
    if (X.lv) L.push({ t: '달걀을 두 곳에 팔기', s: '달걀 10개는 중간 상인에게, 10개는 로컬푸드 직매장에 팔아요.', ic: ICO.egg, p: any(el('#modal [data-g="egg"]:not(.on)'), el('#modal [data-q="10"]:not(.on)'), () => el(`#modal [data-s="${ev.mid ? 'local' : 'mid'}"]`)(), () => isModal() ? null : el('#b3')()), ok: () => ev.mid && ev.local,
      after: () => later(() => quiz(`중간 상인은 ${won(ev.mid)}원, 직매장은 ${won(ev.local)}원을 줬어요. 왜 다를까요?`, [['직매장은 내가 직접 진열해서 중간 단계 몫이 빠져요'], ['중간 상인이 달걀을 싫어해서요', '좋아하고 싫어하는 게 아니에요. 옮기고 파는 사람들 몫이 빠져서예요.'], ['날씨가 달라서요', '같은 날이에요. 중간 단계가 몇 개인지가 달라요.']], F['E4.0'])) });
    L.push({ t: '치즈 만들기', s: '가공소에 가서 우유 10L로 치즈를 만들어요.', ic: ICO.pot, p: any(el('#modal [data-n]'), el('#card [data-r="cheese"]'), lay('kit', 2.5)), ok: () => ev.cheese,
      after: () => later(() => quiz('우유를 그대로 팔 때보다 치즈로 만들면 어떻게 될까요?', [['일손과 재료가 들지만 더 값지게 팔 수 있어요'], ['언제나 손해예요', '손해일 때도 있지만 보통은 더 받아요. 일손과 재료값을 빼고 따져요.'], ['우유가 더 많아져요', '치즈 1kg에 우유 10L가 들어요. 양은 줄고 값은 올라요.']], F['P1.0'])) });
    if (X.lv) { L.push({ t: '오일장에 내 가게 열기', s: '오늘은 장날이에요. 장터에서 값을 정하고 가게를 열어요.', ic: ICO.stall, on: () => { while (!FM.isMarket(Sx())) X.nextDay(1, 1); X.hud(); }, p: any(el('#modal [data-y]'), el('#modal [data-go]'), card('stall'), () => isModal() ? null : at(LAY.market[0], LAY.market[1] + 3, 1)()), ok: () => ev.stall,
        after: () => later(() => quiz('값을 아주 비싸게 매기면 어떻게 될까요?', [['한 개에 많이 받지만 사는 손님이 줄어요'], ['손님이 더 많아져요', '비싸면 사려는 사람이 줄어요.'], ['아무 일도 없어요', '손님마다 낼 수 있는 값이 달라서, 비싸면 그냥 가는 손님이 늘어요.']], '알맞은 값은 남는 돈과 손님 수 사이에서 찾아요.')) },
      { t: '은행에 저축하기', s: '은행에 돈을 맡겨요. 다음 달 1일에 이자가 붙어요.', ic: ICO.bank, p: any(el('#modal [data-d]'), () => isModal() ? null : el('#b4')()), ok: () => Sx().book.dep > 0 },
      { t: '이자 받기', s: '빨리 감기로 다음 달까지 기다려요.', ic: ICO.fast, on: () => { M.d0 = Sx().book.dep; }, p: () => X.fast ? null : el('#bfast')(), ok: () => Sx().book.dep > M.d0, after: () => { X.setFast(0); later(() => quiz(`맡긴 돈이 ${won(Sx().book.dep - M.d0)}원 늘었어요. 이 돈을 무엇이라고 할까요?`, [['이자 — 돈을 빌려준 값이에요'], ['월급', '월급은 일해서 받는 돈이에요. 맡긴 돈이 늘어난 건 이자예요.'], ['세금', '세금은 나라에 내는 돈이에요.']], F['E6.0'])); } }); }
    if (X.lv >= 2) L.push({ t: '가뭄 뉴스', s: '가뭄이 들었어요. 빨리 감기로 열흘을 보낸 뒤 장터의 값 알아보기를 봐요.', ic: ICO.sun, on: () => { const W = Sx().W; W.drought = 25; W.dry = 20; W.leaf = .45; Sx().news.push(['drought', Sx().d]); M.d1 = Sx().d; }, p: () => Sx().d - M.d1 < 10 ? (X.fast ? null : el('#bfast')()) : any(el('#modal [data-t="price"]:not(.on)'), () => isModal() ? null : el('#b3')())(), ok: () => Sx().d - M.d1 >= 10 && ev.price,
      on2: 0, after: () => { X.setFast(0); later(() => quiz('가뭄이 들면 배추와 상추 값은 어떻게 될까요?', [['올라요 — 다른 농가에서도 적게 나와서요'], ['내려가요', '가뭄엔 밭작물이 덜 자라 시장에 적게 나와요. 물건이 모자라면 값이 올라요.'], ['그대로예요', '날씨는 공급을 바꿔요. 공급이 줄면 값이 올라요.']], F['E3.0'])); } });
    return L; },
  free: () => [{ t: '', s: '' }] };
/* ---------- 내 농장 목표 ---------- */
const GOALS = [
  { id: 'hv', t: '처음으로 거두기', s: '밭에 심은 작물을 거둬요.', ok: s => s.st.hv > 0, p: () => X.bedP(4) },
  { id: 'sell', t: '장터에서 팔기', s: '거둔 것을 장터에 팔아요.', ok: s => Object.values(s.st.sold).some(v => v > 0), p: el('#b3') },
  { id: 'egg', t: '달걀 12개 모으기', s: '닭장 둥지에서 달걀을 주워요.', ok: s => (s.st.made.egg || 0) >= 12, p: lay('coop', 1) },
  { id: 'make', t: '가공품 만들기', s: '가공소나 방앗간에서 더 값진 물건을 만들어요.', ok: s => ['cheese', 'jam', 'bread', 'tofu', 'yarn', 'flour', 'ssal'].some(g => s.st.made[g] > 0), p: lay('kit', 2.5) },
  { id: 'heart', t: '이웃 부탁 들어주기', s: '머리 위에 그림이 뜬 마을 사람을 눌러요.', ok: s => (s.heart || 0) >= 1 },
  { id: 'bank', lv: 1, t: '은행에 저축하기', s: '남는 돈을 맡기면 이자가 붙어요.', ok: s => s.book.dep > 0, p: el('#b4') },
  { id: 'star', lv0: 1, t: '별 30개 모으기', s: '심고 돌보고 팔면 별이 생겨요.', ok: s => s.stars >= 30 },
  { id: 'stall', lv: 1, t: '오일장에 내 가게 열기', s: '2·7로 끝나는 장날에 값을 정해 팔아요.', ok: s => (s.st.byCh.stall || 0) > 0, p: lay('market', 2.2) },
  { id: 'rice', t: '쌀 만들기', s: '봄에 볍씨를 골라 가을에 거두고 방앗간에서 찧어요.', ok: s => (s.st.made.ssal || 0) > 0, p: paddyP },
  { id: 'rib', t: '품평회 리본 받기', s: '10월 25일 가을 품평회에 가장 좋은 것을 내요.', ok: s => (s.rib || []).length > 0 },
  { id: 'ins', lv: 2, t: '재해보험 들기', s: '태풍과 우박에 대비해요.', ok: s => !!s.ins, p: el('#b4') },
  { id: 'rich', lv: 1, t: '재산 100만 원 늘리기', s: '가진 돈+맡긴 돈−빌린 돈이 처음보다 100만 원 많게.', ok: s => worth(s) - s.book.start >= 1e6 },
  { id: 'star2', lv0: 1, t: '별 100개 모으기', s: '농장 일을 골고루 해 봐요.', ok: s => s.stars >= 100 },
  { id: 'mach', lv: 3, t: '기계 값 본전 뽑기', s: '기계가 아껴 준 돈이 기계값을 넘게.', ok: s => Object.values(s.mach0 || {}).some(q => q.gain >= q.p) },
  { id: 'year', t: '농장에서 한 해 나기', s: '봄·여름·가을·겨울을 모두 지내요.', ok: s => s.d - (s.d0 ?? s.d) >= YEAR }];
const goalsFor = () => GOALS.filter(g => (g.lv == null || X.lv >= g.lv) && (!g.lv0 || !X.lv));
function goalTick() { const s = Sx(); if (!s) return; s.gd ||= {}; const L = goalsFor(); X.goals = L.map(g => ({ t: g.t, s: g.s, ok: !!s.gd[g.id] })); for (const g of L) if (!s.gd[g.id] && g.ok(s)) { s.gd[g.id] = 1; (s.rib ||= []); sfx.great(); coins(innerWidth / 2, 140, 6, !X.lv); if (!X.lv) s.stars += 5; toast(`${ICO.ribbon} 목표를 이뤘어요: <b>${g.t}</b>`, 3); X.hud(); X.save(); }
  if (M && M.id == 'free') { const n = L.find(g => !s.gd[g.id]); const k = L.filter(g => s.gd[g.id]).length; const q = s.req.find(r => have(s, r.g) + 1e-9 >= r.q); const h = q ? `<h3>${im(q.g).replace('<img', '<img style="width:24px;height:24px"')}${q.who}의 부탁을 들어줄 수 있어요</h3><p>${G[q.g].n} ${jo(q.q + G[q.g].u, '을', '를')} 들고 그분을 눌러요.</p>` : n ? `<h3>${ICO.ribbon}${n.t}</h3><p>${n.s}</p>` : `<h3>${ICO.ribbon}목표를 다 이뤘어요!</h3><p>마음껏 농사지어요.</p>`; const html = h + `<div class="pg"><i style="width:${Math.round(k / L.length * 100)}%"></i></div>`; if (mis.innerHTML != html) mis.innerHTML = html; mis.classList.add('on'); M.hint = q ? () => npcPos(q.who) : n && n.p; } }
/* ---------- 마을 사람 ---------- */
const NPC = [['빵집 할머니', { skin: '#ffd8b8', hair: '#d9d4cc', wear: 'nowW', girl: 1, seed: 21, style: 'back' }, [[21, 20], [25.5, 20.5], [22, 26.5]]], ['이장님', { skin: '#f1b98a', hair: '#3a3430', wear: 'nowM', seed: 22 }, [[30, 15], [26, 12], [31, 19]]], ['꼬마 민지', { skin: '#ffcfa5', hair: '#2a1a12', wear: 'nowG', girl: 1, seed: 23, k: .78 }, [[-3, 9.5], [-6, 13.5], [-10.5, 10]]], ['식당 사장님', { skin: '#e9a878', hair: '#1d1d22', wear: 'nowB', seed: 24 }, [[17.5, 21], [19, 26], [15, 24]]]]
  .map(([n, o, w], i) => { const p = person(o); p.G.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); SC.add(p.G); const a = { n, p, w, j: 0, x: w[0][0], z: w[0][1], t: Math.random() * 3, mk: null }; return a; });
const npcPos = n => { const a = NPC.find(q => q.n == n); return a ? V(a.x, hAt(a.x, a.z) + 2.1, a.z) : null; };
X.npcHit = r0 => { let best = null; for (const a of NPC) { const c = V(a.x, hAt(a.x, a.z) + .9, a.z), t = r0.ray.origin.clone().sub(c), b = t.dot(r0.ray.direction), cc = t.lengthSq() - .55, disc = b * b - cc; if (disc > 0) { const d = -b - Math.sqrt(disc); if (d > 0 && (!best || d < best.d)) best = { n: a.n, d }; } } return best; };
const hud = $('hud'); function npcTick(dt) { const s = Sx(); for (const a of NPC) { const p = a.p, [tx, tz] = a.w[a.j], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (X.sel && X.sel.k == 'npc' && X.sel.n == a.n) { p.sp = 0; p.look = X.me.head.getWorldPosition(V()); } else if (a.t > 0) { a.t -= dt; p.sp = 0; p.look = null; } else if (d < .15) { a.j = (a.j + 1) % a.w.length; a.t = 2 + Math.random() * 4; } else { const v = Math.min(1.1, d * 2); a.x += dx / d * v * dt; a.z += dz / d * v * dt; p.ry = Math.atan2(dx, dz); p.sp = v; }
    p.G.position.set(a.x, hAt(a.x, a.z), a.z); p.draw(dt); const q = s && !X.title && s.req.find(r => r.who == a.n);
    if (q) { if (!a.mk) { a.mk = document.createElement('button'); a.mk.className = 'npcq'; a.mk.onclick = () => { X.look(a.x, a.z, 12); X.go(a.x + 1, a.z + 1, () => X.select({ k: 'npc', n: a.n })); }; hud.appendChild(a.mk); } if (a.mk.dataset.g != q.g) { a.mk.dataset.g = q.g; a.mk.innerHTML = im(q.g); } const sp = X.toScreenV(V(a.x, hAt(a.x, a.z) + 2.2, a.z)); a.mk.style.transform = `translate(${sp.x - 22}px,${sp.y - 44}px)`; a.mk.classList.toggle('ok', have(s, q.g) + 1e-9 >= q.q); a.mk.style.display = sp.d > 1 ? 'none' : ''; } else if (a.mk) { a.mk.remove(); a.mk = null; } } }
/* ---------- 품평회: 가장 좋은 것을 하나 내면 리본 ---------- */
function fair() { const s = Sx(); const L = Object.keys(s.inv).filter(g => have(s, g) >= .5 && (CROP[g] || ['egg', 'milk', 'honey', 'cheese', 'jam', 'bread', 'tofu', 'ssal', 'apple'].includes(g))); s.fairY = Math.floor(s.d / YEAR);
  if (!L.length) { toast('오늘은 가을 품평회 날이에요. 내년엔 잘 키운 것을 내 봐요', 3.5); return; }
  const m = modal(`<h2>${ICO.ribbon}가을 품평회</h2><p>마을 사람들이 가장 잘 키운 것을 겨뤄요. 무엇을 낼까요?</p><div class="gl">${L.map(g => `<button class="gi" data-g="${g}">${im(g)}<b>${G[g].n}</b></button>`).join('')}</div><div class="why">품평회에서는 크기·색·맛을 봐요. 물·김매기·거름을 잘 챙기면 품질이 좋아져요.</div>`);
  m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = b.dataset.g, best = Math.max(...s.inv[g].map(x => x[2])); const r = best >= 3 ? ['금', '#e0a51a'] : best >= 2 ? ['은', '#9aa6ae'] : ['동', '#c9703a']; s.rib.push([g, r[0], s.d]); X.emit('ribbon', { g, r: r[0] }); const pr = { 금: 100000, 은: 50000, 동: 20000 }[r[0]]; if (X.lv) pay(s, pr, '품평회 상금'); else s.stars += 10; sfx.great(); coins(innerWidth / 2, innerHeight / 2, 8, !X.lv);
    modal(`<h2><span style="color:${r[1]}">${ICO.ribbon}</span>${jo(G[g].n, '으로', '로')} ${r[0]}상을 받았어요!</h2><p>${r[0] == '금' ? '정성을 다해 키운 덕분이에요.' : '물 주기·김매기·거름을 더 챙기면 금상도 받을 수 있어요.'}${X.lv ? ` 상금 ${won(pr)}원을 받았어요.` : ' 별 10개!'}</p><div class="bs"><button class="bt g" data-x>좋아요</button></div>`); X.hud(); X.save(); }); }
/* ---------- 이어 붙이기 ---------- */
// 배우는 동안 날이 바뀌면 값 비교가 흐려지므로 시계를 오전에 붙잡아 둔다
function tick(dt) { npcTick(dt); if (!X.S || X.title) return; if (M && (M.id == 'tut' || (M.id == 'eco' && M.i < 2)) && !X.fast && X.hour > 11) X.hour = 11; if (M && M.id != 'free') { const s = M.steps[M.i]; s.w && s.w(); if (s.ok && s.ok()) nextStep(); } if (Q.length && !X.work && !X.Kit.on) { if (!isModal()) Q.shift()(); else if (!Q.w) Q.w = setTimeout(() => { Q.w = 0; if (Q.length && isModal() && $('modal').querySelector('#mkB')) shut(); }, 900); } if (M && M.id == 'free') goalTick();
  if (X.work || X.Kit.on || $('fade').classList.contains('on')) { own = 0; return; } idle += dt; if (flash > 0) flash -= dt; if (M && idle > 5 && !M.lk && M.id != 'free') { M.lk = 1; guideCam(); }
  const want = M && (M.id != 'free' || flash > 0 || idle > 14) ? (M.id == 'free' ? M.hint : M.steps[M.i].p) : null; if (want !== own) { own = want; hand(want ? () => { if (X.work || X.Kit.on || (X.walk.on && X.walk.cb)) return null; const q = want(); return (!q || q.isVector3) && isModal() ? okBtn() : q; } : null); } if (M && M.id == 'free' && idle > 20) { idle = 0; } }
// 알려 주는 창이 떠 있으면 '좋아요'(닫기)를 가리켜 글을 못 읽어도 다음으로 간다
const okBtn = () => { const b = document.querySelector('#modal.on [data-x], #modal.on .bt.g, #modal.on .x'), r = b && b.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width * .5, y: r.top + r.height * .6 } : null; };
addEventListener('pointerdown', () => { idle = 0; if (M) M.lk = 0; }, true); // 손을 댄 뒤 또 머뭇거리면 다시 카메라를 돌려 준다
const onEv = (e, d) => { if (e == 'start') { X.S.d0 ??= X.S.d; X.S.rib ||= []; begin(X.mode, X.step); const m = X.MODES.find(q => q.id == X.mode); if (m && !X.step && !X.resumed) setTimeout(() => toast(`<b>${m.t}</b><br>${m.why}`, 3.6), 400); return; }
  if (e == 'sold') { ev.sold = 1; if (d.g == 'cabbage') ev.cab = d.tot / d.q; if (d.g == 'egg') ev[d.ch] = d.tot; } if (e == 'work' && d.ok) ev[d.kind] = 1; if (e == 'harvest') ev[d.g] = 1; if (e == 'made') { ev[d.kind] = 1; if (d.kind == 'milk') ev.milk = 1; } if (e == 'feed') ev.feed = 1; if (e == 'pet') ev.pet = 1; if (e == 'stall') ev.stall = 1; if (e == 'give') ev.give = 1; if (e == 'price') ev.price = 1;
  if (e == 'day' && X.S) { const c = cal(X.S.d); if (c.o == doy(10, 25) && X.S.fairY != Math.floor(X.S.d / YEAR) && X.mode == 'free') setTimeout(fair, X.fast ? 0 : 900), X.setFast(0); } };
/* ---------- 놀이마다 처음 농장 ---------- */
const fresh = (d, f) => () => { const s = FM.newFarm({ lv: X.lv, seed: (Math.random() * 1e9) | 0, cash: X.lv ? 500000 : 3000000, d }); s.d0 = s.d; f && f(s); return s; };
Object.assign(X.newRun, { tut: fresh(doy(4, 3), s => { s.beds.forEach(b => b.comp = .8); }), rice: fresh(doy(4, 12)), pets: fresh(doy(5, 4), s => { s.hens.eggs = 7; s.cows = [{ milk: 22, t: 40 }]; s.sheep.forEach(q => q.wool = 3.4); s.hives.forEach(h => h.honey = 5); s.compBox = 3; s.feed.hen = 4; }),
  eco: fresh(doy(11, 18), s => { put(s, 'cabbage', 40, 2); put(s, 'egg', 30, 3); put(s, 'milk', 12, 3); s.beds.forEach(b => b.st = 'soil'); }) });
export const Story = { init() { X.on.push(onEv); X.onTick(tick); X.fair = fair; }, begin, get M() { return M; } };
