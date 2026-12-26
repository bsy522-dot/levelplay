// 톡 누르기만 해도 손 그림이 하는 일을 한 번 대신 해 준다(끌기·문지르기를 못 하는 아이도 끝까지 가게)
export const easy = (h, hint, end) => {
  let g = null, sk = 0, mv = 0, x0 = 0, y0 = 0, more = 0; const stop = () => { if (g) { g = null; h.up(0); } };
  const go = () => { const L = hint(); if (!L || L.length < 2) return; const Q = [[...L[0]]]; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (let k = 1; k <= m; k++) Q.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); } g = { Q, i: 0, t: 0, d: Math.min(1.7, Math.max(.7, Q.length / 60)) }; h.down(...Q[0]); };
  return {
    down(x, y) { if (g) { sk = 1; mv = 0; x0 = x; y0 = y; } else h.down(x, y); },
    move(x, y, dx, dy) { if (sk) { mv += Math.hypot(dx, dy); if (mv < 16) return; sk = 0; stop(); h.down(x0, y0); } h.move(x, y, dx, dy); },
    up(c) { if (sk) { if (c) sk = 0; return; } h.up(c); }, tap(x, y) { if (sk) { sk = 0; more = 1; return; } h.tap(x, y); if (!g) go(); },
    gh(dt) { if (!g) return null; g.t += dt / g.d; const q = g, n = Math.min(q.Q.length - 1, Math.floor(q.t * (q.Q.length - 1))); while (g == q && q.i < n) { const a = q.Q[q.i], b = q.Q[++q.i]; h.move(b[0], b[1], b[0] - a[0], b[1] - a[1]); } if (g == q && q.t >= 1) { stop(); end(); if (more) { more = 0; go(); } } return q.Q[q.i]; }, off() { g = null; sk = more = 0; }
  };
};
/* 진짜 화면 부품(가구·벽 화살표)을 손이 대신 끌어 준다 */
export let busy = 0; export const drag2 = (L, show, end) => {
  if (busy) return; const el = document.elementFromPoint(...L[0]); if (!el) return; busy = 1; const n = 26, at = u => { const k = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)), f = k - i; return [0, 1].map(j => L[i][j] + (L[i + 1][j] - L[i][j]) * f); };
  const ev = (t, p) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'touch', isPrimary: true, button: 0, buttons: t == 'pointerup' ? 0 : 1, clientX: p[0], clientY: p[1] }));
  ev('pointerdown', L[0]); let i = 0; const iv = setInterval(() => { const p = at(++i / n); ev('pointermove', p); show(p); if (i >= n) { clearInterval(iv); ev('pointerup', p); busy = 0; end(); } }, 28);
};
