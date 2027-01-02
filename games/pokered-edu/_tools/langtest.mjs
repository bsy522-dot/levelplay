/* 영어로 공부하기 시험: 메뉴에서 켜기 → 세이브 그대로 → 영어 문제·정답 순서 → 한국어 ↔ 영어 단추(답하기 전·뒤) → 낱말 뜻 → 자료를 못 받으면 한국어
 * 실행: node --import ./_tools/_localfs.mjs _tools/langtest.mjs [http://localfs.test/] */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://localfs.test/';
let pass = 0, fail = 0; const ok = (n, c, x = '') => { c ? pass++ : fail++; console.log(`${c ? '✓' : '✗'} ${n}${c ? '' : '  ' + x}`); };
const browser = await chromium.launch(), HAN = /[가-힣]/, errs = [];
async function open(lang, block) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true });
  if (lang) await ctx.addInitScript((l) => { if (!localStorage.getItem('pokered_edu_lang')) localStorage.setItem('pokered_edu_lang', l); }, lang);
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  if (block) await p.addInitScript(() => { const f = window.fetch; window.fetch = (u, ...a) => (String(u).includes('data/en/') ? Promise.reject(new Error('막음')) : f(u, ...a)); });
  await p.goto(URL); await p.waitForSelector('.title .opts button', { timeout: 60000 });
  await p.evaluate(async () => { const { G } = window.__pe; const { initLearn } = await import('./js/learn/tutor.js'); document.querySelector('.title').remove(); const { newState } = await import('./js/state.js'); const st = newState({ name: '시험', rival: '라이벌', grade: 3 }); if (!G.s) G.s = st; initLearn(3); });
  return p;
}
/* 문제 하나 띄우기 (정답 번호를 알고) */
const ask = (p, skill, id) => p.evaluate(async ([skill, id]) => {
  const { __quizTest: T } = await import('./js/learn/quiz.js'); const { MATH_ALL_BY } = await import('./js/learn/tutor.js'); const { shuffle } = await import('./js/util.js');
  const DB = window.__pe.DB; let item;
  if (id) { const o = [...DB.science, ...DB.concept].find((q) => q.id === id), or = shuffle([0, 1, 2, 3]); item = { ...o, a: or.map((k) => o.a[k]), c: or.indexOf(o.c), wrong: Object.fromEntries(or.map((k, i) => [i, o.wrong[k]]).filter(([, w]) => w)) }; window.__right = o.c; } else item = MATH_ALL_BY[skill].gen(true);
  window.__item = item; window.__done = null;
  T.showQuestion({ item, skill, subj: skill[0] === 's' ? 'sci' : 'math' }, { lead: ['앞글', 'Lead'] }).then((r) => { window.__r = r; window.__p = (r.ok ? T.showRight(r, { item, skill }, ['정답! ', 'Correct! '], ['공격! ▶', 'Attack! ▶'], true) : T.showWrong(r, { item, skill }, ['앗!', 'Oh no!'], ['설명', 'Why'], ['다시 ▶', 'Again ▶'])).then(() => { window.__done = true; }); });
}, [skill, id]);
const see = (p) => p.evaluate(() => { const b = document.querySelector('.quiz'); return b && { q: b.querySelector('.q').textContent, a: [...b.querySelectorAll('.ans button span:last-child')].map((x) => x.textContent), en: __peQ.en, c: __peQ.c, btn: b.querySelector('.lang-btn')?.textContent, n: document.querySelectorAll('.quiz').length, res: b.querySelector('.result')?.textContent, okAt: [...b.querySelectorAll('.ans button')].findIndex((x) => x.classList.contains('ok')), noAt: [...b.querySelectorAll('.ans button')].findIndex((x) => x.classList.contains('no')) }; });
const tap = (p, s) => p.evaluate((s) => document.querySelector(s).click(), s);
const jobs = [async () => {
  const p = await open(null); const before = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  await ask(p, 's_senses', 's_senses_01'); let v = await see(p); ok('처음에는 한국어이고 영어 단추가 없다', HAN.test(v.q) && !v.btn && !v.en); await p.evaluate(() => document.querySelector('.quiz').remove());
  const s0 = await p.evaluate(() => JSON.stringify(window.__pe.G.s));
  p.evaluate(async () => { const m = await import('./js/menus.js'); window.__ls = false; await m.langScreen(); window.__ls = true; }); await p.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent.includes('문제만 영어로')));
  await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('문제만 영어로')).click()); await p.waitForFunction(() => window.__ls, null, { timeout: 20000 });
  const after = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => k !== 'pokered_edu_lang').sort()));
  ok('켜도 저장된 것은 그대로 (말 설정만 따로)', before === after); ok('켜도 놀던 기록이 그대로', s0 === await p.evaluate(() => JSON.stringify(window.__pe.G.s)));
  for (let t = 0; t < 12; t++) { await ask(p, 's_senses', 's_senses_0' + (1 + (t % 5))); v = await see(p); const good = await p.evaluate(async ([v]) => { const b = (await (await fetch('data/en/bank.json')).json())[window.__item.id]; return v.a[v.c] === b.a[window.__right]; }, [v]); if (!good || HAN.test(v.q + v.a.join(''))) { ok('과학: 섞인 보기의 정답이 영어에서도 같은 자리', false, JSON.stringify(v)); break; } await p.evaluate(() => document.querySelector('.quiz').remove()); if (t === 11) ok('과학: 섞인 보기의 정답이 영어에서도 같은 자리 (12번)', true); }
}, async () => {
  const p = await open('ms'); await p.evaluate(async () => (await import('./js/i18n.js')).loadEn());
  await ask(p, 'm_times_b'); let v = await see(p); const c = v.c; ok('계산 문제가 영어', v.en && !HAN.test(v.q)); ok('단추 글은 한국어로 바꾸기', v.btn === '한국어');
  await tap(p, '.lang-btn'); await p.waitForTimeout(80); v = await see(p); ok('답하기 전 단추 → 한국어, 정답 자리 그대로, 창 하나', HAN.test(v.q) && !v.en && v.c === c && v.n === 1 && v.btn === 'English', JSON.stringify(v));
  await tap(p, '.lang-btn'); await p.waitForTimeout(80); const w = (c + 1) % 4; await tap(p, `.ans button:nth-child(${w + 1})`); await p.waitForSelector('.gobar'); v = await see(p);
  ok('영어로 돌아와 틀리면 영어 설명', v.res === 'Oh no!' && v.okAt === c && v.noAt === w, JSON.stringify(v));
  await tap(p, '.lang-btn'); await p.waitForSelector('.gobar'); await p.waitForTimeout(80); v = await see(p); ok('답한 뒤 단추 → 한국어 설명, 고른 답 표시 그대로', v.res === '앗!' && v.okAt === c && v.noAt === w && v.n === 1, JSON.stringify(v));
  ok('아직 끝나지 않음', !(await p.evaluate(() => window.__done)));
  for (let i = 0; i < 6 && !(await p.evaluate(() => window.__done)); i++) { await tap(p, '.go'); await p.waitForTimeout(40); } ok('끝까지 넘기면 한 번만 끝남', await p.evaluate(() => window.__done && !document.querySelector('.quiz')));
  await ask(p, 's_senses', 's_senses_02'); await tap(p, '.voc-btn'); ok('낱말 뜻이 열린다', await p.evaluate(() => document.querySelectorAll('.voc .vw').length > 2)); await p.keyboard.press('2'); ok('낱말 뜻을 보는 동안 답이 눌리지 않는다', await p.evaluate(() => !document.querySelector('.gobar')));
  await tap(p, '.voc-full'); v = await see(p); ok('닫으면 문제로', v && !(await p.evaluate(() => !!document.querySelector('.voc-full')))); await p.evaluate(() => document.querySelector('.quiz').remove());
  await p.evaluate(async () => { const { __quizTest: T } = await import('./js/learn/quiz.js'); T.lessonCard({ skill: 'm_add10', subj: 'math' }, false).then(() => { window.__lc = true; }); }); await p.waitForSelector('.lesson .gobar');
  const t1 = await p.evaluate(() => document.querySelector('.lesson .q').textContent); await tap(p, '.lang-btn'); await p.waitForTimeout(80); const t2 = await p.evaluate(() => document.querySelector('.lesson .q').textContent); ok('새 주제 카드도 영어 ↔ 한국어', !HAN.test(t1) && HAN.test(t2), t1 + ' / ' + t2);
}, async () => {
  const p = await open('ms'); await p.evaluate(async () => { const { __quizTest: T } = await import('./js/learn/quiz.js'); await (await import('./js/i18n.js')).loadEn(); const q = window.__pe.DB.science.find((x) => x.topic[0] === 'h'); T.showQuestion({ item: q, skill: q.topic, subj: 'hum' }, {}); });
  const v = await see(p); ok('인문 문제는 한국어 그대로 (단추 없음)', HAN.test(v.q) && !v.btn);
}, async () => {
  const p = await open('ms', true); const t = Date.now(); await p.evaluate(async () => (await import('./js/i18n.js')).readyEn()); ok('자료를 못 받으면 바로 넘어간다', Date.now() - t < 7000); await ask(p, 'm_add10'); const v = await see(p); ok('자료를 못 받으면 한국어 문제', HAN.test(v.q) && !v.en && !v.btn);
}];
await Promise.all(jobs.map((j) => j().catch((e) => ok('시험이 멈춤', false, e.message))));
ok('자바스크립트 오류 없음', !errs.length, errs.join(' / ')); console.log(`\n말 바꾸기: 통과 ${pass}, 실패 ${fail}`); await browser.close(); process.exit(fail ? 1 : 0);
