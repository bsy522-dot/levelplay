// 미션 열한 가지. 한 장을 깰 때마다 새것이 생긴다: 붉은 낙관 → 나무 활자 → 금박 표지
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, isOpen, say, save } from './ui.js';
export const missions = g => {
  const go = a => () => g.open(a), set = (k, v) => { SV[k] = v; save(); g.look(); };
  const Q = Quest({ game: 'malgeul', name: '말 짓는 인쇄소', test: TEST, mute: () => SV.mute, say, busy: g.busy, onGift: i => [() => set('seal', 1), () => { SV.wd = 1; set('set', 1); }, () => set('gold', 1)][i](), css: { a: '#b8371f', g: '#5b6b3a', p: '#f8f3e8', i: '#1d1814', s: '#6e6256' }, ch: [
    { t: '첫걸음', done: '활자로 말을 짓는 손이 생겼어요.', gift: { t: '붉은 낙관', b: '찍어 보기', s: '이제 찍는 종이마다 내 도장이 남아요', ic: I('seal'), go: () => g.book(1) }, L: [
      { id: 'word', t: '첫 낱말 찍기', s: '활자를 이어 틀 하나 채우기', ic: I('type'), go: go('p1') }, { id: 'josa', t: '조사 붙이기', s: '낱말 뒤에 조사 하나를 딸깍', ic: I('join'), go: go('p3') }, { id: 'page', t: '첫 쪽 찍기', s: '손잡이를 당겨 한 판 찍기', ic: I('press'), go: go('p1') }] },
    { t: '솜씨', done: '조사 하나로 뜻을 바꿀 줄 알아요.', gift: { t: '나무 활자 한 벌', b: '써 보기', s: '쇠 활자를 나무 활자로 바꿀 수 있어요', ic: I('type'), go: () => { SV.set = 1; g.look(); g.next(); } }, L: [
      { id: 'extra', t: '덤 낱말 찾기', s: '틀에 없는 진짜 낱말 하나', ic: I('extra'), go: go('p9') }, { id: 'swap', t: '자리 바꿔 같은 뜻', s: '같은 말을 다른 차례로 찍기', ic: I('swap'), go: go('p18') }, { id: 'flip', t: '거꾸로 장면', s: '조사만 바꿔 누가 무엇을을 뒤집기', ic: I('flip'), go: go('p6') }, { id: 'clean', t: '한 번에 묶기', s: '말 묶기 한 판을 틀리지 않고', ic: I('tie'), go: go('p10') }] },
    { t: '큰 도전', done: '낱말의 뿌리까지 들여다봤어요.', gift: { t: '금박 표지', b: '내 책 보기', s: '내 책 표지에 금빛 글자가 박혀요', ic: I('book'), go: () => g.book() }, L: [
      { id: 'root', t: '뿌리 두 얼굴', s: '소리는 같고 뿌리가 다른 교와 교', ic: I('root'), go: go('p17') }, { id: 'honor', t: '끝까지 높임', s: '께서와 진지까지 모두 높여 별 셋', ic: I('bow'), go: go('p15') }, { id: 'days', t: '날 말 한 번에', s: '사흘, 금일, 글피를 틀리지 않고', ic: I('day'), go: go('p33') }, { id: 'book', t: '내 책 한 권', s: '마흔 쪽을 모두 찍어 묶기', ic: I('book'), go: () => g.next() }] },
  ] });
  autosave(save); return Q;
};
