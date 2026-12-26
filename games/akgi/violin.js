// 3D 바이올린(앞판 볼록한 울림통·f구멍·목·소용돌이·지판·브리지·줄 넷), 활, 왼손 손가락. 길이 단위 cm
// 자리: 브리지 = z 0, 줄받이(너트) = z -32.8(줄 길이 32.8cm), 소용돌이 쪽이 -z, 앞판이 +y, G줄이 -x(연주자가 볼 때 왼쪽)
import { T, V, PI, add, grp, std, phys, cv, sheet, merge, at, rod, clamp, mix, S } from './base.js';
export const L = 32.8, ZN = -L, XB = [-1.725, -.575, .575, 1.725], XN = [-.8, -.27, .27, .8], RAD = [.042, .036, .032, .026];
export const OPEN = [55, 62, 69, 76], NAME = ['G', 'D', 'A', 'E'], KO = ['솔', '레', '라', '미'];
const yb = x => 4.85 - .1 * x * x, yn = x => 2.95 - .09 * x * x;
export const nutP = s => V(XN[s], yn(XN[s]), ZN), brP = s => V(XB[s], yb(XB[s]), 0);
/* 몸통 윤곽: 위끝 s=0 에서 아래끝 s=35.6 까지 반너비(cm). 위·아래 볼록, 가운데 C자 허리, 네 귀퉁이 */
const OUT = [[0, 0], [.25, 2.6], [.8, 4.6], [1.8, 6.2], [3.2, 7.3], [5, 8], [7.3, 8.35], [9.5, 8.2], [11.5, 7.7], [12.7, 7.25], [13.45, 7.5], [13.8, 6.55], [14.5, 5.98], [16, 5.66], [17.6, 5.55], [19.2, 5.7], [20.4, 6.05], [21.1, 6.45], [21.45, 7.1], [21.7, 8.45], [22.3, 8.75], [24, 9.6], [26, 10.2], [27.6, 10.36], [29.5, 10.15], [31.5, 9.4], [33.2, 8], [34.4, 6], [35.1, 3.8], [35.5, 1.8], [35.6, 0]];
const BL = 35.6, ZT = -19.5; // 몸통 위끝 z
export const wOf = s => { s = clamp(s, 0, BL); let i = 1; while (i < OUT.length - 1 && OUT[i][0] < s) i++; const [a, wa] = OUT[i - 1], [b, wb] = OUT[i], t = (s - a) / (b - a || 1), m = t * t * (3 - 2 * t); return mix(wa, wb, .35 * t + .65 * m); };
const arch = (s, v, h) => h * Math.sin(PI * clamp(s / BL, 0, 1)) ** .55 * Math.max(0, Math.cos(v * PI / 2)) ** 1.5;
/* 앞판 그림: 가문비나무 결 + 니스 색 + 테두리 줄(퍼플링) + f구멍 */
const VAR = [['#8c461a', '#bf7a35', '#4b1f08'], ['#6e2213', '#9a3d22', '#360e06'], ['#b0782f', '#d9a85a', '#6a3c12']];
const topTex = k => cv(1024, 2048, (g, w, h) => {
  const [c0, c1, c2] = VAR[k], X = (x, s) => (x / wOf(s) + 1) / 2 * w, Y = s => s / BL * h;
  const q = g.createRadialGradient(w / 2, h * .55, 30, w / 2, h * .55, h * .62); q.addColorStop(0, c1); q.addColorStop(.6, c0); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.globalAlpha = .1; g.strokeStyle = '#2a0e04'; for (let x = -10.4; x < 10.4; x += .08 + Math.abs(Math.sin(x * 5.3)) * .12) { g.lineWidth = 1 + Math.abs(Math.sin(x * 9)) * 1.4; g.beginPath(); let st = 0; for (let s = 0; s <= BL; s += .4) { if (Math.abs(x) > wOf(s) - .05) { st = 0; continue; } const px = X(x, s), py = Y(s); st ? g.lineTo(px, py) : g.moveTo(px, py); st = 1; } g.stroke(); } g.globalAlpha = 1;
  for (const [d, c, lw] of [[.38, '#1a0a04', 4], [.5, '#e9cf9e', 2.6], [.62, '#1a0a04', 4]]) for (const sg of [-1, 1]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let s = .4; s <= BL - .4; s += .1) { const ww = wOf(s), x = sg * (ww - d); const px = X(x, s), py = Y(s); s < .45 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  g.fillStyle = '#120603'; for (const sg of [-1, 1]) { const P = (x, s) => [X(sg * x, s), Y(s)]; const ey = (x, s, r) => { const [a, b] = P(x, s); g.beginPath(); g.ellipse(a, b, r / wOf(s) * w / 2, r / BL * h, 0, 0, 7); g.fill(); };
    ey(2.3, 15.85, .36); ey(4.95, 23.35, .46); const N = 40, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, s = mix(15.95, 23.25, t), e = t * t * (3 - 2 * t), x = mix(2.45, 4.8, e) - Math.sin(t * PI * 2) * .18, hw = .05 + .11 * Math.sin(t * PI) ** .7; pts.push([x, s, hw]); }
    g.beginPath(); pts.forEach(([x, s, hw], i) => { const [a, b] = P(x - hw, s); i ? g.lineTo(a, b) : g.moveTo(a, b); }); for (let i = pts.length - 1; i >= 0; i--) { const [x, s, hw] = pts[i]; const [a, b] = P(x + hw, s); g.lineTo(a, b); } g.fill();
    for (const dx of [-.28, .28]) { const [a, b] = P(3.62 + dx * 1.6, 19.6), [c, d] = P(3.62 + dx * .5, 19.6); g.strokeStyle = '#120603'; g.lineWidth = 4; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } }
});
const backTex = k => cv(256, 512, (g, w, h) => { const [c0, c1, c2] = VAR[k]; g.fillStyle = c0; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = `rgba(${(y / 6) % 2 ? '255,210,150' : '40,10,0'},.18)`; g.save(); g.translate(0, y); g.transform(1, -.25, 0, 1, 0, 0); g.fillRect(0, 0, w, 4); g.restore(); } g.globalAlpha = .4; g.fillStyle = c2; g.fillRect(0, 0, w, h); });
/* 흑단(지판·줄감개·줄걸이): 아주 검은 바탕에 길게 흐르는 가는 결 */
const ebonyTex = cv(128, 1024, (g, w, h) => { g.fillStyle = '#1a1310'; g.fillRect(0, 0, w, h); let r = 7; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const x = rd() * w, a = .05 + rd() * .12; g.strokeStyle = rd() < .5 ? `rgba(58,40,29,${a})` : `rgba(0,0,0,${a + .1})`; g.lineWidth = .5 + rd() * 1.6; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * .006 + i) * 3 + (rd() - .5) * 1.2, y); g.stroke(); } });
/* 단풍나무 불꽃 무늬(뒤판·옆판·목): 결을 가로지르는 물결 띠가 빛에 따라 일렁인다 */
const flameTex = k => cv(512, 512, (g, w, h) => { const [c0, c1, c2] = VAR[k]; g.fillStyle = c0; g.fillRect(0, 0, w, h); let r = 11 + k; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let y = -20; y < h + 20; y += 7 + rd() * 6) { const lt = rd() < .5; g.fillStyle = lt ? c1 : c2; g.globalAlpha = .16 + rd() * .2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .012 + y * .03) * 9 - x * .18); for (let x = w; x >= 0; x -= 16) g.lineTo(x, y + 4 + rd() * 2 + Math.sin(x * .012 + y * .03) * 9 - x * .18); g.fill(); }
  g.globalAlpha = .12; g.strokeStyle = c2; for (let i = 0; i < 90; i++) { const x = rd() * w; g.lineWidth = .6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rd() - .5) * 8, h); g.stroke(); } g.globalAlpha = 1; }, { rep: 1 });
/* 브리지 단풍나무: 밝은 바탕에 잔 반점(나뭇결 방사 조직) */
const bridgeTex = cv(256, 256, (g, w, h) => { g.fillStyle = '#ead2a4'; g.fillRect(0, 0, w, h); let r = 5; const rd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${rd() < .5 ? '150,96,46' : '255,244,214'},${.12 + rd() * .25})`; const x = rd() * w, y = rd() * h; g.fillRect(x, y, 2 + rd() * 7, 1 + rd() * 1.6); } for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(160,110,60,${.04 + rd() * .05})`; g.fillRect(0, y, w, 1); } });
/* 감은 줄(G·D·A): 가는 쇠줄을 촘촘히 감은 결 */
const windTex = cv(4, 16, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8a8a8a'); q.addColorStop(.45, '#ffffff'); q.addColorStop(.8, '#d0d0d0'); q.addColorStop(1, '#6a6a6a'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, { rep: 1 }); windTex.repeat.set(1, 2400); windTex.anisotropy = 8;
/* 니스 칠: 빛을 머금는 투명 겉칠(클리어코트) */
const varnish = (map, c = '#ffffff') => phys({ color: c, map, roughness: .42, clearcoat: 1, clearcoatRoughness: .12, sheen: .2 });
export function build() {
  const g = new T.Group(), vg = grp(g), B0 = {}; g.name = 'violin';
  const tops = [], topM = k => tops[k] ||= varnish(topTex(k)), fl = [0, 1, 2].map(flameTex), mats = { top: [topM(0)], back: fl.map(t => varnish(t)), rib: fl.map(t => varnish(t)), neck: fl.map(t => varnish(t)) }, ebony = phys({ color: '#cfc6c0', map: ebonyTex, roughness: .36, clearcoat: .75, clearcoatRoughness: .16, envMapIntensity: .6 }), maple = std('#ffffff', .62, 0, { map: bridgeTex }), bone = std('#efe6d2', .4);
  mats.ebony = ebony; mats.maple = maple; mats.topM = topM;
  const top = add(sheet(110, 26, (u, v) => { const s = u * BL, w = wOf(s) - .02, x = (v * 2 - 1) * w; return [x, .25 + arch(s, v * 2 - 1, 1.6), ZT + s]; }), mats.top[0], 0, 0, 0, vg);
  const back = add(sheet(70, 18, (u, v) => { const s = u * BL, w = wOf(s) - .02, x = (v * 2 - 1) * w; return [x, -3.35 - arch(s, v * 2 - 1, 1.4), ZT + s]; }, 1), mats.back[0], 0, 0, 0, vg);
  { const pos = [], idx = []; const n = 220; for (let i = 0; i <= n; i++) { const t = i / n, sd = t < .5 ? 1 : -1, s = t < .5 ? t * 2 * BL : (1 - (t - .5) * 2) * BL, w = (wOf(s) - .22) * sd; pos.push(w, .25, ZT + s, w, -3.35, ZT + s); }
    for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const uvs = []; for (let i = 0; i <= n; i++) uvs.push(i / n * 6, 1, i / n * 6, 0); const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); rg.setIndex(idx); rg.computeVertexNormals(); mats.rib.forEach(m => m.side = 2); B0.rib = add(rg, mats.rib[0], 0, 0, 0, vg); }
  /* 목·지판·줄받이·줄감개 통·소용돌이 */
  const fbY = z => 2.9 + (z - ZN) / 27 * 1.15, fbW = z => 1.2 + (z - ZN) / 27 * .9;
  add(sheet(30, 12, (u, v) => { const z = mix(ZN, ZN + 27, u), hw = fbW(z), x = (v * 2 - 1) * hw; return [x, fbY(z) - (4.2 - Math.sqrt(4.2 * 4.2 - x * x)), z]; }), ebony, 0, 0, 0, vg);
  add(sheet(30, 4, (u, v) => { const z = mix(ZN, ZN + 27, u), hw = fbW(z), sd = v < .5 ? -1 : 1, x = sd * hw, ye = fbY(z) - (4.2 - Math.sqrt(4.2 * 4.2 - hw * hw)); return [x, ye - (v < .5 ? v * 2 : (1 - v) * 2) * .55, z]; }), ebony, 0, 0, 0, vg);
  const neckM = mats.neck[0];
  add(sheet(24, 14, (u, v) => { const z = mix(ZN - .2, ZT + 1.5, u), hw = mix(1.08, 1.3, u), a = v * PI, d = mix(1.75, 2.3, u) + (u > .85 ? (u - .85) * 14 : 0); return [Math.cos(a) * hw, fbY(Math.min(z, ZN + 27)) - .55 - Math.sin(a) * d, z]; }), neckM, 0, 0, 0, vg);
  add(new T.BoxGeometry(1.75, .42, .55), bone, 0, 2.8, ZN - .05, vg);
  const pb = grp(vg, 0, 1.6, ZN - .3); pb.rotation.x = .3;
  { const sh = new T.Shape(); sh.moveTo(-1.12, 1.2); sh.lineTo(-1.12, -.75); sh.quadraticCurveTo(-1.12, -1.2, -.7, -1.2); sh.lineTo(.7, -1.2); sh.quadraticCurveTo(1.12, -1.2, 1.12, -.75); sh.lineTo(1.12, 1.2); sh.lineTo(.68, 1.2); sh.lineTo(.68, -.72); sh.lineTo(-.68, -.72); sh.lineTo(-.68, 1.2); sh.closePath();
    const pg = new T.ExtrudeGeometry(sh, { depth: 6.6, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 2, curveSegments: 6, steps: 6 }); const pa = pg.attributes.position; for (let i = 0; i < pa.count; i++) { const t = clamp(pa.getZ(i) / 6.6), k = mix(.8, 1, t); pa.setX(i, pa.getX(i) * k); pa.setY(i, pa.getY(i) * mix(.9, 1, t)); } pg.computeVertexNormals(); add(pg, neckM, 0, -.7, -6.7, pb);
    add(new T.PlaneGeometry(1.36, 6.2).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#1e0c04', roughness: 1 }), 0, -1.38, -3.45, pb); }
  { const sh = new T.Shape(), N = 90; for (let i = 0; i <= N; i++) { const a = i / N * PI * 5, r = 2.05 * Math.exp(-a * .14); sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (let i = N; i >= 0; i--) { const a = i / N * PI * 5, r = 2.05 * Math.exp(-a * .14) - mix(.75, .25, i / N); sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new T.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: true, bevelThickness: .18, bevelSize: .12, bevelSegments: 2, curveSegments: 4 }); sg.translate(0, 0, -.95); sg.rotateY(PI / 2); const sc = add(sg, neckM, 0, -.2, -8.4, pb); sc.rotation.x = .4; }
  const pegM = phys({ color: '#1a1210', roughness: .35, clearcoat: .5 }); [[-1, -1.4], [1, -2.6], [-1, -3.9], [1, -5.1]].forEach(([sd, z], i) => { const p = grp(pb, 0, -.6, z); add(new T.CylinderGeometry(.22, .3, 3.6, 8).rotateZ(PI / 2), pegM, sd * .4, 0, 0, p); add(new T.SphereGeometry(1, 12, 8).scale(.35, 1.1, .85), pegM, sd * 2.35, 0, 0, p); add(new T.TorusGeometry(.32, .08, 6, 12).rotateY(PI / 2), bone, sd * 1.85, 0, 0, p); });
  /* 브리지: 단풍나무 얇은 판, 심장 모양 구멍 */
  { const sh = new T.Shape(); sh.moveTo(-2.05, 0); sh.lineTo(-1.35, 0); sh.quadraticCurveTo(-1.1, .55, -.85, .5); sh.quadraticCurveTo(0, .35, .85, .5); sh.quadraticCurveTo(1.1, .55, 1.35, 0); sh.lineTo(2.05, 0); sh.quadraticCurveTo(1.6, 1.3, 1.95, 2.0); sh.quadraticCurveTo(2.15, 2.6, 1.95, 3.1); sh.quadraticCurveTo(0, 3.55, -1.95, 3.1); sh.quadraticCurveTo(-2.15, 2.6, -1.95, 2.0); sh.quadraticCurveTo(-1.6, 1.3, -2.05, 0);
    const hh = new T.Path(); hh.absellipse(0, 1.75, .32, .42, 0, PI * 2); sh.holes.push(hh); for (const sd of [-1, 1]) { const k = new T.Path(); k.absellipse(sd * 1.15, 1.35, .22, .5, 0, PI * 2); sh.holes.push(k); }
    const bg = new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false, curveSegments: 6 }); bg.translate(0, 0, -.1); add(bg, maple, 0, 1.42, 0, vg); }
  /* 줄걸이(테일피스)·턱받침·미세 조율기 */
  { const sh = new T.Shape(); sh.moveTo(-2.1, 0); sh.quadraticCurveTo(0, -.3, 2.1, 0); sh.quadraticCurveTo(1.9, 5, 1.05, 10.5); sh.quadraticCurveTo(0, 11, -1.05, 10.5); sh.quadraticCurveTo(-1.9, 5, -2.1, 0); const tg = new T.ExtrudeGeometry(sh, { depth: .45, bevelEnabled: true, bevelSize: .15, bevelThickness: .12, bevelSegments: 2 }); tg.rotateX(PI / 2); const tp = add(tg, ebony, 0, 2.6, 5.6, vg); tp.rotation.x = -.09; }
  add(new T.SphereGeometry(1, 20, 12).scale(4.4, 1.1, 3.4), ebony, -4.6, 1.9, 13.2, vg); add(new T.CylinderGeometry(.22, .22, .7, 8), std('#c9c5bb', .25, 1), XB[3] * 1.05, 2.95, 6.4, vg);
  add(new T.CylinderGeometry(.45, .35, 1.2, 10).rotateX(PI / 2), ebony, 0, -1.4, ZT + BL + .5, vg);
  /* 줄 넷: 줄받이~손가락(또는 줄받이)과 손가락~브리지 둘로 나눈다(누르면 진동하는 길이가 짧아짐) */
  const sM = [std('#c4c5ca', .3, .95, { map: windTex }), std('#cdc9c0', .28, .92, { map: windTex }), std('#d6d6d6', .26, .92, { map: windTex }), std('#ece4cc', .18, 1)], cyl = new T.CylinderGeometry(1, 1, 1, 8, 64);
  const seg = (s, m) => { const o = add(cyl, m, 0, 0, 0, vg, 0); o.scale.set(RAD[s], 1, RAD[s]); return o; }, put = (o, a, b) => { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l || 1)); o.scale.y = Math.max(.001, l); };
  const str = [0, 1, 2, 3].map(s => { const a = seg(s, sM[s]), b = seg(s, sM[s]), tail = seg(s, sM[s]), box2 = seg(s, sM[s]); put(tail, brP(s), V(XB[s] * .62, 3.05, 6.2)); put(box2, nutP(s), V(XN[s] * .5, 2.2, ZN - 2.2 - s * 1.2)); return { a, b }; });
  /* 떨리는 줄: 가운데가 넓은 흐릿한 빛 띠 */
  const blurT = cv(16, 128, (q, w, h) => { const gr = q.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,248,230,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; const e = q.createLinearGradient(0, 0, 0, h); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, w, h); });
  const blur = add(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blurT, transparent: true, depthWrite: false, opacity: .8, side: 2 }), 0, 0, 0, vg, 0); blur.visible = false;
  /* 왼손 손가락 하나(손끝과 손톱) */
  const skin = std('#e7b48f', .62), fing = grp(vg); { const f = grp(fing); f.rotation.set(0, 0, .85); add(new T.CapsuleGeometry(.72, 3.2, 6, 12), skin, 0, 2.2, 0, f); add(new T.SphereGeometry(1, 12, 8).scale(.52, .2, .66), std('#f3d2c0', .35), -.42, 1.4, 0, f).rotation.z = .2; add(new T.CapsuleGeometry(.78, 3, 6, 12), skin, -1.6, 5.2, 0, f).rotation.z = .55; }
  fing.visible = false;
  /* 활: 막대(카본처럼 휘지 않게 곧게), 말총, 프로그(손잡이), 머리 */
  const bow = grp(g), bin = grp(bow); { const stickM = phys({ color: '#5a2a12', roughness: .35, clearcoat: .8 }), hairM = std('#f3ede0', .9), frogM = phys({ color: '#161110', roughness: .3, clearcoat: .6 }), silver = std('#d9d6cf', .25, 1);
    const crv = new T.CatmullRomCurve3([V(-1, 1.7, 0), V(10, 1.45, 0), V(30, 1.0, 0), V(50, .95, 0), V(66, 1.25, 0), V(71.5, 1.9, 0)]), sg = new T.TubeGeometry(crv, 60, .3, 8); const pa = sg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), k = mix(1.25, .72, clamp((x + 1) / 73)); const c = crv.getPointAt(clamp((x + 1) / 72.5)); pa.setY(i, c.y + (pa.getY(i) - c.y) * k); pa.setZ(i, pa.getZ(i) * k); } sg.computeVertexNormals(); add(sg, stickM, 0, 0, 0, bin);
    add(new T.BoxGeometry(68, .03, 1.0, 40, 1, 1), hairM, 36.5, 0, 0, bin);
    { const sh = new T.Shape(); sh.moveTo(-.7, 1.62); sh.lineTo(3.9, 1.62); sh.quadraticCurveTo(4.4, 1.6, 4.2, 1.1); sh.quadraticCurveTo(3.4, -.2, 1.6, -.18); sh.quadraticCurveTo(-.4, -.15, -.85, .9); sh.quadraticCurveTo(-1.0, 1.5, -.7, 1.62);
      const fg = new T.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: true, bevelThickness: .14, bevelSize: .12, bevelSegments: 3, curveSegments: 10 }); fg.translate(0, 0, -.65); add(fg, frogM, 0, 0, 0, bin);
      for (const sd of [-1, 1]) add(new T.CircleGeometry(.36, 20), std('#f2eefa', .15, .2), 1.7, .85, sd * .8, bin).rotation.y = sd < 0 ? PI : 0; add(new T.BoxGeometry(4.2, .12, 1.32), std('#f0ecf6', .18, .25), 1.9, -.2, 0, bin); } add(new T.CylinderGeometry(.33, .33, 5, 8).rotateZ(PI / 2), silver, 3.5, 1.55, 0, bin); add(new T.SphereGeometry(.38, 10, 8), std('#e8e4f0', .2, .3), 1.6, .9, .82, bin); add(new T.CylinderGeometry(.36, .36, 1.5, 8).rotateZ(PI / 2), silver, -1.6, 1.7, 0, bin);
    { const sh = new T.Shape(); sh.moveTo(70.2, -.05); sh.lineTo(72.4, -.05); sh.quadraticCurveTo(72.7, .9, 72.1, 2.05); sh.quadraticCurveTo(71.6, 2.4, 70.9, 2.0); sh.quadraticCurveTo(70.4, 1.3, 70.2, -.05);
      const hg = new T.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 2, curveSegments: 8 }); hg.translate(0, 0, -.25); add(hg, stickM, 0, 0, 0, bin); add(new T.BoxGeometry(2.1, .1, .6), std('#f1eadb', .35), 71.3, -.05, 0, bin); } }
  bow.visible = false;
  const B = { g, vg, top, back, mats, str, put, blur, fing, bow, bin, fbY, neckMeshes: [] }; vg.traverse(o => { if (o.isMesh && o.material == neckM) B.neckMeshes.push(o); });
  B.color = k => { top.material = mats.topM(k); back.material = mats.back[k]; B0.rib.material = mats.rib[k]; B.neckMeshes.forEach(o => o.material = mats.neck[k]); B.onMat && B.onMat(top.material); };
  return B;
}
/* 손가락 자리: s 줄, k 반음(0 = 빈 줄). 줄받이에서 L(1-2^(-k/12)) 만큼 내려온 곳 */
export const dist = k => L * (1 - 2 ** (-k / 12));
export const spot = (s, k) => nutP(s).lerp(brP(s), dist(k) / L);
export const fbTop = (B, s, k) => { const p = spot(s, k); p.y = B.fbY(p.z) - (4.2 - Math.sqrt(4.2 * 4.2 - p.x * p.x)) + RAD[s]; return p; };
/* 줄을 그린다: k>0 이면 손가락 자리에서 지판에 닿는다 */
export const lay = (B, s, k) => { const n = nutP(s), b = brP(s), p = k > 0 ? fbTop(B, s, k) : n; B.put(B.str[s].a, n, k > 0 ? p : n.clone().lerp(b, .001)); B.put(B.str[s].b, p, b); };
/* 활의 몸 각도: 줄마다 브리지 둥근 면에 닿는 기울기 */
export const tilt = s => Math.atan(-.2 * XB[s]) * 1.15;
