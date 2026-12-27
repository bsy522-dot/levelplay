// 작은 파이썬: 배울 때 쓰는 파이썬 3 문법을 이 기기 안에서 한 줄씩 돌린다(인터넷·서버 없음).
// 쓰는 법: const p = parse(글); const g = run(p, { host: { 앞으로: function* () {...} }, out: s => ..., limit: 20000 });
//   vars: 미리 정해 둔 이름과 값 · for (const e of g) … e = { t: 'line', line, vars } 한 줄을 하기 바로 앞 · { t: 'ask', q } 이면 g.next(답) · host 함수가 yield 한 것은 그대로 나온다
// 틀리면 PyErr { kind, line, msg(우리말), hint } 를 던진다. 결과는 진짜 파이썬과 나란히 맞춰 본다(tests/test_koding_py.py).
export class PyErr extends Error { constructor(kind, msg, line, hint = '') { super(msg); this.kind = kind; this.msg = msg; this.line = line; this.hint = hint; } }
export class F { constructor(v) { this.v = v; } }                 // 소수(1.0 과 1 을 나눠 두려고)
export class T { constructor(a) { this.a = a; } }                 // 묶음 (1, 2)
class R { constructor(a, b, c) { this.s = a; this.e = b; this.d = c; } get n() { return Math.max(0, Math.ceil((this.e - this.s) / this.d)); } at(i) { return this.s + i * this.d; } }
class Fn { constructor(n, p, b, d) { this.n = n; this.p = p; this.b = b; this.d = d; } }
class Bi { constructor(n, f) { this.n = n; this.f = f; } }
class D { constructor() { this.m = new Map(); } get(k) { const e = this.m.get(key(k)); return e && e[1]; } has(k) { return this.m.has(key(k)); } set(k, v) { const q = key(k), e = this.m.get(q); e ? e[1] = v : this.m.set(q, [k, v]); } del(k) { this.m.delete(key(k)); } get es() { return [...this.m.values()]; } }
const key = k => typeof k === 'string' ? 's' + k : typeof k === 'number' ? 'n' + k : typeof k === 'boolean' ? 'n' + +k : k instanceof F ? 'n' + k.v : k === null ? 'N' : k instanceof T ? 't' + k.a.map(key).join('|') : die('TypeError', `${tn(k)}${jo(tn(k), '은')} 사전의 열쇠로 쓸 수 없어요`);
let LN = 0; const die = (k, m, h, l) => { throw new PyErr(k, m, l ?? LN, h); };
export const jo = (w, j) => { const c = String(w).replace(/[)'"\]]+$/, '').slice(-1).charCodeAt(0), b = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : /[013678lmnr]/i.test(String(w).slice(-1)) ? 1 : 0; return { 은: b ? '은' : '는', 이: b ? '이' : '가', 을: b ? '을' : '를', 으로: b && b !== 8 ? '으로' : '로', 과: b ? '과' : '와' }[j]; };
/* ---------- 글 → 낱말 ---------- */
const KW = new Set('if elif else while for in def return break continue pass and or not True False None global import from lambda is del'.split(' '));
const OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';'];
const FULL = { '（': '(', '）': ')', '：': ':', '，': ',', '“': '"', '”': '"', '‘': "'", '’': "'", '＝': '=' };
function lex(src) {
  const out = [], L = src.replace(/\r/g, '').split('\n'), ind = [0], br = []; let cont = false;
  const er = (m, h, l) => { throw new PyErr('SyntaxError', m, l, h); };
  for (let i = 0; i < L.length; i++) {
    let s = L[i], p = 0; const line = i + 1;
    if (!br.length && !cont) {
      while (s[p] === ' ' || s[p] === '\t' || s[p] === '\u3000') p++;
      if (p >= s.length || s[p] === '#') continue; let w = 0; for (let k = 0; k < p; k++) w += s[k] === '\t' ? 4 : 1;
      if (w > ind.at(-1)) { ind.push(w); out.push({ t: 'IN', line }); } else while (w < ind.at(-1)) { ind.pop(); out.push({ t: 'OUT', line }); if (w > ind.at(-1)) er('앞 칸 수가 위 줄들과 맞지 않아요', '같은 묶음은 앞을 똑같이 띄워 주세요', line); }
    }
    cont = false;
    while (p < s.length) {
      const c = s[p];
      if (c === ' ' || c === '\t' || c === '\u3000' || c === '\u00a0') { p++; continue; } if (c === '#') break; if (c === '\\' && p === s.length - 1) { cont = true; p++; continue; }
      if (FULL[c]) er(`'${c}'${jo(c, '은')} 모양이 다른 글자예요`, `키보드의 ${FULL[c]} 를 써 주세요`, line);
      let m = /^([fFrR]?)('''|"""|'|")/.exec(s.slice(p));
      if (m) {
        const q = m[2], f = /f/i.test(m[1]), raw = /r/i.test(m[1]); p += m[0].length; let v = '', done = false; const l0 = line;
        for (;;) {
          if (p >= s.length) { if (q.length < 3) er('따옴표가 닫히지 않았어요', `글자 끝에 ${q} 를 붙여 주세요`, l0); v += '\n'; i++; if (i >= L.length) er('따옴표 세 개가 닫히지 않았어요', '', l0); s = L[i]; p = 0; continue; }
          if (s.startsWith(q, p)) { p += q.length; done = true; break; }
          if (s[p] === '\\' && !raw) { const n = s[p + 1], e = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"' }[n]; v += e ?? '\\' + (n ?? ''); p += 2; continue; }
          v += s[p++];
        }
        out.push({ t: f ? 'FS' : 'S', v, line: l0 }); continue;
      }
      m = /^(\d[\d_]*\.\d*|\.\d+|\d[\d_]*)([eE][+-]?\d+)?/.exec(s.slice(p));
      if (m) { p += m[0].length; if (/^[A-Za-z_가-힣]/.test(s.slice(p))) er('이름은 숫자로 시작할 수 없어요', `${m[0]} 뒤에 글자가 바로 붙었어요`, line); const x = m[0].replace(/_/g, ''); if (/^0\d/.test(x) && !/[.eE]/.test(x) && +x) er('숫자는 0 으로 시작할 수 없어요', `${+x} 라고 써 주세요`, line); out.push({ t: 'N', v: /[.eE]/.test(x) ? new F(+x) : +x, line }); continue; }
      m = /^[A-Za-z_\u3131-\u318e\uac00-\ud7a3][\w\u3131-\u318e\uac00-\ud7a3]*/.exec(s.slice(p));
      if (m) { p += m[0].length; out.push({ t: KW.has(m[0]) ? m[0] : 'ID', v: m[0], line }); continue; }
      const o = OPS.find(o => s.startsWith(o, p)); if (!o) er(`'${c}'${jo(c, '은')} 여기에 쓸 수 없는 글자예요`, c === '!' ? '아니다는 not, 다르다는 != 로 써요' : '', line);
      if ('([{'.includes(o)) br.push([o, line]); else if (')]}'.includes(o)) { const q = br.pop(); if (!q) er(`닫는 ${o} 가 하나 더 있어요`, '', line); if ('([{'.indexOf(q[0]) !== ')]}'.indexOf(o)) er(`${q[0]} 로 열었는데 ${o} 로 닫았어요`, '', line); }
      p += o.length; out.push({ t: o, line });
    }
    if (!br.length && !cont) out.push({ t: 'NL', line });
  }
  if (br.length) er(`괄호 ${br.at(-1)[0]} 가 닫히지 않았어요`, `짝이 되는 ${')]}'['([{'.indexOf(br.at(-1)[0])]} 를 붙여 주세요`, br.at(-1)[1]);
  while (ind.length > 1) { ind.pop(); out.push({ t: 'OUT', line: L.length }); } out.push({ t: 'END', line: L.length }); return out;
}
/* ---------- 낱말 → 나무 ---------- */
export function parse(src) {
  let K = lex(src), i = 0, loop = 0, fn = 0; const pk = () => K[i], at = (...t) => t.includes(K[i].t), er = (m, h = '', l) => { throw new PyErr('SyntaxError', m, l ?? K[i].line, h); };
  const eat = (t, m, h) => { if (K[i].t !== t) er(m || `여기에 ${t} 가 있어야 해요`, h, K[i].t === 'NL' || K[i].t === 'END' || !i ? K[i].line : K[i - 1].line); return K[i++]; };
  const opt = t => K[i].t === t && K[i++];
  const block = (w) => { const l = K[i - 1]?.line; if (!opt(':')) er(`${w} 줄 끝에 : 가 빠졌어요`, '줄 끝에 : 를 붙여 주세요', l); if (!at('NL')) { const b = simple(); return b; } i++; if (!at('IN')) er(`${w} 아래 줄은 앞을 띄워야 해요`, '아래 줄 앞을 네 칸 띄워 주세요', K[i].line); i++; const b = []; while (!at('OUT', 'END')) b.push(...stmt()); opt('OUT'); return b; };
  const targets = e => { if (e.k === 'tuple' || e.k === 'list') { e.a.forEach(targets); return e; } if (!['name', 'idx'].includes(e.k)) er(e.k === 'call' ? '함수를 부른 것에는 값을 넣을 수 없어요' : '= 의 왼쪽에는 이름이 와야 해요', '이름 = 값 차례로 써 주세요'); return e; };
  function simple() {
    const o = []; do { if (at('NL')) break; o.push(small()); } while (opt(';')); if (!at('NL', 'END')) { const t = pk(); if (t.t === '=') er('값을 견줄 때는 = 를 두 번 써요', '== 로 바꿔 주세요'); if (t.t === 'IN') er('앞이 더 띄워져 있어요'); er(`'${t.v !== undefined && !(t.v instanceof F) ? t.v : t.t}' 앞이 이상해요`, t.t === 'S' || t.t === 'ID' || t.t === 'N' ? '쉼표나 + 가 빠졌는지 보세요' : ''); } opt('NL'); return o;
  }
  function small() {
    const line = pk().line;
    if (opt('pass')) return { k: 'pass', line }; if (at('break', 'continue')) { const t = K[i++].t; if (!loop) er(`${t}${jo(t === 'break' ? '크' : '우', '은')} 반복 안에서만 쓸 수 있어요`, '', line); return { k: t, line }; }
    if (opt('return')) { if (!fn) er('return 은 함수 안에서만 쓸 수 있어요', '', line); return { k: 'return', line, v: at('NL', ';', 'END') ? null : tup() }; }
    if (opt('global')) { const n = [eat('ID').v]; while (opt(',')) n.push(eat('ID').v); return { k: 'global', line, n }; }
    if (opt('import')) { const n = eat('ID', '무엇을 가져올지 이름을 써 주세요').v; return { k: 'import', line, n }; }
    if (opt('from')) { const n = eat('ID').v; eat('import'); const a = [eat('ID').v]; while (opt(',')) a.push(eat('ID').v); return { k: 'from', line, n, a }; }
    if (opt('del')) return { k: 'del', line, e: targets(expr()) };
    let e = tup();
    if (at('=')) { const ts = [targets(e)]; while (opt('=')) { e = tup(); if (at('=')) ts.push(targets(e)); } return { k: 'set', line, ts, v: e }; }
    const m = /^(\+|-|\*|\/|%|\/\/|\*\*)=$/.exec(pk().t); if (m) { i++; targets(e); if (e.k === 'tuple') er('여기에는 이름 하나만 올 수 있어요'); return { k: 'aug', line, e, o: m[1], v: tup() }; }
    return { k: 'expr', line, e };
  }
  function stmt() {
    const line = pk().line;
    if (at('IN')) er('앞이 더 띄워져 있어요', '위 줄과 앞을 똑같이 맞춰 주세요');
    if (opt('if')) { const cs = [], c = cond('if'); cs.push([c, block('if'), line]); let el = null; for (;;) { const l = pk().line; if (opt('elif')) cs.push([cond('elif'), block('elif'), l]); else if (opt('else')) { el = block('else'); break; } else break; } return [{ k: 'if', line, cs, el }]; }
    if (at('elif', 'else')) er(`${pk().t} 는 if 와 짝이어야 해요`, 'if 와 앞을 똑같이 맞춰 주세요');
    if (opt('while')) { const c = cond('while'); loop++; const b = block('while'); loop--; return [{ k: 'while', line, c, b }]; }
    if (opt('for')) { const v = targets(tup(1)); eat('in', 'for 이름 in 차례로 써 주세요', '예) for i in range(3):'); const it = tup(); loop++; const b = block('for'); loop--; return [{ k: 'for', line, v, it, b }]; }
    if (opt('def')) { const n = eat('ID', '함수 이름을 써 주세요').v; eat('(', '함수 이름 뒤에 ( ) 를 붙여 주세요'); const p = [], d = []; while (!at(')')) { p.push(eat('ID', '받을 것의 이름을 써 주세요').v); if (opt('=')) d.push(expr()); else if (d.length) er('기본값이 있는 것은 뒤쪽에 와야 해요'); if (!opt(',')) break; } eat(')'); const l0 = loop; loop = 0; fn++; const b = block('def'); fn--; loop = l0; return [{ k: 'def', line, n, p, d, b }]; }
    return simple();
  }
  const cond = w => { if (at(':')) er(`${w} 뒤에 물음이 빠졌어요`); const e = tup(); if (at('=')) er('값을 견줄 때는 = 를 두 번 써요', '== 로 바꿔 주세요'); return e; };
  function tup(noIn) { const e = noIn ? unary() : expr(); if (!at(',')) return e; const a = [e]; while (opt(',')) { if (at('NL', 'END', '=', ')', ':', 'in')) break; a.push(noIn ? unary() : expr()); } return { k: 'tuple', a }; }
  function expr() { if (at('lambda')) { i++; const p = []; while (!at(':')) { p.push(eat('ID').v); if (!opt(',')) break; } eat(':'); return { k: 'lam', p, e: expr() }; } const a = or_(); if (at('if')) { i++; const c = or_(); eat('else', '한 줄 if 에는 else 가 있어야 해요'); return { k: 'tern', a, c, b: expr() }; } return a; }
  function or_() { let a = and_(); while (opt('or')) a = { k: 'or', a, b: and_() }; return a; }
  function and_() { let a = not_(); while (opt('and')) a = { k: 'and', a, b: not_() }; return a; }
  function not_() { return opt('not') ? { k: 'not', a: not_() } : cmp(); }
  function cmp() { const a = add(), r = []; for (;;) { let o = null; if (at('==', '!=', '<', '>', '<=', '>=', 'in')) o = K[i++].t; else if (at('is')) { i++; o = opt('not') ? 'is not' : 'is'; } else if (at('not') && K[i + 1].t === 'in') { i += 2; o = 'not in'; } if (!o) break; if (at('=') && '<>'.includes(o)) er(`${o} 와 = 는 붙여 써요`, o + '= 로 바꿔 주세요'); r.push([o, add()]); } return r.length ? { k: 'cmp', a, r } : a; }
  function add() { let a = mul(); while (at('+', '-')) a = { k: 'bin', o: K[i++].t, a, b: mul() }; return a; }
  function mul() { let a = unary(); while (at('*', '/', '//', '%')) a = { k: 'bin', o: K[i++].t, a, b: unary() }; return a; }
  function unary() { if (opt('-')) return { k: 'neg', a: unary() }; if (opt('+')) return { k: 'pos', a: unary() }; const a = post(); return opt('**') ? { k: 'bin', o: '**', a, b: unary() } : a; }
  function post() {
    let e = atom();
    for (;;) {
      if (at('(')) { const line = K[i++].line, a = [], kw = {}; while (!at(')')) { if (at('ID') && K[i + 1].t === '=') { const n = K[i].v; i += 2; kw[n] = expr(); } else { const x = expr(); if (at('for')) { a.push(comp(x, 'gen')); } else a.push(x); } if (at('=')) er('괄호 안에서 견줄 때는 == 를 써요'); if (!opt(',')) break; } if (!at(')')) er('괄호 안에 쉼표가 빠졌어요', '값과 값 사이에 , 를 넣어 주세요'); i++; e = { k: 'call', f: e, a, kw, line }; }
      else if (opt('[')) { let a = null, b = null, c = null, sl = false; if (!at(':')) a = tup(); if (opt(':')) { sl = true; if (!at(':', ']')) b = expr(); if (opt(':') && !at(']')) c = expr(); } eat(']', '] 로 닫아 주세요'); e = sl ? { k: 'slice', o: e, a, b, c } : { k: 'idx', o: e, i: a }; }
      else if (opt('.')) e = { k: 'attr', o: e, n: eat('ID', '점 뒤에 이름이 와야 해요').v }; else return e;
    }
  }
  function comp(x, k) { const q = []; while (opt('for')) { const v = targets(tup(1)); eat('in'); const it = or_(), c = []; while (opt('if')) c.push(or_()); q.push({ v, it, c }); } return { k: 'comp', x, q, as: k }; }
  function atom() {
    const t = pk(); i++;
    switch (t.t) {
      case 'N': return { k: 'lit', v: t.v }; case 'S': case 'FS': { let e = t.t === 'S' ? { k: 'lit', v: t.v } : fstr(t); while (at('S', 'FS')) { const u = K[i++]; e = { k: 'bin', o: '+', a: e, b: u.t === 'S' ? { k: 'lit', v: u.v } : fstr(u) }; } return e; }
      case 'True': return { k: 'lit', v: true }; case 'False': return { k: 'lit', v: false }; case 'None': return { k: 'lit', v: null }; case 'ID': return { k: 'name', n: t.v, line: t.line };
      case '(': { if (opt(')')) return { k: 'tuple', a: [] }; const e = expr(); if (at('for')) { const c = comp(e, 'gen'); eat(')'); return c; } if (at(',')) { const a = [e]; while (opt(',')) { if (at(')')) break; a.push(expr()); } eat(')'); return { k: 'tuple', a }; } eat(')', ') 로 닫아 주세요'); return e.k === 'tuple' ? e : { ...e, par: 1 }; }
      case '[': { const a = []; if (opt(']')) return { k: 'list', a }; const e = expr(); if (at('for')) { const c = comp(e, 'list'); eat(']'); return c; } a.push(e); while (opt(',')) { if (at(']')) break; a.push(expr()); } eat(']', '목록 안에 쉼표가 빠졌어요', '값과 값 사이에 , 를 넣어 주세요'); return { k: 'list', a }; }
      case '{': { const a = []; while (!at('}')) { const x = expr(); eat(':', '사전은 열쇠: 값 차례로 써요'); a.push([x, expr()]); if (!opt(',')) break; } eat('}', '사전 안에 쉼표가 빠졌어요'); return { k: 'dict', a }; }
    }
    i--; if (t.t === 'NL' || t.t === 'END') er('쓰다 만 줄이에요', '뒤에 올 것이 빠졌어요', t.line); if (t.t === '=') er('= 가 이상한 곳에 있어요', '견줄 때는 == 를 써요'); er(`'${t.v ?? t.t}'${jo(t.v ?? t.t, '이')} 여기에 올 수 없어요`);
  }
  function fstr(t) {
    const p = []; let s = t.v, b = '';
    for (let j = 0; j < s.length; j++) {
      if (s[j] === '{' && s[j + 1] === '{') { b += '{'; j++; } else if (s[j] === '}' && s[j + 1] === '}') { b += '}'; j++; } else if (s[j] === '}') er('f 글자 안의 } 짝이 없어요', '', t.line);
      else if (s[j] === '{') { let d = 1, q = j + 1, qt = ''; for (; q < s.length && d; q++) { const c = s[q]; if (qt) { if (c === qt) qt = ''; } else if (c === '"' || c === "'") qt = c; else if ('{[('.includes(c)) d++; else if ('}])'.includes(c)) d--; } if (d) er('f 글자 안의 { 가 닫히지 않았어요', '} 를 붙여 주세요', t.line); let x = s.slice(j + 1, q - 1), sp = ''; let dd = 0, cq = ''; for (let r = 0; r < x.length; r++) { const c = x[r]; if (cq) { if (c === cq) cq = ''; } else if (c === '"' || c === "'") cq = c; else if ('[({'.includes(c)) dd++; else if ('])}'.includes(c)) dd--; else if (c === ':' && !dd) { sp = x.slice(r + 1); x = x.slice(0, r); break; } } if (!x.trim()) er('f 글자의 { } 안이 비었어요', '', t.line); const K0 = K, i0 = i; K = lex(x.trim()).map(o => ({ ...o, line: t.line })); i = 0; const e = tup(); if (!at('NL')) er('f 글자 { } 안이 이상해요', '', t.line); K = K0; i = i0; if (b) p.push(b); b = ''; p.push([e, sp]); j = q - 1; }
      else b += s[j];
    }
    if (b) p.push(b); return { k: 'fstr', p };
  }
  const b = []; while (!at('END')) { if (at('OUT')) { i++; continue; } b.push(...stmt()); } return { k: 'mod', b, src };
}
/* ---------- 값 다루기 ---------- */
export const tn = v => v === null ? '없음(None)' : typeof v === 'boolean' ? '참거짓' : typeof v === 'number' ? '정수' : v instanceof F ? '소수' : typeof v === 'string' ? '글자' : Array.isArray(v) ? '목록' : v instanceof T ? '묶음' : v instanceof D ? '사전' : v instanceof R ? 'range' : '함수';
const isN = v => typeof v === 'number' || v instanceof F || typeof v === 'boolean', num = v => v instanceof F ? v.v : +v, fl = v => v instanceof F;
const sn = v => { if (!Number.isSafeInteger(v)) die('OverflowError', '수가 너무 커요', '이 섬에서는 9천조까지만 셀 수 있어요'); return v === 0 ? 0 : v; };
const fs = v => { if (Number.isNaN(v)) return 'nan'; if (!Number.isFinite(v)) return v < 0 ? '-inf' : 'inf'; if (Object.is(v, -0)) return '-0.0'; const a = Math.abs(v); if (a !== 0 && (a >= 1e16 || a < 1e-4)) { let [m, e] = v.toExponential().split('e'); return m + 'e' + (e[0] === '-' ? '-' : '+') + e.slice(1).padStart(2, '0'); } const s = String(v); return /[.e]/.test(s) ? s : s + '.0'; };
export const repr = v => typeof v === 'string' ? (v.includes("'") && !v.includes('"') ? '"' + v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n') + '"' : "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\t/g, '\\t') + "'") : str(v);
export const str = v => v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'number' ? String(v) : typeof v === 'string' ? v : fl(v) ? fs(v.v) : Array.isArray(v) ? '[' + v.map(repr).join(', ') + ']' : v instanceof T ? '(' + v.a.map(repr).join(', ') + (v.a.length === 1 ? ',)' : ')') : v instanceof D ? '{' + v.es.map(([a, b]) => repr(a) + ': ' + repr(b)).join(', ') + '}' : v instanceof R ? `range(${v.s}, ${v.e}${v.d === 1 ? '' : ', ' + v.d})` : `<함수 ${v.n || ''}>`;
export const truth = v => v === null ? false : isN(v) ? num(v) !== 0 : typeof v === 'string' ? v.length > 0 : Array.isArray(v) ? v.length > 0 : v instanceof T ? v.a.length > 0 : v instanceof D ? v.m.size > 0 : v instanceof R ? v.n > 0 : true;
const eq = (a, b) => isN(a) && isN(b) ? num(a) === num(b) : typeof a === 'string' || typeof b === 'string' || a === null || b === null ? a === b : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => eq(x, b[i])) : a instanceof T && b instanceof T ? eq(a.a, b.a) : a instanceof D && b instanceof D ? a.m.size === b.m.size && a.es.every(([k, v]) => b.has(k) && eq(v, b.get(k))) : a === b;
const cps = s => [...s];
function lt(a, b, o = '<') { if (isN(a) && isN(b)) return num(a) < num(b); if (typeof a === 'string' && typeof b === 'string') { const x = cps(a), y = cps(b); for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i].codePointAt(0) < y[i].codePointAt(0); return x.length < y.length; } const A = Array.isArray(a) ? a : a instanceof T ? a.a : null, B = Array.isArray(b) ? b : b instanceof T ? b.a : null; if (A && B && Array.isArray(a) === Array.isArray(b)) { for (let i = 0; i < Math.min(A.length, B.length); i++) if (!eq(A[i], B[i])) return lt(A[i], B[i], o); return A.length < B.length; } die('TypeError', `${tn(a)}${jo(tn(a), '과')} ${tn(b)}${jo(tn(b), '은')} 크기를 견줄 수 없어요`, typeof a === 'string' || typeof b === 'string' ? '글자를 int( ) 로 수로 바꿔 보세요' : ''); }
export const iter = v => typeof v === 'string' ? cps(v) : Array.isArray(v) ? v : v instanceof T ? v.a : v instanceof D ? v.es.map(e => e[0]) : v instanceof R ? { length: v.n, at_: i => v.at(i), [Symbol.iterator]: function* () { for (let i = 0; i < v.n; i++) yield v.at(i); } } : die('TypeError', `${tn(v)}${jo(tn(v), '은')} 하나씩 꺼낼 수 없어요`, typeof v === 'number' ? `range(${v}) 로 써 보세요` : '');
function bin(o, a, b) {
  if (isN(a) && isN(b)) {
    const x = num(a), y = num(b), f = fl(a) || fl(b), w = v => f ? new F(v) : sn(v);
    if ((o === '/' || o === '//' || o === '%') && y === 0) die('ZeroDivisionError', '0 으로 나눌 수 없어요');
    switch (o) { case '+': return w(x + y); case '-': return w(x - y); case '*': return w(x * y); case '/': return new F(x / y); case '//': case '%': { let r = x % y, d = (x - r) / y; if (r) { if ((y < 0) !== (r < 0)) { r += y; d -= 1; } } else r = y < 0 ? -0 : 0; if (o === '%') return w(r); if (d) { const q = Math.floor(d); d = d - q > .5 ? q + 1 : q; } else d = x / y < 0 || Object.is(x / y, -0) ? -0 : 0; return w(d); } case '**': return f || y < 0 ? new F(x ** y) : sn(x ** y); }
  }
  if (o === '+') { if (typeof a === 'string' && typeof b === 'string') return a + b; if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b]; if (a instanceof T && b instanceof T) return new T([...a.a, ...b.a]); }
  if (o === '*') { if (typeof b !== 'number' && typeof a === 'number') [a, b] = [b, a]; if (typeof b === 'number') { const n = Math.max(0, b); if (typeof a === 'string') { if (a.length * n > 2e5) die('MemoryError', '글자가 너무 길어져요'); return a.repeat(n); } if (Array.isArray(a)) { if (a.length * n > 1e5) die('MemoryError', '목록이 너무 길어져요'); const r = []; for (let i = 0; i < n; i++) r.push(...a); return r; } } }
  if (o === '%' && typeof a === 'string') die('TypeError', '이 섬에서는 f"{ }" 로 끼워 넣어요');
  const s = typeof a === 'string' || typeof b === 'string'; die('TypeError', `${tn(a)}${jo(tn(a), '과')} ${tn(b)}${jo(tn(b), '은')} ${{ '+': '더할', '-': '뺄', '*': '곱할', '/': '나눌', '//': '나눌', '%': '나눌', '**': '거듭 곱할' }[o]} 수 없어요`, s && o === '+' ? '수를 str( ) 로 글자로 바꾸거나, 글자를 int( ) 로 수로 바꿔 보세요' : s ? '글자를 int( ) 로 수로 바꿔 보세요' : '');
}
const has = (c, x) => typeof c === 'string' ? (typeof x === 'string' ? c.includes(x) : die('TypeError', '글자 안에서는 글자만 찾을 수 있어요')) : c instanceof D ? c.has(x) : c instanceof R ? isN(x) && num(x) >= Math.min(c.s, c.at(c.n - 1)) && num(x) <= Math.max(c.s, c.at(c.n - 1)) && (num(x) - c.s) % c.d === 0 && c.n > 0 : [...iter(c)].some(y => eq(y, x));
const ix = (i, n, w) => { if (typeof i === 'boolean') i = +i; if (typeof i !== 'number') die('TypeError', `차례 번호는 정수여야 하는데 ${tn(i)}${jo(tn(i), '이')} 왔어요`); const k = i < 0 ? i + n : i; if (k < 0 || k >= n) die('IndexError', `${i}번은 없어요. ${w}에는 ${n}개뿐이에요`, n ? `0번부터 ${n - 1}번까지 있어요` : `${w}${jo(w, '이')} 비어 있어요`); return k; };
const getI = (o, i) => { if (o instanceof D) { if (!o.has(i)) die('KeyError', `${repr(i)}${jo(repr(i), '이')} 사전에 없어요`, '있는 열쇠인지 in 으로 먼저 물어 보세요'); return o.get(i); } if (typeof o === 'string') { const c = cps(o); return c[ix(i, c.length, '글자')]; } if (Array.isArray(o)) return o[ix(i, o.length, '목록')]; if (o instanceof T) return o.a[ix(i, o.a.length, '묶음')]; if (o instanceof R) return o.at(ix(i, o.n, 'range')); die('TypeError', `${tn(o)}${jo(tn(o), '은')} [ ] 로 꺼낼 수 없어요`); };
function slice(o, a, b, c) { const s = typeof o === 'string' ? cps(o) : o instanceof T ? o.a : o instanceof R ? [...iter(o)] : Array.isArray(o) ? o : die('TypeError', `${tn(o)}${jo(tn(o), '은')} 자를 수 없어요`), n = s.length, d = c ?? 1; if (d === 0) die('ValueError', '0 칸씩은 건너뛸 수 없어요'); const cl = (v, lo, hi) => Math.min(hi, Math.max(lo, v < 0 ? v + n : v)), st = a === null ? (d > 0 ? 0 : n - 1) : d > 0 ? cl(a, 0, n) : cl(a, -1, n - 1), en = b === null ? (d > 0 ? n : -1) : d > 0 ? cl(b, 0, n) : cl(b, -1, n - 1), r = []; for (let i = st; d > 0 ? i < en : i > en; i += d) r.push(s[i]); return typeof o === 'string' ? r.join('') : o instanceof T ? new T(r) : r; }
// 반올림: 딱 반이면 짝수 쪽(파이썬과 같음). 소수점 아래 100자리까지 펴서 진짜 반인지 본다
const fx = (v, n) => { const a = Math.abs(v); if (a >= 1e21) return String(v); let t = a.toFixed(n); const f = a.toFixed(100), c = f.indexOf('.') + 1 + n; if (n < 100 && /^50*$/.test(f.slice(c))) { const d = f.slice(0, n ? c : c - 1); if (!(+d.slice(-1) % 2)) t = d; } return (v < 0 || Object.is(v, -0) ? '-' : '') + t; };
const evenR = (v, n) => n >= 0 ? Math.abs(v) >= 1e21 ? v : +fx(v, Math.min(n, 100)) : +fx(v / 10 ** -n, 0) * 10 ** -n;
function fmt(v, sp) { if (!sp) return str(v); const m = /^(?:(.)?([<>^]))?([+]?)(0?)(\d*)(,?)(?:\.(\d+))?([dfs%]?)$/.exec(sp); if (!m) die('ValueError', `:${sp} 모양은 이 섬에서 못 써요`, ':.2f 처럼 써 보세요'); let [, fc, al, sg, z, w, cm, pr, ty] = m, s; if (ty === 'f' || ty === '%' || (pr !== undefined && isN(v))) { if (!isN(v)) die('ValueError', '글자에는 .2f 를 쓸 수 없어요'); const x = num(v) * (ty === '%' ? 100 : 1); s = fx(x, pr === undefined ? 6 : +pr) + (ty === '%' ? '%' : ''); } else { if (ty === 'd' && typeof v !== 'number') die('ValueError', 'd 는 정수에만 써요'); s = str(v); if (pr !== undefined) s = cps(s).slice(0, +pr).join(''); } if (cm) s = s.replace(/\d+/, d => d.replace(/\B(?=(\d{3})+$)/g, ',')); if (sg && isN(v) && num(v) >= 0) s = '+' + s; const n = +w - cps(s).length; if (n > 0) { const f = fc ?? (z ? '0' : ' '); al ??= z ? '=' : isN(v) ? '>' : '<'; s = al === '<' ? s + f.repeat(n) : al === '^' ? f.repeat(n >> 1) + s + f.repeat(n - (n >> 1)) : al === '=' && /^[+-]/.test(s) ? s[0] + f.repeat(n) + s.slice(1) : f.repeat(n) + s; } return s; }
const near = (w, L) => { const d = (a, b) => { const m = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = m[0]; m[0] = i; for (let j = 1; j <= b.length; j++) { const t = m[j]; m[j] = Math.min(m[j] + 1, m[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return m[b.length]; }; let b = null, s = 9; for (const x of L) { const v = d(w.toLowerCase(), x.toLowerCase()); if (v < s) { s = v; b = x; } } return s <= Math.max(1, Math.floor(w.length / 3)) ? b : null; };
/* ---------- 돌리기 ---------- */
export function* run(tree, { host = {}, vars: V0 = {}, out = () => {}, limit = 50000, rnd = Math.random, step = true } = {}) {
  const G = new Map(Object.entries(V0)), BR = Symbol('b'), CO = Symbol('c'); let n = 0, depth = 0;
  const ints = (v, w) => { if (typeof v === 'boolean') return +v; if (typeof v !== 'number') die('TypeError', `${w}에는 정수가 와야 하는데 ${tn(v)}${jo(tn(v), '이')} 왔어요`, typeof v === 'string' ? 'int( ) 로 수로 바꿔 보세요' : ''); return v; };
  const one = (a, lo, hi, w) => { if (a.length < lo || a.length > hi) die('TypeError', `${w}( ) 안에는 ${lo === hi ? lo + '개' : lo + '~' + hi + '개'}가 와야 하는데 ${a.length}개가 왔어요`); return a; };
  const cmpf = (a, b) => lt(a, b) ? -1 : lt(b, a) ? 1 : 0;
  function* sortBy(L, kw) { let a = [...L]; for (const k in kw) if (k !== 'key' && k !== 'reverse') die('TypeError', `${k} 는 여기에 쓸 수 없어요`); let ks = a; if (kw.key && kw.key !== null) { ks = []; for (const x of a) ks.push(yield* call(kw.key, [x], {})); } const id = a.map((_, i) => i), rv = kw.reverse !== undefined && truth(kw.reverse); id.sort((p, q) => (rv ? cmpf(ks[q], ks[p]) : cmpf(ks[p], ks[q])) || p - q); return id.map(i => a[i]); }
  const best = s => function* (a, kw) { let L = a.length === 1 ? [...iter(a[0])] : a; if (!L.length) { if (a.length) { if ('default' in kw) return kw.default; die('ValueError', '빈 목록에서는 고를 수 없어요'); } die('TypeError', '견줄 것을 넣어 주세요'); } let b = L[0], kb = kw.key ? yield* call(kw.key, [b], {}) : b; for (const x of L.slice(1)) { const k = kw.key ? yield* call(kw.key, [x], {}) : x; if (s > 0 ? lt(kb, k) : lt(k, kb)) { b = x; kb = k; } } return b; };
  const toInt = (v, b) => { if (typeof v === 'string') { const s = v.trim().replace(/_/g, ''); if (!/^[+-]?\d+$/.test(s)) die('ValueError', `${repr(v)}${jo(v, '은')} 정수로 바꿀 수 없어요`, /^[+-]?\d*\.\d+$/.test(s) ? 'float( ) 로 바꿔 보세요' : '숫자로만 된 글자여야 해요'); return sn(+s); } if (isN(v)) { if (!Number.isFinite(num(v))) die('OverflowError', '끝없는 수는 정수로 못 바꿔요'); return sn(Math.trunc(num(v))); } die('TypeError', `${tn(v)}${jo(tn(v), '은')} 정수로 바꿀 수 없어요`); };
  const RND = { randint: a => { one(a, 2, 2, 'randint'); const [x, y] = a.map(v => ints(v, 'randint')); if (x > y) die('ValueError', '작은 수를 앞에 써 주세요'); return x + Math.floor(rnd() * (y - x + 1)); }, choice: a => { const L = [...iter(one(a, 1, 1, 'choice')[0])]; if (!L.length) die('IndexError', '빈 목록에서는 고를 수 없어요'); return L[Math.floor(rnd() * L.length)]; }, random: () => new F(rnd()), shuffle: a => { const L = a[0]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return null; } };
  const MODS = { random: RND, math: { sqrt: a => { const v = num(a[0]); if (v < 0) die('ValueError', '음수의 제곱근은 구할 수 없어요'); return new F(Math.sqrt(v)); }, floor: a => sn(Math.floor(num(a[0]))), ceil: a => sn(Math.ceil(num(a[0]))), sin: a => new F(Math.sin(num(a[0]))), cos: a => new F(Math.cos(num(a[0]))), gcd: a => { let [x, y] = a.map(Math.abs); while (y) [x, y] = [y, x % y]; return x; }, pi: new F(Math.PI) } };
  const mod = m => { if (!MODS[m]) die('ModuleNotFoundError', `${m}${jo(m, '은')} 이 섬에 없는 도구예요`, 'random 과 math 만 있어요'); const o = {}; for (const k in MODS[m]) o[k] = typeof MODS[m][k] === 'function' ? new Bi(k, MODS[m][k]) : MODS[m][k]; return { mod: m, o, n: m }; };
  const B = {
    print: (a, kw) => { for (const k in kw) if (k !== 'sep' && k !== 'end') die('TypeError', `print 에는 ${k} 가 없어요`); out(a.map(str).join(kw.sep ?? ' ') + (kw.end ?? '\n')); return null; },
    len: a => { const v = one(a, 1, 1, 'len')[0]; return typeof v === 'string' ? cps(v).length : Array.isArray(v) ? v.length : v instanceof T ? v.a.length : v instanceof D ? v.m.size : v instanceof R ? v.n : die('TypeError', `${tn(v)}${jo(tn(v), '은')} 길이를 셀 수 없어요`, isN(v) ? 'str( ) 로 글자로 바꾸면 자릿수를 셀 수 있어요' : ''); },
    range: a => { const [x, y, z] = one(a, 1, 3, 'range').map(v => ints(v, 'range')); if (z === 0) die('ValueError', '0 칸씩은 건너뛸 수 없어요'); return y === undefined ? new R(0, x, 1) : new R(x, y, z ?? 1); },
    int: a => a.length ? toInt(a[0]) : 0, float: a => { const v = a[0] ?? 0; if (typeof v === 'string') { const s = v.trim(); if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) die('ValueError', `${repr(v)}${jo(v, '은')} 소수로 바꿀 수 없어요`); return new F(+s); } return isN(v) ? new F(num(v)) : die('TypeError', `${tn(v)}${jo(tn(v), '은')} 소수로 바꿀 수 없어요`); },
    str: a => a.length ? str(a[0]) : '', bool: a => a.length ? truth(a[0]) : false, list: a => a.length ? [...iter(a[0])] : [], tuple: a => new T(a.length ? [...iter(a[0])] : []), dict: a => { const d = new D(); if (a.length) (a[0] instanceof D ? a[0].es : [...iter(a[0])].map(x => [...iter(x)])).forEach(([k, v]) => d.set(k, v)); return d; },
    abs: a => { const v = one(a, 1, 1, 'abs')[0]; return isN(v) ? fl(v) ? new F(Math.abs(v.v)) : Math.abs(+v) : die('TypeError', `${tn(v)}${jo(tn(v), '은')} 절댓값이 없어요`); }, min: best(-1), max: best(1),
    sum: a => { let s = a[1] ?? 0; for (const x of iter(one(a, 1, 2, 'sum')[0])) s = bin('+', s, x); return s; }, round: a => { const [v, k] = one(a, 1, 2, 'round'); if (!isN(v)) die('TypeError', `${tn(v)}${jo(tn(v), '은')} 반올림할 수 없어요`); return k === undefined || k === null ? sn(evenR(num(v), 0)) : fl(v) ? new F(evenR(num(v), k)) : k < 0 ? evenR(num(v), k) : +v; },
    sorted: function* (a, kw) { return yield* sortBy(iter(one(a, 1, 1, 'sorted')[0]), kw); }, reversed: a => [...iter(a[0])].reverse(), enumerate: (a, kw) => { const s = a[1] ?? kw.start ?? 0; return [...iter(a[0])].map((v, i) => new T([i + s, v])); }, zip: a => { const L = a.map(x => [...iter(x)]); return Array.from({ length: Math.min(...L.map(x => x.length)) }, (_, i) => new T(L.map(x => x[i]))); },
    map: function* (a) { const r = []; for (const x of iter(a[1])) r.push(yield* call(a[0], [x], {})); return r; }, any: a => [...iter(a[0])].some(truth), all: a => [...iter(a[0])].every(truth), ord: a => a[0].codePointAt(0), chr: a => String.fromCodePoint(a[0]),
    input: function* (a) { const q = a.length ? str(a[0]) : ''; const r = yield { t: 'ask', q, line: LN }; return String(r ?? ''); },
  };
  for (const k in B) B[k] = new Bi(k, B[k]); for (const k in host) B[k] = new Bi(k, host[k]);
  const M = {
    list: { append: (o, a) => { o.push(one(a, 1, 1, 'append')[0]); return null; }, pop: (o, a) => { if (!o.length) die('IndexError', '빈 목록에서는 꺼낼 수 없어요'); return o.splice(a.length ? ix(a[0], o.length, '목록') : o.length - 1, 1)[0]; }, insert: (o, a) => { o.splice(a[0] < 0 ? Math.max(0, a[0] + o.length) : a[0], 0, a[1]); return null; }, remove: (o, a) => { const i = o.findIndex(x => eq(x, a[0])); if (i < 0) die('ValueError', `${repr(a[0])}${jo(repr(a[0]), '이')} 목록에 없어요`); o.splice(i, 1); return null; }, index: (o, a) => { const i = o.findIndex(x => eq(x, a[0])); return i < 0 ? die('ValueError', `${repr(a[0])}${jo(repr(a[0]), '이')} 목록에 없어요`) : i; }, count: (o, a) => o.filter(x => eq(x, a[0])).length, reverse: o => { o.reverse(); return null; }, clear: o => { o.length = 0; return null; }, copy: o => [...o], extend: (o, a) => { o.push(...iter(a[0])); return null; }, sort: function* (o, a, kw) { const r = yield* sortBy(o, kw); o.splice(0, o.length, ...r); return null; } },
    str: { upper: o => o.toUpperCase(), lower: o => o.toLowerCase(), strip: (o, a) => { if (!a.length) return o.trim(); const s = new Set(cps(a[0])); let c = cps(o); while (c.length && s.has(c[0])) c.shift(); while (c.length && s.has(c.at(-1))) c.pop(); return c.join(''); }, split: (o, a) => a.length && a[0] !== null ? (a[0] === '' ? die('ValueError', '무엇으로 나눌지 비어 있어요') : o.split(a[0])) : o.trim() ? o.trim().split(/\s+/) : [], join: (o, a) => { const L = [...iter(a[0])]; L.forEach((x, i) => typeof x !== 'string' && die('TypeError', `${i}번이 ${tn(x)}예요. 글자만 이어 붙일 수 있어요`)); return L.join(o); }, replace: (o, a) => o.split(a[0]).join(a[1]), find: (o, a) => { const i = o.indexOf(a[0]); return i < 0 ? -1 : cps(o.slice(0, i)).length; }, count: (o, a) => a[0] === '' ? cps(o).length + 1 : o.split(a[0]).length - 1, startswith: (o, a) => o.startsWith(a[0]), endswith: (o, a) => o.endsWith(a[0]), isdigit: o => /^\d+$/.test(o), isalpha: o => /^\p{L}+$/u.test(o), title: o => o.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (m, x, y) => x + y.toUpperCase()), capitalize: o => o.slice(0, 1).toUpperCase() + o.slice(1).toLowerCase(), zfill: (o, a) => /^[+-]/.test(o) ? o[0] + o.slice(1).padStart(a[0] - 1, '0') : o.padStart(a[0], '0') },
    dict: { keys: o => o.es.map(e => e[0]), values: o => o.es.map(e => e[1]), items: o => o.es.map(e => new T(e)), get: (o, a) => o.has(a[0]) ? o.get(a[0]) : a[1] ?? null, pop: (o, a) => { if (!o.has(a[0])) { if (a.length > 1) return a[1]; die('KeyError', `${repr(a[0])}${jo(repr(a[0]), '이')} 사전에 없어요`); } const v = o.get(a[0]); o.del(a[0]); return v; }, clear: o => { o.m.clear(); return null; } },
    tuple: { index: (o, a) => { const i = o.a.findIndex(x => eq(x, a[0])); return i < 0 ? die('ValueError', `${repr(a[0])}${jo(repr(a[0]), '이')} 묶음에 없어요`) : i; }, count: (o, a) => o.a.filter(x => eq(x, a[0])).length },
  };
  const kind = o => Array.isArray(o) ? 'list' : typeof o === 'string' ? 'str' : o instanceof D ? 'dict' : o instanceof T ? 'tuple' : null;
  const look = (E, x) => { if (E.L && E.L.has(x.n)) return E.L.get(x.n); for (let p = E.up; p; p = p.up) if (p.L && p.L.has(x.n)) return p.L.get(x.n); if (E.own && E.own.has(x.n) && !E.gl.has(x.n)) die('UnboundLocalError', `함수 안에서 ${x.n}에 값을 넣기 전에 먼저 썼어요`, `함수 밖의 ${x.n}${jo(x.n, '을')} 바꾸려면 global ${x.n}${jo(x.n, '을')} 써요`); if (G.has(x.n)) return G.get(x.n); if (Object.hasOwn(B, x.n)) return B[x.n]; const c = near(x.n, [...(E.L ? E.L.keys() : []), ...G.keys(), ...Object.keys(B)]); die('NameError', `${x.n}${jo(x.n, '이')} 무엇인지 몰라요`, c ? `혹시 ${c}${jo(c, '을')} 쓰려던 건가요?` : `글자라면 따옴표로 감싸고, 값이라면 먼저 ${x.n} = … 로 만들어 주세요`); };
  const put = (E, nm, v) => { if (E.L && !E.gl.has(nm)) E.L.set(nm, v); else G.set(nm, v); };
  function* assign(E, t, v) { if (t.k === 'name') return put(E, t.n, v); if (t.k === 'idx') { const o = yield* ev(E, t.o), i = yield* ev(E, t.i); if (o instanceof D) return o.set(i, v); if (Array.isArray(o)) { o[ix(i, o.length, '목록')] = v; return; } die('TypeError', `${tn(o)}${jo(tn(o), '은')} 안의 하나만 바꿀 수 없어요`); } const L = [...iter(v)]; if (L.length !== t.a.length) die('ValueError', `받을 이름은 ${t.a.length}개인데 값은 ${L.length}개예요`); for (let i = 0; i < L.length; i++) yield* assign(E, t.a[i], L[i]); }
  function* call(f, a, kw) {
    if (f instanceof Bi) { const r = f.f(a, kw); return r && typeof r === 'object' && typeof r.next === 'function' ? yield* r : r ?? null; }
    if (!(f instanceof Fn)) die('TypeError', `${tn(f)}${jo(tn(f), '은')} 함수가 아니라서 ( ) 를 붙일 수 없어요`);
    const L = new Map(), p = f.p; if (a.length > p.length) die('TypeError', `${f.n}${jo(f.n, '은')} ${p.length}개를 받는데 ${a.length}개를 주었어요`); p.forEach((x, i) => { if (i < a.length) L.set(x, a[i]); else if (x in kw) L.set(x, kw[x]); else if (i >= p.length - f.d.length) L.set(x, f.d[i - (p.length - f.d.length)]); else die('TypeError', `${f.n}에 줄 ${x}${jo(x, '이')} 빠졌어요`, `${f.n}(${p.join(', ')}) 처럼 모두 넣어 주세요`); }); for (const k in kw) if (!p.includes(k)) die('TypeError', `${f.n}에는 ${k}${jo(k, '이')} 없어요`);
    if (++depth > 180) die('RecursionError', '함수가 자기를 너무 많이 불렀어요', '언제 멈출지 if 로 정해 주세요'); const E = { L, gl: f.gl, own: f.own, up: f.up, fn: f.n }, l0 = LN; let r = null;
    if (f.e) r = yield* ev(E, f.e); else { const q = yield* body(E, f.b); if (q && q.ret) r = q.v; } depth--; LN = l0; return r;
  }
  function* ev(E, x) {
    switch (x.k) {
      case 'lit': return x.v; case 'name': return look(E, x); case 'tuple': case 'list': { const r = []; for (const y of x.a) r.push(yield* ev(E, y)); return x.k === 'list' ? r : new T(r); }
      case 'dict': { const d = new D(); for (const [k, v] of x.a) { const q = yield* ev(E, k); d.set(q, yield* ev(E, v)); } return d; }
      case 'fstr': { let s = ''; for (const p of x.p) s += typeof p === 'string' ? p : fmt(yield* ev(E, p[0]), p[1]); return s; }
      case 'or': { const a = yield* ev(E, x.a); return truth(a) ? a : yield* ev(E, x.b); } case 'and': { const a = yield* ev(E, x.a); return truth(a) ? yield* ev(E, x.b) : a; } case 'not': return !truth(yield* ev(E, x.a)); case 'tern': return truth(yield* ev(E, x.c)) ? yield* ev(E, x.a) : yield* ev(E, x.b);
      case 'neg': case 'pos': { const v = yield* ev(E, x.a); if (!isN(v)) die('TypeError', `${tn(v)} 앞에는 ${x.k === 'neg' ? '-' : '+'} 를 붙일 수 없어요`); const s = x.k === 'neg' ? -1 : 1; return fl(v) ? new F(s * v.v) : sn(s * +v); }
      case 'bin': { const a = yield* ev(E, x.a), b = yield* ev(E, x.b); return bin(x.o, a, b); }
      case 'cmp': { let a = yield* ev(E, x.a); for (const [o, y] of x.r) { const b = yield* ev(E, y); const r = o === '==' ? eq(a, b) : o === '!=' ? !eq(a, b) : o === '<' ? lt(a, b) : o === '>' ? lt(b, a) : o === '<=' ? lt(a, b) || eq(a, b) : o === '>=' ? lt(b, a) || eq(a, b) : o === 'in' ? has(b, a) : o === 'not in' ? !has(b, a) : (typeof a === 'object' && a !== null || typeof b === 'object' && b !== null ? a === b : a === b) === (o === 'is'); if (!r) return false; a = b; } return true; }
      case 'idx': { const o = yield* ev(E, x.o); return getI(o, yield* ev(E, x.i)); } case 'slice': { const o = yield* ev(E, x.o), q = []; for (const y of [x.a, x.b, x.c]) { const v = y ? yield* ev(E, y) : null; q.push(v === null ? null : ints(v, '자르기')); } return slice(o, ...q); }
      case 'lam': { const f = new Fn('lambda', x.p, null, []); f.e = x.e; f.gl = new Set(); f.up = E; return f; }
      case 'comp': { const r = [], L = new Map(), S = { L, gl: new Set(), up: E }; yield* (function* go(i) { if (i === x.q.length) { r.push(yield* ev(S, x.x)); return; } const q = x.q[i], it = yield* ev(i ? S : E, q.it); a: for (const v of iter(it)) { tick(); yield* assign(S, q.v, v); for (const c of q.c) if (!truth(yield* ev(S, c))) continue a; yield* go(i + 1); } })(0); return r; }
      case 'attr': { const o = yield* ev(E, x.o); if (o && o.mod) { if (x.n in o.o) return o.o[x.n]; die('AttributeError', `${o.mod}에는 ${x.n}${jo(x.n, '이')} 없어요`, (c => c ? `혹시 ${c}?` : '')(near(x.n, Object.keys(o.o)))); } const k = kind(o); if (k && Object.hasOwn(M[k], x.n)) return new Bi(x.n, (a, kw) => M[k][x.n](o, a, kw)); const c = k && near(x.n, Object.keys(M[k])); die('AttributeError', `${tn(o)}에는 .${x.n}${jo(x.n, '이')} 없어요`, c ? `혹시 .${c}${jo(c, '을')} 쓰려던 건가요?` : ''); }
      case 'call': { const f = yield* ev(E, x.f), a = [], kw = {}; for (const y of x.a) a.push(yield* ev(E, y)); for (const k in x.kw) kw[k] = yield* ev(E, x.kw[k]); LN = x.line; return yield* call(f, a, kw); }
    }
  }
  const tick = () => { if (++n > limit) die('Loop', '끝나지 않고 계속 돌고 있어요', '반복이 언제 멈출지 살펴보세요'); };
  const vars = E => { const o = {}; for (const [k, v] of G) if (!(v instanceof Fn) && !(v && v.mod) && !(v instanceof Bi)) o[k] = v; const l = {}; if (E.L) for (const [k, v] of E.L) l[k] = v; return { g: o, l, fn: E.fn || '' }; };
  function* body(E, b) { for (const s of b) { const r = yield* st(E, s); if (r) return r; } return null; }
  function* at(E, line) { LN = line; tick(); if (step) yield { t: 'line', line, get vars() { return vars(E); } }; }
  function* st(E, s) {
    if (s.k !== 'if') yield* at(E, s.line);
    switch (s.k) {
      case 'pass': case 'global': return null; case 'break': return BR; case 'continue': return CO; case 'return': return { ret: 1, v: s.v ? yield* ev(E, s.v) : null }; case 'expr': yield* ev(E, s.e); return null;
      case 'set': { const v = yield* ev(E, s.v); for (const t of s.ts) yield* assign(E, t, v); return null; }
      case 'aug': { if (s.e.k === 'name') { const a = look(E, s.e), b = yield* ev(E, s.v); if (Array.isArray(a) && s.o === '+') { a.push(...iter(b)); return null; } put(E, s.e.n, bin(s.o, a, b)); return null; } const o = yield* ev(E, s.e.o), i = yield* ev(E, s.e.i), v = bin(s.o, getI(o, i), yield* ev(E, s.v)); if (o instanceof D) o.set(i, v); else if (Array.isArray(o)) o[ix(i, o.length, '목록')] = v; else die('TypeError', `${tn(o)}${jo(tn(o), '은')} 안의 하나만 바꿀 수 없어요`); return null; }
      case 'del': { if (s.e.k === 'name') { look(E, s.e); (E.L && E.L.has(s.e.n) ? E.L : G).delete(s.e.n); return null; } const o = yield* ev(E, s.e.o), i = yield* ev(E, s.e.i); if (o instanceof D) { getI(o, i); o.del(i); } else if (Array.isArray(o)) o.splice(ix(i, o.length, '목록'), 1); return null; }
      case 'if': for (const [c, b, l] of s.cs) { yield* at(E, l); if (truth(yield* ev(E, c))) return yield* body(E, b); } return s.el ? yield* body(E, s.el) : null;
      case 'while': for (let first = true; ; first = false) { if (!first) yield* at(E, s.line); if (!truth(yield* ev(E, s.c))) return null; const r = yield* body(E, s.b); if (r === BR) return null; if (r && r !== CO) return r; }
      case 'for': { const o = yield* ev(E, s.it), it = iter(o); if (Array.isArray(o)) { for (let i = 0; i < o.length; i++) { if (i) yield* at(E, s.line); yield* assign(E, s.v, o[i]); const r = yield* body(E, s.b); if (r === BR) break; if (r && r !== CO) return r; } return null; } let first = true; for (const v of it) { if (!first) yield* at(E, s.line); first = false; yield* assign(E, s.v, v); const r = yield* body(E, s.b); if (r === BR) break; if (r && r !== CO) return r; } return null; }
      case 'def': { const d = []; for (const x of s.d) d.push(yield* ev(E, x)); const f = new Fn(s.n, s.p, s.b, d); f.gl = new Set(); f.own = new Set(s.p); (function w(b) { for (const q of b) { if (q.k === 'global') q.n.forEach(x => f.gl.add(x)); const nm = t => t.k === 'name' ? f.own.add(t.n) : t.a && t.a.forEach(nm); if (q.k === 'set') q.ts.forEach(nm); if (q.k === 'aug') nm(q.e); if (q.k === 'for') nm(q.v); if (q.k === 'def') f.own.add(q.n); if (q.cs) { q.cs.forEach(c => w(c[1])); q.el && w(q.el); } if (q.b && q.k !== 'def') w(q.b); } })(s.b); f.up = E.L ? E : null; put(E, s.n, f); return null; }
      case 'import': put(E, s.n, mod(s.n)); return null; case 'from': { const m = mod(s.n); for (const a of s.a) { if (!(a in m.o)) die('ImportError', `${s.n}에는 ${a}${jo(a, '이')} 없어요`); put(E, a, m.o[a]); } return null; }
    }
  }
  yield* body({ L: null, gl: new Set() }, tree.b); return { steps: n, vars: vars({}) };
}
