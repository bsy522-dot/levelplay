// 사진기(볼 곳을 화면의 빈 칸 가운데에 맞춘다)와 손가락 입력(한 손가락 = 놀이, 두 손가락 = 확대·축소)
import { T, V, PI, cam, ren, W, H, clamp, toScreen } from './base.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* L·T·R·B = 화면 가장자리에서 놀이 판·윗줄이 가리는 만큼(px). hw·hh = 꼭 보여야 할 가로·세로 반폭(m) */
export const view = { at: V(0, 1.6, -6.5), yaw: 0, pitch: .4, hw: 12, hh: 7, zoom: 1, L: 0, T: 0, R: 0, B: 0, k: 2.6, c: { at: V(0, 1.6, -6.5), yaw: 0, pitch: .4, r: 30 }, drift: 0, pts: null, fk: '', fit: null, ox: 0, oy: 0 };
export function look(c, g, o = {}) { const a = c.at.clone(); let y = c.yaw || 0; if (g) { g.updateMatrixWorld(true); a.applyMatrix4(g.matrixWorld); y += g.rotation.y; } view.at.copy(a); view.yaw = y; view.pitch = c.pitch; view.hw = c.hw; view.hh = c.hh; view.zoom = 1;
  const tw = L => L ? L.map(p => g ? p.clone().applyMatrix4(g.matrixWorld) : p.clone()) : null; view.pts = tw(c.pts); view.ptsP = tw(c.ptsP); view.fk = ''; if (o.snap) camTick(0, 1); }
/* 꼭 보여야 할 점(pts)이 있으면: 그 점들이 빈 칸 안에 꼭 들어오는 거리와 가운데를 직접 잰다(가로·세로 화면 모두) */
const tc = new T.PerspectiveCamera(), tp = V();
function fitPts(uw, uh) { tc.fov = cam.fov; tc.aspect = W / H; tc.near = .05; tc.far = 900; tc.updateProjectionMatrix(); const cp = Math.cos(view.pitch), d = V(Math.sin(view.yaw) * cp, Math.sin(view.pitch), Math.cos(view.yaw) * cp);
  const PS = H > W && view.ptsP ? [...view.pts, ...view.ptsP] : view.pts, box = r => { tc.position.copy(view.at).addScaledVector(d, r); tc.lookAt(view.at); tc.updateMatrixWorld(true); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of PS) { tp.copy(p).project(tc); if (tp.z > 1 || tp.z < -1) return null; const x = tp.x * W / 2, y = tp.y * H / 2; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
  let lo = .3, hi = 300; for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2, b = box(m); if (b && b[1] - b[0] <= uw * .94 && b[3] - b[2] <= uh * .94) hi = m; else lo = m; } const b = box(hi) || [0, 0, 0, 0]; return { r: hi, cx: (b[0] + b[1]) / 2, cy: (b[2] + b[3]) / 2 }; }
export function camTick(dt, snap) { const P = H > W; cam.fov = P ? 46 : 34; const uw = Math.max(160, W - view.L - view.R), uh = Math.max(130, H - view.T - view.B), tv = Math.tan(cam.fov * PI / 360);
  let r = Math.max(view.hw / (tv * uw / H), view.hh / (tv * uh / H)) / view.zoom, ox = 0, oy = 0; if (view.pts) { const fk = [W, H, uw, uh, view.L, view.T].join(); if (fk != view.fk) { view.fit = fitPts(uw, uh); view.fk = fk; } r = view.fit.r / view.zoom; ox = view.fit.cx * view.zoom; oy = view.fit.cy * view.zoom; }
  const k = snap ? 1 : 1 - Math.exp(-view.k * dt), c = view.c;
  c.at.lerp(view.at, k); c.yaw += wrap(view.yaw + view.drift - c.yaw) * k; c.pitch += (view.pitch - c.pitch) * k; c.r += (r - c.r) * k; const cp = Math.cos(c.pitch); cam.position.set(c.at.x + Math.sin(c.yaw) * cp * c.r, c.at.y + Math.sin(c.pitch) * c.r, c.at.z + Math.cos(c.yaw) * cp * c.r); cam.lookAt(c.at);
  view.ox += (ox - view.ox) * k; view.oy += (oy - view.oy) * k; cam.setViewOffset(W, H, W / 2 + view.ox - (view.L + uw / 2), H / 2 - view.oy - (view.T + uh / 2), W, H); cam.updateProjectionMatrix(); }
const rc = new T.Raycaster(), nd = new T.Vector2();
export const ray = (x, y) => { nd.set(x / W * 2 - 1, -(y / H) * 2 + 1); rc.setFromCamera(nd, cam); return rc.ray; };
export const onPlane = (x, y, h) => { const r = ray(x, y); if (Math.abs(r.direction.y) < 1e-4) return null; const t = (h - r.origin.y) / r.direction.y; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; };
/* 화면에서 손가락에 가장 가까운 것 */
export const nearest = (list, x, y, pos, rad = 52) => { let b = null, bd = rad; for (const o of list) { const p = toScreen(pos(o)); if (p.d > 1) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = o; } } return b; };
export const inp = { h: null, ptr: new Map(), pin: null };
const el = ren.domElement, pos = e => [e.clientX, e.clientY];
el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch { } inp.ptr.set(e.pointerId, pos(e)); if (inp.ptr.size == 2) { inp.h && inp.h.cancel && inp.h.cancel(); const [a, b] = [...inp.ptr.values()]; inp.pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: view.zoom }; return; } if (inp.ptr.size == 1 && inp.h && inp.h.down) inp.h.down(...pos(e)); });
el.addEventListener('pointermove', e => { if (!inp.ptr.has(e.pointerId)) { inp.h && inp.h.hover && inp.h.hover(...pos(e)); return; } inp.ptr.set(e.pointerId, pos(e)); if (inp.pin) { const [a, b] = [...inp.ptr.values()]; if (b) view.zoom = clamp(inp.pin.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / inp.pin.d, .7, 1.8); return; } inp.h && inp.h.move && inp.h.move(...pos(e)); });
const end = e => { if (!inp.ptr.has(e.pointerId)) return; inp.ptr.delete(e.pointerId); if (inp.pin) { if (!inp.ptr.size) inp.pin = null; return; } inp.h && inp.h.up && inp.h.up(...pos(e)); };
el.addEventListener('pointerup', end); el.addEventListener('pointercancel', e => { inp.ptr.delete(e.pointerId); if (!inp.ptr.size) inp.pin = null; inp.h && inp.h.cancel && inp.h.cancel(); });
el.addEventListener('wheel', e => { e.preventDefault(); view.zoom = clamp(view.zoom * (e.deltaY > 0 ? .92 : 1.08), .7, 1.8); }, { passive: false });
addEventListener('contextmenu', e => e.preventDefault());
