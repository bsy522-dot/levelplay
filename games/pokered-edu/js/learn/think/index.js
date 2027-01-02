/* 사고력 문제 모음. 수학 사다리(MATH 배열)에는 끼우지 않는다 — 세이브가 사다리의 '번호'로 진도를 적기 때문(끼우면 진도가 틀어진다).
 * 기록은 learn.sk['t_…'] 에만 남는다. 옛 판은 모르는 이름을 그냥 지나친다. */
import { A } from './a.js';
import { B } from './b.js';
import { C } from './c.js';

/** 영어 문제는 item.en 에 들어 있다. 뽑기가 어긋나면(보기가 겹침·답이 여럿) 다시 뽑는다 */
const wrap = (s) => ({ ...s, t: s.t.ko, tEn: s.t.en, idea: s.idea.ko, ideaEn: s.idea.en, think: true, gen: () => { for (let i = 0; i < 400; i++) { const q = s.gen(); if (q) return q; } throw new Error('사고력 문제를 못 만듦 ' + s.id); } });
export const THINK = [...A, ...B, ...C].map(wrap);
export const THINK_BY = Object.fromEntries(THINK.map((s) => [s.id, s]));
