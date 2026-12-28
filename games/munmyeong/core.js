// 바탕: 화면, 빛, 둥근 땅(멀수록 아래로 굽음), 소리, 작은 도구들. 길이 1 = 1m.
import * as T from '../_vendor/three-0.160.0/build/three.module.min.js';
export { T };
export const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, C = c => new T.Color(c);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const R = Math.random, land = { h: () => 0 }; // 땅 높이를 묻는 곳: 게임마다 자기 땅을 끼운다

/* ---------- 둥근 땅: 모든 물체의 화면 위치를 거리의 제곱만큼 내린다(그림자 계산은 빼고) ---------- */
export const BEND = .0034, B0 = 9;
const BG = `if ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ) { float bz = max( 0.0, - mvPosition.z - ${B0.toFixed(1)} ); mvPosition.xyz -= ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz * bz * bz * ${BEND}; }\n`;
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', BG + 'gl_Position = projectionMatrix * mvPosition;');
export const bendGLSL = BG;
const tv = V(), up = V();
export const toScreen = (p, W, H) => { tv.copy(p).applyMatrix4(cam.matrixWorldInverse); up.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); const z = Math.max(0, -tv.z - B0); tv.addScaledVector(up, -z * z * BEND); const d = -tv.z; tv.applyMatrix4(cam.projectionMatrix); return { x: (tv.x + 1) / 2 * W, y: (1 - tv.y) / 2 * H, d }; };

/* ---------- 화면 ---------- */
export const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(ren.domElement);
export const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 260);
export const sun = new T.DirectionalLight('#fff1d6', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 26, bottom: -18, near: 1, far: 90 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; S.add(sun, sun.target);
export const hemi = new T.HemisphereLight('#cfe8ff', '#7d8a52', 1.5); S.add(hemi);
S.fog = new T.Fog('#cfe6ee', 40, 120);
export const U = { time: { value: 0 }, me: { value: V() }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: C('#fff') }, sky0: { value: C('#4aa3e0') }, sky1: { value: C('#cfe9f2') }, clear: { value: new T.Vector4(0, 0, 0, 0) }, spc: { value: 0 }, foc: { value: V(0, 0, -1) }, nf: { value: new T.Vector4(7.4, 5.2, 9.2, 8.2) } };

export const lam = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const cv = (w, h, d, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d', { willReadFrequently: true }), w, h); const t = new T.CanvasTexture(c); if (!o.raw) t.colorSpace = T.SRGBColorSpace; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
export const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
export const lathe = (pts, n = 40) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export function merge(gs) { // 위치·법선·색·uv 만 합친다
  let n = 0, m = 0; gs = gs.map(g => g.index ? g : (() => { g.setIndex([...Array(g.attributes.position.count).keys()]); return g; })()); for (const g of gs) { n += g.attributes.position.count; m += g.index.count; }
  const o = new T.BufferGeometry(), A = { position: 3, normal: 3, uv: 2, color: 3 }, ar = {}; for (const k in A) ar[k] = new Float32Array(n * A[k]).fill(k == 'color' ? 1 : 0); const ix = new Uint32Array(m); let a = 0, b = 0;
  for (const g of gs) { for (const k in A) if (g.attributes[k]) ar[k].set(g.attributes[k].array, a * A[k]); for (let i = 0; i < g.index.count; i++) ix[b + i] = g.index.array[i] + a; a += g.attributes.position.count; b += g.index.count; }
  for (const k in A) o.setAttribute(k, new T.BufferAttribute(ar[k], A[k])); o.setIndex(new T.BufferAttribute(ix, 1)); return o;
}
export const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), q = C(); for (let i = 0; i < p.count; i++) { typeof f == 'function' ? q.set(f(p.getX(i), p.getY(i), p.getZ(i), i)) : q.set(f); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
export const warp = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = f(p.getX(i), p.getY(i), p.getZ(i), i); p.setXYZ(i, ...v); } g.computeVertexNormals(); return g; };

/* ---------- 잡음 ---------- */
const P = (() => { const r = rng(7), a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return [...a, ...a]; })();
export const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (i, j) => P[P[(X + i) & 255] + ((Y + j) & 255)] / 255; return mix(mix(h(0, 0), h(1, 0), u), mix(h(0, 1), h(1, 1), u), v); };
export const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += noise(x, y) * a; t += a; a *= .5; x = x * 2.03 + 17; y = y * 2.03 + 9; } return s / t; };

/* ---------- 소리(모두 그 자리에서 만든다) ---------- */
export const snd = (() => {
  let c, out, nb, mu = 0; const vol = v => { mu = v; if (out) out.gain.setTargetAtTime(v ? 0 : .5, c.currentTime, .02); }; const on = () => { try { if (!c) { c = new (window.AudioContext || webkitAudioContext)(); out = c.createGain(); out.gain.value = mu ? 0 : .5; out.connect(c.destination); nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; amb(); } if (c.state == 'suspended') c.resume(); } catch { } };
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const nz = (f, q, v, d, type = 'bandpass', at = 0) => { if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, v, .004, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); };
  const tone = (f, v, d, type = 'sine', to = f, at = 0) => { if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); env(g, t, v, .005, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); };
  let river, wind, fire; const loop = (f, q, type) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return g; };
  const amb = () => { river = loop(900, .5, 'bandpass'); wind = loop(260, .4, 'lowpass'); fire = loop(1800, .7, 'bandpass'); };
  const set = (g, v) => g && g.gain.setTargetAtTime(v, c.currentTime, .3);
  return { on, vol, get mute() { return mu; }, nz, tone, bg: (r, w, f) => { if (c) { set(river, r * .11); set(wind, w * .1); set(fire, f * .05 * (.6 + Math.random() * .8)); } },
    step: k => k == 'water' ? nz(700, .8, .22, .16) : k == 'rock' ? nz(1500, 1.2, .1, .05) : k == 'sand' ? nz(2600, .5, .07, .1) : (nz(520, .7, .09, .07), nz(3200, .8, .03, .06)),
    stone: (v = 1) => { nz(2600, 3, .5 * v, .05); tone(1500 + Math.random() * 500, .16 * v, .06, 'triangle', 900); nz(700, 1, .3 * v, .07); }, thud: () => { tone(130, .5, .14, 'sine', 60); nz(300, .8, .25, .1, 'lowpass'); }, chop: () => { nz(900, 1.4, .55, .07); tone(210, .4, .1, 'triangle', 110); },
    pop: () => { tone(420, .16, .09, 'sine', 820); }, leaf: () => { for (let i = 0; i < 4; i++) nz(4200 + Math.random() * 1500, .7, .09, .12, 'bandpass', i * .05); }, ding: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .13, .5, 'sine', f, i * .1)),
    bird: () => { const b = 2200 + Math.random() * 1200; for (let i = 0; i < 3; i++) tone(b, .035, .08, 'sine', b * 1.3, i * .13); }, kkachi: () => { for (let i = 0; i < 3; i++) nz(2300, 5, .3, .05, 'bandpass', i * .09); }, splash: () => { nz(900, .6, .4, .3); nz(2600, .6, .2, .2); } };
})();

export const smooth = g => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); for (let i = 0; i < p.count; i++) { const k = key(i), a = m.get(k) || m.set(k, [0, 0, 0]).get(k); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); } for (let i = 0; i < p.count; i++) { const a = m.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return g; };
