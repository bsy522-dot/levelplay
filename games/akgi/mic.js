/* 마이크로 줄 맞추기: 진짜 악기 소리를 듣고 가장 가까운 줄(음)과 센트 차이를 알려 준다.
   소리는 이 기기 안에서만 재고 어디에도 보내거나 저장하지 않는다. */
import * as A from './snd.js';
let st = null;
/* 마이크 켜기: 말소리용 잡음 지우기·음량 자동 맞춤을 끄고 날 소리를 받는다(높이가 덜 흔들린다) */
export async function start() {
  stop(); A.on(); const ac = A.ctx(); if (ac.state == 'suspended') await ac.resume();
  const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const src = ac.createMediaStreamSource(s), an = ac.createAnalyser(); an.fftSize = 4096; src.connect(an);
  st = { s, src, an, buf: new Float32Array(an.fftSize), hist: [], rms: 0 }; return true;
}
export function stop() { if (!st) return; try { st.s.getTracks().forEach(t => t.stop()); st.src.disconnect(); } catch (e) { } st = null; }
export const on = () => !!st, level = () => st ? st.rms : 0;
/* 지금 들리는 높이(Hz). 소리가 작거나 흐리면 0. 최근 다섯 번의 가운데 값을 써서 활 긁는 소리에 덜 흔들린다 */
export function read() {
  if (!st) return 0; const { an, buf } = st; an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) e += v * v; st.rms = Math.sqrt(e / buf.length);
  const f = st.rms > .006 ? A.pitch(buf, A.ctx().sampleRate, 0, buf.length) : 0; st.hist.push(f); if (st.hist.length > 5) st.hist.shift();
  const h = st.hist.filter(x => x > 0).sort((a, b) => a - b); return h.length >= 3 ? h[h.length >> 1] : 0;
}
/* 높이 → 가장 가까운 목표(미디 번호 목록)와 센트 차이 */
export const nearest = (f, L) => { if (!f) return null; const m = 69 + 12 * Math.log2(f / 440); let b = L[0]; for (const x of L) if (Math.abs(x - m) < Math.abs(b - m)) b = x; return { m: b, c: (m - b) * 100 }; };
