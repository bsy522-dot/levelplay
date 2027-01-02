// 과학 실험실 미션: 과목별(물리·전기·화학) — 회장님 "물리 전기 화학 이런식으로 나눠야좋지 않아?". 판정은 실험 안에서 실제로 해낸 순간(A.win). 메달 빛깔 = 어려움
import { Quest } from '../_common/quest.js?v=3';
/* 예전 장(첫걸음·솜씨·큰 도전)에서 받은 선물을 과목 차례(물리 프리즘·전기 번개 공·화학 트로피)로 한 번만 옮긴다 */
try { const K = 'msn_gwahak'; if (localStorage.getItem(K) && localStorage.getItem(K + '_r') != '2') { const j = JSON.parse(localStorage.getItem(K)); if (j && j.g && typeof j.g == 'object') { const g = {}; j.g[1] && (g[0] = 1); j.g[0] && (g[1] = 1); j.g[2] && (g[2] = 1); j.g = g; localStorage.setItem(K, JSON.stringify(j)); } } localStorage.setItem(K + '_r', '2'); } catch { }
const I = {
  juice: '<path d="M8 3h8M9 3v6l-4.5 9.5A2 2 0 0 0 6.300 21h11.400a2 2 0 0 0 1.800-2.500L15 9V3"/><path d="M6.500 15h11"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.600 10.800c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>',
  mag: '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z"/><path d="M6 8h4M14 8h4"/>',
  para: '<circle cx="7" cy="8" r="3.4"/><circle cx="17" cy="8" r="3.4"/><path d="M7 11.4V19h10v-7.6M12 19v2.500"/>',
  poles: '<rect x="2.500" y="9" width="7.500" height="6" rx="1.500"/><rect x="14" y="9" width="7.500" height="6" rx="1.500"/><path d="M12 5.500v13"/>',
  white: '<circle cx="9" cy="9.500" r="5"/><circle cx="15" cy="9.500" r="5"/><circle cx="12" cy="14.500" r="5"/>',
  egg: '<path d="M12 3c3.300 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.700-9 6-9z"/><path d="M3 15.500h4M17 15.500h4"/>',
  fire: '<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2.500 1.500-4 2.500-5 .3 2 1.200 3 2.500 3.500C12 9 11 6 12 3z"/>',
  vac: '<path d="M19 4C11 4 6 9 6 17"/><path d="M6 17c6 0 10-4 12-11"/><path d="M4 20l2.500-3"/><circle cx="18" cy="18.500" r="2.300"/>',
  guess: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.6.3-1 .9-1 1.600v.6"/><path d="M12 17h.01"/>',
  atom: '<circle cx="12" cy="12" r="1.800" fill="currentColor"/><ellipse cx="12" cy="12" rx="9" ry="3.600"/><ellipse cx="12" cy="12" rx="9" ry="3.600" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.600" transform="rotate(120 12 12)"/>',
  memo: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 9.500h16M9.500 9.500V20"/><path d="M12.500 15l1.800 1.800 3.200-3.600"/>',
  pend: '<path d="M4 3h16M12 3l-4 12"/><circle cx="7.300" cy="17.300" r="2.600"/><path d="M12 3l3 6"/>',
  chain: '<circle cx="7.500" cy="15.500" r="4"/><circle cx="7.500" cy="15.500" r="1.200"/><circle cx="16.500" cy="7.500" r="3.200"/><circle cx="16.500" cy="7.500" r="1"/><path d="M10.500 12.800l3.400-3"/>',
  ball: '<circle cx="12" cy="10" r="7"/><path d="M12 10l-3.500-4M12 10l4-3M12 10l1 5"/><path d="M8 21h8l-1.500-4h-5z"/>',
  prism: '<path d="M10 4l6.500 12H3.500z"/><path d="M1 11h5"/><path d="M14 10.500l8-2.500M14.500 12l7.500 1M14 13.500l8 4"/>',
  loop: '<path d="M2.500 5c3 0 4 4 5 8s2 6.500 5 6.500h9"/><circle cx="15" cy="14" r="5.400"/>',
  lift: '<path d="M3 15.500L21 9"/><path d="M9.500 13.500L6.500 19.500h6z"/><circle cx="4.800" cy="11.300" r="2.600"/><path d="M19.500 2.500v4M17.800 5l1.700 1.700L21.200 5"/>',
  crane: '<path d="M6 3h12M12 3v6"/><path d="M8.500 9h7v5h-7z"/><path d="M8.500 11.500h7"/><path d="M9 17.500v2.500M12 17.500V21M15 17.500v2.500"/>',
  gen: '<circle cx="9" cy="13" r="6"/><path d="M9 13l4-5M13 8h3"/><path d="M20 12.500l-2.500 3.500h3.500L18.500 20"/>',
  nuc: '<circle cx="9" cy="9" r="4.600"/><circle cx="15.500" cy="10" r="4.600"/><circle cx="12" cy="15.500" r="4.600"/><path d="M9 7.300v3.400M7.300 9h3.400"/>',
  flag: '<path d="M6 21V4l11 4-11 4"/><path d="M3 21h6"/><path d="M13 20l7-5M20 15l-3.200.3M20 15l-1.300 3"/>',
  rod: '<path d="M4 6h16M7 6v8M12 6v8M17 6v8"/><path d="M3 12v8h18v-8"/><circle cx="9.500" cy="17" r="1"/><circle cx="14.500" cy="17" r="1"/>',
  wheel: '<circle cx="14" cy="12" r="7"/><path d="M14 5v14M7 12h14M9 7l10 10M19 7L9 17"/><path d="M1.500 9.500h4M1.500 14.500h4"/>',
  diode: '<path d="M2 12h6M16 12h6"/><path d="M8 6.500v11l8-5.500z"/><path d="M16 6.500v11"/>',
  cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.500H5c0 2.500 1.200 4 3.200 4M16 5.500h3c0 2.500-1.200 4-3.200 4M12 13v4M8 21h8M9.500 17h5"/>'
};
const m = (id, tr, t, s, ic, n, u) => ({ id, tr, t, s, ic: I[ic], ...(n ? { n, u } : {}) });
const CH = [
  { k: 'phys', t: '물리', j: '를', done: '힘과 빛과 움직임을 내 손으로 알아냈어요.', gift: ['무지개 프리즘', '흰 빛이 일곱 빛깔로 갈라져요', 'prism'], L: [
    m('egg', 1, '가라앉은 달걀 띄우기', '소금을 녹여 달걀을 물 위로 올려요', 'egg'),
    m('vac', 1, '깃털과 동전 함께', '공기를 빼고 함께 떨어뜨려요', 'vac'),
    m('white', 1, '빛 셋으로 흰색', '빨강·초록·파랑 빛을 모두 겹쳐요', 'white'),
    m('lift', 1, '손가락 힘으로 돌 들기', '받침을 옮겨 2 kg 돌을 지레로 들어요', 'lift'),
    m('loop', 2, '고리 한 바퀴 돌기', '알맞은 높이에서 놓아 떨어지지 않게 돌아요', 'loop'),
    m('half', 2, '추 시간 절반으로', '실을 4분의 1로 줄여 왔다 갔다 시간을 재요', 'pend'),
    m('guess', 2, '예상 세 번 맞히기', '서로 다른 실험 셋에서 맞혀 보기를 한 번에', 'guess', 3, '번'),
    m('flags', 1, '화살표로 깃발 맞히기', '두 줄의 힘을 더해 상자를 깃발로 보내요', 'flag'),
    m('wheel', 1, '김으로 전구 켜기', '끓는 물의 김으로 날개 바퀴를 돌려요', 'wheel'),
    m('helium', 2, '헬륨 원자핵 만들기', '밀어내는 양성자를 끝까지 밀어 넣어요', 'nuc'),
    m('react', 2, '원자로 힘 맞추기', '제어봉을 움직여 초록 칸에 3초 머물러요', 'rod'),
    m('chain', 2, '큰 연쇄 장치 움직이기', '배운 원리를 이어 장치를 끝까지 움직여요', 'chain')] },
  { k: 'elec', t: '전기', j: '를', done: '보이지 않는 전기와 자석의 힘을 다룰 줄 알아요.', gift: ['번개 공', '실험대 위에서 번개가 춤춰요', 'ball'], L: [
    m('bulb', 0, '전구에 불 켜기', '전선을 이어 전기가 한 바퀴 돌게 해요', 'bulb'),
    m('iron', 0, '쇳가루 줄 세우기', '자석 위 종이를 톡톡 쳐 힘의 길을 봐요', 'mag'),
    m('para', 1, '전구 둘 나란히 켜기', '하나를 빼도 꺼지지 않게 이어요', 'para'),
    m('poles', 1, '밀고 당기는 자석', '같은 극과 다른 극을 마주 놓아 봐요', 'poles'),
    m('crane', 1, '전자석으로 클립 옮기기', '전기를 켜서 들고, 끄면 상자에 떨어져요', 'crane'),
    m('diode', 1, '한쪽 문으로 불 켜기', '다이오드를 끼워 전기를 한쪽으로 보내요', 'diode'),
    m('gen', 2, '발전기로 불 밝히기', '손잡이를 돌려 전구를 3초 동안 켜요', 'gen')] },
  { k: 'chem', t: '화학', done: '물질이 무엇으로 되어 있는지 알아요.', gift: ['금빛 원자 트로피', '실험대 위에 금빛 트로피가 서요', 'cup'], L: [
    m('juice', 0, '보라 물 만들기', '양배추 잎을 우려 색이 바뀌는 물을 만들어요', 'juice'),
    m('fire3', 1, '불꽃 색 세 가지', '서로 다른 가루로 불꽃 색을 바꿔요', 'fire', 3, '가지'),
    m('pickz', 2, '표에서 골라 원자 만들기', '주기율표에서 원소를 골라 직접 만들어요', 'atom'),
    m('memo', 2, '원소 기호 열 개 외우기', '네 개씩 보고 맞혀 표를 물들여요', 'memo', 10, '개')] }];
/* o: { test, mute, say, busy, onGift, run(id), see(i), cur() } */
export const mkQ = o => Quest({ game: 'gwahak', name: '과학 실험실', test: o.test, mute: o.mute, say: o.say, busy: o.busy, onGift: o.onGift, tabs: 1, cur: o.cur,
  css: { a: '#ffc21a', g: '#0e6b66', p: '#fdfdfb', i: '#1d2b2f', s: '#5b6b6e', b: 'BB' },
  ch: CH.map((c, i) => ({ ...c, gift: { t: c.gift[0], s: c.gift[1], ic: I[c.gift[2]], go: () => o.see(i), b: '보러 가기' }, L: c.L.map(q => ({ ...q, go: () => o.run(q.id) })) })) });
/* 미션 → 그 일을 바로 할 수 있는 실험(과 걸음 열쇠) */
export const WHERE = { juice: 'cab', bulb: 'elec', para: 'elec', iron: 'mag', poles: 'mag', white: 'light', egg: 'float', fire3: 'flame', vac: 'fall', pickz: 'atom', half: 'pend', chain: 'chain', lift: 'lever', loop: 'work', crane: 'emag', gen: 'induc', flags: 'vec', wheel: 'steam', helium: 'nuc', react: 'fiss', diode: 'semi' };
/* 맞혀 보기가 있는 실험(예상 맞히기 미션이 차례로 데려간다) */
export const GUESS = ['ice', 'pend', 'fall', 'light', 'mag', 'cab', 'elec', 'float', 'flame', 'gas', 'move', 'newton', 'work', 'crash', 'spin', 'lever', 'stat', 'emag', 'induc', 'wave', 'emw', 'pvt', 'kin', 'heat', 'steam', 'em', 'nuc', 'decay', 'photo', 'slit', 'fiss', 'semi', 'rela', 'vec', 'graph'];
