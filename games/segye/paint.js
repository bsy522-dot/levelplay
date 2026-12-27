// 국기 칠하기: 색을 고르고 칸을 톡. 쉬움 = 옅은 밑그림, 보통 = 작은 본보기, 어려움 = 본보기 없이(태극기는 괘 자리까지)
import { snd, shuf, clamp } from './base.js';
import { FL, CN, GW, flagSVG } from './flags.js';
import { toast, say, hint, at, did, tip } from './ui.js';
const EX = { red: '#d33a2c', blue: '#1f5fbf', green: '#2c8a4b', yellow: '#f2d22e', black: '#111111', white: '#ffffff', gold: '#e8b21e', saffron: '#ff7a2a', navy: '#14146a' };
const trigSVG = g => { const b = { geon: [0, 0, 0], gon: [1, 1, 1], gam: [1, 0, 1], ri: [0, 1, 0] }[g]; return `<svg viewBox="0 0 14 10"><g fill="#111">${b.map((k, i) => k ? `<rect x="1" y="${1 + i * 3}" width="5.3" height="2"/><rect x="7.7" y="${1 + i * 3}" width="5.3" height="2"/>` : `<rect x="1" y="${1 + i * 3}" width="12" height="2"/>`).join('')}</g></svg>`; };
export const painter = (el, id, lv, nm, done, o = {}) => { const f = FL[id], pre = f.pre || [], need = f.p.filter(p => !pre.includes(p[0])), paint = { ...(o.init || {}) }; for (const k of pre) paint[k] = f.p.find(p => p[0] == k)[1];
  const slots = id == 'kr' && lv >= 2 ? Object.keys(f.slot) : [], placed = {}; for (const k of slots) if (paint[k]) placed[k] = 1; let cur = null, miss = 0, over = 0, ask = null;
  const cols = [...new Set(need.map(p => p[1]))], extra = shuf(Object.keys(EX).filter(c => !cols.includes(c))).slice(0, lv == 0 ? 0 : lv == 1 ? 1 : 2), pal = shuf([...cols, ...extra]);
  const hexOf = c => f.c[c] || EX[c];
  const left = () => need.filter(p => !paint[p[0]]);
  const draw = () => { const ghost = lv == 0; let svg = flagSVG(id, { paint, ghost }); if (slots.length) for (const s of slots) if (!placed[s]) svg = svg.replace(new RegExp(`(<path data-k="${s}"[^>]*?)fill="[^"]*"`), `$1fill="#fff"`);
    el.innerHTML = `<h3>${nm} 국기를 칠해요</h3><div class="sub">${lv == 0 ? '옅은 색을 보고 같은 색을 골라요' : lv == 1 ? '왼쪽 위 본보기를 보고 칠해요' : slots.length ? '본보기 없이! 괘 자리도 맞혀요' : '본보기 없이 기억해서 칠해요'}</div>
    <div class="fpw">${lv == 1 ? `<div class="fref">${flagSVG(id)}</div>` : ''}<div class="fp">${svg}</div></div>
    <div class="pal">${pal.map(c => `<button data-c="${c}" class="${c == cur ? 'on' : ''}" aria-label="${CN[c]}"><i style="background:${hexOf(c)}"></i><span>${CN[c]}</span></button>`).join('')}</div>${ask ? `<div class="gw">${shuf(['geon', 'gon', 'gam', 'ri']).map(g => `<button data-g="${g}">${trigSVG(g)}<small>${GW[g].split(' ')[0]} · ${GW[g].split(' ')[1]}</small></button>`).join('')}</div>` : ''}`;
    el.querySelectorAll('.pal button').forEach(b => b.onclick = e => { e.stopPropagation(); snd.on(); snd.sel(); cur = b.dataset.c; did('pal'); draw(); });
    el.querySelectorAll('.gw button').forEach(b => b.onclick = e => { e.stopPropagation(); place(b.dataset.g); });
    aim(); };
  const tap = k => { if (over) return; const p = f.p.find(q => q[0] == k); if (!p || paint[k]) { if (p && pre.includes(k)) toast('하얀 바탕은 그대로 두어요'); return; }
    if (slots.includes(k) && !placed[k]) { ask = k; snd.tick(); tip('이 자리에 올 괘를 골라요', '건은 왼쪽 위, 곤은 오른쪽 아래예요', null, 1); draw(); return; }
    if (!cur) { toast('먼저 아래에서 색을 골라요'); snd.tick(); return; }
    if (p[1] != cur) { miss++; snd.bad(); toast(lv < 2 ? `그 칸은 ${CN[p[1]]}이에요` : '다른 색이 들어가는 칸이에요'); el.querySelector(`.pal button[data-c="${cur}"]`)?.classList.add('no'); return; }
    paint[k] = cur; did('paint'); snd.ok(); o.ch && o.ch(paint); const n = left().length; draw(); if (!n) finish(); };
  const place = g => { const k = ask; if (!k) return; if (f.slot[k] == g) { placed[k] = 1; ask = null; snd.ok(); say(GW[g].split(' ')[0], .8, 'w'); tip(`${nm} 국기를 칠해요`, '', null, 1); draw(); } else { miss++; snd.bad(); toast('그 자리가 아니에요. 다른 괘를 골라 봐요'); } };
  const finish = () => { over = 1; hint(null); el.querySelector('.fp')?.classList.add('done'); snd.good(); say(miss ? '다 됐어요' : '한 번에!', 1.2, miss ? 'w' : ''); setTimeout(() => done({ miss }), 1300); };
  const aim = () => { if (over) return; if (ask) { hint(at(`.gw button[data-g="${f.slot[ask]}"]`, { lab: '이 괘' }), 'gw'); return; } const n = left()[0]; if (!n) { hint(null); return; } if (slots.includes(n[0]) && !placed[n[0]]) { hint(at(`.fp path[data-k="${n[0]}"]`, { lab: '이 자리' }), 'paint'); return; } if (cur != n[1]) hint(at(`.pal button[data-c="${n[1]}"]`, { lab: CN[n[1]] }), 'pal'); else hint(regionAt(n[0]), 'paint'); };
  const memo = {}; const regionAt = k => () => { const p = el.querySelector(`.fp path[data-k="${k}"]`); if (!p) return null; const r = p.getBoundingClientRect(); if (!r.width) return null; const key = k + r.left.toFixed(0) + r.top.toFixed(0) + r.width.toFixed(0); if (memo[key]) return memo[key]; let x = r.left + r.width / 2, y = r.top + r.height / 2; const box = el.querySelector('.fp').getBoundingClientRect(); x = clamp(x, box.left + 10, box.right - 10); y = clamp(y, box.top + 8, box.bottom - 8); if (!document.elementFromPoint(x, y)?.closest(`[data-k="${k}"]`)) { for (let i = 0; i < 40; i++) { const qx = r.left + Math.random() * r.width, qy = r.top + Math.random() * r.height; if (document.elementFromPoint(qx, qy)?.closest?.(`[data-k="${k}"]`)) { x = qx; y = qy; break; } } } return memo[key] = { x, y, lab: '여기' }; };
  /* 손가락은 60px 원: 바로 아래 칸이 칠할 칸이 아니면 30px 안의 '지금 색' 칸을 대신 칠한다(작은 별·괘·국기 가장자리도 뜻대로) */
  const fits = k => { const q = f.p.find(z => z[0] == k); return q && !paint[k] && (slots.includes(k) && !placed[k] ? 1 : q[1] == cur); };
  const near = e => { if (!el.isConnected) { removeEventListener('click', near, true); return; } const fpE = el.querySelector('.fp'); if (!fpE || over || e.target.closest?.('button')) return; const x = e.clientX, y = e.clientY, fr = fpE.getBoundingClientRect(); if (x < fr.left - 30 || x > fr.right + 30 || y < fr.top - 30 || y > fr.bottom + 30) return; const top = document.elementFromPoint(x, y); if (!top || !(el.parentElement || el).contains(top)) return;
    e.stopPropagation(); e.preventDefault(); const un = document.elementFromPoint(x, y)?.closest('.fp path[data-k]')?.dataset.k; if (un && fits(un)) return tap(un); let best = null, bd = 30;
    for (const p of el.querySelectorAll('.fp path[data-k]')) { const k = p.dataset.k; if (!fits(k)) continue; const r = p.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (d < bd) { bd = d; best = k; } }
    if (best != null) tap(best); else if (un) tap(un); };
  addEventListener('click', near, true);
  draw(); if (!left().length) finish(); return { get miss() { return miss; } };
};
