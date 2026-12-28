/* 영어판 ① 문제은행·강의를 번역 조각으로 나눈다.
 * 실행: node _tools/i18n/extract_data.mjs <조각 폴더>
 * 조각 하나 = [{id, …글이 든 칸만}] . 번역자는 같은 모양으로 한글 자리만 영어로 바꿔 돌려준다 → check_data.mjs → merge_data.mjs */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.resolve(process.argv[2] || '.');
fs.mkdirSync(OUT, { recursive: true });
export const BANKS = { science_a: 30, science_b: 30, science_c: 30, concept_math: 34, human: 30, arts: 32, jobs: 34 };
const KEEP = ['id', 'c', 'q', 'help', 'a', 'why', 'wrong', 'steps', 'need', 'pic', 'viz'];
const read = (f) => JSON.parse(fs.readFileSync(path.join(GAME, 'data', f + '.json'), 'utf8'));
const write = (name, arr) => fs.writeFileSync(path.join(OUT, name + '.json'), '[\n' + arr.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
const list = [];
for (const [f, n] of Object.entries(BANKS)) {
  const items = read(f).map((q) => Object.fromEntries(KEEP.filter((k) => q[k] != null && q[k] !== '').map((k) => [k, q[k]])));
  for (let i = 0, k = 1; i < items.length; i += n, k++) { const name = `${f}_${String(k).padStart(2, '0')}`; write(name, items.slice(i, i + n)); list.push([name, Math.min(n, items.length - i)]); }
}
const lec = read('lectures');
const ids = Object.keys(lec); let buf = [], size = 0, k = 1;
const flush = () => { if (!buf.length) return; const name = `lectures_${String(k++).padStart(2, '0')}`; write(name, buf); list.push([name, buf.length]); buf = []; size = 0; };
for (const id of ids) {
  const { title, why, slides, key, video } = lec[id];
  const it = { id, title, why, slides, key, ...(video ? { video: video.map((v) => ({ id: v.id, t: v.t })) } : {}) };
  const s = (JSON.stringify(it).match(/[가-힣]/g) || []).length;
  if (size + s > 10500) flush();
  buf.push(it); size += s;
}
flush();
console.log(list.length + '조각'); console.log(list.map(([a, b]) => `${a}:${b}`).join(' '));
