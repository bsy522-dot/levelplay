// 첫 화면 뒤에 살아 있는 실험대: 무지개 지시약 컵, 끓는 플라스크, 색이 바뀌는 불꽃, 부푸는 풍선, 도는 원자
import { T, V, C, PI, TAU, BY, S, cam, R, W, H, lathe, glassM, liqM, ms, std, puff, port, low, glow } from './base.js';
import { vessel, hotplate, lamp } from './kit.js';
const G = new T.Group(); let on = 0, tt = 0, fq = V();
/* 지시약 무지개: 산성 빨강 → 중성 보라 → 염기성 파랑·초록·노랑 */
const RB = ['#e8264f', '#d6338f', '#8b3fc9', '#3f5fe0', '#1fa58f', '#c9d43a'];
const cups = RB.map((c, i) => { const v = vessel({ r: .028, h: .06, cap: 100, marks: 0, kind: 'cup', col: c, a: .82 }); v.set(68); const a = (i - 2.5) * .18; v.G.position.set(Math.sin(a) * .52, BY, Math.cos(a) * .52 - .4); G.add(v.G); return v; });
/* 끓는 둥근 플라스크 */
const hp = hotplate(); hp.G.position.set(-.27, BY, -.2); hp.set(.8); G.add(hp.G);
const fl = new T.Group(); fl.position.set(-.27, BY + .063, -.2); G.add(fl); ms(lathe([[0, 0], [.03, .004], [.055, .035], [.06, .065], [.05, .1], [.018, .125], [.016, .19], [.019, .195]], 48), glassM({ opacity: .22 }), 0, 0, 0, fl).renderOrder = 3; ms(new T.SphereGeometry(.056, 40, 24, 0, TAU, PI * .42, PI * .58), liqM('#ff8a3d', { opacity: .78 }), 0, .062, 0, fl).renderOrder = 1;
/* 알코올램프: 불꽃 색이 원소마다 바뀐다 */
const lp = lamp(); lp.G.position.set(.25, BY, -.16); lp.cap.visible = false; G.add(lp.G); const FC = [['#ff2a4a', '#ff7088'], ['#ffd21f', '#ffe86a'], ['#c08bff', '#e3c9ff'], ['#26d0a0', '#7affd2'], ['#ff6a1f', '#ffa86a']];
/* 풍선 병 */
const bt = new T.Group(); bt.position.set(.08, BY, -.3); G.add(bt); ms(lathe([[0, 0], [.03, 0], [.034, .01], [.034, .12], [.012, .16], [.011, .18], [0, .18]], 32), glassM({ opacity: .3 }), 0, 0, 0, bt).renderOrder = 3; ms(new T.CylinderGeometry(.032, .032, .05, 28).translate(0, .026, 0), liqM('#f7e6c0', { opacity: .7 }), 0, 0, 0, bt).renderOrder = 1; const bal = ms(new T.SphereGeometry(1, 32, 24).scale(1, 1.15, 1), std('#ff5d73', .35, 0, { envMapIntensity: 1 }), 0, .23, 0, bt);
/* 원자 모형 */
const at = new T.Group(); at.position.set(-.06, BY + .42, -.42); G.add(at); const pm = std('#ff5d73', .3), nm = std('#9fb3d8', .35), em = new T.MeshBasicMaterial({ color: '#4fd6ff', toneMapped: false }); for (let i = 0; i < 12; i++) { const q = V(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(i ? .022 + R() * .01 : 0); ms(new T.SphereGeometry(.016, 18, 12), i % 2 ? nm : pm, q.x, q.y, q.z, at); }
const orb = [0, 1, 2].map(i => { const g = new T.Group(); g.rotation.set(PI / 2 + (i - 1) * .9, i * .7, 0); at.add(g); ms(new T.TorusGeometry(.12, .0015, 6, 96), new T.MeshBasicMaterial({ color: '#8fe8dc', transparent: true, opacity: .6, toneMapped: false }), 0, 0, 0, g).castShadow = false; const e = ms(new T.SphereGeometry(.009, 14, 10), em, .12, 0, 0, g); return { g, e, a: i * 2.1, w: 1.6 + i * .3 }; });
/* 선물 보여 주기: 잠깐 그 자리로 다가갔다가 돌아온다 */ let fc = null, fk = 0; export const focus = (p, s = 5) => { fc = { p: p.clone(), t: s }; };
export const tick = (dt, t) => { tt += dt; if (!on) return; const po = port(), d = po ? 2.45 : low() ? 1.5 : 1.6, y = Math.sin(tt * .11) * .25 + (po ? 0 : .12), p = .44, tg = V(0, BY + .08, -.14); cam.position.set(tg.x + Math.sin(y) * Math.cos(p) * d, tg.y + Math.sin(p) * d, tg.z + Math.cos(y) * Math.cos(p) * d);
  if (fc) { fc.t -= dt; if (fc.t <= 0) fc = null; } fk += ((fc ? 1 : 0) - fk) * (1 - Math.exp(-dt * 2.5)); if (fk > .002 && (fc || fk > .002)) { const q = (fc || { p: fq }).p; fq = q; const fd = po ? 1.05 : .75, ft = q.clone().add(V(0, .12, 0)), e = fk * fk * (3 - 2 * fk); cam.position.lerp(V(ft.x, ft.y + Math.sin(.32) * fd, ft.z + Math.cos(.32) * fd), e); tg.lerp(ft, e); } cam.lookAt(tg); po ? cam.setViewOffset(W, H, 0, H * .17, W, H) : cam.setViewOffset(W, H, -W * .22, 0, W, H);
  if (R() < dt * 30) puff(fl.localToWorld(V((R() - .5) * .06, .02 + R() * .03, (R() - .5) * .06)), { c: '#fff2c4', s: .006, v: [0, .12, 0], j: .02, l: .5, a: .7, gr: 1 }); if (R() < dt * 8) puff(fl.localToWorld(V(0, .2, 0)), { c: '#ffffff', s: .05, v: [0, .14, 0], j: .04, l: 2.2, a: .22, gr: 3 });
  const i = Math.floor(tt / 2.4) % FC.length; lp.F.set(1.1 + .1 * Math.sin(tt * 9), FC[i][0], FC[i][1]); const b = .045 + .02 * (.5 + .5 * Math.sin(tt * .7)); bal.scale.set(b, b, b); bal.position.y = .18 + b * 1.05;
  at.rotation.y = tt * .3; for (const o of orb) { o.a += dt * o.w; o.e.position.set(Math.cos(o.a) * .12, Math.sin(o.a) * .12, 0); } };
export const hide = () => { on = 0; S.remove(G); glow.intensity = 0; cam.clearViewOffset(); };
export const show = () => { on = 1; S.add(G); };
