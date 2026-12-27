// 햇살 농장: 판·카메라·손가락·농부·하루·화면을 묶는다
import { T, S, V, C, PI, clamp, mix, sm, R, ren, cam, sun, $, W, H, onsize, toScreen, day as sky, fitSun, snd, U, wrap, person, bg, sfx } from './base.js';
import * as WD from './world.js';
import { LAY, bedAt, hAt, gh } from './world.js';
import { BEDS, drawBed, drawPaddy, npcPaddy, drawTray, drawApples, tray as trayM, APPLES } from './plants.js';
import { herd, setHerd, tickBeasts, drawEggs, setFollow, hives } from './beasts.js';
import { DAY0, YEAR, MON, cal, doy, SEASON, F, G, CROP, CROPS, ANIMAL, RECIPE, SHOP, LV, PADDY, APPLE, WAGE } from './data.js';
import * as FM from './farm.js';
import { won, have, worth, checkBook, quote } from './econ.js';
import { ICO, jo, gimg, toast, talk, hush, modal, shut, isModal, hand, handTick, handAt, handOver, bubble, coins, V0, esc } from './ui.js';
import { autosave } from '../_common/quest.js?v=2';
import { X } from './ctx.js';
import { puff, dust, fx, tweens } from '../munmyeong/fx.js';
ren.shadowMap.enabled = true; ren.setPixelRatio(Math.min(devicePixelRatio, 2)); cam.fov = 40; cam.updateProjectionMatrix();
const KEY = 'nongjangLife', SAVE_V = 1, KEEP = /[?&]save/.test(location.search); // ?t=1&save: 시험에서도 저장해 새로고침 시험을 한다
/* ---------- 농부 ---------- */
const me = person({ skin: '#ffcfa5', hair: '#3b2417', wear: 'now', girl: 0, seed: 4, style: 'mop' }); me.G.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); me.x = 1.5; me.z = -9; me.ry = PI; me.G.position.set(me.x, 0, me.z);
const hat = new T.Mesh(new T.CylinderGeometry(.2, .32, .12, 20).translate(0, 0, 0), new T.MeshLambertMaterial({ color: '#f2d38a' })); hat.position.set(0, .30, 0); const hatTop = new T.Mesh(new T.CylinderGeometry(.13, .15, .12, 16), new T.MeshLambertMaterial({ color: '#e9c46a' })); hatTop.position.y = .07; hat.add(hatTop); me.hd.add(hat); me.hatAt(.31); hat.castShadow = true;
X.me = me; setFollow(me); X.toScreenV = toScreen;
/* ---------- 누를 수 있는 것들(보이지 않는 상자) ---------- */
const HIT = [], hitM = new T.MeshBasicMaterial({ visible: false });
const hit = (k, id, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), hitM); m.position.set(x, y + h / 2, z); m.userData = { k, id }; S.add(m); HIT.push(m); return m; };
for (let i = 0; i < 22; i++) { const [x, z] = bedAt(i); hit('bed', i, x, hAt(x, z), z, 1.5, .5, 2.7); }
{ const [x, z, w, l] = LAY.paddy[0]; hit('paddy', 0, x, 0, z, w + .6, .5, l + .6); } hit('tray', 0, -12, 0, -4.5, 1.5, .5, 1);
LAY.apples.forEach(([x, z], i) => hit('apple', i, x, 0, z, 2.6, 3.2, 2.6));
const B0 = { house: [LAY.house, 9.4, 5, 7], store: [LAY.store, 4.6, 4, 4.8], kit: [LAY.kit, 4.4, 3.5, 4.4], coop: [LAY.coop, 3, 2.6, 3], shed: [LAY.shed, 6.6, 3.6, 5], pig: [LAY.pig, 4.6, 1.6, 4], sheep: [LAY.sheepH, 3, 2.6, 3.4], mill: [LAY.mill, 4.4, 3.2, 3.8], bank: [LAY.bank, 5.4, 3.6, 4.4], market: [LAY.market, 13, 3, 11], pond: [LAY.pond, 8, .6, 6.5], meadow: [[(LAY.meadow[0] + LAY.meadow[2]) / 2, (LAY.meadow[1] + LAY.meadow[3]) / 2], 10, .3, 12], pasture: [[(LAY.pasture[0] + LAY.pasture[2]) / 2, (LAY.pasture[1] + LAY.pasture[3]) / 2], 13, .3, 13] };
for (const k in B0) { const [[x, z], w, h, d] = B0[k]; hit(k, 0, x, k == 'meadow' || k == 'pasture' ? 0 : hAt(x, z), z, w, h, d); }
LAY.hives.forEach(([x, z], i) => hit('hive', i, x, hAt(x, z), z, 1, 1.4, 1));
const OBST = [[LAY.house, 5], [LAY.store, 2.8], [LAY.kit, 2.6], [LAY.coop, 1.7], [LAY.shed, 3.6], [LAY.mill, 2.6], [LAY.bank, 3], [LAY.pond, 3.9], ...LAY.apples.map(p => [p, .5]), [LAY.sheepH, 1.8]];
/* ---------- 카메라: 한 손가락 = 옮기기, 두 손가락 = 확대·돌리기 ---------- */
export const CV = { x: 0, z: -3, d: 30, yaw: .25, pit: .82, tx: 0, tz: -3, td: 30, tyaw: .25, tpit: .82, lock: 0, follow: 0, ty: 0, y: 0 };
X.CV = CV; X.cam = cam;
const camTick = dt => { if (CV.follow && !CV.lock) { CV.tx += (me.x - CV.tx) * Math.min(1, dt * 2.5); CV.tz += (me.z - CV.tz) * Math.min(1, dt * 2.5); } if (!CV.lock) { CV.tx = clamp(CV.tx, -42, 46); CV.tz = clamp(CV.tz, -32, 38); CV.td = clamp(CV.td, 5, 70); CV.tpit = clamp(CV.tpit, .3, 1.38); }
  const k = 1 - Math.exp(-dt * 7); CV.x += (CV.tx - CV.x) * k; CV.z += (CV.tz - CV.z) * k; CV.y += (CV.ty - CV.y) * k; CV.d += (CV.td - CV.d) * k; CV.yaw += wrap(CV.tyaw - CV.yaw) * k; CV.pit += (CV.tpit - CV.pit) * k;
  const gy = Math.max(hAt(CV.x, CV.z), CV.y), dd = CV.d * (CV.lock ? 1 : Math.max(1, .95 / cam.aspect) ** .75); cam.position.set(CV.x + Math.sin(CV.yaw) * Math.cos(CV.pit) * dd, gy + Math.sin(CV.pit) * dd, CV.z + Math.cos(CV.yaw) * Math.cos(CV.pit) * dd); const ch = hAt(cam.position.x, cam.position.z) + .6; if (cam.position.y < ch) cam.position.y = ch; cam.lookAt(CV.x, gy, CV.z); };
export const look = (x, z, d, yaw, pit, y = 0) => { CV.tx = x; CV.tz = z; if (d != null) CV.td = d; if (yaw != null) CV.tyaw = yaw; if (pit != null) CV.tpit = pit; CV.ty = y; CV.follow = 0; }; X.look = look;
const P = new Map(); let pan = null, pinch = null, downAt = null, moved = 0;
const cvs = ren.domElement; cvs.style.touchAction = 'none';
const ground = WD.ground, ray = new T.Raycaster(), nd = new T.Vector2();
const rayAt = (x, y) => { nd.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(nd, cam); return ray; };
export const groundAt = (x, y) => { const h = rayAt(x, y).intersectObject(ground)[0]; return h ? h.point : null; }; X.groundAt = groundAt; X.rayAt = rayAt;
cvs.addEventListener('pointerdown', e => { cvs.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); snd.on && snd.on(); if (X.work && X.work.ptr('down', e)) return; if (P.size == 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button }; moved = 0; pan = { x: e.clientX, y: e.clientY }; } else if (P.size == 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, td: CV.td, ty: CV.tyaw }; pan = null; moved = 9; } });
cvs.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) { if (X.work) X.work.ptr('hover', e); return; } q.x = e.clientX; q.y = e.clientY; if (X.work && X.work.ptr('move', e)) return;
  if (P.size == 1 && pan && !CV.lock) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; pan.x = e.clientX; pan.y = e.clientY; if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) moved = 1; if (!moved) return; if (downAt.b == 2 || e.shiftKey) { CV.tyaw -= dx * .008; CV.tpit = clamp(CV.tpit + dy * .005, .3, 1.38); return; } const s = CV.d * 1.15 / H; CV.follow = 0; CV.tx += (-Math.cos(CV.yaw) * dx - Math.sin(CV.yaw) * dy * 1.25) * s; CV.tz += (Math.sin(CV.yaw) * dx - Math.cos(CV.yaw) * dy * 1.25) * s; }
  else if (P.size == 2 && pinch && !CV.lock) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), an = Math.atan2(b.y - a.y, b.x - a.x); CV.td = clamp(pinch.td * pinch.d / Math.max(20, d), 5, 70); CV.tyaw = pinch.ty - (an - pinch.a); } });
const up = e => { const had = P.has(e.pointerId); P.delete(e.pointerId); if (X.work && X.work.ptr('up', e)) { downAt = null; return; } if (!had) return; if (P.size < 2) pinch = null; if (P.size == 0) { if (downAt && !moved && performance.now() - downAt.t < 600) tapAt(e.clientX, e.clientY); downAt = null; pan = null; } };
cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up); cvs.addEventListener('contextmenu', e => e.preventDefault());
cvs.addEventListener('wheel', e => { e.preventDefault(); if (X.work && X.work.ptr('wheel', e)) return; if (CV.lock) return; CV.td = clamp(CV.td * (1 + Math.sign(e.deltaY) * .12), 5, 70); }, { passive: false });
/* ---------- 누르기: 가장 가까운 것을 고른다 ---------- */
const animalHit = (r0) => { let best = null; for (const a of herd) { if (!a.G.visible) continue; const c = a.G.position.clone(); c.y += a.k == 'cow' || a.k == 'pony' ? .8 : a.k == 'hen' || a.k == 'cat' ? .15 : .35; const rr = { cow: 1.1, pig: .6, sheep: .65, dog: .5, cat: .4, hen: .4 }[a.k]; const t = r0.ray.origin.clone().sub(c), b = t.dot(r0.ray.direction), cc = t.lengthSq() - rr * rr, disc = b * b - cc; if (disc >= 0) { const d = -b - Math.sqrt(disc); if (d > 0 && (!best || d < best.d)) best = { d, a }; } } return best; };
function tapAt(x, y) { if (X.busy) return; const r0 = rayAt(x, y), hs = r0.intersectObjects(HIT.filter(m => m.visible), false), a = animalHit(r0), n = X.npcHit && X.npcHit(r0); let t = hs[0] ? { k: hs[0].object.userData.k, id: hs[0].object.userData.id, d: hs[0].distance } : null;
  if (t && t.k == 'bed' && !(X.S.beds[t.id])) t = null; if (t && t.k == 'hive' && t.id >= X.S.hives.length) t = hs.find(h => h.object.userData.k != 'hive') ? { k: hs.find(h => h.object.userData.k != 'hive').object.userData.k, id: 0 } : null;
  const t0 = t; if (a && (!t || a.d < t.d + 1.5)) t = { k: 'beast', a: a.a, id: herd.indexOf(a.a) };
  // 손가락이 가리킨 곳을 눌렀는데 따라다니던 강아지·고양이가 앞에 있으면 가리킨 곳이 먼저다
  if (t0 && t.k == 'beast' && (t.a.k == 'dog' || t.a.k == 'cat')) { const h = handAt(), M = X.Story && X.Story.M, pet = M && M.steps && M.steps[M.i] && M.steps[M.i].pet; if (h && !pet && Math.hypot(h.x - x, h.y - y) < 70) t = t0; } if (n && (!t || n.d < t.d + 1)) t = { k: 'npc', n: n.n }; if (!t) { const g = groundAt(x, y); if (g) { go(g.x, g.z); sel(null); } return; } sfx.tick(); sel(t); X.emit('sel', t); }
/* ---------- 농부 걷기 ---------- */
const walk = { tx: 0, tz: 0, cb: null, t: 0, on: 0 };
export function go(x, z, cb, near = .15) { walk.tx = x; walk.tz = z; walk.cb = cb; walk.on = 1; walk.t = 0; walk.near = near; walk.max = Math.hypot(x - me.x, z - me.z) / 4.2 + 2.5; if (!CV.lock) CV.follow = Math.hypot(CV.tx - x, CV.tz - z) > CV.d * .35 ? 1 : 0; } X.go = go; X.walk = walk;
const walkTick = dt => { if (!walk.on) { me.sp = Math.max(0, me.sp - dt * 8); return; } walk.t += dt; let dx = walk.tx - me.x, dz = walk.tz - me.z; const d = Math.hypot(dx, dz);
  if (d < walk.near + .02 || walk.t > walk.max) { if (walk.t > walk.max && d > 1) { dust(me.G.position.clone(), '#fff', 6, .3); me.x = walk.tx; me.z = walk.tz; dust(V(me.x, hAt(me.x, me.z), me.z), '#fff', 6, .3); } walk.on = 0; CV.follow = 0; const f = walk.cb; walk.cb = null; f && f(); return; }
  let vx = dx / d, vz = dz / d; for (const [[ox, oz], r] of OBST) { const rx = me.x - ox, rz = me.z - oz, rd = Math.hypot(rx, rz), m = r + .8; if (rd < m && rd > .01 && Math.hypot(walk.tx - ox, walk.tz - oz) > r) { const k = (m - rd) / m * 2.2; vx += rx / rd * k; vz += rz / rd * k; const sd = Math.sign(rx * dz - rz * dx) || 1; vx += -rz / rd * sd * k * .9; vz += rx / rd * sd * k * .9; } }
  const vl = Math.hypot(vx, vz) || 1, sp = Math.min(4.2, 1 + d * 2.2); me.x += vx / vl * sp * dt; me.z += vz / vl * sp * dt; me.ry += wrap(Math.atan2(vx, vz) - me.ry) * Math.min(1, dt * 10); me.sp = sp; };
/* ---------- 상태 ---------- */
const store = { get() { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o == 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }, set(o) { if (X.test && !KEEP) return; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { } } };
// 놀이마다 하던 자리를 따로 둔다(처음 해 보기 중에 내 농장을 열어도 지워지지 않는다). 옛 저장(run 하나)은 옮겨 담는다
const fix = o => { if (o.v != SAVE_V) o = { v: SAVE_V }; if (o.run) { const m = o.run.mode || 'free'; (o.runs ||= {})[m] ??= o.run; o.last ??= m; delete o.run; } if (!o.runs || typeof o.runs != 'object' || Array.isArray(o.runs)) o.runs = {}; return o; };
let SV = fix(store.get()); V0.voice = SV.voice ?? 1; snd.mute = SV.mute ? 1 : 0; X.lv = clamp(SV.lv ?? 1, 0, 3) | 0;
const okFarm = s => { try { return s && Array.isArray(s.beds) && s.beds.length >= 18 && s.book && Number.isFinite(s.book.cash) && s.mk && s.mk.lettuce && Array.isArray(s.trees) && s.hens && Number.isFinite(s.d) && checkBook(s); } catch { return false; } };
export const save = () => { if (!X.S || X.title) return; SV.runs[X.mode] = { mode: X.mode, lv: X.lv, S: X.S, step: X.step | 0, hour: X.hour, me: [me.x, me.z], at: where0() }; SV.last = X.mode; SV.lv = X.lv; store.set(SV); }; X.save = save;
// 하던 자리: 열려 있던 손일·만들기·장터 창. 다시 들어오면 그 창을 다시 연다
const where0 = () => { const J = X.work && X.work.J; if (J && J.at) return { k: 'work', ...J.at, t: J.title, m: J.spots.map(s => s.done ? 1 : 0) }; const K = X.Kit && X.Kit.on && X.Kit.K; if (K) return { k: 'kit', kind: K.kind, opt: K.opt, t: K.d.title || '만들기' }; if (isModal() && $('modal').querySelector('#mkB')) return { k: 'mkt', tab: X.mktTab || 'sell', t: '장터' }; return null; };
function resumeAt(a) { if (!X.S || X.title || X.work || (X.Kit && X.Kit.on) || isModal() || !a) return; try { if (a.k == 'work') { X.Work.start(a.kind, a.id, a.opt || {}); if (X.work && a.m) X.Work.restore(a.m); } else if (a.k == 'kit') X.Kit.open(a.kind, a.opt || {}); else if (a.k == 'mkt') X.Mkt.market(a.tab); } catch (e) { console.warn('하던 자리를 못 열었어요', e); } }
const runOf = m => { const r = SV.runs[m]; return r && okFarm(r.S) ? r : null; }; X.runOf = runOf; X.allRuns = () => Object.values(SV.runs); X.obst = OBST; X.dropRun = m => { delete SV.runs[m]; if (SV.last == m) SV.last = null; store.set(SV); };
X.prog = SV.prog ||= {}; X.saveProg = () => { SV.prog = X.prog; store.set(SV); };
/* ---------- 하루 ---------- */
X.hour = 7; let dayAcc = 0;
const decOf = o => 23.44 * Math.sin(2 * PI * (o / YEAR * 365 - 81 + 59) / 365);
export function nextDay(n = 1, quiet) { const S0 = X.S; let E = []; for (let i = 0; i < n; i++) { E.push(...FM.day(S0)); if (!checkBook(S0)) console.error('장부가 맞지 않아요'); } X.hour = 6; afterDay(E, quiet); X.emit('day', E); return E; } X.nextDay = nextDay;
const NEWS = []; let lastO = -1;
function afterDay(E, quiet) { const S0 = X.S, c = cal(S0.d); redraw(1); if (c.o != lastO) { WD.season(c.o); lastO = c.o; }
  for (const e of E) { if (e.t == 'ready') NEWS.push([`${jo(CROP[S0.beds[e.i]?.c?.k]?.n || '작물', '을', '를')} 거둘 때예요`, 'basket', () => bedP(e.i)]);
    else if (e.t == 'head') NEWS.push(['벼 이삭이 나왔어요', 'paddy']); else if (e.t == 'calf') NEWS.push(['송아지가 태어났어요. 이웃 목장에 보냈어요', 'heart']); else if (e.t == 'typhoon') NEWS.push([`태풍이 지나갔어요${S0.ins ? '. 보험금이 들어와요' : ''}`, 'storm']); else if (e.t == 'hail') NEWS.push(['우박이 내렸어요', 'storm']);
    else if (e.t == 'lost' && e.ins) NEWS.push([`보험금 ${won(e.ins)}원을 받았어요`, 'coin']); else if (e.t == 'rot') NEWS.push([`창고의 ${jo(G[e.g].n, '이', '가')} 상했어요`, 'bag']); else if (e.t == 'req') NEWS.push([`${jo(e.r.who, '이', '가')} ${jo(G[e.r.g].n, '을', '를')} 부탁했어요`, 'people']); else if (e.t == 'drop') NEWS.push(['안 딴 사과가 떨어졌어요', 'apple']); else if (e.t == 'feedUp') NEWS.push(['올해는 사료값이 올랐어요', 'feed']); }
  for (const [k, dd] of S0.news) if (dd == S0.d) NEWS.push(['가뭄이 시작됐어요. 비가 잘 안 와요', 'sun']);
  const f = S0.fest.find(e => c.o == e.a); if (f) NEWS.push([`${jo(f.n, '이', '가')} 열려요`, 'stall']); if (FM.isMarket(S0) && !X.fast) NEWS.push(['오늘은 오일장이 서는 날이에요', 'stall']);
  if (!X.fast) flushNews(); if (!quiet) save(); hud(); }
const flushNews = () => { if (!NEWS.length) return; const L = NEWS.splice(0, 3); NEWS.length = 0; toast(L.map(n => n[0]).join('<br>'), 3.2); };
export function sleep() { if (X.busy || X.work) return; X.busy = 1; $('fade').classList.add('on'); sfx.done(); setTimeout(() => { nextDay(1); setTimeout(() => { $('fade').classList.remove('on'); X.busy = 0; }, 250); }, 380); } X.sleep = sleep;
// 빨리 감기를 오래 켜 두면(열흘 넘게) 하루를 더 빨리 넘겨 기다림을 줄인다
export const setFast = v => { X.fast = v; X.fastRun = 0; $('bfast').classList.toggle('on', !!v); $('bfast').innerHTML = (v ? ICO.pause : ICO.fast) + (v ? '멈춤' : '빨리'); if (!v) { flushNews(); save(); } X.emit('fast', v); }; X.setFast = setFast;
/* ---------- 그리기 ---------- */
let rdT = 0; export function redraw(force) { const S0 = X.S; if (!S0) return; for (let i = 0; i < 22; i++) { if (!S0.beds[i]) { if (BEDS[i]) BEDS[i].G.visible = false; continue; } drawBed(S0, i); } gh.visible = !!S0.mach.house; drawPaddy(S0.paddy[0], 0); npcPaddy(cal(S0.d).o); drawTray(S0); drawApples(S0); setHerd(S0); drawEggs(Math.floor(S0.hens.eggs)); } X.redraw = redraw;
/* ---------- 화면 위쪽·아래쪽 ---------- */
const wxI = k => ({ sun: ICO.sun, cloud: ICO.cloud, rain: ICO.rain, snow: ICO.snow, storm: ICO.storm })[k] || ICO.sun;
export const money = () => X.lv == 0 ? `${X.S.stars | 0}` : innerWidth < 430 && X.S.book.cash >= 1e6 ? `${won(Math.floor(X.S.book.cash / 1e4))}만원` : `${won(X.S.book.cash)}원`; // 좁은 폰에선 큰 돈을 '만' 단위로 줄여 날짜가 안 잘리게 X.money = money;
export function hud() { const S0 = X.S; if (!S0) return; const c = cal(S0.d); $('wx').innerHTML = wxI(S0.W.k); $('date').lastChild.innerHTML = `${c.m}월 ${c.d}일 ${FM.isMarket(S0) && innerWidth < 430 ? '' : SEASON[c.s]}${FM.isMarket(S0) ? ' <span class="tag y">장날</span>' : ''}`; $('mi').innerHTML = X.lv ? ICO.coin : ICO.star; $('money').lastChild.textContent = money(); X.emit('hud'); }
X.hud = hud;
const bars = () => { const L = [['b1', ICO.plant, '밭'], ['b2', ICO.bag, '창고'], ['b3', ICO.stall, '장터'], ['b4', X.lv ? ICO.bank : ICO.star, X.lv ? '은행' : '별'], ['b5', ICO.shop, '가게']]; for (const [id, ic, t] of L) $(id).innerHTML = ic + t; };
$('bx').innerHTML = ICO.back; $('tx').innerHTML = ICO.back; $('bset').innerHTML = ICO.set; $('bzi').innerHTML = ICO.zi; $('bzo').innerHTML = ICO.zo; $('brot').innerHTML = ICO.rot; $('bme').innerHTML = ICO.me; $('bsleep').innerHTML = ICO.moon + '자기'; setFast(0);
const leave = () => { hush(); try { if (parent && parent !== window && parent.cG) return parent.cG(); } catch { } location.href = '../../index.html'; };
$('tx').onclick = leave; $('bx').onclick = () => { if (X.work) return X.work.quit(); save(); title(); };
$('bzi').onclick = () => { CV.td = clamp(CV.td * .7, 5, 70); }; $('bzo').onclick = () => { CV.td = clamp(CV.td * 1.4, 5, 70); }; $('brot').onclick = () => { CV.tyaw += PI / 4; }; $('bme').onclick = () => { look(me.x, me.z, 14); };
$('bfast').onclick = () => { if (X.work) return; setFast(X.fast ? 0 : 1); }; $('bsleep').onclick = () => { setFast(0); sleep(); };
$('bset').onclick = () => setting(); $('tset').innerHTML = ICO.set; $('tset').onclick = () => { hand(null); setting(); };
function setting() { const L = LV.map((l, i) => `<button class="bt${i == X.lv ? ' g' : ''}" data-l="${i}">${l.n}</button>`).join(''); const m = modal(`<h2>${ICO.set}설정</h2><h3>수준</h3><div class="bs">${L}</div><p style="color:var(--sub)">수준을 바꾸면 지금 농장에 바로 적용돼요.</p><h3>소리</h3><div class="bs"><button class="bt" data-v>${V0.voice ? ICO.speak : ICO.mute}목소리 ${V0.voice ? '켜짐' : '꺼짐'}</button><button class="bt" data-s>${snd.mute ? ICO.mute : ICO.speak}소리 ${snd.mute ? '꺼짐' : '켜짐'}</button></div>${X.title ? '' : `<div class="bs"><button class="bt" data-t>${ICO.home}처음 화면</button></div>`}<div id="qs2" class="qs2"></div><div class="why">게임 속 값은 배우기 위한 '게임 속 값'이에요. 실제 시세와 달라요. 값이 오르고 내리는 까닭은 실제 시장과 같아요.</div>`);
  m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { X.lv = +b.dataset.l; SV.lv = X.lv; SV.lvA = 1; if (X.S) X.S.lv = X.lv; if (X.lv == 0 && X.S && X.S.book.cash < 1500000) { X.S.book.cash += 2000000; X.S.book.start += 2000000; } if (X.S) { bars(); hud(); save(); } else store.set(SV); setting(); });
  m.querySelector('[data-v]').onclick = () => { V0.voice = V0.voice ? 0 : 1; SV.voice = V0.voice; store.set(SV); hush(); setting(); }; m.querySelector('[data-s]').onclick = () => { snd.mute = snd.mute ? 0 : 1; SV.mute = snd.mute; store.set(SV); setting(); }; const t0 = m.querySelector('[data-t]'); if (t0) t0.onclick = () => { shut(); save(); title(); }; X.strip && X.strip(m.querySelector('#qs2')); }
/* ---------- 카드(고른 것의 설명과 할 일) ---------- */
const card = $('card'); export const cardOff = () => { card.classList.remove('on'); X.sel = null; }; X.cardOff = cardOff;
export function cardOn(h) { card.innerHTML = `<button class="x">${ICO.x}</button>` + h; card.classList.add('on'); card.scrollTop = 0; card.querySelector('.x').onclick = () => sel(null); return card; } X.cardOn = cardOn;
const bt = (id, ic, t, cls = '', sub = '') => `<button class="bt ${cls}" data-a="${id}">${ic || ''}${t}${sub ? ` <small>${sub}</small>` : ''}</button>`; X.bt = bt;
const meter = (v, c) => `<div class="meter"><i style="width:${clamp(v) * 100}%;${c ? 'background:' + c : ''}"></i></div>`; X.meter = meter;
const dots = v => '●'.repeat(Math.round(clamp(v) * 3)) + '○'.repeat(3 - Math.round(clamp(v) * 3));
export function sel(t) { X.sel = t; if (!t) { cardOff(); return; } const h = (X.cards[t.k] || X.cards.none)(t); if (h == null) { cardOff(); return; } const c = cardOn(h); c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const f = X.acts[b.dataset.a]; if (f) { sfx.pop(); f(t, b.dataset); } }); } X.sel = null; X.select = sel;
X.cards = {}; X.acts = {};
export const bedP = i => { const [x, z] = bedAt(i); return V(x, hAt(x, z) + .3, z); }; X.bedP = bedP;
/* ---------- 제목 화면 ---------- */
const MODES = [
  { id: 'tut', ic: ICO.plant, c: '#ffc93c', t: '처음 해 보기', s: '상추를 심고 길러서 팔아 봐요(5분)', why: '씨앗이 돈이 되기까지 한 바퀴를 직접 겪어 봐요.' },
  { id: 'free', ic: ICO.home, c: '#9fd47a', t: '내 농장', s: '사계절 내내 마음대로 농사짓기', why: '무엇을 언제 심고 어디에 팔지 스스로 정하면 경제가 보여요.' },
  { id: 'rice', ic: ICO.paddy, c: '#a8dcea', t: '벼농사 한 해', s: '볍씨 고르기부터 쌀 한 그릇까지', why: '우리가 먹는 쌀이 어떤 손길을 거치는지 알게 돼요.' },
  { id: 'eco', ic: ICO.stall, c: '#ffb7a6', t: '장터 경제 교실', s: '값은 왜 오르고 내릴까요', why: '수요와 공급, 이익과 이자를 장사하며 배워요.' },
  { id: 'pets', ic: ICO.paw, c: '#f6d6a8', t: '동물 친구들', s: '먹이 주고, 달걀 줍고, 젖 짜고, 꿀 떠요', why: '동물을 돌보면 먹을거리를 나눠 줘요. 생명을 아끼는 법을 배워요.' }];
X.MODES = MODES;
// 첫 화면은 고를 것 셋: 처음 해 보기(하던 게 있으면 이어서 하기) · 내 농장 · 더 해 보기. 처음 온 사람에겐 첫 단추를 손으로 가리킨다
const LVS = ['그림과 별로만 놀아요. 돈 계산은 없어요.', '돈을 벌고 저축해요. 값이 조금씩 바뀌어요.', '빌린 돈·보험·흥정이 나와요. 날씨가 심술을 부려요.', '장부와 그래프로 값을 예측해요. 기계 본전도 따져요.'];
const btnP = q => () => { const b = document.querySelector(q), r = b && b.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width * .8, y: r.top + r.height * .55 } : null; };
const mb = (m, t, s, big) => `<button class="cl${big ? ' big' : ''}" data-m="${m.id || m}"><i style="background:${m.c || '#fff'}">${m.ic || ICO.play}</i><span><b>${t || m.t}${m.id && X.prog[m.id] ? ' <span class="tag">다 했어요</span>' : ''}</b><small>${s || m.s}</small></span></button>`;
const where = r => `${MODES.find(m => m.id == r.mode)?.t || '내 농장'} · ${cal(r.S.d).m}월 ${cal(r.S.d).d}일${r.at ? ' · ' + r.at.t : ''}`;
export function title() { X.title = 1; setFast(0); hush(); hand(null); shut(); X.work && X.work.quit(1); X.Kit && X.Kit.on && X.Kit.close(); cardOff(); $('hud').classList.add('off'); $('title').classList.add('on'); $('mis').classList.remove('on'); SV = fix(store.get()); X.prog = SV.prog ||= {};
  const last = SV.last && runOf(SV.last), M0 = id => MODES.find(m => m.id == id);
  $('modes').innerHTML = (last ? mb({ id: 'cont', ic: ICO.play, c: '#fff' }, '이어서 하기', where(last), 1) : mb(M0('tut'), '', '', 1)) + '<div id="qstrip"></div>' + mb(M0('free'), '', runOf('free') ? `이어서 · ${cal(runOf('free').S.d).m}월 ${cal(runOf('free').S.d).d}일` : '') + mb({ id: 'more', ic: ICO.paw, c: '#a8dcea' }, '더 해 보기', '벼농사 한 해 · 장터 경제 교실 · 동물 친구들');
  X.strip && X.strip($('qstrip'));
  $('modes').querySelectorAll('button[data-m]').forEach(b => b.onclick = () => { sfx.pop(); const m = b.dataset.m; if (m == 'cont') return start(last.mode, last); if (m == 'more') return more(); pick(m); });
  if (!X.prog.tut || last) hand(btnP('#title.on #modes .big'));
  look(2, -2, 34, .3, .62); }
// 놀이를 고르면: 하던 게 있으면 그 자리부터, 없으면 (처음 한 번만 수준을 묻고) 새로
function pick(m) { hand(null); const r = runOf(m); if (r) return start(m, r); askLv(() => start(m)); }
function more() { hand(null); const L = ['rice', 'eco', 'pets'].map(id => { const m = MODES.find(q => q.id == id), r = runOf(id); return mb(m, '', r ? `이어서 · ${cal(r.S.d).m}월 ${cal(r.S.d).d}일` : ''); }).join('') + (runOf(SV.last) && SV.last != 'tut' ? mb(MODES[0], '', '') : '');
  const d = modal(`<h2>${ICO.paw}더 해 보기</h2><div id="more">${L}</div>`); d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sfx.pop(); shut(); pick(b.dataset.m); }); }
function askLv(go) { if (SV.lvA) return go(); const d = modal(`<h2>${ICO.set}누가 농사를 지을까요?</h2><p>나중에 오른쪽 위 설정에서 바꿀 수 있어요.</p><div class="lvq">${LV.map((l, i) => `<button class="bt${i == X.lv ? ' g' : ''}" data-l="${i}"><b>${l.n}</b><small>${LVS[i]}</small></button>`).join('')}</div>`, 0, () => hand(null));
  hand(btnP(`#modal.on [data-l="${X.lv}"]`)); d.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { X.lv = +b.dataset.l; SV.lv = X.lv; SV.lvA = 1; store.set(SV); sfx.tick(); hand(null); shut(); go(); }); }
X.title = 0; X.toTitle = title; X.askLv = askLv; X.herdOf = k => herd.find(a => a.k == k && a.G.visible);
/* ---------- 시작 ---------- */
export function start(mode, run, o = {}) { X.mode = mode; X.resumed = !!run; X.title = 0; $('title').classList.remove('on'); $('hud').classList.remove('off'); shut();
  if (run) { X.S = run.S; X.lv = clamp(run.lv ?? X.lv, 0, 3) | 0; X.S.lv = X.lv; X.step = run.step | 0; X.hour = clamp(run.hour ?? 7, 6, 19); if (run.me) { me.x = run.me[0]; me.z = run.me[1]; } }
  else { X.step = 0; X.hour = 9; X.S = (X.newRun[mode] || X.newRun.free)(); me.x = 1.5; me.z = -9; }
  X.S.stars ||= 0; bars(); lastO = -1; WD.season(cal(X.S.d).o, 1); redraw(1); hud(); look(me.x - .5, me.z + 2, 26, .25, .8); X.emit('start', mode); save(); if (run && run.at && !o.noAt) setTimeout(() => resumeAt(run.at), 500); }
X.start = start;
X.newRun = { free: () => FM.newFarm({ lv: X.lv, seed: (Math.random() * 1e9) | 0, cash: X.lv ? 500000 : 3000000 }) };
/* ---------- 매 장면 ---------- */
let last = performance.now(), fr = 0, fN = 0, fT = 0, lvlQ = 0, slow = 0; const ticks = []; X.onTick = f => ticks.push(f);
const tick = dt => { U.t.value += dt; const S0 = X.S;
  const qo = X.Q && X.Q.isOpen; if (S0 && !X.title) { if (qo) { } else if (X.fast) { const per = X.fastRun > 10 ? .3 : .7; dayAcc += dt; X.hour = 6 + (dayAcc / per) * 14; if (dayAcc >= per) { dayAcc = 0; X.fastRun = (X.fastRun || 0) + 1; nextDay(1, 1); if (cal(S0.d).d == 1) save(); } } else if (!X.work && !isModal() && !$('k2').classList.contains('on')) { X.hour += dt / 9; if (X.hour >= 19.6) { X.hour = 19.6; if (!X.busy && !X.noNight) sleep(); } } }
  else { X.hour = 10.5; }
  const o = S0 ? cal(S0.d).o : 120; sky.set(clamp(X.hour, 5.5, 20), decOf(o)); walkTick(dt); me.G.position.set(me.x, hAt(me.x, me.z), me.z); me.ry = me.ry; me.draw(dt);
  tickBeasts(dt, U.t.value, o, sky.night > .5); camTick(dt); const w = S0 ? WD.weatherFx(dt, X.title ? 'sun' : S0.W.k, cam.position.x, cam.position.z, 22) : null; if (w && fr % 30 == 0) bg(w.rain * .8, S0.W.k == 'storm' ? .8 : .2);
  WD.tick(dt, U.t.value); fx(dt, H); tweens(dt); for (const f of ticks) f(dt); X.work && X.work.tick(dt); handTick(dt, toScreen); if (S0 && (rdT += dt) > .6) { rdT = 0; redraw(); }
  fitSun(CV.x, CV.z, clamp(CV.d * .75, 12, 46)); fr++; ren.shadowMap.needsUpdate = fr % [1, 2, 3, 4][lvlQ] == 0 || fr < 4; ren.render(S, cam); };
ren.shadowMap.autoUpdate = false;
const quality = () => { lvlQ++; ren.setPixelRatio(lvlQ == 1 ? Math.min(devicePixelRatio, 1.4) : lvlQ == 2 ? 1 : .8); ren.setSize(W, H); };
const loop = t => { requestAnimationFrame(loop); const dt = Math.min(.1, (t - last) / 1000); last = t; if (dt <= 0) return; tick(dt); fN++; fT += dt; if (fT > 2) { const fps = fN / fT; fN = fT = 0; if (!document.hidden && fps < 34 && lvlQ < 3 && ++slow > 1) { slow = 0; quality(); } else if (fps > 45) slow = 0; } };
/* ---------- 나머지 모듈 ---------- */
const [{ initCards }, { Work }, { Kit }, { Mkt }, { Story }] = await Promise.all([import('./cards.js'), import('./work.js'), import('./kitchen.js'), import('./market.js'), import('./story.js')]);
X.Work = Work; X.Kit = Kit; X.Mkt = Mkt; X.Story = Story; initCards(); Story.init();
const { Q, gifts, old } = await import('./mission.js'); old(); gifts(); handOver(() => Q.isOpen ? Q.at() : undefined); autosave(save);
$('b1').onclick = () => X.acts.field(); $('b2').onclick = () => Mkt.store(); $('b3').onclick = () => Mkt.market(); $('b4').onclick = () => X.lv ? Mkt.bank() : Mkt.stars(); $('b5').onclick = () => Mkt.shop();
addEventListener('visibilitychange', () => { if (document.hidden) save(); }); addEventListener('pagehide', save);
window.__g = { toScreen, V, X, CV, me, look, go, sel, bedP, nextDay, start, title, redraw, season: o => WD.season(o, 1), get S() { return X.S; }, FM, herd, hives, APPLES, HIT, objs: () => { let n = 0; S.traverse(() => n++); return n; }, geo: () => ren.info.memory.geometries, tex: () => ren.info.memory.textures, calls: () => ren.info.render.calls };
WD.season(120, 1); title(); requestAnimationFrame(t => { last = t; loop(t); }); window.__ok = 1;
