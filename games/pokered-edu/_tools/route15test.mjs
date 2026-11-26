/* 15번도로 관문 갇힘 테스트 (2026-11-26, 태블릿에서 관문 북서쪽 풀밭에 갇힘)
 * ① 풀밭에 갇힌 채 저장된 세이브 → 이어하기 하면 관문 서쪽 문 앞(6,8)으로 나온다
 * ② 관문 안 서쪽 위·아래 출구, 동쪽 위·아래 출구로 걸어 나오면 길 위(옆 칸)에 선다
 * ③ 서쪽 문 앞에서 위로 걸어도 풀밭으로 못 들어간다
 * 실행: node _tools/route15test.mjs [url] */
import fs from 'fs';
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2] || 'http://127.0.0.1:8793/games/pokered-edu/';
const OUT = process.env.SHOT_DIR || 'C:/Users/User/.claude/jobs/734d08b0/tmp/shots_r15';
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { if (c) { pass++; console.log('  ✓', n); } else { fail++; console.log('  ✗', n, x); } };
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
let n = 0; const shot = async (name) => { n++; await page.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}_${name}.png` }); };
const st = () => page.evaluate(() => { const s = window.__pe.G.s; return { map: s.map, x: s.x, y: s.y, f: s.facing }; });
async function walk(dir, t) { for (let i = 0; i < t; i++) { await page.keyboard.down(dir); await page.waitForTimeout(170); await page.keyboard.up(dir); await page.waitForTimeout(110); } await page.waitForTimeout(500); }
const tp = async (m, x, y, f = 'down') => { await page.evaluate(([m, x, y, f]) => window.__pe.W.scene.loadMap(m, x, y, f), [m, x, y, f]); await page.waitForTimeout(500); };
async function quiet() { for (let i = 0; i < 40; i++) { const busy = await page.evaluate(() => window.__pe.W.busy || !!document.querySelector('.dialog,.choices,.panel,.bbox')); if (!busy) return; await page.keyboard.press('Space'); await page.waitForTimeout(150); } }

await page.goto(URL);
await page.waitForSelector('.title .opts button', { timeout: 30000 });
await page.evaluate(() => {
  localStorage.clear();
  const F = { oakEscort: true, placement: true, gotStarter: 25, rivalStarter: 133, rivalBattled: true, rivalLeft: true, pokedex: true, parcel: true, badge1: true, badge2: true, rival2: true, billAsk: true, billSaved: true, billGift: true, badge3: true, rival3: true, gotCut: true, badge4: true, scope: true, rival4: true, marowak: true, fujiSaved: true, flute: true, snorlax12: true, badge5: true, ch6End: true, rival5: true, silphFreed: true, badge6: true, badge7: true, ch7End: true };
  localStorage.setItem('pokered_edu_save_v1', JSON.stringify({
    v: 1, name: '지우', rival: '오바람', grade: 2, map: 'Route15', x: 8, y: 5, facing: 'up', started: 1, playMs: 0,
    party: [{ sp: 130, lv: 60, exp: 216000, iv: { atk: 15, def: 15, spe: 15, spc: 15, hp: 15 }, status: null, moves: [{ id: 'Surf', pp: 15 }], hp: 200 }], box: [], bag: { 4: 10, 196: 1, 198: 1, 199: 1 }, money: 9000, flags: F,
    badges: ['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh'], dex: { seen: { 130: 1 }, caught: { 130: 1 } }, respawn: { map: 'FuchsiaCity', x: 19, y: 28 }, lastOutdoor: 'Route15', learn: null, stats: { battles: 0, wins: 0, caught: 0 }, visited: ['FuchsiaCity'],
  }));
});
await page.reload();
await page.waitForSelector('.title .opts button', { timeout: 30000 });
await page.keyboard.press('Space'); await page.waitForTimeout(1800); await quiet();
let s = await st();
await shot('continue');
ok('① 풀밭(8,5)에 갇힌 세이브 → 이어하기 하면 관문 서쪽 문 앞(6,8)', s.map === 'Route15' && s.x === 6 && s.y === 8, JSON.stringify(s));

// ② 관문 안 출구 4곳으로 걸어 나오기 (관문 안 서쪽 출구 = U(0,4)·(0,5), 동쪽 = (7,4)·(7,5))
const cases = [[1, 4, 'ArrowLeft', 6, 8, '서쪽 위'], [1, 5, 'ArrowLeft', 6, 9, '서쪽 아래'], [6, 4, 'ArrowRight', 15, 8, '동쪽 위'], [6, 5, 'ArrowRight', 15, 9, '동쪽 아래']];
for (const [gx, gy, k, ex, ey, label] of cases) {
  await page.evaluate(() => { window.__pe.G.s.lastOutdoor = 'Route15'; });
  await tp('Route15Gate1F', gx, gy, k === 'ArrowLeft' ? 'left' : 'right');
  await walk(k, 1); await quiet();
  s = await st();
  ok(`② 관문 ${label} 출구 → 15번도로 (${ex},${ey}) 길 위`, s.map === 'Route15' && s.x === ex && s.y === ey, JSON.stringify(s));
  if (label === '서쪽 위') await shot('west_upper_exit');
}

// ③ 서쪽 위 문 앞에서 위로 걸어도 풀밭에 못 들어간다
await tp('Route15', 6, 8, 'left');
await walk('ArrowUp', 3); await quiet();
s = await st();
ok('③ 서쪽 문 앞(6,8)에서 위로 → 나무에 막혀 그대로', s.map === 'Route15' && s.x === 6 && s.y === 8, JSON.stringify(s));
await walk('ArrowLeft', 2); await quiet();
s = await st();
ok('③ 왼쪽(연분홍시티 쪽 길)으로는 걸어간다', s.map === 'Route15' && s.x === 4 && s.y === 8, JSON.stringify(s));
await shot('walk_left');

ok('페이지 오류 없음', errs.length === 0, errs.join(' | '));
console.log(`\n${pass} 통과 / ${fail} 실패  (사진: ${OUT})`);
await browser.close();
process.exit(fail ? 1 : 0);
