// 과학 실험실 미션 열두 가지와 선물 셋(번개 공 · 무지개 프리즘 · 금빛 원자 트로피). 판정은 실험 안에서 실제로 해낸 순간(A.win)
import { Quest } from '../_common/quest.js?v=2';
const I = {
  juice: '<path d="M8 3h8M9 3v6l-4.5 9.5A2 2 0 0 0 6.300 21h11.400a2 2 0 0 0 1.800-2.500L15 9V3"/><path d="M6.500 15h11"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.600 10.800c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>',
  mag: '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z"/><path d="M6 8h4M14 8h4"/>',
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
  cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.500H5c0 2.500 1.200 4 3.200 4M16 5.500h3c0 2.500-1.200 4-3.200 4M12 13v4M8 21h8M9.500 17h5"/>'
};
/* o: { test, mute, say, busy, onGift, run(id), see(i) } */
export const mkQ = o => Quest({ game: 'gwahak', name: '과학 실험실', test: o.test, mute: o.mute, say: o.say, busy: o.busy, onGift: o.onGift,
  css: { a: '#ffc21a', g: '#0e6b66', p: '#fdfdfb', i: '#1d2b2f', s: '#5b6b6e', b: 'BB' },
  ch: [
    { t: '첫걸음', done: '이제 실험 도구를 다룰 줄 알아요.', gift: { t: '번개 공', s: '실험대 위에서 번개가 춤춰요', ic: I.ball, go: () => o.see(0), b: '보러 가기' }, L: [
      { id: 'juice', t: '보라 물 만들기', s: '양배추 잎을 우려 색이 바뀌는 물을 만들어요', ic: I.juice, go: () => o.run('juice') },
      { id: 'bulb', t: '전구에 불 켜기', s: '전선을 이어 전기가 한 바퀴 돌게 해요', ic: I.bulb, go: () => o.run('bulb') },
      { id: 'iron', t: '쇳가루 줄 세우기', s: '자석 위 종이를 톡톡 쳐 힘의 길을 봐요', ic: I.mag, go: () => o.run('iron') }] },
    { t: '솜씨', done: '여러 가지 실험을 척척 해냈어요.', gift: { t: '무지개 프리즘', s: '흰 빛이 일곱 빛깔로 갈라져요', ic: I.prism, go: () => o.see(1), b: '보러 가기' }, L: [
      { id: 'white', t: '빛 셋으로 흰색', s: '빨강·초록·파랑 빛을 모두 겹쳐요', ic: I.white, go: () => o.run('white') },
      { id: 'egg', t: '가라앉은 달걀 띄우기', s: '소금을 녹여 달걀을 물 위로 올려요', ic: I.egg, go: () => o.run('egg') },
      { id: 'fire3', t: '불꽃 색 세 가지', s: '서로 다른 가루로 불꽃 색을 바꿔요', n: 3, u: '가지', ic: I.fire, go: () => o.run('fire3') },
      { id: 'vac', t: '깃털과 동전 함께', s: '공기를 빼고 함께 떨어뜨려요', ic: I.vac, go: () => o.run('vac') }] },
    { t: '큰 도전', done: '진짜 과학자처럼 생각하고 만들었어요.', gift: { t: '금빛 원자 트로피', s: '실험대 위에 금빛 트로피가 서요', ic: I.cup, go: () => o.see(2), b: '보러 가기' }, L: [
      { id: 'guess', t: '예상 세 번 맞히기', s: '서로 다른 실험 셋에서 맞혀 보기를 한 번에', n: 3, u: '번', ic: I.guess, go: () => o.run('guess') },
      { id: 'pickz', t: '표에서 골라 원자 만들기', s: '주기율표에서 원소를 골라 직접 만들어요', ic: I.atom, go: () => o.run('pickz') },
      { id: 'memo', t: '원소 기호 열 개 외우기', s: '네 개씩 보고 맞혀 표를 물들여요', n: 10, u: '개', ic: I.memo, go: () => o.run('memo') },
      { id: 'half', t: '추 시간 절반으로', s: '실을 4분의 1로 줄여 왔다 갔다 시간을 재요', ic: I.pend, go: () => o.run('half') },
      { id: 'chain', t: '큰 연쇄 장치 움직이기', s: '배운 원리를 이어 장치를 끝까지 움직여요', ic: I.chain, go: () => o.run('chain') }] }] });
/* 미션 → 그 일을 바로 할 수 있는 실험(과 걸음 열쇠) */
export const WHERE = { juice: 'cab', bulb: 'elec', iron: 'mag', white: 'light', egg: 'float', fire3: 'flame', vac: 'fall', pickz: 'atom', half: 'pend', chain: 'chain' };
/* 맞혀 보기가 있는 실험(예상 맞히기 미션이 차례로 데려간다) */
export const GUESS = ['ice', 'pend', 'fall', 'light', 'mag', 'cab', 'elec', 'float', 'flame', 'gas'];
