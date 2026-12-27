// 자료 세계의 셈(화면 없음): 부두의 짐 · 탑의 궤짝과 책 · 통신소의 글자 · 밤바다의 그림자. world.js 와 같은 약속(n·reset·hosts·left·done)을 지킨다.
import { Bump } from './world.js';
/** 문장 조각: [한글 파이썬, 영어 파이썬, 윗글, 아랫글, 빛깔, 그림]. b:1 이면 안에 조각을 품는다. # 은 고칠 수 있는 수 */
const E = '번', W3 = '찾는책';
export const ST = {
  c3: ['짐 = 3', 'cargo = 3', '짐', '3', 'set'], c7: ['짐 = 7', 'cargo = 7', '짐', '7', 'set'], loadc: ['싣기(짐)', 'load(cargo)', '싣기', '짐', 'do'],
  n5: ['수 = 5', 'count = 5', '수', '5', 'set'], n0: ['수 = 0', 'count = 0', '수', '0', 'set'], n1: ['수 = 수 + 1', 'count = count + 1', '수', '+1', 'set'], telln: ['알리기(수)', 'tell(count)', '알리기', '수', 'do'],
  s0: ['합 = 0', 'total = 0', '합', '0', 'set'], sb: ['합 = 합 + 상자', 'total = total + box', '합', '+상자', 'set'], tells: ['알리기(합)', 'tell(total)', '알리기', '합', 'do'],
  m0: ['최고 = 상자들[0]', 'best = boxes[0]', '최고', '첫 상자', 'set'], mb: ['최고 = 상자', 'best = box', '최고', '상자', 'set'], loadm: ['싣기(최고)', 'load(best)', '싣기', '최고', 'do'],
  loadi: ['싣기(상자들[#])', 'load(boxes[#])', '싣기', '#번', 'do', 0, 4], loadb: ['싣기(상자)', 'load(box)', '싣기', '상자', 'do'], cartb: ['수레(상자)', 'cart(box)', '수레', '상자', 'do'],
  each: ['for 상자 in 상자들:', 'for box in boxes:', '상자', '마다', 'rep'],
  doors: [`for ${E} in range(15):`, 'for i in range(15):', '궤짝', '차례로', 'rep'], openi: [`책 = 열기(${E})`, 'book = look(i)', '책', '열기', 'set'], takei: [`들기(${E})`, 'take(i)', '들기', '이 책', 'do'], stop: ['break', 'break', '그만', '멈추기', 'call'],
  lr: ['왼, 오 = 0, 14', 'lo, hi = 0, 14', '왼·오', '0, 14', 'set'], until: [`while 책 != ${W3}:`, 'while book != target:', '찾을', '때까지', 'rep'], mid: ['가운데 = (왼 + 오) // 2', 'mid = (lo + hi) // 2', '가운데', '딱 반', 'set'], openm: ['책 = 열기(가운데)', 'book = look(mid)', '책', '열기', 'set'], goR: ['왼 = 가운데 + 1', 'lo = mid + 1', '왼 끝을', '당기기', 'set'], goL: ['오 = 가운데 - 1', 'hi = mid - 1', '오른 끝을', '당기기', 'set'], takem: ['들기(가운데)', 'take(mid)', '들기', '가운데', 'do'],
  rows: ['for 줄 in range(len(책들)):', 'for r in range(len(books)):', '책 수', '만큼', 'rep'], pairs: [`for ${E} in range(len(책들) - 1):`, 'for i in range(len(books) - 1):', '이웃', '차례로', 'rep'], swap: [`바꾸기(${E})`, 'swap(i)', '바꾸기', '두 책', 'do'],
  chars: ['for 글자 in 낱말:', 'for c in word:', '글자', '마다', 'rep'], ordc: ['수 = ord(글자)', 'n = ord(c)', '수', '글자 번호', 'set'], sendn: ['보내기(수)', 'send(n)', '보내기', '수', 'do'], sendc: ['보내기(글자)', 'send(c)', '보내기', '글자', 'do'],
  turns: ['for 칸 in range(14):', 'for k in range(14):', '0칸~13칸', '차례로', 'rep'], turnk: ['글 = 돌리기(암호, 칸)', 'text = shift(code, k)', '글', '돌려 보기', 'set'], tellt: ['알리기(글)', 'tell(text)', '알리기', '글', 'do'],
  lock3: ['잠근것 = 편지 ** 3 % 33', 'locked = letter ** 3 % 33', '잠근것', '열쇠 3', 'set'], sendl: ['보내기(잠근것)', 'send(locked)', '보내기', '잠근것', 'do'], sendp: ['보내기(편지)', 'send(letter)', '보내기', '편지', 'do'], open7: ['읽은것 = 잠근것 ** 7 % 33', 'opened = locked ** 7 % 33', '읽은것', '열쇠 7', 'set'], open3: ['읽은것 = 잠근것 ** 3 % 33', 'opened = locked ** 3 % 33', '읽은것', '열쇠 3', 'set'],
  wrongs: ['while 틀린것있나():', 'while any_wrong():', '틀린 것이', '없을 때까지', 'rep'], eacho: ['for 보기 in 바다:', 'for s in sea:', '보기', '마다', 'rep'], nudge: ['밀기(보기)', 'nudge(s)', '빛 밀기', '조금', 'do'],
  learn: ['빛 = 배우기(보기들)', 'light = learn(examples)', '빛', '배우기', 'set'], eachs: ['for 그림자 in 바다:', 'for s in sea:', '그림자', '마다', 'rep'], lightup: ['길비추기(그림자)', 'guide(s)', '길 비추기', '그림자', 'do'], bell: ['종치기(그림자)', 'ring(s)', '종 치기', '그림자', 'do'],
};
for (const k of 'each doors until rows pairs chars turns wrongs eacho eachs'.split(' ')) ST[k].b = 1;
/** 만약에 넣는 견줌: [한글, 영어, 말, 식인지, 견줄 두 이름] */
export const XC = {
  'b>m': ['상자 > 최고', 'box > best', '더 무거우면', 1, ['상자', '>', '최고']], 'b<m': ['상자 < 최고', 'box < best', '더 가벼우면', 1, ['상자', '<', '최고']], 'b>5': ['상자 > 5', 'box > 5', '5보다 크면', 1, ['상자', '>', 5]], 'b<5': ['상자 < 5', 'box < 5', '5보다 작으면', 1, ['상자', '<', 5]],
  'k=t': [`책 == ${W3}`, 'book == target', '찾던 책이면', 1, ['책', '==', W3]], 'k!t': [`책 != ${W3}`, 'book != target', '다른 책이면', 1, ['책', '!=', W3]], 'k<t': [`책 < ${W3}`, 'book < target', '찾는 수보다 작으면', 1, ['책', '<', W3]], 'k>t': [`책 > ${W3}`, 'book > target', '찾는 수보다 크면', 1, ['책', '>', W3]],
  'a>b': [`책들[${E}] > 책들[${E} + 1]`, 'books[i] > books[i + 1]', '왼쪽이 더 크면', 1, 0], 'a<b': [`책들[${E}] < 책들[${E} + 1]`, 'books[i] < books[i + 1]', '왼쪽이 더 작으면', 1, 0],
  known: ['아는말(글)', 'is_word(text)', '아는 말이면', 1, 0], miss: ['틀렸나(보기)', 'is_wrong(s)', '틀렸으면', 1, 0], ship: ['배인가(그림자, 빛)', 'is_ship(s, light)', '배 쪽이면', 1, 0],
};
/** 이름표에 적는 이름: 한글 → 영어 */
export const VN = { 짐: 'cargo', 수: 'count', 합: 'total', 최고: 'best', 상자: 'box', 상자들: 'boxes', 책: 'book', 책들: 'books', 찾는책: 'target', 왼: 'lo', 오: 'hi', 가운데: 'mid', 번: 'i', 글자: 'c', 낱말: 'word', 칸: 'k', 글: 'text', 암호: 'code', 편지: 'letter', 잠근것: 'locked', 읽은것: 'opened', 보기: 's', 그림자: 's', 바다: 'sea', 보기들: 'examples', 빛: 'light', 줄: 'r' };
export const val = (vars, k) => { const o = { ...vars.g, ...vars.l }; return typeof k === 'number' ? k : k in o ? o[k] : k === '수' && 'n' in o ? o.n : o[VN[k]]; };
/* ── 글자 바퀴: 가~하 열네 글자 ── */
export const WH = [...'가나다라마바사아자차카타파하'], WORDS = '나가자 바다 사자 하마 타자 가자 자라 나라 바나나 하하하 다리 가나다 사다 파다 자다 마차 기차 차가 아가 나사 바라 마라 타다 사라 하나 나아가자 가마 아마'.split(' ');
export const spin = (s, k) => [...s].map(c => { const i = WH.indexOf(c); return i < 0 ? c : WH[(i + k % 14 + 14) % 14]; }).join('');
/* ── 빛 한 줄로 가르기: w·x + b > 0 이면 배 ── */
export const side = (q, p) => q[0] * p[0] + q[1] * p[1] + q[2] > 0 ? 1 : 0;
/** 틀리면 조금 민다(1958년 퍼셉트론). 자리는 0~1 로 줄여 넣는다 */
export const push = (q, p, y, r = 1) => { const s = (y - side(q, p)) * r; return [q[0] + s * p[0], q[1] + s * p[1], q[2] + s]; };
/** 배우기: 보기들을 가장 넉넉히 가르는 빛 한 줄(여백을 넓히며 조금씩 민다) */
export const fit = P => { if (!P.some(p => p[2]) || !P.some(p => !p[2])) return null; let q = [0, 0, 0]; for (let k = 1; k <= 6000; k++) { const p = P[(k + (k / P.length | 0) * 3) % P.length], y = p[2] ? 1 : -1, x = p[0] - .5, z = p[1] - .5, r = 1.5 / (1 + k * .01), m = y * (q[0] * x + q[1] * z + q[2]); q[0] *= 1 - r * .004; q[1] *= 1 - r * .004; if (m < 1) { q[0] += r * y * x; q[1] += r * y * z; q[2] += r * y * .3; } } return [q[0], q[1], q[2] - q[0] * .5 - q[1] * .5]; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
export class Data {
  constructor(L) { this.L = L; this.k = L.k; this.n = L.v ? L.v.length : 1; this.reset(0); }
  reset(v = 0) {
    const L = this.L, m = L.v ? { ...L, ...L.v[v % L.v.length] } : L; this.v = v; this.m = m; this.steps = 0; this.said = null; this.sent = []; this.ship = []; this.cart = []; this.open = {}; this.took = -1; this.box = (m.box || []).slice(); this.books = (m.books || []).slice(); this.seen = []; this.q = [0, 0, 0]; this.lit = {}; this.it = []; this.x = this.y = this.d = 0; return this;
  }
  /** 섬이 미리 알려 주는 이름들 */
  get pre() {
    const m = this.m, o = {}, put = (k, v) => { o[k] = o[VN[k]] = v; }; if (m.box) put('상자들', m.box.slice()); if (m.chest) { put('찾는책', m.t); put('책', 0); } if (m.books) put('책들', this.books); if (m.word) put('낱말', m.word); if (m.code) put('암호', m.code); if (m.letter) put('편지', m.letter); if (m.sea) { put('바다', m.sea.map((_, i) => i)); m.ex && put('보기들', m.ex.map((_, i) => i)); } return o;
  }
  hosts() {
    const W = this, H = {}, m = W.m, no = (w, k, o) => { throw new Bump(w, { t: 'act', k, bump: 'none', ...o }); }, ad = (a, b, f) => { H[a] = H[b] = function* (...q) { const r = f(...(Array.isArray(q[0]) ? q[0] : q)); if (r && r.ev) { W.steps++; yield { t: 'act', ...r.ev }; return r.v ?? null; } return r ?? null; }; };
    const free = x => { const i = W.box.findIndex((b, j) => b === x && !W.ship.includes(j) && !W.cart.includes(j)); return i; };
    const load = (k, L) => x => { const i = free(x); if (i < 0) no(W.box.includes(x) ? `${x}짜리 짐은 벌써 옮겼어요` : `${x ?? '빈'} 짜리 짐은 없어요`, k); L().push(i); return { ev: { k, i, x } }; };
    ad('싣기', 'load', load('load', () => W.ship)); ad('수레', 'cart', load('cart', () => W.cart)); ad('알리기', 'tell', x => { W.said = x; return { ev: { k: 'tell', x } }; });
    ad('열기', 'look', i => { if (!(i >= 0 && i < 15)) no('그런 궤짝은 없어요', 'open'); W.open[i] = 1; W.seen.push(i); return { ev: { k: 'open', i, x: m.chest[i] }, v: m.chest[i] }; }); ad('들기', 'take', i => { if (!W.open[i]) no('먼저 열어 봐야 들 수 있어요', 'take', { i }); W.took = i; return { ev: { k: 'take', i, x: m.chest[i] } }; });
    ad('바꾸기', 'swap', i => { const B = W.books; if (!(i >= 0 && i < B.length - 1)) no('옆에 책이 없어요', 'swap'); [B[i], B[i + 1]] = [B[i + 1], B[i]]; return { ev: { k: 'swap', i } }; });
    ad('보내기', 'send', x => { if (typeof x !== 'number') no('전선은 글자를 몰라요. 수만 보낼 수 있어요', 'send', { x }); W.sent.push(x); return { ev: { k: 'send', x } }; }); ad('돌리기', 'shift', (s, k) => ({ ev: { k: 'spin', x: spin(s, k), n: k }, v: spin(s, k) })); ad('아는말', 'is_word', s => { const v = WORDS.includes(s); return { ev: { t: 'see', c: 'known', v, x: s }, v }; });
    const sea = m.sea || [], bad = () => sea.some(p => side(W.q, p) !== p[2]); ad('틀린것있나', 'any_wrong', () => { const v = bad(); return { ev: { t: 'see', c: 'wrongs', v }, v }; }); ad('틀렸나', 'is_wrong', i => { const v = side(W.q, sea[i]) !== sea[i][2]; return { ev: { t: 'see', c: 'miss', v, i }, v }; }); ad('밀기', 'nudge', i => { const q0 = W.q; W.q = push(W.q, sea[i], sea[i][2]); return { ev: { k: 'nudge', i, q0, q: W.q } }; });
    ad('배우기', 'learn', () => { W.q = fit(m.ex) || [0, 0, 0]; return { ev: { k: 'learn', q: W.q }, v: 1 }; }); ad('배인가', 'is_ship', i => { const v = !!side(W.q, sea[i]); return { ev: { t: 'see', c: 'ship', v, i }, v }; }); const act = k => i => { W.lit[i] = k; return { ev: { k, i } }; }; ad('길비추기', 'guide', act('guide')); ad('종치기', 'ring', act('ring')); return H;
  }
  snap() { return JSON.parse(JSON.stringify({ said: this.said, sent: this.sent, ship: this.ship, cart: this.cart, open: this.open, took: this.took, books: this.books, q: this.q, lit: this.lit })); }
  put(s) { const o = JSON.parse(JSON.stringify(s)), b = this.books; Object.assign(this, o); b.splice(0, 99, ...o.books); this.books = b; }
  /** 아직 안 된 것: [종류, 수, 말] */
  left(vars) {
    const g = this.m.goal, r = [], no = (k, w) => r.push([k, 1, w]), B = i => this.box[i];
    if (g.ship) { const w = g.ship, h = this.ship.map(B); if (g.any ? !same([...h].sort((a, b) => a - b), [...w].sort((a, b) => a - b)) : !same(h, w)) no('ship', !h.length ? '배에 아무것도 안 실렸어요' : `배에 ${h.join('·')} 실림. ${w.join('·')} 실려야 해요`); }
    if (g.cart) { const h = this.cart.map(B); if (!same([...h].sort(), [...g.cart].sort())) no('cart', `수레에는 ${g.cart.join('·')} 실려야 해요`); }
    if ('say' in g && this.said !== g.say) no('say', this.said === null ? '아직 알리지 않았어요' : `${this.said}${/[013678]$/.test(this.said) ? '이라' : '라'}고 알렸어요. 답은 ${g.say}`);
    if ('v' in g) { for (const k in g.v) { const v = vars && val(vars, k); if (v !== g.v[k]) no('v', v === undefined || v === null ? `이름표 '${k}'에 아무것도 없어요` : `'${k}'에 ${v} 들어 있어요. ${g.v[k]} 있어야 해요`); } }
    if ('take' in g && this.took !== g.take) no('take', this.took < 0 ? '찾던 책을 아직 안 들었어요' : '다른 책을 들었어요'); if (g.once && this.seen.length > g.once) no('once', `궤짝을 ${this.seen.length}번 열었어요. 찾으면 멈춰야 해요`); if (g.sort) { const b = this.books, i = b.findIndex((x, j) => j && x < b[j - 1]); if (i > 0) no('sort', `${b[i - 1]} 다음에 ${b[i]}. 아직 차례가 아니에요`); }
    if (g.sent && !same(this.sent, g.sent)) no('sent', !this.sent.length ? '아직 아무것도 안 보냈어요' : `보낸 수: ${this.sent.join(' ')}. 보낼 수: ${g.sent.join(' ')}`); if (g.line) { const n = this.m.sea.filter(p => side(this.q, p) !== p[2]).length; if (n) no('line', `아직 ${n}개가 틀려요`); }
    if (g.lit) { const n = this.m.sea.filter((p, i) => this.lit[i] !== (p[2] ? 'guide' : 'ring')).length; if (n) no('lit', `${n}개를 아직 못 도왔어요`); } return r;
  }
  done(vars) { return !this.left(vars).length; }
}
