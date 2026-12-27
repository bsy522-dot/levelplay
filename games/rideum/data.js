// 놀이마다 치는 자리(줄 단위)와 가락. 가락은 세마치의 아리랑(민요) 말고는 모두 이 게임에서 새로 지은 오음음계(근거: 자료\사실확인_장단.md)
// 치는 자리: K 왼손(쿵) · T 오른손(덕) · D 두 손(덩) · 작은 글자는 함께 치는 이가 먼저 들려줌 · _ 쉼 · . 이어짐. 한 글자 = 한 칸
// 가락: 한 토막 = 한 칸, '-' 앞 음을 이어 감, '.' 쉼
const T4 = { // 4박, 한 박 두 칸 (사장조 오음)
  tteok: ['G4 - A4 B4 D5 - B4 -', 'A4 - B4 A4 G4 - E4 -', 'D4 - E4 G4 A4 - G4 A4', 'B4 - A4 - G4 - - .', 'D5 - D5 E5 D5 - B4 -', 'A4 - B4 D5 B4 - A4 -', 'G4 - E4 G4 A4 - B4 A4', 'G4 - - E4 G4 - - .'],
  neol: ['D4 - - - G4 - A4 -', 'B4 - - - A4 - - -', 'D5 - - - B4 - A4 -', 'G4 - - - A4 - - -', 'E5 - - - D5 - B4 -', 'D5 - - - A4 - - -', 'B4 - A4 - G4 - E4 -', 'G4 - - - - - - .'],
  jegi: ['G4 G4 A4 - B4 - - .', 'B4 B4 A4 - G4 - - .', 'E4 E4 G4 - A4 - G4 -', 'A4 - B4 - A4 - - .', 'D5 D5 B4 - D5 - - .', 'E5 E5 D5 - B4 - - .', 'A4 A4 B4 - A4 - E4 -', 'G4 - - - G4 - - .'],
  sled: ['G4 A4 B4 D5 E5 D5 B4 A4', 'B4 - D5 - E5 - D5 -', 'G5 E5 D5 B4 D5 B4 A4 G4', 'A4 - B4 - A4 - - .', 'D5 E5 D5 B4 A4 B4 D5 B4', 'E5 - E5 D5 B4 - A4 -', 'G4 B4 A4 G4 E4 G4 A4 B4', 'G4 - - - G4 - - .'],
  hwi: ['A4 - A4 C5 D5 - C5 A4', 'G4 - A4 - G4 E4 D4 -', 'A4 - C5 D5 E5 - D5 C5', 'A4 C5 A4 G4 A4 - - .'],
  dda: ['A3 - - - E4 - - -', 'A3 - - - D4 - - -'], buk: ['A4 - - - G4 - - -', 'E4 - G4 - A4 - - .', 'C5 - - - A4 - - -', 'G4 - E4 - D4 - - .', 'A4 - - - C5 - - -', 'D5 - C5 - A4 - - .']
}, T3 = {
  sema: ['D4 - - - - E4 D4 - E4', 'G4 - - - - A4 G4 - A4', 'B4 - - A4 B4 A4 G4 - E4', 'D4 - - - - E4 D4 E4 .', 'G4 - - - - A4 G4 - A4', 'B4 - A4 G4 - E4 D4 - E4', 'G4 - - - - A4 G4 - -', 'G4 - - - - - . . .'], // 아리랑 후렴(우리 민요, 노래방 songs.js 의 가락을 사장조로)
  sema2: ['D5 - - - - - D5 - -', 'D5 - - B4 - - A4 - -', 'B4 - - A4 - B4 G4 - E4', 'D4 - - - - E4 D4 E4 .', 'G4 - - - - A4 G4 - A4', 'B4 - A4 G4 - E4 D4 - E4', 'G4 - - - - A4 G4 - -', 'G4 - - - - - . . .'], // 나를 버리고 가시는 님은 …
  jajin: ['A4 - - A4 - C5 D5 - C5 A4 - .', 'G4 - A4 G4 - E4 D4 - E4 G4 - .', 'A4 - C5 D5 - E5 D5 - C5 A4 - G4', 'A4 - - A4 - - A4 - - - - .'],
  gut: ['E4 - - A4 - B4 A4 - G4 E4 - -', 'D4 - E4 G4 - A4 G4 - E4 D4 - .', 'A4 - B4 D5 - E5 D5 - B4 A4 - G4', 'E4 - G4 A4 - - A4 - - - - .'],
  eot: ['A4 - - C5 - D5 - C5 A4 -', 'G4 - A4 G4 - E4 - D4 E4 -', 'A4 - C5 D5 - E5 - D5 C5 A4', 'G4 - E4 A4 - A4 - - - .']
};
const x = (s, n) => Array(n).fill(s);
/* pl 자리 · bt 한 줄 박 수 · dv 한 박 칸 수 · two 양손 · nm 글자 이름 · how 하는 법 · L[수준] 줄들 */
export const PLAYS = [
  { id: 'tteok', t: '떡메 치기', pl: 'tteok', s: '한 박에 한 번', how: '떡메를 내려칠 때 꾹 눌러요. 뒤집는 손이 빠지면 쳐요', bt: 4, dv: 2, bpm: 84, tune: T4.tteok, key: 0, nm: { K: '쿵' }, ic: 'mallet', end: '쫄깃한 인절미가 됐어요', L: [
    ['K.K.K.K.', 'K.K.K.K.', 'K.K.K._.', 'K.K.K._.', 'K.K.K.K.', 'K._.K._.', 'K.K.K.K.', 'K.K.K._.'],
    ['K.K.K.K.', 'K.K.K._.', 'K.K.KKK.', 'K.K.K._.', 'KKK.KKK.', 'K._.KKK.', 'K.K.KKK.', 'KKK.K._.', 'K.K.K.K.', 'KKK.KKK.', 'K._.KKK.', 'KKK.K._.'],
    ['K.K.KKK.', 'KKK.K._.', 'KKK.KKK.', '_.K.KKK.', 'KKKKK.K.', 'K._.KKK.', 'KKKKKKK.', 'KKK.K._.', '_KK._KK.', 'KKK.KKK.', '_KK.KKK.', 'KKKKK._.']] },
  { id: 'neol', t: '널뛰기', pl: 'neol', s: '길게 기다렸다 한 번', how: '발이 널에 닿을 때 눌러요. 친구가 높이 올라가요', bt: 4, dv: 2, bpm: 92, tune: T4.neol, key: 3, nm: { K: '쿵' }, ic: 'seesaw', end: '담 너머 바다까지 보였어요', L: [
    ['K...K...', 'K...K...', 'K...K...', 'K...K...', 'K...K...', 'K...K...', 'K...K...', 'K..._...'],
    ['K...K...', 'K...K...', 'K.......', 'K.......', 'K...K...', 'K.......', 'K...K...', 'K.......', 'K.K.K...', 'K...K...', 'K.K.K...', 'K..._...'],
    ['K...K...', 'K.......', 'K.K.K...', 'K.......', 'K.K.K.K.', 'K.......', 'K...K.K.', 'K.K.K...', 'K.......', 'K.K.K.K.', 'K...K.K.', 'K..._...']] },
  { id: 'jegi', t: '제기차기', pl: 'jegi', s: '차고, 쉬고', how: '제기가 발등에 내려오면 눌러요. 높이 뜨면 그만큼 쉬어요', bt: 4, dv: 2, bpm: 104, tune: T4.jegi, key: 5, nm: { K: '툭' }, ic: 'jegi', end: '떨어뜨리지 않고 다 찼어요', L: [
    ['K._.K._.', 'K._.K._.', 'K.K.K._.', 'K._.K._.', 'K.K.K._.', 'K._._._.', 'K.K.K._.', 'K._.K._.'],
    ['K._.K._.', 'K.K.K._.', 'K._._.K.', 'K.K.K._.', 'K._.K.K.', 'K._._._.', 'K.K._.K.', 'K._.K._.', '_.K._.K.', '_.K.K._.', 'K.K._.K.', 'K._.K._.'],
    ['K.K.K._.', 'K._._.K.', '_.K._.K.', '_.K.K._.', 'KKK.K._.', 'K._._._.', 'KKK.KKK.', '_.K.K._.', '_.KKK._.', 'K._.KKK.', '_.K._.K.', 'KKK.K._.']] },
  { id: 'sled', t: '얼음 썰매', pl: 'sled', s: '왼손 오른손, 반 박씩', how: '왼쪽과 오른쪽을 번갈아 눌러 꼬챙이로 밀어요', two: 1, bt: 4, dv: 2, bpm: 92, tune: T4.sled, key: 0, nm: { K: '왼', T: '오른', D: '둘' }, ic: 'sled', end: '얼음판을 신나게 달렸어요', L: [
    ['K...T...', 'K...T...', 'K.T.K.T.', 'K.T.K.T.', 'K.T.K._.', 'T.K.T._.', 'K.T.K.T.', 'D...D...'],
    ['K.T.K.T.', 'K.T.KTK.', 'T.K.TKT.', 'KTK.TKT.', 'KTK.TKT.', 'D...D...', 'KTKTK._.', 'TKTKT._.', 'KTK.TKT.', 'KTKTKTK.', 'TKTKTKT.', 'D...D...'],
    ['KTK.TKT.', 'KTKTK.T.', 'KTKTKTKT', 'K.KTK.KT', 'T.TKT.TK', 'D.KTD.KT', 'KKTTKKTT', 'KTKKTKTT', 'KTKKTKTT', 'D.KTD.KT', 'KTKTKTKT', 'D...D...']] },
  { id: 'dadeum', t: '다듬이질', pl: 'dadeum', s: '듣고 그대로', how: '할머니가 먼저 쳐요. 잘 듣고 똑같이 쳐요', bt: 4, dv: 4, bpm: 84, tune: T4.dda, tdv: 2, key: 0, soft: 1, nm: { K: '딱' }, ic: 'bat', end: '빨래가 반듯하게 펴졌어요', L: [
    ['k...k...k...k...', 'K...K...K...K...', 'k...k...k...____', 'K...K...K...____', 'k...k...k.k.k...', 'K...K...K.K.K...', 'k.k.k...k.k.k...', 'K.K.K...K.K.K...'],
    ['k...k...k.k.k...', 'K...K...K.K.K...', 'k.k.k...k.k.k...', 'K.K.K...K.K.K...', 'k.k.k.k.k.k.k...', 'K.K.K.K.K.K.K...', 'k...k.k...k.k...', 'K...K.K...K.K...', 'k.kkk...k.kkk...', 'K.KKK...K.KKK...', 'k.k.kkkkk.k.k...', 'K.K.KKKKK.K.K...'],
    ['k.kkk...k.kkk...', 'K.KKK...K.KKK...', 'k.k.kkkkk.k.k...', 'K.K.KKKKK.K.K...', 'k..k..k.k..k..k.', 'K..K..K.K..K..K.', 'kkk.kkk.kkkkk...', 'KKK.KKK.KKKKK...', 'k..kk..kk.k.k...', 'K..KK..KK.K.K...', 'k.kkk.kkk.kkkkk.', 'K.KKK.KKK.KKKKK.']] },
  { id: 'sema', t: '세마치 장단', pl: 'jang', s: '셋씩 세 박 · 아리랑에 맞춰', how: '왼쪽은 쿵, 오른쪽은 덕, 함께 치면 덩. 아리랑이 흘러요', two: 1, jd: 1, bt: 3, dv: 3, bpm: 72, tune: T3.sema, tl: [...T3.sema.slice(4), ...T3.sema2], key: 0, nm: { K: '쿵', T: '덕', D: '덩' }, ic: 'jang', end: '아리랑 한 자락을 장구로 받쳐 냈어요', L: [
    ['d..d..k..', 'D..D..K..', 'D..D..K..', 'd..d.tkt.', 'D..D.TK..', 'D..D.TK..', 'D..D.TKT.', 'D..D.TKT.'],
    ['d..d.tkt.', 'D..D.TKT.', 'D..D.TKT.', 'D..D.TKT.', 'D..D.TKT.', 'D..D.TKT.', 'D..D.TKTT', 'D..D.TKT.', 'D..D.TKT.', 'D..D.TKTT', 'D..D.TKT.', 'D..D..D..'],
    ['D..D.TKT.', 'D..D.TKTT', 'D.TD.TKT.', 'D..D.TKTT', 'D.TD.TKT.', 'D.TD.TKTT', 'D..KTTKT.', 'D.TD.TKTT', 'D..KTTKT.', 'D.TD.TKTT', 'D.TKTTKT.', 'D..D..D..']] },
  { id: 'jajin', t: '자진모리 장단', pl: 'jang', s: '셋씩 네 박 · 신나는 농악 장단', how: '덩 쿵 쿵덕 쿵. 셋씩 굴러가는 느낌으로', two: 1, jd: 1, bt: 4, dv: 3, bpm: 88, tune: T3.jajin, key: 0, nm: { K: '쿵', T: '덕', D: '덩' }, ic: 'jang', end: '몸이 들썩이는 장단이에요', L: [
    ['d..k..k..k..', 'D..K..K..K..', 'D..K..K..K..', 'd..k..k.tk..', 'D..K..K.TK..', 'D..K..K.TK..', 'D..K..K.TK..', 'D..K..K.TK..'],
    ['d..k..k.tk..', 'D..K..K.TK..', 'D..K..K.TK..', 'D..K..K.TK..', 'D.TK..K.TK..', 'D.TK..K.TK..', 'D..K..K.TK.T', 'D.TK.TK.TK..', 'D..K..K.TK..', 'D.TK..K.TK..', 'D.TK.TK.TK.T', 'D..D..D.....'],
    ['D..K..K.TK..', 'D.TK..K.TK..', 'D.TK.TK.TK.T', 'D.TK..KTTK..', 'D..KTTK.TK..', 'D.TKTTK.TK.T', 'D.TK..KTTK..', 'D..KTTKTTK..', 'D.TK.TK.TK.T', 'D..KTTKTTK..', 'DTTKTTKTTK..', 'D..D..D.....']] },
  { id: 'gut', t: '굿거리 장단', pl: 'jang', s: '셋씩 네 박 · 느긋한 춤 장단', how: '덩 기덕 쿵 더러러러. 어깨춤이 나올 만큼 느긋하게', two: 1, jd: 1, bt: 4, dv: 3, bpm: 62, tune: T3.gut, key: 0, nm: { K: '쿵', T: '덕', D: '덩' }, ic: 'jang', end: '어깨춤이 절로 나는 장단이에요', L: [
    ['d..k..k..k..', 'D..K..K..K..', 'D..K..K..K..', 'd.tk..k.tk..', 'D.TK..K.TK..', 'D.TK..K.TK..', 'D.TK..K.TK..', 'D..K..D.....'],
    ['d.tkt.k.tkt.', 'D.TKT.K.TKT.', 'D.TKT.K.TKT.', 'D.TKT.K.TKT.', 'D.TKT.K.TK..', 'D.TKT.K.TKT.', 'D.TKT.K.TKT.', 'D..K..D.....'],
    ['D.TKT.K.TKT.', 'D.TKT.K.TKTT', 'D.TKTTK.TKTT', 'D.TKT.K.TKT.', 'D.TKTTK.TKTT', 'D.TD.TK.TKTT', 'D.TKTTK.TKTT', 'D..K..D.....']] },
  { id: 'hwi', t: '휘모리 장단', pl: 'jang', s: '휘몰아치는 네 박', how: '덩 덩 쿵덕 쿵. 회오리바람처럼 빠르게', two: 1, jd: 1, bt: 4, dv: 2, bpm: 116, tune: T4.hwi, key: 0, nm: { K: '쿵', T: '덕', D: '덩' }, ic: 'jang', end: '회오리바람 같은 장단이에요', L: [
    ['d.d.k.k.', 'D.D.K.K.', 'D.D.K.K.', 'd.d.ktk.', 'D.D.KTK.', 'D.D.KTK.', 'D.D.KTK.', 'D.D.KTK.', 'D.D.KTK.', 'D...D...'],
    ['d.d.ktk.', 'D.D.KTK.', 'D.D.KTK.', 'D.D.KTK.', 'D.TTKTK.', 'D.TTKTK.', 'D.D.KTK.', 'D.TTKTK.', 'D.TTKTK.', 'D.TTKTK.', 'D.D.KTK.', 'D...D...'],
    ['D.D.KTK.', 'D.TTKTK.', 'D.TTKTK.', 'DTTTKTK.', 'D.TTKTKT', 'D.TTKTKT', 'DTTTKTKT', 'D.TTKTK.', 'KTKTKTKT', 'DTTTKTKT', 'KTKTKTKT', 'D...D...']] },
  { id: 'eot', t: '엇모리 장단', pl: 'jang', s: '셋 둘 셋 둘, 절뚝이는 열 칸', how: '셋과 둘이 번갈아 와요. 덩궁 딱 궁궁 딱', two: 1, jd: 1, odd: [3, 2, 3, 2], bt: 10, dv: 1, bpm: 190, tune: T3.eot, key: 0, nm: { K: '궁', T: '딱', D: '덩' }, ic: 'jang', end: '어른도 어려워하는 엇박을 해냈어요', L: [
    ['d..t.k..t.', 'D..T.K..T.', 'D..T.K..T.', 'd.kt.k.kt.', 'D.KT.K.KT.', 'D.KT.K.KT.', 'D.KT.K.KT.', 'D.KT.K.KT.'],
    ['d.kt.k.kt.', 'D.KT.K.KT.', 'D.KT.K.KT.', 'D.KT.K.KT.', 'D.KT.K.KTT', 'D.KT.K.KT.', 'D.KTTK.KT.', 'D.KT.K.KTT', 'D.KT.K.KT.', 'D..T.D....'],
    ['D.KT.K.KT.', 'D.KTTK.KTT', 'D.KT.K.KTT', 'DTKT.KTKT.', 'D.KTTK.KTT', 'DTKTTKTKT.', 'DTKT.KTKTT', 'D.KTTK.KTT', 'DTKTTKTKTT', 'D..T.D....']] },
  { id: 'keep', t: '박 지키기', pl: 'buk', s: '소리가 멎어도 그대로', how: '친구 손뼉을 듣다가, 손뼉이 멎어도 같은 빠르기로 쳐요', bt: 4, dv: 2, bpm: 96, tune: T4.buk, key: 0, keep: 1, nm: { K: '둥' }, ic: 'buk', end: '', L: [['K.K.K.K.', 'K.K.K.K.', 'K.K.K.K.', 'K.K.K.K.', 'K.K.K.K.', 'K.K.K.K.', 'K.K.K.K.']] }
];
export const JD = ['sema', 'jajin', 'gut', 'hwi', 'eot'], PATH = ['tteok', 'neol', 'jegi', 'sled', 'dadeum', 'sema', 'jajin'];
export const byId = id => id == 'final' ? FINAL : PLAYS.find(p => p.id == id);
/* 설날 한마당: 자리를 옮겨 다니며 이어 친다(>자리 는 옮기는 줄) */
export const FINAL = { id: 'final', t: '설날 한마당', pl: 'tteok', s: '여섯 자리를 이어서', how: '떡메부터 휘모리까지 한 번에 이어 쳐요', bt: 4, dv: 4, bpm: 100, key: 0, fin: 1, ic: 'yard', end: '설날 한마당을 끝까지 해냈어요', nm: { K: '쿵', T: '덕', D: '덩' }, L: [
  ['>tteok', 'K...K...K...K...', 'K...K...K..._...', '>neol', 'K.......K.......', 'K.......K.......', '>jegi', 'K..._...K..._...', 'K...K...K..._...', '>sled', 'K...T...K...T...', 'K...T...K...T...', '>dadeum', 'k...k...k.k.k...', 'K...K...K.K.K...', '>jang', 'd...d...k.t.k...', 'D...D...K.T.K...', 'D...D...K.T.K...', 'D.......D.......'],
  ['>tteok', 'K...K...K.K.K...', 'K.K.K...K..._...', '>neol', 'K.......K.......', 'K...K...K.......', '>jegi', 'K...K...K..._...', '_...K...K..._...', '>sled', 'K.T.K...T.K.T...', 'K.T.K.T.K.T.K...', '>dadeum', 'k.k.k...k.k.k...', 'K.K.K...K.K.K...', 'k...k.k...k.k...', 'K...K.K...K.K...', '>jang', 'D...D...K.T.K...', 'D...T.T.K.T.K...', 'D...T.T.K.T.K...', 'D.......D.......'],
  ['>tteok', 'K.K.K...K.K.K...', 'K.K.K.K.K..._...', '>neol', 'K...K...K.......', 'K...K...K...K...', '>jegi', 'K.K.K...K..._...', '_...K.K.K..._...', '>sled', 'K.T.K.T.K.T.K.T.', 'K...K.T.K...K.T.', '>dadeum', 'k.kkk...k.kkk...', 'K.KKK...K.KKK...', 'k.k.kkkkk.k.k...', 'K.K.KKKKK.K.K...', '>jang', 'D...T.T.K.T.K...', 'D.T.T.T.K.T.K.T.', 'D...T.T.K.T.K.T.', 'D.......D.......']],
  tune: [...T4.sled, ...T4.tteok], tdv: 2 };
export const LVN = ['쉬움', '보통', '어려움'], LVT = ['맞는 자리에서 기다려 줘요', '때를 맞춰 쳐요', '빠르고, 딱 맞춰야 해요'];
/* 한 놀이를 풀어 놓기: 줄·음·쉼·옮김 */
export const chart = (p, lv) => { const L = p.L[Math.min(lv, p.L.length) - 1], N = [], G = [], Rr = [], tp = [1, 1.06, 1.16][lv - 1] * (p.keep ? 1 : 1); let pl = p.pl, b = 0; const nm = PLAYS, lines = [];
  L.forEach(s => { const mv = s[0] == '>'; if (mv) pl = s.slice(1); const l = lines.length, P = p.fin ? PLAYS.find(q => q.pl == pl) : p, two = P.two || 0, ln = { i: l, b, pl, two, mv, nm: P.nm, t: P.t, how: P.how, my: 0, th: 0, cells: p.bt * p.dv, dv: p.dv, nx: null, mute: !!p.keep && l > 1 && l < 6 };
    if (!mv) { if (s.length != ln.cells) throw Error(p.id + ' ' + l + ' ' + s); [...s].forEach((c, i) => { const at = b + i / p.dv; if (c == '.') return; if (c == '_') { if (i % p.dv == 0) Rr.push({ b: at, l, r: 1 }); return; } const low = c != c.toUpperCase(), n = { b: at, s: c.toUpperCase(), l, i, h: 0, q: null, d: 0, pl }; if (low) { ln.th++; G.push({ ...n, g: 1 }); } else { ln.my++; n.k = N.length; N.push(n); } }); }
    ln.len = p.bt; b += ln.len; lines.push(ln); });
  lines.forEach((a, i) => { if (a.mv) a.nx = lines[i + 1]; }); const all = [...N, ...G, ...Rr].sort((a, c) => a.b - c.b); all.forEach((n, i) => { n.d = (all[i + 1]?.b ?? b) - n.b; }); N.forEach((n, i) => { n.gap = Math.min(n.b - (N[i - 1]?.b ?? -9), (N[i + 1]?.b ?? 1e9) - n.b); }); return { p, lv, lines, N, G, all, len: b, bpm: p.bpm * (p.keep ? 1 : tp) }; };
const NT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mid = s => NT[s[0]] + 12 * (+s[1] + 1);
/* 가락과 뒷받침을 박 자리로 */
export const music = (c, e) => { const p = c.p, dv = p.tdv || p.dv, T = c.lines.length > 8 && p.tl || p.tune; c.lines.forEach((ln, i) => { if (ln.mute) return; const L = T[i % T.length].split(' '), sf = p.soft || p.jd ? .7 : 1; let cur = null; const fl = () => { if (cur) { e(ln.b + cur.i / dv, 'flu', cur.m + p.key, .15 * sf, (cur.n / dv) * .92); e(ln.b + cur.i / dv, 'gay', cur.m + p.key - (cur.m > 74 ? 12 : 0), .3 * sf, 0); } cur = null; };
    L.forEach((q, j) => { if (q == '-') { if (cur) cur.n++; } else { fl(); if (q != '.') cur = { i: j, n: 1, m: mid(q) }; } }); fl(); const r0 = mid(L.find(q => q.length == 2 && q != '-') || 'G4') % 12, root = [7, 2, 9, 4, 0].includes(r0) ? r0 : 7, lo = 36 + root + p.key - (root > 7 ? 12 : 0);
    if (p.odd) { let k = 0; p.odd.forEach((w, j) => { e(ln.b + k, 'bas', lo + (j % 2 ? 7 : 0), .55, .9); k += w; }); } else for (let k = 0; k < p.bt; k++) { if (p.bt == 3 || k % 2 == 0) e(ln.b + k, 'bas', lo + (k ? 7 : 0), .55, .9); if (!p.jd && !p.soft) { e(ln.b + k, 'shk', null, .13); if (p.dv % 2 == 0) e(ln.b + k + .5, 'shk', null, .08); } }
    if (ln.mv) for (let k = 0; k < p.bt; k++) e(ln.b + k, k < p.bt - 2 ? 'buk' : 'rim', null, .42); if (p.keep) for (let k = 0; k < p.bt; k++) e(ln.b + k, 'clap', null, .6, 0, { cl: 1 }); }); };
