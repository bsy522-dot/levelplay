// 피아노 미션 열한 가지와 선물 셋(하얀 그랜드 피아노 · 오르골과 첼레스타 소리 · 연주회 무대). 하는 일이 하나하나 다르다
import { Quest } from '../_common/quest.js';
import { A, TEST, save } from './app.js';
import { PL } from './play.js';
import { isOpen, talk } from './ui.js';
import * as snd from './snd.js';
import { SONGS } from './songs.js';
import { white, musicBox, concert } from './gift.js';
const D = A.D; let go = () => { }; export const wire = f => { go = f; };
export const KEEP = /[?&](keep|save)=1/.test(location.search);
const I = {
  fing: '<path d="M7 20v-7M10.5 20V6.5M14 20V5M17.5 20V8"/><path d="M4.5 14.5l2.5-2"/><circle cx="10.5" cy="4" r="1.2" fill="currentColor"/>',
  doc: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v9M11 4v9M15 4v9"/><circle cx="9" cy="17" r="1.6" fill="currentColor"/>',
  rh5: '<circle cx="5" cy="18" r="1.8"/><circle cx="8.5" cy="15" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="15.5" cy="9" r="1.8"/><circle cx="19" cy="6" r="1.8" fill="currentColor"/>',
  two: '<path d="M4 20v-6.5c0-1.4 1-2.2 2.2-1.8M4 13V7.2a1.3 1.3 0 0 1 2.6 0V12"/><path d="M20 20v-6.5c0-1.4-1-2.2-2.2-1.8M20 13V7.2a1.3 1.3 0 0 0-2.6 0V12"/><path d="M9 20h6"/>',
  read: '<path d="M3 7h18M3 11h18M3 15h18"/><ellipse cx="9" cy="13" rx="2.4" ry="1.8" fill="currentColor"/><path d="M11.4 13V4"/><path d="M15 19l2 2 4-4"/>',
  ear: '<path d="M7 9.5a5.5 5.5 0 0 1 11 0c0 3.2-2.6 4-3.3 6.2-.6 2-1.8 4.3-4.3 4.3-1.6 0-2.7-.8-3.2-2"/><path d="M10 10a2.5 2.5 0 0 1 5 0c0 1.5-1.4 1.8-1.4 3.2"/>',
  chord: '<circle cx="12" cy="6" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="18" r="2.2" fill="currentColor"/><path d="M4 6h4M4 12h4M4 18h4M16 6h4M16 12h4M16 18h4"/>',
  real: '<path d="M9 3.5h6l3.5 17h-13z"/><path d="M12 15l5-9"/><path d="M7.5 15.5h9"/>',
  lh: '<path d="M5 9a4 4 0 0 1 8 0c0 4-4 7-8 9"/><circle cx="16.5" cy="7.5" r="1.2" fill="currentColor"/><circle cx="16.5" cy="11.5" r="1.2" fill="currentColor"/>',
  stage: '<path d="M3 4h18M4 4c0 6 2 9 5 10M20 4c0 6-2 9-5 10"/><path d="M3 20h18"/><path d="M12 9.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>',
  piano: '<path d="M3 17V8c0-2 1.5-3.5 3.5-3.5 3 0 3.5 3 7 4.5 2 1 4 1.5 5.5 3V17z"/><path d="M3 13h16M6 17v3M18 17v3"/>',
  box: '<rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M4 11l2-6h12l2 6"/><circle cx="12" cy="15.5" r="2"/><path d="M20 15.5h2"/>',
  fam: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10.5 17.5v-5.2l4-.9v4.6"/><circle cx="9.4" cy="17.6" r="1.2" fill="currentColor"/><circle cx="13.4" cy="16" r="1.2" fill="currentColor"/>',
  rug: '<ellipse cx="12" cy="17" rx="9.5" ry="4"/><ellipse cx="12" cy="17" rx="5.5" ry="2"/><path d="M12 3l-5.5 11M12 3l5.5 11"/>'
};
const play = (id, hands, mode = 'wait', o = {}) => go('play', { id, hands, mode, ...o });
export const Q = Quest({
  game: 'piano', name: '피아노', test: TEST && !KEEP, mute: () => snd.isMute(), say: t => talk.say(t), busy: () => (PL.on && !PL.done) || isOpen(),
  onGift: i => { if (i == 1) { D.opt.voice = 'cel'; snd.setVoice('cel'); save(); } gifts(); }, css: { a: '#e9c46a', g: '#7a5a22', i: '#26231f', s: '#6f685d', p: '#f7f4ee' }, ch: [
    { t: '첫걸음', done: '피아노 앞에 앉는 법을 알았어요.', gift: { t: '하얀 그랜드 피아노', s: '무대의 피아노가 하얗게 바뀌어요. 설정에서 검은색으로 돌릴 수 있어요', ic: I.piano }, L: [
      { id: 'fing', t: '손가락에 번호 붙이기', s: '엄지 1부터 새끼손가락 5까지', ic: I.fing, go: () => go('learn', 0) },
      { id: 'doc', t: '가운데 도 찾기', s: '검은 건반 두 개 바로 왼쪽이 도예요', ic: I.doc, go: () => go('learn', 1) },
      { id: 'rh5', t: '오른손으로 도레미파솔', s: '다섯 손가락이 다섯 건반에 하나씩', ic: I.rh5, go: () => go('learn', 2) }] },
    { t: '솜씨', done: '두 손과 눈과 귀가 함께 움직여요.', gift: { t: '오르골과 첼레스타 소리', s: '피아노 옆에 오르골이 서고, 맑은 종소리로 칠 수 있어요', ic: I.box, go: () => go('free') }, L: [
      { id: 'two', t: '두 손으로 한 곡', s: '오른손과 왼손을 함께 끝까지 쳐요', ic: I.two, go: () => play('star', 'B') },
      { id: 'read', t: '악보 보고 맞히기', s: '악보 읽기 놀이 10문제 가운데 8개를 한 번에', ic: I.read, go: () => go('quiz', 'r1') },
      { id: 'ear', t: '귀로 듣고 맞히기', s: '듣고 맞히기 놀이 10문제 가운데 8개를 한 번에', ic: I.ear, go: () => go('quiz', 'e1') },
      { id: 'chord', t: '화음 세 가지 짚기', s: '자유 연주에서 C · F · G 화음을 하나씩', n: 3, ic: I.chord, go: () => go('free') },
      { id: 'fam', t: '우리 노래 치기', s: '가족이 넣은 노래를 끝까지 쳐요', ic: I.fam, go: () => go('songs', 5) }] },
    { t: '큰 도전', done: '이제 무대에 서는 연주자예요.', gift: { t: '연주회 무대', s: '피아노 아래 붉은 무대 깔개와 발치 조명이 생기고, 잘 치면 박수가 나와요', ic: I.rug }, L: [
      { id: 'real', t: '제 빠르기로 별 셋', s: '음표가 멈추지 않는 빠르기로 별 세 개', ic: I.real, go: () => play('london', 'R', 'real') },
      { id: 'lh', t: '왼손 반주 얹기', s: '두 손 노래의 왼손을 맡아 별 둘 이상', ic: I.lh, go: () => play('brahms', 'L') },
      { id: 'concert', t: '무대에서 연주회', s: '클래식 한 곡을 두 손으로 끝까지, 별 둘 이상', ic: I.stage, go: () => play('mountain', 'B', 'wait', { concert: 1 }) }] }
  ]
});
if (TEST && !KEEP) for (const k of ['d', 'p', 'g']) Q.S[k] = {}; // 시험은 늘 빈 미션에서 시작(기기에 남은 기록을 읽지 않음)
/* 받은 선물을 무대에 입힌다 */
export const gifts = () => { white(Q.has(0) && D.opt.white !== 0); musicBox(Q.has(1)); snd.setVoice(Q.has(1) && D.opt.voice == 'cel' ? 'cel' : 'pno'); concert(Q.has(2)); };
const LMAP = { fing: 'fing', do: 'doc', rh5: 'rh5' }, CHD = /^[CFG](\/[A-G]#?)?$/;
/* 어느 놀이에서 하든 결과로 판정한다 */
export const ev = (k, d) => {
  if (k == 'lesson' && LMAP[d]) Q.hit(LMAP[d]);
  if (k == 'quiz' && d.ok >= 8) Q.hit(d.id[0] == 'r' ? 'read' : 'ear');
  if (k == 'chord' && CHD.test(d)) { const c = d[0], L = D.chd ||= []; if (!L.includes(c)) { L.push(c); save(); } Q.best('chord', L.length); }
  if (k == 'song' && !d.listen) {
    const { s, r, hands, mode } = d, big = s.lv >= 3 && hands == 'B' && r.stars >= 2;
    if (s.fam) Q.hit('fam'); if (hands == 'B') Q.hit('two'); if (mode == 'real' && r.stars == 3 && !s.fam) Q.hit('real'); if (hands == 'L' && s.lv >= 2 && r.stars >= 2) Q.hit('lh'); if (big) Q.hit('concert');
    if (big || (Q.has(2) && r.stars >= 2)) setTimeout(() => snd.fx.clap(), 350);
  }
};
A.ev = ev;
/* 예전에 해 둔 기록은 축하 없이 조용히 인정 */
if (!TEST || KEEP) {
  const B = Object.entries(D.best || {}), lv = id => (SONGS.find(s => s.id == id) || {}).lv || 0, has = f => B.some(([id, b]) => Object.entries(b).some(([k, v]) => f(id, k, v.s || 0)));
  Q.grant([D.learn.fing && 'fing', D.learn.do && 'doc', D.learn.rh5 && 'rh5', has((id, k) => k.endsWith('B')) && 'two', Object.entries(D.quiz || {}).some(([id, v]) => id[0] == 'r' && v >= 8) && 'read', Object.entries(D.quiz || {}).some(([id, v]) => id[0] == 'e' && v >= 8) && 'ear', (D.chd || []).length >= 3 && 'chord', Object.keys(D.best || {}).some(id => id.startsWith('u_')) && 'fam',
    has((id, k, s) => k.startsWith('real') && s == 3 && !id.startsWith('u_')) && 'real', has((id, k, s) => k.endsWith('L') && lv(id) >= 2 && s >= 2) && 'lh', has((id, k, s) => k.endsWith('B') && lv(id) >= 3 && s >= 2) && 'concert']);
}
