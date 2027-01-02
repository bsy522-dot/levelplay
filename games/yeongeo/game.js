// 영어 여행: 첫 화면(수준 고르기·표 단추), 놀이 넘기기, 도장, 단어 수첩, 매 순간 그리기
import { T, $, V, PI, clamp, ren, S, cam, CU, snd, SV, save, saveNow, Q, TEST, say, canEn, VO, hush, fitSun, onsize, W, H, toScreen } from './base.js';
import { ST, PPL, people, townTick, beamOn } from './town.js';
import { view, look, camTick, inp } from './rig.js';
import { ICO, toast, line, dots, panel, modal, shut, isOpen, bubble, uiTick, clearTags, img, fitPanel } from './ui.js';
import { LV, LVN, LVA, WD, POS, known, due, st } from './words.js';
import { HB, walkTick, count, clearWalks, emit } from './hub.js';
import { Q as MQ, gifts, grantOld, wire, autosave } from './mission.js';
import { giftTick, giftOn, giftPts, giftLayout, giftScene } from './gifts.js';
const layK = () => { const w = innerWidth, h = innerHeight; return w >= 700 && h >= 600 ? (w > h ? 'wideL' : 'wide') : w > h && h <= 560 ? 'land' : h < 700 ? 'short' : 'port'; };
import * as gd from './guide.js';
import { tweens } from '../munmyeong/fx.js';
import { land } from '../munmyeong/core.js';
import shop from './p_shop.js'; import put from './p_put.js'; import sent from './p_sent.js'; import beat from './p_beat.js';
const PL = { shop, put, sent, beat }, ORDER = ['shop', 'put', 'sent', 'beat'];
people();
/* 무대·놀이방 바닥 높이(사람 다리가 바닥을 딛게) */
{ const rm = ST.room.g, v = V(); land.h = (x, z) => { if (Math.abs(x) < 2.7 && Math.abs(z + 11) < 1.6) return .44; v.set(x, 0, z); rm.worldToLocal(v); return Math.abs(v.x) < 1.7 && Math.abs(v.z) < 1.3 ? .12 : 0; }; }
const M = { mode: 'menu', cur: null, learn: 0, pick: 0 };
/* ---------- 첫 화면 ---------- */
const TK = { learn: ['첫 판 배우기', 'FIRST TRIP', '손 그림만 따라 해 봐요', '#ffe2b8', 'learn'], pick: ['놀이 고르기', 'PICK A GAME', '네 가지 놀이 가운데 골라요', '#c9eef0', 'play'], book: ['단어 수첩', 'WORD BOOK', '', '#fff0c2', 'book'],
  shop: ['시장 심부름', 'MARKET', '듣고 물건 건네기', '#ffd2c0', 'shop'], put: ['어디에 둘까', 'PET HOTEL', 'in·on·under 대로 놓기', '#ffe6b0', 'put'], sent: ['문장 무대', 'STORY STAGE', '낱말을 이어 움직이기', '#ffd0cc', 'stage'], beat: ['낱말 건지기', 'SUNSET PIER', '듣고 바다에서 건지기', '#c9eef0', 'beat'] };
const PO = ['shop', 'put', 'sent', 'beat'];
/* 하던 자리(SV.cur): 놀이·수준과 지금 문제 그대로. 첫 판 배우기는 몇째 걸음인지까지 */
const curOk = () => { const c = SV.cur; return !!c && (c.id == 'learn' ? c.li >= 0 && c.li < 4 : !!PL[c.id] && c.lv >= 1 && c.lv <= 10); };
const keep = () => { if (M.mode != 'play' || !M.cur || HB.busy) return; const sn = M.cur.snap ? M.cur.snap() : null, o = SV.cur; if (sn === undefined && o && (M.learn ? o.id == 'learn' && o.li == M.li : o.id == HB.id && o.lv == HB.lv)) return; SV.cur = M.learn ? { id: 'learn', li: M.li, sn: sn || null } : { id: HB.id, lv: HB.lv, sn: sn || null }; save(); };
function resume() { const c = SV.cur; if (!curOk()) { SV.cur = null; return menu(); } if (c.id == 'learn') learn(); else go(c.id, c.lv, { sn: c.sn }); }
/* '이어서 하기'가 고르는 다음 놀이: 이 수준에서 하던 놀이 → 다른 하던 놀이 → 마지막 놀이 다음 차례 */
const nextPlay = lv => { const on = id => { const p = SV.prog[id]; return p && p.lv == lv && p.n > 0; }; if (PL[SV.last] && on(SV.last)) return SV.last; const d = PO.find(on); if (d) return d; return PO[(PO.indexOf(SV.last) + 1) % PO.length]; };
const tkH = (id, o = {}) => { const [nm, en, sub, c, ic] = TK[id]; return `<button class="tk ${o.cls || ''}" data-p="${o.as || id}" style="--c:${c}"><i>${ICO[ic]}</i><span><small class="en">${o.en || en}</small><b>${o.nm || nm}</b>${o.sub ?? sub ? `<small>${o.sub ?? sub}</small>` : ''}</span>${o.em ? `<em>${o.em}</em>` : ''}</button>`; };
function menu() { giftScene('menu'); M.mode = 'menu'; M.cur = null; M.learn = 0; gd.aim(null); gd.reset(); look(ST.title.cam, null); $('hud').classList.add('off'); $('menu').classList.remove('off'); panel(null); bubble.off(); line(''); inp.h = null; beamOn(0); for (const k in PPL) PPL[k].G.visible = false;
  const lv = SV.lv; $('lvw').querySelector('.lb').innerHTML = `<b>수준 ${lv} · ${LVN[lv]}</b><span>${LVA[lv]} · ${known(lv)}/${LV[lv].length}낱말</span>`; $('lvl').innerHTML = LV.slice(1).map((_, i) => `<button data-l="${i + 1}" class="${i + 1 == lv ? 'on' : ''}" aria-label="수준 ${i + 1}">${i + 1}${SV.stamp[i + 1] ? '<i></i>' : ''}</button>`).join('');
  $('lvl').querySelectorAll('button').forEach(b => b.onclick = () => { snd.on(); snd.tick(); SV.lv = +b.dataset.l; save(); menu(); });
  const cu = SV.cur, rc = curOk() && (cu.id == 'learn' || cu.lv == lv), nd = due().length, nw = !SV.learn, nx = nextPlay(lv), pr = id => { const p = SV.prog[id]; return p && p.lv == lv && p.n > 0 ? `이어서 ${p.n}/10` : ''; }, t = $('tix');
  /* 첫 화면은 고를 것 셋: 첫 판 배우기(다 배운 뒤엔 이어서 하기) · 놀이 고르기 · 단어 수첩. 놀이 고르기를 누르면 같은 자리에 놀이 넷이 펼쳐진다 */
  t.classList.toggle('pk', !!M.pick);
  t.innerHTML = M.pick ? PO.map(id => tkH(id, { em: pr(id), cls: id == nx ? 'sug' : '' })).join('') + `<button class="tk bk" data-p="home"><i>${ICO.back}</i><span><b>돌아가기</b></span></button>`
    : (rc ? (cu.id == 'learn' ? tkH('learn', { as: 'cur', cls: 'hot', en: 'CONTINUE', nm: '이어서 하기', sub: `첫 판 배우기 · ${cu.li + 1}/4` }) : tkH(cu.id, { as: 'cur', cls: 'hot', en: 'CONTINUE', nm: '이어서 하기', sub: `${TK[cu.id][0]} · 수준 ${cu.lv}`, em: pr(cu.id) })) : nw ? tkH('learn', { cls: 'hot' }) : tkH(nx, { as: 'next', en: 'NEXT TRIP', nm: '이어서 하기', sub: `${TK[nx][0]} · 수준 ${lv}`, em: pr(nx) })) + tkH('pick') + tkH('book', { sub: nd ? `다시 볼 낱말 ${nd}개` : '뜻·소리·어원 모아 보기', em: nd ? '' + nd : '' });
  t.querySelectorAll('.tk').forEach(b => b.onclick = () => { snd.on(); snd.pop(); const id = b.dataset.p; if (id == 'book') book(due().length ? 0 : SV.lv); else if (id == 'learn') learn(); else if (id == 'cur') resume(); else if (id == 'pick') { M.pick = 1; menu(); } else if (id == 'home') { M.pick = 0; menu(); } else { M.pick = 0; go(id == 'next' ? nx : id, SV.lv); } }); fitMenu(); }
const fitMenu = () => { if (M.mode != 'menu') return; const m = $('menu'), t = $('tix'), lw = innerWidth > innerHeight && innerHeight <= 560; view.T = 0; view.L = innerWidth >= 700 && innerHeight >= 600 ? Math.min(560, innerWidth * .42) : lw ? innerWidth * .45 : 0; view.B = view.L ? 0 : Math.max(0, innerHeight - t.getBoundingClientRect().top + 40 + $('lvw').offsetHeight + 60); view.R = 0; void m; };
/* ---------- 놀이 ---------- */
function go(id, lv, o = {}) { stopPlay(); M.mode = 'play'; M.cur = PL[id]; HB.id = id; HB.lv = lv; HB.tut = o.tut ? 1 : 0; HB.focus = o.focus || null; M.pick = 0; if (!o.tut) SV.lv = lv; giftScene(id);
  /* 같은 놀이·같은 수준을 하다 나갔으면 그 문제부터(미션이 고른 문제는 새로) */ const c = SV.cur, sn = o.sn !== undefined ? o.sn : !o.tut && !o.focus && c && c.id == id && c.lv == lv ? c.sn : null; SV.cur = M.learn ? { id: 'learn', li: M.li, sn } : { id, lv, sn }; const pr = SV.prog[id]; HB.n = !HB.tut && pr && pr.lv == lv ? pr.n || 0 : 0; HB.busy = 0; SV.last = id; save(); gd.reset();
  $('menu').classList.add('off'); $('hud').classList.remove('off'); view.L = view.R = 0; view.B = 0; view.T = $('top').offsetHeight + 8; $('lvc').innerHTML = HB.tut ? '첫 판 배우기' : `${PL[id].name}<b>${lv}</b>`; dots(HB.n, HB.tut ? 1 : 10); line(''); M.cur.start(lv, sn); fitPanel();
  if (!HB.tut && !SV.sk['why_' + id]) { SV.sk['why_' + id] = 1; save(); toast({ shop: '외국 가게에서 쓰는 말이에요. 듣고 바로 건네 봐요.', put: '영어로 길이나 자리를 말할 때 꼭 쓰는 말이에요.', sent: '영어는 낱말 차례가 뜻을 정해요. 직접 확인해 봐요.', beat: '소리를 듣자마자 알아듣는 귀를 길러요.' }[id], 3.2); } }
function stopPlay() { HB.sid++; clearWalks(); if (M.cur) { M.cur.stop(); M.cur = null; } clearTags(); gd.aim(null); bubble.off(); panel(null); inp.h = null; view.T = 0; }
/* 10개를 채우면: 도장 → 다음 수준으로 갈지 고른다(넘어갈지는 스스로 고른다) */
HB.win = () => { if (M.learn) return learnNext(); SV.cur = null; const lv = HB.lv, s = gd.stars(), first = !SV.stamp[lv]; SV.stamp[lv] = Math.max(SV.stamp[lv] || 0, s); SV.prog[HB.id] = { lv, n: 0 }; save(); snd.stamp(); setTimeout(() => snd.great(), 300); const nx = Math.min(10, lv + 1);
  modal(`<button class="x" data-a="menu" aria-label="닫기">${ICO.x}</button><h2>수준 ${lv} 도장을 받았어요</h2><div class="stamp"><div><small>LEVEL</small><b>${lv}</b><small>${['', 'PASSED', 'GREAT', 'PERFECT'][s]}</small></div></div><div class="s3">${[1, 2, 3].map(i => `<i class="${i <= s ? 'y' : ''}"></i>`).join('')}</div><p>${gd.G.perfect}번 딱 맞았고, 가장 길게 ${gd.G.best}번 연속으로 맞혔어요.${first ? ' 여권에 새 도장이 찍혔어요.' : ''}</p><div class="bs">${lv < 10 ? `<button class="bt g" data-a="next">수준 ${nx}로 가기</button>` : ''}<button class="bt" data-a="again">수준 ${lv} 한 번 더</button><button class="bt" data-a="menu">놀이 고르기</button></div>`, a => { shut(); if (a == 'next') { SV.lv = nx; save(); go(HB.id, nx); } else if (a == 'again') go(HB.id, lv); else { stopPlay(); menu(); } }); };
/* ---------- 첫 판 배우기: 네 놀이를 한 판씩, 손놀림마다 한 번 ---------- */
const LS = [['shop', '바구니에 담고 건네기'], ['put', '끌어서 자리에 놓기'], ['sent', '조각을 차례대로 누르기'], ['beat', '낱말을 끌어 올리기']];
function learn() { const c = SV.cur, on = curOk() && c.id == 'learn'; M.learn = 1; M.li = on ? c.li : 0; learnStep(on ? c.sn : null); }
function learnStep(sn = null) { const [id, t] = LS[M.li]; go(id, 1, { tut: 1, sn }); $('lvc').innerHTML = `첫 판 배우기 <b>${M.li + 1}/4</b>`; toast(`${M.li + 1}/4 · ${t}`, 2.2); }
function learnNext() { M.li++; snd.ok(); if (M.li < LS.length) { SV.cur = { id: 'learn', li: M.li, sn: null }; save(); modal(`<h2>잘했어요! ${M.li}/4</h2><p>다음은 <b>${{ put: '어디에 둘까', sent: '문장 무대', beat: '낱말 건지기' }[LS[M.li][0]]}</b>예요. ${LS[M.li][1]}를 해 봐요.</p><div class="bs"><button class="bt g" data-a="go">다음</button></div>`, () => { shut(); learnStep(); }); return; }
  M.learn = 0; SV.learn = 1; SV.cur = null; save(); emit('learn'); snd.great(); modal(`<h2>준비 끝!</h2><div class="stamp"><div><small>FIRST</small><b>TRIP</b><small>CLEAR</small></div></div><p>이제 수준을 골라 마음에 드는 놀이를 해요. 10개를 맞히면 그 수준 도장을 받아요. 영어를 잘한다면 처음부터 높은 수준을 골라도 돼요.</p><div class="bs"><button class="bt g" data-a="menu">놀이 고르기</button></div>`, () => { shut(); stopPlay(); menu(); }); }
/* ---------- 단어 수첩 ---------- */
function book(lv, open = -1) { const d = due(), L = lv == 0 ? d.map(k => WD[k]) : LV[lv], mk2 = w => { const s = st(w.en); return s ? s[0] >= 3 ? '<i>익힘</i>' : s[3] ? '<i class="w">다시</i>' : '<i>봤음</i>' : ''; };
  const b = modal(`<button class="x" data-a="x" aria-label="닫기">${ICO.x}</button><h2>단어 수첩</h2><p>${lv ? `수준 ${lv} · ${LVN[lv]} · ${LVA[lv]}` : '틀렸던 낱말이 날짜에 맞춰 다시 나와요'}</p><div class="tabs">${d.length ? `<button data-a="t0" class="${lv == 0 ? 'on' : ''}">다시 ${d.length}</button>` : ''}${LV.slice(1).map((_, i) => `<button data-a="t${i + 1}" class="${lv == i + 1 ? 'on' : ''}">${i + 1}</button>`).join('')}</div>
  <ul class="nl">${L.map((w, i) => `<li class="${i == open ? 'open' : ''}"><div class="r"><button data-a="o${i}" style="text-align:left"><b>${w.en}</b><small>${w.ko}${w.pos ? ' · ' + POS[w.pos] : ''}</small></button>${mk2(w)}<button class="sp" data-a="s${i}" aria-label="듣기">${ICO.son}</button></div><div class="d">${w.pic ? img(w.pic) : ''}${w.ipa ? `<div>/${w.ipa}/ <button class="sp" data-a="l${i}" aria-label="느리게 듣기" style="display:inline-grid;vertical-align:middle">${ICO.slow}</button></div>` : ''}${w.ex ? `<div class="e">${w.ex}</div><div class="k">${w.exk}</div>` : ''}${w.et ? `<div class="et">어원 · ${w.et}</div>` : ''}</div></li>`).join('') || '<li><p>아직 다시 볼 낱말이 없어요.</p></li>'}</ul>`, (a, el) => { const i = +a.slice(1); if (a == 'x') return shut(); if (a[0] == 't') return book(+a.slice(1)); if (a[0] == 'o') { el.closest('li').classList.toggle('open'); if (el.closest('li').classList.contains('open')) say(L[i].en); return; } if (a[0] == 's') { if (!say(L[i].en)) toast('영어 목소리를 쓸 수 없어요. 글과 발음 기호로 봐요.'); return; } if (a[0] == 'l') { say(L[i].en, 1); return; } });
  b.querySelectorAll('.nl .d img').forEach(e => { e.style.cssText = 'width:56px;height:56px;float:right'; }); }
/* ---------- 윗줄 단추 ---------- */
$('back').innerHTML = ICO.back; $('exit').innerHTML = ICO.exit; $('cag').innerHTML = ICO.again; $('csl').innerHTML = ICO.slow;
const sIco = () => { $('snd').innerHTML = snd.mute ? ICO.soff : ICO.son; }; snd.mute = SV.snd ? 0 : 1; sIco();
$('snd').onclick = () => { snd.on(); snd.mute = snd.mute ? 0 : 1; SV.snd = snd.mute ? 0 : 1; save(); sIco(); if (snd.mute) hush(); };
$('back').onclick = () => { snd.on(); snd.pop(); if (MQ.isOpen) return MQ.shut(); keep(); M.learn = 0; stopPlay(); menu(); };
addEventListener('keydown', e => { if (e.key == 'Escape' && MQ.isOpen) MQ.shut(); });
$('exit').onclick = () => { try { if (parent !== window && parent.cG) { parent.cG(); return; } } catch { } location.href = '../../index.html'; };
$('modal').addEventListener('pointerdown', e => { if (e.target.id == 'modal' && !M.learn && M.mode == 'menu') shut(); });
addEventListener('resize', () => requestAnimationFrame(() => { giftLayout(layK()); fitMenu(); fitPanel(); if (M.mode == 'play') view.T = $('top').offsetHeight + 8; }));
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
/* 하던 자리는 걸음마다(맞힐 때·손을 뗄 때), 화면이 꺼지거나 닫힐 때, 8초마다 저장 */
HB.saved = keep; autosave(() => { keep(); saveNow(); }); addEventListener('pointerup', () => setTimeout(keep, 450));
/* ---------- 매 순간 ---------- */
let last = performance.now(), fN = 0, fT = 0, fps = 60, lq = 0, fr = 0, el = 0;
/* 창이 떠 있으면 첫째 단추를, 첫 화면이면 할 놀이 표를 손이 가리킨다(글을 못 읽어도 손만 따라 누르면 이어진다) */
let gz = 0; const pointUI = t => { const qo = MQ.isOpen ? 1 : 0; if (qo != gz) { gz = qo; $('gd').style.zIndex = qo ? 9200 : ''; } /* 미션 창 위에서도 손이 보이게 */ if (qo) { const a = MQ.at(), n = !a && document.querySelector('.qx-l.on .r.n'), r = n && n.getBoundingClientRect(); gd.aim(a ? { x: a.x, y: a.y, hand: 'tap', noArrow: 1 } : r ? { x: r.right - 50, y: r.top + r.height / 2, hand: 'tap', noArrow: 1 } : null, t); return; } const m = $('modal'); if (m.classList.contains('on')) { const b = m.querySelector('.bs .bt.g') || m.querySelector('.bs .bt'); if (b) { const r = b.getBoundingClientRect(); gd.aim({ x: r.left + r.width / 2, y: r.top + r.height * .45, hand: 'tap', noArrow: 1 }, t); } else gd.aim(null); return; }
  if (M.mode != 'menu') return; const b = M.pick ? $('tix').querySelector('.sug') : $('tix').querySelector('.tk'); if (!b) return; const r = b.getBoundingClientRect(); gd.aim({ x: r.left + r.width * .8, y: r.top + r.height * .5, hand: 'tap', noArrow: 1 }, t); };
const tick = dt => { el += dt; CU.time.value = el; townTick(dt, el); walkTick(dt); for (const k in PPL) { const P = PPL[k]; if (P.G.visible) P.draw(dt); } tweens(dt); if (M.cur && !MQ.isOpen) M.cur.tick(dt, el); giftTick(el); if (fr % 30 == 0) gifts(); pointUI(el); gd.popTick(); if (M.mode == 'menu') view.drift = Math.sin(el * .07) * .18; else view.drift = 0; camTick(dt); uiTick(); const c = view.c.at; fitSun(c.x, c.z, M.mode == 'menu' ? 26 : 9); fr++; ren.shadowMap.needsUpdate = fr % (lq ? 6 : 2) == 0 || fr < 4; ren.render(S, cam); };
ren.shadowMap.autoUpdate = false;
const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.1, (t - last) / 1000); last = t; if (dt <= 0) return; tick(dt); fN++; fT += dt; if (fT > 2) { fps = fN / fT; fN = fT = 0; if (!document.hidden && fps < 34 && lq < 2) { lq++; ren.setPixelRatio(lq == 1 ? Math.min(devicePixelRatio, 1.3) : 1); ren.setSize(innerWidth, innerHeight); } } };
/* ---------- 시작 ---------- */
giftLayout(layK()); wire({ M, go, learn, menu, stopPlay, isOpen, keep }); grantOld(); MQ.strip($('qs'));
menu(); look(ST.title.cam, null, { snap: 1 });
const g0 = Q.get('go'); if (g0 && PL[g0]) go(g0, clamp(+Q.get('lv') || SV.lv, 1, 10)); else if (g0 == 'learn') learn(); else if (g0 == 'book') book(clamp(+Q.get('lv') || 1, 0, 10));
requestAnimationFrame(t => { last = t; loop(t); }); setTimeout(() => { $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 600); }, 150);
window.__g = { M, HB, SV, PL, ST, PPL, view, cam, V, toScreen, go, menu, learn, book, stopPlay, MQ, keep, resume, gifts, giftOn, giftPts, gd, LV, WD, tick, get fps() { return fps; }, objs: () => count(S), get mode() { return M.mode; } };
window.__ok = 1;
void T; void PI; void W; void H; void onsize; void TEST; void canEn; void VO; void isOpen;
