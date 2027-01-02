/* 영어판 ⑦ 계산 문제 생성기를 모두 여러 번 돌려 영어로 바꿔 보고, 남은 한글·겹친 보기·숫자 어긋남을 찾는다.
 * 실행: node --import ./_tools/_localfs.mjs _tools/i18n/trtest.mjs [주제마다 몇 번=60] [보기 낼 주제] */
import fs from 'fs';
import { useEn, enView, tr } from '../../js/i18n.js';
import { MATH } from '../../js/learn/math.js';
import { MATH_ADV, NOTES } from '../../js/learn/math_adv.js';
const R = (f) => JSON.parse(fs.readFileSync(f, 'utf8')); useEn(R('data/en/ui.json'), R('data/en/bank.json'));
const N = Number(process.argv[2] || 60), only = process.argv[3], HAN = /[가-힣]/, left = new Map(); let n = 0, bad = 0, num = 0, slow = 0;
const warn = console.warn; console.warn = () => {};
const walk = (v, f) => { if (typeof v === 'string') f(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, f); };
const digits = (s) => (String(s).match(/\d+(?:[.,/]\d+)*/g) || []).map((x) => x.replace(/^0+(?=\d)/, '')).join(' '); // 8:05 = 8시 5분
for (const s of [...MATH, ...MATH_ADV]) {
  if (only && s.id !== only) continue;
  const show = []; walk([s.t, s.idea || NOTES[s.id]?.idea, s.need || NOTES[s.id]?.need], (x) => { if (HAN.test(tr(x))) left.set(x, s.id + ' 제목·요점'); });
  for (let i = 0; i < N; i++) {
    const it = s.gen(i % 2 === 1); n++;
    const t0 = performance.now(), v = enView(it); slow = Math.max(slow, performance.now() - t0);
    if (!v) { bad++; walk([it.q, it.a, it.why, it.wrong, it.help, it.steps], (x) => { if (HAN.test(tr(x))) left.set(x, s.id); }); if (new Set(it.a.map(tr)).size < it.a.length) left.set(it.a.join(' | '), s.id + ' 보기 겹침'); continue; }
    walk([it.need, it.pic, it.viz], (x) => { if (HAN.test(tr(x))) left.set(x, s.id + ' 그림·까닭'); });
    it.a.forEach((a, k) => { if (/\d/.test(a) && digits(a) !== digits(v.a[k])) { num++; left.set(`${a} → ${v.a[k]}`, s.id + ' 숫자'); } });
    if (only || i < 2) show.push(v);
  }
  if (only || process.argv[4]) show.slice(0, 4).forEach((v) => console.log(`[${s.id}] ${v.q}\n   ${v.a.map((a, i) => (i === v.c ? '*' : '') + a).join(' | ')}\n   why: ${v.why}\n   wrong: ${Object.values(v.wrong).join(' / ')}\n   steps: ${(v.steps || []).join(' / ')}\n   help: ${v.help || ''}`));
}
const seen = new Set(), list = [...left].filter(([k, w]) => { const g = w + k.replace(/[\d.]+/g, '#'); return !seen.has(g) && seen.add(g); }); // 숫자만 다른 것은 하나로
list.slice(0, 60).forEach(([k, w]) => console.log(`· ${w}: ${k}`));
console.log(`문제 ${n}개, 영어로 못 바꾼 것 ${bad}, 남은 글 ${list.length}, 보기 숫자 다름 ${num}, 가장 느린 변환 ${slow.toFixed(0)}ms`); process.exit(bad || list.length ? 1 : 0);
