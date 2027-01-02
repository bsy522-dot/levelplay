/* 영어판 ⑤ 화면·계산 문제 글 번역 검사. 실행: node _tools/i18n/check_ui.mjs <한국어 조각> <영어 조각 {"0":"…"}> */
import fs from 'fs';
const [ko, en] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const PH = /\{([\w$]+)(?::[w2])?(#[^{}#]*#[^{}#]*)?\}/g; let err = 0, warn = 0;
const E = (i, m) => { err++; console.log(`✗ ${i}: ${m}\n   ${ko[i]?.k}\n   ${en[i]}`); };
ko.forEach((r, i) => {
  const t = en[i]; if (typeof t !== 'string') return E(i, '번역 없음');
  if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(t)) E(i, '한글 남음');
  const names = [...r.k.matchAll(/\{([\w$]+)\}/g)].map((m) => m[1]), got = [...t.matchAll(PH)].filter((m) => !m[2]).map((m) => m[1]);
  for (const m of t.matchAll(PH)) if (!names.includes(m[1])) E(i, `없는 자리 {${m[1]}}`);
  if (/\{[^{}]*$|\{\}/.test(t) || (t.match(/\{/g) || []).length !== (t.match(/\}/g) || []).length) E(i, '중괄호 짝');
  const rnd = names.filter((n) => /\b(pick|rand|shuffle|nz|sgn)\(/.test((r.x || {})[n] || '')), rg = got.filter((n) => rnd.includes(n));
  if (rnd.join() !== rg.join()) E(i, `뽑기 자리(${rnd}) 는 한 번씩, 같은 순서로 꼭 써야 함`);
  const lost = [...new Set(names)].filter((n) => !t.includes('{' + n)); if (lost.length) { warn++; console.log(`· ${i}: 뺀 자리 ${lost}  |  ${r.k}  →  ${t}`); }
  const nums = (s) => (s.replace(PH, ' ').match(/\d+/g) || []).sort().join(); if (nums(r.k) !== nums(t)) { warn++; console.log(`· ${i}: 숫자 ${nums(r.k)} → ${nums(t)}  |  ${t}`); }
});
console.log(`${ko.length}줄, 오류 ${err}, 살펴볼 것 ${warn}`); process.exit(err ? 1 : 0);
