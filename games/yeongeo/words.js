// 낱말장: 수준 1~10. 틀린 낱말은 상자를 하나씩 올리며 1·2·4·7·15·30일 뒤 다시 나온다
import { W1 } from './w1.js'; import { W2 } from './w2.js'; import { W3 } from './w3.js';
import { SV, save, today, R, shuffle } from './base.js';
export const LV = [[]], WD = {};
[...W1, ...W2, ...W3].forEach((b, i) => { LV[i + 1] = b.trim().split('\n').map(s => { const [en, pos, ko, ipa, ex, exk, et, pic] = s.split('|'), w = { en, pos, ko, ipa, ex, exk, et, pic, lv: i + 1 }; WD[en] = WD[en] || w; return w; }); });
export const LVN = ['', '소리와 그림', '첫 글자', '생활 낱말', '초등 고학년', '중학교 1', '중학교 2~3', '고등학교 1', '고등 2~3·수능', '대학·토플', '대학 어려운 낱말'], LVA = ['', '5살부터', '유치원~초1', '초1~2', '초3~6', '중1', '중2~3', '고1', '고2~3', '대학', '대학·대학원'];
export const POS = { n: '명사', v: '동사', a: '형용사', d: '부사', p: '전치사', c: '접속사', i: '감탄사', u: '수', h: '표현' };
const IV = [1, 2, 4, 7, 15, 30];
export const st = en => SV.srs[en] || null;
export function mark(en, ok) { if (!WD[en]) return; const s = SV.srs[en] || [0, 0, 0, 0]; s[2]++; if (ok) { s[0] = Math.min(5, s[0] + 1); s[1] = today() + IV[s[0]]; } else { s[0] = 0; s[1] = today() + 1; s[3]++; } SV.srs[en] = s; save(); }
/* 오늘 다시 볼 낱말: 한 번이라도 틀렸고, 날이 되었고, 아직 다 익히지 못한 것 */
export const due = () => Object.keys(SV.srs).filter(k => { const s = SV.srs[k]; return WD[k] && Array.isArray(s) && s[3] > 0 && s[0] < 5 && s[1] <= today(); });
/* 놀이에 쓸 낱말 n개: 다시 볼 낱말을 먼저(최대 3할), 안 본 낱말, 나머지는 고루 */
export function pickWords(lv, n, ok = () => true) { const pool = LV[lv].filter(ok), out = [], dl = shuffle(due().map(k => WD[k]).filter(w => ok(w) && Math.abs(w.lv - lv) <= 2)).slice(0, Math.ceil(n * .3)); out.push(...dl); const fresh = shuffle(pool.filter(w => !st(w.en) && !out.includes(w))), seen = shuffle(pool.filter(w => st(w.en) && !out.includes(w))).sort((a, b) => (st(a.en)[0] - st(b.en)[0])); for (const w of [...fresh, ...seen]) { if (out.length >= n) break; out.push(w); } while (out.length < n && pool.length) out.push(pool[Math.floor(R() * pool.length)]); return shuffle(out); }
export const known = lv => LV[lv].filter(w => (st(w.en) || [0])[0] >= 2).length;
