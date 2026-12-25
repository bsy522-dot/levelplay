// 요리왕 새판 — 옛 cooking-master 와 코드·그림을 하나도 나누지 않는다.
// 길이 1 = 10cm. 화면 단추 없음: 부엌의 물건을 직접 만진다.
import * as T from './three.module.min.js';
import { MODELS } from './models.js';
import { ENV } from './env.js';
import { HAND } from './hand.js';

const $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z), R = Math.random, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const dec = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };

/* ---------- 화면 준비 ---------- */
const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
let pr = Math.min(devicePixelRatio, 2); ren.setPixelRatio(pr); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(ren.domElement);
const S = new T.Scene(); const cam = new T.PerspectiveCamera(40, 1, .1, 60);
{ // 스캔한 밝은 방의 빛
  const b = dec(ENV.d, Uint8Array), f = new Float32Array(ENV.w * ENV.h * 4);
  for (let i = 0; i < ENV.w * ENV.h; i++) { const e = 2 ** (b[i * 4 + 3] - 136); for (let k = 0; k < 3; k++) f[i * 4 + k] = b[i * 4 + k] * e; f[i * 4 + 3] = 1; }
  const t = new T.DataTexture(f, ENV.w, ENV.h, T.RGBAFormat, T.FloatType); t.mapping = T.EquirectangularReflectionMapping; t.flipY = true; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  for (let i = 0; i < f.length; i++) if (i % 4 < 3) f[i] *= .62;
  S.environment = new T.PMREMGenerator(ren).fromEquirectangular(t).texture;
}
S.background = new T.Color('#d9cbb8');
const sun = new T.DirectionalLight('#ffedd0', 4.2); sun.position.set(-6, 9, 3.2); sun.target.position.set(-.4, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 24 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .012; sun.shadow.radius = 5; S.add(sun, sun.target);

const TL = new T.TextureLoader(), wait = [];
const tex = (f, o = {}) => { let ok; wait.push(new Promise(r => ok = r)); const t = TL.load('./t/' + f + '.jpg', ok, undefined, ok); if (o.srgb) t.colorSpace = T.SRGBColorSpace; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } if (o.noflip) t.flipY = false; t.anisotropy = 8; return t; };
const pbr = (n, rep, o = {}) => new T.MeshStandardMaterial({ map: tex(n + '_diff', { srgb: 1, rep }), normalMap: tex(n + '_nor', { rep }), roughnessMap: tex(n + '_rough', { rep }), ...o });
const std = (c, r = .5, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
const phy = (c, r, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
const cv = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const lathe = (pts, n = 72) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
function rbox(w, h, d, r = .04) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, PI * 1.5); s.absarc(a, -b, r, PI * 1.5, PI * 2); const e = Math.min(r * .5, h * .3), g = new T.ExtrudeGeometry(s, { depth: h - 2 * e, bevelSize: e, bevelThickness: e, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-PI / 2); g.translate(0, e - h / 2, 0); return g; }
function model(n, o = {}) {
  const G = new T.Group(), t = k => tex(n + '_' + k, { noflip: 1, srgb: k == 'diff' }), a = t('arm');
  const m = new T.MeshStandardMaterial({ map: t('diff'), normalMap: t('nor_gl'), roughnessMap: a, metalnessMap: a, aoMap: a, ...o });
  for (const p of MODELS[n]) { const g = new T.BufferGeometry(); for (const [k, q, s] of [['position', 'p', 3], ['normal', 'n', 3], ['uv', 'u', 2]]) g.setAttribute(k, new T.BufferAttribute(dec(p[q], Float32Array), s)); g.setIndex(new T.BufferAttribute(dec(p.i, Uint32Array), 1)); const x = m.clone(); if (p.a != 'OPAQUE') x.alphaTest = .5, x.side = 2; add(g, x, 0, 0, 0, G); }
  return G;
}

/* ---------- 부엌 ---------- */
const counter = pbr('kitchen_wood', [4, 1.3], { envMapIntensity: .8 }); add(rbox(19, .5, 5.6, .08), counter, 0, -.25, 0); counter.map.repeat.set(.22, .22); counter.normalMap.repeat.set(.22, .22); counter.roughnessMap.repeat.set(.22, .22);
add(new T.BoxGeometry(18.6, 5, 5), std('#3d5647', .55), 0, -3, -.15); for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; add(rbox(2.84, 4.2, .1, .04), std('#48664f', .5), x, -2.75, 2.38); add(rbox(2.2, 3.5, .06, .03), std('#425e49', .5), x, -2.75, 2.42); add(new T.CapsuleGeometry(.045, .7, 6, 12), std('#d6b36a', .3, 1), x + (i % 2 ? -1.22 : 1.22), -1.5, 2.56); }
add(new T.PlaneGeometry(26, 16).rotateX(-PI / 2), pbr('fine_grained_wood', [9, 5], { color: new T.Color('#8a7a6a') }), 0, -5.4, 8);
const wall = pbr('long_white_tiles', [3.6, 1.8], { envMapIntensity: .9 }); add(new T.PlaneGeometry(22, 9), wall, 0, 4.2, -2.75);
{ // 창
  const g = new T.Group(); g.position.set(-4.3, 3.75, -2.7); S.add(g);
  const v = new T.Mesh(new T.PlaneGeometry(4.2, 3), new T.MeshBasicMaterial({ map: tex('garden', { srgb: 1 }), color: new T.Color(1.5, 1.5, 1.45) })); v.position.z = .02; g.add(v);
  const w = pbr('fine_grained_wood', [1, .2]); for (const [x, y, a, b] of [[0, 1.55, 4.5, .18], [0, -1.55, 4.7, .2], [-2.15, 0, .18, 3], [2.15, 0, .18, 3], [0, 0, .1, 3]]) add(new T.BoxGeometry(a, b, y < 0 ? .7 : .22), w, x, y, y < 0 ? .3 : .1, g);
  const p = model('potted_plant_04'); p.scale.setScalar(.42); p.position.set(1.35, -1.45, .35); g.add(p);
}
{ // 선반
  const w = pbr('fine_grained_wood', [1.4, .2]); add(rbox(4.4, .14, 1, .04), w, 4.9, 3.5, -2.25);
  const c = phy('#f4efe4', .18, { clearcoat: .6 }), bowl = lathe([[0, 0], [.28, 0], [.3, .05], [.62, .42], [.58, .42], [.27, .09], [0, .08]]);
  for (let i = 0; i < 4; i++) add(bowl, c, 3.6, 3.58 + i * .12, -2.2); for (let i = 0; i < 3; i++) add(bowl, phy('#7d9a86', .2, { clearcoat: .6 }), 4.9, 3.58 + i * .12, -2.2);
  const j = lathe([[0, 0], [.34, 0], [.46, .25], [.44, .62], [.3, .8], [.34, .86], [.34, .93], [0, .97]]); add(j, phy('#4a2413', .22, { clearcoat: .8 }), 6.2, 3.57, -2.2);
  for (const [x, z, k] of [[-7.6, -1.5, 1], [-7.05, -1.75, .9], [-7.3, -1.05, .95]]) { const o = model('yellow_onion'); o.scale.setScalar(k); o.position.set(x, 0, z); o.rotation.y = x * 9; S.add(o); }
}
const sign = (() => { // 간판: 글자를 새긴 나무판
  const t = cv(1024, 384, (c, w, h) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${90 + R() * 60},${50 + R() * 40},20,${.05 + R() * .1})`; c.lineWidth = 1 + R() * 3; const y = R() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + R() * 26 - 13, w * .6, y + R() * 26 - 13, w, y + R() * 16 - 8); c.stroke(); } c.font = '700 250px "Gowun Batang",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; c.fillText('요리왕', w / 2 + 4, h / 2 + 14); c.fillStyle = '#3a1608'; c.fillText('요리왕', w / 2, h / 2 + 8); });
  const g = new T.Group(); g.position.set(.2, 4.15, -2.55); S.add(g); const e = std('#a97844', .6); add(new T.BoxGeometry(3.5, 1.3, .16), [e, e, e, e, std('#fff', .55, 0, { map: t }), e], 0, 0, 0, g); return g;
})();

/* ---------- 가스레인지와 팬 ---------- */
const steel = std('#b9c6d4', .3, 1, { envMapIntensity: 1.6, roughnessMap: cv(256, 256, (c) => { c.fillStyle = '#ccc'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 150 + R() * 105 | 0; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(0, R() * 256, 256, 1); } }) }), black = std('#17181a', .62, .35), PAN = V(0, .64, .05), RB = 1.1;
add(rbox(4.5, .34, 3.7, .16), steel, 0, .17, .2); add(new T.CylinderGeometry(1.02, 1.08, .04, 64), std('#2a2b2d', .4, .8), 0, .35, .05);
add(new T.CylinderGeometry(.72, .78, .1, 48), std('#8d8f92', .4, .9), 0, .42, .05); add(new T.CylinderGeometry(.56, .6, .05, 48), black, 0, .49, .05);
add(new T.TorusGeometry(1.24, .05, 10, 64).rotateX(PI / 2), black, 0, .42, .05); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, g = add(new T.BoxGeometry(.86, .1, .09), black, Math.cos(a) * .86, .56, .05 + Math.sin(a) * .86); g.rotation.y = -a; const l = add(new T.BoxGeometry(.09, .2, .09), black, Math.cos(a) * 1.24, .47, .05 + Math.sin(a) * 1.24); l.rotation.y = -a; }
const knob = new T.Group(); knob.position.set(1.25, .34, 1.4); S.add(knob);
{ add(new T.CylinderGeometry(.27, .31, .24, 40), std('#26272a', .45, .2), 0, .13, 0, knob); add(new T.BoxGeometry(.05, .03, .26), std('#ff5a36', .5), 0, .26, -.13, knob); }
{ const t = cv(256, 256, (c) => { c.translate(128, 128); c.fillStyle = '#f2f2ee'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [['끔', 0], ['약', 1 / 3], ['중', 2 / 3], ['강', 1]].forEach(([s, l]) => { const a = -PI / 2 + l * 4.712; c.fillText(s, Math.cos(a) * 106, Math.sin(a) * 106); }); });
  const m = add(new T.PlaneGeometry(1.2, 1.2).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 }), 1.25, .347, 1.4); m.castShadow = false; }
const lcdC = document.createElement('canvas'); lcdC.width = 512; lcdC.height = 128; const lcdT = new T.CanvasTexture(lcdC); lcdT.colorSpace = T.SRGBColorSpace;
{ const m = add(new T.PlaneGeometry(1.7, .425).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: lcdT, toneMapped: false }), -.75, .348, 1.6); m.castShadow = false; m.renderOrder = 2; }
function lcd() { const c = lcdC.getContext('2d'), s = Math.floor(st.clock); c.fillStyle = '#0c1210'; c.fillRect(0, 0, 512, 128); c.fillStyle = st.T > 225 ? '#ff6a4a' : '#8dffc0'; c.font = '700 74px "Consolas",monospace'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(Math.round(st.T) + '°', 24, 68); c.textAlign = 'right'; c.fillStyle = '#8dffc0'; c.fillText(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 490, 68); lcdT.needsUpdate = true; }
const pan = new T.Group(); pan.position.copy(PAN); S.add(pan);
{
  const inM = std('#202124', .42, .25), sp = cv(256, 256, (c) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(200,200,205,${R() * .16})`; c.fillRect(R() * 256, R() * 256, 1.4, 1.4); } }); sp.wrapS = sp.wrapT = T.RepeatWrapping; sp.repeat.set(5, 2); inM.map = sp; inM.side = 2;
  add(lathe([[0, 0], [1.08, 0], [1.16, .03], [1.36, .4], [1.4, .42], [1.4, .44], [1.35, .44], [1.13, .07], [1.07, .045], [0, .04]], 96), inM, 0, 0, 0, pan); add(new T.TorusGeometry(1.375, .025, 10, 96).rotateX(PI / 2), steel, 0, .435, 0, pan);
  const h = new T.Group(); h.position.set(1.34, .3, 0); h.rotation.z = .16; pan.add(h); add(rbox(.5, .07, .24, .03), steel, .18, 0, 0, h); add(new T.CapsuleGeometry(.125, 1.5, 8, 20).rotateZ(PI / 2).scale(1, .75, 1.1), std('#151517', .55), 1.18, .01, 0, h); pan.rotation.y = -.18;
}
const fire = (() => { // 푸른 불꽃
  const n = 52, g = new T.ConeGeometry(.055, .3, 8, 6, true).translate(0, .15, 0), u = { t: { value: 0 }, L: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: 2, vertexShader: 'uniform float t,L;varying float h;void main(){h=position.y/.3;vec4 p=instanceMatrix*vec4(position*vec3(1.,.35+L*1.1,1.),1.);float a=float(gl_InstanceID);p.y=min(p.y,.185+.004*sin(t*31.+a*5.));p.xz*=1.+h*(.12+L*.72)*(1.+.12*sin(t*23.+a*2.4));gl_Position=projectionMatrix*modelViewMatrix*p;}', fragmentShader: 'uniform float L;varying float h;void main(){vec3 c=mix(vec3(.02,.1,.95),vec3(.25,.6,1.),h);gl_FragColor=vec4(c*1.35,(1.-h*h)*step(.01,L)*.92);}' });
  const f = new T.InstancedMesh(g, m, n), M = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; f.setMatrixAt(i, M.makeTranslation(Math.cos(a) * .74, 0, Math.sin(a) * .74)); } f.position.set(0, .44, .05); f.frustumCulled = false; S.add(f);
  const l = new T.PointLight('#5a8dff', 0, 4); l.position.set(0, .6, .05); S.add(l); const gl = add(new T.PlaneGeometry(4.2, 4.2).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: cv(256, 256, (c) => { const q = c.createRadialGradient(128, 128, 40, 128, 128, 126); q.addColorStop(0, 'rgba(60,120,255,1)'); q.addColorStop(.5, 'rgba(50,110,255,.55)'); q.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, depthWrite: false }), 0, .344, .05); gl.castShadow = gl.receiveShadow = false; return { u, l, gl };
})();

/* ---------- 재료 선반 ---------- */
const items = {}, ZS = -1.98, YS = .72; add(rbox(5.1, .12, .9, .04), pbr('fine_grained_wood', [1.6, .3]), 0, YS - .06, ZS); for (const x of [-2.35, 2.35]) add(new T.BoxGeometry(.12, .62, .8), pbr('fine_grained_wood', [.2, .2]), x, .31, ZS);
const cer = phy('#f7f2e8', .16, { clearcoat: .7 }), bowlG = lathe([[0, 0], [.17, 0], [.19, .04], [.36, .24], [.38, .3], [.35, .3], [.16, .07], [0, .06]]);
const item = (k, x) => { const g = new T.Group(); g.position.set(x, YS, ZS); S.add(g); const h = new T.Mesh(new T.BoxGeometry(.68, 1.2, .95), new T.MeshBasicMaterial({ visible: false })); h.position.y = .45; h.userData.k = k; g.add(h); return items[k] = { g, h, x }; };
const hits = [];
for (const [k, x] of [['oil', -2.05], ['egg', -1.4], ['scal', -.75], ['kimchi', -.05], ['rice', .7], ['soy', 1.4], ['sesame', 2.02]]) hits.push(item(k, x).h);
for (const k of ['scal', 'kimchi', 'rice', 'egg']) { const b = add(bowlG, cer, 0, 0, 0, items[k].g); if (k == 'rice') b.scale.set(1.12, 1.25, 1.12); if (k == 'egg') b.scale.set(.8, .55, .8); }
const bottle = (k, liq, cap, s) => { const g = new T.Group(); items[k].g.add(g); items[k].b = g; add(lathe([[0, 0], [.17, 0], [.19, .03], [.19, .5], [.08, .72], [.075, .86], [0, .86]], 40), phy(liq, .06, { clearcoat: 1, transmission: 0, transparent: true, opacity: .93 }), 0, 0, 0, g); add(new T.CylinderGeometry(.09, .09, .13, 24), std(cap, .4), 0, .9, 0, g); add(new T.CylinderGeometry(.194, .194, .26, 40, 1, true), std('#fff', .7, 0, { map: cv(512, 128, (c) => { c.fillStyle = '#f6ecd5'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#4a1c0c'; c.font = '700 54px "Gowun Batang",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 256, 66); c.fillStyle = '#b3261a'; c.fillRect(0, 0, 512, 9); c.fillRect(0, 119, 512, 9); }) }), 0, .24, 0, g).rotation.y = PI; g.scale.setScalar(.92); };
bottle('oil', '#e8b93a', '#e9d9a8', '식용유'); bottle('soy', '#1d0a05', '#b3261a', '간장'); bottle('sesame', '#8a4a12', '#2d5a2a', '참기름');

/* ---------- 알갱이(밥·파·김치) ---------- */
const NR = 5200, NS = 40, NK = 58, N = NR + NS + NK, P = { x: new Float32Array(N), y: new Float32Array(N), z: new Float32Array(N), ty: new Float32Array(N), r: new Float32Array(N), t: new Float32Array(N), coat: new Float32Array(N), br: new Float32Array(N), idle: new Float32Array(N), on: new Uint8Array(N), s: new Float32Array(N) };
const riceG = new T.SphereGeometry(.0185, 6, 4).scale(1, .9, 2), riceM = phy('#fff', .34, { clearcoat: .35, clearcoatRoughness: .4 });
const ringTex = cv(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, '#eef3d2'); g.addColorStop(.55, '#dcebb4'); g.addColorStop(.86, '#a9cf74'); g.addColorStop(1, '#6fa63f'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); for (const r of [34, 58, 82, 104]) { c.strokeStyle = 'rgba(120,160,70,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,255,240,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(128, 128, r + 3.5, 0, 7); c.stroke(); } for (let i = 0; i < 500; i++) { const a = R() * 7, r = 20 + R() * 104; c.fillStyle = `rgba(255,255,230,${R() * .35})`; c.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2, 2); } });
const scalG = lathe([[.076, 0], [.106, 0], [.112, .009], [.112, .027], [.106, .036], [.076, .036], [.072, .018], [.076, 0]], 26).translate(0, -.018, 0), scalM = phy('#fff', .35, { clearcoat: .4, vertexColors: true });
{ const p = scalG.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color('#eef0bb'), b = new T.Color('#6f9f36'), q = new T.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, sm(.08, .112, Math.hypot(p.getX(i), p.getZ(i)))); c.set([q.r, q.g, q.b], i * 3); } scalG.setAttribute('color', new T.BufferAttribute(c, 3)); }
const kimG = new T.PlaneGeometry(.3, .24, 8, 6).rotateX(-PI / 2); { const p = kimG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.hypot(x / .15, z / .12); p.setXYZ(i, x * (1 - .12 * Math.sin(z * 40)), .035 * Math.sin(x * 16 + 1) + .025 * Math.cos(z * 22) - .02 * e, z * (1 + .16 * Math.sin(x * 34))); } kimG.computeVertexNormals(); }
const kimM = phy('#fff', .3, { map: tex('kimchi', { srgb: 1 }), side: 2, clearcoat: .55, clearcoatRoughness: .3 });
const imR = new T.InstancedMesh(riceG, riceM, NR), imS = new T.InstancedMesh(scalG, scalM, NS), imK = new T.InstancedMesh(kimG, kimM, NK); for (const m of [imR, imS, imK]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3); S.add(m); }
const still = (g, m, n, r, h, p, y, col) => { const o = new T.InstancedMesh(g, m, n), d = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { const a = R() * 7, q = Math.sqrt(R()); d.position.set(Math.cos(a) * q * r, y + h * (1 - q * q) + R() * .03, Math.sin(a) * q * r); d.rotation.set(R() * .9 - .45, R() * 7, R() * .9 - .45); d.updateMatrix(); o.setMatrixAt(i, d.matrix); o.setColorAt(i, c.set(col || '#fff').multiplyScalar(.92 + R() * .12)); } o.castShadow = o.receiveShadow = true; p.add(o); return o; };
{ const g = items.rice.g; add(new T.SphereGeometry(.36, 32, 12, 0, 7, 0, PI / 2).scale(1, .5, 1), std('#efe7d6', .6), 0, .3, 0, g).userData.f = 1; still(riceG, riceM, 1500, .37, .2, g, .31, '#f8f3e6').receiveShadow = false; add(new T.SphereGeometry(.28, 24, 8, 0, 7, 0, PI / 2).scale(1, .4, 1), std('#8e1c0c', .4), 0, .2, 0, items.kimchi.g).userData.f = 1; still(kimG, kimM, 34, .27, .13, items.kimchi.g, .23); }
const eggShell = std('#d9a279', .62), eggG = new T.SphereGeometry(.2, 32, 24); { const p = eggG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * (y > 0 ? 1.42 : 1.12)); } eggG.computeVertexNormals(); }
const egg0 = add(eggG, eggShell, 0, .26, 0, items.egg.g); egg0.rotation.z = 1.25;

/* ---------- 달걀 ---------- */
const EG = (() => {
  const Q = j => 1 - Math.pow(1 - j / B, 1.7), A = 120, B = 34, pos = [], idx = [], rn = []; const Rf = a => .56 + .035 * Math.sin(a * 3 + 1) + .025 * Math.sin(a * 5 + 2) + .014 * Math.sin(a * 11);
  for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) { const a = i / A * PI * 2, q = Q(j); pos.push(Math.cos(a) * Rf(a) * q, 0, Math.sin(a) * Rf(a) * q); rn.push(.5 + .22 * Math.sin(a * 9 + Math.sin(j * 1.3) * 2) + .16 * Math.sin(a * 23 + j * .9) + (R() - .5) * .24); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(rn.length * 4), 4)); g.setIndex(idx);
  const G = new T.Group(), w = add(g, phy('#fff', .3, { vertexColors: true, transparent: true, clearcoat: .5, clearcoatRoughness: .3, side: 2 }), 0, 0, 0, G); G.visible = false; S.add(G);
  const y = add(new T.SphereGeometry(.185, 40, 20, 0, 7, 0, PI / 2).scale(1, .62, 1), phy('#ff9d12', .12, { clearcoat: 1, clearcoatRoughness: .08 }), .04, .03, -.03, G); const h = new T.Mesh(new T.CylinderGeometry(.62, .62, .25, 20), new T.MeshBasicMaterial({ visible: false })); h.userData.k = 'eggpan'; G.add(h);
  function draw(set, brown) {
    const c = g.attributes.color, p = g.attributes.position;
    for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) {
      const k = j * A + i, q = Q(j), n = rn[k], d = sm(.1, .9, set * 1.55 - (1 - Math.abs(q - .75)) * .45 + n * .1), e = sm(.84, 1.02, q + (n - .5) * .13) * brown, b = clamp(e * 1.2), bub = sm(.72, .95, q) * d;
      p.setY(k, .012 + .055 * Math.sqrt(Math.max(0, 1 - q ** 3)) * (.55 + .45 * d) + bub * (n - .4) * .035 + (q > .96 ? .02 * d : 0));
      let r = mix(.95, .985, d), gg = mix(.93, .975, d), bl = mix(.72, .93, d); r = mix(r, mix(.8, .13, sm(1, 2.2, brown)), b); gg = mix(gg, mix(.45, .07, sm(1, 2.2, brown)), b); bl = mix(bl, mix(.14, .04, sm(1, 2.2, brown)), b); c.setXYZW(k, r, gg, bl, mix(.3, 1, Math.max(d, b)) * (q == 1 ? .75 : 1));
    }
    c.needsUpdate = p.needsUpdate = true; g.computeVertexNormals();
  }
  return { G, w, y, h, draw };
})(); hits.push(EG.h);

/* ---------- 기름·간장·김·소리 ---------- */
const ripple = (() => { const n = 128, h = new Float32Array(n * n), w = Array.from({ length: 22 }, () => [Math.round(R() * 10 - 5), Math.round(R() * 10 - 5), R() * 7, R()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [a, b, p, k] of w) h[y * n + x] += k * Math.sin((a * x + b * y) / n * 2 * PI + p); const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + (x + 1) % n] - h[i], dy = h[((y + 1) % n) * n + x] - h[i]; d.set([128 - dx * 60, 128 - dy * 60, 255, 255], i * 4); } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.repeat.set(1.6, 1.6); t.needsUpdate = true; return t; })();
const oilM = phy('#1c0f00', .06, { transparent: true, opacity: 0, clearcoat: 1, depthWrite: false, blending: T.AdditiveBlending, envMapIntensity: 1.5, normalMap: ripple, clearcoatNormalMap: ripple }), oil = add(new T.CircleGeometry(1, 64).rotateX(-PI / 2), oilM, PAN.x, PAN.y + .048, PAN.z); oil.castShadow = false; oil.scale.setScalar(.01);
const soyM = phy('#2a0d05', .08, { transparent: true, opacity: 0, clearcoat: 1, depthWrite: false }), soyG = new T.CircleGeometry(1, 48).rotateX(-PI / 2); { const p = soyG.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .13 * Math.sin(a * 3) + .08 * Math.sin(a * 7 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } const soy = add(soyG, soyM, PAN.x + .62, PAN.y + .056, PAN.z + .1); soy.castShadow = false;
const bubM = phy('#fff2c0', .05, { transparent: true, opacity: .55, clearcoat: 1 }), bub = new T.InstancedMesh(new T.SphereGeometry(.02, 8, 6), bubM, 110); bub.frustumCulled = false; S.add(bub); const bb = Array.from({ length: 110 }, () => ({ l: R(), x: 0, z: 0, s: 1 }));
const puff = cv(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const steam = Array.from({ length: 26 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { l: R(), v: .5 + R() * .5, a: R() * 7 }; S.add(s); return s; });
const stream = add(new T.CylinderGeometry(.014, .009, 1, 8).translate(0, -.5, 0), phy('#e8b93a', .05, { transparent: true, opacity: .9 }), 0, 0, 0); stream.visible = false;
let AC, siz, sizF; const snd = { on() { if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (R() * 2 - 1) * (R() < .02 ? 1 : .32); const s = AC.createBufferSource(); s.buffer = b; s.loop = true; sizF = AC.createBiquadFilter(); sizF.type = 'bandpass'; sizF.frequency.value = 4200; sizF.Q.value = .5; siz = AC.createGain(); siz.gain.value = 0; s.connect(sizF).connect(siz).connect(AC.destination); s.start(); } catch { AC = null; } },
  hit(f, d, v, type = 'sine') { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(); o.stop(t + d); } };

/* ---------- 도마·대파·칼·손 ---------- */
const BX = -4.75, BY = .41, BZ = .35, board = model('wooden_cutting_board'); board.position.set(BX, 0, BZ); S.add(board); const SR = .125, X0 = -7.05, XE = -3.75;
const sideTex = cv(512, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#5d9a3c'); g.addColorStop(.25, '#a5cc78'); g.addColorStop(.5, '#e6eecb'); g.addColorStop(1, '#fbfaf0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { c.strokeStyle = `rgba(${R() < .5 ? '255,255,240' : '110,150,70'},${R() * .2})`; c.beginPath(); const y = R() * h; c.moveTo(0, y); c.lineTo(w, y + R() * 3 - 1.5); c.stroke(); } });
const capM = phy('#fff', .3, { map: ringTex, clearcoat: .5 }), sideM = phy('#fff', .32, { map: sideTex, clearcoat: .4 }), pale = phy('#eef3d6', .32, { clearcoat: .4 });
const stalkG = new T.CylinderGeometry(SR, SR * .98, 1, 40, 1).rotateZ(PI / 2).translate(.5, 0, 0); { const u = stalkG.attributes.uv, p = stalkG.attributes.position, n = stalkG.attributes.normal; for (let i = 0; i < u.count; i++) if (Math.abs(n.getX(i)) < .5) u.setXY(i, p.getX(i), Math.atan2(p.getZ(i), p.getY(i)) / 7 + .5); }
const stalk = add(stalkG, [sideM, capM, capM], X0, BY + SR, BZ); for (let i = 0; i < 4; i++) { const l = add(new T.ConeGeometry(.085, 1.9 + i * .2, 14, 1).rotateZ(PI / 2), phy(['#4f8f35', '#3f7d2c', '#5b9c3f', '#47862f'][i], .45, { clearcoat: .2 }), X0 - .78, BY + SR + (i % 2) * .05, BZ + (i - 1.5) * .09); l.rotation.y = (i - 1.5) * .17; }
const knife = new T.Group(); S.add(knife);
{ const L = 2.05, H = .47, n = 40, pos = [], idx = []; // 칼날: 등은 두껍고 날은 0
  for (let i = 0; i <= n; i++) { const u = i / n, z = -u * L, e = .0 + H * .92 * Math.pow(u, 3.2), top = H - .06 * u * u * u, w = .013 * (1 - .75 * u); for (const [y, x] of [[e, 0], [mix(e, top, .45), w * .75], [top, w], [top, -w], [mix(e, top, .45), -w * .75]]) pos.push(x, Math.max(y, e), z); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const a = i * 5 + k, b = i * 5 + (k + 1) % 5; idx.push(a, a + 5, b, b, a + 5, b + 5); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); add(g, std('#dfe3e8', .16, 1, { side: 2, envMapIntensity: 1.25 }), 0, 0, 0, knife);
  add(rbox(.05, .3, .1, .02), steel, 0, .32, .05, knife); const h = add(new T.CapsuleGeometry(.1, 1.02, 8, 20).rotateX(PI / 2).scale(.72, 1.15, 1), std('#1b1512', .5), 0, .33, .68, knife); for (const z of [.4, .7, 1]) add(new T.CylinderGeometry(.03, .03, .152, 14).rotateZ(PI / 2), steel, 0, .33, z, knife); }
function hand(side, curl, thumb, spread = 0) { // 관절을 굽혀 굳힌 손
  const d = HAND[side], p = dec(d.p, Float32Array), si = dec(d.si, Uint16Array), w = dec(d.sw, Float32Array), sg = side == 'left' ? 1 : -1, M = {}, D = {}, B = d.bones.map(b => new T.Matrix4().fromArray(b.w)), nm = d.bones.map(b => b.n);
  const about = (o, ax, a) => new T.Matrix4().makeTranslation(o.x, o.y, o.z).multiply(new T.Matrix4().makeRotationAxis(ax, a)).multiply(new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z));
  nm.forEach((n, i) => D[n] = new T.Matrix4());
  for (const f of ['index', 'middle', 'ring', 'pinky']) { let acc = new T.Matrix4(); const k = { index: 0, middle: 1, ring: 2, pinky: 3 }[f]; ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].forEach((s, j) => { const n = `${f}-finger-${s}`, i = nm.indexOf(n), o = V().setFromMatrixPosition(B[i]), a = [0, curl[0], curl[1], curl[2], 0][j] * (1 + k * spread); acc = acc.clone().multiply(about(o, V(0, 0, 1), a * sg)); D[n] = acc; }); }
  { let acc = new T.Matrix4(); ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'].forEach((s, j) => { const n = 'thumb-' + s, i = nm.indexOf(n), o = V().setFromMatrixPosition(B[i]); acc = acc.clone().multiply(about(o, V(0, sg * .9, .45).normalize(), [thumb[0], thumb[1], thumb[2], 0][j])); D[n] = acc; }); }
  const K = d.ib.map((r, i) => D[nm[i]].clone().multiply(B[i]).multiply(new T.Matrix4().fromArray(r))), o = new Float32Array(p.length), v = V(), q = V();
  for (let i = 0; i < p.length / 3; i++) { q.set(0, 0, 0); for (let k = 0; k < 4; k++) { const ww = w[i * 4 + k]; if (ww) q.addScaledVector(v.fromArray(p, i * 3).applyMatrix4(K[si[i * 4 + k]]), ww); } o.set([q.x * 10, q.y * 10, q.z * 10], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(o, 3)); g.setIndex(new T.BufferAttribute(dec(d.i, Uint32Array), 1)); g.computeVertexNormals();
  const G = new T.Group(); add(g, phy('#e3a988', .5, { sheen: .5, sheenColor: new T.Color('#ff9a7a'), sheenRoughness: .5 }), 0, 0, 0, G); return G;
}
const sleeve = (p, a, b) => { const d = b.clone().sub(a), l = d.length(), m = add(new T.CylinderGeometry(.36, .285, l, 28, 1), std('#f3f1ec', .85), 0, 0, 0, p); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const c = add(new T.TorusGeometry(.285, .035, 10, 28), std('#f7f5f0', .85), 0, 0, 0, p); c.position.copy(a); c.quaternion.setFromUnitVectors(V(0, 0, 1), d); return m; };
const lh = new T.Group(), rh = new T.Group(); S.add(lh); knife.add(rh);
// 왼손: 손끝은 안으로, 손마디가 칼면에 닿는다 (고양이 손)
{ const g = hand('left', [.62, 1.3, .8], [-.55, -.5, -.4], .03), F = V(.93, -.08, -.36).normalize(), D = V(0, -1, 0).addScaledVector(F, F.y).normalize(), Z = V().crossVectors(D, F.clone().negate()).normalize();
  g.applyMatrix4(new T.Matrix4().makeBasis(D, F.clone().negate(), Z)); g.position.set(-.76, .36, .3); g.updateMatrix(); lh.add(g); const w = V(-.36, .66, .08).applyMatrix4(g.matrix); sleeve(lh, w, w.clone().add(V(-1.5, .75, 2.1))); }
// 오른손: 손잡이를 감아쥔다
{ const g = hand('right', [1.4, 1.75, 1.1], [.05, -.7, -.9], -.03); g.rotation.set(.92, 0, -.42, 'ZXY'); g.position.copy(V(0, .34, .52).sub(V(0, -.3, 0).applyEuler(g.rotation))); g.updateMatrix(); rh.add(g); const w = V(.38, .68, .09).applyMatrix4(g.matrix); sleeve(rh, w, w.clone().add(V(.75, .75, 2.3))); }
const slices = [], sliceG = new T.CylinderGeometry(SR, SR, 1, 32);

/* ---------- 접시 ---------- */
const PX = 4.6, plate = new T.Group(); plate.position.set(PX, 0, .3); S.add(plate); add(lathe([[0, 0], [.75, 0], [.8, .05], [1.35, .17], [1.38, .2], [1.33, .2], [.8, .1], [0, .08]], 96), phy('#fbf8f1', .12, { clearcoat: .9 }), 0, 0, 0, plate); { const h = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, .3, 24), new T.MeshBasicMaterial({ visible: false })); h.userData.k = 'plate'; plate.add(h); hits.push(h); }
const seeds = still(new T.SphereGeometry(.022, 6, 5).scale(1, .5, 1.6), std('#f0dcae', .5), 60, .8, .42, plate, .16); seeds.visible = false;
const spoon = model('wooden_spoon'); spoon.children.forEach(m => m.geometry.translate(0, .1, -.45)); spoon.scale.setScalar(1); S.add(spoon);

/* ---------- 상태와 요리 계산 ---------- */
const st = window.__y = { s: 'home', T: 24, L: 0, clock: 0, xr: XE, cuts: [], cutting: 0, oil: 0, egg: 0, tw: 20, ty: 20, eb: 0, scal: 0, sb: 0, kim: 0, kf: 0, rice: 0, mixv: 0, soy: 0, soyLeft: 0, soyChar: 0, ses: 0, burn: 0, smoke: 0, max: 0, notes: [] };
const SPEED = 10, say = (t) => { if ($('say').textContent != t) $('say').textContent = t; }; let warnT = 0, warnS = '';
const warn = t => { warnS = t; warnT = 3.2; };
const CAM = { home: [V(.3, 4.3, 11.2), V(.2, 1.75, -.6), 6.1], chop: [V(-2.9, 4.1, 3.0), V(-4.05, .45, .2), 1.6], stove: [V(0, 6.1, 5.0), V(0, .5, .16), 2.75], stoveP: [V(0, 7.4, 3.3), V(0, .5, .35), 2.24], plateS: [V(PX + 1.5, 3.1, 3.7), V(PX + 1.45, .1, .35), 2.7], plateP: [V(PX + .2, 3.7, 4.3), V(PX, -.75, .9), 1.75], plateL: [V(PX + .1, 3.5, 5.0), V(PX, -.28, .95), 2.5], plate: [V(PX + .3, 2.5, 3.9), V(PX, .42, .2), 1.6] };
let cp = V().copy(CAM.home[0]), cl = V().copy(CAM.home[1]), view = 'home', W = 1, H = 1;
const resize = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 48 : 40; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
function goal(k) { const [p, l, w] = CAM[W < H && k == 'stove' ? 'stoveP' : k == 'plate' && st.s == 'done' ? (W < H ? 'plateP' : H < 520 ? 'plateS' : 'plateL') : k], d = p.clone().sub(l), hf = Math.tan(cam.fov * PI / 360) * cam.aspect, need = (W < H ? (k == 'home' ? w * .55 : k == 'stove' ? w : w * .8) : w) / hf; d.setLength(Math.max(W < H ? 0 : d.length() * .9, need)); return [l.clone().add(d), l]; }
const HINT = {
  home: '김치볶음밥, 1인분\n화면을 누르면 시작합니다', chop: () => st.cuts.length < 1 ? '박자에 맞춰 톡톡 누르세요\n대파를 4mm 두께로 썹니다' : st.cuts.length < 5 ? '손끝은 안으로 말고, 손마디로 칼면을 받칩니다' : '같은 박자로 누르면 두께가 고르게 나옵니다',
  fire: '빨간 표시가 있는 손잡이를 돌려 불을 켜세요\n중불이면 됩니다', oil: '식용유를 꾹 눌러 부으세요\n한 큰술, 15ml입니다', egg: () => st.T < 130 ? '팬이 달궈지길 기다립니다' : '이제 달걀을 누르세요',
  eggcook: () => st.tw < 62 ? '흰자가 투명합니다. 62도부터 하얗게 굳습니다' : st.ty < 64 ? '흰자가 굳었습니다. 지금 달걀을 누르면 반숙입니다' : '노른자까지 익었습니다. 달걀을 눌러 꺼내세요', scal: '남은 기름에 파를 넣습니다. 파 그릇을 누르세요',
  scalcook: () => st.sb < .35 ? '팬을 문질러 저으세요. 파 향을 기름에 옮깁니다' : '파 향이 올라왔습니다\n송송 썬 김치 150g을 넣으세요', kimcook: () => st.kf < 1 ? '저으면서 볶으세요. 김치 신맛이 날아갑니다' : '김치가 익었습니다\n밥 한 공기를 넣으세요',
  ricecook: () => st.mixv < .8 ? '밥알에 김치 양념이 고루 묻게 저으세요' : '이제 간장을 꾹 눌러 팬 가장자리에 부으세요\n한 큰술, 15ml입니다', soycook: () => st.soyLeft > .15 ? '간장이 끓습니다. 타기 전에 섞으세요' : '손잡이를 돌려 불을 끄세요', sesame: '참기름을 꾹 눌러 한 작은술, 5ml만 넣으세요\n불을 끈 뒤에 넣어야 향이 남습니다', plate: '접시를 누르세요', done: () => st.notes.join('\n') + (last - st.dt > 2.5 ? '\n\n화면을 누르면 처음부터 다시 합니다' : '') };
function go(s) { st.s = s; document.body.className = s; const v = s == 'home' ? 'home' : s == 'chop' ? 'chop' : s == 'done' || s == 'plate' ? 'plate' : 'stove'; if (s != 'plate') view = v; }
const want = { oil: 'oil', egg: 'egg', scal: 'scal', scalcook: 'kimchi', kimcook: 'rice', ricecook: 'soy', sesame: 'sesame', plate: 'plate', eggcook: 'eggpan' };

function spawn(i0, n, type, cx, cz, r) { for (let i = i0; i < i0 + n; i++) { const a = R() * 7, q = Math.sqrt(R()) * r; P.on[i] = 1; P.x[i] = cx + Math.cos(a) * q; P.z[i] = cz + Math.sin(a) * q; P.y[i] = .7 + R() * .9; P.r[i] = R() * 7; P.t[i] = R() * .7 - .35; P.s[i] = .85 + R() * .3; P.coat[i] = P.br[i] = P.idle[i] = 0; } }
const GN = 30, cnt = new Float32Array(GN * GN), cellOf = i => { const a = Math.floor((P.x[i] / RB * .5 + .5) * GN), b = Math.floor((P.z[i] / RB * .5 + .5) * GN); return clamp(b, 0, GN - 1) * GN + clamp(a, 0, GN - 1); };
const sp = { on: false, x: .5, z: .5, tx: .5, tz: .5, vx: 0, vz: 0 };
function food(dt, sdt) {
  cnt.fill(0); const mv = Math.hypot(sp.vx, sp.vz), act = sp.on && mv > .15; let coat = 0, bn = 0, nr = 0;
  for (let i = N - 1; i >= 0; i--) { // 큰 것부터 바닥에
    if (!P.on[i]) continue; const rice = i < NR, big = rice ? .034 : i < NR + NS ? .05 : .055, c = cellOf(i), lay = cnt[c]; cnt[c] += rice ? .56 : 2.2;
    P.ty[i] = .055 + lay * big * .72 + Math.max(0, Math.hypot(P.x[i], P.z[i]) - .98) * .9;
    if (act) { const dx = P.x[i] - sp.x, dz = P.z[i] - sp.z, d = Math.hypot(dx, dz); if (d < .42) { const k = (1 - d / .42), e = d + .02; P.x[i] += (sp.vx * .8 * k + dx / e * .22 * k * Math.min(mv, 2)) * dt + (R() - .5) * .02 * k; P.z[i] += (sp.vz * .8 * k + dz / e * .22 * k * Math.min(mv, 2)) * dt + (R() - .5) * .02 * k; P.y[i] += k * R() * .055 * Math.min(mv, 2); P.r[i] += (R() - .5) * k * 1.4; P.idle[i] = 0; if (rice) { P.coat[i] = Math.min(1, P.coat[i] + dt * k * 1.5); } } }
    if (lay > 4.5) { const a = R() * 7; P.x[i] += Math.cos(a) * .02 * (lay - 4); P.z[i] += Math.sin(a) * .02 * (lay - 4); }
    const q = Math.hypot(P.x[i], P.z[i]), mx = rice ? 1.03 : .92; if (P.idle[i] < 1.6 || lay > 3) { const f = clamp((q - .42) / .5) * clamp(lay / 3.2, .12) * dt * .55; P.x[i] -= P.x[i] * f; P.z[i] -= P.z[i] * f; } if (q > mx) { P.x[i] *= mx / q; P.z[i] *= mx / q; }
    P.y[i] += (P.ty[i] - P.y[i]) * Math.min(1, dt * 11); P.idle[i] += dt;
    if (lay < 1.5 && st.T > 165) { P.br[i] += sdt * (st.T - 165) / 9000 * (P.idle[i] > 1.2 ? 2 : .5); } if (rice) { coat += P.coat[i]; bn += P.br[i]; nr++; }
  }
  if (nr) { st.mixv = coat / nr; st.burn = bn / nr; }
}
const O = new T.Object3D(), C = new T.Color(), C1 = new T.Color('#f8f2e2'), C2 = new T.Color('#c23c08'), C3 = new T.Color('#8a3208'), CM = new T.Color('#f0983c'), CB = new T.Color('#2a1208'), CG = new T.Color('#c98a35'), CK = new T.Color('#a5542c');
function drawFood(plated) {
  let a = 0, b = 0, c = 0; const sy = clamp(st.soy / 30) * clamp(1 - st.soyLeft);
  for (let i = 0; i < N; i++) { if (!P.on[i]) continue; const rice = i < NR; O.position.set(P.x[i] + (plated ? PX : PAN.x), P.y[i] + (plated ? 0 : PAN.y), P.z[i] + (plated ? .3 : PAN.z)); O.rotation.set(P.t[i], P.r[i], P.t[i] * (rice ? 1.6 : .6)); O.scale.setScalar(P.s[i] * (i < NR + NS ? 1 : .78)); O.updateMatrix();
    if (rice) { const co = P.coat[i] * (.55 + .45 * ((i * 7919 % 97) / 97)); C.copy(C1).lerp(CM, Math.min(1, co * 1.25)).lerp(C2, co * .42).lerp(C3, sy * P.coat[i] * .4).lerp(CB, clamp(P.br[i] - .25)); imR.setMatrixAt(a, O.matrix); imR.setColorAt(a++, C); }
    else if (i < NR + NS) { C.set('#fff').lerp(CG, clamp(st.sb * .7)).lerp(CB, clamp(st.sb - 1.1)); imS.setMatrixAt(b, O.matrix); imS.setColorAt(b++, C); }
    else { C.set(i % 4 == 0 ? '#ffe9d2' : i % 4 == 1 ? '#c9482c' : i % 4 == 2 ? '#e87a56' : '#a8321c').lerp(CK, clamp(st.kf * .4)).lerp(CB, clamp(P.br[i] - .3)); imK.setMatrixAt(c, O.matrix); imK.setColorAt(c++, C); } }
  imR.count = a; imS.count = b; imK.count = c; for (const m of [imR, imS, imK]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
}
function heat(dt) {
  const s = dt * SPEED; if (st.s != 'home' && st.s != 'chop' && st.s != 'done') st.clock += s; const wet = (st.kim && st.kf < 1 ? .16 : 0) + (st.rice ? .1 : 0) + (st.egg == 1 && st.tw < 65 ? .08 : 0) + (st.soyLeft > .2 ? .06 : 0);
  const tg = 24 + (st.L > .03 ? 86 + st.L * 37.5 + st.L * st.L * 112.5 : 0) * (1 - wet); st.T += (tg - st.T) * (1 - Math.exp(-s / (tg > st.T ? 75 : 160))); st.max = Math.max(st.max, st.T);
  if (st.egg == 1) { st.tw += (20 + (st.T - 20) * .5 - st.tw) * (1 - Math.exp(-s / 55)); st.ty += (20 + (st.T - 20) * .37 - st.ty) * (1 - Math.exp(-s / 150)); st.eb += s * Math.max(0, st.T - 150) / 4500; }
  if (st.scal && !st.kim) st.sb += s * Math.max(0, st.T - 95) / 9500; else if (st.scal && st.T > 200) st.sb += s * (st.T - 200) / 20000;
  if (st.kim) st.kf = Math.min(1.4, st.kf + s * clamp((st.T - 90) / 80) / 300 * (sp.on ? 1.35 : .7));
  if (st.soyLeft > 0 && st.s == 'soycook') { if (st.T > 110) st.soyChar += s * (st.T - 110) / 9000 * st.soyLeft; if (sp.on && Math.hypot(sp.vx, sp.vz) > .2) st.soyLeft = Math.max(0, st.soyLeft - dt * .55); }
  const n = sp.on; food(dt, s); return s;
}
function verdict() {
  const m = st.cuts.reduce((a, b) => a + b, 0) / st.cuts.length, sd = Math.sqrt(st.cuts.reduce((a, b) => a + (b - m) ** 2, 0) / st.cuts.length), n = [];
  n.push(sd < 1 ? `대파는 평균 ${m.toFixed(1)}mm, 고르게 썰었습니다.` : `대파가 ${Math.min(...st.cuts).toFixed(0)}~${Math.max(...st.cuts).toFixed(0)}mm로 들쭉날쭉합니다. 얇은 것부터 탑니다.`);
  n.push(st.tw < 62 ? '달걀 흰자가 덜 익었습니다.' : st.eb > 1.5 ? '달걀 가장자리가 탔습니다. 불을 조금 줄이세요.' : st.ty < 65 ? '달걀은 딱 좋은 반숙입니다.' : '달걀은 완숙입니다. 반숙은 조금 더 일찍 꺼냅니다.');
  if (st.sb > 1.1) n.push('파가 타서 쓴맛이 납니다. 약한 불에서 볶으세요.'); if (st.burn > .3) n.push('밥이 눌었습니다. 바닥까지 긁어 저어 주세요.');
  if (st.soyChar > .5) n.push('간장이 타서 씁니다. 끓으면 바로 섞으세요.'); else n.push(st.soy > 21 ? `간장을 ${st.soy.toFixed(0)}ml 넣어 짭니다. 한 큰술은 15ml입니다.` : st.soy < 9 ? `간장이 ${st.soy.toFixed(0)}ml뿐이라 싱겁습니다.` : '간이 잘 맞습니다.'); if (n.length > 4) n.splice(3, n.length - 4); n.push(`실제 부엌에서는 ${Math.round(st.clock / 60)}분 걸립니다.`); return n;
}
function plateUp() {
  let k = 0; for (let i = 0; i < N; i++) if (P.on[i]) { const a = k * 2.39996, big = i >= NR, q = big ? Math.sqrt(.34 + .56 * R()) : Math.sqrt((k % 997) / 997), top = big || R() < .8; k++; P.x[i] = Math.cos(a) * q * .92; P.z[i] = Math.sin(a) * q * .92; P.y[i] = .12 + (.5 + .035 * Math.sin(a * 3 + 1) * q + .03 * Math.sin(a * 7) * q) * Math.sqrt(Math.max(0, 1 - q * q * .98)) * (top ? 1 : R()) + (big ? .015 : (R() - .5) * .03); }
  P.t.forEach((v, i) => P.t[i] = (R() - .5) * 1.1); drawFood(true); core.visible = true; EG.G.position.set(PX, .605, .3); EG.G.scale.setScalar(1.05); EG.G.rotation.set(0, 1, 0); seeds.visible = true; st.notes = verdict(); st.dt = last; go('done'); snd.hit(660, .5, .12); setTimeout(() => snd.hit(990, .7, .1), 140);
}
const core = add(new T.SphereGeometry(.88, 40, 16, 0, 7, 0, PI / 2).scale(1, .52, 1), std('#b9561f', .7), PX, .1, .3); core.visible = false;
function reset() { P.on.fill(0); for (const s of slices) S.remove(s.m); slices.length = 0; Object.assign(st, { T: 24, L: 0, clock: 0, xr: XE, cuts: [], oil: 0, egg: 0, tw: 20, ty: 20, eb: 0, scal: 0, sb: 0, kim: 0, kf: 0, rice: 0, mixv: 0, soy: 0, soyLeft: 0, soyChar: 0, ses: 0, burn: 0, max: 0 }); kx = XE - .02; chopOn = false; core.visible = seeds.visible = EG.G.visible = false; EG.G.scale.setScalar(1); for (const k in items) items[k].g.visible = true; for (const k of ['rice', 'kimchi']) items[k].g.children.forEach(o => { if (o.isInstancedMesh || o.userData.f) o.visible = true; }); egg0.visible = true; scalBowl.count = 0; drawFood(); }
const scalBowl = still(scalG, scalM, 34, .24, .12, items.scal.g, .2); scalBowl.count = 0;

/* ---------- 손가락 ---------- */
const ray = new T.Raycaster(), pt = new T.Vector2(), plane = new T.Plane(V(0, 1, 0), -(PAN.y + .1)); let hold = null, kn = null, kx = XE - .02, chopOn = false, cutP = 0, holdT = 0;
const knobHit = new T.Mesh(new T.CylinderGeometry(.62, .62, .5, 16), new T.MeshBasicMaterial({ visible: false })); knobHit.position.set(0, .15, 0); knobHit.userData.k = 'knob'; knob.add(knobHit); hits.push(knobHit);
const at = e => { pt.set(e.clientX / W * 2 - 1 + 7e-4, 1 - e.clientY / H * 2 + 5e-4); // 정중앙은 삼각형 경계라 살짝 비켜 잰다
  ray.setFromCamera(pt, cam); };
const onPan = () => { const v = ray.ray.intersectPlane(plane, V()); return v && { x: v.x - PAN.x, z: v.z - PAN.z }; };
const wrong = { kimchi: '김치는 파 향을 낸 다음에 넣습니다', rice: '밥은 김치가 볶아진 다음입니다', soy: '간장은 밥이 고루 섞인 다음입니다', sesame: '참기름은 불을 끄고 맨 마지막입니다', egg: '달걀은 기름을 두르고 팬이 달궈진 다음입니다', scal: '파는 달걀을 꺼낸 다음, 그 기름에 볶습니다', oil: '기름은 충분합니다' };
function cut() { const t = (st.xr - kx) * 100; if (cutP > .02 || t < .8) return; cutP = 1; const w = st.xr - kx; const m = add(sliceG, [t > 1 ? pale : pale, capM, capM], kx + w / 2, BY + SR, BZ); m.scale.y = w; m.rotation.z = PI / 2; slices.push({ m, w, t: 0, x0: kx + w / 2, tx: kx + .22 + R() * .75, tz: BZ + (R() - .5) * .75, ry: R() * 7, lay: Math.floor(slices.length / 9) }); st.cuts.push(t); st.xr = kx; snd.hit(190, .07, .5, 'triangle'); snd.hit(1500, .025, .1, 'square');
  const v = V(kx, BY + .75, BZ).project(cam), e = $('mm'); e.textContent = t.toFixed(1) + 'mm'; e.style.color = Math.abs(t - 4) < 1.2 ? '#fff' : '#ffc9a8'; e.style.left = (v.x + 1) / 2 * W + 'px'; e.style.top = (1 - v.y) / 2 * H + 'px'; e.style.transition = 'none'; e.style.opacity = 1; requestAnimationFrame(() => { e.style.transition = 'opacity .7s .25s'; e.style.opacity = 0; });
  if (XE - st.xr > .72 && st.s == 'chop') setTimeout(() => { scalBowl.count = 34; go('fire'); setTimeout(() => slices.forEach(s => s.m.visible = false), 900); }, 1100); }
addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  snd.on(); at(e); if (st.s == 'home') { go('chop'); return; } if (st.s == 'chop') { if (!chopOn) { chopOn = true; kx = st.xr - .04; } cut(); return; } if (st.s == 'done') { if (last - st.dt > 2.5) { reset(); go('chop'); } return; }
  const h = ray.intersectObjects(hits, false)[0], k = h && h.object.userData.k; st.hit = k || '-';
  if (k == 'knob') { const v = V(0, .24, 0).applyMatrix4(knob.matrixWorld).project(cam); kn = { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, a: 0, l: st.L }; kn.a = Math.atan2(e.clientY - kn.y, e.clientX - kn.x); kn.m = 0; return; }
  if (st.s == 'eggcook' && !(k && items[k]) && (k == 'eggpan' || (q => q && Math.hypot(q.x, q.z) < .8)(onPan()))) { if (st.tw < 45) return warn('아직 흰자가 흐릅니다'); st.egg = 2; EG.G.position.set(PX, .13, .3); go('scal'); return; }
  if (st.s == 'plate' && (k == 'plate' || k == 'eggpan')) return plateUp();
  if (k && items[k]) { const w = want[st.s]; if (k != w) { if (!(k == 'soy' && st.s == 'soycook')) warn(wrong[k] || ''); return; }
    if (k == 'oil' || k == 'soy' || k == 'sesame') { if (k == 'soy' && st.mixv < .8) return warn('밥을 조금 더 섞은 다음에 부으세요'); hold = k; holdT = 0; return; }
    if (k == 'egg') { if (st.T < 130) return warn('팬이 아직 차갑습니다. 달걀이 눌어붙습니다'); crack = .001; return; }
    if (k == 'scal') { scalBowl.count = 0; st.scal = 1; spawn(NR, 40, 1, 0, 0, .6); go('scalcook'); return; }
    if (k == 'kimchi') { if (st.sb < .2) return warn('파 향이 아직 안 났습니다. 조금 더 볶으세요'); st.kim = 1; hide('kimchi'); spawn(NR + NS, NK, 2, 0, 0, .6); st.T -= 25; go('kimcook'); return; }
    if (k == 'rice') { if (st.kf < .7) return warn('김치가 아직 덜 볶아졌습니다'); st.rice = 1; hide('rice'); spawn(0, NR, 0, -.15, 0, .62); st.T -= 22; go('ricecook'); return; } }
  const p = onPan(); if (p && Math.hypot(p.x, p.z) < 1.5) { sp.on = true; sp.tx = p.x; sp.tz = p.z; }
});
const hide = k => items[k].g.children.forEach(o => { if (o.isInstancedMesh || o.userData.f) o.visible = false; });
addEventListener('pointermove', e => { if (!e.isPrimary) return; if (kn) { const a = Math.atan2(e.clientY - kn.y, e.clientX - kn.x); let d = a - kn.a; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; kn.a = a; const o = st.L; st.L = clamp(st.L + d / 4.712); if (st.L < .03 && d < 0) st.L = 0; if (o < .04 && st.L >= .04) { snd.hit(2400, .03, .25, 'square'); setTimeout(() => snd.hit(90, .3, .3), 60); } return; } if (sp.on) { at(e); const p = onPan(); if (p) { const q = Math.hypot(p.x, p.z), m = q > .92 ? .92 / q : 1; sp.tx = p.x * m; sp.tz = p.z * m; } } });
const up = () => { kn = null; sp.on = false; if (hold) { const k = hold; hold = null; if (k == 'oil' && st.oil >= 6) go('egg'); else if (k == 'oil') warn('조금 더 부으세요'); if (k == 'soy' && st.soy >= 4) go('soycook'); if (k == 'sesame' && st.ses >= 2) go('plate'); } }; addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); up(); }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());

/* ---------- 매 순간 ---------- */
let crack = 0, last = 0, tick = 0; const half = [0, 1].map(i => { const m = add(new T.SphereGeometry(.2, 28, 12, 0, 7, 0, PI / 2).scale(1, 1.25, 1), std('#d9a279', .62, 0, { side: 2 }), 0, 0, 0); m.visible = false; return m; }), blob = add(new T.SphereGeometry(.14, 20, 14), phy('#ffb52e', .1, { clearcoat: 1 })); blob.visible = false;
function frame(dt, now) {
  const [gp, gl] = goal(view), k = 1 - Math.exp(-dt * 3.2); cp.lerp(gp, k); cl.lerp(gl, k); cam.position.copy(cp); if (view == 'plate') { cam.position.x += Math.sin(now * .35) * .5; } if (view == 'home') { cam.position.x += Math.sin(now * .25) * .25; } cam.lookAt(cl);
  // 칼질
  if (st.s == 'chop' && chopOn && st.xr - kx < .13) kx -= dt * .088; cutP = Math.max(0, cutP - dt * 7.5); const dn = Math.sin(clamp(cutP) * PI); knife.position.set(kx, BY + .3 - dn * .3, BZ + .85 + dn * .1); knife.rotation.x = -.13 + dn * .13; knife.visible = true;
  stalk.scale.x = Math.max(.01, st.xr - X0); lh.position.set(kx - .02, BY + SR * 2, BZ); lh.visible = rh.visible = view == 'chop';
  for (const s of slices) if (s.t < 1) { s.t = Math.min(1, s.t + dt * 3.4); const t = s.t; s.m.position.set(mix(s.x0, s.tx, t), mix(BY + SR, BY + s.w / 2 + .004 + s.lay * .05, t * t) + Math.sin(t * PI) * .1, mix(BZ, s.tz, t)); s.m.rotation.set(0, s.ry * t, PI / 2 * (1 - t) + (t < 1 ? 0 : (R() - .5) * .16)); }
  // 불과 익음
  const sdt = st.s == 'home' || st.s == 'chop' || st.s == 'done' ? 0 : heat(dt); knob.rotation.y = -st.L * 4.712; fire.u.t.value = now; fire.u.L.value = st.L; fire.l.intensity = st.L * 5 * (.92 + .08 * Math.sin(now * 40)); fire.gl.material.opacity = (st.L > .02 ? .22 + st.L * .5 : 0) * (.95 + .05 * Math.sin(now * 37));
  if (st.s == 'fire' && st.L > .1 && !kn) go('oil'); if (st.s == 'soycook' && st.L < .03 && st.soyLeft < .15 && !kn) go('sesame');
  for (const b of ['oil', 'soy', 'sesame']) { const o = items[b], a = hold == b, g = o.b; const tx = b == 'soy' ? .72 : b == 'sesame' ? .3 : 0; const q = 1 - Math.exp(-dt * 9); o.p = mix(o.p || 0, a ? 1 : 0, q); g.position.set(mix(0, PAN.x + tx - o.x + (tx > 0 ? .5 : -.5), o.p), mix(0, 1.05, o.p), mix(0, PAN.z - ZS + .1, o.p)); g.rotation.z = (tx > 0 ? 1 : -1) * 2.0 * o.p; }
  stream.visible = false; if (hold) { holdT += dt; if (holdT > .42) { const f = dt * 11, x = hold == 'soy' ? .66 : hold == 'sesame' ? .3 : -.02; st[hold == 'sesame' ? 'ses' : hold] += f; if (hold == 'soy') st.soyLeft = 1; stream.visible = true; stream.material.color.set(hold == 'soy' ? '#2a0d05' : hold == 'oil' ? '#f0c445' : '#a35a18'); stream.position.set(PAN.x + x, PAN.y + .92, PAN.z + .12); stream.scale.set(1, .86, 1); } }
  const or = Math.sqrt(st.oil / 15) * .8; oil.scale.setScalar(Math.max(.01, Math.min(1.06, or * (1 + (st.T - 24) / 700)))); ripple.offset.set(Math.sin(now * .3) * .1, now * .02 * clamp((st.T - 90) / 60)); oilM.opacity = st.oil ? mix(.55, .2, st.rice) : 0; const sr = Math.sqrt(st.soy / 15) * .33; soy.scale.setScalar(Math.max(.01, sr)); soyM.opacity = st.soy ? st.soyLeft * .92 : 0; soyM.color.set(st.soyChar > .5 ? '#0d0402' : '#2a0d05');
  if (hold) say(hold == 'sesame' ? `참기름 ${st.ses.toFixed(0)}ml` : `${hold == 'oil' ? '식용유' : '간장'} ${st[hold].toFixed(0)}ml`);
  // 달걀 깨기
  if (crack) { crack += dt * 1.5; const t = crack, h = V(PAN.x, PAN.y + .95, PAN.z); egg0.visible = t < .45; if (t < .45) { egg0.position.lerpVectors(V(0, .26, 0), h.clone().sub(items.egg.g.position), sm(0, .4, t)); } half.forEach((m, i) => { m.visible = t >= .45 && t < 1.35; const o = sm(.45, .8, t), s = i ? 1 : -1; m.position.set(h.x + s * (.05 + o * .3), h.y + .05 * o + sm(1, 1.35, t) * 2, h.z); m.rotation.z = -s * (PI / 2 - .9 * o); }); blob.visible = t > .5 && t < .9; blob.position.set(h.x, h.y - sm(.5, .9, t) * .85, h.z);
    if (t > .45 && !st.ck) { st.ck = 1; snd.hit(1900, .04, .3, 'square'); } if (t > .88 && st.egg == 0) { st.egg = 1; EG.G.visible = true; EG.G.position.set(PAN.x, PAN.y + .05, PAN.z); st.tw = 20; st.ty = 20; go('eggcook'); } if (t > 1.4) { crack = 0; st.ck = 0; egg0.position.set(0, .26, 0); } }
  if (st.egg == 1) EG.G.scale.setScalar(Math.min(1, EG.G.scale.x < .3 ? .3 : EG.G.scale.x + dt * 2.2)); if (EG.G.visible && tick % 5 == 0 && st.s != 'done') { EG.draw(sm(50, 68, st.tw), st.eb); EG.y.material.color.set('#ff9d12').lerp(C.set('#ffd27a'), sm(62, 74, st.ty)); EG.y.material.roughness = mix(.1, .5, sm(60, 74, st.ty)); }
  // 주걱
  const stir = st.scal && !['plate', 'done'].includes(st.s); spoon.visible = !!stir; if (stir) { const q = 1 - Math.exp(-dt * 16), ox = sp.x, oz = sp.z; if (!sp.on) { sp.tx = mix(sp.tx, .62, dt * 2); sp.tz = mix(sp.tz, .45, dt * 2); } sp.x = mix(sp.x, sp.tx, q); sp.z = mix(sp.z, sp.tz, q); sp.vx = (sp.x - ox) / dt; sp.vz = (sp.z - oz) / dt; spoon.position.set(PAN.x + sp.x, PAN.y + .2, PAN.z + sp.z); spoon.rotation.set(0, PI + .42, 0); spoon.rotateX(.6); }
  if (st.scal && st.s != 'done') drawFood();
  // 거품·김
  const wet = st.egg == 1 ? 1 - sm(60, 85, st.tw) * .6 : st.kim ? .9 - .4 * clamp(st.kf) + st.soyLeft * .6 : st.scal ? .8 : st.oil && st.T > 150 ? .15 : 0, act = clamp((st.T - 95) / 90) * wet * (st.s == 'done' ? 0 : 1);
  bb.forEach((b, i) => { b.l += dt * (2 + (i % 5)); if (b.l > 1) { b.l = 0; const a = R() * 7, q = st.egg == 1 ? .5 + R() * .14 : Math.sqrt(R()) * Math.min(.95, oil.scale.x); if (st.soyLeft > .2 && i % 2) { b.x = soy.position.x + Math.cos(a) * R() * .3; b.z = soy.position.z + Math.sin(a) * R() * .3; } else { b.x = PAN.x + Math.cos(a) * q; b.z = PAN.z + Math.sin(a) * q; } b.s = R() < act ? .5 + R() : 0; } O.position.set(b.x, PAN.y + .055, b.z); O.rotation.set(0, 0, 0); O.scale.setScalar(Math.max(.0001, b.s * Math.sin(b.l * PI))); O.updateMatrix(); bub.setMatrixAt(i, O.matrix); }); bub.instanceMatrix.needsUpdate = true;
  st.smoke = mix(st.smoke, clamp((st.T - 225) / 40), dt); const pl = st.s == 'done'; steam.forEach((s, i) => { const u = s.userData; u.l += dt * u.v * .55; if (u.l > 1) { u.l = 0; u.a = R() * 7; u.r = Math.sqrt(R()) * .8; } const l = u.l; s.position.set((pl ? PX : PAN.x) + Math.cos(u.a) * (u.r || .4) * (pl ? .6 : 1) + Math.sin(now + i) * .12 * l, (pl ? .6 : PAN.y + .15) + l * 2.1, (pl ? .3 : PAN.z) + Math.sin(u.a) * (u.r || .4) * .7); s.scale.setScalar(.5 + l * 1.5); s.material.opacity = Math.sin(l * PI) * clamp((pl ? .35 : act * .42) + st.smoke * .8) * .42; s.material.color.setScalar(st.smoke > .3 ? .72 : 1); });
  if (siz) { siz.gain.setTargetAtTime(act * .16 + (sp.on && st.rice ? .02 : 0), AC.currentTime, .08); sizF.frequency.setTargetAtTime(3000 + st.T * 9, AC.currentTime, .2); }
  // 다음에 만질 물건은 살짝 들썩인다
  for (const n in items) { const o = items[n], w = want[st.s] == n && !hold && !crack && view == 'stove' && !(n == 'egg' && st.T < 130) && !(n == 'kimchi' && st.sb < .35) && !(n == 'rice' && st.kf < 1) && !(n == 'soy' && st.mixv < .8); o.g.position.y = YS + (w ? Math.abs(Math.sin(now * 3.4)) * .1 : 0); }
  if (tick++ % 6 == 0) lcd(); warnT -= dt; if (st.T > 232 && warnT < 0 && !['home', 'chop', 'done', 'plate'].includes(st.s)) warn('팬이 너무 뜨겁습니다. 불을 줄이세요');
  if (!hold) { const h = HINT[st.s]; say(warnT > 0 ? warnS : typeof h == 'function' ? h() : h); if (st.s == 'plate' && !st.pv) { st.pv = 1; setTimeout(() => { view = 'plate'; st.pv = 0; }, 700); } }
  if (st.s == 'chop' && !slices.length) kx = Math.min(kx, st.xr - .02);
}
st.step = (dt, n = 1) => { for (let i = 0; i < n; i++) frame(dt, last += dt); ren.render(S, cam); }; st.sp = sp; st.go = go; st.pan = PAN; st.cam = cam; st.items = items; st.knob = knob; st.EG = EG; st.info = ren.info; st.hands = { lh, rh, knife, hand, T, S, ren };
// 느린 기기에서는 화질을 한 단계씩 낮춰 움직임을 지킨다
let t0 = 0, fa = 16, fn = 0; const loop = t => { const ms = t - t0, dt = Math.min(.05, ms / 1000 || .016); t0 = t; if (ms < 200) fa += (ms - fa) * .06; if (++fn > 60 && fa > 25 && pr > .8) { pr = Math.max(.8, pr * .78); ren.setPixelRatio(pr); if (pr < 1.1) sun.shadow.radius = 2; fn = 0; fa = 16; } st.pr = pr; st.fa = fa; if (!st.hand) { last += dt; frame(dt, last); ren.render(S, cam); } requestAnimationFrame(loop); };
Promise.race([Promise.all([...wait, document.fonts ? document.fonts.load('700 40px "Gowun Batang"').catch(() => 0) : 0]), new Promise(r => setTimeout(r, 9000))]).then(() => { drawFood(); { const [a, b] = goal('home'); cp.copy(a); cl.copy(b); } $('load').style.opacity = 0; st.ready = 1; requestAnimationFrame(loop); });
