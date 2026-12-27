// 색 이름(건조대 천에서 찾아 누르기) · 숨은 색 찾기(거의 같은 천 사이 하나) · 글자 말고 색(글자에 속지 않기)
import { NAMES, SHADES, nearName, lab, linOfHex, de00, labHex, shuffle, deHex, clothHex } from './color.js'; import { recipeC } from './dye.js';
import * as Y from './yard.js'; import { V, T, shot, cam as CAM, W, H } from './base.js'; import { ic, chip, patKey, lum, josa } from './ui.js';
/* 천을 살짝 비껴 눌러도: 화면에서 가장 가까운 천(70px 안) */
const rackNear = (x, y) => { let b = -1, bd = 70; Y.rack.forEach((m, i) => { if (!m.visible) return; const p = Y.rackAt(i), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = i; } }); return b; };
let K, T0, st, el = 0; const $a = s => K.area.querySelector(s), pick = a => a[Math.floor(Math.random() * a.length)];
/* ---------- 색 이름 ---------- */
export const PAL = [...NAMES, ...SHADES, { t: '쪽빛', e: 'Indigo', h: clothHex(recipeC({ jjok: 5 })), old: 1 }, { t: '다홍', e: 'Deep Red', h: clothHex(recipeC({ hong: 6 })), old: 1 }];
const KID = ['빨강', '주황', '노랑', '초록', '파랑', '보라', '분홍', '갈색', '하양', '검정'].map(t => PAL.findIndex(p => p.t == t));
const ray = new T.Raycaster();
export const name = {
  cam: () => shot(V(Y.RACK.x, 1.7, Y.RACK.z + 4.75), V(Y.RACK.x, 1.42, Y.RACK.z)),
  open(k, t, s) { K = k; T0 = t; st = { miss: s && s.miss | 0 || 0 }; el = 0; Y.quiltOff(); T0.set.forEach((p, i) => Y.setCloth(Y.rack[i], PAL[p].h, K.cvd() ? patKey(PAL[p].t) : '', lum(PAL[p].h) > .6)); const a = PAL[T0.ans]; K.area.innerHTML = `<div class="ask"><b>${T0.en ? a.e : a.t}</b><span>${T0.en ? '' : a.e}${a.old ? ' · 우리 옛 색 이름' : ''}</span>${K.cvd() ? chip('#d9d2c4', a.t, 'pt') : ''}</div>`; K.area.onclick = null; K.how(T0.en ? '영어 이름의 색을 찾아요' : `${josa(a.t, '을', '를')} 찾아 눌러요`, 0, a.b ? `'${a.b}' 앞에 붙은 말: 진한 = 더 짙고 어둡게, 연한 = 흰빛이 섞여 옅게, 밝은·어두운 = 밝기만 달라요(한국산업표준 KS A 0011).` : ''); },
  snap: () => ({ miss: st.miss }), close() { Y.rack.forEach(m => m.material.uniforms.hl.value = 0); },
  tap3d(x, y) { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, -y / H * 2 + 1), CAM); const h = ray.intersectObjects(Y.rack, false)[0], i = h ? h.object.userData.i : rackNear(x, y); if (i < 0 || st.won) return 0; K.touch(); const p = PAL[T0.set[i]]; if (T0.set[i] == T0.ans) { st.won = 1; K.sfx.ok(); Y.rack[i].material.uniforms.hl.value = 1; K.word('맞아요!', 800, 'w'); K.how(`${p.t} · ${p.e}`); K.say(p.t); K.finish({ s: st.miss ? 1 : 3, ok: !st.miss, help: !!K.helped() }, 1200); } else { st.miss++; K.sfx.no(); const m = Y.rack[i]; m.rotation.z = .12; setTimeout(() => m.rotation.z = 0, 220); K.toast(`그건 ${josa(p.t, '이에요', '예요')}`, 1300); } return 1; },
  want() { if (st.won) return null; const i = T0.set.indexOf(T0.ans), q = Y.rackAt(i); return { x: q.x, y: q.y }; }, delay: [0, 2.5, 7, 9], tick() { }
};
/* 처음: 바탕 15 + 진한·연한 25 가운데 묻고, 같은 집안(빨강·진한 빨강·연한 빨강)을 함께 걸어 진하기를 가르게 한다. 어른: 옛 이름까지, 가장 비슷한 색끼리 */
const fam = i => PAL[i].b || PAL[i].t, BASEI = PAL.map((_, i) => i).filter(i => !PAL[i].b && !PAL[i].old), SHI = PAL.map((_, i) => i).filter(i => PAL[i].b);
export const nameTask = (lv, n) => { const out = []; let last = -1; for (let r = 0; r < n; r++) { const pool = lv == 1 ? KID : lv == 2 ? [...BASEI, ...SHI] : PAL.map((_, i) => i); let ans; do ans = lv == 2 ? pick(Math.random() < .55 ? SHI : BASEI) : pick(pool); while (ans == last); last = ans; let others = pool.filter(i => i != ans), set;
    if (lv == 3) { others.sort((a, b) => deHex(PAL[a].h, PAL[ans].h) - deHex(PAL[b].h, PAL[ans].h)); set = [ans, ...others.slice(0, 3), ...shuffle(others.slice(3)).slice(0, 2)]; }
    else if (lv == 2) { const kin = shuffle(others.filter(i => fam(i) == fam(ans))).slice(0, 3), rest = shuffle(others.filter(i => fam(i) != fam(ans))); set = [ans, ...kin, ...rest.slice(0, 5 - kin.length)]; }
    else set = [ans, ...shuffle(others).slice(0, 5)];
    out.push({ e: 'name', ans, set: shuffle(set), en: lv == 3 && r % 2 == 1 }); } return out; };
/* ---------- 색 값으로 맞히기(어른): #코드 = 빨강·초록·파랑 세기를 16진수 두 자리씩(00~FF), 색상 각도 = 색상환의 자리(0° 빨강 · 120° 초록 · 240° 파랑) ---------- */
const hx = (...c) => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join(''), rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hsl = (H, S, L) => { const f = n => { const k = (n + H / 30) % 12, a = S * Math.min(L, 1 - L); return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return hx(f(0) * 255, f(8) * 255, f(4) * 255); };
export const hueOf = h => { const [r, g, b] = rgbOf(h).map(v => v / 255), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); if (!d) return 0; const H = mx == r ? ((g - b) / d) % 6 : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; return (H * 60 + 360) % 360; };
const hexRound = first => { for (let t = 0; t < 60; t++) { const H = Math.random() * 360, S = .5 + Math.random() * .35, L = .32 + Math.random() * .26, h = hsl(H, S, L), [r, g, b] = rgbOf(h);
    const cand = shuffle([hx(b, g, r), hx(g, r, b), hx(r, b, g), hx(g, b, r), hx(b, r, g), hx(r * .5, g * .5, b * .5), hx(r + (255 - r) * .55, g + (255 - g) * .55, b + (255 - b) * .55), hsl((H + 180) % 360, S, L)]), set = [h];
    for (const c of cand) { if (set.length == 6) break; if (set.every(q => deHex(q, c) >= 12)) set.push(c); } if (set.length == 6) { const S2 = shuffle(set); return { e: 'code', k: 'hex', v: h, set: S2, ans: S2.indexOf(h), first }; } } return null; };
const hueRound = (gap, first) => { for (let t = 0; t < 60; t++) { const H = Math.floor(Math.random() * 36) * 10, off = gap == 60 ? [60, 120, 180, 240, 300] : gap == 40 ? [-40, 40, -100, 100, 180] : [-30, 30, -70, 70, 180], j = () => (Math.random() - .5) * gap * .25, col = h => hsl((h % 360 + 360) % 360, .6 + Math.random() * .2, .42 + Math.random() * .16);
    const v = col(H), set = [v, ...off.map(o => col(H + o + j()))]; if (Math.abs(((hueOf(v) - H + 540) % 360) - 180) > 4) continue; let ok = 1; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (deHex(set[a], set[b]) < 9) ok = 0; if (!ok) continue; const S2 = shuffle(set); return { e: 'code', k: 'hue', H, v, set: S2, ans: S2.indexOf(v), first }; } return null; };
export const codeTask = (lv, n = 6) => { const out = []; for (let r = 0; r < n; r++) { const q = r % 2 == 0 ? hexRound(r == 0) : hueRound(r < 2 ? 60 : r < 4 ? 40 : 30, r == 1); if (q) out.push(q); } return out; };
const wheel = (H, pin) => `<i class="wheel">${pin ? `<i style="transform:rotate(${H}deg)"></i>` : ''}</i>`;
const hexTxt = (h, tint) => { const p = h.slice(1).toUpperCase(); return tint ? `#<em style="color:#c0262e">${p.slice(0, 2)}</em><em style="color:#1d8a3c">${p.slice(2, 4)}</em><em style="color:#1f5fc0">${p.slice(4)}</em>` : '#' + p; };
export const code = {
  cam: () => name.cam(),
  open(k, t, s) { K = k; T0 = t; st = { miss: s && s.miss | 0 || 0 }; Y.quiltOff(); T0.set.forEach((h, i) => { Y.setCloth(Y.rack[i], h); Y.rack[i].material.uniforms.hl.value = 0; }); const hex = T0.k == 'hex';
    K.area.innerHTML = `<div class="ask code">${hex ? `<b class="hx">${hexTxt(T0.v, T0.first)}</b><span>빨강 · 초록 · 파랑 두 자리씩</span>` : `${wheel(T0.H, T0.first)}<b>${T0.H}°</b><span>색상 각도</span>`}</div>`; K.area.onclick = null;
    K.how(hex ? '이 #코드의 천을 찾아요' : '이 색상 각도의 천을 찾아요', 0, hex ? '#코드는 빨강·초록·파랑 빛의 세기를 두 자리씩 16진수(00~FF = 0~255)로 적어요. 앞 두 자리가 크면 빨강 쪽, 가운데가 크면 초록 쪽, 끝이 크면 파랑 쪽이에요. 셋 다 작으면 어둡고, 셋 다 크면 밝아요.' : '색상 각도는 색상환에서의 자리예요. 0° 빨강 → 60° 노랑 → 120° 초록 → 180° 청록 → 240° 파랑 → 300° 자홍 → 360° 다시 빨강. 밝기·진하기와는 따로예요.'); },
  snap: () => ({ miss: st.miss }), close() { Y.rack.forEach(m => m.material.uniforms.hl.value = 0); },
  tap3d(x, y) { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, -y / H * 2 + 1), CAM); const h = ray.intersectObjects(Y.rack, false)[0], i = h ? h.object.userData.i : rackNear(x, y); if (i < 0 || st.won) return 0; K.touch(); const v = T0.set[i], [r, g, b] = rgbOf(v);
    if (i == T0.ans) { st.won = 1; K.sfx.ok(); Y.rack[i].material.uniforms.hl.value = 1; K.word('맞아요!', 800, 'w'); if (T0.k == 'hue') { const w = $a('.wheel'); if (w) w.innerHTML = '<i style="transform:rotate(' + T0.H + 'deg)"></i>'; } K.how(T0.k == 'hex' ? `빨강 ${r} · 초록 ${g} · 파랑 ${b}` : `${T0.H}° = ${nearName(v).t} 쪽`); K.finish({ s: st.miss ? 1 : 3, ok: !st.miss, help: !!K.helped() }, 1400); }
    else { st.miss++; K.sfx.no(); const m = Y.rack[i]; m.rotation.z = .12; setTimeout(() => m.rotation.z = 0, 220); K.toast(T0.k == 'hex' ? `그 천은 ${v.toUpperCase()}` : `그 천은 ${Math.round(hueOf(v))}°`, 1400); } return 1; },
  want() { if (st.won) return null; const q = Y.rackAt(T0.ans); return { x: q.x, y: q.y }; }, delay: [0, 2.5, 7, 9], tick() { }
};
/* ---------- 숨은 색 찾기: 다른 하나는 정확히 ΔE 만큼 비틀었다 ---------- */
export const odd = {
  /* 조각보가 화면 너비(세로 폰)·높이(가로)에 꽉 차게: 화면 비율마다 거리를 다시 잰다 */
  cam() { const a = CAM.aspect || 1, t = Math.tan(20 * Math.PI / 180), k = 1 + Math.min(1, Math.max(0, (1.1 - a) / .6)) * .24, q = Y.QUILT, D = Math.max(q.s * 1.1 / (2 * t * a), q.s * 1.3 / (2 * t)) / k, c = q.c.clone().add(V(0, q.s * .03, 0)); shot(c.clone().add(V(-.05, .07, 1).normalize().multiplyScalar(D)), c); },
  open(k, t, s) { K = k; T0 = t; st = { miss: s && s.miss | 0 || 0 }; Y.quiltOn(T0.n, i => i == T0.pos ? T0.odd : T0.base); K.area.innerHTML = ''; K.area.onclick = null; K.how(K.lv == 1 ? '색이 다른 조각 하나를 눌러요' : `다른 조각 하나 · 색 차이 ${T0.de.toFixed(1)}`, 0, K.lv == 1 ? '' : '색 차이(ΔE, CIEDE2000)는 두 색이 눈에 얼마나 달라 보이는지 잰 수예요. 1 안팎이면 나란히 놓아야 겨우 보이고, 2~3 이면 눈여겨보면 보여요.'); },
  tap3d(x, y) { const i = Y.quiltPick(x, y); if (i < 0 || st.won) return 0; K.touch(); if (i == T0.pos) { st.won = 1; K.sfx.ok(); Y.quiltMark(i, 1); K.word(T0.de < 3 ? '매의 눈!' : '찾았어요!', 800, 'w'); K.finish({ s: st.miss ? 1 : 3, ok: !st.miss, de: T0.de, help: !!K.helped() }, 900); }
    else { st.miss++; K.sfx.no(); Y.quiltMark(i, 0); if (st.miss >= 3) { st.won = 1; Y.quiltMark(T0.pos, 1); K.how('여기였어요. 아주 비슷했지요'); K.finish({ s: 0, ok: 0, de: T0.de }, 1600); } else K.toast('다시 찾아봐요', 900); } return 1; },
  snap: () => ({ miss: st.miss }), close() { Y.quiltOff(); }, want() { if (st.won) return null; const q = Y.quiltAt(T0.pos); return { x: q.x, y: q.y }; }, delay: [0, 3, 6, 10], tick() { odd.cam(); }
};
const twist = (base, de) => { const L = lab(linOfHex(base)), a = Math.random() * Math.PI * 2, dir = [(Math.random() - .5) * .5, Math.cos(a), Math.sin(a)]; let lo = 0, hi = de * 3, h = base; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; h = labHex(L.map((v, k) => v + dir[k] * m)); const d = deHex(base, h); if (d < de) lo = m; else hi = m; } return h; };
export const oddTask = (lv, n) => { const D = lv == 1 ? [22, 16, 12, 9, 7, 5] : lv == 2 ? [15, 11, 8, 6, 4.5, 3.5, 2.8, 2.2] : [9, 6.5, 5, 4, 3, 2.4, 2, 1.6, 1.3, 1], g = lv == 1 ? 3 : lv == 2 ? 4 : 5; return D.slice(0, n).map(de => { let base, odd2, d = 0; for (let t = 0; t < 20; t++) { const h = Math.random() * Math.PI * 2, C = 18 + Math.random() * 30; base = labHex([45 + Math.random() * 30, Math.cos(h) * C, Math.sin(h) * C]); odd2 = twist(base, de); d = deHex(base, odd2); if (Math.abs(d - de) < Math.max(.25, de * .08) && base != odd2) break; } return { e: 'odd', base, odd: odd2, de: +d.toFixed(2), n: g, pos: Math.floor(Math.random() * g * g) }; }); };
/* ---------- 글자 말고 색(스트룹 1935): 글자가 뜻하는 색과 잉크 색이 다르면 느려진다 ---------- */
export const SC = [{ t: '빨강', h: '#e8333c' }, { t: '노랑', h: '#f5cc1a' }, { t: '파랑', h: '#3d7ff0' }, { t: '초록', h: '#2fb35a' }, { t: '보라', h: '#a35ad6' }];
let shown = 0, t1 = 0, tm = 0;
export const stroop = {
  cam: () => shot(V(-.4, 2.6, 4.6), V(0, 2.1, -4.5)),
  open(k, t, s) { K = k; T0 = t; st = {}; shown = 0; t1 = tm + .35; K.area.innerHTML = `<div class="word" id="sw"><b style="color:${SC[T0.c].h}">${SC[T0.w].t}</b></div><div class="opts">${T0.opt.map(i => `<button data-a="o" data-i="${i}" aria-label="${SC[i].t}">${chip(SC[i].h, SC[i].t, 'dot')}</button>`).join('')}</div>`; $a('#sw b').style.visibility = 'hidden'; K.area.onclick = e => { const b = e.target.closest('[data-a="o"]'); if (!b || !shown || st.won || K.busy()) return; K.touch(); const i = +b.dataset.i, ms = (tm - shown) * 1000; st.won = 1; if (i == T0.c) { K.sfx.ok(); b.classList.add('hit'); K.finish({ s: 3, ok: 1, ms, con: T0.w == T0.c, help: !!K.helped() }, 380); } else { K.sfx.no(); b.classList.add('no'); $a(`[data-i="${T0.c}"]`).classList.add('hit'); K.how(`글자는 ${SC[T0.w].t}, 색은 ${josa(SC[T0.c].t, '이에요', '예요')}`); K.finish({ s: 0, ok: 0, ms, con: T0.w == T0.c }, 1300); } }; K.how(t.first ? '글자를 읽지 말고, 글자의 색을 골라요' : '글자 말고 색!'); },
  snap: () => ({}), close() { }, want() { return shown && !st.won ? $a(`[data-i="${T0.c}"]`) : null; }, delay: [0, 2.2, 8, 99],
  tick(dt) { tm += dt; if (!shown && tm >= t1 && T0) { const b = $a('#sw b'); if (b) { b.style.visibility = ''; shown = tm; } } if (shown && !st.won && T0.lim && tm - shown > T0.lim) { st.won = 1; K.sfx.no(); $a(`[data-i="${T0.c}"]`).classList.add('hit'); K.how('조금 늦었어요. 다음은 더 빨리!'); K.finish({ s: 0, ok: 0, ms: T0.lim * 1000, con: T0.w == T0.c, late: 1 }, 1000); } }
};
export const stroopTask = (lv, n) => { const m = lv == 1 ? 3 : lv == 2 ? 4 : 5, out = []; for (let r = 0; r < n; r++) { const c = Math.floor(Math.random() * m), con = r % 3 == 0, w = con ? c : pick([...Array(m).keys()].filter(i => i != c)); out.push({ e: 'stroop', w, c, opt: shuffle([...Array(m).keys()]), lim: lv == 3 ? 2.5 : 0, first: r == 0 }); } return shuffle(out); };
