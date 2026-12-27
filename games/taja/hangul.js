// 한글 두벌식: 글자 → 글쇠 차례, 글쇠 차례 → 글자. 글쇠 하나 = 1타
const C = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', T = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const VV = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' }, TT = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' };
const inv = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k])), VI = inv(VV), TI = inv(TT);
export const isC = c => C.includes(c), isV = c => V.includes(c), isJ = c => isC(c) || isV(c);
export const split = ch => { const n = ch.charCodeAt(0) - 0xAC00; return n < 0 || n > 11171 ? null : [C[n / 588 | 0], V[(n % 588) / 28 | 0], T[n % 28]]; };
/** 글자 하나를 치는 글쇠들 */ export const keysOf = ch => { const s = split(ch); if (!s) return VV[ch] ? [...VV[ch]] : TT[ch] ? [...TT[ch]] : [ch]; return [s[0], ...(VV[s[1]] || s[1]), ...(TT[s[2]] || s[2])]; };
export const keys = t => [...t].flatMap(keysOf);
const join = (l, v, t) => String.fromCharCode(0xAC00 + (C.indexOf(l) * 21 + V.indexOf(v)) * 28 + T.indexOf(t || ''));
/** 글쇠 차례를 글로(운영체제 한글 입력기와 같은 규칙) */
export function compose(K) {
  let out = '', l = '', v = '', t = ''; const put = () => { out += l && v ? join(l, v, t) : l || v; l = v = t = ''; };
  for (const k of K) {
    if (isC(k)) { if (l && v && !t && T.includes(k)) t = k; else if (t && TI[t + k]) t = TI[t + k]; else { put(); l = k; } }
    else if (isV(k)) { if (t) { let n = t; if (TT[t]) { n = TT[t][1]; t = TT[t][0]; } else t = ''; put(); l = n; v = k; } else if (v) { if (VI[v + k]) v = VI[v + k]; else { put(); v = k; } } else if (l) v = k; else { put(); v = k; } }
    else { put(); out += k; }
  }
  put(); return out;
}
// 두벌식 자리(물리 글쇠) ↔ 글자
const R = ['Q W E R T Y U I O P', 'A S D F G H J K L', 'Z X C V B N M'], H = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'];
export const K2J = {}, J2K = {}; R.forEach((r, i) => r.split(' ').forEach((c, j) => { K2J['Key' + c] = H[i][j]; J2K[H[i][j]] = 'Key' + c; }));
export const SH = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' }, UN = inv(SH);
const SYM = { ' ': ['Space'], ',': ['Comma'], '.': ['Period'], '/': ['Slash'], '?': ['Slash', 1], '!': ['Digit1', 1], '@': ['Digit2', 1], '-': ['Minus'], ':': ['Semicolon', 1], "'": ['Quote'], '~': ['Backquote', 1], '(': ['Digit9', 1], ')': ['Digit0', 1], '"': ['Quote', 1] }; for (let i = 0; i < 10; i++) SYM[i] = ['Digit' + i];
const S2 = {}; for (const [c, [k, s]] of Object.entries(SYM)) S2[k + (s ? '+' : '')] = c;
/** 이 글자를 치려면 → [글쇠, 윗글쇠?, 'ko'|'en'|'']  */ export const codeOf = c => J2K[c] ? [J2K[c], 0, 'ko'] : UN[c] ? [J2K[UN[c]], 1, 'ko'] : /[a-z]/.test(c) ? ['Key' + c.toUpperCase(), 0, 'en'] : /[A-Z]/.test(c) ? ['Key' + c, 1, 'en'] : SYM[c] ? [SYM[c][0], SYM[c][1] || 0, ''] : null;
/** 글쇠를 누르면 나오는 글자 */ export const charOf = (code, shift, en) => { const j = K2J[code]; if (j) return en ? (shift ? code[3] : code[3].toLowerCase()) : shift && SH[j] || j; return S2[code + (shift ? '+' : '')] || S2[code] || null; };
/** 친 글이 보낼 글과 어디서 갈라지나: 글자마다 0 아직 · 1 맞음 · 2 틀림 · 3 치는 중, 그리고 틀린 자모 [있어야 할 것, 친 것] */
export function diff(want, got) {
  const W = [...want], G = [...got], o = [], bad = []; for (let i = 0; i < Math.max(W.length, G.length); i++) {
    const w = W[i], g = G[i]; if (g == null) { o.push(0); continue; } if (w == null) { o.push(2); bad.push(['', g]); continue; } if (w === g) { o.push(1); continue; }
    const a = keysOf(w), b = keysOf(g), last = i === G.length - 1; let k = 0; while (k < b.length && a[k] === b[k]) k++;
    if (last && k === b.length) { o.push(3); continue; } /* 아직 덜 친 글자 */ if (last && k === a.length && b.length > k && W[i + 1] && keysOf(W[i + 1])[0] === b[k]) { o.push(3); continue; } /* 다음 글자 첫소리가 잠깐 받침으로 붙음 */
    if (last && k === a.length - 0 && 0) continue; o.push(2); bad.push([a[k] || '', b[k] || '']);
  } return { o, bad };
}
export const josa = (w, a, b) => { const s = split(w.at(-1)); return w + (s ? s[2] : /[136780LMNRlmnr]/.test(w.at(-1))) && w + ((s ? s[2] : /[136780LMNRlmnr]/.test(w.at(-1))) ? a : b); };
