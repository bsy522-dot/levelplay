/* 세이브 보존 시험 — 회장님: "현재 세이브 데이터는 절대 절대 망가뜨리면 안돼" (통과 못 하면 배포 금지)
 *  옛 판 코드로 만든 세이브 묶음(처음·중간·동굴·보관함 120마리·배지 8개 엔딩 뒤·슬롯 2~5·백업)마다
 *  ① 옛 판에서 이어하기→저장  ② 새 판에서 이어하기→저장 → 두 결과가 같아야 한다 (노는 슬롯 말고 다른 칸은 한 글자도 안 바뀜)
 *  ③ 새 판에서 문제를 풀고(맞힘·틀림, 진짜 문제 창) 저장 → 포켓몬·배지·위치·가방·도감 그대로
 *  ④ 그 세이브를 다시 옛 판에서 열어도 그대로 (되돌려도 안전)
 * 실행: node _tools/savetest.mjs <옛 판 게임 폴더>   예) git archive <커밋> games/pokered-edu | tar -x -C <임시 폴더> */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const NEW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OLD = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(path.join(OLD, 'js/state.js'))) { console.log('옛 판 폴더를 주세요'); process.exit(2); }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
let pass = 0, fail = 0; const log = [];
const ok = (n, c, x = '') => { c ? pass++ : fail++; if (!c) log.push(`  ✗ ${n} ${x}`); };
const browser = await chromium.launch();
/** 한 판(dir)을 켜고 저장소(store)를 넣은 채로 fn 을 돌린 뒤, 저장소 전체와 결과를 돌려준다 */
async function play(dir, store, fn, arg, cont = true) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 1220 }, hasTouch: true });
  await ctx.route('http://save.test/**', (r) => {
    let p = decodeURIComponent(new URL(r.request().url()).pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dir, p); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await ctx.addInitScript((s) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, store);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://save.test/', { timeout: 120000 }); await page.waitForSelector('.title .opts button', { timeout: 120000 });
  if (cont) { await page.keyboard.press('Space'); await page.waitForFunction(() => window.__pe.G.s && !document.querySelector('.title'), null, { timeout: 30000 }); await page.waitForTimeout(1200); }
  const out = await page.evaluate(fn, arg);
  const end = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  await ctx.close(); return { out, store: end, errs };
}
const SAVE = () => { window.__pe.save(); return window.__pe.G.s.map; };
/* 옛 판 코드로 세이브 만들기 */
const made = (await play(OLD, {}, async () => {
  const T = await import('./js/learn/tutor.js'), St = await import('./js/state.js'), DB = window.__pe.DB;
  const ids = Object.keys(DB.species).map(Number).filter(Boolean);
  const mon = (sp, lv) => ({ sp, lv, exp: lv ** 3, iv: { atk: 9, def: 8, spe: 7, spc: 9, hp: 12 }, status: null, moves: [{ id: 'Tackle', pp: 20 }, { id: 'QuickAttack', pp: 11 }], hp: 20 });
  const M = (re) => Object.keys(DB.maps).find((k) => re.test(k));
  const free = (m) => { const W = DB.maps[m]; return W && W.warps && W.warps[0] ? [W.warps[0].x, W.warps[0].y] : [5, 5]; };
  const mk = (n, o, name) => {
    St.newState({ name, rival: '오바람', grade: 3 }); T.initLearn(3); T.placementDone?.();
    for (let i = 0; i < n; i++) { const q = T.nextQuestion({}); T.record(q, Math.random() < 0.75, true); }
    Object.assign(St.G.s, { party: [mon(25, 23), mon(74, 15)], flags: { oakEscort: true, placement: true, gotStarter: 25, pokedex: true, badge1: true }, badges: ['boulder'], map: 'PewterCity', x: 18, y: 30, respawn: { map: 'PewterPokecenter', x: 3, y: 4 }, lastOutdoor: 'PewterCity', bag: { 4: 7, 20: 3 }, money: 5230, playMs: 3600000, started: 1760000000000 + n }, o);
    return JSON.parse(JSON.stringify(St.G.s));
  };
  const cave = M(/MtMoon.*1F|MtMoon/), xy = free(cave), all = ['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth'];
  const flags8 = Object.fromEntries(all.map((_, i) => ['badge' + (i + 1), true])), dex = { seen: Object.fromEntries(ids.map((i) => [i, 1])), caught: Object.fromEntries(ids.map((i) => [i, 1])) };
  const base = { oakEscort: true, placement: true, gotStarter: 25, pokedex: true };
  return {
    start: mk(3, { flags: base, badges: [], party: [mon(25, 5)], map: 'ViridianCity', x: 23, y: 26, lastOutdoor: 'ViridianCity', bag: {} }, '아림'),
    mid: mk(300, { map: 'CeruleanCity', x: 18, y: 20, lastOutdoor: 'CeruleanCity' }, '아림'),
    cave: mk(150, { map: cave, x: xy[0], y: xy[1] }, '동굴'),
    big: mk(900, { box: Array.from({ length: 120 }, (_, i) => mon(ids[i % ids.length], 5 + (i % 60))), party: [25, 6, 9, 3, 149, 143].map((s, i) => mon(s, 50 + i)), badges: all.slice(0, 5), flags: { ...base, badge1: true, badge2: true, badge3: true, badge4: true, badge5: true } }, '상자'),
    end: mk(1500, { badges: all, flags: { ...base, ...flags8, champion: true, hallOfFame: true }, dex, party: [25, 6, 9, 3, 149, 143].map((s) => mon(s, 100)) }, '엔딩'),
  };
}, null, false)).out;
const J = JSON.stringify, V1 = 'pokered_edu_save_v1', S = (n) => 'pokered_edu_slot_' + n;
const sets = {
  '처음': { [V1]: J(made.start) }, '중간': { [V1]: J(made.mid) }, '동굴 안': { [V1]: J(made.cave) }, '보관함 120마리': { [V1]: J(made.big) }, '엔딩 뒤': { [V1]: J(made.end), pe_mute: '1' },
  '슬롯 1~5·백업, 슬롯 3으로 놂': { [V1]: J(made.start), [S(2)]: J(made.mid), [S(3)]: J({ ...made.big, _slot: 3 }), [S(4)]: J(made.end), [S(5)]: J(made.cave), pokered_edu_backup_1: J({ ...made.mid, _bkSlot: 2 }), pokered_edu_backup_2: J({ ...made.end, _bkSlot: 4 }), pokered_edu_active_slot: '"3"' },
};
/* 시간 표시만 빼고 비교 */
const strip = (v) => JSON.parse(v, (k, x) => (['playMs', '_savedAt', 'saved', 'created', '_repairedAt'].includes(k) ? undefined : x));
const diff = (a, b, p = '') => { if (a === b) return []; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return [`${p}: ${J(a)?.slice(0, 40)} → ${J(b)?.slice(0, 40)}`]; return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], p + '/' + k)); };
const parse = (v) => { try { return strip(v); } catch { return v; } };
const KEEP = ['name', 'rival', 'grade', 'map', 'x', 'y', 'party', 'box', 'bag', 'money', 'flags', 'badges', 'dex', 'respawn', 'lastOutdoor', 'started', 'stats'];
const keep = (raw) => { const s = JSON.parse(raw); return Object.fromEntries(KEEP.map((k) => [k, s[k]])); };
/* 진짜 문제 창으로 여섯 문제 (반은 일부러 틀림) */
const QUIZ = async () => {
  const { moveQuiz } = await import('./js/learn/quiz.js'); const wait = (ms) => new Promise((f) => setTimeout(f, ms));
  for (let i = 0; i < 6; i++) {
    let done = false; moveQuiz({ monName: '피카츄', moveName: '전기쇼크', moveType: 'Electric' }).then(() => { done = true; });
    for (let g = 0; g < 400 && !done; g++) { const b = [...document.querySelectorAll('.quiz .ans button')]; if (b.length && !b[0].disabled) b[(window.__peQ.c + (i % 2)) % b.length].click(); else document.querySelector('.quiz .go')?.click(); await wait(40); }
    if (!done) throw new Error('문제 창이 안 끝남');
  }
  window.__pe.save(); return Object.keys(window.__pe.G.s.learn.sk).length;
};
await Promise.all(Object.entries(sets).map(async ([name, store]) => {
  const act = store.pokered_edu_active_slot ? S(3) : V1;
  const [a, b] = await Promise.all([play(OLD, store, SAVE), play(NEW, store, SAVE)]);
  const keys = [...new Set([...Object.keys(a.store), ...Object.keys(b.store)])];
  const d = keys.flatMap((k) => diff(parse(a.store[k] ?? 'null'), parse(b.store[k] ?? 'null'), k));
  ok(`${name}: 옛 판과 새 판이 같은 세이브를 남김`, !d.length, d.slice(0, 4).join(' ; '));
  ok(`${name}: 이어하면 그대로 (새 판)`, J(keep(b.store[act])) === J(keep(store[act])), diff(keep(store[act]), keep(b.store[act])).slice(0, 4).join(' ; '));
  for (const k of Object.keys(store)) if (k !== act) ok(`${name}: ${k} 한 글자도 안 바뀜`, b.store[k] === store[k]);
  const c = await play(NEW, b.store, QUIZ);
  ok(`${name}: 문제를 푼 뒤에도 포켓몬·배지·위치·가방 그대로`, J(keep(c.store[act])) === J(keep(store[act])), diff(keep(store[act]), keep(c.store[act])).slice(0, 4).join(' ; '));
  ok(`${name}: 공부 기록은 늘어남`, J(JSON.parse(c.store[act]).learn) !== J(JSON.parse(b.store[act]).learn));
  ok(`${name}: 저장 칸이 새로 생기거나 사라지지 않음`, J(Object.keys(c.store).sort()) === J(Object.keys(a.store).sort()), Object.keys(c.store).join());
  const e = await play(OLD, c.store, SAVE);
  ok(`${name}: 옛 판으로 되돌려 열어도 그대로`, !diff(parse(c.store[act]), parse(e.store[act])).length, diff(parse(c.store[act]), parse(e.store[act])).slice(0, 4).join(' ; '));
  ok(`${name}: 오류 없음`, ![a, b, c, e].some((r) => r.errs.length), [a, b, c, e].flatMap((r) => r.errs).slice(0, 2).join(' | '));
  console.log(`· ${name} 확인 끝`);
}));
log.forEach((l) => console.log(l));
console.log(`\n세이브 보존: ${pass} 통과, ${fail} 실패`);
await browser.close(); process.exit(fail ? 1 : 0);
