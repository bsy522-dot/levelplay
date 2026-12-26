// 낱말·문장: 마을 물건에 이름표를 붙이고, 말 조각으로 문장을 짓고, 띄어 쓸 곳을 손으로 짚고, 헷갈리는 맞춤법을 까닭과 함께 고른다
import { WORDS, SENT, SPACE, SPELL } from './data.js';
import { $, IC, shuffle, mixAns, dragger, fly, later } from './ui.js';
import { pp, jo } from './han.js';
let A, lv = 0, list = [], idx = 0, st = {}, busy = 0, labs = [];
const LV = [
  { n: '이름표 붙이기', why: '평상 위 물건에 맞는 이름표를 끌어다 붙여요', k: [] },
  { n: '문장 만들기', why: '말 조각을 차례대로 놓아 한 문장을 지어요', k: SENT.map(q => 'm1:' + q.s) },
  { n: '띄어쓰기', why: '어디를 띄어야 뜻이 바르게 전해질까요?', k: SPACE.map(q => 'm2:' + q.a) },
  { n: '맞춤법', why: '돼/되, 며칠, 할게처럼 어른도 헷갈리는 말', k: SPELL.map(q => 'm3:' + q[1]) }
];
const M = { name: '낱말·문장', why: '낱말을 바르게 쓰고 알맞게 띄어야 내 생각이 틀림없이 전해져요.', view: 'table', init: a => A = a };
M.levels = () => { M.stop(); A.W.view('table'); A.levels(M, LV, i => M.start(A, i), A.hot('mal', 4)); };
M.lvName = l => LV[l]?.n;
M.start = (a, l, i = 0) => { A = a; M.stop(); lv = l; idx = i || 0; A.top('낱말·문장', LV[l].n); A.W.view(l == 0 ? 'tags' : 'table'); const rs = A.take(); [tags, sent, space, spell][l](rs?.it || null, rs?.s || {}); }; // 이어 하기: 그 판의 문제 목록
const back = (it, L, f) => { if (!it) return null; const o = it.map(x => L.find(q => f(q) == x)); if (!o.length || o.some(q => !q)) throw Error('없는 문제'); return o; };
M.tick = dt => st.tick?.(dt);
M.resize = () => st.resize?.();
M.stop = () => { labs.forEach(e => e.remove()); labs = []; if (st.tags && A) { A.W.clearTable(); A.P.made.slice(-7).forEach(w => A.W.place(w, null, 1)); } st = {}; busy = 0; A?.hand.hide(); }; // 이름표 물건을 치우고 내가 지은 물건을 평상에 되돌려 놓는다
M.next = () => st.next?.();
const left = box => [...($(box)?.children || [])].filter(e => !e.classList.contains('gone'));
const nxt = (n, fin) => { busy = 0; idx++; if (idx >= n) { idx = n - 1; fin(); } else st.load(); };
const endLv = msg => { const ks = LV[lv].k, s = ks.length ? Math.max(1, Math.round(ks.reduce((a, k) => a + A.stars(k), 0) / ks.length)) : 3; A.finish(Math.max(1, s), msg, lv < 3 ? () => M.start(A, lv + 1) : null, () => M.start(A, lv)); };
// 3D 물건 위에 이름표를 띄운다(매 장면 자리 맞춤)
const lab = (q, t, cls = '') => { const e = document.createElement('div'); e.className = 'lab ' + cls; e.textContent = t; document.body.append(e); labs.push(e); e._q = q; return e; };
const placeLabs = () => { for (const e of labs) { const q = e._q; if (!q?.o?.parent) { e.style.display = 'none'; continue; } const p = q.o.position.clone(); p.y += .42; const s = A.W.screen(p), r = A.W.rect; e.style.display = s.y < r.y + 50 || s.y > r.y + r.h ? 'none' : ''; e.style.left = s.x + 'px'; e.style.top = s.y + 'px'; } };

/* ---------- 1. 이름표 붙이기 ---------- */
function tags(it) {
  const all = [...WORDS[0], ...WORDS[1]], pool = back(it, all, w => w) || shuffle(all); if (pool.length < 12) throw Error('물건이 모자람'); list = [0, 1, 2]; idx = Math.min(idx, 2); let miss = 0;
  A.panel(`<div class="ask"><div class="q" id="mq">물건을 보고 이름표를 끌어다 붙여요</div><button class="ib" id="msay" aria-label="듣기">${IC.ear}</button></div><div class="tray big" id="mt" style="flex:1;align-content:center;gap:12px"></div>`, .38);
  let ws = [], done = 0;
  function load() {
    ws = pool.slice(idx * 4, idx * 4 + 4); done = 0; miss = 0; labs.forEach(e => e.remove()); labs = []; A.W.setTable(ws, [7, 8, 9, 10]); A.cur('mal', 0, idx, pool.slice(0, 12));
    $('mt').innerHTML = shuffle(ws).map(w => `<div class="tag" data-w="${w}">${w}</div>`).join('');
    for (const e of $('mt').children) dragger(e, { pick: () => A.voice.say(e.dataset.w), drop: (x, y) => drop(e.dataset.w, x, y), tap: () => { const q = A.W.table.find(q => q.w == e.dataset.w && !q.tagged); if (!q || busy) return; const p = q.o.position.clone(); p.y += .15; const s = A.W.screen(p); fly(e, s.x, s.y, (x, y) => drop(e.dataset.w, x, y)); } });
    A.say(idx ? '다음 물건들이에요.' : '이름표를 끌어서 물건 위에 놓아요.');
    if (!idx) later(() => { const t = $('mt')?.firstElementChild, q = A.W.table.find(q => q.w == t?.dataset.w); if (!t || !q) return; const a = t.getBoundingClientRect(), s = A.W.screen(q.o.position); A.hand.path([[a.left + a.width / 2, a.top + a.height / 2], [s.x, s.y]], 1.4); later(() => A.hand.hide(), 4300); }, 900);
  }
  function drop(w, x, y) {
    let b = null, bd = 1e9; for (const q of A.W.table) { if (q.tagged) continue; const p = q.o.position.clone(); p.y += .15; const s = A.W.screen(p), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; b = q; } }
    if (!b || bd > 90) { A.say('이름표를 물건 가까이에 놓아요.'); return false; }
    if (b.w != w) { miss++; A.miss(); A.snd.bad(); A.say(`그건 ‘${b.w}’${pp(b.w, '이에요/예요')}. ‘${w}’${pp(w, '을/를')} 찾아봐요.`, `그건 ${jo(b.w, '이에요/예요')}`); lab(b, b.w, 'no'); const e = labs.at(-1); e.style.background = '#fde3da'; later(() => { e.remove(); labs = labs.filter(q => q != e); }, 1200); return false; }
    b.tagged = 1; lab(b, w); A.good([x, y - 46], miss ? 1 : 2); A.snd.done(); A.voice.say(w); A.done('m0:' + w, miss ? 2 : 3); done++;
    if (done >= ws.length) { busy = 1; if (idx + 1 < 3) A.cur('mal', 0, idx + 1, pool.slice(0, 12)); A.W.cheer(); A.say('이름표를 다 붙였어요!'); later(() => nxt(3, () => endLv('물건 열두 개에 이름표를 붙였어요!')), 1600); }
    return true;
  }
  $('msay').onclick = () => A.voice.say([...$('mt').children].filter(e => !e.classList.contains('gone')).map(e => e.dataset.w).join(', '));
  st = { tags: 1, load, tick: placeLabs, next: () => { const t = !busy && left('mt')[0]; return t ? { el: t, lab: '끌거나 톡', k: 'tag' } : null; } }; load();
}

/* ---------- 2. 문장 만들기 ---------- */
function sent(it) {
  list = back(it, SENT, q => q.s) || shuffle(SENT).slice(0, 5); idx = Math.min(idx, list.length - 1); let have = [], miss = 0;
  A.panel(`<div class="ask"><div class="q" id="mq">말 조각을 차례대로 문장 줄에 놓아요</div><button class="ib" id="msay" aria-label="듣기">${IC.ear}</button></div><div id="ml" style="min-height:62px;border-radius:14px;background:#fffaf0;box-shadow:inset 0 0 0 2px #e2a32c;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px"></div><div class="tray" id="mt" style="flex:1;align-content:center;gap:10px"></div>`, .44);
  const ws = () => list[idx].s.split(' ');
  function line() { const w = ws(); $('ml').innerHTML = w.map((x, i) => i < have.length ? `<span class="tag" style="padding-left:14px">${x}</span>` : `<span style="min-width:64px;height:46px;border-radius:10px;border:2px dashed #e6d8bd"></span>`).join(''); }
  function load() {
    const q = list[idx]; have = []; miss = 0; A.W.setTable(q.o); A.cur('mal', 1, idx, list.map(q => q.s)); line(); A.say('말 조각을 차례대로 놓아 문장을 만들어요.');
    $('mt').innerHTML = mixAns(ws()[0], ws().slice(1)).map(w => `<div class="tag" data-w="${w}">${w}</div>`).join('');
    for (const e of $('mt').children) dragger(e, { pick: () => A.voice.say(e.dataset.w.replace('.', '')), drop: (x, y) => drop(e.dataset.w, x, y), tap: () => { if (busy) return; const r = $('ml').getBoundingClientRect(); fly(e, r.left + r.width / 2, r.top + r.height / 2, (x, y) => drop(e.dataset.w, x, y)); } });
  }
  function drop(w, x, y) {
    const r = $('ml').getBoundingClientRect(); if (y < r.top - 50 || y > r.bottom + 50) { A.say('문장 줄(노란 칸) 위에 놓아요.'); return false; }
    const all = ws(), want = all[have.length];
    if (w != want) { miss++; A.miss(); A.snd.bad(); const at = all.indexOf(w); A.say(at == all.length - 1 ? '이 말은 문장의 끝에 와요. 마침표(.)가 있지요?' : have.length == 0 ? `먼저 ‘누가’에 해당하는 말부터 놓아요.` : `‘${have.at(-1)}’ 다음에 올 말을 찾아봐요.`); return false; }
    have.push(w); A.snd.put(); A.good($('ml')); line();
    if (have.length == all.length) { busy = 1; A.done('m1:' + list[idx].s, miss ? 2 : 3); if (idx + 1 < list.length) A.cur('mal', 1, idx + 1, list.map(q => q.s)); A.W.cheer(); A.snd.done(); A.say(list[idx].s); later(() => nxt(list.length, () => endLv('문장 다섯 개를 지었어요!')), 2600); }
    return true;
  }
  $('msay').onclick = () => A.voice.say(list[idx].s);
  st = { load, next: () => { const want = ws()[have.length], t = !busy && left('mt').find(e => e.dataset.w == want); return t ? { el: t, lab: '끌거나 톡', k: 'tag' } : null; } }; load();
}

/* ---------- 3. 띄어쓰기: 글자 사이를 짚어 띄우기 ---------- */
function space(it) {
  list = back(it, SPACE, q => q.a) || mixAns(SPACE[0], shuffle(SPACE.slice(1)).slice(0, 4)); idx = Math.min(idx, list.length - 1); let gap = new Set(), tries = 0;
  A.panel(`<div class="ask"><div class="q" id="mq">띄어 쓸 곳을 눌러요</div><button class="ib" id="msay" aria-label="듣기">${IC.ear}</button></div><div id="mx" style="flex:1;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;row-gap:10px"></div><div class="why" id="mwhy" style="display:none"></div><div class="bs"><button class="bt o" id="mre">${IC.again}처음대로</button><button class="bt g" id="mok">${IC.ok}다 띄었어요</button></div>`, .5);
  const ans = () => { const s = list[idx].a, g = new Set(); let n = 0; for (const c of s) { if (c == ' ') g.add(n); else n++; } return g; }, txt = () => list[idx].a.replace(/ /g, '');
  function draw(mark) {
    const t = [...txt()], A2 = ans(); let h = '';
    t.forEach((c, i) => { h += `<span class="bb" style="font-size:30px;width:34px;height:52px;display:grid;place-items:center;background:var(--p2);border-radius:9px">${c}</span>`; if (i < t.length - 1) { const on = gap.has(i + 1), bad = mark && on != A2.has(i + 1); h += `<button data-g="${i + 1}" aria-label="띄우기" style="width:${on ? 26 : 14}px;height:52px;margin:0 -8px;position:relative;z-index:1;padding:0 8px;box-sizing:content-box"><span style="display:block;width:100%;height:100%;border-radius:6px;background:${bad ? (on ? '#f3b3a3' : '#cf4a2e') : on ? '#a9cbe4' : 'transparent'};${on || bad ? '' : 'border-left:2px dotted #d9cbb5;width:2px;margin:auto'}"></span></button>`; } });
    $('mx').innerHTML = h;
  }
  $('mx').onclick = e => { const b = e.target.closest('[data-g]'); if (!b || busy) return; const g = +b.dataset.g; gap.has(g) ? gap.delete(g) : gap.add(g); A.snd.tick(); $('mwhy').style.display = 'none'; draw(); };
  $('mre').onclick = () => { if (busy) return; gap.clear(); draw(); };
  $('mok').onclick = () => {
    if (busy) return; const A2 = ans(), q = list[idx], ok = [...A2].every(g => gap.has(g)) && [...gap].every(g => A2.has(g));
    if (ok) { busy = 1; A.ev('space', { once: !tries && !A.helped('sp' + idx) }); if (idx + 1 < list.length) A.cur('mal', 2, idx + 1, list.map(q => q.a)); A.good($('mok'), tries ? 1 : 2); A.snd.done(); A.W.cheer(); A.done('m2:' + q.a, tries ? 2 : 3); $('mwhy').style.display = ''; $('mwhy').innerHTML = `<b>${q.a}</b><br>${q.why}`; A.voice.say(q.a); later(() => { $('mok').innerHTML = `${IC.next}${idx + 1 >= list.length ? '다 했어요' : '다음'}`; busy = 2; }, 500); return; }
    tries++; A.miss(); A.snd.bad(); draw(1); let mine = ''; const t = [...txt()]; t.forEach((c, i) => { if (i && gap.has(i)) mine += ' '; mine += c; });
    $('mwhy').style.display = ''; $('mwhy').innerHTML = q.fun && mine == q.fun ? `이렇게 띄우면 <b>‘${mine}’</b> — 뜻이 달라져요! ${q.why}` : `빨간 곳을 다시 봐요. 진한 빨강은 띄어야 할 곳, 연한 빨강은 붙여야 할 곳이에요.${tries > 1 ? `<br>${q.why}` : ''}`;
    A.say(q.fun && mine == q.fun ? '뜻이 달라져요! 다시 띄어 봐요.' : '빨간 곳을 다시 봐요.');
  };
  const go = $('mok').onclick; $('mok').onclick = () => busy == 2 ? (($('mok').innerHTML = `${IC.ok}다 띄었어요`), nxt(list.length, () => endLv('띄어쓰기를 바르게 했어요!'))) : go();
  function load() { gap = new Set(); tries = 0; busy = 0; $('mwhy').style.display = 'none'; A.cur('mal', 2, idx, list.map(q => q.a)); draw(); A.say(idx ? '어디를 띄어 쓸까요?' : '글자 사이를 눌러 띄어 쓸 곳을 정해요. 다 띄었으면 아래 단추를 눌러요.'); if (!idx) later(() => { const b = $('mx')?.querySelector('[data-g]'); if (!b) return; const r = b.getBoundingClientRect(); A.hand.tap(r.left + r.width / 2, r.top + r.height / 2); later(() => A.hand.hide(), 2500); }, 900); }
  $('msay').onclick = () => A.voice.say(list[idx].a);
  // 길잡이: 아직 틀린 틈(가만히 있으면) → 다 맞으면 '다 띄었어요' → '다음'
  st = { load, next: () => { if (busy == 1) return null; const m = $('mok'); if (busy == 2) return { el: m, lab: '다음', k: 'next' }; const A2 = ans(), b = [...$('mx').querySelectorAll('[data-g]')].find(e => gap.has(+e.dataset.g) != A2.has(+e.dataset.g)); return b ? { el: b, lab: gap.has(+b.dataset.g) ? '붙여요' : '띄어요', wait: 4, g: 'sp' + idx } : { el: m, lab: '다 띄었어요', k: 'ok' }; } }; load();
}

/* ---------- 4. 맞춤법: 둘 중 바른 말 고르고 까닭 보기 ---------- */
function spell(it, s0) {
  list = back(it, SPELL, q => q[1]) || shuffle(SPELL).slice(0, 8); idx = Math.min(idx, list.length - 1); let good = it && s0.g >= 0 && s0.g <= idx ? s0.g : 0; // 한 번에 맞힌 수(맞춤법 박사 미션)
  A.panel(`<div class="ask"><div class="q" id="mq">바르게 쓴 말을 골라요</div><button class="ib" id="msay" aria-label="듣기">${IC.ear}</button></div><div id="mx" class="bb" style="flex:1;min-height:0;display:grid;place-items:center;text-align:center;font-size:24px;line-height:1.5;padding:0 6px"></div><div class="opt" id="mo" style="grid-template-columns:1fr 1fr"></div><div class="why" id="mwhy" style="display:none"></div>`, .5);
  let miss = 0;
  const show = (fill, col) => { const q = list[idx]; $('mx').innerHTML = `<span>${q[0]}<span style="display:inline-block;min-width:72px;border-bottom:3px solid ${col || 'var(--line)'};color:${col || 'var(--ink)'}">${fill || '&nbsp;'}</span>${q[3]}</span>`; };
  const mark = i => { A.cur('mal', 3, i, list.map(q => q[1])); A.step({ g: good }); };
  function load() { const q = list[idx]; miss = 0; busy = 0; mark(idx); show(); A.say(idx ? '어느 쪽이 바를까요?' : '빈칸에 들어갈 바른 말을 골라요. 고르면 까닭이 나와요.'); $('mwhy').style.display = 'none'; $('mo').innerHTML = mixAns(q[1], [q[2]]).map(w => `<button data-w="${w}">${w}</button>`).join(''); }
  $('mo').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.hasAttribute('data-n')) { nxt(list.length, () => { A.ev('spell', { ok: good, n: list.length }); endLv(`헷갈리는 맞춤법을 익혔어요! 한 번에 ${good}개`); }); return; }
    const q = list[idx], w = b.dataset.w;
    if (w == q[1]) { b.className = 'y'; if (!miss && !A.helped('sl' + idx)) good++; if (idx + 1 < list.length) mark(idx + 1); else A.step({ g: good }); A.good(b, miss ? 1 : 2); [...$('mo').children].forEach(x => x.disabled = true); show(q[1], 'var(--green)'); A.snd.done(); A.done('m3:' + q[1], miss ? 1 : 3); A.voice.say(q[0] + q[1] + q[3]); $('mwhy').style.display = ''; $('mwhy').innerHTML = `<b>${q[1]}</b> (○) &nbsp; <s style="color:var(--sub)">${q[2]}</s> (×)<br>${q[4]}`; later(() => { $('mo').innerHTML = `<button data-n style="background:var(--red);color:#fff;box-shadow:none;grid-column:span 2">${idx + 1 >= list.length ? '다 했어요' : '다음'}</button>`; }, 500); }
    else { miss++; A.miss(); b.className = 'n'; b.disabled = true; show(w, 'var(--red)'); A.snd.bad(); $('mwhy').style.display = ''; $('mwhy').innerHTML = q[4]; A.say('다시 생각해 봐요. 까닭을 읽어 보세요.'); }
  };
  $('msay').onclick = () => A.voice.say(list[idx][0] + list[idx][1] + list[idx][3]);
  st = { load, next: () => { const n = $('mo').querySelector('[data-n]'); if (n) return { el: n, lab: '다음', k: 'next' }; const b = [...$('mo').children].find(x => x.dataset.w == list[idx][1] && !x.disabled); return b ? { el: b, lab: '이것', wait: 4, g: 'sl' + idx } : null; } }; load();
}
M.g = { get list() { return list; }, get idx() { return idx; }, get lv() { return lv; }, get busy() { return busy; }, get labs() { return labs.length; } };
export default M;
