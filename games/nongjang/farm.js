// 농장 상태와 하루하루. 화면 없이 돈다(시험기가 여러 해를 돌려 본다). 손으로 한 일은 여기 함수로 기록된다
import { DAY0, MON, YEAR, cal, doy, tempAt, G, CROP, CROPS, bedSpots, PADDY, paddySpots, APPLE, ANIMAL, RECIPE, SHOP, ADS, WAGE, BANK, LV } from './data.js';
import { R, pay, newBook, newMarket, marketDay, sell, put, take, have, spoil, monthly, claim, quote, CH } from './econ.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const RAIN = [6, 6, 7, 8, 9, 10, 16, 14, 9, 6, 8, 7]; // 달마다 비·눈 오는 날 어림(게임 날씨용)
const milkCurve = (() => { const f = t => (t / 45) ** .22 * Math.exp(-.0021 * t); let s = 0; for (let t = 1; t <= 305; t++) s += f(t); const k = 305 / s; return t => f(t) * k; })();
/* 밀: 10월 중순에 뿌리면 6월 10일께 익도록 쌓이는 따뜻함(속값) */
const WHU = (() => { let s = 0; for (let d = doy(10, 15); d < YEAR + doy(6, 10); d++) s += Math.max(0, tempAt(d % YEAR) - 3); return s; })();

export function newFarm({ lv = 1, mode = 'free', seed = 7, d = DAY0, cash = 500000 } = {}) {
  const S = { v: 1, lv, mode, d, rs: seed | 0, book: newBook(cash), W: { k: 'sun', dry: 0, hit: 0, drought: 0, ev: '' }, fest: [], req: [], rib: [], seen: {}, help: {}, news: [],
    beds: Array.from({ length: 18 }, (_, i) => ({ i, own: i < 9 ? 1 : 0, h: 0, st: 'grass', comp: 0, wet: .5, weeds: 0, c: null })),
    paddy: [{ st: 'dry', wet: 0, lev: 0, c: null }], tray: null, rseed: 0,
    trees: Array.from({ length: 4 }, () => ({ fr: 0, got: 0, yr: -1 })),
    hens: { n: 6, eggs: 0 }, cows: lv ? [] : [{ milk: 14, t: 60 }], calf: 0, sheep: [{ wool: 1.4 }, { wool: 1.9 }], pigs: [{}], comp: 4, byp: 0, hives: [{ honey: 0, frames: 0 }, { honey: 0, frames: 0 }], acacia: 25,
    feed: { hen: 8, cow: 8, sheep: 8, pig: 8, hive: 30 }, inv: {}, mach: {}, ins: null, ads: 0, mach0: {},
    st: { made: {}, sold: {}, rev: {}, rot: {}, byCh: {}, hv: 0, cost: {} }, log: [] };
  S.mk = newMarket(S); for (let i = Math.min(30, d); i > 0; i--) { S.d = d - i; marketDay(S); } S.d = d; addFest(S); return S; // 첫날부터 값 그래프가 비지 않게 지난 30일 장터를 미리 돌린다
}
const DAYS_LEFT = (S, c) => c.days ? c.days : 100;
export const owned = S => S.beds.filter(b => b.own);
/* ---------- 해마다 서는 잔치(게임 달력) ---------- */
export function addFest(S) { const y0 = Math.floor(S.d / YEAR) * YEAR; S.fest = [
  { id: 'seol', n: '설 장', g: 'apple', a: doy(1, 25), b: doy(1, 29), k: .5 }, { id: 'ddal', n: '딸기 잔치', g: 'strawberry', a: doy(5, 8), b: doy(5, 14), k: 1 },
  { id: 'chu', n: '추석 장', g: 'apple', a: doy(9, 16), b: doy(9, 22), k: .6 }, { id: 'chu2', n: '추석 장', g: 'ssal', a: doy(9, 16), b: doy(9, 22), k: .4 },
  { id: 'fair', n: '가을 품평회', g: 'cabbage', a: doy(10, 25), b: doy(10, 25), k: 0 }]; S.fy = y0; }

/* ---------- 돈 쓰기(모자라면 못 한다) ---------- */
export const spend = (S, a, cat, o) => a <= 0 || pay(S, -a, cat, o) != null;
const cost = (S, cat, a) => { S.st.cost[cat] = (S.st.cost[cat] || 0) + a; };
export const helpCost = (S, k) => LV[S.lv].wage ? WAGE[k] : 0;

/* ---------- 밭 일 ---------- */
export const inWin = (k, o) => CROP[k].win.some(([a, b]) => o >= a && o <= b), inBest = (k, o) => CROP[k].best.some(([a, b]) => o >= a && o <= b);
export function till(S, i) { const b = S.beds[i]; if (!b.own || b.c) return 0; b.st = 'soil'; b.weeds = 0; return 1; }
export function compost(S, i) { const b = S.beds[i]; if (!b.own || b.st == 'grass') return 0; if (S.comp >= 1) S.comp--; else if (!spend(S, 3000, '거름')) return 0; else cost(S, '거름', 3000); b.comp = Math.min(1.2, b.comp + .7); return 1; }
export const plantCost = (k, n) => CROP[k].how == 'jul' ? CROP[k].cost : CROP[k].cost * n * (CROP[k].per || 1);
export function plant(S, i, k, mask, o = {}) { // mask: 심은 자리(1/0). o.dep=심은 깊이(cm), o.per=한 구멍 알 수
  const b = S.beds[i], c = CROP[k]; if (!b.own || b.st != 'soil' || b.c) return 0; const n = mask.reduce((s, v) => s + v, 0); if (!n) return 0;
  const pc = plantCost(k, n); if (!spend(S, pc, c.how == 'mo' ? '모종' : '씨앗', { g: k, q: n })) return 0; cost(S, k, pc);
  const t = cal(S.d), ok = inWin(k, t.o), best = inBest(k, t.o);
  b.c = { k, d0: S.d, p: 0, n: mask.slice(), m: n, qa: 0, qn: 0, pk: 0, nx: 0, dmg: 1, fit: best ? 1 : ok ? .9 : .65, dep: o.dep ?? null, thin: c.keep ? 0 : 1, stake: c.stake ? 0 : 1, hu: 0, fl: 0, out: 0, house: b.h };
  b.st = 'crop'; return 1; }
export function water(S, i) { const b = S.beds[i]; if (!b.own) return 0; b.wet = 1; return 1; }
export function weed(S, i, n = 99) { const b = S.beds[i]; const k = Math.min(n, b.weeds); b.weeds -= k; return k; }
export function thin(S, i) { const b = S.beds[i]; if (b.c) b.c.thin = 1; return 1; }
export function stake(S, i) { const b = S.beds[i]; if (b.c) b.c.stake = 1; return 1; }
const qual = c => { const a = c.qn ? c.qa / c.qn : .7; const s = a * c.fit * (c.thin ? 1 : .8) * (c.stake ? 1 : .85); return s > .82 ? 3 : s > .6 ? 2 : 1; };
const pol = (S, b, k) => { const w = CROP[k].pol || 0; if (!w) return 1; const bee = S.hives.length > 0; return b.h ? (S.houseBee ? 1 : .25) : 1 - w * (bee ? 0 : .35); };
const yieldOf = (S, b) => { const c = b.c, C = CROP[c.k]; return C.y * (.55 + .45 * Math.min(1, b.compAt ?? b.comp)) * c.dmg * pol(S, b, c.k); };
export function ready(S, b) { const c = b.c; if (!c) return 0; const C = CROP[c.k]; if (C.picks || C.pick) return c.p >= 1 && S.d >= c.nx ? 1 : 0; return c.p >= 1 ? 1 : 0; }
export function harvest(S, i, frac = 1) { // frac: 거둔 몫(손으로 다 못 따면 일부)
  const b = S.beds[i], c = b.c; if (!c || !ready(S, b)) return null; const C = CROP[c.k]; const q = qual(c); let amt = c.m * yieldOf(S, b) * frac;
  if (C.k == 'corn' || c.k == 'corn') { const over = c.p - 1.25; if (over > 0) amt *= Math.max(.5, 1 - over); }
  amt = Math.round(amt * 100) / 100; put(S, C.g, amt, q); c.out += amt; S.st.hv++;
  if (C.picks || C.pick) { c.pk++; c.nx = S.d + C.pick; const end = C.picks ? c.pk >= C.picks : (C.straw ? (b.h ? cal(S.d).o > doy(5, 5) && cal(S.d).o < doy(9, 1) : cal(S.d).o > doy(6, 30)) : cal(S.d).o > C.until); if (end) { b.c = null; b.st = 'done'; b.comp *= .4; } }
  else { b.c = null; b.st = 'done'; b.comp *= .4; if (c.k == 'wheat') S.straw = (S.straw || 0) + 1; }
  return { g: C.g, q: amt, qual: q };
}
/* ---------- 논 ---------- */
export function seedSelect(S, kg = 1) { S.rseed = Math.max(S.rseed, kg); return 1; } // 소금물 가리기를 마친 볍씨
export function sowTray(S) { if (S.tray || !S.rseed) return 0; S.tray = { d0: S.d }; S.rseed = 0; return 1; }
export const trayReady = S => S.tray && S.d - S.tray.d0 >= 30;
export function plow(S, j) { const p = S.paddy[j]; if (!p || p.c) return 0; p.st = 'plowed'; return 1; }
export function flood(S, j) { const p = S.paddy[j]; if (!p || p.st == 'dry') return 0; p.wet = 1; if (p.st == 'plowed') p.st = 'wet'; return 1; }
export function level(S, j) { const p = S.paddy[j]; if (!p || p.st != 'wet') return 0; p.lev = 1; return 1; }
export function transplant(S, j, mask) { const p = S.paddy[j]; if (!p || p.st != 'wet' || !trayReady(S)) return 0; const n = mask.reduce((s, v) => s + v, 0); if (!n) return 0; const o = cal(S.d).o, ok = o >= PADDY.trans[0] - 10 && o <= PADDY.trans[1] + 10;
  p.c = { d0: S.d, n: mask.slice(), m: n, p: 0, head: 0, qa: 0, qn: 0, fit: ok ? 1 : .7, dmg: 1 }; p.st = 'grow'; S.tray = null; return 1; }
export const riceReady = p => p.c && p.c.head && p.c.p >= 1;
export function reap(S, j) { const p = S.paddy[j]; if (!riceReady(p)) return null; const c = p.c, a = c.qn ? c.qa / c.qn : .7, q = a * c.fit > .82 ? 3 : a * c.fit > .6 ? 2 : 1; const amt = Math.round(c.m * PADDY.y * (.6 + .4 * p.lev) * c.dmg * (j ? 6 : 1) * 100) / 100; p.c = null; p.st = 'cut'; p.lev = 0; S.bundles = (S.bundles || 0) + amt; S.bq = q; S.straw = (S.straw || 0) + 1; return { q: amt, qual: q }; }
export function thresh(S) { const a = S.bundles || 0; if (!a) return 0; put(S, 'rice', a, S.bq || 2); S.bundles = 0; S.rseed += Math.min(1, a * .05); return a; }
/* ---------- 사과나무: 해마다 꽃 → 열매 → 따기 ---------- */
export const appleReady = (S, t) => { const o = cal(S.d).o; return t.fr > 0 && o >= APPLE.ripe && o <= APPLE.ripe + 35; };
export function pickApples(S, i, n = 999) { const t = S.trees[i]; if (!appleReady(S, t)) return 0; const k = Math.min(n, t.fr); t.fr -= k; t.got += k; put(S, 'apple', k, t.q || 2); return k; }
/* ---------- 가축 ---------- */
export const feedCost = (S, a) => ANIMAL[a].feed * (a == 'hen' ? S.hens.n : (S[{ cow: 'cows', sheep: 'sheep', pig: 'pigs', hive: 'hives' }[a]] || []).length);
export function feedUp(S, a, days = 10) { const need = Math.max(0, days - S.feed[a]); if (!need) return 1; let c = Math.round(feedCost(S, a) * need * (S.fi || 1)); if (a == 'pig') { const use = Math.min(S.byp, need * S.pigs.length); S.byp -= use; c = Math.round(c * (1 - use / Math.max(1, need * S.pigs.length))); } if (!spend(S, c, '먹이')) return 0; cost(S, '먹이', c); S.feed[a] = days; return 1; }
export function eggs(S, n = 999) { const k = Math.min(n, Math.floor(S.hens.eggs)); S.hens.eggs -= k; put(S, 'egg', k, 3); return k; }
export function milk(S, ci, L = 999) { const c = S.cows[ci]; if (!c) return 0; const k = Math.min(L, c.milk); c.milk -= k; put(S, 'milk', Math.round(k * 10) / 10, 3); return k; }
export function shear(S, i) { const s = S.sheep[i]; if (!s || s.wool < .8) return 0; const k = Math.round(s.wool * 10) / 10; s.wool = .1; put(S, 'wool', k, 2); return k; }
export function honey(S, i) { const h = S.hives[i]; if (!h || h.honey < .5) return 0; const k = Math.round(h.honey * 10) / 10; h.honey = 0; put(S, 'honey', k, 3); return k; }
export function takeComp(S, n = 99) { const k = Math.min(n, Math.floor(S.compBox || 0)); S.compBox -= k; S.comp += k; return k; }
/* ---------- 가공 ---------- */
export function canMake(S, r, times = 1) { const R0 = RECIPE[r]; for (const g in R0.in) if (have(S, g) + 1e-9 < R0.in[g] * times) return 0; return S.book.cash >= R0.buy * times; }
export function make(S, r, times = 1) { const R0 = RECIPE[r]; if (!canMake(S, r, times)) return null; let qs = 0, n = 0; for (const g in R0.in) { const q = take(S, g, R0.in[g] * times); qs += q; n++; } if (R0.buy) { pay(S, -R0.buy * times, '재료', { g: r }); cost(S, '재료', R0.buy * times); } const ql = Math.max(1, Math.min(3, Math.round(qs / n))); for (const g in R0.out) put(S, g, Math.round(R0.out[g] * times * 100) / 100, ql); S.byp += times * (r == 'cheese' ? 3 : r == 'tofu' ? 2 : r == 'flour' || r == 'ssal' ? .5 : 0); return { out: R0.out, times, ql }; }
/* ---------- 가게 ---------- */
export function buy(S, k) { const s = SHOP[k]; if (!s) return 0; if (k == 'land') { const L = S.beds.filter(b => !b.own && !b.h); if (!L.length) return 0; if (!spend(S, s.p, '땅')) return 0; L.slice(0, 9).forEach(b => b.own = 1); return 1; }
  if (S.mach[k]) return 0; if (!spend(S, s.p, '기계', { g: k })) return 0; S.mach[k] = S.d; S.mach0[k] = { d: S.d, p: s.p, gain: 0 };
  if (k == 'house') for (let i = 0; i < 4; i++) S.beds.push({ i: S.beds.length, own: 1, h: 1, st: 'soil', comp: .6, wet: .6, weeds: 0, c: null }); return 1; }
export function buyAnimal(S, a) { const A = ANIMAL[a]; if (!spend(S, A.buy, '동물', { g: a })) return 0; if (a == 'hen') S.hens.n++; if (a == 'cow') S.cows.push({ milk: 0, t: 0 }); if (a == 'sheep') S.sheep.push({ wool: .2 }); if (a == 'pig') S.pigs.push({}); if (a == 'hive') S.hives.push({ honey: 0, frames: 0 }); S.feed[a] = Math.max(S.feed[a], 3); return 1; }
export function advertise(S, k) { const a = ADS[k]; if (!spend(S, a.p, '광고')) return 0; S.ads = Math.max(S.ads, a.k); S.adsN = a.days; return 1; }
/* ---------- 부탁 ---------- */
const ASK = [[['lettuce', 6], ['egg', 12], ['milk', 5], ['strawberry', 1]], [['corn', 6], ['tomato', 2], ['potato', 3], ['egg', 12], ['honey', 1]], [['cabbage', 3], ['apple', 6], ['ssal', 2], ['bean', 1], ['tofu', 4]], [['cheese', .5], ['jam', 2], ['bread', 3], ['egg', 10], ['yarn', 2]]];
export const WHO = [['빵집 할머니', 0], ['이장님', 1], ['꼬마 민지', 2], ['식당 사장님', 3]];
export function newReq(S) { const c = cal(S.d), L = ASK[c.s], r = L[Math.floor(R(S) * L.length)], w = WHO[Math.floor(R(S) * WHO.length)]; if (S.req.some(q => q.g == r[0])) return null; const q = { id: S.d + r[0], g: r[0], q: r[1], who: w[0], wi: w[1], to: S.d + 18 }; S.req.push(q); return q; }
export function fill(S, id) { const q = S.req.find(r => r.id == id); if (!q || have(S, q.g) + 1e-9 < q.q) return null; const ql = take(S, q.g, q.q); const o = quote(S, q.g, q.q, 'req', ql); pay(S, o.tot, '부탁 보상', { g: q.g, q: q.q }); S.req = S.req.filter(r => r != q); S.heart = (S.heart || 0) + 1; return o.tot; }
/* ---------- 하루 ---------- */
export function weatherDay(S) { const c = cal(S.d), lv = LV[S.lv], W = S.W; W.hit = 0; let p = RAIN[c.m - 1] / 30; if (W.drought > 0) { p *= .12; W.drought--; }
  if (lv.bad && c.m >= 6 && c.m <= 9 && c.d == 1 && W.drought <= 0 && R(S) < .22 * lv.bad) { W.drought = 18 + Math.floor(R(S) * 14); S.news.push(['drought', S.d]); }
  const r = R(S); W.k = r < p ? (c.s == 3 ? 'snow' : 'rain') : r < p + .25 ? 'cloud' : 'sun'; if (W.k == 'sun' || W.k == 'cloud') W.dry++; else W.dry = 0;
  W.leaf = c.s == 1 && W.dry > 8 ? Math.min(.5, Math.max(W.leaf || 0, (W.dry - 8) * .035)) : (W.leaf || 0) * .965;
  let ev = ''; if (lv.bad && (c.m == 8 || c.m == 9) && R(S) < .012 * lv.bad) { W.k = 'storm'; ev = 'typhoon'; W.hit = .75; } else if (lv.bad && (c.m == 5 || c.m == 6) && R(S) < .004 * lv.bad) { ev = 'hail'; W.hit = .85; }
  W.ev = ev; return ev; }
export function day(S) {
  S.d++; const c = cal(S.d), lv = LV[S.lv], E = []; if (c.o == 0) addFest(S);
  if (c.o == 0 && lv.bad) { const f0 = S.fi || 1; S.fi = clamp(f0 * (.9 + R(S) * .24) * (R(S) < .15 ? 1.3 : 1), .8, 1.6); if (S.fi > f0 * 1.12) E.push({ t: 'feedUp', v: S.fi }); } // 사료값: 해마다 바뀐다(곡물값)
  const T = tempAt(c.o), ev = weatherDay(S), rain = S.W.k == 'rain' || S.W.k == 'storm' || S.W.k == 'snow';
  if (ev) E.push({ t: ev });
  marketDay(S);
  const evap = c.s == 1 ? .085 : c.s == 3 ? .02 : .05; let lost = 0;
  for (const b of S.beds) { if (!b.own) continue; b.wet = clamp(b.wet - evap * (b.h ? .8 : 1) + (rain && !b.h ? .7 : 0)); if (S.mach.sprinkler && !b.h) b.wet = Math.max(b.wet, .7); if (b.h) b.wet = Math.max(b.wet, .3);
    const c0 = b.c; if (!c0) { if (b.st == 'done' && c.s != 3 && R(S) < .02) b.st = 'grass'; continue; } const C = CROP[c0.k], t = T + (b.h ? 12 : 0);
    if (T > 10 && !b.h && R(S) < .28) b.weeds = Math.min(12, b.weeds + 1);
    const fT = t < C.T[0] ? 0 : t < C.T[1] ? (t - C.T[0]) / (C.T[1] - C.T[0]) : t <= C.T[2] ? 1 : Math.max(.35, 1 - (t - C.T[2]) / 10), fW = b.wet < .3 ? .3 + b.wet * 2.3 : 1, fG = 1 - Math.min(.5, b.weeds * .045);
    if (c0.p < 1.4) { c0.qa += fW * fG * (.75 + .25 * Math.min(1, b.comp)); c0.qn++; }
    if (C.wheat) { c0.hu += Math.max(0, t - 3) * fW; c0.p = c0.hu / WHU; }
    else if (C.straw) { // 딸기: 뿌리내리기 → 겨울잠 → 꽃(따뜻해지면) → 35~40일 뒤 익음(사실 C5.0)
      if (!c0.fl) { c0.p = Math.min(.7, c0.p + fT * fW / 45 * .7); if (c0.p >= .7 && t >= 13 && (b.h ? c.o > doy(10, 1) || c.o < doy(5, 1) : c.o > doy(3, 25) && c.o < doy(7, 1))) c0.fl = S.d; }
      else c0.p = Math.min(1, .7 + (S.d - c0.fl) / 37 * .3); }
    else c0.p += fT * fW * fG / C.days * c0.fit ** .3;
    if (ev && !b.h && ['corn', 'tomato', 'bean'].includes(c0.k)) { const was = c0.dmg; c0.dmg *= S.W.hit; lost += (was - c0.dmg) * c0.m * C.y * G[C.g].b; }
    if (ready(S, b) && !c0.told) { c0.told = 1; E.push({ t: 'ready', i: b.i }); } }
  for (const [j, p] of S.paddy.entries()) { p.wet = clamp(p.wet - (c.s == 1 ? .06 : .03) + (rain ? .5 : 0)); const q = p.c; if (!q) continue; const fW = p.wet > .4 ? 1 : .4 + p.wet * 1.5, fT = T < 13 ? 0 : T < 20 ? (T - 13) / 7 : 1;
    if (!q.head) { q.p += fT * fW / 75; if (q.p >= 1 && c.o >= PADDY.head - 8) { q.head = S.d; q.p = 0; E.push({ t: 'head', j }); } } else q.p += fW * (T > 13 ? 1 : .5) / PADDY.ripe; q.qa += fW; q.qn++;
    if (ev == 'typhoon' && q.head) { const was = q.dmg; q.dmg *= .8; lost += (was - q.dmg) * q.m * PADDY.y * G.rice.b * (j ? 6 : 1); } }
  // 사과나무
  for (const t of S.trees) { const y = Math.floor(S.d / YEAR); if (c.o == APPLE.bloom + 12 && t.yr != y) { t.yr = y; t.fr = Math.round(APPLE.y * (S.hives.length ? 1 : .75) * (.85 + R(S) * .3)); t.got = 0; t.q = S.hives.length ? 3 : 2; } if (ev && t.fr && c.o > APPLE.bloom) { const k = Math.round(t.fr * (1 - S.W.hit)); t.fr -= k; lost += k * G.apple.b; } if (c.o == APPLE.ripe + 36 && t.fr) { E.push({ t: 'drop', n: t.fr }); t.fr = 0; } }
  if (lost > 0) { const a = claim(S, lost); E.push({ t: 'lost', v: Math.round(lost), ins: a }); }
  // 동물: 먹이가 있으면 낸다. 굶어도 죽지 않는다(내는 것만 멈춘다)
  const fed = a => { if (S.mach.feeder && S.feed[a] < 2) feedUp(S, a, 6); if (S.feed[a] > 0) { S.feed[a] = Math.max(0, S.feed[a] - 1); return 1; } return 0; };
  if (S.hens.n && fed('hen')) S.hens.eggs = Math.min(S.hens.n * 6, S.hens.eggs + S.hens.n * .9 * (c.s == 3 ? .85 : 1));
  if (S.cows.length) { const f = fed('cow'); for (const w of S.cows) { w.t++; if (w.t > ANIMAL.cow.lact + ANIMAL.cow.dry) { w.t = 0; S.calf++; E.push({ t: 'calf' }); pay(S, 300000, '송아지'); } if (w.t <= ANIMAL.cow.lact && f) { const m = ANIMAL.cow.milk * milkCurve(w.t) * (S.mach.milker ? 1.13 : 1); w.milk = Math.min(m * 2, w.milk + m); if (S.mach.milker) { const k = Math.floor(w.milk); w.milk -= k; put(S, 'milk', k, 3); } } } }
  if (S.sheep.length) { const f = c.s == 3 ? fed('sheep') : 1; if (f) for (const s of S.sheep) s.wool = Math.min(4.5, s.wool + 3 / 360); }
  if (S.pigs.length) { if (S.byp >= S.pigs.length && S.feed.pig < 1) { S.byp -= S.pigs.length; S.feed.pig = 1; } if (fed('pig')) S.compBox = Math.min(30, (S.compBox || 0) + S.pigs.length * ANIMAL.pig.comp); }
  if (S.hives.length) { if (c.o == doy(5, 2)) S.acacia = S.lv && R(S) < .2 ? 4 + R(S) * 4 : 15 + R(S) * 28; if (c.o >= doy(5, 3) && c.o <= doy(5, 26)) for (const h of S.hives) h.honey = Math.min(60, h.honey + S.acacia / 24); if (fed('hive')) 0; }
  // 창고에서 상하는 것
  for (const [g, q] of spoil(S)) E.push({ t: 'rot', g, q });
  if (c.d == 1) monthly(S);
  if (S.adsN && c.d % 5 == 2) { S.adsN--; if (!S.adsN) S.ads = 0; }
  if (S.mach.truck) { for (const g of ['lettuce', 'tomato', 'corn', 'strawberry', 'egg', 'bread', 'tofu']) { const h = have(S, g); if (h > 0 && S.auto?.truck) sell(S, g, h, 'local'); } }
  if (c.d % 12 == 3 && S.req.length < 2 && S.lv >= 0) { const q = newReq(S); if (q) E.push({ t: 'req', r: q }); }
  S.req = S.req.filter(q => q.to > S.d);
  return E;
}
export const isMarket = S => cal(S.d).d % 5 == 2; // 2·7일 장(오일장)
export const dayN = (S, n) => { const E = []; for (let i = 0; i < n; i++) E.push(...day(S)); return E; };
