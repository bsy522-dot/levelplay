// 3장 위만과 왕검성, 4장 부여, 5장 세 나라의 시작
export const HERO2 = { jun: { sk: () => ['rally', 'slash'], look: 'folk', up: { hp: 1.15 } }, jo_p: { sk: () => ['guard'], look: 'folk' }, jo_b: { sk: () => ['volley'], look: 'folk' }, jo_a: { sk: () => ['bear'], look: 'folk' }, ugeo: { sk: () => ['slash', 'rally'], look: 'wiman', up: { hp: 1.15 } }, seonggi: { sk: () => ['charge', 'guard'], look: 'wiman', up: { hp: 1.1 } }, dongmyeong: { sk: () => ['pierce', 'rally'], look: 'buyeo', up: { hp: 1.15, atk: 1.08 } }, maga: { sk: () => ['charge'], look: 'buyeo' }, uga: { sk: () => ['bear'], look: 'buyeo' }, jeoga: { sk: () => ['guard'], look: 'buyeo' }, jumong: { sk: () => ['pierce', 'volley'], look: 'jumong', up: { hp: 1.2, atk: 1.15 } }, oi: { sk: () => ['slash'], look: 'jumong' }, mari: { sk: () => ['charge'], look: 'jumong' }, hyeopbo: { sk: () => ['bear'], look: 'jumong' }, onjo: { sk: () => ['slash', 'rally'], look: 'folk', up: { hp: 1.15 } }, biryu: { sk: () => ['charge'], look: 'folk' }, ogan: { sk: () => ['volley'], look: 'folk' }, maryeo: { sk: () => ['bear'], look: 'folk' }, hyeok: { sk: () => ['bolt', 'rally'], look: 'folk', up: { hp: 1.2 } }, alyeong: { sk: () => ['heal'], look: 'folk' }, sobeol: { sk: () => ['guard', 'charge'], look: 'folk' }, chon: { sk: () => ['slash'], look: 'folk' } };
const M = { coast: `w0 w0 w0 w0 w0 w0 w0 w0
w0 w0 s0 b0 b0 s0 w0 w0
s0 s0 s0 s0 s0 s0 s0 s0
g1 g1 s0 s0 s0 g1 r2 r2
g1 t1 g0 g0 g0 g1 g1 T1
g0 g0 g0 g0 R0 g0 g0 g0
t0 g0 g0 g0 g0 g0 t0 g0
g0 g0 R0 g0 g0 g0 g0 g0
g0 g0 g0 g0 g0 t0 g0 g0
T0 g0 g0 g0 g0 g0 g0 T0`, paesu: `T0 g0 g0 g0 g0 g0 g0 T0
g0 g0 g0 g0 t0 g0 g0 g0
s0 s0 s0 s0 s0 s0 s0 s0
w0 w0 b0 w0 w0 b0 w0 w0
w0 w0 b0 w0 w0 b0 w0 w0
s0 s0 s0 s0 s0 s0 s0 s0
g1 g1 g0 g1 g1 g0 g1 g1
g1 t1 g1 g1 g1 g1 t1 g1
g1 g1 g1 k1 k1 g1 g1 g1
T1 g1 g1 g1 g1 g1 g1 T1`, castle: `T0 g0 g0 d0 d0 g0 g0 T0
g0 g0 t0 d0 d0 g0 g0 g0
g0 g0 g0 d0 d0 t0 g0 g0
W1 W1 W1 m1 m1 W1 W1 W1
m1 m1 m1 m1 m1 m1 m1 m1
m2 m2 m1 m1 m1 m1 m2 m2
m1 m1 m1 m1 m1 m1 m1 m1
m1 m1 m1 m1 m1 m1 m1 m1
m2 m2 m2 m2 m2 m2 m2 m2
R2 m2 m2 m2 m2 m2 m2 R2`, snow: `g1 g1 T1 g1 g1 g1 T1 g1
g1 g1 g1 g1 g1 r2 g1 g1
g0 t0 g0 g0 g0 r1 r1 g0
g0 g0 g0 g0 g0 g0 g0 g0
g0 g0 R0 g0 g0 t0 g0 g0
g0 g0 g0 g0 g0 g0 g0 R0
T0 g0 g0 t0 g0 g0 g0 g0
g0 g0 g0 g0 g0 g0 g0 g0
g0 g0 g0 g0 g0 g0 t0 g0
g0 T0 g0 g0 g0 g0 g0 g0`, yeong: `g1 g1 g1 d1 d1 g1 g1 g1
g1 d0 d0 d0 d0 d0 d0 g1
g1 d0 d0 d0 d0 d0 d0 g1
g0 d0 d0 d0 d0 d0 d0 g0
g0 d0 t0 d0 d0 t0 d0 g0
g0 d0 d0 d0 d0 d0 d0 g0
g0 d0 d0 d0 d0 d0 d0 g0
g1 d0 d0 d0 d0 d0 d0 g1
g1 g1 g0 d0 d0 g0 g1 g1`, river: `w0 w0 w0 w0 w0 w0 w0 w0
w0 w0 w0 w0 w0 w0 w0 w0
s0 s0 s0 s0 s0 s0 s0 s0
g0 t0 g0 g0 g0 g0 t0 g0
r1 r1 g0 g0 g0 g0 g0 g0
g0 g0 g0 t0 R0 g0 g0 g0
g0 g0 g0 g0 g0 g0 r1 r1
t0 g0 g0 g0 g0 t0 g0 g0
g0 g0 g0 g0 g0 g0 g0 g0
g0 g0 T0 g0 g0 g0 g0 T0`, jolbon: `r3 r3 g2 g2 g2 g2 r3 R3
g2 g2 g2 g2 g2 g2 g2 r2
g1 T1 g1 g2 g2 g1 t1 g1
g1 g1 g1 g1 g1 g1 g1 g1
g0 g0 t0 g0 g0 R0 g0 g0
w0 w0 b0 w0 w0 w0 b0 w0
g0 g0 g0 g0 g0 g0 g0 g0
g0 t0 g0 g0 g0 g0 t0 g0
g0 g0 g0 R0 g0 g0 g0 g0
T0 g0 g0 g0 g0 g0 g0 T0`, wirye: `T0 g0 g0 g0 g0 t0 g0 T0
g0 g0 R0 g0 g0 g0 g0 g0
g0 g0 g0 g0 g0 g0 t0 g0
w0 b0 w0 w0 w0 w0 b0 w0
g0 g0 g0 g0 g0 g0 g0 g0
W1 W1 g1 W1 W1 g1 W1 W1
g1 g1 g1 g1 g1 g1 g1 g1
f1 f1 g1 g1 g1 g1 H1 g1
f1 f1 g1 g1 g1 g1 g1 g1
g1 g1 g1 H1 g1 g1 g1 T1`, saro: `w0 w0 w0 w0 w0 w0 w0 w0
s0 s0 s0 w0 w0 s0 s0 s0
s0 s0 s0 s0 s0 s0 s0 s0
g0 t0 s0 s0 s0 s0 g0 r1
g0 g0 g0 g0 g0 g0 g0 g0
g1 g1 g0 R0 g0 g0 g1 g1
g1 t1 g1 g0 g0 g1 g1 g1
g1 g1 g1 g1 g1 g1 t1 g1
f1 f1 g1 g1 g1 g1 f1 f1
H1 g1 g1 g1 g1 g1 g1 H1` };
const F = (k, i, j, lv, look, o = {}) => ({ k, i, j, lv, look, ...o }), H_ = { ai: 'hold' };
export const CH2 = v => [
  { n: '위만과 왕검성', s: '쫓겨난 준왕, 그리고 한나라에 맞선 왕검성', im: 'siege', sc: [
    { page: 'wiman', t: ['세월이 흘러, 위만이 천여 명과 함께 고조선으로 넘어왔어요.', '준왕은 위만을 믿고 서쪽 땅을 지키게 했지요.', '그런데 힘이 세진 위만이 왕의 자리를 빼앗으려고 해요!'], fact: ['wiman-exile', 'weapon-slender-sword'] },
    { fight: '준왕의 탈출', goal: '준왕이 바닷가 다리에 닿아요', reachGoal: 1, goalCells: [[3, 1], [4, 1]], map: { k: M.coast, th: 'dawn', seed: 61, flow: [.1, 1], props: [['ship', 3.5, -.35, { y: 0, ry: 1.57, c: '#e8d8b0' }]] }, before: [['jo_p', '전하, 위만의 군사가 몰려옵니다!', 'try'], ['jun', '백성을 더 다치게 할 순 없다. 배를 타자.'], ['wiman', '왕의 자리는 이제 내 것이다!', 'try']], party: [['jun', 3, 8, { lead: 1, min: 8 }], ['jo_p', 4, 8, { min: 8 }], ['jo_b', 2, 9, { min: 8 }], ['jo_a', 4, 7, { min: 8 }]], foes: [F('w_s', 3, 4, 6, 'wiman'), F('w_p', 5, 5, 6, 'wiman'), F('w_b', 1, 3, 6, 'wiman', H_), F('w_a', 4, 2, 7, 'wiman', H_)], come: { 3: { say: [['wiman', '놓치지 마라!', 'try']], foes: [F('wiman', 3, 9, 8, 'wiman', { sk: ['slash'] }), F('w_s', 5, 9, 6, 'wiman')] } }, tips: { 1: '초록 칸이 다리예요. 준왕이 거기 닿으면 이겨요', 2: '다 싸우지 않아도 돼요. 길을 열고 달려요' }, jade: 34, after: [['jun', '언젠가 이 이야기를 기억해 다오.'], ['jo_p', '남쪽 바다로 갑시다, 전하!', 'happy']], fact: ['jun-south', 'weapon-crossbow-iron'] },
    { page: 'siege', t: ['위만의 손자 우거왕 때, 고조선은 아주 힘센 나라가 되었어요.', '이웃 한나라는 그게 못마땅했지요.', '마침내 한나라의 큰 군대가 쳐들어왔어요.'], fact: ['war-seopha', 'weapon-horse-5000'] },
    { fight: '패수의 싸움', goal: '한나라 군대를 물리쳐요', map: { k: M.paesu, th: 'day', seed: 71, flow: [1, .1], props: [['flag', 0, 1, { c: '#a8322a' }], ['flag', 7, 1, { c: '#a8322a' }], ['flag', 2, 9, { c: '#2a4f9c' }], ['ship', 7.6, 3.5, { y: 0, ry: 1.5, s: .7 }]] }, before: [['hang', '순순히 성문을 열어라!', 'try'], ['ugeo', '우리 땅은 우리가 지킨다!', 'try'], ['seonggi', '다리 앞에서 막읍시다!']], party: [['ugeo', 3, 7, { lead: 1, min: 10 }], ['seonggi', 5, 7, { min: 10 }], ['jo_b', 4, 9, { min: 10 }], ['jo_a', 2, 7, { min: 10 }], ['jo_p', 5, 9, { min: 10 }]], foes: [F('h_p', 2, 2, 8, 'han'), F('h_s', 5, 2, 8, 'han'), F('h_b', 3, 1, 8, 'han'), F('h_a', 4, 2, 8, 'han'), F('h_b', 6, 1, 8, 'han', H_), F('hang', 3, 0, 10, 'han', { ai: 'hold', boss: 1, sk: ['charge'], up: { hp: 1.3 }, bye: '물러나라!' })], tips: { 1: '높은 언덕에서 기다렸다가 다리를 건너는 적을 쳐요' }, jade: 38, after: [['ugeo', '이겼다! 성문을 굳게 지켜라.', 'happy']], fact: ['war-first-win'] },
    { fight: '왕검성을 지켜라', goal: '다섯 차례 동안 성을 지켜요', survive: 5, map: { k: M.castle, th: 'dusk', seed: 81, props: [['torch', 2, 4, {}], ['torch', 5, 4, {}], ['drum', 0, 8, { ry: .4 }], ['flag', 2, 9.4, { c: '#2a4f9c' }], ['flag', 5, 9.4, { c: '#2a4f9c' }]] }, before: [['hang', '이번엔 성을 에워싸라!', 'try'], ['seonggi', '성문만 막으면 버틸 수 있습니다.'], ['ugeo', '모두 힘을 내자!', 'happy']], party: [['ugeo', 3, 6, { lead: 1, min: 11 }], ['seonggi', 3, 4, { min: 11 }], ['jo_p', 4, 4, { min: 11 }], ['jo_b', 2, 6, { min: 11 }], ['jo_a', 5, 6, { min: 11 }]], foes: [F('h_s', 3, 1, 8, 'han'), F('h_p', 4, 1, 8, 'han'), F('h_b', 2, 0, 8, 'han'), F('h_a', 5, 1, 8, 'han')], come: { 2: { foes: [F('h_p', 3, 0, 8, 'han'), F('h_b', 5, 0, 8, 'han')] }, 4: { say: [['hang', '왜 이렇게 안 무너지느냐!', 'try']], foes: [F('hang', 3, 0, 10, 'han', { sk: ['charge'], bye: '으으, 분하다!' }), F('h_s', 4, 0, 9, 'han')] } }, tips: { 1: '성문 앞 두 칸을 막아서요', 3: '힘내자! 를 쓰면 모두 힘이 나요' }, jade: 40, after: [['seonggi', '하루 또 하루, 우리는 지켜 냈습니다.', 'happy'], ['ugeo', '백성들이 자랑스럽구나.', 'happy']], fact: ['war-one-year', 'war-ugeo', 'war-seonggi'] },
    { page: 'exile', t: ['왕검성은 일 년 넘게 버텼지만 끝내 무너졌어요.', '사람들은 북쪽으로, 남쪽으로 길을 떠났지요.', '그리고 가는 곳마다 새 나라의 씨앗이 되었어요.'] }] },
  { n: '눈 내리는 부여', s: '활 잘 쏘는 동명과 하늘 제사 영고', im: 'buyeo', sc: [
    { page: 'buyeo', t: ['북쪽 넓은 벌판에는 부여라는 나라가 있었어요.', '처음 나라를 세운 사람은 동명이라고 전해요.', '동명은 활을 너무 잘 쏘아서 왕이 두려워했대요.'] },
    { fight: '눈 벌판의 추격', goal: '뒤쫓는 군사를 물리쳐요', map: { k: M.snow, th: 'snow', seed: 91, props: [['horse', 0, 9, { ry: .8 }], ['horse', 7, 9, { ry: -.6 }]] }, before: [['go_s', '동명을 잡아라! 왕의 명령이다!', 'try'], ['dongmyeong', '나는 싸우고 싶지 않아. 그냥 보내 줘!'], ['maga', '우리가 돕겠소. 함께 남쪽으로 갑시다!', 'happy']], party: [['dongmyeong', 3, 8, { lead: 1, min: 11 }], ['maga', 4, 7, { min: 11 }], ['uga', 2, 7, { min: 11 }], ['jeoga', 5, 8, { min: 11 }]], foes: [F('go_s', 3, 3, 9, 'wiman'), F('go_a', 5, 3, 9, 'wiman'), F('go_p', 1, 3, 9, 'wiman'), F('go_b', 4, 1, 9, 'wiman', H_), F('go_p', 6, 1, 10, 'wiman', H_), F('go_s', 2, 1, 10, 'wiman', { ai: 'hold', n: '고리국 장수', up: { hp: 1.3 }, sk: ['slash'] })], tips: { 1: '활은 바로 옆의 적은 못 쏴요. 두 칸 떨어져서!', 2: '꿰뚫는 화살은 다섯 칸까지 날아가요' }, jade: 40, after: [['dongmyeong', '여기 넓은 벌판에 나라를 세우자!', 'happy']], fact: ['buyeo-horse-bow', 'jumong-name'] },
    { town: v({ th: 'snow', props: [['horse', 3.2, 9, { ry: 1.2, r: .6 }], ['horse', 6.8, 8.2, { ry: -1, r: .6 }]] }), hero: 'dongmyeong', start: [5, 8], name: '부여 마을', people: [{ k: 'maga', i: 5, j: 3, dx: -.4, ry: .2, idle: [['maga', '벼슬 이름이 말, 소, 돼지, 개라니 재밌지요?', 'happy']] }, { k: 'okjeo', i: 3, j: 5, ry: .8, idle: [['okjeo', '우리 옥저에서는 소금과 물고기가 많이 나요.', 'happy']] }, { k: 'dongye', i: 7, j: 5, ry: -.8, idle: [['dongye', '이 작은 말 좀 보세요. 과하마예요!', 'happy']] }, { k: 'shop', i: 8, j: 7, dx: -.55, dz: .3, ry: -.6, shop: 1 }], steps: [{ to: 'okjeo', say: '옥저에서 온 손님과 이야기해요', lines: [['okjeo', '바닷가 옥저에서 소금을 가져왔어요.', 'happy'], ['dongmyeong', '먼 길 오셨네요. 몸 좀 녹이세요!', 'happy']] }, { to: 'dongye', say: '동예에서 온 손님과 이야기해요', lines: [['dongye', '동예에선 남의 마을 땅에 막 들어가면 안 돼요.'], ['dongye', '들어가면 소나 말로 물어 줘야 하거든요!', 'happy']] }, { to: 'maga', say: '마가에게 잔치 준비를 물어봐요', lines: [['maga', '오늘은 하늘에 제사 지내는 영고 잔칫날이오!', 'happy'], ['maga', '모두 모여 노래하고 솜씨도 겨룬다오.'], ['dongmyeong', '좋아요, 저도 나갈게요!', 'happy']] }, { gate: [5, 10], say: '문으로 나가 잔치 마당으로 가요' }] },
    { card: '부여와 이웃 나라', im: 'buyeo', fact: ['buyeo-yeonggo', 'buyeo-four-ga', 'okjeo-tomb-sea', 'dongye-chaekhwa', 'dongye-specialties'] },
    { fight: '영고 솜씨 겨루기', goal: '네 부족과 겨루어 이겨요', map: { k: M.yeong, th: 'snow', seed: 95, props: [['fire', 0, 3.5, {}], ['fire', 7, 3.5, {}], ['drum', 0, 1, { ry: .6 }], ['drum', 7, 1, { ry: -.6 }], ['flag', 2, 0, { c: '#c23a30' }], ['flag', 5, 0, { c: '#3f79c8' }], ['palace', 3.5, -2.2, {}]] }, before: [['guga', '잔치에서 이긴 사람이 첫 떡을 먹는 거예요!', 'happy'], ['maga', '다치지 않게, 정정당당하게!', 'happy']], party: [['dongmyeong', 3, 7, { lead: 1, min: 12 }], ['bu_p', 4, 7, { min: 12 }], ['bu_s', 2, 7, { min: 12 }], ['bu_a', 5, 7, { min: 12 }]], foes: [F('maga', 2, 1, 11, 'buyeo', { sk: ['charge'], bye: '잘 싸웠소!' }), F('uga', 5, 1, 11, 'buyeo', { sk: ['bear'], bye: '하하, 졌소!' }), F('jeoga', 3, 2, 11, 'buyeo', { sk: ['guard'], bye: '대단하오!' }), F('guga', 4, 1, 11, 'buyeo', { bye: '멋져요!' })], jade: 42, after: [['guga', '동명님이 일등! 첫 떡 드세요!', 'happy'], ['dongmyeong', '떡은 다 같이 나눠 먹어요!', 'happy']], fact: ['buyeo-twelvefold', 'dongye-mucheon'] }] },
  { n: '세 나라의 시작', s: '주몽의 고구려, 온조의 백제, 박혁거세의 신라', im: 'three', sc: [
    { page: 'buyeo', t: ['부여에 활을 백 번 쏘면 백 번 다 맞히는 아이가 있었어요.', '사람들은 그 아이를 주몽이라고 불렀지요.', '그런데 대소 왕자가 주몽을 미워했어요.'], fact: ['jumong-name'] },
    { fight: '강을 건너라', goal: '주몽이 강가에 닿아요', reachGoal: 1, goalCells: [[3, 2], [4, 2]], map: { k: M.river, th: 'dawn', seed: 101, flow: [1, .05] }, before: [['oi', '대소 왕자가 쫓아와요!', 'try'], ['jumong', '강까지만 가면 돼. 모두 나를 따라와!', 'try']], party: [['jumong', 3, 7, { lead: 1, min: 13 }], ['oi', 4, 7, { min: 13 }], ['mari', 2, 8, { min: 13 }], ['hyeopbo', 5, 8, { min: 13 }]], foes: [F('bu_s', 3, 4, 11, 'buyeo'), F('bu_p', 6, 5, 11, 'buyeo'), F('bu_b', 1, 4, 11, 'buyeo', H_), F('bu_a', 4, 3, 11, 'buyeo', H_)], come: { 3: { say: [['daeso', '거기 서라, 주몽!', 'try']], foes: [F('daeso', 3, 9, 13, 'buyeo', { sk: ['slash'] }), F('bu_p', 5, 9, 11, 'buyeo')] } }, tips: { 1: '초록 칸이 강가예요. 주몽이 닿으면 이겨요' }, jade: 44, after: [['jumong', '나는 하늘의 자손이다. 강아, 길을 열어 다오!', 'try']] },
    { page: 'jumong', t: ['그러자 물고기와 자라가 떠올라 다리를 놓아 주었어요!', '주몽이 건너자 다리는 스르르 사라졌지요.'], fact: ['jumong-river'] },
    { fight: '송양왕과 활 겨루기', goal: '송양왕을 이겨요', boss: 1, map: { k: M.jolbon, th: 'day', seed: 111, flow: [1, .1] }, before: [['songyang', '이 땅엔 내가 먼저 왔다. 왕은 하나면 돼!'], ['jumong', '그럼 활로 겨루어 봅시다!', 'happy']], party: [['jumong', 3, 7, { lead: 1, min: 14 }], ['oi', 4, 7, { min: 14 }], ['mari', 2, 8, { min: 14 }], ['hyeopbo', 5, 8, { min: 14 }]], foes: [F('jo_s', 2, 4, 12, 'yemaek', { n: '비류국 칼잡이' }), F('jo_a', 6, 4, 12, 'yemaek', { n: '비류국 도끼꾼' }), F('jo_p', 4, 3, 12, 'yemaek', { n: '비류국 창잡이' }), F('jo_b', 5, 2, 12, 'yemaek', { n: '비류국 활잡이', ai: 'hold' }), F('songyang', 3, 1, 14, 'yemaek', { boss: 1, ai: 'hold', sk: ['pierce'], up: { hp: 1.5 }, bye: '정말 명궁이오!' })], jade: 46, after: [['songyang', '졌소. 내 땅을 맡기겠소.', 'happy'], ['jumong', '여기 졸본에 고구려를 세우자!', 'happy']], fact: ['goguryeo-37bc'] },
    { page: 'onjo', t: ['주몽의 아들 비류와 온조는 남쪽으로 내려왔어요.', '비류는 바닷가 미추홀로, 온조는 한강 가 위례성으로 갔지요.'], fact: ['baekje-biryu'] },
    { fight: '위례성을 지켜라', goal: '말갈을 모두 물리쳐요', map: { k: M.wirye, th: 'day', seed: 121, flow: [1, .1], props: [['flag', 2, 9, { c: '#e0a52e' }]] }, before: [['mal_s', '새 마을이 생겼네? 곡식 좀 가져가자!', 'happy'], ['biryu', '온조야, 형이 왔다! 같이 막자!', 'happy'], ['onjo', '고마워요, 형! 문을 지켜요!', 'happy']], party: [['onjo', 3, 6, { lead: 1, min: 14 }], ['biryu', 5, 6, { min: 14 }], ['ogan', 4, 8, { min: 14 }], ['maryeo', 2, 6, { min: 14 }]], foes: [F('mal_s', 1, 2, 12, 'bandit'), F('mal_a', 6, 2, 12, 'bandit'), F('mal_p', 4, 2, 12, 'bandit'), F('mal_b', 3, 1, 12, 'bandit'), F('mal_a', 5, 1, 13, 'bandit', { n: '말갈 두목', up: { hp: 1.35 }, sk: ['bear'], ai: 'hold' })], come: { 3: { foes: [F('mal_s', 2, 0, 12, 'bandit'), F('mal_b', 4, 0, 12, 'bandit')] } }, tips: { 1: '문이 두 곳이에요. 둘로 나누어 막아요' }, jade: 48, after: [['biryu', '네 땅이 살기 좋구나. 우리 하나로 합치자.', 'happy'], ['onjo', '좋아요! 나라 이름은 백제!', 'happy']], fact: ['baekje-onjo', 'samhan-78'] },
    { page: 'egg', t: ['남동쪽 여섯 마을의 촌장들이 숲에서 하얀 말을 보았어요.', '말이 있던 우물가에는 커다란 알이 놓여 있었지요.', '알에서 나온 아이가 바로 박혁거세예요!'], fact: ['silla-hyeokgeose'] },
    { fight: '사로의 바닷가', goal: '바다에서 온 군사를 돌려보내요', map: { k: M.saro, th: 'day', seed: 131, flow: [.1, 1], props: [['ship', 3.5, .2, { y: 0, ry: 1.57, s: .9, c: '#d8d2c0' }], ['ship', 6.8, -.7, { y: 0, ry: 1.3, s: .7, c: '#d8d2c0' }]] }, before: [['sobeol', '바다에서 배가 몰려와요!', 'try'], ['hyeok', '여섯 마을이 힘을 모으면 두렵지 않아요.', 'happy'], ['alyeong', '다친 사람은 제가 돌볼게요!', 'happy']], party: [['hyeok', 3, 7, { lead: 1, min: 15 }], ['alyeong', 4, 8, { min: 15 }], ['sobeol', 4, 6, { min: 15 }], ['chon', 2, 7, { min: 15 }]], foes: [F('sea_s', 2, 2, 13, 'sea'), F('sea_p', 5, 2, 13, 'sea'), F('sea_a', 3, 3, 13, 'sea'), F('sea_b', 1, 1, 13, 'sea', H_), F('sea_b', 6, 1, 13, 'sea', H_), F('sea_s', 5, 1, 15, 'sea', { n: '배 우두머리', ai: 'hold', up: { hp: 1.35 }, sk: ['slash'], bye: '돌아가자!' })], tips: { 1: '언덕 위에서 치면 더 세요' }, jade: 50, after: [['sobeol', '모두 돌아갔어요! 임금님 만세!', 'happy'], ['hyeok', '여섯 마을이 한 나라가 됐어요. 이게 신라의 시작!', 'happy']], fact: ['samhan-sodo', 'byeonhan-iron'] },
    { page: 'three', t: ['북쪽에는 고구려, 한강에는 백제, 남동쪽에는 신라.', '단군의 이야기에서 세 나라까지, 긴 길을 함께 걸어왔어요.', '세 나라가 서로 겨루는 이야기는 이제부터 시작이랍니다.'] }] }];
