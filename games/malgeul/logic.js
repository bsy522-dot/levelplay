// 말의 규칙: 받침과 조사, 역할, 문장 채점, 활자 섞기. 정답 문장을 적어 두지 않고 규칙으로 본다
export const fin = s => { const c = s.charCodeAt(s.length - 1) - 0xac00; return c >= 0 && c < 11172 ? c % 28 : 0; }, bat = s => fin(s) > 0;
const NEED = { 이: 1, 가: 0, 을: 1, 를: 0, 은: 1, 는: 0, 과: 1, 와: 0 }, PAIR = { 이: '가', 가: '이', 을: '를', 를: '을', 은: '는', 는: '은', 과: '와', 와: '과', 으로: '로', 로: '으로' };
/* 받침에 맞는 조사인가 */
export const fits = (n, j) => j in NEED ? NEED[j] === +bat(n) : j === '으로' ? fin(n) > 0 && fin(n) !== 8 : j === '로' ? fin(n) === 0 || fin(n) === 8 : true, pair = j => PAIR[j] || j, jo = (n, a, b) => n + (bat(n) ? a : b);
export const ROLE = { 가: 's', 이: 's', 께서: 's', 을: 'o', 를: 'o', 에: 'p', 에서: 'l', 에게: 'd', 와: 'c', 과: 'c', 은: 't', 는: 't' }, RN = { s: '누가', o: '무엇을', p: '어디에', l: '어디에서', d: '누구에게', c: '무엇과', t: '무엇은', e: '무엇이다' };
const ORD = 'slpodct', keyOf = R => [...ORD].filter(k => R[k]).map(k => k + R[k]).join('');
/* 문장 채점: bar = [{ n: 낱말, j: 조사 }, …, { p: 서술어 }] → { ok, st, print, msg, alt, key } */
export function judge(L, o, bar) {
  const pi = bar.findIndex(b => b.p); if (pi !== bar.length - 1) return { msg: '‘' + bar[pi].p + '’ 같은 끝말은 맨 끝에 와요.', at: 'end' }; const pred = bar[pi].p, N = bar.slice(0, -1), text = N.map(b => b.n + (b.j || '')).join(' ') + ' ' + pred + (/[.?]$/.test(pred) ? '' : '.');
  if (o.join) { const j = N[0].j, t = o.join[j] + ' ' + pred + '.'; return j === o.ok ? { ok: 1, st: 3, print: o.g, text: t } : { msg: o.why[j], text: t }; }
  const R = {}, dup = N.find(b => { const r = ROLE[b.j]; if (R[r]) return true; R[r] = b.n; return false; }); if (dup) { const r = ROLE[dup.j]; return { msg: { s: '주인공이 둘이 됐어요. 조사 하나를 바꿔 봐요.', o: '‘무엇을’이 둘이 됐어요. 조사 하나를 바꿔 봐요.' }[r] || '같은 조사가 둘이에요. 하나를 바꿔 봐요.' }; }
  if (L.k === 'p') return free(L, N, pred, R, text);
  const w = {}; for (const [k, r] of Object.entries(o.want)) w[r] = k.split('|'); const hit = Object.keys(R).length === Object.keys(w).length && Object.entries(w).every(([r, a]) => a.includes(R[r])), key = keyOf(R), wp = !o.wp || pred === o.wp;
  if (o.any) { const r = Object.values(o.want).find(x => x !== 'c'), ci = N.findIndex(b => ROLE[b.j] === 'c'); if (!R.c || !R[r]) return { msg: R.c ? `다른 말에는 ‘${r === 'o' ? '을’이나 ‘를' : '이’나 ‘가'}’을 붙여요.`.replace('가’을', '가’를').replace('를’을', '를’을') : '두 말을 이어 주는 조사 ‘와’나 ‘과’가 하나 필요해요.' }; if (ci !== 0) return { msg: '‘와’와 ‘과’는 두 말 사이에 놓아요.' }; return { ok: 1, st: 3, print: o.g, text, alt: N[0].n !== Object.keys(o.want)[0] }; }
  if (hit && wp && o.hon) { const hp = pred === o.hon.p[0], hs = N.some(b => b.j === '께서'), hn = !o.hon.n || N.some(b => b.n === o.hon.n[0]); if (!hp) return { msg: hs ? '앞에서 ‘께서’로 높였어요. 끝말도 높여 볼까요?' : '웃어른 이야기예요. 끝말을 높여 볼까요?', at: 'end' }; const st = (o.hon.n ? 1 : 2) + hs + (o.hon.n ? +hn : 0); return { ok: 1, st, print: o.g, text, alt: N[0].n !== Object.keys(o.want)[0], more: st === 3 ? '' : [hs ? '' : '‘가’를 ‘께서’로', hn ? '' : '‘밥’을 ‘진지’로'].filter(Boolean).join(', ') + ' 바꾸면 더 공손해요.' }; }
  if (hit && wp) return { ok: 1, st: 3, print: o.g, text, alt: N[0].n !== Object.keys(o.want)[0] };
  const F = o.F || {}, f = F[key] || F[key + pred]; if (f) return { fun: 1, print: f[0], msg: f[1], text }; if (o.also && o.also[key + pred]) return { msg: o.also[key + pred], text };
  if (hit && !wp) return { msg: `‘${pred}’의 앞뒤를 다시 봐요. 누가 했고 누가 당했나요?`, at: 'end' };
  for (const b of N) { const r = Object.entries(o.want).find(([k]) => k.split('|').includes(b.n))[1], g = ROLE[b.j]; if (r === g) continue; if (r === 'l' && g === 'p') return { msg: `${pred.replace(/요$/, '')}는 곳은 ‘에서’예요. 무엇을 하는 곳이니까요.`.replace('읽어는', '읽는'), at: b.n }; if (r === 'p' && g === 'l') return { msg: `가는 곳은 ‘에’를 붙여요.`, at: b.n }; return { msg: r === 's' ? `이 문장의 주인공은 ‘${b.n}’${bat(b.n) ? '이에요. ‘이’를' : '예요. ‘가’를'} 붙여요.` : `‘${b.n}’${bat(b.n) ? '은' : '는'} ‘${RN[r]}’에 들어갈 말이에요.`, at: b.n }; }
  return { msg: '그림과 달라요. 조사를 바꿔 봐요.' };
}
/* 마음대로 짓는 쪽: 말만 되면 모두 받는다 */
const PLACE = { 있어요: 'p', 가요: 'p', 놀아요: 'l', 자요: 'l' };
function free(L, N, pred, R, text) { const [a, b] = L.roles; if (L.last) { const t = N[0].n + N[0].j + ' ' + N[1].n + '이다.'; return { ok: 1, st: 3, text: t }; } if (!R.s) return { msg: '주인공에 ‘이’나 ‘가’를 붙여요.' }; if (b === 'p') { const r = PLACE[pred], g = R.p ? 'p' : 'l'; if (g !== r) return { msg: r === 'p' ? `‘${pred}’에는 ‘에’가 어울려요. 있거나 가는 곳이에요.` : `‘${pred}’에는 ‘에서’가 어울려요. 무엇을 하는 곳이에요.` }; } else if (!R.o) return { msg: '다른 말에는 ‘을’이나 ‘를’을 붙여요.' }; return { ok: 1, st: 3, text }; }
/* 섞기: 한 줄에 한 묶음이 통째로 모이면 다시 */
export const shuf = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const deal = (G, col, rnd) => { const all = G.flatMap(([, w], g) => w.map(x => [x, g])); for (let t = 0; ; t++) { const s = shuf(all, rnd); let bad = 0; const sz = G[0][1].length; if (sz === col) for (let i = 0; i < s.length; i += col) if (s.slice(i, i + col).every(x => x[1] === s[i][1])) bad = 1; if (sz === 2) for (let i = 0; i + 1 < s.length; i++) if ((i + 1) % col && s[i][1] === s[i + 1][1]) bad += .5; if (bad < 1 || t > 40) return s.map(x => x[0]); } };
export const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', cho = c => CHO[Math.floor((c.charCodeAt(0) - 0xac00) / 588)] || c;
/* 틀의 칸들 */
export const cells = L => { const g = new Map(); L.W.forEach((x, i) => [...x.w].forEach((c, k) => { const r = x.r + (x.d === 'd' ? k : 0), q = x.c + (x.d === 'a' ? k : 0), key = r + ',' + q, e = g.get(key) || { r, c: q, ch: c, w: [] }; e.w.push(i); g.set(key, e); })); return [...g.values()]; };

/* 손가락이 지나는 길에서 고른 활자를 가린다. 둥글게 놓인 활자는 건너편으로 갈 때 사이 활자를 스치므로, 가운데 가까이 지났거나 그 안에서 꺾였거나 거기서 멈춘 것만 친다.
   C = 가운데 자리들, T = 활자 크기, on(i) = 골랐다. pass = 스친 것까지 지나온 차례(말이 안 되면 이 가운데서 되는 말을 찾는다) */
export const tracer = (C, T, on) => {
  let cur = null, last = null; const pass = [], near = (x, y, k) => { let b = -1, d = T * k; C.forEach((c, i) => { const q = Math.hypot(c[0] - x, c[1] - y); if (q < d) { d = q; b = i; } }); return b; };
  const one = (x, y) => {
    const b = near(x, y, .62); if (!cur || cur.i !== b) { if (b >= 0) pass.push(b); cur = { i: b, p: [], v: null, ok: b < 0 }; } const { p } = cur; p.push([x, y]); if (cur.ok) return;
    const [cx, cy] = C[b], d = Math.hypot(cx - x, cy - y); let hit = d < T * .15;
    if (!cur.v) { const l = Math.hypot(x - p[0][0], y - p[0][1]); if (l >= 13) cur.v = [(x - p[0][0]) / l, (y - p[0][1]) / l]; }
    else if (!hit) { let k = p.length - 2, l = 0; while (k >= 0 && (l = Math.hypot(x - p[k][0], y - p[k][1])) < 13) k--; if (l >= 13) hit = cur.v[0] * (x - p[k][0]) / l + cur.v[1] * (y - p[k][1]) / l < .81; }
    if (hit) { cur.ok = 1; on(b); }
  };
  return {
    pass, start(i, x, y) { pass.push(i); cur = { i, p: [[x, y]], v: null, ok: 1 }; last = [x, y]; },
    to(x, y) { const [a, b] = last, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 5)); for (let i = 1; i <= n; i++) one(a + (x - a) * i / n, b + (y - b) * i / n); last = [x, y]; },
    rest(k = .5) { if (cur && !cur.ok && near(last[0], last[1], k) === cur.i) { cur.ok = 1; on(cur.i); } },
  };
};
/* 지나온 차례에서 처음과 끝을 지키며 되는 말을 찾는다: ok(글자 번호들) 이 참인 가장 긴 것 */
export const among = (pass, ok) => { const m = pass.slice(1, -1), z = pass.length - 1; if (z < 1 || m.length > 9) return null; let best = null; for (let b = 0; b < 1 << m.length; b++) { const p = [pass[0], ...m.filter((_, k) => b >> k & 1), pass[z]]; if (new Set(p).size === p.length && (!best || p.length > best.length) && ok(p)) best = p; } return best; };
