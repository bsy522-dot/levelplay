// 소리판: 바이올린(활로 켜는 줄)과 색소폰(리드) 소리를 그 자리에서 코드로 만든다(합성음). 음 높이는 라 = 440Hz 기준
// 바이올린·알토는 '녹음 소리'(rec.js, 악기 하나로에서 옮긴 낱음 녹음)가 기본이고, 녹음을 못 불러오거나 설정에서 끄면 이 합성음을 쓴다
import * as REC from './rec.js';
// 바이올린: 활이 줄을 붙잡았다 놓는 '헬름홀츠 운동' → 톱니꼴 떨림, 몸통 울림 띠(공기 울림 A0·나무 울림 B1·브리지 언덕), 활 소리, 비브라토.
//   활 무게가 모자라면 배음만 휘파람처럼(표면 소리), 넘치면 줄이 제멋대로 미끄러져 긁힘(지글거림)
// 색소폰: 원뿔 관이라 홀수·짝수 배음이 함께, 리드 숨소리, 음마다 다른 밝기(낮은 음 밝고 높은 음 부드럽게), 혀로 끊는 첫소리
export const hz = m => 440 * 2 ** ((m - 69) / 12);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let ac = null, bus, comp, an, mute = 0, vol = .9; const cache = new WeakMap();
const C = ctx => { let c = cache.get(ctx); if (!c) cache.set(ctx, c = {}); return c; };
/* 늘 같은 잡음(시험에서 같은 결과가 나오게 씨앗을 고정) */
const noise = ctx => { const c = C(ctx); if (!c.nb) { const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let s = 12345; for (let i = 0; i < n; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; } c.nb = b; } const src = ctx.createBufferSource(); src.buffer = c.nb; src.loop = true; return src; };
/* 톱니꼴(바이올린 줄): n번째 배음 1/n, 아주 높은 배음은 부드럽게 줄임 */
const wave = (ctx, k) => { const c = C(ctx); if (c[k]) return c[k]; const N = 72, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) { if (k == 'saw') im[n] = (n % 2 ? 1 : -1) / n / (1 + (n / 26) ** 2); if (k == 'reed') im[n] = 1 / n ** 1.05 * (n % 2 ? 1 : .82) / (1 + (n / 30) ** 2); if (k == 'odd') im[n] = n % 2 ? 1 / n ** 1.05 : 0; }
  return c[k] = ctx.createPeriodicWave(re, im); };
const G = (ctx, v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; }, F = (ctx, type, f, q = .7, db = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = db; return b; };
/* 몸통 울림 띠(Hz, 날카로움 Q, 세기 dB): 소리 맛을 내려는 어림값. 출처로 확인된 것은 300Hz 근처 공기 울림 하나뿐이라 화면에는 숫자를 쓰지 않는다 */
const BODY = { violin: [[280, 6, 5], [405, 5, 2], [470, 9, 7], [545, 9, 6], [700, 3, 2], [1100, 2, -3], [1550, 2, 1.5], [2500, 1.1, 6], [3600, 1.6, 2], [5600, 1, -7]], viola: [[230, 6, 5], [340, 5, 2], [390, 8, 7], [450, 8, 6], [600, 3, 2], [950, 2, -3], [1350, 2, 1.5], [2100, 1.1, 5], [3100, 1.6, 2], [5000, 1, -8]] };
/* 활로 켜는 줄 하나 */
export function Bowed(ctx, out, kind = 'violin') {
  const t0 = ctx.currentTime, osc = ctx.createOscillator(), oW = ctx.createOscillator(), oS = ctx.createOscillator(), lfo = ctx.createOscillator(), nz = noise(ctx);
  osc.setPeriodicWave(wave(ctx, 'saw')); oW.type = 'sine'; oS.type = 'square'; lfo.frequency.value = 5.6;
  const gH = G(ctx), gW = G(ctx), gS = G(ctx), gN = G(ctx), gC = G(ctx), am = G(ctx), gJ = G(ctx), gV = G(ctx), mixN = G(ctx, 1), amp = G(ctx), gBody = G(ctx, 1), gDry = G(ctx, 0);
  osc.connect(gH); oW.connect(gW); oS.connect(gS); nz.connect(F(ctx, 'bandpass', 2800, .6)).connect(gN); nz.connect(F(ctx, 'bandpass', 1500, .7)).connect(gC); osc.connect(am); am.connect(gC.gain);
  nz.connect(F(ctx, 'lowpass', 28, .7)).connect(gJ); lfo.connect(gV); for (const o of [osc, oW, oS]) { gJ.connect(o.detune); gV.connect(o.detune); }
  for (const g of [gH, gW, gS, gN, gC]) g.connect(mixN);
  let n = mixN; for (const [f, q, db] of BODY[kind]) { const b = F(ctx, 'peaking', f, q, db); n.connect(b); n = b; } n.connect(F(ctx, 'highpass', kind == 'viola' ? 110 : 160, .7)).connect(F(ctx, 'lowpass', 7800, .5)).connect(gBody).connect(amp);
  mixN.connect(F(ctx, 'highpass', 500, .7)).connect(gDry).connect(amp); amp.connect(out);
  for (const o of [osc, oW, oS, lfo, nz]) o.start(t0);
  const st = { m: 0, L: 0, on: 0, open: 1, vib: 1, held: 0 }, tc = .016;
  const set = (p, v, t, k = tc) => p.setTargetAtTime(v, t, k);
  return {
    kind, st,
    /* 음 높이(실제 소리 기준 미디 번호). 이어서 켜면 끊지 않고 미끄러지듯 바꾼다 */
    note(m, t = ctx.currentTime, glide = .01) { const f = hz(m); st.m = m; for (const [o, k] of [[osc, 1], [oW, 2], [oS, .5]]) glide ? o.frequency.setTargetAtTime(f * k, t, glide) : o.frequency.setValueAtTime(f * k, t); },
    /* 활: v 빠르기(cm/초), p 무게(0~1), open 빈 줄이면 비브라토 없음. 돌려주는 값 q: 0 알맞음, -1 표면 소리, 1 긁힘 */
    drive(v, p, t = ctx.currentTime, o = {}) {
      const vn = clamp(v / 50), lo = .2 + .18 * vn, hi = .62 + .3 * vn, w = v > .5 ? sm(lo, lo - .16, p) : 0, c = v > .5 ? sm(hi, hi + .16, p) : 0, L = clamp(v / 42) ** .55 * (.6 + .4 * clamp(p / .6));
      set(gH.gain, L * (1 - .85 * w) * (1 - .3 * c), t); set(gW.gain, L * w * .3, t); set(gS.gain, L * c * .16, t); set(gC.gain, L * c * .45, t); set(am.gain, L * c * .45, t); set(gJ.gain, c * 38, t, .03); set(gN.gain, L * (.02 + .12 * w + .05 * c), t);
      const on = L > .02; if (on && !st.on) { set(gN.gain, L * .25 + .05, t, .004); set(gN.gain, L * (.02 + .12 * w + .05 * c), t + .03); } // 활을 처음 댈 때의 사각 소리
      st.on = on; st.L = L; st.open = !!o.open; const vd = st.vib && !o.open && on ? (o.vd ?? 16) : 0; set(gV.gain, vd, t, vd ? .25 : .05); set(amp.gain, on ? .42 : 0, t, on ? .012 : (o.open ? .35 : .1)); return w > .5 ? -1 : c > .5 ? 1 : 0;
    },
    stop(t = ctx.currentTime) { st.on = 0; for (const g of [gH, gW, gS, gC, am, gN]) set(g.gain, 0, t, st.open ? .3 : .08); set(gV.gain, 0, t, .05); set(amp.gain, 0, t + .02, st.open ? .4 : .1); },
    body(on, t = ctx.currentTime) { set(gBody.gain, on ? 1 : 0, t, .05); set(gDry.gain, on ? 0 : .22, t, .05); },
    vib(on) { st.vib = on; },
    end() { try { for (const o of [osc, oW, oS, lfo, nz]) o.stop(); amp.disconnect(); } catch { } }
  };
}
/* 리드로 부는 관(색소폰) */
export function Reed(ctx, out, kind = 'alto') {
  const t0 = ctx.currentTime, osc = ctx.createOscillator(), lfo = ctx.createOscillator(), nz = noise(ctx);
  osc.setPeriodicWave(wave(ctx, 'reed')); lfo.frequency.value = 5;
  const lp = F(ctx, 'lowpass', 2000, .6), gV = G(ctx), gB = G(ctx), gB2 = G(ctx), amp = G(ctx), tone = G(ctx, 1), mixN = G(ctx, 1);
  osc.connect(lp).connect(tone).connect(mixN); nz.connect(F(ctx, 'bandpass', 2300, .8)).connect(gB).connect(mixN); nz.connect(F(ctx, 'lowpass', 700, .7)).connect(gB2).connect(mixN); lfo.connect(gV).connect(osc.detune);
  let n = mixN; for (const [f, q, db] of kind == 'tenor' ? [[420, 1.4, 4], [1000, 2, 5], [2300, 2, -2]] : [[580, 1.5, 4], [1350, 2.2, 5], [2900, 2, -2]]) { const b = F(ctx, 'peaking', f, q, db); n.connect(b); n = b; } n.connect(F(ctx, 'highpass', 80, .7)).connect(amp); amp.connect(out);
  for (const o of [osc, lfo, nz]) o.start(t0);
  const st = { m: 0, b: 0, on: 0, vib: 1, since: 0 }, set = (p, v, t, k = .015) => p.setTargetAtTime(v, t, k);
  /* 음마다 밝기: 낮은 음은 배음이 많아 밝고(차단 주파수가 기음의 여러 배), 높은 음은 부드럽다 */
  const bright = (m, b) => hz(m) * (kind == 'tenor' ? 11 - (m - 44) * .3 : 10 - (m - 51) * .28) * (.55 + .9 * b);
  const R = {
    kind, st,
    note(m, t = ctx.currentTime, glide = .012) { st.m = m; glide ? osc.frequency.setTargetAtTime(hz(m), t, glide) : osc.frequency.setValueAtTime(hz(m), t); set(lp.frequency, clamp(bright(m, st.b || .6), 300, 12000), t, .03); },
    /* 숨: b 0~1. 너무 약하면 바람 소리만, 처음 불 때 혀로 끊는 소리와 살짝 낮게 들어가는 음 */
    drive(b, t = ctx.currentTime, o = {}) {
      const L = sm(.14, .34, b) * (.45 + .55 * b), was = st.on; st.b = b; st.on = L > .02;
      if (st.on && !was) { osc.detune.cancelScheduledValues(t); osc.detune.setValueAtTime(o.scoop ?? -28, t); osc.detune.setTargetAtTime(0, t, .025); set(gB.gain, .16, t, .003); st.since = t; }
      set(gB.gain, b > .04 ? .025 + .05 * (1 - b) + (b < .14 ? .05 : 0) : 0, t + (st.on && !was ? .03 : 0), .02); set(gB2.gain, b > .04 ? .03 * b : 0, t, .02);
      set(amp.gain, st.on ? .4 * L / (.45 + .55 * .6) : b > .04 ? .35 : 0, t, st.on ? .018 : .04); set(lp.frequency, clamp(bright(st.m || 60, b), 300, 12000), t, .03);
      const vd = st.vib && st.on ? (o.vd ?? 10) : 0; set(gV.gain, vd, t + (vd ? .35 : 0), vd ? .3 : .05); return 0;
    },
    stop(t = ctx.currentTime) { st.on = 0; st.b = 0; set(amp.gain, 0, t, .04); set(gB.gain, 0, t, .03); set(gB2.gain, 0, t, .03); set(gV.gain, 0, t, .05); },
    odd(on) { osc.setPeriodicWave(wave(ctx, on ? 'odd' : 'reed')); },
    vib(on) { st.vib = on; },
    end() { try { for (const o of [osc, lfo, nz]) o.stop(); amp.disconnect(); } catch { } }
  };
  return R;
}
/* ---------- 살아 있는 소리 장치 ---------- */
const room = ctx => { const sr = ctx.sampleRate, n = Math.floor(sr * 1.3), b = ctx.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0, s = 99 + c; for (let i = 0; i < n; i++) { s = s * 16807 % 2147483647; const t = i / sr; lp += ((s / 1073741823.5 - 1) - lp) * (.5 - .35 * Math.min(1, t / 1.1)); d[i] = t < .008 ? 0 : lp * Math.exp(-t / .32) * .8; } for (const [tt, a] of [[.011, .5], [.017, .35], [.023, .3]]) d[Math.floor(tt * sr) + c * 7] += a; } return b; };
export const on = () => { try { if (!ac) { ac = new (window.AudioContext || window['webkitAudioContext'])({ latencyHint: 'interactive' }); comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 3; comp.knee.value = 10; comp.attack.value = .004; comp.release.value = .2;
      bus = G(ac, mute ? 0 : vol); const dry = G(ac, 1), wet = ac.createConvolver(), wg = G(ac, .22); wet.buffer = room(ac); bus.connect(dry); bus.connect(wet); wet.connect(wg); dry.connect(comp); wg.connect(comp); comp.connect(ac.destination); an = ac.createAnalyser(); an.fftSize = 4096; an.smoothingTimeConstant = .5; bus.connect(an); recLoad(); }
    if (ac.state == 'suspended') ac.resume(); } catch { } };
export const ctx = () => ac, now = () => ac ? ac.currentTime : 0, ready = () => !!ac;
const V0 = {}; export const voice = kind => { if (!ac) return null; if (!V0[kind]) { const k0 = kind.replace(/2$/, ''); V0[kind] = recOn && REC.has(k0) ? REC.Sampled(ac, bus, k0) : k0 == 'violin' || k0 == 'viola' ? Bowed(ac, bus, k0) : Reed(ac, bus, k0); } return V0[kind]; };
/* 녹음 소리 켜고 끄기: 지금 목소리를 내려놓고 다음 소리부터 바뀐다 */
let recOn = 1; export const useRec = v => { recOn = v ? 1 : 0; for (const k of Object.keys(V0)) if (/^(violin|alto)/.test(k)) { const o = V0[k]; delete V0[k]; o.stop(); setTimeout(() => o.end(), 800); } }, recState = () => ({ on: recOn, violin: REC.has('violin'), alto: REC.has('alto') });
/* 녹음 불러오기(처음 소리를 켤 때 한 번). 다 불러오면 그때부터 녹음 소리로 */
const recLoad = () => REC.load(ac).then(ok => { if (ok && recOn) useRec(1); return ok; });
export const hushAll = () => { for (const k in V0) V0[k].stop(); };
export const setMute = v => { mute = v ? 1 : 0; if (bus) bus.gain.setTargetAtTime(mute ? 0 : vol, ac.currentTime, .02); }, isMute = () => mute;
/* 손가락으로 뜯기(피치카토): 뜯는 자리(줄 길이의 약 1/5)에 맞춘 배음을 더하고, 높은 배음일수록 빨리 사라지게.
   기음을 그 음 높이 그대로 만들어 음 높이가 정확하다. 같은 음은 다시 만들지 않고 모아 둔다 */
export function pluckData(m, sr = 44100, dur = 1.5) { const f = hz(m), n = Math.floor(sr * dur), d = new Float32Array(n), K = Math.max(1, Math.min(22, Math.floor(8500 / f))), beta = .19;
  for (let k = 1; k <= K; k++) { const a = Math.abs(Math.sin(Math.PI * k * beta)) / (k ** 1.6), tau = .62 * (440 / f) ** .25 / (1 + .4 * (k - 1) ** 1.25), w = 2 * Math.PI * f * k / sr, cw = Math.cos(w), sw = Math.sin(w), r = Math.exp(-1 / (sr * tau)); let re = 0, im = a;
    for (let i = 0; i < n; i++) { d[i] += im; const nr = (re * cw - im * sw) * r; im = (re * sw + im * cw) * r; re = nr; } }
  const at = Math.floor(sr * .0025); let mx = 0; for (let i = 0; i < n; i++) { if (i < at) d[i] *= i / at; mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= mx || 1; return d; }
const PZ = new Map(), PZB = {}, PZS = [];
const pzBody = kind => { if (PZB[kind]) return PZB[kind]; const inp = G(ac, 1); let n = inp; for (const [f, q, db] of BODY[kind]) { const b = F(ac, 'peaking', f, q, db * .8); n.connect(b); n = b; } n.connect(F(ac, 'highpass', kind == 'viola' ? 110 : 160, .7)).connect(bus); return PZB[kind] = inp; };
export const pluck = (m, kind = 'violin', s = 0, v = .5) => { if (!ac) return; const key = Math.round(m * 4) / 4; let b = PZ.get(key); if (!b) { const d = pluckData(key, ac.sampleRate); b = ac.createBuffer(1, d.length, ac.sampleRate); b.copyToChannel(d, 0); PZ.set(key, b); }
  const t = ac.currentTime, old = PZS[s]; if (old) { try { old.g.gain.setTargetAtTime(0, t, .02); old.src.stop(t + .15); } catch { } }
  const src = ac.createBufferSource(), g = G(ac, v); src.buffer = b; src.connect(g); g.connect(pzBody(kind)); src.start(t); PZS[s] = { src, g }; pluck.n = (pluck.n || 0) + 1; };
/* 작은 효과음 */
const tone = (f, v, d, type = 'sine', at = 0) => { if (!ac || mute) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .05); };
/* 반주: 부드러운 건반 소리(삼각파 + 한 옥타브 위 사인을 살짝, 서서히 잦아듦). ms = 미디 음들, v = 한 음 크기 */
export const accomp = (ms, v = .045, d = 1.2) => { if (!ac || mute) return; const t = ac.currentTime; for (const m of ms) { const f = hz(m), lo = m < 48;
  for (const [type, mul, a, dd] of [['triangle', 1, lo ? 1.5 : 1, d], ['sine', 2, .22, d * .45]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f * mul; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dd); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dd + .05); } } accomp.n = (accomp.n || 0) + 1; };
export const fx = {
  tick: (hi, at = 0) => { tone(hi ? 1900 : 1400, hi ? .12 : .08, .04, 'triangle', Math.max(0, at)); },
  ok: () => { tone(1046.5, .05, .3); tone(1568, .04, .35, 'sine', .06); }, no: () => tone(220, .06, .2, 'triangle'), pop: () => tone(880, .04, .06),
  star: i => tone(784 * [1, 1.26, 1.5][i % 3], .07, .5, 'sine'),
  fork: (f = 440, d = 2.2) => { if (!ac || mute) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .1); },
  clap: () => { if (!ac || mute) return; const sr = ac.sampleRate, n = Math.floor(sr * 3), b = ac.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let k = 0; k < 380; k++) { const t = Math.random() ** .8 * 2.7, w = Math.min(1, t / .3) * Math.max(0, 1 - Math.max(0, t - 1.8) / .9), i0 = Math.floor(t * sr), L = Math.floor(sr * (.006 + Math.random() * .01)), a = (.25 + Math.random() * .5) * w; for (let i = 0; i < L && i0 + i < n; i++) x[i0 + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / L * 4); } } const s = ac.createBufferSource(), f = F(ac, 'bandpass', 1500, .7), g = G(ac, .45); s.buffer = b; s.connect(f).connect(g).connect(bus); s.start(ac.currentTime + .05); }
};
/* ---------- 소리 재기(시험·악기 속 구경): 기음 높이·배음 세기·끊김 ---------- */
/* 자기상관으로 한 주기 길이를 찾고 포물선으로 다듬는다(추측값 없이 50~1500Hz 안을 다 본다) */
export function pitch(x, sr, a = 0, n = 0) {
  n ||= Math.min(x.length - a, 8192); const lo = Math.floor(sr / 1500), hi = Math.min(Math.floor(sr / 50), n >> 1), N = n - hi, r = new Float32Array(hi + 2); let e0 = 0; for (let i = 0; i < N; i++) e0 += x[a + i] * x[a + i];
  for (let k = lo; k <= hi + 1; k++) { let s = 0, e1 = 0; for (let i = 0; i < N; i++) { s += x[a + i] * x[a + i + k]; e1 += x[a + i + k] * x[a + i + k]; } r[k] = s / Math.sqrt(e0 * e1 + 1e-12); }
  let mx = 0; for (let k = lo + 1; k < hi; k++) if (r[k] > mx) mx = r[k]; if (mx < .3) return 0;
  for (let k = lo + 1; k < hi; k++) if (r[k] >= mx * .9 && r[k] >= r[k - 1] && r[k] >= r[k + 1]) { const d = (r[k - 1] - r[k + 1]) / (2 * (r[k - 1] - 2 * r[k] + r[k + 1])); return sr / (k + d); }
  return 0;
}
/* k배음 세기(괴르첼): 기음 f 의 1~K 배 */
export function harm(x, sr, f, K = 10, a = 0, n = 16384) { n = Math.min(n, x.length - a); const out = []; for (let k = 1; k <= K; k++) { const w = 2 * Math.PI * f * k / sr, c = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const win = .5 - .5 * Math.cos(2 * Math.PI * i / n), s0 = x[a + i] * win + c * s1 - s2; s2 = s1; s1 = s0; } out.push(Math.sqrt(s1 * s1 + s2 * s2 - c * s1 * s2) / n); } return out; }
/* 따로 만들어 보기: kind 악기, ev [{t, m, v, p, b}] (v 활 빠르기, p 활 무게, b 숨) */
export async function render(kind, ev, dur = 1.6, sr = 44100, o = {}) {
  const X = new OfflineAudioContext(1, Math.floor(sr * dur), sr), V1 = o.rec && REC.has(kind) ? REC.Sampled(X, X.destination, kind) : kind == 'violin' || kind == 'viola' ? Bowed(X, X.destination, kind) : Reed(X, X.destination, kind); V1.vib(!!o.vib); if (o.body === 0 && V1.body) V1.body(0);
  let first = 1; for (const e of ev) { if (e.m) V1.note(e.m, e.t, first ? 0 : .01); first = 0; if (e.stop) V1.stop(e.t); else if (V1.kind == 'violin' || V1.kind == 'viola') V1.drive(e.v ?? 30, e.p ?? .45, e.t, { open: e.open }); else V1.drive(e.b ?? .6, e.t); }
  const b = await X.startRendering(); return b.getChannelData(0);
}
export async function measure(kind, m, o = {}) { const sr = 44100, x = await render(kind, [{ t: 0, m, ...o }], 1.4, sr, o), f = pitch(x, sr, Math.floor(sr * .6), 16384); return { hz: f, want: hz(m), cents: f ? 1200 * Math.log2(f / hz(m)) : 999, h: harm(x, sr, f || hz(m), 10, Math.floor(sr * .5)), rms: Math.sqrt(x.slice(sr * .6, sr * .9).reduce((s, v) => s + v * v, 0) / (sr * .3)) }; }
/* 이어 켜기(레가토): 음을 바꾸는 동안 소리 크기가 얼마나 줄어드는지, 이웃한 두 표본의 가장 큰 차이 */
export async function legato(kind, ms, o = {}) { const sr = 44100, step = .5, ev = ms.map((m, i) => ({ t: .1 + i * step, m, ...o })), x = await render(kind, ev, .1 + ms.length * step + .2, sr, o), w = Math.floor(sr * .01), R = []; let jump = 0;
  for (let a = Math.floor(sr * .35); a + w < sr * (.1 + ms.length * step - .05); a += w) { let s = 0; for (let i = 0; i < w; i++) s += x[a + i] ** 2; R.push(Math.sqrt(s / w)); }
  for (let i = Math.floor(sr * .35); i < x.length - 1; i++) jump = Math.max(jump, Math.abs(x[i + 1] - x[i])); const med = [...R].sort((a, b) => a - b)[R.length >> 1]; return { min: Math.min(...R) / med, jump, peak: x.reduce((a, v) => Math.max(a, Math.abs(v)), 0) }; }
/* 지금 나는 소리의 높이(살아 있는 장치) */
export const live = () => { if (!an) return 0; const x = new Float32Array(an.fftSize); an.getFloatTimeDomainData(x); let e = 0; for (const v of x) e += v * v; if (e / x.length < 1e-6) return 0; return pitch(x, ac.sampleRate, 0, x.length); };
export const spectrum = (f, K = 10) => { if (!an || !f) return []; const d = new Float32Array(an.frequencyBinCount); an.getFloatFrequencyData(d); const bw = ac.sampleRate / an.fftSize, out = []; for (let k = 1; k <= K; k++) { const i = Math.round(f * k / bw); let m = -200; for (let j = i - 2; j <= i + 2; j++) if (d[j] > m) m = d[j]; out.push(m); } return out; };
