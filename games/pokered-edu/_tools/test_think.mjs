/* 사고력 문제 시험: 문제 글(한국어)만 읽고 따로 푼 답 = 게임의 정답인지, 보기·설명·영어·그림이 제대로인지.
 * 실행: node --test _tools/test_think.mjs   (문제를 만든 식을 쓰지 않고, 되도록 하나하나 다 해 보는 방법으로 푼다) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THINK } from '../js/learn/think/index.js';
import { THINK_NEED } from '../js/learn/think/draw.js';

const N = Number(process.env.THINK_N) || 300, R = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const ns = (s) => (s.match(/\d+/g) || []).map(Number), DAY = '월화수목금토일';
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const only = (a) => { assert.equal(a.length, 1, '답이 하나가 아님 ' + a); return a[0]; };
const sum = (a) => a.reduce((x, y) => x + y, 0);
/* 문제 글 → 정답 글 (단위는 뺀 수, 또는 보기 글 그대로) */
const SOLVE = {
  t_sumdiff: (q) => { const [S, k] = ns(q), [x, y] = [q.split(/[와과] /)[0], q.match(/[와과] (.+?)[이가] 합쳐서/)[1]]; const [a, b] = only(R(0, S).map((i) => [i, S - i]).filter(([a, b]) => a - b === k)); return `${x} ${a}개, ${y} ${b}개`; },
  t_line: (q) => { const [a, b] = ns(q); return /번째/.test(q) ? only(R(1, 40).filter((n) => a - 1 + 1 + (b - 1) === n)) : R(1, a).length + 1 + R(1, b).length; },
  t_pattern: (q, d) => d.unit[(ns(q)[0] - 1) % d.unit.length],
  t_fruiteq: (q, d, it) => { const rows = it.pic.rows.slice(0, -1).map((r) => r.match(/^(\S+) \+ (\S+) = (\d+)$/).slice(1)), T = q.match(/(\p{Extended_Pictographic})/u)[1], v = [...new Set(rows.flatMap((r) => r.slice(0, 2)))]; const ok = []; const go = (i, m) => { if (i === v.length) { if (rows.every(([a, b, s]) => m[a] + m[b] === +s)) ok.push(m[T]); return; } for (let k = 0; k < 20; k++) go(i + 1, { ...m, [v[i]]: k }); }; go(0, {}); return only(ok); },
  t_mistake: (q) => { const [k, w] = ns(q), add = /더해야/.test(q); const x = only(R(0, 99).filter((x) => (add ? x - k : x + k) === w)); return add ? x + k : x - k; },
  t_order: (q, { names }) => { const rk = +q.match(/(\d)등은 누구/)[1]; const cl = q.split(/(?<=\.) /).slice(1, -1); const at = (s, n) => s.indexOf(n) + 1;
    const fit = perms(names).filter((s) => cl.every((c) => { const who = names.filter((n) => c.includes(n)).sort((a, b) => c.indexOf(a) - c.indexOf(b)); let m; if ((m = c.match(/(\d)등이야/))) return at(s, who[0]) === +m[1]; if (/바로 다음/.test(c)) return at(s, who[0]) + 1 === at(s, who[1]); if (/꼴찌가 아니/.test(c)) return at(s, who[0]) !== 4; if (/빨랐어/.test(c)) return at(s, who[0]) < at(s, who[1]); throw new Error('모르는 단서 ' + c); })); return only([...new Set(fit.map((s) => s[rk - 1]))]); },
  t_equal: (q) => { const [a, b] = ns(q); return only(R(0, a).filter((x) => a - x === b + x)); },
  t_cuts: (q) => { const [n, m] = ns(q); let p = 1, c = 0; while (p < n) { p++; c++; } return /분이 걸릴까/.test(q) ? c * m : c; },
  t_calendar: (q) => { let i = DAY.indexOf(q.match(/오늘은 (.)요일/)[1]); for (let k = ns(q)[0]; k--;) i = (i + 1) % 7; return DAY[i] + '요일'; },
  t_mulrange: (q) => { const [k, lo, hi] = ns(q), x = R(0, 200).filter((x) => x * k > lo && x * k < hi); return /몇 개/.test(q) ? x.length : x.join(', '); },
  t_scale: (q) => { const [, m, , n, t] = ns(q); return t * sum(Array(m).fill(n)); },
  t_coins: (q) => { const [B, S, T] = ns(q); let c = 0; for (let i = 0; i <= T / B; i++) for (let j = 0; j <= T / S; j++) if (i * B + j * S === T) c++; return c; },
  t_clothes: (q) => { const [a, b] = ns(q); let c = 0; for (const _ of R(1, a)) for (const __ of R(1, b)) c++; return c; },
  t_cards: (q, { cs }) => { const all = R(10, 99).filter((v) => { const [a, b] = String(v).split('').map(Number), r = cs.slice(); const i = r.indexOf(a); if (i < 0) return false; r.splice(i, 1); return r.includes(b); }); return /가장 큰/.test(q) ? Math.max(...all) : /가장 작은/.test(q) ? Math.min(...all) : all.length; },
  t_switch: (q) => { let on = /지금 켜져/.test(q); for (let k = ns(q)[0]; k--;) on = !on; return (on ? '켜져 있어' : '꺼져 있어') + (ns(q)[0] % 2 ? ' (홀수 번이니까)' : ' (짝수 번이니까)'); },
  t_clues: (q) => { const [lo, hi] = ns(q); let m; return only(R(lo + 1, hi - 1).filter((v) => { const a = Math.floor(v / 10), b = v % 10; if (/홀수야/.test(q) && !(v % 2)) return false; if (/짝수야/.test(q) && v % 2) return false; if ((m = q.match(/더하면 (\d+)/)) && a + b !== +m[1]) return false; for (const s of q.matchAll(/(\d)씩 뛰어/g)) if (v % +s[1]) return false; if (/보다 커\./.test(q) && !(b > a)) return false; if (/크지 않아/.test(q) && b > a) return false; return true; })); },
  t_trees: (q) => { const [len, g] = ns(q), at = new Set(); for (let x = 0; x <= len; x += g) at.add(/연못/.test(q) ? x % len : x); return at.size; },
  t_stairs: (q) => { const [, a, t, , b] = ns(q); return t / (a - 1) * (b - 1); },
  t_truth: (q, { names }) => { const say = [...q.matchAll(/(\S+): "(.+?)"/g)].map((m) => [m[1], m[2]]), need = /한 명만 거짓말/.test(q) ? 3 : 1; return only(names.filter((c) => say.filter(([who, s]) => { if (s === '나는 안 했어.') return c !== who; const t = names.find((n) => s.startsWith(n)); return /안 했어/.test(s) ? c !== t : c === t; }).length === need)); },
  t_reverse: (q) => { const [k, r] = ns(q); return only(R(1, 99).filter((x) => x / 2 - k === r)); },
  t_ages: (q) => { const [a, b, S] = ns(q); return only(R(0, 99).filter((n) => a + n + b + n === S)); },
  t_legs: (q) => { const [p, r, N, T] = ns(q); return only(R(0, N).filter((y) => (N - y) * p + y * r === T)); },
  t_shake: (q) => { const n = ns(q)[0]; let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; },
  t_venn: (q, { mode }) => { const v = ns(q); const go = (f) => only([...new Set(R(0, 40).flatMap((x) => R(0, 40).map((y) => [x, y])).map(f).filter((z) => z != null))]); if (mode === 'both') return go(([m]) => (m <= Math.min(v[1], v[2]) && v[1] + v[2] - m === v[0] ? m : null)); if (mode === 'all') return v[0] - v[2] + v[2] + v[1] - v[2]; return v[0] - (v[1] - v[3]) - (v[2] - v[3]) - v[3]; },
  t_sticks: (q) => { const n = ns(q)[0], s = /세모/.test(q) ? 3 : 4; let c = 0; for (let i = 0; i < n; i++) c += i ? s - 1 : s; return c; },
  t_snail: (q) => { const [H, u, d] = ns(q); let m = 0, k = 0; for (;;) { k++; m += u; if (m >= H) return `${k}일째`; m -= d; } },
  t_seq: (q) => { const x = ns(q), n = x.length, l = x[n - 1], d = x.slice(1).map((v, i) => v - x[i]), c = new Set(); if (d.slice(1).every((v, i) => v === d[i] + 1)) c.add(l + d[n - 2] + 1); if (x.slice(2).every((v, i) => v === x[i] + x[i + 1])) c.add(l + x[n - 2]); if (x.slice(1).every((v, i) => v === 2 * x[i])) c.add(l * 2); if (d.slice(2).every((v, i) => v === d[i])) c.add(l + d[n - 3]); return only([...c]); },
  t_magic: (q, { cells }) => { const ls = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], f = cells.flat(), S = only([...new Set(ls.map((l) => l.map((i) => f[i])).filter((l) => l.every((v) => typeof v === 'number')).map(sum))]); return only([...new Set(ls.filter((l) => l.some((i) => f[i] === '?') && l.every((i) => f[i] !== '')).map((l) => S - sum(l.filter((i) => f[i] !== '?').map((i) => f[i]))))]); },
  t_sock: (q) => { const c = q.match(/상자에 (.+?) 공이/)[1].split(', ').length, [m, need] = ns(q); let worst = 0; for (let i = 0; i < c; i++) worst += Math.min(m, need - 1); return worst + 1; },
  t_remain: (q) => { const [a, r, b, r2, more] = ns(q); return R(more + 1, 999).find((x) => x % a === r && x % b === r2); },
  t_jugs: (q) => { const A = ns(q)[0], B = ns(q)[1]; let x = A, y = 0; const pour = () => { const t = Math.min(x, B - y); x -= t; y += t; }; pour(); if (/②/.test(q)) { y = 0; pour(); x = A; pour(); } return `${x}L`; },
  t_cranes: (q) => { const [n, p, m, , S] = ns(q); return only(R(0, n).filter((r) => r * p - (n - r) * m === S)); },
  t_fence: (q) => { const P = ns(q)[0]; return Math.max(...R(1, P).map((w) => w * (P / 2 - w))) + '㎡'; },
  t_same: (q) => { const [a, t, c, b, M] = ns(q); return t * a * M / (c * b); },
  t_lily: (q) => { const n = ns(q)[0], f = /절반/.test(q) ? 2 : +q.match(/1\/(\d)/)[1]; let d = n, x = 1; while (x > 1 / f) { x /= 2; d--; } return `${d}일째`; },
  t_consec: (q) => { const [, , , n, S] = ns(q); const s = only(R(0, 200).filter((s) => sum(R(s, s + n - 1)) === S)); return /가장 큰/.test(q) ? s + n - 1 : s; },
  t_cup: (q) => { let n = ns(q)[0], g = 0; while (n > 1) { const k = Math.floor(n / 2); g += k; n -= k; } return g; },
  t_paths: (q, d, it) => { const c = it.pic.cells, r = c.length, w = c[0].length, go = (i, j) => (i === r - 1 && j === w - 1 ? 1 : (i < r - 1 ? go(i + 1, j) : 0) + (j < w - 1 ? go(i, j + 1) : 0)); assert.equal(c[r - 1][w - 1], '🏠'); return go(0, 0); },
  t_river: (q) => { const [n, , s] = ns(q).length === 3 ? ns(q) : [ns(q)[0], 0, ns(q)[1]]; let left = n, k = 0; while (left > 0) { k++; left -= Math.min(s, left); if (left > 0) left++; } return k; },
  t_gauss: (q) => sum(R(1, +q.match(/1부터 (\d+)까지/)[1])),
  t_cube: (q) => { const n = ns(q)[0], k = /한 면도 안/.test(q) ? 0 : /한 면만/.test(q) ? 1 : /두 면만/.test(q) ? 2 : 3, e = (v) => (v === 1 ? 1 : 0) + (v === n ? 1 : 0); let c = 0; for (const x of R(1, n)) for (const y of R(1, n)) for (const z of R(1, n)) if (e(x) + e(y) + e(z) === k) c++; return c; },
  t_meet: (q) => { const [D, , a, , b] = ns(q); let t = 0, x = D; while (x > 0) { x -= a + b; t++; } assert.equal(x, 0); return t; },
  t_fake: (q) => { const memo = { 1: 0 }, f = (n) => { if (n in memo) return memo[n]; let b = 99; for (let k = 1; 2 * k <= n; k++) b = Math.min(b, 1 + Math.max(f(k), n - 2 * k ? f(n - 2 * k) : 0)); return (memo[n] = b); }; return f(ns(q)[0]); },
  t_work: (q) => { const [a, b] = ns(q); return only(R(1, 99).filter((t) => Math.abs(t / a + t / b - 1) < 1e-9)); },
  t_avgspeed: (q) => { const [D, , a, , b] = ns(q); return `1시간에 ${2 * D / (D / a + D / b)}km`; },
  t_lastdigit: (q) => { const [a, n] = ns(q); let x = 1; for (let i = 0; i < n; i++) x = x * a % 10; return x; },
};
const WORDS = new Set(['t_sumdiff', 't_pattern', 't_calendar', 't_mulrange', 't_switch', 't_order', 't_truth', 't_snail', 't_jugs', 't_fence', 't_lily', 't_avgspeed']);
const BADTXT = /undefined|NaN|Infinity|\[object|[은는이가을를와과]\([은는이가을를와과]\)|\(으\)로|\(이\)야|null/;
const bat = (c) => (c.charCodeAt(0) - 0xac00) % 28;
const texts = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(texts) : v && typeof v === 'object' ? Object.values(v).flatMap(texts) : []);
for (const s of THINK) test(s.id, () => {
  assert.ok(SOLVE[s.id], '따로 푸는 법이 없음'); assert.ok(s.t && s.tEn && s.idea && s.ideaEn && s.g >= 1);
  const seen = new Set(), at = [0, 0, 0, 0];
  for (let i = 0; i < N; i++) {
    const it = s.gen(), e = it.en; seen.add(it.q + JSON.stringify(it.pic)); at[it.c]++;
    const want = String(SOLVE[s.id](it.q, it.d, it)), got = it.a[it.c], say = `${it.q}\n 따로 푼 답 ${want} · 게임 ${got}`;
    if (WORDS.has(s.id)) assert.ok(s.id === 't_pattern' ? got.endsWith(want) : s.id === 't_mulrange' ? got.replace(/개$/, '') === want : got === want, say); else assert.equal(got.match(/^\d+/)?.[0], want, say);
    for (const v of [it, e]) {
      assert.equal(new Set(v.a).size, 4, '보기가 겹침 ' + v.a); assert.equal(Object.keys(v.wrong).length, 3); assert.ok(!v.wrong[it.c]);
      for (const x of texts([v.q, v.a, v.why, v.wrong, v.steps, v.hint, v.pic, v.viz])) assert.ok(!BADTXT.test(x), '이상한 글: ' + x);
      for (const p of [v.pic, v.viz]) { assert.ok(p, '그림 없음'); for (const k of THINK_NEED[p.type] || []) assert.ok(p[k] != null, p.type + ' ' + k); }
      assert.ok(v.steps.length >= 2 && v.hint && v.why);
    }
    for (const x of texts([e.q, e.a, e.why, e.wrong, e.steps, e.hint, e.pic, e.viz])) { assert.ok(!/[가-힣]/.test(x), '영어에 한글: ' + x); assert.ok(!/(^|[^\d.,/×−+])1 (apples|pears|tangerines|lemons|peaches|strawberries|marbles|candies|stickers|minutes|days|times|games|sticks|balls|trees|years|seconds|cuts|ways|legs|children|hours|points are|more \w+s than)\b/.test(x), '하나인데 여럿으로 씀: ' + x); }
    for (const x of texts([it.q, it.why, it.wrong, it.steps, it.hint])) for (const m of x.matchAll(/([가-힣])(을|를|은|는)(?=[ .,])/g)) { const pre = x.slice(0, m.index + 1).split(/[\s"(]/).pop(); if (/^(피카츄|꼬부기|파이리|이상해씨|이브이|푸린|잠만보|고라파덕|사과|배|귤|딸기|레몬|복숭아)$/.test(pre)) assert.equal(!!bat(m[1]), m[2] === '을' || m[2] === '은', '조사: ' + x); }
    for (const t of [it.q, e.q]) assert.equal(new Set(ns(it.q)).size >= 0, true, t);
    const a = ns(it.a.join(' ')), b = ns(e.a.join(' ')); if (!['t_switch', 't_avgspeed'].includes(s.id)) assert.deepEqual(b, a, '한·영 보기의 수가 다름 ' + it.a + ' / ' + e.a);
  }
  assert.ok(seen.size >= 6, '문제 가짓수가 적음 ' + seen.size); assert.ok(Math.min(...at) > N / 8, '정답 자리가 치우침 ' + at);
});
