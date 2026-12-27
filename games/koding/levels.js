// 판 모음. 조각 줄임말로 적는다: > ^ < v 화면 쪽으로 한 칸 · f l r 로봇 눈으로(앞으로·왼쪽돌기·오른쪽돌기) · p 줍기 w 물주기 o 심기 · 4[ … ] 네 번 · ~flag[ … ] 깃발까지 · @clear[ … ] 앞이 비었으면 · ?flower[ … : … ] 만약(아니면) · A B 재주 부르기 · A3 숫자 넣어 부르기
import { copy, size } from './blocks.js'; import { ST } from './data.js'; import { CH2, L2 } from './levels2.js';
const MV = { '^': 0, '>': 1, v: 2, '<': 3 }, K1 = { f: 'F', l: 'TL', r: 'TR', p: 'pick', w: 'water', o: 'plant' };
export function T(s) {
  let i = 0; const ws = () => { while (s[i] === ' ') i++; }, seq = () => { const o = []; for (;;) { ws(); if (i >= s.length || s[i] === ']' || s[i] === ':') return o; o.push(one()); } }, body = () => { i++; const b = seq(); let e; if (s[i] === ':') { i++; e = seq(); } i++; return [b, e]; };
  function one() { const c = s[i]; if (c === '$') { const m = /^\$([a-zA-Z0-9]+)(?:#(\d+))?/.exec(s.slice(i)), k = m[1], d = ST[k]; if (!d) throw Error('문장 모름 ' + k); i += m[0].length; return d.b ? { k: 'bx', s: k, b: body()[0] } : { k: 'st', s: k, ...(d.length > 5 ? { n: +(m[2] || d[5]) } : {}) }; } if (c in MV) { i++; return { k: 'mv', d: MV[c] }; } if (/[A-C]/.test(c)) { i++; const m = /^\d+/.exec(s.slice(i)); if (m) { i += m[0].length; return { k: 'call', f: c, n: +m[0] }; } return { k: 'call', f: c }; } if (c === '~' || c === '@' || c === '?') { const j = s.indexOf('[', i), q = s.slice(i + 1, j).trim(); i = j; const [b, e] = body(); return c === '?' ? { k: 'if', c: q, b, ...(e ? { e } : {}) } : { k: c === '~' ? 'till' : 'wh', c: q, b }; } const m = /^(\d+|n)\[/.exec(s.slice(i)); if (m) { i += m[1].length; const [b] = body(); return { k: 'rep', n: m[1] === 'n' ? 'n' : +m[1], b }; } if (c in K1) { i++; return { k: K1[c] }; } throw Error('조각 모름 ' + s.slice(i)); }
  return seq();
}
/** 장: 이름, 배우는 것, 끝나면 동네에서 켜지는 곳 */
export const CH = [
  { n: '조개 해변', s: '차례대로', d: '명령은 놓은 차례대로 하나씩 움직여요. 틀리면 그 자리만 고쳐요.', th: 'sand' }, { n: '계단 언덕', s: '되풀이', d: '같은 일은 끈으로 묶고 몇 번 할지만 적어요.', th: 'hill' }, { n: '갈림길 숲', s: '만약에', d: '꽃일 때만, 깃발까지만. 로봇이 스스로 보고 정해요.', th: 'wood' }, { n: '재주 공방', s: '이름 붙인 재주', d: '여러 조각에 이름을 붙여 새 재주로 만들어요.', th: 'fall' }, ...CH2,
];
// id, t 이름, s 할 일, map 길, at [x, y, 보는 쪽], it 물건, pal 통에 담을 조각, sol 가장 짧은 답, slot 칸 수, pre 미리 놓인 조각, lock 미리 놓인 것 못 뺌, bug 고장 난 판, new 새로 배우는 조각, v 바뀌는 모습들, fn 재주
const L = [
  /* ① 조개 해변 */
  { id: '1-1', t: '한 칸', s: '깃발까지 가요', map: ['00'], at: [0, 0], it: [[1, 0, 'flag']], pal: '>', sol: '>', new: 'mv1' },
  { id: '1-2', t: '두 칸', s: '깃발까지 가요', map: ['000'], at: [0, 0], it: [[2, 0, 'flag']], pal: '>', sol: '>>' },
  { id: '1-3', t: '세 칸', s: '한 칸에 조각 하나씩', map: ['0000'], at: [0, 0], it: [[3, 0, 'flag']], pal: '>', sol: '>>>' },
  { id: '1-4', t: '꺾기', s: '길이 위로 꺾여요', map: ['  0', '000'], at: [0, 1], it: [[2, 0, 'flag']], pal: '>^', sol: '>>^', new: 'mv0' },
  { id: '1-5', t: '조개 줍기', s: '조개를 줍고 깃발까지', map: ['0  ', '000'], at: [0, 0], it: [[1, 1, 'shell'], [2, 1, 'flag']], pal: '>vp', sol: 'v>p>', new: 'pick' },
  { id: '1-6', t: '두 번 꺾기', s: '깃발까지 가요', map: ['   0', ' 000', '00  '], at: [0, 2], it: [[3, 0, 'flag']], pal: '>^', sol: '>^>>^' },
  { id: '1-7', t: '고장 난 명령', s: '틀린 조각을 찾아 고쳐요', map: ['0000', '0   ', '0   '], at: [0, 2], it: [[2, 0, 'flag']], pal: '>^', sol: '^^>>', pre: '^>>>', bug: 1 },
  { id: '1-8', t: '두 갈래 길', s: '어느 쪽이 짧을까요?', map: ['0000', '0  0', '0  0', '0000'], at: [0, 0], it: [[3, 2, 'flag']], pal: '>v^', sol: '>>>vv', slot: 8 },
  /* ② 계단 언덕 */
  { id: '2-1', t: '끈 하나', s: '끈이 다섯 번 되풀이해요', map: ['000000'], at: [0, 0], it: [[5, 0, 'flag']], pal: '>', sol: '5[>]', pre: '5[>]', new: 'rep', show: 1 },
  { id: '2-2', t: '몇 번?', s: '끈의 숫자를 눌러 맞춰요', map: ["1", "1", "0", "0", "0"], at: [0, 4, 0], it: [[0, 0, 'flag']], pal: '^', sol: '4[^]', pre: '2[^]' },
  { id: '2-3', t: '두 조각 되풀이', s: '조개 셋을 모두 주워요', map: ['0000'], at: [0, 0], it: [[1, 0, 'shell'], [2, 0, 'shell'], [3, 0, 'shell']], pal: '>pR', sol: '3[>p]', slot: 5 },
  { id: '2-4', t: '계단', s: '꼭대기 깃발까지', map: ['    4', '   33', '  22 ', ' 11  ', '00   '], at: [0, 4], it: [[4, 0, 'flag']], pal: '>^R', sol: '4[>^]', slot: 6 },
  { id: '2-5', t: '끈의 앞과 뒤', s: '끈에 안 들어가는 조각도 있어요', map: ['    0', '00000', '0    '], at: [0, 2, 0], it: [[4, 0, 'flag']], pal: '>^R', sol: '^4[>]^', slot: 5 },
  { id: '2-6', t: '한 번 모자라요', s: '고장 난 데를 찾아요', map: ['01010'], at: [0, 0], it: [[1, 0, 'shell'], [2, 0, 'shell'], [3, 0, 'shell'], [4, 0, 'shell']], pal: '>pR', sol: '4[>p]', pre: '3[>p]', bug: 1 },
  { id: '2-7', t: '끈 두 개', s: '끈을 두 개 써요', map: ['    0', '    0', '    0', '00000'], at: [0, 3], it: [[4, 0, 'flag']], pal: '>^R', sol: '4[>]3[^]', slot: 5 },
  { id: '2-8', t: '끈 속의 끈', s: '넓은 계단을 올라요', map: ['      3', '    222', '  111  ', '000    '], at: [0, 3], it: [[6, 0, 'flag']], pal: '>^R', sol: '3[2[>]^]', slot: 5 },
  /* ③ 갈림길 숲 */
  { id: '3-1', t: '만약에', s: '꽃이 있을 때만 물을 줘요', map: ['00000'], at: [0, 0], it: [[2, 0, 'flower'], [4, 0, 'flower']], pal: 'w', sol: '4[>?flower[w]]', pre: '4[>?flower[]]', new: 'if', lock: 1 },
  { id: '3-2', t: '매번 바뀌는 꽃밭', s: '명령 하나로 꽃밭 셋을 모두', map: ['000000'], at: [0, 0], it: [], v: [[2, 4], [1, 4], [1, 2, 3]].map(a => ({ it: [...a.map(x => [x, 0, 'flower']), [5, 0, 'flag']] })), pal: '>wRI', sol: '5[>?flower[w]]', slot: 6 },
  { id: '3-3', t: '아니면', s: '꽃에는 물, 버섯은 줍기', map: ['00000'], at: [0, 0], it: [], v: ['fmfm', 'mmff', 'fffm'].map(a => ({ it: [...a].map((c, i) => [i + 1, 0, c === 'f' ? 'flower' : 'mush']) })), pal: '>wpRE', sol: '4[>?flower[w:p]]', slot: 7, new: 'else' },
  { id: '3-4', t: '색 발판', s: '빨강이면 위로, 아니면 오른쪽', map: ['   000', '  00  ', '000   '], at: [0, 2], it: [], v: [0, 1].map(q => q ? { map: ['    00', '  000 ', '000   '], it: [[2, 2, 'red'], [4, 1, 'red'], [5, 0, 'flag']] } : { map: ['   000', '  00  ', '000   '], it: [[2, 2, 'red'], [3, 1, 'red'], [5, 0, 'flag']] }), pal: '>^RE', cs: ['red', 'blue'], sol: '7[?red[^:>]]', slot: 6 },
  { id: '3-5', t: '끈 밖의 만약', s: '고장 난 데를 찾아요', map: ['00000'], at: [0, 0], it: [[1, 0, 'flower'], [3, 0, 'flower'], [4, 0, 'flower']], pal: '>wRI', sol: '4[>?flower[w]]', pre: '4[>]?flower[w]', bug: 1 },
  { id: '3-6', t: '깃발까지', s: '몇 칸인지 몰라도 가요', map: ['000000'], at: [0, 0], it: [], v: [3, 5, 2].map(n => ({ map: ['0'.repeat(n + 1)], it: [[n, 0, 'flag']] })), pal: '>RU', sol: '~flag[>]', slot: 5, new: 'till' },
  { id: '3-7', t: '깃발까지, 꽃이면 물', s: '길이도 꽃도 매번 달라요', map: ['000000'], at: [0, 0], it: [], v: [[4, [1, 3]], [5, [2, 3, 5]], [3, [2]]].map(([n, a]) => ({ map: ['0'.repeat(n + 1)], it: [...a.map(x => [x, 0, 'flower']), [n, 0, 'flag']] })), pal: '>wUI', sol: '~flag[>?flower[w]]', slot: 6 },
  { id: '3-8', t: '그리고', s: '흙이 마른 꽃에만 물을. 선인장은 안 돼요', map: ['000000'], at: [0, 0], it: [], v: ['fFcf', 'FfFc', 'cfFf'].map(a => ({ it: [...[...a].map((c, i) => [i + 1, 0, c === 'c' ? 'cactus' : 'flower', c === 'F' ? 1 : 0]), [5, 0, 'flag']] })), pal: '>wUI', cs: ['flower', 'dry', 'flower & dry', 'flower | dry'], sol: '~flag[>?flower & dry[w]]', slot: 6 },
  /* ④ 재주 공방: 여기부터 로봇이 보는 쪽 */
  { id: '4-1', t: '로봇의 눈으로', s: '돌고 나서 앞으로', map: ['000', '  0', '  0'], at: [0, 0, 1], it: [[2, 2, 'flag']], pal: 'flr', sol: 'ffrff', new: 'F' },
  { id: '4-2', t: '재주 부르기', s: '로봇이 아는 재주를 불러요', map: ['000', '  0', '  0'], at: [0, 0, 1], it: [[2, 0, 'spot'], [2, 2, 'spot']], pal: 'lrA', fn: [{ i: 'A', n: '심으러', b: 'ffo', fix: 1 }], sol: 'ArA', new: 'call' },
  { id: '4-3', t: '재주 만들기', s: '재주 하나를 채워 두 번 불러요', map: ['000', '0  ', '0  '], at: [2, 0, 3], it: [[1, 0, 'shell'], [0, 0, 'shell'], [0, 1, 'shell'], [0, 2, 'shell']], pal: 'flprA', fn: [{ i: 'A', n: '줍고가기', b: 'fpfp' }], pf: '', sol: 'AlA', slot: 8 },
  { id: '4-4', t: '같은 재주 세 번', s: '빈 화분 셋에 심어요', map: ['000', '  0', '  0', '  0', '  0', '  0'], at: [0, 0, 1], it: [[2, 0, 'spot'], [2, 2, 'spot'], [2, 5, 'spot']], pal: 'flroA', fn: [{ i: 'A', n: '심으러', b: 'ffo' }], pf: '', sol: 'ArAfA', slot: 8 },
  { id: '4-5', t: '숫자 넣는 재주', s: '몇 칸 갈지 숫자로 알려 줘요', map: ['0000', '   0', '   0', ' 000'], at: [0, 0, 1], it: [[1, 3, 'flag']], pal: 'flrA', fn: [{ i: 'A', n: '가기', p: 1, b: 'n[f]', fix: 1 }], sol: 'A3rA3rA2', slot: 7, new: 'num' },
  { id: '4-6', t: '하나 고치면 셋이 나아요', s: '재주 속을 고쳐요', map: ['00000', '0   0', '0   0', '0   0', '00000'], at: [0, 4, 0], it: [[0, 0, 'spot'], [4, 0, 'spot'], [4, 4, 'spot']], pal: 'flroA', fn: [{ i: 'A', n: '모퉁이', b: '4[f]or' }], pf: '4[f]ol', sol: 'AAA', pre: 'AAA', bug: 1, slot: 7 },
  { id: '4-7', t: '끝까지', s: '길이가 달라도 한 재주로', map: ['0000 ', ' 0 0 ', ' 0 0 ', '  000'], at: [1, 2, 0], it: [], v: [{ it: [[4, 3, 'flag']] }, { map: ['0000 ', ' 0 0 ', '   0 ', ' 0000'], at: [1, 1, 0], it: [[4, 3, 'flag']] }, { map: ['00000 ', ' 0  0 ', ' 0  0 ', '   000'], at: [1, 2, 0], it: [[5, 3, 'flag']] }], pal: 'flrWA', fn: [{ i: 'A', n: '끝까지', b: '@clear[f]' }], pf: '', sol: 'ArArAlA', slot: 10 },
];
export const LV = [...L, ...L2].map(l => { const o = { slot: 0, v: null, fn: [], pre: '', ...l }; o.ch = +l.id[0] - 1; o.no = +l.id.slice(2); o.sol = T(l.sol || ''); o.pre = T(o.pre); if (o.lock) (function w(b) { for (const x of b || []) { x.p = 1; w(x.b); w(x.e); } })(o.pre); o.it = o.it || []; o.fns = o.fn.map(f => ({ ...f, b: T(f.b) })); o.start = o.fn.map(f => ({ i: f.i, n: f.n, p: f.p || 0, fix: f.fix || 0, b: f.fix ? T(f.b) : T(l.pf || '') })); if (!o.h) o.best = size(o.sol, o.fns); return o; });
export const get = id => LV.find(l => l.id === id);
