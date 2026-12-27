// 색깔 공방 미션 열한 가지. 한 장을 깰 때마다 마당이 달라진다: 색동 깃발 → 창가 무지개 → 한복 입은 손님
import { Quest } from '../_common/quest.js?v=3'; import { SV, NOSAVE } from './base.js'; import { ic, say } from './ui.js';
const I = n => ic(n).replace(/^<svg[^>]*>|<\/svg>$/g, '');
export const missions = A => Quest({ game: 'saekkal', name: '색깔 공방', test: NOSAVE, mute: () => SV.mute, say, busy: () => A.busy(), onGift: () => A.gifts(), css: { a: '#e9b52c', g: '#2c5d86', p: '#fbf7ee', i: '#2a2622', s: '#776b5d' }, ch: [
  { t: '첫걸음', done: '물감을 섞고, 쪽물을 들이고, 빛을 섞어 봤어요.', gift: { t: '색동 깃발', b: '보러 가기', s: '마당 위에 색동 깃발 줄이 걸려요', ic: I('flag'), go: () => A.see('flag') }, L: [
    { id: 'mix1', t: '노랑과 파랑으로 초록 만들기', s: '물감 두 방울을 섞어요', ic: I('mix'), go: () => A.ready('mix', 1, { first: 1 }) },
    { id: 'dye1', t: '쪽물이 파래지는 것 보기', s: '건지면 공기를 만나 파래져요', ic: I('dye'), go: () => A.ready('dye', 1, { k: 'sky' }) },
    { id: 'light1', t: '손전등 셋으로 흰빛 만들기', s: '빨강·초록·파랑 빛을 다 겹쳐요', ic: I('light'), go: () => A.ready('light', 1) }] },
  { t: '솜씨', done: '거의 똑같이 섞고, 이름을 알고, 아주 작은 차이도 찾았어요.', gift: { t: '창가 무지개', b: '보러 가기', s: '창가 프리즘이 벽에 무지개를 비춰요', ic: I('prism'), go: () => A.see('prism') }, L: [
    { id: 'mix2', t: '색 차이 2.5 안쪽으로 섞기', s: '처음이나 어른 수준에서 거의 똑같이', ic: I('drop'), go: () => A.ready('mix', 2) },
    { id: 'name', t: '색 이름 다섯 개 다 맞히기', s: '한 번도 틀리지 않고', ic: I('name'), go: () => A.ready('name', 1) },
    { id: 'odd', t: '색 차이 4 안쪽의 숨은 천 찾기', s: '처음 수준에서 끝까지 가 봐요', ic: I('odd'), go: () => A.ready('odd', 2) },
    { id: 'light2', t: '빨간 사과를 까맣게 보이게', s: '빨간빛을 꺼 봐요', ic: I('light'), go: () => A.ready('light', 1) }] },
  { t: '큰 도전', done: '글자에 속지 않고, 눈속임을 가려 보고, 한복 한 벌을 물들였어요.', gift: { t: '한복 입은 손님', b: '보러 가기', s: '내가 물들인 한복을 입고 마당에 와요', ic: I('coat'), go: () => A.see('guest') }, L: [
    { id: 'stroop', t: '글자에 속지 않고 다 맞히기', s: '글자 말고 글자의 색을 골라요', ic: I('stroop'), go: () => A.ready('stroop', 1) },
    { id: 'illu', t: '눈속임 색 세 가지 가려 보기', s: '가리개로 둘레를 덮어요', n: 3, u: '가지', ic: I('eye'), go: () => A.ready('illu', 1) },
    { id: 'hong', t: '홍화로 다홍 천 물들이기', s: '노란 물을 빼고 잿물과 오미자로', ic: I('dye'), go: () => A.ready('dye', 2, { k: 'dahong' }) },
    { id: 'order', t: '주문 한복 한 벌 물들이기', s: '저고리·치마·고름까지', ic: I('coat'), go: () => A.ready('order', 1) }] }] });
