// 도장: 미리 그린 한 바퀴 그림(햇빛 드는 나무 도장)을 방 모양 상자에 입히고, 매트는 따로 그려 그림자와 닿은 그늘을 받는다
import { T, V, C, S, cam, ren, sun, hemi, add, PI, UM, clamp, U } from './base.js';
import { post } from './post.js';
const TOP = 80 * PI / 180, BOT = -34 * PI / 180, EY = 1.36 * UM, RX = 8.6 * UM, RZ = 7.8 * UM, RH = 5.2 * UM, MT = 6 * UM;
export const room = new T.Group(); room.rotation.y = -PI / 2; S.add(room);   // 태극기 있는 벽이 옆에서 볼 때 뒤에 오게
S.fog = null; S.background = C('#241a12');
const un = { map: { value: null }, lin: { value: 1 }, ex: { value: 1 }, dim: { value: 1 }, tint: { value: V(1, 1, 1) } }, DEC = 'vec3 dec(vec3 v){ v=pow(v,vec3(2.2)); return v/max(vec3(.004),1.-v); }';
const wallM = new T.ShaderMaterial({ uniforms: un, side: 1, toneMapped: false, vertexShader: `varying vec3 d,q; void main(){ q=position; d=position-vec3(0.,${EY.toFixed(5)},0.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float lin,ex,dim; varying vec3 d,q; ${DEC} vec3 aces(vec3 c){ mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c=A*(c*ex/.6); c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(B*c,0.,1.); }
  void main(){ if(q.y<.002&&max(abs(q.x),abs(q.z))<${(MT - .004).toFixed(4)}) discard; vec3 n=normalize(d); vec2 u=vec2(atan(n.x,-n.z)/6.2831853+.5,(asin(n.y)-(${BOT.toFixed(6)}))/${(TOP - BOT).toFixed(6)}); vec2 gx=dFdx(u),gy=dFdy(u); if(abs(gx.x)>.5) gx.x=0.; if(abs(gy.x)>.5) gy.x=0.; vec3 k=dec(textureGrad(map,clamp(u,vec2(0.),vec2(1.,.999)),gx,gy).rgb)*dim*tint; if(dim<.9){ float hot=max(k.r,max(k.g,k.b)); if(hot>.9&&n.y<.42) k=mix(k,vec3(.05,.07,.13)*(1.+n.y),smoothstep(.9,1.4,hot)*step(n.y,.40)); } if(lin<.5){ k=aces(k); k=pow(k,vec3(1./2.2)); } gl_FragColor=vec4(k,1.); }` });
{ const g = new T.BoxGeometry(RX * 2, RH, RZ * 2); g.translate(0, RH / 2, 0); const m = new T.Mesh(g, wallM); m.frustumCulled = false; m.renderOrder = -5; room.add(m); }

/* 매트: 1m 짜리 조각, 볏짚 결. 밝기는 미리 그린 것, 그림자는 그 자리에서 */
export const spots = { value: Array.from({ length: 22 }, () => new T.Vector4(0, 9, 0, .1)) };   // x, 높이, z, 굵기
const matU = { irr: { value: null }, eve: { value: 0 }, spots, lin: un.lin, ga: { value: new T.Color().setRGB(.36, .39, .19) }, gb: { value: new T.Color().setRGB(.17, .25, .15) } };
const matM = new T.MeshLambertMaterial({ color: '#fff' }); matM.onBeforeCompile = s => { Object.assign(s.uniforms, matU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lp,wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=position; wp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 lp,wp; uniform sampler2D irr; uniform float eve; uniform vec4 spots[22]; uniform vec3 ga,gb; uniform float half_; float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); } ${DEC}`).replace('uniform float half_;', '').replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
    .replace('#include <opaque_fragment>', `
    vec2 m=lp.xz/${UM.toFixed(6)}, c=floor(m), f=fract(m); float r=max(abs(c.x+.5),abs(c.y+.5)); vec3 a=r<4.?ga:gb; float h=hh(c); a*=.95+.10*h; bool fl=mod(c.x+c.y,2.)>.5; vec2 q=fl?m.yx:m;
    float rg=q.x*190., w=fwidth(rg), wv=(1.-smoothstep(.35,.9,w)); float st=sin(rg*3.14159)*.5+.5; a*=1.-.20*wv*(1.-st); a*=.93+.13*vn(vec2(q.x*70.,q.y*5.)); a*=.95+.09*vn(m*3.1);
    vec2 e=min(f,1.-f); float ed=min(e.x,e.y), ew=max(fwidth(m.x),fwidth(m.y)); float seam=smoothstep(.0,.004+ew*.7,ed); a*=mix(1.-.42*min(1.,.012/(ew+.004)),1.,seam); a*=1.+.12*smoothstep(.02,.006,ed)*seam;
    vec3 I=dec(texture2D(irr,vec2(lp.x,-lp.z)/${(MT * 2).toFixed(5)}+.5).rgb); I=mix(I,vec3(.40,.31,.20)*(1.1-.05*dot(m,m)*.25),eve); float sh=getShadowMask(); float o=1.; for(int i=0;i<22;i++){ vec4 b=spots[i]; float t=b.y/b.w; if(t<6.){ vec2 dd=wp.xz-b.xz; float k=dot(dd,dd)/(b.w*b.w); o*=1.-.74/(1.+t*t*1.1)/pow(1.+k*.8/(1.+t*t*.35),1.8); } }
    vec3 V0=normalize(vViewPosition); float fr=pow(1.-clamp(V0.y*0.+dot(V0,normalize(vNormal)),0.,1.),4.)*.10*seam; outgoingLight=a*I*mix(.56,1.,sh)*o+I*fr*o;
    #include <opaque_fragment>`); }; matM.customProgramCacheKey = () => 'dojangmat';
export const matMesh = add(new T.PlaneGeometry(MT * 2, MT * 2).rotateX(-PI / 2), matM, 0, .001, 0, room); matMesh.castShadow = false;

/* 빛: 큰 창 쪽에서 들어오는 부드러운 빛 하나(그림자) + 방 전체가 되비추는 빛(둘레 그림에서) */
hemi.intensity = .0; sun.color.set('#ffe6c4'); sun.intensity = 1.55; sun.position.set(3.2, 4.4, 4.4); sun.target.position.set(0, .5, 0); Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.4, bottom: -2.4, near: 1, far: 14 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .012; sun.shadow.radius = 7; sun.shadow.camera.updateProjectionMatrix();
export const rim = new T.DirectionalLight('#dfe9ff', .8); rim.position.set(-3, 3.2, -4); S.add(rim, rim.target);
const load = n => new T.TextureLoader().loadAsync(new URL(n, import.meta.url).href + '?v=1').then(t => { t.colorSpace = T.NoColorSpace; return t; });
export const ready = Promise.all([load('room_s.webp'), load('mat.webp')]).then(([a, b]) => { a.wrapS = T.RepeatWrapping; un.map.value = a; matU.irr.value = b; env(a); load('room.webp').then(t => { t.wrapS = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; un.map.value = t; a.dispose(); }).catch(() => 0); });
const env = t => { const E = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(10, 48, 32), new T.ShaderMaterial({ side: 1, uniforms: { map: { value: t } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D map; varying vec3 d; ${DEC} void main(){ vec3 n=normalize(d); float v=(asin(n.y)-(${BOT.toFixed(6)}))/${(TOP - BOT).toFixed(6)}; gl_FragColor=vec4(dec(textureLod(map,vec2(atan(n.x,-n.z)/6.2831853+.5,clamp(v,.01,.99)),1.).rgb),1.); }` })); m.rotation.y = room.rotation.y; E.add(m); const p = new T.PMREMGenerator(ren); S.environment = p.fromScene(E, .02).texture; p.dispose(); };
/* 사람 옷감이 이 방의 빛을 그대로 받게 */
export const dressLight = P => P.G.traverse(o => { if (o.isMesh && o.material && 'envMapIntensity' in o.material) o.material.envMapIntensity = .95; });
/* 매트 빛깔: 볏짚 초록 / 파랑 */ export const matHue = k => { matU.ga.value.setRGB(...(k ? [.10, .19, .36] : [.36, .39, .19])); matU.gb.value.setRGB(...(k ? [.34, .33, .29] : [.17, .25, .15])); };
/* 저녁: 햇빛을 거두고 등불 빛만 */ export const dusk = k => { un.dim.value = k ? .42 : 1; un.tint.value.set(k ? 1.10 : 1, 1, k ? .80 : 1); matU.eve.value = k ? 1 : 0; sun.intensity = k ? .85 : 1.55; sun.color.set(k ? '#ffcf96' : '#ffe6c4'); rim.intensity = k ? .35 : .8; rim.color.set(k ? '#8fa6d8' : '#dfe9ff'); };
const J2 = [['pel', .16], ['che', .16], ['hed', .11]], J3 = [['K', .085], ['A', .062], ['E', .055], ['R', .045]];
export const stepStage = (F) => { un.lin.value = post.on ? 1 : 0; un.ex.value = ren.toneMappingExposure; let i = 0; for (const f of F) { const N = f.P.N, up = f.off ? 9 : 0; for (const [n, r] of J2) spots.value[i++].set(N[n].x, up + Math.max(0, N[n].y - r * .8), N[n].z, r); for (const [n, r] of J3) for (const k of [0, 1]) spots.value[i++].set(N[n][k].x, up + Math.max(0, N[n][k].y - r * .6), N[n][k].z, r); } };
void V; void clamp; void U; void cam;
