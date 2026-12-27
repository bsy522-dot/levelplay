// 타일 공방 · 구구단: 고른 단(d)의 d×b 를 타일로 본다. 한 줄에 d장씩 b줄이 차례로 깔리고(세는 수가 옆에 붙는다), 그다음 답 넷 가운데 하나를 고른다.
// 틀린 것은 그 판 안에서 두 문제 뒤에 다시 나오고, 6초 넘게 걸린 것도 한 번 더 나온다. 시간 제한·탈락은 없다. 빨리 맞힐수록 표의 칸이 진해진다(D.gg).
// 판 셋: 0 보며 익히기(차례대로, 세는 수가 보임) · 1 섞어서(타일만) · 2 외워서(답을 고른 뒤에 타일)
import { T, V, R, C, snd, rbox, clamp, rr } from './base.js';
import { TY, D, lab, own, wipe, tools, board } from './desk.js';
import { ggOpts, J } from './gen.js';
const CS = .22, Z0 = -1.3, ROW = ['#ef5b3b', '#2f9fd4', '#ffc93c', '#1fa88a', '#ec6d93', '#ff9a3d'], THINK = 6, m4 = new T.Matrix4();
export const GGC = ['#eef2f8', '#bfeedd', '#5fd0a8', '#138a6c']; // 칸 색: 아직 · 익힘 · 빨라짐 · 아주 빠름
const lvOf = (t, r) => r == 0 ? 1 : t <= 3 ? 3 : t <= THINK ? 2 : 1;
const X = {
  bare: () => true, // '다 했어요' 단추 없이 답을 고르면 바로 판정
  start(lv, q) { const L = this.G.L; wipe(L); tools([]); this.lv = lv; this.q = q; const d = q.d, x0 = -d * CS / 2, S = this.S = { d, x0, ph: 'none', t: 0, rows: 0, lbl: q.r == 0 };
    const bd = own(board(d * CS, 9 * CS, Math.min(1024, Math.round(d * CS * 520)), (x, w, h) => { x.fillStyle = '#fffdf5'; x.fillRect(0, 0, w, h); const c = w / d; x.strokeStyle = 'rgba(34,48,92,.35)'; x.lineWidth = 3; for (let i = 0; i <= d; i++) { x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, h); x.stroke(); } for (let j = 0; j <= 9; j++) { x.beginPath(); x.moveTo(0, j * c); x.lineTo(w, j * c); x.stroke(); } }), 1); bd.position.set(0, TY + .004, Z0 + 4.5 * CS); L.add(bd);
    S.tiles = own(new T.InstancedMesh(rbox(CS * .9, .06, CS * .9, .018), new T.MeshStandardMaterial({ roughness: .55 }), 81), 1); S.tiles.castShadow = S.tiles.receiveShadow = true; S.tiles.count = 0; L.add(S.tiles);
    S.strip = own(board(1.7, .27, 1024, (x, w, h) => this.drawStrip(x, w, h)), 1); S.strip.position.set(0, TY + .004, Z0 + 9 * CS + .3); L.add(S.strip);
    S.eq = lab([0, TY + .12, Z0 - .34], '', 'big eq'); S.col = lab([0, TY + .08, Z0 - .1], `${d}장씩`, 's');
    S.sum = [...Array(9)].map((_, j) => { const l = lab([x0 + d * CS + .2, TY + .08, Z0 + (j + .5) * CS], '' + d * (j + 1), 'm'); l.hide = () => !S.lbl || j >= S.rows; return l; });
    S.nrow = lab(() => V(x0 - .22, TY + .08, Z0 + (Math.max(1, S.rows) - .5) * CS), '', 's'); S.nrow.hide = () => !S.rows;
    S.again = lab([0, TY + .1, Z0 + 9 * CS + .62], '', 's'); this.go(); },
  /* 다음 곱셈 하나 */
  go() { const S = this.S, q = this.q; if (!q.k.length) { S.ph = 'end'; tools([]); S.eq.set(`${S.d}단 끝!`); this.paint(); return D.change(1); } S.b = q.k[0]; S.opts = ggOpts(R, S.d, S.b); S.rows = 0; S.t = 0; S.lbl = q.r == 0; S.again.set(q.sl.includes(S.b) && q.r ? '한 번 더' : ''); S.eq.set(`${S.d} × ${S.b} = ?`); tools([]); D.talk?.(`${S.d} × ${S.b}`); if (q.r == 2) this.ask(); else S.ph = 'show'; this.paint(); },
  ask() { const S = this.S; S.ph = 'ask'; S.t0 = performance.now(); tools(S.opts.map((v, i) => ({ id: 'a' + i, t: '' + v, cls: 'ans', fn: () => this.pick(v, i) }))); },
  pick(v, i) { const S = this.S, q = this.q; if (S.ph != 'ask') return; const c = S.d * S.b, t = (performance.now() - S.t0) / 1000, bs = [...document.querySelectorAll('#tools .ans')]; S.ph = 'fb'; S.t = 0; S.rt = 0; if (q.r == 2) S.rows = 0;
    if (v == c) { snd.ding(); bs[i]?.classList.add('yes'); const n = lvOf(t, q.r); D.ggSet?.(S.d, S.b, n); q.k.shift(); if (t > THINK && !q.sl.includes(S.b)) { q.k.push(S.b); q.sl.push(S.b); S.again.set('조금 뒤에 한 번 더 나와요'); } S.eq.set(`${S.d} × ${S.b} = ${c}`); S.wait = q.r == 2 ? 1.2 : .9; }
    else { snd.oops(); D.miss?.(); bs[i]?.classList.add('no'); bs[S.opts.indexOf(c)]?.classList.add('yes'); q.k.shift(); q.k.splice(Math.min(2, q.k.length), 0, S.b); S.lbl = 1; S.rows = 0; S.eq.set(`${S.d} × ${S.b} = ${c}`); D.say(`${J(v, '이', '가')} 아니에요. ${S.d}씩 ${J(S.b + '줄', '은', '는')} ${J(c, '이에요', '예요')}. 조금 뒤에 다시 나와요.`); S.wait = 2.8; }
    D.save?.(); this.paint(); },
  /* 틀렸거나 전구를 누르면 한 줄씩 세는 수를 보여 준다 */
  reveal() { const S = this.S; S.lbl = 1; if (S.ph == 'ask' && S.rows < S.b) { S.rows = 0; S.t = 0; S.ph = 'show2'; } },
  hintMsg() { const S = this.S; this.reveal(); return `한 줄에 ${S.d}장씩이에요. ${[1, 2, 3].map(k => S.d * k).join(', ')} … 이렇게 세어 봐요.`; },
  tick(dt) { const S = this.S; if (!S?.tiles || this.lv != 7) return; S.t += dt; const q = this.q, per = q.r == 0 ? Math.min(.42, 2.4 / S.b) : .1;
    if ((S.ph == 'show' || S.ph == 'show2' || S.ph == 'fb') && S.rows < S.b) { const n = Math.min(S.b, Math.floor(S.t / (S.ph == 'show' ? per : .16)) + 1); if (n > S.rows) { S.rows = n; S.rt = S.t; snd.tick(); } }
    if (S.ph == 'show' && S.rows >= S.b && S.t > S.b * per + .35) this.ask();
    if (S.ph == 'show2' && S.rows >= S.b) S.ph = 'ask';
    if (S.ph == 'fb' && S.t > S.wait) { S.ph = 'none'; this.go(); return; }
    this.paint(); },
  paint() { const S = this.S, t = S.tiles; let n = 0; const sc = S.ph == 'show' || S.ph == 'show2' || S.ph == 'fb'; for (let j = 0; j < Math.min(S.rows, S.b); j++) { const k = sc && j == S.rows - 1 ? clamp(.4 + (S.t - (S.rt || 0)) * 5, .4, 1) : 1; for (let i = 0; i < S.d; i++) { m4.makeScale(k, 1, k).setPosition(S.x0 + (i + .5) * CS, TY + .035, Z0 + (j + .5) * CS); t.setMatrixAt(n, m4); t.setColorAt(n, C(ROW[j % 6])); n++; } } t.count = n; t.instanceMatrix.needsUpdate = true; if (t.instanceColor) t.instanceColor.needsUpdate = true; S.nrow.set(S.rows ? `${S.rows}줄` : ''); if (S._sk != this.stripKey()) { S._sk = this.stripKey(); S.strip.redraw(); } },
  stripKey() { const S = this.S, m = D.gg || {}; return S.b + ':' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => m[S.d + '.' + b] || 0).join(''); },
  /* 아래 띠: 이 단의 아홉 칸. 익힌 칸은 답이 보이고, 빠를수록 진하다 */
  drawStrip(x, w, h) { const S = this.S, m = D.gg || {}, c = w / 9; x.clearRect(0, 0, w, h); for (let b = 1; b <= 9; b++) { const v = m[S.d + '.' + b] || 0, px = (b - 1) * c; x.fillStyle = GGC[v]; rr(x, px + 5, 5, c - 10, h - 10, 14); x.fill(); x.lineWidth = b == S.b ? 9 : 3; x.strokeStyle = b == S.b ? '#ff7a3d' : 'rgba(34,48,92,.45)'; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = v >= 2 ? '#fff' : v ? '#22305c' : 'rgba(34,48,92,.38)'; x.font = `900 ${v ? 44 : 30}px BB,"Malgun Gothic",sans-serif`; x.fillText(v ? '' + S.d * b : `×${b}`, px + c / 2, h / 2 + 3); } },
  state() { const S = this.S; return { left: this.q.k.length, ask: S.ph == 'ask', ans: S.ph == 'ask' ? S.d * S.b : null, b: S.b, opts: S.opts }; },
  /* 손: 생각할 틈(6초)을 준 뒤 답 단추를 가리킨다 */
  next() { const S = this.S; if (!this.q.k.length) return null; if (S.ph != 'ask' || performance.now() - S.t0 < THINK * 1000) return { wait: 1 }; return { btn: '#t_a' + S.opts.indexOf(S.d * S.b) }; },
  frame() { const x = Math.max(.92, this.q.d * CS / 2 + .48); return { pts: [[-x, TY, Z0 - .55], [x, TY, Z0 - .55], [-x, TY, Z0 + 9 * CS + .72], [x, TY, Z0 + 9 * CS + .72]], pitch: 74 }; }
};
export default X;
