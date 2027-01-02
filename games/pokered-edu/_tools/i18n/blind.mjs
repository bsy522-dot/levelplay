/* 영어판 ⑧ 영어만 보고 푸는 시험지 만들기·채점 (정답은 시험지에 넣지 않는다).
 * 만들기: node --import ./_tools/_localfs.mjs _tools/i18n/blind.mjs make <폴더>   채점: … blind.mjs mark <폴더>   (답안 = {"번호": 1~4}) */
import fs from 'fs';
import { useEn, enView } from '../../js/i18n.js';
import { MATH } from '../../js/learn/math.js';
import { MATH_ADV } from '../../js/learn/math_adv.js';
const R = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), [, , job, dir] = process.argv;
if (job === 'make') {
  const bank = R('data/en/bank.json'); useEn(R('data/en/ui.json'), bank); const key = {}, calc = [], rows = [];
  const line = (id, v) => `${id}) ${v.q}${v.help ? ` [help: ${v.help}]` : ''}${v.pic ? ` [picture: ${JSON.stringify(v.pic, (k, x) => (k === '_en' ? undefined : x)).slice(0, 260)}]` : ''}\n${v.a.map((a, i) => `  ${i + 1}. ${a}`).join('\n')}`;
  for (const s of [...MATH, ...MATH_ADV]) { const seen = new Set(); for (let i = 0; i < 40 && seen.size < 6; i++) { const v = enView(s.gen(i % 2 === 1)); if (!v) continue; const g = v.q.replace(/[−\d.]+/g, '#'); if (seen.has(g)) continue; seen.add(g); const id = `${s.id}.${seen.size}`; key[id] = v.c + 1;
    calc.push(`${line(id, v)}\n  ANSWER ${v.c + 1}\n  why: ${v.why}\n  wrong: ${Object.entries(v.wrong).map(([k, w]) => `(${+k + 1}) ${w}`).join(' ')}${v.steps ? `\n  steps: ${v.steps.join(' / ')}` : ''}`); } }
  for (const n of ['science_a', 'science_b', 'science_c', 'concept_math']) for (const q of R(`data/${n}.json`)) { key[q.id] = q.c + 1; rows.push(line(q.id, bank[q.id])); }
  fs.writeFileSync(`${dir}/key.json`, JSON.stringify(key)); fs.writeFileSync(`${dir}/calc.txt`, calc.join('\n\n'));
  const n = Math.ceil(rows.length / 4); for (let i = 0; i < 4; i++) fs.writeFileSync(`${dir}/sheet_${i + 1}.txt`, rows.slice(i * n, (i + 1) * n).join('\n'));
  console.log('계산', calc.length, '문제은행', rows.length);
} else {
  const key = R(`${dir}/key.json`); let n = 0; const bad = [];
  for (const f of fs.readdirSync(dir).filter((x) => /^ans_\d/.test(x))) for (const [id, a] of Object.entries(R(`${dir}/${f}`))) { n++; if (key[id] !== a) bad.push(`${id}: 답안 ${a}, 정답 ${key[id]}`); }
  console.log(`채점 ${n}, 다름 ${bad.length}\n` + bad.join('\n'));
}
