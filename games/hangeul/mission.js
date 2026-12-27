// 한글 마을 미션 열한 가지와 선물 셋(색동 저고리 · 한글 방패연 · 잔치 깃발). 판정은 놀이가 알려 주는 일(A.ev)로 — 어느 놀이에서 했든 깨진다
import { Quest } from '../_common/quest.js?v=2';
import { T, V, C, S, add, cv, lam, snd } from '../jip/base.js';
import { WEAR, wr, toy } from '../munmyeong/doll.js';
import * as W from './world.js';
import { ink, paper } from './brush.js';
import { glyph } from './strokes.js';
import { voice, shuffle } from './ui.js';
import { WORDS } from './data.js';
let go = () => { }, P = () => ({}), busy = () => 0; export const wire = (g, p, b) => { go = g; P = p; busy = b; };
const TEST = /[?&]t=1/.test(location.search) && !/[?&]save/.test(location.search);
const I = {
  brush: '<path d="M20 3l1 1-8.5 9.5-2-2z"/><path d="M10.2 11.8c-2.6-.6-5 .9-5.2 3.6-.2 2-1 3.200-2.500 4.100 3.800 1.200 8.700.2 9.300-4.400z"/>',
  tile: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 10a2 2 0 0 1 4 0"/>',
  mouth: '<path d="M3 12c3-4.500 15-4.500 18 0-3 5.500-15 5.500-18 0z"/><path d="M3 12h18"/>',
  name: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M12.5 10h5M12.5 14h3.500"/>',
  space: '<path d="M3 13v4h18v-4"/><path d="M5 5h5M14 5h5M5 9h5M14 9h5"/>',
  book: '<path d="M4 5c4-1.500 6-1 8 1 2-2 4-2.500 8-1v13c-4-1.500-6-1-8 1-2-2-4-2.500-8-1z"/><path d="M12 6v13"/>',
  gyeop: '<rect x="4" y="3" width="16" height="9" rx="2"/><rect x="4" y="14" width="7" height="7" rx="1.500"/><rect x="13" y="14" width="7" height="7" rx="1.500"/>',
  dict: '<path d="M5 19l1.500-5.500L15 5l3.500 3.500-8.500 8.500z"/><path d="M13 7l3.500 3.500"/>',
  names: '<rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/><path d="M5.500 9v5h3.500M15.500 14v2.500h3.500M15.500 9.500h3.500"/>',
  spell: '<circle cx="12" cy="12" r="8.500"/><path d="M8 12.500l3 3 5-6.500"/>',
  letter: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  coat: '<path d="M8 3L3 7l2 5 2-1v10h10V11l2 1 2-5-5-4-4 5z"/><path d="M3.800 9l2.200 1M4.600 11l1.800.8M20.200 9L18 10M19.400 11l-1.800.8"/>',
  kite: '<path d="M5 3h14v15H5z"/><circle cx="12" cy="10.500" r="3"/><path d="M12 18v4"/>',
  flag: '<path d="M2 5c6 4 14 4 20 0"/><path d="M5 6.500l1.500 5L8 7.600M11 8.200l1 5.300 1-5.300M16 7.600l1.500 4.400L19 6.500"/>'
};
export const Q = Quest({ game: 'hangeul', name: '한글 마을', test: TEST, mute: () => snd.mute, say: t => voice.say(t), busy: () => busy(), onGift: () => gifts(), css: { a: '#f2c75c', g: '#2f8a6a', p: '#fcf7ec', i: '#2b2420', s: '#7b6b5a' }, ch: [
  { t: '첫걸음', done: '붓·조각·소리, 한글의 세 가지 손길을 다 해 봤어요.', gift: { t: '색동 저고리', b: '보러 가기', s: '누리가 색동 소매 한복을 입어요', ic: I.coat, go: () => go('home') }, L: [
    { id: 'brush', t: '붓으로 첫 글자', s: '빨간 점부터 한 획씩 끝까지 써요', ic: I.brush, go: () => go('write', 0) },
    { id: 'build', t: '조각으로 낱말 짓기', s: '자음·모음 조각을 모아 낱말을 지어요', ic: I.tile, go: () => go('jitgi', 0) },
    { id: 'first', t: '첫소리 한 번에', s: '물건 이름의 첫소리를 한 번에 맞혀요', ic: I.ear, go: () => go('sori', 4) }] },
  { t: '솜씨', done: '소리의 모양부터 띄어쓰기까지 솜씨가 쑥 늘었어요.', gift: { t: '한글 방패연', b: '보러 가기', s: '마을 하늘에 내 글자 연이 날아요', ic: I.kite, go: () => go('home') }, L: [
    { id: 'mouth', t: '입 모양 다섯 자', s: 'ㄱ ㄴ ㅁ ㅅ ㅇ을 입 모양으로 모두 만들어요', n: 5, ic: I.mouth, go: () => go('sori', 0) },
    { id: 'names', t: '글자 이름 일곱', s: 'ㄴ은 니은! 글자를 두 칸에 넣어 이름을 지어요', n: 7, u: '개', ic: I.names, go: () => go('sori', 5) },
    { id: 'name', t: '내 이름 쓰기', s: '내 이름을 한 글자씩 붓으로 끝까지 써요', ic: I.name, go: () => go('write', 3) },
    { id: 'space', t: '띄어쓰기 한 번에', s: '띄어 쓸 곳을 한 번에 모두 바르게 짚어요', ic: I.space, go: () => go('mal', 2) },
    { id: 'story', t: '훈민정음 세 문제', s: '한글 이야기를 듣고 세 문제를 한 번에 맞혀요', ic: I.book, go: () => go('story', 0) }] },
  { t: '큰 도전', done: '한글 마을의 장원이에요! 잔치를 열어요.', gift: { t: '잔치 깃발', b: '보러 가기', s: '마당 위에 오방색 깃발이 걸려요', ic: I.flag, go: () => go('home') }, L: [
    { id: 'gyeop', t: '겹받침 글자', s: '닭·흙처럼 받침이 둘인 글자를 지어요', ic: I.gyeop, go: () => go('jitgi', 3, { it: ['닭', ...shuffle(WORDS[3].filter(w => w != '닭'))] }) },
    { id: 'dict', t: '받아쓰기', s: '불러 주는 글자(달·별…)를 보지 않고 혼자 써요', ic: I.dict, go: () => go('write', 4) },
    { id: 'spell', t: '맞춤법 박사', s: '맞춤법 여덟 문제 가운데 일곱을 한 번에', ic: I.spell, go: () => go('mal', 3) },
    { id: 'letter', t: '세종대왕께 편지', s: '고마운 마음을 자판으로 끝까지 쳐요', ic: I.letter, go: () => go('keys', 5) }] }] });

/* 놀이가 알려 주는 일 → 미션 판정 */
export const seen = (t, d = {}) => {
  if (t == 'write') { Q.hit('brush'); if (d.name) Q.hit('name'); if (d.free && d.syl && !d.helped) Q.hit('dict'); }
  if (t == 'jitgi') { Q.hit('build'); if (d.gyeop) Q.hit('gyeop'); }
  if (t == 'first' && d.once) Q.hit('first');
  if (t == 'mouth') Q.best('mouth', d.n);
  if (t == 'names') Q.best('names', d.n);
  if (t == 'space' && d.once) Q.hit('space');
  if (t == 'story' && !d.miss) Q.hit('story');
  if (t == 'spell' && d.ok >= 7) Q.hit('spell');
  if (t == 'letter' && d.acc >= .9) Q.hit('letter');
};
/* 미션이 생기기 전에 이미 해 둔 일은 축하 없이 인정 */
export const grantOld = p => {
  const st = p.st || {}, ks = Object.keys(st), has = q => ks.some(k => k.startsWith(q)), three = q => ks.filter(k => k.startsWith(q) && st[k] == 3).length;
  Q.grant([(has('w:') || has('g:') || has('wd:') || p.hung?.length) && 'brush', (has('j:') || p.made?.length) && 'build', (p.tut || has('s4:')) && 'first', [...'ㄱㄴㅁㅅㅇ'].every(c => st['s0:' + c]) && 'mouth', p.name && [...p.name].every(c => st['w:' + c]) && 'name', three('m2:') && 'space', st.story == 3 && 'story', (st['j:닭'] || st['j:흙']) && 'gyeop', three('m3:') >= 7 && 'spell']);
};

/* ---------- 선물 1: 색동 저고리 — 소매에 오색 띠 ---------- */
const SAEK = cv(64, 256, (c, w, h) => { const L = ['#d8455a', '#f2c75c', '#3f9a6a', '#2f5d8a', '#f39ab2', '#fffaf0']; for (let i = 0; i < 12; i++) { c.fillStyle = L[i % 6]; c.fillRect(0, i * h / 12, w, h / 12 + 1); } }, { rep: 1 });
WEAR.saekdongG = { m: wr({ top: '#fff3d4', low: '#d8455a', split: .62, pleat: 1, collar: '#2f5d8a', tie: '#cf4a2e' }), sl: () => toy('#fff', { map: SAEK }), trim: '#fffaf0', cuff: '#fbf6ea', pants: '#fbf6ea' };
/* ---------- 선물 2: 한글 방패연 — 한가운데에 내 이름 첫 글자(없으면 '한')를 붓으로 ---------- */
let kite = null, kch = '', kc = null, kt = null; const KP = V(1.55, 3.95, 5.4); /* 첫 화면에서 제목·단추·간판을 피해 오른쪽 하늘(지붕 앞)에 */
const kiteFace = ch => { const c = kc.getContext('2d'), w = 256, h = 320; paper(c, w, h, { bg: '#fbf6e6' }); c.lineCap = 'round';
  c.fillStyle = '#cf4a2e'; c.beginPath(); c.arc(w / 2, 0, 58, 0, Math.PI); c.fill(); for (const x of [0, w]) { c.fillStyle = '#2f5d8a'; c.beginPath(); c.moveTo(x, h); c.lineTo(x ? x - 78 : 78, h); c.lineTo(x, h - 96); c.fill(); }
  c.strokeStyle = '#8a6a44'; c.lineWidth = 5; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, 6); c.lineTo(w, 6); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
  c.fillStyle = '#fbf6e6'; c.beginPath(); c.arc(w / 2, h * .5, 84, 0, 7); c.fill(); c.strokeStyle = '#d24a2f'; c.lineWidth = 7; c.stroke();
  for (const g of glyph(ch)) ink(c, g.s.map(([a, b]) => [w / 2 - 62 + a * 124, h * .5 - 62 + b * 124]), 15, { seed: 7 }); c.strokeStyle = '#2b2420'; c.lineWidth = 5; c.strokeRect(2.5, 2.5, w - 5, h - 5); kt.needsUpdate = true; };
function kiteMake() {
  kc = document.createElement('canvas'); kc.width = 256; kc.height = 320; kt = new T.CanvasTexture(kc); kt.colorSpace = T.SRGBColorSpace;
  const g = new T.Group(); add(new T.PlaneGeometry(.8, 1), toy('#fff', { map: kt, side: 2 }), 0, 0, 0, g).castShadow = false;
  const tail = [[-.3, '#2f5d8a'], [.3, '#cf4a2e']].map(([x, col]) => { const m = add(new T.PlaneGeometry(.055, 1.1, 1, 10).translate(0, -.55, 0), toy(col, { side: 2 }), x, -.5, 0, g); m.castShadow = false; return m; });
  const L = new T.Line(new T.BufferGeometry().setFromPoints([V(0, -.5, 0), V(1, -1.8, 1.5), V(2.6, -3.6, 3.6)]), new T.LineBasicMaterial({ color: '#8a7a66' })); g.add(L); g.userData.tail = tail; g.position.copy(KP); S.add(g); return g;
}
/* ---------- 선물 3: 잔치 깃발 — 공방 처마 밑, 간판 양옆으로 오방색 깃발 두 줄(간판·초롱을 가리지 않게 초롱 위에) ---------- */
let bunt = null;
function buntMake() {
  const g = new T.Group(), cs = ['#2f5d8a', '#cf4a2e', '#f2c75c', '#fffaf0', '#2b2420'].map(c => C(c)), pos = [], col = [];
  const row = (a, b, sag, n, k0) => { const at = t => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - sag * 4 * t * (1 - t), a.z + (b.z - a.z) * t), pts = Array.from({ length: 33 }, (_, i) => at(i / 32));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .015, 5), toy('#8a6a44'), 0, 0, 0, g).castShadow = false;
    for (let i = 0; i < n; i++) { const t0 = (i + .12) / n, t1 = (i + .88) / n, p = at(t0), q = at(t1), m = at((t0 + t1) / 2); m.y -= .32; const c = cs[(i + k0) % 5]; pos.push(p.x, p.y, p.z, q.x, q.y, q.z, m.x, m.y, m.z); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); } };
  row(V(-5.5, 3.12, -3.3), V(-1.3, 3.12, -3.3), .2, 12, 0); row(V(1.3, 3.12, -3.3), V(5.5, 3.12, -3.3), .2, 12, 2);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  add(geo, lam('#fff', { vertexColors: true, side: 2 }), 0, 0, 0, g).castShadow = false; S.add(g); return g;
}
/* 받은 선물을 마을에 입힌다 — 시작할 때도, 새로 받을 때도 */
export const gifts = () => {
  const n = W.nuri, want = Q.has(0) ? 'saekdong' : 'hanbok'; if (n.wear != want) n.setWear(want);
  if (Q.has(1)) { kite ||= kiteMake(); kite.visible = true; const ch = (P().name || '한')[0]; if (ch != kch) { kch = ch; kiteFace(ch); } } else if (kite) kite.visible = false;
  if (Q.has(2)) { bunt ||= buntMake(); bunt.visible = true; } else if (bunt) bunt.visible = false;
};
let tm = 0; export const tick = dt => { tm += dt; if (kite?.visible) { kite.position.set(KP.x + Math.sin(tm * .7) * .25, KP.y + Math.sin(tm * 1.1) * .18, KP.z); kite.rotation.set(-.18, Math.sin(tm * .6) * .12, Math.sin(tm * 1.3) * .1); kite.userData.tail.forEach((m, i) => { m.rotation.z = Math.sin(tm * 2.4 + i * 1.7) * .25; m.rotation.x = Math.sin(tm * 1.9 + i) * .2; }); } };
export const info = () => ({ kite: !!kite?.visible, bunt: !!bunt?.visible, wear: W.nuri.wear });
