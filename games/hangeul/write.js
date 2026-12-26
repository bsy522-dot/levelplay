// 쓰기: 붓·연필로 한 획씩. 획순 번호와 흐르는 화살표를 따라 쓰고, 틀리면 어디가 어긋났는지 보여 준다. 다 쓰면 내 글씨가 빨랫줄 한지에 걸린다
import { glyph, judge, fit, whichFits, stars } from './strokes.js';
import { CONS19, VOW21, nameOf, split, pp, jo } from './han.js';
import { WRITE_WORDS, DICT, GAHOEK } from './data.js';
import { ink, paper } from './brush.js';
import { IC, shuffle, $, sheet, shut, toast, later } from './ui.js';
let WW = WRITE_WORDS, pend = null, pre = null, A, lv = 0, items = [], idx = 0, ref = [], si = 0, ds = [], user = [], pen = 0, S = 300, demo = null, flow = 0, free = 0, fails = 0, k = 1.25, live = null, red = null, busy = 0, ans = 0, ctx = {};
const LV = [
  { n: '자음 쓰기', why: '간판과 책에 나오는 ㄱ부터 ㅎ, 쌍자음까지 획순대로', it: () => [...CONS19], k: 1.25 },
  { n: '모음 쓰기', why: 'ㅏ ㅓ ㅗ ㅜ처럼 소리의 가운데를 쓰는 법', it: () => [...VOW21], k: 1.25 },
  { n: '글자 쓰기', why: '자음과 모음을 모아 한 글자로: 나무, 하늘, 한글', it: () => (WW = [...shuffle(WRITE_WORDS.filter(w => w.length > 1)).slice(0, 3), shuffle(['꽃', '별'])[0]]).flatMap(w => [...w]), k: 1.2 }, // 한 판에 낱말 넷(일곱 자)
  { n: '내 이름 쓰기', why: '이름표와 공책에 내 이름을 또박또박', it: null, k: 1.2 },
  { n: '듣고 쓰기', why: '받아쓰기처럼 보지 않고 혼자 써요', it: () => shuffle([...shuffle(DICT.jamo).slice(0, 4), ...shuffle(DICT.syl).slice(0, 4)]), k: 1.45 },
  { n: '획 더하기', why: '', it: () => GAHOEK.map(q => q[1]), k: 1.25 } // 소리 놀이가 빌려 쓴다
];
const key = ch => (lv == 4 ? 'wd:' : lv == 5 ? 'g:' : 'w:') + ch;
const M = { name: '쓰기', why: '획순대로 바르게 쓰면 글씨가 예쁘고 빨라져요. 손가락이나 펜으로 화면에 직접 써요.', view: 'line', init: a => A = a };
M.levels = () => { A.W.view('line'); A.levels(M, LV.slice(0, 5).map((q, i) => ({ ...q, k: i < 2 ? q.it().map(c => 'w:' + c) : [] })), i => M.start(A, i), A.hot('write', 5)); };
M.lvName = l => l < 5 ? LV[l]?.n : null;
M.start = (a, l, i, named) => {
  A = a; lv = l; tapMode = 0; A.W.view('line');
  if (l == 3 && (i == null || !A.P.name) && !named) return askName();
  const rs = A.take(), it = rs?.it; pend = rs?.s || null; // 이어 하기: 그 판의 글자 목록과 쓰던 획
  items = A.tut?.it || (l == 3 ? [...A.P.name] : it && l == 2 ? (WW = it).flatMap(w => [...w]) : it && l == 4 ? it : LV[l].it()); if (!items.length || items.some(c => !glyph(c).length)) throw Error('글자 모양이 없음'); idx = Math.min(i || 0, items.length - 1); free = l == 4;
  A.top(l == 5 ? '소리' : '쓰기', LV[l].n);
  const e = A.panel(`<div class="ask"><div class="bb" id="wch" style="min-width:52px;height:52px;border-radius:14px;background:var(--p2);display:grid;place-items:center;font-size:34px;padding:0 6px"></div><div class="q" id="wq"></div><button class="ib" id="wsay" aria-label="듣기">${IC.ear}</button><button class="ib" id="wdemo" aria-label="써 보이기">${IC.eye}</button></div>
  <div class="chips" id="wchips"></div><div class="padw"><div class="pad" id="wpad"><canvas id="wbg"></canvas><canvas id="wink"></canvas><canvas id="wlive"></canvas></div><div class="tool"><button id="wbr" class="${pen ? '' : 'on'}">${IC.brush}붓</button><button id="wpe" class="${pen ? 'on' : ''}">${IC.pen}연필</button><button id="wre">${IC.again}다시</button><button id="wok" style="display:none">${IC.ok}다 씀</button></div></div>`, .62);
  ctx = { bg: $('wbg'), ink: $('wink'), live: $('wlive') };
  $('wbr').onclick = () => { pen = 0; $('wbr').className = 'on'; $('wpe').className = ''; redraw(); }; $('wpe').onclick = () => { pen = 1; $('wpe').className = 'on'; $('wbr').className = ''; redraw(); };
  $('wre').onclick = () => load(); $('wok').onclick = () => user.length && check(); $('wsay').onclick = () => tell(1); $('wdemo').onclick = () => { if (free && !ans) { A.toast('듣고 쓰기는 다 쓴 뒤에 답을 보여 줘요'); return; } runDemo(); };
  $('wchips').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !busy) { idx = +b.dataset.i; load(); } };
  const L = ctx.live; L.onpointerdown = down; L.onpointermove = move; L.onpointerup = L.onpointercancel = up;
  M.resize(); load();
};
function askName() {
  sheet(`<div class="dan"></div><div class="in"><h2>이름이 뭐예요?</h2><p>한글로 써 주세요. 한 글자씩 붓으로 써 볼 거예요.</p><input id="wnm" maxlength="6" value="${A.P.name || ''}" style="font:inherit;font-size:22px;border:2px solid var(--line);border-radius:12px;height:52px;width:100%;margin-top:10px;padding:0 12px;user-select:text;-webkit-user-select:text" placeholder="예: 김누리" autocomplete="off"><div class="bs" style="margin-top:12px"><button class="bt" data-a="ex" data-gd="여기를 톡">‘누리’로 써 보기</button></div><div class="bs" style="margin-top:8px"><button class="bt o" data-a="b">뒤로</button><button class="bt g" data-a="ok">${IC.ok}시작</button></div></div>`, a => {
    if (a == 'b' || a == 'x') { shut(); M.levels(); return; } if (a == 'ex') $('wnm').value = '누리'; else if (a != 'ok') return; const v = $('wnm').value.trim().replace(/\s/g, ''); if (!/^[가-힣]{1,6}$/.test(v)) { toast('한글 글자로만 써 주세요'); return; } A.P.name = v; A.save(); shut(); M.start(A, 3, 0, 1);
  });
  later(() => $('wnm')?.focus(), 200);
}
M.resize = () => {
  const p = $('wpad'); if (!p) return; const r = p.parentElement.getBoundingClientRect(), tw = 62; // 판 둘레 칸(.padw)이 남은 자리를 다 차지하므로 그 크기에 맞춘다
  const o = S; S = Math.max(150, Math.floor(Math.min(r.width - tw - 10, r.height - 4)));
  if (o && o != S) { const k = S / o, sc = q => q.map(([x, y]) => [x * k, y * k]); user = user.map(sc); if (red) red.s = sc(red.s); } // 화면을 돌려도 쓴 획이 제자리에
  p.style.width = p.style.height = S + 'px'; const d = Math.min(2, devicePixelRatio || 1);
  for (const c of Object.values(ctx)) { c.width = c.height = Math.round(S * d); c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); } redraw();
};
const P2 = s => s.map(([x, y]) => [x * S, y * S]);
function load() {
  const ch = items[idx]; ref = glyph(ch); si = 0; helped = 0; pre = lv == 5 ? new Set(GAHOEK[idx][2]) : null; ds = []; user = []; fails = 0; ans = 0; red = null; live = null; demo = null; busy = 0; k = LV[lv].k; A.hand.hide(); if (pre) { for (const j of pre) user.push(P2(ref[j].s)); while (pre.has(si)) si++; } mark(idx);
  if (pend) { const q = pend, U = a => Array.isArray(a) ? a.map(s => s.map(([x, y]) => [x * S, y * S])) : []; pend = null; if (!free && q.si > 0 && q.si < ref.length && Array.isArray(q.u) && q.u.length) { user = U(q.u); si = q.si; ds = (Array.isArray(q.ds) ? q.ds : []).slice(0, si); while (ds.length < si) ds.push(.05); } else if (free && Array.isArray(q.u) && q.u.length && q.u.length < ref.length) user = U(q.u); if (user.length) A.step(snap()); } // 나갔다 와도 쓰던 획이 그대로
  const sy = split(ch), w = lv == 2 ? WW.find((q, i) => [...WW.slice(0, i + 1).join('')].length > idx) : null;
  const ga = lv == 5 && GAHOEK[idx]; $('wch').textContent = free ? '?' : ga ? ga[0] + '→' + ch : ch; $('wok').style.display = free ? '' : 'none';
  $('wq').innerHTML = ga ? `<b>${ga[0]}</b>에 획을 더하면 <b>${ch}</b>` : free ? (A.voice.on && A.voice.ok ? '잘 듣고 <b>혼자</b> 써 보세요' : sy ? '평상 위 물건 이름을 써요' : `<b>${nameOf(ch)}</b>${pp(nameOf(ch), '을/를')} 써 보세요`) : sy ? `${w && w.length > 1 ? `<b>${w}</b>의 ` : ''}‘${ch}’ · ${ref.length}획` : `<b>${nameOf(ch)}</b> · ${ref.length}획`;
  $('wchips').style.display = free ? 'none' : ''; $('wchips').innerHTML = items.map((c, i) => `<button data-i="${i}" class="${i == idx ? 'on' : ''} ${A.stars(key(c)) ? 'ok' : ''}">${c}</button>`).join(''); $('wchips').querySelector('.on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  if (free && sy) A.W.place(ch); redraw(); tell(); if (!free && !A.stars(key(ch)) && lv < 3 && !tapMode) later(() => items[idx] == ch && !user.length && !live && runDemo(), 700); else if (!free) later(pointStart, 400);
}
const mark = i => A.cur(lv == 5 ? 'sori' : 'write', lv == 5 ? 1 : lv, i, lv == 2 ? WW : lv == 4 ? items : undefined);
// 지금 걸음: 몇 번째 획까지 썼는지와 쓴 획(0~1 자리, 점은 줄여서)
const snap = () => { if (!ctx.live || busy || !user.length) return null; return { si, ds: ds.map(d => +(+d).toFixed(4)), u: user.slice(0, 30).map(q => { const k = Math.ceil(q.length / 300); return q.filter((_, i) => i % (2 * k) == 0 || i == q.length - 1).map(([x, y]) => [+Math.max(-.9, Math.min(1.9, x / S)).toFixed(3), +Math.max(-.9, Math.min(1.9, y / S)).toFixed(3)]); }) }; };
M.snap = () => snap();
const tell = again => { const ch = items[idx], sy = split(ch), ga = lv == 5 && GAHOEK[idx]; if (ga) A.say(`${ga[0]}에 획을 하나 더하면 ${ga[3] ? '거센소리 ' : ''}${jo(ch, '이/가')} 돼요. 빨간 점부터 그어요.`, `${nameOf(ga[0])}에 획을 더하면 ${nameOf(ch)}`); else if (free) A.say(sy ? '들은 낱말을 써 보세요' : '들은 글자를 써 보세요', sy ? ch : nameOf(ch)); else if (again || idx == 0 || lv >= 2) A.say(sy ? `‘${ch}’${pp(ch, '을/를')} 써 볼까요?` : `${nameOf(ch)}, 이렇게 써요`, sy ? ch : nameOf(ch)); };
function pointStart() { if (free || si >= ref.length || live || demo) return; const r = ctx.live.getBoundingClientRect(), p = ref[si].s[0]; A.hand.tap(r.left + p[0] * S, r.top + p[1] * S); later(() => !live && A.hand.hide(), 1600); }
/* ---------- 그리기 ---------- */
function redraw() {
  if (!ctx.bg) return; const c = ctx.bg.getContext('2d'); paper(c, S, S, { bg: '#fffaf0' }); c.strokeStyle = '#efc9b8'; c.lineWidth = 1.5; c.strokeRect(3, 3, S - 6, S - 6); c.setLineDash([6, 6]); c.beginPath(); c.moveTo(S / 2, 6); c.lineTo(S / 2, S - 6); c.moveTo(6, S / 2); c.lineTo(S - 6, S / 2); c.stroke(); c.setLineDash([]);
  const line = (s, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P2(s).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  if (!free || ans) { ref.forEach((q, j) => { if (j >= si || ans) line(q.s, ans ? 'rgba(47,138,106,.35)' : j == si ? '#dcc39c' : '#eee2cc', S * .085); }); if (!free && si < ref.length) { ref.forEach((q, j) => { if (j > si && !pre?.has(j)) { const [x, y] = q.s[0]; c.fillStyle = '#d8c7a8'; c.font = `900 ${S * .045}px BB`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(j + 1, x * S, y * S); } }); const [x, y] = ref[si].s[0]; c.fillStyle = '#cf4a2e'; c.beginPath(); c.arc(x * S, y * S, S * .04, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${S * .048}px BB`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(si + 1, x * S, y * S + 1); } }
  const ic = ctx.ink.getContext('2d'); ic.clearRect(0, 0, S, S); for (const s of user) ink(ic, s, S * .078, { pen });
}
function arrows(c, s, off) { const p = P2(s), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L.at(-1), gap = S * .1, z = S * .026; c.strokeStyle = '#cf4a2e'; c.lineWidth = S * .012; c.lineCap = c.lineJoin = 'round';
  for (let a = off % gap; a < T; a += gap) { let j = 1; while (j < p.length - 1 && L[j] < a) j++; const u = (a - L[j - 1]) / ((L[j] - L[j - 1]) || 1), x = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u, an = Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]); c.globalAlpha = Math.min(1, a / gap, (T - a) / gap) * .85; c.beginPath(); c.moveTo(x - Math.cos(an - .6) * z, y - Math.sin(an - .6) * z); c.lineTo(x, y); c.lineTo(x - Math.cos(an + .6) * z, y - Math.sin(an + .6) * z); c.stroke(); } c.globalAlpha = 1; }
M.tick = dt => {
  if (!ctx.live) return; const c = ctx.live.getContext('2d'); c.clearRect(0, 0, S, S); flow += dt * S * .12;
  if (demo) { demo.t += dt; const q = demo, sp = q.sp || .8; let t = q.t, done = 1; for (const j of q.list) { const s = ref[j].s, L = s.length, len = s.reduce((a, p, i) => i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0, 0), pz = q.sp > 1 ? .12 : .3, d = len / sp + pz; if (t <= 0) { done = 0; break; } const u = Math.min(1, t / (d - pz)); const pts = cut(s, u); ink(c, P2(pts), S * .078, { col: '#4f83bd', a: .55, pen }); if (u < 1) { const r = ctx.live.getBoundingClientRect(), e = pts.at(-1); A.hand.at(r.left + e[0] * S, r.top + e[1] * S); done = 0; break; } t -= d; } if (done) { demo = null; A.hand.hide(); q.end?.(); } return; }
  if (!free && si < ref.length && !busy) arrows(c, ref[si].s, flow);
  if (live && live.length) ink(c, live, S * .078, { pen });
  if (red) { red.t -= dt * 1.1; if (red.t <= 0) red = null; else ink(c, red.s, S * .078, { col: '#d9381e', a: Math.min(1, red.t * 1.5), pen }); }
};
const cut = (s, u) => { const L = [0]; for (let i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); const T = L.at(-1) * u, o = [s[0]]; for (let i = 1; i < s.length; i++) { if (L[i] <= T) o.push(s[i]); else { const f = (T - L[i - 1]) / (L[i] - L[i - 1]); o.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * f, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * f]); break; } } return o; };
function runDemo(list, end, fast) { if (busy && !list) return; demo = { sp: fast ? 1.5 : .8, t: fast ? 0 : -.2, list: list || ref.map((_, j) => j).filter(j => free || (j >= si && !pre?.has(j))), end: end || (() => later(pointStart, 200)) }; }
/* ---------- 손가락으로 쓰기 ---------- */
const pt = e => { const r = ctx.live.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S, (e.clientY - r.top) / r.height * S, e.timeStamp]; };
function down(e) { if (busy) return; if (demo) { demo = null; A.hand.hide(); } // 써 보이는 중에 손을 대면 바로 내가 쓴다
  e.preventDefault(); try { ctx.live.setPointerCapture(e.pointerId); } catch { } live = [pt(e)]; A.hand.hide(); A.snd.on(); }
function move(e) { if (!live) return; for (const q of e.getCoalescedEvents?.() || [e]) live.push(pt(q)); }
function up() { if (!live) return; const s = live; live = null; if (tapLike(s)) { help(); return; } if (free) { user.push(s); redraw(); A.snd.brush(); clearTimeout(M.ct); A.step(snap()); if (user.length >= ref.length) M.ct = later(check, 650); return; } trace(s); }
// 판을 톡 누르기만 하면(긋지 않으면) 손이 지금 획을 한 번 대신 그어 준다 — 별은 적게
const tapLike = s => { let L = 0; for (let i = 1; i < s.length; i++) L += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return L < Math.max(9, S * .035) && s.at(-1)[2] - s[0][2] < 700; };
function help() {
  if (busy || demo) return; tapMode = 1; redraw();
  if (free) { const j = user.length; if (j >= ref.length) return; ans = 1; redraw(); runDemo([j], () => { user.push(P2(ref[j].s)); helped = 1; redraw(); A.snd.brush(); A.step(snap()); if (user.length >= ref.length) M.ct = later(check, 450); }, 1); return; }
  if (si >= ref.length) return; const j = si; runDemo([j], () => { if (items[idx] == undefined || si != j) return; user.push(P2(ref[j].s)); ds.push(.06); si++; while (pre?.has(si)) si++; fails = 0; A.snd.brush(); A.good(over(ref[j].s.at(-1)), 1, { t: '함께 썼어요' }); redraw(); if (si >= ref.length) complete(); else A.step(snap()); }, 1);
}
// 칭찬 글자·별은 쓰는 판 바로 위에서 뜬다(쓴 글자를 가리지 않게)
const over = q => [M.g.screenOf(...q)[0], ctx.live.getBoundingClientRect().top - 12];
let helped = 0, tapMode = 0; // 톡 누르기로 따라 쓰는 사람에게는 글자마다 처음에 써 보이기를 다시 하지 않는다(누를 때마다 한 획씩 써 보이므로)
const WHY = { rev: '방향이 반대예요. 화살표 쪽으로 그어요.', start: '빨간 동그라미에서 시작해요.', scrib: '천천히 한 번에 그어요.', off: '연한 선을 따라 그어요.', short: '끝까지 이어서 그어요.', long: '선 끝에서 멈춰요.', turn: 'ㅇ은 위에서 시작해 왼쪽으로 돌려요.' };
function trace(s) {
  const u = s.map(([x, y]) => [x / S, y / S]), r = ref[si].s, j = judge(u, r, k);
  if (j.ok) { user.push(s); ds.push(j.d); si++; while (pre?.has(si)) si++; fails = 0; A.snd.brush(); A.good(over(u.at(-1)), j.d < .034 ? 2 : 1); redraw(); if (si >= ref.length) complete(); else A.step(snap()); return; }
  let o = whichFits(u, ref.map(q => q.s), si + 1, k); if (pre?.has(o)) o = -1; fails++; red = { s, t: 1 }; A.snd.bad(); A.miss();
  A.say(o >= 0 ? `순서가 달라요. ${si + 1}번 획을 먼저 써요.` : WHY[j.why] || WHY.off); if (fails >= 2) runDemo([si]); if (fails >= 3) k = Math.min(1.7, k + .15);
}
function check() {
  if (busy || !user.length) return; clearTimeout(M.ct); const us = user.map(s => s.map(([x, y]) => [x / S, y / S])), rs = ref.map(q => q.s);
  if (us.length != rs.length) { ans = 1; redraw(); A.snd.bad(); A.say(`‘${items[idx]}’${pp(items[idx], '은/는')} ${rs.length}획이에요. 초록 선을 보고 다시 써 봐요.`); later(() => { if (ans) { user = []; redraw(); } }, 2600); return; }
  const f = fit(us, rs), res = f.map((u, j) => judge(u, rs[j], k)), bad = res.findIndex(q => !q.ok);
  if (bad < 0) { ds = res.map(q => helped ? Math.max(.06, q.d) : q.d); ans = 1; redraw(); complete(); return; }
  // 획순은 흔히 배우는 차례로 보여 주고, 모양이 다 맞으면 순서가 달라도 받아 준다(보여 준 차례가 더 편하다고만 알려 줌)
  const left = new Set(rs.keys()), gd = f.map(u => { let b = -1, bd = 9; for (const r of left) { const q = judge(u, rs[r], k); if (q.ok && q.d < bd) { bd = q.d; b = r; } } if (b >= 0) left.delete(b); return bd; });
  if (gd.every(d => d < 9)) { ds = gd; ans = 1; redraw(); complete(1); return; }
  ans = 1; redraw(); red = { s: user[bad], t: 2.4 }; A.snd.bad(); A.say(`${bad + 1}번째 획: ${WHY[res[bad].why] || WHY.off}`); later(() => { if (ans && !busy) { user = []; ans = 0; redraw(); } }, 2600);
}
function complete(ord) {
  busy = 1; const ch = items[idx], s = stars(ds); A.done(key(ch), s); A.ev('write', { lv, free, helped: helped || A.helped('wf' + idx), syl: !!split(ch), name: lv == 3 && items.every(c => A.stars(key(c))) }); if (idx + 1 < items.length) mark(idx + 1); /* 다 쓴 글자는 저장에서 넘긴다 */ A.W.cheer(); A.snd.done(); const st = user.map(q => q.filter((_, i) => i % 2 == 0 || i == q.length - 1).map(([x, y]) => [+(x / S).toFixed(3), +(y / S).toFixed(3)]));
  A.W.hang(st); A.P.hung.push(st); A.P.hung = A.P.hung.slice(-7); A.save(); A.say(ord ? '모양이 바르게 됐어요! 획순은 보여 준 차례로 쓰면 더 편해요.' : ['', '다 썼어요! 한 번 더 써 볼까요?', '잘 썼어요!', '참 바르게 썼어요!'][s], ord ? '모양이 바르게 됐어요' : ['', '다 썼어요', '잘 썼어요', '참 바르게 썼어요'][s]);
  $('wch').textContent = ch; $('wq').innerHTML = `<b>${ch}</b> ` + '★'.repeat(s) + '☆'.repeat(3 - s);
  later(() => { busy = 0; idx++; if (idx >= items.length) { const n = items.filter(c => A.stars(key(c))).length; A.finish(Math.max(1, Math.round(items.reduce((a, c) => a + A.stars(key(c)), 0) / items.length)), n >= items.length ? `${LV[lv].n}, ${n}자 모두 썼어요!` : `${LV[lv].n} 끝! ${items.length}자 가운데 ${n}자를 썼어요`, lv == 5 ? () => A.go('sori', 2) : lv < 4 ? () => M.start(A, lv + 1) : null, () => M.start(A, lv, 0)); idx = items.length - 1; } else load(); }, tapMode ? 850 : 1100);
}
// 길잡이: 지금 그을 획의 시작점(빨간 동그라미). 듣고 쓰기는 가만히 있으면 다음 획 자리를 알려 준다
M.next = () => {
  if (!ctx.live?.isConnected || busy || demo || live) return null;
  if (free) { const j = user.length; if (j >= ref.length) return null; return { el: ctx.live, fx: ref[j].s[0][0], fy: ref[j].s[0][1], lab: '여기서 그어요', wait: 5, g: 'wf' + idx }; }
  if (si >= ref.length) return null; const [x, y] = ref[si].s[0]; return { el: ctx.live, fx: x, fy: y, lab: si ? `${si + 1}번 획` : '여기서 그어요', k: 'stroke' };
};
M.stop = () => { demo = null; live = null; ctx = {}; clearTimeout(M.ct); A?.hand.hide(); };
// 시험용: 지금 써야 할 획을 화면 자리로
M.g = { get ref() { return ref; }, get si() { return si; }, get idx() { return idx; }, get items() { return items; }, get user() { return user.length; }, get busy() { return busy; }, get free() { return free; }, screenOf: (x, y) => { const r = ctx.live.getBoundingClientRect(); return [r.left + x * S, r.top + y * S]; }, get demo() { return !!demo; } };
export default M;
