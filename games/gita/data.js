// 기타·우쿨렐레 자료: 줄, 코드 모양(짚는 칸·손가락), 노래(계이름 가락과 화음), 배우기 걸음
export const INS = {
  gita: { ko: '기타', open: [40, 45, 50, 55, 59, 64], sh: ['미', '라', '레', '솔', '시', '미'], wound: 4, w: [4.4, 3.7, 3.0, 2.4, 1.7, 1.35], key: 7, mel: 7, keyN: 'G', rom: { I: 'G', IV: 'C', V: 'D', vi: 'Em' } },
  uke: { ko: '우쿨렐레', open: [67, 60, 64, 69], sh: ['솔', '도', '미', '라'], wound: 0, w: [2.3, 3.0, 2.6, 2.1], key: 0, mel: 0, keyN: 'C', rom: { I: 'C', IV: 'F', V: 'G7', vi: 'Am' } }
};
/* 코드: f = 줄마다 짚는 칸(x = 안 치는 줄, 0 = 그냥 치는 줄), g = 손가락 번호(1 검지 2 가운데 3 약손 4 새끼). 굵은 줄부터 */
const C = (f, g, ko) => ({ f: [...f].map(c => c == 'x' ? -1 : +c), g: [...g].map(Number), ko });
export const CH = {
  gita: { Em: C('022000', '023000', '마이너 · 차분한 소리'), Am: C('x02210', '002310', '마이너 · 조금 슬픈 소리'), C: C('x32010', '032010', '메이저 · 밝은 소리'), D: C('xx0232', '000132', '메이저 · 네 줄만 쳐요'), G: C('320003', '210003', '메이저 · 여섯 줄 모두'), E: C('022100', '023100', '메이저 · 여섯 줄 모두'), A: C('x02220', '001230', '메이저 · 다섯 줄'), Dm: C('xx0231', '000231', '마이너 · 네 줄만'), F: C('xx3211', '003211', '메이저 · 검지 하나로 두 줄'), G7: C('320001', '320001', 'C 로 돌아가고 싶은 소리'), D7: C('xx0212', '000213', 'G 로 돌아가고 싶은 소리'), A7: C('x02020', '002030', 'D 로 돌아가고 싶은 소리'), E7: C('020100', '020100', 'A 로 돌아가고 싶은 소리'), B7: C('x21202', '021304', 'Em 으로 돌아가고 싶은 소리') },
  uke: { C: C('0003', '0003', '메이저 · 손가락 하나'), Am: C('2000', '2000', '마이너 · 손가락 하나'), F: C('2010', '2010', '메이저 · 손가락 둘'), G7: C('0212', '0213', 'C 로 돌아가고 싶은 소리'), G: C('0232', '0132', '메이저 · 손가락 셋'), C7: C('0001', '0001', 'F 로 돌아가고 싶은 소리'), Dm: C('2210', '2310', '마이너 · 손가락 셋'), Em: C('0432', '0321', '마이너 · 계단 모양'), A: C('2100', '2100', '메이저 · 손가락 둘'), D: C('2220', '1230', '메이저 · 나란히 셋') }
};
export const MAIN = { gita: ['G', 'C', 'D', 'Em', 'Am', 'E', 'A', 'F'], uke: ['C', 'F', 'G7', 'Am', 'G', 'Dm', 'A', 'D'] };
const PC = ['도', '도#', '레', '미♭', '미', '파', '파#', '솔', '솔#', '라', '시♭', '시'], EN = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B♭', 'B'];
export const nm = m => PC[m % 12], en = m => EN[m % 12] + (Math.floor(m / 12) - 1);
/* 짚은 모양 → 코드 이름(사전에 없으면 소리 구성으로) */
const KIND = [[[0, 4, 7], ''], [[0, 3, 7], 'm'], [[0, 4, 7, 10], '7'], [[0, 3, 7, 10], 'm7'], [[0, 4, 7, 11], 'maj7'], [[0, 5, 7], 'sus4'], [[0, 2, 7], 'sus2'], [[0, 3, 6], 'dim'], [[0, 4, 8], 'aug'], [[0, 7], '5'], [[0, 4, 7, 9], '6'], [[0, 2, 4, 7], 'add9']];
export function nameOf(ms, nb) { if (ms.length < 2) return ''; const ps = [...new Set(ms.map(m => m % 12))], b = Math.min(...ms) % 12; for (const r of [b, ...ps.filter(p => p != b)]) { const set = ps.map(p => (p - r + 12) % 12).sort((x, y) => x - y).join(); for (const [iv, s] of KIND) if (iv.join() == set) return EN[r] + s + (!nb && r != b && iv.length > 2 ? '/' + EN[b] : ''); } return ''; }
/* ---------- 노래: 모두 저작권이 끝난 곡·민요. 다장조로 적고(대문자 = 한 옥타브 위, 뒤 쉼표 = 한 옥타브 아래, 숫자 = 박, r = 쉼) 악기마다 치기 쉬운 조로 옮긴다 ---------- */
export const SONGS = [
  { id: 'star', t: '작은 별', by: '프랑스 민요', lv: 1, bpm: 84, sig: 4, tab: 1, mel: 'c c g g|a a g2|f f e e|d d c2|g g f f|e e d2|g g f f|e e d2|c c g g|a a g2|f f e e|d d c2', ch: 'I|IV I|IV I|V I|I IV|I V|I IV|I V|I|IV I|IV I|V I' },
  { id: 'nabi', t: '나비야', by: '독일 민요', lv: 1, bpm: 92, sig: 4, tab: 1, mel: 'g e e2|f d d2|c d e f|g g g2|g e e e|f d d2|c e g g|e e e2|d d d d|d e f2|e e e e|e f g2|g e e2|f d d2|c e g g|e e e2', ch: 'I|V|I|I|I|V|I|I|V|V|I|I|I|V|I|I' },
  { id: 'joy', t: '환희의 송가', by: '베토벤', lv: 1, bpm: 92, sig: 4, tab: 1, mel: 'e e f g|g f e d|c c d e|e1.5 d.5 d2|e e f g|g f e d|c c d e|d1.5 c.5 c2|d d e c|d e.5 f.5 e c|d e.5 f.5 e d|c d g2|e e f g|g f e d|c c d e|d1.5 c.5 c2', ch: 'I|V|I|I V|I|V|I|V I|V I|V I|V|I V|I|V|I|V I' },
  { id: 'saints', t: '성자의 행진', by: '미국 영가', lv: 2, bpm: 112, sig: 4, tab: 1, mel: 'r c e f|g4|r c e f|g4|r c e f|g2 e2|c2 e2|d4|r e e d|c3 c|e2 g g|f4|r2 e f|g2 e2|c2 d2|c4', ch: 'I|I|I|I|I|I|I|V|I|I|I|IV|IV|I|I V|I' },
  { id: 'jingle', t: '징글벨', by: '피어폰트', lv: 2, bpm: 112, sig: 4, tab: 1, mel: 'e e e2|e e e2|e g c1.5 d.5|e4|f f f1.5 f.5|f e e e.5 e.5|e d d e|d2 g2|e e e2|e e e2|e g c1.5 d.5|e4|f f f1.5 f.5|f e e e.5 e.5|g g f d|c4', ch: 'I|I|I|I|IV|I|V|V|I|I|I|I|IV|I|V|I' },
  { id: 'susan', t: '오 수재나', by: '포스터', lv: 2, bpm: 104, sig: 4, mel: 'r3 c.5 d.5|e g g1.5 a.5|g e c1.5 d.5|e e d c|d3 c.5 d.5|e g g1.5 a.5|g e c1.5 d.5|e e d d|c4|f2 f2|a a2 a|g g e c|d3 c.5 d.5|e g g1.5 a.5|g e c1.5 d.5|e e d d|c4', ch: 'I|I|I|I|V|I|I|I V|I|IV|IV|I|V|I|I|I V|I' },
  { id: 'arirang', t: '아리랑', by: '경기 민요', lv: 2, bpm: 84, sig: 3, mel: 'g,1.5 a,.5 g,.5 a,.5|c1.5 d.5 c.5 d.5|e d.5 e.5 c.5 a,.5|g,1.5 a,.5 g,.5 a,.5|c1.5 d.5 c.5 d.5|e.5 d.5 c.5 a,.5 g,.5 a,.5|c1.5 d.5 c|c3|g2 g|g e d|e d.5 e.5 c.5 a,.5|g,1.5 a,.5 g,.5 a,.5|c1.5 d.5 c.5 d.5|e.5 d.5 c.5 a,.5 g,.5 a,.5|c1.5 d.5 c|c3', ch: 'I|I|vi|I|I|IV|I|I|I|I|vi|I|I|IV|I|I' },
  { id: 'grace', t: '어메이징 그레이스', by: '영미 찬송가', lv: 3, bpm: 84, sig: 3, mel: 'r2 g,|c2 e.5 c.5|e2 d|c2 a,|g,2 g,|c2 e.5 c.5|e2 d|g3|g2 e|g2 e.5 c.5|e2 d|c2 a,|g,2 g,|c2 e.5 c.5|e2 d|c3|c3', ch: 'I|I|I|IV|I|I|vi|V|V|I|I|IV|I|I|V|I|I' },
  { id: 'night', t: '고요한 밤', by: '그루버', lv: 3, bpm: 92, sig: 3, mel: 'g1.5 a.5 g|e3|g1.5 a.5 g|e3|D2 D|b3|C2 C|g3|a2 a|C1.5 b.5 a|g1.5 a.5 g|e3|a2 a|C1.5 b.5 a|g1.5 a.5 g|e3|D2 D|F1.5 D.5 b|C3|E3|C g e|g1.5 f.5 d|c3|c3', ch: 'I|I|I|I|V|V|I|I|IV|IV|I|I|IV|IV|I|I|V|V|I|I|I|V|I|I' },
  { id: 'syne', t: '올드 랭 사인', by: '스코틀랜드 민요', lv: 3, bpm: 92, sig: 4, mel: 'r3 g,|c1.5 c.5 c e|d1.5 c.5 d e|c1.5 c.5 e g|a3 a|g1.5 e.5 e c|d1.5 c.5 d e|c1.5 a,.5 a, g,|c3 a|g1.5 e.5 e c|d1.5 c.5 d a|g1.5 e.5 e g|a3 C|g1.5 e.5 e c|d1.5 c.5 d e|c1.5 a,.5 a, g,|c4', ch: 'I|I|V|I|IV|I|V|IV V|I|I|V|I|IV|I|V|IV V|I' },
  { id: 'romance', t: '로망스(가락)', by: '스페인 기타 곡 · 지은이 모름', lv: 4, bpm: 84, sig: 3, only: 'gita', tabs: '7 7 7|7 5 3|3 2 0|0 3 7|12 12 12|12 10 8|8 7 5|5 7 8|7 8 7|11 8 7|7 5 3|3 2 0|2 2 2|2 3 2|0 0 0|03' }
];
const PCN = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function melody(s, tr) { const o = []; let t = 0; for (const b of s.mel.split('|')) for (const k of b.split(' ')) { const m = /^([a-gA-Gr])(,?)([\d.]*)$/.exec(k), d = m[3] ? +m[3] : 1, c = m[1]; if (c != 'r') o.push({ t, d, m: 60 + PCN[c.toLowerCase()] + (c < 'a' ? 12 : 0) - (m[2] ? 12 : 0) + tr }); t += d; } return o; }
/* 화음 차례: [{t,d,n}] 한 마디에 둘이면 반씩(세 박 곡은 2+1) */
export function chords(s, inst) { const o = []; let t = 0; for (const b of s.ch.split('|')) { const q = b.split(' '), L = q.length == 1 ? [s.sig] : s.sig == 4 ? [2, 2] : [2, 1]; q.forEach((r, i) => { o.push({ t, d: L[i], n: INS[inst].rom[r] }); t += L[i]; }); } return { L: o, end: t }; }
/* 줄·칸 자리 찾기: 낮은 칸(0~5)에서 가장 가는 줄부터 */
export function place(m, inst) { const op = INS[inst].open; let best = null; op.forEach((o, s) => { const f = m - o; if (f >= 0 && f <= 7) { const c = f + (inst == 'uke' && s == 0 ? 9 : 0); if (!best || c < best.c) best = { s, f, c }; } }); return best && { s: best.s, f: best.f }; }
export function tab(s, inst) { if (s.tabs) { const o = []; let t = 0; for (const b of s.tabs.split('|')) for (const k of b.split(' ')) { const d = b == '03' ? 3 : 1, f = b == '03' ? 0 : +k; o.push({ t, d, s: 5, f, m: 64 + f }); t += d; } return o; } return melody(s, 0).map(n => ({ ...n, ...place(n.m, inst) })); }
/* ---------- 배우기 ---------- */
const ALT = (L, n) => Array.from({ length: n }, (_, i) => L[i % L.length]);
export const LEARN = {
  gita: [
    { t: '줄 여섯 개', s: '굵은 <b>6줄</b>부터 가는 <b>1줄</b>까지 하나씩 튕겨요.', why: '굵고 무거운 줄은 천천히 떨려서 낮은 소리가 나요.', k: 'seq', L: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]] },
    { t: '쓸어내리기', s: '굵은 줄에서 가는 줄 쪽으로 <b>한 번에</b> 쓸어요. 네 번.', why: '이것이 다운 스트로크예요. 악보에는 ↓ 로 적어요.', k: 'strum', L: [1, 1, 1, 1] },
    { t: '올려 치기', s: '이번에는 <b>내려갔다 올라와요</b>. ↓ ↑ 를 세 번씩.', why: '올려 칠 때는 가는 줄 서너 개만 스쳐도 충분해요.', k: 'strum', L: [1, -1, 1, -1, 1, -1] },
    { t: '칸 짚기', s: '왼손으로 <b>1줄의 칸</b>을 누른 채, 오른손으로 1줄을 튕겨요.', why: '줄을 누르면 떨리는 길이가 짧아져서 높은 소리가 나요. 한 칸이 반음이에요.', k: 'seq', L: [[5, 1], [5, 3], [5, 1], [5, 0]] },
    { t: '첫 코드 Em', s: '점 두 개를 짚고 <b>여섯 줄을 쓸어요</b>. 네 번.', why: '코드는 여러 음을 함께 내는 거예요. 손가락은 쇠막대 바로 뒤에 세워요.', k: 'chord', L: ALT(['Em'], 4) },
    { t: 'Am 코드', s: '손가락 셋을 짚고 <b>5줄부터</b> 쓸어요. 네 번.', why: '×가 붙은 6줄은 치지 않아야 소리가 맑아요.', k: 'chord', L: ALT(['Am'], 4) },
    { t: 'Em과 Am 바꾸기', s: '두 번씩 치고 코드를 바꿔요. 손가락을 함께 옮겨요.', why: '코드 바꾸기가 기타의 절반이에요. 느려도 괜찮아요.', k: 'chord', L: ['Em', 'Em', 'Am', 'Am', 'Em', 'Em', 'Am', 'Am'] },
    { t: 'C 코드', s: '계단처럼 짚고 <b>5줄부터</b> 쓸어요.', why: 'Am 에서 약손가락 하나만 옮기면 C 가 돼요.', k: 'chord', L: ['Am', 'C', 'Am', 'C'] },
    { t: 'D 코드', s: '세모 모양으로 짚고 <b>4줄부터</b> 네 줄만 쓸어요.', why: '굵은 두 줄은 비워요.', k: 'chord', L: ALT(['D'], 4) },
    { t: 'G 코드', s: '양 끝 줄을 짚고 <b>여섯 줄 모두</b> 쓸어요.', why: '가장 크고 시원하게 울리는 코드예요.', k: 'chord', L: ALT(['G'], 4) },
    { t: '네 코드로 한 바퀴', s: 'G → D → Em → C. 이 차례로 <b>수많은 노래</b>를 칠 수 있어요.', why: '이 네 코드만으로 칠 수 있는 노래가 아주 많아요.', k: 'chord', L: ['G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C'] },
    { t: '다운 업 리듬', s: '똑딱 소리에 맞춰 <b>↓ ↓↑ ↑↓↑</b>. 손은 쉬지 않고 오르내려요.', why: '가장 많이 쓰는 통기타 리듬이에요.', k: 'pat', ch: 'G', pat: [[0, 1], [1, 1], [1.5, -1], [2.5, -1], [3, 1], [3.5, -1]], bars: 3, bpm: 66 },
    { t: '손가락으로 뜯기', s: 'C 를 짚고 빛나는 줄을 <b>하나씩</b> 튕겨요.', why: '엄지는 굵은 줄, 검지·가운데·약손은 3·2·1줄을 맡아요.', k: 'arp', ch: 'C', L: [1, 3, 4, 5, 4, 3, 1, 3, 4, 5, 4, 3] },
    { t: '손바닥으로 막기', s: '<b>줄 끝(브리지)</b>을 손으로 누른 채 줄을 튕겨요. 네 번.', why: '떨림을 살짝 막으면 “둥둥” 짧은 소리가 나요.', k: 'mute', L: [0, 0, 0, 0] },
    { t: 'F 코드', s: '검지 하나로 <b>1·2줄을 함께</b> 눌러요. 1줄에서 2줄로 밀어도 돼요.', why: '모두가 어려워하는 코드예요. 여기까지 오면 노래를 칠 수 있어요.', k: 'chord', L: ['F', 'F', 'C', 'F'] }],
  uke: [
    { t: '줄 네 개', s: '위 줄부터 <b>솔 · 도 · 미 · 라</b> 하나씩 튕겨요.', why: '우쿨렐레는 맨 위 줄이 오히려 높은 솔이에요.', k: 'seq', L: [[0, 0], [1, 0], [2, 0], [3, 0]] },
    { t: '쓸어내리기', s: '네 줄을 <b>한 번에</b> 쓸어요. 네 번.', why: '검지 손톱으로 가볍게 스쳐요.', k: 'strum', L: [1, 1, 1, 1] },
    { t: '올려 치기', s: '내려갔다 올라와요. <b>↓ ↑</b> 를 세 번씩.', why: '손목에 힘을 빼고 부채질하듯이.', k: 'strum', L: [1, -1, 1, -1, 1, -1] },
    { t: '칸 짚기', s: '왼손으로 <b>1줄의 칸</b>을 누른 채 1줄을 튕겨요.', why: '줄이 짧아지면 높은 소리가 나요. 한 칸이 반음이에요.', k: 'seq', L: [[3, 2], [3, 3], [3, 2], [3, 0]] },
    { t: '첫 코드 C', s: '<b>1줄 3칸</b> 하나만 짚고 네 줄을 쓸어요.', why: '손가락 하나로 끝나는 가장 쉬운 코드예요.', k: 'chord', L: ALT(['C'], 4) },
    { t: 'Am 코드', s: '<b>4줄 2칸</b> 하나만 짚고 쓸어요.', why: 'C 보다 조금 쓸쓸한 소리예요.', k: 'chord', L: ['Am', 'Am', 'C', 'Am'] },
    { t: 'F 코드', s: 'Am 에서 <b>검지 하나만</b> 더 얹어요.', why: '가운뎃손가락은 그대로 두는 것이 비결이에요.', k: 'chord', L: ['Am', 'F', 'Am', 'F'] },
    { t: 'G7 코드', s: '<b>작은 세모</b> 모양으로 짚어요.', why: 'C 로 돌아가고 싶어지는 소리예요.', k: 'chord', L: ['G7', 'G7', 'C', 'G7'] },
    { t: '네 코드로 한 바퀴', s: 'C → Am → F → G7. 이 차례로 <b>많은 노래</b>를 칠 수 있어요.', why: '다음에 짚을 모양을 미리 떠올려요.', k: 'chord', L: ['C', 'Am', 'F', 'G7', 'C', 'Am', 'F', 'G7'] },
    { t: '다운 업 리듬', s: '똑딱 소리에 맞춰 <b>↓ ↓↑ ↑↓↑</b>.', why: '우쿨렐레에서 가장 많이 쓰는 리듬이에요.', k: 'pat', ch: 'C', pat: [[0, 1], [1, 1], [1.5, -1], [2.5, -1], [3, 1], [3.5, -1]], bars: 3, bpm: 70 },
    { t: '손가락으로 뜯기', s: 'F 를 짚고 빛나는 줄을 <b>하나씩</b> 튕겨요.', why: '엄지·검지·가운데·약손이 한 줄씩 맡아요.', k: 'arp', ch: 'F', L: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1] }]
};
