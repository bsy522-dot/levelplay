/* 문제 창이 화면을 넘지 않는지 전부 재 본다: 문제은행 전부 + 수학 생성기 × (문제 / 틀린 설명 모든 쪽 / 맞힌 뒤 모든 쪽) + 새 주제 카드 + 강의
 * 실행: node --import ./_tools/_localfs.mjs _tools/fittest.mjs [http://localfs.test/] [--step N(N개마다 하나)] [--lec] [--only 주제,주제] [--en 영어로: 수학·과학만, 남은 한글도 찾는다] */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://localfs.test/';
const STEP = Number(process.argv[process.argv.indexOf('--step') + 1]) || 1, LEC = process.argv.includes('--lec');
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null; // 이 주제들만
const EN = process.argv.includes('--en');
const SIZES = [['폰 작은 360×640', 360, 640], ['폰 412×860', 412, 860], ['태블릿 세로 800×1220', 800, 1220], ['폰 가로 860×400', 860, 400], ['태블릿 가로 1280×740', 1280, 740]];
const SHARD = 2;
const browser = await chromium.launch();
async function one([name, w, h], shard) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900, deviceScaleFactor: 1 });
  if (EN) await ctx.addInitScript(() => localStorage.setItem('pokered_edu_lang', 'ms'));
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.waitForTimeout(1500);
  const r = await page.evaluate(async ([STEP, LEC, shard, SHARD, ONLY, EN]) => {
    const { __quizTest: T } = await import('./js/learn/quiz.js'); const { MATH_ALL_BY } = await import('./js/learn/tutor.js');
    const { openLecture } = await import('./js/learn/lecture.js');
    const DB = window.__pe.DB; window.__pe.G.s = window.__pe.G.s || { learn: { streak: 0, sk: {} }, settings: {} };
    document.querySelector('.title')?.remove();
    const S = (id) => id.startsWith('t_') ? 'math' : ({ m: 'math', h: 'hum', a: 'art', j: 'job' })[id[0]] && id[1] === '_' ? { m: 'math', h: 'hum', a: 'art', j: 'job' }[id[0]] : 'sci';
    const qs = [...DB.science, ...DB.concept].map((item) => ({ item, skill: item.topic || item.skill }));
    for (const id of Object.keys(MATH_ALL_BY)) { const g = MATH_ALL_BY[id].gen; if (g) for (let i = 0; i < 6; i++) qs.push({ item: g(i % 2 === 1), skill: id }); }
    const { THINK } = await import('./js/learn/think/index.js'), { questionFor } = await import('./js/learn/tutor.js'); // 🧩 사고력 문제: 종류마다 20개
    for (const t of THINK) for (let i = 0; i < 20; i++) qs.push({ item: questionFor('math', t.id, { three: i % 5 === 4 }).item, skill: t.id });
    if (EN) { const I = await import('./js/i18n.js'); if (!(await I.loadEn())) throw new Error('영어 자료 없음'); for (let i = qs.length; i--;) if (!['math', 'sci'].includes(S(qs[i].skill))) qs.splice(i, 1); }
    const pics = new Set(); if (EN) { const F = CanvasRenderingContext2D.prototype, f = F.fillText; F.fillText = function (t, ...a) { if (/[가-힣]/.test(t) && document.querySelector('.quiz')) pics.add(String(t)); return f.call(this, t, ...a); }; }
    const o = { n: 0, bad: [], lv: {}, lvH: {}, pgW: {}, pgR: {}, lvW: {}, minFont: 99, slides: 0, slideOver: 0, slideBad: [] };
    const inc = (m, k) => { m[k] = (m[k] || 0) + 1; };
    const tick = () => new Promise((f) => { const c = new MessageChannel(); c.port1.onmessage = f; c.port2.postMessage(0); });
    const check = (tag, id) => {
      const box = document.querySelector('.quiz'), b = box.querySelector('.qbody'), R = box.getBoundingClientRect(), why = [];
      if (b.scrollHeight > b.clientHeight + 1) why.push('세로 ' + (b.scrollHeight - b.clientHeight)); if (b.scrollWidth > b.clientWidth + 1) why.push('가로');
      const W = box.offsetWidth, H = box.offsetHeight; if (W > innerWidth || H > innerHeight) why.push('창'); // pop 애니메이션 중이라 offset 으로 잰다
      for (const e of box.querySelectorAll('.go, .ans button, .vz canvas, .top')) { if (!e.offsetParent) continue; const q = e.getBoundingClientRect(); if (q.right > R.right + 1 || q.left < R.left - 1 || q.bottom > R.bottom + 1) why.push('밖:' + (e.className || e.tagName)); if (e.scrollWidth > e.clientWidth + 1 && e.tagName === 'BUTTON') why.push('단추 글 넘침'); }
      if (EN) { const c = box.cloneNode(true); c.querySelectorAll('.qt').forEach((e) => e.remove()); const k = c.textContent.match(/[가-힣][^<]{0,20}/); if (k && id !== 'cm_m_bignum_1') why.push('한글: ' + k[0]); /* 그 문제는 '만'이 한국식 이름이라고 일부러 적는다 */ if (!box.querySelector('.lang-btn')) why.push('영어 단추 없음'); if (/\{|undefined|null|NaN/.test(c.textContent)) why.push('깨진 글'); }
      if (why.length) o.bad.push([tag, id, why.slice(0, 3).join(',')]);
    };
    const walk = (tag, id, pg) => { const box = document.querySelector('.quiz'), n = box.__fit.pages; if (pg) inc(pg, n); for (let i = 0; i < n; i++) { box.__show(i); check(`${tag} ${i + 1}쪽`, id); } box.__show(n - 1); };
    const closeAll = async () => { for (let i = 0; i < 9 && document.querySelector('.quiz .go'); i++) { document.querySelector('.quiz .go').click(); await tick(); } document.querySelector('.quiz')?.remove(); };
    for (let k = shard; k < qs.length; k += SHARD * STEP) {
      const { item, skill } = qs[k]; if (ONLY && !ONLY.includes(skill)) continue; const id = item.id || skill, q = { item, subj: S(skill), skill, title: EN ? null : '주제 이름이 꽤 긴 경우의 제목' }; o.n++;
      for (const ok of [false, true]) {
        let r = null; T.showQuestion(q, { lead: ['이상해씨의 덩굴채찍! 맞히면 명중!', 'Answer right and your move hits!'], head: ['🔥 12연속 · 경험치 ×1.6', '🔥 12 in a row · EXP ×1.6'] }).then((x) => { r = x; });
        const box = document.querySelector('.quiz');
        if (!ok) { check('문제', id); inc(o.lv, box.__level); }
        if (!ok && item.hint) { box.querySelector('.hint-btn').click(); check('힌트', id); inc(o.lvH, box.__level); }
        box.querySelectorAll('.ans button')[ok ? item.c : item.a.findIndex((_, i) => i !== item.c)].click(); await tick();
        const p = ok ? T.showRight(r, q, ['정답! ', 'Correct! '], ['공격! ▶', 'Attack! ▶'], true) : T.showWrong(r, q, ['앗, 빗나갔어!', 'Oh no, it missed!'], ['오박사의 설명', 'Professor Oak explains'], ['비슷한 문제로 다시 해 볼래! ▶', 'Try a similar one! ▶']);
        if (!ok) inc(o.lvW, document.querySelector('.quiz').__fit.level);
        walk(ok ? '정답' : '틀림', id, ok ? o.pgR : o.pgW); await closeAll(); await p;
      }
    }
    for (const [i, id] of Object.keys(MATH_ALL_BY).entries()) { if (i % SHARD !== shard) continue; T.lessonCard({ skill: id, subj: 'math' }, false); await tick(); walk('새 주제', id); await closeAll(); }
    if (LEC) for (const [i, id] of Object.keys(DB.lectures).entries()) {
      if (i % (SHARD * STEP) !== shard || (ONLY && !ONLY.includes(id))) continue;
      const item = qs.find((q) => q.skill === id)?.item; openLecture(S(id), id, { answer: item });
      for (let g = 0; g < 1000 && !document.querySelector('.lecture'); g++) await new Promise((f) => setTimeout(f, 20));
      const L = document.querySelector('.lecture'), st = L.querySelector('.lec-stage'), nx = L.querySelectorAll('.lec-nav')[1];
      for (;;) { if (!st.querySelector('.lec-comic')) { o.slides++; const c = st.firstElementChild; if (c.offsetHeight > st.clientHeight + 1 || st.scrollWidth > st.clientWidth + 1) { o.slideOver++; if (o.slideBad.length < 20) o.slideBad.push(id + (c.classList.contains('lec-answer') ? '(정답 장)' : st.querySelector('iframe') ? '(영상)' : '')); } } if (nx.disabled) break; nx.click(); }
      L.remove();
    }
    for (const t of pics) o.bad.push(['그림', '', '한글: ' + t]);
    return o;
  }, [STEP, LEC, shard, SHARD, ONLY, EN]);
  await ctx.close(); return { ...r, errs };
}
let fail = 0;
await Promise.all(SIZES.map(async (s) => {
  const rs = await Promise.all([...Array(SHARD).keys()].map((k) => one(s, k)));
  const add = (k) => rs.reduce((m, r) => { for (const [a, b] of Object.entries(r[k])) m[a] = (m[a] || 0) + b; return m; }, {});
  const bad = rs.flatMap((r) => r.bad), errs = rs.flatMap((r) => r.errs), so = rs.reduce((a, r) => a + r.slideOver, 0); fail += bad.length + errs.length + (LEC ? so : 0);
  console.log(`\n■ ${s[0]}: 문제 ${rs.reduce((a, r) => a + r.n, 0)}개, 넘침 ${bad.length}건, 오류 ${errs.length}\n  문제 크기 단계 ${JSON.stringify(add('lv'))}\n  틀린 설명 쪽수 ${JSON.stringify(add('pgW'))} 단계 ${JSON.stringify(add('lvW'))} / 정답 쪽수 ${JSON.stringify(add('pgR'))}` + (LEC ? `\n  강의 ${rs.reduce((a, r) => a + r.slides, 0)}장 중 넘침 ${so} ${rs.flatMap((r) => r.slideBad).join(' ')}` : ''));
  bad.slice(0, 8).forEach((b) => console.log('   ✗', b.join(' | '))); errs.slice(0, 2).forEach((e) => console.log('   오류', e));
}));
console.log(fail ? `\n화면 맞춤: 문제 ${fail}건` : '\n화면 맞춤: 모두 통과');
await browser.close(); process.exit(fail ? 1 : 0);
