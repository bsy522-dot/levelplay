// 밝은 연주실과 그랜드 피아노: 검은 칠 몸통, 열린 뚜껑, 금빛 쇠틀, 가문비나무 향판, 줄 230여 가닥, 해머·댐퍼, 88건반, 의자, 창으로 드는 햇빛
import { T, S, V, PI, C, clamp, mix, damp, ren, kcam, cam, std, phys, cv, add, rng, keyX, isB, wIdx, LO, HI, KL, KB, KBH, nm } from './base.js';
const R = rng(5);
export const M = {
  lac: phys({ color: '#0b0b0e', roughness: .17, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .45 }), gold: std('#caa45a', .3, 1), dark: std('#151517', .6),
  ivory: phys({ color: '#f5f1e8', roughness: .34, clearcoat: .35, clearcoatRoughness: .2 }), ebony: phys({ color: '#111114', roughness: .26, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .4 }),
  felt: std('#3c0a14', .95), felt2: std('#efe9dc', .95), steel: new T.LineBasicMaterial({ color: '#d9d6cf' }), copper: new T.LineBasicMaterial({ color: '#c98a52' }), chrome: std('#dcdcdc', .25, 1)
};
const wood = (base, dk, n, w = 1024, h = 1024, planks = 1) => cv(w, h, (c) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const r = rng(n); const ph = planks ? 128 : h; for (let y = 0; y < h; y += ph) { const sh = (r() - .5) * 26; c.fillStyle = `rgba(${sh > 0 ? '255,230,200' : '40,20,8'},${Math.abs(sh) / 160})`; c.fillRect(0, y, w, ph); for (let i = 0; i < 70; i++) { const yy = y + r() * ph; c.strokeStyle = `rgba(${dk},${.05 + r() * .12})`; c.lineWidth = .6 + r() * 1.8; c.beginPath(); c.moveTo(0, yy); for (let x = 0; x <= w; x += 32) c.lineTo(x, yy + Math.sin(x * .004 + i) * 3 + (r() - .5) * 1.4); c.stroke(); } if (planks) { c.fillStyle = 'rgba(20,10,4,.55)'; c.fillRect(0, y, w, 2); let x = r() * 300; while (x < w) { c.fillRect(x, y, 2, ph); x += 260 + r() * 300; } } } }, { rep: 1 });
/* ---------- 밝은 연주실: 밝은 참나무 바닥, 크림색 벽, 큰 창 여덟 개로 비스듬히 드는 낮빛 ---------- */
const floorT = wood('#c99f70', '120,78,38', 3); floorT.repeat.set(26, 26);
const floor = add(new T.PlaneGeometry(1400, 1400).rotateX(-PI / 2), std('#ffffff', .4, 0, { map: floorT, envMapIntensity: .6 }), 0, -31, -100); floor.castShadow = false;
const plasT = cv(512, 512, (c, w, h) => { c.fillStyle = '#f6efe4'; c.fillRect(0, 0, w, h); const r = rng(11); for (let i = 0; i < 3200; i++) { c.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '140,112,80'},${r() * .06})`; const z = 2 + r() * 9; c.fillRect(r() * w, r() * h, z, z * (.4 + r())); } }, { rep: 1 }); plasT.repeat.set(3, 2); // 회반죽 벽의 고운 얼룩
const wallM = std('#ffffff', .95, 0, { map: plasT, envMapIntensity: .45 }), trimM = std('#fbf9f4', .5), F0 = -31, CEIL = 150, WY0 = 6, WY1 = 128, WW = 92; // 창: 바닥에서 약 87cm 위부터 3m 높이
const skyT = cv(256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a9d2ff'); g.addColorStop(.5, '#e3f1ff'); g.addColorStop(.78, '#fbfdf8'); g.addColorStop(1, '#dfead0'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rng(21); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(${110 + r() * 50},${150 + r() * 50},${100 + r() * 40},${.16 + r() * .2})`; c.beginPath(); c.arc(r() * w, h * (.8 + r() * .24), 12 + r() * 34, 0, 7); c.fill(); } });
const skyM = new T.MeshBasicMaterial({ map: skyT, toneMapped: false }); // 창밖: 스스로 밝은 하늘과 먼 나무
const sheerM = std('#fffaf1', .9, 0, { transparent: true, opacity: .62, side: 2, emissive: C('#fff1d8'), emissiveIntensity: .4, depthWrite: false });
const waveG = (w, h) => { const g = new T.PlaneGeometry(w, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .55) * 2.2); g.computeVertexNormals(); return g; };
const wainT = cv(512, 128, (c, w, h) => { c.fillStyle = '#ede4d4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,95,60,.28)'; c.lineWidth = 3; for (let x = 16; x < w; x += 128) c.strokeRect(x, 18, 96, h - 36); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (let x = 16; x < w; x += 128) c.strokeRect(x + 3, 21, 96, h - 36); }, { rep: 1 });
const mergeGeometries = gs => { const g = new T.BufferGeometry(), B = { position: [], normal: [], uv: [] }, I = []; let o = 0; for (const x of gs) { for (const k in B) { const a = x.attributes[k].array; for (let i = 0; i < a.length; i++) B[k].push(a[i]); } const n = x.attributes.position.count; if (x.index) { const a = x.index.array; for (let i = 0; i < a.length; i++) I.push(a[i] + o); } else for (let i = 0; i < n; i++) I.push(i + o); o += n; x.dispose(); } for (const k in B) g.setAttribute(k, new T.Float32BufferAttribute(B[k], k == 'uv' ? 2 : 3)); g.setIndex(I); return g; }; // 같은 재질 조각을 한 덩어리로(그리기 횟수 줄이기)
function wall(len, wins, x, z, ry) { // 창 구멍이 뚫린 벽(햇빛이 창으로만 들어오게): 안쪽 면이 +z. 같은 재질끼리 한 덩어리로 합쳐 그리기 횟수를 줄인다
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); const t = 10, P2 = { w: [], tr: [], sky: [], cu: [] }, put = (k, geo, px, py, pz) => P2[k].push(geo.translate(px, py, pz));
  const box = (u0, u1, v0, v1) => { if (u1 - u0 > .1 && v1 - v0 > .1) put('w', new T.BoxGeometry(u1 - u0, v1 - v0, t), (u0 + u1) / 2, (v0 + v1) / 2, -t / 2); };
  box(-len / 2, len / 2, F0, WY0); box(-len / 2, len / 2, WY1, CEIL + 4); let u = -len / 2; for (const c of wins) { box(u, c - WW / 2, WY0, WY1); u = c + WW / 2; } box(u, len / 2, WY0, WY1);
  const wt = wainT.clone(); wt.needsUpdate = true; wt.repeat.set(len / 40, 1); add(new T.PlaneGeometry(len, 34), std('#ffffff', .8, 0, { map: wt }), 0, F0 + 17, .6, g, 0).receiveShadow = true; // 아래쪽 나무 판벽
  put('tr', new T.BoxGeometry(len, 2.6, 2.6), 0, F0 + 34, 1.2); put('tr', new T.BoxGeometry(len, 6, 1.6), 0, F0 + 3, .8); put('tr', new T.BoxGeometry(len, 4, 3), 0, CEIL - 2, 1.4); // 허리 몰딩·걸레받이·천장 몰딩
  for (const c of wins) {
    put('sky', new T.PlaneGeometry(WW + 40, WY1 - WY0 + 40), c, (WY0 + WY1) / 2, -t - 40);
    const fr = (w, h, x2, y2, d = t + 1) => put('tr', new T.BoxGeometry(w, h, d), c + x2, y2, -t / 2);
    fr(4, WY1 - WY0, -WW / 2 + 2, (WY0 + WY1) / 2); fr(4, WY1 - WY0, WW / 2 - 2, (WY0 + WY1) / 2); fr(WW, 4, 0, WY1 - 2); fr(2.6, WY1 - WY0, 0, (WY0 + WY1) / 2, 3); fr(WW, 2.6, 0, WY1 - 38, 3); fr(WW, 2.2, 0, WY0 + 40, 3); // 창틀·가운데 살·가로 살
    put('tr', new T.BoxGeometry(WW + 10, 3, 14), c, WY0 - 1.5, 2); // 창턱
    for (const sd of [-1, 1]) put('cu', waveG(WW * .34, WY1 - WY0 + 26), c + sd * (WW / 2 + 6), (WY0 + WY1) / 2 + 8, 5); // 양쪽 얇은 커튼
  }
  add(mergeGeometries(P2.w), wallM, 0, 0, 0, g); add(mergeGeometries(P2.tr), trimM, 0, 0, 0, g); add(mergeGeometries(P2.sky), skyM, 0, 0, 0, g, 0); add(mergeGeometries(P2.cu), sheerM, 0, 0, 0, g, 0);
  return g;
}
const WU = [-225, -75, 75, 225]; wall(690, WU, 0, -335, 0); wall(660, WU, -345, -10, PI / 2); // 뒤 벽·왼쪽 벽에 창 넷씩(오른쪽·앞은 카메라 쪽이라 비움)
{ const g = new T.Group(); g.position.set(345, 0, -10); g.rotation.y = -PI / 2; S.add(g); add(new T.PlaneGeometry(660, CEIL - F0), wallM, 0, (CEIL + F0) / 2, 0, g, 0).receiveShadow = true; const wt = wainT.clone(); wt.needsUpdate = true; wt.repeat.set(660 / 40, 1); add(new T.PlaneGeometry(660, 34), std('#ffffff', .8, 0, { map: wt }), 0, F0 + 17, .6, g, 0); } // 오른쪽 벽(카메라 뒤라 잘 안 보임)
{ const ce = add(new T.PlaneGeometry(700, 680).rotateX(PI / 2), std('#fbf8f3', .95, 0, { side: 0 }), 0, CEIL, -10); ce.receiveShadow = false; } // 천장(햇빛이 벽 위로 새지 않게 그림자도 막음)
/* 식물 둘: 창가 구석의 큰 잎 화분 */
const leafT = cv(128, 256, (c, w, h) => { c.fillStyle = '#4f7d3a'; c.beginPath(); c.moveTo(w / 2, 4); c.bezierCurveTo(w, h * .3, w * .9, h * .85, w / 2, h - 4); c.bezierCurveTo(w * .1, h * .85, 0, h * .3, w / 2, 4); c.fill(); c.strokeStyle = 'rgba(200,230,150,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke(); });
const leafM = std('#ffffff', .6, 0, { map: leafT, alphaTest: .5, side: 2 });
function plant(x, z, s) {
  const g = new T.Group(); g.position.set(x, F0, z); g.scale.setScalar(s); S.add(g);
  add(new T.LatheGeometry([[0, 0], [9, 0], [11, 2], [12.5, 22], [13, 24], [11.6, 24]].map(([a, b]) => new T.Vector2(a, b)), 32), std('#f2eee6', .35), 0, 0, 0, g);
  add(new T.CylinderGeometry(11.4, 11.4, .6, 24), std('#4a3424', .9), 0, 23, 0, g); add(new T.CylinderGeometry(.9, 1.2, 70, 8), std('#6b5136', .8), 0, 58, 0, g);
  const r = rng(x | 0), N = 38, lv = new T.InstancedMesh(new T.PlaneGeometry(9, 15).translate(0, 7, 0), leafM, N), o = new T.Object3D(); lv.castShadow = true; g.add(lv); // 잎 38장을 한 번에 그린다
  for (let i = 0; i < N; i++) { const h = 40 + r() * 56, a = r() * PI * 2, rr = 4 + r() * 16; o.position.set(Math.cos(a) * rr, h, Math.sin(a) * rr); o.rotation.set(.5 + r() * .7, PI / 2 - a, 0, 'YXZ'); o.updateMatrix(); lv.setMatrixAt(i, o.matrix); }
}
plant(-300, -295, 1.25); plant(-310, 150, 1);
/* 물건이 바닥에 닿는 곳의 어두운 그늘(떠 보이지 않게) */
const aoT = cv(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(30,18,8,.85)'); g.addColorStop(.45, 'rgba(30,18,8,.4)'); g.addColorStop(1, 'rgba(30,18,8,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const ao = (x, z, sx2, sz, o = .6) => { const m = add(new T.PlaneGeometry(sx2, sz).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: aoT, transparent: true, opacity: o, depthWrite: false }), x, -30.6, z, S, 0); m.renderOrder = 1; return m; };
ao(0, -44, 82, 112, .32); for (const [x, z] of [[-27, -5], [27, -5], [-17, -78]]) ao(x, z, 13, 13, .75); ao(0, -8, 16, 10, .6); for (const x of [-13.5, 13.5]) for (const z of [24.5, 35.5]) ao(x, z, 7, 7, .7); ao(0, 30, 40, 22, .25); ao(-300, -295, 40, 40, .55); ao(-310, 150, 32, 32, .55);
/* ---------- 빛: 해(창으로만 들어옴)·하늘빛·뒤에서 테두리 빛·앞쪽 은은한 빛 ---------- */
S.add(new T.HemisphereLight('#eef4ff', '#d2ab80', 1.15));
const SUND = V(-.453, .423, -.785).normalize(), SUNT = V(0, -31, -60);
export const spot = new T.DirectionalLight('#fff0d4', 3.3); spot.position.copy(SUNT).addScaledVector(SUND, 700); spot.target.position.copy(SUNT); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); Object.assign(spot.shadow.camera, { left: -420, right: 420, top: 330, bottom: -330, near: 100, far: 1500 }); spot.shadow.bias = -.0006; spot.shadow.normalBias = .35; S.add(spot, spot.target);
export const inL = new T.SpotLight('#fff0d8', 0, 0, .75, .6, 0); inL.position.set(6, 60, 10); inL.target.position.set(-2, -3, -40); S.add(inL, inL.target); // 피아노 속 볼 때만 켜는 빛
const fill = new T.DirectionalLight('#ffe8cc', 1.05); fill.position.set(120, 90, 220); S.add(fill); const rim = new T.DirectionalLight('#fff6e6', .9); rim.position.set(260, 140, -320); S.add(rim); // 뒤 오른쪽에서 테두리를 살리는 빛
/* 창으로 비껴드는 빛줄기와 그 속 먼지 */
const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: 2, uniforms: { L: { value: 1 } }, vertexShader: 'varying float z; varying vec3 n; varying vec3 vp; uniform float L; void main(){ z=position.z/L+.5; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vp=p.xyz; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float z; varying vec3 n; varying vec3 vp; void main(){ float f=.35+.65*pow(abs(dot(n,normalize(-vp))),1.5); gl_FragColor=vec4(vec3(1.,.93,.78)*f*.05*smoothstep(1.,.88,z)*smoothstep(0.,.55,z),1.); }' });
const beams = []; for (const xw of [-75, 75]) { const c = V(xw, (WY0 + WY1) / 2, -335), L = ((WY0 + WY1) / 2 - F0) / SUND.y, m = beamM.clone(); m.uniforms.L.value = L; const b = new T.Mesh(new T.BoxGeometry(WW * .8, (WY1 - WY0) * .8, L), m); b.position.copy(c).addScaledVector(SUND, -L / 2); b.lookAt(c); S.add(b); beams.push([c, L]); }
const dN = 260, dP = new Float32Array(dN * 3); for (let i = 0; i < dN; i++) { const [c, L] = beams[i % beams.length], t = R() * .8; dP.set([c.x - SUND.x * L * t + (R() - .5) * WW * .7, c.y - SUND.y * L * t + (R() - .5) * 80, c.z - SUND.z * L * t + (R() - .5) * 30], i * 3); }
const dG = new T.BufferGeometry(); dG.setAttribute('position', new T.BufferAttribute(dP, 3)); const dust = new T.Points(dG, new T.PointsMaterial({ color: '#fff3dc', size: 1.1, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending })); S.add(dust);
/* ---------- 피아노 몸통 ---------- */
const sh = new T.Shape(); sh.moveTo(-31.5, 1); sh.lineTo(-31.5, 83); sh.bezierCurveTo(-31.5, 90, -24, 92.5, -16, 89); sh.bezierCurveTo(-6, 84, 0, 62, 10, 46); sh.bezierCurveTo(18, 34, 26, 26, 31.5, 22); sh.lineTo(31.5, 1); sh.lineTo(-31.5, 1);
const OUT = sh.getSpacedPoints(260); OUT.pop();
const inset = (pts, d) => pts.map((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1; return new T.Vector2(p.x - ty / l * d, p.y + tx / l * d); }); // 안쪽으로 d 만큼
const IN1 = inset(OUT, -1.3), IN2 = inset(OUT, -3); // 바깥선이 시계 방향이라 음수가 안쪽
const flat = (pts, y, d, holes = []) => { const s = new T.Shape(pts); holes.forEach(h => s.holes.push(new T.Path(h))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }); g.rotateX(-PI / 2); g.translate(0, y, 0); return g; };
export const P = new T.Group(); S.add(P);
const rimG = flat(OUT, -8, 12, [IN1.slice().reverse()]); add(rimG, M.lac, 0, 0, 0, P);
add(flat(OUT, -8.6, .8), M.lac, 0, 0, 0, P);
const sbT = wood('#cfa565', '120,78,30', 8, 512, 512, 0); sbT.repeat.set(.03, .03); sbT.rotation = .5; add(flat(IN1, -4.2, .3), std('#fff', .55, 0, { map: sbT }), 0, 0, 0, P);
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
/* 흰 건반 안쪽 끝(검은 건반 사이)에 계이름: 누르는 손가락에 가리지 않게. 켜고 끔, 글꼴이 다 온 뒤에 그린다 */
let nmOn = 0; const nmT = {}, nmG = new T.PlaneGeometry(.5, .5).rotateX(-PI / 2), nmM = [];
export const setNames = v => { nmOn = v; if (v && !nmM.length) for (let m = LO; m <= HI; m++) { if (isB(m)) continue; const c = m % 12, t = nmT[c + (m == 60 ? 'm' : '')] ||= cv(64, 64, (x) => { x.fillStyle = m == 60 ? '#c0392b' : '#6a5847'; x.font = '900 42px BB,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nm(m), 32, 35); }); const p = new T.Mesh(nmG, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); const lo = isB(m - 1) ? keyX(m - 1) + .28 - keyX(m) : -.46, hi = isB(m + 1) ? keyX(m + 1) - .28 - keyX(m) : .46; p.position.set((lo + hi) / 2, .006, 5 + .95); p.renderOrder = 2; KEY[m].g.add(p); nmM.push(p); } for (const p of nmM) p.visible = !!v; };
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
export const press = (m, hand = 'R', v = .7) => { const k = KEY[m]; if (!k) return; k.down = 1; k.hand = hand; k.hy = 1; k.glow = .55 + .45 * v; k.v = v; };
export const release = m => { const k = KEY[m]; if (k) k.down = 0; };
export const guide = new Set(); // 눌러야 할 건반(반짝임)
export const releaseAll = () => { for (const m in KEY) KEY[m].down = 0; guide.clear(); };
let ped = 0; export const setPedal = d => { ped = d; };
const c1 = new T.Color();
export function tick(dt, t) {
  for (let m = LO; m <= HI; m++) {
    const k = KEY[m], tgt = k.down ? .029 + .01 * (k.v || .7) : 0; k.a = k.down ? damp(k.a, tgt, 70, dt) : damp(k.a, tgt, 24, dt); k.g.rotation.x = k.a; // 받침점이 건반 뒤 5칸이라 앞 끝이 약 9~10mm(건반 폭의 0.4) 내려감, 세게 치면 조금 더
    const gd = guide.has(m), on = k.down ? 1 : 0; k.glow = damp(k.glow, on, k.down ? 30 : 8, dt);
    c1.copy(k.base).multiplyScalar(1 - 4 * k.a); if (k.glow > .01) c1.lerp(HAND[k.hand] || HAND.R, k.glow * (k.b ? .75 : .6)); if (gd) c1.lerp(HAND.G, (.35 + .3 * Math.sin(t * 7)) * (k.b ? 1 : .8));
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
