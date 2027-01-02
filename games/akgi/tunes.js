// 노래책과 악기 지도: 저작권이 끝난 곡만(출처는 16_악기\자료\facts.json). 가락은 피아노 노래책과 같은 적는 법
// 적는 법: 음이름+옥타브(c4 = 가운데 도), 길이 w=4 h=2 q=1 e=½ s=¼ t=⅓, '.' 점, '~' 다음 음과 이음, '+' 화음(맨 위 음만 씀), r 쉼, '|' 마디
export const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, DUR = { w: 4, h: 2, q: 1, e: .5, s: .25, t: 1 / 3, x: .125 };
export const DO = ['도', '도#', '레', '미♭', '미', '파', '파#', '솔', '솔#', '라', '시♭', '시'], AB = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B♭', 'B'];
export const nm = (m, lv = 0) => lv >= 2 ? AB[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) : DO[((m % 12) + 12) % 12];
/* 음 이름 표기(설정에서 고름): 0 도레미, 1 G3처럼 영어와 높이 숫자, 2 둘 다. G3 의 숫자는 몇 번째 옥타브인지 — 가운데 도가 C4 */
export const NT = { v: 2 }; export const lab = m => NT.v == 1 ? nm(m, 2) : NT.v == 2 ? `${nm(m)}(${nm(m, 2)})` : nm(m), short = m => NT.v == 1 ? nm(m, 2) : nm(m);
export function parse(src) {
  const out = []; let d = 1, tie = 0;
  for (const raw of src.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
    const parts = raw.split('+'), last = parts[parts.length - 1], q = /^([a-gr])([#b]?)(\d?)([whqestx]?)(\.?)(~?)(-\d)?$/.exec(last); if (!q) throw new Error('악보 글자 ' + raw);
    if (q[4]) d = DUR[q[4]] * (q[5] ? 1.5 : 1); else if (q[5]) d = d * 1.5;
    let m = 0; for (const p of parts) { const r = /^([a-g])([#b]?)(\d)/.exec(p); if (r) m = Math.max(m, 12 * (+r[3] + 1) + PC[r[1]] + (r[2] == '#' ? 1 : r[2] == 'b' ? -1 : 0)); }
    if (q[1] == 'r') { out.push({ m: 0, d }); tie = 0; continue; }
    if (tie && out.length && out[out.length - 1].m == m) out[out.length - 1].d += d; else out.push({ m, d });
    tie = !!q[6];
  }
  while (out.length && !out[0].m) out.shift(); while (out.length && !out[out.length - 1].m) out.pop();
  let t = 0; for (const n of out) { n.t = t; t += n.d; } return out;
}
/* 노래: v = 바이올린에서 올릴 반음 수, s = 색소폰 '적힌 음'으로 올릴 반음 수(실제 소리는 알토가 적힌 음보다 9반음 낮다), null 이면 그 악기에선 안 함 */
const ar = 'f4q.~ f4q g4e f4q g4e | a4q g4e f4q d4e c4q d4e | f4q.~ f4q g4e f4q. | f4q.~ f4q. rq.';
const nR = 'g4q re d4e g4q re d4e | g4e d4 g4 b4 d5q rq | c5q re a4e c5q re a4e | c5e a4 f#4 a4 d4q rq';
export const SONGS = [
  { id: 'three', t: '세 음 노래', by: '이 게임의 연습곡', lv: 1, ts: [4, 4], bpm: 84, v: 9, s: 7, why: '세 음만으로 끝나는 첫 노래', R: 'e4q d4 c4h | e4q d4 c4h | c4e c4 c4 c4 d4 d4 d4 d4 | e4q d4 c4h' },
  { id: 'hcb', t: '핫 크로스 번', by: '영국 전래 동요 · 1733년 기록', lv: 1, ts: [4, 4], bpm: 88, v: 0, s: 5, why: '솔과 레를 오가다 한 칸씩 걸어요', R: 'g4q d4 g4h | g4q d4 g4h | d5e c5 b4 a4 g4 a4 b4 c5 | d5q d4 g4h' },
  { id: 'star', t: '작은 별', by: '프랑스 민요 · 1761', lv: 1, ts: [4, 4], bpm: 92, v: 2, s: 7, why: '줄을 건너가는 첫 노래', R: 'c4q c4 g4 g4 | a4 a4 g4h | f4q f4 e4 e4 | d4 d4 c4h | g4q g4 f4 f4 | e4 e4 d4h | g4q g4 f4 f4 | e4 e4 d4h | c4q c4 g4 g4 | a4 a4 g4h | f4q f4 e4 e4 | d4 d4 c4h' },
  { id: 'nabi', t: '나비야', by: '독일 민요(Hänschen klein)', lv: 1, ts: [4, 4], bpm: 96, v: 2, s: 7, why: '다섯 음이 모두 나오는 노래', R: 'g4q e4 e4h | f4q d4 d4h | c4q d4 e4 f4 | g4 g4 g4h | g4q e4 e4h | f4q d4 d4h | c4q e4 g4 g4 | c4h rh | d4q d4 d4 d4 | d4 e4 f4h | e4q e4 e4 e4 | e4 f4 g4h | g4q e4 e4h | f4q d4 d4h | c4q e4 g4 g4 | c4w' },
  { id: 'london', t: '런던 다리', by: '영국 민요 · 1744', lv: 2, ts: [4, 4], bpm: 100, v: 2, s: 7, why: '점 박자가 나오는 노래', R: 'g4q. a4e g4q f4 | e4 f4 g4h | d4q e4 f4h | e4q f4 g4h | g4q. a4e g4q f4 | e4 f4 g4h | d4h g4 | e4q c4h.' },
  { id: 'row', t: '노 젓기', by: '미국 동요 · 1852', lv: 2, ts: [6, 8], bpm: 100, v: 2, s: 7, why: '한 박을 셋으로 나누는 흔들흔들 박자', R: 'c4q. c4 | c4q d4e e4q. | e4q d4e e4q f4e | g4h. | c5e c5 c5 g4 g4 g4 | e4 e4 e4 c4 c4 c4 | g4q f4e e4q d4e | c4h.' },
  { id: 'joy', t: '환희의 송가', by: '베토벤 · 교향곡 9번', lv: 2, ts: [4, 4], bpm: 104, v: 2, s: 7, why: '한 칸씩 걸어가듯 켜는 노래', R: 'e4q e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | e4q. d4e d4h | e4q e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4q. c4e c4h | d4q d4 e4 c4 | d4 e4e f4 e4q c4 | d4 e4e f4 e4q d4 | c4 d4 g3 e4~ | e4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4q. c4e c4h' },
  { id: 'jacques', t: '자크 형제', by: '프랑스 민요 · 1811', lv: 2, ts: [4, 4], bpm: 100, v: 2, s: 7, why: '빠른 여덟 음표가 나오는 노래', R: 'c4q d4 e4 c4 | c4 d4 e4 c4 | e4 f4 g4h | e4q f4 g4h | g4e a4 g4 f4 e4q c4 | g4e a4 g4 f4 e4q c4 | c4 g3 c4h | c4q g3 c4h' },
  { id: 'grace', t: '어메이징 그레이스', by: '미국 찬송 곡조 · 1829', lv: 3, ts: [3, 4], bpm: 76, v: 0, s: 9, why: '길게 노래하듯 이어 켜기', R: 'd4q | g4h b4e g4 | b4h a4q | g4h e4q | d4h d4q | g4h b4e g4 | b4h a4q | d5h b4q | d5q. b4e d5 b4 | g4h d4q | e4q. g4e g4 e4 | d4h d4q | g4h b4e g4 | b4h a4q | g4h.' },
  { id: 'brahms', t: '자장가', by: '브람스', lv: 3, ts: [3, 4], bpm: 84, v: 2, s: 7, why: '부드럽게 이어 켜는 3박자', R: 'e4e e4 | g4q. e4e e4q | g4q rq e4e g4 | c5q b4q. a4e | a4q g4 d4e e4 | f4q d4 d4e e4 | f4q rq d4e f4 | b4e a4 g4q b4 | c5q rq c4e c4 | c5h a4e f4 | g4h e4e c4 | f4q g4 a4 | g4h c4e c4 | c5h a4e f4 | g4h e4e c4 | f4q e4 d4 | c4h' },
  { id: 'arirang', t: '아리랑', by: '우리 민요', lv: 3, ts: [9, 8], bpm: 92, v: 2, s: 7, why: '세 박씩 굽이치는 우리 장단', R: 'c4q.~ c4q d4e c4q d4e | f4q.~ f4q g4e f4q g4e | a4q. g4e a4e g4e f4q d4e | c4q.~ c4q d4e c4e d4e re | ' + ar + ' | c5q.~ c5q. c5q. | c5q. a4q. g4q. | a4q. g4q a4e f4q d4e | c4q.~ c4q d4e c4e d4e re | ' + ar },
  { id: 'night', t: '고요한 밤', by: '그루버', lv: 3, ts: [6, 8], bpm: 80, v: 2, s: 2, why: '높은 줄까지 올라가는 노래', R: 'g4q. a4e g4q | e4h. | g4q. a4e g4q | e4h. | d5h d5q | b4h. | c5h c5q | g4h. | a4h a4q | c5q. b4e a4q | g4q. a4e g4q | e4h. | a4h a4q | c5q. b4e a4q | g4q. a4e g4q | e4h. | d5h d5q | f5q. d5e b4q | c5h. | e5h rq | c5q. g4e e4q | g4q. f4e d4q | c4h.' },
  { id: 'nacht', t: '작은 밤의 음악', by: '모차르트', lv: 4, ts: [4, 4], bpm: 112, v: 0, s: 9, why: '활을 짧게 끊어 켜는 노래', R: nR + ' | ' + nR + ' | d5h' },
  { id: 'minuet', t: '미뉴에트 G장조', by: '페촐트 (바흐 노트)', lv: 4, ts: [3, 4], bpm: 104, v: 0, s: -3, cut: 16, why: '줄을 넘나들며 춤추듯', R: 'd5q g4e a4 b4 c5 | d5q g4 g4 | e5q c5e d5 e5 f#5 | g5q g4 g4 | c5q d5e c5 b4 a4 | b4q c5e b4 a4 g4 | f#4q g4e a4 b4 g4 | a4h. | d5q g4e a4 b4 c5 | d5q g4 g4 | e5q c5e d5 e5 f#5 | g5q g4 g4 | c5q d5e c5 b4 a4 | b4q c5e b4 a4 g4 | a4q b4e a4 g4 f#4 | g4h. | b5q g5e a5 b5 g5 | a5q d5e e5 f#5 d5 | g5q e5e f#5 g5 d5 | c#5q b4e c#5 a4q | a4e b4 c#5 d5 e5 f#5 | g5q f#5 e5 | f#5q a4 c#5 | d5h. | d5q g4e f#4 g4q | e5q g4e f#4 g4q | d5q c5 b4 | a4e g4 f#4 g4 a4q | d4e e4 f#4 g4 a4 b4 | c5q b4 a4 | b4e d5 g4q f#4 | g4h.' },
  { id: 'canon', t: '캐논', by: '파헬벨', lv: 4, ts: [4, 4], bpm: 60, v: 0, s: null, why: '천천히 내려오는 여덟 음 위의 노래', R: 'f#5q e5 d5 c#5 | b4 a4 b4 c#5 | d5 c#5 b4 a4 | g4 f#4 g4 e4 | d4e f#4 a4 g4 f#4 d4 f#4 e4 | d4 b3 d4 a4 g4 b4 a4 g4 | f#4 d4 e4 c#5 d5 f#5 a5 a4 | b4 g4 a4 f#4 d4 d5 d5e. c#5s | d5w' }
];
/* 곡 한 벌: 악기에 맞춘 음 목록. 색소폰은 m = 적힌 음, snd = 실제 소리 */
const CACHE = {};
export function tune(id, inst) { const k = id + ':' + inst; if (CACHE[k]) return CACHE[k]; const s = SONGS.find(x => x.id == id); if (!s) return null; const sh = inst == 'violin' ? s.v : s.s; if (sh == null) return null;
  let ns = parse(s.R); if (inst == 'sax' && s.cut) { const bar = s.ts[0] * (s.ts[1] == 8 ? .5 : 1), end = s.cut * bar; ns = ns.filter(n => n.t < end - 1e-6); }
  ns = ns.filter(n => n.m).map(n => ({ ...n, m: n.m + sh })); for (const n of ns) n.snd = inst == 'sax' ? n.m - 9 : n.m; return CACHE[k] = { ...s, ns }; }
/* 반주 화음: 마지막 음을 으뜸음으로 보고(장조) 마디마다 I·V·IV·vi·ii 가운데 가락과 가장 잘 맞는 화음을 고른다.
   못갖춘마디(첫 '|' 앞이 한 마디보다 짧음)는 그만큼 앞당겨 마디를 센다. off = 노래 0박이 첫 마디 시작보다 늦은 만큼 */
export function chords(tn) { if (tn._ch) return tn._ch; const bar = tn.ts[0] * (tn.ts[1] == 8 ? .5 : 1), ns = tn.ns.filter(n => n.m), key = ns[ns.length - 1].m % 12;
  const first = parse(tn.R.split('|')[0]), pl = first.reduce((a, n) => a + n.d, 0), off = pl < bar - 1e-6 ? bar - pl : 0;
  const C = [[0, .3], [7, .2], [5, .15], [9, 0], [2, -.05]].map(([r, w]) => ({ r: (key + r) % 12, w, tri: [0, r == 9 || r == 2 ? 3 : 4, 7].map(x => (key + r + x) % 12) }));
  const end = ns[ns.length - 1].t + ns[ns.length - 1].d, nb = Math.ceil((end + off) / bar - 1e-6), out = [];
  for (let b = 0; b < nb; b++) { const b0 = b * bar - off, b1 = b0 + bar, inb = ns.filter(n => n.t < b1 - 1e-6 && n.t + n.d > b0 + 1e-6); let best = C[0], bs = -1e9;
    for (const c of C) { let sc = c.w; for (const n of inb) { const hit = c.tri.includes(n.m % 12), d = Math.min(n.t + n.d, b1) - Math.max(n.t, b0); sc += (hit ? 1 : -.5) * d + (hit && Math.abs(n.t - b0) < 1e-6 ? .6 : 0); } if (sc > bs) { bs = sc; best = c; } }
    out.push(b == nb - 1 ? C[0] : best); }
  return tn._ch = { bar, off, out, key, step: tn.ts[1] == 8 ? 1.5 : 1 }; }
/* 반주 음: 마디 첫 박 = 낮은 으뜸음 + 화음, 나머지 박 = 화음만(가볍게). 화음은 미3~레#4(52~63) 안에 모아 바이올린 가락 밑에 깔린다 */
export const chordNotes = (c, down) => { const v = c.tri.map(p => 52 + ((p - 52) % 12 + 12) % 12); return down ? [36 + c.r, ...v] : v; };
export const songsFor = inst => SONGS.filter(s => (inst == 'violin' ? s.v : s.s) != null);
/* ---------- 바이올린: 실제 소리 → 줄과 손가락 자리(1포지션) ---------- */
export const V_OPEN = [55, 62, 69, 76], V_FING = [0, 1, 1, 2, 2, 3, 4, 4];
export function vPlace(m) { let s = 3; while (s > 0 && V_OPEN[s] > m) s--; const k = m - V_OPEN[s]; return { s, k: Math.max(0, k), f: V_FING[Math.min(7, Math.max(0, k))] }; }
/* ---------- 알토 색소폰: 적힌 음 ↔ 누르는 키 ---------- */
export const SAX_ROW = ['b1', 'a2', 'g3', 'f4', 'e5', 'd6'];
const BASE = { 73: [], 72: ['a2'], 71: ['b1'], 70: ['b1', 'a2', 'sb'], 69: ['b1', 'a2'], 68: ['b1', 'a2', 'g3', 'gs'], 67: ['b1', 'a2', 'g3'], 66: ['b1', 'a2', 'g3', 'e5'], 65: ['b1', 'a2', 'g3', 'f4'], 64: ['b1', 'a2', 'g3', 'f4', 'e5'], 63: ['b1', 'a2', 'g3', 'f4', 'e5', 'd6', 'eb'], 62: ['b1', 'a2', 'g3', 'f4', 'e5', 'd6'], 60: ['b1', 'a2', 'g3', 'f4', 'e5', 'd6', 'c'] };
export function sFing(w) { if (BASE[w]) return [...BASE[w]]; if (w >= 74 && w <= 85 && BASE[w - 12]) return ['o', ...BASE[w - 12]]; return null; }
export const S_LO = 60, S_HI = 85;
/* 시♭ 기본 운지 = 왼손 1·2 + 오른손 옆 시♭ 키(WFG 운지표). 왼손 1 + 비스 키, 왼손 1 + 오른손 1 도 같은 음으로 받는다 */
/* 누른 키 → 나는 음(적힌 음). 실제 색소폰처럼 위에서부터 막힌 구멍 수로 정하고, 곁가지 키가 반음을 바꾼다 */
export function sNote(K) { const on = id => !!K[id]; let n = 0; while (n < 6 && on(SAX_ROW[n])) n++;
  let w; if (n == 0) w = on('a2') && !on('b1') ? 72 : 73; else if (n == 1) w = on('bis') || on('f4') ? 70 : 71; else if (n == 2) w = on('sb') ? 70 : 69; else if (n == 3) w = on('gs') ? 68 : on('e5') && !on('f4') ? 66 : 67; else if (n == 4) w = 65; else if (n == 5) w = 64; else w = on('c') ? 60 : on('eb') ? 63 : 62;
  if (on('o')) w += 12; return w; }
export const same = (a, b) => { const A = new Set(a), B = new Set(b); if (A.size != B.size) return false; for (const x of A) if (!B.has(x)) return false; return true; };
