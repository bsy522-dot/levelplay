// 바탕: 그림판, 카메라 둘(무대 보기·건반 보기), 작은 도구. 길이 1 = 흰 건반 폭(2.35cm), 연주자 쪽 = +z, 위 = +y
import * as T from '../_vendor/three-0.160.0/build/three.module.min.js';
export { T };
export const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, C = c => new T.Color(c);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => mix(b, a, Math.exp(-k * dt)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]shot/.test(location.search) });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setClearColor('#ece5d9');
document.body.prepend(ren.domElement);
export const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 4000), kcam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200);
export let W = 1, H = 1; export const onsize = []; const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
export const std = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }), phys = o => new T.MeshPhysicalMaterial(o);
export const cv = (w, h, d, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (!o.raw) t.colorSpace = T.SRGBColorSpace; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
export const add = (g, m, x = 0, y = 0, z = 0, p = S, sh = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !!sh; p.add(o); return o; };
/* 반사용 둘레: 크림색 방과 밝은 창 여러 개 → 검은 옻칠과 금빛에 창이 비친다 */
{ const E = new T.Scene(), mb = c => new T.MeshBasicMaterial({ color: c, side: 1 }); const room = new T.Mesh(new T.BoxGeometry(98, 27, 94), [mb('#958a7b'), mb('#9c9182'), mb('#c9c2b7'), mb('#6a4c33'), mb('#9a8f80'), mb('#9c9182')]); room.position.set(0, 7.5, -3); E.add(room);
  const glass = new T.MeshBasicMaterial({ color: new T.Color(3.4, 3.5, 3.8) }), bar = new T.MeshBasicMaterial({ color: '#d9d0c2' }), win = (x, z, ry) => { const g = new T.Group(); g.position.set(x, 9.6, z); g.rotation.y = ry; E.add(g); g.add(new T.Mesh(new T.PlaneGeometry(13, 17.5), glass)); for (const [w, h, px, py] of [[.5, 17.5, 0, 0], [13, .45, 0, 3.4]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), bar); m.position.set(px, py, .05); g.add(m); } };
  for (const u of [-32, -11, 11, 32]) { win(u, -49.6, 0); win(-48.9, u, PI / 2); win(48.9, u, -PI / 2); win(u, 43.9, PI); }
  const sun = new T.Mesh(new T.PlaneGeometry(26, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.7, 1.35) })); sun.position.set(6, -5.9, -14); E.add(sun); // 바닥에 든 햇빛 자리
  const mk = () => { const p = new T.PMREMGenerator(ren); if (S.environment) S.environment.dispose(); S.environment = p.fromScene(E, .02).texture; p.dispose(); }; mk(); ren.domElement.addEventListener('webglcontextrestored', mk); } // 폰이 화면을 되살리면 주변 빛을 다시 굽는다(안 그러면 캄캄해짐)
export const U = { t: { value: 0 } };
/* 건반 자리: 흰 건반 52개, 가장 낮은 라(21)부터. x = 흰 건반 번호 - 26 + .5 */
export const BLK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], LO = 21, HI = 108, isB = m => BLK[m % 12] == 1;
export const wIdx = m => { let n = 0; for (let k = LO; k < m; k++) if (!BLK[k % 12]) n++; return n; };
const BOFF = { 1: -.12, 3: .12, 6: -.14, 8: 0, 10: .14 }; // 검은 건반은 경계에서 조금 비껴 앉는다(진짜 피아노처럼)
export const keyX = m => isB(m) ? wIdx(m) - 26 + BOFF[m % 12] : wIdx(m) - 26 + .5;
export const NM = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'], NMF = ['도', '레♭', '레', '미♭', '미', '파', '솔♭', '솔', '라♭', '라', '시♭', '시'], EN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const nm = (m, fl) => (fl ? NMF : NM)[m % 12], oct = m => Math.floor(m / 12) - 1, sci = m => EN[m % 12] + oct(m), hz = m => 440 * 2 ** ((m - 69) / 12);
export const KL = 6.4, KB = 4.1, KBH = .55; // 흰 건반 길이·검은 건반 길이·검은 건반이 솟은 높이
