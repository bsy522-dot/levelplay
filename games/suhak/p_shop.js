// 과일 가게: 사과를 바구니에 세어 담고, 10칸 판을 채우고, 상자로 묶고, 돈을 내고 거슬러 준다
import { T, V, PI, lathe, snd, rbox } from './base.js';
import { Kit } from './world.js';
import { TY, D, table, pile, piece, put, fill, lab, own, wipe, moneyMake, MAKE, extra } from './desk.js';
import WRITE from './x_write.js';
import { won, fewest } from './gen.js';
const DEN = [10, 50, 100, 500, 1000, 5000, 10000], top = pl => pl.items[pl.items.length - 1], at = (pl, h = .12) => [pl.x, pl.y + h, pl.z], pp = pc => [pc.o.position.x, pc.o.position.y + .1, pc.o.position.z];
const mesh = (f, ownIt = 1) => { const k = new Kit(); f(k); const g = new T.Group(); k.done(g); return ownIt ? own(g) : g; };
const M = { r: 14.6,
  build(G) { table(G, 4, 3.2); const k = new Kit(); k.box(4.1, .12, .3, 0, TY - .02, -1.65, '#ef5b3b', .05); for (let i = 0; i < 3; i++) k.box(.5, .3, .5, -1.6 + i * .2, 0, -1.9 + i * .1, '#c98f5a', .03); k.done(G); },
  start(lv, q) { const L = this.G.L; wipe(L); this.lv = lv; this.q = q; const S = this.S = {}, pt = this.port = innerWidth < innerHeight, o = (a, b) => pt ? b : a;
    if (lv == 0) { const cx = o(-.75, 0), cz = o(.05, -.6), bx = o(.8, 0), bz = o(.05, .75); L.add(mesh(k => { k.box(1.25, .05, .95, cx, TY, cz, '#b98258', .02); for (const s of [-1, 1]) { k.box(1.25, .26, .05, cx, TY, cz + s * .45, '#c98f5a', .02); k.box(.05, .26, .95, cx + s * .6, TY, cz, '#c98f5a', .02); } }), basket(bx, bz));
      S.c = pile({ x: cx, z: cz, y: TY + .05, r: .55, lay: i => [-.42 + (i % 4) * .28, 0, -.28 + Math.floor(i / 4) * .28] }); fill(S.c, 'apple', 0, 12);
      S.b = pile({ x: bx, z: bz, y: TY + .06, r: .55, lay: i => { const a = i * 2.4, r = i ? .13 + .055 * Math.sqrt(i) : 0; return [Math.cos(a) * r, Math.floor(i / 7) * .1, Math.sin(a) * r]; }, onAdd: () => snd.bounce() });
      S.n = lab([bx + o(0, .85), TY + o(.75, .3), bz], '0개', 'big'); }
    else if (lv == 1) { const two = q.t > 10, fx = o(-.35, 0), fz = o(-.25, -.85); L.add(mesh(k => { for (let f = 0; f < (two ? 2 : 1); f++) { k.box(1.6, .06, .66, fx, TY, fz + f * .8, '#fffaf0', .03); for (let j = 0; j < 10; j++) k.box(.27, .02, .27, fx - .6 + (j % 5) * .3, TY + .06, fz + f * .8 - .15 + Math.floor(j / 5) * .3, '#ffe9b8', .02); } }));
      const lay = i => { const f = Math.floor(i / 10), j = i % 10; return [-.6 + (j % 5) * .3, 0, (f ? .8 : 0) - .15 + Math.floor(j / 5) * .3]; };
      S.f = pile({ x: fx, z: fz, y: TY + .08, r: two ? 1.1 : .8, max: two ? 20 : 10, lay, tapBack: true, onAdd: () => snd.bounce() }); fill(S.f, 'apple', 0, q.a); S.f.items.forEach(p => p.fixed = 1);
      const sx = o(1.05, 0), sz = o(.15, 1.0); S.s = pile({ x: sx, z: sz, y: TY + .05, src: 'mandarin', r: .3, pr: 60 }); L.add(basket(sx, sz)); for (let i = 0; i < 5; i++) { const p = piece('mandarin'); p.fixed = 1; p.o.position.set(sx + Math.cos(i * 1.3) * .2, TY + .1, sz + Math.sin(i * 1.3) * .2); }
      S.n = lab([fx, TY + .45, fz - .55], '', 'big'); }
    else if (lv == 2) { const hx = o(-.85, 0), hz = o(.15, -.75), kx = o(.85, 0), kz = o(.1, .85); L.add(mesh(k => { k.box(o(1.1, 1.9), .05, o(1.9, 1.1), hx, TY, hz, '#e9d3b0', .02); k.box(1.05, .32, .9, kx, TY + .12, kz, '#4f8ff0', .06); for (const x of [-.4, .4]) for (const z of [-.4, .4]) k.p(new T.CylinderGeometry(.13, .13, .07, 16).rotateZ(PI / 2), '#22305c', kx + x * 1.2, TY + .13, kz + z * 1.1); }));
      S.cs = pile({ x: hx + o(0, -.62), z: hz + o(-.6, 0), y: TY + .05, r: .6, lay: i => [(i % 2 ? .3 : -.3), Math.floor(i / 2) * .15, 0], acc: p => p.k == 'crate' }); fill(S.cs, 'crate', 10, 9);
      S.as = pile({ x: hx + o(0, .62), z: hz + o(.4, 0), y: TY + .05, r: .55, lay: i => [-.4 + (i % 5) * .2, Math.floor(i / 15) * .12, -.25 + Math.floor(i / 5) % 3 * .25], acc: p => p.k == 'apple' }); fill(S.as, 'apple', 1, 15);
      S.cb = pile({ x: kx, z: kz - .22, y: TY + .45, r: .55, lay: i => [(i % 2 ? .25 : -.25), Math.floor(i / 2) * .15, 0], acc: p => p.k == 'crate' });
      S.ab = pile({ x: kx, z: kz + .26, y: TY + .45, r: .4, lay: i => [-.36 + (i % 5) * .18, Math.floor(i / 10) * .12, -.09 + Math.floor(i / 5) % 2 * .18], acc: p => p.k == 'apple' });
      S.n = lab([kx, TY + o(1.4, .2), kz + o(0, .62)], '', 'big'); }
    else { // 돈
      const row = (v, i) => i < 4 ? [-1.05 + i * .55, .5] : [-.82 + (i - 4) * .82, 1.0]; S.src = DEN.map((v, i) => { const [x, z] = row(v, i), p = pile({ x, z, y: TY, src: 'm' + v, val: v, make: () => moneyMake(v), r: .2, hy: .03, pr: 50 }); for (let k = 0; k < (v < 1000 ? 4 : 3); k++) { const c = piece('m' + v, v, () => moneyMake(v)); c.fixed = 1; c.o.position.set(x + k * .01, TY + k * (v < 1000 ? .032 : .014), z - k * .008); } lab([x, TY - .02, z + (v < 1000 ? .26 : .27)], v.toLocaleString(), 's n'); return p; });
      L.add(mesh(k => k.box(1.9, .05, .95, .3, TY, -.4, '#fffaf0', .04)));
      S.co = pile({ x: .7, z: -.4, y: TY + .05, r: .55, max: 24, acc: p => p.v < 1000, lay: i => [-.33 + (i % 4) * .22, Math.floor(i / 12) * .04, -.28 + Math.floor(i / 4) % 3 * .28], tapBack: true, onAdd: () => snd.coin() });
      S.bi = pile({ x: -.2, z: -.4, y: TY + .05, r: .5, max: 12, acc: p => p.v >= 1000, lay: i => [(i % 2) * .05, i * .013, (i % 3) * .04 - .04], tapBack: true, onAdd: () => snd.paper() });
      S.n = lab([.3, TY + .3, -.98], '', 'big m'); const P0 = [-1.15, TY, -.5];
      if (lv == 3) { L.add(mesh(k => { k.ball(.34, P0[0], TY + .32, P0[2], '#3f9a4a', 1.15, .95, 1); for (let i = 0; i < 6; i++) k.p(new T.TorusGeometry(.33, .025, 6, 30, PI).rotateY(i * PI / 6).scale(1.17, .97, 1.02), '#2a6b34', P0[0], TY + .32, P0[2]); })); lab([P0[0], TY + .95, P0[2]], won(q.p), 'big o'); }
      if (lv == 4) { const c = piece('m' + q.B, q.B, () => moneyMake(q.B)); c.fixed = 1; c.o.position.set(P0[0], TY + .02, P0[2]); c.o.rotation.y = .3; lab([P0[0], TY + .5, P0[2] - .1], '값 ' + won(q.p), 'big o'); lab([P0[0], TY + .25, P0[2] + .3], '손님이 낸 돈', 's'); }
      if (lv == 5) { L.add(mesh(k => { for (let i = 0; i < q.k; i++) { const x = P0[0] - .25 + (i % 3) * .28, z = P0[2] - .2 + Math.floor(i / 3) * .26; k.p(lathe([[0, 0], [.09, .02], [.12, .08], [.1, .16], [.06, .22], [.04, .26], [0, .27]], 14), '#d8d04a', x, TY, z); } })); lab([P0[0], TY + .75, P0[2]], '한 개 ' + won(q.u), 'big o'); }
      if (lv == 6) { L.add(mesh(k => { k.p(lathe([[0, 0], [.3, 0], [.4, .2], [.42, .26], [.38, .26], [.34, .05], [0, .05]], 20), '#c98f5a', P0[0], TY, P0[2]); for (let i = 0; i < 7; i++) k.ball(.1, P0[0] + Math.cos(i) * .2, TY + .24 + (i % 2) * .06, P0[2] + Math.sin(i) * .2, ['#e8322a', '#ff8a1a', '#d8d04a', '#8b3fa8'][i % 4]); })); lab([P0[0], TY + .82, P0[2]], won(q.P), 'big o'); lab([P0[0] + .45, TY + .55, P0[2] + .2], q.d + '% 할인', 'b'); }
    }
    this.upd();
  },
  sum() { const S = this.S; return [...S.co.items, ...S.bi.items].reduce((a, p) => a + p.v, 0); },
  upd() { const S = this.S, lv = this.lv; if (!S.n) return; if (lv == 0) S.n.set(S.b.items.length + '개'); else if (lv == 1) S.n.set('모두 ' + S.f.items.length + '개'); else if (lv == 2) S.n.set(`상자 ${S.cb.items.length} · 낱개 ${S.ab.items.length}`); else S.n.set((lv == 4 ? '거스름돈 ' : '낸 돈 ') + won(this.sum())); },
  changed() { this.upd(); },
  state() { const S = this.S, lv = this.lv; if (lv == 0) return { n: S.b.items.length }; if (lv == 1) return { add: S.f.items.filter(p => p.k == 'mandarin').length }; if (lv == 2) return { box: S.cb.items.length, one: S.ab.items.length }; return { sum: this.sum() }; },
  goal() { const q = this.q; return [0, 0, 0, q.p, q.c, q.tot, q.s][this.lv]; },
  next() { const S = this.S, lv = this.lv, q = this.q; if (lv == 0) { const n = S.b.items.length; return n < q.n ? { drag: [pp(top(S.c)), at(S.b)] } : n > q.n ? { drag: [pp(top(S.b)), at(S.c)] } : null; }
    if (lv == 1) { const a = S.f.items.length - q.a, need = q.t - q.a; return a < need ? { drag: [at(S.s), at(S.f)] } : a > need ? { tap: pp(top(S.f)) } : null; }
    if (lv == 2) { const B = Math.floor(q.n / 10), O = q.n % 10, b = S.cb.items.length, o = S.ab.items.length; if (b < B) return { drag: [pp(top(S.cs)), at(S.cb, .1)] }; if (b > B) return { drag: [pp(top(S.cb)), at(S.cs)] }; if (o < O) return { drag: [pp(top(S.as)), at(S.ab, .1)] }; if (o > O) return { drag: [pp(top(S.ab)), at(S.as)] }; return null; }
    const g = this.goal(), s = this.sum(); if (s > g) { const L = [...S.co.items, ...S.bi.items].sort((a, b) => a.v - b.v); return { tap: pp(L[0]) }; } if (s < g) { const v = DEN.filter(d => d <= g - s).pop(), sp = S.src[DEN.indexOf(v)]; return { drag: [at(sp, .03), v < 1000 ? at(S.co, .05) : at(S.bi, .05)] }; } return null; },
  frame(lv) { return this.port && lv < 3 ? { pts: [[-1.15, TY, -1.3], [1.15, TY, -1.3], [-1.15, TY, 1.35], [1.15, TY, 1.35]], pitch: 66 } : { pts: [[-1.5, TY, -1.05], [1.5, TY, -1.05], [-1.5, TY, 1.3], [1.5, TY, 1.3], [0, TY + (lv == 2 ? 1.4 : .8), -.6]], pitch: 62 }; },
  leave() { wipe(this.G.L); }
};
const basket = (x, z) => mesh(k => { k.p(lathe([[0, 0], [.4, 0], [.5, .22], [.53, .3], [.49, .3], [.44, .05], [0, .05]], 28), '#c98f5a', x, TY, z); k.p(new T.TorusGeometry(.5, .025, 6, 40).rotateX(PI / 2), '#a8743f', x, TY + .3, z); k.p(new T.TorusGeometry(.42, .02, 6, 40).rotateX(PI / 2), '#a8743f', x, TY + .16, z); }, 1);
export default extra(M, 7, WRITE); // 7단계 = 숫자 쓰기(x_write.js)
