// 흐름: 첫 화면 → 마을 → 장소·단계 고르기 → 탁자에서 손으로 풀기 → 맞으면 다음 문제
import { T, V, C, PI, R, S, cam, ren, clamp, mix, W, H, onsize, toScreen, day, fitSun, snd, CU } from './base.js';
import { B, TAG, NAME, COL, tickWorld } from './world.js';
import { D, down, move, up, clear, tickDesk, scr, fit, stage, $ } from './desk.js';
import { LV, ORDER, BAND, WHY0, tagTxt, startLv } from './levels.js';
import { GEN, JUDGE } from './gen.js';
import { svg } from './icons.js';
import { makeQuest } from './mission.js';
import { autosave } from '../_common/quest.js';
const Q = new URLSearchParams(location.search), TEST = Q.get('t') == '1', NOSAVE = TEST && !Q.has('save'), KEY = 'suhakTown', GV = 1; // GV = 문제 만들기 판(문제 모양이 바뀌면 올려서 옛 저장 숫자는 버리고 같은 걸음의 새 문제로). ?t=1 은 저장 안 함, ?t=1&save=1 은 저장까지 시험
/* ---------- 저장: 깨진 저장도 열리게 하나씩 검사. run = 하던 문제(장소·단계·몇째 문제·그 문제 숫자·틀린 수) — 문제마다 저장해 그 걸음부터 잇는다 ---------- */
let SV = { v: 1, band: null, lv: {}, st: {}, last: null, run: null, snd: 1, voice: 1 };
const obj = o => o && typeof o == 'object' && !Array.isArray(o) ? o : {};
try { const o = obj(JSON.parse(NOSAVE ? 'null' : localStorage.getItem(KEY) || 'null')); SV.band = BAND[o.band] ? o.band : null; for (const id of ORDER) { const v = obj(o.lv)[id]; if (Number.isInteger(v) && LV[id][v]) SV.lv[id] = v; } for (const [k, v] of Object.entries(obj(o.st))) if (/^[a-z]+\.\d$/.test(k) && v >= 1 && v <= 3) SV.st[k] = v | 0; const l = obj(o.last); if (LV[l.p] && Number.isInteger(l.l) && LV[l.p][l.l]) SV.last = { p: l.p, l: l.l }; const r = obj(o.run); if (LV[r.p] && Number.isInteger(r.l) && LV[r.p][r.l] && [0, 1, 2].includes(r.i) && (r.tut == null || [0, 1, 2].includes(r.tut))) SV.run = { p: r.p, l: r.l, i: r.i, q: r.gv === GV && r.q && typeof r.q == 'object' && !Array.isArray(r.q) ? r.q : null, miss: Math.max(0, r.miss | 0), tut: r.tut == null ? null : r.tut, won: r.won ? 1 : 0, sk: Math.max(0, r.sk | 0) }; SV.snd = o.snd === 0 ? 0 : 1; SV.voice = o.voice === 0 ? 0 : 1; } catch (e) { }
const save = () => { if (!NOSAVE) try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { } };
snd.mute = !SV.snd;
/* ---------- 장소 불러오기 ---------- */
const P = {};
await Promise.all(ORDER.map(async id => { const m = (await import(`./p_${id}.js?v=2`)).default; m.G = stage(id, m.r); m.build(m.G); P[id] = m; }));
/* ---------- 말하기 ---------- */
let ko = null; const talk = t => { try { if (!SV.voice || !window.speechSynthesis) return; ko ||= speechSynthesis.getVoices().find(v => /ko/i.test(v.lang)); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/(\d+)\/(\d+)/g, '$2분의 $1').replace(/x²/g, 'x 제곱').replace(/π/g, '파이')); u.lang = 'ko-KR'; if (ko) u.voice = ko; u.rate = 1.02; speechSynthesis.speak(u); } catch (e) { } };
/* ---------- 화면 조각 ---------- */
const hide = (s, h = 1) => $(s).classList.toggle('hid', !!h), on = (s, v = 1) => $(s).classList.toggle('on', !!v);
let toastT = 0; const toast = (t, bad) => { const e = $('#toast'); e.textContent = t; e.className = 'on' + (bad ? ' no' : ''); clearTimeout(toastT); toastT = setTimeout(() => e.className = '', bad ? 3200 : 1800); };
const starRow = (n, k = 3) => `<div class="stars">${[...Array(k)].map((_, i) => `<i class="${i < n ? 'on' : ''}">${svg('star', 2, 'currentColor')}</i>`).join('')}</div>`;
$('#exit').innerHTML = svg('back', 2.6); $('#back').innerHTML = svg('map', 2.2); $('#help').innerHTML = svg('bulb', 2.2); $('#redo').innerHTML = svg('redo', 2.4);
const sndB = () => { $('#bsnd').innerHTML = svg(SV.snd ? 'sound' : 'mute', 2.2); $('#bvoice').innerHTML = svg('voice', 2.2); $('#bvoice').style.opacity = SV.voice ? 1 : .45; };
sndB(); $('#bsnd').onclick = () => { SV.snd ^= 1; snd.mute = !SV.snd; sndB(); save(); }; $('#bvoice').onclick = () => { SV.voice ^= 1; if (!SV.voice) try { speechSynthesis.cancel(); } catch (e) { } else talk('읽어 줄게요.'); sndB(); save(); };
/* ---------- 사진기 ---------- */
let mode = 'title', orb = { th: 0, el: .5, rd: 46 }, zf = 1, fr = null, focus = null;
const cs = { p: V(0, 30, 60), t: V(0, 2, 0) }, ct = { p: V(), t: V() };
/* 마을 둘레(반지름 약 19)가 화면 너비에 들어오는 거리: 세로 화면일수록 멀리 */
const trd = () => clamp(19 / (Math.tan(18 * PI / 180) * Math.min(W / H, 1.6)), 44, 130);
const townCam = () => { const { th, el, rd } = orb; ct.t.set(0, 2.5, 0); ct.p.set(Math.sin(th) * Math.cos(el) * rd, Math.sin(el) * rd + 2.5, Math.cos(th) * Math.cos(el) * rd); };
const lookAt = id => { const g = B[id], w = g.localToWorld(V(0, id == 'clock' ? 6 : 3, 0)); ct.t.copy(w); ct.p.copy(g.localToWorld(V(0, id == 'clock' ? 9 : 7, id == 'shadow' ? 30 : 17))); };
D.say = t => toast(t, 1); D.free = () => { const c = $('#card').getBoundingClientRect(), b = $('#bar').getBoundingClientRect(), land = W > H && H < 561, wide = W >= 700 && H >= 561; const l = land || wide ? c.right + 10 : 8, t = land || wide ? 8 : c.bottom + 8; return { l, t, r: W - 8, b: Math.max(t + 100, b.top - 8) }; };
const refit = () => { if (mode != 'play') return; const p = P[cur.id], f = p.frame(cur.lv); fr = fit(f.pts, f); ct.p.copy(fr.tg).addScaledVector(fr.dw, fr.d * zf); ct.t.copy(fr.tg); if (f.keepSun) p.lit?.(); else fitSun(fr.tg.x, fr.tg.z, f.sun || 9); };
onsize.push(() => { if (mode == 'play') requestAnimationFrame(refit); });
/* ---------- 첫 화면 ---------- */
/* 처음 온 사람: '첫 판 배우기'가 맨 위, 큰 화살표가 그 단추를 가리킨다 */
const ARROW = '<svg class="poke" viewBox="0 0 24 24"><path d="M9 2h6v10h5l-8 10-8-10h5z" fill="#ff7a3d" stroke="#22305c" stroke-width="2" stroke-linejoin="round"/></svg>';
/* 하던 자리: 첫 화면 큰 단추가 '이어서 하기 · 어디'로 바뀐다 */
const where = () => { const r = SV.run; if (r) return r.tut != null ? `첫 판 배우기 · ${Math.min(3, r.tut + 1 + r.won)}/3` : `${NAME[r.p]} ${r.l + 1}단계 · 문제 ${Math.min(3, r.i + 1 + r.won)}/3`; return SV.last ? `${NAME[SV.last.p]} ${SV.last.l + 1}단계` : ''; };
const title = () => { mode = 'title'; closeSheet(); clear(); hide('#title', 0); hide('#tags'); hide('#townbar'); hide('#tmsn'); hide('#card'); hide('#bar'); hide('#win'); hide('#tl', 0); hide('#tr', 0); hideStages(); $('#exit').innerHTML = svg('back', 2.6); const L = [], first = !SV.last && !SV.run && !Object.keys(SV.st).length, w = first ? '' : where(), big = first || w; if (first) L.push(`<button class="tb o first" id="learn">${ARROW}${svg('play', 2.4, 'currentColor')}첫 판 배우기</button>`); else if (w) L.push(`<button class="tb o first" id="cont">${ARROW}${svg('play', 2.4, 'currentColor')}<span class="two"><b>이어서 하기</b><small>${w}</small></span></button>`); L.push(`<button class="tb ${big ? '' : 'o'}" id="play">${svg(big ? 'map' : 'play', 2.4, big ? 'none' : 'currentColor')}놀러 가기</button>`); L.push(`<button class="tb" id="band0">${svg('kid', 2.2)}나이 고르기</button>`); $('#go').innerHTML = L.join('') + '<div id="msn"></div>'; M.Q.strip($('#msn')); if (first) $('#learn').onclick = () => { snd.tap(); learn(0); }; $('#play').onclick = () => SV.band == null ? bands(town) : town(); if (w) $('#cont').onclick = () => { snd.tap(); resume(); }; $('#band0').onclick = () => bands(town); };
$('#exit').onclick = () => { if (M.Q.isOpen) return M.Q.shut(); if (mode == 'town') return title(); try { if (parent !== window && parent.cG) return parent.cG(); } catch (e) { } location.href = '../../index.html'; };
/* ---------- 아래에서 올라오는 쪽지 ---------- */
const sheet = (h, fn) => { const e = $('#sheet'); e.innerHTML = `<button class="tb ic x" id="shx" aria-label="닫기">${svg('x', 2.6)}</button>` + h; on('#sheet'); $('#shx').onclick = closeSheet; fn?.(e); };
const closeSheet = () => { on('#sheet', 0); if (mode == 'town') { focus = null; townCam(); } };
const bands = then => sheet(`<h2>나이를 골라요</h2><p class="sub">고른 나이에 맞는 단계부터 시작해요. 어느 단계든 나중에 직접 고를 수 있어요.</p><div class="bands">${BAND.map((b, i) => `<button class="tb ${['y', 'o', 'm', 's', 'b', ''][i]}" data-b="${i}">${b}<small>${['5~7살', '8~9살', '10~11살', '12~13살', '14~16살', '17살부터'][i]}</small></button>`).join('')}</div>`, e => e.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { SV.band = +b.dataset.b; for (const id of ORDER) SV.lv[id] = startLv(id, SV.band); save(); snd.ding(); on('#sheet', 0); then(); }));
/* ---------- 마을 ---------- */
const tagEl = {}; for (const id of ORDER) { const b = document.createElement('button'); b.className = 'tag'; b.dataset.p = id; b.onclick = () => places(id); $('#tags').append(b); tagEl[id] = b; }
const prog = id => LV[id].filter((_, i) => SV.st[id + '.' + i]).length;
const fillTags = () => { for (const id of ORDER) tagEl[id].innerHTML = `<i style="background:${COL[id]}">${svg(id, 2.4)}</i><span>${NAME[id]}<small>${prog(id)}/${LV[id].length}</small></span>`; };
const town = () => { mode = 'town'; zf = 1; hide('#title'); hide('#card'); hide('#bar'); hide('#win'); hide('#tags', 0); hide('#townbar', 0); hide('#tmsn', 0); hide('#tl', 0); hide('#tr', 0); $('#exit').innerHTML = svg('back', 2.6); hideStages(); clear(); fillTags(); day.set(10); fitSun(0, 0, 50); orb.el = W < H ? .95 : .78; orb.rd = trd(); townCam(); };
$('#ball').onclick = () => sheet(`<h2>어디로 갈까요?</h2><p class="sub">장소마다 손으로 하는 수학 놀이가 있어요.</p><div class="places">${ORDER.map(id => `<button data-p="${id}"><i style="background:${COL[id]}">${svg(id, 2.4)}</i><b>${NAME[id]}</b><small>${WHY0[id]} · ${prog(id)}/${LV[id].length}</small></button>`).join('')}</div>`, e => e.querySelectorAll('[data-p]').forEach(b => b.onclick = () => places(b.dataset.p)));
$('#bband').onclick = () => bands(() => { fillTags(); toast(BAND[SV.band] + ' 단계로 맞췄어요'); });
const places = id => { focus = id; lookAt(id); snd.whoosh(); const L = LV[id], now = SV.lv[id] ?? startLv(id, SV.band ?? 0); sheet(`<h2><i style="background:${COL[id]}">${svg(id, 2.4)}</i>${NAME[id]}</h2><p class="sub">${WHY0[id]} · 어느 단계든 골라서 시작해요.</p><div class="lvl">${L.map((l, i) => `<button data-l="${i}" class="${i == now ? 'now' : ''}"><span class="n" style="background:${COL[id]}">${i + 1}</span><span><b>${l[0]}</b><small>${tagTxt(l[2])}</small></span><span><span class="age">${BAND[l[1]]}</span>${starRow(SV.st[id + '.' + i] || 0)}</span></button>`).join('')}</div>`, e => { e.querySelectorAll('[data-l]').forEach(b => b.onclick = () => start(id, +b.dataset.l)); e.querySelector('.now')?.scrollIntoView({ block: 'nearest' }); }); };
const hideStages = () => { if (cur) { P[cur.id].leave?.(); } };
/* ---------- 놀이 ---------- */
let cur = null, won = 0, idleT = 0, pend = 0, streak = 0, chgN = 0, lvShown = 0;
const enterP = (id, lv, tut) => { closeSheet(); M.Q.shut(); mode = 'play'; zf = 1; hideStages(); D.root = P[id].G; hide('#title'); hide('#tags'); hide('#townbar'); hide('#tmsn'); hide('#tl'); hide('#tr'); hide('#card', 0); hide('#bar', 0); cur = { id, lv, i: 0, miss: 0, tut }; SV.last = { p: id, l: lv }; SV.lv[id] = lv; P[id].enter?.(lv); };
const start = (id, lv, tut) => { enterP(id, lv, tut); newQ(0); };
/* 이어서 하기: 하던 문제를 같은 숫자로 다시 놓는다. 맞혀 놓고 나갔으면 다음 걸음부터 */
/* 저장된 문제가 지금 문제 모양과 같은가: 새로 만든 문제 12개에 늘 있는 칸이 같은 종류로 다 있어야 한다(아니면 같은 걸음의 새 문제로) */
const kind = v => Array.isArray(v) ? 'a' : v === null ? 'n' : typeof v == 'number' ? (isFinite(v) ? 'f' : 'x') : typeof v;
const shapeOk = r => { try { const F = [...Array(12)].map(() => GEN[r.p][r.l](R, r.i)); return Object.keys(F[0]).every(k => !F.every(f => k in f && kind(f[k]) == kind(F[0][k])) || kind(r.q[k]) == kind(F[0][k])); } catch (e) { return false; } };
const resume = () => { const r = SV.run; if (!r) return SV.last ? start(SV.last.p, SV.last.l) : town(); if (r.q && !shapeOk(r)) r.q = null; try { enterP(r.p, r.l, r.tut); cur.miss = r.miss; streak = r.sk; const again = () => { newQ(r.i, r.q); judge(); P[r.p].next(); }; /* 저장된 숫자로 판이 안 서면 아래 catch 로 새 문제 */ if (!r.won) return again(); if (r.tut != null) { if (r.tut < 2) return learn(r.tut + 1); again(); won = 1; return tutDone(); } if (r.i < 2) return newQ(r.i + 1); again(); won = 1; lvDone(); } catch (e) { SV.run = null; save(); start(r.p, r.l); } };
/* 첫 판 배우기: 세 곳에서 한 문제씩 — 옮기기(과일), 자르기(케이크), 돌리기(시계) */
const TUT = [['shop', 0], ['bake', 0], ['clock', 0]];
const learn = k => start(...TUT[k], k);
const newQ = (i, q0) => { clear(); hide('#win'); won = 0; idleT = 0; lvShown = 0; endGhost(); const { id, lv } = cur, p = P[id]; cur.i = i; cur.fails = 0; cur.help = 0; cur.aid = 0; cur.t0 = performance.now(); let q = q0, k = 0; if (!q) do q = GEN[id][lv](R, i); while (cur.q && q.say == cur.q.say && k++ < 9); cur.q = q; p.start(lv, q, i); SV.run = { p: id, l: lv, i, q, gv: GV, miss: cur.miss, tut: cur.tut ?? null, won: 0, sk: streak }; save(); const l = LV[id][lv], tu = cur.tut != null; $('#cname').textContent = tu ? '첫 판 배우기' : NAME[id]; $('#clv').textContent = tu ? `${cur.tut + 1}/3 · ${NAME[id]}` : `${lv + 1}단계 · ${l[0]}`; $('#dots').innerHTML = [0, 1, 2].map(k => { const c = tu ? cur.tut : i; return `<i class="${k < c ? 'on' : k == c ? 'cur' : ''}"></i>`; }).join(''); $('#say').textContent = q.say; $('#why').innerHTML = svg('bulb', 2.2) + `<span>왜 배울까요? ${l[3]}</span>`; /* 교육과정 번호는 아이 화면에서 빼고 단계 고르기 목록에만 둔다 */ requestAnimationFrame(() => { refit(); }); talk(q.say); };
const judge = () => { const s = P[cur.id].state(); return s ? JUDGE[cur.id][cur.lv](cur.q, s) : { ok: 0, m: '' }; };
D.change = () => { chgN++; gdT = 0; if (mode != 'play' || won) return; idleT = 0; P[cur.id].changed?.(); if (P[cur.id].auto?.(cur.lv) === false) return; const j = judge(); if (j.ok) { pend = 1; setTimeout(() => { pend = 0; if (!won && mode == 'play' && judge().ok) win(judge()); }, 350); } };
D.check = () => check(); const check = () => { if (won) return; const j = judge(); if (j.ok) return win(j); cur.miss++; cur.fails++; streak = 0; if (SV.run) { SV.run.miss = cur.miss; SV.run.sk = 0; save(); } snd.oops(); toast(j.m || '조금 달라요. 다시 해 봐요.', 1); P[cur.id].show?.(j); if (cur.fails >= 2) setTimeout(hint, 1800); };
$('#done').onclick = () => { snd.tap(); check(); };
$('#redo').onclick = () => { snd.tap(); const q = cur.q; clear(); P[cur.id].start(cur.lv, q, cur.i); refit(); };
$('#back').onclick = () => { snd.tap(); try { speechSynthesis.cancel(); } catch (e) { } town(); places(cur.id); };
$('#help').onclick = () => { snd.tap(); hint(); };
/* 맞히면 바로 별이 튀고, 틀림 없이 이어 맞히면 '연속'이 올라간다(틀려도 벌은 없다) */
const stars = () => cur.miss == 0 ? 3 : cur.miss <= 2 ? 2 : 1;
const win = j => { won = 1; endGhost(); streak = cur.fails ? 0 : streak + 1; if (SV.run) { SV.run.won = 1; SV.run.miss = cur.miss; SV.run.sk = streak; } if (cur.tut == null && cur.i >= 2) { const k = cur.id + '.' + cur.lv; SV.st[k] = Math.max(SV.st[k] || 0, stars()); } save(); if (cur.tut == null) M.seen({ id: cur.id, lv: cur.lv, clean: !cur.fails && !cur.help && !cur.aid, calm: !cur.help && !cur.aid }); snd.great(); boom(); P[cur.id].celebrate?.(); for (let k = 0; k < Math.min(streak, 5); k++) setTimeout(snd.coin, 450 + k * 110); const tu = cur.tut != null, last = tu || cur.i >= 2; hide('#win', 0); $('#winb').innerHTML = `<div class="wst">${svg('star', 1.6, 'currentColor')}</div><h2>맞아요!</h2><p>${j.m || '아주 잘했어요.'}</p>${streak >= 2 ? `<div class="combo">${starRow(Math.min(streak, 5), Math.min(streak, 5))}<span>틀림 없이 연속 ${streak}번</span></div>` : ''}<div class="row"><button class="tb o glow" id="nextq">${tu ? (cur.tut < 2 ? '다음 배우기' : '첫 판 끝내기') : last ? '단계 끝내기' : '다음 문제'}${svg('next', 2.6)}</button></div>`; $('#nextq').onclick = () => { snd.tap(); tu ? (cur.tut < 2 ? learn(cur.tut + 1) : tutDone()) : last ? lvDone() : newQ(cur.i + 1); }; };
const tutDone = () => { SV.run = null; save(); lvShown = 1; M.Q.hit('learn'); snd.great(); hide('#win', 0); $('#winb').innerHTML = `<h2>첫 판 끝!</h2><div class="big">${[0, 1, 2].map(() => `<i class="on">${svg('star', 2, 'currentColor')}</i>`).join('')}</div><p>옮기기, 자르기, 돌리기를 다 해 봤어요. 이제 마을에서 놀아요.</p><div class="row"><button class="tb o glow" id="totown">${svg('map', 2.2)}마을로</button></div>`; $('#totown').onclick = () => { snd.tap(); town(); if (SV.band == null) bands(fillTags); }; };
const lvDone = () => { lvShown = 1; const nx0 = M.Q.next(), nm = M.Q.done('learn') && !M.Q.has(0) && nx0 && nx0.c == 0 ? nx0 : null; const { id, lv } = cur, n = stars(), k = id + '.' + lv, nx = Math.min(lv + 1, LV[id].length - 1); SV.st[k] = Math.max(SV.st[k] || 0, n); SV.lv[id] = nx; SV.last = { p: id, l: nx }; SV.run = null; save(); snd.great(); try { if (!TEST && parent !== window) parent.postMessage({ type: 'xp', amount: 10 * n, source: '수학 마을' }, '*'); } catch (e) { } $('#winb').innerHTML = `<h2>${lv + 1}단계 끝!</h2><div class="big">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${svg('star', 2, 'currentColor')}</i>`).join('')}</div><p>${LV[id][lv][0]}을(를) 해냈어요.</p><div class="row">${nm ? `<button class="tb o glow" id="nextm">다음 미션${svg('next', 2.6)}</button>` : ''}${lv < LV[id].length - 1 ? `<button class="tb ${nm ? '' : 'o glow'}" id="nextlv">다음 단계${svg('next', 2.6)}</button>` : ''}<button class="tb" id="again">${svg('redo', 2.4)}한 번 더</button><button class="tb" id="totown">${svg('map', 2.2)}마을로</button></div>`; $('#winb p').textContent = `${LV[id][lv][0]} 단계를 해냈어요.`; if (nm) $('#nextm').onclick = () => { snd.tap(); nm.go(); }; if ($('#nextlv')) $('#nextlv').onclick = () => start(id, nx); $('#again').onclick = () => start(id, lv); $('#totown').onclick = () => { town(); places(id); }; };
/* ---------- 길잡이 손: 다음에 할 한 가지를 손 그림으로 늘 가리키고, 그 자리를 톡 누르면 손이 한 번 대신 해 준다 ----------
   쉬운 단계(유치원·초1~2)와 첫 판 배우기는 늘 가리킨다. 같은 손길을 스스로 3번 하면 조용해졌다가, 5초 멈추면 다시 나온다.
   다른 단계는 전구 단추를 누르거나 두 번 틀리면 그 문제가 끝날 때까지 가리킨다(풀이 손). */
const sp = p => { const s = scr(V(...p)); return [s.x, s.y]; };
const toS = g => !g ? null : g.btn || g.wait ? g : g.tap ? { tap: sp(g.tap) } : g.drag ? { drag: g.drag.map(sp) } : g.path ? { path: g.path.map(sp) } : null;
const nextW = () => { if (mode != 'play' || !cur) return null; if (!$('#win').classList.contains('hid')) return { btn: $('#nextm') ? '#nextm' : $('#nextlv') ? '#nextlv' : $('#nextq') ? '#nextq' : '#totown' }; if (pend) return { wait: 1 }; if (judge().ok) return { btn: '#done' }; return won ? null : P[cur.id].next(); };
const nextG = () => toS(nextW());
const btnAt = s => { const e = $(s); if (!e || e.closest('.hid')) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
const LBL = { tap: '여기를 톡', drag: '끌어요 · 톡', path: '밀어요 · 톡', btn: '' }; // 단추는 단추 글이 곧 이름표
let gw = null, gd = null, gdT = 0, shown = 0, ghost = null, gtap = null, snapP = null, dn = null, selfK = {}, hT = 0;
const easy = () => cur && (cur.tut != null || LV[cur.id][cur.lv][1] <= 1);
const hint = () => { if (mode != 'play' || !cur) return; cur.help = 1; gdT = 0; idleT = 0; if (!won) { const hm = P[cur.id].hintMsg?.(); if (hm) toast(hm); } };
const want = () => { if (mode != 'play' || !cur || !gd || ptr.size || $('#sheet').classList.contains('on') || performance.now() - cur.t0 < 900 || cs.p.distanceTo(ct.p) > .2) return 0; if (cur.help || cur.fails >= 2) return 1; if (!easy()) return 0; return (selfK[gd.k] || 0) < 3 || idleT > 5; };
const along = (P, u) => { if (P.length == 1) return P[0]; const s = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), w = s - i; return [mix(P[i][0], P[i + 1][0], w), mix(P[i][1], P[i + 1][1], w)]; };
const hand = $('#hand'), ring = $('#ring'), htag = $('#htag');
const showH = (x, y, s, rx, ry, t) => { hand.style.transform = `translate(${x}px,${y}px) scale(${s})`; on('#hand'); if (rx != null) { ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; htag.style.left = rx + 'px'; htag.style.top = ry + 'px'; if (htag.textContent != t) htag.textContent = t; htag.classList.toggle('u', rx < 150); } on('#ring', rx != null); on('#htag', rx != null && !!t); };
const hideH = () => { on('#hand', 0); on('#ring', 0); on('#htag', 0); };
const endGhost = () => { if (ghost) { ghost = null; D.drag = null; } };
/* 손이 대신 해 줄 때: 지나는 점을 하나도 빼지 않고 손가락처럼 옮긴다 */
const runGhost = g => { if (cur) cur.aid = 1; const n = g.pts.length; ghost = { pts: g.pts, t: 0, i: 0, d: n > 2 ? clamp(.35 + n * .06, .7, 1.6) : .75 }; down(...g.pts[0]); snd.pick(); };
const tickGuide = dt => {
  if (ghost) { const G = ghost; if (mode != 'play') return endGhost(), hideH(); G.t += dt / G.d; const s = clamp(G.t) * (G.pts.length - 1); while (G.i < Math.floor(s) && G.i < G.pts.length - 1) move(...G.pts[++G.i]); const [x, y] = along(G.pts, G.t); move(x, y); showH(x, y, .9); if (G.t >= 1.2) { const e = G.pts[G.pts.length - 1]; ghost = null; up(e[0], e[1]); gdT = 0; idleT = 0; } return; }
  if (M.Q.isOpen || mode != 'play') { const a = qAim(); gd = a ? { k: 'btn', pts: [a] } : null; shown = a ? 1 : 0; if (!a) return hideH(); hT += dt; const b = Math.sin(hT * 7) * .5 + .5; return showH(a[0], a[1] + b * 8, 1 + b * .08, a[0], a[1], ''); }
  if (!cur) { gd = null; shown = 0; return hideH(); }
  gdT -= dt; if (gdT <= 0) { gdT = .3; gw = cur.help || cur.fails >= 2 || easy() ? nextW() : null; } { const g = toS(gw); gd = null; if (g && !g.wait) { const k = g.btn ? 'btn' : g.tap ? 'tap' : g.drag ? 'drag' : 'path', pts = g.btn ? [btnAt(g.btn)] : g.tap ? [g.tap] : g.drag || g.path; if (pts[0] && pts.every(p => isFinite(p[0]) && isFinite(p[1]))) gd = { k, pts, btn: g.btn }; } }
  shown = want(); if (!shown) return hideH();
  hT += dt; const P0 = gd.pts[0], L = LBL[gd.k];
  if (gd.pts.length == 1) { const b = Math.sin(hT * 7) * .5 + .5; return showH(P0[0], P0[1] + b * 8, 1 + b * .08, P0[0], P0[1], L); }
  const c = hT % 1.7, u = clamp((c - .3) / 1); const [x, y] = along(gd.pts, u); showH(x, y, c < .3 || c > 1.3 ? 1.08 : .95, P0[0], P0[1], L);
};
/* 미션 손: 축하 창이 뜨면 그 단추를, 첫걸음 미션을 다 깨기 전에는 마을의 미션 띠와 목록의 '하러 가기'를 가리킨다 */
const qAim = () => { if (ptr.size || ghost) return null; const a = M.Q.at(); if (a) return [a.x, a.y]; if (M.Q.has(0)) return null; const e = M.Q.isOpen ? document.querySelector('.qx-l .r.n em') : mode == 'town' && !$('#sheet').classList.contains('on') ? document.querySelector('#tmsn .qx-s') : null; if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.top >= 0 && r.bottom <= H ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
/* 손 그림 자리를 눌렀는가: 손이 보일 때 그 시작점 둘레 60px */
const aimHit = (x, y) => shown && gd && gd.k != 'btn' && Math.hypot(x - gd.pts[0][0], y - gd.pts[0][1]) < 60;
/* ---------- 손가락 입력 ---------- */
const cvs = ren.domElement, ptr = new Map(); let pin = 0, last = null;
cvs.addEventListener('pointerdown', e => { if (ghost) return; cvs.setPointerCapture?.(e.pointerId); snd.on(); ptr.set(e.pointerId, [e.clientX, e.clientY]); hideH(); if (ptr.size == 2) { gtap = snapP = null; const [a, b] = [...ptr.values()]; pin = Math.hypot(a[0] - b[0], a[1] - b[1]); if (D.drag?.none || mode != 'play') D.drag = null; return; } last = [e.clientX, e.clientY, performance.now()]; if (mode != 'play') return; dn = null; if (aimHit(e.clientX, e.clientY)) { if (gd.k == 'tap') { snapP = gd.pts[0]; down(...snapP); } else gtap = { x: e.clientX, y: e.clientY, g: gd }; return; } dn = { k: gd?.k, c: chgN }; down(e.clientX, e.clientY); });
cvs.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size == 2 && pin) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom(pin / d); pin = d; return; } if (mode == 'play') { if (gtap) { if (Math.hypot(e.clientX - gtap.x, e.clientY - gtap.y) < 12) return; down(gtap.x, gtap.y); gtap = null; } return move(e.clientX, e.clientY); } if (mode == 'town' && !focus) { orb.th -= (e.clientX - o[0]) * .006; orb.el = clamp(orb.el + (e.clientY - o[1]) * .004, .25, 1.25); townCam(); } });
const lift = e => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if (pin) { if (!ptr.size) pin = 0; return; } if (mode == 'play') { idleT = 0; if (gtap) { const g = gtap.g; gtap = null; if (e.type == 'pointerup') runGhost(g); return; } if (snapP) { const s = snapP; snapP = null; const near = Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 12; if (near) cur.aid = 1; up(near ? s[0] : e.clientX, near ? s[1] : e.clientY); return; } up(e.clientX, e.clientY); if (dn?.k && chgN > dn.c) selfK[dn.k] = (selfK[dn.k] || 0) + 1; dn = null; } else if (mode == 'town' && last && Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 10) { let b = null, bd = 90; for (const id of ORDER) { const s = toScreen(B[id].localToWorld(V(0, 2, 0))), d = Math.hypot(s.x - e.clientX, s.y - e.clientY); if (d < bd) { bd = d; b = id; } } if (b) places(b); } };
cvs.addEventListener('pointerup', lift); cvs.addEventListener('pointercancel', lift);
document.addEventListener('click', e => { if (e.isTrusted && mode == 'play' && gd?.btn && e.target.closest?.(gd.btn)) selfK.btn = (selfK.btn || 0) + 1; }, true);
const zoom = k => { if (mode == 'play') { zf = clamp(zf * k, .5, 1.5); if (fr) ct.p.copy(fr.tg).addScaledVector(fr.dw, fr.d * zf); } else if (mode == 'town' && !focus) { orb.rd = clamp(orb.rd * k, 24, 140); townCam(); } };
cvs.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : .91); }, { passive: false });
/* ---------- 꽃가루: 맞히면 터진다 ---------- */
const NB = 90, cf = new T.InstancedMesh(new T.PlaneGeometry(.09, .05), new T.MeshBasicMaterial({ side: 2 }), NB), cfv = [...Array(NB)].map(() => ({ p: V(), v: V(), r: V(), t: 9 })), m4 = new T.Matrix4(), qq = new T.Quaternion(), eu = new T.Euler(); cf.frustumCulled = false; S.add(cf); { const cs2 = ['#ff7a3d', '#1fb38f', '#ec4d74', '#ffc93c', '#4f8ff0']; for (let i = 0; i < NB; i++) cf.setColorAt(i, C(cs2[i % 5])); }
const boom = () => { const c = fr ? fr.tg : V(); for (const q of cfv) { q.p.copy(c).add(V((R() - .5) * 1.5, .3, (R() - .5) * 1.5)); q.v.set((R() - .5) * 4, 3 + R() * 3, (R() - .5) * 4); q.r.set(R() * 6, R() * 6, R() * 6); q.t = 0; } };
const tickCf = dt => { for (let i = 0; i < NB; i++) { const q = cfv[i]; if (q.t > 2.4) { m4.makeScale(0, 0, 0); cf.setMatrixAt(i, m4); continue; } q.t += dt; q.v.y -= 6 * dt; q.v.multiplyScalar(1 - 1.6 * dt); q.p.addScaledVector(q.v, dt); m4.compose(q.p, qq.setFromEuler(eu.set(q.r.x + q.t * 9, q.r.y + q.t * 7, q.r.z)), V(1, 1, 1)); cf.setMatrixAt(i, m4); } cf.instanceMatrix.needsUpdate = true; };
/* ---------- 이름표 따라가기 ---------- */
const tickTags = () => { if (mode != 'town') return; for (const id of ORDER) { const s = toScreen(B[id].localToWorld(V(...TAG[id]))), e = tagEl[id]; e.style.visibility = s.d < 1 && s.x > -40 && s.x < W + 40 ? '' : 'hidden'; const k = clamp(30 / cam.position.distanceTo(B[id].getWorldPosition(V())) * 1.6, .7, 1.05); e.style.transform = `translate(${s.x | 0}px,${s.y | 0}px) translate(-50%,-100%) scale(${k.toFixed(2)})`; e.style.zIndex = 1000 - (s.d * 1000 | 0); } };
/* ---------- 매 장면 ---------- */
let t0 = performance.now(), tm = 0;
const loop = now => { const dt = Math.min(.05, (now - t0) / 1000); t0 = now; tm += dt; CU.time.value = tm; if (mode == 'title') { orb.th += dt * .05; orb.el = W < H ? .6 : .42; orb.rd = clamp(trd() * .75, 44, 90); townCam(); } const k = 1 - Math.exp(-(mode == 'play' ? 5 : 3) * dt); cs.p.lerp(ct.p, k); cs.t.lerp(ct.t, k); cam.position.copy(cs.p); cam.lookAt(cs.t); tickWorld(dt, tm); M.tick(dt, tm); if (mode == 'play') { P[cur.id].tick?.(dt, tm); tickDesk(dt); idleT += dt; } tickGuide(dt); tickTags(); tickCf(dt); ren.render(S, cam); requestAnimationFrame(loop); };
/* ---------- 미션 ---------- */
const M = makeQuest({ test: NOSAVE, SV, start, learn, town, talk, busy: () => !!ghost || ptr.size > 0 || $('#sheet').classList.contains('on') || (mode == 'play' && !lvShown) });
M.Q.strip($('#tmsn>div')); autosave(save);
day.set(10); fitSun(0, 0, 50); title(); townCam(); cs.p.copy(ct.p); cs.t.copy(ct.t);
requestAnimationFrame(t => { loop(t); window.__ok = 1; });
/* 시험용: 장소·단계 바로 열기 ?at=shop.2 */
const at = Q.get('at'); if (at) { const [p, l] = at.split('.'); if (P[p]) { if (SV.band == null) SV.band = 0; start(p, +l || 0); } else if (at == 'town') town(); }
window.__g = { V, toScreen, scr: (x, y, z) => { const s = scr(V(x, y, z)); return [s.x, s.y]; }, next: nextG, aim: () => shown && gd ? (gd.btn ? btnAt(gd.btn) : gd.pts[0]) : null, get busy() { return !!ghost; }, learn, get mode() { return mode; }, get cur() { return cur && { id: cur.id, lv: cur.lv, i: cur.i, q: cur.q, miss: cur.miss, tut: cur.tut }; }, get won() { return won; }, state: () => P[cur.id].state(), judge, start, resume, M, town, title, places, P, SV: () => SV, info: () => ({ calls: ren.info.render.calls, geo: ren.info.memory.geometries, tex: ren.info.memory.textures, kids: S.children.length, pieces: D.pieces.length, labs: D.labs.length, items: D.items.length }) };
