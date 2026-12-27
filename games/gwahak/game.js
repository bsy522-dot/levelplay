// 과학 실험실: 첫 화면, 실험 고르기, 원소 만나기, 주기율표, 저장(걸음마다), 미션·선물. 실험은 ex_*.js, 원소는 atom.js, 미션은 mission.js, 선물은 gift.js
import { T, $, V, PI, C, clamp, mix, R, ren, S, cam, W, H, BY, CU, snd, tweens, fx, poster, onsize, onRestore, toScreen, port, low } from './base.js';
await Promise.all([document.fonts.load('900 40px BB', '가'), document.fonts.load('600 20px SB', '가')]).catch(() => 0);
const ui = await import('./ui.js'), { ICO, toast, talk, hush, modal, shut, isOpen, V0, sheetOn, close: shClose } = ui, GD = await import('./guide.js'), L = await import('./lab.js'), { A, LV } = L, E = await import('./elems.js'), { EL, USE, FAM, famOf, cell } = E;
const XS = await Promise.all(['ex_cab', 'ex_ice', 'ex_gas', 'ex_elec', 'ex_float', 'ex_pend', 'ex_flame', 'ex_mag', 'ex_light', 'ex_fall', 'ex_chain'].map(f => import(`./${f}.js?v=2`)));
const AT = await import('./atom.js?v=2'), EX = XS.map(m => m.default), TUT = XS[0].TUT, EXA = [AT.MAKE, AT.SCAN];
const show = await import('./show.js?v=2'), M = await import('./mission.js?v=2'), ME = await import('./memo.js?v=1'), G3 = await import('./gift.js?v=1'), { autosave } = await import('../_common/quest.js?v=2');
const qs = new URLSearchParams(location.search), TEST = qs.has('t'), KEY = 'gwahakLab';
/* ---------- 저장: 깨져 있어도 열린다 ---------- */
const S0 = () => ({ v: 1, lv: 1, tut: 0, ex: {}, el: {}, sk: {}, gok: {}, voice: 1, snd: 1, cur: null });
let SV = S0(); try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && typeof j == 'object' && j.v == 1) SV = { ...S0(), ...j, ex: { ...(j.ex && typeof j.ex == 'object' ? j.ex : {}) }, el: { ...(j.el && typeof j.el == 'object' ? j.el : {}) }, sk: { ...(j.sk && typeof j.sk == 'object' ? j.sk : {}) }, gok: { ...(j.gok && typeof j.gok == 'object' ? j.gok : {}) } }; if (![0, 1, 2, 3].includes(SV.lv)) SV.lv = 1; if (SV.cur && (typeof SV.cur != 'object' || typeof SV.cur.id != 'string')) SV.cur = null; } catch { SV = S0(); }
const SAVE = !TEST || qs.has('keep') || qs.has('save'), save = () => { if (!SAVE) return; try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
GD.SK.g = SV.sk; GD.SK.save = save; V0.voice = SV.voice; snd.mute = !SV.snd; A.lv = SV.lv;
const exOf = id => [...EX, ...EXA, TUT].find(x => x && x.id == id);
/* ---------- 찾은 원소: 벽 그림·표 ---------- */
const drawPoster = () => { const c = poster.cv, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); ui.label(g, '주기율표', 30, 40, 36, '#1d2b2f', 1, 'left'); ui.label(g, `찾은 원소 ${Object.keys(SV.el).length} / 118`, w - 30, 40, 24, '#5b6b6e', 0, 'right'); const cw = (w - 60) / 18, ch = (h - 110) / 10; for (const e of EL) { const [r, k] = cell(e), x = 30 + (k - 1) * cw, y = 78 + (r - 1) * ch + (r > 7 ? 8 : 0), on = SV.el[e.z]; g.fillStyle = on ? FAM[famOf(e)][1] : '#e6eceb'; ui.rr(g, x + 2, y + 2, cw - 4, ch - 4, 6); g.fill(); ui.label(g, e.s, x + cw / 2, y + ch / 2 + 2, e.s.length > 1 ? 17 : 20, on ? '#fff' : '#a3b0ae', 1); } poster.t.needsUpdate = true; };
A.found = (z, how = '') => { if (SV.el[z]) return 0; SV.el[z] = how || 1; save(); drawPoster(); return 1; }; A.has = z => !!SV.el[z]; A.mark = ph => { SV.cur = { id: A.ex.id, ph, d: A.kd }; save(); }; A.SV = SV; A.EL = EL;
/* ---------- 미션 ---------- */
const Q = M.mkQ({ test: !SAVE, mute: () => !SV.snd, say: t => talk(t), busy: () => (mode == 'lab' && A.alive && !A.over) || isOpen() || L.helping(), onGift: () => G3.set(Q.has), run: id => runM(id), see: i => see(i) });
const runM = id => { if (id == 'juice' && !SV.tut) return go(TUT); if (id == 'memo') return ME.open(); if (id == 'guess') { const k = M.GUESS.find(q => !SV.gok[q]) || 'ice'; return go(exOf(k)); } const x = exOf(M.WHERE[id]); go(x, x.at ? x.at(id, SV.lv) : 0, { gf: { [id]: 1 } }); };
const see = i => { home(); show.focus(G3.SPOT[i]); toast(['번개 공이 생겼어요', '무지개 프리즘이 생겼어요', '금빛 원자 트로피가 생겼어요'][i]); };
/* 예전에 해 둔 일은 들어올 때 조용히 인정 */ Q.grant([SV.tut && 'juice', SV.ex.elec && 'bulb', SV.ex.mag && 'iron', SV.ex.light && 'white', SV.ex.flame && 'fire3', SV.ex.fall && 'vac', SV.ex.chain && 'chain']); G3.set(Q.has); autosave(save);
/* ---------- 화면 넘기기 ---------- */
let mode = 'menu'; const hud = on => { $('hud').classList.toggle('off', !on); $('menu').classList.toggle('off', on); };
L.setHooks({ show: () => { mode = 'lab'; hud(1); show.hide(); }, done: id => { const e = SV.ex[id] ||= { s: 0, n: 0 }; e.s = 1; e.n++; if (id == 'tut') SV.tut = 1; SV.cur = null; save(); }, again: x => go(x), menu: k => home(k),
  win: (id, v) => v != null ? Q.best(id, v) : Q.hit(id), guess: (k, ok) => { if (ok && !SV.gok[k]) { SV.gok[k] = 1; save(); } Q.best('guess', Object.keys(SV.gok).length); }, strip: e => Q.strip(e) });
/* 실험 열기: res 면 저장한 걸음과 그때 값(맞혀 보기 답·수준)으로 이어 한다. gf 는 미션이 데려온 자리 표시 */
const go = (x, from = 0, o = {}) => { shut(); shClose(); hush(); Q.shut(); const res = o.res && SV.cur && SV.cur.id == x.id, kd = res ? SV.cur.d || {} : {}; A.lv = kd.lv ?? SV.lv; if (!res) { SV.cur = { id: x.id, ph: from, d: {} }; save(); } L.start(x, from, kd, o.gf); };
function home(k) { L.stop(); ME.stop(); mode = 'menu'; hud(0); show.show(); menu(); if (k == 'pick') pick(); }
/* ---------- 첫 화면 ---------- */
/* 첫 화면은 셋만: ① 첫 판 배우기(다 배우면 '이어서 하기': 하던 실험의 하던 걸음, 없으면 다음 미션) ② 실험 고르기 ③ 원소. 그 아래 미션 띠. 설정·수준은 오른쪽 위 톱니 안 */
const nextUp = () => { const c0 = SV.cur && exOf(SV.cur.id); if (c0 && c0.id != 'tut') return { x: c0, ph: SV.cur.ph || 0, sub: `${c0.nm} · 하던 곳부터` }; const m = Q.next(); return m ? { m, sub: `다음 미션: ${m.t}` } : { sub: '미션을 모두 깼어요! 실험 고르기' }; };
function menu() {
  const m = $('menu').querySelector('.m'), c0 = SV.cur && exOf(SV.cur.id), tph = c0 && c0.id == 'tut' ? SV.cur.ph || 0 : 0, nx = nextUp();
  const B = [SV.tut ? ['cont', '이어서 하기', nx.sub, 'w g'] : ['learn', '첫 판 배우기', tph ? '하던 곳부터 이어서 해요' : '붓고·돌리고·젓고·톡! 손길을 익혀요', 'w g hot'], ['pick', '실험 고르기', `${EX.length}가지 실험`, ''], ['elem', '원소', '만들고·찾고·표 채우기', '']];
  const ic = { learn: 'learn', cont: 'cont', pick: 'flask', elem: 'atom' };
  m.innerHTML = B.map(([k, t, s, c]) => `<button data-m="${k}" class="${c}">${ICO[ic[k]]}<span>${t}<small>${s}</small></span></button>`).join('');
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { snd.on(); snd.pop(); const k = b.dataset.m; if (k == 'learn') go(TUT, tph, { res: tph > 0 }); else if (k == 'cont') { const q = nextUp(); q.x ? go(q.x, q.ph, { res: 1 }) : q.m ? q.m.go(q.m) : pick(); } else if (k == 'pick') pick(); else if (k == 'elem') atoms(); });
  Q.strip($('msn'));
}
$('home2').innerHTML = ICO.back; $('home2').onclick = () => { snd.pop(); try { if (parent && parent !== window && parent.cG) return parent.cG(); } catch { } location.href = '../../index.html'; };
$('set2').innerHTML = ICO.set; $('set2').onclick = () => { snd.on(); snd.pop(); setting(); };
$('home').innerHTML = ICO.back; $('home').onclick = () => { snd.on(); snd.pop(); if (Q.isOpen) return Q.shut(); home(); }; $('zi').innerHTML = ICO.zi; $('zo').innerHTML = ICO.zo; $('zi').onclick = () => { snd.pop(); L.zoom(.8); }; $('zo').onclick = () => { snd.pop(); L.zoom(1.25); }; $('set').innerHTML = ICO.set; $('set').onclick = () => { snd.pop(); setting(); };
/* 실험 고르기 */
const pics = {}; const picOf = x => { if (pics[x.id] && !x.fresh) return pics[x.id]; const c = document.createElement('canvas'); c.width = 360; c.height = 240; try { x.pic(c.getContext('2d'), 360, 240); } catch (e) { console.error(e); } return pics[x.id] = c; };
const doneH = `<em><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>해 봤어요</em>`;
function gallery(list, h, on) { const el = modal(h + `<div class="gal">${list.map((x, i) => `<button data-a="${x.id}" class="${i == list.findIndex(q => !SV.ex[q.id]) ? 'hot' : ''}"><canvas class="pic" width="360" height="240"></canvas>${SV.ex[x.id] ? doneH : ''}<b>${x.nm}</b><small>${x.sub}</small></button>`).join('')}</div>`, on, 1); el.querySelectorAll('.gal button').forEach(b => { const x = list.find(q => q.id == b.dataset.a); const c = b.querySelector('canvas'), s = picOf(x); c.getContext('2d').drawImage(s, 0, 0); }); }
function pick() { gallery(EX, `<h2>실험 고르기</h2><p>해 보고 싶은 실험을 눌러요. 처음부터 아무거나 골라도 돼요.</p>`, k => go(exOf(k))); }
const TBL = { id: 'table', nm: '주기율표', get sub() { return `찾은 원소 ${Object.keys(SV.el).length} / 118개`; }, fresh: 1, pic: (g, w, h) => { g.fillStyle = '#e9f1ef'; g.fillRect(0, 0, w, h); const cw = (w - 24) / 18, ch = (h - 30) / 10; for (const e of EL) { const [r, k] = cell(e); g.fillStyle = SV.el[e.z] ? FAM[famOf(e)][1] : '#c9d3d1'; ui.rr(g, 12 + (k - 1) * cw + 1, 12 + (r - 1) * ch + (r > 7 ? 6 : 0) + 1, cw - 2, ch - 2, 3); g.fill(); } } };
const MEM = { id: 'memo', nm: '기호 외우기', get sub() { return `외운 원소 ${ME.learned()} / 36개`; }, fresh: 1, pic: (g, w, h) => { g.fillStyle = '#e9f1ef'; g.fillRect(0, 0, w, h); [[26, 'Fe', '철', -.09], [11, 'Na', '나트륨', .04], [2, 'He', '헬륨', .13]].forEach(([z, s, n, a], i) => { g.save(); g.translate(w * (.24 + i * .26), h * (.54 - (i == 1) * .05)); g.rotate(a); g.fillStyle = FAM[famOf(EL[z - 1])][1]; ui.rr(g, -50, -62, 100, 124, 16); g.fill(); ui.label(g, s, 0, -4, 50, '#fff', 1); ui.label(g, n, 0, 38, 20, '#fff', 0); g.restore(); }); } };
function atoms() { gallery([...EXA, TBL, MEM], `<h2>원소</h2><p>세상 모든 것은 원소로 되어 있어요. 원자를 만들고, 방에서 찾고, 표를 채워요.</p>`, k => k == 'table' ? table() : k == 'memo' ? ME.open() : go(exOf(k))); }
ME.init({ SV, save, Q: (id, v) => Q.best(id, v), back: atoms });
/* 주기율표 */
function table(z) {
  const n = Object.keys(SV.el).length, el = modal(`<h2>주기율표</h2><p>찾은 원소 <b>${n}</b>개 / 118개 · 칸을 누르면 원소 카드가 나와요.${port() ? ' 표를 옆으로 밀면 나머지 칸이 보여요.' : ''}</p><div class="ptw"><div class="pt">${(() => { const g = []; for (let r = 1; r <= 10; r++) for (let k = 1; k <= 18; k++) { if (r == 8) { g.push('<i class="gap"></i>'); continue; } const e = EL.find(q => { const c = cell(q); return c[0] == r && c[1] == k; }); g.push(e ? `<button data-a="${e.z}" class="${SV.el[e.z] ? 'y' : ''}" style="${SV.el[e.z] ? `background:${FAM[famOf(e)][1]}` : ''}"><small>${e.z}</small><b>${e.s}</b></button>` : '<i class="gap"></i>'); } return g.join(''); })()}</div></div><div class="pg">${FAM.map(f => `<span><i style="background:${f[1]}"></i>${f[0]}</span>`).join('')}</div><div id="ecard"></div>`, k => card(+k), 1);
  const card = z => { const e = EL[z - 1], on = SV.el[z], u = USE[z]; el.querySelector('#ecard').innerHTML = `<div class="card"><div class="sy" style="background:${on ? FAM[famOf(e)][1] : '#a3b0ae'}"><small>${e.z}</small><b>${e.s}</b><span>${e.n}</span></div><div><h2 style="padding:0">${e.n} <small style="font-size:15px;color:var(--sub)">${e.s} · ${e.z}번</small></h2><p>${e.g ? `${e.p}주기 ${e.g}족` : `${e.p}주기 · ${e.z < 89 ? '란타넘족' : '악티늄족'}`}${on ? ` · <b style="color:var(--mint)">찾았어요</b>${typeof on == 'string' ? ` (${on})` : ''}` : ' · 아직 못 만났어요'}</p>${u ? `<p>${u}</p>` : ''}</div></div>`; el.querySelector('#ecard').scrollIntoView({ block: 'nearest' }); talk(e.n + (u ? '. ' + u : '')); };
  if (z) card(z);
}
function setting() { const r = (k, t, on) => `<div class="row"><span>${t}</span><button class="sw2 ${on ? 'on' : ''}" data-a="${k}"></button></div>`; modal(`<h2>설정</h2>${r('voice', '목소리로 읽어 주기', SV.voice)}${r('snd', '소리', SV.snd)}<div class="row"><span>수준</span><span style="display:flex;gap:4px">${LV.map((t, i) => `<button data-a="lv${i}" style="height:44px;padding:0 10px;border-radius:12px;background:${SV.lv == i ? 'var(--ink)' : 'var(--soft)'};color:${SV.lv == i ? '#fff' : 'inherit'}">${t}</button>`).join('')}</span></div><p class="s">수준은 다음 실험부터 바뀌어요. 새싹은 글 없이 손짓만 보고 해도 돼요.</p>${SV.tut ? `<div class="row"><span>첫 판 배우기</span><button data-a="relearn" style="height:44px;padding:0 14px;border-radius:12px;background:var(--soft)">다시 하기</button></div>` : ''}`, k => { if (k == 'relearn') return go(TUT); if (k == 'voice') { SV.voice = V0.voice = SV.voice ? 0 : 1; if (!SV.voice) hush(); } else if (k == 'snd') { SV.snd = SV.snd ? 0 : 1; snd.mute = !SV.snd; } else if (k.startsWith('lv')) { SV.lv = +k[2]; if (mode == 'menu') A.lv = SV.lv; } save(); setting(); if (mode == 'menu') menu(); }); }
/* ---------- 매 장면 ---------- */
let last = performance.now(), fr = 0, qon = false; const loop = now => { requestAnimationFrame(loop); const dt = clamp((now - last) / 1000, 0, .05); last = now; CU.time.value += dt; tweens(dt);
  const qo = Q.isOpen; if (qo != qon) { qon = qo; document.body.classList.toggle('qon', qo); }
  if (mode == 'menu') { show.tick(dt, CU.time.value); const b = !qo && !isOpen() && document.querySelector(SV.tut ? '#menu [data-m=cont]' : '#menu [data-m=learn]'); if (b) { const r = b.getBoundingClientRect(); GD.draw({ x: r.right - 44, y: r.top + 6, up: 18, lab: SV.tut ? '이어서' : '여기부터', always: 1 }, CU.time.value); } else GD.hide(); }
  else { L.tick(dt); L.camTick(dt); ui.lay(); }
  if (qo) { const p = Q.at(); p ? GD.draw({ x: p.x, y: p.y, arrow: 0, hand: 'tap', always: 1 }, CU.time.value) : GD.hide(); } G3.GR.visible = mode == 'menu'; G3.tick(dt, CU.time.value);
  fx(dt, H); ren.render(S, cam); fr++; };
onRestore.push(drawPoster);
drawPoster(); menu(); show.show(); requestAnimationFrame(loop);
addEventListener('visibilitychange', () => { if (document.hidden) { hush(); snd.quiet(); } });
addEventListener('contextmenu', e => e.preventDefault());
/* 시험용 */
window.__g = { ME,  V, toScreen, A, L, SV, EX, EXA, TUT, Q, G3, runM, see, go: (id, from = 0, o) => go(exOf(id), from, o), home, pick, table, atoms, S, cam, GD, ui, show, save, get mode() { return mode; }, get fr() { return fr; }, calls: () => ren.info.render.calls, geos: () => ren.info.memory.geometries, texs: () => ren.info.memory.textures, objs: () => { let n = 0; S.traverse(() => n++); return n; } };
window.__ok = 1;
