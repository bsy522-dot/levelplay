/* 영어판 ④ 화면·이야기 글(js 안의 한글)을 뽑는다.
 *  · 글자 그대로('…') → 그대로 한 줄   · 틀(`…${x}…`, '…'+x+'…') → {이름} 자리가 있는 한 줄
 *  실행: node _tools/i18n/extract_ui.mjs <출력 폴더> [한 조각 글자 수=5200]
 *  조각 한 줄 = {"k":"한국어 틀","w":"파일:줄 · 쓰이는 곳","x":{자리 이름: 원래 식}} → 번역자는 "en" 을 붙여 돌려준다 */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { parse } from './vendor/acorn.mjs';
const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const H = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
export const SKIP = ['js/learn/variety.js'];
export function jsFiles(dir = path.join(GAME, 'js')) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? jsFiles(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []))
    .filter((f) => !SKIP.includes(path.relative(GAME, f).replace(/\\/g, '/'))).sort();
}
const kids = (n) => Object.entries(n).flatMap(([k, v]) => (k === 'type' || k === 'loc' ? [] : Array.isArray(v) ? v.filter((x) => x && x.type) : v && v.type ? [v] : []));
/** '+' 로 이은 글을 차례대로 편다 */
function flat(n, src) {
  if (n.type === 'BinaryExpression' && n.operator === '+') return [...flat(n.left, src), ...flat(n.right, src)];
  if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
  if (n.type === 'TemplateLiteral') return tpl(n, src);
  return [{ src: src.slice(n.start, n.end), node: n }];
}
const tpl = (n, src) => n.quasis.flatMap((q, i) => (i < n.expressions.length ? [q.value.cooked, { src: src.slice(n.expressions[i].start, n.expressions[i].end), node: n.expressions[i] }] : [q.value.cooked]));
/** 조각 배열 → {key: '{0}은(는) …', parts, exprs} */
export function toKey(parts) {
  let key = ''; const exprs = [];
  for (const p of parts) { if (typeof p === 'string') key += p; else { key += `{${exprs.length}}`; exprs.push(p.src); } }
  return { key, exprs };
}
export function scan(file) {
  const src = fs.readFileSync(file, 'utf8');
  const ast = parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
  const out = [];
  const add = (parts, n, ctx) => {
    if (!parts.some((p) => typeof p === 'string' && H.test(p))) return;
    const { key, exprs } = toKey(parts);
    out.push({ key, exprs, line: n.loc.start.line, start: n.start, end: n.end, type: n.type, ctx: [...ctx] });
  };
  (function walk(n, ctx, parent, slot) {
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration') return;
    let c = ctx;
    if (n.type === 'FunctionDeclaration' && n.id) c = [...ctx, n.id.name];
    if (n.type === 'CallExpression') c = [...ctx, src.slice(n.callee.start, n.callee.end).slice(-24) + '()'];
    if (n.type === 'Property' && !n.computed && n.key) c = [...ctx, '.' + (n.key.name || n.key.value)];
    if (n.type === 'BinaryExpression' && n.operator === '+') {
      const parts = flat(n, src);
      if (parts.some((p) => typeof p === 'string' && H.test(p))) {
        add(parts, n, c);
        for (const p of parts) if (typeof p !== 'string') walk(p.node, c, n);
        return;
      }
    }
    if (n.type === 'TemplateLiteral') {
      add(tpl(n, src), n, c);
      n.expressions.forEach((e) => walk(e, c, n));
      return;
    }
    if (n.type === 'Literal' && typeof n.value === 'string') {
      const cmp = parent && parent.type === 'BinaryExpression' && ['===', '!==', '==', '!='].includes(parent.operator);
      const key = parent && parent.type === 'Property' && parent.key === n && !parent.computed;
      if (H.test(n.value) && !key) { add([n.value], n, c); out[out.length - 1].cmp = cmp; }
      return;
    }
    kids(n).forEach((k) => walk(k, c, n));
  })(ast, [], null);
  return out;
}
/** 틀 속 자리 이름: 짧은 변수 이름은 그대로(a, n, name), 긴 식은 x1, x2 … 같은 식은 같은 이름 */
export function named(key, exprs) {
  const by = new Map(), used = new Set(); let x = 0;
  const name = (s) => {
    if (by.has(s)) return by.get(s);
    let nm = /^[A-Za-z_$][\w$]{0,9}$/.test(s) ? s : /^[A-Za-z_$][\w$.]{0,18}$/.test(s) ? s.split('.').pop() : '';
    if (!nm || used.has(nm)) nm = `x${++x}`;
    used.add(nm); by.set(s, nm); return nm;
  };
  const names = exprs.map(name);
  return { k: key.replace(/\{(\d+)\}/g, (m, i) => `{${names[i]}}`), names, x: Object.fromEntries([...by].filter(([s, nm]) => s !== nm).map(([s, nm]) => [nm, s.length > 90 ? s.slice(0, 90) + '…' : s])) };
}
if (process.argv[1] && process.argv[1].endsWith('extract_ui.mjs')) {
  const OUT = path.resolve(process.argv[2] || '.'), LIM = Number(process.argv[3] || 5200);
  fs.mkdirSync(OUT, { recursive: true });
  const seen = new Map(), groups = {};
  for (const f of jsFiles()) {
    const rel = path.relative(GAME, f).replace(/\\/g, '/');
    for (const r of scan(f)) {
      if (r.cmp) continue;
      if (seen.has(r.key)) continue;
      const nm = named(r.key, r.exprs);
      const row = { k: nm.k, w: `${rel.replace('js/', '')}:${r.line} ${r.ctx.slice(-3).join(' ')}`.trim() };
      if (Object.keys(nm.x).length) row.x = nm.x;
      seen.set(r.key, row);
      (groups[rel] = groups[rel] || []).push(row);
    }
  }
  const G = [['ui_math', ['js/learn/math.js']], ['ui_adv', ['js/learn/math_adv.js']], ['ui_events', ['js/world/events.js']]];
  const rest = Object.keys(groups).filter((f) => !G.some((g) => g[1].includes(f)));
  G.push(['ui_game', rest]);
  let total = 0;
  for (const [name, files] of G) {
    const rows = files.flatMap((f) => groups[f] || []); let buf = [], n = 0, i = 1;
    const flush = () => { if (!buf.length) return; fs.writeFileSync(path.join(OUT, `${name}_${String(i++).padStart(2, '0')}.json`), '[\n' + buf.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n'); buf = []; n = 0; };
    for (const r of rows) { const c = (r.k.match(/[가-힣]/g) || []).length; if (n + c > LIM) flush(); buf.push(r); n += c; total += c; }
    flush();
    console.log(name, rows.length + '줄', i - 1 + '조각');
  }
  console.log('한글', total + '자', seen.size + '줄');
}
