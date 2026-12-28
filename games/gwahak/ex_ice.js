// 얼음 → 물 → 수증기: 얼음을 넣고 불을 켜면 온도가 오르다가 녹는 동안(0도)과 끓는 동안(100도) 멈춘다. 물의 비열·녹는 열·끓는 열(위키백과 '물의 성질')로 계산
import { T, V, PI, TAU, BY, clamp, mix, R, glassM, liqM, plM, metM, ms, std, rbox, puff, snd, tween, ease, lerpC } from './base.js';
import { vessel, hotplate, thermo, stand } from './kit.js';
import { carry, knob, rubber, sc, near2, hitS } from './hands.js';
import { bg, rr, circ, label, arrowL } from './ui.js';
/* 물: 얼음 비열 2.03, 물 비열 4.184 J/g·도, 녹는 열 333.55 J/g, 끓는 열 2257 J/g */
const CI = 2.03, CW = 4.184, LF = 333.55, LV = 2257, SPD = 6;
const graph = (g, w, h, P, o = {}) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fbfdfc'; g.fillRect(0, 0, w, h); const x0 = o.l ?? 30, y0 = h - (o.b ?? 18), x1 = w - 8, y1 = 8, tm = Math.max(30, P.length ? P[P.length - 1][0] * 1.1 : 30), X = t => x0 + (x1 - x0) * t / tm, Y = c => y0 + (y1 - y0) * (c + 20) / 130;
  g.strokeStyle = '#dbe5e2'; g.lineWidth = 1; for (const c of [0, 100]) { g.beginPath(); g.moveTo(x0, Y(c)); g.lineTo(x1, Y(c)); g.stroke(); label(g, String(c), x0 - 4, Y(c), o.fs || 11, '#5b6b6e', 0, 'right'); }
  if (o.zones) { g.fillStyle = 'rgba(79,214,255,.16)'; for (const [a, b, c] of o.zones) { g.fillStyle = c; g.fillRect(X(a), y1, X(b) - X(a), y0 - y1); } }
  g.strokeStyle = '#ff5d73'; g.lineWidth = o.lw || 2.5; g.lineJoin = 'round'; g.beginPath(); P.forEach(([t, c], i) => i ? g.lineTo(X(t), Y(c)) : g.moveTo(X(t), Y(c))); g.stroke(); if (P.length) { const [t, c] = P[P.length - 1]; circ(g, X(t), Y(c), (o.lw || 2.5) * 1.6, '#ff5d73'); } return { X, Y }; };
function make(A) {
  const G = A.G, D = { mi: 0, mw: 0, T: -10, heat: 0, P: [], tt: 0, m0: 0, ph: 0, mk: [], E: 0, boil: 0, g0: 0 };
  const hp = hotplate(); hp.G.position.set(0, BY, 0); G.add(hp.G); const bk = vessel({ r: .036, h: .1, cap: 250, col: '#d8efff', a: .42 }); bk.G.position.set(0, BY + hp.topY, 0); G.add(bk.G);
  const sd = stand(.42); sd.G.position.set(.14, BY, .02); G.add(sd.G); const th = thermo(); th.G.position.set(.016, BY + hp.topY + .008, -.01); th.G.rotation.z = -.08; G.add(th.G); const arm = ms(new T.BoxGeometry(.13, .008, .008), metM('#c9cfd6', .25), .085, BY + .3, -.02, G); ms(new T.BoxGeometry(.018, .02, .02), plM('#1f7a74'), .03, BY + .3, -.015, G);
  /* 얼음 틀과 얼음 */
  const tray = ms(rbox(.17, .022, .11, .012), plM('#7fd1ff', .3), -.2, BY, .1, G); const iceM = std('#eaf8ff', .12, 0, { transparent: true, opacity: .78, envMapIntensity: 1.6 }), cubes = [];
  for (let i = 0; i < 6; i++) { const o = new T.Group(); ms(rbox(.022, .022, .022, .005), iceM, 0, 0, 0, o).renderOrder = 2; o.position.set(-.25 + (i % 3) * .05, BY + .022, .075 + Math.floor(i / 3) * .05); o.rotation.y = R() * .4; o.home = o.position.clone(); G.add(o); cubes.push(o); }
  const inB = () => cubes.filter(c => c.in);
  const P2 = (p, y = 0) => sc(p.clone().add(V(0, y, 0))), bkTop = () => bk.top(V());
  const cv = document.createElement('canvas'); cv.width = 340; cv.height = 208; const cg = cv.getContext('2d');
  const look0 = () => A.look(V(-.04, BY + .1, .05), A.fitD(.46, .34), 0, .55), look1 = () => A.look(V(0, BY + .12, 0), A.fitD(.32, .34), 0, .42);
  /* 단계 */
  const guess = async () => { A.step(0); look0(); D.guess = await A.ask({ q: '얼음을 계속 데우면, 얼음이 <b>녹는 동안</b> 온도는 어떻게 될까요?', ops: [{ t: '계속 올라가요' }, { t: '0도에서 잠시 멈춰요' }, { t: '조금씩 내려가요' }], ok: 1 }); A.keep('g', D.guess); };
  const addIce = async () => { A.step(1); look0(); A.say(A.lv == 0 ? '얼음을 비커에 넣어요' : '얼음을 비커에 넣어요. 많이 넣을수록 오래 걸려요', 'hand'); const need = A.lv == 0 ? 3 : 4;
    A.hot = cubes.map(o => carry(o, { y: BY + .2, off: () => o.in, drop: (p, e) => { if (hitS(e, bk.mouth(), 64)) { o.in = 1; D.mi += 10; D.m0 += 10; snd.clink(); A.did('drag'); const n = inB().length - 1, to = bk.G.position.clone().add(V(Math.cos(n * 2.1) * .012 * (n > 0), .006 + Math.floor(n / 3) * .02, Math.sin(n * 2.1) * .012 * (n > 0))); const f = o.position.clone(); o.slot = to; tween(.3, t => o.position.lerpVectors(f, to, ease(t))); } else { const f = o.position.clone(); tween(.3, t => o.position.lerpVectors(f, o.home, ease(t))); snd.put(); } } }));
    A.cue = () => { const o = cubes.find(q => !q.in); if (!o || inB().length >= need) { const b = A.bpos('go'); return b ? { x: b.x, y: b.y, up: 26, lab: '데우기', v: 'btn', hand: 'tap', hx: b.x, hy: b.y + 20 } : null; } /* 얼음이 다 들어가면 데우기 단추를 가리킨다 */ const a = P2(o.position, .02), b = sc(bk.mouth()); return { x: a.x, y: a.y, up: 34, lab: '얼음', v: 'drag', hand: 'drag', tx: b.x, ty: b.y }; };
    A.acts([{ k: 'go', t: '이제 데워요', i: 'fire', c: 'g' }], k => { if (k == 'go' && inB().length >= need) D.go = 1; else if (k == 'go') A.toast(`얼음을 ${need}개는 넣어요`); });
    await A.wait(() => D.go || inB().length == 6); A.acts(null); A.hot = []; A.cue = null; };
  const mark = (k, ok) => { if (!ok) { A.grade(0, A.bpos('mark') || { x: 200, y: 400 }, { t: '아직 오르고 있어요' }); return; } const late = D.tt - D.mk[k]; A.grade(late < 2.5 ? 2 : 1, A.bpos('mark') || { x: 200, y: 400 }, { t: late < 2.5 ? '딱 멈췄을 때!' : '멈춘 것 맞아요' }); A.did('mark'); D.ok[k] = 1; };
  const heatUp = async () => { A.step(2); look1(); A.say('손잡이를 돌려 불을 켜요', 'fire'); D.ok = {}; D.run = 1; D.zs = [[0, 0]];
    A.hot = [knob(() => sc(hp.knob(V())), t => { D.heat = t; hp.set(t); }, { p: () => hp.knob(V()), r: 64 })];
    A.acts([{ k: 'mark', t: '멈췄다!', i: 'mark', c: 'm' }], (k, d) => { if (k != 'mark' || !d) return; const pl = D.ph == 1 ? 0 : D.ph == 3 ? 1 : -1; if (pl < 0 || D.ok[pl]) mark(0, 0); else mark(pl, 1); });
    A.cue = () => { if (D.heat < .3) { const c = sc(hp.knob(V())); return { x: c.x, y: c.y, up: 70, lab: '불 켜기', v: 'turn', hand: 'turn', dial: [D.heat, .6, 1], dr: 52 }; } const pl = D.ph == 1 ? 0 : D.ph == 3 ? 1 : -1, b = A.bpos('mark'); if (pl >= 0 && !D.ok[pl] && b) return { x: b.x, y: b.y, up: 26, lab: '지금!', now: 1, v: 'mark', hand: 'tap', hx: b.x, hy: b.y + 26 }; const p = sc(th.G.localToWorld(V(0, .1, 0))); return { x: p.x, y: p.y, up: 30, lab: '온도를 봐요', v: 'look', arrow: A.lv == 0 || A.idle > 3 ? 1 : 0, wait: 1 }; };
    let s1 = 0; await A.wait(() => { if (D.heat >= .3 && !s1) { s1 = 1; A.say(A.lv == 0 ? '온도가 멈추면 <b>멈췄다!</b>를 눌러요' : '온도를 지켜보다가 <b>멈추면</b> 단추를 눌러요', 'eye'); A.did('turn'); } return D.ph >= 4; });
    A.hot = []; A.cue = null; A.acts(null); const h0 = D.heat; tween(.8, t => { D.heat = mix(h0, 0, t); hp.set(D.heat); }); D.run = 0; await A.sleep(.8); };
  const why1 = () => A.why({ t: '녹는 동안·끓는 동안은 온도가 멈춰요', p: A.lv == 0 ? '불은 계속 켜져 있었는데, 얼음이 녹는 동안과 물이 끓는 동안은 온도가 그대로였어요.' : '들어간 열이 온도를 올리지 않고, 얼음 알갱이를 서로 떼어 놓는(녹이는) 데, 또 물 알갱이를 공기로 날려 보내는(끓이는) 데 쓰이기 때문이에요.', fm: A.lv >= 3 ? `녹는 열 = ${D.m0} g × 333.55 J/g ≈ ${(D.m0 * LF / 1000).toFixed(1)} kJ` : A.lv >= 2 ? '얼음은 0도에서 녹고, 물은 100도에서 끓어요' : '', life: '라면 물이 끓기 시작하면 불을 세게 해도 100도보다 뜨거워지지 않아요. 그래서 끓는 시간으로 요리 시간을 맞출 수 있어요.',
    draw: (g, w, h, t) => { bg(g, w, h); const P = D.P, tm = P.length ? P[P.length - 1][0] : 1, k = Math.min(1, t / 2.5), Q = P.filter(p => p[0] <= tm * k); const { X, Y } = graph(g, w, h * .72, Q, { l: 60, b: 30, fs: 20, lw: 5 }); const z = D.zs || []; const nm = ['얼음', '녹는 중', '물', '끓는 중']; z.forEach(([a, b], i) => { if (b > a && k > .3 + i * .15) label(g, nm[i], (X(a) + X(b)) / 2, i % 2 ? Y(i == 1 ? 0 : 100) - 22 : Y(i ? 55 : -8), 22, i % 2 ? '#1f7a74' : '#1d2b2f'); });
      const pt = (cx, st, s) => { for (let i = 0; i < 9; i++) { const a = i % 3, b = Math.floor(i / 3); let x = cx + (a - 1) * 22, y = h * .86 + (b - 1) * 14; if (st == 1) { x += Math.sin(t * 9 + i) * 2; } if (st == 2) { x += Math.sin(t * 3 + i * 2) * 10; y += Math.cos(t * 2.6 + i) * 5; } if (st == 3) { const f = (t * .5 + i / 9) % 1; y -= f * 40; x += Math.sin(i * 5) * 30 * f; } circ(g, x, y, 6, s); } }; pt(w * .2, 1, '#9ad8ff'); pt(w * .5, 2, '#4fa8ff'); pt(w * .8, 3, '#c9e6ff'); label(g, '얼음', w * .2, h * .97, 18, '#5b6b6e', 0); label(g, '물', w * .5, h * .97, 18, '#5b6b6e', 0); label(g, '수증기', w * .8, h * .97, 18, '#5b6b6e', 0); } });
  const ffAll = () => { for (const [i, o] of cubes.entries()) if (i < 4) { o.in = 1; o.visible = false; } D.m0 = 40; D.mw = 40; D.T = 100; D.ph = 4; D.P = [[0, -10], [3, 0], [10, 0], [18, 100], [24, 100]]; D.zs = [[0, 3], [3, 10], [10, 18], [18, 24]]; };
  return {
    async run(from) { const ffIce = () => { cubes.slice(0, 4).forEach((o, n) => { o.in = 1; o.slot = bk.G.position.clone().add(V(Math.cos(n * 2.1) * .012 * (n > 0), .006 + Math.floor(n / 3) * .02, Math.sin(n * 2.1) * .012 * (n > 0))); o.position.copy(o.slot); }); D.mi = D.m0 = 40; };
      await A.seq(from, [[guess, () => { D.guess = A.kd.g; }], [addIce, ffIce], [heatUp, () => { ffAll(); D.mi = 0; }]]); if (D.guess != null) D.guess == 1 ? A.banner('맞혔어요!', '0도에서 멈췄어요') : A.banner('0도에서 멈췄어요', '녹는 동안은 온도가 그대로예요'); await A.sleep(1.2); await why1(); },
    tick(dt, t) {
      if (D.run && D.heat > .02) { const Pw = mix(40, 500, D.heat), loss = Math.max(0, D.T - 20) * .35, ds = dt * SPD; let E = (Pw - loss) * ds; D.E += Pw * ds; D.tt += ds;
        for (let n = 0; n < 4 && E > 0; n++) { if (D.mi > 0 && D.T < 0) { const need = (0 - D.T) * D.mi * CI; if (E < need) { D.T += E / (D.mi * CI + D.mw * CW); E = 0; } else { D.T = 0; E -= need; } } else if (D.mi > 0) { const m = Math.min(D.mi, E / LF); D.mi -= m; D.mw += m; E -= m * LF; } else if (D.T < 100) { const need = (100 - D.T) * D.mw * CW; if (E < need) { D.T += E / (D.mw * CW); E = 0; } else { D.T = 100; E -= need; } } else { const m = Math.min(D.mw - 5, E / LV); D.mw -= Math.max(0, m); E = 0; } }
        const ph = D.mi > 0 && D.T < 0 ? 0 : D.mi > 0 ? 1 : D.T < 99.99 ? 2 : 3; if (ph != D.ph && ph > D.ph && D.ph < 4) { if (D.zs.length) D.zs[D.zs.length - 1][1] = D.tt; D.zs.push([D.tt, D.tt]); D.mk[ph == 1 ? 0 : ph == 3 ? 1 : 2] = D.tt; D.ph = ph; if (ph == 1) snd.tick(); if (ph == 3) snd.ding(); } if (D.zs && D.zs.length) D.zs[D.zs.length - 1][1] = D.tt; if (D.ph == 3) D.boil += dt; if (D.ph == 3 && (D.ok && D.ok[0] && D.ok[1] && D.boil > 2 || D.boil > 14)) D.ph = 4;
        if (!D.P.length || D.tt - D.P[D.P.length - 1][0] > .5) D.P.push([D.tt, D.T]); }
      else if (D.run && D.T > 20) D.T -= dt * SPD * .35 * (D.T - 20) / Math.max(1, D.mw * CW);
      /* 모양: 얼음 크기·물 높이·거품·김 */ const f = D.m0 ? Math.cbrt(D.mi / D.m0) : 1, lev = (D.mw + D.mi) / .997; bk.set(lev); const wy = bk.hOf(lev); let k = 0; for (const o of cubes) if (o.in) { o.scale.setScalar(Math.max(.001, f)); o.visible = f > .05; if (o.slot && D.mw > 2) { const fy = Math.max(.006, wy - .022 * f * .92); o.position.y = mix(o.position.y, bk.G.position.y + fy + (k % 3) * .002 + Math.floor(k / 3) * .004, .1); o.rotation.y += dt * .1 * Math.sin(t + k); } k++; }
      bk.color(lerpC('#d8efff', '#cfe9ff', clamp(D.mw / 40)), .42); th.set(D.T);
      if (D.T > 70 && D.mw > 3 && R() < dt * (D.T - 65) * (D.heat + .2) * 1.5) puff(bk.G.position.clone().add(V((R() - .5) * .05, .006 + R() * .01, (R() - .5) * .05)), { c: '#ffffff', s: .004 + (D.T > 99 ? .003 : 0), v: [0, wy * 6 + .05, 0], j: .02, l: .35, a: .9, gr: 1.2 });
      if (D.T > 85 && R() < dt * (D.T - 80) * .5) puff(bkTop().add(V((R() - .5) * .04, .02, (R() - .5) * .04)), { c: '#ffffff', s: .035, v: [0, .14, 0], j: .04, l: 2, a: .22 * (D.heat + .3), gr: 3 });
      snd.hum('boil', 260, .4, D.T > 95 ? .05 * D.heat : D.T > 70 ? .015 * D.heat : 0, 'lowpass');
      if (D.run || D.ph >= 4) { graph(cg, 340, 208, D.P, { zones: (D.zs || []).map(([a, b], i) => [a, b, i % 2 ? 'rgba(15,110,106,.14)' : 'rgba(0,0,0,0)']) }); const L = [{ cv }, { t: '온도', v: D.T.toFixed(A.lv >= 2 ? 1 : 0), u: '°C' }]; if (A.lv >= 1) L.push({ t: '얼음 · 물', v: `${Math.round(D.mi)} · ${Math.round(D.mw)}`, u: 'g' }); if (A.lv >= 3) L.push({ t: '넣은 열', v: (D.E / 1000).toFixed(1), u: 'kJ' }); A.readout(L); }
      if (D.run) A.tag('sp', sc(hp.G.position.clone().add(V(0, 0, .12))), `${SPD}배 빠르게`, { below: 1 }); A.tag('th', sc(th.G.localToWorld(V(0, .26, 0))), '온도계');
    },
    free() { snd.hum('boil', 260, .4, 0); }
  };
}
const pic = (g, w, h) => { bg(g, w, h, '#e8f6ff', '#edf3f1'); graph(g, w, h, [[0, -10], [4, 0], [12, 0], [20, 100], [30, 100]], { l: 36, b: 20, fs: 16, lw: 6 }); for (const [x, y] of [[60, 160], [84, 150], [72, 176]]) { g.fillStyle = '#ffffffcc'; rr(g, x, y, 22, 22, 5); g.fill(); g.strokeStyle = '#9ad8ff'; g.lineWidth = 3; g.stroke(); } };
export default { id: 'ice', nm: '얼음 → 물 → 수증기', sub: '녹는 동안 온도는 어떻게 될까?', st: ['맞혀 보기', '얼음 넣기', '데우며 온도 보기'], safe: '뜨거운 물·김은 어른과 함께', life: '라면 물이 끓으면 불을 세게 해도 100도보다 뜨거워지지 않아요.', make: A => make(A), pic };
