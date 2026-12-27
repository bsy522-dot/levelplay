// 노래책: 저작권이 끝난 곡만. 음 높이·길이는 악보 자료(위키백과 악보, Mutopia LilyPond)와 하나하나 맞춰 봄(자료\facts.json)
// 적는 법: 음이름+옥타브(c4 = 가운데 도), 길이 w=4 h=2 q=1 e=½ s=¼ t=⅓(셋잇단 8분) x=⅛, '.' 점, '~' 다음 같은 음과 이음, '-3' 손가락, '+' 화음, r 쉼, '|' 마디
const rep = (s, n) => Array(n).fill(s).join(' | ');
const PRE = ['c4 e4 g4 c5 e5', 'c4 d4 a4 d5 f5', 'b3 d4 g4 d5 f5', 'c4 e4 g4 c5 e5', 'c4 e4 a4 e5 a5', 'c4 d4 f#4 a4 d5', 'b3 d4 g4 d5 g5', 'b3 c4 e4 g4 c5', 'a3 c4 e4 g4 c5', 'd3 a3 d4 f#4 c5', 'g3 b3 d4 g4 b4', 'g3 bb3 e4 g4 c#5', 'f3 a3 d4 a4 d5', 'f3 ab3 d4 f4 b4', 'e3 g3 c4 g4 c5', 'e3 f3 a3 c4 f4', 'd3 f3 a3 c4 f4', 'g2 d3 g3 b3 f4', 'c3 e3 g3 c4 e4', 'c3 g3 bb3 c4 e4', 'f2 f3 a3 c4 e4', 'f#2 c3 a3 c4 eb4', 'ab2 f3 b3 c4 d4', 'g2 f3 g3 b3 d4', 'g2 e3 g3 c4 e4', 'g2 d3 g3 c4 f4', 'g2 d3 g3 b3 f4', 'g2 eb3 a3 c4 f#4', 'g2 e3 g3 c4 g4', 'g2 d3 g3 c4 f4', 'g2 d3 g3 b3 f4', 'c2 c3 g3 bb3 e4'].map(s => s.split(' '));
const pre = { R: PRE.map(([, , a, b, c]) => `re ${a}s ${b} ${c} ${a} ${b} ${c} re ${a}s ${b} ${c} ${a} ${b} ${c}`).join(' | ') + ' | re f3s a3 c4 f4 c4 a3 c4 a3 f3 a3 f3 d3 f3 d3 | re g4s b4 d5 f5 d5 b4 d5 b4 g4 b4 d4 f4 e4 d4 | e4+g4+c5w', L: [PRE.map(([a]) => `${a}h ${a}h`).join(' | ') + ' | c2w | c2w | c2w', PRE.map(([, b]) => `rs ${b}e.~ ${b}q rs ${b}e.~ ${b}q`).join(' | ') + ' | rs c3e.~ c3h. | rs b2e.~ b2h. | c3w'] };
const eA = 'e5s d#5 e5 b4 d5 c5 | a4e rs c4 e4 a4 | b4e rs e4 g#4 b4 | c5e rs e4 e5 d#5 | e5s d#5 e5 b4 d5 c5 | a4e rs c4 e4 a4 | b4e rs e4 c5 b4', eL = 'rq. | a2s e3 a3 re. | e2s e3 g#3 re. | a2s e3 a3 re. | rq. | a2s e3 a3 re. | e2s e3 g#3 re.';
const mbA = 'b2e c#3 d3 e3 f#3 d3 f#3q | f3e c#3 f3q e3e c3 e3q | b2e c#3 d3 e3 f#3 d3 f#3 b3 | a3e f#3 d3 f#3 a3h', mb = mbA.replace(/([a-g]#?)([23])/g, (_, a, o) => a + (+o + 1));
const nR = 'g4q re d4e g4q re d4e | g4e d4 g4 b4 d5q rq | c5q re a4e c5q re a4e | c5e a4 f#4 a4 d4q rq', nL = nR.replace(/([a-g]#?)([45])/g, (_, a, o) => a + (o - 1));
const ar = 'f4q.~ f4q g4e f4q g4e | a4q g4e f4q d4e c4q d4e | f4q.~ f4q g4e f4q. | f4q.~ f4q. rq.';
export const SONGS = [
  { id: 'star', t: '작은 별', by: '프랑스 민요 · 1761', lv: 1, ts: [4, 4], bpm: 96, pos: { R: 'c4', L: 'c3' }, why: '다섯 손가락이 제자리에서 치는 첫 노래',
    R: 'c4q c4 g4-4 g4-4 | a4-5 a4-5 g4h-4 | f4q f4 e4 e4 | d4 d4 c4h | g4q g4 f4 f4 | e4 e4 d4h | g4q g4 f4 f4 | e4 e4 d4h | c4q c4 g4-4 g4-4 | a4-5 a4-5 g4h-4 | f4q f4 e4 e4 | d4 d4 c4h',
    L: 'c3w | f3h c3 | f3 c3 | g3 c3 | c3 f3 | c3 g3 | c3 f3 | c3 g3 | c3w | f3h c3 | f3 c3 | g3 c3' },
  { id: 'nabi', t: '나비야', by: '독일 민요(Hänschen klein)', lv: 1, ts: [4, 4], bpm: 100, pos: { R: 'c4', L: 'c3' }, why: '도레미파솔이 모두 나오는 노래',
    R: 'g4q e4 e4h | f4q d4 d4h | c4q d4 e4 f4 | g4 g4 g4h | g4q e4 e4h | f4q d4 d4h | c4q e4 g4 g4 | c4h rh | d4q d4 d4 d4 | d4 e4 f4h | e4q e4 e4 e4 | e4 f4 g4h | g4q e4 e4h | f4q d4 d4h | c4q e4 g4 g4 | c4w',
    L: 'c3w | g3 | c3 | c3 | c3 | g3 | c3 | c3h rh | g3w | g3 | c3 | c3 | c3 | g3 | c3 | c3' },
  { id: 'london', t: '런던 다리', by: '영국 민요 · 1744', lv: 1, ts: [4, 4], bpm: 104, pos: { R: 'd4', L: 'c3' }, why: '엄지를 레에 두고 치는 노래',
    R: 'g4q. a4e g4q f4 | e4 f4 g4h | d4q e4 f4h | e4q f4 g4h | g4q. a4e g4q f4 | e4 f4 g4h | d4h g4 | e4q-2 c4h.-1',
    L: 'c3w | c3 | g3 | c3 | c3 | c3 | g3 | c3' },
  { id: 'row', t: '노 젓기', by: '미국 동요 · 1852', lv: 1, ts: [6, 8], bpm: 104, pos: { R: 'c4', L: 'c3' }, why: '한 박을 셋으로 나누는 흔들흔들 박자',
    R: 'c4q. c4 | c4q d4e e4q. | e4q d4e e4q f4e | g4h. | c5e c5 c5 g4 g4 g4 | e4 e4 e4 c4 c4 c4 | g4q f4e e4q d4e | c4h.',
    L: 'c3h. | c3 | c3 | c3 | c3 | c3 | g3 | c3' },
  { id: 'joy', t: '환희의 송가', by: '베토벤 · 교향곡 9번', lv: 1, ts: [4, 4], bpm: 108, pos: { R: 'c4', L: 'c3' }, why: '건반을 한 칸씩 걸어가듯 치는 노래',
    R: 'e4q e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | e4q. d4e d4h | e4q e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4q. c4e c4h | d4q d4 e4 c4 | d4 e4e f4 e4q c4 | d4 e4e f4 e4q d4 | c4 d4 g3 e4~ | e4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 | d4q. c4e c4h',
    L: 'c3w | g3 | c3 | g3 | c3 | g3 | c3 | g3h c3 | g3 c3 | g3 c3 | g3w | c3 | c3 | g3 | c3 | g3h c3' },
  { id: 'jacques', t: '자크 형제 (돌림노래)', by: '프랑스 민요 · 1811', lv: 2, ts: [4, 4], bpm: 100, pos: { R: 'c4', L: 'c3' }, why: '두 손이 같은 노래를 쫓아가며 치는 돌림노래',
    R: 'c4q d4 e4 c4 | c4 d4 e4 c4 | e4 f4 g4h | e4q f4 g4h | g4e-4 a4-5 g4-4 f4-3 e4q-2 c4-1 | g4e-4 a4-5 g4-4 f4-3 e4q-2 c4-1 | c4 g3 c4h | c4q g3 c4h | rw | rw',
    L: 'rw | rw | c3q d3 e3 c3 | c3 d3 e3 c3 | e3 f3 g3h | e3q f3 g3h | g3e-2 a3-1 g3-2 f3-3 e3q-4 c3-5 | g3e-2 a3-1 g3-2 f3-3 e3q-4 c3-5 | c3 g2 c3h | c3q g2 c3h' },
  { id: 'night', t: '고요한 밤', by: '그루버', lv: 2, ts: [6, 8], bpm: 84, why: '한 손이 한 옥타브를 넘나드는 노래',
    R: 'g4q. a4e g4q | e4h. | g4q. a4e g4q | e4h. | d5h d5q | b4h. | c5h c5q | g4h. | a4h a4q | c5q. b4e a4q | g4q. a4e g4q | e4h. | a4h a4q | c5q. b4e a4q | g4q. a4e g4q | e4h. | d5h d5q | f5q. d5e b4q | c5h. | e5h rq | c5q. g4e e4q | g4q. f4e d4q | c4h.~ | c4h rq',
    L: 'c3h. | c3 | c3 | c3 | g2 | g2 | c3 | c3 | f3 | f3 | c3 | c3 | f3 | f3 | c3 | c3 | g2 | g2 | c3 | c3 | c3 | g2 | c3~ | c3h rq' },
  { id: 'arirang', t: '아리랑', by: '우리 민요', lv: 2, ts: [9, 8], bpm: 96, why: '세 박씩 굽이치는 우리 장단',
    R: 'c4q.~ c4q d4e c4q d4e | f4q.~ f4q g4e f4q g4e | a4q. g4e a4e g4e f4q d4e | c4q.~ c4q d4e c4e d4e re | ' + ar + ' | c5q.~ c5q. c5q. | c5q. a4q. g4q. | a4q. g4q a4e f4q d4e | c4q.~ c4q d4e c4e d4e re | ' + ar,
    L: rep('f2q. c3 f3', 15) + ' | f2+c3h. rq.' },
  { id: 'brahms', t: '자장가', by: '브람스', lv: 2, ts: [3, 4], pk: 1, bpm: 88, why: '부드럽게 이어 치는 3박자 노래',
    R: 'e4e e4 | g4q. e4e e4q | g4q rq e4e g4 | c5q b4q. a4e | a4q g4 d4e e4 | f4q d4 d4e e4 | f4q rq d4e f4 | b4e a4 g4q b4 | c5q rq c4e c4 | c5h a4e f4 | g4h e4e c4 | f4q g4 a4 | g4h c4e c4 | c5h a4e f4 | g4h e4e c4 | f4q e4 d4 | c4h',
    L: 'rq | c3h. | c3 | g2 | g2 | g2 | g2 | g2 | c3 | f2 | c3 | f2 | c3 | f2 | c3 | g2 | c3h' },
  { id: 'grace', t: '어메이징 그레이스', by: '미국 찬송 곡조 · 1829', lv: 2, ts: [3, 4], bpm: 76, why: '길게 노래하듯 치는 3박자',
    R: 'rq rq d4 | g4h b4e g4 | b4h a4q | g4h e4q | d4h d4q | g4h b4e g4 | b4h a4q | d5h b4q | d5q. b4e d5 b4 | g4h d4q | e4q. g4e g4 e4 | d4h d4q | g4h b4e g4 | b4h a4q | g4h.',
    L: 'rh. | g2h. | g2 | c3 | g2 | g2 | d3 | d3 | g2 | g2 | c3 | g2 | g2 | d3 | g2' },
  { id: 'nacht', t: '작은 밤의 음악', by: '모차르트', lv: 2, ts: [4, 4], bpm: 120, why: '두 손이 한 옥타브 떨어져 똑같이 치기',
    R: nR + ' | ' + nR + ' | g4+b4+d5h rh', L: nL + ' | ' + nL + ' | g2+g3h rh' },
  { id: 'minuet', t: '미뉴에트 G장조', by: '페촐트 (바흐 노트)', lv: 3, ts: [3, 4], bpm: 112, why: '오른손 노래와 왼손 베이스가 함께 걷기',
    R: 'd5q g4e a4 b4 c5 | d5q g4 g4 | e5q c5e d5 e5 f#5 | g5q g4 g4 | c5q d5e c5 b4 a4 | b4q c5e b4 a4 g4 | f#4q g4e a4 b4 g4 | a4h. | d5q g4e a4 b4 c5 | d5q g4 g4 | e5q c5e d5 e5 f#5 | g5q g4 g4 | c5q d5e c5 b4 a4 | b4q c5e b4 a4 g4 | a4q b4e a4 g4 f#4 | g4h. | b5q g5e a5 b5 g5 | a5q d5e e5 f#5 d5 | g5q e5e f#5 g5 d5 | c#5q b4e c#5 a4q | a4e b4 c#5 d5 e5 f#5 | g5q f#5 e5 | f#5q a4 c#5 | d5h. | d5q g4e f#4 g4q | e5q g4e f#4 g4q | d5q c5 b4 | a4e g4 f#4 g4 a4q | d4e e4 f#4 g4 a4 b4 | c5q b4 a4 | b4e d5 g4q f#4 | b3+d4+g4h.',
    L: ['g3+b3+d4h a3q | b3h. | c4h. | b3h. | a3h. | g3h. | d4q b3 g3 | d4q d3e c4 b3 a3 | b3h a3q | g3q b3 g3 | c4h. | b3q c4e b3 a3 g3 | a3h f#3q | g3h b3q | c4q d4 d3 | g3h g2q | g3h. | f#3h. | e3q g3 e3 | a3h a2q | a3h. | b3q d4 c#4 | d4q f#3 a3 | d4q d3 c4 | b3h b3q | c4h c4q | b3q a3 g3 | d4h rq | d3h. | e3q g3 f#3 | g3q b2 d3 | g3q d3 g2',
      rep('rh.', 24) + ' | rq d4h | rq e4h | rh. | rh. | rq rq f#3q | rh. | rh. | rh.'] },
  { id: 'mountain', t: '산속 왕의 궁전에서', by: '그리그', lv: 3, ts: [4, 4], bpm: 120, why: '같은 가락이 낮은 곳에서 높은 곳으로 올라가요',
    R: rep('rw', 4) + ' | ' + mb + ' | f#4e g#4 a#4 b4 c#5 a#4 c#5q | d5e a#4 d5q c#5e a#4 c#5q | f#4e g#4 a#4 b4 c#5 a#4 c#5q | d5e a#4 d5q c#5h', L: mbA + ' | ' + rep('rw', 8) },
  { id: 'canon', t: '캐논', by: '파헬벨', lv: 3, ts: [4, 4], bpm: 66, why: '왼손이 같은 여덟 음을 되풀이하는 바탕 위에 노래',
    R: 'rw | rw | f#5q e5 d5 c#5 | b4 a4 b4 c#5 | d5 c#5 b4 a4 | g4 f#4 g4 e4 | d4e f#4 a4 g4 f#4 d4 f#4 e4 | d4 b3 d4 a4 g4 b4 a4 g4 | f#4 d4 e4 c#5 d5 f#5 a5 a4 | b4 g4 a4 f#4 d4 d5 d5e. c#5s | a4+d5w',
    L: rep('d3q a2 b2 f#2 | g2 d2 g2 a2', 5) + ' | d2+d3w' },
  { id: 'elise', t: '엘리제를 위하여', by: '베토벤', lv: 3, ts: [3, 8], pk: .5, bpm: 66, why: '두 손이 주고받으며 하나의 가락을 만들어요',
    R: `e5s d#5 | ${eA} | a4q e5s d#5 | ${eA} | a4e rs b4 c5 d5 | e5e. g4s f5 e5 | d5e. f4s e5 d5 | c5e. e4s d5 c5 | b4e rs e4 e5 rs | rs e5 e6 rs rs d#5 | e5e rs d#5 e5 d#5 | ${eA} | a4q.`,
    L: `re | ${eL} | a2s e3 a3 re. | ${eL} | a2s e3 a3 re. | c3s g3 c4 rs re | g2s g3 b3 rs re | a2s e3 a3 rs re | e2s e3 e4 rs rs e4 | e5s rs rs d#5 e5 rs | rs d#5 e5 rs re | ${eL} | a2s e3 a3 re.` },
  { id: 'prelude', t: '프렐류드 C장조', by: '바흐 · 평균율 1권', lv: 4, ts: [4, 4], bpm: 66, why: '화음을 한 음씩 펼쳐 치는 법', R: pre.R, L: pre.L },
  { id: 'moon', t: '월광 소나타 1악장', by: '베토벤', lv: 4, ts: [4, 4], bpm: 54, ped: 2, why: '셋잇단 물결 위에 노래를 얹기',
    R: ['g#3t c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 | g#3t c#4 e4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 | a3t c#4 e4 a3 c#4 e4 a3 d4 f#4 a3 d4 f#4 | g#3t b#3 f#4 g#3 c#4 e4 g#3 c#4 d#4 f#3 b#3 d#4 | e3t g#3 c#4 g#3 c#4 e4 g#3 c#4 e4 g#3 c#4 e4 | g#3t d#4 f#4 g#3 d#4 f#4 g#3 d#4 f#4 g#3 d#4 f#4 | g#3t c#4 e4 g#3 c#4 e4 a3 c#4 f#4 a3 c#4 f#4 | g#3t b3 e4 g#3 b3 e4 a3 b3 d#4 a3 b3 d#4 | g#3t b3 e4 g#3 b3 e4 g#3 b3 e4 g#3 b3 e4',
      'rw | rw | rw | rw | rh rq g#4e. g#4s | g#4h. g#4e. g#4s | g#4h a4h | g#4h f#4q b4q | e4q rq rh'],
    L: 'c#2+c#3w | b1+b2w | a1+a2h f#1+f#2h | g#1+g#2h g#1+g#2h | c#2+g#2+c#3w | b#1+g#2+b#2w | c#2+c#3h f#1+f#2h | b1+b2h b1+b2h | e2+e3w' },
  { id: 'satie', t: '짐노페디 1번', by: '사티', lv: 4, ts: [3, 4], bpm: 72, ped: 3, why: '천천히, 소리가 사라지는 것까지 듣기',
    R: 'rh. | rh. | rh. | rh. | rq f#5 a5 | g5 f#5 c#5 | b4 c#5 d5 | a4h. | f#4h.~ | f#4h.~ | f#4h.~ | f#4h.',
    L: rep('g2q b3+d4+f#4h | d2q a3+c#4+f#4h', 6) },
  { id: 'turca', t: '터키 행진곡', by: '모차르트', lv: 4, ts: [2, 4], pk: 1, bpm: 116, why: '빠른 16분음표를 고르게 굴리기',
    R: ['b4s a4 g#4 a4 | c5e re d5s c5 b4 c5 | e5e re f5s e5 d#5 e5 | b5s a5 g#5 a5 b5 a5 g#5 a5 | c6q a5e c6 | b5e f#5+a5 e5+g5 f#5+a5 | b5e f#5+a5 e5+g5 f#5+a5 | b5e f#5+a5 e5+g5 d#5+f#5 | e5q c5+e5e d5+f5 | e5+g5e e5+g5 a5s g5 f5 e5 | d5q c5+e5e d5+f5 | e5+g5e e5+g5 a5s g5 f5 e5 | b4+d5q a4+c5e b4+d5 | c5+e5e c5+e5 f5s e5 d5 c5 | b4q a4+c5e b4+d5 | c5+e5e c5+e5 f5s e5 d5 c5 | g#4+b4q b4s a4 g#4 a4 | c5e re d5s c5 b4 c5 | e5e re f5s e5 d#5 e5 | b5s a5 g#5 a5 b5 a5 g#5 a5 | c6e re a5 b5 | c6e b5 a5 g#5 | a5e e5 f5 d5 | c5q b4e. a4x b4 | a4q',
      'rq | ' + rep('rh', 9) + ' | b4e g4 rq | ' + rep('rh', 3) + ' | g#4e e4 rq | ' + rep('rh', 9) + ' | rq'],
    L: 'rq | a3e c4+e4 c4+e4 c4+e4 | a3e c4+e4 c4+e4 c4+e4 | a3e c4+e4 a3 c4+e4 | a3e c4+e4 c4+e4 c4+e4 | e3e b3+e4 b3+e4 b3+e4 | e3e b3+e4 b3+e4 b3+e4 | e3e b3+e4 b3+e4 b2+b3 | e3q rq | c3e c4 e3 e4 | g3q rq | c3e c4 e3 e4 | g3q rq | a2e a3 c3 c4 | e3q rq | a2e a3 c3 c4 | e3q rq | a3e c4+e4 c4+e4 c4+e4 | a3e c4+e4 c4+e4 c4+e4 | a3e c4+e4 a3 c4+e4 | f3e a3+d#4 a3+d#4 a3+d#4 | e3e a3+e4 d3 f3+b3 | c3e e3+a3 d3 f3+b3 | e3+a3e e3+a3 e3+g#3 e3+g#3 | a2+a3q' },
  { id: 'k545', t: '소나타 다장조 K.545', by: '모차르트', lv: 4, ts: [4, 4], bpm: 112, why: '왼손 알베르티 반주와 오른손 음계',
    R: 'c5h e5q g5 | b4q. c5s d5 c5q rq | a5h g5q c6 | g5q f5e e5s f5 e5q rq | a4e b4s c5 d5 e5 f5 g5 a5 g5 f5 e5 d5 c5 b4 a4 | g4e a4s b4 c5 d5 e5 f5 g5 f5 e5 d5 c5 b4 a4 g4 | f4e g4s a4 b4 c5 d5 e5 f5 e5 d5 c5 b4 a4 g4 f4 | e4e f4s g4 a4 b4 c5 d5 e5 d5 c5 b4 a4 g4 f4 e4 | d4e e4s f4 g4 a4 b4 c#5 d5 a4 b4 c#5 d5 e5 f5 g5 | a5s b5 c6 b5 a5 g5 f5 e5 f5 g5 a5 g5 f5 e5 d5 c5 | b4e g5 e5 c5 d5 g5 e5 c5 | d5q b4+d5+g5 g4 rq',
    L: 'c4e g4 e4 g4 c4 g4 e4 g4 | d4e g4 f4 g4 c4 g4 e4 g4 | c4e a4 f4 a4 c4 g4 e4 g4 | b3e g4 d4 g4 c4 g4 e4 g4 | f4q rq rq f3+c4 | e3+c4q rq rq e3+c4 | d3+c4q rq rq d3+b3 | c3+c4q rq rq c3+e3 | f3+a3w | f3q. g3e a3q. f#3e | g2s b2 d3 g3 g2 c3 e3 g3 g2 b2 d3 g3 g2 c3 e3 g3 | g2q g3 g2 rq' }
];
export const LV = ['', '첫걸음', '두 손', '클래식', '원곡처럼'];
/* ---------- 풀기 ---------- */
const DUR = { w: 4, h: 2, q: 1, e: .5, s: .25, t: 1 / 3, x: .125 }, SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const midi = p => { const m = /^([a-g])(#|b)?(-?\d)$/.exec(p); if (!m) throw new Error('음 ' + p); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0); };
const TOK = /^((?:[a-g](?:#|b)?\d|r)(?:\+[a-g](?:#|b)?\d)*)([whqestx]?)(\.?)(~?)(?:-(\d))?$/;
/* 한 성부: 마디마다 박 수를 함께 돌려준다. 이음표는 같은 음을 합친다 */
export function voice(src, hand) {
  const ev = [], bars = []; let t = 0, d = 1, b = 0, tie = {};
  for (const tk of src.trim().split(/\s+/)) {
    if (tk == '|') { bars.push(b); b = 0; continue; }
    const m = TOK.exec(tk); if (!m) throw new Error('읽을 수 없는 표시 ' + tk);
    if (m[2]) d = DUR[m[2]] * (m[3] ? 1.5 : 1); else if (m[3]) d = d * 1.5;
    if (m[1] != 'r') for (const p of m[1].split('+')) { const n = midi(p), o = tie[n]; if (o && Math.abs(o.t + o.d - t) < 1e-6) { o.d += d; if (!m[4]) delete tie[n]; continue; } const e = { m: n, t, d, h: hand, f: m[5] ? +m[5] : 0 }; ev.push(e); if (m[4]) tie[n] = e; else delete tie[n]; }
    t += d; b += d;
  }
  bars.push(b); return { ev, bars, len: t };
}
/* 마디 박 수 검사: 첫 마디는 못갖춘마디(pk)일 수 있고, 마지막 마디는 그만큼 짧을 수 있다 */
export function check(s) {
  const bl = s.ts[0] * 4 / s.ts[1], err = [], lens = [], eq = (a, b) => Math.abs(a - b) < 1e-6;
  for (const h of ['R', 'L']) for (const [i, src] of [].concat(s[h]).entries()) {
    let v; try { v = voice(src, h); } catch (e) { err.push(`${s.id} ${h}${i}: ${e.message}`); continue; } lens.push(v.len);
    v.bars.forEach((b, j) => { const first = j == 0 && s.pk, last = j == v.bars.length - 1; const ok = first ? eq(b, s.pk) : last ? eq(b, bl) || (s.pk && eq(b, bl - s.pk)) : eq(b, bl); if (!ok) err.push(`${s.id} ${h}${i} ${j + (s.pk ? 0 : 1)}마디: ${+b.toFixed(3)}박 (≠${bl})`); });
  }
  if (lens.some(l => !eq(l, lens[0]))) err.push(`${s.id}: 성부 길이가 다름 ${lens.map(l => +l.toFixed(3))}`); return err;
}
/* 노래 하나를 음표 목록으로: 같은 건반이 겹치면 앞 음을 뒤 음 직전에 끊는다(한 건반은 한 번에 하나) */
const WK = [0, 2, 4, 5, 7, 9, 11], wn = m => Math.floor(m / 12) * 7 + WK.indexOf(m % 12);
export function notes(s) {
  if (s.q) return famNotes(s); const ev = []; for (const h of ['R', 'L']) for (const src of [].concat(s[h])) ev.push(...voice(src, h).ev);
  ev.sort((a, b) => a.t - b.t || a.m - b.m); const last = {};
  for (const e of ev) { const o = last[e.m]; if (o && o.t + o.d > e.t - .02) o.d = Math.max(.05, e.t - o.t - .02); last[e.m] = e; }
  if (s.pos) for (const e of ev) if (!e.f && s.pos[e.h] && WK.includes(e.m % 12)) { const k = wn(e.m) - wn(midi(s.pos[e.h])); const f = e.h == 'R' ? k + 1 : 5 - k; if (f >= 1 && f <= 5) e.f = f; }
  ev.forEach((e, i) => e.i = i); return ev;
}
/* 우리 노래(가족이 넣은 노래): q = [[건반, 박], ...] 차례로(0 은 쉼), 오른손 한 줄. 흰 건반 다섯 개 안에 들면 손가락 번호도 붙임 */
function famNotes(s) {
  const ev = []; let t = 0; for (const [m, d] of s.q) { if (m) ev.push({ m, t, d, h: 'R', f: 0 }); t += d; }
  const w = ev.filter(e => WK.includes(e.m % 12)).map(e => wn(e.m)), lo = Math.min(...w), hi = Math.max(...w);
  if (w.length && hi - lo <= 4) for (const e of ev) if (WK.includes(e.m % 12)) e.f = wn(e.m) - lo + 1;
  for (let i = 1; i < ev.length; i++) { const o = ev[i - 1], e = ev[i]; if (o.m == e.m && o.t + o.d > e.t - .02) o.d = Math.max(.05, e.t - o.t - .02); } // 같은 음을 잇달아 치면 앞 음을 살짝 끊음
  ev.forEach((e, i) => e.i = i); return ev;
}
export const beatLen = s => s.ts[0] * 4 / s.ts[1];
