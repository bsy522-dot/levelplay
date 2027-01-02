/* 메뉴 화면: 시작 메뉴, 포켓몬, 도감, 가방, 상점, 보관함, 공부 기록, 연습 문제, 1차 완료 */
import { DB, ITEMS, SHOP, sp, monArt, MAP_NAME } from './data.js';
import { G, save, addItem, maxHp, healParty } from './state.js';
import { el, josa, typeTag, TYPE_KO } from './util.js';
import { choose, panel, listNav, say, ask, toast, root } from './ui.js';
import { sfx, setMuted, isMuted } from './audio.js';
import * as M from './battle/mech.js';
import { lang, setLang, loadEn } from './i18n.js';
import { report, settings, SPEEDS, GRADES, restartAt, SUBJECTS } from './learn/tutor.js';
import { nextQuestion, record } from './learn/tutor.js';
import { shuffle } from './util.js';
import { W } from './world/overworld.js';
import * as SV from './saves.js';
import * as F from './world/field.js';
import { fixJosa } from './learn/math.js';

const caughtN = () => Object.keys(G.s.dex.caught).length;
const seenN = () => Object.keys(G.s.dex.seen).length;

export async function openMenu() {
  if (W.busy) return;
  W.busy = true;
  try {
    let last = 0;
    for (;;) {
      const items = [
        G.s.party.length ? { label: '🔴 포켓몬', value: 'party' } : null,
        G.s.flags.pokedex ? { label: '📕 도감', value: 'dex' } : null,
        { label: '🎒 가방', value: 'bag' },
        F.hasHM('fly') ? { label: '🕊 날아가기', value: 'fly' } : null,
        { label: '💡 힌트 (다음에 할 일)', value: 'hint' },
        { label: '📒 공부 기록', value: 'report' },
        { label: '🧩 사고력 문제', value: 'think' },
        { label: `👤 ${G.s.name}`, value: 'card' },
        { label: '⚙ 설정 (어른용)', value: 'settings' },
        { label: '🔤 영어로 공부하기', value: 'lang' },
        { label: '💾 저장', value: 'save' },
        { label: isMuted() ? '🔇 소리 켜기' : '🔊 소리 끄기', value: 'sound' },
        { label: '✖ 닫기', value: null },
      ].filter(Boolean);
      const box = el('div', { class: 'win menu' });
      const v = await menuPick(box, items, last);
      last = Math.max(0, items.findIndex((i) => i.value === v));
      if (v === null) break;
      if (v === 'party') await partyScreen();
      else if (v === 'dex') await dexScreen();
      else if (v === 'bag') await bagScreen();
      else if (v === 'report') await reportScreen();
      else if (v === 'think') await thinkTime();
      else if (v === 'hint') { W.busy = false; await W.showGoalDetail?.(); W.busy = true; }
      else if (v === 'card') await cardScreen();
      else if (v === 'settings') await settingsScreen();
      else if (v === 'lang') await langScreen();
      else if (v === 'fly') { if (await flyMenu()) break; }
      else if (v === 'save') await saveScreen();
      else if (v === 'sound') { setMuted(!isMuted()); }
    }
  } finally { W.busy = false; W.scene?.refreshFollower?.(); W.updateGoal?.(); }
}

/* ── 💾 저장: 어느 슬롯에 저장할지 고른다 (2026-10-17 병석님: "저장할 때도 원하는 슬롯에 저장")
 * 예전엔 지금 노는 슬롯에만 덮어썼다. 고른 슬롯에 저장하면 그 슬롯이 '지금 노는 슬롯'이 된다.
 * 다른 모험이 든 슬롯은 한 번 더 확인하고, 덮어쓴 이전 판은 자동 백업에 남는다. */
async function saveScreen() {
  const act = SV.activeSlot();
  const list = SV.listSlots();
  const opts = list.map((s) => ({
    label: `슬롯 ${s.n}${s.n === act ? ' ▶지금' : ''} — ${s.exists ? s.summary : '빈 슬롯'}`,
    value: s.n,
  }));
  opts.push({ label: '취소', value: null });
  const box = await say([`어느 슬롯에 저장할까? (지금 ${act}번)`], { keep: true });
  const n = await choose(opts, { start: act - 1, style: { maxHeight: '55vh', overflowY: 'auto' } });
  box.remove();
  if (!n) return;
  const cur = list.find((s) => s.n === n);
  if (cur && cur.exists && n !== act) {
    const warn = n === 1 ? '슬롯 1 은 처음 모험이에요. 정말 덮어쓸까?' : `슬롯 ${n} 에 있는 기록을 덮어쓸까?`;
    const b2 = await say([warn + ' (이전 판은 자동 백업에 남아요)'], { keep: true });
    const yes = await choose([{ label: '덮어쓴다', value: true }, { label: '아니요', value: false }], { cancel: false, start: 1 });   // 연타해도 안 덮어쓰게 '아니요'가 먼저 선택됨
    b2.remove();
    if (!yes) return;
  }
  const r = SV.saveToSlot(n);
  sfx(r.ok ? 'item' : 'cancel');
  toast(r.ok ? `슬롯 ${n} 에 저장했어요! 💾` : r.msg);
}

function menuPick(box, items, start) {
  return new Promise((resolve) => {
    let sel = Math.min(start, items.length - 1);
    const btns = items.map((it, i) => el('button', { onclick: () => fin(it.value) }, it.label));
    box.append(...btns); root().append(box);
    const paint = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
    paint();
    const fin = (v) => { pop(); box.remove(); sfx(v === null ? 'cancel' : 'select'); resolve(v); };
    const pop = pushKeys((k) => {
      if (k === 'up') sel = (sel + items.length - 1) % items.length;
      else if (k === 'down') sel = (sel + 1) % items.length;
      else if (k === 'a') { fin(items[sel].value); return; }
      else if (k === 'b' || k === 'menu') { fin(null); return; } else return;
      sfx('select'); paint();
    });
  });
}
import { Input } from './input.js';
const pushKeys = (fn) => Input.push(fn);

/* ── 🕊 날아가기: 가 본 도시의 포켓몬센터 앞으로 (비전머신02 + 오렌지배지) ── */
async function flyMenu() {
  const why = F.whyNot('fly');
  if (why) { await say([why]); return false; }
  const map = DB.maps[G.s.map];
  if (!map || !map.outdoor) { await say(['하늘이 보이는 밖에서만 날 수 있어!']); return false; }
  const list = F.flyTargets();
  if (!list.length) { await say(['아직 날아갈 수 있는 도시가 없어. 도시의 포켓몬센터에 먼저 들러 보자!']); return false; }
  const id = await choose([...list.map((t) => ({ label: t.name, value: t.id })), { label: '취소', value: null }], { style: { maxHeight: '55vh', overflowY: 'auto' } });
  if (!id) return false;
  const p = F.flySpot(id);
  sfx('select');
  await W.scene.loadMap(id, p.x, p.y, 'down');
  save();
  return true;
}

/* ── 포켓몬 ── */
function monRow(m, extra) {
  const mx = maxHp(m), r = m.hp / mx;
  return el('div', { class: 'row' }, el('img', { src: monArt(m.sp), alt: '' }),
    el('div', { class: 'grow' },
      el('div', { class: 'jua' }, `${sp(m.sp).name}  Lv${m.lv} `, ...sp(m.sp).types.map(typeTag), m.status ? ` [${M.STATUS_KO[m.status]}]` : '', m.hp <= 0 ? ' (기절)' : ''),
      el('div', { class: 'hp ' + (r > 0.5 ? '' : r > 0.2 ? 'mid' : 'low') }, el('i', { style: { width: Math.max(0, r) * 100 + '%' } })),
      el('div', { class: 'sub' }, `HP ${m.hp}/${mx}`, extra || '')));
}
export async function partyScreen() {
  await panel('내 포켓몬', (body, api) => {
    let swapFrom = null;
    const draw = (start = 0) => {
      body.innerHTML = '';
      const list = el('div', { class: 'list' }); body.append(list);
      if (swapFrom != null) body.prepend(el('div', { class: 'jua', style: { marginBottom: '.5em', color: '#b33' } }, '바꿀 자리를 고르세요'));
      const rows = G.s.party.map((m, i) => ({ node: monRow(m), value: i }));
      api.onKey(listNav(list, rows, async (i) => {
        if (swapFrom != null) {
          const p = G.s.party;[p[swapFrom], p[i]] = [p[i], p[swapFrom]]; swapFrom = null; sfx('select'); draw(i); return;
        }
        const m = G.s.party[i];
        const v = await choose([{ label: '능력 보기', value: 'info' }, { label: '순서 바꾸기', value: 'swap' }, { label: '닫기', value: null }]);
        if (v === 'info') await monInfo(m);
        if (v === 'swap') { swapFrom = i; }
        draw(i);
      }, { start }));
    };
    draw();
  });
}
async function monInfo(m) {
  await panel(`${sp(m.sp).name}  Lv${m.lv}`, (body) => {
    const s = M.stats(m), d = sp(m.sp);
    const next = M.expAt(d.growth, m.lv + 1) - m.exp;
    body.append(el('div', { style: { display: 'flex', gap: '1em', flexWrap: 'wrap', alignItems: 'center' } },
      el('img', { src: monArt(m.sp), style: { width: '9em', height: '9em', objectFit: 'contain' } }),
      el('div', {}, el('div', { class: 'jua' }, `No.${String(d.id).padStart(3, '0')} ${d.name}  `, ...d.types.map(typeTag)),
        el('div', { class: 'sub' }, d.genus),
        el('div', {}, `HP ${m.hp}/${s.hp} · 공격 ${s.atk} · 방어 ${s.def} · 스피드 ${s.spe} · 특수 ${s.spc}`),
        el('div', {}, `다음 레벨까지 경험치 ${Math.max(0, next)}`))),
      el('h3', {}, '기술'),
      el('div', { class: 'list' }, ...m.moves.map((mv) => { const md = DB.moves[mv.id]; return el('div', { class: 'row' }, typeTag(md.type), el('div', { class: 'grow jua' }, md.name), el('div', { class: 'sub' }, `위력 ${md.power || '-'} · PP ${mv.pp}/${md.pp}`)); })));
  });
}

/* ── 도감 ── */
export async function dexScreen() {
  await panel(`포켓몬 도감  ${caughtN()} / 151`, (body, api) => {
    const pct = (caughtN() / 151) * 100;
    body.append(el('div', { class: 'jua' }, `잡은 포켓몬 ${caughtN()}마리 · 만난 포켓몬 ${seenN()}마리`),
      el('div', { class: 'dexbar' }, el('i', { style: { width: pct + '%' } })));
    const grid = el('div', { class: 'dexgrid' }); body.append(grid);
    const rows = DB.species.map((s) => {
      const c = G.s.dex.caught[s.id], v = G.s.dex.seen[s.id];
      return { value: s.id, node: el('div', { class: 'cell ' + (c ? '' : v ? 'seen' : 'unseen') }, el('span', { class: 'no' }, String(s.id).padStart(3, '0')), el('img', { src: monArt(s.id), loading: 'lazy', alt: '' }), el('div', {}, v ? s.name : '???')) };
    });
    let sel = 0;
    rows.forEach((r, i) => { r.node.onclick = () => { sel = i; paint(); dexEntry(r.value); }; grid.append(r.node); });
    const paint = () => rows.forEach((r, i) => { r.node.classList.toggle('sel', i === sel); if (i === sel) r.node.scrollIntoView({ block: 'nearest' }); });
    paint();
    api.onKey((k) => {
      const cols = Math.max(1, Math.round(grid.clientWidth / (rows[0].node.offsetWidth + 6)));
      if (k === 'left') sel = Math.max(0, sel - 1);
      else if (k === 'right') sel = Math.min(rows.length - 1, sel + 1);
      else if (k === 'up') sel = Math.max(0, sel - cols);
      else if (k === 'down') sel = Math.min(rows.length - 1, sel + cols);
      else if (k === 'a') { dexEntry(rows[sel].value); return true; }
      else return false;
      sfx('select'); paint(); return true;
    });
  });
}
async function dexEntry(id) {
  const s = sp(id), c = G.s.dex.caught[id], v = G.s.dex.seen[id];
  await panel(`No.${String(id).padStart(3, '0')} ${v ? s.name : '???'}`, (body) => {
    body.append(el('div', { style: { display: 'flex', gap: '1em', flexWrap: 'wrap', alignItems: 'center' } },
      el('img', { src: monArt(id), style: { width: '10em', height: '10em', objectFit: 'contain', filter: c ? 'none' : v ? 'brightness(0) opacity(.5)' : 'brightness(0) opacity(.15)' } }),
      el('div', { style: { flex: 1, minWidth: '12em' } },
        v ? el('div', { class: 'jua' }, s.genus, ' ', ...s.types.map(typeTag)) : el('div', {}, '아직 만나지 못한 포켓몬이다.'),
        c ? el('div', {}, `키 ${s.height}m · 몸무게 ${s.weight}kg`) : null,
        c ? el('p', { style: { lineHeight: 1.6 } }, s.flavor) : v ? el('p', {}, '잡으면 자세한 정보가 기록된다.') : null)));
  });
}

/* ── 가방 ── */
export async function bagScreen() {
  await panel('가방', (body, api) => {
    const draw = () => {
      body.innerHTML = '';
      body.append(el('div', { class: 'jua', style: { marginBottom: '.5em' } }, `💰 ${G.s.money}원`));
      const ids = Object.keys(G.s.bag).map(Number).filter((id) => G.s.bag[id] > 0 && ITEMS[id]);
      if (!ids.length) { body.append(el('div', {}, '가방이 비어 있다.')); api.onKey(null); return; }
      const list = el('div', { class: 'list' }); body.append(list);
      api.onKey(listNav(list, ids.map((id) => ({ value: id, node: el('div', { class: 'row' }, el('div', { class: 'grow' }, el('div', { class: 'jua' }, `${ITEMS[id].name} ×${G.s.bag[id]}`), el('div', { class: 'sub' }, ITEMS[id].desc))) })), async (id) => {
        const it = ITEMS[id];
        if (it.kind === 'candy') {
          const m = await pickPartyPanel(fixJosa(`${it.name}을(를) 누구에게 먹일까?`));
          if (!m) return;
          addItem(id, -1); sfx('levelup');
          M.applyExp(m, Math.max(1, M.expAt(sp(m.sp).growth, m.lv + 1) - m.exp));
          const learned = sp(m.sp).learn.filter(([l]) => l === m.lv).map(([, mv]) => mv).filter((mv) => DB.moves[mv] && !m.moves.some((x) => x.id === mv));
          for (const mv of learned) if (m.moves.length < 4) m.moves.push({ id: mv, pp: DB.moves[mv].pp });
          await say([fixJosa(`${sp(m.sp).name}의 레벨이 ${m.lv}(으)로 올랐다!`)]);
          draw(); return;
        }
        if (it.kind === 'repel') { addItem(id, -1); G.s.repel = it.steps; sfx('item'); await say([`${it.name}를 뿌렸다! ${it.steps}걸음 동안 야생 포켓몬이 나오지 않아.`]); draw(); return; }
        if (it.kind === 'rope') {
          const map = DB.maps[G.s.map];
          if (!map || map.outdoor) { await say(['여기는 밖이라 쓸 수 없어. 동굴이나 건물 안에서 써 봐!']); return; }
          addItem(id, -1); sfx('item'); api.close(null);
          await say(['동굴탈출로프를 썼다! 마지막으로 들른 포켓몬센터로 돌아간다.']);
          const r = G.s.respawn; await W.scene.loadMap(r.map, r.x, r.y, 'down'); save(); return;
        }
        if (!['heal', 'cure', 'revive', 'full', 'stone'].includes(it.kind)) { await say([it.desc]); return; }
        const m = await pickPartyPanel(fixJosa(`${it.name}을(를) 누구에게 쓸까?`));
        if (!m) return;
        if (it.kind === 'stone') {
          const to = M.stoneTarget(m, it.stone);
          if (!to) { await say(['아무 반응이 없다… 이 포켓몬은 이 돌로 진화하지 않아.']); return; }
          addItem(id, -1);
          const { playEvolution } = await import('./battle/battle.js');
          await playEvolution(m, to); draw(); return;
        }
        if (it.kind === 'revive') {
          if (m.hp > 0) { await say(['기절한 포켓몬에게만 쓸 수 있어.']); return; }
          m.hp = Math.floor(maxHp(m) / 2); addItem(id, -1); sfx('heal'); await say([fixJosa(`${sp(m.sp).name}이(가) 기운을 되찾았다!`)]); draw(); return;
        }
        if (it.kind === 'full') {
          if (m.hp <= 0 || (m.hp >= maxHp(m) && !m.status)) { await say(['효과가 없을 것 같다.']); return; }
          m.hp = maxHp(m); m.status = null; addItem(id, -1); sfx('heal'); await say([`${sp(m.sp).name}의 HP와 상태가 모두 회복되었다!`]); draw(); return;
        }
        if (it.kind === 'heal') {
          const mx = maxHp(m);
          if (m.hp <= 0 || m.hp >= mx) { await say(['효과가 없을 것 같다.']); return; }
          const f = m.hp; m.hp = Math.min(mx, m.hp + it.heal); addItem(id, -1); sfx('heal');
          await say([`${sp(m.sp).name}의 HP가 ${m.hp - f} 회복되었다!`]);
        } else {
          if (!m.status || (it.cure !== 'ALL' && m.status !== it.cure)) { await say(['효과가 없을 것 같다.']); return; }
          m.status = null; addItem(id, -1); sfx('heal'); await say([fixJosa(`${sp(m.sp).name}은(는) 건강해졌다!`)]);
        }
        draw();
      }));
    };
    draw();
  });
}
function pickPartyPanel(title) {
  return panel(title, (body, api) => {
    const list = el('div', { class: 'list' }); body.append(list);
    api.onKey(listNav(list, G.s.party.map((m) => ({ value: m, node: monRow(m) })), (m) => api.close(m)));
  });
}

/* ── 상점 ── */
export async function openShop() {
  const stock = SHOP[G.s.map] || SHOP.default; // 도시마다 다른 물건 (data.js SHOP)
  await say(['어서 오세요! 필요한 게 있으신가요?'], { who: '점원', face: 'clerk' });
  await panel('프렌들리숍', (body, api) => {
    const draw = () => {
      body.innerHTML = '';
      body.append(el('div', { class: 'jua', style: { marginBottom: '.5em' } }, `💰 가진 돈 ${G.s.money}원`));
      const list = el('div', { class: 'list' }); body.append(list);
      api.onKey(listNav(list, stock.map((id) => ({ value: id, node: el('div', { class: 'row' }, el('div', { class: 'grow' }, el('div', { class: 'jua' }, ITEMS[id].name), el('div', { class: 'sub' }, `${ITEMS[id].desc} (가진 개수 ${G.s.bag[id] || 0})`)), el('div', { class: 'jua' }, `${ITEMS[id].price}원`)) })), async (id) => {
        const it = ITEMS[id];
        const maxN = Math.floor(G.s.money / it.price);
        if (maxN < 1) { await say(['돈이 모자라요!'], { who: '점원', face: 'clerk' }); return; }
        const opts = [1, 3, 5, 10].filter((n) => n <= maxN).map((n) => ({ label: `${n}개 (${n * it.price}원)`, value: n }));
        const n = await choose([...opts, { label: '취소', value: 0 }]);
        if (!n) return;
        G.s.money -= n * it.price; addItem(id, n); sfx('item');
        toast(`${it.name} ${n}개를 샀다!`);
        draw();
      }));
    };
    draw();
  });
  await say(['감사합니다! 또 오세요!'], { who: '점원', face: 'clerk' });
  save();
}

/* ── 보관함 (포켓몬센터 PC) ── */
export async function openBox() {
  await say([`${G.s.name}의 PC에 접속했다.`, '포켓몬 보관함을 열었다.']);
  await panel('포켓몬 보관함', (body, api) => {
    const draw = () => {
      body.innerHTML = '';
      body.append(el('div', { class: 'sub' }, '파티 포켓몬을 누르면 보관함으로 옮겨요. 보관함 포켓몬을 누르면 파티로 옮기거나 자연으로 풀어줄 수 있어요. (파티는 1~6마리)'));
      body.append(el('h3', {}, `파티 (${G.s.party.length}/6)`));
      const l1 = el('div', { class: 'list' }); body.append(l1);
      body.append(el('h3', {}, `보관함 (${G.s.box.length})`));
      const l2 = el('div', { class: 'list' }); body.append(l2);
      const rows = [
        ...G.s.party.map((m, i) => ({ value: ['p', i], node: monRow(m) })),
        ...G.s.box.map((m, i) => ({ value: ['b', i], node: monRow(m) })),
      ];
      rows.forEach((r, i) => (i < G.s.party.length ? l1 : l2).append(r.node));
      api.onKey(listNav(el('div'), rows, async (v) => {
        if (v[0] === 'p') { if (G.s.party.length <= 1) { toast('파티에 한 마리는 있어야 해요!'); return; } G.s.box.push(...G.s.party.splice(v[1], 1)); }
        else {
          // 보관함 포켓몬: 파티로 / 풀어주기 (같은 포켓몬이 쌓일 때 정리용. 파티 포켓몬은 풀어줄 수 없다 — 먼저 보관함으로)
          const m = G.s.box[v[1]]; if (!m) return;
          const name = sp(m.sp).name;
          const act = await choose([{ label: '파티로 데려가기', value: 'take' }, { label: '자연으로 풀어주기', value: 'free' }, { label: '취소', value: null }], { cancel: null });
          if (act === 'take') { if (G.s.party.length >= 6) { toast('파티가 꽉 찼어요!'); return; } G.s.party.push(...G.s.box.splice(v[1], 1)); }
          else if (act === 'free') {
            if (!(await ask(`Lv${m.lv} ${josa(name, '을/를')} 자연으로 풀어줄까요? 한 번 보내면 다시 만날 수 없어요.`, { who: '오박사', face: 'oak' }))) return;
            G.s.box.splice(v[1], 1);
            save(); sfx('select');
            await say([`${josa(name, '은/는')} 손을 흔들며 풀숲으로 돌아갔다. 잘 가!`, '(도감 기록은 그대로 남아 있어요)'], { who: '오박사', face: 'oak' });
          } else return;
        }
        sfx('select'); draw();
      }));
      // listNav 가 임시 div 에 붙였으니 다시 원래 목록에 붙인다
      rows.forEach((r, i) => (i < G.s.party.length ? l1 : l2).append(r.node));
    };
    draw();
  });
  save();
}

/* ── 공부 기록 ── */
export async function reportScreen() {
  const r = report();
  await panel('📒 공부 기록', (body) => {
    body.append(el('div', { class: 'report' },
      el('div', { class: 'kpi' },
        el('div', {}, el('b', {}, r.total), '푼 문제'), el('div', {}, el('b', {}, r.acc + '%'), '처음에 맞힌 비율'),
        el('div', {}, el('b', {}, r.best), '최고 연속 정답'), el('div', {}, el('b', {}, r.retryOk), '다시 풀어서 맞힘'),
        el('div', {}, el('b', {}, caughtN()), '잡은 포켓몬')),
      el('p', { class: 'sub', style: { display: 'flex', gap: '1em', flexWrap: 'wrap', alignItems: 'center' } },
        el('span', {}, el('span', { class: 'dot m', style: { display: 'inline-block', width: '.8em', height: '.8em', borderRadius: '50%', background: '#2fae5b', marginRight: '.3em' } }), '익힘'),
        el('span', {}, el('span', { style: { display: 'inline-block', width: '.8em', height: '.8em', borderRadius: '50%', background: '#f2b705', marginRight: '.3em' } }), '복습이 필요해요'),
        el('span', {}, el('span', { style: { display: 'inline-block', width: '.8em', height: '.8em', borderRadius: '50%', background: '#cfd6e6', marginRight: '.3em' } }), '아직')),
      r.focus ? el('div', { class: 'focusline' }, `🎯 지금 집중 중: ${r.focus.t} (최근 ${r.focus.n}문제 중 ${r.focus.ok}개 맞힘) — 같은 문제가 아니라 이 가족의 여러 문제를 더 풀어요`) : null,
      el('div', { class: 'sub setline' }, '⚙ 설정 — ', SUBJECTS.map((k) => setLine(k, r)).join(' / ')),
      el('h3', {}, `수학 — 지금 배우는 곳: ${r.math[r.fMath].t}`), ...skillRows(r.math, r.fMath),
      el('h3', {}, `과학 — 지금 배우는 곳: ${r.sci[r.fSci].t}`), ...skillRows(r.sci, r.fSci),
      r.think.some((x) => x.n) ? el('h3', {}, '🧩 사고력 문제') : null, ...skillRows(r.think.filter((x) => x.n), -1)));
  });
}

/* ── ⚙ 설정 (어른용): 과목별 난이도 ──
 * 병석님: "설정으로 난이도 과목별 난이도 정도 되게 해 줘. 가끔 운 좋게 잘 찍으니 너무 가 버리는 경우가 있어서".
 *  📌 이 학년에서 멈추기(위로 안 올라감) · 🔁 이 학년부터 다시(시작점을 낮추고 잘하면 다시 올라감) · 🐢 올라가는 속도
 *  설정은 G.s.settings — 슬롯(아이)마다 따로 저장된다. */
const SUBJ_KO = { math: '수학', sci: '과학', hum: '인문', art: '예체능', job: '직업' };
const gradeLabel = (g) => (GRADES.find((x) => x.g === g) || {}).label || `${g}단계`;
function setLine(subj, r) {
  const s = settings()[subj];
  const now = r[subj] && r.front && r.ready[subj] ? r[subj][r.front[subj]] : null;
  const where = s.mode === 'fixed' ? `${gradeLabel(s.g)}에서 멈춤` : `자동${now ? ` (지금: ${now.t})` : ''}`;
  return `${SUBJ_KO[subj]}: ${where} · ${SPEEDS[s.speed]}`;
}
/** 오박사 말 한 줄 + 고르기 (말 상자는 고른 뒤 닫힌다) */
async function pickWith(line, items, opts = {}) {
  const box = await say([line], { keep: true, who: '오박사', face: 'oak' });
  const v = await choose(items, { cancel: null, ...opts });
  box.remove();
  return v;
}
/** 어른 확인: 두 자리 × 두 자리 곱셈 (아이가 혼자 난이도를 바꾸지 않게) */
async function parentCheck() {
  const a = 13 + Math.floor(Math.random() * 27), b = 12 + Math.floor(Math.random() * 18), p = a * b;
  const wrong = [...new Set([p + 10, p - 10, p + a, p - b, p + b])].filter((x) => x !== p && x > 0).slice(0, 3);
  const v = await pickWith(`어른 확인이 필요해요. ${a} × ${b} = ?`, shuffle([p, ...wrong]).map((n) => ({ label: String(n), value: n })));
  if (v === p) return true;
  if (v != null) await say(['어른에게 부탁해 보세요! 🙂'], { who: '오박사', face: 'oak' });
  return false;
}
/** 🔤 영어로 공부하기: 기기 설정이라 세이브에는 적지 않는다 (i18n.js) */
export async function langScreen() {
  const now = lang();
  const v = await pickWith('🔤 수학·과학 문제를 어느 말로 풀까요? 문제 창의 단추로 언제든 바꿔 볼 수 있어요.', [
    { label: `${now === 'ko' ? '✔ ' : ''}한국어로`, value: 'ko' },
    { label: `${now === 'ms' ? '✔ ' : ''}수학·과학 문제만 영어로`, value: 'ms' },
    { label: '↩ 뒤로', value: null },
  ]);
  if (v == null || v === now) return;
  if (v === 'ms' && !(await loadEn())) { toast('영어 문제를 내려받지 못했어요. 인터넷을 확인하고 다시 해 주세요.', 2600); return; }
  setLang(v);
  toast(v === 'ms' ? '이제 수학·과학 문제가 영어로 나와요 🔤' : '이제 모든 문제가 한국어로 나와요', 2200);
}
export async function settingsScreen() {
  if (!(await parentCheck())) return;
  for (;;) {
    const r = report();
    const v = await pickWith('⚙ 과목별 난이도예요. 바꿀 과목을 골라 주세요.', [
      ...SUBJECTS.map((k) => ({ label: setLine(k, r), value: k })),
      { label: '✖ 닫기', value: null },
    ]);
    if (v == null) break;
    await subjectSettings(v);
    save();
  }
}
async function subjectSettings(subj) {
  const s = settings()[subj];
  const v = await pickWith(`${SUBJ_KO[subj]}을 어떻게 할까요?`, [ // 수학·과학·인문·예체능·직업 모두 받침 → '을'
    { label: '📌 이 학년에서 멈추기 (그 위로 안 올라가요)', value: 'fix' },
    { label: '🔁 이 학년부터 다시 (잘하면 다시 올라가요)', value: 'restart' },
    s.mode === 'fixed' ? { label: '📈 멈춤 풀기 (자동으로 올라가요)', value: 'auto' } : null,
    { label: `🐢 올라가는 속도 (지금: ${SPEEDS[s.speed]})`, value: 'speed' },
    { label: '↩ 뒤로', value: null },
  ].filter(Boolean));
  if (v === 'fix' || v === 'restart') {
    const g = await pickWith(v === 'fix' ? '어느 학년에서 멈출까요?' : '어느 학년부터 다시 할까요?',
      [...GRADES.map((x) => ({ label: x.label, value: x.g })), { label: '↩ 뒤로', value: null }],
      { style: { maxHeight: '55vh', overflowY: 'auto' } });
    if (g == null) return;
    if (v === 'fix') { s.mode = 'fixed'; s.g = g; toast(`${SUBJ_KO[subj]}: ${gradeLabel(g)}에서 멈춰요 📌`, 2200); }
    else { restartAt(subj, g); s.mode = 'auto'; s.g = null; toast(`${SUBJ_KO[subj]}: ${gradeLabel(g)}부터 다시 시작해요 🔁`, 2200); }
  } else if (v === 'auto') {
    s.mode = 'auto'; s.g = null; toast(`${SUBJ_KO[subj]}: 다시 자동으로 올라가요 📈`, 2000);
  } else if (v === 'speed') {
    const sp = await pickWith('얼마나 빨리 올라갈까요?', [
      { label: '🐢 천천히 — 최근 6문제 중 5개 + 3연속 정답', value: 'slow' },
      { label: '🚶 보통 — 최근 5문제 중 4개 + 2연속 (+ 원리 1개)', value: 'normal' },
      { label: '🐇 빠르게 — 최근 4문제 중 3개, 잘하면 건너뛰기', value: 'fast' },
      { label: '↩ 뒤로', value: null },
    ]);
    if (sp) { s.speed = sp; toast(`${SUBJ_KO[subj]}: ${SPEEDS[sp]} 올라가요`, 2000); }
  }
}
function skillRows(rows, f) {
  const placed = rows.filter((x) => x.placed && !x.n).length;
  const head = placed ? [el('div', { class: 'skillrow' }, el('span', { class: 'dot m' }), el('span', { class: 'grow' }, `자격 시험으로 이미 아는 주제 ${placed}개`))] : [];
  return head.concat(rows.filter((x, i) => !(x.placed && !x.n) && (i <= f + 2 || x.n > 0)).map((x) => el('div', { class: 'skillrow', style: x.i === f ? { outline: '2px solid #3b6cd4' } : {} },
    el('span', { class: 'dot ' + (x.weak ? 'w' : x.mastered ? 'm' : '') }),
    el('span', { class: 'grow' }, x.t, x.placed ? ' (시험으로 확인)' : ''),
    el('span', { class: 'sub' }, x.n ? `${x.ok}/${x.n}` : ''))));
}
async function cardScreen() {
  const h = Math.floor((G.s.playMs || 0) / 3600000), mi = Math.floor(((G.s.playMs || 0) % 3600000) / 60000);
  await panel('트레이너 카드', (body) => {
    body.append(el('div', { class: 'report' }, el('div', { class: 'kpi' },
      el('div', {}, el('b', {}, G.s.name), '이름'), el('div', {}, el('b', {}, `${G.s.money}원`), '돈'),
      el('div', {}, el('b', {}, caughtN()), '도감'), el('div', {}, el('b', {}, `${h}시간 ${mi}분`), '플레이 시간'),
      el('div', {}, el('b', {}, G.s.badges.length ? '🪨 회색배지' : '없음'), '배지'))));
  });
}

/* ── 학교 연습 문제 ── */
import { moveQuiz } from './learn/quiz.js';
import { PRACTICE_REWARD, newLesson } from './learn/tutor.js';
/** 🧩 메뉴에서 바로 푸는 사고력 문제 3개 (그림이 있는 논술형). 상금은 학교 연습과 같다 */
async function thinkTime() {
  if (await ask(`🧩 그림을 보며 생각하는 사고력 문제 3개! 한 문제 맞힐 때마다 ${PRACTICE_REWARD}원. 풀어 볼래?`, { who: '오박사', face: 'oak' })) await practice(3, true);
}
export async function practice(n, think = false) {
  let ok = 0;
  const lesson = think ? null : newLesson(); // 연습 문제도 한 주제로: 원리 → 계산 → 응용 (사고력은 매번 다른 종류)
  for (let i = 0; i < n; i++) {
    const r = await moveQuiz({ monName: think ? '사고력' : '연습', moveName: `${i + 1}번 문제`, moveType: null, lesson, think });
    if (r.hit) ok++;
  }
  const prize = ok * PRACTICE_REWARD;
  G.s.money += prize;
  if (ok) sfx('item');
  await say([
    `${n}문제 중 ${ok}문제를 처음에 맞혔어!`,
    ok ? `상금 ${prize}원을 받았다!` : '괜찮아, 틀린 문제에서 배운 게 제일 커!',
  ], think ? { who: '오박사', face: 'oak' } : { who: '선생님', face: 'coolf' });
  save();
}

/* ── 1차 완료 ── */
export async function chapterEnd(n = 1, custom = null) { // custom: 배지가 없는 판(5판 등)의 축하 문구
  const r = report();
  // 판마다 딴 배지와 다음 모험 (3판에서 '블루배지'라고 잘못 나오던 것 수정)
  const BADGE = { 1: '회색배지', 2: '블루배지', 3: '오렌지배지', 4: '무지개배지', 5: '핑크배지', 6: '골드배지', 7: '진홍배지', 8: '그린배지' };
  const NEXT = {
    1: '다음 모험은 회색시티 동쪽 3번도로에서 시작이야. 달맞이산을 지나 블루시티로 가 보자!',
    2: '다음 모험은 블루시티 북쪽 너겟 브릿지! 이수재 박사님을 만나러 가자.',
    3: '다음 모험은 갈색시티 항구! 상트앙느호에 타 보자.',
    4: '다음 모험은 무지개시티 게임코너 아래에 숨은 로켓단 아지트야!',
  };
  const msg = custom || [`축하해! 🎉 ${BADGE[n] || '배지'}를 땄구나!`, NEXT[n] || `${n}판 모험을 모두 마쳤어!`, '그동안 도감을 채우고, 문제를 더 풀어서 포켓몬을 키워 보자!'];
  await say(msg, { who: '오박사', face: 'oak' });
  await panel(`🏅 ${n}판 모험 완료!`, (body) => {
    body.append(el('div', { class: 'report' },
      el('div', { class: 'kpi' },
        el('div', {}, el('b', {}, r.total), '푼 문제'), el('div', {}, el('b', {}, r.acc + '%'), '처음에 맞힌 비율'),
        el('div', {}, el('b', {}, r.best), '최고 연속 정답'), el('div', {}, el('b', {}, caughtN() + '/151'), '도감'),
        el('div', {}, el('b', {}, r.math.filter((x) => x.mastered && !x.placed).length + r.sci.filter((x) => x.mastered && !x.placed).length), '새로 익힌 주제')),
      el('p', {}, '계속 여기저기 돌아다니며 포켓몬을 잡고 문제를 풀 수 있어요. 기록은 자동으로 저장돼요.')));
  });
}

/* ── 엔딩: 명예의 전당 + 공부 성적표 + 만든 사람 (9판) ── */
export async function endingScreen() {
  const r = report();
  const ms = G.s.playMs || 0, h = Math.floor(ms / 3600000), mi = Math.floor((ms % 3600000) / 60000);
  const subj = SUBJECTS.filter((k) => (r[k] || []).some((x) => x.n > 0)).map((k) => {
    const rows = r[k], got = rows.filter((x) => x.mastered).length, now = rows[r.front[k]];
    return el('div', { class: 'row' }, el('div', { class: 'grow' },
      el('div', { class: 'jua' }, `${SUBJ_KO[k]} — 익힌 단원 ${got} / ${rows.length}`),
      el('div', { class: 'sub' }, now ? `지금 배우는 곳: ${now.t}` : '')));
  });
  await panel('🏆 명예의 전당', (body) => {
    body.append(el('div', { class: 'report' },
      el('div', { class: 'jua', style: { fontSize: '1.2em', textAlign: 'center', margin: '.3em 0 .6em' } }, `${G.s.name}, 포켓몬 리그 챔피언이 된 걸 축하해! 🎉`),
      el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '.6em' } },
        ...G.s.party.map((m) => el('div', { style: { textAlign: 'center' } },
          el('img', { src: monArt(m.sp), alt: '', style: { width: '5em', height: '5em', objectFit: 'contain' } }),
          el('div', { class: 'sub' }, `${sp(m.sp).name} Lv${m.lv}`)))),
      el('h3', {}, '📒 공부 성적표'),
      el('div', { class: 'kpi' },
        el('div', {}, el('b', {}, r.total), '푼 문제'), el('div', {}, el('b', {}, r.acc + '%'), '처음에 맞힌 비율'),
        el('div', {}, el('b', {}, r.best), '최고 연속 정답'), el('div', {}, el('b', {}, caughtN() + '/151'), '도감'),
        el('div', {}, el('b', {}, `${h}시간 ${mi}분`), '모험한 시간')),
      ...subj,
      el('h3', {}, '🎬 만든 사람'),
      el('p', {}, '기획·감독: 아빠 · 문제·강의·지도 만들기: 오박사 연구소 · 원작: 포켓몬스터 레드 (집에서 공부용으로만)'),
      el('p', { class: 'sub' }, '틀린 문제에서 배운 것이 진짜 실력이야. 앞으로도 궁금한 건 끝까지 물어보는 트레이너가 되렴! — 오박사')));
  });
}
