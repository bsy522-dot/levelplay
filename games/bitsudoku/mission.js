// 미션 열한 가지. 한 장을 깰 때마다 새것이 생긴다: 벚나무 숫자패 → 등불 → 자개 숫자패
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, isOpen, say, save } from './ui.js';
export const missions = g => {
  const go = a => () => g.open(a), set = (k, v) => { SV[k] = v; save(); g.look(); };
  const Q = Quest({ game: 'bitsudoku', name: '빛줄기 스도쿠', test: TEST, mute: () => SV.mute, say, busy: () => isOpen() || g.playing(), onGift: i => [() => set('set', 1), () => set('lamp', 1), () => set('set', 2)][i](), css: { a: '#e0a02c', g: '#2f7a58', p: '#fbf5ea', i: '#2b211a', s: '#75675a' }, ch: [
    { t: '첫걸음', done: '줄과 상자를 보는 눈이 생겼어요.', gift: { t: '벚나무 숫자패', b: '놓아 보기', s: '붉은 벚나무로 깎은 숫자패예요', ic: I('four'), go: () => { set('set', 1); g.next(); } }, L: [
      { id: 'solo', t: '4×4를 혼자 힘으로', s: '도움도 손 그림도 없이 한 판', ic: I('four'), go: go('1-4') }, { id: 'line', t: '줄에서 숨은 하나 찾기', s: '3장 첫 판에서 만나요', ic: I('beam'), go: go('3-1') }, { id: 'nine', t: '첫 9×9 끝내기', s: '4장 첫 판', ic: I('nine'), go: go('4-1') }] },
    { t: '솜씨', done: '이제 찍지 않고 까닭으로 풀어요.', gift: { t: '등불', b: '켜 보기', s: '어두운 마루에 등불을 켜고 풀어요', ic: I('lamp'), go: () => { set('lamp', 1); g.next(); } }, L: [
      { id: 'ten', t: '숨은 하나 열 번', s: '도움 없이 스스로', ic: I('find'), n: 10, go: () => g.next() }, { id: 'pen', t: '연필로 하나만 남기기', s: '연필로 적어 둔 칸에 답 놓기', ic: I('pen'), go: go('5-1') }, { id: 'one', t: '도움은 한 단계만', s: '6장에서 첫 단계만 보고 한 판', ic: I('bulb'), go: go('6-1') }, { id: 'pair', t: '드러난 짝 세 번', s: '두 칸이 두 숫자를 가질 때', ic: I('pair'), n: 3, go: go('7-1') }] },
    { t: '큰 도전', done: '어려운 판도 기술로 끝까지 풀어요.', gift: { t: '자개 숫자패', b: '놓아 보기', s: '검은 옻칠과 무지갯빛 자개예요', ic: I('star'), go: () => { set('set', 2); g.next(); } }, L: [
      { id: 'xw', t: 'X 날개 찾기', s: '네 칸이 네모를 이룰 때', ic: I('wing'), go: go('8-1') }, { id: 'xy', t: 'XY 날개 찾기', s: '가운데와 두 날개', ic: I('wing'), go: go('8-3') }, { id: 'last', t: '8장 마지막 판을 스스로', s: '도움 없이 끝까지', ic: I('ok'), go: go('8-6') }, { id: 'fair', t: '운동회 시간표 짜기', s: '스도쿠로 진짜 시간표를', ic: I('list'), go: go('9-1') }] },
  ] });
  Q.tech = (k, L, pm) => { if (k === 'hline' && L.n === 6) Q.hit('line'); if (k === 'hbox' || k === 'hline') Q.hit('ten'); if (pm) Q.hit('pen'); if (k === 'pair') Q.hit('pair'); if (k === 'xwing') Q.hit('xw'); if (k === 'xywing') Q.hit('xy'); };
  Q.won = (L, r) => { if (L.n === 4 && L.box !== false && !r.h && !r.hd) Q.hit('solo'); if (L.n === 9) Q.hit('nine'); if (L.c === 6 && r.hm <= 1) Q.hit('one'); if (L.id === '8-6' && !r.h) Q.hit('last'); if (L.id === '9-1') Q.hit('fair'); };
  autosave(save); return Q;
};
