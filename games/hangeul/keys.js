// 자판: 두벌식(왼손 자음·오른손 모음) 자리를 손가락별로 익히고, 낱말·속담을 치고, 떨어지는 낱말을 잡고, 들은 문장을 받아 친다. 화면 자판과 PC 자판 둘 다 된다
import { ROWS, FINGER, keyOf, strokesOf, compose, nameOf, KEYS, pp, jo } from './han.js';
import { DRILL, TYPE_WORDS, PROVERB, TYPE_DICT, WORDS } from './data.js';
import { $, IC, shuffle, R, later } from './ui.js';
let A, lv = 0, list = [], idx = 0, seq = [], pos = 0, shift = 0, ok = 0, bad = 0, t0 = 0, busy = 0, st = {};
const FN = ['왼손 새끼손가락', '왼손 약손가락', '왼손 가운뎃손가락', '왼손 집게손가락', '오른손 집게손가락', '오른손 가운뎃손가락', '오른손 약손가락', '오른손 새끼손가락'], FC = ['#e58f7a', '#e9b65c', '#8cc07a', '#6fb3d9', '#6fb3d9', '#8cc07a', '#e9b65c', '#e58f7a'];
const LV = [
  { n: '자리 익히기', why: '왼손은 자음, 오른손은 모음. 손가락마다 맡은 자리', k: DRILL.map(d => 'k0:' + d.n) },
  { n: '낱말 치기', why: '나무, 하늘, 선생님… 글자가 모이는 차례대로', k: [] },
  { n: '속담 치기', why: '띄어쓰기까지 바르게. 옛말의 지혜도 함께', k: [] },
  { n: '소나기 낱말', why: '떨어지는 낱말이 땅에 닿기 전에 쳐요', k: [] },
  { n: '듣고 치기', why: '받아쓰기처럼 듣고 자판으로 문장 치기', k: [] },
  { n: '편지 쓰기', why: '세종대왕님께 고마운 마음을 네 줄 편지로', k: ['k5:all'] }
];
const LETTER = name => ['세종대왕님께', '한글을 만들어 주셔서', '정말 고맙습니다', `${name || '누리'} 올림`];
const M = { name: '자판', why: '두벌식 자판은 자음은 왼손, 모음은 오른손. 자리를 익히면 보지 않고도 빨리 칠 수 있어요.', view: 'lamps', init: a => A = a };
M.levels = () => { M.stop(); A.W.view('lamps'); A.levels(M, LV, i => M.start(A, i), A.hot('keys', LV.length)); };
M.lvName = l => LV[l]?.n;
M.start = (a, l, i = 0) => {
  A = a; M.stop(); lv = l; idx = i || 0; ok = bad = 0; t0 = 0; A.top('자판', LV[l].n); A.W.view('lamps'); const rs = A.take(); // 이어 하기: 그 판의 낱말·문장과 친 자리
  A.panel(`<div class="ask"><div class="q" id="kq"></div><div id="ks" style="font-size:13px;color:var(--sub);text-align:right;line-height:1.3;white-space:nowrap"></div><button class="ib" id="ksay" aria-label="듣기">${IC.ear}</button></div>
  <div id="kt" class="bb" style="flex:1;min-height:0;position:relative;display:grid;place-items:center;text-align:center;font-size:30px;line-height:1.35;overflow:hidden;border-radius:14px;background:#fffaf0;box-shadow:inset 0 0 0 2px var(--line);padding:6px 10px"></div>
  <div id="kf" style="font-size:14px;text-align:center;min-height:20px;color:var(--sub)"></div><div id="kb" style="flex:none;display:flex;flex-direction:column;gap:5px;align-items:center"></div>`, l == 3 ? .7 : .62);
  board(); addEventListener('keydown', kd); $('ksay').onclick = () => st.say?.(); [drill, words, words, rain, dict, words][l](rs?.it || null, rs?.s || null); M.resize();
};
M.resize = () => { const b = $('kb'); if (!b) return; const w = b.getBoundingClientRect().width || 360, k = Math.min(54, Math.floor((w - 40) / 10)); b.style.setProperty('--k', k + 'px'); };
M.tick = dt => st.tick?.(dt);
M.stop = () => { removeEventListener('keydown', kd); st.off?.(); st = {}; busy = 0; A?.hand.hide(); };
// 길잡이: 다음에 칠 자리(윗글쇠가 필요하면 Shift 먼저). 소나기는 가장 낮게 내려온 낱말, 듣고 치기는 가만히 있으면 알려 준다
const kb = c => $('kb')?.querySelector(`[data-c="${c}"]`);
const aimKey = (j, o = {}) => { if (j == null) return null; if (j == ' ') return { el: kb('Space'), lab: '띄어쓰기', k: 'key', ...o }; if (j == '\n') return { el: kb('Enter'), lab: '확인', k: 'key', ...o }; if (j == '\b') return { el: kb('Backspace'), lab: '지워요', k: 'key', ...o }; const q = keyOf(j); if (!q) return null; if (q[1] && !shift) return { el: kb('Shift'), lab: 'Shift 먼저', k: 'shift', ...o }; return { el: kb(q[0]), lab: '여기를 톡', k: 'key', ...o }; };
M.next = () => busy ? null : st.next?.();
M.snap = () => !busy && st.snap ? st.snap() : null;
/* ---------- 자판 그리기 ---------- */
function board() {
  const key = ([c, j, s]) => `<button data-c="${c}" style="width:var(--k);height:calc(var(--k) * 1.08);min-height:44px;border-radius:9px;background:#fff;box-shadow:inset 0 -3px 0 ${FC[FINGER[c]]},0 1px 3px rgba(90,60,30,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:BB;font-size:calc(var(--k) * .44);line-height:1;position:relative;padding:0">${s ? `<small style="position:absolute;top:3px;right:4px;font-size:calc(var(--k) * .24);color:#a08c74">${s}</small>` : ''}${j}</button>`;
  $('kb').innerHTML = `<div style="display:flex;gap:4px">${ROWS[0].map(key).join('')}</div><div style="display:flex;gap:4px">${ROWS[1].map(key).join('')}</div><div style="display:flex;gap:4px"><button data-c="Shift" style="width:calc(var(--k) * 1.45);min-height:44px;border-radius:9px;background:var(--p2);font-size:13px;font-family:BB">Shift</button>${ROWS[2].map(key).join('')}<button data-c="Backspace" style="width:calc(var(--k) * 1.45);min-height:44px;border-radius:9px;background:var(--p2);font-size:13px;font-family:BB">지움</button></div><div style="display:flex;gap:4px"><button data-c="Space" style="width:calc(var(--k) * 5);height:44px;border-radius:9px;background:#fff;box-shadow:inset 0 -3px 0 #c9b79a;font-size:13px;color:var(--sub)">띄어쓰기</button><button data-c="Enter" style="width:calc(var(--k) * 2);height:44px;border-radius:9px;background:var(--p2);font-size:13px;font-family:BB">확인</button></div>`;
  $('kb').onpointerdown = e => { const b = e.target.closest('[data-c]'); if (!b) return; e.preventDefault(); A.snd.on(); const c = b.dataset.c; if (c == 'Shift') { shift = !shift; lit(); return; } press(c, shift); if (shift) { shift = 0; lit(); } };
}
let want = null; // 다음에 누를 자리 빛내기
function lit(code = want?.[0], sh = want?.[1], flash) {
  if (!$('kb')) return; want = code ? [code, sh] : null;
  for (const b of $('kb').querySelectorAll('[data-c]')) { const c = b.dataset.c, on = c == code || (sh && c == 'Shift') || (c == 'Shift' && shift); b.style.background = c == flash ? '#f7b9a8' : on ? '#ffe08a' : /Shift|Backspace|Enter/.test(c) ? 'var(--p2)' : '#fff'; b.style.transform = on ? 'translateY(-2px)' : ''; }
  $('kf').innerHTML = code && FINGER[code] != null ? `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${FC[FINGER[code]]};vertical-align:-1px"></span> ${FN[FINGER[code]]}${sh ? ` + ${FINGER[code] < 4 ? '오른손' : '왼손'} Shift` : ''}` : '';
}
const kd = e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; const c = e.code; if (/^Key[A-Z]$/.test(c) || c == 'Space' || c == 'Backspace' || c == 'Enter') { e.preventDefault(); A.snd.on(); press(c, e.shiftKey); } };
const jamo = (c, sh) => { const k = KEYS.find(q => q[0] == c); return k ? (sh && k[2]) || k[1] : null; };
function press(c, sh) { if (busy || A.paused()) return; if (!t0) t0 = performance.now(); st.key?.(c, sh, jamo(c, sh)); }
const stat = () => { const m = (performance.now() - t0) / 60000; $('ks').innerHTML = t0 ? `${Math.round(ok / Math.max(m, .05))}타/분<br>정확도 ${Math.round(ok / Math.max(1, ok + bad) * 100)}%` : ''; };
const fl = (c, good) => { const b = $('kb')?.querySelector(`[data-c="${c}"]`); if (!b) return; b.style.background = good ? '#bfe5cf' : '#f7b9a8'; later(() => lit(), 160); };
const endLv = (msg, s) => A.finish(s, msg, lv < LV.length - 1 ? () => M.start(A, lv + 1) : null, () => M.start(A, lv));
const okList = (it, from) => { if (!it) return null; if (!it.length || it.some(w => !(from ? from.includes(w) : strokesOf(w).every(j => j == ' ' || keyOf(j))))) throw Error('칠 수 없는 글'); return it; };
const starOf = () => { const a = ok / Math.max(1, ok + bad); return a > .95 ? 3 : a > .85 ? 2 : 1; };

/* ---------- 1. 자리 익히기 ---------- */
function drill() {
  list = DRILL; let n = 0, tgt = '', rt = 0; const ring = () => 2.2 - (rt % 1) * 1.4; // 때 맞추기: 고리가 글쇠 테두리에 닿을 때 누르면 '딱!'
  const pick = () => { const g = list[idx].k; let j; do j = g[R() * g.length | 0]; while (j == tgt && g.length > 1); tgt = j; const [c, sh] = keyOf(j); lit(c, sh); rt = 0; $('kt').innerHTML = `<div><div style="font-size:72px;line-height:1">${j}</div><div style="font-size:15px;font-family:SB;color:var(--sub);margin-top:6px">${nameOf(j)} · ${n + 1}/12</div></div>`; };
  idx = Math.min(idx, list.length - 1);
  function load() { n = 0; tgt = ''; A.cur('keys', 0, idx); $('kq').innerHTML = `<b>${list[idx].n}</b>: ${[...list[idx].k].join(' ')}`; A.say(idx == 0 ? '왼손 검지는 ㄹ, 오른손 검지는 ㅓ 위에 올려요. 빛나는 자리를 눌러요.' : `${list[idx].n}을 익혀요.`); pick(); }
  st.key = (c, sh, j) => { if (!j) return; if (j == tgt) { const v = Math.abs(ring() - 1) < .2 ? 2 : 1; A.good(kb(c), v, v == 2 ? { t: '딱 맞춰!' } : { quiet: 1, mute: 1 }); ok++; fl(c, 1); A.snd.tick(); n++; stat(); if (n >= 12) { busy = 1; A.done('k0:' + list[idx].n, starOf()); if (idx + 1 < list.length) A.cur('keys', 0, idx + 1); A.snd.done(); A.W.cheer(); later(() => { busy = 0; idx++; if (idx >= list.length) { idx = list.length - 1; endLv('자리를 다 익혔어요!', starOf()); } else load(); }, 700); } else pick(); }
    else { bad++; A.miss(); fl(c, 0); A.snd.bad(); const [wc] = keyOf(tgt); A.say(`그건 ${jo(j, '이에요/예요')}. ${jo(tgt, '은/는')} ${jo(FN[FINGER[wc]], '으로/로')} 눌러요.`); stat(); } };
  st.say = () => A.voice.say(nameOf(tgt)); st.tick = dt => { rt += dt; }; st.next = () => { const t = aimKey(tgt); if (t && t.k == 'key') { t.ring = ring(); t.r = 24; t.lab = '고리가 닿을 때 톡'; } return t; }; load();
}

/* ---------- 2·3. 낱말·속담: 글자가 모이는 차례대로 ---------- */
function words(it, s0) {
  list = A.tut?.it || okList(it, lv == 1 ? TYPE_WORDS : lv == 2 ? PROVERB : null) || (lv == 1 ? shuffle(TYPE_WORDS).slice(0, 10) : lv == 2 ? shuffle(PROVERB.filter(p => p.length <= 14)).slice(0, 3) : LETTER(A.P.name)); idx = Math.min(idx, list.length - 1); // 한 판이 너무 길지 않게 짧은 속담 셋. 편지는 네 줄
  const show = () => { const s = list[idx], done = compose(seq.slice(0, pos)); $('kt').innerHTML = `<div><div style="font-size:${lv == 1 ? 46 : 26}px">${[...s].map((ch, i) => `<span style="color:${i < done.length - (pos < seq.length ? 1 : 0) ? 'var(--green)' : 'var(--ink)'}">${ch == ' ' ? '&nbsp;' : ch}</span>`).join('')}</div><div style="font-size:${lv == 1 ? 46 : 26}px;min-height:1.3em;border-top:2px dashed var(--line);margin-top:6px;color:var(--blue)">${done.replace(/ /g, '&nbsp;')}<span style="display:inline-block;width:3px;height:.9em;background:var(--red);vertical-align:-2px;animation:none"></span></div></div>`; const j = seq[pos]; if (j == ' ') lit('Space', 0); else if (j) { const [c, sh] = keyOf(j); lit(c, sh); } };
  function load() { seq = strokesOf(list[idx]); pos = 0; A.cur('keys', lv, idx, list); if (s0) { if (s0.pos > 0 && s0.pos < seq.length) pos = s0.pos; if (s0.ok >= 0) ok = s0.ok; if (s0.bad >= 0) bad = s0.bad; s0 = null; if (pos) st.snap && A.step(st.snap()); } $('kq').innerHTML = `${['', '낱말', '속담', '', '', '편지'][lv]} ${idx + 1}/${list.length}${lv == 5 ? '줄' : ''}`; show(); if (idx == 0) A.say(lv == 1 ? '빛나는 자리를 차례로 눌러요. 받침까지 치면 글자가 모여요.' : lv == 5 ? '세종대왕님께 고마운 마음을 편지로 써요. 띄어 쓸 곳에서는 띄어쓰기를 눌러요.' : '띄어 쓸 곳에서는 띄어쓰기를 눌러요.'); }
  st.snap = () => pos && pos < seq.length ? { pos, ok, bad } : null;
  st.key = (c, sh, j) => { const w = seq[pos]; if (c == 'Backspace' || c == 'Enter') return; const got = c == 'Space' ? ' ' : j; if (!got) return;
    if (got == w) { ok++; pos++; A.good(kb(c), 2, { quiet: 1, mute: 1 }); A.snd.tick(); fl(c, 1); stat(); show(); if (pos < seq.length) A.step(st.snap()); if (pos >= seq.length) { busy = 1; if (idx + 1 < list.length) { A.cur('keys', lv, idx + 1, list); A.step({ pos: 0, ok, bad }); } A.voice.say(list[idx]); A.snd.done(); A.W.cheer(); later(() => { busy = 0; idx++; if (idx >= list.length) { idx = list.length - 1; A.done('k' + lv + ':' + 'all', starOf()); if (lv == 5) A.ev('letter', { acc: ok / Math.max(1, ok + bad) }); endLv(lv == 1 ? `낱말 ${list.length}개를 쳤어요!` : lv == 5 ? '세종대왕님께 편지를 다 썼어요!' : `속담 ${list.length}개를 쳤어요!`, starOf()); } else load(); }, 900); } }
    else { bad++; A.miss(); fl(c, 0); A.snd.bad(); stat(); A.say(w == ' ' ? '여기서는 띄어 써요. 띄어쓰기를 눌러요.' : `${jo(got == ' ' ? '띄어쓰기' : got, '이/가')} 아니라 ${jo(w, '이에요/예요')}. ${jo(FN[FINGER[keyOf(w)[0]]], '으로/로')} 눌러요.`); } };
  st.say = () => A.voice.say(list[idx]); st.next = () => aimKey(seq[pos]); load();
}

/* ---------- 4. 소나기 낱말: 떨어지기 전에 치기 ---------- */
function rain() {
  const pool = shuffle([...TYPE_WORDS, ...WORDS[0], ...WORDS[1]].filter(w => w.length <= 4)); let fall = [], buf = [], life = 3, score = 0, sp = 0, spawn = 0, gone = 0, over = 0; const GOAL = 15; /* 열다섯 개를 잡으면 한 판 끝 */
  const box = $('kt'); box.style.display = 'block';
  const hud = () => { $('kq').innerHTML = `잡은 낱말 <b>${score}</b>/${GOAL}${A.P.best ? ` <small style="color:var(--sub)">(기록 ${A.P.best})</small>` : ''} &nbsp; ${Array.from({ length: 3 }, (_, i) => `<span style="display:inline-block;width:16px;height:20px;vertical-align:-4px;opacity:${i < life ? 1 : .2}">${IC.lamp}</span>`).join('')}`; };
  const typed = () => { let e = box.querySelector('#kin'); if (!e) { e = document.createElement('div'); e.id = 'kin'; e.style.cssText = 'position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:26px;color:var(--blue)'; box.append(e); } const s = compose(buf), hitAny = fall.some(f => f.k.slice(0, buf.length).join('') == buf.join('')); e.style.color = buf.length && !hitAny ? 'var(--red)' : 'var(--blue)'; e.textContent = s || ' '; };
  const add = () => { const w = pool[spawn++ % pool.length], e = document.createElement('div'); e.textContent = w; e.style.cssText = 'position:absolute;top:0;padding:4px 12px;border-radius:10px;background:#fff;box-shadow:0 2px 6px rgba(90,60,30,.3);font-size:24px;white-space:nowrap'; box.append(e); const bw = box.clientWidth; fall.push({ w, k: strokesOf(w), e, y: -10, x: 10 + R() * Math.max(10, bw - 110) }); };
  function load() { fall.forEach(f => f.e.remove()); fall = []; buf = []; life = 3; score = 0; sp = 0; gone = 0; over = 0; box.innerHTML = ''; A.cur('keys', 3, 0); hud(); typed(); lit(); A.say(`낱말이 떨어져요! 땅에 닿기 전에 쳐 보세요. ${GOAL}개를 잡으면 끝.`); later(() => !over && A.hush(), 4000); }
  st.key = (c, sh, j) => { if (over) return; if (c == 'Backspace') { buf.pop(); typed(); return; } if (c == 'Enter' || c == 'Space') { buf = []; typed(); return; } if (!j) return; buf.push(j); const s = buf.join('');
    const f = fall.find(f => f.k.join('') == s); if (f) { ok += buf.length; score++; const r = f.e.getBoundingClientRect(); A.good([r.left + r.width / 2, r.top + r.height / 2], 2, { t: '잡았다!' }); f.e.style.transition = 'transform .25s,opacity .25s'; f.e.style.transform = 'scale(1.4)'; f.e.style.opacity = 0; later(() => f.e.remove(), 260); fall = fall.filter(q => q != f); buf = []; A.snd.done(); A.voice.say(f.w); hud(); if (score % 5 == 0) A.W.cheer(); }
    else if (!fall.some(f => f.k.join('').startsWith(s))) { bad++; A.miss(); A.snd.bad(); fl(c, 0); } else { A.snd.tick(); fl(c, 1); } typed(); stat(); };
  // 가로 화면에서는 판이 낮아 낱말이 떨어질 자리가 좁다 → 왼쪽 마을 그림 위로 옮겨 넓게 떨어지게
  const place = () => { const side = document.body.classList.contains('side'), r = A.W.rect; if (side && box.parentElement != document.body) { box.dataset.css = box.style.cssText; const sp = document.createElement('div'); sp.id = 'ksp'; sp.style.cssText = 'flex:1;min-height:0;display:grid;place-items:center;color:var(--sub);font-size:15px'; sp.textContent = '← 낱말은 마을 위로 떨어져요'; box.before(sp); document.body.append(box); } else if (!side && box.parentElement == document.body) { box.style.cssText = box.dataset.css; const sp = $('ksp'); if (sp) { sp.before(box); sp.remove(); } else box.remove(); }
    if (side) Object.assign(box.style, { position: 'fixed', zIndex: 3, left: r.x + 10 + 'px', top: '66px', width: r.w - 20 + 'px', height: r.h - 76 + 'px', background: 'rgba(255,250,240,.6)', display: 'block' }); };
  st.off = () => { if (box.parentElement == document.body) box.remove(); };
  st.tick = dt => { if (over || !box.isConnected) return; place(); sp += dt; const H = box.clientHeight - 40, v = Math.max(20, H) / Math.max(4, 10 - score * .25); /* 화면 높이와 상관없이 땅까지 10초에서 시작해 점점 빨라짐 */ if (sp > Math.max(1.3, 3.2 - score * .09) || !fall.length) { sp = 0; if (fall.length < 5) add(); }
    for (const f of fall) { f.y += v * dt; f.e.style.transform = `translate(${f.x}px,${f.y}px)`; if (f.y > H) { f.dead = 1; f.e.remove(); life--; A.snd.bad(); hud(); } } fall = fall.filter(f => !f.dead);
    if (life <= 0 || score >= GOAL) { over = 1; const s = score >= GOAL ? 3 : score >= 8 ? 2 : 1, old = A.P.best || 0; A.done('k3:best', s); if (score > old) { A.P.best = score; A.save(); } endLv(score > old && old ? `새 기록! 낱말 ${score}개를 잡았어요!` : `낱말 ${score}개를 잡았어요!` + (old ? ` (가장 많이 잡은 기록 ${Math.max(old, score)}개)` : ''), s); } };
  st.next = () => { if (over) return null; const b = buf.join(''), can = fall.filter(f => f.k.slice(0, buf.length).join('') == b).sort((a, c) => c.y - a.y)[0]; if (!can) return buf.length ? aimKey('\b') : null; return aimKey(can.k[buf.length]); };
  st.say = () => fall[0] && A.voice.say(fall[0].w); st.fall = () => fall.map(f => f.w); st.life = () => life; st.score = () => score; load();
}

/* ---------- 5. 듣고 치기 ---------- */
function dict(it) {
  list = okList(it, TYPE_DICT) || shuffle(TYPE_DICT).slice(0, 3); idx = Math.min(idx, list.length - 1); let buf = [], peek = 0;
  const show = (res) => { const s = compose(buf); $('kt').innerHTML = `<div style="width:100%"><div style="font-size:15px;font-family:SB;color:var(--sub)">${peek > 0 ? '' : A.voice.on && A.voice.ok ? '잘 듣고 쳐요. 다 치면 확인' : '보이는 동안 외워서 쳐요. 다 치면 확인'}</div>${peek > 0 ? `<div style="font-size:26px">${list[idx]}</div>` : ''}<div style="font-size:26px;min-height:1.4em;color:var(--blue);word-break:break-all">${res || s.replace(/ /g, '&nbsp;') || '&nbsp;'}<span style="display:inline-block;width:3px;height:.9em;background:var(--red);vertical-align:-2px"></span></div></div>`; };
  function load() { buf = []; A.cur('keys', 4, idx, list); $('kq').innerHTML = `문장 ${idx + 1}/${list.length}`; lit(); peek = A.voice.on && A.voice.ok ? 0 : 4; show(); st.say(); if (!idx) A.say(A.voice.on && A.voice.ok ? '잘 듣고 문장을 쳐요. 다 치면 확인을 눌러요.' : '문장이 4초 동안 보여요. 외워서 쳐요.', false); }
  st.say = () => { if (A.voice.on && A.voice.ok) A.voice.say(list[idx], .8); else { peek = 4; show(); } };
  st.tick = dt => { if (peek > 0) { peek -= dt; if (peek <= 0) show(); } };
  st.key = (c, sh, j) => { if (c == 'Backspace') { buf.pop(); show(); return; } if (c == 'Space') { buf.push(' '); show(); return; } if (c == 'Enter') return check(); if (j) { buf.push(j); A.snd.tick(); show(); } };
  function check() { const a = list[idx].replace(/[.?!,]/g, ''), b = compose(buf).trim(); if (!b.trim()) return; let h = '', g = 0; const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) { const x = a[i] || '', y = b[i] || ''; if (x == y) { g++; h += y == ' ' ? '&nbsp;' : y; } else h += `<span style="color:var(--red);text-decoration:underline">${y == ' ' || !y ? '␣' : y}</span>`; }
    ok += g; bad += n - g; stat(); const s = g == n ? 3 : g / n > .85 ? 2 : 1; A.good($('kt'), s == 3 ? 2 : 1, s == 3 ? { t: '하나도 안 틀렸어요!' } : {}); A.done('k4:' + a, s); busy = 1; if (idx + 1 < list.length) A.cur('keys', 4, idx + 1, list); s == 3 ? (A.snd.done(), A.W.cheer()) : A.snd.bad();
    $('kt').innerHTML = `<div style="width:100%"><div style="font-size:24px">${h}</div><div style="font-size:24px;color:var(--green);margin-top:6px">${list[idx]}</div><div style="font-size:14px;font-family:SB;color:var(--sub)">${s == 3 ? '하나도 안 틀렸어요!' : '빨간 곳이 다른 곳이에요. 초록이 바른 문장이에요.'}</div></div>`;
    later(() => { busy = 0; idx++; if (idx >= list.length) { idx = list.length - 1; endLv('들은 문장을 다 쳤어요!', starOf()); } else load(); }, s == 3 ? 1600 : 3400); }
  st.next = () => { const want = strokesOf(list[idx].replace(/[.?!,]/g, '')), b = buf.join(''), g = 'kd' + idx; if (want.slice(0, buf.length).join('') != b) return aimKey('\b', { wait: 4, g }); return aimKey(buf.length >= want.length ? '\n' : want[buf.length], { wait: 4, g }); };
  load();
}
M.g = { get fall() { return st.fall?.() || []; }, get life() { return st.life?.(); }, get score() { return st.score?.(); }, get seq() { return seq; }, get pos() { return pos; }, get list() { return list; }, get idx() { return idx; }, get lv() { return lv; }, get want() { return want; }, get busy() { return busy; }, press: (c, sh) => press(c, sh) };
export default M;
