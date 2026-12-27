// 미션 열한 가지. 한 장을 깰 때마다 로봇과 섬에 새것이 생긴다: 새 옷 → 꽃 발자국 → 금빛 로봇
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, isOpen, say, save, toast } from './ui.js';
export const missions = g => {
  const go = i => () => g.open(i), skin = async n => { SV.skin = n; save(); await g.rob(n ? 'robot' + (n + 1) : ''); };
  const Q = Quest({ game: 'koding', name: '코딩 섬', test: TEST, mute: () => SV.mute, say, busy: () => isOpen() || g.G.st === 'run', onGift: i => { if (i === 0) skin(1); if (i === 1) { SV.foot = 1; save(); g.V.flowers = true; } if (i === 2) skin(2); }, css: { a: '#e0a02c', g: '#2f7a58', p: '#fbf6ea', i: '#26302b', s: '#6c7168' }, ch: [
    { t: '첫걸음', done: '차례대로 시키고, 틀린 데를 찾아 고쳤어요.', gift: { t: '로봇 새 옷', b: '입혀 보기', s: '빨간 옷을 입은 로봇이에요', ic: I('star'), go: () => { skin(1); g.open(SV.lv); } }, L: [
      { id: 'go', t: '깃발까지 첫걸음', s: '조각 하나로 로봇을 움직여요', ic: I('mv1'), go: go('1-1') }, { id: 'pick', t: '조개 줍기', s: '가는 길에 조개를 주워요', ic: I('pick'), go: go('1-5') }, { id: 'fix', t: '고장 난 명령 고치기', s: '틀린 조각 하나를 찾아요', ic: I('undo'), go: go('1-7') }] },
    { t: '짧게 시키는 솜씨', done: '긴 명령을 끈으로 묶어 짧게 만들었어요.', gift: { t: '꽃 발자국', b: '걸어 보기', s: '로봇이 지나간 자리가 꽃빛이 돼요', ic: I('plant'), go: () => { SV.foot = 1; save(); g.V.flowers = true; g.open(SV.lv); } }, L: [
      { id: 'loop', t: '계단을 세 조각으로', s: '끈 하나로 꼭대기까지', ic: I('rep'), go: go('2-4') }, { id: 'rew', t: '되감아서 틀린 곳 찾기', s: '틀린 뒤 줄을 쓸어 보고 깨요', ic: I('again'), go: go('2-5') }, { id: 'py', t: '파이썬으로 보며 깨기', s: '위쪽 < > 단추로 뒤집어요', ic: I('code'), go: go('2-7') }, { id: 'inner', t: '끈 속의 끈', s: '넓은 계단을 네 조각으로', ic: I('rep'), go: go('2-8') }] },
    { t: '스스로 생각하는 로봇', done: '로봇이 스스로 보고 정하고, 새 재주까지 배웠어요.', gift: { t: '금빛 로봇', b: '만나 보기', s: '설정이 바뀌어도 늘 금빛이에요', ic: I('star'), go: () => { skin(2); g.open(SV.lv); } }, L: [
      { id: 'if', t: '매번 바뀌는 꽃밭', s: '명령 하나로 꽃밭 셋을', ic: I('if'), go: go('3-2') }, { id: 'solo', t: '숲에서 한 번에 맞히기', s: '도움도 실수도 없이 한 판', ic: I('ok'), go: go('3-6') }, { id: 'fn', t: '재주 하나로 세 번', s: '재주를 만들어 화분 셋에', ic: I('call'), go: go('4-4') }, { id: 'last', t: '어떤 길이든 끝까지', s: '길이가 달라도 같은 명령으로', ic: I('wh'), go: go('4-7') }] },
  ] });
  let rew = 0; Q.rew = () => { rew = 1; }; Q.won = (L, r) => { Q.hit('go'); const h = { '1-5': 'pick', '1-7': 'fix', '2-8': 'inner', '3-2': 'if', '4-4': 'fn', '4-7': 'last' }[L.id]; h && r.help < 3 && Q.hit(h); if (L.id === '2-4' && r.short) Q.hit('loop'); if (rew && r.fails) Q.hit('rew'); rew = 0; if (SV.code && L.ch > 0) Q.hit('py'); if (L.ch === 2 && !r.help && !r.fails) Q.hit('solo'); }; Q.tried = () => { };
  Q.grant(['1-1', '1-5', '1-7'].every(i => SV.d[i]) ? ['go', 'pick', 'fix'] : SV.d['1-1'] ? ['go'] : []); autosave(save); void toast; return Q;
};
