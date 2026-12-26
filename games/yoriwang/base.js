// 부엌: 화면 준비, 조리대, 창, 선반, 가스레인지. 길이 1 = 10cm.
import * as T from './three.module.min.js';
import { MODELS } from './models.js';
import { ENV } from './env.js';

export const $ = i => document.getElementById(i), V = (x, y, z) => new T.Vector3(x, y, z), R = Math.random, PI = Math.PI;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const dec = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };

/* ---------- 화면 준비 ---------- */
export { T };
export const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(ren.domElement);
export const S = new T.Scene(); export const cam = new T.PerspectiveCamera(40, 1, .1, 60);
{ // 스캔한 밝은 방의 빛
  const b = dec(ENV.d, Uint8Array), f = new Float32Array(ENV.w * ENV.h * 4), hf = new Uint16Array(f.length);
  for (let i = 0; i < ENV.w * ENV.h; i++) { const e = 2 ** (b[i * 4 + 3] - 136); for (let k = 0; k < 3; k++) f[i * 4 + k] = b[i * 4 + k] * e; f[i * 4 + 3] = 1; }
  for (let i = 0; i < f.length; i++) hf[i] = T.DataUtils.toHalfFloat(Math.min(65000, i % 4 < 3 ? f[i] * .62 : 1));
  const t = new T.DataTexture(hf, ENV.w, ENV.h, T.RGBAFormat, T.HalfFloatType); /* 폰은 32비트 실수 그림을 부드럽게 못 읽는 것이 많아 16비트로 */ t.mapping = T.EquirectangularReflectionMapping; t.flipY = true; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  const light = () => { t.needsUpdate = true; S.environment = new T.PMREMGenerator(ren).fromEquirectangular(t).texture; }; light();
  ren.domElement.addEventListener('webglcontextrestored', () => setTimeout(light, 60)); // 폰이 화면을 되살리면 방의 빛도 다시 만든다(안 그러면 부엌이 캄캄해진다)
}
S.background = new T.Color('#d9cbb8');
export const sun = new T.DirectionalLight('#ffedd0', 4.2); sun.position.set(-6, 9, 3.2); sun.target.position.set(-.4, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 24 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .012; sun.shadow.radius = 5; S.add(sun, sun.target);

export const TL = new T.TextureLoader(), wait = [];
export const tex = (f, o = {}) => { let ok; wait.push(new Promise(r => ok = r)); const t = TL.load('./t/' + f + '.jpg', ok, undefined, ok); if (o.srgb) t.colorSpace = T.SRGBColorSpace; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.rep); } if (o.noflip) t.flipY = false; t.anisotropy = 8; return t; };
export const pbr = (n, rep, o = {}) => new T.MeshStandardMaterial({ map: tex(n + '_diff', { srgb: 1, rep }), normalMap: tex(n + '_nor', { rep }), roughnessMap: tex(n + '_rough', { rep }), ...o });
export const std = (c, r = .5, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const phy = (c, r, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
export const cv = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const add = (g, m, x = 0, y = 0, z = 0, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
export const lathe = (pts, n = 72) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export function rbox(w, h, d, r = .04) { const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, PI * 1.5); s.absarc(a, -b, r, PI * 1.5, PI * 2); const e = Math.min(r * .5, h * .3), g = new T.ExtrudeGeometry(s, { depth: h - 2 * e, bevelSize: e, bevelThickness: e, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-PI / 2); g.translate(0, e - h / 2, 0); return g; }
export function model(n, o = {}) {
  const G = new T.Group(), t = k => tex(n + '_' + k, { noflip: 1, srgb: k == 'diff' }), a = t('arm');
  const m = new T.MeshStandardMaterial({ map: t('diff'), normalMap: t('nor_gl'), roughnessMap: a, metalnessMap: a, aoMap: a, ...o });
  for (const p of MODELS[n]) { const g = new T.BufferGeometry(); for (const [k, q, s] of [['position', 'p', 3], ['normal', 'n', 3], ['uv', 'u', 2]]) g.setAttribute(k, new T.BufferAttribute(dec(p[q], Float32Array), s)); g.setIndex(new T.BufferAttribute(dec(p.i, Uint32Array), 1)); const x = m.clone(); if (p.a != 'OPAQUE') x.alphaTest = .5, x.side = 2; add(g, x, 0, 0, 0, G); }
  return G;
}

/* ---------- 부엌 ---------- */
export const counter = pbr('kitchen_wood', [4, 1.3], { envMapIntensity: .8 }); add(rbox(19, .5, 5.6, .08), counter, 0, -.25, 0); counter.map.repeat.set(.22, .22); counter.normalMap.repeat.set(.22, .22); counter.roughnessMap.repeat.set(.22, .22);
add(new T.BoxGeometry(18.6, 5, 5), std('#3d5647', .55), 0, -3, -.15); for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; add(rbox(2.84, 4.2, .1, .04), std('#48664f', .5), x, -2.75, 2.38); add(rbox(2.2, 3.5, .06, .03), std('#425e49', .5), x, -2.75, 2.42); add(new T.CapsuleGeometry(.045, .7, 6, 12), std('#d6b36a', .3, 1), x + (i % 2 ? -1.22 : 1.22), -1.5, 2.56); }
add(new T.PlaneGeometry(26, 16).rotateX(-PI / 2), pbr('fine_grained_wood', [9, 5], { color: new T.Color('#8a7a6a') }), 0, -5.4, 8);
export const wall = pbr('long_white_tiles', [3.6, 1.8], { envMapIntensity: .9 }); add(new T.PlaneGeometry(22, 9), wall, 0, 4.2, -2.75);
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
export const sign = (() => { // 간판: 글자를 새긴 나무판
  const t = cv(1024, 384, (c, w, h) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${90 + R() * 60},${50 + R() * 40},20,${.05 + R() * .1})`; c.lineWidth = 1 + R() * 3; const y = R() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + R() * 26 - 13, w * .6, y + R() * 26 - 13, w, y + R() * 16 - 8); c.stroke(); } c.font = '700 250px "Gowun Batang",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; c.fillText('요리왕', w / 2 + 4, h / 2 + 14); c.fillStyle = '#3a1608'; c.fillText('요리왕', w / 2, h / 2 + 8); });
  const g = new T.Group(); g.position.set(.2, 4.15, -2.55); S.add(g); const e = std('#a97844', .6); add(new T.BoxGeometry(3.5, 1.3, .16), [e, e, e, e, std('#fff', .55, 0, { map: t }), e], 0, 0, 0, g); return g;
})();

/* ---------- 가스레인지와 팬 ---------- */
export const steel = std('#b9c6d4', .3, 1, { envMapIntensity: 1.6, roughnessMap: cv(256, 256, (c) => { c.fillStyle = '#ccc'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const v = 150 + R() * 105 | 0; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(0, R() * 256, 256, 1); } }) }), black = std('#17181a', .62, .35), PAN = V(0, .64, .05), RB = 1.1;
add(rbox(4.5, .34, 3.7, .16), steel, 0, .17, .2); add(new T.CylinderGeometry(1.02, 1.08, .04, 64), std('#2a2b2d', .4, .8), 0, .35, .05);
add(new T.CylinderGeometry(.72, .78, .1, 48), std('#8d8f92', .4, .9), 0, .42, .05); add(new T.CylinderGeometry(.56, .6, .05, 48), black, 0, .49, .05);
add(new T.TorusGeometry(1.24, .05, 10, 64).rotateX(PI / 2), black, 0, .42, .05); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, g = add(new T.BoxGeometry(.86, .1, .09), black, Math.cos(a) * .86, .56, .05 + Math.sin(a) * .86); g.rotation.y = -a; const l = add(new T.BoxGeometry(.09, .2, .09), black, Math.cos(a) * 1.24, .47, .05 + Math.sin(a) * 1.24); l.rotation.y = -a; }
export const knob = new T.Group(); knob.position.set(1.25, .34, 1.4); S.add(knob);
{ add(new T.CylinderGeometry(.27, .31, .24, 40), std('#26272a', .45, .2), 0, .13, 0, knob); add(new T.BoxGeometry(.05, .03, .26), std('#ff5a36', .5), 0, .26, -.13, knob); }
{ const t = cv(256, 256, (c) => { c.translate(128, 128); c.fillStyle = '#f2f2ee'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [['끔', 0], ['약', 1 / 3], ['중', 2 / 3], ['강', 1]].forEach(([s, l]) => { const a = -PI / 2 + l * 4.712; c.fillText(s, Math.cos(a) * 106, Math.sin(a) * 106); }); });
  const m = add(new T.PlaneGeometry(1.2, 1.2).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .5 }), 1.25, .347, 1.4); m.castShadow = false; }
export const lcdC = document.createElement('canvas'); lcdC.width = 512; lcdC.height = 128; const lcdT = new T.CanvasTexture(lcdC); lcdT.colorSpace = T.SRGBColorSpace;
{ const m = add(new T.PlaneGeometry(1.7, .425).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: lcdT, toneMapped: false }), -.75, .348, 1.6); m.castShadow = false; m.renderOrder = 2; }
export function lcd(T0, clock, hot) { const c = lcdC.getContext('2d'), s = Math.floor(clock); c.fillStyle = '#0c1210'; c.fillRect(0, 0, 512, 128); c.fillStyle = hot ? '#ff6a4a' : '#8dffc0'; c.font = '700 74px "Consolas",monospace'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(Math.round(T0) + '°', 24, 68); c.textAlign = 'right'; c.fillStyle = '#8dffc0'; c.fillText((s > 3599 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'), 490, 68); lcdT.needsUpdate = true; }
export const pan = new T.Group(); pan.position.copy(PAN); S.add(pan);
{
  const inM = std('#202124', .42, .25), sp = cv(256, 256, (c) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(200,200,205,${R() * .16})`; c.fillRect(R() * 256, R() * 256, 1.4, 1.4); } }); sp.wrapS = sp.wrapT = T.RepeatWrapping; sp.repeat.set(5, 2); inM.map = sp; inM.side = 2;
  add(lathe([[0, 0], [1.08, 0], [1.16, .03], [1.36, .4], [1.4, .42], [1.4, .44], [1.35, .44], [1.13, .07], [1.07, .045], [0, .04]], 96), inM, 0, 0, 0, pan); add(new T.TorusGeometry(1.375, .025, 10, 96).rotateX(PI / 2), steel, 0, .435, 0, pan);
  const h = new T.Group(); h.position.set(1.34, .3, 0); h.rotation.z = .16; pan.add(h); add(rbox(.5, .07, .24, .03), steel, .18, 0, 0, h); add(new T.CapsuleGeometry(.125, 1.5, 8, 20).rotateZ(PI / 2).scale(1, .75, 1.1), std('#151517', .55), 1.18, .01, 0, h); pan.rotation.y = -.18;
}
export const fire = (() => { // 푸른 불꽃
  const n = 52, g = new T.ConeGeometry(.055, .3, 8, 6, true).translate(0, .15, 0), u = { t: { value: 0 }, L: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: 2, vertexShader: 'uniform float t,L;varying float h;void main(){h=position.y/.3;vec4 p=instanceMatrix*vec4(position*vec3(1.,.35+L*1.1,1.),1.);float a=float(gl_InstanceID);p.y=min(p.y,.185+.004*sin(t*31.+a*5.));p.xz*=1.+h*(.12+L*.72)*(1.+.12*sin(t*23.+a*2.4));gl_Position=projectionMatrix*modelViewMatrix*p;}', fragmentShader: 'uniform float L;varying float h;void main(){vec3 c=mix(vec3(.02,.1,.95),vec3(.25,.6,1.),h);gl_FragColor=vec4(c*1.35,(1.-h*h)*step(.01,L)*.92);}' });
  const f = new T.InstancedMesh(g, m, n), M = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; f.setMatrixAt(i, M.makeTranslation(Math.cos(a) * .74, 0, Math.sin(a) * .74)); } f.position.set(0, .44, .05); f.frustumCulled = false; S.add(f);
  const l = new T.PointLight('#5a8dff', 0, 4); l.position.set(0, .6, .05); S.add(l); const gl = add(new T.PlaneGeometry(4.2, 4.2).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: cv(256, 256, (c) => { const q = c.createRadialGradient(128, 128, 40, 128, 128, 126); q.addColorStop(0, 'rgba(60,120,255,1)'); q.addColorStop(.5, 'rgba(50,110,255,.55)'); q.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0, depthWrite: false }), 0, .344, .05); gl.castShadow = gl.receiveShadow = false; return { u, l, gl };
})();
