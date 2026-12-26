// 피아노 한 음 만들기(따로 도는 일꾼): 줄 1~3개의 미세한 어긋남(맥놀이), 배음이 정수배보다 조금 높음(비조화성),
// 망치 자리 때문에 빠지는 배음, 높은 배음일수록 빨리 사라짐, 처음 빠르고 나중 느린 두 단계 감쇠, 망치 '툭' 소리
onmessage = e => { for (const m of e.data.ms) { const d = (e.data.k == 'cel' ? cel : make)(m, e.data.sr); postMessage({ m, d }, [d.buffer]); } };
// 첼레스타(선물 소리): 펠트 망치가 쇠막대를 치고 나무 울림통이 받쳐 주는 종소리. 기음이 크고, 두 옥타브 위 배음이 짧게 반짝, 높을수록 빨리 사라짐
function cel(m, sr) {
  const f0 = 440 * 2 ** ((m - 69) / 12), T = Math.min(4, Math.max(.45, 2.8 * 2 ** (-(m - 60) / 30))), dur = Math.min(5, T * 1.6 + .3), N = Math.floor(dur * sr), out = new Float32Array(N);
  let seed = m * 131; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [r, a, tau] of [[1, 1, T], [2, .1, T * .5], [4, .22, T * .22], [6.27, .06, T * .1], [9.36, .035, T * .06], [1.003, .25, T * .8]]) {
    const f = f0 * r; if (f > sr * .45) continue; const w = 2 * Math.PI * f / sr, d = Math.exp(-1 / (sr * tau)), cr = Math.cos(w) * d, ci = Math.sin(w) * d, ph = rnd() * 6.283; let re = Math.cos(ph) * a, im = Math.sin(ph) * a;
    for (let n = 0; n < N; n++) { out[n] += im; const t = re * cr - im * ci; im = re * ci + im * cr; re = t; }
  }
  const hn = Math.floor(sr * .008); let lp = 0, pk = 0;
  for (let n = 0; n < N; n++) { let v = out[n] * Math.min(1, n / (sr * .001)); if (n < hn) { lp += ((rnd() * 2 - 1) - lp) * .5; v += lp * .25 * (1 - n / hn); } out[n] = v; const q = Math.abs(v); if (q > pk) pk = q; }
  const fo = Math.floor(sr * .2), g = .85 / (pk || 1); for (let n = 0; n < N; n++) out[n] *= g * (n > N - fo ? .5 + .5 * Math.cos(Math.PI * (n - N + fo) / fo) : 1);
  return out;
}
function make(m, sr) {
  const f0 = 440 * 2 ** ((m - 69) / 12), dur = Math.max(1.6, 7.6 - (m - 21) * .069), N = Math.floor(dur * sr), out = new Float32Array(N);
  const T60 = 30 * 2 ** (-(m - 21) / 20), ta = T60 / 6.91, tp = ta / 4.5, B = 2.5e-4 * 2 ** ((m - 60) / 12), x0 = 1 / 8.3, p = 1.05;
  const ns = m < 31 ? 1 : m < 48 ? 2 : 3, dc = .3 + .3 * (m / 108), off = ns == 1 ? [0] : ns == 2 ? [-dc / 2, dc / 2] : [-dc, .05, dc * .8];
  let seed = m * 977; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const K = Math.max(1, Math.min(70, Math.floor(9500 / f0)));
  for (let k = 1; k <= K; k++) {
    const fk = k * f0 * Math.sqrt(1 + B * k * k); if (fk > sr * .45) break;
    const rad = fk * fk / (fk * fk + 95 * 95) / (1 + (fk / 4300) ** 2) * (1 + .5 * Math.exp(-(((fk - 600) / 500) ** 2)));
    const A = Math.abs(Math.sin(Math.PI * k * x0)) / k ** p * rad, a = (k - 1) * f0 / 1400 + (fk > 3000 ? (fk - 3000) / 2500 : 0); // 높은 배음 빨리 사라짐
    const S = k <= 7 ? off : [0];
    for (const c of S) {
      const w = 2 * Math.PI * fk * 2 ** (c / 1200) / sr, r = Math.exp(-a / sr), cr = Math.cos(w) * r, ci = Math.sin(w) * r, ph = rnd() * 6.283;
      let re = Math.cos(ph) * A / S.length, im = Math.sin(ph) * A / S.length;
      const L = Math.min(N, Math.ceil(sr * Math.min(dur, 9 / Math.max(a, .1)))); // 다 사라진 배음은 더 안 셈
      for (let n = 0; n < L; n++) { out[n] += im; const t = re * cr - im * ci; im = re * ci + im * cr; re = t; }
    }
  }
  // 두 단계 감쇠 + 처음 1.5ms 부드럽게 + 망치 소리
  const th = .004 + .014 * (108 - m) / 87, hn = Math.floor(sr * th * 8); let lp = 0, l2 = 0, pk = 0;
  for (let n = 0; n < N; n++) {
    const t = n / sr; let v = out[n] * (.58 * Math.exp(-t / tp) + .42 * Math.exp(-t / ta));
    if (n < hn) { const z = rnd() * 2 - 1; lp += (z - lp) * .35; l2 += (lp - l2) * .04; v += (lp - l2) * .22 * Math.exp(-t / th) + Math.sin(2 * Math.PI * (55 + m * .6) * t) * .1 * Math.exp(-t / .03) * (m < 60 ? 1 : .4); }
    v *= Math.min(1, n / (sr * .0015)); out[n] = v; const q = Math.abs(v); if (q > pk) pk = q;
  }
  const fo = Math.floor(sr * .45), g = (m > 72 ? 1 - (m - 72) / 36 * .32 : 1) * .9 / (pk || 1);
  for (let n = 0; n < N; n++) out[n] *= g * (n > N - fo ? .5 + .5 * Math.cos(Math.PI * (n - N + fo) / fo) : 1);
  return out;
}
