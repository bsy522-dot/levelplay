// 식초 + 베이킹소다 풍선: 넣은 양으로 이산화 탄소가 얼마나 생기는지 계산(탄산수소 나트륨 84.006 g/mol, 기체 1 mol = 24.47 L, 25도). 모자란 쪽이 양을 정한다
import { T, V, PI, TAU, BY, clamp, mix, R, lathe, glassM, liqM, plM, ms, std, puff, snd, tween, ease, back, lerpC } from './base.js';
import { jar, spoon } from './kit.js';
import { carry, holder, sc, near2, hitS } from './hands.js';
import { bg, rr, circ, label, arrowL } from './ui.js';
const MS = 84.006, MA = 60.05, VM = 24.47, SP = 2; // 숟가락 하나 2 g(게임 속 작은 숟가락), 식초 100 mL 에 아세트산 약 5 g
const PROF = [[0, 0], [.046, 0], [.048, .006], [.017, .1], [.015, .132], [.018, .136]], FH = .1; // 삼각 플라스크 속 모양
const rIn = y => y < FH ? mix(.044, .015, y / FH) : .013;
const volTo = y => { let v = 0; for (let i = 0; i < 40; i++) { const a = y * i / 40, b = y * (i + 1) / 40, r = rIn((a + b) / 2); v += PI * r * r * (b - a); } return v * 1e6; }; // mL
const hOfV = ml => { let lo = 0, hi = .13; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; volTo(m) < ml ? lo = m : hi = m; } return lo; };
const COL = ['#ff5d73', '#12b99a', '#ffb800'];
function make(A) {
  const G = A.G, D = { vin: 0, sp: 0, co: 0, nl: 0, r: 0, on: 0, lift: 0, foam: 0, res: [], round: 0, pour: 0 };
  /* 플라스크와 식초 */
  const fk = new T.Group(); fk.position.set(0, BY, 0); G.add(fk); ms(lathe(PROF, 48), glassM({ opacity: .2 }), 0, 0, 0, fk).renderOrder = 3; const lqM = liqM('#fbf6e6', { opacity: .55 }); let lq = null;
  const setLq = ml => { if (lq) { fk.remove(lq); lq.geometry.dispose(); } lq = null; if (ml < 1) return; const y = hOfV(ml), P = [[0, .002]]; for (let i = 0; i <= 10; i++) { const yy = .002 + (y - .002) * i / 10; P.push([rIn(yy) * .99, yy]); } P.push([0, y]); lq = ms(lathe(P, 36), lqM, 0, 0, 0, fk); lq.renderOrder = 1; lq.castShadow = false; };
  const foam = ms(new T.CylinderGeometry(1, 1, 1, 28).translate(0, .5, 0), std('#ffffff', .9, 0, { transparent: true, opacity: .85 }), 0, 0, 0, fk); foam.renderOrder = 2; foam.visible = false;
  const vb = new T.Group(); vb.position.set(-.2, BY, .05); G.add(vb); ms(lathe([[0, 0], [.034, 0], [.036, .004], [.036, .09], [.038, .093]], 36), glassM({ opacity: .22 }), 0, 0, 0, vb).renderOrder = 3; const vq = ms(new T.CylinderGeometry(.034, .034, 1, 32).translate(0, .5, 0), liqM('#fbf6e6', { opacity: .55 }), 0, .003, 0, vb); vq.renderOrder = 1; let vLeft = 150; const vSet = () => { vq.scale.y = Math.max(.001, vLeft / 1e6 / (PI * .034 * .034)); };
  const strM = liqM('#fbf6e6', { opacity: .6 }), stream = ms(new T.CylinderGeometry(.003, .004, 1, 10).translate(0, -.5, 0), strM, 0, 0, 0, G); stream.visible = false; stream.castShadow = false;
  /* 베이킹소다 통과 숟가락 */
  const jr = jar('#ffffff', '#4fc3f7', 1.1); jr.G.position.set(.22, BY, -.04); G.add(jr.G); const spn = spoon(); spn.G.position.set(.22, BY + .1, .03); spn.G.rotation.y = -.4; G.add(spn.G); const spHome = spn.G.position.clone();
  /* 풍선 */
  const bl = new T.Group(), bM = std(COL[0], .32, 0, { envMapIntensity: 1.1 }); G.add(bl); const neck = ms(new T.CylinderGeometry(.009, .011, .026, 20, 1, true).translate(0, .013, 0), bM, 0, 0, 0, bl); const lip = ms(new T.TorusGeometry(.0105, .003, 8, 24).rotateX(PI / 2), bM, 0, .001, 0, bl); const body = ms(new T.SphereGeometry(1, 36, 24), bM, 0, 0, 0, bl); const inS = ms(new T.SphereGeometry(.012, 12, 8, 0, TAU, 0, PI / 2).scale(1, .5, 1), std('#ffffff', .95), 0, .03, 0, bl); inS.visible = false;
  const BL0 = V(.14, BY + .014, .13); const blRest = () => { bl.position.copy(BL0); bl.rotation.set(0, 0, PI / 2 + .05); D.on = 0; D.lift = 0; };
  const shape = () => { const r = D.r; if (r < .021) { body.scale.set(.016, .03, .016); body.position.set(0, .05, 0); } else { body.scale.setScalar(r); body.position.set(0, .024 + r * .92, 0); } inS.visible = D.sp > 0 && D.lift < .5 && !D.dump; };
  const mouth = () => D.on ? fk.localToWorld(V(0, .136, 0)) : bl.localToWorld(V(0, 0, 0));
  const vw = () => A.look(V(0, BY + .08, .05), A.fitD(.56, .32), 0, .5);
  const vol = () => D.co * VM; // L
  /* 한 판: 식초 붓기 → 숟가락 → 풍선 씌우기 → 세우기 → 지켜보기 */
  const pourVin = async (t) => { if (D.round > 0) { A.toast(`식초는 그대로 ${t} mL`); const s = D.vin; await new Promise(r => { const f0 = vLeft; vLeft = Math.max(0, vLeft - t); vSet(); tween(.8, k => { D.vin = mix(s, t, k); setLq(D.vin); }, r); }); return; }
    A.say(`식초 컵을 꾹 눌러 <b>${t} mL</b>만 부어요`, 'pour'); let res = 0;
    A.hot = [holder(() => vb.position.clone().add(V(0, .06, 0)), { r: 58, start: () => { D.pour = 1; }, end: () => { D.pour = 0; const e = Math.abs(D.vin - t); if (D.vin < t - 6) { if (D.vin > 2) A.toast('조금 더 부어요'); return; } A.grade(e <= 6 ? 2 : e <= 14 ? 1 : 0, sc(fk.localToWorld(V(0, .14, 0))), { t: e <= 6 ? `딱 ${Math.round(D.vin)} mL!` : `${Math.round(D.vin)} mL` }); A.did('hold'); res = 1; } })];
    A.cue = () => { const a = sc(vb.position.clone().add(V(0, .1, 0))); return { x: a.x, y: a.y, up: 30, lab: D.pour ? '' : '꾹', v: 'hold', hand: D.pour ? null : 'hold', arrow: D.pour ? 0 : 1, bar: { p: D.vin / (t * 1.6), z0: (t - 6) / (t * 1.6), z1: (t + 6) / (t * 1.6), t: `식초 ${Math.round(D.vin)} mL` } }; };
    await A.wait(() => res && !D.pour); A.hot = []; A.cue = null; };
  const spoons = async (n) => { A.say(`숟가락으로 베이킹소다를 <b>${n}번</b> 떠서 풍선에 넣어요`, 'spoon'); const s0 = D.sp;
    A.hot = [carry(spn.G, { y: BY + .1, po: () => spn.G.localToWorld(V(0, 0, .06)), down: () => { if (spn.heap.visible) return; spn.heap.visible = true; snd.tone(300, .1, .08, 'triangle', 200); }, drop: (p, e) => { if (spn.heap.visible && hitS(e, mouth(), 54)) { D.sp++; spn.heap.visible = false; snd.plop(); A.did('drag'); puff(mouth(), { c: '#ffffff', s: .008, n: 8, v: [0, .05, 0], j: .08, l: .5, a: .9 }); A.toast(`베이킹소다 ${D.sp * SP} g`, 1.2); } const f = spn.G.position.clone(); tween(.3, k => spn.G.position.lerpVectors(f, spHome, ease(k))); } })];
    A.cue = () => { const a = sc(spn.G.localToWorld(V(0, 0, .03))), b = sc(mouth()); return { x: b.x, y: b.y, up: 40, lab: `${D.sp - s0} / ${n}`, v: 'drag', hand: 'drag', hx: a.x, hy: a.y, tx: b.x, ty: b.y }; };
    await A.wait(() => D.sp - s0 >= n); A.hot = []; A.cue = null; };
  const fit = async () => { A.say('풍선을 끌어 플라스크 입구에 씌워요', 'hand'); let ok = 0;
    A.hot = [carry(bl, { y: BY + .2, po: () => bl.localToWorld(V(0, .04, 0)), move: () => { bl.rotation.z = mix(bl.rotation.z, 2.4, .2); }, drop: (p, e) => { if (hitS(e, fk.localToWorld(V(0, .136, 0)), 64)) { ok = 1; D.on = 1; snd.snap(); A.did('drag'); const f = bl.position.clone(), to = fk.localToWorld(V(0, .132, 0)); tween(.25, k => bl.position.lerpVectors(f, to, ease(k))); } else { const f = bl.position.clone(); tween(.3, k => bl.position.lerpVectors(f, BL0, ease(k)), () => blRest()); } } })];
    A.cue = () => { const a = sc(bl.localToWorld(V(0, .04, 0))), b = sc(fk.localToWorld(V(0, .136, 0))); return { x: a.x, y: a.y, up: 34, lab: '풍선', v: 'drag', hand: 'drag', tx: b.x, ty: b.y }; };
    await A.wait(() => ok); A.hot = []; A.cue = null; bl.rotation.set(0, 0, 2.3); };
  const liftUp = async () => { A.say('풍선을 위로 세워 베이킹소다를 떨어뜨려요', 'hand'); let y0 = 0;
    A.hot = [{ p: () => bl.localToWorld(V(0, .05, 0)), r: 70, down(e) { y0 = e.clientY; }, move(e) { D.lift = clamp((y0 - e.clientY) / 90 + D.l0); }, up() { D.l0 = D.lift; } }]; D.l0 = 0;
    A.cue = () => { const a = sc(bl.localToWorld(V(0, .05, 0))); return { x: a.x, y: a.y, up: 34, lab: '위로', v: 'up', hand: 'up' }; };
    await A.wait(() => D.lift > .85); A.did('up'); A.hot = []; A.cue = null; D.lift = 1; D.dump = 1; snd.whoosh(); const nS = D.sp * SP / MS, nA = D.vin * .05 / MA; D.nl = Math.min(nS, nA); D.lim = nS < nA ? 's' : 'a'; D.left = Math.max(0, nS - nA) * MS; for (let i = 0; i < 14; i++) puff(fk.localToWorld(V((R() - .5) * .01, .12 - i * .006, (R() - .5) * .01)), { c: '#ffffff', s: .006, v: [0, -.2, 0], j: .02, l: .4, a: .9 });
    await A.wait(() => D.co >= D.nl * .97); D.co = D.nl; await A.sleep(.4); };
  const reset = async c => { const f = bl.position.clone(); tween(.4, k => { bl.position.lerpVectors(f, f.clone().add(V(.3, .2, 0)), k); }); await A.sleep(.4); D.co = 0; D.r = 0; D.dump = 0; D.sp = 0; D.foam = 0; D.vin = 0; setLq(0); D.left = 0; bM.color.set(c); blRest(); bl.scale.setScalar(.01); tween(.4, k => bl.scale.setScalar(Math.max(.01, back(k)))); vLeft = 150; vSet(); };
  const round = async (t, n) => { await pourVin(t); await spoons(n); await fit(); await liftUp(); const L = vol(), d = Math.cbrt(L * 1e-3 * 3 / (4 * PI)) * 200; D.res.push({ t, g: n * SP, L, d, lim: D.lim, left: D.left }); snd.great(); A.banner(`이산화 탄소 ${L.toFixed(2)} L`, `풍선 지름 약 ${Math.round(d)} cm` + (D.left > .2 ? ` · 베이킹소다 ${D.left.toFixed(1)} g 남음` : '')); await A.sleep(2.2); D.round++; };
  const guess1 = () => A.ask({ q: '식초에 베이킹소다를 넣으면 풍선이 어떻게 될까요?', ops: [{ t: '부풀어요' }, { t: '쪼그라들어요' }, { t: '그대로예요' }], ok: 0 });
  const guess2 = () => A.ask({ q: '식초는 그대로 두고 베이킹소다를 <b>2배</b> 넣으면 풍선은?', ops: [{ t: '2배로 커져요' }, { t: '조금만 더 커져요' }, { t: '그대로예요' }], ok: 1 });
  const guess3 = () => A.ask({ q: '이번엔 베이킹소다를 또 <b>2배</b>(4숟가락) 넣어요. 풍선은?', ops: [{ t: '2배로 커져요' }, { t: '조금만 더 커져요' }, { t: '거의 그대로예요' }], ok: 2 });
  const say2 = (k, ok, a, b) => A.banner(ok ? '맞혔어요!' : a, b);
  const why1 = () => A.why({ t: '거품 속 기체가 풍선을 부풀려요', p: A.lv == 0 ? '식초와 베이킹소다가 만나 보글보글 기체(이산화 탄소)가 생겼어요. 기체가 풍선 안을 채웠어요.' : '식초(산)와 베이킹소다(염기)가 만나면 이산화 탄소 기체가 생겨요. 둘 중 하나가 다 쓰이면 더는 생기지 않아요. 그래서 모자란 쪽이 기체의 양을 정해요.', fm: A.lv >= 3 ? 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂ · 기체 1 mol ≈ 24.47 L (25도)' : A.lv >= 2 ? '베이킹소다 84 g → 이산화 탄소 약 24 L' : '', life: '빵과 쿠키가 부푸는 것도 베이킹소다가 이산화 탄소를 내기 때문이에요.',
    draw: (g, w, h, t) => { bg(g, w, h); const R2 = D.res; if (R2.length > 1) { const mx = Math.max(...R2.map(r => r.L)); R2.forEach((r, i) => { const x = w * (i + .5) / R2.length, rad = 30 + 70 * Math.cbrt(r.L / mx) * Math.min(1, t / 1.2); circ(g, x, h * .48, rad, COL[i]); circ(g, x - rad * .35, h * .48 - rad * .35, rad * .18, 'rgba(255,255,255,.5)'); label(g, `${r.g} g`, x, h * .82, 22, '#1d2b2f'); label(g, `${r.L.toFixed(2)} L`, x, h * .92, 20, '#5b6b6e', 0); if (r.lim == 'a') label(g, '식초가 모자라요', x, h * .12, 18, '#ff5d73'); }); }
      else { g.fillStyle = 'rgba(255,255,255,.85)'; rr(g, w * .38, h * .45, w * .24, h * .45, 20); g.fill(); g.fillStyle = '#fbf6e6'; rr(g, w * .39, h * .66, w * .22, h * .23, 14); g.fill(); for (let i = 0; i < 16; i++) { const f = (t * .7 + i / 16) % 1; circ(g, w * .41 + ((i * 37) % 100) / 100 * w * .18, h * .88 - f * h * .62, 4 + i % 3 * 2, `rgba(15,110,106,${.7 * (1 - f)})`); } const r = 50 + 20 * Math.sin(t * 2); circ(g, w * .5, h * .25, r, COL[0]); label(g, 'CO₂', w * .5, h * .25, 26, '#fff'); } } });
  return {
    async run(from) { vSet(); blRest(); shape(); vw(); A.step(0); const fr = n => () => { D.res = (A.kd.res || []).map(r => ({ ...r })); D.round = n; }, kr = () => A.keep('res', D.res.map(r => ({ ...r }))), g1 = () => guess1().then(k => A.keep('k1', k));
      if (A.lv == 0) return A.seq(from, [g1, [async () => { A.step(1); await round(50, 2); kr(); say2(0, A.kd.k1 == 0, '부풀었어요!', '기체가 생겨서 부풀어요'); await A.sleep(1); }, fr(1)], async () => { A.step(3); await why1(); }]);
      await A.seq(from, [g1, [async () => { A.step(1); await round(50, 1); kr(); say2(0, A.kd.k1 == 0, '부풀었어요!', '기체가 생겨서 부풀어요'); await A.sleep(1.2); }, fr(1)],
        [async () => { await reset(COL[1]); A.step(2); const k2 = await guess2(); await round(50, 2); kr(); const r0 = D.res[0], r1 = D.res[1]; say2(1, k2 == 1, '조금만 더 커졌어요', `${r0.L.toFixed(2)} L → ${r1.L.toFixed(2)} L · 식초가 먼저 다 쓰였어요`); await A.sleep(1.4); }, fr(2)],
        A.lv >= 2 && [async () => { await reset(COL[2]); const k3 = await guess3(); await round(50, 4); kr(); say2(2, k3 == 2, '거의 그대로예요', '식초가 모자라 베이킹소다가 남았어요'); await A.sleep(1.4); }, fr(3)],
        async () => { A.step(3); await why1(); }]); },
    tick(dt, t) {
      /* 식초 붓기 */ const k = vb.userData.k = mix(vb.userData.k || 0, D.pour ? 1 : 0, 1 - Math.exp(-dt * 7)); vb.position.set(mix(-.2, -.075, k), BY + k * .16, mix(.05, 0, k)); vb.rotation.z = -k * 1.5;
      if (D.pour && k > .85 && vLeft > 0) { const q = 18 * dt; D.vin += q; vLeft -= q; vSet(); setLq(D.vin); const a = vb.localToWorld(V(.036, .09, 0)); stream.visible = true; stream.position.copy(a); stream.scale.y = Math.max(.001, a.y - BY - .01 - hOfV(D.vin)); snd.hum('pour', 800, .7, .1); } else { stream.visible = false; snd.hum('pour', 800, .7, 0); }
      /* 반응: 남은 양에 비례해 빠르게 */ if (D.dump && D.co < D.nl) { const r = Math.max(.0004, (D.nl - D.co) * 1.1) * dt; D.co = Math.min(D.nl, D.co + r); D.foam = Math.min(1, D.foam + r * 60); snd.hum('fizz', 5600, .8, .06 * Math.min(1, (D.nl - D.co) * 60)); if (R() < .7) puff(fk.localToWorld(V((R() - .5) * .05, .005 + R() * hOfV(D.vin), (R() - .5) * .05)), { c: '#ffffff', s: .005, v: [0, .1, 0], j: .03, l: .5, a: .9, gr: 1 }); } else { snd.hum('fizz', 5600, .8, 0); D.foam = Math.max(0, D.foam - dt * .08); }
      const fy = hOfV(D.vin), fh = D.foam * .03; foam.visible = D.foam > .02 && D.vin > 1; if (foam.visible) { foam.position.y = fy; const rr2 = rIn(fy + fh / 2) * .97; foam.scale.set(rr2, fh, rr2); }
      /* 풍선 */ const target = D.on ? Math.max(.018, Math.cbrt(vol() * 1e-3 * 3 / (4 * PI))) : 0; D.r = mix(D.r, target, 1 - Math.exp(-dt * 6)); if (D.on) { bl.rotation.z = mix(bl.rotation.z, mix(2.3, 0, D.lift), .25); bl.position.copy(fk.localToWorld(V(0, .132, 0))); } shape();
      const L = [{ t: '식초', v: Math.round(D.vin), u: 'mL' }, { t: '베이킹소다', v: D.sp * SP, u: 'g' }]; if (A.lv >= 1 && D.dump) L.push({ t: '이산화 탄소', v: vol().toFixed(2), u: 'L' }); if (A.lv >= 2 && D.dump) L.push({ t: '풍선 지름', v: Math.round(D.r * 200), u: 'cm' }); A.readout(L);
      A.tag('j', sc(jr.G.position.clone().add(V(0, 0, .04))), '베이킹소다', { below: 1 }); if (vb.userData.k < .1) A.tag('v', sc(vb.position.clone().add(V(0, 0, .04))), '식초', { below: 1 }); },
    free() { snd.hum('pour', 800, .7, 0); snd.hum('fizz', 5600, .8, 0); if (lq) lq.geometry.dispose(); }
  };
}
const pic = (g, w, h) => { bg(g, w, h, '#fff1f3', '#eefaf6'); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(w * .36, h * .92); g.lineTo(w * .64, h * .92); g.lineTo(w * .54, h * .5); g.lineTo(w * .46, h * .5); g.closePath(); g.fill(); g.fillStyle = '#fbf0d0'; g.fillRect(w * .4, h * .78, w * .2, h * .13); circ(g, w * .5, h * .27, 52, '#ff5d73'); circ(g, w * .47, h * .22, 10, 'rgba(255,255,255,.5)'); for (let i = 0; i < 8; i++) circ(g, w * (.43 + (i * 37 % 14) / 100), h * (.86 - (i % 4) * .06), 4, '#fff'); };
export default { id: 'gas', nm: '식초 풍선', sub: '베이킹소다를 2배 넣으면 풍선도 2배?', st: ['맞혀 보기', '풍선 부풀리기', ['두 배로 넣어 보기', 1], '왜 그럴까'], safe: '식초가 눈에 들어가지 않게', life: '빵과 쿠키가 부푸는 것도 베이킹소다가 이산화 탄소를 내기 때문이에요.', make: A => make(A), pic };
