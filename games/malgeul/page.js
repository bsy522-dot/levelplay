// 찍혀 나온 종이 한 장. 크기는 종이 너비에 따라 저절로 맞는다(빨랫줄의 작은 종이부터 책 속 큰 종이까지 같은 것)
import { MEAN } from './data.js'; import { SV } from './ui.js';
const PL = '나비 나무 사과 과자 사자 바다 바람 다람쥐 눈사람 눈물 감사 해님 달님 달빛 별빛 학교 생수 학생 교수 화산 화재 소방 소화 주인공 인간 인사 맨손 맨발 풋사과 손발 인생 생일 평생 희생 강아지 고양이 소 돼지 곰 지붕 꽃밭 동생 누리 형 친구 소방대 도서관 말 글 책 이름 씨앗 빛 길 다리'.split(' '); export const PICS = new Set(PL);
export const pic = (n, c = '') => `<img class="${c}" src="./img/v${PL.indexOf(n)}.webp?v=1" alt="" draggable="false">`, scene = n => `<img class="sc" src="./img/${n}.webp?v=1" alt="" draggable="false">`;
const hj = w => Array.isArray(MEAN[w]) ? MEAN[w][0] : '', gl = w => Array.isArray(MEAN[w]) ? MEAN[w][1] : MEAN[w] || ''; export { hj, gl };
const mark = t => t.replace(/\*(.+?)\*/g, '<u>$1</u>');
/* B: 그 쪽의 기록. w: { w:[낱말], ex:[덤] } / s,t,f: { o:[{ g, x }] } / g: 자료 그대로 / p: { a, b, x } */
export function page(L, B, o = {}) {
  let h = ''; if (L.k === 'w') { const W = L.W.map(x => x.w), n = W.length; h = `<div class="pw n${n}">${W.map(w => `<figure>${PICS.has(w) && L.c !== 5 ? pic(w) : `<em>${hj(w) || w}</em>`}<figcaption><b>${w}</b>${L.c >= 3 && hj(w) && PICS.has(w) ? `<s>${hj(w)}</s>` : ''}${L.c >= 5 || !PICS.has(w) ? `<small>${gl(w)}</small>` : ''}</figcaption></figure>`).join('')}</div>${B.ex && B.ex.length ? `<p class="pe">${B.ex.slice(0, 8).join(' · ')}</p>` : ''}`; }
  else if (L.k === 'g') h = `<div class="pg4 n${L.G.length}">${L.G.map(([t, a]) => { const p = a.find(x => x[0] === '@'), hh = a.find(x => x[0] === '#'); return `<div>${p ? pic(p.slice(1)) : L.sz === 4 ? `<small>${t}</small>` : ''}<b>${a.filter(x => x[0] !== '@').map(x => x === hh ? `<s>${x.slice(1).split('|')[0]}</s>` : x).join(L.sz === 4 ? ' · ' : '<br>')}</b></div>`; }).join('')}</div>`;
  else if (L.k === 'p') h = L.news ? `<div class="nw"><small>학급 신문</small><h3>${mark(B.x)}</h3><div>${pic(B.a)}${pic(B.b)}</div></div>` : `<div class="p2">${pic(B.a, 'a')}${pic(B.b, 'b')}</div><h3>${mark(B.x)}</h3>`;
  else if (L.let) h = `<div class="lt">${scene('s32')}<p>${mark(B.o[0].x)}</p></div>`;
  else h = `<div class="ps n${B.o.length}">${B.o.map(q => `<div>${scene(q.g)}<b>${mark(q.x)}</b></div>`).join('')}</div>`;
  return `<div class="pp ${o.c || ''}" ${o.at || ''}><div class="pi">${h}<footer><span>${L.i}</span>${SV.seal && !o.wet ? '<i class="sl">말</i>' : ''}</footer></div></div>`;
}
