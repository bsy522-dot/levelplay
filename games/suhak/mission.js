// 수학 마을 미션 열네 가지와 선물 셋(마을 위 열기구 · 분수 위 무지개 · 금빛 트로피와 불꽃)
// 하는 일이 하나하나 다르다: 옮기고 맞추고 잇고 견주고 쓰기 → 구구단 한 단과 돈·분수·mm·스도쿠를 '한 번에' → 방정식·기울기·닮음·가장 어려운 스도쿠
// '한 번에' = 그 문제에서 '다 했어요'를 틀리게 누르지 않고, 전구도 안 쓰고, 손 그림 자리를 그대로 누르지도 않고 맞힌 것
import { T, PI, R, cam, tex } from './base.js';
import { G as TOWN, Kit } from './world.js';
import { IC } from './icons.js';
import { Quest } from '../_common/quest.js';
const ic = k => `<path d="${IC[k]}"/>`, I = { learn: '<path d="M8 5.5v13l10.5-6.5z"/>', x: '<path d="M4 5l7 14M11 5L4 19M15 13h5M15 17h5"/>', slope: '<path d="M4 20L20 6M4 20h16M14 20v-8.700"/>', coin: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 9l2 6 1.5-4 1.5 4 2-6"/>', cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5H4c0 4 1.5 5 3.5 5M17 5h3c0 4-1.5 5-3.5 5M12 14v4M8 21h8"/>', balloon: '<path d="M12 3a6 6 0 0 0-6 6c0 3.500 3 6 4.500 7.500h3C15 15 18 12.500 18 9a6 6 0 0 0-6-6zM10.500 16.500l.5 3h2l.5-3"/>', bow: '<path d="M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0"/>', nine: '<path d="M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>', cmp: '<path d="M10 6l-6 6 6 6M14 9h6M14 15h6"/>', pen: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/>', gugu: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>' };
/* 예전에 해 둔 사람: 단계 별 기록으로 알 수 있는 것은 처음 한 번 조용히 인정(별 셋 = 그 단계를 틀림 없이) */
const PRE = { learn: s => Object.keys(s.st).length > 0, scale0: s => s.st['scale.0'], tile0: s => s.st['tile.0'], shop4: s => s.st['shop.4'] == 3, bake2: s => s.st['bake.2'] == 3, wood2: s => s.st['wood.2'] == 3, sudo6c: s => s.st['sudo.2'] == 3 || s.st['sudo.3'] == 3, x: s => [3, 4, 5, 6].some(l => s.st['scale.' + l] == 3), slope: s => s.st['park.5'] == 3, tower: s => [3, 4, 5].some(l => s.st['shadow.' + l] == 3), sudo9: s => s.st['sudo.6'] == 3, cmp: s => s.st['scale.7'], num: s => s.st['shop.7'], gugu: s => s.st['tile.7'] };
export const makeQuest = ({ test, SV, start, learn, town, talk, gugu, busy }) => {
  const CH = [
    { t: '첫걸음', done: '손으로 하는 수학을 시작했어요.', gift: { t: '마을 위 열기구', b: '보러 가기', s: '광장 위로 알록달록 열기구가 떠요', ic: I.balloon, go: () => town() }, L: [
      { id: 'learn', t: '첫 판 배우기', s: '옮기고 자르고 돌려 봐요', ic: I.learn, go: () => learn(0) },
      { id: 'scale0', t: '저울 수평 맞추기', s: '양쪽 무게를 똑같이 맞춰요', ic: ic('scale'), go: () => start('scale', 0) },
      { id: 'cmp', t: '크다 작다 기호 고르기', s: '벌어진 쪽이 큰 쪽을 보게 골라요', ic: I.cmp, go: () => start('scale', 7) },
      { id: 'tile0', t: '무늬 이어 깔기', s: '타일 규칙을 찾아 다음을 깔아요', ic: ic('tile'), go: () => start('tile', 0) },
      { id: 'num', t: '숫자 따라 쓰기', s: '초록 점부터 순서대로 써요', ic: I.pen, go: () => start('shop', 7) }] },
    { t: '솜씨', done: '구구단 한 단을 익히고, 틀리지 않고 한 번에 해냈어요.', gift: { t: '분수 위 무지개', b: '보러 가기', s: '광장 분수 위에 무지개가 떠요', ic: I.bow, go: () => town() }, L: [
      { id: 'gugu', t: '구구단 한 단 다 익히기', s: '한 단을 세 판 끝까지 해요', ic: I.gugu, go: () => gugu() },
      { id: 'shop4', t: '거스름돈 한 번에', s: '낸 돈에서 값을 빼 한 번에 돌려줘요', ic: I.coin, go: () => start('shop', 4) },
      { id: 'bake2', t: '분수만큼 한 번에', s: '말한 조각만큼 한 번에 담아요', ic: ic('bake'), go: () => start('bake', 2) },
      { id: 'wood2', t: '1 mm까지 자르기', s: 'mm 눈금을 읽고 한 번에 잘라요', ic: ic('wood'), go: () => start('wood', 2) },
      { id: 'sudo6c', t: '6칸 스도쿠 혼자', s: '전구도 손 그림도 없이 다 채워요', ic: ic('sudo'), go: () => start('sudo', 2) }] },
    { t: '큰 도전', done: '어른 수학까지 손으로 풀었어요.', gift: { t: '금빛 트로피와 불꽃', b: '보러 가기', s: '광장에 트로피가 서고 하늘에 불꽃이 터져요', ic: I.cup, go: () => town() }, L: [
      { id: 'x', t: 'x 찾기', s: '양쪽에서 똑같이 덜어 한 번에 찾아요', ic: I.x, go: () => start('scale', 3) },
      { id: 'slope', t: '미끄럼틀 기울기', s: '한 칸 갈 때 얼마나 오르는지 한 번에', ic: I.slope, go: () => start('park', 5) },
      { id: 'tower', t: '그림자로 탑 재기', s: '닮은 삼각형으로 탑 높이를 한 번에', ic: ic('shadow'), go: () => start('shadow', 3) },
      { id: 'sudo9', t: '9칸 어려움 스도쿠', s: '전구도 손 그림도 없이 가장 어려운 판을', ic: I.nine, go: () => start('sudo', 6) }] }];
  if (!test) try { if (localStorage.getItem('msn_suhak') == null) { const d = {}, g = {}, day = new Date(), tx = `${day.getMonth() + 1}월 ${day.getDate()}일`; for (const c of CH) for (const m of c.L) if (PRE[m.id](SV)) d[m.id] = tx; CH.forEach((c, i) => { if (c.L.every(m => d[m.id])) g[i] = 1; }); const k = Object.keys(d).length; if (k) localStorage.setItem('msn_suhak', JSON.stringify({ v: 1, d, p: {}, g, n: CH.reduce((a, c) => a + c.L.length, 0), k })); } } catch (e) { }
  const Q = Quest({ game: 'suhak', name: '수학 마을', test, mute: () => !SV.snd, say: t => talk(t), busy, onGift: () => gifts(), css: { a: '#ffc93c', g: '#1fb38f', p: '#fffdf5', i: '#22305c', s: '#5d6a92', b: 'BB' }, ch: CH });
  /* 놀이에서 문제를 맞힐 때마다 살펴본다. clean = 틀림·전구·손 도움 없이, calm = 전구·손 도움 없이(스도쿠는 '다 했어요'를 먼저 눌러 봐도 된다) */
  const seen = ({ id, lv, i, clean, calm }) => { const k = id + lv; if (k == 'scale0') Q.hit('scale0'); if (k == 'tile0') Q.hit('tile0'); if (k == 'scale7') Q.hit('cmp'); if (k == 'shop7') Q.hit('num'); if (k == 'tile7' && i >= 2) Q.hit('gugu');
    if (id == 'sudo' && calm) { if (lv == 2 || lv == 3) Q.hit('sudo6c'); if (lv == 6) Q.hit('sudo9'); }
    if (!clean) return; if (k == 'shop4') Q.hit('shop4'); if (k == 'bake2') Q.hit('bake2'); if (k == 'wood2') Q.hit('wood2'); if (id == 'scale' && lv >= 3 && lv <= 6) Q.hit('x'); if (k == 'park5') Q.hit('slope'); if (id == 'shadow' && lv >= 3) Q.hit('tower'); };
  /* ---------- 선물: 마을에 계속 남는다(첫 화면 뒤 마을에도 보인다) ---------- */
  const gold = new T.MeshStandardMaterial({ color: '#ffcf4a', roughness: .28, metalness: .7, emissive: '#c98a12', emissiveIntensity: .35 });
  const balloon = new T.Group(); { const k = new Kit(), P = [[0, 0], [.35, .1], [.9, .6], [1.5, 1.5], [1.75, 2.4], [1.65, 3.2], [1.2, 3.85], [.6, 4.15], [0, 4.25]].map(([x, y]) => new T.Vector2(x, y)), cs = ['#ff7a3d', '#ffc93c', '#1fb38f', '#4f8ff0', '#ec4d74', '#fff3e0'];
    for (let i = 0; i < 12; i++) k.p(new T.LatheGeometry(P, 3, i * PI / 6, PI / 6), cs[i % 6]); for (const [x, z] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) k.cyl(.025, .025, 1.05, x, -1.05, z, '#6a4325', 4); k.box(.8, .55, .8, 0, -1.5, 0, '#b98a5a', .08); k.box(.86, .08, .86, 0, -.98, 0, '#7a5236', .03); k.done(balloon); balloon.scale.setScalar(1.5); TOWN.add(balloon); }
  const rainbow = new T.Group(); ['#ff5a4e', '#ff9a3d', '#ffd84a', '#5fd07a', '#4fb8f0', '#6a6fe0'].forEach((c, i) => { const m = new T.Mesh(new T.TorusGeometry(6.4 - i * .36, .19, 8, 72, PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false })); m.renderOrder = 2; rainbow.add(m); }); TOWN.add(rainbow);
  const trophy = new T.Group(); { const k = new Kit(); k.box(1.9, 1.1, 1.9, 0, 0, 0, '#f4ead8', .1); k.box(1.6, .14, 1.6, 0, 1.1, 0, '#d8c7a6', .05); k.done(trophy); const cup = new T.Mesh(new T.LatheGeometry([[0, 0], [.55, 0], [.55, .12], [.18, .3], [.13, .85], [.22, 1], [.62, 1.35], [.78, 2], [.8, 2.4], [.72, 2.4], [.66, 1.95], [0, 1.4]].map(([x, y]) => new T.Vector2(x, y)), 40), gold); cup.position.y = 1.24; cup.castShadow = true; trophy.add(cup); for (const s of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(.34, .07, 10, 28, PI * 1.15), gold); h.position.set(s * .82, 3.05, 0); h.rotation.z = s > 0 ? -PI * .58 : PI * .43; trophy.add(h); } const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .3 : .7, a = i / 10 * PI * 2 + PI / 2; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const st = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).center(), gold); st.position.y = 4.6; trophy.add(st); trophy.userData.st = st; trophy.position.set(0, 0, 5.6); TOWN.add(trophy); }
  /* 불꽃: 마을 둘레 하늘 세 곳에서 번갈아 터진다(광장 위는 비워 트로피를 가리지 않는다). 동그란 빛 알갱이가 퍼지며 떨어지고 흐려진다 */
  const dot = tex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const NP = 80, PAL = ['#ff5a4e', '#ffd84a', '#5fd07a', '#4fb8f0', '#ff9a3d', '#ff7ad0'], fire = new T.Group(); TOWN.add(fire);
  const FW = [0, 1, 2].map(b => { const g = new T.BufferGeometry(), p = new Float32Array(NP * 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.PointsMaterial({ size: 1.7, map: dot, color: PAL[b], transparent: true, depthWrite: false }), o = new T.Points(g, m); o.frustumCulled = false; fire.add(o); return { o, m, p, g, t: -b, x: 0, y: 0, z: 0, v: [...Array(NP)].map(() => [0, 0, 0]) }; });
  const burst = f => { f.t = -R() * .8; const a = R() * PI * 2, d = 22 + R() * 8; f.x = Math.cos(a) * d; f.y = 15 + R() * 7; f.z = Math.sin(a) * d; f.m.color.set(PAL[Math.floor(R() * PAL.length)]); for (const v of f.v) { const a = R() - .5, b = R() - .5, c = R() - .5, l = Math.hypot(a, b, c) || 1, s = (5 + R() * 2.5) / l; v[0] = a * s; v[1] = b * s; v[2] = c * s; } };
  const gifts = () => { balloon.visible = Q.has(0); rainbow.visible = Q.has(1); trophy.visible = fire.visible = Q.has(2); };
  const tick = (dt, t) => { if (balloon.visible) { balloon.position.set(Math.cos(t * .05) * 9, 14 + Math.sin(t * .6) * .4, Math.sin(t * .05) * 9); balloon.rotation.y = t * .08; }
    if (rainbow.visible) { const a = Math.atan2(cam.position.x, cam.position.z); rainbow.position.set(-Math.sin(a) * 3.2, -.2, -Math.cos(a) * 3.2); rainbow.rotation.y = a; }
    if (trophy.visible) trophy.userData.st.rotation.y = t * 1.2;
    if (fire.visible) for (const f of FW) { f.t += dt; if (f.t > 2.8) burst(f); const u = Math.max(0, f.t); f.m.opacity = f.t <= 0 ? 0 : Math.max(0, 1 - u / 2.4); f.v.forEach((v, i) => { f.p[i * 3] = f.x + v[0] * u; f.p[i * 3 + 1] = f.y + v[1] * u - 2.2 * u * u; f.p[i * 3 + 2] = f.z + v[2] * u; }); f.g.attributes.position.needsUpdate = true; } };
  gifts(); return { Q, seen, tick, gifts, gift: i => [balloon, rainbow, trophy][i].visible };
};
