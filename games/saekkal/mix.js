// 물감 섞기: 단지 물감을 접시에 한 방울씩 → 손가락으로 저어 섞기(덩어리 → 줄무늬 → 고르게) → 보기와 견주기 → 한지에 붓으로 칠해 보기.
// 물감은 섞으면 서로 빛을 빼앗는다(쿠벨카-뭉크). 보기와 내 색은 평평한 색 조각으로 견주고, 접시 물감도 빛·그림자 없이 계산한 색 그대로 그린다
import { PAINT, mixHex, mixLab, mixR, de00, lab, linOfHex, WL, nearName, shuffle } from './color.js';
import * as Y from './yard.js'; import { T, V, shot, W, H, cam as C3, toScreen, clamp, SV } from './base.js'; import { ic, chip } from './ui.js'; import { load, KEYS } from './paint.js';
let K, TK, st, live = null, auto = null, dr = null, evT = 0, cv = 0, pl = null; const $a = s => K.area.querySelector(s);
const THR = [0, 5, 3, 2], thr = () => THR[K.lv], ul = k => PAINT[k].t + (/[가-힣]$/.test(PAINT[k].t) && (PAINT[k].t.charCodeAt(PAINT[k].t.length - 1) - 44032) % 28 ? '을' : '를');
const deOf = d => { const L = mixLab(d); return L ? de00(L, lab(linOfHex(TK.hex))) : 99; }, cnt = d => Object.values(d).reduce((a, v) => a + v, 0);
/* 명도 L*·채도 C*·색상 h (CIELAB 의 원통 좌표) */
export const lch = hex => { const [L, a, b] = lab(linOfHex(hex)); let h = Math.atan2(b, a) * 180 / Math.PI; if (h < 0) h += 360; return [L, Math.hypot(a, b), h]; };
const DISH = () => shot(V(Y.TABLE.x + .1, 1.3, Y.TABLE.z + 1.02), V(Y.TABLE.x + .06, .42, Y.TABLE.z - .1)), PAPER = () => shot(V(Y.TABLE.x + Y.SHEET.x + .02, 1.14, Y.TABLE.z + Y.SHEET.z + .44), V(Y.TABLE.x + Y.SHEET.x + .01, .44, Y.TABLE.z + Y.SHEET.z - .17));
export const cam = () => (st && st.ph == 'paint' ? PAPER : DISH)();
/* 방울이 떨어지는 자리: 접시 가운데 둘레에 해바라기 씨처럼 고르게 흩어진다(같은 순서면 같은 자리) */
const spot = i => { const a = i * 2.39996 + .6, r = .1 + .13 * Math.sqrt((i % 7 + 1) / 7); return [.5 + Math.cos(a) * r, .5 + Math.sin(a) * r]; };
const blob = (q, i) => { const [u, v] = spot(i); Y.pan.drop(q, u * 64, v * 64, 4.2, 30); };
export const open = (k, t, s) => { K = k; TK = t; const ok = s && s.d && typeof s.d == 'object'; live = st = { d: ok ? Object.fromEntries(Object.entries(s.d).filter(([q, v]) => TK.p.includes(q) && v > 0 && v < 40).map(([q, v]) => [q, v | 0])) : {}, ph: ok && s.ph == 'paint' && !TK.np ? 'paint' : 'mix', mx: ok && s.mx ? 1 : 0, n: 0 };
  if (st.ph == 'paint' && deOf(st.d) > thr()) st.ph = 'mix'; auto = dr = null; gStop(); Y.setJars(TK.p); Y.cardC.material.color.set(TK.hex); Y.pan.clear(); Y.sheet.clear(); Y.brushRest(); Y.brushTip('#efe9dc');
  for (const q of Object.keys(st.d).sort()) for (let j = 0; j < st.d[q]; j++) blob(q, st.n++); if (st.mx || st.ph == 'paint') { st.mx = 1; Y.pan.snap(); }
  if (st.ph == 'paint') paperOn(); draw(); upd(); K.how(st.ph == 'paint' ? HOWP() : TK.first ? '노랑과 파랑을 한 방울씩 떨어뜨려 봐요' : '보기와 같은 색을 만들어요', 0, st.ph == 'paint' ? PTIP : K.lv == 3 ? LCHM : ''); };
export const snap = () => ({ d: { ...st.d }, ph: st.ph, mx: st.mx }), close = () => { auto = dr = null; live = null; gStop(); Y.brushRest(); };
const HOWP = () => K.lv == 1 ? '붓으로 오른쪽 칸을 칠해요' : '오른쪽 칸을 칠해요', PTIP = '천천히 꾹 누르면 물감이 많이 묻어 진하고, 빠르게 스치면 붓자국이 갈라져요(마른 붓). 손가락을 넓게 대면 굵게 칠해져요. 칠한 물감은 물을 따라 번지다가, 마르면서 가장자리가 짙어져요.';
const LCHM = '보기와 내 색 아래 숫자: 명도(밝기 0~100) · 채도(맑고 진한 정도) · 색상(색상환의 각도). 가운데 ΔE 는 두 색이 눈에 얼마나 달라 보이는지예요(CIEDE2000). 위 줄 그림은 빛을 얼마나 되돌려 보내는지(분광 반사율) — 점선이 보기, 실선이 내 색이에요.';
const draw = () => { const P = st.ph == 'paint';
  K.area.innerHTML = `<div class="bar"><div class="cmp"><div>${K.sw(TK.hex)}<small>보기</small></div><div class="mid" id="mm"></div><div><i class="sw" id="sM"></i><small>내 색</small>${P ? '' : '<i class="gauge mg" aria-label="섞인 정도"><i class="v" id="mxv"></i></i>'}</div></div>`
    + (P ? `<div class="acts pgw"><i class="gauge pg" aria-label="칠한 만큼"><i id="pgv"></i></i></div></div>` : `<div class="acts"><button data-a="e" aria-label="비우기">${ic('empty')}<span>비우기</span></button><button class="go" data-a="ok">${ic('ok')}<b>다 됐어요</b></button></div></div>${K.lv == 3 ? '<canvas id="spc" class="spc"></canvas>' : ''}<div class="paints">${TK.p.map(q => `<button data-a="p" data-k="${q}">${chip(PAINT[q].hex, PAINT[q].t, 'jar')}<span>${PAINT[q].t}</span><em id="n_${q}"></em></button>`).join('')}</div>`);
  K.area.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || K.busy()) return; K.touch(); ({ p: () => add(b.dataset.k), e: empty, ok: check })[b.dataset.a](); }; };
const upd = () => { const h = cnt(st.d) ? mixHex(st.d) : null; K.setSw($a('#sM'), h); for (const q of TK.p) { const n = $a('#n_' + q); if (n) n.textContent = st.d[q] ? st.d[q] : ''; }
  const de = deOf(st.d), mm = $a('#mm'); mm.innerHTML = !h ? '' : K.lv == 1 ? `<i class="near"><i style="width:${Math.max(4, 100 - de * 4)}%"></i></i>` : `<b>${de.toFixed(1)}</b><small>색 차이 ΔE</small>`; if (K.lv == 3) spec(); mxg(); };
const mxg = () => { const e = $a('#mxv'); if (e) e.style.width = (cnt(st.d) ? (st.mx ? 100 : Math.round(clamp((ev() - .5) / (EV0 - .5)) * 100)) : 0) + '%'; };
let evC = 1; const ev = () => evC, EV0 = .9;
const spec = () => { const c = $a('#spc'); if (!c) return; const w = c.clientWidth || 300, h = c.clientHeight || 56, x = c.getContext('2d'), R1 = mixR(TK.r), R2 = mixR(st.d); c.width = w * 2; c.height = h * 2; x.scale(2, 2); const gr = x.createLinearGradient(0, 0, w, 0); ['#7a3df0', '#2a5cff', '#00b0d0', '#3cc048', '#e8e020', '#ff8a10', '#e82020'].forEach((q, i) => gr.addColorStop(i / 6, q)); x.fillStyle = gr; x.fillRect(0, h - 5, w, 5);
  const ln = (R, col, dsh) => { if (!R) return; x.strokeStyle = col; x.lineWidth = 2; x.setLineDash(dsh); x.beginPath(); R.forEach((r, i) => { const px = i / (WL.length - 1) * w, py = (h - 9) - r * (h - 25); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }; ln(R1, '#7d6b58', [4, 3]); ln(R2, '#2a2622', []); x.setLineDash([]); x.font = '600 10.5px SB,sans-serif'; const lt = h => { const [L, C, hh] = lch(h); return `명도 ${L.toFixed(0)} 채도 ${C.toFixed(0)} 색상 ${hh.toFixed(0)}°`; }; x.fillStyle = '#7d6b58'; x.fillText('보기 ' + lt(TK.hex), 2, 11); x.fillStyle = '#2a2622'; x.fillText('내 색 ' + (cnt(st.d) ? lt(mixHex(st.d)) : '-'), w / 2 + 4, 11); };
/* 물감 한 방울: 붓이 단지에서 물감을 떠 접시에 떨어뜨린다 → 접시에 따로 떨어진 덩어리 */
const add = q => { if (st.ph != 'mix') return; if (cnt(st.d) >= 24) { K.toast('접시가 가득 찼어요. 비우고 다시 해요'); return; } st.d[q] = (st.d[q] || 0) + 1; st.mx = 0; evC = 0; const i = st.n++, [u, v] = spot(i); K.sfx.drop(1 + Object.keys(st.d).indexOf(q) * .12);
  Y.dropIn(PAINT[q].hex, () => blob(q, i), u, v); upd(); K.save(); if (K.lv == 1 && deOf(st.d) <= thr() * .5) K.how('이제 손가락으로 접시를 빙글빙글 저어요'); };
const empty = () => { st.d = {}; st.mx = 0; st.n = 0; auto = null; Y.pan.clear(); K.sfx.plop(); upd(); K.save(); };
/* 무엇이 모자란지: 한 방울 더했을 때 가장 가까워지는 물감. 어른 수준은 명도·채도·색상이 어떻게 바뀌는지 숫자로 */
export const advise = d => { const de = deOf(d); let b = null, bv = de; for (const q of TK.p) { const v = deOf({ ...d, [q]: (d[q] || 0) + 1 }); if (v < bv - .2) { bv = v; b = q; } }
  if (b) { if (K.lv < 3) return `${ul(b)} 한 방울 더 넣어 봐요`; const [L0, C0, h0] = lch(mixHex(d)), [L1, C1, h1] = lch(mixHex({ ...d, [b]: (d[b] || 0) + 1 })), dh = ((h1 - h0 + 540) % 360) - 180, f = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(0); return [`${PAINT[b].t} 한 방울 더 → ΔE ${bv.toFixed(1)}`, `${PAINT[b].t} 한 방울이면 명도 ${f(L1 - L0)} · 채도 ${f(C1 - C0)} · 색상 ${f(dh)}° 바뀌어 색 차이가 ${bv.toFixed(1)}이 돼요. 명도 = 밝기, 채도 = 맑고 진한 정도, 색상 = 색상환의 자리(각도)예요.`]; }
  let o = null, ov = de; for (const q in d) { const e = { ...d }; if (--e[q] <= 0) delete e[q]; const v = cnt(e) ? deOf(e) : 99; if (v < ov) { ov = v; o = q; } } return o ? `${PAINT[o].t}이 너무 많아요. 비우고 다시 해 봐요` : '비우고 다시 해 봐요'; };
/* 섞은 까닭 한 줄 */
const lesson = () => { const ks = Object.keys(TK.r).sort().join(''), kind = TK.kind; if (ks == 'by') return ['노랑 + 파랑 = 초록', '물감은 섞으면 서로 빛을 빼앗아요. 노랑 물감은 파란빛을, 파랑 물감은 빨간빛을 먹어서, 둘 다 되돌려 보내는 초록빛만 남아요(빼는 섞기).'];
  const eq = `${Object.keys(TK.r).map(q => PAINT[q].t).join(' + ')} = ${nearName(TK.hex).t}`; if (K.lv < 3) return [eq.length > 22 ? `${nearName(TK.hex).t} 완성` : eq, eq];
  const L = { tint: ['흰색 → 명도 오름(틴트)', '흰색을 섞으면 명도는 오르고 채도는 내려가요(틴트).'], shade: ['검정 → 명도 내림(셰이드)', '검정을 섞으면 명도가 내려가요(셰이드). 채도도 조금 내려가요.'], dull: ['보색 → 채도 내림', '보색을 조금 섞으면 채도가 내려가 회색 쪽으로 가요.'], hue: ['세 물감으로 색상 돌리기', '자홍·노랑·청록 셋으로 색상을 돌려 만들어요(빼는 섞기).'] }[kind]; return L || [eq.length > 22 ? `${nearName(TK.hex).t} 완성` : eq, eq]; };
const check = () => { if (st.ph != 'mix') return; if (!cnt(st.d)) { K.how('먼저 물감을 한 방울 떨어뜨려요'); return; } if (!st.mx) { K.sfx.no(); K.how('아직 덜 섞였어요. 더 저어요'); return; } const de = deOf(st.d);
  if (de <= thr()) { const s = de <= thr() / 3 ? 3 : de <= thr() * .66 ? 2 : 1; K.sfx.ok(); K.word(de < .5 ? '똑같아요!' : '거의 같아요!'); K.how(...lesson(), 0); K.say && K.say(lesson()[1]); const keys = Object.keys(TK.r).sort().join(''); if (keys == 'by' && Object.keys(st.d).sort().join('') == 'by') K.Q.hit('mix1'); if (K.lv >= 2 && de <= 2.5) K.Q.hit('mix2');
    st.res = { s, de, hex: mixHex(st.d) }; if (TK.np) { K.finish(st.res, 1500); return; } const me = st; setTimeout(() => { if (live === me && st === me && st.res && st.ph == 'mix') { st.ph = 'paint'; K.save(); paperOn(); draw(); upd(); K.how(HOWP(), 0, PTIP); } }, 1300); }
  else { K.sfx.no(); const a = advise(st.d); Array.isArray(a) ? K.how(a[0], 0, a[1]) : K.how(a); } };
/* 한지: 왼쪽 칸에 보기 붓자국(이미 마름), 오른쪽 칸은 내가 칠한다 */
const paperOn = () => { Y.sheet.clear(); const [x0, y0, x1, y1] = Y.ZONES[0]; for (let k = 0; k < 4; k++) { const y = y0 + 6 + k * (y1 - y0 - 12) / 3, L = load(TK.r, 9, .9); Y.sheet.brush(x0 + 3, y, x1 - 3, y + (k % 2 ? -2 : 2), 8, 1, 25, L); } for (let i = 0; i < 90; i++) Y.sheet.step(.05); Y.sheet.dryAll(); pl = null; cv = 0; PAPER(); Y.brushTip(mixHex(st.d)); };
const cover = () => { const [x0, y0, x1, y1] = Y.ZONES[1]; return Y.sheet.cov(x0, y0, x1, y1, .45); };
/* ---------- 보기 → 천천히 같이 → 혼자. 보기 = 접시·종이를 톡 누르면 붓이 대신 한 번. 천천히 같이 = 옅은 붓 길을 손가락으로 따라가기(벗어나도 벌점 없음). 혼자 = 길 없이.
   어린이는 늘 길이 보이고, 처음은 손으로 두 번 해낼 때까지, 어른은 한 번 해낼 때까지 ---------- */
let gd = null; const GS = () => SV.gs && typeof SV.gs == 'object' && !Array.isArray(SV.gs) ? SV.gs : (SV.gs = {});
const guideOn = m => K.lv == 1 || (GS()[m] | 0) < (K.lv == 2 ? 2 : 1), gDone = m => { const g = GS(); g[m] = Math.min(99, (g[m] | 0) + 1); };
const gStop = () => { if (gd) Y.guide.off(); gd = null; };
const gStart = m => { gStop(); if (!guideOn(m)) return; const N = m == 'stir' ? 280 : 240, P = []; for (let i = 0; i <= N; i++) P.push(autoP({ m }, i / N)); const isS = m == 'stir', sx = isS ? .41 : Y.SHEET.w, sz = isS ? .41 : Y.SHEET.h;
  Y.guide.on(isS ? Y.dish : Y.paper, P.map(([u, v]) => [(u - .5) * sx, -(v - .5) * sz]), isS ? .011 : .008, isS ? .0042 : .003); gd = { m, i: 0, P }; K.how(isS ? '옅은 길을 따라 저어요' : '옅은 길을 따라 칠해요', 0, GTIP); };
const GTIP = '보기 → 같이 → 혼자. 보기: 접시(종이)를 톡 누르면 붓이 한 번 해 줘요. 같이: 옅은 길을 손가락으로 천천히 따라가요. 둥근 표가 갈 곳이에요. 길을 벗어나도 괜찮아요. 혼자: 익숙해지면 길 없이 해요.';
const needOf = () => { const d = st.d; if (Object.keys(d).some(q => !TK.r[q]) || cnt(d) > 20) return 'e'; let m = 1; for (const q in TK.r) m = Math.max(m, Math.ceil((d[q] || 0) / TK.r[q])); for (const q in TK.r) if ((d[q] || 0) < m * TK.r[q]) return q; return null; };
const gSync = () => { if (!st || !K) return; const w = auto ? null : st.ph == 'mix' ? (!st.mx && cnt(st.d) >= 2 && (K.lv > 1 || !needOf()) ? 'stir' : null) : st.done ? null : 'paint'; if (!w) { if (gd) gStop(); return; } if (!gd || gd.m != w) { if (!gd && !guideOn(w)) return; gStart(w); } if (gd) Y.guide.set(Y.guide.L[gd.i], !dr); };
const gFollow = (u, v) => { const P = gd.P, n = P.length - 1, tol = gd.m == 'stir' ? .075 : .06; let b = -1, bd = tol; for (let i = Math.max(0, gd.i - 4); i <= Math.min(n, gd.i + Math.round(n * .2)); i++) { const d = Math.hypot(P[i][0] - u, P[i][1] - v); if (d < bd) { bd = d; b = i; } } if (b > gd.i) gd.i = b; if (gd.i >= n - 1) gd.i = 0; };
export const guideState = () => gd && { m: gd.m, i: gd.i, n: gd.P.length, P: gd.P };
/* ---------- 손가락: 접시는 젓고, 종이는 칠한다. 톡 누르면 붓이 대신 한 번 해 준다 ---------- */
const ray = new T.Raycaster(), PL = new T.Plane();
const hitOn = (m, x, y) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, -y / H * 2 + 1), C3); m.updateMatrixWorld(); const p = V(); m.getWorldPosition(p); PL.set(V(0, 1, 0), -p.y); const q = ray.ray.intersectPlane(PL, V()); if (!q) return null; const l = m.worldToLocal(q.clone()); return { q, l }; };
const cellPx = (m, size, n) => { const p = m.getWorldPosition(V()), a = toScreen(p.clone().add(V(-size / 2, 0, 0))), b = toScreen(p.clone().add(V(size / 2, 0, 0))); return Math.max(.5, Math.hypot(b.x - a.x, b.y - a.y) / n); };
const finger = e => { const wpx = e.width > 2 ? Math.max(e.width, e.height) / 2 : 28; return { rpx: clamp(wpx, 18, 60), c: e.pointerType == 'pen' ? .35 + .8 * (e.pressure || .5) : clamp(.75 + (wpx - 28) / 60, .6, 1) }; };
export const drag = (tp, e) => { if (auto) return; const x = e.clientX, y = e.clientY, t = performance.now() / 1000;
  if (tp == 'down') { if (st.ph == 'mix') { const h = hitOn(Y.dish, x, y); if (h && Math.hypot(h.l.x, h.l.z) < .2) { dr = { m: 'stir', x0: x, y0: y, t0: t, u: h.l.x / .41 + .5, v: -h.l.z / .41 + .5, t, len: 0, ...finger(e) }; Y.brushTo(h.q.clone().add(V(0, .002, 0)), .6); K.sfx.swish(.5); return; }
      const j = jarHit(x, y); if (j) { add(j); return; } }
    else { const h = hitOn(Y.paper, x, y); if (h && Math.abs(h.l.x) < Y.SHEET.w / 2 && Math.abs(h.l.z) < Y.SHEET.h / 2) { dr = { m: 'paint', x0: x, y0: y, t0: t, u: h.l.x / Y.SHEET.w + .5, v: -h.l.z / Y.SHEET.h + .5, t, len: 0, L: load(st.d, 9, .9), ...finger(e) }; Y.brushTo(h.q.clone().add(V(0, .001, 0)), .8); K.sfx.swish(.45); return; } } return; }
  if (!dr) return;
  if (tp == 'move') { const isS = dr.m == 'stir', m = isS ? Y.dish : Y.paper, h = hitOn(m, x, y); if (!h) return; const u = isS ? h.l.x / .41 + .5 : h.l.x / Y.SHEET.w + .5, v = isS ? -h.l.z / .41 + .5 : -h.l.z / Y.SHEET.h + .5, dt = Math.max(1 / 240, t - dr.t), N = isS ? [64, 64] : [128, 80], cp = cellPx(m, isS ? .41 : Y.SHEET.w, N[0]);
    const ax = dr.u * N[0], ay = dr.v * N[1], bx = u * N[0], by = v * N[1], dc = Math.hypot(bx - ax, by - ay), sp = dc / dt; dr.len += Math.hypot(x - dr.x0, y - dr.y0) > 6 ? dc : 0; const r = dr.rpx / cp;
    if (isS) Y.pan.stir(ax, ay, bx, by, r, dr.c, sp); else { Y.sheet.brush(ax, ay, bx, by, r * .8, dr.c, sp, dr.L); Y.brushTip(mixHex(st.d), .9); } if (gd && gd.m == dr.m) gFollow(u, v);
    if (dc > .3) { K.touch(); if (Math.random() < .25) K.sfx.swish(clamp(.25 + sp / 400, .2, .8)); } dr.u = u; dr.v = v; dr.t = t; Y.brushTo(h.q.clone().add(V(0, .002, 0)), .9); return; }
  if (tp == 'up') { const tap = Math.hypot(x - dr.x0, y - dr.y0) < 10 && t - dr.t0 < .35; if (tap) startAuto(dr.m); else if (dr.m == 'stir' && !st.mx) { evC = Y.pan.even(); if (evC > EV0) mixed(1); } dr = null; if (!auto) setTimeout(() => { if (!dr && !auto) Y.brushRest(); }, 900); } };
const jarHit = (x, y) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, -y / H * 2 + 1), C3); const L = Y.jars.filter(j => j.visible), h = ray.intersectObjects(L, true)[0]; if (!h) return null; let o = h.object; while (o && !L.includes(o)) o = o.parent; return o ? TK.p[Y.jars.indexOf(o)] : null; };
/* 붓이 대신: 접시는 빙글빙글 세 바퀴, 종이는 지그재그로 칸을 채운다 */
const startAuto = m => { if (m == 'stir' && !cnt(st.d)) return; gStop(); auto = { m, t: 0, d: m == 'stir' ? 1.7 : 1.9, last: null, L: load(st.d, 9, .9) }; K.sfx.swish(.6); };
const autoP = (a, k) => { if (a.m == 'stir') { const th = k * Math.PI * 2 * 3.2, r = .25 - .13 * Math.abs(Math.sin(k * Math.PI * 1.5)); return [.5 + Math.cos(th) * r, .5 + Math.sin(th) * r]; } const [x0, y0, x1, y1] = Y.ZONES[1], rows = 5, q = k * rows, row = Math.min(rows - 1, Math.floor(q)), f = q - row, gx = (row % 2 ? 1 - f : f), u = (x0 + 4 + gx * (x1 - x0 - 8)) / 128, v = (y0 + 5 + row * (y1 - y0 - 10) / (rows - 1)) / 80; return [u, v]; };
const mixed = hand => { st.mx = 1; evC = 1; Y.pan.snap(); if (hand) gDone('stir'); gStop(); K.sfx.ding && K.sfx.ding(); mxg(); K.save(); if (K.lv == 1) K.how('다 섞였어요. 다 됐어요를 눌러요'); };
export const tick = dt => { gSync(); if (dr && dr.m == 'stir' && !st.mx && (evT += dt) > .25) { evT = 0; evC = Y.pan.even(); mxg(); if (evC > EV0) mixed(1); }
  if (dr && dr.m == 'paint' && (evT += dt) > .3) { evT = 0; cv = cover(); const g = $a('#pgv'); if (g) g.style.width = Math.round(clamp(cv / .55) * 100) + '%'; if (cv >= .55 && st.ph == 'paint' && !st.done) painted(1); }
  if (!auto) return; const a = auto; a.t += dt; const k = Math.min(1, a.t / a.d), [u, v] = autoP(a, k), isS = a.m == 'stir', m = isS ? Y.dish : Y.paper, N = isS ? [64, 64] : [128, 80];
  if (a.last) { const ax = a.last[0] * N[0], ay = a.last[1] * N[1], bx = u * N[0], by = v * N[1], sp = Math.hypot(bx - ax, by - ay) / Math.max(dt, .001); if (isS) { Y.pan.stir(ax, ay, bx, by, 7, 1, sp); } else Y.sheet.brush(ax, ay, bx, by, 7.5, 1, Math.min(sp, 70), a.L); }
  a.last = [u, v]; const wp = m.localToWorld(isS ? V((u - .5) * .41, .003, -(v - .5) * .41) : V((u - .5) * Y.SHEET.w, .002, -(v - .5) * Y.SHEET.h)); Y.brushTo(wp, .8); K.touch();
  if (k >= 1) { auto = null; setTimeout(() => { if (!dr && !auto) Y.brushRest(); }, 600); if (isS) { if (!st.mx) mixed(); } else { cv = cover(); const g = $a('#pgv'); if (g) g.style.width = Math.round(clamp(cv / .55) * 100) + '%'; if (cv >= .55) painted(); } } };
const painted = hand => { if (st.done) return; st.done = 1; if (hand) gDone('paint'); gStop(); K.sfx.ok(); K.word('잘 칠했어요!', 900, 'w'); K.finish(st.res || { s: 2, de: deOf(st.d), hex: mixHex(st.d) }, 1600); };
/* 손 그림: 처방을 따라가면 반드시 같은 색이 된다 → 저어 섞기 → 다 됐어요 → 종이에 칠하기 */
const scr = (m, l) => { const p = m.localToWorld(l.clone()), s = toScreen(p); return s; };
export const want = () => { if (auto) return null; if (st.ph == 'paint') { if (st.done) return null; const g = gd && gd.m == 'paint' && Y.guide.dotScreen(); if (g) return { x: g.x, y: g.y, paint: 1 }; const [x0, y0, x1, y1] = Y.ZONES[1], s = scr(Y.paper, V(((x0 + x1) / 2 / 128 - .5) * Y.SHEET.w, 0, -(((y0 + y1) / 2) / 80 - .5) * Y.SHEET.h)); return { x: s.x, y: s.y, paint: 1 }; }
  const d = st.d; if (Object.keys(d).some(q => !TK.r[q]) || cnt(d) > 20) return $a('[data-a="e"]');
  let m = 1; for (const q in TK.r) m = Math.max(m, Math.ceil((d[q] || 0) / TK.r[q])); let b = null, bv = 0; for (const q in TK.r) { const need = (m * TK.r[q] - (d[q] || 0)) / (m * TK.r[q]); if (need > bv) { bv = need; b = q; } }
  if (b) return $a(`[data-k="${b}"]`); if (!st.mx) { const g = gd && gd.m == 'stir' && Y.guide.dotScreen(), s = g || scr(Y.dish, V(0, 0, 0)); return { x: s.x, y: s.y, stir: 1 }; } return $a('[data-a="ok"]'); };
/* 문제 만들기: 처방을 먼저 정하고 그 색을 보기로 → 언제나 만들 수 있는 색. 어른은 색상·틴트·셰이드·보색으로 채도 낮추기 */
const pick = a => a[Math.floor(Math.random() * a.length)];
export const task = (lv, o = {}) => { let r, p, kind = 'hue';
  if (o.r) r = o.r; else if (lv == 1) r = pick([{ y: 1, b: 1 }, { r: 1, y: 1 }, { r: 1, b: 1 }, { r: 1, w: 3 }, { b: 1, w: 2 }, { y: 2, r: 1 }, { y: 2, b: 1 }, { w: 2, k: 1 }]);
  else if (lv == 2) { for (let tries = 0; tries < 60; tries++) { const ks = shuffle(['w', 'y', 'r', 'b', 'k']).filter(q => q != 'k' || Math.random() < .5).slice(0, 2 + (Math.random() < .5)); r = {}; for (const q of ks) r[q] = 1 + Math.floor(Math.random() * 3); if (r.k) r.k = 1; const L = Object.keys(r); if (L.length < 2 || (L.length == 2 && L.includes('w') && L.includes('k'))) continue; if (nearName(mixHex(r)).t != '검정') break; } }
  else { kind = pick(['hue', 'tint', 'shade', 'dull']); for (let tries = 0; tries < 60; tries++) { const [a, b] = shuffle(['y', 'm', 'c']);
      if (kind == 'hue') r = { [a]: 1 + Math.floor(Math.random() * 3), [b]: 1 + Math.floor(Math.random() * 3) };
      else if (kind == 'tint') r = Math.random() < .5 ? { [a]: 1, w: 2 + Math.floor(Math.random() * 3) } : { [a]: 2, [b]: 1, w: 2 + Math.floor(Math.random() * 2) };
      else if (kind == 'shade') r = { [a]: 2 + Math.floor(Math.random() * 3), k: 1 };
      else { const c = ['y', 'm', 'c'].find(q => q != a && q != b); r = { [a]: 3 + Math.floor(Math.random() * 2), [b]: 1, [c]: 1 }; }
      if (nearName(mixHex(r)).t != '검정' && cnt(r) <= 7) break; } }
  if (lv == 1) { const ks = Object.keys(r), rest = ['y', 'r', 'b', 'w'].filter(q => !ks.includes(q)); p = [...ks, pick(rest)]; } else p = lv == 2 ? ['w', 'y', 'r', 'b', 'k'] : ['w', 'y', 'm', 'c', 'k']; for (const q in r) if (!p.includes(q)) p.push(q);
  return { e: 'mix', r, p: shuffle(p), hex: mixHex(r), first: o.first, kind: lv == 2 ? (r.w ? 'tint' : r.k ? 'shade' : 'hue') : kind }; };
export const delay = null;
