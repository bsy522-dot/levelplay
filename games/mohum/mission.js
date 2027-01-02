// 미션 열여섯 가지. 한 장을 깰 때마다 새것이 생긴다: 이름 새긴 작업대 → 놋쇠 등불 → 산꼭대기 천문대
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, say, save } from './ui.js';
export const missions = g => {
  const go = a => () => g.open(a), set = k => { SV[k] = 1; save(); g.look(); };
  const Q = Quest({ game: 'mohum', name: '수학 모험', test: TEST, mute: () => SV.mute, say, busy: g.busy, onGift: i => set(['bench', 'lamp', 'dome', 'gold'][i]), css: { a: '#c98a2b', g: '#5f6b3a', p: '#fbf7ee', i: '#1d1a16', s: '#6b6154' }, ch: [
    { t: '첫걸음', done: '모으고 가르는 손이 생겼어요.', gift: { t: '이름 새긴 작업대', b: '이름 새기기', s: '작업대 모서리에 놋쇠와 내 이름이 박혀요', ic: I('bench'), go: g.naming }, L: [
      { id: 'first', t: '첫 다리 돌', s: '두 무더기를 모아 5 만들기', ic: I('m'), go: go('1-1') }, { id: 'give', t: '둘에게 나눠 주기', s: '7을 3과 4로 가르기', ic: I('s'), go: go('1-4') }, { id: 'order', t: '다른 순서로도', s: '열 만들기를 다른 순서로 한 번 더', ic: I('way'), go: go('1-2') }] },
    { t: '솜씨', done: '왜 되는지 손으로 보여 줄 수 있어요.', gift: { t: '놋쇠 등불', b: '켜 보기', s: '작업대에 따뜻한 불빛이 들어와요', ic: I('lamp'), go: () => { SV.lampOff = false; g.look(); g.next(); } }, L: [
      { id: 'three', t: '10 넘기 세 길', s: '8과 5를 세 가지 길로', ic: I('way'), go: go('1-6') }, { id: 'prime', t: '가를 수 없는 문', s: '7이 왜 똑같이 안 갈리는지', ic: I('n'), go: go('3-5') }, { id: 'any', t: '어디를 잘라도', s: '서로 다른 두 자리에서 잘라 직사각형', ic: I('cut'), go: go('4-4') }, { id: 'two', t: '두 식 모으기', s: 'x와 y를 3수에 찾기', ic: I('plus'), go: go('6-5') }] },
    { t: '큰 도전', done: '공식을 외우지 않고 만들 수 있어요.', gift: { t: '산꼭대기 천문대', b: '보러 가기', s: '첫 화면 산꼭대기에 불이 켜져요', ic: I('dome'), go: () => g.look() }, L: [
      { id: 'pyth', t: '두 수로 피타고라스', s: '삼각형 둘만 옮겨 증명하기', ic: I('v'), go: go('7-5') }, { id: 'square', t: '정사각형 채우기', s: '도움 없이 가장 짧게 x 찾기', ic: I('half'), go: go('7-6') }, { id: 'stair', t: '계단 두 길', s: '1부터 10까지를 두 가지 길로', ic: I('map'), go: go('8-1') }, { id: 'root', t: '근의 공식 내 손으로', s: '도움 없이 근의 공식 만들기', ic: I('x2'), go: go('7-7') }] },
    { t: '도형과 그래프', done: '모양도 그래프도 손으로 읽어요.', gift: { t: '금빛 나무 인형', b: '보러 가기', s: '길을 걷는 인형이 금빛으로 바뀌어요', ic: I('star'), go: () => g.topic('pz') }, L: [
      { id: 'pic', t: '그림 맞추기 셋', s: '선을 따라 그림 세 개 만들기', n: 3, ic: I('pz'), go: go('9-7') }, { id: 'hex3', t: '한 모양 세 길', s: '육각형을 세 가지 조각으로', ic: I('way'), go: go('9-26') }, { id: 'tang', t: '칠교 네모', s: '일곱 조각으로 네모 만들기', ic: I('half'), go: go('9-32') }, { id: 'slope', t: '기울기 모으기', s: 'x²에서 2x를 손으로 찾기', ic: I('x2'), go: go('10-4') }, { id: 'big', t: '가장 큰 상자', s: '꼭대기에서 기울기가 0인 까닭', ic: I('bench'), go: go('10-5') }] },
  ] });
  autosave(save); return Q;
};
