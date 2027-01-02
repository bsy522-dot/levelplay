/* 영어로 공부하기 (2027-01-02). 회장님: "수학 과학 문제 한해서 영어로 바꾸게 하는것도 만들어주고"
 *  · 말 설정은 세이브가 아니라 기기에 따로 적는다(pokered_edu_lang). 세이브·문제 뽑기·정답은 건드리지 않는다:
 *    문제는 늘 한국어로 만들고, 화면에 보이기 직전에만 영어로 바꾼다.
 *  · 과학·원리 문제: data/en/bank.json 에서 같은 번호의 영어 문제를 찾아, 보기 글로 순서를 맞춘다.
 *  · 계산 문제: data/en/ui.json 의 글 틀("{x1}은(는) {n}보다 커" → "{x1} is more than {n}")로 바꾼다.
 *  영어를 못 만들면(내려받기 실패·빠진 글) 한국어 문제가 그대로 나온다. */
import { DB } from './data.js';

const KEY = 'pokered_edu_lang';
export const LANGS = { ko: '한국어', ms: '수학·과학 문제는 영어로' };
export function lang() { try { const v = localStorage.getItem(KEY); return LANGS[v] ? v : 'ko'; } catch { return 'ko'; } }
export function setLang(v) { try { localStorage.setItem(KEY, v); } catch { /* 저장이 막힌 기기: 이번만 한국어 */ } }

let EN = null, loading = null;
export function loadEn() {
  if (EN) return Promise.resolve(true);
  const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
  loading = loading || Promise.all([j('data/en/ui.json'), j('data/en/bank.json')]).then(([ui, bank]) => { useEn(ui, bank); return true; })
    .catch((e) => { console.warn('영어 자료를 못 받음 → 한국어로', e); loading = null; return false; });
  return loading;
}
/** 문제를 내기 전에: 영어 설정이면 자료를 받아 둔다 (느린 인터넷에서 게임이 멈추지 않게 6초까지만 기다린다) */
export const readyEn = () => (lang() === 'ko' || EN ? null : Promise.race([loadEn(), new Promise((r) => setTimeout(r, 6000))]));
export const quizEn = (subj) => !!EN && lang() === 'ms' && (subj === 'math' || subj === 'sci');

/* ── 글 틀 ── */
const HAN = /[가-힣]/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* 숫자·자리 뒤 조사는 만들 때 바뀐다(fixJosa) → 짝을 모두 받아 준다 */
const JO = [['이라서', '라서'], ['이라고', '라고'], ['이야', '야'], ['으로', '로'], ['과', '와'], ['을', '를'], ['은', '는'], ['이', '가']];
const RAW = [['이(가)', '이', '가'], ['을(를)', '을', '를'], ['은(는)', '은', '는'], ['와(과)', '와', '과'], ['(으)로', '으로', '로']];
const or = (a) => `(?:${a.map(esc).join('|')})`;
function litRe(s, afterSlot) {
  let out = '', i = 0;
  while (i < s.length) {
    const rest = s.slice(i), raw = RAW.find((p) => rest.startsWith(p[0]));
    if (raw) { out += or(raw); i += raw[0].length; continue; }
    if (i === 0 ? afterSlot : /[\d)²³]/.test(s[i - 1])) {
      const jo = JO.find((p) => p.some((w) => rest.startsWith(w) && !/[가-힣(]/.test(rest[w.length] || '')));
      if (jo) { const w = jo.find((x) => rest.startsWith(x)); out += or(jo); i += w.length; continue; }
    }
    out += esc(s[i]); i++;
  }
  return out;
}
const NUM = '−?\\d+(?:[.,/]\\d+)*';
const ANY = '(?:\\((?:[^()]|\\([^()]*\\))*\\)|[^()])*?'; // 자리에 들어갈 글: 괄호는 짝이 맞게
let exact = new Map(), forms = [], memo = new Map();
export function useEn(ui, bank) {
  EN = { ...ui, bank }; exact = new Map(); forms = []; memo = new Map();
  for (const [k0, v0] of Object.entries(ui.t)) {
    let k = k0.replace(/^\s*📖\s*/u, ''), v = v0.replace(/^\s*📖\s*/u, ''); // 화면이 📖 를 붙인다
    if (/^\s/.test(k)) v = v.trimStart(); if (/\s$/.test(k)) v = v.trimEnd(); k = k.trim();
    if (/^[.,]\s/.test(k) && /^[.,]\s/.test(v)) { k = k.slice(2); v = v.slice(2); } // 바깥 빈칸은 tr1 이 되살린다
    if (!/\{[\w$]+\}/.test(k)) { exact.set(k, v); continue; }
    const bits = k.split(/\{([\w$]+)\}/), names = [], lits = [];
    let re = '^', re1 = '^'; // re1: 빈칸 하나 뒤의 자리는 수라고 보고 먼저 맞춰 본다('{x1} {w}가지')
    bits.forEach((b, i) => {
      if (!(i % 2)) { const l = litRe(b, i > 0); re += l; re1 += l; lits.push(b); return; }
      const first = names.indexOf(b); names.push(b);
      const g = first >= 0 ? `(\\${first + 1})` : bits[i + 1] === '' && i + 2 < bits.length ? `(${NUM}|${ANY})` : `(${ANY})`; // 같은 자리가 두 번 나오면 같은 값
      re += g; re1 += first < 0 && i > 1 && bits[i - 1] === ' ' ? `(${NUM})` : g;
    });
    const key = lits.flatMap((l) => l.split(/[이가을를은는와과으로라서고야()\d]+/)).sort((a, b) => b.length - a.length)[0]; // 먼저 걸러 내는 글
    forms.push({ re: re + '$', re1: re1 === re ? null : re1 + '$', names, v, key, lits, w: lits.join('').length - names.length * 0.1 });
  }
  forms.sort((a, b) => b.w - a.w);
}
const even = (v) => { let d = 0; for (const c of v) { if (c === '(') d++; else if (c === ')' && --d < 0) return false; } return d === 0; };
const good = (v, depth) => !HAN.test(v) || !HAN.test(tr1(v, depth + 1));
/** 자리 경계가 여럿일 때('{x1} {x2}'): 모든 자리가 영어로 바뀌는 나누기를 찾는다 */
function slide(f, s, depth) {
  const val = {}, out = []; let left = 3000;
  const go = (i, pos) => { // i 번째 자리
    if (--left < 0) return false;
    if (i === f.names.length) return pos === s.length;
    const n = f.names[i], lit = f.lit[i + 1], last = i === f.names.length - 1;
    for (let e = pos; e <= s.length; e++) {
      const v = s.slice(pos, e); if (n in val && val[n] !== v) continue;
      lit.lastIndex = e; const m = lit.exec(s); if (!m || (last && lit.lastIndex !== s.length)) continue;
      const next = lit.lastIndex; if (!even(v) || v === s || !good(v, depth)) continue;
      const had = n in val; val[n] = v; out[i + 1] = v;
      if (go(i + 1, next)) return true;
      if (!had) delete val[n];
    }
    return false;
  };
  f.lit[0].lastIndex = 0; const m = f.lit[0].exec(s);
  return m && go(0, f.lit[0].lastIndex) ? out : null;
}
const UNIT = /^([−+\d.,/\s]+)([가-힣%]+)$/;
const TAIL = /^([^가-힣]*[^가-힣\s])(?:이라서|라서|이라고|라고|이라|라|이야|야|으로|로|과|와|을|를|은|는|이|가|까지)$/;
const WORD = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
function fill(f, m, depth) {
  const val = {}; f.names.forEach((n, i) => { if (!(n in val)) val[n] = m[i + 1]; });
  let bad = false;
  const s = f.v.replace(/\{([\w$]+)(?::([w2]))?(?:#([^{}#]*)#([^{}#]*))?\}/g, (_, n, as, one, many) => {
    const raw = val[n] ?? '';
    if (one !== undefined) return /^\s*1\s*$/.test(raw) ? one : many;
    if (as === 'w' && WORD[raw]) return WORD[raw]; // {n:w} 는 낱말로(two 3s), {m:2} 는 두 자리로(8:05)
    if (as === '2') return raw.padStart(2, '0');
    const t = tr1(raw, depth + 1); if (HAN.test(t)) bad = true; return t;
  });
  return bad ? null : s;
}
function tr1(s, depth) {
  if (!HAN.test(s)) return s;
  const hit = exact.get(s); if (hit !== undefined) return hit;
  const old = memo.get(s); if (old !== undefined) return old;
  if (depth > 8) return s;
  let out = null;
  const t = s.trim();
  if (t !== s) { const x = tr1(t, depth + 1); return HAN.test(x) ? s : s.match(/^\s*/)[0] + x + s.match(/\s*$/)[0]; }
  for (const f of forms) {
    if (f.key && !s.includes(f.key)) continue;
    if (!f.names.length) continue;
    if (typeof f.re === 'string') f.re = new RegExp(f.re);
    if (f.re1) { if (typeof f.re1 === 'string') f.re1 = new RegExp(f.re1); const m1 = s.match(f.re1); if (m1 && (out = fill(f, m1, depth)) != null) break; }
    const m = s.match(f.re); if (!m || m.slice(1).some((x) => x === s)) continue;
    out = fill(f, m, depth);
    if (out == null && f.names.length > 1) { f.lit = f.lit || f.lits.map((l, i) => new RegExp(litRe(l, i > 0), 'y')); const r = slide(f, s, depth); if (r) out = fill(f, r, depth); }
    if (out != null) break;
  }
  if (out == null) {
    let m;
    if ((m = t.match(UNIT)) && exact.has(m[2])) out = m[1] + exact.get(m[2]);
    if (out == null && (m = t.match(TAIL))) out = m[1];
    if (out == null && (m = t.match(/^([.,:;]\s+)([\s\S]+)$/))) { const x = tr1(m[2], depth + 1); if (!HAN.test(x)) out = m[1] + x; }
    if (out == null && (m = t.match(/^([\s\S]+?)([.,:;!]+)$/))) { const x = tr1(m[1], depth + 1); if (!HAN.test(x)) out = x + m[2]; }
    if (out == null) for (const cut of [/(?<=[.!?\n]) ?/, /(?<=:) /, /, /, / (?=[=→+×÷−] )|(?<=[=→+×÷−]) /, /(?= · )/, / (?=\p{Extended_Pictographic})/u]) { // 이어 붙인 글: 잘라서 따로
      const p = s.split(cut); if (p.length < 2) continue;
      const q = p.map((x) => tr1(x, depth + 1)); if (q.some((x) => HAN.test(x))) continue;
      out = q.map((x) => x.trim()).filter(Boolean).join(cut.source === ', ' ? ', ' : ' '); break;
    }
    if (out == null) for (const e of s.matchAll(/[.!?] /g)) { // 두 도막: 앞 몇 문장 + 나머지
      const a = tr1(s.slice(0, e.index + 1), depth + 1); if (HAN.test(a)) continue;
      const b = tr1(s.slice(e.index + 2), depth + 1); if (!HAN.test(b)) { out = `${a} ${b}`; break; }
    }
    if (out == null) for (const at of [/^([^가-힣]*?\s)(\(?[가-힣][\s\S]*)$/, /^([\s\S]*[가-힣)]\s)([^가-힣]+)$/]) { // 식 + 말, 말 + 식
      if (!(m = s.match(at))) continue;
      const q = tr1(m[1], depth + 1) + tr1(m[2], depth + 1); if (!HAN.test(q)) { out = q; break; }
    }
  }
  if (out == null) out = s; else out = out.replace(/ {2,}/g, ' ');
  if (memo.size > 20000) memo.clear();
  memo.set(s, out);
  return out;
}
/** 한국어 글 → 영어. 못 바꾸면 한국어 그대로 */
export const tr = (s) => (EN && typeof s === 'string' ? tr1(s, 0) : s);
/* 낱말로 적은 수가 문장 앞에 오면 대문자로 */
const CAP = new RegExp(`(^|[.!?] )(${WORD.slice(1).join('|')})(?= )`, 'g');
const deep = (v) => (typeof v === 'string' ? tr(v).replace(CAP, (m, a, b) => a + b[0].toUpperCase() + b.slice(1)) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v);
/** 그림에 '영어로 그려라' 표시 */
const pict = (p) => (p ? { ...p, _en: 1 } : p);
const hasKo = (v) => HAN.test(JSON.stringify(v));

/* ── 문제 한 개를 영어로 ── */
const source = (id) => (DB.science || []).find((q) => q.id === id) || (DB.concept || []).find((q) => q.id === id);
export function enView(it, src = source) {
  if (!EN || !it) return null;
  try {
    if (it.think && it.en) return { ...it, ...it.en, pic: pict(it.en.pic), viz: pict(it.en.viz), voc: gloss([it.en.q, ...it.en.a].join(' ')) }; // 사고력 문제: 영어를 함께 만들어 둔다
    const b = it.id && EN.bank[it.id];
    if (b) {
      const o = src(it.id); if (!o) return null;
      const at = it.a.map((t) => o.a.indexOf(t)); // 섞이거나 3개로 줄어든 보기 → 원래 번호
      if (at.includes(-1) || new Set(at).size !== at.length || at[it.c] !== o.c) return null;
      const wrong = {}; at.forEach((k, i) => { if (i !== it.c && b.wrong[k]) wrong[i] = b.wrong[k]; });
      return { ...it, q: b.q, a: at.map((k) => b.a[k]), why: b.why, wrong, help: b.help, steps: b.steps, need: b.need, voc: b.voc || [], pic: pict(b.pic), viz: pict(b.viz) };
    }
    if (it.id) return null;
    const v = {}; for (const k of ['q', 'a', 'why', 'wrong', 'help', 'steps', 'need', 'pic', 'viz']) if (it[k] != null) v[k] = deep(it[k]);
    if (new Set(v.a || []).size !== (v.a || []).length || hasKo([v.q, v.a, v.why, v.wrong, v.help || '', v.steps || ''])) { console.warn('영어로 못 바꾼 문제', it.q); return null; }
    if (v.need && hasKo(v.need)) v.need = '';
    return { ...it, ...v, pic: pict(v.pic), viz: pict(v.viz), voc: gloss([v.q, v.help, ...v.a].join(' ')) };
  } catch (e) { console.warn('영어 바꾸기', e); return null; }
}
const gloss = (s) => Object.entries(EN.gloss || {}).filter(([w]) => new RegExp(`\\b${w}(?:s|es)?\\b`, 'i').test(s)).slice(0, 8);
export const enTitle = (id, t) => (EN && EN.titles[id]) || tr(t);
export const enWhy = (id) => (EN && EN.why[id]) || '';
