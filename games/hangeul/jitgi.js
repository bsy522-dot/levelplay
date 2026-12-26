// 글자 짓기: 첫소리·가운뎃소리·끝소리 조각을 손으로 끌어 글자 틀에 넣으면 글자가 모이고, 낱말이 되면 그 물건이 평상 위에 나타난다
import { WORDS } from './data.js';
import { split, join, VCLASS, VPART, JPART, nameOf, isVow, pp, jo } from './han.js';
import { $, IC, shuffle, dragger, fly, later } from './ui.js';
let A, pend = null, lv = 0, list = [], idx = 0, si = 0, word = '', parts = null, got = null, miss = 0, busy = 0, F = 200, swap = null, slip = 0;
const LV = [
  { n: '조각 맞추기', why: '받침 없는 낱말. 흐린 글자 위에 조각을 놓아요', it: () => shuffle(WORDS[0]).slice(0, 6) },
  { n: '받침 있는 낱말', why: '곰, 별, 우산처럼 아래에 받침이 있는 글자', it: () => shuffle(WORDS[1]).slice(0, 8) },
  { n: '받침 바꾸기', why: '공 → 곰, 달 → 닭. 받침 하나로 뜻이 바뀌어요', it: () => shuffle(WORDS[2]) },
  { n: '어려운 글자', why: 'ㅘ ㅢ ㅟ 같은 겹모음, ㄺ 같은 겹받침', it: () => shuffle(WORDS[3]) }
];
const SIM = { ㄱ: 'ㅋㄲㄴ', ㄴ: 'ㄷㄹㅁ', ㄷ: 'ㅌㄴㄹ', ㄹ: 'ㄷㄴㅌ', ㅁ: 'ㅂㅇㄴ', ㅂ: 'ㅍㅁㅃ', ㅅ: 'ㅈㅊㅆ', ㅇ: 'ㅎㅁㄴ', ㅈ: 'ㅊㅅㅉ', ㅊ: 'ㅈㅅㅎ', ㅋ: 'ㄱㅌ', ㅌ: 'ㄷㅋㅍ', ㅍ: 'ㅂㅌ', ㅎ: 'ㅇㅊ', ㄲ: 'ㄱㅋ', ㄸ: 'ㄷㅌ', ㅃ: 'ㅂㅍ', ㅆ: 'ㅅㅈ', ㅉ: 'ㅈㅊ' }, VSIM = { ㅏ: 'ㅓㅑ', ㅓ: 'ㅏㅕ', ㅗ: 'ㅜㅛ', ㅜ: 'ㅗㅠ', ㅡ: 'ㅣㅜ', ㅣ: 'ㅡㅏ', ㅑ: 'ㅏㅕ', ㅕ: 'ㅓㅑ', ㅛ: 'ㅗㅠ', ㅠ: 'ㅜㅛ', ㅐ: 'ㅔㅏ', ㅔ: 'ㅐㅓ' };
const key = w => 'j:' + w;
const M = { name: '글자 짓기', why: '한글은 소리 조각(자음·모음)을 모아 한 글자를 지어요. 조각을 알면 처음 보는 글자도 읽을 수 있어요.', view: 'make', init: a => A = a };
M.levels = () => { A.W.view('make'); A.levels(M, LV.map((q, i) => ({ ...q, k: (i == 2 ? WORDS[2].map(p => p[1]) : WORDS[i]).map(key) })), i => M.start(A, i), A.hot('jitgi', 4)); };
M.lvName = l => LV[l]?.n;
M.start = (a, l, i = 0) => {
  A = a; lv = l; const rs = A.take(); pend = rs?.s || null; // 이어 하기: 그 판의 낱말 목록과 다 지은 글자 수
  list = A.tut?.it || (rs?.it ? rs.it.map(w => l == 2 ? w.split(',') : w) : LV[l].it()); if (!list.length || list.some(w => l == 2 ? !(w.length == 2 && w.every(x => split(x))) : ![...w].every(x => split(x)))) throw Error('낱말이 아님'); idx = Math.min(i || 0, list.length - 1); A.top('글자 짓기', LV[l].n); A.W.view('make');
  A.panel(`<div class="ask"><div class="bb" id="jch" style="min-width:58px;height:58px;border-radius:14px;background:var(--p2);display:grid;place-items:center;font-size:40px;padding:0 6px"></div><div class="q" id="jq"></div><button class="ib" id="jsay" aria-label="듣기">${IC.ear}</button><button class="ib" id="jhint" aria-label="도움">${IC.hint}</button></div>
  <div id="jw" style="display:flex;gap:6px;justify-content:center;flex:none"></div><div id="jf" style="flex:1;min-height:0;display:grid;place-items:center"><div id="jbox" style="position:relative;border-radius:16px;background:#fffaf0;box-shadow:inset 0 0 0 2px var(--line)"></div></div><div class="tray" id="jt"></div>`, .58);
  $('jsay').onclick = () => A.voice.say(word); $('jhint').onclick = hint; M.resize(); load();
};
M.resize = () => { const f = $('jf'); if (!f) return; const r = f.getBoundingClientRect(); F = Math.max(120, Math.min(r.width - 8, r.height - 4, 300)); const b = $('jbox'); b.style.width = b.style.height = F + 'px'; draw(); };
// 글자 틀의 칸: 모음 모양(세로·가로·섞임)과 받침 유무에 따라 자리가 달라진다
const BOX = (cls, j) => ({ V: { c: [.06, .08, .5, j ? .52 : .84], v: [.58, .08, .36, j ? .52 : .84], j: [.18, .64, .64, .3] }, H: { c: [.25, .04, .5, j ? .3 : .42], v: [.06, j ? .37 : .5, .88, j ? .22 : .4], j: [.25, .66, .5, .3] }, M: { c: [.06, .04, .46, j ? .3 : .4], v: [.56, .04, .38, j ? .58 : .86], j: [.18, .66, .64, .3] } })[cls];
function setWord() { word = list[idx]; if (lv == 2) { swap = word; word = swap[0]; } }
const mark = i => A.cur('jitgi', lv, i, list.map(w => lv == 2 ? w.join(',') : w));
M.snap = () => parts && !busy && lv != 2 && si > 0 && si < word.length ? { si } : null;
function load() {
  setWord(); si = 0; miss = 0; busy = 0; mark(idx); A.hand.hide(); if (pend) { if (lv != 2 && pend.si > 0 && pend.si < word.length) si = pend.si; pend = null; if (si) A.step({ si }); }
  if (lv == 2) { // 받침 바꾸기: 첫 낱말은 이미 지어져 있다
    const [a, b] = swap; si = 0; parts = need(a); got = { c: parts.c, v: [...parts.v], j: [...parts.j] }; A.W.place(a, 5); word = b; parts = need(b); const ja = split(a)[2], jb = split(b)[2];
    $('jq').innerHTML = `<b>${a}</b> → <b>${b}</b>: 받침만 바꿔 보세요`; A.say(JPART[jb] && JPART[jb][0] == ja ? `${a}의 받침 ${ja} 옆에 ${jo(JPART[jb][1], '을/를')} 더 붙이면 ${jo(b, '이/가')} 돼요.` : `${a}의 받침 ${jo(ja, '을/를')} ${jo(jb, '으로/로')} 바꾸면 ${jo(b, '이/가')} 돼요.`, `${jo(a, '을/를')} ${jo(b, '으로/로')}`);
    got.v = [...parts.v]; tray(JPART[jb] && JPART[jb][0] == ja ? [JPART[jb][1]] : [jb], 3); word = b; draw(); return;
  }
  start1(); $('jq').innerHTML = lv == 0 ? `흐린 글자 위에 조각을 놓아 <b>${word}</b>${pp(word, '을/를')} 지어요` : `<b>${word}</b>${pp(word, '을/를')} 지어요`; A.say(`${jo(word, '을/를')} 지어 볼까요?`, word);
}
const need = ch => { const [c, v, j] = split(ch); return { ch, c, v: [...(VPART[v] || v)], vv: v, j: j ? [...(JPART[j] || j)] : [], jj: j }; };
function start1() { const ch = word[si]; parts = need(ch); got = { c: '', v: [], j: [] }; tray([parts.c, ...parts.v, ...parts.j], lv == 0 ? 2 : 3); draw(); }
function tray(need, nx) {
  const ex = new Set(); for (const p of need) for (const q of (isVow(p) ? VSIM[p] || '' : SIM[p] || '')) if (!need.includes(q)) ex.add(q);
  const t = shuffle([...need, ...shuffle([...ex]).slice(0, nx)]); $('jt').innerHTML = t.map(p => `<div class="tile ${isVow(p) ? 'v' : 'c'}" data-p="${p}">${p}</div>`).join('');
  for (const e of $('jt').children) dragger(e, { drop: (x, y) => drop(e.dataset.p, x, y), tap: () => autoPut(e) });
  requestAnimationFrame(() => M.resize()); // 조각 줄이 두 줄이 되면 틀 크기를 다시 잰다
}
const vOf = () => got.v.length == 2 ? Object.keys(VPART).find(k => VPART[k] == got.v.join('')) : got.v[0];
const jOf = () => got.j.length == 2 ? Object.keys(JPART).find(k => JPART[k] == got.j.join('')) : got.j[0];
function draw() {
  const b = $('jbox'); if (!b || !parts) return; const cls = VCLASS(parts.vv), Z = BOX(cls, parts.j.length), col = { c: '#f6d4c6', v: '#cfe2f1', j: '#cfeadb' };
  b.innerHTML = Object.entries(Z).filter(([k]) => k != 'j' || parts.j.length).map(([k, [x, y, w, h]]) => {
    const has = k == 'c' ? got.c : k == 'v' ? vOf() || got.v[0] : jOf() || got.j[0], ghost = lv == 0 && !has ? (k == 'c' ? parts.c : k == 'v' ? parts.vv : parts.jj) : '', fs = Math.min(w, h) * F * .78;
    return `<div data-z="${k}" style="position:absolute;left:${x * F}px;top:${y * F}px;width:${w * F}px;height:${h * F}px;border-radius:12px;background:${has ? col[k] : 'rgba(255,255,255,.6)'};border:2.5px ${has ? 'solid' : 'dashed'} ${{ c: '#e29a80', v: '#88b2d6', j: '#7fc39d' }[k]};display:grid;place-items:center;font-family:BB;font-size:${fs}px;line-height:1;color:${has ? '#3a2a1c' : '#d9cbb5'}">${has || ghost}<span style="position:absolute;left:6px;top:3px;font-family:SB;font-size:11px;color:#9b8b78">${{ c: '첫소리', v: '가운뎃소리', j: '받침' }[k]}</span></div>`;
  }).join('');
  const c = got.c, v = vOf(), j = jOf(); $('jch').textContent = c && v ? join(c, v, j || '') : c || v || '?';
  $('jw').innerHTML = [...word].map((ch, i) => `<span class="bb" style="font-size:24px;min-width:40px;height:44px;display:grid;place-items:center;border-radius:11px;background:${i < si ? 'var(--green)' : i == si ? 'var(--ink)' : 'var(--p2)'};color:${i <= si ? '#fff' : 'var(--sub)'}">${i < si || lv == 2 ? ch : i == si ? (c && v ? join(c, v, j || '') : '?') : lv < 2 ? ch : '?'}</span>`).join('');
}
function drop(p, x, y) {
  if (busy) return false; const zs = [...$('jbox').children]; let z = null, bd = 1e9; for (const e of zs) { const r = e.getBoundingClientRect(), d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2) - Math.max(r.width, r.height) / 2; if (d < bd) { bd = d; z = e.dataset.z; } }
  if (!z || bd > 40) { A.say('조각을 글자 틀 칸 안에 놓아요.'); return false; }
  if (lv == 2 && z != 'j') { A.say('첫소리와 가운뎃소리는 그대로 두고, 받침 칸에 놓아요.'); return false; }
  const vw = isVow(p);
  if (vw != (z == 'v')) { miss++; slip = 1; A.miss(); A.snd.bad(); A.say(vw ? `${jo(p, '은/는')} 모음이라 가운뎃소리 칸(파란 칸)에 들어가요.` : `${jo(p, '은/는')} 자음이라 첫소리나 받침 칸에 들어가요.`); return false; }
  if (z == 'c') { if (p != parts.c) return wrong(p, join(p, parts.vv, parts.jj), '첫소리'); if (got.c) return false; got.c = p; }
  if (z == 'v') { const n = parts.v[got.v.length]; if (p != n) return wrong(p, got.c ? join(got.c, VPART[parts.vv] && got.v.length ? Object.keys(VPART).find(k => VPART[k] == got.v[0] + p) || p : p, '') : p, '가운뎃소리'); got.v.push(p); }
  if (z == 'j') { const n = parts.j[got.j.length]; if (lv == 2 && !JPART[parts.jj]) { if (p != parts.jj) return wrong(p, join(parts.c, parts.vv, p), '받침'); got.j = [p]; } else { if (p != n) return wrong(p, join(parts.c, parts.vv, JPART[parts.jj] && got.j.length ? Object.keys(JPART).find(k => JPART[k] == got.j[0] + p) || p : p), '받침'); got.j.push(p); } }
  A.snd.put(); A.good((r => [r.right + 56, r.top + r.height / 2])(($('jw').lastElementChild || $('jw')).getBoundingClientRect()), slip ? 1 : 2) /* 칭찬은 낱말 칸 오른쪽 빈자리에서(글자 조각을 가리지 않게) */; slip = 0; draw(); check(); return true;
}
function wrong(p, made, where) { miss++; slip = 1; A.miss(); A.snd.bad(); const ok = made && made.length == 1 && made >= '가' && made <= '힣'; A.say(ok ? `${jo(p, '을/를')} 넣으면 ‘${made}’${pp(made, '이/가')} 돼요. ‘${parts.ch}’의 ${jo(where, '은/는')} 무엇일까요?` : `${jo(p, '은/는')} 여기 들어가지 않아요.`, ok ? made : false); if (ok) { $('jch').textContent = made; $('jch').style.color = 'var(--red)'; later(() => { $('jch') && ($('jch').style.color = ''); draw(); }, 1300); } return false; }
function check() {
  if (!(got.c && got.v.length == parts.v.length && got.j.length == parts.j.length && jOf() == (parts.jj || undefined))) return;
  busy = 1; A.snd.done(); const ch = parts.ch; A.voice.say(ch);
  if (si + 1 < word.length && lv != 2) { A.step({ si: si + 1 }); later(() => { si++; busy = 0; start1(); }, 800); return; }
  si = word.length; draw(); const s = miss == 0 ? 3 : miss < 3 ? 2 : 1; A.done(key(word), s); A.ev('jitgi', { lv, word, gyeop: [...word].some(c => JPART[split(c)?.[2]]) }); if (idx + 1 < list.length) mark(idx + 1); lv == 2 ? A.W.place(word, 5) : A.W.show(word); A.W.cheer(); A.P.made.push(word); A.P.made = A.P.made.slice(-7); A.save();
  A.say(lv == 2 ? `${jo(swap[0], '이/가')} ${jo(word, '으로/로')} 바뀌었어요!` : `${word} 완성! 평상 위에 ${jo(word, '이/가')} 생겼어요.`, word);
  later(() => { busy = 0; idx++; if (idx >= list.length) { const n = list.map(w => A.stars(key(lv == 2 ? w[1] : w))), m = Math.max(1, Math.round(n.reduce((a, b) => a + b, 0) / n.length)); A.finish(m, `${LV[lv].n}, ${list.length}개 다 지었어요!`, lv < 3 ? () => M.start(A, lv + 1) : null, () => M.start(A, lv)); idx = list.length - 1; } else load(); }, 2200);
}
// 톡 누른 조각은 제 칸(모음은 가운뎃소리, 자음은 첫소리가 비었으면 첫소리, 아니면 받침)으로 날아간다 — 틀린 조각이면 왜 틀렸는지 말해 준다
function autoPut(e) {
  if (busy || !parts) return; const p = e.dataset.p; let z = isVow(p) ? 'v' : lv == 2 ? 'j' : !got.c ? 'c' : 'j'; let d = $('jbox').querySelector(`[data-z="${z}"]`); if (!d) d = $('jbox').querySelector('[data-z="c"]');
  const r = d.getBoundingClientRect(); fly(e, r.left + r.width / 2, r.top + r.height / 2, (x, y) => drop(p, x, y));
}
const needTile = () => { if (busy || !parts) return null; const z = !got.c ? 'c' : got.v.length < parts.v.length ? 'v' : 'j', p = z == 'c' ? parts.c : z == 'v' ? parts.v[got.v.length] : lv == 2 && !JPART[parts.jj] ? parts.jj : parts.j[got.j.length]; return [...($('jt')?.children || [])].find(e => e.dataset.p == p && !e.classList.contains('gone')); };
M.next = () => { const t = needTile(); return t ? { el: t, lab: '끌거나 톡', k: 'tile' } : null; };
function hint() { // 다음에 놓을 조각을 손가락으로 보여 준다
  if (busy || !parts) return; const z = !got.c ? 'c' : got.v.length < parts.v.length ? 'v' : 'j', p = z == 'c' ? parts.c : z == 'v' ? parts.v[got.v.length] : parts.j[got.j.length], t = [...$('jt').children].find(e => e.dataset.p == p && !e.classList.contains('gone')), d = $('jbox').querySelector(`[data-z="${z}"]`);
  if (!t || !d) return; const a = t.getBoundingClientRect(), b = d.getBoundingClientRect(); A.hand.path([[a.left + a.width / 2, a.top + a.height / 2], [b.left + b.width / 2, b.top + b.height / 2]], 1.2); later(() => A.hand.hide(), 3800); A.say(`${p}(${nameOf(p)})${pp(p, '을/를')} ${{ c: '첫소리', v: '가운뎃소리', j: '받침' }[z]} 칸에.`);
}
M.stop = () => { parts = null; busy = 0; A?.hand.hide(); };
M.g = { get word() { return word; }, get si() { return si; }, get parts() { return parts; }, get got() { return got; }, get idx() { return idx; }, get list() { return list; }, get busy() { return busy; } };
export default M;
