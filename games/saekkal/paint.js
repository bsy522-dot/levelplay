// 물감 판(접시·종이): 칸마다 물감 일곱 가지의 젖은 양·마른 양, 물, 종이 결을 들고 있다.
// 붓이 닿으면 물감이 밀리고(양은 그대로) 섞이고, 종이에서는 젖은 곳끼리 번지고 가장자리부터 마른다.
// 칸 색은 그래픽카드가 쿠벨카-뭉크(빛 31칸, color.js 와 똑같은 식)로 작은 그림판에 계산해 접시·종이에 편다
import { T, ren, rng, noise, fbm, clamp } from './base.js';
import { PAINT, WL, WT, ksOf } from './color.js';
export const KEYS = ['w', 'y', 'r', 'b', 'k', 'm', 'c'], NK = 7, KI = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const PAPER = WL.map(l => .86 + .05 / (1 + Math.exp(-(l - 470) / 25))).map(ksOf);   // 한지: 살짝 따뜻한 흰빛
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- 그래픽카드: 칸마다 쿠벨카-뭉크 ---------- */
const KS = [], WTV = [];
WL.forEach((_, i) => { KS.push(new T.Vector4(...['w', 'y', 'r', 'b'].map(k => PAINT[k].K[i])), new T.Vector4(PAINT.k.K[i], PAINT.m.K[i], PAINT.c.K[i], PAPER[i])); WTV.push(new T.Vector3(...WT[i])); });
const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const FS = `precision highp float; uniform sampler2D A, B; uniform vec4 KS[62]; uniform vec3 WT[31]; uniform float P, TH, MODE; varying vec2 vU;
vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); }
void main(){ vec4 a = texture2D(A, vU), b = texture2D(B, vU); vec4 c1 = vec4(b.xyz, P); float t = dot(a, vec4(1.)) + b.x + b.y + b.z, n = t + P; vec3 l = vec3(0.);
  if (n > 1e-7) for (int i = 0; i < 31; i++) { float q = (dot(a, KS[2 * i]) + dot(c1, KS[2 * i + 1])) / n; l += (1. + q - sqrt(q * q + 2. * q)) * WT[i]; }
  vec3 c = enc(clamp(l, 0., 1.)); if (MODE > .5) gl_FragColor = vec4(c, clamp(b.w, 0., 1.)); else { float al = sqrt(clamp(t / TH, 0., 1.)); gl_FragColor = vec4(c * al, al); } }`;
const qS = new T.Scene(), qC = new T.Camera(), qM = new T.Mesh(new T.PlaneGeometry(2, 2)); qM.frustumCulled = false; qS.add(qM);

/* 판 하나: w×h 칸. paper=1 이면 종이(물·마름·결), round=1 이면 둥근 접시 */
export function Surf({ w, h, paper = 0, round = 0, seed = 1, th = 1 }) {
  const n = w * h, s = { w, h, n, paper, wet: new Float32Array(n * NK), dry: new Float32Array(n * NK), wa: new Float32Array(n), gr: new Float32Array(n), m: new Uint8Array(n), tmp: new Float32Array(n * NK), tw: new Float32Array(n), dirty: 1, bb: null };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, u = (x + .5) / w - .5, v = (y + .5) / h - .5; s.m[i] = round ? (u * u + v * v < .235 ? 1 : 0) : 1; s.gr[i] = clamp(.5 + (fbm(x * .21 + seed * 7, y * .21, 3) - .5) * 1.3 + (noise(x * 1.9 + seed, y * .32) - .5) * .55); }
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4), tA = new T.DataTexture(A, w, h, T.RGBAFormat, T.FloatType), tB = new T.DataTexture(B, w, h, T.RGBAFormat, T.FloatType);
  s.rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); s.rt.texture.generateMipmaps = false;
  s.mat = new T.ShaderMaterial({ uniforms: { A: { value: tA }, B: { value: tB }, KS: { value: KS }, WT: { value: WTV }, P: { value: paper ? .14 : 0 }, TH: { value: th }, MODE: { value: paper ? 1 : 0 } }, vertexShader: VS, fragmentShader: FS, blending: T.NoBlending, depthTest: false, depthWrite: false });
  /* 칸 색을 그래픽카드에 다시 그린다(바뀐 때만) */
  s.draw = () => { if (!s.dirty) return; s.dirty = 0; const { wet, dry, wa } = s; for (let i = 0; i < n; i++) { const o = i * NK; A[i * 4] = wet[o] + dry[o]; A[i * 4 + 1] = wet[o + 1] + dry[o + 1]; A[i * 4 + 2] = wet[o + 2] + dry[o + 2]; A[i * 4 + 3] = wet[o + 3] + dry[o + 3]; B[i * 4] = wet[o + 4] + dry[o + 4]; B[i * 4 + 1] = wet[o + 5] + dry[o + 5]; B[i * 4 + 2] = wet[o + 6] + dry[o + 6]; B[i * 4 + 3] = wa[i]; }
    tA.needsUpdate = tB.needsUpdate = true; qM.material = s.mat; const old = ren.getRenderTarget(), ac = ren.autoClear; ren.autoClear = false; ren.setRenderTarget(s.rt); ren.render(qS, qC); ren.setRenderTarget(old); ren.autoClear = ac; };
  s.clear = () => { s.wet.fill(0); s.dry.fill(0); s.wa.fill(0); s.bb = null; s.dirty = 1; };
  const grow = (x0, y0, x1, y1) => { const b = s.bb; s.bb = b ? [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)] : [x0, y0, x1, y1]; };
  /* 물감 한 방울(덩어리): (x,y) 칸, 반지름 r 칸, 양 a (가운데가 두툼한 둥근 덩어리) */
  s.drop = (k, x, y, r, a, water = 0) => { const ki = KI[k], x0 = Math.max(0, Math.floor(x - r * 1.7)), x1 = Math.min(w - 1, Math.ceil(x + r * 1.7)), y0 = Math.max(0, Math.floor(y - r * 1.7)), y1 = Math.min(h - 1, Math.ceil(y + r * 1.7)); let sum = 0;
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const i = yy * w + xx; if (!s.m[i]) continue; const d = ((xx - x) ** 2 + (yy - y) ** 2) / (r * r); sum += Math.exp(-2.2 * d); }
    if (!sum) return; for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { const i = yy * w + xx; if (!s.m[i]) continue; const d = ((xx - x) ** 2 + (yy - y) ** 2) / (r * r), f = Math.exp(-2.2 * d) / sum; s.wet[i * NK + ki] += a * f; if (water) s.wa[i] = Math.max(s.wa[i], water * Math.min(1, f * sum)); }
    if (water) grow(x0, y0, x1, y1); s.dirty = 1; };
  /* 발자국: (cx,cy) 둘레 r 칸 안의 칸과 무게(가운데 1 → 가장자리 0) */
  const foot = (cx, cy, r, fn) => { const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r)), r2 = r * r;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!s.m[i]) continue; const d = ((x - cx) ** 2 + (y - cy) ** 2) / r2; if (d < 1) fn(i, x, y, (1 - d) * (1 - d)); } return [x0, y0, x1, y1]; };
  /* 접시에서 젓기: 손가락이 지나간 쪽으로 물감을 밀고(양 그대로) 발자국 안을 서로 섞는다. c = 닿은 세기, v = 빠르기(칸/초) */
  s.stir = (x0, y0, x1, y1, r, c = 1, v = 0) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < .05) return 0; const ux = dx / L, uy = dy / L, st = Math.max(1, Math.ceil(L / .8)), push = clamp(.42 * c * (1 + clamp(v / 120) * .5), 0, .7), mixk = .3 * c; let moved = 0; const { wet, tmp } = s;
    for (let q = 1; q <= st; q++) { const cx = x0 + dx * q / st, cy = y0 + dy * q / st, touched = [];
      foot(cx, cy, r, (i, x, y, f) => { const j = Math.round(y + uy * 1.25) * w + Math.round(x + ux * 1.25), tx = Math.round(x + ux * 1.25), ty = Math.round(y + uy * 1.25); touched.push(i); if (tx < 0 || ty < 0 || tx >= w || ty >= h || !s.m[j] || j == i) return; const a = push * f; for (let k = 0; k < NK; k++) { const o = wet[i * NK + k] * a; tmp[i * NK + k] -= o; tmp[j * NK + k] += o; moved += o; } touched.push(j); });
      for (const i of touched) for (let k = 0; k < NK; k++) { wet[i * NK + k] += tmp[i * NK + k]; tmp[i * NK + k] = 0; }
      /* 발자국 안 고르게: 무게 평균 쪽으로(양 그대로) */
      const M = new Float64Array(NK); let fs = 0; foot(cx, cy, r, (i, x, y, f) => { fs += f; for (let k = 0; k < NK; k++) M[k] += f * wet[i * NK + k]; }); if (fs > 0) { for (let k = 0; k < NK; k++) M[k] /= fs; foot(cx, cy, r, (i, x, y, f) => { const b = mixk * f; for (let k = 0; k < NK; k++) wet[i * NK + k] += b * (M[k] - wet[i * NK + k]); }); } }
    s.dirty = 1; return moved; };
  /* 얼마나 고르게 섞였나: 1 = 어디나 같은 비율 */
  s.even = () => { const P = new Float64Array(NK); let tot = 0; const { wet } = s; for (let i = 0; i < n; i++) for (let k = 0; k < NK; k++) P[k] += wet[i * NK + k]; for (let k = 0; k < NK; k++) tot += P[k]; if (tot < 1e-9) return 1; let dev = 0; for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < NK; k++) t += wet[i * NK + k]; if (t < 1e-9) continue; for (let k = 0; k < NK; k++) dev += Math.abs(wet[i * NK + k] - t * P[k] / tot); } return 1 - dev / (2 * tot); };
  /* 다 섞인 것으로: 칸마다 두께는 그대로, 비율만 전체와 같게 */
  s.snap = () => { const P = new Float64Array(NK); let tot = 0; const { wet } = s; for (let i = 0; i < n; i++) for (let k = 0; k < NK; k++) P[k] += wet[i * NK + k]; for (let k = 0; k < NK; k++) tot += P[k]; if (!tot) return; for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < NK; k++) t += wet[i * NK + k]; for (let k = 0; k < NK; k++) wet[i * NK + k] = t * P[k] / tot; } s.dirty = 1; };
  s.total = () => { const P = {}; KEYS.forEach((k, ki) => { let a = 0; for (let i = 0; i < n; i++) a += s.wet[i * NK + ki] + s.dry[i * NK + ki]; if (a > 1e-9) P[k] = a; }); return P; };
  /* 종이에 붓질: L = { a: Float32Array(7) 붓에 든 물감, wa: 붓에 든 물(0~1) }. 천천히·꾹 = 많이·축축, 빨리·살짝·마른 붓 = 결 꼭대기에만(갈필) */
  s.brush = (x0, y0, x1, y1, r, c, v, L) => { const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), st = Math.max(1, Math.ceil(len / .6)), sv = clamp(v / 90), { wet, wa, gr } = s; let put = 0; if (len > .01) { L.ux = dx / len; L.uy = dy / len; } const ux = L.ux ?? 1, uy = L.uy ?? 0, bs = L.seed ??= Math.random() * 50;
    for (let q = 1; q <= st; q++) { const cx = x0 + dx * q / st, cy = y0 + dy * q / st; let tot = 0; for (let k = 0; k < NK; k++) tot += L.a[k]; const thr = clamp(sv * .75 - L.wa * .45 + .05, 0, .8);
      /* 마른 붓: 붓털 줄(붓이 가는 쪽으로 길게) + 종이 결 꼭대기에만 묻는다 */
      const b = foot(cx, cy, r * (1 - sv * .18), (i, x, y, f) => { const o = (-(x - cx) * uy + (y - cy) * ux) / r, br = noise(o * 5.5 + bs, bs * .3) * .65 + noise(o * 13 + bs * 2, 1.7) * .35, g = thr < .06 ? 1 : sm(thr - .16, thr + .16, gr[i] * .3 + br * .7), fp = Math.min(1, f * 1.8), kk = fp * c * g; if (kk <= 0) return;
        if (tot > 1e-6) { const F = Math.min(1, tot / (L.a0 || 9)), dep = kk * .2 * (.3 + .7 * F) * (1.25 - .75 * sv); for (let k = 0; k < NK; k++) { const a = dep * L.a[k] / tot; wet[i * NK + k] += a; L.a[k] = Math.max(0, L.a[k] - a * .0011); put += a; } }
        const pk = kk * .05 * wa[i]; if (pk > 0) for (let k = 0; k < NK; k++) { const a = wet[i * NK + k] * pk; wet[i * NK + k] -= a; L.a[k] += a; }
        wa[i] = Math.max(wa[i], Math.min(1, f * 3) * c * g * L.wa * .95); });
      L.wa = Math.max(0, L.wa - .0012 * c); grow(...b); }
    s.dirty = 1; return put; };
  /* 종이가 하는 일: 번지기(물이 결 따라 마른 곳으로 스며들며 물감을 싣고 간다)·마르기·가라앉기.
     가장자리는 더 빨리 마르지만 젖은 테두리는 그 자리에 붙어 있고, 모자란 물을 안쪽에서 끌어오며 물감도 함께 실어 온다 → 마르면 테두리가 짙다(커피 얼룩 고리와 같은 까닭) */
  const EV = .2, DP = 2.4, DW = 2.2, AD = .8, RING = 1.6, CR = 1.6, ST = .35;
  s.step = dt => { if (!paper || !s.bb) return; dt = Math.min(dt, .05); const [bx0, by0, bx1, by1] = s.bb, x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(w - 1, bx1 + 1), y1 = Math.min(h - 1, by1 + 1), { wet, dry, wa, gr, tmp, tw } = s;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (wa[i] < .01) continue;
      for (const [nx, ny] of [[x + 1, y], [x, y + 1]]) { if (nx > x1 || ny > y1) continue; const j = ny * w + nx, wm = Math.min(wa[i], wa[j]), fib = .55 + .9 * Math.abs(gr[i] - gr[j]);
        if (wm > .02) { const kd = DP * dt * wm * fib; for (let k = 0; k < NK; k++) { const f = kd * (wet[j * NK + k] - wet[i * NK + k]); tmp[i * NK + k] += f; tmp[j * NK + k] -= f; } }
        const hi = Math.max(wa[i], wa[j]); if (hi > .25) { const f = DW * dt * (wa[i] - wa[j]) * fib * .5; tw[i] -= f; tw[j] += f; const [a, b] = f > 0 ? [i, j] : [j, i], q = Math.min(.4, Math.abs(f) / Math.max(wa[a], .05)) * AD; if (q > 0) for (let k = 0; k < NK; k++) { const m = wet[a * NK + k] * q; tmp[a * NK + k] -= m; tmp[b * NK + k] += m; } } } }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; wa[i] = Math.max(0, wa[i] + tw[i]); tw[i] = 0; for (let k = 0; k < NK; k++) { wet[i * NK + k] = Math.max(0, wet[i * NK + k] + tmp[i * NK + k]); tmp[i * NK + k] = 0; } }
    let ax0 = w, ay0 = h, ax1 = -1, ay1 = -1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (wa[i] <= 0) { for (let k = 0; k < NK; k++) { dry[i * NK + k] += wet[i * NK + k]; wet[i * NK + k] = 0; } continue; }
      let ed = 0; if (x == 0 || wa[i - 1] < .02) ed++; if (x == w - 1 || wa[i + 1] < .02) ed++; if (y == 0 || wa[i - w] < .02) ed++; if (y == h - 1 || wa[i + w] < .02) ed++;
      const e0 = EV * dt * (.8 + .4 * gr[i]), ex = EV * dt * ed * RING; wa[i] -= e0 + ex;
      if (ed) { const J = []; for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < n && wa[j] > .05) J.push(j); for (const j of J) { const fw = Math.min((e0 + ex) * .95 / J.length, wa[j] * .4), q = Math.min(.5, fw / wa[j]) * CR; wa[j] -= fw; wa[i] += fw; for (let k = 0; k < NK; k++) { const a = wet[j * NK + k] * q; wet[j * NK + k] -= a; wet[i * NK + k] += a; } } }
      const sr = ST * dt * (.25 + 1.6 * sm(.6, .05, wa[i])) * (.65 + .7 * (1 - gr[i])); for (let k = 0; k < NK; k++) { const a = wet[i * NK + k] * Math.min(1, sr); wet[i * NK + k] -= a; dry[i * NK + k] += a; }
      if (wa[i] < .01) { wa[i] = 0; for (let k = 0; k < NK; k++) { dry[i * NK + k] += wet[i * NK + k]; wet[i * NK + k] = 0; } } else { if (x < ax0) ax0 = x; if (y < ay0) ay0 = y; if (x > ax1) ax1 = x; if (y > ay1) ay1 = y; } }
    s.bb = ax1 < 0 ? null : [ax0, ay0, ax1, ay1]; s.dirty = 1; };
  s.wetNow = () => !!s.bb;
  /* 다 마르게(되살릴 때·보기 붓자국) */
  s.dryAll = () => { for (let i = 0; i < n; i++) { for (let k = 0; k < NK; k++) { s.dry[i * NK + k] += s.wet[i * NK + k]; s.wet[i * NK + k] = 0; } s.wa[i] = 0; } s.bb = null; s.dirty = 1; };
  /* 칸 [x0,x1)×[y0,y1) 안에서 물감이 thr 넘게 든 칸의 몫 */
  s.cov = (x0, y0, x1, y1, thr = .4) => { let c = 0, a = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * w + x; a++; let t = 0; for (let k = 0; k < NK; k++) t += s.wet[i * NK + k] + s.dry[i * NK + k]; if (t > thr) c++; } return a ? c / a : 0; };
  return s;
}
/* 붓에 물감 묻히기: 비율 d={y:2,b:1} → 붓 물감 */
export const load = (d, amt = 9, water = .85) => { const a = new Float32Array(NK); let t = 0; for (const k in d) t += d[k]; for (const k in d) a[KI[k]] = amt * d[k] / t; return { a, wa: water, a0: amt }; };
