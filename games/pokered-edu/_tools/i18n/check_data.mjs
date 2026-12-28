/* 영어판 ② 번역 조각 검사: 모양·숫자·남은 한글·보기 겹침·길이.
 * 실행: node _tools/i18n/check_data.mjs <한국어 조각.json> <영어 조각.json>   (오류가 있으면 종료 코드 1) */
import fs from 'fs';
const [ko, en] = [process.argv[2], process.argv[3]].map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const H = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
const err = [], warn = [];
const nums = (s) => (String(s).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).sort().join(' ');
const LIM = { q: 300, help: 260, a: 70, why: 460, wrong: 330, steps: 120, need: 300, title: 60, h: 48, text: 330, tip: 150, key: 160, t: 60 };
function walk(k, e, p, field, id) {
  if (typeof k === 'string') {
    if (typeof e !== 'string') { err.push(`${id} ${p}: 글이어야 하는데 ${typeof e}`); return; }
    if (!H.test(k)) { if (k !== e) err.push(`${id} ${p}: 한글이 없는 글은 그대로 두어야 함 "${k}" → "${e}"`); return; }
    if (!e.trim()) err.push(`${id} ${p}: 비어 있음`);
    if (H.test(e)) warn.push(`${id} ${p}: 한글 남음(한글 글자 자체를 묻는 문제만 허용) "${e.slice(0, 80)}"`);
    const a = nums(k), b = nums(e);
    if (a !== b) warn.push(`${id} ${p}: 숫자 다름 [${a}] → [${b}] | ${k.slice(0, 60)} → ${e.slice(0, 80)}`);
    const L = LIM[field]; if (L && e.length > L) warn.push(`${id} ${p}: 김(${e.length}자 > ${L}) ${e.slice(0, 60)}…`);
    return;
  }
  if (Array.isArray(k)) {
    if (!Array.isArray(e) || e.length !== k.length) { err.push(`${id} ${p}: 개수 다름 ${k.length} → ${e && e.length}`); return; }
    k.forEach((x, i) => walk(x, e[i], `${p}[${i}]`, field, id)); return;
  }
  if (k && typeof k === 'object') {
    if (!e || typeof e !== 'object' || Array.isArray(e)) { err.push(`${id} ${p}: 모양 다름`); return; }
    const ka = Object.keys(k), ea = Object.keys(e);
    for (const x of ka) if (!(x in e)) err.push(`${id} ${p}: '${x}' 칸이 빠짐`);
    for (const x of ea) if (!(x in k) && !(x === 'voc' && p === '')) err.push(`${id} ${p}: '${x}' 칸이 더 있음`);
    for (const x of ka) if (x in e) walk(k[x], e[x], p ? `${p}.${x}` : x, /^\d+$/.test(x) ? field : x, id);
    return;
  }
  if (k !== e) err.push(`${id} ${p}: 값이 바뀜 ${JSON.stringify(k)} → ${JSON.stringify(e)}`);
}
if (!Array.isArray(en) || en.length !== ko.length) err.push(`항목 수 다름: ${ko.length} → ${en && en.length}`);
else ko.forEach((k, i) => {
  if (!en[i] || en[i].id !== k.id) { err.push(`${i}번째 id 다름: ${k.id} → ${en[i] && en[i].id}`); return; }
  walk(k, en[i], '', '', k.id);
  if (Array.isArray(k.a)) { // 문제은행: 낱말장(voc) 2~5쌍, 문제·보기에 나온 낱말
    const v = en[i].voc;
    if (!Array.isArray(v) || !v.length || v.some((x) => !Array.isArray(x) || x.length !== 2 || !/[A-Za-z]/.test(x[0]) || !H.test(x[1]))) err.push(`${k.id} voc: [["영어","한국어"], …] 이 있어야 함`);
    else {
      if (v.length > 6) warn.push(`${k.id} voc: ${v.length}개 (5개 이하로)`);
      const all = [en[i].q, en[i].help || '', ...(en[i].a || [])].join(' ').toLowerCase();
      for (const [w] of v) { const stem = w.toLowerCase().replace(/(ies|es|s|ed|ing|e|y)$/, ''); if (!all.includes(stem)) warn.push(`${k.id} voc: '${w}' 가 문제·보기·풀이말에 없음`); }
    }
  }
  if (Array.isArray(en[i].a)) { const s = en[i].a.map((x) => String(x).trim().toLowerCase()); if (new Set(s).size !== s.length) err.push(`${k.id} 보기가 서로 같음: ${en[i].a.join(' / ')}`); }
});
console.log(`오류 ${err.length} · 살펴볼 것 ${warn.length}`);
err.slice(0, 60).forEach((x) => console.log('✗', x));
warn.slice(0, 120).forEach((x) => console.log('?', x));
process.exit(err.length ? 1 : 0);
