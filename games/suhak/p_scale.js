// 저울 집: 진짜로 기우는 양팔 저울. 블록을 올리고, 눌러서 덜고, 똑같이 나눈다. 풍선은 위로 1만큼 당긴다
import { T, V, PI, snd, clamp, rbox } from './base.js';
import { Kit } from './world.js';
import { TY, D, table, pile, piece, put, kill, relay, lab, own, wipe, tools, MAKE } from './desk.js';
import { eq } from './gen.js';
import { svg } from './icons.js';
const PX = 0, PZ = -.3, BY = TY + 1.55, ARM = 1.05, HANG = .8;
MAKE.sapple = () => { const k = new Kit(); k.ball(.13, 0, .12, 0, '#e8322a', 1, .92, 1); k.cyl(.01, .014, .07, 0, .2, 0, '#6a4325', 6); k.ball(.045, .045, .25, 0, '#4f9e4a', 1.3, .35, .7); const g = new T.Group(); k.done(g); return g; };
const W = { block: 1, bag: 0, balloon: -1, sapple: 0 };
const panGeo = () => { const k = new Kit(); k.p(new T.CylinderGeometry(.5, .42, .06, 32), '#ffc93c'); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .5, s = V(Math.cos(a) * .44, .03, Math.sin(a) * .44), d = V(0, HANG, 0).sub(s), g = new T.CylinderGeometry(.008, .008, d.length(), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); k.p(g, '#7a6a50', s.x + d.x / 2, s.y + d.y / 2, s.z + d.z / 2); } k.ball(.035, 0, HANG, 0, '#d9a93a'); const g = new T.Group(); k.done(g); return g; };
const M = { r: 14.6,
  build(G) { table(G, 4, 3.0, '#e8e0fb', '#5a46a0'); },
  start(lv, q) { const L = this.G.L; wipe(L); this.lv = lv; this.q = q; const S = this.S = { th: 0, w: 0, pend: null, anni: 0 }; W.bag = q.x || 0; W.sapple = q.w || 0;
    const k = new Kit(); k.box(.7, .08, .5, PX, TY, PZ, '#5a46a0', .03); k.cyl(.05, .07, BY - TY - .05, PX, TY, PZ, '#d9a93a', 12); k.ball(.09, PX, BY, PZ, '#ffc93c'); k.box(.5, .3, .03, PX, BY - .5, PZ - .07, '#fffdf5', .02); k.box(.02, .12, .035, PX, BY - .42, PZ - .07, '#22305c', .005); const g = new T.Group(); k.done(g); L.add(own(g));
    S.beam = new T.Group(); { const b = new Kit(); b.box(ARM * 2 + .16, .08, .08, 0, -.04, 0, '#d9a93a', .03); b.p(new T.ConeGeometry(.035, .36, 8).rotateX(PI), '#ec4d74', 0, -.24, .0); const gg = new T.Group(); b.done(gg); S.beam.add(gg); own(S.beam); } S.beam.position.set(PX, BY, PZ); L.add(S.beam);
    S.pans = [-1, 1].map(s => { const p = own(panGeo()); L.add(p); p.s = s; return p; });
    const lay = (i, pl) => { const kind = pl.items[i].k; let n = 0; for (let j = 0; j < i; j++) if (pl.items[j].k == kind) n++; if (kind == 'bag' || kind == 'sapple') return [-.3 + (n % 3) * .3, .03 + Math.floor(n / 3) * .34, .22]; if (kind == 'balloon') return [-.3 + (n % 4) * .2, .03, -.25 + Math.floor(n / 4) * .2]; return [-.3 + (n % 4) * .2, .03 + Math.floor(n / 8) * .2, -.25 + Math.floor(n / 4) % 2 * .2]; };
    S.P = S.pans.map((p, i) => pile({ x: PX + p.s * ARM, z: PZ, y: TY + .7, r: .55, max: 40, lay, acc: c => c.k == 'block' && (lv >= 3 || i == 1 && lv != 1), tapBack: true, onAdd: c => this.added(i, c) }));
    if (lv == 1) { S.P[0].lay = i => [-.38 + (i % 2) * .2, .03 + Math.floor(i / 6) * .2, -.2 + Math.floor(i / 2) % 3 * .2]; S.box = pile({ x: 0, z: PZ, y: TY, r: .45, max: 20, lay: i => [-.1 + (i % 2) * .2, .03 + Math.floor(i / 4) * .2, -.1 + Math.floor(i / 2) % 2 * .2], acc: c => c.k == 'block', tapBack: true });
      S.boxM = own(new T.Mesh(rbox(.46, .5, .46, .04), new T.MeshStandardMaterial({ color: '#8fc8ec', transparent: true, opacity: .32, roughness: .15, depthWrite: false })), 1); L.add(S.boxM); S.lb = lab(() => V(S.box.x, S.box.y + .7, S.box.z), '□', 'big o'); }
    const add = (i, kind, n) => { for (let j = 0; j < n; j++) { const c = piece(kind); put(S.P[i], c); c.o.position.copy(c.tp); if (lv == 0 && i == 0 || lv == 1) c.fixed = 1; } };
    if (lv == 0) add(0, 'block', q.n); if (lv == 1) { add(0, 'block', q.a); add(1, 'block', q.c); } if (lv == 2) { add(0, 'sapple', q.k); add(1, 'block', q.m); }
    if (lv >= 3) { const [a, b] = q.A, [c, d] = q.B; add(0, 'bag', a); add(0, b < 0 ? 'balloon' : 'block', Math.abs(b)); add(1, 'bag', c); add(1, 'block', d); }
    S.src = pile({ x: 0, z: .95, y: TY, src: 'block', r: .25, hy: .1, pr: 60 }); [[-.11, 0], [.11, 0], [0, .2]].forEach(([x, y]) => { const c = piece('block'); c.fixed = 1; c.o.position.set(x, TY + y, .95); }); lab([0, TY + .1, 1.25], '블록 1개', 's');
    if (lv >= 2) lab([PX, TY + .1, PZ + .5], '누르면 빠져요', 's'); if (lv >= 3) S.eq = lab([PX, BY + .45, PZ], '', 'big');
    tools(lv == 4 || lv == 5 ? [{ id: 'div', t: '똑같이 나누기', svg: svg('divide', 2.6), fn: () => this.div() }] : []); S.th = this.target(); this.place(); this.upd(); },
  cnt(i) { const o = { x: 0, b: 0, n: 0, a: 0 }; for (const c of this.S.P[i].items) c.k == 'bag' ? o.x++ : c.k == 'block' ? o.b++ : c.k == 'balloon' ? o.n++ : o.a++; return o; },
  wt(i) { return this.S.P[i].items.reduce((a, c) => a + W[c.k], 0) + (i == 0 && this.S.box ? this.S.box.items.length : 0); },
  target() { return clamp((this.wt(1) - this.wt(0)) * .045, -.3, .3); },
  /* 블록과 풍선이 만나면 0 이 되어 둘 다 사라진다 */
  added(i, c) { const S = this.S; if (this.lv != 6) return; const p = S.P[i], o = p.items.find(x => x != c && !x.gone && x.k == (c.k == 'block' ? 'balloon' : 'block')); if (!o) return; o.gone = c.gone = 1; S.anni++; setTimeout(() => { if (this.S != S) return; S.anni--; kill(o); kill(c); snd.pop2(); relay(p); this.upd(); D.change(1); }, 300); },
  div() { const S = this.S, A = [0, 1].map(i => this.cnt(i)), i = A[0].x > 1 ? 0 : A[1].x > 1 ? 1 : -1; if (i < 0) return D.say('주머니가 하나뿐이라 나눌 필요가 없어요.'); const a = A[i], b = A[1 - i]; if (a.b || a.n || b.x || b.n) return D.say('한쪽엔 주머니만, 다른 쪽엔 블록만 남았을 때 나눠요.'); if (b.b % a.x) return D.say(`블록 ${b.b}개는 ${a.x}묶음으로 똑같이 나눠지지 않아요.`); const n = a.x; for (const [p, kind, keep] of [[S.P[i], 'bag', 1], [S.P[1 - i], 'block', b.b / n]]) { p.items.filter(c => c.k == kind).slice(keep).forEach(c => kill(c)); relay(p); } snd.great(); this.upd(); D.change(1); },
  place() { const S = this.S; S.beam.rotation.z = -S.th; S.pans.forEach((p, i) => { const x = PX + p.s * ARM * Math.cos(S.th), y = BY - p.s * ARM * Math.sin(S.th) - HANG; p.position.set(x, y, PZ); S.P[i].x = x; S.P[i].y = y + .03; relay(S.P[i]); }); if (S.box) { S.box.x = S.P[0].x + .22; S.box.y = S.P[0].y; relay(S.box); S.boxM.position.set(S.box.x, S.box.y + .28, S.box.z); } },
  tick(dt) { const S = this.S; if (!S?.beam) return; S.w += ((this.target() - S.th) * 60 - S.w * 7) * dt; S.th += S.w * dt; this.place(); },
  upd() { const S = this.S; if (!S.eq) return; const a = this.cnt(0), b = this.cnt(1); S.eq.set(eq([a.x, a.b - a.n], [b.x, b.b - b.n])); },
  changed() { this.upd(); },
  state() { const lv = this.lv, S = this.S, a = this.cnt(0), b = this.cnt(1); if (lv == 0) return { L: { b: a.b }, R: { b: b.b, x: 0 } }; if (lv == 1) return { box: S.box.items.length }; if (lv == 2) return { L: { a: a.a, b: a.b }, R: { b: b.b, a: b.a } }; return { L: { x: a.x, b: a.b, n: a.n }, R: { x: b.x, b: b.b, n: b.n } }; },
  show() { this.S.w += 1.2 * Math.sign(this.target() || 1); },
  /* 한쪽을 덜면 반대쪽도 바로 덜어 수평을 지킨다 */
  next() { const S = this.S, lv = this.lv, q = this.q, a = this.cnt(0), b = this.cnt(1), cnt = (i, k) => S.P[i].items.filter(c => c.k == k && !c.gone).length, tap = (i, k) => () => ({ tap: S.P[i].items.filter(c => c.k == k).at(-1).o.position.toArray() }), addB = pl => () => ({ drag: [[0, TY + .15, .95], [pl.x, pl.y + .12, pl.z]] });
    if (S.anni) return { wait: 1 };
    if (lv == 0) return b.b < q.n ? addB(S.P[1])() : b.b > q.n ? tap(1, 'block')() : null;
    if (lv == 1) { const n = S.box.items.length, w = q.c - q.a; return n < w ? addB(S.box)() : n > w ? { tap: S.box.items.at(-1).o.position.toArray() } : null; }
    if (lv == 2) { if (a.a > 1 && b.b == q.w * a.a) return tap(0, 'sapple')(); if (b.b > q.w * Math.max(1, a.a)) return tap(1, 'block')(); return null; }
    const P = S.pend; if (P) { if (cnt(P.i, P.k) == P.c) return P.g(); S.pend = null; }
    const pair = (g, i, k, g2) => { S.pend = { i, k, c: cnt(i, k), g: g2 }; return g(); };
    if (a.x && b.x) { const s = a.x <= b.x ? 0 : 1; return pair(tap(s, 'bag'), 1 - s, 'bag', tap(1 - s, 'bag')); }
    const A = a.x ? 0 : 1, B = 1 - A, ca = A ? b : a; if (ca.b) return pair(tap(A, 'block'), B, 'block', tap(B, 'block')); if (ca.n) return pair(addB(S.P[A]), B, 'block', addB(S.P[B])); if (ca.x > 1) return { btn: '#t_div' }; return null; },
  frame() { const y = BY - HANG; return { pts: [[-1.57, y, PZ - .5], [1.57, y, PZ - .5], [-1.57, y, PZ + .5], [1.57, y, PZ + .5], [0, BY + .6, PZ], [0, TY, 1.35]], pitch: 30 }; },
  leave() { wipe(this.G.L); }
};
export default M;
