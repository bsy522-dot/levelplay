// 미션 열한 가지. 한 장을 깰 때마다 공방에 새것이 생긴다: 호두나무 글쇠 → 놋쇠 글자 → 만년필과 내 도장
import { Quest, autosave } from '../_common/quest.js?v=3'; import { SV, TEST, inner as I, isOpen, say, save } from './ui.js'; import { split, keysOf } from './hangul.js'; import { LV } from './data.js';
export const missions = g => {
  const go = (a, b) => () => g.open(SV.path === 'ten' && b ? b : a), made = () => Object.keys(SV.made).length, look = k => { SV[k] = 1; save(); g.look(); };
  const Q = Quest({ game: 'taja', name: '타자 공방', test: TEST, mute: () => SV.mute, say, busy: () => isOpen() || g.playing(), onGift: i => look(['skin', 'brass', 'sign'][i]), css: { a: '#e0a02c', g: '#2f7a58', p: '#fbf5ea', i: '#2b211a', s: '#75675a' }, ch: [
    { t: '첫걸음', done: '글쇠를 찾아 장난감을 칠했어요.', gift: { t: '호두나무 글쇠', b: '쳐 보기', s: '짙은 나무로 깎은 글쇠예요', ic: I('hands'), go: () => { look('skin'); g.next(); } }, L: [
      { id: 'five', t: '장난감 다섯 개 칠하기', s: '낱말 하나에 장난감 하나', ic: I('gift'), n: 5, go: go('u1-1', 't1-1') }, { id: 'bat', t: '받침 있는 낱말 다섯', s: '곰, 달, 별, 문, 공', ic: I('tag'), n: 5, go: go('u2-1', 't2-2') }, { id: 'clean', t: '한 판을 틀림없이', s: '한 번도 틀리지 않고 끝내요', ic: I('ok'), go: () => g.next() }] },
    { t: '손에 익히기', done: '쌍자음도 영어도 손이 먼저 찾아가요.', gift: { t: '놋쇠 글자', b: '쳐 보기', s: '누를 때 맑은 쇳소리가 나요', ic: I('star'), go: () => { look('brass'); g.next(); } }, L: [
      { id: 'run', t: '서른 번 이어서 맞게', s: '틀리면 처음부터 다시 세요', ic: I('fast'), now: () => ({ k: (SV.best || 0) / 30, t: `가장 길게 ${Math.min(30, SV.best || 0)}번` }), go: () => g.next() }, { id: 'ss', t: '쌍자음 낱말 다섯', s: '빵, 꿀벌, 까치, 딸기, 토끼', ic: I('hands'), n: 5, go: go('u3-1', 't7-2') }, { id: 'name', t: '내 이름표 달기', s: '이름을 써서 상자에 달아요', ic: I('tag'), go: go('u3-4') }, { id: 'en', t: '영어도 쳐 보기', s: '전자우편 주소나 영어 낱말', ic: I('paper'), go: go('u6-3', 't1-6') }] },
    { t: '진짜 글 쓰기', done: '이제 문자도 편지도 또박또박, 빠르게 써요.', gift: { t: '만년필과 내 도장', b: '써 보기', s: '배달하는 글에 내 도장이 찍혀요', ic: I('pen'), go: () => { look('sign'); g.open(SV.path === 'ten' ? 't6-5' : 'u3-4'); } }, L: [
      { id: 'fix', t: '틀린 글 고쳐 보내기', s: '자주 틀리는 맞춤법 세 줄', ic: I('pen'), go: go('u5-3') }, { id: 'letter', t: '편지 한 통 보내기', s: '할머니께, 또는 나무 그늘 편지', ic: I('send'), go: go('u6-4', 't6-5') }, { id: 'fast', t: '빠르게 치기', s: '1분 200타, 어린이는 100타', ic: I('fast'), now: () => { const n = SV.mode === 0 ? 100 : 200, v = SV.d._top || 0; return { k: v / n, t: `가장 빠를 때 ${v} / ${n}타` }; }, go: () => g.next() }, { id: 'shelf', t: '진열장에 서른 개', s: '서로 다른 장난감 서른 개', ic: I('shelf'), now: () => ({ k: made() / 30, t: `지금 ${made()} / 30개` }), go: () => g.next() }] },
  ] });
  Q.word = w => { if ([...w].some(c => (split(c) || [])[2])) Q.hit('bat'); if ([...w].some(c => keysOf(c).some(k => 'ㄲㄸㅃㅆㅉ'.includes(k)))) Q.hit('ss'); };
  Q.toy = () => { Q.best('five', Math.min(5, made())); made() >= 30 && Q.hit('shelf'); };
  Q.won = (L, r) => { if (!r.err && r.n > 7) Q.hit('clean'); if (L.name) Q.hit('name'); if (L.k === 'en' || L.id === 'u6-3') Q.hit('en'); if (L.id === 'u5-3') Q.hit('fix'); if (L.id === 'u6-4' || L.id === 't6-5') Q.hit('letter'); if (r.speed >= (SV.mode === 0 ? 100 : 200) && r.n >= 30 && !L.fix) Q.hit('fast'); };
  Q.run = n => { if (n > (SV.best || 0)) SV.best = n; n >= 30 && Q.hit('run'); };
  void LV; autosave(save); return Q;
};
