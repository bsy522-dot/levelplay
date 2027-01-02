/* 사고력 문제 1: 초등 1~2학년쯤 — 그리고, 세고, 거꾸로 생각하기 */
import { L, mk, rand, pick, shuffle, some, POKE, FRUIT, pl, range, many } from './core.js';

const u = (n, ko, en) => (n == null || n < 0 ? null : L(`${n}${ko}`, pl(n, en)));
const WD = ['월', '화', '수', '목', '금', '토', '일'], WE = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

export const A = [
  { id: 't_sumdiff', g: 1, t: L('합과 차', 'Sum and difference'), idea: L('많은 쪽에서 "더 많은 만큼"을 빼면 둘이 똑같아져. 그다음 반으로 나누면 끝!', 'Take away the extra part first. Then both are equal, so split in half!'),
    gen() {
      const y = rand(2, 9), k = rand(1, 5), x = y + k, S = x + y, [a, b] = some(FRUIT, 2), both = (m, n) => (n < 0 ? null : L(`${a.ko} ${m}개, ${b.ko} ${n}개`, `${pl(m, a.en)}, ${pl(n, b.en)}`));
      return mk({ d: { S, k },
        q: L(`${a.ko}와(과) ${b.ko}이(가) 합쳐서 ${S}개 있어. ${a.ko}은(는) ${b.ko}보다 ${k}개 많아. 각각 몇 개일까?`, `There are ${S} ${many(a.en)} and ${many(b.en)} in all. There ${k === 1 ? 'is' : 'are'} ${k} more ${k === 1 ? a.en : many(a.en)} than ${many(b.en)}. How many of each are there?`),
        ok: both(x, y),
        bad: [[both(y, x), L(`합은 맞지만 거꾸로야. 더 많은 것은 ${a.ko}(이)야.`, `The total is right, but it is the wrong way round. There are more ${many(a.en)}.`)],
          [both(S - k, k), L(`${k}은(는) ${b.ko}의 개수가 아니라 둘의 차이야.`, `${k} is the difference, not the number of ${many(b.en)}.`)],
          [both(x + 1, y - 1), L(`합은 ${S}이지만 차이가 ${k + 2}개가 돼 버려.`, `The total is ${S}, but the difference would be ${k + 2}.`)],
          [both(x + 1, y + 1), L(`차이는 맞지만 합이 ${S + 2}개가 돼 버려.`, `The difference is right, but the total would be ${S + 2}.`)]],
        why: L(`${x} + ${y} = ${S}이고, ${x} − ${y} = ${k}. 두 말이 모두 맞아.`, `${x} + ${y} = ${S} and ${x} − ${y} = ${k}. Both clues are true.`),
        steps: L([`더 많은 ${k}개를 잠깐 치워: ${S} − ${k} = ${2 * y}`, `이제 둘이 똑같아: ${2 * y}을(를) 반으로 나누면 ${y}`, `치운 ${k}개를 ${a.ko}에 돌려줘: ${y} + ${k} = ${x}`], [`Put the extra ${k} aside: ${S} − ${k} = ${2 * y}`, `Now they are equal. Half of ${2 * y} is ${y}.`, `Give the ${k} back to the ${many(a.en)}: ${y} + ${k} = ${x}`]),
        hint: L(`더 많은 ${k}개를 먼저 치워 봐. 남은 것은 둘이 똑같아!`, `First put the extra ${k} aside. Now both are the same!`),
        pic: { type: 'tbar', rows: [{ t: a.e, parts: [{ n: 4, t: '?', c: 'a', q: 1 }, { n: 2, t: `+${k}`, c: 'y' }] }, { t: b.e, parts: [{ n: 4, t: '?', c: 'b', q: 1 }] }], cap: L(`모두 ${S}개`, `${S} in all`) },
        viz: { type: 'tbar', rows: [{ t: a.e, parts: [{ n: y, t: y, c: 'a' }, { n: k, t: `+${k}`, c: 'y' }] }, { t: b.e, parts: [{ n: y, t: y, c: 'b' }] }], cap: `${x} + ${y} = ${S}` } });
    } },
  { id: 't_line', g: 1, t: L('줄 서기', 'Standing in line'), idea: L('줄에서는 나를 두 번 세거나 빼먹기 쉬워. 그림으로 한 명씩 그려 보자.', 'In a line it is easy to count yourself twice, or to forget yourself. Draw everyone!'),
    gen() {
      const p = pick(POKE), a = rand(2, 6), b = rand(2, 6), nth = Math.random() < 0.5, n = nth ? a + b - 1 : a + b + 1, me = nth ? a - 1 : a;
      return mk({ d: {},
        q: nth ? L(`포켓몬들이 한 줄로 섰어. ${p.ko}은(는) 앞에서 ${a}번째, 뒤에서 ${b}번째야. 모두 몇 마리일까?`, `Some Pokémon stand in a line. ${p.en} is ${ord(a)} from the front and ${ord(b)} from the back. How many Pokémon are there?`)
          : L(`포켓몬들이 한 줄로 섰어. ${p.ko} 앞에 ${a}마리, 뒤에 ${b}마리가 있어. 모두 몇 마리일까?`, `Some Pokémon stand in a line. There are ${a} in front of ${p.en} and ${b} behind. How many Pokémon are there?`),
        ok: L(`${n}마리`, `${n}`),
        bad: [[L(`${a + b}마리`, `${a + b}`), nth ? L(`${a} + ${b}은(는) ${p.ko}을(를) 두 번 센 거야.`, `${a} + ${b} counts ${p.en} twice.`) : L(`${p.ko}을(를) 빼먹었어.`, `You forgot to count ${p.en}.`)],
          [L(`${nth ? a + b + 1 : a + b - 1}마리`, `${nth ? a + b + 1 : a + b - 1}`), nth ? L(`두 번 센 ${p.ko}은(는) 더하는 게 아니라 빼야 해.`, `${p.en} was counted twice, so take 1 away. Do not add 1.`) : L(`${p.ko}은(는) 아직 안 셌으니 빼는 게 아니라 더해야 해.`, `${p.en} is not counted yet, so add 1. Do not take 1 away.`)],
          [L(`${Math.max(a, b)}마리`, `${Math.max(a, b)}`), L('앞쪽과 뒤쪽을 모두 세야 해.', 'Count both sides: front and back.')],
          [L(`${a + b + 2}마리`, `${a + b + 2}`), L('그림을 그려 한 마리씩 세어 봐. 이만큼은 안 돼.', 'Draw the line and count one by one. There are not that many.')]],
        why: nth ? L(`${a} + ${b} = ${a + b}인데 ${p.ko}을(를) 두 번 세었으니 1을 빼서 ${n}마리.`, `${a} + ${b} = ${a + b}, but ${p.en} was counted twice. Take 1 away: ${n}.`) : L(`앞 ${a}마리 + ${p.ko} 1마리 + 뒤 ${b}마리 = ${n}마리.`, `${a} in front + ${p.en} + ${b} behind = ${n}.`),
        steps: nth ? L([`앞에서 ${a}번째면 ${p.ko} 앞에 ${a - 1}마리`, `뒤에서 ${b}번째면 ${p.ko} 뒤에 ${b - 1}마리`, `${a - 1} + 1 + ${b - 1} = ${n}마리`], [`${ord(a)} from the front means ${a - 1} in front`, `${ord(b)} from the back means ${b - 1} behind`, `${a - 1} + 1 + ${b - 1} = ${n}`])
          : L([`앞에 ${a}마리`, `${p.ko} 1마리를 잊지 마!`, `${a} + 1 + ${b} = ${n}마리`], [`${a} in front`, `Do not forget ${p.en}!`, `${a} + 1 + ${b} = ${n}`]),
        hint: L(`동그라미로 줄을 그려 봐. ${p.ko}은(는) 몇 번 세어야 할까?`, `Draw the line with circles. How many times should you count ${p.en}?`),
        pic: { type: 'trow', rows: [{ items: ['🚩', '…', p.m, '…'], hi: [2] }], cap: nth ? L(`앞에서 ${a}번째 · 뒤에서 ${b}번째`, `${ord(a)} from the front · ${ord(b)} from the back`) : L(`앞에 ${a}마리 · 뒤에 ${b}마리`, `${a} in front · ${b} behind`) },
        viz: { type: 'trow', rows: [{ items: range(1, n).map((i) => (i === me + 1 ? p.m : '●')), hi: [me], wide: 13 }], cap: L(`모두 ${n}마리`, `${n} in all`) } });
    } },
  { id: 't_pattern', g: 1, t: L('그림 규칙', 'Picture patterns'), idea: L('되풀이되는 한 묶음을 찾으면 멀리 있는 것도 세지 않고 알 수 있어.', 'Find the part that repeats. Then you can jump ahead without counting every one.'),
    gen() {
      const [a, b, c] = some(FRUIT, 3), unit = pick([[a, b, c], [a, a, b], [a, b, b], [a, b, c, c], [a, a, b, c]]), m = unit.length, n = rand(m * 2 + 3, m * 2 + 9), at = unit[(n - 1) % m], k = (n - 1) % m, full = Math.floor((n - 1) / m) * m;
      const rest = [a, b, c].filter((f) => f !== at), extra = FRUIT.filter((f) => ![a, b, c].includes(f));
      return mk({ d: { unit: unit.map((f) => f.ko) },
        q: L(`그림이 규칙대로 계속 이어져. ${n}번째에는 무엇이 올까?`, `The pattern goes on and on. Which picture is number ${n}?`),
        ok: L(`${at.e} ${at.ko}`, `${at.e} ${at.en}`),
        bad: [...rest, ...extra].map((f) => [L(`${f.e} ${f.ko}`, `${f.e} ${f.en}`), unit.includes(f) ? L(`${m}개씩 묶으면 ${full}번째까지가 꽉 찬 묶음이야. 거기서 ${k + 1}칸 더 가 봐.`, `In groups of ${m}, full groups end at number ${full}. Now go ${k + 1} more.`) : L(`${f.ko}은(는) 이 규칙에 나오지 않아.`, `There is no ${f.en} in this pattern.`)]),
        why: L(`${unit.map((f) => f.e).join('')} ${m}개가 되풀이돼. ${full}번째에서 묶음이 끝나고 ${k + 1}칸 더 가면 ${at.e}.`, `${unit.map((f) => f.e).join('')} repeats (${m} at a time). A group ends at ${full}. Go ${k + 1} more and you get ${at.e}.`),
        steps: L([`되풀이되는 묶음: ${unit.map((f) => f.e).join('')} (${m}개)`, `${m}개씩 묶으면 ${full}번째에서 한 묶음이 끝나`, `${n} − ${full} = ${k + 1} → 묶음의 ${k + 1}번째는 ${at.e}`], [`The part that repeats: ${unit.map((f) => f.e).join('')} (${m} pictures)`, `Groups of ${m} end at number ${full}`, `${n} − ${full} = ${k + 1} → number ${k + 1} in the group is ${at.e}`]),
        hint: L('똑같이 되풀이되는 한 묶음에 동그라미를 쳐 봐.', 'Circle the part that repeats.'),
        pic: { type: 'trow', rows: [{ items: [...range(0, m * 2).map((i) => unit[i % m].e), '…', '?'], wide: 6 }], cap: L(`?은 ${n}번째`, `? is number ${n}`) },
        viz: { type: 'trow', rows: range(0, Math.ceil(n / m) - 1).map((r) => ({ items: range(0, m - 1).map((i) => (r * m + i < n ? unit[i].e : '·')), hi: r === Math.ceil(n / m) - 1 ? [k] : [] })).slice(-4), cap: L(`${m}개씩 묶어 보기`, `Groups of ${m}`) } });
    } },
  { id: 't_fruiteq', g: 1, t: L('그림 식', 'Picture sums'), idea: L('한 가지 그림만 있는 줄부터 풀면 나머지가 차례로 풀려.', 'Start with the line that has only one kind of picture.'),
    gen() {
      const [A1, B1, C1] = some(FRUIT, 3), a = rand(2, 9), b = rand(1, 9), c = rand(1, 9), three = Math.random() < 0.6;
      if (a === b || b === c || a === c) return null;
      const ans = three ? c : b, T = three ? C1 : B1, rows = [`${A1.e} + ${A1.e} = ${2 * a}`, `${A1.e} + ${B1.e} = ${a + b}`, ...(three ? [`${B1.e} + ${C1.e} = ${b + c}`] : []), `${T.e} = ?`];
      return mk({ d: { a, b, c, three },
        q: L(`같은 그림은 같은 수야. ${T.e} ${T.ko}은(는) 얼마일까?`, `The same picture is always the same number. What is ${T.e}?`), ok: ans,
        bad: [[a, L(`${a}은(는) ${A1.ko}의 수야.`, `${a} is the number for ${A1.e}.`)], three ? [b, L(`${b}은(는) ${B1.ko}의 수야. 한 줄 더 풀어야 해.`, `${b} is the number for ${B1.e}. Solve one more line.`)] : [a + b, L('그건 두 그림을 더한 수야.', 'That is the two pictures added together.')],
          [2 * a, L(`${2 * a}은(는) ${A1.ko} 두 개를 더한 수야. ${A1.ko} 하나를 먼저 구하고, 한 줄씩 내려가 봐.`, `${2 * a} is two ${A1.e} together. Find one ${A1.e}, then go down line by line.`)], [ans + 1, L('식에 넣어 봐. 딱 1만큼 커져.', 'Put it in the line. The sum is 1 too big.')], [ans - 1, L('식에 넣어 봐. 딱 1만큼 모자라.', 'Put it in the line. The sum is 1 too small.')]],
        why: L(`${A1.e} = ${a}, ${B1.e} = ${b}${three ? `, 그래서 ${C1.e} = ${b + c} − ${b} = ${c}` : ''}. 모든 줄이 맞아.`, `${A1.e} = ${a}, ${B1.e} = ${b}${three ? `, so ${C1.e} = ${b + c} − ${b} = ${c}` : ''}. Every line works.`),
        steps: L([`${A1.e} + ${A1.e} = ${2 * a} → ${A1.e} = ${a}`, `${a} + ${B1.e} = ${a + b} → ${B1.e} = ${b}`, ...(three ? [`${b} + ${C1.e} = ${b + c} → ${C1.e} = ${c}`] : [])], [`${A1.e} + ${A1.e} = ${2 * a} → ${A1.e} = ${a}`, `${a} + ${B1.e} = ${a + b} → ${B1.e} = ${b}`, ...(three ? [`${b} + ${C1.e} = ${b + c} → ${C1.e} = ${c}`] : [])]),
        hint: L(`맨 윗줄은 ${A1.ko}뿐이야. 똑같은 두 수를 더해 ${2 * a}이(가) 되려면?`, `The top line has only ${A1.e}. Which number plus itself makes ${2 * a}?`),
        pic: { type: 'teq', rows }, viz: { type: 'teq', rows: [`${A1.e} = ${a}`, `${B1.e} = ${b}`, ...(three ? [`${C1.e} = ${c}`] : [])] } });
    } },
  { id: 't_mistake', g: 2, t: L('잘못 계산했어요', 'Fix the mistake'), idea: L('잘못한 계산을 거꾸로 되돌려 처음 수를 찾고, 바르게 다시 해.', 'Undo the wrong step to find the first number. Then do it the right way.'),
    gen() {
      const p = pick(POKE), x = rand(12, 30), k = rand(3, 9), add = Math.random() < 0.5, w = add ? x - k : x + k, ans = add ? x + k : x - k;
      return mk({ d: {},
        q: add ? L(`${p.ko}이(가) 어떤 수에 ${k}을(를) 더해야 하는데 잘못해서 뺐더니 ${w}이(가) 됐어. 바르게 계산하면 얼마일까?`, `${p.en} had to add ${k} to a number, but took away ${k} by mistake and got ${w}. What is the right answer?`) : L(`${p.ko}이(가) 어떤 수에서 ${k}을(를) 빼야 하는데 잘못해서 더했더니 ${w}이(가) 됐어. 바르게 계산하면 얼마일까?`, `${p.en} had to take ${k} away from a number, but added ${k} by mistake and got ${w}. What is the right answer?`), ok: ans,
        bad: [[x, L(`${x}은(는) 처음의 어떤 수야. 아직 바른 계산을 안 했어.`, `${x} is the first number. You still have to do the right step.`)], [w, L('그건 잘못 계산한 답이야.', 'That is the wrong answer from the story.')], [add ? w - k : w + k, L('되돌리려면 반대로 해야 해.', 'To undo a step, do the opposite.')], [add ? ans + k : ans - k, L(`${k}을(를) 한 번 더 셈했어.`, `You used ${k} one time too many.`)]],
        why: L(`처음 수는 ${x}. 바르게 하면 ${x} ${add ? '+' : '−'} ${k} = ${ans}.`, `The first number is ${x}. The right way: ${x} ${add ? '+' : '−'} ${k} = ${ans}.`),
        steps: L([`되돌리기: ${w} ${add ? '+' : '−'} ${k} = ${x} (처음 수)`, `바르게: ${x} ${add ? '+' : '−'} ${k} = ${ans}`], [`Undo: ${w} ${add ? '+' : '−'} ${k} = ${x} (the first number)`, `Do it right: ${x} ${add ? '+' : '−'} ${k} = ${ans}`]),
        hint: L(add ? '뺀 것을 되돌리려면 더하면 돼. 먼저 어떤 수를 찾아봐.' : '더한 것을 되돌리려면 빼면 돼. 먼저 어떤 수를 찾아봐.', add ? 'To undo taking away, add. Find the first number.' : 'To undo adding, take away. Find the first number.'),
        pic: { type: 'trow', rows: [{ items: ['?', add ? `− ${k}` : `+ ${k}`, '=', w], t: L('잘못한 계산 ❌', 'The mistake ❌') }] },
        viz: { type: 'trow', rows: [{ t: L('되돌리기', 'Undo'), items: [w, add ? `+ ${k}` : `− ${k}`, '=', x] }, { t: L('바르게 ✅', 'The right way ✅'), items: [x, add ? `+ ${k}` : `− ${k}`, '=', ans], hi: [3] }] } });
    } },
  { id: 't_order', g: 1, t: L('순서 알아맞히기', 'Who came where?'), idea: L('아는 것부터 줄에 세우고, 나머지를 끼워 넣어.', 'Place what you know for sure. Then fit in the others.'),
    gen() {
      const P = some(POKE, 4), all = perms([0, 1, 2, 3]), sol = pick(all), pos = (i, s = sol) => s.indexOf(i);
      const C = shuffle([...[0, 1, 2, 3].map((i) => ({ f: (s) => pos(i, s) === pos(i), ko: `${P[i].ko}은(는) ${pos(i) + 1}등이야.`, en: `${P[i].en} came ${ord(pos(i) + 1)}.`, abs: 1 })),
        ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => pos(i) + 1 === pos(j)).map((j) => ({ f: (s) => pos(i, s) + 1 === pos(j, s), ko: `${P[i].ko} 바로 다음에 ${P[j].ko}이(가) 들어왔어.`, en: `${P[j].en} came right after ${P[i].en}.` }))),
        ...[0, 1, 2, 3].filter((i) => pos(i) < 3).map((i) => ({ f: (s) => pos(i, s) !== 3, ko: `${P[i].ko}은(는) 꼴찌가 아니야.`, en: `${P[i].en} was not last.` })),
        ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => pos(i) + 1 < pos(j)).map((j) => ({ f: (s) => pos(i, s) < pos(j, s), ko: `${P[i].ko}은(는) ${P[j].ko}보다 빨랐어.`, en: `${P[i].en} was faster than ${P[j].en}.` })))]);
      let left = all; const use = []; for (const c of C) { if (c.abs && use.some((z) => z.abs)) continue; const n = left.filter(c.f); if (n.length < left.length) { use.push(c); left = n; } if (left.length === 1) break; }
      if (left.length !== 1 || use.length > 4 || use.length < 2) return null;
      const k = rand(0, 3); if (use.some((c) => c.abs && c.ko.includes(`${k + 1}등`))) return null;
      return mk({ d: { k, sol: sol.map((i) => P[i].ko), names: P.map((p) => p.ko) },
        q: L(`넷이 달리기를 했어. ${use.map((c) => c.ko).join(' ')} ${k + 1}등은 누구일까?`, `Four Pokémon ran a race. ${use.map((c) => c.en).join(' ')} Who came ${ord(k + 1)}?`),
        ok: L(P[sol[k]].ko, P[sol[k]].en), bad: shuffle([0, 1, 2, 3].filter((j) => j !== k)).map((j) => [L(P[sol[j]].ko, P[sol[j]].en), L(`모든 말이 맞으려면 ${P[sol[j]].ko}은(는) ${j + 1}등이어야 해.`, `For every clue to be true, ${P[sol[j]].en} must be ${ord(j + 1)}.`)]),
        why: L(`순서는 ${sol.map((i) => P[i].ko).join(' → ')}. 모든 말에 딱 맞아.`, `The order is ${sol.map((i) => P[i].en).join(' → ')}. Every clue fits.`),
        steps: L([...use.map((c) => `알려 준 말: ${c.ko}`), `모두 맞는 순서는 하나뿐: ${sol.map((i) => P[i].ko).join(' → ')}`], [...use.map((c) => `Clue: ${c.en}`), `Only one order fits them all: ${sol.map((i) => P[i].en).join(' → ')}`]),
        hint: L('1등부터 4등까지 빈칸 네 개를 그리고, 확실한 것부터 넣어 봐.', 'Draw four boxes, 1st to 4th. Fill in the sure ones first.'),
        pic: { type: 'scene', items: P.map((p) => ({ e: p.m, t: L(p.ko, p.en) })) },
        viz: { type: 'trow', rows: [{ items: sol.map((i) => P[i].m), hi: [k] }, { items: L(['1등', '2등', '3등', '4등'], ['1st', '2nd', '3rd', '4th']) }] } });
    } },
  { id: 't_equal', g: 2, t: L('똑같게 만들기', 'Make them equal'), idea: L('하나를 주면 나는 1 줄고 친구는 1 늘어. 그래서 차이는 2씩 줄어!', 'When you give 1, you lose 1 and your friend gains 1. The difference shrinks by 2!'),
    gen() {
      const [p, r] = some(POKE, 2), x = rand(2, 5), b = rand(3, 9), a = b + 2 * x, T = pick([['구슬', 'marble', '🔮'], ['사탕', 'candy', '🍬'], ['스티커', 'sticker', '⭐']]);
      return mk({ d: {},
        q: L(`${p.ko}은(는) ${T[0]} ${a}개, ${r.ko}은(는) ${b}개를 가졌어. 둘이 똑같아지려면 ${p.ko}이(가) ${r.ko}에게 몇 개를 줘야 할까?`, `${p.en} has ${pl(a, T[1])} and ${r.en} has ${b}. How many should ${p.en} give to ${r.en} so that they both have the same number?`), ok: u(x, '개', T[1]),
        bad: [[u(2 * x, '개', T[1]), L(`${2 * x}개를 주면 ${p.ko} ${b}개, ${r.ko} ${a}개로 뒤바뀌기만 해.`, `If ${p.en} gives ${2 * x}, they just swap: ${b} and ${a}.`)], [u(x + 1, '개', T[1]), L(`그러면 ${r.ko}이(가) 더 많아져.`, `Then ${r.en} would have more.`)], [u(x - 1, '개', T[1]), L(`아직 ${p.ko}이(가) 2개 더 많아.`, `${p.en} would still have 2 more.`)], [u(a + b, '개', T[1]), L('그건 둘을 합친 수야.', 'That is the total.')]],
        why: L(`${a} − ${x} = ${a - x}, ${b} + ${x} = ${b + x}. 둘 다 ${a - x}개로 같아져.`, `${a} − ${x} = ${a - x} and ${b} + ${x} = ${b + x}. Both have ${a - x}.`),
        steps: L([`차이: ${a} − ${b} = ${2 * x}개`, `차이의 반만 주면 돼: ${2 * x}의 반은 ${x}개`, `확인: ${a - x}개와 ${b + x}개`], [`Difference: ${a} − ${b} = ${2 * x}`, `Give half of it: half of ${2 * x} is ${x}`, `Check: ${a - x} and ${b + x}`]),
        hint: L('차이를 다 주면 어떻게 될까? 거꾸로 뒤바뀌어 버려!', 'What happens if you give the whole difference? They just swap!'),
        pic: { type: 'icons', rows: [{ e: T[2], n: a, t: L(`${p.ko} ${a}개`, `${p.en}: ${a}`) }, { e: T[2], n: b, t: L(`${r.ko} ${b}개`, `${r.en}: ${b}`) }] },
        viz: { type: 'tbar', rows: [{ t: p.m, parts: [{ n: b, t: b, c: 'b' }, { n: x, t: x, c: 'b' }, { n: x, t: `${x} →`, c: 'y', q: 1 }] }, { t: r.m, parts: [{ n: b, t: b, c: 'a' }, { n: x, t: `+${x}`, c: 'y', q: 1 }] }], cap: L(`${x}개를 옮기면 둘 다 ${b + x}개`, `Move ${x}: both have ${b + x}`) } });
    } },
  { id: 't_cuts', g: 2, t: L('자르기', 'Cutting'), idea: L('자르는 횟수는 도막 수보다 하나 적어.', 'You need one cut fewer than the number of pieces.'),
    gen() {
      const n = rand(4, 8), m = rand(2, 5), time = Math.random() < 0.6, W = pick([['통나무', 'log', '🪵'], ['빵', 'loaf of bread', '🥖'], ['리본', 'ribbon', '🎀']]);
      const c = n - 1, ans = time ? c * m : c, U = (v) => (time ? u(v, '분', 'minute') : u(v, '번', 'cut'));
      return mk({ d: { time },
        q: time ? L(`긴 ${W[0]} 하나를 ${n}도막으로 잘라. 한 번 자르는 데 ${m}분이 걸리면 모두 몇 분이 걸릴까?`, `You cut one long ${W[1]} into ${n} pieces. Each cut takes ${m} minutes. How many minutes do you need?`) : L(`긴 ${W[0]} 하나를 ${n}도막으로 나누려면 몇 번 잘라야 할까? (겹치지 않고 잘라.)`, `How many cuts do you need to cut one long ${W[1]} into ${n} pieces? (Do not fold or stack it.)`), ok: U(ans),
        bad: [[U(time ? n * m : n), L(`${n}번 자르면 ${n + 1}도막이 돼.`, `${n} cuts make ${n + 1} pieces.`)], [U(time ? (n + 1) * m : n + 1), L('자르는 자리는 도막 사이에만 있어.', 'Cuts are only between the pieces.')], [time ? U(c) : U(n - 2), time ? L(`${c}은(는) 자르는 횟수야. 한 번에 ${m}분씩 걸려.`, `${c} is the number of cuts. Each one takes ${m} minutes.`) : L(`${n - 2}번 자르면 ${n - 1}도막뿐이야.`, `${n - 2} cuts make only ${n - 1} pieces.`)], [time ? U(n + m) : U(2 * n), L('더하거나 두 배 하지 말고, 잘린 그림을 그려 세어 봐.', 'Do not just add or double. Draw the cuts and count.')]],
        why: L(`${n}도막 사이는 ${c}군데야.${time ? ` ${c} × ${m} = ${ans}분.` : ''}`, `There are ${c} places between ${n} pieces.${time ? ` ${c} × ${m} = ${ans} minutes.` : ''}`),
        steps: L(['한 번 자르면 2도막, 두 번 자르면 3도막', `${n}도막이면 ${n} − 1 = ${c}번`, ...(time ? [`${c}번 × ${m}분 = ${ans}분`] : [])], ['1 cut makes 2 pieces. 2 cuts make 3 pieces.', `${n} pieces need ${n} − 1 = ${c} cuts`, ...(time ? [`${c} cuts × ${m} minutes = ${ans} minutes`] : [])]),
        hint: L('작은 수로 먼저! 한 번 자르면 몇 도막이 될까?', 'Try a small number first. How many pieces do you get with 1 cut?'),
        pic: { type: 'trow', rows: [{ items: [W[2], '✂️', '→', L(`${n}도막`, `${n} pcs`)] }] }, viz: { type: 'tposts', n, cut: 1, num: 1 } });
    } },
  { id: 't_calendar', g: 2, t: L('요일 맞히기', 'Days of the week'), idea: L('7일마다 같은 요일이 돌아와. 7씩 덜어 내고 남은 만큼만 세면 돼.', 'The same day comes back every 7 days. Take away 7s and count what is left.'),
    gen() {
      const s = rand(0, 6), n = pick([8, 9, 10, 11, 12, 15, 16, 17, 20, 23, 30]), r = n % 7, e = (s + r) % 7, ans = L(`${WD[e]}요일`, WE[e]), D = (i) => L(`${WD[(i + 7) % 7]}요일`, WE[(i + 7) % 7]);
      return mk({ d: {},
        q: L(`오늘은 ${WD[s]}요일이야. 오늘부터 ${n}일 뒤는 무슨 요일일까?`, `Today is ${WE[s]}. What day will it be ${n} days from now?`), ok: ans,
        bad: [[D(e - 1), L('오늘을 1일째로 세었어. 내일이 1일 뒤야.', 'You counted today as 1. Tomorrow is 1 day from now.')], [D(e + 1), L('하루 더 갔어.', 'You went one day too far.')], [D(s), L('오늘과 같은 요일은 7일, 14일, 21일처럼 7씩 뛸 때만 와.', 'You get the same day only after 7, 14, 21… days.')], [D(e + 2), L('7씩 덜어 내고 남은 수를 다시 세어 봐.', 'Take away 7s and count the rest again.')], [D(e + 3), L('7씩 덜어 내고 남은 수를 다시 세어 봐.', 'Take away 7s and count the rest again.')]],
        why: L(`${n}일은 7일이 ${Math.floor(n / 7)}번 지나고 ${r}일 더. ${WD[s]}요일에서 ${r}일 가면 ${WD[e]}요일.`, `${n} days is ${pl(Math.floor(n / 7), 'week')} and ${pl(r, 'day')}. Count ${pl(r, 'more day')} from ${WE[s]}: ${WE[e]}.`),
        steps: L([`7일마다 같은 요일이니 ${n - r}일 뒤는 다시 ${WD[s]}요일`, `${n} − ${n - r} = ${r}일이 남아`, `${WD[s]}요일에서 ${r}칸 → ${WD[e]}요일`], [`After ${n - r} days it is ${WE[s]} again`, `${n} − ${n - r} = ${r} left`, `Count ${pl(r, 'more day')} from ${WE[s]} → ${WE[e]}`]),
        hint: L('7일 뒤는 무슨 요일일까? 오늘과 똑같아!', 'What day is it 7 days from now? The same as today!'),
        pic: { type: 'trow', rows: [{ items: L(WD, WE.map((d) => d.slice(0, 3))), hi: [s] }], cap: L(`오늘 = ${WD[s]}요일`, `Today = ${WE[s]}`) },
        viz: { type: 'trow', rows: [{ t: L(`${n - r}일 뒤부터 세기`, `Start from day ${n - r}`), items: range(0, r).map((i) => L(WD[(s + i) % 7], WE[(s + i) % 7].slice(0, 3))), hi: [r] }, { items: range(0, r).map((i) => n - r + i) }] } });
    } },
  { id: 't_mulrange', g: 2, t: L('조건에 맞는 수 (몇 배)', 'Which numbers fit?'), idea: L('몇 배 한 수를 차례로 적고, 사이에 들어오는 것만 골라. "10보다 크다"에는 10이 안 들어가.', 'List the multiples and pick what fits. "More than 10" does not include 10.'),
    gen() {
      const k = rand(3, 6), lo = 10 * rand(1, 4), hi = lo + pick([10, 10, 20]), xs = range(1, 60).filter((x) => k * x > lo && k * x < hi); if (xs.length < 2 || xs.length > 4) return null;
      const txt = (a) => (a.length ? a.join(', ') : null), cnt = Math.random() < 0.35, f = xs[0], l = xs[xs.length - 1], n = xs.length, incl = range(1, 60).filter((x) => k * x >= lo && k * x <= hi);
      const q = [L(`어떤 수를 ${k}배 하면 ${lo}보다 크고 ${hi}보다 작아.`, `When you multiply a number by ${k}, you get more than ${lo} and less than ${hi}.`)];
      const end = (x) => L(`${k} × ${x} = ${k * x}은(는) ${lo}보다 크고 ${hi}보다 작은 수가 아니야.`, `${k} × ${x} = ${k * x} is not between ${lo} and ${hi}.`);
      return mk({ d: {}, q: L(`${q[0].ko} 그런 수는 ${cnt ? '모두 몇 개일까?' : '무엇일까? 모두 찾아봐.'}`, `${q[0].en} ${cnt ? 'How many numbers work?' : 'Find all the numbers.'}`), ok: cnt ? L(`${n}개`, `${n}`) : txt(xs),
        bad: cnt ? [[L(`${n + 1}개`, `${n + 1}`), L('끝 수를 넣었는지 확인해 봐. 하나씩 곱해 봐!', 'Check the ends. Multiply one by one!')], [L(`${n - 1}개`, `${n - 1}`), L(`하나를 빠뜨렸어. ${txt(xs)}이(가) 모두 돼.`, `You missed one. ${txt(xs)} all work.`)], [L(`${hi - lo - 1}개`, `${hi - lo - 1}`), L(`그건 ${lo}와(과) ${hi} 사이에 있는 수의 개수야. ${k}배 한 수만 골라야 해.`, `That counts every number between ${lo} and ${hi}. Only multiples of ${k} count.`)], [L(`${n + 2}개`, `${n + 2}`), L('하나씩 곱해서 세어 봐.', 'Multiply and count one by one.')]]
          : [[txt(range(f - 1, l)), end(f - 1)], [txt(range(f, l + 1)), end(l + 1)], [n > 1 ? txt(xs.slice(0, -1)) : null, L(`${l}도 돼: ${k} × ${l} = ${k * l}.`, `${l} works too: ${k} × ${l} = ${k * l}.`)], [n > 1 ? txt(xs.slice(1)) : null, L(`${f}도 돼: ${k} × ${f} = ${k * f}.`, `${f} works too: ${k} × ${f} = ${k * f}.`)]],
        why: L(`${xs.map((x) => `${k}×${x}=${k * x}`).join(', ')}. 이 ${n}개만 ${lo}와(과) ${hi} 사이야.`, `${xs.map((x) => `${k}×${x}=${k * x}`).join(', ')}. Only these ${n} are between ${lo} and ${hi}.`),
        steps: L([`${k}배 한 수를 늘어놓아: ${range(f - 1, l + 1).map((x) => k * x).join(', ')}`, `${lo}보다 크고 ${hi}보다 작은 것: ${xs.map((x) => k * x).join(', ')}`, `${xs.map((x) => `${k} × ${x}`).join(', ')}이니까 ${txt(xs)}`], [`List the multiples of ${k}: ${range(f - 1, l + 1).map((x) => k * x).join(', ')}`, `More than ${lo} and less than ${hi}: ${xs.map((x) => k * x).join(', ')}`, `${xs.map((x) => `${k} × ${x}`).join(', ')}, so ${txt(xs)}`]),
        hint: L(`${k} × ${Math.max(1, f - 2)} = ${k * Math.max(1, f - 2)}에서 시작해 ${k}씩 더해 봐.${incl.length > n ? ` ${xs.length && incl[0] < f ? lo : hi}도 들어갈까?` : ''}`, `Start at ${k} × ${Math.max(1, f - 2)} = ${k * Math.max(1, f - 2)} and keep adding ${k}.${incl.length > n ? ` Does ${incl[0] < f ? lo : hi} count?` : ''}`),
        pic: { type: 'trow', rows: [{ items: [lo, '<', `${k} × ?`, '<', hi], hi: [2] }] }, viz: { type: 'table', head: L(['수', `${k}배`, '맞을까?'], ['number', `× ${k}`, 'fits?']), rows: range(f - 1, l + 1).map((x) => [x, k * x, xs.includes(x) ? '⭕' : '❌']) } });
    } },
  { id: 't_scale', g: 2, t: L('저울 바꾸기', 'Balance swaps'), idea: L('무게가 같은 것끼리는 바꿔 놓을 수 있어.', 'Things that weigh the same can be swapped.'),
    gen() {
      const [a, b, c] = some(FRUIT, 3), m = rand(2, 4), n = rand(2, 3), t = Math.random() < 0.35 ? 2 : 1, ans = t * m * n; if (ans > 12) return null;
      const N = (f, k) => f.e.repeat(k);
      return mk({ d: {},
        q: L(`${a.ko} 1개는 ${b.ko} ${m}개와 무게가 같고, ${b.ko} 1개는 ${c.ko} ${n}개와 무게가 같아. ${a.ko} ${t}개는 ${c.ko} 몇 개와 무게가 같을까?`, `1 ${a.en} weighs the same as ${pl(m, b.en)}. 1 ${b.en} weighs the same as ${pl(n, c.en)}. How many ${many(c.en)} weigh the same as ${pl(t, a.en)}?`), ok: u(ans, '개', c.en),
        bad: [[u(t * (m + n), '개', c.en), L(`더하는 게 아니야. ${b.ko} ${m}개를 하나하나 ${c.ko} ${n}개로 바꿔야 해.`, `Do not add. Swap each of the ${pl(m, b.en)} for ${pl(n, c.en)}.`)], [u(t * m, '개', c.en), L(`그건 ${b.ko}의 개수야.`, `That is the number of ${many(b.en)}.`)], [u(n, '개', c.en), L(`그건 ${b.ko} 하나와 같은 무게야.`, `That only matches 1 ${b.en}.`)], [u(ans + n, '개', c.en), L(`${b.ko}을(를) 하나 더 바꿨어.`, `You swapped one ${b.en} too many.`)], [u(ans - 1, '개', c.en), L('하나 모자라. 그림으로 세어 봐.', 'One short. Count in the picture.')]],
        why: L(`${a.ko} ${t}개 = ${b.ko} ${t * m}개. ${b.ko} 하나마다 ${c.ko} ${n}개니까 ${t * m} × ${n} = ${ans}개.`, `${pl(t, a.en)} = ${pl(t * m, b.en)}. Each ${b.en} is ${pl(n, c.en)}, so ${t * m} × ${n} = ${ans}.`),
        steps: L([`${a.ko} ${t}개를 ${b.ko} ${t * m}개로 바꿔`, `${b.ko} 하나를 ${c.ko} ${n}개로 바꿔`, `${t * m} × ${n} = ${ans}개`], [`Swap ${pl(t, a.en)} for ${pl(t * m, b.en)}`, `Swap each ${b.en} for ${pl(n, c.en)}`, `${t * m} × ${n} = ${ans}`]),
        hint: L(`먼저 ${a.ko}을(를) ${b.ko}(으)로 바꿔 놓아 봐.`, `First swap the ${a.en} for ${many(b.en)}.`),
        pic: { type: 'tscale', rows: [[a.e, N(b, m)], [b.e, N(c, n)], [N(a, t), '?']] }, viz: { type: 'tscale', rows: [[N(a, t), N(b, t * m)], [N(a, t), ans <= 8 ? N(c, ans) : `${c.e} × ${ans}`]] } });
    } },
  { id: 't_coins', g: 2, t: L('동전으로 내기', 'Paying with coins'), idea: L('큰 동전 개수를 정해 놓고 하나씩 줄여 가며 빠짐없이 세.', 'Fix the number of big coins, then go down one by one so you miss nothing.'),
    gen() {
      const [B, S] = pick([[500, 100], [100, 50], [50, 10]]), m = rand(2, 4), T = B * m + (B === 500 ? S * rand(0, 3) : 0), ways = range(0, Math.floor(T / B)).map((i) => [i, (T - i * B) / S]), n = ways.length;
      return mk({ d: {},
        q: L(`${B}원과 ${S}원 동전이 아주 많아. 이 동전으로 ${T}원을 딱 맞게 내는 방법은 모두 몇 가지일까? (한 가지 동전만 써도 돼.)`, `You have many ${B}-won and ${S}-won coins. In how many ways can you pay exactly ${T} won? (Using just one kind of coin is fine too.)`), ok: u(n, '가지', 'way'),
        bad: [[u(n - 1, '가지', 'way'), L(`한 가지를 빠뜨렸어. ${S}원짜리만 쓰는 방법도 있어!`, `You missed one. You can also use only ${S}-won coins!`)], [u(n - 2, '가지', 'way'), L('한 가지 동전만 쓰는 방법도 세어야 해.', 'Ways with only one kind of coin count too.')], [u(n + 1, '가지', 'way'), L('같은 방법을 두 번 셌어. 표로 적어 봐.', 'You counted one way twice. Make a table.')], [u(n + 2, '가지', 'way'), L('이렇게 많지 않아. 표로 적어 봐.', 'Not that many. Make a table.')]],
        why: L(`${B}원짜리를 ${ways.map((w) => w[0]).join(', ')}개 쓰는 방법, 모두 ${n}가지.`, `Use ${ways.map((w) => w[0]).join(', ')} of the ${B}-won coins: ${n} ways.`),
        steps: L([`${B}원짜리를 가장 많이 쓰면 ${n - 1}개`, '하나씩 줄이면서 나머지를 작은 동전으로 채워', `${n - 1}개부터 0개까지 → ${n}가지`], [`You can use at most ${n - 1} of the ${B}-won coins`, 'Go down one by one and fill in with small coins', `From ${n - 1} down to 0 → ${n} ways`]),
        hint: L(`${B}원짜리를 안 쓰는 방법도 있어. 표를 만들어 봐.`, `You can also use no ${B}-won coins. Make a table.`),
        pic: { type: 'scene', items: [{ e: '🪙', t: L(`${B}원`, `${B} won`) }, { e: '🪙', t: L(`${S}원`, `${S} won`), s: 0.8 }, { e: '🛒', t: L(`${T}원`, `${T} won`) }] }, viz: { type: 'table', head: L([`${B}원`, `${S}원`], [`${B} won`, `${S} won`]), rows: ways.slice().reverse().map((w) => w.map((x) => L(`${x}개`, `${x}`))) } });
    } },
  { id: 't_clothes', g: 2, t: L('짝짓는 방법의 수', 'How many outfits?'), idea: L('하나를 고를 때마다 나머지를 모두 짝지을 수 있어. 그래서 곱해.', 'For each choice, every partner is possible. So multiply.'),
    gen() {
      const a = rand(2, 4), b = rand(2, 4), p = pick(POKE), [X, Y] = pick([[['윗옷', 'shirt', '👕'], ['바지', 'pair of pants', '👖', 'pairs of pants']], [['모자', 'hat', '🧢'], ['신발', 'pair of shoes', '👟', 'pairs of shoes']], [['케이크', 'cake', '🍰'], ['음료', 'drink', '🥤']]]), en = (n, w) => `${n} different ${w[3] || many(w[1])}`;
      if (a === 2 && b === 2) return null;
      return mk({ d: {},
        q: L(`${p.ko}에게 서로 다른 ${X[0]} ${a}가지와 ${Y[0]} ${b}가지가 있어. ${X[0]} 하나와 ${Y[0]} 하나를 고르는 방법은 모두 몇 가지일까?`, `${p.en} has ${en(a, X)} and ${en(b, Y)}. In how many ways can ${p.en} pick one of each?`), ok: u(a * b, '가지', 'way'),
        bad: [[u(a + b, '가지', 'way'), L(`그건 물건의 수를 더한 거야. ${X[0]} 하나마다 ${Y[0]}을(를) ${b}가지 고를 수 있어.`, `That just adds them up. Each ${X[1]} can go with all ${en(b, Y)}.`)], [u(Math.max(a, b), '가지', 'way'), L('하나씩만 짝지으면 빠지는 짝이 생겨.', 'If you match them one to one, you miss many ways.')], [u(a * b - 1, '가지', 'way'), L('한 짝을 빠뜨렸어. 선으로 모두 이어 봐.', 'You missed one way. Draw all the lines.')], [u(a * b + a, '가지', 'way'), L('같은 짝을 여러 번 셌어.', 'You counted some ways more than once.')]],
        why: L(`${X[0]} ${a}가지마다 ${Y[0]} ${b}가지를 고를 수 있으니 ${a} × ${b} = ${a * b}가지.`, `Each ${X[1]} can go with all ${en(b, Y)}: ${a} × ${b} = ${a * b}.`),
        steps: L([`첫째 ${X[0]}에 ${Y[0]}을(를) 짝지으면 ${b}가지`, `${X[0]}이(가) ${a}가지니까 ${b}가지가 ${a}번`, `${a} × ${b} = ${a * b}가지`], [`The first ${X[1]} can go with ${en(b, Y)}: ${b} ways`, `There are ${en(a, X)}, so ${b} comes ${a} times`, `${a} × ${b} = ${a * b}`]),
        hint: L(`${X[0]} 하나를 먼저 정해 놓고 ${Y[0]}을(를) 바꿔 봐.`, 'Hold one choice still and change the other one.'),
        pic: { type: 'tpair', A: Array(a).fill(X[2]), B: Array(b).fill(Y[2]), lines: false }, viz: { type: 'tpair', A: Array(a).fill(X[2]), B: Array(b).fill(Y[2]) } });
    } },
  { id: 't_cards', g: 2, t: L('숫자 카드', 'Number cards'), idea: L('큰 수는 십의 자리부터 크게! 개수를 셀 때는 십의 자리를 하나 정해 놓고 빠짐없이 적어. 맨 앞에 0은 올 수 없어.', 'For a big number, make the tens digit big. To count them, fix the tens digit and list them all. 0 cannot go first.'),
    gen() {
      const c = some(range(1, 9), 2), cs = Math.random() < 0.7 ? shuffle([0, ...c]) : shuffle([...c, pick(range(1, 9).filter((x) => !c.includes(x)))]), all = [...new Set(cs.flatMap((a, i) => cs.filter((_, j) => j !== i).map((b) => (a ? a * 10 + b : 0))))].filter((x) => x).sort((a, b) => a - b), m = pick(['big', 'small', 'count']), n = all.length, z = cs.includes(0);
      if (m === 'small' && !z) return null;
      const ans = m === 'big' ? all[n - 1] : m === 'small' ? all[0] : n, s = cs.slice().sort((a, b) => a - b), F = m === 'count' ? (v) => L(`${v}개`, `${v}`) : (v) => v;
      return mk({ d: { cs },
        q: L(`숫자 카드 ${cs.join(', ')}이(가) 한 장씩 있어. 두 장을 골라 두 자리 수를 만들 때, ${m === 'big' ? '가장 큰 수는?' : m === 'small' ? '가장 작은 수는?' : '만들 수 있는 수는 모두 몇 개일까?'}`, `You have one card each of ${cs.join(', ')}. Pick two cards to make a two-digit number. ${m === 'big' ? 'What is the biggest one?' : m === 'small' ? 'What is the smallest one?' : 'How many different numbers can you make?'}`), ok: F(ans),
        bad: m === 'big' ? [[s[1] * 10 + s[2], L('십의 자리에 더 큰 수를 놓아야 해.', 'Put the bigger digit in the tens place.')], [s[2] * 11, L('같은 카드를 두 번 쓸 수는 없어.', 'You cannot use the same card twice.')], [s[2] * 10 + s[0], L('일의 자리에 더 큰 카드가 남아 있어.', 'There is a bigger card left for the ones place.')], [s[1] * 10 + s[0], L('가장 큰 카드를 안 썼어.', 'You did not use the biggest card.')]]
          : m === 'small' ? [[`0${s[1]}`, L('맨 앞이 0이면 두 자리 수가 아니야.', 'If 0 is first, it is not a two-digit number.')], [s[1] * 10 + s[2], L('일의 자리에 0을 놓으면 더 작아져.', 'Put 0 in the ones place to make it smaller.')], [s[1] * 11, L('같은 카드를 두 번 쓸 수는 없어.', 'You cannot use the same card twice.')], [s[2] * 10, L('십의 자리를 더 작게 할 수 있어.', 'You can make the tens digit smaller.')]]
            : [[F(z ? 6 : 3), z ? L('0이 맨 앞에 온 것까지 셌어.', 'You also counted numbers that start with 0.') : L('자리를 바꾼 수도 다른 수야. (12와 21)', 'Swapping the digits makes a new number. (12 and 21)')], [F(3), L('카드는 3장이지만 만드는 수는 더 많아.', 'There are 3 cards, but you can make more numbers.')], [F(9), L('같은 카드를 두 번 쓴 수는 빼야 해.', 'Leave out numbers that use one card twice.')], [F(n + 1), L('하나 더 셌어. 모두 적어 봐.', 'One too many. Write them all down.')], [F(n - 1), L('하나 빠졌어. 모두 적어 봐.', 'One is missing. Write them all down.')]],
        why: L(`만들 수 있는 수는 ${all.join(', ')}.${m === 'count' ? ` 모두 ${n}개.` : m === 'big' ? ` 가장 큰 수는 ${ans}.` : ` 가장 작은 수는 ${ans}.`}`, `The numbers you can make: ${all.join(', ')}.${m === 'count' ? ` That is ${n}.` : m === 'big' ? ` The biggest is ${ans}.` : ` The smallest is ${ans}.`}`),
        steps: L([`십의 자리 카드를 먼저 정해${z ? ' (0은 안 돼)' : ''}`, '남은 두 장 중에서 일의 자리를 골라', `모두 적으면 ${all.join(', ')}`], [`Pick the tens card first${z ? ' (not 0)' : ''}`, 'Pick the ones card from the two left', `All of them: ${all.join(', ')}`]),
        hint: z ? L('0은 맨 앞에 올 수 있을까?', 'Can 0 go first?') : L('십의 자리부터 정해 봐.', 'Choose the tens digit first.'),
        pic: { type: 'trow', rows: [{ items: cs }, { items: ['?', '?'] }] }, viz: { type: 'trow', rows: [{ items: all, hi: m === 'big' ? [n - 1] : m === 'small' ? [0] : [], wide: 6 }] } });
    } },
  { id: 't_switch', g: 2, t: L('켜고 끄기 (홀수와 짝수)', 'On and off (odd and even)'), idea: L('두 번 누르면 제자리! 짝수 번이면 처음 그대로, 홀수 번이면 반대야.', 'Two presses bring it back to how it was. Even: the same as at first. Odd: the opposite.'),
    gen() {
      const n = rand(11, 49), on = Math.random() < 0.5, odd = n % 2 === 1, res = on !== odd, w = (v) => (v ? ['켜져 있어', 'It is on'] : ['꺼져 있어', 'It is off']), R = (v, k, e) => L(`${w(v)[0]} (${k})`, `${w(v)[1]} (${e})`), O = ['홀수 번이니까', 'odd number'], E = ['짝수 번이니까', 'even number'], mine = odd ? O : E, other = odd ? E : O;
      return mk({ d: {},
        q: L(`전등이 지금 ${on ? '켜져' : '꺼져'} 있어. 누를 때마다 켜짐과 꺼짐이 바뀌어. ${n}번 누르면 어떻게 될까?`, `A lamp is ${on ? 'on' : 'off'} now. Each press turns it on or off. Is it on or off after ${n} presses?`), ok: R(res, ...mine),
        bad: [[R(!res, ...mine), L(`${n}은(는) ${odd ? '홀수' : '짝수'}가 맞아. 그런데 ${odd ? '1번만 눌러도 반대로 바뀌어.' : '2번 누르면 처음으로 돌아와.'}`, `Yes, ${n} is ${odd ? 'odd' : 'even'}. But ${odd ? '1 press already makes it the opposite.' : '2 presses bring it back to how it was.'}`)], [R(res, ...other), L(`${n}은(는) ${odd ? '홀수' : '짝수'}야.`, `${n} is ${odd ? 'odd' : 'even'}.`)], [R(!res, ...other), L(`${n}은(는) ${odd ? '홀수' : '짝수'}야. 둘씩 짝지어 봐.`, `${n} is ${odd ? 'odd' : 'even'}. Make pairs.`)]],
        why: L(`두 번마다 처음으로 돌아와. ${n}번은 ${odd ? `둘씩 짝짓고 1번이 남아 처음과 반대` : '둘씩 딱 짝지어져 처음 그대로'}야.`, `Every 2 presses bring it back to how it was. ${n} presses ${odd ? 'leave 1 over, so it is the opposite' : 'make pairs with none left, so it is the same as at first'}.`),
        steps: L([`1번: ${on ? '꺼짐' : '켜짐'}, 2번: ${on ? '켜짐' : '꺼짐'} → 두 번이면 처음 그대로`, `${n} = 2씩 ${Math.floor(n / 2)}묶음${odd ? '과 1' : ''}`, `그래서 ${w(res)[0]}`], [`1: ${on ? 'off' : 'on'}, 2: ${on ? 'on' : 'off'} → two presses change nothing`, `${n} = ${Math.floor(n / 2)} pairs${odd ? ' and 1 more' : ''}`, `So it is ${res ? 'on' : 'off'}`]),
        hint: L('1번, 2번, 3번, 4번 눌렀을 때를 차례로 적어 봐.', 'Write down what happens after 1, 2, 3 and 4 presses.'),
        pic: { type: 'trow', rows: [{ items: [on ? '💡' : '🌑', '👆', '?'] }], cap: L(`${n}번 누르기`, `${n} presses`) }, viz: { type: 'trow', rows: [{ items: range(0, 6).map((i) => ((i % 2 === 0) === on ? '💡' : '🌑')) }, { items: range(0, 6) }], cap: L('짝수 번이면 처음과 같아', 'Even number: same as at first') } });
    } },
  { id: 't_clues', g: 2, t: L('나는 누구일까? (수수께끼 수)', 'Mystery number'), idea: L('조건을 하나씩 써서 안 맞는 수를 지워 가.', 'Use the clues one at a time and cross out what does not fit.'),
    gen() {
      const lo = 10 * rand(1, 5), all = range(lo + 1, lo + 19), x = pick(all), dsum = (v) => Math.floor(v / 10) + (v % 10);
      const C = shuffle([{ f: (v) => v % 2 === x % 2, t: L(x % 2 ? '홀수야.' : '짝수야.', x % 2 ? 'It is odd.' : 'It is even.') }, { f: (v) => dsum(v) === dsum(x), t: L(`두 숫자를 더하면 ${dsum(x)}이야.`, `Its two digits add up to ${dsum(x)}.`) }, ...[3, 5].filter((k) => x % k === 0).map((k) => ({ f: (v) => v % k === 0, t: L(`${k}씩 뛰어 세면 나와.`, `You say it when you count by ${k}s.`) })), { f: (v) => (v % 10 > Math.floor(v / 10)) === (x % 10 > Math.floor(x / 10)), t: x % 10 > Math.floor(x / 10) ? L('일의 자리가 십의 자리보다 커.', 'The ones digit is bigger than the tens digit.') : L('일의 자리가 십의 자리보다 크지 않아.', 'The ones digit is not bigger than the tens digit.') }]);
      let left = all; const use = []; for (const c of C) { const n = left.filter(c.f); if (n.length < left.length) { use.push(c); left = n; } if (left.length === 1) break; }
      if (left.length !== 1 || use.length < 2) return null;
      const say = (v) => { const b = use.find((c) => !c.f(v)); return [v, L(`이 조건에 안 맞아: "${b.t.ko}"`, `This clue does not fit: "${b.t.en}"`)]; }, near = shuffle(all.filter((v) => v !== x)).sort((a, b) => use.filter((c) => c.f(b)).length - use.filter((c) => c.f(a)).length);
      return mk({ d: {}, q: L(`나는 ${lo}보다 크고 ${lo + 20}보다 작은 수야. ${use.map((c) => c.t.ko).join(' ')} 나는 누구일까?`, `I am more than ${lo} and less than ${lo + 20}. ${use.map((c) => c.t.en).join(' ')} What number am I?`), ok: x, bad: near.slice(0, 5).map(say),
        why: L(`${x}만 모든 조건에 맞아.`, `Only ${x} fits every clue.`), steps: L(use.map((c, i) => `${c.t.ko} → ${all.filter((v) => use.slice(0, i + 1).every((z) => z.f(v))).join(', ')}`), use.map((c, i) => `${c.t.en} → ${all.filter((v) => use.slice(0, i + 1).every((z) => z.f(v))).join(', ')}`)),
        hint: L('조건 하나에 맞는 수를 먼저 모두 적고, 다음 조건으로 지워 봐.', 'Write all the numbers that fit one clue. Then cross out with the next clue.'),
        pic: { type: 'trow', rows: [{ items: [lo, '<', '?', '<', lo + 20] }] }, viz: { type: 'trow', rows: [{ items: all, hi: [all.indexOf(x)], wide: 7 }] } });
    } },
];
