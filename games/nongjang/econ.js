// 장터·은행·장부. 화면과 상관없는 계산만 있다(node 에서도 돈다). 돈은 반드시 pay() 를 거친다 → 돈이 저절로 생기거나 사라지지 않는다
import { G, SELLABLE, MID, LOCAL, STALL, BANK, LV, cal, MON, YEAR, doy } from './data.js';
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const R = S => { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = S.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const won = v => Math.round(v).toLocaleString('ko-KR');
/* 다른 농가가 심는 달(값을 보고 얼마나 심을지 정하는 때) */
const PLANT = { lettuce: 3, cabbage: 8, potato: 3, corn: 4, strawberry: 9, tomato: 4, bean: 6, wheat: 10, rice: 5, apple: 3 };

/* ---------- 장부: 계정 셋(가진 돈 cash, 맡긴 돈 dep, 빌린 돈 loan). 바깥과 오간 돈만 '번 돈·쓴 돈' ---------- */
export const newBook = cash => ({ cash, dep: 0, loan: 0, start: cash, ext: 0, mon: {}, last: [] });
const mkey = d => Math.floor(d / MON);
export function pay(S, a, cat, o = {}) { // a>0 들어옴, a<0 나감. 바깥 돈
  a = Math.round(a); if (!a) return 0; const B = S.book; if (a < 0 && B.cash + a < 0) return null; B.cash += a; B.ext += a;
  const m = B.mon[mkey(S.d)] ||= { i: {}, o: {} }; const k = a > 0 ? 'i' : 'o'; m[k][cat] = (m[k][cat] || 0) + Math.abs(a);
  B.last.unshift([S.d, cat, a, o.g || '', o.q || 0]); if (B.last.length > 120) B.last.length = 120; return a; }
const move = (S, from, to, a) => { const B = S.book; a = Math.round(a); if (a <= 0 || B[from] < a) return 0; B[from] -= a; B[to] += a; B.last.unshift([S.d, to == 'dep' ? '저축' : '찾기', 0, '', a]); return a; };
export const worth = S => S.book.cash + S.book.dep - S.book.loan;
export const checkBook = S => { const B = S.book; return Math.abs(B.cash + B.dep - B.loan - (B.start + B.ext)) < 1e-6 && B.cash >= 0 && B.dep >= 0 && B.loan >= 0 && [B.cash, B.dep, B.loan].every(Number.isFinite); };

/* ---------- 장터 ---------- */
export function newMarket(S) { const M = {}, m = Math.floor(cal(S.d).o / MON); for (const g of SELLABLE) M[g] = { P: G[g].b * clamp((G[g].mo[m] / G[g].sup[m]) ** G[g].k, .35, 3), A: 1, ps: 0, wx: 1, h: [], y: [] }; return M; } // 첫 값은 그 달의 제철 값에서 시작한다
const fest = (S, g, o) => { let f = 0; for (const e of S.fest || []) if (e.g == g && o >= e.a && o <= e.b) f += e.k; return f; };
export const demand = (S, g, o = cal(S.d).o) => { const m = Math.floor(o / MON); return G[g].D * G[g].mo[m] * (1 + fest(S, g, o)); };
export const npcSupply = (S, g, o = cal(S.d).o) => { const q = S.mk[g], m = Math.floor(o / MON); return G[g].D * G[g].sup[m] * q.A * q.wx; };
const target = (S, g, extra = 0) => { const q = S.mk[g], s = npcSupply(S, g) + q.ps + extra; return G[g].b * clamp((demand(S, g) / Math.max(1e-3, s)) ** G[g].k, .35, 3); };
export function marketDay(S) {
  const c = cal(S.d), lv = LV[S.lv], rain = S.W.k == 'rain' || S.W.k == 'storm';
  for (const g of SELLABLE) { const q = S.mk[g], b = G[g].b;
    // 날씨가 다른 농가 공급에 주는 영향: 가뭄이면 잎채소가 줄고(사실 E3), 비 오는 날엔 상추를 못 낸다(사실 E2.1)
    let wx = 1; if (['lettuce', 'cabbage', 'corn', 'bean', 'tomato'].includes(g)) wx = 1 - (S.W.leaf || 0) * (g == 'lettuce' || g == 'cabbage' ? 1 : .5); if (g == 'lettuce' && rain) wx *= .8; if (S.W.hit && ['apple', 'rice', 'corn', 'tomato'].includes(g)) wx *= S.W.hit; q.wx += ((lv.bad ? wx : 1) - q.wx) * .25;
    if (c.d == 1 && c.m == PLANT[g] && lv.cob) { const r = q.r ?? 1; q.A = clamp(1 + lv.cob * 2.2 * (r - 1) + (R(S) - .5) * .2, .55, 1.8); }
    if (c.d == 1 && c.m == PLANT[g] && !lv.cob) q.A = 1;
    const t = target(S, g); q.P += (t - q.P) * .35; q.P = clamp(q.P, .3 * b, 3 * b); q.ps *= .55; q.p0 = q.ps;
    q.h.push(Math.round(q.P)); if (q.h.length > YEAR) q.h.shift(); const m = Math.floor(c.o / MON), nor = b * clamp((G[g].mo[m] / G[g].sup[m]) ** G[g].k, .35, 3); q.acc = (q.acc || 0) + q.P / nor; q.n = (q.n || 0) + 1; q.r = (q.r ?? 1) + (q.P / nor - (q.r ?? 1)) / 150;
    if (c.o == YEAR - 1) { q.y.push(q.acc / q.n); if (q.y.length > 12) q.y.shift(); q.acc = 0; q.n = 0; } }
}
/* 팔 때 값: 한 개씩 더 내놓을수록 값이 내려간다(공급이 늘면 값이 떨어진다) */
export const CH = { mid: { n: '중간 상인', k: MID }, local: { n: '로컬푸드 직매장', k: LOCAL }, stall: { n: '오일장 내 가게', k: 1 }, kid: { n: '장터', k: .75 }, req: { n: '부탁', k: 1.3 } };
export function quote(S, g, q, ch = 'mid', qual = 1) {
  const M = S.mk[g], base = npcSupply(S, g) + (M.p0 ?? M.ps), x0 = Math.max(0, M.ps - (M.p0 ?? M.ps)), k = G[g].k, n = Math.max(1, Math.ceil(q / Math.max(.5, G[g].D * .05))), dq = q / n; let tot = 0; // 오늘 이미 판 만큼(x0) 값이 내려가 있다
  for (let i = 0; i < n; i++) tot += M.P * (base / (base + x0 + (i + .5) * dq)) ** k * dq;
  const qm = [0, .9, 1, 1.15][Math.round(clamp(qual, 1, 3))]; tot *= CH[ch].k * qm; return { tot: Math.round(tot), unit: q ? tot / q : 0, after: M.P * (base / (base + x0 + q)) ** k, now: M.P * (base / (base + x0)) ** k };
}
/* ---------- 창고: 묶음마다 [양, 들어온 날, 품질] ---------- */
export const have = (S, g) => (S.inv[g] || []).reduce((s, b) => s + b[0], 0);
export const put = (S, g, q, qual = 2) => { if (q <= 0) return; (S.inv[g] ||= []).push([q, S.d, qual]); S.st.made[g] = (S.st.made[g] || 0) + q; };
export function take(S, g, q) { // 오래된 것부터 꺼낸다. 품질 평균을 돌려준다
  const L = S.inv[g] || []; let need = q, qs = 0; while (need > 1e-9 && L.length) { const b = L[0], t = Math.min(b[0], need); b[0] -= t; need -= t; qs += t * b[2]; if (b[0] <= 1e-9) L.shift(); } return need > 1e-6 ? null : qs / q; }
export function sell(S, g, q, ch = 'mid') {
  q = Math.min(q, have(S, g)); if (q <= 0) return null; const qual = take(S, g, q); if (qual == null) return null; const o = quote(S, g, q, ch, qual);
  pay(S, o.tot, '판매', { g, q }); if (ch == 'stall') pay(S, -Math.min(STALL, Math.max(0, S.book.cash)), '자릿세');
  S.mk[g].p0 ??= S.mk[g].ps; S.mk[g].ps += q; S.st.sold[g] = (S.st.sold[g] || 0) + q; S.st.rev[g] = (S.st.rev[g] || 0) + o.tot; S.st.byCh[ch] = (S.st.byCh[ch] || 0) + o.tot; return o;
}
export function sellAt(S, g, q, unit, ch = 'stall') { q = Math.min(q, have(S, g)); if (q <= 0) return null; const qual = take(S, g, q); if (qual == null) return null; const tot = Math.round(unit * q); pay(S, tot, '판매', { g, q }); S.mk[g].p0 ??= S.mk[g].ps; S.mk[g].ps += q; S.st.sold[g] = (S.st.sold[g] || 0) + q; S.st.rev[g] = (S.st.rev[g] || 0) + tot; S.st.byCh[ch] = (S.st.byCh[ch] || 0) + tot; return { tot, qual }; }
export function spoil(S) { const lv = LV[S.lv]; if (!lv.rot) return []; const gone = []; for (const g in S.inv) { const life = G[g].life * (S.mach.cold ? 4 : 1) / lv.rot; S.inv[g] = S.inv[g].filter(b => { if (S.d - b[1] > life) { gone.push([g, b[0]]); S.st.rot[g] = (S.st.rot[g] || 0) + b[0]; return false; } return true; }); } return gone; }

/* ---------- 은행 ---------- */
export const deposit = (S, a) => move(S, 'cash', 'dep', a), withdraw = (S, a) => move(S, 'dep', 'cash', Math.min(a, S.book.dep));
export const loanMax = S => Math.max(0, Math.round((assets(S) * .5 - S.book.loan) / 10000) * 10000);
export function borrow(S, a) { a = Math.min(a, loanMax(S)); if (a <= 0) return 0; S.book.cash += a; S.book.loan += a; S.book.last.unshift([S.d, '대출', 0, '', a]); return a; }
export function repay(S, a) { a = Math.min(a, S.book.loan, S.book.cash); if (a <= 0) return 0; S.book.cash -= a; S.book.loan -= a; S.book.last.unshift([S.d, '갚기', 0, '', a]); return a; }
export const assets = S => 6000000 + (S.beds || []).filter(b => b.own).length * 300000 + Object.keys(S.mach || {}).length * 800000 + (S.cows?.length || 0) * 2000000;
export function monthly(S) { // 달마다: 맡긴 돈엔 이자가 붙고(복리), 빌린 돈엔 이자를 낸다
  const B = S.book, i = Math.round(B.dep * BANK.dep / 12); if (i > 0) { B.dep += i; B.ext += i; const m = B.mon[mkey(S.d)] ||= { i: {}, o: {} }; m.i['예금 이자'] = (m.i['예금 이자'] || 0) + i; B.last.unshift([S.d, '예금 이자', i, '', 0]); }
  const j = Math.round(B.loan * BANK.loan / 12); if (j > 0) { if (B.cash >= j) pay(S, -j, '대출 이자'); else { B.loan += j; B.ext -= j; const m = B.mon[mkey(S.d)] ||= { i: {}, o: {} }; m.o['대출 이자'] = (m.o['대출 이자'] || 0) + j; } } }
export const insValue = S => S.beds.filter(b => b.own).length * 60000 + S.trees.length * 150000 + S.paddy.length * 40000;
export const insPrice = S => Math.round(insValue(S) * BANK.ins * (1 - BANK.gov) / 100) * 100;
export function insure(S) { if (S.ins && S.ins.to > S.d) return 0; const p = insPrice(S); if (pay(S, -p, '보험료') == null) return 0; S.ins = { to: S.d + YEAR, paid: p, got: 0 }; return p; }
export const claim = (S, lost, why) => { if (!S.ins || S.ins.to <= S.d || lost <= 0) return 0; const a = Math.round(lost * BANK.cover); pay(S, a, '보험금'); S.ins.got += a; return a; };
