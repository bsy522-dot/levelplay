// 미션 선물을 무대에 입힌다: 하얀 그랜드 피아노 · 기둥 위 오르골(첼레스타 소리) · 연주회 무대(붉은 깔개와 발치 조명)
import { T, S, PI, std, phys, cv, add } from './base.js';
import { M } from './stage.js';
const BLACK = { c: '#0b0b0e', r: .17 }, WHITE = { c: '#f3efe6', r: .22 };
/* 몸통 칠 색: 검은색 / 하얀색 */
export const white = on => { const w = on ? WHITE : BLACK; M.lac.color.set(w.c); M.lac.roughness = w.r; M.lac.clearcoatRoughness = on ? .09 : .05; };
/* 오르골: 대리석 기둥 위 나무 상자, 뚜껑 안은 거울, 금빛 원통이 천천히 돈다 */
let box = null, drum = null;
export const musicBox = on => {
  if (!on) { if (box) box.visible = false; return; }
  if (!box) {
    box = new T.Group(); box.position.set(50, -31, -4); box.rotation.y = -.55; S.add(box);
    const marble = std('#ece6da', .32), wood = phys({ color: '#7b3a1c', roughness: .3, clearcoat: .8, clearcoatRoughness: .12 }), gold = M.gold;
    const prof = [[0, 0], [7.2, 0], [7.2, 1.6], [5.6, 2.6], [4.1, 3.6], [3.6, 21.5], [5, 23], [6.6, 24.2], [6.6, 26], [0, 26]].map(([x, y]) => new T.Vector2(x, y));
    add(new T.LatheGeometry(prof, 40), marble, 0, 0, 0, box);
    const top = new T.Group(); top.position.y = 26; box.add(top);
    add(new T.BoxGeometry(11, 4.6, 7.6), wood, 0, 2.3, 0, top);
    add(new T.BoxGeometry(11.3, .5, 7.9), gold, 0, .25, 0, top);
    add(new T.BoxGeometry(10, .4, 6.6), std('#5a1220', .9), 0, 4.3, 0, top);
    const lid = new T.Group(); lid.position.set(0, 4.6, -3.8); lid.rotation.x = -1.95; top.add(lid);
    add(new T.BoxGeometry(11, .6, 7.6), wood, 0, .3, 3.8, lid);
    add(new T.PlaneGeometry(9.4, 6).rotateX(PI / 2), std('#dfe6ee', .05, 1), 0, -.02, 3.8, lid);
    drum = add(new T.CylinderGeometry(1.25, 1.25, 7, 28).rotateZ(PI / 2), gold, -.6, 4.9, -.6, top);
    const pin = new T.InstancedMesh(new T.SphereGeometry(.16, 6, 4), std('#f6e7b0', .3, 1), 60), o = new T.Object3D(); for (let i = 0; i < 60; i++) { const a = i * 2.399, x = -3.2 + (i * 37 % 60) / 60 * 6.4; o.position.set(x, Math.cos(a) * 1.3, Math.sin(a) * 1.3); o.updateMatrix(); pin.setMatrixAt(i, o.matrix); } drum.add(pin);
    add(new T.BoxGeometry(7.4, .3, 2.2), std('#d9d6cf', .25, 1), -.6, 4.3, 1.4, top);
    add(new T.CylinderGeometry(.25, .25, 2.4, 10).rotateZ(PI / 2), gold, 6.6, 2.6, 0, top); add(new T.BoxGeometry(.4, 2.2, .5), gold, 7.8, 3.5, 0, top);
  }
  box.visible = true;
};
/* 연주회 무대: 피아노 아래 붉은 무대 깔개(금빛 테), 무대 앞 반원으로 놓인 발치 조명, 앞에서 비추는 따뜻한 빛 */
let show = null;
export const concert = on => {
  if (!on) { if (show) show.visible = false; return; }
  if (!show) {
    show = new T.Group(); S.add(show);
    const rugT = cv(512, 512, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 40, w / 2, w / 2, w / 2); g.addColorStop(0, '#9c2236'); g.addColorStop(.85, '#7a1527'); g.addColorStop(1, '#5c0f1d'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(240,200,120,.35)'; c.lineWidth = 3; for (const r of [150, 205]) { c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.stroke(); } for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; c.save(); c.translate(w / 2 + Math.cos(a) * 178, w / 2 + Math.sin(a) * 178); c.rotate(a); c.fillStyle = 'rgba(240,200,120,.3)'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(0, -6); c.lineTo(9, 0); c.lineTo(0, 6); c.fill(); c.restore(); } });
    add(new T.CircleGeometry(74, 120).rotateX(-PI / 2), std('#ffffff', .93, 0, { map: rugT }), 0, -30.72, -38, show).castShadow = false;
    add(new T.RingGeometry(74, 77, 120).rotateX(-PI / 2), std('#d4a64e', .35, .85), 0, -30.66, -38, show).castShadow = false;
    const shade = std('#2a2420', .5, .4), glow = new T.MeshBasicMaterial({ color: '#ffd89a' });
    for (let i = 0; i < 9; i++) { const a = -1.05 + i / 8 * 2.1, x = Math.sin(a) * 82, z = -38 + Math.cos(a) * 82; const g = new T.Group(); g.position.set(x, -31, z); g.rotation.y = a + PI; show.add(g); add(new T.BoxGeometry(5, 2.2, 3.2), shade, 0, 1.1, 0, g); add(new T.SphereGeometry(1.7, 14, 10), glow, 0, 2.2, .4, g, 0); }
    const fl = new T.SpotLight('#ffcf9a', 2.2, 0, .55, .7, 0); fl.position.set(0, -24, 60); fl.target.position.set(0, 2, -30); show.add(fl, fl.target);
  }
  show.visible = true;
};
/* 오르골 원통은 첼레스타 소리를 쓸 때 천천히 돈다 */
export const tick = (dt, spin) => { if (drum && box.visible && spin) drum.rotation.x += dt * .8; };
export const state = () => ({ white: M.lac.color.getHexString(), box: !!(box && box.visible), stage: !!(show && show.visible) }); // 시험용: 선물이 무대에 있나
