// 꾸민 모습: 머리·피부·옷 빛깔을 바꾼다. 3D 몸의 그림과 대화할 때 큰 얼굴 그림을 같은 방법으로 칠해, 어디서 봐도 같은 사람이다
// 어디가 머리·피부·옷인지는 미리 만들어 둔 색칠판(.m.webp: 빨강=머리, 초록=피부, 파랑=옷)에 적혀 있다
import { T } from '../munmyeong/core.js'; import { loadTex } from '../munmyeong/saram.js';
import { WHOAMI, bodyOf, HAIR, SKIN, CLOTH } from './jikeop.js'; import { SWAP } from './pic.js'; import { base, RIGS } from './body.js'; import { wearing } from './mulgeon.js';
const at = new URL('./saram/', import.meta.url).href, org = new Map(), now = {}, plain = a => !(a.hc || a.sk || a.cc), key = a => [a.hc | 0, a.sk | 0, a.cc | 0].join();
const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), px = (i, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return [c, g, g.getImageData(0, 0, w, h)]; };
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), hue = h => [0, 8, 4].map(n => { const k = (n + h * 12) % 12; return .5 - .5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); });
/* 밝고 어두운 결(주름·머릿결)은 그대로 두고 빛깔만 바꾼다 */
async function paint(src, mask, a) { const m0 = await load(mask), w = src.width, h = src.height, [c, g, D] = px(src, w, h), M = px(m0, w, h)[2].data, d = D.data, H = a.hc ? hex(HAIR[a.hc][1]) : null, sk = a.sk ? SKIN[a.sk][1] : 0, K = a.cc ? hue(CLOTH[a.cc][1]) : null; let sh = 0, nh = 0, sc = 0, nc = 0; const lum = i => d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
  for (let i = 0; i < d.length; i += 64) { if (M[i] > 200) { sh += lum(i); nh++; } if (M[i + 2] > 200) { sc += lum(i); nc++; } } sh = Math.max(14, sh / (nh || 1)); sc = Math.max(20, sc / (nc || 1)); const aim = Math.max(70, Math.min(150, sc));
  for (let i = 0; i < d.length; i += 4) { let r = d[i], e = d[i + 1], b = d[i + 2]; const l = r * .299 + e * .587 + b * .114;
    if (H && M[i] > 6) { const t = M[i] / 255, k = .38 + .62 * Math.min(2.1, Math.pow(l / sh, .62)), f = Math.max(0, k - 1.3) * 26; r += (H[0] * k + f - r) * t; e += (H[1] * k + f - e) * t; b += (H[2] * k + f - b) * t; }
    if (sk && M[i + 1] > 6) { const t = M[i + 1] / 255, k = 1 + sk * 1.5; if (sk > 0) { r += (255 - r) * sk * 1.6 * t; e += (255 - e) * sk * 1.8 * t; b += (255 - b) * sk * 1.8 * t; } else { r *= 1 + (k - 1) * .8 * t; e *= 1 + (k - 1) * 1.12 * t; b *= 1 + (k - 1) * 1.3 * t; } }
    if (K && M[i + 2] > 6) { const t = M[i + 2] / 255, v = l * aim / sc, s = .6; /* 그 빛깔의 밝기를 맞춰 명암을 지킨다 */ const q = [1 - s + K[0] * s, 1 - s + K[1] * s, 1 - s + K[2] * s], n = Math.max(.34, q[0] * .299 + q[1] * .587 + q[2] * .114), z = v / n * .8; r += (Math.min(255, q[0] * z) - r) * t; e += (Math.min(255, q[1] * z) - e) * t; b += (Math.min(255, q[2] * z) - b) * t; }
    d[i] = r; d[i + 1] = e; d[i + 2] = b; } g.putImageData(D, 0, 0); return c; }
const blob = c => new Promise(r => c.toBlob(b => r(URL.createObjectURL(b)), 'image/webp', .92));
async function dye(k, a) { const b = base(k), id = key(a); if ((now[b] || '0,0,0') == id) return; now[b] = id; const t = await loadTex(at + b + '.webp'); if (!org.has(b)) org.set(b, t.image); const o = org.get(b), put = (im, S) => { if (now[b] != id) return; t.dispose(); t.source = new T.Source(im); t.needsUpdate = true; for (const e of ['-b', '-w']) { if (SWAP[b + e]) URL.revokeObjectURL(SWAP[b + e]); SWAP[b + e] = S ? S[e] : ''; } };
  if (plain(a)) return put(o); const S = {}; const im = await paint(o, at + b + '.m.webp', a); for (const e of ['-b', '-w']) S[e] = await blob(await paint(await load(`./pic/${b}${e}.webp`), `./pic/${b}${e}.m.webp`, a)); put(im, S); }
/* 고른 빛깔을 그 몸에 입힌다. 다 되면 알려 준다 */
export const LOOK = { set: (k, a) => wearing(k, a) && RIGS_(k) ? dye(k, a).catch(e => console.warn('꾸미기', e)) : Promise.resolve() };
/* 어른은 제 몸이 들어온 일만 고를 수 있다(아이는 학생의 몸에 물건만 바꿔 든다) */ export const jobsOf = p => 'gb'.includes(p) ? WHOAMI[p].j : WHOAMI[p].j.filter(j => RIGS[bodyOf(p, j)]), people = () => Object.keys(WHOAMI).filter(p => jobsOf(p).length); const RIGS_ = k => RIGS[base(k)];
