// 햇빛 드는 나무 연습실: 마룻바닥·창문과 빛줄기·보면대·의자·화분·선반, 선물(전구 줄·트로피)
import { T, S, V, PI, add, grp, std, cv, rng, rod, at, merge, U, sun } from './base.js';
const R = rng(7);
/* 바닥: 참나무 마루 널 */
const floorTex = cv(1024, 1024, (g, w, h) => { g.fillStyle = '#b07a48'; g.fillRect(0, 0, w, h); const pw = 64; for (let x = 0; x < w; x += pw) { let y = -R() * 400; while (y < h) { const L = 260 + R() * 420, c = 150 + R() * 40 | 0; g.fillStyle = `rgb(${c + 30},${c - 18},${c - 62})`; g.fillRect(x + 1, y + 1, pw - 2, L - 2); g.globalAlpha = .16; for (let i = 0; i < 9; i++) { g.strokeStyle = R() < .5 ? '#5a3418' : '#e8b884'; g.lineWidth = .6 + R() * 1.6; g.beginPath(); const x0 = x + 4 + R() * (pw - 8); g.moveTo(x0, y); for (let k = 0; k <= 8; k++) g.lineTo(x0 + Math.sin(k * .9 + R() * 2) * 2.5, y + L * k / 8); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#4a2a14'; g.fillRect(x, y, pw, 2); y += L; } g.fillStyle = '#3e2412'; g.fillRect(x, 0, 2, h); } }, { rep: 1 });
floorTex.repeat.set(3, 3);
add(new T.PlaneGeometry(900, 900), std('#ffffff', .62, 0, { map: floorTex }), 0, 0, -50).rotation.x = -PI / 2;
/* 벽: 따뜻한 회벽 + 아래 나무 판 */
const plaster = cv(512, 512, (g, w, h) => { g.fillStyle = '#efe2cb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${R() < .5 ? '255,250,240' : '150,120,90'},${R() * .07})`; g.fillRect(R() * w, R() * h, 2 + R() * 6, 2 + R() * 6); } }, { rep: 1 });
plaster.repeat.set(4, 2);
const wallM = std('#ffffff', .95, 0, { map: plaster }), wood = std('#8a5a33', .55), dark = std('#3a2414', .5);
add(new T.PlaneGeometry(900, 320), wallM, 0, 160, -380, S, 0);
/* 왼쪽 벽은 창 구멍을 둔 네 덩이 → 햇빛이 창 모양으로 바닥에 떨어진다 */
for (const [y, h, z, d] of [[45, 90, -120, 250], [290, 60, -120, 250], [160, 320, -320, 150], [160, 320, 160, 310]]) add(new T.BoxGeometry(10, h, d), wallM, -425, y, z);
add(new T.BoxGeometry(900, 92, 3), std('#9b6a3f', .6), 0, 46, -378); add(new T.BoxGeometry(900, 5, 6), dark, 0, 93, -377);
for (let x = -420; x < 450; x += 60) add(new T.BoxGeometry(2, 80, 4), std('#7c5130', .6), x, 46, -377, S, 0);
for (const [z, d] of [[-320, 150], [160, 310]]) { add(new T.BoxGeometry(3, 92, d), std('#9b6a3f', .6), -419, 46, z); add(new T.BoxGeometry(6, 5, d), dark, -418, 93, z); }
/* 창문: 밝은 바깥, 나무 창틀, 빛줄기 */
const win = grp(S, -424, 175, -120), glass = new T.MeshBasicMaterial({ color: '#fff7e2', fog: false }); add(new T.PlaneGeometry(250, 170), glass, -6, 0, 0, win, 0).rotation.y = PI / 2;
const fr = std('#f4ead9', .5); for (const z of [-125, 0, 125]) add(new T.BoxGeometry(12, 178, 8), fr, 0, 0, z, win); for (const y of [-89, 0, 89]) add(new T.BoxGeometry(12, 8, 258), fr, 0, y, 0, win); add(new T.BoxGeometry(26, 5, 270), fr, 8, -93, 0, win);
for (const z of [-62, 62]) add(new T.BoxGeometry(8, 170, 3), fr, 0, 0, z, win);
/* 빛줄기: 창에서 바닥으로 햇빛 방향을 따라 비스듬한 빛 판(더하는 빛) */
const shaft = cv(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,236,190,.0)'); q.addColorStop(.2, 'rgba(255,236,190,.5)'); q.addColorStop(.85, 'rgba(255,236,190,.25)'); q.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(.35, 'rgba(0,0,0,0)'); e.addColorStop(.65, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, w, h); });
const shM = new T.MeshBasicMaterial({ map: shaft, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .22, side: 2, fog: false });
export const SUN = V(420, -460, -280).normalize(); export const beams = grp(S);
for (const [z, y, w, r] of [[-190, 200, 70, 0], [-120, 150, 90, .8], [-60, 220, 60, 1.6], [-150, 120, 50, 2.3]]) { const a = V(-420, y, z), b = a.clone().addScaledVector(SUN, -a.y / SUN.y), m = add(new T.PlaneGeometry(w, a.distanceTo(b)), shM, 0, 0, 0, beams, 0); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), SUN); m.rotateY(r); }
/* 떠다니는 먼지(빛 속에서 반짝) */
const dN = 160, dp = new Float32Array(dN * 3); for (let i = 0; i < dN; i++) { const a = V(-420, 95 + R() * 160, -240 + R() * 240).addScaledVector(SUN, -R() * 170); dp.set([a.x, a.y, a.z], i * 3); }
const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
const dust = new T.Points(dg, new T.PointsMaterial({ color: '#fff1cc', size: 1.2, transparent: true, opacity: .75, depthWrite: false, blending: T.AdditiveBlending, fog: false })); S.add(dust);
/* 깔개: 붉은 흙빛 무늬 */
const rugT = cv(512, 340, (g, w, h) => { g.fillStyle = '#a4553a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9d3a8'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 3; g.strokeRect(40, 40, w - 80, h - 80); g.fillStyle = '#7c3a26'; g.fillRect(52, 52, w - 104, h - 104); g.strokeStyle = '#d9b27a'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 90 + i * 42; g.beginPath(); g.moveTo(x, h / 2 - 50); g.lineTo(x + 20, h / 2); g.lineTo(x, h / 2 + 50); g.lineTo(x - 20, h / 2); g.closePath(); g.stroke(); } for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,240,210,${R() * .05})`; g.fillRect(R() * w, R() * h, 2, 2); } });
add(new T.PlaneGeometry(280, 190), std('#ffffff', .95, 0, { map: rugT }), 110, .3, -10).rotation.x = -PI / 2;
/* 보면대: 검은 쇠 다리 셋 + 기울어진 판 + 악보 */
const ms = grp(S, -70, 0, -300), mk = std('#2a2522', .45, .6); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; rod(V(Math.cos(a) * 32, 0, Math.sin(a) * 32), V(0, 36, 0), .6, mk, ms, 6); }
rod(V(0, 30, 0), V(0, 118, 0), .8, mk, ms, 8); const desk = grp(ms, 0, 128, 0); desk.rotation.x = -.32; add(new T.BoxGeometry(52, 34, .8), mk, 0, 0, 0, desk); add(new T.BoxGeometry(52, 3, 4), mk, 0, -17, 2, desk);
const sheetT = cv(256, 330, (g, w, h) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4038'; g.lineWidth = 1; for (let s = 0; s < 7; s++) { const y0 = 40 + s * 40; for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(16, y0 + l * 4); g.lineTo(w - 16, y0 + l * 4); g.stroke(); } g.fillStyle = '#2a2420'; for (let n = 0; n < 9; n++) { const x = 40 + n * 22, y = y0 + 16 - ((n * 7 + s * 3) % 9) * 2; g.beginPath(); g.ellipse(x, y, 3.2, 2.4, -.4, 0, 7); g.fill(); g.fillRect(x + 2.4, y - 13, 1, 13); } } g.fillStyle = '#2a2420'; g.font = 'bold 12px serif'; g.fillText('Menuet', 100, 24); });
add(new T.PlaneGeometry(48, 31), std('#ffffff', .9, 0, { map: sheetT }), 0, 1, .6, desk, 0);
/* 나무 의자 */
const ch = grp(S, 150, 0, -250); ch.rotation.y = -.5; const cw = std('#9a6338', .5); add(new T.BoxGeometry(42, 4, 40), cw, 0, 46, 0, ch); for (const [x, z] of [[-18, -17], [18, -17], [-18, 17], [18, 17]]) add(new T.BoxGeometry(3.5, 46, 3.5), cw, x, 23, z, ch); for (const x of [-18, 18]) add(new T.BoxGeometry(3.5, 44, 3.5), cw, x, 70, -17, ch); for (const y of [62, 76, 90]) add(new T.BoxGeometry(36, 4, 2.4), cw, 0, y, -17, ch);
/* 화분 */
const pot = grp(S, -330, 0, -300); add(new T.CylinderGeometry(20, 15, 36, 20), std('#b5643f', .8), 0, 18, 0, pot); add(new T.CylinderGeometry(18, 18, 2, 20), std('#4a3322', 1), 0, 35, 0, pot);
const leafG = merge(Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 6 + (i % 5) * 4, h = 40 + i * 4.5; return at(new T.SphereGeometry(1, 8, 6).scale(4.5, .5, 13), Math.cos(a) * r, h, Math.sin(a) * r, .5 + (i % 3) * .2, -a, 0); }));
add(leafG, std('#4f7a3e', .7, 0, { side: 2 }), 0, 0, 0, pot); for (let i = 0; i < 8; i++) rod(V(0, 34, 0), V(Math.cos(i * 2.4) * 8, 60 + i * 10, Math.sin(i * 2.4) * 8), .5, std('#5d7a3a', .8), pot, 5);
/* 벽 선반: 책·메트로놈. 선물 트로피 자리 */
const sh = grp(S, 160, 170, -372); add(new T.BoxGeometry(150, 4, 26), wood, 0, 0, 0, sh); for (const x of [-60, 60]) add(new T.BoxGeometry(3, 16, 20), dark, x, -9, -2, sh);
const bk = ['#6b2f22', '#2f4a3a', '#c9a76a', '#3b3a5a', '#8a4a2a', '#d8cbb0']; bk.forEach((c, i) => add(new T.BoxGeometry(4 + (i % 3), 26 + (i * 5) % 9, 19), std(c, .7), -66 + i * 6.2, 15 + ((i * 5) % 9) / 2, 0, sh));
const met = grp(sh, 30, 2, 0); add(new T.CylinderGeometry(4, 9, 22, 4), std('#5a3016', .45), 0, 11, 0, met).rotation.y = PI / 4; const pend = rod(V(0, 4, 4.5), V(0, 24, 4.5), .3, std('#d8d2c4', .3, .8), met, 5);
/* 선물 트로피는 두 악기 사이 작은 나무 상자 위(첫 화면에서 보이게) */
export const gift = { lights: grp(S), trophy: grp(S, -200, 0, -236) }; add(new T.BoxGeometry(26, 18, 26), wood, 0, 9, 0, gift.trophy); gift.trophy.children[0].castShadow = true; const tro = grp(gift.trophy, 0, 18, 0); tro.scale.setScalar(1.35);
add(new T.CylinderGeometry(4, 2, 8, 16), std('#e6b84a', .25, 1), 0, 13, 0, tro); add(new T.SphereGeometry(5.5, 16, 10, 0, PI * 2, 0, PI / 2).rotateX(PI), std('#e6b84a', .25, 1), 0, 22, 0, tro); add(new T.CylinderGeometry(5, 6, 3, 16), std('#3a2414', .5), 0, 1.5, 0, tro); add(new T.CylinderGeometry(2, 2, 6, 10), std('#e6b84a', .25, 1), 0, 6, 0, tro);
{ const bulbs = []; for (let i = 0; i <= 26; i++) { const t = i / 26, x = -380 + t * 760, y = 140 - Math.sin(t * PI * 3) ** 2 * 20, z = -372; bulbs.push(V(x, y, z)); } for (let i = 0; i < bulbs.length - 1; i++) rod(bulbs[i], bulbs[i + 1], .25, std('#3a2a1a', .8), gift.lights, 4); const bm = new T.MeshBasicMaterial({ color: '#ffd889', fog: false }); bulbs.forEach((p, i) => i % 2 || add(new T.SphereGeometry(3.4, 10, 8), bm, p.x, p.y - 5, p.z + 3, gift.lights, 0)); const pl = new T.PointLight('#ffcf7a', 0, 600, 1.4); pl.position.set(0, 250, -300); gift.lights.add(pl); gift.pl = pl; }
gift.lights.visible = gift.trophy.visible = false;
/* 받침대: 바이올린 세워 두는 나무 받침, 색소폰 세 발 받침 */
export const stand = { v: grp(S, -250, 0, -200), s: grp(S, -150, 0, -280) };
{ const g = stand.v; add(new T.CylinderGeometry(14, 16, 3, 24), wood, 0, 1.5, 0, g); add(new T.CylinderGeometry(1.4, 1.4, 52, 10), wood, 0, 27, 0, g); /* 아래 요람: 둥근 U 자 나무 팔에 펠트를 댄 받침, 위: 목을 받치는 작은 U 고리 */
  const U_ = (ro, ri, d, bv) => { const sh = new T.Shape(); sh.absarc(0, 0, ro, PI, 2 * PI, false); sh.lineTo(ri, 0); sh.absarc(0, 0, ri, 2 * PI, PI, true); sh.closePath(); const e = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, curveSegments: 24 }); e.translate(0, 0, -d / 2); return e; };
  const felt = std('#5a2a20', .95); add(U_(9.6, 7.4, 8, .8), wood, 0, 33, 3, g); add(new T.TorusGeometry(7.5, .55, 8, 28, PI).rotateZ(PI), felt, 0, 33, 3, g);
  add(new T.CylinderGeometry(1.3, 1.6, 3, 14), wood, 0, 25.5, 3, g); add(U_(3, 1.9, 2.6, .35), wood, 0, 67, 2, g); add(new T.TorusGeometry(2, .32, 6, 16, PI).rotateZ(PI), felt, 0, 67, 2, g); }
{ const g = stand.s; for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + .3; rod(V(Math.cos(a) * 24, 0, Math.sin(a) * 24), V(0, 14, 0), .7, mk, g, 6); } rod(V(0, 14, 0), V(0, 30, 0), .8, mk, g, 6); add(new T.TorusGeometry(7, .8, 6, 16, PI), mk, 0, 18, 0, g).rotation.set(PI, 0, 0); }
sun.target.position.set(-250, 60, -170); Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 260, bottom: -260 }); sun.shadow.camera.updateProjectionMatrix();
export const tick = (dt, t) => { const a = dg.attributes.position.array; for (let i = 0; i < dN; i++) { a[i * 3 + 1] += Math.sin(t * .3 + i) * .02; a[i * 3] += Math.cos(t * .2 + i * 1.7) * .015;  } dg.attributes.position.needsUpdate = true; pend.rotation.z = 0; if (gift.lights.visible) gift.pl.intensity = 6000 * (.9 + .1 * Math.sin(t * 2.3)); };
export const gifts = (q2) => { gift.lights.visible = gift.trophy.visible = !!q2; };
