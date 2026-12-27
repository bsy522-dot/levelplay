// 색 계산: 물감·물감 섞기(쿠벨카-뭉크, 빛의 파장 31칸), 천 물들이기, 화면 색(sRGB), 색 차이(CIEDE2000). 화면·장면과 무관한 순수 계산
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const g = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2);
export const WL = Array.from({ length: 31 }, (_, i) => 400 + i * 10);
/* 사람 눈의 세 가지 감도(CIE 1931, Wyman·Sloan·Shirley 2013 어림)와 한낮 햇빛(D65) */
const D65 = [82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81, 114.86, 115.92, 108.81, 109.35, 107.8, 104.79, 107.69, 104.41, 104.05, 100, 96.33, 95.79, 88.69, 90.01, 89.6, 87.7, 83.29, 83.7, 80.03, 80.21, 82.28, 78.28, 69.72, 71.61];
const xb = l => 1.056 * g(l, 599.8, 37.9, 31) + .362 * g(l, 442, 16, 26.7) - .065 * g(l, 501.1, 20.4, 26.2), yb = l => .821 * g(l, 568.8, 46.9, 40.5) + .286 * g(l, 530.9, 16.3, 31.1), zb = l => 1.217 * g(l, 437, 11.8, 36) + .681 * g(l, 459, 26, 13.8);
const M = [[3.2406, -1.5372, -.4986], [-.9689, 1.8758, .0415], [.0557, -.204, 1.057]];
/* 파장마다 빨강·초록·파랑 화소에 얼마나 들어가는지: 흰 것(반사 1)이 정확히 흰색이 되게 맞춘다 */
export const WT = (() => { const w = WL.map((l, i) => { const s = D65[i], X = xb(l) * s, Y = yb(l) * s, Z = zb(l) * s; return M.map(r => r[0] * X + r[1] * Y + r[2] * Z); }), t = [0, 1, 2].map(k => w.reduce((a, v) => a + v[k], 0)); return w.map(v => v.map((x, k) => x / t[k])); })();
export const linOfR = R => { const o = [0, 0, 0]; R.forEach((r, i) => { for (let k = 0; k < 3; k++) o[k] += r * WT[i][k]; }); return o.map(v => clamp(v)); };
/* 화면 색 */
export const enc = c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055, dec = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
export const hexOfLin = l => '#' + l.map(c => Math.round(clamp(enc(clamp(c))) * 255).toString(16).padStart(2, '0')).join('');
export const linOfHex = h => [1, 3, 5].map(i => dec(parseInt(h.slice(i, i + 2), 16) / 255));
export const hexOfR = R => hexOfLin(linOfR(R));
/* 색 차이: Lab 과 CIEDE2000(Sharma·Wu·Dalal 2005) */
export const lab = l => { const [r, g2, b] = l, X = (.4124 * r + .3576 * g2 + .1805 * b) / .95047, Y = .2126 * r + .7152 * g2 + .0722 * b, Z = (.0193 * r + .1192 * g2 + .9505 * b) / 1.08883, f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116; return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; };
export const de00 = (p, q) => {
  const [L1, a1, b1] = p, [L2, a2, b2] = q, R = 180 / Math.PI, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2, G = .5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7))), A1 = a1 * (1 + G), A2 = a2 * (1 + G), c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2);
  const h = (b, a) => { if (!a && !b) return 0; const v = Math.atan2(b, a) * R; return v < 0 ? v + 360 : v; }, h1 = h(b1, A1), h2 = h(b2, A2), dL = L2 - L1, dC = c2 - c1; let dh = 0; if (c1 * c2) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 / R), Lb = (L1 + L2) / 2, cb = (c1 + c2) / 2; let hb = h1 + h2; if (c1 * c2) { if (Math.abs(h1 - h2) <= 180) hb /= 2; else hb = hb < 360 ? (hb + 360) / 2 : (hb - 360) / 2; }
  const T = 1 - .17 * Math.cos((hb - 30) / R) + .24 * Math.cos(2 * hb / R) + .32 * Math.cos((3 * hb + 6) / R) - .2 * Math.cos((4 * hb - 63) / R), dt = 30 * Math.exp(-(((hb - 275) / 25) ** 2)), Rc = 2 * Math.sqrt(cb ** 7 / (cb ** 7 + 25 ** 7)), SL = 1 + .015 * (Lb - 50) ** 2 / Math.sqrt(20 + (Lb - 50) ** 2), SC = 1 + .045 * cb, SH = 1 + .015 * cb * T, RT = -Math.sin(2 * dt / R) * Rc;
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
};
export const deHex = (a, b) => de00(lab(linOfHex(a)), lab(linOfHex(b)));
/* 쿠벨카-뭉크: 반사율 R ↔ 흡수/산란 K/S. 물감은 K/S 가 방울 수만큼 섞인다(산란이 같다고 보는 어림) */
export const ksOf = r => (1 - r) ** 2 / (2 * r), rOf = k => 1 + k - Math.sqrt(k * k + 2 * k);
const sig = (l, m, w) => 1 / (1 + Math.exp(-(l - m) / w)), spec = f => WL.map(l => clamp(f(l), .002, .985));
export const PAINT = {
  w: { t: '흰색', e: 'White', R: spec(() => .93) },
  y: { t: '노랑', e: 'Yellow', R: spec(l => .045 + .86 * sig(l, 496, 9)) },
  r: { t: '빨강', e: 'Red', R: spec(l => .045 + .84 * sig(l, 592, 12) + .2 * g(l, 420, 16, 26)) },
  b: { t: '파랑', e: 'Blue', R: spec(l => .035 + .48 * g(l, 466, 34, 44) + .13 * sig(l, 670, 12)) },
  k: { t: '검정', e: 'Black', R: spec(() => .035) },
  m: { t: '자홍', e: 'Magenta', R: spec(l => .05 + .5 * g(l, 420, 30, 34) + .8 * sig(l, 598, 12)) },
  c: { t: '청록', e: 'Cyan', R: spec(l => .04 + .62 * g(l, 478, 60, 42)) },
};
for (const p of Object.values(PAINT)) { p.K = p.R.map(ksOf); p.hex = hexOfR(p.R); }
/* 방울 수 {y:2,b:1} → 반사율 */
export const mixR = d => { const n = Object.values(d).reduce((a, v) => a + v, 0); if (!n) return null; return WL.map((_, i) => rOf(Object.entries(d).reduce((a, [k, v]) => a + v * PAINT[k].K[i], 0) / n)); };
export const mixHex = d => { const R = mixR(d); return R ? hexOfR(R) : null; };
export const mixLab = d => { const R = mixR(d); return R ? lab(linOfR(R)) : null; };
/* ---------- 천 물들이기: 흰 천에 물감(염료) 분자가 쌓일수록 K/S 가 더해진다 ---------- */
const CLOTH = spec(l => .8 + .06 * sig(l, 450, 20)), CK = CLOTH.map(ksOf);
export const DYE = {
  jjok: { t: '쪽', K: WL.map(l => 2.6 * g(l, 618, 45, 70) + .3 * g(l, 545, 30, 30) + .1 * g(l, 420, 20, 30) + .32) },   // 산화된 쪽(파랑)
  leuco: { t: '쪽 (공기 만나기 전)', K: WL.map(l => 2.4 * g(l, 420, 30, 38) + .25 * g(l, 640, 40, 40) + .02) },          // 물에서 막 나온 쪽(노르스름)
  chija: { t: '치자', K: WL.map(l => 2.8 * g(l, 448, 34, 24) + .02) },
  hong: { t: '홍화', K: WL.map(l => 2.4 * g(l, 528, 40, 34) + .7 * g(l, 450, 30, 30) + .01) },
  hy: { t: '홍화 노란 물', K: WL.map(l => .9 * g(l, 405, 25, 30) + .01) },
};
/* 천 {jjok, leuco, chija, hong, hy} 양 → 반사율·화면 색 */
export const clothR = c => WL.map((_, i) => rOf(CK[i] + Object.entries(c).reduce((a, [k, v]) => a + (DYE[k] ? v * DYE[k].K[i] : 0), 0)));
export const clothHex = c => hexOfR(clothR(c)), clothLab = c => lab(linOfR(clothR(c)));
/* ---------- 빛 섞기: 손전등 셋(직선 빛 세기 0~1)을 더한다 ---------- */
export const lightHex = (r, g2, b) => hexOfLin([r, g2, b].map(v => clamp(v)));
/* ---------- 우리 색 이름: 한국산업표준 KS A 0011 기본색이름 15가지(대표 색은 이 게임에서 정한 어림 색) ---------- */
export const NAMES = [
  ['빨강', 'Red', '#d22630'], ['주황', 'Orange', '#ee7d22'], ['노랑', 'Yellow', '#f6d21c'], ['연두', 'Yellow Green', '#9cc53a'], ['초록', 'Green', '#2e9a48'], ['청록', 'Blue Green', '#14958f'], ['파랑', 'Blue', '#1f63c0'], ['남색', 'Purple Blue', '#2b3480'],
  ['보라', 'Purple', '#7d3fa6'], ['자주', 'Red Purple', '#a52a74'], ['분홍', 'Pink', '#f39ab4'], ['갈색', 'Brown', '#8a5530'], ['하양', 'White', '#f7f5ef'], ['회색', 'Gray', '#8e8e8c'], ['검정', 'Black', '#232323']].map(([t, e, h]) => ({ t, e, h }));
/* 진한·연한 이름 25가지(KS A 0011 수식어 진한·연한·밝은·어두운 + 관용색 주황빨강·황금색·하늘색). b = 바탕 이름(무늬·같은 집안 묶기) */
export const SHADES = [['진한 빨강', 'Deep Red', '#9b1a22', '빨강'], ['연한 빨강', 'Pale Red', '#ef8b86', '빨강'], ['주황빨강', 'Red Orange', '#e8502a', '빨강'], ['진한 주황', 'Deep Orange', '#bf5512', '주황'], ['연한 주황', 'Pale Orange', '#f8bd85', '주황'],
  ['진한 노랑', 'Deep Yellow', '#e6ad00', '노랑'], ['연한 노랑', 'Pale Yellow', '#faeaa0', '노랑'], ['황금색', 'Gold', '#b8901c', '노랑'], ['진한 연두', 'Deep Yellow Green', '#6a9418', '연두'], ['진한 초록', 'Deep Green', '#185f2e', '초록'],
  ['연한 초록', 'Pale Green', '#9fd4a4', '초록'], ['진한 청록', 'Deep Blue Green', '#0a615d', '청록'], ['연한 청록', 'Pale Blue Green', '#8fd3cb', '청록'], ['진한 파랑', 'Deep Blue', '#0a4cad', '파랑'], ['연한 파랑', 'Pale Blue', '#9bbde8', '파랑'],
  ['하늘색', 'Sky Blue', '#55b2e8', '파랑'], ['진한 보라', 'Deep Purple', '#4f2173', '보라'], ['연한 보라', 'Pale Purple', '#c5a3dc', '보라'], ['진한 자주', 'Deep Red Purple', '#701a4d', '자주'], ['진한 분홍', 'Deep Pink', '#e0527f', '분홍'],
  ['연한 분홍', 'Pale Pink', '#f9d3dd', '분홍'], ['진한 갈색', 'Deep Brown', '#55311a', '갈색'], ['연한 갈색', 'Pale Brown', '#bd9068', '갈색'], ['밝은 회색', 'Light Gray', '#c6c6c2', '회색'], ['어두운 회색', 'Dark Gray', '#545452', '회색']].map(([t, e, h, b]) => ({ t, e, h, b }));
export const nearName = h => { const L = lab(linOfHex(h)); let b = null, d = 1e9; for (const n of NAMES) { const v = de00(L, lab(linOfHex(n.h))); if (v < d) { d = v; b = n; } } return b; };
/* 고르게 섞기(피셔-예이츠) */
export const shuffle = (a, R = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* 같은 밝기(Lab)에서 색을 조금 비튼다: 숨은 색 찾기용 */
export const labHex = L => { const [l, a, b] = L, fy = (l + 16) / 116, fx = fy + a / 500, fz = fy - b / 200, iv = t => t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27), X = iv(fx) * .95047, Y = iv(fy), Z = iv(fz) * 1.08883; return hexOfLin([3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z]); };
