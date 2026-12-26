// 깃털과 동전: 유리관을 뒤집으면 둘이 떨어진다. 떨어지는 힘 g 에 공기 저항(공기 양 × 속도²)이 맞선다. 펌프로 공기를 빼면 깃털도 동전과 함께 떨어진다(갈릴레이, 아폴로 15호 망치와 깃털)
import { T, V, PI, TAU, BY, clamp, mix, R, glassM, plM, metM, ms, std, rbox, tube, snd, tween, ease, puff } from './base.js';
import { beat, knob, sc } from './hands.js';
import { bg, rr, circ, label } from './ui.js';
const GR = 9.8, L = .46, C = V(0, BY + .36, -.04), SLOW = .25; /* 관 속 길이 46 cm, 슬로 모션 4배 */
const OB = [{ k: 'coin', n: '동전', b: GR / 81, h: .004 }, { k: 'fea', n: '깃털', b: GR / .36, h: .04 }]; /* b = g / 끝속도² : 동전 약 9 m/s, 깃털 약 0.6 m/s (공기 속) */
function make(A) {
  const G = A.G, D = { p: 1, fl: 0, run: 0, t: 0, res: [], th: 0 };
  /* 받침대와 유리관 */ for (const s of [-1, 1]) ms(rbox(.02, .38, .02, .006), plM('#8f96b3', .4), s * .07, BY, C.z, G); ms(rbox(.2, .02, .12, .01), plM('#ffffff', .4), 0, BY, C.z, G);
  const tb = new T.Group(); tb.position.copy(C); G.add(tb); const gl = ms(new T.CylinderGeometry(.034, .034, L, 32, 1, true), glassM({ color: '#dff1ff', opacity: .22, side: 2 }), 0, 0, 0, tb); gl.renderOrder = 3; for (const s of [-1, 1]) ms(new T.CylinderGeometry(.04, .04, .024, 32), plM('#1f7a74', .4), 0, s * (L / 2 + .012), 0, tb); ms(new T.CylinderGeometry(.008, .008, .16, 16).rotateZ(PI / 2), metM('#c9cfd6', .25), 0, 0, 0, tb);
  /* 동전과 깃털 */ const coin = ms(new T.CylinderGeometry(.012, .012, .004, 28), metM('#e0b54c', .25), 0, 0, 0, G); const fg = new T.PlaneGeometry(.02, .065, 2, 8); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(p.getY(i) / .0325, 2) * .005); fg.computeVertexNormals(); } const fea = ms(fg, std('#f2d9ae', .8, 0, { side: 2 }), 0, 0, 0, G); ms(new T.CylinderGeometry(.0012, .0012, .066, 6), std('#a8865a', .8), 0, 0, .001, fea);
  OB[0].o = coin; OB[1].o = fea; const st = OB.map((o, i) => ({ ...o, y: 0, v: 0, t: 0, done: 1, sx: (i - .5) * .03 })); /* y: 관 바닥에서 높이 */
  /* 펌프와 호스 */ const pm = new T.Group(); pm.position.set(.2, BY, .06); G.add(pm); ms(new T.CylinderGeometry(.022, .026, .2, 24).translate(0, .1, 0), plM('#12b99a', .4), 0, 0, 0, pm); ms(new T.CylinderGeometry(.04, .04, .012, 24).translate(0, .006, 0), plM('#1d2b2f', .5), 0, 0, 0, pm); const hd = new T.Group(); hd.position.y = .27; pm.add(hd); ms(new T.CylinderGeometry(.005, .005, .1, 12).translate(0, -.05, 0), metM('#c9cfd6', .3), 0, 0, 0, hd); ms(new T.CylinderGeometry(.009, .009, .11, 14).rotateZ(PI / 2), plM('#ffd23f', .4), 0, 0, 0, hd);
  ms(tube([V(.2, BY + .03, .06), V(.2, BY + .02, .14), V(.12, BY + .05, .06), V(.09, C.y, C.z + .01), V(.08, C.y, C.z)], .005, 40, 8), plM('#1d2b2f', .5), 0, 0, 0, G);
  const vk = new T.Group(); vk.position.set(.1, BY + .02, .1); G.add(vk); ms(new T.CylinderGeometry(.018, .02, .012, 24).rotateX(PI / 2), plM('#ffffff', .4), 0, 0, 0, vk); const vn = new T.Group(); vk.add(vn); ms(new T.BoxGeometry(.004, .016, .004).translate(0, .008, .008), plM('#ff5d73', .4), 0, 0, 0, vn);
  const vw = () => A.look(V(.05, BY + .33, .02), A.fitD(.46, .74), 0, .15);
  const place = () => { const a = tb.rotation.z, c = Math.cos(a), s = Math.sin(a); st.forEach((q, i) => { const ly = -L / 2 + q.y + q.h / 2, lx = q.sx; q.o.position.set(C.x + lx * c - ly * s, C.y + lx * s + ly * c, C.z); }); fea.rotation.z = a + (D.run ? Math.sin(A.t * 9) * .4 * D.p : 0); fea.rotation.x = -.25; coin.rotation.z = a + (D.run && !st[0].done ? A.t * 8 * D.p : 0); };
  /* 뒤집기: 관 위쪽을 아래로 끌어요 */ const flip = async () => { A.say('유리관 꼭대기를 <b>아래로 쭉</b> 끌어 뒤집어요', 'hand'); let go = 0; const top = () => C.clone().add(V(0, L / 2, .04));
    A.hot = [{ p: top, r: 56, down(e) { D.s0 = e.clientY; }, move(e) { if (D.s0 != null && e.clientY - D.s0 > 40) { go = 1; D.s0 = null; } }, up() { D.s0 = null; } }];
    A.cue = () => { if (go) return null; const a = sc(top()); return { x: a.x, y: a.y, up: 30, lab: '뒤집기', v: 'down', hand: 'down' }; }; await A.wait(() => go); A.hot = []; A.cue = null; A.did('down'); snd.whoosh();
    D.flip = 1; await tween(.45, k => { tb.rotation.z = PI * ease(k); place(); }); tb.rotation.z = 0; D.flip = 0; st.forEach(q => { q.y = L - q.y - q.h; q.sx = -q.sx; q.v = 0; q.t = 0; q.done = 0; }); /* 반 바퀴 돌면 바닥이 꼭대기가 된다 */ D.run = 1; D.t = 0;
    await A.wait(() => st.every(q => q.done)); D.run = 0; const r = { p: D.p, tc: st[0].t, tf: st[1].t }; D.res.push(r); await A.sleep(.5); return r; };
  const show = r => A.readout([{ t: '관 속 공기', v: Math.round(D.p * 100), u: '%', bar: D.p }, { t: '동전', v: r ? r.tc.toFixed(2) : '–', u: '초' }, { t: '깃털', v: r ? r.tf.toFixed(2) : '–', u: '초' }]);
  /* 펌프질: 고리가 모일 때 손잡이를 톡 */ const pump = async () => { A.say('펌프 손잡이를 고리가 작아질 때 <b>톡</b> 눌러 공기를 빼요', 'hand'); D.t0 = A.t; const at = () => pm.localToWorld(V(0, .27, 0));
    A.hot = [{ p: at, r: 56, tap() { const b = beat(D.t0, 1.1); A.grade(b.v, sc(at()), { t: b.v == 2 ? '쉭!' : b.v ? '좋아요' : '고리를 봐요' }); A.did('ring'); D.p *= b.v == 2 ? .5 : b.v ? .62 : .8; if (D.p < .03) D.p = 0; snd.whoosh(); tween(.3, k => { hd.position.y = .27 - Math.sin(k * PI) * .09; }); D.t0 = A.t - 1.1 * .1; } }];
    A.cue = () => { const b = beat(D.t0, 1.1), s = sc(at()); return { x: s.x, y: s.y, r: 34, ring: b.ring, now: b.now, up: 50, lab: '쉭!', v: 'ring', hand: 'tap', bar: { p: 1 - D.p, z0: .97, z1: 1, t: `공기 빼기 ${Math.round((1 - D.p) * 100)}%` } }; };
    await A.wait(() => D.p <= .03); D.p = 0; A.hot = []; A.cue = null; A.banner('공기를 다 뺐어요', '관 속이 거의 진공이에요'); await A.sleep(1.4); };
  /* 밸브로 공기 조금 넣기 */ const valve = async () => { A.say('밸브 손잡이를 돌려 공기를 <b>조금만</b> 넣어요', 'redo'); const c = () => sc(vk.position);
    A.hot = [knob(c, t => { D.p = Math.max(D.p, t); vn.rotation.z = -t * PI * 1.5; snd.tick(); }, { p: () => vk.position, r: 56, pri: 1 })];
    A.cue = () => { const p = c(); return D.p >= .25 ? null : { x: p.x, y: p.y, up: 40, lab: '밸브', v: 'turn', hand: 'turn', dial: [D.p, .3, .4], dr: 40 }; }; await A.wait(() => D.p >= .25); A.hot = []; A.cue = null; snd.fizz(); await A.sleep(.8); };
  const sw = (k, c) => (g, w, h) => { bg(g, w, h); g.fillStyle = '#e0b54c'; g.beginPath(); g.ellipse(w * .36, h * (k == 0 ? .78 : .3), 30, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.strokeStyle = '#c9b89a'; g.lineWidth = 2; g.beginPath(); g.ellipse(w * .66, h * (k == 1 ? .78 : k == 2 ? .78 : .3), 9, 30, .3, 0, TAU); g.fill(); g.stroke(); if (k == 2) { g.fillStyle = '#e0b54c'; g.beginPath(); g.ellipse(w * .36, h * .78, 30, 9, 0, 0, TAU); g.fill(); } };
  const why1 = () => A.why({ t: '공기가 없으면 함께 떨어져요', p: A.lv == 0 ? '깃털이 천천히 떨어진 건 공기가 깃털을 받쳐 주었기 때문이에요. 공기를 빼면 깃털도 동전처럼 빨리 떨어져요.' : '지구는 모든 물체를 똑같은 빠르기로 빨라지게 끌어당겨요. 공기 속에서는 넓고 가벼운 깃털이 공기에 크게 막혀 늦어질 뿐이에요. 공기를 빼면 무거운 것도 가벼운 것도 함께 떨어져요.', fm: A.lv >= 2 ? `공기가 없을 때 떨어진 시간 t = √(2h/g) = √(2 × ${L} ÷ 9.8) ≈ ${Math.sqrt(2 * L / GR).toFixed(2)}초` : '', life: '1971년 아폴로 15호 우주인 데이비드 스콧이 공기가 없는 달에서 망치와 깃털을 함께 떨어뜨렸더니 함께 땅에 닿았어요.',
    draw: (g, w, h, t) => { bg(g, w, h); const R2 = D.res.length ? D.res : [{ p: 1, tc: .31, tf: .9 }, { p: 0, tc: .31, tf: .31 }], mx = Math.max(...R2.map(r => r.tf)) * 1.1; R2.forEach((r, i) => { const y = 50 + i * (h - 80) / R2.length; label(g, r.p > .5 ? '공기 속' : r.p > .05 ? '공기 조금' : '공기 없음', 70, y + 22, 20); [['동전', r.tc, '#e0b54c'], ['깃털', r.tf, '#a3b0ae']].forEach(([n, v, c], j) => { const bw = (w - 220) * v / mx; g.fillStyle = c; rr(g, 140, y + j * 26, bw, 20, 8); g.fill(); label(g, `${n} ${v.toFixed(2)}초`, 150 + bw + 60, y + j * 26 + 11, 18); }); }); } });
  return {
    async run(from) { vw(); show(); A.step(0);
      await A.seq(from, [() => A.ask({ q: '공기를 다 뺀 관에서 깃털과 동전을 함께 떨어뜨리면?', ops: [{ t: '동전이 먼저', pic: sw(0) }, { t: '깃털이 먼저', pic: sw(1) }, { t: '함께 떨어져요', pic: sw(2) }], cols: 'c3', ok: 2 }),
        async () => { A.step(1); const r = await flip(); A.banner(`동전 ${r.tc.toFixed(2)}초 · 깃털 ${r.tf.toFixed(2)}초`, '공기 속에서는 깃털이 늦어요'); await A.sleep(2); },
        [async () => { A.step(2); await pump(); }, () => { D.p = 0; }],
        async () => { A.step(3); const r = await flip(); A.grade(2, sc(C), { t: '함께!' }); snd.great(); A.win('vac'); A.banner(`동전 ${r.tc.toFixed(2)}초 · 깃털 ${r.tf.toFixed(2)}초`, '공기가 없으니 함께 떨어졌어요'); await A.sleep(2.2); },
        A.lv >= 1 && [async () => { A.step(4); await valve(); const r = await flip(); A.banner(`깃털 ${r.tf.toFixed(2)}초`, '공기가 조금 있으니 깃털이 조금 늦어요'); await A.sleep(2); }, () => { D.p = .3; }],
        async () => { A.step(5); await why1(); }]); },
    tick(dt, t) { if (D.run) { const h = dt * SLOW / 4; for (let s = 0; s < 4; s++) st.forEach(q => { if (q.done) return; q.v += (GR - q.b * D.p * q.v * q.v) * h; q.y -= q.v * h; q.t += h; if (q.y <= 0) { q.y = 0; q.done = 1; (q.k == 'coin' ? snd.clink : snd.tick)(); } }); } if (!D.flip) place(); show(D.run ? { tc: st[0].t, tf: st[1].t } : D.res[D.res.length - 1]); },
    free() { }
  };
}
const pic = (g, w, h) => { bg(g, w, h, '#edf3f1', '#e3f6f0'); g.strokeStyle = '#1f7a74'; g.lineWidth = 6; rr(g, w / 2 - 40, 20, 80, h - 40, 30); g.stroke(); g.fillStyle = '#e0b54c'; g.beginPath(); g.ellipse(w / 2 - 12, h * .55, 16, 6, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w / 2 + 14, h * .5, 6, 22, .3, 0, TAU); g.fill(); };
export default { at: k => k == 'vac' ? 2 : 0, id: 'fall', nm: '깃털과 동전', sub: '공기를 빼면 무엇이 먼저 떨어질까요', n: 6, safe: '유리관은 어른과 함께 · 펌프는 게임에서만', life: '아폴로 15호 우주인이 공기가 없는 달에서 망치와 깃털을 함께 떨어뜨렸어요.', make: A => make(A), pic };
