/* 사고력 문제 2: 초등 3~4학년쯤 — 표로 정리하고, 거꾸로 풀고, 따져 보기 */
import { L, mk, rand, pick, shuffle, some, POKE, FRUIT, pl, range } from './core.js';

const u = (n, ko, en) => (n == null || n < 0 ? null : L(`${n}${ko}`, pl(n, en)));
export const B = [
  { id: 't_trees', g: 3, t: L('나무 심기 (사이의 수)', 'Planting trees (gaps)'), idea: L('곧은 길은 나무가 사이보다 하나 많고, 둥근 길은 나무와 사이의 수가 같아.', 'On a straight road there is one more tree than gaps. Around a circle they are equal.'),
    gen() {
      const gap = pick([2, 3, 4, 5, 10]), k = rand(4, 9), ring = Math.random() < 0.4, len = gap * k, ans = ring ? k : k + 1, N = (v) => u(v, '그루', 'tree');
      return mk({ d: { ring },
        q: ring ? L(`둘레가 ${len}m인 둥근 연못 둘레에 ${gap}m마다 나무를 심어. 나무는 모두 몇 그루 필요할까?`, `The path around a round pond is ${len} m long. You plant a tree every ${gap} m. How many trees do you need?`) : L(`길이가 ${len}m인 곧은 길 한쪽에 처음부터 끝까지 ${gap}m마다 나무를 심어. 나무는 모두 몇 그루 필요할까?`, `A straight road is ${len} m long. You plant a tree every ${gap} m on one side, from one end to the other end. How many trees do you need?`), ok: N(ans),
        bad: [[N(ring ? k + 1 : k), ring ? L('둥근 길은 끝이 처음과 만나. 하나를 더하면 같은 자리에 두 그루가 돼.', 'On a circle the end meets the start. Adding 1 puts two trees in the same place.') : L(`${k}은(는) 나무 사이의 수야. 맨 처음 나무를 빠뜨렸어.`, `${k} is the number of gaps. You forgot the first tree.`)], [N(k - 1), ring ? L('한 자리가 비어. 작은 수로 그려 봐.', 'One place is left empty. Draw a small one.') : L('양쪽 끝에도 심어야 해.', 'Both ends need a tree too.')], [N(k + 2), L('너무 많아. 그림으로 세어 봐.', 'Too many. Draw it and count.')], [N(len), L(`1m마다가 아니라 ${gap}m마다 심어.`, `You plant every ${gap} m, not every 1 m.`)]],
        why: ring ? L(`${len} ÷ ${gap} = ${k}칸. 둥근 길은 칸의 수와 나무의 수가 같아서 ${k}그루.`, `${len} ÷ ${gap} = ${k} gaps. Around a circle, trees and gaps are equal: ${k}.`) : L(`${len} ÷ ${gap} = ${k}칸. 처음 나무 하나를 더해 ${k} + 1 = ${k + 1}그루.`, `${len} ÷ ${gap} = ${k} gaps. Add the first tree: ${k} + 1 = ${k + 1}.`),
        steps: L([`사이의 수: ${len} ÷ ${gap} = ${k}칸`, ring ? '둥근 길은 처음과 끝이 만나 → 더하지 않아' : '곧은 길은 맨 처음에도 한 그루 → 1을 더해', `나무: ${ans}그루`], [`Gaps: ${len} ÷ ${gap} = ${k}`, ring ? 'On a circle the start and the end meet → do not add' : 'On a straight road there is a tree at the start too → add 1', `Trees: ${ans}`]),
        hint: ring ? L('동그란 길에 나무 3그루만 그려 봐. 사이는 몇 칸일까?', 'Draw just 3 trees around a circle. How many gaps are there?') : L('곧은 길에 나무 3그루만 그려 봐. 사이는 몇 칸일까?', 'Draw just 3 trees in a line. How many gaps are there?'),
        pic: { type: 'trow', rows: [{ items: ['🌳', `${gap}m`, '🌳', `${gap}m`, '🌳', '…'] }], cap: ring ? L(`연못 한 바퀴 ${len}m`, `once around the pond: ${len} m`) : L(`곧은 길 ${len}m, 끝에도 나무`, `straight road ${len} m, a tree at each end`) }, viz: { type: 'tposts', n: ans, gap: ans <= 8 ? `${gap}m` : '', num: 1, ring } });
    } },
  { id: 't_stairs', g: 3, t: L('층 오르기', 'Climbing floors'), idea: L('1층에서 3층까지는 세 개 층이 아니라 두 개 층만 올라가.', 'From floor 1 to floor 3 you climb 2 floors, not 3.'),
    gen() {
      const p = pick(POKE), a = rand(3, 5), s = rand(4, 12), b = rand(a + 2, 11), t = s * (a - 1), ans = s * (b - 1), U = (v) => u(v, '초', 'second');
      return mk({ d: {},
        q: L(`${p.ko}이(가) 계단으로 1층에서 ${a}층까지 가는 데 ${t}초가 걸렸어. 같은 빠르기로 1층에서 ${b}층까지 가려면 몇 초가 걸릴까?`, `${p.en} takes ${t} seconds to climb from floor 1 to floor ${a}. At the same speed, how many seconds does it take from floor 1 to floor ${b}?`), ok: U(ans),
        bad: [[U(s * b), L(`1층에서 ${b}층까지는 ${b - 1}개 층만 올라가.`, `From floor 1 to floor ${b} you climb only ${b - 1} floors.`)], [U(t + s * (b - 1)), L('처음부터 다시 재는 거야. 앞의 시간을 더하지 마.', 'Start again from floor 1. Do not add the first time.')], [U(t + (b - a)), L('한 층 올라갈 때 1초가 아니야.', 'One floor takes more than 1 second.')], [U(s * (b - a)), L(`그건 ${a}층에서 ${b}층까지의 시간이야.`, `That is from floor ${a} to floor ${b}.`)], [U(s * (b - 2)), L('한 층을 덜 올라갔어.', 'You are one floor short.')]],
        why: L(`한 층에 ${t} ÷ ${a - 1} = ${s}초. ${b - 1}개 층을 올라가니 ${s} × ${b - 1} = ${ans}초.`, `One floor takes ${t} ÷ ${a - 1} = ${s} seconds. ${b - 1} floors take ${s} × ${b - 1} = ${ans} seconds.`),
        steps: L([`1층 → ${a}층: ${a - 1}개 층을 올라가`, `한 층: ${t} ÷ ${a - 1} = ${s}초`, `1층 → ${b}층: ${b - 1}개 층 × ${s}초 = ${ans}초`], [`Floor 1 → ${a}: climb ${a - 1} floors`, `One floor: ${t} ÷ ${a - 1} = ${s} seconds`, `Floor 1 → ${b}: ${b - 1} × ${s} = ${ans} seconds`]),
        hint: L('1층에서 2층까지는 몇 개 층을 올라간 걸까? 딱 한 개 층!', 'From floor 1 to floor 2, how many floors do you climb? Just one!'),
        pic: { type: 'tbar', rows: [{ t: `1→${a}`, parts: [{ n: a - 1, t: L(`${t}초`, `${t} s`), c: 'b' }] }, { t: `1→${b}`, parts: [{ n: b - 1, t: '?', c: 'y', q: 1 }] }] }, viz: { type: 'tbar', rows: [{ t: `1→${a}`, parts: range(2, a).map(() => ({ n: 1, t: s, c: 'b' })) }, { t: `1→${b}`, parts: range(2, b).map(() => ({ n: 1, t: s, c: 'y' })) }], cap: `${s} × ${b - 1} = ${ans}` } });
    } },
  { id: 't_truth', g: 3, t: L('참말과 거짓말', 'Truth and lies'), idea: L('"만약 이 친구가 했다면?" 하고 한 명씩 가정해서, 말이 조건에 맞는지 봐.', 'Say "What if this one did it?" Test each one and see if the clues fit.'),
    gen() {
      const P = some(POKE, 4), liar1 = Math.random() < 0.5, W = pick([['케이크를 먹은', 'ate the cake', '🍰'], ['화분을 깬', 'broke the flower pot', '🪴'], ['별을 숨긴', 'hid the star', '⭐']]);
      const mkS = (i) => { const j = pick([0, 1, 2, 3].filter((x) => x !== i)); return pick([{ ko: '"나는 안 했어."', en: '"I did not do it."', f: (c) => c !== i }, { ko: `"${P[j].ko}이(가) 했어."`, en: `"${P[j].en} did it."`, f: (c) => c === j }, { ko: `"${P[j].ko}은(는) 안 했어."`, en: `"${P[j].en} did not do it."`, f: (c) => c !== j }]); };
      const S = [0, 1, 2, 3].map(mkS), need = liar1 ? 3 : 1, T = (c) => S.filter((s) => s.f(c)).length, ok = [0, 1, 2, 3].filter((c) => T(c) === need); if (ok.length !== 1 || new Set(S.map((s) => s.ko)).size < 3) return null;
      const c = ok[0];
      return mk({ d: { S: S.map((s) => s.ko), names: P.map((p) => p.ko) },
        q: L(`넷 중 하나가 ${W[0]} 범인이야.\n${S.map((s, i) => `${P[i].ko}: ${s.ko}`).join('\n')}\n${liar1 ? '한 명만 거짓말을 했다면' : '한 명만 참말을 했다면'} 범인은 누구일까?`, `One of the four ${W[1]}.\n${S.map((s, i) => `${P[i].en}: ${s.en}`).join('\n')}\nOnly one of them is ${liar1 ? 'lying' : 'telling the truth'}. Who did it?`), ok: L(P[c].ko, P[c].en),
        bad: shuffle([0, 1, 2, 3].filter((x) => x !== c)).map((x) => [L(P[x].ko, P[x].en), L(`${P[x].ko}이(가) 범인이면 참말이 ${T(x)}개, 거짓말이 ${4 - T(x)}개가 돼.`, `If ${P[x].en} did it, ${T(x)} would be true and ${4 - T(x)} would be ${4 - T(x) === 1 ? 'a lie' : 'lies'}.`)]),
        why: L(`${P[c].ko}이(가) 범인일 때만 ${liar1 ? '거짓말이 딱 하나' : '참말이 딱 하나'}야.`, `There is exactly one ${liar1 ? 'lie' : 'true sentence'} only if ${P[c].en} did it.`),
        steps: L([0, 1, 2, 3].map((x) => `${P[x].ko}이(가) 범인이면 → 참말 ${T(x)}개 ${x === c ? '⭕' : '❌'}`), [0, 1, 2, 3].map((x) => `If ${P[x].en} did it → ${T(x)} true ${x === c ? '⭕' : '❌'}`)),
        hint: L(`한 명을 범인이라고 정해 보고, 네 명의 말이 참말인지 하나씩 따져 봐.`, 'Pretend one of them did it. Then check each of the four sentences.'),
        pic: { type: 'scene', items: [...P.map((p) => ({ e: p.m, t: L(p.ko, p.en) })), { e: W[2], t: '?' }] }, viz: { type: 'table', head: L(['범인이라면', ...P.map((p) => p.m)], ['If', ...P.map((p) => p.m)]), rows: P.map((p, x) => [p.m, ...S.map((s) => (s.f(x) ? '⭕' : '❌'))]), hi: c } });
    } },
  { id: 't_reverse', g: 3, t: L('거꾸로 풀기', 'Working backwards'), idea: L('끝에서부터 거꾸로! 먹은 것은 더하고, 반으로 줄인 것은 두 배로.', 'Start at the end and go back. Add what was eaten. Double what was halved.'),
    gen() {
      const p = pick(POKE), r = rand(2, 7), k = rand(1, 4), half = r + k, x = 2 * half, [f] = some(FRUIT, 1), U = (v) => u(v, '개', f.en);
      return mk({ d: {},
        q: L(`${p.ko}이(가) 가진 ${f.ko}의 반을 먹고, 또 ${k}개를 더 먹었더니 ${r}개가 남았어. 처음에는 몇 개였을까?`, `${p.en} ate half of the ${f.en === 'peach' ? 'peaches' : f.en === 'strawberry' ? 'strawberries' : f.en + 's'} and then ate ${k} more. Now ${r} ${r === 1 ? 'is' : 'are'} left. How many were there at first?`), ok: U(x),
        bad: [[U(2 * r + k), L(`순서가 바뀌었어. 나중에 먹은 ${k}개를 먼저 돌려놓고 두 배 해야 해.`, `Wrong order. First give back the last ${k}, then double.`)], [U(half), L('그건 반을 먹고 난 뒤의 개수야. 두 배를 해야 처음이야.', 'That is what was left after eating half. Double it.')], [U(2 * r), L(`더 먹은 ${k}개를 잊었어.`, `You forgot the ${k} more.`)], [U(r + 2 * k), L('반을 먹은 것을 되돌리려면 두 배를 해야 해.', 'To undo half, you must double.')], [U(x + 2), L('문제대로 해 봐. 남는 수가 달라.', 'Try the story with this number. A different number is left.')]],
        why: L(`${x}개의 반은 ${half}개, 거기서 ${k}개를 더 먹으면 ${r}개. 딱 맞아!`, `Half of ${x} is ${half}. Take away ${k} more and ${r} ${r === 1 ? 'is' : 'are'} left. It works!`),
        steps: L([`마지막에 ${r}개`, `더 먹은 ${k}개를 돌려놓으면 ${r} + ${k} = ${half}개`, `이것이 반이니까 두 배: ${half} × 2 = ${x}개`], [`At the end: ${r}`, `Give back the ${k} more: ${r} + ${k} = ${half}`, `That is half, so double it: ${half} × 2 = ${x}`]),
        hint: L('마지막 장면에서 영화를 거꾸로 돌려 봐!', 'Play the story backwards, like a film!'),
        pic: { type: 'trow', rows: [{ items: ['?', '½ 😋', `−${k}`, r], hi: [] }], cap: L('처음 → 반을 먹고 → 더 먹고 → 남은 것', 'start → ate half → ate more → left') }, viz: { type: 'tbar', rows: [{ parts: [{ n: half, t: L(`먹은 반 ${half}`, `half ${half}`), c: 'a' }, { n: k, t: k, c: 'y' }, { n: r, t: r, c: 'c' }] }], cap: L(`모두 ${x}개`, `${x} in all`) } });
    } },
  { id: 't_ages', g: 3, t: L('나이 문제', 'Age puzzles'), idea: L('해가 지나도 나이 차이는 그대로야. 둘의 나이 합은 1년에 2씩 늘어.', 'The age difference never changes. The sum grows by 2 every year.'),
    gen() {
      const a = rand(6, 11), b = a + rand(2, 6), n = rand(2, 8), S = a + b + 2 * n, U = (v) => (v > 0 ? L(`${v}년 뒤`, `in ${pl(v, 'year')}`) : null);
      return mk({ d: {},
        q: L(`지금 동생은 ${a}살, 형은 ${b}살이야. 둘의 나이를 더해서 ${S}살이 되는 것은 몇 년 뒤일까?`, `Two brothers are ${a} and ${b} years old now. In how many years will their ages add up to ${S}?`), ok: U(n),
        bad: [[U(2 * n), L('1년이 지나면 둘 다 한 살씩 먹어서 합은 2씩 늘어.', 'Each year both get 1 year older, so the sum grows by 2.')], [U(n + 1), L(`${n + 1}년 뒤에는 합이 ${S + 2}살이야.`, `In ${n + 1} years the sum is ${S + 2}.`)], [U(n - 1), L(`${n - 1}년 뒤에는 합이 ${S - 2}살이야.`, `In ${pl(n - 1, 'year')} the sum is ${S - 2}.`)], [U(S - b), L('형의 나이만 뺐어. 둘의 나이를 모두 생각해.', 'You only took away one age. Think about both brothers.')]],
        why: L(`${n}년 뒤 ${a + n}살과 ${b + n}살, 더하면 ${S}살.`, `In ${n} years they are ${a + n} and ${b + n}. Together that is ${S}.`),
        steps: L([`지금 합: ${a} + ${b} = ${a + b}`, `${S}까지 ${S - a - b}이(가) 모자라`, `1년에 2씩 늘어: ${S - a - b} ÷ 2 = ${n}년`], [`Sum now: ${a} + ${b} = ${a + b}`, `You need ${S - a - b} more to reach ${S}`, `It grows by 2 a year: ${S - a - b} ÷ 2 = ${n}`]),
        hint: L('1년 뒤에는 나이 합이 얼마나 늘어날까?', 'How much does the sum grow in 1 year?'),
        pic: { type: 'scene', items: [{ e: '👦', t: L(`동생 ${a}살`, `${a} years old`), s: 0.8 }, { e: '🧑', t: L(`형 ${b}살`, `${b} years old`) }], cap: L(`합이 ${S}살이 되려면?`, `When is the sum ${S}?`) }, viz: { type: 'table', head: L(['몇 년 뒤', '동생', '형', '합'], ['years', 'younger', 'older', 'sum']), rows: [0, 1, 2, ...(n > 3 ? [n - 1] : []), n].filter((x, i, z) => z.indexOf(x) === i).map((i) => [i, a + i, b + i, a + b + 2 * i]), hi: n > 3 ? 4 : n === 3 ? 3 : 2 } });
    } },
  { id: 't_legs', g: 3, t: L('다리와 바퀴 세기', 'Legs and wheels'), idea: L('모두 다리(바퀴)가 적은 쪽이라고 치고, 모자란 만큼 하나씩 바꿔.', 'Pretend they are all the kind with fewer legs (or wheels). Then swap one by one until the number is right.'),
    gen() {
      const V = pick([[['닭', 'chicken', '🐔', 2], ['토끼', 'rabbit', '🐰', 4], '마리', '다리', 'legs', 'animals'], [['자전거', 'bicycle', '🚲', 2], ['자동차', 'car', '🚗', 4], '대', '바퀴', 'wheels', 'bicycles and cars'], [['세발자전거', 'tricycle', '🛺', 3], ['자동차', 'car', '🚗', 4], '대', '바퀴', 'wheels', 'tricycles and cars']]), [P, Q, c, w, we, ae] = V, x = rand(2, 6), y = rand(2, 6), N = x + y, T = x * P[3] + y * Q[3], U = (v) => (v > 0 && v <= N + 3 ? L(`${v}${c}`, pl(v, Q[1])) : null), g = Q[3] - P[3];
      return mk({ d: { p: P[3], q: Q[3] },
        q: L(`${P[0]}(${w} ${P[3]}개)과 ${Q[0]}(${w} ${Q[3]}개)가 모두 ${N}${c} 있어. ${w}를 세어 보니 ${T}개야. ${Q[0]}은(는) 몇 ${c}일까?`.replace('개)과', P[0] === '닭' ? '개)과' : '개)와'), `There are ${N} ${ae} in all. A ${P[1]} has ${P[3]} ${we} and a ${Q[1]} has ${Q[3]} ${we}. There are ${T} ${we} in all. How many ${Q[1]}s are there?`), ok: U(y),
        bad: [[x !== y ? U(x) : null, L(`그건 ${P[0]}의 수야.`, `That is the number of ${P[1]}s.`)], [U(y + 1), L(`그러면 ${w}가 ${T + g}개가 돼.`, `Then there would be ${T + g} ${we}.`)], [U(y - 1), L(`그러면 ${w}가 ${T - g}개뿐이야.`, `Then there would be only ${T - g} ${we}.`)], [U(y + 2), L(`그러면 ${w}가 ${T + 2 * g}개가 돼.`, `Then there would be ${T + 2 * g} ${we}.`)], [U(y - 2), L(`그러면 ${w}가 ${T - 2 * g}개뿐이야.`, `Then there would be only ${T - 2 * g} ${we}.`)]],
        why: L(`${P[0]} ${x}${c}와 ${Q[0]} ${y}${c}: ${P[3]}×${x} + ${Q[3]}×${y} = ${T}개. 딱 맞아.`, `${pl(x, P[1])} and ${pl(y, Q[1])}: ${P[3]}×${x} + ${Q[3]}×${y} = ${T}. It fits.`),
        steps: L([`모두 ${P[0]}(이)라면 ${w}는 ${N} × ${P[3]} = ${N * P[3]}개`.replace('(이)라면', '만 있다면'), `진짜는 ${T}개니까 ${T - N * P[3]}개가 모자라`, `하나를 ${Q[0]}(으)로 바꾸면 ${g}개 늘어 → ${T - N * P[3]} ÷ ${g} = ${y}${c}`], [`If all were ${P[1]}s: ${N} × ${P[3]} = ${N * P[3]} ${we}`, `There are really ${T}, so ${T - N * P[3]} are missing`, `Each swap to a ${Q[1]} adds ${g} → ${T - N * P[3]} ÷ ${g} = ${y}`]),
        hint: L(`모두 ${P[0]}만 있다고 치면 ${w}는 몇 개일까?`, `Pretend they are all ${P[1]}s. How many ${we} would there be?`),
        pic: { type: 'scene', items: [{ e: P[2], t: L(`${w} ${P[3]}개`, `${P[3]} ${we}`) }, { e: Q[2], t: L(`${w} ${Q[3]}개`, `${Q[3]} ${we}`) }], cap: L(`모두 ${N}${c}, ${w} ${T}개`, `${N} in all, ${T} ${we}`) }, viz: { type: 'trow', rows: [{ items: [...Array(x).fill(P[2]), ...Array(y).fill(Q[2])], wide: 6 }], cap: `${P[3]}×${x} + ${Q[3]}×${y} = ${T}` } });
    } },
  { id: 't_shake', g: 3, t: L('서로 한 번씩', 'Everyone meets once'), idea: L('한 명씩 차례로 세면, 앞에서 이미 센 것은 빼게 돼.', 'Count one person at a time. Leave out the ones you already counted.'),
    gen() {
      const n = rand(4, 7), P = some(POKE, n), [ko, en, v, ve] = pick([['악수를 해', 'shakes hands with', '번', 'handshake'], ['시합을 해', 'plays', '번', 'game']]), ans = n * (n - 1) / 2, sum = range(1, n - 1).reverse().join(' + '), U = (x) => u(x, v, ve);
      return mk({ d: {},
        q: L(`포켓몬 ${n}마리가 서로 빠짐없이 한 번씩 ${ko}. 모두 몇 번일까?`, `There are ${n} Pokémon. Each one ${en} every other one exactly once. How many ${ve}s are there in all?`), ok: U(ans),
        bad: [[U(n * (n - 1)), L('둘이 한 번 한 것을 두 번 셌어. 반으로 나눠야 해.', 'You counted each pair twice. Take half.')], [U(n), L('옆 친구하고만 한 거야. 모두와 해야 해.', 'That is only with the one next to you. Everyone meets everyone.')], [U(n - 1), L('그건 한 마리가 하는 횟수야.', 'That is for just one Pokémon.')], [U(n * n), L('자기 자신과는 할 수 없어.', 'You cannot do it with yourself.')]],
        why: L(`${sum} = ${ans}번.`, `${sum} = ${ans}.`),
        steps: L([`첫째는 나머지 ${n - 1}마리와`, `둘째는 첫째와 이미 했으니 ${n - 2}마리와… 하나씩 줄어`, `${sum} = ${ans}번`], [`The first one meets ${n - 1} others`, `The second already met the first, so ${n - 2} more… one fewer each time`, `${sum} = ${ans}`]),
        hint: L('점을 찍고 선으로 이어 봐. 선 하나가 한 번이야.', 'Draw dots and join them with lines. Each line is one.'),
        pic: { type: 'tnet', items: P.map((p) => p.m), lines: false }, viz: { type: 'tnet', items: P.map((p) => p.m) } });
    } },
  { id: 't_venn', g: 3, t: L('겹치는 모둠', 'Overlapping groups'), idea: L('둘 다 좋아하는 사람은 두 번 세어졌으니 한 번 빼.', 'People in both groups are counted twice, so take them away once.'),
    gen() {
      const both = rand(2, 6), a = both + rand(2, 8), b = both + rand(2, 8), out = pick([0, 0, 1, 2, 3]), N = a + b - both + out, [X, Y] = pick([[['축구', 'soccer', '⚽'], ['수영', 'swimming', '🏊']], [['강아지', 'dogs', '🐶'], ['고양이', 'cats', '🐱']], [['그리기', 'drawing', '🎨'], ['노래', 'singing', '🎤']]]), mode = out ? 'out' : pick(['both', 'all']), ans = mode === 'out' ? out : mode === 'both' ? both : N, U = (v) => (v >= 0 ? L(`${v}명`, pl(v, 'child')) : null);
      const A = L(`${X[0]}을(를) 좋아하는 아이는 ${a}명, ${Y[0]}을(를) 좋아하는 아이는 ${b}명`, `${a} children like ${X[1]} and ${b} like ${Y[1]}`);
      return mk({ d: { mode },
        q: mode === 'both' ? L(`${N}명이 ${X[0]}이나 ${Y[0]} 가운데 적어도 하나를 좋아해. ${A.ko}이야. 둘 다 좋아하는 아이는 몇 명일까?`.replace('축구이나', '축구나').replace('그리기이나', '그리기나').replace('강아지이나', '강아지나'), `There are ${N} children. Each likes ${X[1]} or ${Y[1]} or both. ${A.en}. How many like both?`)
          : mode === 'all' ? L(`${A.ko}이고, 둘 다 좋아하는 아이는 ${both}명이야. 하나라도 좋아하는 아이는 모두 몇 명일까?`, `${A.en}. ${both} of them like both. How many children like at least one?`)
            : L(`${N}명 가운데 ${A.ko}이고, 둘 다 좋아하는 아이는 ${both}명이야. 둘 다 안 좋아하는 아이는 몇 명일까?`, `There are ${N} children. ${A.en}. ${both} like both. How many like neither?`), ok: U(ans),
        bad: mode === 'both' ? [[U(a - both), L(`그건 ${X[0]}만 좋아하는 아이야.`, `Those children like only ${X[1]}.`)], [U(b - both), L(`그건 ${Y[0]}만 좋아하는 아이야.`, `Those children like only ${Y[1]}.`)], [U(Math.abs(a - b)), L('두 수의 차이는 겹친 수가 아니야.', 'The difference is not the overlap.')], [U(both + 1), L('겹친 만큼 빼서 전체 수가 되는지 확인해 봐.', 'Take away the overlap and check the total.')], [U(both + 2), L('겹친 만큼 빼서 전체 수가 되는지 확인해 봐.', 'Take away the overlap and check the total.')]]
          : mode === 'all' ? [[U(a + b), L(`둘 다 좋아하는 ${both}명을 두 번 셌어.`, `You counted the ${both} in both groups twice.`)], [U(a + b + both), L('겹친 만큼 더하는 게 아니라 빼야 해.', 'Take away the overlap. Do not add it.')], [U(a + b - 2 * both), L('둘 다 좋아하는 아이를 아예 빼 버렸어.', 'You left out the children who like both.')], [U(N + 1), L('그림에 수를 넣어 더해 봐.', 'Put the numbers in the picture and add.')]]
            : [[U(Math.abs(N - a - b)), L('둘 다 좋아하는 아이를 두 번 셌어.', 'You counted the children in both groups twice.')], [U(both), L('그건 둘 다 좋아하는 아이야.', 'Those children like both.')], [U(N - a), L(`그건 ${X[0]}을(를) 안 좋아하는 아이야. ${Y[0]}을(를) 좋아할 수도 있어.`, `Those do not like ${X[1]}, but they may like ${Y[1]}.`)], [U(N - b), L(`그건 ${Y[0]}을(를) 안 좋아하는 아이야. ${X[0]}을(를) 좋아할 수도 있어.`, `Those do not like ${Y[1]}, but they may like ${X[1]}.`)], [U(out + 1), L('그림에 수를 넣어 다시 빼 봐.', 'Put the numbers in the picture and subtract again.')]],
        why: mode === 'both' ? L(`${a} + ${b} = ${a + b}은(는) ${N}보다 ${both}이(가) 많아. 두 번 센 ${both}명이 둘 다 좋아하는 아이야.`, `${a} + ${b} = ${a + b} is ${both} more than ${N}. Those ${both} were counted twice: they like both.`) : L(`${a} + ${b} − ${both} = ${a + b - both}명이 하나라도 좋아해.${out ? ` ${N} − ${a + b - both} = ${out}명.` : ''}`, `${a} + ${b} − ${both} = ${a + b - both} like at least one.${out ? ` ${N} − ${a + b - both} = ${out}.` : ''}`),
        steps: L([`그냥 더하면 ${a} + ${b} = ${a + b}`, '가운데 겹친 아이는 두 번 세어졌어', mode === 'both' ? `${a + b} − ${N} = ${both}명` : mode === 'all' ? `${a + b} − ${both} = ${N}명` : `${a + b} − ${both} = ${a + b - both}, ${N} − ${a + b - both} = ${out}명`], [`Just add: ${a} + ${b} = ${a + b}`, 'The children in the middle are counted twice', mode === 'both' ? `${a + b} − ${N} = ${both}` : mode === 'all' ? `${a + b} − ${both} = ${N}` : `${a + b} − ${both} = ${a + b - both}, ${N} − ${a + b - both} = ${out}`]),
        hint: L('동그라미 두 개를 겹쳐 그려 봐. 가운데에는 누가 들어갈까?', 'Draw two circles that overlap. Who goes in the middle?'),
        pic: { type: 'tvenn', a: `${X[2]} ${a}`, b: `${Y[2]} ${b}`, m: mode === 'both' ? '?' : both, out: mode === 'out' ? '?' : '', all: mode === 'all' ? null : L(`모두 ${N}명`, `${N} in all`) }, viz: { type: 'tvenn', a: `${X[2]} ${a}`, b: `${Y[2]} ${b}`, l: a - both, m: both, r: b - both, out: out || '', all: L(`모두 ${N}명`, `${N} in all`) } });
    } },
  { id: 't_sticks', g: 3, t: L('성냥개비 규칙', 'Matchstick patterns'), idea: L('처음 하나만 다 놓고, 그다음부터는 붙은 변을 같이 써.', 'The first shape needs all its sides. The next ones share a side.'),
    gen() {
      const tri = Math.random() < 0.5, s = tri ? 3 : 4, n = rand(5, 12), ad = s - 1, ans = s + ad * (n - 1), name = tri ? ['세모', 'triangle'] : ['네모', 'square'], U = (v) => u(v, '개', 'stick');
      return mk({ d: { s },
        q: L(`성냥개비로 ${name[0]}를 옆으로 이어 붙여 만들어. 붙은 변은 같이 써. ${name[0]} ${n}개를 만들려면 성냥개비가 몇 개 필요할까?`, `You make ${name[1]}s in a row with sticks. ${name[1][0].toUpperCase() + name[1].slice(1)}s next to each other share a side. How many sticks do you need for ${n} ${name[1]}s?`), ok: U(ans),
        bad: [[U(s * n), L('붙은 변을 두 번 셌어. 그 변은 같이 써.', 'You counted the shared sides twice.')], [U(ad * n), L('맨 처음 하나를 닫는 변을 빠뜨렸어.', 'You forgot one side of the first shape.')], [U(ans + ad), L(`${n + 1}개를 만들 때의 수야.`, `That is for ${n + 1} shapes.`)], [U(ans - ad), L(`${n - 1}개를 만들 때의 수야.`, `That is for ${n - 1} shapes.`)]],
        why: L(`처음 ${s}개, 그다음부터 하나 늘 때마다 ${ad}개: ${s} + ${ad} × ${n - 1} = ${ans}개.`, `${s} for the first, then ${ad} for each new one: ${s} + ${ad} × ${n - 1} = ${ans}.`),
        steps: L([`${name[0]} 1개: 성냥 ${s}개, 2개: 성냥 ${s + ad}개, 3개: 성냥 ${s + 2 * ad}개 → ${ad}개씩 늘어`, `첫 ${name[0]} 뒤로 ${name[0]} ${n - 1}개를 더 붙여`, `${s} + ${ad} × ${n - 1} = ${ans}개`], [`1 ${name[1]}: ${s} sticks, 2: ${s + ad} sticks, 3: ${s + 2 * ad} sticks → ${ad} more each time`, `After the first ${name[1]}, add ${n - 1} more`, `${s} + ${ad} × ${n - 1} = ${ans}`]),
        hint: L('1개, 2개, 3개일 때를 세어 보고 몇 개씩 느는지 봐.', 'Count for 1, 2 and 3 shapes. How many more each time?'),
        pic: { type: 'tsticks', n: 3, tri }, viz: { type: 'tsticks', n: 5, tri, color: 1 } });
    } },
  { id: 't_snail', g: 3, t: L('우물 속 달팽이', 'The snail in the well'), idea: L('마지막 날은 꼭대기에 닿으면 끝! 그날 밤에는 미끄러지지 않아.', 'On the last day the snail is out. It does not slip back that night.'),
    gen() {
      const up = rand(3, 5), dn = rand(1, up - 1), net = up - dn, n = rand(3, 7), lo = up + net * (n - 2) + 1, H = Math.min(rand(lo, lo + net - 1), 20); let m = 0, day = 0; while (m < H) { day++; m += up; if (m < H) m -= dn; }
      const naive = Math.ceil(H / net); if (day < 3 || naive === day) return null; const U = (v) => u(v, '일', 'day');
      return mk({ d: {},
        q: L(`달팽이가 깊이 ${H}m 우물 바닥에 있어. 낮에는 ${up}m 올라가고 밤에는 ${dn}m 미끄러져. 며칠째 낮에 밖으로 나올까?`, `A snail is at the bottom of a well ${H} m deep. It climbs ${up} m each day and slips back ${dn} m each night. On which day does it get out?`), ok: L(`${day}일째`, `day ${day}`),
        bad: [[L(`${naive}일째`, `day ${naive}`), L(`${H} ÷ ${net}${H % net ? '을 해서 하루를 더했' : '(으)로 생각했'}구나. 마지막 날은 나오면 끝이라 미끄러지지 않아.`, `You did ${H} ÷ ${net}${H % net ? ' and rounded up' : ''}. But on the last day it gets out and does not slip.`)], [L(`${day + 1}일째`, `day ${day + 1}`), L(`${day}일째 낮에 이미 나왔어.`, `It is already out on day ${day}.`)], [day > 1 ? L(`${day - 1}일째`, `day ${day - 1}`) : null, L(`${day - 1}일째 낮에는 ${net * (day - 2) + up}m까지만 올라가.`, `On day ${day - 1} it only reaches ${net * (day - 2) + up} m.`)], [L(`${day + 2}일째`, `day ${day + 2}`), L('하루하루 그림으로 그려 봐.', 'Draw it day by day.')], [L(`${H}일째`, `day ${H}`), L('하루에 1m씩 가는 게 아니야.', 'It does not go 1 m a day.')]],
        why: L(`${day - 1}일이 지난 아침에는 ${net * (day - 1)}m. 그날 낮에 ${up}m를 더 올라가면 ${net * (day - 1) + up}m라서 밖이야!`, `After ${day - 1} days it is at ${net * (day - 1)} m. Then it climbs ${up} m to ${net * (day - 1) + up} m, and it is out!`),
        steps: L([`하루 밤낮에 ${up} − ${dn} = ${net}m씩 올라가`, `마지막 날은 ${up}m를 한 번에: ${H} − ${up} = ${H - up}m까지만 먼저 가면 돼`, `${H - up}m 이상 가는 데 ${day - 1}일 → 그다음 날, ${day}일째`], [`In one day and night it gains ${up} − ${dn} = ${net} m`, `On the last day it climbs ${up} m, so first it must reach ${H} − ${up} = ${H - up} m`, `That takes ${day - 1} days → it gets out on day ${day}`]),
        hint: L('하루씩 직접 그려 봐. 꼭대기에 닿은 날 밤에도 미끄러질까?', 'Draw each day. Does it slip after it gets out?'),
        pic: { type: 'twell', h: H, up, down: dn }, viz: { type: 'twell', h: H, up, down: dn, days: day } });
    } },
  { id: 't_seq', g: 3, t: L('수의 규칙', 'Number patterns'), idea: L('이웃한 두 수의 차이를 적어 보면 숨은 규칙이 보여.', 'Write the differences between neighbours. The hidden rule appears.'),
    gen() {
      const t = pick(['grow', 'fib', 'double', 'two']), s = rand(1, 5), xs = [s]; let k = rand(1, 3), a = rand(2, 5), b = rand(1, 3);
      if (t === 'grow') for (let i = 0; i < 6; i++) xs.push(xs[i] + k + i); else if (t === 'fib') { xs.push(s + rand(1, 3)); for (let i = 0; i < 5; i++) xs.push(xs[i] + xs[i + 1]); } else if (t === 'double') for (let i = 0; i < 5; i++) xs.push(xs[i] * 2); else { if (a === b) a++; for (let i = 0; i < 7; i++) xs.push(xs[i] + (i % 2 ? b : a)); }
      const n = xs.length - 1, ans = xs[n], last = xs[n - 1], ld = last - xs[n - 2], sh = xs.slice(0, n), df = xs.slice(1).map((x, i) => x - xs[i]);
      const R = { grow: L('늘어나는 수가 1씩 커져', 'the jump gets 1 bigger each time'), fib: L('앞의 두 수를 더하면 다음 수', 'add the last two numbers to get the next'), double: L('앞의 수의 두 배', 'each number is double the one before'), two: L(`${a}, ${b}을(를) 번갈아 더해`, `add ${a}, then ${b}, again and again`) }[t];
      return mk({ d: { t }, q: L(`규칙을 찾아봐. ${sh.join(', ')}, 다음에 올 수는?`, `Find the rule. ${sh.join(', ')}, … What comes next?`), ok: ans,
        bad: [[last + ld, L(`바로 앞과 똑같이 ${ld}을(를) 더했어. 늘어나는 수가 늘 같은지 봐.`, `You added ${ld} again. Is the jump always the same?`)], [last + 1, L('1씩 커지는 규칙이 아니야.', 'It does not go up by 1.')], [ans + 1, L('거의 다 왔어! 차이를 다시 적어 봐.', 'Almost! Write the differences again.')], [ans - 1, L('거의 다 왔어! 차이를 다시 적어 봐.', 'Almost! Write the differences again.')], [ans + 2, L('차이를 다시 적어 봐.', 'Write the differences again.')]],
        why: L(`규칙: ${R.ko}. 그래서 ${t === 'fib' ? `${xs[n - 2]} + ${last}` : t === 'double' ? `${last} × 2` : `${last} + ${df[n - 1]}`} = ${ans}.`, `Rule: ${R.en}. So ${t === 'fib' ? `${xs[n - 2]} + ${last}` : t === 'double' ? `${last} × 2` : `${last} + ${df[n - 1]}`} = ${ans}.`),
        steps: L([`이웃한 수의 차이: ${df.slice(0, n - 1).join(', ')}`, `규칙: ${R.ko}`, `다음 수: ${ans}`], [`Differences: ${df.slice(0, n - 1).join(', ')}`, `Rule: ${R.en}`, `Next: ${ans}`]),
        hint: L('수와 수 사이에 얼마나 늘었는지 적어 봐.', 'Write how much it grows between the numbers.'),
        pic: { type: 'trow', rows: [{ items: [...sh, '?'], wide: 8 }] }, viz: { type: 'trow', rows: [{ items: xs, hi: [n], wide: 8 }, { t: L('늘어난 수', 'how much it grows'), items: df.map((x) => `+${x}`), hi: [n - 1] }] } });
    } },
  { id: 't_magic', g: 3, t: L('마방진', 'Magic square'), idea: L('수가 다 찬 줄에서 합을 먼저 알아내고, 한 칸만 빈 줄을 채워.', 'Find the sum from a full line first. Then fill a line with just one gap.'),
    gen() {
      let m = [[2, 7, 6], [9, 5, 1], [4, 3, 8]]; const turn = (x) => x[0].map((_, j) => x.map((r) => r[j]).reverse()); for (let i = rand(0, 3); i--;) m = turn(m); if (Math.random() < 0.5) m = m.map((r) => r.slice().reverse());
      const k = rand(0, 4); m = m.map((r) => r.map((v) => v + k)); const S = 15 + 3 * k, hi = [rand(0, 2), rand(0, 2)], ans = m[hi[0]][hi[1]], full = (hi[0] + rand(1, 2)) % 3, row = Math.random() < 0.5;
      const cells = m.map((r, i) => r.map((v, j) => (i === hi[0] && j === hi[1] ? '?' : i === full || (row ? i === hi[0] : j === hi[1]) ? v : ''))), ln = (row ? m[hi[0]].filter((_, j) => j !== hi[1]) : m.map((r) => r[hi[1]]).filter((_, i) => i !== hi[0])), f = m[full];
      return mk({ d: { cells }, q: L('가로, 세로, 대각선 어느 줄이든 세 수의 합이 같아. ?에 들어갈 수는?', 'Every row, column and diagonal has the same sum. What number goes in the ? box?'), ok: ans,
        bad: [[S, L(`${S}은(는) 세 수의 합이야.`, `${S} is the sum of three numbers.`)], [ln[0] + ln[1], L(`그건 두 수의 합이야. ${S}에서 빼야 해.`, `That is the sum of two numbers. Take it away from ${S}.`)], [ans + 1, L(`그러면 합이 ${S + 1}이 돼.`, `Then the sum is ${S + 1}.`)], [ans - 1, L(`그러면 합이 ${S - 1}이 돼.`, `Then the sum is ${S - 1}.`)], [ans + 2, L(`그러면 합이 ${S + 2}이 돼.`, `Then the sum is ${S + 2}.`)]],
        why: L(`꽉 찬 줄의 합은 ${f.join(' + ')} = ${S}. 그래서 ${S} − ${ln[0]} − ${ln[1]} = ${ans}.`, `The full line adds up to ${f.join(' + ')} = ${S}. So ${S} − ${ln[0]} − ${ln[1]} = ${ans}.`),
        steps: L([`꽉 찬 줄: ${f.join(' + ')} = ${S}`, `?가 있는 줄: ${ln[0]} + ${ln[1]} + ? = ${S}`, `? = ${S} − ${ln[0] + ln[1]} = ${ans}`], [`Full line: ${f.join(' + ')} = ${S}`, `The line with ?: ${ln[0]} + ${ln[1]} + ? = ${S}`, `? = ${S} − ${ln[0] + ln[1]} = ${ans}`]),
        hint: L('세 칸이 모두 찬 줄을 찾아 먼저 더해 봐.', 'Find a line with all three numbers and add them.'), pic: { type: 'tgrid', cells }, viz: { type: 'tgrid', cells: m, hi, cap: L(`어느 줄이나 합은 ${S}`, `Every line adds up to ${S}`) } });
    } },
  { id: 't_sock', g: 4, t: L('꼭 나오게 하려면? (서랍 문제)', 'How many to be sure?'), idea: L('운이 가장 나쁠 때를 생각해. 색마다 딱 하나씩 모자라게 나온 다음, 하나만 더!', 'Think of the worst luck: every colour is just one short. Then take one more!'),
    gen() {
      const c = rand(3, 5), m = rand(4, 8), col = [['빨강', 'red', '🔴'], ['파랑', 'blue', '🔵'], ['노랑', 'yellow', '🟡'], ['초록', 'green', '🟢'], ['보라', 'purple', '🟣']].slice(0, c), need = pick([2, 2, 3]), ans = c * (need - 1) + 1, U = (v) => u(v, '개', 'ball');
      return mk({ d: {},
        q: L(`깜깜한 상자에 ${col.map((x) => x[0]).join(', ')} 공이 ${m}개씩 있어. 안 보고 꺼낼 때, 같은 색이 ${need}개 꼭 나오게 하려면 적어도 몇 개를 꺼내야 할까?`, `A dark box has ${m} balls of each colour: ${col.map((x) => x[1]).join(', ')}. You cannot see. How many balls must you take to be sure of ${need} of the same colour?`), ok: U(ans),
        bad: [[U(need), L('운이 좋으면 되지만 "꼭" 되는 건 아니야.', 'Only if you are lucky. It is not for sure.')], [U(ans - 1), need === 2 ? L(`${c}개가 모두 다른 색일 수도 있어.`, `All ${c} could be different colours.`) : L(`색마다 2개씩만 나올 수도 있어.`, 'You could get just 2 of each colour.')], [U(m + 1), m + 1 > ans ? L('더 적게 꺼내도 꼭 돼. 가장 운이 나쁠 때를 생각해 봐.', 'Fewer is enough. Think of the worst luck.') : L(`${m + 1}개로는 같은 색 ${need}개가 안 나올 수도 있어. 색마다 ${need - 1}개씩이면 모두 몇 개일까?`, `With ${m + 1} you may not get ${need} of one colour. How many is ${need - 1} of each colour?`)], [U(c * m), L('전부 꺼낼 필요는 없어.', 'You do not need to take them all.')], [U(ans + 1), L('그보다 하나 적어도 꼭 돼.', 'One fewer is already enough.')]],
        why: L(`가장 운이 나쁘면 색마다 ${need - 1}개씩 ${c * (need - 1)}개. 하나만 더 꺼내면 무슨 색이든 ${need}개가 돼.`, `The worst luck is ${need - 1} of each colour: ${c * (need - 1)}. Any one more makes ${need} of a colour.`),
        steps: L([`색은 ${c}가지`, `운이 가장 나쁠 때: 색마다 ${need - 1}개씩 → ${c * (need - 1)}개`, `하나 더: ${c * (need - 1)} + 1 = ${ans}개`], [`There are ${c} colours`, `Worst luck: ${need - 1} of each → ${c * (need - 1)}`, `One more: ${c * (need - 1)} + 1 = ${ans}`]),
        hint: L('가장 운이 나쁘면 어떤 공이 나올까?', 'What would you get with the worst luck?'),
        pic: { type: 'trow', rows: [{ items: ['📦', ...col.map((x) => x[2])] }], cap: L(`색마다 ${m}개씩`, `${m} of each colour`) }, viz: { type: 'trow', rows: [{ t: L('운이 가장 나쁠 때', 'The worst luck'), items: range(1, need - 1).flatMap(() => col.map((x) => x[2])), wide: c }, { t: L('하나 더!', 'One more!'), items: ['❓'], hi: [0] }] } });
    } },
  { id: 't_remain', g: 4, t: L('나머지로 수 찾기', 'Find it by remainders'), idea: L('남는 수를 잠깐 빼면 딱 나누어떨어지는 수가 돼.', 'Put the leftover aside. Then the number divides exactly.'),
    gen() {
      const [a, b] = pick([[3, 4], [3, 5], [4, 5], [2, 7], [4, 6], [3, 7], [5, 6]]), r = rand(1, Math.min(a, b) - 1), gcd = (x, y) => (y ? gcd(y, x % y) : x), m = a * b / gcd(a, b), ans = m + r, p = pick(POKE), U = (v) => u(v, '개', 'candy');
      return mk({ d: {},
        q: L(`${p.ko}의 사탕은 ${a}개씩 묶어도 ${r}개가 남고, ${b}개씩 묶어도 ${r}개가 남아. 사탕이 ${Math.max(a, b)}개보다 많다면 가장 적을 때 몇 개일까?`, `${p.en} puts candies in groups of ${a}, and ${r} ${r === 1 ? 'is' : 'are'} left. In groups of ${b}, ${r} ${r === 1 ? 'is' : 'are'} left too. There are more than ${Math.max(a, b)} candies. What is the smallest possible number?`), ok: U(ans),
        bad: [[U(m), L(`${m}개면 남는 것이 없어.`, `With ${m} there is nothing left over.`)], [U(a + b + r), L(`더한 수로는 안 돼. ${a}씩도 ${b}씩도 묶이는 수를 찾아.`, `Adding does not work. Find a number that ${a} and ${b} both divide.`)], [U(2 * m + r), L('되기는 하지만 더 적은 수가 있어.', 'It works, but there is a smaller one.')], [U(a * b + r !== ans ? a * b + r : m - r), a * b + r !== ans ? L('되기는 하지만 더 적은 수가 있어.', 'It works, but there is a smaller one.') : L(`남는 ${r}개는 빼는 게 아니라 더해야 해.`, `Add the ${r} left over. Do not take it away.`)], [U(b + r), L(`${a}개씩 묶어 봐. 남는 수가 달라.`, `Try groups of ${a}. The leftover is different.`)]].filter(([v], i) => i !== 4 || (b + r) % a !== r),
        why: L(`${ans} = ${a} × ${m / a} + ${r} = ${b} × ${m / b} + ${r}.`, `${ans} = ${a} × ${m / a} + ${r} = ${b} × ${m / b} + ${r}.`),
        steps: L([`남는 ${r}개를 치우면 ${a}씩도 ${b}씩도 딱 묶여`, `${a}단과 ${b}단에 모두 나오는 가장 작은 수: ${m}`, `치운 ${r}개를 더해: ${m} + ${r} = ${ans}개`], [`Put the ${r} aside. Now groups of ${a} and ${b} both work.`, `The smallest number in both times tables: ${m}`, `Add the ${r} back: ${m} + ${r} = ${ans}`]),
        hint: L(`남는 ${r}개를 치우면 어떤 수가 될까?`, `What if you put the ${r} left over aside?`),
        pic: { type: 'trow', rows: [{ items: ['🍬', `÷ ${a}`, '→', L(`남음 ${r}`, `left ${r}`)] }, { items: ['🍬', `÷ ${b}`, '→', L(`남음 ${r}`, `left ${r}`)] }] }, viz: { type: 'trow', rows: [{ t: L(`${a}씩 뛰기 + ${r}`, `count by ${a}, + ${r}`), items: range(1, m / a).map((i) => a * i + r).slice(-6), hi: [Math.min(6, m / a) - 1] }, { t: L(`${b}씩 뛰기 + ${r}`, `count by ${b}, + ${r}`), items: range(1, m / b).map((i) => b * i + r).slice(-6), hi: [Math.min(6, m / b) - 1] }] } });
    } },
];
