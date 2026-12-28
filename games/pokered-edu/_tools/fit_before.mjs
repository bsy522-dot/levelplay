/* 고치기 전 기준: 문제 창(문제만 / 틀린 뒤 설명까지)이 화면을 넘는 문제 수 */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const SIZES = [['폰 작은(360×640)', 360, 640], ['폰(412×860)', 412, 860], ['태블릿 세로(800×1220)', 800, 1220], ['폰 가로(860×400)', 860, 400], ['태블릿 가로(1280×740)', 1280, 740]];
const browser = await chromium.launch();
for (const [name, w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto('http://localfs.test/'); await page.waitForSelector('.title .opts button', { timeout: 90000 }); await page.waitForTimeout(1200);
  const r = await page.evaluate(async () => {
    const { __quizTest } = await import('./js/learn/quiz.js');
    const DB = window.__pe.DB; window.__pe.G.s = window.__pe.G.s || { learn: { streak: 0 }, settings: {} };
    document.querySelector('.title')?.remove();
    const all = [...DB.science, ...DB.concept];
    const S = (id) => id.startsWith('m_') ? 'math' : id.startsWith('h_') ? 'hum' : id.startsWith('a_') ? 'art' : id.startsWith('j_') ? 'job' : 'sci';
    let n = 0, over1 = 0, over2 = 0, max1 = 0, max2 = 0, sum2 = 0; const H = innerHeight - 20;
    for (const item of all) {
      const skill = item.topic || item.skill;
      let res = null; __quizTest.showQuestion({ item, subj: S(skill), skill, title: '제목' }, { lead: '꼬마돌의 몸통박치기! 맞히면 명중!' }).then((x) => { res = x; });
      const box = document.querySelector('.quiz'); const s1 = box.scrollHeight; n++;
      if (s1 > H) over1++; max1 = Math.max(max1, s1 / H);
      const wrong = item.a.findIndex((_, i) => i !== item.c); box.querySelectorAll('.ans button')[wrong].click(); await null; await null;
      box.append(__quizTest.explainCard(item, wrong, '오박사의 설명', skill)); const b = document.createElement('button'); b.className = 'go'; b.textContent = '비슷한 문제로 다시 해 볼래! ▶'; box.append(b);
      const s2 = box.scrollHeight; if (s2 > H) over2++; max2 = Math.max(max2, s2 / H); sum2 += s2 / H;
      box.remove();
    }
    return { n, over1, over2, max1: +max1.toFixed(2), max2: +max2.toFixed(2), avg2: +(sum2 / n).toFixed(2) };
  });
  console.log(name, JSON.stringify(r));
  await ctx.close();
}
await browser.close();
