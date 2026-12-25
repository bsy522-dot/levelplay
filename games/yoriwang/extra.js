// 팬에서 통째로 부치는 전, 돌돌 마는 말이, 손으로 쥐는 주먹밥
import { T, V, R, PI, clamp, mix, sm, S, phy, std, cv, add } from './base.js';
import { jjokG, jjokM, char, eggSkin, LOAF } from './food.js';

/* ---------- 전 한 장: 식빵과 같은 규칙으로 구워지고 뒤집힌다 ---------- */
const edge = a => 1 + .03 * Math.sin(a * 3 + 1) + .022 * Math.sin(a * 7) + .014 * Math.sin(a * 13 + 2);
export function cake() {
  const G = new T.Group(), n = 90, mk = () => { const g = new T.CircleGeometry(1, n), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), q = edge(a); p.setXY(i, p.getX(i) * q, p.getY(i) * q); } return g; };
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f5ebcd'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${R() < .5 ? '255,250,230' : '225,200,150'},${R() * .35})`; x.beginPath(); x.arc(R() * 512, R() * 512, 1 + R() * 5, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const body = new T.Group(); G.add(body); body.visible = false; const face = up => { const g = mk(), m = phy('#fff', .5, { map: up ? t : null, clearcoat: .25 }); if (!up) m.color.set('#f5ebcd'); const q = add(g, m, 0, up ? .035 : -.035, 0, body); q.rotation.x = up ? -PI / 2 : PI / 2; const b = new T.MeshStandardMaterial({ map: char, color: '#a5561a', transparent: true, opacity: 0, roughness: .55, side: 2, depthWrite: false }), o = add(g, b, 0, up ? .038 : -.038, 0, body); o.rotation.x = q.rotation.x; o.castShadow = false; return { m, b }; };
  const s = new T.CylinderGeometry(1, 1, .07, n, 1, true), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(-p.getZ(i), p.getX(i)), q = edge(a) * (p.getY(i) > 0 ? .995 : 1); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } s.computeVertexNormals(); add(s, phy('#e9cf92', .5, { clearcoat: .2 }), 0, 0, 0, body);
  for (let i = 0; i < 15; i++) { const z = (i - 7) * .1, m = add(jjokG, jjokM, (R() - .5) * .04, .012, z, G); m.scale.set(Math.sqrt(Math.max(.05, .7 - z * z)) * 1.12, .95, 1); m.rotation.y = (R() - .5) * .16 + (i % 2 ? PI : 0); m.position.y = .012 + (R() - .5) * .012; }
  G.userData = { b: [0, 0], f: [face(0), face(1)], up: 1, x: 0, y: .1, rate: .36, amt: 0, eg: 0,
    pour(a) { this.amt = clamp(a); body.visible = a > .02; const k = .3 + .58 * Math.sqrt(this.amt); body.scale.set(k, .35 + .65 * this.amt, k); },
    egg(a) { const w = Math.floor(a * 90); for (let i = this.eg; i < w; i++) { const g = i * 2.4, r = 30 + 205 * Math.sqrt(i / 90), X = 256 + Math.cos(g) * r, Y = 256 + Math.sin(g) * r, q = 16 + R() * 26, h = x.createRadialGradient(X, Y, 1, X, Y, q); h.addColorStop(0, 'rgba(250,196,48,.95)'); h.addColorStop(.7, 'rgba(250,204,70,.7)'); h.addColorStop(1, 'rgba(250,210,90,0)'); x.fillStyle = h; x.fillRect(X - q, Y - q, q * 2, q * 2); } this.eg = Math.max(this.eg, w); t.needsUpdate = true; }, dispose() { t.dispose(); } };
  return G;
}

/* ---------- 말이: 편 부분이 줄고 말린 부분이 굵어진다 ---------- */
export const RL = (() => {
  const G = new T.Group(); G.visible = false; S.add(G); const L = 1.26, W = 1.02, fm = phy('#fff', .35, { map: eggSkin, clearcoat: .5, transparent: true, side: 2 }), flat = add(new T.BoxGeometry(1, .03, 1, 1, 1, 1), fm, 0, .02, 0, G);
  const roll = add(new T.CylinderGeometry(1, 1, 1, 40, 1).rotateX(PI / 2), [phy('#fff', .5, { map: eggSkin, clearcoat: .25 }), LOAF.eroll.cap, LOAF.eroll.cap], 0, 0, 0, G); let r1 = .04, side = 1;
  return { G, set: 0, p: 0, on: 0, turns: 0, dir: () => -side,
    reset() { this.set = this.p = this.on = this.turns = 0; r1 = .04; side = 1; G.visible = false; roll.visible = false; },
    pour(a) { if (!this.on) { this.on = 1; this.set = 0; this.p = 0; G.visible = true; if (this.turns) side = -side; } this.amt = clamp(a); this.draw(); },
    draw() { const q = this.on ? (1 - this.p) * L * (.45 + .55 * Math.sqrt(this.amt || 1)) : 0, r = Math.sqrt(r1 * r1 + (this.on ? this.p : 0) * L * .075 / PI); flat.visible = q > .02 && !!this.on; flat.scale.set(Math.max(.01, q), 1, W * (.5 + .5 * Math.sqrt(this.amt || 1))); flat.position.x = side * (q / 2 - L / 2); const x = this.on ? side * (q - L / 2) * 1 : side * -L / 2; roll.visible = this.p > .01 || this.turns > 0; if (this.p <= .01 && this.turns) roll.position.x = side * (L / 2 - r * .6); else roll.position.x = x; roll.position.y = r * .88 + .01; roll.scale.set(r, r * .88, W); roll.rotation.z = -side * this.p * L / Math.max(.05, r) * 0; this.r = r; fm.color.set('#f0a21c').lerp(new T.Color('#ffffff'), sm(.15, .8, this.set)); fm.opacity = mix(.78, 1, sm(0, .5, this.set)); fm.roughness = mix(.08, .55, sm(.3, 1, this.set)); },
    move(d) { this.p = clamp(this.p + d / L); if (this.p > .94) { this.p = 1; r1 = Math.sqrt(r1 * r1 + L * .075 / PI); this.on = 0; this.turns++; this.p = 0; side = side; this.draw(); return 1; } this.draw(); } };
})();

/* ---------- 주먹밥 세 개 ---------- */
export const BL = { on: 0, b: [], start() { this.on = 1; this.b = [[-.4, .16], [.4, .16], [0, -.36]].map(([x, z]) => ({ x, z, hx: x, hz: z, n: 0, sq: 0, c: 0, r: .37, q: new T.Quaternion() })); },
  step(dt) { for (const b of this.b) { b.r = mix(b.r, [.37, .325, .29, .265][b.n], 1 - Math.exp(-dt * 12)); b.sq = Math.max(0, b.sq - dt * 4); if (!b.held) { b.x = mix(b.x, b.hx, dt * 3); b.z = mix(b.z, b.hz, dt * 3); } } },
  near(p) { return this.b.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a); },
  roll(b, dx, dz) { const d = Math.hypot(dx, dz); if (d < 1e-4) return; b.q.premultiply(new T.Quaternion().setFromAxisAngle(V(dz / d, 0, -dx / d), d / b.r)); b.c = Math.min(1, b.c + d * .3); } };
