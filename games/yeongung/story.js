import { HERO2, CH2 } from './story2.js'; import { MORE } from './towns.js';
// 이야기와 판 자료. 장면은 page(그림 이야기) town(마을) fight(싸움) cave(굴) card(알아 두기) 다섯 가지
/* 우리 편: 단계에 따라 배우는 기술 */
export const HERO = {
  hwanung: { sk: l => ['bolt', l >= 5 && 'storm'], look: 'hero', up: { hp: 1.15 } }, wind: { sk: () => ['gust'], look: 'heaven' }, rain: { sk: () => ['heal'], look: 'heaven' }, cloud: { sk: () => ['veil'], look: 'heaven' }, ung: { sk: () => ['bear'], look: 'bear' }, ung2: { sk: () => ['bear'], look: 'bear' },
  dangun: { sk: l => ['bolt', 'slash'], look: 'hero', up: { hp: 1.15, atk: 1.08 } }, bu_p: { sk: () => ['charge'], look: 'buyeo' }, bu_s: { sk: () => ['slash'], look: 'buyeo' }, bu_b: { sk: () => ['volley'], look: 'buyeo' }, ...HERO2 };
const TRIAL = `g1 g1 g1 m1 m1 g1 g1 g1
g1 g1 m1 m1 m1 m1 g1 g1
T1 g1 m1 m1 m1 m1 g1 T1
g1 g1 g0 m0 m0 g0 g1 g1
g0 g0 g0 m0 m0 g0 t0 g0
g0 t0 g0 m0 m0 g0 g0 g0
g0 g0 g0 m0 m0 g0 g0 r1
T0 g0 g0 m0 m0 g0 g0 g0
g0 g0 g0 m0 m0 g0 g0 g0`, HEAVEN = Array.from({ length: 11 }, (_, j) => Array.from({ length: 11 }, (_, i) => (Math.hypot(i - 5, j - 4) < 2.3 || (i == 5 && j > 5) ? 'm1' : (i == 5 || Math.abs(i - 5) < 2 && j > 6) ? 'd1' : 'g1')).join(' ')).join('\n'), TAEBAEK = `T2 g2 g2 S3 g2 g2 r3 R3
g2 g2 g2 g2 g2 g2 r2 r3
g1 t1 g1 g2 g1 g1 g2 r2
g1 g1 g1 g1 g1 t1 g1 g1
g1 r2 g1 d1 g1 g1 g1 T1
g0 g1 d0 d0 g0 g0 t0 g0
t0 g0 d0 g0 g0 g0 g0 g0
g0 g0 d0 g0 R0 g0 g0 t0
T0 g0 d0 g0 g0 g0 g0 g0
g0 g0 d0 g0 g0 t0 g0 T0`, BEAR = `g1 g1 T1 r2 r2 r2 T2 g2
g1 H1 g1 g1 r2 g1 g1 g1
g1 g1 g1 g1 g1 t1 g1 g1
t1 g0 g0 g0 g0 g0 g0 g0
w0 w0 w0 b0 w0 w0 b0 w0
g0 g0 s0 g0 g0 s0 g0 g0
g0 t0 g0 g0 g0 g0 g0 t0
g0 g0 g0 g0 g0 g0 R0 g0
T0 g0 g0 g0 g0 g0 t0 g0
g0 g0 g0 g0 g0 g0 g0 T0`, SINSI_B = `T1 g1 g1 g1 t1 g1 g1 T1
g1 g1 r2 g1 g1 g1 g1 g1
g1 t1 g1 g1 g1 r2 t1 g1
g0 g0 g0 d0 d0 g0 g0 g0
g0 R0 g0 d0 d0 g0 g0 t0
g0 g0 g0 d0 d0 g0 g0 g0
k0 k0 g0 d0 d0 g0 k0 k0
g0 g0 g0 d0 d0 g0 g0 g0
H0 f0 g0 d0 d0 g0 f0 H0
f0 f0 g0 d0 d0 g0 f0 f0`, VILLAGE = `g1 g1 g1 g1 g1 g1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 S1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 g1 g1 g1 g1 g1 g1
g1 g1 g1 g1 d1 d1 d1 g1 g1 g1 g1
g1 g1 d1 d1 d1 d1 d1 d1 d1 g1 g1
g1 g1 d1 g1 d1 d1 d1 g1 d1 g1 g1
g1 d1 d1 g1 g1 d1 g1 g1 d1 d1 g1
g1 g1 g1 f1 f1 d1 g1 g1 g1 g1 g1
g1 g1 g1 f1 f1 d1 g1 g1 g1 g1 g1
g1 g1 g1 f1 f1 d1 g1 g1 g1 g1 g1
g1 g1 g1 g1 g1 d1 g1 g1 g1 g1 g1`, CAVE = `R4 R4 R4 R4 R4 R4 R4
R4 R3 R3 R3 R3 R3 R4
R4 R3 r0 r0 r0 R3 R4
R4 R3 r0 r0 r0 R3 R4
R4 r0 r0 r0 r0 r0 R4
r1 r0 r0 r0 r0 r0 r1
r1 r0 r0 r0 r0 r0 r1`, BANDIT = `T2 g2 r3 r3 g2 g2 T2 r3
g2 g2 g2 r2 g2 g2 g2 r3
g1 t1 g1 d1 g1 t1 g1 g1
g1 g1 g1 d1 g1 g1 g1 g1
r1 g0 g0 d0 g0 g0 R0 g0
g0 g0 t0 d0 g0 g0 g0 g0
g0 g0 g0 d0 d0 g0 t0 g0
f0 f0 g0 g0 d0 g0 g0 g0
f0 f0 g0 g0 d0 g0 g0 T0
H0 g0 g0 g0 d0 g0 g0 g0`, YEMAEK = `g2 T2 g2 H2 g2 H2 g2 T2
g2 g2 g2 g2 g2 g2 g2 g2
r2 r1 g1 g1 g2 g1 r1 r2
g1 g1 g1 t1 g1 g1 g1 g1
g0 g0 g0 g0 g0 g0 R0 g0
w0 b0 w0 w0 w0 b0 w0 w0
g0 g0 g0 t0 g0 g0 g0 g0
g0 t0 g0 g0 g0 g0 t0 g0
g0 g0 g0 R0 g0 g0 g0 g0
T0 g0 g0 g0 g0 g0 g0 T0`;
const hut = (i, j, ry = 0, o = {}) => ['hut', i, j, { s: 1, ry, r: 1.2, ...o }], gold = { gold: 1 };
const heavenTown = { map: { k: HEAVEN, th: 'heaven', seed: 3, trees: [0, 1], props: [['throne', 5, 4, { r: 1.25 }], ['fence', 0, 0, { gold: 1, open: 's', y: 0 }], ['gate', 5, 10, gold], hut(1.6, 1.6, .5, gold), hut(8.4, 1.6, -.5, gold), hut(1.4, 5.4, 1.1, gold), hut(8.8, 4.6, -1, gold), hut(2, 8.6, .8, gold), ['stall', 8, 7, { ry: -.5, r: .75 }], ['drum', 3, 3, { ry: .5, r: .5 }], ['torch', 3.4, 6.2, { r: .25 }], ['torch', 6.6, 6.2, { r: .25 }], ['flag', 4, 9.6, { c: '#e8b83c', r: .2 }], ['flag', 6, 9.6, { c: '#4f7fd0', r: .2 }], ['jar', 7, 8.2, { r: .4 }]] } };
const village = (o = {}) => ({ map: { k: VILLAGE, th: o.th || 'day', seed: 8, props: [['fence', 0, 0, { open: 's', y: 0 }], ['gate', 5, 10, {}], hut(1.6, 2, .7), hut(8.4, 2, -.7), hut(1.2, 5, 1.2), hut(8.9, 4.4, -1.1), hut(8.6, 8.8, -.6), ['stall', 7.8, 6.6, { ry: -.6, r: .75 }], ['fire', 5, 4.4, { r: .5 }], ['jar', 7, 3.2, { r: .4 }], ['well', 2.4, 7.4, { r: .6 }], ['drum', 3.4, 2.6, { ry: .4, r: .5 }], ...(o.props || [])] } });
export const CH = [
  { n: '하늘에서 온 환웅', s: '환웅과 웅녀, 단군이 태어나기까지', im: 'descent', sc: [
    { page: 'heaven', t: ['아주 먼 옛날, 하늘나라에 환웅이 살았어요.', '환웅은 날마다 구름 아래 사람 세상을 내려다보았어요.', '“저기 내려가서 사람들을 도와주고 싶어.”'] },
    { town: heavenTown, hero: 'hwanung', start: [5, 8], yaw: .2, name: '하늘 마을', people: [
      { k: 'hwanin', i: 5, j: 4, dz: 1.32, idle: [['hwanin', '남쪽 문으로 나가면 시험장이란다.']] }, { k: 'shop', i: 8, j: 7, dx: -.25, dz: .95, ry: -.5, shop: 1 }, { k: 'girl', i: 3, j: 7, ry: .8, wander: 1, idle: [['girl', '환웅님, 번개 쏘는 거 보여 주세요!', 'happy']] },
      { k: 'wind', i: 7, j: 5, ry: -.4, idle: [['wind', '난 바람을 다스리는 풍백! 땅에 갈 땐 꼭 나도 데려가요.', 'happy']] }, { k: 'rain', i: 3, j: 5, ry: .4, idle: [['rain', '비를 내리는 우사입니다. 목마르면 말씀하세요.']] }, { k: 'cloud', i: 6, j: 8, dx: .3, ry: -.6, wander: 1, idle: [['cloud', '구름은 내가 다 만든 거예요. 폭신하죠?', 'happy']] }], steps: [
      { to: 'hwanin', say: '아버지 환인에게 가요', sayN: '왼쪽 동그라미를 밀거나 땅을 눌러 환인에게 가요', lines: [['me', '여기가… 하늘나라예요? 거울이 저를 데려왔어요!'], ['hwanung', '신기한 옷을 입었구나. 나는 환웅이야. 같이 가자!', 'happy'],['hwanung', '아버지, 저 아래에 사람들이 살아요.'], ['hwanung', '제가 내려가서 모두 잘 살게 돕고 싶어요!', 'happy'], ['hwanin', '좋은 마음이구나. 그런데 땅에는 힘든 일도 많단다.'], ['hwanin', '네가 준비됐는지 먼저 시험을 보마.', 'happy']] },
      { to: 'shop', say: '가게에서 쑥떡을 받아요', lines: [['shop', '시험 보러 가세요? 쑥떡 두 개 챙겨 가세요.', 'happy'], ['shop', '싸우다 힘들 때 먹으면 기운이 나요.']], then: 'gift' },
      { gate: [5, 10], say: '문으로 나가요' }] },
    { fight: '환인의 시험', goal: '세 신하와 겨뤄 이겨요', before: [['hwanin', '바람, 비, 구름. 나와서 겨뤄 보거라.'], ['wind', '봐주지 않을 거예요, 환웅님!', 'happy'], ['me', '환웅님, 힘내세요! 거울로 도울게요!', 'happy']], map: { k: TRIAL, th: 'heaven', seed: 5, trees: [0, 1], props: [['flag', 1, 0, { c: '#e8b83c' }], ['flag', 6, 0, { c: '#e8b83c' }], ['drum', 1, 1, { ry: .4 }]] }, party: [['hwanung', 3, 7, { lead: 1, min: 3 }]], foes: [{ k: 'wind', i: 4, j: 5, lv: 1, ai: 'hold', up: { hp: .62 }, look: 'heaven', bye: '와, 졌다!' }, { k: 'rain', i: 3, j: 3, lv: 1, ai: 'hold', up: { hp: .9 }, look: 'heaven', bye: '제가 졌습니다' }, { k: 'cloud', i: 5, j: 1, lv: 1, ai: 'hold', up: { hp: 1 }, look: 'heaven', bye: '제법인걸요?' }],
      guide: [{ on: 'move', t: () => '파란 칸을 눌러 앞으로 걸어가요', at: (u, r, q) => q.A.at(4, 6) }, { on: 'fight', t: () => '빨간 칸의 풍백을 눌러요', at: (u, r, q) => q.foes[0] && q.foes[0].c }, { on: 'skill', t: () => '이번엔 번개! 아래 ‘번개’를 누르고 적을 눌러요', at: (u, r, q) => q.foes.some(f => Math.abs(f.c.i - u.c.i) + Math.abs(f.c.j - u.c.j) <= 3) ? { btn: '번개' } : null }],
      ez: [{ d: 'move', c: [4, 6], say: '반짝이는 칸을 눌러요' }, { d: 'fight', say: '풍백을 눌러 겨뤄요' }, { d: 'skill', s: 'bolt', say: '번개를 눌러요. 번쩍!' }],
      wave: { say: [['hwanin', '하하, 제법이구나! 이번엔 내가 상대해 주마.', 'happy'], ['hwanung', '아버지, 봐주지 마세요!', 'try']], foes: [{ k: 'hwanin', i: 3, j: 0, lv: 3, boss: 1, up: { hp: 1.15, atk: .85 }, look: 'heaven', bye: '허허, 합격이다!' }] }, jade: 20,
      after: [['hwanin', '합격이다! 하늘의 보물 세 개, 천부인을 주마.', 'happy'], ['wind', '겨뤄 보니 믿을 만해요. 저희도 따라갈래요!', 'happy'], ['hwanin', '좋다. 바람과 비와 구름이 함께 가거라.'], ['hwanung', '사람들을 널리 이롭게 하겠습니다!', 'happy'], ['hwanin', '그 마음을 ‘홍익인간’이라고 한단다.', 'happy']] },
    { page: 'descent', t: ['환웅은 삼천 명과 함께 태백산으로 내려왔어요.', '커다란 나무 신단수가 환웅을 맞아 주었지요.'], fact: ['dangun-samguk-yusa', 'dangun-hwanung'] },
    { fight: '신단수 아래', goal: '호랑이 부족을 물리쳐요', map: { k: TAEBAEK, th: 'day', seed: 11 }, before: [['tiger_s', '어흥! 여기는 우리 사냥터다!', 'try'], ['hwanung', '우리는 싸우러 온 게 아니야.'], ['tiger_p', '말은 필요 없다. 힘으로 겨루자!', 'try'], ['wind', '환웅님, 저희가 함께 있어요!', 'happy']], party: [['hwanung', 3, 7, { lead: 1, min: 4 }], ['wind', 2, 8, { min: 3 }], ['rain', 3, 9, { min: 3 }], ['cloud', 1, 8, { min: 3 }]], foes: [{ k: 'tiger_s', i: 2, j: 4, lv: 1, look: 'tiger' }, { k: 'tiger_p', i: 4, j: 3, lv: 1, ai: 'hold', look: 'tiger' }, { k: 'tiger_b', i: 3, j: 1, lv: 2, ai: 'hold', look: 'tiger' }, { k: 'tiger_s', i: 5, j: 1, lv: 2, ai: 'hold', look: 'tiger' }], tips: { 1: '풍백은 밀어내고, 우사는 힘을 채우고, 운사는 막아 줘요', 2: '칼은 도끼에, 도끼는 창에, 창은 칼에 강해요', 3: '적의 등 뒤에서 치면 훨씬 세요' }, jade: 20, after: [['tiger_s', '세다… 부족장님께 알려야겠어!', 'try'], ['hwanung', '여기에 마을을 세우자. 이름은 신시!', 'happy']] },
    { town: village(), hero: 'hwanung', start: [5, 8], name: '신시 마을', people: [{ k: 'elder', i: 5, j: 3, dx: -.9, ry: .3, idle: [['elder', '길이 막혀 걱정이라오.']] }, { k: 'farmer', i: 3, j: 6, dx: .6, ry: 1, idle: [['farmer', '우사님 덕분에 비가 알맞게 와요.', 'happy']] }, { k: 'girl', i: 7, j: 5, ry: -.6, wander: 1, idle: [['girl', '신단수에 매단 천이 예쁘죠?', 'happy']] }, { k: 'shop', i: 8, j: 7, dx: -.55, dz: .3, ry: -.6, shop: 1 }, { k: 'cloud', i: 6, j: 2, ry: -.3, idle: [['cloud', '곡식, 병, 약속 지키기… 환웅님은 할 일이 삼백예순 가지래요!']] }], steps: [
      { to: 'elder', say: '마을 어른에게 물어봐요', lines: [['elder', '환웅님, 큰일이오! 곰 부족이 다리를 막았어요.'], ['hwanung', '왜 그러는 걸까요?'], ['elder', '배가 고파 내려온 것 같은데, 말을 안 들어요.'], ['hwanung', '제가 가서 만나 볼게요.']] }, { to: 'shop', say: '가게에서 싸울 준비를 해요', lines: [['shop', '옥구슬로 떡도 사고 칼도 갈 수 있어요.', 'happy']], then: 'shop' }, { gate: [5, 10], say: '문으로 나가 다리로 가요' }] },
    { fight: '곰 부족의 다리', goal: '곰 부족을 모두 이겨요', map: { k: BEAR, th: 'day', seed: 21, flow: [1, .1] }, before: [['bear_s', '배고프다! 먹을 걸 내놔라!', 'try'], ['hwanung', '싸움을 멈추면 곡식을 나눠 줄게.'], ['bear_p', '못 믿겠다. 이기면 믿어 주지!', 'try']], party: [['hwanung', 3, 7, { lead: 1, min: 5 }], ['wind', 4, 8, { min: 4 }], ['rain', 2, 8, { min: 4 }], ['cloud', 5, 7, { min: 4 }]], foes: [{ k: 'bear_s', i: 3, j: 3, lv: 2, look: 'bear' }, { k: 'bear_s', i: 6, j: 3, lv: 2, look: 'bear' }, { k: 'bear_p', i: 5, j: 3, lv: 2, look: 'bear', ai: 'hold' }, { k: 'bear_p', i: 2, j: 2, lv: 3, look: 'bear', ai: 'hold' }, { k: 'bear_s', i: 4, j: 2, lv: 3, look: 'bear', ai: 'hold' }, { k: 'bear_p', i: 6, j: 1, lv: 3, look: 'bear', ai: 'hold' }], tips: { 1: '다리에서는 한 사람씩만 지나갈 수 있어요', 2: '우리 편이 적 옆에 함께 있으면 같이 쳐요' }, jade: 24, after: [['ung', '우리가 졌어요. 그런데 왜 해치지 않나요?'], ['me', '환웅님은 도우러 오셨거든요!', 'happy'], ['hwanung', '약속했잖아. 곡식을 나눠 먹자.', 'happy'], ['ung', '저도… 사람으로 살고 싶어요. 방법이 있을까요?'], ['tigerK', '어흥, 나도 해 보겠다!', 'try']] },
    { page: 'cave', t: ['환웅은 곰과 호랑이에게 쑥 한 줌과 마늘 스무 개를 주었어요.', '“이것만 먹으며 백 일 동안 햇빛을 보지 않으면 사람이 된단다.”'] },
    { cave: { k: CAVE, th: 'cave', seed: 4, wild: 0, flat: 1, props: [['fire', 3, 2.2, {}], ['torch', 1.2, 4, {}]] } },
    { card: '곰은 정말 사람이 됐을까요?', im: 'cave', fact: ['dangun-21-days', 'dangun-totem-theory'] },
    { town: village({ th: 'dusk' }), hero: 'hwanung', start: [5, 9], name: '신시 마을', people: [{ k: 'ung2', i: 5, j: 3, ry: 0, idle: [['ung2', '저도 함께 싸울게요!', 'happy']] }, { k: 'elder', i: 3, j: 4, ry: .7, idle: [['elder', '북소리가 나면 모두 집으로 들어가시오!']] }, { k: 'rain', i: 7, j: 4, ry: -.6, idle: [['rain', '힘을 채우는 건 저에게 맡기세요.']] }, { k: 'shop', i: 8, j: 7, dx: -.55, dz: .3, ry: -.6, shop: 1 }], steps: [{ to: 'ung2', say: '웅녀에게 가 봐요', lines: [['ung2', '환웅님! 호랑이 부족장이 화가 나서 쳐들어온대요.', 'try'], ['hwanung', '굴에서 나간 게 부끄러웠나 보구나.'], ['ung2', '저도 싸울게요. 곰의 힘은 아직 남아 있어요!', 'happy']] }, { gate: [5, 10], say: '준비됐으면 문으로 나가요' }] },
    { fight: '신시를 지켜라', goal: '호랑이 부족장을 이겨요', boss: 1, map: { k: SINSI_B, th: 'dusk', seed: 31, props: [['torch', 2, 6, {}], ['torch', 5, 6, {}]] }, before: [['tigerK', '어흥! 이 산의 주인은 나다!', 'try'], ['hwanung', '산은 모두의 것이야. 함께 살면 돼.'], ['tigerK', '나를 이기면 그 말을 믿겠다!', 'try']], party: [['hwanung', 3, 7, { lead: 1, min: 6 }], ['ung2', 4, 7, { min: 5 }], ['wind', 2, 8, { min: 5 }], ['rain', 3, 9, { min: 5 }], ['cloud', 5, 8, { min: 5 }]], foes: [{ k: 'tiger_s', i: 2, j: 3, lv: 3, look: 'tiger' }, { k: 'tiger_p', i: 5, j: 3, lv: 3, look: 'tiger' }, { k: 'tiger_b', i: 3, j: 2, lv: 3, look: 'tiger' }, { k: 'tiger_s', i: 6, j: 1, lv: 3, look: 'tiger' }, { k: 'tiger_p', i: 1, j: 1, lv: 3, look: 'tiger' }, { k: 'tigerK', i: 4, j: 0, lv: 5, boss: 1, ai: 'hold', sk: ['bear'], up: { hp: 1.7 }, look: 'tiger', bye: '내가 졌다… 어흥!' }], tips: { 1: '울타리 뒤에 서면 덜 아파요', 2: '부족장만 이기면 이 싸움은 끝나요' }, jade: 30, after: [['tigerK', '졌다. 네 말을 믿으마. 산을 함께 쓰자.'], ['hwanung', '고마워. 배고프면 언제든 마을로 와!', 'happy']] },
    { page: 'birth', t: ['환웅과 웅녀는 신단수 아래에서 혼인했어요.', '얼마 뒤 씩씩한 아기가 태어났어요.', '이 아기가 바로 단군왕검이에요.'], fact: ['dangun-wanggeom', 'dangun-samguk-yusa'] }] },
  { n: '단군이 세운 나라', s: '산적을 물리치고 예맥과 한편이 되어 아사달까지', im: 'asadal', sc: [
    { page: 'grow', t: ['단군은 무럭무럭 자랐어요.', '아버지 환웅의 힘과 용기를 그대로 물려받았지요.'], give: ['hwanung', 'dangun'] },
    { town: village(), hero: 'dangun', start: [5, 8], name: '신시 마을', people: [{ k: 'ung2', i: 5, j: 3, ry: 0, idle: [['ung2', '늘 조심하렴, 단군아.', 'happy']] }, { k: 'farmer', i: 3, j: 6, dx: .6, ry: 1, idle: [['farmer', '올해 농사를 망칠까 걱정이에요.']] }, { k: 'girl', i: 7, j: 5, ry: -.6, wander: 1, idle: [['girl', '단군님, 우리 마을은 언제 나라가 돼요?', 'happy']] }, { k: 'shop', i: 8, j: 7, dx: -.55, dz: .3, ry: -.6, shop: 1 }, { k: 'wind', i: 6, j: 2, ry: -.3, idle: [['wind', '환웅님을 모시던 그대로 단군님을 돕겠습니다.', 'happy']] }], steps: [{ to: 'ung2', say: '어머니 웅녀에게 인사해요', lines: [['ung2', '단군아, 이제 네가 사람들을 지킬 차례란다.', 'happy'], ['dangun', '네, 어머니. 흩어진 마을을 하나로 모을게요!', 'happy']] }, { to: 'farmer', say: '농부가 울고 있어요', lines: [['farmer', '산적이 곡식을 다 가져가려고 해요!', 'try'], ['dangun', '걱정 마세요. 제가 되찾아 올게요.']] }, { gate: [5, 10], say: '문으로 나가 산적을 막아요' }] },
    { fight: '산적의 고개', goal: '산적을 모두 물리쳐요', map: { k: BANDIT, th: 'dawn', seed: 41, props: [['jar', 1, 9, {}]] }, before: [['bandit_s', '곡식은 다 우리 거다! 하하!', 'happy'], ['dangun', '남의 것을 빼앗으면 갚아야 해!', 'try']], party: [['dangun', 3, 7, { lead: 1, min: 6 }], ['ung2', 4, 7, { min: 6 }], ['wind', 2, 8, { min: 6 }], ['rain', 3, 9, { min: 6 }]], foes: [{ k: 'bandit_s', i: 3, j: 3, lv: 3, look: 'bandit' }, { k: 'bandit_a', i: 1, j: 3, lv: 3, look: 'bandit' }, { k: 'bandit_b', i: 5, j: 2, lv: 3, look: 'bandit', ai: 'hold' }, { k: 'bandit_a', i: 6, j: 3, lv: 3, look: 'bandit' }, { k: 'bandit_b', i: 2, j: 1, lv: 4, look: 'bandit', ai: 'hold' }, { k: 'bandit_s', i: 4, j: 0, lv: 5, n: '산적 두목', boss: 1, up: { hp: 1.35 }, sk: ['slash'], look: 'bandit', ai: 'hold', bye: '잘못했습니다!' }], tips: { 1: '단군의 회오리 베기는 둘레의 적을 한꺼번에 쳐요', 2: '높은 곳에서 치면 더 세요' }, jade: 28, after: [['bandit_s', '배가 고파서 그랬습니다. 용서해 주세요.'], ['dangun', '훔친 것을 돌려주고 함께 밭을 갈자.', 'happy']], fact: ['weapon-bipa-sword', 'weapon-stone-arrowhead'] },
    { fight: '예맥 마을', goal: '예맥 장수와 겨루어 이겨요', boss: 1, map: { k: YEMAEK, th: 'day', seed: 51, flow: [1, .15] }, before: [['yemaek_p', '우리 예맥은 아무에게나 고개 숙이지 않소.'], ['dangun', '고개 숙이지 않아도 돼요. 친구가 되고 싶어요.', 'happy'], ['yemaek_p', '그럼 솜씨부터 봅시다!', 'try']], party: [['dangun', 3, 7, { lead: 1, min: 7 }], ['ung2', 4, 7, { min: 7 }], ['wind', 2, 8, { min: 7 }], ['rain', 3, 9, { min: 7 }], ['cloud', 5, 8, { min: 7 }]], foes: [{ k: 'yemaek_s', i: 1, j: 4, lv: 4, look: 'yemaek' }, { k: 'yemaek_s', i: 5, j: 4, lv: 4, look: 'yemaek' }, { k: 'yemaek_b', i: 3, j: 3, lv: 4, look: 'yemaek' }, { k: 'yemaek_b', i: 6, j: 1, lv: 4, look: 'yemaek', ai: 'hold' }, { k: 'yemaek_a', i: 1, j: 1, lv: 5, look: 'yemaek', ai: 'hold' }, { k: 'yemaek_p', i: 4, j: 1, lv: 6, n: '예맥 장수', boss: 1, up: { hp: 1.5 }, sk: ['charge'], look: 'yemaek', ai: 'hold', bye: '훌륭하오!' }], tips: { 2: '다리를 건널 때 구름 장막을 써 보세요' }, jade: 34, after: [['yemaek_p', '졌소. 이제 우리는 한편이오!', 'happy'], ['dangun', '함께 나라를 세워요. 이름은 조선!', 'happy']], fact: ['shield-rock-art', 'armor-no-remains'] },
    { page: 'asadal', t: ['단군왕검은 아사달에 도읍을 정하고 나라를 세웠어요.', '나라 이름은 조선. 지금 우리는 고조선이라고 불러요.'], fact: ['dangun-2333', 'gojoseon-bronze-age', 'gojoseon-eight-laws', 'gojoseon-dolmen'] }] }, ...CH2(village)];
/* 싸움 사이의 마을 끼우기: nw 는 나중에 끼운 장면이라는 표시(옛 저장을 옮길 때 쓴다) */
for (const [c, m] of Object.entries(MORE(village))) { const l = CH[c].sc, w = i => m[i] ? [{ ...m[i], nw: 1 }] : []; CH[c].sc = [...l.flatMap((s, i) => [...w(i), s]), ...w(l.length)]; }
