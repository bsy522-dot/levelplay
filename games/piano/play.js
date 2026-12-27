// 노래 치기 엔진: 노래 시계(박), 기다려 주기·천천히·제 빠르기, 오른손·왼손·두 손, 다른 손은 자동 연주, 구간 반복, 판정, 시간 재기
import * as snd from './snd.js';
import { notes as songNotes, beatLen } from './songs.js';
import { press, release, guide, setPedal } from './kb.js';
import { LN, burst } from './lane.js';
export const PL = { on: 0, s: null, ns: [], mine: [], auto: [], hands: 'R', mode: 'wait', tempo: 1, rate: 1, pos: 0, aB: 0, aT: 0, lastT: 0, srcK: '', ai: 0, gate: null, blocked: 0, end: 0, paused: 0, done: 0, listen: 0, loop: null, st: null, vis: [], meter: [], fin: null, ticks: [], tk: 0, metro: 0 };
const SPD = { wait: 1, slow: .6, real: 1 };
const tickStep = s => s.ts[1] == 8 ? (s.ts[0] % 3 == 0 && s.ts[0] > 3 ? 1.5 : .5) : s.ts[1] == 2 ? 2 : 1;
export const barsOf = (s, end = PL.end) => { const bl = beatLen(s), out = []; let b = s.pk ? s.pk - bl : 0; for (; b < end - 1e-6; b += bl) out.push(Math.max(0, b)); return out; };
/* 노래 시작: o = { hands, mode, tempo, listen, loop:[첫 마디, 끝 마디], from: 이어서 칠 마디, st: 그때까지의 기록 } */
export function start(s, o = {}) {
  Object.assign(PL, { on: 1, s, hands: o.hands || 'R', mode: o.mode || 'wait', listen: !!o.listen, tempo: o.tempo || 1, metro: !!o.metro, paused: 0, done: 0, fin: null, vis: [], meter: [], blocked: 0, gate: null });
  PL.ns = songNotes(s); PL.end = Math.max(...PL.ns.map(n => n.t + n.d));
  const mine = n => !PL.listen && (PL.hands == 'B' || n.h == PL.hands);
  for (const n of PL.ns) { n.my = mine(n); n.st = 0; n.vx = 0; n.sch = 0; }
  PL.mine = PL.ns.filter(n => n.my); PL.auto = PL.ns.filter(n => !n.my);
  PL.rate = s.bpm / 60 * SPD[PL.mode] * PL.tempo;
  const bl = beatLen(s), bars = barsOf(s); PL.bars = bars;
  PL.loop = o.loop ? [bars[o.loop[0]] ?? 0, o.loop[1] + 1 < bars.length ? bars[o.loop[1] + 1] : PL.end] : null;
  PL.st = { hit: 0, wrong: 0, per: 0, good: 0, ok: 0, miss: 0, combo: 0, best: 0, offs: [], total: PL.mine.length };
  const st0 = PL.loop ? PL.loop[0] : o.from ? bars[Math.min(o.from, bars.length - 1)] ?? 0 : 0; PL.from = o.from || 0;
  if (st0 > 0) { for (const n of PL.mine) if (n.t < st0 - 1e-6) n.st = 1; if (!PL.loop && o.st) Object.assign(PL.st, o.st, { offs: (o.st.offs || []).slice(), combo: 0, total: PL.mine.length }); } // 이어서·구간: 앞 마디는 친 것으로(기다려 주기가 첫 음에서 멈추지 않게), 이어서는 기록도 그때 그대로
  restartAt(st0);
  LN.mode = 'song'; LN.notes = PL.ns; LN.bars = bars; LN.blk = null;
  LN.cross = n => { if (!n.my || PL.listen) PL.meter.push({ m: n.m, t: n.t, vis: PL.lastT, snd: n.at ?? null }); if (PL.meter.length > 600) PL.meter.shift(); };
}
/* 시작 자리로: 한 마디 세고(기다려 주기는 바로) 들어감 */
function restartAt(b0) {
  const s = PL.s, bl = beatLen(s), step = tickStep(s), pre = PL.mode == 'wait' && !PL.listen ? 1.5 : Math.max(bl, 2 * step) * (bl < 2 ? 2 : 1);
  for (const n of PL.ns) if (n.t >= b0 - 1e-6) { n.st = 0; n.vx = 0; n.sch = 0; n.at = null; }
  PL.ai = PL.auto.findIndex(n => n.t >= b0 - 1e-6); if (PL.ai < 0) PL.ai = PL.auto.length;
  PL.T0b = b0; PL.pos = b0 - pre; PL.lastT = snd.heard(); PL.srcK = snd.src(); PL.aB = PL.pos; PL.aT = PL.lastT + .35; PL.gate = null; PL.blocked = 0;
  PL.ticks = []; if (PL.mode != 'wait' || PL.listen) for (let b = b0 - pre; b < (PL.metro ? PL.end : b0) - 1e-6; b += step) PL.ticks.push(b); PL.tk = 0; PL.nPre = Math.round(pre / step);
}
const posAt = T => PL.aB + (T - PL.aT) * PL.rate, tAt = b => PL.aT + (b - PL.aB) / PL.rate;
export const pause = v => { if (!PL.on || PL.done) return; if (v && !PL.paused) { PL.pos = Math.min(posAt(PL.lastT), PL.gate ?? 1e9); PL.paused = 1; snd.stopAll(); for (const q of PL.vis) release(q.m); PL.vis = []; for (const n of PL.auto) if (n.sch && n.t > PL.pos) { n.sch = 0; n.at = null; } PL.ai = PL.auto.findIndex(n => !n.sch && n.t >= PL.pos - 1e-6); if (PL.ai < 0) PL.ai = PL.auto.length; } else if (!v && PL.paused) { PL.paused = 0; const T = snd.heard(); PL.lastT = T; PL.aB = PL.pos - .5 * PL.rate; PL.aT = T; } };
export const stop = () => { if (PL.s && PL.s.ped) { snd.pedal(0); setPedal(0); } PL.pk = null; PL.on = 0; LN.mode = 'none'; guide.clear(); for (const q of PL.vis) release(q.m); PL.vis = []; LN.count = ''; };
/* 다른 손(또는 듣기)의 음: 소리를 미리 예약하고, 들리는 순간 건반을 누른다 */
function sched(n, at) { const now = snd.ctxNow(); n.sch = 1; const a = Math.max(at, now); n.at = a; snd.hit(n.m, n.h == 'L' ? .55 : .62, a, 'p'); const dur = Math.max(.08, n.d / PL.rate - .03); snd.up(n.m, a + dur, 'p'); PL.vis.push({ m: n.m, on: a, off: a + dur, h: n.h || 'A', d: 0 }); }
export function frame(dt) {
  if (!PL.on || PL.paused || PL.done) return;
  let T = snd.heard(); if (snd.src() != PL.srcK) { PL.aB = posAt(PL.lastT); PL.aT = T; PL.srcK = snd.src(); } T = Math.max(T, PL.lastT); PL.lastT = T;
  let pos = posAt(T);
  if (PL.mode == 'wait' && !PL.listen) { const g = PL.mine.find(n => n.st == 0); PL.gate = g ? g.t : null; if (PL.gate != null && pos > PL.gate) { pos = PL.gate; PL.blocked = 1; } else PL.blocked = 0; }
  PL.pos = pos; LN.sc = pos; LN.blk = PL.blocked ? PL.gate : null;
  // 세는 소리
  while (PL.tk < PL.ticks.length && tAt(PL.ticks[PL.tk]) < snd.ctxNow() + .1) { const b = PL.ticks[PL.tk++], bl = beatLen(PL.s), hi = Math.abs(((b - (PL.s.pk ? PL.s.pk : 0)) % bl + bl) % bl) < 1e-6, w = tAt(b) - snd.ctxNow(); if (w > -.05) snd.fx.tick(hi, w); } // 이미 지나간 똑딱은 건너뛴다(소리 장치가 늦게 켜진 경우)
  const left = PL.T0b - pos; LN.count = left > 0 && PL.nPre ? String(Math.min(PL.nPre, Math.ceil(left / tickStep(PL.s) - 1e-6))) : '';
  // 자동 음 예약(기다리는 음보다 앞선 것만)
  const lim = snd.ctxNow() + .12;
  while (PL.ai < PL.auto.length) { const n = PL.auto[PL.ai]; if (PL.gate != null && n.t >= PL.gate - 1e-6) break; const at = tAt(n.t); if (at > lim) break; if (!PL.loop || n.t < PL.loop[1] - 1e-6) sched(n, at); PL.ai++; }
  // 자동 음이 들리는 순간 건반 움직임
  const cn = snd.src() == 'a' ? T : T; for (const q of PL.vis) { if (!q.d && cn >= q.on) { q.d = 1; press(q.m, q.h, .6); } if (q.d == 1 && cn >= q.off) { q.d = 2; release(q.m); } } PL.vis = PL.vis.filter(q => q.d < 2);
  // 제 빠르기·천천히: 지나친 음은 놓침
  if (PL.mode != 'wait') { const late = .3 * PL.rate; for (const n of PL.mine) { if (n.t > pos) break; if (n.st == 0 && n.t < pos - late) { n.st = 2; PL.st.miss++; PL.st.combo = 0; } } }
  // 눌러야 할 건반 반짝임
  guide.clear(); if (!PL.listen) { if (PL.mode == 'wait') { for (const n of PL.mine) { if (PL.gate == null || n.t > PL.gate + 1e-6) break; if (n.st == 0) guide.add(n.m); } } else for (const n of PL.mine) { if (n.t > pos + .5 * PL.rate) break; if (n.st == 0 && n.t > pos - .3 * PL.rate) guide.add(n.m); } }
  // 페달이 필요한 곡: 정해진 박마다 밟았다 떼기(소리가 이어지게)
  if (PL.s.ped) { const k = Math.floor((pos - PL.T0b + 1e-6) / PL.s.ped); if (pos >= 0 && k != PL.pk) { PL.pk = k; snd.pedal(0); setPedal(0); setTimeout(() => { if (PL.on && !PL.paused) { snd.pedal(1); setPedal(1); } }, 40); } }
  // 구간 반복·끝
  if (PL.loop && pos >= PL.loop[1]) { PL.loops = (PL.loops || 0) + 1; restartAt(PL.loop[0]); return; }
  if (pos >= PL.end + .5 && PL.mine.every(n => n.st)) finish();
}
/* 건반을 눌렀을 때 판정. 맞으면 true */
export function onPress(m) {
  if (!PL.on || PL.paused || PL.done || PL.listen) return 0;
  const T = Math.max(snd.heard(), PL.lastT), b = posAt(T), st = PL.st;
  if (PL.mode == 'wait') {
    const g = PL.gate; if (g == null) return 0; const early = (g - Math.min(b, g)) / PL.rate;
    const n = PL.mine.find(n => n.st == 0 && Math.abs(n.t - g) < 1e-6 && n.m == m);
    if (n && early < .45) { n.st = 1; n.hitT = performance.now(); st.hit++; st.combo++; st.best = Math.max(st.best, st.combo); burst(m, n.h, ''); if (!PL.mine.some(q => q.st == 0 && Math.abs(q.t - g) < 1e-6)) resolve(g, T, b); return 1; }
    const near = PL.mine.find(n => n.st == 0 && n.m == m && n.t - g < 2); if (!near) { st.wrong++; st.combo = 0; } return 0;
  }
  let best = null, bd = 1e9; for (const n of PL.mine) { if (n.t > b + 1) break; if (n.st || n.m != m) continue; const d = Math.abs(n.t - b); if (d < bd) { bd = d; best = n; } }
  if (best && bd / PL.rate < .3) { const off = (b - best.t) / PL.rate, a = Math.abs(off); best.st = 1; best.hitT = performance.now(); st.hit++; st.offs.push(off); st.combo++; st.best = Math.max(st.best, st.combo); const w = a <= .07 ? (st.per++, '딱 맞아요') : a <= .15 ? (st.good++, '좋아요') : (st.ok++, off < 0 ? '조금 빨라요' : '조금 늦어요'); burst(m, best.h, w); return 1; }
  st.combo = 0;
  st.wrong++; return 0;
}
/* 기다리던 화음을 다 누르면: 멈춰 있었다면 지금부터 다시 흐르고, 같은 박의 다른 손 음을 함께 울린다 */
function resolve(g, T, b) {
  if (b >= g) { PL.aB = g; PL.aT = T; }
  for (let i = PL.ai; i < PL.auto.length; i++) { const n = PL.auto[i]; if (n.t > g + 1e-6) break; if (!n.sch) sched(n, 0); PL.ai = i + 1; }
  PL.gate = null; PL.blocked = 0;
}
function finish() {
  PL.done = 1; guide.clear(); const st = PL.st, tot = Math.max(1, st.total); st.hit = Math.min(st.hit, st.total);
  let sc; if (PL.listen) sc = 1; else if (PL.mode == 'wait') sc = st.hit / Math.max(1, st.hit + st.wrong * .5); else sc = (st.per + st.good * .85 + st.ok * .5) / tot;
  const stars = PL.listen ? 0 : sc >= .85 ? 3 : sc >= .6 ? 2 : 1, offs = st.offs, avg = offs.length ? offs.reduce((a, b) => a + b, 0) / offs.length : 0;
  PL.fin = { stars, sc, avg, n: offs.length }; if (PL.onEnd) PL.onEnd(PL.fin);
}
/* 지금 받아 주는 음(손가락 원이 붙잡을 후보): 기다려 주기는 멈춰 선 음, 다른 빠르기는 판정 창(0.3초) 안의 음 */
export const awaited = () => { if (!PL.on || PL.done || PL.paused || PL.listen) return []; const T = Math.max(snd.heard(), PL.lastT), b = posAt(T), out = []; if (PL.mode == 'wait') { const g = PL.gate; if (g == null || (g - Math.min(b, g)) / PL.rate > .45) return out; for (const n of PL.mine) { if (n.t > g + 1e-6) break; if (!n.st && Math.abs(n.t - g) < 1e-6) out.push(n.m); } return out; } for (const n of PL.mine) { if (n.t > b + .3 * PL.rate) break; if (!n.st && Math.abs(n.t - b) / PL.rate < .3) out.push(n.m); } return out; };
/* 시험용: 지금부터 ms 안에 눌러야 할 음 */
export const due = (ms = 200) => { if (!PL.on || PL.done || PL.paused) return []; const T = Math.max(snd.heard(), PL.lastT), b = posAt(T), out = []; for (const n of PL.mine) { if (n.st) continue; const w = (n.t - b) / PL.rate * 1000; if (PL.mode == 'wait' && PL.gate != null && n.t > PL.gate + 1e-6) break; if (w > ms) break; out.push({ i: n.i, m: n.m, ms: Math.round(w), h: n.h }); } return out; };
