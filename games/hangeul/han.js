// 한글 낱자: 유니코드 조합·분해, 이름, 두벌식 자판(KS X 5002)과 글자 모으기
export const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
export const CONS19 = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ', VOW21 = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ';
export const join = (c, v, j = '') => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + (j ? JONG.indexOf(j) : 0));
export const split = ch => { const n = (ch || '').charCodeAt(0) - 0xAC00; return !(n >= 0 && n <= 11171) ? null : [CHO[n / 588 | 0], JUNG[(n % 588) / 28 | 0], JONG[n % 28].trim()]; };
export const isCons = k => 'ㄱㄲㄳㄴㄵㄶㄷㄸㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅃㅄㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.includes(k), isVow = k => JUNG.includes(k), isJamo = k => isCons(k) || isVow(k);
export const NAME = { ㄱ: '기역', ㄴ: '니은', ㄷ: '디귿', ㄹ: '리을', ㅁ: '미음', ㅂ: '비읍', ㅅ: '시옷', ㅇ: '이응', ㅈ: '지읒', ㅊ: '치읓', ㅋ: '키읔', ㅌ: '티읕', ㅍ: '피읖', ㅎ: '히읗', ㄲ: '쌍기역', ㄸ: '쌍디귿', ㅃ: '쌍비읍', ㅆ: '쌍시옷', ㅉ: '쌍지읒' };
export const nameOf = k => NAME[k] || (isVow(k) ? join('ㅇ', k) : k);
// 소리 내어 읽기: 자음은 '으'를 붙여 소리만(그, 느 …), 모음은 '아'처럼
export const soundOf = k => CHO.includes(k) ? join(k, 'ㅡ') : isVow(k) ? join('ㅇ', k) : k;
export const VCLASS = v => 'ㅗㅛㅜㅠㅡ'.includes(v) ? 'H' : 'ㅘㅙㅚㅝㅞㅟㅢ'.includes(v) ? 'M' : 'V';
export const VPART = { ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' }, JPART = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' }, DOUBLE = { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' };
const CV = {}, CJ = {}; for (const k in VPART) CV[VPART[k]] = k; for (const k in JPART) CJ[JPART[k]] = k;

/* 두벌식: 왼손 자음, 오른손 모음 */
export const KEYS = [['KeyQ', 'ㅂ', 'ㅃ'], ['KeyW', 'ㅈ', 'ㅉ'], ['KeyE', 'ㄷ', 'ㄸ'], ['KeyR', 'ㄱ', 'ㄲ'], ['KeyT', 'ㅅ', 'ㅆ'], ['KeyY', 'ㅛ'], ['KeyU', 'ㅕ'], ['KeyI', 'ㅑ'], ['KeyO', 'ㅐ', 'ㅒ'], ['KeyP', 'ㅔ', 'ㅖ'],
  ['KeyA', 'ㅁ'], ['KeyS', 'ㄴ'], ['KeyD', 'ㅇ'], ['KeyF', 'ㄹ'], ['KeyG', 'ㅎ'], ['KeyH', 'ㅗ'], ['KeyJ', 'ㅓ'], ['KeyK', 'ㅏ'], ['KeyL', 'ㅣ'], ['KeyZ', 'ㅋ'], ['KeyX', 'ㅌ'], ['KeyC', 'ㅊ'], ['KeyV', 'ㅍ'], ['KeyB', 'ㅠ'], ['KeyN', 'ㅜ'], ['KeyM', 'ㅡ']];
export const ROWS = [KEYS.slice(0, 10), KEYS.slice(10, 19), KEYS.slice(19)];
// 손가락: 0 왼새끼 1 왼약 2 왼중 3 왼검지 / 4 오른검지 5 오른중 6 오른약 7 오른새끼
export const FINGER = { KeyQ: 0, KeyA: 0, KeyZ: 0, KeyW: 1, KeyS: 1, KeyX: 1, KeyE: 2, KeyD: 2, KeyC: 2, KeyR: 3, KeyF: 3, KeyV: 3, KeyT: 3, KeyG: 3, KeyB: 3, KeyY: 4, KeyH: 4, KeyN: 4, KeyU: 4, KeyJ: 4, KeyM: 4, KeyI: 5, KeyK: 5, KeyO: 6, KeyL: 6, KeyP: 7 };
export const keyOf = j => { for (const k of KEYS) { if (k[1] == j) return [k[0], 0]; if (k[2] == j) return [k[0], 1]; } return null; };
// 글자 → 누를 낱자 차례 (겹모음·겹받침은 두 번)
export const strokesOf = s => [...s].flatMap(ch => { const p = split(ch); if (!p) return [ch]; return [p[0], ...(VPART[p[1]] || p[1]), ...(p[2] ? JPART[p[2]] || p[2] : '')]; });
// 낱자 차례 → 모인 글자 (받침은 뒤에 모음이 오면 다음 글자로 넘어감)
export function compose(seq) {
  let out = '', c = '', v = '', j = ''; const fl = () => { out += c && v ? join(c, v, j) : c + v; c = v = j = ''; };
  for (const k of seq) {
    if (!isJamo(k)) { fl(); out += k; continue; }
    if (isCons(k)) {
      if (c && v) { if (!j) { if (JONG.includes(k)) { j = k; continue; } } else if (CJ[j + k]) { j = CJ[j + k]; continue; } fl(); c = k; continue; }
      fl(); c = k; continue;
    }
    if (c && v && j) { const p = JPART[j]; let n; if (p) { j = p[0]; n = p[1]; } else { n = j; j = ''; } fl(); c = n; v = k; continue; }
    if (v) { if (CV[v + k]) { v = CV[v + k]; continue; } fl(); v = k; continue; }
    v = k;
  }
  fl(); return out;
}
// 조사 고르기: 받침이 있으면 앞 것(이·을·은·으로·이에요), 없으면 뒤 것. 낱자는 이름(기역)으로 따진다
export const pp = (w, pair) => { let c = String(w).replace(/[’'"\])\s.]+$/, '').at(-1) || ''; if (isJamo(c)) c = nameOf(c).at(-1); const j = split(c)?.[2] || '', [a, b] = pair.split('/'); return a == '으로' ? (j && j != 'ㄹ' ? a : b) : j ? a : b; };
export const jo = (w, pair) => w + pp(w, pair);
