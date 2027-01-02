/* 지고 난 뒤 나오는 곳 테스트 (2027-01-02: 6번도로에서 지고 달맞이산 포켓몬센터를 나오니 6번도로 나무 사이에 섰다)
 * ① 진짜로 져서 먼 포켓몬센터로 돌아간 뒤 문을 나오면 그 포켓몬센터 앞  ② 모든 건물: 엉뚱한 바깥 기억이 있어도 제 건물 앞
 * ③ 옛 버그로 갇힌 채 저장된 세이브는 켜면 밖으로  ④ 풀베기를 배운 아이는 2번도로 동쪽에 그대로
 * 실행: node --import ./_tools/_localfs.mjs _tools/blackouttest.mjs http://localfs.test/ */
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const URL = process.argv[2] || 'http://127.0.0.1:8793/games/pokered-edu/';
let pass = 0, fail = 0; const ok = (n, c, x = '') => { if (c) { pass++; console.log('  ✓', n); } else { fail++; console.log('  ✗', n, x); } };
const browser = await chromium.launch(), errs = [];
const F0 = { oakEscort: true, placement: true, gotStarter: 25, rivalStarter: 133, rivalBattled: true, rivalLeft: true, pokedex: true, parcel: true, badge1: true, squirtleGift: true, gymIntro: true, badge2: true, rival2: true, billSaved: true, billGift: true };
const SAVE = (o) => ({ v: 1, name: '지우', rival: '오바람', grade: 2, map: 'Route6', x: 10, y: 8, facing: 'down', started: 1, playMs: 0, party: [{ sp: 129, lv: 5, exp: 125, iv: { atk: 1, def: 1, spe: 1, spc: 1, hp: 1 }, status: null, moves: [{ id: 'Splash', pp: 40 }], hp: 1 }], box: [], bag: { 4: 3 }, money: 1000, flags: F0, badges: ['boulder', 'cascade'], dex: { seen: {}, caught: {} }, respawn: { map: 'MtMoonPokecenter', x: 3, y: 4 }, lastOutdoor: 'Route6', learn: null, stats: { battles: 0, wins: 0, caught: 0 }, ...o });
async function open(o) {
  const page = await (await browser.newContext({ viewport: { width: 1000, height: 700 } })).newPage(); page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(URL, { timeout: 120000 }); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.evaluate((s) => localStorage.setItem('pokered_edu_save_v1', JSON.stringify(s)), SAVE(o));
  await page.reload(); await page.waitForSelector('.title .opts button', { timeout: 120000 }); await page.waitForTimeout(500); await page.keyboard.press('Space'); await page.waitForTimeout(1800); return page;
}
const at = (page) => page.evaluate(() => { const s = window.__pe.G.s; return [s.map, s.x, s.y].join(','); });
const safe = (page) => page.evaluate(() => { const s = window.__pe.G.s, W = window.__pe.W.scene; return !W.blocked(s.x, s.y) || W.map.grid[s.y][s.x] === '.'; });
await Promise.all([
  (async () => { // ①
    const p = await open({});
    await p.evaluate(() => { window.__r = ''; window.__pe.W.wildBattle({ encounterRate: 25, mons: [{ level: 60, species: 'Mewtwo' }] }).then((r) => { window.__r = r || 'end'; }); });
    for (let i = 0; i < 400 && !(await p.evaluate(() => window.__r && !window.__pe.W.busy && !document.querySelector('.dialog'))); i++) {
      const c = await p.evaluate(() => { const b = document.querySelector('.quiz .ans button'); return b && !b.disabled ? window.__peQ.c : null; });
      await p.keyboard.press(c == null ? 'Space' : String(c + 1)); await p.waitForTimeout(110);
    }
    ok('① 지면 달맞이산 포켓몬센터로', (await at(p)).startsWith('MtMoonPokecenter'), await at(p));
    for (let i = 0; i < 12 && (await at(p)).startsWith('MtMoonPokecenter'); i++) { await p.keyboard.down('ArrowDown'); await p.waitForTimeout(170); await p.keyboard.up('ArrowDown'); await p.waitForTimeout(250); }
    await p.waitForTimeout(700); ok('① 문을 나오면 포켓몬센터가 있는 4번도로', (await at(p)).startsWith('Route4'), await at(p));
  })(),
  (async () => { // ②
    const p = await open({});
    const bad = await p.evaluate(async () => {
      const { DB } = await import('./js/data.js'), { G, W } = window.__pe, S = W.scene, out = []; let n = 0;
      const real = S.loadMap; let to = null; S.loadMap = async (id, x, y) => { to = [id, x, y]; throw new Error('여기까지만'); }; // 그리지 않고 어디로 가는지만 (도착 이야기도 시작하지 않게)
      const keep = S.map;
      for (const m of Object.values(DB.maps)) for (const w of m.warps) {
        if (w.to) continue;
        const own = Object.values(DB.maps).filter((o) => o.tileset === 'Overworld' && o.warps.some((q) => q.to === m.id)).map((o) => o.id);
        for (const lo of ['Route6', own[0]]) { if (!lo) continue; S.map = m; G.s.lastOutdoor = lo; to = null; await S.useWarp(w.x, w.y).catch(() => {}); n++; const good = own.length ? to && own.includes(to[0]) && DB.maps[to[0]].warps[w.toWarp].to === m.id : to && to[0] === lo; if (!good) out.push([m.id, lo, to]); }
      }
      S.loadMap = real; S.map = keep; return { n, out: out.slice(0, 5), k: out.length };
    });
    ok(`② 건물 문 ${bad.n}가지 모두 제 건물 앞`, bad.n > 180 && bad.k === 0, JSON.stringify(bad));
  })(),
  (async () => { const p = await open({ x: 8, y: 1 }); ok('③ 6번도로 나무 사이(8,1) → 관문 남쪽 문 앞', (await at(p)) === 'Route6,10,8' && await safe(p), await at(p)); })(),
  (async () => { const p = await open({ map: 'Route2', x: 12, y: 10, lastOutdoor: 'Route2' }); ok('③ 2번도로 동쪽(풀베기 없음) → 회색시티 아래 길', (await at(p)) === 'Route2,8,2', await at(p)); })(),
  (async () => { const p = await open({ map: 'Route2', x: 12, y: 10, lastOutdoor: 'Route2', bag: { 196: 1 }, badges: ['boulder', 'cascade', 'thunder'] }); ok('④ 풀베기가 있으면 그대로', (await at(p)) === 'Route2,12,10', await at(p)); })(),
  (async () => { const p = await open({ x: 10, y: 8 }); ok('④ 정상 자리의 세이브는 그대로', (await at(p)) === 'Route6,10,8', await at(p)); })(),
  (async () => { // ⑤ 산을 넘은 뒤 져서 산 서쪽으로 돌아왔을 때도 안내가 이어진다 (지도마다 안내 목표까지 걸어서 닿나)
    const p = await open({});
    const miss = await p.evaluate(async () => {
      const { G, W } = window.__pe, out = []; const spots = [['PewterPokecenter', 3, 4], ['PewterCity', 14, 26], ['Route3', 30, 10], ['MtMoonPokecenter', 3, 4], ['Route4', 11, 6], ['MtMoon1F', 14, 34], ['Route4', 24, 6]];
      for (const more of [{ badge2: false, billSaved: false, billGift: false }, { badge2: true, billSaved: false, billGift: false }, { badge2: true, billSaved: true, billGift: true }]) for (const [m, x, y] of spots) {
        Object.assign(G.s.flags, { fossil: 140, badge3: false }, more); await W.scene.loadMap(m, x, y, 'down');
        const o = W.objective(), n = W.scene.navTo(o.targets); if (!n) out.push([m, x, JSON.stringify(more), o.text]);
      } return out; });
    ok('⑤ 산 서쪽·산속·산 동쪽 어디서든 안내가 이어짐 (21가지)', !miss.length, JSON.stringify(miss.slice(0, 6)));
  })(),
]);
ok('자바스크립트 오류 없음', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`\n지고 난 뒤 결과: ${pass} 통과, ${fail} 실패`); await browser.close(); process.exit(fail ? 1 : 0);
