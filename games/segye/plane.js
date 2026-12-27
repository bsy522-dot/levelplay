// 탈것: 둥근 장난감 비행기(코 = +x, 위 = +y, 날개 = ±z, 길이 1)와 줄무늬 열기구(높이 1.6)
import { T, V, C, PI, merge, paint, lathe, std } from './base.js';
export const LIV = [{ id: 'red', nm: '빨강', a: '#e2543b', b: '#fbf7ec' }, { id: 'sky', nm: '하늘색', a: '#3d97cf', b: '#fbf7ec' }, { id: 'grn', nm: '초록', a: '#2c8a6b', b: '#f6e7bd' }, { id: 'gold', nm: '노랑', a: '#e8a92c', b: '#fbf7ec' }, { id: 'navy', nm: '남색', a: '#2b4a7a', b: '#f2d37a' }];
const E = (x, y, z, a, b, c, col, n = 20) => paint(new T.SphereGeometry(1, n, Math.round(n * .65)).scale(a, b, c).translate(x, y, z), col);
export const makePlane = () => {
  const G = new T.Group(), body = std('#e2543b', .42, 0), deco = std('#fff', .5, 0, { vertexColors: true });
  const fus = lathe([[0, -.5], [.03, -.485], [.055, -.43], [.085, -.25], [.108, -.05], [.116, .14], [.112, .27], [.098, .37], [.074, .445], [.042, .49], [0, .5]], 28).rotateZ(-PI / 2);
  const fin = merge([E(-.4, .1, 0, .1, .14, .014, '#fff'), E(-.41, .015, 0, .075, .012, .21, '#fff')]);
  const bm = new T.Mesh(merge([fus, fin]), body); bm.castShadow = true; G.add(bm);
  const cream = '#fbf7ec', glass = '#9fd3ea', dark = '#2d3a44';
  const parts = [E(.02, -.012, 0, .15, .02, .54, cream, 24), E(.13, .085, 0, .12, .07, .075, glass), E(-.08, .05, 0, .2, .028, .119, cream).scale(1, 1, 1), // 날개·창·띠
    E(.53, 0, 0, .05, .045, .045, cream), E(-.41, .17, 0, .03, .03, .016, '#e7ae37')];
  for (const s of [-1, 1]) parts.push(new T.CylinderGeometry(.008, .008, .12, 6).translate(.08, -.07, s * .12), paint(new T.CylinderGeometry(.04, .04, .03, 14).rotateX(PI / 2).translate(.08, -.13, s * .12), dark), E(0, -.01, s * .5, .05, .022, .03, '#fff'));
  parts.push(new T.CylinderGeometry(.006, .006, .06, 6).translate(-.4, -.06, 0), paint(new T.CylinderGeometry(.018, .018, .015, 10).rotateX(PI / 2).translate(-.4, -.09, 0), dark));
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) parts.push(E(-.03 - i * .09, .045, s * .1, .022, .022, .008, glass, 10));
  const dm = new T.Mesh(merge(parts), deco); dm.castShadow = true; G.add(dm);
  const prop = new T.Mesh(merge([E(0, 0, 0, .012, .2, .034, dark, 12), E(0, 0, 0, .012, .034, .2, dark, 12)]), std('#fff', .5, 0, { vertexColors: true })); prop.position.x = .57; G.add(prop);
  const P = { G, prop, spin: 30, set(l) { body.color.set(l.a); }, draw(dt) { prop.rotation.x += dt * P.spin; } };
  return P;
};
/* 열기구: 위가 넓은 풍선에 세로 줄무늬, 아래 바구니와 버너 불 */
export const makeBalloon = () => {
  const G = new T.Group(), cols = ['#e2543b', '#fbf7ec', '#e7ae37', '#2c8a6b', '#fbf7ec', '#3d97cf'].map(c => C(c));
  const env = lathe([[0, .02], [.05, .03], [.14, .1], [.3, .32], [.44, .62], [.5, .9], [.48, 1.14], [.4, 1.34], [.26, 1.48], [.1, 1.54], [0, 1.555]], 36); env.translate(0, .2, 0);
  const p = env.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = (Math.atan2(p.getZ(i), p.getX(i)) / (2 * PI) + 1) % 1, k = cols[Math.floor(a * 12 + .5) % 12 % cols.length]; c.set([k.r, k.g, k.b], i * 3); } env.setAttribute('color', new T.BufferAttribute(c, 3));
  const m = new T.Mesh(env, std('#fff', .6, 0, { vertexColors: true })); m.castShadow = true; G.add(m);
  const bits = [paint(new T.BoxGeometry(.2, .14, .2).translate(0, -.12, 0), '#a2733f'), paint(new T.BoxGeometry(.22, .025, .22).translate(0, -.05, 0), '#7a5228'), paint(new T.CylinderGeometry(.04, .05, .06, 10).translate(0, .1, 0), '#5c6670')];
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = V(x * .09, -.05, z * .09), b = V(x * .13, .24, z * .13), d = b.clone().sub(a); bits.push(paint(new T.CylinderGeometry(.005, .005, d.length(), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), '#6b5a44')); }
  const bk = new T.Mesh(merge(bits), std('#fff', .8, 0, { vertexColors: true })); bk.castShadow = true; G.add(bk);
  const fire = new T.Mesh(new T.ConeGeometry(.045, .16, 10).translate(0, .2, 0), new T.MeshBasicMaterial({ color: '#ffb23a', transparent: true, opacity: .9 })); fire.visible = false; G.add(fire);
  return { G, fire, set() { }, draw(dt) { if (fire.visible) fire.scale.setScalar(.8 + Math.random() * .5); } };
};
