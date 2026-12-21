/* 글자로 빼기 / 글자로 되살리기 점검 (2026-12-21)
 *  ① 빼기 → 빈 칸에 되살리기: 내용이 같다(모험 번호만 새것)  ② 다른 칸·슬롯 1·백업은 한 글자도 안 바뀐다
 *  ③ 글자가 빠지거나 바뀌면 거절, 아무것도 안 바뀐다  ④ 빈 칸이 없으면 안내만, 아무것도 안 바뀐다
 *  ⑤ 빈 기기에서도 되살아나고 슬롯 1 자리는 안 만든다  ⑥ 되살린 칸을 불러와 놀 수 있고, 켤 때 보정이 덮지 않는다
 * 실행: node _tools/texttest.mjs [url]   (SHOT_DIR 를 주면 폭 390 사진) */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2] || 'http://127.0.0.1:8793/games/pokered-edu/';
const SHOT = process.env.SHOT_DIR || '';
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { if (c) { pass++; console.log('  ✓', n); } else { fail++; console.log('  ✗', n, x); } };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
await page.goto(URL);
await page.waitForSelector('.title .opts button', { timeout: 30000 });
if (!(await page.evaluate(async () => !!(await import('./js/saves.js')).slotToText))) {
  console.log('  ✗ 글자로 빼기 기능이 있음'); console.log('\n글자저장 결과: 0 통과, 1 실패'); await browser.close(); process.exit(1);
}
const mon = (sp, lv) => ({ sp, lv, exp: lv ** 3, iv: { atk: 9, def: 9, spe: 9, spc: 9, hp: 9 }, status: null, moves: [{ id: 'Tackle', pp: 35 }], hp: 30 });
const sk = {}; for (let i = 0; i < 300; i++) sk['주제_' + i] = { n: i, ok: i % 7, mastered: i % 3 === 0, last: 1760000000000 + i };
const base = (o) => ({ v: 1, name: '하늘', rival: '오바람', grade: 2, facing: 'up', box: [mon(16, 8)], bag: { 4: 3 }, money: 3000, flags: { pokedex: true, badge1: true }, badges: ['boulder'],
  dex: { seen: { 25: 1 }, caught: { 25: 1 } }, respawn: { map: 'PewterPokecenter', x: 3, y: 4 }, lastOutdoor: 'PewterCity', learn: null, stats: { battles: 3, wins: 2, caught: 1 }, ...o });
const s1 = base({ map: 'PewterCity', x: 13, y: 26, started: 100, playMs: 500000, party: [mon(25, 12), mon(74, 9)] });
const s3 = base({ name: '바다', map: 'ViridianCity', x: 20, y: 25, started: 100, playMs: 800, party: [mon(7, 5)], learn: null, memo: '별 "따옴표" \\ 한글 😀', sk });
const bk = base({ name: '예전', map: 'PalletTown', x: 9, y: 7, started: 50, _bkSlot: 1 });
async function boot(setup) {
  await page.evaluate((s) => { localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, setup);
  await page.reload();
  await page.waitForSelector('.title .opts button', { timeout: 30000 });
}
/* 1~5번 칸과 백업의 '원문' 을 그대로 떠서 비교한다 */
const raw = () => page.evaluate(() => { const o = {}; for (const k of ['pokered_edu_save_v1', ...[2, 3, 4, 5].map((n) => 'pokered_edu_slot_' + n), ...[1, 2, 3, 4, 5].map((n) => 'pokered_edu_backup_' + n), 'pokered_edu_active_slot']) o[k] = localStorage.getItem(k); return o; });
const same = (a, b, except = []) => Object.keys(a).filter((k) => !except.includes(k) && a[k] !== b[k]);
const strip = (s) => { const { started, _slot, ...rest } = s; return JSON.stringify(rest); };
const openMgr = async () => { await page.click('.title .opts button:has-text("세이브 관리")'); await page.waitForSelector('.slot-card'); };
const card = (n) => `.slot-grid:not(.small) .slot-card:nth-child(${n})`;

/* ①② 화면에서 슬롯 3 을 빼서 되살리기 */
await boot({ pokered_edu_save_v1: s1, pokered_edu_slot_3: s3, pokered_edu_backup_1: bk });
await openMgr();
const labels = await page.$$eval(card(3) + ' button', (b) => b.map((x) => x.textContent));
ok('단추 이름이 [밖으로 보내기] 와 안 헷갈림', labels.some((t) => t.includes('글자로 빼기')) && labels.filter((t) => t.includes('밖으로')).length === 1, labels.join('/'));
if (SHOT) await page.screenshot({ path: SHOT + '/pk_mgr_390.png' });
let before = await raw();
await page.click(card(3) + ' button:has-text("글자로 빼기")');
await page.waitForSelector('textarea.slot-text');
const text = await page.inputValue('textarea.slot-text');
ok('① 한 줄 글자, 알아볼 머리말', /^PKQ1\.[0-9a-f]{8}\.[\w-]+\.$/.test(text), text.slice(0, 40));
console.log('    글자 수', text.length, '/ 저장 크기', before.pokered_edu_slot_3.length);
/* 복사 세 갈래: 정상 / 막혀서 옛 방식 / 둘 다 막혀 전체 선택 */
const cp = 'button:text-matches("^복사(됨)?$")';
await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__cp = t; } } }); });
await page.click(cp); await page.waitForTimeout(150);
ok('① 복사 단추로 전부 복사됨', (await page.evaluate(() => window.__cp)) === text && (await page.textContent(cp)) === '복사됨');
await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('막힘'); }; document.execCommand = (c) => { window.__old = [c, getSelection().toString().length || document.activeElement.selectionEnd - document.activeElement.selectionStart]; return true; }; });
await page.click(cp); await page.waitForTimeout(150);
ok('① 막히면 옛 방식으로 전부 복사', JSON.stringify(await page.evaluate(() => window.__old)) === JSON.stringify(['copy', text.length]), JSON.stringify(await page.evaluate(() => window.__old)));
await page.evaluate(() => { document.execCommand = () => false; });
await page.click(cp); await page.waitForTimeout(150);
const sel = await page.evaluate(() => { const t = document.querySelector('textarea.slot-text'); return [t.selectionStart, t.selectionEnd, document.activeElement === t]; });
ok('① 둘 다 막히면 글자를 모두 골라 두고 안내', JSON.stringify(sel) === JSON.stringify([0, text.length, true]) && (await page.textContent('.panel:last-of-type .sm-note')).includes('길게 눌러') && (await page.textContent(cp)) === '복사', JSON.stringify(sel));
if (SHOT) await page.screenshot({ path: SHOT + '/pk_out_390.png' });
ok('② 빼기만으로는 아무것도 안 바뀜', same(before, await raw()).length === 0, same(before, await raw()).join());
await page.click('.panel:last-of-type header .x');
const goIn = async (t) => { if (!(await page.$('textarea.slot-text'))) await page.click('button:has-text("글자로 되살리기")'); await page.fill('textarea.slot-text', t); await page.click('.panel .slot-acts button:text-is("되살리기")'); await page.waitForTimeout(150); };
before = await raw();
await goIn('메신저에서 복사:\n ' + text.replace(/(.{76})/g, '$1\n') + ' \n끝');
let after = await raw();
ok('① 줄바꿈이 끼어도 첫 빈 칸(2)에 되살아남, 창이 닫힘', !!after.pokered_edu_slot_2 && !(await page.$('textarea.slot-text')));
ok('① 내용이 빼기 전과 같음', strip(JSON.parse(after.pokered_edu_slot_2)) === strip(s3));
ok('② 슬롯 1·3·4·5·백업·지금 슬롯은 한 글자도 안 바뀜', same(before, after, ['pokered_edu_slot_2']).length === 0, same(before, after, ['pokered_edu_slot_2']).join());
ok('① 화면에 되살린 칸이 보임', (await page.textContent(card(2))).includes('바다'), await page.textContent(card(2)));
if (SHOT) await page.screenshot({ path: SHOT + '/pk_done_390.png' });
const starts = [after.pokered_edu_save_v1, after.pokered_edu_slot_2, after.pokered_edu_slot_3].map((v) => JSON.parse(v).started);
ok('① 모험 번호는 다른 칸과 겹치지 않음', starts[1] !== starts[0] && starts[1] !== starts[2] && starts[1] > 1e12, starts.join());
await goIn(text); await goIn(text);
after = await raw();
const all = [2, 4, 5].map((n) => JSON.parse(after['pokered_edu_slot_' + n]).started);
ok('① 같은 글자로 세 번 되살려도 번호가 모두 다름', new Set(all).size === 3, all.join());

/* ④ 빈 칸이 없을 때 */
before = await raw();
await goIn(text);
ok('④ 빈 칸이 없으면 안내', (await page.textContent('.slot-err')).includes('빈 칸을 먼저 만들어 주세요'), await page.textContent('.slot-err'));
ok('④ 아무것도 안 바뀜', same(before, await raw()).length === 0);

/* ③ 망가진 글자 */
await boot({ pokered_edu_save_v1: s1, pokered_edu_slot_3: s3 });
await openMgr();
before = await raw();
const L = text.length, bad = { '빈 글자': '', '딴 글': '안녕하세요', '끝이 잘림': text.slice(0, -30), '앞이 잘림': text.slice(4), '검사 숫자 바꿈': text.replace(/^PKQ1\../, (m) => 'PKQ1.' + (m.endsWith('0') ? '1' : '0')), '새 판 번호': text.replace('PKQ1', 'PKQ2') };
for (let i = 0; i < 12; i++) { const p = 15 + Math.floor((L - 20) * i / 12); bad[`${p}번째 글자 빠짐`] = text.slice(0, p) + text.slice(p + 1); bad[`${p}번째 글자 바뀜`] = text.slice(0, p) + (text[p] === 'A' ? 'B' : 'A') + text.slice(p + 1); }
const passed = [];
for (const [k, v] of Object.entries(bad)) { await goIn(v); const m = await page.textContent('.slot-err').catch(() => ''); if (!m) passed.push(k); }
ok(`③ 망가진 글자 ${Object.keys(bad).length}가지 모두 거절하고 까닭을 말함`, passed.length === 0, passed.join());
if (SHOT) await page.screenshot({ path: SHOT + '/pk_err_390.png' });
ok('③ 아무것도 안 바뀜', same(before, await raw()).length === 0);
const wide = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.panel textarea,.panel button')].every((e) => e.getBoundingClientRect().right <= innerWidth));
ok('폭 390 에서 옆으로 안 넘침', wide);
/* 글자 칸에 커서를 두고 치는 키가 게임 조작(닫기)으로 새지 않음 */
await page.focus('textarea.slot-text'); await page.keyboard.type('abxz m');
ok('글자 칸에서 키를 쳐도 창이 안 닫힘', !!(await page.$('textarea.slot-text')));

/* 깨진 기록이 든 칸·지금 노는 칸은 빈 칸으로 치지 않는다 */
await boot({ pokered_edu_save_v1: s1, pokered_edu_slot_2: '{깨진 기록', pokered_edu_active_slot: '"3"' });
await openMgr(); await goIn(text); after = await raw();
ok('깨진 기록이 든 칸 2, 지금 노는 칸 3 은 건너뛰고 4 에', after.pokered_edu_slot_2 === '{깨진 기록' && after.pokered_edu_slot_3 === null && !!after.pokered_edu_slot_4);

/* ⑤ 빈 기기 */
await boot({});
await page.click('.title .opts button:has-text("글자로 되살리기")'); await page.waitForSelector('.slot-card');
if (SHOT) await page.screenshot({ path: SHOT + '/pk_new_390.png' });
await goIn(text); after = await raw();
ok('⑤ 새 기기에서도 되살아남, 슬롯 1 자리는 안 씀', !!after.pokered_edu_slot_2 && after.pokered_edu_save_v1 === null);

await page.click('button:has-text("처음으로")').catch(() => page.click('.panel header .x'));
await page.waitForSelector('.title .opts button', { timeout: 30000 });
ok('⑤ 고르지 않고 닫으면 첫 화면으로, 되살린 칸은 세이브 관리에 그대로', (await page.textContent('.title .opts')).includes('세이브 관리') && !!(await raw()).pokered_edu_slot_2);
/* 그 기기에서 새로 시작한 슬롯 1 도 지우지 못한다 */
await page.evaluate((s) => localStorage.setItem('pokered_edu_save_v1', JSON.stringify(s)), s1);
ok('⑤ 새 기기에서 나중에 생긴 슬롯 1 도 지우기 막힘', await page.evaluate(async () => { const SV = await import('./js/saves.js'); SV.setActiveSlot(2); return !SV.canDeleteSlot(1).ok && !SV.deleteSlot(1).ok && !!localStorage.getItem('pokered_edu_save_v1'); }));

/* ⑥ 되살린 칸으로 놀기 + 켤 때 보정 */
await boot({ pokered_edu_save_v1: s1, pokered_edu_slot_3: s3 });
await openMgr();
await page.click(card(1) + ' button:has-text("글자로 빼기")');
const t1 = await page.inputValue('textarea.slot-text');
await page.click('.panel:last-of-type header .x');
await goIn(t1);
await page.click(card(2) + ' button:has-text("불러오기")');
await page.waitForFunction(() => window.__pe && window.__pe.G.s && window.__pe.W.scene && window.__pe.W.scene.map && !window.__pe.W.busy, null, { timeout: 20000 });
const g = await page.evaluate(() => { const s = window.__pe.G.s; s.money = 4444; window.__pe.save(); return [s.map, s.party.map((m) => [m.sp, m.lv])]; });
ok('⑥ 되살린 칸을 불러와 놀 수 있음 (회색시티, 두 마리)', JSON.stringify(g) === '["PewterCity",[[25,12],[74,9]]]', JSON.stringify(g));
await page.evaluate(() => { const v = JSON.parse(localStorage.getItem('pokered_edu_save_v1')); v.playMs = 9e9; localStorage.setItem('pokered_edu_save_v1', JSON.stringify(v)); });
await page.reload(); await page.waitForSelector('.title .opts button', { timeout: 30000 });
await page.keyboard.press('Space'); await page.waitForTimeout(1500);
after = await raw();
ok('⑥ 다시 켜도 되살린 칸이 슬롯 1 로 덮이지 않음 (돈 4444)', JSON.parse(after.pokered_edu_slot_2).money === 4444 && JSON.parse(after.pokered_edu_save_v1).money === 3000);

ok('자바스크립트 오류 없음', errs.length === 0, errs.join(' | '));
console.log(`\n글자저장 결과: ${pass} 통과, ${fail} 실패`);
await browser.close();
process.exit(fail ? 1 : 0);
