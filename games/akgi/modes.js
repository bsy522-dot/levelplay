// 놀이 넷: 첫 소리 내기(배우기) · 노래 · 귀 놀이 · 악기 속 구경. 손이 할 다음 일은 늘 target() 이 정하고 화살표·손이 가리킨다
import { $, W, H, clamp, damp, mix } from './base.js';
import * as IN from './inst.js'; import * as A from './snd.js'; import * as TU from './tunes.js'; import * as UI from './ui.js'; import * as VN from './violin.js'; import * as SX from './sax.js'; import * as MIC from './mic.js';
import { D, M, save, hud, title, place, KO, VERB, port } from './core.js';
const { P } = IN; const now = () => performance.now() / 1000, svg = UI.svg;
export const hooks = { menu: () => { }, ev: () => { } };
/* 바이올린 '누르면 바로 소리'(칸만 눌러도 활이 알아서 켬): 설정에서 고르고, 안 골랐으면 '처음' 단계의 기본 */
/* 누르면 바로 소리: 처음 단계의 기본. 바이올린은 칸을 누르면 활이 알아서, 색소폰은 음 칸을 누르면 숨이 알아서(3D 색소폰 화면은 키+불기 그대로) */
export const touchOn = () => (P.inst == 'violin' || !D.set.s3d) && (D.set.play == null ? D.lv == 0 : D.set.play == 0);
const timers = []; const later = (f, ms) => timers.push(setTimeout(f, ms));
const setM = o => { for (const k of Object.keys(M)) delete M[k]; Object.assign(M, o); };
const NM = m => TU.nm(m, D.lv), fingTxt = m => { const q = P.on && P.es != null && VN.OPEN[P.es] + P.ek == m ? { s: P.es, k: P.ek } : TU.vPlace(m), sn = D.lv < 2 ? VN.KO[q.s] + ' ' : VN.NAME[q.s]; return q.k ? `${sn}줄 ${TU.V_FING[q.k]}번 손가락` : `${sn}줄 그냥`; };
/* 소리 하나 들려주기(손가락·키가 3D 로 함께 움직임) */
export const playNote = (m, dur = .8) => { if (P.inst == 'violin') { const q = TU.vPlace(m); IN.ghost({ s: q.s, k: q.k, dur }); } else IN.ghost({ keys: TU.sFing(m) || [], dur, blow: 1 }); };
function want(m) { if (m == null) { P.want = P.wantK = null; } else { P.want = { m }; P.wantK = P.inst == 'violin' ? TU.vPlace(m) : null; } }
/* 놀이 시작 공통: 악기를 들고(카메라가 연주 자리로), 화면 틀을 켠다 */
function begin(o = {}) { for (const t of timers.splice(0)) clearTimeout(t); MIC.stop(); IN.reset(); P.pz = 0; $('tools').classList.remove('fz'); P.cents = 0; P.view = 'play'; P.split = P.inst == 'violin' && o.split ? 1 : 0; P.bd = o.split ? 1 : 0; P.s3d = D.set.s3d ? 1 : 0; P.peek = null; P.winMan = -9; P.tp = 0; P.real = D.set.real ? 1 : 0; P.touch = touchOn() ? 1 : 0; P.cue = P.nextM = null; P.focus = ''; P.input = o.input ?? 1; P.lv = D.lv; P.alt = D.set.alt[P.inst]; P.vib = D.set.vib; P.s = 2; IN.camFor(); $('menu').classList.add('off'); UI.sheetOff(); want(null); A.on(); keysWant(); }
export function leave() { for (const t of timers.splice(0)) clearTimeout(t); MIC.stop(); IN.reset(); P.pz = 0; P.split = 0; P.bd = 0; $('tools').classList.remove('fz'); P.cents = 0; P.input = 0; want(null); const v = A.voice('violin'); v && v.body(1); const r = A.voice('alto'); r && r.odd(0); IN.XB.airTo(0, 0); UI.guide(); hud({}); IN.drawLanes(0); }
/* 색소폰 키 표시: 잡을 키(노란 테), 그다음 음에 더 잡을 키(점선 테). 음 칸을 눌러 운지를 보는 중이면 그 운지를 */
const keysWant = () => { if (P.inst != 'sax') return; const t = now(), pk = P.peek && t < P.peek.until ? TU.sFing(P.peek.m) || [] : null, tm = IN.tileNow(), cur = tm != null ? Object.fromEntries((TU.sFing(tm) || []).map(x => [x, 1])) : P.keys,
    f = pk || (P.want && (P.lv < 2 || M.hint > t) ? TU.sFing(P.want.m) || [] : []), nf = IN.sbOn() && M.m == 'play' && P.nextM != null && (P.lv < 2 || M.hint > t) ? TU.sFing(P.nextM) || [] : [];
  document.querySelectorAll('#keys button').forEach(b => { const k = b.dataset.k; b.classList.toggle('want', pk ? pk.includes(k) : f.includes(k) != !!cur[k] && (f.includes(k) || P.lv > 0)); b.classList.toggle('nx', !f.includes(k) && nf.includes(k)); }); };
/* 음 칸 창: 쓰는 음이 '낮은 음'·'높은 음' 한쪽에 다 들어가면 그 창, 아니면 다 들어가는 창 */
const pickWin = ms => { ms = (ms || []).filter(m => m != null); if (!ms.length) return null; for (const s of IN.SXB.WINS) if (ms.every(m => IN.SXB.inWin(m, s))) return s; return IN.SXB.fitWin(ms); };
const sxWin = ms => { if (P.inst == 'sax') IN.SXB.setWin(pickWin(ms)); };
/* 판정: 그 음이 '새로 시작해서' 충분히 이어졌나(같은 음이 연달아 나오면 활을 바꾸거나 혀로 끊어야 한다) */
const sat = (m, need = .3) => P.on && P.m == m && P.held >= need && P.onset != M.used && (P.lv < 2 || P.q == 0 || P.inst == 'sax');
/* ---------- 다음에 손이 갈 곳 ---------- */
/* 창이 떠 있으면 손 그림은 다음으로 가는 단추를 가리킨다(글을 못 읽어도 따라 누르면 이어진다) */
const btnT = (b, lab) => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab, k: 'btn' }; };
function modalT() { const q = document.querySelector('.qx-c.on .ok'); if (q) return btnT(q, '눌러 보기'); if (!$('modal').classList.contains('on')) return null; const b = $('modal').querySelector('.bs .bt.v'); return b ? btnT(b, '다음') : null; }
export function target() {
  if (document.querySelector('.qx-c.on') || $('modal').classList.contains('on')) return modalT();
  if (M.at) { const t = M.at(); if (t !== undefined) return t; }
  if (!P.input || M.m == 'free') return null; const w = P.want;
  if (P.inst == 'violin') { if (!IN.VL.on) return null;
    if (w) { const q = TU.vPlace(w.m), p = IN.laneP(q.s, q.k); return { x: p.x, y: p.y, lab: q.k ? `${TU.V_FING[q.k]}번 손가락 · ${NM(w.m)}` : null, k: 'vf' }; }   /* 열린 줄은 금빛 이름표에 이미 음 이름이 있어 손 이름표를 달지 않는다(옆 줄 이름표를 가리지 않게) */
    return bowSpot(); }
  /* 연주판 '누르면 바로 소리': 가리킬 음의 칸 */ if (IN.sbOn() && P.touch) { const t = w && IN.SXB.tileOf(w.m); return t ? { x: t.x + t.w / 2, y: t.y + t.h / 2, lab: P.lv == 0 ? `${NM(w.m)} 꾹` : null, k: 'key' } : null; }
  const bl = $('blow').getBoundingClientRect(), blow = { x: bl.left + bl.width / 2, y: bl.top + bl.height / 2, lab: '꾹 눌러 불기', k: 'blow' };
  if (w) { const f = TU.sFing(w.m) || [], ks = SX.KEYS.map(k => k.id); const diff = ks.find(id => f.includes(id) != !!P.keys[id]); if (diff) { const r = $('keys').querySelector(`[data-k="${diff}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab: f.includes(diff) ? (P.lv == 0 ? `${NM(w.m)} 누르기` : '누르기') : '떼기', k: 'key' }; } }
  return blow; }
function bowSpot() { const p = IN.bowSpot(), v = IN.VL.bd[1]; return { x: p.x, y: p.y, lab: v ? '활: 위아래로 긋기' : '활: 좌우로 긋기', k: 'bow', drag: Math.min(60, (v ? IN.VL.bz.h : IN.VL.bz.w) * .18), dx: IN.VL.bd[0], dy: IN.VL.bd[1] }; }
export function guideTick() { const mt = modalT(); if (mt) { if (D.lv < 2 && !$('sheet').classList.contains('on')) UI.guide(mt.k, mt.x, mt.y, mt.lab); else UI.guide(); return; } if (M.m == 'menu') { const b = $('mbig'); if (D.first && b && !UI.isOpen() && !$('menu').classList.contains('off')) { const r = b.getBoundingClientRect(); UI.guide('menu', r.right - 40, r.top + r.height / 2, '여기부터', { loud: 1, hy: -Math.min(36, r.height * .5) }); } else UI.guide(); return; } if (P.inst == 'violin' && !IN.settled()) { UI.guide(); return; } const t = target(), show = t && (M.hint > now() || (D.lv < 2 && M.m != 'menu' && !(M.m == 'play' && M.mode == 'beat' && (UI.NOV.beat || 0) >= 3)) || (M.idle > 6)); if (!show || !t || UI.isOpen()) { UI.guide(); return; } UI.guide(t.k, t.x, t.y, t.lab, { drag: t.drag, dx: t.dx, dy: t.dy, loud: M.hint > now() }); }
const flyNote = (k = 1) => { const p = IN.soundPt(); UI.fly(p.x, p.y, k > 1 ? 2 : 1); };
/* ---------- 첫 소리 내기 ---------- */
/* 배우기 글에 쓰는 말: 판을 돌린 가로 화면이면 활은 위아래로 */
const DIRW = () => IN.VL.bd && IN.VL.bd[1] ? '위아래로' : '좌우로', HOW0 = n => P.touch ? `빈 줄 단추 "${n}"을 누르고 있어요.` : `빈 줄 단추 "${n}"을 누른 채 몸통을 ${DIRW()} 문질러요.`,
  HOWF = () => P.touch ? '노란 칸을 누르고 있으면 소리가 나요.' : `노란 칸을 누른 채 몸통을 ${DIRW()} 문질러요. 앞 손가락은 그대로 두고 다음 손가락을 더 짚어도 돼요.`;
/* 바이올린 첫 자리: 빈 줄 넷, 손가락 셋(1번 = 온음 위, 2번 = 1번에서 한 칸 건너, 3번 = 2번 바로 옆 반음) */
const VO = [['솔', 55, '가장 굵고 낮은 줄'], ['레', 62, '두 번째로 굵은 줄'], ['라', 69, '오케스트라가 소리를 맞출 때 쓰는 줄'], ['미', 76, '가장 가늘고 높은 줄']],
  FG = [['1번', '집게손가락', 2, 0, '1번 자리는 빈 줄보다 온음 높아요.'], ['2번', '가운뎃손가락', 4, 2, '1번에서 한 칸 건너뛴 자리예요(온음).'], ['3번', '약손가락', 5, 4, '2번 바로 옆 칸(반음)이라 두 손가락을 붙여 짚어요.']];
/* 배우기 걸음의 값이 함수면 지금 상태(누르면 소리·가로 화면)에 맞춰 꺼낸다 */
const RS = o => { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = typeof v == 'function' && k != 'chk' && !v.length ? v() : v; return r; };
/* 색소폰 배우기 말: 누르면 바로 소리면 칸, 키+불기면 키 */
const HS = m => P.touch ? `"${NM(m)}" 칸을 꾹 — 그 음의 키가 같이 눌리는 걸 보세요.` : '노란 테 키를 누르고 "불기"를 꾹.';
const LEARN = {
  violin: [
    { t: '첫 소리', fo: 'b', p: () => P.touch ? '빈 줄 단추 "라"를 꾹 누르고 있어 보세요. 누르는 동안 활이 알아서 켜요.' : `몸통에 손가락을 대고 ${DIRW()} 길게 문질러 보세요. 빠르게 문지를수록 소리가 커요. 짚은 칸이 없으면 라 줄을 켜요.`, want: () => P.touch ? 69 : null, chk: (st, dt) => (st.a = (st.a || 0) + (P.on ? dt : 0)) >= 1.2 },
    { t: '활 방향 바꾸기', fo: 'b', p: () => P.touch ? '빈 줄 단추를 세 번 눌렀다 떼 보세요. 누를 때마다 소리가 새로 시작해요.' : `${IN.VL.bd[1] ? '위로' : '오른쪽으로'} 그으면 내림활, 반대로 그으면 올림활이에요. 방향을 바꿀 때마다 소리가 새로 시작해요. 세 번!`, chk: st => { if (st.o == null) st.o = P.onset; return P.onset - st.o >= 3; } },
    ...VO.map(([n, m, d]) => ({ t: `${n} 빈 줄`, p: () => `${d}이에요. 손가락으로 누르지 않고 켜는 줄을 '빈 줄'이라고 해요. ${HOW0(n)}`, want: m })),
    { t: '빈 줄 넷', p: '솔 → 레 → 라 → 미. 굵은 줄에서 가는 줄로 갈수록 소리가 높아져요.', seq: [55, 62, 69, 76] },
    ...FG.flatMap(([f, who, k, k0, how], fi) => [...VO.map(([n, m]) => ({ t: `${n} 줄 ${f} 손가락`, p: () => `${n} 줄: ${k0 ? `${TU.V_FING[k0]}번 ${NM(m + k0)}` : `빈 줄 ${NM(m)}`} → ${f} 손가락(${who}) ${NM(m + k)}. ${how} ${HOWF()}`, seq: [m + k0, m + k] })),
      { t: `${f} 손가락 네 줄`, p: () => `${f} 손가락으로 네 줄을 차례로: ${VO.map(([, m]) => NM(m + k)).join(' · ')}. 줄을 바꿔도 손가락 자리는 같은 줄(칸 높이)이에요.`, seq: VO.map(([, m]) => m + k) }]),
    { t: 'G장조 음계 올라가기', p: '솔 줄 0·1·2·3번, 레 줄 0·1·2·3번 — 솔부터 높은 솔까지 여덟 음.', seq: [55, 57, 59, 60, 62, 64, 66, 67] },
    { t: 'G장조 음계 내려가기', p: '높은 솔에서 낮은 솔까지 거꾸로. 손가락을 하나씩 떼며 내려와요.', seq: [67, 66, 64, 62, 60, 59, 57, 55] },
    { t: 'D장조 음계 올라가기', p: '레 줄 0·1·2·3번, 라 줄 0·1·2·3번 — 레부터 높은 레까지.', seq: [62, 64, 66, 67, 69, 71, 73, 74] },
    { t: 'D장조 음계 내려가기', p: '높은 레에서 낮은 레까지 거꾸로.', seq: [74, 73, 71, 69, 67, 66, 64, 62] },
    { t: '낮은 2번 손가락', p: () => `라 줄: 1번 ${NM(71)} → 낮은 2번 ${NM(72)} → 높은 2번 ${NM(73)}. 낮은 2번은 1번 바로 옆(반음)에 붙여 짚어요. '핫 크로스 번'과 '미뉴에트'에 나와요. ${HOWF()}`, seq: [69, 71, 72, 71, 73] },
    ...[['star', '작은 별', 7], ['nabi', '나비야', 7], ['joy', '환희의 송가', 8], ['arirang', '아리랑', 8]].map(([id, t, n]) => ({ t: `노래 조각: ${t}`, p: `배운 자리만으로 '${t}' 첫 부분을 켜요.`, seq: () => TU.tune(id, 'violin').ns.slice(0, n).map(x => x.m) }))],
  sax: [
    { t: '첫 숨', p: () => P.touch ? '"시" 칸을 꾹 누르고 있어 보세요. 누르는 동안 숨이 들어가 리드가 떨리며 소리가 나요.' : '왼손 1번 키(시)를 누르고 "불기"를 꾹 누르고 있어 보세요. 리드가 떨려 소리가 나요.', want: 71, chk: (st, dt) => (st.a = (st.a || 0) + (P.on && P.m == 71 ? dt : 0)) >= 1.1 },
    { t: '혀로 끊기', p: () => P.touch ? '"시" 칸을 짧게 세 번 — "투, 투, 투" 하고 혀로 끊어 부는 거예요.' : '불기를 짧게 세 번 — "투, 투, 투" 하고 혀로 끊어 부는 거예요.', want: 71, chk: st => { if (st.o == null) st.o = P.onset; return P.onset - st.o >= 3; } },
    { t: '라(A)', p: () => `1번에 2번 키를 더 막으면 공기 기둥이 길어져 음이 낮아져요. ${HS(69)}`, want: 69 },
    { t: '솔(G)', p: () => `3번 키까지 막아요. 막은 구멍이 많을수록 낮은 소리. ${HS(67)}`, want: 67 },
    { t: '시 · 라 · 솔', p: '왼손 손가락을 하나씩 더하며 내려가요.', seq: [71, 69, 67] },
    { t: '숨 세기', p: () => P.touch ? '숨을 세게 불면 밝고 큰 소리, 너무 약하면 바람 소리만 나요. 아래 단추로 들어 보세요.' : '불기를 누른 채 위로 밀면 세게, 아래로 내리면 살살. 너무 약하면 바람 소리만 나요.', p0: '숨을 세게 불면 밝고 큰 소리, 너무 약하면 바람 소리만 나요. 아래 단추로 들어 보세요.',
      btn: [['세게 불기', () => IN.ghost({ keys: P.keys && Object.keys(P.keys).some(k => P.keys[k]) ? Object.keys(P.keys).filter(k => P.keys[k]) : ['b1', 'a2', 'g3'], b: .97, dur: .9, blow: 1 }), 'hi'], ['살살 불기', () => IN.ghost({ keys: ['b1', 'a2', 'g3'], b: .12, dur: .9, blow: 1 }), 'lo']],
      chk: (st, dt) => { if (P.on && P.eb > .85) st.hi = (st.hi || 0) + dt; if (P.blowNow && P.eb < .2) st.lo = (st.lo || 0) + dt; return st.hi > .25 && st.lo > .25; } },
    { t: '높은 도(C)', p: () => `1번을 떼고 2번 키 하나만 — 관 위쪽이 열려 높은 도가 나요. ${HS(72)}`, want: 72 },
    { t: '도#(C#)', p: () => P.touch ? '키를 하나도 막지 않으면 가장 짧은 관 — 도#. "도#" 칸을 눌러요.' : '키를 하나도 막지 않으면 가장 짧은 관 — 도#. 키를 다 떼고 불기만 꾹.', want: 73 },
    { t: '왼손 노래', p: '솔 · 라 · 시 · 높은 도 · 시 · 라 · 솔 — 왼손만으로.', seq: [67, 69, 71, 72, 71, 69, 67] },
    { t: '오른손 1 — 파(F)', p: () => `왼손 셋을 막은 채 오른손 1번 키를 더해요. ${HS(65)}`, want: 65 },
    { t: '미(E)', p: () => `오른손 2번 키까지. ${HS(64)}`, want: 64 },
    { t: '레(D)', p: () => `오른손 3번 키까지 — 여섯 구멍을 다 막아요. ${HS(62)}`, want: 62 },
    { t: '낮은 도(C)', p: () => `여섯을 막고 오른손 새끼손가락으로 C 키까지 — 가장 긴 관, 가장 낮은 소리. ${HS(60)}`, want: 60 },
    { t: '오른손 내려가기', p: '파 · 미 · 레 · 도 — 오른손 손가락을 하나씩 더해요.', seq: [65, 64, 62, 60] },
    { t: 'C장조 음계 올라가기', p: '낮은 도에서 높은 도까지 여덟 음. 아래 손가락부터 하나씩 떼요.', seq: [60, 62, 64, 65, 67, 69, 71, 72] },
    { t: 'C장조 음계 내려가기', p: '높은 도에서 낮은 도까지 거꾸로. 손가락을 하나씩 더해요.', seq: [72, 71, 69, 67, 65, 64, 62, 60] },
    { t: '옥타브 키', p: () => P.touch ? '"높은 솔" 칸을 눌러요. 솔과 같은 손가락에 왼손 엄지의 옥타브 키(8)가 더해져요.' : '솔 운지에 왼손 엄지의 옥타브 키(8)를 더 누르면 같은 손가락으로 한 옥타브 높은 솔!', want: 79 },
    { t: '높은 레', p: () => `레 운지(여섯 구멍)에 옥타브 키를 더해요. ${HS(74)}`, want: 74 },
    { t: '높은 미', p: () => `미 운지에 옥타브 키. ${HS(76)}`, want: 76 },
    { t: '옥타브 넘나들기', p: '솔 → 높은 솔, 라 → 높은 라. 엄지 하나로 한 옥타브를 오르내려요.', seq: [67, 79, 69, 81] },
    { t: '파#(F#)', p: () => `파 대신 오른손 2번 키를 막아요(갈래 운지). ${HS(66)}`, want: 66 },
    { t: '시♭(B♭)', p: () => `왼손 1·2에 오른손 옆 B♭ 키를 더해요. ${HS(70)}`, want: 70 },
    { t: '솔#(G#)', p: () => `솔 운지에 왼손 새끼손가락 G♯ 키. ${HS(68)}`, want: 68 },
    { t: '미♭(E♭)', p: () => `레 운지에 오른손 새끼손가락 E♭ 키. ${HS(63)}`, want: 63 },
    { t: 'G장조 음계', p: '솔에서 높은 솔까지 — 파 대신 파#.', seq: [67, 69, 71, 72, 74, 76, 78, 79] },
    { t: 'F장조 음계', p: '파에서 높은 파까지 — 시 대신 시♭.', seq: [65, 67, 69, 70, 72, 74, 76, 77] },
    ...[['star', '작은 별', 7], ['nabi', '나비야', 7], ['joy', '환희의 송가', 8], ['arirang', '아리랑', 8]].map(([id, t, n]) => ({ t: `노래 조각: ${t}`, p: `배운 운지만으로 '${t}' 첫 부분을 불어요.`, seq: () => TU.tune(id, 'sax').ns.slice(0, n).map(x => x.m) }))]
};
export const nLearn = inst => LEARN[inst].length, steps = inst => LEARN[inst].map(s => s.t);
export function learn(i = 0) { D.first = 0; begin({ split: 1 }); const L = LEARN[P.inst]; i = clamp(i, 0, L.length - 1); setM({ m: 'learn', i, st: {}, k: 0, t0: now(), used: -1 }); hud({ on: 1, card: 1, meter: P.inst == 'violin' && D.lv > 0, keys: P.inst == 'sax', blow: P.inst == 'sax' }); lcard(); }
function lcard() { const L = LEARN[P.inst], s = RS(L[M.i]), c = $('card'); P.focus = s.fo || ''; const seq = s.seq || (s.want ? [s.want] : null); M.seq = seq; if (seq) sxWin(seq); M.k = 0; M.st = {}; M.used = P.onset; want(seq ? seq[0] : null); if (P.inst == 'violin' && !seq) P.s = 2;
  title(`${KO[P.inst]} 첫 소리 내기`, `${M.i + 1} / ${L.length}  ${s.t}`, M.i / L.length); D.at = { m: 'learn', inst: P.inst, i: M.i }; D.learn[P.inst] = Math.max(D.learn[P.inst] || 0, M.i); save();
  const btns = (s.btn || []).map((b, j) => `<button class="bt sm" data-j="${j}">${b[0]}</button>`).join('');
  c.innerHTML = `<h3>${s.t}</h3><p>${D.lv == 0 && s.p0 ? s.p0 : s.p}</p>${seq && seq.length > 1 ? `<p class="ad">${seq.map((m, j) => `<b style="color:${j < M.k ? '#4d7a52' : j == M.k ? '#8c3a1d' : '#7a6450'}">${NM(m)}</b>`).join(' · ')}</p>` : ''}<div class="row">${btns}<span class="dots">${L.length > 10 ? `<b>${M.i + 1}</b> / ${L.length}` : L.map((_, j) => `<i class="${j <= M.i ? 'y' : ''}"></i>`).join('')}</span></div>`;
  c.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { A.on(); s.btn[+b.dataset.j][1](); }); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); place(); M.stepP = D.lv == 0 && s.p0 ? s.p0 : s.p;
  /* 가로 폰은 설명 칸을 둘 자리가 없어 잠깐 띄우고, 물음표 단추로 다시 본다 */ if (document.documentElement.classList.contains('bdn')) UI.toast(M.stepP, 4200);
  M.at = () => { if (!s.btn) return undefined; const need = s.btn.find(b => !(M.st[b[2]] > .25)); if (!need || (D.lv > 0 && now() - M.t0 < 8 && !(M.hint > now()))) return undefined; const r = c.querySelector(`[data-j="${s.btn.indexOf(need)}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab: '눌러서 들어 보기', k: 'btn' }; }; M.t0 = now(); }
function learnTick(dt) { const L = LEARN[P.inst], s = L[M.i]; if (M.wait) return; let done = false;
  if (M.seq) { const m = M.seq[M.k]; if (sat(m, .35)) { M.used = P.onset; M.k++; UI.nov('vf'); A.fx.pop(); if (M.k >= M.seq.length) done = !s.chk; else { want(M.seq[M.k]); lcard2(); } } P.nextM = M.seq[M.k + 1] ?? null; }
  if (s.chk && s.chk(M.st, dt)) done = true;
  if (done) { M.wait = 1; A.fx.ok(); const r = $('card').getBoundingClientRect(); UI.pop('좋아요!', W / 2, r.top - 24, 'g2'); flyNote(2); want(null); hooks.ev('sound2'); later(() => { M.wait = 0; if (M.i + 1 < L.length) { M.i++; lcard(); } else learnEnd(); }, 1000); } }
const lcard2 = () => { const ad = $('card').querySelector('.ad'); if (ad) ad.innerHTML = M.seq.map((m, j) => `<b style="color:${j < M.k ? '#4d7a52' : j == M.k ? '#8c3a1d' : '#7a6450'}">${NM(m)}</b>`).join(' · '); };
function learnEnd() { const inst = P.inst; P.nextM = null; D.learn[inst] = LEARN[inst].length; D.at = null; save(); hooks.ev('lesson', inst); want(null);
  const d = UI.modal(`<h2>${KO[inst]} 첫 소리 내기 끝!</h2><p>${inst == 'violin' ? '빈 줄 넷, 손가락 셋, 음계 둘, 노래 조각 넷까지 — 첫 자리를 다 배웠어요.' : '숨과 혀, 왼손·오른손 운지, 옥타브 키, 반음 넷, 음계 넷, 노래 조각 넷까지 — 색소폰의 첫 음역을 다 배웠어요.'}</p><div class="bs"><button class="bt v" id="lgo">${svg('song', 20)}첫 노래 ${VERB[inst]}</button><button class="bt" id="lmenu">처음 화면</button></div>`, { shut: () => hooks.menu() });
  d.querySelector('#lgo').onclick = () => { UI.shut(); song('three', 'wait'); }; d.querySelector('#lmenu').onclick = () => UI.shut(); }
/* ---------- 노래 ---------- */
export function song(id, mode = 'wait', from = 0) { const tn = TU.tune(id, P.inst); if (!tn) return; begin({ input: mode == 'listen' ? 0 : 1, split: 1 }); const rate = mode == 'wait' ? 1 : D.set.srate || 1, spb = 60 / (tn.bpm * rate), ns = tn.ns.map(n => ({ ...n, res: 0, hit: 0, err: null })), bar = tn.ts[0] * (tn.ts[1] == 8 ? .5 : 1);
  from = clamp(from | 0, 0, ns.length - 1); let st = 0; if (mode == 'beat' && from > 0) { const b0 = Math.floor(ns[from].t / bar) * bar; from = ns.findIndex(n => n.t >= b0 - 1e-6); st = ns[from].t; } else if (from > 0) st = ns[from].t; for (let i = 0; i < from; i++) ns[i].res = 2;
  setM({ m: 'play', id, mode, tn, ns, i: from, from, vt: st, spb, bar, combo: 0, best: 0, wrong: 0, gh0: P.gh, helped: 0, used: P.onset, start: now(), t0: now() + (mode == 'wait' ? 0 : bar * spb + .3), st, ticks: 0, lastWrong: -1, rate, loop: null, ch: TU.chords(tn), accP: null });
  sxWin(ns.map(n => n.m)); hud({ on: 1, staff: 1, meter: P.inst == 'violin' && D.lv > 0 && mode != 'listen', keys: P.inst == 'sax', blow: P.inst == 'sax', tools: mode == 'listen' || IN.boardOn() || IN.sbOn() }); songTools(); place();
  title(tn.t, mode == 'wait' ? '기다려 주기' : mode == 'beat' ? '박자대로' : '들어 보기', from / ns.length); want(ns[from].m); P.tapDur = mode == 'wait' ? Math.min(.65, ns[from].d * spb * .95) : ns[from].d * spb * .9;
  if (mode != 'listen') { D.at = { m: 'play', inst: P.inst, id, mode, i: from }; save(); }
  if (mode != 'wait') { const nb = tn.ts[0] * (tn.ts[1] == 8 ? .5 : 1); for (let b = 0; b < nb; b++) later(() => { A.fx.tick(b == 0); const c = $('cnt'); c.textContent = nb - b; c.className = ''; void c.offsetWidth; c.className = 'on'; }, 300 + b * spb * 1000); }
  if (mode == 'listen') ns.forEach((n, i) => { if (i >= from) later(() => { playNote(n.m, n.d * spb * .93); }, (M.t0 - now() + (n.t - st) * spb) * 1000); }); }
/* 노래 도구(연주판일 때 위 오른쪽): 느리게(박자대로) · 두 마디 반복 · 반주. 들어 보기는 '그만 듣기' */
function songTools() { const T = $('tools'), bd = IN.boardOn() || IN.sbOn(), lis = M.mode == 'listen'; T.classList.remove('fz'); if (!bd && !lis) return;
  T.innerHTML = (lis ? `<button class="bt" id="lstop">${svg('back', 18)}그만 듣기</button>` : '') + (!bd ? '' : (M.mode == 'beat' ? `<button class="bt sm rt" data-f="rate" aria-label="빠르기"><b>${Math.round(M.rate * 100)}%</b></button>` : '')
    + (lis ? '' : `<button class="bt sm ${M.loop ? 'on' : ''}" data-f="loop" aria-label="두 마디 반복">${svg('loop', 18)}두 마디</button>`) + `<button class="bt sm ${D.set.acc === 0 ? '' : 'on'}" data-f="acc" aria-label="반주">${svg('acc', 18)}반주</button>`);
  const ls = $('lstop'); if (ls) ls.onclick = () => hooks.back();
  T.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { A.on(); const k = b.dataset.f;
    if (k == 'rate') { const c = (now() - M.t0) / M.spb + M.st, r = { 1: .75, .75: .5, .5: 1 }[M.rate] || 1; M.rate = D.set.srate = r; M.spb = 60 / (M.tn.bpm * r); if (now() > M.t0) M.t0 = now() - (c - M.st) * M.spb; save(); }
    else if (k == 'loop') { if (M.loop) M.loop = null; else { const n = M.ns[Math.min(M.i, M.ns.length - 1)], C = M.ch, a = Math.max(0, Math.floor((n.t + C.off) / M.bar + 1e-6) * M.bar - C.off); M.loop = { a, b: a + 2 * M.bar }; } title(M.tn.t, M.loop ? '두 마디 반복' : M.mode == 'wait' ? '기다려 주기' : '박자대로', M.i / M.ns.length); }
    else if (k == 'acc') { D.set.acc = D.set.acc === 0 ? 1 : 0; save(); }
    songTools(); place(); }); }
/* 반주 한 번: 마디 첫 박이면 낮은 으뜸음까지 */
function accAt(beat, down) { if (D.set.acc === 0) return; const C = M.ch, b = Math.floor((beat + C.off) / C.bar + 1e-6), c = C.out[clamp(b, 0, C.out.length - 1)]; A.accomp(TU.chordNotes(c, down).map(m => IN.sndOf(m)), down ? .05 : .034); }
/* 두 마디 반복: 고른 두 마디의 처음으로(박자대로는 한 박 앞에서 다시 셈) */
function loopBack() { const ns = M.ns, a = M.loop.a, i0 = Math.max(0, ns.findIndex(n => n.t >= a - 1e-6)); for (let j = i0; j < ns.length && ns[j].t < M.loop.b - 1e-6; j++) Object.assign(ns[j], { res: 0, hit: 0, err: null, on: null });
  M.i = i0; M.used = P.onset; if (M.mode != 'wait') { M.st = a - 1; M.t0 = now(); M.accP = a; A.fx.tick(true); } want(ns[i0].m); title(M.tn.t, '두 마디 반복', i0 / ns.length); }
function playTick(dt) { const ns = M.ns; if (M.loop && M.mode != 'listen' && (M.mode == 'wait' ? M.i >= ns.length || ns[M.i].t >= M.loop.b - 1e-6 : now() > M.t0 && (now() - M.t0) / M.spb + M.st >= M.loop.b)) loopBack(); const n = ns[M.i]; if (!n) return; const spb = M.spb;
  /* 판 위 안내: 다음 음 자리(점선)와, 박자대로면 곧 칠 음에 다가오는 고리(한 박 반 앞부터 줄어 시작 순간 칸에 닿음) */ P.nextM = ns[M.i + 1] ? ns[M.i + 1].m : null; P.cue = null;
  if (M.mode != 'wait') { const c0 = (now() - M.t0) / spb + M.st, up = c0 < n.t ? n : ns[M.i + 1]; if (up && M.mode == 'beat') P.cue = { m: up.m, lead: up.t - c0 };
    /* 반주: 박마다(8분의 6·9는 점4분마다) 화음 */ const C = M.ch; if (M.accP == null) M.accP = Math.ceil((M.st + C.off) / C.step - 1e-6) * C.step - C.off; while (c0 >= M.accP && now() > M.t0 - .05) { const pos = (M.accP + C.off) / C.bar, down = Math.abs(pos - Math.round(pos)) < 1e-6; if (M.accP >= -1e-6) accAt(M.accP, down); M.accP += C.step; } }
  if (M.mode == 'wait') { M.vt = damp(M.vt, n.t, 9, dt); want(n.m); P.tapDur = Math.min(.65, n.d * spb * .95);
    if (P.gh != M.gh0) { M.ghNote = 1; M.gh0 = P.gh; }
    if (sat(n.m, Math.min(.3, n.d * spb * .5))) { M.used = P.onset; { const C = M.ch, b = x => Math.floor((x.t + C.off) / C.bar + 1e-6), pv = ns[M.i - 1]; if (!pv || b(pv) != b(n)) accAt(n.t, 1); } n.res = M.ghNote ? 1 : 2; flyNote(n.res); if (M.ghNote) M.helped++; M.ghNote = 0; M.combo++; M.best = Math.max(M.best, M.combo); UI.nov('vf'); if (M.combo % 8 == 0) UI.pop(M.combo + ' 연속!', W / 2, 200, 'g2'); advance(); }
    else if (P.on && P.m != n.m && P.held > .3 && P.onset != M.lastWrong && P.onset != M.used) { M.lastWrong = P.onset; M.wrong++; M.combo = 0; n.res = n.res || 0; } return; }
  const clock = st => (now() - M.t0) / spb + M.st; const c = clock(); M.vt = c;
  if (M.mode == 'listen') { if (c > n.t + n.d) { M.i++; title(M.tn.t, '들어 보기', M.i / ns.length); if (M.i >= ns.length) later(() => hooks.back(), 600); } return; }
  /* 박자대로: 음마다 [시작-0.3박, 끝] 동안 맞는 음이 난 길이를 모은다 */
  const prev = ns[M.i - 1], fresh = !prev || prev.m != n.m || P.onset != M.used; if (P.gh != M.gh0) { M.ghNote = 1; M.gh0 = P.gh; }
  want(n.m); P.tapDur = n.d * spb * .9;
  if (c >= n.t - .3 && P.on && P.m == n.m && fresh && (D.lv < 2 || P.q == 0 || P.inst == 'sax')) { n.hit += dt / spb; if (n.err == null) { n.err = c - n.t; n.on = P.onset; } }
  if (c > n.t + n.d - .05) { const fr = n.hit / n.d, e = Math.abs(n.err ?? 9); n.res = fr > .45 && e < .4 ? 2 : fr > .2 ? 1 : -1; if (M.ghNote) { M.helped++; M.ghNote = 0; } if (n.on != null) M.used = n.on;
    const s0 = $('staff').getBoundingClientRect(), sp = IN.soundPt(), s = s0.height ? s0 : { left: sp.x - 110, bottom: sp.y - 60 }; if (n.res == 2) { M.combo++; M.best = Math.max(M.best, M.combo); UI.nov('beat'); UI.pop('딱!', s.left + 110, s.bottom + 26, 'g2'); flyNote(2); } else if (n.res == 1) { M.combo++; UI.pop('좋아', s.left + 110, s.bottom + 26); flyNote(1); } else { M.combo = 0; UI.pop('놓침', s.left + 110, s.bottom + 26); }
    advance(); } }
function advance() { M.i++; const ns = M.ns; title(M.tn.t, M.loop ? '두 마디 반복' : M.mode == 'wait' ? '기다려 주기' : '박자대로', M.i / ns.length); if (M.loop) { if (M.i < ns.length) want(ns[M.i].m); return; } if (M.i >= ns.length) { want(null); P.input = 0; later(result, 500); return; } want(ns[M.i].m); D.at = { m: 'play', inst: P.inst, id: M.id, mode: M.mode, i: M.i }; if (M.i % 4 == 0) save(); }
function result() { const ns = M.ns.slice(M.from), n = ns.length, tn = M.tn; let stars, acc;
  if (M.mode == 'wait') { acc = ns.filter(x => x.res == 2).length / n; stars = M.helped / n < .1 && M.wrong <= n * .25 ? 3 : M.helped / n < .5 ? 2 : 1; }
  else { acc = ns.reduce((s, x) => s + (x.res == 2 ? 1 : x.res == 1 ? .6 : 0), 0) / n; stars = acc >= .85 ? 3 : acc >= .6 ? 2 : acc >= .3 ? 1 : 0; if (M.helped && stars > 2) stars = 2; }
  if (M.from > 0 && stars > 2) stars = 2; const key = `${P.inst}:${M.id}:${M.mode}`, was = D.best[key] || 0; D.best[key] = Math.max(was, stars); D.at = null; save(); A.fx.star(0); if (stars == 3) for (let k = 0; k < 7; k++) later(() => UI.fly(W * (.12 + Math.random() * .76), H * (.7 + Math.random() * .15), 2, 50), 250 + k * 170);
  hooks.ev('song', { id: M.id, lv: tn.lv, mode: M.mode, stars, helped: M.helped, whole: M.from == 0 });
  const nx = TU.songsFor(P.inst).find(s => s.lv >= tn.lv && s.id != M.id && (D.best[`${P.inst}:${s.id}:wait`] || 0) < 2) || TU.songsFor(P.inst)[0];
  const d = UI.modal(`<h2>${tn.t}</h2><div class="stars">${UI.stars(stars, 48)}</div><div class="kv"><div>${M.mode == 'wait' ? '스스로 낸 음' : '박자 맞음'}<b>${Math.round(acc * 100)}%</b></div><div>${M.mode == 'wait' ? '도움 받은 음' : '가장 긴 연속'}<b>${M.mode == 'wait' ? M.helped : M.best}</b></div></div><p>${stars == 3 ? '완벽해요!' : M.mode == 'wait' ? (M.helped ? '손가락 자리를 눌러 둔 채 활(숨)을 직접 움직이면 별이 늘어요.' : '좋아요. 이제 박자대로 해 볼까요?') : '음표가 선에 닿을 때 맞춰 시작해 보세요.'}</p>
    <div class="bs"><button class="bt" id="ragain">다시</button>${M.mode == 'wait' ? `<button class="bt v" id="rbeat">${svg('beat', 20)}박자대로</button>` : `<button class="bt v" id="rnext">${svg('song', 20)}${nx.t}</button>`}</div>`, { shut: () => hooks.menu() });
  const id = M.id, mode = M.mode; d.querySelector('#ragain').onclick = () => { UI.shut0(); song(id, mode); }; const b = d.querySelector('#rbeat') || d.querySelector('#rnext'); b.onclick = () => { UI.shut0(); mode == 'wait' ? song(id, 'beat') : song(nx.id, 'wait'); }; }
/* ---------- 귀 놀이 ---------- */
const RANGE = () => P.inst == 'violin' ? [55, 81] : [62, 84];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), okSax = m => !!TU.sFing(m);
/* 화면이 가려지면(다른 앱·화면 끔) 마이크와 소리를 멈추고, 돌아오면 줄 맞추기 중이었을 때만 마이크를 다시 켠다 */
let slept = 0; export function sleep(on) { const ac = A.ctx(); if (on) { MIC.stop(); IN.reset(); if (ac && ac.state == 'running') { slept = 1; ac.suspend(); } } else { if (slept && ac) ac.resume(); slept = 0; if (M.m == 'ear' && M.kind == 'mic') { const b = $('mre'); b && b.click(); } } }
export function ear(kind) { if (kind == 'fing' && P.inst != 'sax') kind = 'str'; if (kind == 'fing') return fing(); if (kind == 'trans' && P.inst != 'sax') kind = 'str'; if (kind == 'str' && P.inst != 'violin') kind = 'trans'; begin({ input: kind == 'tune' ? 0 : 0 }); setM({ m: 'ear', kind, q: 0, ok: 0, n: 5, wrong: 0 }); hud({ on: 1, ear: 1, keys: false }); place(); D.at = { m: 'ear', inst: P.inst, k: kind }; save(); title('귀 놀이', ({ hi: '높은 음 고르기', name: '음 이름 맞히기', tune: '소리 맞추기(조율)', str: '어느 줄일까', trans: '이조 읽기', mic: P.inst == 'violin' ? '마이크로 줄 맞추기' : '마이크로 음 맞추기' })[kind], 0); kind == 'tune' ? tuneStart() : kind == 'mic' ? micStart() : ask(); }
function ask() { const k = M.kind, [lo, hi] = RANGE(); let q;
  if (k == 'hi') { const gap = [6, 3, 1][D.lv]; let a, b; do { a = rnd(lo, hi - gap); b = a + rnd(gap, Math.max(gap, gap + 4)); } while (b > hi || (P.inst == 'sax' && (!okSax(a) || !okSax(b)))); if (Math.random() < .5) [a, b] = [b, a]; q = { a, b, ans: a > b ? 0 : 1, ch: ['첫 소리', '둘째 소리'], h: '어느 소리가 더 높을까요?', play: () => { playNote(a, .75); later(() => playNote(b, .75), 1000); } }; }
  if (k == 'name') { const pool = []; for (let m = lo; m <= Math.min(hi, lo + 14); m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12) && (P.inst != 'sax' || okSax(m))) pool.push(m); const m = pool[rnd(0, pool.length - 1)], o = UI.shuffle0([m, ...UI.shuffle0(pool.filter(x => x % 12 != m % 12)).slice(0, 2)]); q = { a: m, ans: o.indexOf(m), ch: o.map(x => TU.nm(x, D.lv)), h: '이 소리는 무슨 음일까요?', play: () => playNote(m, 1) }; }
  if (k == 'str') { const s = rnd(0, 3); q = { a: VN.OPEN[s], ans: s, ch: VN.NAME.map((x, i) => `${x}<small>${VN.KO[i]}</small>`), h: '손가락 없이 켠 줄 하나 — 어느 줄일까요?', play: () => IN.ghost({ s, k: 0, dur: 1.1 }) }; }
  if (k == 'trans') { const c = [60, 62, 64, 65, 67, 69, 71, 72][rnd(0, 7)], w = c + 9, wr = [c, c + 2, c + 7].filter(x => x % 12 != w % 12), o = UI.shuffle0([w, ...wr.slice(0, 2)]); q = { a: c, ans: o.indexOf(w), ch: o.map(x => `${TU.nm(x, 2).replace(/\d+$/, '')}<small>${TU.nm(x)}</small>`), h: `피아노의 ${TU.nm(c)}(${TU.nm(c, 2).replace(/\d+$/, '')}) 소리를 내려면, 알토 색소폰은 악보의 어느 음을 불까요?`, play: () => A.fx.fork(A.hz(c), 1.4) }; }
  M.cur = q; const e = $('ear'); e.innerHTML = `<h3>${M.q + 1} / ${M.n}  ${q.h}</h3>${k == 'trans' && M.q == 0 ? `<p>알토 색소폰은 E♭ 악기: 악보의 도를 불면 실제로는 미♭(장6도 = 9반음 아래)이 나요. 그래서 같은 소리를 내려면 악보에서 9반음 위로 읽어요.</p>` : ''}<div class="ch ${q.ch.length > 3 ? 'c4' : q.ch.length == 3 ? 'c3' : ''}">${q.ch.map((c, i) => `<button data-i="${i}">${c}</button>`).join('')}</div><div class="row" style="display:flex;gap:7px;margin-top:9px"><button class="bt sm" id="eagain">${svg('listen', 18)}다시 듣기</button></div>`;
  e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => answer(+b.dataset.i, b)); e.querySelector('#eagain').onclick = () => q.play(); M.lock = 0; later(() => q.play(), 400);
  M.at = () => { if (M.lock) return null; const b = e.querySelector(`[data-i="${q.ans}"]`); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab: '골라 보기', k: 'ear' }; }; }
function answer(i, b) { if (M.lock) return; M.lock = 1; const q = M.cur, ok = i == q.ans; b.classList.add(ok ? 'y' : 'n'); if (!ok) $('ear').querySelector(`[data-i="${q.ans}"]`).classList.add('y'); ok ? (M.ok++, A.fx.ok()) : (M.wrong++, A.fx.no());
  if (M.kind == 'trans' && !ok) $('ear').querySelector('h3').insertAdjacentHTML('afterend', `<p>실제 ${TU.nm(q.a, 2).replace(/\d+$/, '')} + 9반음 = 악보 ${TU.nm(q.a + 9, 2).replace(/\d+$/, '')}</p>`);
  title('귀 놀이', `${M.ok} / ${M.q + 1} 맞힘`, (M.q + 1) / M.n); later(() => { M.q++; if (M.q < M.n) ask(); else earEnd(); }, ok ? 900 : 1900); }
/* ---------- 운지 퀴즈(색소폰): 악보의 음을 보고 키를 잡는다. 열 문제, 도움 없이 잡은 것만 센다. 4초 막히면 노란 테로 알려 준다 ---------- */
function fing() { begin({ input: 1 }); P.touch = 0; const pool = []; for (let m = 60; m <= 84; m++) if (TU.sFing(m) && m != 73 && (D.lv == 2 || [0, 2, 4, 5, 7, 9, 11].includes(m % 12)) && (D.lv > 0 || (m >= 62 && m <= 72))) pool.push(m);
  const L = []; while (L.length < 10) { const m = pool[rnd(0, pool.length - 1)]; if (m != L[L.length - 1] && L.filter(x => x == m).length < 2) L.push(m); }
  setM({ m: 'ear', kind: 'fing', q: 0, ok: 0, n: 10, wrong: 0, L, at: () => P.want ? undefined : null }); hud({ on: 1, card: 1, staff: 1, keys: 1, blow: 1 }); D.at = { m: 'ear', inst: P.inst, k: 'fing' }; save(); fask(); }
function fask() { const m = M.L[M.q]; IN.reset(); P.keys = {}; want(null); Object.assign(M, { cur: m, t0: now(), okT: 0, help: 0, lock: 0, hint: 0 }); title('운지 퀴즈', `${M.q + 1} / ${M.n}`, M.q / M.n);
  const c = $('card'); c.innerHTML = `<h3>${NM(m)}${D.lv < 2 ? `<small style="margin-left:8px;font-weight:600;opacity:.7">${TU.nm(m, 2)}</small>` : ''}</h3><p>이 음의 키를 모두 누르고 있어요.</p><div class="row"><button class="bt sm" id="fsee">${svg('peek', 18)}어떻게 잡아요?</button></div>`; c.querySelector('#fsee').onclick = () => fhelp(); place(); }
function fhelp() { if (M.lock || M.help) return; M.help = 1; M.wrong++; M.hint = now() + 999; want(M.cur); const p = $('card').querySelector('p'); if (p) p.textContent = '노란 테 키를 누르면 돼요.'; }
function fingTick(dt) { if (M.lock) return; const K = P.keys, any = Object.values(K).some(Boolean); M.okT = any && TU.sNote(K) == M.cur ? M.okT + dt : 0; if (!M.help && now() - M.t0 > (D.lv == 0 ? 4 : 9)) fhelp();
  if (M.okT > .4) { M.lock = 1; if (!M.help) M.ok++; A.fx.ok(); want(null); const m = M.cur, r = $('card').getBoundingClientRect(); UI.pop('맞아요!', W / 2, r.bottom + 30, 'g2'); title('운지 퀴즈', `${M.ok}개 혼자 잡음`, (M.q + 1) / M.n); later(() => playNote(m, .7), 250); later(() => { M.q++; if (M.q < M.n) fask(); else earEnd(); }, 1250); } }
function earEnd() { P.keys = {}; want(null); hooks.ev('ear', { kind: M.kind, ok: M.ok, n: M.n }); D.at = null; save(); const kind = M.kind; const d = UI.modal(`<h2>${M.kind == 'fing' ? `열 음을 모두 잡았어요</h2><p>${M.ok}개는 도움 없이 혼자 잡았어요.</p>` : `${M.ok} / ${M.n} 맞힘</h2>`}<div class="stars">${UI.stars(M.ok == M.n ? 3 : M.ok >= M.n * .6 ? 2 : 1, 48)}</div><p>${M.kind == 'fing' ? '손가락이 음을 외우면 악보가 바로 소리가 돼요.' : M.ok == M.n ? '귀가 정말 밝아요!' : '여러 번 들을수록 귀가 자라요.'}</p><div class="bs"><button class="bt v" id="eone">한 번 더</button><button class="bt" id="eback">처음 화면</button></div>`, { shut: () => hooks.menu() }); d.querySelector('#eone').onclick = () => { UI.shut0(); ear(kind); }; d.querySelector('#eback').onclick = () => UI.shut(); }
/* ---------- 마이크로 줄 맞추기: 진짜 악기 소리를 듣고 가장 가까운 줄과 센트 차이를 바늘로 ----------
   바이올린(비올라) = 빈 줄 넷, 색소폰 = 가장 가까운 반음(악보 이름으로). 소리는 이 기기 안에서만 잰다. 5센트 안에서 1초 버티면 그 줄 맞춤 */
const micT = () => P.inst == 'violin' ? VN.OPEN.map(m => IN.sndOf(m)) : Array.from({ length: 34 }, (_, i) => IN.sndOf(58 + i)),
  micName = m => { if (P.inst == 'violin') { const i = micT().indexOf(m); return { t: `${(P.alt ? ['도', '솔', '레', '라'] : VN.KO)[i]} 줄`, s: (P.alt ? ['C', 'G', 'D', 'A'] : VN.NAME)[i], i }; } const w = m + (60 - IN.sndOf(60)); return { t: TU.nm(w, D.lv), s: `악보 ${TU.nm(w, 2).replace(/\d+$/, '')} · 실제 소리 ${TU.nm(m, 2).replace(/\d+$/, '')}`, i: -1 }; };
function micStart() { const v = P.inst == 'violin', T = micT(); M.done = {}; M.okT = 0; M.cur = null; M.quiet = 0; P.cents = 0; const e = $('ear');
  e.innerHTML = `<h3>${v ? '진짜 바이올린을 켜 보세요' : '진짜 색소폰을 불어 보세요'}</h3><p id="mtx">마이크를 켜는 중…</p>
    <div class="mg" id="mg"><i class="z"></i><i class="n" id="mn"></i><b id="mnm">—</b><small class="l">낮음</small><small class="r">높음</small><em id="mc"></em></div>
    ${v ? `<div class="ch c4 mst">${T.map((m, i) => `<button data-m="${m}"><b>${micName(m).t}</b><small>${micName(m).s}</small><span class="ok">${svg('check', 16)}</span></button>`).join('')}</div>` : ''}
    <div class="row" style="display:flex;gap:7px;margin-top:9px"><button class="bt sm" id="mref">${svg('fork', 18)}기준음 듣기</button><button class="bt sm" id="mre" style="margin-left:auto">${svg('mic', 18)}마이크 다시 켜기</button></div>`;
  const go = () => { $('mtx').textContent = '마이크를 켜는 중…'; MIC.start().then(() => { if (M.kind != 'mic') return MIC.stop(); $('mtx').textContent = v ? '빈 줄 하나를 길게 켜요. 바늘이 가운데 초록 칸에 1초 머물면 그 줄은 맞았어요.' : '한 음을 길게 불어요. 바늘이 가운데 초록 칸에 1초 머물면 맞았어요.'; },
    err => { $('mtx').innerHTML = `마이크를 쓸 수 없어요(${err && err.name == 'NotAllowedError' ? '허락하지 않음' : '마이크 없음'}). 주소창 옆 자물쇠에서 마이크를 허락한 뒤 '마이크 다시 켜기'를 눌러요. 마이크가 없으면 <button class="bt sm" id="mfork">소리 맞추기 놀이</button>로 연습해요.`; const f = $('mfork'); if (f) f.onclick = () => ear('tune'); }); };
  e.querySelector('#mre').onclick = () => { A.on(); go(); };
  e.querySelector('#mref').onclick = () => { A.on(); const m = M.cur ?? (v ? T.find(x => !M.done[x]) ?? T[2] : IN.sndOf(69)); M.refT = performance.now() / 1000 + 5.2; A.fx.fork(A.hz(m), 5); };
  if (v) e.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { A.on(); M.refT = performance.now() / 1000 + 5.2; A.fx.fork(A.hz(+b.dataset.m), 5); });
  M.at = () => null; go(); }
function micTick(dt) { if (!MIC.on()) return; const nowS = performance.now() / 1000; if (M.refT && nowS < M.refT) return;   // 기준음을 트는 동안은 듣지 않는다(스피커 소리를 다시 재지 않게)
  const f = MIC.read(), T = micT(), n = MIC.nearest(f, T), e = $('ear'), nd = $('mn'), lab = $('mnm'), cc = $('mc'), txt = $('mtx'); if (!nd) return;
  const okRange = n && Math.abs(n.c) < (P.inst == 'violin' ? 150 : 60); if (!okRange) { M.quiet += dt; if (M.quiet > .5) { nd.style.opacity = .25; M.okT = 0; if (f && P.inst == 'violin') cc.textContent = '빈 줄 소리가 아니에요'; else cc.textContent = ''; } return; }
  M.quiet = 0; nd.style.opacity = 1; const c = clamp(n.c, -50, 50); nd.style.left = (50 + c) + '%'; const nm = micName(n.m); lab.textContent = nm.t; M.cur = n.m; P.cents = n.c;
  const a = Math.abs(n.c), v = P.inst == 'violin'; cc.textContent = a <= 5 ? `${n.c > 0 ? '+' : ''}${n.c.toFixed(0)}센트 · 맞아요` : `${n.c > 0 ? '+' : ''}${n.c.toFixed(0)}센트 · ${n.c > 0 ? '높아요' : '낮아요'} → ${v ? (n.c > 0 ? (a > 25 ? '줄감개로 조금 풀어요' : '미세 조율기를 살짝 풀어요') : (a > 25 ? '줄감개로 조금 조여요' : '미세 조율기를 살짝 조여요')) : (n.c > 0 ? '마우스피스를 조금 빼요' : '마우스피스를 조금 밀어 넣어요')}`;
  $('mg').classList.toggle('in', a <= 5); if (a <= 5) M.okT += dt; else M.okT = Math.max(0, M.okT - dt * 2);
  if (M.okT >= 1 && !M.done[n.m]) { M.done[n.m] = 1; M.okT = 0; A.fx.ok(); hooks.ev('tune', { c: n.c, mic: 1 }); if (v) { const b = e.querySelector(`[data-m="${n.m}"]`); if (b) b.classList.add('y'); }
    const k = Object.keys(M.done).length; title(v ? '마이크로 줄 맞추기' : '마이크로 음 맞추기', v ? `${k} / 4 줄 맞춤` : `${k}음 맞춤`, v ? k / 4 : Math.min(1, k / 3));
    if (v && k == 4) { MIC.stop(); const d = UI.modal(`<h2>네 줄을 모두 맞췄어요</h2><p>줄은 날씨와 연주로 조금씩 풀려요. 켜기 전에 한 번씩 맞추는 버릇이 연주자의 첫걸음이에요.</p><div class="bs"><button class="bt v" id="magain">다시 맞추기</button><button class="bt" id="mback">처음 화면</button></div>`, { shut: () => hooks.menu() }); d.querySelector('#magain').onclick = () => { UI.shut0(); ear('mic'); }; d.querySelector('#mback').onclick = () => UI.shut(); }
    else if (txt) txt.textContent = v ? `${nm.t} 맞았어요. 다른 빈 줄도 켜 보세요.` : `${nm.t} 맞았어요. 다른 음도 불어 보세요.`; } }
/* 조율: 틀어진 소리를 소리굽쇠(라 440Hz)와 견주며 5센트 안으로 */
function tuneStart() { const v = P.inst == 'violin', w = v ? 69 : (P.alt ? 83 : 78), sg = Math.random() < .5 ? -1 : 1; P.cents = sg * rnd(18, 42); M.tw = w; M.sus = 1; M.adj = 0; const ref = A.hz(IN.sndOf(w));
  const e = $('ear'); e.innerHTML = `<h3>${v ? 'A줄이 틀어졌어요' : '마우스피스가 어긋났어요'}</h3><p>${v ? '줄감개를 돌려 줄을 조이면 높아지고, 풀면 낮아져요.' : '마우스피스를 밀어 넣으면 관이 짧아져 높아지고, 빼면 낮아져요.'} 소리굽쇠와 함께 들으면 틀린 만큼 소리가 "우왕우왕" 맥놀이를 해요.</p>
    ${D.lv < 2 ? '<div id="tn" style="position:relative;height:34px;margin:10px 4px 2px;border-radius:8px;background:#f6ecdb;border:1px solid #e2d0b4"><i style="position:absolute;left:45%;width:10%;top:0;bottom:0;background:rgba(77,122,82,.3)"></i><i id="tnn" style="position:absolute;top:3px;bottom:3px;width:4px;margin-left:-2px;border-radius:2px;background:#2b1d14;left:50%"></i><small style="position:absolute;left:6px;top:8px;font-size:12px;color:#7a6450">낮음</small><small style="position:absolute;right:6px;top:8px;font-size:12px;color:#7a6450">높음</small></div>' : ''}
    <div class="ch c3"><button id="tdn">${svg('dn', 26)}<small>${v ? '풀기' : '빼기'}</small></button><button id="tfork">${svg('fork', 26)}<small>소리굽쇠</small></button><button id="tup">${svg('up', 26)}<small>${v ? '조이기' : '밀기'}</small></button></div><div class="row" style="display:flex;gap:7px;margin-top:9px"><button class="bt sm" id="tsus">소리 멈추기</button><button class="bt v sm" id="tok" style="margin-left:auto">${svg('check', 18)}다 맞췄어요</button></div>`;
  const hold = (b, d) => { let iv = 0; b.onpointerdown = e2 => { e2.preventDefault(); A.on(); P.cents = clamp(P.cents + d * (D.lv < 2 ? 3 : 2), -60, 60); M.adj++; clearInterval(iv); iv = setInterval(() => { P.cents = clamp(P.cents + d * 1.5, -60, 60); }, 120); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => clearInterval(iv); };
  hold(e.querySelector('#tup'), 1); hold(e.querySelector('#tdn'), -1); e.querySelector('#tfork').onclick = () => { A.on(); A.fx.fork(ref, 2.4); }; e.querySelector('#tsus').onclick = b => { M.sus = !M.sus; e.querySelector('#tsus').textContent = M.sus ? '소리 멈추기' : '소리 다시 켜기'; };
  e.querySelector('#tok').onclick = () => { const c = P.cents; if (Math.abs(c) <= 5) { A.fx.ok(); hooks.ev('tune', { c }); const d = UI.modal(`<h2>${Math.abs(c).toFixed(1)}센트 차이로 맞췄어요</h2><p>1센트는 반음의 100분의 1. 5센트 안이면 연주자도 "맞았다"고 하는 정도예요.</p><div class="bs"><button class="bt v" id="tagain">한 번 더</button><button class="bt" id="tback">처음 화면</button></div>`, { shut: () => hooks.menu() }); d.querySelector('#tagain').onclick = () => { UI.shut0(); ear('tune'); }; d.querySelector('#tback').onclick = () => UI.shut(); } else { A.fx.no(); UI.toast(`아직 ${Math.abs(c).toFixed(0)}센트 ${c > 0 ? '높아요' : '낮아요'}`); } };
  M.at = () => { const c = P.cents, id = Math.abs(c) <= 3.5 ? '#tok' : c > 0 ? '#tdn' : '#tup', b = $('ear').querySelector(id); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab: Math.abs(c) <= 3.5 ? '다 맞췄어요' : c > 0 ? (v ? '풀기' : '빼기') : (v ? '조이기' : '밀기'), k: 'tune' }; }; }
function earTick(dt) { if (M.kind == 'mic') return micTick(dt); if (M.kind == 'fing') return fingTick(dt); if (M.kind != 'tune') return; const v = P.inst == 'violin'; if (M.sus) v ? IN.hold({ s: 2, k: 0, v: 24 }) : IN.hold({ keys: TU.sFing(M.tw), blow: 1, b: .6 }); const n = $('tnn'); if (n) n.style.left = clamp(50 + P.cents, 2, 98) + '%'; }
/* ---------- 악기 속 구경 ---------- */
const PEEK = { violin: [['len', '줄 길이', 'len', '줄 길이'], ['thick', '굵은 줄 가는 줄', 'thick', '굵기'], ['body', '몸통 울림', 'body', '몸통'], ['helm', '활이 줄을 잡는 법', 'wave', '활과 줄']], sax: [['air', '공기 기둥', 'air', '공기 기둥'], ['oct', '옥타브 키', 'oct', '옥타브 키'], ['reed', '리드 떨림', 'reed', '리드'], ['cone', '원뿔과 원통', 'cone', '원뿔·원통']] };
export const peekList = inst => PEEK[inst];
export function peek(topic) { const L = PEEK[P.inst]; if (!L.find(x => x[0] == topic)) topic = L[0][0]; begin(); setM({ m: 'peek', topic, ph: 0 }); const sax = P.inst == 'sax', inp = topic != 'len';
  P.input = inp ? 1 : 0; hud({ on: 1, card: 1, tools: 1, staff: !(sax && port() && H < 760), keys: sax, blow: sax, meter: !sax && D.lv > 0 && inp }); D.at = { m: 'peek', inst: P.inst, k: topic }; save();
  $('tools').innerHTML = L.map(([k, t, ic, sh]) => `<button class="bt sm ${k == topic ? 'on' : ''}" data-k="${k}">${sh}</button>`).join(''); $('tools').querySelectorAll('[data-k]').forEach(b => b.onclick = () => peek(b.dataset.k));
  title('악기 속 구경', L.find(x => x[0] == topic)[1], 0); const c = $('card'); const T = PTXT[topic]; c.innerHTML = `<h3>${T[0]}</h3><p>${T[1]}</p><div class="row" id="pr">${T[2] || ''}</div>`; c.classList.add('on'); place();
  const r = c.querySelector('#pr'); M.at = undefined;
  if (topic == 'len') { M.frac = 1; const s = r.querySelector('input'), h = r.querySelector('#phalf'); s.oninput = () => { M.frac = s.value / 100; }; h.onclick = () => { A.on(); s.value = 50; M.frac = .5; }; M.at = () => { if (M.oct) return null; const q = h.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, lab: '줄을 절반으로', k: 'sl' }; }; }
  if (topic == 'thick') r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { A.on(); const s = +b.dataset.s; IN.ghost({ s, k: 0, dur: 1.3 }); M.last = s; });
  if (topic == 'body') { M.body = 1; M.sus = 1; r.querySelector('#pbody').onclick = () => { M.body = !M.body; const v = A.voice(P.alt ? 'viola' : 'violin'); v && v.body(M.body); r.querySelector('#pbody').textContent = M.body ? '몸통 울림 끄기' : '몸통 울림 켜기'; }; r.querySelector('#psus').onclick = () => { M.sus = !M.sus; r.querySelector('#psus').textContent = M.sus ? '활 멈추기' : '활 켜기'; }; }
  if (topic == 'helm') { M.sus = 1; r.querySelector('#psus').onclick = () => { M.sus = !M.sus; r.querySelector('#psus').textContent = M.sus ? '소리 멈추기' : '소리 켜기'; }; }
  if (topic == 'cone') { M.odd = 0; r.querySelector('#podd').onclick = () => { M.odd = !M.odd; const v = A.voice(P.alt ? 'tenor' : 'alto'); v && v.odd(M.odd); r.querySelector('#podd').textContent = M.odd ? '원뿔 관으로' : '원통 관(홀수 배음만)으로'; }; }
  if (topic == 'oct') { M.seen = {}; }
}
const PTXT = {
  len: ['줄 길이와 음 높이', '손가락으로 줄을 누르면 떨리는 부분이 짧아져요. 짧을수록 빨리 떨려 높은 소리. 막대를 밀어 길이를 줄여 보세요.', '<input type="range" min="50" max="100" step=".5" value="100" style="width:100%;accent-color:#8c3a1d;height:36px"><button class="bt sm" id="phalf">딱 절반으로</button><span id="pv" style="font-size:14px;color:#7a6450"></span>'],
  thick: ['굵은 줄, 가는 줄', '네 줄은 굵기와 무게가 달라요. 굵고 무거운 줄은 천천히 떨려 낮은 소리, 가늘고 가벼운 줄은 빨리 떨려 높은 소리. 줄을 세게 감을수록(장력)도 높아져요.', [0, 1, 2, 3].map(s => `<button class="bt sm" data-s="${s}">${VN.NAME[s]} ${VN.KO[s]}</button>`).join('') + '<span id="pv" style="font-size:14px;color:#7a6450;width:100%"></span>'],
  body: ['몸통이 하는 일', '줄 혼자서는 소리가 아주 작아요. 브리지가 줄의 떨림을 앞판에 전하면 나무판과 몸통 안 공기가 함께 울려 크고 따뜻해져요. f자 구멍으로 공기가 드나들어요.', '<button class="bt sm" id="pbody">몸통 울림 끄기</button><button class="bt sm" id="psus">활 멈추기</button>'],
  helm: ['활이 줄을 잡는 법', '활털의 송진이 줄을 붙잡아 끌고 가다가(붙음), 줄이 버티지 못하면 미끄러져 돌아가요(미끄럼). 위 그림은 아주 느리게 보여 준 것 — 실제 라 줄은 1초에 440번 이 일을 되풀이해요.', '<button class="bt sm" id="psus">소리 멈추기</button>'],
  air: ['공기 기둥', '색소폰 소리를 내는 것은 쇠가 아니라 관 속 공기예요. 키를 막을수록 공기 기둥이 길어져 낮은 소리. 키를 눌러 보며 빛나는 기둥을 보세요.', '<span id="pv" style="font-size:14px;color:#7a6450"></span>'],
  oct: ['옥타브 키', '엄지 옥타브 키(8)가 작은 구멍을 열면 공기 기둥이 둘로 나뉘어 떨려, 같은 손가락으로 한 옥타브 위 소리가 나요. 8을 누른 채, 뗀 채 불어 보세요.', '<span id="pv" style="font-size:14px;color:#7a6450"></span>'],
  reed: ['리드 떨림', '얇은 갈대 조각(리드)이 마우스피스에 붙었다 떨어지며 숨을 잘게 끊어 넣어요. 떨림 빠르기는 관 속 공기가 정해서, 음 높이대로 1초에 수백 번 떨려요.', '<span id="pv" style="font-size:14px;color:#7a6450"></span>'],
  cone: ['원뿔과 원통', '색소폰 관은 점점 넓어지는 원뿔이라 배음이 고루 나요. 클라리넷처럼 한쪽이 막힌 원통 관은 홀수 배음이 주로 나서 더 텅 빈 소리. 아래 막대가 배음이에요.', '<button class="bt sm" id="podd">원통 관(홀수 배음만)으로</button>']
};
function peekTick(dt) { const t = M.topic, pv = $('pv'), cv = $('staff').querySelector('canvas'); M.ph += dt;
  if (t == 'len') { const k = -12 * Math.log2(M.frac); IN.hold({ s: 2, k, v: 24 }); const f = A.hz(IN.sndOf(69 + k)); if (pv) pv.textContent = `떨리는 길이 약 ${(33 * M.frac).toFixed(1)}cm · ${f.toFixed(0)}Hz`; if (M.frac <= .505 && !M.oct) { M.oct = 1; hooks.ev('octave'); A.fx.ok(); UI.toast('딱 절반 길이 = 두 배 빠른 떨림 = 한 옥타브 위!', 3200); } }
  if (t == 'thick' && pv && M.last != null) pv.textContent = `${VN.NAME[M.last]}줄: ${A.hz(IN.sndOf(VN.OPEN[M.last])).toFixed(1)}Hz (1초에 떨리는 횟수)`;
  if ((t == 'body' || t == 'helm') && M.sus && !P.v) IN.hold({ s: 2, k: 0, v: 22 });
  if (P.inst == 'sax') { const K = P.keys; let n = 0; while (n < 6 && K[TU.SAX_ROW[n]]) n++; const fr = n >= 6 ? (K.c ? .78 : .7) : [.17, .225, .285, .43, .49, .55][n]; IN.XB.airTo(t == 'air' || t == 'oct' ? fr * (K.o ? .5 : 1) + (K.o ? .02 : 0) : 0, (t == 'air' || t == 'oct') && P.on);
    if (pv && (t == 'air' || t == 'oct' || t == 'reed') && P.on) { const f = A.hz(P.snd); pv.textContent = t == 'reed' ? `리드가 1초에 ${f.toFixed(0)}번 떨려요` : `실제 소리 ${f.toFixed(0)}Hz · 공기 기둥 어림 ${(34300 / (2 * f)).toFixed(0)}cm${t == 'oct' && K.o ? ' (반으로 나뉘어 떨림)' : ''}`; }
    if (t == 'oct' && P.on && P.held > .3) { const base = P.m - (K.o ? 12 : 0); M.seen[base + ':' + (K.o ? 1 : 0)] = 1; if (M.seen[base + ':1'] && M.seen[base + ':0'] && !M.oct) { M.oct = 1; hooks.ev('octave'); A.fx.ok(); UI.toast('같은 손가락, 옥타브 키 하나로 두 배 높이!', 3000); } }
    if (t == 'oct') M.at = M.oct ? undefined : () => { if (IN.ghostOn()) return null; const keyT = (id, lab) => { const r = $('keys').querySelector(`[data-k="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, lab, k: 'key' }; }; if (!K.b1) return keyT('b1', '1번 키 누르기'); const base = TU.sNote({ ...K, o: 0 }); if (!M.seen[base + ':' + (K.o ? 1 : 0)]) return undefined; return keyT('o', K.o ? '8 떼기' : '8 누르기'); }; }
  diagram(cv, t); }
/* 그림판(오선 자리): 주제마다 다른 느린 그림 */
function diagram(cv, t) { const r = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width != Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#2b1d14'; g.lineWidth = 2; g.font = '600 12px SB,sans-serif'; g.textAlign = 'center';
  const x0 = 24, x1 = w - 24, y = h * .5, ph = M.ph;
  if (t == 'len') { const xf = x0 + (x1 - x0) * (1 - M.frac); g.globalAlpha = .35; g.beginPath(); g.moveTo(x0, y); g.lineTo(xf, y); g.stroke(); g.globalAlpha = 1; const A0 = Math.min(18, h * .2); g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, x = mix(xf, x1, u); g.lineTo(x, y + Math.sin(u * Math.PI) * A0 * Math.sin(ph * 9)); } g.stroke(); g.beginPath(); g.arc(xf, y, 7, 0, 7); g.fillStyle = '#e7b48f'; g.fill(); g.stroke(); g.fillStyle = '#2b1d14'; g.fillText('줄받이', x0, h - 8); g.fillText('브리지', x1, h - 8); g.fillText(`${Math.round(M.frac * 100)}% 길이`, (xf + x1) / 2, 18); }
  else if (t == 'helm' || t == 'thick' || t == 'body') { if (t == 'body') { const H0 = A.spectrum(A.hz(P.snd || 69), 10); bars(g, w, h, H0.map(v => clamp((v + 90) / 70, 0, 1)), '배음 세기 (지금 나는 소리)'); return; }
    const f = t == 'thick' && M.last != null ? [.35, .5, .7, 1][M.last] : .45, u = (ph * f) % 1, back = u > .5, cu = back ? 2 - u * 2 : u * 2, xc = mix(x0, x1, cu), env = Math.min(26, h * .3) * 4 * cu * (1 - cu) * (back ? -1 : 1);
    g.beginPath(); g.moveTo(x0, y); g.lineTo(xc, y - env); g.lineTo(x1, y); g.stroke(); g.globalAlpha = .25; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40; g.lineTo(mix(x0, x1, q), y - Math.min(26, h * .3) * 4 * q * (1 - q)); } for (let i = 40; i >= 0; i--) { const q = i / 40; g.lineTo(mix(x0, x1, q), y + Math.min(26, h * .3) * 4 * q * (1 - q)); } g.stroke(); g.globalAlpha = 1;
    const xb = mix(x0, x1, .86), slip = Math.abs(xc - xb) < (x1 - x0) * .04; g.fillStyle = slip ? '#b9472f' : '#4d7a52'; g.fillRect(xb - 3, y - 30, 6, 60); g.fillStyle = '#2b1d14'; g.fillText(t == 'thick' ? '굵을수록 느리게' : slip ? '미끄럼!' : '붙음 — 활이 끌고 감', xb - 40, 16); g.fillText('꺾인 곳이 줄을 따라 돌아요', w / 2, h - 6); }
  else if (t == 'air' || t == 'oct') { const K = P.keys, hs = [.17, .225, .285, .43, .49, .55], ids = TU.SAX_ROW; let n = 0; while (n < 6 && K[ids[n]]) n++; const fr = n >= 6 ? .72 : hs[n]; g.lineWidth = 10; g.strokeStyle = '#d6a042'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.lineWidth = 6; g.strokeStyle = P.on ? 'rgba(255,215,122,.95)' : 'rgba(255,215,122,.35)'; const ln = K.o ? fr / 2 : fr; g.beginPath(); g.moveTo(x0, y); g.lineTo(mix(x0, x1, ln / .75), y); g.stroke(); if (K.o) { g.setLineDash([4, 4]); g.beginPath(); g.moveTo(mix(x0, x1, ln / .75), y); g.lineTo(mix(x0, x1, fr / .75), y); g.stroke(); g.setLineDash([]); }
    hs.forEach((q, i) => { const x = mix(x0, x1, q / .75); g.beginPath(); g.arc(x, y - 12, 5, 0, 7); g.fillStyle = K[ids[i]] ? '#2b1d14' : '#fffaf1'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#2b1d14'; g.stroke(); }); g.fillStyle = '#2b1d14'; g.fillText('마우스피스', x0 + 20, h - 6); g.fillText('벨 쪽', x1 - 10, h - 6); g.fillText(K.o ? '옥타브 구멍이 열림' : '막힌 구멍까지 떨리는 공기', w / 2, 16); }
  else if (t == 'reed') { const f = P.on ? 1 : .15, o = (Math.sin(ph * 6 * f) * .5 + .5), ym = y - 6; g.beginPath(); g.moveTo(x0, ym - 22); g.lineTo(x1 - 40, ym - 6); g.quadraticCurveTo(x1, ym - 4, x1, ym + 4); g.lineTo(x0, ym + 4); g.closePath(); g.fillStyle = '#1d1715'; g.fill(); g.strokeStyle = '#c9a65e'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + 30, ym + 9); g.quadraticCurveTo(mix(x0, x1, .7), ym + 9 + o * 4, x1, ym + 6 + o * 12); g.stroke(); g.fillStyle = '#2b1d14'; g.fillText(o < .25 ? '닫힘 — 숨이 막힘' : '열림 — 숨이 들어감', w / 2, h - 6); g.fillText('리드', x0 + 50, ym + 30); }
  else if (t == 'cone') { const H0 = P.on ? A.spectrum(A.hz(P.snd), 8).map(v => clamp((v + 90) / 70, 0, 1)) : [1, .55, .45, .32, .28, .2, .16, .12].map((v, i) => M.odd && i % 2 ? .02 : v); bars(g, w, h, H0, P.on ? '지금 소리의 배음' : (M.odd ? '원통: 홀수 배음' : '원뿔: 모든 배음') + ' — 불어 보세요'); } }
function bars(g, w, h, L, cap) { const n = L.length, bw = Math.min(26, (w - 40) / n - 6), x0 = (w - n * (bw + 6)) / 2; L.forEach((v, i) => { const bh = v * (h - 40); g.fillStyle = i % 2 ? '#8c3a1d' : '#4d7a52'; g.fillRect(x0 + i * (bw + 6), h - 18 - bh, bw, bh); g.fillStyle = '#7a6450'; g.fillText(i + 1, x0 + i * (bw + 6) + bw / 2, h - 5); }); g.fillStyle = '#2b1d14'; g.fillText(cap, w / 2, 14); }
/* ---------- 매 장면 ---------- */
let lastSt = 0; export function tick(dt) { if (M.m == 'free') freeTick(dt); else if (M.m == 'learn') learnTick(dt); else if (M.m == 'play') playTick(dt); else if (M.m == 'ear') earTick(dt); else if (M.m == 'peek') peekTick(dt);
  if (M.m != 'menu') { M.idle = P.on ? 0 : (M.idle || 0) + dt; keysWant(); const lanes = P.inst == 'violin' && (M.m == 'learn' || M.m == 'play' || M.m == 'free' || (M.m == 'peek' && M.topic != 'len')) && IN.settled(); IN.drawLanes(lanes, { names: D.lv < 2 }); IN.sxDraw(P.inst == 'sax' && (M.m == 'learn' || M.m == 'play' || M.m == 'free'), { want: P.want && (P.lv < 2 || M.hint > now()) ? P.want.m : null });
    if (M.m == 'play') { const t = performance.now(); if (t - lastSt > 30) { lastSt = t; UI.staff($('staff').querySelector('canvas'), { ns: M.ns, t: M.vt, i: M.i, ppb: M.mode == 'wait' ? 62 : Math.max(50, 72 * 60 / M.tn.bpm * 1.2), lab: D.lv < 2 ? (n => TU.nm(n.m, D.lv)) : null, combo: M.combo }); } }
    if (M.m == 'learn') { $('staff').classList.remove('on'); }
    if (M.kind == 'fing' && M.cur) UI.staff($('staff').querySelector('canvas'), { ns: [{ m: M.cur, t: 0, d: 2 }], t: 0, i: 0, ppb: 62, lab: null, combo: 0 });
    const mt = $('meter'); if (mt.classList.contains('on')) { const G = IN.G, vn = clamp(P.v / 50), lo = .2 + .18 * vn, hi = .62 + .3 * vn, map = p => clamp((p - .08) / .9) * 100; mt.querySelector('.gz').style.top = map(lo) + '%'; mt.querySelector('.gz').style.height = (map(hi) - map(lo)) + '%'; mt.querySelector('.pk').style.top = `calc(${map(P.p)}% - 2px)`; }
    if (P.warn == 'end') { P.warn = ''; UI.toast('활 끝이에요 — 반대로 끌어요'); } if (P.inst == 'violin' && P.on && P.q && D.lv > 0 && M.m != 'peek' && !IN.ghostOn()) { M.qt = (M.qt || 0) + dt; if (M.qt > .6) { M.qt = -2; UI.toast(P.q > 0 ? '끽끽! 활을 살짝 덜 눌러요(위로)' : '쉬익~ 활을 조금 더 눌러요(아래로)', 1600); } } else if (M.qt > 0) M.qt = 0; }
  guideTick(); }
export const at = () => target();
/* ---------- 혼자 연주: 노래 없이 마음대로. 바이올린은 활로 켜기 / 손가락으로 뜯기, 메트로놈 켜고 끄기와 빠르기 ---------- */
const FREE_T = () => P.inst == 'sax' ? IN.sbOn() && P.touch ? '음 칸을 누르면 바로 소리' : '키를 누르고 불기를 꾹' : P.pz ? '줄을 톡 — 손가락으로 뜯어요' : IN.boardOn() ? '칸 짚고 문지르기' : '손가락 자리를 누르고 활을 좌우로';
export function free(o = {}) { const sax = P.inst == 'sax', f = D.set.free ||= { pz: 0, bpm: 80 }; begin({ input: 1, split: 1 }); P.tp = 1; /* 혼자 연주에서만 몸통 톡 = 줄 뜯기(배우기·노래에선 톡 = 활이 알아서) */ P.pz = sax ? 0 : f.pz ? 1 : 0;
  if (sax) IN.SXB.setWin(f.sw || 60); setM({ m: 'free', met: !!o.met, bpm: clamp(f.bpm | 0 || 80, 40, 208), nb: 0, beat: 0, ticks: 0, lastM: -1 }); freeHud(); title('혼자 연주', FREE_T()); D.at = { m: 'free', inst: P.inst }; save(); }
function freeHud() { const sax = P.inst == 'sax'; hud({ on: 1, tools: 1, keys: sax, blow: sax, meter: !sax && D.lv > 0 && !P.pz }); freeTools(); place(); }
function freeTools() { const sax = P.inst == 'sax', T = $('tools'), f = D.set.free;
  T.innerHTML = (sax ? '' : `<button class="bt sm ${P.pz ? '' : 'on'}" data-f="bow">${svg('bow', 18)}활로 켜기</button><button class="bt sm ${P.pz ? 'on' : ''}" data-f="pz">${svg('pluck', 18)}손가락 뜯기</button>`)
    + `<span class="grp${M.met ? ' mon' : ''}"><button class="bt sm ${M.met ? 'on' : ''}" data-f="met" id="fmet">${svg('metro', 18)}메트로놈</button><button class="bt sm ic" data-f="dn" aria-label="느리게">${svg('dn', 18)}</button><b class="bpm" id="fbpm">${M.bpm}<small>빠르기</small></b><button class="bt sm ic" data-f="up" aria-label="빠르게">${svg('up', 18)}</button></span>`; T.classList.add('fz');
  T.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { A.on(); const k = b.dataset.f;
    if (k == 'bow' || k == 'pz') { P.pz = f.pz = k == 'pz' ? 1 : 0; IN.reset(); title('혼자 연주', FREE_T()); freeHud(); }
    else if (k == 'met') { M.met = !M.met; M.nb = 0; M.beat = 0; freeTools(); place(); }
    else { M.bpm = f.bpm = clamp(M.bpm + (k == 'up' ? 4 : -4), 40, 208); $('fbpm').firstChild.textContent = M.bpm; }
    save(); }); }
function freeTick(dt) {
  if (P.inst == 'sax' && IN.sbOn() && D.set.free.sw != IN.SXB.SB.win) { D.set.free.sw = IN.SXB.SB.win; save(); }   /* 고른 창(낮은 음·높은 음)은 다음에도 */
  if (P.on && P.m != M.lastM) { M.lastM = P.m; title('혼자 연주', `지금 ${TU.nm(P.m, Math.max(1, D.lv))}${P.inst == 'violin' ? ' · ' + fingTxt(P.m) : ''}`); }
  /* 메트로놈: 소리 시계로 조금 앞서 예약해 박이 흔들리지 않게. 첫 박은 높은 소리 */
  if (M.met && A.ready()) { const t = A.now(); if (!M.nb || M.nb < t - .25) M.nb = t + .06; while (M.nb < t + .12) { const hi = M.beat % 4 == 0; A.fx.tick(hi, M.nb - t); later(() => { const b = $('fmet'); if (!b) return; b.classList.add('tk'); b.classList.toggle('hi', hi); setTimeout(() => b.classList.remove('tk', 'hi'), 120); }, Math.max(0, (M.nb - t) * 1000)); M.beat++; M.ticks++; M.nb += 60 / M.bpm; } } }
