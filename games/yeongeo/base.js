// 바탕: 화면, 해 질 녘 하늘, 빛, 소리, 영어·한국어 목소리, 저장. 길이 1 = 1m, 바다 = +z(남쪽)
import { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, bendGLSL, U as CU, snd as s0 } from '../munmyeong/core.js';
T.ShaderChunk.project_vertex = T.ShaderChunk.project_vertex.replace(bendGLSL, ''); // 문명진화의 '둥근 땅'은 쓰지 않는다
export { T, $, V, PI, C, clamp, mix, sm, rng, R, ren, S, cam, sun, hemi, add, cv, lam, merge, paint, warp, noise, fbm, lathe, CU };
export const damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[Math.floor(R() * a.length)];
export const Q = new URLSearchParams(location.search), TEST = Q.has('t'), NOSAVE = TEST && !Q.has('save');
ren.toneMappingExposure = 1.12; cam.fov = 36; cam.near = .1; cam.far = 400;
export let W = 1, H = 1; export const onsize = []; const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
const v0 = V(); export const toScreen = p => { v0.copy(p).project(cam); return { x: (v0.x + 1) / 2 * W, y: (1 - v0.y) / 2 * H, d: v0.z }; };

/* ---------- 해 질 녘 하늘: 위는 푸르고 바다 쪽 아래는 복숭아빛, 해 둘레가 달아오른다 ---------- */
export const SUN = V(-.42, .2, .88).normalize();
const skyM = new T.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { sd: { value: SUN }, tm: CU.time }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sd; uniform float tm; float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
void main(){ vec3 n=normalize(d); float y=n.y, s=max(0.,dot(n,sd)); vec3 top=vec3(.33,.55,.86), mid=vec3(.98,.78,.62), low=vec3(1.,.86,.72); vec3 c=mix(mid,top,smoothstep(.04,.62,y)); c=mix(low,c,smoothstep(-.04,.1,y)); c=mix(c,vec3(1.,.62,.42),pow(s,6.)*.55*(1.-smoothstep(.1,.5,y)));
 if(y>.01){ vec2 p=n.xz/(y+.12)*1.4+vec2(tm*.004,0.); float q=vn(p)*.55+vn(p*2.3)*.3+vn(p*5.1)*.15; float a=smoothstep(.55,.8,q)*smoothstep(.01,.2,y); vec3 cc=mix(vec3(1.,.93,.86),vec3(1.,.66,.5),pow(s,3.)*.8+(1.-smoothstep(.05,.4,y))*.4); c=mix(c,cc,a*.75); }
 c+=vec3(1.,.9,.7)*smoothstep(.9994,.9997,s)*1.6+vec3(1.,.6,.35)*(pow(s,60.)*.45+pow(s,12.)*.12); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
export const sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -9; S.add(sky); S.fog = new T.Fog('#f3cdb2', 60, 260); S.background = null;
/* 둘레 빛(반사): 폰이 화면을 되살리면 다시 굽는다 */
const bake = () => { const E = new T.Scene(), m = new T.ShaderMaterial({ side: 1, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(1.,.85,.72),vec3(.45,.62,.9),smoothstep(0.,.8,n.y)); c=mix(vec3(.42,.46,.44),c,smoothstep(-.06,.06,n.y)); c+=vec3(1.,.8,.55)*pow(max(0.,dot(n,normalize(vec3(-.42,.2,.88)))),20.)*4.; gl_FragColor=vec4(c,1.); }' }); E.add(new T.Mesh(new T.SphereGeometry(10, 32, 24), m)); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .03).texture; p.dispose(); };
bake(); export const restored = [bake]; ren.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(() => restored.forEach(f => f()), 60));
sun.color.set('#ffd2a0'); sun.intensity = 3.4; hemi.color.set('#cfe0ff'); hemi.groundColor.set('#d8b08a'); hemi.intensity = 1.35; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
export const fitSun = (x, z, r) => { const s = sun.shadow.camera; if (s.right != r) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 160; s.updateProjectionMatrix(); } sun.target.position.set(x, 0, z); sun.position.copy(sun.target.position).addScaledVector(SUN, 80); };

/* ---------- 소리: 모두 그 자리에서 만든다 ---------- */
let mute = 0; const nz = (...a) => mute || s0.nz(...a), tone = (...a) => mute || s0.tone(...a);
export const snd = { on: s0.on, nz, tone, set mute(v) { mute = v; }, get mute() { return mute; },
  pop: () => tone(460, .14, .08, 'sine', 860), tick: () => tone(1300, .05, .03, 'triangle'), put: () => { nz(500, .8, .3, .08, 'lowpass'); tone(200, .2, .1, 'sine', 100); }, pick: () => tone(620, .1, .07, 'triangle', 900),
  ok: () => [660, 880, 1320].forEach((f, i) => tone(f, .11, .22, 'triangle', f, i * .07)), great: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .1, .4, 'triangle', f, i * .07)), bad: () => { tone(300, .12, .16, 'triangle', 220); tone(240, .1, .2, 'triangle', 170, .12); },
  coin: () => { tone(1568, .09, .08, 'square'); tone(2093, .08, .3, 'square', 2093, .07); }, swish: () => nz(1800, .5, .12, .2, 'bandpass'), stamp: () => { nz(260, .7, .5, .12, 'lowpass'); tone(110, .4, .18, 'sine', 60); }, boing: () => tone(180, .22, .35, 'sine', 520), honk: () => { tone(330, .14, .18, 'sawtooth', 300); },
  kick: (at = 0) => { tone(150, .5, .16, 'sine', 45, at); }, hat: (at = 0) => nz(7000, .8, .06, .04, 'highpass', at), snare: (at = 0) => { nz(1800, .7, .2, .1, 'bandpass', at); tone(220, .08, .06, 'triangle', 180, at); }, note: (f, at = 0, v = .1, d = .25) => tone(f, v, d, 'triangle', f, at), gull: () => { for (let i = 0; i < 3; i++) tone(1500 - i * 60, .03, .14, 'sine', 900, i * .17); } };

/* 폰이 무음(벨소리 끔)이면 그대로 조용히: 소리 갈래를 '주변 소리'로 둔다(무음을 뚫는 재생 갈래는 쓰지 않는다) */
try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { }
/* ---------- 목소리: 영어(en-US)와 한국어. 목소리가 없으면 글자만 ---------- */
export const VO = { on: 1, en: null, ko: null, ready: 0 };
const pickV = () => { try { const L = speechSynthesis.getVoices(); if (!L.length) return; VO.en = L.find(v => /en[-_]US/i.test(v.lang) && /Google|Samantha|Aria|Jenny|Zira/i.test(v.name)) || L.find(v => /en[-_]US/i.test(v.lang)) || L.find(v => /^en/i.test(v.lang)) || null; VO.ko = L.find(v => /ko/i.test(v.lang)) || null; VO.ready = 1; } catch { } };
try { pickV(); speechSynthesis.onvoiceschanged = pickV; } catch { }
export const canEn = () => VO.on && !mute && !!VO.en && !!window.speechSynthesis;
export const hush = () => { try { speechSynthesis.cancel(); } catch { } };
export const say = (t, slow = 0, end) => { if (window.__said) window.__said.push(t); if (!canEn()) { end && setTimeout(end, 300); return 0; } try { hush(); const u = new SpeechSynthesisUtterance(t); u.voice = VO.en; u.lang = VO.en.lang || 'en-US'; u.rate = slow ? .62 : .92; u.pitch = 1.05; if (end) u.onend = u.onerror = end; speechSynthesis.speak(u); return 1; } catch { return 0; } };
export const sayKo = t => { if (!VO.on || mute || !VO.ko) return; try { hush(); const u = new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g, ' ')); u.voice = VO.ko; u.lang = 'ko-KR'; u.rate = 1.05; speechSynthesis.speak(u); } catch { } };

/* ---------- 저장: 열쇠 하나(JSON). 깨진 저장이 있어도 처음부터 열린다 ---------- */
const KEY = 'yeongeoTrip'; export const SV = { v: 1, lv: 1, learn: 0, last: '', prog: {}, stamp: {}, srs: {}, sk: {}, snd: 1, seen: 0, ms: {}, cur: null, rs: {}, rn: 0 };
try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o == 'object' && !Array.isArray(o)) for (const k in SV) if (o[k] != null && (typeof o[k] == typeof SV[k] || k == 'cur' && typeof o[k] == 'object')) SV[k] = o[k]; } catch { }
SV.lv = clamp(Math.round(+SV.lv) || 1, 1, 10); for (const k of ['prog', 'stamp', 'srs', 'sk', 'ms', 'rs']) if (!SV[k] || typeof SV[k] != 'object' || Array.isArray(SV[k])) SV[k] = {}; if (SV.cur && (typeof SV.cur != 'object' || Array.isArray(SV.cur) || typeof SV.cur.id != 'string')) SV.cur = null;
let st = 0; export const saveNow = () => { if (NOSAVE) return; clearTimeout(st); try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch { } }; export const save = () => { if (NOSAVE) return; clearTimeout(st); st = setTimeout(saveNow, 200); };
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
