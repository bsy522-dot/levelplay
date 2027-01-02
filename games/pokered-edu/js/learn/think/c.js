/* 사고력 문제 3: 초등 4~6학년쯤과 그 위 — 가장 나쁜 경우, 거꾸로, 한꺼번에 따지기 */
import { L, mk, rand, pick, shuffle, some, POKE, pl, range } from './core.js';

const u = (n, ko, en) => (n == null || n < 0 || !Number.isInteger(n) ? null : L(`${n}${ko}`, pl(n, en)));
export const C = [
  { id: 't_jugs', g: 4, t: L('물통 퍼즐', 'Water jugs'), idea: L('가득 채우기, 옮겨 붓기, 비우기. 한 단계마다 두 통의 물을 적어 둬.', 'Fill, pour, empty. Write down the water in both jugs after each step.'),
    gen() {
      const [A, B] = pick([[5, 3], [7, 4], [7, 5], [8, 5], [9, 4], [8, 3], [5, 4]]), d = A - B, two = Math.random() < 0.6; // A 채움 → B 에 붓고 비움 → 남은 d 를 B 로 → A 채움 → B 를 채움
      if (two && d > B) return null; const ans = two ? A - (B - d) : d, U = (v) => (v > 0 && v <= A + 3 ? L(`${v}L`, `${v} L`) : null);
      const st = [[A, 0, L('큰 통 가득', 'fill big')], [d, B, L('작은 통에 붓기', 'pour')], ...(two ? [[d, 0, L('작은 통 비우기', 'empty small')], [0, d, L('남은 물 옮기기', 'pour')], [A, d, L('큰 통 가득', 'fill big')], [ans, B, L('작은 통 채우기', 'top up small')]] : [])];
      return mk({ d: { two },
        q: two ? L(`${A}L 통과 ${B}L 통이 있어.\n① ${A}L 통을 가득 채워 ${B}L 통이 찰 때까지 부어.\n② ${B}L 통을 비우고, ${A}L 통에 남은 물을 거기로 옮겨.\n③ ${A}L 통을 다시 가득 채워 ${B}L 통이 찰 때까지 부어.\n${A}L 통에는 몇 L가 남을까?`, `You have a ${A} L jug and a ${B} L jug.\n① Fill the ${A} L jug and pour until the ${B} L jug is full.\n② Empty the ${B} L jug and pour the water left in the big jug into it.\n③ Fill the ${A} L jug again and pour until the ${B} L jug is full.\nHow much is left in the ${A} L jug?`)
          : L(`${A}L 통을 가득 채워서, 빈 ${B}L 통이 꽉 찰 때까지 부었어. ${A}L 통에는 몇 L가 남을까?`, `You fill a ${A} L jug and pour into an empty ${B} L jug until it is full. How much is left in the ${A} L jug?`), ok: U(ans),
        bad: [[two ? U(d) : U(B), two ? L('그건 ①까지만 한 거야.', 'That is only after step ①.') : L('그건 작은 통에 들어간 물이야.', 'That is the water in the small jug.')], [two ? U(B - d) : U(A), two ? L(`${B - d}L는 ③에서 옮겨 부은 양이야. 남은 양이 아니야.`, `${B - d} L is what you poured in step ③, not what is left.`) : L('부은 만큼 줄어들어.', 'It gets less when you pour.')], [two ? U(A) : U(A + B), two ? L('작은 통에 빈 곳이 있어서 조금 더 부어야 해.', 'The small jug still has room, so you pour some more.') : L('붓는다고 물이 늘어나지는 않아.', 'Pouring does not make more water.')], [two ? U(A - B + d) : U(d + 1), L('단계마다 두 통의 물을 적어 봐.', 'Write down both jugs at each step.')], [U(ans + 1), L('단계마다 두 통의 물을 적어 봐.', 'Write down both jugs at each step.')], [U(ans - 1), L('단계마다 두 통의 물을 적어 봐.', 'Write down both jugs at each step.')]],
        why: two ? L(`③에서 작은 통에는 이미 ${d}L가 있어. ${B - d}L만 더 들어가니 ${A} − ${B - d} = ${ans}L가 남아.`, `In step ③ the small jug already has ${d} L. Only ${B - d} L more fits, so ${A} − ${B - d} = ${ans} L is left.`) : L(`${B}L를 부었으니 ${A} − ${B} = ${d}L.`, `You poured ${B} L: ${A} − ${B} = ${d} L.`),
        steps: two ? L([`①: 큰 통에 ${A} − ${B} = ${d}L 남아`, `②: 그 ${d}L를 작은 통으로 옮겨`, `③: 작은 통의 빈 곳은 ${B} − ${d} = ${B - d}L`, `큰 통: ${A} − ${B - d} = ${ans}L`], [`①: ${A} − ${B} = ${d} L left in the big jug`, `②: Move that ${d} L to the small jug`, `③: The small jug has room for ${B} − ${d} = ${B - d} L`, `Big jug: ${A} − ${B - d} = ${ans} L`]) : L([`작은 통에 들어가는 물: ${B}L`, `${A} − ${B} = ${d}L`], [`The small jug takes ${B} L`, `${A} − ${B} = ${d} L`]),
        hint: L('두 통을 그리고, 한 단계마다 물의 양을 적어 봐.', 'Draw both jugs and write the amount after every step.'),
        pic: { type: 'tjugs', cap: [A, B], st: [[A, 0, L('처음', 'start')]] }, viz: { type: 'tjugs', cap: [A, B], st } });
    } },
  { id: 't_cranes', g: 4, t: L('맞힌 문제 수', 'Right and wrong answers'), idea: L('모두 맞혔다고 치고, 틀린 문제 하나마다 얼마나 줄어드는지 봐.', 'Pretend all are right. See how much each wrong one takes away.'),
    gen() {
      const n = rand(8, 15), w = rand(2, 5), p = pick([5, 10]), m = pick([1, 2, 3]), r = n - w, S = r * p - w * m, k = pick(POKE), U = (v) => (v <= n ? u(v, '문제', 'question') : null);
      return mk({ d: {},
        q: L(`퀴즈 ${n}문제에서 맞히면 ${p}점을 얻고, 틀리면 ${m}점을 잃어. ${k.ko}은(는) ${n}문제를 모두 풀고 ${S}점이 됐어. 맞힌 것은 몇 문제일까?`, `A quiz has ${n} questions. A right answer gives ${p} points and a wrong one takes away ${m}. ${k.en} answered all ${n} and got ${S} points. How many were right?`), ok: U(r),
        bad: [[w !== r ? U(w) : null, L('그건 틀린 문제의 수야.', 'That is the number of wrong answers.')], [U(Math.floor(S / p)) && Math.floor(S / p) !== r ? U(Math.floor(S / p)) : null, L('틀려서 잃은 점수를 생각하지 않았어.', 'You forgot the points lost for wrong answers.')], [U(r + 1), L(`그러면 ${(r + 1) * p - (w - 1) * m}점이 돼.`, `Then the score would be ${(r + 1) * p - (w - 1) * m}.`)], [U(r - 1), L(`그러면 ${(r - 1) * p - (w + 1) * m}점이 돼.`, `Then the score would be ${(r - 1) * p - (w + 1) * m}.`)]],
        why: L(`${r} × ${p} = ${r * p}점을 얻고 ${w} × ${m} = ${w * m}점을 잃어 ${S}점.`, `${r} × ${p} = ${r * p} and ${w} × ${m} = ${w * m}, so ${r * p} − ${w * m} = ${S}.`),
        steps: L([`모두 맞히면 ${n} × ${p} = ${n * p}점`, `하나 틀릴 때마다 ${p} + ${m} = ${p + m}점 줄어 (못 얻은 점수 + 잃은 점수)`, `(${n * p} − ${S}) ÷ ${p + m} = ${w}문제 틀림 → ${n} − ${w} = ${r}문제`], [`All right: ${n} × ${p} = ${n * p}`, `Each wrong one costs ${p} + ${m} = ${p + m} (not earned + taken away)`, `(${n * p} − ${S}) ÷ ${p + m} = ${w} wrong → ${n} − ${w} = ${r} right`]),
        hint: L('모두 맞혔다면 몇 점일까? 한 문제 틀리면 몇 점이 줄까?', 'What is the score if all are right? How much does one wrong answer cost?'),
        pic: { type: 'scene', items: [{ e: '⭕', t: L(`+${p}점`, `+${p} points`) }, { e: '❌', t: L(`−${m}점`, `−${m} points`) }], cap: L(`${n}문제 풀고 ${S}점`, `${n} questions, ${S} points`) }, viz: { type: 'table', head: L(['틀린 수', '점수'], ['wrong', 'score']), rows: range(0, w).slice(-5).map((i) => [i, (n - i) * p - i * m]), hi: Math.min(w, 4) } });
    } },
  { id: 't_fence', g: 5, t: L('가장 넓은 밭', 'The biggest field'), idea: L('둘레가 같으면 가로와 세로가 비슷할수록 넓어. 정사각형이 으뜸!', 'With the same fence, the closer to a square, the bigger the field.'),
    gen() {
      const h = rand(5, 10), P = 2 * h, w = Math.floor(h / 2), b = h - w, ans = w * b, U = (v) => (v > 0 ? L(`${v}㎡`, `${v} m²`) : null), all = range(1, w).map((x) => [h - x, x]);
      return mk({ d: {},
        q: L(`울타리 ${P}m를 모두 써서 네모난 밭을 만들어. 가로와 세로가 모두 1m, 2m 같은 자연수일 때, 가장 넓은 밭의 넓이는?`, `You use all ${P} m of fence to make a rectangular field. The sides are whole metres (1 m, 2 m, …). What is the biggest area you can get?`), ok: U(ans),
        bad: [[U(h - 1), L(`그건 가로 ${h - 1}m, 세로 1m인 가장 좁은 밭이야.`, `That is ${h - 1} m by 1 m, the smallest field.`)], [U((w - 1) * (b + 1)), L(`${b + 1} × ${w - 1}보다 더 넓은 모양이 있어.`, `There is a shape bigger than ${b + 1} × ${w - 1}.`)], [U(w * b * 4 === P * P / 4 ? P * 2 : h * h), L(`가로와 세로를 더해서 ${h}m가 되어야 해.`, `One length and one width must add up to ${h} m.`)], [U(P), L('그건 둘레야. 넓이는 가로 × 세로.', 'That is the distance around. Area is length × width.')], [U(ans + 2), L('그런 모양은 만들 수 없어. 표로 적어 봐.', 'You cannot make that. Write a table.')]],
        why: L(`가로 + 세로 = ${h}m. ${b} × ${w} = ${ans}㎡가 가장 넓어.`, `Length + width = ${h} m. ${b} × ${w} = ${ans} m² is the biggest.`),
        steps: L([`둘레의 반: ${P} ÷ 2 = ${h}m = 가로 + 세로`, `모두 적어: ${all.map(([x, y]) => `${x}×${y}=${x * y}`).join(', ')}`, `가장 큰 것은 ${b} × ${w} = ${ans}㎡`], [`Half the fence: ${P} ÷ 2 = ${h} m = length + width`, `Try them all: ${all.map(([x, y]) => `${x}×${y}=${x * y}`).join(', ')}`, `The biggest is ${b} × ${w} = ${ans} m²`]),
        hint: L(`가로와 세로를 더하면 몇 m일까? 짝을 모두 적어 봐. 1㎡는 한 변이 1m인 네모 한 칸이야.`, 'What do length and width add up to? Write every pair. 1 m² is a square 1 m by 1 m.'),
        pic: { type: 'scene', items: [{ e: '🌽', t: L(`울타리 ${P}m`, `${P} m of fence`) }, { e: '❓', t: L('어떤 모양?', 'What shape?') }] }, viz: { type: 'trects', list: all.slice(-4), hi: Math.min(4, all.length) - 1 } });
    } },
  { id: 't_same', g: 4, t: L('함정 문제: 몇 분 걸릴까?', 'Trick: how long does it take?'), idea: L('한 대가 하나를 만드는 시간을 먼저 찾아.', 'First find how long one machine needs to make one toy.'),
    gen() {
      const a = rand(3, 6), t = rand(3, 9), b = a * rand(2, 5); if (t === a || t === b) return null; const ov = Math.random() < 0.5, k = rand(2, 4), ans = ov ? t * k : t, M = ov ? b * k : b, U = (v) => u(v, '분', 'minute');
      return mk({ d: {},
        q: L(`기계 ${a}대가 ${t}분 동안 장난감 ${a}개를 만들어. 기계 ${b}대가 장난감 ${M}개를 만들려면 몇 분이 걸릴까?`, `${a} machines make ${a} toys in ${t} minutes. How many minutes do ${b} machines need to make ${M} toys?`), ok: U(ans),
        bad: [[U(ov ? t : t * b / a), ov ? L(`${t}분이면 한 대가 하나씩, ${b}개밖에 못 만들어.`, `In ${t} minutes each machine makes only one: ${b} toys.`) : L('기계도 같이 늘었어! 일이 늘어도 나눠서 해.', 'There are more machines too! They share the work.')], [U(ov ? t * M / a : b), L('수만 보고 셈했어. 한 대가 하나를 만드는 시간을 생각해.', 'You just used the numbers. Think of one machine and one toy.')], [U(1), L(`한 대가 하나를 만드는 데 ${t}분이 걸려.`, `One machine needs ${t} minutes for one toy.`)], [U(ans + t), L('한 번 더 기다릴 필요는 없어.', 'You do not need to wait one more round.')], [U(ans + 1), L('한 대가 하나를 만드는 시간부터 찾아봐.', 'First find the time for one machine and one toy.')]],
        why: L(`한 대가 하나를 만드는 데 ${t}분.${ov ? ` 한 대가 ${k}개씩 만들어야 하니 ${t} × ${k} = ${ans}분.` : ` ${b}대가 하나씩 동시에 만드니 그대로 ${t}분!`}`, `One machine makes one toy in ${t} minutes.${ov ? ` Each must make ${k}, so ${t} × ${k} = ${ans} minutes.` : ` ${b} machines work at the same time, so it is still ${t} minutes!`}`),
        steps: L([`${a}대가 ${a}개 → 한 대가 하나씩`, `그래서 한 대가 하나 만드는 데 ${t}분`, ov ? `${M} ÷ ${b} = ${k}개씩 → ${t} × ${k} = ${ans}분` : `${b}대가 ${b}개 → 역시 하나씩, ${t}분`], [`${a} machines, ${a} toys → one each`, `So one machine needs ${t} minutes for one toy`, ov ? `${M} ÷ ${b} = ${k} each → ${t} × ${k} = ${ans} minutes` : `${b} machines, ${b} toys → one each again: ${t} minutes`]),
        hint: L('기계 한 대는 그동안 몇 개를 만들까?', 'How many toys does one machine make in that time?'),
        pic: { type: 'scene', items: [{ e: '🤖', t: L(`${a}대`, `${a} machines`) }, { e: '⏰', t: L(`${t}분`, `${t} minutes`) }, { e: '🧸', t: L(`${a}개`, `${a} toys`) }] }, viz: { type: 'table', head: L(['기계', '장난감', '시간'], ['machines', 'toys', 'time']), rows: [[1, 1, t], [a, a, t], [b, b, t], ...(ov ? [[b, M, ans]] : [])], hi: ov ? 3 : 2 } });
    } },
  { id: 't_lily', g: 4, t: L('날마다 두 배', 'Doubling every day'), idea: L('날마다 두 배가 된다면, 하루 전에는 언제나 절반이야.', 'If it doubles every day, it was half one day before.'),
    gen() {
      const n = rand(10, 30), k = pick([1, 1, 2, 3]), f = 2 ** k, ans = n - k, U = (v) => L(`${v}일째`, `day ${v}`);
      return mk({ d: {},
        q: L(`연못의 연잎이 날마다 두 배로 늘어나. ${n}일째에 연못이 꽉 찼어. 연못의 ${f === 2 ? '절반' : `1/${f}`}이 찬 날은 며칠째일까?`, `Lily pads in a pond double every day. On day ${n} the pond is full. On which day was it ${f === 2 ? 'half' : `1/${f}`} full?`), ok: U(ans),
        bad: [[U(Math.floor(n / f)), L('날짜를 나누면 안 돼. 연잎은 끝에 갑자기 많이 늘어.', 'Do not divide the days. The pads grow very fast at the end.')], [U(ans - 1), L(`하루 더 거꾸로 갔어. 그날은 1/${f * 2}이야.`, `You went back one day too many. That day it was 1/${f * 2}.`)], [k > 1 ? U(n - 1) : U(n - 2), k > 1 ? L('하루 전은 절반이야. 더 거꾸로 가 봐.', 'One day before it was half. Go back more.') : L('이틀 전은 1/4이야.', 'Two days before it was 1/4.')], [U(n - f), L('하루 거꾸로 갈 때마다 절반이 돼.', 'Each day back makes it half.')], [U(ans - 2), L('꽉 찬 날부터 하루씩 거꾸로 가 봐.', 'Go back day by day from the full pond.')]],
        why: L(`거꾸로 하루 갈 때마다 절반: ${range(0, k).map((i) => `${n - i}일째 ${i ? `1/${2 ** i}` : '가득'}`).join(' → ')}.`, `Each day back is half: ${range(0, k).map((i) => `day ${n - i}: ${i ? `1/${2 ** i}` : 'full'}`).join(' → ')}.`),
        steps: L([`${n}일째: 가득`, ...range(1, k).map((i) => `${n - i}일째: 1/${2 ** i}`)], [`Day ${n}: full`, ...range(1, k).map((i) => `Day ${n - i}: 1/${2 ** i}`)]),
        hint: L('앞에서부터 말고, 꽉 찬 날에서 하루만 거꾸로 가 봐.', 'Do not start at day 1. Go back one day from the full pond.'),
        pic: { type: 'trow', rows: [{ items: ['🪷', '→', '🪷🪷', '→', '🪷×4'], wide: 5 }], cap: L('날마다 두 배', 'double every day') }, viz: { type: 'tbar', rows: range(0, k).reverse().map((i) => ({ t: L(`${n - i}일째`, `day ${n - i}`), parts: [{ n: 8 / 2 ** i, t: i ? `1/${2 ** i}` : '1', c: 'c' }, ...(i ? [{ n: 8 - 8 / 2 ** i, t: '', c: 'w' }] : [])] })) } });
    } },
  { id: 't_consec', g: 4, t: L('나란한 수의 합', 'Numbers in a row'), idea: L('나란한 세 수의 합은 가운데 수의 세 배야.', 'Three numbers in a row add up to 3 times the middle one.'),
    gen() {
      const n = pick([3, 3, 5]), m = rand(6, 24), S = n * m, h = (n - 1) / 2, big = Math.random() < 0.5, ans = big ? m + h : m - h;
      return mk({ d: { n },
        q: L(`12, 13, 14처럼 나란히 이어진 수 ${n}개를 더했더니 ${S}이(가) 됐어. 가장 ${big ? '큰' : '작은'} 수는?`, `${n === 3 ? 'Three' : 'Five'} numbers in a row (like 12, 13, 14) add up to ${S}. What is the ${big ? 'biggest' : 'smallest'} one?`), ok: ans,
        bad: [[m, L('그건 가운데 수야.', 'That is the middle number.')], [big ? m - h : m + h, L(`그건 가장 ${big ? '작은' : '큰'} 수야.`, `That is the ${big ? 'smallest' : 'biggest'} one.`)], [big ? ans + 1 : ans - 1, L(`그러면 합이 ${big ? S + n : S - n}이 돼.`, `Then the sum would be ${big ? S + n : S - n}.`)], [big ? ans + 2 : ans - 2, L('세 수를 직접 더해 확인해 봐.'.replace('세 수', '이어진 수'), 'Add the numbers to check.')]],
        why: L(`${range(m - h, m + h).join(' + ')} = ${S}.`, `${range(m - h, m + h).join(' + ')} = ${S}.`),
        steps: L([`큰 수에서 떼어 작은 수에 주면 모두 가운데 수와 같아져`, `가운데 수: ${S} ÷ ${n} = ${m}`, `이어진 수: ${range(m - h, m + h).join(', ')}`], ['Move some from the big ones to the small ones: all become the middle number', `Middle: ${S} ÷ ${n} = ${m}`, `The numbers: ${range(m - h, m + h).join(', ')}`]),
        hint: L('가장 큰 수에서 조금 떼어 가장 작은 수에 주면, 두 수는 무엇과 같아질까?', 'Move some from the biggest to the smallest until they match. What number do you get?'),
        pic: { type: 'trow', rows: [{ items: Array(n).fill('?') }], cap: L(`모두 더하면 ${S}`, `They add up to ${S}`) }, viz: { type: 'chart', bars: range(m - h, m + h).map((v) => ({ t: String(v), v })) } });
    } },
  { id: 't_cup', g: 4, t: L('토너먼트', 'Knockout games'), idea: L('한 경기마다 꼭 한 팀이 떨어져. 우승팀만 남으려면 몇 팀이 떨어져야 할까?', 'Each game knocks out one team. How many must go until one is left?'),
    gen() {
      const n = rand(7, 40), ans = n - 1, U = (v) => u(v, '경기', 'game');
      return mk({ d: {},
        q: L(`${n}팀이 겨뤄. 한 번 지면 바로 떨어지고 비기는 일은 없어. 우승팀이 나올 때까지 모두 몇 경기를 할까?`, `${n} teams play. If you lose once, you are out. There are no ties. How many games are played until there is one winner?`), ok: U(ans),
        bad: [[U(n), L('우승팀은 떨어지지 않으니 하나 빼야 해.', 'The winner is never knocked out, so take 1 away.')], [U(Math.floor(n / 2)), L('그건 맨 처음에 두 팀씩 겨룬 경기만 센 거야.', 'That is only the first round.')], [U(n * (n - 1) / 2), L('모든 팀이 서로 만나는 게 아니야.', 'The teams do not all play each other.')], [U(n - 2), L('마지막 결승전까지 세어야 해.', 'Count the final game too.')]],
        why: L(`한 경기에 한 팀씩 떨어져. ${n - 1}팀이 떨어져야 하니 ${n - 1}경기.`, `Each game knocks out one team. ${n - 1} teams must go, so ${n - 1} games.`),
        steps: L(['한 경기 = 한 팀 탈락', `우승 1팀만 남으려면 ${n} − 1 = ${n - 1}팀 탈락`, `그래서 ${n - 1}경기`], ['One game = one team out', `To leave 1 winner, ${n} − 1 = ${n - 1} teams must go`, `So ${n - 1} games`]),
        hint: L('몇 경기인지 말고, 몇 팀이 떨어지는지 세어 봐.', 'Do not count games. Count the teams that go out.'),
        pic: { type: 'scene', items: [{ e: '⚽', t: L(`${n}팀`, `${n} teams`) }, { e: '🏆', t: L('우승 1팀', '1 winner') }] }, viz: { type: 'tbar', rows: [{ t: '4', parts: [{ n: 3, t: L('3팀 탈락 = 3경기', '3 out = 3 games'), c: 'a' }, { n: 1, t: '🏆', c: 'y' }] }, { t: n, parts: [{ n: 3, t: L(`${n - 1}팀 = ${n - 1}경기`, `${n - 1} out = ${n - 1}`), c: 'a' }, { n: 1, t: '🏆', c: 'y' }] }] } });
    } },
  { id: 't_paths', g: 4, t: L('가장 짧은 길은 몇 가지?', 'How many shortest paths?'), idea: L('한 칸에 오는 방법 = 왼쪽에서 오는 방법 + 위에서 오는 방법.', 'Ways to reach a square = ways from the left + ways from above.'),
    gen() {
      const r = rand(2, 4), c = rand(3, 4), W = []; for (let i = 0; i < r; i++) { W.push([]); for (let j = 0; j < c; j++) W[i].push(i && j ? W[i - 1][j] + W[i][j - 1] : 1); }
      const ans = W[r - 1][c - 1], U = (v) => u(v, '가지', 'path'), p = pick(POKE), up = W[r - 2][c - 1], lf = W[r - 1][c - 2], cells = range(0, r - 1).map((i) => range(0, c - 1).map((j) => (!i && !j ? p.m : i === r - 1 && j === c - 1 ? '🏠' : '')));
      return mk({ d: {},
        q: L(`${p.ko}이(가) 집에 가. 오른쪽(→)이나 아래(↓)로 한 칸씩만 갈 수 있어. 집까지 가는 길은 모두 몇 가지일까?`, `${p.en} is going home. It can only move one square right (→) or down (↓). How many different paths are there?`), ok: U(ans),
        bad: [[U(r + c - 2), L('그건 가는 길의 칸 수야. 길이 몇 가지인지 세어야 해.', 'That is how many steps one path has. Count the paths.')], [U(r * c), L('그건 칸의 개수야.', 'That is the number of squares.')], [U(Math.max(up, lf)), L('마지막 칸에 오는 길은 왼쪽과 위, 두 쪽에서 와.', 'You can reach home from the left and from above. Add both.')], [U(ans - 1), L('한 가지를 빠뜨렸어. 칸마다 수를 적어 봐.', 'You missed one. Write a number in each square.')], [U(ans + 1), L('같은 길을 두 번 셌어. 칸마다 수를 적어 봐.', 'You counted one path twice. Write a number in each square.')]],
        why: L(`집의 왼쪽 칸까지 ${lf}가지, 위 칸까지 ${up}가지. ${lf} + ${up} = ${ans}가지.`, `${lf} ${lf === 1 ? 'path' : 'paths'} to the square on the left and ${up} to the one above. ${lf} + ${up} = ${ans}.`),
        steps: L(['맨 윗줄과 맨 왼쪽 줄은 곧장 가는 1가지뿐', '다른 칸은 왼쪽 수 + 위쪽 수', `집: ${lf} + ${up} = ${ans}가지`], ['Top row and left column: only 1 straight path', 'Other squares: number on the left + number above', `Home: ${lf} + ${up} = ${ans}`]),
        hint: L('칸마다 "여기까지 오는 길의 수"를 적어 봐.', 'In each square, write how many paths reach it.'), pic: { type: 'tgrid', cells }, viz: { type: 'tgrid', cells: W, hi: [r - 1, c - 1], cap: L('왼쪽 + 위쪽', 'left + above') } });
    } },
  { id: 't_river', g: 4, t: L('강 건너기', 'Crossing the river'), idea: L('배를 다시 가져올 한 명이 늘 돌아와야 해. 그래서 한 번 오갈 때마다 탈 수 있는 수보다 1명 적게 건너가.', 'Someone must bring the boat back. So each trip there and back moves 1 person fewer than the boat can hold.'),
    gen() {
      const s = rand(2, 4), k = rand(2, 4), n = s + (s - 1) * k - (s > 2 ? rand(0, s - 2) : 0), ans = k + 1, U = (v) => u(v, '번', 'time'); // 건너간(가는) 횟수
      return mk({ d: {},
        q: L(`${n}명이 강을 건너려고 해. 배는 하나, 한 번에 ${s}명까지 타. 배는 누군가 저어서 도로 가져와야 해. 모두 건너려면 배가 저쪽으로 적어도 몇 번 가야 할까? (돌아오는 것은 안 세.)`, `${n} people want to cross a river. There is one boat for up to ${s} people. Someone must row it back each time. What is the smallest number of times the boat must go across? (Do not count the trips back.)`), ok: U(ans),
        bad: [[U(Math.ceil(n / s)) && Math.ceil(n / s) !== ans ? U(Math.ceil(n / s)) : null, L('배를 도로 가져올 사람을 잊었어.', 'You forgot the person who brings the boat back.')], [U(2 * ans - 1), L('돌아오는 것까지 셌어.', 'You counted the trips back too.')], [U(n), L('한 명씩만 건너는 게 아니야.', 'They do not cross one at a time.')], [U(ans + 1), L('한 번 덜 가도 돼. 마지막에는 아무도 안 돌아와!', 'One fewer is enough. Nobody comes back at the end!')], [U(ans - 1), L('아직 못 건넌 사람이 있어.', 'Someone is still on this side.')]],
        why: L(`앞의 ${k}번은 ${s - 1}명씩, 마지막에는 ${s}명까지 건너. ${s - 1} × ${k} + ${s} = ${(s - 1) * k + s}명까지 돼.`, `The first ${k} trips move ${s - 1} each. The last one moves up to ${s}. ${s - 1} × ${k} + ${s} = ${(s - 1) * k + s} people can cross.`),
        steps: L([`갔다가 한 명이 돌아와 → 한 번에 ${s} − 1 = ${s - 1}명씩 건너간 셈`, `마지막에는 안 돌아와도 되니 ${s}명`, `${n} − ${s} = ${n - s}명을 ${s - 1}명씩 → ${k}번, 그리고 마지막 1번 = ${ans}번`], [`Go, then one comes back → each trip moves ${s} − 1 = ${s - 1}`, `On the last trip nobody returns: ${s} people`, `${n} − ${s} = ${n - s} people, ${s - 1} at a time → ${k} trips, plus the last = ${ans}`]),
        hint: L('한 번 갔다 오면 저쪽에는 몇 명이 남을까?', 'After one trip there and back, how many stay on the other side?'),
        pic: { type: 'scene', items: [{ e: '🧒', t: L(`${n}명`, `${n} people`) }, { e: '🛶', t: L(`${s}명까지`, `up to ${s}`) }, { e: '🏝️', t: L('저쪽', 'other side') }] }, viz: { type: 'table', head: L(['가는 횟수', '건너간 사람'], ['trips', 'people across']), rows: range(1, ans).map((i) => [i, i < ans ? i * (s - 1) : n]), hi: ans - 1 } });
    } },
  { id: 't_gauss', g: 5, t: L('1부터 더하기 (가우스)', 'Adding 1 to n (Gauss)'), idea: L('앞과 뒤를 하나씩 짝지으면 합이 모두 같아.', 'Pair the first with the last. Every pair has the same sum.'),
    gen() {
      const n = pick([10, 12, 14, 16, 18, 20, 30, 40, 50, 100]), ans = n * (n + 1) / 2;
      return mk({ d: {},
        q: L(`1 + 2 + 3 + … + ${n}. 1부터 ${n}까지 모두 더하면 얼마일까? 하나씩 더하지 말고 빠른 방법을 찾아봐.`, `1 + 2 + 3 + … + ${n}. What is the sum of all the numbers from 1 to ${n}? Find a quick way.`), ok: ans,
        bad: [[n * (n + 1), L(`짝은 ${n}개가 아니라 ${n / 2}개야. 반으로 나눠야 해.`, `There are ${n / 2} pairs, not ${n}. Take half.`)], [n * n / 2, L(`한 짝의 합은 ${n}이 아니라 ${n + 1}이야.`, `Each pair adds up to ${n + 1}, not ${n}.`)], [ans - n, L(`마지막 ${n}을 빠뜨렸어.`, `You left out the last number, ${n}.`)], [ans + n + 1, L('짝을 하나 더 셌어.', 'You counted one pair too many.')]],
        why: L(`(1+${n}), (2+${n - 1})… 한 짝이 ${n + 1}, 모두 ${n / 2}짝. ${n + 1} × ${n / 2} = ${ans}.`, `(1+${n}), (2+${n - 1})… each pair is ${n + 1}, and there are ${n / 2} pairs. ${n + 1} × ${n / 2} = ${ans}.`),
        steps: L([`앞뒤로 짝짓기: 1 + ${n} = ${n + 1}, 2 + ${n - 1} = ${n + 1}`, `짝의 수: ${n} ÷ 2 = ${n / 2}`, `${n + 1} × ${n / 2} = ${ans}`], [`Pair front and back: 1 + ${n} = ${n + 1}, 2 + ${n - 1} = ${n + 1}`, `Pairs: ${n} ÷ 2 = ${n / 2}`, `${n + 1} × ${n / 2} = ${ans}`]),
        hint: L('맨 앞의 수와 맨 뒤의 수를 더해 봐. 그다음 짝은?', 'Add the first and the last number. What about the next pair?'),
        pic: { type: 'trow', rows: [{ items: [1, 2, 3, '…', n - 2, n - 1, n], hi: [0, 6] }] }, viz: { type: 'table', head: L(['앞', '뒤', '합'], ['front', 'back', 'sum']), rows: [[1, n, n + 1], [2, n - 1, n + 1], [3, n - 2, n + 1], ['…', '…', n + 1]] } });
    } },
  { id: 't_cube', g: 5, t: L('색칠한 정육면체', 'The painted cube'), idea: L('꼭짓점은 세 면, 모서리는 두 면, 면 가운데는 한 면, 속은 칠해지지 않아.', 'Corners have 3 painted faces, edges 2, middles 1, and the inside 0.'),
    gen() {
      const n = rand(3, 5), k = rand(0, 3), T = [(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8], ans = T[k], U = (v) => u(v, '개', 'small cube'), W = [L('속', 'inside'), L('면의 가운데', 'in the middle of a face'), L('모서리', 'on an edge'), L('꼭짓점', 'at a corner')];
      return mk({ d: {},
        q: L(`큰 정육면체의 겉을 모두 칠한 다음, 작은 정육면체 ${n}×${n}×${n} = ${n ** 3}개로 잘랐어. ${k ? `${['', '한', '두', '세'][k]} 면만 칠해진` : '한 면도 안 칠해진'} 작은 정육면체는 몇 개일까?`, `The outside of a big cube is painted. Then it is cut into ${n}×${n}×${n} = ${n ** 3} small cubes. How many small cubes have ${k ? `exactly ${k} painted ${k === 1 ? 'face' : 'faces'}` : 'no paint at all'}?`), ok: U(ans),
        bad: [...[0, 1, 2, 3].filter((j) => j !== k).map((j) => [U(T[j]), L(`그건 ${W[j].ko}에 있는 것, ${j ? `${['', '한', '두', '세'][j]} 면이 칠해진` : '안 칠해진'} 것의 수야.`, `Those are ${W[j].en}, with ${j || 'no'} painted ${j === 1 ? 'face' : 'faces'}.`)]), [U(ans + 6), L(`${W[k].ko}에 있는 것만 세어 봐.`, `Count only the ones ${W[k].en}.`)], [U(ans + 4), L(`${W[k].ko}에 있는 것만 세어 봐.`, `Count only the ones ${W[k].en}.`)]],
        why: [L(`겉을 한 겹 벗기면 속에 ${n - 2}×${n - 2}×${n - 2} = ${ans}개.`, `Peel off the outside. Inside there are ${n - 2}×${n - 2}×${n - 2} = ${ans}.`), L(`한 면마다 가운데 ${n - 2}×${n - 2}개, 면이 6개라서 ${ans}개.`, `Each face has ${n - 2}×${n - 2} in the middle, and there are 6 faces: ${ans}.`), L(`모서리 하나에 ${n - 2}개, 모서리가 12개라서 ${ans}개.`, `Each edge has ${n - 2}, and there are 12 edges: ${ans}.`), L('세 면이 만나는 곳은 꼭짓점, 꼭짓점은 8개.', 'Three faces meet at a corner. A cube has 8 corners.')][k],
        steps: L([`${['안 칠해진', '한 면만 칠해진', '두 면이 칠해진', '세 면이 칠해진'][k]} 것은 ${W[k].ko}에 있어`, ['겉에서 한 겹씩 빼면 한 줄에 ' + (n - 2) + '개', `한 면에 ${n - 2} × ${n - 2} = ${(n - 2) ** 2}개, 면은 6개`, `한 모서리에 양 끝을 빼고 ${n - 2}개, 모서리는 12개`, '정육면체의 꼭짓점은 8개'][k], [`${n - 2} × ${n - 2} × ${n - 2} = ${ans}개`, `${(n - 2) ** 2} × 6 = ${ans}개`, `${n - 2} × 12 = ${ans}개`, '그래서 8개'][k]], [`The ones with ${k || 'no'} painted ${k === 1 ? 'face' : 'faces'} are ${W[k].en}`, [`Take one layer off each side: ${n - 2} in a row`, `${n - 2} × ${n - 2} = ${(n - 2) ** 2} on a face, and 6 faces`, `${n - 2} on an edge without the ends, and 12 edges`, 'A cube has 8 corners'][k], [`${n - 2} × ${n - 2} × ${n - 2} = ${ans}`, `${(n - 2) ** 2} × 6 = ${ans}`, `${n - 2} × 12 = ${ans}`, 'So the answer is 8'][k]]),
        hint: L('꼭짓점, 모서리, 면의 가운데, 속에 있는 것을 나눠 생각해 봐.', 'Think about corners, edges, middles of faces, and the inside.'),
        pic: { type: 'tcube', n }, viz: { type: 'tcube', n, mark: 1 } });
    } },
  { id: 't_meet', g: 5, t: L('마주 보고 걷기', 'Walking towards each other'), idea: L('둘이 마주 오면 1분에 두 빠르기를 더한 만큼 가까워져.', 'When two walk towards each other, add their speeds.'),
    gen() {
      const a = 10 * rand(5, 8), b = a - 10 * rand(1, 3), t = rand(4, 12), D = (a + b) * t, [p, r] = some(POKE, 2), U = (v) => u(v, '분', 'minute');
      return mk({ d: {},
        q: L(`${p.ko}와(과) ${r.ko}이(가) ${D}m 떨어진 곳에서 마주 보고 동시에 걸어. ${p.ko}은(는) 1분에 ${a}m, ${r.ko}은(는) 1분에 ${b}m를 가. 몇 분 뒤에 만날까?`, `${p.en} and ${r.en} are ${D} m apart. They start walking towards each other at the same time. ${p.en} walks ${a} m a minute and ${r.en} walks ${b} m a minute. After how many minutes do they meet?`), ok: U(t),
        bad: [[U(Math.round(D / a)), L(`${p.ko} 혼자 걷는 게 아니야. 둘이 함께 가까워져.`, `${p.en} is not walking alone. Both get closer.`)], [U(t * 2), L('둘이 함께 걸으니 더 빨리 만나.', 'They both walk, so they meet sooner.')], [U(t + 1), L(`${t + 1}분이면 벌써 지나쳤어.`, `After ${t + 1} minutes they have already passed each other.`)], [U(t - 1), L(`${t - 1}분 뒤에는 아직 ${a + b}m가 남아.`, `After ${t - 1} minutes there are still ${a + b} m left.`)], [U(Math.round(D / (a - b))), L('빠르기를 빼는 것은 뒤에서 따라갈 때야.', 'You subtract speeds only when one is chasing the other.')]],
        why: L(`1분에 ${a} + ${b} = ${a + b}m씩 가까워져. ${D} ÷ ${a + b} = ${t}분.`, `Each minute they get ${a} + ${b} = ${a + b} m closer. ${D} ÷ ${a + b} = ${t}.`),
        steps: L([`1분에 둘이 함께: ${a} + ${b} = ${a + b}m`, `${D} ÷ ${a + b} = ${t}분`, `확인: ${a * t}m + ${b * t}m = ${D}m`], [`Together in 1 minute: ${a} + ${b} = ${a + b} m`, `${D} ÷ ${a + b} = ${t} minutes`, `Check: ${a * t} m + ${b * t} m = ${D} m`]),
        hint: L('1분이 지나면 둘 사이는 몇 m 줄어들까?', 'After 1 minute, how much closer are they?'),
        pic: { type: 'trow', rows: [{ items: [p.m, '→', '…', '←', r.m] }], cap: L(`${D}m 떨어져 있어`, `${D} m apart`) }, viz: { type: 'tbar', rows: [{ parts: [{ n: a * t, t: L(`${p.ko} ${a * t}m`, `${p.en} ${a * t} m`), c: 'a' }, { n: b * t, t: L(`${r.ko} ${b * t}m`, `${r.en} ${b * t} m`), c: 'b' }] }], cap: L(`${t}분 뒤에 딱 만나`, `They meet after ${t} minutes`) } });
    } },
  { id: 't_fake', g: 5, t: L('가벼운 가짜 동전 찾기', 'Find the fake coin'), idea: L('셋으로 나눠! 저울은 왼쪽, 오른쪽, 평평 세 가지를 알려 줘.', 'Split into three groups! A balance has 3 results: left, right or level.'),
    gen() {
      const k = rand(2, 4), hi = 3 ** k, n = pick([hi, hi, rand(3 ** (k - 1) + 1, hi)]), ans = k, U = (v) => (v > 0 ? u(v, '번', 'time') : null), three = Math.ceil(n / 3);
      return mk({ d: {},
        q: L(`똑같이 생긴 동전 ${n}개 중 하나만 조금 가벼운 가짜야. 양팔 저울로 가짜를 꼭 찾으려면 적어도 몇 번 재면 될까?`, `${n} coins look the same, but one is fake and a little lighter. You have a balance scale. What is the smallest number of weighings that is sure to find it?`), ok: U(ans),
        bad: [[Math.floor(Math.log2(n)) > ans ? U(Math.floor(Math.log2(n))) : null, L('둘로 나눴구나. 셋으로 나누면 더 빨리 찾아!', 'You split into two groups. Three groups are faster!')], [U(ans - 1), L(`${ans - 1}번으로는 ${3 ** (ans - 1)}개까지만 꼭 찾을 수 있어.`, `With ${ans - 1} you can be sure for only ${3 ** (ans - 1)} coins.`)], [U(ans + 1), L('그렇게 많이 안 재도 돼. 셋으로 나눠 봐.', 'You do not need that many. Try three groups.')], [U(ans + 2), L('그렇게 많이 안 재도 돼. 셋으로 나눠 봐.', 'You do not need that many. Try three groups.')], [U(n - 1), L('하나씩 견줄 필요는 없어.', 'You do not need to compare them one by one.')]],
        why: L(`한 번 잴 때마다 셋 중 한 묶음만 남아. ${range(1, k).map((i) => `${i}번 → ${3 ** i}개`).join(', ')}까지 찾을 수 있어.`, `Each weighing leaves only one of three groups. ${range(1, k).map((i) => `${i} → ${3 ** i} coins`).join(', ')}.`),
        steps: L([`세 묶음으로 나눠 두 묶음을 저울에 올려 (한 묶음은 ${three}개까지)`, '올라간 쪽이 가짜! 평평하면 안 올린 묶음에 있어', `이렇게 셋씩 줄이면 ${n}개는 ${k}번`], [`Make three groups (up to ${three} each) and weigh two of them`, 'The side that goes up has the fake. If level, it is in the third group.', `Keep going: ${n} coins need ${k} weighings`]),
        hint: L('저울에 안 올린 동전에 대해서도 알 수 있을까?', 'Can you learn something about the coins you did not weigh?'),
        pic: { type: 'tscale', rows: [['🪙🪙', '🪙🪙']] }, viz: { type: 'table', head: L(['재는 횟수', '찾을 수 있는 동전'], ['weighings', 'coins']), rows: range(1, 4).map((i) => [i, L(`${3 ** i}개까지`, `up to ${3 ** i}`)]), hi: k - 1 } });
    } },
  { id: 't_work', g: 6, t: L('함께 일하기', 'Working together'), idea: L('벽을 똑같은 칸으로 나누고, 하루에 칠하는 칸 수를 더해.', 'Cut the wall into equal parts. Add the parts each one paints in a day.'),
    gen() {
      const [a, b, t] = pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [5, 20, 4], [12, 24, 8], [20, 30, 12], [6, 30, 5], [8, 24, 6]]), [p, r] = some(POKE, 2), m = a * b / (function g(x, y) { return y ? g(y, x % y) : x; }(a, b)), U = (v) => u(v, '일', 'day');
      return mk({ d: {},
        q: L(`벽을 칠하는 데 ${p.ko} 혼자서는 ${a}일, ${r.ko} 혼자서는 ${b}일이 걸려. 둘이 함께 칠하면 며칠이 걸릴까?`, `${p.en} can paint a wall alone in ${a} days. ${r.en} needs ${b} days alone. How many days do they need together?`), ok: U(t),
        bad: [[U(a + b), L('둘이 하는데 더 오래 걸릴 수는 없어!', 'Two together cannot take longer!')], [U(Math.round((a + b) / 2)), L(`평균이 아니야. ${p.ko} 혼자 해도 ${a}일이면 돼.`, `Not the average. ${p.en} alone needs only ${a} days.`)], [U(b - a), L('날짜를 빼는 것은 아무 뜻이 없어. 하루에 하는 일을 생각해.', 'Subtracting the days means nothing here. Think about one day of work.')], [U(a), L('친구가 도와주니 혼자보다 빨라.', 'With help it is faster than alone.')], [U(t + 1), L('하루에 하는 몫을 더해 봐.', 'Add what they do in one day.')], [U(t - 1), L('하루에 하는 몫을 더해 봐.', 'Add what they do in one day.')]],
        why: L(`벽을 ${m}칸이라고 하면 하루에 ${m / a}칸 + ${m / b}칸 = ${m / a + m / b}칸. ${m} ÷ ${m / a + m / b} = ${t}일.`, `Say the wall has ${m} parts. Each day they paint ${m / a} + ${m / b} = ${m / a + m / b}. ${m} ÷ ${m / a + m / b} = ${t}.`),
        steps: L([`벽을 ${m}칸으로 나눠 (${a}와 ${b}로 모두 나누어떨어지게)`, `하루에 ${p.ko} ${m / a}칸, ${r.ko} ${m / b}칸 → 함께 ${m / a + m / b}칸`, `${m} ÷ ${m / a + m / b} = ${t}일`], [`Cut the wall into ${m} parts (${a} and ${b} both divide it)`, `Each day: ${p.en} ${m / a}, ${r.en} ${m / b} → ${m / a + m / b} together`, `${m} ÷ ${m / a + m / b} = ${t} days`]),
        hint: L('벽이 몇 칸이라고 정해 놓고, 하루에 몇 칸씩 칠하는지 봐.', 'Pretend the wall has parts. How many parts does each paint in a day?'),
        pic: { type: 'scene', items: [{ e: p.m, t: L(`혼자 ${a}일`, `alone ${a} days`) }, { e: '🖌️', t: '' }, { e: r.m, t: L(`혼자 ${b}일`, `alone ${b} days`) }] }, viz: { type: 'tbar', rows: [{ t: L('하루', '1 day'), parts: [{ n: m / a, t: m / a, c: 'a' }, { n: m / b, t: m / b, c: 'b' }, { n: m - m / a - m / b, t: '', c: 'w' }] }, { t: L(`${t}일`, `${t} days`), parts: [{ n: m / a * t, t: L(`${p.ko} ${m / a * t}`, `${p.en} ${m / a * t}`), c: 'a' }, { n: m / b * t, t: L(`${r.ko} ${m / b * t}`, `${r.en} ${m / b * t}`), c: 'b' }] }] } });
    } },
  { id: 't_avgspeed', g: 6, t: L('갈 때와 올 때', 'There and back'), idea: L('평균 빠르기 = 모두 간 거리 ÷ 모두 걸린 시간. 빠르기 둘의 평균이 아니야!', 'Average speed = total distance ÷ total time. Not the average of the speeds!'),
    gen() {
      const [a, b, v] = pick([[3, 6, 4], [4, 12, 6], [6, 12, 8], [10, 15, 12], [20, 30, 24], [30, 60, 40], [40, 60, 48], [2, 6, 3]]), D = (function l(x, y) { const g = (p, q) => (q ? g(q, p % q) : p); return x * y / g(x, y); }(a, b)) * pick([1, 2]), U = (x) => (x > 0 ? L(`1시간에 ${x}km`, `${x} km an hour`) : null), t1 = D / a, t2 = D / b;
      return mk({ d: {},
        q: L(`${D}km 떨어진 곳에 갔다 왔어. 갈 때는 1시간에 ${a}km, 올 때는 1시간에 ${b}km를 갔어. 갔다 온 길 전체의 평균 빠르기는?`, `A place is ${D} km away. You go there at ${a} km an hour and come back at ${b} km an hour. What is your average speed for the whole trip?`), ok: U(v),
        bad: [[Number.isInteger((a + b) / 2) ? U((a + b) / 2) : U((a + b - 1) / 2), L('느리게 간 시간이 더 길어서 그냥 평균 내면 안 돼.', 'You spend more time going slowly, so you cannot just take the average.')], [U(a + b), L('빠르기를 더하면 가장 빠른 것보다 빨라져 버려.', 'If you add them, you get more than your fastest speed.')], [U(b - a), L('빠르기의 차이는 평균이 아니야.', 'The difference is not the average.')], [U(b), L('갈 때는 더 느렸어.', 'You were slower on the way there.')], [U(a), L('올 때는 더 빨랐어.', 'You were faster on the way back.')]],
        why: L(`갈 때 ${pl(t1, 'h').split(' ')[0]}시간, 올 때 ${t2}시간. ${2 * D}km ÷ ${t1 + t2}시간 = 1시간에 ${v}km.`, `${pl(t1, 'hour')} there and ${pl(t2, 'hour')} back. ${2 * D} km ÷ ${t1 + t2} hours = ${v} km an hour.`),
        steps: L([`갈 때: ${D} ÷ ${a} = ${t1}시간`, `올 때: ${D} ÷ ${b} = ${t2}시간`, `모두: ${2 * D}km ÷ ${t1 + t2}시간 = 1시간에 ${v}km`], [`There: ${D} ÷ ${a} = ${t1} h`, `Back: ${D} ÷ ${b} = ${t2} h`, `All: ${2 * D} km ÷ ${t1 + t2} h = ${v} km an hour`]),
        hint: L('갈 때와 올 때 걸린 시간을 각각 구해 봐.', 'Find the time for each way.'),
        pic: { type: 'trow', rows: [{ t: L(`갈 때: 1시간에 ${a}km`, `there: ${a} km an hour`), items: ['🏠', '→', '🏖️'] }, { t: L(`올 때: 1시간에 ${b}km`, `back: ${b} km an hour`), items: ['🏠', '←', '🏖️'] }], cap: L(`한쪽 길이 ${D}km`, `${D} km each way`) }, viz: { type: 'tbar', rows: [{ t: L('시간', 'time'), parts: [{ n: t1, t: L(`갈 때 ${t1}`, `there ${t1}`), c: 'a' }, { n: t2, t: L(`올 때 ${t2}`, `back ${t2}`), c: 'b' }] }], cap: `${2 * D} ÷ ${t1 + t2} = ${v}` } });
    } },
  { id: 't_lastdigit', g: 6, t: L('나머지 시계 (끝자리 찾기)', 'Last digits'), idea: L('큰 수를 다 곱하지 말고 끝자리만 봐. 끝자리는 되풀이돼!', 'Do not multiply it all. Watch only the last digit. It repeats!'),
    gen() {
      const a = pick([2, 3, 7, 8]), n = rand(10, 50), cyc = [1, 2, 3, 4].map((i) => a ** i % 10), r = n % 4, ans = cyc[(r + 3) % 4];
      return mk({ d: {},
        q: L(`${a}을(를) ${n}번 곱하면 아주 큰 수가 돼. (${a} × ${a} × … × ${a}) 그 수의 일의 자리 숫자는?`, `Multiply ${n} copies of ${a}: ${a} × ${a} × … × ${a}. It is a huge number. What is its last digit?`), ok: ans,
        bad: [...cyc.filter((x) => x !== ans).map((x) => [x, L(`4번마다 되풀이돼. ${n}을(를) 4로 나눈 나머지가 ${r}이니 묶음의 ${r || 4}번째${r ? '' : '(마지막)'}야.`, `It repeats every 4. When you divide ${n} by 4, ${r} is left over, so it is ${r ? `number ${r}` : 'the last one'} in the group of 4.`)]), [0, L(`${a}을(를) 아무리 곱해도 끝자리가 0이 되지 않아.`, `However many times you multiply ${a}, the last digit is never 0.`)]],
        why: L(`끝자리는 ${cyc.join(', ')}이(가) 되풀이돼. ${n} ÷ 4의 나머지가 ${r}이니 ${r || 4}번째 수 ${ans}.`, `The last digits repeat: ${cyc.join(', ')}. ${n} ÷ 4 leaves ${r}, so take number ${r || 4}: ${ans}.`),
        steps: L([`끝자리만 적어: ${cyc.join(' → ')} → ${cyc[0]} → …`, '4개마다 되풀이', `${n} = 4 × ${Math.floor(n / 4)}${r ? ` + ${r} → ${r}번째` : ' → 딱 나누어떨어지니 4번째'}: ${ans}`], [`Write only the last digits: ${cyc.join(' → ')} → ${cyc[0]} → …`, 'They repeat every 4', `${n} = 4 × ${Math.floor(n / 4)}${r ? ` + ${r} → number ${r}` : ' → exact, so number 4'}: ${ans}`]),
        hint: L('1번, 2번, 3번… 곱할 때 끝자리만 차례로 적어 봐.', 'Write the last digit after 1, 2, 3, … copies.'),
        pic: { type: 'trow', rows: [{ items: range(1, 4).map((i) => a ** i) }], cap: L(`${a}을(를) 1번, 2번, 3번, 4번 곱하면`.replace(/을\(를\)/, '을(를)'), `1, 2, 3 and 4 copies of ${a}`) }, viz: { type: 'trow', rows: [{ items: range(1, 8).map((i) => cyc[(i - 1) % 4]), hi: [(r + 3) % 4, (r + 3) % 4 + 4], wide: 4 }], cap: L('4개마다 되풀이', 'It repeats every 4') } });
    } },
];
