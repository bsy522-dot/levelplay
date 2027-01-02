/* 🧩 사고력 문제 시험 (폰, 터치): 메뉴에서 3문제 풀기 → 힌트·틀리고 다시 도전·강의 → 상금·기록 → 수학 진도는 그대로 → 껐다 켜도 그대로 → 배틀 묶음에서 나오는 몫
 * 실행: node --import ./_tools/_localfs.mjs _tools/thinktest.mjs [http://localfs.test/] */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://localfs.test/';
let pass = 0, fail = 0; const ok = (n, c, x = '') => { c ? pass++ : fail++; console.log(`${c ? '✓' : '✗'} ${n}${c ? '' : '  ' + x}`); };
const browser = await chromium.launch(), errs = [], W = (ms) => page.waitForTimeout(ms);
const page = await (await browser.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true })).newPage(); page.on('pageerror', (e) => errs.push(e.message));
const iv = { atk: 9, def: 9, spe: 9, spc: 9, hp: 9 };
await page.goto(URL); await page.waitForSelector('.title .opts button', { timeout: 120000 });
await page.evaluate((iv) => { localStorage.clear(); localStorage.setItem('pokered_edu_save_v1', JSON.stringify({ v: 1, name: '아림', rival: '오바람', grade: 3, map: 'PewterCity', x: 18, y: 30, facing: 'up', started: 555, playMs: 1000, party: [{ sp: 25, lv: 21, exp: 9261, iv, status: null, moves: [{ id: 'Thundershock', pp: 30 }], hp: 50 }], box: [], bag: {}, money: 3000, flags: { oakEscort: true, placement: true, gotStarter: 25, pokedex: true, badge1: true }, badges: ['boulder'], dex: { seen: {}, caught: {} }, respawn: { map: 'PewterPokecenter', x: 3, y: 4 }, lastOutdoor: 'PewterCity', learn: null, stats: { battles: 0, wins: 0, caught: 0 } })); }, iv);
await page.reload(); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.tap('.title .opts button'); await W(1500);
const ladder = () => page.evaluate(async () => { const T = await import('./js/learn/tutor.js'), l = window.__pe.G.s.learn, r = T.report(); return JSON.stringify([l.math, l.sci, l.hum, l.art, l.job, r.front, l.focus || null]); });
await page.evaluate(async () => { const T = await import('./js/learn/tutor.js'); if (!window.__pe.G.s.learn) T.initLearn(3); T.ensureLearn(); });
const before = await ladder(), money = await page.evaluate(() => window.__pe.G.s.money);
const Q = () => page.evaluate(() => { const b = document.querySelector('.quiz'); return b && { ...window.__peQ, done: b.classList.contains('done'), hint: !!b.querySelector('.hint-btn'), tag: b.querySelector('.top').textContent, pic: !!b.querySelector('canvas'), over: b.querySelector('.qbody').scrollHeight > b.querySelector('.qbody').clientHeight + 1 }; });
const waitQ = async () => { for (let i = 0; i < 80; i++) { const q = await Q(); if (q && !q.done) return q; if (q && q.done) await page.evaluate(() => document.querySelector('.quiz .go')?.click()); else if (!q) await page.evaluate(() => document.querySelector('.dialog')?.click()); await W(150); } return null; };
void page.evaluate(() => { void window.__pe.MENU.openMenu(); }); await page.waitForSelector('.menu button'); await W(300);
await page.screenshot({ path: 'C:/Users/User/.claude/jobs/734d08b0/tmp/sheet/menu.png' });
ok('메뉴가 화면 안에 들어감', await page.evaluate(() => { const r = document.querySelector('.menu').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }));
await page.locator('.menu button', { hasText: '사고력 문제' }).tap(); await W(400);
for (let i = 0; i < 20 && !(await page.locator('.choices button').count()); i++) { await page.locator('.dialog').tap().catch(() => {}); await W(200); }
await page.locator('.choices button').first().tap();
const seen = [];
for (let n = 0; n < 3; n++) {
  let q = await waitQ(); if (!q) { ok(`문제 ${n + 1} 이 뜸`, false); break; } seen.push(q.skill);
  ok(`문제 ${n + 1}: 사고력 문제, 그림과 힌트 단추`, q.skill.startsWith('t_') && q.tag.includes('사고력') && q.pic && q.hint && !q.over, JSON.stringify(q).slice(0, 200));
  if (n === 0) { await page.tap('.hint-btn'); await W(150); const h = await Q(); ok('힌트를 누르면 글이 나오고 단추는 사라짐, 화면도 안 넘침', await page.evaluate(() => document.querySelector('.quiz .help')?.textContent.startsWith('💡')) && !h.hint && !h.over); }
  if (n === 1) { // 틀리기 → 같은 종류의 보기 3개
    await page.locator('.ans button').nth((q.c + 1) % 4).tap(); await W(600); ok('틀리면 까닭·풀이·생각하는 법이 나옴', await page.evaluate(() => { const t = document.querySelector('.quiz').textContent; return t.includes('골랐구나') && t.includes('풀이 순서'); }));
    q = await waitQ(); ok('다시 도전: 같은 종류, 보기 3개, 다른 문제', q.skill === seen[1] && q.a.length === 3 && q.three);
  }
  await page.locator('.ans button').nth(q.c).tap(); await W(600);
}
for (let i = 0; i < 60; i++) { const s = await page.evaluate(() => { const g = document.querySelector('.quiz .go') || document.querySelector('.dialog'); if (!g) return 0; g.click(); return 1; }); if (!s && await page.evaluate(() => !!document.querySelector('.menu'))) break; await W(200); }
ok('세 문제가 모두 다른 종류', new Set(seen).size === 3, seen.join());
ok('상금 2,000원(처음에 맞힌 2개)', await page.evaluate(() => window.__pe.G.s.money) === money + 2000, String(await page.evaluate(() => window.__pe.G.s.money)));
ok('수학·과학… 진도는 그대로', await ladder() === before);
const sk = () => page.evaluate(() => JSON.stringify(Object.entries(JSON.parse(localStorage.getItem('pokered_edu_save_v1')).learn.sk).filter(([k]) => k.startsWith('t_')).sort()));
const s1 = await sk(); ok('사고력 기록이 저장됨', JSON.parse(s1).length === 3, s1);
await page.locator('.menu button', { hasText: '공부 기록' }).tap(); await W(400); ok('공부 기록에 사고력 칸', await page.evaluate(() => document.querySelector('.report').textContent.includes('🧩 사고력 문제')));
await page.reload(); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.tap('.title .opts button'); await W(1200); ok('껐다 켜도 기록 그대로', await sk() === s1 && await ladder() === before);
// 문제 뽑기: 몫·학년·묶음
const r = await page.evaluate(async () => { const T = await import('./js/learn/tutor.js'), { THINK_BY } = await import('./js/learn/think/index.js'); let math = 0, think = 0, n = 6000; const g = new Set(), kinds = new Set(); for (let i = 0; i < n; i++) { const q = T.nextQuestion({}); if (q.subj === 'math') math++; if (q.kind === 'think') { think++; g.add(THINK_BY[q.skill].g); kinds.add(q.skill); } }
  let same = true, rep = 0; for (let i = 0; i < 300; i++) { const ls = T.newLesson(); const a = [0, 1, 2].map(() => { const q = T.nextQuestion({ lesson: ls, think: !ls.skill }); T.lessonResult(ls, true); return q; }); if (new Set(a.map((q) => q.skill)).size !== 1) same = false; if (new Set(a.map((q) => q.item.q)).size < 3 && a[0].skill !== 't_magic' && a[0].skill !== 't_paths') rep++; }
  const top = (gr) => { const s = window.__pe.G.s.settings.math, o = { ...s }; Object.assign(s, { mode: 'fixed', g: gr }); const v = T.thinkPool().map((x) => x.g); Object.assign(s, o); return [v.length, Math.max(0, ...v)]; }; return { math: math / n, think: think / math, g: [...g], kinds: kinds.size, same, rep, pools: [0, 1, 2, 3, 4, 5, 6, 9, 12].map((x) => [x, ...top(x)]) }; });
ok('수학은 전체의 30% 그대로, 그 가운데 40%가 사고력', Math.abs(r.math - 0.3) < 0.03 && Math.abs(r.think - 0.4) < 0.05, JSON.stringify(r)); ok('종류가 골고루', r.kinds >= 10, String(r.kinds));
ok('한 마리와 싸우는 동안 같은 종류, 문제는 다름', r.same && r.rep < 30, `${r.same} ${r.rep}`); ok('고정한 학년보다 어려운 것은 안 나오고, 1학년부터는 문제가 있음', r.pools.every(([g, n, m]) => m <= g && (g < 1 ? n === 0 : n >= 5)), JSON.stringify(r.pools));
// 강의
const lec = await page.evaluate(async () => { const { openLecture } = await import('./js/learn/lecture.js'); void openLecture('math', 't_venn', {}); await new Promise((f) => setTimeout(f, 500)); const t = document.querySelector('.lecture').textContent, n = document.querySelectorAll('.lec-dots i').length; return { t: t.includes('겹치는 모둠') && t.includes('이렇게 생각해 봐'), n }; }); ok('사고력 강의: 생각하는 법 + 보기 문제 둘', lec.t && lec.n >= 6, JSON.stringify(lec));
// 진짜 흐름: 사고력 문제 → 📺 단추 → 그 종류의 강의
await page.reload(); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.tap('.title .opts button'); await W(1200);
void page.evaluate(async () => { const { moveQuiz } = await import('./js/learn/quiz.js'); void moveQuiz({ monName: '피카츄', moveName: '전기쇼크', moveType: 'electric', think: true }); });
await page.waitForSelector('.quiz .lec-btn'); await W(300); const tq = await Q();
ok('첫 번째 .lec-btn 은 강의 단추(힌트 단추와 섞이지 않음)', await page.evaluate(() => document.querySelector('.quiz .lec-btn').textContent.includes('강의')));
await page.tap('.quiz .lec-btn'); const opened = await page.waitForSelector('.lecture', { timeout: 3000 }).then(() => true, () => false);
ok('사고력 문제에서 📺 를 누르면 그 종류의 강의가 열림', opened && tq.skill.startsWith('t_') && await page.evaluate(() => document.querySelector('.lecture').textContent.includes('이렇게 생각해 봐')), tq.skill);
ok('자바스크립트 오류 없음', !errs.length, errs.slice(0, 3).join(' || ')); console.log(`\n사고력: ${pass} 통과, ${fail} 실패`); await browser.close(); process.exit(fail ? 1 : 0);
