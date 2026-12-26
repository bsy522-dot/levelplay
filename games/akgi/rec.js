/* 녹음 소리: 우리 PC 의 '악기 하나로'(akgi-hanaro)에 이미 있던 낱음 녹음을 그대로 옮겨 쓴다(새로 내려받지 않음).
   바이올린 = VSCO2 Community Edition 녹음(tonejs-instruments 판) 11음, 색소폰 = tonejs-instruments saxophone 8음. 둘 다 CC BY 3.0.
   가까운 녹음을 재생 속도로 옮겨 그 음을 내고, 끝부분 1초(색소폰 0.8초)를 되풀이해 활·숨이 이어지는 동안 소리가 이어진다.
   활 빠르기 = 크기, 활 무게 = 밝기, 너무 세게 누르면 긁힘·너무 살살이면 쉬익 소리를 합성음과 같은 기준으로 얹는다. */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* [미디 번호(실제 소리), 파일 이름, 되풀이 시작(초), 되풀이 끝(초)] — 되풀이 구간은 악기 하나로 manifest.json 값 그대로 */
export const BANK = {
  violin: { dir: 'rec/violin/', notes: [[55, 'G3', 2.20002, 3.20005], [57, 'A3', 2.2, 3.2], [60, 'C4', 2.20143, 3.20286], [64, 'E4', 2.20113, 3.20227], [67, 'G4', 2.20002, 3.20005], [69, 'A4', 2.2, 3.2], [72, 'C5', 2.19952, 3.19905], [76, 'E5', 2.19961, 3.19923], [79, 'G5', 2.20002, 3.20005], [81, 'A5', 2.2, 3.2], [84, 'C6', 2.20048, 3.20095]] },
  alto: { dir: 'rec/sax/', notes: [[55, 'G3', 1.30102, 2.10204], [58, 'As3', 1.298, 2.09601], [61, 'Cs4', 1.30091, 2.10181], [64, 'E4', 1.30091, 2.10181], [67, 'G4', 1.30102, 2.10204], [70, 'As4', 1.30016, 2.10032], [73, 'Cs5', 1.29912, 2.09823], [76, 'E5', 1.29939, 2.09878]] }
};
/* 높이 보정(센트): 녹음을 4초 동안 1024 표본마다 재어, 비브라토로 흔들리는 높이의 가운데 80% 평균을 낸 값(1227 측정).
   바이올린 녹음은 연주자의 비브라토가 들어 있어 라(A4)·미(E5)가 13~14센트 높게 녹음돼 있었다 → 재생 속도로 되돌린다 */
export const TUNE = { violin: { G3: -0.5, A3: -1.7, C4: 5.2, E4: 1.9, G4: 0.8, A4: 14.1, C5: 3.0, E5: 12.9, G5: 3.5, A5: 4.8, C6: -8.2 }, alto: { G3: -0.1, As3: 0, Cs4: 0.1, E4: 0, G4: -1, As4: -0.6, Cs5: -0.2, E5: -0.2 } };
const BUF = new Map(); let loading = null;
/* 녹음 불러오기(한 번만). 못 불러오면 false — 그때는 합성음을 그대로 쓴다 */
export function load(ctx, kinds = ['violin', 'alto']) {
  if (loading) return loading;
  loading = Promise.all(kinds.flatMap(k => BANK[k].notes.map(async n => { const key = k + n[1]; if (BUF.has(key)) return; const r = await fetch(BANK[k].dir + n[1] + '.mp3'); if (!r.ok) throw new Error(r.status); BUF.set(key, await ctx.decodeAudioData(await r.arrayBuffer())); })))
    .then(() => true, () => { loading = null; return false; });
  return loading;
}
export const has = kind => !!BANK[kind] && BANK[kind].notes.every(n => BUF.has(kind + n[1]));
export const buf = (kind, name) => BUF.get(kind + name);
const near = (kind, m) => { let b = BANK[kind].notes[0]; for (const n of BANK[kind].notes) if (Math.abs(n[0] - m) < Math.abs(b[0] - m) || (Math.abs(n[0] - m) == Math.abs(b[0] - m) && n[0] > m)) b = n; return b; };
/* 녹음으로 내는 목소리 하나. 바이올린은 Bowed, 색소폰은 Reed 와 같은 손잡이(note·drive·stop·vib·end)를 가진다 */
export function Sampled(ctx, out, kind) {
  const bow = kind == 'violin', amp = ctx.createGain(), lp = ctx.createBiquadFilter(), nz = ctx.createBufferSource(), nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0);
  let s = 777; for (let i = 0; i < nd.length; i++) { s = s * 16807 % 2147483647; nd[i] = s / 1073741823.5 - 1; }
  nz.buffer = nb; nz.loop = true; const nf = ctx.createBiquadFilter(), gN = ctx.createGain(); nf.type = 'bandpass'; nf.frequency.value = bow ? 2600 : 3200; nf.Q.value = .7; gN.gain.value = 0; nz.connect(nf).connect(gN).connect(amp);
  lp.type = 'lowpass'; lp.frequency.value = 7000; lp.Q.value = .5; lp.connect(amp); amp.gain.value = 0; amp.connect(out); nz.start();
  const lfo = ctx.createOscillator(), gV = ctx.createGain(); lfo.frequency.value = bow ? 5.6 : 5; gV.gain.value = 0; lfo.connect(gV); lfo.start();
  const st = { m: 0, L: 0, on: 0, open: 1, vib: 1, b: 0 }, set = (p, v, t, k = .016) => p.setTargetAtTime(v, t, k);
  let cur = null;   // { src, g, n }
  const rate = (n, m) => 2 ** ((m - n[0]) / 12 - (TUNE[kind][n[1]] || 0) / 1200);
  /* 새 녹음 하나 틀기: 처음 댈 때는 처음부터(활·숨이 닿는 소리까지), 이어서 음만 바뀌면 되풀이 구간부터 */
  const play = (n, m, t, from) => { const b = buf(kind, n[1]); if (!b) return null; const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.loop = true; src.loopStart = n[2]; src.loopEnd = n[3]; src.playbackRate.setValueAtTime(rate(n, m), t); gV.connect(src.detune);
    g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t, from ? .008 : .004); src.connect(g).connect(lp); src.start(t, from); return { src, g, n }; };
  const drop = (c, t, k = .03) => { if (!c) return; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, k); try { c.src.stop(t + k * 8); } catch (e) { } setTimeout(() => { try { gV.disconnect(c.src.detune); } catch (e) { } }, (k * 8 + .2) * 1000 + Math.max(0, t - ctx.currentTime) * 1000); };
  return {
    kind, st, rec: 1,
    note(m, t = ctx.currentTime, glide = .01) { st.m = m; if (!cur) return; const n = near(kind, m); if (n == cur.n) { glide ? cur.src.playbackRate.setTargetAtTime(rate(n, m), t, glide) : cur.src.playbackRate.setValueAtTime(rate(n, m), t); } else if (st.on) { drop(cur, t + .015, .03); cur = play(n, m, t, n[2]); } },   /* 다른 녹음으로 넘어갈 때: 새 녹음은 소리가 자리 잡은 구간부터 빠르게 올리고, 옛 녹음은 조금 겹친 뒤 내려 소리가 꺼지지 않게 */
    /* 바이올린: drive(활 빠르기, 무게, 때, {open}) → 0 알맞음, -1 쉬익, 1 긁힘 / 색소폰: drive(숨 세기, 때) */
    drive(a, b, c, d) {
      let L, q = 0, t, o; if (bow) { const v = a, p = b; t = c ?? ctx.currentTime; o = d || {}; const vn = clamp(v / 50), lo = .2 + .18 * vn, hi = .62 + .3 * vn, w = v > .5 ? sm(lo, lo - .16, p) : 0, cc = v > .5 ? sm(hi, hi + .16, p) : 0;
        L = clamp(v / 42) ** .55 * (.6 + .4 * clamp(p / .6)); set(lp.frequency, 2200 + 9000 * clamp(p) * (1 - .6 * w), t, .03); set(gN.gain, L * (.012 + .08 * w + .05 * cc), t); q = w > .5 ? -1 : cc > .5 ? 1 : 0; st.open = !!o.open; }
      else { const bb = a; t = b ?? ctx.currentTime; o = c || {}; L = sm(.14, .34, bb) * (.45 + .55 * bb); st.b = bb; set(lp.frequency, 1800 + 9000 * bb, t, .03); set(gN.gain, bb > .04 ? .01 + .03 * (1 - bb) : 0, t); }
      const on = L > .02; if (on && !st.on) { drop(cur, t, .02); cur = play(near(kind, st.m || 69), st.m || 69, t, 0); }
      st.on = on; st.L = L; const vd = st.vib && on && !st.open ? (o.vd ?? (bow ? 12 : 8)) : 0; set(gV.gain, vd, t, vd ? .3 : .05);
      set(amp.gain, on ? (bow ? .62 : .55) * L : 0, t, on ? .012 : (st.open ? .3 : .08)); if (!on && cur) { const c0 = cur; cur = null; drop(c0, t, st.open ? .3 : .08); } return q;
    },
    stop(t = ctx.currentTime) { st.on = 0; set(amp.gain, 0, t, st.open ? .3 : .08); set(gN.gain, 0, t, .05); if (cur) { drop(cur, t, st.open ? .3 : .08); cur = null; } },
    body() { }, odd() { }, vib(on) { st.vib = on; },
    end() { try { nz.stop(); lfo.stop(); if (cur) cur.src.stop(); amp.disconnect(); } catch (e) { } }
  };
}
