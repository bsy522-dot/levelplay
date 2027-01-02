/* 사고력 문제의 그림. viz.js 의 그리기 도구를 받아서 그림 종류를 더한다 (폭 360 기준) */
export function thinkDraw({ canvas2, tx, rbox, wrap, dot, animate, C }) {
  const W = 360, INK = C.ink, SUB = '#5a6478';
  const paper = (g, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); };
  const line = (g, x1, y1, x2, y2, c = INK, w = 2, dash) => { g.save(); if (dash) g.setLineDash(dash); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
  const fitTx = (g, s, x, y, maxW, o = {}) => { let size = o.size || 16; for (; size > 9; size--) { g.font = `600 ${size}px "Jua", "Gowun Dodum", sans-serif`; if (g.measureText(String(s)).width <= maxW) break; } tx(g, s, x, y, { ...o, size }); };
  return {
    /** 칸이 늘어선 줄: 규칙·줄 서기·요일. rows:[{t, items, hi:[번호]}] */
    trow({ rows = [], cap }) {
      const lay = rows.map((r) => { const n = Math.min(r.items.length, r.wide || 10), cell = Math.min(46, (W - 20) / n); return { n, cell, ls: Math.ceil(r.items.length / n) }; });
      const H = 14 + rows.reduce((a, r, i) => a + (r.t ? 24 : 0) + lay[i].ls * (lay[i].cell + 4) + 8, 0) + (cap ? 26 : 0);
      const [cv, g] = canvas2(W, H); paper(g, H); let y = 12;
      rows.forEach((r, i) => {
        const { n, cell, ls } = lay[i], x0 = (W - Math.min(n, r.items.length) * cell) / 2;
        if (r.t) { fitTx(g, r.t, W / 2, y + 9, W - 20, { size: 15, c: SUB }); y += 24; }
        r.items.forEach((s, k) => {
          const x = x0 + (k % n) * cell, yy = y + Math.floor(k / n) * (cell + 4), h = (r.hi || []).includes(k), q = s === '?';
          rbox(g, x + 1.5, yy, cell - 3, cell, 9, q || h ? '#fff0c2' : '#f4f7ff', q || h ? C.a : C.grey);
          fitTx(g, s, x + cell / 2, yy + cell / 2 + 1, cell - 7, { size: Math.round(cell * 0.56), c: q ? C.a : INK });
        });
        y += ls * (cell + 4) + 8;
      });
      if (cap) fitTx(g, cap, W / 2, y + 8, W - 20, { size: 16, c: C.b });
      return cv;
    },
    /** 그림 식: 🍎 + 🍎 = 10 (한 줄에 하나) */
    teq({ rows = [], hi }) {
      const H = 12 + rows.length * 50; const [cv, g] = canvas2(W, H); paper(g, H);
      rows.forEach((s, i) => { rbox(g, 20, 10 + i * 50, 320, 42, 12, i === (hi ?? rows.length - 1) ? '#fff0c2' : '#f4f7ff', C.grey); fitTx(g, s, 180, 32 + i * 50, 300, { size: 25 }); });
      return cv;
    },
    /** 저울: 왼쪽 접시 = 오른쪽 접시 (한 줄에 하나). rows:[[왼쪽, 오른쪽]] */
    tscale({ rows = [] }) {
      const H = 10 + rows.length * 88; const [cv, g] = canvas2(W, H); paper(g, H);
      rows.forEach(([a, b], i) => {
        const y = 10 + i * 88;
        g.fillStyle = '#8d6e63'; g.beginPath(); g.moveTo(180, y + 52); g.lineTo(166, y + 78); g.lineTo(194, y + 78); g.closePath(); g.fill();
        line(g, 52, y + 52, 308, y + 52, INK, 4); dot(g, 180, y + 52, 5, INK);
        for (const [s, x] of [[a, 96], [b, 264]]) { rbox(g, x - 68, y + 6, 136, 40, 10, s === '?' ? '#fff0c2' : '#fff8e6', s === '?' ? C.a : C.grey); fitTx(g, s, x, y + 27, 126, { size: 25, c: s === '?' ? C.a : INK }); }
      });
      return cv;
    },
    /** 막대 그림: 길이로 수를 견준다. rows:[{t, parts:[{n, t, c, q}]}] (q = 모르는 칸, 점선) */
    tbar({ rows = [], cap }) {
      const max = Math.max(...rows.map((r) => r.parts.reduce((a, p) => a + p.n, 0))) || 1, lw = rows.some((r) => r.t) ? 78 : 10, sc = (W - lw - 16) / max;
      const capL = cap ? wrap(document.createElement('canvas').getContext('2d'), cap, W - 24, 15) : [];
      const H = 14 + rows.length * 50 + capL.length * 20 + (cap ? 6 : 0); const [cv, g] = canvas2(W, H);
      const col = { a: '#ffd9cf', b: '#dbe6ff', c: '#d9f3df', y: '#fff0c2', w: '#fff' }, all = rows.length;
      return animate(cv, 500 * all + 400, (t) => {
        paper(g, H);
        rows.forEach((r, i) => {
          const y = 12 + i * 50, p = Math.max(0, Math.min(1, t * (all + 0.5) - i)); if (r.t) fitTx(g, r.t, lw / 2, y + 19, lw - 8, { size: 16 });
          let x = lw;
          for (const q of r.parts) {
            const w = q.n * sc * p; rbox(g, x, y, Math.max(0, w - 2), 38, 7, col[q.c] || q.c || col.b, null);
            g.save(); if (q.q) g.setLineDash([5, 4]); g.strokeStyle = q.q ? C.a : '#7f8aa3'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x, y, Math.max(0, w - 2), 38, 7) : g.rect(x, y, Math.max(0, w - 2), 38); g.stroke(); g.restore();
            if (p > 0.8 && q.t != null) fitTx(g, q.t, x + w / 2 - 1, y + 20, w - 6, { size: 17, c: q.q ? C.a : INK });
            x += w;
          }
        });
        if (t > 0.85) capL.forEach((s, i) => tx(g, s, W / 2, 24 + all * 50 + i * 20, { size: 15, c: C.b }));
      });
    },
    /** 벤 그림: 두 모둠이 겹친 곳 */
    tvenn({ a, b, l = '', m = '', r = '', out = '', all }) {
      const H = 214; const [cv, g] = canvas2(W, H); paper(g, H);
      rbox(g, 8, 8, 344, 198, 14, '#fbfcff', C.grey);
      for (const [x, c] of [[138, 'rgba(227,53,13,.2)'], [222, 'rgba(59,108,212,.2)']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 118, 72, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
      fitTx(g, a, 92, 30, 150, { size: 15, c: C.a }); fitTx(g, b, 268, 30, 150, { size: 15, c: C.b });
      fitTx(g, l, 104, 118, 62, { size: 24 }); fitTx(g, m, 180, 118, 52, { size: 24, c: m === '?' ? C.a : INK }); fitTx(g, r, 256, 118, 62, { size: 24 });
      if (out !== '') fitTx(g, out, 320, 190, 62, { size: 20, c: out === '?' ? C.a : INK });
      if (all != null) fitTx(g, all, 62, 190, 100, { size: 14, c: SUB });
      return cv;
    },
    /** 사이(간격): 나무·자른 자리·종소리. n 개가 늘어서고 사이마다 gap 글. ring 이면 둥글게 */
    tposts({ n, e = '🌳', gap = '', ring, cut, num }) {
      const k = Math.min(n, 12);
      if (ring) {
        const H = 236; const [cv, g] = canvas2(W, H); paper(g, H);
        g.strokeStyle = '#9cc4ff'; g.lineWidth = 16; g.beginPath(); g.arc(180, 118, 82, 0, Math.PI * 2); g.stroke();
        for (let i = 0; i < k; i++) { const a = -Math.PI / 2 + (i / k) * Math.PI * 2, b = a + Math.PI / k; tx(g, e, 180 + Math.cos(a) * 82, 118 + Math.sin(a) * 82, { size: 28 }); if (gap && k <= 8) tx(g, gap, 180 + Math.cos(b) * 52, 118 + Math.sin(b) * 52, { size: 13, c: C.b }); }
        return cv;
      }
      const H = cut ? 96 : 112; const [cv, g] = canvas2(W, H); paper(g, H);
      if (cut) { // 통나무: k 도막, 자르는 자리 k−1
        const w = 320 / k; for (let i = 0; i < k; i++) { rbox(g, 20 + i * w + 1, 42, w - 2, 34, 6, i % 2 ? '#e0b98a' : '#d3a66e', '#8d6e63'); if (num) tx(g, i + 1, 20 + i * w + w / 2, 59, { size: 16 }); if (i) { tx(g, '✂️', 20 + i * w, 24, { size: 18 }); line(g, 20 + i * w, 36, 20 + i * w, 82, C.a, 3, [4, 3]); } }
        return cv;
      }
      const s = (W - 60) / Math.max(1, k - 1); line(g, 20, 62, 340, 62, '#9ccc65', 5);
      for (let i = 0; i < k; i++) { const x = 30 + i * s; tx(g, e, x, 42, { size: Math.min(32, s * 0.9) }); if (num) tx(g, i + 1, x, 76, { size: 13, c: SUB }); if (i < k - 1 && gap) fitTx(g, gap, x + s / 2, 97, s - 3, { size: 14, c: C.b }); }
      return cv;
    },
    /** 모두가 한 번씩: 둘레에 선 친구들을 선으로 잇는다 */
    tnet({ items = [], lines = true }) {
      const H = 232, n = items.length; const [cv, g] = canvas2(W, H), at = (i) => [180 + Math.cos(-Math.PI / 2 + (i / n) * Math.PI * 2) * 128, 116 + Math.sin(-Math.PI / 2 + (i / n) * Math.PI * 2) * 86];
      const prs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) prs.push([i, j]);
      const cols = [C.a, C.b, C.c, '#f0a500', '#8e44ad', '#00897b', '#d81b60'];
      const face = () => items.forEach((s, i) => { const [x, y] = at(i); dot(g, x, y, 21, '#fff8e6'); g.strokeStyle = cols[i % 7]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 21, 0, Math.PI * 2); g.stroke(); tx(g, s, x, y + 1, { size: 21 }); });
      if (!lines) { paper(g, H); face(); return cv; }
      return animate(cv, 350 * prs.length + 300, (t) => { paper(g, H); prs.forEach(([i, j], k) => { if (k < t * prs.length) line(g, ...at(i), ...at(j), cols[i % 7], 3); }); face(); });
    },
    /** 짝 잇기: 왼쪽 하나마다 오른쪽 모두와 */
    tpair({ A: L = [], B: R = [], lines = true }) {
      const n = Math.max(L.length, R.length), H = 20 + n * 54; const [cv, g] = canvas2(W, H);
      const y = (a, i) => 10 + (H - 20) * (i + 0.5) / a.length, cols = [C.a, C.b, C.c, '#f0a500', '#8e44ad'];
      const draw = (t) => { paper(g, H); if (lines) L.forEach((_, i) => R.forEach((__, j) => { if (i * R.length + j < t * L.length * R.length) line(g, 104, y(L, i), 256, y(R, j), cols[i % 5], 3); })); [[L, 78], [R, 282]].forEach(([a, x]) => a.forEach((s, i) => { rbox(g, x - 26, y(a, i) - 22, 52, 44, 12, '#fff8e6', C.grey); tx(g, s, x, y(a, i) + 1, { size: 28 }); })); };
      return animate(cv, 300 * L.length * R.length + 300, draw);
    },
    /** 성냥개비로 이어 만든 네모·세모. 처음 하나(빨강)와 새로 놓는 것(파랑) */
    tsticks({ n, tri, color }) {
      const k = Math.min(n, 8), s = Math.min(56, 320 / (tri ? (k + 1) / 2 : k)), h = tri ? s * 0.87 : s, H = h + 34, x0 = (W - (tri ? (k + 1) / 2 : k) * s) / 2, y0 = 16; const [cv, g] = canvas2(W, H); paper(g, H);
      const st = (x1, y1, x2, y2, c) => { line(g, x1, y1, x2, y2, c, 5); dot(g, x1, y1, 4, '#8d6e63'); };
      for (let i = 0; i < k; i++) {
        const c = color && i === 0 ? C.a : color ? C.b : '#e0a33a';
        if (tri) { const x = x0 + (i * s) / 2, up = i % 2 === 0, p = up ? [[x, y0 + h], [x + s / 2, y0], [x + s, y0 + h]] : [[x, y0], [x + s / 2, y0 + h], [x + s, y0]]; if (!i) st(...p[0], ...p[1], c); st(...p[1], ...p[2], c); st(...p[0], ...p[2], c); } else { const x = x0 + i * s; if (!i) st(x, y0, x, y0 + h, c); st(x, y0, x + s, y0, c); st(x, y0 + h, x + s, y0 + h, c); st(x + s, y0, x + s, y0 + h, c); }
      }
      return cv;
    },
    /** 겉을 칠한 정육면체 (n×n×n). mark 면 칠해진 면 수에 따라 색을 달리 */
    tcube({ n, mark }) {
      const H = 232, u = 176 / (n * 2); const [cv, g] = canvas2(W, H); paper(g, H); const cx = 180, cy = 20, dx = u * 0.98, dy = u * 0.56, v = u * 1.06;
      const P = (x, y, z) => [cx + (x - y) * dx, cy + (x + y) * dy + z * v];
      const face = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); };
      const end = (k) => (k === 0 || k === n - 1 ? 1 : 0), cl = (i, j, base) => { if (!mark) return base; const f = 1 + end(i) + end(j); return f === 3 ? '#ff8a73' : f === 2 ? '#ffd666' : '#9fc3ff'; };
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        face([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], cl(i, j, '#ffb3a3'));
        face([P(i, n, j), P(i + 1, n, j), P(i + 1, n, j + 1), P(i, n, j + 1)], cl(i, j, '#f58b76'));
        face([P(n, i, j), P(n, i + 1, j), P(n, i + 1, j + 1), P(n, i, j + 1)], cl(i, j, '#e06a54'));
      }
      return cv;
    },
    /** 숫자판 (마방진). hi:[줄, 칸] */
    tgrid({ cells = [], hi, cap }) {
      const n = cells.length, m = cells[0].length, s = Math.min(58, 320 / m), H = 16 + n * s + (cap ? 30 : 0), x0 = (W - m * s) / 2; const [cv, g] = canvas2(W, H); paper(g, H);
      cells.forEach((r, i) => r.forEach((v, j) => { const q = v === '?' || (hi && hi[0] === i && hi[1] === j); rbox(g, x0 + j * s + 2, 8 + i * s, s - 4, s - 4, 9, q ? '#fff0c2' : '#f4f7ff', q ? C.a : C.grey); fitTx(g, v, x0 + j * s + s / 2, 8 + i * s + s / 2 - 1, s - 10, { size: 25, c: q ? C.a : INK }); }));
      if (cap) fitTx(g, cap, W / 2, 24 + n * s, W - 20, { size: 16, c: C.b });
      return cv;
    },
    /** 네모 밭들: 둘레가 같은 여러 모양. list:[[가로, 세로]] */
    trects({ list = [], wall, hi = -1 }) {
      const k = list.length, cw = (W - 12) / k, mx = Math.max(...list.map((r) => r[0])), my = Math.max(...list.map((r) => r[1])), s = Math.min((cw - 24) / mx, 96 / my), H = my * s + 72; const [cv, g] = canvas2(W, H); paper(g, H);
      list.forEach(([w, h], i) => { const x = 6 + cw * (i + 0.5) - (w * s) / 2, y = 30 + (my - h) * s; rbox(g, x, y, w * s, h * s, 3, i === hi ? '#fff0c2' : '#d9f3df', i === hi ? C.a : '#3f8f4f'); if (wall) line(g, x - 6, y, x + w * s + 6, y, '#8d6e63', 7); tx(g, `${w}×${h}`, x + (w * s) / 2, y - 15, { size: 15, c: SUB }); fitTx(g, `= ${w * h}`, x + (w * s) / 2, my * s + 52, cw - 4, { size: 18, c: i === hi ? C.a : INK }); });
      return cv;
    },
    /** 우물과 달팽이: 낮에 오르고 밤에 미끄러진다 */
    twell({ h, up, down, days }) {
      const H = 250, top = 34, sc = 196 / h, Y = (m) => top + 196 - m * sc; const [cv, g] = canvas2(W, H); const show = days || 0;
      const draw = (t) => {
        paper(g, H); g.fillStyle = '#eef3ff'; g.fillRect(70, top, 236, 196); line(g, 70, top, 70, top + 196, '#8d6e63', 6); line(g, 306, top, 306, top + 196, '#8d6e63', 6); line(g, 70, top + 197, 306, top + 197, '#5b8def', 7);
        for (let m = 0; m <= h; m++) if (h <= 12 || m % 2 === 0) tx(g, m + 'm', 42, Y(m), { size: 12, c: SUB }); tx(g, '🌞', 334, top - 6, { size: 24 });
        if (!show) { tx(g, '🐌', 188, Y(0) - 14, { size: 30 }); return; }
        const w = 220 / show; let m = 0;
        for (let i = 0; i < show && i < t * show; i++) { const x = 82 + i * w, n = Math.min(h, m + up); line(g, x + w * 0.28, Y(m), x + w * 0.28, Y(n), C.a, 5); if (w > 15) tx(g, i + 1, x + w * 0.28, Math.max(top - 14, Y(n) - 11), { size: 13, c: C.a }); m = n; if (n >= h) { tx(g, '🐌', x + w * 0.28 + 16, top - 16, { size: 22 }); break; } line(g, x + w * 0.66, Y(m), x + w * 0.66, Y(m - down), C.b, 4, [4, 3]); m -= down; }
      };
      return show ? animate(cv, 500 * show, draw) : (draw(1), cv);
    },
    /** 물통 두 개를 차례대로. cap:[큰 통, 작은 통], st:[[큰 통 물, 작은 통 물, 말]] */
    tjugs({ cap, st = [] }) {
      const k = st.length, two = k > 3 ? 2 : 1, per = Math.ceil(k / two), cw = W / per, RH = 132, H = RH * two; const [cv, g] = canvas2(W, H), s = 74 / cap[0];
      return animate(cv, 600 * k, (t) => {
        paper(g, H);
        st.forEach(([a, b, say], i) => { if (i > t * k) return; const x = (i % per) * cw, y0 = Math.floor(i / per) * RH, by = y0 + 92; [[a, cap[0], x + cw / 2 - 23], [b, cap[1], x + cw / 2 + 23]].forEach(([v, c, cx]) => { g.fillStyle = '#9cc4ff'; g.fillRect(cx - 17, by - v * s, 34, v * s); g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 17, by - c * s - 3); g.lineTo(cx - 17, by); g.lineTo(cx + 17, by); g.lineTo(cx + 17, by - c * s - 3); g.stroke(); tx(g, v, cx, by - 11, { size: 16, halo: true }); }); wrap(g, say || '', cw - 8, 12).slice(0, 2).forEach((w, j) => tx(g, w, x + cw / 2, by + 13 + j * 14, { size: 12, c: SUB })); });
      });
    },
  };
}
export const THINK_NEED = { trow: ['rows'], teq: ['rows'], tscale: ['rows'], tbar: ['rows'], tvenn: ['a', 'b'], tposts: ['n'], tnet: ['items'], tpair: ['A', 'B'], tsticks: ['n'], tcube: ['n'], tgrid: ['cells'], trects: ['list'], twell: ['h', 'up', 'down'], tjugs: ['cap', 'st'] };
