// 골프 치는 사람: 문명진화의 실제 사람 몸(saram.js)에 골프 옷·모자·장갑을 입히고, swing.js 가 낸 자세를 뼈 자리로 옮긴다.
// 몸 좌표(G 기준): 공을 보고 서면 앞 = +z, 왼쪽(치는 쪽) = +x, 위 = +y. 어른 몸은 키 1.36칸이고 G 를 k 배로 키운다
import { T, V, C, PI, TAU, R, clamp, mix, add, warp, lathe, std } from './base.js';
import { person, peopleReady, WEAR, wr, toy } from '../munmyeong/doll.js';
import { headG } from './clubs.js';
import { RIG } from '../_common/folk/rig.js';
export { peopleReady };
const Y = V(0, 1, 0), Z = V(0, 0, 1), E = new T.Euler(), q1 = new T.Quaternion(), m4 = new T.Matrix4();

/* 여섯 사람. top 셔츠 · kara 깃 · stripe 가슴 줄 · low 바지(치마) · cap 모자(visor 면 챙만) · glove 왼손 장갑 */
export const LOOKS = {
  kong: { n: '콩이', kind: 'girl', style: 'back', hair: '#3a2218', seed: 2, k: .97, top: '#ff8fa8', stripe: '#ffffff', kara: '#ffffff', low: '#ffffff', hem: '#ff8fa8', skirt: 1, cap: '#ffffff', capB: '#ff7d9c', visor: 1, shoe: '#ffffff', sole: '#ff8fa8' },
  pat: { n: '팥이', kind: 'boy', style: 'short', hair: '#2f1f18', seed: 3, k: 1.0, top: '#ffc83d', kara: '#3b6fd0', low: '#34548c', cap: '#3b6fd0', capB: '#ffc83d', shoe: '#ffffff', sole: '#3b6fd0' },
  mom: { n: '엄마', kind: 'woman', style: 'back', hair: '#4a2c1e', seed: 8, k: 1.17, top: '#ffffff', kara: '#2f8f86', low: '#2f8f86', hem: '#ffffff', skirt: 1, cap: '#ffffff', capB: '#7cc7b8', visor: 1, shoe: '#ffffff', sole: '#2f8f86' },
  dad: { n: '아빠', kind: 'man', style: 'short', hair: '#2a1c16', seed: 5, blush: '#e8806c', k: 1.27, top: '#2f7f5a', kara: '#ffffff', low: '#e9dfc6', cap: '#fdfbf3', capB: '#2f7f5a', shoe: '#ffffff', sole: '#6d4a34' },
  gma: { n: '할머니', kind: 'granny', style: 'bun', hair: '#c9c6c2', tip: '#e4e1dc', seed: 12, blush: '#f0a090', k: 1.12, top: '#b99ae0', kara: '#ffffff', low: '#f4efe6', cap: '#f7f2ff', capB: '#b99ae0', visor: 1, shoe: '#ffffff', sole: '#b99ae0' },
  gpa: { n: '할아버지', kind: 'gramps', style: 'short', hair: '#d8d6d2', seed: 14, beard: 1, k: 1.21, top: '#d8574a', stripe: '#ffffff', kara: '#ffffff', low: '#4a4f58', cap: '#4a4f58', capB: '#d8574a', shoe: '#2f2a28', sole: '#ffffff' },
};
/* 골프 옷: 반소매 피케 셔츠(티에 깃과 단추 줄을 단다, 할머니·할아버지는 깃 달린 긴소매)·긴 바지나 주름치마·운동화 */
const SHORT = { girl: 1, boy: 1, woman: 1, man: 1 };
const wearOf = o => { const key = 'golf_' + [o.kind, o.top, o.stripe, o.low, o.kara, o.shoe, o.sole, o.hem].join('_'); WEAR[key] ||= { m: wr({ top: o.top, low: o.low, stripe: o.stripe || null, shirt: o.kara, hem: o.skirt ? o.hem : null }), cut: [SHORT[o.kind] ? 'tee' : 'shirt', o.skirt ? 'skirt' : 'pants', 'sneak'], kara: 1, shoe: o.shoe, sole: o.sole, pants: o.low }; return key; };

/* 모자: 사람 몸의 실제 머리 치수(뼈 자료 RIG: 머리 너비 hw, 앞뒤 hz, 정수리 top, 눈 eyeL)로 만든다.
   야구 모자 = 머리를 감싸는 둥근 크라운(여섯 조각 솔기·꼭지 단추) + 앞 챙. 선캡 = 이마 띠 + 챙(정수리는 열림, 머리카락이 보인다) */
const hat = (P0, o) => { const R = RIG[P0.kind], h = R.hw * 1.12 / .252, ky = P0.hd.scale.y, zc = (R.hz[0] + R.hz[1]) / 2, oy = R.cen[1] - .2 * h + .006, oz = R.cen[2]; /* 머리 묶음의 원점·크기(saram.js 와 같은 셈) */
  const g = new T.Group(); g.scale.setScalar(1 / h); g.position.set(0, -oy / h, -oz / h); P0.head.add(g); const c = new T.Group(); g.add(c);
  const by = R.eyeL[1] + .040, a = R.hw + .011, d = (R.hz[1] - R.hz[0]) / 2 + .010, b = R.top - by + .010; c.position.set(0, by, zc - .004); c.rotation.x = -.20;
  const cm = toy(o.cap, { side: 2 }), bm = toy(o.capB, { side: 2 }), sh = m => { m.castShadow = true; return m; };
  if (!o.visor) { sh(add(new T.SphereGeometry(1, 40, 18, 0, TAU, 0, PI * .5).scale(a, b, d), cm, 0, -.003, 0, c)); add(new T.SphereGeometry(.0075, 12, 8).scale(1, .55, 1), bm, 0, b - .003, 0, c);
    for (let i = 0; i < 6; i++) { const L = [], q = (i + .5) / 6 * TAU; for (let j = 0; j <= 10; j++) { const t = j / 10 * PI / 2; L.push(V(Math.sin(q) * Math.cos(t) * a * 1.004, Math.sin(t) * b * 1.004 - .003, Math.cos(q) * Math.cos(t) * d * 1.004)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(L), 16, .0009, 4), toy(C(o.cap).multiplyScalar(.82)), 0, 0, 0, c); } }
  else { sh(add(new T.CylinderGeometry(1, 1, .028, 44, 1, true).scale(a, 1, d), cm, 0, .009, 0, c)); for (const y of [-.005, .023]) add(new T.TorusGeometry(1, .0018, 5, 44).rotateX(PI / 2).scale(a, 1, d), bm, 0, y, 0, c); }
  /* 챙: 앞쪽 반원, 가운데가 살짝 내려앉게 굽는다 */ const n = 24, P = [], ix = []; for (let i = 0; i <= n; i++) { const t = -PI / 2 + PI * i / n, s = Math.sin(t), k = Math.cos(t); for (const r of [0, 1]) { const ex = r ? .068 * k ** .8 : 0, x = s * (a + (r ? .004 : 0)), z = k * d + ex + (r ? .003 : -.002), y = -.004 - r * (.010 + .012 * k * k) - r * .02 * s * s * 0; P.push(V(x, y, z)); } if (i) { const q = (i - 1) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const bg = new T.BufferGeometry().setFromPoints(P); bg.setIndex(ix); bg.computeVertexNormals(); sh(add(bg, bm, 0, 0, 0, c));
  P0.hatAt(o.visor ? null : (by + .002 - R.cen[1] - .02) / (h * ky) + .2); return g; };
/* 반소매 티의 목둘레(한 면에만 붙은 모서리)를 찾아 그 둘레에 접힌 깃을 두르고, 앞가슴에 단추 줄을 붙인다. 가슴뼈를 따라 움직인다 */
const polo = (P0, c) => { const W = P0.worn()[0]; if (!W) return; const g = W.geometry, A = g.attributes.position.array, I = g.index && g.index.array; if (!I) return; const J = P0.J, cz = J.nek.z, E = new Map(), K = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a;
  for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const k = K(I[i + j], I[i + (j + 1) % 3]); E.set(k, (E.get(k) || 0) + 1); }
  const pt = []; for (const [k, n] of E) if (n == 1) for (const v of [Math.floor(k / 1e6), k % 1e6]) { const x = A[v * 3], y = A[v * 3 + 1], z = A[v * 3 + 2]; if (y > J.cla.y - .06 && Math.abs(x) < .105) pt.push([Math.atan2(x, z - cz), x, y, z]); } if (pt.length < 8) return; pt.sort((a, b) => a[0] - b[0]);
  const at = f => { let i = pt.findIndex(q => q[0] >= f); if (i < 0) i = pt.length; const a = pt[(i - 1 + pt.length) % pt.length], b = pt[i % pt.length], d = ((b[0] - a[0]) + 2 * PI) % (2 * PI) || 1, t = (((f - a[0]) + 2 * PI) % (2 * PI)) / d; return V(mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)); };
  const n = 44, gap = .24, P = [], ix = []; for (let i = 0; i <= n; i++) { const f = gap + (2 * PI - 2 * gap) * i / n, p = at(f > PI ? f - 2 * PI : f), r = V(p.x, 0, p.z - cz).normalize(), up = V(0, 1, 0), tp = 1 - .35 * Math.max(0, Math.cos(f)) ** 6, a = p.clone().addScaledVector(r, -.002), b = p.clone().addScaledVector(up, .017 * tp).addScaledVector(r, -.001), e = p.clone().addScaledVector(r, .030 * tp + .004).addScaledVector(up, -.004); P.push(a, b, e); if (i) { const o = (i - 1) * 3; for (const [u, v] of [[0, 1], [1, 2]]) ix.push(o + u, o + v, o + 3 + u, o + v, o + 3 + v, o + 3 + u); } }
  const cg = new T.BufferGeometry().setFromPoints(P); cg.setIndex(ix); cg.computeVertexNormals(); const m = add(cg, toy(c, { side: 2 }), 0, 0, 0, P0.chest); m.castShadow = true;
  /* 단추 줄: 앞 가운데 티 표면을 따라 */ const fy = at(0).y, col = []; for (let i = 0; i < A.length; i += 3) if (Math.abs(A[i]) < .014 && A[i + 1] < fy && A[i + 1] > fy - .09 && A[i + 2] > cz) col.push([A[i + 1], A[i + 2]]); if (col.length < 3) return;
  let zl = null; const zf = y => { let z = -9; for (let r = .012; z < -8 && r < .05; r += .012) for (const q of col) if (Math.abs(q[0] - y) < r) z = Math.max(z, q[1]); if (z < -8) z = zl ?? cz + .08; zl = z; return z; }, L = [], ex = [], y0 = fy + .004, y1 = fy - .068; for (let i = 0; i <= 6; i++) { const y = mix(y0, y1, i / 6), z = zf(y) + .0022; L.push(V(-.011, y, z), V(.011, y, z)); if (i) ex.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }
  const pg = new T.BufferGeometry().setFromPoints(L); pg.setIndex(ex); pg.computeVertexNormals(); add(pg, toy(C(P0.topC || '#fff').multiplyScalar(.9), { side: 2 }), 0, 0, 0, P0.chest);
  for (const t of [.3, .62]) { const y = mix(y0, y1, t); add(new T.SphereGeometry(.0042, 10, 6).scale(1, 1, .45), toy('#f4f2ea'), 0, y, zf(y) + .0035, P0.chest); } };
/* 셰이더 덧대기: 이미 만든 재질의 onBeforeCompile 뒤에 한 줄을 더한다 */
const more = (m, key, f) => { const o = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { o.call(m, s, r); f(s); }; m.customProgramCacheKey = () => 'golf' + key; m.needsUpdate = true; return m; };
/* 왼손 장갑: 쉰 자리에서 x>0 인 손(왼손)의 손목 너머만 흰 가죽으로 */
const glove = (P0, c) => { const h = P0.parts.hand; if (!h) return; const sd = P0.side[0], A = V().subVectors(sd.R, sd.E).normalize(), m0 = h.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; h.material = more(m, 'glv', s => { s.uniforms.glv = { value: C(c) }; s.uniforms.gR = { value: sd.R.clone() }; s.uniforms.gA = { value: A }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 glv,gR,gA;').replace('#include <alphamap_fragment>', 'float gv=rp.x>0.?smoothstep(-.016,-.008,dot(rp-gR,gA)):0.; diffuseColor.rgb=mix(diffuseColor.rgb,glv*(.93+.07*ns(rp*vec3(380.))),gv);\n#include <alphamap_fragment>').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,gv);'); }); };
/* 쥔 손: 주먹 구멍은 손 자리에서 (0,-.04,0) 쯤, 구멍 축은 손의 x(엄지 쪽: 왼손 -x, 오른손 +x 가 채 머리를 본다).
   골프 쥐기는 채가 손가락을 비스듬히 지나간다: 손등 쪽은 팔뚝이 오는 쪽을 따르고, 손 길이 방향과 채 사이를 al(6~45도)만큼 비스듬히 둬 손목이 꺾여 보이지 않게 한다 */ const KL = 1.07;
export const HOLE = V(0, -.040, -.004), PALM = .030, GL = [.050, .116], AL = [.10, .78];
const hx = V(), hy = V(), hz = V(), u_ = V();
/* s: +1 왼손, -1 오른손. D 채 방향(손잡이 → 머리), F 채 얼굴이 보는 쪽(팔뚝을 모를 때만), fa 팔꿈치 → 손목. 돌려주는 값 = 손 방향(쿼터니언), wy 에 손목 쪽 */
export const handQ = (s, D, F, out, wy, fa) => { let ok = 0; if (fa && fa.lengthSq() > .5) { u_.copy(fa).negate().addScaledVector(D, fa.dot(D)); ok = u_.lengthSq() > .01; }
  if (!ok) { u_.copy(F).addScaledVector(D, -F.dot(D)).normalize(); u_.crossVectors(D, u_); }
  u_.normalize(); const be = fa && ok ? Math.acos(clamp(fa.dot(D), -1, 1)) : PI / 2 - .5, al = clamp(PI / 2 - be, AL[0], AL[1]), c = Math.cos(al), n = Math.sin(al);
  hy.copy(D).multiplyScalar(-n).addScaledVector(u_, c); hx.copy(D).multiplyScalar(-s * c).addScaledVector(u_, -s * n); hz.crossVectors(hx, hy); m4.makeBasis(hx, hy, hz); out.setFromRotationMatrix(m4); if (wy) wy.copy(hy); return out; };
/* 팔뚝 방향(바로 앞 그림의 뼈 자리에서) */
export const fore = (P0, i, out) => { const N = P0.N; out.subVectors(N.R[i], N.E[i]); const l = out.length(); return l > .05 ? out.multiplyScalar(1 / l) : out.set(0, 0, 0); };

export function golfer(o0) {
  const o = { skin: '#ffc59c', ...o0 }, P0 = person({ kind: o.kind, wear: wearOf(o), skin: o.skin, hair: o.hair, tip: o.tip, style: o.style, seed: o.seed, beard: o.beard, blush: o.blush, k: 1 }), G = P0.G;
  P0.body.position.set(0, 0, 0); P0.body.quaternion.identity(); const qa = new T.Quaternion(); P0.free3 = { pel: qa.clone(), che: qa.clone(), head: qa.clone(), at: V(0, P0.J.pel.y, P0.J.pel.z) }; G.rotation.order = 'YXZ';
  if (o.cap) hat(P0, o); P0.ready.then(() => glove(P0, o.glove || '#fbfbf7')); P0.topC = o.top; const ok = peopleReady().then(() => { if (SHORT[o.kind]) polo(P0, o.kara || '#fff'); P.ok = 1; });
  const club = new T.Group(); G.add(club); const P = { G, P0, o, club, k: o.k || 1, look: null, mood: 'calm', pose: null, ck: null, ok: 0, ready: ok, J: P0.J, side: P0.side };
  P.setClub = c => { if (P.ck == c.k) return; P.ck = c.k; club.clear(); P.c = c; const L = c.len * KL; P.L = L; const h = headG(c); add(new T.CylinderGeometry(.0068, .0044, L - .16, 10).translate(0, -(L - .16) / 2 - .14, 0), std('#dfe4ea', .24, .9), 0, 0, 0, club); add(lathe([[0, .012], [.0128, .010], [.0135, 0], [.0120, -.10], [.0094, -.185], [0, -.186]], 18), toy('#25272d'), 0, 0, 0, club); add(new T.TorusGeometry(.0122, .0022, 6, 16).rotateX(PI / 2), toy(o.capB || '#fff'), 0, -.03, 0, club); h.position.set(0, -L, 0); club.add(h); P.hd = h; club.traverse(m => { if (m.isMesh) m.castShadow = true; }); };
  G.scale.setScalar(P.k);
  /* 팔 길이: 어깨에서 손목까지 */
  P.reach = [0, 1].map(i => { const d = P0.side[i]; return d.la + d.lb; });
  /* 몸통 각: 등뼈 둘레로 돌고(yaw) → 앞으로 숙이고(tilt) → 옆으로 기운다(roll) */
  const rot = (y, t, r, q) => q.setFromEuler(E.set(t, 0, r, 'ZXY')).multiply(q1.setFromAxisAngle(Y, y));
  const Qp = new T.Quaternion(), Qc = new T.Quaternion(), Qh = new T.Quaternion(), at = V(), tq = new T.Quaternion();
  /* 몸만 놓고 어깨 자리를 잰다 */
  P.body = p => { rot(p.py, p.pt, p.pr || 0, Qp); if (p.cq) Qc.copy(p.cq); else rot(p.cy, p.ct, p.cr || 0, Qc); Qh.setFromEuler(E.set(p.hx || 0, p.hy || 0, p.hr || 0, 'YXZ')); at.set(p.px, p.pH, p.pz); const f = P0.free3; f.pel.copy(Qp); f.che.copy(Qc); f.head.copy(Qh); f.at.copy(at); P0.head.quaternion.copy(Qh); };
  P.probe = p => { P.body(p); P0.solve(); return { LS: P0.N.S[0].clone(), RS: P0.N.S[1].clone(), che: P0.N.che.clone(), hed: P0.N.hed.clone(), Qc: Qc.clone() }; };
  const fq = new T.Quaternion(), fa = V(), fb = V(), b0 = V(), fv = V();
  /* 발: 뒤꿈치를 들거나 돌려도 앞꿈치(발 볼)는 땅의 그 자리에 머문다 */
  const foot = (q, f, i) => { const d = q.d, gy = P.gy ? P.gy(f.x, f.z) : 0; fq.setFromEuler(E.set(f.heel || 0, f.yaw, 0, 'YXZ')); q1.setFromEuler(E.set(0, f.yaw0 ?? f.yaw, 0, 'YXZ')); const dB = fb.subVectors(d.B, d.A); b0.set(0, d.A.y, 0).applyQuaternion(q1).add(fa.copy(dB).applyQuaternion(q1)); b0.x += f.x; b0.z += f.z; b0.y += gy; const px = Math.max(0, f.heel || 0);
    q.h.quaternion.copy(fq); q.h.position.copy(b0).sub(fa.set(0, d.A.y, 0).applyQuaternion(fq)).sub(fb.copy(dB).applyQuaternion(fq)); q.h.position.y -= Math.sin(px) * d.bl - (f.up || 0); void i; };
  P.apply = p => { P.pose = p; P.body(p);
    if (p.H) { club.visible = !p.noClub; club.position.copy(p.H); const dn = V().copy(p.D).normalize(), fx = V().copy(p.F); fx.addScaledVector(dn, -fx.dot(dn)).normalize(); m4.makeBasis(fx, dn.clone().negate(), V().crossVectors(fx, dn.clone().negate())); club.quaternion.setFromRotationMatrix(m4); }
    for (const q of P0.arm) { const i = q.s > 0 ? 0 : 1, fh = p.fh && p.fh[i]; if (fh) { q.free = fh.free ?? .7; q.h.quaternion.setFromUnitVectors(Y, V().copy(fh.d || Y).normalize()); q.h.position.copy(fh.p); } else if (p.H) { q.free = 0; const dn = V().copy(p.D).normalize(); handQ(q.s, dn, p.F, tq, null, fore(P0, i, fv)); q.h.quaternion.copy(tq); q.h.position.copy(p.H).addScaledVector(dn, GL[i]).sub(V().copy(HOLE).applyQuaternion(tq)); } if (p.el && p.el[i]) q.pl.copy(p.el[i]); }
    P0.leg.forEach(q => { const i = q.s > 0 ? 0 : 1, f = p.f[i]; foot(q, f, i); if (p.kn && p.kn[i]) q.pl.copy(p.kn[i]); });
    P.grip = p.grip || [1, 1]; /* 그리기 전에 뼈를 한 번 풀어 두어야 모자·깃이 한 장 늦게 따라오지 않는다 */ P0.solve(); };
  P.tick = dt => { P0.mood = P.mood; P0.feel(dt); const g = P.grip || [1, 1]; P0.setGrip(g[0], g[1]); };
  P.show = v => { G.visible = !!v; }; return P;
}
