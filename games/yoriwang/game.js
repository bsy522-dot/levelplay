// 요리왕: 부엌의 물건을 직접 만져 실제 조리법대로 요리한다. 부엌=base.js, 재료=food.js, 조리법=dishes.js
import { T, $, V, R, PI, clamp, mix, sm, dec, ren, S, cam, sun, tex, pbr, std, phy, cv, add, lathe, rbox, model, wait, steel, black, PAN, knob, lcd, pan, fire } from './base.js';
import { HAND } from './hand.js';
import { K, LOAF, loafGeo, prop, isSea, still, bread, brownFace } from './food.js';
import { DISHES } from './dishes.js';

const PX = 4.6, ZS = -1.98, YS = .72, BX = -4.75, BY = .41, BZ = .35, XE = -3.75, SPEED = 10;
const NM = { water: '물', oil: '식용유', soy: '간장', sesame: '참기름', salt: '소금', sugar: '설탕', gochu: '고춧가루', gochujang: '고추장', doenjang: '된장', garlicj: '다진 마늘', jam: '딸기잼', egg: '달걀', eggmix: '푼 달걀', scal: '대파', scald: '대파', onion: '양파', onions: '양파', kimchi: '김치', rice: '밥', ramen: '면', soup: '분말스프', pack: '건더기', butter: '버터', bread: '식빵', straw: '딸기', ttk: '떡', fish: '어묵', sauce: '양념장', anchovy: '멸치', potato: '감자', zuc: '애호박', tofu: '두부', greens: '대파와 고추' };
const MASS = { rice: 210, kimchi: 150, onion: 50, scal: 25, ramen: 45, ttk: 200, fish: 60, potato: 48, onions: 22, zuc: 30, tofu: 43, scald: 15, eggmix: 50, sauce: 40, anchovy: 8 };
const TN = { kimchi: ['#e8701a', 1.2], soup: ['#c4450e', 2.6], sauce: ['#b23a08', 3.4], gochu: ['#b5300a', .25], gochujang: ['#982006', .09], soy: ['#6e3210', .05], doenjang: ['#a87a3a', .2], sugar: ['#c42a0c', 0], salt: ['#ffffff', 0], garlicj: ['#ffffff', 0], jam: ['#b01226', 0], anchovy: ['#e6d9a6', .35] };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b); };

/* ---------- 그릇 ---------- */
const VS = [{ p: PAN.clone(), t: 'pan' }, { p: V(PX, 0, .3), t: 'plate' }], RAD = { pan: [1.03, .92], pot: [.9, .8], bowl: [.74, .66], plate: [.95, .9] };
const FL = (t, r) => t == 'pan' ? .055 + Math.max(0, r - .98) * .9 : t == 'pot' ? (st.pot == 'ttuk' ? .085 : .062) : t == 'bowl' ? .08 + .42 * Math.pow(r / .9, 2.4) : .1 + Math.max(0, r - .75) * .25;
const handle = (m, g, y, r, o = 1) => { for (const s of [-1, 1]) { const h = add(new T.TorusGeometry(.2, .035, 10, 24, PI), m, s * r, y, 0, g); h.rotation.set(-PI / 2, 0, s > 0 ? -PI / 2 : PI / 2); } };
const POT = { yang: new T.Group(), steel: new T.Group(), ttuk: new T.Group() }, potPts = [[0, 0], [.9, 0], [1, .06], [1.04, .8], [1.1, .83], [1.08, .855], [1, .82], [.965, .08], [.88, .05], [0, .05]];
{ const g = std('#e0b54e', .32, 1, { envMapIntensity: 1.5, side: 2 }); add(lathe(potPts, 96), g, 0, 0, 0, POT.yang); handle(g, POT.yang, .7, 1.05); const s = std('#c6ced6', .22, 1, { envMapIntensity: 1.5, side: 2 }); add(lathe(potPts, 96), s, 0, 0, 0, POT.steel); handle(black, POT.steel, .7, 1.05);
  const t = phy('#1f1713', .34, { clearcoat: .55, clearcoatRoughness: .3, side: 2 }); add(lathe([[0, 0], [.7, 0], [.76, .04], [.98, .28], [1.08, .62], [1.05, .8], [1.02, .86], [.97, .86], [.95, .8], [.97, .6], [.93, .3], [.74, .09], [0, .07]], 96), t, 0, 0, 0, POT.ttuk); add(new T.TorusGeometry(1.07, .02, 8, 96).rotateX(PI / 2), std('#6b4a30', .6), 0, .68, 0, POT.ttuk); }
const PS = { yang: [.86, .8], steel: [.9, .84], ttuk: [.92, .9] }; for (const k in POT) { POT[k].visible = false; S.add(POT[k]); POT[k].scale.set(PS[k][0], PS[k][1], PS[k][0]); }
const wall = y => { const [a, b] = PS[st.pot], u = y / b; return a * (st.pot == 'ttuk' ? (u < .3 ? .74 + .19 * clamp((u - .07) / .23) : .93 + .04 * clamp((u - .3) / .3)) : .965); }; // 냄비 안벽까지의 거리
const DSP = { ramen: .2, ttk: .17, fish: .05, potato: .1, onions: .05, zuc: .07, tofu: .15, eggr: .05 };
const stn = { plate: new T.Group(), bowl: new T.Group(), trivet: new T.Group() }; for (const k in stn) { stn[k].position.copy(VS[1].p); S.add(stn[k]); }
const cer = phy('#fbf8f1', .12, { clearcoat: .9, side: 2 }); add(lathe([[0, 0], [.75, 0], [.8, .05], [1.35, .17], [1.38, .2], [1.33, .2], [.8, .1], [0, .08]], 96), cer, 0, 0, 0, stn.plate);
add(lathe([[0, 0], [.46, 0], [.5, .04], [.78, .24], [.98, .5], [1.05, .66], [1.02, .68], [.95, .56], [.9, .5], ...[.8, .7, .6, .5, .4, .3].map(r => [r, FL('bowl', r) - .012]), [0, .068]], 96), cer, 0, 0, 0, stn.bowl); add(new T.CylinderGeometry(1.15, 1.15, .1, 64), pbr('fine_grained_wood', [1, 1]), 0, .05, 0, stn.trivet);
const setStn = t => { VS[1].t = t == 'trivet' ? 'plate' : t; for (const k in stn) stn[k].visible = k == t; };
const lidG = new T.Group(); S.add(lidG); lidG.visible = false; { add(new T.SphereGeometry(2.05, 48, 12, 0, 7, 0, .75).translate(0, -1.5, 0), phy('#dff0f2', .03, { transparent: true, opacity: .22, clearcoat: 1, side: 2 }), 0, .1, 0, lidG).castShadow = false; add(new T.TorusGeometry(1.39, .035, 10, 80).rotateX(PI / 2), steel, 0, .1, 0, lidG); add(new T.SphereGeometry(.13, 24, 16), black, 0, .74, 0, lidG); }

/* ---------- 선반 (필요한 자리로 미끄러져 온다) ---------- */
const SH = new T.Group(); S.add(SH); let items = {}, hits = [];
{ const w = pbr('fine_grained_wood', [1.6, .3]); add(rbox(5.1, .12, .86, .04), w, 0, YS - .06, ZS, SH); add(rbox(5.1, .1, .5, .03), w, 0, 1.3, -2.45, SH); for (const x of [-2.42, 2.42]) add(new T.BoxGeometry(.1, 1.25, .5), w, x, .62, -2.44, SH); for (const x of [-2.35, 2.35]) add(new T.BoxGeometry(.12, .62, .7), w, x, .31, ZS, SH); }
const inv = new T.MeshBasicMaterial({ visible: false }), hitBox = (g, k, p, x = 0, y = 0, z = 0) => { const m = new T.Mesh(g, inv); m.position.set(x, y, z); m.userData.k = k; p.add(m); return m; };
const kHit = hitBox(new T.CylinderGeometry(.62, .62, .5, 16), 'knob', knob, 0, .15, 0), pHit = hitBox(new T.CylinderGeometry(1.4, 1.4, .3, 24), 'plate', S, PX, .1, .3);
function shelf(d) {
  for (const k in items) { SH.remove(items[k].g); } items = {}; hits = [kHit, pHit];
  const put = (ks, y, z, gap) => ks.forEach((k, i) => { const o = prop(k, {}); o.x = (i - (ks.length - 1) / 2) * gap; o.y = y; o.z = z; o.g.position.set(o.x, y, z); SH.add(o.g); hits.push(hitBox(new T.BoxGeometry(gap, .95, .7), k, o.g, 0, .35, 0)); items[k] = o; if (d.need && d.need.includes(k)) o.full.forEach(m => m.visible = false); });
  put(d.shelf, YS, ZS, Math.min(.72, (W < H ? 4.2 : 4.7) / d.shelf.length)); put(d.sea, 1.35, -2.42, .62);
}
const full = (k, v) => items[k] && items[k].full.forEach(m => m.visible = v);

/* ---------- 알갱이 ---------- */
let NN = 0, IM = {}, RG = {}; const CAPN = 5900, A = () => new Float32Array(CAPN), P = { x: A(), y: A(), z: A(), ty: A(), r: A(), t: A(), coat: A(), br: A(), idle: A(), s: A(), f: A(), on: new Uint8Array(CAPN), v: new Uint8Array(CAPN), k: [] };
function pools(d) {
  for (const k in IM) { S.remove(IM[k]); IM[k].dispose(); } IM = {}; RG = {}; NN = 0; P.on.fill(0); const ks = new Set();
  for (const s of d.steps) if (s.v == 'add' || (s.v == 'spoon' && s.as)) for (const k of [].concat(s.as || s.k)) if (K[k]) ks.add(k);
  for (const k of [...ks].sort((a, b) => K[a].b - K[b].b)) { const g = K[k].g; g.computeBoundingBox(); K[k].e = Math.max(g.boundingBox.max.x, g.boundingBox.max.z); const m = new T.InstancedMesh(g, K[k].m, K[k].n); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(K[k].n * 3).fill(1), 3); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; S.add(m); IM[k] = m; RG[k] = [NN, NN + K[k].n]; for (let i = 0; i < K[k].n; i++) P.k[NN + i] = k; NN += K[k].n; }
}
function spawn(k, w, r0) { const [a, b] = RG[k], q = RAD[VS[w].t], r = r0 || (k == 'ramen' ? .42 : q[1] * .7), t = K[k].tl || .9; for (let i = a; i < b; i++) { const g = R() * 7, u = Math.sqrt(R()) * r; P.on[i] = 1; P.v[i] = w; P.x[i] = Math.cos(g) * u; P.z[i] = Math.sin(g) * u; P.y[i] = .7 + R() * .9; P.r[i] = R() * 7; P.t[i] = (R() - .5) * t; P.s[i] = .87 + R() * .26; P.f[i] = R(); P.coat[i] = P.br[i] = P.idle[i] = 0; } st.inn[k] = w; st.ck[k] = 0; }
const GN = 30, G2 = 9, RB = 1.1, cn = [new Float32Array(900), new Float32Array(900)], cb = [new Float32Array(81), new Float32Array(81)], cel = (x, z, n) => clamp(Math.floor((z / RB * .5 + .5) * n), 0, n - 1) * n + clamp(Math.floor((x / RB * .5 + .5) * n), 0, n - 1);
const sp = { on: false, x: .5, z: .5, tx: .5, tz: .5, vx: 0, vz: 0, w: 0 };
function food(dt, sdt) {
  for (const w of [0, 1]) { cn[w].fill(0); cb[w].fill(0); } const mv = Math.hypot(sp.vx, sp.vz), act = sp.on && mv > .15, lv = [level(0), level(1)], pot = VS[0].t == 'pot'; let coat = 0, bn = 0, nr = 0, na = 0;
  for (let i = NN - 1; i >= 0; i--) { // 큰 것부터 바닥에
    if (!P.on[i]) continue; const kn = P.k[i], k = K[kn], w = P.v[i], tp = VS[w].t, q = Math.hypot(P.x[i], P.z[i]), rice = kn == 'rice', big = k.b >= .06, wetp = pot && w == 0 && lv[0] > 0; let lay, h;
    if (big) { const c = cel(P.x[i], P.z[i], G2); lay = cb[w][c]; cb[w][c] += 1; h = lay * k.b * .62 + k.b * .5; cn[w][cel(P.x[i], P.z[i], GN)] += 1.2; } else { const c = cel(P.x[i], P.z[i], GN); lay = cn[w][c]; cn[w][c] += k.c || 2.2; h = lay * k.b * .72; }
    const fl = kn == 'straw' && SL.length ? .235 : FL(tp, q); let ty = fl + h; if (wetp) { const d = Math.max(0, lv[0] - fl); ty = Math.max(Math.min(ty, fl + d + .16), fl + d * (k.fl || 0) * (.5 + .52 * P.f[i]) * (kn == 'ttk' ? clamp(st.ck.ttk) : 1)); } P.ty[i] = ty;
    if (act && sp.w == w) { const dx = P.x[i] - sp.x, dz = P.z[i] - sp.z, d = Math.hypot(dx, dz); if (d < .42) { const f = 1 - d / .42, e = d + .02; P.x[i] += (sp.vx * .8 * f + dx / e * .22 * f * Math.min(mv, 2)) * dt + (R() - .5) * .02 * f; P.z[i] += (sp.vz * .8 * f + dz / e * .22 * f * Math.min(mv, 2)) * dt + (R() - .5) * .02 * f; P.y[i] += f * R() * .055 * Math.min(mv, 2); P.r[i] += (R() - .5) * f * 1.4; P.idle[i] = 0; P.coat[i] = Math.min(1, P.coat[i] + dt * f * 1.5); } }
    if (wetp && st.act > .05) { P.x[i] += (R() - .5) * st.act * dt * .9; P.z[i] += (R() - .5) * st.act * dt * .9; P.y[i] += (R() - .4) * st.act * dt * .5; P.r[i] += (R() - .5) * st.act * dt * 2; }
    if (!big && lay > 4.5) { const a = R() * 7; P.x[i] += Math.cos(a) * .02 * (lay - 4); P.z[i] += Math.sin(a) * .02 * (lay - 4); } if (big && lay > 2) { const a = R() * 7; P.x[i] += Math.cos(a) * dt * .5; P.z[i] += Math.sin(a) * dt * .5; }
    const mx = tp == 'pot' ? wall(P.y[i]) - k.e * .9 - .03 : RAD[tp][rice ? 0 : 1]; if (!wetp && (P.idle[i] < 1.6 || lay > 3)) { const f = clamp((q - .42) / .5) * clamp(lay / 3.2, .12) * dt * .55; P.x[i] -= P.x[i] * f; P.z[i] -= P.z[i] * f; } if (q > mx) { P.x[i] *= mx / q; P.z[i] *= mx / q; }
    P.y[i] += (P.ty[i] - P.y[i]) * Math.min(1, dt * (wetp ? 5 : 11)); P.idle[i] += dt;
    if (w == 0 && !pot && lay < 1.5 && st.T > 165) P.br[i] += sdt * (st.T - 165) / 9000 * (P.idle[i] > 1.2 ? 2 : .5); if (rice) { coat += P.coat[i]; nr++; } if (w == 0) { bn += P.br[i]; na++; }
  }
  if (nr) st.coat = coat / nr; if (na) st.burn = bn / na;
}
const O = new T.Object3D(), C = new T.Color(), C1 = new T.Color(), CB = new T.Color('#2a1208');
function drawFood() {
  const c = {}; for (const k in IM) c[k] = 0;
  for (let i = 0; i < NN; i++) { if (!P.on[i]) continue; const kn = P.k[i], k = K[kn], w = P.v[i], p = VS[w].p, L = LQ[st.s == 'done' ? 0 : w], rice = kn == 'rice'; O.position.set(P.x[i] + p.x, P.y[i] + p.y, P.z[i] + p.z); O.rotation.set(P.t[i], P.r[i], P.t[i] * (rice ? 1.6 : .6)); O.scale.setScalar(P.s[i] * (kn == 'ramen' ? 1 + .1 * clamp(st.ck.ramen) : 1)); O.updateMatrix();
    C.set(Array.isArray(k.raw) ? k.raw[i % k.raw.length] : k.raw).lerp(C1.set(k.ck || '#fff'), clamp(st.ck[kn]) * (k.ckMax || 1)); if (k.ab) C.lerp(L.c, clamp(L.k * (rice || kn == 'ttk' ? 1.3 : 1) * k.ab * (rice ? P.coat[i] * (.78 + .3 * ((i * 7919 % 97) / 97)) : 1))); C.lerp(CB, clamp(P.br[i] - .28));
    const m = IM[kn]; m.setMatrixAt(c[kn], O.matrix); m.setColorAt(c[kn]++, C); }
  for (const k in IM) { IM[k].count = c[k]; IM[k].instanceMatrix.needsUpdate = IM[k].instanceColor.needsUpdate = true; }
}

/* ---------- 달걀 ---------- */
const EG = (() => {
  const Q = j => 1 - Math.pow(1 - j / B, 1.7), A = 120, B = 34, pos = [], idx = [], rn = []; const Rf = a => .56 + .035 * Math.sin(a * 3 + 1) + .025 * Math.sin(a * 5 + 2) + .014 * Math.sin(a * 11);
  for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) { const a = i / A * PI * 2, q = Q(j); pos.push(Math.cos(a) * Rf(a) * q, 0, Math.sin(a) * Rf(a) * q); rn.push(.5 + .22 * Math.sin(a * 9 + Math.sin(j * 1.3) * 2) + .16 * Math.sin(a * 23 + j * .9) + (R() - .5) * .24); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * A + i, b = j * A + (i + 1) % A; idx.push(a, b, a + A, b, b + A, a + A); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(rn.length * 4), 4)); g.setIndex(idx);
  const G = new T.Group(), w = add(g, phy('#fff', .3, { vertexColors: true, transparent: true, clearcoat: .5, clearcoatRoughness: .3, side: 2 }), 0, 0, 0, G); G.visible = false; S.add(G);
  const y = add(new T.SphereGeometry(.185, 40, 20, 0, 7, 0, PI / 2).scale(1, .62, 1), phy('#ff9d12', .12, { clearcoat: 1, clearcoatRoughness: .08 }), .04, .03, -.03, G);
  function draw(set, brown) {
    const c = g.attributes.color, p = g.attributes.position;
    for (let j = 0; j <= B; j++) for (let i = 0; i < A; i++) {
      const k = j * A + i, q = Q(j), n = rn[k], d = sm(.1, .9, set * 1.55 - (1 - Math.abs(q - .75)) * .45 + n * .1), e = sm(.84, 1.02, q + (n - .5) * .13) * brown, b = clamp(e * 1.2), bub = sm(.72, .95, q) * d;
      p.setY(k, .012 + .055 * Math.sqrt(Math.max(0, 1 - q ** 3)) * (.55 + .45 * d) + bub * (n - .4) * .035 + (q > .96 ? .02 * d : 0));
      let r = mix(.95, .985, d), gg = mix(.93, .975, d), bl = mix(.72, .93, d); r = mix(r, mix(.8, .13, sm(1, 2.2, brown)), b); gg = mix(gg, mix(.45, .07, sm(1, 2.2, brown)), b); bl = mix(bl, mix(.14, .04, sm(1, 2.2, brown)), b); c.setXYZW(k, r, gg, bl, mix(.3, 1, Math.max(d, b)) * (q == 1 ? .75 : 1));
    }
    c.needsUpdate = p.needsUpdate = true; g.computeVertexNormals();
  }
  return { G, w, y, draw };
})();

/* ---------- 국물·기름·간장·김·소리 ---------- */
const ripple = (() => { const n = 128, h = new Float32Array(n * n), w = Array.from({ length: 22 }, () => [Math.round(R() * 10 - 5), Math.round(R() * 10 - 5), R() * 7, R()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [a, b, p, k] of w) h[y * n + x] += k * Math.sin((a * x + b * y) / n * 2 * PI + p); const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + (x + 1) % n] - h[i], dy = h[((y + 1) % n) * n + x] - h[i]; d.set([128 - dx * 60, 128 - dy * 60, 255, 255], i * 4); } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.repeat.set(1.6, 1.6); t.needsUpdate = true; return t; })();
const oilM = phy('#1c0f00', .06, { transparent: true, opacity: 0, clearcoat: 1, depthWrite: false, blending: T.AdditiveBlending, envMapIntensity: 1.5, normalMap: ripple, clearcoatNormalMap: ripple }), oil = add(new T.CircleGeometry(1, 64).rotateX(-PI / 2), oilM, PAN.x, PAN.y + .048, PAN.z); oil.castShadow = false; oil.scale.setScalar(.01);
const blobG = new T.CircleGeometry(1, 48).rotateX(-PI / 2); { const p = blobG.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .13 * Math.sin(a * 3) + .08 * Math.sin(a * 7 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
const soyM = phy('#2a0d05', .08, { transparent: true, opacity: 0, clearcoat: 1, depthWrite: false }), soy = add(blobG, soyM, PAN.x + .62, PAN.y + .056, PAN.z + .1); soy.castShadow = false; const pool = add(lathe([[1, -.006], [.96, .006], [.86, .013], [0, .013]], 72), phy('#a01c08', .14, { clearcoat: .9, side: 2 }), PX, .115, .3); pool.scale.set(.93, 1, .88); pool.visible = false;
const mkL = () => { const m = phy('#cfe6ee', .05, { transparent: true, opacity: 0, clearcoat: 1, normalMap: ripple, clearcoatNormalMap: ripple, depthWrite: false }), o = add(new T.CircleGeometry(1, 72).rotateX(-PI / 2), m); o.castShadow = false; o.visible = false; return { ml: 0, k: 0, tk: 0, w: 0, c: new T.Color('#cfe6ee'), tc: new T.Color('#cfe6ee'), o, m }; };
const LQ = [mkL(), mkL()], WATER = new T.Color('#cfe6ee');
const level = w => { let v = LQ[w].ml / 1000; const t = VS[w].t; if (t == 'pot') for (const k in st.inn) v += DSP[k] || 0; return LQ[w].ml <= 0 ? 0 : t == 'pot' ? FL('pot') + v / (st.pot == 'ttuk' ? 2 : 2.2) : t == 'bowl' ? .08 + Math.pow(v / 2.6, .6) : 0; };
const lrad = (w, y) => VS[w].t == 'pot' ? wall(y) - .005 : Math.min(.98, .9 * Math.pow(Math.max(.001, y - .08) / .42, 1 / 2.4));
function tint(w, k, q = 1) { if (!TN[k]) return; const L = LQ[w], a = TN[k][1] * q; if (a) { L.tc.lerp(C1.set(TN[k][0]), a / (L.w + a)); if (!L.k) L.c.copy(L.tc); L.w += a; L.tk = 1 - Math.exp(-L.w * 1.15); } st.mixv = 0; }
const bubM = phy('#fff6dc', .05, { transparent: true, opacity: .55, clearcoat: 1 }), bub = new T.InstancedMesh(new T.SphereGeometry(.02, 8, 6), bubM, 130); bub.frustumCulled = false; S.add(bub); const bb = Array.from({ length: 130 }, () => ({ l: R(), x: 0, z: 0, s: 1 }));
const puff = cv(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const steam = Array.from({ length: 26 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { l: R(), v: .5 + R() * .5, a: R() * 7 }; S.add(s); return s; });
const stream = add(new T.CylinderGeometry(.014, .009, 1, 8).translate(0, -.5, 0), phy('#e8b93a', .05, { transparent: true, opacity: .9 }), 0, 0, 0); stream.visible = false;
let AC, siz, sizF; const snd = { on() { if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (R() * 2 - 1) * (R() < .02 ? 1 : .32); const s = AC.createBufferSource(); s.buffer = b; s.loop = true; sizF = AC.createBiquadFilter(); sizF.type = 'bandpass'; sizF.frequency.value = 4200; sizF.Q.value = .5; siz = AC.createGain(); siz.gain.value = 0; s.connect(sizF).connect(siz).connect(AC.destination); s.start(); } catch { AC = null; } },
  hit(f, d, v, type = 'sine') { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(); o.stop(t + d); } };

/* ---------- 도마·칼·손 ---------- */
const board = model('wooden_cutting_board'); board.position.set(BX, 0, BZ); S.add(board); const leaves = new T.Group(); S.add(leaves);
for (let i = 0; i < 4; i++) { const l = add(new T.ConeGeometry(.085, 1.9 + i * .2, 14, 1).rotateZ(PI / 2), phy(['#4f8f35', '#3f7d2c', '#5b9c3f', '#47862f'][i], .45, { clearcoat: .2 }), LOAF.scal.x0 - .78, BY + .125 + (i % 2) * .05, BZ + (i - 1.5) * .09, leaves); l.rotation.y = (i - 1.5) * .17; }
const loaf = add(new T.BufferGeometry(), [steel, steel], 0, BY, BZ), knife = new T.Group(); S.add(knife); let LF = LOAF.scal;
const reloaf = () => { loaf.geometry.dispose(); loaf.geometry = loafGeo(LF.p, LF.x0, Math.max(LF.x0 + .01, st.xr), LF.prof, LF.dome ? 26 : 14); loaf.material = [LF.side, LF.cap]; loaf.visible = st.xr > LF.x0 + .02; leaves.visible = !!LF.leaf; };
{ const L = 2.05, H = .47, n = 40, pos = [], idx = []; // 칼날: 등은 두껍고 날은 0
  for (let i = 0; i <= n; i++) { const u = i / n, z = -u * L, e = .0 + H * .92 * Math.pow(u, 3.2), top = H - .06 * u * u * u, w = .013 * (1 - .75 * u); for (const [y, x] of [[e, 0], [mix(e, top, .45), w * .75], [top, w], [top, -w], [mix(e, top, .45), -w * .75]]) pos.push(x, Math.max(y, e), z); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const a = i * 5 + k, b = i * 5 + (k + 1) % 5; idx.push(a, a + 5, b, b, a + 5, b + 5); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); add(g, std('#dfe3e8', .16, 1, { side: 2, envMapIntensity: 1.25 }), 0, 0, 0, knife);
  add(rbox(.05, .3, .1, .02), steel, 0, .32, .05, knife); add(new T.CapsuleGeometry(.1, 1.02, 8, 20).rotateX(PI / 2).scale(.72, 1.15, 1), std('#1b1512', .5), 0, .33, .68, knife); for (const z of [.4, .7, 1]) add(new T.CylinderGeometry(.03, .03, .152, 14).rotateZ(PI / 2), steel, 0, .33, z, knife); }
function hand(side, curl, thumb, spread = 0) { // 관절을 굽혀 굳힌 손
  const d = HAND[side], p = dec(d.p, Float32Array), si = dec(d.si, Uint16Array), w = dec(d.sw, Float32Array), sg = side == 'left' ? 1 : -1, D = {}, B = d.bones.map(b => new T.Matrix4().fromArray(b.w)), nm = d.bones.map(b => b.n);
  const about = (o, ax, a) => new T.Matrix4().makeTranslation(o.x, o.y, o.z).multiply(new T.Matrix4().makeRotationAxis(ax, a)).multiply(new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z));
  nm.forEach(n => D[n] = new T.Matrix4());
  for (const f of ['index', 'middle', 'ring', 'pinky']) { let acc = new T.Matrix4(); const k = { index: 0, middle: 1, ring: 2, pinky: 3 }[f]; ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].forEach((s, j) => { const n = `${f}-finger-${s}`, i = nm.indexOf(n), o = V().setFromMatrixPosition(B[i]), a = [0, curl[0], curl[1], curl[2], 0][j] * (1 + k * spread); acc = acc.clone().multiply(about(o, V(0, 0, 1), a * sg)); D[n] = acc; }); }
  { let acc = new T.Matrix4(); ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'].forEach((s, j) => { const n = 'thumb-' + s, i = nm.indexOf(n), o = V().setFromMatrixPosition(B[i]); acc = acc.clone().multiply(about(o, V(0, sg * .9, .45).normalize(), [thumb[0], thumb[1], thumb[2], 0][j])); D[n] = acc; }); }
  const Q = d.ib.map((r, i) => D[nm[i]].clone().multiply(B[i]).multiply(new T.Matrix4().fromArray(r))), o = new Float32Array(p.length), v = V(), q = V();
  for (let i = 0; i < p.length / 3; i++) { q.set(0, 0, 0); for (let k = 0; k < 4; k++) { const ww = w[i * 4 + k]; if (ww) q.addScaledVector(v.fromArray(p, i * 3).applyMatrix4(Q[si[i * 4 + k]]), ww); } o.set([q.x * 10, q.y * 10, q.z * 10], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(o, 3)); g.setIndex(new T.BufferAttribute(dec(d.i, Uint32Array), 1)); g.computeVertexNormals();
  const G = new T.Group(); add(g, phy('#e3a988', .5, { sheen: .5, sheenColor: new T.Color('#ff9a7a'), sheenRoughness: .5 }), 0, 0, 0, G); return G;
}
const sleeve = (p, a, b) => { const d = b.clone().sub(a), l = d.length(), m = add(new T.CylinderGeometry(.36, .285, l, 28, 1), std('#f3f1ec', .85), 0, 0, 0, p); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); const c = add(new T.TorusGeometry(.285, .035, 10, 28), std('#f7f5f0', .85), 0, 0, 0, p); c.position.copy(a); c.quaternion.setFromUnitVectors(V(0, 0, 1), d); return m; };
const lh = new T.Group(), rh = new T.Group(); S.add(lh); knife.add(rh);
{ const g = hand('left', [.62, 1.3, .8], [-.55, -.5, -.4], .03), F = V(.93, -.08, -.36).normalize(), D = V(0, -1, 0).addScaledVector(F, F.y).normalize(), Z = V().crossVectors(D, F.clone().negate()).normalize(); // 고양이 손
  g.applyMatrix4(new T.Matrix4().makeBasis(D, F.clone().negate(), Z)); g.position.set(-.76, .36, .3); g.updateMatrix(); lh.add(g); const w = V(-.36, .66, .08).applyMatrix4(g.matrix); sleeve(lh, w, w.clone().add(V(-1.5, .75, 2.1))); }
{ const g = hand('right', [1.4, 1.75, 1.1], [.05, -.7, -.9], -.03); g.rotation.set(.92, 0, -.42, 'ZXY'); g.position.copy(V(0, .34, .52).sub(V(0, -.3, 0).applyEuler(g.rotation))); g.updateMatrix(); rh.add(g); const w = V(.38, .68, .09).applyMatrix4(g.matrix); sleeve(rh, w, w.clone().add(V(.75, .75, 2.3))); }
let slices = [];

/* ---------- 도구 ---------- */
const spoon = model('wooden_spoon'); spoon.children.forEach(m => m.geometry.translate(0, .1, -.45)); S.add(spoon); const chops = new T.Group(); S.add(chops); for (const x of [-.045, .045]) add(new T.CylinderGeometry(.035, .02, 2.5, 12).translate(0, 1.2, 0), pbr('fine_grained_wood', [.2, 1], { color: new T.Color('#c98a55') }), x, 0, 0, chops).rotation.z = x * .5;
const msp = new T.Group(); S.add(msp); msp.visible = false; add(new T.SphereGeometry(.15, 28, 12, 0, 7, PI / 2, PI / 2).scale(1, .62, 1), std('#dfe4ea', .18, 1, { side: 2, envMapIntensity: 1.4 }), 0, 0, 0, msp); add(rbox(.95, .03, .07, .015), steel, .6, .0, 0, msp); const load = add(new T.SphereGeometry(.14, 24, 10, 0, 7, 0, PI / 2).scale(1, .35, 1), std('#fff', .7), 0, 0, 0, msp);
const blots = Array.from({ length: 6 }, () => { const m = add(blobG, new T.MeshStandardMaterial({ transparent: true, roughness: .8, depthWrite: false })); m.castShadow = false; m.visible = false; m.userData.o = 0; return m; });
const SEAC = { salt: '#ffffff', sugar: '#f6efe0', gochu: '#c22a10', gochujang: '#8e1408', doenjang: '#a8742e', garlicj: '#efe3b4', jam: '#b01226' };
const seeds = new T.InstancedMesh(new T.SphereGeometry(.022, 6, 5).scale(1, .5, 1.6), std('#f0dcae', .5), 60); S.add(seeds); seeds.visible = false; seeds.castShadow = true;
const butter = add(rbox(.26, .1, .2, .02), phy('#f7dc7a', .3, { clearcoat: .5 }), 0, 0, 0); butter.visible = false; let SL = [], jam = null;
const core = add(new T.SphereGeometry(.88, 40, 16, 0, 7, 0, PI / 2).scale(1, .52, 1), std('#b9561f', .7), PX, .1, .3); core.visible = false;

/* ---------- 상태 ---------- */
const st = window.__y = { s: 'home', cur: 0 }; let D = null, step = null, last = 0, tick = 0, warnT = 0, warnS = '', crack = 0, hold = null, holdT = 0, kn = null, kx = XE, chopOn = false, cutP = 0, press = null, shx = 0, jq = [], notes = [];
const zero = () => Object.assign(st, { T: 24, Tl: 24, L: 0, clock: 0, xr: XE, cuts: [], i: -1, v: '', k: '', am: {}, ck: {}, inn: {}, logs: [], egg: 0, tw: 20, ty: 20, eb: 0, coat: 0, mixv: 0, soyLeft: 0, soyChar: 0, burn: 0, smoke: 0, sim: 0, boil: 0, act: 0, melt: 0, lid: 0, bt: 0, tS: 0, stage: '', brownNow: 0, toast: [], skip: 0, done: 0, cnt: 0, flipN: 0, cover: 0, pass: 1 });
zero(); const say = t => { if ($('say').textContent != t) $('say').textContent = t; }, warn = t => { warnS = t; warnT = 2.8; };
let rec = {}; try { rec = JSON.parse(localStorage.getItem('yoriwang') || '{}'); } catch { }

/* ---------- 카메라 ---------- */
const CAM = { home: [V(0, 1.75, 8.6), V(0, 1.16, 2.05), 1.5, 1.24], homeP: [V(0, 2.25, 8.2), V(0, 1.5, 2.05), 1.5, 1.24], chop: [V(-2.9, 4.1, 3), V(-4.05, .45, .2), 1.6, 1.28], stove: [V(0, 6.0, 5.2), V(0, .62, 0), 2.75, 2.24], stn: [V(PX, 5.6, 4.9), V(PX, .45, -.1), 2.75, 2.24], plate: [V(PX + .3, 2.5, 3.9), V(PX, .42, .2), 1.6, 1.3], plateL: [V(PX + .1, 3.5, 5), V(PX, -.28, .95), 2.5, 2.5], plateP: [V(PX + .2, 3.7, 4.3), V(PX, -.75, .9), 1.75, 1.75], plateS: [V(PX + 1.5, 3.1, 3.7), V(PX + 1.45, .1, .35), 2.7, 2.7], stoveP: [V(0, 7.4, 3.3), V(0, .66, .1), 0, 2.24], stnP: [V(PX, 7, 3.1), V(PX, .5, .1), 0, 2.24] };
let view = 'home', W = 1, H = 1, cp = V(), cl = V(); const resize = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 48 : 40; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
function goal(k) { const po = W < H, n = (k == 'stove' || k == 'stn' || k == 'home') && po ? k + 'P' : k == 'plate' ? (po ? 'plateP' : st.s != 'done' ? k : H < 520 ? 'plateS' : 'plateL') : k, [p, l, a, b] = CAM[n], d = p.clone().sub(l), need = (po ? b : a) / (Math.tan(cam.fov * PI / 360) * cam.aspect); d.setLength(Math.max(po ? 0 : d.length() * (k == 'home' ? .8 : .9), need)); return [l.clone().add(d), l]; }

/* ---------- 요리 카드 ---------- */
const cards = Array.from({ length: 5 }, () => { const c = document.createElement('canvas'); c.width = 720; c.height = 980; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = add(rbox(2.06, .03, 2.8, .07), [new T.MeshBasicMaterial({ map: t, toneMapped: false }), std('#efe3c8', .8)], 0, 1.52, 2.05); const u = m.geometry.attributes.uv, p = m.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 2.06 + .5, .5 - p.getZ(i) / 2.8); m.userData = { c, t, i: -1 }; m.rotation.x = PI / 2 - .1; return m; }), pics = {}; let cx = 0, ct = 0;
function pic(d) { if (!pics[d.id]) { const i = new Image(); i.onload = () => cards.forEach(m => { if (DISHES[m.userData.i] == d) paint(m, m.userData.i); }); i.src = './t/d_' + d.id + '.jpg'; pics[d.id] = i; } return pics[d.id]; }
function paint(m, i) {
  const c = m.userData.c.getContext('2d'), d = DISHES[i], f = (z, b = 700) => c.font = `${b} ${z}px "Gowun Batang",serif`; m.userData.i = i; c.fillStyle = '#fdf8ec'; c.fillRect(0, 0, 720, 980); const im = pic(d); c.save(); c.beginPath(); c.roundRect(34, 34, 652, 408, 22); c.clip(); c.fillStyle = '#e6d6b8'; c.fillRect(34, 34, 652, 408); if (im.complete && im.naturalWidth) { const s = Math.max(652 / im.naturalWidth, 408 / im.naturalHeight); c.drawImage(im, 360 - im.naturalWidth * s / 2, 238 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); } c.restore();
  c.fillStyle = '#3a1608'; c.textBaseline = 'alphabetic'; f(78); c.fillText(d.nm, 40, 540); f(34); c.fillStyle = '#8a5a34'; c.fillText(`실제 ${d.min}분 · 1인분 약 ${d.kcal}kcal`, 42, 594); c.fillStyle = '#d9c6a0'; c.fillRect(42, 618, 636, 3); f(33); d.ing.forEach(([a, b], j) => { const x = 42 + (j % 2) * 326, y = 670 + (j >> 1) * 58; c.fillStyle = '#3a1608'; c.fillText(a, x, y); c.fillStyle = '#a0522d'; c.textAlign = 'right'; c.fillText(b, x + 300, y); c.textAlign = 'left'; });
  if (rec[d.id]) { c.save(); c.translate(596, 520); c.rotate(-.2); c.strokeStyle = c.fillStyle = rec[d.id].ok ? '#c0281a' : '#8a7a66'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.stroke(); c.textAlign = 'center'; f(rec[d.id].ok ? 50 : 40); c.fillText(rec[d.id].ok ? '합격' : '연습', 0, 17); c.restore(); } m.userData.t.needsUpdate = true;
}
function drawCards(dt) { const on = st.s == 'home'; if (on) cx = mix(cx, ct, 1 - Math.exp(-dt * 9)); const c0 = Math.round(cx); cards.forEach((m, j) => { const i = c0 - 2 + j; const slot = cards[((i % 5) + 5) % 5]; if (i < 0 || i >= DISHES.length) { slot.visible = false; return; } slot.visible = on || view == 'home'; if (slot.userData.i != i) paint(slot, i); const o = i - cx, a = Math.min(1, Math.abs(o)); slot.position.set(o * 2.32, 1.52 - a * .1, 2.05 - a * .55); slot.rotation.set(PI / 2 - .1, 0, 0); slot.rotateZ(clamp(o, -1, 1) * .22); }); }

/* ---------- 진행 ---------- */
const vw = s => s.v == 'cut' ? 'chop' : s.v == 'plate' && D.serve != 'pot' || s.k == 'plate' ? 'plate' : s.at || s.v == 'beat' || s.v == 'spread' ? 'stn' : 'stove';
function clear() { P.on.fill(0); for (const s of slices) { S.remove(s.m); s.m.geometry.dispose(); } slices = []; for (const b of SL) S.remove(b); SL = []; if (jam) { S.remove(jam.m); jam.t.dispose(); jam = null; } for (const L of LQ) { L.ml = L.k = L.tk = L.w = L.y = 0; L.c.copy(WATER); L.tc.copy(WATER); L.o.visible = false; } for (const o of [EG.G, core, seeds, pool, butter, lidG]) o.visible = false; blots.forEach(b => { b.visible = false; b.userData.o = 0; }); EG.G.scale.setScalar(1); EG.y.visible = true; zero(); jq = []; crack = 0; chopOn = false; hold = kn = press = null; sp.on = false; VS[0].p.copy(PAN); for (const k in POT) POT[k].visible = false; pan.visible = true; setStn('plate'); drawFood(); }
function start(d) { clear(); D = d; st.id = d.id; st.pot = d.pot; st.s = 'cook'; pools(d); shelf(d); if (d.pot) { VS[0].t = 'pot'; VS[0].p.y = .6; pan.visible = false; POT[d.pot].visible = true; } else VS[0].t = 'pan'; if (d.steps.some(s => s.at || s.v == 'beat') && d.serve != 'toast') setStn('bowl'); document.body.className = 'cook'; next(); }
function next() {
  const o = step; if (o && o.v == 'cut') st.logs.push({ nm: NM[o.k], mm: o.mm, c: st.cuts }); st.i++; step = D.steps[st.i]; st.tS = 0; st.cnt = 0; st.cuts = []; if (!step) return; st.v = step.v; st.k = step.k || '';
  if (step.v == 'fire' && st.L >= step.lo && st.L <= step.hi) return next();
  if (step.v == 'cut') { LF = LOAF[step.k]; st.xr = XE; st.pass = 1; kx = XE - .02; chopOn = false; for (const s of slices) { S.remove(s.m); s.m.geometry.dispose(); } slices = []; reloaf(); }
  if (step.v == 'stir') st.mixv = Math.min(st.mixv, .999) * (step.q ? 0 : 1); if (step.v == 'flip') st.flipN = 0;
  const v = vw(step); if (v == 'plate') { const i = st.i; setTimeout(() => { if (st.i == i && st.s == 'cook') { view = 'plate'; if (step.v == 'plate' || step.k == 'plate') setStn('plate'); } }, 600); } else view = v; shx = v == 'stn' ? PX : 0;
}
function home() { clear(); D = step = null; st.s = 'home'; view = 'home'; document.body.className = 'home'; cards.forEach(m => m.userData.i >= 0 && paint(m, m.userData.i)); }
const readyS = s => !s.when || s.when(st);
function heat(dt) {
  const spd = step && step.sp && (!step.until || !step.until(st)) ? step.sp : SPEED, s = dt * spd * (st.skip ? 0 : 1), pot = VS[0].t == 'pot'; st.clock += s; if (st.skip) { const q = Math.min(st.skip, dt * st.skipT / 2.4); st.skip -= q; st.clock += q; st.Tl = mix(st.Tl, 55, dt * .8); if (st.skip <= 0) { st.skip = 0; next(); } }
  if (pot) { const ml = LQ[0].ml, W1 = st.L > .03 ? 1150 * st.L : 0, loss = Math.max(0, st.Tl - 24) * 1.9; if (ml > 0) { st.Tl = Math.min(100, st.Tl + (W1 - loss) * s / ((ml + 60) * 4.186)); if (st.Tl >= 99.3) { st.boil += s; LQ[0].ml = Math.max(60, ml - s * Math.max(0, W1 - 145) / 2260); } if (LQ[0].w > 1.5 && st.Tl > 93) st.sim += s; } st.T = st.Tl; st.act = sm(90, 100, st.Tl) * clamp(.25 + st.L * 1.1) * (st.L > .03 ? 1 : .15); }
  else { let wet = st.egg == 1 && st.tw < 65 ? .08 : 0; const WT = { kimchi: .16, rice: .1, onion: .05 }; for (const k in st.inn) wet += (WT[k] || 0) * (k == 'rice' ? 1 : clamp(1 - st.ck[k])); if (st.soyLeft > .2) wet += .06; const tg = 24 + (st.L > .03 ? 86 + st.L * 37.5 + st.L * st.L * 112.5 : 0) * (1 - Math.min(.3, wet)); st.T += (tg - st.T) * (1 - Math.exp(-s / (tg > st.T ? 75 : 160))); }
  if (st.egg == 1 && !pot) { const l = st.lid; st.tw += Math.max(0, 20 + (st.T - 20) * (l ? .62 : .5) - st.tw) * (1 - Math.exp(-s / 55)); st.ty += Math.max(0, 20 + (st.T - 20) * (l ? .5 : .37) - st.ty) * (1 - Math.exp(-s / (l ? 70 : 150))); st.eb += s * Math.max(0, st.T - 150) / 4500; }
  for (const k in st.inn) if (st.inn[k] == 0 && K[k]) st.ck[k] += s * (pot ? clamp((st.Tl - 72) / 26) : clamp((st.T - 90) / 70)) / (K[k].sec || 200);
  if (st.soyLeft > 0 && !pot) { if (st.T > 110) st.soyChar += s * (st.T - 110) / 9000 * st.soyLeft; if (sp.on && Math.hypot(sp.vx, sp.vz) > .2) st.soyLeft = Math.max(0, st.soyLeft - dt * .55); }
  if (butter.visible) { st.melt = Math.min(1, st.melt + s * clamp((st.T - 40) / 90) / 45); }
  for (const b of SL) if (st.stage != 'toast') b.userData.b[b.userData.up] += b.userData.fl ? 0 : s * clamp((st.T - 92) / 46, 0, 2.6) / 90;
  if (SL.length && st.inn.bread == 0) { const u = SL.filter(b => step && step.v == 'flip' ? !b.userData.done : 1); st.brownNow = u.length ? Math.min(...u.map(b => b.userData.b[b.userData.up])) : 1; }
  const mvg = sp.on && Math.hypot(sp.vx, sp.vz) > .2; if (mvg) st.mixv = Math.min(1, st.mixv + dt * .32); LQ.forEach((L, w) => { const m = (mvg && sp.w == w ? 2 : 0) + (w == 0 && pot ? st.act * .8 : 0); L.k += (L.tk - L.k) * Math.min(1, dt * m); L.c.lerp(L.tc, Math.min(1, dt * m)); });
  food(dt, s); return s;
}
function doAdd() {
  const k = step.k, w = step.at ? 1 : 0, o = items[k]; full(k, false); snd.hit(240, .12, .2, 'triangle');
  if (k == 'butter') { butter.visible = true; butter.position.set(PAN.x - .1, PAN.y + .1, PAN.z); st.melt = 0; }
  else if (k == 'bread') { SL = [0, 1].map(i => { const b = bread(); S.add(b); b.userData.x = i ? .5 : -.5; b.userData.done = 0; b.position.set(PAN.x + b.userData.x, PAN.y + .9, PAN.z); return b; }); st.inn.bread = 0; st.ck.bread = 0; }
  else if (k == 'straw' && D.serve == 'toast') { spawn('straw', 1, .3); const [a] = RG.straw; for (let i = 0; i < 5; i++) { const g = i / 5 * 6.28; P.x[a + i] = -.02 + (i < 4 ? Math.cos(g * 1.25 + .78) * .27 : 0); P.z[a + i] = (i < 4 ? Math.sin(g * 1.25 + .78) * .27 : 0); } }
  else if (k == 'soup') tint(0, 'soup');
  else if (k == 'sauce') { tint(0, 'sauce'); LQ[0].ml += 30; }
  else { for (const q of [].concat(step.as || k)) if (K[q]) spawn(q, w); if (k == 'anchovy' || k == 'kimchi') tint(w, k); if (k == 'eggmix') { const [a, b] = RG.eggr; for (let i = a; i < b; i++) P.y[i] = 1 + (i - a) * .05; } }
  const m = MASS[k] || 0; if (VS[0].t == 'pot') st.Tl -= m * 3.5 * (st.Tl - 18) / ((LQ[0].ml + 60) * 4.186 + m * 3.5); else st.T -= Math.min(26, m * .16); next();
}
function useItem(k) {
  if (!step) return; if (k != step.k || !['add', 'pour', 'spoon', 'egg'].includes(step.v)) { if (step.v == 'fire' || step.v == 'stir' || step.v == 'cook') return warn(`${josa(NM[k], '은', '는')} 조금 뒤에 넣습니다`); if (items[step.k]) return warn(`지금은 ${NM[step.k]} 차례입니다`); return; }
  if (!readyS(step)) return warn(step.early);
  if (step.v == 'pour') { hold = k; holdT = 0; return; }
  if (step.v == 'egg') { if (step.T && st.T < step.T) return warn('팬이 아직 차갑습니다. 달걀이 눌어붙습니다'); if (!crack) crack = .001; return; }
  if (step.v == 'spoon') { st.cnt++; jq.push({ k, t: 0, w: step.at ? 1 : 0, q: step.q / (step.n || 1), as: step.as }); st.tS = 0; return; }
  doAdd();
}
function dose(e) { // 계량스푼 한 번
  st.am[e.k] = (st.am[e.k] || 0) + e.q; tint(e.w, e.k, e.q); if (e.as && !st.inn[e.as] && st.inn[e.as] !== 0) spawn(e.as, e.w, .4); if (e.k == 'jam') { jamAt(0, 0, .17); return; } const b = blots.reduce((a, c) => c.userData.o < a.userData.o ? c : a), p = VS[e.w].p, s = .1 + Math.min(.16, e.q * .012), y = VS[e.w].t == 'pan' ? .06 + (NN && st.inn.kimchi === 0 ? .09 : 0) : Math.max(level(e.w) + .006, FL(VS[e.w].t, .15) + .01); b.userData.o = 1; b.visible = true; b.material.color.set(SEAC[e.k]); b.position.set(p.x + (R() - .5) * .3, p.y + y + blots.indexOf(b) * .002, p.z + (R() - .5) * .3); b.scale.set(s, 1, s); b.rotation.y = R() * 7;
}
function jamAt(x, z, r) { // 빵 위에 잼을 바른다
  const b = SL[0]; if (!jam) { const c = document.createElement('canvas'); c.width = c.height = 256; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = add(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), phy('#fff', .12, { map: t, transparent: true, clearcoat: 1, normalMap: ripple }), b.position.x, b.position.y + .084, b.position.z); m.castShadow = false; jam = { c, t, m, g: new Set(), x: 0, z: 0 }; }
  const c = jam.c.getContext('2d'); for (let i = 0; i < 9; i++) { const a = R() * 7, q = R() * r * .45, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, ok = Math.abs(X) < .4 && Z > -.4 && Z < .41; if (!ok) continue; c.fillStyle = ['rgba(176,18,38,.8)', 'rgba(140,8,28,.8)', 'rgba(205,40,60,.7)'][i % 3]; c.beginPath(); c.arc((X + .5) * 256, (Z + .5) * 256, r * (.5 + R() * .4) * 200, 0, 7); c.fill(); }
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i * .09 - x, j * .09 - z) < r) jam.g.add(i * 20 + j); st.cover = jam.g.size / 81; jam.t.needsUpdate = true;
}

/* ---------- 담기와 평가 ---------- */
function verdict() {
  const ok = [], bad = [], a = (g, t) => (g ? ok : bad).push(t);
  for (const l of st.logs) { const c = l.c, m = c.reduce((x, y) => x + y, 0) / c.length, sd = Math.sqrt(c.reduce((x, y) => x + (y - m) ** 2, 0) / c.length), lim = Math.max(1.1, l.mm * .28); sd > lim ? a(0, `${josa(l.nm, '이', '가')} ${Math.min(...c).toFixed(0)}~${Math.max(...c).toFixed(0)}mm로 들쭉날쭉합니다. 얇은 것부터 익습니다.`) : a(1, `${josa(l.nm, '을', '를')} 평균 ${m.toFixed(m < 10 ? 1 : 0)}mm로 고르게 썰었습니다.`); }
  let amt = 1; for (const s of D.steps) if ((s.v == 'pour' || s.v == 'spoon') && s.k != 'salt') { const v = st.am[s.k] || 0, r = v / s.q, u = s.v == 'pour' ? 'ml' : 'g', tol = s.k == 'water' ? .12 : .34; if (r > 1 + tol) amt = 0, a(0, `${josa(NM[s.k], '을', '를')} ${Math.round(v)}${u} 넣어 많습니다. ${s.q}${u}가 맞습니다.`); else if (r < 1 - tol) amt = 0, a(0, `${josa(NM[s.k], '이', '가')} ${Math.round(v)}${u}뿐이라 적습니다. ${s.q}${u}가 맞습니다.`); }
  D.judge(st, a); if (amt) a(1, '분량이 조리법과 맞습니다.'); st.ok = !bad.length; const n = [...bad.slice(0, 3), ...ok.reverse().slice(0, Math.max(1, 3 - bad.length))]; n.push(`실제 부엌에서는 ${Math.max(1, Math.round(st.clock / 60))}분 걸립니다.`); return n;
}
function plateUp() {
  const s = D.serve; snd.hit(660, .5, .12); setTimeout(() => snd.hit(990, .7, .1), 140); notes = verdict(); st.notes = notes;
  if (s == 'pot') { VS[0].p.set(PX, .1, .3); setStn('trivet'); view = 'plate'; } else setStn('plate');
  const on = []; for (let i = 0; i < NN; i++) if (P.on[i] && P.v[i] == 0) on.push(i);
  if (s == 'dome') { let k = 0; for (const i of on) { const a = k * 2.39996, big = P.k[i] != 'rice', q = big ? Math.sqrt(.34 + .56 * R()) : Math.sqrt((k % 997) / 997), top = big || R() < .8; k++; P.v[i] = 1; P.x[i] = Math.cos(a) * q * .92; P.z[i] = Math.sin(a) * q * .92; P.y[i] = .12 + (.5 + .035 * Math.sin(a * 3 + 1) * q + .03 * Math.sin(a * 7) * q) * Math.sqrt(Math.max(0, 1 - q * q * .98)) * (top ? 1 : R()) + (big ? .015 : (R() - .5) * .03); P.t[i] = (R() - .5) * 1.1; } core.visible = true; core.material.color.copy(C.set('#f2e2c4').lerp(LQ[0].c, LQ[0].k * .8)); }
  if (s == 'pile') { cb[1].fill(0); const key = {}; for (const i of on) key[i] = K[P.k[i]].b > .06 ? 1 + R() : K[P.k[i]].b; for (const i of on.sort((a, b) => key[b] - key[a])) { const k = K[P.k[i]], a = R() * 7, q = Math.pow(R(), .7) * .74; P.v[i] = 1; P.x[i] = Math.cos(a) * q; P.z[i] = Math.sin(a) * q; const c = cel(P.x[i], P.z[i], G2), n = cb[1][c]; cb[1][c] += k.b / .1; P.y[i] = .12 + k.b * .5 + n * .085 + (k.b < .06 ? .05 : 0); } pool.visible = true; pool.material.color.copy(LQ[0].c); }
  if (EG.G.visible && st.egg) { EG.G.position.set(PX, s == 'dome' ? .605 : .1, .3); EG.G.scale.setScalar(1.05); EG.G.rotation.set(0, 1, 0); }
  if (s == 'dome') { for (let i = 0; i < 60; i++) { const a = R() * 7, q = Math.sqrt(R()) * .85; O.position.set(PX + Math.cos(a) * q, .13 + .5 * Math.sqrt(Math.max(0, 1 - q * q)), .3 + Math.sin(a) * q); O.rotation.set(R(), R() * 7, R()); O.scale.setScalar(1); O.updateMatrix(); seeds.setMatrixAt(i, O.matrix); } seeds.instanceMatrix.needsUpdate = true; seeds.visible = true; }
  if (s == 'toast') SL[1].userData.cover = 1;
  st.s = 'done'; st.v = ''; st.done = last; step = null; document.body.className = 'done'; drawFood(); const r = rec[D.id] || { n: 0, ok: 0 }; rec[D.id] = { n: r.n + 1, ok: r.ok || (st.ok ? 1 : 0) }; try { localStorage.setItem('yoriwang', JSON.stringify(rec)); } catch { }
}

/* ---------- 손가락 ---------- */
const ray = new T.Raycaster(), pt = new T.Vector2(), plane = new T.Plane(V(0, 1, 0), 0);
const at = e => { pt.set(e.clientX / W * 2 - 1 + 7e-4, 1 - e.clientY / H * 2 + 5e-4); ray.setFromCamera(pt, cam); }; // 정중앙은 삼각형 경계라 살짝 비켜 잰다
const onVe = w => { plane.constant = -(VS[w].p.y + (VS[w].t == 'pot' ? .3 : .1)); const v = ray.ray.intersectPlane(plane, V()); return v && { x: v.x - VS[w].p.x, z: v.z - VS[w].p.z }; };
function cut() {
  const mm = step.mm, w = st.xr - kx, t = w * 100; if (cutP > .02 || t < Math.max(.8, mm * .22)) return; cutP = 1; const g = loafGeo(LF.p, kx, st.xr, LF.prof, 2); g.translate(-(kx + w / 2), -LF.h / 2, 0); const m = add(g, [LF.side, LF.cap], kx + w / 2, BY + LF.h / 2, BZ), lie = w < LF.h; slices.push({ m, w, h: LF.h, lie, t: 0, x0: kx + w / 2, tx: kx + .22 + w + R() * .7, tz: BZ + (R() - .5) * .75, ry: R() * 7, lay: Math.floor(slices.length / 9) }); st.cuts.push(t); st.xr = kx; reloaf(); snd.hit(190, .07, .5, 'triangle'); snd.hit(1500, .025, .1, 'square');
  const v = V(kx, BY + .85, BZ).project(cam), e = $('mm'); e.textContent = t.toFixed(t < 10 ? 1 : 0) + 'mm'; e.style.color = Math.abs(t - mm) < Math.max(1.2, mm * .3) ? '#fff' : '#ffc9a8'; e.style.left = (v.x + 1) / 2 * W + 'px'; e.style.top = (1 - v.y) / 2 * H + 'px'; e.style.transition = 'none'; e.style.opacity = 1; requestAnimationFrame(() => { e.style.transition = 'opacity .7s .25s'; e.style.opacity = 0; });
  const end = st.cuts.length >= step.n * st.pass || st.xr - LF.x0 < mm / 100 * .7; if (end && !step.end) { const i = st.i; st.wait = 1; setTimeout(() => { st.wait = 0; if (st.i != i || st.s != 'cook') return; if ((step.pass || 1) > st.pass) { st.pass++; st.xr = XE; kx = XE - .02; chopOn = false; for (const s of slices) { S.remove(s.m); s.m.geometry.dispose(); } slices = []; reloaf(); return; } full(step.out || step.k, true); next(); }, 1000); }
}
addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.target.closest('#tab,#sheet')) return; snd.on(); at(e); press = { x: e.clientX, y: e.clientY, c: ct, mv: 0 };
  if (st.s == 'home') return; if (st.s == 'done') { if (last - st.done > 2.2) home(); return; } if (!step) return;
  if (step.v == 'cut') { if (st.wait) return; if (!chopOn) { chopOn = true; kx = st.xr - step.mm / 100; } cut(); return; }
  const h = ray.intersectObjects(hits, false)[0], k = h && h.object.userData.k; st.hit = k || '-';
  if (k == 'knob' && view == 'stove') { const v = V(0, .24, 0).applyMatrix4(knob.matrixWorld).project(cam); kn = { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; kn.a = Math.atan2(e.clientY - kn.y, e.clientX - kn.x); return; }
  if (k == 'plate' && (step.v == 'plate' && D.serve != 'pot' || step.k == 'plate') && view == 'plate') { if (step.v == 'plate') return plateUp(); st.stage = step.stage; SL.forEach((b, i) => { b.userData.to = i ? V(PX + .92, .52, .05) : V(PX - .05, .16, .32); }); return next(); }
  if (k && items[k]) return useItem(k);
  const w = view == 'stn' ? 1 : 0, p = onVe(w); if (!p || Math.hypot(p.x, p.z) > 1.55) return; press.p = p;
  if (step.v == 'take') { if (!readyS(step)) return warn(step.early); if (step.k == 'eggpan') { st.lid = 0; if (!step.keep) { st.egg = 2; EG.G.position.set(PX, .13, .3); } } if (step.out && RG[step.out]) { const [a, b] = RG[step.out]; for (let i = a; i < b; i++) P.on[i] = 0; delete st.inn[step.out]; } return next(); }
  if (step.v == 'lid') { st.lid = 1; lidG.visible = true; lidG.position.set(PAN.x, PAN.y + 2.6, PAN.z); return next(); }
  if (step.v == 'skip') { if (!st.skip) st.skip = st.skipT = step.min * 60; return; }
  if (step.v == 'plate' && D.serve == 'pot') return plateUp(); if (step.v == 'flip') { press.flip = SL.filter(b => !b.userData.done).sort((a, b) => Math.abs(a.userData.x - p.x) - Math.abs(b.userData.x - p.x))[0]; return; }
  if (D.tool != 'none' || step.v == 'spread') { sp.on = true; sp.w = w; sp.tx = p.x; sp.tz = p.z; if (step.v == 'spread' && jam) { jam.x = p.x; jam.z = p.z; } }
});
addEventListener('pointermove', e => {
  if (!e.isPrimary) return; if (press) press.mv = Math.max(press.mv, Math.hypot(e.clientX - press.x, e.clientY - press.y)); if (st.s == 'home' && press) { const u = V(2.32, 1.5, 2.05).project(cam).x - V(0, 1.5, 2.05).project(cam).x; ct = clamp(press.c - (e.clientX - press.x) / W * 2 / u, -.3, DISHES.length - .7); return; }
  if (kn) { const a = Math.atan2(e.clientY - kn.y, e.clientX - kn.x); let d = a - kn.a; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; kn.a = a; const o = st.L; st.L = clamp(st.L + d / 4.712); if (st.L < .03 && d < 0) st.L = 0; if (o < .04 && st.L >= .04) { snd.hit(2400, .03, .25, 'square'); setTimeout(() => snd.hit(90, .3, .3), 60); } return; }
  if (press && press.flip && press.y - e.clientY > 34) { const b = press.flip; press.flip = null; if (b.userData.b[b.userData.up] < step.ready * .8) return warn('아직 하얗습니다. 조금 더 구우세요'); b.userData.fl = .001; b.userData.done = 1; snd.hit(320, .2, .2, 'triangle'); return; }
  if (sp.on) { at(e); const p = onVe(sp.w); if (p) { const q = Math.hypot(p.x, p.z), mx = RAD[VS[sp.w].t][1], m = q > mx ? mx / q : 1; sp.tx = p.x * m; sp.tz = p.z * m; if (step && step.v == 'spread') { const b = SL[0].position; jamAt(p.x + PX - b.x, p.z + .3 - b.z, .17); } } }
});
const up = () => { kn = null; sp.on = false; const pr = press; press = null; if (st.s == 'home' && pr) { if (pr.mv > 9) { ct = clamp(Math.round(ct + Math.sign(ct - pr.c) * .28), 0, DISHES.length - 1); return; } const h = ray.intersectObjects(cards.filter(c => c.visible), false)[0]; ct = clamp(Math.round(ct), 0, DISHES.length - 1); if (h) { const i = h.object.userData.i; st.hit = 'card' + i; if (i == ct) start(DISHES[i]); else ct = i; } return; }
  if (hold) { const k = hold; hold = null; if ((st.am[k] || 0) >= step.q * .4) next(); else warn('조금 더 부으세요'); } };
addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); up(); }); addEventListener('pointerup', up); addEventListener('pointercancel', () => { if (st.s == 'home') press = null; up(); }); addEventListener('contextmenu', e => e.preventDefault());

/* ---------- 조리법 종이 ---------- */
function sheet() { if (!D) return; const e = $('sheet'), n = D.steps.map((s, i) => [s.t, i]).filter(x => x[0]), c = n.filter(x => x[1] <= st.i).length - 1; e.innerHTML = `<div class="p"><h1>${D.nm}</h1><p class="m">실제 ${D.min}분 · 1인분 약 ${D.kcal}kcal</p><ul>${D.ing.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><ol>${n.map(([t], i) => `<li class="${st.s == 'done' || i < c ? 'd' : i == c ? 'n' : ''}">${t}</li>`).join('')}</ol><p class="w">${D.why}</p><div class="b"><button id="bk">계속 요리하기</button><button id="qt">다른 요리 고르기</button></div></div>`; e.hidden = false; $('bk').onclick = () => { e.hidden = true; }; $('qt').onclick = () => { e.hidden = true; home(); }; e.onclick = v => { if (v.target == e) e.hidden = true; }; }
$('tab').onclick = sheet;

/* ---------- 매 순간 ---------- */
const half = [0, 1].map(() => { const m = add(new T.SphereGeometry(.2, 28, 12, 0, 7, 0, PI / 2).scale(1, 1.25, 1), std('#d9a279', .62, 0, { side: 2 }), 0, 0, 0); m.visible = false; return m; }), blob = add(new T.SphereGeometry(.14, 20, 14), phy('#ffb52e', .1, { clearcoat: 1 })); blob.visible = false;
const DEF = s => s.v == 'add' ? `${josa(NM[s.k], '을', '를')} 넣으세요` : s.v == 'spoon' ? `${NM[s.k]} ${s.u}${s.n > 1 ? `씩 ${['', '', '두', '세', '네'][s.n]} 번` : ''} 넣습니다\n${NM[s.k]} 통을 누르세요` : s.v == 'plate' ? (D.serve == 'pot' ? (D.pot == 'ttuk' ? '뚝배기를' : '냄비를') + ' 눌러 상에 올리세요' : '접시를 누르세요') : s.v == 'cut' ? (st.wait ? '' : st.pass > 1 && st.cuts.length < step.n + 2 ? '방향을 돌려 한 번 더 썹니다' : st.cuts.length < 2 ? `박자에 맞춰 톡톡 누르세요\n${josa(NM[s.k], '을', '를')} ${s.mm < 10 ? s.mm + 'mm' : s.mm / 10 + 'cm'} 두께로 썹니다` : st.cuts.length < 6 ? '손끝은 안으로 말고, 손마디로 칼면을 받칩니다' : '같은 박자로 누르면 두께가 고르게 나옵니다') : '';
const FLOW = { water: 170, oil: 9, soy: 10, sesame: 6 }, SC = { water: '#bfe0ee', oil: '#f0c445', soy: '#2a0d05', sesame: '#a35a18' };
function frame(dt, now) {
  const open = !$('sheet').hidden; if (open) dt = 0; const [gp, gl] = goal(view), k = 1 - Math.exp(-dt * 3.2), cook = st.s == 'cook'; cp.lerp(gp, k); cl.lerp(gl, k); cam.position.copy(cp); if (view == 'plate') cam.position.x += Math.sin(now * .35) * .5; if (view == 'home') cam.position.x += Math.sin(now * .25) * .18; cam.lookAt(cl); drawCards(dt); st.tS += dt; SH.position.x = mix(SH.position.x, shx, 1 - Math.exp(-dt * 5));
  // 칼질
  const chop = cook && step && step.v == 'cut'; if (chop) { const mm = step.mm; if (chopOn && !st.wait && st.xr - kx < mm / 100 * (mm < 9 ? 3 : 1.6)) kx -= dt * mm * .022; if (!chopOn) kx = Math.min(kx, st.xr - .02); } cutP = Math.max(0, cutP - dt * 7.5); const dn = Math.sin(clamp(cutP) * PI), lift = Math.max(.3, LF.h + .06); knife.position.set(kx, BY + lift - dn * lift, BZ + .85 + dn * .1); knife.rotation.x = -.13 + dn * .13; lh.position.set(kx - .02, BY + Math.max(.2, LF.h), BZ); lh.visible = rh.visible = view == 'chop'; loaf.visible = leaves.visible = false; if (view == 'chop' && st.xr > LF.x0 + .02) { loaf.visible = true; leaves.visible = !!LF.leaf; }
  for (const s of slices) if (s.t < 1) { s.t = Math.min(1, s.t + dt * 3.4); const t = s.t; s.m.position.set(mix(s.x0, s.tx, t), mix(BY + s.h / 2, BY + (s.lie ? s.w : s.h) / 2 + .004 + s.lay * .05, t * t) + Math.sin(t * PI) * .1, mix(BZ, s.tz, t)); s.m.rotation.set(0, s.ry * t * (s.lie ? 1 : .12), s.lie ? PI / 2 * t : 0); }
  // 불과 익음
  for (const k in POT) if (POT[k].visible) POT[k].position.copy(VS[0].p);
  if (cook && dt) heat(dt); knob.rotation.y = -st.L * 4.712; fire.u.t.value = now; fire.u.L.value = st.L; fire.l.intensity = st.L * 5 * (.92 + .08 * Math.sin(now * 40)); fire.gl.material.opacity = (st.L > .02 ? .22 + st.L * .5 : 0) * (.95 + .05 * Math.sin(now * 37));
  if (cook && step) { const s = step; if (s.v == 'fire' && !kn && st.L >= s.lo && st.L <= s.hi) next(); else if (s.v == 'cook' && s.until(st)) next(); else if (s.v == 'stir' && (s.until ? s.until(st) : st.mixv >= s.q)) { if (s.out == 'sauce') { full('sauce', true); items.sauce.full[0].material.color.copy(LQ[1].c); LQ[1].ml = 0; blots.forEach(b => b.userData.o = 0); } next(); } else if (s.v == 'beat' && st.bt >= 1) { full(s.out, true); EG.G.visible = false; st.egg = 0; LQ[1].ml = 0; next(); } else if (s.v == 'spoon' && st.cnt >= (s.n || 1) && !jq.length && st.tS > .55) next(); else if (s.v == 'spread' && st.cover > .72) next(); else if (s.v == 'flip' && SL.every(b => b.userData.done && !b.userData.fl)) next(); }
  // 붓기
  const w1 = step && step.at ? 1 : 0; stream.visible = false; for (const n of ['oil', 'soy', 'sesame', 'water']) { const o = items[n]; if (!o) continue; const a = hold == n, vp = VS[w1].p, r = n == 'oil' ? -1 : 1, tx = n == 'soy' && !w1 && VS[0].t == 'pan' ? .72 : n == 'oil' ? 0 : .12; o.p = mix(o.p || 0, a ? 1 : 0, 1 - Math.exp(-dt * 9)); o.b.position.set(mix(0, vp.x - shx + tx - o.x + r * .5, o.p), mix(0, vp.y + (VS[w1].t == 'pot' ? 1.35 : 1.2) - o.y, o.p), mix(0, vp.z - o.z + .1, o.p)); o.b.rotation.z = r * (n == 'water' ? 1.35 : 2) * o.p; if (a) { holdT += dt; if (holdT > .42) { const f = dt * FLOW[n]; st.am[n] = (st.am[n] || 0) + f; if (n == 'water') LQ[0].ml += f; else if (w1) { LQ[1].ml += f; tint(1, n, f); } else if (n == 'soy') { st.soyLeft = 1; tint(0, 'soy', f); } stream.visible = true; stream.material.color.set(SC[n]); const y0 = vp.y + (VS[w1].t == 'pot' ? 1.2 : 1.0); stream.position.set(vp.x + tx + (n == 'water' ? .22 : 0), y0, vp.z + .1); stream.scale.set(n == 'water' ? 4 : 1, y0 - vp.y - .08, n == 'water' ? 4 : 1); if (tick % 7 == 0 && n == 'water') snd.hit(500 + R() * 500, .08, .05); } } }
  const oa = st.am.oil || 0; oil.visible = !D || VS[0].t == 'pan'; oil.scale.setScalar(Math.max(.01, Math.min(1.06, Math.sqrt(oa / 15 + st.melt * .5) * .8 * (1 + (st.T - 24) / 700)))); ripple.offset.set(Math.sin(now * .3) * .1, now * (.02 + st.act * .5)); oilM.opacity = oa || st.melt ? mix(.55, .2, clamp(st.coat * 3)) : 0; const sa = step && VS[0].t == 'pan' && st.am.soy || 0; soy.scale.setScalar(Math.max(.01, Math.sqrt(sa / 15) * .33)); soyM.opacity = sa ? st.soyLeft * .92 : 0; soyM.color.set(st.soyChar > .5 ? '#0d0402' : '#2a0d05');
  LQ.forEach((L, w) => { const p = VS[w].p, y = level(w); L.o.visible = L.ml > .5; if (!L.o.visible) return; const r = lrad(w, y); L.y = L.y ? mix(L.y, y, .15) : y; L.o.position.set(p.x, p.y + L.y + Math.sin(now * 9) * .004 * st.act * (1 - w), p.z); L.o.scale.set(r, 1, r); L.m.color.copy(WATER).lerp(L.c, clamp(L.k * 1.3)); L.m.opacity = mix(.4, .97, clamp(L.k * 1.25)); });
  // 계량스푼
  if (jq.length) { const e = jq[0], o = items[e.k], p = VS[e.w].p; e.t += dt * (jq.length > 1 ? 2.6 : 1.5); const a = V(shx + o.x, o.y + .5, o.z), b = V(p.x + .1, p.y + (VS[e.w].t == 'pot' ? 1.05 : .75), p.z + .05), t = e.t; msp.visible = true; const q = sm(.3, .72, t); msp.position.lerpVectors(a, b, q); msp.position.y += Math.sin(q * PI) * .5 - (t < .3 ? Math.sin(t / .3 * PI) * .22 : 0); msp.rotation.set(0, 0, sm(.74, .9, t) * 2.2); load.visible = t > .15 && !e.d; load.material.color.set(SEAC[e.k]); if (o.jar) o.jar.children.forEach(c => c.userData.lid && (c.visible = false)); if (t > .84 && !e.d) { e.d = 1; dose(e); snd.hit(900, .05, .08); } if (t > 1.05) { jq.shift(); msp.visible = false; if (!jq.length && o.jar) o.jar.children.forEach(c => c.visible = true); } }
  for (const b of blots) if (b.userData.o > 0) { b.userData.o = Math.max(0, b.userData.o - dt * (sp.on && Math.hypot(sp.vx, sp.vz) > .2 ? .8 : VS[0].t == 'pot' && st.act > .1 ? .4 : 0)); b.material.opacity = b.userData.o; b.visible = b.userData.o > 0; }
  if (hold) say(`${NM[hold]} ${(st.am[hold] || 0).toFixed(0)}ml`);
  // 달걀 깨기
  if (crack && items.egg) { crack += dt * 1.5; const t = crack, o = items.egg, w = w1, vp = VS[w].p, h = V(vp.x, vp.y + .95, vp.z); o.egg.visible = t < .45; if (t < .45) o.egg.position.lerpVectors(V(0, .26, 0), h.clone().sub(V(shx + o.x, o.y, o.z)), sm(0, .4, t)); half.forEach((m, i) => { m.visible = t >= .45 && t < 1.35; const u = sm(.45, .8, t), s = i ? 1 : -1; m.position.set(h.x + s * (.05 + u * .3), h.y + .05 * u + sm(1, 1.35, t) * 2, h.z); m.rotation.z = -s * (PI / 2 - .9 * u); }); blob.visible = t > .5 && t < .9; blob.position.set(h.x, h.y - sm(.5, .9, t) * .85, h.z);
    if (t > .45 && !st.crk) { st.crk = 1; snd.hit(1900, .04, .3, 'square'); } if (t > .88 && st.egg == 0) { st.egg = 1; EG.G.visible = true; EG.G.rotation.set(0, 0, 0); EG.G.position.set(vp.x, vp.y + (w ? .17 : .05), vp.z); EG.G.scale.setScalar(.3); st.tw = st.ty = 20; st.ew = w; next(); } if (t > 1.4) { crack = 0; st.crk = 0; o.egg.position.set(0, .26, 0); o.egg.visible = false; } }
  if (st.egg == 1 && cook) EG.G.scale.setScalar(Math.min(st.ew ? .92 : 1, EG.G.scale.x + dt * 2.2)); if (EG.G.visible && tick % 5 == 0 && cook) { EG.draw(st.ew ? 0 : sm(50, 68, st.tw), st.eb); EG.y.material.color.set('#ff9d12').lerp(C.set('#ffd27a'), sm(62, 74, st.ty)); EG.y.material.roughness = mix(.1, .5, sm(60, 74, st.ty)); }
  if (step && step.v == 'beat') { if (sp.on) st.bt = Math.min(1, st.bt + dt * Math.min(2, Math.hypot(sp.vx, sp.vz)) * .16); LQ[1].ml = 55 * clamp(st.bt * 3); LQ[1].c.set('#f5b834'); LQ[1].tc.set('#f5b834'); LQ[1].k = LQ[1].tk = st.bt * .8; EG.y.visible = st.bt < .3; EG.y.scale.setScalar(1 - st.bt * 1.5 > 0 ? 1 - st.bt * 1.5 : .01); EG.w.visible = st.bt < .75; } else { EG.y.visible = EG.w.visible = true; EG.y.scale.setScalar(1); }
  // 뚜껑·버터·빵
  if (lidG.visible) { lidG.position.y = mix(lidG.position.y, st.lid ? PAN.y + .42 : PAN.y + 3.4, 1 - Math.exp(-dt * 6)); if (!st.lid && lidG.position.y > PAN.y + 3) lidG.visible = false; } if (butter.visible) { butter.position.y = mix(butter.position.y, PAN.y + .1, 1 - Math.exp(-dt * 8)); const m = 1 - st.melt; butter.scale.set(1 + st.melt * .5, Math.max(.02, m), 1 + st.melt * .5); if (st.melt >= 1) butter.visible = false; }
  SL.forEach((b, i) => { const u = b.userData, e = 1 - Math.exp(-dt * 7); if (u.fl) { u.fl = Math.min(1, u.fl + dt * 1.9); const t = u.fl; b.position.y = PAN.y + .13 + Math.sin(t * PI) * 1.1; b.rotation.x = (u.r0 || 0) + PI * t; if (t >= 1) { u.fl = 0; u.up ^= 1; u.r0 = (u.r0 || 0) + PI; snd.hit(160, .1, .3, 'triangle'); } } else if (u.cover) { b.position.lerp(V(PX + .36, .37, .16), e); b.rotation.set(u.r0 || 0, mix(b.rotation.y, .35, e), mix(b.rotation.z, .1, e)); } else if (u.to) { b.position.lerp(u.to, e); if (i) b.rotation.z = mix(b.rotation.z, .5, e); } else b.position.lerp(V(PAN.x + u.x, PAN.y + .13, PAN.z), e); u.f.forEach((f, j) => brownFace(f, u.b[j ^ 1])); }); if (SL.length) st.toast = SL.map(b => b.userData.b);
  // 젓는 도구
  const wd = sp.w, tool = cook && D.tool != 'none' && view != 'chop' && step && step.v != 'plate' && (st.egg != 1 || st.ew || st.inn.scal === 0) && (step.v == 'beat' ? 1 : view == 'stn' ? step.v == 'stir' : Object.keys(st.inn).some(k => st.inn[k] == 0)), cp1 = tool && (step.v == 'beat' || (D.tool == 'chop' && view == 'stove')); spoon.visible = tool && !cp1; chops.visible = !!cp1;
  if (tool || step && step.v == 'spread') { const w = view == 'stn' ? 1 : 0, q = 1 - Math.exp(-dt * 16), ox = sp.x, oz = sp.z, rm = RAD[VS[w].t][1]; if (!sp.on) { sp.tx = mix(sp.tx, rm * .62, dt * 2); sp.tz = mix(sp.tz, rm * .45, dt * 2); } sp.x = mix(sp.x, sp.tx, q); sp.z = mix(sp.z, sp.tz, q); if (dt) { sp.vx = (sp.x - ox) / dt; sp.vz = (sp.z - oz) / dt; } const p = VS[w].p, y = VS[w].t == 'pan' ? .2 : FL(VS[w].t, Math.hypot(sp.x, sp.z)) + .12; spoon.position.set(p.x + sp.x, p.y + y, p.z + sp.z); spoon.rotation.set(0, PI + .42, 0); spoon.rotateX(VS[w].t == 'pan' ? .6 : 1.0); chops.position.set(p.x + sp.x, p.y + y - .06, p.z + sp.z); chops.rotation.set(.55, 0, -.5); } if (!sp.on) sp.vx = sp.vz = 0;
  if (cook && NN) drawFood();
  // 거품·김
  const pot = VS[0].t == 'pot', wet = st.egg == 1 && !st.ew ? 1 - sm(60, 85, st.tw) * .6 : st.inn.kimchi === 0 ? .9 - .4 * clamp(st.ck.kimchi) + st.soyLeft * .6 : st.inn.scal === 0 ? .8 : SL.length && st.stage != 'toast' ? .3 : butter.visible ? .6 : oa && st.T > 150 ? .15 : 0, act = !cook && !(st.s == 'done' && pot) ? 0 : pot ? st.act : clamp((st.T - 95) / 90) * wet, by = pot ? level(0) : .055, br = pot ? .86 : Math.min(.95, oil.scale.x), v0 = VS[0].p;
  bb.forEach((b, i) => { b.l += dt * (2 + (i % 5)); if (b.l > 1) { b.l = 0; const a = R() * 7, q = st.egg == 1 && !pot ? .5 + R() * .14 : Math.sqrt(R()) * br; if (st.soyLeft > .2 && i % 2 && !pot) { b.x = soy.position.x + Math.cos(a) * R() * .3; b.z = soy.position.z + Math.sin(a) * R() * .3; } else { b.x = v0.x + Math.cos(a) * q; b.z = v0.z + Math.sin(a) * q; } b.s = R() < act ? (.5 + R()) * (pot ? 2.3 : 1) : 0; } O.position.set(b.x, v0.y + by, b.z); O.rotation.set(0, 0, 0); O.scale.setScalar(Math.max(.0001, b.s * Math.sin(b.l * PI))); O.updateMatrix(); bub.setMatrixAt(i, O.matrix); }); bub.instanceMatrix.needsUpdate = true; if (pot) bubM.color.copy(WATER).lerp(LQ[0].c, LQ[0].k * .6).lerp(C.set('#fff'), .35); else bubM.color.set('#fff6dc');
  st.smoke = mix(st.smoke, pot ? 0 : clamp((st.T - 225) / 40), dt); const pl = st.s == 'done', sx = pl ? PX : v0.x, hot = pot ? sm(60, 100, st.Tl) * .8 : act * .42; steam.forEach((s, i) => { const u = s.userData; u.l += dt * u.v * .55; if (u.l > 1) { u.l = 0; u.a = R() * 7; u.r = Math.sqrt(R()) * .8; } const l = u.l; s.position.set(sx + Math.cos(u.a) * (u.r || .4) * (pl ? .6 : 1) + Math.sin(now + i) * .12 * l, (pl && !pot ? .5 : v0.y + (pot ? .45 : .15)) + l * 2.1, (pl ? .3 : v0.z) + Math.sin(u.a) * (u.r || .4) * .7); s.scale.setScalar(.5 + l * 1.5); s.material.opacity = Math.sin(l * PI) * clamp((pl ? .35 : hot) + st.smoke * .8) * .42 * (st.s == 'home' ? 0 : 1); s.material.color.setScalar(st.smoke > .3 ? .72 : 1); });
  if (siz) { siz.gain.setTargetAtTime(open ? 0 : act * (pot ? .1 : .16) + (sp.on && NN ? .02 : 0), AC.currentTime, .08); sizF.frequency.setTargetAtTime(pot ? 700 : 3000 + st.T * 9, AC.currentTime, .2); }
  // 다음에 만질 물건은 살짝 들썩인다
  for (const n in items) { const o = items[n], w = step && step.k == n && ['add', 'pour', 'spoon', 'egg'].includes(step.v) && !hold && !crack && !jq.length && readyS(step) && !(step.T && st.T < step.T); o.g.position.y = o.y + (w ? Math.abs(Math.sin(now * 3.4)) * .1 : 0); }
  if (tick++ % 6 == 0) lcd(VS[0].t == 'pot' ? st.Tl : st.T, st.clock, VS[0].t == 'pan' && st.T > 225); warnT -= dt; if (st.T > 232 && VS[0].t == 'pan' && warnT < 0 && view == 'stove' && cook) warn('팬이 너무 뜨겁습니다. 불을 줄이세요');
  if (!hold) say(st.s == 'home' ? '옆으로 밀어 요리를 고르세요\n카드를 누르면 시작합니다' : st.s == 'done' ? notes.join('\n') + (last - st.done > 2.2 ? '\n\n화면을 누르면 요리 카드로 돌아갑니다' : '') : warnT > 0 ? warnS : !step ? '' : step.T && st.T < step.T ? '팬이 달궈지길 기다립니다' : typeof step.s == 'function' ? step.s(st) : step.s || DEF(step));
}
st.step = (dt, n = 1) => { for (let i = 0; i < n; i++) frame(dt, last += dt); ren.render(S, cam); }; Object.defineProperties(st, Object.getOwnPropertyDescriptors({ sp, cam, knob, EG, info: ren.info, DISHES, VS, start: i => start(DISHES[i]), goHome: home, get items() { return items; }, get stp() { return step; }, get view() { return view; }, set view(v) { view = v; }, get shx() { return SH.position.x; }, get ct() { return ct; }, P, LQ, get SL() { return SL; }, hands: { T, S, ren } }));
// 느린 기기에서는 화질을 한 단계씩 낮춰 움직임을 지킨다
let t0 = 0, fa = 16, fn = 0, pr = ren.getPixelRatio(); const loop = t => { const ms = t - t0, dt = Math.min(.05, ms / 1000 || .016); t0 = t; if (ms < 200) fa += (ms - fa) * .06; if (++fn > 60 && fa > 25 && pr > .8) { pr = Math.max(.8, pr * .78); ren.setPixelRatio(pr); if (pr < 1.1) sun.shadow.radius = 2; fn = 0; fa = 16; } st.pr = pr; st.fa = fa; if (!st.hand) { last += dt; frame(dt, last); ren.render(S, cam); } requestAnimationFrame(loop); };
DISHES.slice(0, 3).forEach(pic); shelf(DISHES[0]); setStn('plate');
Promise.race([Promise.all([...wait, document.fonts ? document.fonts.load('700 40px "Gowun Batang"').catch(() => 0) : 0]), new Promise(r => setTimeout(r, 9000))]).then(() => { document.body.className = 'home'; { const [a, b] = goal('home'); cp.copy(a); cl.copy(b); } $('load').style.opacity = 0; st.ready = 1; requestAnimationFrame(loop); });
