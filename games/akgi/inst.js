// 악기 손: 바이올린(왼손 손가락 자리 + 오른손 활)과 색소폰(키 + 불기). 소리를 내고 3D 를 움직이며, 지금 나는 음을 P 에 적는다
// 연주 자리는 손가락 굵기에 맞춘다: 폰(가로 390)에서도 누르거나 긋는 자리 한 칸이 64px 넘게, 빗나가도 가장 가까운 자리가 눌린다
// 바이올린 연주 화면은 둘: 왼손 창(지판을 '반음 한 칸·줄 한 칸 = 손가락보다 넓게' 펴서 본 모습)과 오른손 창(연주자 눈으로 본 브리지와 활)
// P.m 은 '악기 기준 음' — 바이올린은 바이올린 줄로 낸 음, 색소폰은 적힌 음. 실제 소리(P.snd)는 비올라·테너·알토 이조를 거친 값
import { T, S, cam, ren, V, PI, W, H, $, clamp, mix, damp, fit, toScreen } from './base.js';
import * as VN from './violin.js'; import * as SX from './sax.js'; import * as A from './snd.js'; import * as TU from './tunes.js'; import * as BD from './board.js'; import * as SXB from './sxbd.js';
export const VB = VN.build(); S.add(VB.g); for (let s = 0; s < 4; s++) VN.lay(VB, s, 0);
export const XB = SX.build(); S.add(XB.g);
export const P = { inst: 'violin', view: 'menu', lv: 1, alt: 0, input: 0, on: 0, m: 0, snd: 0, q: 0, held: 0, onset: 0, gh: 0, s: 2, bs: 2, ba: 0, k: 0, v: 0, p: .45, dir: 1, c: 20, b: 0, keys: {}, blowing: 0, want: null, wantK: null, tapDur: .6, warn: '', cents: 0, vib: 1, split: 0 };
const now = () => performance.now() / 1000;
/* ---------- 자세와 카메라(첫 화면·귀 놀이·악기 속·색소폰 연주) ---------- */
const Qe = (x, y, z, o = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, o));
const POSE = { violin: { st: { p: V(-250, 46, -200), q: Qe(PI / 2, .5, 0, 'YXZ') }, pl: { p: V(-310, 110, -160), q: Qe(0, 0, -.22) } }, sax: { st: { p: V(-156, 15, -280), q: Qe(0, .35, 0) }, pl: { p: V(-300, 64, -170), q: Qe(0, .75, 0) } } };
const OBJ = { violin: VB.g, sax: XB.g }, blend = { violin: 0, sax: 0 }, goal = { violin: 0, sax: 0 };
for (const k in OBJ) { OBJ[k].position.copy(POSE[k].st.p); OBJ[k].quaternion.copy(POSE[k].st.q); }
const C2 = cam.clone(); export const CV = { pos: V(), q: new T.Quaternion(), fov: 30, snap: 1 };
const setPose = (k, t) => { const g = OBJ[k], a = POSE[k].st, b = POSE[k].pl, e = t * t * (3 - 2 * t); g.position.lerpVectors(a.p, b.p, e); g.quaternion.slerpQuaternions(a.q, b.q, e); g.scale.setScalar(P.alt ? (k == 'violin' ? 1.12 : 1.22) : 1); g.updateMatrixWorld(true); };
/* 첫 화면(세로): 악기를 크게 — 아래 끝은 글 바로 위(글 자리만 안개). 화면이 낮으면 글 위 빈 곳에 맞춘다 */
const menuBot = f => { const e = document.querySelector('#menu .ov'), r = e && e.getBoundingClientRect(); return r && r.height ? Math.min(H * f, r.top + H * .055) : H * .5; };
export function camFor() {
  const port = H > W * 1.05, inst = P.inst, v = P.view, play = v != 'menu', keep = blend[inst]; setPose(inst, play ? 1 : 0); let A0, B0, sa, sb, pitch, yaw, fov;
  if (inst == 'violin') {
    if (play) { A0 = VB.vg.localToWorld(VN.nutP(1).lerp(VN.nutP(2), .5)); B0 = VB.vg.localToWorld(VN.brP(1).lerp(VN.brP(2), .5)); pitch = -1.15; yaw = 0; fov = 20;
      if (port) { sa = { x: W * .3, y: H * .27 }; sb = { x: W * .7, y: H * .9 }; } else { sa = { x: W * .07, y: H * .46 }; sb = { x: W * .84, y: H * .82 }; } }
    else { A0 = VB.vg.localToWorld(V(0, 0, -43)); B0 = VB.vg.localToWorld(V(0, 0, 16)); pitch = -.12; yaw = .55; fov = 34; if (port) { sa = { x: W * .5, y: H * .045 }; sb = { x: W * .5, y: menuBot(.6) }; } else { sa = { x: W * .72, y: H * .1 }; sb = { x: W * .7, y: H * .86 }; } }
  } else {
    A0 = XB.sg.localToWorld(V(0, 66, -6)); B0 = XB.sg.localToWorld(V(5, 2, 0)); pitch = -.15; fov = 28;
    /* 연주: 두 키 기둥 사이 빈 곳(악보·카드 아래, 불기 위)에 색소폰을 크게 */
    if (play) { yaw = .55; const K = KBOX; if (K.y1 > K.y0 + 40) { sa = { x: K.cx, y: K.y0 + 6 }; sb = { x: K.cx + (K.y1 - K.y0) * .02, y: K.y1 - 4 }; } else if (port) { sa = { x: W * .4, y: H * .25 }; sb = { x: W * .44, y: H * .86 }; } else { sa = { x: W * .53, y: H * .12 }; sb = { x: W * .56, y: H * .95 }; } }
    else { yaw = .2; if (port) { sa = { x: W * .5, y: H * .045 }; sb = { x: W * .52, y: menuBot(.6) }; } else { sa = { x: W * .72, y: H * .1 }; sb = { x: W * .73, y: H * .9 }; } }
  }
  fit(C2, A0, B0, sa, sb, pitch, yaw, fov); setPose(inst, keep); CV.pos.copy(C2.position); CV.q.copy(C2.quaternion); CV.fov = fov;
  for (const k in goal) goal[k] = k == inst && play ? 1 : 0; return CV;
}
export const settled = () => VL.on || (cam.position.distanceTo(CV.pos) < .3 && Math.abs(blend[P.inst] - goal[P.inst]) < .01);
function camTick(dt) { for (const k in OBJ) { const b = blend[k], g = goal[k]; if (Math.abs(b - g) > 1e-4) { blend[k] = Math.abs(g - b) < .002 ? g : b + (g - b) * (1 - Math.exp(-4.5 * dt)); setPose(k, blend[k]); } }
  const t = CV.snap ? 1 : 1 - Math.exp(-4.5 * dt); CV.snap = 0; cam.position.lerp(CV.pos, t); cam.quaternion.slerp(CV.q, t); if (Math.abs(cam.fov - CV.fov) > .01) { cam.fov = mix(cam.fov, CV.fov, t); cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
/* ---------- 바이올린 연주 화면 나누기 ----------
   왼손 창: 줄받이에서 k 반음 떨어진 손가락 자리를 화면에서 k·S 픽셀에, 줄 넷을 LW 픽셀 간격에 둔다.
   실제 자리는 -12·log2(1 - 거리/줄길이) 반음이라, 이 값을 그대로 화면 길이로 쓰면 반음 칸이 고르게 펴진다(꼭짓점 셰이더) */
export const VL = { on: 0, o: 'v', LW: 78, S: 64, cx: 0, y0: 0, x0: 0, cy: 0, xb: 0, F: { x: 0, y: 0, w: 1, h: 1 }, B: { x: 0, y: 0, w: 1, h: 1 }, bz: { x: 0, y: 0, w: 1, h: 1 }, bd: [1, 0] };
const LAM = [-1.5, -.5, .5, 1.5], GN = .5333, GB = 1.15;
/* 화면 방향만 먼저: 가로 화면이면 왼손 창 오른쪽 끝(xb) — 악보·카드는 그 오른쪽 기둥에 놓인다 */
export const boardOn = () => !!(P.bd && P.inst == 'violin');
/* 색소폰 연주판(2D): 배우기·노래·혼자 연주에서. 설정 '3D 색소폰'이면 예전 3D 화면 */
export const sbOn = () => !!(P.bd && P.inst == 'sax' && !P.s3d && P.view != 'menu'); export { SXB };
export function vBase() { const pt = H > W * 1.05; VL.o = boardOn() ? 'n' : pt ? 'v' : 'h'; if (VL.o == 'n') { VL.xb = 0; return VL; } if (!pt) { VL.S = clamp((W * .7 - 16) / 8, 44, 96); VL.xb = Math.round(8 + 8 * VL.S + 6); } else VL.xb = 0; return VL; }
/* up: 세로 화면이면 위쪽 글(악보·카드) 바닥, 가로 화면이면 오른쪽 기둥의 악보·카드 바닥 */
/* 폰 세로 화면의 배우기는 한 손씩: focus 'b' = 활 창만 크게, 'f' = 왼손 창을 크게(활 창은 작게). 태블릿·가로는 늘 두 창 */
export function vLayout(up, top = 62) { vBase(); VL.noF = 0; VL.bd = [1, 0]; if (VL.o == 'n') { const rot = W > H * 1.05, B = BD.layout(rot ? { rot: 1, top: 4, right: 50 + up } : { top: 46 + up }); VL.LW = B.cw; VL.S = B.S; VL.F = BD.scrR({ x: 0, y: 0, w: B.W, h: B.by0 }); VL.B = BD.scrR({ x: 0, y: B.by0, w: B.W, h: B.H - B.by0 }); VL.bz = VL.B; /* 내림활 방향(화면): 세로 판은 오른쪽, 돌린 판은 위쪽 */ VL.bd = rot ? [0, -1] : [1, 0]; return; } if (VL.o == 'v') { const fo = W < 600 ? P.focus : ''; if (fo == 'b') { VL.noF = 1; VL.F = { x: 0, y: 0, w: W, h: 0 }; VL.B = { x: 0, y: 0, w: W, h: H }; VL.bz = { x: 0, y: up + 4, w: W, h: H - up - 4 }; return; }
    const bowH = fo == 'f' ? clamp(H * .11, 84, 120) : H < 700 ? clamp(H * .16, 96, 116) : clamp(H * .17, 116, 300); VL.LW = clamp(W * .2, 64, 120); VL.S = clamp((H - bowH - up - 10) / 8, 44, 96); VL.cx = W / 2; VL.y0 = up + 6 + VL.S / 2; const fb = Math.round(VL.y0 + 7.5 * VL.S + 2);
    VL.F = { x: 0, y: 0, w: W, h: fb }; VL.B = { x: 0, y: fb, w: W, h: H - fb }; VL.bz = VL.B; }
  else { VL.LW = clamp((H - top - 10) / 4, 56, 120); VL.x0 = 8 + VL.S / 2; VL.cy = top + (H - top) / 2; VL.F = { x: 0, y: 0, w: VL.xb, h: H }; VL.B = { x: VL.xb, y: 0, w: W - VL.xb, h: H }; const u = Math.min(Math.max(up, 62), H - 120); VL.bz = { x: VL.xb, y: u, w: W - VL.xb, h: H - u }; } }
export const laneP = (s, k) => VL.o == 'n' ? (q => BD.scr(q.x, q.y))(BD.cellP(s, k)) : VL.o == 'v' ? { x: VL.cx + LAM[s] * VL.LW, y: VL.y0 + k * VL.S } : { x: VL.x0 + k * VL.S, y: VL.cy - LAM[s] * VL.LW };
const inR = (R, x, y) => x >= R.x && x <= R.x + R.w && y >= R.y && y <= R.y + R.h;
/* 손가락이 닿은 곳 → 가장 가까운 줄·자리. 빗나가도 가까운 칸이 눌린다 */
function vPick(x, y) { if (VL.o == 'n') { const q = BD.pick(x, y), w = P.wantK; if (q && w && w.k && P.lv == 0) { const c = BD.cellP(w.s, w.k); if (Math.abs(x - c.x) < VL.LW * .9 && Math.abs(y - c.y) < VL.S * .9) return { s: w.s, k: w.k }; } return q; } const ka = VL.o == 'v' ? (y - VL.y0) / VL.S : (x - VL.x0) / VL.S, la = VL.o == 'v' ? (x - VL.cx) / VL.LW : (VL.cy - y) / VL.LW; if (ka < -.8 || ka > 7.62 || Math.abs(la) > 2.7) return null;
  const w = P.wantK; if (w && P.lv == 0 && Math.abs(la - LAM[w.s]) < .9 && Math.abs(ka - w.k) < .9) return { s: w.s, k: w.k }; return { s: clamp(Math.round(la + 1.5), 0, 3), k: clamp(Math.round(ka), 0, 7) }; }
const vZone = (x, y) => VL.o == 'n' ? (BD.pick(x, y) ? 'f' : BD.inFan(x, y) ? 'b' : null) : inR(VL.bz, x, y) ? 'b' : !VL.noF && inR(VL.F, x, y) && vPick(x, y) ? 'f' : null;
/* 꼭짓점 셰이더 덧붙임: uWarp 가 켜진 왼손 창에서만 바이올린 몸(줄받이 기준 좌표)을 펴서 그린다 */
const WU = { uWarp: { value: 0 }, uVgInv: { value: new T.Matrix4() }, uWa: { value: new T.Vector4() }, uWb: { value: new T.Vector4() } };
const WARP = `uniform float uWarp;uniform mat4 uVgInv;uniform vec4 uWa;uniform vec4 uWb;
vec4 warpPos(vec3 p){float u=p.z+${VN.L.toFixed(3)};float k=u<0.0?u*${(12 / (VN.L * Math.LN2)).toFixed(5)}:-12.0*log2(max(1.0-u/${VN.L.toFixed(3)},0.004));float g=${GN}+${(GB - GN).toFixed(4)}*max(u,0.0)/${VN.L.toFixed(3)};float la=p.x/g;
vec2 s=uWb.x<0.5?vec2(uWa.z+la*uWa.x,uWa.w+k*uWa.y):vec2(uWa.z+k*uWa.y,uWa.w-la*uWa.x);return vec4(s.x/uWb.y*2.0-1.0,1.0-s.y/uWb.z*2.0,clamp((6.0-p.y)/16.0-1.0,-1.0,1.0),1.0);}`;
const warpMat = m => { if (!m || m.userData.warp) return; m.userData.warp = 1; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, WU); sh.vertexShader = WARP + '\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nif(uWarp>0.5){vec4 lp=uVgInv*modelMatrix*vec4(transformed,1.0);gl_Position=warpPos(lp.xyz);}'); }; m.customProgramCacheKey = () => 'akgiWarp1'; m.needsUpdate = true; };
VB.g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.layers.enable(1); warpMat(o.material); } }); for (const v of Object.values(VB.mats)) (Array.isArray(v) ? v : [v]).forEach(m => m && m.isMaterial && warpMat(m)); VB.onMat = warpMat;
/* 창마다 바탕(부드러운 빛) — 연주 화면에만 보이는 판 */
const backdrop = (a, b, c) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, c: { value: new T.Color(c) } }, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,.9999,1.);}', fragmentShader: 'uniform vec3 a;uniform vec3 b;uniform vec3 c;varying vec2 vU;void main(){vec2 q=vU-.5;float r=length(q*vec2(1.,1.3));vec3 col=mix(mix(b,a,vU.y),c,smoothstep(.25,.85,r));float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(col+(n-.5)/255.,1.);}' }));
  m.frustumCulled = false; m.renderOrder = -10; m.layers.set(1); m.visible = false; S.add(m); return m; };
const bgF = backdrop('#8a6446', '#5d3d27', '#2e1d12'), bgB = backdrop('#7c5a3e', '#4e3220', '#26170d');
const camF = new T.PerspectiveCamera(40, 1, .5, 600), camB = new T.PerspectiveCamera(30, 1, .5, 900); camF.layers.set(1); camB.layers.set(1);
const vg = () => VB.vg, lw = (x, y, z) => VB.vg.localToWorld(V(x, y, z)), up3 = () => lw(0, 1, 0).sub(lw(0, 0, 0)).normalize();
/* 오른손 창 카메라: 턱받침 쪽에서 브리지를 내려다본다(줄은 세로, 활은 가로). 활이 닿는 줄이 긋는 판 가운데 오게 */
export const G = { bdir: { x: -1, y: 0 }, ppc: 30, gain: 4, sx: [0, 0, 0, 0], cy: 0 };
function camBset() { const B = VL.B, bz = VL.bz, asp = B.w / B.h; camB.aspect = asp; camB.fov = 30; const hw = Math.max(4.4, B.w / 120), d = hw / (Math.tan(PI / 12) * asp), el = .62, zc = -3;
  const tc = lw(0, 4.3, zc), dir = lw(0, Math.sin(el), Math.cos(el)).sub(lw(0, 0, 0)).normalize(); camB.position.copy(tc).addScaledVector(dir, d); camB.up.copy(up3()); camB.lookAt(tc); camB.updateMatrixWorld();
  const ty = bz.y + bz.h * .5 - B.y, per = 2 * d * Math.tan(PI / 12) / B.h; camB.position.addScaledVector(V(0, 1, 0).applyQuaternion(camB.quaternion), (ty - B.h / 2) * per); camB.updateProjectionMatrix(); camB.updateMatrixWorld(); }
const pv = V(); const projB = p => { pv.copy(p).project(camB); return { x: VL.B.x + (pv.x + 1) / 2 * VL.B.w, y: VL.B.y + (1 - pv.y) / 2 * VL.B.h }; };
function camFset() { const c = lw(0, 0, VN.ZN + 6); camF.position.copy(lw(0, 60, VN.ZN + 6)); camF.up.copy(lw(0, 0, -1).sub(lw(0, 0, 0))); camF.lookAt(c); camF.aspect = VL.F.w / VL.F.h; camF.updateProjectionMatrix(); camF.updateMatrixWorld(); }
let lit = 0; const vp = R => { const y = H - R.y - R.h; ren.setViewport(R.x, y, R.w, R.h); ren.setScissor(R.x, y, R.w, R.h); };
/* 그리기: 연주 화면이면 두 창, 아니면 방 전체 한 번 */
export function render() { if (sbOn()) return; if (!VL.on) { ren.render(S, cam); return; } if (VL.o == 'n') return; /* 연주판은 2D 그림(drawLanes)이 화면 전체를 덮는다 */ if (!lit) { S.traverse(o => { if (o.isLight) o.layers.enable(1); }); lit = 1; }
  ren.setScissorTest(true); camBset(); vp(VL.B); bgB.visible = true; ren.render(S, camB); bgB.visible = false;
  if (VL.noF) { ren.setScissorTest(false); ren.setViewport(0, 0, W, H); return; }
  ren.shadowMap.autoUpdate = false; vp(VL.F); camFset(); const bw = VB.bow.visible; VB.bow.visible = false; VB.vg.updateMatrixWorld(); WU.uVgInv.value.copy(VB.vg.matrixWorld).invert(); WU.uWa.value.set(VL.LW, VL.S, VL.o == 'v' ? VL.cx - VL.F.x : VL.x0 - VL.F.x, VL.o == 'v' ? VL.y0 - VL.F.y : VL.cy - VL.F.y); WU.uWb.value.set(VL.o == 'v' ? 0 : 1, VL.F.w, VL.F.h, 0);
  WU.uWarp.value = 1; bgF.visible = true; ren.render(S, camF); bgF.visible = false; WU.uWarp.value = 0; VB.bow.visible = bw; ren.shadowMap.autoUpdate = true; ren.setScissorTest(false); ren.setViewport(0, 0, W, H); }
/* 소리가 나오는 자리(바이올린 브리지, 색소폰 나팔 입구): 음표가 여기서 날아오른다 */
export const soundPt = () => sbOn() ? { x: SXB.SB.bell.x, y: SXB.SB.bell.y } : P.inst == 'violin' ? (VL.on && VL.o == 'n' ? BD.scr(BD.BL.cx, BD.BL.yb) : VL.on ? projB(lw(0, 5, 0)) : toScreen(VB.vg.localToWorld(VN.brP(1).lerp(VN.brP(2), .5)))) : toScreen(XB.BM.bell.localToWorld(V(0, 7.5, 0)));
/* 활을 그을 곳(손 그림 자리) */
/* 줄 s 를 그을 자리와 내림활 방향(화면 자리) */
export const bowAt = s => { const c = BD.bowC(s), p = BD.scr(c.x, c.y), q = BD.scr(c.x + c.dx, c.y + c.dy); return { x: p.x, y: p.y, dx: q.x - p.x, dy: q.y - p.y }; };
export const bowSpot = () => { if (VL.o == 'n') return bowAt(P.wantK ? P.wantK.s : 2); const z = VL.bz; return { x: z.x + z.w * .5, y: z.y + z.h * .55 }; };
/* ---------- 바이올린 손 입력: 여러 손가락 ---------- */
const ptr = new Map(), FP = new Map(); let bid = null, bacc = 0, bv = 0, GH = null, lastDir = 1, endWarn = 0;
export const ghost = o => { GH = { ...o, t0: now(), until: now() + (o.dur || P.tapDur) }; if (P.inst == 'violin') { GH.dir = -lastDir; lastDir = GH.dir; } if (!o.self) P.gh++; P.lastGhost = now(); };
export const hold = o => { GH = o ? { dir: GH ? GH.dir : 1, ...o, t0: now(), until: now() + .25 } : null; };
export const ghostOn = () => !!(GH && now() < GH.until);
/* 활이 닿은 줄: 부채꼴의 각으로 고른다. 경계를 한 칸의 15% 넘어야 줄이 바뀌어 떨리는 손에도 오락가락하지 않는다. 경계에 대고 시작하면 두 줄이 함께 울린다 */
function bowString(x, y, first) { const S = BD.fanS(BD.fanA(x, y)), w = P.wantK; let s = clamp(Math.floor(S), 0, 3); P.ba = clamp(BD.fanA(x, y), BD.midA(3) - BD.BL.fan.d * .5, BD.midA(0) + BD.BL.fan.d * .5);
  if (first) { const e = Math.round(S), d = S - e; P.pair = Math.abs(d) < .1 && e > 0 && e < 4 ? (d < 0 ? e : e - 1) : null; if (w && P.lv == 0 && Math.abs(S - w.s - .5) < .85) { s = w.s; P.pair = null; } }
  else { if (s != P.bs && Math.abs(S - P.bs - .5) < .65) s = P.bs; if (P.pair != null && Math.abs(S - Math.max(P.bs, P.pair)) > .2) P.pair = null; }
  P.bs = P.s = s; return s; }
/* 한 손으로도 되게: 마우스나 '처음' 단계에서는 톡 누른 손가락이 그대로 남는다(다시 톡 하면 뗀다) */
let latchW = ''; const latchOff = s => { for (const [id, f] of FP) if (f.latch && (s == null || f.s == s)) FP.delete(id); };
/* 누른 손가락들 → 지금 짚은 자리: 마지막에 누른 줄에서 가장 높은 자리(손가락을 겹쳐 눌러 두는 실제 버릇 그대로) */
export const fingerNow = () => { let last = null; for (const f of FP.values()) if (!last || f.t > last.t) last = f; if (!last) return null; let k = 0, gl = 0; for (const f of FP.values()) if (f.s == last.s && f.k >= k) { k = f.k; gl = f.g || 0; } return { s: last.s, k, g: gl }; };
/* 줄마다 짚은 가장 높은 자리(두 줄 함께 켜기용) */
export const fingersBy = () => { const o = {}; for (const f of FP.values()) if (o[f.s] == null || f.k > o[f.s]) o[f.s] = f.k; return o; };
/* 짚은 채 위아래로 미끄러지면 음이 미끄러지고(칸 가운데 근처는 딱 맞는 음), 좌우로 흔들면 떨림(비브라토) */
const glideOf = (t, x, y) => { if (VL.o != 'n' || !t.k) return 0; const d = BD.kCont(y) - t.k, a = Math.abs(d), gl = a < .18 ? 0 : Math.sign(d) * Math.min(.5, (a - .18) / .32 * .5); t.vx0 = t.vx0 == null ? x : t.vx0 + (x - t.vx0) * .06; return gl + clamp((x - t.vx0) / VL.LW, -.5, .5) * .32; };
const bowStr = x => { let s = 0, bd = 1e9; G.sx.forEach((sx, i) => { const d = Math.abs(sx - x); if (d < bd) { bd = d; s = i; } }); return s; };
const cv = ren.domElement;
/* 연주판을 돌려 그렸으면 손가락 자리도 판 자리로 바꿔 읽는다 */ const lc = e => VL.o == 'n' ? BD.loc(e.clientX, e.clientY) : [e.clientX, e.clientY];
cv.addEventListener('pointerdown', e => { if (!P.input || P.inst != 'violin' || !VL.on) return; const [x, y] = lc(e), z = vZone(x, y); if (!z) return; A.on(); try { cv.setPointerCapture(e.pointerId); } catch { }
  const t = { id: e.pointerId, x, y, sx: x, sy: y, t0: now(), t: now(), mv: 0, z, one: e.pointerType == 'mouse' || P.lv == 0 }; ptr.set(e.pointerId, t);
  if (z == 'f') { const q = vPick(x, y); t.s = q.s; t.k = q.k; t.g = 0; t.vx0 = x; t.was = [...FP.values()].some(f => f.latch && f.s == q.s && f.k == q.k); latchOff(q.s); FP.set(e.pointerId, t); P.s = q.s; if (P.pz) pluck(q.s, fingerNow().k); return; }
  const s = VL.o == 'n' ? bowString(x, y, 1) : bowStr(x); if (P.pz) { pluck(s, fingersBy()[s] ?? 0); return; }
  bid = e.pointerId; bacc = 0; P.p = pres(y); /* 손가락이 닿은 자리에 활의 손잡이가 오되, 밀 길이와 당길 길이가 늘 넉넉하게. 그 뒤로는 끄는 만큼 활이 움직인다 */ if (VL.o == 'n') P.c = clamp((BD.fanR(x, y) - BD.touchP(s, P.ba).r) / G.ppc, 30, 48); });
cv.addEventListener('pointermove', e => { const t = ptr.get(e.pointerId); if (!t) return; const [nx, ny] = lc(e), dx = nx - t.x, dy = ny - t.y; t.mv = Math.max(t.mv, Math.hypot(nx - t.sx, ny - t.sy)); t.x = nx; t.y = ny;
  if (FP.has(e.pointerId)) { const q = vPick(t.x, t.y); if (q && (q.s != t.s || q.k != t.k)) { if (q.s != t.s || !q.k || !t.k) t.vx0 = t.x; t.s = q.s; t.k = q.k; P.s = q.s; if (P.pz) pluck(q.s, fingerNow().k); } t.g = glideOf(t, t.x, t.y); } else if (e.pointerId == bid) { if (VL.o == 'n') { const a = BD.fanA(nx, ny); bacc -= dx * Math.cos(a) - dy * Math.sin(a); bowString(nx, ny); } else { bacc += dx * G.bdir.x + dy * G.bdir.y; P.p = pres(t.y); } } });
const up = e => { const t = ptr.get(e.pointerId); if (!t) return; ptr.delete(e.pointerId); const tap = now() - t.t0 < .3 && t.mv < 16;
  if (FP.has(e.pointerId)) { FP.delete(e.pointerId); if (VL.o == 'n') { if (tap && !P.pz) { if (t.one && !t.was && !P.touch) FP.set('L' + t.s, { ...t, latch: 1, g: 0 }); /* 활 없이 짚기만 하면 왼손가락이 줄을 퉁기는 작은 소리 */ if (bid == null && !P.touch) pluck(t.s, t.k); } } else if (tap && bid == null && !P.pz) ghost({ s: t.s, k: t.k }); }
  else if (e.pointerId == bid) { bid = null; P.pair = null; if (tap && !P.touch && VL.o == 'n') pluck(P.bs, fingersBy()[P.bs] ?? 0); else if (tap && VL.o != 'n') { const f = fingerNow(); ghost({ s: f ? f.s : P.s, k: f ? f.k : 0, p: P.p }); } } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
/* 손가락으로 뜯기: 그 줄·그 자리 음을 한 번 튕긴다(활은 쓰지 않음) */
let PZ = null, lastPz = 0; export function pluck(s, k) { const m = VN.OPEN[s] + k; A.pluck(sndOf(m), P.alt ? 'viola' : 'violin', s, .55); PZ = { s, k, t: now() }; P.pzN = (P.pzN || 0) + 1; }
/* 활 무게: 연주판은 늘 알맞게(부채꼴에서 높낮이는 줄을 고르는 데 쓴다) */
const pres = y => P.lv == 0 || VL.o == 'n' ? .45 : clamp(.06 + .92 * (y - VL.bz.y - 10) / Math.max(60, VL.bz.h - 20), .04, .98);
/* ---------- 색소폰: 양쪽 가장자리 키 기둥(왼손 1·2·3, 오른손 1·2·3)과 옆 키, 큰 불기 ----------
   여러 손가락을 함께 누를 수 있다. 누르고 있는 동안 닫힘. 처음·보통 단계에선 톡 누르면 눌린 채 남고 다시 톡 하면 풀린다 */
const KEYS = SX.KEYS, KB = {}; export const KP = {}; export const KBOX = { bottom: 0, left: 0, xl: 0, xr: 0, cx: 0, y0: 0, y1: 0, ks: 64, sw: 0 };
const KL = { o: '8', b1: '1', bis: 'bis', a2: '2', g3: '3', gs: 'G♯', sb: 'B♭', f4: '1', e5: '2', d6: '3', eb: 'E♭', c: 'C' };
export function keysUI() { $('blow').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9h9a3 3 0 1 0-3-3"/><path d="M4 13h13a3 3 0 1 1-3 3"/><path d="M4 17h5"/></svg>불기<small>꾹 누르기</small><i></i>`; const box = $('keys'); box.innerHTML = '';
  for (const k of KEYS) { const b = document.createElement('button'); b.dataset.k = k.id; b.tabIndex = -1; b.setAttribute('aria-label', k.nm); b.innerHTML = `<b>${KL[k.id]}</b>`; KB[k.id] = b; box.append(b); }
  for (const t of ['왼손', '오른손']) { const l = document.createElement('i'); l.className = 'lb'; l.textContent = t; box.append(l); } }
export const setKeys = L => { P.keys = Object.fromEntries((L || []).map(x => [x, 1])); };
/* 키 자리: up = 위쪽 글(악보·카드) 바닥. 세로 화면은 왼손 기둥이 위, 오른손 기둥이 조금 아래(실제 색소폰처럼) */
export function keysLayout(up = 60, strip = 0, foot = true) { const pt = H > W * 1.05, box = $('keys'), pos = {}, bl0 = $('blow');
  if (sbOn()) { const B = SXB.layout({ real: !P.touch, strip, foot }); box.style.left = box.style.top = '0px';
    for (const k of KEYS) { const [x, y, s] = B.keys[k.id], b = KB[k.id]; if (!b) continue; KP[k.id] = [x, y, s]; Object.assign(b.style, { left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px', fontSize: Math.round(s * (s < B.ks ? .3 : .36)) + 'px' }); b.className = s < B.ks ? 'sm' : ''; }
    for (const l of box.querySelectorAll('.lb')) l.style.display = 'none';
    if (B.blow) { const [bx, by, bs] = B.blow; KP.blow = B.blow; Object.assign(bl0.style, { display: '', width: bs + 'px', height: bs + 'px', left: bx - bs / 2 + 'px', top: by - bs / 2 + 'px', bottom: 'auto' }); } else { delete KP.blow; bl0.style.display = 'none'; }
    let kb = 0, kl = W, kr = 0; for (const k of KEYS) { const [x, y, s] = KP[k.id]; kb = Math.max(kb, y + s / 2); kl = Math.min(kl, x - s / 2); kr = Math.max(kr, x + s / 2); }
    Object.assign(KBOX, { bottom: kb, left: kl, xl: kl, xr: kr, ks: B.ks, cx: (kl + kr) / 2, y0: B.y0, y1: B.y1, sw: 0 }); return; }
  bl0.style.display = '';
  let ks = Math.round(pt ? clamp(Math.min(W * .205, H * .1), 64, 112) : clamp(Math.min(H * .22, W * .11), 64, 112)), ss = Math.round(clamp(ks * .8, 64, 92)), st = ks + (pt ? 9 : 6), bs = Math.round(pt ? clamp(W * .28, 96, 150) : clamp(H * .25, 88, 140));
  /* 세로 화면에 다 안 들어가면(작은 폰에서 카드가 길 때) 불기 → 키 사이 → 곁키 → 큰 키 순서로 조금씩 줄인다 */
  if (pt) for (let i = 0; i < 24; i++) { const ly0 = Math.max(up, 56) + .55 * st + ss / 2 + 8; if (H - 16 - bs - 8 - (ly0 + 2.8 * st + ss / 2) >= 0) break; if (bs > 86) bs -= 4; else if (st > ks + 4) st -= 1; else if (ss > 54) ss -= 2; else if (ks > 58) { ks -= 2; st = ks + 4; } else break; }
  const xL = 8 + ks / 2, xR = W - 8 - ks / 2, xi = xL + ks / 2 + ss / 2 + 7, xri = xR - ks / 2 - ss / 2 - 7; let ly, ry, bx, by;
  if (pt) { by = H - 16 - bs / 2; bx = W / 2; ly = Math.max(up, 56) + .55 * st + ss / 2 + 8; const room = by - bs / 2 - 8 - (ly + 2.8 * st + ss / 2); ry = ly + clamp(room, 0, 1.5 * st);
    Object.assign(pos, { o: [xi, ly - .55 * st, ss], b1: [xL, ly, ks], bis: [xi, ly + .5 * st, ss], a2: [xL, ly + st, ks], g3: [xL, ly + 2 * st, ks], gs: [xi, ly + 2.3 * st, ss],
      sb: [xri, ry - .35 * st, ss], f4: [xR, ry, ks], e5: [xR, ry + st, ks], d6: [xR, ry + 2 * st, ks], eb: [xri, ry + 1.85 * st, ss], c: [xri, ry + 2.8 * st, ss] }); }
  else { const top = 62 + ks / 2 + 4, need = 2 * st + ks / 2 + .25 * st; ly = Math.max(top, Math.min((H - need) / 2 + 20, H - 12 - 2.3 * st - ss / 2)); ry = ly; const cl = xi + ss / 2 + 8, cr = xri - ss / 2 - 8, sw = clamp((cr - cl) * .4, 150, 440); bx = (cl + cr - sw - 6) / 2; by = H - 10 - bs / 2; KBOX.sw = sw;
    Object.assign(pos, { o: [xi, ly - .2 * st, ss], b1: [xL, ly, ks], bis: [xi, ly + .62 * st, ss], a2: [xL, ly + st, ks], g3: [xL, ly + 2 * st, ks], gs: [xi, ly + 1.95 * st, ss],
      sb: [xri, ly + .1 * st, ss], f4: [xR, ly, ks], e5: [xR, ly + st, ks], d6: [xR, ly + 2 * st, ks], eb: [xri, ly + 1.45 * st, ss], c: [xri, ly + 2.3 * st, ss] }); }
  box.style.left = box.style.top = '0px'; for (const k of KEYS) { const [x, y, s] = pos[k.id], b = KB[k.id]; if (!b) continue; KP[k.id] = [x, y, s]; Object.assign(b.style, { left: x - s / 2 + 'px', top: y - s / 2 + 'px', width: s + 'px', height: s + 'px', fontSize: Math.round(s * (s < ks ? .26 : .34)) + 'px' }); b.className = s < ks ? 'sm' : ''; }
  const lbs = box.querySelectorAll('.lb'); if (lbs.length == 2) { const t0 = pos.b1[1] - ks / 2 - 18, t1 = pos.f4[1] - ks / 2 - 18, ok0 = t0 > Math.max(up, 56) + 2 && pos.o[1] - ss / 2 > t0 + 14 || !pt, ok1 = t1 > Math.max(up, 56) + 2; Object.assign(lbs[0].style, { left: xL - ks / 2 + 'px', top: t0 + 'px', display: pt && ok0 ? '' : 'none' }); Object.assign(lbs[1].style, { right: 8 + 'px', left: 'auto', top: (pt ? t1 : t0) + 'px', display: pt && ok1 ? '' : 'none' }); }
  KP.blow = [bx, by, bs]; const bl = $('blow'); { const m = bl.querySelector('small'); if (m) m.style.display = bs < 88 ? 'none' : ''; } Object.assign(bl.style, { width: bs + 'px', height: bs + 'px', left: bx - bs / 2 + 'px', top: by - bs / 2 + 'px', bottom: 'auto' });
  let kb = 0, kl = W; for (const k of KEYS) { const [x, y, s] = pos[k.id]; kb = Math.max(kb, y + s / 2); kl = Math.min(kl, x - s / 2); }
  Object.assign(KBOX, { bottom: kb, left: kl, xl: xi + ss / 2 + 8, xr: pt ? xri - ss / 2 - 8 : xri - ss / 2 - 14 - KBOX.sw, ks, cx: pt ? W / 2 - 8 : xri - ss / 2 - 8 - KBOX.sw / 2, y0: pt ? Math.max(up, 56) + 4 : 62, y1: pt ? by - bs / 2 - 4 : H - 6 }); return pos; }
export const keyLabel = () => { const K = effKeys(); for (const k of KEYS) { const b = KB[k.id]; if (b) b.classList.toggle('dn', !!K[k.id]); } };
/* 한 판(#kz)이 색소폰 손을 모두 받는다: 닿은 곳에서 가장 가까운 키(또는 불기)를 고른다 */
const SPT = new Map(); let blowId = null, blowY0 = 0, blowT0 = 0;
const kTarget = (x, y) => { let best = null, bd = 1e9; for (const id in KP) { const [cx, cy, s] = KP[id], d = Math.hypot(x - cx, y - cy) / (s / 2); if (d < bd) { bd = d; best = id; } } return bd < 1.9 ? best : null; };
function keyDown(id) { const wf = P.want && P.inst == 'sax' ? TU.sFing(P.want.m) : null, was = !!P.keys[id];
  if (wf && P.lv == 0 && wf.includes(id) && !TU.same(Object.keys(P.keys).filter(x => P.keys[x]), wf)) { P.keys = Object.fromEntries(wf.map(x => [x, 1])); P.gh++; P.autoF = 1; P.keyTaps = (P.keyTaps || 0) + 1; return { id, was, auto: 1 }; }
  P.keys[id] = 1; P.keyTaps = (P.keyTaps || 0) + 1; return { id, was }; }
{ const kz = $('kz');
  kz.addEventListener('pointerdown', e => { if (!P.input || P.inst != 'sax') return; e.preventDefault();
    /* 연주판: 음 칸·창 단추가 먼저(칸은 키보다 크고 키와 떨어져 있다) */ const q = sbOn() ? SXB.pick(e.clientX, e.clientY) : null;
    if (q) { A.on(); try { kz.setPointerCapture(e.pointerId); } catch { } if (q.t == 'tog') { SXB.setWin(SXB.WINS[q.i]); P.winMan = now(); return; } tileDown(e.pointerId, q.m); return; }
    const id = kTarget(e.clientX, e.clientY); if (!id) return; A.on(); try { kz.setPointerCapture(e.pointerId); } catch { }
    if (id == 'blow') { if (blowId != null) return; blowId = e.pointerId; blowY0 = e.clientY; blowT0 = now(); P.blowing = 1; P.b = .62; return; }
    SPT.set(e.pointerId, { ...keyDown(id), t0: now() }); });
  kz.addEventListener('pointermove', e => { if (e.pointerId == blowId) P.b = clamp(.62 + (blowY0 - e.clientY) / 170, .08, 1);
    /* 칸을 누른 채 옆 칸으로 미끄러지면 그 음으로 이어 분다 */ const tt = TT.get(e.pointerId); if (tt) { const q = SXB.pick(e.clientX, e.clientY); if (q && q.t == 'tile' && q.m != tt.m) { tt.m = q.m; P.tileTaps = (P.tileTaps || 0) + 1; } } });
  const end = e => { const tt = TT.get(e.pointerId); if (tt) { TT.delete(e.pointerId); if (now() - tt.t0 < .22 && !TT.size) ghost({ keys: TU.sFing(tt.m) || [], b: .62, dur: P.tapDur, blow: 1, self: 1 }); return; }
    if (e.pointerId == blowId) { blowId = null; P.blowing = 0; if (now() - blowT0 < .22) ghost({ b: .62, dur: P.tapDur, blow: 1, self: 1 }); return; }
    const t = SPT.get(e.pointerId); if (!t) return; SPT.delete(e.pointerId); const quick = now() - t.t0 < .3, still = [...SPT.values()].some(o => o.id == t.id);
    if (P.lv < 2 && quick) { if (t.was && !still) P.keys[t.id] = 0; } else if (!t.auto && !still) P.keys[t.id] = 0; };
  kz.addEventListener('pointerup', end); kz.addEventListener('pointercancel', end); }
/* 음 칸: 누르면 바로 소리(쉬움)면 누르는 동안 그 운지로 불고, 키+불기면 잡을 키만 잠깐 보여 준다 */
const TT = new Map(); export const tileNow = () => { let m = null; for (const t of TT.values()) m = t.m; return m; };
function tileDown(id, m) { if (P.touch) { TT.set(id, { m, t0: now() }); GH = null; flipNow = 1; P.tileTaps = (P.tileTaps || 0) + 1; } else P.peek = { m, until: now() + 2.6 }; }
const fingObj = m => Object.fromEntries((TU.sFing(m) || []).map(x => [x, 1]));
const effKeys = () => { const tm = tileNow(); return tm != null ? fingObj(tm) : GH && now() < GH.until && GH.keys ? Object.fromEntries(GH.keys.map(x => [x, 1])) : P.keys; };
/* ---------- 매 장면: 소리 내기와 3D ---------- */
let flipT = -1, lastM = 0, wasOn = 0, flipNow = 0, laid = [-1, -1, -1, -1], bowTilt = 0, blurA = 0, zcS = -3;
const voice = (n = '') => A.voice(P.inst == 'violin' ? (P.alt ? 'viola' : 'violin') + n : (P.alt ? 'tenor' : 'alto'));
export const sndOf = m => P.inst == 'violin' ? m - (P.alt ? 7 : 0) : m - (P.alt ? 14 : 9);
export function tick(dt) {
  /* '활 알아서 켜기'(설정): 칸이나 부채꼴을 누르고 있는 동안 활이 알아서 고르게 켠다 — 활을 직접 그으면 그쪽이 먼저 */
  const bp = bid != null && ptr.get(bid), still = P.touch && bp && bp.mv < 10;
  if (P.touch && P.inst == 'violin' && !P.pz && (bid == null ? FP.size : still) && (!GH || GH.touch)) GH = { dir: GH ? GH.dir : lastDir, v: 34, p: .45, t0: GH ? GH.t0 : now(), until: now() + .12, touch: 1, s: bid == null ? undefined : P.bs }; else if (bp && !still && GH && GH.touch) GH = null;
  /* 다음 음으로 넘어가면 남겨 둔 손가락을 뗀다 */ { const w = P.wantK, k = w ? w.s + ',' + w.k : ''; if (k != latchW) { latchW = k; if (w) for (const [id, f] of FP) if (f.latch && !(f.s == w.s && f.k <= w.k && w.k)) FP.delete(id); } }
  camTick(dt); const t = now(), gOn = GH && t < GH.until; if (GH && !gOn) GH = null; let on = 0, m = 0, q = 0;
  if (P.inst == 'violin') {
    VL.on = P.split && P.view != 'menu' ? 1 : 0; const f = fingerNow(), pzOn = P.pz && PZ && t - PZ.t < .45;
    /* 줄은 활이 고른다: 짚은 줄과 긋는 줄이 다르면 긋는 줄이 울린다(진짜 바이올린처럼) */ const byBow = VL.o == 'n' && !P.pz && (gOn ? GH.s != null && GH.k == null : bid != null), s = pzOn && (!f || VL.o == 'n') ? PZ.s : gOn && GH.s != null ? GH.s : byBow ? P.bs : f ? f.s : P.s, k = pzOn && (!f || VL.o == 'n') ? PZ.k : gOn && GH.k != null ? GH.k : byBow ? fingersBy()[s] ?? 0 : (f ? f.k : 0); P.es = s; P.ek = k;
    /* 활: 끈 거리 → 활 빠르기(소리 크기), 끈 방향 → 내림활·올림활. 활 끝에 닿으면 멈춘다(방향을 바꿔야 소리가 남) */
    let dc = 0; if (gOn) dc = GH.dir * (GH.v ?? 30) * dt; else if (bid != null) { dc = -bacc / G.ppc * G.gain; bacc = 0; }
    const c0 = P.c; P.c = clamp(P.c + dc, VL.o == 'n' ? 1 : 5, 66); if (gOn && (P.c <= 5 || P.c >= 66)) GH.dir *= -1; const real = Math.abs(P.c - c0); if (Math.abs(dc) > .02 && real < Math.abs(dc) * .3 && !gOn) { if (t - endWarn > 2) { endWarn = t; P.warn = 'end'; } }
    const raw = real / Math.max(dt, 1e-3); bv = damp(bv, raw, gOn ? 30 : 14, dt); if (bid == null && !gOn) bv = damp(bv, 0, 22, dt);
    const dir = dc > .01 ? 1 : dc < -.01 ? -1 : P.dir, flip = dir != P.dir && raw > 4; P.dir = dir; P.v = bv; const p = gOn ? (GH.p ?? .45) : P.p; P.ep = p; if (flip) flipT = t;
    /* 활 방향을 바꾸는 순간 소리가 살짝 끊겼다 다시 붙는다(진짜 활처럼) */ const dip = VL.o == 'n' && t - flipT < .05 ? .08 : 1, gl = (!gOn || GH.touch) && f && f.s == s && !(pzOn && !f) ? f.g || 0 : 0; P.eg = gl;
    /* 두 줄 함께: 활을 두 줄 사이 경계에 대고 그을 때 */ let s2 = null, k2 = 0; if (VL.o == 'n' && !P.pz && !gOn && P.pair != null && bid != null) { s2 = P.pair; k2 = fingersBy()[s2] ?? 0; } P.s2 = s2; P.k2 = k2;
    const mv = VN.OPEN[s] + k, vc = voice(), v2 = VL.o == 'n' ? voice('2') : null; if (P.pz) { bv = 0; P.v = 0; } if (vc) { vc.vib(P.vib && P.lv > 0); if (bv > .8 && !P.pz) { vc.note(sndOf(mv) + gl + P.cents / 100); q = vc.drive(bv * dip, p, A.now(), { open: k == 0 && !gl }); } else vc.drive(0, p, A.now(), { open: k == 0 }); }
    if (v2) { v2.vib(P.vib && P.lv > 0); if (s2 != null && bv > .8 && !P.pz) { v2.note(sndOf(VN.OPEN[s2] + k2) + P.cents / 100); v2.drive(bv * dip * .85, p, A.now(), { open: k2 == 0 }); } else v2.drive(0, p, A.now(), { open: k2 == 0 }); }
    on = P.pz ? !!pzOn : bv > 1.6; m = mv; const newPz = P.pz && pzOn && P.pzN != lastPz; if (newPz) lastPz = P.pzN; flipNow = flip || newPz;
    /* 3D: 줄 누르기, 손가락, 활 위치·기울기(줄을 바꾸면 활이 기운다), 떨리는 줄 */
    for (let i = 0; i < 4; i++) { const kk = i == s ? k : 0; if (laid[i] != kk) { VN.lay(VB, i, kk); laid[i] = kk; } }
    VB.fing.visible = k > 0 && P.view != 'menu' && !VL.on; if (k > 0) VB.fing.position.copy(VN.fbTop(VB, s, k));
    VB.bow.visible = P.view != 'menu' && !P.pz; zcS = damp(zcS, mix(-4.6, -1.5, p), 8, dt); const cp = VN.nutP(s).lerp(VN.brP(s), (VN.L + zcS) / VN.L); cp.y += VN.RAD[s] + .02; VB.bow.position.copy(cp); bowTilt = damp(bowTilt, VN.tilt(s), 12, dt); VB.bow.rotation.set(0, PI, bowTilt); VB.bin.position.x = -P.c;
    if (VL.on && VL.o == 'n') { G.bdir = { x: -1, y: 0 }; G.ppc = BD.PPC(); G.gain = 1; }
    else if (VL.on) { VB.g.updateMatrixWorld(true); camBset(); const a = projB(VB.bin.localToWorld(V(P.c - 2, 0, 0))), b = projB(VB.bin.localToWorld(V(P.c + 2, 0, 0))), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; G.bdir = { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; G.ppc = l / 4; G.gain = 61 * G.ppc / (1.25 * Math.max(160, VL.bz.w));
      for (let i = 0; i < 4; i++) G.sx[i] = projB(lw(VN.XB[i] * (1 - 3 / VN.L) + VN.XN[i] * 3 / VN.L, 4.4, -3)).x; }
    blurA = damp(blurA, on ? (P.pz ? clamp(1 - (t - PZ.t) * 2, .2, 1) : clamp(bv / 40, .3, 1)) : 0, 10, dt); const bl = VB.blur; bl.visible = blurA > .03; if (bl.visible) { const pa = k > 0 ? VN.fbTop(VB, s, k) : VN.nutP(s), pb = VN.brP(s), d = pb.clone().sub(pa), len = d.length(); bl.position.copy(pa).addScaledVector(d, .5); bl.position.y += .01; bl.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); bl.rotateY(PI / 2); bl.scale.set(.06 + blurA * .2 * (.85 + .15 * Math.sin(t * 90)), len, 1); bl.material.opacity = .25 + blurA * .5; }
  } else {
    /* 누르면 바로 소리: 음 칸을 누르는 동안, 또는 키를 누르고 있는 동안 알아서 분다(불기 단추 없이) */
    VL.on = 0; const tm = tileNow(), K = effKeys(), auto = tm != null || (P.touch && sbOn() && SPT.size > 0 && !P.blowing), blowing = auto ? 1 : gOn ? !!GH.blow || !!GH.keys : P.blowing, b = auto ? .62 : gOn ? (GH.b ?? .62) : P.b, w = TU.sNote(K), vc = voice();
    if (vc) { vc.vib(P.vib && P.lv > 0); if (blowing) { vc.note(sndOf(w) + P.cents / 100); vc.drive(b, A.now()); } else vc.drive(0, A.now()); }
    on = blowing && b > .2; m = w; P.eb = b; P.blowNow = blowing; for (const k of KEYS) XB.press(k.id, K[k.id] ? 1 : 0); XB.tick(dt); if (XB.BM.reed) XB.BM.reed.position.z = -.82 + (on ? Math.sin(t * 160) * .025 : 0);
    const bl = $('blow'); bl.style.setProperty('--b', P.blowing ? P.b : 0); bl.classList.toggle('dn', !!P.blowing || (gOn && !!GH.blow)); keyLabel();
  }
  /* 지금 나는 음의 기록: 새로 시작(활 방향 바꿈·혀로 끊기·음 바뀜)할 때마다 onset 이 하나 늘고, 이어지는 동안 held 가 자란다 */
  if (on && (!wasOn || m != lastM || flipNow)) { P.onset++; P.held = 0; P.t0 = t; } flipNow = 0; if (on) P.held += dt; else P.held = 0; P.on = on; P.m = m; P.snd = sndOf(m); P.q = q; lastM = m; wasOn = on;
  nowChip();
}
/* 지금 나는 음(색소폰): 손가락에 가리지 않게 가운데 위에 크게 */
let nowTxt = ''; function nowChip() { const e = $('now'); if (!e) return; const show = P.inst == 'sax' && P.view != 'menu' && P.input && P.on; e.classList.toggle('on', !!show); if (!show) return; const tx = TU.short(P.m); if (tx != nowTxt) { nowTxt = tx; e.querySelector('b').textContent = tx; e.querySelector('small').textContent = TU.NT.v == 2 ? TU.nm(P.m, 2) : ''; } e.style.left = KBOX.cx + 'px'; e.style.top = KBOX.y0 + 6 + 'px'; }
/* ---------- 왼손 창 위 그림(2D 겹침): 손가락 자리 점, 열린 줄 이름, 눌러야 할 곳, 누른 곳은 손가락 바깥(위)에 크게 ---------- */
const lane = $('lane'); let lctx = null;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/* 색소폰 연주판 그리기(바이올린 판과 같은 캔버스). o.want = 노란 칸으로 보일 음 */
export function sxDraw(show, o = {}) { if (!lane || !show || !sbOn()) return; lane.classList.add('on'); const r = devicePixelRatio || 1; if (lane.width != Math.round(W * r) || lane.height != Math.round(H * r)) { lane.width = Math.round(W * r); lane.height = Math.round(H * r); }
  const g = lctx ||= lane.getContext('2d'), t = now(); g.setTransform(r, 0, 0, r, 0, 0);
  /* 칸 창: 노래·배우기가 정한 창을 쓰되, 가리킬 음이 창 밖이면 그 음이 들어가는 창으로(창 단추를 막 눌렀으면 잠깐 기다림) */
  if (P.want && !SXB.inWin(P.want.m) && t - (P.winMan || -9) > 1.5) SXB.setWin(SXB.fitWin([P.want.m, ...(o.ctx || [])]));
  SXB.draw(g, r, { snd: P.on ? P.m : null, held: tileNow(), want: o.want ?? null, next: P.nextM, cue: P.cue, peek: P.peek && t < P.peek.until ? P.peek.m : null, amp: P.on ? clamp(P.eb, 0, 1) : 0, t }); }
export function drawLanes(show, o = {}) { if (!lane) return; show = show && VL.on; lane.classList.toggle('on', !!show); if (!show) return; const r = devicePixelRatio || 1; if (lane.width != Math.round(W * r) || lane.height != Math.round(H * r)) { lane.width = Math.round(W * r); lane.height = Math.round(H * r); } const g = lctx ||= lane.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
  if (VL.o == 'n') { boardDraw(g, r, o); return; }
  const LW = VL.LW, Sx = VL.S, mn = Math.min(LW, Sx), vert = VL.o == 'v', want = P.wantK, f = fingerNow(), t = now();
  if (!VL.noF) {
  /* 흑단 지판의 윤기: 창 위쪽 빛이 지판 결을 따라 길게 비친 띠(아주 옅게) */
  { const a = laneP(0, -.5), b = laneP(3, 7.5), hw = 2.3 * LW; if (vert) { const x0 = VL.cx - hw, gr = g.createLinearGradient(x0, 0, VL.cx + hw, 0); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(.18, 'rgba(0,0,0,0)'); gr.addColorStop(.62, 'rgba(255,236,206,0)'); gr.addColorStop(.7, 'rgba(255,236,206,.09)'); gr.addColorStop(.78, 'rgba(255,236,206,0)'); gr.addColorStop(.86, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(x0, a.y, 2 * hw, b.y - a.y); }
    else { const y0 = VL.cy - hw, gr = g.createLinearGradient(0, y0, 0, VL.cy + hw); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(.14, 'rgba(0,0,0,0)'); gr.addColorStop(.26, 'rgba(255,236,206,.09)'); gr.addColorStop(.36, 'rgba(255,236,206,0)'); gr.addColorStop(.82, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(a.x, y0, b.x - a.x, 2 * hw); } }
  /* 줄마다 길(지금 켜는 줄은 밝게, 눌러야 할 줄은 금빛) */
  for (let s = 0; s < 4; s++) { const a = laneP(s, -.5), b = laneP(s, 7.5), act = P.es == s && P.on, w = want && want.s == s; if (!act && !w) continue; g.fillStyle = act ? 'rgba(255,236,196,.2)' : 'rgba(244,185,66,.13)'; vert ? g.fillRect(a.x - LW / 2 + 3, a.y, LW - 6, b.y - a.y) : g.fillRect(a.x, b.y - LW / 2 + 3, b.x - a.x, LW - 6); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let s = 0; s < 4; s++) for (let k = 0; k < 8; k++) { const q = laneP(s, k), pressed = P.es == s && P.ek == k && (k > 0 || P.on), w = want && want.s == s && want.k == k;
    if (k == 0) { const bw = Math.min(LW * .62, 52), bh = Math.min(Sx * .5, 30); g.fillStyle = w ? '#f4b942' : pressed ? '#fffaf1' : 'rgba(30,20,13,.72)'; rr(g, q.x - bw / 2, q.y - bh / 2, bw, bh, 8); g.fill(); g.strokeStyle = 'rgba(255,246,228,.6)'; g.lineWidth = 1; g.stroke(); g.fillStyle = w || pressed ? '#2b1d14' : '#fffaf1'; g.font = `900 ${Math.round(bh * .52)}px BB,sans-serif`; g.fillText(o.names ? VN.KO[s] : VN.NAME[s], q.x, q.y + 1); continue; }
    if (w) { const R = mn * .3 + Math.sin(t * 6) * 2; g.fillStyle = 'rgba(244,185,66,.95)'; g.strokeStyle = '#2b1d14'; g.lineWidth = 2.5; g.beginPath(); g.arc(q.x, q.y, R, 0, 7); g.fill(); g.stroke(); if (o.fing !== false) { g.fillStyle = '#2b1d14'; g.font = `900 ${Math.round(R * .95)}px BB,sans-serif`; g.fillText(TU.V_FING[k], q.x, q.y + 1); } }
    else { g.fillStyle = 'rgba(255,248,236,.55)'; g.beginPath(); g.arc(q.x, q.y, 3.2, 0, 7); g.fill(); }
    if (pressed && !w) { g.strokeStyle = 'rgba(255,250,241,.95)'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, mn * .48, 0, 7); g.stroke(); } }
  /* 누른 손가락: 손가락에 가리지 않게 위쪽에 큰 말풍선(손가락 번호와 음 이름) */
  for (const p of FP.values()) { const q = laneP(p.s, p.k), m = VN.OPEN[p.s] + p.k, live = f && f.s == p.s && f.k == p.k; g.strokeStyle = live ? '#f4b942' : 'rgba(255,250,241,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, mn * .5 + 2, 0, 7); g.stroke();
    if (!live) continue; const tx = p.k ? `${TU.V_FING[p.k]}번 · ${TU.nm(m, Math.max(1, P.lv))}` : `${VN.KO[p.s]} 줄`; g.font = '900 17px BB,sans-serif'; const tw = g.measureText(tx).width + 22;
    /* 가로 화면의 열린 줄은 위가 옆 줄 이름표라 손가락 오른쪽(같은 줄 위)에 단다 */ const side = !vert && p.k == 0, bx = side ? q.x + mn * .5 + 10 + tw / 2 : clamp(p.x, 46, W - 46), by = side ? q.y : Math.max(24, p.y - 74);
    g.fillStyle = 'rgba(43,29,20,.9)'; rr(g, bx - tw / 2, by - 17, tw, 34, 10); g.fill(); g.beginPath(); if (side) { g.moveTo(bx - tw / 2, by - 7); g.lineTo(bx - tw / 2, by + 7); g.lineTo(bx - tw / 2 - 8, by); } else { g.moveTo(bx - 7, by + 16); g.lineTo(bx + 7, by + 16); g.lineTo(bx, by + 24); } g.fill(); g.fillStyle = '#fff6e6'; g.fillText(tx, bx, by + 1); }
  /* 두 창 사이 선 */ g.fillStyle = 'rgba(20,12,7,.55)'; vert ? g.fillRect(0, VL.B.y - 1, W, 2) : g.fillRect(VL.B.x - 1, 0, 2, H); }
  /* 오른손 창: 긋는 판. 손가락 위에 활 방향(내림활·올림활)과 세기 */
  const z = VL.bz;
  /* 살살·세게는 오른쪽 활 무게 막대에 적혀 있다 */
  const bt = bid != null && ptr.get(bid); if (bt) { const v = clamp(P.v / 50), bx = clamp(bt.x, 70, W - 70), by = Math.max(z.y + 20, bt.y - 70), tx = P.dir > 0 ? '내림활' : '올림활', ar = P.dir > 0 ? 1 : -1; g.font = '900 16px BB,sans-serif'; const tw = g.measureText(tx).width + 46;
    g.fillStyle = 'rgba(43,29,20,.9)'; rr(g, bx - tw / 2, by - 16, tw, 32, 10); g.fill(); g.fillStyle = '#fff6e6'; g.fillText(tx, bx + (ar > 0 ? -9 : 9), by + 1); g.strokeStyle = '#f4b942'; g.lineWidth = 3; const ax = bx + ar * (tw / 2 - 14); g.beginPath(); g.moveTo(ax - ar * 10, by - 6); g.lineTo(ax, by); g.lineTo(ax - ar * 10, by + 6); g.stroke();
    g.fillStyle = 'rgba(244,185,66,.85)'; g.fillRect(bx - tw / 2 + 6, by + 18, (tw - 12) * v, 4); }
}
/* 연주판 그리기: 누른 칸, 울리는 줄, 활(부채꼴 축에서 손가락 쪽으로 기운 각대로), 눌러야 할 칸과 그을 줄 */
let BW = { a: 0, al: 0, str: [2] }; function boardDraw(g, r, o) { const t = now(), B = BD.BL, f = fingerNow(), press = [];
  for (const p of FP.values()) press.push({ s: p.s, k: p.k, live: !!(f && f.s == p.s && f.k == p.k), x: p.x, y: p.y });
  const act = []; if (P.on) { act.push({ s: P.es, k: P.ek, kf: P.ek + (P.eg || 0), amp: P.pz ? .7 : clamp(P.v / 36, .2, 1) }); if (P.s2 != null && !P.pz) act.push({ s: P.s2, k: P.k2, kf: P.k2, amp: clamp(P.v / 36, .2, 1) }); }
  const bt = bid != null && ptr.get(bid), gh = ghostOn() && !P.pz, es = P.es ?? P.s, aim = bt && !(gh && GH.touch) ? P.ba : BD.midA(es);
  if (!P.pz && (bt || gh)) { BW.a = BW.al > 0 ? damp(BW.a, aim, 26, 1 / 60) : aim; BW.al = 1; BW.str = [es].concat(P.s2 != null ? [P.s2] : []); } else BW.al = Math.max(0, BW.al - .03);
  const bow = BW.al > 0 ? { a: BW.a, c: P.c, v: P.v, dir: P.dir, str: BW.str, alpha: BW.al } : null;
  const pl = m => m == null ? null : TU.vPlace(m), nx = P.nextM != null && !(P.want && P.want.m == P.nextM) ? pl(P.nextM) : null, cu = P.cue && P.cue.lead > -.05 && P.cue.lead < 1.6 ? { ...pl(P.cue.m), lead: P.cue.lead } : null;
  BD.draw(g, r, { press, act, bow, want: P.wantK, held: !!P.wantK && (fingersBy()[P.wantK.s] ?? 0) == P.wantK.k, next: nx, cue: cu, names: { nm: TU.NT.v, hot: null }, t }); }
export const reset = () => { PZ = null; GH = null; bid = null; P.pair = null; ptr.clear(); FP.clear(); SPT.clear(); TT.clear(); P.peek = null; blowId = null; P.keys = {}; P.blowing = 0; P.k = 0; bv = 0; P.v = 0; A.hushAll(); };
