// 싸움 사이의 마을 열셋. 곳마다 땅이 다르고, 오가며 이야기하고 심부름한다.
// 할 일(steps): to 사람 / spot 자리(act 를 n 번 눌러 일한다) / gate 문.  get 받아서 들고 감, give 건네줌, pick 고르기
const hut = (i, j, ry = 0, o = {}) => ['hut', i, j, { s: 1, ry, r: 1.2, ...o }], shopAt = (i, j, ry = -.6) => [['stall', i, j, { ry, r: .75 }]], seller = (i, j, ry = -.6) => ({ k: 'shop', i: Math.round(i), j: Math.round(j), dx: (i - Math.round(i)) * 1.5 - .25, dz: (j - Math.round(j)) * 1.5 + .9, ry, shop: 1 });
export const L = {
  asadal: `g2 g2 T2 g2 g2 g2 g2 g2 T2 g2 g2
g2 g2 g2 g2 g2 g2 g2 g2 g2 g2 g2
g1 g1 g1 g1 m1 m1 m1 g1 g1 g1 g1
g1 g1 g1 m1 m1 m1 m1 m1 g1 g1 g1
g1 g1 g1 m1 m1 m1 m1 m1 d1 g1 g1
g1 g1 d1 d1 m1 m1 m1 d1 d1 g1 g1
g1 d1 d1 g1 g1 d1 g1 g1 d1 d1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 f1 f1 g1 g1 d1 g1 g1 g1 g1 g1
g1 f1 f1 g1 g1 d1 g1 g1 g1 t1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1`,
  castle: `m2 m2 m2 m2 m2 m2 m2 m2 m2 m2 m2
m2 m2 m2 m2 m2 m2 m2 m2 m2 m2 m2
g1 g1 m1 m1 m1 m1 m1 m1 m1 g1 g1
g1 m1 m1 m1 m1 m1 m1 m1 m1 m1 g1
g1 m1 m1 m1 m1 m1 m1 m1 m1 m1 g1
g1 g1 m1 m1 m1 m1 m1 m1 m1 g1 g1
g1 g1 g1 d1 m1 m1 m1 d1 g1 g1 g1
g1 g1 g1 g1 m1 m1 m1 g1 g1 g1 g1
g1 g1 g1 g1 m1 m1 m1 g1 g1 g1 g1
W1 W1 W1 W1 m1 m1 m1 W1 W1 W1 W1
g1 g1 g1 g1 d1 d1 d1 g1 g1 g1 g1`,
  bay: `w0 w0 w0 w0 w0 w0 w0 w0 w0 w0 w0
w0 w0 w0 b0 w0 w0 w0 w0 w0 w0 w0
s0 s0 s0 s0 s0 s0 s0 s0 s0 s0 s0
s0 s0 s0 s0 s0 s0 s0 s0 s0 s0 s0
g0 g0 s0 s0 s0 s0 s0 s0 s0 g0 g0
g0 g0 g0 d0 d0 d0 d0 d0 g0 g0 g0
g0 g0 d0 d0 g0 d0 g0 d0 d0 g0 g0
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 f1 f1 g1 g1 d1 g1 g1 g1 T1 g1
g1 f1 f1 g1 g1 d1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1`,
  stable: `g2 g2 g2 g2 g2 g2 T2 g2 g2 g2 g2
g1 g1 g1 g1 g1 g1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 d1 g1 g1 g1 g1
g1 d1 d1 d1 g1 d1 d1 d1 g1 g1 g1
g1 d1 d1 d1 d1 d1 d1 d1 d1 g1 g1
g1 d1 d1 d1 d1 d1 d1 g1 d1 g1 g1
g1 d1 d1 d1 g1 d1 g1 g1 d1 d1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 t1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 T1 g1`,
  jolbon: `r3 R3 g2 g2 g2 g2 g2 r2 r2 R2 r2
g2 g2 g2 g2 g2 g2 g2 g2 s0 w0 w0
g1 g1 g1 g1 g1 g1 g1 g1 s0 w0 w0
g1 g1 g1 d1 d1 d1 g1 g1 s0 w0 w0
g1 g1 d1 d1 d1 d1 d1 g0 s0 w0 w0
g1 g1 d1 g1 d1 d1 d1 d0 s0 w0 w0
g1 d1 d1 g1 g1 d1 g1 g0 s0 w0 w0
g1 g1 g1 f1 f1 d1 g1 g0 s0 w0 w0
g1 T1 g1 f1 f1 d1 g1 g0 s0 w0 w0
g1 g1 g1 f1 f1 d1 g1 g0 s0 w0 w0
g1 g1 g1 g1 g1 d1 g1 g0 s0 w0 w0`,
  wirye: `w0 w0 w0 w0 w0 w0 w0 w0 w0 w0 w0
w0 w0 w0 w0 w0 w0 w0 w0 w0 w0 w0
s0 s0 s0 s0 s0 s0 s0 s0 s0 s0 s0
g1 g1 g1 g1 g1 g1 g1 g1 g2 g2 g2
g1 g1 g1 d1 d1 d1 d1 g1 g2 g3 g3
g1 g1 d1 d1 d1 d1 d1 g1 g2 g3 g3
g1 d1 d1 g1 g1 d1 g1 d1 g2 g2 g2
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
f1 f1 f1 g1 g1 d1 g1 g1 g1 g1 g1
f1 f1 f1 g1 g1 d1 g1 g1 g1 t1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1`,
  saro: `T2 g2 T2 g2 g2 g2 g2 g2 g2 T2 g2
g2 g2 g2 g2 g2 g2 g2 g2 g2 g2 g2
g1 g1 g1 g1 g1 g1 g1 g1 g1 g1 g1
g1 g1 d1 d1 d1 m1 d1 d1 g1 g1 g1
g1 g1 d1 g1 m1 m1 m1 d1 d1 g1 g1
g1 g1 d1 g1 m1 m1 m1 g1 d1 g1 g1
g1 d1 d1 g1 g1 m1 g1 g1 d1 d1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 g1 f1 f1 f1 g1
g1 t1 g1 g1 g1 d1 g1 f1 f1 f1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1` };
const fence = ['fence', 0, 0, { open: 's', y: 0 }], gate = ['gate', 5, 10, {}], G = [5, 10], fl = (i, j, c) => ['flag', i, j, { c, r: .2 }];
const T_ = { gojo: ['#2a4f9c', '#c23a30'], bu: ['#c23a30', '#3f79c8'] };

export const MORE = village => ({
  1: { 3: { town: village({ props: [['jar', 4, 6.3, { r: .4 }]] }), hero: 'dangun', start: [5, 9], name: '곡식이 돌아온 신시', people: [{ k: 'farmer', i: 3, j: 6, dx: .6, ry: 1, idle: [['farmer', '이제 겨울도 걱정 없어요!', 'happy']] }, { k: 'bandit_s', i: 5, j: 8, dx: -1.35, ry: 1.2, idle: [['bandit_s', '밭일이 훔치는 것보다 훨씬 좋네요!', 'happy']] }, { k: 'ung2', i: 6, j: 3, dx: .3, ry: -.2, idle: [['ung2', '예맥 사람들과도 잘 지냈으면 좋겠구나.', 'happy']] }, { k: 'girl', i: 7, j: 5, ry: -.6, wander: 1, idle: [['girl', '산적 아저씨가 연을 만들어 줬어요!', 'happy']] }, { k: 'shop', i: 8, j: 7, dx: -.55, dz: .3, ry: -.6, shop: 1 }], steps: [
      { to: 'farmer', say: '농부에게 곡식을 돌려줘요', lines: [['dangun', '빼앗긴 곡식을 모두 찾아왔어요!', 'happy'], ['farmer', '고맙습니다! 이제 겨울을 날 수 있어요.', 'happy'], ['farmer', '그런데 저 산적들도 배가 고파서 그랬다지요?'], ['dangun', '네. 조금 나눠 주면 어떨까요?'], ['farmer', '좋아요. 이 자루를 가져다주세요.', 'happy']], get: 'sack' },
      { to: 'bandit_s', say: '산적에게 곡식을 가져다줘요', lines: [['bandit_s', '저희에게… 곡식을 주신다고요?'], ['dangun', '훔치는 대신 함께 밭을 갈아요.', 'happy'], ['bandit_s', '정말 열심히 일하겠습니다!', 'happy'], ['bandit_s', '참, 강 건너 예맥 사람들은 창을 아주 잘 써요. 조심하세요!']], give: 'sack' },
      { to: 'ung2', say: '어머니에게 물어봐요', lines: [['ung2', '예맥으로 간다고? 자존심이 센 사람들이란다.'], ['dangun', '싸우러 가는 게 아니에요. 한 나라가 되자고 할 거예요.']], pick: { q: '먼저 무엇을 보여 줄까요?', a: [['따뜻한 마음', [['dangun', '먼저 웃으며 인사할래요.', 'happy'], ['ung2', '그럼 나눠 먹을 떡을 챙겨 가렴.', 'happy']], { mug: 1 }], ['씩씩한 솜씨', [['dangun', '겨루자고 하면 피하지 않을래요!', 'try'], ['ung2', '그럼 옥구슬로 칼을 갈아 두렴.', 'happy']], { jade: 8 }]] } },
      { to: 'shop', say: '가게에서 싸울 준비를 해요', lines: [['shop', '곡식이 돌아와서 떡을 잔뜩 했어요!', 'happy']], then: 'shop' }, { gate: G, say: '문으로 나가 예맥으로 가요' }] },
    4: { town: { map: { k: L.asadal, th: 'dawn', seed: 84, props: [['palace', 5, 1.1, { r: 2 }], ['dolmen', 9, 3.4, { r: 1.1, ry: .3 }], hut(1.5, 3, .8), hut(1.3, 5.2, 1.2), hut(8.8, 7.6, -.7), ['drum', 3, 2.4, { ry: .4, r: .5 }], ['fire', 5, 4.4, { r: .7 }], fl(3.6, 9.4, '#e0a52e'), fl(6.4, 9.4, '#2a4f9c'), ['jar', 7, 2.6, { r: .4 }]] } }, hero: 'dangun', start: [5, 8], name: '아사달', people: [{ k: 'yemaek_p', i: 4, j: 5, dx: -.4, ry: .5, idle: [['yemaek_p', '우리 예맥도 이제 이 나라 사람이오!', 'happy']] }, { k: 'elder', i: 7, j: 5, ry: -.5, idle: [['elder', '약속이 있어야 모두 마음 놓고 살지요.']] }, { k: 'farmer', i: 8, j: 4, dx: .2, ry: .9, idle: [['farmer', '이 큰 돌 아래에 마을 어른을 모실 거예요.']] }, { k: 'ung2', i: 3, j: 7, ry: .7, idle: [['ung2', '네 아버지가 보시면 참 기뻐하실 거야.', 'happy']] }, { k: 'girl', i: 6, j: 7, ry: -.6, wander: 1, idle: [['girl', '와, 우리도 나라가 생기는 거예요?', 'happy']] }], steps: [
      { to: 'yemaek_p', say: '예맥 장수와 자리를 살펴봐요', lines: [['yemaek_p', '이 자리 어떻소? 앞은 강이고 뒤는 산이오.'], ['dangun', '아침 해가 제일 먼저 드는 곳이네요!', 'happy'], ['yemaek_p', '여기를 우리 도읍으로 정합시다!', 'happy']] },
      { spot: [9, 3.4], r: 2.3, name: '큰 돌', fx: 'stone', go: '큰 돌로 가기', act: '영차! 끌기', n: 4, say: '여럿이 큰 돌을 끌고 있어요', do: '눌러서 큰 돌을 끌어요', lines: [['dangun', '영차! 통나무를 깔고 함께 끄니까 움직인다!', 'happy']] },
      { to: 'elder', say: '마을 어른과 약속을 정해요', lines: [['elder', '사람이 많아지니 다툼도 늘었소.'], ['dangun', '모두가 지킬 약속을 정해요!', 'happy']], pick: { q: '어떤 약속을 먼저 정할까요?', a: [['다치게 하지 않기', [['elder', '남을 다치게 하면 곡식으로 갚는다. 좋소!', 'happy']], { jade: 6 }], ['훔치지 않기', [['elder', '남의 것을 훔치면 벌을 받는다. 좋소!', 'happy']], { jade: 6 }]] } },
      { to: 'ung2', say: '어머니에게 이야기해요', lines: [['dangun', '어머니, 나라 이름은 조선으로 정했어요.', 'happy'], ['ung2', '장하다, 단군아. 이제 하늘에 알리러 가자.', 'happy']] }, { gate: G, say: '문으로 나가 하늘에 알려요' }] } },
  2: { 1: { town: { map: { k: L.castle, th: 'day', seed: 22, props: [['palace', 5, .9, { r: 2 }], hut(1.3, 3.2, .9), hut(9, 3.2, -.9), hut(1.4, 7.4, 1), ...shopAt(8.6, 6.4), ['drum', 2.6, 2.4, { ry: .4, r: .5 }], ['torch', 3.6, 8.2, { r: .25 }], ['torch', 6.4, 8.2, { r: .25 }], ['jar', 7.6, 2.4, { r: .4 }], fl(3.4, 1.8, T_.gojo[0]), fl(6.6, 1.8, T_.gojo[1])] } }, hero: 'jun', start: [5, 7], name: '왕검성', fact: ['wiman-letter'], people: [{ k: 'elder', i: 4, j: 4, dx: -.5, ry: .4, idle: [['elder', '장마당에 사람이 참 많지요?', 'happy']] }, { k: 'w_s', i: 5, j: 8, dx: 1.0, dz: .2, ry: -.5, idle: [['w_s', '위만 장군이 곧 오십니다. 흐흐…']] }, { k: 'jo_p', i: 7, j: 4, ry: -.4, idle: [['jo_p', '위만의 군사가 자꾸 늘어납니다…']] }, { k: 'girl', i: 3, j: 6, ry: .6, wander: 1, idle: [['girl', '임금님, 이 꽃 받으세요!', 'happy']] }, seller(8.6, 6.4)], steps: [
      { to: 'elder', say: '장마당 어른과 이야기해요', lines: [['elder', '전하, 서쪽 땅이 요즘 조용합니다.', 'happy'], ['jun', '위만이 잘 지켜 주는 덕분이오.', 'happy'], ['elder', '그런데 위만을 따르는 사람이 너무 많아졌어요…'], ['jun', '음, 한번 살펴봐야겠소.']] },
      { to: 'w_s', say: '성문에 누가 급히 왔어요', lines: [['w_s', '전하! 한나라 군대가 열 갈래로 쳐들어옵니다!', 'try'], ['w_s', '위만 장군이 성에 들어와 전하를 지키겠답니다.']], pick: { q: '성문을 열어 줄까요?', a: [['열어 줘요', [['jun', '위만이라면 믿을 수 있다. 들어오라 하여라.'], ['w_s', '예, 전하! 바로 모셔 오겠습니다.', 'happy']], { mug: 1 }], ['먼저 알아봐요', [['jun', '정말인지 먼저 알아보아라.'], ['w_s', '늦었습니다. 벌써 성문 앞에 오셨는걸요!', 'happy']], { mug: 1 }]] } },
      { to: 'jo_p', say: '신하가 뛰어왔어요', lines: [['jo_p', '전하, 거짓말입니다! 한나라 군대는 없어요!', 'try'], ['jun', '뭐라고? 위만이 나를 속였구나!', 'try'], ['jo_p', '바닷가에 배가 있습니다. 어서 떠나셔야 해요!']] }, { gate: G, say: '성문으로 나가 바닷가로 달려요' }] },
    2: { town: { map: { k: L.bay, th: 'day', seed: 77, flow: [.1, 1], props: [['ship', 6.6, .3, { y: 0, ry: 1.57, s: .9, c: '#e8d8b0' }], hut(1.4, 4.6, .9), hut(9, 5, -.9), hut(8.8, 9, -.6), ...shopAt(8.2, 7.4), ['well', 2, 6.9, { r: .6 }], ['fire', 5, 4.4, { r: .7 }], ['jar', 3.6, 3.6, { r: .4 }], gate] } }, hero: 'jun', start: [4, 3], yaw: .1, name: '남쪽 바닷가 한 땅', fact: ['jun-hanwang'], people: [{ k: 'chon', i: 5, j: 6, dx: -.8, ry: .3, idle: [['chon', '우리 마을에 잘 오셨소.', 'happy']] }, { k: 'jo_b', i: 7, j: 4, ry: -.8, sit: 1, idle: [['jo_b', '전하 덕분에 다 나았습니다!', 'happy']] }, { k: 'girl', i: 3, j: 4, ry: .8, wander: 1, idle: [['girl', '저 큰 배를 타고 왔어요? 멋지다!', 'happy']] }, { k: 'farmer', i: 3, j: 8, dx: .6, ry: 1, idle: [['farmer', '여기는 볕이 좋아서 곡식이 잘 자라요.', 'happy']] }, seller(8.2, 7.4)], steps: [
      { to: 'chon', say: '마을 촌장에게 인사해요', lines: [['chon', '어디서 오신 분들이오?'], ['jun', '북쪽 조선에서 왔소. 쉴 곳을 찾고 있소.'], ['chon', '여기는 한이라는 땅이오. 먼저 목부터 축이시오.', 'happy'], ['jun', '고맙소. 다친 군사에게 먼저 물을 주고 싶소.']] },
      { spot: [2, 6.9], r: 1.8, name: '우물', fx: 'well', go: '우물로 가기', act: '물 긷기', n: 3, say: '우물에서 물을 길어요', do: '눌러서 두레박을 올려요', get: 'water' },
      { to: 'jo_b', say: '다친 군사에게 물을 가져다줘요', lines: [['jo_b', '전하가 직접 물을 가져다주시다니요…'], ['jun', '나를 지키다 다쳤으니 내가 돌봐야지.', 'happy']], give: 'water' },
      { to: 'chon', say: '촌장이 지켜보고 있었어요', lines: [['chon', '군사를 저렇게 아끼는 왕은 처음 보오.', 'happy'], ['chon', '우리와 함께 삽시다. 앞으로 한왕이라 부르겠소!', 'happy'], ['jun', '고맙소. 우리가 아는 것도 모두 나누겠소.', 'happy']] }, { gate: G, say: '문으로 나가면 세월이 흘러요' }] },
    3: { town: { map: { k: L.castle, th: 'day', seed: 22, props: [['palace', 5, .9, { r: 2 }], hut(1.3, 3.2, .9), hut(9, 7.4, -.9), hut(1.4, 7.4, 1), ['tower', 8.8, 2.6, { r: .8 }], ...shopAt(8.6, 5.2), ['fire', 2.4, 4.6, { r: .7 }], ['drum', 7, 2.4, { ry: -.4, r: .5 }], ['torch', 3.6, 8.2, { r: .25 }], ['torch', 6.4, 8.2, { r: .25 }], fl(3.4, 1.8, T_.gojo[0]), fl(6.6, 1.8, T_.gojo[0])] } }, hero: 'ugeo', start: [5, 7], name: '왕검성 큰 마당', people: [{ k: 'seonggi', i: 5, j: 3, dx: .3, ry: 0, idle: [['seonggi', '군사들은 모두 준비됐습니다!', 'try']] }, { k: 'jo_s', i: 3, j: 5, dx: -.2, ry: .7, idle: [['jo_s', '쇠를 두드리면 두드릴수록 단단해져요.', 'happy']] }, { k: 'jo_b', i: 7, j: 7, ry: -.6, idle: [['jo_b', '이 화살이면 강 건너까지 닿아요!', 'happy']] }, { k: 'girl', i: 4, j: 6, dx: -.5, ry: .4, wander: 1, idle: [['girl', '임금님, 꼭 이기고 오세요!', 'happy']] }, seller(8.6, 5.2)], steps: [
      { to: 'seonggi', say: '대신 성기와 의논해요', lines: [['seonggi', '한나라 군사가 땅길과 바닷길로 함께 옵니다.', 'try'], ['ugeo', '얼마나 되오?'], ['seonggi', '우리보다 훨씬 많습니다. 하지만 이 땅은 우리가 잘 알지요.'], ['ugeo', '좋소. 강을 건너기 전에 막읍시다!', 'try']] },
      { to: 'jo_s', say: '대장간에서 화살촉을 받아요', lines: [['jo_s', '밤새 쇠 화살촉을 만들었습니다!', 'happy'], ['ugeo', '고맙소. 활 쏘는 군사들에게 전하겠소.']], get: 'arrow' },
      { to: 'jo_b', say: '활잡이에게 화살을 가져다줘요', lines: [['jo_b', '우아, 쇠 화살촉이다! 이제 갑옷도 뚫겠어요!', 'happy']], give: 'arrow', pick: { q: '활잡이를 어디에 세울까요?', a: [['높은 언덕 위', [['jo_b', '언덕에서는 멀리까지 보여요. 좋습니다!', 'happy']], { jade: 8 }], ['다리 바로 뒤', [['jo_b', '다리를 건너는 적을 노리겠습니다!', 'try']], { jade: 8 }]] } },
      { to: 'shop', say: '가게에서 싸울 준비를 해요', lines: [['shop', '떡도 칼도 넉넉히 준비했어요!', 'happy']], then: 'shop' }, { gate: G, say: '성문을 나서 패수로 가요' }] },
    4: { town: { map: { k: L.castle, th: 'dusk', seed: 22, props: [['palace', 5, .9, { r: 2 }], hut(1.3, 3.2, .9), hut(9, 7.4, -.9), hut(1.4, 7.4, 1), ['tower', 8.8, 2.6, { r: .8 }], ...shopAt(8.6, 5.2), ['fire', 6.4, 5, { r: .7 }], ['fire', 2.2, 4.8, { r: .7 }], ['torch', 3.6, 8.2, { r: .25 }], ['torch', 6.4, 8.2, { r: .25 }], ['torch', 2.4, 2.4, { r: .25 }], ['torch', 7.4, 2.4, { r: .25 }], fl(3.4, 1.8, T_.gojo[0]), fl(6.6, 1.8, T_.gojo[0])] } }, hero: 'ugeo', start: [5, 3], name: '에워싸인 왕검성', people: [{ k: 'girl', i: 4, j: 5, dx: -.3, ry: .5, idle: [['girl', '아빠가 웃었어요! 고맙습니다!', 'happy']] }, { k: 'farmer', i: 3, j: 6, dx: -.2, dz: .3, ry: .9, sit: 1, idle: [['farmer', '내일이면 다시 성벽에 설 수 있어요.', 'happy']] }, { k: 'seonggi', i: 5, j: 8, dx: .9, ry: -.4, idle: [['seonggi', '성문은 제가 지키겠습니다.', 'try']] }, { k: 'elder', i: 7, j: 3, ry: -.6, idle: [['elder', '힘들어도 모두 한마음이라오.']] }, seller(8.6, 5.2)], steps: [
      { to: 'girl', say: '아이가 울고 있어요', lines: [['girl', '임금님, 아빠가 성벽에서 다쳤어요…'], ['ugeo', '걱정 마라. 약초를 구해다 주마.']] },
      { to: 'shop', say: '가게에서 약초를 얻어요', lines: [['shop', '이게 마지막 약초예요. 가져가세요!', 'happy']], get: 'herb' },
      { to: 'farmer', say: '아이 아빠에게 약초를 가져다줘요', lines: [['farmer', '임금님이 직접 오시다니… 고맙습니다.'], ['ugeo', '성을 지켜 줘서 내가 고맙소.', 'happy']], give: 'herb' },
      { to: 'seonggi', say: '성문의 성기에게 가요', lines: [['seonggi', '신하 몇 사람이 항복하자고 합니다.'], ['ugeo', '나는 백성과 함께 끝까지 이 성을 지키겠소.', 'try'], ['seonggi', '저도 함께하겠습니다!', 'try']] }, { gate: G, say: '성문으로 가서 성을 지켜요' }] } },
  3: { 1: { town: { map: { k: L.stable, th: 'snow', seed: 33, props: [fence, gate, ['horse', 1.6, 3.6, { ry: .6, r: .8 }], ['horse', 2.8, 4.6, { ry: 1.4, r: .8 }], ['horse', 1.5, 5.8, { ry: 1.9, r: .8 }], hut(8.6, 1.8, -.7), hut(9, 7.4, -.9), hut(4, 1.4, .2), ...shopAt(8.4, 4.6), ['fire', 6, 4, { r: .7 }], ['jar', 7.2, 2.2, { r: .4 }], ['torch', 4, 8.6, { r: .25 }], ['torch', 6, 8.6, { r: .25 }]] } }, hero: 'dongmyeong', start: [5, 8], name: '고리국 마구간', fact: ['dongmyeong-horse'], people: [{ k: 'uga', i: 5, j: 5, dx: .4, ry: -.2, idle: [['uga', '네 활솜씨는 나라 안에서 최고지!', 'happy']] }, { k: 'dmom', i: 7, j: 6, ry: -.6, idle: [['dmom', '어서 가거라. 뒤돌아보지 말고!']] }, { k: 'jeoga', i: 3, j: 7, ry: .8, idle: [['jeoga', '남쪽에는 넓은 벌판이 있대.']] }, { k: 'go_p', i: 7, j: 2, dx: -.3, ry: -.2, idle: [['go_p', '흠, 저 아이를 잘 지켜보라고 하셨지…']] }, seller(8.4, 4.6)], steps: [
      { to: 'uga', say: '우가와 이야기해요', lines: [['uga', '동명, 오늘도 말을 돌보는구나.', 'happy'], ['dongmyeong', '말들과 있으면 마음이 편해요.', 'happy'], ['uga', '그럼 이 여물 좀 가져다주렴.']], get: 'hay' },
      { spot: [2.4, 4.7], st: [3, 6], r: 2.3, name: '배고픈 말', fx: 'horse', go: '말에게 가기', act: '여물 주기', how: ['side', 120, '여물을 말 쪽으로 밀어 줘요'], n: 3, say: '말에게 여물을 줘요', do: '눌러서 여물을 줘요', give: 'hay', lines: [['dongmyeong', '많이 먹어. 오늘은 멀리 달릴지도 몰라.', 'happy']] },
      { to: 'dmom', say: '어머니가 급히 부르세요', lines: [['dmom', '동명아! 왕이 네 활솜씨를 두려워한단다.', 'try'], ['dmom', '나라를 빼앗길까 봐 너를 잡으려고 해.'], ['dongmyeong', '저는 그런 마음이 없는데요…'], ['dmom', '너라면 어디서든 새 나라를 세울 수 있어. 어서 가거라!']] }, { gate: G, say: '말을 타고 문으로 달려요' }] },
    5: { town: { map: { k: L.asadal, th: 'snow', seed: 84, props: [['palace', 5, 1.1, { r: 2 }], ['fire', 5, 4.2, { r: .7 }], ['fire', 2.4, 6.6, { r: .7 }], ['fire', 8, 6.4, { r: .7 }], ['drum', 6.6, 3, { ry: -.4, r: .6 }], ['drum', 3.4, 3, { ry: .4, r: .6 }], hut(1.4, 3.4, .9), hut(9, 3.2, -.9), hut(9, 8.4, -.7), hut(1.2, 8.6, 1), fl(3.4, 9.2, T_.bu[0]), fl(6.6, 9.2, T_.bu[1]), ['horse', 9.2, 5.8, { ry: -1, r: .7 }]] } }, hero: 'dongmyeong', start: [5, 8], name: '영고 잔칫날', fact: ['yeonggo-free'], people: [{ k: 'guga', i: 5, j: 6, dx: .5, ry: -.2, idle: [['guga', '떡이 아직 따끈따끈해요!', 'happy']] }, { k: 'girl', i: 3, j: 6, ry: .7, idle: [['girl', '첫 떡은 정말 달아요!', 'happy']] }, { k: 'maga', i: 7, j: 5, ry: -.5, idle: [['maga', '오늘은 온 나라가 쉬는 날이오!', 'happy']] }, { k: 'okjeo', i: 3, j: 4, ry: .8, idle: [['okjeo', '우리 옥저 노래도 들어 보세요!', 'happy']] }, { k: 'dongye', i: 7, j: 7, ry: -.6, wander: 1, idle: [['dongye', '우리는 시월에 잔치를 해요. 무천이라고 하지요.', 'happy']] }, { k: 'uga', i: 4, j: 3, dx: .2, ry: .2, idle: [['uga', '하하, 다음엔 내가 이길 거요!', 'happy']] }], steps: [
      { to: 'guga', say: '구가에게 첫 떡을 받아요', lines: [['guga', '이긴 사람이 첫 떡의 주인이에요!', 'happy'], ['dongmyeong', '고마워요. 그런데 주고 싶은 사람이 있어요.', 'happy']], get: 'cake' },
      { to: 'girl', say: '아이에게 첫 떡을 줘요', lines: [['girl', '정말 저 주시는 거예요?', 'happy'], ['dongmyeong', '그럼! 잔치는 함께 먹어야 맛있지.', 'happy']], give: 'cake' },
      { spot: [6.6, 3], r: 1.7, name: '큰 북', fx: 'drum', go: '북으로 가기', act: '둥! 북 치기', n: 5, say: '북을 쳐서 잔치를 시작해요', do: '눌러서 북을 둥둥 쳐요', lines: [['dongmyeong', '하늘이여, 모두 배부르고 따뜻하게 해 주세요!', 'happy']] },
      { to: 'maga', say: '마가와 이야기해요', lines: [['maga', '영고 날에는 감옥 문도 열어 준다오.', 'happy'], ['dongmyeong', '모두 함께 웃는 날이군요.', 'happy'], ['maga', '당신이 와서 부여가 참 든든해졌소.', 'happy']] }, { gate: G, say: '눈길을 따라 다음 이야기로 가요' }] } },
  4: { 1: { town: { map: { k: L.stable, th: 'day', seed: 33, props: [fence, gate, ['horse', 1.6, 3.6, { ry: .6, r: .8 }], ['horse', 2.8, 4.6, { ry: 1.4, r: .8 }], ['horse', 1.5, 5.8, { ry: 1.9, r: .8 }], ['palace', 6, .4, { r: 2 }], hut(9, 7.6, -.9), hut(9.2, 2.6, -.9), ...shopAt(8.4, 4.8), ['jar', 7.6, 2.4, { r: .4 }], ['well', 3.6, 8, { r: .6 }], fl(4.4, 1.6, T_.bu[0]), fl(7.6, 1.6, T_.bu[1])] } }, hero: 'jumong', start: [5, 8], name: '부여 마구간', fact: ['jumong-horse'], people: [{ k: 'daeso', i: 6, j: 3, ry: -.2, idle: [['daeso', '흥, 활 좀 쏜다고 우쭐대기는!', 'try']] }, { k: 'yuhwa', i: 7, j: 6, ry: -.6, idle: [['yuhwa', '네가 어디 있든 이 어미는 믿는단다.', 'happy']] }, { k: 'oi', i: 3, j: 7, dx: .4, ry: .8, idle: [['oi', '우리 셋은 늘 네 편이야!', 'happy']] }, { k: 'mari', i: 2, j: 8, ry: .9, idle: [['mari', '짐은 벌써 다 쌌어!', 'happy']] }, { k: 'hyeopbo', i: 4, j: 9, dx: -.4, ry: .9, idle: [['hyeopbo', '빨리 달리려면 짐은 가볍게!', 'happy']] }, seller(8.4, 4.8)], steps: [
      { to: 'daeso', say: '대소 왕자가 부르네요', lines: [['daeso', '주몽! 오늘부터 너는 말이나 돌봐라!', 'try'], ['jumong', '좋아요. 저는 말을 좋아하거든요.', 'happy'], ['daeso', '흥, 살찐 말은 왕이 타실 거다. 잘 먹여 놔!']] },
      { spot: [2.4, 4.7], st: [3, 6], r: 2.3, name: '제일 빠른 말', fx: 'horse', go: '말에게 가기', act: '말 쓰다듬기', n: 3, say: '제일 빠른 말을 찾아봐요', do: '눌러서 말을 쓰다듬어요', lines: [['jumong', '이 말이 제일 빠르구나! 어떻게 하면 네가 내 말이 될까?']], pick: { q: '살찐 말은 왕이 타요. 이 말을 어떻게 먹일까요?', a: [['조금만 먹여요', [['jumong', '여위어 보이면 왕이 나에게 주실 거야. 조금만 참아!', 'happy']], { jade: 10 }], ['많이 먹여요', [['jumong', '아니지, 살찌면 왕이 타 버리겠다!'], ['jumong', '여위어 보이게 조금만 먹이자. 나중에 많이 줄게!', 'happy']], { jade: 10 }]] } },
      { to: 'yuhwa', say: '어머니 유화에게 가요', lines: [['yuhwa', '주몽아, 사람들이 너를 해치려고 한단다.', 'try'], ['jumong', '어머니를 두고 어떻게 가요…'], ['yuhwa', '네 재주면 어디 간들 못 살겠니. 이 씨앗을 가져가렴.', 'happy']], get: 'seed' },
      { to: 'oi', say: '친구들에게 알려요', lines: [['oi', '우리도 갈게! 오이, 마리, 협보, 셋 다!', 'happy'], ['jumong', '고마워. 모두 말에 올라타!', 'happy']] }, { gate: G, say: '문으로 나가 강까지 달려요' }] },
    3: { town: { map: { k: L.jolbon, th: 'day', seed: 55, flow: [.1, 1], props: [gate, hut(1.4, 2.8, .8), hut(1.2, 5, 1.1), hut(6.6, 1.2, -.3), ['tower', 3.6, 1.2, { r: .8 }], ...shopAt(2, 8.2, .8), ['fire', 5, 4.2, { r: .7 }], ['boat', 9.3, 6.6, { y: 0, ry: .2 }], ['jar', 6.8, 3, { r: .4 }], fl(4.2, 9.4, '#c23a30'), fl(5.9, 9.4, '#c23a30')] } }, hero: 'jumong', start: [5, 8], carry: 'seed', name: '졸본', fact: ['jumong-three', 'jumong-leaf'], people: [{ k: 'jaesa', i: 4, j: 5, dx: -.4, ry: .5, idle: [['jaesa', '삼베옷이 시원하고 좋답니다.', 'happy']] }, { k: 'mugol', i: 3, j: 4, dx: .3, ry: .5, idle: [['mugol', '힘쓰는 일은 나에게 맡기시오!', 'happy']] }, { k: 'mukgeo', i: 4, j: 3, dx: .3, ry: .3, idle: [['mukgeo', '이 옷은 물풀로 만들었다오.', 'happy']] }, { k: 'soseono', i: 6, j: 5, dx: .2, ry: -.5, idle: [['soseono', '우리 땅 사람들도 모두 도울 거예요.', 'happy']] }, { k: 'oi', i: 7, j: 7, dx: -.3, ry: -.9, idle: [['oi', '강물이 맑아서 물고기가 다 보여!', 'happy']] }, { ...seller(2, 8.2, .8), dx: .6, dz: .7 }], steps: [
      { to: 'jaesa', say: '길에서 만난 세 사람과 이야기해요', lines: [['jaesa', '나는 삼베옷을 입은 재사요.'], ['mugol', '나는 무골! 힘이 세지요.', 'happy'], ['mukgeo', '나는 묵거. 우리도 함께 가도 되겠소?'], ['jumong', '하늘이 훌륭한 세 분을 보내 주셨네요!', 'happy']] },
      { to: 'soseono', say: '이 땅의 소서노를 만나요', lines: [['soseono', '저는 소서노예요. 활을 백 번 쏘면 백 번 맞힌다면서요?', 'happy'], ['jumong', '여기에 모두가 잘 사는 나라를 세우고 싶어요.'], ['soseono', '좋아요, 도울게요! 우리 밭을 쓰세요.', 'happy']] },
      { spot: [3.5, 8], r: 1.9, name: '빈 밭', fx: 'seed', go: '밭으로 가기', act: '씨 뿌리기', n: 4, say: '어머니가 준 씨앗을 뿌려요', do: '눌러서 씨앗을 뿌려요', give: 'seed', lines: [['jumong', '어머니, 새 땅에 씨앗을 심었어요. 잘 자랄 거예요.', 'happy']] },
      { spot: [8, 5.4], r: 1.4, name: '강가', fx: 'leaf', go: '강가로 가기', act: '물속 살펴보기', n: 3, say: '강가를 살펴봐요', do: '눌러서 강물을 살펴봐요', lines: [['jumong', '어? 강물에 채소 잎이 떠내려오네!'], ['jumong', '저 위쪽에 누가 살고 있다는 뜻이야. 만나러 가자!', 'happy']] }, { gate: G, say: '강을 따라 올라가요' }] },
    5: { town: { map: { k: L.wirye, th: 'day', seed: 66, flow: [1, .1], props: [gate, hut(1.4, 4, .9), hut(3.6, 7.6, .7), ...shopAt(8, 8.2), ['fire', 5, 4.2, { r: .7 }], ['boat', 3, 1.2, { y: 0, ry: 1.4 }], ['wall', 2, 3.2, { r: .5 }], ['wall', 3.1, 3.2, { r: .5 }], ['tower', 9.4, 8, { r: .8 }], ['jar', 6.8, 3.4, { r: .4 }], fl(4.1, 9.4, '#e0a52e'), fl(5.9, 9.4, '#e0a52e')] } }, hero: 'onjo', start: [5, 8], name: '한강 가 위례성', fact: ['onjo-land', 'onjo-soseono'], people: [{ k: 'ogan', i: 7, j: 5, dx: -.4, ry: -.4, idle: [['ogan', '강이 있으니 적이 쉽게 못 와요.', 'happy']] }, { k: 'maryeo', i: 4, j: 4, dx: -.6, ry: .3, idle: [['maryeo', '이 울타리면 끄떡없습니다!', 'happy']] }, { k: 'soseono', i: 6, j: 7, dx: .3, ry: -.6, idle: [['soseono', '네 아버지처럼 너도 좋은 나라를 세우렴.', 'happy']] }, { k: 'farmer', i: 2, j: 7, dx: .2, ry: .9, idle: [['farmer', '이 땅은 무엇을 심어도 잘 자라요!', 'happy']] }, seller(8, 8.2)], steps: [
      { spot: [9.4, 4.8], r: 1.5, name: '언덕 꼭대기', fx: 'look', go: '언덕에 오르기', act: '둘러보기', n: 3, say: '언덕에 올라 땅을 살펴봐요', do: '눌러서 사방을 둘러봐요', lines: [['onjo', '북쪽은 큰 강, 동쪽은 높은 산!', 'happy'], ['onjo', '남쪽은 기름진 들판이네. 여기가 좋겠어!', 'happy']] },
      { to: 'ogan', say: '신하 오간에게 말해요', lines: [['ogan', '저희 열 신하도 같은 생각입니다!', 'happy'], ['onjo', '형 비류는 바닷가 미추홀이 좋대요.'], ['ogan', '거기는 땅이 축축하고 물이 짜다던데… 걱정입니다.']] },
      { to: 'maryeo', say: '마려와 울타리를 세워요', lines: [['maryeo', '먼저 튼튼한 울타리부터 세웁시다!', 'try'], ['onjo', '통나무는 내가 나를게요!', 'happy']], get: 'log' },
      { spot: [2.6, 3.2], r: 1.7, name: '울타리 자리', fx: 'post', go: '울타리로 가기', act: '뚝딱! 박기', n: 5, say: '통나무로 울타리를 세워요', do: '눌러서 통나무를 박아요', give: 'log', lines: [['onjo', '휴, 다 됐다! 이제 마을이 든든해.', 'happy']] },
      { to: 'soseono', say: '어머니 소서노에게 가요', lines: [['soseono', '온조야, 강 건너에 말갈 사람들이 보인단다!', 'try'], ['onjo', '제가 마을을 지킬게요. 걱정 마세요!', 'try']], pick: { q: '형 비류에게 심부름꾼을 보낼까요?', a: [['함께 막자고 해요', [['soseono', '형제는 힘들 때 서로 돕는 거란다.', 'happy']], { mug: 1 }], ['곡식을 보내 줘요', [['soseono', '착하구나. 형도 분명히 도우러 올 거야.', 'happy']], { mug: 1 }]] } }, { gate: G, say: '문으로 나가 마을을 지켜요' }] },
    7: { town: { map: { k: L.saro, th: 'dawn', seed: 44, props: [fence, gate, ['shrine', 5, .9, { r: 1.05, s: 1.3 }], hut(1.4, 2.8, .8), hut(8.6, 2.4, -.7), hut(1.2, 5, 1.1), hut(9.2, 5, -1), hut(2, 8.4, .9), ...shopAt(8, 6.6), ['well', 3, 4.6, { r: .6 }], ['fire', 5, 4.4, { r: .7 }], ['jar', 7, 2.6, { r: .4 }], ['drum', 3.4, 2.4, { ry: .4, r: .5 }]] } }, hero: 'hyeok', start: [5, 8], name: '사로 여섯 마을', fact: ['silla-park', 'silla-tour'], people: [{ k: 'sobeol', i: 6, j: 3, dx: .1, ry: -.2, idle: [['sobeol', '임금님이 계시니 마음이 든든해요.', 'happy']] }, { k: 'alyeong', i: 6, j: 5, dx: .5, ry: -.5, idle: [['alyeong', '물맛이 참 달지요?', 'happy']] }, { k: 'farmer', i: 7, j: 8, dx: -.6, ry: -.7, idle: [['farmer', '누에가 뽕잎을 사각사각 잘 먹어요!', 'happy']] }, { k: 'chon', i: 4, j: 7, dx: -.4, ry: .5, idle: [['chon', '여섯 마을이 이제 한 식구예요.', 'happy']] }, { k: 'girl', i: 3, j: 6, ry: .7, wander: 1, idle: [['girl', '알에서 나온 게 정말이에요?', 'happy']] }, seller(8, 6.6)], steps: [
      { to: 'sobeol', say: '촌장 소벌공에게 가요', lines: [['sobeol', '여섯 마을 촌장이 모두 뜻을 모았습니다.', 'happy'], ['sobeol', '혁거세님, 우리 임금님이 되어 주세요!', 'happy'], ['hyeok', '모두가 함께 웃는 나라를 만들게요.', 'happy'], ['sobeol', '박처럼 둥근 알에서 나셨으니, 성은 박씨로 합시다!', 'happy']] },
      { spot: [3, 4.6], r: 1.8, name: '알영 우물', fx: 'well', go: '우물로 가기', act: '물 긷기', n: 3, say: '우물에서 물을 길어요', do: '눌러서 두레박을 올려요', get: 'water', lines: [['hyeok', '맑은 물이다! 알영에게 가져다줘야지.', 'happy']] },
      { to: 'alyeong', say: '알영에게 물을 가져다줘요', lines: [['alyeong', '고마워요. 제 이름도 그 우물에서 왔답니다.', 'happy'], ['hyeok', '우리 함께 여섯 마을을 돌아볼까요?', 'happy'], ['alyeong', '좋아요. 농사와 누에치기를 알려 줘요!', 'happy']], give: 'water' },
      { to: 'farmer', say: '밭에서 일하는 농부에게 가요', lines: [['farmer', '임금님, 누에 치는 법을 배웠더니 비단이 나와요!', 'happy'], ['alyeong', '겨울에도 따뜻하게 지낼 수 있겠어요.', 'happy']] },
      { to: 'chon', say: '촌장이 급히 불러요', lines: [['chon', '임금님! 바다에 낯선 배들이 나타났어요!', 'try'], ['hyeok', '여섯 마을이 힘을 모으면 두렵지 않아요. 가요!', 'try']] }, { gate: G, say: '문으로 나가 바닷가로 가요' }] },
    8: { town: { map: { k: L.saro, th: 'dusk', seed: 44, props: [gate, ['shrine', 5, .9, { r: 1.05, s: 1.3 }], ['palace', 8.4, 1, { r: 2 }], hut(1.4, 2.8, .8), hut(1.2, 5, 1.1), hut(9.2, 5, -1), hut(2, 8.4, .9), ...shopAt(8, 6.6), ['well', 3, 4.6, { r: .6 }], ['fire', 5, 4.6, { r: .7 }], ['torch', 3.8, 3, { r: .25 }], ['torch', 6.2, 3, { r: .25 }], ['torch', 4, 7, { r: .25 }], ['torch', 6, 7, { r: .25 }], ['drum', 3.4, 2.4, { ry: .4, r: .6 }], ['jar', 9, 7.8, { r: .4 }], ['jar', 6.8, 9.4, { r: .4 }]] } }, hero: 'hyeok', start: [5, 8], name: '사로의 잔칫날 밤', fact: ['silla-door'], people: [{ k: 'alyeong', i: 6, j: 3, dx: .3, ry: -.2, idle: [['alyeong', '모두 웃으니 참 좋아요.', 'happy']] }, { k: 'sobeol', i: 4, j: 5, dx: -.5, ry: .6, idle: [['sobeol', '이렇게 기쁜 날은 처음이에요!', 'happy']] }, { k: 'nang', i: 6, j: 8, dx: .6, ry: -.8, idle: [['nang', '이런 나라는 처음 보았소…']] }, { k: 'girl', i: 7, j: 4, ry: -.6, wander: 1, idle: [['girl', '오늘은 늦게 자도 되지요?', 'happy']] }, { k: 'chon', i: 7, j: 6, dx: -.4, ry: -.7, idle: [['chon', '들에 쌓아 둔 곡식도 그대로예요.', 'happy']] }, seller(8, 6.6)], steps: [
      { to: 'sobeol', say: '소벌공과 기쁨을 나눠요', lines: [['sobeol', '바다에서 온 배가 모두 돌아갔습니다!', 'happy'], ['hyeok', '모두 애썼어요. 오늘은 잔치예요!', 'happy']] },
      { spot: [3.4, 2.4], r: 1.7, name: '큰 북', fx: 'drum', go: '북으로 가기', act: '둥! 북 치기', n: 5, say: '북을 쳐서 잔치를 열어요', do: '눌러서 북을 둥둥 쳐요' },
      { to: 'nang', say: '문 앞에 낯선 사람이 서 있어요', lines: [['nang', '나는 낙랑에서 몰래 쳐들어온 사람이오.'], ['nang', '그런데 밤인데도 대문을 하나도 안 잠갔구려!'], ['nang', '들에 곡식이 쌓여 있어도 아무도 훔치지 않고…'], ['nang', '이런 나라를 치는 건 부끄러운 일이오. 돌아가겠소.'], ['hyeok', '배고프면 먹고 가세요. 떡이 많아요!', 'happy']] },
      { to: 'alyeong', say: '알영에게 가요', lines: [['alyeong', '북쪽엔 고구려, 한강엔 백제가 생겼대요.'], ['hyeok', '우리까지 세 나라네요. 앞으로 어떤 이야기가 생길까요?', 'happy']] }, { gate: G, say: '문으로 나가 이야기를 마무리해요' }] } } });
