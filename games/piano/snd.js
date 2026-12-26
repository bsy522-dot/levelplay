// 소리판: 피아노 소리(일꾼이 세 반음마다 한 음씩 만든 것을 높이만 살짝 바꿔 씀), 세기는 크기와 밝기로, 댐퍼·페달, 울림(잔향), 작은 효과음
import { clamp, hz, LO, HI } from './base.js';
let ac = null, bus, dry, wet, comp, ready = 0, mute = 0, voice = 'pno'; const buf = {}, cbuf = {}, voices = new Map(), all = []; let ped = 0, vol = .9, cel0 = 0;
const ROOT = m => clamp(21 + 3 * Math.round((m - 21) / 3), 21, 108);
const irOf = () => { const sr = ac.sampleRate, n = Math.floor(sr * 2.4), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = .55 - .5 * Math.min(1, t / 1.8); lp += ((Math.random() * 2 - 1) - lp) * k; d[i] = t < .012 ? 0 : lp * Math.exp(-t / .5) * .7; } } return b; };
export const on = () => { // 처음 손을 댈 때 소리 장치를 켠다(브라우저 규칙)
  try {
    if (!ac) {
      ac = new (window.AudioContext || window["webkitAudioContext"])({ latencyHint: 'interactive' });
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.knee.value = 12; comp.attack.value = .003; comp.release.value = .25;
      bus = ac.createGain(); bus.gain.value = vol; dry = ac.createGain(); wet = ac.createConvolver(); wet.buffer = irOf(); const wg = ac.createGain(); wg.gain.value = .2;
      dry.connect(bus); dry.connect(wet); wet.connect(wg); wg.connect(bus); bus.connect(comp); comp.connect(ac.destination);
      build('pno', buf); if (voice == 'cel') build('cel', cbuf);
    }
    if (ac.state == 'suspended') ac.resume();
  } catch { }
};
/* 일꾼에게 세 반음마다 한 음씩 만들어 달라고 함(k: pno 피아노, cel 첼레스타) */
function build(k, store) {
  if (k == 'cel') { if (cel0) return; cel0 = 1; } const w = new Worker(new URL('./synth.js', import.meta.url)), order = []; for (let m = 21; m <= 108; m += 3) order.push(m); order.sort((a, b) => Math.abs(a - 63) - Math.abs(b - 63)); let got = 0;
  w.onmessage = e => { const { m, d } = e.data, b = ac.createBuffer(1, d.length, 32000); b.copyToChannel(d, 0); store[m] = b; if (++got == order.length) { if (k == 'pno') ready = 1; w.terminate(); } };
  w.postMessage({ ms: order, sr: 32000, k });
}
export const setVoice = v => { voice = v == 'cel' ? 'cel' : 'pno'; if (ac && voice == 'cel') build('cel', cbuf); }, getVoice = () => voice, celReady = () => Object.keys(cbuf).length;
export const now = () => ac ? ac.currentTime : performance.now() / 1000, ctx = () => ac, isReady = () => ready;
export const lat = () => ac ? (ac.outputLatency || ac.baseLatency || 0) : 0;
/* 귀에 들리는 시각: 스피커로 지금 나가는 소리의 시각(소리 장치 시계 기준). 소리가 안 켜졌으면 컴퓨터 시계 */
export const src = () => ac && ac.state == 'running' ? 'a' : 'p';
export const heard = () => { if (src() == 'p') return performance.now() / 1000; const o = ac.getOutputTimestamp ? ac.getOutputTimestamp() : null; if (o && o.contextTime > 0 && o.performanceTime > 0) { const v = o.contextTime + (performance.now() - o.performanceTime) / 1000; if (Math.abs(v - (ac.currentTime - lat())) < .25) return v; } return ac.currentTime - lat(); };
export const ctxNow = () => ac ? ac.currentTime : 0;
const kill = (v, t, tau) => { if (v.dead) return; v.dead = 1; try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, tau); v.s.stop(t + tau * 8); } catch { } };
/* 한 음 치기: m 높이, v 세기(0~1), at 소리 장치 시각(없으면 지금). 같은 건반을 다시 치면 앞 소리는 빨리 줄인다 */
export const hit = (m, v = .7, at = 0, tag = 'k') => {
  if (!ac || mute || m < LO || m > HI) return null; const t = Math.max(ac.currentTime, at || 0), key = tag + m, old = voices.get(key); if (old) kill(old, t, .03);
  const g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner(); let s;
  const r = ROOT(m), b = (voice == 'cel' && cbuf[r]) || buf[r]; v = clamp(v, .05, 1); // 첼레스타 소리가 다 만들어지기 전엔 피아노 소리로
  if (b) { s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = 2 ** ((m - r) / 12); }
  else { s = ac.createOscillator(); s.type = 'triangle'; s.frequency.value = hz(m); } // 소리가 다 만들어지기 전 잠깐 쓰는 소리
  f.type = 'lowpass'; f.frequency.value = Math.min(16000, hz(m) * (3 + 26 * v * v) + 300 * v); f.Q.value = .4; p.pan.value = clamp((m - 64) / 64 * .38, -.5, .5);
  const gv = (.08 + .92 * v ** 1.7) * (b ? .55 : .12); g.gain.setValueAtTime(gv, t); if (!b) g.gain.setTargetAtTime(0, t + .02, .5);
  s.connect(f); f.connect(g); g.connect(p); p.connect(dry); s.start(t); const vo = { s, g, m, t, key, held: 1, dead: 0 }; voices.set(key, vo); all.push(vo);
  s.onended = () => { vo.dead = 1; if (voices.get(key) == vo) voices.delete(key); const i = all.indexOf(vo); if (i >= 0) all.splice(i, 1); };
  if (all.length > 56) kill(all.find(q => !q.dead), t, .05); return vo;
};
/* 건반을 뗌: 페달을 안 밟았으면 댐퍼가 줄을 누른다(가장 높은 한 옥타브 반은 댐퍼가 없어 그냥 울림) */
export const up = (m, at = 0, tag = 'k') => { if (!ac) return; const vo = voices.get(tag + m); if (!vo) return; vo.held = 0; vo.upAt = Math.max(ac.currentTime, at || 0); if (!ped && m < 89) kill(vo, vo.upAt, m < 48 ? .12 : .07); };
export const pedal = d => { ped = d; if (!ac) return; if (!d) for (const v of all) if (!v.held && !v.dead && v.m < 89) kill(v, ac.currentTime, .1); };
export const pedalOn = () => ped;
export const stopAll = () => { if (!ac) return; for (const v of all) kill(v, ac.currentTime, .05); voices.clear(); };
export const setMute = v => { mute = v; if (v) stopAll(); }, isMute = () => mute, setVol = v => { vol = v; if (bus) bus.gain.value = v; };
export const active = () => all.filter(v => !v.dead).length;
/* 작은 효과음(피아노 소리와 섞이지 않게 짧고 부드럽게) */
const tone = (f, v, d, type = 'sine', at = 0, to = f) => { if (!ac || mute) return; const t = ac.currentTime + Math.max(0, at), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05); };
const nz = (f, q, v, d, at = 0) => { if (!ac || mute) return; const t = ac.currentTime + Math.max(0, at), n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 6); const s = ac.createBufferSource(), bf = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; bf.type = 'bandpass'; bf.frequency.value = f; bf.Q.value = q; g.gain.value = v; s.connect(bf); bf.connect(g); g.connect(bus); s.start(t); };
export const fx = {
  tick: (hi, at = 0) => { nz(hi ? 2600 : 1900, 6, hi ? .9 : .6, .05, at); tone(hi ? 1760 : 1320, hi ? .1 : .07, .05, 'sine', at); }, // 메트로놈 나무 소리
  pop: () => tone(660, .06, .07, 'sine', 0, 990), ok: () => { tone(1046.5, .05, .35, 'sine'); tone(1568, .04, .4, 'sine', .07); }, no: () => tone(196, .08, .22, 'triangle', 0, 150),
  star: () => [0, 4, 7, 12].forEach((s, i) => tone(523.25 * 2 ** (s / 12), .06, .5, 'sine', i * .09)),
  clap: () => { if (!ac || mute) return; const sr = ac.sampleRate, n = Math.floor(sr * 3.6), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let k = 0; k < 520; k++) { const t = Math.random() ** .8 * 3.3, w = Math.min(1, t / .35) * Math.max(0, 1 - Math.max(0, t - 2.2) / 1.1), i0 = Math.floor(t * sr), L = Math.floor(sr * (.006 + Math.random() * .01)), a = (.25 + Math.random() * .5) * w; if (Math.random() > w + .05) continue; for (let i = 0; i < L && i0 + i < n; i++) x[i0 + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / L * 4); } } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .7; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(bus); s.start(ac.currentTime + .05); } // 손뼉 소리: 많은 사람이 짧게 치는 소리를 겹쳐 만든 박수
};
