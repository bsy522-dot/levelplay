// 반주단: 소리판(악기 견본·울림), 화음 풀기, 장단마다 치는 법, 앞당겨 예약하기. 노래 시각은 '박'으로 센다
import { clamp, SV } from './base.js';
let ac = null, bus, rec, mus, voc, wet, comp; const B = {}, ready = { n: 0, all: 0 };
export const hz = m => 440 * 2 ** ((m - 69) / 12), ctx = () => ac, isReady = () => ready.all > 0 && ready.n >= ready.all;
const RT = { gtr: [40, 76, 3], uke: [57, 81, 3], gay: [43, 81, 3], bas: [28, 52, 3], str: [45, 78, 6], flu: [52, 84, 3], pno: [36, 84, 3], cel: [60, 99, 3] };
const ir = () => { const sr = ac.sampleRate, n = Math.floor(sr * 1.7), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; lp += ((Math.random() * 2 - 1) - lp) * (.6 - .5 * Math.min(1, t / 1.3)); d[i] = t < .014 ? 0 : lp * Math.exp(-t / .36) * .8; } } return b; };
export const on = () => { try {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 3.5; comp.knee.value = 10; comp.attack.value = .004; comp.release.value = .2;
    bus = ac.createGain(); bus.gain.value = SV.mute ? 0 : 1; mus = ac.createGain(); mus.gain.value = .82; voc = ac.createGain(); wet = ac.createConvolver(); wet.buffer = ir(); const wg = ac.createGain(); wg.gain.value = .26; for (const g of [mus, voc]) { g.connect(comp); g.connect(wet); } wet.connect(wg); wg.connect(comp); comp.connect(bus); bus.connect(ac.destination); rec = ac.createMediaStreamDestination ? ac.createMediaStreamDestination() : null; if (rec) comp.connect(rec); build(); }
  if (ac.state == 'suspended' && !hold) ac.resume(); } catch { } };
let hold = 0; export const pause = v => { hold = v; if (ac) v ? ac.suspend() : ac.resume(); }, muted = v => { SV.mute = v ? 1 : 0; if (bus) bus.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .02); };
export const nodes = () => ({ ac, mus, voc, rec, wet, comp });
/* 견본 만들기: 가까운 음부터. 다 되기 전에도 노래는 시작할 수 있다 */
function build() { const put = (k, m, d) => { const b = ac.createBuffer(1, d.length, 32000); b.copyToChannel(d, 0); m == null ? B[k] = b : (B[k] ||= {})[m] = b; ready.n++; }, L = ['kick', 'snr', 'rim', 'hat', 'shk', 'gung', 'deok', 'clap'].map(k => [k, null]); for (const k of ['bas', 'uke', 'flu', 'gay', 'gtr', 'str']) for (let m = RT[k][0]; m <= RT[k][1]; m += RT[k][2]) L.push([k, m]); L.push(['cheer', null]); ready.all = L.length;
  const w = new Worker(new URL('./inst.js', import.meta.url)); w.onmessage = e => { if (e.data.end) { w.terminate(); return; } put(e.data.k, e.data.m, e.data.d); }; w.postMessage({ L, sr: 32000 });
  for (const k of ['pno', 'cel']) { const p = new Worker(new URL('../piano/synth.js', import.meta.url)), ms = []; for (let m = RT[k][0]; m <= RT[k][1]; m += RT[k][2]) ms.push(m); ready.all += ms.length; let n = 0; p.onmessage = e => { put(k, e.data.m, e.data.d); if (++n == ms.length) p.terminate(); }; p.postMessage({ ms, sr: 32000, k: k == 'cel' ? 'cel' : 'pno' }); } }
const live = new Set();
/* 한 소리: k 악기, m 높이(북은 null), t 시각, v 크기, d 누르는 길이(없으면 저절로 사라짐) */
export function play(k, m, t, v = .5, d = 0, o = {}) { if (!ac || !B[k]) return null; let b = B[k], r = 1; if (m != null) { const [lo, hi, st] = RT[k]; const q = clamp(lo + st * Math.round((m - lo) / st), lo, lo + st * Math.floor((hi - lo) / st)); b = B[k][q]; if (!b) { const e = Object.keys(B[k]); if (!e.length) return null; let bb = +e[0]; for (const x of e) if (Math.abs(x - m) < Math.abs(bb - m)) bb = +x; b = B[k][bb]; r = 2 ** ((m - bb) / 12); } else r = 2 ** ((m - q) / 12); } else r = o.r || 1;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; t = Math.max(t, ac.currentTime); g.gain.setValueAtTime(v, t); if (d) { g.gain.setValueAtTime(v, t + d); g.gain.setTargetAtTime(0, t + d, o.rel || .07); } s.connect(g); let out = g; if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; } out.connect(o.to || mus); s.start(t); if (d) s.stop(t + d + (o.rel || .07) * 7); const e = { s, g, t, tag: o.tag }; live.add(e); s.onended = () => live.delete(e); return e; }
export const hush = (tau = .06) => { if (!ac) return; const t = ac.currentTime; for (const e of live) { if (e.tag == 'ui') continue; try { if (e.t > t) e.s.stop(); else { e.g.gain.cancelScheduledValues(t); e.g.gain.setValueAtTime(e.g.gain.value, t); e.g.gain.setTargetAtTime(0, t, tau); e.s.stop(t + tau * 8); } } catch { } live.delete(e); } };
/* 귀에 들리는 시각(스피커까지 가는 시간을 뺌) */
export const lat = () => ac ? clamp(ac.outputLatency || ac.baseLatency || 0, 0, .35) + SV.lat : 0, now = () => ac ? ac.currentTime : 0;

/* ---------- 화음 ---------- */
const PCN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; export const chord = (s, key = 0) => { const q = /^([A-G])(#|b)?(m)?(7)?$/.exec(s); const r = (PCN[q[1]] + (q[2] == '#' ? 1 : q[2] == 'b' ? -1 : 0) + key + 24) % 12, th = q[3] ? 3 : 4, iv = [0, th, 7]; if (q[4]) iv.push(10); const base = r + (r > 7 ? 24 : 36) + 0, mid = iv.map(i => { let m = 48 + r + i; while (m > 66) m -= 12; while (m < 55) m += 12; return m; }).sort((a, b) => a - b); return { r, b: base < 31 ? base + 12 : base, f: base + 7 > 45 ? base - 5 : base + 7, mid, min: !!q[3] }; };
/* ---------- 장단: 마디의 한 화음 구간(b 박자리, d 길이)에 칠 것을 늘어놓는다. e(자리, 악기, 높이, 크기, 길이, 옵션) ---------- */
const strum = (e, at, k, L, v, sp = .012, up = 0) => (up ? [...L].reverse() : L).forEach((m, i) => e(at, k, m, v * (1 - i * .06), 0, { dt: i * sp, pan: .25 }));
export function pattern(st, ts, seg, C, e, full = 1) { const { b, d, bar } = seg, B0 = seg.b - seg.b0, six = ts[1] == 8, beat = six ? 1.5 : 1, n = Math.round(d / beat);
  if (st == 'folk') { // 세마치: 덩 · 덩덕 · 쿵덕. 화음 대신 근음과 5도만
    const up = C.r + 48, five = up + 7; if (six) { const q = [[0, 'x', 1], [1.5, 'x', .8], [2.5, 'd', .7], [3, 'g', .8], [4, 'd', .6]]; for (const [p, k, v] of q) if (p < d) { if (k != 'd') e(b + p, 'gung', null, v * .85, 0, { jg: 1 }); if (k != 'g') e(b + p, 'deok', null, v * (k == 'd' ? .5 : .42), 0, { jd: 1, pan: .2 }); } if (full && bar % 4 == 3) e(b + 3.5, 'deok', null, .3, 0, { jd: 1 }); }
    const L = [[0, up - 12, .6], [1, five, .3], [1.5, up, .42], [2.5, five, .3], [3, up - 12, .45], [4, up, .32]]; for (const [p, m, v] of L) if (p < d) e(b + p, 'gay', m, v, 0, { pan: -.25, gy: 1 }); return; }
  const kids = st == 'kids', pop = st == 'pop', soft = st == 'soft';
  for (let i = 0; i < n; i++) { const p = b + i * beat, ab = Math.round((B0 + i * beat) / beat), nb = Math.round((ts[0] * 4 / ts[1]) / beat), str = ab == 0 || nb == 4 && ab == 2, tri = nb == 3;
    if (soft) { const A = [C.b + 12, C.mid[1], C.mid[2], C.mid[1] + 12 > 79 ? C.mid[2] : C.mid[1] + 12]; if (six) [0, .5, 1].forEach((h, j) => e(p + h, 'pno', A[(j + (i % 2)) % 4], j ? .3 : .42, 1)); else { e(p, 'pno', i % nb == 0 ? C.b + 12 : A[1 + i % 2], str ? .44 : .3, 1.2); e(p + .5, 'pno', A[2 + i % 2] ?? A[2], .24, .8); } if (i == 0) { C.mid.forEach((m, j) => e(b, 'str', m, .15, d * .95, { rel: .3, pan: j * .3 - .3 })); e(b, 'bas', C.b, .5, d * .9); } if (full && !six && !str) e(p, 'shk', null, .1); continue; }
    if (kids) { if (six) { e(p, 'bas', i % 2 ? C.f : C.b, .62, 1.1, { bs: 1 }); strum(e, p + .5, 'uke', C.mid.map(m => m + 12 > 78 ? m : m + 12), .2); strum(e, p + 1, 'uke', C.mid.map(m => m + 12 > 78 ? m : m + 12), .26, .01, 1); e(p, 'shk', null, .16); e(p + 1, 'shk', null, .1); if (i % 2 == 0) e(p, 'kick', null, .42, 0, { dk: 1 }); else e(p, 'rim', null, .2, 0, { ds: 1 }); }
      else { const U_ = C.mid.map(m => m + 12 > 78 ? m : m + 12); if (str) { e(p, 'bas', ab ? C.f : C.b, .64, .9, { bs: 1 }); e(p, 'kick', null, .42, 0, { dk: 1 }); } else { strum(e, p, 'uke', U_, .3); e(p, 'rim', null, .22, 0, { ds: 1 }); } if (!tri || !str) strum(e, p + .5, 'uke', U_, .15, .008, 1); e(p, 'shk', null, .15); e(p + .5, 'shk', null, .09); if (str && !tri) C.mid.forEach(m => e(p, 'pno', m, .16, .8)); } continue; }
    // pop
    if (str) { e(p, 'kick', null, .66, 0, { dk: 1 }); e(p, 'bas', C.b, .7, .45, { bs: 1 }); } else if (tri) { e(p, ab == 1 ? 'clap' : 'snr', null, .26, 0, { ds: 1 }); } else { e(p, 'snr', null, .4, 0, { ds: 1 }); if (bar % 2) e(p, 'clap', null, .22); }
    if (!tri) { e(p + .5, 'bas', ab == 3 ? C.f : C.b, .5, .4, { bs: 1 }); if (ab == 1 && bar % 2) e(p + .5, 'kick', null, .5, 0, { dk: 1 }); } e(p, 'hat', null, .3); e(p + .5, 'hat', null, .2); const G_ = [C.b + 12, ...C.mid]; if (!str) strum(e, p, 'gtr', G_, .22, .009); if (!tri || !str) strum(e, p + .5, 'gtr', C.mid, .17, .008, 1); if (str) C.mid.forEach(m => e(p, 'pno', m, .22, .9)); } }

/* ---------- 연주: beat a 부터 z 까지. 앞에 '하나 둘 셋'을 넣을 수도 있다 ---------- */
export class Run {
  constructor(c, { a, z, key = 0, tempo = 1, count = 0, guide = 1, st = c.s.st, band = 1, onBeat }) { Object.assign(this, { c, a, z, key, count, onBeat }); this.spb = 60 / (c.s.bpm * tempo); on(); this.t0 = now() + .18 + count * this.spb; this.i = 0; const E = this.E = [], six = c.s.ts[1] == 8, beat = six ? 1.5 : 1, e = (b, k, m, v, d = 0, o = {}) => { if (b >= a - 1e-6 && b < z - 1e-6) E.push({ b, k, m, v, d, o }); };
    if (count) for (let i = Math.round(count / beat); i > 0; i--) E.push({ b: a - i * beat, k: 'rim', m: null, v: i == 1 ? .5 : .36, o: { cnt: i } });
    if (band) for (const br of c.bars) { if (br.b + br.len <= a || br.b >= z) continue; if (!br.full && br.k == 0) { continue; } for (const h of br.ch) pattern(st, c.s.ts, { b: h.b, d: h.d, b0: br.b, bar: br.k }, chord(h.c, key), e); }
    const lead = st == 'folk' ? 'flu' : 'flu'; c.notes.forEach(n => { if (guide) e(n.b, lead, n.m + key + (n.m + key < 58 ? 12 : 0), [0, .2, .42][guide], n.d * this.spb * .92, { rel: .05, g: 1 }); });
    if (z >= c.len - .01 && band) { const C = chord(c.bars[c.bars.length - 1].ch.at(-1).c, key); E.push({ b: z, k: 'bas', m: C.b, v: .7, o: { end: 1 } }); C.mid.forEach((m, j) => E.push({ b: z, k: st == 'folk' ? 'gay' : 'pno', m: st == 'folk' ? C.r + 48 + [0, 7, 12][j % 3] : m, v: .4, o: { dt: j * .03 } })); if (st == 'folk') E.push({ b: z, k: 'gung', m: null, v: .9, o: { jg: 1 } }); else E.push({ b: z, k: 'kick', m: null, v: .5, o: { dk: 1 } }); }
    E.sort((x, y) => x.b - y.b); this.q = []; }
  /* 들리는 시각 기준 박 */
  get beat() { return this.a + (now() - lat() - this.t0) / this.spb; }
  get raw() { return this.a + (now() - this.t0) / this.spb; }
  pump() { const lim = this.raw + .32 / this.spb; while (this.i < this.E.length && this.E[this.i].b < lim) { const x = this.E[this.i++], t = this.t0 + (x.b - this.a) * this.spb + (x.o.dt || 0); play(x.k, x.m, t, x.v, x.d, x.o); if (x.o.dk || x.o.ds || x.o.jg || x.o.jd || x.o.bs || x.o.gy || x.o.cnt) this.q.push(x); } const b = this.beat; while (this.q.length && this.q[0].b <= b) { const x = this.q.shift(); this.onBeat && this.onBeat(x); } }
  get done() { return this.beat >= this.z; }
}
/* ---------- 짧은 소리들 ---------- */
export const chime = (ok = 1) => { on(); const t = now() + .05; (ok ? [79, 76, 84] : [76, 72]).forEach((m, i) => { play('cel', m, t + i * .34, .85, 0, { tag: 'ui' }); play('cel', m - 12, t + i * .34, .4, 0, { tag: 'ui' }); }); }; // 딩동댕
export const cheer = (v = .5) => play('cheer', null, now() + .02, v, 0, { tag: 'ui' });
export const blip = (m, v = .35) => { on(); play('cel', m, now(), v, 0, { tag: 'ui' }); }, tap = () => { on(); play('rim', null, now(), .16, 0, { tag: 'ui', r: 1.3 }); }, good = (i = 0) => play('cel', 84 + [0, 2, 4, 7, 9, 12][i % 6], now(), .16, 0, { tag: 'ui' });
