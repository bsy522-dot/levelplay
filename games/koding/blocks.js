// 조각 ↔ 파이썬: 조각 나무를 파이썬 글로 바꾸고 몇째 줄이 어느 조각인지 알려 준다. 돌리는 것은 언제나 py.js 하나다.
// 조각 { k, … }: mv { d } 화면 쪽으로 한 칸 · F TL TR 로봇 눈으로 · pick water plant · rep { n, b } · till { c, b } · wh { c, b } · if { c, b, e? } · call { f, n? }
import { World, Bump } from './world.js'; import { Data, ST, XC } from './data.js'; import { parse, run, PyErr } from './py.js';
/** 이름: [우리말, 영어, 뜻]. 두 이름 다 진짜 파이썬에서 그대로 쓸 수 있는 이름이다 */
export const NM = { mv0: ['위로', 'up', '위로 한 칸'], mv1: ['오른쪽', 'right', '오른쪽으로 한 칸'], mv2: ['아래로', 'down', '아래로 한 칸'], mv3: ['왼쪽', 'left', '왼쪽으로 한 칸'], F: ['앞으로', 'forward', '로봇이 보는 쪽으로 한 칸'], TL: ['왼쪽돌기', 'turn_left', '제자리에서 왼쪽으로 돌기'], TR: ['오른쪽돌기', 'turn_right', '제자리에서 오른쪽으로 돌기'], pick: ['줍기', 'pick', '발밑의 것 줍기'], water: ['물주기', 'water', '발밑의 꽃에 물 주기'], plant: ['심기', 'plant', '화분에 심기'] };
export const CN = { flower: ['꽃인가', 'is_flower', '꽃'], mush: ['버섯인가', 'is_mushroom', '버섯'], shell: ['조개인가', 'is_shell', '조개'], red: ['빨강인가', 'is_red', '빨간 발판'], blue: ['파랑인가', 'is_blue', '파란 발판'], flag: ['깃발인가', 'is_flag', '깃발'], clear: ['앞이비었나', 'is_clear', '앞이 비었으면'], dry: ['말랐나', 'is_dry', '마른 흙'], ...XC };
/** 문장 조각의 글(고칠 수 있는 수를 넣어) */
export const stx = (b, en) => ST[b.s][en].replace('#', b.n), mk = L => L.k ? new Data(L) : new World(L);
export const id = b => b.k === 'mv' ? 'mv' + b.d : b.s || b.k;
const cond = (c, en) => c.split(' ').map(w => w === '&' ? 'and' : w === '|' ? 'or' : w === '!' ? 'not' : CN[w][en] + (CN[w][3] ? '' : '()')).join(' ');
export function toPy(main, fns = [], en = 0) {
  const L = [], M = [], w = (s, i, b) => { L.push('    '.repeat(i) + s); M.push(b); }, num = n => n === 'n' ? (en ? 'n' : '칸') : n;
  const walk = (B, i) => { if (!B || !B.length) return w('pass', i, null); for (const b of B) {
    if (b.k === 'rep') { w(`for ${en ? 'i' : '번'} in range(${num(b.n)}):`, i, b); walk(b.b, i + 1); } else if (b.k === 'till') { w(`while not ${cond(b.c, en)}:`, i, b); walk(b.b, i + 1); } else if (b.k === 'wh') { w(`while ${cond(b.c, en)}:`, i, b); walk(b.b, i + 1); } else if (b.k === 'if') { w(`if ${cond(b.c, en)}:`, i, b); walk(b.b, i + 1); if (b.e) { w('else:', i, b); walk(b.e, i + 1); } }
    else if (b.k === 'st') w(stx(b, en), i, b); else if (b.k === 'bx') { w(stx(b, en), i, b); walk(b.b, i + 1); } else if (b.k === 'call') w(`${(fns.find(f => f.i === b.f) || {}).n || '재주'}(${b.n ?? ''})`, i, b); else w(NM[id(b)][en] + '()', i, b); } };
  fns.forEach((f, q) => { w(`def ${f.n}(${f.p ? num('n') : ''}):`, 0, { k: 'def', f: f.i }); walk(f.b, 1); w('', 0, null); }); if (main.length || !L.length) walk(main, 0); return { src: L.join('\n'), map: M };
}
export const count = B => (B || []).reduce((n, b) => n + 1 + count(b.b) + count(b.e), 0);
export const size = (main, fns = []) => count(main) + fns.reduce((n, f) => n + (f.fix ? 0 : count(f.b)), 0);
export const copy = o => JSON.parse(JSON.stringify(o));
export function hosts(W) { if (W.hosts) return W.hosts(); const H = {}, act = f => function* () { yield f(); return null; }; for (const k in NM) { const f = k.startsWith('mv') ? act(() => W.go(+k[2])) : k === 'F' ? act(() => W.go()) : k === 'TL' ? act(() => W.turn(-1)) : k === 'TR' ? act(() => W.turn(1)) : act(() => W.act(k)); H[NM[k][0]] = H[NM[k][1]] = f; } for (const c in CN) H[CN[c][0]] = H[CN[c][1]] = function* () { const v = W.is(c); yield { t: 'see', c, v }; return v; }; return H; }
/** 한 걸음씩: { line, act, see, … } 를 차례로 내놓는다. 부딪히면 { t:'bump' }, 틀린 글이면 { t:'err' }, 끝나면 { t:'end', ok, left } */
export function* steps(W, src, o = {}) {
  let line = 0, last = null; try { for (const e of run(parse(src), { host: hosts(W), vars: W.pre || {}, limit: o.limit || 4000, out: o.out })) { if (e.t === 'line') { line = e.line; last = e; } yield { ...e, line, get vars() { return e.vars; } }; } const vars = last ? last.vars : { g: {}, l: {} }; yield { t: 'end', ok: W.done(vars), left: W.left(vars), line, vars }; }
  catch (e) { if (e instanceof Bump) yield { t: 'bump', why: e.why, ev: e.ev, line }; else if (e instanceof PyErr) yield { t: 'err', kind: e.kind, why: e.msg, hint: e.hint, line: e.line || line }; else throw e; }
}
/** 끝까지 돌려 본다. 모습이 여럿이면(v) 모두 돼야 한다 */
export function play(L, src, o = {}) { const W = o.W || mk(L); let n = 0, r = null; const ev = []; for (let v = 0; v < W.n; v++) { W.reset(v); for (const e of steps(W, src, o)) { if (e.t === 'act') { n++; o.ev && ev.push({ k: e.k, x: W.x, y: W.y, d: W.d, v, i: e.i, u: e.x }); } if (e.t === 'end' || e.t === 'bump' || e.t === 'err') r = e; } if (r.t !== 'end' || !r.ok) return { ok: false, v, r, n, ev }; } return { ok: true, r, n, ev }; }
