// 3D 알토 색소폰: 원뿔 몸통·U자 굽이·나팔(벨)·목관·마우스피스와 리드, 진주 단추 키와 뚜껑(누르면 3D 로 내려가 구멍을 막음)
// 자리: 위 = +y, 진주 단추가 +z 를 본다, 벨은 +x 쪽. 단위 cm
import { T, V, PI, add, grp, std, phys, tube, rod, clamp, mix, cv } from './base.js';
const TOP = 56, BOT = 13, rb = y => 1.25 + (TOP - y) / (TOP - BOT) * 1.5; // 몸통 반지름(위가 가늘고 아래가 굵은 원뿔)
/* 키: id, 손, 단추 높이, 모양. open 이 1 이면 평소 열려 있다가 누르면 닫힘(구멍 막음) */
export const KEYS = [
  { id: 'o', y: 47.6, back: 1, open: 0, nm: '옥타브', sh: '엄지' }, { id: 'b1', y: 47.6, open: 1, nm: '시(B)', sh: '1' }, { id: 'bis', y: 46.1, open: 0, sm: 1, nm: '비스', sh: '·' }, { id: 'a2', y: 44.3, open: 1, nm: '라(A)', sh: '2' }, { id: 'g3', y: 41.1, open: 1, nm: '솔(G)', sh: '3' },
  { id: 'gs', y: 39.2, side: -1, open: 0, nm: '솔#', sh: '#' }, { id: 'sb', y: 36.4, side: 1, open: 0, nm: '옆 시♭', sh: 'B♭' }, { id: 'f4', y: 31.5, open: 1, nm: '파(F)', sh: '1' }, { id: 'e5', y: 28.3, open: 1, nm: '미(E)', sh: '2' }, { id: 'd6', y: 25.1, open: 1, nm: '레(D)', sh: '3' },
  { id: 'eb', y: 21.6, side: 1, open: 0, nm: '미♭', sh: 'E♭' }, { id: 'c', y: 18.6, side: 1, open: 1, nm: '도(C)', sh: 'C' }];
export const LACQ = [['#d6a042', .26, '#f3e2c0'], ['#d4d6d8', .2, '#f4f4f4'], ['#262321', .3, '#e9c56a']];
/* 나팔 새김 무늬: 앞쪽에 덩굴과 잎을 가늘게 새긴다(밝은 바탕에 어두운 선 = 새긴 홈) */
const engr = cv(1024, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,44,10,.55)'; g.lineCap = 'round'; const x0 = w * .3, x1 = w * .7;
  const vine = (cx, cy, r, a0, n, sg) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = a0 + sg * t * n * PI * 2, rr = r * (1 - t * .8); g.lineTo(cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr); } g.stroke(); };
  g.lineWidth = 2.2; g.beginPath(); for (let x = x0; x <= x1; x += 4) g.lineTo(x, h * .55 + Math.sin((x - x0) * .045) * h * .18); g.stroke();
  for (let i = 0; i < 7; i++) { const x = mix(x0 + 20, x1 - 20, i / 6), y = h * .55 + Math.sin((x - x0) * .045) * h * .18, sg = i % 2 ? 1 : -1; g.lineWidth = 1.6; vine(x + 18, y + sg * 26, 24, 0, 1.3, sg);
    g.lineWidth = 1.3; g.beginPath(); g.ellipse(x - 10, y - sg * 18, 13, 5, sg * .7, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(x - 20, y - sg * 22); g.lineTo(x, y - sg * 14); g.stroke(); }
  g.lineWidth = 3; for (const y of [h * .08, h * .94]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, { rep: 1 }); engr.offset.x = .5;
export function build() {
  const g = new T.Group(), sg = grp(g); g.name = 'sax';
  const brass = phys({ color: LACQ[0][0], metalness: 1, roughness: LACQ[0][1], clearcoat: .5, clearcoatRoughness: .15 }), keyM = phys({ color: LACQ[0][0], metalness: 1, roughness: .22, clearcoat: .4 }), pearl = phys({ color: '#fbf6ee', roughness: .18, iridescence: .9, iridescenceIOR: 1.6, clearcoat: 1 }), pad = std('#6b3f22', .9), hole = std('#2b1a0c', .8, .3);
  const BM = { brass, keyM, glass: 0 };
  /* 몸통: 곧은 원뿔 → U자 굽이 → 벨 쪽 관 */
  const P = [V(0, TOP, 0), V(0, 40, 0), V(0, 24, 0), V(0, BOT, 0), V(.5, 8.2, 0), V(2.4, 4.6, 0), V(5.1, 3.5, 0), V(7.8, 4.8, 0), V(9.3, 8.6, .1), V(9.7, 14, .3), V(10.1, 20, .6), V(10.5, 24.5, 1)];
  const crv = new T.CatmullRomCurve3(P, false, 'centripetal'); const total = crv.getLength(); const rAt = t => { const y = crv.getPointAt(t).y, s = t * total; return s < TOP - BOT ? rb(y) : mix(2.75, 4.3, clamp((s - (TOP - BOT)) / (total - (TOP - BOT)))); };
  const body = add(tube(crv, 120, rAt, 26), brass, 0, 0, 0, sg); body.renderOrder = 1;
  /* 벨: 끝이 활짝 벌어지는 나팔 + 테두리 */
  { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, h = t * 7.5, r = 4.3 + 2.2 * (Math.exp(t * 2.4) - 1) / (Math.exp(2.4) - 1); pts.push(new T.Vector2(r, h)); } const lg = new T.LatheGeometry(pts, 48), bell = add(lg, phys({ color: LACQ[0][0], map: engr, metalness: 1, roughness: .26, side: 2, clearcoat: .5 }), 10.5, 24.4, 1, sg); bell.rotation.set(.12, 0, -.06); BM.bell = bell; add(new T.TorusGeometry(6.5, .28, 8, 40).rotateX(PI / 2), brass, 0, 7.5, 0, bell);
    const inner = add(new T.CircleGeometry(4.2, 24).rotateX(-PI / 2), std('#3a2410', .9), 0, .6, 0, bell); inner.material.side = 2; }
  /* 목관과 마우스피스, 리드, 조임쇠 */
  const nc = new T.CatmullRomCurve3([V(0, TOP - .5, 0), V(0, 60, -.6), V(0, 63.2, -2.8), V(0, 65.2, -6.4)]), neck = add(tube(nc, 30, t => mix(1.28, .92, t), 16), brass, 0, 0, 0, sg);
  const mp = grp(sg, 0, 65.2, -6.4); mp.rotation.x = -1.18; { const blk = phys({ color: '#151313', roughness: .3, clearcoat: .7 }); add(new T.CylinderGeometry(.75, .98, 6.6, 18), blk, 0, 3.3, 0, mp); add(new T.SphereGeometry(.75, 14, 8, 0, PI * 2, 0, PI / 2).scale(1, 1.3, .8), blk, 0, 6.6, 0, mp); add(new T.CylinderGeometry(1.05, 1.05, 1.1, 18), std('#cfcac0', .25, 1), 0, 2.6, 0, mp);
    const rg = new T.BoxGeometry(1.25, 6.4, .14, 2, 16, 1), ra = rg.attributes.position; for (let i = 0; i < ra.count; i++) { const t = clamp((ra.getY(i) + 3.2) / 6.4), z = ra.getZ(i); ra.setZ(i, z * mix(1, .25, t * t)); ra.setX(i, ra.getX(i) * mix(.92, 1, t)); } rg.computeVertexNormals(); const reed = add(rg, std('#e4c98e', .7), 0, 4.1, -.82, mp); BM.reed = reed; }
  /* 엄지 받침·고리 */
  add(new T.TorusGeometry(.9, .22, 8, 18), brass, 0, 51.5, -1.6, sg); { const hk = add(new T.TorusGeometry(.75, .22, 8, 16, PI), brass, 0, 33.5, -rb(33.5) - .55, sg); hk.rotation.set(PI / 2, 0, PI / 2); add(new T.CylinderGeometry(.5, .5, .16, 16).rotateX(PI / 2), brass, 0, 33.5, -rb(33.5) - .12, sg); }
  /* 소리 구멍(옆면 고리)과 키 */
  const K = {}, holeY = []; let hi = 0;
  for (const k of KEYS) {
    const r = rb(k.y), kg = grp(sg); kg.userData.k = k; let pearlM, cup;
    if (k.back) { const b = add(new T.CylinderGeometry(.8, .8, .35, 18).rotateX(PI / 2), pearl, 0, k.y, -r - .9, kg); pearlM = b; rod(V(0, k.y, -r - .7), V(0, k.y + 1.2, -r - .1), .14, keyM, kg, 5); cup = add(new T.CylinderGeometry(.42, .42, .3, 12), keyM, 0, 57.8, .9, sg); add(new T.TorusGeometry(.5, .14, 6, 12).rotateX(PI / 2), keyM, 0, 58.6, .2, sg); k.cupDir = 1; }
    else if (k.side) { const sx = k.side; const b = add(new T.CapsuleGeometry(.42, .9, 6, 14), keyM, sx * (r + 1.2), k.y, .9, kg); b.rotation.set(0, sx * -.5, PI / 2); b.scale.set(1, 1, .72); pearlM = b; rod(V(sx * (r + .6), k.y, .9), V(sx * (r + .2), k.y - 3, .6), .12, keyM, kg, 5);
      const cy = k.id == 'gs' ? k.y - 2 : k.id == 'sb' ? k.y + 6 : k.y - 4, a = sx > 0 ? -.4 : PI + .4; add(new T.TorusGeometry(.6, .12, 6, 14), hole, Math.cos(a) * rb(cy), cy, Math.sin(a) * rb(cy), sg).lookAt(0, cy, 0); cup = grp(sg, Math.cos(a) * (rb(cy) + .15), cy, Math.sin(a) * (rb(cy) + .15)); cup.lookAt(0, cy, 0); add(new T.CylinderGeometry(.82, .82, .35, 16).rotateX(PI / 2), keyM, 0, 0, -.1, cup); holeY.push(cy); }
    else { const s = k.sm ? .45 : .82, x = k.sm ? -.55 : 0; const b = add(new T.CylinderGeometry(s, s * .95, .38, 20).rotateX(PI / 2), pearl, x, k.y, r + 1.05, kg); pearlM = b; add(new T.CylinderGeometry(s + .14, s + .14, .3, 20).rotateX(PI / 2), keyM, x, k.y, r + .84, kg); rod(V(x, k.y, r + .7), V(x + r * .6, k.y, r * .55), .14, keyM, kg, 5);
      const a = .55, cx = Math.cos(a) * (r + .1), cz = Math.sin(a) * (r + .1); if (!k.sm) { add(new T.TorusGeometry(.66 + r * .12, .12, 6, 16), hole, Math.cos(a) * r, k.y, Math.sin(a) * r, sg).lookAt(0, k.y, 0); cup = grp(sg, cx, k.y, cz); cup.lookAt(0, k.y, 0); add(new T.CylinderGeometry(.82 + r * .12, .82 + r * .12, .38, 18).rotateX(PI / 2), keyM, 0, 0, -.12, cup); add(new T.CircleGeometry(.75 + r * .12, 16), pad, 0, 0, .08, cup).rotation.y = PI; holeY.push(k.y); } }
    k.r = r; K[k.id] = { k, g: kg, p: pearlM, cup, base: pearlM.position.clone(), v: 0, want: 0 };
  }
  /* 아래쪽 키 뚜껑(낮은 음 구멍들)과 가드 */
  for (const [x, y, z, s] of [[1.6, 8, 2.4, .9], [5, 2.2, 2.6, 1.05], [8.6, 6, 2.8, 1.1], [10.4, 16, 3.2, 1.15], [11.5, 20.5, 3.5, 1.2]]) { const c = add(new T.CylinderGeometry(s, s, .4, 18).rotateX(PI / 2), keyM, x, y, z, sg); c.lookAt(x * 2, y, z * 3); }
  rod(V(3.2, 10, 3.6), V(10, 18, 4.6), .16, keyM, sg, 5); rod(V(3.2, 10, 3.6), V(1.5, 18, 3.4), .16, keyM, sg, 5);
  for (const y of [49.5, 36, 22.5]) rod(V(.7, y, rb(y) * .7), V(.7, y - 9, rb(y - 9) * .7), .1, keyM, sg, 5);
  /* 공기 기둥 보기(악기 속 구경): 몸통 안에서 빛나는 관 */
  const airM = new T.MeshBasicMaterial({ color: '#ffd77a', transparent: true, opacity: .0, depthWrite: false, blending: T.AdditiveBlending }); const air = add(tube(crv, 120, t => rAt(t) * .6, 12), airM, 0, 0, 0, sg, 0); air.geometry.setDrawRange(0, 0); air.renderOrder = 2;
  const airN = add(tube(nc, 20, t => mix(1.28, .92, t) * .6, 12), airM, 0, 0, 0, sg, 0); airN.renderOrder = 2;
  const S = { g, sg, K, BM, crv, total, air, airN, airM, mp, body, holeY };
  /* 키 누름: 단추가 들어가고 뚜껑이 닫히거나 열린다 */
  S.press = (id, v) => { const q = K[id]; if (q) q.want = v ? 1 : 0; };
  S.tick = dt => { for (const id in K) { const q = K[id]; q.v += (q.want - q.v) * Math.min(1, dt * 30); const k = q.k; if (k.back) q.p.position.z = q.base.z + q.v * .35; else if (k.side) q.p.position.x = q.base.x - k.side * q.v * .3; else q.p.position.z = q.base.z - q.v * .38;
      if (q.cup && !k.back) { const shut = k.open ? q.v : 1 - q.v; q.cup.children.forEach(c => { c.position.z = -.12 + (1 - shut) * .55; c.rotation.x = (1 - shut) * .25; }); } if (k.back && q.cup) q.cup.position.y = 57.8 + q.v * .3; } };
  /* 공기 기둥 길이(0~1): 막힌 구멍까지 */
  S.airTo = (f, on) => { airM.opacity = on ? .55 : 0; const n = air.geometry.index.count, seg = n / 120; air.geometry.setDrawRange(0, Math.floor(clamp(f) * 120) * seg); airN.visible = !!on; };
  S.color = k => { const [c, r, p] = LACQ[k]; brass.color.set(c); brass.roughness = r; BM.bell.material.color.set(c); keyM.color.set(k == 2 ? '#d8b25a' : c); };
  S.glass = on => { for (const m of [brass, BM.bell.material]) { m.transparent = !!on; m.opacity = on ? .28 : 1; m.depthWrite = !on; } };
  return S;
}
/* 구멍 자리(몸통 길이 비율): 위에서부터. 막힌 키 아래 첫 열린 구멍에서 공기 기둥이 끝난다 */
export const HOLE_T = { b1: .17, a2: .225, g3: .285, f4: .43, e5: .49, d6: .55, c: .64 };
