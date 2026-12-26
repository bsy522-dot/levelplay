// 무대와 그랜드 피아노: 검은 칠 몸통, 열린 뚜껑, 금빛 쇠틀, 가문비나무 향판, 줄 230여 가닥, 해머·댐퍼, 88건반, 의자, 붉은 막, 조명
import { T, S, V, PI, C, clamp, mix, damp, ren, kcam, cam, std, phys, cv, add, rng, keyX, isB, wIdx, LO, HI, KL, KB, KBH, nm } from './base.js';
const R = rng(5);
export const M = {
  lac: phys({ color: '#0b0b0e', roughness: .17, metalness: 0, clearcoat: 1, clearcoatRoughness: .05 }), gold: std('#caa45a', .3, 1), dark: std('#151517', .6),
  ivory: phys({ color: '#f5f1e8', roughness: .34, clearcoat: .35, clearcoatRoughness: .2 }), ebony: phys({ color: '#111114', roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }),
  felt: std('#8a1428', .95), felt2: std('#efe9dc', .95), steel: new T.LineBasicMaterial({ color: '#d9d6cf' }), copper: new T.LineBasicMaterial({ color: '#c98a52' }), chrome: std('#dcdcdc', .25, 1)
};
const wood = (base, dk, n, w = 1024, h = 1024, planks = 1) => cv(w, h, (c) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rng(n); const ph = planks ? 128 : h; for (let y = 0; y < h; y += ph) { const sh = (r() - .5) * 26; c.fillStyle = `rgba(${sh > 0 ? '255,230,200' : '40,20,8'},${Math.abs(sh) / 160})`; c.fillRect(0, y, w, ph); for (let i = 0; i < 70; i++) { const yy = y + r() * ph; c.strokeStyle = `rgba(${dk},${.05 + r() * .12})`; c.lineWidth = .6 + r() * 1.8; c.beginPath(); c.moveTo(0, yy); for (let x = 0; x <= w; x += 32) c.lineTo(x, yy + Math.sin(x * .004 + i) * 3 + (r() - .5) * 1.4); c.stroke(); } if (planks) { c.fillStyle = 'rgba(20,10,4,.55)'; c.fillRect(0, y, w, 2); let x = r() * 300; while (x < w) { c.fillRect(x, y, 2, ph); x += 260 + r() * 300; } } } }, { rep: 1 });
/* ---------- 바닥·막·빛 ---------- */
const floorT = wood('#6b3f22', '30,14,4', 3); floorT.repeat.set(10, 10);
const floor = add(new T.PlaneGeometry(2200, 2200).rotateX(-PI / 2), std('#cfc6ba', .6, 0, { map: floorT, envMapIntensity: .08 }), 0, -31, 0); floor.castShadow = false;
const curtG = new T.PlaneGeometry(1500, 700, 300, 1); { const p = curtG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * .09) * 7 + Math.sin(x * .031 + 1) * 5); } curtG.computeVertexNormals(); }
add(curtG, phys({ color: '#3d0812', roughness: .8, sheen: 1, sheenColor: C('#ff7a8c'), sheenRoughness: .45 }), 0, 300, -330, S, 0);
S.add(new T.HemisphereLight('#3a4062', '#1a0e08', .9));
export const spot = new T.SpotLight('#ffe6c2', 6.5, 0, .30, .55, 0); spot.position.set(30, 330, 150); spot.target.position.set(-2, -12, -30); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.camera.near = 150; spot.shadow.camera.far = 600; spot.shadow.bias = -.0004; spot.shadow.normalBias = .02; S.add(spot, spot.target);
const wash = new T.SpotLight('#ff9a7a', 3.2, 0, .55, .9, 0); wash.position.set(-40, 260, 120); wash.target.position.set(0, 120, -330); S.add(wash, wash.target);
export const inL = new T.SpotLight('#fff0d8', 0, 0, .75, .6, 0); inL.position.set(6, 60, 10); inL.target.position.set(-2, -3, -40); S.add(inL, inL.target); // 피아노 속 볼 때만 켜는 빛
const rim = new T.DirectionalLight('#9bb8ff', 1.1); rim.position.set(-120, 90, -200); S.add(rim); const fill = new T.DirectionalLight('#ffd6a8', .5); fill.position.set(60, 40, 160); S.add(fill);
/* 빛기둥과 그 속 먼지 */
{ const g = new T.CylinderGeometry(14, 92, 360, 40, 1, true); const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: 2, uniforms: { t: { value: 0 } }, vertexShader: 'varying float h; varying vec3 n; varying vec3 vp; void main(){ h=uv.y; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vp=p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float h; varying vec3 n; varying vec3 vp; void main(){ float f=pow(abs(dot(n,normalize(-vp))),2.); gl_FragColor=vec4(vec3(1.,.86,.66)*f*.028*smoothstep(0.,.5,h)*smoothstep(1.,.6,h),1.); }' }); const b = new T.Mesh(g, m); b.position.set(14, 150, 60); b.lookAt(spot.position); b.rotateX(PI / 2); b.position.lerpVectors(spot.position, spot.target.position, .5); S.add(b); }
const dN = 260, dP = new Float32Array(dN * 3); for (let i = 0; i < dN; i++) { const t = R(), a = R() * 6.28, r = R() * (14 + t * 70); dP.set([mix(30, -2, t) + Math.cos(a) * r, mix(330, -12, t), mix(150, -30, t) + Math.sin(a) * r], i * 3); }
const dG = new T.BufferGeometry(); dG.setAttribute('position', new T.BufferAttribute(dP, 3)); const dust = new T.Points(dG, new T.PointsMaterial({ color: '#ffe8c8', size: 1.1, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); S.add(dust);
/* ---------- 피아노 몸통 ---------- */
const sh = new T.Shape(); sh.moveTo(-31.5, 1); sh.lineTo(-31.5, 83); sh.bezierCurveTo(-31.5, 90, -24, 92.5, -16, 89); sh.bezierCurveTo(-6, 84, 0, 62, 10, 46); sh.bezierCurveTo(18, 34, 26, 26, 31.5, 22); sh.lineTo(31.5, 1); sh.lineTo(-31.5, 1);
const OUT = sh.getSpacedPoints(260); OUT.pop();
const inset = (pts, d) => pts.map((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1; return new T.Vector2(p.x - ty / l * d, p.y + tx / l * d); }); // 안쪽으로 d 만큼
const IN1 = inset(OUT, -1.3), IN2 = inset(OUT, -3); // 바깥선이 시계 방향이라 음수가 안쪽
const flat = (pts, y, d, holes = []) => { const s = new T.Shape(pts); holes.forEach(h => s.holes.push(new T.Path(h))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }); g.rotateX(-PI / 2); g.translate(0, y, 0); return g; };
export const P = new T.Group(); S.add(P);
const rimG = flat(OUT, -8, 12, [IN1.slice().reverse()]); add(rimG, M.lac, 0, 0, 0, P);
add(flat(OUT, -8.6, .8), M.lac, 0, 0, 0, P);
const sbT = wood('#e8cf9a', '150,110,50', 8, 512, 512, 0); sbT.repeat.set(.03, .03); sbT.rotation = .5; add(flat(IN1, -4.2, .3), std('#fff', .55, 0, { map: sbT }), 0, 0, 0, P);
/* 쇠틀: 큰 구멍 여럿 뚫린 금빛 판 */
const hole = (cx, cz, rx, rz, a = 0) => { const p = []; for (let i = 0; i < 28; i++) { const t = -i / 28 * PI * 2; p.push(new T.Vector2(cx + Math.cos(t) * rx * Math.cos(a) - Math.sin(t) * rz * Math.sin(a), cz + Math.cos(t) * rx * Math.sin(a) + Math.sin(t) * rz * Math.cos(a))); } return p; };
add(flat(IN2, -3.4, .7, [hole(-15, 32, 9, 16, .2), hole(7, 27, 7, 8, -.5), hole(-20, 66, 6, 14, .1), hole(20, 14.5, 6.5, 3.2, 0), hole(-6, 52, 4, 9, .4), [[-27.6, 6.3], [-27.6, 9.7], [27.6, 9.7], [27.6, 6.3]].map(([a, b]) => new T.Vector2(a, b))]), std('#b8892f', .34, .9), 0, 0, 0, P);
/* 줄: 높은 음은 곧게 뒤로, 낮은 음은 위층에서 비스듬히(교차 현) */
const zb = x => { let best = 90; for (const p of IN2) if (Math.abs(p.x - x) < .8 && p.y > 12) best = Math.min(best, p.y); return best - 2.5; };
export const STR = {}; { const sp = [], cp = []; for (let m = LO; m <= HI; m++) { const n = m < 31 ? 1 : m < 48 ? 2 : 3, x0 = keyX(m) * 1.04; STR[m] = []; for (let j = 0; j < n; j++) { const dx = (j - (n - 1) / 2) * .17; let a, b; if (m < 41) { a = [x0 * .92 - 2.5 + dx, -1.3, -5.5]; b = [x0 * .55 - 6 + dx * 2, -1.9, -86 + (m - 21) * .5]; } else { const L = Math.min(2.4 * 2 ** ((108 - m) * .072), zb(x0) - 5.5); a = [x0 + dx, -2.2, -5.2]; b = [x0 + dx * 1.1, -2.6, -5.2 - L]; } (m < 41 ? cp : sp).push(...a, ...b); STR[m].push([a, b]); } } for (const [p, mat] of [[sp, M.steel], [cp, M.copper]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); P.add(new T.LineSegments(g, mat)); } }
/* 조율 핀·해머·댐퍼(인스턴스) */
const hamG = new T.BoxGeometry(.62, .78, 1).translate(0, .39, 0), shG = new T.BoxGeometry(.18, .18, 5).translate(0, 0, 2.5), damG = new T.BoxGeometry(.66, .55, .9);
export const ham = new T.InstancedMesh(hamG, M.felt2, 88), shank = new T.InstancedMesh(shG, std('#b98b5e', .6), 88), dam = new T.InstancedMesh(damG, std('#1d1d22', .55), 88), pins = new T.InstancedMesh(new T.CylinderGeometry(.13, .13, 1.1, 8), M.chrome, 240);
const mx = new T.Matrix4(), q0 = new T.Quaternion(), v1 = V(), s1 = V(1, 1, 1); let pi = 0;
for (let m = LO; m <= HI; m++) { for (const [a] of STR[m]) { mx.makeTranslation(a[0], a[1] + .5, a[2] + 1.6); pins.setMatrixAt(pi++, mx); } }
pins.count = pi; [ham, shank, dam, pins].forEach(o => { o.castShadow = o.receiveShadow = true; P.add(o); });
/* ---------- 건반 ---------- */
const shade = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const v = f(p.getY(i), p.getZ(i)); c.push(v, v, v); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; }; // 꼭짓점 색으로 은은한 그늘
const wG = shade(new T.BoxGeometry(.93, .9, KL, 1, 1, 4).translate(0, -.45, KL / 2 + 5), (y, z) => y < -.01 ? .78 : .86 + .14 * Math.min(1, (z - 5) / 2.2)), bG = (() => { const g = new T.BoxGeometry(.56, .9 + KBH, KB, 2, 2, 2).translate(0, (KBH - .9) / 2, KB / 2 + 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > KBH - .01) { p.setX(i, p.getX(i) * .78); if (p.getZ(i) > KB + 4.9) p.setZ(i, p.getZ(i) - .3); } } g.computeVertexNormals(); return shade(g, (y, z) => y > KBH - .01 ? .9 + .6 * Math.max(0, (z - 7.4) / 1.4) : .7); })();
export const KEY = {}; export const keysG = new T.Group(); P.add(keysG);
for (let m = LO; m <= HI; m++) { const b = isB(m), g = new T.Group(), mat = (b ? M.ebony : M.ivory).clone(); mat.vertexColors = true; const mesh = new T.Mesh(b ? bG : wG, mat); g.position.set(keyX(m), 0, -5); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); keysG.add(g); KEY[m] = { g, mesh, mat, b, a: 0, down: 0, tint: null, hand: '', glow: 0, base: mat.color.clone(), hy: 0, dy: 0 }; }
/* 흰 건반 앞쪽에 계이름(켜고 끔). 글꼴이 다 온 뒤에 그린다 */
let nmOn = 0; const nmT = {}, nmG = new T.PlaneGeometry(.66, .66).rotateX(-PI / 2), nmM = [];
export const setNames = v => { nmOn = v; if (v && !nmM.length) for (let m = LO; m <= HI; m++) { if (isB(m)) continue; const c = m % 12, t = nmT[c + (m == 60 ? 'm' : '')] ||= cv(64, 64, (x) => { x.fillStyle = m == 60 ? '#c0392b' : '#6a5847'; x.font = '900 42px BB,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nm(m), 32, 35); }); const p = new T.Mesh(nmG, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); p.position.set(0, .006, 5 + KL - .7); p.renderOrder = 2; KEY[m].g.add(p); nmM.push(p); } for (const p of nmM) p.visible = !!v; };
/* 건반 둘레: 바닥판, 앞 막대, 양쪽 볼, 뒤 이름판(빨간 펠트 줄), 보면대와 악보 */
add(new T.BoxGeometry(52.6, .6, 8.6), M.dark, 0, -1.45, 3.1, P); add(new T.BoxGeometry(53, 1.25, .9), M.lac, 0, -1.25, 7.0, P);
for (const s of [-1, 1]) { const g = new T.BoxGeometry(5.2, 9.6, 8.6); add(g, M.lac, s * 28.85, -3.4, 3.1, P); }
add(new T.BoxGeometry(52.6, 3.1, .55), M.lac, 0, 1.25, -.95, P); add(new T.BoxGeometry(52.4, .3, .35), M.felt, 0, .02, -.45, P); add(new T.BoxGeometry(52.6, .12, .6), M.gold, 0, 2.84, -.9, P);
const sheetT = cv(1024, 720, (c, w, h) => { c.fillStyle = '#fbf8ef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2622'; c.fillStyle = '#2a2622'; for (let s = 0; s < 5; s++) { const y0 = 90 + s * 125; c.lineWidth = 2; for (let l = 0; l < 5; l++) { c.beginPath(); c.moveTo(60, y0 + l * 12); c.lineTo(w - 60, y0 + l * 12); c.stroke(); } for (let i = 0; i < 14; i++) { const x = 120 + i * 62 + (R() - .5) * 8, y = y0 + Math.floor(R() * 9) * 6; c.beginPath(); c.ellipse(x, y, 7, 5, -.4, 0, 7); c.fill(); c.fillRect(x + 6, y - 34, 2, 34); } c.fillRect(w - 62, y0, 3, 48); } });
export const desk = new T.Group(); desk.position.set(0, 3.2, -13); desk.rotation.x = -.26; P.add(desk); add(new T.BoxGeometry(34, 11, .5), M.lac, 0, 5.5, 0, desk); add(new T.BoxGeometry(34, .5, 1.6), M.lac, 0, .2, .8, desk); add(new T.PlaneGeometry(15, 10.5), std('#fff', .9, 0, { map: sheetT }), -7.6, 5.6, .3, desk, 0); add(new T.PlaneGeometry(15, 10.5), std('#fff', .9, 0, { map: sheetT }), 7.6, 5.6, .3, desk, 0);
/* 뚜껑(왼쪽 경첩으로 열림)과 받침대 */
export const lid = new T.Group(); lid.position.set(-31.5, 4.1, 0); lid.rotation.z = .6; P.add(lid); { const g = flat(OUT, 0, .55); g.translate(31.5, 0, 0); add(g, M.lac, 0, 0, 0, lid); }
const stick = add(new T.CylinderGeometry(.35, .35, 1, 10), M.lac, 0, 0, 0, P); { const a = V(11, 4, -42), b = V(-31.5 + Math.cos(.6) * 44, 4.1 + Math.sin(.6) * 44, -42); stick.position.lerpVectors(a, b, .5); stick.scale.y = a.distanceTo(b); stick.lookAt(b); stick.rotateX(PI / 2); }
/* 다리·페달·의자 */
const leg = (x, z) => { add(new T.CylinderGeometry(2.3, 1.7, 21, 24), M.lac, x, -19, z, P); add(new T.CylinderGeometry(1.9, 1.9, 1.6, 20), M.gold, x, -30, z, P); add(new T.CylinderGeometry(2.6, 2.6, 1.2, 24), M.lac, x, -8.8, z, P); };
leg(-27, -5); leg(27, -5); leg(-17, -78);
add(new T.BoxGeometry(1.2, 20, 1.2), M.lac, -3.5, -18.5, -8, P); add(new T.BoxGeometry(1.2, 20, 1.2), M.lac, 3.5, -18.5, -8, P); add(new T.BoxGeometry(11, 3.2, 4.6), M.lac, 0, -29, -8, P);
export const pedals = [-2.6, 0, 2.6].map(x => { const g = new T.Group(); g.position.set(x, -29.4, -5.8); add(new T.BoxGeometry(1.1, .45, 5), M.gold, 0, 0, 2.4, g); P.add(g); return g; });
const bench = new T.Group(); bench.position.set(0, -31, 30); S.add(bench); add(new T.BoxGeometry(30, 3.4, 14), M.lac, 0, 19.5, 0, bench); add(new T.BoxGeometry(29.4, 1.6, 13.4), std('#2a1712', .7), 0, 21.9, 0, bench); for (const x of [-13.5, 13.5]) for (const z of [-5.5, 5.5]) add(new T.BoxGeometry(1.6, 18, 1.6), M.lac, x, 9, z, bench);
/* ---------- 음표 불빛(건반을 치면 피아노 위로 떠오름) ---------- */
const noteTex = cv(128, 128, (c) => { c.fillStyle = '#fff'; c.shadowColor = '#ffd59a'; c.shadowBlur = 16; c.beginPath(); c.ellipse(46, 92, 20, 15, -.45, 0, 7); c.fill(); c.fillRect(60, 22, 8, 72); c.beginPath(); c.moveTo(64, 22); c.bezierCurveTo(88, 34, 104, 46, 92, 74); c.bezierCurveTo(96, 54, 84, 46, 64, 44); c.fill(); });
const notes = []; for (let i = 0; i < 36; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); s.scale.set(5, 5, 1); s.visible = false; S.add(s); notes.push({ s, t: 9 }); } let ni = 0;
export const sparkle = (m, col) => { const n = notes[ni = (ni + 1) % notes.length]; n.t = 0; n.x = keyX(m); n.c = C(col); n.s.material.color.copy(n.c); n.s.visible = true; n.vx = (R() - .5) * 4; n.s.position.set(n.x, 6, -14); };
/* ---------- 건반 움직임 ---------- */
const HAND = { R: C('#ff8a5c'), L: C('#4fc0ff'), A: C('#ffd27a'), G: C('#ffd27a'), X: C('#ff4d5e') };
export const press = (m, hand = 'R', v = .7) => { const k = KEY[m]; if (!k) return; k.down = 1; k.hand = hand; k.hy = 1; k.glow = 1; };
export const release = m => { const k = KEY[m]; if (k) k.down = 0; };
export const guide = new Set(); // 눌러야 할 건반(반짝임)
export const releaseAll = () => { for (const m in KEY) KEY[m].down = 0; guide.clear(); };
let ped = 0; export const setPedal = d => { ped = d; };
const c1 = new T.Color();
export function tick(dt, t) {
  for (let m = LO; m <= HI; m++) {
    const k = KEY[m], tgt = k.down ? .035 : 0; k.a = k.down ? damp(k.a, tgt, 60, dt) : damp(k.a, tgt, 22, dt); k.g.rotation.x = k.a;
    const gd = guide.has(m), on = k.down ? 1 : 0; k.glow = damp(k.glow, on, k.down ? 30 : 8, dt);
    c1.copy(k.base); if (k.glow > .01) c1.lerp(HAND[k.hand] || HAND.R, k.glow * (k.b ? .75 : .6)); if (gd) c1.lerp(HAND.G, (.35 + .3 * Math.sin(t * 7)) * (k.b ? 1 : .8));
    k.mat.color.copy(c1); k.mat.emissive.copy(gd && !k.down ? HAND.G : HAND[k.hand] || HAND.R).multiplyScalar(gd && !k.down ? .18 + .12 * Math.sin(t * 7) : k.glow * .22);
    // 해머: 치면 줄까지 올라갔다 곧 떨어짐. 댐퍼: 건반을 누르고 있거나 페달이면 들림
    k.hy = Math.max(0, k.hy - dt * 7); const hy = Math.sin(Math.min(1, k.hy) * PI) * 1.55, i = m - LO, x = keyX(m) * (m < 41 ? .97 : 1.04), z = -7.6;
    k.dy = damp(k.dy, (k.down || ped) && m < 89 ? 1 : 0, 25, dt);
    mx.compose(v1.set(x, -4.5 + hy, z), q0, s1); ham.setMatrixAt(i, mx); mx.compose(v1.set(x, -4.1 + hy * .6, z + .4), q0, s1); shank.setMatrixAt(i, mx);
    if (m < 89) { mx.compose(v1.set(x, -1.98 + k.dy * .9, -9.4), q0, s1); dam.setMatrixAt(i, mx); } else { mx.makeScale(0, 0, 0); dam.setMatrixAt(i, mx); }
  }
  ham.instanceMatrix.needsUpdate = shank.instanceMatrix.needsUpdate = dam.instanceMatrix.needsUpdate = true;
  pedals[2].rotation.x = damp(pedals[2].rotation.x, ped ? .16 : 0, 20, dt);
  for (const n of notes) if (n.t < 3) { n.t += dt; const a = n.t / 3; n.s.position.set(n.x + n.vx * a, 6 + a * 34, -14 - a * 10); n.s.material.opacity = Math.min(1, n.t * 6) * (1 - a) * .9; n.s.scale.setScalar(4 + a * 3); if (n.t >= 3) n.s.visible = false; }
  dust.rotation.y = Math.sin(t * .05) * .02; const p = dG.attributes.position; for (let i = 0; i < dN; i++) p.setY(i, p.getY(i) + Math.sin(t * .3 + i) * .02); p.needsUpdate = true;
}
/* ---------- 건반 보기(정사영): 보이는 흰 건반 n 개, 가운데 cx, 높이 Hk(px) ---------- */
export const KV = { n: 8, cx: -2, th: .8, E: 6, Hk: 280, W: 390, H: 844, vt: 0, s: 48 };
const Ef = th => 2.0 * Math.cos(th) + 7.7 * Math.sin(th), T0 = .55, T1 = 1.25;
/* 건반 높이(px)는 그대로 두고, 확대·축소하면 기울기가 바뀐다. 너무 낮으면 앞쪽을 조금 잘라 보여 줌 */
export function layout(W, H, n, cx, HkWant) {
  const s = W / n, want = HkWant / s; let th, E;
  if (want <= Ef(T0)) { th = T0; E = Math.max(want, 3.9); } else if (want >= Ef(T1)) { th = T1; E = Ef(T1); } else { let lo = T0, hi = T1; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; Ef(m) < want ? lo = m : hi = m; } th = (lo + hi) / 2; E = Ef(th); }
  const Hk = Math.round(E * s), d = V(0, -Math.sin(th), -Math.cos(th)), u = V(0, Math.cos(th), -Math.sin(th)), vt = .6 * Math.cos(th) + .2 * Math.sin(th), vb = vt - E, vc = (vt + vb) / 2;
  const tg = V(cx, 0, 0).addScaledVector(u, vc); kcam.position.copy(tg).addScaledVector(d, -100); kcam.up.copy(u); kcam.lookAt(tg);
  Object.assign(kcam, { left: -n / 2, right: n / 2, top: E / 2, bottom: -E / 2, near: 1, far: 300 }); kcam.updateProjectionMatrix(); kcam.updateMatrixWorld();
  Object.assign(KV, { n, cx, th, E, Hk, W, H, vt, vb, d, u, tg, s }); return KV;
}
export const hitY = () => KV.H - KV.Hk + KV.vt / KV.E * KV.Hk; // 건반 뒤끝이 화면에서 놓이는 높이
export const sx = x => (x - KV.cx) / KV.n * KV.W + KV.W / 2;
/* 건반 위 누르기 좋은 한 점(화면 좌표): 흰 건반은 앞쪽, 검은 건반은 가운데 */
export const keyPt = m => { const { th, H, Hk, E, vt, vb } = KV, b = isB(m); let c = (b ? KBH : 0) * Math.cos(th) - (b ? 2.6 : 5.3) * Math.sin(th); c = Math.max(c, vb + .35); return { x: sx(keyX(m)), y: H - Hk + (vt - c) / E * Hk }; };
/* 화면의 한 점 → 어느 건반, 얼마나 앞쪽(세기) */
const BL = []; for (let m = LO; m <= HI; m++) if (isB(m)) BL.push(m);
export function pick(px, py) {
  const { W, H, Hk, n, E, d, u, tg } = KV; if (py < H - Hk - 30) return null; const nx = (px / W - .5) * n, ny = (.5 - (py - (H - Hk)) / Hk) * E;
  const o = V(nx, 0, 0).add(tg).addScaledVector(u, ny).addScaledVector(d, -100), at = y => { const t = (y - o.y) / d.y; return [o.x, o.z + t * d.z]; };
  let [x, z] = at(KBH); if (z > -1 && z < KB) for (const m of BL) if (Math.abs(x - keyX(m)) < .3) return { m, v: clamp(.35 + .65 * z / KB, .3, 1) };
  { const t = (KB - o.z) / d.z, y = o.y + t * d.y; if (y > -.2 && y < KBH) for (const m of BL) if (Math.abs(o.x - keyX(m)) < .3) return { m, v: 1 }; }
  [x, z] = at(0); if (z < -1.2) return null; const w = Math.floor(x + 26); if (w < 0 || w > 51) return null; let m = LO, c = 0; while (m <= HI) { if (!isB(m)) { if (c == w) break; c++; } m++; }
  return { m, v: clamp(.35 + .65 * z / KL, .3, 1) };
}
