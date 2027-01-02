// 과학 실험실: 첫 화면(이어서·물리·전기·화학), 과학 지도(map.js·nodes.js), 주기율표, 저장(걸음마다), 미션·선물. 실험은 ex_*.js, 원소는 atom.js, 미션은 mission.js, 선물은 gift.js
import { T, $, V, PI, C, clamp, mix, R, ren, S, cam, W, H, BY, CU, snd, tweens, fx, poster, onsize, onRestore, toScreen, port, low } from './base.js';
await Promise.all([document.fonts.load('900 40px BB', '가'), document.fonts.load('600 20px SB', '가')]).catch(() => 0);
const ui = await import('./ui.js'), { ICO, toast, talk, hush, modal, shut, isOpen, V0, sheetOn, close: shClose } = ui, GD = await import('./guide.js'), L = await import('./lab.js'), { A, LV } = L, E = await import('./elems.js'), { EL, USE, FAM, famOf, cell } = E;
const XS = await Promise.all(['ex_cab', 'ex_ice', 'ex_gas', 'ex_elec', 'ex_float', 'ex_pend', 'ex_flame', 'ex_mag', 'ex_light', 'ex_fall', 'ex_chain', 'ex_move', 'ex_newton', 'ex_work', 'ex_crash', 'ex_spin', 'ex_lever', 'ex_stat', 'ex_emag', 'ex_induc', 'ex_wave', 'ex_emw', 'ex_pvt', 'ex_kin', 'ex_heat', 'ex_steam', 'ex_em', 'ex_nuc', 'ex_decay', 'ex_photo', 'ex_slit', 'ex_fiss', 'ex_semi', 'ex_rela', 'ex_vec', 'ex_graph'].map(f => import(`./${f}.js?v=4`)));
const AT = await import('./atom.js?v=3'), EX = XS.map(m => m.default), TUT = XS[0].TUT, EXA = [AT.MAKE, AT.SCAN];
const show = await import('./show.js?v=2'), M = await import('./mission.js?v=4'), ME = await import('./memo.js?v=1'), G3 = await import('./gift.js?v=2'), { autosave } = await import('../_common/quest.js?v=3'), MP = await import('./map.js?v=1'), ND = await import('./nodes.js?v=1');
const qs = new URLSearchParams(location.search), TEST = qs.has('t'), KEY = 'gwahakLab';
/* ---------- 저장: 깨져 있어도 열린다 ---------- */
const S0 = () => ({ v: 1, lv: 1, tut: 0, ex: {}, el: {}, sk: {}, gok: {}, voice: 1, snd: 1, cur: null, pr: {}, sub: '' });
let SV = S0(); try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && typeof j == 'object' && j.v == 1) SV = { ...S0(), ...j, ex: { ...(j.ex && typeof j.ex == 'object' ? j.ex : {}) }, el: { ...(j.el && typeof j.el == 'object' ? j.el : {}) }, sk: { ...(j.sk && typeof j.sk == 'object' ? j.sk : {}) }, gok: { ...(j.gok && typeof j.gok == 'object' ? j.gok : {}) }, pr: { ...(j.pr && typeof j.pr == 'object' ? j.pr : {}) } }; if (![0, 1, 2, 3].includes(SV.lv)) SV.lv = 1; if (SV.cur && (typeof SV.cur != 'object' || typeof SV.cur.id != 'string')) SV.cur = null; if (SV.cur && !SV.pr[SV.cur.id]) SV.pr[SV.cur.id] = { ph: SV.cur.ph || 0, d: SV.cur.d || {} }; } catch { SV = S0(); }
const SAVE = !TEST || qs.has('keep') || qs.has('save'), save = () => { if (!SAVE) return; try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } };
GD.SK.g = SV.sk; GD.SK.save = save; V0.voice = SV.voice; snd.mute = !SV.snd; A.lv = SV.lv;
const exOf = id => [...EX, ...EXA, TUT].find(x => x && x.id == id);
/* ---------- 찾은 원소: 벽 그림·표 ---------- */
const drawPoster = () => { const c = poster.cv, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); ui.label(g, '주기율표', 30, 40, 36, '#1d2b2f', 1, 'left'); ui.label(g, `찾은 원소 ${Object.keys(SV.el).length} / 118`, w - 30, 40, 24, '#5b6b6e', 0, 'right'); const cw = (w - 60) / 18, ch = (h - 110) / 10; for (const e of EL) { const [r, k] = cell(e), x = 30 + (k - 1) * cw, y = 78 + (r - 1) * ch + (r > 7 ? 8 : 0), on = SV.el[e.z]; g.fillStyle = on ? FAM[famOf(e)][1] : '#e6eceb'; ui.rr(g, x + 2, y + 2, cw - 4, ch - 4, 6); g.fill(); ui.label(g, e.s, x + cw / 2, y + ch / 2 + 2, e.s.length > 1 ? 17 : 20, on ? '#fff' : '#a3b0ae', 1); } poster.t.needsUpdate = true; };
A.found = (z, how = '') => { if (SV.el[z]) return 0; SV.el[z] = how || 1; save(); drawPoster(); return 1; }; A.has = z => !!SV.el[z]; A.mark = ph => { SV.cur = { id: A.ex.id, ph, d: A.kd }; SV.pr[A.ex.id] = { ph, d: A.kd }; save(); }; /* 실험마다 하던 걸음을 따로 남긴다 */ A.SV = SV; A.EL = EL;
/* ---------- 미션 ---------- */
const Q = M.mkQ({ test: !SAVE, mute: () => !SV.snd, say: t => talk(t), busy: () => (mode == 'lab' && A.alive && !A.over) || isOpen(), onGift: () => G3.set(Q.has), run: id => runM(id), see: i => see(i), cur: () => SV.sub });
const runM = id => { if (id == 'juice' && !SV.tut) return go(TUT, 0, { res: 1 }); if (id == 'memo') return ME.open(); if (id == 'guess') { const k = M.GUESS.find(q => !SV.gok[q]) || 'ice'; return go(exOf(k)); } const x = exOf(M.WHERE[id]); go(x, x.at ? x.at(id, SV.lv) : 0, { gf: { [id]: 1 } }); };
const see = i => { home(); show.focus(G3.spot(i)); toast(['무지개 프리즘이 생겼어요', '번개 공이 생겼어요', '금빛 원자 트로피가 생겼어요'][i]); };
/* 예전에 해 둔 일은 들어올 때 조용히 인정 */ Q.grant([SV.tut && 'juice', SV.ex.elec && 'bulb', SV.ex.mag && 'iron', SV.ex.light && 'white', SV.ex.flame && 'fire3', SV.ex.fall && 'vac', SV.ex.chain && 'chain']); G3.set(Q.has); autosave(save);
/* ---------- 화면 넘기기 ---------- */
let mode = 'menu'; const hud = on => { $('hud').classList.toggle('off', !on); $('menu').classList.toggle('off', on); }, stepsOf = x => L.stList(x, SV.lv).map(q => q.t);
L.setHooks({ show: () => { mode = 'lab'; MP.close(); hud(1); show.hide(); }, done: id => { const e = SV.ex[id] ||= { s: 0, n: 0 }; e.s = 1; e.n++; if (id == 'tut') SV.tut = 1; SV.cur = null; delete SV.pr[id]; save(); }, again: x => go(x), menu: x => map(null, x && x.id), next: x => { const n = after(x); n ? go(n) : map(null, x.id); },
  after: x => { const n = after(x); return [{ k: 'again', t: '한 번 더' }, { k: 'map', t: '지도' }, ...(n ? [{ k: 'next', t: '다음 실험', c: 'g' }] : [])]; },
  win: (id, v) => v != null ? Q.best(id, v) : Q.hit(id), guess: (k, ok) => { if (ok && !SV.gok[k]) { SV.gok[k] = 1; save(); } Q.best('guess', Object.keys(SV.gok).length); }, strip: e => Q.strip(e) });
/* 지도에서 바로 다음 칸의 실험 */ const after = x => { const o = ND.ORDER, i = o.indexOf(x.id); for (let k = i + 1; k < o.length; k++) { const q = exOf(o[k]); if (q) return q; } return null; };
/* 실험 열기: res 면 저장한 걸음과 그때 값(맞혀 보기 답·수준)으로 이어 한다. gf 는 미션이 데려온 자리 표시 */
const go = (x, from = 0, o = {}) => { shut(); shClose(); hush(); Q.shut(); const sv = o.res && SV.pr[x.id], kd = sv ? sv.d || {} : {}; if (sv) from = sv.ph || 0; A.lv = kd.lv ?? SV.lv; if (!sv) { SV.cur = { id: x.id, ph: from, d: {} }; SV.pr[x.id] = { ph: from, d: {} }; save(); } const s = ND.subOf(x.id); if (s) SV.sub = s.k; L.start(x, from, kd, o.gf); };
function home() { L.stop(); ME.stop(); MP.close(); mode = 'menu'; hud(0); show.show(); menu(); }
/* 과학 지도: 과목 자리(k) 또는 그 칸(id)으로 */
function map(k, id) { L.stop(); ME.stop(); shut(); mode = 'map'; $('hud').classList.add('off'); $('menu').classList.add('off'); show.hide(); MP.open(k, id); save(); }
/* ---------- 첫 화면 ---------- */
/* 첫 화면: 이어서 하기(처음이면 첫 판 배우기) + 과목 셋(지도가 그 과목 자리로 열린다) + 미션 띠. 설정·수준은 오른쪽 위 단추 안 */
const nextUp = () => { const c0 = SV.cur && exOf(SV.cur.id); if (c0 && c0.id != 'tut') return { x: c0, sub: `${c0.nm} · 하던 걸음부터` }; const m = Q.next(); return m ? { m, sub: `다음 미션: ${m.t}` } : { sub: '미션을 모두 깼어요! 지도에서 골라요' }; };
function menu() {
  const m = $('menu').querySelector('.m'), tph = SV.pr.tut ? SV.pr.tut.ph || 0 : 0, nx = nextUp(), S3 = ND.TREE.slice(0, 3);
  m.className = 'm s'; m.innerHTML = `<button data-m="${SV.tut ? 'cont' : 'learn'}" class="w g ${SV.tut ? '' : 'hot'}">${ICO[SV.tut ? 'cont' : 'learn']}<span>${SV.tut ? '이어서 하기' : '첫 판 배우기'}<small>${SV.tut ? nx.sub : tph ? '하던 곳부터 이어서 해요' : '붓고·돌리고·젓고·짜는 손길을 익혀요'}</small></span></button>` + S3.map(s => `<button data-m="${s.k}" style="--c:${s.c}">${s.t}<small>${s.s}</small></button>`).join('');
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { snd.on(); snd.pop(); const k = b.dataset.m; if (k == 'learn') go(TUT, 0, { res: 1 }); else if (k == 'cont') { const q = nextUp(); q.x ? go(q.x, 0, { res: 1 }) : q.m ? q.m.go(q.m) : map(); } else map(k); });
  Q.strip($('msn'));
}
$('home2').innerHTML = ICO.back; $('home2').onclick = () => { snd.pop(); try { if (parent && parent !== window && parent.cG) return parent.cG(); } catch { } location.href = '../../index.html'; };
$('set2').innerHTML = ICO.set; $('set2').onclick = () => { snd.on(); snd.pop(); setting(); };
$('home').innerHTML = ICO.back; $('home').onclick = () => { snd.on(); snd.pop(); if (Q.isOpen) return Q.shut(); out(); }; $('zi').innerHTML = ICO.zi; $('zo').innerHTML = ICO.zo; $('zi').onclick = () => { snd.pop(); if (innerWidth > 480) return L.zoom(.8); L.near1(); $('zi').innerHTML = L.near() ? ICO.zo : ICO.zi; }; /* 폰은 단추 하나로 가까이 ↔ 제자리 */ $('zo').onclick = () => { snd.pop(); L.zoom(1.25); }; $('set').innerHTML = ICO.set; $('set').onclick = () => { snd.pop(); setting(); };
/* 뒤로: 실험 → 지도의 그 칸 → 첫 화면 */
const out = () => { const x = A.ex; if (mode == 'lab' && x && x.id != 'tut') return map(null, x.id); home(); };
window.lpBack = () => { if (Q.isOpen) { Q.shut(); return true; } if (MP.noteOn()) { MP.shutNote(); return true; } if (isOpen()) { shut(); return true; } if (mode != 'menu') { out(); return true; } return false; };
MP.init({ SV, pv: 2, pics: ['cab', 'crash', 'decay', 'elec', 'em', 'emag', 'emw', 'fall', 'fiss', 'flame', 'float', 'gas', 'graph', 'heat', 'ice', 'induc', 'kin', 'lever', 'light', 'mag', 'move', 'newton', 'nuc', 'pend', 'photo', 'pvt', 'rela', 'semi', 'slit', 'spin', 'stat', 'steam', 'vec', 'wave', 'work'] /* 실제 장면 사진(pic/<칸>.webp)이 있는 칸 */, ex: exOf, has: id => !!exOf(id) || id == 'table' || id == 'memo', done: id => id == 'table' ? Object.keys(SV.el).length >= 20 : id == 'memo' ? ME.learned() >= 10 : false, steps: stepsOf, go: (id, res) => go(exOf(id), 0, { res }), back: home, direct: { table: () => table(), memo: () => ME.open() } });
ME.init({ SV, save, Q: (id, v) => Q.best(id, v), back: () => map(null, 'memo') });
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
  else if (mode == 'map') GD.hide(); else { L.tick(dt); L.camTick(dt); ui.lay(); }
  if (qo) { const p = Q.at(); p ? GD.draw({ x: p.x, y: p.y, arrow: 0, hand: 'tap', always: 1 }, CU.time.value) : GD.hide(); } G3.GR.visible = mode == 'menu'; G3.tick(dt, CU.time.value);
  if (mode != 'map') { fx(dt, H); ren.render(S, cam); } fr++; };
onRestore.push(drawPoster);
drawPoster(); menu(); show.show(); { const k = qs.get('i'); if (ND.TREE.some(q => q.k == k)) map(k); } /* 배움퀘스트 첫 화면이 과목(?i=phys·elec·chem)으로 바로 연다 */ requestAnimationFrame(loop);
addEventListener('visibilitychange', () => { if (document.hidden) { hush(); snd.quiet(); } });
addEventListener('contextmenu', e => e.preventDefault());
/* 시험용 */
window.__g = { ME,  V, toScreen, A, L, SV, EX, EXA, TUT, Q, G3, runM, see, go: (id, from = 0, o) => go(exOf(id), from, o), home, map, MP, ND, table, S, cam, GD, ui, show, save, get mode() { return mode; }, get fr() { return fr; }, calls: () => ren.info.render.calls, geos: () => ren.info.memory.geometries, texs: () => ren.info.memory.textures, objs: () => { let n = 0; S.traverse(() => n++); return n; } };
window.__ok = 1;
