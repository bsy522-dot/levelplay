// 소리: 진짜 기타 낱음 녹음(세 반음마다 하나)을 가까운 음으로 옮겨 낸다. 줄마다 목소리 하나 — 같은 줄을 다시 치면 앞 소리는 멎는다
import { INS } from './data.js';
const REC = { gita: { d: 'rec/gita/', n: { E2: 40, G2: 43, As2: 46, Cs3: 49, E3: 52, G3: 55, As3: 58, Cs4: 61, E4: 64, G4: 67, As4: 70, Cs5: 73 } }, uke: { d: 'rec/uke/', n: { Cs4: 61, E4: 64, Fs4: 66, Gs4: 68, B4: 71, Cs5: 73, E5: 76, Fs5: 78, A5: 81 } } };
let C = null, bus, out, wet, muted = 0; const B = { gita: new Map(), uke: new Map() }, load = {};
const V = []; // 줄마다 { src, g, lp, base, m, t }
export const ctx = () => C;
export function on(inst) {
  if (!C) { C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = C.createGain(); out.gain.value = muted ? 0 : .9; const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 3.5; cp.attack.value = .004; cp.release.value = .18; bus = C.createGain(); bus.gain.value = 1; bus.connect(cp).connect(out).connect(C.destination);
    const n = C.sampleRate * 1.1 | 0, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const e = Math.exp(-i / n * 6.5); y += ((Math.random() * 2 - 1) * e - y) * .45; d[i] = y * (i < 220 ? i / 220 : 1); } } const cv = C.createConvolver(); cv.buffer = b; wet = C.createGain(); wet.gain.value = .22; bus.connect(cv).connect(wet).connect(out); }
  if (C.state == 'suspended') C.resume(); if (inst) get(inst);
}
export const setMute = m => { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .9, C.currentTime, .02); };
export const sleep = h => { if (!C) return; h ? C.suspend() : C.resume(); };
function get(k) { if (load[k]) return load[k]; const R = REC[k]; return load[k] = Promise.all(Object.entries(R.n).map(async ([f, m]) => { const r = await fetch(R.d + f + '.mp3'); if (!r.ok) throw 0; B[k].set(m, trim(await C.decodeAudioData(await r.arrayBuffer()))); })).catch(() => { load[k] = null; }); }
/* 녹음 앞의 빈 틈을 잘라 손이 닿는 순간 소리가 나게 */
function trim(b) { const d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); let i = 0; while (i < d.length && Math.abs(d[i]) < p * .03) i++; b.at = Math.max(0, i / b.sampleRate - .002); b.pk = p; return b; }
export const ready = k => B[k].size == Object.keys(REC[k].n).length;
/* 녹음을 아직 못 받았을 때: 줄 떨림 계산으로 만든 소리 */
const KS = new Map(); function synth(m) { if (KS.has(m)) return KS.get(m); const sr = C.sampleRate, f = 440 * 2 ** ((m - 69) / 12), N = Math.round(sr / f - .5), L = sr * 2.5 | 0, b = C.createBuffer(1, L, sr), d = b.getChannelData(0), q = new Float32Array(N); for (let i = 0; i < N; i++) q[i] = Math.random() * 2 - 1; for (let i = 0; i < 2; i++) for (let j = 1; j < N; j++) q[j] = (q[j] + q[j - 1]) / 2; let k = 0; for (let i = 0; i < L; i++) { const a = q[k], c = q[(k + 1) % N]; d[i] = a * .8; q[k] = (a + c) * .498; k = (k + 1) % N; } b.at = 0; b.pk = .8; KS.set(m, b); return b; }
const near = (k, m) => { let r = null; for (const [q, b] of B[k]) if (!r || Math.abs(q - m) < Math.abs(r[0] - m)) r = [q, b]; return r && Math.abs(r[0] - m) < 9 ? r : [m, synth(m)]; };
/* 줄 s 를 세기 v(0~1)로 튕긴다. dt = 지금부터 몇 초 뒤, pm = 손바닥으로 막음 */
export function pluck(inst, s, m, v = .7, dt = 0, pm = 0) {
  if (!C) return; const t = C.currentTime + Math.max(0, dt), [q, b] = near(inst, m), src = C.createBufferSource(), g = C.createGain(), lp = C.createBiquadFilter(); hush(s, t, .012);
  src.buffer = b; const r = 2 ** ((m - q) / 12); src.playbackRate.setValueAtTime(r, t); lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.setValueAtTime(pm ? 700 + 500 * v : 1500 + 9500 * v * v, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((.16 + .62 * v) * (.55 / (b.pk || .55)) ** .8 * (pm ? 1.3 : 1), t + .003); if (pm) g.gain.setTargetAtTime(0, t + .03, .075);
  src.connect(lp).connect(g).connect(bus); src.start(t, b.at); V[s] = { src, g, lp, q, m, t, pm }; src.onended = () => { if (V[s] && V[s].src == src) V[s] = null; };
}
/* 울리는 줄의 짚은 칸이 바뀜: 소리가 그 음으로 미끄러진다(해머링·슬라이드) */
export function bendTo(s, m) { const o = V[s]; if (!o || !C) return 0; if (o.pm) return 0; o.src.playbackRate.setTargetAtTime(2 ** ((m - o.q) / 12), C.currentTime, .012); o.m = m; return 1; }
export function hush(s, t, k = .035) { const o = V[s]; if (!o) return; t ??= C.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, k); try { o.src.stop(t + k * 8); } catch { } V[s] = null; }
export const hushAll = (k = .05) => { if (C) for (let s = 0; s < 6; s++) hush(s, C.currentTime, k); };
export const ringing = s => !!V[s];
/* 노래 가락: 옆에서 함께 치는 두 번째 기타 */
let mg = null; export function mel(inst, m, d, v = .55) { if (!C) return; const t = C.currentTime, [q, b] = near(inst, m), src = C.createBufferSource(), g = C.createGain(); if (mg) mg.gain.setTargetAtTime(0, t, .03); src.buffer = b; src.playbackRate.value = 2 ** ((m - q) / 12); g.gain.setValueAtTime(v * (.55 / (b.pk || .55)) ** .8, t); g.gain.setTargetAtTime(0, t + Math.max(.25, d * .95), .12); src.connect(g).connect(bus); src.start(t, b.at); src.stop(t + d + 1.2); mg = g; }
const env = (f, type, v, d, dt = 0) => { if (!C) return; const t = C.currentTime + dt, o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
export const fx = { tick: a => env(a ? 1560 : 1040, 'square', a ? .09 : .055, .045), ok: () => { env(880, 'sine', .12, .25); env(1318, 'sine', .1, .35, .07); }, no: () => env(150, 'triangle', .12, .16), win: () => [523, 659, 784, 1047].forEach((f, i) => env(f, 'triangle', .13, .5, i * .09)) };
/* 조율 놀이: 맞출 줄은 살짝 틀린 높이로, 본보기는 맑은 소리굽쇠 소리로 */
export function tuneStr(inst, m, cents) { if (!C) return; pluck(inst, 0, m, .7); const o = V[0]; if (o) { o.src.detune.value = cents; } } export const tuneTo = c => { const o = V[0]; if (o) o.src.detune.setTargetAtTime(c, C.currentTime, .02); };
export const fork = m => env(440 * 2 ** ((m - 69) / 12), 'triangle', .22, 2.2);
