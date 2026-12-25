// 땅: 북쪽 돌산과 폭포, 가운데 들판, 서쪽 숲, 강, 남쪽 바다
import { T, V, C, S, U, R, PI, clamp, mix, sm, rng, noise, fbm, lam, cv, add, merge, paint, warp, bendGLSL, sun, hemi, ren, land } from './core.js';
import { NT, gcol, bladeG, leafTex, TREES, woodM, leafM, rockG } from './nature.js'; export { TREES, woodM, leafM, rockG }; export { windM } from './nature.js';

export const X0 = -66, X1 = 66, Z0 = -66, Z1 = 62, NX = 221, NZ = 215;
export const riverX = z => 21 + 4.6 * Math.sin(z * .055 + .6) + 1.6 * Math.sin(z * .14);
const terr = (v, s) => { const k = Math.floor(v / s), f = v / s - k; return s * (k + sm(.45, .85, f)); };
export function HF(x, z) { // 설계한 높이
  let h = 1.25 + (fbm(x * .035 + 3, z * .035 + 8) - .5) * 3.2; const camp = 1 - sm(7, 17, Math.hypot(x, z)); h = mix(h, 1.35 + (noise(x * .3, z * .3) - .5) * .1, camp); h = mix(h, 1.45, 1 - sm(3.6, 7.5, Math.hypot(x - 10.5, z))); h = mix(h, 1.25, 1 - sm(3.8, 8, Math.hypot(x - 9, z - 12)));
  const side = sm(43, 60, Math.abs(x + 1) + (noise(x * .08, z * .08) - .5) * 12); h += side * (9 + 7 * fbm(x * .06, z * .06));
  const mz = -z + (fbm(x * .05 + 40, z * .05) - .5) * 20 - 6 * sm(10, 0, Math.abs(x - 17)); if (mz > 26) h += terr((mz - 26) * (.5 + .16 * noise(x * .04 + 9, 2)), 4.6) * (.85 + .3 * noise(x * .11, z * .11)) + sm(47, 62, mz) * 9 * fbm(x * .1, z * .1 + 5);
  const b = sm(33, 53, z + (noise(x * .07, 3) - .5) * 7); h = mix(h, -3.2, b);
  const rx = riverX(z), d = Math.abs(x - rx), w = 3.3 + (z > 30 ? (z - 30) * .22 : 0) + 1.1 * noise(z * .1, 5) + (z < -24 ? 1.8 * sm(-24, -31, z) : 0), end = sm(-39, -33, z);
  h = mix(h, Math.min(h, -1.15), (1 - sm(w, w + 3.6, d)) * end); return h;
}
const HG = new Float32Array(NX * NZ), GX = i => X0 + (X1 - X0) * i / (NX - 1), GZ = j => Z0 + (Z1 - Z0) * j / (NZ - 1);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) HG[j * NX + i] = HF(GX(i), GZ(j));
export function hAt(x, z) { const u = clamp((x - X0) / (X1 - X0) * (NX - 1), 0, NX - 1.001), v = clamp((z - Z0) / (Z1 - Z0) * (NZ - 1), 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * NX + i; return f + g < 1 ? HG[k] + (HG[k + 1] - HG[k]) * f + (HG[k + NX] - HG[k]) * g : HG[k + NX + 1] + (HG[k + NX] - HG[k + NX + 1]) * (1 - f) + (HG[k + 1] - HG[k + NX + 1]) * (1 - g); }
land.h = hAt; export const slope = (x, z) => Math.hypot(hAt(x + .5, z) - hAt(x - .5, z), hAt(x, z + .5) - hAt(x, z - .5));
/* 종류별 비율: 풀, 모래, 바위, 흙 */
const GM = new Float32Array(NX * NZ * 4);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = GX(i), z = GZ(j), h = HG[j * NX + i], s = slope(x, z), n = noise(x * .22, z * .22), rock = clamp(sm(.62, 1.05, s + (n - .5) * .3) + sm(-29, -34, z) * sm(.35, .6, n) * .8), sand = clamp(Math.max(sm(.95, .35, h + (n - .5) * .5), sm(34, 38, z + n * 4))) * (1 - rock), dirt = clamp(Math.max(1 - sm(2.2, 4.6, Math.hypot(x, z) + n * 2), 1 - sm(.5, 1.5, Math.abs(z - 2 - 3 * Math.sin(x * .16)) + n) * 1) * (x > -1 && x < 17 || Math.hypot(x, z) < 6 ? 1 : 0)) * .8 * (1 - rock) * (1 - sand); GM.set([clamp(1 - rock - sand - dirt), sand, rock, dirt], (j * NX + i) * 4); }
export const kind = (x, z) => { const i = Math.round((x - X0) / (X1 - X0) * (NX - 1)), j = Math.round((z - Z0) / (Z1 - Z0) * (NZ - 1)), k = (clamp(j, 0, NZ - 1) * NX + clamp(i, 0, NX - 1)) * 4; if (hAt(x, z) < -.03) return 'water'; const g = GM.subarray(k, k + 4); return g[2] > .5 ? 'rock' : g[1] > .5 ? 'sand' : 'grass'; };
const HT = (() => { const d = new Uint16Array(NX * NZ * 4); for (let i = 0; i < NX * NZ; i++) { d[i * 4] = T.DataUtils.toHalfFloat(HG[i]); d[i * 4 + 1] = T.DataUtils.toHalfFloat(GM[i * 4]); d[i * 4 + 2] = T.DataUtils.toHalfFloat(GM[i * 4 + 1]); d[i * 4 + 3] = T.DataUtils.toHalfFloat(GM[i * 4 + 3]); } const t = new T.DataTexture(d, NX, NZ, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
U.ht = { value: HT };
const box = `vec2 huv(vec2 p){return (vec2((p.x-(${X0}.))/${X1 - X0}.*${NX - 1}.,(p.y-(${Z0}.))/${Z1 - Z0}.*${NZ - 1}.)+.5)/vec2(${NX}.,${NZ}.);}`;

/* ---------- 땅 ---------- */
export const ground = (() => {
  const g = new T.BufferGeometry(), p = new Float32Array(NX * NZ * 3), ix = new Uint32Array((NX - 1) * (NZ - 1) * 6); let k = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) p.set([GX(i), HG[j * NX + i], GZ(j)], (j * NX + i) * 3);
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; ix.set([a, a + NX, a + 1, a + 1, a + NX, a + NX + 1], k); k += 6; }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('sp', new T.BufferAttribute(GM, 4)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals();
  const m = lam('#fff'); m.onBeforeCompile = s => { Object.assign(s.uniforms, { nt: U.nt });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 sp; varying vec4 vS; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=sp; vW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vS; varying vec3 vW;' + gcol)
      .replace('#include <color_fragment>', `vec3 n1=texture2D(nt,vW.xz*.11).rgb,n2=texture2D(nt,vW.xz*.4).rgb, r1=texture2D(nt,vec2(vW.x+vW.z*.6,vW.y*1.5)*.09).rgb, r2=texture2D(nt,vec2(vW.x-vW.z*.6,vW.y*1.3)*.33).rgb; vec4 w=vS; w.r+=(n1.g-.5)*.5*step(.02,w.r)*step(w.r,.98); w.g+=(n1.r-.5)*.3*step(.02,w.g); w=max(w,0.); w=pow(w,vec4(2.2)); w/=dot(w,vec4(1.))+1e-4;
        vec3 cg=grassCol(vW.xz), cs=mix(vec3(.72,.57,.36),vec3(.86,.74,.52),n1.r)*(.9+.2*n2.b); cs*=mix(.62,1.,smoothstep(-.1,.5,vW.y));
        float st=smoothstep(.35,.65,sin(vW.y*2.2+r1.r*7.)*.5+.5); vec3 cr=mix(vec3(.2,.175,.155),vec3(.47,.42,.35),r1.g*.7+st*.4)*(.72+.5*r2.r); cr=mix(cr,vec3(.16,.27,.06),smoothstep(.55,.85,r1.b*.6+n1.r*.5)*.7);
        vec3 cd=mix(vec3(.43,.29,.16),vec3(.56,.4,.23),n1.g)*(.85+.3*n2.b);
        diffuseColor.rgb=cg*w.r+cs*w.g+cr*w.b+cd*w.a;`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n{ vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,fn,clamp(vS.b,0.,1.)*.75)); }`); };
  const o = new T.Mesh(g, m); o.receiveShadow = true; S.add(o); return o;
})();

/* 땅 모양 바꾸기: f(x, z, 높이, [풀,모래,바위,흙]) → 새 높이 */
export const keep = (cx, cz, r) => { const m = new Map(), k = (x, z) => x.toFixed(2) + ',' + z.toFixed(2); sculpt(cx, cz, r, (x, z, h, g) => { m.set(k(x, z), [h, ...g]); return h; }); return () => sculpt(cx, cz, r, (x, z, h, g) => { const q = m.get(k(x, z)); for (let i = 0; i < 4; i++) g[i] = q[i + 1]; return q[0]; }); };
export function sculpt(cx, cz, r, f) { const g = [0, 0, 0, 0], P = ground.geometry.attributes.position, D = HT.image.data; for (let j = 0; j < NZ; j++) { const z = GZ(j); if (Math.abs(z - cz) > r) continue; for (let i = 0; i < NX; i++) { const x = GX(i); if (Math.abs(x - cx) > r) continue; const k = j * NX + i; for (let q = 0; q < 4; q++) g[q] = GM[k * 4 + q]; const h = f(x, z, HG[k], g); HG[k] = h; P.setY(k, h); for (let q = 0; q < 4; q++) GM[k * 4 + q] = g[q]; D[k * 4] = T.DataUtils.toHalfFloat(h); D[k * 4 + 1] = T.DataUtils.toHalfFloat(g[0]); D[k * 4 + 2] = T.DataUtils.toHalfFloat(g[1]); D[k * 4 + 3] = T.DataUtils.toHalfFloat(g[3]); } } P.needsUpdate = ground.geometry.attributes.sp.needsUpdate = HT.needsUpdate = true; ground.geometry.computeVertexNormals(); }

/* ---------- 하늘 ---------- */
export const sky = (() => {
  const m = new T.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { ...U }, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 sky0,sky1,sunDir,sunCol; uniform float time,spc; uniform sampler2D nt; void main(){ vec3 v=normalize(d); float h=v.y+.16; vec3 c=mix(sky1,sky0,smoothstep(0.,.62,h)); vec2 q=v.xz/(h+.12); float n=texture2D(nt,q*.055+time*.0009).r*.6+texture2D(nt,q*.16-time*.0007).g*.4; float cl=smoothstep(.5,.72,n)*smoothstep(.0,.16,h)*(1.-spc); c=mix(c,mix(sky1,vec3(1.),.75)*mix(.86,1.08,smoothstep(.5,.85,n)),cl*.85); float s=max(dot(v,sunDir),0.); c+=sunCol*(pow(s,700.)*3.+pow(s,14.)*.16*(1.-spc)); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(new T.SphereGeometry(1, 48, 24), m); o.frustumCulled = false; o.renderOrder = -10; S.add(o); return o;
})();

/* ---------- 물 ---------- */
export const water = (() => {
  const g = new T.PlaneGeometry(260, 230, 100, 90).rotateX(-PI / 2).translate(0, 0, 30);
  const m = new T.ShaderMaterial({ transparent: true, uniforms: { ...U, fogColor: { value: S.fog.color }, fn: { value: new T.Vector2(40, 120) } },
    vertexShader: `varying vec3 w; varying float fz; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; ${bendGLSL} fz=-mvPosition.z; gl_Position=projectionMatrix*mvPosition; }`,
    fragmentShader: `varying vec3 w; varying float fz; uniform sampler2D nt,ht; uniform float time; uniform vec3 sunDir,sunCol,sky0,sky1,fogColor; uniform vec2 fn; ${box}
      void main(){ float sea=smoothstep(30.,46.,w.z), dp=-texture2D(ht,huv(w.xz)).r; if(w.z>${Z1}.||abs(w.x)>${X1}.)dp=3.2; if(dp<-.06) discard; vec2 fl=mix(vec2(0.,1.15),vec2(.12,-.3),sea);
      vec2 a=w.xz*.13-fl*time*.055*vec2(1.,1.), b=w.xz*.29-fl*time*.09+vec2(time*.012,0.); vec3 n1=texture2D(nt,a).rgb,n2=texture2D(nt,b).rgb; vec2 e=vec2(n1.r+n2.g-1.,n1.g+n2.r-1.); vec3 N=normalize(vec3(e.x*.55,1.,e.y*.55)); vec3 E=normalize(cameraPosition-w);
      float D=clamp(dp+e.x*.1,0.,4.); vec3 c=mix(vec3(.2,.5,.42),vec3(.035,.24,.33),smoothstep(.05,1.5,D)); c=mix(c,vec3(.02,.16,.3),smoothstep(1.3,3.2,D)); float f=.04+.75*pow(1.-max(dot(N,E),0.),4.); vec3 lt=sunCol*.35+sky1*.6; c=c*lt*1.35; c=mix(c,mix(sky1,sky0,.45),f*.8);
      float sp=pow(max(dot(reflect(-sunDir,N),E),0.),90.); c+=sunCol*sp*.9; float wv=.5+.5*sin(dp*9.-time*1.4+n1.r*7.); float fo=smoothstep(.2,.02,dp-.05*n2.r)*(.35+.65*wv)+smoothstep(.7,.9,n1.g*.55+n2.r*.5)*smoothstep(.9,.25,dp)*.55*(1.-sea); fo+=sea*smoothstep(.93,1.,wv*(.7+.5*n2.g))*smoothstep(1.4,.3,dp); c=mix(c,vec3(1.)*lt*1.5,clamp(fo,0.,1.)*.85);
      float al=mix(.42,.93,smoothstep(.03,1.1,D)); al=max(al,fo*.9)*smoothstep(-.06,.02,dp); c=mix(c,fogColor,smoothstep(fn.x,fn.y,fz)); gl_FragColor=vec4(c,al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(g, m); o.renderOrder = 2; o.frustumCulled = false; S.add(o); return o;
})();

/* ---------- 풀: 걷는 사람 둘레에서만 돌려 쓴다(땅 모양 그림을 읽어 붙는다) ---------- */
const RAD = 27;
function field(geo, n, seed, vs, fs, extra = {}) {
  const r = rng(seed), o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set([r() * RAD * 2, r() * RAD * 2, r() * 6.283, .7 + r() * .6], i * 4); geo.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); geo.instanceCount = n;
  const m = new T.ShaderMaterial({ side: 2, uniforms: { ...U, fogColor: { value: S.fog.color }, fn: { value: new T.Vector2(40, 120) }, amb: { value: C('#fff') }, ...extra },
    vertexShader: `attribute vec4 o; attribute float t; varying float vt,fz,sh; varying vec3 vc; varying vec2 wp; varying vec4 vo; uniform vec3 me; uniform vec4 clear; uniform float time; uniform sampler2D ht; ${box} ${gcol}
      void main(){ vec2 c=me.xz+vec2(0.,-9.), p=mod(o.xy-c,${(RAD * 2).toFixed(1)})-${RAD.toFixed(1)}+c; vec4 h=texture2D(ht,huv(p)); float s=o.w*smoothstep(${RAD.toFixed(1)},${(RAD - 6).toFixed(1)},length(p-c)); ${vs} s*=smoothstep(clear.z,clear.z+.5,length(p-clear.xy)); if(abs(p.x)>62.||p.y<-62.)s=0.; vec3 q=position*s; float cs=cos(o.z),sn=sin(o.z); q.xz=mat2(cs,-sn,sn,cs)*q.xz;
      vec2 pw=p-me.xz; float pl=length(pw); q.xz+=pw/(pl+.01)*t*t*.38*smoothstep(.85,.1,pl); q.y*=1.-.55*t*smoothstep(.7,.1,pl); float g=sin(time*1.5+p.x*.35+p.y*.22)+.5*sin(time*3.1+p.x*.9); q.x+=g*.055*t*t; q.z+=g*.03*t*t; vec4 wpos=vec4(p.x+q.x,h.r+q.y-.02,p.y+q.z,1.); wp=p; vt=t; vo=o; vc=grassCol(p); vec4 mvPosition=viewMatrix*wpos; ${bendGLSL} fz=-mvPosition.z; gl_Position=projectionMatrix*mvPosition; if(s<.05) gl_Position=vec4(2.,2.,2.,0.); }`,
    fragmentShader: `varying float vt,fz; varying vec3 vc; varying vec2 wp; varying vec4 vo; uniform vec3 sunCol,sky1,fogColor,amb; uniform vec2 fn; void main(){ vec3 c; ${fs} c*=(sunCol*.62+sky1*.42); c=mix(c,fogColor,smoothstep(fn.x,fn.y,fz)); gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const q = new T.Mesh(geo, m); q.frustumCulled = false; S.add(q); return q;
}
export const grass = field(bladeG(6, .34, .021, .2), 9000, 11, 's*=step(.45,h.g)*step(fract(o.z*7.),h.g*1.1);', 'c=vc*mix(.72,1.75,vt);');
export const flowers = (() => { const gs = []; const st = bladeG(1, .3, .008, 0); const p = [...st.attributes.position.array], t = [...st.attributes.t.array], ix = [...st.index.array], tip = [p[12], p[13], p[14]]; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, b = p.length / 3, c = Math.cos(a), s = Math.sin(a), w = .034; p.push(tip[0], tip[1], tip[2], tip[0] + c * .055 - s * w, tip[1] + .022, tip[2] + s * .055 + c * w, tip[0] + c * .085, tip[1] + .015, tip[2] + s * .085, tip[0] + c * .055 + s * w, tip[1] + .022, tip[2] + s * .055 - c * w); t.push(1.4, 2, 2, 2); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('t', new T.BufferAttribute(new Float32Array(t.map(v => v > 1 ? 1 + (v - 1) * .1 : v)), 1)); g.setIndex(ix);
  return field(g, 420, 23, 'float cl=texture2D(nt,p*.03+.3).b; s*=step(.8,h.g)*smoothstep(.45,.6,cl)*1.15;', 'float k=fract(vo.z*3.7); vec3 f=k<.4?vec3(1.):k<.7?vec3(1.,.78,.1):vec3(.86,.45,.85); c=vt>1.02?mix(vec3(1.,.62,.05),f,smoothstep(1.03,1.08,vt)):vc*1.2;'); })();

/* ---------- 나무 ---------- */
export const trees = []; const free = (x, z, r) => trees.every(t => Math.hypot(t.x - x, t.z - z) > r + t.cr);
{ const r = rng(42); let guard = 0; const spot = (n, fx, fz, ks, gap) => { let c = 0; while (c < n && guard++ < 60000) { const x = fx(), z = fz(), h = hAt(x, z); if (h < .9 || slope(x, z) > .8 || Math.hypot(x, z) < 9 || Math.abs(x - riverX(z)) < 7.2 || z > 33 || (x > -2 && x < 19 && z > -5 && z < 17) || !free(x, z, gap)) continue; const k = ks[Math.floor(r() * ks.length)], s = .85 + r() * .45; trees.push({ x, z, y: h, k, s, ry: r() * 7, cr: gap, r: TREES[k].r * s, hp: 5, on: 1 }); c++; } };
  spot(78, () => -40 + r() * 28, () => -26 + r() * 56, [0, 0, 1, 2], 1.5); spot(26, () => -44 + r() * 90, () => -34 + r() * 12, [2, 3, 3], 1.4); spot(26, () => 28 + r() * 22, () => -24 + r() * 54, [0, 1, 2], 2); spot(8, () => -9 + r() * 20, () => -24 + r() * 50, [0, 1], 3); spot(22, () => (r() < .5 ? -1 : 1) * (45 + r() * 12), () => -40 + r() * 70, [2, 3], 1.6); }
const tm = TREES.map((t, k) => { const l = trees.filter(q => q.k == k), a = new T.InstancedMesh(t.t, woodM, l.length), b = new T.InstancedMesh(t.l, leafM[t.m == leafTex ? 0 : 1], l.length); l.forEach((q, i) => { q.i = i; }); for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m); } b.receiveShadow = false; return [a, b]; });
const O = new T.Object3D(), fr = new T.Frustum(), fm = new T.Matrix4(), sp0 = new T.Sphere(V(), 1); trees.forEach(t => t.m = new T.Matrix4());
export function cull(cam) { fr.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const n = tm.map(() => 0); for (const t of trees) { sp0.center.set(t.x, t.y + 3, t.z); sp0.radius = 7.5; t.i = -1; if (!t.on || !fr.intersectsSphere(sp0)) continue; t.i = n[t.k]++; for (const m of tm[t.k]) m.setMatrixAt(t.i, t.m); } tm.forEach((p, k) => p.forEach(m => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; })); }
export function setTree(t) { O.position.set(t.x, t.y - .05, t.z); O.rotation.set(t.sx || 0, t.ry, t.sz || 0); O.scale.setScalar(t.on ? t.s : .0001); O.updateMatrix(); t.m.copy(O.matrix); if (t.i >= 0) for (const m of tm[t.k]) { m.setMatrixAt(t.i, O.matrix); m.instanceMatrix.needsUpdate = true; } }
trees.forEach(setTree);

/* ---------- 바위와 자갈 ---------- */
export const rocks = []; { const r = rng(77); const ms = [0, 1, 2].map(i => { const m = new T.InstancedMesh(rockG(i, .8, i ? 1 : 2), lam('#fff', { vertexColors: true, flatShading: true }), 60); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; S.add(m); return m; }); const put = (x, z, s, k = Math.floor(r() * 3)) => { const m = ms[k]; if (m.count >= 60 || slope(x, z) > .9) return; O.position.set(x, hAt(x, z) + s * .12, z); O.rotation.set(r() * .4, r() * 7, r() * .4); O.scale.set(s * (.85 + r() * .4), s, s * (.85 + r() * .4)); O.updateMatrix(); m.setMatrixAt(m.count++, O.matrix); if (s > .45) rocks.push({ x, z, r: s * .95 }); };
  for (let i = 0; i < 46; i++) { const x = -42 + r() * 84, z = -27 - r() * 12; if (Math.abs(x - riverX(z)) > 6 && free(x, z, .6)) put(x, z, .4 + r() * r() * 1.9); } for (let i = 0; i < 44; i++) { const z = -30 + r() * 64, d = (r() < .5 ? -1 : 1) * (3.6 + r() * 2.4); put(riverX(z) + d, z, .16 + r() * r() * .75); } for (let i = 0; i < 16; i++) { const x = -40 + r() * 80, z = 38 + r() * 8; put(x, z, .3 + r() * 1); } ms.forEach(m => m.instanceMatrix.needsUpdate = true);
  const pb = new T.InstancedMesh(rockG(9, .55, 1, '#8a8378', '#d8d0c0'), lam('#fff', { vertexColors: true }), 900), c = C(); pb.receiveShadow = true; pb.frustumCulled = false; for (let i = 0; i < 900; i++) { const z = -32 + r() * 68, d = (r() < .5 ? -1 : 1) * (2.6 + r() * 2.6), x = riverX(z) + d, s = .05 + r() * .12; O.position.set(x, hAt(x, z) + s * .2, z); O.rotation.set(0, r() * 7, 0); O.scale.setScalar(s); O.updateMatrix(); pb.setMatrixAt(i, O.matrix); pb.setColorAt(i, c.set(['#fff', '#d9c7b0', '#b9bfc4', '#e8dccb'][Math.floor(r() * 4)])); } S.add(pb); }

/* ---------- 폭포 ---------- */
export const fall = (() => { const z = -33.6, x = riverX(-34), top = Math.max(7, hAt(x, -41)), g = new T.PlaneGeometry(3.6, 1, 10, 24), G = new T.Group(); warp(g, (a, b) => { const t = .5 - b, y = mix(top + .3, -.3, t); let zz = -44; while (zz < z && hAt(x + a, zz) > y - .05) zz += .15; return [a * (1 + t * .25), y, zz - z + .25 + Math.sin(t * 3) * .25]; });
  const m = new T.ShaderMaterial({ transparent: true, side: 2, depthWrite: false, uniforms: { ...U, fogColor: { value: S.fog.color }, fn: { value: new T.Vector2(40, 120) } }, vertexShader: `varying vec2 q; varying float fz; void main(){ q=uv; vec4 mvPosition=modelViewMatrix*vec4(position,1.); ${bendGLSL} fz=-mvPosition.z; gl_Position=projectionMatrix*mvPosition; }`, fragmentShader: `varying vec2 q; varying float fz; uniform sampler2D nt; uniform float time; uniform vec3 sunCol,sky1,fogColor; uniform vec2 fn; void main(){ float a=texture2D(nt,vec2(q.x*.9,q.y*.35+time*.34)).g, b=texture2D(nt,vec2(q.x*1.9+.3,q.y*.7+time*.55)).b; float k=smoothstep(.25,.8,a*.6+b*.5); vec3 c=mix(vec3(.45,.72,.8),vec3(1.),k)*(sunCol*.4+sky1*.6)*1.2; float e=smoothstep(0.,.14,q.x)*smoothstep(1.,.86,q.x); c=mix(c,fogColor,smoothstep(fn.x,fn.y,fz)); gl_FragColor=vec4(c,(.55+.45*k)*e);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(g, m); o.position.set(x, 0, z); o.renderOrder = 3; S.add(o); return { x, z, top }; })();

/* ---------- 하루: 0 새벽 ~ .5 한낮 ~ 1 밤 ---------- */
const TK = [[0, '#ffb27a', 1.2, '#5a86b8', '#ffd9b8', '#a9b8d8', .8, 12], [.18, '#ffe0b0', 2.6, '#4c9ede', '#e2eef0', '#cfe2f5', 1.3, 30], [.5, '#fff2da', 3.3, '#3f97dc', '#cdeaf4', '#d2e9ff', 1.5, 58], [.72, '#ffc27a', 2.8, '#5487c0', '#ffd2a0', '#e8cfc0', 1.15, 22], [.84, '#ff8a5a', 1.3, '#3a4f8e', '#f49a78', '#9a8ab8', .75, 8], [.93, '#8fa8e8', .75, '#0d1a3e', '#2b3d6e', '#5c74b8', .55, 38], [1, '#8fa8e8', .75, '#0a1433', '#22315e', '#5c74b8', .5, 46]];
export let hour = .4; const a1 = C(), a2 = C(); export function setTime(t, me) { hour = t; let i = 0; while (i < TK.length - 2 && TK[i + 1][0] < t) i++; const A = TK[i], B = TK[i + 1], k = clamp((t - A[0]) / (B[0] - A[0])), L = (n, o) => o.copy(a1.set(A[n])).lerp(a2.set(B[n]), k); L(1, sun.color); sun.intensity = mix(A[2], B[2], k); L(3, U.sky0.value); L(4, U.sky1.value); L(5, hemi.color); hemi.intensity = mix(A[6], B[6], k); const el = mix(A[7], B[7], k) * PI / 180, az = -2.35 + t * 1.5; U.sunDir.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), -Math.sin(az) * Math.cos(el) * .6 + .25).normalize(); U.sunCol.value.copy(sun.color).multiplyScalar(sun.intensity / 3.2); S.fog.color.copy(U.sky1.value); hemi.groundColor.set('#7d8a52').multiplyScalar(mix(.5, 1, clamp(sun.intensity / 3))); sun.position.copy(me).addScaledVector(U.sunDir.value, 45); sun.target.position.copy(me); }
