// 초상: 3D 몸을 뜬 바로 그 그림에서 오린 것이라, 대화할 때 큰 얼굴과 땅 위의 사람이 같은 사람이다
import { PIC as P0 } from './pic/list.js'; import { base } from './body.js';
/* 주인공. 대본의 'me' 는 고른 아이로 바뀐다 */
export const ME = { k: 'me_g', on: 0 };
export const PIC = new Proxy(P0, { get: (o, k) => typeof k == 'string' ? o[base(k)] : undefined }), SWAP = {}, at = (k, e) => PIC[k] ? SWAP[base(k) + e] || `./pic/${base(k)}${e}.webp` : '';
export const wide = k => at(k, '-w'), art = k => at(k, ''), bust = k => at(k, '-b');
