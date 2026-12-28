// 미션 선물 셋: 전기 '번개 공' · 물리 '무지개 프리즘' · 화학 '금빛 원자 트로피'. 첫 화면 실험대 위에 놓여 늘 보인다
import { T, V, PI, TAU, BY, R, room, ms, std, glassM, metM, plM, bas, lathe, rbox } from './base.js';
const add = T.AdditiveBlending;
/* 첫 화면 실험대 위 빈자리(플라스크와 풍선 사이·알코올램프 뒤·컵 줄 앞 가운데). 실험 중에는 숨긴다(GR) */
export const GR = new T.Group(); room.add(GR);
export const SPOT = [V(-.1, BY, -.5), V(.02, BY, -.1), V(.2, BY, -.58)];
export const GF = SPOT.map((p, i) => { const g = new T.Group(); g.visible = false; g.position.copy(p); g.scale.setScalar([1.1, .8, 1.05][i]); GR.add(g); return g; });
/* 1) 번개 공: 검은 받침 위 유리 공, 가운데 빛 알, 번개 줄기가 공 벽으로 뻗어 흔들린다 */
const B = GF[0]; ms(lathe([[0, 0], [.07, 0], [.072, .01], [.05, .05], [.03, .085], [0, .085]], 40), std('#1d2b2f', .35, .3), 0, 0, 0, B);
ms(new T.SphereGeometry(.085, 40, 28), glassM({ opacity: .16, color: '#e8fbff' }), 0, .17, 0, B).renderOrder = 4;
const core = ms(new T.SphereGeometry(.016, 20, 14), bas('#e8fffb'), 0, .17, 0, B); core.castShadow = false;
const coreG = ms(new T.SphereGeometry(.03, 20, 14), bas('#5fe8d6', { transparent: true, opacity: .45, blending: add, depthWrite: false }), 0, .17, 0, B); coreG.castShadow = false;
const NA = 8, NP = 9, arcs = [...Array(NA)].map((_, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: i % 3 ? '#7ff5e4' : '#ffffff', transparent: true, opacity: .9, blending: add, depthWrite: false, toneMapped: false })); l.position.y = .17; B.add(l); return { l, d: V(R() - .5, R() - .3, R() - .5).normalize(), w: V(R() - .5, R() - .5, R() - .5).normalize() }; });
const tipG = arcs.map(() => { const m = ms(new T.SphereGeometry(.008, 10, 8), bas('#bffcf2', { transparent: true, opacity: .7, blending: add, depthWrite: false }), 0, 0, 0, B); m.castShadow = false; return m; });
/* 2) 무지개 프리즘: 손전등의 흰 빛이 세모 유리를 지나 일곱 빛으로 갈라져 흰 판에 무지개를 그린다 */
const P = GF[1]; ms(rbox(.34, .01, .12, .005), plM('#2a3438', .6), 0, 0, 0, P); 
const lampG = new T.Group(); lampG.position.set(-.14, .045, 0); P.add(lampG); ms(new T.CylinderGeometry(.014, .014, .07, 20).rotateZ(PI / 2), plM('#ffffff', .35), 0, 0, 0, lampG); ms(new T.CylinderGeometry(.019, .014, .02, 20).rotateZ(PI / 2).translate(.04, 0, 0), plM('#1f7a74', .35), 0, 0, 0, lampG); ms(new T.CylinderGeometry(.008, .01, .022, 12).translate(0, -.03, 0), plM('#1d2b2f', .4), 0, 0, 0, lampG);
const prism = ms(new T.CylinderGeometry(.04, .04, .07, 3).rotateX(PI / 2), glassM({ opacity: .35, color: '#eaf9ff' }), -.03, .05, 0, P); prism.rotation.z = PI / 6; prism.renderOrder = 4;
const beamW = ms(new T.BoxGeometry(1, .006, .006).translate(.5, 0, 0), bas('#ffffff', { transparent: true, opacity: .55, blending: add, depthWrite: false }), -.09, .045, 0, P); beamW.scale.x = .06; beamW.castShadow = false;
const RB = ['#ff3b3b', '#ff8a1f', '#ffe11f', '#3fd25a', '#2fa8ff', '#3b5bff', '#7a4dff'];
const card = ms(new T.BoxGeometry(.006, .12, .1), plM('#ffffff', .6), .162, .066, 0, P);
const fan = RB.map((c, i) => { const y = .025 + (6 - i) * .0125, g = new T.BufferGeometry(); g.setFromPoints([V(-.005, .05, 0), V(.157, y + .0125, 0), V(.157, y, 0)]); g.computeVertexNormals(); const m = ms(g, bas(c, { transparent: true, opacity: .4, blending: add, depthWrite: false, side: 2 }), 0, 0, 0, P); m.castShadow = false; const s = ms(new T.PlaneGeometry(.08, .0125).rotateY(-PI / 2), bas(c), .1585, y + .00625, 0, P); s.castShadow = false; return { m, s }; });
/* 3) 금빛 원자 트로피: 나무 받침 + 금 기둥 + 원자핵과 도는 전자 셋 */
const Q = GF[2], gold = std('#ffcf4a', .26, .75, { emissive: '#8a5a08', emissiveIntensity: .32 });
ms(rbox(.12, .035, .12, .008), plM('#5a3a22', .5), 0, 0, 0, Q); ms(rbox(.08, .004, .03, .002), gold, 0, .02, .061, Q);
ms(lathe([[0, 0], [.035, 0], [.035, .012], [.014, .03], [.01, .1], [.022, .12], [0, .12]], 32), gold, 0, .035, 0, Q);
const at = new T.Group(); at.position.y = .23; Q.add(at); const nuc = [...Array(9)].map((_, i) => ms(new T.SphereGeometry(.012, 16, 12), i % 2 ? gold : std('#fff0b8', .3, .6, { emissive: '#7a4e00', emissiveIntensity: .3 }), Math.cos(i * 2.4) * .01 * Math.sqrt(i), Math.sin(i * 1.7) * .01 * Math.sqrt(i) - .002, Math.sin(i * 2.4) * .01 * Math.sqrt(i), at));
const orb = [0, 1, 2].map(i => { const g = new T.Group(); g.rotation.set(PI / 2 + (i - 1) * 1.05, i * .9, 0); at.add(g); ms(new T.TorusGeometry(.075, .003, 8, 80), gold, 0, 0, 0, g); const e = ms(new T.SphereGeometry(.009, 14, 10), bas('#fff6d0'), .075, 0, 0, g); return { g, e, a: i * 2.1, w: 1.8 + i * .35 }; });
/* 매 장면 */
const tmp = V();
export const tick = (dt, t) => {
  if (GF[0].visible) { for (const [k, a] of arcs.entries()) { a.d.add(tmp.copy(a.w).multiplyScalar(dt * .9)).normalize(); if (R() < dt * .6) a.w.set(R() - .5, R() - .5, R() - .5).normalize(); const p = a.l.geometry.attributes.position; for (let i = 0; i < NP; i++) { const f = i / (NP - 1), j = i && i < NP - 1 ? .012 : 0; p.setXYZ(i, a.d.x * .078 * f + (R() - .5) * j, a.d.y * .078 * f + (R() - .5) * j, a.d.z * .078 * f + (R() - .5) * j); } p.needsUpdate = true; a.l.material.opacity = .55 + .45 * R(); tipG[k].position.set(a.d.x * .078, .17 + a.d.y * .078, a.d.z * .078); } coreG.scale.setScalar(1 + .15 * Math.sin(t * 9)); }
  if (GF[1].visible) { const k = .85 + .15 * Math.sin(t * 2.2); fan.forEach((f, i) => { f.m.material.opacity = .32 * k + .06 * Math.sin(t * 3 + i); }); beamW.material.opacity = .45 + .1 * Math.sin(t * 5); }
  if (GF[2].visible) { at.rotation.y = t * .5; for (const o of orb) { o.a += dt * o.w; o.e.position.set(Math.cos(o.a) * .075, Math.sin(o.a) * .075, 0); } }
};
/* 받은 선물만 보이게 */
/* 과목 차례(물리·전기·화학) → 선물 자리 */ const ORD = [1, 0, 2]; export const spot = i => SPOT[ORD[i]], gift = i => GF[ORD[i]], set = has => ORD.forEach((g, i) => { GF[g].visible = !!has(i); });
