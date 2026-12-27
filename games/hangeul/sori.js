// 소리: 혀·입술을 손가락으로 움직여 ㄱㄴㅁㅅㅇ이 어디서 왔는지 보고, 획을 더하고, 하늘 점을 붙여 모음을 만들고, 받침을 옮겨 표준 발음을 익힌다
import write from './write.js';
import { SAY, WORDS, GAHOEK } from './data.js';
import { nameOf, soundOf, split, join, CHO, pp, jo } from './han.js';
import { $, IC, shuffle, mixAns, dragger, fly, R, later } from './ui.js';
let A, lv = 0, sub = null, list = [], idx = 0, st = {}, busy = 0, T = 0;
const LV = [
  { n: '입 모양 다섯 자', why: 'ㄱ ㄴ ㅁ ㅅ ㅇ은 혀·입술·이·목구멍 모양을 본떴어요', k: [...'ㄱㄴㅁㅅㅇ'].map(c => 's0:' + c) },
  { n: '획 더하기', why: 'ㄴ에 획을 더하면 ㄷ, ㄱ에 더하면 ㅋ', k: GAHOEK.map(q => 'g:' + q[1]) },
  { n: '하늘·땅·사람', why: '점(·)을 ㅡ, ㅣ 옆에 붙여 모음 만들기', k: [...'ㅏㅓㅗㅜㅑㅕㅛㅠ'].map(c => 's2:' + c) },
  { n: '소리 나는 대로', why: '옷이는 [오시]. 받침을 옮겨 보며 표준 발음 익히기', k: SAY.map(q => 's3:' + q.w) },
  { n: '첫소리·받침 찾기', why: '마을 물건 이름의 처음 소리와 받침 고르기', k: [] },
  { n: '글자 이름', why: 'ㄴ은 니은. 글자를 두 칸에 넣어 이름 짓기', k: [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'].map(c => 's5:' + c) }
];
const M = { name: '소리', why: '한글은 소리 내는 입의 모양을 본떠 만든 글자예요. 모양을 알면 왜 그렇게 생겼는지 저절로 외워져요.', view: 'nuri', init: a => A = a };
M.levels = () => { M.stop(); A.W.view('nuri'); A.levels(M, LV, i => M.start(A, i), A.hot('sori', 6)); };
M.lvName = l => LV[l]?.n;
M.start = (a, l, i = 0) => {
  A = a; M.stop(); lv = l; idx = i || 0; A.top('소리', LV[l].n);
  if (l == 1) { sub = write; write.start(A, 5, idx); return; }
  A.W.view(l == 4 ? 'make' : 'nuri'); const rs = A.take(); // 이어 하기: 그 판의 문제 목록
  [mouth, vowel, say, first, names][l == 0 ? 0 : l - 1](rs?.it || null);
};
M.tick = dt => { T += dt; if (sub) return sub.tick(dt); st.tick?.(dt); };
M.resize = () => sub ? sub.resize?.() : st.resize?.();
M.stop = () => { if (sub) { sub.stop(); sub = null; } st = {}; busy = 0; A?.hand.hide(); };
M.next = () => sub ? sub.next?.() : st.next?.();
M.snap = () => sub ? sub.snap?.() : null;
// 고르기 문제: 가만히 있으면 답 단추를, '다음'이 나오면 그 단추를 가리킨다
const pick = (box, ok, g) => { const n = box?.querySelector('[data-n]'); if (n) return { el: n, lab: '다음', k: 'next' }; const b = [...(box?.querySelectorAll('button') || [])].find(x => ok(x) && !x.disabled); return b ? { el: b, lab: '이것', wait: A.tut ? 1.2 : 4, g } : null; };
const next = (n, fin) => { busy = 0; idx++; if (idx >= n) fin(); else st.load(); };
const endLv = msg => { const s = Math.max(1, Math.round(LV[lv].k.reduce((a, k) => a + A.stars(k), 0) / Math.max(1, LV[lv].k.length)) || 3); A.finish(s, msg, lv < LV.length - 1 ? () => M.start(A, lv + 1) : null, () => M.start(A, lv)); };

/* ---------- 1. 입 옆모습: 혀·입술을 끌어 소리 자리 만들기 ---------- */
const NOSE = [[212, 262], [212, 150], [208, 104], [190, 92], [120, 90], [72, 104], [50, 116], [22, 124]], ORAL = [[212, 262], [212, 180], [200, 142], [140, 126], [92, 134], [60, 140], [20, 140]];
const MO = {
  ㄱ: { p: 'back', to: [184, 112], t: '혓등이 여린입천장에 닿는 모양', h: '혀 뒤쪽을 위로 올려 입천장 안쪽에 대 보세요', air: ORAL, hl: 'M118 110 L184 110 L196 172' },
  ㄴ: { p: 'tip', to: [80, 128], t: '혀끝이 윗잇몸에 닿는 모양', h: '혀끝을 윗니 뒤 잇몸에 붙여 보세요', air: NOSE, hl: 'M84 128 L84 164 L156 164' },
  ㅁ: { p: 'lip', to: [54, 141], t: '두 입술이 다물어진 모양', h: '아랫입술을 올려 입을 다물어 보세요', air: NOSE, hl: 'M40 122 L70 122 L70 152 L40 152 Z' },
  ㅅ: { p: 'tip', to: [80, 140], t: '이의 모양', h: '혀끝을 윗니 가까이 올려 이 사이로 바람을 내 보세요', air: [[212, 262], [212, 180], [200, 142], [140, 132], [96, 138], [72, 146], [20, 146]], hl: 'M56 156 L68 124 L80 156' },
  ㅇ: { p: 'throat', to: [226, 262], t: '목구멍의 모양', h: '목구멍 동그라미를 옆으로 끌어 열어 보세요', air: null, hl: '' }
};
const REST = { tip: [74, 152], back: [170, 138], lip: [54, 156], throat: [214, 262] };
function mouth() {
  list = [...'ㄱㄴㅁㅅㅇ']; let quiz = 0, qa = null, qk = 0, auto = 0, d0 = null, moved = 0, slip = 0; const cur = () => quiz ? qa : list[idx];
  A.panel(`<div class="ask"><div class="bb" id="sl" style="min-width:52px;height:52px;border-radius:14px;background:var(--p2);display:grid;place-items:center;font-size:34px"></div><div class="q" id="sq"></div><button class="ib" id="ssay" aria-label="듣기">${IC.ear}</button></div>
  <div style="flex:1;min-height:0;display:flex;gap:8px;align-items:stretch"><svg id="sv" viewBox="0 0 300 300" style="flex:1;min-width:0;height:100%;touch-action:none;border-radius:14px;background:#fbefe0"></svg></div><div class="opt" id="sopt" style="grid-template-columns:1fr 1fr 1fr;display:none"></div>`, .62);
  const sv = $('sv'), ps = { ...Object.fromEntries(Object.entries(REST).map(([k, v]) => [k, [...v]])) }, air = [];
  let goal = null, drag = 0, hit = 0, hlT = 0;
  const pose = () => { const o = {}; for (const k in REST) o[k] = ps[k]; return o; };
  const draw = () => {
    const { tip: [tx, ty], back: [bx, by], lip: [, ly], throat: [gx] } = pose(), r = 6 + (gx - 214) * .8, L = cur(), m = MO[L];
    const tongue = `M70 164 C68 158 ${tx - 7} ${ty + 5} ${tx} ${ty} C${tx + 24} ${ty - 8} ${bx - 50} ${by - 8} ${bx} ${by} C${bx + 18} ${by + 4} 202 ${by + 22} 202 196 L200 250 C170 236 120 212 96 192 C84 182 74 174 70 164 Z`;
    const lb = (x, y, t, c = '#7b6b5a', a = 'start') => `<text x="${x}" y="${y}" font-size="11.5" fill="${c}" font-family="SB" text-anchor="${a}">${t}</text>`;
    let h = `<path d="M300 0 L122 0 C104 10 96 30 94 50 C92 62 88 74 82 84 L46 104 C40 108 42 116 50 117 L62 118 C56 122 52 128 50 134 C48 140 48 146 50 152 C52 160 56 166 58 172 C60 186 64 196 76 206 C92 216 120 220 140 226 L152 300 L300 300 Z" fill="#f2c7a5"/>
    <path d="M62 113 C92 92 150 84 196 88 C218 90 228 106 228 128 L228 300 L196 300 L196 236 C150 220 100 196 74 168 L66 150 L66 128 Z" fill="#9d3f55"/>
    <path d="M74 126 C82 116 96 110 116 107 C136 104 150 104 160 104" stroke="#f6e7d4" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M158 104 C182 106 196 114 200 134" stroke="#e98a96" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="${tongue}" fill="#e46f7f" stroke="#b9485b" stroke-width="2"/>
    <path d="M64 124 L73 124 L72 143 L66 143 Z" fill="#fff" stroke="#d9c8b4"/><path d="M65 149 L72 149 L73 164 L66 164 Z" fill="#fff" stroke="#d9c8b4"/>
    <ellipse cx="54" cy="131" rx="11" ry="8" fill="#d9776e"/><ellipse cx="54" cy="${ly}" rx="11" ry="8" fill="#d9776e"/>
    <path d="M204 252 Q212 246 220 252" stroke="#7d2a3a" stroke-width="2" fill="none"/><circle cx="212" cy="262" r="${r}" fill="none" stroke="#7d2a3a" stroke-width="3"/>
    ${lb(24, 96, '코')}${lb(4, 140, '입술')}${lb(128, 182, '혀', '#fff', 'middle')}${lb(132, 99, '입천장', '#f6e7d4', 'middle')}${lb(232, 266, '목구멍')}${lb(102, 124, '잇몸', '#f6e7d4', 'middle')}`;
    for (const q of air) h += `<circle cx="${q.x}" cy="${q.y}" r="3.2" fill="#3f8fd2" opacity="${q.a}"/>`;
    if (hit && m.hl) h += `<path d="${m.hl}" stroke="#cf4a2e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${Math.min(1, hlT * 2)}" stroke-dasharray="400" stroke-dashoffset="${400 - Math.min(400, hlT * 500)}"/>`;
    if (hit && L == 'ㅇ') h += `<circle cx="212" cy="262" r="${r + 6}" fill="none" stroke="#cf4a2e" stroke-width="7" opacity="${Math.min(1, hlT * 2)}"/>`;
    if (goal && !hit) { const [x, y] = m.to, [hx, hy] = ps[m.p]; h += `<circle cx="${x}" cy="${y}" r="${12 + Math.sin(T * 5) * 2}" fill="rgba(226,163,44,.25)" stroke="#e2a32c" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="${hx}" cy="${hy}" r="13" fill="rgba(47,93,138,.18)" stroke="#2f5d8a" stroke-width="3"/><circle cx="${hx}" cy="${hy}" r="4" fill="#2f5d8a"/>`; }
    sv.innerHTML = h;
  };
  const svp = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(sv.getScreenCTM().inverse()); return [p.x, p.y]; };
  const setU = (part, u) => { const a = REST[part], b = MO[cur()].p == part ? MO[cur()].to : a; ps[part] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const uOf = ([x, y]) => { const m = MO[cur()], a = REST[m.p], b = m.to, dx = b[0] - a[0], dy = b[1] - a[1]; return Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); };
  $('ssay').onclick = () => A.voice.say(soundOf(cur()));
  sv.onpointerdown = e => { if (!goal || hit || quiz) return; const m = MO[cur()], [x, y] = svp(e), [hx, hy] = ps[m.p]; if (Math.hypot(x - hx, y - hy) > 40) { A.hand.hide(); point(); return; } drag = 1; d0 = [e.clientX, e.clientY]; moved = 0; A.hand.hide(); try { sv.setPointerCapture(e.pointerId); } catch { } A.snd.on(); };
  sv.onpointermove = e => { if (!drag) return; moved = Math.max(moved, Math.hypot(e.clientX - d0[0], e.clientY - d0[1])); if (moved < 12) return; const m = MO[cur()], u = uOf(svp(e)); setU(m.p, u); if (u > .9) { drag = 0; done(); } };
  // 혀·입술을 끌지 않고 톡 누르면 저절로 제자리까지 움직인다
  sv.onpointerup = sv.onpointercancel = e => { if (drag) { drag = 0; if (e.type == 'pointerup' && moved < 12 && !hit) auto = .001; else A.snd.tick(); } };
  const point = () => { const m = MO[cur()], r = sv.getBoundingClientRect(), k = Math.min(r.width, r.height) / 300, ox = r.left + (r.width - 300 * k) / 2, oy = r.top + (r.height - 300 * k) / 2, a = ps[m.p], b = m.to; A.hand.path([[ox + a[0] * k, oy + a[1] * k], [ox + b[0] * k, oy + b[1] * k]], 1.1); };
  const hpos = () => { const m = MO[cur()], P = new DOMPoint(...ps[m.p]).matrixTransform(sv.getScreenCTM()); return [P.x, P.y]; };
  function done() { const L = cur(), m = MO[L]; hit = 1; hlT = 0; setU(m.p, 1); A.good(hpos()); A.snd.done(); A.W.cheer(); A.done('s0:' + L, 3); A.ev('mouth', { n: list.filter(c => A.stars('s0:' + c)).length }); A.cur('sori', 0, idx + 1); if (m.air) for (let i = 0; i < 14; i++) air.push({ t: -i * .12, a: 0, x: 0, y: 0 }); A.voice.say(soundOf(L)); $('sq').innerHTML = `<b>${L}</b> ${m.t}`; A.say(`${nameOf(L)}: ${m.t}${pp(m.t, '을/를')} 본떴어요.`, false); later(() => { if (st.load == load) next(5, startQuiz); }, 3400); }
  function load() { const L = cur(), m = MO[L]; hit = 0; air.length = 0; for (const k in REST) ps[k] = [...REST[k]]; goal = 1; $('sl').textContent = L; $('sq').innerHTML = m.h; A.say(m.h, `${nameOf(L)}. ${m.h}`); later(() => st.load == load && !hit && !drag && point(), 900); A.cur('sori', 0, idx); }
  function startQuiz() { quiz = 1; let n = 0; const ask = () => { if (n >= 3) { endLv('입 모양 다섯 자를 다 알아요!'); return; } const L = shuffle(list)[0]; qa = L; qk++; slip = 0; for (const k in REST) ps[k] = [...REST[k]]; setU(MO[L].p, 1); hit = 0; goal = 0; air.length = 0; $('sl').textContent = '?'; $('sq').innerHTML = '이 입 모양에서 온 글자는?'; A.say('이 입 모양에서 온 글자는 무엇일까요?');
    const o = $('sopt'); o.style.display = 'grid'; o.innerHTML = mixAns(L, shuffle(list.filter(c => c != L)).slice(0, 2)).map(c => `<button data-c="${c}">${c}</button>`).join(''); o.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || b.disabled) return; if (b.dataset.c == qa) { b.className = 'y'; A.good(b, slip ? 1 : 2); A.snd.great(); hit = 1; hlT = 0; $('sl').textContent = qa; A.say(`맞아요! ${qa}: ${MO[qa].t}`); [...o.children].forEach(x => x.disabled = true); n++; later(ask, 2200); } else { b.className = 'n'; b.disabled = true; slip = 1; A.miss(); A.snd.bad(); A.say(`${jo(b.dataset.c, '은/는')} ${MO[b.dataset.c].t}${pp(MO[b.dataset.c].t, '이에요/예요')}. 다시 골라 봐요.`); } }; };
    ask(); }
  st = { load, next: () => { if (quiz) return pick($('sopt'), b => b.dataset.c == qa, 'mq' + qk); if (!goal || hit || drag || auto) return null; const [x, y] = hpos(); return { x, y, lab: '끌거나 톡', k: 'mouth' }; },
    tick: dt => { hlT += dt; if (auto && !hit) { auto += dt * 1.6; setU(MO[cur()].p, Math.min(1, auto)); if (auto >= 1) { auto = 0; done(); } } for (const k in REST) if (!drag && !hit && !quiz && !auto) { const a = REST[k]; ps[k][0] += (a[0] - ps[k][0]) * Math.min(1, dt * 6); ps[k][1] += (a[1] - ps[k][1]) * Math.min(1, dt * 6); } const m = MO[cur()];
    if (m?.air) for (const q of air) { q.t += dt; if (q.t < 0) continue; const P = m.air, f = q.t * 1.6 % 1 * (P.length - 1), i = f | 0, u = f - i; q.x = P[i][0] + (P[i + 1][0] - P[i][0]) * u; q.y = P[i][1] + (P[i + 1][1] - P[i][1]) * u; q.a = Math.min(1, q.t * 3) * (q.t > 2.6 ? Math.max(0, 1 - (q.t - 2.6) * 2) : 1); }
    if (cur() == 'ㅇ' && hit) ps.throat[0] = 226 + Math.sin(T * 30) * 1.2; draw(); } };
  if (idx >= list.length) startQuiz(); else load(); // 다섯 자를 다 하고 나갔으면 바로 문제로
}

/* ---------- 3. 하늘·땅·사람: 점을 끌어 붙여 모음 만들기 ---------- */
const VW = { ㅏ: ['ㅣ', 'R', 1], ㅓ: ['ㅣ', 'L', 1], ㅗ: ['ㅡ', 'U', 1], ㅜ: ['ㅡ', 'D', 1], ㅑ: ['ㅣ', 'R', 2], ㅕ: ['ㅣ', 'L', 2], ㅛ: ['ㅡ', 'U', 2], ㅠ: ['ㅡ', 'D', 2] };
const formed = (b, z) => { for (const k in VW) { const v = VW[k]; if (v[0] == b && v[1] == z[0] && v[2] == z[1]) return k; } return null; };
function vowel() {
  list = Object.keys(VW); idx = Math.min(idx, list.length - 1);
  A.panel(`<div class="ask"><div class="bb" id="sl" style="min-width:52px;height:52px;border-radius:14px;background:var(--p2);display:grid;place-items:center;font-size:34px"></div><div class="q" id="sq"></div><button class="ib" id="ssay" aria-label="듣기">${IC.ear}</button></div>
  <div style="display:flex;gap:6px;justify-content:center;flex:none" id="sleg"></div>
  <div id="vb" style="flex:1;min-height:0;position:relative;border-radius:14px;background:#fffaf0;box-shadow:inset 0 0 0 2px var(--line);touch-action:none"></div>
  <div class="tray" id="vt" style="min-height:58px"></div>`, .64);
  $('sleg').innerHTML = [['·', '하늘', '둥근 하늘'], ['ㅡ', '땅', '평평한 땅'], ['ㅣ', '사람', '서 있는 사람']].map(([c, n, s]) => `<div style="display:flex;align-items:center;gap:6px;background:var(--p2);border-radius:12px;padding:4px 10px 4px 6px"><span class="bb" style="font-size:24px;width:26px;text-align:center">${c}</span><span style="font-size:13px;line-height:1.2"><b style="font-size:14px">${n}</b><br>${s}</span></div>`).join('');
  let z = null, base = '';
  const B = $('vb'), zones = () => { const r = B.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.min(r.width, r.height) * .28; return base == 'ㅣ' ? { R: [cx + d, cy], L: [cx - d, cy] } : { U: [cx, cy - d], D: [cx, cy + d] }; };
  const draw = (made) => {
    const r = B.getBoundingClientRect(), s = Math.min(r.width, r.height), L = s * .62, w = Math.max(10, s * .07), Z = zones(); let h = `<div style="position:absolute;left:50%;top:50%;width:${base == 'ㅣ' ? w : L}px;height:${base == 'ㅣ' ? L : w}px;transform:translate(-50%,-50%);background:#2b2420;border-radius:${w}px"></div>`;
    for (const k in Z) { const [x, y] = Z[k], on = z && z[0] == k; h += `<div style="position:absolute;left:${x - r.left}px;top:${y - r.top}px;width:${s * .2}px;height:${s * .2}px;transform:translate(-50%,-50%);border-radius:50%;border:3px dashed ${on ? 'transparent' : '#e2a32c'};background:${on ? 'none' : 'rgba(226,163,44,.08)'}"></div>`; if (on) for (let i = 0; i < z[1]; i++) { const o = z[1] == 2 ? (i ? 1 : -1) * s * .09 : 0, hz = base == 'ㅣ', bar = made ? (hz ? [s * .17, w] : [w, s * .17]) : [w * 1.5, w * 1.5]; h += `<div style="position:absolute;left:${x - r.left + (hz ? -(k == 'R' ? 1 : -1) * (made ? s * .05 : 0) : o)}px;top:${y - r.top + (hz ? o : (k == 'U' ? 1 : -1) * (made ? s * .05 : 0))}px;width:${bar[0]}px;height:${bar[1]}px;transform:translate(-50%,-50%);background:#cf4a2e;border-radius:${w}px;transition:all .5s"></div>`; } }
    B.innerHTML = h;
  };
  const tray = n => { $('vt').innerHTML = Array.from({ length: n }, () => `<div class="tile" style="border-radius:50%;width:58px"><span style="width:18px;height:18px;border-radius:50%;background:#cf4a2e;display:block"></span></div>`).join(''); [...$('vt').children].forEach(t => dragger(t, { drop, tap: () => { if (busy) return; const p = zones()[VW[list[idx]][1]]; if (p) fly(t, p[0], p[1], drop); } })); };
  function drop(x, y) {
    if (busy) return false; const Z = zones(); let best = null, bd = 1e9; for (const k in Z) { const d = Math.hypot(x - Z[k][0], y - Z[k][1]); if (d < bd) { bd = d; best = k; } }
    const r = B.getBoundingClientRect(); if (bd > Math.min(r.width, r.height) * .3) { A.say(base == 'ㅣ' ? '점을 사람(ㅣ)의 왼쪽이나 오른쪽 동그라미에 놓아요.' : '점을 땅(ㅡ)의 위나 아래 동그라미에 놓아요.'); return false; }
    if (z && z[0] != best) z = [best, 1]; else z = [best, z ? 2 : 1]; A.snd.put(); draw(); check(); return true;
  }
  function check() {
    const L = list[idx], v = VW[L], f = formed(base, z);
    if (f == L) { busy = 1; later(() => draw(1), 120); A.good(zones()[v[1]]); A.snd.done(); A.W.cheer(); A.done('s2:' + L, 3); if (idx + 1 < list.length) A.cur('sori', 2, idx + 1); $('sl').textContent = L; A.say(`${L} 완성! 점이 짧은 획이 되었어요.`, nameOf(L)); later(() => next(list.length, () => endLv('하늘·땅·사람으로 모음 여덟 개를 만들었어요!')), 2300); return; }
    if (z[0] != v[1]) { A.miss(); A.snd.bad(); A.say(`이렇게 붙이면 ${jo(f, '이에요/예요')}. ${jo(L, '은/는')} 점이 ${{ R: '오른쪽', L: '왼쪽', U: '위', D: '아래' }[v[1]]}에 있어요.`); A.voice.say(nameOf(f)); later(() => { z = null; draw(); tray(v[2]); }, 1500); return; }
    if (z[1] < v[2]) A.say(v[2] == 2 ? '하나 더 붙여요. 점이 두 개예요.' : '');
  }
  function load() { const L = list[idx], v = VW[L]; base = v[0]; z = null; busy = 0; $('sl').textContent = L; $('sq').innerHTML = `<b>${L}</b> 만들기: 하늘 점 ${v[2]}개를 ${v[0] == 'ㅣ' ? '사람(ㅣ)' : '땅(ㅡ)'} ${{ R: '오른쪽', L: '왼쪽', U: '위', D: '아래' }[v[1]]}에`; tray(v[2]); requestAnimationFrame(() => draw()); A.say(`${jo(nameOf(L), '을/를')} 만들어요. 점을 끌어다 붙여요.`, nameOf(L)); A.cur('sori', 2, idx);
    if (idx < 2) later(() => { const t = $('vt')?.firstElementChild, Z = zones(); if (!t || z || !Z[v[1]]) return; const a = t.getBoundingClientRect(); A.hand.path([[a.left + 29, a.top + 29], Z[v[1]]], 1.3); later(() => A.hand.hide(), 4000); }, 700); }
  $('ssay').onclick = () => A.voice.say(nameOf(list[idx]));
  st = { load, resize: () => draw(busy), next: () => { const t = !busy && [...($('vt')?.children || [])].find(e => !e.classList.contains('gone')); return t ? { el: t, lab: '끌거나 톡', k: 'dot' } : null; } }; load();
}

/* ---------- 4. 소리 나는 대로: 받침을 끌어 옮기거나, 들리는 소리 고르기 ---------- */
function say(it) {
  list = it ? it.map(w => SAY.find(q => q.w == w)) : shuffle(SAY).slice(0, 8); if (!list.length || list.some(q => !q)) throw Error('없는 문제'); idx = Math.min(idx, list.length - 1);
  A.panel(`<div class="ask"><div class="q" id="sq"></div><button class="ib" id="ssay" aria-label="듣기">${IC.ear}</button></div>
  <div id="sw" style="flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px"></div><div class="opt" id="sopt"></div><div class="why" id="swhy" style="display:none"></div>`, .6);
  const big = (t, hl = []) => `<div style="display:flex;gap:6px">${[...t].map((c, i) => `<span class="bb" style="font-size:46px;min-width:62px;height:70px;display:grid;place-items:center;border-radius:14px;background:${hl.includes(i) ? '#fde3da' : 'var(--p2)'};color:${hl.includes(i) ? 'var(--red)' : 'var(--ink)'}">${c}</span>`).join('')}</div>`;
  const diff = (a, b) => [...b].map((c, i) => c != a[i] ? i : -1).filter(i => i >= 0);
  function show(q) { if (idx + 1 < list.length) A.cur('sori', 3, idx + 1, list.map(q => q.w)); $('swhy').style.display = ''; $('swhy').innerHTML = `<b>${q.w} → [${q.p}]</b> ${q.r}. <span style="color:var(--sub);font-size:13px">표준 발음법 ${q.n}</span>`; A.voice.say(q.p); A.done('s3:' + q.w, 3); A.W.cheer(); A.snd.done(); later(() => $('sopt').innerHTML = `<button data-n style="background:var(--red);color:#fff;box-shadow:none;grid-column:1/-1">${idx + 1 >= list.length ? '다 했어요' : '다음'}</button>`, 300); }
  $('sopt').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.hasAttribute('data-n')) { next(list.length, () => endLv('소리 나는 대로 읽기를 익혔어요!')); return; } const q = list[idx]; if (b.dataset.c == q.p) { b.className = 'y'; A.good(b, $('sopt').querySelector('.n') ? 1 : 2); [...$('sopt').children].forEach(x => x.disabled = true); $('sw').innerHTML = big(q.w) + `<div style="font-size:22px">▼</div>` + big(q.p, diff(q.w, q.p)); show(q); } else { b.className = 'n'; b.disabled = true; A.miss(); A.snd.bad(); A.say(b.dataset.c == q.w ? '글자 그대로 읽지 않아요. 입에서 편하게 나는 소리를 골라요.' : `[${b.dataset.c}]로는 소리 나지 않아요.`); } };
  $('ssay').onclick = () => A.voice.say(list[idx].p);
  function load() {
    const q = list[idx]; $('swhy').style.display = 'none'; $('sopt').innerHTML = ''; A.cur('sori', 3, idx, list.map(q => q.w));
    if (q.m == 'link') {
      const ws = [...q.w], i = ws.findIndex((c, j) => split(c)?.[2] && split(ws[j + 1] || '')?.[0] == 'ㅇ'), a = split(ws[i]), b = split(ws[i + 1]);
      $('sq').innerHTML = `<b>${q.w}</b>: 받침 <b>${a[2]}</b>${pp(a[2], '을/를')} 옆 글자로 옮겨 보세요`; A.say(`받침 ${jo(a[2], '을/를')} 끌어서 옆 글자의 ㅇ 자리에 놓아 보세요.`);
      $('sw').innerHTML = `<div style="display:flex;gap:6px;align-items:flex-end">${ws.map((c, j) => j == i ? `<span style="display:flex;flex-direction:column;align-items:center;gap:4px"><span class="bb" style="font-size:46px;min-width:62px;height:70px;display:grid;place-items:center;border-radius:14px;background:var(--p2)">${join(a[0], a[1])}</span><span class="tile j" id="sj">${a[2]}</span></span>` : j == i + 1 ? `<span id="sd" class="bb" style="font-size:46px;min-width:62px;height:70px;display:grid;place-items:center;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 3px #e2a32c">${c}</span>` : `<span class="bb" style="font-size:46px;min-width:62px;height:70px;display:grid;place-items:center;border-radius:14px;background:var(--p2)">${c}</span>`).join('')}</div>`;
      const sj = $('sj'); dragger(sj, { tap: () => { const r = $('sd').getBoundingClientRect(); fly(sj, r.left + r.width / 2, r.top + r.height / 2, (x, y) => mv(x, y)); }, drop: (x, y) => mv(x, y) }); const mv = (x, y) => { const r = $('sd').getBoundingClientRect(); if (x < r.left - 30 || x > r.right + 30 || y < r.top - 40 || y > r.bottom + 40) { A.say('옆 글자 위에 놓아요.'); return false; } const nw = ws.map((c, j) => j == i ? join(a[0], a[1]) : j == i + 1 ? join(q.to || a[2], b[1], b[2]) : c).join(''); $('sw').innerHTML = big(q.w) + `<div style="font-size:22px">▼</div>` + big(nw, [i + 1]); A.good([r.left + r.width / 2, r.top - 12]); show(q); return true; };
      later(() => { const s = $('sj'), d = $('sd'); if (!s || !d || idx > 1) return; const p = s.getBoundingClientRect(), r = d.getBoundingClientRect(); A.hand.path([[p.left + 27, p.top + 29], [r.left + r.width / 2, r.top + r.height / 2]], 1.2); later(() => A.hand.hide(), 3600); }, 800);
    } else {
      $('sq').innerHTML = `<b>${q.w}</b>${pp(q.w, '은/는')} 어떻게 소리 날까요?`; A.say(`${q.w}, 어떻게 소리 날까요?`, false); $('sw').innerHTML = big(q.w);
      $('sopt').style.gridTemplateColumns = '1fr 1fr 1fr'; $('sopt').innerHTML = mixAns(q.p, q.x.filter(x => x != q.p).slice(0, 2)).map(c => `<button data-c="${c}">[${c}]</button>`).join('');
    }
  }
  st = { load, next: () => { const j = $('sj'); if (j && !j.classList.contains('gone') && $('swhy').style.display == 'none') return { el: j, lab: '끌거나 톡', k: 'move' }; return pick($('sopt'), b => b.dataset.c == list[idx].p, 'sa' + idx); } }; load();
}

/* ---------- 5. 첫소리·받침 찾기: 마을 물건을 보고 고르기 ---------- */
function first(it) {
  const ws = shuffle([...WORDS[0], ...WORDS[1]]).slice(0, 8); list = A.tut?.it || (it ? it.map(x => { const [w, k] = x.split(':'); return { w, k }; }) : ws.map((w, i) => ({ w, k: split(w.at(-1))[2] && i % 2 ? 'j' : 'c' }))); if (!list.length || list.some(q => !split(q.w?.[0]) || !(q.k == 'c' || q.k == 'j' && split(q.w.at(-1))?.[2]))) throw Error('없는 문제'); idx = Math.min(idx, list.length - 1); let wrong = 0;
  A.panel(`<div class="ask"><div class="q" id="sq"></div><button class="ib" id="ssay" aria-label="듣기">${IC.ear}</button></div><div id="sw" style="flex:1;min-height:0;display:grid;place-items:center"></div><div class="opt" id="sopt" style="grid-template-columns:1fr 1fr 1fr"></div><div class="why" id="swhy" style="display:none"></div>`, .5);
  const POOL = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ';
  $('ssay').onclick = () => A.voice.say(list[idx].w);
  $('sopt').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.hasAttribute('data-n')) { next(list.length, () => endLv('첫소리와 받침을 잘 찾았어요!')); return; } const q = list[idx], ans = q.k == 'c' ? split(q.w[0])[0] : split(q.w.at(-1))[2], c = b.dataset.c;
    if (c == ans) { b.className = 'y'; A.ev('first', { once: !wrong }); if (idx + 1 < list.length) A.cur('sori', 4, idx + 1, list.map(q => q.w + ':' + q.k)); A.good(b, $('sopt').querySelector('.n') ? 1 : 2); [...$('sopt').children].forEach(x => x.disabled = true); A.snd.done(); A.W.cheer(); A.W.show(q.w); A.done('s4:' + q.w, 3); A.say(`맞아요! ${q.w}의 ${q.k == 'c' ? '첫소리는' : '받침은'} ${ans}.`, `맞아요. ${q.w}`); later(() => { $('sopt').innerHTML = `<button data-n style="background:var(--red);color:#fff;box-shadow:none;grid-column:span 3">${idx + 1 >= list.length ? '다 했어요' : '다음'}</button>`; }, 600); }
    else { wrong++; b.className = 'n'; b.disabled = true; A.miss(); A.snd.bad(); const p = q.k == 'c' ? split(q.w[0]) : split(q.w.at(-1)), m = q.k == 'c' ? join(c, p[1], p[2]) : join(p[0], p[1], c); A.say(`${jo(c, '이면/면')} ‘${m}’${pp(m, '이/가')} 돼요. 다시 들어 봐요.`, `${jo(c, '이면/면')} ${m}`); } };
  function load() { const q = list[idx], ans = q.k == 'c' ? split(q.w[0])[0] : split(q.w.at(-1))[2], other = shuffle([...POOL].filter(c => c != ans)).slice(0, 2); wrong = 0; A.cur('sori', 4, idx, list.map(q => q.w + ':' + q.k)); A.W.clearTable(); later(() => A.W.show(q.w), 200);
    $('sq').innerHTML = `<b>${q.w}</b>의 ${q.k == 'c' ? '첫소리는' : '받침(끝소리)은'}?`; $('sw').innerHTML = `<span class="bb" style="font-size:58px;letter-spacing:6px">${[...q.w].map((ch, i) => (q.k == 'c' && i == 0) || (q.k == 'j' && i == q.w.length - 1) ? `<span style="color:var(--red)">${ch}</span>` : ch).join('')}</span>`;
    $('sopt').innerHTML = mixAns(ans, other).map(c => `<button data-c="${c}">${c}</button>`).join(''); A.say(`${q.w}. ${q.k == 'c' ? '처음 소리를' : '받침을'} 골라요.`, q.w); }
  const ansOf = q => q.k == 'c' ? split(q.w[0])[0] : split(q.w.at(-1))[2];
  st = { load, next: () => pick($('sopt'), b => b.dataset.c == ansOf(list[idx]), 'sf' + idx) }; load();
}
/* ---------- 6. 글자 이름: 글자 하나를 두 자리(첫소리·받침)에 넣으면 이름이 된다. 그다음 이름과 글자를 짝지어 묻는다 ---------- */
const NL = [...'ㄴㄹㅁㅂㅇㅈㅊㅋㅌㅍㅎㄱㄷㅅ'], LIKE = { ㄱ: 'ㅋㄴ', ㅋ: 'ㄱㅌ', ㄴ: 'ㄷㄹ', ㄷ: 'ㅌㄴ', ㅌ: 'ㄷㅍ', ㄹ: 'ㄷㅌ', ㅁ: 'ㅂㅇ', ㅂ: 'ㅍㅁ', ㅍ: 'ㅂㅌ', ㅅ: 'ㅈㅊ', ㅈ: 'ㅊㅅ', ㅊ: 'ㅈㅎ', ㅇ: 'ㅎㅁ', ㅎ: 'ㅇㅊ' };
function names(it) {
  const good = q => typeof q == 'string' && NL.includes(q.at(-1)) && /^[?=]?.$/.test(q), nw = [...NL].sort((a, b) => (A.stars('s5:' + a) > 0) - (A.stars('s5:' + b) > 0)).slice(0, 7);
  list = it || [...nw, ...shuffle(nw).slice(0, 5).map((c, i) => '?='[i % 2] + c)]; if (!list.length || !list.every(good)) throw Error('없는 문제'); idx = Math.min(idx, list.length - 1); let got = [], wrong = 0;
  A.panel(`<div class="ask"><div class="q" id="sq"></div><button class="ib" id="ssay" aria-label="듣기">${IC.ear}</button></div><div id="sw" style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:10px"></div><div class="tray" id="nt" style="min-height:72px"></div><div class="opt" id="sopt" style="grid-template-columns:1fr 1fr 1fr"></div>`, .56);
  const cur = () => list[idx].at(-1), quiz = () => list[idx].length > 1 ? list[idx][0] : '', odd = c => 'ㄱㄷㅅ'.includes(c);
  $('ssay').onclick = () => { if (quiz() == '?' && !busy) A.voice.say('이 글자의 이름은?'); else A.voice.say(nameOf(cur())); };
  /* 이름 두 글자: 빈 자리는 점선. 왼쪽은 □ㅣ, 오른쪽은 으+□ (기역·디귿·시옷만 여·그·오) */
  const box = (on, s, z) => on ? `<span class="nc on">${on}</span>` : `<span class="nc" data-z="${z}" style="${s}"></span>`;
  const frame = () => { const c = cur(), [a, b] = [...nameOf(c)], [bc, bv] = split(b), up = join(bc, bv); $('sw').innerHTML = got[0] && got[1] ? [a, b].map(t => `<div class="nb full"><b>${t}</b></div>`).join('') : `<div class="nb"${got[0] ? '' : ' data-z="0"'}>${got[0] ? `<b>${a}</b>` : '<span class="nc" style="left:9%;top:24%;width:44%;height:50%"></span><b class="v">ㅣ</b>'}</div><div class="nb"${got[1] ? '' : ' data-z="1"'}>${got[1] ? `<b>${b}</b>` : `<b class="u">${up}</b><span class="nc" style="left:24%;top:55%;width:52%;height:38%"></span>`}</div>`; };
  const zone = i => { const e = $('sw').querySelector(`[data-z="${i}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  const drop = (x, y) => { if (busy) return false; let k = -1; for (const i of [0, 1]) { const z = zone(i); if (z && Math.hypot(x - z[0], y - z[1]) < z[2] * .85) k = i; } if (k < 0) { A.say('점선 칸에 놓아요.'); return false; } put(k); return true; };
  function put(k) { const c = cur(), nm = nameOf(c); got[k] = 1; A.snd.put(); frame(); if (got[0] && got[1]) { busy = 1; got.done = 1; frame(); A.good($('sw')); A.snd.done(); A.W.cheer(); A.done('s5:' + c, 3); A.ev('names', { n: NL.filter(q => A.stars('s5:' + q)).length }); if (idx + 1 < list.length) A.cur('sori', 5, idx + 1, list); A.say(odd(c) ? `${jo(c, '은/는')} ${nm}! ${{ ㄱ: '기윽이 아니라 기역', ㄷ: '디읃이 아니라 디귿', ㅅ: '시읏이 아니라 시옷' }[c]}이에요.` : `${jo(c, '은/는')} ${nm}! 이름 처음과 끝에 ${jo(c, '이/가')} 들어 있어요.`, nm); later(go, 2300); } else A.voice.say([...nm][k]); }
  const go = () => next(list.length, () => endLv('글자마다 이름이 있어요. 잘 불러 주었어요!'));
  $('sopt').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || busy) return; const c = cur(); if (b.dataset.c == c) { busy = 1; b.className = 'y'; A.good(b, wrong ? 1 : 2); A.snd.done(); A.W.cheer(); $('sw').innerHTML = `<div class="nb full"><b>${c}</b></div><div class="nn">${nameOf(c)}</div>`; if (idx + 1 < list.length) A.cur('sori', 5, idx + 1, list); A.say(`맞아요! ${jo(c, '은/는')} ${nameOf(c)}.`, nameOf(c)); later(go, 1700); } else { wrong++; b.className = 'n'; b.disabled = true; A.miss(); A.snd.bad(); A.say(`${jo(b.dataset.c, '은/는')} ${nameOf(b.dataset.c)}. 다시 골라 봐요.`, nameOf(b.dataset.c)); } };
  function load() {
    const c = cur(), z = quiz(); got = []; wrong = 0; busy = 0; A.cur('sori', 5, idx, list); $('nt').style.display = z ? 'none' : ''; $('sopt').style.display = z ? '' : 'none';
    if (z) { const o = mixAns(c, [...LIKE[c]]); $('sopt').innerHTML = o.map(q => `<button data-c="${q}" style="min-height:72px;font-size:${z == '?' ? 22 : 36}px">${z == '?' ? nameOf(q) : q}</button>`).join(''); $('sw').innerHTML = z == '?' ? `<div class="nb full"><b>${c}</b></div>` : `<div class="nn">${nameOf(c)}</div>`; $('sq').innerHTML = z == '?' ? '이 글자의 이름은?' : `<b>${nameOf(c)}</b>은 어느 글자?`; A.say(z == '?' ? '이 글자의 이름은 무엇일까요?' : `${jo(nameOf(c), '은/는')} 어느 글자일까요?`); return; }
    $('sq').innerHTML = `<b>${c}</b>의 이름 만들기`; frame(); $('nt').innerHTML = `<div class="tile c nt">${c}</div>`.repeat(2); [...$('nt').children].forEach(t => dragger(t, { drop, tap: () => { if (busy) return; const k = got[0] ? 1 : 0, p = zone(k); if (p) fly(t, p[0], p[1], () => { if (!got[k] && !busy) put(k); return true; }); } }));
    A.say(idx ? `${jo(c, '을/를')} 두 칸에 넣어 이름을 만들어요.` : `글자에도 이름이 있어요. ${jo(c, '을/를')} 두 칸에 넣어 보세요.`, soundOf(c));
  }
  st = { load, next: () => { if (busy) return null; if (quiz()) return pick($('sopt'), b => b.dataset.c == cur(), 'sn' + idx); const t = [...$('nt').children].find(e => !e.classList.contains('gone')); return t ? { el: t, lab: '끌거나 톡', k: 'name' } : null; } }; load();
}
M.g = { MO, REST, get sub() { return !!sub; }, get list() { return list; }, get idx() { return idx; }, get lv() { return lv; }, get busy() { return busy; } };
export default M;
