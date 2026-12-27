// 기호 외우기: 네 개씩 보고 → 여러 방향으로 묻고(기호·이름·표 자리) → 표가 물든다. 틀린 것은 그 판 끝에 다시, 배우던 네 개를 마저 외우고 나서 새 네 개. 외운 것도 한 번씩 섞어 묻는다.
// 세기(0~4)는 맞히면 +1, 틀리면 0. 3 이상이면 '외움'. 무리 이름은 세로줄에 불을 켜고 묻는다.
import { snd } from './base.js';
import { EL, USE, FAM, famOf, cell } from './elems.js';
import { modal, isOpen, talk, shuffle, josa } from './ui.js';
/* 기호가 나온 영어(라틴어) 이름 1~36번 */
const EN = 'Hydrogen|Helium|Lithium|Beryllium|Boron|Carbon|Nitrogen|Oxygen|Fluorine|Neon|Natrium|Magnesium|Aluminium|Silicon|Phosphorus|Sulfur|Chlorine|Argon|Kalium|Calcium|Scandium|Titanium|Vanadium|Chromium|Manganese|Ferrum|Cobalt|Nickel|Cuprum|Zinc|Gallium|Germanium|Arsenic|Selenium|Bromine|Krypton'.split('|'), LAT = [11, 19, 26, 29];
export const ST = [{ id: 'a', t: '1~10번', s: '수소부터 네온까지', z: [1, 10] }, { id: 'b', t: '11~20번', s: '나트륨부터 칼슘까지', z: [11, 20] }, { id: 'c', t: '21~36번', s: '철·구리·아연이 있어요', z: [21, 36] }, { id: 'g', t: '무리 이름', s: '세로줄마다 닮은 원소들' }];
export const GR = [
  { id: 1, t: '알칼리 금속', g: [1], s: '무른 금속이에요. 물에 닿으면 세게 반응해서 기름 속에 두어요.', no: '수소는 같은 줄에 있어도 금속이 아니라서 빼요.' },
  { id: 2, t: '알칼리 토금속', g: [2], s: '마그네슘·칼슘이 여기 있어요. 달걀 껍데기에도 칼슘이 들어 있어요.' },
  { id: 3, t: '전이 금속', g: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], s: '철·구리·은·금처럼 자주 보는 금속이 모여 있어요.' },
  { id: 4, t: '할로젠', g: [17], s: '다른 원소와 아주 잘 붙어요. 소금은 나트륨에 염소가 붙은 거예요.' },
  { id: 5, t: '비활성 기체', g: [18], s: '다른 원소와 거의 붙지 않아요. 풍선에 넣는 헬륨이 여기 있어요.' }];
const inG = (e, G) => G.g.includes(e.g) && e.z != 1 && e.z < 104 && e.p > (G.id == 3 ? 3 : 0), MAX = 4, OK = 3;
let SV, save, Q, onEnd = () => 0;
export const init = o => { ({ SV, save, Q } = o); onEnd = o.back; if (!SV.me || typeof SV.me != 'object') SV.me = {}; };
const lv = z => Math.min(MAX, Math.max(0, +SV.me[z] || 0)), glv = i => lv('g' + i);
export const learned = () => EL.slice(0, 36).filter(e => lv(e.z) >= OK).length;
const stat = s => s.id == 'g' ? [GR.filter(g => glv(g.id) >= OK).length, GR.length] : [EL.slice(s.z[0] - 1, s.z[1]).filter(e => lv(e.z) >= OK).length, s.z[1] - s.z[0] + 1];
const en = z => { const w = EN[z - 1], s = EL[z - 1].s, i = s[1] ? w.indexOf(s[1], 1) : -1; return [...w].map((c, k) => k == 0 || k == i ? `<b>${c}</b>` : c).join(''); };
const col = e => FAM[famOf(e)][1], tile = (e, c = '', h = {}) => `<div class="mt ${c}" style="background:${col(e)}"><small>${h.z ? '?' : e.z}</small><b>${h.s ? '?' : e.s}</b><span>${h.n ? '?' : e.n}</span></div>`;
/* 작은 표: 외운 만큼 진해진다. lit(e) 가 있으면 그 칸만 불을 켠다 */
const mini = (lit, rows = 7) => `<div class="mm" style="--r:${rows}">${EL.filter(e => e.g && e.p <= rows).map(e => { const [r, k] = cell(e), on = lit ? lit(e) : 0, L = lv(e.z); return `<i style="grid-row:${r};grid-column:${k};${lit ? on ? `background:${typeof on == 'string' ? on : 'var(--hi)'}` : '' : e.z <= 36 && L ? `background:${col(e)};opacity:${.25 + L / MAX * .75}` : ''}"></i>`; }).join('')}</div>`;
const wait = ms => new Promise(r => setTimeout(r, ms));
let run = 0;
/* ---------- 고르는 화면 ---------- */
export function open() {
  run++; const nx = ST.findIndex(s => { const [a, b] = stat(s); return a < b; });
  const el = modal(`<h2>기호 외우기</h2><p>네 개씩 보고, 맞히고, 표를 물들여요. 외운 원소 <b>${learned()}</b> / 36</p>${mini(0, 4)}<div class="ml">${ST.map((s, i) => { const [a, b] = stat(s); return `<button data-a="${s.id}" class="${i == nx ? 'hot' : ''}"><b>${s.t}</b><small>${s.s}</small><u><i style="width:${a / b * 100}%"></i></u><em>${a} / ${b}</em></button>`; }).join('')}</div><button class="bk" data-a="back">원소로 돌아가기</button>`, k => k == 'back' ? onEnd() : play(k), 1);
  el.classList.add('memo');
}
/* ---------- 한 판: 보기 → 묻기 → 물든 표 ---------- */
export async function play(sid) {
  const me = ++run, s = ST.find(q => q.id == sid), g = sid == 'g'; SV.memo = sid; save();
  const pool = g ? GR.map(G => ({ G, k: 'g' + G.id })) : EL.slice(s.z[0] - 1, s.z[1]).map(e => ({ e, k: e.z }));
  const ord = k => { const v = lv(k); return v >= OK ? 2 : v || String(SV.mk || '').split(',').includes(String(k)) ? 0 : 1; }, weak = pool.map((x, i) => ({ ...x, i })).sort((a, b) => ord(a.k) - ord(b.k) || a.i - b.i), pick = g ? weak.slice(0, 5) : weak.slice(0, 4);
  if (!g) { SV.mk = pick.filter(x => lv(x.k) < OK).map(x => x.k).join(); save(); }
  await look(pick, g, me); if (me != run) return;
  /* 하나에 두 번, 서로 다른 방향으로. 같은 원소가 이어 나오지 않게 */
  const kinds = x => g ? ['line', 'mem'] : x.e.z <= 20 ? shuffle(['sym', 'name', 'spot']).slice(0, 2) : ['sym', 'name'], K = pick.map(kinds);
  let L = [...shuffle(pick.map((x, i) => ({ x, t: K[i][0] }))), ...shuffle(pick.map((x, i) => ({ x, t: K[i][1] })))]; for (let i = 1; i < L.length - 1; i++) if (L[i].x == L[i - 1].x) [L[i], L[i + 1]] = [L[i + 1], L[i]];
  if (!g) { const old = shuffle(EL.slice(0, 36).filter(e => lv(e.z) >= OK && !pick.some(x => x.k == e.z)))[0]; if (old) L.splice(5, 0, { x: { e: old, k: old.z }, t: shuffle(['sym', 'name'])[0] }); }
  const N = L.length, was = new Set(pool.filter(x => lv(x.k) >= OK).map(x => x.k)); let miss = 0;
  for (let i = 0; i < L.length; i++) {
    const q = L[i], ok = await one(q, i, L.length, g, me); if (me != run) return;
    SV.me[q.x.k] = ok ? Math.min(MAX, lv(q.x.k) + 1) : 0; save(); if (!g) Q('memo', learned());
    if (!ok && L.length < N + 6) { miss++; L.push({ x: q.x, t: q.t }); }
  }
  const [a, b] = stat(s), nw = pool.filter(x => lv(x.k) >= OK && !was.has(x.k)), next = ST.find(q => { const [c, d] = stat(q); return c < d; });
  snd.ding(); const all = a == b, el = modal(`<h2>${all ? `${s.t} 모두 외웠어요` : nw.length ? `새로 외운 ${g ? '이름' : '원소'} ${nw.length}개` : '한 판 더 하면 외워져요'}</h2><p>${g ? '무리 이름' : s.t} <b>${a}</b> / ${b}${miss ? ` · 틀린 것은 다음 판에 또 나와요` : ' · 하나도 안 틀렸어요'}</p>${g ? mini(e => { const G = GR.find(q => inG(e, q)); const v = G ? glv(G.id) : 0; return v ? `${col(e)};opacity:${.25 + v / MAX * .75}` : 0; }) : mini(0, 4)}<div class="mn">${pick.map(x => g ? `<span class="${lv(x.k) >= OK ? 'y' : ''}">${x.G.t}</span>` : tile(x.e, 'sm' + (lv(x.k) >= OK ? '' : ' dim'))).join('')}</div><div class="mb"><button data-a="list">목록</button>${all && !next ? '' : `<button class="g" data-a="go">${all ? `다음: ${next.t}` : g || pick.some(x => lv(x.k) < OK) ? '한 판 더' : '다음 네 개'}</button>`}</div>`, k => k == 'go' ? play(all ? next.id : sid) : open(), 1); el.classList.add('memo');
}
const look = (pick, g, me) => new Promise(res => {
  const el = modal(g ? `<h2>세로줄마다 이름이 있어요</h2><p>같은 세로줄의 원소는 성질이 닮았어요.</p>${mini(e => { const G = GR.find(q => inG(e, q)); return G ? col(e) : 0; })}<div class="mg">${GR.map(G => `<div><i style="background:${col(EL.find(e => inG(e, G)))}"></i><p><b>${G.t}</b> <small>${G.g.length > 1 ? '3~12족' : G.g[0] + '족'}</small><br>${G.s}${G.no ? ' ' + G.no : ''}</p></div>`).join('')}</div><div class="mb"><button class="g hot" data-a="go">맞혀 볼게요</button></div>`
    : `<h2>이 네 개를 봐요</h2><p>누르면 이름을 읽어 줘요. 기호는 영어나 라틴어 이름의 글자예요.</p><div class="mk">${pick.map(({ e }) => `<button data-a="z${e.z}">${tile(e)}<p><span class="en">${en(e.z)}</span>${LAT.includes(e.z) ? '<small>라틴어 이름</small>' : ''}${USE[e.z] ? `<small>${USE[e.z].split('. ')[0].replace(/[.。]?$/, '')}.</small>` : ''}</p></button>`).join('')}</div><div class="mb"><button class="g hot" data-a="go">맞혀 볼게요</button></div>`, k => { if (me != run) return; if (k == 'go') res(); else { const e = EL[+k.slice(1) - 1]; talk(e.n); } }, 1); el.classList.add('memo');
});
/* 헷갈리기 쉬운 것부터 보기로: 첫 글자가 같은 기호 → 표에서 옆 칸 */
const near = e => { const o = EL.slice(0, 36).filter(q => q != e), a = shuffle(o.filter(q => q.s[0] == e.s[0])).slice(0, 2), b = shuffle(o.filter(q => !a.includes(q) && Math.abs(q.z - e.z) <= 5)); return [...a, ...b].slice(0, 3); };
const one = (q, i, n, g, me) => new Promise(res => {
  const { x, t } = q, e = x.e, G = x.G, dots = `<div class="md">${[...Array(n)].map((_, k) => `<i class="${k < i ? 'd' : k == i ? 'c' : ''}"></i>`).join('')}</div>`;
  let head, ops, ans, body = '', say;
  if (t == 'sym') { head = `<b>${e.n}</b>의 기호는?`; say = `${e.n}의 기호는?`; ops = shuffle([e, ...near(e)]).map(o => ({ k: o.z, t: `<b class="s">${o.s}</b>` })); ans = e.z; body = tile(e, 'q', { s: 1 }); }
  else if (t == 'name') { head = '이 기호의 이름은?'; say = head; ops = shuffle([e, ...near(e)]).map(o => ({ k: o.z, t: o.n })); ans = e.z; body = tile(e, 'q', { n: 1 }); }
  else if (t == 'line') { const m = EL.filter(o => inG(o, G)); head = '불이 켜진 원소들의 이름은?'; say = head; ops = shuffle([G, ...shuffle(GR.filter(o => o != G)).slice(0, 3)]).map(o => ({ k: o.id, t: o.t })); ans = G.id; body = mini(o => m.includes(o) ? col(o) : 0); }
  else if (t == 'mem') { const [a] = shuffle(EL.filter(o => inG(o, G) && o.z <= 56)); head = `<b>${josa(G.t, '은', '는')}</b> 어느 것일까요?`; say = `${josa(G.t, '은', '는')} 어느 것일까요?`; ops = shuffle([a, ...shuffle(GR.filter(o => o != G)).slice(0, 3).map(o => shuffle(EL.filter(u => inG(u, o) && u.z <= 56))[0])]).map(o => ({ k: o.z, t: `<b class="s">${o.s}</b><small>${o.n}</small>` })); ans = a.z; }
  const done = async (ok, note) => { ok ? snd.ding() : snd.bad(); talk(g ? G.t : e.n); const f = el.querySelector('.mf'); f.className = 'mf on ' + (ok ? 'y' : 'n'); f.innerHTML = ok ? `<b>맞았어요</b>${note || ''}` : `<b>${note || ''}</b>`; if (ok) { await wait(note ? 1500 : 850); me == run && isOpen() && res(true); } else { const b = document.createElement('button'); b.className = 'g'; b.textContent = '알겠어요'; b.dataset.a = 'ok'; b.onclick = () => { snd.pop(); me == run && res(false); }; f.append(b); f.scrollIntoView({ block: 'nearest' }); } };
  const tell = () => g ? `${G.t} · ${G.s}` : `${josa(e.n, '은', '는')} ${e.s} · ${LAT.includes(e.z) ? '라틴어 ' : ''}${en(e.z)}`;
  let el, dn = 0;
  if (t == 'spot') { /* 표에서 자리 찾기: 1~20번 짧은 표. 한 번 눌러 고르고 '여기예요'로 정한다(칸이 작아도 잘못 안 눌리게) */
    const pos = o => [o.p, o.g > 2 ? o.g - 10 : o.g]; let sel = 0;
    el = modal(`${dots}<h2><b>${e.n}</b>의 자리는?</h2><p>${e.z}번이에요. 칸을 고르고 '여기예요'를 눌러요.</p><div class="ms">${EL.slice(0, 20).map(o => { const [r, k] = pos(o), show = o != e && (o.z % 3 == 1 || lv(o.z) >= OK); return `<button data-a="s${o.z}" style="grid-row:${r};grid-column:${k}" class="${show ? 'on' : ''}">${show ? o.s : ''}</button>`; }).join('')}</div><div class="mb"><button class="g off" data-a="set">여기예요</button></div><div class="mf"></div>`, k => {
      if (dn) return; if (k[0] == 's' && k != 'set') { sel = +k.slice(1); el.querySelectorAll('.ms button').forEach(b => b.classList.toggle('sel', b.dataset.a == k)); el.querySelector('[data-a=set]').classList.remove('off'); return; }
      if (k == 'set' && sel) { dn = 1; const ok = sel == e.z, b = el.querySelector(`[data-a=s${e.z}]`); b.classList.add('y'); b.textContent = e.s; ok || el.querySelector(`[data-a=s${sel}]`).classList.add('n'); el.querySelector('.mb').remove(); done(ok, `${josa(e.n, '은', '는')} ${e.p}주기 ${e.g}족이에요. ${e.p}번째 줄, ${e.g}족 세로줄.`); }
    }, 1);
  } else el = modal(`${dots}<h2>${head}</h2>${body}<div class="mo">${ops.map(o => `<button data-a="o${o.k}">${o.t}</button>`).join('')}</div><div class="mf"></div>`, k => { if (dn || k[0] != 'o') return; dn = 1; const v = +k.slice(1), ok = v == ans; el.querySelector(`[data-a=o${ans}]`).classList.add('y'); ok || el.querySelector(`[data-a=${k}]`).classList.add('n'); const mt = el.querySelector('.mt.q'); if (mt) mt.outerHTML = tile(e, 'q'); done(ok, ok ? (g ? G.s : '') : t == 'mem' ? `${G.t} · ${G.g.length > 1 ? '3~12족' : G.g[0] + '족'}. ${G.s}` : tell()); }, 1);
  el.classList.add('memo'); el.dataset.t = t; el.dataset.ans = t == 'spot' ? e.z : ans; talk(say || `${e.n}의 자리는?`);
});
export const stop = () => { run++; };
