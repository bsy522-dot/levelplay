/* 노랑시티 체육관 발판 미로 길 안내 테스트 (2026-11-23 "방향을 이상하게 알려줘, 너무 미로야")
 *  ① 모든 칸에서 안내(navTo)만 따라가면 — 초련 전: 초련 앞 / 골드배지 뒤: 진짜 출구(8,17)(9,17) — 에 닿는가
 *     (예전: 맨 아래 줄 '발판'을 출구로 잡아 '📍 도착!'만 뜨고 갇힘, 발판 위를 바닥처럼 지나가는 길을 알려 줌)
 *  ② 실제 키 입력으로 사진 속 자리(오른쪽 가운데 방)에서 안내판 화살표만 보고 걸어 체육관 밖까지
 *  ③ 안내판 글('발판 밟기'·'출구')과 바닥 발자국 점이 보이는가
 * 실행: node _tools/padtest.mjs [url]   (서버 없이: node --import ./_tools/_localfs.mjs _tools/padtest.mjs http://localfs.test/) */
import fs from 'fs';
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2] || 'http://127.0.0.1:8793/games/pokered-edu/';
const OUT = process.env.SHOT_DIR || 'C:/Users/User/.claude/jobs/734d08b0/tmp/shots_pad';
fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { if (c) { pass++; console.log('  ✓', n); } else { fail++; console.log('  ✗', n, x); } };
const VIEW = process.env.VIEW === 'phone' ? { width: 800, height: 1280 } : { width: 1280, height: 760 };
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: VIEW, hasTouch: process.env.VIEW === 'phone' })).newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
const st = () => page.evaluate(() => { const s = window.__pe.G.s; return { map: s.map, x: s.x, y: s.y, busy: window.__pe.W.busy }; });
const vis = (s) => page.evaluate((s) => !!document.querySelector(s), s);
const tp = async (m, x, y, f = 'down') => { await page.evaluate(([m, x, y, f]) => window.__pe.W.scene.loadMap(m, x, y, f), [m, x, y, f]); await page.waitForTimeout(400); };

await page.goto(URL);
await page.waitForSelector('.title .opts button', { timeout: 30000 });
await page.evaluate(() => {
  localStorage.clear();
  const F = { oakEscort: true, placement: true, gotStarter: 25, rivalStarter: 133, rivalBattled: true, rivalLeft: true, pokedex: true, parcel: true, badge1: true, squirtleGift: true, gymIntro: true, badge2: true, rival2: true, gym2Intro: true, fossil: 140, nuggetRocket: true, billAsk: true, billSaved: true, billGift: true, gym3Intro: true, diglettGift: true, badge3: true, rival3: true, gotCut: true, rtIntro: true, gym4Intro: true, badge4: true, scope: true, rival4: true, marowak: true, fujiSaved: true, flute: true, snorlax12: true, ch6End: true, badge5: true, silphFreed: true };
  for (let i = 1; i <= 7; i++) F['tr:SaffronGym:' + i] = true; // 트레이너는 이미 이김 (길 안내만 본다)
  localStorage.setItem('pokered_edu_save_v1', JSON.stringify({
    v: 1, name: '지우', rival: '오바람', grade: 2, map: 'SaffronGym', x: 8, y: 16, facing: 'up', started: 1, playMs: 0,
    party: [], box: [], bag: { 4: 10 }, money: 9000, flags: F, cut: {},
    badges: ['boulder', 'cascade', 'thunder', 'rainbow', 'soul'], dex: { seen: { 25: 1 }, caught: { 25: 1 } }, respawn: { map: 'SaffronPokecenter', x: 3, y: 4 }, lastOutdoor: 'SaffronCity', learn: null, stats: { battles: 0, wins: 0, caught: 0 }, visited: ['SaffronCity'],
  }));
});
await page.reload();
await page.waitForSelector('.title .opts button', { timeout: 30000 });
await page.keyboard.press('Space'); await page.waitForTimeout(1500);
await page.evaluate(() => { window.__pe.G.s.party = [{ sp: 25, lv: 65, exp: 274625, iv: { atk: 15, def: 15, spe: 15, spc: 15, hp: 15 }, status: null, moves: [{ id: 'Thunderbolt', pp: 99 }], hp: 240 }]; });
await tp('SaffronGym', 8, 16, 'up');

/* ① 모든 칸에서 안내만 따라가기 (실제 navTo·objective, 발판 규칙은 afterStep 과 같게) */
async function everyTile(goal, fixed) {
  return page.evaluate(([goal, fixed]) => {
    const S = window.__pe.W.scene, G = window.__pe.G, m = S.map;
    const pads = new Map(); for (const w of m.warps) if (w.to === m.id) { const d = m.warps[w.toWarp]; pads.set(w.x + ',' + w.y, [d.x, d.y]); }
    const isGoal = (x, y) => goal.some(([gx, gy]) => gx === x && gy === y);
    const fails = []; let tried = 0;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const c = S.cell(x, y);
      if (!['_', 'U', 'D'].includes(c) || S.npcAt(x, y) || pads.has(x + ',' + y) || isGoal(x, y)) continue;
      tried++;
      let px = x, py = y, res = 'too long';
      const seen = new Set();
      for (let i = 0; i < 120; i++) {
        G.s.x = px; G.s.y = py;
        const nv = S.navTo(fixed || window.__pe.W.objective().targets); // fixed = 이야기 깃발 없이 목표만 시험
        if (!nv) { res = 'no path'; break; }
        if (nv.dist === 0) { res = isGoal(px, py) ? 'ok' : `'도착!'인데 목표 아님 (${px},${py})`; break; }
        const [nx, ny] = nv.path[0];
        const down = ny > py;
        px = nx; py = ny;
        const j = pads.get(px + ',' + py);
        if (j && (!(S.cell(px, py) === 'D' && py === m.h - 1) || down)) [px, py] = j;
        const k = px + ',' + py; if (seen.has(k)) { res = `빙빙 돎 (${k})`; break; } seen.add(k);
      }
      if (res !== 'ok') fails.push(`(${x},${y}) ${res}`);
    }
    G.s.x = 8; G.s.y = 16;
    return { tried, fails };
  }, [goal, fixed]);
}
let r = await everyTile([[9, 9]], [[9, 9, '초련 앞']]); // 원래 목표(7판 SaffronGym)와 같은 칸
ok(`① 초련 전: 모든 칸(${r.tried})에서 안내대로 가면 초련 앞`, r.tried > 150 && !r.fails.length, r.fails.slice(0, 8).join(' | '));
await page.evaluate(() => { window.__pe.G.s.flags.badge6 = true; window.__pe.G.s.badges.push('marsh'); });
r = await everyTile([[8, 17], [9, 17]]);
ok(`① 골드배지 뒤: 모든 칸(${r.tried})에서 안내대로 가면 진짜 출구`, r.tried > 150 && !r.fails.length, r.fails.slice(0, 8).join(' | '));

/* ②③ 사진 속 자리에서 실제 키로 걷기 */
await tp('SaffronGym', 17, 10, 'up');
const banner = () => page.evaluate(() => document.querySelector('.win.goal')?.textContent || '');
const trail = () => page.evaluate(() => (window.__pe.W.scene.trail || []).length);
let b = await banner();
ok('③ 안내판: 다음 발판까지 걸음 수 + "발판 밟기"', /\d+걸음 \(발판 밟기\)/.test(b), b);
ok('③ 바닥에 발자국 점', (await trail()) > 0, String(await trail()));
await page.screenshot({ path: `${OUT}/01_오른쪽가운데방.png` });
const KEY = { '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight' };
let out = false, steps = 0, sawExit = false, shot2 = false;
for (; steps < 80; steps++) {
  const s = await st();
  if (s.map !== 'SaffronGym') { out = true; break; }
  if (s.busy || (await vis('.dialog'))) { await page.keyboard.press('Space'); await page.waitForTimeout(150); continue; }
  b = await banner();
  if (/출구/.test(b)) { sawExit = true; if (!shot2) { shot2 = true; await page.screenshot({ path: `${OUT}/02_출구방.png` }); } }
  const m = b.match(/[↑↓←→]/);
  const k = m ? KEY[m[0]] : (/도착/.test(b) ? 'ArrowDown' : null); // 출구 매트 위 '도착!' → 아래로 나간다
  if (!k) break;
  await page.keyboard.down(k); await page.waitForTimeout(170); await page.keyboard.up(k); await page.waitForTimeout(260);
}
const s = await st();
ok('② 안내판 화살표만 보고 걸어 체육관 밖으로', out && s.map === 'SaffronCity', `${s.map} (${s.x},${s.y}) ${steps}번 · 마지막 안내판: ${b}`);
ok('③ 출구 방에선 "(출구)" 표시', sawExit, '');
await page.screenshot({ path: `${OUT}/03_밖.png` });
ok('오류 없음', !errs.length, errs.join(' | '));
console.log(`결과: ${pass} 통과 / ${fail} 실패`);
await browser.close();
process.exit(fail ? 1 : 0);
