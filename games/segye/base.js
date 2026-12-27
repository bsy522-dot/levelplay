// 바탕: 화면, 두 세상(지구본 GS·GC / 내려선 곳 S·cam), 손가락, 소리, 목소리. 내려선 곳은 길이 1 = 1m
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU, land, snd as sn0 } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, std, merge, paint, warp, noise, fbm, lathe, CU, land };
export const TAU = PI * 2, D2R = PI / 180, damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const shuf = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }, pick = L => L[Math.random() * L.length | 0];
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; vec3 c=1.-exp(-color*1.08-color*color*.38); float l=dot(c,vec3(.2126,.7152,.0722)); return clamp(mix(vec3(l),c,1.1),0.,1.); }');
ren.toneMapping = T.CustomToneMapping; ren.toneMappingExposure = 1; ren.setClearColor('#cbe8f6', 1); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 2; S.fog = new T.Fog('#dcefF6', 60, 150);
export const GS = new T.Scene(), GC = new T.PerspectiveCamera(34, 1, .02, 60); // 지구본
export let W = 1, H = 1; export const onsize = [];
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); for (const c of [cam, GC]) { c.aspect = W / H; c.updateProjectionMatrix(); } onsize.forEach(f => f()); }; addEventListener('resize', size); size();
export const TX = {}; const tl = new T.TextureLoader(); let left = 0; export const loaded = () => left == 0;
export const tex = (f, raw) => TX[f] ||= (left++, (t => { if (!raw) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; })(tl.load('../uju/tex/' + f, () => left--, undefined, () => left--)));
const v0 = V(); export const scr = (p, c = cam) => { v0.copy(p).project(c); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };
/* 화면이 되살아나면(폰이 그림판을 빼앗았다 돌려줄 때) 구워 둔 것을 다시 만든다 */
export const reborn = []; ren.domElement.addEventListener('webglcontextrestored', () => { for (const f of reborn) try { f(); } catch { } });
/* ---------- 손가락: 한 손가락 = 끌기, 두 손가락 = 벌리기 ---------- */
export const hand = { on: null }; const pt = new Map(); let mv = 0, t0 = 0, pd = 0;
const el = ren.domElement, h = (k, ...a) => !hand.lock && hand.on && hand.on[k] && hand.on[k](...a);
el.addEventListener('pointerdown', e => { snd.on(); try { el.setPointerCapture(e.pointerId); } catch { } pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pt.size == 1) { mv = 0; t0 = performance.now(); h('down', e.clientX, e.clientY); } else { mv = 99; const [a, b] = [...pt.values()]; pd = Math.hypot(a.x - b.x, a.y - b.y); h('cancel'); } });
el.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pt.size == 1) { mv += Math.abs(dx) + Math.abs(dy); h('drag', dx, dy, e.clientX, e.clientY); } else if (pt.size == 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pd > 0 && d > 0) h('zoom', pd / d); pd = d; } });
const up = e => { const p = pt.get(e.pointerId); if (!p) return; pt.delete(e.pointerId); if (pt.size == 0) { h('up', p.x, p.y, mv); if (mv < 12 && performance.now() - t0 < 650 && e.type == 'pointerup') { if (!hand.lock && hand.help && hand.help(p.x, p.y)) return; h('tap', p.x, p.y); } } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
el.addEventListener('wheel', e => { e.preventDefault(); h('zoom', Math.exp(clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
/* ---------- 소리: 모두 그 자리에서 만든다 ---------- */
let mute = 0; const { nz: n0, tone: t00, on } = sn0, nz = (...a) => mute || n0(...a), tone = (...a) => mute || t00(...a);
export const snd = { on, nz, tone, set mute(v) { mute = v; if (v) sn0.bg(0, 0, 0); }, get mute() { return mute; },
  pop: () => tone(520, .12, .1, 'sine', 940), tick: () => tone(1400, .05, .03, 'triangle'), sel: () => tone(760, .1, .07, 'triangle', 1100),
  ok: () => [784, 1175].forEach((f, i) => tone(f, .13, .4, 'triangle', f, i * .09)), good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .11, .5, 'triangle', f, i * .08)), bad: () => tone(250, .12, .22, 'triangle', 170),
  hum: v => { if (!mute) sn0.bg(0, v, 0); else sn0.bg(0, 0, 0); }, whoosh: () => nz(700, .5, .25, .8, 'lowpass'), wheel: () => { tone(90, .4, .25, 'sine', 50); nz(300, .8, .3, .25, 'lowpass'); },
  stamp: () => { tone(120, .55, .2, 'sine', 55); nz(1100, 1, .45, .05); nz(260, .8, .35, .12, 'lowpass'); }, shutter: () => { nz(4200, 1.6, .35, .03); nz(2200, 2, .3, .05, 'bandpass', .08); },
  gust: () => { nz(420, .4, .35, 1.1, 'lowpass'); nz(1200, .3, .08, .9); }, fire: () => { nz(1700, .6, .3, .6); nz(320, .5, .35, .6, 'lowpass'); }, splash: () => { nz(900, .6, .3, .3); nz(2600, .6, .15, .2); },
  chime: () => [415.3, 370, 329.6, 246.9].forEach((f, i) => { tone(f, .16, 1.4, 'sine', f, i * .55); tone(f * 2, .05, 1, 'sine', f * 2, i * .55); }), // 웨스트민스터 종소리 첫 마디(1793년, 저작권 없음)
  page: () => nz(2600, .7, .12, .12), hop: () => tone(330, .14, .16, 'sine', 660) };
/* ---------- 목소리: 우리말은 늘, 다른 나라 말은 그 목소리가 있을 때만 ---------- */
export const V0 = { voice: 1 }; let vs = []; const lv = () => { try { vs = speechSynthesis.getVoices(); } catch { } }; lv(); try { speechSynthesis.addEventListener('voiceschanged', lv); } catch { }
const vOf = l => vs.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(l.toLowerCase()));
export const hasVoice = l => !!vOf(l);
export const talk = (t, l = 'ko', rate) => { if (!V0.voice) return 0; try { if (!vs.length) lv(); const v = vOf(l); if (!v) return 0; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, ' ')); u.voice = v; u.lang = v.lang; u.rate = rate || (l == 'ko' ? 1.03 : .85); speechSynthesis.speak(u); return 1; } catch { return 0; } };
export const hush = () => { try { speechSynthesis.cancel(); } catch { } };
