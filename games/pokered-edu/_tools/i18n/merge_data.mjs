/* 영어판 ⑥ 번역 조각 → 게임이 읽는 data/en/{bank,ui}.json. 실행: node _tools/i18n/merge_data.mjs
 * 문제은행은 수학 원리·과학만 담는다(다른 과목은 전체 영어를 만들 때). */
import fs from 'fs';
const R = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), D = '_tools/i18n/';
const ko = process.argv[2] || D + 'ko_ui'; // en_ui 와 번호가 짝인 한국어 (번역할 때 뽑은 그대로 둔다)
const bank = {}, KEYS = ['q', 'a', 'why', 'wrong', 'help', 'steps', 'need', 'pic', 'viz', 'voc'];
for (const f of fs.readdirSync(D + 'en').filter((x) => /^(science_|concept_)/.test(x))) for (const q of R(D + 'en/' + f)) bank[q.id] = Object.fromEntries(KEYS.filter((k) => q[k] != null).map((k) => [k, q[k]]));
const src = ['science_a', 'science_b', 'science_c', 'concept_math'].flatMap((n) => R(`data/${n}.json`));
const miss = src.filter((q) => !bank[q.id]); if (miss.length) { console.error('번역 빠짐', miss.map((q) => q.id)); process.exit(1); }
const t = {}; let dup = 0;
for (const f of fs.readdirSync(D + 'en_ui').filter((x) => x.startsWith('ui_'))) { const en = R(D + 'en_ui/' + f); R(`${ko}/${f}`).forEach((r, i) => {
  if (en[i].includes('(?!)')) return; // 정규식 틀(글이 아님)
  if (r.k in t && t[r.k] !== en[i]) { dup++; if (process.argv[3]) console.log(`겹침 ${r.k} → ${t[r.k]} | ${en[i]}`); } else t[r.k] = en[i];
}); }
const core = R(D + 'core.json'), w = R(D + 'en_ui/why.json'), why = { ...w.why };
for (const f of fs.readdirSync(D + 'en').filter((x) => x.startsWith('lectures_'))) { const d = R(D + 'en/' + f); for (const [id, l] of Array.isArray(d) ? d.map((l) => [l.id, l]) : Object.entries(d)) if (/^[ms]_/.test(id) && l.why) why[id] = l.why; }
Object.assign(t, core.t);
fs.mkdirSync('data/en', { recursive: true });
fs.writeFileSync('data/en/bank.json', JSON.stringify(bank)); fs.writeFileSync('data/en/ui.json', JSON.stringify({ t, titles: w.titles, why, gloss: core.gloss }));
console.log(`문제 ${Object.keys(bank).length}, 글 ${Object.keys(t).length}(뜻이 둘인 것 ${dup}), 까닭 ${Object.keys(why).length}`);
