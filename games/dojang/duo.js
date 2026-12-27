// 두 사람 자세 틀: 기술마다 '몇 초에 골반·가슴·머리·손·발이 어디'만 적으면 사이를 부드럽게 잇는다.
//  나(0) = 메치는 사람, 처음에 +z 를 본다(오른쪽이 -x). 상대(1) = 받는 사람, -z 를 본다(오른쪽이 +x).
//  칸: p 골반 자리[x,y,z] · r 골반 방향[좌우돌기, 숙임, 기울임](도) · c 가슴이 골반에서 더 돈 각 · h 머리가 가슴에서 더 돈 각
//      L·R 왼·오른손 [어디, x,y,z] · l·f 왼·오른발 [어디, …] · eL·eR 팔꿈치 쪽(가슴 기준) · kl·kr 무릎 쪽(골반 기준) · gL·gR 주먹 쥠 0~1 · mood 표정
//  손이 닿는 '어디': w 매트 위 자리 · c 내 가슴 기준 · p 내 골반 기준 · 상대 몸은 아래 SPOT 이름(앞에 m 을 붙이면 내 몸)
//  발: w = [x, 든 높이, z, 발끝 방향, 뒤꿈치 들기, 옆으로 기울이기] · p = 내 골반 기준 발목 자리[x,y,z, 발등 펴기] · 상대 몸 이름 = 발목이 그 자리에
import { T, V, D, clamp, PI } from './base.js';
import { person } from '../munmyeong/saram.js';

const v1 = V(), v2 = V(), v3 = V(), v4 = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ'), mt = new T.Matrix4(), Y = V(0, 1, 0);
const EQ = (a, out) => out.setFromEuler(eu.set((a[1] || 0) * D, (a[0] || 0) * D, (a[2] || 0) * D, 'YXZ'));
/* 뼈 번호: 0 골반 1 배 2 가슴 3 목 4 머리, 왼팔 5~8, 왼다리 9~12, 오른쪽은 +8 */
const SPOT = {
  sl: [0, 'arm', .10, .045], sr: [1, 'arm', .10, .045],          // 소매(팔꿈치 바깥)
  wl: [0, 'fore', .86, .0], wr: [1, 'fore', .86, .0],             // 손목
  ll: [2, .062, .115, .118], lr: [2, -.062, .115, .118],          // 앞깃
  cb: [2, 0, .235, -.045], bk: [2, 0, .06, -.135], bb: [1, 0, .02, -.135], bf: [1, 0, .01, .125], bl: [1, .150, .0, 0], br: [1, -.150, .0, 0],
  nk: [3, 0, .03, 0], hd: [4, 0, .06, 0], al: [0, 'shin', .92, 0], ar: [1, 'shin', .92, 0], cl: [0, 'shin', .55, 0], cr: [1, 'shin', .55, 0], kl: [0, 'shin', .0, 0], kr: [1, 'shin', .0, 0], tl: [0, 'thigh', .5, 0], tr: [1, 'thigh', .5, 0],
  cg: [2, 0, 0, 0], pg: [0, 0, 0, 0, 1],
};
const JT = ['pel', 'abd', 'che', 'nek', 'hed'];
/* 몸의 이름난 자리 → 자리. add(더 가는 만큼)는 그 뼈 방향 */
function spot(f, n, a, out) { const s = SPOT[n], N = f.P.N, Q = f.P.Q; if (typeof s[1] == 'string') { const i = s[0], o = i ? 8 : 0, k = s[1], [A, B, b] = k == 'arm' ? [N.E[i], N.R[i], 7 + o] : k == 'fore' ? [N.E[i], N.R[i], 7 + o] : k == 'shin' ? [N.K[i], N.A[i], 10 + o] : [N.H[i], N.K[i], 9 + o]; out.lerpVectors(A, B, s[2]); if (s[3]) { v4.set((i ? -1 : 1), 0, 0).applyQuaternion(Q[2]); out.addScaledVector(v4, s[3]); } if (a) out.add(v4.set(a[0] || 0, a[1] || 0, a[2] || 0).applyQuaternion(k == 'arm' || k == 'fore' ? Q[2] : Q[b])); return out; }
  const b = s[4] ? 0 : s[0]; return out.set(s[1] + (a?.[0] || 0), s[2] + (a?.[1] || 0), s[3] + (a?.[2] || 0)).applyQuaternion(Q[b]).add(N[JT[b]]); }

/* 숫자 줄 잇기: 넘치지 않는 부드러운 곡선(PCHIP). K = [[t, 값배열, 꼬리표], …] */
const slope = (K, i, j) => { const n = K.length; if (i <= 0 || i >= n - 1) return 0; const a = K[i - 1], b = K[i], c = K[i + 1], h0 = b[0] - a[0], h1 = c[0] - b[0], d0 = ((b[1][j] || 0) - (a[1][j] || 0)) / h0, d1 = ((c[1][j] || 0) - (b[1][j] || 0)) / h1; if (d0 * d1 <= 0) return 0; const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / d0 + w2 / d1); };
const seek = (K, t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; return i; };
const num = (K, t, out) => { const n = K[0][1].length; if (K.length < 2 || t <= K[0][0]) { for (let j = 0; j < n; j++) out[j] = K[0][1][j]; return out; } const e = K[K.length - 1]; if (t >= e[0]) { for (let j = 0; j < n; j++) out[j] = e[1][j]; return out; } const i = seek(K, t), a = K[i], b = K[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u; for (let j = 0; j < n; j++) { const m0 = slope(K, i, j) * h, m1 = slope(K, i + 1, j) * h; out[j] = (2 * u3 - 3 * u2 + 1) * (a[1][j] || 0) + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * (b[1][j] || 0) + (u3 - u2) * m1; } return out; };
const mixK = (K, t) => { if (t <= K[0][0]) return [K[0][1], K[0][1], 0, 0]; const e = K[K.length - 1]; if (t >= e[0]) return [e[1], e[1], 0, K.length - 1]; const i = seek(K, t), u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return [K[i][1], K[i + 1][1], u * u * (3 - 2 * u), i]; };

/* 기술 하나를 칸별 줄로 풀어 둔다 */
const NUMS = ['p', 'r', 'c', 'h', 'eL', 'eR', 'kl', 'kr', 'gL', 'gR'], ANC = ['L', 'R', 'l', 'f'];
export function compile(m) { const out = { ...m, T: [{}, {}], len: m.len || m.k[m.k.length - 1].t }; for (const [w, n] of [[0, 'me'], [1, 'op']]) { const tr = out.T[w]; for (const k of m.k) { const o = k[n]; if (!o) continue; for (const q in o) { const v = o[q]; (tr[q] ||= []).push([k.t, NUMS.includes(q) && !Array.isArray(v) ? [v] : v]); } } } return out; }

export class Fighter {
  constructor(o) { this.P = person(o); this.P.free3 = { pel: new T.Quaternion(), che: new T.Quaternion(), head: new T.Quaternion(), at: V(0, .76, 0) }; this.P.body.position.set(0, 0, 0); this.P.body.rotation.set(0, 0, 0); this.P.fly = 0; this.n = { p: [], r: [], c: [], h: [] }; for (const q of this.P.arm) { q.free = 0; q.h.position.set(q.s * .2, .8, .1); } for (const q of this.P.leg) { q.h.position.set(q.s * .1, 0, 0); q.pl.set(0, 0, 1); } this.g = [.3, .3]; this.fs = [0, 0]; this.fix = 0; }
  trunk(t, tr, opp) { const f = this.P.free3, n = this.n; EQ(num(tr.r, t, n.r), f.pel); f.che.copy(f.pel).multiply(EQ(num(tr.c, t, n.c), q1)); f.head.copy(f.che).multiply(EQ(num(tr.h, t, n.h), q1)); const a = num(tr.p, t, n.p); f.at.set(a[0], a[1], a[2]); if (tr.o) { const o = num(tr.o, t, this.no ||= []); f.at.x += o[0]; f.at.y += o[1]; f.at.z += o[2]; } }
  /* 몸통이 매트를 파고들지 않게 들어 올린다 */
  floor() { const N = this.P.N, m = Math.max(.105 - N.pel.y, .115 - N.che.y, .098 - (N.hed.y + this.up(4, .06)), .10 - N.nek.y - .02, 0); this.fix = m; if (m > 0) { this.P.free3.at.y += m; this.P.solve(); } }
  up(b, k) { return v4.set(0, k, .02).applyQuaternion(this.P.Q[b]).y; }
  at(a, opp, out) { const k = a[0], N = this.P.N, Q = this.P.Q; if (k == 'w') return out.set(a[1], a[2], a[3]); if (k == 'c') return out.set(a[1], a[2], a[3]).applyQuaternion(Q[2]).add(N.che); if (k == 'p') return out.set(a[1], a[2], a[3]).applyQuaternion(Q[0]).add(N.pel); return k[0] == 'm' && SPOT[k.slice(1)] ? spot(this, k.slice(1), a.slice(1), out) : spot(opp, k, a.slice(1), out); }
  limbs(t, tr, opp) { const P = this.P, N = P.N, Q = P.Q, tmp = [];
    for (const q of P.arm) { const i = q.s > 0 ? 0 : 1, K = tr[i ? 'R' : 'L'], [a, b, u] = mixK(K, t), hold = x => SPOT[x[0]] ? 1 : 0; let X = this.at(a, opp, v1); if (u > 0) { this.at(b, opp, v2); v1.lerp(v2, u); } v1.y = Math.max(v1.y, .035);
      const w = hold(a) + (hold(b) - hold(a)) * u; const g = tr[i ? 'gR' : 'gL']; this.g[i] = g ? num(g, t, tmp)[0] : .22 + .78 * w; if (this.fist) { const h = x => x[0] == 'c' || x[0] == 'mhd' ? 1 : 0, z = g ? this.g[i] : h(a) + (h(b) - h(a)) * u; this.fs[i] = z; this.g[i] = g ? 0 : Math.min(this.g[i], 1 - z); } else this.fs[i] = 0; const e = tr[i ? 'eR' : 'eL']; if (e) { const z = num(e, t, tmp); q.pl.set(z[0], z[1], z[2]); } else q.pl.set(q.s * .62, -.72, -.32);
      /* 손끝 방향 = 팔뚝 방향, 엄지는 위(가슴의 위쪽) */ v2.copy(v1).sub(N.E[i]); if (v2.lengthSq() < 1e-6) v2.set(0, -1, 0); v2.normalize(); v3.set(-q.s * .25, .95, .15).applyQuaternion(Q[2]); v3.addScaledVector(v2, -v3.dot(v2)); if (v3.lengthSq() < 1e-5) v3.set(1, 0, 0); v3.normalize(); v3.multiplyScalar(-q.s); const yy = v2.negate(); v4.crossVectors(v3, yy); mt.makeBasis(v3, yy, v4); q.h.quaternion.setFromRotationMatrix(mt); q.h.position.copy(v1); }
    for (const q of P.leg) { const i = q.s > 0 ? 0 : 1, K = tr[i ? 'f' : 'l'], [a, b, u] = mixK(K, t), o = i ? 8 : 0, one = (x, pos, qq) => { if (x[0] == 'w') { pos.set(x[1], x[2], x[3]); EQ([x[4] || 0, x[5] || 0, x[6] || 0], qq); return; } this.at(x[0] == 'p' ? x : x.slice(0, 4), opp, pos); qq.copy(Q[10 + o]).multiply(q2.setFromEuler(eu.set((x[4] ?? 25) * D, 0, 0, 'YXZ'))); v4.set(0, q.d.A.y, 0).applyQuaternion(qq); pos.sub(v4); };
      one(a, v1, q.h.quaternion); if (u > 0) { const qa = q1.copy(q.h.quaternion); one(b, v2, this.qb ||= new T.Quaternion()); v1.lerp(v2, u); q.h.quaternion.copy(qa).slerp(this.qb, u); } v1.y = Math.max(v1.y, a[0] == 'w' && b[0] == 'w' ? 0 : .012); q.h.position.copy(v1); q.fly = a[0] == 'w' && (u < .5 || b[0] == 'w') && v1.y < .05 ? 0 : b[0] == 'w' && u > .8 ? 0 : 1;
      const e = tr[i ? 'kr' : 'kl']; if (e) { const z = num(e, t, tmp); q.pl.set(z[0], z[1], z[2]).applyQuaternion(Q[0]); } else { q.pl.set(q.s * .22, .05, 1).applyQuaternion(Q[0]); v3.set(0, 0, 1).applyQuaternion(q.h.quaternion); if (!q.fly) q.pl.lerp(v3, .5); } }
  }
}
/* 두 사람을 t 초의 자세로: 서로 잡고 있으므로 세 번 되풀이해 맞춘다 */
export function pose(F, m, t, n = 3) { for (const f of F) f.fist = !!m.fist; if (!m.T[1].p) { const f = F[0], K = m.T[0].mood; f.trunk(t, m.T[0]); f.P.solve(); f.floor(); f.limbs(t, m.T[0], f); f.P.solve(); if (K) f.P.mood = mixK(K, t)[0]; f.P.setGrip(f.g[0], f.g[1], f.fs[0], f.fs[1]); return; } for (const i of [0, 1]) { F[i].trunk(t, m.T[i], F[1 - i]); F[i].P.solve(); F[i].floor(); } for (let k = 0; k < n; k++) for (const i of [0, 1]) { F[i].limbs(t, m.T[i], F[1 - i]); F[i].P.solve(); } for (const i of [0, 1]) { const f = F[i], K = m.T[i].mood; if (K) f.P.mood = mixK(K, t)[0]; f.P.setGrip(f.g[0], f.g[1], f.fs[0], f.fs[1]); } }

/* 겹침 재기(만들 때 보는 자): 몸통·머리·팔다리 마디를 굵기 있는 막대로 보고 가장 깊이 파고든 짝을 돌려준다 */
const CAP = f => { const N = f.P.N, L = [['골반', N.pel, N.abd, .125], ['가슴', N.che, N.nek, .125], ['머리', N.hed, v1.copy(N.hed).add(v2.set(0, .09, .01).applyQuaternion(f.P.Q[4])).clone(), .085]]; for (const i of [0, 1]) { const s = i ? '오' : '왼'; L.push([s + '윗팔', N.S[i], N.E[i], .045], [s + '팔뚝', N.E[i], N.R[i], .036], [s + '허벅지', N.H[i], N.K[i], .072], [s + '정강이', N.K[i], N.A[i], .046]); } return L; };
const seg = (a, b, c, d) => { let m = 9; for (let i = 0; i <= 8; i++) { v1.lerpVectors(a, b, i / 8); v2.subVectors(d, c); const u = clamp(v3.subVectors(v1, c).dot(v2) / Math.max(1e-6, v2.lengthSq())); m = Math.min(m, v3.copy(c).addScaledVector(v2, u).distanceTo(v1)); } return m; };
export function overlap(F) { const A = CAP(F[0]), B = CAP(F[1]), o = []; for (const a of A) for (const b of B) { const d = a[3] + b[3] - seg(a[1], a[2], b[1], b[2]); if (d > .035) o.push([a[0] + '-' + b[0], +d.toFixed(3)]); } for (const [w, L] of [['나', A], ['상대', B]]) for (const a of L) { const d = a[3] - Math.min(a[1].y, a[2].y); if (d > .03) o.push([w + ' ' + a[0] + ' 매트', +d.toFixed(3)]); } return o.sort((x, y) => y[1] - x[1]).slice(0, 6); }
/* 몸통끼리 파고든 곳을 저절로 밀어낸다: 0.05초마다 재서 받는 사람(또는 m.push 가 'me' 면 나)의 몸통을 옮길 만큼을 구하고 시간에 따라 매끄럽게 이은 줄(o)로 넣는다 */
const near = (a, b, c, d, out) => { let m = 9; for (let i = 0; i <= 6; i++) { v1.lerpVectors(a, b, i / 6); v2.subVectors(d, c); const u = clamp(v3.subVectors(v1, c).dot(v2) / Math.max(1e-6, v2.lengthSq())); v3.copy(c).addScaledVector(v2, u).sub(v1); const l = v3.length(); if (l < m) { m = l; out.copy(v3); } } return m; };
export function relax(F, m, { slack = m.slack ?? .035, it = 7, step = .05 } = {}) { if (!m.T[1].p) return 0; const w = m.push == 'me' ? 0 : 1, n = Math.ceil(m.len / step) + 1, O = Array.from({ length: n }, () => V()), keep = m.free || [], dir = V(), sum = V(); for (let k = 0; k < it; k++) { m.T[w].o = O.map((o, i) => [i * step, [o.x, o.y, o.z]]); for (let i = 0; i < n; i++) { const t = i * step; pose(F, m, t, 2); const A = CAP(F[w]).slice(0, 3), B = CAP(F[1 - w]).filter((q, j) => j < 3 || /허벅지/.test(q[0])); sum.set(0, 0, 0); let c = 0; for (const a of A) for (const b of B) { if (keep.some(z => z == a[0] + '-' + b[0])) continue; const d = near(b[1], b[2], a[1], a[2], dir), e = a[3] + b[3] - slack - d; if (e > 0) { sum.addScaledVector(dir.lengthSq() < 1e-8 ? dir.set(0, 1, 0) : dir.normalize(), e); c++; } } if (c) O[i].addScaledVector(sum, .75 / Math.sqrt(c)); }
    const S2 = O.map(o => o.clone()); for (let i = 0; i < n; i++) { const a = S2[Math.max(0, i - 1)], b = S2[Math.min(n - 1, i + 1)]; O[i].multiplyScalar(.6).addScaledVector(a, .2).addScaledVector(b, .2); } }
  m.T[w].o = O.map((o, i) => [i * step, [o.x, o.y, o.z]]); return Math.max(...O.map(o => o.length())); }
/* 팔이 모자라 못 닿은 만큼 */
export function reach(F, m, t) { const o = []; for (const i of [0, 1]) for (const q of F[i].P.arm) { const j = q.s > 0 ? 0 : 1, d = F[i].P.N.R[j].distanceTo(q.h.position); if (d > .055) o.push([i ? '상대' : '나', j ? '오른손' : '왼손', +(d - .03).toFixed(3)]); } return o; }
void PI; void Y;
