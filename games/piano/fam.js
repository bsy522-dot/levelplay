// 우리 노래: 가족이 건반을 눌러 한 음씩(반·한·두 박) 넣거나 '도도솔솔 라라솔-'처럼 글로 적어 만드는 노래. 들어보기·고치기·이름·저장, 노래책 '우리 노래' 칸에서 기다려 주기·천천히·제 빠르기로 친다. 곡 파일(JSON) 내보내기·넣기, 옛판 기록(piano-v3-family·piano-v3-recordings)을 처음 한 번 옮겨 옴
import { $, clamp } from './base.js';
import { A, save, showKeys, lay } from './app.js';
import { ic, h, toast, modal, close } from './ui.js';
import { press, release } from './kb.js';
import * as snd from './snd.js';
export const FAM_MAX = 60, REC_MAX = 10, Q_MAX = 600;
const PCN = ['도', '도#', '레', '레#', '미', '파', '파#', '솔', '솔#', '라', '라#', '시'], ENN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
export const octOf = m => Math.floor(m / 12) - 1;
const mark = m => { const o = octOf(m); return o > 4 ? '높은'.repeat(o - 4) : o < 4 ? '낮은'.repeat(4 - o) : ''; }; // 가운데 도~시(4옥타브)는 표시 없음
export const solf = m => mark(m) + PCN[m % 12];
export const durLab = d => { const w = Math.floor(d + 1e-6), f = d - w > .25; return !w ? '반 박' : (KN[w] ? KN[w] + ' 박' : w + '박') + (f ? ' 반' : ''); };
export const cnt = q => q ? q.filter(x => x[0]).length : 0;
const beats = q => q.reduce((a, x) => a + x[1], 0);
const same = (a, b) => a.length == b.length && a.every((x, i) => x[0] == b[i][0] && x[1] == b[i][1]);
const newId = () => { let id; do id = 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); while (A.D.fam.some(f => f.id == id)); return id; };
/* ---------- 계이름 글 읽기 ----------
   도 레 미 파 솔 라 시(C D E 도 됨) · 높은도 · 낮은솔 · ↑↓ · 파# · 시b · 솔-(한 박 더) · /(쉼) · (도레)는 괄호 안 음이 반 박씩
   표시(높은·낮은·↑↓·C5)가 하나도 없고 auto 면 앞 음과 가깝게 높이를 고른다(옛판과 같음). 표시가 있으면 모든 음을 가운데 도~시 기준으로 */
const SO = { '도': 0, '레': 2, '미': 4, '파': 5, '솔': 7, '쏠': 7, '라': 9, '시': 11 }, EO = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parse(text, auto = 1) {
  const s = String(text || '').slice(0, 4000), marked = /높은|낮은|[↑↓^]|[A-G][#♯b♭]?[1-7]/.test(s); if (marked) auto = 0;
  const q = []; let prev = null, up = 0, bad = 0, i = 0, g = 0; const u = () => g ? .5 : 1;
  while (i < s.length && q.length < Q_MAX) {
    if (s.startsWith('높은', i)) { up++; i += 2; continue; } if (s.startsWith('낮은', i)) { up--; i += 2; continue; }
    const c = s[i];
    if (c == '↑' || c == '^') { up++; i++; continue; } if (c == '↓') { up--; i++; continue; }
    if (c == '(' || c == '（') { g = 1; i++; continue; } if (c == ')' || c == '）') { g = 0; i++; continue; }
    const L = c in SO ? SO[c] : c in EO ? EO[c] : null;
    if (L == null) {
      if ('-~ー—'.includes(c) && q.length) q[q.length - 1][1] = Math.min(16, q[q.length - 1][1] + u()); // 앞 음(쉼)을 늘림
      else if (c == '/') q.push([0, u()]);
      else if ((c == '|' || c == '\n') && q.some(x => x[0])) q.push([0, 1]); // 옛판처럼 줄 바꿈·세로줄도 한 박 쉼
      else if (!/[\s\[\]{}.,·'"’]/.test(c)) bad++;
      i++; continue;
    }
    let j = i + 1, acc = 0, oc = null;
    if (s[j] == '#' || s[j] == '♯') { acc = 1; j++; } else if (s[j] == 'b' || s[j] == '♭') { acc = -1; j++; }
    if (c in EO && /[1-7]/.test(s[j] || '')) { oc = +s[j]; j++; }
    const b = L + acc; let m;
    if (oc != null) m = (oc + 1) * 12 + b;
    else if (up || !auto || prev == null) m = 60 + b + 12 * up;
    else { let best = 1e9; for (let o = 2; o <= 6; o++) { const x = (o + 1) * 12 + b, sc = Math.abs(x - prev) + .5 * Math.abs(x - 66); if (sc < best) { best = sc; m = x; } } } // 앞 음과 가깝되 가운데(파#4)에서 너무 멀어지지 않게
    m = clamp(m, 21, 108); q.push([m, u()]); prev = m; up = 0; i = j;
  }
  return { q, bad, marked, n: cnt(q) };
}
/* 음 목록 → 글(위 규칙 그대로 다시 읽힘). 네 박마다 띄어 씀 */
export function gen(q) {
  let out = '', gr = '', bt = 0; const fl = () => { if (gr) { out += '(' + gr + ')'; gr = ''; } };
  for (const [m, d0] of q) {
    const d = Math.max(.5, Math.round(d0 * 2) / 2), tk = m ? solf(m) : '/', ex = m ? '-' : '/';
    if (Number.isInteger(d)) { fl(); out += tk + ex.repeat(d - 1); } else gr += tk + ex.repeat(Math.round(d * 2) - 1); // 반 박이 섞인 음만 괄호(괄호 안은 한 칸이 반 박), 붙은 것끼리 한 괄호
    bt += d; if (Math.abs(bt / 4 - Math.round(bt / 4)) < 1e-6) { fl(); out += ' '; }
  }
  fl(); return out.trim();
}
/* ---------- 노래 한 곡 다듬기·바꾸기 ---------- */
export function clean(f, loose) { // loose: 만드는 중(음이 적어도 됨)
  if (!f || typeof f != 'object') return null; const q = [];
  for (const it of Array.isArray(f.q) ? f.q.slice(0, Q_MAX) : []) { if (!Array.isArray(it)) continue; const m = Math.round(+it[0]) || 0, d = Math.min(16, Math.round(+it[1] * 2) / 2); if (!(d >= .5) || (m && (m < 21 || m > 108))) continue; q.push([m, d]); }
  if (!loose) { while (q.length && !q[0][0]) q.shift(); while (q.length && !q[q.length - 1][0]) q.pop(); if (cnt(q) < 2) return null; }
  const o = { id: String(f.id || '').replace(/[^\w]/g, '').slice(0, 24) || null, t: String(f.t || '').slice(0, 30), bpm: clamp(Math.round(+f.bpm || 100), 30, 240), q, x: typeof f.x == 'string' ? f.x.slice(0, 4000) : '', auto: f.auto ? 1 : 0, src: ['key', 'text', 'file', 'old'].includes(f.src) ? f.src : 'key', at: +f.at || 0 };
  if (!loose) { o.id ||= newId(); o.t = o.t.trim() || '우리 노래'; }
  return o;
}
const SRC = { key: '건반으로 넣은 노래', text: '글로 적은 노래', file: '파일로 넣은 노래', old: '예전 피아노에서 옮겨 온 노래' };
/* 노래책·노래 치기가 쓰는 모양(songs.js notes() 가 q 를 음표로 바꿈). 한 손(오른손) 가락 */
export const famSong = f => ({ id: 'u_' + f.id, t: f.t, by: '우리 노래', why: `${cnt(f.q)}음 · ${SRC[f.src] || SRC.key}`, lv: 5, fam: f.id, ts: [4, 4], bpm: f.bpm, q: f.q });
export const famById = id => A.D.fam.find(f => 'u_' + f.id == id || f.id == id) || null;
const nameOk = (t, not) => !A.D.fam.some(f => f.t == t && f.id != not);
const uniq = (t, not) => { if (nameOk(t, not)) return t; let n = 2; while (!nameOk(`${t} ${n}`, not)) n++; return `${t} ${n}`.slice(0, 34); };
const noteMidi = s => { const m = /^([A-G])(#|b)?(-?\d)$/.exec(String(s || '').trim()); if (!m) return 0; const v = (+m[3] + 1) * 12 + EO[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0); return v >= 21 && v <= 108 ? v : 0; };
/* 옛판·파일의 음표({note:'C4', time, duration, hand})를 한 줄 가락으로: 반 박 눈금에 맞추고, 같은 때 여러 음이면 가장 높은 음, 오른손이 있으면 오른손만 */
function melody(ns) {
  const nn = []; for (const n of ns.slice(0, 3000)) { const m = noteMidi(n && n.note), t = n ? +n.time : NaN, d = n ? +n.duration : NaN; if (m && isFinite(t) && t >= 0 && t <= 1e5 && isFinite(d) && d > 0 && d <= 64) nn.push({ m, t: Math.round(t * 2) / 2, d: clamp(Math.round(d * 2) / 2, .5, 16), h: n.hand == 'L' ? 'L' : 'R' }); }
  const R = nn.some(n => n.h == 'R') ? nn.filter(n => n.h == 'R') : nn; R.sort((a, b) => a.t - b.t || b.m - a.m);
  const q = []; let t = 0, ps = null;
  for (const n of R) { if (q.length >= Q_MAX) break; if (ps != null && n.t == ps) continue; if (ps != null && n.t < t) { q[q.length - 1][1] = n.t - ps; t = n.t; } if (n.t > t) q.push([0, Math.min(16, n.t - t)]); q.push([n.m, n.d]); ps = n.t; t = n.t + n.d; }
  return q;
}
export const toNotes = q => { const o = []; let t = 0; for (const [m, d] of q) { if (m) o.push({ note: ENN[m % 12] + octOf(m), time: t, duration: d, hand: 'R' }); t += d; } return o; };
export function fromOld(s, src = 'file') { // 옛판 우리집 노래·곡 파일 한 곡 → 새 모양(못 읽으면 null)
  if (!s || typeof s != 'object') return null;
  const t = (typeof s.name == 'string' ? s.name : typeof s.t == 'string' ? s.t : '').trim().slice(0, 30) || '우리 노래', auto = s.auto !== false && s.auto !== 0;
  let q = Array.isArray(s.q) ? s.q : Array.isArray(s.notes) ? melody(s.notes) : null;
  if (!q || cnt(q) < 2) q = typeof s.text == 'string' ? parse(s.text, auto).q : null;
  return clean({ id: newId(), t, bpm: +s.bpm || 100, q, x: typeof s.text == 'string' ? s.text : '', auto, src, at: Date.now() });
}
/* 옛판 녹음({name, events:[{midi, time(ms), type:'on'|'off'}]}) → 새 녹음({ t, ev:[[ms, 건반, 세기, 길이]] }) */
function recOld(r) {
  if (!r || !Array.isArray(r.events)) return null; const on = {}, ev = [];
  for (const e of r.events.slice(0, 6000)) { if (!e || typeof e != 'object') continue; const m = Math.round(+e.midi), t = +e.time; if (!(m >= 21 && m <= 108) || !isFinite(t) || t < 0 || t > 36e5) continue; if (e.type == 'on') { const x = [Math.round(t), m, 70, 0]; ev.push(x); on[m] = x; } else if (e.type == 'off' && on[m]) { on[m][3] = Math.max(30, Math.round(t - on[m][0])); on[m] = null; } }
  for (const x of ev) if (!x[3]) x[3] = 300; ev.sort((a, b) => a[0] - b[0]); if (!ev.length) return null;
  return { n: 0, at: 0, t: typeof r.name == 'string' ? r.name.slice(0, 30) : '', old: 1, ev: ev.slice(0, 3000) };
}
/* ---------- 저장 다듬기 + 옛 기록 이어받기(처음 한 번만, 옛 열쇠는 그대로 둠) ---------- */
export function init() {
  const D = A.D; D.fam = (Array.isArray(D.fam) ? D.fam : []).map(f => { try { return clean(f); } catch { return null; } }).filter(Boolean).slice(0, FAM_MAX);
  const s = new Set(); D.fam = D.fam.filter(f => !s.has(f.id) && s.add(f.id)); // 같은 번호가 둘이면 하나만
  try { const d = D.famDraft; D.famDraft = d && typeof d == 'object' ? { ...clean(d, 1), id: typeof d.id == 'string' ? d.id : null, tab: d.tab == 'text' ? 'text' : 'key', dur: [.5, 1, 2].includes(d.dur) ? d.dur : 1, c: Math.round(+d.c) || 0, ed: d.ed ? 1 : 0 } : null; } catch { D.famDraft = null; }
  if (D.famDraft) { const f = D.famDraft; f.c = clamp(f.c, 0, f.q.length); if (!f.ed) f.c = f.q.length; }
  D.mem = Math.max(0, Math.round(+D.mem) || 0);
}
export function migrate() {
  const D = A.D; if (D.mig) return null; let fam = 0, rec = 0;
  try { const a = JSON.parse(localStorage.getItem('piano-v3-family') || '[]'), arr = Array.isArray(a) ? a : a && Array.isArray(a.songs) ? a.songs : [];
    for (const s of arr.slice(0, FAM_MAX)) { try { const f = fromOld(s, 'old'); if (f && D.fam.length < FAM_MAX && !D.fam.some(x => x.t == f.t && same(x.q, f.q))) { f.t = uniq(f.t); D.fam.push(f); fam++; } } catch { } } } catch { } // 모양이 깨진 기록은 건너뛰고 멈추지 않는다
  try { const a = JSON.parse(localStorage.getItem('piano-v3-recordings') || '[]'); if (Array.isArray(a)) { let n = D.rec.reduce((x, r) => Math.max(x, r.n || 0), 0); for (const r of a.slice(-40).reverse()) { if (D.rec.length >= REC_MAX) break; try { const v = recOld(r); if (v) { v.n = ++n; D.rec.push(v); rec++; } } catch { } } } } catch { } // 옛 녹음은 오래된 것이 앞에 있어 뒤집어(최근 것부터) 담음
  D.mig = 1; save(); return { fam, rec };
}
const warn = (t, ms = 2600) => { const L = $('list'), f = L && L.classList.contains('on') && L.querySelector('.fb'); if (!f) { toast(t, ms); return; } let e = $('fwarn'); if (!e) { e = h('p', 'fw'); e.id = 'fwarn'; f.after(e); } e.innerHTML = t; }; // 목록 화면은 위 띠(알림 자리)가 숨어 있어 단추 바로 아래에 적음
/* ---------- 곡 파일(JSON): 내보내기·넣기 (옛판 곡 파일과 같은 모양이라 서로 주고받음) ---------- */
export function exportFam() {
  const songs = A.D.fam.map(f => ({ name: f.t, bpm: f.bpm, text: f.x || gen(f.q), auto: !!f.auto, notes: toNotes(f.q) }));
  const b = new Blob([JSON.stringify({ kind: 'piano-family-songs', v: 1, songs }, null, 1)], { type: 'application/json' }), a = document.createElement('a'), d = new Date(), p = n => String(n).padStart(2, '0');
  a.href = URL.createObjectURL(b); a.download = `우리노래_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export function importFam(file, done) {
  if (!file) return; if (file.size > 2e6) { warn('파일이 너무 커요. 2MB 아래 곡 파일만 넣을 수 있어요'); return; }
  const r = new FileReader(); r.onerror = () => warn('파일을 읽지 못했어요. 다시 골라 주세요');
  r.onload = () => {
    let o; try { o = JSON.parse(r.result); } catch { warn('곡 파일이 아니에요. 이 피아노에서 내보낸 .json 파일을 골라 주세요'); return; }
    const arr = Array.isArray(o) ? o : o && Array.isArray(o.songs) ? o.songs : o && (o.notes || o.q || o.text) ? [o] : [], add = [];
    for (const s of arr.slice(0, FAM_MAX)) { try { const f = fromOld(s, 'file'); if (f && ![...A.D.fam, ...add].some(x => x.t == f.t && same(x.q, f.q))) add.push(f); } catch { } }
    if (!add.length) { warn(arr.length ? '이미 있는 노래이거나 넣을 수 있는 음이 없어요' : '넣을 수 있는 노래가 없어요'); return; }
    for (const f of add) f.t = uniq(f.t); A.D.fam = add.concat(A.D.fam).slice(0, FAM_MAX); save(); done && done(add.map(f => f.id));
  };
  r.readAsText(file);
}
/* ---------- 노래책 '우리 노래' 칸 ---------- */
const hasDraft = () => { const d = A.D.famDraft; return d && (d.q.length || (d.x || '').trim()) ? d : null; };
export const draftAt = () => { const d = hasDraft(); return d ? { k: 'songs', what: `${d.t || '새 노래'} 만들기 ${d.q.length + 1}번째 음부터`, t: '노래', go: () => A.go('make'), list: () => A.go('songs', 5) } : null; };
function newSong() {
  if (!hasDraft()) { A.go('make', { new: 1 }); return; }
  modal(`<h2>만들던 노래가 있어요</h2><p>${esc(A.D.famDraft.t || '새 노래')} · ${cnt(A.D.famDraft.q)}음까지 넣었어요.</p><div class="bs"><button class="bt bx" id="fn1">${ic('plus')}새로 만들기</button><button class="bt g bx" id="fn2">${ic('play')}이어 만들기</button></div>`);
  $('fn1').onclick = () => { close(); A.D.famDraft = null; A.go('make', { new: 1 }); }; $('fn2').onclick = () => { close(); A.go('make'); };
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export let markIds = []; // 방금 넣은·저장한 노래(목록에서 테두리)
export function famTab(sc, pick) {
  const D = A.D, d = hasDraft(), why = sc.querySelector('.why'); if (why) why.textContent = '가족이 직접 넣은 노래예요. 건반을 눌러 한 음씩 넣거나, 도도솔솔처럼 글로 적어요.';
  const it = (cls, icon, t, s, on, right = '') => { const e = h('button', 'it f' + (cls ? ' ' + cls : ''), `<span class="n">${icon}</span><span><b>${esc(t)}</b><small>${esc(s)}</small></span><span>${right}</span>`, on); sc.append(e); return e; };
  if (d) it('g', ic('pen'), `이어 만들기 · ${d.t || '새 노래'}`, `${cnt(d.q)}음까지 넣었어요`, () => A.go('make')).id = 'fcont';
  it(d ? 'c' : D.fam.length ? '' : 'g', ic('plus'), '새 노래 만들기', '건반을 눌러 한 음씩 · 글로 적기', newSong).id = 'fnew';
  D.fam.forEach((f, i) => { const s = famSong(f), b = D.best[s.id] || {}, st = Math.max(0, ...Object.values(b).map(v => v.s || 0)); const e = it((st ? 'done' : '') + (markIds.includes(f.id) ? ' on' : ''), String(i + 1), f.t, s.why, () => pick(s, e), `<span class="st">${[1, 2, 3].map(k => ic('star', k <= st ? 'fill="currentColor"' : 'class="e" fill="currentColor"')).join('')}</span>`); e.dataset.id = s.id; });
  const bar = h('div', 'fb'), inp = h('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain'; inp.id = 'ffile'; inp.hidden = true;
  const ex = h('button', 'bt bx', `${ic('up')}파일로 내보내기`, () => { if (D.fam.length) exportFam(); else warn('아직 넣은 노래가 없어요'); }); ex.id = 'fexp'; ex.disabled = !D.fam.length;
  const im = h('button', 'bt bx', `${ic('down')}곡 파일 넣기`, () => inp.click()); im.id = 'fimp';
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; importFam(f, ids => { markIds = ids; A.go('songs', 5); }); };
  bar.append(ex, im, inp); sc.append(bar);
  if (D.fam.length) { const p = h('p', 'why', `이 기기에만 저장돼요. 다른 기기로 옮기려면 파일로 내보내 그 기기에서 넣어요. 노래는 ${FAM_MAX}곡까지.`); p.style.marginTop = '10px'; sc.append(p); }
  const m = markIds.length && sc.querySelector('.it.on'); if (m) setTimeout(() => m.scrollIntoView({ block: 'nearest' }), 30); markIds = [];
}
/* 노래 고른 창(setup)에서: 고치기·지우기 */
export function famEdit(id) {
  const f = famById(id); if (!f) return; const d = hasDraft();
  const go = () => { close(); A.D.famDraft = { id: f.id, t: f.t, bpm: f.bpm, q: f.q.map(x => x.slice()), x: f.x || '', auto: f.auto, src: f.src, tab: f.src == 'text' ? 'text' : 'key', dur: 1, c: f.q.length, ed: 0 }; A.go('make'); };
  if (!d || d.id == f.id) { go(); return; }
  modal(`<h2>만들던 노래가 있어요</h2><p>'${esc(d.t || '새 노래')}'를 만들던 중이에요. 그 노래는 버리고 '${esc(f.t)}'를 고칠까요?</p><div class="bs"><button class="bt bx" id="fe1">${ic('pen')}이 노래 고치기</button><button class="bt g bx" id="fe2">${ic('play')}만들던 노래 이어서</button></div>`);
  $('fe1').onclick = go; $('fe2').onclick = () => { close(); A.go('make'); };
}
export function famDel(id, btn) {
  if (!btn.dataset.arm) { btn.dataset.arm = 1; btn.innerHTML = `${ic('x')}한 번 더 누르면 지워요`; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.arm; btn.innerHTML = `${ic('x')}지우기`; } }, 3000); return; }
  const f = famById(id); if (!f) return; A.D.fam = A.D.fam.filter(x => x.id != f.id); delete A.D.best['u_' + f.id]; if (A.D.last && A.D.last.id == 'u_' + f.id) A.D.last = null; save(); close(); A.go('songs', 5);
}
/* ---------- 만들기 화면: 음표 칸 자리에 넣은 음(칸)과 단추, 아래는 건반 그대로 ---------- */
let dr = null, pv = null, mk = null, tm = 0;
const fresh = () => ({ id: null, t: '', bpm: 100, q: [], x: '', auto: 1, src: 'key', tab: 'key', dur: 1, c: 0, ed: 0 });
const keep = () => { A.D.famDraft = dr; A.D.at = 'make'; clearTimeout(tm); tm = setTimeout(save, 250); }; // 고칠 때마다(조금 모아서) 저장: 나갔다 와도 그 자리부터
function build() {
  mk = h('div', '', `<div id="mq"></div><div id="mxw"><textarea id="mt" spellcheck="false" autocomplete="off" placeholder="예) 도도솔솔 라라솔- / 파파미미 레레도-"></textarea><p id="mrd"></p></div>
  <div class="mb"><button data-d=".5">반 박</button><button data-d="1">한 박</button><button data-d="2">두 박</button><button id="mrs">${ic('rest')}쉼</button><button id="mdl">${ic('del')}지우기</button><button id="mtg"></button><button id="mpl"></button><button id="msv" class="g">${ic('ok')}저장</button></div>`); mk.id = 'mk'; $('hud').append(mk);
  mk.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = +b.dataset.d; dr.dur = d; if (dr.ed && dr.c > 0) { dr.q[dr.c - 1][1] = d; changed(1); } else { btns(); keep(); } });
  $('mrs').onclick = () => put(0); $('mdl').onclick = () => { stopPv(); if (dr.c > 0) { dr.q.splice(dr.c - 1, 1); dr.c--; if (!dr.ed) dr.c = dr.q.length; changed(1); } };
  $('mtg').onclick = () => { stopPv(); dr.tab = dr.tab == 'text' ? 'key' : 'text'; if (dr.tab == 'text' && (!dr.x || !same(parse(dr.x, dr.auto).q, dr.q))) dr.x = gen(dr.q); draw(); keep(); };
  $('mpl').onclick = () => pv ? stopPv() : playPv(); $('msv').onclick = saveBox;
  $('mq').onclick = e => { const b = e.target.closest('.nt'); if (!b) return; stopPv(); const i = +b.dataset.i; if (i < 0 || (dr.ed && dr.c == i + 1)) { dr.ed = 0; dr.c = dr.q.length; } else { dr.ed = 1; dr.c = i + 1; } chips(); btns(); title(); keep(); }; // 칸을 누르면 그 음을 고름(뒤에 넣고, 길이·지우기가 그 음에), 한 번 더 누르면 끝으로
  $('mt').oninput = () => { stopPv(); const v = $('mt').value; if (!dr.q.length && !(dr.x || '').trim()) dr.auto = 1; dr.x = v; const r = parse(v, dr.auto); dr.q = r.q; dr.ed = 0; dr.c = dr.q.length; dr.src = 'text'; chips(); read(r); title(); keep(); }; // 처음부터 글로 적으면 높이를 알아서(옛판과 같음)
}
const put = m => { stopPv(); if (dr.q.length >= Q_MAX) { toast(`노래 한 곡에 ${Q_MAX}음까지 넣을 수 있어요`); return; } dr.q.splice(dr.c, 0, [m, dr.dur]); dr.c++; if (!dr.ed) dr.c = dr.q.length; changed(1); };
function changed(byKey) { if (byKey) { dr.auto = 0; dr.x = gen(dr.q); if (dr.tab == 'text') { $('mt').value = dr.x; read(parse(dr.x, 0)); } } chips(); btns(); title(); keep(); } // 건반으로 고치면 글도 그 음 그대로(높이 표시 붙여) 다시 씀
const unit = () => lay() == 'T' ? 80 : 64, wOf = d => Math.round(unit() * (1 + (Math.min(d, 4) - .5) * .5));
function chips() {
  const el = $('mq'); let s = '';
  dr.q.forEach(([m, d], i) => { s += `<button class="nt${m ? '' : ' r'}${dr.ed && i == dr.c - 1 ? ' sel' : ''}" data-i="${i}" style="width:${wOf(d)}px"><small>${m ? mark(m) : ''}</small><b>${m ? PCN[m % 12] : '쉼'}</b><em>${durLab(d)}</em></button>`; });
  s += `<button class="nt nx${dr.ed ? '' : ' sel'}" data-i="-1" style="width:${wOf(dr.dur)}px"><b>${ic('plus')}</b><em>${dr.q.length ? '다음 음' : '건반을 눌러요'}</em></button>`;
  el.innerHTML = s; const c = el.querySelector('.nt.sel'); if (c) { const L = lay() == 'L'; if (L) el.scrollLeft = Math.max(0, c.offsetLeft - el.clientWidth + c.offsetWidth + 8); else el.scrollTop = Math.max(0, c.offsetTop - el.clientHeight + c.offsetHeight + 6); } // 고른 칸(넣을 자리)이 늘 보이게
}
function btns() {
  mk.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d == (dr.ed && dr.c > 0 ? dr.q[dr.c - 1][1] : dr.dur)));
  $('mtg').innerHTML = dr.tab == 'text' ? `${ic('keys')}건반으로` : `${ic('pen')}글로 적기`; $('mpl').innerHTML = pv ? `${ic('stop')}그만` : `${ic('play')}들어보기`; $('mpl').classList.toggle('on', !!pv);
}
function read(r) { $('mrd').innerHTML = (r.n ? `읽은 음 ${r.n}개${r.bad ? ` · 모르는 글자 ${r.bad}개는 뺐어요` : ''}` : '계이름을 적으면 아래 건반 위에 음이 생겨요') + '<br>높은도 · 낮은솔 · 파# · 솔-(한 박 더) · (도레)(반 박씩) · /(쉼)'; }
const title = () => A.top(dr.t || (dr.id ? '노래 고치기' : '새 노래 만들기'), dr.ed ? `${dr.c}번째 음을 골랐어요 · 길이를 바꾸거나 지워요` : `${cnt(dr.q)}음 · ${+beats(dr.q).toFixed(1)}박${dr.tab == 'text' ? ' · 글로 적기' : ''}`);
function draw() { mk.dataset.t = dr.tab; mk.dataset.l = lay(); if (dr.tab == 'text') { $('mt').value = dr.x || ''; read(parse(dr.x, dr.auto)); } chips(); btns(); title(); }
/* 들어보기: 고른 음부터(없으면 처음부터) 그 빠르기로, 칸과 건반이 함께 빛남 */
function playPv() { if (cnt(dr.q) < 1) { toast('먼저 건반을 눌러 음을 넣어요'); return; } snd.on(); const i0 = dr.ed && dr.c > 0 ? dr.c - 1 : 0; let t = 0; const at = dr.q.map(x => { const a = t; t += x[1]; return a; }); pv = { t0: performance.now() + 150, i: i0, b0: at[i0], at, held: [] }; btns(); }
function stopPv() { if (!pv) return; for (const m of pv.held) { snd.up(m, 0, 'f'); release(m); } pv = null; const e = $('mq'); e && e.querySelectorAll('.pl').forEach(b => b.classList.remove('pl')); btns(); }
function pvFrame() {
  const spb = 60000 / dr.bpm, t = (performance.now() - pv.t0) / spb + pv.b0;
  while (pv.i < dr.q.length && pv.at[pv.i] <= t) { const i = pv.i++, [m, d] = dr.q[i]; const e = $('mq'); e.querySelectorAll('.pl').forEach(b => b.classList.remove('pl')); const c = e.querySelector(`.nt[data-i="${i}"]`); if (c) { c.classList.add('pl'); if (lay() == 'L') { if (c.offsetLeft < e.scrollLeft || c.offsetLeft + c.offsetWidth > e.scrollLeft + e.clientWidth) e.scrollLeft = c.offsetLeft - 8; } else if (c.offsetTop + c.offsetHeight > e.scrollTop + e.clientHeight || c.offsetTop < e.scrollTop) e.scrollTop = c.offsetTop - 6; }
    if (m) { snd.hit(m, .7, 0, 'f'); press(m, 'A'); pv.held.push(m); setTimeout(() => { snd.up(m, 0, 'f'); release(m); }, d * spb * .9); } }
  if (pv.i >= dr.q.length && t > pv.at[dr.q.length - 1] + dr.q[dr.q.length - 1][1]) stopPv();
}
function saveBox() {
  stopPv(); if (cnt(dr.q) < 2) { toast('음을 두 개 넘게 넣어 주세요'); return; }
  const d = modal(`<h2>${dr.id ? '고친 노래 저장' : '노래 저장'}</h2><div class="lab">노래 이름</div><input class="nmi" id="fnm" maxlength="30" placeholder="우리 노래" autocomplete="off">
  <div class="lab">빠르기</div><div class="seg bx" id="fbp"><button data-k="70">느리게</button><button data-k="100">보통</button><button data-k="130">빠르게</button></div>
  <p class="mh">노래책 '우리 노래' 칸에 들어가요. 기다려 주기·천천히·제 빠르기로 칠 수 있어요.</p><div class="bs"><button class="bt bx" id="fbk">${ic('pen')}더 고치기</button><button class="bt g bx" id="fsv">${ic('ok')}저장</button></div>`);
  const nm = $('fnm'); nm.value = dr.t; const ref = () => d.querySelectorAll('#fbp button').forEach(b => b.classList.toggle('on', +b.dataset.k == dr.bpm)); ref();
  d.querySelectorAll('#fbp button').forEach(b => b.onclick = () => { dr.bpm = +b.dataset.k; ref(); keep(); }); nm.oninput = () => { dr.t = nm.value.slice(0, 30); title(); keep(); };
  $('fbk').onclick = close; $('fsv').onclick = () => {
    dr.t = nm.value.trim().slice(0, 30); const old = dr.id && famById(dr.id), f = clean({ ...dr, id: old ? old.id : null, t: uniq(dr.t || '우리 노래', old && old.id), x: dr.x || gen(dr.q), at: old ? old.at : Date.now() });
    if (!f) { toast('음을 두 개 넘게 넣어 주세요'); return; }
    if (old) A.D.fam[A.D.fam.indexOf(old)] = f; else { if (A.D.fam.length >= FAM_MAX) { toast(`노래는 ${FAM_MAX}곡까지예요. 안 치는 노래를 지우고 저장해요`, 3000); return; } A.D.fam.unshift(f); }
    A.D.famDraft = dr = null; A.D.at = 'song'; save(); close(); markIds = [f.id]; A.go('songs', 5);
  };
}
export const MAKE = {
  enter(a) { if (!mk) build(); if (a && a.new) A.D.famDraft = null; dr = A.D.famDraft || fresh(); A.D.famDraft = dr; A.D.at = 'make'; mk.classList.add('on'); draw();
    const ms = dr.q.filter(x => x[0]).map(x => x[0]); if (ms.length) { const lo = Math.min(...ms.slice(-12)), hi = Math.max(...ms.slice(-12)); showKeys(Math.min(lo, 60), Math.max(hi, 72)); } else showKeys(60, 72); },
  exit() { stopPv(); clearTimeout(tm); if (mk) mk.classList.remove('on'); if (dr && !dr.q.length && !(dr.x || '').trim()) A.D.famDraft = null; save(); dr = null; }, // 아무것도 안 넣고 나가면 만들던 노래로 남기지 않음
  back: () => A.go('songs', 5), info: () => saveBox(),
  place(top, kbTop) { if (!mk || !dr) return; mk.style.top = top + 'px'; mk.style.height = Math.max(0, kbTop - top) + 'px'; if (mk.dataset.l != lay()) draw(); },
  down(m) { put(m); },
  frame() { if (pv) pvFrame(); },
  aim: nov => dr && !dr.q.length && dr.tab == 'key' ? A.keyAim(60, '눌러서 넣어요') : null, // 처음엔 가운데 도를 가리킴
  state: () => dr && { q: dr.q.map(x => x.slice()), c: dr.c, ed: dr.ed, tab: dr.tab, dur: dr.dur, x: dr.x, t: dr.t, bpm: dr.bpm, id: dr.id, pv: !!pv, pi: pv ? pv.i : -1 }
};
