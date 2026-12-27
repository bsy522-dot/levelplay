// 국기: 공식 비율·색을 확인한 것만 그린다(출처는 14_세계/자료/facts.json). 칠할 칸(k)마다 색 이름(c)을 단다
const star = (cx, cy, r, a = -90, k = .382) => { let s = ''; for (let i = 0; i < 10; i++) { const q = (a + i * 36) * Math.PI / 180, R = i % 2 ? r * k : r; s += (i ? 'L' : 'M') + (cx + Math.cos(q) * R).toFixed(3) + ',' + (cy + Math.sin(q) * R).toFixed(3); } return s + 'Z'; };
const rect = (x, y, w, h) => `M${x},${y}h${w}v${h}h${-w}z`;
const cir = (cx, cy, r) => `M${cx - r},${cy}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0z`;
export const CN = { red: '빨강', white: '하양', blue: '파랑', black: '검정', yellow: '노랑', green: '초록', gold: '금색', saffron: '주황', navy: '남색' };
// 태극기: 깃면 3:2, 태극 지름 = 세로의 1/2, 괘 길이 = 지름의 1/2, 괘 너비 = 지름의 1/3, 괘와 태극 사이 = 지름의 1/4(국기법 시행령). 효 굵기는 괘 너비를 3효·2틈으로 나눈 그림
const bars = (n, brk) => { let s = ''; for (let i = 0; i < 3; i++) { const y = -25 + i * 3 + (n ? 44 : 0) - 1; if (brk[i]) s += rect(-6, y, 5.5, 2) + rect(.5, y, 5.5, 2); else s += rect(-6, y, 12, 2); } return s; };
const gwae = { geon: [0, 0, 0], gon: [1, 1, 1], gam: [1, 0, 1], ri: [0, 1, 0] }; // 1 = 끊긴 효
export const GW = { geon: '건 하늘', gon: '곤 땅', gam: '감 물', ri: '리 불' };
const trig = (id, rot, top, g) => `<g transform="rotate(${rot})" data-k="${id}"><path d="${bars(top ? 0 : 1, (top ? g : g.slice().reverse()))}"/></g>`;
export const FL = {
  kr: { w: 72, h: 48, o: [-36, -24], c: { red: '#CD2E3A', blue: '#0047A0', black: '#000000', white: '#FFFFFF' },
    p: [['bg', 'white', rect(-36, -24, 72, 48)], ['tr', 'red', cir(0, 0, 12), 'rotate(-56.31)'], ['tb', 'blue', 'M0,-12A6,6 0 0 0 0,0A6,6 0 0 1 0,12A12,12 0 0 1 0,-12Z', 'rotate(-56.31)'],
      ['g1', 'black', bars(0, gwae.geon), 'rotate(-56.31)'], ['g2', 'black', bars(1, gwae.gon), 'rotate(-56.31)'], ['g3', 'black', bars(0, gwae.ri), 'rotate(-123.69)'], ['g4', 'black', bars(1, gwae.gam.slice().reverse()), 'rotate(-123.69)']], pre: ['bg'],
    slot: { g1: 'geon', g4: 'gam', g3: 'ri', g2: 'gon' } },
  jp: { w: 30, h: 20, c: { red: '#BC002D', white: '#FFFFFF' }, p: [['bg', 'white', rect(0, 0, 30, 20)], ['d', 'red', cir(15, 10, 6)]], pre: ['bg'] },
  cn: { w: 30, h: 20, c: { red: '#EE1C25', yellow: '#FFFF00' }, p: [['bg', 'red', rect(0, 0, 30, 20)], ['s0', 'yellow', star(5, 5, 3)], ...[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y], i) => ['s' + (i + 1), 'yellow', star(x, y, 1, Math.atan2(5 - y, 5 - x) * 180 / Math.PI)])] },
  in: { w: 30, h: 20, c: { saffron: '#FF671F', white: '#FFFFFF', green: '#046A38', navy: '#06038D' }, p: [['a', 'saffron', rect(0, 0, 30, 6.667)], ['b', 'white', rect(0, 6.667, 30, 6.667)], ['c', 'green', rect(0, 13.333, 30, 6.667)], ['k', 'navy', cir(15, 10, 3.08) + cir(15, 10, 2.65) + Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, b = a + .07, e = a - .07; return `M15,10L${(15 + Math.cos(b) * 2.7).toFixed(3)},${(10 + Math.sin(b) * 2.7).toFixed(3)}L${(15 + Math.cos(e) * 2.7).toFixed(3)},${(10 + Math.sin(e) * 2.7).toFixed(3)}Z`; }).join('') + cir(15, 10, .55), '', 'evenodd']] },
  th: { w: 9, h: 6, c: { red: '#A51931', white: '#F4F5F8', blue: '#2D2A4A' }, p: [['a', 'red', rect(0, 0, 9, 1)], ['b', 'white', rect(0, 1, 9, 1)], ['c', 'blue', rect(0, 2, 9, 2)], ['d', 'white', rect(0, 4, 9, 1)], ['e', 'red', rect(0, 5, 9, 1)]] },
  vn: { w: 30, h: 20, c: { red: '#DA251D', yellow: '#FFFF00' }, p: [['bg', 'red', rect(0, 0, 30, 20)], ['s', 'yellow', star(15, 10, 6)]] },
  ae: { w: 12, h: 6, c: { red: '#C8102E', green: '#00843D', white: '#FFFFFF', black: '#000000' }, p: [['r', 'red', rect(0, 0, 3, 6)], ['g', 'green', rect(3, 0, 9, 2)], ['w', 'white', rect(3, 2, 9, 2)], ['b', 'black', rect(3, 4, 9, 2)]] },
  fr: { w: 3, h: 2, c: { blue: '#000091', white: '#FFFFFF', red: '#E1000F' }, p: [['a', 'blue', rect(0, 0, 1, 2)], ['b', 'white', rect(1, 0, 1, 2)], ['c', 'red', rect(2, 0, 1, 2)]] },
  it: { w: 3, h: 2, c: { green: '#009246', white: '#F1F2F1', red: '#CE2B37' }, p: [['a', 'green', rect(0, 0, 1, 2)], ['b', 'white', rect(1, 0, 1, 2)], ['c', 'red', rect(2, 0, 1, 2)]] },
  pe: { w: 3, h: 2, c: { red: '#D91023', white: '#FFFFFF' }, p: [['a', 'red', rect(0, 0, 1, 2)], ['b', 'white', rect(1, 0, 1, 2)], ['c', 'red', rect(2, 0, 1, 2)]] },
  de: { w: 5, h: 3, c: { black: '#000000', red: '#DD0000', gold: '#FFCE00' }, p: [['a', 'black', rect(0, 0, 5, 1)], ['b', 'red', rect(0, 1, 5, 1)], ['c', 'gold', rect(0, 2, 5, 1)]] },
  nl: { w: 3, h: 2, c: { red: '#AD1D25', white: '#FFFFFF', blue: '#1E4785' }, p: [['a', 'red', rect(0, 0, 3, .6667)], ['b', 'white', rect(0, .6667, 3, .6667)], ['c', 'blue', rect(0, 1.3333, 3, .6667)]] },
  ru: { w: 3, h: 2, c: { white: '#FFFFFF', blue: '#0032A0', red: '#DA291C' }, p: [['a', 'white', rect(0, 0, 3, .6667)], ['b', 'blue', rect(0, .6667, 3, .6667)], ['c', 'red', rect(0, 1.3333, 3, .6667)]] },
  gr: { w: 27, h: 18, c: { blue: '#0D5EAF', white: '#FFFFFF' }, p: [['b', 'blue', [0, 2, 4, 6, 8].map(i => rect(0, i * 2, 27, 2)).join('')], ['w', 'white', [1, 3, 5, 7].map(i => rect(10, i * 2, 17, 2)).join('')], ['c', 'blue', rect(0, 0, 10, 10)], ['x', 'white', rect(4, 0, 2, 10) + rect(0, 4, 10, 2)]] },
  cl: { w: 30, h: 20, c: { blue: '#0039A6', white: '#FFFFFF', red: '#D52B1E' }, p: [['w', 'white', rect(10, 0, 20, 10)], ['r', 'red', rect(0, 10, 30, 10)], ['b', 'blue', rect(0, 0, 10, 10)], ['s', 'white', star(5, 5, 2.5)]] }
};
export const FIDS = Object.keys(FL);
/* 그림 만들기: paint = 칸별 칠한 색(없으면 빈칸 점선), ghost = 정답 색을 옅게 */
export const flagSVG = (id, o = {}) => { const f = FL[id], [ox, oy] = f.o || [0, 0], sw = f.w / 160; let s = `<svg viewBox="${ox} ${oy} ${f.w} ${f.h}" xmlns="http://www.w3.org/2000/svg" ${o.cls ? `class="${o.cls}"` : ''} style="${o.st || ''}">`;
  if (o.paint) s += `<rect x="${ox}" y="${oy}" width="${f.w}" height="${f.h}" fill="#fff"/>`;
  for (const [k, c, d, tr, rule] of f.p) { const pc = o.paint ? o.paint[k] : c, fill = pc ? f.c[pc] : o.ghost ? f.c[c] : '#fff', op = !pc && o.ghost ? .28 : 1; s += `<path data-k="${k}" d="${d}" ${tr ? `transform="${tr}"` : ''} fill="${fill}" fill-opacity="${op}" ${rule ? `fill-rule="${rule}"` : ''} ${o.paint && !pc ? `stroke="#9aa5ad" stroke-width="${sw}" stroke-dasharray="${sw * 3} ${sw * 2}"` : ''}/>`; }
  return s + `<rect x="${ox}" y="${oy}" width="${f.w}" height="${f.h}" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="${sw}"/></svg>`; };
export const flagImg = (id, w = 256) => new Promise(r => { const f = FL[id], i = new Image(), c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * f.h / f.w); i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); r(c); }; i.onerror = () => r(c); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(flagSVG(id)); });
