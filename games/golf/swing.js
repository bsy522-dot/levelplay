// 스윙: 자료(11_골프/자료/스윙자세.json)의 P1~P10 자리를 열쇠 자세로 두고 이어 붙인다.
// 몸 각도 → 손 자리(어깨 둘레 원) → 채 각도(채가 지나가는 비스듬한 면) 순서로 정하고, 팔이 닿지 않으면 맞는 순간 근처에선 몸을, 그 밖에선 손을 당긴다
import { T, V, PI, clamp, mix, sm, D2R } from './base.js';
import { HOLE, PALM, GL, handQ, fore } from './golfer.js';
const d2 = D2R, X = V(1, 0, 0), Y = V(0, 1, 0), Zv = V(0, 0, 1), oc = x => 1 - (1 - x) ** 2;
/* 채 종류마다 서는 법: w 발 너비(어깨 너비의 배), bx 공 자리(왼쪽 +), t 가슴 숙임(도), rl 오른쪽으로 기운 척추(도), hk 팔을 내린 길이(팔 길이의 배), hz 손이 앞으로 나간 정도 */
export const ST = { wood: { w: 1.42, bx: .120, t: 37, rl: 11, hk: .965, hz: .16 }, hy: { w: 1.30, bx: .070, t: 39, rl: 9, hk: .965, hz: .14 }, iron: { w: 1.22, bx: .030, t: 41, rl: 7, hk: .965, hz: .13 }, wedge: { w: 1.06, bx: .012, t: 43, rl: 5, hk: .96, hz: .12 }, pt: { w: 1.0, bx: .045, t: 47, rl: 2, hk: .86, hz: .08 } };
/* 열쇠 자세. 몸은 어드레스에서 더하거나 뺀 값(도·칸), ph 손이 어깨 둘레를 돈 각, th 채가 돈 각(0 = 어드레스, -90 = 땅과 나란히), dx·dy·dz 손을 더 옮김,
   kl·kr 무릎이 보는 쪽(x), rh 오른발 뒤꿈치 들기(라디안), ry 오른발 돌기, e0·e1 왼·오른 팔꿈치가 향하는 쪽(땅 기준), lk 고개가 공 → 날아가는 쪽, fd 피니시에서 채가 목 뒤로 넘어감 */
const K0 = { py: 0, cy: 0, pt: 0, ct: 0, pr: 0, cr: 0, px: 0, pz: 0, pH: 0, ph: 0, th: 0, dx: 0, dy: 0, dz: 0, kl: .14, kr: -.14, rh: 0, ry: 0, e0: [.30, -.45, -1], e1: [-.30, -.45, -1], lk: 0, fd: 0 };
const kf = o => ({ ...K0, ...o });
/* 백스윙: P1 어드레스 · P2 테이크어웨이(채가 땅과 나란히) · P3 하프(왼팔이 땅과 나란히, 채는 위로) · P4 톱 */
const BT = [0, .28, .58, 1], BK = [kf({}), kf({ py: -13, cy: -44, ct: -1, cr: -1, px: -.006, pH: .002, ph: -36, th: -91, dz: -.012, kl: .02, kr: -.12 }),
  kf({ py: -28, cy: -71, ct: -2, cr: -2, px: -.010, pH: .002, ph: -79, th: -180, dz: -.035, kl: -.22, kr: -.12, e1: [-.15, -1, -.35] }),
  kf({ py: -44, cy: -92, ct: -3, cr: -3, pr: 2, px: -.012, pH: .001, ph: -118, th: -240, dz: -.045, kl: -.48, kr: -.10, e0: [.35, -.3, -1], e1: [-.05, -1, -.25] })];
/* 맞는 순간(P7): 엉덩이는 이미 과녁 쪽으로 열리고(약 40도) 손은 공보다 앞, 몸무게는 왼발에 */
const IMP = kf({ py: 38, cy: 11, pt: -3, ct: -4, pr: 3, cr: 11, px: .046, pz: .006, pH: -.006, ph: 6, th: -8, kl: .30, kr: .48, rh: .16, ry: .04, e0: [.25, -.6, -1], e1: [-.25, -1, -.55] });
/* 폴로스루: P7 → P8 릴리스(채가 다시 땅과 나란히) → P9(오른팔이 땅과 나란히) → P10 피니시(배꼽이 과녁, 오른발은 발끝으로) */
const FT = [0, .27, .52, 1], FK = [IMP, kf({ py: 56, cy: 50, pt: -8, ct: -12, pr: 3, cr: 8, px: .066, pz: .010, pH: .004, ph: 45, th: 92, kl: .36, kr: .85, rh: .55, ry: .36, e0: [.45, -1, -.15], e1: [-.2, -.5, -1], lk: .28 }),
  kf({ py: 73, cy: 82, pt: -14, ct: -25, pr: 2, cr: 2, px: .082, pz: .018, pH: .016, ph: 90, th: 172, dx: -.05, dz: -.04, kl: .42, kr: 1.05, rh: .95, ry: .78, e0: [.25, -1, .25], e1: [-.5, -.6, .45], lk: .75, fd: .15 }),
  kf({ py: 90, cy: 106, pt: -20, ct: -38, pr: 0, cr: -6, px: .095, pz: .030, pH: .030, ph: 140, th: 255, dx: -.06, dy: .05, dz: -.03, kl: .48, kr: 1.25, rh: 1.12, ry: 1.05, e0: [.15, -1, .1], e1: [-.3, -.5, .6], lk: 1, fd: 1 })];
/* 다운스윙의 순서: 엉덩이가 먼저, 다음 가슴, 다음 팔, 채는 마지막에 풀린다(늦게 풀리는 손목) */
const SEQ = { py: u => sm(0, .70, u), pt: u => sm(0, .8, u), pr: u => sm(0, .7, u), px: u => sm(0, .62, u), pz: u => sm(0, .8, u), pH: u => sm(0, .8, u), kl: u => sm(0, .6, u), kr: u => sm(.1, .9, u), cy: u => sm(.04, .92, u), ct: u => sm(.1, 1, u), cr: u => sm(.05, .9, u), ph: u => sm(0, 1, u) ** 1.08, th: u => sm(.06, 1, u) ** 1.45, rh: u => sm(.5, 1, u), ry: u => sm(.5, 1, u), lk: () => 0, fd: () => 0 };
const NUM = Object.keys(K0).filter(k => typeof K0[k] == 'number'), VEC = ['e0', 'e1'];
/* 열쇠 자세 사이를 매끄럽게(에르미트 곡선) */
const curve = (K, ts, x) => { let i = 0; while (i < ts.length - 2 && x > ts[i + 1]) i++; const t0 = ts[i], t1 = ts[i + 1], f = clamp((x - t0) / (t1 - t0)), a = K[i - 1] || K[i], b = K[i], c = K[i + 1], d = K[i + 2] || K[i + 1], ta = ts[i - 1] ?? t0, td = ts[i + 2] ?? t1, h = t1 - t0, f2 = f * f, f3 = f2 * f;
  const H = (pa, p0, p1, pd) => { const m0 = (p1 - pa) / Math.max(1e-6, t1 - ta) * h, m1 = (pd - p0) / Math.max(1e-6, td - t0) * h; return (2 * f3 - 3 * f2 + 1) * p0 + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * p1 + (f3 - f2) * m1; }, o = {};
  for (const n of NUM) o[n] = H(a[n], b[n], c[n], d[n]); for (const n of VEC) o[n] = [0, 1, 2].map(j => H(a[n][j], b[n][j], c[n][j], d[n][j])); return o; };
const blend = (A, B, s) => { const o = {}; for (const n of NUM) o[n] = mix(A[n], B[n], s(n)); for (const n of VEC) o[n] = [0, 1, 2].map(j => mix(A[n][j], B[n][j], s(n))); return o; };
const tq = new T.Quaternion(), hy_ = V(), t1 = V(), qi = new T.Quaternion(), m4 = new T.Matrix4(), qa = new T.Quaternion();
/* 손 자리에서 손목 자리: 골퍼(golfer.js)가 손을 놓는 방법과 똑같이 */
const fv = V(); let P0_ = null; const wrist = (s, H, D, F, out) => { handQ(s, D, F, tq, hy_, P0_ ? fore(P0_, s > 0 ? 0 : 1, fv) : null); return out.copy(H).addScaledVector(D, GL[s > 0 ? 0 : 1]).sub(t1.copy(HOLE).applyQuaternion(tq)).addScaledVector(hy_, PALM); };
export function swinger(P) {
  const Z = { P }, J = P.J, sd = P.side; P0_ = P.P0; let s, L, A0, B0, D0, c1, th0, C0, h1, r0, hx0, sand = 0;
  const reach = [sd[0].la + sd[0].lb, sd[1].la + sd[1].lb];
  const dirA = (a, n) => n.clone().multiplyScalar(Math.cos(a)).addScaledVector(X, Math.sin(a));
  /* 어드레스 몸(발·무릎·숙임) */
  const base = (o = {}) => { const st = s, w = Math.abs(sd[0].S.x) * st.w + (sand ? .02 : 0), t = st.t * d2; return { px: 0, pH: J.pel.y - (st === ST.pt ? .030 : .046) - (sand ? .012 : 0), pz: J.pel.z - .080, py: 0, pt: t * .52, pr: 0, cy: 0, ct: t, cr: st.rl * d2, hx: 0, hy: 0, hr: 0, H: V(), D: V(0, -1, 0), F: V(1, 0, 0),
    f: [{ x: w, z: sand ? -.025 : 0, yaw: .34 + (sand ? .18 : 0), heel: 0, up: sand ? -.012 : 0 }, { x: -w, z: 0, yaw: -.08 + (sand ? .1 : 0), heel: 0, up: sand ? -.012 : 0 }], kn: [V(.14, 0, 1), V(-.14, 0, 1)], el: null, grip: [1, 1], ...o }; };
  /* 채를 쥐고 공 앞에 선다: 왼 손목은 왼 어깨에서 거의 곧게 떨어지고, 채 머리는 땅에, 공은 채 얼굴 가운데 */
  Z.setup = (c, lie) => { P.setClub(c); sand = lie == 'sand' && c.ty != 'pt' ? 1 : 0; s = ST[c.ty]; L = P.L; const b = base(); A0 = b; const sh = P.probe(b), hang = V(-.30, -1, s.hz).normalize();
    const WL = sh.LS.clone().addScaledVector(hang, reach[0] * s.hk), bx = s.bx + (sand ? .03 : 0); let D = V(0, -.8, .6).normalize(), H = V();
    for (let i = 0; i < 5; i++) { const F = V(1, 0, 0).addScaledVector(D, -D.x).normalize(); handQ(1, D, F, tq, hy_); H.copy(WL).addScaledVector(D, -GL[0]).add(t1.copy(HOLE).applyQuaternion(tq)).addScaledVector(hy_, -PALM); const dx = (bx - .012 - H.x) / L, dy = -H.y / L; D.set(dx, dy, Math.sqrt(Math.max(.02, 1 - dx * dx - dy * dy))); }
    D0 = D.clone(); B0 = H.clone().addScaledVector(D0, L); B0.y = 0; c1 = V(0, D0.y, D0.z).normalize(); th0 = Math.asin(clamp(D0.x, -1, 1)); P.hd.g.rotation.x = Math.acos(-c1.y); P.hd.g.rotation.y = 0;
    Z.ball = V(B0.x + .012, 0, B0.z + (c.ty == 'pt' ? .012 : c.ty == 'wood' || c.ty == 'hy' ? .030 : .034)); Z.c = c; Z.H0 = H.clone(); Z.D0 = D0.clone();
    /* 손이 도는 원: 두 어깨 가운데를 중심으로, 과녁 줄과 어드레스 손을 품은 면 */
    C0 = sh.LS.clone().add(sh.RS).multiplyScalar(.5); C0.z -= .02; const v = H.clone().sub(C0); hx0 = v.x; v.x = 0; r0 = v.length(); h1 = v.normalize(); Z.Pp = null; return Z.ball; };
  const look = (p, hed, Qc, lk) => { /* 공을 끝까지 보고, 친 뒤에는 날아가는 공을 따라 고개를 든다. 목은 가슴에서 80도까지만 돈다 */ const tg = B0.clone().lerp(V(B0.x + 7, 2.4, B0.z), lk), z = tg.sub(hed).normalize(), x = V().crossVectors(Y, z).normalize(), y = V().crossVectors(z, x); m4.makeBasis(x, y, z); const qh = new T.Quaternion().setFromRotationMatrix(m4); qh.multiply(qa.setFromAxisAngle(Zv, -p.cr * .35 * (1 - lk)));
    qi.copy(Qc).invert().multiply(qh); const ang = 2 * Math.acos(clamp(Math.abs(qi.w), 0, 1)), lim = 80 * d2; if (ang > lim) qh.copy(Qc).slerp(qh, lim / ang); const e = new T.Euler().setFromQuaternion(qh, 'YXZ'); p.hx = e.x; p.hy = e.y; p.hr = e.z; };
  /* 열쇠 값 → 자세. w = 채 머리를 공에 붙이는 정도 */
  const build = (k, w, o) => { const p = base(); p.py = k.py * d2; p.cy = k.cy * d2; p.pt += k.pt * d2; p.ct += k.ct * d2; p.pr = k.pr * d2; p.cr += k.cr * d2; p.px += k.px; p.pz += k.pz; p.pH += k.pH;
    p.f[1].heel = k.rh; p.f[1].yaw0 = p.f[1].yaw; p.f[1].yaw += k.ry; p.kn = [V(k.kl, 0, 1), V(k.kr, 0, 1)];
    const th = th0 + k.th * d2; let D = dirA(th, c1), F = dirA(th + PI / 2, c1); if (k.fd > 0) { D.lerp(V(-.72, -.30, .62).normalize(), k.fd).normalize(); F.lerp(V(-.2, .55, -.4), k.fd); }
    if (sand) F.applyAxisAngle(D, -.32 * (1 - sm(0, .5, Math.abs(k.th) / 90) * 0)).normalize(); F.addScaledVector(D, -F.dot(D)).normalize();
    const ph = k.ph * d2, H = C0.clone().addScaledVector(X, hx0).addScaledVector(h1, r0 * Math.cos(ph)).addScaledVector(X, r0 * Math.sin(ph)); H.x += k.dx; H.y += k.dy; H.z += k.dz;
    if (w > 0) H.lerp(B0.clone().addScaledVector(D, -L), w);
    /* 팔이 닿게: 공 근처면 몸이 다가가고, 아니면 손이 어깨 쪽으로 온다 */
    const sh = P.probe(p), LS = sh.LS, RS = sh.RS, W = [V(), V()], mv = V(), bs = V();
    for (let it = 0; it < 3; it++) { wrist(1, H, D, F, W[0]); wrist(-1, H, D, F, W[1]); mv.set(0, 0, 0); let n = 0; [[W[0], LS, reach[0]], [W[1], RS, reach[1]]].forEach(([w_, S, r]) => { const v = w_.clone().sub(S), e = v.length() - r * .972; if (e > 0) { mv.addScaledVector(v.normalize(), -e); n++; } }); if (!n) break;
      H.addScaledVector(mv, 1 - w); bs.addScaledVector(mv, -w); LS.addScaledVector(mv, -w); RS.addScaledVector(mv, -w); }
    p.px += bs.x; p.pH += bs.y; p.pz += bs.z; sh.hed.add(bs);
    qi.copy(sh.Qc).invert(); p.el = [V(...k.e0).normalize().applyQuaternion(qi), V(...k.e1).normalize().applyQuaternion(qi)]; p.cq = null;
    look(p, sh.hed, sh.Qc, Math.max(k.lk, o.look || 0)); p.H.copy(H); p.D.copy(D); p.F.copy(F); p.grip = [1, 1]; return p; };
  /* o: {q} 올리기(0 어드레스 → 1 톱) / {u,top} 내리기(1 = 맞는 순간) / {v,top,end} 친 뒤(1 = 피니시) */
  Z.pose = o => { if (!Z.c) return null; if (Z.c.ty == 'pt') return putt(o); let k, w;
    if (o.q != null) { const q = clamp(o.q); k = curve(BK, BT, q); w = 1 - sm(0, .2, q); }
    else if (o.u != null) { const u = clamp(o.u), A = curve(BK, BT, clamp(o.top)); k = blend(A, IMP, n => SEQ[n] ? SEQ[n](u) : sm(0, 1, u)); w = sm(.80, 1, u); }
    else { const v = clamp(o.v) * clamp(o.end ?? 1); k = curve(FK, FT, v); w = 1 - sm(0, .16, v); }
    return build(k, w, o); };
  /* 퍼팅: 어깨가 시소처럼. 가슴과 두 팔·퍼터가 한 덩어리로 가슴 둘레를 돈다 */
  const putt = o => { const A = o.q != null ? -clamp(o.q) * .40 : o.u != null ? -o.top * .40 * (1 - clamp(o.u) ** 1.6) : o.top * .46 * oc(clamp(o.v)), p = build(K0, 1, o);
    if (!Z.Pp) { const q = P.probe(p); Z.Pp = { O: q.che.clone(), Qc: q.Qc.clone() }; } const { O, Qc } = Z.Pp, R = new T.Quaternion().setFromAxisAngle(Zv, A);
    p.cq = R.clone().multiply(Qc); p.H.sub(O).applyQuaternion(R).add(O); p.D.applyQuaternion(R); p.F.applyQuaternion(R); p.el = [V(.55, -.5, -1).normalize(), V(-.55, -.5, -1).normalize()]; const e = new T.Euler(p.hx, p.hy, p.hr, 'YXZ'); p.hx = e.x; return p; };
  /* 서 있기: 오른손으로 채를 짚고 선다. yay 만세 · aww 아쉬움 · wave 손 흔들기 */
  Z.stand = (t = 0, m = '') => { const p = base({ pH: J.pel.y - .006 + Math.sin(t * 1.9) * .002, pz: J.pel.z, pt: .02, ct: .03, cr: 0, py: 0, cy: 0 }); const w = Math.abs(sd[0].S.x) * .62; p.f = [{ x: w, z: 0, yaw: .22, heel: 0 }, { x: -w, z: 0, yaw: -.22, heel: 0 }]; p.kn = [V(.15, 0, 1), V(-.15, 0, 1)];
    const S0 = sd[0].S, g = V(-Math.abs(S0.x) - .07, J.pel.y - .07, .12), a = V(-.30, 0, .52).normalize(), dl = L - GL[1], dy = -g.y / dl, hz = Math.sqrt(Math.max(0, 1 - dy * dy)); let D = V(a.x * hz, dy, a.z * hz);
    p.D.copy(D); p.H.copy(g).addScaledVector(D, -GL[1]); p.F.set(0, 0, 1); p.fh = [{ p: V(Math.abs(S0.x) + .05, J.pel.y - .085 + Math.sin(t * 1.9) * .003, .04), d: V(-.10, 1, .15) }, null]; p.grip = [.25, 1];
    p.hx = .10 + Math.sin(t * .7) * .03; p.hy = Math.sin(t * .43) * .18; p.hr = 0; p.el = [V(.6, -.6, -.5), V(-.6, -.6, -.5)];
    if (m == 'yay') { const j = Math.abs(Math.sin(t * 5.2)); p.f[0].up = p.f[1].up = j * .045; p.pH += j * .045; p.fh[0] = { p: V(.20, J.nek.y + .27 + j * .045, .07), d: V(.05, -1, 0) }; p.grip = [.1, 1]; const hg = V(-.20, J.nek.y + .25 + j * .045, .08); D = V(-.15, 1, .05).normalize(); p.D.copy(D); p.H.copy(hg).addScaledVector(D, -GL[1]); p.F.set(0, 0, 1); p.el = [V(.9, -.3, -.2), V(-.9, -.3, -.2)]; p.hx = -.22; p.hy = 0; }
    if (m == 'aww') { p.hx = .42; p.ct = .18; p.pt = .05; p.fh[0] = { p: V(.10, J.pel.y + .02, .14), d: V(-.3, 1, .3) }; }
    if (m == 'wave') { p.fh[0] = { p: V(.30 + Math.sin(t * 7) * .05, J.nek.y + .12, .10), d: V(Math.sin(t * 7) * .35, -1, 0) }; p.el[0] = V(.9, -.5, -.3); p.grip = [0, 1]; }
    return p; };
  return Z;
}
