// 팬에서 통째로 부치는 전, 돌돌 마는 말이, 손으로 쥐는 주먹밥
import { T, V, R, PI, clamp, mix, sm, S, phy, std, cv, add, rbox } from './base.js';
import { jjokG, jjokM, char, eggSkin, gimT, LOAF, K } from './food.js';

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

/* ---------- 김밥: 발 위에 김을 깔고, 밥을 펴고, 속을 올려 만다 (아래쪽이 +z) ---------- */
const SP = phy('#4f8a3c', .4, { side: 2, clearcoat: .3 }), CR = phy('#f0913c', .35, { clearcoat: .4 });
export const KB = (() => {
  const G = new T.Group(), W = 1.9, L = 2.1, H = L / 2, N = 4200, TOP = -H + .7, Y = .09; G.visible = false; S.add(G);
  const bam = cv(64, 64, (c) => { c.fillStyle = '#d9b877'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${R() < .5 ? '240,215,160' : '150,110,55'},${R() * .4})`; c.fillRect(R() * 64, R() * 64, 10 + R() * 40, 1); } }), sm1 = std('#fff', .6, 0, { map: bam }), mat = new T.InstancedMesh(new T.CylinderGeometry(.026, .026, 2.25, 8).rotateZ(PI / 2), sm1, 46), O = new T.Object3D(); G.add(mat); mat.receiveShadow = mat.castShadow = true;
  for (let i = 0; i < 46; i++) { O.position.set((R() - .5) * .02, .03, (i - 22.5) * .053); O.updateMatrix(); mat.setMatrixAt(i, O.matrix); } for (const x of [-.7, 0, .7]) add(rbox(.02, .012, 2.4, .004), std('#f2ead8', .8), x, .058, 0, G);
  const gm = phy('#fff', .4, { map: gimT, clearcoat: .3, side: 2 }), sheet = add(new T.BoxGeometry(W, .012, 1), gm, 0, .066, 0, G), rice = new T.InstancedMesh(K.rice.g, K.rice.m, N); G.add(rice); rice.castShadow = rice.receiveShadow = true; rice.frustumCulled = false;
  const X = new Float32Array(N), Z = new Float32Array(N), D = new Float32Array(N), CX = new Float32Array(N), A = new Float32Array(N), on = new Uint8Array(N), B = new Float32Array(N);
  const bars = { dan: ['#f5cc1e', .1, .1, .68, 0], hamm: ['#d9705c', .1, .1, .56, 0], jidan: ['#fbd658', .16, .07, .42, 0], spinm: ['#3f7d35', .13, .08, .62, .1], carjm: ['#f08c34', .12, .07, .49, .1] }, fill = {};
  for (const k in bars) { const [c, w, h, z, y] = bars[k], g = new T.Group(); G.add(g); g.position.set(0, Y + .06 + h / 2 + y, z); g.userData = { z, y: g.position.y }; if (k == 'spinm') for (let i = 0; i < 26; i++) { const m = add(K.spinm.g, K.spin.m, (i / 25 - .5) * 1.75, 0, (R() - .5) * .07, g); m.scale.set(.5, .8, .5); m.rotation.set(R(), 1.2 + R(), 0); m.material = SP; } else if (k == 'carjm') for (let i = 0; i < 30; i++) { const m = add(K.carj.g, CR, (R() - .5) * 1.4, (R() - .5) * .05, (R() - .5) * .1, g); m.rotation.y = (R() - .5) * .2; } else add(rbox(1.88, h, w, .015), phy(c, .32, { clearcoat: .5 }), 0, 0, 0, g); fill[k] = g; }
  const roll = add(new T.CylinderGeometry(1, 1, W, 48, 1).rotateZ(PI / 2), [gm, LOAF.gimb.cap, LOAF.gimb.cap], 0, 0, 0, G), wrap = add(new T.CylinderGeometry(1, 1, 2.2, 32, 1, true, 0, 3.7).rotateZ(PI / 2), std('#fff', .65, 0, { map: cv(256, 256, (c) => { for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, '#8a6530'); g.addColorStop(.5, '#e6c88a'); g.addColorStop(1, '#8a6530'); c.fillStyle = g; c.fillRect(i * 16, 0, 16, 256); } }), side: 2 }), 0, 0, 0, G);
  const pc = document.createElement('canvas'); pc.width = 190; pc.height = 138; const pt = new T.CanvasTexture(pc); pt.colorSpace = T.SRGBColorSpace; const pave = add(new T.PlaneGeometry(W, 1).rotateX(-PI / 2), std('#fff', .6, 0, { map: pt, transparent: true, depthWrite: false }), 0, Y, 0, G); pave.castShadow = false;
  const cells = new Uint8Array(12 * 9);
  return { G, p: 0, cov: 0, on: 0, held: 0,
    reset() { this.p = this.cov = this.on = this.held = 0; cells.fill(0); on.fill(0); for (const k in fill) fill[k].visible = false; roll.visible = wrap.visible = sheet.visible = rice.visible = pave.visible = false; pc.getContext('2d').clearRect(0, 0, 190, 138); pt.needsUpdate = true; },
    lay() { this.on = 1; sheet.visible = true; this.y0 = .8; },
    rice() { rice.visible = true; for (let i = 0; i < N; i++) { X[i] = (R() - .5) * W * .985; Z[i] = mix(TOP, H - .03, R()); D[i] = Y + .01 + R() * .035; const a = R() * 7, q = Math.sqrt(R()); CX[i] = Math.cos(a) * q * .42; A[i] = R() * 7; B[i] = .0; const u = Math.sin(a) * q * .36; on[i] = 0; Z[i] = Z[i]; rice.userData[i] = u; } },
    cover(x, z) { pave.visible = true; const c = pc.getContext('2d'); for (let i = 0; i < 7; i++) { const a = R() * 7, q = R() * .16; c.fillStyle = ['rgba(236,227,207,.8)', 'rgba(246,239,223,.7)', 'rgba(222,211,187,.6)'][i % 3]; c.beginPath(); c.arc((x + W / 2 + Math.cos(a) * q) / W * 190, (z - TOP + Math.sin(a) * q) / (H - TOP) * 138, 9 + R() * 11, 0, 7); c.fill(); } pt.needsUpdate = true; for (let i = 0; i < N; i++) if (!on[i] && Math.hypot(X[i] - x, Z[i] - z) < .3) on[i] = 1; for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) if (Math.hypot((i + .5) / 12 * W - W / 2 - x, mix(TOP, H, (j + .5) / 9) - z) < .27) cells[i * 9 + j] = 1; this.cov = cells.reduce((a, b) => a + b, 0) / 108; },
    fill(k) { fill[k].visible = true; fill[k].position.y = fill[k].userData.y + .7; },
    move(d) { this.p = clamp(this.p + d / (L * .86)); return this.p >= 1; },
    draw(dt) {
      const e = 1 - Math.exp(-dt * 9), edge = H - this.p * L, r = this.p ? .1 + .13 * Math.min(1, Math.sqrt(this.p * 1.35)) : 0; this.y0 = mix(this.y0 || 0, 0, e); const l = Math.max(.01, edge + H); sheet.scale.z = l; sheet.position.set(0, .066 + this.y0, -H + l / 2); if (this.p >= 1) sheet.visible = false; const v = clamp((edge - TOP) / (H - TOP), .001, 1); pave.scale.z = v * (H - TOP); pave.position.z = TOP + v * (H - TOP) / 2; pt.repeat.set(1, v); pt.offset.set(0, 1 - v); if (v <= .001) pave.visible = false;
      if (rice.visible) { for (let i = 0; i < N; i++) { B[i] = mix(B[i], on[i], e); const q = B[i], u = rice.userData[i], z = mix(.35 + u, Z[i], q), gone = this.p && z > edge; O.position.set(mix(CX[i], X[i], q), mix(Y + .3 * Math.sqrt(Math.max(0, 1 - (CX[i] / .44) ** 2 - (u / .38) ** 2)) * (.6 + D[i] * 3), D[i], q), z); O.rotation.set(A[i] * .1, A[i], .1); O.scale.setScalar(gone ? 0 : 1); O.updateMatrix(); rice.setMatrixAt(i, O.matrix); } rice.instanceMatrix.needsUpdate = true; }
      for (const k in fill) { const f = fill[k]; f.position.y = mix(f.position.y, f.userData.y, e); if (this.p && f.userData.z > edge - .05) f.visible = false; }
      roll.visible = this.p > .02; const ez = edge; roll.position.set(0, .07 + r, ez + r * .3); roll.scale.set(1, r, r); roll.rotation.x = -this.p * L / Math.max(.1, r) * .5; wrap.visible = !!this.held && this.p > .02 && this.p < 1; wrap.position.copy(roll.position); wrap.scale.set(1, r + .035, r + .035); wrap.rotation.x = -.6;
    } };
})();
