// 쉬운 안내: 갈 곳을 가리키는 큰 화살표, 바닥에 이어진 길, 누르면 알아서 가서 하는 단추
import { T, S, V, $, PI, clamp, toScreen, snd } from './core.js'; import { hAt } from './land.js'; import { NAME } from './story.js';
/* 재료마다: 어디서 무엇을, 단추에 쓸 말 */
export const HOW = {
  cobble: ['강가에서 둥근 강자갈을 주워요.', '주우러 가기'], hammer: ['강가에서 손에 쥘 망치돌을 주워요.', '주우러 가기'], stick: ['숲에서 마른 나뭇가지를 주워요.', '주우러 가기'], tinder: ['풀밭에서 마른 풀을 모아요.', '모으러 가기'],
  pole: ['어린 나무를 베어 장대와 잎가지를 얻어요.', '베러 가기'], bough: ['어린 나무를 베어 장대와 잎가지를 얻어요.', '베러 가기'], blank: ['돌산에서 단단한 돌을 캐요.', '캐러 가기'], grind: ['강가에서 납작한 숫돌을 주워요.', '주우러 가기'],
  log: ['돌도끼로 굵은 나무를 베어요.', '베러 가기'], reed: ['남쪽 억새밭에서 억새를 베어요.', '베러 가기'], clay: ['강가에서 찰흙을 떠요.', '뜨러 가기'], hemp: ['들판에서 키 큰 삼을 베어요.', '베러 가기'], malachite: ['돌산에서 초록빛 돌을 캐요.', '캐러 가기'], ore: ['돌산에서 붉은 철광석을 캐요.', '캐러 가기'],
  mulberry: ['남쪽 들에서 닥나무를 베어요.', '베러 가기'], coal: ['돌산에서 까만 석탄을 캐요.', '캐러 가기'], lime: ['돌산에서 하얀 석회석을 캐요.', '캐러 가기'], sand: ['강가에서 하얀 모래를 떠요.', '뜨러 가기'] };
const MAKE = { pull: '밧줄 당기러 가기', ride: '기차 타러 가기', nuri: '누리호 쏘러 가기' }, PUT = { dig: '땅 파기', place: '놓기' };
const ARROW = '<svg viewBox="0 0 64 64"><path d="M23 6h18a4 4 0 0 1 4 4v19h9c4 0 5.500 4 3 7L36 58c-2.200 2.600-5.800 2.600-8 0L7 36c-2.500-3-1-7 3-7h9V10a4 4 0 0 1 4-4z" fill="#ff8a1f" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
/* 바닥의 길: 화살촉이 갈 곳으로 흘러간다 */
const N = 34, chev = new T.BufferGeometry(); { const w = .26, a = .16, t = .15; chev.setAttribute('position', new T.Float32BufferAttribute([0, 0, a, w, 0, -a + .04, w, 0, -a + .04 - t, 0, 0, a - t, -w, 0, -a + .04, -w, 0, -a + .04 - t], 3)); chev.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 5, 0, 5, 4]); }
const way = new T.InstancedMesh(chev, new T.MeshBasicMaterial({ color: '#ffd23a', side: 2, transparent: true, opacity: .95, depthWrite: false, toneMapped: false }), N); way.frustumCulled = false; way.renderOrder = 5; S.add(way);
const halo = new T.InstancedMesh(new T.RingGeometry(.34, .46, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffd23a', side: 2, transparent: true, opacity: .9, depthWrite: false, toneMapped: false }), 12); halo.frustumCulled = false; halo.renderOrder = 5; S.add(halo);
const O = new T.Object3D(), hide = (m, i) => { O.position.set(0, -99, 0); O.scale.setScalar(.001); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
let path = [], pt = 0, last = null, idle = 0, box = null, bt = 0, bt2 = 0, lab = '';
/* d: { me, goal, wants, step, use, route, left, need, spots } */
export const setup = d => {
  const ar = $('ar'), go = $('go'); ar.innerHTML = `<i>${ARROW}</i><b></b>`; const arI = ar.firstChild, arT = ar.lastChild, { me } = d;
  const label = () => { const s = d.step(), g = d.goal(); if (!s || !g) return ''; if (s.make) return MAKE[s.make] || '만들러 가기'; if (s.npc != null) return '말 걸러 가기'; if (s.build) return (PUT[g.act] || '하기') + ' ' + d.spots() + '곳'; return (HOW[g.want] || ['', '가기'])[1]; };
  const name = g => { const s = d.step(); if (g.npc) return '여기예요'; if (g.mat) return s.make == 'ride' ? '기차역' : s.make == 'nuri' ? '발사대' : '여기서 만들어요'; if (g.spot) return '여기'; return NAME[g.want] || ''; };
  const start = () => { const g = d.goal(); if (!g) return; me.auto = { s: d.at() }; me.act = null; d.use(g); };
  go.onclick = () => { snd.on(); idle = 0; if (me.act && me.act.k == 'hit') { me.act.rush = 1; snd.pop(); return; } snd.pop(); start(); };
  $('need').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || me.mode != 'walk' || !d.left(b.dataset.k)) return; me.want = b.dataset.k; go.onclick(); };
  return (dt, ms, W, H) => {
    const g = me.mode == 'walk' ? d.goal() : null, on = !!g, hit = me.act && me.act.k == 'hit' && !me.act.n.spot; idle += dt; if (me.sp > .3 || me.act) idle = 0;
    /* 단추 하나로 이 일을 끝까지: 하나를 마치면 다음 것으로 */
    if (me.auto) { if (!on || d.at() != me.auto.s) me.auto = null; else if ((me.auto.w = me.sp > .2 || me.act ? 0 : (me.auto.w || 0) + dt) > 3) { me.auto.w = 0; const o = d.openNear(g); if (o) { me.path = null; me.p.x = o.x; me.p.z = o.z; } } /* 그래도 못 가면 가까이로 옮겨 준다 */ else if (!me.act && !me.path && !me.drag && (bt += dt) > .25) { bt = 0; d.use(g); } }
    const t = !on ? '' : hit ? '톡톡!' : me.auto ? '가는 중…' : label(); if (t != lab) { lab = t; go.textContent = t; go.style.display = t ? '' : 'none'; } go.className = (hit ? 'hit' : me.auto ? 'run' : '') + (idle > 1.2 && !me.auto && !hit ? ' tap' : '');
    /* 화살표 */
    ar.style.display = on && !me.act ? '' : 'none'; if (on && !me.act) { const y = hAt(g.x, g.z), n = name(g), s = toScreen(V(g.x, y + (g.npc ? 1.75 : g.mat ? 1.0 : g.spot ? .35 : g.want == 'log' ? 2.3 : g.want == 'pole' || g.want == 'bough' ? 2.2 : g.want == 'reed' || g.want == 'hemp' || g.want == 'mulberry' ? 1.8 : .6), g.z), W, H); if (!box || (bt2 -= dt) < 0) { bt2 = .4; const r = $('say').getBoundingClientRect(), land = r.top < H * .4; box = { l: 58, r: W - 58, t: land ? Math.min(H * .5, r.bottom + 78) : 150, b: land ? H - 60 : r.top - 62 }; }
      const k = Math.sin(ms / 170) * 7; let x = s.x, yy = s.y, a = 0; const out = s.d < 1 || x < box.l - 30 || x > box.r + 30 || yy < box.t - 40 || yy > box.b + 40; if (out) { const c = toScreen(V(me.p.x, me.p.y + .6, me.p.z), W, H); let dx = g.x - me.p.x, dy = (g.z - me.p.z) * .75; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; const cx = clamp(c.x, box.l + 5, box.r - 5), cy = clamp(c.y, box.t + 5, box.b - 5), u = Math.min(dx > 0 ? (box.r - cx) / dx : dx < 0 ? (box.l - cx) / dx : 1e9, dy > 0 ? (box.b - cy) / dy : dy < 0 ? (box.t - cy) / dy : 1e9); x = cx + dx * (u + k * .6); yy = cy + dy * (u + k * .6); a = Math.atan2(dy, dx) * 180 / PI - 90; } else yy = clamp(yy, box.t - 40, box.b + 40) - 34 + k;
      ar.style.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px)`; arI.style.transform = `rotate(${a.toFixed(0)}deg)`; const low = out && a > -60 && a < 60; if (ar._l != low) { ar._l = low; arT.style.top = low ? '-66px' : out ? '34px' : '-66px'; } if (!out && ar._o != 1 || out && ar._o != 2) { ar._o = out ? 2 : 1; arT.style.top = !out || low ? '-66px' : '34px'; } if (ar._n != n) { ar._n = n; arT.textContent = n; ar._w = arT.offsetWidth / 2 + 8; } arT.style.marginLeft = clamp(0, ar._w - x, W - ar._w - x).toFixed(0) + 'px'; }
    /* 바닥 길 */
    if (on && !me.act) { const id = g.x.toFixed(1) + g.z.toFixed(1); if ((pt -= dt) < 0 || id != last) { pt = .7; last = id; path = [{ x: me.p.x, z: me.p.z }, ...(me.path && me.path.length ? me.path : d.route(me.p, g))]; } path[0] = { x: me.p.x, z: me.p.z }; if (me.path && me.path.length && path.length > me.path.length + 1) path.splice(1, path.length - me.path.length - 1); const gap = 1.05; let i = 0, D = 1.0 + (ms / 900 % 1) * gap, acc = 0; for (let j = 1; j < path.length && i < N; j++) { const p = path[j - 1], q = path[j], L = Math.hypot(q.x - p.x, q.z - p.z); while (D < acc + L && i < N) { const u = (D - acc) / L, x = p.x + (q.x - p.x) * u, z = p.z + (q.z - p.z) * u; O.position.set(x, Math.max(hAt(x, z), .02) + .15, z); O.rotation.set(0, Math.atan2(q.x - p.x, q.z - p.z), 0); O.scale.setScalar(1.15); O.updateMatrix(); way.setMatrixAt(i++, O.matrix); D += gap; } acc += L; } for (; i < N; i++) hide(way, i); way.visible = true; way.instanceMatrix.needsUpdate = true; } else way.visible = false;
    /* 지금 찾는 것마다 둥근 테 */
    if (on && g.want && !me.act) { const L = d.wants(g.want); let i = 0; for (const n of L) { if (i >= 12) break; O.position.set(n.x, hAt(n.x, n.z) + .12, n.z); O.rotation.set(0, 0, 0); O.scale.setScalar((n.r ? 2 : 1.15) * (1 + .14 * Math.sin(ms / 230 + i))); O.updateMatrix(); halo.setMatrixAt(i++, O.matrix); } for (; i < 12; i++) hide(halo, i); halo.visible = true; halo.instanceMatrix.needsUpdate = true; } else halo.visible = false;
  };
};
