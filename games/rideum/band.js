// 소리판: 악기 견본, 앞당겨 예약하기, 그리고 '기다려 주는 시계'(칠 자리에 닿으면 가락까지 멈춰 서 있다가 치면 이어진다)
import { clamp, SV } from './base.js';
let ac = null, bus, mus, wet, comp; const B = {}, ready = { n: 0, all: 0 };
export const isReady = () => ready.all > 0 && ready.n >= ready.all, ctx = () => ac;
const RT = { gay: [43, 81, 3], bas: [28, 52, 3], flu: [52, 84, 3], cel: [60, 99, 3] }, ONE = ['tteok', 'neol', 'jegi', 'ice', 'dda', 'ddb', 'buk', 'gung', 'deok', 'clap', 'rim', 'flip', 'shk', 'kkw', 'snow', 'jing', 'cheer'];
const ir = () => { const sr = ac.sampleRate, n = Math.floor(sr * 1.1), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr; lp += ((Math.random() * 2 - 1) - lp) * (.55 - .45 * Math.min(1, t)); d[i] = t < .012 ? 0 : lp * Math.exp(-t / .24) * .8; } } return b; };
let hold = 0; export const on = () => { try {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); comp = ac.createDynamicsCompressor(); comp.threshold.value = -11; comp.ratio.value = 3.5; comp.knee.value = 10; comp.attack.value = .003; comp.release.value = .16;
    bus = ac.createGain(); bus.gain.value = SV.mute ? 0 : 1; mus = ac.createGain(); mus.gain.value = .9; wet = ac.createConvolver(); wet.buffer = ir(); const wg = ac.createGain(); wg.gain.value = .16; mus.connect(comp); mus.connect(wet); wet.connect(wg); wg.connect(comp); comp.connect(bus); bus.connect(ac.destination); build(); }
  if (ac.state == 'suspended' && !hold) ac.resume(); } catch { } };
export const pause = v => { hold = v; if (ac) v ? ac.suspend() : ac.resume(); }, muted = v => { SV.mute = v ? 1 : 0; if (bus) bus.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, .02); }, nodes = () => ({ ac, mus, comp });
function build() { const put = (k, m, d) => { const b = ac.createBuffer(1, d.length, 32000); b.copyToChannel(d, 0); m == null ? B[k] = b : (B[k] ||= {})[m] = b; ready.n++; }, L = ONE.map(k => [k, null]); for (const k of ['bas', 'gay', 'flu']) for (let m = RT[k][0]; m <= RT[k][1]; m += RT[k][2]) L.push([k, m]); ready.all = L.length;
  const w = new Worker(new URL('./inst.js', import.meta.url)); w.onmessage = e => { if (e.data.end) { w.terminate(); return; } put(e.data.k, e.data.m, e.data.d); }; w.postMessage({ L, sr: 32000 });
  const p = new Worker(new URL('../piano/synth.js', import.meta.url)), ms = []; for (let m = RT.cel[0]; m <= RT.cel[1]; m += RT.cel[2]) ms.push(m); ready.all += ms.length; let n = 0; p.onmessage = e => { put('cel', e.data.m, e.data.d); if (++n == ms.length) p.terminate(); }; p.postMessage({ ms, sr: 32000, k: 'cel' }); }
const live = new Set();
/* 한 소리: k 악기, m 높이(두드리는 것은 null), t 시각, v 크기, d 누르는 길이 */
export function play(k, m, t, v = .5, d = 0, o = {}) { if (!ac || !B[k]) return null; let b = B[k], r = o.r || 1; if (m != null) { const [lo, hi, st] = RT[k], q = clamp(lo + st * Math.round((m - lo) / st), lo, lo + st * Math.floor((hi - lo) / st)); b = B[k][q]; let bb = q; if (!b) { const e = Object.keys(B[k]); if (!e.length) return null; bb = +e[0]; for (const x of e) if (Math.abs(x - m) < Math.abs(bb - m)) bb = +x; b = B[k][bb]; } r = 2 ** ((m - bb) / 12); }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; t = Math.max(t, ac.currentTime); g.gain.setValueAtTime(v, t); if (d) { g.gain.setValueAtTime(v, t + d); g.gain.setTargetAtTime(0, t + d, .06); } s.connect(g); let out = g; if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; } out.connect(mus); s.start(t); if (d) s.stop(t + d + .45); const e = { s, g, t, tag: o.tag }; live.add(e); s.onended = () => live.delete(e); log && log.push([k, m, t]); return e; }
let log = null; export const tape = v => { const q = log; log = v ? [] : null; return q; };
export const hush = (tau = .05) => { if (!ac) return; const t = ac.currentTime; for (const e of live) { if (e.tag == 'ui') continue; try { if (e.t > t) e.s.stop(); else { e.g.gain.cancelScheduledValues(t); e.g.gain.setValueAtTime(e.g.gain.value, t); e.g.gain.setTargetAtTime(0, t, tau); e.s.stop(t + tau * 8); } } catch { } live.delete(e); } };
export const lat = () => ac ? clamp(ac.outputLatency || ac.baseLatency || 0, 0, .35) : 0, now = () => ac ? ac.currentTime : performance.now() / 1000;

/* ---------- 시계. gate: 아직 안 친 자리(박). 거기까지만 소리를 예약하고, 귀에 들리는 박이 닿으면 선다 ---------- */
export class Clock {
  constructor(E, { a = 0, z, bpm, count = 0, onBeat }) { on(); Object.assign(this, { a, z, count, onBeat, spb: 60 / bpm, gate: Infinity, i: 0, still: 0 }); this.t0 = now() + .22 + count * this.spb; this.E = E.filter(x => x.b >= a - 1e-6 && x.b <= z + 1e-6); for (let i = count; i > 0; i--) this.E.push({ b: a - i, k: 'rim', m: null, v: i == 1 ? .6 : .42, d: 0, o: { cnt: i } }); this.E.sort((x, y) => x.b - y.b); this.q = []; }
  get beat() { return Math.min(this.gate, this.a + (now() - lat() - this.t0) / this.spb); }
  /* 화면 시각(performance.now)에 일어난 누름이 몇 박이었나 */
  at(ts) { const d = clamp((performance.now() - ts) / 1000, 0, .12); return this.a + (now() - lat() - d - SV.off - this.t0) / this.spb; }
  pump() { const h = this.a + (now() - lat() - this.t0) / this.spb; this.still = 0; if (h > this.gate) { this.t0 += (h - this.gate) * this.spb; this.still = 1; } const raw = this.a + (now() - this.t0) / this.spb, lim = Math.min(raw + .28 / this.spb, this.gate - 1e-4);
    while (this.i < this.E.length && this.E[this.i].b < lim) { const x = this.E[this.i++]; play(x.k, x.m, this.t0 + (x.b - this.a) * this.spb, x.v, x.d * this.spb, x.o); if (x.o && x.o.on) this.q.push(x); } const b = this.beat; while (this.q.length && this.q[0].b <= b) { const x = this.q.shift(); this.onBeat && this.onBeat(x); } }
}
/* ---------- 짧은 소리들 ---------- */
export const chime = (hi = 0) => { on(); const t = now() + .05; (hi ? [79, 83, 86, 91] : [79, 83, 86]).forEach((m, i) => play('cel', m, t + i * .13, .55, 0, { tag: 'ui' })); }, cheer = (v = .45) => play('cheer', null, now() + .02, v, 0, { tag: 'ui' }), jing = (v = .7) => play('jing', null, now(), v, 0, { tag: 'ui' });
export const tap = () => { on(); play('rim', null, now(), .14, 0, { tag: 'ui', r: 1.3 }); };
let alt = 0; export const strike = (pl, s, v = 1) => { on(); const t = now(); alt ^= 1; if (pl == 'jang') { if (s != 'T') play('gung', null, t, .95 * v); if (s != 'K') play('deok', null, t, .6 * v, 0, { pan: .2 }); } else if (pl == 'sled') { if (s != 'T') play('ice', null, t, .7 * v, 0, { pan: -.45, r: .94 }); if (s != 'K') play('ice', null, t, .7 * v, 0, { pan: .45, r: 1.05 }); } else if (pl == 'dadeum') play(alt ? 'dda' : 'ddb', null, t, .8 * v); else play(pl, null, t, (pl == 'jegi' ? .8 : 1) * v, 0, pl == 'jegi' ? { r: .97 + Math.random() * .06 } : {}); };
