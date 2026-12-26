// 바탕: 화면·빛·손가락·소리. 길이 1 = 1m. 앞(치는 쪽)은 -z, 오른쪽은 +x
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, bendGLSL, U, land, snd as sn0 } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, U, land };
export const TAU = PI * 2, D2R = PI / 180, damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; vec3 c=1.-exp(-color*1.12-color*color*.42); float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.10),0.,1.); }');
ren.toneMapping = T.CustomToneMapping; ren.toneMappingExposure = 1; cam.near = .12; cam.far = 2600; cam.fov = 40;
S.fog = new T.Fog('#bfdcea', 120, 1500); sun.color.set('#fff0d2'); sun.intensity = 2.7; hemi.color.set('#cfe6ff'); hemi.groundColor.set('#7f9a58'); hemi.intensity = 1.25;
export const SUN = V(.50, .72, .46).normalize(); U.sunDir.value.copy(SUN);
sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 1.8;
/* 그림자는 보는 곳 둘레만 또렷하게 */
export const shade = (p, r = 5) => { const q = sun.shadow.camera, s = r * 2 / 2048; if (q.right != r) { q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = 160; q.updateProjectionMatrix(); } sun.target.position.set(Math.round(p.x / s) * s, p.y, Math.round(p.z / s) * s); sun.position.copy(sun.target.position).addScaledVector(SUN, 80); sun.target.updateMatrixWorld(); };
export let W = 1, H = 1; export const onsize = [];
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
const v0 = V(); export const scr = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };
/* ---------- 손가락: 한 손가락 = 끌기, 두 손가락 = 벌리기 ---------- */
export const hand = { on: null, lock: 0 }; const pt = new Map(); let mv = 0, t0 = 0, pd = 0;
const el = ren.domElement, h = (k, ...a) => !hand.lock && hand.on && hand.on[k] && hand.on[k](...a);
el.addEventListener('pointerdown', e => { snd.on(); try { el.setPointerCapture(e.pointerId); } catch { } pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pt.size == 1) { mv = 0; t0 = performance.now(); h('down', e.clientX, e.clientY); } else { mv = 99; const [a, b] = [...pt.values()]; pd = Math.hypot(a.x - b.x, a.y - b.y); h('cancel'); } });
el.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pt.size == 1) { mv += Math.abs(dx) + Math.abs(dy); h('drag', dx, dy, e.clientX, e.clientY); } else if (pt.size == 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pd > 0 && d > 0) h('zoom', pd / d); pd = d; } });
const up = e => { const p = pt.get(e.pointerId); if (!p) return; pt.delete(e.pointerId); if (pt.size == 0) { h('up', p.x, p.y); if (mv < 12 && performance.now() - t0 < 600 && e.type == 'pointerup') h('tap', p.x, p.y); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
el.addEventListener('wheel', e => { e.preventDefault(); h('zoom', Math.exp(clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
/* ---------- 소리 ---------- */
let mute = 0; const { on } = sn0, nz = (...a) => mute || sn0.nz(...a), tone = (...a) => mute || sn0.tone(...a);
export const snd = { on, nz, tone, set mute(v) { mute = v; if (v) sn0.bg(0, 0, 0); }, get mute() { return mute; }, air: (sea, wind) => mute ? sn0.bg(0, 0, 0) : sn0.bg(sea, wind, 0),
  whoosh: v => { nz(700 + v * 500, .7, .16 + v * .22, .16); nz(1900, .8, .10 * v, .1, 'bandpass', .05); },
  hit: (k, v = 1) => { if (k == 'pt') { tone(980, .22 * v, .05, 'triangle', 640); nz(1900, 2, .2 * v, .025); } else if (k == 'wood') { tone(1240, .30 * v, .12, 'triangle', 900); nz(3100, 1, .7 * v, .035); tone(330, .3 * v, .07, 'sine', 140); nz(900, .8, .3 * v, .06); } else { nz(2700, 1.4, .7 * v, .03); tone(1900, .14 * v, .05, 'triangle', 1100); nz(420, .8, .34 * v, .09, 'lowpass'); } },
  land: k => k == 'sand' ? nz(1700, .5, .3, .13) : k == 'green' ? (tone(150, .25, .08, 'sine', 80), nz(420, .8, .16, .06, 'lowpass')) : nz(700, .6, .16, .09), sandhit: () => { nz(1500, .5, .6, .2); nz(3200, .5, .25, .26); }, splash: () => { nz(900, .6, .5, .35); nz(2600, .6, .3, .4); tone(240, .2, .2, 'sine', 90); }, leaf: () => { for (let i = 0; i < 4; i++) nz(3800 + R() * 1500, .7, .14, .1, 'bandpass', i * .05); }, knock: () => { tone(420, .3, .07, 'triangle', 240); nz(1200, 1.5, .3, .04); },
  cup: () => { for (const [t, f] of [[0, 1500], [.07, 1250], [.13, 1400], [.2, 1150], [.25, 1200]]) { tone(f, .2, .06, 'triangle', f * .8, t); nz(1700, 2, .2, .03, 'bandpass', t); } }, clap: (n = 26, v = .16) => { for (let i = 0; i < n; i++) nz(1100 + R() * 900, 1.2, v * (.5 + R() * .5), .035, 'bandpass', R() * 1.5); }, bird: () => { const b = 2200 + R() * 1200; for (let i = 0; i < 3; i++) tone(b, .03, .08, 'sine', b * 1.3, i * .13); }, step: () => nz(520, .7, .08, .07),
  pop: () => tone(520, .12, .1, 'sine', 940), tick: () => tone(1300, .05, .03, 'triangle'), click: () => tone(760, .1, .05, 'triangle', 900), good: () => [523, 659, 784].forEach((f, i) => tone(f, .1, .3, 'triangle', f, i * .08)), great: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .11, .5, 'triangle', f, i * .1)), bad: () => tone(220, .13, .22, 'triangle', 150) };
