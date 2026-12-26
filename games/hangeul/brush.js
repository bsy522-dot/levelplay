// 붓·연필: 점 목록(픽셀, [x,y,시각]) → 굵기가 살아 있는 획. 붓은 세로가 굵고 가로가 가늘며, 눌러 시작해 빠지며 끝난다
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function ink(c, p, w, o = {}) {
  const n = p.length; if (!n) return; c.save(); c.fillStyle = o.col || (o.pen ? '#34302c' : '#221a16'); c.globalAlpha = o.a ?? 1;
  if (n < 2) { c.beginPath(); c.arc(p[0][0], p[0][1], w * (o.pen ? .23 : .5), 0, 7); c.fill(); c.restore(); return; }
  const L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L[n - 1] || 1;
  let rr = 0, seed = o.seed || 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 1; i < n; i++) {
    const a = p[i - 1], b = p[i], l = L[i] - L[i - 1], st = Math.max(1, Math.ceil(l / Math.max(.8, w * .09))), dx = (b[0] - a[0]) / (l || 1), dy = (b[1] - a[1]) / (l || 1);
    let sp = 1; if (!o.pen && a[2] != null && b[2] != null) { const v = l / Math.max(1, b[2] - a[2]); sp = Math.min(1.12, Math.max(.62, 1.18 - v * .2 * 40 / w)); }
    for (let s = 1; s <= st; s++) {
      const t = (L[i - 1] + l * s / st) / T, x = a[0] + (b[0] - a[0]) * s / st, y = a[1] + (b[1] - a[1]) * s / st;
      let r = o.pen ? w * .23 : w * .5 * (.66 + .42 * Math.abs(dy)) * sp * (1.16 - .2 * sm(0, 1, t * T / (w * .9))) * (1 - .72 * sm(1 - Math.min(.35, 1.6 * w / T), 1, t));
      rr = rr ? rr + (r - rr) * .35 : r * 1.15; c.beginPath(); c.arc(x, y, Math.max(.6, rr * (o.pen ? 1 : .97 + rnd() * .06)), 0, 7); c.fill();
    }
  }
  c.restore();
}
// 한지 바탕: 닥 섬유 결과 얼룩
export function paper(c, w, h, o = {}) {
  c.fillStyle = o.bg || '#fbf4e2'; c.fillRect(0, 0, w, h); let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  c.globalAlpha = .05; c.fillStyle = '#a07a40'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(r() * w, r() * h, 10 + r() * 40, 0, 7); c.fill(); }
  c.globalAlpha = .18; c.strokeStyle = '#c8b48c'; c.lineWidth = .8; for (let i = 0; i < w * h / 900; i++) { const x = r() * w, y = r() * h, a = r() * 7, l = 4 + r() * 14; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 3, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  c.globalAlpha = 1;
}
