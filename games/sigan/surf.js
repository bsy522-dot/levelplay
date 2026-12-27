// 겉면: 나무결·돌·흙·모래·회벽·풀·천·쇠·종이 무늬를 코드로 그려, 물체 자리에서 세 방향으로 붙인다(UV 가 없어도 늘어나지 않음).
// 같이: 바닥에 닿는 곳 그늘(AO), 테두리 빛(rim). 장면을 지은 뒤 dress(S) 한 번이면 모든 재질에 붙는다.
import { T, C } from './base.js';

/* ---------- 이어 붙여도 이음매가 없는 잡음 ---------- */
const hs = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, px, py, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), mx = q => ((q % px) + px) % px, my = q => ((q % py) + py) % py, x0 = mx(xi), x1 = mx(xi + 1), y0 = my(yi), y1 = my(yi + 1), a = hs(x0, y0, s), b = hs(x1, y0, s), c = hs(x0, y1, s), d = hs(x1, y1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fb = (u, v, px, py, s, o = 4) => { let t = 0, a = .5, n = 0, f = 1; for (let i = 0; i < o; i++) { t += a * vn(u * px * f, v * py * f, px * f, py * f, s + i * 31); n += a; a *= .5; f *= 2; } return t / n; };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const fr = x => x - Math.floor(x);

/* 무늬마다: 한 장이 덮는 크기(m, 결 방향·가로 방향), 색 흔들림 A, 높낮이 B(m), 거칠기 흔들림 R, 그리는 법 f(u,v) → [색, 높이, 거칠기] (0~1, 가운데 .5) */
const K = {
  wood: { S: [1.1, .28], A: .55, B: .0035, R: .3, n: 512, f: (u, v) => { const w = fb(u, v, 3, 2, 1, 4), ring = fr(v * 9 + w * 2.4 + fb(u, v, 2, 3, 7, 3) * .9), late = sm(.62, .9, ring) * (1 - sm(.93, 1, ring)), fib = fb(u, v, 3, 90, 3, 3), knot = sm(.78, .86, fb(u, v, 2, 2, 9, 2)); return [.66 - late * .42 + (fib - .5) * .28 + (w - .5) * .3 - knot * .25, .72 - late * .5 + (fib - .5) * .45 - knot * .3, .5 + (fib - .5) * .4 + late * .2]; } },
  stone: { S: [1.4, 1.4], A: .42, B: .006, R: .25, n: 512, f: (u, v) => { const b = fb(u, v, 4, 4, 11, 5), gr = fb(u, v, 48, 48, 13, 2), sp = fb(u, v, 12, 12, 15, 3); return [.5 + (b - .5) * .6 + (gr - .5) * .6 + (sp - .5) * .35, .5 + (gr - .5) * .8 + (b - .5) * .4, .5 + (gr - .5) * .5]; } },
  earth: { S: [2.4, 2.4], A: .45, B: .01, R: .15, n: 512, f: (u, v) => { const b = fb(u, v, 3, 3, 21, 5), pb = sm(.64, .74, fb(u, v, 28, 28, 23, 2)), gr = fb(u, v, 64, 64, 25, 2); return [.5 + (b - .5) * .75 + pb * .22 + (gr - .5) * .4, .45 + (b - .5) * .4 + pb * .5 + (gr - .5) * .25, .55 - pb * .2]; } },
  sand: { S: [1.6, 1.6], A: .32, B: .006, R: .1, n: 256, f: (u, v) => { const sp = fb(u, v, 96, 96, 31, 2), w = fb(u, v, 3, 3, 33, 3), rp = Math.sin((v + w * .22) * Math.PI * 2 * 7); return [.5 + (sp - .5) * .7 + rp * .07 + (w - .5) * .4, .5 + rp * .35 + (sp - .5) * .3, .5]; } },
  plaster: { S: [1.8, 1.8], A: .2, B: .002, R: .2, n: 256, f: (u, v) => { const b = fb(u, v, 2, 2, 41, 5), st = fb(u, v, 64, 64, 43, 2); return [.5 + (b - .5) * .55 + (st - .5) * .3, .5 + (st - .5) * .9, .5 + (b - .5) * .4]; } },
  grass: { S: [.9, .9], A: .6, B: .006, R: .15, n: 256, f: (u, v) => { const bl = fb(u, v, 64, 14, 51, 2), cl = fb(u, v, 4, 4, 53, 4), dry = sm(.62, .75, fb(u, v, 6, 6, 55, 3)); return [.5 + (bl - .5) * 1.1 + (cl - .5) * .6 + dry * .3, .5 + (bl - .5) * .9, .55 + dry * .2]; } },
  fabric: { S: [.07, .07], A: .3, B: .0012, R: .15, n: 256, f: (u, v) => { const N = 24, x = u * N, y = v * N, o = (Math.floor(x) + Math.floor(y)) & 1, sx = Math.sin(fr(x) * Math.PI), sy = Math.sin(fr(y) * Math.PI), h = o ? sx * .8 + sy * .2 : sy * .8 + sx * .2, dy = fb(u, v, 3, 3, 61, 3); return [.5 + (h - .5) * .45 + (dy - .5) * .5, h, .5 + (h - .5) * .3]; } },
  metal: { S: [.6, .6], A: .3, B: .0008, R: .55, n: 256, f: (u, v) => { const br = fb(u, v, 2, 120, 71, 2), pa = fb(u, v, 5, 5, 73, 4), sc = 1 - sm(.0, .012, Math.abs(fb(u, v, 8, 8, 75, 3) - .5)); return [.5 + (pa - .5) * .7 + (br - .5) * .3 + sc * .2, .5 + (br - .5) * .8 - sc * .4, .45 + (pa - .5) * 1.1 + (br - .5) * .3 - sc * .3]; } },
  paper: { S: [.35, .35], A: .14, B: .0008, R: .1, n: 256, f: (u, v) => { const f1 = fb(u, v, 22, 22, 81, 3), f2 = fb(u, v, 90, 90, 83, 2); return [.5 + (f1 - .5) * .7 + (f2 - .5) * .4, .5 + (f2 - .5), .5]; } },
};
const TX = {}, one = (() => { const t = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; t.keep = 1; return t; })();
const texOf = k => { if (TX[k]) return TX[k]; const q = K[k], n = q.n, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = q.f(i / n, j / n), o = (j * n + i) * 4; for (let c = 0; c < 3; c++) d[o + c] = Math.max(0, Math.min(255, r[c] * 255)); d[o + 3] = 255; } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.keep = 1; return (TX[k] = t); };

/* 온 장면이 같이 쓰는 값: 바닥 높이·바닥 그늘 세기·테두리 빛 색 */
export const GU = { gy: { value: 0 }, ao: { value: .4 }, rim: { value: C('#000') } };

const VS = ['#include <begin_vertex>', `#include <begin_vertex>
 { vec4 tp = vec4(position, 1.); vec3 tn = normal;
 #ifdef USE_INSTANCING
  tp = instanceMatrix * tp; tn = mat3(instanceMatrix) * tn;
 #endif
 vTP = tp.xyz; vTN = tn; vec4 tw = modelMatrix * tp; vWY = tw.y; vWNy = normalize(mat3(modelMatrix) * tn).y; }`];
const FS = [
  ['#include <map_fragment>', `#include <map_fragment>
 vec3 tq = vTP, tn3 = abs(normalize(vTN)); if (tAx > 1.5) { tq = tq.zyx; tn3 = tn3.zyx; } else if (tAx > .5) { tq = tq.yxz; tn3 = tn3.yxz; }
 vec3 tw3 = pow(tn3, vec3(4.)); tw3 /= tw3.x + tw3.y + tw3.z;
 vec4 tx = texture2D(tD, tq.zy * tS) * tw3.x + texture2D(tD, tq.xz * tS) * tw3.y + texture2D(tD, tq.xy * tS) * tw3.z;
 diffuseColor.rgb *= 1. + (tx.r - .5) * 2. * tA;
 float tao = mix(1., mix(1. - gAO, 1., smoothstep(gY, gY + .3, vWY)), 1. - smoothstep(.55, .85, vWNy)); diffuseColor.rgb *= tao;`],
  ['#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (tx.b - .5) * tR, .04, 1.);'],
  ['#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(tx.g), hy = dFdy(tx.g); vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1); vec3 gr = sign(det) * (hx * r1 + hy * r2); normal = normalize(abs(det) * normal - gr * tB); }`],
  ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += gRim * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * diffuseColor.rgb;'],
];
function obc(sh) { Object.assign(sh.uniforms, this.userData.tu); sh.vertexShader = 'varying vec3 vTP; varying vec3 vTN; varying float vWY; varying float vWNy;\n' + sh.vertexShader.replace(...VS); let f = 'uniform sampler2D tD; uniform vec2 tS; uniform float tA, tB, tR, tAx, gY, gAO; uniform vec3 gRim; varying vec3 vTP; varying vec3 vTN; varying float vWY; varying float vWNy;\n' + sh.fragmentShader; for (const [a, b] of FS) f = f.replace(a, b); sh.fragmentShader = f; }
const key = () => 'sigan-surf-1';
const patch = (m, k, ax = 0) => { const q = K[k]; m.userData.tu = { tD: { value: q ? texOf(k) : one }, tS: { value: new T.Vector2(...(q ? q.S : [1, 1]).map(s => 1 / s)) }, tA: { value: q ? q.A * (m.userData.ta ?? 1) : 0 }, tB: { value: q ? q.B : 0 }, tR: { value: q ? q.R : 0 }, tAx: { value: ax }, gY: GU.gy, gAO: GU.ao, gRim: GU.rim }; m.onBeforeCompile = obc; m.customProgramCacheKey = key; m.userData.sk = k; m.needsUpdate = true; return m; };

/* 색·거칠기로 무엇인지 어림한다. 재질에 userData.tx 를 적으면 그것을 쓴다('none' 은 무늬 없이 빛만) */
const hsl = {};
export const kindOf = m => { const u = m.userData; if (u.tx) return u.tx; if (m.transparent || m.opacity < 1 || m.map || m.alphaMap) return 'none'; if (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > .6 && m.emissiveIntensity > .3) return 'none'; if (m.metalness >= .5) return 'metal'; if (m.roughness < .3) return 'none'; m.color.getHSL(hsl, T.SRGBColorSpace); const h = hsl.h * 360, s = hsl.s, l = hsl.l; if (m.vertexColors && l > .9) return 'earth'; if (s < .1) return l > .8 ? 'plaster' : 'stone'; if (h >= 14 && h <= 50) return l < .48 ? 'wood' : l < .76 ? 'stone' : 'plaster'; if (h > 60 && h < 165) return s > .18 ? 'grass' : 'stone'; return s > .28 ? 'fabric' : 'plaster'; };
const longAx = g => { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, x = b.max.x - b.min.x, y = b.max.y - b.min.y, z = b.max.z - b.min.z; return y > x * 1.3 && y > z * 1.3 ? 1 : z > x * 1.3 ? 2 : 0; };
export { longAx };
const VAR = new WeakMap();
const fit = (m, o) => { if (!m || !m.isMeshStandardMaterial) return m; /* 사람 몸·옷·머리카락처럼 제 그림자 셰이더를 가진 재질은 건드리지 않는다 */ if (!m.userData.tu && Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return m; if (m.userData.tu) { if (m.userData.sk == 'wood' && !m.userData.vr) { const ax = o.userData.ax ?? longAx(o.geometry); if (ax) { let v = VAR.get(m); if (!v) VAR.set(m, v = {}); if (!v[ax]) { const c = m.clone(); c.keep = m.keep; c.userData = { vr: 1, ta: m.userData.ta }; v[ax] = patch(c, 'wood', ax); } return v[ax]; } } return m; } return patch(m, kindOf(m)); };
export const dress = root => { root.traverse(o => { if (!o.isMesh || o.userData.notx) return; o.material = Array.isArray(o.material) ? o.material.map(m => fit(m, o)) : fit(o.material, o); }); };
/* 장면마다: 바닥 높이·그늘 세기·테두리 빛 */
export const surfLook = (sky, k = .28, gy = 0, ao = .4) => { GU.rim.value.set(sky).multiplyScalar(k); GU.gy.value = gy; GU.ao.value = ao; };
