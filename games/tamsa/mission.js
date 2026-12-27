// 미션 열한 가지. 한 장을 깰 때마다 새것이 생긴다: 쌍안경 → 가죽 도감 → 나무 액자
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, isOpen, say, save } from './ui.js'; import { D } from './data.js'; import { F } from './facts.js';
export const missions = g => {
  const go = a => () => g.open(a), set = (k, v) => { SV[k] = v; save(); g.look(); }, C = o => Object.keys(o).length;
  const Q = Quest({ game: 'tamsa', name: '우리 땅 사진 탐사', test: TEST, mute: () => SV.mute, say, busy: () => isOpen() || g.busy(), onGift: i => [() => set('bino', 1), () => set('skin', 1), () => set('wall', 1)][i](), css: { a: '#e39a16', g: '#2d7a52', p: '#f8f5ed', i: '#1c231e', s: '#666b60' }, ch: [
    { t: '첫걸음', done: '이제 어엿한 탐사대원이에요.', gift: { t: '나무 쌍안경', b: '써 보기', s: '장면을 꾹 누르면 그 자리가 크게 보여요', ic: I('bino'), go: () => g.next() }, L: [
      { id: 'first', t: '첫 사진 찍기', s: '물가 바위의 수달부터', ic: I('cam'), go: go('1-1') }, { id: 'ear', t: '소리 그림으로 개구리 찾기', s: '낮은 소리는 느린 물결', ic: I('ear'), go: go('2-3') }, { id: 'same', t: '닮은 이웃 다섯 만나기', s: '왜가리, 청둥오리, 고양이…', ic: I('eye'), n: 5, now: () => ({ k: C(SV.nb) / 5, t: `지금 ${Math.min(5, C(SV.nb))} / 5` }), go: () => g.next() }] },
    { t: '솜씨', done: '기다릴 줄 아는 사진가가 됐어요.', gift: { t: '가죽 도감', b: '펼쳐 보기', s: '도감이 두꺼운 가죽 공책으로 바뀌어요', ic: I('book'), go: () => g.book() }, L: [
      { id: 'act', t: '특별한 순간 세 번 찍기', s: '조용히 기다리면 와요', ic: I('star'), n: 3, go: () => g.next() }, { id: 'night', t: '밤 숲에서 하늘다람쥐 찍기', s: '달빛으로 나무 구멍을 비춰요', ic: I('moon'), go: go('5-4') }, { id: 'chap', t: '한 장을 모두 마치기', s: '되살리기까지', ic: I('leaf'), go: () => g.next() }, { id: 'obs', t: '관찰 물음 다섯 맞히기', s: '찍은 사진을 잘 보면 답이 있어요', ic: I('find') || I('eye'), n: 5, go: () => g.next() }] },
    { t: '큰 도전', done: '우리 땅의 보호 동물 서른 종을 모두 만났어요.', gift: { t: '나무 액자', b: '걸어 보기', s: '첫 화면 사진이 나무 액자에 걸려요', ic: I('wall'), go: () => g.home() }, L: [
      { id: 'spoon', t: '넓적부리도요 찾아내기', s: '참새만 한 새, 숟가락 부리', ic: I('bird'), go: go('4-4') }, { id: 'heal', t: '되살리기 여섯 가지 모두', s: '쓰레기 줍기부터 올무 걷기까지', ic: I('leaf'), n: 6, go: () => g.next(1) }, { id: 'all', t: '도감 서른 종 채우기', s: '한 종도 빠짐없이', ic: I('book'), n: 30, now: () => ({ k: C(SV.st) / 30, t: `지금 ${C(SV.st)} / 30종` }), go: () => g.next() }, { id: 'plan', t: '진짜 나들이 정하기', s: '볼 수 있는 곳 하나를 골라요', ic: I('pin'), go: () => g.places() }] },
  ] });
  Q.shot = (k, r) => { Q.hit('first'); if (k === 'suwon' || k === 'maeng') Q.hit('ear'); if (r.act) Q.hit('act'); if (k === 'haneul') Q.hit('night'); if (k === 'neolb') Q.hit('spoon'); Q.best('all', C(SV.st)); };
  Q.near = () => Q.best('same', C(SV.nb)); Q.over = (L, chap) => { if (L.r) Q.best('heal', ['1-6', '2-6', '3-6', '4-8', '5-5', '6-5'].filter(i => SV.dn[i]).length); if (chap) Q.hit('chap'); };
  autosave(() => { g.keep(); save(); }); return Q;
};
