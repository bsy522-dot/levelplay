// 바탕: 화면, 체육관 빛, 소리, 작은 도구들. 길이 1 = 1m.
import * as T from '../_vendor/three-0.160.0/build/three.module.min.js';
export { T };
export const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, C = c => new T.Color(c);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, R = Math.random;
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0;
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(ren.domElement);
export const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .05, 60);
export const sun = new T.DirectionalLight('#ffe9cc', 2.6); sun.position.set(-4.2, 6.2, 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: .5, far: 18 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .018; S.add(sun, sun.target);
export const fill = new T.DirectionalLight('#a9c8ff', .9); fill.position.set(5, 3.5, -3); S.add(fill); export const hemi = new T.HemisphereLight('#fff4e4', '#8a6a4c', .55); S.add(hemi);
export let W = 1, H = 1; export const onsize = []; const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
export const U = { t: { value: 0 }, wet: { value: 0 } };

export const std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }), phy = (c, r, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
export const cv = (w, h, d, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d', { willReadFrequently: true }), w, h); const t = new T.CanvasTexture(c); if (!o.raw) t.colorSpace = T.SRGBColorSpace; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } t.anisotropy = 8; return t; };
export const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };
/* 둘레 빛: 체육관 창과 등을 흉내 낸 작은 방을 찍어 가죽·마루에 비치게 한다 */
{ const E = new T.Scene(), b = (c, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: C(c[0]).multiplyScalar(c[1]) })); m.position.set(x, y, z); E.add(m); }; const r = new T.Mesh(new T.BoxGeometry(12, 6, 12), new T.MeshBasicMaterial({ color: '#8f8478', side: 1 })); r.position.y = 1.6; E.add(r); b(['#a2764c', 1], 0, -1.3, 0, 12, .1, 12); for (const z of [-3.5, 0, 3.5]) b(['#fff2dc', 7], -5.9, 2.6, z, .1, 2.2, 2.2); for (const x of [-2.5, 2.5]) b(['#ffffff', 9], x, 4.4, 0, .5, .1, 6); b(['#8fb6ff', 1.6], 5.9, 2, 0, .1, 2.4, 7);
  const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); }

/* ---------- 소리(모두 그 자리에서 만든다) ---------- */
export const snd = (() => {
  let c, out, nb; const on = () => { try { if (!c) { c = new (window.AudioContext || webkitAudioContext)(); const k = c.createDynamicsCompressor(); out = c.createGain(); out.gain.value = .6; out.connect(k).connect(c.destination); nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state == 'suspended') c.resume(); } catch { } };
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const nz = (f, q, v, d, type = 'bandpass', at = 0, f2) => { if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; env(g, t, v, .003, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); };
  const tone = (f, v, d, type = 'sine', to = f, at = 0) => { if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d); env(g, t, v, .004, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .1); };
  return { on, nz, tone, get c() { return c; }, get out() { return out; }, get t() { return c ? c.currentTime : 0; },
    swish: (v = 1) => nz(900, .9, .16 * v, .13, 'bandpass', 0, 2600), breath: () => nz(3800, 1.1, .11, .09),
    mitt: (v = 1) => { nz(1700, .7, .95 * v, .05); nz(520, .8, .6 * v, .09); tone(190, .5 * v, .09, 'sine', 85); nz(4200, .6, .3 * v, .03); }, bag: (v = 1) => { tone(105, .85 * v, .17, 'sine', 48); nz(340, .8, .6 * v, .12, 'lowpass'); nz(1500, .8, .2 * v, .04); }, body: (v = 1) => { tone(130, .7 * v, .13, 'sine', 55); nz(420, .9, .45 * v, .09); }, block: () => { nz(800, .9, .4, .06); tone(150, .3, .07, 'sine', 90); },
    chain: () => { for (let i = 0; i < 3; i++) nz(5200 + R() * 1500, 6, .05, .05, 'bandpass', i * .05 + R() * .02); }, bell: (n = 1) => { for (let i = 0; i < n; i++) for (const [f, v] of [[1180, .22], [1770, .12], [2950, .08], [590, .1]]) tone(f, v, 1.3, 'sine', f * .998, i * .28); }, step: () => nz(2100, 1.5, .045, .05), pop: () => tone(430, .14, .08, 'sine', 800), good: () => [523, 784].forEach((f, i) => tone(f, .1, .28, 'triangle', f, i * .07)), great: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, .4, 'triangle', f, i * .07)), bad: () => tone(220, .16, .2, 'triangle', 150) };
})();
