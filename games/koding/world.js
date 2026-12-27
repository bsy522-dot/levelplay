// 칸 세계의 셈(화면 없음): 길·높이·물건·로봇. 화면(view.js)은 여기서 나온 일(ev)만 보고 움직인다.
// 지도 글자: 숫자 = 그 높이의 길 · 나머지 = 길 아님. 물건은 it 에 [x, y, 종류, 값]. 높이는 한 단까지 저절로 오르내린다
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const KIND = { shell: '조개', flower: '꽃', cactus: '선인장', mush: '버섯', red: '빨간 발판', blue: '파란 발판', spot: '빈 화분', flag: '깃발', rock: '바위' };
export class Bump extends Error { constructor(why, ev) { super(why); this.why = why; this.ev = ev; } }
const PICK = ['shell', 'mush'];
export class World {
  constructor(L) { this.L = L; this.n = L.v ? L.v.length : 1; this.reset(0); }
  /** 같은 판의 몇 번째 모습(v): 물건 자리만 바뀐다 */
  reset(v = 0) {
    const L = this.L, m = L.v ? { ...L, ...L.v[v % L.v.length] } : L; this.v = v; this.map = m.map.map(r => [...r].map(c => c >= '0' && c <= '9' ? +c : -1)); this.w = Math.max(...m.map.map(r => r.length)); this.hh = m.map.length;
    [this.x, this.y, this.d] = [m.at[0], m.at[1], m.at[2] ?? 1]; this.it = (m.it || []).map((a, i) => ({ i, x: a[0], y: a[1], k: a[2], v: a[3] ?? 0, done: false })); this.steps = 0; this.goal = m.goal || { flag: 1 }; return this;
  }
  h(x, y) { const r = this.map[y]; return r && r[x] !== undefined ? r[x] : -1; }
  here(k) { return this.it.find(o => o.x === this.x && o.y === this.y && (!k || o.k === k) && !(PICK.includes(o.k) && o.done)) || null; }
  look(d = this.d) { const x = this.x + DX[d], y = this.y + DY[d], a = this.h(this.x, this.y), b = this.h(x, y); return b < 0 ? 'edge' : this.it.some(o => o.k === 'rock' && o.x === x && o.y === y) ? 'rock' : b > a + 1 ? 'high' : b < a - 1 ? 'low' : 0; }
  go(d = this.d) {
    const x = this.x + DX[d], y = this.y + DY[d], r = this.look(d), ev = { t: 'act', k: 'go', d, f: [this.x, this.y], x, y, h0: this.h(this.x, this.y), h1: this.h(x, y) }; this.d = d;
    if (r) throw new Bump({ edge: '여기는 길이 없어요', rock: '바위가 막고 있어요', high: '너무 높아서 못 올라가요', low: '너무 높아서 못 내려가요' }[r], { ...ev, bump: r }); this.x = x; this.y = y; this.steps++; return ev;
  }
  turn(s) { const d0 = this.d; this.d = (this.d + s + 4) % 4; this.steps++; return { t: 'act', k: 'turn', d0, d: this.d, s }; }
  act(k) {   // pick 줍기 · water 물주기 · plant 심기
    const no = w => { throw new Bump(w, { t: 'act', k, bump: 'none' }); }; let o; if (k === 'pick') o = this.it.find(o => PICK.includes(o.k) && !o.done && o.x === this.x && o.y === this.y) || no('발밑에 주울 것이 없어요');
    if (k === 'water') { if (this.here('cactus')) no('선인장은 물을 싫어해요'); o = this.here('flower') || no('여기에는 꽃이 없어요'); if (o.done || o.v === 1) no('이미 활짝 핀 꽃이에요'); } if (k === 'plant') { o = this.here('spot') || no('여기는 심는 자리가 아니에요'); if (o.done) no('여기는 벌써 심었어요'); }
    o.done = true; this.steps++; return { t: 'act', k, o };
  }
  is(c) { const o = this.here(); return c === 'clear' ? !this.look() : c === 'dry' ? !!o && (o.k === 'cactus' || o.k === 'flower' && !o.done && !o.v) : !!this.here(c); }
  left() { const r = []; for (const [k, w] of [['shell', '줍지 않은 조개'], ['mush', '줍지 않은 버섯'], ['flower', '목마른 꽃'], ['spot', '빈 화분']]) { const n = this.it.filter(o => o.k === k && !o.done && !(k === 'flower' && o.v)).length; if (n) r.push([k, n, w]); } const f = this.it.find(o => o.k === 'flag'); if (f && (f.x !== this.x || f.y !== this.y)) r.push(['flag', Math.abs(f.x - this.x) + Math.abs(f.y - this.y), '깃발']); return r; }
  done() { return !this.left().length; }
}
