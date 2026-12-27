// 문제 만들기와 채점. 그림·화면과 떨어진 순수 계산이라 시험에서 수천 번 돌려 답을 검사한다.
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)];
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), lcm = (a, b) => a / gcd(a, b) * b;
export const shuf = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIG = '영일이삼사오육칠팔구';
/* 받침 보고 조사 고르기. 분수 a/b 는 '…분의 a' 로 읽으니 분자를 본다 */
export const J = (w, a, b) => { w = String(w); const m = w.match(/(\d+)\/\d+\)?$/); let c; if (m) c = DIG[+m[1].slice(-1)]; else { const t = w.replace(/[)\]'"\s]+$/, ''), l = t.slice(-1); if (/\d/.test(l)) { const n = +t.match(/\d+$/)[0]; c = n % 10 ? DIG[n % 10] : n % 100 ? '십' : n % 1000 ? '백' : n % 10000 ? '천' : '만'; } else if (/[가-힣]/.test(l)) c = l; else c = { x: '스', y: '이', 'π': '이', '°': '도', m: '터', g: '램', '%': '트', '²': '곱' }[l] || '아'; } const k = (c.charCodeAt(0) - 44032) % 28; if (a == '으로') return w + (k && k != 8 ? '으로' : '로'); return w + (k ? a : b); };
export const won = n => n.toLocaleString('ko-KR') + '원';
export const fr = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; }, frs = (a, b) => { const [p, q] = fr(a, b); return q == 1 ? '' + p : p + '/' + q; };
export const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const cyc = (a, m) => ((a % m) + m) % m, tm = t => { t = cyc(t, 720); const h = Math.floor(t / 60) || 12, m = t % 60; return m ? `${h}시 ${m}분` : `${h}시`; };
export const hm = tm;
/* 동전·지폐: 한국은행 현용 화폐 */
export const MONEY = [10, 50, 100, 500, 1000, 5000, 10000];
/* 가장 적은 개수로 금액 만들기(거스름돈 도움말용) */
export const fewest = n => { const o = []; for (const c of [...MONEY].reverse()) while (n >= c) { o.push(c); n -= c; } return n ? null : o; };

/* ---------------- 과일 가게 ---------------- */
const shop = [
  (r, i) => { const n = i == 0 ? ri(r, 2, 5) : ri(r, 3, 9); return { n, say: `사과 ${n}개를 바구니에 담아 주세요.` }; },
  (r, i) => { const t = i == 0 ? 10 : ri(r, 11, 18), a = ri(r, Math.max(1, t - 10), Math.min(9, t - 1)); return { t, a, say: `사과가 ${a}개 있어요. 귤을 더 넣어 모두 ${t}개로 만들어요.` }; },
  (r) => { let n; do n = ri(r, 21, 99); while (n % 10 == 0); return { n, say: `사과 ${n}개를 수레에 실어요. 한 상자에는 10개가 들어 있어요.` }; },
  (r, i) => { const p = i == 0 ? ri(r, 12, 99) * 10 : ri(r, 110, 480) * 10; return { p, say: `${won(p)}짜리 수박을 사요. 꼭 맞게 돈을 내요.` }; },
  (r) => { const p = ri(r, 105, 960) * 10, B = p < 1000 ? 1000 : p < 5000 ? pk(r, [5000, 10000]) : 10000, c = B - p; return { p, B, c, say: `손님이 ${won(p)}어치를 사고 ${won(B)}을 냈어요. 거스름돈을 주세요.` }; },
  (r) => { const u = pk(r, [150, 200, 250, 300, 350, 400, 450, 500, 600, 700, 750, 800, 900, 1200]), k = ri(r, 3, 9); return { u, k, tot: u * k, say: `한 개에 ${won(u)}인 배를 ${k}개 사요. 돈을 꼭 맞게 내요.` }; },
  (r) => { let P, d; do { P = ri(r, 6, 40) * 1000 + pk(r, [0, 0, 500]); d = pk(r, [10, 20, 25, 30, 40, 50]); } while (P * d % 1000); const s = P * (100 - d) / 100; return { P, d, s, say: `${won(P)}짜리 과일 바구니를 ${d}% 할인해요. 할인된 값만큼 내요.` }; }];
const shopJ = [(q, s) => s.n == q.n ? ok() : no(s.n > q.n ? `${s.n - q.n}개가 더 들어 있어요.` : `${q.n - s.n}개가 모자라요.`),
  (q, s) => q.a + s.add == q.t ? ok() : no(`지금 모두 ${q.a + s.add}개예요. ${q.t}개가 되어야 해요.`),
  (q, s) => s.box * 10 + s.one == q.n ? ok(s.one >= 10 ? '맞아요! 낱개 10개는 상자 하나와 같아요.' : '') : no(`지금 ${s.box * 10 + s.one}개예요. 상자 ${s.box}개는 ${s.box * 10}개예요.`),
  (q, s) => s.sum == q.p ? ok() : no(s.sum > q.p ? `${won(s.sum - q.p)}을 더 냈어요.` : `${won(q.p - s.sum)}이 모자라요.`),
  (q, s) => s.sum == q.c ? ok() : no(s.sum > q.c ? `${won(s.sum - q.c)}을 더 줬어요.` : `${won(q.c - s.sum)}을 덜 줬어요.`),
  (q, s) => s.sum == q.tot ? ok() : no(`${won(q.u)} × ${q.k} = ${won(q.tot)}이에요. 지금은 ${won(s.sum)}.`),
  (q, s) => s.sum == q.s ? ok() : no(`${won(q.P)}의 ${q.d}%는 ${won(q.P * q.d / 100)}. 그만큼 빼면 ${won(q.s)}이에요.`)];

/* ---------------- 빵집: 각도는 도(°) ---------------- */
const near = (a, b, t) => Math.abs(a - b) <= t;
const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8], [3, 10], [7, 10], [1, 12], [5, 12], [7, 12], [11, 12]];
const bake = [
  (r, i) => { const n = i == 0 ? 2 : pk(r, [2, 4]); return { n, tol: 12, say: n == 2 ? '두 친구가 똑같이 나눠 먹게 케이크를 잘라 접시에 놓아요.' : '네 친구가 똑같이 나눠 먹게 잘라 한 접시에 하나씩 놓아요.' }; },
  (r) => { const n = pk(r, [3, 4, 6, 8]); return { n, tol: 4, say: `${n}명이 똑같이 나눠 먹어요. 잘라서 접시마다 놓아요.` }; },
  (r) => { const [a, b] = pk(r, FR); return { a, b, f: a / b, say: `케이크의 ${a}/${b}만큼 접시에 담아요.` }; },
  (r) => { const P = [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 2, 10], [1, 2, 12], [1, 3, 6], [2, 3, 6], [1, 3, 9], [2, 3, 9], [1, 3, 12], [2, 3, 12], [1, 4, 8], [3, 4, 8], [1, 4, 12], [3, 4, 12], [2, 5, 10], [3, 5, 10], [1, 6, 12], [5, 6, 12]], [a, b, m] = pk(r, P); return { a, b, m, f: a / b, say: `케이크를 ${m}조각으로 똑같이 잘라 ${a}/${b}만큼 담아요.` }; },
  (r) => { let a, b, c, d; do { b = pk(r, [2, 3, 4, 6]); d = pk(r, [2, 3, 4, 6]); a = ri(r, 1, b - 1); c = ri(r, 1, d - 1); } while (b == d || a / b + c / d >= 1 || gcd(a, b) > 1 || gcd(c, d) > 1); return { a, b, c, d, f: a / b + c / d, say: `형은 ${a}/${b}, 동생은 ${c}/${d}만큼 먹어요. 두 사람 몫을 한 접시에 담아요.` }; },
  (r) => { const P = [[3, 4, 2, 3], [3, 4, 1, 3], [2, 3, 1, 2], [2, 3, 3, 4], [2, 3, 1, 4], [5, 6, 1, 2], [1, 2, 1, 2], [1, 2, 2, 3], [1, 2, 1, 3], [1, 2, 1, 4], [1, 2, 3, 4], [1, 2, 1, 6], [3, 4, 1, 2], [4, 5, 1, 2], [2, 5, 1, 2]], [p, qq, s, t] = pk(r, P); return { p, q: qq, s, t, rem: p / qq, f: p / qq * s / t, say: `케이크가 ${p}/${qq}만큼 남았어요. 남은 것의 ${s}/${t}를 접시에 담아요.` }; },
  (r) => { if (r() < .5) { const [a, b] = pk(r, [[5, 2], [3, 1], [2, 1], [4, 3], [3, 2], [5, 3], [5, 4]]), u = pk(r, [20, 25, 30, 40, 50, 60]), F = a * u, S = b * u; return S % 5 || S > 500 ? bake[6](r) : { a, b, F, S, kind: 'ratio', say: `밀가루 : 설탕 = ${a} : ${b}. 밀가루가 ${F}g이면 설탕은 몇 g? 저울에 부어요.` }; } const n1 = pk(r, [2, 3, 4, 6]), n2 = pk(r, [2, 3, 4, 5, 6, 8, 9, 10, 12].filter(n => n != n1)), g = pk(r, [30, 60, 90, 120, 150, 180]); const S = g * n2 / n1; return S % 5 || S > 500 ? bake[6](r) : { n1, n2, g, S, kind: 'serve', say: `${n1}인분에 설탕 ${g}g. ${n2}인분이면 몇 g? 저울에 부어요.` }; }];
const bakeJ = [
  (q, s) => { const sh = 360 / q.n, bad = s.plates.findIndex(p => !near(p, sh, q.tol)); return s.board > 1 ? no('아직 케이크가 남아 있어요. 모두 나눠 줘요.') : bad < 0 ? ok() : no(`접시마다 크기가 달라요. 똑같이 ${q.n}조각이어야 해요.`); },
  (q, s) => bakeJ[0]({ ...q, tol: q.tol }, s),
  (q, s) => near(s.plates[0], 360 * q.f, 2.5) ? ok() : no(`접시에 ${fx(s.plates[0])}만큼 있어요. ${J(q.a + '/' + q.b, '이', '가')} 되어야 해요.`),
  (q, s) => s.pieces.length != q.m || s.pieces.some(p => !near(p, 360 / q.m, 2.5)) ? no(`케이크가 ${q.m}조각으로 똑같이 나뉘지 않았어요.`) : near(s.plates[0], 360 * q.f, 2.5) ? ok(`${q.a}/${q.b} = ${q.a * q.m / q.b}/${q.m}`) : no(`${J(q.a + '/' + q.b, '은', '는')} ${q.m}조각 중 ${q.a * q.m / q.b}조각이에요.`),
  (q, s) => near(s.plates[0], 360 * q.f, 2.5) ? ok(`${q.a}/${q.b} + ${q.c}/${q.d} = ${sumTxt(q)}`) : no(`접시에 ${fx(s.plates[0])}만큼 있어요. 두 분모를 맞춰 보세요.`),
  (q, s) => near(s.plates[0], 360 * q.f, 2.5) ? ok(`${q.p}/${q.q} × ${q.s}/${q.t} = ${frs(q.p * q.s, q.q * q.t)}`) : no(`남은 케이크를 ${q.t}조각으로 똑같이 나눠 그중 ${q.s}조각이에요.`),
  (q, s) => Math.abs(s.g - q.S) <= 2 ? ok() : no(s.g > q.S ? `${s.g - q.S}g 많아요.` : `${q.S - s.g}g 모자라요.`)];
const fx = d => { const k = Math.round(d / 15); return Math.abs(k * 15 - d) < 1.5 ? frs(k, 24) : Math.round(d / 3.6) + '%'; };
const sumTxt = q => { const L = lcm(q.b, q.d); return `${q.a * L / q.b}/${L} + ${q.c * L / q.d}/${L} = ${frs(q.a * L / q.b + q.c * L / q.d, L)}`; };

/* ---------------- 타일 공방 ---------------- */
export const PAT = ['AB', 'AAB', 'ABB', 'ABC', 'AABB', 'ABAC', 'ABCC'];
const tile = [
  (r, i) => { const u = i == 0 ? pk(r, ['AB', 'AAB', 'ABB']) : pk(r, PAT), sh = u.length * 2 + ri(r, 0, u.length - 1); return { u, sh, ask: 4, say: '무늬의 규칙을 찾아 빈칸에 알맞은 타일을 놓아요.' }; },
  (r) => { const a = ri(r, 2, 9), b = ri(r, 2, 7); return { a, b, say: `타일을 한 줄에 ${a}장씩 ${b}줄 깔아요.` }; },
  (r, i) => { const a = ri(r, 3, 8), b = ri(r, 3, 7), rem = i == 2 ? ri(r, 1, a - 1) : 0, n = a * b + rem; return { a, n, b, rem, say: rem ? `타일 ${n}장을 한 줄에 ${a}장씩 꽉 채워 깔아요. 남는 것은 그대로 두어요.` : `타일 ${n}장을 한 줄에 ${a}장씩 모두 깔아요.` }; },
  (r) => { const W = ri(r, 11, 19), H = ri(r, 3, 8); return { W, H, say: `${W} × ${J(H, '은', '는')} 구구단보다 커요. 칼로 한 번 잘라 쉬운 곱셈 두 개로 만들어요.` }; },
  (r) => { const n = pk(r, [6, 8, 10, 12, 12, 15, 16, 18, 18, 20, 24, 7, 11, 13]); return { n, ans: divPairs(n), say: `타일 ${n}장으로 만들 수 있는 직사각형을 모두 찾아요.` }; },
  (r) => { let a, b; do { a = ri(r, 6, 24); b = ri(r, 6, 24); } while (a == b || gcd(a, b) < 2 || gcd(a, b) == Math.min(a, b)); return { a, b, g: gcd(a, b), say: `가로 ${a}, 세로 ${b}인 바닥에 정사각형 타일을 빈틈없이 깔아요. 가장 큰 타일은?` }; },
  (r) => { const p = ri(r, 1, 5), qq = ri(r, 1, 5); return { p, q: qq, b: p + qq, c: p * qq, say: `x² + ${p + qq}x + ${p * qq} 타일로 빈틈없는 직사각형을 만들어요.` }; }];
export const divPairs = n => { const o = []; for (let a = 1; a * a <= n; a++) if (n % a == 0) o.push(a + 'x' + n / a); return o; };
const tileJ = [
  (q, s) => { const w = s.slots.findIndex((c, k) => c != q.u[(q.sh + k) % q.u.length]); return w < 0 ? ok() : no(`${w + 1}번째 빈칸이 규칙과 달라요. ${q.u.length}장씩 되풀이돼요.`, { at: w }); },
  (q, s) => (s.w == q.a && s.h == q.b) || (s.w == q.b && s.h == q.a) ? ok(`${q.a} × ${q.b} = ${q.a * q.b}`) : no(`지금은 ${s.w}장씩 ${s.h}줄이에요.`),
  (q, s) => s.w != q.a ? no(`한 줄에 ${q.a}장씩이에요. 지금은 ${s.w}장씩.`) : s.h * s.w > q.n ? no(`타일이 ${s.h * s.w - q.n}장 모자라요.`) : s.h != q.b ? no(`아직 한 줄을 더 꽉 채울 수 있어요.`) : ok(q.rem ? `${q.n} ÷ ${q.a} = ${q.b} … 나머지 ${q.rem}` : `${q.n} ÷ ${q.a} = ${q.b}`),
  (q, s) => { const [x, y] = s.d == 'v' ? [s.at, q.W - s.at] : [s.at, q.H - s.at], big = s.d == 'v' ? Math.max(x, y) > 10 || q.H > 10 : Math.max(q.W, 1) > 10; return big ? no('한 조각이 아직 너무 커요. 10이 되는 자리를 찾아요.') : ok(`${x} × ${q.H} + ${y} × ${q.H} = ${x * q.H} + ${y * q.H} = ${q.W * q.H}`); },
  (q, s) => q.ans.every(k => s.found.includes(k)) ? ok(q.ans.length == 1 ? `${J(q.n, '은', '는')} 1과 자기 자신으로만 나누어져요. 소수예요.` : `${q.n}의 약수: ${divs(q.n).join(', ')}`) : no(`아직 ${q.ans.length - s.found.length}개 더 있어요.`),
  (q, s) => s.size == q.g ? ok(`${J(q.a, '과', '와')} ${q.b}의 최대공약수는 ${q.g}`) : q.a % s.size || q.b % s.size ? no(`${s.size}칸 타일은 딱 맞지 않아요.`) : no(`${s.size}칸도 맞지만 더 큰 타일도 맞아요.`),
  (q, s) => s.r + s.d != q.b ? no('x 막대를 모두 붙여야 해요.') : s.r * s.d != q.c ? no(`귀퉁이는 ${s.r} × ${s.d} = ${s.r * s.d}칸이에요. 1 타일은 ${q.c}장이에요.`) : s.u != q.c ? no('귀퉁이를 1 타일로 꽉 채워요.') : ok(`x² + ${q.b}x + ${q.c} = (x + ${s.r})(x + ${s.d})`)];
export const divs = n => { const o = []; for (let a = 1; a <= n; a++) if (n % a == 0) o.push(a); return o; };

/* ---------------- 시계탑: 시각은 12시 기준 분 ---------------- */
export const angOf = t => { t = cyc(t, 720); const h = (t / 2) % 360, m = (t % 60) * 6; let d = Math.abs(h - m); return d > 180 ? 360 - d : d; };
const clock = [
  (r) => { const h = ri(r, 1, 12); return { t: h * 60 % 720, say: `${h}시로 시계를 맞춰요.` }; },
  (r) => { const h = ri(r, 1, 12); return { t: (h * 60 + 30) % 720, say: `${h}시 30분으로 맞춰요.` }; },
  (r, i) => { const t = ri(r, 0, 143) * 5 + (i == 2 ? ri(r, 1, 4) : 0); return { t: t % 720 || 5, say: `${J(tm(t % 720 || 5), '으로')} 맞춰요.` }; },
  (r) => { const s = ri(r, 1, 143) * 5, d = ri(r, 3, 30) * 5, w = pk(r, ['기차가 와요', '빵이 다 구워져요', '영화가 끝나요', '버스가 떠나요']); return { s, d, t: (s + d) % 720, say: `지금 ${tm(s)}. ${d}분 뒤에 ${w}. 그때 시각으로 돌려요.` }; },
  (r) => { const x = ri(r, 4, 35) * 5; return { x, say: `두 바늘을 벌려 ${x}°를 만들어요.` }; },
  (r) => { const k = pk(r, ['on', 'meet', 'line']); if (k == 'on') { const x = pk(r, [30, 60, 90, 120, 150]); return { k, x, say: `정각 가운데 두 바늘 사이가 ${x}°인 때로 맞춰요.` }; } const h = k == 'meet' ? ri(r, 1, 10) : pk(r, [1, 2, 3, 4, 7, 8, 9, 10, 11]), m = k == 'meet' ? 60 * h / 11 : (30 * h + 180) / 5.5 < 60 ? (30 * h + 180) / 5.5 : (30 * h - 180) / 5.5; return { k, h, m, say: k == 'meet' ? `${h}시와 ${h + 1}시 사이, 두 바늘이 겹치는 때로 맞춰요.` : `${h}시와 ${h + 1}시 사이, 두 바늘이 일직선이 되는 때로 맞춰요.` }; },
  (r) => { const k = ri(r, 1, 11), R = pk(r, [1, 1.2, 1.4]); if (r() < .5) return { k, R, t: 5 * k, kind: 'rad', say: `12시에서 분침을 ${piTxt(k, 6)} 라디안만큼 돌려요.` }; const [p, q2] = fr(Math.round(R * 10) * k, 60); return { k, R, t: 5 * k, kind: 'arc', say: `분침 길이 ${R} m. 12시에서 분침 끝이 ${p == 1 ? '' : p}π${q2 == 1 ? '' : '/' + q2} m 움직이게 돌려요.` }; }];
export const piTxt = (a, b) => { const [p, q] = fr(a, b); return `${p == 1 ? '' : p}π${q == 1 ? '' : '/' + q}`; };
const clockJ = [
  (q, s) => cyc(s.t - q.t, 720) <= 2 || cyc(q.t - s.t, 720) <= 2 ? ok() : no(`지금은 ${J(tm(s.t), '이에요', '예요')}.`),
  (q, s) => cyc(s.t, 720) == q.t ? ok() : no(`지금은 ${J(tm(s.t), '이에요', '예요')}.`)];
clockJ[2] = clockJ[1]; clockJ[3] = (q, s) => cyc(s.t, 720) == q.t ? ok(`${tm(q.s)}에서 ${q.d}분 뒤는 ${tm(q.t)}`) : no(`지금은 ${tm(s.t)}. ${tm(q.s)}에서 ${q.d}분 뒤예요.`);
clockJ[4] = (q, s) => { let d = Math.abs(s.a - s.b) % 360; d = d > 180 ? 360 - d : d; return Math.abs(d - q.x) <= 2 ? ok() : no(`지금 ${Math.round(d)}°예요.`); };
clockJ[5] = (q, s) => { const t = cyc(s.t, 720), m = t % 60, h = Math.floor(t / 60) || 12; if (q.k == 'on') return m == 0 && Math.abs(angOf(t) - q.x) < .01 ? ok(`${h}시: 한 칸에 30°, ${q.x / 30}칸 = ${q.x}°`) : no(`지금 두 바늘 사이는 ${r1(angOf(t))}°예요.`); const okh = h % 12 == q.h % 12 && Math.abs(m - q.m) <= .5; return okh ? ok(`시침도 1분에 0.5°씩 움직여서 ${q.h}시 ${r1(q.m)}분쯤이에요.`) : no(`지금 ${tm(t)}, 두 바늘 사이 ${r1(angOf(t))}°.`); };
clockJ[6] = (q, s) => cyc(s.t, 720) == q.t ? ok(`${piTxt(q.k, 6)} 라디안 = ${q.k * 30}° = ${q.t}분`) : no(`지금 분침은 ${cyc(s.t, 720) % 60 * 6}° 돌았어요.`);

/* ---------------- 저울 집 ---------------- */
const scale = [
  (r) => ({ n: ri(r, 2, 8), say: '왼쪽과 똑같이 무겁게 오른쪽에 블록을 올려요.' }),
  (r) => { const a = ri(r, 2, 9), c = ri(r, a + 1, Math.min(18, a + 9)); return { a, c, say: `${a} + □ = ${c}. 저울이 똑같아지게 □에 블록을 넣어요.` }; },
  (r) => { const w = ri(r, 2, 6), k = ri(r, 2, 4); return { w, k, m: w * k, say: `사과 ${k}개와 블록 ${w * k}개가 똑같이 무거워요. 사과 한 개는 블록 몇 개일까요?` }; },
  (r) => { const x = ri(r, 1, 9), a = ri(r, 1, 9); return { x, A: [1, a], B: [0, x + a], say: '주머니 하나만 남기고 양쪽에서 똑같이 덜어 내요.' }; },
  (r) => { const a = ri(r, 2, 4), x = ri(r, 1, 6), b = ri(r, 1, 6); return { x, A: [a, b], B: [0, a * x + b], say: '양쪽에서 똑같이 덜고, 똑같이 나눠서 주머니 하나의 무게를 찾아요.' }; },
  (r) => { let a, c, x, b; do { a = ri(r, 2, 5); c = ri(r, 1, a - 1); x = ri(r, 1, 6); b = ri(r, 0, 5); } while ((a - c) * x + b > 22 || a + b > 12); return { x, A: [a, b], B: [c, (a - c) * x + b], say: '양쪽 주머니와 블록을 똑같이 덜어 주머니 하나의 무게를 찾아요.' }; },
  (r) => { const a = ri(r, 1, 5), x = ri(r, a + 1, a + 7); return { x, A: [1, -a], B: [0, x - a], say: '풍선은 위로 1만큼 당겨요. 주머니 하나만 남겨요.' }; }];
const eqTxt = (x, b) => (x ? (x > 1 ? x : '') + 'x' : '') + (b > 0 ? (x ? ' + ' : '') + b : b < 0 ? (x ? ' − ' : '−') + -b : x ? '' : '0');
export const eq = (L, R) => eqTxt(L[0], L[1]) + ' = ' + eqTxt(R[0], R[1]);
const scaleJ = [
  (q, s) => s.R.b == q.n && !s.R.x ? ok() : no(s.R.b > q.n ? '오른쪽이 더 무거워요.' : '오른쪽이 더 가벼워요.'),
  (q, s) => s.box == q.c - q.a ? ok(`${q.a} + ${q.c - q.a} = ${q.c}`) : no(s.box > q.c - q.a ? '왼쪽이 더 무거워요.' : '왼쪽이 더 가벼워요.'),
  (q, s) => s.L.a == 1 && !s.L.b && s.R.b == q.w && !s.R.a ? ok(`${q.m} ÷ ${q.k} = ${q.w}`) : s.L.a != 1 || s.L.b || s.R.a ? no('왼쪽에 사과 한 개만, 오른쪽에 블록만 올려요.') : no(s.R.b > q.w ? '블록 쪽이 더 무거워요.' : '사과 쪽이 더 무거워요.')];
scaleJ[3] = scaleJ[4] = scaleJ[5] = scaleJ[6] = (q, s) => { const [A, B] = s.L.x ? [s.L, s.R] : [s.R, s.L]; const wA = A.x * q.x + A.b - (A.n || 0), wB = B.x * q.x + B.b - (B.n || 0); if (wA != wB) return no('양쪽 무게가 달라졌어요. 한쪽에서만 덜면 기울어요.'); return A.x == 1 && !A.b && !A.n && !B.x && !B.n ? ok(`x = ${q.x}`) : no('아직 주머니 하나만 남지 않았어요.'); };

/* ---------------- 목공소: 길이는 cm ---------------- */
const TRI = [[3, 4], [6, 8], [5, 12], [9, 12], [8, 15], [12, 16], [7, 24], [15, 20], [10, 24]];
const wood = [
  (r) => ({ m: ri(r, 6, 26), say: '위의 막대와 똑같은 길이로 판자를 잘라요.' }),
  (r) => { const n = ri(r, 3, 28); return { n, say: `판자를 ${n} cm로 잘라요.` }; },
  (r) => { let m; do m = ri(r, 31, 289); while (m % 10 == 0); const f = pk(r, [0, 1, 2]); return { m, n: m / 10, say: `판자를 ${f == 0 ? `${Math.floor(m / 10)} cm ${m % 10} mm` : f == 1 ? m + ' mm' : (m / 10) + ' cm'}로 잘라요.` }; },
  (r) => { const P = ri(r, 6, 17) * 2; return { P, say: `울타리 ${P} m로 직사각형 텃밭을 둘러요. 한 칸은 1 m예요.` }; },
  (r) => { const P = ri(r, 6, 16) * 2, s = P / 2; return { P, A: Math.floor(s / 2) * Math.ceil(s / 2), say: `울타리 ${P} m로 가장 넓은 직사각형 텃밭을 만들어요.` }; },
  (r) => { const d = ri(r, 8, 18) / 2; return { d, n: Math.PI * d, say: `지름 ${d} cm 바퀴에 꼭 맞게 두를 띠를 잘라요.` }; },
  (r, i) => { const [a, b] = i < 2 ? pk(r, TRI.filter(t => Math.hypot(...t) <= 28)) : [ri(r, 4, 16), ri(r, 5, 18)], c = Math.hypot(a, b); return { a, b, n: Math.round(c * 10) / 10, c, say: `벽 높이 ${a} cm, 벽에서 ${b} cm 떨어진 바닥까지 비스듬히 댈 사다리를 잘라요.` }; }];
const woodJ = [(q, s) => Math.abs(s.cut - q.m) <= .5 ? ok() : no(s.cut > q.m ? '조금 길어요.' : '조금 짧아요.'),
  (q, s) => Math.abs(s.cut - q.n) < .05 ? ok() : no(`${r1(s.cut)} cm로 잘랐어요.`),
  (q, s) => Math.abs(s.cut - q.n) < .05 ? ok(`${Math.floor(q.m / 10)} cm ${q.m % 10} mm = ${q.m} mm`) : no(`${Math.round(s.cut * 10)} mm로 잘랐어요.`),
  (q, s) => 2 * (s.w + s.h) == q.P ? ok(`(${s.w} + ${s.h}) × 2 = ${q.P}`) : no(`둘레가 ${2 * (s.w + s.h)} m예요.`),
  (q, s) => 2 * (s.w + s.h) != q.P ? no(`둘레가 ${2 * (s.w + s.h)} m예요. ${q.P} m여야 해요.`) : s.w * s.h == q.A ? ok(`${s.w} × ${s.h} = ${q.A}㎡, 정사각형에 가까울수록 넓어요.`) : no(`넓이 ${s.w * s.h}㎡. 더 넓게 만들 수 있어요.`),
  (q, s) => Math.abs(s.cut - q.n) <= .3 ? ok(`${q.d} × 3.14 = ${r2(q.d * 3.14)} cm`) : no(s.cut > q.n ? '띠가 남아요.' : '띠가 모자라요.'),
  (q, s) => Math.abs(s.cut - q.c) <= .06 ? ok(`${q.a}² + ${q.b}² = ${q.a * q.a + q.b * q.b} = ${r1(q.c)}²`) : no(s.cut > q.c ? '사다리가 길어서 삐져나와요.' : '사다리가 짧아 닿지 않아요.')];

/* ---------------- 그림자 탑: 길이 m, 해 높이 ° ---------------- */
const tan = d => Math.tan(d * Math.PI / 180);
const shadow = [
  (r) => { const d = ri(r, 3, 8); return { s: 2, d, say: '해를 움직여 막대 그림자 끝이 고양이에게 닿게 해요.' }; },
  (r) => { let s, k, H; do { s = pk(r, [1, 2]); k = pk(r, [.5, 1, 1.5, 2]); H = ri(r, 4, 10); } while (H * k > 12 || (H * k * 2) % 1); return { s, k, H, e: Math.atan(1 / k) * 180 / Math.PI, say: `막대는 ${s} m예요. 그림자를 재어 탑의 높이를 알아내요.` }; },
  (r) => { let s, ss, H, D; do { s = pk(r, [1.2, 1.5, 1.6, 2]); ss = pk(r, [.8, 1.2, 1.5, 2, 2.4, 3]); H = ri(r, 40, 120) / 10; D = H * ss / s; } while (D > 12 || Math.abs(D * 10 - Math.round(D * 10)) > 1e-6); return { s, ss, H, D: r1(D), e: Math.atan(s / ss) * 180 / Math.PI, say: `막대 ${s} m와 탑의 그림자를 재어 탑 높이를 알아내요.` }; },
  (r) => { const q = shadow[2](r); return { ...q, say: `막대를 옮겨 두 그림자 끝을 맞춘 다음, 거리를 재어 탑 높이를 알아내요.` }; },
  (r) => { let e, D, H; do { e = pk(r, [30, 45, 60]); D = ri(r, 30, 120) / 10; H = D * tan(e); } while (H < 3 || H > 12); return { e, D, H: r2(H), say: `해의 높이는 ${e}°예요. 탑 그림자를 재어 높이를 알아내요.` }; },
  (r) => { const d = ri(r, 6, 14), H = ri(r, 60, 130) / 10, th = Math.round(Math.atan((H - 1.5) / d) * 180 / Math.PI); return { d, H, th, eye: 1.5, A: r1(d * tan(th) + 1.5), say: `탑에서 ${d} m 떨어져 각도기로 꼭대기를 올려다봐요. 눈높이는 1.5 m예요.` }; }];
const shadowJ = [(q, s) => Math.abs(q.s / tan(s.e) - q.d) <= .35 ? ok('해가 낮을수록 그림자가 길어요.') : no(q.s / tan(s.e) > q.d ? '그림자가 너무 길어요. 해를 높여요.' : '그림자가 짧아요. 해를 낮춰요.'),
  (q, s) => Math.abs(s.flag - q.H) <= .05 ? ok(`그림자가 막대의 ${q.k}배 → 탑 ${q.H} m`) : no(s.flag > q.H ? '깃발이 꼭대기보다 높아요.' : '깃발이 꼭대기에 못 닿아요.'),
  (q, s) => Math.abs(s.flag - q.H) <= .05 ? ok(`${q.s} : ${q.ss} = □ : ${q.D}, □ = ${q.H}`) : no(s.flag > q.H ? '깃발이 꼭대기보다 높아요.' : '깃발이 꼭대기에 못 닿아요.')];
shadowJ[3] = shadowJ[2];
shadowJ[4] = (q, s) => Math.abs(s.flag - q.H) <= .15 ? ok(`높이 = ${q.D} × tan ${q.e}° ≈ ${r1(q.H)}`) : no(s.flag > q.H ? '깃발이 꼭대기보다 높아요.' : '깃발이 꼭대기에 못 닿아요.');
shadowJ[5] = (q, s) => Math.abs(s.flag - q.A) <= .25 || Math.abs(s.flag - q.H) <= .25 ? ok(`${q.d} × tan ${q.th}° + 1.5 ≈ ${q.A}`) : no(s.flag > q.H ? '깃발이 꼭대기보다 높아요.' : '깃발이 꼭대기에 못 닿아요.');

/* ---------------- 놀이공원 ---------------- */
export const LIKE = { half: ['반반', (a, b) => a == b && a > 0], sure: ['확실하다', (a, b) => a > 0 && b == 0], no: ['불가능하다', (a, b) => a == 0 && b > 0], may: ['~일 것 같다', (a, b) => a > b && b > 0], maynot: ['~아닐 것 같다', (a, b) => a < b && a > 0] };
const park = [
  (r, i = 0) => ({ c: [0, 0, 0].map(() => ri(r, 2, 3 + i)), say: '공을 같은 색 상자에 넣어 나눠요.' }), // 유치원: 한 문제에 공 6~15개, 문제마다 조금씩 늘어난다
  (r) => { const k = pk(r, Object.keys(LIKE)); return { k, say: `주머니에서 빨간 공을 뽑을 가능성이 ${J(`'${LIKE[k][0].replace('~', '빨간 공')}'`, '이', '가')} 되게 공을 넣어요.` }; },
  (r) => { const N = pk(r, [4, 6, 8, 10, 12]), k = ri(r, 1, N - 1); return { N, k, say: `돌림판에서 빨강이 나올 확률이 ${J(frs(k, N), '이', '가')} 되게 칸을 칠해요.` }; },
  (r) => { const k = ri(r, 3, 11), ge = r() < .3 && k >= 9; return { k, ge, ans: dice(k, ge), say: `두 주사위 눈의 합이 ${k}${ge ? ' 이상' : ''}인 경우를 모두 골라요.` }; },
  (r) => { const P = []; while (P.length < 3) { const x = ri(r, -5, 5), y = ri(r, -5, 5); if (x && y && x != y && !P.some(p => p[0] == x && p[1] == y)) P.push([x, y]); } return { P, say: `깃발을 ${P.map(p => `(${p[0]}, ${p[1]})`).join(', ')}에 꽂아요.` }; },
  (r) => { let a, b; do { a = pk(r, [-3, -2, -1, -.5, .5, 1, 2, 3, 1 / 3, -1 / 3]); b = ri(r, -4, 4); } while (lat(a, b) < 2); return { a, b, say: `미끄럼틀 y = ${J(lin(a, b), '을', '를')} 놓아요. 두 손잡이를 옮겨요.` }; },
  (r) => { let a, p, q; do { a = pk(r, [-2, -1, -.5, -.25, .25, .5, 1, 2]); p = ri(r, -3, 3); q = ri(r, -4, 4); } while (Math.abs(q + 4 * a) > 5); return { a, p, q, say: `롤러코스터 y = ${quad(a, p, q)} 길을 만들어요.` }; },
  (r) => { const c = pk(r, [.25, .5]), d = ri(r, -3, 0), t = c == .5 ? ri(r, -2, 2) : ri(r, -3, 3); return { c, d, t, m: 2 * c * t, say: `x = ${t}인 곳에 발판을 곡선에 딱 맞게 대요.` }; },
  (r) => { const F = [['x', 2], ['x', 4], ['2x', 1], ['2x', 2], ['2x', 3], ['x+1', 2], ['x+1', 4], ['x²', 3], ['x²', 2], ['x/2', 4], ['x/2', 6]], [f, b] = pk(r, F); return { f, b, S: area(f, b), say: `물이 ${r2(area(f, b))}칸 담기게 칸막이를 옮겨요.` }; }];
export const FN = { 'x': x => x, '2x': x => 2 * x, 'x+1': x => x + 1, 'x²': x => x * x, 'x/2': x => x / 2 }, area = (f, b) => ({ 'x': b * b / 2, '2x': b * b, 'x+1': b * b / 2 + b, 'x²': b ** 3 / 3, 'x/2': b * b / 4 })[f];
const lat = (a, b) => { let n = 0; for (let x = -5; x <= 5; x++) { const y = a * x + b; if (Math.abs(y - Math.round(y)) < 1e-9 && Math.abs(y) <= 5) n++; } return n; };
export const numT = a => a == Math.round(a) ? '' + a : a == .5 ? '1/2' : a == -.5 ? '−1/2' : a == .25 ? '1/4' : a == -.25 ? '−1/4' : Math.abs(a * 3 - Math.round(a * 3)) < 1e-9 ? (a < 0 ? '−' : '') + Math.round(Math.abs(a * 3)) + '/3' : '' + a;
export const lin = (a, b) => `${a == 1 ? '' : a == -1 ? '−' : numT(a).replace('-', '−')}x${b > 0 ? ' + ' + b : b < 0 ? ' − ' + -b : ''}`;
export const quad = (a, p, q) => `${a == 1 ? '' : a == -1 ? '−' : numT(a).replace('-', '−')}${p ? `(x ${p > 0 ? '−' : '+'} ${Math.abs(p)})²` : 'x²'}${q > 0 ? ' + ' + q : q < 0 ? ' − ' + -q : ''}`;
export const dice = (k, ge) => { const o = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (ge ? a + b >= k : a + b == k) o.push(a + ',' + b); return o; };
const parkJ = [
  (q, s) => !s.left && !s.wrong ? ok() : no(s.wrong ? '다른 색 상자에 들어간 공이 있어요.' : '아직 남은 공이 있어요.'),
  (q, s) => s.r + s.u < 2 ? no('공을 두 개 넘게 넣어요.') : LIKE[q.k][1](s.r, s.u) ? ok(`빨강 ${s.r}개, 파랑 ${s.u}개 → ${LIKE[q.k][0].replace('~', '빨간 공')}`) : no(`빨강 ${s.r}개, 파랑 ${s.u}개예요.`),
  (q, s) => s.red == q.k ? ok(`${q.N}칸 중 ${q.k}칸 = ${frs(q.k, q.N)}`) : no(`지금은 ${q.N}칸 중 ${s.red}칸, ${J(frs(s.red, q.N) || '0', '이에요', '예요')}.`),
  (q, s) => { const miss = q.ans.filter(k => !s.sel.includes(k)).length, bad = s.sel.filter(k => !q.ans.includes(k)).length; return !miss && !bad ? ok(`${q.ans.length}가지 → 확률 ${q.ans.length}/36 = ${frs(q.ans.length, 36)}`) : no(bad ? `합이 맞지 않는 칸이 ${bad}개 있어요.` : `아직 ${miss}가지 더 있어요.`); },
  (q, s) => { const w = q.P.findIndex((p, i) => !s.F[i] || s.F[i][0] != p[0] || s.F[i][1] != p[1]); return w < 0 ? ok() : no(`${w + 1}번 깃발이 (${s.F[w] ? s.F[w].join(', ') : '?'})에 있어요.`, { at: w }); },
  (q, s) => { const [A, B] = s.H, on = p => Math.abs(q.a * p[0] + q.b - p[1]) < 1e-9; return A[0] == B[0] && A[1] == B[1] ? no('두 손잡이가 같은 점에 있어요.') : on(A) && on(B) ? ok(`기울기 ${numT(q.a)}, y절편 ${q.b}`) : no(A[0] == B[0] ? '세로로 선 미끄럼틀은 함수가 아니에요.' : `지금은 y = ${lin((B[1] - A[1]) / (B[0] - A[0]), A[1] - (B[1] - A[1]) / (B[0] - A[0]) * A[0])}`); },
  (q, s) => { const [V0, P1] = s.H; if (V0[0] != q.p || V0[1] != q.q) return no(`꼭짓점이 (${V0.join(', ')})에 있어요. ${J(`(${q.p}, ${q.q})`, '이어야', '여야')} 해요.`); return Math.abs(P1[0] - q.p) == 2 && Math.abs(P1[1] - (q.q + 4 * q.a)) < 1e-9 ? ok(`꼭짓점 (${q.p}, ${q.q}), 폭 ${numT(q.a)}`) : no('꼭짓점에서 2칸 옆의 높이를 다시 재어 봐요.'); },
  (q, s) => Math.abs(Math.atan(s.m) - Math.atan(q.m)) <= .035 ? ok(`기울기 = ${numT(2 * q.c)} × ${q.t} = ${numT(q.m)}`) : no(s.m > q.m ? '발판이 너무 가팔라요. 곡선을 뚫고 지나가요.' : '발판이 너무 눕혀졌어요. 곡선을 뚫고 지나가요.'),
  (q, s) => Math.abs(s.b - q.b) < .01 ? ok(`넓이 = ${r2(q.S)}칸`) : no(`지금 물은 ${r2(area(q.f, s.b))}칸이에요.`)];

/* ---------------- 스도쿠 카페 ---------------- */
export const SUDO = [[4, 2, 2, 4, 1], [4, 2, 2, 8, 0], [6, 2, 3, 14, 0], [6, 2, 3, 20, 0], [9, 3, 3, 36, 0], [9, 3, 3, 46, 0], [9, 3, 3, 53, 0]];
export const peers = (n, bh, bw) => { const P = []; for (let i = 0; i < n * n; i++) { const r = Math.floor(i / n), c = i % n, s = new Set(); for (let k = 0; k < n; k++) { s.add(r * n + k); s.add(k * n + c); } const r0 = r - r % bh, c0 = c - c % bw; for (let a = 0; a < bh; a++) for (let b = 0; b < bw; b++) s.add((r0 + a) * n + c0 + b); s.delete(i); P.push([...s]); } return P; };
export const units = (n, bh, bw) => { const U = []; for (let r = 0; r < n; r++) U.push({ k: 'row', c: [...Array(n)].map((_, i) => r * n + i) }); for (let c = 0; c < n; c++) U.push({ k: 'col', c: [...Array(n)].map((_, i) => i * n + c) }); for (let r0 = 0; r0 < n; r0 += bh) for (let c0 = 0; c0 < n; c0 += bw) { const c = []; for (let a = 0; a < bh; a++) for (let b = 0; b < bw; b++) c.push((r0 + a) * n + c0 + b); U.push({ k: 'box', c }); } return U; };
export const solveCount = (g, n, P, cap = 2) => { g = g.slice(); let cnt = 0; const go = () => { let bi = -1, bc = null; for (let i = 0; i < n * n; i++) if (!g[i]) { const c = []; for (let v = 1; v <= n; v++) if (!P[i].some(j => g[j] == v)) c.push(v); if (!c.length) return; if (!bc || c.length < bc.length) { bi = i; bc = c; if (c.length == 1) break; } } if (bi < 0) { cnt++; return; } for (const v of bc) { g[bi] = v; go(); if (cnt >= cap) break; } g[bi] = 0; }; go(); return cnt; };
/* 사람이 쓰는 두 가지 방법(한 칸에 하나만 / 한 줄에 한 곳만)으로 다음 한 수 찾기 */
export const logicStep = (g, n, P, U) => { for (let i = 0; i < n * n; i++) if (!g[i]) { const c = []; for (let v = 1; v <= n; v++) if (!P[i].some(j => g[j] == v)) c.push(v); if (c.length == 1) return { i, v: c[0], k: 'only' }; } for (const u of U) for (let v = 1; v <= n; v++) { if (u.c.some(i => g[i] == v)) continue; const sp = u.c.filter(i => !g[i] && !P[i].some(j => g[j] == v)); if (sp.length == 1) return { i: sp[0], v, k: 'place', u }; } return null; };
export const byLogic = (g, n, P, U) => { g = g.slice(); for (; ;) { const s = logicStep(g, n, P, U); if (!s) break; g[s.i] = s.v; } return g.every(v => v); };
const sudo = SUDO.map(([n, bh, bw, holes, pic]) => (r) => { const P = peers(n, bh, bw), U = units(n, bh, bw), g = Array(n * n).fill(0); const fill = i => { if (i == n * n) return true; for (const v of shuf(r, [...Array(n)].map((_, k) => k + 1))) if (!P[i].some(j => g[j] == v)) { g[i] = v; if (fill(i + 1)) return true; } g[i] = 0; return false; }; fill(0); const sol = g.slice(); let k = 0; for (const i of shuf(r, [...Array(n * n).keys()])) { if (k >= holes) break; const v = g[i]; g[i] = 0; if (solveCount(g, n, P) == 1 && byLogic(g, n, P, U)) k++; else g[i] = v; } return { n, bh, bw, pic, g, sol, say: pic ? '줄마다, 칸마다 과일이 한 번씩만 오게 채워요.' : `가로줄·세로줄·굵은 칸마다 1부터 ${n}까지 한 번씩 오게 채워요.` }; });
const sudoJ = sudo.map(() => (q, s) => { const P = peers(q.n, q.bh, q.bw), bad = []; for (let i = 0; i < q.n * q.n; i++) if (s.g[i] && P[i].some(j => s.g[j] == s.g[i])) bad.push(i); return bad.length ? no('같은 줄이나 같은 칸에 같은 것이 두 번 있어요.', { bad }) : s.g.some(v => !v) ? no('빈칸이 남았어요.') : ok(); });

function ok(m = '') { return { ok: 1, m }; } function no(m, o = {}) { return { ok: 0, m, ...o }; }
/* ---------------- 옛판에서 옮겨 온 셋(단계 번호는 맨 뒤 7, 보여 주는 차례는 levels.js 의 SEQ) ---------------- */
/* 과일 가게 · 숫자 쓰기(유치원): 0~10 하나를 획 순서대로 따라 쓴다. 쉬운 모양부터 */
const NUMW = [[0, 1, 4, 7], [2, 3, 5, 6, 9], [8, 10, 2, 3, 5, 6, 9]];
shop[7] = (r, i = 0) => { const n = pk(r, NUMW[Math.min(2, i)]); return { n, say: n ? `사과 ${n}개. 숫자 ${J(n, '을', '를')} 따라 써요.` : '사과가 하나도 없어요. 숫자 0을 따라 써요.' }; };
shopJ[7] = (q, s) => s.left == 0 ? ok(`숫자 ${J(q.n, '을', '를')} 순서대로 다 썼어요.`) : no('아직 쓸 획이 남았어요. 초록 점부터 따라 써요.');
/* 저울 집 · 크다·작다·같다(유치원~초1): 접시 위 수를 견주어 >, <, = 를 고른다. 넷 가운데 하나는 같다 */
scale[7] = (r, i = 0) => { const lo = i == 2 ? 10 : 1, hi = [5, 10, 20][Math.min(2, i)], a = ri(r, lo, hi); let b = a; if (r() >= .25) do b = ri(r, lo, hi); while (b == a); return { a, b, s: a > b ? '>' : a < b ? '<' : '=', num: i == 2 ? 1 : 0, say: i < 2 ? '사과를 세어 보고 알맞은 기호를 골라요.' : '두 수 사이에 알맞은 기호를 골라요.' }; };
scaleJ[7] = (q, s) => { const big = Math.max(q.a, q.b), sm = Math.min(q.a, q.b); if (!s.pick) return no('기호 하나를 골라요.'); if (s.pick == q.s) return ok(q.s == '=' ? `${J(q.a, '과', '와')} ${J(q.b, '은', '는')} 같아요.` : `${J(big, '이', '가')} ${sm}보다 커요. 벌어진 쪽이 큰 쪽이에요.`); if (q.s == '=') return no(`양쪽이 ${J(q.a, '으로')} 같아요. 같을 때는 = 예요.`); if (s.pick == '=') return no(`${J(q.a, '과', '와')} ${J(q.b, '은', '는')} 달라요. ${J(big, '이', '가')} 더 커요.`); return no(`${J(big, '이', '가')} 더 커요. 벌어진 쪽이 ${big} 쪽을 보게 해요.`); };
/* 타일 공방 · 구구단(초2): o = { d 몇 단, m 익힌 칸 {'3.4': 1~3} }. 0 보며 익히기(차례대로) · 1 섞어서 · 2 외워서(아직 진하지 않은 칸 먼저) */
export const GG = ['보며 익히기', '섞어서 풀기', '외워서 풀기'];
tile[7] = (r, i = 0, o = {}) => { const d = Number.isInteger(o.d) && o.d >= 2 && o.d <= 9 ? o.d : 2, m = o.m || {}, all = [1, 2, 3, 4, 5, 6, 7, 8, 9]; let k = i == 0 ? all : shuf(r, all); if (i == 2) { const weak = k.filter(b => (m[d + '.' + b] || 0) < 3); k = shuf(r, [...weak, ...k.filter(b => !weak.includes(b))].slice(0, Math.max(5, weak.length))); } return { d, r: i, k, sl: [], say: [`${d}단 보며 익히기. 타일이 깔리는 것을 보고 답을 골라요.`, `${d}단 섞어서. 타일을 보고 답을 골라요.`, `${d}단 외워서. 답을 먼저 고르면 타일이 보여요.`][i] }; };
tileJ[7] = (q, s) => s.left ? no('아직 남은 문제가 있어요.') : ok(`${q.d}단 ${J(GG[q.r], '을', '를')} 마쳤어요.`);
/* 구구단 보기 넷: 답과 자주 헷갈리는 수(한 줄 많게·적게, 1 차이, 옆 단). 자리는 매번 섞는다 */
export const ggOpts = (r, d, b) => { const c = d * b, s = new Set([c]); for (const v of shuf(r, [d * (b - 1), d * (b + 1), c + 1, c - 1, (d + 1) * b, (d - 1) * b, c + 2, c - 2, c + 10, c + d + 1])) if (s.size < 4 && v > 0) s.add(v); return shuf(r, [...s]); };
export const GEN = { shop, bake, tile, clock, scale, wood, shadow, park, sudo };
export const JUDGE = { shop: shopJ, bake: bakeJ, tile: tileJ, clock: clockJ, scale: scaleJ, wood: woodJ, shadow: shadowJ, park: parkJ, sudo: sudoJ };
