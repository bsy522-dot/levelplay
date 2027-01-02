/* 사고력 문제의 뼈대 (2027-01-02). 회장님: "단순 계산보다 논리적 사고가 필요한 … 논술 문제 많이 줘 가능하면 그림으로"
 *  · 글은 처음부터 한국어·영어를 함께 쓴다: L('한국어', 'English'). mk() 가 두 말의 문제를 같은 보기 순서로 만든다.
 *  · 보기마다 '어디서 헷갈렸는지' 설명이 붙는다. d = 문제의 숫자들(시험이 따로 풀어 정답을 맞춰 보는 데 쓴다). */
import { rand, pick, shuffle } from '../../util.js';
import { fixJosa } from '../math.js';

export { rand, pick, shuffle };
export const L = (ko, en) => ({ L: 1, ko, en });
const res = (v, k) => (v == null || typeof v !== 'object' ? v : v.L ? v[k] : Array.isArray(v) ? v.map((x) => res(x, k)) : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, res(b, k)])));
const yida = (s) => s.replace(/([가-힣])\(이\)야/g, (_, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '이야' : '야')); // 사과(이)야 → 사과야
const josa = (v) => (typeof v === 'string' ? yida(fixJosa(v)) : Array.isArray(v) ? v.map(josa) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, josa(b)])) : v);

/** {q, ok, bad:[[보기, 왜 틀렸나]…], why, steps, hint, pic(문제 그림), viz(풀이 그림), d} → 문제. 보기가 모자라면 null(다시 뽑는다) */
export function mk({ q, ok, bad, why, steps, hint, pic, viz, d }) {
  const key = (v, k) => String(res(v, k)), list = [{ v: ok }], ko = new Set([key(ok, 'ko')]), en = new Set([key(ok, 'en')]);
  for (const b of bad) {
    if (!b || list.length === 4) continue;
    const [v, w] = b; if (v == null || (typeof v === 'number' && !(v >= 0)) || ko.has(key(v, 'ko')) || en.has(key(v, 'en'))) continue;
    ko.add(key(v, 'ko')); en.add(key(v, 'en')); list.push({ v, w });
  }
  if (list.length < 4) return null;
  const o = shuffle([0, 1, 2, 3]), c = o.indexOf(0);
  const side = (k) => {
    const r = { q: res(q, k), a: o.map((i) => String(res(list[i].v, k))), why: res(why, k), wrong: {}, steps: res(steps, k), hint: res(hint, k), pic: res(pic, k), viz: res(viz, k) };
    o.forEach((i, j) => { if (i) r.wrong[j] = res(list[i].w, k); });
    return r;
  };
  return { ...josa(side('ko')), c, en: side('en'), d };
}

/* 이름과 물건 (한국어·영어) */
const N = (ko, en, e, dex) => ({ ko, en, e, m: dex ? `@${dex}` : e }); // m: 그림 한 칸에 놓을 때 쓰는 진짜 포켓몬 그림('@25' → viz.js 가 그린다)
export const POKE = [N('피카츄', 'Pikachu', '⚡', 25), N('꼬부기', 'Squirtle', '🐢', 7), N('파이리', 'Charmander', '🔥', 4), N('이상해씨', 'Bulbasaur', '🌱', 1), N('이브이', 'Eevee', '🦊', 133), N('푸린', 'Jigglypuff', '🎀', 39), N('잠만보', 'Snorlax', '😴', 143), N('고라파덕', 'Psyduck', '🦆', 54)];
export const FRUIT = [N('사과', 'apple', '🍎'), N('배', 'pear', '🍐'), N('귤', 'tangerine', '🍊'), N('딸기', 'strawberry', '🍓'), N('레몬', 'lemon', '🍋'), N('복숭아', 'peach', '🍑')];
export const some = (arr, n) => shuffle(arr).slice(0, n);
/** 영어 수 세기: pl(3, 'apple') → "3 apples" */
const IRR = { berry: 'berries', candy: 'candies', strawberry: 'strawberries', peach: 'peaches', box: 'boxes', match: 'matches', child: 'children', person: 'people', foot: 'feet', match_: 'matches' };
export const many = (w) => IRR[w] || w + 's';
export const pl = (n, w) => `${n} ${n === 1 ? w : many(w)}`;
export const be = (n) => (n === 1 ? 'is' : 'are');
export const list = (a) => a.join(', ');
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
