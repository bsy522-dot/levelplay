// 저울 집: 진짜로 기우는 양팔 저울. 블록을 올리고, 눌러서 덜고, 똑같이 나눈다. 풍선은 위로 1만큼 당긴다
import { T, V, PI, R, snd, clamp, rbox, rr, tex, font, mat } from './base.js';
import { Kit } from './world.js';
import { TY, D, table, pile, piece, put, kill, relay, lab, own, wipe, tools, board, MAKE } from './desk.js';
import { eq, shuf } from './gen.js';
import { svg } from './icons.js';
const PX = 0, PZ = -.3, BY = TY + 1.55, ARM = 1.05, HANG = .8;
MAKE.sapple = () => { const k = new Kit(); k.ball(.13, 0, .12, 0, '#e8322a', 1, .92, 1); k.cyl(.01, .014, .07, 0, .2, 0, '#6a4325', 6); k.ball(.045, .045, .25, 0, '#4f9e4a', 1.3, .35, .7); const g = new T.Group(); k.done(g); return g; };
const W = { block: 1, bag: 0, balloon: -1, sapple: 0, capple: 1 };
/* 7단계 크다·작다·같다: 작은 사과(무게 1), 두 자리 수는 수 카드(무게 = 그 수). 기호 단추 자리는 문제마다 섞는다 */
MAKE.capple = () => { const g = MAKE.sapple(); g.scale.setScalar(.75); return g; };
const card = v => { const g = new T.Group(), t = tex(256, 192, (x, w, h) => { x.fillStyle = '#fffdf5'; x.fillRect(0, 0, w, h); x.fillStyle = '#22305c'; x.font = font(150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, w / 2, h / 2 + 8); }), y = mat('#ffc93c'), m = new T.Mesh(new T.BoxGeometry(.42, .32, .08), [y, y, y, y, new T.MeshStandardMaterial({ map: t, roughness: .7 }), y]); m.position.y = .16; m.castShadow = true; g.add(m); return g; };
const CID = { '>': 'cg', '<': 'cl', '=': 'ce' }, CSV = { '>': 'M8 5l10 7-10 7', '<': 'M16 5L6 12l10 7', '=': 'M5 9h14M5 15h14' }, CNM = { '>': '왼쪽이 커요', '<': '오른쪽이 커요', '=': '같아요' };
const panGeo = () => { const k = new Kit(); k.p(new T.CylinderGeometry(.5, .42, .06, 32), '#ffc93c'); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .5, s = V(Math.cos(a) * .44, .03, Math.sin(a) * .44), d = V(0, HANG, 0).sub(s), g = new T.CylinderGeometry(.008, .008, d.length(), 4).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); k.p(g, '#7a6a50', s.x + d.x / 2, s.y + d.y / 2, s.z + d.z / 2); } k.ball(.035, 0, HANG, 0, '#d9a93a'); const g = new T.Group(); k.done(g); return g; };
const M = { r: 14.6,
  build(G) { table(G, 4, 3.0, '#e8e0fb', '#5a46a0'); },
  start(lv, q) { const L = this.G.L; wipe(L); this.lv = lv; this.q = q; const S = this.S = { th: 0, w: 0, pend: null, anni: 0 }; W.bag = q.x || 0; W.sapple = q.w || 0;
    const k = new Kit(); k.box(.7, .08, .5, PX, TY, PZ, '#5a46a0', .03); k.cyl(.05, .07, BY - TY - .05, PX, TY, PZ, '#d9a93a', 12); k.ball(.09, PX, BY, PZ, '#ffc93c'); k.box(.5, .3, .03, PX, BY - .5, PZ - .07, '#fffdf5', .02); k.box(.02, .12, .035, PX, BY - .42, PZ - .07, '#22305c', .005); const g = new T.Group(); k.done(g); L.add(own(g));
    S.beam = new T.Group(); { const b = new Kit(); b.box(ARM * 2 + .16, .08, .08, 0, -.04, 0, '#d9a93a', .03); b.p(new T.ConeGeometry(.035, .36, 8).rotateX(PI), '#ec4d74', 0, -.24, .0); const gg = new T.Group(); b.done(gg); S.beam.add(gg); own(S.beam); } S.beam.position.set(PX, BY, PZ); L.add(S.beam);
    S.pans = [-1, 1].map(s => { const p = own(panGeo()); L.add(p); p.s = s; return p; });
    if (lv == 7) return this.cStart(q);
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
  target() { if (this.lv == 7 && this.q.num && !this.S.show) return 0; return clamp((this.wt(1) - this.wt(0)) * .045, -.3, .3); },
  /* 블록과 풍선이 만나면 0 이 되어 둘 다 사라진다 */
  added(i, c) { const S = this.S; if (this.lv != 6) return; const p = S.P[i], o = p.items.find(x => x != c && !x.gone && x.k == (c.k == 'block' ? 'balloon' : 'block')); if (!o) return; o.gone = c.gone = 1; S.anni++; setTimeout(() => { if (this.S != S) return; S.anni--; kill(o); kill(c); snd.pop2(); relay(p); this.upd(); D.change(1); }, 300); },
  div() { const S = this.S, A = [0, 1].map(i => this.cnt(i)), i = A[0].x > 1 ? 0 : A[1].x > 1 ? 1 : -1; if (i < 0) return D.say('주머니가 하나뿐이라 나눌 필요가 없어요.'); const a = A[i], b = A[1 - i]; if (a.b || a.n || b.x || b.n) return D.say('한쪽엔 주머니만, 다른 쪽엔 블록만 남았을 때 나눠요.'); if (b.b % a.x) return D.say(`블록 ${b.b}개는 ${a.x}묶음으로 똑같이 나눠지지 않아요.`); const n = a.x; for (const [p, kind, keep] of [[S.P[i], 'bag', 1], [S.P[1 - i], 'block', b.b / n]]) { p.items.filter(c => c.k == kind).slice(keep).forEach(c => kill(c)); relay(p); } snd.great(); this.upd(); D.change(1); },
  place() { const S = this.S; S.beam.rotation.z = -S.th; S.pans.forEach((p, i) => { const x = PX + p.s * ARM * Math.cos(S.th), y = BY - p.s * ARM * Math.sin(S.th) - HANG; p.position.set(x, y, PZ); S.P[i].x = x; S.P[i].y = y + .03; relay(S.P[i]); }); if (S.box) { S.box.x = S.P[0].x + .22; S.box.y = S.P[0].y; relay(S.box); S.boxM.position.set(S.box.x, S.box.y + .28, S.box.z); } },
  tick(dt) { const S = this.S; if (!S?.beam) return; if (this.lv == 7) this.cTick(dt); S.w += ((this.target() - S.th) * 60 - S.w * 7) * dt; S.th += S.w * dt; this.place(); },
  upd() { const S = this.S; if (!S.eq) return; const a = this.cnt(0), b = this.cnt(1); S.eq.set(eq([a.x, a.b - a.n], [b.x, b.b - b.n])); },
  changed() { this.upd(); },
  state() { const lv = this.lv, S = this.S, a = this.cnt(0), b = this.cnt(1); if (lv == 7) return { pick: S.pick }; if (lv == 0) return { L: { b: a.b }, R: { b: b.b, x: 0 } }; if (lv == 1) return { box: S.box.items.length }; if (lv == 2) return { L: { a: a.a, b: a.b }, R: { b: b.b, a: b.a } }; return { L: { x: a.x, b: a.b, n: a.n }, R: { x: b.x, b: b.b, n: b.n } }; },
  show() { if (this.lv == 7) return this.cShow(); this.S.w += 1.2 * Math.sign(this.target() || 1); },
  bare: lv => lv == 7,
  /* 한쪽을 덜면 반대쪽도 바로 덜어 수평을 지킨다 */
  next() { const S = this.S, lv = this.lv, q = this.q, a = this.cnt(0), b = this.cnt(1), cnt = (i, k) => S.P[i].items.filter(c => c.k == k && !c.gone).length, tap = (i, k) => () => ({ tap: S.P[i].items.filter(c => c.k == k).at(-1).o.position.toArray() }), addB = pl => () => ({ drag: [[0, TY + .15, .95], [pl.x, pl.y + .12, pl.z]] });
    if (lv == 7) return this.cNext(); if (S.anni) return { wait: 1 };
    if (lv == 0) return b.b < q.n ? addB(S.P[1])() : b.b > q.n ? tap(1, 'block')() : null;
    if (lv == 1) { const n = S.box.items.length, w = q.c - q.a; return n < w ? addB(S.box)() : n > w ? { tap: S.box.items.at(-1).o.position.toArray() } : null; }
    if (lv == 2) { if (a.a > 1 && b.b == q.w * a.a) return tap(0, 'sapple')(); if (b.b > q.w * Math.max(1, a.a)) return tap(1, 'block')(); return null; }
    const P = S.pend; if (P) { if (cnt(P.i, P.k) == P.c) return P.g(); S.pend = null; }
    const pair = (g, i, k, g2) => { S.pend = { i, k, c: cnt(i, k), g: g2 }; return g(); };
    if (a.x && b.x) { const s = a.x <= b.x ? 0 : 1; return pair(tap(s, 'bag'), 1 - s, 'bag', tap(1 - s, 'bag')); }
    const A = a.x ? 0 : 1, B = 1 - A, ca = A ? b : a; if (ca.b) return pair(tap(A, 'block'), B, 'block', tap(B, 'block')); if (ca.n) return pair(addB(S.P[A]), B, 'block', addB(S.P[B])); if (ca.x > 1) return { btn: '#t_div' }; return null; },
  frame(lv) { const y = BY - HANG; if (lv == 7) return { pts: [[-1.6, y, PZ - .5], [1.6, y, PZ - .5], [-1.6, y, PZ + .5], [1.6, y, PZ + .5], [0, BY + .3, PZ], [-.8, TY + .05, PZ + .9], [.8, TY + .05, PZ + .9]], pitch: 24 }; return { pts: [[-1.57, y, PZ - .5], [1.57, y, PZ - .5], [-1.57, y, PZ + .5], [1.57, y, PZ + .5], [0, BY + .6, PZ], [0, TY, 1.35]], pitch: 30 }; },
  leave() { wipe(this.G.L); },
  /* ---------- 7단계: 크다·작다·같다. 접시 위 수를 보고 >, <, = 를 고른다. 기호의 벌어진 쪽이 큰 쪽을 향한다는 것을 앞 팻말에 쐐기 모양으로 보여 준다 ---------- */
  cStart(q) { const S = this.S, L = this.G.L; Object.assign(S, { pick: null, bad: 0, show: 0, rev: 0, t0: performance.now(), o: shuf(R, ['>', '<', '=']) }); if (q.num) { W['cn' + q.a] = q.a; W['cn' + q.b] = q.b; }
    const lay = q.num ? () => [0, .03, 0] : i => [-.3 + (i % 4) * .2, .03, -.2 + Math.floor(i / 4) * .2];
    S.P = S.pans.map(() => pile({ x: 0, z: PZ, y: TY + .7, r: .55, max: 40, lay, acc: () => 0 }));
    const add = (i, k, n, make) => { for (let j = 0; j < n; j++) { const c = piece(k, 0, make); c.fixed = 1; put(S.P[i], c); c.o.position.copy(c.tp); } };
    if (q.num) { add(0, 'cn' + q.a, 1, () => card(q.a)); add(1, 'cn' + q.b, 1, () => card(q.b)); } else { add(0, 'capple', q.a); add(1, 'capple', q.b); }
    S.sign = own(board(1.5, .62, 1024, (x, w, h) => this.cDraw(x, w, h)), 1); S.sign.rotation.x = PI / 2; S.sign.position.set(PX, TY + .36, PZ + .85); L.add(S.sign); { const k = new Kit(); for (const x of [-.55, .55]) k.box(.05, .1, .05, PX + x, TY, PZ + .83, '#9a6a45', .01); const g = new T.Group(); k.done(g); L.add(own(g)); }
    tools(S.o.map(s => ({ id: CID[s], t: '', cls: 'ans', svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-label="${CNM[s]}"><path d="${CSV[s]}"/></svg>`, fn: () => this.cPick(s) })));
    S.th = this.target(); this.place(); },
  cPick(s) { const S = this.S, q = this.q; if (S.rev || S.pick == q.s && !S.bad) return; S.pick = s; S.bad = s != q.s ? 1 : 0; S.show = S.bad ? 0 : 1; document.querySelector('#t_' + CID[s])?.classList.add(S.bad ? 'no' : 'yes'); S.sign.redraw(); if (S.bad) D.check?.(); else { snd.ding(); D.change(1); } },
  /* 틀리면: 고른 기호를 잠깐 빨갛게 → 맞는 기호와 쐐기를 보여 주고 저울도 풀어 준다 → 다시 고른다 */
  cShow() { const S = this.S; S.rev = 2.8; S.rt = 0; },
  cTick(dt) { const S = this.S; if (!S.rev) return; S.rt += dt; if (S.rt > .8 && !S.show) { S.show = 1; S.sign.redraw(); document.querySelector('#t_' + CID[this.q.s])?.classList.add('yes'); } if (S.rt > S.rev) { Object.assign(S, { rev: 0, pick: null, bad: 0, show: 0 }); S.sign.redraw(); document.querySelectorAll('#tools .ans').forEach(e => e.classList.remove('yes', 'no')); } },
  cNext() { const S = this.S, q = this.q; if (S.pick == q.s && !S.bad) return null; if (S.rev || performance.now() - S.t0 < 3500) return { wait: 1 }; return { btn: '#t_' + CID[q.s] }; },
  cDraw(x, w, h) { const S = this.S, q = this.q; if (!S || !q) return; x.clearRect(0, 0, w, h); x.fillStyle = '#fffdf5'; rr(x, 8, 8, w - 16, h - 16, 44); x.fill(); x.lineWidth = 12; x.strokeStyle = '#22305c'; x.stroke();
    const big = q.a > q.b ? 0 : q.a < q.b ? 1 : -1, cx = w / 2, cy = h / 2;
    if (S.show && q.s != '=') { const l = q.s == '>'; x.fillStyle = 'rgba(255,154,61,.28)'; x.beginPath(); x.moveTo(l ? cx + 70 : cx - 70, cy); x.lineTo(l ? 34 : w - 34, 26); x.lineTo(l ? 34 : w - 34, h - 26); x.closePath(); x.fill(); }
    x.font = font(q.num ? 190 : 220); x.textAlign = 'center'; x.textBaseline = 'middle'; [q.a, q.b].forEach((v, i) => { x.fillStyle = S.show && big < 0 ? '#1fa88a' : S.show && big == i ? '#ff7a3d' : '#22305c'; x.fillText(v, i ? w * .8 : w * .2, cy + 14); });
    const s = S.show ? q.s : S.pick; x.lineCap = x.lineJoin = 'round';
    if (!s) { x.setLineDash([22, 16]); x.lineWidth = 9; x.strokeStyle = '#8a96b8'; rr(x, cx - 88, cy - 88, 176, 176, 30); x.stroke(); x.setLineDash([]); x.fillStyle = '#8a96b8'; x.font = font(140); x.fillText('?', cx, cy + 12); return; }
    x.strokeStyle = S.show ? '#1fa88a' : S.bad ? '#ec4d74' : '#22305c'; x.lineWidth = 32; x.beginPath(); if (s == '=') { x.moveTo(cx - 70, cy - 38); x.lineTo(cx + 70, cy - 38); x.moveTo(cx - 70, cy + 38); x.lineTo(cx + 70, cy + 38); } else { const d = s == '>' ? 1 : -1; x.moveTo(cx - 70 * d, cy - 88); x.lineTo(cx + 70 * d, cy); x.lineTo(cx - 70 * d, cy + 88); } x.stroke(); }
};
export default M;
